<script>
	import { usd, pct } from '#lib/f.js';

	// A signed money or percent value. Colour repeats the sign (never the judgement); the glyph repeats it as shape:
	// filled square = gain, hollow square = loss. Zero is plain ink with no sign.
	let { value, kind = 'usd', glyph = false, cents = false } = $props();
	const text = $derived(kind === 'pct' ? pct(value, { signed: true }) : usd(value, { signed: true, cents }));
	const tone = $derived(text.startsWith('+') ? 'gain' : text.startsWith('−') ? 'loss' : 'flat');
</script>

<span class="whitespace-nowrap {tone === 'gain' ? 'text-gain' : tone === 'loss' ? 'text-loss' : ''}">
	{#if glyph && tone !== 'flat'}<span aria-hidden="true" class="mr-1.5 inline-block size-[9px] rounded-[1.5px] align-[0.05em] {tone === 'gain' ? 'bg-gain' : 'border-[1.75px] border-loss'}"></span>{/if}{text}
</span>
