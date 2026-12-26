# Maakt data/banen.json uit OurAirports runways.csv (publiek domein): per luchthaven de verlichte, open banen.
# Per baan: [naam laag, lat, lon, naam hoog, lat, lon, breedte m, verschoven drempel laag m, idem hoog m, hoogte ft]
import csv,json,sys
ok={h[1] for h in json.load(open('data/luchthavens.json'))};U={};n=0
f=lambda v:float(v) if v not in('',None) else None
for r in csv.DictReader(open(sys.argv[1])):
    i=r['airport_ident']
    if i not in ok or r['closed']=='1' or r['lighted']!='1':continue
    a,b,c,d=[f(r[k]) for k in('le_latitude_deg','le_longitude_deg','he_latitude_deg','he_longitude_deg')]
    if None in(a,b,c,d) or (abs(a-c)+abs(b-d))<.003:continue
    e=[x for x in(f(r['le_elevation_ft']),f(r['he_elevation_ft'])) if x is not None]
    m=lambda k:round((f(r[k]) or 0)*.3048)
    U.setdefault(i,[]).append([r['le_ident'],round(a,6),round(b,6),r['he_ident'],round(c,6),round(d,6),m('width_ft') or 30,m('le_displaced_threshold_ft'),m('he_displaced_threshold_ft'),round(sum(e)/len(e)) if e else 0]);n+=1
json.dump(U,open('data/banen.json','w'),separators=(',',':'));print(len(U),n,U['EHAM'][0],U.get('EHGG'))
