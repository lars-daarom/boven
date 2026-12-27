// Herkent bijzonderheden in het live verkeer uit het spoor dat de app zelf heeft gezien.
import {afstand,lonlat} from './geo.js';
export const ZELDZAAM=new Set('A388 A124 A225 BLCF A3ST A337 A342 A345 A346 B742 B748 B741 B703 B762 B717 MD11 DC10 DC3 DC3T DC6 L101 CONI C5M C17 A400 K35R E3TF E3CF B52 B1 U2 SGUP AN12 AN22 IL76 IL62 IL96 T154 V22 F35 EUFI SPIT LANC B17 HURI P51 ANTO'.split(' '));
const dk=(a,b)=>((b-a)%360+540)%360-180;
// p: [{t,x,y,alt,gs,trk}], a: het toestel nu, groot: verkeersvliegtuig, haven(ll): dichtstbijzijnde luchthaven als {id,d,hoogte}
export function kijk(a,p,{groot,haven,t}){const uit=[],n=p.length,l=p[n-1];
  if((/^7[567]00$/.test(a.sq)||a.nood)&&a.alt>0){a.noodT??=t;if(t-a.noodT>9)uit.push({k:'nood',w:/^7[567]00$/.test(a.sq)?a.sq:'7700'})}else a.noodT=null;
  if(ZELDZAAM.has(a.type)&&a.alt>0)uit.push({k:'zeldzaam',w:a.type});
  if(n<8||a.mlat)return uit;
  if(groot&&a.alt>10000&&a.vr<-6000){let k=0;for(let i=n-1;i>=0&&t-p[i].t<40;i--)if(i&&p[i].t>p[i-1].t&&(p[i].alt-p[i-1].alt)/(p[i].t-p[i-1].t)*60<-5000)k++;if(k>=3)uit.push({k:'daling'})}
  // doorstart: laag bij een luchthaven, niet geland, en daarna duidelijk weer omhoog
  if(groot&&a.alt>0){let i0=n-1;while(i0>0&&t-p[i0-1].t<420)i0--;let m=i0;for(let i=i0;i<n;i++)if(p[i].alt<p[m].alt)m=i;if(p[m].alt>0&&m>i0+2&&m<n-2){let voor=0;for(let i=i0;i<m;i++)voor=Math.max(voor,p[i].alt);if(voor-p[m].alt>900&&l.alt-p[m].alt>900&&p[m].gs>90){const h=haven(lonlat(p[m].x,p[m].y));if(h&&h.d<9&&p[m].alt-h.hoogte<1900)uit.push({k:'doorstart',haven:h.id})}}}
  // rondjes: steeds dezelfde kant op draaien, bij elkaar bijna twee keer rond, binnen een klein gebied
  if(a.alt>1200){let s=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,gat=false;for(let i=n-1;i>0&&t-p[i].t<840;i--){if(p[i].t-p[i-1].t>45){gat=true;break}s+=dk(p[i-1].trk,p[i].trk);x0=Math.min(x0,p[i].x);x1=Math.max(x1,p[i].x);y0=Math.min(y0,p[i].y);y1=Math.max(y1,p[i].y);if(Math.abs(s)>620){const D=afstand(lonlat(x0,y0),lonlat(x1,y1));if(D<(groot?75:40)&&l.gs>40)uit.push({k:groot&&a.alt<26000&&a.alt>3000?'wacht':'rondjes'});break}}}
  return uit}
