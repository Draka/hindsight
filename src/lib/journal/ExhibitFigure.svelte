<script>
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import AfterStrip from '#lib/charts/AfterStrip.svelte';
	import BarRows from '#lib/charts/BarRows.svelte';
	import Columns from '#lib/charts/Columns.svelte';
	import DataDetails from '#lib/charts/DataDetails.svelte';
	import Meters from '#lib/charts/Meters.svelte';
	import { pct, usd } from '#lib/f.js';
	import { figureOf } from '#lib/figure.js';
	import { tokenName } from '#lib/phrase.js';

	// The chart that proves one finding: the measure and horizon its title claims (figure.js, tested). Charts whose marks carry
	// no printed value get a table twin. `fig` can be passed in to draw another figure of the same finding (the dollars per group).
	let { exhibit, journal, big = false, fig = undefined } = $props();
	const reveal = $derived(page.url.searchParams.get('names') === '1');
	const f = $derived(fig ?? figureOf(exhibit, journal, (/** @type {any} */ t) => tokenName(t, reveal).text));
</script>

{#if f.kind === 'bars'}
	<BarRows fig={f} />
{:else if f.kind === 'meters'}
	<Meters fig={f} />
{:else if f.kind === 'strip'}
	<AfterStrip fig={f} {big} />
	<p class="mt-1 text-small text-muted">{m.se_legend_note()}</p>
	<DataDetails caption={f.aria} head={[m.th_token(), m.th_24h()]} rows={[...f.values].sort((a, b) => b.v - a.v).map((x) => [x.label, pct(x.v, { signed: true })])} />
{:else if f.kind === 'columns'}
	<Columns fig={f} />
	<DataDetails caption={f.aria} head={[m.th_position(), m.th_result()]} rows={[...f.results].sort((a, b) => b.v - a.v).map((x) => [x.label, usd(x.v, { signed: true })])} />
{/if}
