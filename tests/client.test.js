import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isSolanaAddress } from '../src/lib/address.js';
import { createGet } from '../src/lib/server/client.js';
import { createCache, createLimiter } from '../src/lib/server/queue.js';
import { chunk, fetchCandles, fetchPnl, fetchPools, windows } from '../src/lib/server/fetch.js';
import { DAY } from '../src/lib/journal/constants.js';

const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));

test('limiter: at most `concurrency` in flight and starts spaced by minGapMs', async () => {
	const lim = createLimiter({ minGapMs: 30, concurrency: 2 });
	let active = 0;
	let peak = 0;
	/** @type {number[]} */
	const starts = [];
	await Promise.all(
		Array.from({ length: 6 }, () =>
			lim.run(async () => {
				starts.push(Date.now());
				active++;
				peak = Math.max(peak, active);
				await sleep(60);
				active--;
			})
		)
	);
	assert.ok(peak <= 2);
	for (let i = 1; i < starts.length; i++) assert.ok(starts[i] - starts[i - 1] >= 25, `gap ${starts[i] - starts[i - 1]}`);
});

test('cache: concurrent calls share one load, entries expire, failures are not cached', async () => {
	let t = 1000;
	const cache = createCache({ now: () => t });
	let loads = 0;
	const load = async () => ++loads;
	const [a, b] = await Promise.all([cache.get('k', 100, load), cache.get('k', 100, load)]);
	assert.equal(a, b);
	assert.equal(loads, 1);
	t += 50;
	await cache.get('k', 100, load);
	assert.equal(loads, 1);
	t += 100;
	await cache.get('k', 100, load);
	assert.equal(loads, 2);
	let fails = 0;
	await assert.rejects(cache.get('bad', 100, async () => { fails++; throw new Error('x'); }));
	await sleep(1);
	await assert.rejects(cache.get('bad', 100, async () => { fails++; throw new Error('x'); }));
	assert.equal(fails, 2);
});

test('cache: evicts the oldest entry beyond max', async () => {
	const cache = createCache({ max: 2 });
	for (const k of ['a', 'b', 'c']) await cache.get(k, 1000, async () => k);
	assert.equal(cache.size, 2);
});

/** @param {(url: string) => { status: number, body?: any }} handler */
const fakeFetch = (handler) => /** @type {any} */ (async (/** @type {string} */ url, /** @type {any} */ init) => {
	const { status, body } = handler(url);
	assert.ok(init.headers['x-cg-pro-api-key'], 'the key goes in the header, never in the URL');
	assert.ok(!url.includes('KEY'));
	return { status, ok: status >= 200 && status < 300, json: async () => body };
});

test('get: sorts the query, caches by URL, retries 429 and 5xx with back-off, maps 404 to null', async () => {
	/** @type {string[]} */
	const urls = [];
	let n = 0;
	const get = createGet({
		key: 'KEY',
		limiter: createLimiter({ minGapMs: 0, concurrency: 4 }),
		sleep: async () => {},
		fetchFn: fakeFetch((url) => {
			urls.push(url);
			if (url.includes('/flaky')) return ++n < 3 ? { status: n === 1 ? 429 : 503 } : { status: 200, body: { ok: true } };
			if (url.includes('/missing')) return { status: 404 };
			if (url.includes('/dead')) return { status: 500 };
			return { status: 200, body: { ok: 1 } };
		})
	});
	await get('/x', { b: 2, a: 1, skip: undefined });
	await get('/x', { a: 1, b: 2 });
	assert.equal(urls.length, 1);
	assert.ok(urls[0].endsWith('/x?a=1&b=2'));
	assert.deepEqual(await get('/flaky'), { ok: true });
	assert.equal(n, 3);
	assert.equal(await get('/missing'), null);
	await assert.rejects(get('/dead'), /500/);
});

