// The app's CoinGecko client (server only). The key comes from the validated env (src/env.js).
import { COINGECKO_API_KEY } from '$app/env/private';
import { createGet } from './client.js';

const dev = import.meta.env.DEV;
const base = createGet({ key: COINGECKO_API_KEY });

/** In development every answer is kept for an hour, so looking at the pages again does not spend the API budget. */
export const get = dev ? Object.assign(/** @type {typeof base} */ ((path, query, o) => base(path, query, { ...o, ttl: 60 * 60_000 })), { stats: base.stats }) : base;

/** Seconds the journal's "now" is rounded to: a minute in production, half an hour in development (stable cache keys) */
export const NOW_STEP = dev ? 1800 : 60;
