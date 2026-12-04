// Fetchers: one function per endpoint family, all through an injected `get` (rate limited and cached by the client).
// Request counts for a 90-day journal are in docs/DATA.md section 7.
import { DAY, HOUR, WINDOW_DAYS } from '#lib/journal/constants.js';

const PER_PAGE = 300;
/** 20 pages of 300 = 6,000 rows per 30-day window; past that the window is marked truncated (its oldest rows are missing) */
export const MAX_CURSOR_PAGES = 20;
const MAX_CANDLE_PAGES = 4;
const BATCH = 50;

/**
 * Splits [now - days, now] into windows of at most 30 days, newest first. Both ends are inclusive, so the next window ends 1 s before.
 * @param {number} now @param {number} days
 * @returns {{ from: number, to: number }[]}
 */
export function windows(now, days) {
	const start = now - days * DAY;
	/** @type {{ from: number, to: number }[]} */
	const out = [];
	let to = now;
	while (to > start) {
		const from = Math.max(start, to - WINDOW_DAYS * DAY);
		out.push({ from, to });
		to = from - 1;
	}
	return out;
}

/**
 * Rows of a windowed, cursor-paged wallet endpoint (trades or transfers), all windows in parallel.
 * @param {import('./client.js').Get} get @param {string} address @param {'trades' | 'transfers'} kind
 * @param {{ now: number, days: number }} opts
 * @returns {Promise<{ rows: any[], requests: number, truncated: { from: number, to: number }[] }>}
 */
export async function fetchWindowed(get, address, kind, { now, days }) {
	let requests = 0;
	/** @type {{ from: number, to: number }[]} */
	const truncated = [];
	const perWindow = await Promise.all(
		windows(now, days).map(async ({ from, to }) => {
			/** @type {any[]} */
			const rows = [];
			let cursor;
			for (let page = 0; page < MAX_CURSOR_PAGES; page++) {
				const res = await get(
					`/networks/solana/wallets/${address}/${kind}`,
					{ from, to, per_page: PER_PAGE, cursor, ...(kind === 'trades' ? { include_anomalous: true } : {}) },
					{ ttl: to < now - DAY ? 10 * 60_000 : 60_000 }
				);
				requests++;
				rows.push(...(res?.data ?? []));
				cursor = res?.meta?.next_cursor;
				if (!cursor) break;
			}
			// Rows come newest first: a cursor left over means the oldest rows of this window were not read
			if (cursor) truncated.push({ from, to });
			return rows;
		})
	);
	return { rows: perWindow.flat(), requests, truncated: truncated.sort((a, b) => b.to - a.to) };
}

/**
 * All token rows of /pnl (all-time, average cost, cash rows included).
 * @param {import('./client.js').Get} get @param {string} address
 * @returns {Promise<any[]>}
 */
export async function fetchPnl(get, address) {
	/** @type {any[]} */
	const all = [];
	for (let page = 1; page <= 10; page++) {
		const res = await get(`/wallets/${address}/pnl`, { networks: 'solana', per_page: PER_PAGE, page }, { ttl: 5 * 60_000 });
		const stats = res?.data?.attributes?.token_stats ?? [];
		all.push(...stats);
		const total = Number(res?.data?.attributes?.total_tokens ?? 0);
		if (stats.length < PER_PAGE || all.length >= total) break;
	}
	return all;
}

/** @template T @param {T[]} xs @param {number} n @returns {T[][]} */
export function chunk(xs, n) {
	/** @type {T[][]} */
	const out = [];
	for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
	return out;
}

/**
 * Pool attributes for the pools the wallet traded (age, current reserve), 50 per request.
 * @param {import('./client.js').Get} get @param {string[]} pools
 * @returns {Promise<any[]>} raw responses
 */
export function fetchPools(get, pools) {
	return Promise.all(chunk([...new Set(pools)], BATCH).map((c) => get(`/networks/solana/pools/multi/${c.join(',')}`, {}, { ttl: 60 * 60_000 })));
}

/**
 * Token info with their top pools (and those pools' attributes in `included`), 50 per request.
 * @param {import('./client.js').Get} get @param {string[]} mints
 * @returns {Promise<any[]>} raw responses
 */
export function fetchTokens(get, mints) {
	return Promise.all(chunk([...new Set(mints)], BATCH).map((c) => get(`/networks/solana/tokens/multi/${c.join(',')}`, { include: 'top_pools' }, { ttl: 10 * 60_000 })));
}

/**
 * Hourly candles of one token in one pool covering [start, end], newest page first, merged ascending.
 * `token=<mint>` is mandatory: without it the API returns the pool's base token, which is the wrong side in 1 of 4 pools.
 * @param {import('./client.js').Get} get @param {string} pool @param {string} mint
 * @param {{ start: number, end: number, now: number }} range unix seconds
 * @returns {Promise<number[][]>} `[ts, o, h, l, c, volumeUsd]` ascending
 */
export async function fetchCandles(get, pool, mint, { start, end, now }) {
	/** @type {Map<number, number[]>} */
	const byTs = new Map();
	// Align to the hour so repeated requests share a cache key
	let before = (Math.floor(end / HOUR) + 1) * HOUR;
	const settled = end < now - 2 * HOUR;
	for (let page = 0; page < MAX_CANDLE_PAGES; page++) {
		const res = await get(
			`/networks/solana/pools/${pool}/ohlcv/hour`,
			{ aggregate: 1, limit: 1000, before_timestamp: before, currency: 'usd', token: mint },
			{ ttl: settled ? 24 * 60 * 60_000 : 5 * 60_000 }
		);
		/** @type {number[][]} */
		const list = res?.data?.attributes?.ohlcv_list ?? [];
		if (!list.length) break;
		let oldest = Infinity;
		for (const c of list) {
			byTs.set(c[0], c);
			if (c[0] < oldest) oldest = c[0];
		}
		if (oldest <= start) break;
		before = oldest - 1;
	}
	return [...byTs.values()].sort((a, b) => a[0] - b[0]);
}
