<script>
	import { columns } from '#lib/view/charts.js';
	import { usd } from '#lib/f.js';

	// Every position as a column, best to worst: gains above the zero line, losses below. `topK` columns get the bracket label.
	let { results, topK, topLabel, restLabel, aria } = $props();
	const c = $derived(columns(results));
</script>

<div class="relative h-[190px]" role="img" aria-label={aria}>
	<div class="absolute inset-0 grid gap-x-0.5" style:grid-template-columns="repeat({c.cols.length}, minmax(0, 1fr))">
		{#each c.cols as col, i (i)}
			<span class="relative" title={usd(col.v, { signed: true })}>
				{#if col.side === 'gain'}
					<span class="absolute inset-x-0 rounded-t-[2px] bg-gain [transform-origin:bottom] motion-safe:animate-[grow-y_400ms_var(--ease-out-expo)_both]" style:bottom="{100 - c.zero}%" style:height="{col.h}%"></span>
				{:else if col.side === 'loss'}
					<span class="absolute inset-x-0 rounded-b-[2px] border-x-0 bg-loss [transform-origin:top] motion-safe:animate-[grow-y_400ms_var(--ease-out-expo)_both]" style:top="{c.zero}%" style:height="{col.h}%"></span>
				{/if}
			</span>
		{/each}
	</div>
	<span aria-hidden="true" class="absolute inset-x-0 h-px bg-text" style:top="{c.zero}%"></span>
	<span class="absolute text-[12px] leading-tight whitespace-nowrap text-muted" style:left="calc({topK} * (100% / {c.cols.length}) + 10px)" style:top="2px"><b class="text-[13px] font-bold text-text">{topLabel}</b></span>
	<span class="absolute text-[12px] leading-tight whitespace-nowrap text-muted" style:left="4%" style:top="calc({c.zero}% + 12px)"><b class="text-[13px] font-bold text-text">{restLabel}</b></span>
</div>
