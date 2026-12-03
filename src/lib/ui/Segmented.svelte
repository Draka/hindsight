<script>
	// A segmented control made of links (the URL owns the choice). `tone="house"` is for the plum band.
	let { label, items, tone = 'paper' } = $props();
</script>

<nav aria-label={label} class="inline-flex gap-0.5 rounded-[5px] p-0.5 {tone === 'house' ? 'bg-[color-mix(in_oklab,var(--color-on-house)_10%,transparent)]' : 'border border-border bg-sunken'}">
	{#each items as it (it.label)}
		{@const cur = it.current}
		<a
			href={it.href}
			aria-current={cur ? 'true' : undefined}
			data-sveltekit-replacestate
			data-sveltekit-reset="false"
			class="rounded-[3px] px-2 py-0.5 text-[12px] font-[650] no-underline {tone === 'house' ? (cur ? 'bg-on-house text-house' : 'text-on-house-muted hover:text-on-house') : cur ? 'bg-surface text-text shadow-[0_1px_2px_rgb(0_0_0/0.12)]' : 'text-muted hover:text-text'}"
		>{it.label}</a>
	{/each}
</nav>
