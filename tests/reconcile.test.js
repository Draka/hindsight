import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildJournal } from '../src/lib/journal/build.js';
import { replica, withinTolerance } from '../src/lib/journal/reconcile.js';
import { summarizeTransfers } from '../src/lib/journal/transfers.js';
import { normalizeTrades } from '../src/lib/journal/legs.js';
import { A, B, C, T0, buy, sell } from './helpers/make.js';

/** CoinGecko token_stats row, average cost with zero-cost surplus */
function cgRow(/** @type {string} */ address, /** @type {any} */ o) {
	return { address, symbol: o.symbol ?? 'T', name: 'T', realized_pnl_usd: String(o.realized), total_buy_count: o.buys, total_sell_count: o.sells, total_buy_usd: String(o.buyUsd), total_sell_usd: String(o.sellUsd), total_buy_token_amount: '1', total_sell_token_amount: '1' };
}
const NOW = T0 + 10 * 86400;
const transfer = (/** @type {string} */ mint, /** @type {number} */ amount, /** @type {string} */ tx) => ({
	id: `solana_1_${tx}_0_in`, attributes: { tx_hash: tx, direction: 'in', token_address: mint, amount: String(amount), amount_raw: '1', decimals: 6, block_timestamp: new Date(T0 * 1000).toISOString(), from_address: 'X', to_address: 'W' }
});

test('replica: average cost, and a sell above the bought amount is realized at zero extra cost (cost capped at what was paid)', () => {
	const { legs } = normalizeTrades([buy(A, 100, 50, T0), sell(A, 300, 120, T0 + 1)]);
	const r = replica(legs);
	assert.equal(r.realized, 120 - 50);
	assert.equal(r.buyCount, 1);
	assert.equal(r.sellCount, 1);
});

test('tolerance is max($1, 5%)', () => {
	assert.ok(withinTolerance(0.5, 1.4));
	assert.ok(!withinTolerance(0.5, 1.6));
	assert.ok(withinTolerance(1000, 1049));
	assert.ok(!withinTolerance(1000, 1051));
});

test('reconciliation rows: match, pre_window (CG saw more trades), unknown when counts are equal but the numbers differ', () => {
	const trades = [buy(A, 100, 50, T0), sell(A, 100, 80, T0 + 100), buy(B, 100, 50, T0), sell(B, 100, 60, T0 + 100), buy(C, 10, 10, T0), sell(C, 10, 12, T0 + 5)];
	const pnl = [
		cgRow(A, { realized: 30, buys: 1, sells: 1, buyUsd: 50, sellUsd: 80 }),
		cgRow(B, { realized: 900, buys: 5, sells: 7, buyUsd: 5000, sellUsd: 5900 }),
		cgRow(C, { realized: 50, buys: 1, sells: 1, buyUsd: 10, sellUsd: 60 })
	];
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl, transfers: [] });
	const by = Object.fromEntries(j.reconciliation.rows.map((r) => [r.mint, r]));
	assert.equal(by[A].status, 'match');
	assert.equal(by[A].reason, null);
	assert.equal(by[B].status, 'mismatch');
	assert.equal(by[B].reason, 'pre_window');
	assert.equal(by[B].countsMatch, false);
	assert.equal(by[C].reason, 'method', 'equal counts and an unexplained gap');
	// the wallet gap is the sum of its reasons, to the cent
	const w = j.reconciliation.wallet;
	const parts = Object.values(w.cgVsReplica.byReason).reduce((a, b) => a + b, 0);
	assert.ok(Math.abs(parts - w.cgVsReplica.total) < 0.011);
	assert.equal(w.cgVsReplica.byReason.pre_window, 900 - 10);
	// tokens of B had more history, so B's cycle is uncertain and out of the journal
	assert.equal(j.positions.find((p) => p.mint === B)?.quality, 'uncertain');
	assert.equal(j.window.completeHistory, false);
});

