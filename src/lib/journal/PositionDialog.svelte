<script>
	import { ExternalLink } from '@lucide/svelte';
	import { page } from '$app/state';
	import { m } from '#lib/paraglide/messages.js';
	import { amount, dateTime, duration, price, usd } from '#lib/f.js';
	import { pl, tokenName } from '#lib/phrase.js';
	import { solscanToken, solscanTx } from '#lib/url.js';
	import Modal from '#lib/ui/Modal.svelte';
	import Signed from '#lib/ui/Signed.svelte';
	import { counts } from '#lib/view/positions.js';
	import ContextChips from './ContextChips.svelte';

	// One position's swaps, each one checkable against Solscan: side, token amount, USD value, the price they imply and the
	// transaction. A sell that closed this position and also opened a partial row shows only the part that belongs here.
	let { position: p, journal, onclose } = $props();
	/** @type {Record<string, any>} */
	const msg = m;
	const reveal = $derived(page.url.searchParams.get('names') === '1');
	const nm = $derived(tokenName(p, reveal, 32));
	const legs = $derived(
		[...(p.legs ?? [])]
			.sort((a, b) => a.time - b.time)
			.map((l) => (p.split && p.split.id === l.id ? { ...l, amount: p.split.amount, usd: p.split.usd, full: l } : { ...l, full: null }))
	);
	const ok = $derived(counts(p));
	const text = $derived(m.position_text({ buys: pl('position_buys', p.buys, { n: p.buys }), sells: pl('position_sells', p.sells, { n: p.sells }) }));
</script>

<Modal title={m.position_title({ symbol: nm.text })} {text} {onclose}>
	{#if !ok}
		<p class="mb-3 rounded-sm bg-risk-soft px-2.5 py-2 text-meta text-risk">{m.position_not_counted({ reason: msg[`reason_${p.incompleteReason}`]?.() ?? '' })}</p>
	{/if}
	<dl class="grid grid-cols-2 gap-x-6 text-table max-[480px]:grid-cols-1">
		{#each [[m.position_cost(), ok || p.cost > 0 ? usd(p.cost, { cents: true }) : '–'], [m.position_proceeds(), usd(p.proceeds, { cents: true })], [m.position_held(), p.status === 'open' ? m.result_open() : duration(p.holdSeconds)], [m.position_first_buy(), usd(p.firstBuyUsd)]] as [k, v] (k)}
			<div class="flex justify-between border-b border-border py-1.5"><dt class="text-muted">{k}</dt><dd class="font-[650] tabular-nums">{v}</dd></div>
		{/each}
		<div class="col-span-2 flex justify-between border-b border-border py-1.5 max-[480px]:col-span-1"><dt class="text-muted">{m.position_result()}</dt><dd class="font-bold">{#if ok && p.status !== 'open'}<Signed value={p.realized} outcome={p.outcome} glyph cents />{:else}<span class="text-muted">{ok ? m.result_open() : m.result_not_counted()}</span>{/if}</dd></div>
	</dl>
	{#if p.status === 'open' && p.openAmount > 0}
		<p class="mt-2 text-meta text-muted">{m.position_unrealized({ amount: amount(p.openAmount), usd: p.unrealizedUsd === null || p.unrealizedUsd === undefined ? '–' : usd(p.unrealizedUsd, { signed: true }) })}</p>
	{/if}
	{#if p.context}
		<h3 class="mt-4 mb-1.5 text-small font-[750] tracking-[0.06em] text-muted uppercase [font-stretch:75%]">{m.position_context()}</h3>
		<ContextChips position={p} now={journal.generatedAt} />
	{/if}
	<table class="legs mt-4">
		<caption class="sr-only">{m.position_caption()}</caption>
		<thead><tr><th scope="col">{m.position_th_side()}</th><th scope="col" class="r">{m.position_th_amount()}</th><th scope="col" class="r">{m.position_th_usd()}</th><th scope="col" class="r">{m.position_th_price()}</th><th scope="col" class="r"><span class="sr-only">{m.position_th_tx()}</span></th></tr></thead>
		<tbody>
			{#each legs as t (t.id)}
				<tr>
					<td><b class="font-[650]">{t.side === 'buy' ? m.position_buy() : m.position_sell()}</b><span class="block text-small text-muted tabular-nums">{dateTime(t.time)}</span></td>
					<td class="r num">{amount(t.amount)}{#if t.full}<span class="block text-small text-muted">{m.lane_of({ usd: amount(t.full.amount) })}</span>{/if}</td>
					<td class="r num">{usd(t.usd, { cents: true })}</td>
					<td class="r num">{price(t.amount > 0 ? t.usd / t.amount : null)}</td>
					<td class="r"><a href={solscanTx(t.tx)} target="_blank" rel="noopener" class="inline-flex min-h-6 items-center gap-1 font-mono text-small text-accent underline" aria-label="{m.position_tx()}: {t.tx.slice(0, 8)}">{t.tx.slice(0, 4)}…<ExternalLink size={13} /></a></td>
				</tr>
			{/each}
		</tbody>
	</table>
	{#if p.split?.partialRow}<p class="mt-2 text-meta text-muted">{m.position_split({ usd: usd(p.split.usd, { cents: true }) })}</p>{/if}
	<p class="mt-2 text-meta text-muted">{m.position_sum({ cost: usd(p.cost, { cents: true }), proceeds: usd(p.proceeds, { cents: true }) })}</p>
	<p class="mt-3 text-small text-muted">{m.position_mint()}: <a class="font-mono text-accent underline" href={solscanToken(p.mint)} target="_blank" rel="noopener">{p.mint.slice(0, 6)}…{p.mint.slice(-4)}</a></p>
</Modal>

<style>
	.legs { width: 100%; border-collapse: collapse; }
	.legs th { padding: 6px 8px 4px; border-bottom: 1px solid var(--color-rule); text-align: left; font-size: 11.5px; font-weight: 700; font-stretch: 78%; letter-spacing: 0.05em; text-transform: uppercase; color: var(--color-muted); white-space: nowrap; }
	.legs td { padding: 7px 8px; border-bottom: 1px solid var(--color-border); font-size: var(--text-meta); vertical-align: baseline; }
	.legs th:first-child, .legs td:first-child { padding-left: 0; }
	.legs th:last-child, .legs td:last-child { padding-right: 0; }
	.legs .r { text-align: right; }
	@media (max-width: 480px) { .legs th, .legs td { padding-left: 4px; padding-right: 4px; } }
</style>
