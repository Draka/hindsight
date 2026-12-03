import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadJournal } from '../src/lib/server/journal.js';
import { createFixtureGet } from './helpers/fixture-api.js';
import { beeswarm, columns, diverging } from '../src/lib/view/charts.js';
import { counterEvidence, describe, exhibits, headlineState, missingPatterns, quartiles } from '../src/lib/view/findings.js';
import { afterSell, ageParts, chips, filterCounts, groupSells, parseFilter, view } from '../src/lib/view/positions.js';
import { reconView } from '../src/lib/view/recon.js';

/** @param {string} name */
async function journal(name) {
	const { get, address, now } = createFixtureGet(name);
	return loadJournal(get, address, { now, days: 90 });
}
const loser = await journal('loser');
const stress = await journal('stress');
const winner = await journal('winner');

test('exhibits are numbered strongest first and the headline is exhibit 1', () => {
	const ex = exhibits(loser);
	assert.equal(ex[0].number, 1);
	assert.equal(ex[0].isHeadline, true);
	assert.equal(ex[0].id, loser.headline.patternId);
	assert.deepEqual(ex.map((e) => e.number), ex.map((_, i) => i + 1));
	assert.equal(ex.filter((e) => e.isHeadline).length, 1);
});

test('no pattern: the stress wallet says too few positions, with the numbers', () => {
	const h = headlineState(stress);
	assert.equal(h.kind, 'none');
	if (h.kind === 'none') {
		assert.equal(h.reason, 'too_few_positions');
		assert.equal(h.have, 0);
		assert.equal(h.need, 8);
	}
	assert.equal(missingPatterns(stress).length, 6);
});

test('sells_early keeps both directions apart', () => {
	const early = winner.patterns.find((p) => p.id === 'sells_early');
	const well = loser.patterns.find((p) => p.id === 'sells_early');
	assert.ok(early && well);
	assert.equal(describe(early).id === 'sells_early' && describe(early).variant, 'sold_early');
	assert.equal(describe(well).id === 'sells_early' && describe(well).variant, 'sold_well');
});

test('age pattern states its basis and which sentence is true', () => {
	const p = loser.patterns.find((x) => x.id === 'age_at_buy');
	assert.ok(p);
	const d = describe(p);
	assert.equal(d.id === 'age_at_buy' && d.basis, 'pool_age');
	assert.equal(d.id === 'age_at_buy' && d.variant, 'lost');
});

test('every pattern has counter-evidence lines', () => {
	for (const j of [loser, winner]) for (const p of j.patterns) assert.ok(counterEvidence(p, j).length >= 2, p.id);
});

test('sells_early counter-evidence counts the sells that went the other way', () => {
	const p = loser.patterns.find((x) => x.id === 'sells_early');
	assert.ok(p);
	const line = counterEvidence(p, loser).find((l) => l.key === 'sells_other_way');
	assert.ok(line);
	assert.ok(line.count > 0 && line.count < line.of);
});

test('quartiles', () => {
	assert.deepEqual(quartiles([1, 2, 3, 4, 5]), { q1: 2, median: 3, q3: 4 });
	assert.equal(quartiles([]), null);
});

test('filters and counts: partial rows are never won or lost', () => {
	const c = filterCounts(loser.positions);
	assert.equal(c.all, loser.positions.length);
	assert.equal(c.won, loser.summary.positionsWon);
	assert.equal(c.lost, loser.summary.positionsLost);
	assert.equal(c.excluded, loser.summary.positionsPartial + loser.summary.positionsUncertain);
	for (const p of view(loser.positions, 'won', 'result')) assert.equal(p.quality, 'complete');
	assert.equal(parseFilter('nonsense'), 'all');
});

test('sort by result puts the best first', () => {
	const rows = view(loser.positions, 'all', 'result');
	assert.ok(rows[0].realized >= rows[1].realized);
});

test('partial rows carry no context and no chips', () => {
	const p = loser.positions.find((x) => x.quality === 'partial');
	assert.ok(p);
	assert.equal(p.context, null);
	assert.deepEqual(chips(p), []);
});

