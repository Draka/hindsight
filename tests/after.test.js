import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HOUR, DAY } from '../src/lib/journal/constants.js';
import { hourCandle, priceAfter, validateSeries } from '../src/lib/journal/after.js';

const H0 = 1_790_000_400 - (1_790_000_400 % HOUR); // an hour boundary
/** @param {number} hours offset from H0 @param {number} close @param {number} [vol] */
const c = (hours, close, vol = 100) => [H0 + hours * HOUR, close, close * 1.1, close * 0.9, close, vol];
const NOW = H0 + 40 * DAY;
const sell = { time: H0 + 10 * HOUR + 600, price: 1 };

test('uses the close of the last candle that is fully closed at sell + 24h', () => {
	// target = H0 + 34h + 600 s. The candle opening at 33h closes at 34h <= target, so its close counts; the 34h candle is still open.
	const candles = [c(30, 1.0), c(33, 0.8), c(34, 0.1), c(35, 0.05)];
	const r = priceAfter(sell, DAY, [{ pool: 'P', candles }], NOW);
	assert.equal(r.price, 0.8);
	assert.ok(Math.abs((r.changePct ?? 0) + 0.2) < 1e-9, 'price / sell price - 1');
	assert.equal(r.atTime, H0 + 34 * HOUR);
	assert.equal(r.staleSeconds, 600);
	assert.equal(r.reason, null);
});

test('hours without swaps are omitted: the close is carried forward while the series continues later', () => {
	const candles = [c(20, 1.2), c(28, 0.9), c(60, 0.5)]; // nothing between 28h and 60h
	const r = priceAfter(sell, DAY, [{ pool: 'P', candles }], NOW);
	assert.equal(r.price, 0.9);
	assert.ok((r.staleSeconds ?? 0) > 5 * HOUR);
	assert.equal(r.reason, null);
});

test('a series that stops long before the target is rejected and the fallback pool is used', () => {
	const curve = [c(0, 1.0), c(11, 1.1)]; // graduated: the curve pool stops at 12h
	const top = [c(11, 1.1), c(30, 0.7), c(34, 0.6)];
	const r = priceAfter(sell, DAY, [{ pool: 'CURVE', candles: curve }, { pool: 'TOP', candles: top }], NOW);
	assert.equal(r.price, 0.7, 'the 34h candle is still open at the target, so the 30h one is the last closed');
	assert.equal(r.pool, 'TOP');
	assert.equal(r.fallback, true);
});

test('no fallback: null with a reason, not an invented price', () => {
	const r = priceAfter(sell, DAY, [{ pool: 'CURVE', candles: [c(0, 1), c(11, 1.1)] }], NOW);
	assert.equal(r.price, null);
	assert.equal(r.changePct, null);
	assert.equal(r.reason, 'pool_candles_ended');
	assert.equal(priceAfter(sell, DAY, [], NOW).reason, 'no_candles');
});

test('a series that ends within 6 h of the target is accepted as stale (up to the edge of the data)', () => {
	const r = priceAfter(sell, DAY, [{ pool: 'P', candles: [c(0, 1), c(31, 0.4)] }], NOW);
	assert.equal(r.price, 0.4);
	const r2 = priceAfter(sell, DAY, [{ pool: 'P', candles: [c(0, 1), c(26, 0.4)] }], NOW);
	assert.equal(r2.reason, 'pool_candles_ended', 'more than 6 h stale at the end of the series');
});

test('a target in the future is null with reason in_future (7 d on a recent sell)', () => {
	const recent = { time: NOW - 3 * DAY, price: 1 };
	const candles = [c(37 * 24, 1)];
	assert.equal(priceAfter(recent, 7 * DAY, [{ pool: 'P', candles }], NOW).reason, 'in_future');
	assert.equal(priceAfter(recent, DAY, [{ pool: 'P', candles }], NOW).reason !== 'in_future', true);
});

test('candles that start after the target say so', () => {
	const r = priceAfter(sell, DAY, [{ pool: 'P', candles: [c(100, 1)] }], NOW);
	assert.equal(r.reason, 'candles_start_after_target');
});

test('series validation rejects the wrong token side (prices off by orders of magnitude)', () => {
	const candles = [c(0, 1), c(1, 1)];
	const legs = [{ time: H0 + 100, price: 1.05 }, { time: H0 + HOUR + 5, price: 0.95 }];
	assert.equal(validateSeries(candles, legs).ok, true);
	const wrong = legs.map((l) => ({ ...l, price: l.price * 1e-6 }));
	assert.equal(validateSeries(candles, wrong).ok, false);
	assert.equal(validateSeries(candles, []).ok, true, 'nothing to compare: accepted');
});

test('hourCandle finds the candle of an hour, or null when the hour is missing', () => {
	const candles = [c(0, 1), c(2, 2)];
	assert.equal(hourCandle(candles, H0 + 30)?.[4], 1);
	assert.equal(hourCandle(candles, H0 + HOUR + 30), null);
	assert.equal(hourCandle(candles, H0 + 2 * HOUR + 3599)?.[4], 2);
});
