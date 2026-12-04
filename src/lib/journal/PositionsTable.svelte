<script>
	import { Clock, ExternalLink } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { dayMonth, duration, int, pct, usd } from '#lib/f.js';
	import { afterReason, pl, tokenName } from '#lib/phrase.js';
	import { solscanToken, withParams } from '#lib/url.js';
	import Signed from '#lib/ui/Signed.svelte';
	import { afterSell, counts, FILTERS, filterCounts, groupSells, PAGE_SIZE, SORTS, view } from '#lib/view/positions.js';
	import ContextChips from './ContextChips.svelte';
	import TokenName from './TokenName.svelte';

	// The positions table. Filters and sort live in the URL as links (?filter=lost&sort=result&all=1). Columns never change; filters
	// change rows. Partial and uncertain rows are shown and marked, never counted. Stage 1 has no pool data yet: those cells wait.
	let { journal, filter, sort, all, names, stage } = $props();
	const sellsBy = $derived(groupSells(journal.sells));
	const tally = $derived(filterCounts(journal.positions));
	const rows = $derived(view(journal.positions, filter, sort));
	const shown = $derived(all ? rows : rows.slice(0, PAGE_SIZE));
	const hiddenNames = $derived(journal.positions.filter((/** @type {any} */ p) => tokenName(p).hidden).length);
	/** @type {Record<string, any>} */
	const msg = m;
	/** @param {string} key @param {string | null} val */
	const link = (key, val) => withParams(page.url, { [key]: val, all: null });
	const lastTime = (/** @type {any} */ p) => p.closeTime ?? p.lastSellTime ?? p.firstTime;
	const days = (/** @type {any} */ p) => `${dayMonth(p.firstTime)} → ${dayMonth(lastTime(p))}`;
</script>

