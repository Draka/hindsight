import {cg} from './lib.mjs';
const w='FHpcNSe6tb2n15bAdq4BkeYWGyZKFD7yLYrH92ng7wCT';
for(const p of [{from:'2026-11-03T00:00:00Z',to:'2026-12-03T00:00:00Z',per_page:300},{from:'2026-11-03',to:'2026-12-03',per_page:300},{per_page:300}]){
const r=await cg(`/networks/solana/wallets/${w}/trades`,p);console.log(r.status,JSON.stringify(r.json).slice(0,300));}
