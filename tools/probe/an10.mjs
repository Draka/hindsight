import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
const NATIVE='11111111111111111111111111111111';
for(const s of ['mixed','loser','winner','stress']){
 const S=Object.fromEntries(JSON.parse(fs.readFileSync(`${FX}/${s}/pnl.json`)).data.attributes.token_stats.map(x=>[x.address,x]));
 const TR=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes);const txs=new Set(TR.map(t=>t.tx_hash));const T=TR.filter(a=>!a.is_anomalous);
 const X=JSON.parse(fs.readFileSync(`${FX}/${s}/transfers.json`)).map(t=>t.attributes);
 const ext=X.filter(x=>!txs.has(x.tx_hash)&&x.token_address!==NATIVE);
 const inTx=X.filter(x=>txs.has(x.tx_hash)).length;
 const xin={},xout={};for(const x of ext){const d=x.direction==='in'?xin:xout;d[x.token_address]=(d[x.token_address]||0)+ +x.amount}
 const b={},sl={};for(const a of T){if(!CASH.has(a.to_token_address))b[a.to_token_address]=(b[a.to_token_address]||0)+ +a.to_token_amount;if(!CASH.has(a.from_token_address))sl[a.from_token_address]=(sl[a.from_token_address]||0)+ +a.from_token_amount}
 let gapTok=0,explained=0;const ex=[];
 for(const tk of Object.keys(sl)){const gap=sl[tk]-(b[tk]||0);if(gap/sl[tk]>0.01){gapTok++;const e=(xin[tk]||0);const ok=e>=gap*0.95;if(ok)explained++;ex.push({sym:S[tk]?.symbol,gapPct:+(gap/sl[tk]*100).toFixed(0),extXferIn:+(e/sl[tk]*100).toFixed(0)+'% of sold',cgBuys:S[tk]?.total_buy_count,cgRealized:S[tk]?Math.round(+S[tk].realized_pnl_usd):null})}}
 console.log(s,'transfers total',X.length,'in trade txs',inTx,'external non-native',ext.length,'| tokens sold>bought+1%:',gapTok,'explained by external in-transfers',explained);
 console.log(ex.slice(0,6).map(r=>JSON.stringify(r)).join('\n'));
 console.log(' ext in/out tokens:',Object.keys(xin).length,Object.keys(xout).length,'sample',ext.slice(0,2).map(x=>x.direction+' '+x.symbol+' '+x.amount+' from '+x.from_address.slice(0,4)));
 // native
 console.log(' native SOL transfers in',X.filter(x=>x.token_address===NATIVE&&x.direction==='in').length,'out',X.filter(x=>x.token_address===NATIVE&&x.direction==='out').length);
}
