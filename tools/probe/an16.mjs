import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH={So11111111111111111111111111111111111111112:'SOL',EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v:'USDC',Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB:'USDT'};
let ex=null;
for(const s of ['mixed','loser','winner','stress']){
 const raw=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`));
 const ids=new Set(raw.map(t=>t.id));const tx={};for(const t of raw)(tx[t.attributes.tx_hash]??=[]).push(t);
 const multi=Object.values(tx).filter(x=>x.length>1);
 let chained=0,sameToken=0,orderOK=0;
 for(const m of multi){const sorted=m.slice().sort((a,b)=>+a.id.split('_')[3]-+b.id.split('_')[3]);
   let ch=false;for(let i=1;i<sorted.length;i++)if(sorted[i].attributes.from_token_address===sorted[i-1].attributes.to_token_address)ch=true;if(ch)chained++;
   const toks=new Set(m.flatMap(t=>[t.attributes.from_token_address,t.attributes.to_token_address]).filter(x=>!CASH[x]));if(toks.size===1)sameToken++;
   if(!ex&&ch&&m.length===2&&toks.size===2)ex=sorted}
 console.log(s,'trades',raw.length,'unique ids',ids.size,'txs',Object.keys(tx).length,'multi-trade txs',multi.length,'chained',chained,'single-token(non-cash) multi',sameToken);
 const dexs={};for(const t of raw)dexs[t.attributes.pool_dex]=(dexs[t.attributes.pool_dex]||0)+1;console.log('  dex',JSON.stringify(dexs));
 // same wallet identity
 console.log('  tx_from_address==wallet',raw.filter(t=>t.attributes.tx_from_address).length,'/',raw.length,'distinct tx_from',new Set(raw.map(t=>t.attributes.tx_from_address)).size);
}
console.log(ex.map(t=>`${t.id.split('_').slice(2,4).map(x=>x.slice(0,6)).join('#')} ${t.attributes.kind} ${CASH[t.attributes.from_token_address]||t.attributes.from_token_address.slice(0,5)}>${CASH[t.attributes.to_token_address]||t.attributes.to_token_address.slice(0,5)} ${t.attributes.pool_dex} $${(+t.attributes.volume_in_usd).toFixed(2)}`).join('  ||  '));
console.log(ex[0].id);
