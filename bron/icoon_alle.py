"""Alle icoonmodellen in één keer. Assen: X zijwaarts, Y van neus naar achter, Z omhoog."""
import bpy,math,os,json,numpy as np
from vloot_alle import GROEPEN
bpy.ops.wm.read_factory_settings(use_empty=True)
rad=math.radians
class M:
    def __init__(s): s.V=[];s.F=[];s.K=[];s.S=[];s.Q=[];s.SQ=[];s.nu=((0,0,0),0)
    def vl(s,pts,t,uit):
        p=[np.array(a,float) for a in pts]; n=sum((np.cross(p[i]-p[0],p[i+1]-p[0]) for i in range(1,len(p)-1)),np.zeros(3))
        if np.linalg.norm(n)<1e-7:return
        if n@np.array(uit,float)<0:p=p[::-1]
        i=len(s.V);s.V+=p;s.Q+=[s.nu]*len(p);s.F.append(tuple(range(i,i+len(p))));s.K.append(t)
    def sch(s,o): s.S.append([(x,y) for x,y in o]);s.SQ.append(s.nu if abs(s.nu[1])<50 else ((0,0,0),0))
    def buis(s,st,n=12,mid=(0,0,0),voor=.8,achter=.5):
        """rijen (y, halve breedte, onder, boven)"""
        H=[360*(j+.5)/n for j in range(n)]
        R=[[np.array([mid[0]+w*math.sin(rad(a)),mid[1]+y,mid[2]+(o+b)/2+(b-o)/2*math.cos(rad(a))]) for a in H] for y,w,o,b in st]
        for i in range(len(R)-1):
            c=(np.mean(R[i],0)+np.mean(R[i+1],0))/2
            for j in range(n):
                k=(j+1)%n; a=abs((360*(j+1)/n+180)%360-180); t=1 if a<46 else .86 if a<91 else .68 if a<136 else .55
                q=[R[i][j],R[i][k],R[i+1][k],R[i+1][j]]; s.vl(q,t,np.mean(q,0)-c)
        s.vl(R[0],voor,(0,-1,0));s.vl(R[-1],achter,(0,1,0)); f=math.cos(math.pi/n) if n%4 else 1
        s.sch([(mid[0]+w*f,mid[1]+y) for y,w,_,_ in st]+[(mid[0]-w*f,mid[1]+y) for y,w,_,_ in st[::-1]])
    def plaat(s,om,z,dik,t=None,sp=(1,-1),schaduw=True):
        for e in sp:
            tt=t or (.93 if e==1 else .86); B=[(e*x,y,z(x)+dik/2) for x,y in om];O=[(e*x,y,z(x)-dik/2) for x,y in om]
            s.vl(B,tt,(0,0,1));s.vl(O,.5,(0,0,-1));A=sum(om[i][0]*om[(i+1)%len(om)][1]-om[(i+1)%len(om)][0]*om[i][1] for i in range(len(om)))
            for i in range(len(om)):
                k=(i+1)%len(om);d=np.array([om[k][1]-om[i][1],om[i][0]-om[k][0]])*(1 if A>0 else -1); s.vl([B[i],B[k],O[k],O[i]],.66,(e*d[0],d[1],0))
            if schaduw:s.sch([(e*x,y) for x,y in om])
    def kiel(s,om,d,x=0):
        for e in (1,-1): s.vl([(x+e*d/2,y,z) for y,z in om],.78,(e,0,0))
        A=sum(om[i][0]*om[(i+1)%len(om)][1]-om[(i+1)%len(om)][0]*om[i][1] for i in range(len(om)))
        for i in range(len(om)):
            a,b=om[i],om[(i+1)%len(om)];n=np.array([b[1]-a[1],a[0]-b[0]])*(1 if A>0 else -1); s.vl([(x-d/2,*a),(x+d/2,*a),(x+d/2,*b),(x-d/2,*b)],.6,(0,*n))
    def balk(s,a,b,br,dik,t=.9,schaduw=True):
        """liggende balk van a naar b"""
        a,b=np.array(a,float),np.array(b,float);d=(b-a)/np.linalg.norm(b-a);z=np.array([-d[1],d[0],0]);
        z=np.array([1.,0,0]) if np.linalg.norm(z)<1e-6 else z/np.linalg.norm(z); u=np.cross(d,z);u=u if u[2]>=0 else -u
        h=lambda p,i,j:p+z*br/2*i+u*dik/2*j
        for v,tt,n in (([h(a,1,1),h(a,-1,1),h(b,-1,1),h(b,1,1)],t,u),([h(a,1,-1),h(a,-1,-1),h(b,-1,-1),h(b,1,-1)],.5,-u),([h(a,1,1),h(a,1,-1),h(b,1,-1),h(b,1,1)],.66,z),([h(a,-1,1),h(a,-1,-1),h(b,-1,-1),h(b,-1,1)],.66,-z),([h(a,1,1),h(a,-1,1),h(a,-1,-1),h(a,1,-1)],.6,-d),([h(b,1,1),h(b,-1,1),h(b,-1,-1),h(b,1,-1)],.6,d)): s.vl(v,tt,n)
        if schaduw:s.sch([h(a,1,0)[:2],h(a,-1,0)[:2],h(b,-1,0)[:2],h(b,1,0)[:2]])
    def bol(s,st,n,strepen=False,mid=(0,0)):
        """omwentelingslichaam om de verticale as: rijen (z,r)"""
        for (z0,r0),(z1,r1) in zip(st,st[1:]):
            for j in range(n):
                a,b=2*math.pi*j/n,2*math.pi*(j+1)/n;m=(a+b)/2; q=[(mid[0]+r*math.sin(x),mid[1]+r*math.cos(x),z) for r,z,x in ((r0,z0,a),(r0,z0,b),(r1,z1,b),(r1,z1,a))]
                nz=(r0-r1); t=(1 if j%2 else .84) if strepen else .86
                if z1<=st[-1][0]*.42 and strepen:t*=.86
                s.vl(q,t,(math.sin(m)*(z1-z0),math.cos(m)*(z1-z0),nz))
        for (z,r),u,t in ((st[0],-1,.5),(st[-1],1,1)): s.vl([(mid[0]+r*math.sin(2*math.pi*j/n),mid[1]+r*math.cos(2*math.pi*j/n),z) for j in range(n)],t,(0,0,u))
        r=max(r for _,r in st);s.sch([(mid[0]+r*math.sin(2*math.pi*j/n),mid[1]+r*math.cos(2*math.pi*j/n)) for j in range(n)])
    def rotor(s,c,r,n,br,dik,fase=0,t=.8,toer=1.5):
        s.nu=(c,toer)  # omwentelingen per seconde om de verticale as
        for j in range(n):
            a=fase+2*math.pi*j/n; s.balk(c,(c[0]+r*math.sin(a),c[1]+r*math.cos(a),c[2]),br,dik,t if j%2 else t*.93)
        s.nu=((0,0,0),0)
    def prop(s,c,r,n,br,dik):
        s.nu=(c,102.6)  # 100+ = om de lengteas
        for j in range(n): a=math.pi/2+2*math.pi*j/n; s.balk(c,(c[0]+r*math.sin(a),c[1],c[2]+r*math.cos(a)),dik,br,.72,schaduw=j<1 or j*2==n)
        s.nu=((0,0,0),0)
