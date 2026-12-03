import fs from 'node:fs';
import {cg} from './lib.mjs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const NOW=JSON.parse(fs.readFileSync(FX+'/mixed/trades.meta.json')).fetched_at_unix;
const x=JSON.parse(fs.readFileSync(FX+'/loser/tokens/index.json')).find(i=>i.symbol==='GMEx');
const a=await cg(`/networks/solana/pools/${x.traded_pool}/ohlcv/hour`,{limit:1000,before_timestamp:NOW,currency:'usd',token:x.token});
const b=await cg(`/networks/solana/pools/${x.traded_pool}/ohlcv/hour`,{limit:1000,before_timestamp:NOW,currency:'usd',token:x.token,include_empty_intervals:'true'});
const A=a.json.data.attributes.ohlcv_list,B=b.json.data.attributes.ohlcv_list;
const z=B.filter(c=>c[5]===0);console.log('default',A.length,'with empties',B.length,'zero-volume filler candles',z.length,'sample',JSON.stringify(z[0]),'span h',(B[0][0]-B.at(-1)[0])/3600+1);
