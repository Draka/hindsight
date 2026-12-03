import {cg,stats} from './lib.mjs';
const r=await cg('/networks/solana/trending_pools',{page:1,duration:'1h'});
console.log(r.status, r.json.data?.length, JSON.stringify(stats.headers));
console.log(JSON.stringify(r.json.data?.[0]).slice(0,1500));