def rond(p,r,n=3):
    o=[]
    for i,(q,rr) in enumerate(zip(p,r)):
        q=np.array(q,float)
        if not rr:o.append(tuple(q));continue
        A=np.array(p[i-1],float);B=np.array(p[(i+1)%len(p)],float);la,lb=np.linalg.norm(A-q),np.linalg.norm(B-q);a=q+(A-q)/la*min(rr,la*.45);b=q+(B-q)/lb*min(rr,lb*.45)
        o+=[tuple((1-t)**2*a+2*t*(1-t)*q+t*t*b) for t in np.linspace(0,1,n+1)]
    return o
def vliegtuig(m,L,S,D,pijl,le=.298,re=1.2,mot=None,c0=None,c1=None,fh=None,hs=None,h=1,T=0,hoog=0,bult=None,breed=1,klein=0,zweef=0,jager=0,rug=1,pr=0,neusprop=0,dubbel=0):
    mot=[('jet',.35)] if mot is None else mot; R=D*(.71 if D>1.3 else .66); b=S/2; q=R/2.8
    N=[(0,.196,-.41,-.036),(.25,.52,-.714,.268),(.79,.786,-.91,.554),(1.46,.946,-.982,.893),(2.21,1,-1,1)]
    if klein: st=[(0,.55,-.62,.35),(.35,.85,-.9,.62),(L*.24/R,1,-1,.75),(L*.33/R,1,-1,1.5),(L*.52/R,1,-1,1.5),(L*.66/R,.72,-.75,.85),(L/R,.16,.0,.5)]
    elif zweef: st=[(0,.15,-.3,.0),(.6,.7,-.75,.5),(L*.17/R,1,-1,1.05),(L*.32/R,1,-1,1.1),(L*.52/R,.5,-.35,.62),(L/R,.28,.0,.5)]
    elif jager: st=[(0,.06,-.15,.0),(L*.12/R,.55,-.6,.45),(L*.24/R,.85,-1.1,1.15),(L*.34/R,1,-1.2,1.3),(L*.5/R,1.05,-1.1,.95),(L*.88/R,.95,-.9,.8),(L/R,.62,-.6,.6)]
    else:
        e=L/R; st=N+[(max(3,e-4.5),1,-1,1),(e-2.36,.75,-.39,.98),(e-.5,.34,.25,.84),(e,.16,.43,.71)]
        if bult:
            ys=sorted({a for a,*_ in st}|{f*e for f,_ in bult if f<1}); C=np.array(st,float); st=[]
            for y in ys:
                w,o,t=(np.interp(y,C[:,0],C[:,i]) for i in (1,2,3)); f=np.interp(y/e,[0]+[x for x,_ in bult],[1]+[x for _,x in bult]); st.append((y,w*(1+(breed-1)*min(1,max(0,f-1)/.9)),o,t*f if t>0 else t))
    m.buis([(y*R,w*R,o*R,t*R*h) for y,w,o,t in st])
    boven=R*h*(1 if not klein else .8)
    # vleugel
    c0=(c0 or .246)*S;c1=(c1 or .075)*S;tn=math.tan(rad(pijl+2 if pijl>5 else pijl)); y0=le*L; zw=(R*h*.86 if not klein else R*1.45) if hoog else -.54*R; dv=(-.02 if hoog and L>12 else .09 if pijl>5 else .06)
    if zweef: zw=.75*R
    if jager: zw=-.1*R;dv=0
    k=.4*b if pijl>5 and not jager else .5*b; te0=y0+c0; tip=y0+tn*b
    tek=te0 if pijl>5 or jager else te0+(tip+c1-te0)*k/b
    dk=max(.16*R,.7*q) if not zweef else .35*R
    m.plaat(rond([(0,y0),(b,tip),(b,tip+c1),(k,tek),(0,te0)],[0,c1*.55,c1*.4,c1*.3,0]),lambda x:zw+dv*x,dk)
    r=re*1.38
    for s_,f in mot:
        if s_=='achter':
            x,y,z=R*.95+r*.75,L*.70,.35*R
            for e in (1,-1): m.buis([(0,.82*r,-.82*r,.82*r),(.42*r,r,-r,r),(2.6*r,.94*r,-.94*r,.94*r),(3.8*r,.6*r,-.6*r,.6*r)],8,(e*x,y,z),.66,.55)
        elif s_=='jet':
            x=f*b;y=y0+tn*x-2.9*r;z=zw+dv*x-.95*r-(dk*.3 if hoog else 0)
            for e in (1,-1): m.buis([(0,.82*r,-.82*r,.82*r),(.42*r,r,-r,r),(2.2*r,.94*r,-.94*r,.94*r),(3.4*r,.58*r,-.58*r,.58*r)],8,(e*x,y,z),.66,.55)
        else:
            x=f*b;y=y0-2.2*r;z=zw+dv*x-.25*r
            for e in (1,-1):
                m.buis([(0,.35*r,-.35*r,.35*r),(.6*r,.85*r,-.85*r,.85*r),(3*r,r,-r,r),(2.2*r+c0*1.12,.35*r,-.2*r,.5*r)],8,(e*x,y,z),.66,.55); m.prop((e*x,y+.35*r,z),pr*1.05,6,.55*r,.4*r)
    if neusprop: m.prop((0,-.08,-.12*R),neusprop,2,.16,.16)
    # staart
    kf=(fh or .164*S)/5.87; hk=(hs/2 if hs else .174*S)*1.13/7
    if klein or zweef: rL,sk,rc=7.5,.55,1
    else: rL,sk,rc=10,1,rug
    zt=boven+6.3*kf; tl=L-rL*kf+ (7*kf)*sk; tt=L-.4*kf if sk==1 else L-.2*kf; zb=boven*.55
    if dubbel: 
        for e in (1,-1): m.kiel(rond([(L-9*kf,.3*R),(L-6*kf,.3*R+6*kf),(L-2.5*kf,.3*R+6*kf),(L-1*kf,.3*R)],[0,.6*kf,.6*kf,0]),.7*q,e*7*hk)
    else:
        om=[(L-rL*kf,zb),(L-(rL-2)*kf,boven+.3*kf),(tl,zt),(tt,zt),(L-1.7*kf,zb)]; 
        if rug>1: om=[(L-14*kf,zb),(L-13*kf,boven+.15*kf)]+[(L-8*kf,boven+1.5*kf)]+om[2:]
        m.kiel(rond(om,[0]*(len(om)-3)+[.9*kf,.6*kf,0]),max(.7*q,.09*R) if not zweef else .3*R)
    if T: ya=tl-.6*hk;zh=zt;dh=0
    else: ya=L-7*hk;zh=.46*R if not jager else -.1*R;dh=.06 if not jager else 0
    sw=(4.4 if pijl>5 else 1.2)*hk; ch=(5.6 if not T else 3.6)*hk if pijl>5 else 3.6*hk
    if not pijl>5 and not T: ya=L-3.8*hk
    m.plaat(rond([(0,ya),(7*hk,ya+sw),(7*hk,ya+sw+2.2*hk),(0,ya+ch)],[0,1.0*hk,.8*hk,0]),lambda x:zh+dh*x,max(.55*q,.12*R) if not zweef else .3*R)
    return L,S
