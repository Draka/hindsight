import fs from 'node:fs';
import {cg,save,stats} from './lib.mjs';
import {NOW} from './fetch90.mjs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const W={mixed:'28TRskzJU5runKdihVnEJHqNE22pwMYhvgBfe4PoWgmm',loser:'6AA1md7uzM9fHGfvrEoPbKuuXCh2g4y4MFChGSPS13no',winner:'FPikZEEhrzhBw59FuE692y6N6TVcUxqsk3VKM5Nmc3V1',stress:'3TrZEWktggrDeBJ3ZoVnNXcWxQnuPHc8cx35uuBVmGeg'};
const meta=JSON.parse(fs.readFileSync(FX+'/winner/trades.meta.json'));
const out={};
for(const [s,w] of Object.entries(W)){
  const tm=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.meta.json`));const T0=tm.fetched_at_unix;
  // default (no anomalous) trade count
  let def=0,reqDef=0;
  for(let i=0;i<3;i++){let cursor;do{const r=await cg(`/networks/solana/wallets/${w}/trades`,{from:T0-(i+1)*30*86400,to:T0-i*30*86400-(i?1:0),per_page:300,cursor});reqDef++;def+=r.json.data.length;cursor=r.json.meta?.next_cursor}while(cursor)}
  // transfers
  const all=new Map();let req=0;
  for(let i=0;i<3;i++){let cursor;do{const r=await cg(`/networks/solana/wallets/${w}/transfers`,{from:T0-(i+1)*30*86400,to:T0-i*30*86400-(i?1:0),per_page:300,cursor});req++;if(r.status!==200){console.log(s,'xfer err',r.status,JSON.stringify(r.json).slice(0,200));break}for(const t of r.json.data)all.set(t.id,t);cursor=r.json.meta?.next_cursor}while(cursor)}
  save(`${FX}/${s}/transfers.json`,[...all.values()]);
  out[s]={defaultTrades:def,reqDef,transfers:all.size,xferReq:req};console.log(s,JSON.stringify(out[s]));
}
save('/tmp/xfers_out.json',out);console.log(stats.calls);
