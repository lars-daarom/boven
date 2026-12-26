// Onderbreekbare veer, zoals SwiftUI: respons in seconden, demping 1 = geen nabounce
export class Veer{
  constructor(x,respons=.42,demping=.86){this.x=this.doel=x;this.v=0;this.stel(respons,demping)}
  stel(r,d){this.k=(2*Math.PI/r)**2;this.c=4*Math.PI*d/r;return this}
  naar(d,direct){this.doel=d;if(direct){this.x=d;this.v=0}return this}
  stap(dt){let n=Math.max(1,Math.ceil(dt/.006)),h=dt/n;while(n--){this.v+=(-this.k*(this.x-this.doel)-this.c*this.v)*h;this.x+=this.v*h}if(this.rust()){this.x=this.doel;this.v=0}return this.x}
  rust(){return Math.abs(this.x-this.doel)<.004&&Math.abs(this.v)<.02}
}
export const klem=(x,a,b)=>Math.min(b,Math.max(a,x)),meng=(a,b,t)=>a+(b-a)*t,trap=(a,b,x)=>{if(b-a<1e-6)return x>=b?1:0;x=klem((x-a)/(b-a),0,1);return x*x*(3-2*x)};
