<script>
	import { ExternalLink } from '@lucide/svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { dateTime, duration, usd } from '#lib/f.js';
	import { solscanToken, solscanTx } from '#lib/url.js';
	import Modal from '#lib/ui/Modal.svelte';
	import Signed from '#lib/ui/Signed.svelte';
	import { counts } from '#lib/view/positions.js';
	import ContextChips from './ContextChips.svelte';

	// One position's trades with a Solscan link for every transaction. Leg ids are `solana_<block>_<tx>_<ix>_<time>:<side>`.
	let { position: p, journal, onclose } = $props();
	/** @type {Record<string, any>} */
	const msg = m;
	const trades = $derived(
		[...p.buyIds.map((/** @type {string} */ id) => ({ id, side: 'buy' })), ...p.sellIds.map((/** @type {string} */ id) => ({ id, side: 'sell' }))]
			.map((l) => {
				const [, , tx, , time] = l.id.split(':')[0].split('_');
				return { ...l, tx, time: Number(time) };
			})
			.sort((a, b) => a.time - b.time)
	);
	const ok = $derived(counts(p));
</script>

<Modal title={m.position_title({ symbol: p.symbol ?? p.mint })} text={m.position_text({ buys: p.buys, sells: p.sells })} {onclose}>
	{#if !ok}
		<p class="mb-3 rounded-sm bg-risk-soft px-2.5 py-2 text-[13px] text-risk">{m.position_not_counted({ reason: msg[`reason_${p.incompleteReason}`]?.() ?? '' })}</p>
	{/if}
	<dl class="grid grid-cols-2 gap-x-6 text-[14px]">
		{#each [[m.position_cost(), usd(p.cost)], [m.position_proceeds(), usd(p.proceeds)], [m.position_held(), p.status === 'open' ? m.result_open() : duration(p.holdSeconds)], [m.position_first_buy(), usd(p.firstBuyUsd)]] as [k, v] (k)}
			<div class="flex justify-between border-b border-border py-1.5"><dt class="text-muted">{k}</dt><dd class="font-[650] tabular-nums">{v}</dd></div>
		{/each}
		<div class="col-span-2 flex justify-between border-b border-border py-1.5"><dt class="text-muted">{m.position_result()}</dt><dd class="font-bold">{#if ok && p.status !== 'open'}<Signed value={p.realized} glyph cents />{:else}<span class="text-muted">{ok ? m.result_open() : m.result_not_counted()}</span>{/if}</dd></div>
	</dl>
	{#if p.status === 'open' && p.openAmount > 0}
		<p class="mt-2 text-[13px] text-muted">{m.position_unrealized({ amount: p.openAmount.toLocaleString(undefined, { maximumSignificantDigits: 4 }), usd: p.unrealizedUsd === null || p.unrealizedUsd === undefined ? '–' : usd(p.unrealizedUsd, { signed: true }) })}</p>
	{/if}
	{#if p.context}
		<h3 class="mt-4 mb-1.5 text-small font-[750] tracking-[0.06em] text-muted uppercase [font-stretch:75%]">{m.position_context()}</h3>
		<ContextChips position={p} now={journal.generatedAt} />
	{/if}
	<ul class="mt-4 grid">
		{#each trades as t (t.id)}
			<li class="flex items-center justify-between gap-3 border-b border-border py-2 text-[13.5px]">
				<span class="flex items-center gap-2"><span aria-hidden="true" class="inline-block size-[9px] rounded-[1.5px] {t.side === 'buy' ? 'bg-data-ink' : 'border-[1.75px] border-data-ink'}"></span><b class="font-[650]">{t.side === 'buy' ? m.position_buy() : m.position_sell()}</b><span class="text-muted tabular-nums">{dateTime(t.time)}</span></span>
				<a href={solscanTx(t.tx)} target="_blank" rel="noopener" class="inline-flex items-center gap-1 font-mono text-[12px] text-accent underline" aria-label="{m.position_tx()}: {t.tx.slice(0, 8)}">{t.tx.slice(0, 6)}…<ExternalLink size={13} /></a>
			</li>
		{/each}
	</ul>
	<p class="mt-3 text-[12px] text-muted">{m.position_mint()}: <a class="font-mono text-accent underline" href={solscanToken(p.mint)} target="_blank" rel="noopener">{p.mint.slice(0, 6)}…{p.mint.slice(-4)}</a></p>
</Modal>
