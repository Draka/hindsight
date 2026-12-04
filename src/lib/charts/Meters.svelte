<script>
	// Ratio meters (win rate), with the counts beside the percent ("1 of 14"). Not gain/loss coloured: a ratio is not money.
	// The groups the title names are in ink; the others muted. `fig` is a meters figure from figure.js.
	let { fig } = $props();
</script>

<div class="grid gap-3.5 pt-1.5 pb-0.5" role="img" aria-label={fig.aria}>
	{#each fig.rows as r (r.id)}
		<div class="grid grid-cols-[120px_minmax(0,1fr)_92px] items-center gap-3 text-table max-sm:grid-cols-[84px_minmax(0,1fr)_74px] max-sm:gap-2">
			<span class="font-semibold {r.emphasised ? 'text-text' : 'text-muted'}">{r.label}</span>
			<span class="relative h-5 rounded-r-[4px] bg-tint"><span class="absolute inset-y-0 left-0 rounded-r-[4px] {r.emphasised ? 'bg-data-ink' : 'bg-data-context'} [transform-origin:left] motion-safe:animate-[grow-x_400ms_var(--ease-out-expo)_both]" style:width="{(r.rate ?? 0) * 100}%"></span></span>
			<span class="text-right font-bold tabular-nums {r.emphasised ? '' : 'text-muted'}">{r.rateText}<small class="block text-small font-normal text-muted">{r.detail}</small></span>
		</div>
	{/each}
</div>
