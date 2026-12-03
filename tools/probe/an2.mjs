import fs from 'node:fs';
import {cg} from './lib.mjs';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
const w=process.argv[2];
const T=JSON.parse(fs.readFileSync(`/tmp/w/${w}.json`)).map(t=>t.attributes);
// price consistency
let bad=0,n=0,maxdev=0;const solp=[];
for(const a of T){const f=+a.from_token_amount*+a.price_from_in_usd,t=+a.to_token_amount*+a.price_to_in_usd,v=+a.volume_in_usd;n++;const dev=Math.max(Math.abs(f-v),Math.abs(t-v))/Math.max(v,1e-9);if(dev>0.02)bad++;maxdev=Math.max(maxdev,dev);
 if(a.from_token_address.startsWith('So111'))solp.push([a.block_timestamp.slice(0,10),+a.price_from_in_usd]);if(a.to_token_address.startsWith('So111'))solp.push([a.block_timestamp.slice(0,10),+a.price_to_in_usd])}
console.log('legs vs volume mismatch >2%:',bad,'/',n,'maxdev',maxdev.toFixed(3));
solp.sort();const pick=[0,Math.floor(solp.length/3),Math.floor(2*solp.length/3),solp.length-1].map(i=>solp[i]);console.log('SOL price samples',JSON.stringify(pick));
// FIFO
const lots={},real={},bought={},sold={},cnt={};
function leg(tok,side,amt,usd,ts){if(CASH.has(tok))return;real[tok]??=0;bought[tok]??=0;sold[tok]??=0;cnt[tok]??={b:0,s:0};
 if(side==='buy'){(lots[tok]??=[]).push({amt,cost:usd});bought[tok]+=usd;cnt[tok].b++}
 else{sold[tok]+=usd;cnt[tok].s++;let rem=amt,cost=0;const L=lots[tok]??=[];while(rem>1e-12&&L.length){const l=L[0];const take=Math.min(rem,l.amt);cost+=l.cost*take/l.amt;l.cost-=l.cost*take/l.amt;l.amt-=take;rem-=take;if(l.amt<=1e-12)L.shift()}
  const matched=amt-rem;const proceeds=usd*(matched/amt);real[tok]+=proceeds-cost; if(rem>1e-9){cnt[tok].orphan=(cnt[tok].orphan||0)+rem/amt}}}
for(const a of T){leg(a.from_token_address,'sell',+a.from_token_amount,+a.from_token_amount*+a.price_from_in_usd);leg(a.to_token_address,'buy',+a.to_token_amount,+a.to_token_amount*+a.price_to_in_usd)}
const p=await cg(`/wallets/${w}/pnl`,{networks:'solana',per_page:300});
const S=Object.fromEntries(p.json.data.attributes.token_stats.map(s=>[s.address,s]));
let ours=0,theirs=0,theirsAll=0;const rows=[];
for(const [tk,c] of Object.entries(cnt)){const s=S[tk];const o=real[tk];ours+=o;rows.push({sym:s?.symbol,n:c.b+c.s,mine:Math.round(o),cg:s?Math.round(+s.realized_pnl_usd):null,cgBuys:s?.total_buy_count,cgSells:s?.total_sell_count,myB:c.b,myS:c.s,orphan:c.orphan?+c.orphan.toFixed(2):0,myBuyUsd:Math.round(bought[tk]),cgBuyUsd:s?Math.round(+s.total_buy_usd):null})}
for(const s of Object.values(S)) if(!CASH.has(s.address)) theirs+=+s.realized_pnl_usd;
rows.sort((a,b)=>b.n-a.n);
console.log('ours(non-cash)',Math.round(ours),'cg non-cash',Math.round(theirs),'cg total',Math.round(p.json.data.attributes.total_realized_pnl_usd));
console.log(rows.slice(0,12).map(r=>JSON.stringify(r)).join('\n'));
