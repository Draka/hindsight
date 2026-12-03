// Prints a readable journal for a fixture wallet. Usage: node tools/journal-report.mjs <mixed|loser|winner|stress>
import { loadJournal } from '../src/lib/server/journal.js';
import { createFixtureGet } from '../tests/helpers/fixture-api.js';

const name = process.argv[2];
if (!name) {
	console.error('usage: node tools/journal-report.mjs <mixed|loser|winner|stress>');
	process.exit(1);
}
const { get, address, now, calls } = createFixtureGet(name);
const j = await loadJournal(get, address, { now, days: 90 });

const usd = (/** @type {number | null | undefined} */ x) => (x === null || x === undefined ? '   n/a' : (x < 0 ? '-$' : '$') + Math.abs(x).toFixed(2));
const pct = (/** @type {number | null | undefined} */ x) => (x === null || x === undefined ? 'n/a' : (x * 100).toFixed(0) + '%');
const dur = (/** @type {number | null} */ s) => (s === null ? 'n/a' : s < 3600 ? Math.round(s / 60) + 'm' : s < 86400 ? (s / 3600).toFixed(1) + 'h' : (s / 86400).toFixed(1) + 'd');
const pad = (/** @type {any} */ s, /** @type {number} */ n) => String(s).padEnd(n).slice(0, n);
const padL = (/** @type {any} */ s, /** @type {number} */ n) => String(s).padStart(n);

const s = j.summary;
console.log(`=== ${name}  ${j.address}`);
console.log(`window ${new Date(j.window.from * 1000).toISOString().slice(0, 10)} .. ${new Date(j.window.to * 1000).toISOString().slice(0, 10)}  first trade ${j.window.firstTradeTime ? new Date(j.window.firstTradeTime * 1000).toISOString().slice(0, 10) : 'n/a'}  completeHistory=${j.window.completeHistory}  (${calls()} fixture calls)`);
console.log(`realized ${usd(s.realizedUsd)}   won ${s.positionsWon}  lost ${s.positionsLost}  flat ${s.positionsFlat}  open ${s.positionsOpen}  partial ${s.positionsPartial}  uncertain ${s.positionsUncertain}`);
console.log(`trades(tx) ${s.trades}  legs ${s.legs}  median hold ${dur(s.medianHoldSeconds)}  win rate ${pct(s.winRate)}  best ${usd(s.bestUsd)}  worst ${usd(s.worstUsd)}  partial proceeds ${usd(s.partialProceedsUsd)}  uncertain ${usd(s.uncertainRealizedUsd)}`);
console.log(`positions in patterns: ${s.positionsInPatterns}`);

console.log('\n-- headline');
const head = j.headline.patternId;
console.log(head ? `${head}` : `none (${j.headline.reason}, min strength ${j.headline.minStrength})`);
console.log('\n-- patterns (ranked)');
for (const p of j.patterns) console.log(`${p.id === head ? '*' : ' '} ${pad(p.id, 14)} n=${padL(p.n, 3)} strength=${p.strength.toFixed(3)} effect=${p.effect.toFixed(2)}  ${claimLine(p)}`);
if (!j.patterns.length) console.log('  (no pattern with enough evidence)');

/** @param {any} p */
function claimLine(p) {
	const c = p.claim;
	switch (p.id) {
		case 'sells_early':
			return `${c.direction}: 24h median ${pct(c.h24.medianChangePct)} (${c.h24.higher} higher / ${c.h24.lower} lower, n=${c.h24.n}, ${usd(c.h24.deltaUsd)}); 7d median ${pct(c.d7.medianChangePct)} (n=${c.d7.n})`;
		case 'age_at_buy':
			return `[${c.basis}] weakest bucket ${c.focus}: n=${c.focusStats.n} win ${pct(c.focusStats.winRate)} result ${usd(c.focusStats.realized)} vs rest n=${c.rest.n} win ${pct(c.rest.winRate)} (${c.unknownExcluded} unknown age excluded)`;
		case 'concentration':
			return `top ${c.k} of ${c.winners} winners = ${pct(c.share)} of gains ${usd(c.totalGainUsd)}; the other ${c.rest.n} total ${usd(c.rest.realized)}`;
		case 'streak':
			return `after win ${pct(c.afterWin.winRate)} (n=${c.afterWin.n}) vs after loss ${pct(c.afterLoss.winRate)} (n=${c.afterLoss.n})`;
		case 'hold_time':
			return `best ${c.best} worst ${c.worst}: ` + c.buckets.map((/** @type {any} */ b) => `${b.id} n=${b.n} win ${pct(b.winRate)} ${usd(b.realized)}`).join(' | ');
		case 'size':
			return c.groups.map((/** @type {any} */ g) => `${g.id} n=${g.n} win ${pct(g.winRate)} ${usd(g.realized)}`).join(' | ');
		default:
			return '';
	}
}

