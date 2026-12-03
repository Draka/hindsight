// Context per position: token/pool age at the first buy, current liquidity (labelled current) and the buy's share of that hour's volume
import { AGE_BUCKETS, AGE_UNKNOWN, HOUR, MAX_VOLUME_SHARE, PLACEHOLDER_END, PLACEHOLDER_START } from './constants.js';
import { hourCandle } from './after.js';

/** @param {number} t unix seconds */
export const isPlaceholderTime = (t) => t >= PLACEHOLDER_START && t <= PLACEHOLDER_END;

/** @param {number} seconds @returns {string} */
export function ageBucket(seconds) {
	for (const b of AGE_BUCKETS) if (seconds < b.max) return b.id;
	return AGE_BUCKETS[AGE_BUCKETS.length - 1].id;
}

/**
 * Age of one pool at a moment. A pool_created_at inside the May 2026 placeholder only says "older than May 2026":
 * the age is then a lower bound.
 * @param {import('#lib/types.js').PoolInfo | undefined} pool
 * @param {number} at unix seconds
 * @returns {import('#lib/types.js').Age}
 */
export function poolAge(pool, at) {
	if (!pool || pool.createdAt === null) return unknownAge('no_pool_data', pool?.address ?? null);
	const placeholder = isPlaceholderTime(pool.createdAt);
	const seconds = Math.max(0, at - pool.createdAt);
	const bucket = ageBucket(seconds);
	if (placeholder && bucket !== 'gt30d') return unknownAge('placeholder_not_old', pool.address);
	return { bucket, seconds, lowerBound: placeholder, olderThanMay2026: placeholder, source: 'traded_pool', pool: pool.address, reason: null };
}

/** @param {string} reason @param {string | null} pool @returns {import('#lib/types.js').Age} */
function unknownAge(reason, pool) {
	return { bucket: AGE_UNKNOWN, seconds: null, lowerBound: false, olderThanMay2026: false, source: null, pool, reason };
}

/**
 * Token age at the first buy. There is no token creation time, so it is the oldest pool we can see.
 * - The wallet traded the pump.fun bonding curve: that pool is the real start.
 * - Otherwise the oldest of the traded pools and the token's top pools.
 * - A graduated pump.fun token whose oldest visible pool is the graduation pool only has a lower bound: the age counts
 *   only when that bound already puts it in the oldest bucket, else it is unknown (reason graduated_curve_not_traded).
 * - A pool_created_at in the May 2026 placeholder counts as "older than May 2026" (lower bound).
 * @param {{ tradedPools: string[], topPools: string[], completedAt: number | null }} token
 * @param {Record<string, import('#lib/types.js').PoolInfo>} pools
 * @param {number} at unix seconds (first buy)
 * @param {Record<string, string | null>} dexOf dex of each traded pool
 * @returns {import('#lib/types.js').Age}
 */
export function tokenAge(token, pools, at, dexOf) {
	const curve = token.tradedPools.find((p) => dexOf[p] === 'pump-fun' && pools[p]?.createdAt != null);
	if (curve) return { ...poolAge(pools[curve], at), source: /** @type {const} */ ('bonding_curve') };
	/** @type {import('#lib/types.js').PoolInfo | null} */
	let oldest = null;
	for (const addr of [...token.tradedPools, ...token.topPools]) {
		const p = pools[addr];
		if (!p || p.createdAt === null) continue;
		if (!oldest || p.createdAt < /** @type {number} */ (oldest.createdAt)) oldest = p;
	}
	if (!oldest) return unknownAge('no_pool_data', null);
	const base = poolAge(oldest, at);
	const fromTop = !token.tradedPools.includes(oldest.address);
	/** @type {import('#lib/types.js').Age} */
	const age = { ...base, source: fromTop ? 'top_pool' : 'traded_pool' };
	const graduated = token.completedAt !== null && oldest.createdAt !== null && Math.abs(oldest.createdAt - token.completedAt) <= 120;
	if (graduated && !age.olderThanMay2026 && age.bucket !== 'gt30d') {
		// Unknown bucket, but keep what is certain: the token is at least this old
		return { ...unknownAge('graduated_curve_not_traded', oldest.address), seconds: age.seconds, lowerBound: true };
	}
	return graduated ? { ...age, lowerBound: true } : age;
}

/**
 * Share of the pool's hourly volume that one buy represents.
 * @param {{ time: number, usd: number }} buy
 * @param {number[][] | undefined} candles asc [ts, o, h, l, c, volumeUsd] of the buy's pool, token side
 * @returns {import('#lib/types.js').VolumeShare}
 */
export function volumeShare(buy, candles) {
	const empty = { share: null, buyUsd: buy.usd, hourVolumeUsd: null, hour: Math.floor(buy.time / HOUR) * HOUR };
	if (!candles?.length) return { ...empty, reason: 'no_candles_fetched' };
	const c = hourCandle(candles, buy.time);
	if (!c || !(c[5] > 0)) return { ...empty, reason: 'no_candle_for_hour' };
	const share = buy.usd / c[5];
	if (share > MAX_VOLUME_SHARE) return { ...empty, hourVolumeUsd: c[5], reason: 'exceeds_hour_volume' };
	return { share: Math.min(1, share), buyUsd: buy.usd, hourVolumeUsd: c[5], hour: c[0], reason: null };
}
