import {WINDSTREEK} from './taal.js';
const R=Math.PI/180;
export const merc=(lon,lat)=>[(lon+180)/360,(1-Math.log(Math.tan(Math.PI/4+Math.max(-85,Math.min(85,lat))*R/2))/Math.PI)/2];
export const lonlat=(x,y)=>[x*360-180,(2*Math.atan(Math.exp(Math.PI*(1-2*y)))-Math.PI/2)/R];
export function afstand(a,b){const p=(b[1]-a[1])*R,l=(b[0]-a[0])*R,h=Math.sin(p/2)**2+Math.cos(a[1]*R)*Math.cos(b[1]*R)*Math.sin(l/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(h)))} // km
export function koers(a,b){const l=(b[0]-a[0])*R,y=Math.sin(l)*Math.cos(b[1]*R),x=Math.cos(a[1]*R)*Math.sin(b[1]*R)-Math.sin(a[1]*R)*Math.cos(b[1]*R)*Math.cos(l);return(Math.atan2(y,x)/R+360)%360}
export function boog(a,b,n=64){ // grootcirkel, zonder sprong bij de datumgrens
  const v=p=>[Math.cos(p[1]*R)*Math.cos(p[0]*R),Math.cos(p[1]*R)*Math.sin(p[0]*R),Math.sin(p[1]*R)],A=v(a),B=v(b),w=Math.acos(Math.min(1,A[0]*B[0]+A[1]*B[1]+A[2]*B[2]));if(w<1e-6)return[a,b];const o=[];let vorig=null;
  for(let i=0;i<=n;i++){const t=i/n,s=Math.sin((1-t)*w)/Math.sin(w),u=Math.sin(t*w)/Math.sin(w),p=A.map((x,j)=>x*s+B[j]*u);let lon=Math.atan2(p[1],p[0])/R;if(vorig!==null){while(lon-vorig>180)lon-=360;while(lon-vorig<-180)lon+=360}vorig=lon;o.push([lon,Math.asin(p[2])/R])}return o}
const[W,K]=WINDSTREEK||[['noorden','noordoosten','oosten','zuidoosten','zuiden','zuidwesten','westen','noordwesten'],['N','NO','O','ZO','Z','ZW','W','NW']];
export const wind=g=>W[Math.round(g/45)%8],windkort=g=>K[Math.round(g/45)%8];
