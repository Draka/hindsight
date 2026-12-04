import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as K from '../src/lib/journal/constants.js';
import { agePattern, concentrationPattern, detectPatterns, holdPattern, patternPositions, pickHeadline, rankPatterns, sellsEarlyPattern, separated, sizePattern, streakPattern, wilson } from '../src/lib/journal/patterns.js';
import { position, T0 } from './helpers/make.js';

/** @param {string} bucket */
const ctx = (/** @type {string} */ bucket, /** @type {string} */ pool = bucket) => /** @type {any} */ ({ tokenAge: { bucket }, poolAge: { bucket: pool } });
/** @param {number} realized @param {string} [bucket] @param {Partial<import('../src/lib/types.js').Position>} [extra] */
const p = (realized, bucket, extra = {}) => position({ realized, context: bucket ? ctx(bucket) : null, ...extra });
const many = (/** @type {number} */ n, /** @type {(x: any, i: number) => any} */ f) => Array.from({ length: n }, f);

test('only complete closed positions feed the patterns (partial, uncertain, open are kept out)', () => {
	const ps = [p(10), p(-5), position({ quality: 'partial', status: 'partial', outcome: null }), position({ quality: 'uncertain' }), position({ status: 'open', outcome: null })];
	assert.equal(patternPositions(ps).length, 2);
});

test('age pattern: null under the minimum, then names the weakest bucket', () => {
	const thin = many(K.MIN_AGE_N - 1, () => p(-1, 'lt1h'));
	assert.equal(agePattern(thin), null);
	// 12 positions in <1h losing, 8 older winning
	const ps = [...many(12, () => p(-10, 'lt1h')), ...many(4, () => p(20, 'h1to24')), ...many(4, () => p(-5, 'h1to24'))];
	const r = agePattern(ps);
	assert.ok(r);
	assert.equal(r.id, 'age_at_buy');
	assert.equal(r.claim.focus, 'lt1h');
	assert.equal(r.claim.focusStats.n, 12);
	assert.equal(r.claim.focusStats.winRate, 0);
	assert.equal(r.claim.rest.winRate, 0.5);
	assert.equal(r.n, 20);
	assert.equal(r.evidence.length, 20);
	assert.ok(r.strength > 0 && r.strength <= 1);
});

test('age pattern: with too few token ages (graduated pump.fun tokens) it falls back to the pool age and says so', () => {
	const ps = [...many(8, () => p(-10, undefined, { context: ctx('unknown', 'lt1h') })), ...many(5, () => p(10, undefined, { context: ctx('unknown', 'h1to24') }))];
	const r = agePattern(ps);
	assert.ok(r);
	assert.equal(r.claim.basis, 'pool_age');
	assert.equal(r.claim.focus, 'lt1h');
	const known = [...many(8, () => p(-10, 'lt1h')), ...many(5, () => p(10, 'h1to24'))];
	assert.equal(agePattern(known)?.claim.basis, 'token_age');
});

test('age pattern: unknown ages are excluded and counted; one usable bucket is not a pattern', () => {
	const ps = [...many(10, () => p(-1, 'lt1h')), ...many(10, () => p(5, 'unknown'))];
	assert.equal(agePattern(ps), null, 'only one bucket with an age (and its pool age is unknown too)');
	const ps2 = [...many(6, () => p(-1, 'lt1h')), ...many(6, () => p(5, 'd1to7')), ...many(3, () => p(5, 'unknown'))];
	assert.equal(agePattern(ps2)?.claim.unknownExcluded, 3);
});

/** @param {number} i @param {number} change24 @param {number | null} [change7] @param {string} [pos] */
const sellRec = (i, change24, change7 = null, pos) => /** @type {any} */ ({
	id: `s${i}`, positionId: pos ?? `pos${i}`, amount: 100, price: 1, usd: 100,
	after: {
		h24: { price: 1 + change24, changePct: change24, reason: null },
		d7: change7 === null ? { price: null, changePct: null, reason: 'in_future' } : { price: 1 + change7, changePct: change7, reason: null }
	}
});

test('sells-early: counts higher/lower, medians, dollar delta; null below the minimum sells or positions', () => {
	const ps = many(10, () => position({}));
	const withIds = ps.map((x, i) => ({ ...x, id: `pos${i}` }));
	const sells = withIds.map((x, i) => sellRec(i, i < 8 ? 0.5 : -0.1, i < 6 ? 1.0 : null));
	const r = sellsEarlyPattern(sells, withIds);
	assert.ok(r);
	assert.equal(r.claim.direction, 'sold_early');
	assert.equal(r.claim.h24.higher, 8);
	assert.equal(r.claim.h24.lower, 2);
	assert.equal(r.claim.h24.medianChangePct, 0.5);
	assert.equal(r.claim.h24.deltaUsd, 8 * 50 - 2 * 10);
	assert.equal(r.claim.d7.n, 6);
	assert.equal(r.claim.d7.medianChangePct, 1);
	assert.equal(r.n, 10);
	assert.equal(sellsEarlyPattern(sells.slice(0, K.MIN_AFTER_SELLS - 1), withIds), null);
	// 10 sells but all of one position: confidence would be fake
	const one = withIds.slice(0, 1);
	assert.equal(sellsEarlyPattern(many(10, (_, i) => sellRec(i, 0.5, null, 'pos0')), one), null);
});

