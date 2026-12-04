// buildJournal: pure function from raw API data to the Journal. No network, no clock (`now` is an input).
import { DAY, DEFAULT_DAYS, MAX_DAYS, TRANSFER_COVER } from './constants.js';
import { afterSell, validateSeries } from './after.js';
import { poolAge, tokenAge, volumeShare } from './context.js';
import { normalizeTrades } from './legs.js';
import { isOffensive } from './names.js';
import { detectPatterns } from './patterns.js';
import { buildPositions, splitHops } from './positions.js';
import { reconcile } from './reconcile.js';
import { median, num, round, sum } from './stats.js';
import { summarizeTransfers } from './transfers.js';

/** Candle series are keyed by pool and token side @param {string} pool @param {string} mint */
export const seriesKey = (pool, mint) => `${pool}|${mint}`;

/**
 * @param {import('#lib/types.js').JournalInputs} input
 * @returns {import('#lib/types.js').Journal}
 */
export function buildJournal(input) {
	const now = input.now;
	const days = input.days ?? DEFAULT_DAYS;
	const from = now - days * DAY;
	const tradeRows = input.trades;
	const pnlStats = input.pnl;
	const pools = input.pools ?? {};
	const tokenInfo = input.tokens ?? {};
	const candles = input.candles;

	// 1. Legs
	const { legs, stats: legStats } = normalizeTrades(tradeRows);
	const tradeTxs = new Set(tradeRows.map((r) => r?.attributes?.tx_hash).filter(Boolean));
	const { trading, hops } = splitHops(legs);

	// Names: /pnl first, then token info
	/** @type {Map<string, { symbol: string | null, name: string | null }>} */
	const names = new Map();
	for (const t of tokenInfo ? Object.values(tokenInfo) : []) names.set(t.mint, { symbol: t.symbol, name: t.name });
	for (const t of pnlStats ?? []) names.set(t.address, { symbol: t.symbol ?? names.get(t.address)?.symbol ?? null, name: t.name ?? names.get(t.address)?.name ?? null });
	const meta = (/** @type {string} */ mint) => names.get(mint) ?? { symbol: null, name: null };

	// 2. Positions
	const positions = buildPositions(trading, { meta });
	const transfers = input.transfers ? summarizeTransfers(input.transfers, tradeTxs) : null;
	const flows = transfers?.byMint ?? {};
	/** @type {Map<string, any>} */
	const cgByMint = new Map((pnlStats ?? []).map((t) => [t.address, t]));
	/** @type {Map<string, { buys: number, sells: number }>} */
	const ours = new Map();
	for (const l of legs) {
		const o = ours.get(l.mint) ?? { buys: 0, sells: 0 };
		if (l.side === 'buy') o.buys++;
		else o.sells++;
		ours.set(l.mint, o);
	}
	for (const p of positions) {
		const cg = cgByMint.get(p.mint);
		const o = ours.get(p.mint);
		const olderHistory = !!cg && !!o && (num(cg.total_buy_count) > o.buys || num(cg.total_sell_count) > o.sells);
		if (p.quality === 'partial') {
			const flow = flows[p.mint];
			// CoinGecko counting more trades than the window holds is hard evidence of an older position; transfers come second
			p.incompleteReason = olderHistory
				? 'opened_before_window'
				: flow && flow.inAmount >= TRANSFER_COVER * p.surplusAmount
					? 'received_outside_trades'
					: 'unknown_origin';
		} else if (olderHistory) {
			// CoinGecko saw more trades than the window: this cycle may start from inventory we cannot see
			p.quality = 'uncertain';
			p.incompleteReason = 'opened_before_window';
		}
		const nm = meta(p.mint);
		p.offensive = isOffensive(nm.name) || isOffensive(nm.symbol);
	}

	// 3. Context
	/** @type {Map<string, Set<string>>} */
	const tradedPools = new Map();
	/** @type {Record<string, string | null>} */
	const dexOf = {};
	/** @type {Map<string, import('#lib/types.js').Leg[]>} */
	const legsByMint = new Map();
	for (const l of legs) {
		if (l.pool) {
			(tradedPools.get(l.mint) ?? tradedPools.set(l.mint, new Set()).get(l.mint))?.add(l.pool);
			dexOf[l.pool] = l.dex;
		}
		(legsByMint.get(l.mint) ?? legsByMint.set(l.mint, []).get(l.mint))?.push(l);
	}
	/** @type {Map<string, boolean>} */
	const validity = new Map();
	/** Candle series usable for a mint, preferred pool first: the leg's own pool, the other traded pools, then the top pools
	 * @param {string} mint @param {string | null} firstPool */
	const seriesFor = (mint, firstPool) => {
		if (!candles) return [];
		const order = [firstPool, ...(tradedPools.get(mint) ?? []), ...(tokenInfo[mint]?.topPools ?? [])].filter((x) => !!x);
		/** @type {{ pool: string, candles: number[][] }[]} */
		const out = [];
		for (const pool of new Set(/** @type {string[]} */ (order))) {
			const key = seriesKey(pool, mint);
			const c = candles[key];
			if (!c?.length) continue;
			let ok = validity.get(key);
			if (ok === undefined) {
				ok = validateSeries(c, legsByMint.get(mint) ?? []).ok;
				validity.set(key, ok);
			}
			if (ok) out.push({ pool, candles: c });
		}
		return out;
	};

	// Pool and token context needs stage 2's data: in stage 1 it stays null (the UI waits), it is never computed as "unknown"
	const hasContext = input.tokens != null || input.pools != null;
	for (const p of positions) {
		if (p.quality === 'partial' || !hasContext) continue;
		const tAge = tokenAge(
			{ tradedPools: [...(tradedPools.get(p.mint) ?? [])], topPools: tokenInfo[p.mint]?.topPools ?? [], completedAt: tokenInfo[p.mint]?.completedAt ?? null },
			pools, p.firstBuyTime ?? p.firstTime, dexOf
		);
		const firstBuy = p.firstBuyId ? legs.find((l) => l.id === p.firstBuyId) : undefined;
		const pool = p.pool ? pools[p.pool] : undefined;
		const series = candles && p.pool ? candles[seriesKey(p.pool, p.mint)] : undefined;
		const validSeries = p.pool ? seriesFor(p.mint, p.pool).find((s) => s.pool === p.pool) : undefined;
		p.context = {
			tokenAge: tAge ?? poolAge(undefined, p.firstTime),
			poolAge: poolAge(pool, p.firstBuyTime ?? p.firstTime),
			liquidity: { usd: pool?.reserveUsd ?? null, label: 'current', asOf: now, reason: pool?.reserveUsd != null ? null : 'no_pool_data' },
			volumeShare: firstBuy
				? volumeShare(firstBuy, validSeries?.candles) ?? null
				: { share: null, buyUsd: 0, hourVolumeUsd: null, hour: 0, reason: 'no_buy' }
		};
		if (series && !validSeries && p.context.volumeShare) p.context.volumeShare = { ...p.context.volumeShare, reason: 'candles_rejected_wrong_side' };
		const px = tokenInfo[p.mint]?.priceUsd ?? null;
		p.markPrice = p.status === 'open' ? px : null;
		p.unrealizedUsd = p.status === 'open' && px !== null ? p.openAmount * px - p.openCost : null;
	}

	// 4. Sells with the price after
	/** @type {Map<string, import('#lib/types.js').Position>} */
	const posOfSell = new Map();
	for (const p of positions) for (const id of p.sellIds) if (!posOfSell.has(id) || p.quality !== 'partial') posOfSell.set(id, p);
	const failedMints = new Set(input.candleFailures ?? []);
	/** @type {import('#lib/types.js').SellRecord[]} */
	const sells = [];
	for (const l of trading) {
		if (l.side !== 'sell') continue;
		const pos = posOfSell.get(l.id) ?? null;
		const pending = { price: null, changePct: null, atTime: null, staleSeconds: null, pool: null, fallback: false, reason: 'pending' };
		/** @type {any} */
		const after = candles ? afterSell(l, seriesFor(l.mint, l.pool), now) : { h24: pending, d7: pending };
		// A missing price after a failed candle request is "unavailable", not "no data for this pool"
		if (failedMints.has(l.mint)) for (const h of /** @type {const} */ (['h24', 'd7'])) if (after[h].changePct === null && after[h].reason !== 'in_future') after[h] = { ...after[h], reason: 'fetch_failed' };
		const nm = meta(l.mint);
		// A sell that also opened a partial row counts only its covered part for the position
		const split = pos?.split?.id === l.id ? pos.split : null;
		sells.push({
			id: l.id, positionId: pos?.id ?? null, tx: l.tx, time: l.time, mint: l.mint, symbol: nm.symbol, amount: l.amount, usd: l.usd, price: l.price,
			countedAmount: split ? split.amount : l.amount, countedUsd: split ? split.usd : l.usd,
			pool: l.pool, dex: l.dex, after
		});
	}
	sells.sort((a, b) => a.time - b.time || a.id.localeCompare(b.id));

	// 5. Patterns, reconciliation
	const { patterns, headline, positionsUsed } = detectPatterns(positions, sells);
	const reconciliation = reconcile({ legs, pnlStats, transfers: flows, positions, hops });

	// 6. Summary
	const complete = positions.filter((p) => p.quality === 'complete');
	const closed = complete.filter((p) => p.status === 'closed');
	const openPos = positions.filter((p) => p.status === 'open');
	const summary = {
		realizedUsd: round(sum(complete.map((p) => p.realized))),
		uncertainRealizedUsd: round(sum(positions.filter((p) => p.quality === 'uncertain').map((p) => p.realized))),
		partialProceedsUsd: round(sum(positions.filter((p) => p.quality === 'partial').map((p) => p.realized))),
		unrealizedUsd: openPos.some((p) => p.unrealizedUsd !== null) ? round(sum(openPos.map((p) => p.unrealizedUsd ?? 0))) : null,
		unrealizedLabel: 'current_price',
		boughtUsd: round(sum(trading.filter((l) => l.side === 'buy').map((l) => l.usd))),
		soldUsd: round(sum(trading.filter((l) => l.side === 'sell').map((l) => l.usd))),
		positionsWon: closed.filter((p) => p.outcome === 'won').length,
		positionsLost: closed.filter((p) => p.outcome === 'lost').length,
		positionsFlat: closed.filter((p) => p.outcome === 'flat').length,
		positionsClosed: closed.length,
		positionsOpen: openPos.length,
		positionsPartial: positions.filter((p) => p.quality === 'partial').length,
		positionsUncertain: positions.filter((p) => p.quality === 'uncertain').length,
		positionsInPatterns: positionsUsed,
		winRate: closed.filter((p) => p.outcome !== 'flat').length ? round(closed.filter((p) => p.outcome === 'won').length / closed.filter((p) => p.outcome !== 'flat').length, 3) : null,
		bestUsd: closed.length ? round(Math.max(...closed.map((p) => p.realized))) : null,
		worstUsd: closed.length ? round(Math.min(...closed.map((p) => p.realized))) : null,
		trades: legStats.txs,
		legs: legStats.legs,
		cashOnlySwaps: legStats.cashOnly,
		tradeRows: legStats.rows - legStats.duplicates,
		medianHoldSeconds: closed.length ? Math.round(/** @type {number} */ (median(closed.map((p) => p.holdSeconds ?? 0)))) : null
	};

	const times = legs.map((l) => l.time);
	const first = times.length ? Math.min(...times) : null;
	const last = times.length ? Math.max(...times) : null;
	const window = {
		from, to: now, days, firstTradeTime: first, lastTradeTime: last,
		historySeconds: first === null ? 0 : now - first,
		/** the wallet's first trade is inside the window: there is nothing older, or at least nothing we can see */
		startsInsideWindow: first !== null && first > from + DAY,
		completeHistory: reconciliation.accuracy.complete
	};

	const notes = buildNotes({ input, legStats, hops, positions, window, reconciliation, transfers, sells, candles: !!candles, summary });
	const tokens = [...new Set(legs.map((l) => l.mint))].map((mint) => {
		const nm = meta(mint);
		return { mint, symbol: nm.symbol, name: nm.name, offensive: isOffensive(nm.name) || isOffensive(nm.symbol), priceUsd: tokenInfo[mint]?.priceUsd ?? null };
	});

	return {
		address: input.address,
		generatedAt: now,
		stage: input.stage ?? (candles ? 2 : 1),
		loaded: { pnl: pnlStats !== null, transfers: input.transfers !== null, pools: input.pools != null, tokens: input.tokens != null, candles: candles != null },
		window,
		summary,
		positions,
		sells,
		patterns,
		headline,
		reconciliation,
		tokens,
		notes
	};
}

