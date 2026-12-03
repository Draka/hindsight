import fs from 'node:fs';import path from 'node:path';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const W=JSON.parse(fs.readFileSync(FX+'/wallets.json')).wallets;const sym={};
for(const w of W){const ix=JSON.parse(fs.readFileSync(`${FX}/${w.short}/tokens/index.json`));for(const x of ix){sym[x.token]=x.symbol;sym[x.traded_pool]=x.symbol+' (traded pool)'}}
const desc=rel=>{const b=path.basename(rel);
 if(rel==='wallets.json')return 'The wallets, addresses and why each was chosen';
 if(b==='trades.json')return 'All trades, 3 x 30-day windows, cursor-paginated, merged and deduped by id, sorted ascending (include_anomalous=true)';
 if(b==='trades.meta.json')return 'Fetch metadata: fetched_at_unix, per-window from/to/rows/pages, request count';
 if(b==='pnl.json')return 'GET /wallets/{addr}/pnl?networks=solana (all token_stats pages merged)';
 if(b==='transfers.json')return 'GET .../wallets/{addr}/transfers, 3 x 30-day windows, merged and deduped';
 if(b==='transfers_probe.json')return 'First transfers response (single page, last 30 days): proves the endpoint works on Solana';
 if(b==='history_depth_probe.json')return 'Trade history depth probe: windows 90-240 days back (rows per window)';
 if(b==='probe_liquidity_events.json')return 'liquidity_events response for one pool (empty)';
 if(b==='probe_tokens_multi_50.json')return 'GET /tokens/multi/{50 mints}?include=top_pools';
 if(b==='probe_pools_multi_50.json')return 'GET /pools/multi/{50 pools}';
 if(b==='index.json')return 'Top-15 token list for this wallet: mint, symbol, trade legs, traded pool, top pool';
 const m=rel.match(/tokens\/([^/]+)\/(.+)$/);
 if(m){const s=sym[m[1]]||'';if(m[2]==='info.json')return `/tokens/{mint}/info (${s})`;if(m[2]==='token.json')return `/tokens/{mint}?include=top_pools (${s}), pool_created_at in included[]`;if(m[2].startsWith('pool_'))return `/pools/{pool} (${s}): pool_created_at, reserve_in_usd`}
 const o=b.match(/^(.+?)_(hour|day|hour_tokenparam)\.json$/);
 if(o){const s=sym[o[1]]||'';return o[2]==='day'?`OHLCV day, limit=100, currency=usd (${s})`:o[2]==='hour'?`OHLCV hour, limit=1000 x up to 4 pages merged asc, currency=usd, no token param, so base-token price (${s})`:`OHLCV hour with token=<mint> (${s}); correct side when the token is the pool quote`}
 return '';};
let md='# Fixtures index\n\nEvery file saved under `hindsight/tests/fixtures/`. Fetched 2026-12-03 (unix time per wallet in `trades.meta.json`). Raw API JSON unless noted; no key in any file. Scripts that produced them are in `hindsight/tools/probe/`.\n\nPer-wallet layout: `<short>/{trades.json, trades.meta.json, pnl.json, transfers.json, transfers_probe.json, tokens/index.json, tokens/<mint>/{info,token,pool_<pool>}.json, ohlcv/<pool>_{hour,day}.json}`. Wallets: `mixed`, `loser`, `winner`, `stress` (see `wallets.json`).\n\n| File | Size | What |\n|---|---|---|\n';
const files=walk(FX).map(f=>path.relative(FX,f)).sort();
for(const f of files){const kb=fs.statSync(path.join(FX,f)).size/1024;md+=`| \`${f}\` | ${kb<1024?kb.toFixed(1)+' KB':(kb/1024).toFixed(1)+' MB'} | ${desc(f)} |\n`}
fs.writeFileSync('/Volumes/Extra1G/www/solana/hindsight/docs/fixtures-index.md',md);console.log(files.length,'files');