test('sells-early: sells of partial rows and sells with no price are ignored; "sold well" is reported as such', () => {
	const ps = [...many(9, (_, i) => position({ id: `pos${i}` })), position({ id: 'partial', quality: 'partial', status: 'partial', outcome: null })];
	const sells = [...many(9, (_, i) => sellRec(i, -0.4)), sellRec(99, 5, null, 'partial')];
	const r = sellsEarlyPattern(sells, ps);
	assert.ok(r);
	assert.equal(r.claim.direction, 'sold_well');
	assert.equal(r.n, 9);
	assert.equal(r.claim.h24.higher, 0);
});

test('concentration: top-3 share of gains against the rest', () => {
	const ps = [p(500), p(40), p(30), p(10), p(10), ...many(5, () => p(-50)), p(-1)];
	const r = concentrationPattern(ps);
	assert.ok(r);
	assert.equal(r.claim.k, 3);
	assert.equal(r.claim.topGainUsd, 570);
	assert.equal(r.claim.totalGainUsd, 590);
	assert.ok(Math.abs(r.claim.share - 570 / 590) < 0.001);
	assert.equal(r.claim.rest.n, ps.length - 3);
	assert.equal(r.claim.rest.realized, 10 + 10 - 250 - 1);
	assert.ok(r.effect > 0.8);
});

test('concentration: null when there are too few positions or winners', () => {
	assert.equal(concentrationPattern(many(K.MIN_CONCENTRATION_N - 1, () => p(10))), null);
	assert.equal(concentrationPattern([p(100), p(50), ...many(8, () => p(-5))]), null, 'two winners');
	// evenly spread gains: effect ~ 0
	const flat = concentrationPattern([...many(9, () => p(10)), ...many(3, () => p(-3))]);
	assert.ok(flat);
	assert.ok(flat.effect < 0.01);
});

test('streak: win rate after a win against after a loss, by close time; flat results are skipped', () => {
	// W W W W L L L L repeated: after a win 3/4 wins... build explicit sequence
	const seq = [1, 1, 1, 1, -1, -1, -1, -1, 1, -1, -1, -1, 1, 1, -1, -1, 0];
	const ps = seq.map((v, i) => p(v, undefined, { closeTime: T0 + i * 100 }));
	const r = streakPattern(ps);
	assert.ok(r);
	const real = seq.filter((v) => v !== 0);
	/** @type {boolean[]} */
	const aw = [];
	/** @type {boolean[]} */
	const al = [];
	for (let i = 1; i < real.length; i++) (real[i - 1] > 0 ? aw : al).push(real[i] > 0);
	assert.equal(r.claim.afterWin.n, aw.length);
	assert.equal(r.claim.afterLoss.n, al.length);
	assert.equal(r.claim.afterWin.winRate, Math.round((aw.filter(Boolean).length / aw.length) * 1000) / 1000);
	assert.equal(r.n, real.length - 1);
});

test('streak: null under the minimum pairs or when one side is thin', () => {
	assert.equal(streakPattern(many(K.MIN_STREAK_PAIRS, (_, i) => p(i % 2 ? 1 : -1, undefined, { closeTime: T0 + i }))), null, 'pairs = n-1 < minimum');
	const allWins = many(20, (_, i) => p(1, undefined, { closeTime: T0 + i }));
	assert.equal(streakPattern(allWins), null, 'no loss to follow');
});

test('hold time: best and worst bucket by win rate, needs two buckets with enough positions', () => {
	const ps = [...many(5, () => p(10, undefined, { holdSeconds: 60 })), ...many(5, () => p(-10, undefined, { holdSeconds: 7200 })), p(1, undefined, { holdSeconds: 1000 })];
	const r = holdPattern(ps);
	assert.ok(r);
	assert.equal(r.claim.best, 'lt5m');
	assert.equal(r.claim.worst, 'h1to24');
	assert.equal(holdPattern(ps.slice(0, 9)), null);
	assert.equal(holdPattern(many(12, () => p(10, undefined, { holdSeconds: 60 }))), null, 'one bucket only');
});

test('size: thirds by cost, win rate gap between smallest and largest', () => {
	const ps = [...many(5, (_, i) => p(10, undefined, { cost: 10 + i })), ...many(5, (_, i) => p(i < 2 ? 5 : -5, undefined, { cost: 100 + i })), ...many(5, (_, i) => p(-10, undefined, { cost: 1000 + i }))];
	const r = sizePattern(ps);
	assert.ok(r);
	assert.equal(r.claim.groups.length, 3);
	assert.equal(r.claim.groups[0].winRate, 1);
	assert.equal(r.claim.groups[2].winRate, 0);
	assert.equal(r.claim.tilt, 'worse_when_larger');
	assert.equal(r.effect, 1);
	assert.equal(sizePattern(ps.slice(0, K.MIN_SIZE_N - 1)), null);
});

