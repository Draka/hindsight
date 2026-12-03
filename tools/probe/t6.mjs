import {cg,stats,save} from './lib.mjs';
import fs from 'node:fs';
const done=new Set(JSON.parse(fs.readFileSync('/tmp/probe.json')).map(x=>x.w));
let c=JSON.parse(fs.readFileSync('/tmp/cand.json')).filter(x=>!done.has(x.w)&&x.n>=2&&x.n<=6);
console.log('pool',c.length);c=c.slice(0,260);
const res=[];let i=0;
const from=1793800000+0, to=1796300000+100000;
async function worker(){while(i<c.length){const x=c[i++];
  const r=await cg(`/networks/solana/wallets/${x.w}/trades`,{from:1793800000+ (1796300000-1793800000)*0,to:1796300000+0,per_page:300});
  const d=r.json?.data||[];const ts=d.map(t=>Date.parse(t.attributes.block_timestamp)).sort();
  res.push({w:x.w,n:d.length,days:new Set(ts.map(t=>Math.floor(t/864e5))).size,toks:new Set(d.map(t=>t.attributes.kind==='buy'?t.attributes.to_token_address:t.attributes.from_token_address)).size});}}
await Promise.all([1,2,3,4,5].map(worker));
save('/tmp/probe2.json',res);console.log(stats.calls);
console.log(res.filter(r=>r.n>=25&&r.n<300&&r.days>=4).map(r=>JSON.stringify(r)).join('\n'));
