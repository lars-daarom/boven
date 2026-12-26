// Baanverlichting. Posities komen uit OurAirports; het lichtpatroon volgt de internationale opzet (ICAO bijlage 14).
// De baan in gebruik volgt uit het verkeer, en anders uit de wind. De PAPI rekent met de daalhoek van het naderende toestel.
import {programma} from './toestellen.js';
import {merc,afstand,koers} from './geo.js';
import {klem,trap,meng} from './veer.js';
const R=Math.PI/180,OM=40075016.686,WIT=[1,.95,.84],GEEL=[1,.72,.2],ROOD=[1,.16,.1],GROEN=[.16,1,.5],FLITS=[.86,.93,1];
const STEIL={EGLC:5.5};
let data=null,laden=null;
export const laadBanen=()=>laden??=fetch('data/banen.json').then(r=>r.json()).then(d=>data=d).catch(()=>{laden=null});
export const banenVan=icao=>data?.[icao];
export const bekend=()=>!!data;
// plaatselijk vlak in meters rond de luchthaven
const vlak=h=>{const kx=111320*Math.cos(h[4]*R),ky=110574;return{m:(la,lo)=>[(lo-h[5])*kx,(la-h[4])*ky],ll:(x,y)=>[h[5]+x/kx,h[4]+y/ky]}};
// eindpunten van een baan als landingsrichtingen: drempel, richting, lengte
export function einden(h){if(h.einden)return h.einden;const V=vlak(h),L=[];for(const b of banenVan(h[1])||[]){const A=V.m(b[1],b[2]),B=V.m(b[4],b[5]),n=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/n,(B[1]-A[1])/n];if(n<500||n>6500)continue;const a={naam:b[0],p:A,u,n,br:b[6],dis:b[7],hg:b[9]*.3048,baan:b},c={naam:b[3],p:B,u:[-u[0],-u[1]],n,br:b[6],dis:b[8],hg:b[9]*.3048,baan:b};a.anders=c;c.anders=a;for(const e of[a,c]){e.k=(Math.atan2(e.u[0],e.u[1])/R+360)%360;e.t=0;L.push(e)}}return h.einden=L}
// luchtdruk uit de instellingen van laagvliegende toestellen; hoogtemeters staan anders op standaarddruk
export function qnhBij(lucht,ll){const L=[],[X,Y]=merc(...ll);for(const a of lucht.ac.values())if(a.qnh>940&&a.qnh<1060&&Math.abs(a.qnh-1013.25)>.6&&a.alt>0&&a.alt<9000&&Math.abs(a.x-X)<.007&&Math.abs(a.y-Y)<.007)L.push(a.qnh);L.sort((x,y)=>x-y);return L.length?L[L.length>>1]:null}
export const drukHoogte=q=>q?(q-1013.25)*27.3*.3048:0; // meter
// wie gebruikt welke baan
export function verkeer(h,lucht,q){const V=vlak(h),E=einden(h),nu=Date.now()/1000,cor=drukHoogte(q),[X,Y]=merc(h[5],h[4]);for(const e of E)e.nader=null;for(const a of lucht.ac.values()){if(a.type==='GND'||Math.abs(a.x-X)>.0016||Math.abs(a.y-Y)>.0016||a.alt>6000)continue;const[lo,la]=lucht.ll(a),p=V.m(la,lo);if(Math.hypot(...p)>22e3)continue;let best=null;for(const e of E){const dk=Math.abs(((a.trk-e.k)%360+540)%360-180);if(dk>14)continue;const x=p[0]-e.p[0],y=p[1]-e.p[1],langs=x*e.u[0]+y*e.u[1],dwars=x*e.u[1]-y*e.u[0],ruim=langs<0?70+Math.abs(langs)*.035:70;if(Math.abs(dwars)>ruim||langs>e.n+2500)continue;const w=Math.abs(dwars)+dk*8;if(!best||w<best.w)best={e,w,langs}}
    if(!best)continue;const e=best.e,hm=lucht.hoogte(a)*.3048;if(best.langs<e.dis+250&&a.alt>0&&a.vr<400){const d=e.dis+300-best.langs;e.t=nu;if(d>60&&(!e.nader||d<e.nader.d))e.nader={id:a.id,d,hoek:Math.atan2(Math.max(0,hm+cor-e.hg),d)/R}}else if(a.gs>55)e.t=nu}
  // na twintig minuten zonder verkeer telt een baan niet meer als in gebruik
  let L=E.filter(e=>nu-e.t<1200&&e.t>=e.anders.t);const los=!L.length;if(los&&E.length){const w=h.windVan;let b=null;for(const e of E){const s=e.n/900+(w!=null?Math.cos((w-e.k)*R)*4:0);if(!b||s>b.s)b={s,e}}L=[b.e]}return{L,los}}
