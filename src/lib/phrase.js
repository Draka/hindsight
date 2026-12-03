// Turns the numbers of a finding into sentences, in the current language. The numbers and the choice of sentence come from
// view/findings.js (tested); this file only picks the message and fills it in.
// Markers: a figure that carries its own colour is wrapped in F, a count in B. Rich.svelte renders them; plain() strips them.
import * as msg from '#lib/paraglide/messages.js';
import { getLocale } from '#lib/paraglide/runtime.js';
import { median } from '#lib/journal/stats.js';
import { describe, EVIDENCE_UNIT, quartiles, sellsWithPrice } from '#lib/view/findings.js';
import { BIG_VOLUME_SHARE, LOW_LIQUIDITY_USD } from '#lib/view/positions.js';
import { int, pct, share, usd } from './f.js';

/** @type {Record<string, (p?: any) => string>} */
const m = /** @type {any} */ (msg);

export const MARK = { b0: '', b1: '', f0: '', f1: '' };
const B = (/** @type {string | number} */ x) => `${MARK.b0}${x}${MARK.b1}`;
const F = (/** @type {string} */ x) => `${MARK.f0}${x}${MARK.f1}`;
/** @param {string} s */
export const plain = (s) => s.replace(/[-]/g, '');

/** Plural by the _one / _other keys @param {string} base @param {number} n @param {Record<string, any>} [params] */
export function pl(base, n, params = {}) {
	const cat = new Intl.PluralRules(getLocale()).select(n) === 'one' ? 'one' : 'other';
	return m[`${base}_${cat}`]({ n, ...params });
}

/** "12 positions", "41 sells", "37 pairs" @param {string} unit @param {number} n */
export const evidenceLabel = (unit, n) => pl(`evidence_${unit}`, n);
/** "See the 12 positions" @param {string} unit @param {number} n */
export const seeLabel = (unit, n) => pl(`see_${unit}`, n);

/** @param {string} id */
const ageLabel = (id) => m[`age_${id}`]();
/** @param {string} id */
const holdLabel = (id) => m[`hold_${id}`]();

/**
 * Everything a finding says about itself.
 * @param {ReturnType<typeof import('#lib/view/findings.js').exhibits>[number]} ex
 * @param {import('#lib/types.js').Journal} j
 * @returns {{ title: string, lede: string, sub: string, tone: 'gain' | 'loss' | 'flat', basisNote: string | null }}
 */
export function say(ex, j) {
	const d = describe(ex.pattern);
	switch (d.id) {
		case 'age_at_buy': {
			const bucket = ageLabel(d.bucket);
			const pool = d.basis === 'pool_age';
			const tone = d.realized < 0 ? 'loss' : 'gain';
			const key = `age_title_${d.variant}_${pool ? 'pool' : 'token'}`;
			return {
				title: m[key]({ bucket, usd: F(usd(Math.abs(d.realized))) }),
				lede: m[pool ? 'age_lede_pool' : 'age_lede_token']({ n: B(d.n), total: B(d.total), bucket, lost: B(d.lost), restN: B(d.restN), restRate: B(share(d.restWinRate)), rate: B(share(d.winRate)) }),
				sub: m[pool ? 'age_sub_pool' : 'age_sub_token'](),
				tone,
				basisNote: m[pool ? 'age_basis_pool' : 'age_basis_token']()
			};
		}
		case 'sells_early': {
			const has7 = d.d7 !== null;
			const delta = has7 ? /** @type {any} */ (d.d7).deltaUsd : d.deltaUsd24;
			const d7 = has7 ? m.se_lede_d7({ median7: pct(d.d7?.median, { signed: true }), higher: d.d7?.higher, lower: d.d7?.lower, n: d.d7?.n }) : '';
			const title = { sold_early: 'se_title_early', sold_well: 'se_title_well', even: 'se_title_even' }[d.variant];
			const lede = { sold_early: 'se_lede_early', sold_well: 'se_lede_well', even: 'se_lede_even' }[d.variant];
			return {
				title: m[title]({ higher: d.higher24, lower: d.lower24, sells: d.sells }),
				lede: m[lede]({ median24: B(pct(d.median24, { signed: true })), d7, usd: B(usd(Math.abs(delta))), horizon: m[has7 ? 'se_horizon_7' : 'se_horizon_1']() }),
				sub: m[has7 ? 'se_sub_7' : 'se_sub_24'](),
				tone: d.variant === 'sold_early' ? 'gain' : d.variant === 'sold_well' ? 'loss' : 'flat',
				basisNote: null
			};
		}
		case 'concentration': {
			const ps = ex.pattern.evidence.map((id) => j.positions.find((p) => p.id === id)).filter((p) => !!p);
			const med = median(ps.map((p) => /** @type {any} */ (p).realized)) ?? 0;
			return {
				title: m.conc_title({ k: d.k, share: F(share(d.share)) }),
				lede: m.conc_lede({ k: B(d.k), winners: B(d.winners), topGain: B(usd(d.topGainUsd)), totalGain: B(usd(d.totalGainUsd)), restN: B(d.restN), restRealized: B(usd(d.restRealized, { signed: true })), median: B(usd(med, { signed: true })) }),
				sub: m.conc_sub(),
				tone: 'flat',
				basisNote: null
			};
		}
		case 'streak': {
			const title = { worse_after_loss: 'streak_title_worse', better_after_loss: 'streak_title_better', even: 'streak_title_even' }[d.variant];
			return {
				title: m[title]({ loss: share(d.afterLoss.winRate), win: share(d.afterWin.winRate) }),
				lede: m.streak_lede({ nw: B(d.afterWin.n), nl: B(d.afterLoss.n) }),
				sub: m.streak_sub(),
				tone: 'flat',
				basisNote: null
			};
		}
		case 'hold_time': {
			const w = d.worst, b = d.best;
			return {
				title: m.hold_title({ worst: holdLabel(w.id), best: holdLabel(b.id), worstRate: share(w.winRate), bestRate: share(b.winRate) }),
				lede: m.hold_lede({ best: holdLabel(b.id), bestRate: B(share(b.winRate)), bestN: B(b.n), worst: holdLabel(w.id), worstRate: B(share(w.winRate)), worstN: B(w.n) }),
				sub: m.hold_sub(),
				tone: 'flat',
				basisNote: null
			};
		}
		case 'size': {
			const title = { better_when_larger: 'size_title_better', worse_when_larger: 'size_title_worse', even: 'size_title_even' }[d.variant];
			const r = (/** @type {any} */ g) => m.size_range({ min: usd(g.minCost), max: usd(g.maxCost) });
			return {
				title: m[title]({ large: share(d.large.winRate), small: share(d.small.winRate) }),
				lede: m.size_lede({ smallRange: B(r(d.small)), midRange: B(r(d.groups[1] ?? d.small)), largeRange: B(r(d.large)) }),
				sub: m.size_sub(),
				tone: 'flat',
				basisNote: null
			};
		}
	}
}

