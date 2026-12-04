// What each exhibit draws, as plain data with its visible text already formatted. The chart components only place it; the
// share card draws the same data; and a test checks that every number in an exhibit's title appears in this data, so a title
// can never claim a measure or a horizon its figure does not show.
import * as msg from '#lib/paraglide/messages.js';
import { evidenceLabel } from '#lib/phrase.js';
import { describe, sellsWithPrice } from '#lib/view/findings.js';
import { pct, share, usd } from './f.js';

/** @type {Record<string, (p?: any) => string>} */
const m = /** @type {any} */ (msg);

/**
 * @typedef {{ id: string, label: string, sub: string, value: number, valueText: string, emphasised: boolean }} BarRow
 * @typedef {{ id: string, label: string, rate: number | null, rateText: string, k: number, n: number, detail: string, emphasised: boolean }} MeterRow
 * @typedef {{ kind: 'bars', rows: BarRow[], aria: string }
 *   | { kind: 'meters', rows: MeterRow[], aria: string }
 *   | { kind: 'strip', values: { v: number, label: string }[], median: number, medianText: string, higher: number, lower: number, n: number, legendUp: string, legendDown: string, legendTotal: string, aria: string }
 *   | { kind: 'columns', results: { v: number, label: string }[], topK: number, topLabel: string, restLabel: string, aria: string }} Figure
 */

/** @param {BarRow[]} rows */
const barsAria = (rows) => m.bars_aria({ rows: rows.map((r) => m.bars_row_aria({ label: r.label, usd: r.valueText, positions: r.sub })).join('; ') });

/** @param {any[]} buckets @param {string[]} focus @param {(id: string) => string} label @returns {MeterRow[]} */
const meterRows = (buckets, focus, label) =>
	buckets
		.filter((b) => b.n > 0)
		.map((b) => {
			const k = b.won;
			const n = b.won + b.lost;
			return { id: b.id, label: label(b.id), rate: b.winRate, rateText: share(b.winRate), k, n, detail: m.meter_counts({ k, n }), emphasised: focus.includes(b.id) };
		});

/** @param {MeterRow[]} rows */
const metersAria = (rows) => m.meters_aria({ rows: rows.map((r) => m.meter_aria({ label: r.label, rate: r.rateText, k: r.k, n: r.n })).join('; ') });

/** @param {any[]} buckets @param {string | null} focus @param {(id: string) => string} label @returns {BarRow[]} */
const barRows = (buckets, focus, label) =>
	buckets.filter((b) => b.n > 0).map((b) => ({ id: b.id, label: label(b.id), sub: evidenceLabel('positions', b.n), value: b.realized, valueText: usd(b.realized, { signed: true }), emphasised: b.id === focus }));

/** A name for a position in a data table @param {any} p */
const posLabel = (p) => p?.symbol ?? p?.mint?.slice(0, 6) ?? '?';

/**
 * The figure of an exhibit: the measure and horizon its title claims.
 * @param {{ pattern: import('#lib/types.js').Pattern }} ex @param {import('#lib/types.js').Journal} j
 * @param {(t: any) => string} [name] how to print a token (screened); defaults to the raw symbol
 * @returns {Figure}
 */
