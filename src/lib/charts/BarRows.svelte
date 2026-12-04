<script>
	import { diverging } from '#lib/view/charts.js';
	import { m } from '#lib/paraglide/messages.js';

	// Diverging horizontal bars from $0: result per bucket. Sign sets the side and the colour; the signed value sits at the bar tip.
	// `fig` is a bars figure from figure.js: rows { id, label, sub, value, valueText, emphasised }.
	let { fig } = $props();
	const g = $derived(diverging(fig.rows));
</script>

<div class="relative grid gap-1.5 pb-5" role="img" aria-label={fig.aria}>
	{#each fig.rows as r, i (r.id)}
		{@const b = g.bars[i]}
		<div class="relative -mx-2 grid min-h-9 grid-cols-[104px_minmax(0,1fr)] items-center gap-2.5 rounded-sm px-2 {r.emphasised ? 'bg-tint' : ''} max-sm:grid-cols-[84px_minmax(0,1fr)]">
			<div class="grid leading-[1.15] text-muted">
				<b class="text-table font-[650] {r.emphasised ? 'text-text' : ''}">{r.label}</b>
				<span class="text-[11.5px]">{r.sub}</span>
			</div>
			<div class="relative h-[30px]">
				<span aria-hidden="true" class="absolute -top-[3px] -bottom-[3px] w-px bg-text" style:left="{g.zero}%"></span>
				{#if b.side !== 'flat'}
					<span
						aria-hidden="true"
						class="absolute top-[5px] h-5 {b.side === 'loss' ? 'rounded-l-[4px] bg-loss [transform-origin:right]' : 'rounded-r-[4px] bg-gain [transform-origin:left]'} motion-safe:animate-[grow-x_400ms_var(--ease-out-expo)_both]"
						style:left="{b.left}%"
						style:width="{b.width}%"
					></span>
				{/if}
				<span
					class="absolute top-1/2 -translate-y-1/2 text-meta font-[650] whitespace-nowrap tabular-nums {b.side === 'gain' ? 'text-gain' : b.side === 'loss' ? 'text-loss' : ''}"
					style:left={b.side === 'loss' ? undefined : `calc(${b.labelAt}% + 6px)`}
					style:right={b.side === 'loss' ? `calc(${100 - b.labelAt}% + 6px)` : undefined}
				>{r.valueText}</span>
			</div>
		</div>
	{/each}
	<div aria-hidden="true" class="pointer-events-none absolute right-0 bottom-0 left-[114px] h-4 max-sm:left-[94px]">
		<span class="absolute -translate-x-1/2 text-[11.5px] text-muted" style:left="{g.zero}%">{m.card_zero()}</span>
	</div>
</div>
