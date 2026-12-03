// A Solana address is 32 bytes in base58: 32 to 44 characters, no 0, O, I or l
const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/**
 * @param {unknown} value
 * @returns {value is string}
 */
export function isSolanaAddress(value) {
	return typeof value === 'string' && BASE58.test(value);
}
