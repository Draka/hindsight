import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
const NOW=JSON.parse(fs.readFileSync(FX+'/mixed/trades.meta.json')).fetched_at_unix;
for(const s of ['mixed','loser','winner','stress']){
 const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous);
 const toks=new Set(),pools=new Set();const tp={};
 for(const a of T){for(const k of [a.from_token_address,a.to_token_address])if(!CASH.has(k)){toks.add(k);(tp[k]??={});tp[k][a.pool_address]=(tp[k][a.pool_address]||0)+1}pools.add(a.pool_address)}
 // one pool per token = most used; hourly pages needed = ceil((now-first trade of token)/(1000h))
 const first={};for(const a of T){const t=Date.parse(a.block_timestamp)/1000;for(const k of [a.from_token_address,a.to_token_address])if(!CASH.has(k)&&(!(k in first)||t<first[k]))first[k]=t}
 let pages=0;for(const k of toks)pages+=Math.max(1,Math.ceil((NOW-first[k])/(1000*3600)));
 const dayPages=toks.size;
 const sellsToks=new Set(T.filter(a=>!CASH.has(a.from_token_address)).map(a=>a.from_token_address));
 const sellPages=[...sellsToks].reduce((n,k)=>n+Math.max(1,Math.ceil((NOW-first[k])/(1000*3600))),0);
 const tradeReq=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.meta.json`)).requests;
 const poolsMulti=Math.ceil(pools.size/50);const tokMulti=Math.ceil(toks.size/50);
 const min=tradeReq+1+poolsMulti+sellPages;
 console.log(JSON.stringify({s,trades:T.length,tokens:toks.size,tokensSold:sellsToks.size,pools:pools.size,tradeReq,hourPagesAllTokens:pages,hourPagesSoldTokens:sellPages,poolsMultiReq:poolsMulti,minJournalReq:min,withTokenMeta:min+tokMulti,withTransfers:min+JSON.parse(fs.readFileSync(`${FX}/${s}/transfers.json`)).length/300|0}));
}
