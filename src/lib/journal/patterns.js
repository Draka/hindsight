// Behaviour patterns. Each detector returns `{ id, claim, evidence, n, strength, effect, method }` or null when the evidence is too thin.
//
// strength = effect x n / (n + CONFIDENCE_N0)
//   effect in [0, 1] is how different the groups are (a win-rate gap, or how one-sided the after-sell moves are);
//   the second factor is a sample-size confidence that reaches 0.5 at n = 10 and 0.8 at n = 40.
// Weak signals: a pattern is `weak` when its strength is under HEADLINE_MIN_STRENGTH, or when the two groups it compares are not
// separated (their 95 % Wilson intervals overlap by a quarter of the narrower one or more; for the after-sell split, when the interval
// of the "higher" share contains one half). A weak pattern is never an exhibit or a headline: the page lists it quietly with its counts.
// Headline rule (see rankPatterns / pickHeadline): among the patterns that are not weak, the largest dollar impact (`impactUsd`, the
// money of the group the claim is about); on a wallet that lost money overall, claims about a loss come first. Ties: strength,
// then n, then PATTERN_ORDER. If no pattern qualifies, there is no headline and the journal says "no strong pattern".
// All statistics use complete CLOSED positions only (partial rows and tokens with unknown history are kept out).
import {
	AGE_BUCKETS, AGE_UNKNOWN, CONCENTRATION_K, CONFIDENCE_N0, HEADLINE_MIN_STRENGTH, HOLD_BUCKETS, MAX_FAILED_AFTER_SHARE, MIN_AFTER_7D, MIN_AFTER_POSITIONS,
	MIN_AFTER_SELLS, MIN_AGE_N, MIN_BUCKET_N, MIN_CONCENTRATION_N, MIN_CONCENTRATION_WINNERS, MIN_HOLD_N, MIN_POSITIONS_FOR_PATTERNS, MIN_SIZE_N, MIN_STREAK_GROUP,
	MIN_STREAK_PAIRS, SEPARATION_MAX_OVERLAP, WILSON_Z
} from './constants.js';
import { confidence, median, round, sum } from './stats.js';

/**
 * 95 % Wilson score interval of k successes in n trials.
 * @param {number} k @param {number} n @returns {[number, number]}
 */
export function wilson(k, n, z = WILSON_Z) {
	if (!n) return [0, 1];
	const p = k / n;
	const z2 = z * z;
	const d = 1 + z2 / n;
	const c = (p + z2 / (2 * n)) / d;
	const h = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / d;
	return [Math.max(0, c - h), Math.min(1, c + h)];
}

/**
 * Are two rates told apart by the data? No when their 95 % Wilson intervals overlap by a quarter of the narrower interval or more
 * (1 of 7 against 11 of 19 is not told apart; 2 of 20 against 30 of 40 is).
 * @param {{ k: number, n: number }} a @param {{ k: number, n: number }} b
 */
export function separated(a, b) {
	const [a0, a1] = wilson(a.k, a.n);
	const [b0, b1] = wilson(b.k, b.n);
	const overlap = Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
	const narrower = Math.min(a1 - a0, b1 - b0);
	return narrower > 0 ? overlap < SEPARATION_MAX_OVERLAP * narrower : overlap === 0;
}

/**
 * The weak flag of a pattern, from its strength and (for splits) whether the groups are separated.
 * @param {number} strength @param {boolean} split
 * @returns {{ weak: boolean, weakReason: 'low_strength' | 'not_separated' | null }}
 */
const weakness = (strength, split) =>
	strength < HEADLINE_MIN_STRENGTH ? { weak: true, weakReason: 'low_strength' } : !split ? { weak: true, weakReason: 'not_separated' } : { weak: false, weakReason: null };

