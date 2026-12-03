import {fetchTrades} from './fetch90.mjs';
import {save,stats} from './lib.mjs';
const ws=process.argv.slice(2);
for(const w of ws){const r=await fetchTrades(w);save(`/tmp/w/${w}.json`,r.trades);console.log(w.slice(0,6),r.trades.length,r.calls,JSON.stringify(r.perWindow.map(x=>x.rows)))}
console.log(stats.calls)
