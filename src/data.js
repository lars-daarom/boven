// Vluchtdata: live via een tussenstation, anders de meegeleverde opname van echte vluchten.
import {merc,lonlat,afstand,koers} from './geo.js';
import {klem} from './veer.js';
export const nu=()=>performance.now()/1000;
const OMTREK=40075016.686;
// Brug: een onzichtbaar pagina'tje op het doorgeefadres dat de verzoeken voor ons doet
const bruggen=new Map();
function brug(adres){if(!bruggen.has(adres))bruggen.set(adres,new Promise((ok,nee)=>{const f=document.createElement('iframe'),w=new Map();let n=0;f.src=adres+'/brug.html';f.title='Vluchtdata';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;width:1px;height:1px;left:-9px;top:0;border:0;opacity:0;pointer-events:none';
  const k=setTimeout(()=>{f.remove();bruggen.delete(adres);nee(Error('brug'))},9000);addEventListener('message',e=>{if(e.origin!==adres||e.source!==f.contentWindow)return;if(e.data.brug){clearTimeout(k);ok(pad=>new Promise((g,x)=>{const id=++n,t=setTimeout(()=>{w.delete(id);x(Error('tijd'))},12000);w.set(id,d=>{clearTimeout(t);w.delete(id);d.data?g(d.data):x(Error(d.fout))});f.contentWindow.postMessage({id,pad},adres)}))}else w.get(e.data.id)?.(e.data)});document.body.append(f)}));return bruggen.get(adres)}
