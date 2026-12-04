<script>
	import { ArrowRight, Search, TriangleExclamationPoint } from '@lucide/svelte';
	import { goto } from '$app/navigation';
	import { isSolanaAddress } from '#lib/address.js';
	import { m } from '#lib/paraglide/messages.js';
	import { SAMPLE_WALLET } from '#lib/sample.js';
	import { walletPath } from '#lib/url.js';
	import Button from './Button.svelte';

	// Paste an address. Validation is inline under the field; the way out is the sample journal. `initial` prefills the field
	// (the error page puts the bad address back, with its error shown); `paper` is for a field on paper, not on the plum band.
	let { autofocus = false, initial = '', paper = false } = $props();
	// svelte-ignore state_referenced_locally
	let value = $state(initial);
	// svelte-ignore state_referenced_locally
	let invalid = $state(!!initial);

	/** @param {SubmitEvent} e */
	function submit(e) {
		e.preventDefault();
		const a = value.trim();
		if (isSolanaAddress(a)) goto(walletPath(a));
		else invalid = true;
	}
</script>

<form onsubmit={submit} novalidate>
	<div class="flex gap-0 rounded-[7px] bg-surface p-1.5 max-sm:flex-col max-sm:gap-1.5 {paper ? 'border border-border' : 'shadow-[0_10px_30px_-10px_rgb(0_0_0/0.5)]'}">
		<label class="flex min-w-0 flex-1 items-center gap-2.5 px-3 text-muted">
			<Search size={16} aria-hidden="true" />
			<!-- svelte-ignore a11y_autofocus -->
			<input
				bind:value
				oninput={() => (invalid = false)}
				name="address"
				{autofocus}
				placeholder={m.home_placeholder()}
				aria-label={m.home_input_label()}
				aria-invalid={invalid}
				aria-describedby={invalid ? 'address-error' : undefined}
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
				class="h-11 min-w-0 flex-1 border-0 bg-transparent font-mono text-base text-text outline-0 placeholder:font-sans placeholder:text-muted focus-visible:outline-0"
			/>
		</label>
		<Button type="submit" class="!h-11 !px-5 !text-body">{m.home_build()}<ArrowRight size={16} /></Button>
	</div>
	{#if invalid}
		<p id="address-error" role="alert" class="mt-3 flex max-w-[680px] items-start gap-2 text-body {paper ? 'text-text' : 'text-on-house-muted'}">
			<TriangleExclamationPoint size={16} class="mt-0.5 shrink-0" aria-hidden="true" />
			<span>{m.address_invalid()} <a class="font-[650] underline" href={walletPath(SAMPLE_WALLET)}>{m.home_sample()}</a></span>
		</p>
	{/if}
</form>
