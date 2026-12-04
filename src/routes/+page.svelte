<script>
	import { CircleCheck, Wallet } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { usd, dateRange, dayMonth, shortAddress } from '#lib/f.js';
	import ExhibitFigure from '#lib/journal/ExhibitFigure.svelte';
	import TokenName from '#lib/journal/TokenName.svelte';
	import { ageText, netText, say, sourceLine } from '#lib/phrase.js';
	import { SAMPLE_WALLET } from '#lib/sample.js';
	import { SHEET } from '#lib/sample-sheet.js';
	import Attribution from '#lib/ui/Attribution.svelte';
	import AddressForm from '#lib/ui/AddressForm.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import Rich from '#lib/ui/Rich.svelte';
	import SampleStamp from '#lib/ui/SampleStamp.svelte';
	import Signed from '#lib/ui/Signed.svelte';
	import { openModal, walletPath } from '#lib/url.js';
	import { evidenceCount, evidencePositions, exhibits } from '#lib/view/findings.js';
	import { ageParts, isYoung } from '#lib/view/positions.js';

	// Landing: paste an address, connect a wallet, or open the sample. The sheet under the cover is the sample journal's own
	// headline, frozen (tools/freeze-sample.mjs): the same sentence, figure and reconciliation the sample journal opens with.
	/** @type {Record<string, any>} */
	const msg = m;
	const j = SHEET;
	const ex = exhibits(j)[0];
	const s = $derived(say(ex, j));
	const all = evidencePositions(ex.pattern, j);
	const rows = all.slice(0, 3);
	const r = j.recon;
	const frozenOn = $derived(dayMonth(j.generatedAt));
</script>

