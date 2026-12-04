<script>
	import { m } from '#lib/paraglide/messages.js';
	import { patternName, weakCounts } from '#lib/phrase.js';
	import { patternPath } from '#lib/url.js';
	import { weakSignals } from '#lib/view/findings.js';

	// Patterns below the bar for a finding, listed quietly with the raw counts behind them, never as habits or exhibits.
	let { journal, address, days = 90, heading = true } = $props();
	const list = $derived(weakSignals(journal));
	const q = $derived(days === 30 ? '?days=30' : '');
</script>

{#if list.length}
	<section class="mt-8 max-w-[72ch] border-t border-border pt-3 text-meta text-muted" aria-labelledby={heading ? 'weak-title' : undefined}>
		{#if heading}
			<h2 id="weak-title" class="font-[650] text-text">{m.weak_title()}</h2>
			<p class="mt-0.5">{m.weak_text()}</p>
		{/if}
		<ul class="mt-2 grid gap-2">
			{#each list as p (p.id)}
				<li class="grid gap-0.5">
					<span class="flex flex-wrap items-baseline gap-x-2"><span class="rounded-sm bg-tint px-1.5 text-small">{m.weak_label()}</span><a class="font-semibold text-accent underline" href="{patternPath(address, p.id)}{q}">{patternName(p.id)}</a></span>
					<span class="tabular-nums">{weakCounts(p).replace(/^\p{Ll}/u, (c) => c.toUpperCase())}</span>
				</li>
			{/each}
		</ul>
	</section>
{/if}
