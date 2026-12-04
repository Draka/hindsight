// Chart geometry, drawn from data in plain functions so it can be tested in node. Components only place the results.

/** Padding on the side of the longest bar, as a share of the lane, so the value label fits outside the bar */
const LABEL_ROOM = 0.2;

/**
 * Diverging horizontal bars from a zero line. Positions are percents of the lane.
 * @param {{ value: number }[]} rows
 */
export function diverging(rows) {
	const max = Math.max(0, ...rows.map((r) => r.value));
	const min = Math.min(0, ...rows.map((r) => r.value));
	const span = max - min || 1;
	// Room for labels on each used side
	const lo = min < 0 ? min - span * LABEL_ROOM : 0;
	const hi = max > 0 ? max + span * LABEL_ROOM : 0;
	const total = hi - lo || 1;
	const zero = ((0 - lo) / total) * 100;
	return {
		zero,
		bars: rows.map((r) => {
			const w = (Math.abs(r.value) / total) * 100;
			const neg = r.value < 0;
			return { side: /** @type {'gain' | 'loss' | 'flat'} */ (r.value > 0 ? 'gain' : neg ? 'loss' : 'flat'), left: neg ? zero - w : zero, width: w, labelAt: neg ? zero - w : zero + w };
		})
	};
}

/** A price can fall at most 100 %, so the axis floor is −100 % and nothing overflows on the low side */
export const STRIP_MIN = -1;
export const STRIP_MAX = 1.5;
/** Percent along the strip axis, clamped to the edges (beyond +150 % a value is the overflow diamond) @param {number} v */
export const stripX = (v) => ((Math.min(STRIP_MAX, Math.max(STRIP_MIN, v)) - STRIP_MIN) / (STRIP_MAX - STRIP_MIN)) * 100;
export const stripTicks = [-1, -0.5, 0, 0.5, 1, 1.5].map((t) => ({ t, x: stripX(t) }));

/**
 * Beeswarm of changes (ratios) on a fixed axis. Values above +150 % are counted in one overflow diamond at the right edge.
 * Dots are packed into rows (0, -1, +1, -2, +2 ...) so none overlap at the given pixel width, and never more than `maxRows`
 * rows: when the sells would stack higher (a pile at −100 % on a narrow screen), each dot stands for `perDot` sells of the same
 * sign, neighbours by value, at their mean, and the legend says so.
 * @param {number[]} values @param {number} widthPx plot width @param {number} dotPx @param {number} [maxRows]
 */
export function beeswarm(values, widthPx, dotPx, maxRows = 9) {
	const toX = stripX;
	const high = values.filter((v) => v > STRIP_MAX).length;
	const inside = values.map((v, i) => ({ v, i })).filter((d) => d.v <= STRIP_MAX);
	const half = Math.floor(maxRows / 2);
	for (let perDot = 1; ; perDot = perDot < 4 ? perDot + 1 : Math.ceil(perDot * 1.25)) {
		const items = group(inside, perDot).map((d) => ({ ...d, x: toX(d.v) }));
		/** @type {{ px: number, row: number }[]} */
		const placed = [];
		let fits = true;
		const out = items.map((it) => {
			const px = (it.x / 100) * widthPx;
			let row = 0;
			for (let k = 0; ; k++) {
				row = k === 0 ? 0 : k % 2 ? -Math.ceil(k / 2) : k / 2;
				const clash = placed.some((p) => p.row === row && Math.abs(p.px - px) < dotPx + 1.5);
				if (!clash) break;
			}
			if (Math.abs(row) > half) fits = false;
			placed.push({ px, row });
			return { ...it, row };
		});
		if (!fits && perDot < Math.max(1, inside.length)) continue;
		const rows = out.map((o) => o.row);
		return { dots: out, perDot, overflow: { high }, zero: toX(0), minRow: Math.min(0, ...rows), maxRow: Math.max(0, ...rows), x: toX };
	}
}

/**
 * Sorted values in chunks of `k` per sign (a dot never mixes a rise and a fall), each at its mean, with how many it holds.
 * @param {{ v: number, i: number }[]} xs @param {number} k
 * @returns {{ v: number, i: number, count: number }[]}
 */
function group(xs, k) {
	const sorted = [...xs].sort((a, b) => a.v - b.v);
	if (k === 1) return sorted.map((d) => ({ ...d, count: 1 }));
	/** @type {{ v: number, i: number, count: number }[]} */
	const out = [];
	for (const part of [sorted.filter((d) => d.v < 0), sorted.filter((d) => d.v >= 0)]) {
		for (let s = 0; s < part.length; s += k) {
			const c = part.slice(s, s + k);
			out.push({ v: c.reduce((a, d) => a + d.v, 0) / c.length, i: c[0].i, count: c.length });
		}
	}
	return out;
}

/**
 * Sorted result columns, every position, gains up and losses down.
 * @param {number[]} results
 * @param {number} [limit] past this many, the best and worst halves are shown and the middle is counted
 */
export function columns(results, limit = 80) {
	const sorted = [...results].sort((a, b) => b - a);
	let shown = sorted;
	let hidden = 0;
	if (sorted.length > limit) {
		const half = Math.floor(limit / 2);
		shown = [...sorted.slice(0, half), ...sorted.slice(sorted.length - half)];
		hidden = sorted.length - limit;
	}
	const max = Math.max(0, ...shown);
	const min = Math.min(0, ...shown);
	const span = max - min || 1;
	return {
		hidden,
		zero: (max / span) * 100, // percent from the top
		cols: shown.map((v) => ({ v, h: (Math.abs(v) / span) * 100, side: /** @type {'gain' | 'loss' | 'flat'} */ (v > 0 ? 'gain' : v < 0 ? 'loss' : 'flat') }))
	};
}
