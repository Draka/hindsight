// Freezes the sample wallet: builds its journal from the saved fixture (tests/fixtures/loser, the same public wallet) and
// writes it where the app serves it from. The landing sheet, the sample journal (/wallet/<sample>), its finding pages and its
// share card all read these files, so they show the same numbers and the same headline, and they never wait for the API.
//   node tools/freeze-sample.mjs           write the files
//   tests/sample.test.js                   fails when the files drift from what the engine builds today
import { writeFileSync } from 'node:fs';
import { loadJournal } from '../src/lib/server/journal.js';
import { evidencePositions } from '../src/lib/view/findings.js';
import { reconView } from '../src/lib/view/recon.js';
import { createFixtureGet } from '../tests/helpers/fixture-api.js';

export const OUT = new URL('../src/lib/server/sample/', import.meta.url);
export const SHEET = new URL('../src/lib/sample-sheet.json', import.meta.url);
/** Positions listed on the landing sheet */
export const SHEET_ROWS = 3;

/** Both windows the app offers, built from the fixture @returns {Promise<Record<'30' | '90', import('../src/lib/types.js').Journal>>} */
export async function buildSample() {
	const { get, address, now } = createFixtureGet('loser');
	/** @param {number} days */
	const one = async (days) => {
		const j = await loadJournal(get, address, { now, days });
		delete j.cost;
		return JSON.parse(JSON.stringify(j));
	};
	return { 90: await one(90), 30: await one(30) };
}

/**
 * What the landing sheet needs, and only that: the headline pattern with its positions (no legs or transactions), the sells
 * behind it when it is about sells, the summary and the reconciliation figures. Small enough for the landing page bundle.
 * @param {import('../src/lib/types.js').Journal} j
 */
export function sheetOf(j) {
	const head = j.patterns.find((p) => p.id === j.headline.patternId) ?? null;
	const evidence = new Set(head?.evidence ?? []);
	// The rows the sheet lists keep their risk context; the others only what the sentence and the figure use
	const listed = new Set(head ? evidencePositions(head, j).slice(0, SHEET_ROWS).map((p) => p.id) : []);
	const keep = ['id', 'mint', 'symbol', 'name', 'status', 'quality', 'incompleteReason', 'cost', 'proceeds', 'realized', 'returnPct', 'outcome', 'holdSeconds', 'firstTime', 'firstBuyTime', 'closeTime', 'lastSellTime', 'offensive'];
	return {
		address: j.address,
		generatedAt: j.generatedAt,
		stage: j.stage,
		loaded: j.loaded,
		window: j.window,
		summary: j.summary,
		headline: j.headline,
		patterns: head ? [head] : [],
		tokens: j.tokens,
		notes: [],
		positions: j.positions.map((p) => ({ ...Object.fromEntries(keep.map((k) => [k, /** @type {any} */ (p)[k]])), context: listed.has(p.id) ? p.context : null })),
		sells: head?.id === 'sells_early' ? j.sells.filter((s) => evidence.has(s.id)) : [],
		reconciliation: { ...j.reconciliation, rows: [] },
		recon: reconView(j)
	};
}

if (import.meta.main) {
	const s = await buildSample();
	for (const d of /** @type {const} */ (['90', '30'])) writeFileSync(new URL(`journal-${d}.json`, OUT), JSON.stringify(s[d]) + '\n');
	writeFileSync(SHEET, JSON.stringify(sheetOf(s['90'])) + '\n');
	console.log('frozen', s['90'].address, 'built at', new Date(s['90'].generatedAt * 1000).toISOString());
}
