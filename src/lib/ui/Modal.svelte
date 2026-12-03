<script>
	import { X } from '@lucide/svelte';
	import { m } from '#lib/paraglide/messages.js';

	// A real modal (<dialog>): traps focus, Esc and a click on the backdrop close it. The caller decides when it exists
	// (from the URL: ?modal=…). Removing it from the page fires `close` in Chrome: that one is ignored.
	let { title, text = '', onclose, children } = $props();
	/** @type {HTMLDialogElement} */
	let dialog;
	let alive = true;
	$effect(() => {
		dialog.showModal();
		return () => (alive = false);
	});
</script>

<dialog
	bind:this={dialog}
	onclose={() => alive && onclose()}
	onclick={(e) => e.target === dialog && dialog.close()}
	aria-labelledby="modal-title"
	class="mx-auto mt-auto mb-0 w-full max-w-none rounded-t-lg border border-border bg-surface p-0 text-text shadow-pop backdrop:bg-black/50 sm:m-auto sm:w-[min(34rem,calc(100vw-2rem))] sm:rounded-md"
>
	<header class="flex items-start gap-4 px-5 pt-4 pb-2">
		<div class="flex-1">
			<h2 id="modal-title" class="text-exhibit font-bold">{title}</h2>
			{#if text}<p class="mt-1 text-body text-muted">{text}</p>{/if}
		</div>
		<button type="button" title={m.close()} aria-label={m.close()} onclick={() => dialog.close()} class="grid size-8 place-items-center rounded-md text-muted hover:bg-tint hover:text-text"><X size={18} /></button>
	</header>
	<div class="max-h-[70dvh] overflow-y-auto px-5 pt-2 pb-5">{@render children()}</div>
</dialog>
