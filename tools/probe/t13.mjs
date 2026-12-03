import fs from 'node:fs';
import {cg} from './lib.mjs';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
const clean=['28TRsk','3HDpgk','3TrZEW','4XBS1p','6AA1md','FPikZE'];
for(const f of fs.readdirSync('/tmp/w')){const w=f.replace('.json','');if(!clean.includes(w.slice(0,6)))continue;
 const T=JSON.parse(fs.readFileSync('/tmp/w/'+f)).map(t=>t.attributes).filter(a=>!a.is_anomalous).sort((a,b)=>a.block_timestamp<b.block_timestamp?-1:1);
 const r=await cg(`/wallets/${w}/pnl`,{networks:'solana',per_page:300});const S=Object.fromEntries(r.json.data.attributes.token_stats.map(x=>[x.address,x]));
 const lots={},A={},g={};const leg=(tk,side,amt,usd)=>{if(CASH.has(tk))return;A[tk]??=0;const o=(g[tk]??={bA:0,bU:0,sA:0,sU:0});
  if(side==='b'){(lots[tk]??=[]).push({amt,cost:usd});o.bA+=amt;o.bU+=usd}else{o.sA+=amt;o.sU+=usd;let rem=amt,cost=0;const L=lots[tk]??=[];while(rem>1e-12&&L.length){const l=L[0];const t=Math.min(rem,l.amt);const c=l.cost*t/l.amt;cost+=c;l.cost-=c;l.amt-=t;rem-=t;if(l.amt<=1e-12)L.shift()}A[tk]+=usd*((amt-rem)/amt)-cost}};
 for(const a of T){leg(a.from_token_address,'s',+a.from_token_amount,+a.from_token_amount*+a.price_from_in_usd);leg(a.to_token_address,'b',+a.to_token_amount,+a.to_token_amount*+a.price_to_in_usd)}
 let sc=0,sa=0,ok=0,n=0,wins=0,loss=0;for(const tk of Object.keys(g)){const c=S[tk];if(!c)continue;n++;const cgr=+c.realized_pnl_usd;sc+=cgr;sa+=A[tk];if(Math.abs(A[tk]-cgr)<=Math.max(1,Math.abs(cgr)*.05))ok++;if(cgr>1)wins++;if(cgr<-1)loss++}
 const days=new Set(T.map(a=>a.block_timestamp.slice(0,10))).size;
 console.log(w.slice(0,6),'trades',T.length,'days',days,'first',T[0].block_timestamp.slice(0,10),'tokens',n,'wins/losses',wins,'/',loss,'CG nonCash',sc.toFixed(0),'FIFO',sa.toFixed(0),'match',ok);
}
