<script>
	import { m } from '#lib/paraglide/messages.js';

	// The table twin of a chart whose marks carry no printed value: the same numbers, reachable by keyboard, touch and screen
	// readers. Closed by default. rows: [label, value][]
	let { caption, head, rows } = $props();
</script>

<details class="mt-2 text-small text-muted">
	<summary class="cursor-pointer font-semibold text-accent">{m.show_numbers()}</summary>
	<div class="mt-1.5 max-h-64 overflow-y-auto">
		<table class="w-full border-collapse tabular-nums">
			<caption class="sr-only">{caption}</caption>
			<thead><tr><th scope="col" class="border-b border-rule py-1 text-left font-semibold">{head[0]}</th><th scope="col" class="border-b border-rule py-1 text-right font-semibold">{head[1]}</th></tr></thead>
			<tbody>
				{#each rows as r, i (i)}<tr><td class="border-b border-border py-1 text-text">{r[0]}</td><td class="border-b border-border py-1 text-right text-text">{r[1]}</td></tr>{/each}
			</tbody>
		</table>
	</div>
</details>
