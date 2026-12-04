// CSV of the evidence behind a finding, so a judge can open the numbers in a spreadsheet. Pure.
// The symbol column goes through displayName like every other surface: screened names stay hidden unless revealed.
import { displayName } from '../journal/names.js';

/** @typedef {(t: { symbol: string | null, name?: string | null, mint: string }) => string} NameOf */
/** @type {NameOf} */
const defaultName = (t) => displayName(t, { max: 64 }).text;

/** Quotes a cell and defuses spreadsheet formulas @param {unknown} v */
export function cell(v) {
	let s = v === null || v === undefined ? '' : String(v);
	if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?(e[-+]?\d+)?$/i.test(s)) s = "'" + s;
	return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** @param {(string | number | null | undefined)[][]} rows */
export const toCsv = (rows) => rows.map((r) => r.map(cell).join(',')).join('\n') + '\n';

/** @param {import('#lib/types.js').Position[]} ps @param {NameOf} [name] */
export function positionsCsv(ps, name = defaultName) {
	return toCsv([
		['symbol', 'mint', 'status', 'quality', 'cost_usd', 'proceeds_usd', 'realized_usd', 'return', 'hold_seconds', 'buys', 'sells', 'first_tx'],
		...ps.map((p) => [name(p), p.mint, p.status, p.quality, p.cost, p.proceeds, p.realized, p.returnPct, p.holdSeconds, p.buys, p.sells, p.txs[0]])
	]);
}

/** @param {import('#lib/types.js').SellRecord[]} ss @param {NameOf} [name] */
export function sellsCsv(ss, name = defaultName) {
	return toCsv([
		['symbol', 'mint', 'time_utc', 'sold_usd', 'counted_usd', 'sell_price', 'change_24h', 'change_7d', 'tx'],
		...ss.map((s) => [name(s), s.mint, new Date(s.time * 1000).toISOString(), s.usd, s.countedUsd, s.price, s.after.h24.changePct, s.after.d7.changePct, s.tx])
	]);
}
