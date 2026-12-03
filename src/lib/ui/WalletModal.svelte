<script>
	import { m } from '#lib/paraglide/messages.js';
	import AddressForm from './AddressForm.svelte';
	import Modal from './Modal.svelte';

	let { onclose } = $props();
</script>

<Modal title={m.wallet_modal_title()} text={m.wallet_modal_text()} {onclose}>
	<div class="in-modal rounded-md bg-house p-3 text-on-house"><AddressForm autofocus /></div>
</Modal>