def ei(m,L,R,z=0,y=0): m.buis([(L*a,R*w,-R*w*.95,R*w) for a,w in ((0,.25),(.1,.66),(.3,.96),(.5,1),(.75,.8),(.93,.42),(1,.16))],12,(0,y,z))
def heli(m):
    m.buis([(0,.35,-.7,-.1),(.5,.85,-1.0,.45),(1.4,1.15,-1.15,1.05),(3.4,1.15,-1.1,1.2),(4.6,.8,-.5,1.1),(5.6,.36,.2,.85),(9.6,.24,.35,.8)],12)
    m.buis([(0,.4,-.2,.2),(.4,.6,-.3,.4),(1.8,.55,-.3,.4),(2.5,.25,-.1,.2)],8,(0,1.7,1.3)); m.balk((0,2.8,1.5),(0,2.8,2.2),.3,.3,.7,False)
    m.kiel(rond([(8.8,.2),(9.6,2.2),(10.5,2.2),(10.1,.2)],[0,.25,.25,0]),.3); m.plaat(rond([(0,8.2),(1.35,8.4),(1.35,9.1),(0,9.1)],[0,.2,.2,0]),lambda x:.6,.2)
    for e in (1,-1): m.balk((e*1.15,.6,-1.75),(e*1.15,4.6,-1.75),.24,.2,.8); [m.balk((e*.5,y,-1.0),(e*1.15,y,-1.7),.18,.18,.7,False) for y in (1.6,3.6)]
    m.rotor((0,2.8,2.2),5.1,4,.46,.12,math.pi/4); return 12.2,10.2
