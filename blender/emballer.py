"""Prépare le dossier « nature » du jeu : images webp et formes.js.  python emballer.py <dossier du jeu>"""
import json,os,sys
import numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
O='sortie/';C=sys.argv[1]+'/nature/';os.makedirs(C,exist_ok=True)
def bord(a,vu,n=24):# prolonge la couleur sous le vide : pas de liseré sombre en réduisant
    a=a.astype(np.float32).copy();vu=vu.copy()
    for _ in range(n):
        s=np.zeros_like(a);k=np.zeros(vu.shape,np.float32)
        for d,x in((1,0),(-1,0),(1,1),(-1,1)):m=np.roll(vu,d,x);s+=np.roll(a,d,x)*m[...,None];k+=m
        q=(~vu)&(k>0);a[q]=s[q]/k[q][:,None];vu|=q
    return a.astype(np.uint8)
def bois(n,q=76,r=72):b=np.array(Image.open(O+n+'-bois.png'));Image.fromarray(bord(b,b.sum(2)>6,40)).save(C+n+'-bois.webp',quality=q,method=6);Image.open(O+n+'-relief.png').save(C+n+'-relief.webp',quality=r,method=6)
def atlas(F,n,t=512,q=70):
    M=np.zeros((t*((len(F)+1)//2),t*2,4),np.uint8)
    for i,f in enumerate(F):
        a=np.array(Image.open(O+f+'.png').resize((t,t),Image.LANCZOS));v=a[...,3]>60;c=bord(a[...,:3],v,30);c[~(v|(c.sum(2)>0))]=a[...,:3][v].mean(0);y,x=i//2*t,i%2*t;M[y:y+t,x:x+t,:3]=c;M[y:y+t,x:x+t,3]=a[...,3]
    Image.fromarray(M).save(C+n+'.webp',quality=q,alpha_quality=70,method=6,exact=True)
T=[lambda n=n:bois(n) for n in('pin','cerisier','erable','roches','lanternes')]
T+=[lambda:atlas(['r0','r1','r2','r3'],'pin-aiguilles'),lambda:atlas(['n0','n1','n2','r3'],'pin-neige'),lambda:atlas(['nenuphar0','nenuphar1'],'nenuphar',256),lambda:atlas(['bambou0','bambou1'],'bambou'),lambda:atlas(['herbe0','herbe1','herbe2','herbe3'],'herbe')]
T+=[lambda s=s,d=d:atlas([s+str(i) for i in range(4)],d) for s,d in(('pl-feuille','cerisier-feuille'),('pl-roux','cerisier-roux'),('pl-fleur','cerisier-fleur'),('pl-nu','cerisier-nu'),('pl-nu-neige','cerisier-nu-neige'),('er-feuille','erable-feuille'),('er-roux','erable-roux'),('nu','nu'),('nu-neige','nu-neige'),('azalee','azalee'))]
T+=[lambda:Image.open(O+'tapis0.png').convert('RGB').save(C+'azalee-bois.webp',quality=80,method=6),lambda:Image.open(O+'tapis-n.png').convert('RGB').save(C+'azalee-relief.webp',quality=78,method=6)]
with ThreadPoolExecutor(4) as e:[f.result() for f in [e.submit(t) for t in T]]
F={n:json.load(open(O+n+'.json')) for n in('pin','cerisier','erable','roches','lanternes')}
open(C+'formes.js','w').write('/* Le jardin modélisé, sculpté et cuit dans Blender (voir nature.js). E : échelle ; p, o, u, i : positions, normales, uv, triangles ; r : attaches du feuillage */\nNATURE.formes='+json.dumps(F,separators=(',',':'))+';\n')
s=0
for f in sorted(os.listdir(C)):k=os.path.getsize(C+f)//1024;s+=k;print(f,k,end=' · ')
print('\n',s,'Ko')
