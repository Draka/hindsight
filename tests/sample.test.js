// The sample wallet is frozen (tools/freeze-sample.mjs). These checks fail when the frozen files drift from what the engine
// builds today from the same fixture, so the landing sheet, the sample journal and its card can never disagree.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildSample, OUT, SHEET, sheetOf } from '../tools/freeze-sample.mjs';
import { SAMPLE_WALLET } from '../src/lib/sample.js';

const read = (/** @type {URL} */ u) => JSON.parse(readFileSync(u, 'utf8'));
const built = await buildSample();

test('the frozen sample journals equal the engine output (run `node tools/freeze-sample.mjs` after an engine change)', () => {
	assert.deepEqual(read(new URL('journal-90.json', OUT)), built['90']);
	assert.deepEqual(read(new URL('journal-30.json', OUT)), built['30']);
	assert.equal(built['90'].address, SAMPLE_WALLET);
});

test('the landing sheet is the sample journal headline, with the same numbers', () => {
	const sheet = read(SHEET);
	assert.deepEqual(sheet, JSON.parse(JSON.stringify(sheetOf(built['90']))));
	assert.equal(sheet.headline.patternId, built['90'].headline.patternId);
	assert.equal(sheet.summary.realizedUsd, built['90'].summary.realizedUsd);
	assert.equal(sheet.recon.diff, built['90'].reconciliation.wallet.cgVsJournal.total);
});
