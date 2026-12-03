<script>
	import { ArrowLeft } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { shortAddress } from '#lib/f.js';
	import EvidenceTable from '#lib/journal/EvidenceTable.svelte';
	import Exhibit from '#lib/journal/Exhibit.svelte';
	import ExhibitFigure from '#lib/journal/ExhibitFigure.svelte';
	import Progress from '#lib/journal/Progress.svelte';
	import SellLanes from '#lib/journal/SellLanes.svelte';
	import { pl, plain, say, sourceLine } from '#lib/phrase.js';
	import MedianPath from '#lib/charts/MedianPath.svelte';
	import { pct } from '#lib/f.js';
	import { SAMPLE_WALLET } from '#lib/sample.js';
	import Attribution from '#lib/ui/Attribution.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import Rich from '#lib/ui/Rich.svelte';
	import SampleStamp from '#lib/ui/SampleStamp.svelte';
	import { parseDays, walletPath, withParams } from '#lib/url.js';
	import { evidencePositions, exhibits, quartiles, sellsWithPrice } from '#lib/view/findings.js';
	import { positionsCsv, sellsCsv } from '#lib/view/csv.js';
	import { load, store } from '#lib/view/journal.svelte.js';

	// A finding opened: the claim, the figure that proves it, and the trades behind it (including the ones against it, in the rail).
	let { data } = $props();
	const address = $derived(page.params.address ?? '');
	const days = $derived(parseDays(page.url.searchParams.get('days')));
	const j = $derived(store.address === address ? store.journal : null);
	const ex = $derived(j && store.stage === 2 ? exhibits(j).find((e) => e.id === data.id) : null);
	const s = $derived(ex && j ? say(ex, j) : null);
	const all = $derived(page.url.searchParams.get('all') === '1');
	const isSample = $derived(address === SAMPLE_WALLET);
	/** @type {Record<string, any>} */
	const msg = m;
	const sells = $derived(ex && j && ex.id === 'sells_early' ? j.sells.filter((x) => ex.pattern.evidence.includes(x.id)) : []);
	const rows = $derived(ex && j && ex.id !== 'sells_early' ? evidencePositions(ex.pattern, j) : []);
	const path = $derived.by(() => {
		if (!ex || !j || ex.id !== 'sells_early') return null;
		const a = quartiles(sellsWithPrice(j, ex.pattern, 'h24').map((x) => x.after.h24.changePct));
		const b = quartiles(sellsWithPrice(j, ex.pattern, 'd7').map((x) => x.after.d7.changePct));
		// The medians are the pattern's own claim, so the page never says two different numbers
		return a && b && ex.pattern.claim.d7.n >= 5 ? { h24: { ...a, median: ex.pattern.claim.h24.medianChangePct }, h7: { ...b, median: ex.pattern.claim.d7.medianChangePct } } : null;
	});
	const csv = $derived(ex ? 'data:text/csv;charset=utf-8,' + encodeURIComponent(ex.id === 'sells_early' ? sellsCsv(sells) : positionsCsv(rows)) : '');
	const title = $derived(m.meta_title_pattern({ title: s ? plain(s.title) : msg[`pattern_${data.id}`](), address: shortAddress(address) }));
</script>

<svelte:head>
	<title>{title}</title>
	<meta property="og:title" content={s ? plain(s.title) : title} />
	<meta property="og:image" content="{page.url.origin}/wallet/{address}/card.png?days={days}" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="mb-5 flex items-center justify-between gap-4">
	<a href={walletPath(address) + (days === 30 ? '?days=30' : '')} class="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted no-underline hover:text-text"><ArrowLeft size={16} />{m.nav_journal()}</a>
	{#if isSample}<SampleStamp label={m.stamp_sample_wallet()} title={m.stamp_sample_wallet_title()} />{/if}
</div>

{#if store.status === 'error' && !j}
	<Empty role="alert" title={m.err_upstream_title()} text={m.err_upstream_text()}><Button onclick={() => load(address, days, true)}>{m.retry()}</Button></Empty>
{:else if !j || store.stage < 2}
	{#if store.status === 'ready' && store.stage2Failed}
		<Empty role="alert" tone="risk" title={m.stage2_failed_title()} text={m.stage2_failed_text()}><Button onclick={() => load(address, days, true)}>{m.retry()}</Button></Empty>
	{:else}
		<Progress stage={store.stage} startedAt={store.startedAt} />
	{/if}
{:else if !ex || !s}
	<Empty title={msg[`pattern_${data.id}`]()} text={m.nopat_missing_text()}>
		<Button href={walletPath(address)}>{m.nav_back()}</Button>
	</Empty>
{:else}
	<div class="max-w-[820px]">
		<h1 class="text-[28px] leading-[1.1] font-[780] tracking-[-0.022em] [text-wrap:balance] min-[961px]:text-[36px]"><span class="mr-2.5 align-[0.4em] text-[15px] font-[750] tracking-[0.06em] whitespace-nowrap text-muted uppercase [font-stretch:75%]">{m.exhibit({ n: ex.number })}</span><Rich text={s.title} tone={s.tone} /></h1>
		<p class="mt-3.5 max-w-[66ch] text-[16px] leading-normal text-muted min-[961px]:text-lede"><Rich text={s.lede} /></p>
		{#if s.basisNote}<p class="mt-2 max-w-[66ch] text-[13px] text-muted">{s.basisNote}</p>{/if}
	</div>

	<div class="mt-10 grid gap-10">
		<Exhibit number={ex.number} part="a" claim={msg[`pattern_${ex.id}`]()} sub={s.sub} source={sourceLine(ex)}>
			<ExhibitFigure exhibit={ex} journal={j} big />
		</Exhibit>

		{#if ex.id === 'sells_early' && path}
			<Exhibit number={ex.number} part="b" claim={m.se_path_title()} sub={m.se_path_sub({ n: ex.pattern.claim.d7.n })} source={m.se_path_source()}>
				<MedianPath {...path} aria={m.se_path_aria({ m24: pct(path.h24.median, { signed: true }), m7: pct(path.h7.median, { signed: true }) })} />
			</Exhibit>
		{/if}

		{#if ex.id === 'sells_early'}
			<Exhibit number={ex.number} part={path ? 'c' : 'b'} claim={m.se_lanes_title()} sub={m.se_lanes_sub()} source={m.source_ohlcv({ evidence: pl('evidence_sells', sells.length) })} evidenceHref={csv} download="hindsight-{ex.id}.csv" evidenceText={m.download_csv()}>
				<SellLanes {sells} positions={j.positions} {all} />
			</Exhibit>
		{:else}
			<Exhibit number={ex.number} part="b" claim={m.evidence_title()} source={m.source_line({ evidence: pl('evidence_positions', rows.length) })} evidenceHref={csv} download="hindsight-{ex.id}.csv" evidenceText={m.download_csv()}>
				<EvidenceTable {rows} journal={j} {all} caption={m.evidence_positions_caption()} />
			</Exhibit>
		{/if}
	</div>
{/if}
<Attribution sample={isSample} />
