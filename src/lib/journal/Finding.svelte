<script>
	import { ArrowRight, Share2 } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { patternPath, withParams } from '#lib/url.js';
	import { say, seeLabel } from '#lib/phrase.js';
	import Button from '#lib/ui/Button.svelte';
	import Rich from '#lib/ui/Rich.svelte';

	// The key finding as a sentence, never a hero number with a label under it. The one authored moment: it fades up when
	// stage 2 lands (the money figure is part of the sentence, in its sign colour).
	let { exhibit, journal, address } = $props();
	const s = $derived(say(exhibit, journal));
</script>

<div class="max-w-[760px] motion-safe:animate-[rise_300ms_var(--ease-out-expo)_both]">
	<h1 class="text-[30px] leading-[1.08] font-[780] tracking-[-0.022em] [text-wrap:balance] min-[961px]:text-finding"><Rich text={s.title} tone={s.tone} /></h1>
	<p class="mt-3.5 max-w-[64ch] text-[16px] leading-normal text-muted min-[961px]:text-lede"><Rich text={s.lede} /></p>
	{#if s.basisNote}<p class="mt-2 max-w-[64ch] text-[13px] text-muted">{s.basisNote}</p>{/if}
	<div class="mt-5 flex flex-wrap gap-2.5 max-[960px]:[&>*]:flex-1">
		<Button href={patternPath(address, exhibit.id)}>{seeLabel(exhibit.unit, exhibit.pattern.n)}<ArrowRight size={16} /></Button>
		<Button href={withParams(page.url, { modal: 'share' })} variant="quiet" data-sveltekit-replacestate data-sveltekit-reset="false"><Share2 size={16} />{m.share()}</Button>
	</div>
</div>
