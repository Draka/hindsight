<script>
	import { ArrowRight, CircleCheck, Wallet } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { usd, int, share, dateRange, shortAddress } from '#lib/f.js';
	import BarRows from '#lib/charts/BarRows.svelte';
	import { evidenceLabel } from '#lib/phrase.js';
	import { SAMPLE, SAMPLE_WALLET } from '#lib/sample.js';
	import Attribution from '#lib/ui/Attribution.svelte';
	import AddressForm from '#lib/ui/AddressForm.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Chip from '#lib/ui/Chip.svelte';
	import SampleStamp from '#lib/ui/SampleStamp.svelte';
	import Signed from '#lib/ui/Signed.svelte';
	import { duration } from '#lib/format.js';
	import { openModal, walletPath } from '#lib/url.js';

	// Landing: paste an address, connect a wallet, or open the sample. The sheet under the cover is a frozen slice of a real
	// public wallet (src/lib/sample.js), stamped as a sample, so the payoff is visible before anything loads.
	/** @type {Record<string, any>} */
	const msg = m;
	const f = SAMPLE.focus;
	const rows = SAMPLE.buckets.map((b) => ({ id: b.id, label: msg[`age_short_${b.id}`](), sub: evidenceLabel('positions', b.n), value: b.realized, emphasised: b.id === f.id }));
	const r = SAMPLE.recon;
</script>

