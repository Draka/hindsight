// The positions table: filters, sort, risk chips and the "after the sell" figure of a row. Pure.

export const YOUNG_POOL_SECONDS = 24 * 3600;
/** Liquidity NOW under this is a risk chip: the pool may not take your exit today */
export const LOW_LIQUIDITY_USD = 25_000;
/** A first buy above this share of that hour's volume moved the price against you */
export const BIG_VOLUME_SHARE = 0.1;
export const PAGE_SIZE = 20;

export const FILTERS = /** @type {const} */ (['all', 'won', 'lost', 'young', 'open', 'excluded']);
export const SORTS = /** @type {const} */ (['result', 'recent', 'cost']);

/** @param {string | null} v @returns {typeof FILTERS[number]} */
export const parseFilter = (v) => (/** @type {readonly string[]} */ (FILTERS).includes(v ?? '') ? /** @type {any} */ (v) : 'all');
/** @param {string | null} v @returns {typeof SORTS[number]} */
export const parseSort = (v) => (/** @type {readonly string[]} */ (SORTS).includes(v ?? '') ? /** @type {any} */ (v) : 'result');

/** Rows that feed the numbers. Partial and uncertain rows are shown but never counted @param {import('#lib/types.js').Position} p */
export const counts = (p) => p.quality === 'complete';

/** Pool younger than a day when the first buy happened @param {import('#lib/types.js').Position} p */
export const isYoung = (p) => {
	const a = p.context?.poolAge;
	return !!a && a.seconds !== null && !a.lowerBound && a.seconds < YOUNG_POOL_SECONDS;
};

/** @param {import('#lib/types.js').Position} p @param {typeof FILTERS[number]} f */
export function matches(p, f) {
	switch (f) {
		case 'won': return counts(p) && p.outcome === 'won';
		case 'lost': return counts(p) && p.outcome === 'lost';
		case 'young': return counts(p) && isYoung(p);
		case 'open': return p.status === 'open';
		case 'excluded': return !counts(p);
		default: return true;
	}
}

/** @param {import('#lib/types.js').Position[]} ps */
export function filterCounts(ps) {
	return Object.fromEntries(FILTERS.map((f) => [f, ps.filter((p) => matches(p, f)).length]));
}

/** @param {import('#lib/types.js').Position[]} ps @param {typeof FILTERS[number]} f @param {typeof SORTS[number]} s */
export function view(ps, f, s) {
	const rows = ps.filter((p) => matches(p, f));
	const last = (/** @type {import('#lib/types.js').Position} */ p) => p.lastSellTime ?? p.firstBuyTime ?? p.firstTime;
	/** @typedef {import('#lib/types.js').Position} P */
	const rank = (/** @type {P} */ p) => (!counts(p) ? -2e15 : p.status === 'open' ? -1e15 : p.realized);
	const key = {
		recent: (/** @type {P} */ a, /** @type {P} */ b) => last(b) - last(a),
		// Closed rows by their result; open rows (no result yet) after them, then the rows that are not counted
		result: (/** @type {P} */ a, /** @type {P} */ b) => rank(b) - rank(a) || last(b) - last(a),
		cost: (/** @type {P} */ a, /** @type {P} */ b) => b.cost - a.cost
	}[s];
	return rows.sort(key);
}

/**
 * Risk at the buy. Pool age is the age at the buy; liquidity is the reserve NOW (no history exists); the volume share is the
 * first buy against that hour's volume.
 * @param {import('#lib/types.js').Position} p
 * @returns {{ kind: 'pool_age' | 'liquidity' | 'volume', risk: boolean, value: any }[]}
 */
export function chips(p) {
	const c = p.context;
	if (!c) return [];
	/** @type {{ kind: 'pool_age' | 'liquidity' | 'volume', risk: boolean, value: any }[]} */
	const out = [{ kind: 'pool_age', risk: isYoung(p), value: c.poolAge }];
	if (c.liquidity.usd !== null) out.push({ kind: 'liquidity', risk: c.liquidity.usd < LOW_LIQUIDITY_USD, value: c.liquidity.usd });
	if (c.volumeShare?.share !== null && c.volumeShare?.share !== undefined) out.push({ kind: 'volume', risk: c.volumeShare.share > BIG_VOLUME_SHARE, value: c.volumeShare.share });
	return out;
}

/**
 * Age of a pool or token at the first buy, as number + unit, with its honesty flags. The "older than May 2026" placeholder
 * is already a lower bound at the buy (buy time minus the placeholder date), never an age measured from today.
 * @param {import('#lib/types.js').Age | undefined | null} age @param {number} now unix seconds
 * @returns {{ kind: 'unknown' } | { kind: 'age', n: number, unit: 'min' | 'h' | 'd' | 'mo', lowerBound: boolean }}
 */
export function ageParts(age, now) {
	if (!age || (age.bucket === 'unknown' && age.seconds === null)) return { kind: 'unknown' };
	void now;
	const seconds = age.seconds;
	if (seconds === null) return { kind: 'unknown' };
	const lowerBound = !!(age.lowerBound || age.olderThanMay2026);
	if (seconds < 3600) return { kind: 'age', n: Math.max(1, Math.round(seconds / 60)), unit: 'min', lowerBound };
	if (seconds < 86400) return { kind: 'age', n: Math.round(seconds / 3600), unit: 'h', lowerBound };
	if (seconds < 60 * 86400) return { kind: 'age', n: Math.round(seconds / 86400), unit: 'd', lowerBound };
	return { kind: 'age', n: Math.floor(seconds / (30.44 * 86400)), unit: 'mo', lowerBound };
}

/**
 * The 7 d after-sell figure of a position: its largest sell. `reason` says why there is none.
 * @param {import('#lib/types.js').Position} p @param {Map<string, import('#lib/types.js').SellRecord[]>} sellsByPosition
 * @returns {{ pct: number | null, reason: string | null, sells: number }}
 */
export function afterSell(p, sellsByPosition) {
	const ss = sellsByPosition.get(p.id) ?? [];
	if (!ss.length) return { pct: null, reason: 'none', sells: 0 };
	const biggest = [...ss].sort((a, b) => b.usd - a.usd)[0];
	const d7 = biggest.after.d7;
	return { pct: d7.changePct ?? null, reason: d7.changePct === null || d7.changePct === undefined ? d7.reason : null, sells: ss.length };
}

/** @param {import('#lib/types.js').SellRecord[]} sells */
export function groupSells(sells) {
	/** @type {Map<string, import('#lib/types.js').SellRecord[]>} */
	const m = new Map();
	for (const s of sells) {
		if (!s.positionId) continue;
		const g = m.get(s.positionId);
		if (g) g.push(s);
		else m.set(s.positionId, [s]);
	}
	return m;
}
