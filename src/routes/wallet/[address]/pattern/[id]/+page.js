import { error } from '@sveltejs/kit';
import { isPatternId } from '#lib/view/findings.js';

/** @type {import('./$types').PageLoad} */
export function load({ params }) {
	if (!isPatternId(params.id)) error(404, 'invalid_pattern');
	return { id: params.id };
}