<svelte:head>
	<title>{m.meta_title_home()}</title>
	<meta property="og:title" content={m.tagline()} />
	<meta property="og:description" content={m.home_lede()} />
	<meta property="og:image" content="{page.url.origin}/wallet/{SAMPLE_WALLET}/card.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<main id="main" class="overflow-y-auto">
	<div class="bg-house pb-[72px] text-on-house min-[961px]:pb-[168px]">
		<div class="mx-auto max-w-[1200px] px-4 pt-8 min-[961px]:px-8 min-[961px]:pt-16">
			<div class="max-w-[760px]">
				<h1 class="text-[44px] leading-[0.98] font-[820] tracking-[-0.03em] [font-stretch:82%] [text-wrap:balance] min-[961px]:text-display">{m.home_title()}</h1>
				<p class="mt-3.5 max-w-[54ch] text-[16.5px] leading-normal text-on-house-muted min-[961px]:mt-5 min-[961px]:text-[19px]">{m.home_lede()}</p>
				<div class="mt-6 max-w-[680px] min-[961px]:mt-8"><AddressForm /></div>
				<div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-[14px] text-on-house-muted">
					<Button href={openModal(page.url, 'connect')} variant="ghost" data-sveltekit-replacestate><Wallet size={16} />{m.connect_button()}</Button>
					<span>{m.home_or()} <a class="font-semibold text-on-house underline" href={walletPath(SAMPLE_WALLET)}>{m.home_sample()}</a></span>
				</div>
				<p class="mt-4.5 flex items-center gap-1.5 text-[13px] text-on-house-muted"><CircleCheck size={14} aria-hidden="true" />{m.home_promise()}</p>
			</div>
		</div>
	</div>

	<div class="mx-auto max-w-[1200px] px-0">
		<article aria-label={m.sheet_label()} class="relative mx-3 -mt-10 rounded-lg bg-surface px-4 pt-[18px] pb-6 shadow-sheet max-[960px]:mx-3 min-[961px]:mx-8 min-[961px]:-mt-[120px] min-[961px]:px-10 min-[961px]:pt-7 min-[961px]:pb-9 [.dark_&]:border [.dark_&]:border-border">
			<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5 text-[13px] text-muted">
				<span>{m.sheet_label()} · <span class="font-mono text-text">{shortAddress(SAMPLE.address)}</span> · <span class="tabular-nums">{dateRange(SAMPLE.from, SAMPLE.to)}</span></span>
				<SampleStamp label={m.stamp_sheet()} title={m.stamp_sample_wallet_title()} />
			</div>
			<div class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-8 min-[961px]:mt-7 min-[961px]:grid-cols-2 min-[961px]:gap-x-14 min-[961px]:gap-y-10">
				<div>
					<h2 class="text-[27px] leading-[1.08] font-[780] tracking-[-0.022em] [text-wrap:balance] min-[961px]:text-[34px]">{m.sheet_headline({ usd: '\u0001' }).split('\u0001')[0]}<span class="whitespace-nowrap text-loss">{usd(Math.abs(f.realized))}</span>{m.sheet_headline({ usd: '\u0001' }).split('\u0001')[1]}</h2>
					<p class="mt-3 text-[16px] leading-normal text-muted">{m.sheet_lede({ n: f.n, total: SAMPLE.positions, lost: f.lost, restN: f.restN, restRate: share(f.restWinRate), rate: share(f.winRate) })}</p>
					<table class="ev mt-5">
						<caption class="sr-only">{m.sheet_shown({ n: f.n })}</caption>
						<thead><tr><th scope="col">{m.th_token()}</th><th scope="col">{m.chip_pool({ age: '' }).trim()}</th><th scope="col" class="r hide-sm">{m.chip_liq({ usd: '' }).replace(/\s*$/, '')}</th><th scope="col" class="r">{m.th_result()}</th></tr></thead>
						<tbody>
							{#each SAMPLE.rows as p (p.symbol)}
								<tr>
									<td><span class="flex items-center gap-2.5"><span aria-hidden="true" class="grid size-6 place-items-center rounded-full border border-border bg-tint text-[11px] font-extrabold text-muted [font-stretch:70%]">{p.symbol.slice(0, 2)}</span><b class="font-[650]">{p.symbol}</b></span></td>
									<td><Chip risk>{m.unit_h({ n: Math.round(p.poolSeconds / 3600) })}</Chip></td>
									<td class="r num hide-sm">{usd(p.liquidity, { compact: true })}</td>
									<td class="r num"><Signed value={p.realized} glyph /></td>
								</tr>
							{/each}
						</tbody>
					</table>
					<div class="flex items-center justify-between py-3 text-[13px] text-muted"><span>{m.sheet_shown({ n: f.n })}</span><a class="font-semibold text-accent underline" href={walletPath(SAMPLE_WALLET)}>{m.sheet_open()}</a></div>
				</div>
				<div class="min-w-0 border-t-2 border-rule pt-2.5 self-start">
					<h3 class="text-exhibit font-bold"><span class="mr-2.5 align-[0.12em] text-[0.68em] font-[750] tracking-[0.06em] text-muted uppercase [font-stretch:75%]">{m.exhibit({ n: 1 })}</span>{m.sheet_exhibit_title({ usd: usd(Math.abs(f.realized)) })}</h3>
					<p class="mt-1 text-[13px] text-muted">{m.sheet_exhibit_sub()}</p>
					<div class="mt-3.5"><BarRows {rows} aria={m.sheet_exhibit_title({ usd: usd(Math.abs(f.realized)) })} /></div>
					<p class="border-t border-border pt-2 text-small text-muted">{m.source_line({ evidence: m.evidence_positions_other({ n: SAMPLE.positions }) })}</p>
				</div>
			</div>
		</article>
	</div>

	<div class="mx-auto max-w-[1200px] px-4 min-[961px]:px-8">
		<section class="mt-14 min-[961px]:mt-22">
			<h2 class="text-[25px] font-bold tracking-[-0.02em] min-[961px]:text-[30px]">{m.toc_title()}</h2>
			<div class="mt-6 grid gap-x-10 gap-y-[22px] min-[961px]:grid-cols-3 min-[961px]:gap-y-8">
				{#each [1, 2, 3, 4, 5, 6] as n (n)}
					<div class="border-t-2 border-rule pt-3"><h3 class="text-[17px] font-bold">{msg[`toc_${n}_title`]()}</h3><p class="mt-1.5 text-[14.5px] text-muted">{msg[`toc_${n}_text`]()}</p></div>
				{/each}
			</div>
		</section>

		<section class="mt-14 grid items-start gap-5 min-[961px]:mt-22 min-[961px]:grid-cols-2 min-[961px]:gap-14">
			<div>
				<h2 class="text-[25px] font-bold tracking-[-0.02em] [text-wrap:balance] min-[961px]:text-[30px]">{m.checked_title()}</h2>
				<p class="mt-3 max-w-[52ch] text-[16px] text-muted">{m.checked_text()}</p>
			</div>
			<table class="ev">
				<caption class="sr-only">{m.recon_caption()}</caption>
				<tbody>
					<tr><td class="!pl-0">{m.checked_row_journal()}</td><td class="r num"><Signed value={r.journal} cents /></td></tr>
					<tr><td class="!pl-0">{m.checked_row_cg()}</td><td class="r num"><Signed value={r.coingecko} cents /></td></tr>
					<tr><td class="!pl-0 text-muted">{m.checked_row_part_unknown()}</td><td class="r num text-muted">{usd(r.unknown, { cents: true })}</td></tr>
					<tr><td class="!pl-0 text-muted">{m.checked_row_part_method()}</td><td class="r num text-muted">{usd(r.method + r.within, { cents: true, signed: true })}</td></tr>
					<tr class="total"><td class="!pl-0">{m.checked_row_diff()}</td><td class="r num">{usd(r.diff, { cents: true })}</td></tr>
				</tbody>
			</table>
		</section>

		<div class="pb-6"><Attribution sample /></div>
	</div>
</main>

<style>
	.ev { width: 100%; border-collapse: collapse; }
	.ev th { padding: 6px; border-bottom: 1px solid var(--color-rule); text-align: left; font-size: 11.5px; font-weight: 700; font-stretch: 78%; letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-muted); }
	.ev td { padding: 8px 6px; border-bottom: 1px solid var(--color-border); font-size: 13.5px; vertical-align: middle; }
	.ev .r { text-align: right; }
	.ev tr.total td { border-top: 1px solid var(--color-rule); border-bottom: 0; font-weight: 700; }
	.ev th:first-child, .ev td:first-child { padding-left: 0; }
	@media (max-width: 960px) { .hide-sm { display: none; } }
</style>