export const papi=(e,icao)=>{const g=STEIL[icao]||3,s=g/3,h=e.nader?.hoek;return h==null?[1,1,0,0]:[2.5,2.833,3.167,3.5].map(x=>h>x*s?1:0)};
// alle lampen van een luchthaven: x,y in meters, kleur, maat, fase (<0 = vast), detail (zoom waarop ze meedoen), sterkte
export function lampen(h,actief,groot,kaart){const L=[],zet=(e,langs,dwars,k,s=1,fase=-1,det=0,st=1,soort='')=>L.push({x:e.p[0]+e.u[0]*langs+e.u[1]*dwars,y:e.p[1]+e.u[1]*langs-e.u[0]*dwars,k,s,fase,det,st,hg:e.hg,soort});const gehad=new Set();
  for(const e0 of einden(h)){const e=actief.includes(e0)?e0:actief.includes(e0.anders)?e0.anders:e0;if(gehad.has(e.baan))continue;gehad.add(e.baan);const aan=actief.includes(e),q=aan?1:.42,b=e.br/2+1.5,n=e.n,lang=n>1750&&groot,geel=Math.min(600,n/3);
    const st=Math.round(n/60),stap=n/st;for(let i=0;i<=st;i++){const d=i*stap;if(i===0||i===st)continue;const k=d<e.dis-5?ROOD:d>n-geel?GEEL:WIT;zet(e,d,-b,k,1,-1,0,q);zet(e,d,b,k,1,-1,0,q)}
    const rij=(langs,k,v,w,s)=>{const m=Math.max(4,Math.round(w/v));for(let i=0;i<=m;i++)zet(e,langs,-w/2+w*i/m,k,s,-1,i%3?13.6:0,q)};rij(e.dis,GROEN,3.6,e.br+3,.95);rij(n+1,ROOD,6,e.br,.95);
    if(aan&&groot)for(const z of[-1,1])for(let i=0;i<4;i++)zet(e,e.dis,z*(b+2+i*2.6),GROEN,.9,-1,14,1);
    if(lang)for(let d=30;d<n;d+=30){const over=n-d,k=over<=300?ROOD:over<=900&&Math.round(d/30)%2?ROOD:WIT;zet(e,d,0,k,.62,-1,13.7,q*.9)}
    if(!aan)continue;
    if(lang)for(let d=60;d<=900;d+=60)for(const z of[-1,1])for(let i=0;i<3;i++)zet(e,e.dis+d,z*(9+i*1.5),WIT,.42,-1,15,.85);
    // naderingslichten: 900 meter met lopende flits, of 420 meter bij een kortere baan
    const D=e.dis;if(lang){for(let i=1;i<=30;i++){const d=D-i*30;for(let j=-2;j<=2;j++)zet(e,d,j,WIT,j?.45:.62,-1,j?15.5:i%2?13.6:0,1);if(i<=9)for(const z of[-1,1])for(let j=0;j<3;j++)zet(e,d,z*(9+j*1.5),ROOD,j===1?.6:.45,-1,j===1?14:15.5,1);if(i>10)zet(e,d,0,FLITS,1.7,(30-i)/20,0,1,'flits')}for(const[d,w]of[[150,15],[300,15]])for(let j=-w;j<=w;j+=2.5)zet(e,D-d,j,WIT,.6,-1,Math.abs(j%5)>1?14.8:13.4,1)}
    else{for(let i=1;i<=7;i++)zet(e,D-i*60,0,WIT,.95,-1,0,1);for(let j=-12;j<=12;j+=4)zet(e,D-300,j,WIT,.8,-1,Math.abs(j)%8?14:12.8,1)}
    const pa=papi(e,h[1]);e.papi=pa;for(let i=0;i<4;i++)zet(e,D+300,-(b+13.5+(3-i)*(kaart?15:9)),pa[i]?[1,1,.98]:[1,.08,.05],1.25,-1,13.9,1,'papi')}
  return L}

