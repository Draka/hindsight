import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const NATIVE='11111111111111111111111111111111';
for(const s of ['mixed','loser','winner','stress']){
 const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes);const ts=T.map(a=>a.block_timestamp).sort();
 const days=new Set(ts.map(t=>t.slice(0,10)));const perDay={};for(const t of ts)perDay[t.slice(0,10)]=(perDay[t.slice(0,10)]||0)+1;
 const maxDay=Math.max(...Object.values(perDay));
 // min gap between distinct txs
 const txT=[...new Map(T.map(a=>[a.tx_hash,Date.parse(a.block_timestamp)])).values()].sort((a,b)=>a-b);let gaps=txT.slice(1).map((t,i)=>t-txT[i]);const sub=gaps.filter(g=>g<2000).length;
 const X=JSON.parse(fs.readFileSync(`${FX}/${s}/transfers.json`)).map(t=>t.attributes);const txs=new Set(T.map(a=>a.tx_hash));
 const unres=X.filter(x=>x.symbol==null||x.amount==null).length;const ext=X.filter(x=>!txs.has(x.tx_hash));
 const extTok=ext.filter(x=>x.token_address!==NATIVE);const dust=extTok.filter(x=>['USDC','USDT'].includes(x.symbol)&&+x.amount<0.01).length;
 const P=JSON.parse(fs.readFileSync(`${FX}/${s}/pnl.json`)).data.attributes;
 console.log(JSON.stringify({s,trades:T.length,first:ts[0],last:ts.at(-1),activeDays:days.size,maxPerDay:maxDay,subTwoSecTxGaps:sub,pnlTotal:Math.round(+P.total_realized_pnl_usd),pnlUnreal:Math.round(+P.total_unrealized_pnl_usd),pnlTokens:P.total_tokens,transfers:X.length,inTradeTx:X.length-ext.length,extNonNative:extTok.length,extNative:ext.length-extTok.length,unresolved:unres,dustUSDC:dust}));
}
