// Abuse limits for the two endpoints that spend API credits (the journal and its share card), in memory, per server instance.
// A client (IP) may start at most `max` new journals (wallet + window) per `windowMs`. Asking again for a journal that was
// built recently costs nothing: its calls are in the cache, so it neither counts nor is refused. No external service.

/**
 * @param {{ max?: number, windowMs?: number, builtTtlMs?: number, maxClients?: number, now?: () => number }} [opts]
 */
export function createWalletLimit({ max = 10, windowMs = 10 * 60_000, builtTtlMs = 10 * 60_000, maxClients = 20_000, now = Date.now } = {}) {
	/** client -> (journal key -> first seen) @type {Map<string, Map<string, number>>} */
	const clients = new Map();
	/** journal key -> built at @type {Map<string, number>} */
	const built = new Map();

	/** @param {Map<string, number>} m @param {number} ttl */
	const prune = (m, ttl) => {
		const cut = now() - ttl;
		for (const [k, t] of m) if (t <= cut) m.delete(k);
	};

	return {
		/**
		 * May this client start this journal? Counts it when it is new for the client and not recently built.
		 * @param {string} client @param {string} key @returns {boolean}
		 */
		allow(client, key) {
			prune(built, builtTtlMs);
			if (built.has(key)) return true;
			let seen = clients.get(client);
			if (seen) prune(seen, windowMs);
			if (seen?.has(key)) return true;
			if (seen && seen.size >= max) return false;
			if (!seen) {
				seen = new Map();
				clients.set(client, seen);
				// Oldest clients go first when the table is full, so memory stays bounded
				if (clients.size > maxClients) clients.delete(/** @type {string} */ (clients.keys().next().value));
			}
			seen.set(key, now());
			return true;
		},
		/** A journal finished building: asking for it again is free for a while @param {string} key */
		built(key) {
			built.delete(key);
			built.set(key, now());
			if (built.size > maxClients) built.delete(/** @type {string} */ (built.keys().next().value));
		},
		clear() {
			clients.clear();
			built.clear();
		}
	};
}

/** The limit shared by the journal API and the card route */
export const walletLimit = createWalletLimit();

/** Outbound CoinGecko calls waiting or in flight above which new journals are turned away with "busy, try again" */
export const MAX_PENDING_CALLS = 400;
