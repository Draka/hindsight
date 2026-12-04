// GET /wallet/{address}/card.png?days=90&lang=en|es  ->  the key finding as a 1200x630 image for X and other feeds.
// Rendered on demand with satori + resvg-js (Node runtime on Vercel) and cached by the CDN for an hour. The sample wallet uses
// its frozen journal. The card shares the journal API's abuse limits: when a client is over its limit or the outbound queue is
// full, it gets a plain card with no fetch behind it (not cached).
import { error } from '@sveltejs/kit';
import { isSolanaAddress } from '#lib/address.js';
import { SAMPLE_WALLET } from '#lib/sample.js';
import { locales, serverAsyncLocalStorage } from '#lib/paraglide/runtime.js';
import { get, NOW_STEP } from '#lib/server/coingecko.js';
import { renderCard } from '#lib/server/card.js';
import { loadJournal } from '#lib/server/journal.js';
import { MAX_PENDING_CALLS, walletLimit } from '#lib/server/ratelimit.js';
import { frozenJournal } from '#lib/server/sample.js';

export const config = { maxDuration: 60 };

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, url, getClientAddress }) {
	if (!isSolanaAddress(params.address)) error(404, 'invalid_address');
	const days = url.searchParams.get('days') === '30' ? 30 : 90;
	const asked = url.searchParams.get('lang') ?? '';
	const locale = /** @type {any} */ (locales.includes(/** @type {any} */ (asked)) ? asked : 'en');
	const run = /** @template T @param {() => Promise<T>} fn */ (fn) => (serverAsyncLocalStorage ? serverAsyncLocalStorage.run({ locale, origin: url.origin }, fn) : fn());
	const key = `${params.address}:${days}`;
	/** @type {import('#lib/types.js').Journal | null} */
	let journal = frozenJournal(params.address, days);
	if (!journal && get.pending <= MAX_PENDING_CALLS && walletLimit.allow(getClientAddress(), key)) {
		try {
			journal = await loadJournal(get, params.address, { now: Math.floor(Date.now() / 1000 / NOW_STEP) * NOW_STEP, days });
			walletLimit.built(key);
		} catch {
			journal = null;
		}
	}
	const png = await run(() => renderCard({ journal, address: params.address, days, sample: params.address === SAMPLE_WALLET }));
	return new Response(/** @type {BodyInit} */ (/** @type {unknown} */ (png)), {
		headers: {
			'content-type': 'image/png',
			// A card built from a failed or refused fetch must not stick in the CDN
			'cache-control': journal ? 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400' : 'no-store'
		}
	});
}
