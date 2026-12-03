<script>
	// Primary (violet, pressable), quiet (paper + hairline) and house (white on the plum band). Links and buttons look the same.
	let { href = undefined, variant = 'primary', size = 'md', onclick = undefined, disabled = false, external = false, type = /** @type {'button' | 'submit' | 'reset'} */ ('button'), class: cls = '', children, ...rest } = $props();
	const styles = {
		primary: 'bg-accent text-on-accent hover:bg-[color-mix(in_oklab,var(--color-accent)_86%,var(--color-text))]',
		quiet: 'border border-border bg-surface text-text hover:border-muted',
		house: 'bg-on-house text-house hover:bg-[color-mix(in_oklab,var(--color-on-house)_88%,transparent)]',
		ghost: 'border border-[color-mix(in_oklab,var(--color-on-house)_30%,transparent)] text-on-house hover:bg-[color-mix(in_oklab,var(--color-on-house)_10%,transparent)]'
	};
	const klass = $derived(`inline-flex items-center justify-center gap-2 rounded-md font-[650] whitespace-nowrap no-underline transition-colors duration-150 ease-[var(--ease-out-expo)] disabled:opacity-40 ${size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-[38px] px-4 text-[14px]'} ${styles[/** @type {keyof typeof styles} */ (variant)]} ${cls}`);
</script>

{#if href}
	<a {href} class={klass} target={external ? '_blank' : undefined} rel={external ? 'noopener' : undefined} {...rest}>{@render children()}</a>
{:else}
	<button {type} {onclick} {disabled} class={klass} {...rest}>{@render children()}</button>
{/if}
