// Windkaart uit vliegtuigmetingen. Elk toestel dat wind doorgeeft is een meetpunt; daaruit rekenen we per hoogte een veld.
import {programma} from './toestellen.js';
import {klem,meng} from './veer.js';
const OM=40075016.686,NX=46,NY=32,OUD=1500;
export class Windveld{
  constructor(){this.o=[];this.laatst=new Map();this.g=null}
  meet(a){ // bij een bocht of vlak na de start klopt de berekende wind niet
    if(a.ws==null||a.wd==null||!(a.alt>800)||a.ws>260||Math.abs(a.rol??0)>4)return;const t=Date.now()/1000,l=this.laatst.get(a.id);if(l&&t-l.t<18&&Math.abs(l.h-a.alt)<700)return;const ms=a.ws*.514444,r=a.wd*Math.PI/180,o={id:a.id,x:a.x,y:a.y,h:a.alt*.3048,u:-ms*Math.sin(r),v:-ms*Math.cos(r),T:a.oat,t};this.laatst.set(a.id,{t,h:a.alt});this.o.push(o);if(this.o.length>6000)this.o.splice(0,1500)}
  snoei(){const g=Date.now()/1000-OUD;if(this.o[0]?.t<g)this.o=this.o.filter(o=>o.t>=g);for(const[k,l]of this.laatst)if(l.t<g)this.laatst.delete(k)}
  bij(h,B,dh=2300){const t=Date.now()/1000;return this.o.filter(o=>Math.abs(o.h-h)<dh&&(!B||(o.x>B[0]&&o.x<B[2]&&o.y>B[1]&&o.y<B[3]))).map(o=>({...o,w:Math.exp(-(((o.h-h)/600)**2)/2)*Math.exp(-(t-o.t)/600)}))}
  // B: [x0,y0,x1,y1] in mercator
  reken(B,h){this.snoei();const w=B[2]-B[0],hh=B[3]-B[1],ym=(B[1]+B[3])/2,cos=1/Math.cosh(Math.PI*(1-2*ym)),km=1000/(OM*cos),s=Math.max(70*km,w/25),m=s*2.8;let L=this.bij(h,[B[0]-m,B[1]-m,B[2]+m,B[3]+m]);
    // uitschieters: een meting die sterk afwijkt van haar buren doet niet mee
    L=L.filter(a=>{let u=0,v=0,n=0,ander=0;for(const b of L){if(b.id===a.id)continue;const d=((a.x-b.x)**2+(a.y-b.y)**2)/(s*s);if(d>5||Math.abs(a.h-b.h)>1500)continue;const k=Math.exp(-d/2);u+=b.u*k;v+=b.v*k;n+=k;ander+=k}a.w*=ander<.35?.3:1;return n<.8||Math.hypot(a.u-u/n,a.v-v/n)<16});
    const U=new Float32Array(NX*NY),V=new Float32Array(NX*NY),W=new Float32Array(NX*NY),cx=w/(NX-1),cy=hh/(NY-1);for(const o of L){const i0=Math.max(0,Math.ceil((o.x-m-B[0])/cx)),i1=Math.min(NX-1,Math.floor((o.x+m-B[0])/cx)),j0=Math.max(0,Math.ceil((o.y-m-B[1])/cy)),j1=Math.min(NY-1,Math.floor((o.y+m-B[1])/cy));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=B[0]+i*cx-o.x,dy=B[1]+j*cy-o.y,k=o.w*Math.exp(-(dx*dx+dy*dy)/(2*s*s)),q=j*NX+i;U[q]+=o.u*k;V[q]+=o.v*k;W[q]+=k}}
    let top=null;for(let q=0;q<U.length;q++)if(W[q]>1e-4){U[q]/=W[q];V[q]/=W[q];const v=Math.hypot(U[q],V[q]);if(W[q]>1.3&&(!top||v>top.v))top={v,x:B[0]+(q%NX)*cx,y:B[1]+(q/NX|0)*cy}}
    this.g={B,U,V,W,cx,cy};return{n:L.length,ac:new Set(L.map(o=>o.id)).size,top}}
  monster(x,y,uit){const g=this.g;if(!g)return 0;const a=(x-g.B[0])/g.cx,b=(y-g.B[1])/g.cy;if(a<0||b<0||a>=NX-1||b>=NY-1)return 0;const i=a|0,j=b|0,f=a-i,h=b-j,q=j*NX+i,k=[(1-f)*(1-h),f*(1-h),(1-f)*h,f*h],p=[q,q+1,q+NX,q+NX+1];let u=0,v=0,w=0;for(let n=0;n<4;n++){const c=k[n]*g.W[p[n]];u+=g.U[p[n]]*c;v+=g.V[p[n]]*c;w+=c}if(w<1e-4)return 0;uit[0]=u/w;uit[1]=v/w;return w}
  // windsnelheid per hoogte rond een punt
  profiel(x,y,straal=260){const cos=1/Math.cosh(Math.PI*(1-2*y)),s=straal*1000/(OM*cos),t=Date.now()/1000,N=this.o.filter(o=>(o.x-x)**2+(o.y-y)**2<s*s*4),P=[];for(let h=500;h<=13000;h+=500){let u=0,v=0,w=0,T=0,wt=0;for(const o of N){const k=Math.exp(-((o.x-x)**2+(o.y-y)**2)/(2*s*s)*2-((o.h-h)/550)**2/2-(t-o.t)/900);u+=o.u*k;v+=o.v*k;w+=k;if(o.T!=null){T+=(o.T+(o.h-h)*.0065)*k;wt+=k}}if(w>.25){u/=w;v/=w;P.push({h,v:Math.hypot(u,v),van:(Math.atan2(-u,-v)*180/Math.PI+360)%360,T:wt>.2?T/wt:null})}}return{P,N}}
}
const VS=`#version 300 es
precision highp float;layout(location=0) in vec2 a_q;layout(location=1) in vec4 i_p;layout(location=2) in vec4 i_k;uniform mat4 uVlak,uBol;uniform vec4 uKlip;uniform float uTrans,uWereld,uCosC,uH,uDik;uniform vec2 uVp;out vec4 v_k;out float v_s;const float PI=3.14159265;
vec4 pr(vec2 m,out float zicht){float h=uH/uWereld;vec4 vl=uVlak*vec4(m,h,1.);zicht=1.;if(uTrans<=0.)return vl;float lo=m.x*2.*PI+PI,t=exp(PI-m.y*2.*PI),d=t*t+1.,sl=(t*t-1.)/d,cl=2.*t/d;vec3 A=vec3(sin(lo)*cl,sl,cos(lo)*cl);zicht=dot(A,uKlip.xyz)+uKlip.w<0.?0.:1.;vec4 bo=uBol*vec4(A*(1.+h*2.*PI*uCosC),1.);return uTrans>.999?bo:mix(vl,bo,uTrans);}
void main(){float za,zb;vec4 A=pr(i_p.xy,za),B=pr(i_p.zw,zb);if(za*zb<.5||A.w<.001||B.w<.001){gl_Position=vec4(2.,2.,2.,1.);return;}vec2 d=(B.xy/B.w-A.xy/A.w)*uVp*.5;float L=length(d);d=L>.001?d/L:vec2(1.,0.);vec4 P=a_q.x>.5?B:A;float s=a_q.y*2.-1.;P.xy+=(vec2(-d.y,d.x)*s*(uDik*.5+1.)+d*(a_q.x>.5?.4:-.4))/uVp*2.*P.w;gl_Position=P;v_s=s*(uDik*.5+1.);v_k=i_k;}`;
const FS=`#version 300 es
precision highp float;in vec4 v_k;in float v_s;uniform float uDik;out vec4 k;void main(){float a=v_k.a*clamp(uDik*.5+.5-abs(v_s),0.,1.);k=vec4(v_k.rgb*a,a);}`;
export const WINDKLEUR={donker:['#3d6f8c','#55aeca','#a9e2c0','#ffe066','#ff8a3d','#ff4d6d'],licht:['#5a86a0','#1d6f9f','#2f4a9e','#6a2f9a','#a81e7d','#c4133f']},WMAX=70; // m/s
const hx=k=>[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)/255);
const N=1300,K=11;
export class Windstroom{
  constructor(gl,veld){this.gl=gl;this.f=veld;this.pr=programma(gl,VS,FS);this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);this.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.b);for(let l=1;l<3;l++){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,(l-1)*16);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);this.d=new Float32Array(N*K*8);this.P=[];for(let i=0;i<N;i++)this.P.push({n:0,l:0,s:new Float64Array((K+1)*2),t:0,c:0,k:0});this.acc=0;this.n=0;this.sterk=0}
  geboren(p){const B=this.f.g.B,o=[0,0];for(let i=0;i<5;i++){const x=meng(B[0],B[2],Math.random()),y=meng(B[1],B[3],Math.random());if(this.f.monster(x,y,o)>.12){p.x=x;p.y=y;p.n=0;p.l=0;p.max=1.6+Math.random()*2.6;p.c=0;return true}}p.n=-1;p.l=Math.random();return false}
  stap(dt,wereld,thema){if(!this.f.g)return;const pal=this.pal?.t===thema?this.pal:this.pal={t:thema,k:WINDKLEUR[thema].map(hx)},o=[0,0],sch=1.5/wereld;this.acc+=dt;const leg=this.acc>.055;if(leg)this.acc=0;let n=0;const d=this.d;
    for(const p of this.P){if(p.x==null||p.n<0){p.l-=dt;if(p.x!=null&&p.l>0)continue;if(!this.geboren(p))continue;p.l=Math.random()*p.max*.6}
      const w=this.f.monster(p.x,p.y,o);p.l+=dt;if(!w||p.l>p.max){this.geboren(p);continue}const v=Math.hypot(o[0],o[1]);p.c+=(klem(w/.55,0,1)-p.c)*Math.min(1,dt*6);p.x+=o[0]*sch*dt;p.y-=o[1]*sch*dt;
      if(leg||!p.n){p.s.copyWithin(2,0,K*2);p.s[0]=p.x;p.s[1]=p.y;p.n=Math.min(K,p.n+1)}const q=klem(v/WMAX,0,.999)*5,i=q|0,f=q-i,a=pal.k[i],b=pal.k[i+1],R=meng(a[0],b[0],f),G=meng(a[1],b[1],f),Bl=meng(a[2],b[2],f),leven=Math.min(1,p.l*2.5,(p.max-p.l)*2.5)*p.c*this.sterk;
      let x=p.x,y=p.y;for(let j=0;j<p.n;j++){const sx=p.s[j*2],sy=p.s[j*2+1],e=n*8;d[e]=sx;d[e+1]=sy;d[e+2]=x;d[e+3]=y;d[e+4]=R;d[e+5]=G;d[e+6]=Bl;d[e+7]=leven*(1-j/K)*.95;x=sx;y=sy;n++}}this.n=n;this.vers=true}
  teken(o,h,dik){if(!this.n||this.sterk<.01)return;const gl=this.gl,{p,u}=this.pr;gl.useProgram(p);gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.b);if(this.vers){gl.bufferData(gl.ARRAY_BUFFER,this.d.subarray(0,this.n*8),gl.DYNAMIC_DRAW);this.vers=false}gl.uniformMatrix4fv(u.uVlak,false,o.vlak);gl.uniformMatrix4fv(u.uBol,false,o.bol);gl.uniform4fv(u.uKlip,o.klip);for(const k of['uTrans','uWereld','uCosC'])gl.uniform1f(u[k],o[k]);gl.uniform1f(u.uH,h/12000*o.uHoog);gl.uniform1f(u.uDik,dik);gl.uniform2f(u.uVp,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.disable(gl.DEPTH_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.n);gl.bindVertexArray(null)}
}
