<script>
	// A calm state with a title, a sentence and actions: used for empty wallets, errors and "no pattern"
	let { title, text = '', tone = 'ink', children = undefined, role = undefined } = $props();
</script>

<div {role} class="max-w-[640px] border-t-2 border-rule pt-3">
	<h2 class="text-section font-bold {tone === 'risk' ? 'text-risk' : ''}">{title}</h2>
	{#if text}<p class="mt-2 text-lede text-muted">{text}</p>{/if}
	{#if children}<div class="mt-5 flex flex-wrap gap-2.5">{@render children()}</div>{/if}
</div>
