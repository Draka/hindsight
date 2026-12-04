<script>
	import { columns } from '#lib/view/charts.js';
	import { m } from '#lib/paraglide/messages.js';
	import { usd } from '#lib/f.js';

	// Every position as a column, best to worst: gains above the $0 line, losses below. The top k get the bracket label, the
	// rest the other label, so both sides of the money carry their figure. `fig` is a columns figure from figure.js.
	let { fig } = $props();
	const c = $derived(columns(fig.results.map((/** @type {{ v: number }} */ r) => r.v)));
</script>

<div class="relative h-[190px]" role="img" aria-label={fig.aria}>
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
	<span aria-hidden="true" class="absolute right-0 -translate-y-full pb-0.5 text-[11.5px] text-muted" style:top="{c.zero}%">{m.card_zero()}</span>
	<span class="absolute text-small leading-tight whitespace-nowrap text-muted" style:left="min(calc({fig.topK} * (100% / {c.cols.length}) + 10px), 40%)" style:top="2px"><b class="text-meta font-bold text-text">{fig.topLabel}</b></span>
	<span class="absolute text-small leading-tight whitespace-nowrap text-muted" style:left="4%" style:top="calc({c.zero}% + 12px)"><b class="text-meta font-bold text-text">{fig.restLabel}</b></span>
</div>
{#if c.hidden}<p class="mt-1 text-small text-muted">{m.conc_hidden({ a: c.cols.length / 2, b: c.cols.length / 2, n: fig.results.length })}</p>{/if}