def chinook(m):
    m.buis([(0,.6,-1.0,.0),(.8,1.5,-1.6,.9),(2.2,1.9,-1.7,1.5),(12.5,1.9,-1.7,1.6),(14.6,1.4,-.4,1.7),(15.5,1.0,.3,1.5)],12)
    m.buis([(0,.6,-.6,.4),(.6,.9,-.8,.9),(2,.9,-.8,.9),(3.2,.4,-.6,.2)],8,(0,1.2,1.9)); m.kiel(rond([(11.2,1.2),(12.6,4.1),(15,4.1),(15.6,1.0)],[0,.6,.6,0]),1.5)
    for e in (1,-1): m.buis([(0,.5,-.5,.5),(.3,.65,-.65,.65),(2.6,.5,-.5,.5)],8,(e*1.9,11.8,1.6)); m.buis([(0,.3,-.4,.2),(.6,.7,-.6,.5),(8,.7,-.6,.5),(9,.3,-.3,.3)],8,(e*1.75,3,-1.0))
    m.rotor((0,2.6,3.2),8.2,3,.85,.2,0,toer=1.2); m.rotor((0,13.6,4.6),8.2,3,.85,.2,math.pi/3,toer=-1.2); return 30.1,18.3
def quad(m):
    m.buis([(-.21,.05,-.03,.03),(-.17,.10,-.06,.07),(.13,.10,-.06,.08),(.2,.06,-.03,.05)],8)
    for x in (1,-1):
        for y in (1,-1):
            c=(x*.27,y*.25); m.balk((x*.05,y*.1,.02),(c[0],c[1],.03),.055,.04,.86); m.bol([(-.03,.045),(.075,.045)],8,mid=c); m.rotor((c[0],c[1],.085),.185,2,.062,.016,.5+x*y*.6,.93,toer=2.2*x*y)
            m.balk((c[0],c[1],-.03),(c[0],c[1],-.12),.03,.03,.66,False)
    return .35,.35
