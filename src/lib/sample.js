// A frozen slice of a real public wallet (the "loser" test wallet, journal built Dec 2, 2026), shown on the landing page.
// Frozen on purpose: the landing sheet must not wait for the API. It is stamped as a sample wherever it shows.
export const SAMPLE_WALLET = '6AA1md7uzM9fHGfvrEoPbKuuXCh2g4y4MFChGSPS13no';

export const SAMPLE = {
	address: SAMPLE_WALLET,
	from: 1788546075,
	to: 1796322075,
	positions: 53,
	/** Result by pool age at the first buy (age_at_buy, basis pool_age) */
	buckets: [
		{ id: 'lt1h', n: 7, realized: -25.63 },
		{ id: 'h1to24', n: 21, realized: -362.79 },
		{ id: 'd1to7', n: 10, realized: -47.0 },
		{ id: 'd7to30', n: 9, realized: -29.26 },
		{ id: 'gt30d', n: 6, realized: 165.47 }
	],
	focus: { id: 'h1to24', n: 21, lost: 19, realized: -362.79, restN: 32, restWinRate: 0.222, winRate: 0.095 },
	/** The three worst positions in the focus bucket */
	rows: [
		{ symbol: 'DUVAL', poolSeconds: 32641, liquidity: 4858, realized: -104.11 },
		{ symbol: '1JENSEN', poolSeconds: 4238, liquidity: 1381, realized: -79.15 },
		{ symbol: 'BERNIE', poolSeconds: 8797, liquidity: 5872, realized: -45.57 }
	],
	/** Reconciliation of the whole journal */
	recon: { journal: -299.1, coingecko: -206.73, replica: -206.7, diff: 92.37, unknown: 93.58, method: -1.18, within: -0.03 }
};
