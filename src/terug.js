// Terugkijken: speelt af wat de app zelf heeft gezien (tot 90 minuten), en per vlucht het hele pad van adsb.lol.
import {merc} from './geo.js';
import {nu} from './data.js';
import {klem,meng} from './veer.js';
const DUUR=5400,GAT=150;
export class Archief{
  constructor(){this.m=new Map();this.begin=0}
  leg(a,oud=0){const t=Date.now()/1000-oud;let h=this.m.get(a.id);if(!h){h={a:{id:a.id,m:a.m,maat:a.maat,roep:a.roep,reg:a.reg,type:a.type,cat:a.cat},p:[]};this.m.set(a.id,h)}h.a.roep=a.roep||h.a.roep;h.a.maat=a.maat;const l=h.p.at(-1);if(l&&t-l.t<(a.alt<=0&&a.gs<3?40:6))return;h.p.push({t,x:a.x+a.vx*oud,y:a.y+a.vy*oud,alt:a.alt,gs:a.gs,trk:a.trk});if(!this.begin)this.begin=t}
  snoei(){const g=Date.now()/1000-DUUR;if(this.begin<g)this.begin=g;for(const[k,h]of this.m){let i=0;while(i<h.p.length&&h.p[i].t<g)i++;if(i)h.p.splice(0,i);if(!h.p.length)this.m.delete(k)}}
}
export class Terug{
  // extra: {a, pad:[{t,ll,alt,gs}]} voor het volledige pad van één vlucht
  constructor(archief,extra){this.s=[...archief.m.values()].map(h=>({a:{...h.a},p:h.p.slice(),i:0}));let t0=archief.begin||Date.now()/1000,t1=Date.now()/1000;
    if(extra){const P=extra.pad.map(q=>{const[x,y]=merc(...q.ll);return{t:q.t,x,y,alt:q.alt,gs:q.gs||0}});P.forEach((q,i)=>{const n=P[Math.min(P.length-1,i+1)],b=P[Math.max(0,i-1)],dx=n.x-b.x,dy=n.y-b.y;q.trk=dx||dy?(Math.atan2(dx,-dy)*180/Math.PI+360)%360:P[i-1]?.trk||0});const e=P.at(-1).t,o=this.s.find(s=>s.a.id===extra.a.id),na=o&&!extra.oud?o.p.filter(q=>q.t>e+1):[];this.s=this.s.filter(s=>s!==o);const{id,m,maat,basis,roep,reg,type,cat}=extra.a;this.s.push({a:{id,m,maat:basis||maat,roep,reg,type,cat},p:[...P,...na],i:0,vol:true});t0=P[0].t;t1=Math.max(e,na.at(-1)?.t||0)}
    this.t0=t0;this.t1=t1;this.t=t0;this.speelt=true;this.ac=new Map()}
  zet(t){this.t=klem(t,this.t0,this.t1);const n=nu(),T=this.t;this.ac.clear();for(const s of this.s){const p=s.p;if(!p.length||T<p[0].t-1||T>p.at(-1).t+1)continue;let i=s.i;if(i>=p.length||p[i].t>T)i=0;while(i<p.length-1&&p[i+1].t<=T)i++;s.i=i;const q=p[i],r=p[i+1]||q;if(r.t-q.t>GAT&&!s.vol)continue;const u=r===q?0:klem((T-q.t)/(r.t-q.t),0,1),a=s.a,d=((r.trk-q.trk+540)%360)-180;
      a.x=meng(q.x,r.x,u);a.y=meng(q.y,r.y,u);a.alt=meng(q.alt,r.alt,u);a.gs=meng(q.gs,r.gs,u);a.trk=q.trk+d*u;a.vr=r===q?0:(r.alt-q.alt)/Math.max(1,r.t-q.t)*60;a.vx=a.vy=a.cx=a.cy=a.dtrk=0;a.t0=n;a.birth=-9;a.hfr=Math.max(0,a.alt)*.3048/12000;a.spoor??=[];a.kl??=[1,1,1];a.sq='';this.ac.set(a.id,a)}return this.ac}
}
