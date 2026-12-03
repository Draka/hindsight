<script>
	import { share } from '#lib/f.js';
	import { m } from '#lib/paraglide/messages.js';

	// Ratio meters (win rate). Not gain/loss coloured: a ratio is not money. rows: { id, label, rate, n, emphasised }[]
	let { rows } = $props();
</script>

<div class="grid gap-3.5 pt-1.5 pb-0.5">
	{#each rows as r (r.id)}
		<div class="grid grid-cols-[120px_minmax(0,1fr)_92px] items-center gap-3 text-[13.5px] max-sm:grid-cols-[92px_minmax(0,1fr)_74px] max-sm:gap-2" role="img" aria-label={m.meter_aria({ label: r.label, rate: share(r.rate), n: r.n })}>
			<span class="font-semibold {r.emphasised ? 'text-text' : 'text-muted'}">{r.label}</span>
			<span class="relative h-5 rounded-r-[4px] bg-tint"><span class="absolute inset-y-0 left-0 rounded-r-[4px] bg-data-ink [transform-origin:left] motion-safe:animate-[grow-x_400ms_var(--ease-out-expo)_both]" style:width="{(r.rate ?? 0) * 100}%"></span></span>
			<span class="text-right font-bold tabular-nums">{share(r.rate)}<small class="block text-[11.5px] font-normal text-muted">{m.meter_detail({ n: r.n })}</small></span>
		</div>
	{/each}
</div>
