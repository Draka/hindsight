import fs from 'node:fs';
const env = fs.readFileSync('/Volumes/Extra1G/www/solana/.env','utf8');
const KEY = env.match(/^COINGECKO_API_KEY=(.*)$/m)[1].trim().replace(/^["']|["']$/g,'');
const BASE='https://pro-api.coingecko.com/api/v3/onchain';
export const stats={calls:0,byPath:{},headers:null,errors:0};
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let last=0;
export async function cg(path,params={},{retries=3}={}){
  const u=new URL(BASE+path);
  for(const[k,v]of Object.entries(params)) if(v!==undefined) u.searchParams.set(k,v);
  for(let a=0;a<=retries;a++){
    const w=Math.max(0,last+150-Date.now()); if(w) await sleep(w); last=Date.now();
    stats.calls++; const key=path.replace(/[1-9A-HJ-NP-Za-km-z]{32,44}/g,'{x}'); stats.byPath[key]=(stats.byPath[key]||0)+1;
    const r=await fetch(u,{headers:{'x-cg-pro-api-key':KEY,accept:'application/json'}});
    if(!stats.headers){stats.headers=Object.fromEntries([...r.headers].filter(([k])=>/credit|rate|limit|remaining|cost/i.test(k)));}
    if(r.status===429){await sleep(3000*(a+1));continue;}
    const t=await r.text(); let j; try{j=JSON.parse(t)}catch{j={raw:t}}
    return {status:r.status,json:j};
  }
  stats.errors++; return {status:429,json:null};
}
export const save=(p,o)=>{fs.mkdirSync(p.replace(/\/[^/]+$/,''),{recursive:true});fs.writeFileSync(p,JSON.stringify(o))};
