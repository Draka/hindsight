import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
const NOW=JSON.parse(fs.readFileSync(FX+'/winner/trades.meta.json')).fetched_at_unix;
const R={tokens:0,sells:0,elig24:0,exact:0,ff1:0,ff6:0,ffMore:0,none:0,elig7:0,exact7:0,ff6_7:0,none7:0,candlesTot:0,spanTot:0};
const hrs=[];
for(const s of ['mixed','loser','winner','stress']){
 const dir=`${FX}/${s}`;const trades=JSON.parse(fs.readFileSync(`${dir}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous);
 for(const x of JSON.parse(fs.readFileSync(`${dir}/tokens/index.json`))){
  const pj=JSON.parse(fs.readFileSync(`${dir}/tokens/${x.token}/pool_${x.traded_pool}.json`));if(pj.data.relationships.base_token.data.id.replace('solana_','')!==x.token)continue;
  const L=JSON.parse(fs.readFileSync(`${dir}/ohlcv/${x.traded_pool}_hour.json`)).ohlcv_list.map(c=>c[0]).sort((a,b)=>a-b);R.tokens++;R.candlesTot+=L.length;R.spanTot+=(L.at(-1)-L[0])/3600+1;
  const lastLE=t=>{let lo=0,hi=L.length-1,r=-1;while(lo<=hi){const m=(lo+hi)>>1;if(L[m]<=t){r=m;lo=m+1}else hi=m-1}return r<0?null:L[r]};
  for(const a of trades){if(a.from_token_address!==x.token||a.pool_address!==x.traded_pool)continue;R.sells++;const t=Date.parse(a.block_timestamp)/1000;
   for(const [d,key] of [[86400,'24'],[7*86400,'7']]){const tt=t+d;if(tt>NOW-3600)continue;const c=lastLE(tt);
     if(key==='24'){R.elig24++;if(c===null)R.none++;else{const g=(tt-c)/3600;hrs.push(g);if(g<1)R.exact++;else if(g<=6)R.ff6++;else R.ffMore++}}
     else{R.elig7++;if(c===null)R.none7++;else{const g=(tt-c)/3600;if(g<1)R.exact7++;else if(g<=6)R.ff6_7++}}}}
 }}
hrs.sort((a,b)=>a-b);
console.log(JSON.stringify(R));console.log('forward-fill gap hours p50',hrs[Math.floor(hrs.length/2)].toFixed(2),'p90',hrs[Math.floor(hrs.length*.9)].toFixed(1),'max',hrs.at(-1).toFixed(0));
