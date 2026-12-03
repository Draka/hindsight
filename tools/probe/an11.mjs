import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const NOWREF=1796320000;
for(const s of ['mixed','loser','winner','stress']){
 const dir=`${FX}/${s}`;const P=JSON.parse(fs.readFileSync(`${dir}/pnl.json`)).data.attributes;
 const sumAll=P.token_stats.reduce((a,t)=>a+ +t.realized_pnl_usd,0);const cash=P.token_stats.filter(t=>['SOL','USDC','USDT'].includes(t.symbol)&&t.address.length>40&&['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB'].includes(t.address));
 console.log(s,'pnl total',Math.round(+P.total_realized_pnl_usd),'sum of token_stats',Math.round(sumAll),'tokens',P.total_tokens,'rows',P.token_stats.length,'cash rows',cash.map(c=>c.symbol+':'+Math.round(+c.realized_pnl_usd)+' buys'+c.total_buy_count).join(' '));
 const trades=JSON.parse(fs.readFileSync(`${dir}/trades.json`)).map(t=>t.attributes);
 const idx=JSON.parse(fs.readFileSync(`${dir}/tokens/index.json`));
 const rows=[];let before=0,poolsChecked=0;
 const firstTrade={};for(const a of trades){const t=Date.parse(a.block_timestamp)/1000;if(!(a.pool_address in firstTrade)||t<firstTrade[a.pool_address])firstTrade[a.pool_address]=t}
 for(const x of idx){const td=`${dir}/tokens/${x.token}`;
  for(const f of fs.readdirSync(td).filter(f=>f.startsWith('pool_'))){const p=JSON.parse(fs.readFileSync(`${td}/${f}`));const a=p.data?.attributes;if(!a)continue;poolsChecked++;
   const pc=Date.parse(a.pool_created_at)/1000;const pool=a.address;if(firstTrade[pool]&&firstTrade[pool]<pc)before++;
   const hp=`${dir}/ohlcv/${pool}_hour.json`,dp=`${dir}/ohlcv/${pool}_day.json`;let oh=null,od=null;
   if(fs.existsSync(hp)){const l=JSON.parse(fs.readFileSync(hp)).ohlcv_list;if(l.length)oh=l[0][0]}
   if(fs.existsSync(dp)){const l=JSON.parse(fs.readFileSync(dp)).ohlcv_list;if(l.length)od=Math.min(...l.map(c=>c[0]))}
   rows.push({sym:x.symbol,pool:pool.slice(0,5),traded:pool===x.traded_pool,createdAt:a.pool_created_at,firstHourCandle:oh&&new Date(oh*1000).toISOString().slice(0,13),firstDayCandle:od&&new Date(od*1000).toISOString().slice(0,10),ageD:Math.round((NOWREF-pc)/86400),reserve:Math.round(+a.reserve_in_usd)})}}
 console.log(' pools checked',poolsChecked,'trades before pool_created_at',before);console.log(rows.slice(0,8).map(r=>JSON.stringify(r)).join('\n'));
}
