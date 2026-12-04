<script>
	import { beeswarm, stripTicks } from '#lib/view/charts.js';
	import { m } from '#lib/paraglide/messages.js';
	import { pct } from '#lib/f.js';

	// Beeswarm of the price change after each sell, on one fixed axis from −100 % (a price cannot fall further) to +150 %.
	// Filled blue dot = rose, hollow vermilion = fell; one diamond on top at the right edge counts the sells beyond +150 %.
	// When the sells would pile into a tower (a crowd at −100 % on a phone), each dot stands for several sells and the legend says so.
	// `fig` is a strip from figure.js; `big` is the drill-down size.
	let { fig, big = false } = $props();
	const dot = $derived(big ? 14 : 9);
	let width = $state(480);
	const s = $derived(beeswarm(fig.values.map((/** @type {{ v: number }} */ x) => x.v), width, dot, big ? 11 : 9));
	const rowsUp = $derived(Math.max(1, -s.minRow));
	const rowsDown = $derived(Math.max(1, s.maxRow));
	const height = $derived((rowsUp + rowsDown + 1) * (dot + 1) + 8);
	const centre = $derived((rowsUp + 0.5) * (dot + 1) + 4);
	const medianLeft = $derived(s.x(fig.median));
	const overLabel = $derived(m.se_over_label({ pct: pct(1.5, { signed: true }), n: s.overflow.high }));
	/** Keep a mark inside the plot: its centre never closer to an edge than half a dot @param {number} x */
	const inside = (x) => `clamp(${dot / 2}px, ${x}%, calc(100% - ${dot / 2}px))`;
</script>

<div class="pt-[22px]" role="img" aria-label={fig.aria}>
	<div bind:clientWidth={width} class="relative border-b border-axis" style:height="{height}px">
		<span aria-hidden="true" class="absolute -top-1 bottom-0 w-px bg-text" style:left="{s.zero}%"></span>
		<span aria-hidden="true" class="absolute -top-[22px] bottom-0 w-0 border-l-[1.5px] border-data-ink" style:left="{medianLeft}%">
			<i class="absolute top-0 text-small font-bold whitespace-nowrap not-italic tabular-nums {medianLeft > 62 ? 'right-1.5' : 'left-1.5'}">{fig.medianText}</i>
		</span>
		{#each s.dots as d (d.i)}
			<span
				title="{d.count > 1 ? `${d.count} × ` : ''}{pct(d.v, { signed: true })}"
				class="absolute rounded-full shadow-[0_0_0_1.5px_var(--color-surface)] motion-safe:animate-[fade-in_250ms_ease-out_both] {d.v >= 0 ? 'bg-gain' : 'border-2 border-loss bg-surface'}"
				style:left={inside(d.x)}
				style:top="{centre + d.row * (dot + 1)}px"
				style:width="{dot}px"
				style:height="{dot}px"
				style:translate="-50% -50%"
			></span>
		{/each}
		{#if s.overflow.high}
			<!-- Drawn after the dots so nothing covers it; its count is always printed -->
			<span aria-hidden="true" class="absolute rotate-45 rounded-[2px] bg-gain shadow-[0_0_0_2px_var(--color-surface)]" style:left={inside(100)} style:top="{centre}px" style:width="{dot}px" style:height="{dot}px" style:translate="-50% -50%" title={overLabel}></span>
			<span class="absolute -top-[22px] right-0 text-small whitespace-nowrap text-muted tabular-nums">◆ {overLabel}</span>
		{/if}
	</div>
	<div class="relative mt-1 h-[18px] text-[11.5px] tabular-nums text-muted" aria-hidden="true">
		{#each stripTicks as t, i (t.t)}
			<span class="absolute {i === 0 ? '' : i === stripTicks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}" style:left="{t.x}%">{t.t === 0 ? m.se_axis_zero() : pct(t.t, { signed: true })}</span>
		{/each}
	</div>
	<div class="mt-2 flex flex-wrap gap-x-4.5 gap-y-1 text-meta text-muted">
		<span><span aria-hidden="true" class="mr-1.5 inline-block size-2.5 rounded-full bg-gain align-[-1px]"></span>{fig.legendUp}</span>
		<span><span aria-hidden="true" class="mr-1.5 inline-block size-2.5 rounded-full border-2 border-loss align-[-1px]"></span>{fig.legendDown}</span>
		<span>{fig.legendTotal}</span>
		{#if s.perDot > 1}<span>{m.se_per_dot({ k: s.perDot })}</span>{/if}
	</div>
</div>
