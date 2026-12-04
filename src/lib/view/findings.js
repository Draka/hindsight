// What the journal page says: which patterns become numbered exhibits, what the headline is, and the counter-evidence
// listed against each finding. Pure data in, plain descriptors out; phrase.js turns the descriptors into sentences.
import { HOLD_BUCKETS, MIN_POSITIONS_FOR_PATTERNS } from '../journal/constants.js';
import { median } from '../journal/stats.js';

export const PATTERN_IDS = /** @type {const} */ (['age_at_buy', 'sells_early', 'concentration', 'streak', 'hold_time', 'size']);

/** What "n" counts for each pattern, so labels say "41 sells" and "37 pairs", never a bare number */
export const EVIDENCE_UNIT = /** @type {Record<string, 'positions' | 'sells' | 'pairs'>} */ ({
	age_at_buy: 'positions',
	sells_early: 'sells',
	concentration: 'positions',
	streak: 'pairs',
	hold_time: 'positions',
	size: 'positions'
});

/** @param {string} id @returns {id is typeof PATTERN_IDS[number]} */
export const isPatternId = (id) => /** @type {readonly string[]} */ (PATTERN_IDS).includes(id);

/**
 * The patterns that pass the bar, as numbered exhibits in the engine's order (dollar impact). Exhibit 1 is the headline.
 * Weak patterns are never exhibits: see weakSignals.
 * @param {import('#lib/types.js').Journal} j
 */
export function exhibits(j) {
	return j.patterns
		.filter((p) => !p.weak)
		.map((pattern, i) => ({
			number: i + 1,
			id: pattern.id,
			pattern,
			isHeadline: j.headline.patternId === pattern.id,
			unit: EVIDENCE_UNIT[pattern.id]
		}));
}

/** Patterns below the bar (low strength, or groups the data cannot tell apart): listed quietly with their raw counts
 * @param {import('#lib/types.js').Journal} j */
export const weakSignals = (j) => j.patterns.filter((p) => p.weak);

/** Exhibit-like descriptor of any pattern, weak or not, for the pattern page @param {import('#lib/types.js').Journal} j @param {string} id */
export function findingOf(j, id) {
	const ex = exhibits(j).find((e) => e.id === id);
	if (ex) return ex;
	const pattern = j.patterns.find((p) => p.id === id);
	return pattern ? { number: 0, id: pattern.id, pattern, isHeadline: false, unit: EVIDENCE_UNIT[pattern.id] } : null;
}

/** Patterns that did not get enough evidence: listed quietly, never as claims @param {import('#lib/types.js').Journal} j */
export const missingPatterns = (j) => PATTERN_IDS.filter((id) => !j.patterns.some((p) => p.id === id));

/** Closed positions the patterns could use @param {import('#lib/types.js').Journal} j */
export const usablePositions = (j) => j.positions.filter((p) => p.status === 'closed' && p.quality === 'complete' && p.outcome !== null).length;

/**
 * The state of the headline. "No pattern" is common and gets its own design, not an empty hero.
 * @param {import('#lib/types.js').Journal} j
 * @returns {{ kind: 'pattern', exhibit: ReturnType<typeof exhibits>[number] } | { kind: 'none', reason: 'too_few_positions' | 'no_pattern_with_enough_evidence' | 'no_strong_pattern', have: number, need: number, weak: number }}
 */
export function headlineState(j) {
	const ex = exhibits(j).find((e) => e.isHeadline);
	if (ex) return { kind: 'pattern', exhibit: ex };
	const have = usablePositions(j);
	const reason = j.headline.reason ?? (have < MIN_POSITIONS_FOR_PATTERNS ? 'too_few_positions' : 'no_strong_pattern');
	return { kind: 'none', reason, have, need: MIN_POSITIONS_FOR_PATTERNS, weak: weakSignals(j).length };
}

/**
 * Which "worth more / less" sentence is true for a dollar figure: the sign of the figure decides, never the direction of the
 * counts. `against` says the dollars point the other way from the counts (one large sell can outweigh many small ones).
 * @param {number} deltaUsd what was sold, worth this much more (+) or less (−) after the horizon
 * @param {'sold_early' | 'sold_well' | 'even'} variant
 */
