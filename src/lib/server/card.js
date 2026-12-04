// The share card: 1200x630 PNG of the key finding, light theme, drawn on the server with satori (tree -> SVG) and resvg (SVG -> PNG).
// Same tokens as the app. Archivo is embedded as static weights (satori cannot read variable fonts), so the width axis is
// approximated with tighter tracking. Pure rendering: the caller supplies the journal and runs it inside the right language.
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { beeswarm, columns, diverging, stripTicks } from '../view/charts.js';
import { headlineState } from '../view/findings.js';
import { figureOf } from '../figure.js';
import { dateRange, shortAddress, usd, pct } from '../f.js';
import { m } from '../paraglide/messages.js';
import { MARK, netText, plain, say, tokenName } from '../phrase.js';

// Fonts are bundled into the server build as data URLs, so the function needs no files next to it
import a400 from './fonts/archivo-latin-400-normal.woff?inline';
import a700 from './fonts/archivo-latin-700-normal.woff?inline';
import a800 from './fonts/archivo-latin-800-normal.woff?inline';
import mono from './fonts/fragment-mono-latin-400-normal.woff?inline';
const font = (/** @type {string} */ url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
/** @type {any[] | null} */
let fonts = null;
const loadFonts = () =>
	(fonts ??= [
		{ name: 'Archivo', data: font(a400), weight: 400, style: 'normal' },
		{ name: 'Archivo', data: font(a700), weight: 700, style: 'normal' },
		{ name: 'Archivo', data: font(a800), weight: 800, style: 'normal' },
		{ name: 'Mono', data: font(mono), weight: 400, style: 'normal' }
	]);

const C = { surface: '#ffffff', ink: '#1b1722', muted: '#5f5a69', house: '#2d1a40', onHouseMuted: '#cdbfe0', gain: '#2563b8', loss: '#c2410c', border: '#dedae4', tint: '#efedf2', dataInk: '#3d3647', risk: '#8a5a00', riskSoft: '#fbf1dc' };

/** @param {string} type @param {Record<string, any>} style @param {any[]} [children] @param {Record<string, any>} [props] */
const h = (type, style, children = [], props = {}) => ({ type, props: { ...props, style: { display: 'flex', ...style }, children: children.filter((c) => c !== null && c !== false) } });
/** @param {string} text @param {Record<string, any>} style */
// A word joiner after the minus keeps "−$210" on one line: satori may otherwise break between the sign and the figure
const t = (text, style) => h('div', { ...style }, [String(text).replace(/\u202f/g, '\u00a0').replace(/\u2212(?=[$\d])/g, '\u2212\u2060')]);

/** Splits a phrase's marked text into runs, colouring the figure by tone @param {string} s @param {string} tone */
function runs(s, tone) {
	const out = [];
	const re = new RegExp(`([${MARK.b0}${MARK.f0}])(.*?)[${MARK.b1}${MARK.f1}]`, 'g');
	let last = 0;
	for (const x of s.matchAll(re)) {
		if (x.index > last) out.push({ text: s.slice(last, x.index) });
		out.push({ text: x[2], color: x[1] === MARK.f0 ? (tone === 'loss' ? C.loss : tone === 'gain' ? C.gain : C.ink) : C.ink, bold: x[1] === MARK.b0 });
		last = x.index + x[0].length;
	}
	if (last < s.length) out.push({ text: s.slice(last) });
	return out;
}

/** Title runs as words for satori's wrapping. A run that starts mid-word (the ";" after a coloured "$752") stays glued to
 * the word before it, so no gap opens before punctuation @param {{ text: string, color?: string }[]} rs */
function words(rs) {
	/** @type {{ text: string, color?: string }[][]} */
	const out = [];
	let glue = false;
	for (const r of rs) {
		const parts = r.text.replace(/\u202f/g, '\u00a0').split(' ');
		parts.forEach((w, i) => {
			if (w && i === 0 && glue && out.length) out[out.length - 1].push({ text: w, color: r.color });
			else if (w) out.push([{ text: w, color: r.color }]);
		});
		glue = !r.text.endsWith(' ');
	}
	return out;
}

/** @param {import('../figure.js').BarRow[]} rows */
function bars(rows) {
	const g = diverging(rows);
	const W = 400;
	return h('div', { flexDirection: 'column', gap: 6, position: 'relative' }, rows.map((r, i) => {
		const b = g.bars[i];
		return h('div', { alignItems: 'center', height: 50, background: r.emphasised ? C.tint : 'transparent', borderRadius: 4, paddingLeft: 8 }, [
			h('div', { flexDirection: 'column', width: 104 }, [t(r.label, { fontSize: 17, fontWeight: 700, color: r.emphasised ? C.ink : C.muted }), t(r.sub, { fontSize: 13, color: C.muted })]),
			h('div', { position: 'relative', width: W, height: 50 }, [
				h('div', { position: 'absolute', left: (g.zero / 100) * W, top: 4, width: 1, height: 42, background: C.ink }),
				b.side !== 'flat' && h('div', { position: 'absolute', top: 12, height: 26, left: (b.left / 100) * W, width: Math.max(2, (b.width / 100) * W), background: b.side === 'loss' ? C.loss : C.gain, borderRadius: b.side === 'loss' ? '4px 0 0 4px' : '0 4px 4px 0' }),
				h('div', { position: 'absolute', top: 14, ...(b.side === 'loss' ? { right: W - (b.labelAt / 100) * W + 8 } : { left: (b.labelAt / 100) * W + 8 }), fontSize: 17, fontWeight: 700, color: b.side === 'gain' ? C.gain : b.side === 'loss' ? C.loss : C.ink }, [r.valueText])
			])
		]);
	}));
}

/** The after-sell strip at 24 h, the title's horizon. The axis floor is −100 %; sells beyond +150 % are one diamond with its count
 * @param {Extract<import('../figure.js').Figure, { kind: 'strip' }>} f */
function strip(f) {
	const W = 500;
	const dot = 14;
	const s = beeswarm(f.values.map((x) => x.v), W, dot, 9);
	const up = Math.max(1, -s.minRow);
	const H = (up + Math.max(1, s.maxRow) + 1) * (dot + 2) + 10;
	const cy = (up + 0.5) * (dot + 2) + 5;
	const mx = s.x(f.median);
	const inside = (/** @type {number} */ x) => Math.min(W - dot / 2, Math.max(dot / 2, (x / 100) * W));
	return h('div', { flexDirection: 'column', paddingTop: 34 }, [
		h('div', { position: 'relative', width: W, height: H, borderBottom: `1px solid ${C.border}` }, [
			h('div', { position: 'absolute', left: (s.zero / 100) * W, top: -4, width: 1, height: H, background: C.ink }),
			h('div', { position: 'absolute', left: (mx / 100) * W, top: -30, height: H + 30, borderLeft: `2px solid ${C.dataInk}` }),
			h('div', { position: 'absolute', left: (mx / 100) * W + (mx > 60 ? -200 : 8), top: -32, width: 192, justifyContent: mx > 60 ? 'flex-end' : 'flex-start', fontSize: 16, fontWeight: 700 }, [f.medianText]),
			...s.dots.map((d) => h('div', { position: 'absolute', left: inside(d.x) - dot / 2, top: cy + d.row * (dot + 2) - dot / 2, width: dot, height: dot, borderRadius: dot, background: d.v >= 0 ? C.gain : C.surface, border: d.v >= 0 ? `2px solid ${C.surface}` : `3px solid ${C.loss}` })),
			s.overflow.high && h('div', { position: 'absolute', left: W - dot, top: cy - dot / 2, width: dot, height: dot, borderRadius: 2, transform: 'rotate(45deg)', background: C.gain, border: `2px solid ${C.surface}` }),
			s.overflow.high && h('div', { position: 'absolute', right: 0, top: -54, fontSize: 14, color: C.muted }, [`◆ ${m.se_over_label({ pct: pct(1.5, { signed: true }), n: s.overflow.high })}`])
		]),
		h('div', { position: 'relative', width: W, height: 22, marginTop: 6 }, stripTicks.map((tk, i) => h('div', { position: 'absolute', left: i === 0 ? 0 : i === stripTicks.length - 1 ? W - 60 : (tk.x / 100) * W - 30, width: 60, justifyContent: i === 0 ? 'flex-start' : i === stripTicks.length - 1 ? 'flex-end' : 'center', fontSize: 14, color: C.muted }, [tk.t === 0 ? m.se_axis_zero() : pct(tk.t, { signed: true })]))),
		h('div', { gap: 18, marginTop: 8, fontSize: 14, color: C.muted }, [t(f.legendUp, {}), t(f.legendDown, {}), s.perDot > 1 && t(m.se_per_dot({ k: s.perDot }), {})])
	]);
}

/** Every position as a column, best to worst, with both bracket labels and the $0 line. Past 60 columns the best 30 and the
 * worst 30 are drawn (never only the best), as on the page @param {Extract<import('../figure.js').Figure, { kind: 'columns' }>} f */
function cols(f) {
	const c = columns(f.results.map((r) => r.v), 60);
	const H = 230;
	const W = 500;
	const zero = (c.zero / 100) * H;
	const w = Math.max(3, Math.floor(W / c.cols.length) - 2);
	return h('div', { flexDirection: 'column' }, [
		t(f.topLabel, { fontSize: 15, fontWeight: 700, marginBottom: 6 }),
		h('div', { position: 'relative', width: W, height: H, gap: 2 }, [
			...c.cols.map((col) => h('div', { width: w, height: H, position: 'relative' }, [col.side !== 'flat' && h('div', { position: 'absolute', left: 0, width: w, ...(col.side === 'gain' ? { top: zero - (col.h / 100) * H, height: Math.max(1, (col.h / 100) * H), background: C.gain } : { top: zero, height: Math.max(1, (col.h / 100) * H), background: C.loss }) })])),
			h('div', { position: 'absolute', left: 0, top: zero, width: W, height: 1, background: C.ink }),
			t(m.card_zero(), { position: 'absolute', right: 0, top: zero - 20, fontSize: 13, color: C.muted })
		]),
		t(f.restLabel, { fontSize: 15, fontWeight: 700, marginTop: 6 }),
		c.hidden ? t(m.conc_hidden({ a: c.cols.length / 2, b: c.cols.length / 2, n: f.results.length }), { fontSize: 13, color: C.muted, marginTop: 2 }) : null
	]);
}

/** @param {import('../figure.js').MeterRow[]} rows */
function meters(rows) {
	return h('div', { flexDirection: 'column', gap: 18, paddingTop: 10 }, rows.map((r) => h('div', { alignItems: 'center', gap: 14 }, [
		t(r.label, { width: 150, fontSize: 18, fontWeight: 700, color: r.emphasised ? C.ink : C.muted }),
		h('div', { width: 220, height: 24, background: C.tint, borderRadius: '0 4px 4px 0' }, [h('div', { width: 220 * (r.rate ?? 0), height: 24, background: r.emphasised ? C.dataInk : C.muted, borderRadius: '0 4px 4px 0' })]),
		h('div', { flexDirection: 'column' }, [t(r.rateText, { fontSize: 20, fontWeight: 800 }), t(r.detail, { fontSize: 13, color: C.muted })])
	])));
}

/** The same figure as the exhibit on the page (figure.js) @param {import('../figure.js').Figure} f */
function figure(f) {
	switch (f.kind) {
		case 'bars': return bars(f.rows);
		case 'meters': return meters(f.rows);
		case 'strip': return strip(f);
		case 'columns': return cols(f);
	}
}

/** Title of the card when there is no finding: the same words as the page (NoPattern). The page's sentence points "below",
 * so the card says where to look instead @param {ReturnType<typeof headlineState> | null} head */
function noFinding(head) {
	if (!head || head.kind !== 'none') return { title: m.card_open_title(), text: m.card_busy() };
	if (head.reason === 'too_few_positions') return { title: m.nopat_title_too_few(), text: m.card_busy() };
	return { title: head.weak ? m.nopat_title_weak({ n: head.have }) : m.nopat_title_none(), text: m.card_busy() };
}

/**
 * @param {{ journal: import('#lib/types.js').Journal | null, address: string, days: number, sample: boolean }} o
 * @returns {Promise<Uint8Array>}
 */
export async function renderCard({ journal, address, days, sample }) {
	const head = journal && journal.stage === 2 ? headlineState(journal) : null;
	const ex = head?.kind === 'pattern' ? head.exhibit : null;
	const s = ex && journal ? say(ex, journal) : null;
	const none = noFinding(head);
	const titleRuns = s ? runs(s.title, s.tone) : [{ text: none.title }];
	const len = plain(s?.title ?? none.title).length;
	const size = len <= 56 ? 66 : len <= 80 ? 56 : 46;
	// The net result always rides along, so a card about one habit never hides that the wallet lost money overall
	const net = journal && journal.summary.positionsClosed ? netText(journal, 'card') : '';
	const netTone = journal ? (journal.summary.realizedUsd < 0 ? C.loss : journal.summary.realizedUsd > 0 ? C.gain : C.ink) : C.ink;
	const factsText = s ? plain(s.lede).split(/(?<=[.!?])\s/)[0] : none.text;
	const fig = ex && journal ? figureOf(ex, journal, (tk) => tokenName(tk).text) : null;
	const tree = h('div', { width: 1200, height: 630, flexDirection: 'column', background: C.surface, fontFamily: 'Archivo', color: C.ink }, [
		h('div', { height: 76, background: C.house, color: '#fff', alignItems: 'center', justifyContent: 'space-between', padding: '0 56px' }, [
			h('div', { alignItems: 'baseline', gap: 14 }, [t('HINDSIGHT', { fontSize: 32, fontWeight: 800, letterSpacing: '0.01em' }), t(m.card_window({ days }), { fontSize: 17, color: C.onHouseMuted })]),
			ex && t(m.card_key_finding({ n: ex.number }).toUpperCase(), { fontSize: 16, fontWeight: 700, letterSpacing: '0.08em', color: C.onHouseMuted })
		]),
		h('div', { height: 490, padding: '0 56px', alignItems: 'center', gap: 52 }, [
			h('div', { flexDirection: 'column', width: ex ? 560 : 900, flexShrink: 0 }, [
				h('div', { flexWrap: 'wrap', columnGap: size * 0.26, fontSize: size, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.03em' }, words(titleRuns).map((w) => h('div', {}, w.map((x) => h('span', { color: x.color ?? C.ink }, [x.text]))))),
				t(factsText, { marginTop: 22, fontSize: 21, lineHeight: 1.4, color: C.muted }),
				net && t(net, { marginTop: 14, fontSize: 21, fontWeight: 700, color: netTone })
			]),
			fig && h('div', { flexDirection: 'column', flex: 1, borderTop: `3px solid ${C.ink}`, paddingTop: 14 }, [t(s?.sub ?? '', { fontSize: 15, color: C.muted, marginBottom: 14, lineHeight: 1.3 }), figure(fig)])
		]),
		h('div', { height: 64, borderTop: `1px solid ${C.border}`, alignItems: 'center', justifyContent: 'space-between', padding: '0 56px', fontSize: 16, color: C.muted }, [
			h('div', { alignItems: 'center', gap: 10 }, [t(shortAddress(address), { fontFamily: 'Mono', fontSize: 17, color: C.ink }), t(`· ${journal ? dateRange(journal.window.from, journal.window.to) : ''} · ${m.card_data()}`, {})]),
			h('div', { alignItems: 'center', gap: 14 }, [sample && t(m.stamp_sample_wallet().toUpperCase(), { fontSize: 12, fontWeight: 700, color: C.risk, background: C.riskSoft, padding: '2px 7px', borderRadius: 3, letterSpacing: '0.04em' }), t(m.tagline(), { fontWeight: 700, color: C.ink })])
		])
	]);
	const svg = await satori(/** @type {any} */ (tree), { width: 1200, height: 630, fonts: loadFonts() });
	return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
