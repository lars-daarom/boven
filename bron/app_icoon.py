import bpy,math,sys,numpy as np
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;C=sc.collection
V=sys.argv[1] if len(sys.argv)>1 else 'a'; RES=int(sys.argv[2]) if len(sys.argv)>2 else 512
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c]+[1]
def mat(n,k,**e):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=lin(k)
    for a,v in e.items():b.inputs[a].default_value=v
    return m
def obj(n,vs,fs,m,smooth=True):
    me=bpy.data.meshes.new(n);me.from_pydata(vs,[],fs);me.validate();o=bpy.data.objects.new(n,me);C.objects.link(o);me.materials.append(m)
    for f in me.polygons:f.use_smooth=smooth
    return o
def rond(p,r,n=14):
    o=[]
    for i,(q,rr) in enumerate(zip(p,r)):
        q=np.array(q,float)
        if not rr:o.append(tuple(q));continue
        A=np.array(p[i-1],float);B=np.array(p[(i+1)%len(p)],float);a=q+(A-q)/np.linalg.norm(A-q)*rr;b=q+(B-q)/np.linalg.norm(B-q)*rr
        o+=[tuple((1-t)**2*a+2*t*(1-t)*q+t*t*b) for t in np.linspace(0,1,n)]
    return o
def plaat(n,om,z,dik,bev,m):
    k=len(om);vs=[(x,y,z-dik/2) for x,y in om]+[(x,y,z+dik/2) for x,y in om];fs=[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]
    o=obj(n,vs,fs,m);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=8;b.limit_method='ANGLE';b.angle_limit=math.radians(50);b.harden_normals=False
    w=o.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=False;return o
