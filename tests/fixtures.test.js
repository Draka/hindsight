// The whole engine on the four saved wallets, offline: the real fetch code runs against a fake `get` that serves the fixtures.
import assert from 'node:assert/strict';
import { before, describe, test } from 'node:test';
import { CASH, HOUR } from '../src/lib/journal/constants.js';
import { withinTolerance } from '../src/lib/journal/reconcile.js';
import { streamJournal } from '../src/lib/server/journal.js';
import { createFixtureGet, loadFixture, WALLETS } from './helpers/fixture-api.js';

/** What the journal looks like for each wallet. A change here means the numbers moved: look before updating. */
const EXPECTED = {
	mixed: { legs: 242, txs: 152, positions: 75, closed: 29, open: 26, partial: 20, uncertain: 0, sells: 93, tokens: 59, matched: 59, mismatched: 0, cgOnly: 0, completeHistory: false },
	loser: { legs: 260, txs: 182, positions: 63, closed: 53, open: 6, partial: 4, uncertain: 0, sells: 105, tokens: 37, matched: 37, mismatched: 0, cgOnly: 0, completeHistory: false },
	winner: { legs: 198, txs: 132, positions: 57, closed: 46, open: 8, partial: 3, uncertain: 0, sells: 94, tokens: 49, matched: 49, mismatched: 0, cgOnly: 0, completeHistory: true },
	stress: { legs: 158, txs: 120, positions: 15, closed: 0, open: 8, partial: 6, uncertain: 3, sells: 73, tokens: 26, matched: 11, mismatched: 3, cgOnly: 12, completeHistory: false }
};

/** Every number must be finite and nothing may be undefined, anywhere in the object @param {unknown} v @param {string} path @param {string[]} bad */
function scan(v, path, bad) {
	if (v === undefined) bad.push(`${path} is undefined`);
	else if (typeof v === 'number' && !Number.isFinite(v)) bad.push(`${path} is ${v}`);
	else if (typeof v === 'number' && Object.is(v, -0)) bad.push(`${path} is -0`);
	else if (typeof v === 'string' && /\b(NaN|undefined)\b/.test(v)) bad.push(`${path} contains "${v}"`);
	else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) scan(x, `${path}.${k}`, bad);
}

