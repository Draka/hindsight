<script>
	import { m } from '#lib/paraglide/messages.js';
	import AddressForm from './AddressForm.svelte';
	import Modal from './Modal.svelte';

	let { onclose } = $props();
</script>

<Modal title={m.wallet_modal_title()} text={m.wallet_modal_text()} {onclose}>
	<div class="rounded-md bg-sunken p-3"><AddressForm autofocus paper /></div>
</Modal>
