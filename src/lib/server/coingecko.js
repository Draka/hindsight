// The app's CoinGecko client (server only). The key comes from the validated env (src/env.js).
import { COINGECKO_API_KEY } from '$app/env/private';
import { createGet } from './client.js';

const dev = import.meta.env.DEV;
const base = createGet({ key: COINGECKO_API_KEY });

/** @type {import('./client.js').Get} */
const devGet = (path, query, o) => base(path, query, { ...o, ttl: 60 * 60_000 });
// Development with HINDSIGHT_FIXTURES=1: the test wallets answer from their saved fixtures (no API calls)
const fixtures = dev && process.env.HINDSIGHT_FIXTURES === '1' ? (await import('./dev-fixtures.js')).fixtureGet(devGet) : null;
/** In development every answer is kept for an hour, so looking at the pages again does not spend the API budget. */
export const get = fixtures
	? /** @type {typeof base} */ (Object.defineProperties(Object.assign(fixtures, { stats: base.stats }), { pending: { get: () => base.pending } }))
	: dev ? /** @type {typeof base} */ (Object.defineProperties(Object.assign(devGet, { stats: base.stats }), { pending: { get: () => base.pending } })) : base;

/** Seconds the journal's "now" is rounded to: a minute in production, half an hour in development (stable cache keys) */
export const NOW_STEP = dev ? 1800 : 60;
