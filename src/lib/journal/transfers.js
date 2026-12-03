// Wallet transfers, reduced to what the journal needs: tokens that arrived or left outside the wallet's own swaps
import { CASH, NATIVE_SOL } from './constants.js';
import { num } from './stats.js';

/**
 * Rows whose transaction is one of the wallet's trade transactions are the swap's own legs, so they are dropped.
 * Native SOL and cash mints are ignored (not positions). Unresolved amounts come from `amount_raw / 10^decimals`.
 * @param {any[]} rows transfer rows (`{ id, attributes }`)
 * @param {Set<string>} tradeTxs transaction hashes of the trades (all trades, anomalous included)
 * @returns {{ byMint: Record<string, import('#lib/types.js').TransferFlow>, stats: { rows: number, swapLegs: number, external: number, ignored: number, unresolved: number } }}
 */
export function summarizeTransfers(rows, tradeTxs) {
	/** @type {Record<string, import('#lib/types.js').TransferFlow>} */
	const byMint = {};
	const stats = { rows: rows.length, swapLegs: 0, external: 0, ignored: 0, unresolved: 0 };
	const seen = new Set();
	for (const row of rows) {
		const a = row?.attributes;
		if (!a || seen.has(row.id)) continue;
		seen.add(row.id);
		if (tradeTxs.has(a.tx_hash)) {
			stats.swapLegs++;
			continue;
		}
		const mint = a.token_address;
		if (!mint || mint === NATIVE_SOL || CASH.has(mint)) {
			stats.ignored++;
			continue;
		}
		let amount = num(a.amount);
		if (!Number.isFinite(amount)) {
			const raw = num(a.amount_raw);
			const dec = num(a.decimals);
			if (Number.isFinite(raw) && Number.isFinite(dec)) {
				amount = raw / 10 ** dec;
				stats.unresolved++;
			}
		}
		if (!(amount > 0)) {
			stats.ignored++;
			continue;
		}
		const time = Date.parse(a.block_timestamp) / 1000;
		const f = (byMint[mint] ??= { inAmount: 0, outAmount: 0, inCount: 0, outCount: 0, firstIn: null, txs: [] });
		if (a.direction === 'in') {
			f.inAmount += amount;
			f.inCount++;
			if (Number.isFinite(time) && (f.firstIn === null || time < f.firstIn)) f.firstIn = time;
		} else {
			f.outAmount += amount;
			f.outCount++;
		}
		if (f.txs.length < 5) f.txs.push(a.tx_hash);
		stats.external++;
	}
	return { byMint, stats };
}
