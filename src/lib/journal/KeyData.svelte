<script>
	import { Check, Copy, ExternalLink } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { dateRange, duration, shortAddress, usd, int } from '#lib/f.js';
	import { evidenceLabel, plain, say } from '#lib/phrase.js';
	import { patternPath, solscanAccount, walletPath, withParams, WINDOWS } from '#lib/url.js';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Segmented from '#lib/ui/Segmented.svelte';
	import Signed from '#lib/ui/Signed.svelte';
	import { exhibits } from '#lib/view/findings.js';
	import { reconView } from '#lib/view/recon.js';

	// The key-data rail: wallet, window, the headline numbers in a definition list opened by the ink rule, and the findings index.
	// Every number is read from the journal; while stage 1 is still arriving the findings index shows only what is known.
	let { address, journal, days, currentId = null, onshare = undefined, mode = 'journal' } = $props();
	let copied = $state(false);
	const ex = $derived(journal ? exhibits(journal) : []);
	const maxN = $derived(Math.max(1, ...ex.map((e) => e.pattern.n)));
	const s = $derived(journal?.summary);
	const r = $derived(journal ? reconView(journal) : null);
	const buys = $derived(journal ? journal.positions.reduce((/** @type {number} */ a, /** @type {any} */ p) => a + p.buys, 0) : 0);
	const sells = $derived(journal ? journal.positions.reduce((/** @type {number} */ a, /** @type {any} */ p) => a + p.sells, 0) : 0);
	const notCounted = $derived(s ? s.positionsPartial + s.positionsUncertain : 0);

	async function copy() {
		try {
			await navigator.clipboard.writeText(address);
		} catch {
			const t = document.createElement('textarea');
			t.value = address;
			document.body.append(t);
			t.select();
			document.execCommand('copy');
			t.remove();
		}
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}
</script>

