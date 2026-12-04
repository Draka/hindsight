// The landing sheet's data: the frozen sample journal's headline, its positions without trades, and the reconciliation
// figures (written by tools/freeze-sample.mjs; tests/sample.test.js fails if it drifts from the engine).
import sheet from './sample-sheet.json';

export const SHEET = /** @type {import('#lib/types.js').Journal & { recon: ReturnType<typeof import('#lib/view/recon.js').reconView> }} */ (/** @type {unknown} */ (sheet));
