// The share card: 1200x630 PNG of the key finding, light theme, drawn on the server with satori (tree -> SVG) and resvg (SVG -> PNG).
// Same tokens as the app. Archivo is embedded as static weights (satori cannot read variable fonts), so the width axis is
// approximated with tighter tracking. Pure rendering: the caller supplies the journal and runs it inside the right language.
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { diverging, beeswarm } from '../view/charts.js';
import { describe, headlineState, sellsWithPrice } from '../view/findings.js';
import { dateRange, shortAddress, usd, pct, share } from '../f.js';
import { m } from '../paraglide/messages.js';
import { MARK, plain, say } from '../phrase.js';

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
const t = (text, style) => h('div', { ...style }, [text]);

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

/** @param {{ label: string, sub: string, value: number, emphasised: boolean }[]} rows */
function bars(rows) {
	const g = diverging(rows);
	const W = 400;
	return h('div', { flexDirection: 'column', gap: 6, position: 'relative' }, rows.map((r, i) => {
		const b = g.bars[i];
		const labelW = b.side === 'loss' ? undefined : 90;
		return h('div', { alignItems: 'center', height: 50, background: r.emphasised ? C.tint : 'transparent', borderRadius: 4, paddingLeft: 8 }, [
			h('div', { flexDirection: 'column', width: 104 }, [t(r.label, { fontSize: 17, fontWeight: 700, color: r.emphasised ? C.ink : C.muted }), t(r.sub, { fontSize: 13, color: C.muted })]),
			h('div', { position: 'relative', width: W, height: 50 }, [
				h('div', { position: 'absolute', left: (g.zero / 100) * W, top: 4, width: 1, height: 42, background: C.ink }),
				b.side !== 'flat' && h('div', { position: 'absolute', top: 12, height: 26, left: (b.left / 100) * W, width: Math.max(2, (b.width / 100) * W), background: b.side === 'loss' ? C.loss : C.gain, borderRadius: b.side === 'loss' ? '4px 0 0 4px' : '0 4px 4px 0' }),
				h('div', { position: 'absolute', top: 14, ...(b.side === 'loss' ? { right: W - (b.labelAt / 100) * W + 8 } : { left: (b.labelAt / 100) * W + 8 }), fontSize: 17, fontWeight: 700, color: b.side === 'gain' ? C.gain : b.side === 'loss' ? C.loss : C.ink, ...(labelW ? {} : {}) }, [usd(r.value, { signed: true })])
			])
		]);
	}));
}

/** @param {number[]} values @param {number} median */
function strip(values, median) {
	const W = 500;
	const dot = 14;
	const s = beeswarm(values, W, dot);
	const up = Math.max(1, -s.minRow);
	const H = (up + Math.max(1, s.maxRow) + 1) * (dot + 2) + 10;
	const cy = (up + 0.5) * (dot + 2) + 5;
	const mx = s.x(median);
	return h('div', { flexDirection: 'column', paddingTop: 34 }, [
		h('div', { position: 'relative', width: W, height: H, borderBottom: `1px solid ${C.border}` }, [
			h('div', { position: 'absolute', left: (s.zero / 100) * W, top: -4, width: 1, height: H, background: C.ink }),
			h('div', { position: 'absolute', left: (mx / 100) * W, top: -30, height: H + 30, borderLeft: `2px solid ${C.dataInk}` }),
			h('div', { position: 'absolute', left: (mx / 100) * W + (mx > 70 ? -140 : 8), top: -32, width: 132, justifyContent: mx > 70 ? 'flex-end' : 'flex-start', fontSize: 16, fontWeight: 700 }, [m.se_median({ pct: pct(median, { signed: true }) })]),
			...[['low', 0, s.overflow.low], ['high', 100, s.overflow.high]].filter(([, , n]) => n).map(([side, x]) => h('div', { position: 'absolute', left: (/** @type {number} */ (x) / 100) * W - dot / 2, top: cy - dot / 2, width: dot, height: dot, borderRadius: 2, transform: 'rotate(45deg)', background: side === 'high' ? C.gain : C.surface, border: side === 'high' ? 'none' : `3px solid ${C.loss}` })),
			...s.dots.map((d) => h('div', { position: 'absolute', left: (d.x / 100) * W - dot / 2, top: cy + d.row * (dot + 2) - dot / 2, width: dot, height: dot, borderRadius: d.over ? 2 : dot, background: d.v >= 0 ? C.gain : C.surface, border: d.v >= 0 ? 'none' : `3px solid ${C.loss}` }))
		]),
		h('div', { position: 'relative', width: W, height: 22, marginTop: 6 }, [-0.5, 0, 0.5, 1, 1.5].map((tk) => h('div', { position: 'absolute', left: (s.x(tk) / 100) * W - 30, width: 60, justifyContent: 'center', fontSize: 14, color: C.muted }, [tk === 0 ? m.se_axis_zero() : pct(tk, { signed: true })])))
	]);
}

