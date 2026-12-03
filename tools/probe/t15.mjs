import fs from 'node:fs';
import {cg,save} from './lib.mjs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const w=fs.readdirSync('/tmp/w').find(f=>f.startsWith('3TrZEW')).replace('.json','');const T0=JSON.parse(fs.readFileSync(FX+'/stress/trades.meta.json')).fetched_at_unix;
const out=[];
for(let i=3;i<8;i++){const r=await cg(`/networks/solana/wallets/${w}/trades`,{from:T0-(i+1)*30*86400,to:T0-i*30*86400-1,per_page:300});const d=r.json.data||[];out.push({window:`${i*30}-${(i+1)*30}d ago`,status:r.status,rows:d.length,more:!!r.json.meta?.next_cursor,oldest:d.length?d.at(-1).attributes.block_timestamp:null});}
console.log(JSON.stringify(out));
save(FX+'/stress/history_depth_probe.json',out);
