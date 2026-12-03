// Builders for tiny hand-made cases
import { SOL_MINT, USDC_MINT } from '../../src/lib/journal/constants.js';

export const T0 = 1_790_000_000;
export const A = 'TokenAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
export const B = 'TokenBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB';
export const C = 'TokenCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC';
export { SOL_MINT, USDC_MINT };

let seq = 0;
/**
 * A raw trade row as the API returns it.
 * @param {{ from: string, to: string, fromAmt: number, toAmt: number, fromUsd?: number, toUsd?: number, t?: number, tx?: string, ix?: number, block?: number, pool?: string, dex?: string, anomalous?: boolean, kind?: string }} o
 */
export function trade(o) {
	const tx = o.tx ?? `tx${++seq}`;
	const t = o.t ?? T0;
	const ix = o.ix ?? 0;
	const block = o.block ?? 100;
	const fromUsd = o.fromUsd ?? o.toUsd ?? 0;
	const toUsd = o.toUsd ?? o.fromUsd ?? 0;
	return {
		id: `solana_${block}_${tx}_${ix}_${t}`,
		type: 'trade',
		attributes: {
			pool_address: o.pool ?? 'POOL1',
			pool_dex: o.dex ?? 'pumpswap',
			block_number: block,
			block_timestamp: new Date(t * 1000).toISOString().replace('.000Z', 'Z'),
			tx_hash: tx,
			tx_from_address: 'WALLET',
			kind: o.kind ?? 'buy',
			from_token_address: o.from,
			to_token_address: o.to,
			from_token_amount: String(o.fromAmt),
			to_token_amount: String(o.toAmt),
			price_from_in_usd: String(o.fromAmt ? fromUsd / o.fromAmt : 0),
			price_to_in_usd: String(o.toAmt ? toUsd / o.toAmt : 0),
			volume_in_usd: String(fromUsd),
			is_anomalous: o.anomalous ?? false
		}
	};
}

/** Buy `amt` of `mint` for `usd` paid in SOL @param {string} mint @param {number} amt @param {number} usd @param {number} t @param {object} [extra] */
export const buy = (mint, amt, usd, t, extra = {}) => trade({ from: SOL_MINT, to: mint, fromAmt: usd / 100, toAmt: amt, fromUsd: usd, toUsd: usd, t, ...extra });
/** Sell `amt` of `mint` for `usd` received in SOL @param {string} mint @param {number} amt @param {number} usd @param {number} t @param {object} [extra] */
export const sell = (mint, amt, usd, t, extra = {}) => trade({ from: mint, to: SOL_MINT, fromAmt: amt, toAmt: usd / 100, fromUsd: usd, toUsd: usd, t, ...extra });

/** A normalized leg @param {Partial<import('../../src/lib/types.js').Leg>} o @returns {import('../../src/lib/types.js').Leg} */
export function leg(o) {
	const amount = o.amount ?? 100;
	const usd = o.usd ?? 100;
	return {
		id: o.id ?? `leg${++seq}`, tx: o.tx ?? `tx${seq}`, time: o.time ?? T0, mint: o.mint ?? A, side: o.side ?? 'buy', amount, usd, price: usd / amount,
		pool: o.pool ?? 'POOL1', dex: o.dex ?? 'pumpswap', anomalous: false, quote: SOL_MINT, block: o.block ?? 100, ix: o.ix ?? 0
	};
}

/** @param {Partial<import('../../src/lib/types.js').Position>} o @returns {import('../../src/lib/types.js').Position} */
export function position(o) {
	const realized = o.realized ?? 0;
	const cost = o.cost ?? 100;
	const id = o.id ?? `p${++seq}`;
	return /** @type {any} */ ({
		id, mint: o.mint ?? id, symbol: 'T', name: 'T', status: 'closed', quality: 'complete', incompleteReason: null, cost, proceeds: cost + realized, realized,
		returnPct: realized / cost, outcome: realized > 0 ? 'won' : realized < 0 ? 'lost' : 'flat', holdSeconds: 600, buys: 1, sells: 1, amountBought: 1, amountSold: 1,
		openAmount: 0, openCost: 0, surplusAmount: 0, firstTime: T0, firstBuyTime: T0, closeTime: T0 + 600, lastSellTime: T0 + 600, firstBuyId: null, firstBuyUsd: cost,
		pool: null, dex: null, buyIds: [], sellIds: [], txs: [], medianSellPrice: null, context: null, ...o
	});
}
