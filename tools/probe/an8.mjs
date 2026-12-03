import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
let n=0,okAvg=0,okFifo=0;const out=[];
for(const s of ['mixed','loser','winner','stress']){
 const P=JSON.parse(fs.readFileSync(`${FX}/${s}/pnl.json`)).data.attributes;
 // formula test: realized = sell_usd - avg_buy_price * sell_amt
 let m=0,tot=0;for(const t of P.token_stats){if(CASH.has(t.address))continue;tot++;const r=+t.realized_pnl_usd;const f=+t.total_sell_usd-(+t.average_buy_price_usd)*(+t.total_sell_token_amount);if(Math.abs(f-r)<=Math.max(0.02,Math.abs(r)*0.02))m++;}
 console.log(s,'CG formula realized = sell_usd - avg_buy_price*sell_amount holds for',m,'/',tot,'non-cash tokens');
 // FIFO two orphan policies on window trades
 const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous).sort((a,b)=>a.block_timestamp<b.block_timestamp?-1:1);
 const lots={},A={},B={},C={},cnt={};
 const leg=(tk,side,amt,usd)=>{if(CASH.has(tk))return;(cnt[tk]??={b:0,s:0,orph:0,buyAmt:0,sellAmt:0});A[tk]??=0;B[tk]??=0;
  if(side==='buy'){(lots[tk]??=[]).push({amt,cost:usd});cnt[tk].b++;cnt[tk].buyAmt+=amt}
  else{cnt[tk].s++;cnt[tk].sellAmt+=amt;let rem=amt,cost=0;const L=lots[tk]??=[];while(rem>1e-12&&L.length){const l=L[0];const tk2=Math.min(rem,l.amt);const c=l.cost*tk2/l.amt;cost+=c;l.cost-=c;l.amt-=tk2;rem-=tk2;if(l.amt<=1e-12)L.shift()}
   const matched=amt-rem;A[tk]+=usd*(matched/amt)-cost;B[tk]+=usd-cost;if(rem>1e-9)cnt[tk].orph++}};
 for(const a of T){leg(a.from_token_address,'sell',+a.from_token_amount,+a.from_token_amount*+a.price_from_in_usd);leg(a.to_token_address,'buy',+a.to_token_amount,+a.to_token_amount*+a.price_to_in_usd)}
 const S=Object.fromEntries(P.token_stats.map(x=>[x.address,x]));
 let sa=0,sb=0,sc=0,k=0,exA=0,exB=0,cleanN=0,cleanOk=0;const rows=[];
 for(const tk of Object.keys(cnt)){const c=S[tk];if(!c)continue;k++;const r=+c.realized_pnl_usd;sa+=A[tk];sb+=B[tk];sc+=r;
  const tol=Math.max(1,Math.abs(r)*0.05);if(Math.abs(A[tk]-r)<=tol)exA++;if(Math.abs(B[tk]-r)<=tol)exB++;
  const clean=c.total_buy_count===cnt[tk].b&&c.total_sell_count===cnt[tk].s; if(clean){cleanN++;if(Math.abs(A[tk]-r)<=tol)cleanOk++}
  rows.push({sym:c.symbol,cg:Math.round(r),A:Math.round(A[tk]),B:Math.round(B[tk]),cgB:c.total_buy_count,myB:cnt[tk].b,cgS:c.total_sell_count,myS:cnt[tk].s,orph:cnt[tk].orph,cgBuyUsd:Math.round(+c.total_buy_usd),sellsOverBuys:+(cnt[tk].sellAmt/Math.max(cnt[tk].buyAmt,1e-9)).toFixed(2)})}
 console.log(s,'tokens matched',k,'sumCG',Math.round(sc),'sumA(ignore orphan proceeds)',Math.round(sa),'sumB(orphan zero-cost)',Math.round(sb),'| within max($1,5%): A',exA,'B',exB,'| tokens with equal buy&sell counts',cleanN,'of which A ok',cleanOk);
 rows.sort((a,b)=>Math.abs(b.cg)-Math.abs(a.cg));out.push([s,rows.slice(0,15)]);
}
fs.writeFileSync('/tmp/recon_rows.json',JSON.stringify(out));
for(const [s,r] of out){console.log('--',s);console.log(r.slice(0,10).map(x=>JSON.stringify(x)).join('\n'))}
