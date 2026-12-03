// CSV of the evidence behind a finding, so a judge can open the numbers in a spreadsheet. Pure.

/** Quotes a cell and defuses spreadsheet formulas @param {unknown} v */
export function cell(v) {
	let s = v === null || v === undefined ? '' : String(v);
	if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
	return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** @param {(string | number | null | undefined)[][]} rows */
export const toCsv = (rows) => rows.map((r) => r.map(cell).join(',')).join('\n') + '\n';

/** @param {import('#lib/types.js').Position[]} ps */
export function positionsCsv(ps) {
	return toCsv([
		['symbol', 'mint', 'status', 'quality', 'cost_usd', 'proceeds_usd', 'realized_usd', 'return', 'hold_seconds', 'buys', 'sells', 'first_tx'],
		...ps.map((p) => [p.symbol, p.mint, p.status, p.quality, p.cost, p.proceeds, p.realized, p.returnPct, p.holdSeconds, p.buys, p.sells, p.txs[0]])
	]);
}

/** @param {import('#lib/types.js').SellRecord[]} ss */
export function sellsCsv(ss) {
	return toCsv([
		['symbol', 'mint', 'time_utc', 'sold_usd', 'sell_price', 'change_24h', 'change_7d', 'tx'],
		...ss.map((s) => [s.symbol, s.mint, new Date(s.time * 1000).toISOString(), s.usd, s.price, s.after.h24.changePct, s.after.d7.changePct, s.tx])
	]);
}
