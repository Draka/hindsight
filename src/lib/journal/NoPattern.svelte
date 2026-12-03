<script>
	import { m } from '#lib/paraglide/messages.js';
	import { patternPath } from '#lib/url.js';
	import { evidenceLabel } from '#lib/phrase.js';
	import { missingPatterns } from '#lib/view/findings.js';

	// The headline when there is no strong pattern. Common, so it is designed: it says what was checked, how much evidence there
	// was, and lists the weaker signals and the habits with too little evidence, each with its numbers.
	let { state, journal, address } = $props();
	const partial = $derived(journal.summary.positionsPartial + journal.summary.positionsUncertain);
	const missing = $derived(missingPatterns(journal));
	/** @type {Record<string, any>} */
	const msg = m;
	const title = $derived(state.reason === 'too_few_positions' ? m.nopat_title_too_few() : state.weak ? m.nopat_title_weak({ n: state.have }) : m.nopat_title_none());
	const text = $derived(state.reason === 'too_few_positions' ? m.nopat_text_too_few({ need: state.need, have: state.have }) : state.weak ? m.nopat_text_weak({ have: state.have }) : m.nopat_text_none({ have: state.have }));
</script>

<div class="max-w-[760px]">
	<h1 class="text-[30px] leading-[1.08] font-[780] tracking-[-0.022em] [text-wrap:balance] min-[961px]:text-finding">{title}</h1>
	<p class="mt-3.5 max-w-[64ch] text-[16px] leading-normal text-muted min-[961px]:text-lede">{text}{#if state.reason === 'too_few_positions' && partial}{' '}{m.nopat_text_too_few_partial({ partial })}{/if}</p>
	{#if state.weak}
		<ul class="mt-5 grid gap-1.5 border-t border-border pt-3 text-body">
			{#each journal.patterns as p (p.id)}
				<li class="flex flex-wrap items-baseline gap-x-2"><span class="rounded-sm bg-tint px-1.5 text-small text-muted">{m.weak_label()}</span><a class="font-semibold text-accent underline" href={patternPath(address, p.id)}>{msg[`pattern_${p.id}`]()}</a><span class="text-muted tabular-nums">{evidenceLabel(p.id === 'sells_early' ? 'sells' : p.id === 'streak' ? 'pairs' : 'positions', p.n)}</span></li>
			{/each}
		</ul>
	{/if}
	{#if missing.length && state.reason !== 'too_few_positions'}
		<div class="mt-5 border-t border-border pt-3 text-body text-muted">
			<p class="font-[650] text-text">{m.nopat_missing_title()}</p>
			<p class="mt-1">{m.nopat_missing_text()} {missing.map((id) => msg[`pattern_${id}`]().toLowerCase()).join(' · ')}.</p>
		</div>
	{/if}
</div>
