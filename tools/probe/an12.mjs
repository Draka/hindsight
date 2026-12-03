import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
let tot=0,inside=0,wrongSide=0,toks=0,wrongTok=0;
for(const s of ['mixed','loser','winner','stress']){
 const dir=`${FX}/${s}`;const trades=JSON.parse(fs.readFileSync(`${dir}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous);
 const idx=JSON.parse(fs.readFileSync(`${dir}/tokens/index.json`));
 for(const x of idx){
  const L=JSON.parse(fs.readFileSync(`${dir}/ohlcv/${x.traded_pool}_hour.json`)).ohlcv_list;const m=new Map(L.map(c=>[c[0],c]));
  const pj=JSON.parse(fs.readFileSync(`${dir}/tokens/${x.token}/pool_${x.traded_pool}.json`));const baseId=pj.data.relationships.base_token.data.id.replace('solana_','');
  let n=0,ins=0;const rat=[];
  for(const a of trades){if(a.pool_address!==x.traded_pool)continue;const tokIsFrom=a.from_token_address===x.token,tokIsTo=a.to_token_address===x.token;if(!tokIsFrom&&!tokIsTo)continue;
   const p=+(tokIsFrom?a.price_from_in_usd:a.price_to_in_usd);const t=Math.floor(Date.parse(a.block_timestamp)/1000/3600)*3600;const c=m.get(t);if(!c||!(p>0))continue;n++;
   if(p>=c[3]*0.98&&p<=c[2]*1.02)ins++;rat.push(p/c[4])}
  if(n){tot+=n;inside+=ins;toks++;rat.sort((a,b)=>a-b);const med=rat[Math.floor(rat.length/2)];if(baseId!==x.token){wrongTok++;console.log(s,x.symbol,'token is NOT pool base; median trade/candle ratio',med.toFixed(3),'inside',ins,'/',n)}}
 }}
console.log('trade price within hourly [low,high] +-2%:',inside,'/',tot,'across',toks,'tokens;','tokens whose traded pool has other token as base:',wrongTok);
