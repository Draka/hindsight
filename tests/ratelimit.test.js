import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWalletLimit } from '../src/lib/server/ratelimit.js';
import { createCache, createLimiter } from '../src/lib/server/queue.js';

test('a client may start 10 new journals per 10 minutes; repeats and recently built journals are free', () => {
	let t = 0;
	const lim = createWalletLimit({ max: 10, windowMs: 600_000, builtTtlMs: 600_000, now: () => t });
	for (let i = 0; i < 10; i++) assert.equal(lim.allow('1.1.1.1', `w${i}:90`), true);
	assert.equal(lim.allow('1.1.1.1', 'w10:90'), false, 'the 11th new wallet is refused');
	assert.equal(lim.allow('1.1.1.1', 'w3:90'), true, 'asking again for one already counted is free');
	assert.equal(lim.allow('2.2.2.2', 'w10:90'), true, 'other clients are not affected');
	lim.built('w11:90');
	assert.equal(lim.allow('1.1.1.1', 'w11:90'), true, 'a journal built recently (served from cache) does not count');
	t = 600_001;
	assert.equal(lim.allow('1.1.1.1', 'w12:90'), true, 'the window slides');
});

test('the client table stays bounded', () => {
	const lim = createWalletLimit({ max: 1, maxClients: 3 });
	for (let i = 0; i < 10; i++) lim.allow(`ip${i}`, 'a');
	assert.equal(lim.allow('ip9', 'b'), false);
	assert.equal(lim.allow('ip0', 'b'), true, 'the oldest client was dropped');
});

test('the limiter reports what is waiting or in flight', async () => {
	const l = createLimiter({ minGapMs: 0, concurrency: 1 });
	/** @type {() => void} */
	let release = () => {};
	const a = l.run(() => new Promise((r) => (release = () => r(1))));
	const b = l.run(async () => 2);
	assert.equal(l.pending, 2);
	release();
	await Promise.all([a, b]);
	assert.equal(l.pending, 0);
});

test('cache: a reloaded key moves to the end, so eviction takes the oldest', async () => {
	let t = 0;
	const c = createCache({ max: 2, now: () => t });
	await c.get('a', 10, async () => 1);
	await c.get('b', 100, async () => 2);
	t = 20; // a expired
	await c.get('a', 100, async () => 3);
	await c.get('c', 100, async () => 4); // evicts b (oldest), not the fresh a
	assert.equal(await c.get('a', 100, async () => 99), 3);
	assert.equal(await c.get('b', 100, async () => 98), 98);
});
