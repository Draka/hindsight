// Development only (HINDSIGHT_FIXTURES=1 npm run dev): the four test wallets answer from their saved fixtures
// (tests/fixtures), so screenshots of them cost no API calls and show known numbers. Any other wallet goes to the real API.
// Never imported by a production build: coingecko.js loads it behind `import.meta.env.DEV`.
import { createFixtureGet, WALLETS } from '../../../tests/helpers/fixture-api.js';

/** @param {import('./client.js').Get} live */
export function fixtureGet(live) {
	const all = WALLETS.map((n) => createFixtureGet(n));
	const byAddress = new Map(all.map((f) => [f.address, f.get]));
	/** @type {import('./client.js').Get} */
	return async (path, query, o) => {
		const wallet = path.match(/^\/(?:networks\/solana\/)?wallets\/([^/]+)\//)?.[1];
		if (wallet) return (byAddress.get(wallet) ?? live)(path, query, o);
		// Pools, tokens and candles: the union of what the fixtures saved
		const answers = await Promise.all(all.map((f) => f.get(path, query).catch(() => null)));
		if (/\/ohlcv\//.test(path)) return answers.find((a) => a?.data?.attributes?.ohlcv_list?.length) ?? answers[0];
		return { data: answers.flatMap((a) => a?.data ?? []), included: answers.flatMap((a) => a?.included ?? []) };
	};
}
