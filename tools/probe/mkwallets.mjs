import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const W={mixed:'28TRsk',loser:'6AA1md',winner:'FPikZE',stress:'3TrZEW'};
const files=fs.readdirSync('/tmp/w');
const why={
 mixed:'Active long-tail trader with mixed results: 59 non-cash tokens, 20 token positions up and 14 down (CoinGecko per-token realized), near break-even in non-cash tokens (+$85 per /pnl). 289 trades in 10 active days, 10 to 76 trades per day, no sub-second patterns. All traded token names pass isOffensive.',
 loser:'Net loser on the journal axis: 25 token positions down vs 4 up, non-cash realized -$207 per /pnl (-$311 by naive FIFO). 224 trades over 15 active days, heavy pump.fun / pumpswap long-tail. All traded token names pass isOffensive. Note: /pnl total including the SOL leg is +$875, so "loser" is about the traded tokens, not the SOL leg.',
 winner:'Net winner among long-tail tokens: non-cash realized +$1,380 per /pnl (18 positions up, 22 down; one +$1,091 token carries it, a token received outside trades). 166 trades over 17 active days, mostly pump.fun launches. All traded token names pass isOffensive. 23 consecutive-tx gaps under 2 s, so semi-automated but not a bot (max 36 trades/day).',
 stress:'Stress case for reconciliation, not a long-tail trader: ZEC/stablecoin trader with 329 trades across all three 30-day windows (139/105/85) and a position opened before the window (ZEC: /pnl shows 128 buys, window has 63). Realized per /pnl +$22.3k vs window FIFO -$14.1k. Used to prove 3-window pagination and the pre-window effect. All traded token names pass isOffensive.'
};
const out={fetched_at_iso:new Date(JSON.parse(fs.readFileSync(FX+'/mixed/trades.meta.json')).fetched_at_unix*1000).toISOString(),note:'Wallets were found from tx_from_address of recent trades in trending/new Solana pools, then screened by trade count, tx timing and the isOffensive check from real-value/src/lib/tokens.js applied to every token in /pnl token_stats. Of 17 candidates whose 90-day trades were fully fetched, 11 had at least one flagged token name in the window and were dropped (long-tail wallets almost always touch one).',wallets:[]};
for(const [s,p] of Object.entries(W)){const addr=files.find(f=>f.startsWith(p)).replace('.json','');
 const m=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.meta.json`));const P=JSON.parse(fs.readFileSync(`${FX}/${s}/pnl.json`)).data.attributes;
 out.wallets.push({short:s,address:addr,why:why[s],trades_90d:m.count,trade_windows_rows:m.windows.map(w=>w.rows),pnl_total_realized_usd:Math.round(+P.total_realized_pnl_usd),pnl_total_tokens:P.total_tokens});}
fs.writeFileSync(FX+'/wallets.json',JSON.stringify(out,null,2));console.log(out.wallets.map(w=>w.short+' '+w.address).join('\n'));