console.log('\n-- positions (5 best, 5 worst, closed complete)');
const closed = j.positions.filter((p) => p.status === 'closed' && p.quality === 'complete').sort((a, b) => b.realized - a.realized);
for (const p of [...closed.slice(0, 5), ...closed.slice(-5)]) {
	const age = p.context?.tokenAge;
	console.log(`  ${pad(p.symbol ?? p.mint.slice(0, 6), 12)} cost ${padL(usd(p.cost), 10)} result ${padL(usd(p.realized), 10)} hold ${padL(dur(p.holdSeconds), 6)} buys ${p.buys} sells ${p.sells} age ${age?.bucket}${age?.lowerBound ? '+' : ''} vol% ${pct(p.context?.volumeShare?.share)}`);
}
const odd = j.positions.filter((p) => p.quality !== 'complete');
console.log(`\n-- partial/uncertain rows: ${odd.length}`);
for (const p of odd.slice(0, 8)) console.log(`  ${pad(p.symbol ?? p.mint.slice(0, 6), 12)} ${p.quality} ${p.incompleteReason} proceeds ${usd(p.proceeds)}`);

console.log('\n-- after-sell coverage');
const k = (/** @type {'h24'|'d7'} */ h) => j.sells.filter((x) => x.after[h].changePct !== null).length;
const reasons = (/** @type {'h24'|'d7'} */ h) => {
	/** @type {Record<string, number>} */
	const r = {};
	for (const x of j.sells) if (x.after[h].reason) r[x.after[h].reason] = (r[x.after[h].reason] ?? 0) + 1;
	return JSON.stringify(r);
};
console.log(`sells ${j.sells.length}: 24h price ${k('h24')} ${reasons('h24')}; 7d price ${k('d7')} ${reasons('d7')}`);

console.log('\n-- reconciliation vs /pnl (average cost, cash rows dropped)');
const r = j.reconciliation;
console.log(`tokens ${r.accuracy.tokens}  matched ${r.accuracy.matched}  mismatched ${r.accuracy.mismatched}  counts equal ${r.accuracy.countsEqual}  complete history ${r.accuracy.complete}`);
console.log(`CG ${usd(r.wallet.cgRealizedUsd)}  replica ${usd(r.wallet.replicaRealizedUsd)}  diff ${usd(r.wallet.cgVsReplica.total)}  = ` + Object.entries(r.wallet.cgVsReplica.byReason).map(([k2, v]) => `${k2} ${usd(v)}`).join('  '));
console.log(`CG vs journal ${usd(r.wallet.cgVsJournal.total)} = ` + Object.entries(r.wallet.cgVsJournal.byReason).map(([k2, v]) => `${k2} ${usd(v)}`).join('  '));
console.log(`replica -> journal ${usd(r.wallet.replicaRealizedUsd - r.wallet.journalRealizedUsd)} = incomplete rows ${usd(r.wallet.journalGap.incompleteRows)}  route hops ${usd(r.wallet.journalGap.routeHops)}  cycle method ${usd(r.wallet.journalGap.cycleMethod)}  (journal ${usd(r.wallet.journalRealizedUsd)})`);
console.log(`rows that differ from CoinGecko: ${r.rows.filter((x) => x.status !== 'match').length}`);
for (const x of r.rows.filter((x) => x.status !== 'match')) {
	console.log(`  ${pad(x.symbol ?? x.mint.slice(0, 6), 12)} ${pad(x.status, 8)} ${pad(x.reason, 16)} CG ${padL(usd(x.cg?.realized), 10)} ours ${padL(usd(x.ours.realized), 10)} diff ${padL(usd(x.diff), 10)}  buys ${x.cg?.buyCount ?? '-'}/${x.ours.buyCount} sells ${x.cg?.sellCount ?? '-'}/${x.ours.sellCount}`);
}
const explained = r.rows.filter((x) => x.journalReason).sort((a, b) => Math.abs(b.cg?.realized ?? 0) - Math.abs(a.cg?.realized ?? 0));
console.log(`tokens where the journal number differs from the replica (partial/uncertain rows or cycle method): ${explained.length}`);
for (const x of explained.slice(0, 8)) {
	console.log(`  ${pad(x.symbol ?? x.mint.slice(0, 6), 12)} ${pad(x.journalReason, 16)} CG ${padL(usd(x.cg?.realized), 10)} journal ${padL(usd(x.journalRealized), 10)} incomplete rows ${padL(usd(x.incompleteRealized), 10)}`);
}
console.log('\n-- notes');
for (const n of j.notes) console.log(`  [${n.severity}] ${n.code}${n.n !== undefined ? ' (' + n.n + ')' : ''}`);