<div class="mt-4 mb-1.5 flex flex-wrap items-center gap-2 max-[960px]:-mx-4 max-[960px]:flex-nowrap max-[960px]:overflow-x-auto max-[960px]:px-4 max-[960px]:[scrollbar-width:none]" role="toolbar" aria-label={m.filter_label()}>
	{#each FILTERS as f (f)}
		{#if f !== 'excluded' || tally.excluded}
			<a
				href={link('filter', f === 'all' ? null : f)}
				aria-current={filter === f ? 'true' : undefined}
				data-sveltekit-replacestate
				data-sveltekit-reset="false"
				class="inline-flex h-[30px] flex-none items-center gap-1.5 rounded-full border px-3 text-meta font-semibold whitespace-nowrap no-underline {filter === f ? 'border-text bg-text text-surface' : 'border-border text-muted hover:border-muted'}"
			>{#if f === 'young'}<Clock size={13} aria-hidden="true" />{/if}{msg[`filter_${f}`]()} <span class="font-medium tabular-nums opacity-80">{int(tally[f])}</span></a>
		{/if}
	{/each}
	<span class="flex-1 max-[960px]:hidden"></span>
	<span class="inline-flex items-center gap-1.5 text-meta text-muted max-[960px]:hidden">{@render sorter()}</span>
</div>
<!-- On a phone the filter row scrolls sideways; the sort gets its own line so it is never off screen -->
<div class="mb-1 flex items-center gap-1.5 text-meta text-muted min-[961px]:hidden">{@render sorter()}</div>

{#snippet sorter()}
	{m.sort_label()}
	{#each SORTS as s (s)}<a href={link('sort', s === 'result' ? null : s)} data-sveltekit-replacestate data-sveltekit-reset="false" aria-current={sort === s ? 'true' : undefined} class="inline-flex min-h-6 items-center rounded-sm px-1.5 py-0.5 font-semibold no-underline {sort === s ? 'bg-tint text-text' : 'hover:text-text'}">{msg[`sort_${s}`]()}</a>{/each}
{/snippet}

<table class="pos-table">
	<caption class="sr-only">{m.positions_caption()}</caption>
	<thead>
		<tr>
			<th scope="col">{m.th_token()}</th><th scope="col">{m.th_held()}</th><th scope="col" class="r">{m.th_buys_sells()}</th><th scope="col" class="r">{m.th_cost()}</th><th scope="col" class="r">{m.th_proceeds()}</th><th scope="col" class="r {sort === 'result' ? 'sorted' : ''}">{m.th_result()}</th><th scope="col" class="r">{m.th_after_7d()}</th><th scope="col">{m.th_context()}</th><th scope="col"><span class="sr-only">{m.th_solscan()}</span></th>
		</tr>
	</thead>
	<tbody>
		{#each shown as p (p.id)}
			{@const ok = counts(p)}
			{@const after = afterSell(p, sellsBy)}
			<tr class={ok ? '' : 'excluded'}>
				<td>
					<a href={withParams(page.url, { modal: 'position', position: p.id })} data-sveltekit-replacestate data-sveltekit-reset="false" class="block no-underline" aria-label={m.position_open({ symbol: tokenName(p, names).text })}>
						<TokenName token={p} reveal={names} sub={days(p)} />
					</a>
				</td>
				<td class="num hide-sm nowrap">{p.status === 'open' ? m.result_open() : duration(p.holdSeconds)}</td>
				<td class="num r hide-sm">{p.buys} / {p.sells}</td>
				<td class="num r hide-sm">{ok || p.cost > 0 ? usd(p.cost) : '–'}</td>
				<td class="num r hide-sm">{usd(p.proceeds)}</td>
				<td class="num r res">
					{#if !ok}
						<span class="text-muted">{m.result_not_counted()}</span>
						<span class="sub">{msg[`quality_${p.quality}`]()} · {msg[`reason_short_${p.incompleteReason}`]?.() ?? ''}</span>
					{:else if p.status === 'open'}
						<span class="text-muted">{m.result_open()}</span>
						{#if p.unrealizedUsd !== null && p.unrealizedUsd !== undefined}<span class="sub">{m.open_unrealized({ usd: usd(p.unrealizedUsd, { signed: true }) })}</span>{/if}
					{:else}
						<Signed value={p.realized} outcome={p.outcome} glyph />
					{/if}
				</td>
				<td class="num r hide-sm">
					{#if after.pct !== null}<Signed value={after.pct} kind="pct" />{:else}<span class="text-muted" title={stage < 2 ? m.progress_text_1() : afterReason(after.reason)}>{stage < 2 ? '…' : '–'}</span>{/if}
				</td>
				<td class="ctxc">
					{#if p.context}<ContextChips position={p} now={journal.generatedAt} />{:else if !ok}<span class="text-small text-muted" title={msg[`reason_${p.incompleteReason}`]?.()}>{msg[`reason_short_${p.incompleteReason}`]?.()}</span>{:else if stage < 2}<span class="text-muted">…</span>{/if}
				</td>
				<td class="meta num">{p.status === 'open' ? m.open_since({ date: dayMonth(p.firstTime) }) + ' · ' + m.held_line_cost({ cost: ok || p.cost > 0 ? usd(p.cost) : '–' }) : m.held_line({ held: duration(p.holdSeconds), cost: ok || p.cost > 0 ? usd(p.cost) : '–', after: after.pct !== null ? pct(after.pct, { signed: true }) : '–' })}</td>
				<td class="ext"><a href={solscanToken(p.mint)} target="_blank" rel="noopener" aria-label="{tokenName(p, names).text}: {m.open_solscan()}" class="inline-grid text-muted hover:text-text"><ExternalLink size={16} /></a></td>
			</tr>
		{:else}
			<tr><td colspan="9" class="!py-6 text-muted">{m.no_rows()}</td></tr>
		{/each}
	</tbody>
</table>

<div class="flex items-center justify-between py-3 text-meta text-muted">
	<span>{pl('showing', rows.length, { shown: shown.length, n: rows.length })}</span>
	{#if rows.length > PAGE_SIZE}
		<a class="font-semibold text-accent underline" href={withParams(page.url, { all: all ? null : '1' })} data-sveltekit-replacestate data-sveltekit-reset="false">{all ? m.show_fewer() : m.show_all({ n: rows.length })}</a>
	{/if}
</div>
{#if tally.excluded}<p class="text-meta text-muted">{m.excluded_note()}</p>{/if}
{#if hiddenNames}
	<p class="mt-1 text-meta text-muted">{pl('names_hidden_note', hiddenNames, { n: hiddenNames })} <a class="font-semibold text-accent underline" href={withParams(page.url, { names: names ? null : '1' })} data-sveltekit-replacestate data-sveltekit-reset="false">{names ? m.names_hide() : m.names_show()}</a></p>
{/if}

<style>
	.pos-table th { padding: 8px 10px; border-bottom: 1px solid var(--color-rule); text-align: left; font-size: 11.5px; font-weight: 700; font-stretch: 78%; letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-muted); white-space: nowrap; }
	.pos-table th.sorted { color: var(--color-text); }
	.pos-table td { padding: 9px 10px; border-bottom: 1px solid var(--color-border); vertical-align: middle; font-size: var(--text-table); }
	.pos-table .nowrap { white-space: nowrap; min-width: 5.5rem; }
	.pos-table .r { text-align: right; }
	.pos-table td:first-child, .pos-table th:first-child { padding-left: 0; }
	.pos-table tbody tr:hover { background: color-mix(in oklab, var(--color-tint) 70%, transparent); }
	.pos-table td.res { font-weight: 700; }
	.pos-table .sub { display: block; font-size: var(--text-small); font-weight: 400; color: var(--color-muted); }
	.pos-table tr.excluded td:not(:first-child) { color: var(--color-muted); }
	.pos-table td:first-child { max-width: 15rem; }
	.meta { display: none; }
	@media (max-width: 960px) {
		.pos-table thead, .pos-table td.ext { display: none; }
		.pos-table tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 12px; padding: 12px 0; border-bottom: 1px solid var(--color-border); }
		.pos-table td { border: 0; padding: 0; }
		.pos-table td.hide-sm { display: none; }
		.pos-table td.res { grid-column: 2; grid-row: 1; text-align: right; }
		.pos-table td.meta { display: block; grid-column: 1 / -1; order: 1; font-size: var(--text-small); color: var(--color-muted); }
		.pos-table td.ctxc { grid-column: 1 / -1; order: 2; padding-top: 6px; }
		.pos-table td:first-child { max-width: none; }
	}
</style>
