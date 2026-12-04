// The formatters of format.js bound to the current language (Paraglide's getLocale works per request on the server too).
import { getLocale } from '#lib/paraglide/runtime.js';
import * as f from './format.js';

export { MINUS, duration, shortAddress, clip, initials } from './format.js';

/** @param {number | null | undefined} x @param {Omit<NonNullable<Parameters<typeof f.usd>[1]>, 'locale'>} [o] */
export const usd = (x, o) => f.usd(x, { ...o, locale: getLocale() });
/** @param {number | null | undefined} x @param {Omit<NonNullable<Parameters<typeof f.pct>[1]>, 'locale'>} [o] */
export const pct = (x, o) => f.pct(x, { ...o, locale: getLocale() });
/** @param {number | null | undefined} x */
export const share = (x) => f.share(x, getLocale());
/** @param {number} x */
export const int = (x) => f.int(x, getLocale());
/** @param {number} ts */
export const dayMonth = (ts) => f.dayMonth(ts, getLocale());
/** @param {number} a @param {number} b */
export const dateRange = (a, b) => f.dateRange(a, b, getLocale());
/** @param {number} ts */
export const dateTime = (ts) => f.dateTime(ts, getLocale());
/** @param {number | null | undefined} x */
export const price = (x) => f.price(x, getLocale());
/** @param {number} x */
export const amount = (x) => f.amount(x, getLocale());
