<script>
	import { pct } from '#lib/f.js';
	import { m } from '#lib/paraglide/messages.js';

	// Median change after the sell at the two measured horizons (24 h, 7 d) and the middle half of sells. Two points joined by a
	// line, not a path: the unmeasured hours in between are not drawn.
	let { h24, h7, aria } = $props();
	// y axis from the data, with room; zero line always drawn
	const lo = $derived(Math.min(0, h24.q1, h7.q1));
	const hi = $derived(Math.max(0.0001, h24.q3, h7.q3));
	const pad = $derived((hi - lo) * 0.12);
	const top = $derived(hi + pad);
	const bot = $derived(lo - pad);
	const y = $derived((/** @type {number} */ v) => ((top - v) / (top - bot)) * 220);
	const xs = [0, 300, 600];
	const pts = $derived([0, h24.median, h7.median].map((v, i) => `${xs[i]},${y(v)}`).join(' '));
	const band = $derived(`0,${y(0)} 300,${y(h24.q3)} 600,${y(h7.q3)} 600,${y(h7.q1)} 300,${y(h24.q1)}`);
	const step = $derived(Math.max(0.1, Math.ceil(((top - bot) / 4) * 20) / 20));
	const ticks = $derived.by(() => {
		/** @type {number[]} */
		const t = [];
		for (let v = Math.ceil(bot / step) * step; v <= top; v += step) t.push(Math.round(v * 1000) / 1000);
		return t;
	});
</script>

<div class="grid grid-cols-[44px_minmax(0,1fr)_104px] grid-rows-[220px_22px] max-sm:grid-cols-[38px_minmax(0,1fr)_84px]" role="img" aria-label={aria}>
	<div class="relative text-[11.5px] tabular-nums text-muted">
		{#each ticks as t (t)}<span class="absolute right-2 -translate-y-1/2" style:top="{(y(t) / 220) * 100}%">{t === 0 ? '0' : pct(t, { signed: true })}</span>{/each}
	</div>
	<div class="relative">
		<svg viewBox="0 0 600 220" preserveAspectRatio="none" class="block size-full overflow-visible" aria-hidden="true">
			{#each ticks as t (t)}<line x1="0" x2="600" y1={y(t)} y2={y(t)} stroke={t === 0 ? 'var(--color-text)' : 'var(--color-grid)'} stroke-width="1" vector-effect="non-scaling-stroke" />{/each}
			<polygon points={band} fill="color-mix(in oklab, var(--color-data-ink) 12%, transparent)" />
			<polyline points={pts} fill="none" stroke="var(--color-data-ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
		</svg>
		{#each [[0, 0], [50, h24.median], [100, h7.median]] as [x, v] (x)}
			<span class="absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-data-ink shadow-[0_0_0_2px_var(--color-surface)]" style:left="{x}%" style:top="{(y(v) / 220) * 100}%"></span>
		{/each}
	</div>
	<div class="relative text-[12px] text-muted">
		<span class="absolute -translate-y-1/2 pl-3 whitespace-nowrap" style:top="{(y(h24.median) / 220) * 100}%"><b class="text-[13px] text-text">{pct(h24.median, { signed: true })}</b> {m.th_24h()}</span>
		<span class="absolute -translate-y-1/2 pl-3 whitespace-nowrap" style:top="{(y(h7.median) / 220) * 100}%"><b class="text-[13px] text-text">{pct(h7.median, { signed: true })}</b> {m.th_7d()}</span>
	</div>
	<div></div>
	<div class="relative text-[11.5px] text-muted">
		<span class="absolute top-1.5 left-0">{m.se_path_step_0()}</span>
		<span class="absolute top-1.5 left-1/2 -translate-x-1/2">{m.se_path_step_24()}</span>
		<span class="absolute top-1.5 right-0">{m.se_path_step_7()}</span>
	</div>
</div>