<div>
	<div class="flex items-center gap-1">
		<span class="mr-1 font-mono text-[15px]" title={address}>{shortAddress(address)}</span>
		<IconButton label={copied ? m.copied() : m.copy_address()} onclick={copy} class="!size-7 text-muted">{#if copied}<Check size={15} />{:else}<Copy size={15} />{/if}</IconButton>
		<IconButton label={m.open_solscan()} href={solscanAccount(address)} external class="!size-7 text-muted"><ExternalLink size={15} /></IconButton>
	</div>
	<div class="mt-1.5 flex items-center justify-between gap-2 text-[13px] text-muted">
		<span class="tabular-nums">{journal ? dateRange(journal.window.from, journal.window.to) : ' '}</span>
		{#if mode === 'journal'}
			<Segmented label={m.window_label()} items={WINDOWS.map((d) => ({ label: d === 30 ? m.window_30() : m.window_90(), current: d === days, href: withParams(page.url, { days: d === 90 ? null : String(d) }) }))} />
		{:else}
			<span class="tabular-nums">{m.window_days_other({ n: days })}</span>
		{/if}
	</div>
</div>

<dl class="grid max-[960px]:grid-cols-2 max-[960px]:gap-x-4">
	<div class="flex items-baseline justify-between gap-3 border-t-2 border-rule border-b border-b-border py-2 max-[960px]:grid max-[960px]:gap-0">
		<dt class="text-[13px] text-muted">{m.kd_realized()}</dt>
		<dd class="text-right text-[24px] font-[750] tracking-[-0.01em] max-[960px]:text-left max-[960px]:text-[22px]">{#if s}<Signed value={s.realizedUsd} />{:else}<span class="inline-block h-6 w-24 animate-[pulse-soft_1.4s_ease-in-out_infinite] rounded-sm bg-tint align-middle"></span>{/if}</dd>
	</div>
	<div class="flex items-baseline justify-between gap-3 border-t-2 border-rule max-[960px]:border-t-2 min-[961px]:border-t-0 border-b border-b-border py-2 max-[960px]:grid max-[960px]:gap-0">
		<dt class="text-[13px] text-muted">{m.kd_positions()}</dt>
		<dd class="text-right text-[14px] font-[650] tabular-nums max-[960px]:text-left">
			{#if s}{int(s.positionsClosed)}<small class="block text-small font-normal text-muted">{m.kd_positions_detail({ won: s.positionsWon, lost: s.positionsLost })}{#if s.positionsFlat} · {m.kd_positions_flat({ n: s.positionsFlat })}{/if}{#if s.positionsOpen} · {m.kd_positions_open({ n: s.positionsOpen })}{/if}</small>{:else}…{/if}
		</dd>
	</div>
	<div class="flex items-baseline justify-between gap-3 border-b border-border py-2 max-[960px]:grid max-[960px]:gap-0">
		<dt class="text-[13px] text-muted">{m.kd_trades()}</dt>
		<dd class="text-right text-[14px] font-[650] tabular-nums max-[960px]:text-left">{#if s}{int(s.trades)}<small class="block text-small font-normal text-muted">{m.kd_trades_detail({ buys: int(buys), sells: int(sells) })}</small>{:else}…{/if}</dd>
	</div>
	<div class="flex items-baseline justify-between gap-3 border-b border-border py-2 max-[960px]:grid max-[960px]:gap-0">
		<dt class="text-[13px] text-muted">{m.kd_hold()}</dt>
		<dd class="text-right text-[14px] font-[650] tabular-nums max-[960px]:text-left">{s ? duration(s.medianHoldSeconds) : '…'}</dd>
	</div>
	<div class="flex items-baseline justify-between gap-3 border-b border-border py-2 max-[960px]:col-span-full max-[960px]:grid max-[960px]:gap-0">
		<dt class="text-[13px] text-muted">{m.kd_recon()}</dt>
		<dd class="text-right text-[13px] font-[650] max-[960px]:text-left">
			{#if r}<a class="text-accent underline decoration-[color-mix(in_oklab,var(--color-accent)_45%,transparent)]" href="{walletPath(address)}#reconciliation">{r.matches ? m.kd_recon_match() : m.kd_recon_gap({ usd: usd(Math.abs(r.diff)) })}</a>{:else}…{/if}
		</dd>
	</div>
	{#if notCounted}
		<div class="col-span-full flex items-baseline justify-between gap-3 border-b border-border py-2 text-[13px] text-muted"><dt class="sr-only">{m.kd_not_counted({ n: notCounted })}</dt><dd>{m.kd_not_counted({ n: notCounted })}</dd></div>
	{/if}
</dl>

{#if ex.length}
	<div class="max-[960px]:hidden">
		<h2 class="mb-2.5 text-small font-[750] tracking-[0.06em] text-muted uppercase [font-stretch:75%]">{mode === 'pattern' ? m.other_findings() : m.findings()}</h2>
		<nav aria-label={m.findings()} class="grid gap-0.5">
			{#each ex as e (e.id)}
				{@const cur = e.id === currentId}
				<a href={patternPath(address, e.id)} aria-current={cur ? 'true' : undefined} class="-mx-2 grid grid-cols-[34px_minmax(0,1fr)] gap-x-2 gap-y-0.5 rounded-sm p-2 no-underline hover:bg-tint {cur ? 'bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]' : ''}">
					<span class="pt-px text-[12px] font-[750] text-muted [font-stretch:75%]">{m.finding_short({ n: e.number })}</span>
					<span class="text-[13.5px] leading-[1.3] font-semibold">{plain(say(e, journal).title)}</span>
					<span class="col-start-2 flex items-center gap-2 text-[11.5px] text-muted">
						<span class="flex h-1 flex-1 rounded-sm bg-border"><i class="block h-1 rounded-sm bg-data-ink" style:width="{(e.pattern.n / maxN) * 100}%"></i></span>
						<span class="tabular-nums">{evidenceLabel(e.unit, e.pattern.n)}</span>
					</span>
				</a>
			{/each}
		</nav>
	</div>
{/if}

{#if onshare}
	<div class="max-[960px]:hidden">
		<Button variant="quiet" size="sm" class="w-full" href={withParams(page.url, { modal: 'share' })} data-sveltekit-replacestate data-sveltekit-reset="false">{m.share_key()}</Button>
	</div>
{/if}