const VS=`#version 300 es
precision highp float;layout(location=0) in vec2 a_q;layout(location=1) in vec4 i_p;layout(location=2) in vec4 i_k;uniform mat4 uM;uniform vec4 uO;uniform vec2 uVp;uniform float uZ,uD,uT,uStil,uNacht;out vec2 v_q;out vec4 v_k;out float v_r;
void main(){vec4 P=uO+uM*vec4(i_p.xy,0.,0.);float det=i_k.w,licht=det>0.?smoothstep(det-.25,det+.35,uZ):1.;float st=abs(i_p.w),s=i_p.z;
 if(i_p.w<0.){float f=fract(uT*.9)-(st-1.)*.42;float p=smoothstep(-.012,.0,f)*exp(-max(f,0.)*17.);p=mix(p,.35,uStil);licht*=p;s*=.75+.5*p;st=1.;}
 float r=mix(.95,2.35,clamp((uZ-12.)/3.5,0.,1.))*s*uD*mix(.86,1.,uNacht);v_r=r;float R=r*mix(3.,4.4,uNacht)+1.5*uD;v_q=a_q*R;v_k=vec4(i_k.rgb,licht*st);if(P.w<=0.||licht*st<.01){gl_Position=vec4(2.,2.,2.,1.);return;}P.xy+=a_q*R/uVp*2.*P.w;gl_Position=P;}`;
const FS=`#version 300 es
precision highp float;in vec2 v_q;in vec4 v_k;in float v_r;uniform float uSterk,uNacht,uDonker;out vec4 k;void main(){float d=length(v_q),R=v_r*mix(3.,4.4,uNacht)+1.5;float kern=1.-smoothstep(v_r*.62,v_r*1.05,d),g=max(0.,1.-d/R);float gloed=g*g*g*mix(.24,.36,uNacht);float a=v_k.a*uSterk;vec3 c=mix(v_k.rgb,vec3(1.),kern*.38);float rand=(1.-smoothstep(v_r*.9,v_r*1.7,d))*(1.-uDonker)*.5;k=vec4(c*kern+v_k.rgb*gloed*(1.-kern),max(max(kern,rand),gloed*mix(.75,.35,uDonker)))*a;}`;
export class Baanlicht{
  constructor(gl){this.gl=gl;this.pr=programma(gl,VS,FS);this.q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);this.V=new Map()}
  zet(h,L){const gl=this.gl;let v=this.V.get(h[1]);if(!v){v={vao:gl.createVertexArray(),b:gl.createBuffer(),o:merc(h[5],h[4]),t:0};gl.bindVertexArray(v.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.q);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,v.b);for(let l=1;l<3;l++){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,(l-1)*16);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);this.V.set(h[1],v)}
    const s=1/(OM*Math.cos(h[4]*R)),d=new Float32Array(L.length*8);L.forEach((l,i)=>d.set([l.x*s,-l.y*s,l.s,l.fase>=0?-(1+l.fase):l.st,...l.k,l.det],i*8));gl.bindBuffer(gl.ARRAY_BUFFER,v.b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);v.n=L.length}
  weg(k){const v=this.V.get(k);if(v){this.gl.deleteBuffer(v.b);this.gl.deleteVertexArray(v.vao);this.V.delete(k)}}
  teken(o,z,dpr,sterk,nacht,donker,stil){if(!this.V.size||sterk<.01)return;const gl=this.gl,{p,u}=this.pr,m=o.vlak;gl.useProgram(p);gl.disable(gl.DEPTH_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniformMatrix4fv(u.uM,false,m);gl.uniform2f(u.uVp,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.uniform1f(u.uZ,z);gl.uniform1f(u.uD,dpr);gl.uniform1f(u.uT,o.uTd);gl.uniform1f(u.uStil,stil?1:0);gl.uniform1f(u.uSterk,sterk);gl.uniform1f(u.uNacht,nacht);gl.uniform1f(u.uDonker,donker?1:0);
    for(const v of this.V.values()){const[x,y]=v.o;gl.uniform4f(u.uO,...[0,1,2,3].map(i=>m[i]*x+m[i+4]*y+m[i+12]));gl.bindVertexArray(v.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,v.n)}gl.bindVertexArray(null)}
}
