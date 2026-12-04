// Orchestrates the fetch in two stages and builds the Journal.
//   Stage 1 (about 1 s): trades and /pnl in parallel -> positions, summary, reconciliation. Prices after the sell say 'pending'.
//   Stage 2: transfers (label partial rows), pools and tokens (age, liquidity), then hourly candles per sold token (largest sells first)
//   -> context, after-sell prices, patterns.
import { buildJournal, seriesKey } from '#lib/journal/build.js';
import { AFTER_HORIZONS, DAY, DEFAULT_DAYS, HOUR, MAX_CANDLE_TOKENS, MAX_DAYS, MAX_STALE_SECONDS } from '#lib/journal/constants.js';
import { normalizeTrades } from '#lib/journal/legs.js';
import { parsePools, parseTokens } from '#lib/journal/parse.js';
import { fetchCandles, fetchPnl, fetchPools, fetchTokens, fetchWindowed } from './fetch.js';

/** @template T @param {Promise<T>} p @returns {Promise<T | null>} null when the call failed (not fatal) */
const soft = (p) => p.catch(() => null);

/**
 * Yields the journal after stage 1 and again after stage 2.
 * @param {import('./client.js').Get} get
 * @param {string} address
 * @param {{ now?: number, days?: number }} [opts]
 * @returns {AsyncGenerator<import('#lib/types.js').Journal>}
 */
export async function* streamJournal(get, address, opts = {}) {
	const now = opts.now ?? Math.floor(Date.now() / 1000);
	const days = Math.min(MAX_DAYS, Math.max(1, Math.floor(opts.days ?? DEFAULT_DAYS)));
	// Cost transparency: HTTP requests sent for this journal (calls answered from the cache are free)
	const stats = /** @type {{ stats?: { network: number } }} */ (get).stats;
	const startCount = stats?.network ?? 0;
	let calls = 0;
	const counted = /** @type {import('./client.js').Get} */ ((path, query, o) => (calls++, get(path, query, o)));
	const cost = () => ({ requests: stats ? stats.network - startCount : calls });

	// Stage 1: trades and /pnl. Transfers (which only label partial rows) start right behind them and are awaited in stage 2.
	const tradesP = fetchWindowed(counted, address, 'trades', { now, days });
	const pnlP = soft(fetchPnl(counted, address));
	const transfersP = soft(fetchWindowed(counted, address, 'transfers', { now, days }));
	transfersP.catch(() => {});
	const [tradesRes, pnl] = await Promise.all([tradesP, pnlP]);
	/** @type {import('#lib/types.js').JournalInputs} */
	const base = { address, now, days, trades: tradesRes.rows, pnl, transfers: null, truncated: tradesRes.truncated };
	yield { ...buildJournal({ ...base, stage: 1, pools: null, tokens: null, candles: null }), cost: cost() };
	base.transfers = (await transfersP)?.rows ?? null;

	// Stage 2: pools and tokens
	const { legs } = normalizeTrades(base.trades);
	const mints = [...new Set(legs.map((l) => l.mint))];
	const tradedPools = [...new Set(legs.map((l) => l.pool).filter((p) => !!p))];
	const [poolRes, tokenRes] = await Promise.all([soft(fetchPools(counted, /** @type {string[]} */ (tradedPools))), soft(fetchTokens(counted, mints))]);
	/** @type {Record<string, import('#lib/types.js').PoolInfo>} */
	const pools = {};
	/** @type {Record<string, import('#lib/types.js').TokenInfo>} */
	const tokens = {};
	for (const r of tokenRes ?? []) {
		const p = parseTokens(r);
		Object.assign(tokens, p.tokens);
		Object.assign(pools, p.pools);
	}
	for (const r of poolRes ?? []) Object.assign(pools, parsePools(r));

	// Candles for every pool of every sold token, largest sold value first, at most MAX_CANDLE_TOKENS tokens
	/** @type {Record<string, number[][]>} */
	const candles = {};
	/** Mints whose candle request failed: their after-sell prices are "unavailable", not "no data" @type {Set<string>} */
	const failed = new Set();
	/** @param {string} mint @param {Promise<number[][]>} p */
	const tracked = (mint, p) => p.catch(() => (failed.add(mint), null));
	const sold = new Map();
	for (const l of legs) if (l.side === 'sell') sold.set(l.mint, (sold.get(l.mint) ?? 0) + l.usd);
	const ranked = [...sold.entries()].sort((a, b) => b[1] - a[1]).map(([m]) => m);
	const order = ranked.slice(0, MAX_CANDLE_TOKENS);
	// Tokens past the cap are not looked up: their prices are unavailable, and the note says so
	for (const mint of ranked.slice(MAX_CANDLE_TOKENS)) failed.add(mint);
	await Promise.all(
		order.map(async (mint) => {
			const ml = legs.filter((l) => l.mint === mint);
			const lastSell = Math.max(...ml.filter((l) => l.side === 'sell').map((l) => l.time));
			const start = Math.min(...ml.map((l) => l.time)) - HOUR;
			const end = Math.min(now, lastSell + 7 * DAY + HOUR);
			const poolsOfMint = [...new Set(ml.map((l) => l.pool).filter((p) => !!p))].slice(0, 3);
			await Promise.all(
				poolsOfMint.map(async (pool) => {
					const c = await tracked(mint, fetchCandles(counted, /** @type {string} */ (pool), mint, { start, end, now }));
					if (c?.length) candles[seriesKey(/** @type {string} */ (pool), mint)] = c;
				})
			);
			// Fallback: when the traded pools' candles stop before an after-price we need (pump.fun graduation), add the top pool
			if (needsFallback(ml, poolsOfMint, candles, mint, now)) {
				const top = (tokens[mint]?.topPools ?? []).find((p) => !poolsOfMint.includes(p));
				if (top) {
					const c = await tracked(mint, fetchCandles(counted, top, mint, { start: lastSell - HOUR, end, now }));
					if (c?.length) candles[seriesKey(top, mint)] = c;
				}
			}
		})
	);
	yield { ...buildJournal({ ...base, stage: 2, pools, tokens, candles, candleFailures: [...failed] }), cost: cost() };
}

/**
 * @param {import('#lib/types.js').Leg[]} legs of one token
 * @param {(string | null)[]} pools traded pools fetched
 * @param {Record<string, number[][]>} candles
 * @param {string} mint @param {number} now
 */
export function needsFallback(legs, pools, candles, mint, now) {
	const lastTs = Math.max(0, ...pools.map((p) => { const c = p ? candles[seriesKey(p, mint)] : undefined; return c?.length ? c[c.length - 1][0] : 0; }));
	for (const l of legs) {
		if (l.side !== 'sell') continue;
		for (const h of AFTER_HORIZONS) {
			const target = l.time + h.seconds;
			if (target <= now && target - (lastTs + HOUR) > MAX_STALE_SECONDS) return true;
		}
	}
	return false;
}

/**
 * The final journal (after stage 2).
 * @param {import('./client.js').Get} get @param {string} address @param {{ now?: number, days?: number }} [opts]
 */
export async function loadJournal(get, address, opts) {
	/** @type {import('#lib/types.js').Journal | null} */
	let last = null;
	for await (const j of streamJournal(get, address, opts)) last = j;
	return /** @type {import('#lib/types.js').Journal} */ (last);
}
