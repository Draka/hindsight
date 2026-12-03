// Behaviour patterns. Each detector returns `{ id, claim, evidence, n, strength, effect, method }` or null when the evidence is too thin.
//
// strength = effect x n / (n + CONFIDENCE_N0)
//   effect in [0, 1] is how different the groups are (a win-rate gap, or how one-sided the after-sell moves are);
//   the second factor is a sample-size confidence that reaches 0.5 at n = 10 and 0.8 at n = 40.
// Headline rule (see pickHeadline): the strongest pattern whose strength >= HEADLINE_MIN_STRENGTH, ties broken by larger n and
// then by the fixed order of PATTERN_ORDER. If none reaches it, there is no headline and the journal says "no strong pattern".
// All statistics use complete CLOSED positions only (partial rows and tokens with unknown history are kept out).
import {
	AGE_BUCKETS, AGE_UNKNOWN, CONCENTRATION_K, CONFIDENCE_N0, HEADLINE_MIN_STRENGTH, HOLD_BUCKETS, MIN_AFTER_7D, MIN_AFTER_POSITIONS, MIN_AFTER_SELLS, MIN_AGE_N,
	MIN_BUCKET_N, MIN_CONCENTRATION_N, MIN_CONCENTRATION_WINNERS, MIN_HOLD_N, MIN_POSITIONS_FOR_PATTERNS, MIN_SIZE_N, MIN_STREAK_GROUP, MIN_STREAK_PAIRS
} from './constants.js';
import { confidence, median, round, sum } from './stats.js';

export const PATTERN_ORDER = ['sells_early', 'age_at_buy', 'concentration', 'streak', 'hold_time', 'size'];

/** @param {number} effect @param {number} n */
const strengthOf = (effect, n) => round(Math.max(0, Math.min(1, effect)) * confidence(n, CONFIDENCE_N0), 3);

/** @param {import('#lib/types.js').Position[]} positions */
export const patternPositions = (positions) => positions.filter((p) => p.status === 'closed' && p.quality === 'complete' && p.outcome !== null);

/** @param {import('#lib/types.js').Position[]} ps */
function groupStats(ps) {
	const won = ps.filter((p) => p.outcome === 'won').length;
	const lost = ps.filter((p) => p.outcome === 'lost').length;
	const decided = won + lost;
	return {
		n: ps.length,
		won,
		lost,
		winRate: decided ? round(won / decided, 3) : null,
		realized: round(sum(ps.map((p) => p.realized))),
		medianReturnPct: ps.length ? round(/** @type {number} */ (median(ps.map((p) => p.returnPct ?? 0))), 4) : null
	};
}

/**
 * Result by token age at the first buy. Basis: the token age (oldest pool we can see) when at least MIN_AGE_N positions have one;
 * pump.fun tokens that graduated before the wallet bought have only a lower bound, so on such wallets the pattern falls back to
 * the age of the pool bought into and says so in `claim.basis`.
 * @param {import('#lib/types.js').Position[]} positions
 * @returns {import('#lib/types.js').Pattern | null}
 */
export function agePattern(positions) {
	const all = patternPositions(positions);
	/** @param {'tokenAge' | 'poolAge'} key */
	const known = (key) => all.filter((p) => p.context?.[key] && p.context[key].bucket !== AGE_UNKNOWN);
	const basis = known('tokenAge').length >= MIN_AGE_N ? 'tokenAge' : 'poolAge';
	const ps = known(basis);
	const bucketOf = (/** @type {import('#lib/types.js').Position} */ p) => p.context?.[basis]?.bucket;
	if (ps.length < MIN_AGE_N) return null;
	const buckets = AGE_BUCKETS.map((b) => b.id).map((id) => {
		const g = ps.filter((p) => bucketOf(p) === id);
		return { id, ...groupStats(g) };
	});
	const usable = buckets.filter((b) => b.n >= MIN_BUCKET_N && b.winRate !== null);
	if (usable.length < 2) return null;
	// Focus: the bucket with the worst total result
	const worst = [...usable].sort((a, b) => a.realized - b.realized)[0];
	const rest = groupStats(ps.filter((p) => bucketOf(p) !== worst.id));
	if (rest.n < MIN_BUCKET_N || rest.winRate === null || worst.winRate === null) return null;
	const effect = Math.abs(rest.winRate - worst.winRate);
	const n = Math.min(worst.n, rest.n) * 2;
	return {
		id: 'age_at_buy',
		claim: {
			basis: basis === 'tokenAge' ? 'token_age' : 'pool_age',
			focus: worst.id,
			focusStats: worst,
			rest,
			buckets,
			unknownExcluded: all.length - ps.length
		},
		evidence: ps.map((p) => p.id),
		n: ps.length,
		strength: strengthOf(effect, n),
		effect: round(effect, 3),
		method: 'Win rate of the positions bought in the weakest age bucket (by total result) against all the others; strength uses the smaller group.'
	};
}