/** Raw counts of a group for the weak-signal list @param {string} label @param {{ won: number, lost: number }} g */
const countsOf = (label, g) => ({ label, k: g.won, n: g.won + g.lost });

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
	const strength = strengthOf(effect, n);
	const groups = [countsOf(worst.id, worst), countsOf('rest', rest)];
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
		strength,
		effect: round(effect, 3),
		...weakness(strength, separated(groups[0], groups[1])),
		impactUsd: worst.realized,
		groups,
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
	// Prices lost to failed requests are not "no price": when too many failed, the pattern is withheld rather than built on a subset
	const failed = mine.filter((s) => s.after.h24.reason === 'fetch_failed').length;
	if (mine.length && failed > MAX_FAILED_AFTER_SHARE * mine.length) return null;
	// The evidence: sells with a 24 h price. Every figure of the pattern (24 h and 7 d) is computed over these sells only.
	const with24 = mine.filter((s) => s.after.h24.changePct !== null);
	if (with24.length < MIN_AFTER_SELLS) return null;
	const side = (/** @type {'h24'|'d7'} */ h) => {
		const xs = with24.filter((s) => s.after[h].changePct !== null);
		const ch = xs.map((s) => /** @type {number} */ (s.after[h].changePct));
		return {
			n: xs.length,
			medianChangePct: xs.length ? round(/** @type {number} */ (median(ch)), 4) : null,
			higher: ch.filter((c) => c > 0).length,
			lower: ch.filter((c) => c < 0).length,
			// What the sold tokens would be worth after the horizon minus what they were sold for. Only the part of a sell that belongs
			// to the complete position counts (a sell that also opened a partial row is cut to its covered amount).
			deltaUsd: round(sum(xs.map((s) => (s.countedAmount ?? s.amount) * ((s.after[h].price ?? s.price) - s.price))))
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
	const strength = strengthOf(effect, distinctPositions);
	const [lo, hi] = wilson(h24.higher, decided);
	return {
		id: 'sells_early',
		claim: { direction, positions: distinctPositions, h24, d7: d7.n >= MIN_AFTER_7D ? d7 : { ...d7, medianChangePct: null, withheld: 'too_few_sells_with_7d_price' }, failed },
		evidence: with24.map((s) => s.id),
		n: with24.length,
		strength,
		effect: round(effect, 3),
		...weakness(strength, direction !== 'even' && !(lo <= 0.5 && 0.5 <= hi)),
		// Selling before a rise is a cost on paper (negative); selling before a drop saved money (positive)
		impactUsd: round(-h24.deltaUsd),
		groups: [{ label: 'higher', k: h24.higher, n: decided }, { label: 'lower', k: h24.lower, n: decided }],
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
	const strength = strengthOf(effect, ps.length);
	const restRealized = round(sum(rest.map((p) => p.realized)));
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
			rest: { n: rest.length, realized: restRealized },
			total: round(sum(ps.map((p) => p.realized))),
			// When the other positions lost money between them, the claim is told from that side: "the other 54 lost $841"
			framing: restRealized < 0 ? 'rest_lost' : 'top_gained'
		},
		evidence: ps.map((p) => p.id),
		n: ps.length,
		strength,
		effect: round(effect, 3),
		...weakness(strength, true),
		impactUsd: restRealized < 0 ? restRealized : round(topGain),
		groups: [{ label: 'top', k, n: winners.length }],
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
	const strength = strengthOf(effect, Math.min(afterWin.length, afterLoss.length) * 2);
	const wins = (/** @type {import('#lib/types.js').Position[]} */ g) => g.filter((p) => p.outcome === 'won').length;
	const groups = [{ label: 'after_win', k: wins(afterWin), n: afterWin.length }, { label: 'after_loss', k: wins(afterLoss), n: afterLoss.length }];
	const lossRealized = round(sum(afterLoss.map((p) => p.realized)));
	return {
		id: 'streak',
		claim: {
			afterWin: { n: afterWin.length, winRate: round(w, 3), realized: round(sum(afterWin.map((p) => p.realized))) },
			afterLoss: { n: afterLoss.length, winRate: round(l, 3), realized: lossRealized },
			tilt: l < w ? 'worse_after_loss' : l > w ? 'better_after_loss' : 'even'
		},
		evidence: ps.map((p) => p.id),
		n: ps.length - 1,
		strength,
		effect: round(effect, 3),
		...weakness(strength, separated(groups[0], groups[1])),
		impactUsd: lossRealized,
		groups,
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
	const strength = strengthOf(effect, Math.min(best.n, worst.n) * 2);
	const groups = [countsOf(worst.id, worst), countsOf(best.id, best)];
	return {
		id: 'hold_time',
		claim: { best: best.id, worst: worst.id, buckets },
		evidence: ps.map((p) => p.id),
		n: ps.length,
		strength,
		effect: round(effect, 3),
		...weakness(strength, separated(groups[0], groups[1])),
		impactUsd: worst.realized,
		groups,
		method: `Hold time (first buy to close) in four buckets; win-rate gap between the best and the worst bucket with at least ${MIN_BUCKET_N} positions each.`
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
	if (small.n < MIN_BUCKET_N) return null;
	const effect = Math.abs(small.winRate - large.winRate);
	const strength = strengthOf(effect, third * 2);
	const tilt = large.winRate < small.winRate ? 'worse_when_larger' : large.winRate > small.winRate ? 'better_when_larger' : 'even';
	const counted = [countsOf('large', large), countsOf('small', small)];
	return {
		id: 'size',
		claim: { groups, tilt },
		evidence: ps.map((p) => p.id),
		n: ps.length,
		strength,
		effect: round(effect, 3),
		...weakness(strength, tilt !== 'even' && separated(counted[0], counted[1])),
		// The group with the lower win rate is the one the claim warns about
		impactUsd: tilt === 'worse_when_larger' ? large.realized : tilt === 'better_when_larger' ? small.realized : Math.min(small.realized, large.realized),
		groups: counted,
		method: 'Positions sorted by cost and cut in thirds; win-rate gap between the smallest and the largest third.'
	};
}

/**
 * Patterns in the order the journal shows them: those that are not weak first, by dollar impact (on a losing wallet the claims
 * about a loss lead), then the weak ones by strength.
 * @param {import('#lib/types.js').Pattern[]} patterns
 * @param {number} [walletRealized] the wallet's realized result over the same positions
 * @returns {import('#lib/types.js').Pattern[]}
 */
export function rankPatterns(patterns, walletRealized = 0) {
	const losing = walletRealized < 0;
	const tie = (/** @type {import('#lib/types.js').Pattern} */ a, /** @type {import('#lib/types.js').Pattern} */ b) =>
		b.strength - a.strength || b.n - a.n || PATTERN_ORDER.indexOf(a.id) - PATTERN_ORDER.indexOf(b.id);
	return [...patterns].sort((a, b) => {
		if (a.weak !== b.weak) return a.weak ? 1 : -1;
		if (a.weak) return tie(a, b);
		if (losing && (a.impactUsd < 0) !== (b.impactUsd < 0)) return a.impactUsd < 0 ? -1 : 1;
		return Math.abs(b.impactUsd) - Math.abs(a.impactUsd) || tie(a, b);
	});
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
	if (top.weak) return { patternId: null, reason: 'no_strong_pattern', minStrength: HEADLINE_MIN_STRENGTH };
	return { patternId: top.id, reason: null, minStrength: HEADLINE_MIN_STRENGTH };
}

/**
 * @param {import('#lib/types.js').Position[]} positions
 * @param {import('#lib/types.js').SellRecord[]} sells
 */
export function detectPatterns(positions, sells) {
	const all = [sellsEarlyPattern(sells, positions), agePattern(positions), concentrationPattern(positions), streakPattern(positions), holdPattern(positions), sizePattern(positions)];
	const found = /** @type {import('#lib/types.js').Pattern[]} */ (all.filter((p) => p !== null));
	const usedPositions = patternPositions(positions);
	const ranked = rankPatterns(found, sum(usedPositions.map((p) => p.realized)));
	const used = usedPositions.length;
	return { patterns: ranked, headline: pickHeadline(ranked, used), positionsUsed: used };
}
