# Opstartbeelden voor iOS, zodat er bij het openen geen witte flits is
from PIL import Image,ImageDraw
import numpy as np,os,re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));os.makedirs('icoon/start',exist_ok=True)
M=[(440,956,3),(430,932,3),(428,926,3),(420,912,3),(414,896,3),(414,896,2),(402,874,3),(393,852,3),(390,844,3),(375,812,3),(414,736,3),(375,667,2),(320,568,2),(1032,1376,2),(1024,1366,2),(834,1210,2),(834,1194,2),(834,1112,2),(820,1180,2),(810,1080,2),(768,1024,2),(744,1133,2)]
IC={'licht':Image.open('icoon/1024.png').convert('RGB'),'donker':Image.open('icoon/donker-1024.png').convert('RGB')};L=[]
def beeld(w,h,r,k,naam,ic):
    s=int(112*r);a=np.linspace(-1,1,s*2);x,y=np.meshgrid(a,a);m=Image.fromarray(((abs(x)**5+abs(y)**5)<=1).astype('uint8')*255).resize((s,s),Image.LANCZOS);o=Image.new('RGB',(w*r,h*r),k);o.paste(ic.resize((s,s),Image.LANCZOS),((w*r-s)//2,(h*r-s)//2),m);o.quantize(128,dither=0).save(naam,optimize=True)
for w,h,r in M:
    for t,k in(('licht','#bfe0f4'),('donker','#07131d')):
        for o,(a,b) in(('portrait',(w,h)),)+((('landscape',(h,w)),) if w>=744 else ()):
            n=f'icoon/start/{t}-{a}x{b}@{r}.png';beeld(a,b,r,k,n,IC[t]);L.append(f'<link rel="apple-touch-startup-image" media="(prefers-color-scheme:{"dark" if t=="donker" else "light"}) and (device-width:{w}px) and (device-height:{h}px) and (-webkit-device-pixel-ratio:{r}) and (orientation:{o})" href="{n}">')
s=open('index.html').read();s=re.sub(r'<!--start-->.*?<!--/start-->','',s,flags=re.S);s=s.replace('</head>','<!--start-->'+''.join(L)+'<!--/start--></head>');open('index.html','w').write(s);print(len(L),'beelden')
