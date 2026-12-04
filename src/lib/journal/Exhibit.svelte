<script>
	import { m } from '#lib/paraglide/messages.js';
	import Rich from '#lib/ui/Rich.svelte';

	// The signature component: 2px ink rule, run-in number, the claim as the title, the figure, a source line with the evidence link.
	// A hidden colon after the run-in keeps the heading readable aloud ("Exhibit 1: 3 positions…", not "Exhibit 13 positions…").
	// `label` replaces the number (a weak signal has none).
	let { id = undefined, number, part = '', label = '', claim, tone = 'flat', sub = '', source, evidenceHref = undefined, evidenceText = '', download = undefined, level = 2, children } = $props();
</script>

<article {id} class="min-w-0 scroll-mt-4 border-t-2 border-rule pt-2.5">
	<svelte:element this={`h${level}`} class="text-exhibit font-bold text-text [text-wrap:balance]">
		<span class="mr-2.5 align-[0.12em] text-[0.68em] font-[750] tracking-[0.06em] whitespace-nowrap text-muted uppercase [font-stretch:75%]">{label || m.exhibit_sub({ n: number, part })}</span><span class="sr-only">: </span><Rich text={claim} {tone} />
	</svelte:element>
	{#if sub}<p class="mt-1 text-meta text-muted">{sub}</p>{/if}
	<div class="mt-3.5">{@render children()}</div>
	<div class="mt-3 flex flex-wrap items-baseline justify-between gap-x-3.5 gap-y-1 border-t border-border pt-2 text-small text-muted">
		<span>{source}</span>
		{#if evidenceHref}<a href={evidenceHref} {download} class="text-meta font-semibold text-accent underline decoration-[color-mix(in_oklab,var(--color-accent)_45%,transparent)] hover:decoration-current">{evidenceText}</a>{/if}
	</div>
</article>
