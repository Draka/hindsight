<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import ConnectModal from '#lib/connect/ConnectModal.svelte';
	import { startWallets } from '#lib/connect/wallets.svelte.js';
	import Masthead from '#lib/ui/Masthead.svelte';
	import WalletModal from '#lib/ui/WalletModal.svelte';
	import { closeModal } from '#lib/url.js';

	// The frame of every page: the plum band on top, the page below it (it scrolls inside, the window never does).
	// The two global modals live here so any page can open them from the URL (?modal=wallet, ?modal=connect).
	let { children } = $props();
	const modal = $derived(page.url.searchParams.get('modal'));
	const home = $derived(page.url.pathname === '/');
	const close = () => goto(closeModal(page.url), { replace: true, reset: false });

	onMount(startWallets);
</script>

<svelte:head>
	<meta name="description" content={m.meta_description()} />
	<meta property="og:site_name" content="Hindsight" />
	<meta name="theme-color" content="#2d1a40" />
</svelte:head>

<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">{m.skip_to_content()}</a>
<div class="grid h-dvh grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)]">
	<Masthead {home} />
	{@render children()}
</div>

{#if modal === 'wallet'}<WalletModal onclose={close} />{/if}
{#if modal === 'connect'}<ConnectModal onclose={close} />{/if}
