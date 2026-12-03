import fs from 'node:fs';
import {cg,save} from './lib.mjs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const idx=JSON.parse(fs.readFileSync(FX+'/mixed/tokens/index.json'));const x=idx.find(i=>i.symbol==='PENNY')||idx[0];
const r=await cg(`/networks/solana/pools/${x.traded_pool}/liquidity_events`,{});
console.log(r.status,JSON.stringify(r.json).slice(0,900));
save(FX+'/mixed/probe_liquidity_events.json',{pool:x.traded_pool,symbol:x.symbol,status:r.status,...r.json});
const r2=await cg(`/networks/solana/pools/${x.traded_pool}`,{include:'base_token',include_composition:'true'});
console.log(Object.keys(r2.json.data.attributes).join(','));
