import fs from 'node:fs';
const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';
const CASH=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v','Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']);
let n=0,ok=0;for(const s of ['mixed','loser','winner','stress']){const S=Object.fromEntries(JSON.parse(fs.readFileSync(`${FX}/${s}/pnl.json`)).data.attributes.token_stats.map(x=>[x.address,x]));
 const T=JSON.parse(fs.readFileSync(`${FX}/${s}/trades.json`)).map(t=>t.attributes).filter(a=>!a.is_anomalous);const b={};
 for(const a of T)if(!CASH.has(a.to_token_address))b[a.to_token_address]=(b[a.to_token_address]||0)+ +a.to_token_amount* +a.price_to_in_usd;
 for(const [k,v] of Object.entries(b)){const x=S[k];if(!x)continue;n++;if(Math.abs(v-+x.total_buy_usd)<=Math.max(0.5,0.02*+x.total_buy_usd))ok++}}
console.log('our buy USD within 2% of CG total_buy_usd:',ok,'/',n);