/** @param {any} c */
function buildNotes({ input, legStats, hops, positions, window, reconciliation, transfers, sells, candles, summary }) {
	/** @type {import('#lib/types.js').Note[]} */
	const notes = [];
	/** @param {string} code @param {'info'|'warn'} severity @param {string} text @param {number} [n] @param {Record<string, number>} [params] */
	const add = (code, severity, text, n, params) => notes.push({ code, severity, text, ...(n === undefined ? {} : { n }), ...(params ? { params } : {}) });
	add('pnl_all_time', 'info', "CoinGecko's /pnl is all-time and uses average cost; the reconciliation compares it with an average-cost replica of the same legs.");
	add('liquidity_current', 'info', 'Liquidity is the pool reserve now, not at the time of the buy. There is no historical liquidity.');
	if (legStats.anomalous) add('anomalous_dropped', 'info', 'Trades CoinGecko flags as anomalous were left out.', legStats.anomalous);
	if (legStats.unpriced) add('unpriced_legs', 'warn', 'Trades with no usable price were left out.', legStats.unpriced);
	if (legStats.tokenToToken) add('token_to_token', 'info', 'Token-to-token swaps are two legs, each valued at its own price; the two sides can differ on thin pools.', legStats.tokenToToken);
	if (hops.length) add('route_hops', 'info', 'Legs of one token bought and sold inside the same transaction (swap routing) are not positions.', hops.length);
	const partial = positions.filter((/** @type {any} */ p) => p.quality === 'partial').length;
	if (partial) add('partial_rows', 'warn', 'Sells of tokens that were not bought in this window are shown as partial rows and kept out of the patterns.', partial);
	if (summary.positionsUncertain) add('uncertain_positions', 'warn', 'CoinGecko counts more trades for these tokens than the window holds, so they may include older inventory.', summary.positionsUncertain);
	if (input.pnl === null) add('pnl_unavailable', 'warn', 'The /pnl data was not loaded: no reconciliation.');
	if (input.transfers == null && (input.stage ?? (candles ? 2 : 1)) === 2) add('transfers_unavailable', 'warn', 'Transfers were not loaded: partial rows cannot be explained by tokens received outside trades.');
	else if (transfers && transfers.stats.unresolved) add('transfers_unresolved', 'info', 'Some transfers had no amount and were read from the raw amount.', transfers.stats.unresolved);
	if (window.startsInsideWindow) {
		// "Nothing older" is only known on the longest window or when CoinGecko's all-time counts equal ours; otherwise it is
		// just a quiet start of this window
		if (window.days >= MAX_DAYS || reconciliation.accuracy.complete) add('history_inside_window', 'info', 'The wallet has no trades before this date, so there is no older history to show.');
		else add('quiet_window_start', 'info', 'No trades in the first days of this window. Older trades may exist before it.', Math.floor((/** @type {number} */ (window.firstTradeTime) - window.from) / DAY));
	}
	for (const w of input.truncated ?? []) add('trades_truncated', 'warn', 'This window has more trades than can be read; its oldest trades are left out.', undefined, { from: w.from, to: w.to });
	const placeholder = positions.filter((/** @type {any} */ p) => p.context?.tokenAge?.olderThanMay2026).length;
	if (placeholder) add('age_placeholder', 'info', 'Pools indexed on 2026-05-01 only tell us "older than May 2026".', placeholder);
	const unknownAge = positions.filter((/** @type {any} */ p) => p.context && p.context.tokenAge.bucket === 'unknown').length;
	if (unknownAge) add('age_unknown', 'info', 'Token age could not be established for these positions (no pool data, or a graduated token whose bonding curve was not traded).', unknownAge);
	if (candles) {
		const failed = sells.filter((/** @type {any} */ s) => s.after.h24.reason === 'fetch_failed').length;
		if (failed) add('after_fetch_failed', 'warn', 'The price after these sells is unavailable: the candle requests failed. They are left out of the after-sell figures.', failed);
		const noAfter = sells.filter((/** @type {any} */ s) => s.after.h24.reason !== null && s.after.h24.reason !== 'in_future' && s.after.h24.reason !== 'fetch_failed').length;
		if (noAfter) add('after_missing', 'info', 'No price after the sell could be found for these sells (no candles for that pool).', noAfter);
		const future = sells.filter((/** @type {any} */ s) => s.after.d7.reason === 'in_future').length;
		if (future) add('after_pending_7d', 'info', 'The 7-day price is not known yet for these recent sells.', future);
	}
	if (!reconciliation.accuracy.complete && input.pnl !== null) add('history_incomplete', 'warn', 'CoinGecko has older trades for some tokens than this window; those rows reconcile only partially.');
	return notes;
}
