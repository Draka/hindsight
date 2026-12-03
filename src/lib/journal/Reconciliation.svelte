<script>
	import { m } from '#lib/paraglide/messages.js';
	import { int, pct, usd } from '#lib/f.js';
	import { pl } from '#lib/phrase.js';
	import { solscanToken } from '#lib/url.js';
	import Signed from '#lib/ui/Signed.svelte';
	import { mismatches, reconView } from '#lib/view/recon.js';

	// Always shown, also when the numbers match. Our figure, CoinGecko's, our replay of the same swaps, and the gap split by
	// reason with exact amounts; the parts add up to the gap. Tokens that do not match are listed one by one.
	let { journal } = $props();
	const r = $derived(reconView(journal));
	const bad = $derived(mismatches(journal));
	/** @type {Record<string, any>} */
	const msg = m;
	const money = (/** @type {number} */ x) => usd(x, { cents: true });
	const unaccounted = $derived(Math.abs(r.diff - r.partsSum));
</script>

<section id="reconciliation" class="mt-14 scroll-mt-4 max-[960px]:mt-11">
	<div class="flex items-baseline justify-between gap-4 border-t-2 border-rule pt-3 max-[960px]:flex-col max-[960px]:gap-0.5">
		<h2 class="text-section font-bold tracking-[-0.015em]">{m.recon_title()}</h2>
		<p class="text-[13px] text-muted">{m.recon_sub()}</p>
	</div>
	<div class="mt-4 grid grid-cols-[minmax(0,420px)_minmax(0,1fr)] items-start gap-10 max-[960px]:grid-cols-[minmax(0,1fr)] max-[960px]:gap-4">
		<table class="recon">
			<caption class="sr-only">{m.recon_caption()}</caption>
			<tbody>
				<tr><th scope="row">{m.recon_journal()}<span class="note">{m.recon_journal_note()}</span></th><td><Signed value={r.journal} cents /></td></tr>
				<tr><th scope="row">{m.recon_cg()}<span class="note">{m.recon_cg_note()}</span></th><td><Signed value={r.coingecko} cents /></td></tr>
				<tr><th scope="row">{m.recon_replica()}<span class="note">{m.recon_replica_note()}</span></th><td><Signed value={r.replica} cents /></td></tr>
				<tr class="total"><th scope="row">{m.recon_diff()}</th><td>{money(Math.abs(r.diff))}{#if r.diffPct !== null && !r.matches} · {pct(r.diffPct)}{/if}</td></tr>
			</tbody>
		</table>
		<div class="max-w-[64ch] text-[14px] text-muted">
			{#if r.matches}
				<p><b class="text-text">{m.recon_match_title()}</b> {m.recon_match_text({ usd: money(Math.max(Math.abs(r.diff), 0.01)), matched: r.accuracy.matched, compared: r.accuracy.compared })}</p>
			{:else}
				<p><b class="text-text">{m.recon_gap_title({ usd: money(Math.abs(r.diff)) })}</b> {r.diff > 0 ? m.recon_cg_higher() : m.recon_cg_lower()}</p>
				<p class="mt-2.5">{m[r.replicaMatches ? 'recon_method_ok' : 'recon_method_off']({ replica: money(r.replica), diff: money(Math.abs(r.replicaDiff)), cg: money(r.coingecko), matched: r.accuracy.matched, compared: r.accuracy.compared })}</p>
				<p class="mt-2.5">{m.recon_why()}</p>
				<ul class="mt-1.5 grid gap-1.5">
					{#each r.reasons as x (x.key)}
						<li class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2"><span aria-hidden="true">–</span><span>{x.key === 'method' || x.key === 'within_tolerance' ? msg[`reason_line_${x.key}`]({ usd: money(x.usd) }) : pl(`reason_line_${x.key}`, x.tokens, { usd: money(x.usd), n: int(x.tokens) })}</span></li>
					{/each}
				</ul>
				<p class="mt-2.5">{m.recon_sum({ usd: money(r.partsSum) })}{#if unaccounted >= 0.02} {m.recon_unaccounted({ usd: money(unaccounted) })}{/if}</p>
			{/if}
			<p class="mt-2.5">{m.recon_not_included({ open: journal.summary.positionsOpen })}</p>
			{#if !journal.reconciliation.accuracy.complete}<p class="mt-2.5">{m.recon_history_note()}</p>{/if}
		</div>
	</div>

	{#if bad.length}
		<details class="mt-5 border-t border-border pt-3">
			<summary class="cursor-pointer text-[14px] font-[650]">{m.recon_tokens_title({ n: bad.length })}</summary>
			<div class="mt-2 overflow-x-auto">
				<table class="recon wide">
					<thead><tr><th scope="col">{m.recon_th_token()}</th><th scope="col" class="r">{m.recon_th_cg()}</th><th scope="col" class="r">{m.recon_th_ours()}</th><th scope="col" class="r">{m.recon_th_diff()}</th><th scope="col">{m.recon_th_why()}</th></tr></thead>
					<tbody>
						{#each bad as b (b.mint)}
							<tr>
								<th scope="row"><a class="font-[650] no-underline hover:underline" href={solscanToken(b.mint)} target="_blank" rel="noopener">{b.symbol ?? b.mint.slice(0, 6)}</a></th>
								<td class="r num">{b.cg ? usd(b.cg.realized, { signed: true, cents: true }) : '–'}</td>
								<td class="r num">{usd(b.ours.realized, { signed: true, cents: true })}</td>
								<td class="r num">{b.diff === null ? '–' : usd(b.diff, { signed: true, cents: true })}</td>
								<td>{b.status === 'ours_only' ? m.recon_status_ours_only() : b.status === 'cg_only' ? m.recon_status_cg_only() : msg[`recon_reason_${b.reason ?? 'unknown'}`]()}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	{/if}
	<p class="mt-3 text-[12.5px] text-muted">{m.recon_accuracy({ matched: r.accuracy.matched, compared: r.accuracy.compared })}</p>
</section>

<style>
	.recon { width: 100%; border-collapse: collapse; }
	.recon th, .recon td { padding: 9px 0; border-bottom: 1px solid var(--color-border); font-size: 14px; text-align: left; vertical-align: baseline; }
	.recon th { font-weight: 400; }
	.recon th .note { display: block; font-size: 12px; color: var(--color-muted); }
	.recon td { text-align: right; font-weight: 650; font-variant-numeric: tabular-nums; }
	.recon tr.total th, .recon tr.total td { border-top: 1px solid var(--color-rule); border-bottom: 0; font-weight: 700; }
	.wide th, .wide td { padding: 8px 10px 8px 0; }
	.wide thead th { font-size: 11.5px; font-weight: 700; font-stretch: 78%; letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-muted); border-bottom: 1px solid var(--color-rule); white-space: nowrap; }
	.wide .r { text-align: right; }
	.wide td { font-weight: 400; }
</style>
