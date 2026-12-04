<script>
	import { initials } from '#lib/format.js';
	import { tokenName } from '#lib/phrase.js';

	// A token: a round mark with initials (no token images exist in the data) and its name as plain text, screened and cut by
	// displayName (the same helper as every other surface). Offensive names stay hidden until the reader asks (`reveal`).
	let { token, reveal = false, sub = '' } = $props();
	const nm = $derived(tokenName(token, reveal));
</script>

<div class="flex min-w-0 items-center gap-2.5">
	<span aria-hidden="true" class="grid size-6 flex-none place-items-center rounded-full border border-border bg-tint text-[11px] font-extrabold text-muted [font-stretch:70%]">{nm.hidden ? '·' : initials(nm.full)}</span>
	<div class="min-w-0">
		<b class="block truncate font-[650]" title={nm.hidden ? undefined : nm.full}><bdi>{nm.text}</bdi></b>
		{#if sub}<span class="block text-small whitespace-nowrap tabular-nums text-muted">{sub}</span>{/if}
	</div>
</div>
