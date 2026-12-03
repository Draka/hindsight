<script>
	import { TriangleExclamationPoint } from '@lucide/svelte';
	import { m } from '#lib/paraglide/messages.js';

	// Context chip. A risk chip carries an icon and the word "Risk" for screen readers, never colour alone.
	let { risk = false, title = undefined, children } = $props();
</script>

<span {title} class="inline-flex h-[22px] items-center gap-1 rounded-sm border px-[7px] text-small font-[550] whitespace-nowrap [font-stretch:88%] {risk ? 'border-risk/30 bg-risk-soft text-risk' : 'border-border text-muted'}">
	{#if risk}<TriangleExclamationPoint size={12} aria-hidden="true" /><span class="sr-only">{m.chip_risk()}: </span>{/if}{@render children()}
</span>
