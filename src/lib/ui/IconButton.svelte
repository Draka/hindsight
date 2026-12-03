<script>
	// A button the size of its icon; the label shows on hover and is read by screen readers
	let { label, onclick = undefined, href = undefined, children, class: cls = '', external = false } = $props();
	const base = 'inline-grid size-[34px] place-items-center rounded-md hover:bg-[color-mix(in_oklab,currentColor_12%,transparent)] ' ;
</script>

{#if href}
	<a {href} title={label} aria-label={label} class={base + cls} target={external ? '_blank' : undefined} rel={external ? 'noopener' : undefined}>{@render children()}</a>
{:else}
	<button type="button" title={label} aria-label={label} {onclick} class={base + cls}>{@render children()}</button>
{/if}