/** @param {number[]} results */
function columns(results) {
	const sorted = [...results].sort((a, b) => b - a).slice(0, 60);
	const max = Math.max(0, ...sorted);
	const min = Math.min(0, ...sorted);
	const span = max - min || 1;
	const H = 250;
	const top = (max / span) * H;
	const w = Math.max(4, Math.floor(500 / sorted.length) - 2);
	return h('div', { position: 'relative', width: 500, height: H, gap: 2 }, [
		...sorted.map((v) => h('div', { width: w, height: H, position: 'relative' }, [h('div', { position: 'absolute', left: 0, width: w, ...(v >= 0 ? { top: top - (v / span) * H, height: Math.max(1, (v / span) * H), background: C.gain } : { top, height: Math.max(1, (-v / span) * H), background: C.loss }) })])),
		h('div', { position: 'absolute', left: 0, top, width: 500, height: 1, background: C.ink })
	]);
}

/** @param {{ label: string, rate: number | null, n: number }[]} rows */
function meters(rows) {
	return h('div', { flexDirection: 'column', gap: 22, paddingTop: 10 }, rows.map((r) => h('div', { alignItems: 'center', gap: 14 }, [
		t(r.label, { width: 150, fontSize: 18, fontWeight: 700 }),
		h('div', { width: 240, height: 26, background: C.tint, borderRadius: '0 4px 4px 0' }, [h('div', { width: 240 * (r.rate ?? 0), height: 26, background: C.dataInk, borderRadius: '0 4px 4px 0' })]),
		h('div', { flexDirection: 'column' }, [t(share(r.rate), { fontSize: 20, fontWeight: 800 }), t(m.meter_detail({ n: r.n }), { fontSize: 13, color: C.muted })])
	])));
}

/** @param {ReturnType<typeof import('../view/findings.js').exhibits>[number]} ex @param {import('#lib/types.js').Journal} j */
function figure(ex, j) {
	const d = describe(ex.pattern);
	/** @type {Record<string, any>} */
	const msg = m;
	switch (d.id) {
		case 'age_at_buy':
			return bars(ex.pattern.claim.buckets.filter((/** @type {any} */ b) => b.n > 0).map((/** @type {any} */ b) => ({ label: msg[`age_short_${b.id}`](), sub: String(b.n), value: b.realized, emphasised: b.id === d.bucket })));
		case 'hold_time':
			return bars(d.buckets.filter((/** @type {any} */ b) => b.n > 0).map((/** @type {any} */ b) => ({ label: msg[`hold_short_${b.id}`](), sub: String(b.n), value: b.realized, emphasised: b.id === d.worst.id })));
		case 'size':
			return bars(d.groups.map((/** @type {any} */ g) => ({ label: msg[`size_${g.id}`](), sub: String(g.n), value: g.realized, emphasised: false })));
		case 'sells_early': {
			const hz = d.d7 ? 'd7' : 'h24';
			return strip(sellsWithPrice(j, ex.pattern, hz).map((s) => s.after[hz].changePct), d.d7 ? d.d7.median : d.median24);
		}
		case 'concentration':
			return columns(ex.pattern.evidence.map((id) => j.positions.find((p) => p.id === id)?.realized ?? 0));
		case 'streak':
			return meters([{ label: m.streak_after_win(), rate: d.afterWin.winRate, n: d.afterWin.n }, { label: m.streak_after_loss(), rate: d.afterLoss.winRate, n: d.afterLoss.n }]);
	}
}

