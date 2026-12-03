<script>
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { dateTime, shortAddress } from '#lib/f.js';
	import Exhibit from '#lib/journal/Exhibit.svelte';
	import ExhibitFigure from '#lib/journal/ExhibitFigure.svelte';
	import Finding from '#lib/journal/Finding.svelte';
	import NoPattern from '#lib/journal/NoPattern.svelte';
	import Notes from '#lib/journal/Notes.svelte';
	import PositionsTable from '#lib/journal/PositionsTable.svelte';
	import Progress from '#lib/journal/Progress.svelte';
	import Reconciliation from '#lib/journal/Reconciliation.svelte';
	import { evidenceLabel, plain, say, seeLabel, sourceLine } from '#lib/phrase.js';
	import { SAMPLE_WALLET } from '#lib/sample.js';
	import Attribution from '#lib/ui/Attribution.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Empty from '#lib/ui/Empty.svelte';
	import SampleStamp from '#lib/ui/SampleStamp.svelte';
	import { patternPath, parseDays, walletPath, withParams } from '#lib/url.js';
	import { exhibits, headlineState, missingPatterns } from '#lib/view/findings.js';
	import { load, store } from '#lib/view/journal.svelte.js';
	import { parseFilter, parseSort } from '#lib/view/positions.js';

	let { data } = $props();
	const address = $derived(data.address);
	const days = $derived(parseDays(page.url.searchParams.get('days')));
	const j = $derived(store.address === address && store.days === days ? store.journal : store.address === address ? store.journal : null);
	const stale = $derived(!!j && store.status === 'loading' && j.window.days !== days);
	const head = $derived(j && store.stage === 2 ? headlineState(j) : null);
	const list = $derived(j && store.stage === 2 ? exhibits(j) : []);
	const filter = $derived(parseFilter(page.url.searchParams.get('filter')));
	const sort = $derived(parseSort(page.url.searchParams.get('sort')));
	const all = $derived(page.url.searchParams.get('all') === '1');
	const names = $derived(page.url.searchParams.get('names') === '1');
	const empty = $derived(!!j && j.positions.length === 0);
	const isSample = $derived(address === SAMPLE_WALLET);
	/** @type {Record<string, any>} */
	const msg = m;
	const title = $derived(m.meta_title_wallet({ address: shortAddress(address) }));
	const ogTitle = $derived(head?.kind === 'pattern' && j ? plain(say(head.exhibit, j).title) : title);
</script>

<svelte:head>
	<title>{title}</title>
	<meta property="og:title" content={ogTitle} />
	<meta property="og:description" content={m.meta_description()} />
	<meta property="og:image" content="{page.url.origin}/wallet/{address}/card.png?days={days}" />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="mb-5 flex items-center justify-between gap-4 text-[13px] text-muted max-[960px]:mb-3">
	<div class="max-[960px]:hidden">{m.journal_for()} <span class="font-mono text-text">{shortAddress(address)}</span> · {m.window_days_other({ n: days })}{#if j} · {m.built_at({ when: dateTime(j.generatedAt) })}{/if}</div>
	{#if isSample}<SampleStamp label={m.stamp_sample_wallet()} title={m.stamp_sample_wallet_title()} />{/if}
</div>

<div class={stale ? 'opacity-50 transition-opacity' : 'transition-opacity'} aria-busy={store.status === 'loading'}>
	{#if store.status === 'error' && !j}
		<Empty role="alert" title={store.error === 'busy' ? m.err_busy_title() : m.err_upstream_title()} text={store.error === 'busy' ? m.err_busy_text() : m.err_upstream_text()}>
			<Button onclick={() => load(address, days, true)}>{m.retry()}</Button>
			<Button href="/" variant="quiet">{m.home()}</Button>
		</Empty>
	{:else if !j}
		<Progress stage={0} startedAt={store.startedAt} />
		<div class="mt-10 grid gap-3" aria-hidden="true">
			{#each [0, 1, 2, 3, 4] as i (i)}<div class="h-9 animate-[pulse-soft_1.4s_ease-in-out_infinite] rounded-sm bg-tint" style:animation-delay="{i * 120}ms"></div>{/each}
		</div>
	{:else if empty}
		<Empty title={m.empty_title({ days })} text={m.empty_text()}>
			{#if days !== 90}<Button href={withParams(page.url, { days: null })}>{m.empty_longer()}</Button>{/if}
			<Button href="/" variant={days !== 90 ? 'quiet' : 'primary'}>{m.check_another()}</Button>
			<Button href={walletPath(SAMPLE_WALLET)} variant="quiet">{m.sheet_open()}</Button>
		</Empty>
	{:else}
		{#if store.stage < 2}
			{#if store.status === 'ready' && store.stage2Failed}
				<Empty role="alert" tone="risk" title={m.stage2_failed_title()} text={m.stage2_failed_text()}>
					<Button onclick={() => load(address, days, true)}>{m.retry()}</Button>
				</Empty>
			{:else}
				<Progress stage={store.stage} startedAt={store.startedAt} />
			{/if}
		{:else if head?.kind === 'pattern'}
			<Finding exhibit={head.exhibit} journal={j} {address} />
		{:else if head}
			<NoPattern state={head} journal={j} {address} />
		{/if}

		{#if list.length}
			<div class="mt-11 grid grid-cols-[minmax(0,1fr)] gap-9 min-[961px]:grid-cols-2 min-[961px]:gap-x-12 min-[961px]:gap-y-11 max-[960px]:mt-8">
				{#each list as e (e.id)}
					{@const s = say(e, j)}
					<Exhibit id="ex{e.number}" number={e.number} claim={s.title} tone={s.tone} sub={s.sub} source={sourceLine(e)} evidenceHref={patternPath(address, e.id)} evidenceText={seeLabel(e.unit, e.pattern.n)}>
						<ExhibitFigure exhibit={e} journal={j} />
					</Exhibit>
				{/each}
			</div>
			{#if missingPatterns(j).length && head?.kind === 'pattern'}
				<div class="mt-8 max-w-[72ch] border-t border-border pt-3 text-[13px] text-muted">
					<p class="font-[650] text-text">{m.nopat_missing_title()}</p>
					<p class="mt-0.5">{m.nopat_missing_text()} {missingPatterns(j).map((id) => msg[`pattern_${id}`]().toLowerCase()).join(' · ')}.</p>
				</div>
			{/if}
		{/if}

		<section id="positions" class="mt-14 scroll-mt-4 max-[960px]:mt-11">
			<div class="flex items-baseline justify-between gap-4 border-t-2 border-rule pt-3 max-[960px]:flex-col max-[960px]:gap-0.5">
				<h2 class="text-section font-bold tracking-[-0.015em]">{m.positions_title()}</h2>
				<p class="text-[13px] text-muted">{m.positions_sub({ n: j.summary.trades })}</p>
			</div>
			<PositionsTable journal={j} {filter} {sort} {all} {names} stage={store.stage} />
		</section>

		<Reconciliation journal={j} />
		<Notes notes={j.notes} />
	{/if}
	<Attribution sample={isSample} />
</div>
