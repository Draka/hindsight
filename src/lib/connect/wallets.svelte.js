// Browser wallets through the Wallet Standard (Phantom, Solflare, Backpack…). Hindsight only needs the address:
// it connects to read the public key and never asks for a signature. The last wallet used reconnects silently.
import { getWallets } from '@wallet-standard/app';
import { StandardConnect, StandardDisconnect } from '@wallet-standard/features';

const CHAIN = 'solana:mainnet';
const REMEMBER_KEY = 'hindsight-wallet';

/** @typedef {import('@wallet-standard/base').Wallet} Wallet */

export const connection = $state({
	/** @type {Wallet[]} */
	wallets: [],
	/** @type {Wallet | null} */
	wallet: null,
	/** @type {string | null} */
	address: null,
	/** @type {'idle' | 'connecting' | 'error'} */
	status: 'idle'
});

/** @param {Wallet} w */
const isSolanaWallet = (w) => w.chains.includes(/** @type {any} */ (CHAIN)) && StandardConnect in w.features;

let started = false;

/** Starts listening for wallets and reconnects the last one silently. Call once, in the browser. */
export function startWallets() {
	if (started) return;
	started = true;
	const registry = getWallets();
	const refresh = () => {
		connection.wallets = registry.get().filter(isSolanaWallet);
		let remembered = null;
		try { remembered = localStorage.getItem(REMEMBER_KEY); } catch { /* private mode */ }
		const match = connection.wallets.find((w) => w.name === remembered);
		if (match && !connection.wallet) connect(match, true);
	};
	registry.on('register', refresh);
	registry.on('unregister', refresh);
	refresh();
}

/** @param {Wallet} wallet @param {boolean} [silent] only use an account already authorized @returns {Promise<string | null>} */
export async function connect(wallet, silent = false) {
	connection.status = 'connecting';
	try {
		const features = /** @type {any} */ (wallet.features);
		const { accounts } = await features[StandardConnect].connect({ silent });
		const account = accounts.find((/** @type {any} */ a) => a.chains.includes(CHAIN)) ?? accounts[0];
		if (!account) {
			connection.status = 'idle';
			return null;
		}
		Object.assign(connection, { wallet, address: account.address, status: 'idle' });
		try { localStorage.setItem(REMEMBER_KEY, wallet.name); } catch { /* private mode */ }
		return account.address;
	} catch {
		connection.status = silent ? 'idle' : 'error';
		return null;
	}
}

export async function disconnect() {
	const wallet = connection.wallet;
	Object.assign(connection, { wallet: null, address: null, status: 'idle' });
	try { localStorage.removeItem(REMEMBER_KEY); } catch { /* private mode */ }
	const features = /** @type {any} */ (wallet?.features ?? {});
	await features[StandardDisconnect]?.disconnect().catch(() => {});
}
