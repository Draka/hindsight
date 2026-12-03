import fs from 'node:fs';
import {cg,save,stats} from './lib.mjs';
import {fetchTrades,NOW} from './fetch90.mjs';
const OFF=/nigg|\b(fag\w*|dick\w*|cock\w*|fap\w*|shit\w*|fuck\w*|porn\w*|nazi\w*|hitler|retard\w*|cunt\w*|puss(y|ies)|rape|rapist|kike)\b/i;
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const W=[['mixed','28TRskzJU5runKdihVnEJHqNE22pwMYhvgBfe4PoWgmm'],['loser','6AA1md7uzM9fHGfvrEoPbKuuXCh2g4y4MFChGSPS13no'],['winner','FPikZEEhrzhBw59FuE692y6N6TVcUxqsk3VKM5Nmc3V1'],['stress','3TrZEWktggrDeBJ3ZoVnNXcWxQnuPHc8cx35uuBVmGeg']];
const only=process.argv[2];
const ex=p=>fs.existsSync(p);
const cost={};
for(const [short,w] of W){
  if(only&&only!==short)continue;
  const dir=`${FX}/${short}`;fs.mkdirSync(dir+'/tokens',{recursive:true});fs.mkdirSync(dir+'/ohlcv',{recursive:true});
  const c0=stats.calls;
  // trades
  if(!ex(dir+'/trades.json')){const r=await fetchTrades(w);save(dir+'/trades.json',r.trades);save(dir+'/trades.meta.json',{fetched_at_unix:NOW,windows:r.perWindow,requests:r.calls,count:r.trades.length,include_anomalous:true});console.log(short,'trades',r.trades.length,r.calls)}
  const trades=JSON.parse(fs.readFileSync(dir+'/trades.json')).map(t=>t.attributes);
  // pnl (all pages)
  if(!ex(dir+'/pnl.json')){let page=1,all=null;for(;;){const r=await cg(`/wallets/${w}/pnl`,{networks:'solana',per_page:300,page});if(r.status!==200){console.log('pnl err',r.status);break}
    if(!all)all=r.json;else all.data.attributes.token_stats.push(...r.json.data.attributes.token_stats);
    if(r.json.data.attributes.token_stats.length<300)break;page++}
    save(dir+'/pnl.json',all);console.log(short,'pnl pages',page)}
  const pnl=JSON.parse(fs.readFileSync(dir+'/pnl.json')).data.attributes.token_stats;
  const meta=Object.fromEntries(pnl.map(s=>[s.address,s]));
  // token counts & most used pool
  const cnt={},pools={};
  for(const a of trades){for(const tk of [a.from_token_address,a.to_token_address]){if(CASH.has(tk))continue;cnt[tk]=(cnt[tk]||0)+1;((pools[tk]??={})[a.pool_address]=(pools[tk][a.pool_address]||0)+1)}}
  const top=Object.entries(cnt).filter(([tk])=>!OFF.test((meta[tk]?.name||'')+' '+(meta[tk]?.symbol||''))).sort((a,b)=>b[1]-a[1]).slice(0,15);
  const index=[];
  for(const [tk,n] of top){
    const tp=`${dir}/tokens/${tk}`;fs.mkdirSync(tp,{recursive:true});
    const traded=Object.entries(pools[tk]).sort((a,b)=>b[1]-a[1])[0][0];
    if(!ex(tp+'/info.json')){const r=await cg(`/networks/solana/tokens/${tk}/info`);save(tp+'/info.json',{status:r.status,...r.json})}
    if(!ex(tp+'/token.json')){const r=await cg(`/networks/solana/tokens/${tk}`,{include:'top_pools'});save(tp+'/token.json',{status:r.status,...r.json})}
    const tj=JSON.parse(fs.readFileSync(tp+'/token.json'));
    const topPool=tj.data?.relationships?.top_pools?.data?.[0]?.id?.replace('solana_','');
    const poolSet=[...new Set([traded,topPool].filter(Boolean))];
    for(const p of poolSet){if(!ex(`${tp}/pool_${p}.json`)){const r=await cg(`/networks/solana/pools/${p}`);save(`${tp}/pool_${p}.json`,{status:r.status,...r.json})}}
    // ohlcv on traded pool
    const od=`${dir}/ohlcv/${traded}`;
    if(!ex(od+'_hour.json')){let before=NOW,all=[],pages=0;const floor=NOW-95*86400;
      for(let i=0;i<4;i++){const r=await cg(`/networks/solana/pools/${traded}/ohlcv/hour`,{aggregate:1,before_timestamp:before,limit:1000,currency:'usd'});pages++;
        const l=r.json?.data?.attributes?.ohlcv_list||[];if(!l.length)break;all.push(...l);const oldest=Math.min(...l.map(x=>x[0]));if(oldest<=floor)break;before=oldest-1}
      all.sort((a,b)=>a[0]-b[0]);save(od+'_hour.json',{pool:traded,token:tk,pages,ohlcv_list:all})}
    if(!ex(od+'_day.json')){const r=await cg(`/networks/solana/pools/${traded}/ohlcv/day`,{aggregate:1,before_timestamp:NOW,limit:100,currency:'usd'});save(od+'_day.json',{pool:traded,token:tk,status:r.status,ohlcv_list:r.json?.data?.attributes?.ohlcv_list||[]})}
    index.push({token:tk,symbol:meta[tk]?.symbol,name:meta[tk]?.name,trade_legs:n,traded_pool:traded,top_pool:topPool});
  }
  save(dir+'/tokens/index.json',index);
  // transfers probe
  if(!ex(dir+'/transfers_probe.json')){const r=await cg(`/networks/solana/wallets/${w}/transfers`,{from:NOW-30*86400,to:NOW,per_page:300});save(dir+'/transfers_probe.json',{status:r.status,...r.json})}
  cost[short]=stats.calls-c0;console.log(short,'requests',cost[short]);
}
save('/tmp/collect_cost_'+(only||'all')+'.json',{cost,byPath:stats.byPath,total:stats.calls});
console.log(JSON.stringify(stats.byPath),stats.calls);
