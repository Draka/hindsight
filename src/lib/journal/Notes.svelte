<script>
	import { m } from '#lib/paraglide/messages.js';
	import { dateRange } from '#lib/f.js';
	import { noteText, pl } from '#lib/phrase.js';

	// What the data can and cannot say, from the engine's notes. Warnings first.
	let { notes } = $props();
	const sorted = $derived([...notes].sort((a, b) => (a.severity === 'warn' ? 0 : 1) - (b.severity === 'warn' ? 0 : 1)));
</script>

<details class="mt-8 border-t border-border pt-3">
	<summary class="cursor-pointer text-table font-[650]">{m.notes_title()} <span class="font-normal text-muted">· {m.notes_sub()}</span></summary>
	<ul class="mt-2 grid max-w-[72ch] gap-2 text-meta text-muted">
		{#each sorted as n (n.code + (n.params?.from ?? ''))}
			<li><span class={n.severity === 'warn' ? 'font-[650] text-risk' : ''}>{noteText(n, dateRange)}</span>{#if n.n}{' '}<span class="tabular-nums">({pl('note_count', n.n, { n: n.n })})</span>{/if}</li>
		{/each}
	</ul>
</details>