/**
 * @param {{ journal: import('#lib/types.js').Journal | null, address: string, days: number, sample: boolean }} o
 * @returns {Promise<Uint8Array>}
 */
export async function renderCard({ journal, address, days, sample }) {
	const head = journal && journal.stage === 2 ? headlineState(journal) : null;
	const ex = head?.kind === 'pattern' ? head.exhibit : null;
	const s = ex && journal ? say(ex, journal) : null;
	const titleRuns = s ? runs(s.title, s.tone) : [{ text: m.card_no_finding() }];
	const len = plain(s?.title ?? m.card_no_finding()).length;
	const size = len <= 56 ? 66 : len <= 80 ? 56 : 46;
	const factsText = s ? plain(s.lede).split(/(?<=[.!?])\s/)[0] : m.card_no_finding_text();
	const tree = h('div', { width: 1200, height: 630, flexDirection: 'column', background: C.surface, fontFamily: 'Archivo', color: C.ink }, [
		h('div', { height: 76, background: C.house, color: '#fff', alignItems: 'center', justifyContent: 'space-between', padding: '0 56px' }, [
			h('div', { alignItems: 'baseline', gap: 14 }, [t('HINDSIGHT', { fontSize: 32, fontWeight: 800, letterSpacing: '0.01em' }), t(m.card_window({ days }), { fontSize: 17, color: C.onHouseMuted })]),
			ex && t(m.card_key_finding({ n: ex.number }).toUpperCase(), { fontSize: 16, fontWeight: 700, letterSpacing: '0.08em', color: C.onHouseMuted })
		]),
		h('div', { height: 490, padding: '0 56px', alignItems: 'center', gap: 52 }, [
			h('div', { flexDirection: 'column', width: ex ? 560 : 900, flexShrink: 0 }, [
				h('div', { flexWrap: 'wrap', columnGap: size * 0.26, fontSize: size, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.03em' }, titleRuns.flatMap((r) => r.text.replace(/\u202f/g, '\u00a0').split(' ').filter(Boolean).map((w) => h('div', { color: r.color ?? C.ink }, [w])))),
				t(factsText, { marginTop: 22, fontSize: 21, lineHeight: 1.4, color: C.muted })
			]),
			ex && journal && h('div', { flexDirection: 'column', flex: 1, borderTop: `3px solid ${C.ink}`, paddingTop: 14 }, [t(s?.sub ?? '', { fontSize: 15, color: C.muted, marginBottom: 14, lineHeight: 1.3 }), figure(ex, journal)])
		]),
		h('div', { height: 64, borderTop: `1px solid ${C.border}`, alignItems: 'center', justifyContent: 'space-between', padding: '0 56px', fontSize: 16, color: C.muted }, [
			h('div', { alignItems: 'center', gap: 10 }, [t(shortAddress(address), { fontFamily: 'Mono', fontSize: 17, color: C.ink }), t(`· ${journal ? dateRange(journal.window.from, journal.window.to) : ''} · ${m.card_data()}`, {})]),
			h('div', { alignItems: 'center', gap: 14 }, [sample && t(m.stamp_sample_wallet().toUpperCase(), { fontSize: 12, fontWeight: 700, color: C.risk, background: C.riskSoft, padding: '2px 7px', borderRadius: 3, letterSpacing: '0.04em' }), t(m.tagline(), { fontWeight: 700, color: C.ink })])
		])
	]);
	const svg = await satori(/** @type {any} */ (tree), { width: 1200, height: 630, fonts: loadFonts() });
	return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
