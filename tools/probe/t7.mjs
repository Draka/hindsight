import {cg,stats,save} from './lib.mjs';
import fs from 'node:fs';
const OFF=/nigg|\b(fag\w*|dick\w*|cock\w*|fap\w*|shit\w*|fuck\w*|porn\w*|nazi\w*|hitler|retard\w*|cunt\w*|puss(y|ies)|rape|rapist|kike)\b/i;
const ws=['2YCoLxcr5kaneS1cKhG2zaJvR11jZfiZiNWQmqGtTYUg','65Vq4aM2NrPR8qyTBhTGx64mvh42JFqSdzDL2MrLJkkd','FPikZEEhrzhBw59FuE692y6N6TVcUxqsk3VKM5Nmc3V1','4XBS1p3XwjYR9B4vXsUC3eiR8HGDaNVoCumhLfkDKaqT','9UFvsqju8Tvo23JMDBbv6vJyMft7Up5B9oeZsBdwmwzB','3TrZEWktggrDeBJ3ZoVnNXcWxQnuPHc8cx35uuBVmGeg','4CQBU5GD87Yp5yGYXX2PKd3s1dAAmw4f1GHPMqoySt7j','3HDpgkgGamiyJZwrKrpBPdmQHzQ9nrH97X1jLkcVzUr7','FS5YjcQu24HcCztAMWEoGL4Si8rycjitj2DiMoHoKdpX','BimXFp2cmhQoLNmiNQwGYCjWTbJwnrSyxnQN6iw4Vh9i','4wkDGMmX5sXM8VWuLJUSM1mFAjmXYxcXL2RuDuJaW9Yu','HRyDsurMmDmn3PARZc8Tv3tU4ZePZQ3n4fRjDGjoNHG5','AosepN8EQoch2n3tv3UJ8n2ENy1sFqAikHWXKK4Mcjwr','FZG5TWfc99em36sdjprsUM9RJZ5rMdZtxjXGijWC9EzA','9ZwMELhKwS6Xe616wcBfbGF6N5brHAMZY79ar5dmo1QY'];
for(const w of ws){
  const r=await cg(`/wallets/${w}/pnl`,{networks:'solana',per_page:300}).catch(e=>null);
  // note: pnl path is not under /networks
  const a=r.json?.data?.attributes; if(!a){console.log(w,r.status,JSON.stringify(r.json).slice(0,100));continue}
  const off=a.token_stats.filter(t=>OFF.test(t.name+' '+t.symbol)).length;
  console.log(w.slice(0,6),'real',Math.round(a.total_realized_pnl_usd),'unr',Math.round(a.total_unrealized_pnl_usd),'tok',a.total_tokens,'off',off,'buys',a.token_stats.reduce((s,t)=>s+t.total_buy_count,0),'sells',a.token_stats.reduce((s,t)=>s+t.total_sell_count,0));
}
console.log(stats.calls);
