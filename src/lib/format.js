// Number, money, percent, duration and date formatting. Pure: the locale is always an argument (see f.js for the
// version that reads the current language). Rules from DESIGN.md: every signed value carries its sign, the minus is
// U+2212, and a value that rounds to zero is "$0" with no sign (never "-0").
import { cleanText, clipGraphemes } from './journal/names.js';

export const MINUS = '−';
/** Thin no-break space between a number and its % sign */
const PCT_GAP = ' ';

/** @param {number} x @param {number} digits */
const roundTo = (x, digits) => {
	const f = 10 ** digits;
	const r = Math.round(Math.abs(x) * f) / f;
	return r === 0 ? 0 : Math.sign(x) * r;
};

/** A unit price with 4 significant digits, small prices included ($0.00001234) @param {number | null | undefined} x @param {string} [locale] */
export const price = (x, locale = 'en') =>
	x === null || x === undefined || !Number.isFinite(x) || x <= 0 ? '–' : '$' + new Intl.NumberFormat(locale, { maximumSignificantDigits: 4, useGrouping: 'always' }).format(x);

/** A token amount as Solscan shows it, to 6 significant digits @param {number} x @param {string} [locale] */
export const amount = (x, locale = 'en') => new Intl.NumberFormat(locale, { maximumSignificantDigits: 6, useGrouping: 'always' }).format(x);

/** @param {number} n @param {string} locale @param {number} digits */
export const plain = (n, locale, digits = 0) =>
	new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: 'always' }).format(Math.abs(n));

/**
 * Money. `signed` adds + or − (zero gets none); `cents` forces two decimals; `compact` gives $410K / $1.2M.
 * @param {number | null | undefined} x
 * @param {{ locale?: string, signed?: boolean, cents?: boolean, compact?: boolean }} [o]
 */
export function usd(x, { locale = 'en', signed = false, cents = false, compact = false } = {}) {
	if (x === null || x === undefined || !Number.isFinite(x)) return '–';
	const a = Math.abs(x);
	let body;
	let rounded;
	if (compact && a >= 1000) {
		const f = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: a >= 1e6 ? 1 : a >= 1e5 ? 0 : 1 });
		body = f.format(a);
		rounded = a;
	} else {
		const digits = cents || a < 1 ? 2 : 0;
		rounded = roundTo(x, digits);
		body = rounded === 0 ? '0' : plain(rounded, locale, digits);
	}
	const neg = x < 0 && rounded !== 0;
	const pos = x > 0 && rounded !== 0;
	return (neg ? MINUS : signed && pos ? '+' : '') + '$' + body;
}

/**
 * A change as a percent: ratio 0.22 -> "+22 %". Under 10 % one decimal is kept so small moves do not vanish.
 * @param {number | null | undefined} ratio
 * @param {{ locale?: string, signed?: boolean }} [o]
 */
export function pct(ratio, { locale = 'en', signed = false } = {}) {
	if (ratio === null || ratio === undefined || !Number.isFinite(ratio)) return '–';
	const p = ratio * 100;
	const digits = Math.abs(p) < 10 && Math.abs(p) !== 0 ? 1 : 0;
	let r = roundTo(p, digits);
	if (r === 0 && p !== 0) r = 0;
	const sign = r < 0 ? MINUS : signed && r > 0 ? '+' : '';
	return sign + plain(r, locale, digits).replace(/[.,]0$/, '') + PCT_GAP + '%';
}

/** Whole percent of a share, no sign: 0.818 -> "82 %" @param {number | null | undefined} ratio @param {string} [locale] */
export const share = (ratio, locale = 'en') =>
	ratio === null || ratio === undefined || !Number.isFinite(ratio) ? '–' : plain(Math.round(ratio * 100), locale) + PCT_GAP + '%';

/** An integer with grouping @param {number} n @param {string} [locale] */
export const int = (n, locale = 'en') => (n < 0 ? MINUS : '') + plain(Math.round(n), locale);

/**
 * "9 h 40 m", "4 d 2 h", "38 m", "45 s". Two units at most.
 * @param {number | null | undefined} seconds
 */
export function duration(seconds) {
	if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return '–';
	const s = Math.max(0, Math.round(seconds));
	if (s < 60) return `${s} s`;
	const m = Math.floor(s / 60);
	if (m < 60) return `${m} m`;
	const h = Math.floor(m / 60);
	if (h < 24) return m % 60 ? `${h} h ${m % 60} m` : `${h} h`;
	const d = Math.floor(h / 24);
	return h % 24 ? `${d} d ${h % 24} h` : `${d} d`;
}

/** First four and last four characters: 7xKp…3mQe @param {string} a */
export const shortAddress = (a) => (a.length > 10 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);

/** Text from the chain: control and bidi characters removed, cut at 14 graphemes @param {string | null | undefined} s @param {number} [max] */
export function clip(s, max = 14) {
	const c = cleanText(s);
	return c ? clipGraphemes(c, max) : '';
}

/** Two letters for the token mark @param {string | null | undefined} symbol */
export const initials = (symbol) => (symbol ? [...symbol.replace(/[^\p{L}\p{N}]/gu, '')].slice(0, 2).join('').toUpperCase() || '?' : '?');

/** @param {number} ts unix seconds @param {string} locale */
export const dayMonth = (ts, locale = 'en') => new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(ts * 1000);

/** "Sep 4 – Dec 2, 2026" @param {number} from @param {number} to @param {string} [locale] */
export function dateRange(from, to, locale = 'en') {
	return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).formatRange(from * 1000, to * 1000);
}

/** "Dec 2, 2026 14:05 UTC" @param {number} ts @param {string} [locale] */
export const dateTime = (ts, locale = 'en') =>
	new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' }).format(ts * 1000) + ' UTC';
