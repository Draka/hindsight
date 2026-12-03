import {cg,save} from './lib.mjs';
export const NOW=Math.floor(Date.now()/1000)-60;
export async function fetchTrades(w,{log}={}){
  const all=new Map();let calls=0;const perWindow=[];
  for(let i=0;i<3;i++){
    const to=NOW-i*30*86400-(i?1:0), from=NOW-(i+1)*30*86400;
    let cursor,n=0,pages=0;
    do{
      const r=await cg(`/networks/solana/wallets/${w}/trades`,{from,to,per_page:300,cursor,include_anomalous:'true'});calls++;pages++;
      if(r.status!==200){console.log('ERR',r.status,JSON.stringify(r.json).slice(0,200));break}
      for(const t of r.json.data){if(!all.has(t.id)){all.set(t.id,t)}n++}
      cursor=r.json.meta?.next_cursor;
    }while(cursor);
    perWindow.push({from,to,rows:n,pages});
  }
  return {trades:[...all.values()].sort((a,b)=>a.attributes.block_timestamp<b.attributes.block_timestamp?-1:1),calls,perWindow};
}
