<script>
	import { ExternalLink } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { dayMonth, pct, usd } from '#lib/f.js';
	import { pl, tokenName } from '#lib/phrase.js';
	import { solscanTx, withParams } from '#lib/url.js';
	import Signed from '#lib/ui/Signed.svelte';
	import { stripTicks, stripX, STRIP_MAX } from '#lib/view/charts.js';
	import { PAGE_SIZE } from '#lib/view/positions.js';
	import TokenName from './TokenName.svelte';

	// Every sell with a lane on a shared axis: a tick for 24 h later, a dot for 7 d later (filled = higher, hollow = lower,
	// diamond = beyond +150 %). The line runs from the sell price to where the price was. Sorted by the 7 d change; the sells
	// with no 7-day price yet follow under a divider, sorted by the 24 h change. On a phone each lane gets a line with its numbers.
	let { sells, positions, all, names = false } = $props();
	const posById = $derived(new Map(positions.map((/** @type {any} */ p) => [p.id, p])));
	const byDesc = (/** @type {number | null} */ a, /** @type {number | null} */ b) => (b ?? -9) - (a ?? -9);
	const withWeek = $derived(sells.filter((/** @type {any} */ s) => s.after.d7.changePct !== null).sort((/** @type {any} */ a, /** @type {any} */ b) => byDesc(a.after.d7.changePct, b.after.d7.changePct)));
	const noWeek = $derived(sells.filter((/** @type {any} */ s) => s.after.d7.changePct === null).sort((/** @type {any} */ a, /** @type {any} */ b) => byDesc(a.after.h24.changePct, b.after.h24.changePct)));
	const rows = $derived([...withWeek, ...noWeek]);
	const shown = $derived(all ? rows : rows.slice(0, PAGE_SIZE));
	const zero = stripX(0);
	const sign = (/** @type {number | null} */ v) => (v === null ? '–' : pct(v, { signed: true }));
</script>

<div class="mt-3 flex flex-wrap gap-x-4.5 gap-y-1 text-meta text-muted">
	<span><i aria-hidden="true" class="mr-1.5 inline-block h-[13px] w-0.5 rounded-[1px] bg-data-ink align-[-1px]"></i>{m.lane_24()}</span>
	<span><i aria-hidden="true" class="mr-1.5 inline-block size-2.5 rounded-full bg-gain align-[-1px]"></i>{m.lane_up()}</span>
	<span><i aria-hidden="true" class="mr-1.5 inline-block size-2.5 rounded-full border-2 border-loss align-[-1px]"></i>{m.lane_down()}</span>
	<span><i aria-hidden="true" class="mr-1.5 inline-block size-[9px] rotate-45 rounded-[1px] bg-gain align-[-1px]"></i>{m.lane_over()}</span>
</div>

