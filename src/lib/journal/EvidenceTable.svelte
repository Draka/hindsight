<script>
	import { ExternalLink } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { dayMonth, duration, usd } from '#lib/f.js';
	import { pl, tokenName } from '#lib/phrase.js';
	import { solscanToken, withParams } from '#lib/url.js';
	import Signed from '#lib/ui/Signed.svelte';
	import { PAGE_SIZE } from '#lib/view/positions.js';
	import ContextChips from './ContextChips.svelte';
	import TokenName from './TokenName.svelte';

	// The positions behind a finding: result, hold, cost and the risk chips at the first buy. First 20, then "Show all".
	let { rows, journal, all, caption, names = false } = $props();
	const shown = $derived(all ? rows : rows.slice(0, PAGE_SIZE));
</script>

<table class="ev">
	<caption class="sr-only">{caption}</caption>
	<thead><tr><th scope="col">{m.th_token()}</th><th scope="col" class="hide-sm">{m.th_held()}</th><th scope="col" class="r hide-sm">{m.th_cost()}</th><th scope="col" class="r">{m.th_result()}</th><th scope="col" class="hide-sm">{m.th_context()}</th><th scope="col"><span class="sr-only">{m.th_solscan()}</span></th></tr></thead>
	<tbody>
		{#each shown as p (p.id)}
			<tr>
				<td><a class="block no-underline" href={withParams(page.url, { modal: 'position', position: p.id })} data-sveltekit-replacestate data-sveltekit-reset="false"><TokenName token={p} reveal={names} sub="{dayMonth(p.firstTime)} → {dayMonth(p.closeTime ?? p.lastSellTime ?? p.firstTime)}" /></a></td>
				<td class="num hide-sm">{duration(p.holdSeconds)}</td>
				<td class="num r hide-sm">{usd(p.cost)}</td>
				<td class="num r res"><Signed value={p.realized} outcome={p.outcome} glyph /></td>
				<td class="hide-sm">{#if p.context}<ContextChips position={p} now={journal.generatedAt} />{/if}</td>
				<td class="ext"><a href={solscanToken(p.mint)} target="_blank" rel="noopener" aria-label="{tokenName(p, names).text}: {m.open_solscan()}" class="inline-grid text-muted hover:text-text"><ExternalLink size={16} /></a></td>
			</tr>
		{/each}
	</tbody>
</table>
<div class="flex items-center justify-between py-3 text-meta text-muted">
	<span>{pl('showing', rows.length, { shown: shown.length, n: rows.length })}</span>
	{#if rows.length > PAGE_SIZE}<a class="font-semibold text-accent underline" href={withParams(page.url, { all: all ? null : '1' })} data-sveltekit-replacestate data-sveltekit-reset="false">{all ? m.show_fewer() : m.show_all({ n: rows.length })}</a>{/if}
</div>

<style>
	.ev th { padding: 8px 10px; border-bottom: 1px solid var(--color-rule); text-align: left; font-size: 11.5px; font-weight: 700; font-stretch: 78%; letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-muted); white-space: nowrap; }
	.ev td { padding: 9px 10px; border-bottom: 1px solid var(--color-border); vertical-align: middle; font-size: 14px; }
	.ev td:first-child, .ev th:first-child { padding-left: 0; }
	.ev .r { text-align: right; }
	.ev .res { font-weight: 700; }
	.ev tbody tr:hover { background: color-mix(in oklab, var(--color-tint) 70%, transparent); }
	@media (max-width: 960px) { .hide-sm { display: none; } }
</style>
