// CoinGecko onchain client: one `get(path, query, { ttl })` that is rate limited, cached and retried.
import { createCache, createLimiter } from './queue.js';

export const BASE = 'https://pro-api.coingecko.com/api/v3/onchain';

export class CgError extends Error {
	/** @param {number} status @param {string} path */
	constructor(status, path) {
		super(`CoinGecko responded ${status} for ${path}`);
		this.status = status;
	}
}

/**
 * @param {{ key: string, fetchFn?: typeof fetch, limiter?: ReturnType<typeof createLimiter>, cache?: ReturnType<typeof createCache>, sleep?: (ms: number) => Promise<void>, retries?: number }} opts
 * @returns {Get & { stats: { network: number }, readonly pending: number }} `stats.network` counts the HTTP requests actually sent (cache hits are free);
 *   `pending` is the number of calls waiting in the queue or in flight
 */
export function createGet({ key, fetchFn = fetch, limiter = createLimiter(), cache = createCache(), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), retries = 3 }) {
	const stats = { network: 0 };
	/** @type {Get} */
	const get = (path, query = {}, { ttl = 60_000 } = {}) => {
		const qs = Object.entries(query)
			.filter(([, v]) => v !== undefined && v !== null)
			.sort(([a], [b]) => a.localeCompare(b))
			.map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
			.join('&');
		const url = BASE + path + (qs ? `?${qs}` : '');
		return cache.get(url, ttl, async () => {
			for (let attempt = 0; ; attempt++) {
				const res = await limiter.run(() => (stats.network++, fetchFn(url, { headers: { 'x-cg-pro-api-key': key, accept: 'application/json' } })));
				if (res.status === 404) return null;
				if (res.ok) return res.json();
				if ((res.status === 429 || res.status >= 500) && attempt < retries) {
					await sleep(1000 * 2 ** attempt);
					continue;
				}
				throw new CgError(res.status, path);
			}
		});
	};
	return /** @type {Get & { stats: { network: number }, readonly pending: number }} */ (Object.defineProperties(Object.assign(get, { stats }), { pending: { get: () => limiter.pending, enumerable: true } }));
}

/**
 * @callback Get
 * @param {string} path path after /api/v3/onchain
 * @param {Record<string, string | number | boolean | undefined | null>} [query]
 * @param {{ ttl?: number }} [opts] cache time in ms (default 60 s)
 * @returns {Promise<any>} parsed JSON, or null on 404
 */
