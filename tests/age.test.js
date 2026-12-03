import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, HOUR, PLACEHOLDER_START } from '../src/lib/journal/constants.js';
import { ageBucket, isPlaceholderTime, poolAge, tokenAge, volumeShare } from '../src/lib/journal/context.js';

const AT = Date.UTC(2026, 10, 20) / 1000; // 2026-11-20
/** @param {string} address @param {number | null} createdAt @param {string | null} [dex] @returns {import('../src/lib/types.js').PoolInfo} */
const pool = (address, createdAt, dex = 'pumpswap') => ({ address, createdAt, createdRaw: null, reserveUsd: 1000, name: null, dex, baseMint: null, quoteMint: null });

test('age buckets: <1h, 1-24h, 1-7d, 7-30d, >30d at their edges', () => {
	assert.equal(ageBucket(0), 'lt1h');
	assert.equal(ageBucket(HOUR - 1), 'lt1h');
	assert.equal(ageBucket(HOUR), 'h1to24');
	assert.equal(ageBucket(DAY - 1), 'h1to24');
	assert.equal(ageBucket(DAY), 'd1to7');
	assert.equal(ageBucket(7 * DAY), 'd7to30');
	assert.equal(ageBucket(30 * DAY), 'gt30d');
});

test('a real pool_created_at gives an exact age; before-creation clamps to zero', () => {
	const a = poolAge(pool('P', AT - 2 * HOUR), AT);
	assert.equal(a.bucket, 'h1to24');
	assert.equal(a.seconds, 2 * HOUR);
	assert.equal(a.lowerBound, false);
	assert.equal(poolAge(pool('P', AT + 5), AT).seconds, 0);
});

test('the 2026-05-01T00:00-00:10 stamp is a placeholder: older than May 2026, a lower bound in the >30d bucket', () => {
	assert.ok(isPlaceholderTime(PLACEHOLDER_START));
	assert.ok(isPlaceholderTime(PLACEHOLDER_START + 306));
	assert.ok(!isPlaceholderTime(PLACEHOLDER_START + 11 * 60));
	const a = poolAge(pool('P', PLACEHOLDER_START + 5), AT);
	assert.equal(a.bucket, 'gt30d');
	assert.equal(a.olderThanMay2026, true);
	assert.equal(a.lowerBound, true);
	assert.ok((a.seconds ?? 0) > 200 * DAY);
});

test('no pool data: unknown with a reason, never a guess', () => {
	const a = poolAge(undefined, AT);
	assert.equal(a.bucket, 'unknown');
	assert.equal(a.seconds, null);
	assert.equal(a.reason, 'no_pool_data');
});

test('token age is the OLDEST pool we can see (traded pool plus top pools)', () => {
	const pools = { TRADED: pool('TRADED', AT - 2 * HOUR), TOP: pool('TOP', AT - 10 * DAY) };
	const a = tokenAge({ tradedPools: ['TRADED'], topPools: ['TOP'], completedAt: null }, pools, AT, { TRADED: 'raydium' });
	assert.equal(a.bucket, 'd7to30');
	assert.equal(a.source, 'top_pool');
	const b = poolAge(pools.TRADED, AT);
	assert.equal(b.bucket, 'h1to24', 'the pool age of the traded pool alone stays separate');
});

test('a traded pump.fun bonding curve is the token start, even when a graduated pool exists', () => {
	const pools = { CURVE: pool('CURVE', AT - 3 * HOUR, 'pump-fun'), GRAD: pool('GRAD', AT - 20 * 60) };
	const completedAt = AT - 20 * 60;
	const a = tokenAge({ tradedPools: ['CURVE', 'GRAD'], topPools: [], completedAt }, pools, AT, { CURVE: 'pump-fun', GRAD: 'pumpswap' });
	assert.equal(a.bucket, 'h1to24');
	assert.equal(a.source, 'bonding_curve');
	assert.equal(a.lowerBound, false);
});

test('a graduated pump.fun token whose curve was not traded is unknown (only a lower bound), not "<1h"', () => {
	const completedAt = AT - 20 * 60;
	const pools = { GRAD: pool('GRAD', completedAt) };
	const a = tokenAge({ tradedPools: ['GRAD'], topPools: ['GRAD'], completedAt }, pools, AT, { GRAD: 'pumpswap' });
	assert.equal(a.bucket, 'unknown');
	assert.equal(a.reason, 'graduated_curve_not_traded');
	assert.equal(a.lowerBound, true);
	assert.equal(a.seconds, 20 * 60, 'the lower bound is kept');
});

test('a graduated token whose graduation pool is itself older than 30 days stays >30d (the bound is enough)', () => {
	const completedAt = AT - 40 * DAY;
	const a = tokenAge({ tradedPools: ['G'], topPools: [], completedAt }, { G: pool('G', completedAt) }, AT, { G: 'pumpswap' });
	assert.equal(a.bucket, 'gt30d');
	assert.equal(a.lowerBound, true);
});

test('placeholder pool among the top pools makes an old token older than May 2026', () => {
	const pools = { TRADED: pool('TRADED', AT - HOUR / 2), MAIN: pool('MAIN', PLACEHOLDER_START + 3) };
	const a = tokenAge({ tradedPools: ['TRADED'], topPools: ['MAIN'], completedAt: null }, pools, AT, { TRADED: 'orca' });
	assert.equal(a.bucket, 'gt30d');
	assert.equal(a.olderThanMay2026, true);
});

test('buy share of the hour volume comes from the candle of that hour', () => {
	const hour = Math.floor(AT / HOUR) * HOUR;
	const candles = [[hour - HOUR, 1, 1, 1, 1, 100], [hour, 1, 2, 1, 2, 1000]];
	const v = volumeShare({ time: hour + 120, usd: 50 }, candles);
	assert.equal(v.share, 0.05);
	assert.equal(v.hourVolumeUsd, 1000);
	// the hour is missing (the API omits hours without swaps)
	assert.equal(volumeShare({ time: hour + 2 * HOUR + 5, usd: 50 }, candles).reason, 'no_candle_for_hour');
	assert.equal(volumeShare({ time: hour, usd: 50 }, undefined).reason, 'no_candles_fetched');
	assert.equal(volumeShare({ time: hour, usd: 5000 }, candles).share, null, 'a buy bigger than the whole hour means the wrong candle');
});
