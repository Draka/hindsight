// The reconciliation block: our number, CoinGecko's, and the gap split by reason with exact amounts.
import { MATCH_ABS_USD } from '../journal/constants.js';

/** Reasons in the order they are explained when amounts tie */
export const REASONS = /** @type {const} */ (['outside_transfer', 'pre_window', 'unknown', 'not_in_coingecko', 'method', 'within_tolerance']);

/**
 * @param {import('#lib/types.js').Journal} j
 */
export function reconView(j) {
	const r = j.reconciliation;
	const w = r.wallet;
	const diff = w.cgVsJournal.total;
	/** @type {Record<string, number>} tokens per reason, by what moved the journal figure */
	const tokens = {};
	for (const row of r.rows) {
		const gap = row.cg ? row.cg.realized - row.journalRealized : -row.journalRealized;
		const key = row.status === 'ours_only' ? 'not_in_coingecko' : row.journalReason;
		if (key && Math.abs(gap) >= 0.005) tokens[key] = (tokens[key] ?? 0) + 1;
	}
	const parts = REASONS.map((key) => ({ key: /** @type {string} */ (key), usd: w.cgVsJournal.byReason[key] ?? 0, tokens: tokens[key] ?? 0 }));
	// A reason that moved no token and under $1 is a leftover of rounding: it joins the rounding line, so the parts still add up
	for (const x of parts) {
		if (x.key !== 'within_tolerance' && x.key !== 'method' && x.tokens === 0 && Math.abs(x.usd) < MATCH_ABS_USD) {
			const r = /** @type {{ usd: number }} */ (parts.find((y) => y.key === 'within_tolerance'));
			r.usd += x.usd;
			x.usd = 0;
		}
	}
	const reasons = parts
		.filter((x) => Math.abs(x.usd) >= 0.005)
		.sort((a, b) => Math.abs(b.usd) - Math.abs(a.usd));
	const base = Math.abs(w.cgRealizedUsd ?? 0);
	return {
		/** /pnl loaded: without it there is nothing to compare, and no CoinGecko figure is shown (never a $0 stand-in) */
		available: r.available !== false && j.loaded.pnl && w.cgRealizedUsd !== null,
		/** no token traded and none in /pnl: nothing to compare */
		empty: r.rows.length === 0,
		journal: w.journalRealizedUsd,
		coingecko: w.cgRealizedUsd,
		replica: w.replicaRealizedUsd,
		replicaDiff: w.cgVsReplica.total,
		diff,
		diffPct: base > 0 ? Math.abs(diff) / base : null,
		matches: Math.abs(diff) < MATCH_ABS_USD,
		/** our average-cost replica of the same trades equals CoinGecko's figure: the method is the same, only the window differs */
		replicaMatches: Math.abs(w.cgVsReplica.total) < MATCH_ABS_USD,
		reasons,
		accuracy: r.accuracy,
		incompleteRows: j.summary.positionsPartial + j.summary.positionsUncertain,
		partialProceeds: j.summary.partialProceedsUsd,
		uncertainRealized: j.summary.uncertainRealizedUsd,
		cashRows: r.cashRows,
		/** the parts add up to the total: shown so the check is visible */
		partsSum: reasons.reduce((s, x) => s + x.usd, 0)
	};
}

/** Tokens whose own number does not match CoinGecko's, with the reason code @param {import('#lib/types.js').Journal} j */
export function mismatches(j) {
	return j.reconciliation.rows.filter((r) => r.status !== 'match');
}

/** How the mismatched tokens split, so the summary never adds "differ" and "only in CoinGecko" into one number @param {import('#lib/types.js').Journal} j */
export function mismatchCounts(j) {
	const bad = mismatches(j);
	return { mismatch: bad.filter((r) => r.status === 'mismatch').length, cg_only: bad.filter((r) => r.status === 'cg_only').length, ours_only: bad.filter((r) => r.status === 'ours_only').length };
}
