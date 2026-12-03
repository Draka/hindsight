import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clip, dateRange, duration, initials, int, pct, shortAddress, share, usd } from '../src/lib/format.js';

test('usd signs with U+2212 and never prints -0', () => {
	assert.equal(usd(-1212.4, { signed: true }), '−$1,212');
	assert.equal(usd(486, { signed: true }), '+$486');
	assert.equal(usd(-0.001, { signed: true }), '$0');
	assert.equal(usd(-0.4, { signed: true, cents: false }), '−$0.40');
	assert.equal(usd(0, { signed: true }), '$0');
	assert.equal(usd(-0, { signed: true }), '$0');
	assert.equal(usd(25.4), '$25');
	assert.equal(usd(92.37, { cents: true }), '$92.37');
	assert.equal(usd(null), '–');
});

test('usd rounds to zero without a sign', () => {
	assert.equal(usd(-0.004, { signed: true, cents: true }), '$0');
	assert.equal(usd(0.004, { signed: true, cents: true }), '$0');
});

test('usd compact', () => {
	assert.equal(usd(410_000, { compact: true }), '$410K');
	assert.equal(usd(1_200_000, { compact: true }), '$1.2M');
	assert.equal(usd(4289, { compact: true }), '$4.3K');
	assert.equal(usd(800, { compact: true }), '$800');
});

test('usd follows the locale separators', () => {
	assert.equal(usd(-1212, { signed: true, locale: 'es' }), '−$1.212');
});

test('pct signs, keeps one decimal under 10 %, and never prints -0', () => {
	assert.equal(pct(0.22, { signed: true }), '+22 %');
	assert.equal(pct(-0.7409, { signed: true }), '−74 %');
	assert.equal(pct(0.0556, { signed: true }), '+5.6 %');
	assert.equal(pct(-0.0001, { signed: true }), '0 %');
	assert.equal(pct(0, { signed: true }), '0 %');
	assert.equal(pct(null), '–');
});

test('share and int', () => {
	assert.equal(share(0.818), '82 %');
	assert.equal(int(-1234.6), '−1,235');
});

test('duration uses two units at most', () => {
	assert.equal(duration(45), '45 s');
	assert.equal(duration(790), '13 m');
	assert.equal(duration(9 * 3600 + 40 * 60), '9 h 40 m');
	assert.equal(duration(4 * 86400 + 2 * 3600), '4 d 2 h');
	assert.equal(duration(2 * 86400), '2 d');
	assert.equal(duration(null), '–');
});

test('addresses, names and marks', () => {
	assert.equal(shortAddress('6AA1md7uzM9fHGfvrEoPbKuuXCh2g4y4MFChGSPS13no'), '6AA1…13no');
	assert.equal(clip('ChainChomp131ABCDEF'), 'ChainChomp131…');
	assert.equal(clip('SHORT'), 'SHORT');
	assert.equal(initials('pipkin'), 'PI');
	assert.equal(initials('$%'), '?');
	assert.equal(initials(null), '?');
});

test('dateRange is in UTC', () => {
	assert.match(dateRange(1788546075, 1796322075), /Sep \d+.*Dec \d+, 2026/);
});
