<script>
	import { Check, Download, Link, Share2 } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { plain, say } from '#lib/phrase.js';
	import Button from '#lib/ui/Button.svelte';
	import Modal from '#lib/ui/Modal.svelte';
	import { headlineState } from '#lib/view/findings.js';

	// The key finding as an image for X. The image is rendered on the server (/wallet/<address>/card.png) from the same journal.
	// "Share on X" opens the tweet composer with the sentence and the link to the journal, whose page carries the card as og:image.
	let { journal, address, days, onclose } = $props();
	const h = $derived(headlineState(journal));
	const title = $derived(h.kind === 'pattern' ? plain(say(h.exhibit, journal).title) : '');
	const img = $derived(`/wallet/${address}/card.png?days=${days}&lang=${getLocale()}`);
	const link = $derived(`${page.url.origin}/wallet/${address}${days === 30 ? '?days=30' : ''}`);
	const tweet = $derived(`https://twitter.com/intent/tweet?text=${encodeURIComponent(m.share_tweet({ title }))}&url=${encodeURIComponent(link)}`);
	let copied = $state(false);
	let loaded = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(link);
		} catch {
			const t = document.createElement('textarea');
			t.value = link;
			document.body.append(t);
			t.select();
			document.execCommand('copy');
			t.remove();
		}
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}
</script>

<Modal title={m.share_title()} text={h.kind === 'pattern' ? m.share_text() : ''} {onclose}>
	{#if h.kind === 'pattern'}
		<div class="aspect-[1200/630] w-full overflow-hidden rounded-sm border border-border bg-tint">
			<img src={img} alt={m.share_image_alt({ title })} width="1200" height="630" class="size-full object-cover transition-opacity duration-300 {loaded ? 'opacity-100' : 'opacity-0'}" onload={() => (loaded = true)} />
		</div>
		{#if !loaded}<p class="mt-2 text-[12.5px] text-muted" role="status">{m.share_wait()}</p>{/if}
		<div class="mt-4 flex flex-wrap gap-2">
			<Button href={tweet} external><Share2 size={16} />{m.share_x()}</Button>
			<Button variant="quiet" onclick={copy}>{#if copied}<Check size={16} />{m.copied()}{:else}<Link size={16} />{m.share_copy()}{/if}</Button>
			<Button variant="quiet" href={img} download="hindsight-{address.slice(0, 6)}.png"><Download size={16} />{m.share_download()}</Button>
		</div>
	{:else}
		<p class="text-body text-muted">{m.share_none()}</p>
	{/if}
</Modal>
