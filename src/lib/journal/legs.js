// Turns raw CoinGecko trade rows into wallet-relative legs (DATA.md section 2.3)
import { CASH } from './constants.js';
import { num } from './stats.js';

/**
 * Position of a trade inside its transaction and block, from the id
 * `solana_{block}_{signature}_{ix}_{timestamp}` (a base58 signature has no underscore).
 * @param {string} id
 * @returns {{ block: number, ix: number }}
 */
export function parseTradeId(id) {
	const p = String(id).split('_');
	return { block: Number(p[1]) || 0, ix: Number(p[3]) || 0 };
}

/**
 * Buy/sell legs of the wallet. `kind` is relative to the pool's base token, so it is never used:
 * a non-cash token received is a BUY leg, a non-cash token given is a SELL leg. Token to token gives two legs.
 * Each leg is priced with its own `amount x price` (trade-time USD); when that price is missing and the other side is
 * cash, the cash side's value is used. Anomalous trades are dropped unless asked for. Duplicated ids are dropped.
 * @param {any[]} rows trade rows as returned by the API (`{ id, attributes }`)
 * @param {{ includeAnomalous?: boolean }} [opts]
 * @returns {{ legs: import('#lib/types.js').Leg[], stats: import('#lib/types.js').LegStats }}
 */
export function normalizeTrades(rows, opts = {}) {
	const seen = new Set();
	/** @type {import('#lib/types.js').Leg[]} */
	const legs = [];
	const txs = new Set();
	const stats = { rows: rows.length, duplicates: 0, anomalous: 0, cashOnly: 0, tokenToToken: 0, unpriced: 0, pricedFromQuote: 0, legs: 0, txs: 0 };

	for (const row of rows) {
		if (!row?.id || !row.attributes) continue;
		if (seen.has(row.id)) {
			stats.duplicates++;
			continue;
		}
		seen.add(row.id);
		const a = row.attributes;
		const anomalous = a.is_anomalous === true;
		if (anomalous) {
			stats.anomalous++;
			if (!opts.includeAnomalous) continue;
		}
		const from = a.from_token_address;
		const to = a.to_token_address;
		const fromAmt = num(a.from_token_amount);
		const toAmt = num(a.to_token_amount);
		const fromUsd = fromAmt * num(a.price_from_in_usd);
		const toUsd = toAmt * num(a.price_to_in_usd);
		const time = Date.parse(a.block_timestamp) / 1000;
		if (!from || !to || !Number.isFinite(time)) continue;
		const { block, ix } = parseTradeId(row.id);
		const fromCash = CASH.has(from);
		const toCash = CASH.has(to);
		if (fromCash && toCash) {
			stats.cashOnly++;
			continue;
		}
		if (!fromCash && !toCash) stats.tokenToToken++;

		/** @param {'buy'|'sell'} side @param {string} mint @param {string} quote @param {number} amount @param {number} usd @param {number} otherUsd @param {boolean} otherIsCash */
		const emit = (side, mint, quote, amount, usd, otherUsd, otherIsCash) => {
			let value = usd;
			if (!(value > 0) && otherIsCash && otherUsd > 0) {
				value = otherUsd;
				stats.pricedFromQuote++;
			}
			if (!(amount > 0) || !(value > 0)) {
				stats.unpriced++;
				return;
			}
			legs.push({
				id: `${row.id}:${side}`,
				tx: a.tx_hash,
				time,
				mint,
				side,
				amount,
				usd: value,
				price: value / amount,
				pool: a.pool_address ?? null,
				dex: a.pool_dex ?? null,
				anomalous,
				quote,
				block,
				ix
			});
			txs.add(a.tx_hash);
		};
		if (!fromCash) emit('sell', from, to, fromAmt, fromUsd, toUsd, toCash);
		if (!toCash) emit('buy', to, from, toAmt, toUsd, fromUsd, fromCash);
	}
	legs.sort(compareLegs);
	stats.legs = legs.length;
	stats.txs = txs.size;
	return { legs, stats };
}

/** Chronological, and inside one transaction in instruction order @param {import('#lib/types.js').Leg} a @param {import('#lib/types.js').Leg} b */
export function compareLegs(a, b) {
	return a.time - b.time || a.block - b.block || a.ix - b.ix || (a.side === b.side ? 0 : a.side === 'buy' ? -1 : 1);
}
