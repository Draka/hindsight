// The sentences around the numbers: titles must match their figures, money sentences must follow the sign of the money they
// print, counts must be pluralized, names must be screened. Runs phrase.js and figure.js against the real message catalogs.
import { setLocale } from './helpers/paraglide.js';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { before, describe, test } from 'node:test';

const { plain, say, pl, tokenName, counterLine } = await import('../src/lib/phrase.js');
const { figureOf, figureTexts } = await import('../src/lib/figure.js');
const { findingOf, counterEvidence } = await import('../src/lib/view/findings.js');
const { streamJournal } = await import('../src/lib/server/journal.js');
const { displayName, cleanText } = await import('../src/lib/journal/names.js');
const { createFixtureGet, WALLETS } = await import('./helpers/fixture-api.js');

/** Numbers in a text, grouping removed ("1,349" and "1.349" -> "1349"; "0.3" stays) @param {string} s */
const numbers = (s) => [...s.matchAll(/\d+(?:[.,]\d+)*/g)].map((x) => x[0].replace(/[.,](?=\d{3}\b)/g, ''));

/** @type {Record<string, import('../src/lib/types.js').Journal>} */
const journals = {};
before(async () => {
	for (const name of WALLETS) {
		const api = createFixtureGet(name);
		for await (const s of streamJournal(api.get, api.address, { now: api.now, days: 90 })) journals[name] = s;
	}
});

describe('exhibit titles match their figures', () => {
	for (const locale of /** @type {const} */ (['en', 'es'])) {
		test(`every number in a title appears in that exhibit's figure data (${locale}, all fixtures, weak signals included)`, () => {
			setLocale(locale);
			let checked = 0;
			for (const [name, j] of Object.entries(journals)) {
				for (const p of j.patterns) {
					const ex = /** @type {any} */ (findingOf(j, p.id));
					const title = plain(say(ex, j).title);
					const data = new Set(figureTexts(figureOf(ex, j)).flatMap(numbers));
					for (const n of numbers(title)) assert.ok(data.has(n), `${name} ${p.id}: "${n}" of "${title}" is not in the figure (${[...data].join(' ')})`);
					checked++;
				}
			}
			assert.ok(checked >= 15, `checked ${checked} titles`);
			setLocale('en');
		});
	}

	test('the after-sell figure plots the same horizon and the same sells as the title (24 h)', () => {
		for (const j of Object.values(journals)) {
			const p = j.patterns.find((x) => x.id === 'sells_early');
			if (!p) continue;
			const f = /** @type {any} */ (figureOf(/** @type {any} */ (findingOf(j, p.id)), j));
			assert.equal(f.kind, 'strip');
			assert.equal(f.values.length, p.claim.h24.n);
			assert.equal(f.values.filter((/** @type {any} */ v) => v.v > 0).length, p.claim.h24.higher);
			assert.equal(f.values.filter((/** @type {any} */ v) => v.v < 0).length, p.claim.h24.lower);
		}
	});

	test('the 7-day counts are over the same sells as the 24-hour ones (the evidence), so the rail and the sentence agree', () => {
		for (const j of Object.values(journals)) {
			const p = j.patterns.find((x) => x.id === 'sells_early');
			if (!p) continue;
			const ev = new Set(p.evidence);
			const d7 = j.sells.filter((s) => ev.has(s.id) && s.after.d7.changePct !== null);
			assert.equal(p.claim.d7.n, d7.length);
			const lines = counterEvidence(p, j);
			const other = /** @type {any} */ (lines.find((l) => l.key === 'sells_other_way'));
			assert.equal(other.horizon, 'h24');
			assert.equal(other.of, p.claim.h24.n);
		}
	});
});