test('ranking: dollar impact among the strong patterns; weak ones last by strength', () => {
	/** @type {any[]} */
	const mk = [
		{ id: 'size', strength: 0.3, n: 20, weak: false, impactUsd: -50 },
		{ id: 'streak', strength: 0.6, n: 30, weak: true, impactUsd: -900 },
		{ id: 'age_at_buy', strength: 0.5, n: 10, weak: false, impactUsd: -400 },
		{ id: 'concentration', strength: 0.7, n: 30, weak: false, impactUsd: 600 },
		{ id: 'hold_time', strength: 0.1, n: 30, weak: true, impactUsd: -10 }
	];
	assert.deepEqual(rankPatterns(mk, 100).map((x) => x.id), ['concentration', 'age_at_buy', 'size', 'streak', 'hold_time']);
	// A wallet that lost money leads with its losing habit, even when a gain story is larger
	const losing = rankPatterns(mk, -300);
	assert.deepEqual(losing.map((x) => x.id), ['age_at_buy', 'size', 'concentration', 'streak', 'hold_time']);
	assert.deepEqual(pickHeadline(losing, 20), { patternId: 'age_at_buy', reason: null, minStrength: K.HEADLINE_MIN_STRENGTH });
});

test('headline: "no strong pattern", "too few positions" and "no pattern" are distinct outcomes', () => {
	assert.equal(pickHeadline([/** @type {any} */ ({ id: 'size', strength: K.HEADLINE_MIN_STRENGTH - 0.01, n: 30, weak: true })], 30).reason, 'no_strong_pattern');
	assert.equal(pickHeadline([/** @type {any} */ ({ id: 'size', strength: 0.9, n: 30, weak: false })], K.MIN_POSITIONS_FOR_PATTERNS - 1).reason, 'too_few_positions');
	assert.equal(pickHeadline([], 30).reason, 'no_pattern_with_enough_evidence');
	assert.equal(pickHeadline([/** @type {any} */ ({ id: 'size', strength: K.HEADLINE_MIN_STRENGTH, n: 30, weak: false })], 30).patternId, 'size');
	// A split whose groups are not separated is a weak signal even when its strength passes
	assert.equal(pickHeadline([/** @type {any} */ ({ id: 'streak', strength: 0.5, n: 30, weak: true })], 30).reason, 'no_strong_pattern');
});

test('wilson interval and the separation test: 1 of 7 against 6 of 42 is not a habit; 2 of 20 against 30 of 40 is', () => {
	const [lo, hi] = wilson(1, 7);
	assert.ok(lo > 0.02 && lo < 0.03 && hi > 0.51 && hi < 0.52, `${lo} ${hi}`);
	assert.equal(separated({ k: 1, n: 7 }, { k: 6, n: 42 }), false);
	assert.equal(separated({ k: 2, n: 21 }, { k: 6, n: 27 }), false);
	assert.equal(separated({ k: 1, n: 7 }, { k: 11, n: 19 }), false);
	assert.equal(separated({ k: 2, n: 20 }, { k: 30, n: 40 }), true);
});

test('streak: a 1-of-7 group is below the 5-per-group minimum or flagged weak, never a strong claim', () => {
	// 50 positions: after a win 1 of 7 won, after a loss 6 of 42 (the mixed wallet's shape). Not a habit.
	const wins = new Set([1, 2, 8, 15, 22, 29, 36]);
	const ps = many(50, (_, i) => p(wins.has(i) ? 10 : -10, undefined, { closeTime: T0 + i * 100 }));
	const r = streakPattern(ps);
	assert.ok(r);
	assert.deepEqual(r.groups.map((g) => [g.k, g.n]), [[1, 7], [6, 42]]);
	assert.equal(r.weak, true);
});

test('sells-early: a sell that also opened a partial row counts only its covered part in the dollar figure', () => {
	const ps = many(10, (_, i) => p(1, undefined, { id: `pos${i}` }));
	const sells = many(10, (_, i) => sellRec(i, 0.1));
	sells[0].countedAmount = 10; // 90 of its 100 tokens belong to a partial row
	const r = sellsEarlyPattern(sells, ps);
	assert.ok(r);
	const full = sellsEarlyPattern(sells.map((s) => ({ ...s, countedAmount: s.amount })), ps);
	assert.ok(full);
	assert.ok(r.claim.h24.deltaUsd < full.claim.h24.deltaUsd);
});

test('detectPatterns on nothing returns an empty ranked list and no headline', () => {
	const r = detectPatterns([], []);
	assert.deepEqual(r.patterns, []);
	assert.equal(r.headline.patternId, null);
	assert.equal(r.positionsUsed, 0);
});
