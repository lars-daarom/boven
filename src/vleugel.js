// Vleugel gezien vanuit de cabine. Opgebouwd uit doorsneden in meters, met de tipvorm die bij het toesteltype hoort.
// Assen: x naar buiten, y naar voren, z omhoog. De oorsprong ligt op de vleugelwortel bij de voorrand.
import {programma} from './toestellen.js';
import {trap,meng} from './veer.js';
const R=Math.PI/180;
export const TIPNAAM={blended:'Gebogen winglet',sharklet:'Sharklet',fence:'Tipschot, boven en onder',split:'Gesplitste winglet',schuin:'Schuine winglet',raked:'Naar achteren gebogen tip',krul:'Doorlopend gekromde tip',klein:'Kleine winglet',recht:'Rechte tip',geen:'Tip zonder winglet'};
// [tip, pijlstelling, wortelkoorde, tipkoorde, hoge vleugel]
const V={A318:['fence',25,6.1,1.6],A319:['fence',25,6.1,1.6],A320:['fence',25,6.1,1.6],A321:['fence',25,6.1,1.6],A19N:['sharklet',25,6.1,1.6],A20N:['sharklet',25,6.1,1.6],A21N:['sharklet',25,6.1,1.6],BCS1:['krul',25,5.6,1.5],BCS3:['krul',25,5.6,1.5],
 A332:['schuin',30,10.5,2.6],A333:['schuin',30,10.5,2.6],A338:['krul',30,10.5,2.6],A339:['krul',30,10.5,2.6],A342:['schuin',30,10.5,2.6],A343:['schuin',30,10.5,2.6],A345:['schuin',31,11.5,2.6],A346:['schuin',31,11.5,2.6],A359:['krul',32,12,2.4],A35K:['krul',32,12.6,2.4],A388:['fence',33,16.5,4],A306:['fence',28,9.4,2.7],A310:['fence',28,8.4,2.2],A3ST:['fence',28,9.4,2.7],A337:['schuin',30,10.5,2.6],A400:['recht',15,5.8,2.2,1],
 B733:['geen',25,4.9,1.6],B734:['geen',25,4.9,1.6],B735:['geen',25,4.9,1.6],B736:['geen',25,5.7,1.6],B737:['blended',25,5.7,1.6],B738:['blended',25,5.7,1.6],B739:['blended',25,5.7,1.6],B37M:['split',25,5.7,1.6],B38M:['split',25,5.7,1.6],B39M:['split',25,5.7,1.6],B3XM:['split',25,5.7,1.6],P8:['raked',25,5.7,1.6],B741:['geen',37,14,4],B742:['geen',37,14,4],B744:['schuin',37,14,4],B748:['raked',37,14,3.8],B752:['blended',25,7.3,1.7],B753:['blended',25,7.3,1.7],B762:['geen',31,8.6,2.3],B763:['blended',31,8.6,2.3],B764:['raked',31,8.6,2.3],B772:['geen',31.6,12,2.9],B77L:['raked',31.6,12,2.6],B773:['geen',31.6,12,2.9],B77W:['raked',31.6,12,2.6],B788:['raked',32,11.6,2],B789:['raked',32,11.6,2],B78X:['raked',32,11.6,2],
 E170:['klein',23,4.6,1.4],E75L:['klein',23,4.6,1.4],E75S:['klein',23,4.6,1.4],E190:['klein',24,5,1.4],E195:['klein',24,5,1.4],E290:['raked',25,5,1.2],E295:['raked',25,5,1.2],E135:['geen',20,3.6,1.1],E145:['geen',20,3.6,1.1],CRJ2:['klein',25,4.6,1.2],CRJ7:['klein',26,4.6,1.2],CRJ9:['klein',26,4.7,1.2],CRJX:['klein',26,4.7,1.2],F70:['geen',17,4.6,1.3],F100:['geen',17,4.6,1.3],B462:['recht',15,4.6,1.7,1],RJ85:['recht',15,4.6,1.7,1],RJ1H:['recht',15,4.6,1.7,1],
 AT43:['recht',2,2.6,1.5,1],AT45:['recht',2,2.6,1.5,1],AT46:['recht',2,2.6,1.5,1],AT72:['recht',2,2.6,1.5,1],AT75:['recht',2,2.6,1.5,1],AT76:['recht',2,2.6,1.5,1],DH8D:['recht',2,2.9,1.3,1],C130:['recht',0,4.9,2.5,1],C30J:['recht',0,4.9,2.5,1],C17:['schuin',25,10,2.8,1],A225:['geen',35,12.5,3.5,1],A124:['geen',35,12.5,3.5,1],
 GLF5:['schuin',27,4.6,1.4],GLF6:['schuin',33,5,1.5],GLEX:['schuin',35,4.8,1.3],GL5T:['schuin',35,4.8,1.3],CL60:['klein',25,4,1.2],CL35:['klein',27,3.6,1.1],FA7X:['schuin',30,4.4,1.2],E55P:['blended',22,2.7,1],E50P:['geen',10,2.4,.9],PC24:['klein',14,2.7,1],P28A:['recht',0,1.6,1.1],C172:['recht',0,1.6,1.1,1],C208:['recht',2,2,1.2,1],PC12:['klein',2,2.1,1],BE20:['recht',2,2.2,1]};
