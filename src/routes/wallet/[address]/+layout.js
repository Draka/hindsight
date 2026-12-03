import { error } from '@sveltejs/kit';
import { isSolanaAddress } from '#lib/address.js';

/** An invalid address is a 404 before anything is fetched */
/** @type {import('./$types').LayoutLoad} */
export function load({ params }) {
	if (!isSolanaAddress(params.address)) error(404, 'invalid_address');
	return { address: params.address };
}
