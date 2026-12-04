// The journal of the wallet being looked at, loaded from /api/journal in the browser and shared by the journal page and the
// finding pages (moving between them does not fetch again). Stage 1 renders positions fast; stage 2 adds patterns.
import { m } from '#lib/paraglide/messages.js';
import { readLines } from './ndjson.js';

export const store = $state({
	address: '',
	days: 90,
	/** @type {'idle' | 'loading' | 'ready' | 'error'} */
	status: 'idle',
	/** 0 nothing yet, 1 positions, 2 everything */
	stage: 0,
	/** @type {import('#lib/types.js').Journal | null} */
	journal: null,
	/** @type {ErrorKind | null} */
	error: null,
	stage2Failed: false,
	startedAt: 0
});

/** @typedef {'invalid' | 'limited' | 'busy' | 'cg_busy' | 'upstream' | 'failed'} ErrorKind */

/**
 * What went wrong, from the API's answer: our own limits (per visitor, or the queue is full), CoinGecko refusing or failing,
 * or anything else, which is not blamed on CoinGecko.
 * @param {number} status @param {any} body @returns {ErrorKind}
 */
export function errorKind(status, body) {
	if (status === 400) return 'invalid';
	if (body?.error === 'rate_limited') return 'limited';
	if (body?.error === 'busy') return 'busy';
	const detail = String(body?.detail ?? '');
	if (/CoinGecko responded 429/.test(detail)) return 'cg_busy';
	if (/CoinGecko responded/.test(detail)) return 'upstream';
	return 'failed';
}

/** @param {ErrorKind | null} kind */
export function errorCopy(kind) {
	switch (kind) {
		case 'limited': return { title: m.err_limited_title(), text: m.err_limited_text() };
		case 'busy': return { title: m.err_busy_title(), text: m.err_busy_text() };
		case 'cg_busy': return { title: m.err_cg_busy_title(), text: m.err_cg_busy_text() };
		case 'upstream': return { title: m.err_upstream_title(), text: m.err_upstream_text() };
		default: return { title: m.err_failed_title(), text: m.err_failed_text() };
	}
}

/** @type {AbortController | null} */
let ctl = null;

/** Loads (or reuses) the journal of an address and window @param {string} address @param {number} days @param {boolean} [force] */
export async function load(address, days, force = false) {
	if (!force && store.address === address && store.days === days && store.status !== 'error' && store.status !== 'idle') return;
	ctl?.abort();
	ctl = new AbortController();
	const mine = ctl;
	const sameWallet = store.address === address;
	Object.assign(store, { address, days, status: 'loading', error: null, stage2Failed: false, startedAt: Date.now() });
	// Keep the previous render while only the window changes; a new wallet starts blank
	if (!sameWallet || force) Object.assign(store, { stage: 0, journal: null });
	try {
		const res = await fetch(`/api/journal/${address}?days=${days}`, { signal: mine.signal });
		if (!res.ok) {
			const body = await res.json().catch(() => ({}));
			store.error = errorKind(res.status, body);
			store.status = 'error';
			return;
		}
		await readLines(res, (line) => {
			if (mine.signal.aborted) return;
			if (line.error) {
				store.stage2Failed = true;
				return;
			}
			store.journal = line;
			store.stage = line.stage;
		});
		if (mine.signal.aborted) return;
		if (store.stage < 2) store.stage2Failed = true;
		store.status = 'ready';
	} catch (e) {
		if (mine.signal.aborted) return;
		if (store.journal) {
			store.stage2Failed = true;
			store.status = 'ready';
		} else {
			store.error = 'failed';
			store.status = 'error';
		}
	}
}
