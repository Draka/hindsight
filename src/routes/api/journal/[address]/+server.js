// GET /api/journal/{address}?days=90
//
// Streams newline-delimited JSON (content-type application/x-ndjson), one complete Journal per line:
//   line 1: stage 1 (trades, pnl): positions, summary, reconciliation. Prices after the sell are 'pending'.
//   line 2: stage 2 (transfers, pools, tokens, candles): the same shape, now with partial-row labels, context, after-sell prices and patterns.
// Add `?stage=1` to stop after the first line. The last line is always the most complete journal.
// A failure after the first line is sent as `{"error": "..."}` on its own line.
// The sample wallet answers from its frozen journal (one line, stage 2). Abuse limits: a client may start about 10 new
// journals per 10 minutes (429 `rate_limited`); when the outbound queue is full the answer is 503 `busy`.
import { json } from '@sveltejs/kit';
import { isSolanaAddress } from '#lib/address.js';
import { DEFAULT_DAYS, MAX_DAYS } from '#lib/journal/constants.js';
import { get, NOW_STEP } from '#lib/server/coingecko.js';
import { streamJournal } from '#lib/server/journal.js';
import { MAX_PENDING_CALLS, walletLimit } from '#lib/server/ratelimit.js';
import { frozenJournal } from '#lib/server/sample.js';

/** A journal can take a while for a busy wallet (candles for many tokens) */
export const config = { maxDuration: 60 };

const HEADERS = { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store' };

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, url, getClientAddress }) {
	if (!isSolanaAddress(params.address)) return json({ error: 'invalid_address' }, { status: 400 });
	const raw = url.searchParams.get('days');
	const days = raw === null ? DEFAULT_DAYS : Number(raw);
	if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) return json({ error: 'invalid_days', max: MAX_DAYS }, { status: 400 });
	const frozen = frozenJournal(params.address, days);
	if (frozen) return new Response(JSON.stringify(frozen) + '\n', { headers: HEADERS });

	const key = `${params.address}:${days}`;
	if (get.pending > MAX_PENDING_CALLS) return json({ error: 'busy' }, { status: 503, headers: { 'retry-after': '30' } });
	if (!walletLimit.allow(getClientAddress(), key)) return json({ error: 'rate_limited' }, { status: 429, headers: { 'retry-after': '600' } });

	const firstOnly = url.searchParams.get('stage') === '1';
	// A whole minute, so a repeat request inside the cache time reuses the cached calls
	const now = Math.floor(Date.now() / 1000 / NOW_STEP) * NOW_STEP;
	const encoder = new TextEncoder();
	const stages = streamJournal(get, params.address, { now, days });
	// Stage 1 first, so a failure there is a real HTTP error and not a 200 with an error line
	/** @type {IteratorResult<import('#lib/types.js').Journal>} */
	let first;
	try {
		first = await stages.next();
	} catch (e) {
		return json({ error: 'upstream_failed', detail: e instanceof Error ? e.message : String(e) }, { status: 502 });
	}
	const line = (/** @type {unknown} */ v) => encoder.encode(JSON.stringify(v) + '\n');
	const stream = new ReadableStream({
		async start(controller) {
			try {
				if (!first.done) controller.enqueue(line(first.value));
				if (!firstOnly) for await (const journal of stages) controller.enqueue(line(journal));
				walletLimit.built(key);
			} catch (e) {
				controller.enqueue(line({ error: e instanceof Error ? e.message : 'failed' }));
			}
			controller.close();
		},
		// The reader left: stop building, so no more credits are spent on a journal nobody reads
		async cancel() {
			await stages.return(undefined);
		}
	});
	return new Response(stream, { headers: HEADERS });
}