export function moneySide(deltaUsd, variant) {
	const usd = Math.abs(deltaUsd);
	const dir = /** @type {'more' | 'less' | 'zero'} */ (usd < 0.5 ? 'zero' : deltaUsd > 0 ? 'more' : 'less');
	const against = (variant === 'sold_early' && dir === 'less') || (variant === 'sold_well' && dir === 'more');
	return { usd, dir, against };
}

/** Which way a signed figure points, for the colour class (colour follows the sign, never the judgement) @param {number} x */
export const tone = (x) => (x > 0 ? 'gain' : x < 0 ? 'loss' : 'flat');

/**
 * The numbers behind a pattern's headline sentence, with the variant that decides which sentence is true.
 * @param {import('#lib/types.js').Pattern} p
 */
export function describe(p) {
	const c = p.claim;
	switch (p.id) {
		case 'age_at_buy':
			return {
				id: p.id,
				variant: /** @type {'lost' | 'made'} */ (c.focusStats.realized < 0 ? 'lost' : 'made'),
				basis: /** @type {'token_age' | 'pool_age'} */ (c.basis),
				bucket: /** @type {string} */ (c.focus),
				n: /** @type {number} */ (c.focusStats.n),
				lost: /** @type {number} */ (c.focusStats.lost),
				won: /** @type {number} */ (c.focusStats.won),
				realized: /** @type {number} */ (c.focusStats.realized),
				winRate: /** @type {number | null} */ (c.focusStats.winRate),
				restN: /** @type {number} */ (c.rest.n),
				restWinRate: /** @type {number | null} */ (c.rest.winRate),
				restRealized: /** @type {number} */ (c.rest.realized),
				total: p.n
			};
		case 'sells_early': {
			const d7 = c.d7.medianChangePct === null || c.d7.medianChangePct === undefined ? null : c.d7;
			return {
				id: p.id,
				variant: /** @type {'sold_early' | 'sold_well' | 'even'} */ (c.direction),
				sells: /** @type {number} */ (c.h24.n),
				positions: /** @type {number} */ (c.positions),
				higher24: /** @type {number} */ (c.h24.higher),
				lower24: /** @type {number} */ (c.h24.lower),
				median24: /** @type {number} */ (c.h24.medianChangePct),
				deltaUsd24: /** @type {number} */ (c.h24.deltaUsd),
				money24: moneySide(c.h24.deltaUsd, c.direction),
				d7: d7 ? { n: /** @type {number} */ (d7.n), higher: /** @type {number} */ (d7.higher), lower: /** @type {number} */ (d7.lower), median: /** @type {number} */ (d7.medianChangePct), deltaUsd: /** @type {number} */ (d7.deltaUsd), money: moneySide(d7.deltaUsd, c.direction) } : null
			};
		}
		case 'concentration':
			return {
				id: p.id,
				variant: /** @type {'rest_lost' | 'top_gained'} */ (c.framing ?? (c.rest.realized < 0 ? 'rest_lost' : 'top_gained')),
				k: /** @type {number} */ (c.k),
				share: /** @type {number} */ (c.share),
				topGainUsd: /** @type {number} */ (c.topGainUsd),
				totalGainUsd: /** @type {number} */ (c.totalGainUsd),
				winners: /** @type {number} */ (c.winners),
				restN: /** @type {number} */ (c.rest.n),
				restRealized: /** @type {number} */ (c.rest.realized),
				total: /** @type {number} */ (c.total),
				positions: p.n
			};
		case 'streak':
			return {
				id: p.id,
				variant: /** @type {'worse_after_loss' | 'better_after_loss' | 'even'} */ (c.tilt),
				afterWin: /** @type {{ n: number, winRate: number | null, realized: number }} */ (c.afterWin),
				afterLoss: /** @type {{ n: number, winRate: number | null, realized: number }} */ (c.afterLoss),
				pairs: p.n
			};
		case 'hold_time': {
			/** @type {any[]} */
			const buckets = c.buckets;
			return {
				id: p.id,
				variant: /** @type {'spread'} */ ('spread'),
				best: buckets.find((b) => b.id === c.best),
				worst: buckets.find((b) => b.id === c.worst),
				buckets,
				positions: p.n
			};
		}
		case 'size': {
			/** @type {any[]} */
			const groups = c.groups;
			return { id: p.id, variant: /** @type {'worse_when_larger' | 'better_when_larger' | 'even'} */ (c.tilt), groups, small: groups[0], large: groups[groups.length - 1], positions: p.n };
		}
		default:
			throw new Error(`unknown pattern ${p.id}`);
	}
}