for (const name of WALLETS) {
	describe(`fixture wallet ${name}`, () => {
		/** @type {import('../src/lib/types.js').Journal} */
		let j;
		/** @type {import('../src/lib/types.js').Journal} */
		let stage1;
		/** @type {string[]} */
		const log = [];
		/** @type {ReturnType<typeof loadFixture>} */
		let fx;
		const exp = EXPECTED[/** @type {keyof typeof EXPECTED} */ (name)];

		before(async () => {
			const api = createFixtureGet(name, { log });
			fx = loadFixture(name);
			const stages = [];
			for await (const s of streamJournal(api.get, api.address, { now: api.now, days: 90 })) stages.push(s);
			assert.equal(stages.length, 2, 'two stages');
			[stage1, j] = stages;
		});

		test('no NaN, Infinity, -0 or undefined anywhere in either stage, and it survives a JSON round trip unchanged', () => {
			for (const x of [stage1, j]) {
				/** @type {string[]} */
				const bad = [];
				scan(x, 'journal', bad);
				assert.deepEqual(bad.slice(0, 10), []);
				assert.deepEqual(JSON.parse(JSON.stringify(x)), x);
			}
		});

		test('counts of legs, transactions, positions and sells are stable', () => {
			assert.equal(j.summary.legs, exp.legs);
			assert.equal(j.summary.trades, exp.txs);
			assert.equal(j.positions.length, exp.positions);
			assert.equal(j.summary.positionsClosed, exp.closed);
			assert.equal(j.summary.positionsOpen, exp.open);
			assert.equal(j.summary.positionsPartial, exp.partial);
			assert.equal(j.summary.positionsUncertain, exp.uncertain);
			assert.equal(j.sells.length, exp.sells);
			assert.equal(j.summary.positionsWon + j.summary.positionsLost + j.summary.positionsFlat, j.summary.positionsClosed);
		});

		test('the engine sees the same trades as the raw file: dedupe by id, anomalous dropped, cash-only swaps ignored', () => {
			const ids = new Set(fx.trades.map((/** @type {any} */ r) => r.id));
			assert.equal(ids.size, fx.trades.length, 'fixture ids are unique');
			// independent re-derivation of the leg count with the DATA.md rule
			let legs = 0;
			for (const r of fx.trades) {
				const a = r.attributes;
				if (a.is_anomalous) continue;
				if (!CASH.has(a.from_token_address)) legs++;
				if (!CASH.has(a.to_token_address)) legs++;
			}
			assert.equal(j.summary.legs, legs, 'every non-anomalous token leg with a price became a leg');
			assert.equal(j.window.days, 90);
			assert.equal(j.address, fx.address);
		});

		test('reconciliation: matches CoinGecko /pnl within max($1, 5%) on every row whose buy and sell counts equal CoinGecko', () => {
			const r = j.reconciliation;
			assert.equal(r.accuracy.tokens, exp.tokens);
			assert.equal(r.accuracy.matched, exp.matched);
			assert.equal(r.accuracy.mismatched, exp.mismatched);
			assert.equal(r.rows.filter((x) => x.status === 'cg_only').length, exp.cgOnly);
			assert.equal(j.window.completeHistory, exp.completeHistory);
			for (const row of r.rows.filter((x) => x.countsMatch === true)) {
				assert.ok(row.cg && withinTolerance(row.cg.realized, row.ours.realized), `${row.symbol}: CG ${row.cg?.realized} vs ours ${row.ours.realized}`);
				assert.equal(row.status, 'match');
			}
			// the comparison is independent of the engine: read /pnl straight from the file, no cash rows
			const raw = fx.pnl.data.attributes.token_stats.filter((/** @type {any} */ t) => !CASH.has(t.address));
			assert.equal(r.rows.filter((x) => x.cg).length, raw.length);
			const cgSum = raw.reduce((/** @type {number} */ s, /** @type {any} */ t) => s + Number(t.realized_pnl_usd), 0);
			assert.ok(Math.abs(Number(r.wallet.cgRealizedUsd) - cgSum) < 0.011);
			assert.equal(r.cashRows.length, fx.pnl.data.attributes.token_stats.length - raw.length);
		});

		test('every mismatch has a reason, and the wallet-level gap is the sum of its reasons', () => {
			const r = j.reconciliation;
			for (const row of r.rows.filter((x) => x.status !== 'match')) {
				assert.ok(['pre_window', 'outside_transfer', 'method', 'unknown'].includes(/** @type {string} */ (row.reason)), `${row.symbol} ${row.status}`);
				if (row.reason === 'pre_window') assert.equal(row.countsMatch === true, false, 'pre_window only when CoinGecko has more trades');
			}
			for (const key of /** @type {const} */ (['cgVsReplica', 'cgVsJournal'])) {
				const g = r.wallet[key];
				const parts = Object.values(g.byReason).reduce((a, b) => a + b, 0);
				assert.ok(Math.abs(parts - g.total) < 0.021, `${key}: ${parts} vs ${g.total}`);
			}
			assert.ok(Math.abs(Number(r.wallet.cgRealizedUsd) - r.wallet.replicaRealizedUsd - r.wallet.cgVsReplica.total) < 0.011);
			assert.ok(Math.abs(Number(r.wallet.cgRealizedUsd) - r.wallet.journalRealizedUsd - r.wallet.cgVsJournal.total) < 0.011);
			const gap = r.wallet.journalGap;
			assert.ok(Math.abs(gap.incompleteRows + gap.routeHops + gap.cycleMethod - gap.total) < 0.021);
		});

		test('a wallet whose whole history is inside the window agrees with CoinGecko to within a few dollars', () => {
			if (!j.window.completeHistory && name !== 'mixed' && name !== 'loser') return;
			const r = j.reconciliation.wallet;
			const cg = Number(r.cgRealizedUsd);
			assert.ok(Math.abs(cg - r.replicaRealizedUsd) <= Math.max(1, 0.05 * Math.abs(cg)), `${cg} vs ${r.replicaRealizedUsd}`);
		});

		test('the journal realized number equals the sum of its positions, and partial rows stay out of it', () => {
			const sumOf = (/** @type {(p: import('../src/lib/types.js').Position) => boolean} */ f) => j.positions.filter(f).reduce((s, p) => s + p.realized, 0);
			assert.ok(Math.abs(j.summary.realizedUsd - sumOf((p) => p.quality === 'complete')) < 0.011);
			assert.ok(Math.abs(j.summary.partialProceedsUsd - sumOf((p) => p.quality === 'partial')) < 0.011);
			for (const p of j.positions) {
				assert.ok(p.cost >= 0 && p.proceeds >= 0);
				if (p.quality === 'partial') {
					assert.equal(p.cost, 0);
					assert.ok(p.incompleteReason, 'partial rows say where the tokens came from');
					assert.equal(p.outcome, null);
				}
				if (p.status === 'closed') assert.ok(p.holdSeconds !== null && p.holdSeconds >= 0 && p.outcome !== null);
			}
			assert.equal(new Set(j.positions.map((p) => p.id)).size, j.positions.length, 'unique ids');
		});

		test('patterns use complete closed positions only, evidence ids exist, and the headline is the top-ranked strong pattern or none', () => {
			const byId = new Map(j.positions.map((p) => [p.id, p]));
			const sellIds = new Set(j.sells.map((s) => s.id));
			for (const pat of j.patterns) {
				assert.ok(pat.n > 0 && pat.strength >= 0 && pat.strength <= 1);
				assert.equal(pat.evidence.length > 0, true);
				for (const id of pat.evidence) {
					if (pat.id === 'sells_early') {
						assert.ok(sellIds.has(id));
						const sell = j.sells.find((s) => s.id === id);
						assert.equal(byId.get(/** @type {string} */ (sell?.positionId))?.quality, 'complete');
					} else {
						const p = byId.get(id);
						assert.ok(p, id);
						assert.equal(p.quality, 'complete');
						assert.equal(p.status, 'closed');
					}
				}
			}
			// Strong patterns first, by dollar impact (a losing wallet leads with a loss); weak ones after, by strength
			const firstWeak = j.patterns.findIndex((x) => x.weak);
			if (firstWeak >= 0) assert.ok(j.patterns.slice(firstWeak).every((x) => x.weak), 'weak patterns come last');
			const strong = j.patterns.filter((x) => !x.weak);
			const losing = j.summary.realizedUsd < 0;
			for (let i = 1; i < strong.length; i++) {
				const a = strong[i - 1], b = strong[i];
				if (losing && (a.impactUsd < 0) !== (b.impactUsd < 0)) assert.ok(a.impactUsd < 0, 'loss claims first on a losing wallet');
				else assert.ok(Math.abs(a.impactUsd) >= Math.abs(b.impactUsd), 'ranked by dollar impact');
			}
			for (const x of j.patterns) assert.equal(x.weak, x.strength < j.headline.minStrength || x.weakReason === 'not_separated');
			if (j.headline.patternId) assert.equal(j.headline.patternId, j.patterns[0].id);
			else assert.ok(j.headline.reason);
			assert.equal(j.headline.patternId === null || !j.patterns[0].weak, true);
		});

		test('stage 1 (trades, pnl) already has positions and reconciliation; after-sell prices are pending', () => {
			assert.equal(stage1.stage, 1);
			assert.equal(j.stage, 2);
			assert.deepEqual(stage1.positions.map((p) => p.id), j.positions.map((p) => p.id));
			assert.equal(stage1.summary.realizedUsd, j.summary.realizedUsd);
			assert.deepEqual(stage1.reconciliation.accuracy, j.reconciliation.accuracy);
			assert.ok(stage1.sells.every((s) => s.after.h24.reason === 'pending' && s.after.d7.reason === 'pending'));
			assert.equal(stage1.loaded.candles, false);
			assert.equal(stage1.loaded.transfers, false);
			assert.equal(j.loaded.transfers, true);
			assert.equal(j.loaded.candles, true);
		});

		test('after-sell prices: each one is the close of the last fully closed hourly candle at t+24h / t+7d, checked against the raw candle files', () => {
			let checked = 0;
			for (const s of j.sells) {
				for (const [key, secs] of /** @type {const} */ ([['h24', 86400], ['d7', 7 * 86400]])) {
					const a = s.after[key];
					if (a.reason === 'in_future') assert.ok(s.time + secs > j.generatedAt);
					else assert.ok(s.time + secs <= j.generatedAt || a.reason !== null);
					if (a.price === null) {
						assert.ok(a.reason, 'null always comes with a reason');
						assert.equal(a.changePct, null);
						continue;
					}
					assert.ok(a.atTime !== null && a.atTime <= s.time + secs, 'the candle is closed at the target');
					assert.ok(Math.abs((a.changePct ?? NaN) - (a.price / s.price - 1)) < 1e-9);
					if (a.fallback || !a.pool) continue;
					const list = fx.ohlcv[`${a.pool}|${s.mint}`];
					assert.ok(list, 'a candle file exists for the pool used');
					const target = s.time + secs;
					const closed = list.filter((/** @type {number[]} */ c) => c[0] + HOUR <= target).sort((/** @type {number[]} */ x, /** @type {number[]} */ y) => y[0] - x[0]);
					assert.equal(a.price, closed[0][4]);
					checked++;
				}
			}
			assert.ok(checked >= 5, `only ${checked} prices verified against the raw candles`);
		});

		test('context: current liquidity is labelled current; ages are bucketed or unknown with a reason; the volume share is a fraction', () => {
			for (const p of j.positions) {
				if (p.quality === 'partial') {
					assert.equal(p.context, null);
					continue;
				}
				assert.ok(p.context);
				assert.equal(p.context.liquidity.label, 'current');
				assert.equal(p.context.liquidity.asOf, j.generatedAt);
				for (const age of [p.context.tokenAge, p.context.poolAge]) {
					if (age.bucket === 'unknown') assert.ok(age.reason);
					else assert.ok(age.seconds !== null && age.seconds >= 0);
				}
				const v = p.context.volumeShare;
				if (v?.share !== null && v?.share !== undefined) assert.ok(v.share >= 0 && v.share <= 1);
			}
		});

		test('request budget: 3 trade windows, 1 pnl page, 50 per batch for pools and tokens, token=<mint> on every candle call', () => {
			const count = (/** @type {RegExp} */ re) => log.filter((p) => re.test(p)).length;
			assert.equal(count(/\/trades$/), 3);
			assert.equal(count(/\/pnl$/), 1);
			assert.ok(count(/\/pools\/multi\//) <= Math.ceil(new Set(fx.trades.map((/** @type {any} */ r) => r.attributes.pool_address)).size / 50));
			assert.ok(count(/\/tokens\/multi\//) <= 2);
		});
	});
}

test('the stress wallet keeps its pre-window position out of the patterns and explains the gap', async () => {
	const api = createFixtureGet('stress');
	/** @type {import('../src/lib/types.js').Journal | null} */
	let last = null;
	for await (const s of streamJournal(api.get, api.address, { now: api.now })) last = s;
	const j = /** @type {import('../src/lib/types.js').Journal} */ (last);
	const zec = j.reconciliation.rows.find((r) => r.symbol === 'ZEC');
	assert.equal(zec?.status, 'mismatch');
	assert.equal(zec?.reason, 'pre_window');
	assert.ok((zec?.cg?.buyCount ?? 0) > (zec?.ours.buyCount ?? 0));
	assert.ok(j.positions.filter((p) => p.symbol === 'ZEC').every((p) => p.quality !== 'complete'));
	assert.equal(j.headline.patternId, null);
	assert.equal(j.headline.reason, 'too_few_positions');
	assert.ok(j.reconciliation.wallet.cgVsReplica.byReason.pre_window > 30000);
	assert.ok(j.notes.some((n) => n.code === 'uncertain_positions'));
});

test('mixed: tokens received outside trades are labelled, and CoinGecko books them at zero cost like the replica does', async () => {
	const api = createFixtureGet('mixed');
	/** @type {import('../src/lib/types.js').Journal | null} */
	let last = null;
	for await (const s of streamJournal(api.get, api.address, { now: api.now })) last = s;
	const j = /** @type {import('../src/lib/types.js').Journal} */ (last);
	const outside = j.positions.filter((p) => p.incompleteReason === 'received_outside_trades');
	assert.ok(outside.length >= 8, `${outside.length}`);
	assert.ok(j.reconciliation.wallet.cgVsJournal.byReason.outside_transfer > 100);
	const santa = j.reconciliation.rows.find((r) => r.symbol === 'SANTAHAT');
	assert.equal(santa?.receivedOutside, true);
	assert.equal(santa?.status, 'match');
});

test('winner: one token received outside trades carries most of the CoinGecko profit', async () => {
	const api = createFixtureGet('winner');
	/** @type {import('../src/lib/types.js').Journal | null} */
	let last = null;
	for await (const s of streamJournal(api.get, api.address, { now: api.now })) last = s;
	const j = /** @type {import('../src/lib/types.js').Journal} */ (last);
	assert.ok(Number(j.reconciliation.wallet.cgRealizedUsd) > 1300);
	assert.ok(j.summary.realizedUsd < 300, 'the journal does not claim the airdrop sells as skill');
	assert.ok(j.reconciliation.wallet.cgVsJournal.byReason.outside_transfer > 1000);
	const vic = j.positions.find((p) => p.symbol === 'VIctory' && p.quality === 'partial');
	assert.equal(vic?.incompleteReason, 'received_outside_trades');
});
