import fs from 'node:fs';
import {cg} from './lib.mjs';
const OFF=/nigg|\b(fag\w*|dick\w*|cock\w*|fap\w*|shit\w*|fuck\w*|porn\w*|nazi\w*|hitler|retard\w*|cunt\w*|puss(y|ies)|rape|rapist|kike)\b/i;
const files=fs.readdirSync('/tmp/w').map(f=>f.replace('.json',''));
for(const w of files){
 const T=JSON.parse(fs.readFileSync(`/tmp/w/${w}.json`)).map(t=>t.attributes);const inWin=new Set(T.flatMap(a=>[a.from_token_address,a.to_token_address]));
 let r;const FX='/Volumes/Extra1G/www/solana/hindsight/tests/fixtures';const known={'65Vq4a':'mixed','4CQBU5':'loser','DgPYkW':'winner'}[w.slice(0,6)];
 let P;if(known)P=JSON.parse(fs.readFileSync(`${FX}/${known}/pnl.json`)).data.attributes.token_stats;else{r=await cg(`/wallets/${w}/pnl`,{networks:'solana',per_page:300});P=r.json.data.attributes.token_stats}
 const o=P.filter(t=>OFF.test(t.name+' '+t.symbol)&&inWin.has(t.address));
 const a=P.length;console.log(w.slice(0,6),'trades',T.length,'flagged in window:',o.length,o.map(t=>t.symbol).join(','),'| flagged in all pnl:',P.filter(t=>OFF.test(t.name+' '+t.symbol)).length);
}