def reaper(m):
    m.buis([(0,.25,-.4,.2),(.5,.62,-.65,.65),(1.6,.75,-.7,.85),(3,.6,-.6,.6),(9.5,.55,-.55,.55),(10.8,.3,-.3,.3)],12)
    m.plaat(rond([(0,4.6),(10,5.3),(10,6.1),(0,6.6)],[0,.4,.3,0]),lambda x:.25+.03*x,.3); m.plaat(rond([(0,8.9),(3.2,9.9),(3.2,10.8),(0,10.5)],[0,.4,.3,0]),lambda x:.2+.62*x,.25); m.kiel(rond([(9.0,-.2),(9.8,-1.7),(10.5,-1.7),(10.4,-.2)],[0,.3,.3,0]),.25)
    m.prop((0,10.9,0),1.4,3,.3,.25); return 11,20
def ballon(m):
    st=[(5.2,1.7),(7,3.2),(9.5,5.6),(12.5,7.5),(15.5,8.3),(18.2,7.9),(20.6,6.3),(22.3,3.8),(23,1.4)]; m.bol(st,16,True)
    b=1.25; 
    for a,c,n in (((-b,-b),(b,-b),(0,-1)),((b,-b),(b,b),(1,0)),((b,b),(-b,b),(0,1)),((-b,b),(-b,-b),(-1,0))): m.vl([(*a,0),(*c,0),(*c,1.9),(*a,1.9)],.72 if n[0] else .62,(*n,0))
    m.vl([(-b,-b,1.9),(b,-b,1.9),(b,b,1.9),(-b,b,1.9)],.9,(0,0,1)); m.vl([(-b,-b,0),(b,-b,0),(b,b,0),(-b,b,0)],.5,(0,0,-1))
    for x in (1,-1):
        for y in (1,-1): m.balk((x*b*.9,y*b*.9,1.9),(x*1.15,y*1.15,5.25),.22,.22,.66,False)
    return None,16.6
def schip(m):
    L,R=75,10.5; m.buis([(L*a,R*w,-R*w,R*w) for a,w in ((0,.12),(.03,.42),(.1,.74),(.22,.95),(.38,1),(.58,.92),(.78,.64),(.93,.3),(1,.08))],16)
    m.buis([(0,1.4,-1.5,1),(1.5,2.6,-2.6,2),(10,2.6,-2.6,2),(12.5,1.2,-1,2)],8,(0,24,-11))
    f=lambda r:rond([(r,54),(r+9,62),(r+9,71),(r,70)],[0,2.5,2,0]); m.plaat(f(3.5),lambda x:0,1.3); m.kiel([(y,z) for z,y in f(3.5)],1.3); m.kiel([(y,-z) for z,y in f(3.5)],1.3); return 75,21
