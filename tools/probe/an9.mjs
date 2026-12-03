import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
for(const s of ['mixed','loser','winner','stress']){
 const P=JSON.parse(fs.readFileSync(`${FX}/${s}/pnl.json`)).data.attributes.token_stats;const S=Object.fromEntries(P.map(x=>[x.address,x]));
 const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous).sort((a,b)=>a.block_timestamp<b.block_timestamp?-1:1);
 const X=JSON.parse(fs.readFileSync(`${FX}/${s}/transfers.json`)).map(t=>t.attributes);
 const xin={},xout={};for(const x of X){if(x.token_address==='11111111111111111111111111111111')continue;const d=x.direction==='in'?xin:xout;d[x.token_address]=(d[x.token_address]||0)+ +x.amount}
 const b={},sl={};
 for(const a of T){if(!CASH.has(a.to_token_address))b[a.to_token_address]=(b[a.to_token_address]||0)+ +a.to_token_amount;if(!CASH.has(a.from_token_address))sl[a.from_token_address]=(sl[a.from_token_address]||0)+ +a.from_token_amount}
 // unexplained: sells > buys
 const rows=[];for(const tk of new Set([...Object.keys(b),...Object.keys(sl)])){const buy=b[tk]||0,sell=sl[tk]||0;const gap=sell-buy;const ratio=gap/Math.max(sell,1e-9);
  if(ratio>0.001){rows.push({sym:S[tk]?.symbol,gapPct:+(ratio*100).toFixed(1),xferIn:xin[tk]||0,xferOut:xout[tk]||0,explainedByXferIn:(xin[tk]||0)>=gap*0.99,cgRealized:S[tk]?Math.round(+S[tk].realized_pnl_usd):null,cgBuys:S[tk]?.total_buy_count})}}
 const sum={tokensWithSellGt:rows.length,explained:rows.filter(r=>r.explainedByXferIn).length};
 console.log(s,JSON.stringify(sum),'allTokensWithXfer in',Object.keys(xin).length);
 console.log(rows.slice(0,8).map(r=>JSON.stringify(r)).join('\n'));
 // transfers kinds
 const kinds={};for(const x of X){const k=x.direction+':'+(x.token_address==='11111111111111111111111111111111'?'SOL':x.token_address in S?'tradedTok':'otherTok');kinds[k]=(kinds[k]||0)+1}
 console.log(' transfer kinds',JSON.stringify(kinds));
}
