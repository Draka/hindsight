import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildJournal, seriesKey } from '../src/lib/journal/build.js';
import { HOUR, DAY } from '../src/lib/journal/constants.js';
import { parsePool, parsePools, parseTokens } from '../src/lib/journal/parse.js';
import { A, B, buy, sell, trade, SOL_MINT } from './helpers/make.js';
import { loadFixture } from './helpers/fixture-api.js';

const H = 1_790_002_800 - (1_790_002_800 % HOUR);
const NOW = H + 20 * DAY;
/** @param {number} hours @param {number} close @param {number} [vol] */
const c = (hours, close, vol = 1000) => [H + hours * HOUR, close, close * 1.2, close * 0.8, close, vol];

test('a tiny wallet end to end: summary numbers and names', () => {
	// A: bought at hour 0 for $100 at price 1 (100 tokens), sold at hour 3 for $150 at price 1.5
	const trades = [buy(A, 100, 100, H + 600, { pool: 'PA' }), sell(A, 100, 150, H + 3 * HOUR + 600, { pool: 'PA' })];
	const pools = { PA: { address: 'PA', createdAt: H - 1800, createdRaw: null, reserveUsd: 5000, name: 'A / SOL', dex: 'pumpswap', baseMint: A, quoteMint: SOL_MINT } };
	const tokens = { [A]: { mint: A, symbol: 'AAA', name: 'Token A', priceUsd: 0.5, completedAt: null, topPools: ['PA'] } };
	const candles = { [seriesKey('PA', A)]: [c(0, 1, 2000), c(3, 1.5), c(26, 1.2), c(27, 1.1), c(3 + 7 * 24 - 1, 0.5), c(3 + 7 * 24, 0.4)] };
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl: null, transfers: null, pools, tokens, candles });
	assert.equal(j.stage, 2);
	assert.equal(j.summary.realizedUsd, 50);
	assert.equal(j.summary.positionsWon, 1);
	assert.equal(j.summary.positionsLost, 0);
	assert.equal(j.summary.trades, 2);
	assert.equal(j.summary.medianHoldSeconds, 3 * HOUR);
	const p = j.positions[0];
	assert.equal(p.symbol, 'AAA');
	assert.equal(p.status, 'closed');
});

test('the same tiny wallet: age at the first buy, liquidity, volume share and after-sell prices', () => {
	const trades = [buy(A, 100, 100, H + 600, { pool: 'PA' }), sell(A, 100, 150, H + 3 * HOUR + 600, { pool: 'PA' })];
	const pools = { PA: { address: 'PA', createdAt: H - 1800, createdRaw: null, reserveUsd: 5000, name: null, dex: 'pumpswap', baseMint: A, quoteMint: SOL_MINT } };
	const candles = { [seriesKey('PA', A)]: [c(0, 1, 2000), c(3, 1.5), c(26, 1.2), c(27, 1.1), c(3 + 7 * 24 - 1, 0.5), c(3 + 7 * 24, 0.4)] };
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl: null, transfers: null, pools, tokens: {}, candles });
	const p = j.positions[0];
	assert.equal(p.context?.tokenAge.bucket, 'lt1h');
	assert.equal(p.context?.tokenAge.seconds, 2400);
	assert.equal(p.context?.liquidity.usd, 5000);
	assert.equal(p.context?.liquidity.label, 'current');
	// first buy $100 against the hour-0 candle of $2000
	assert.equal(p.context?.volumeShare?.share, 0.05);
	const s = j.sells[0];
	// sell at hour 3:10 (price 1.5). t+24h = hour 27:10, the last closed candle opens at hour 26 (closes 27:00): close 1.2
	assert.equal(s.after.h24.price, 1.2);
	assert.ok(Math.abs((s.after.h24.changePct ?? 0) - (1.2 / 1.5 - 1)) < 1e-9);
	// t+7d = hour 171:10; the candle opening at hour 170 closes at 171:00 -> 0.5
	assert.equal(s.after.d7.price, 0.5);
	assert.equal(s.positionId, p.id);
});

test('stage 1 (candles not loaded): after prices are pending and nothing is claimed about pools', () => {
	const trades = [buy(A, 100, 100, H, { pool: 'PA' }), sell(A, 100, 150, H + HOUR, { pool: 'PA' })];
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl: null, transfers: null, candles: null });
	assert.equal(j.stage, 1);
	assert.equal(j.sells[0].after.h24.reason, 'pending');
	// No pool data yet: the context waits for stage 2 instead of claiming "age unknown" for every position
	assert.equal(j.positions[0].context, null);
	assert.equal(j.notes.some((n) => n.code === 'age_unknown'), false);
	assert.equal(j.loaded.candles, false);
});

