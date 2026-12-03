import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeTrades } from '../src/lib/journal/legs.js';
import { buildPositions, splitHops } from '../src/lib/journal/positions.js';
import { A, B, T0, buy, sell, trade, USDC_MINT } from './helpers/make.js';

const pos = (/** @type {any[]} */ rows) => buildPositions(splitHops(normalizeTrades(rows).legs).trading);

test('one cycle: average cost inside the cycle, hold time first buy to close', () => {
	// buy 100 for $10, buy 100 for $30 (avg $0.20), sell 100 for $50 -> cost of sold 20, realized 30; then sell the rest for $10 -> realized -10
	const [p, ...rest] = pos([buy(A, 100, 10, T0), buy(A, 100, 30, T0 + 60), sell(A, 100, 50, T0 + 120), sell(A, 100, 10, T0 + 600)]);
	assert.equal(rest.length, 0);
	assert.equal(p.status, 'closed');
	assert.equal(p.cost, 40);
	assert.equal(p.proceeds, 60);
	assert.ok(Math.abs(p.realized - 20) < 1e-9);
	assert.equal(p.holdSeconds, 600);
	assert.equal(p.buys, 2);
	assert.equal(p.sells, 2);
	assert.equal(p.outcome, 'won');
});

test('a token bought again after it was sold out starts a new cycle', () => {
	const ps = pos([buy(A, 100, 10, T0), sell(A, 100, 20, T0 + 10), buy(A, 50, 10, T0 + 20), sell(A, 50, 5, T0 + 30)]);
	assert.equal(ps.length, 2);
	assert.deepEqual(ps.map((p) => [p.id.endsWith(':0'), p.outcome]), [[true, 'won'], [false, 'lost']]);
});

test('still holding: an open position with realized from the sold part only', () => {
	const [p] = pos([buy(A, 100, 100, T0), sell(A, 40, 60, T0 + 10)]);
	assert.equal(p.status, 'open');
	assert.ok(Math.abs(p.realized - 20) < 1e-9);
	assert.ok(Math.abs(p.openAmount - 60) < 1e-9);
	assert.ok(Math.abs(p.openCost - 60) < 1e-9);
	assert.equal(p.holdSeconds, null);
	assert.equal(p.outcome, null);
});

test('dust left after the last sell (token fees) does not keep the cycle open', () => {
	const [p] = pos([buy(A, 1000, 100, T0), sell(A, 995, 90, T0 + 10)]);
	assert.equal(p.status, 'closed');
	assert.equal(p.quality, 'complete');
});

test('a sell with nothing bought in the window is a partial row, and several orphan sells merge into one', () => {
	const ps = pos([sell(A, 100, 30, T0), sell(A, 50, 20, T0 + 10)]);
	assert.equal(ps.length, 1);
	assert.equal(ps[0].status, 'partial');
	assert.equal(ps[0].quality, 'partial');
	assert.equal(ps[0].proceeds, 50);
	assert.equal(ps[0].realized, 50, 'zero cost');
	assert.equal(ps[0].outcome, null);
	assert.equal(ps[0].holdSeconds, null);
	assert.equal(ps[0].sells, 2);
});

test('a sell larger than what was bought closes the cycle and the excess is a partial row', () => {
	const ps = pos([buy(A, 100, 100, T0), sell(A, 300, 300, T0 + 10)]);
	assert.equal(ps.length, 2);
	const [full, partial] = ps;
	assert.equal(full.status, 'closed');
	assert.ok(Math.abs(full.proceeds - 100) < 1e-9);
	assert.ok(Math.abs(full.realized) < 1e-9);
	assert.equal(partial.status, 'partial');
	assert.ok(Math.abs(partial.proceeds - 200) < 1e-9);
	assert.ok(Math.abs(partial.surplusAmount - 200) < 1e-9);
	// the sell itself belongs to both rows' sell lists: the journal assigns it to the complete one
	assert.equal(full.sellIds[0], partial.sellIds[0]);
});

test('routing hops (same token bought and sold in one transaction) are not positions', () => {
	const hop1 = trade({ from: USDC_MINT, to: A, fromAmt: 50, toAmt: 1000, fromUsd: 50, tx: 'TXH', ix: 3, t: T0 });
	const hop2 = trade({ from: A, to: B, fromAmt: 1000, toAmt: 9000, fromUsd: 50, toUsd: 49, tx: 'TXH', ix: 5, t: T0 });
	const { legs } = normalizeTrades([hop1, hop2]);
	const { trading, hops } = splitHops(legs);
	assert.equal(hops.length, 2);
	assert.deepEqual(trading.map((l) => l.mint), [B]);
	assert.equal(buildPositions(trading).length, 1);
});

test('same-transaction legs of different size are not a hop', () => {
	const rows = [buy(A, 1000, 50, T0, { tx: 'X' }), sell(A, 400, 30, T0, { tx: 'X', ix: 1 })];
	assert.equal(splitHops(normalizeTrades(rows).legs).hops.length, 0);
});

test('results of tiny size count as flat, not won or lost', () => {
	const [p] = pos([buy(A, 100, 100, T0), sell(A, 100, 100.2, T0 + 10)]);
	assert.equal(p.outcome, 'flat');
});

test('positions come out in order of first activity and carry tx links', () => {
	const ps = pos([buy(B, 10, 10, T0 + 5, { tx: 'TB' }), buy(A, 10, 10, T0, { tx: 'TA' }), sell(A, 10, 11, T0 + 9, { tx: 'TA2' })]);
	assert.deepEqual(ps.map((p) => p.mint), [A, B]);
	assert.deepEqual(ps[0].txs, ['TA', 'TA2']);
});
