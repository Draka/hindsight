<script>
	import { m } from '#lib/paraglide/messages.js';
	import { counterLine } from '#lib/phrase.js';
	import { counterEvidence } from '#lib/view/findings.js';

	// Rail blocks of a finding page: how it was measured, and the evidence against it (always shown).
	let { pattern, journal } = $props();
	/** @type {Record<string, any>} */
	const msg = m;
	const lines = $derived(counterEvidence(pattern, journal).map(counterLine));
</script>

<div class="max-[960px]:hidden">
	<h2 class="mb-2.5 text-small font-[750] tracking-[0.06em] text-muted uppercase [font-stretch:75%]">{m.how_title()}</h2>
	<p class="text-[13.5px] text-muted">{msg[`how_${pattern.id}`]()}</p>
	<p class="mt-2 text-[13.5px] text-muted">{m.how_outlier()}</p>
</div>
<div class="max-[960px]:hidden">
	<h2 class="mb-2.5 text-small font-[750] tracking-[0.06em] text-muted uppercase [font-stretch:75%]">{m.against_title()}</h2>
	<dl class="grid text-[13px]">
		{#each lines as l, i (i)}
			<div class="flex justify-between gap-2 border-b border-border py-1.5 {i === 0 ? 'border-t-2 border-t-rule' : ''}"><dt class="text-muted">{l.label}</dt><dd class="text-right font-[650] tabular-nums">{l.value}</dd></div>
		{/each}
	</dl>
</div>