/**
 * What the price did after the wallet sold. Uses sells of complete positions only.
 * @param {import('#lib/types.js').SellRecord[]} sells
 * @param {import('#lib/types.js').Position[]} positions
 * @returns {import('#lib/types.js').Pattern | null}
 */
export function sellsEarlyPattern(sells, positions) {
	const ok = new Set(patternPositions(positions).map((p) => p.id));
	const mine = sells.filter((s) => s.positionId && ok.has(s.positionId));
	const with24 = mine.filter((s) => s.after.h24.changePct !== null);
	if (with24.length < MIN_AFTER_SELLS) return null;
	const side = (/** @type {'h24'|'d7'} */ h) => {
		const xs = mine.filter((s) => s.after[h].changePct !== null);
		const ch = xs.map((s) => /** @type {number} */ (s.after[h].changePct));
		return {
			n: xs.length,
			medianChangePct: xs.length ? round(/** @type {number} */ (median(ch)), 4) : null,
			higher: ch.filter((c) => c > 0).length,
			lower: ch.filter((c) => c < 0).length,
			// What the sold tokens would be worth after the horizon minus what they were sold for
			deltaUsd: round(sum(xs.map((s) => s.amount * ((s.after[h].price ?? s.price) - s.price))))
		};
	};
	const h24 = side('h24');
	const d7 = side('d7');
	const decided = h24.higher + h24.lower;
	// Sells of one position cluster in time and move together, so the confidence counts positions, not sells
	const distinctPositions = new Set(with24.map((s) => s.positionId)).size;
	if (!decided || distinctPositions < MIN_AFTER_POSITIONS) return null;
	const effect = Math.abs(h24.higher - h24.lower) / decided;
	const direction = h24.higher > h24.lower ? 'sold_early' : h24.higher < h24.lower ? 'sold_well' : 'even';
	return {
		id: 'sells_early',
		claim: { direction, positions: distinctPositions, h24, d7: d7.n >= MIN_AFTER_7D ? d7 : { ...d7, medianChangePct: null, withheld: 'too_few_sells_with_7d_price' } },
		evidence: with24.map((s) => s.id),
		n: with24.length,
		strength: strengthOf(effect, distinctPositions),
		effect: round(effect, 3),
		method: 'Price 24 h and 7 d after each sell (last fully closed hourly candle) against the sell price; effect = |higher - lower| / sells with a price, so 1 means every sell was followed by the same direction; confidence counts the distinct positions, not the sells.'
	};
}

/**
 * How much of the gains the best positions carry.
 * @param {import('#lib/types.js').Position[]} positions
 * @returns {import('#lib/types.js').Pattern | null}
 */
