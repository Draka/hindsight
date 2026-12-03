import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const short=process.argv[2];const dir=`${FX}/${short}`;
const trades=JSON.parse(fs.readFileSync(dir+'/trades.json')).map(t=>t.attributes);
const first=Math.min(...trades.map(t=>Date.parse(t.block_timestamp)))/1000;
const idx=JSON.parse(fs.readFileSync(dir+'/tokens/index.json'));
let rows=[];
for(const x of idx){
  const h=JSON.parse(fs.readFileSync(`${dir}/ohlcv/${x.traded_pool}_hour.json`));const d=JSON.parse(fs.readFileSync(`${dir}/ohlcv/${x.traded_pool}_day.json`));
  const L=h.ohlcv_list;const ts=L.map(c=>c[0]);const o=Math.min(...ts),n=Math.max(...ts);
  // gaps within window [max(o,now-90d), n]
  const span=Math.round((n-o)/3600)+1;
  // gaps >1 candle
  let big=0,maxgap=0;for(let i=1;i<ts.length;i++){const g=(ts[i]-ts[i-1])/3600;if(g>1){big++;maxgap=Math.max(maxgap,g)}}
  // coverage of sells: for each sell of this token, is there a candle within +24h (>=1 candle in [t+23h,t+25h])?
  const set=new Set(ts);let sells=0,ok24=0,ok7=0,notyet24=0,notyet7=0,exact24=0;
  const nowT=Math.floor(Date.now()/1000);
  for(const a of trades){if(a.from_token_address!==x.token)continue;const t=Date.parse(a.block_timestamp)/1000;sells++;
    const t24=t+86400,t7=t+7*86400;
    if(t24>nowT)notyet24++;else{if(set.has(Math.floor(t24/3600)*3600))exact24++;if(ts.some(c=>c>=t24-3600*3&&c<=t24+3600*3))ok24++}
    if(t7>nowT)notyet7++;else if(ts.some(c=>c>=t7-3600*3&&c<=t7+3600*3))ok7++}
  rows.push({sym:x.symbol,hrCandles:L.length,pages:h.pages,oldest:new Date(o*1000).toISOString().slice(0,10),newest:new Date(n*1000).toISOString().slice(0,13),spanH:span,fill:+(L.length/span).toFixed(2),gaps:big,maxgapH:maxgap,dayN:d.ohlcv_list.length,sells,exact24,ok24within3h:ok24,notyet24,ok7within3h:ok7,notyet7});
}
console.log('first trade',new Date(first*1000).toISOString());
console.log(rows.map(r=>JSON.stringify(r)).join('\n'));
