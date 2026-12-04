<script>
	import { untrack } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import KeyData from '#lib/journal/KeyData.svelte';
	import PatternAbout from '#lib/journal/PatternAbout.svelte';
	import PositionDialog from '#lib/journal/PositionDialog.svelte';
	import ShareModal from '#lib/journal/ShareModal.svelte';
	import { closeModal, parseDays } from '#lib/url.js';
	import { load, store } from '#lib/view/journal.svelte.js';
	import { exhibits } from '#lib/view/findings.js';

	// Shared by the journal and the finding pages: loads the journal once (it streams in two stages), draws the key-data rail,
	// and owns the modals that need the journal (?modal=share, ?modal=position&position=<id>).
	let { data, children } = $props();
	const address = $derived(data.address);
	const days = $derived(parseDays(page.url.searchParams.get('days')));
	const patternId = $derived(page.params.id ?? null);
	const modal = $derived(page.url.searchParams.get('modal'));
	const journal = $derived(store.address === address ? store.journal : null);
	// While another window loads, the rail keeps the old figures dimmed, like the paper
	const stale = $derived(!!journal && store.status === 'loading' && journal.window.days !== days);
	const failed = $derived(store.address === address && store.status === 'error' && !journal);
	const pattern = $derived(journal && patternId ? journal.patterns.find((p) => p.id === patternId) : null);
	const position = $derived(journal && modal === 'position' ? journal.positions.find((p) => p.id === page.url.searchParams.get('position')) : null);
	/** @type {HTMLElement | undefined} */
	let scroller = $state();

	$effect(() => {
		const a = address;
		const d = days;
		untrack(() => load(a, d));
	});

	// The inner scroller does not reset by itself when the route (not just the query) changes
	afterNavigate(({ from, to }) => {
		if (scroller && from && to && from.url.pathname !== to.url.pathname && !to.url.hash) scroller.scrollTop = 0;
	});
	const close = () => goto(closeModal(page.url), { replace: true, reset: false });
</script>

<div class="relative grid min-h-0 grid-cols-[minmax(0,1fr)] overflow-y-auto min-[961px]:grid-cols-[300px_minmax(0,1fr)] min-[961px]:overflow-hidden">
	<aside aria-label={m.kd_label()} class="relative grid content-start gap-7 px-4 pt-4 pb-1 min-[961px]:overflow-y-auto min-[961px]:px-5 min-[961px]:pt-6 min-[961px]:pr-5 min-[961px]:pb-8 min-[961px]:pl-6 max-[960px]:gap-[18px]">
		<div class="grid content-start gap-7 max-[960px]:gap-[18px] {stale ? 'opacity-50 transition-opacity' : 'transition-opacity'}">
			<KeyData {address} {journal} {days} {failed} currentId={patternId} mode={patternId ? 'pattern' : 'journal'} onshare={journal && store.stage === 2 && exhibits(journal).length > 0 ? true : undefined} />
			{#if pattern && journal}<PatternAbout {pattern} {journal} />{/if}
		</div>
	</aside>
	<main id="main" bind:this={scroller} class="relative min-w-0 border-border bg-surface px-4 pt-5 pb-8 min-[961px]:overflow-y-auto min-[961px]:border-l min-[961px]:px-12 min-[961px]:pt-7 min-[961px]:pb-10">
		{@render children()}
	</main>
</div>

{#if journal && modal === 'share'}<ShareModal {journal} {address} {days} onclose={close} />{/if}
{#if position && journal}<PositionDialog {position} {journal} onclose={close} />{/if}