<svelte:head>
	<title>{m.meta_title_home()}</title>
	<meta property="og:title" content={m.tagline()} />
	<meta property="og:description" content={m.home_lede()} />
	<meta property="og:image" content="{page.url.origin}/wallet/{SAMPLE_WALLET}/card.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<main id="main" class="relative overflow-y-auto">
	<div class="bg-house pb-[72px] text-on-house min-[961px]:pb-[168px]">
		<div class="mx-auto max-w-[1200px] px-4 pt-8 min-[961px]:px-8 min-[961px]:pt-16">
			<div class="max-w-[760px]">
				<h1 class="text-[2.75rem] leading-[0.98] font-[820] tracking-[-0.03em] [font-stretch:82%] [text-wrap:balance] min-[961px]:text-display">{m.home_title()}</h1>
				<p class="mt-3.5 max-w-[54ch] text-lede leading-normal text-on-house-muted min-[961px]:mt-5 min-[961px]:text-[1.1875rem]">{m.home_lede()}</p>
				<div class="mt-6 max-w-[680px] min-[961px]:mt-8"><AddressForm /></div>
				<div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-table text-on-house-muted">
					<Button href={openModal(page.url, 'connect')} variant="ghost" data-sveltekit-replacestate><Wallet size={16} />{m.connect_button()}</Button>
					<span>{m.home_or()} <a class="font-semibold text-on-house underline" href={walletPath(SAMPLE_WALLET)}>{m.home_sample()}</a></span>
				</div>
				<p class="mt-4.5 flex items-center gap-1.5 text-meta text-on-house-muted"><CircleCheck size={14} aria-hidden="true" />{m.home_promise()}</p>
			</div>
		</div>
	</div>

	<div class="mx-auto max-w-[1200px] px-0">
		<article aria-label={m.sheet_label()} class="relative mx-3 -mt-10 rounded-lg bg-surface px-4 pt-[18px] pb-6 shadow-sheet max-[960px]:mx-3 min-[961px]:mx-8 min-[961px]:-mt-[120px] min-[961px]:px-10 min-[961px]:pt-7 min-[961px]:pb-9 [.dark_&]:border [.dark_&]:border-border">
			<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5 text-meta text-muted">
				<span>{m.sheet_label()} · <span class="font-mono text-text">{shortAddress(j.address)}</span> · <span class="tabular-nums">{dateRange(j.window.from, j.window.to)}</span></span>
				<SampleStamp label={m.stamp_sheet()} title={m.stamp_sample_wallet_title()} />
			</div>
			<div class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-8 min-[961px]:mt-7 min-[961px]:grid-cols-2 min-[961px]:gap-x-14 min-[961px]:gap-y-10">
				<div>
					<h2 class="text-[1.75rem] leading-[1.08] font-[780] tracking-[-0.022em] [text-wrap:balance] min-[961px]:text-[2.125rem]"><Rich text={s.title} tone={s.tone} /></h2>
					<p class="mt-3 text-[1rem] leading-normal text-muted"><Rich text={s.lede} /></p>
					<p class="mt-2 text-body text-muted">{m.finding_net_label()}{' '}<b class="font-bold"><Signed value={j.summary.realizedUsd} /></b>{' '}{netText(j, 'finding')}</p>
					<table class="ev mt-5">
						<caption class="sr-only">{m.sheet_shown({ shown: rows.length, n: evidenceCount(ex.pattern, j) })}</caption>
						<thead><tr><th scope="col">{m.th_token()}</th><th scope="col">{m.th_pool_age()}</th><th scope="col" class="r hide-sm">{m.th_liq_at({ date: frozenOn })}</th><th scope="col" class="r">{m.th_result()}</th></tr></thead>
						<tbody>
							{#each rows as p (p.id)}
								{@const age = ageParts(p.context?.poolAge, j.generatedAt)}
								<tr>
									<td><TokenName token={p} /></td>
									<td>{#if age.kind === 'age'}<Chip risk={isYoung(p)}>{(age.lowerBound ? '> ' : '') + ageText(age)}</Chip>{:else}<span class="text-muted">–</span>{/if}</td>
									<td class="r num hide-sm">{usd(p.context?.liquidity.usd, { compact: true })}</td>
									<td class="r num"><Signed value={p.realized} outcome={p.outcome} glyph /></td>
								</tr>
							{/each}
						</tbody>
					</table>
					<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-meta text-muted"><span>{m.sheet_shown({ shown: rows.length, n: all.length })}</span><a class="font-semibold text-accent underline" href={walletPath(SAMPLE_WALLET)}>{m.sheet_open()}</a></div>
					<p class="text-small text-muted">{m.sheet_frozen({ date: frozenOn })}</p>
				</div>
				<div class="min-w-0 self-start border-t-2 border-rule pt-2.5">
					<h3 class="text-exhibit font-bold [text-wrap:balance]"><span class="mr-2.5 align-[0.12em] text-[0.68em] font-[750] tracking-[0.06em] text-muted uppercase [font-stretch:75%]">{m.exhibit({ n: ex.number })}</span><span class="sr-only">: </span>{s.sub}</h3>
					<div class="mt-3.5"><ExhibitFigure exhibit={ex} journal={j} /></div>
					<p class="mt-3 border-t border-border pt-2 text-small text-muted">{sourceLine(ex)}</p>
				</div>
			</div>
		</article>
	</div>

	<div class="mx-auto max-w-[1200px] px-4 min-[961px]:px-8">
		<section class="mt-14 min-[961px]:mt-22">
			<h2 class="text-section font-bold tracking-[-0.02em] min-[961px]:text-[1.875rem]">{m.toc_title()}</h2>
			<div class="mt-6 grid gap-x-10 gap-y-[22px] min-[961px]:grid-cols-3 min-[961px]:gap-y-8">
				{#each [1, 2, 3, 4, 5, 6] as n (n)}
					<div class="border-t-2 border-rule pt-3"><h3 class="text-lede font-bold">{msg[`toc_${n}_title`]()}</h3><p class="mt-1.5 text-table text-muted">{msg[`toc_${n}_text`]()}</p></div>
				{/each}
			</div>
		</section>

		<section class="mt-14 grid items-start gap-5 min-[961px]:mt-22 min-[961px]:grid-cols-2 min-[961px]:gap-14">
			<div>
				<h2 class="text-section font-bold tracking-[-0.02em] [text-wrap:balance] min-[961px]:text-[1.875rem]">{m.checked_title()}</h2>
				<p class="mt-3 max-w-[52ch] text-[1rem] text-muted">{m.checked_text()}</p>
			</div>
			<table class="ev">
				<caption class="sr-only">{m.recon_caption()}</caption>
				<tbody>
					<tr><td class="!pl-0">{m.checked_row_journal()}</td><td class="r num"><Signed value={r.journal} cents /></td></tr>
					<tr><td class="!pl-0">{m.checked_row_cg()}</td><td class="r num"><Signed value={r.coingecko} cents /></td></tr>
					{#each r.reasons as x (x.key)}
						<tr><td class="!pl-0 text-muted">{msg[`checked_row_reason_${x.key}`]()}</td><td class="r num text-muted">{usd(x.usd, { cents: true, signed: true })}</td></tr>
					{/each}
					<tr class="total"><td class="!pl-0">{m.checked_row_diff()}</td><td class="r num">{usd(r.diff, { cents: true, signed: true })}</td></tr>
				</tbody>
			</table>
		</section>

		<div class="pb-6"><Attribution sample /></div>
	</div>
</main>

<style>
	.ev { width: 100%; border-collapse: collapse; }
	.ev th { padding: 6px; border-bottom: 1px solid var(--color-rule); text-align: left; font-size: 11.5px; font-weight: 700; font-stretch: 78%; letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-muted); }
	.ev td { padding: 8px 6px; border-bottom: 1px solid var(--color-border); font-size: var(--text-table); vertical-align: middle; }
	.ev .r { text-align: right; }
	.ev tr.total td { border-top: 1px solid var(--color-rule); border-bottom: 0; font-weight: 700; }
	.ev th:first-child, .ev td:first-child { padding-left: 0; }
	@media (max-width: 960px) { .hide-sm { display: none; } }
</style>
