import {cg,stats,save} from './lib.mjs';
import fs from 'node:fs';
const c=JSON.parse(fs.readFileSync('/tmp/cand.json')).filter(x=>x.pools>=2).sort((a,b)=>b.pools-a.pools).slice(0,110);
const now=new Date('2026-12-03T00:00:00Z'),from=new Date(now-30*864e5);
const res=[];
for(const x of c){
  const r=await cg(`/networks/solana/wallets/${x.w}/trades`,{from:Math.floor(from/1000),to:Math.floor(now/1000),per_page:300});
  const d=r.json?.data||[]; const ts=d.map(t=>Date.parse(t.attributes.block_timestamp)).sort();
  const days=new Set(ts.map(t=>Math.floor(t/864e5))).size;
  const toks=new Set(d.map(t=>t.attributes.kind==='buy'?t.attributes.to_token_address:t.attributes.from_token_address));
  res.push({w:x.w,n:d.length,more:!!r.json?.links?.next,days,toks:toks.size,minGap:ts.length>1?Math.min(...ts.slice(1).map((t,i)=>t-ts[i])):null});
}
save('/tmp/probe.json',res);
console.log(stats.calls);
console.log(res.filter(r=>r.n>=20&&r.n<=300&&r.days>=5).map(r=>JSON.stringify(r)).join('\n'));
