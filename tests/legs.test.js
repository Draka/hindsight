import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeTrades, parseTradeId } from '../src/lib/journal/legs.js';
import { A, B, SOL_MINT, USDC_MINT, buy, sell, trade } from './helpers/make.js';

const USDT = 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB';

test('the side comes from which token is not cash, never from `kind`', () => {
	// kind says "sell" but the wallet received token A: that is a buy
	const rows = [buy(A, 1000, 50, 1000, { kind: 'sell' }), sell(A, 1000, 60, 2000, { kind: 'buy' })];
	const { legs } = normalizeTrades(rows);
	assert.deepEqual(legs.map((l) => [l.side, l.mint, l.usd]), [['buy', A, 50], ['sell', A, 60]]);
});

test('a token-to-token swap gives a sell leg and a buy leg, each at its own USD value', () => {
	const row = trade({ from: A, to: B, fromAmt: 100, toAmt: 5000, fromUsd: 40, toUsd: 38, t: 1000 });
	const { legs, stats } = normalizeTrades([row]);
	assert.equal(legs.length, 2);
	const s = legs.find((l) => l.side === 'sell');
	const b = legs.find((l) => l.side === 'buy');
	assert.equal(s?.mint, A);
	assert.equal(s?.usd, 40);
	assert.equal(s?.quote, B);
	assert.equal(b?.mint, B);
	assert.ok(Math.abs((b?.usd ?? 0) - 38) < 1e-9);
	assert.equal(stats.tokenToToken, 1);
	assert.notEqual(s?.id, b?.id);
});

test('cash to cash swaps (SOL, USDC, USDT) are not journal events; wrapped assets are tokens', () => {
	const cash = [
		trade({ from: SOL_MINT, to: USDC_MINT, fromAmt: 1, toAmt: 100, fromUsd: 100 }),
		trade({ from: USDC_MINT, to: USDT, fromAmt: 100, toAmt: 100, fromUsd: 100 })
	];
	assert.equal(normalizeTrades(cash).legs.length, 0);
	const lst = trade({ from: SOL_MINT, to: 'J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn', fromAmt: 1, toAmt: 0.9, fromUsd: 100 });
	assert.equal(normalizeTrades([lst]).legs.length, 1);
});

test('multi-hop: the same trade id twice is counted once; the hops of one tx keep instruction order', () => {
	const hop1 = trade({ from: USDC_MINT, to: A, fromAmt: 50, toAmt: 1000, fromUsd: 50, tx: 'TXH', ix: 3, t: 1000 });
	const hop2 = trade({ from: A, to: B, fromAmt: 1000, toAmt: 9000, fromUsd: 50, toUsd: 49, tx: 'TXH', ix: 5, t: 1000 });
	const { legs, stats } = normalizeTrades([hop2, hop1, hop1]);
	assert.equal(stats.duplicates, 1);
	assert.deepEqual(legs.filter((l) => l.mint === A).map((l) => l.side), ['buy', 'sell'], 'A is bought by the first hop and sold by the second');
	assert.deepEqual(legs.map((l) => l.ix), [3, 5, 5]);
	assert.equal(stats.txs, 1);
});

test('anomalous trades are dropped (and counted) unless asked for', () => {
	const rows = [buy(A, 100, 10, 1000), buy(A, 1, 99999, 1001, { anomalous: true })];
	assert.equal(normalizeTrades(rows).legs.length, 1);
	assert.equal(normalizeTrades(rows).stats.anomalous, 1);
	const all = normalizeTrades(rows, { includeAnomalous: true });
	assert.equal(all.legs.length, 2);
	assert.equal(all.legs.filter((l) => l.anomalous).length, 1);
});

test('a missing token price falls back to the cash side; with no price at all the leg is dropped', () => {
	const noPrice = trade({ from: SOL_MINT, to: A, fromAmt: 1, toAmt: 500, fromUsd: 70, toUsd: 70 });
	noPrice.attributes.price_to_in_usd = '0';
	const dead = trade({ from: A, to: B, fromAmt: 1, toAmt: 1, fromUsd: 0, toUsd: 0 });
	const { legs, stats } = normalizeTrades([noPrice, dead]);
	assert.equal(legs.length, 1);
	assert.equal(legs[0].usd, 70);
	assert.equal(stats.pricedFromQuote, 1);
	assert.equal(stats.unpriced, 2);
});

test('trade id parts: block and instruction index', () => {
	assert.deepEqual(parseTradeId('solana_471706002_ZBt1AnjK_13_1795170979'), { block: 471706002, ix: 13 });
});
