import fs from 'node:fs';
const CASH={So11111111111111111111111111111111111111112:'SOL',EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v:'USDC',Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB:'USDT'};
for(const w of process.argv.slice(2)){
const T=JSON.parse(fs.readFileSync(`/tmp/w/${w}.json`)).map(t=>t.attributes);
const kinds={};let anom=0;const tx={};
for(const a of T){const k=a.kind+':'+(CASH[a.from_token_address]||'tok')+'>'+(CASH[a.to_token_address]||'tok');kinds[k]=(kinds[k]||0)+1;if(a.is_anomalous)anom++;tx[a.tx_hash]=(tx[a.tx_hash]||0)+1}
const dup=Object.values(tx).filter(x=>x>1).length;
// per token
const tok={};for(const a of T){const t=a.kind==='buy'?a.to_token_address:a.from_token_address;if(CASH[t])continue;tok[t]=(tok[t]||0)+1}
const ts=T.map(a=>a.block_timestamp).sort();
// sells before buys?
console.log(w.slice(0,6),T.length,ts[0],ts.at(-1),'anom',anom,'duptx',dup,'tokens',Object.keys(tok).length,JSON.stringify(kinds));
}