def para(m):
    n=8;b=5.2;z=lambda a:6.2*math.cos(a)
    P=[(6.2*math.sin(a),-1.1+.55*(a/1)**2,1.5-.35*(a/1)**2,6.2*math.cos(a)) for a in np.linspace(-1,1,n+1)]
    for i,(p,q) in enumerate(zip(P,P[1:])):
        u=np.array([(p[0]+q[0])/2,0,(p[3]+q[3])/2]);d=u/np.linalg.norm(u)*.32
        A=[np.array(v) for v in ((p[0],p[1],p[3]),(q[0],q[1],q[3]),(q[0],q[2],q[3]),(p[0],p[2],p[3]))]; m.vl([a+d for a in A],1 if i%2 else .86,u);m.vl(A,.55,-u);m.vl([A[0],A[1],A[1]+d,A[0]+d],.7,(0,-1,0));m.vl([A[2],A[3],A[3]+d,A[2]+d],.66,(0,1,0))
        for v,w,e in ((A[0],A[3],-1),(A[1],A[2],1)):
            if (i==0 and e<0) or (i==n-1 and e>0): m.vl([v,w,w+d,v+d],.66,(e,0,0))
        m.sch([a[:2] for a in A])
    for x in (-4.3,-1.6,1.6,4.3): m.balk((0,.1,.6),(x,.1,math.sqrt(6.2**2-x*x)),.09,.09,.66,False)
    m.buis([(-.75,.2,-.2,.2),(-.4,.42,-.4,.5),(.5,.45,-.4,.75),(.85,.2,-.1,.4)],8); return None,10.4
def ultralight(m):
    m.buis([(0,.2,-.25,.1),(.4,.45,-.5,.35),(1.6,.5,-.5,.6),(2.6,.2,-.3,.3)],8,(0,1,0)); m.plaat(rond([(0,.4),(5,3.0),(5,3.9),(0,3.1)],[0,.5,.3,0]),lambda x:1.9-.03*x,.22); m.balk((0,2,.4),(0,2,1.9),.16,.16,.66,False)
    m.prop((0,3.7,.15),.85,3,.18,.16)
    for e in (1,-1): m.buis([(0,.12,-.3,.3),(.7,.12,-.3,.3)],8,(e*.85,2.6,-.75)); m.balk((e*.2,2.9,-.3),(e*.85,2.95,-.7),.12,.12,.7,False)
    m.buis([(0,.1,-.25,.25),(.55,.1,-.25,.25)],8,(0,1,-.75)); return 3.2,10
def gyro(m):
    m.buis([(0,.15,-.3,.0),(.45,.45,-.55,.35),(1.5,.5,-.55,.75),(2.5,.45,-.45,.7),(3.0,.2,-.2,.3)],12); m.balk((0,2.7,-.3),(0,4.6,-.2),.2,.2,.8)
    m.plaat(rond([(0,4.1),(.95,4.1),(.95,4.8),(0,4.8)],[0,.12,.12,0]),lambda x:-.15,.13); 
    for x in (-.9,0,.9): m.kiel(rond([(3.95,-.3),(4.3,1.0),(4.85,1.0),(4.9,-.3)],[0,.2,.15,0]),.13,x)
    m.balk((0,2,.6),(0,2.15,2.0),.18,.18,.7,False); m.rotor((0,2.15,2.05),4.2,2,.34,.1,-math.pi/3.2); m.prop((0,3.1,.2),.85,3,.18,.15)
    for e in (1,-1): m.buis([(0,.1,-.25,.25),(.55,.1,-.25,.25)],8,(e*.85,2.1,-.8)); m.balk((e*.3,2.4,-.4),(e*.85,2.4,-.75),.12,.12,.7,False)
    m.buis([(0,.09,-.22,.22),(.48,.09,-.22,.22)],8,(0,.4,-.8)); return 4.9,8.4
