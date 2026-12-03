import {cg} from './lib.mjs';
const r=await cg(`/networks/solana/wallets/2goatWz55de5866HjWqmFJ5qhtMWQLGLWSciuthoxxUS/trades`,{from:1793800000,to:1796300000,per_page:300});
const j=r.json;console.log(r.status,JSON.stringify(j).slice(0,300));console.log(Object.keys(j),JSON.stringify(j.links),JSON.stringify(j.meta), j.data.length);
console.log(j.data[0].attributes.block_timestamp, j.data.at(-1).attributes.block_timestamp);