export function kiesVleugel(a,m,jaar){let k=V[a.type]||V[m.c];if(m.s!=='vliegtuig'||/^(F16|AS21)$/.test(m.c))return null;const half=(m.B||30)/2;k??=['recht',Math.min(25,half),half*.32,half*.11];let[tip,pijl,cr,ct,hoog]=k;
  // A320-serie: sinds 2014 meestal met sharklets geleverd
  if(/^A32[01]$/.test(a.type)&&jaar>=2014)tip='sharklet';const romp=half>27?2.95:half>21?2.5:half>15?1.9:half>11?1.45:.75;return{tip,pijl,cr,ct,hoog:!!hoog,half:half-romp,romp}}
function profiel(n=18){const o=[];for(let i=0;i<=n;i++){const u=(1-Math.cos(Math.PI*i/n))/2;o.push(u)}return o}
function bouw(v){const P=[],Id=[],U=profiel(),half=v.half,tl=Math.tan(v.pijl*R),dih=Math.tan((v.hoog?-.5:5.2)*R);
  const T={blended:[2.75,76,.5,48,.34],sharklet:[2.75,80,.42,52,.36],split:[2.7,62,.3,50,.36],schuin:[v.ct*1.05,58,.16,48,.42],raked:[v.ct*2.3,9,1,58,.16],krul:[v.ct*2,66,1,54,.2],klein:[v.ct*1.05,64,.25,46,.45],fence:[0],recht:[v.ct*.22,6,1,30,.72],geen:[v.ct*.25,4,1,35,.7]}[v.tip],st=[];
  const X=half-(['raked','krul'].includes(v.tip)?T[0]*.86:v.tip==='schuin'||v.tip==='klein'?T[0]*.5:v.tip==='fence'?.1:T[0]*.45),kx=.36*X,ck=meng(v.cr,v.ct,.52);
  for(let i=0;i<=26;i++){const s=i/26,x=X*s,c=x<kx?meng(v.cr,ck,x/kx):meng(ck,v.ct,(x-kx)/(X-kx));st.push({x,y:-x*tl,z:x*dih,c,t:meng(.13,.1,s),k:Math.atan(dih),v:s})}
  const strook=(S,dicht=true)=>{const b=P.length/9,n=U.length,m=n*2;for(const q of S){const nx=-Math.sin(q.k),nz=Math.cos(q.k);for(let kant=0;kant<2;kant++)for(let j=0;j<n;j++){const u=U[j],yt=5*q.t*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4),bol=.035*4*u*(1-u)*(q.bol??1),h=((kant?-yt*.8:yt)+bol)*q.c;P.push(q.x+nx*h,q.y-u*q.c,q.z+nz*h,0,0,0,u,q.v,kant)}}
    for(let i=0;i<S.length-1;i++)for(let kant=0;kant<2;kant++)for(let j=0;j<n-1;j++){const a=b+i*m+kant*n+j,c=a+m;kant?Id.push(a,a+1,c,a+1,c+1,c):Id.push(a,c,a+1,a+1,c,c+1)}
    const e=b+(S.length-1)*m;for(let j=0;j<n-1;j++)Id.push(e+j,e+n+j,e+j+1,e+j+1,e+n+j,e+n+j+1)};
  const punt=st.at(-1);
  // tip: een boog waarvan de hoek oploopt, met teruglopende koorde
  const tip=(L,hoek,deel,pijl,smal,van=punt,om=1)=>{const S=[],n=22;let{x,y,z}=van;for(let i=0;i<=n;i++){const s=i/n,b=Math.min(1,s/deel),g=b*b*(3-2*b),k=meng(van.k,hoek*R*om,g),ds=i?L/n:0,p=Math.tan(meng(v.pijl,pijl,Math.min(1,s*1.6))*R);x+=Math.cos(k)*ds;z+=Math.sin(k)*ds;y-=p*ds;const c=van.c*meng(1,smal,Math.pow(s,.9))*(s>.93?meng(1,.72,(s-.93)/.07):1);S.push({x,y:s>.93?y-van.c*smal*.2*(s-.93)/.07:y,z,c,t:meng(van.t,.075,s)*(i===n?.35:1),k,v:1+s,bol:1-g})}return S};
  if(v.tip==='fence'){strook(st);for(const om of[1,-1]){const L=v.ct*(om>0?.72:.5),S=[];for(let i=0;i<=8;i++){const s=i/8;S.push({x:punt.x+.02,y:punt.y-punt.c*.1-s*L*1.15,z:punt.z+om*s*L,c:punt.c*meng(.95,.34,s),t:.05*(i===8?.4:1),k:om*88*R,v:1.05+s*.9,bol:0})}strook(S)}}
  else{strook([...st,...tip(...T).slice(1)]);if(v.tip==='split'){const w={...punt,y:punt.y-punt.c*.12,c:punt.c*.82};strook(tip(1.35,52,.1,56,.3,w,-1))}}
  // vloeiende normalen
  const p=new Float32Array(P);for(let i=0;i<Id.length;i+=3){const[a,b,c]=[Id[i]*9,Id[i+1]*9,Id[i+2]*9],e=[0,1,2].map(k=>p[b+k]-p[a+k]),f=[0,1,2].map(k=>p[c+k]-p[a+k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];for(const q of[a,b,c])for(let k=0;k<3;k++)p[q+3+k]+=n[k]}
  // de normaal moet van het profiel af wijzen: boven omhoog, onder omlaag (ten opzichte van de plaatselijke kanteling)
  let som=0;for(let i=0;i<p.length;i+=9)som+=p[i+5]*(p[i+8]?-1:1);if(som<0)for(let i=0;i<p.length;i+=9)for(let k=3;k<6;k++)p[i+k]*=-1;
  const E=(v.tip==='fence'||v.tip==='raked'||v.tip==='geen'||v.tip==='recht')?[punt.x,punt.y-.05,punt.z]:[punt.x,punt.y,punt.z];return{p,i:new Uint16Array(Id),X,lamp:E}}
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 a_p;layout(location=1)in vec3 a_n;layout(location=2)in vec3 a_u;uniform vec3 uOog,uRe,uOp,uVo;uniform vec2 uF;uniform float uKant,uFlex,uX;out vec3 v_p,v_n,v_u;
void main(){vec3 p=a_p;float s=clamp(p.x/uX,0.,1.4);p.z+=uFlex*s*s;p.x*=uKant;vec3 n=a_n;n.x*=uKant;vec3 d=p-uOog;v_p=d;v_n=n;v_u=a_u;float z=dot(d,uVo);gl_Position=vec4(dot(d,uRe)*uF.x,dot(d,uOp)*uF.y,(z*(200.+.1)-2.*200.*.1)/(200.-.1),z);}`;
const FS=`#version 300 es
precision highp float;in vec3 v_p,v_n,v_u;uniform vec3 uZon,uZonK,uHemel,uAarde,uLamp,uLampK;uniform float uFlits,uDag;out vec4 k;
float lijn(float x,float b){float w=fwidth(x);return 1.-smoothstep(b,b+w*1.4,abs(x));}
void main(){vec3 n=normalize(v_n),o=normalize(-v_p);if(dot(n,o)<0.)n=-n;float u=v_u.x,v=v_u.y;bool boven=v_u.z<.5;vec3 al=vec3(.80,.82,.835);float gl=.22;
 if(v<=1.){if(boven){float sl=smoothstep(.115,.105,u);al=mix(al,vec3(.88,.9,.92),sl);gl=mix(gl,.75,sl);
   float na=lijn(u-.11,.0012)*step(.05,v);na=max(na,lijn(u-.70,.0014)*step(.03,v)*step(v,.93));for(int i=1;i<5;i++)na=max(na,lijn(v-float(i)*.19,.0004)*step(u,.11));
   float sp=step(.52,u)*step(u,.70)*step(.12,v)*step(v,.70);na=max(na,lijn(u-.52,.0014)*step(.12,v)*step(v,.70));for(int i=0;i<6;i++)na=max(na,sp*lijn(v-.12-float(i)*.116,.0005));
   na=max(na,step(.70,u)*max(lijn(v-.38,.0006),max(lijn(v-.72,.0006),lijn(v-.93,.0006))));al*=1.-.42*na;
   al=mix(al,al*vec3(.90,.91,.925),step(.11,u)*step(u,.52)*step(.02,v)*.9);}
  else{al*=.93;float na=max(lijn(u-.14,.0014),lijn(u-.72,.0014));for(int i=1;i<9;i++)na=max(na,lijn(v-float(i)*.11,.0005)*.6);al*=1.-.35*na;}}
 else{al=vec3(.93,.94,.95);gl=.5;float r=smoothstep(.07,.06,u);al=mix(al,vec3(.82,.845,.87),r);al*=1.-.35*lijn(v-1.02,.0014);}
 float L=max(dot(n,uZon),0.),am=.5+.5*n.z;vec3 h=normalize(uZon+o);float sp=pow(max(dot(n,h),0.),mix(28.,120.,gl))*gl,fr=pow(1.-max(dot(n,o),0.),4.);
 vec3 c=al*(mix(uAarde,uHemel,am)+uZonK*L)+uZonK*sp*.9+uHemel*fr*(.12+gl*.35);
 vec3 dl=uLamp-v_p;float q=dot(dl,dl);c+=al*uLampK*(.25+.75*max(dot(n,normalize(dl)),0.))*.9/(1.+q*2.2);c+=al*uFlits*vec3(.9,.95,1.)*.7/(1.+q*.5);
 k=vec4(pow(clamp(c,0.,1.),vec3(.96)),1.);}`;
export class Vleugel{
  constructor(){const c=this.c=document.createElement('canvas');const gl=this.gl=c.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});this.pr=programma(gl,VS,FS);this.vao=gl.createVertexArray();this.vb=gl.createBuffer();this.ib=gl.createBuffer()}
  zet(v){this.v=v;const g=this.g=bouw(v),gl=this.gl;gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,g.p,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.i,gl.STATIC_DRAW);for(let l=0;l<3;l++){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,l*12)}
    // stoel achter de vleugel; bij een hoge vleugel kijk je eronderdoor
    const e=v.hoog?1.5:1.75;this.oog=[-.42,-(v.cr*(v.hoog?.55:1.02)+v.half*.05),v.hoog?-1.15:Math.max(1.25,e*(v.romp/1.9))]}
  // gier: kijkrichting vanaf de neus, op zodat de tip in het raam valt
  richting(){const v=this.v,g=this.g,o=this.oog,t=[g.lamp[0]-o[0],g.lamp[1]-v.ct*.5-o[1]];return Math.atan2(t[0],t[1])/R}
  teken(w,h,f,as,kant,L){const gl=this.gl,c=this.c,{p,u}=this.pr;if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(p);gl.bindVertexArray(this.vao);const o=[this.oog[0]*kant,this.oog[1],this.oog[2]];
    gl.uniform3fv(u.uOog,o);gl.uniform3fv(u.uRe,as.r);gl.uniform3fv(u.uOp,as.u);gl.uniform3fv(u.uVo,as.v);gl.uniform2f(u.uF,2*f/L.cw,2*f/L.ch);gl.uniform1f(u.uKant,kant);gl.uniform1f(u.uFlex,L.flex);gl.uniform1f(u.uX,this.g.X);gl.uniform3fv(u.uZon,L.zon);gl.uniform3fv(u.uZonK,L.zonK);gl.uniform3fv(u.uHemel,L.hemel);gl.uniform3fv(u.uAarde,L.aarde);const q=this.g.lamp,l=[q[0]*kant-o[0],q[1]-o[1],q[2]+L.flex-o[2]];gl.uniform3fv(u.uLamp,l);gl.uniform3fv(u.uLampK,L.lamp);gl.uniform1f(u.uFlits,L.flits);gl.drawElements(gl.TRIANGLES,this.g.i.length,gl.UNSIGNED_SHORT,0);
    const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=d(l,as.v);return z>0?[L.cw/2+d(l,as.r)/z*f,L.ch/2-d(l,as.u)/z*f,z]:null}
}
