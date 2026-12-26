import csv,json,struct,numpy as np,re,collections
B='/home/claude/databron/';U='/home/claude/boven/docs/data/'
# --- modellen: GLB -> compact binair
b=open('/home/claude/vliegtuigen/uit/vloot.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);bin_=b[28+n:]
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];ct={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']];k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
    x=np.frombuffer(bin_,ct,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k);return x/65535 if a.get('normalized') and ct=='<u2' else x/255 if a.get('normalized') else x
info=json.load(open('/home/claude/vliegtuigen/uit/vloot.json'));M={g['meshes'][o['mesh']]['name']:g['meshes'][o['mesh']] for o in g['nodes'] if 'mesh' in o};N={o['name']:g['meshes'][o['mesh']] for o in g['nodes'] if 'mesh' in o}
V=[];I=[];vo=io=0
def voeg(m):
    global vo,io
    p=m['primitives'][0];A=p['attributes'];P=acc(A['POSITION']);k=len(P);r=np.zeros(k,dtype=[('p','<i2',3),('c','u1'),('s','i1'),('v','<i2',3),('x','<u2')])
    r['p']=np.round(P*20000);r['c']=np.round(acc(A['COLOR_0'])[:,0]*255) if 'COLOR_0' in A else 255
    if '_SPIN' in A:
        s=acc(A['_SPIN'])[:,0];r['s']=np.where(s>50,127,np.round(s*20));r['v']=np.round(acc(A['_PIVOT'])*20000)
    i=acc(p['indices'])[:,0]+vo;V.append(r.tobytes());I.append(i.astype('<u4').tobytes());o=[io*4,len(i)];vo+=k;io+=len(i);return o
for t in info:
    t['i']=voeg(N[t['c']]);t['z']=voeg(N[t['c']+'_s']);P=acc(N[t['c']]['primitives'][0]['attributes']['POSITION']);t['bb']=[round(float(x),3) for x in (*P.min(0),*P.max(0))]
v=b''.join(V);i=b''.join(I);open(U+'vloot.bin','wb').write(struct.pack('<II',len(v),len(i))+v+i);json.dump(info,open(U+'vloot.json','w'),ensure_ascii=False,separators=(',',':'));print('vloot',len(v)+len(i),vo)
# --- luchthavens en maatschappijen
S=[]
for r in csv.DictReader(open(B+'airports.csv')):
    if r['iata_code'] and r['type'] in('large_airport','medium_airport') and (r['scheduled_service']=='yes'):
        S.append([r['iata_code'],r['gps_code'] or r['ident'],r['name'],r['municipality'],round(float(r['latitude_deg']),4),round(float(r['longitude_deg']),4),1 if r['type']=='large_airport' else 0])
json.dump(S,open(U+'luchthavens.json','w'),ensure_ascii=False,separators=(',',':'));print('luchthavens',len(S))
L={}
for r in csv.reader(open(B+'airlines.dat',encoding='utf8')):
    if r[7]=='Y' and re.fullmatch('[A-Z]{3}',r[4] or '') and r[4] not in L: L[r[4]]=[r[1],r[3] if re.fullmatch('[A-Z0-9]{2}',r[3] or '') else '']
L.update({'KLM':['KLM','KL'],'SAS':['SAS','SK'],'DAT':['DAT','DX'],'FIN':['Finnair','AY'],'TAP':['TAP Portugal','TP'],'THY':['Turkish Airlines','TK'],'VKG':['Sunclass Airlines','DK'],'UAE':['Emirates','EK'],'BEL':['Brussels Airlines','SN'],'AUA':['Austrian','OS'],'SWR':['SWISS','LX'],'LOT':['LOT','LO'],'IBE':['Iberia','IB'],'VLG':['Vueling','VY'],'TRA':['Transavia','HV'],'TFL':['TUI fly','OR'],'KLC':['KLM Cityhopper','WA'],'EZY':['easyJet','U2'],'EJU':['easyJet Europe','EC'],'RYR':['Ryanair','FR'],'RUK':['Ryanair UK','RK'],'WZZ':['Wizz Air','W6'],'WMT':['Wizz Air Malta','W4'],'WUK':['Wizz Air UK','W9'],'EWG':['Eurowings','EW'],'SHT':['British Airways Shuttle','BA'],'EXS':['Jet2','LS'],'CFG':['Condor','DE'],'PGT':['Pegasus','PC'],'BCS':['DHL','QY'],'NSZ':['Norwegian','D8'],'NJE':['NetJets Europe','NJ'],'CFE':['BA Cityflyer','CJ'],'TOM':['TUI Airways','BY'],'LOG':['Loganair','LM']})
json.dump(L,open(U+'maatschappijen.json','w'),ensure_ascii=False,separators=(',',':'));print('maatschappijen',len(L))
T={}
for r in csv.reader(open(B+'planes.dat',encoding='utf8')):
    if len(r[2])in(3,4):T[r[2]]=r[0]
# --- opname
A=json.load(open(B+'ruw.json'));O=[];C=collections.Counter()
t0=max(a['_t'] for a in A.values())
for h,a in A.items():
    if 'lat' not in a or a.get('seen_pos',0)>60 or h[0]=='~':continue
    alt=0 if a.get('alt_baro')=='ground' else a.get('alt_baro',a.get('alt_geom'))
    if alt is None:continue
    C[a.get('t','?')]+=1
    O.append([h,(a.get('flight')or'').strip(),a.get('r',''),a.get('t',''),round(a['lat'],4),round(a['lon'],4),alt,round(a.get('gs',0)),round(a.get('track',a.get('true_heading',0))),a.get('baro_rate',a.get('geom_rate',0)),a.get('squawk',''),a.get('category','')])
json.dump({'t':t0,'ac':O},open(U+'opname.json','w'),separators=(',',':'));print('opname',len(O),C.most_common(90))
json.dump(T,open(B+'types_ruw.json','w'))
