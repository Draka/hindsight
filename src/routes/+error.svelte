<script>
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { SAMPLE_WALLET } from '#lib/sample.js';
	import Button from '#lib/ui/Button.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import { walletPath } from '#lib/url.js';

	// 404 and failures: an invalid address says so in words and offers the way out.
	const invalid = $derived(page.error?.message === 'invalid_address');
	const pattern = $derived(page.error?.message === 'invalid_pattern');
</script>

<svelte:head><title>{m.app_name()}</title></svelte:head>

<main id="main" class="overflow-y-auto px-4 py-12 min-[961px]:px-12">
	<Empty title={invalid ? m.err_invalid_title() : pattern ? m.err_pattern_title() : m.err_notfound_title()} text={invalid ? m.err_invalid_text() : pattern ? m.err_pattern_text() : m.err_notfound_text()} role="alert">
		<Button href="/">{m.home()}</Button>
		<Button href={walletPath(SAMPLE_WALLET)} variant="quiet">{m.sheet_open()}</Button>
	</Empty>
</main>