test('the old-pool placeholder reads "older than", in months', () => {
	const now = Date.UTC(2026, 11, 3) / 1000;
	const age = /** @type {any} */ ({ bucket: 'gt30d', seconds: 100, lowerBound: true, olderThanMay2026: true });
	assert.deepEqual(ageParts(age, now), { kind: 'age', n: 7, unit: 'mo', lowerBound: true });
	assert.deepEqual(ageParts(/** @type {any} */ ({ bucket: 'unknown', seconds: null, lowerBound: false }), now), { kind: 'unknown' });
	assert.deepEqual(ageParts(/** @type {any} */ ({ bucket: 'lt1h', seconds: 41 * 60, lowerBound: false }), now), { kind: 'age', n: 41, unit: 'min', lowerBound: false });
});

test('after-sell figure explains its absence', () => {
	const by = groupSells(loser.sells);
	const rows = loser.positions.map((p) => afterSell(p, by));
	assert.ok(rows.some((r) => r.pct !== null));
	for (const r of rows.filter((x) => x.pct === null && x.sells)) assert.ok(r.reason);
});

test('reconciliation: the reasons add up to the gap, to the cent', () => {
	for (const j of [loser, winner, stress]) {
		const r = reconView(j);
		const sumAll = Object.values(j.reconciliation.wallet.cgVsJournal.byReason).reduce((a, b) => a + b, 0);
		assert.ok(Math.abs(sumAll - r.diff) < 0.02, `${j.address} ${sumAll} vs ${r.diff}`);
		assert.ok(Math.abs(r.partsSum - r.diff) < 0.02);
	}
});

test('reconciliation states that the method matches while the journal differs', () => {
	const r = reconView(loser);
	assert.equal(r.replicaMatches, true);
	assert.equal(r.matches, false);
	assert.equal(r.reasons[0].key, 'unknown');
});

test('diverging bars put losses left of zero and gains right', () => {
	const d = diverging([{ value: -610 }, { value: 486 }, { value: 0 }]);
	assert.ok(d.bars[0].left < d.zero && Math.abs(d.bars[0].left + d.bars[0].width - d.zero) < 1e-9);
	assert.equal(d.bars[1].left, d.zero);
	assert.equal(d.bars[2].side, 'flat');
	assert.ok(d.bars.every((b) => b.left >= 0 && b.left + b.width <= 100));
});

test('beeswarm: no overlap, overflow values become edge diamonds', () => {
	const values = [-0.9, -0.3, -0.3, -0.29, 0, 0.01, 0.02, 0.5, 3, 8];
	const s = beeswarm(values, 400, 9);
	assert.deepEqual(s.overflow, { low: 1, high: 2 });
	assert.equal(s.dots.length, 7);
	assert.ok(s.dots.every((d) => !d.over));
	for (const a of s.dots) for (const b of s.dots) if (a !== b && a.row === b.row) assert.ok(Math.abs((a.x - b.x) * 4) >= 9, `${a.v} ${b.v}`);
});

test('columns: bin the tail past the limit', () => {
	const c = columns(Array.from({ length: 100 }, (_, i) => 50 - i), 80);
	assert.equal(c.cols.length, 80);
	assert.equal(c.hidden, 20);
	assert.equal(c.cols[0].v, 50);
	assert.ok(c.zero > 0 && c.zero < 100);
});

import { cell, positionsCsv, toCsv } from '../src/lib/view/csv.js';
import { evidencePositions } from '../src/lib/view/findings.js';

test('csv quotes cells and defuses formulas', () => {
	assert.equal(cell('a,b'), '"a,b"');
	assert.equal(cell('say "hi"'), '"say ""hi"""');
	assert.equal(cell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
	assert.equal(cell(-12.5), '-12.5');
	assert.equal(cell(null), '');
	assert.equal(toCsv([['a', 1]]), 'a,1\n');
	assert.ok(positionsCsv(loser.positions.slice(0, 2)).split('\n').length === 4);
});

test('evidence positions are the ones the sentence is about', () => {
	const age = loser.patterns.find((p) => p.id === 'age_at_buy');
	assert.ok(age);
	const rows = evidencePositions(age, loser);
	assert.equal(rows.length, age.claim.focusStats.n);
	assert.ok(rows[0].realized <= rows[rows.length - 1].realized);
	const conc = loser.patterns.find((p) => p.id === 'concentration');
	assert.ok(conc);
	assert.equal(evidencePositions(conc, loser).length, conc.claim.k);
});