<table class="lanes mt-2">
	<caption class="sr-only">{m.se_lanes_title()}</caption>
	<thead>
		<tr>
			<th scope="col">{m.th_sell()}</th><th scope="col">{m.th_token()}</th><th scope="col" class="hide-sm">{m.th_sold()}</th><th scope="col" class="r hide-sm">{m.th_received()}</th><th scope="col" class="r hide-sm">{m.th_your_result()}</th>
			<th scope="col" class="lane-h"><div class="relative h-4" aria-hidden="true">{#each stripTicks as t, i (t.t)}<span class="absolute text-[11px] font-semibold tracking-normal text-muted normal-case {i === 0 ? '' : i === stripTicks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}" style:left="{t.x}%">{t.t === 0 ? m.se_axis_zero() : pct(t.t, { signed: true })}</span>{/each}</div></th>
			<th scope="col" class="r hide-sm">{m.th_24h()}</th><th scope="col" class="r sorted hide-sm">{m.th_7d()}</th>
		</tr>
	</thead>
	<tbody>
		{#each shown as s, i (s.id)}
			{@const pos = posById.get(s.positionId)}
			{@const a24 = s.after.h24.changePct}
			{@const a7 = s.after.d7.changePct}
			{@const counted = s.countedUsd !== undefined && s.countedUsd < s.usd - 0.005}
			{@const result = pos && pos.quality === 'complete' && pos.status === 'closed' ? pos.realized : null}
			{#if i === withWeek.length && noWeek.length}
				<tr class="divider"><td colspan="8">{pl('se_lanes_no7', noWeek.length, { n: noWeek.length })}</td></tr>
			{/if}
			<tr>
				<td><a href={solscanTx(s.tx)} target="_blank" rel="noopener" class="inline-flex items-center gap-1 font-mono text-small text-accent underline" aria-label="{m.position_tx()}: {s.tx.slice(0, 8)}">{s.tx.slice(0, 5)}…<ExternalLink size={12} /></a></td>
				<td><a class="block no-underline" href={withParams(page.url, { modal: 'position', position: s.positionId })} data-sveltekit-replacestate data-sveltekit-reset="false"><TokenName token={pos ?? s} reveal={names} /></a></td>
				<td class="num hide-sm text-muted">{dayMonth(s.time)}</td>
				<td class="num r hide-sm">{usd(counted ? s.countedUsd : s.usd)}{#if counted}<span class="block text-small font-normal text-muted" title={m.lane_counted({ usd: usd(s.countedUsd) })}>{m.lane_of({ usd: usd(s.usd) })}</span>{/if}</td>
				<td class="num r hide-sm">{#if result !== null}<Signed value={result} outcome={pos?.outcome} glyph />{:else}<span class="text-muted">–</span>{/if}</td>
				<td class="lane-cell">
					{#if a7 !== null || a24 !== null}
						<div class="relative h-[18px]" role="img" aria-label="{tokenName(pos ?? s, names).text}. {m.th_24h()}: {sign(a24)}, {m.th_7d()}: {sign(a7)}">
							<span class="absolute -top-2.5 -bottom-2.5 w-px bg-text" style:left="{zero}%"></span>
							{#if a7 !== null}<span class="absolute top-2 h-0.5 {a7 >= 0 ? 'bg-[color-mix(in_oklab,var(--color-gain)_55%,transparent)]' : 'bg-[color-mix(in_oklab,var(--color-loss)_55%,transparent)]'}" style:left="{Math.min(zero, stripX(a7))}%" style:width="{Math.abs(stripX(a7) - zero)}%"></span>{/if}
							{#if a24 !== null}<span class="absolute top-0.5 h-3.5 w-0.5 -translate-x-1/2 rounded-[1px] bg-data-ink" style:left="clamp(1px, {stripX(a24)}%, calc(100% - 1px))" title="{m.th_24h()} {sign(a24)}"></span>{/if}
							{#if a7 !== null}<span class="absolute top-1/2 size-[11px] -translate-x-1/2 -translate-y-1/2 shadow-[0_0_0_2px_var(--color-surface)] {a7 > STRIP_MAX ? 'rotate-45 rounded-[2px]' : 'rounded-full'} {a7 >= 0 ? 'bg-gain' : 'border-2 border-loss bg-surface'}" style:left="clamp(5.5px, {stripX(a7)}%, calc(100% - 5.5px))" title="{m.th_7d()} {sign(a7)}"></span>{/if}
						</div>
					{:else}<span class="text-small text-muted">{m.after_reason_pending()}</span>{/if}
				</td>
				<td class="num r hide-sm">{sign(a24)}</td>
				<td class="num r strong hide-sm">{#if a7 !== null}<Signed value={a7} kind="pct" />{:else}<span class="text-muted">–</span>{/if}</td>
				<td class="show-sm">{m.se_lane_line({ h24: sign(a24), d7: sign(a7), usd: usd(counted ? s.countedUsd : s.usd), result: result === null ? '–' : usd(result, { signed: true }) })}</td>
			</tr>
		{/each}
	</tbody>
</table>
<div class="flex items-center justify-between py-3 text-meta text-muted">
	<span>{pl('showing_sells', rows.length, { shown: shown.length, n: rows.length })}</span>
	{#if rows.length > PAGE_SIZE}<a class="font-semibold text-accent underline" href={withParams(page.url, { all: all ? null : '1' })} data-sveltekit-replacestate data-sveltekit-reset="false">{all ? m.show_fewer() : m.show_all({ n: rows.length })}</a>{/if}
</div>

<style>
	.lanes th { padding: 8px 10px 4px; border-bottom: 1px solid var(--color-rule); text-align: left; font-size: 11.5px; font-weight: 700; font-stretch: 78%; letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-muted); white-space: nowrap; }
	.lanes td { padding: 8px 10px; border-bottom: 1px solid var(--color-border); vertical-align: middle; font-size: var(--text-table); }
	.lanes td:first-child, .lanes th:first-child { padding-left: 0; }
	.lanes .r { text-align: right; }
	.lanes .strong { font-weight: 700; }
	.lanes .lane-cell, .lanes .lane-h { width: 34%; min-width: 220px; }
	.lanes tbody tr:not(.divider):hover { background: color-mix(in oklab, var(--color-tint) 70%, transparent); }
	.lanes tr.divider td { padding: 14px 0 6px; border-bottom: 1px solid var(--color-rule); font-size: var(--text-meta); font-weight: 650; color: var(--color-muted); }
	.show-sm { display: none; }
	@media (max-width: 960px) {
		.hide-sm { display: none; }
		.lanes .show-sm { display: block; grid-column: 1 / -1; font-size: var(--text-small); color: var(--color-muted); font-variant-numeric: tabular-nums; }
		.lanes thead tr { display: grid; grid-template-columns: minmax(0, 1fr); }
		.lanes thead th { display: none; }
		.lanes thead th.lane-h { display: block; border: 0; padding: 0 0 2px; width: auto; min-width: 0; }
		.lanes tr { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 10px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--color-border); }
		.lanes tbody td { border: 0; padding: 0; }
		.lanes tr.divider { display: block; }
		.lanes tr.divider td { display: block; padding: 6px 0 0; border: 0; }
		.lanes td.lane-cell { grid-column: 1 / -1; width: auto; min-width: 0; padding-top: 6px; }
	}
</style>
