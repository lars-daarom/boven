# Zet opgehaalde logo's (Wikimedia Commons, via Wikidata P154) om naar data/logo. Gebruik: python3 tools/logos.py map-met-k.json-info.json-uit
import json,re,sys,os,glob
from urllib.parse import quote
from PIL import Image,ImageStat
B=sys.argv[1];K=json.load(open(B+'/k.json'));I=json.load(open(B+'/info.json'));D='data/logo/'
for f in glob.glob(D+'*'):os.remove(f)
ALS={'KLC':'KLM','RUK':'RYR','RYS':'RYR','MAY':'RYR','SHT':'BAW','CFE':'BAW','EFW':'BAW','HBAL':'','WMT':'WZZ','WUK':'WZZ','WAZ':'WZZ','EJU':'EZY','EZS':'EZY','CLH':'DLH','LHX':'DLH','CTN':'CTN','GEC':'DLH','HOP':'AFR','NSZ':'NAX','NOZ':'NAX','NRS':'NAX','SZS':'SAS','CNO':'SAS','VLG':'VLG','TFL':'TOM','TUI':'TOM','JAF':'TOM','TOM':'TOM','CTY':'CTY'}
naam={};idx={};bron=[]
def doe(k,f):
    if f in naam:
        if naam[f]:idx[k]=naam[f]
        return
    p=B+'/uit/'+re.sub(r'\W+','_',f)+'.webp';naam[f]=None
    if not os.path.exists(p) or f not in I:return
    a=Image.open(p).convert('RGBA');al=a.getchannel('A');L=ImageStat.Stat(a.convert('L'),al.point(lambda v:255 if v>128 else 0)).mean[0]
    if L>205 or a.width<24:return
    a.save(D+k.lower()+'.webp',quality=84,method=6);naam[f]=idx[k]=k.lower();bron.append({'maatschappij':k,'bestand':f,'licentie':I[f][1],'maker':I[f][2],'link':'https://commons.wikimedia.org/wiki/File:'+quote(f.replace(' ','_'))})
for k in sorted(K):doe(k,K[k])
for a,b in ALS.items():
    if b in idx and a not in idx:idx[a]=idx[b]
json.dump(idx,open(D+'index.json','w'),separators=(',',':'));json.dump(bron,open(D+'bronnen.json','w'),indent=1,ensure_ascii=False);print(len(idx),len(bron),sum(os.path.getsize(f) for f in glob.glob(D+'*.webp'))//1024,'KB')
