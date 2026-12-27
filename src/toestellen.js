// Modellen en instanced tekenen. Alle beweging (vliegen, bijsturen, wieken) gebeurt op de videokaart.
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 a_p;layout(location=1) in float a_c;layout(location=2) in float a_s;layout(location=3) in vec3 a_v;
layout(location=4) in vec4 i_a;layout(location=5) in vec4 i_b;layout(location=6) in vec4 i_c;layout(location=7) in vec4 i_d;
uniform mat4 uVlak,uBol;uniform vec4 uKlip;uniform float uTrans,uT,uTd,uWereld,uCosC,uPx,uKies,uSchaduw,uAlles,uHoog;
out vec3 v_k;out float v_a;
const float PI=3.14159265;
vec3 wiek(vec3 p){if(a_s==0.)return p;bool l=a_s>120.;float a=6.2831853*fract(uTd*(l?2.6:a_s*.05)),c=cos(a),s=sin(a);p-=a_v/20000.;if(l)p.xy=mat2(c,s,-s,c)*p.xy;else p.xz=mat2(c,s,-s,c)*p.xz;return p+a_v/20000.;}
void main(){
 float age=min(uT-i_b.z,90.);vec2 m=i_a.xy+i_a.zw*age+i_b.xy*exp(-max(age,0.)*1.1);
 float trk=i_b.w+i_c.x*exp(-max(age,0.)*1.3);
 float g=clamp((uT-i_c.w)/.55,0.,1.);float pop=1.+2.2*pow(g-1.,3.)+1.2*pow(g-1.,2.);
 bool kies=i_d.w>1.5;float px=uPx*i_c.y*pop*uAlles*(kies?uKies:1.);float S=px/uWereld;
 float E=(i_c.z*uHoog+px*.28)/uWereld*uAlles;
 vec3 p=wiek(a_p/20000.);vec2 sun=vec2(0.);if(uSchaduw>.5){p.y=0.;sun=vec2(.2,.24)*E;E=0.;}
 float s=sin(trk),c=cos(trk);vec2 f=vec2(s,-c),r=vec2(c,s);vec2 o=(p.z*f-p.x*r)*S+sun;float h=E+p.y*S;
 vec4 vl=uVlak*vec4(m+o,h,1.);
 if(uTrans>0.){
  float lo=m.x*2.*PI+PI,t=exp(PI-m.y*2.*PI),d=t*t+1.,sl=(t*t-1.)/d,cl=2.*t/d;vec3 A=vec3(sin(lo)*cl,sl,cos(lo)*cl);
  vec3 oost=normalize(vec3(A.z,0.,-A.x)),noord=cross(A,oost);float q=2.*PI*uCosC;
  vec4 bo=uBol*vec4(A*(1.+h*q)+(oost*o.x-noord*o.y)*q,1.);gl_Position=uTrans>.999?bo:mix(vl,bo,uTrans);
  if(dot(A,uKlip.xyz)+uKlip.w<0.)gl_Position=vec4(2.,2.,2.,0.);
 }else gl_Position=vl;
 float grijs=a_c;v_k=i_d.rgb*mix(1.,grijs,.92);v_a=1.;
}`;
const FS=`#version 300 es
precision highp float;in vec3 v_k;in float v_a;uniform float uSchaduw,uSA;out vec4 k;void main(){k=uSchaduw>.5?vec4(vec3(0.03,.10,.15)*uSA,uSA):vec4(v_k,1.);}`;
export function programma(gl,v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u}}
export function vorm(gl,bin){const d=new DataView(bin),nv=d.getUint32(0,true),ni=d.getUint32(4,true),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bin,8,nv),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(bin,8+nv,ni),gl.STATIC_DRAW);return{vb,ib}}
export function vormAttr(gl,v){gl.bindBuffer(gl.ARRAY_BUFFER,v.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,v.ib);const S=16;[[0,3,gl.SHORT,false,0],[1,1,gl.UNSIGNED_BYTE,true,6],[2,1,gl.BYTE,false,7],[3,3,gl.SHORT,false,8]].forEach(([l,n,t,q,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,q,S,o)})}
const F=16;
export class Vloot{
  constructor(gl,bin,meta){this.gl=gl;this.meta=meta;this.pr=programma(gl,VS,FS);this.vorm=vorm(gl,bin);this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);vormAttr(gl,this.vorm);this.inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.inst);for(let l=4;l<8;l++){gl.enableVertexAttribArray(l);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);this.groep=[];this.data=new Float32Array(F*256);this.n=0}
  vul(lijst){ // sorteer per model en schrijf in één keer weg
    const M=this.meta.length,tel=new Uint32Array(M+1);for(const a of lijst)tel[a.m+1]++;for(let i=0;i<M;i++)tel[i+1]+=tel[i];this.groep=[];for(let i=0;i<M;i++)if(tel[i+1]>tel[i])this.groep.push([i,tel[i],tel[i+1]-tel[i]]);
    if(this.data.length<lijst.length*F)this.data=new Float32Array(Math.ceil(lijst.length*1.4)*F);const d=this.data,w=tel.slice();
    for(const a of lijst){let o=w[a.m]++*F;d[o++]=a.x;d[o++]=a.y;d[o++]=a.vx;d[o++]=a.vy;d[o++]=a.cx;d[o++]=a.cy;d[o++]=a.t0;d[o++]=a.trk*Math.PI/180;d[o++]=a.dtrk*Math.PI/180;d[o++]=a.maat;d[o++]=a.hfr;d[o++]=a.birth;d[o++]=a.kl[0];d[o++]=a.kl[1];d[o++]=a.kl[2];d[o]=a.kies?2:1}
    this.n=lijst.length;this.vers=true}
  teken(o){const gl=this.gl,{p,u}=this.pr;if(!this.n)return;gl.useProgram(p);gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.inst);if(this.vers){gl.bufferData(gl.ARRAY_BUFFER,this.data.subarray(0,this.n*F),gl.DYNAMIC_DRAW);this.vers=false}
    gl.uniformMatrix4fv(u.uVlak,false,o.vlak);gl.uniformMatrix4fv(u.uBol,false,o.bol);gl.uniform4fv(u.uKlip,o.klip);for(const k of['uTrans','uT','uTd','uWereld','uCosC','uPx','uKies','uAlles','uSA','uHoog'])gl.uniform1f(u[k],o[k]);
    gl.disable(gl.CULL_FACE);gl.clearDepth(1);gl.depthMask(true);gl.stencilMask(255);gl.clearStencil(0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
    // schaduw: stencil voorkomt donkere vlekken waar schaduwen elkaar raken
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.NOTEQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(u.uSchaduw,1);this.ronde('z');
    gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.uniform1f(u.uSchaduw,0);this.ronde('i');gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null)}
  ronde(deel){const gl=this.gl;for(const[m,b,n]of this.groep){for(let l=0;l<4;l++)gl.vertexAttribPointer(4+l,4,gl.FLOAT,false,F*4,b*F*4+l*16);const[o,k]=this.meta[m][deel];gl.drawElementsInstanced(gl.TRIANGLES,k,gl.UNSIGNED_INT,o,n)}}
}
// Gevlogen pad op echte hoogte: een lijn in de lucht met een doorschijnende wand naar de grond
const VP=`#version 300 es
precision highp float;layout(location=0) in vec2 a_q;layout(location=1) in vec3 i_a;layout(location=2) in vec3 i_b;layout(location=3) in vec3 i_l;
uniform mat4 uVlak,uBol;uniform vec4 uKlip;uniform float uTrans,uWereld,uCosC,uHoog,uDik,uWand,uLift;uniform vec2 uVp;out float v_l,v_h,v_s;flat out float v_d;const float PI=3.14159265;
vec4 pr(vec3 m,out float zicht){float h=(max(m.z,0.)*uHoog+(m.z<0.?0.:uLift))/uWereld;vec4 vl=uVlak*vec4(m.xy,h,1.);zicht=1.;if(uTrans<=0.)return vl;float lo=m.x*2.*PI+PI,t=exp(PI-m.y*2.*PI),d=t*t+1.,sl=(t*t-1.)/d,cl=2.*t/d;vec3 A=vec3(sin(lo)*cl,sl,cos(lo)*cl);zicht=dot(A,uKlip.xyz)+uKlip.w<0.?0.:1.;vec4 bo=uBol*vec4(A*(1.+h*2.*PI*uCosC),1.);return uTrans>.999?bo:mix(vl,bo,uTrans);}
void main(){float za,zb;vec3 a=i_a,b=i_b;if(uWand>.5){vec3 m=a_q.x>.5?b:a;if(a_q.y<.5)m.z=-1.;float z;gl_Position=pr(m,z);v_h=a_q.y;pr(a,za);pr(b,zb);if(za*zb<.5)gl_Position=vec4(2.,2.,2.,1.);v_l=0.;v_s=0.;v_d=i_l.z;if(i_l.z>.5)gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 A=pr(a,za),B=pr(b,zb);if(za*zb<.5||(A.w<.001&&B.w<.001)){gl_Position=vec4(2.,2.,2.,1.);return;}float e=.001;if(A.w<e)A=mix(A,B,(e-A.w)/(B.w-A.w));if(B.w<e)B=mix(B,A,(e-B.w)/(A.w-B.w));
 vec2 pa=A.xy/A.w*uVp*.5,pb=B.xy/B.w*uVp*.5,d=pb-pa;float L=length(d);d=L>.001?d/L:vec2(1.,0.);vec2 n=vec2(-d.y,d.x);vec4 P=a_q.x>.5?B:A;float s=a_q.y*2.-1.;vec2 o=n*s*(uDik*.5+1.)+d*(a_q.x>.5?1.:-1.)*(i_l.z>.5?0.:uDik*.3);P.xy+=o/uVp*2.*P.w;gl_Position=P;v_s=s*(uDik*.5+1.);v_l=mix(i_l.x,i_l.y,a_q.x);v_h=1.;v_d=i_l.z;}`;
const FP=`#version 300 es
precision highp float;in float v_l,v_h,v_s;flat in float v_d;uniform vec3 uK;uniform float uWereld,uDik,uWand,uSterk;out vec4 k;void main(){float a;if(uWand>.5)a=mix(.05,.30,v_h);else{a=clamp(uDik*.5+.5-abs(v_s),0.,1.);if(v_d>.5){float q=fract(v_l*uWereld/11.);a*=smoothstep(.0,.08,q)*(1.-smoothstep(.42,.5,q))*.8;}}a*=uSterk;k=vec4(uK*a,a);}`;
export class Pad{
  constructor(gl){this.gl=gl;this.pr=programma(gl,VP,FP);this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);this.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.b);for(let l=1;l<4;l++){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,(l-1)*12);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);this.n=0}
  // punten [x,y,h]; het laatste stuk loopt mee met het toestel
  zet(P,rest){const S=[];let l=0;const voeg=(L,d)=>{for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],m=Math.hypot(b[0]-a[0],b[1]-a[1]);S.push(...a,...b,l,l+=m,d)}};if(rest?.length>1)voeg(rest,1);l=0;if(P?.length)voeg([...P,P.at(-1)],0);this.d=new Float32Array(S);this.n=S.length/9;this.vers=true;this.eind=P?.length?this.n-1:-1;this.rest=rest?.length>1}
  teken(o,kop){const gl=this.gl,{p,u}=this.pr;if(!this.n)return;if(kop&&this.eind>=0){this.d.set(kop,this.eind*9+3);if(this.rest)this.d.set(kop,0);this.vers=true}gl.useProgram(p);gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.b);if(this.vers){gl.bufferData(gl.ARRAY_BUFFER,this.d,gl.DYNAMIC_DRAW);this.vers=false}
    gl.uniformMatrix4fv(u.uVlak,false,o.vlak);gl.uniformMatrix4fv(u.uBol,false,o.bol);gl.uniform4fv(u.uKlip,o.klip);for(const k of['uTrans','uWereld','uCosC','uHoog'])gl.uniform1f(u[k],o[k]);gl.uniform2f(u.uVp,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.uniform1f(u.uDik,o.dik);gl.uniform1f(u.uLift,o.lift);gl.uniform3fv(u.uK,o.kleur);gl.disable(gl.DEPTH_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    for(const w of[1,0]){gl.uniform1f(u.uWand,w);gl.uniform1f(u.uSterk,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.n)}gl.bindVertexArray(null)}
}
// Los atelier voor miniaturen en het grote model in het paneel
const VS2=`#version 300 es
precision highp float;layout(location=0) in vec3 a_p;layout(location=1) in float a_c;layout(location=2) in float a_s;layout(location=3) in vec3 a_v;uniform mat3 uR;uniform vec3 uM;uniform vec2 uS;uniform float uTd,uSch;uniform vec3 uK;out vec3 v;
void main(){vec3 p=a_p/20000.;if(a_s!=0.){bool l=a_s>120.;float a=6.2831853*fract(uTd*(l?2.6:a_s*.05)),c=cos(a),s=sin(a);vec3 o=a_v/20000.;p-=o;if(l)p.xy=mat2(c,s,-s,c)*p.xy;else p.xz=mat2(c,s,-s,c)*p.xz;p+=o;}
if(uSch>.5)p=vec3(p.x*.92,-.34,p.z*.92);vec3 q=uR*(p-uM);gl_Position=vec4(q.xy*uS,-q.z*.3,1.);v=uK*mix(1.,a_c,.92);}`;
const FS2=`#version 300 es
precision highp float;in vec3 v;uniform float uSch;out vec4 k;void main(){k=uSch>.5?vec4(vec3(.02,.09,.14)*uSch*.1,uSch*.1):vec4(v,1.);}`;
export class Atelier{
  constructor(bin,meta){this.c=document.createElement('canvas');const gl=this.gl=this.c.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,stencil:true,preserveDrawingBuffer:true});this.meta=meta;this.pr=programma(gl,VS2,FS2);this.vorm=vorm(gl,bin);this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);vormAttr(gl,this.vorm)}
  teken(doel,m,{gier=-.62,kantel=.62,rol=0,kleur=[1,1,1],t=0,vul=.92,schaduw=0,schaal=1,R=null,maat=0}={}){
    const gl=this.gl,w=doel.width,h=doel.height;if(!w||!h)return;if(this.c.width<w||this.c.height<h){this.c.width=Math.max(w,this.c.width);this.c.height=Math.max(h,this.c.height)}const H=this.c.height;
    gl.viewport(0,H-h,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,H-h,w,h);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
    const b=this.meta[m].bb,cy=Math.cos(gier),sy=Math.sin(gier),ck=Math.cos(kantel),sk=Math.sin(kantel),cr=Math.cos(rol),sr=Math.sin(rol);
    const mul=(A,B)=>{const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(A[i*3]*B[j]+A[i*3+1]*B[j+3]+A[i*3+2]*B[j+6]);return o};
    const Rm=mul([1,0,0,0,ck,-sk,0,sk,ck],mul([cy,0,sy,0,1,0,-sy,0,cy],[cr,-sr,0,sr,cr,0,0,0,1]));let mx=0,my=0;const c=[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2];
    for(let i=0;i<8;i++){const p=[b[i&1?3:0]-c[0],b[i&2?4:1]-c[1],b[i&4?5:2]-c[2]];mx=Math.max(mx,Math.abs(Rm[0]*p[0]+Rm[1]*p[1]+Rm[2]*p[2]));my=Math.max(my,Math.abs(Rm[3]*p[0]+Rm[4]*p[1]+Rm[5]*p[2]))}
    const s=R?maat:(this.vast||Math.min(w/2/mx,h/2/my))*vul*schaal,{p,u}=this.pr;gl.useProgram(p);gl.bindVertexArray(this.vao);gl.uniformMatrix3fv(u.uR,true,R||Rm);gl.uniform3fv(u.uM,c);gl.uniform2f(u.uS,s*2/w,s*2/h);gl.uniform1f(u.uTd,t);gl.uniform3fv(u.uK,kleur);gl.disable(gl.CULL_FACE);
    if(schaduw){gl.disable(gl.DEPTH_TEST);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.NOTEQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(u.uSch,schaduw);const[o,n]=this.meta[m].z;gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,o);gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND)}
    gl.enable(gl.DEPTH_TEST);gl.uniform1f(u.uSch,0);const[o,n]=this.meta[m].i;gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,o);
    const x=doel.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(this.c,0,0,w,h,0,0,w,h)}
}
