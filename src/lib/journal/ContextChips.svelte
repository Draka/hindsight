<script>
	import { m } from '#lib/paraglide/messages.js';
	import { pct, usd } from '#lib/f.js';
	import { ageText } from '#lib/phrase.js';
	import Chip from '#lib/ui/Chip.svelte';
	import { ageParts, chips } from '#lib/view/positions.js';

	// Risk at the buy, as chips: pool age at the first buy, liquidity NOW (labelled as now), the buy's share of that hour's volume.
	// Unknown or lower-bound ages say so instead of guessing.
	let { position, now } = $props();
	const list = $derived(chips(position));
</script>

<span class="flex flex-wrap gap-1">
	{#each list as c (c.kind)}
		{#if c.kind === 'pool_age'}
			{@const parts = ageParts(c.value, now)}
			{#if parts.kind === 'unknown'}
				<Chip title={c.value?.reason ?? undefined}>{m.chip_pool_unknown()}</Chip>
			{:else if parts.lowerBound}
				<Chip risk={c.risk}>{m.chip_pool_lower({ age: ageText(parts) ?? '' })}</Chip>
			{:else}
				<Chip risk={c.risk}>{m.chip_pool({ age: ageText(parts) ?? '' })}</Chip>
			{/if}
		{:else if c.kind === 'liquidity'}
			<Chip risk={c.risk}>{m.chip_liq({ usd: usd(c.value, { compact: true }) })}</Chip>
		{:else}
			<Chip risk={c.risk}>{m.chip_vol({ share: pct(c.value) })}</Chip>
		{/if}
	{/each}
</span>
