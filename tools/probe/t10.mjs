import fs from 'node:fs';
import {cg,save} from './lib.mjs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const idx=JSON.parse(fs.readFileSync(FX+'/loser/tokens/index.json'));const x=idx.find(i=>i.symbol==='wXMR');
const NOW=JSON.parse(fs.readFileSync(FX+'/loser/trades.meta.json')).fetched_at_unix;
const r=await cg(`/networks/solana/pools/${x.traded_pool}/ohlcv/hour`,{aggregate:1,before_timestamp:NOW,limit:1000,currency:'usd',token:x.token});
console.log(r.status,JSON.stringify(r.json).slice(0,200));
const l=r.json.data.attributes.ohlcv_list;console.log(l.length,l[0],JSON.stringify(r.json.meta));
const base=JSON.parse(fs.readFileSync(`${FX}/loser/ohlcv/${x.traded_pool}_hour.json`)).ohlcv_list;console.log('without token param last candle',base.at(-1));
// include_empty_intervals test
const r2=await cg(`/networks/solana/pools/${x.traded_pool}/ohlcv/hour`,{aggregate:1,before_timestamp:NOW,limit:1000,currency:'usd',token:x.token,include_empty_intervals:'true'});
console.log('with empties',r2.json.data.attributes.ohlcv_list.length,'without',l.length);
save(FX+'/loser/ohlcv/probe_token_param_wXMR_hour.json',{pool:x.traded_pool,token:x.token,note:'token=<mint> param, first page only',ohlcv_list:l});
save(FX+'/loser/ohlcv/probe_empty_intervals_wXMR_hour.json',{pool:x.traded_pool,token:x.token,note:'token=<mint>&include_empty_intervals=true, first page only',ohlcv_list:r2.json.data.attributes.ohlcv_list});
// limit behaviour: limit 1001, and a 'day' beyond 100?
const r3=await cg(`/networks/solana/pools/${x.traded_pool}/ohlcv/hour`,{limit:1001,before_timestamp:NOW});console.log('limit1001',r3.status,JSON.stringify(r3.json).slice(0,150));
// deep back on a long-lived pool: SOL/USDC? use NVDAx winner pool day
const w=JSON.parse(fs.readFileSync(FX+'/winner/tokens/index.json')).find(i=>i.symbol==='NVDAx');
const rd=await cg(`/networks/solana/pools/${w.traded_pool}/ohlcv/day`,{limit:1000,before_timestamp:NOW,currency:'usd'});const ld=rd.json.data.attributes.ohlcv_list;console.log('day limit1000 ->',ld.length,new Date(ld.at(-1)[0]*1000).toISOString(),new Date(ld[0][0]*1000).toISOString());
const rh=await cg(`/networks/solana/pools/${w.traded_pool}/ohlcv/hour`,{limit:1000,before_timestamp:NOW-100*86400,currency:'usd'});const lh=rh.json.data.attributes.ohlcv_list;console.log('hour 100d back ->',lh.length,new Date(lh.at(-1)[0]*1000).toISOString(),new Date(lh[0][0]*1000).toISOString(),'order',lh[0][0]>lh.at(-1)[0]?'desc':'asc');
const rm=await cg(`/networks/solana/pools/${w.traded_pool}/ohlcv/minute`,{limit:5,aggregate:5,before_timestamp:NOW-80*86400,currency:'usd'});console.log('minute 80d back',rm.status,rm.json?.data?.attributes?.ohlcv_list?.length);