test('cash rows of /pnl are listed apart and never compared', () => {
	const trades = [buy(A, 100, 50, T0), sell(A, 100, 80, T0 + 100)];
	const pnl = [cgRow(A, { realized: 30, buys: 1, sells: 1, buyUsd: 50, sellUsd: 80 }), cgRow('So11111111111111111111111111111111111111112', { symbol: 'SOL', realized: 495, buys: 9, sells: 9, buyUsd: 1, sellUsd: 1 })];
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl, transfers: [] });
	assert.equal(j.reconciliation.rows.length, 1);
	assert.deepEqual(j.reconciliation.cashRows.map((r) => [r.symbol, r.realized]), [['SOL', 495]]);
	assert.equal(j.reconciliation.wallet.cgRealizedUsd, 30);
	assert.equal(j.window.completeHistory, true);
});

test('a sold-but-never-bought token: partial row labelled by transfers ("received outside trades")', () => {
	const trades = [sell(A, 1000, 90, T0 + 50)];
	const pnl = [cgRow(A, { realized: 90, buys: 0, sells: 1, buyUsd: 0, sellUsd: 90 })];
	const withTransfer = buildJournal({ address: 'W', now: NOW, trades, pnl, transfers: [transfer(A, 900, 'OTHER')] });
	const p = withTransfer.positions[0];
	assert.equal(p.quality, 'partial');
	assert.equal(p.incompleteReason, 'received_outside_trades');
	assert.equal(withTransfer.reconciliation.rows[0].status, 'match', 'CoinGecko books it at zero cost too');
	assert.equal(withTransfer.reconciliation.rows[0].receivedOutside, true);
	assert.equal(withTransfer.reconciliation.wallet.cgVsJournal.byReason.outside_transfer, 90);
	assert.equal(withTransfer.summary.partialProceedsUsd, 90);
	assert.equal(withTransfer.summary.realizedUsd, 0);
	// the transfer that belongs to a swap transaction does not count
	const swapLegOnly = buildJournal({ address: 'W', now: NOW, trades, pnl, transfers: [transfer(A, 900, trades[0].attributes.tx_hash)] });
	assert.equal(swapLegOnly.positions[0].incompleteReason, 'unknown_origin');
	// no transfers loaded: unknown too, plus a note
	const none = buildJournal({ address: 'W', now: NOW, trades, pnl, transfers: null, stage: 2 });
	assert.ok(none.notes.some((n) => n.code === 'transfers_unavailable'));
});

test('a sell above the buys where CoinGecko has more buys: "opened before window" wins over transfers', () => {
	const trades = [buy(A, 10, 5, T0), sell(A, 500, 90, T0 + 50)];
	const pnl = [cgRow(A, { realized: 80, buys: 4, sells: 1, buyUsd: 400, sellUsd: 90 })];
	const j = buildJournal({ address: 'W', now: NOW, trades, pnl, transfers: [transfer(A, 490, 'OTHER')] });
	const partial = j.positions.find((p) => p.status === 'partial');
	assert.equal(partial?.incompleteReason, 'opened_before_window');
});

test('transfers: swap legs, native SOL and cash are dropped; unresolved amounts come from amount_raw', () => {
	const rows = [
		transfer(A, 5, 'T1'),
		{ ...transfer(A, 0, 'T2'), id: 'x2', attributes: { ...transfer(A, 0, 'T2').attributes, amount: null, amount_raw: '2500000', decimals: 6 } },
		transfer('11111111111111111111111111111111', 1, 'T3'),
		transfer('EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 0.0001, 'T4'),
		transfer(A, 7, 'SWAPTX')
	];
	const { byMint, stats } = summarizeTransfers(rows, new Set(['SWAPTX']));
	assert.equal(byMint[A].inAmount, 7.5);
	assert.equal(stats.swapLegs, 1);
	assert.equal(stats.ignored, 2);
	assert.equal(stats.unresolved, 1);
});