export function concentrationPattern(positions) {
	const ps = patternPositions(positions);
	const winners = ps.filter((p) => p.outcome === 'won').sort((a, b) => b.realized - a.realized);
	if (ps.length < MIN_CONCENTRATION_N || winners.length < MIN_CONCENTRATION_WINNERS) return null;
	const k = Math.min(CONCENTRATION_K, winners.length - 1);
	if (k < 1) return null;
	const top = winners.slice(0, k);
	const topSet = new Set(top.map((p) => p.id));
	const rest = ps.filter((p) => !topSet.has(p.id));
	const gains = sum(winners.map((p) => p.realized));
	const topGain = sum(top.map((p) => p.realized));
	const share = gains > 0 ? topGain / gains : 0;
	const baseline = k / winners.length;
	const effect = baseline < 1 ? Math.max(0, (share - baseline) / (1 - baseline)) : 0;
	return {
		id: 'concentration',
		claim: {
			k,
			topIds: top.map((p) => p.id),
			topGainUsd: round(topGain),
			totalGainUsd: round(gains),
			share: round(share, 3),
			baselineShare: round(baseline, 3),
			winners: winners.length,
			rest: { n: rest.length, realized: round(sum(rest.map((p) => p.realized))) },
			total: round(sum(ps.map((p) => p.realized)))
		},
		evidence: ps.map((p) => p.id),
		n: ps.length,
		strength: strengthOf(effect, ps.length),
		effect: round(effect, 3),
		method: `Top ${CONCENTRATION_K} winners' share of all gains, against the share k equal winners would have; effect = (share - equal share) / (1 - equal share).`
	};
}

/**
 * Win rate after a win against after a loss, positions ordered by close time. Flat results break no streak and are skipped.
 * @param {import('#lib/types.js').Position[]} positions
 * @returns {import('#lib/types.js').Pattern | null}
 */
export function streakPattern(positions) {
	const ps = patternPositions(positions)
		.filter((p) => p.outcome !== 'flat')
		.sort((a, b) => /** @type {number} */ (a.closeTime) - /** @type {number} */ (b.closeTime) || a.id.localeCompare(b.id));
	if (ps.length - 1 < MIN_STREAK_PAIRS) return null;
	/** @type {import('#lib/types.js').Position[]} */
	const afterWin = [];
	/** @type {import('#lib/types.js').Position[]} */
	const afterLoss = [];
	for (let i = 1; i < ps.length; i++) (ps[i - 1].outcome === 'won' ? afterWin : afterLoss).push(ps[i]);
	if (afterWin.length < MIN_STREAK_GROUP || afterLoss.length < MIN_STREAK_GROUP) return null;
	const rate = (/** @type {import('#lib/types.js').Position[]} */ g) => g.filter((p) => p.outcome === 'won').length / g.length;
	const w = rate(afterWin);
	const l = rate(afterLoss);
	const effect = Math.abs(w - l);
	return {
		id: 'streak',
		claim: {
			afterWin: { n: afterWin.length, winRate: round(w, 3), realized: round(sum(afterWin.map((p) => p.realized))) },
			afterLoss: { n: afterLoss.length, winRate: round(l, 3), realized: round(sum(afterLoss.map((p) => p.realized))) },
			tilt: l < w ? 'worse_after_loss' : l > w ? 'better_after_loss' : 'even'
		},
		evidence: ps.map((p) => p.id),
		n: ps.length - 1,
		strength: strengthOf(effect, Math.min(afterWin.length, afterLoss.length) * 2),
		effect: round(effect, 3),
		method: 'Positions ordered by close time; win rate of the position after a win against after a loss; strength uses the smaller group.'
	};
}

/**
 * @param {import('#lib/types.js').Position[]} positions
 * @returns {import('#lib/types.js').Pattern | null}
 */
export function holdPattern(positions) {
	const ps = patternPositions(positions).filter((p) => p.holdSeconds !== null);
	if (ps.length < MIN_HOLD_N) return null;
	const buckets = HOLD_BUCKETS.map((b, i) => {
		const lo = i ? HOLD_BUCKETS[i - 1].max : 0;
		const g = ps.filter((p) => /** @type {number} */ (p.holdSeconds) >= lo && /** @type {number} */ (p.holdSeconds) < b.max);
		return { id: b.id, ...groupStats(g) };
	});
	const usable = buckets.filter((b) => b.n >= MIN_BUCKET_N && b.winRate !== null);
	if (usable.length < 2) return null;
	const best = [...usable].sort((a, b) => /** @type {number} */ (b.winRate) - /** @type {number} */ (a.winRate) || b.realized - a.realized)[0];
	const worst = [...usable].sort((a, b) => /** @type {number} */ (a.winRate) - /** @type {number} */ (b.winRate) || a.realized - b.realized)[0];
	if (best.id === worst.id) return null;
	const effect = /** @type {number} */ (best.winRate) - /** @type {number} */ (worst.winRate);
	return {
		id: 'hold_time',
		claim: { best: best.id, worst: worst.id, buckets },
		evidence: ps.map((p) => p.id),
		n: ps.length,
		strength: strengthOf(effect, Math.min(best.n, worst.n) * 2),
		effect: round(effect, 3),
		method: 'Hold time (first buy to close) in four buckets; win-rate gap between the best and the worst bucket with at least 3 positions each.'
	};
}