test('a candle series on the wrong token side is rejected, not used', () => {
	const trades = [buy(A, 100, 100, H + 600, { pool: 'PA' }), sell(A, 100, 150, H + 3 * HOUR + 600, { pool: 'PA' })];
	const wrong = [c(0, 1e-8), c(3, 1.5e-8), c(30, 1e-8)];
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl: null, transfers: null, pools: {}, tokens: {}, candles: { [seriesKey('PA', A)]: wrong } });
	assert.equal(j.sells[0].after.h24.price, null);
	assert.equal(j.sells[0].after.h24.reason, 'no_candles');
	assert.equal(j.positions[0].context?.volumeShare?.reason, 'candles_rejected_wrong_side');
});

test('sell with a 7-day target in the future says so', () => {
	const trades = [buy(A, 100, 100, NOW - 3 * DAY, { pool: 'PA' }), sell(A, 100, 150, NOW - 2 * DAY, { pool: 'PA' })];
	const candles = { [seriesKey('PA', A)]: [[NOW - 3 * DAY, 1, 1, 1, 1, 10], [NOW - DAY + 3600, 1.4, 1.4, 1.4, 1.4, 10]].map((x) => [Math.floor(x[0] / HOUR) * HOUR, ...x.slice(1)]) };
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl: null, transfers: null, pools: {}, tokens: {}, candles });
	assert.equal(j.sells[0].after.d7.reason, 'in_future');
	assert.notEqual(j.sells[0].after.h24.reason, 'in_future');
});

test('open positions are marked at the current price, labelled as current', () => {
	const trades = [buy(A, 100, 100, H, { pool: 'PA' })];
	const tokens = { [A]: { mint: A, symbol: 'AAA', name: 'A', priceUsd: 0.4, completedAt: null, topPools: [] } };
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl: null, transfers: null, tokens, pools: {}, candles: {} });
	assert.equal(j.positions[0].status, 'open');
	assert.ok(Math.abs((j.positions[0].unrealizedUsd ?? 0) - -60) < 1e-9);
	assert.equal(j.summary.unrealizedLabel, 'current_price');
});

test('an offensive token name is flagged for the UI to hide', () => {
	const j = buildJournal({ address: 'W', now: NOW, trades: [buy(A, 1, 1, H)], pnl: [{ address: A, symbol: 'X', name: 'Hitler coin', realized_pnl_usd: '0', total_buy_count: 1, total_sell_count: 0 }], transfers: [] });
	assert.equal(j.positions[0].offensive, true);
	assert.equal(j.tokens[0].offensive, true);
});

test('token-to-token swap in a journal: the sold token closes, the bought token opens, at their own prices', () => {
	const trades = [buy(A, 100, 100, H), trade({ from: A, to: B, fromAmt: 100, toAmt: 5000, fromUsd: 130, toUsd: 125, t: H + 60 })];
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl: null, transfers: null });
	const a = j.positions.find((p) => p.mint === A);
	const b = j.positions.find((p) => p.mint === B);
	assert.equal(a?.status, 'closed');
	assert.equal(a?.realized, 30);
	assert.equal(b?.status, 'open');
	assert.equal(b?.cost, 125);
});

test('parsers read pools and tokens from the saved responses', () => {
	const fx = loadFixture('loser');
	const multi = JSON.parse(JSON.stringify({ data: Object.values(fx.poolItems).slice(0, 5) }));
	const pools = parsePools(multi);
	const first = Object.values(pools)[0];
	assert.ok(first.createdAt && first.createdAt > 1.7e9);
	assert.ok(first.baseMint && first.quoteMint);
	assert.ok(first.reserveUsd !== null && first.reserveUsd >= 0);
	const tok = parseTokens({ data: Object.values(fx.tokenItems).slice(0, 5), included: Object.values(fx.poolItems).slice(0, 5) });
	const t = Object.values(tok.tokens)[0];
	assert.ok(t.mint && t.topPools.length >= 1);
	assert.ok(t.completedAt === null || t.completedAt > 1.7e9);
	assert.equal(parsePool({}), null);
});
