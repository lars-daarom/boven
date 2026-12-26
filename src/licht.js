// Omgevingslicht: dag, schemering en nacht op de kaart, uit de echte stand van de zon.
import {klem,trap} from './veer.js';
import {zonStand} from './cockpit.js';
const R=Math.PI/180,N=512;let c;
export function nachtBeeld(sterk){ // hele wereld in mercator: donkerblauw waar de zon onder is, een warme band langs de grens
  const dec=zonStand(0,90)[1]*R,s0=Math.sin(zonStand(0,0)[1]*R),s1=Math.sin(zonStand(90,0)[1]*R),ls=Math.atan2(s1,s0);c??=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),I=x.createImageData(N,N),d=I.data,kl=Float32Array.from({length:N},(_,i)=>Math.cos((i+.5)/N*2*Math.PI-Math.PI-ls));
  for(let j=0;j<N;j++){const t=Math.exp(Math.PI*(1-2*(j+.5)/N)),sf=(t*t-1)/(t*t+1),cf=2*t/(t*t+1),A=sf*Math.sin(dec),B=cf*Math.cos(dec);for(let i=0;i<N;i++){const h=Math.asin(klem(A+B*kl[i],-1,1))/R,n=(1-trap(-13,4,h))*sterk,w=Math.exp(-(((h+.5)/4.2)**2))*.26,a=n+w*(1-n),o=(j*N+i)*4;if(a<.004)continue;d[o]=(3*n+255*w*(1-n))/a;d[o+1]=(9*n+138*w*(1-n))/a;d[o+2]=(30*n+66*w*(1-n))/a;d[o+3]=a*255}}
  x.putImageData(I,0,0);return c.toDataURL()}
export const nachtBij=ll=>{const[az,h]=zonStand(...ll);return{az,h,nacht:1-trap(-9,3,h)}};
