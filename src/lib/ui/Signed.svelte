<script>
	import { usd, pct } from '#lib/f.js';

	// A signed money or percent value. Colour repeats the sign (never the judgement); the glyph repeats it as shape:
	// filled square = gain, hollow square = loss. Zero is plain ink with no sign. A position's `outcome` wins over the sign:
	// a "flat" position (−$0.01 on $80) keeps its sign but is not coloured or marked as a loss, as the rail counts it.
	let { value, kind = 'usd', glyph = false, cents = false, outcome = undefined } = $props();
	const text = $derived(kind === 'pct' ? pct(value, { signed: true }) : usd(value, { signed: true, cents }));
	const tone = $derived(outcome === 'flat' ? 'flat' : text.startsWith('+') ? 'gain' : text.startsWith('−') ? 'loss' : 'flat');
</script>

<span class="whitespace-nowrap {tone === 'gain' ? 'text-gain' : tone === 'loss' ? 'text-loss' : ''}">
	{#if glyph && tone !== 'flat'}<span aria-hidden="true" class="mr-1.5 inline-block size-[9px] rounded-[1.5px] align-[0.05em] {tone === 'gain' ? 'bg-gain' : 'border-[1.75px] border-loss'}"></span>{/if}{text}
</span>