describe('money direction follows the sign of the dollar figure printed', () => {
	/** @param {number} d24 @param {number} d7 @param {'sold_early' | 'sold_well'} direction */
	const fake = (d24, d7, direction) => {
		const pattern = /** @type {any} */ ({
			id: 'sells_early', n: 10, evidence: [], weak: false, groups: [],
			claim: { direction, positions: 6, h24: { n: 10, medianChangePct: 0.05, higher: direction === 'sold_early' ? 6 : 4, lower: direction === 'sold_early' ? 4 : 6, deltaUsd: d24 }, d7: { n: 8, medianChangePct: 0.1, higher: 5, lower: 3, deltaUsd: d7 } }
		});
		return say(/** @type {any} */ ({ number: 1, id: 'sells_early', pattern, isHeadline: true, unit: 'sells' }), /** @type {any} */ ({ positions: [], sells: [], tokens: [] }));
	};

	test('"sold early" with a negative 24 h dollar figure says "less", and says the dollars point the other way', () => {
		const lede = plain(fake(-120, 40, 'sold_early').lede);
		assert.match(lede, /\$120 less a day later/);
		assert.match(lede, /other way/);
		assert.doesNotMatch(lede, /\$120 more/);
		// One horizon per sentence: the week has its own sign
		assert.match(lede, /\$40 more a week later/);
	});

	test('"sold well" with a positive dollar figure says "more"; agreeing signs read plainly', () => {
		assert.match(plain(fake(75, -10, 'sold_well').lede), /\$75 more a day later.*other way|other way.*\$75 more a day later/);
		const agree = plain(fake(-75, -10, 'sold_well').lede);
		assert.match(agree, /\$75 less a day later/);
		assert.doesNotMatch(agree, /other way/);
		assert.match(agree, /\$10 less a week later/);
	});

	test('fixtures: every money sentence matches the sign of its delta (the winner wallet once said "$156 more" for −$156)', () => {
		for (const j of Object.values(journals)) {
			const p = j.patterns.find((x) => x.id === 'sells_early');
			if (!p) continue;
			const lede = plain(say(/** @type {any} */ (findingOf(j, p.id)), j).lede);
			const d24 = p.claim.h24.deltaUsd;
			if (Math.abs(d24) >= 0.5) assert.match(lede, d24 > 0 ? /more a day later/ : /less a day later/);
			const d7 = p.claim.d7;
			if (d7.medianChangePct !== null && Math.abs(d7.deltaUsd) >= 0.5) assert.match(lede, d7.deltaUsd > 0 ? /more a week later/ : /less a week later/);
		}
	});
});

describe('counts are pluralized', () => {
	const en = JSON.parse(readFileSync(new URL('../messages/en.json', import.meta.url), 'utf8'));
	const es = JSON.parse(readFileSync(new URL('../messages/es.json', import.meta.url), 'utf8'));

	test('every _one has an _other in both languages', () => {
		for (const d of [en, es]) for (const k of Object.keys(d)) if (k.endsWith('_one')) assert.ok(d[k.replace(/_one$/, '_other')], k);
	});

	test('a message whose count can be 1 is a plural pair (or its count can never be 1)', () => {
		// Counts that are at least 2 by construction (pattern minimums, the 30/90-day window, totals of patterns)
		const atLeastTwo = new Set([
			'window_days_other', 'empty_title', 'empty_title_cash', 'card_window', 'nopat_title_weak', 'nopat_text_none', 'nopat_text_weak', 'nopat_text_too_few', 'se_aria',
			'se_path_sub', 'se_legend_total', 'conc_aria', 'conc_hidden', 'conc_rest', 'show_all', 'age_lede_pool', 'age_lede_token', 'conc_lede', 'meter_counts', 'meter_aria',
			'counter_sells_other_way_v', 'counter_age_focus_won_v', 'counter_conc_other_winners_v', 'se_title_early', 'se_title_well', 'se_title_even', 'se_week_more', 'se_week_less',
			'se_week_zero', 'conc_title', 'conc_title_rest_lost', 'conc_top', 'weak_counts_group', 'weak_counts_sells', 'weak_counts_conc', 'hold_lede', 'kd_rows_open', 'kd_rows_excluded',
			'kd_positions_flat', 'kd_positions_open', 'kd_positions_detail', 'progress_elapsed', 'unit_min', 'unit_h', 'unit_d', 'unit_mo', 'card_key_finding', 'exhibit', 'exhibit_sub', 'finding_short',
			'recon_method_off', 'size_title_better', 'size_title_worse', 'sheet_shown',
			// a label and its count ("Beyond +150 %: 1"), and a sentence whose counts arrive already pluralized
			'se_over_label', 'position_text'
		]);
		const countParam = /\{(n|buys|sells|open|partial|count|matched|compared|total|restN|nw|nl)\}/;
		const bad = Object.keys(en).filter((k) => !k.startsWith('$') && countParam.test(en[k]) && !/_(one|other)$/.test(k) && !atLeastTwo.has(k));
		assert.deepEqual(bad, []);
	});

	test('pl() picks the singular for 1 and the plural for 0 and 2, in both languages', () => {
		for (const l of /** @type {const} */ (['en', 'es'])) {
			setLocale(l);
			for (const base of ['kd_buys', 'position_sells', 'names_hidden_note', 'recon_not_included', 'kd_rows_total', 'note_count', 'positions_sub']) {
				const one = pl(base, 1, { n: 1 });
				const two = pl(base, 2, { n: 2 });
				assert.doesNotMatch(one, /\b1 (buys|sells|rows|positions|tokens|names|swaps|compras|ventas|filas|posiciones)\b/, `${l} ${base}: ${one}`);
				assert.equal(pl(base, 0, { n: 0 }).replace('0', ''), two.replace('2', ''), `${l} ${base}: zero takes the plural`);
			}
		}
		setLocale('en');
	});
});

