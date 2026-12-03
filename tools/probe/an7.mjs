import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
let agree=0,dis=0;const dises=[];
// pool base map
const base={};
for(const s of ['mixed','loser','winner','stress']){const td=FX+`/${s}/tokens`;for(const d of fs.readdirSync(td)){if(d==='index.json')continue;for(const f of fs.readdirSync(`${td}/${d}`).filter(f=>f.startsWith('pool_'))){const p=JSON.parse(fs.readFileSync(`${td}/${d}/${f}`));const b=p.data?.relationships?.base_token?.data?.id;if(b)base[p.data.attributes.address]=b.replace('solana_','')}}}
let bAgree=0,bDis=0,bUnk=0;
for(const s of ['mixed','loser','winner','stress']){
 for(const t of JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`))){const a=t.attributes;const fc=CASH.has(a.from_token_address),tc=CASH.has(a.to_token_address);
  if(fc!==tc){const derived=tc?'sell':'buy';if(derived===a.kind)agree++;else{dis++;if(dises.length<2)dises.push(a)}}
  const b=base[a.pool_address];if(b){const k=a.to_token_address===b?'buy':a.from_token_address===b?'sell':null;if(k===a.kind)bAgree++;else bDis++}else bUnk++}}
console.log('tok<->cash: kind agrees with "token received=buy"',agree,'disagrees',dis);
console.log('kind vs pool-base rule (buy iff base token received): agree',bAgree,'disagree',bDis,'unknown pool',bUnk);
for(const a of dises)console.log(JSON.stringify({k:a.kind,from:a.from_token_address.slice(0,6),to:a.to_token_address.slice(0,6),dex:a.pool_dex}));
