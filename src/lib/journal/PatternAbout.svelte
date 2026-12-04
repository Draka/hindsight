<script>
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { counterLine } from '#lib/phrase.js';
	import { counterEvidence } from '#lib/view/findings.js';

	// Rail blocks of a finding page: how it was measured, and the evidence against it (always shown). In the rail on a wide
	// screen; `inline` draws them inside the page under 960px, where the rail sits above the claim.
	let { pattern, journal, inline = false } = $props();
	/** @type {Record<string, any>} */
	const msg = m;
	const reveal = $derived(page.url.searchParams.get('names') === '1');
	const lines = $derived(counterEvidence(pattern, journal).map((c) => counterLine(c, reveal)));
	const hide = $derived(inline ? '' : 'max-[960px]:hidden');
</script>

<section class={hide} aria-labelledby="how-{inline ? 'in' : 'rail'}">
	<h2 id="how-{inline ? 'in' : 'rail'}" class="mb-2.5 text-small font-[750] tracking-[0.06em] text-muted uppercase [font-stretch:75%]">{m.how_title()}</h2>
	<p class="text-meta text-muted">{msg[`how_${pattern.id}`]()}</p>
	<p class="mt-2 text-meta text-muted">{m.how_outlier()}</p>
</section>
<section class={hide} aria-labelledby="against-{inline ? 'in' : 'rail'}">
	<h2 id="against-{inline ? 'in' : 'rail'}" class="mb-2.5 text-small font-[750] tracking-[0.06em] text-muted uppercase [font-stretch:75%]">{m.against_title()}</h2>
	<dl class="grid text-meta">
		{#each lines as l, i (i)}
			<div class="flex justify-between gap-2 border-b border-border py-1.5 {i === 0 ? 'border-t-2 border-t-rule' : ''}"><dt class="text-muted">{l.label}</dt><dd class="text-right font-[650] tabular-nums"><bdi>{l.value}</bdi></dd></div>
		{/each}
	</dl>
</section>
