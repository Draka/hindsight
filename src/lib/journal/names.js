// Copy of isOffensive from the sibling app (real-value/src/lib/tokens.js): slurs and strong profanity seen in token names.
// The UI keeps matching names hidden until the reader asks for them.
const OFFENSIVE = /nigg|\b(fag\w*|dick\w*|cock\w*|fap\w*|shit\w*|fuck\w*|porn\w*|nazi\w*|hitler|retard\w*|cunt\w*|puss(y|ies)|rape|rapist|kike)\b/i;

/** @param {string | null | undefined} text */
export const isOffensive = (text) => (text ? OFFENSIVE.test(text) : false);
