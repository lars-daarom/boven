// Tussenstation voor live vluchten (Cloudflare Worker). Haalt posities op bij gratis bronnen en geeft ze door aan de browser.
const BRON=[p=>'https://opendata.adsb.fi/api'+p,p=>'https://api.adsb.lol'+p];
const PAD=/^\/v2\/lat\/-?\d{1,2}(\.\d+)?\/lon\/-?\d{1,3}(\.\d+)?\/dist\/\d{1,3}$/;
// Zet hier de adressen die je tussenstation mogen gebruiken
const MAG=['https://lars-daarom.github.io'];
export default{async fetch(req,env,ctx){
  const o=req.headers.get('Origin')||'',ok=MAG.includes(o)||/^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(o),h={'Access-Control-Allow-Origin':ok?o:MAG[0],'Vary':'Origin','Content-Type':'application/json','Cache-Control':'public, max-age=4'};
  if(req.method==='OPTIONS')return new Response(null,{headers:{...h,'Access-Control-Allow-Methods':'GET'}});
  const u=new URL(req.url);if(req.method!=='GET'||!PAD.test(u.pathname))return new Response('{"fout":"onbekend pad"}',{status:404,headers:h});if(!ok)return new Response('{"fout":"niet toegestaan"}',{status:403,headers:h});
  const c=caches.default,k=new Request('https://boven.cache'+u.pathname),b=await c.match(k);if(b)return new Response(b.body,{headers:h});
  for(const f of BRON)try{const r=await fetch(f(u.pathname),{headers:{'User-Agent':'Boven (persoonlijk gebruik)'},signal:AbortSignal.timeout(6000)});if(!r.ok)continue;const t=await r.text();ctx.waitUntil(c.put(k,new Response(t,{headers:{'Cache-Control':'max-age=4'}})));return new Response(t,{headers:h})}catch{}
  return new Response('{"fout":"bronnen niet bereikbaar"}',{status:502,headers:h})}};
