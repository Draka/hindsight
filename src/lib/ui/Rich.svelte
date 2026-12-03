<script>
	import { MARK } from '#lib/phrase.js';

	// Renders a sentence from phrase.js: counts in bold, a coloured figure. Text only, never HTML.
	let { text, tone = 'flat' } = $props();
	const re = new RegExp(`([${MARK.b0}${MARK.f0}])(.*?)[${MARK.b1}${MARK.f1}]`, 'g');
	const parts = $derived.by(() => {
		/** @type {{ t: string, k: 'b' | 'f' | null }[]} */
		const out = [];
		let last = 0;
		for (const mt of text.matchAll(re)) {
			if (mt.index > last) out.push({ t: text.slice(last, mt.index), k: null });
			out.push({ t: mt[2], k: mt[1] === MARK.b0 ? 'b' : 'f' });
			last = mt.index + mt[0].length;
		}
		if (last < text.length) out.push({ t: text.slice(last), k: null });
		return out;
	});
</script>

{#each parts as p, i (i)}{#if p.k === 'b'}<b class="font-[650] text-text">{p.t}</b>{:else if p.k === 'f'}<span class="whitespace-nowrap {tone === 'loss' ? 'text-loss' : tone === 'gain' ? 'text-gain' : ''}">{p.t}</span>{:else}{p.t}{/if}{/each}