export function figureOf(ex, j, name = posLabel) {
	const p = ex.pattern;
	const d = describe(p);
	const byId = new Map(j.positions.map((x) => [x.id, x]));
	switch (d.id) {
		case 'age_at_buy': {
			const rows = barRows(p.claim.buckets, d.bucket, (id) => m[`age_short_${id}`]());
			return { kind: 'bars', rows, aria: barsAria(rows) };
		}
		case 'hold_time': {
			// The claim is a win rate, so the figure is a win rate; the dollars per bucket are on the finding page (moneyOf)
			const rows = meterRows(d.buckets, [d.worst.id, d.best.id], (id) => m[`hold_short_${id}`]());
			return { kind: 'meters', rows, aria: metersAria(rows) };
		}
		case 'size': {
			const rows = meterRows(d.groups, [d.small.id, d.large.id], (id) => m[`size_${id}`]());
			return { kind: 'meters', rows, aria: metersAria(rows) };
		}
		case 'streak': {
			const ps = p.evidence.map((id) => byId.get(id)).filter((x) => !!x);
			const won = ps.filter((x) => x.outcome === 'won').length;
			const lost = ps.filter((x) => x.outcome === 'lost').length;
			const g = p.groups ?? [];
			const kWin = g.find((x) => x.label === 'after_win')?.k ?? Math.round((d.afterWin.winRate ?? 0) * d.afterWin.n);
			const kLoss = g.find((x) => x.label === 'after_loss')?.k ?? Math.round((d.afterLoss.winRate ?? 0) * d.afterLoss.n);
			/** @type {MeterRow[]} */
			const rows = [
				{ id: 'w', label: m.streak_after_win(), rate: d.afterWin.winRate, rateText: share(d.afterWin.winRate), k: kWin, n: d.afterWin.n, detail: m.meter_counts({ k: kWin, n: d.afterWin.n }), emphasised: true },
				{ id: 'l', label: m.streak_after_loss(), rate: d.afterLoss.winRate, rateText: share(d.afterLoss.winRate), k: kLoss, n: d.afterLoss.n, detail: m.meter_counts({ k: kLoss, n: d.afterLoss.n }), emphasised: true },
				{ id: 'a', label: m.streak_all(), rate: won + lost ? won / (won + lost) : null, rateText: share(won + lost ? won / (won + lost) : null), k: won, n: won + lost, detail: m.meter_counts({ k: won, n: won + lost }), emphasised: false }
			];
			return { kind: 'meters', rows, aria: metersAria(rows) };
		}
		case 'sells_early': {
			// 24 hours, like the title: the same sells, the same counts, the same median
			const sells = sellsWithPrice(j, p, 'h24');
			const values = sells.map((s) => ({ v: s.after.h24.changePct, label: name({ symbol: s.symbol, mint: s.mint, offensive: byId.get(/** @type {string} */ (s.positionId))?.offensive }) }));
			return {
				kind: 'strip',
				values,
				median: d.median24,
				medianText: m.se_median({ pct: pct(d.median24, { signed: true }) }),
				higher: d.higher24,
				lower: d.lower24,
				n: d.sells,
				legendUp: `${m.se_legend_up()}: ${d.higher24}`,
				legendDown: `${m.se_legend_down()}: ${d.lower24}`,
				legendTotal: m.se_legend_total({ n: d.sells }),
				aria: m.se_aria({ n: d.sells, higher: d.higher24, lower: d.lower24, horizon: m.se_horizon_1(), median: pct(d.median24, { signed: true }) })
			};
		}
		case 'concentration': {
			const results = p.evidence.map((id) => byId.get(id)).filter((x) => !!x).map((x) => ({ v: x.realized, label: name(x) }));
			return {
				kind: 'columns',
				results,
				topK: d.k,
				topLabel: m.conc_top({ usd: usd(d.topGainUsd, { signed: true }), k: d.k, share: share(d.share) }),
				restLabel: m.conc_rest({ usd: usd(d.restRealized, { signed: true }), n: d.restN }),
				aria: m.conc_aria({ n: results.length, k: d.k, topGain: usd(d.topGainUsd), totalGain: usd(d.totalGainUsd) })
			};
		}
	}
}

/** Realized dollars per group for the win-rate findings (hold time, size), shown on their finding page as context
 * @param {{ pattern: import('#lib/types.js').Pattern }} ex @returns {{ title: string, figure: Figure } | null} */
export function moneyOf(ex) {
	const d = describe(ex.pattern);
	if (d.id === 'hold_time') {
		const rows = barRows(d.buckets, null, (id) => m[`hold_short_${id}`]());
		return { title: m.hold_money_title(), figure: { kind: 'bars', rows, aria: barsAria(rows) } };
	}
	if (d.id === 'size') {
		const rows = barRows(d.groups, null, (id) => m[`size_${id}`]());
		return { title: m.size_money_title(), figure: { kind: 'bars', rows, aria: barsAria(rows) } };
	}
	return null;
}

/** Every piece of text the figure shows (labels, values, legends), for the title test @param {Figure} f */
export function figureTexts(f) {
	switch (f.kind) {
		case 'bars': return f.rows.flatMap((r) => [r.label, r.sub, r.valueText]);
		case 'meters': return f.rows.flatMap((r) => [r.label, r.rateText, r.detail]);
		case 'strip': return [f.medianText, f.legendUp, f.legendDown, f.legendTotal];
		case 'columns': return [f.topLabel, f.restLabel];
	}
}