async function haal(basis,pad){if(basis.startsWith('brug:'))return(await brug(basis.slice(5)))(pad);const c=new AbortController(),k=setTimeout(()=>c.abort(),9000);try{const r=await fetch(basis+pad,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(k)}}
export class Lucht{
  constructor(types,meta){this.types=types;this.meta=meta;this.ac=new Map();this.stand='start';this.bij=()=>{};this.beurt=0;this.fout=0;this.laatst=0;this.t0=nu()}
  // bekende positie op dit moment (zelfde som als in de shader)
  plek(a,t=nu()){const age=Math.min(t-a.t0,90),e=Math.exp(-Math.max(age,0)*1.1);return[a.x+a.vx*age+a.cx*e,a.y+a.vy*age+a.cy*e]}
  ll(a,t){return lonlat(...this.plek(a,t))}
  hoogte(a,t=nu()){return a.alt<=0?0:Math.max(0,a.alt+a.vr/60*Math.min(90,t-a.t0+(a.extra||0)))}
  zet(r,t){ // r: {id,roep,reg,type,lat,lon,alt,gs,trk,vr,sq,cat,oud}
    let a=this.ac.get(r.id);const nieuw=!a;if(nieuw){a={id:r.id,m:this.types.model(r.type,r.cat),birth:t+Math.random()*.7,cx:0,cy:0,dtrk:0,kl:[1,1,1],spoor:[]};const f=this.meta[a.m].f;a.maat=klem(Math.pow(f/37.6,.42),.62,1.5);this.ac.set(r.id,a)}
    const oud=nieuw?null:this.plek(a,t),ot=nieuw?r.trk:a.trk+a.dtrk*Math.exp(-Math.max(0,t-a.t0)*1.3);
    const[x,y]=merc(r.lon,r.lat),v=r.gs*.514444/(OMTREK*Math.cos(r.lat*Math.PI/180)),h=r.trk*Math.PI/180;Object.assign(a,{roep:r.roep,reg:r.reg,type:r.type,cat:r.cat,sq:r.sq,alt:r.alt,gs:r.gs,vr:r.vr,x,y,vx:r.gs>25?v*Math.sin(h):0,vy:r.gs>25?-v*Math.cos(h):0,t0:t-(r.oud||0),trk:r.trk,gezien:t});
    const p=[a.x+a.vx*(r.oud||0),a.y+a.vy*(r.oud||0)];a.cx=a.cy=a.dtrk=0;if(oud){const dx=oud[0]-p[0],dy=oud[1]-p[1];if(Math.hypot(dx,dy)<.0008){a.cx=dx;a.cy=dy;const e=Math.exp((r.oud||0)*1.1);a.cx*=1/e;a.cy*=1/e}a.dtrk=((ot-r.trk+540)%360)-180}
    a.maat=(a.basis??=a.maat)*(r.type==='GND'?.42:a.alt<=0?.62:1);a.hpx=a.alt<=0?0:4+13*Math.pow(Math.min(1,a.alt/42000),.7);return a}
  lees(j,t){const l=j.ac||j.aircraft||[];for(const r of l){if(r.lat==null||(r.seen_pos??0)>45||r.type==='tisb_other'||r.t==='TWR')continue;const grond=r.alt_baro==='ground',alt=grond?0:(typeof r.alt_baro==='number'?r.alt_baro:r.alt_geom);if(alt==null)continue;this.zet({id:r.hex,roep:(r.flight||'').trim(),reg:r.r||'',type:r.t||'',cat:r.category||'',lat:r.lat,lon:r.lon,alt,gs:r.gs||0,trk:r.track??r.true_heading??0,vr:r.baro_rate??r.geom_rate??0,sq:r.squawk||'',oud:r.seen_pos||0},t)}}
  // --- opname: vluchten vliegen door vanaf hun echte plek en keren na een tijd terug naar het begin
  async opname(){this.stand='opname';this.ac.clear();this.op??=await(await fetch('data/opname.json')).json();const t=nu();for(const r of this.op.ac){if(r[3]==='TWR')continue;const lucht=r[6]>0&&r[7]>40;let T=lucht?600+Math.abs(hash(r[0]))%1500:1e9;if(lucht&&Math.abs(r[9])>250)T=Math.min(T,Math.max(45,(r[9]<0?r[6]/-r[9]:(41000-r[6])/r[9])*60));this.rij(r,t,0,T)}this.bij()}
  rij(r,t,tau,T){const g=r[7]*.514444*tau/1000,h=r[8]*Math.PI/180,lat=r[4]+g*Math.cos(h)/111.2,lon=r[5]+g*Math.sin(h)/(111.2*Math.cos(r[4]*Math.PI/180));const a=this.zet({id:r[0],roep:r[1],reg:r[2],type:r[3],cat:r[11],lat,lon,alt:r[6]>0?Math.max(200,r[6]+r[9]/60*tau):0,gs:r[7],trk:r[8],vr:r[9],sq:r[10]},t);a.r=r;a.T=T;a.tau=tau;a.van=t;return a}
  onderhoud(){const t=nu();if(this.stand==='opname'){let w=false;for(const a of this.ac.values()){if(!a.r||a.T>1e8)continue;const e=t-a.van;if(e<20)continue;let tau=a.tau+e;const om=tau>a.T;if(om)tau=-Math.min(a.T,600);const n=this.rij(a.r,t,tau,a.T);if(om){n.cx=n.cy=0;n.birth=t;n.spoor=[]}w=true}if(w)this.bij()}
    else{let w=false;for(const[k,a]of this.ac)if(t-a.gezien>75){this.ac.delete(k);w=true}if(w)this.bij()}}
  // --- live
  async probeer(basis){try{const j=await haal(basis,'/v2/lat/53.10/lon/6.60/dist/25');return!!(j.ac||j.aircraft)}catch{return false}}
  live(basis,gebied){this.basis=basis;this.stand='live';this.ac.clear();this.bij();this.gebied=gebied;clearTimeout(this.klok);this.rondje()}
  direct(){if(!this.basis)return;clearTimeout(this.klok);this.rondje()}
  stop(){clearTimeout(this.klok);this.basis=null}
  async rondje(){if(!this.basis||this.loopt)return;this.loopt=true;let wacht=1500;if(!document.hidden){const G=this.gebied(),g=G[this.beurt++%G.length];try{const j=await haal(this.basis,`/v2/lat/${g[1].toFixed(2)}/lon/${g[0].toFixed(2)}/dist/${Math.round(g[2])}`);this.lees(j,nu());this.fout=0;this.laatst=nu();this.bij()}catch(e){this.fout++;wacht=Math.min(20000,2500*2**this.fout);this.bij()}wacht=Math.max(wacht,G.length>1?1300:4000)}this.loopt=false;clearTimeout(this.klok);this.klok=setTimeout(()=>this.rondje(),wacht)}
}
const hash=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)|0;return h};
// Route en toestelgegevens, alleen opgevraagd voor vluchten die je bekijkt
const rc=new Map();
export async function route(a,ll,h=0){if(!a.roep||a.roep===a.reg)return null;let r=rc.get(a.roep);if(r===undefined){r=null;try{const q=await fetch('https://api.adsbdb.com/v0/callsign/'+encodeURIComponent(a.roep));if(q.ok){const f=(await q.json()).response?.flightroute;if(f?.origin&&f?.destination){const p=o=>({iata:o.iata_code,stad:stad(o.municipality),naam:o.name,ll:[o.longitude,o.latitude]});r={van:p(f.origin),naar:p(f.destination),iata:f.callsign_iata}}}}catch{return null}rc.set(a.roep,r)}
  // een route die niet bij de plek van het toestel past, laten we weg
  if(r&&ll){const o=afstand(r.van.ll,r.naar.ll);if(afstand(r.van.ll,ll)+afstand(ll,r.naar.ll)>o*1.25+180)return null;const w=Math.abs((a.trk-koers(ll,r.naar.ll)+540)%360-180);if(h>14000&&w>80)return null}return r}
const NL={London:'Londen',Paris:'Parijs',Brussels:'Brussel',Rome:'Rome',Milan:'Milaan',Copenhagen:'Kopenhagen',Munich:'München',Frankfurt:'Frankfurt',Berlin:'Berlijn',Vienna:'Wenen',Prague:'Praag',Warsaw:'Warschau',Lisbon:'Lissabon',Geneva:'Genève',Athens:'Athene',Budapest:'Boedapest',Bucharest:'Boekarest',Cologne:'Keulen',Venice:'Venetië',Florence:'Florence',Naples:'Napels',Nice:'Nice',Luxembourg:'Luxemburg',Edinburgh:'Edinburgh',Beijing:'Peking',Cairo:'Caïro',Moscow:'Moskou',Singapore:'Singapore',Seville:'Sevilla',Gothenburg:'Göteborg',Zurich:'Zürich',Nuremberg:'Neurenberg',Hanover:'Hannover',Dusseldorf:'Düsseldorf',Marseille:'Marseille',Lyon:'Lyon',Turin:'Turijn',Genoa:'Genua'};
export const stad=s=>{s=(s||'').split(/[(/,]/)[0].trim();return NL[s]||s};