/**
 * Size (cost of the position) in thirds, smallest to largest.
 * @param {import('#lib/types.js').Position[]} positions
 * @returns {import('#lib/types.js').Pattern | null}
 */
export function sizePattern(positions) {
	const ps = patternPositions(positions).sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
	if (ps.length < MIN_SIZE_N) return null;
	const third = Math.floor(ps.length / 3);
	const groups = [
		{ id: 'small', g: ps.slice(0, third) },
		{ id: 'medium', g: ps.slice(third, ps.length - third) },
		{ id: 'large', g: ps.slice(ps.length - third) }
	].map(({ id, g }) => ({ id, minCost: round(g[0].cost), maxCost: round(g[g.length - 1].cost), ...groupStats(g) }));
	const small = groups[0];
	const large = groups[2];
	if (small.winRate === null || large.winRate === null) return null;
	const effect = Math.abs(small.winRate - large.winRate);
	return {
		id: 'size',
		claim: { groups, tilt: large.winRate < small.winRate ? 'worse_when_larger' : large.winRate > small.winRate ? 'better_when_larger' : 'even' },
		evidence: ps.map((p) => p.id),
		n: ps.length,
		strength: strengthOf(effect, third * 2),
		effect: round(effect, 3),
		method: 'Positions sorted by cost and cut in thirds; win-rate gap between the smallest and the largest third.'
	};
}

/**
 * @param {import('#lib/types.js').Pattern[]} patterns
 * @returns {import('#lib/types.js').Pattern[]} strongest first
 */
export function rankPatterns(patterns) {
	return [...patterns].sort((a, b) => b.strength - a.strength || b.n - a.n || PATTERN_ORDER.indexOf(a.id) - PATTERN_ORDER.indexOf(b.id));
}

/**
 * @param {import('#lib/types.js').Pattern[]} ranked
 * @param {number} positionsUsed complete closed positions
 * @returns {import('#lib/types.js').Headline}
 */
export function pickHeadline(ranked, positionsUsed) {
	if (positionsUsed < MIN_POSITIONS_FOR_PATTERNS) return { patternId: null, reason: 'too_few_positions', minStrength: HEADLINE_MIN_STRENGTH };
	const top = ranked[0];
	if (!top) return { patternId: null, reason: 'no_pattern_with_enough_evidence', minStrength: HEADLINE_MIN_STRENGTH };
	if (top.strength < HEADLINE_MIN_STRENGTH) return { patternId: null, reason: 'no_strong_pattern', minStrength: HEADLINE_MIN_STRENGTH };
	return { patternId: top.id, reason: null, minStrength: HEADLINE_MIN_STRENGTH };
}

/**
 * @param {import('#lib/types.js').Position[]} positions
 * @param {import('#lib/types.js').SellRecord[]} sells
 */
export function detectPatterns(positions, sells) {
	const all = [sellsEarlyPattern(sells, positions), agePattern(positions), concentrationPattern(positions), streakPattern(positions), holdPattern(positions), sizePattern(positions)];
	const found = /** @type {import('#lib/types.js').Pattern[]} */ (all.filter((p) => p !== null));
	const ranked = rankPatterns(found);
	const used = patternPositions(positions).length;
	return { patterns: ranked, headline: pickHeadline(ranked, used), positionsUsed: used };
}
