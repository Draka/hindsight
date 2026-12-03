// Small numeric helpers

/** @param {number[]} xs @returns {number | null} */
export function median(xs) {
	if (!xs.length) return null;
	const s = [...xs].sort((a, b) => a - b);
	const m = s.length >> 1;
	return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** @param {number[]} xs */
export const sum = (xs) => xs.reduce((a, b) => a + b, 0);

/** @param {unknown} v @returns {number} NaN when not a finite number */
export function num(v) {
	if (v === null || v === undefined || v === '') return NaN;
	const n = typeof v === 'number' ? v : Number(v);
	return Number.isFinite(n) ? n : NaN;
}

/** Round to cents for display-ready money, keeping the sign of tiny values at 0 */
export const round = (/** @type {number} */ x, d = 2) => {
	const f = 10 ** d;
	const r = Math.round(x * f) / f;
	return r === 0 ? 0 : r;
};

/** @param {number} n @param {number} d @returns {number} */
export const confidence = (n, d) => n / (n + d);
