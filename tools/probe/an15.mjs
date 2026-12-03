import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
for(const s of ['mixed','loser','winner','stress']){
 const S=Object.fromEntries(JSON.parse(fs.readFileSync(`${FX}/${s}/pnl.json`)).data.attributes.token_stats.map(x=>[x.address,x]));
 const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous);
 const g={};const add=(tk,side,amt,usd)=>{if(CASH.has(tk))return;const o=(g[tk]??={bA:0,bU:0,sA:0,sU:0});if(side==='b'){o.bA+=amt;o.bU+=usd}else{o.sA+=amt;o.sU+=usd}};
 for(const a of T){add(a.from_token_address,'s',+a.from_token_amount,+a.from_token_amount*+a.price_from_in_usd);add(a.to_token_address,'b',+a.to_token_amount,+a.to_token_amount*+a.price_to_in_usd)}
 let n=0,ok=0,sc=0,sm=0;
 for(const [tk,o] of Object.entries(g)){const c=S[tk];if(!c)continue;n++;const avg=o.bA>0?o.bU/o.bA:0;const r=o.sU-avg*o.sA;const cg=+c.realized_pnl_usd;sc+=cg;sm+=r;if(Math.abs(r-cg)<=Math.max(1,Math.abs(cg)*.05))ok++}
 console.log(s,'avg-cost-on-window totals: tokens',n,'within max($1,5%)',ok,'sum CG',sc.toFixed(0),'sum mine',sm.toFixed(0));
}
