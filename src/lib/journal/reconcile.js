// Reconciliation against CoinGecko's /pnl, which is all-time, average cost and includes cash rows
import { CASH, DUST_FRACTION, MATCH_ABS_USD, MATCH_REL, TRANSFER_COVER } from './constants.js';
import { num, round, sum } from './stats.js';

/** @param {number} cg @param {number} ours */
export const withinTolerance = (cg, ours) => Math.abs(cg - ours) <= Math.max(MATCH_ABS_USD, MATCH_REL * Math.abs(cg));

/**
 * Average-cost replica of CoinGecko's per-token number over the legs of the window:
 * realized = sell USD - (buy USD / buy amount) x min(sell amount, buy amount). The cost of what was sold can never exceed what was
 * paid in total: a sell above the bought amount is realized at zero cost (verified on 10 of 10 such tokens of the `mixed` wallet).
 * @param {import('#lib/types.js').Leg[]} legs legs of ONE token
 */
export function replica(legs) {
	let buyUsd = 0, sellUsd = 0, buyAmount = 0, sellAmount = 0, buyCount = 0, sellCount = 0;
	for (const l of legs) {
		if (l.side === 'buy') {
			buyUsd += l.usd;
			buyAmount += l.amount;
			buyCount++;
		} else {
			sellUsd += l.usd;
			sellAmount += l.amount;
			sellCount++;
		}
	}
	const avg = buyAmount > 0 ? buyUsd / buyAmount : 0;
	return { buyUsd, sellUsd, buyAmount, sellAmount, buyCount, sellCount, realized: sellUsd - avg * Math.min(sellAmount, buyAmount) };
}

/**
 * @param {object} p
 * @param {import('#lib/types.js').Leg[]} p.legs every leg in the window (hops included: CoinGecko counts them)
 * @param {any[] | null} p.pnlStats `token_stats` of /pnl, or null when not fetched
 * @param {Record<string, import('#lib/types.js').TransferFlow>} p.transfers
 * @param {import('#lib/types.js').Position[]} p.positions
 * @param {import('#lib/types.js').Leg[]} p.hops
 * @returns {import('#lib/types.js').Reconciliation}
 */
