import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
const NOW=JSON.parse(fs.readFileSync(FX+'/mixed/trades.meta.json')).fetched_at_unix;
// counts equal
let n=0,eq=0;const reserves=[];let young=0,youngOk=0;const fills=[];let maxGap=0,maxGapSym='';
const R={elig24:0,le1:0,le6:0,gt6:0,elig7:0,le1_7:0,le6_7:0,gt6_7:0};const gtd=[];
for(const s of ['mixed','loser','winner','stress']){
 const dir=`${FX}/${s}`;const S=Object.fromEntries(JSON.parse(fs.readFileSync(`${dir}/pnl.json`)).data.attributes.token_stats.map(x=>[x.address,x]));
 const T=JSON.parse(fs.readFileSync(`${dir}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous);
 const c={};for(const a of T){if(!CASH.has(a.to_token_address))(c[a.to_token_address]??={b:0,s:0}).b++;if(!CASH.has(a.from_token_address))(c[a.from_token_address]??={b:0,s:0}).s++}
 for(const [k,v] of Object.entries(c)){const x=S[k];if(!x)continue;n++;if(x.total_buy_count===v.b&&x.total_sell_count===v.s)eq++}
 for(const x of JSON.parse(fs.readFileSync(`${dir}/tokens/index.json`))){
  const pj=JSON.parse(fs.readFileSync(`${dir}/tokens/${x.token}/pool_${x.traded_pool}.json`));const a=pj.data.attributes;if(s==='loser')reserves.push(+a.reserve_in_usd);
  const base=pj.data.relationships.base_token.data.id.replace('solana_','')===x.token;
  const L=JSON.parse(fs.readFileSync(`${dir}/ohlcv/${x.traded_pool}_hour${base?'':'_tokenparam'}.json`)).ohlcv_list.map(c=>c[0]).sort((a,b)=>a-b);
  if(L.length>50){const span=(L.at(-1)-L[0])/3600+1;fills.push([L.length/span,x.symbol,L.length,span|0]);for(let i=1;i<L.length;i++){const g=(L[i]-L[i-1])/3600;if(g>maxGap){maxGap=g;maxGapSym=x.symbol}}}
  const pc=Date.parse(a.pool_created_at)/1000;if(a.pool_created_at>='2026-05-02'&&L.length&&L.length<1000){young++;if(Math.abs(L[0]-Math.floor(pc/3600)*3600)<=7200)youngOk++}
  const lastLE=t=>{let lo=0,hi=L.length-1,r=-1;while(lo<=hi){const m=(lo+hi)>>1;if(L[m]<=t){r=m;lo=m+1}else hi=m-1}return r<0?null:L[r]};
  for(const a2 of T){if(a2.from_token_address!==x.token||a2.pool_address!==x.traded_pool)continue;const t0=Date.parse(a2.block_timestamp)/1000;
   for(const [d,k] of [[86400,'24'],[7*86400,'7']]){const t=t0+d;if(t>NOW-3600)continue;const c=lastLE(t);const g=c===null?99:(t-c)/3600;
    if(k==='24'){R.elig24++;if(g<1)R.le1++;else if(g<=6)R.le6++;else R.gt6++}else{R.elig7++;if(g<1)R.le1_7++;else if(g<=6)R.le6_7++;else R.gt6_7++}}}
 }}
fills.sort((a,b)=>a[0]-b[0]);
console.log('count-equal',eq,'/',n);console.log('loser reserves min/max',Math.min(...reserves),Math.max(...reserves));
console.log('young pools first-candle within 2h of pool_created_at',youngOk,'/',young);
console.log('fill ratios (lowest 5)',JSON.stringify(fills.slice(0,5)),'total series',fills.length,'median fill',fills[fills.length>>1][0].toFixed(2),'max gap h',maxGap,maxGapSym);
console.log(JSON.stringify(R));