/** @param {{ pattern: import('#lib/types.js').Pattern, unit: string }} ex */
export const sourceLine = (ex) => m[ex.pattern.id === 'sells_early' ? 'source_ohlcv' : 'source_line']({ evidence: evidenceLabel(ex.unit, ex.pattern.n) });

/** Short plain title for lists, the OG tags and the card @param {Parameters<typeof say>[0]} ex @param {import('#lib/types.js').Journal} j */
export const titleText = (ex, j) => plain(say(ex, j).title);

/** @param {import('#lib/view/positions.js').ageParts extends (...a: any) => infer R ? R : never} parts */
export function ageText(parts) {
	if (parts.kind === 'unknown') return null;
	return m[`unit_${parts.unit}`]({ n: parts.n });
}

/** One counter-evidence line @param {{ key: string, [k: string]: any }} c @returns {{ label: string, value: string }} */
export function counterLine(c) {
	const H = (/** @type {string} */ h) => m[`horizon_${h}`]();
	switch (c.key) {
		case 'age_focus_won': return { label: m.counter_age_focus_won(), value: m.counter_age_focus_won_v({ won: c.won, n: c.n }) };
		case 'age_best': return { label: m.counter_age_best(), value: m.counter_age_best_v({ symbol: c.symbol ?? '?', usd: usd(c.realized, { signed: true }) }) };
		case 'age_unknown': return { label: m.counter_age_unknown(), value: int(c.n) };
		case 'sells_other_way': return { label: m[c.early ? 'counter_sells_other_way_early' : 'counter_sells_other_way_well']({ horizon: H(c.horizon) }), value: m.counter_sells_other_way_v({ count: c.count, of: c.of }) };
		case 'sells_best_exit': return { label: m[c.early ? 'counter_sells_best_exit_early' : 'counter_sells_best_exit_well'](), value: m.counter_sells_best_exit_v({ symbol: c.symbol ?? '?', pct: pct(c.changePct, { signed: true }), horizon: H(c.horizon) }) };
		case 'sells_unpriced': return { label: m.counter_sells_unpriced(), value: int(c.n) };
		case 'conc_other_winners': return { label: m.counter_conc_other_winners(), value: m.counter_conc_other_winners_v({ n: c.n, usd: usd(c.usd, { signed: true }) }) };
		case 'conc_worst': return { label: m.counter_conc_worst(), value: m.counter_conc_worst_v({ symbol: c.symbol ?? '?', usd: usd(c.usd, { signed: true }) }) };
		case 'conc_total': return { label: m.counter_conc_total(), value: usd(c.usd, { signed: true }) };
		case 'streak_small_group': return { label: m.counter_streak_small_group(), value: int(c.n) };
		case 'streak_money': return { label: m.counter_streak_money(), value: m.counter_streak_money_v({ win: usd(c.win, { signed: true }), loss: usd(c.loss, { signed: true }) }) };
		case 'hold_smallest': return { label: m.counter_hold_smallest(), value: m.counter_hold_smallest_v({ label: m[`hold_short_${c.id}`](), n: c.n }) };
		case 'hold_worst_money': return { label: m.counter_hold_worst_money(), value: usd(c.usd, { signed: true }) };
		case 'size_money': return { label: m.counter_size_money(), value: m.counter_size_money_v({ small: usd(c.small, { signed: true }), large: usd(c.large, { signed: true }) }) };
		case 'size_smallest': return { label: m.counter_size_smallest(), value: int(c.n) };
		default: return { label: c.key, value: '' };
	}
}

/** Money chips thresholds spelled out for the footnote */
export const chipsNote = () => m.chips_note({ liq: usd(LOW_LIQUIDITY_USD, { compact: true }), vol: share(BIG_VOLUME_SHARE) });

/** Why there is no price after a sell @param {string | null | undefined} reason */
export const afterReason = (reason) => (m[`after_reason_${reason}`] ?? m.after_reason_unknown)();

/** Notes about the data, translated by code; unknown codes keep the engine's English text @param {import('#lib/types.js').Note} n */
export const noteText = (n) => (m[`note_${n.code}`] ? m[`note_${n.code}`]() : n.text);

export { EVIDENCE_UNIT, quartiles, sellsWithPrice };