wit=mat('wit','#ffffff',Roughness=.34);wit.node_tree.nodes
b=next(x for x in wit.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Coat Weight'].default_value=.5;b.inputs['Coat Roughness'].default_value=.12
D=[]
# neus richting +Y, dik speelgoedachtig toestel
st=[(5.0,.02),(4.93,.34),(4.7,.66),(4.25,.96),(3.6,1.13),(2.8,1.18),(-1.4,1.18),(-2.6,1.04),(-3.7,.76),(-4.6,.44),(-5.0,.22),(-5.1,.02)]
from scipy.interpolate import PchipInterpolator as Pc
s=np.array(st[::-1]);f=Pc(s[:,0],s[:,1]);ys=np.concatenate([np.linspace(-5.1,-4.9,8),np.linspace(-4.8,3.4,60),5-1.55*np.linspace(1,0,30)[1:]**2]);N=64
vs=[(f(y)*math.sin(2*math.pi*j/N),y,f(y)*math.cos(2*math.pi*j/N)*.95+.0) for y in ys for j in range(N)];fs=[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(len(ys)-1) for j in range(N)]
D.append(obj('romp',vs,fs,wit))
vl=[(0,2.0),(5.1,-1.0),(5.1,-2.45),(1.6,-1.35),(0,-1.35)]
for e in(1,-1):
    D.append(plaat('vl',[(e*x,y) for x,y in rond(vl,[0,.66,.5,.5,0])][::e],-.25,.6,.24,wit))
    D.append(plaat('st',[(e*x,y) for x,y in rond([(0,-3.25),(2.2,-4.2),(2.2,-5.12),(0,-4.85)],[0,.4,.32,0])][::e],.05,.46,.19,wit))
    # motor
    ms=[(1.55,.02),(1.5,.3),(1.3,.47),(1,.54),(.2,.54),(-.5,.44),(-.75,.3),(-.8,.02)];q=np.array(ms[::-1]);h=Pc(q[:,0],q[:,1]);yy=np.concatenate([np.linspace(-.8,.9,20),1.55-.65*np.linspace(1,0,16)[1:]**2])
    D.append(obj('mo',[(e*2.35+h(y)*math.sin(2*math.pi*j/40),y+.35,h(y)*math.cos(2*math.pi*j/40)-.42) for y in yy for j in range(40)],[(i*40+j,i*40+(j+1)%40,(i+1)*40+(j+1)%40,(i+1)*40+j) for i in range(len(yy)-1) for j in range(40)],wit))
kv=rond([(-2.7,.6),(-3.95,2.3),(-4.75,2.3),(-4.75,.3)],[0,.45,.3,0]);k=len(kv);D.append(obj('kiel',[(-.17,y,z) for y,z in kv]+[(.17,y,z) for y,z in kv],[tuple(range(k)),tuple(range(k,2*k))[::-1]]+[(i,i+k,(i+1)%k+k,(i+1)%k) for i in range(k)],wit));bv=D[-1].modifiers.new('b','BEVEL');bv.width=.15;bv.segments=6;bv.limit_method='ANGLE'
bpy.context.view_layer.update()
for o in D:
    import bmesh
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
P=bpy.data.objects.new('P',None);C.objects.link(P)
for o in D:o.parent=P
HOEK=float(sys.argv[3]) if len(sys.argv)>3 else -45
P.rotation_euler=(math.radians(10),math.radians(0),0);Q=bpy.data.objects.new('Q',None);C.objects.link(Q);P.parent=Q;Q.rotation_euler=(0,0,math.radians(HOEK));Q.location=(-.1,-.1,2.1);Q.scale=(1.02,)*3
# optisch midden: oppervlaktezwaartepunt, zwaartepunt van de omhullende en omsluitende cirkel samen op het midden
import cv2
def meet():
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();im=np.zeros((1600,1600),np.uint8);A=[]
    for o in D:
        e=o.evaluated_get(dg);me=e.to_mesh();X=np.array([(e.matrix_world@v.co)[:2] for v in me.vertices]);p=np.round((X*[1,-1]/12.6+.5)*1600).astype(np.int32);A.append(p)
        for f in me.polygons:cv2.fillConvexPoly(im,cv2.convexHull(p[list(f.vertices)]),255)
    ys,xs=np.nonzero(im);h=cv2.convexHull(np.concatenate(A));m=cv2.moments(h);c,r=cv2.minEnclosingCircle(h)
    L=np.array([[xs.mean(),ys.mean()],[m['m10']/m['m00'],m['m01']/m['m00']],c]);return (L/1600-.5)*12.6*[1,-1],r/1600*12.6
L,r=meet();print('MIDDEN voor',L.round(2).tolist(),'straal',round(r,2));z=(L[0]*.4+L[1]*.3+L[2]*.3);Q.location.x-=z[0];Q.location.y-=z[1];L,r=meet();print('MIDDEN na',L.round(2).tolist())
# zon: dikke schijf met zachte rand
def schijf(r,x,y,z,dik,bev,m):
    o=plaat('zon',[(x+r*math.cos(a),y+r*math.sin(a)) for a in np.linspace(0,2*math.pi,160,endpoint=False)],z,dik,bev,m);return o
def verloop(m,a,b,as_=1,l=-6,h=6,em=0):
    t=m.node_tree;bs=next(x for x in t.nodes if x.type=='BSDF_PRINCIPLED');g=t.nodes.new('ShaderNodeNewGeometry');s=t.nodes.new('ShaderNodeSeparateXYZ');mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=l;mr.inputs[2].default_value=h;mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=lin(a);mx.inputs[7].default_value=lin(b)
    t.links.new(g.outputs['Position'],s.inputs[0]);t.links.new(s.outputs[as_],mr.inputs[0]);t.links.new(mr.outputs[0],mx.inputs[0]);t.links.new(mx.outputs[2],bs.inputs['Base Color'])
    if em:t.links.new(mx.outputs[2],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=em
lucht=mat('lucht','#2f8cff',Roughness=1);lucht.node_tree.nodes;next(x for x in lucht.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value=0
verloop(lucht,'#0b57e6','#3fa9ff',1,-6.5,6.5,.42)
obj('bg',[(-20,-20,-1.2),(20,-20,-1.2),(20,20,-1.2),(-20,20,-1.2)],[(0,1,2,3)],lucht)
zon=mat('zon','#ffb01f',Roughness=.35);verloop(zon,'#ff5a14','#ffbf2b',1,-4.2,4.2,.42)
schijf(3.95,0,0,-.55,.7,.33,zon)
def licht(t,loc,e,size,k='#ffffff'):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=lin(k)[:3]
    if t=='AREA':l.size=size
    else:l.angle=size
    o=bpy.data.objects.new('l',l);C.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
licht('SUN',(-3.2,6,9),2.0,.2,'#fff3e0');licht('AREA',(0,9,8),170,8);licht('AREA',(-9,-2,7),60,6,'#cfe6ff')
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bgn=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');bgn.inputs[0].default_value=lin('#dcecff');bgn.inputs[1].default_value=.42
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=12.6;co=bpy.data.objects.new('c',cam);C.objects.link(co);co.location=(0,0,30);sc.camera=co
sc.render.engine='CYCLES';sc.cycles.samples=96 if RES<900 else 220;sc.cycles.use_denoising=False;sc.render.resolution_x=sc.render.resolution_y=RES;sc.view_settings.view_transform='Standard';sc.render.filepath=f'/home/claude/icoon/{V}.png';bpy.ops.render.render(write_still=True)
