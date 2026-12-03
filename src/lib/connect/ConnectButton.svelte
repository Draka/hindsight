<script>
	import { LogOut, Wallet } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { shortAddress } from '#lib/format.js';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { openModal, walletPath } from '#lib/url.js';
	import { connection, disconnect } from './wallets.svelte.js';

	// Connected: the short address (opens its journal) and a disconnect button. Otherwise "Connect wallet".
</script>

{#if connection.address}
	<Button href={walletPath(connection.address)} variant="house" size="sm" title={m.your_wallet()}>
		{#if connection.wallet?.icon}<img src={connection.wallet.icon} alt="" class="size-4" />{/if}
		<span class="font-mono text-[12.5px]">{shortAddress(connection.address)}</span>
	</Button>
	<IconButton label={m.disconnect()} onclick={disconnect} class="text-on-house-muted hover:text-on-house"><LogOut size={16} /></IconButton>
{:else}
	<Button href={openModal(page.url, 'connect')} variant="house" size="sm">
		<Wallet size={16} />
		<span class="max-sm:sr-only">{m.connect_button()}</span>
	</Button>
{/if}
