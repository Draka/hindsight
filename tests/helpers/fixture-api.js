// A fake CoinGecko `get` that answers from the saved fixtures (tests/fixtures/<wallet>/), so the real fetch code runs offline.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'fixtures');
export const WALLETS = ['mixed', 'loser', 'winner', 'stress'];

/** @param {string} f */
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
/** @param {string} f */
const exists = (f) => fs.existsSync(f);

/** @param {string} name @returns {{ address: string, now: number }} */
export function fixtureMeta(name) {
	const w = read(path.join(ROOT, 'wallets.json')).wallets.find((/** @type {any} */ x) => x.short === name);
	const meta = read(path.join(ROOT, name, 'trades.meta.json'));
	return { address: w.address, now: meta.fetched_at_unix };
}

/** Raw files of one fixture wallet @param {string} name */
export function loadFixture(name) {
	const dir = path.join(ROOT, name);
	const { address, now } = fixtureMeta(name);
	const trades = read(path.join(dir, 'trades.json'));
	const pnl = read(path.join(dir, 'pnl.json'));
	const transfers = read(path.join(dir, 'transfers.json'));
	/** @type {Record<string, any>} */
	const poolItems = {};
	/** @type {Record<string, any>} */
	const tokenItems = {};
	const includedPools = (/** @type {any} */ j) => {
		for (const it of j.included ?? []) if (it.type === 'pool') poolItems[it.attributes.address] = it;
	};
	if (exists(path.join(dir, 'tokens'))) {
		for (const mint of fs.readdirSync(path.join(dir, 'tokens'))) {
			const d = path.join(dir, 'tokens', mint);
			if (!fs.statSync(d).isDirectory()) continue;
			if (exists(path.join(d, 'token.json'))) {
				const t = read(path.join(d, 'token.json'));
				if (t.data) tokenItems[mint] = t.data;
				includedPools(t);
			}
			for (const f of fs.readdirSync(d)) {
				if (f.startsWith('pool_')) {
					const p = read(path.join(d, f));
					if (p.data) poolItems[p.data.attributes.address] = p.data;
				}
			}
		}
	}
	for (const f of ['probe_pools_multi_50.json', 'probe_tokens_multi_50.json']) {
		if (!exists(path.join(dir, f))) continue;
		const j = read(path.join(dir, f));
		includedPools(j);
		for (const it of j.data ?? []) {
			if (it.type === 'pool') poolItems[it.attributes.address] = it;
			if (it.type === 'token') tokenItems[it.attributes.address] = it;
		}
	}
	/** @type {Record<string, any>} candle files by `${pool}|${mint}` */
	const ohlcv = {};
	const od = path.join(dir, 'ohlcv');
	if (exists(od)) {
		for (const f of fs.readdirSync(od)) {
			const m = f.match(/^(.+)_hour(_tokenparam)?\.json$/);
			if (!m) continue;
			const j = read(path.join(od, f));
			const key = `${m[1]}|${j.token}`;
			// The token-side file wins over the base-side one
			if (m[2] || !ohlcv[key]) ohlcv[key] = j.ohlcv_list;
		}
	}
	return { address, now, trades, pnl, transfers, poolItems, tokenItems, ohlcv };
}

/**
 * @param {string} name fixture wallet
 * @param {{ log?: string[] }} [opts] every request path is pushed to `log`
 * @returns {{ get: import('../../src/lib/server/client.js').Get, address: string, now: number, calls: () => number }}
 */
export function createFixtureGet(name, opts = {}) {
	const fx = loadFixture(name);
	let calls = 0;
	/** @type {import('../../src/lib/server/client.js').Get} */
	const get = async (p, query = {}) => {
		calls++;
		opts.log?.push(p);
		let m;
		if ((m = p.match(/^\/networks\/solana\/wallets\/([^/]+)\/(trades|transfers)$/))) {
			const rows = (m[2] === 'trades' ? fx.trades : fx.transfers)
				.filter((/** @type {any} */ r) => {
					const t = Date.parse(r.attributes.block_timestamp) / 1000;
					return t >= Number(query.from) && t <= Number(query.to);
				})
				.sort((/** @type {any} */ a, /** @type {any} */ b) => Date.parse(b.attributes.block_timestamp) - Date.parse(a.attributes.block_timestamp) || (a.id < b.id ? 1 : -1));
			const per = Number(query.per_page) || 100;
			const off = Number(query.cursor) || 0;
			return { data: rows.slice(off, off + per), meta: { next_cursor: off + per < rows.length ? String(off + per) : null } };
		}
		if (p.match(/^\/wallets\/[^/]+\/pnl$/)) {
			const page = Number(query.page) || 1;
			const per = Number(query.per_page) || 100;
			const attrs = fx.pnl.data.attributes;
			return { data: { ...fx.pnl.data, attributes: { ...attrs, token_stats: attrs.token_stats.slice((page - 1) * per, page * per) } } };
		}
		if ((m = p.match(/^\/networks\/solana\/pools\/multi\/(.+)$/))) {
			const addrs = m[1].split(',');
			if (addrs.length > 50) throw new Error('more than 50 pools in one request');
			return { data: addrs.map((a) => fx.poolItems[a]).filter(Boolean) };
		}
		if ((m = p.match(/^\/networks\/solana\/tokens\/multi\/(.+)$/))) {
			const mints = m[1].split(',');
			if (mints.length > 50) throw new Error('more than 50 tokens in one request');
			if (query.include !== 'top_pools') throw new Error('expected include=top_pools');
			const data = mints.map((a) => fx.tokenItems[a]).filter(Boolean);
			const ids = new Set(data.flatMap((t) => (t.relationships?.top_pools?.data ?? []).map((/** @type {any} */ d) => d.id.replace(/^solana_/, ''))));
			return { data, included: [...ids].map((a) => fx.poolItems[/** @type {string} */ (a)]).filter(Boolean) };
		}
		if ((m = p.match(/^\/networks\/solana\/pools\/([^/]+)\/ohlcv\/hour$/))) {
			if (!query.token) throw new Error('ohlcv without token=<mint>');
			if (Number(query.limit) > 1000) throw new Error('limit above 1000');
			const list = fx.ohlcv[`${m[1]}|${query.token}`];
			if (!list) return { data: { attributes: { ohlcv_list: [] } } };
			const before = Number(query.before_timestamp);
			const out = list.filter((/** @type {number[]} */ c) => c[0] < before).sort((/** @type {number[]} */ a, /** @type {number[]} */ b) => b[0] - a[0]).slice(0, Number(query.limit) || 100);
			return { data: { attributes: { ohlcv_list: out } } };
		}
		throw new Error(`fixture api: unhandled path ${p}`);
	};
	return { get, address: fx.address, now: fx.now, calls: () => calls };
}
