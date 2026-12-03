import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
for(const s of ['mixed','loser','winner','stress']){
const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes);
const bad=T.filter(a=>{const f=+a.from_token_amount*+a.price_from_in_usd,t=+a.to_token_amount*+a.price_to_in_usd,v=+a.volume_in_usd;return Math.max(Math.abs(f-v),Math.abs(t-v))/Math.max(v,1e-9)>0.02});
console.log(s,'bad',bad.length,'anom among bad',bad.filter(a=>a.is_anomalous).length,'total anom',T.filter(a=>a.is_anomalous).length);
for(const a of bad.slice(0,3))console.log(JSON.stringify({k:a.kind,from:a.from_token_address.slice(0,5),fa:a.from_token_amount,pf:+a.price_from_in_usd,to:a.to_token_address.slice(0,5),ta:a.to_token_amount,pt:+a.price_to_in_usd,v:+a.volume_in_usd,an:a.is_anomalous}));
const an=T.filter(a=>a.is_anomalous).slice(0,2);for(const a of an)console.log('ANOM',JSON.stringify({k:a.kind,fa:a.from_token_amount,pf:+a.price_from_in_usd,ta:a.to_token_amount,pt:+a.price_to_in_usd,v:+a.volume_in_usd}));
// tx multihop
const tx={};for(const a of T)(tx[a.tx_hash]??=[]).push(a);
const multi=Object.values(tx).filter(x=>x.length>1);
console.log(' tx',Object.keys(tx).length,'multi',multi.length,'max legs',Math.max(...multi.map(x=>x.length)),'sizes',JSON.stringify(multi.reduce((m,x)=>(m[x.length]=(m[x.length]||0)+1,m),{})));
const ex=multi[0];console.log(' ex',ex.map(a=>`${a.kind} ${a.from_token_address.slice(0,4)}>${a.to_token_address.slice(0,4)} ${a.pool_dex} ${(+a.volume_in_usd).toFixed(2)} id:${a.id.slice(-12)}`).join(' | '));
// same tx same pool dup?
// ids pattern
console.log(' id sample',T[0].id.slice(0,20),'...',T[0].id.slice(-12));
}
