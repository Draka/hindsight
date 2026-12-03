<script>
	import { beeswarm, STRIP_MAX, stripTicks, stripX } from '#lib/view/charts.js';
	import { m } from '#lib/paraglide/messages.js';
	import { pct } from '#lib/f.js';

	// Beeswarm of the price change after each sell, on one fixed axis. Filled blue dot = rose, hollow vermilion = fell;
	// diamonds at the edge = beyond the axis (value in the title). `big` is the drill-down size.
	let { values, median, aria, big = false } = $props();
	const dot = $derived(big ? 14 : 9);
	let width = $state(480);
	const s = $derived(beeswarm(values, width, dot));
	const rowsUp = $derived(Math.max(1, -s.minRow));
	const rowsDown = $derived(Math.max(1, s.maxRow));
	const height = $derived((rowsUp + rowsDown + 1) * (dot + 1) + 8);
	const centre = $derived((rowsUp + 0.5) * (dot + 1) + 4);
	const medianLeft = $derived(stripX(median));
</script>

<div class="pt-[22px]" role="img" aria-label={aria}>
	<div bind:clientWidth={width} class="relative border-b border-axis" style:height="{height}px">
		<span aria-hidden="true" class="absolute -top-1 bottom-0 w-px bg-text" style:left="{s.zero}%"></span>
		<span aria-hidden="true" class="absolute -top-[22px] bottom-0 w-0 border-l-[1.5px] border-data-ink" style:left="{medianLeft}%">
			<i class="absolute top-0 not-italic whitespace-nowrap text-[12px] font-bold tabular-nums {medianLeft > 70 ? 'right-1.5' : 'left-1.5'}">{m.se_median({ pct: pct(median, { signed: true }) })}</i>
		</span>
		<span aria-hidden="true" class="absolute -top-1 bottom-0 w-px bg-grid" style:left="100%"></span>
		{#each [['low', 0, s.overflow.low], ['high', 100, s.overflow.high]] as [side, x, n] (side)}
			{#if n}
				<span
					class="absolute rotate-45 rounded-[2px] shadow-[0_0_0_1.5px_var(--color-surface)] {side === 'high' ? 'bg-gain' : 'border-2 border-loss bg-surface'}"
					style:left="{x}%"
					style:top="{centre}px"
					style:width="{dot}px"
					style:height="{dot}px"
					style:translate="-50% -50%"
					title={m.se_over_label({ pct: pct(side === 'high' ? 1.5 : -0.75, { signed: true }), n })}
				></span>
				<span class="absolute -top-[22px] text-[12px] whitespace-nowrap text-muted tabular-nums {side === 'high' ? 'right-0' : 'left-0'}" style:display={medianLeft < 30 && side === 'low' ? 'none' : undefined}>{m.se_over_label({ pct: pct(side === 'high' ? 1.5 : -0.75, { signed: true }), n })}</span>
			{/if}
		{/each}
		{#each s.dots as d (d.i)}
			<span
				title={pct(d.v, { signed: true })}
				class="absolute rounded-full shadow-[0_0_0_1.5px_var(--color-surface)] motion-safe:animate-[fade-in_250ms_ease-out_both] {d.v >= 0 ? 'bg-gain' : 'border-2 border-loss bg-surface'}"
				style:left="{d.x}%"
				style:top="{centre + d.row * (dot + 1)}px"
				style:width="{dot}px"
				style:height="{dot}px"
				style:translate="-50% -50%"
			></span>
		{/each}
	</div>
	<div class="relative mt-1 h-[18px] text-[11.5px] tabular-nums text-muted" aria-hidden="true">
		{#each stripTicks as t (t.t)}
			<span class="absolute {t.t === -0.5 ? '-translate-x-1/2' : '-translate-x-1/2'}" style:left="{t.x}%">{t.t === 0 ? m.se_axis_zero() : pct(t.t, { signed: true })}</span>
		{/each}
	</div>
</div>
