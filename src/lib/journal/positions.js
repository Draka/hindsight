// Cycles per token, from a zero holding back to zero (or still open), with average-cost realized PnL inside each cycle
import { DUST_FRACTION, FLAT_FRACTION, FLAT_MIN_USD } from './constants.js';
import { compareLegs } from './legs.js';
import { median } from './stats.js';

/**
 * Same-transaction round trips of one token (bought and sold in one transaction, amounts within dust) are routing hops of a
 * multi-hop swap, not positions. They stay in the reconciliation, which counts every leg like CoinGecko does.
 * @param {import('#lib/types.js').Leg[]} legs
 * @returns {{ trading: import('#lib/types.js').Leg[], hops: import('#lib/types.js').Leg[] }}
 */
export function splitHops(legs) {
	/** @type {Map<string, import('#lib/types.js').Leg[]>} */
	const groups = new Map();
	for (const l of legs) {
		const k = `${l.tx}|${l.mint}`;
		const g = groups.get(k);
		if (g) g.push(l);
		else groups.set(k, [l]);
	}
	/** @type {Set<string>} */
	const hopIds = new Set();
	for (const g of groups.values()) {
		const buys = g.filter((l) => l.side === 'buy');
		const sells = g.filter((l) => l.side === 'sell');
		if (!buys.length || !sells.length) continue;
		const b = buys.reduce((s, l) => s + l.amount, 0);
		const s = sells.reduce((x, l) => x + l.amount, 0);
		if (Math.abs(b - s) <= DUST_FRACTION * Math.max(b, s)) for (const l of g) hopIds.add(l.id);
	}
	return { trading: legs.filter((l) => !hopIds.has(l.id)), hops: legs.filter((l) => hopIds.has(l.id)) };
}

/**
 * @param {import('#lib/types.js').Leg[]} legs all legs of the wallet in the window (any order, hops already removed)
 * @param {{ meta?: (mint: string) => { symbol: string | null, name: string | null } }} [opts]
 * @returns {import('#lib/types.js').Position[]} sorted by first activity
 */
export function buildPositions(legs, opts = {}) {
	/** @type {Map<string, import('#lib/types.js').Leg[]>} */
	const byMint = new Map();
	for (const l of [...legs].sort(compareLegs)) {
		const g = byMint.get(l.mint);
		if (g) g.push(l);
		else byMint.set(l.mint, [l]);
	}
	/** @type {import('#lib/types.js').Position[]} */
	const out = [];
	for (const [mint, mlegs] of byMint) {
		const meta = opts.meta?.(mint) ?? { symbol: null, name: null };
		let n = 0;
		/** @type {Cycle | null} */
		let cur = null;
		/** Sells with nothing to cover them gather in one partial row until the next buy @type {Cycle | null} */
		let orphan = null;
		for (const l of mlegs) {
			if (l.side === 'buy') {
				if (orphan) out.push(finish(orphan));
				orphan = null;
				cur ??= newCycle(`${mint}:${n++}`, mint, meta, l);
				addBuy(cur, l);
				continue;
			}
			// A sell
			if (!cur) {
				// Nothing bought in the window: the whole sell is a partial row
				orphan ??= newCycle(`${mint}:${n++}`, mint, meta, l);
				addSurplusSell(orphan, l, l.amount, l.usd);
				continue;
			}
			const c = cur;
			const covered = Math.min(l.amount, c.held);
			const surplus = l.amount - covered;
			addSell(c, l, covered, l.usd * (covered / l.amount));
			if (c.held <= DUST_FRACTION * c.amountBought) {
				// Closed. What is left (dust) is written off and its cost charged to the result; a bigger excess is a partial row of its own
				c.dust = c.held;
				c.soldCost += c.heldCost;
				c.held = 0;
				c.heldCost = 0;
				c.closeTime = l.time;
				const split = surplus > DUST_FRACTION * c.amountBought;
				// The sell sold more than the position held: only the covered part belongs to it. The rest is a partial row of its
				// own (`partialRow`), or dust too small to count
				if (surplus > 0) c.split = { id: l.id, amount: covered, usd: l.usd * (covered / l.amount), partialRow: split };
				out.push(finish(c));
				cur = null;
				if (split) {
					orphan = newCycle(`${mint}:${n++}`, mint, meta, l);
					addSurplusSell(orphan, l, surplus, l.usd * (surplus / l.amount));
					orphan.split = { id: l.id, amount: surplus, usd: l.usd * (surplus / l.amount), partialRow: true };
				}
			}
		}
		if (orphan) out.push(finish(orphan));
		if (cur) out.push(finish(cur));
	}
	return out.sort((a, b) => a.firstTime - b.firstTime || a.id.localeCompare(b.id));
}

