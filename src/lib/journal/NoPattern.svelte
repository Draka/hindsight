<script>
	import { m } from '#lib/paraglide/messages.js';
	import { patternName, pl } from '#lib/phrase.js';
	import { missingPatterns } from '#lib/view/findings.js';
	import WeakSignals from './WeakSignals.svelte';

	// The headline when there is no strong pattern. Common, so it is designed: it says what was checked, how much evidence there
	// was, and lists the weak signals and the habits with too little evidence, each with its numbers.
	let { state, journal, address, days = 90 } = $props();
	const partial = $derived(journal.summary.positionsPartial + journal.summary.positionsUncertain);
	const missing = $derived(missingPatterns(journal));
	const title = $derived(state.reason === 'too_few_positions' ? m.nopat_title_too_few() : state.weak ? m.nopat_title_weak({ n: state.have }) : m.nopat_title_none());
	const text = $derived(state.reason === 'too_few_positions' ? m.nopat_text_too_few({ need: state.need, have: state.have }) : state.weak ? m.nopat_text_weak({ have: state.have }) : m.nopat_text_none({ have: state.have }));
</script>

<div class="max-w-[760px]">
	<h1 class="text-[30px] leading-[1.08] font-[780] tracking-[-0.022em] [text-wrap:balance] min-[961px]:text-finding">{title}</h1>
	<p class="mt-3.5 max-w-[64ch] text-[1rem] leading-normal text-muted min-[961px]:text-lede">{text}{#if state.reason === 'too_few_positions' && partial}{' '}{pl('nopat_text_too_few_partial', partial, { n: partial })}{/if}</p>
	<WeakSignals {journal} {address} {days} heading={false} />
	{#if missing.length && state.reason !== 'too_few_positions'}
		<div class="mt-5 border-t border-border pt-3 text-body text-muted">
			<p class="font-[650] text-text">{m.nopat_missing_title()}</p>
			<p class="mt-1">{m.nopat_missing_text()} {missing.map((id) => patternName(id).toLowerCase()).join(' · ')}.</p>
		</div>
	{/if}
</div>
