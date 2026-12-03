<script>
	import { m } from '#lib/paraglide/messages.js';

	// Credits on every data page: CoinGecko for the data, Solscan for transactions, and the read-only promise.
	let { sample = false } = $props();
	const parts = $derived(m.attribution({ coingecko: '\u0001', solscan: '\u0002' }).split(/([\u0001\u0002])/));
</script>

<footer class="mt-12 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border pt-3.5 text-small text-muted">
	<span>
		{#each parts as p, i (i)}{#if p === '\u0001'}<a class="font-[650] text-text" href="https://www.coingecko.com/en/api" target="_blank" rel="noopener">CoinGecko</a>{:else if p === '\u0002'}<a class="font-[650] text-text" href="https://solscan.io" target="_blank" rel="noopener">Solscan</a>{:else}{p}{/if}{/each}
	</span>
	<span>{sample ? m.attribution_sample() : m.attribution_readonly()}</span>
</footer>
