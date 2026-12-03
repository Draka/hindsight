import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
let md='';
for(const s of ['mixed','loser','winner','stress']){
 const S=Object.fromEntries(JSON.parse(fs.readFileSync(`${FX}/${s}/pnl.json`)).data.attributes.token_stats.map(x=>[x.address,x]));
 const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous).sort((a,b)=>a.block_timestamp<b.block_timestamp?-1:1);
 const lots={},A={},cnt={},sellUsd={},buyUsd={};
 const leg=(tk,side,amt,usd)=>{if(CASH.has(tk))return;const c=(cnt[tk]??={b:0,s:0,orph:0,orphFrac:0});A[tk]??=0;sellUsd[tk]??=0;buyUsd[tk]??=0;
  if(side==='buy'){(lots[tk]??=[]).push({amt,cost:usd});c.b++;buyUsd[tk]+=usd}
  else{c.s++;sellUsd[tk]+=usd;let rem=amt,cost=0;const L=lots[tk]??=[];while(rem>1e-12&&L.length){const l=L[0];const t=Math.min(rem,l.amt);const cc=l.cost*t/l.amt;cost+=cc;l.cost-=cc;l.amt-=t;rem-=t;if(l.amt<=1e-12)L.shift()}
   A[tk]+=usd*((amt-rem)/amt)-cost;if(rem/amt>0.01){c.orph++;c.orphFrac+=rem/amt}}};
 for(const a of T){leg(a.from_token_address,'sell',+a.from_token_amount,+a.from_token_amount*+a.price_from_in_usd);leg(a.to_token_address,'buy',+a.to_token_amount,+a.to_token_amount*+a.price_to_in_usd)}
 const cat={match:0,preWindowBuys:0,orphanSell:0,other:0};const diffs=[];let sc=0,sa=0;
 const rows=[];
 for(const tk of Object.keys(cnt)){const c=S[tk];if(!c)continue;const r=+c.realized_pnl_usd;sc+=r;sa+=A[tk];const tol=Math.max(1,Math.abs(r)*.05);const ok=Math.abs(A[tk]-r)<=tol;
  let k;if(ok)k='match';else if(c.total_buy_count>cnt[tk].b||+c.total_buy_usd>buyUsd[tk]*1.02+1)k='preWindowBuys';else if(cnt[tk].orph>0)k='orphanSell';else k='other';cat[k]++;
  rows.push({sym:c.symbol,legs:cnt[tk].b+cnt[tk].s,cgReal:r,fifo:A[tk],cgB:c.total_buy_count,myB:cnt[tk].b,cgS:c.total_sell_count,myS:cnt[tk].s,cat:k})}
 rows.sort((a,b)=>b.legs-a.legs);
 const abs=rows.reduce((x,r)=>x+Math.abs(r.fifo-r.cgReal),0);
 md+=`\n**${s}**: non-cash tokens compared ${rows.length}; CG realized sum ${sc.toFixed(0)} vs our FIFO sum ${sa.toFixed(0)}; categories ${JSON.stringify(cat)}; sum |diff| ${abs.toFixed(0)}\n\n| token | trade legs | CG realized | our FIFO | CG buys/sells | ours buys/sells | verdict |\n|---|---|---|---|---|---|---|\n`;
 for(const r of rows.slice(0,8))md+=`| ${r.sym} | ${r.legs} | ${r.cgReal.toFixed(0)} | ${r.fifo.toFixed(0)} | ${r.cgB}/${r.cgS} | ${r.myB}/${r.myS} | ${r.cat} |\n`;
 console.log(s,JSON.stringify(cat),'sumCG',sc.toFixed(0),'sumFIFO',sa.toFixed(0),'sumAbsDiff',abs.toFixed(0));
}
fs.writeFileSync('/tmp/recon_md.txt',md);console.log(md);
