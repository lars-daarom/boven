// Liquid Glass: kopieert het kaartbeeld en breekt dat door elk glasvlak, met lensrand, lichte kleurschifting en randlicht.
import {programma} from './toestellen.js';
const VS=`#version 300 es
in vec2 a;uniform highp vec4 uQ;uniform highp vec2 uRes;out highp vec2 v;void main(){v=uQ.xy+a*uQ.zw;gl_Position=vec4(v.x/uRes.x*2.-1.,1.-v.y/uRes.y*2.,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D uB;uniform vec2 uRes;uniform vec4 uA,uC;uniform vec2 uRad;uniform float uK,uVorst,uLens,uDpr,uAlfa,uSch,uDonker;uniform vec4 uTint;uniform vec3 uVinger,uRuimte;out vec4 k;
float rr(vec2 p,vec4 b,float r){vec2 h=b.zw*.5;r=min(r,min(h.x,h.y));vec2 q=abs(p-b.xy-h)-h+r;vec2 m=max(q,0.);float n=r>=min(h.x,h.y)-.5?2.:2.5;return pow(pow(m.x,n)+pow(m.y,n),1./n)+min(max(q.x,q.y),0.)-r;}
float vorm(vec2 p){float a=rr(p,uA,uRad.x);if(uC.z<1.)return a;float b=rr(p,uC,uRad.y);if(uK<.5)return min(a,b);float h=clamp(.5+.5*(b-a)/uK,0.,1.);return mix(b,a,h)-uK*h*(1.-h);}
vec3 haal(vec2 p,float l){vec2 u=clamp(p,vec2(1.),uRes-1.)*uDpr/vec2(textureSize(uB,0));vec4 q=textureLod(uB,vec2(u.x,uRes.y*uDpr/float(textureSize(uB,0).y)-u.y),l);return q.rgb+uRuimte*(1.-q.a);}
float rand(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 float d=vorm(v),aa=.75/uDpr;float bin=smoothstep(aa,-aa,d);
 float sd=vorm(v-vec2(0.,uSch*.32));float sch=(1.-smoothstep(-uSch*.5,uSch,sd))*.17*(1.-bin);
 if(bin<=0.){k=vec4(vec3(0.),sch*uAlfa);return;}
 vec2 e=vec2(.75,0.);vec2 n=vec2(vorm(v+e.xy)-vorm(v-e.xy),vorm(v+e.yx)-vorm(v-e.yx));n/=max(length(n),1e-4);
 float in_=max(-d,0.),band=min(uLens*1.15,min(uA.z,uA.w)*.42),t=clamp(1.-in_/band,0.,1.),bocht=1.-sqrt(max(0.,1.-t*t));
 vec2 weg=-n*bocht*uLens;float lod=log2(max(1.,uVorst*uDpr*.55));vec3 c=vec3(0.);float w=0.,ro=rand(floor(v*uDpr))*6.2831;
 for(int i=0;i<10;i++){float f=float(i),a=f*2.39996+ro,s=sqrt((f+.5)/10.)*uVorst;vec2 o=vec2(cos(a),sin(a))*s;float g=1.-.05*f;
  if(i<6){c.r+=haal(v+o+weg*1.10,lod).r*g;c.g+=haal(v+o+weg,lod).g*g;c.b+=haal(v+o+weg*.90,lod).b*g;}else c+=haal(v+o+weg,lod)*g;w+=g;}
 c/=w;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,uDonker>.5?1.35:1.28);c=mix(c,uTint.rgb,uTint.a);
 // randlicht: hoofdlicht linksboven, zwakker tegenlicht rechtsonder
 vec2 L=normalize(vec2(-.55,-.83));float r1=smoothstep(1.7,.2,in_)*smoothstep(0.,.35,in_),hoek=dot(n,L),gl=pow(max(hoek,0.),1.6)+.55*pow(max(-hoek,0.),2.2)+.12;
 c+=r1*gl*(uDonker>.5?.55:.80);c+=bocht*max(hoek,0.)*(uDonker>.5?.05:.10);c-=bocht*max(-hoek,0.)*.035;
 if(uVinger.z>0.)c+=uVinger.z*.22*exp(-dot(v-uVinger.xy,v-uVinger.xy)/2600.);
 c+=(rand(v)-.5)/255.;k=vec4(clamp(c,0.,1.)*bin,bin+sch)*uAlfa;}`;
export class Glas{
  constructor(gl){this.gl=gl;this.pr=programma(gl,VS,FS);this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);const l=gl.getAttribLocation(this.pr.p,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);this.tex=gl.createTexture();this.w=this.h=0}
  teken(lijst,donker,ruimte){const gl=this.gl,W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,{p,u}=this.pr;if(!lijst.length)return;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tex);
    if(W!==this.w||H!==this.h){this.w=W;this.h=H;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
    gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H);gl.generateMipmap(gl.TEXTURE_2D);
    const cw=gl.canvas.clientWidth,ch=gl.canvas.clientHeight,dpr=W/cw;gl.useProgram(p);gl.bindVertexArray(this.vao);gl.disable(gl.DEPTH_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(u.uB,0);gl.uniform2f(u.uRes,cw,ch);gl.uniform1f(u.uDpr,dpr);gl.uniform1f(u.uDonker,donker?1:0);gl.uniform3fv(u.uRuimte,ruimte);
    for(const g of lijst){if(g.alfa<.01||g.w<2||g.h<2)continue;const c=g.c,s=g.sch??22,x0=Math.min(g.x,c?c.x:1e9)-s*1.4,y0=Math.min(g.y,c?c.y:1e9)-s*1.4,x1=Math.max(g.x+g.w,c?c.x+c.w:-1e9)+s*1.4,y1=Math.max(g.y+g.h,c?c.y+c.h:-1e9)+s*1.8;
      gl.uniform4f(u.uQ,x0,y0,x1-x0,y1-y0);gl.uniform4f(u.uA,g.x,g.y,g.w,g.h);c?gl.uniform4f(u.uC,c.x,c.y,c.w,c.h):gl.uniform4f(u.uC,0,0,0,0);gl.uniform2f(u.uRad,g.r,c?c.r:0);gl.uniform1f(u.uK,g.k||0);gl.uniform1f(u.uVorst,g.vorst);gl.uniform1f(u.uLens,g.lens??20);gl.uniform1f(u.uAlfa,g.alfa??1);gl.uniform1f(u.uSch,s);gl.uniform4fv(u.uTint,g.tint);const f=g.vinger;gl.uniform3f(u.uVinger,f?f[0]:0,f?f[1]:0,f?f[2]:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    gl.bindVertexArray(null)}
}
