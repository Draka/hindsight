import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
for(const s of ['mixed','loser','winner','stress']){
const raw=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`));const T=raw.map(t=>t.attributes).filter(a=>!a.is_anomalous&&!CASH.has(a.from_token_address)&&!CASH.has(a.to_token_address));
const sym=Object.fromEntries(JSON.parse(fs.readFileSync(`${FX}/${s}/pnl.json`)).data.attributes.token_stats.map(x=>[x.address,x.symbol]));
const devs=[];const pairs={};let volF=0,volT=0,volNone=0;
for(const a of T){const f=+a.from_token_amount*+a.price_from_in_usd,t=+a.to_token_amount*+a.price_to_in_usd,v=+a.volume_in_usd;devs.push(Math.abs(f-t)/Math.max(f,t));
 const p=(sym[a.from_token_address]||a.from_token_address.slice(0,4))+'>'+(sym[a.to_token_address]||a.to_token_address.slice(0,4));pairs[p]=(pairs[p]||0)+1;
 const df=Math.abs(v-f)/v,dt=Math.abs(v-t)/v;if(df<.01&&dt>=.01)volF++;else if(dt<.01&&df>=.01)volT++;else if(df>=.01&&dt>=.01)volNone++}
devs.sort((a,b)=>a-b);const q=p=>devs[Math.floor(p*(devs.length-1))];
console.log(s,T.length,'dev(from,to usd) p50',q(.5).toFixed(3),'p90',q(.9).toFixed(3),'max',q(1).toFixed(2),'vol==fromSide',volF,'vol==toSide',volT,'neither',volNone);
console.log(' ',Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x.join(':')).join('  '));
}
