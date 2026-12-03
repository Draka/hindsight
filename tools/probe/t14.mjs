import fs from 'node:fs';
import {cg,save,stats} from './lib.mjs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
let tot=0,inside=0,cnt=0;const NOW=JSON.parse(fs.readFileSync(FX+'/mixed/trades.meta.json')).fetched_at_unix;
for(const s of ['mixed','loser','winner','stress']){
 const dir=`${FX}/${s}`;const trades=JSON.parse(fs.readFileSync(`${dir}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous);
 for(const x of JSON.parse(fs.readFileSync(`${dir}/tokens/index.json`))){
  const pj=JSON.parse(fs.readFileSync(`${dir}/tokens/${x.token}/pool_${x.traded_pool}.json`));if(pj.data.relationships.base_token.data.id.replace('solana_','')===x.token)continue;
  const fp=`${dir}/ohlcv/${x.traded_pool}_hour_tokenparam.json`;let all=[];
  if(fs.existsSync(fp))all=JSON.parse(fs.readFileSync(fp)).ohlcv_list;else{let before=NOW;for(let i=0;i<3;i++){const r=await cg(`/networks/solana/pools/${x.traded_pool}/ohlcv/hour`,{aggregate:1,before_timestamp:before,limit:1000,currency:'usd',token:x.token});const l=r.json?.data?.attributes?.ohlcv_list||[];if(!l.length)break;all.push(...l);before=Math.min(...l.map(c=>c[0]))-1;if(l.length<1000)break}
   all.sort((a,b)=>a[0]-b[0]);save(fp,{pool:x.traded_pool,token:x.token,note:'token=<mint> param',ohlcv_list:all})}
  const m=new Map(all.map(c=>[c[0],c]));cnt++;
  for(const a of trades){if(a.pool_address!==x.traded_pool)continue;const f=a.from_token_address===x.token,t=a.to_token_address===x.token;if(!f&&!t)continue;const p=+(f?a.price_from_in_usd:a.price_to_in_usd);const c=m.get(Math.floor(Date.parse(a.block_timestamp)/1000/3600)*3600);if(!c||!(p>0))continue;tot++;if(p>=c[3]*0.98&&p<=c[2]*1.02)inside++}
 }}
console.log('with token param: tokens',cnt,'trade price inside hourly [low,high]+-2%:',inside,'/',tot,'requests',stats.calls);
