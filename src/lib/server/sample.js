// The sample wallet is served from its frozen journal (tools/freeze-sample.mjs), the same one the landing sheet shows: the
// demo never waits for the API, never spends credits, and "Open the sample journal" shows the numbers the landing promised.
import { SAMPLE_WALLET } from '#lib/sample.js';
import j30 from './sample/journal-30.json';
import j90 from './sample/journal-90.json';

/** @param {string} address @param {number} days @returns {import('#lib/types.js').Journal | null} */
export function frozenJournal(address, days) {
	if (address !== SAMPLE_WALLET) return null;
	if (days === 90) return /** @type {any} */ (j90);
	if (days === 30) return /** @type {any} */ (j30);
	return null;
}