/**
 * Lines for "Against this finding": the evidence that points the other way, with exact numbers.
 * @param {import('#lib/types.js').Pattern} p
 * @param {import('#lib/types.js').Journal} j
 * @returns {{ key: string, [k: string]: any }[]}
 */
export function counterEvidence(p, j) {
	const c = p.claim;
	const byId = new Map(j.positions.map((x) => [x.id, x]));
	/** @type {{ key: string, [k: string]: any }[]} */
	const out = [];
	switch (p.id) {
		case 'age_at_buy': {
			out.push({ key: 'age_focus_won', won: c.focusStats.won, n: c.focusStats.n });
			const inFocus = p.evidence.map((id) => byId.get(id)).filter((x) => x && bucketOf(x, c.basis) === c.focus);
			const best = inFocus.sort((a, b) => /** @type {any} */ (b).realized - /** @type {any} */ (a).realized)[0];
			if (best) out.push({ key: 'age_best', token: best, realized: best.realized });
			if (c.unknownExcluded > 0) out.push({ key: 'age_unknown', n: c.unknownExcluded });
			break;
		}
		case 'sells_early': {
			// Same horizon as the claim (24 h) and the same sells (the evidence), so every count here matches the title and the figure
			const rows = sellsWithPrice(j, p, 'h24');
			const early = c.direction !== 'sold_well';
			const against = rows.filter((s) => (early ? s.after.h24.changePct < 0 : s.after.h24.changePct > 0));
			out.push({ key: 'sells_other_way', horizon: 'h24', count: against.length, of: rows.length, early });
			const sorted = [...rows].sort((a, b) => a.after.h24.changePct - b.after.h24.changePct);
			const pick = early ? sorted[0] : sorted[sorted.length - 1];
			if (pick) out.push({ key: 'sells_best_exit', early, token: tokenOf(j, pick.mint), changePct: pick.after.h24.changePct, horizon: 'h24' });
			const no7 = rows.length - sellsWithPrice(j, p, 'd7').length;
			if (no7 > 0) out.push({ key: 'sells_no_7d', n: no7 });
			break;
		}
		case 'concentration': {
			const winners = p.evidence.map((id) => byId.get(id)).filter((x) => x && x.outcome === 'won');
			const others = winners.filter((x) => x && !c.topIds.includes(x.id));
			out.push({ key: 'conc_other_winners', n: others.length, usd: others.reduce((s, x) => s + /** @type {any} */ (x).realized, 0) });
			const worst = p.evidence.map((id) => byId.get(id)).filter(Boolean).sort((a, b) => /** @type {any} */ (a).realized - /** @type {any} */ (b).realized)[0];
			if (worst) out.push({ key: 'conc_worst', token: worst, usd: worst.realized });
			out.push({ key: 'conc_total', usd: c.total });
			break;
		}
		case 'streak': {
			out.push({ key: 'streak_small_group', n: Math.min(c.afterWin.n, c.afterLoss.n) });
			out.push({ key: 'streak_money', win: c.afterWin.realized, loss: c.afterLoss.realized });
			break;
		}
		case 'hold_time': {
			/** @type {any[]} */
			const b = c.buckets;
			const small = [...b].sort((x, y) => x.n - y.n)[0];
			out.push({ key: 'hold_smallest', id: small.id, n: small.n });
			const w = b.find((x) => x.id === c.worst);
			if (w) out.push({ key: 'hold_worst_money', id: w.id, usd: w.realized });
			break;
		}
		case 'size': {
			/** @type {any[]} */
			const g = c.groups;
			out.push({ key: 'size_money', small: g[0].realized, large: g[g.length - 1].realized });
			out.push({ key: 'size_smallest', n: Math.min(...g.map((x) => x.n)) });
			break;
		}
	}
	return out;
}

