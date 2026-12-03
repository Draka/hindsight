import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
for(const s of ['mixed','loser','winner','stress']){
const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous);
let tc=0,devs=[],volIsCash=0,volIsTok=0,tt=0,cc=0;
for(const a of T){const fc=CASH.has(a.from_token_address),tcash=CASH.has(a.to_token_address);
 const f=+a.from_token_amount*+a.price_from_in_usd,t=+a.to_token_amount*+a.price_to_in_usd,v=+a.volume_in_usd;
 if(fc&&tcash){cc++;continue}if(!fc&&!tcash){tt++;continue}
 const cashV=fc?f:t,tokV=fc?t:f;tc++;devs.push(Math.abs(tokV-cashV)/cashV);
 if(Math.abs(v-cashV)<Math.abs(v-tokV))volIsCash++;else volIsTok++}
devs.sort((a,b)=>a-b);const q=p=>devs[Math.floor(p*(devs.length-1))];
console.log(s,'tok<->cash',tc,'cash<->cash',cc,'tok<->tok',tt,'| |tokUSD-cashUSD|/cashUSD p50',q(.5).toFixed(4),'p90',q(.9).toFixed(3),'p99',q(.99).toFixed(3),'max',q(1).toFixed(2),'>5%:',devs.filter(d=>d>.05).length,'| volume==cash side',volIsCash,'volume==token side',volIsTok);
}
// zero prices
for(const s of ['mixed','loser','winner','stress']){const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes);
 console.log(s,'zero/null price legs',T.filter(a=>!(+a.price_from_in_usd>0)||!(+a.price_to_in_usd>0)).length,'of which anomalous',T.filter(a=>(!(+a.price_from_in_usd>0)||!(+a.price_to_in_usd>0))&&a.is_anomalous).length,
 'anom',T.filter(a=>a.is_anomalous).length,'/',T.length)}
