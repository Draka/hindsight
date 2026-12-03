// Parsers for the pool and token responses (/pools/multi, /tokens/multi?include=top_pools)
import { num } from './stats.js';

/** @param {string | undefined} id `solana_<address>` */
const unprefix = (id) => (id ? id.replace(/^solana_/, '') : null);

/**
 * @param {any} item a pool object (`{ id, attributes, relationships }`), from `data` or `included`
 * @returns {import('#lib/types.js').PoolInfo | null}
 */
export function parsePool(item) {
	const a = item?.attributes;
	if (!a?.address) return null;
	const created = a.pool_created_at ? Date.parse(a.pool_created_at) / 1000 : NaN;
	const reserve = num(a.reserve_in_usd);
	return {
		address: a.address,
		createdAt: Number.isFinite(created) ? created : null,
		createdRaw: a.pool_created_at ?? null,
		reserveUsd: Number.isFinite(reserve) ? reserve : null,
		name: a.name ?? null,
		dex: item.relationships?.dex?.data?.id ?? null,
		baseMint: unprefix(item.relationships?.base_token?.data?.id),
		quoteMint: unprefix(item.relationships?.quote_token?.data?.id)
	};
}

/**
 * @param {any} res a /pools/multi response
 * @returns {Record<string, import('#lib/types.js').PoolInfo>}
 */
export function parsePools(res) {
	/** @type {Record<string, import('#lib/types.js').PoolInfo>} */
	const out = {};
	for (const item of res?.data ?? []) {
		const p = parsePool(item);
		if (p) out[p.address] = p;
	}
	return out;
}

/**
 * @param {any} res a /tokens/multi response with include=top_pools
 * @returns {{ tokens: Record<string, import('#lib/types.js').TokenInfo>, pools: Record<string, import('#lib/types.js').PoolInfo> }}
 */
export function parseTokens(res) {
	/** @type {Record<string, import('#lib/types.js').TokenInfo>} */
	const tokens = {};
	for (const item of res?.data ?? []) {
		const a = item?.attributes;
		if (!a?.address) continue;
		const price = num(a.price_usd);
		const completed = a.launchpad_details?.completed_at ? Date.parse(a.launchpad_details.completed_at) / 1000 : NaN;
		tokens[a.address] = {
			mint: a.address,
			symbol: a.symbol ?? null,
			name: a.name ?? null,
			priceUsd: Number.isFinite(price) ? price : null,
			completedAt: Number.isFinite(completed) ? completed : null,
			topPools: (item.relationships?.top_pools?.data ?? []).map((/** @type {any} */ d) => unprefix(d.id)).filter(Boolean)
		};
	}
	/** @type {Record<string, import('#lib/types.js').PoolInfo>} */
	const pools = {};
	for (const item of res?.included ?? []) {
		if (item?.type !== 'pool') continue;
		const p = parsePool(item);
		if (p) pools[p.address] = p;
	}
	return { tokens, pools };
}
