// The price 24 h and 7 d after a sell, from fully closed hourly candles
import { AFTER_HORIZONS, HOUR, MAX_STALE_SECONDS, SERIES_MIN_INSIDE, SERIES_PRICE_TOLERANCE } from './constants.js';

/**
 * Index of the last candle with `ts <= t` in an ascending candle list, or -1.
 * @param {number[][]} candles @param {number} t
 */
function lastAtOrBefore(candles, t) {
	let lo = 0;
	let hi = candles.length - 1;
	let ans = -1;
	while (lo <= hi) {
		const mid = (lo + hi) >> 1;
		if (candles[mid][0] <= t) {
			ans = mid;
			lo = mid + 1;
		} else hi = mid - 1;
	}
	return ans;
}

/** The candle whose hour contains `time`, or null when that hour has no swaps @param {number[][]} candles @param {number} time */
export function hourCandle(candles, time) {
	const i = lastAtOrBefore(candles, time);
	return i >= 0 && candles[i][0] <= time && time < candles[i][0] + HOUR ? candles[i] : null;
}

/**
 * Is a candle series the right one for this token? Our own trade prices must fall inside the candle's [low, high] (+/- a
 * tolerance) for most of the hours we can compare. A wrong side (pool base vs quote) is off by orders of magnitude.
 * @param {number[][]} candles
 * @param {{ time: number, price: number }[]} legs trades of this token in this pool
 * @returns {{ ok: boolean, compared: number, inside: number }}
 */
export function validateSeries(candles, legs) {
	let compared = 0;
	let inside = 0;
	for (const l of legs) {
		const c = hourCandle(candles, l.time);
		if (!c) continue;
		compared++;
		const lo = c[3] * (1 - SERIES_PRICE_TOLERANCE);
		const hi = c[2] * (1 + SERIES_PRICE_TOLERANCE);
		if (l.price >= lo && l.price <= hi) inside++;
	}
	return { ok: compared === 0 || inside / compared >= SERIES_MIN_INSIDE, compared, inside };
}

/**
 * Price after `seconds` from a sell: the close of the last candle that is fully closed at `sell + seconds`
 * (open + 1 h <= target).
 * - Hours with no swaps are omitted by the API: if the series has later candles, the price did not move, so the close is
 *   carried forward and `staleSeconds` says by how much.
 * - If the series stops before the target (graduated pump.fun pool, dead pool) the next series (the token's top pool) is
 *   tried; a carried-forward close from a series that has ended is accepted only within MAX_STALE_SECONDS.
 * - A target in the future gives null with reason `in_future`.
 * @param {{ time: number, price: number }} sell
 * @param {number} seconds
 * @param {{ pool: string, candles: number[][] }[]} series preferred first
 * @param {number} now unix seconds
 * @returns {import('#lib/types.js').AfterPrice}
 */
export function priceAfter(sell, seconds, series, now) {
	const target = sell.time + seconds;
	const none = (/** @type {string} */ reason) => ({ price: null, changePct: null, atTime: null, staleSeconds: null, pool: null, fallback: false, reason });
	if (target > now) return none('in_future');
	if (!series.length) return none('no_candles');
	let endedBefore = false;
	let startedAfter = false;
	for (let s = 0; s < series.length; s++) {
		const { pool, candles } = series[s];
		const i = lastAtOrBefore(candles, target - HOUR);
		if (i < 0) {
			startedAfter = true;
			continue;
		}
		const c = candles[i];
		const stale = target - (c[0] + HOUR);
		const hasLater = i < candles.length - 1;
		if (!hasLater && stale > MAX_STALE_SECONDS) {
			endedBefore = true;
			continue;
		}
		const price = c[4];
		if (!(price > 0)) continue;
		return { price, changePct: price / sell.price - 1, atTime: c[0] + HOUR, staleSeconds: Math.max(0, stale), pool, fallback: s > 0, reason: null };
	}
	return none(endedBefore ? 'pool_candles_ended' : startedAfter ? 'candles_start_after_target' : 'no_candles');
}

/** @param {{ time: number, price: number }} sell @param {{ pool: string, candles: number[][] }[]} series @param {number} now */
export function afterSell(sell, series, now) {
	return Object.fromEntries(AFTER_HORIZONS.map((h) => [h.id, priceAfter(sell, h.seconds, series, now)]));
}