def auto(m):
    def blok(o,x):  # zijaanzicht (y,z) uitgetrokken over de breedte; x per punt
        n=len(o)
        for e in (1,-1): m.vl([(e*x[i],*o[i]) for i in range(n)],.8 if e==1 else .74,(e,0,.3))
        for i in range(n):
            k=(i+1)%n;a,b=o[i],o[k];nn=np.array([b[1]-a[1],a[0]-b[0]]);c=np.mean(o,0)
            if nn@((np.array(a)+b)/2-c)<0:nn=-nn
            u=nn/np.linalg.norm(nn);m.vl([(-x[i],*a),(x[i],*a),(x[k],*b),(-x[k],*b)],1 if u[1]>.85 else .5 if u[1]<-.5 else .88 if u[1]>.3 else .68,(0,*nn))
    blok([(0,.45),(.15,1.1),(1.35,1.3),(4.7,1.3),(4.85,1.1),(4.85,.45)],[1.1]*6)
    blok([(1.2,1.28),(1.95,2.05),(4.4,2.05),(4.75,1.28)],[1.05,.9,.9,1.05]); m.balk((-.62,2.75,2.16),(.62,2.75,2.16),.4,.24,.8)
    for e in (1,-1):
        for y in (1.0,3.85):
            P=[(y+.46*math.sin(a),.46+.46*math.cos(a)) for a in np.linspace(0,2*math.pi,10,endpoint=False)]; m.vl([(e*1.2,*p) for p in P],.5,(e,0,0))
            for i in range(10): a,b=P[i],P[(i+1)%10]; m.vl([(e*.8,*a),(e*1.2,*a),(e*1.2,*b),(e*.8,*b)],.42,(0,(a[0]+b[0])/2-y,(a[1]+b[1])/2-.46))
    m.sch([(-1.1,0),(1.1,0),(1.1,4.85),(-1.1,4.85)]); return 4.85,2.2
FN=dict(heli=heli,chinook=chinook,quad=quad,reaper=reaper,ballon=ballon,luchtschip=schip,paraglider=para,ultralight=ultralight,gyro=gyro,auto=auto)
mat=bpy.data.materials.new('toestel');mat.use_nodes=True;mat.use_backface_culling=True
info=[];tot=[]
for g,l in GROEPEN:
    for c,naam,d in l:
        m=M();d=dict(d);s=d.pop('soort'); L,B=vliegtuig(m,**d) if s=='vliegtuig' else FN[s](m)
        V=np.array(m.V);lo,hi=V.min(0),V.max(0);mid=np.array([0,(lo[1]+hi[1])/2,0]); f=max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]); 
        zm=(lo[2]+hi[2])/2 if s in('ballon','paraglider') else 0; mid[2]=zm
        me=bpy.data.meshes.new(c);me.from_pydata([tuple(p) for p in (V-mid)/f],[],m.F);me.materials.append(mat);ca=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
        for fc,t in zip(me.polygons,m.K):
            for i in fc.loop_indices: ca.data[i].color=(t**1.6,)*3+(1,)
        def draai(e,Q):
            a=e.attributes.new('_PIVOT','FLOAT_VECTOR','POINT');b=e.attributes.new('_SPIN','FLOAT','POINT')
            for i,(p,w) in enumerate(Q):
                if w: q=(np.array(p)-mid)/f; a.data[i].vector=(q[0],q[2],-q[1]);b.data[i].value=w
        draai(me,m.Q)
        me.color_attributes.active_color=ca;me.calc_loop_triangles();n=len(me.loop_triangles);tot.append((n,c));bpy.context.scene.collection.objects.link(bpy.data.objects.new(c,me))
        A=[];F=[]
        for o in m.S: i=len(A);A+=[(float(x)/f,(float(y)-mid[1])/f,0) for x,y in o];F.append(tuple(range(i,i+len(o))))
        e=bpy.data.meshes.new(c+'_s');e.from_pydata(A,[],F);draai(e,[q for o,q in zip(m.S,m.SQ) for _ in o]);bpy.context.scene.collection.objects.link(bpy.data.objects.new(c+'_s',e))
        info.append(dict(c=c,n=naam,g=g,L=L,B=B,f=round(f,2),t=n,s=s,d=int(any(abs(w) for _,w in m.Q))))
json.dump(info,open('uit/vloot.json','w'),ensure_ascii=False)
print(len(info),'modellen; driehoeken',min(tot),max(tot),'gemiddeld',sum(a for a,_ in tot)//len(tot))
p=os.path.abspath('uit/vloot');bpy.ops.wm.save_as_mainfile(filepath=p+'.blend')
bpy.ops.export_scene.gltf(filepath=p+'.glb',export_format='GLB',export_vertex_color='ACTIVE',export_texcoords=False,export_normals=False,export_attributes=True);print(os.path.getsize(p+'.glb')//1024,'KB')