describe('templates keep their spaces', () => {
	/** @param {string} dir @returns {string[]} */
	const svelteFiles = (dir) => readdirSync(dir).flatMap((f) => {
		const p = join(dir, f);
		if (statSync(p).isDirectory()) return p.includes('paraglide') ? [] : svelteFiles(p);
		return p.endsWith('.svelte') ? [p] : [];
	});

	test('no {#if} or {:else} block starts or ends with a bare space before text (Svelte trims it: "43 lost· 5 flat")', () => {
		const bad = [];
		for (const f of svelteFiles(new URL('../src', import.meta.url).pathname)) {
			const src = readFileSync(f, 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
			for (const re of [/\{(?:#if|:else(?: if)?)[^}]*\}[ \t]+(?!\{' ')\S/g, /[^\s>}][ \t]+\{\/if\}/g]) for (const x of src.matchAll(re)) bad.push(`${f.split('/src/')[1]}: ${x[0]}`);
		}
		assert.deepEqual(bad, []);
	});
});

describe('token names', () => {
	test('offensive names are hidden unless revealed, also when the word hides behind invisible characters', () => {
		assert.equal(displayName({ symbol: 'SHITCOIN' }).hidden, true);
		assert.equal(displayName({ symbol: 'BONK' }).hidden, false);
		assert.equal(displayName({ symbol: 'SH​IT' }).hidden, true);
		assert.equal(displayName({ symbol: 'OK', name: 'fuck you' }).text, 'Hidden name');
		assert.equal(displayName({ symbol: 'SHIT' }, { reveal: true }).text, 'SHIT');
		assert.equal(tokenName({ symbol: 'SHIT' }).text, 'Hidden name');
	});

	test('bidi overrides and control characters are stripped; clipping never splits an emoji', () => {
		assert.equal(cleanText('X‮52$+'), 'X52$+');
		assert.equal(cleanText('A⁦B⁩\u0007'), 'AB');
		const fam = '👨‍👩‍👧';
		const t = displayName({ symbol: 'ABCDEFGHIJKLM' + fam + 'Z' }).text;
		assert.equal(t, 'ABCDEFGHIJKLM…');
		assert.equal(displayName({ symbol: fam + fam }).text, fam + fam);
		assert.equal(displayName({ symbol: null, name: null, mint: 'So11111111111111111111111111111111111111112' }).text, 'So11…1112');
	});

	test('the counter-evidence rail screens names through the same helper', () => {
		const line = counterLine({ key: 'conc_worst', token: { symbol: 'NAZI' }, usd: -5 });
		assert.match(line.value, /^Hidden name/);
		assert.match(counterLine({ key: 'conc_worst', token: { symbol: 'NAZI' }, usd: -5 }, true).value, /^NAZI/);
	});
});