test('address validation: base58, 32 to 44 characters', () => {
	assert.ok(isSolanaAddress('28TRskzJU5runKdihVnEJHqNE22pwMYhvgBfe4PoWgmm'));
	assert.ok(isSolanaAddress('So11111111111111111111111111111111111111112'));
	for (const bad of ['', 'abc', '0OIl'.repeat(10), '28TRskzJU5runKdihVnEJHqNE22pwMYhvgBfe4PoWgmm ', 'x'.repeat(45), null, undefined, 42]) assert.ok(!isSolanaAddress(bad), String(bad));
});

test('windows: 90 days is three windows of at most 30 days, newest first, 1 s apart, no overlap', () => {
	const now = 1_800_000_000;
	const w = windows(now, 90);
	assert.equal(w.length, 3);
	assert.deepEqual(w[0], { from: now - 30 * DAY, to: now });
	assert.equal(w[1].to, w[0].from - 1);
	assert.equal(w[2].from, now - 90 * DAY);
	for (const x of w) assert.ok(x.to - x.from <= 30 * DAY);
	assert.equal(windows(now, 10).length, 1);
	assert.equal(windows(now, 31).length, 2);
});

test('chunk and batching: pools and tokens go 50 per request, duplicates removed', async () => {
	assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
	/** @type {string[]} */
	const paths = [];
	const get = /** @type {any} */ (async (/** @type {string} */ p) => { paths.push(p); return { data: [] }; });
	const pools = Array.from({ length: 120 }, (_, i) => `pool${i % 110}`);
	await fetchPools(get, pools);
	assert.equal(paths.length, 3, '110 distinct pools = 3 requests');
	assert.ok(paths.every((p) => (p.split('/').pop() ?? '').split(',').length <= 50));
});

test('pnl: pages with per_page=300 until all tokens are in', async () => {
	/** @type {any[]} */
	const queries = [];
	const get = /** @type {any} */ (async (/** @type {string} */ _p, /** @type {any} */ q) => {
		queries.push(q);
		const all = Array.from({ length: 450 }, (_, i) => ({ address: `m${i}` }));
		return { data: { attributes: { total_tokens: 450, token_stats: all.slice((q.page - 1) * q.per_page, q.page * q.per_page) } } };
	});
	const rows = await fetchPnl(get, 'W');
	assert.equal(rows.length, 450);
	assert.deepEqual(queries.map((q) => [q.page, q.per_page, q.networks]), [[1, 300, 'solana'], [2, 300, 'solana']]);
});

test('candles: token=<mint> always, limit <= 1000, pages back with before_timestamp = oldest - 1 and stops at the start', async () => {
	/** @type {any[]} */
	const queries = [];
	/** @type {number[]} */
	const oldest = [];
	const H = 3600;
	const end = 1_800_000_000;
	const get = /** @type {any} */ (async (/** @type {string} */ _p, /** @type {any} */ q) => {
		queries.push(q);
		const top = Math.min(q.before_timestamp - 1, end);
		const list = Array.from({ length: q.limit }, (_, i) => [Math.floor(top / H) * H - i * H, 1, 1, 1, 1, 1]);
		oldest.push(list[list.length - 1][0]);
		return { data: { attributes: { ohlcv_list: list } } };
	});
	const start = end - 2500 * H;
	const candles = await fetchCandles(get, 'POOL', 'MINT', { start, end, now: end + 10 * 86400 });
	assert.equal(queries.length, 3);
	assert.ok(queries.every((q) => q.token === 'MINT' && q.limit === 1000 && q.aggregate === 1));
	assert.equal(queries[1].before_timestamp, oldest[0] - 1, 'the next page ends right before the oldest candle of the previous one');
	assert.equal(queries[2].before_timestamp, oldest[1] - 1);
	assert.ok(candles[0][0] <= start);
	for (let i = 1; i < candles.length; i++) assert.ok(candles[i][0] > candles[i - 1][0], 'ascending, no duplicates');
});
