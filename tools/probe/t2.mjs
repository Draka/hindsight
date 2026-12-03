import {cg,stats,save} from './lib.mjs';
const pools=new Map();
for(const d of ['1h','6h','24h']){const r=await cg('/networks/solana/trending_pools',{page:1,duration:d});for(const p of r.json.data||[])pools.set(p.attributes.address,p.attributes.name)}
for(const pg of [1,2]){const r=await cg('/networks/solana/new_pools',{page:pg});for(const p of r.json.data||[])pools.set(p.attributes.address,p.attributes.name)}
console.log(pools.size);
const cand={};
for(const [a,n] of pools){
  const r=await cg(`/networks/solana/pools/${a}/trades`,{trade_volume_in_usd_greater_than:20});
  for(const t of r.json.data||[]){const w=t.attributes.tx_from_address;(cand[w]??={n:0,pools:new Set()}).n++;cand[w].pools.add(a)}
}
const out=Object.entries(cand).map(([w,v])=>({w,n:v.n,pools:v.pools.size}));
save('/tmp/cand.json',out);
console.log(out.length, stats.calls, out.filter(x=>x.pools>=2).length);
