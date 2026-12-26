# Maakt data/frequenties.json (OurAirports, publiek domein) en data/sterren.json (d3-celestial, BSD).
# Gebruik: python3 tools/gegevens.py airport-frequencies.csv stars.6.json
import csv,json,sys
H=json.load(open('data/luchthavens.json'));ok={h[1] for h in H};S={'TWR':'t','APP':'a','ARR':'a','DEP':'d','GND':'g','A/D':'a','ATIS':'i','CNTR':'a','RADAR':'a'}
U={}
for r in csv.DictReader(open(sys.argv[1])):
    k=S.get(r['type'].upper());i=r['airport_ident']
    if not k or i not in ok: continue
    try:f=float(r['frequency_mhz'])
    except ValueError:continue
    if not 118<=f<137: continue
    d=' '.join(r['description'].split())
    if 'RADAR ACC' in d.upper(): k='c'
    L=U.setdefault(i,{}).setdefault(k,[]);n=[round(f,3),d if any(c.islower() for c in d) and not d.upper().startswith('RWY') else '']
    if n[0] not in [x[0] for x in L] and len(L)<4:L.append(n)
json.dump(U,open('data/frequenties.json','w'),separators=(',',':'),ensure_ascii=False)
R=[(round(f['geometry']['coordinates'][0],2),round(f['geometry']['coordinates'][1],2),f['properties']['mag'],round(float(f['properties'].get('bv') or .5),1)) for f in json.load(open(sys.argv[2]))['features'] if f['properties']['mag']<4.9]
json.dump([x for r in sorted(R,key=lambda r:r[2]) for x in r],open('data/sterren.json','w'),separators=(',',':'));print(len(U),len(R),U.get('EHAM'),U.get('EHGG'))