/** The token record of a mint, for display (name screening happens in displayName) @param {import('#lib/types.js').Journal} j @param {string} mint */
export const tokenOf = (j, mint) => j.tokens.find((t) => t.mint === mint) ?? { mint, symbol: null, name: null };

/** @param {import('#lib/types.js').Position} pos @param {string} basis */
const bucketOf = (pos, basis) => pos.context?.[basis === 'token_age' ? 'tokenAge' : 'poolAge']?.bucket;

/**
 * Sells of a sells_early pattern that have a price at the horizon
 * @param {import('#lib/types.js').Journal} j @param {import('#lib/types.js').Pattern} p @param {'h24' | 'd7'} h
 */
export function sellsWithPrice(j, p, h) {
	const ids = new Set(p.evidence);
	return j.sells.filter((s) => ids.has(s.id) && s.after[h].changePct !== null && s.after[h].changePct !== undefined).map((s) => /** @type {typeof s & { after: Record<'h24' | 'd7', { changePct: number }> }} */ (s));
}

/** The 25th, 50th and 75th percentile of a list @param {number[]} xs */
export function quartiles(xs) {
	if (!xs.length) return null;
	const s = [...xs].sort((a, b) => a - b);
	const at = (/** @type {number} */ q) => {
		const i = (s.length - 1) * q;
		const lo = Math.floor(i);
		return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (i - lo);
	};
	return { q1: at(0.25), median: median(s) ?? at(0.5), q3: at(0.75) };
}

/**
 * The positions behind a finding, the ones its sentence is about, worst result first. (sells_early lists sells instead.)
 * @param {import('#lib/types.js').Pattern} p
 * @param {import('#lib/types.js').Journal} j
 * @returns {import('#lib/types.js').Position[]}
 */
export function evidencePositions(p, j) {
	const c = p.claim;
	const all = p.evidence.map((id) => j.positions.find((x) => x.id === id)).filter((x) => !!x);
	/** @type {import('#lib/types.js').Position[]} */
	let rows = /** @type {any} */ (all);
	switch (p.id) {
		case 'age_at_buy':
			rows = rows.filter((x) => bucketOf(x, c.basis) === c.focus);
			break;
		case 'concentration':
			// The claim's own subset: the best k, or, when the claim is about the rest losing money, the rest
			rows = (c.framing ?? (c.rest.realized < 0 ? 'rest_lost' : 'top_gained')) === 'rest_lost' ? rows.filter((x) => !c.topIds.includes(x.id)) : rows.filter((x) => c.topIds.includes(x.id));
			break;
		case 'hold_time': {
			const b = HOLD_BUCKETS.find((h) => h.id === c.worst);
			const lo = HOLD_BUCKETS[HOLD_BUCKETS.indexOf(/** @type {any} */ (b)) - 1]?.max ?? 0;
			rows = rows.filter((x) => b && (x.holdSeconds ?? 0) >= lo && (x.holdSeconds ?? 0) < b.max);
			break;
		}
		case 'size': {
			const g = c.groups[0];
			const l = c.groups[c.groups.length - 1];
			rows = rows.filter((x) => x.cost <= g.maxCost || x.cost >= l.minCost);
			break;
		}
	}
	const bestFirst = p.id === 'concentration' && (c.framing ?? 'top_gained') === 'top_gained';
	return rows.sort((a, b) => (bestFirst ? b.realized - a.realized : a.realized - b.realized));
}

/** How many trades the evidence link of a finding opens: the claimed subset, never the whole sample
 * @param {import('#lib/types.js').Pattern} p @param {import('#lib/types.js').Journal} j */
export const evidenceCount = (p, j) => (p.id === 'sells_early' ? p.n : evidencePositions(p, j).length);