/**
 * @typedef {object} Cycle
 * @property {string} id @property {string} mint @property {string | null} symbol @property {string | null} name
 * @property {number} held @property {number} heldCost @property {number} amountBought @property {number} amountSold
 * @property {number} cost @property {number} proceeds @property {number} soldCost average cost of the amount sold
 * @property {number} dust @property {number} surplusAmount @property {number} surplusProceeds
 * @property {import('#lib/types.js').Leg[]} legs @property {number} firstTime @property {number | null} firstBuyTime
 * @property {number | null} closeTime @property {import('#lib/types.js').Leg | null} firstBuy
 * @property {{ id: string, amount: number, usd: number, partialRow: boolean } | null} split the closing sell, when only part of it belongs here (the rest is a partial row, or dust)
 */

/** @returns {Cycle} @param {string} id @param {string} mint @param {{ symbol: string | null, name: string | null }} meta @param {import('#lib/types.js').Leg} l */
function newCycle(id, mint, meta, l) {
	return {
		id, mint, symbol: meta.symbol, name: meta.name, held: 0, heldCost: 0, amountBought: 0, amountSold: 0, cost: 0, proceeds: 0,
		soldCost: 0, dust: 0, surplusAmount: 0, surplusProceeds: 0, legs: [], firstTime: l.time, firstBuyTime: null, closeTime: null,
		firstBuy: null, split: null
	};
}

/** @param {Cycle} c @param {import('#lib/types.js').Leg} l */
function addBuy(c, l) {
	c.legs.push(l);
	c.held += l.amount;
	c.heldCost += l.usd;
	c.amountBought += l.amount;
	c.cost += l.usd;
	if (!c.firstBuy) {
		c.firstBuy = l;
		c.firstBuyTime = l.time;
	}
}

/** Average cost: the sold part leaves with the current average cost of the holding @param {Cycle} c @param {import('#lib/types.js').Leg} l @param {number} amount @param {number} usd */
function addSell(c, l, amount, usd) {
	c.legs.push(l);
	const avg = c.held > 0 ? c.heldCost / c.held : 0;
	const cost = avg * amount;
	c.held -= amount;
	c.heldCost -= cost;
	c.amountSold += amount;
	c.proceeds += usd;
	c.soldCost += cost;
}

/** @param {Cycle} c @param {import('#lib/types.js').Leg} l @param {number} amount @param {number} usd */
function addSurplusSell(c, l, amount, usd) {
	c.legs.push(l);
	c.surplusAmount += amount;
	c.surplusProceeds += usd;
	c.amountSold += amount;
	c.proceeds += usd;
}

/** @param {number} realized @param {number} cost */
export function outcome(realized, cost) {
	if (Math.abs(realized) < Math.max(FLAT_MIN_USD, FLAT_FRACTION * cost)) return 'flat';
	return realized > 0 ? 'won' : 'lost';
}

/** @param {Cycle} c @returns {import('#lib/types.js').Position} */
function finish(c) {
	const isPartial = c.amountBought === 0;
	const sells = c.legs.filter((l) => l.side === 'sell');
	const buys = c.legs.filter((l) => l.side === 'buy');
	const closed = c.closeTime !== null || isPartial;
	const realized = isPartial ? c.proceeds : c.proceeds - c.soldCost;
	const lastSell = sells.length ? sells[sells.length - 1].time : null;
	const endTime = isPartial ? c.firstTime : closed ? c.closeTime : null;
	const status = isPartial ? 'partial' : closed ? 'closed' : 'open';
	const sellPrices = sells.map((s) => s.price);
	return {
		id: c.id,
		mint: c.mint,
		symbol: c.symbol,
		name: c.name,
		status,
		quality: isPartial ? 'partial' : 'complete',
		incompleteReason: null,
		cost: c.cost,
		proceeds: c.proceeds,
		realized,
		returnPct: !isPartial && c.soldCost > 0 ? realized / c.soldCost : null,
		outcome: status === 'closed' ? outcome(realized, c.cost) : null,
		holdSeconds: !isPartial && endTime !== null && c.firstBuyTime !== null ? Math.max(0, endTime - c.firstBuyTime) : null,
		buys: buys.length,
		sells: sells.length,
		amountBought: c.amountBought,
		amountSold: c.amountSold,
		openAmount: status === 'open' ? c.held : 0,
		openCost: status === 'open' ? c.heldCost : 0,
		surplusAmount: c.surplusAmount,
		firstTime: c.firstTime,
		firstBuyTime: c.firstBuyTime,
		closeTime: endTime,
		lastSellTime: lastSell,
		firstBuyId: c.firstBuy?.id ?? null,
		firstBuyUsd: c.firstBuy?.usd ?? null,
		pool: (c.firstBuy ?? c.legs[0])?.pool ?? null,
		dex: (c.firstBuy ?? c.legs[0])?.dex ?? null,
		buyIds: buys.map((l) => l.id),
		sellIds: sells.map((l) => l.id),
		txs: [...new Set(c.legs.map((l) => l.tx))],
		// Every swap of the position, so one can be checked against Solscan. A sell shared with a partial row keeps its full
		// size here; `split` says how much of it this position counts.
		legs: c.legs.map((l) => ({ id: l.id, side: l.side, time: l.time, tx: l.tx, amount: l.amount, usd: l.usd })),
		split: c.split,
		medianSellPrice: median(sellPrices),
		context: null
	};
}
