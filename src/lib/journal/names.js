// Token names come from the chain: anyone can mint a token called anything. Every surface that prints a symbol or a name
// (table, rail, dialog, reconciliation, aria-labels, CSV, share card) goes through displayName, the one place where names are
// screened and cleaned.

// Ported from the sibling app (real-value/src/lib/tokens.js): slurs and strong profanity seen in token names.
const OFFENSIVE = /nigg|\b(fag\w*|dick\w*|cock\w*|fap\w*|shit\w*|fuck\w*|porn\w*|nazi\w*|hitler|retard\w*|cunt\w*|puss(y|ies)|rape|rapist|kike)\b/i;

/** @param {string | null | undefined} text */
export const isOffensive = (text) => (text ? OFFENSIVE.test(text) : false);

/**
 * Control characters, bidi embeddings, overrides and isolates (U+202A-202E, U+2066-2069, marks), zero-width spaces and the BOM.
 * A symbol like "X‮" would otherwise reverse the figures printed after it. The zero-width joiner stays (emoji sequences).
 */
const UNSAFE = /[\u0000-\u001f\u007f-\u009f­؜᠎​‎‏‪-‮⁠-⁤⁦-⁯﻿￹-￻]/g;

/** Plain, single-line, direction-neutral text @param {string | null | undefined} s */
export const cleanText = (s) => (s ? s.replace(UNSAFE, '').replace(/\s+/g, ' ').trim() : '');

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

/** Cut at `max` user-visible characters (graphemes, so an emoji sequence is never split) @param {string} s @param {number} max */
export function clipGraphemes(s, max) {
	const parts = segmenter ? [...segmenter.segment(s)].map((x) => x.segment) : [...s];
	return parts.length > max ? parts.slice(0, max - 1).join('') + '…' : s;
}

/** @param {string} a */
const short = (a) => (a.length > 10 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);

/**
 * What to print for a token. Hidden (offensive and not revealed with ?names=1) gives `hiddenLabel`; otherwise the cleaned
 * symbol, or the cleaned name, or the short mint. `text` is cut at `max` graphemes; `full` is the uncut clean text.
 * @param {{ symbol?: string | null, name?: string | null, mint?: string | null, offensive?: boolean }} token
 * @param {{ reveal?: boolean, max?: number, hiddenLabel?: string }} [o]
 * @returns {{ text: string, full: string, hidden: boolean }}
 */
export function displayName(token, { reveal = false, max = 14, hiddenLabel = 'Hidden name' } = {}) {
	const symbol = cleanText(token.symbol);
	const name = cleanText(token.name);
	const offensive = !!token.offensive || isOffensive(symbol) || isOffensive(name);
	if (offensive && !reveal) return { text: hiddenLabel, full: hiddenLabel, hidden: true };
	const full = symbol || name || (token.mint ? short(token.mint) : '?');
	return { text: clipGraphemes(full, max), full, hidden: false };
}
