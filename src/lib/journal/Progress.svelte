<script>
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';

	// Honest progress in words. The server streams two steps (trades, then pools and prices), so that is all we claim.
	let { stage, startedAt } = $props();
	let now = $state(Date.now());
	onMount(() => {
		const t = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(t);
	});
	// startedAt is 0 until the request starts in the browser; show nothing until then
	const s = $derived(startedAt ? Math.max(0, Math.round((now - startedAt) / 1000)) : 0);
</script>

<div role="status" aria-live="polite" aria-busy="true" class="max-w-[640px] border-t-2 border-rule pt-3">
	<h2 class="text-section font-bold">{stage >= 1 ? m.progress_title_1() : m.progress_title_0()}</h2>
	<p class="mt-2 text-lede text-muted">{stage >= 1 ? m.progress_text_1() : m.progress_text_0()}</p>
	<div class="mt-4 h-1 overflow-hidden rounded-sm bg-tint" aria-hidden="true">
		<div class="h-full rounded-sm bg-data-ink transition-[width] duration-700 ease-[var(--ease-out-expo)]" style:width={stage >= 1 ? '66%' : '25%'}></div>
	</div>
	<p class="mt-2 text-small text-muted tabular-nums">{m.progress_elapsed({ s })}{#if s > 25}{' · '}{m.progress_slow()}{/if}</p>
</div>
