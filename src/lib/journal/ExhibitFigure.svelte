<script>
	import { m } from '#lib/paraglide/messages.js';
	import AfterStrip from '#lib/charts/AfterStrip.svelte';
	import BarRows from '#lib/charts/BarRows.svelte';
	import Columns from '#lib/charts/Columns.svelte';
	import Meters from '#lib/charts/Meters.svelte';
	import { int, pct, share, usd } from '#lib/f.js';
	import { evidenceLabel } from '#lib/phrase.js';
	import { describe, sellsWithPrice } from '#lib/view/findings.js';

	// The chart that proves one finding, chosen by pattern. Everything drawn comes from the pattern's own claim.
	let { exhibit, journal, big = false } = $props();
	const p = $derived(exhibit.pattern);
	const d = $derived(describe(p));
	const byId = $derived(new Map(journal.positions.map((/** @type {any} */ x) => [x.id, x])));

	/** @param {any[]} buckets @param {string} focus @param {(id: string) => string} short */
	const rowsOf = (buckets, focus, short) =>
		buckets.filter((b) => b.n > 0).map((b) => ({ id: b.id, label: short(b.id), sub: evidenceLabel('positions', b.n), value: b.realized, emphasised: b.id === focus }));
	/** @type {Record<string, any>} */
	const msg = m;
</script>

{#if d.id === 'age_at_buy'}
	{@const rows = rowsOf(p.claim.buckets, d.bucket, (id) => msg[`age_short_${id}`]())}
	<BarRows {rows} aria={m.bars_aria({ rows: rows.map((/** @type {any} */ r) => m.bars_row_aria({ label: r.label, usd: usd(r.value, { signed: true }), n: r.sub.split(' ')[0] })).join('; ') })} />
{:else if d.id === 'hold_time'}
	{@const rows = rowsOf(d.buckets, d.worst.id, (id) => msg[`hold_short_${id}`]())}
	<BarRows {rows} aria={m.bars_aria({ rows: rows.map((/** @type {any} */ r) => m.bars_row_aria({ label: r.label, usd: usd(r.value, { signed: true }), n: r.sub.split(' ')[0] })).join('; ') })} />
{:else if d.id === 'size'}
	{@const rows = d.groups.map((/** @type {any} */ g) => ({ id: g.id, label: msg[`size_${g.id}`](), sub: evidenceLabel('positions', g.n), value: g.realized, emphasised: false }))}
	<BarRows {rows} aria={m.bars_aria({ rows: rows.map((/** @type {any} */ r) => m.bars_row_aria({ label: r.label, usd: usd(r.value, { signed: true }), n: r.sub.split(' ')[0] })).join('; ') })} />
{:else if d.id === 'sells_early'}
	{@const h = d.d7 ? 'd7' : 'h24'}
	{@const sells = sellsWithPrice(journal, p, h)}
	{@const median = d.d7 ? d.d7.median : d.median24}
	{@const higher = d.d7 ? d.d7.higher : d.higher24}
	{@const lower = d.d7 ? d.d7.lower : d.lower24}
	<AfterStrip
		values={sells.map((s) => s.after[h].changePct)}
		{median}
		{big}
		aria={m.se_aria({ n: sells.length, higher, lower, horizon: m[d.d7 ? 'se_horizon_7' : 'se_horizon_1'](), median: pct(median, { signed: true }) })}
	/>
	<div class="mt-2 flex flex-wrap gap-x-4.5 gap-y-1 text-[12.5px] text-muted">
		<span><span aria-hidden="true" class="mr-1.5 inline-block size-2.5 rounded-full bg-gain align-[-1px]"></span>{m.se_legend_up()}: {higher}</span>
		<span><span aria-hidden="true" class="mr-1.5 inline-block size-2.5 rounded-full border-2 border-loss align-[-1px]"></span>{m.se_legend_down()}: {lower}</span>
	</div>
	<p class="mt-1 text-[12px] text-muted">{m.se_legend_note()}</p>
{:else if d.id === 'concentration'}
	{@const results = p.evidence.map((/** @type {string} */ id) => byId.get(id)?.realized ?? 0)}
	<Columns
		{results}
		topK={d.k}
		topLabel={m.conc_top({ usd: usd(d.topGainUsd, { signed: true }), k: d.k })}
		restLabel={m.conc_rest({ usd: usd(d.restRealized, { signed: true }), n: d.restN })}
		aria={m.conc_aria({ n: results.length, k: d.k, topGain: usd(d.topGainUsd), totalGain: usd(d.totalGainUsd) })}
	/>
	{#if results.length > 80}<p class="mt-1 text-[12px] text-muted">{m.conc_hidden({ a: 40, b: 40, n: int(results.length) })}</p>{/if}
{:else if d.id === 'streak'}
	{@const ps = p.evidence.map((/** @type {string} */ id) => byId.get(id)).filter(Boolean)}
	{@const won = ps.filter((/** @type {any} */ x) => x.outcome === 'won').length}
	{@const lost = ps.filter((/** @type {any} */ x) => x.outcome === 'lost').length}
	<Meters
		rows={[
			{ id: 'w', label: m.streak_after_win(), rate: d.afterWin.winRate, n: d.afterWin.n, emphasised: d.variant === 'better_after_loss' ? false : false },
			{ id: 'l', label: m.streak_after_loss(), rate: d.afterLoss.winRate, n: d.afterLoss.n, emphasised: true },
			{ id: 'a', label: m.streak_all(), rate: won + lost ? won / (won + lost) : null, n: ps.length, emphasised: false }
		]}
	/>
{/if}
