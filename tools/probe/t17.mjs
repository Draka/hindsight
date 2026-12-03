import fs from 'node:fs';
import {cg} from './lib.mjs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const w=JSON.parse(fs.readFileSync(FX+'/wallets.json')).wallets.find(x=>x.short==='mixed').address;const T0=Math.floor(Date.now()/1000)-60;
let t=Date.now();const lat=[];
for(let i=0;i<3;i++){const s=Date.now();await cg(`/networks/solana/wallets/${w}/trades`,{from:T0-(i+1)*30*86400,to:T0-i*30*86400,per_page:300});lat.push(Date.now()-s)}
let s=Date.now();await cg(`/wallets/${w}/pnl`,{networks:'solana',per_page:300});lat.push(Date.now()-s);
const ix=JSON.parse(fs.readFileSync(FX+'/mixed/tokens/index.json'));
for(const x of ix.slice(0,6)){s=Date.now();await cg(`/networks/solana/pools/${x.traded_pool}/ohlcv/hour`,{limit:1000,before_timestamp:T0,currency:'usd'});lat.push(Date.now()-s)}
console.log('latencies ms (3 trades,1 pnl,6 ohlcv):',lat.join(' '));
// parallel 4x
const t2=Date.now();await Promise.all(ix.slice(6,14).map(x=>cg(`/networks/solana/pools/${x.traded_pool}/ohlcv/hour`,{limit:1000,before_timestamp:T0,currency:'usd'})));console.log('8 parallel ohlcv total ms',Date.now()-t2);
