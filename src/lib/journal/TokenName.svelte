<script>
	import { clip, initials } from '#lib/format.js';
	import { m } from '#lib/paraglide/messages.js';
	import { shortAddress } from '#lib/format.js';

	// A token: a round mark with initials (no token images exist in the data) and its symbol as plain text, cut at 14 characters.
	// Names flagged as offensive stay hidden until the reader asks.
	let { symbol, mint, hidden = false, sub = '' } = $props();
	const shown = $derived(hidden ? m.names_hidden() : clip(symbol) || shortAddress(mint));
</script>

<div class="flex min-w-0 items-center gap-2.5">
	<span aria-hidden="true" class="grid size-6 flex-none place-items-center rounded-full border border-border bg-tint text-[11px] font-extrabold text-muted [font-stretch:70%]">{hidden ? '·' : initials(symbol)}</span>
	<div class="min-w-0">
		<b class="block truncate font-[650]" title={hidden ? undefined : (symbol ?? mint)}>{shown}</b>
		{#if sub}<span class="block text-[12px] whitespace-nowrap tabular-nums text-muted">{sub}</span>{/if}
	</div>
</div>
