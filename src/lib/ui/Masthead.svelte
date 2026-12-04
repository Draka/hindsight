<script>
	import { Search } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import ConnectButton from '#lib/connect/ConnectButton.svelte';
	import { openModal } from '#lib/url.js';
	import Button from './Button.svelte';
	import IconButton from './IconButton.svelte';
	import LanguageSwitch from './LanguageSwitch.svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	// The one band of house colour. Wordmark, language, theme, wallet. On the journal it also offers "Check another wallet".
	let { home = false } = $props();
</script>

<header class="flex h-[52px] items-center gap-1 bg-house px-2 pl-4 text-on-house min-[961px]:h-14 min-[961px]:gap-4 min-[961px]:px-5">
	<a href="/" class="flex items-baseline gap-2.5 no-underline">
		<b class="text-[21px] font-extrabold tracking-[-0.01em] uppercase [font-stretch:72%]">{m.app_name()}</b>
		<span class="text-meta text-on-house-muted [font-stretch:85%] max-[960px]:hidden">{home ? m.masthead_home() : m.masthead_app()}</span>
	</a>
	<span class="flex-1"></span>
	{#if !home}
		<Button href={openModal(page.url, 'wallet')} variant="house" size="sm" class="!bg-transparent !text-on-house-muted hover:!text-on-house max-[960px]:hidden" data-sveltekit-replacestate><Search size={16} />{m.check_another()}</Button>
		<span class="min-[961px]:hidden"><IconButton href={openModal(page.url, 'wallet')} label={m.check_another()} class="text-on-house"><Search size={18} /></IconButton></span>
	{/if}
	<LanguageSwitch />
	<ThemeToggle />
	{#if !home}<ConnectButton />{/if}
</header>
