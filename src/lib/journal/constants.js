// Constants of the journal engine. Every statistical threshold lives here so tests and docs can point at one place.

export const SOL_MINT = 'So11111111111111111111111111111111111111112';
export const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const USDT_MINT = 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB';
/** Native SOL as it appears in /transfers (not a trade mint) */
export const NATIVE_SOL = '11111111111111111111111111111111';
/** Cash is never a position. LSTs and wrapped assets (JitoSOL, cbBTC, USD1...) are NOT cash: they are journal tokens. */
export const CASH = new Set([SOL_MINT, USDC_MINT, USDT_MINT]);

export const DAY = 86400;
export const HOUR = 3600;

/** Default analysis window and the API's cap per trades/transfers request */
export const DEFAULT_DAYS = 90;
export const MAX_DAYS = 90;
export const WINDOW_DAYS = 30;

/** A cycle closes when what is left is at most this share of what the cycle bought (token fees, rounding). */
export const DUST_FRACTION = 0.01;
/** A result smaller than this share of the cost (or $0.01) is "flat", neither a win nor a loss */
export const FLAT_FRACTION = 0.005;
export const FLAT_MIN_USD = 0.01;

// Pool age
/** pool_created_at inside [placeholder start, +10 min] means "indexed from May 2026, real age unknown" */
export const PLACEHOLDER_START = Date.UTC(2026, 4, 1) / 1000;
export const PLACEHOLDER_END = PLACEHOLDER_START + 10 * 60;
/** Age buckets: id, label, upper bound in seconds (exclusive) */
export const AGE_BUCKETS = [
	{ id: 'lt1h', max: HOUR },
	{ id: 'h1to24', max: DAY },
	{ id: 'd1to7', max: 7 * DAY },
	{ id: 'd7to30', max: 30 * DAY },
	{ id: 'gt30d', max: Infinity }
];
export const AGE_UNKNOWN = 'unknown';

// After the sell
export const AFTER_HORIZONS = [
	{ id: 'h24', seconds: DAY },
	{ id: 'd7', seconds: 7 * DAY }
];
/** A forward-filled close older than this, with no later candle in that series, is rejected */
export const MAX_STALE_SECONDS = 6 * HOUR;
/** A series is rejected when fewer than this share of our own trades fall inside the candle (+/- tolerance): wrong side or wrong pool */
export const SERIES_MIN_INSIDE = 0.6;
export const SERIES_PRICE_TOLERANCE = 0.5;
/** A buy cannot be more than this multiple of the hour's volume (otherwise the candle is the wrong one) */
export const MAX_VOLUME_SHARE = 1.05;

// Reconciliation
export const MATCH_ABS_USD = 1;
export const MATCH_REL = 0.05;
/** In-transfers must cover this share of the surplus sold to call a token "received outside trades" */
export const TRANSFER_COVER = 0.5;

// Pattern thresholds (minimum evidence). Below them a pattern is null, never a weak claim.
export const MIN_POSITIONS_FOR_PATTERNS = 8;
/** DESIGN.md: no claim from fewer than 5 trades per bucket or group */
export const MIN_BUCKET_N = 5;
export const MIN_AGE_N = 10;
export const MIN_AFTER_SELLS = 8;
export const MIN_AFTER_7D = 5;
/** Sells of fewer distinct positions than this say nothing about the habit */
export const MIN_AFTER_POSITIONS = 5;
export const MIN_CONCENTRATION_N = 8;
export const MIN_CONCENTRATION_WINNERS = 3;
export const CONCENTRATION_K = 3;
export const MIN_STREAK_PAIRS = 12;
export const MIN_STREAK_GROUP = 5;
export const MIN_HOLD_N = 10;
export const MIN_SIZE_N = 12;
/** strength = effect * n / (n + CONFIDENCE_N0) */
export const CONFIDENCE_N0 = 10;
/** The headline needs at least this strength; otherwise the journal says "no strong pattern" */
export const HEADLINE_MIN_STRENGTH = 0.2;
/** z for the 95 % Wilson interval used to tell a real split from noise */
export const WILSON_Z = 1.96;
/** Two rates are told apart only when their Wilson intervals overlap by less than this share of the narrower interval */
export const SEPARATION_MAX_OVERLAP = 0.25;
/** When more than this share of the sells lost their price to failed candle requests, the after-sell pattern is withheld */
export const MAX_FAILED_AFTER_SHARE = 0.25;
/** Candle series fetched per journal at most (largest sold tokens first), so one bot wallet cannot run for minutes */
export const MAX_CANDLE_TOKENS = 80;

export const HOLD_BUCKETS = [
	{ id: 'lt5m', max: 300 },
	{ id: 'm5to60', max: HOUR },
	{ id: 'h1to24', max: DAY },
	{ id: 'gt24h', max: Infinity }
];
