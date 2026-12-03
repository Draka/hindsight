<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import Button from '#lib/ui/Button.svelte';
	import Modal from '#lib/ui/Modal.svelte';
	import { openModal, walletPath } from '#lib/url.js';
	import { connect, connection } from './wallets.svelte.js';

	// Lists the Solana wallets installed in this browser; picking one reads its address and opens its journal.
	let { onclose } = $props();
	/** @type {string | null} */
	let trying = $state(null);

	/** @param {import('@wallet-standard/base').Wallet} wallet */
	async function pick(wallet) {
		trying = wallet.name;
		const address = await connect(wallet);
		trying = null;
		if (address) goto(walletPath(address));
	}
</script>

<Modal title={m.connect_title()} text={m.connect_text()} {onclose}>
	{#if connection.wallets.length}
		<ul class="grid gap-2">
			{#each connection.wallets as wallet (wallet.name)}
				<li>
					<button type="button" onclick={() => pick(wallet)} disabled={trying !== null} class="flex w-full items-center gap-3 rounded-md border border-border px-4 py-3 text-left font-[650] hover:bg-tint disabled:opacity-60">
						<img src={wallet.icon} alt="" class="size-7 rounded-sm" />
						{trying === wallet.name ? m.connect_connecting({ wallet: wallet.name }) : wallet.name}
					</button>
				</li>
			{/each}
		</ul>
		{#if connection.status === 'error'}<p role="alert" class="mt-3 text-body">{m.connect_error()}</p>{/if}
	{:else}
		<p class="font-[650]">{m.connect_none_title()}</p>
		<p class="text-body text-muted">{m.connect_none_text()}</p>
		<div class="mt-3 flex flex-wrap gap-2">
			<Button href="https://phantom.com" variant="quiet" size="sm" external>Phantom</Button>
			<Button href="https://solflare.com" variant="quiet" size="sm" external>Solflare</Button>
			<Button href={openModal(page.url, 'wallet')} size="sm" data-sveltekit-replacestate>{m.connect_paste()}</Button>
		</div>
	{/if}
</Modal>
