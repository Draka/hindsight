// The URL says where we are: the route is the wallet and finding, parameters are the view (window, filter, sort) and the open modal.

/** @typedef {{ readonly href: string }} WithHref page.url is read-only in Kit 3 */

/** The same page with some parameters changed (null removes them) @param {WithHref} url @param {Record<string, string | null>} changes */
export function withParams(url, changes) {
	const u = new URL(url.href);
	for (const [key, value] of Object.entries(changes)) {
		if (value === null || value === '') u.searchParams.delete(key);
		else u.searchParams.set(key, value);
	}
	return u.pathname + u.search;
}

/** @param {WithHref} url @param {'connect' | 'wallet' | 'share'} name */
export const openModal = (url, name) => withParams(url, { modal: name });
/** @param {WithHref} url */
export const closeModal = (url) => withParams(url, { modal: null, position: null });

/** @param {string} address */
export const walletPath = (address) => `/wallet/${address}`;
/** @param {string} address @param {string} id */
export const patternPath = (address, id) => `/wallet/${address}/pattern/${id}`;
/** @param {string} address */
export const solscanAccount = (address) => `https://solscan.io/account/${address}`;
/** @param {string} signature */
export const solscanTx = (signature) => `https://solscan.io/tx/${signature}`;
/** @param {string} mint */
export const solscanToken = (mint) => `https://solscan.io/token/${mint}`;

/** Windows the journal can be built for */
export const WINDOWS = [30, 90];
/** @param {string | null} v */
export const parseDays = (v) => (v === '30' ? 30 : 90);