export function reconcile({ legs, pnlStats, transfers, positions, hops }) {
	/** @type {Map<string, import('#lib/types.js').Leg[]>} */
	const byMint = new Map();
	for (const l of legs) {
		const g = byMint.get(l.mint);
		if (g) g.push(l);
		else byMint.set(l.mint, [l]);
	}
	/** @type {Map<string, any>} */
	const cgByMint = new Map();
	const cashRows = [];
	for (const t of pnlStats ?? []) {
		if (CASH.has(t.address)) cashRows.push({ mint: t.address, symbol: t.symbol ?? null, realized: round(num(t.realized_pnl_usd) || 0) });
		else cgByMint.set(t.address, t);
	}
	const mints = new Set([...byMint.keys(), ...cgByMint.keys()]);
	/** @type {import('#lib/types.js').ReconRow[]} */
	const rows = [];
	for (const mint of mints) {
		const mine = replica(byMint.get(mint) ?? []);
		const t = cgByMint.get(mint);
		const cg = t
			? {
					realized: num(t.realized_pnl_usd) || 0,
					buyCount: num(t.total_buy_count) || 0,
					sellCount: num(t.total_sell_count) || 0,
					buyUsd: num(t.total_buy_usd) || 0,
					sellUsd: num(t.total_sell_usd) || 0
				}
			: null;
		const pos = positions.filter((p) => p.mint === mint);
		const flow = transfers[mint];
		const surplus = Math.max(0, mine.sellAmount - mine.buyAmount);
		const hasSurplus = surplus > DUST_FRACTION * Math.max(mine.sellAmount, 1e-12) && mine.sellCount > 0;
		const transferCovers = hasSurplus && !!flow && flow.inAmount >= TRANSFER_COVER * surplus;
		const countsMatch = cg ? cg.buyCount === mine.buyCount && cg.sellCount === mine.sellCount : null;
		/** @type {import('#lib/types.js').ReconRow['status']} */
		let status;
		/** @type {import('#lib/types.js').ReconRow['reason']} */
		let reason = null;
		const diff = cg ? cg.realized - mine.realized : null;
		if (!cg) {
			status = 'ours_only';
			reason = 'unknown';
		} else if (!byMint.has(mint)) {
			status = 'cg_only';
			reason = 'pre_window';
		} else if (withinTolerance(cg.realized, mine.realized)) {
			status = 'match';
		} else {
			status = 'mismatch';
			const moreHistory = cg.buyCount > mine.buyCount || cg.sellCount > mine.sellCount || cg.buyUsd > mine.buyUsd + Math.max(MATCH_ABS_USD, MATCH_REL * cg.buyUsd);
			if (moreHistory) reason = 'pre_window';
			else if (transferCovers) reason = 'outside_transfer';
			else if (countsMatch) reason = 'method';
			else reason = 'unknown';
		}
		const symbol = t?.symbol ?? pos[0]?.symbol ?? null;
		rows.push({
			mint,
			symbol,
			name: t?.name ?? pos[0]?.name ?? null,
			status,
			reason,
			countsMatch,
			cg,
			ours: round4(mine),
			diff: diff === null ? null : round(diff),
			surplusSold: hasSurplus ? surplus : 0,
			receivedOutside: transferCovers,
			journalRealized: round(sum(pos.filter((p) => p.quality === 'complete').map((p) => p.realized))),
			journalReason: null,
			incompleteRealized: round(sum(pos.filter((p) => p.quality !== 'complete').map((p) => p.realized)))
		});
	}
	rows.sort((a, b) => Math.abs(b.cg?.realized ?? b.ours.realized) - Math.abs(a.cg?.realized ?? a.ours.realized));

	const REASON_OF = /** @type {const} */ ({ received_outside_trades: 'outside_transfer', opened_before_window: 'pre_window', unknown_origin: 'unknown' });
	const zero = () => ({ within_tolerance: 0, outside_transfer: 0, pre_window: 0, method: 0, unknown: 0, not_in_coingecko: 0 });
	/** CoinGecko vs our average-cost replica, by reason @type {Record<string, number>} */
	const replicaReasons = zero();
	/** CoinGecko vs the journal's number (complete positions only), by reason @type {Record<string, number>} */
	const journalReasons = zero();
	let cgSum = 0;
	let replicaSum = 0;
	let journalSum = 0;
	// Replica (token level, all legs) to the journal (cycles, complete rows only), token by token:
	// tokens with a partial or uncertain row are left out of the journal as a whole; for the others the gap is route hops
	// (legs not turned into positions) and the cycle method (average cost per cycle instead of per token).
	let incompleteRows = 0;
	let routeHops = 0;
	let cycleMethod = 0;
	for (const r of rows) {
		const cgR = r.cg?.realized ?? 0;
		const pos = positions.filter((p) => p.mint === r.mint);
		const j = sum(pos.filter((p) => p.quality === 'complete').map((p) => p.realized));
		const incomplete = pos.filter((p) => p.quality !== 'complete');
		cgSum += cgR;
		replicaSum += r.ours.realized;
		journalSum += j;
		// Part 1: CoinGecko vs replica
		const part1 = cgR - r.ours.realized;
		// A token we traded that CoinGecko's /pnl does not list is a reason of its own, so the parts still add up to the total
		const key1 = !r.cg ? 'not_in_coingecko' : r.status === 'match' ? 'within_tolerance' : (r.reason ?? 'unknown');
		replicaReasons[key1] += part1;
		journalReasons[key1] += part1;
		// Part 2: replica vs journal
		const gap = r.ours.realized - j;
		let key2;
		if (incomplete.length) {
			const biggest = [...incomplete].sort((a, b) => Math.abs(b.proceeds) - Math.abs(a.proceeds))[0];
			key2 = REASON_OF[/** @type {keyof typeof REASON_OF} */ (biggest.incompleteReason ?? 'unknown_origin')];
			incompleteRows += gap;
		} else {
			const h = sum(hops.filter((l) => l.mint === r.mint).map((l) => (l.side === 'sell' ? l.usd : -l.usd)));
			routeHops += h;
			cycleMethod += gap - h;
			key2 = 'method';
		}
		journalReasons[key2] += gap;
		r.journalReason = Math.abs(gap) > Math.max(MATCH_ABS_USD, MATCH_REL * Math.abs(j)) ? /** @type {import('#lib/types.js').ReconRow['journalReason']} */ (key2) : null;
	}
	// A gap is the difference of the two figures as printed (to the cent), so "−$206.73 vs −$299.55" reads as $92.82 and never
	// $92.83. Each part rounded on its own could leave a stray cent: the rounding line takes whatever makes the parts equal it.
	const gapOf = (/** @type {number} */ a, /** @type {number} */ b) => round(round(a) - round(b));
	for (const [parts, total] of /** @type {const} */ ([[replicaReasons, gapOf(cgSum, replicaSum)], [journalReasons, gapOf(cgSum, journalSum)]])) {
		for (const k of Object.keys(parts)) parts[k] = round(parts[k]);
		parts.within_tolerance = round(total - sum(Object.entries(parts).filter(([k]) => k !== 'within_tolerance').map(([, v]) => v)));
	}
	const journalGap = {
		total: gapOf(replicaSum, journalSum),
		incompleteRows: round(incompleteRows),
		routeHops: round(routeHops),
		cycleMethod: round(cycleMethod)
	};

	const compared = rows.filter((r) => r.cg && r.status !== 'cg_only');
	return {
		method: 'average_cost_all_time',
		cashRows,
		rows,
		/** false when /pnl did not load: there is nothing to compare, and the CoinGecko figures below are not CoinGecko's */
		available: pnlStats !== null,
		wallet: {
			cgRealizedUsd: pnlStats === null ? null : round(cgSum),
			replicaRealizedUsd: round(replicaSum),
			journalRealizedUsd: round(journalSum),
			cgVsReplica: { total: gapOf(cgSum, replicaSum), byReason: replicaReasons },
			cgVsJournal: { total: gapOf(cgSum, journalSum), byReason: journalReasons },
			journalGap
		},
		accuracy: {
			tokens: rows.length,
			compared: compared.length,
			matched: rows.filter((r) => r.status === 'match').length,
			mismatched: rows.filter((r) => r.status === 'mismatch').length,
			countsEqual: rows.filter((r) => r.countsMatch === true).length,
			complete: pnlStats !== null && rows.length > 0 && rows.every((r) => r.status === 'ours_only' || r.countsMatch === true)
		}
	};
}

/** @param {ReturnType<typeof replica>} r */
function round4(r) {
	return {
		realized: round(r.realized),
		buyCount: r.buyCount,
		sellCount: r.sellCount,
		buyUsd: round(r.buyUsd),
		sellUsd: round(r.sellUsd),
		buyAmount: r.buyAmount,
		sellAmount: r.sellAmount
	};
}
