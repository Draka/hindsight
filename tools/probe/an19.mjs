import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
const NOW=JSON.parse(fs.readFileSync(FX+'/mixed/trades.meta.json')).fetched_at_unix;
const dexOf={};
for(const s of ['mixed','loser','winner','stress']){
 const dir=`${FX}/${s}`;const trades=JSON.parse(fs.readFileSync(`${dir}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous);
 for(const a of trades)dexOf[a.pool_address]=a.pool_dex;
 for(const x of JSON.parse(fs.readFileSync(`${dir}/tokens/index.json`))){
  const base=JSON.parse(fs.readFileSync(`${dir}/tokens/${x.token}/pool_${x.traded_pool}.json`)).data.relationships.base_token.data.id.replace('solana_','')===x.token;
  const L=JSON.parse(fs.readFileSync(`${dir}/ohlcv/${x.traded_pool}_hour${base?'':'_tokenparam'}.json`)).ohlcv_list.map(c=>c[0]).sort((a,b)=>a-b);
  for(const a of trades){if(a.from_token_address!==x.token||a.pool_address!==x.traded_pool)continue;const t=Date.parse(a.block_timestamp)/1000+86400;if(t>NOW-3600)continue;
   let lo=0,hi=L.length-1,r=-1;while(lo<=hi){const m=(lo+hi)>>1;if(L[m]<=t){r=m;lo=m+1}else hi=m-1}const g=r<0?null:(t-L[r])/3600;
   if(g===null||g>6)console.log(s,x.symbol,a.pool_dex,'gapH',g&&g.toFixed(0),'top!=traded',x.top_pool!==x.traded_pool)}}}
