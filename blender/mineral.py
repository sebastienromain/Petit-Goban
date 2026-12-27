"""Roches et lanternes. python mineral.py roches|lanternes [texture]
   Roches : schiste du château de Nijō et du Ryōgen-in, dressées, couchées, fendues selon leur feuilletage.
   Lanternes : Kasuga (fût cylindrique cerclé, chambre du feu ajourée, crosses de fougère, bouton de lotus) et Yukimi (trois pieds, toit large)."""
from atelier import *
import atelier as at
quoi=sys.argv[1];TX=int(sys.argv[2]) if len(sys.argv)>2 else 1024;S=ouvrir(2);R=graine(5)
def assembler(HA,BA,seuil=1.15,marge=.006):
    """toutes les pièces dans une même image, écartées pour ne pas se masquer ; chacune garde sa plage de triangles"""
    for i,(h,b) in enumerate(zip(HA,BA)):
        for o in(h,b):o.data.transform(__import__('mathutils').Matrix.Translation((i*60,0,0)))
        choisir([b],b);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=seuil,island_margin=.004,area_weight=.3);bpy.ops.object.mode_set(mode='OBJECT')
    n=[len(b.data.polygons) for b in BA];choisir(BA,BA[0]);bpy.ops.object.join();choisir(HA,HA[0]);bpy.ops.object.join()
    choisir([BA[0]],BA[0]);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT');emballer_uv(BA[0],marge);return n
def separer(ba,n,k=1):
    p,ln,uv=coins_uv(ba);o=[];a=0
    for i,m in enumerate(n):q=p[a*3:(a+m)*3].copy();q[:,0]-=i*60;o.append((q,ln[a*3:(a+m)*3],uv[a*3:(a+m)*3]));a+=m
    return o
if quoi=='roches':
    # azimut, pente, distance de chaque face ; q : vivacité des arêtes ; f : axe du feuilletage ; h : hauteur pour une demi-largeur de 1
    RO=[(20,[.92,.16,.34],2.4,[[.1,.10,.86],[3.0,.20,.74],[1.45,.13,.84],[-1.6,.08,.86],[.85,.16,.92],[2.3,.20,.93],[-.8,.1,.98],[-2.4,.16,.92],[.25,1.12,.72],[2.7,.86,.93],[1.7,.78,.95]]),
     (18,[.20,.93,.28],.85,[[0,.16,.98],[3.14,.42,.90],[1.57,.36,.88],[-1.57,.25,.92],[.8,.22,1.02],[2.35,.30,1.0],[-.8,.2,1.04],[-2.3,.3,1.02],[.4,1.32,.90],[3.0,.98,.99],[1.4,.95,1.02]]),
     (20,[.52,.72,.44],1.3,[[0,.60,.63],[3.3,.50,.68],[1.5,.52,.66],[-1.5,.55,.66],[.75,.30,.86],[2.4,.34,.84],[-.8,.3,.9],[-2.3,.3,.9],[.5,1.0,.90]]),
     (24,[.90,.12,.40],1.3,[[.15,.03,.90],[3.2,.06,.84],[1.4,.05,.86],[-1.6,0,.9],[.9,.05,.96],[2.5,.06,.94],[-.9,.0,1.],[-2.3,.05,.98],[.6,1.46,.95],[2.6,1.05,1.10]]),
     (5,[.4,.8,.45],.62,[[0,.1,1.06],[3.14,.15,1.02],[1.57,.2,1.04],[-1.57,.1,1.05],[.5,1.4,1.0],[2.2,.7,1.04],[-.9,.6,1.08],[4,.6,1.06]])]
    HA=[];BA=[];HT=[]
    for i,(q,f,ht,P) in enumerate(RO):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=8 if i<4 else 7,radius=1);ob=bpy.context.object;n=lire(ob.data);W=c([[np.cos(a)*np.cos(b)/l,np.sin(b)/l,np.sin(a)*np.cos(b)/l] for a,b,l in P+[[0,-1.57,.42]]]);r=(np.maximum(0,n@W.T)**q).sum(1)**(-1/q);E=4. # taille réelle : quatre unités de demi-largeur
        co=(n*r[:,None])*[E,E*ht,E];poser(ob,co);no=lire(ob.data,'n').copy();f=c(f)/np.linalg.norm(f);s=co@f;t=co-s[:,None]*f
        ga=np.stack([bruit(co*.55+i*7,k) for k in(1,2,3)],1)-.5
        # feuillets : des bancs d'épaisseur inégale, dont la tranche s'effrite
        b=s*1.05+ga[:,0]*1.0+bruit(t*.5,4)*.7;j=np.floor(b);u=b-j;ban=hh(j,j*0+i,j*0)+0.;jo=1-smo(0,.13,np.minimum(u,1-u))
        # cassures : chaque éclat a laissé une face presque plane, légèrement basculée, à deux échelles
        def eclats(n,ec,pl,sd):
            r_=np.random.default_rng(sd+i*9);p=r_.uniform(co.min(0)-.5,co.max(0)+.5,(n,3));e=co+ga*ec*.35;k=np.array([1.,.45,1.]);dd,ix=cKDTree(p*k).query(e*k,k=2,workers=3);v=r_.normal(size=(n,3));v-=f*(v@f)[:,None]*.6;return ((e-p[ix[:,0]])*v[ix[:,0]]).sum(1)*pl+r_.uniform(-1,1,n)[ix[:,0]]*pl*.5,smo(.0,.16,dd[:,1]-dd[:,0]),r_.random(n)[ix[:,0]]
        e1,c1,I=eclats(46,1.1,.17,1);e2,c2,J=eclats(420,.8,.10,2)
        gr=bruit(co*.7,8)*.5+bruit(co*1.6,9)*.3+bruit(co*3.6,10)*.2;fn=bruit(co*9.,11)*.6+bruit(co*19.,12)*.4;ar=.30 if i==4 else 1.;trn=smo(.25,.85,1-np.abs(no@f))
        # quelques vraies fentes, longues, dans le sens des bancs
        z=np.abs(bruit(np.stack([s*.55,t[:,0]*.10,t[:,2]*.10],1)+ga*.35+i*5,13)-.5);fe=1-smo(.004,.022,z)*1.;fe*=smo(.45,.6,bruit(co*.35,7))*trn
        d=(gr-.5)*.34+ar*(np.clip(e1,-.55,.5)+np.clip(e2,-.22,.2)+.34*(ban-.5)*trn-.12*jo*trn*bruit(co*.9,14)-.30*fe)+(fn-.5)*.055
        poser(ob,co+no*d[:,None]);n2=lire(ob.data,'n');y=co[:,1]
        w=smo(.40,.72,bruit(co*.45,15)*.6+bruit(co*1.7,16)*.4);col=mx(c([.125,.138,.142])[None],c([.205,.215,.205])[None],np.clip(gr*1.6-.35+(ban-.5)*.5,0,1));col=mx(col,c([.255,.205,.145])[None],w*.55);col*=((.80+.34*I)*(.86+.26*J)*(.66+.62*fn))[:,None];col=mx(col,c([.038,.036,.032])[None],np.clip(np.maximum(jo*trn*bruit(co*.9,14)*.75*ar,fe*ar),0,.9)*.85)
        qv=np.abs(bruit(np.stack([s*.7,t[:,0]*.25,t[:,2]*.25],1)+ga*1.1,17)-.5);col=mx(col,c([.50,.50,.47])[None],smo(.020,.004,qv)*(bruit(co*.4,18)>.56)*ar*.8) # veine de quartz
        li=smo(.60,.68,bruit(co*.75,19)*.55+bruit(co*2.9,20)*.45)*smo(-.3,.4,n2[:,1]);col=mx(col,(c([.40,.42,.36])[None]*(.7+.6*fn)[:,None]),li*.80);lj=smo(.70,.74,bruit(co*1.5,21)*.6+bruit(co*5,22)*.4);col=mx(col,c([.42,.27,.075])[None],lj*.55)
        # la coulure sombre sous les replats, l'humidité du pied, la mousse où l'eau s'arrête
        col*=(.52+.48*smo(-.5,.6,n2[:,1]+.35))[:,None];pi=smo(1.1,-.9,y+(bruit(co*1.1,23)-.5)*1.6);col*=(1-.45*pi)[:,None];mo=np.clip(smo(.55,.95,n2[:,1]+(bruit(co*.8,24)-.5)*1.1)*smo(.46,.62,bruit(co*.5,25)+.06*(ht<1))+pi*smo(.05,.75,n2[:,1]+.25+(bruit(co*1.3,27)-.5)*1.3)*.9,0,1);tx=.45+1.1*bruit(co*7.,26);col=mx(col,c([.072,.112,.026])[None]*tx[:,None],mo*.92)
        couleur(ob.data,np.clip(col,0,1));poser(ob,lire(ob.data)+n2*(mo*(.05+.10*tx))[:,None]);b=alleger(ob,1300 if i<4 else 500);HA.append(ob);BA.append(b);HT.append(ht*E)
    dit('sculptées');n=assembler(HA,BA);N,K,A=cuire(HA[0],BA[0],TX,.35,1.1,3.,20);images('roches',N,K,A);o={'E':[],'m':[]}
    # version allégée pour la berge : mêmes images
    bb=objet('b2',BA[0].data.copy());G=separer(BA[0],n);PA=[]
    for i,(p,l,u) in enumerate(G):
        q=p/[4.,HT[i],4.];l=l*[4.,HT[i],4.];l/=np.linalg.norm(l,axis=1)[:,None];PA.append(paquet([(q,l,u)]))
    PB=[];a=0
    for i,k in enumerate(n):# un maillage réduit par pièce, l'uv suit
        m=bpy.data.meshes.new('r');p,l,u=G[i];m.from_pydata(p.tolist(),[],[(3*j,3*j+1,3*j+2) for j in range(k)]);w=m.uv_layers.new(name='uv');w.data.foreach_set('uv',u.astype(np.float32).ravel());ob=objet('r',m);q=ob.modifiers.new('w','WELD');q.merge_threshold=.0005;q=ob.modifiers.new('d','DECIMATE');q.ratio=320/k;q.delimit={'UV'};q=ob.modifiers.new('t','TRIANGULATE');fige(ob);ob.data.shade_smooth();p,l,u=coins_uv(ob);l=l*[4.,HT[i],4.];l/=np.linalg.norm(l,axis=1)[:,None];PB.append(paquet([(p/[4.,HT[i],4.],l,u)]))
    ecrire('roches',{'g':PA,'p':PB})
else:
    M4=__import__('mathutils').Matrix
    def tour(H,cot,mod=None,ph=0.):
        """solide de révolution à cot côtés ; mod(angle, rayon, hauteur, rang) peut le sculpter"""
        n=cot if cot>12 else cot*8;V=[];F=[];m=len(H)
        for j,(r,y) in enumerate(H):
            for i in range(n):
                a=i/n*6.28319+ph;R1=r
                if cot<=12:w=6.28319/cot;b=((a-ph)%w)-w/2;R1=r*np.cos(w/2)/np.cos(b)
                Y=y
                if mod:R1,Y=mod(a-ph,R1,y,j)
                V.append((np.sin(a)*R1,Y,np.cos(a)*R1))
        for j in range(m-1):
            for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
        F+=[tuple(range(n))[::-1],tuple((m-1)*n+i for i in range(n))];me=bpy.data.meshes.new('t');me.from_pydata(V,[],F);me.validate();return objet('t',me)
    def percer(o,outils):
        for t in outils:q=o.modifiers.new('b','BOOLEAN');q.operation='DIFFERENCE';q.object=t;q.solver='EXACT'
        fige(o);[bpy.data.objects.remove(t) for t in outils];return o
    def boite(x,y,z,a,l,h,p):bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.data.transform(M4.Diagonal((l,h,p,1)));o.data.transform(M4.Translation((x,y,z)));o.data.transform(M4.Rotation(a,4,'Y'));return o
    def rond(y,z,a,r,p):bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=p);o=bpy.context.object;o.data.transform(M4.Translation((0,y,z)));o.data.transform(M4.Rotation(a,4,'Y'));return o
    def petales(n,f,haut=1):return lambda a,r,y,j:(r*(1+f*np.abs(np.cos(a*n/2))**.7-f*.5),y)
    def tore(x,y,z,a,R1,r):bpy.ops.mesh.primitive_torus_add(major_radius=R1,minor_radius=r,major_segments=28,minor_segments=12);o=bpy.context.object;o.data.transform(M4.Translation((x,y,z)));o.data.transform(M4.Rotation(a,4,'Y'));return o
    def crosses(a,r,y,j,r0=5.,r1=8.55,am=1.7):
        w=1.0472;b=(a%w)-w/2;co=max(0,abs(b)/.5236-.50)/.50;e=max(0,(r-r0)/(r1-r0));return r,y+co*co*e*am
    pi=np.pi
    # --- Kasuga
    k=[tour([(5.9,-2.5),(6.2,.3),(6.2,1.7),(5.7,2.2)],6),tour([(5.2,2.0),(5.0,2.9),(4.2,3.8),(3.0,4.5)],48,petales(16,.07)),tour([(2.62,4.2),(2.55,10),(2.42,16.8)],40)]+[tour([(r-.12,y-.42),(r+.18,y-.25),(r+.18,y+.25),(r-.12,y+.42)],40) for r,y in((2.72,4.85),(2.68,10.0),(2.68,10.75),(2.62,16.0))]
    k+=[tour([(2.6,16.3),(3.3,16.7),(4.5,17.4),(5.2,18.2)],48,petales(12,.10)),percer(tour([(5.5,18.0),(5.75,18.3),(5.75,19.5),(5.35,19.95)],6),[boite(0,18.95,5.05,i*pi/3+pi/6,3.7,.75,.35) for i in range(6)]),tour([(4.7,19.8),(4.6,20.5)],6)]
    ch=tour([(4.35,20.3),(4.35,25.2)],6);inn=tour([(3.62,20.9),(3.62,24.8)],6);ap=4.35*.866
    out=[inn]+[boite(0,22.85,ap,i*pi+pi/6,2.75,3.0,3) for i in(0,1)]+[rond(22.9,ap,pi/3+pi/6,1.35,3),rond(22.9,ap,4*pi/3+pi/6,1.35,3)]+[boite((q-1)*1.05,22.85,ap,i*pi/3+pi/6,.62,2.9,3) for i in(2,5) for q in range(3)]
    k+=[percer(ch,out),tour([(4.4,24.7),(4.9,25.0),(6.6,25.25)],6),tour([(5.0,25.0),(7.2,25.5),(8.3,25.95),(8.55,26.6),(8.3,27.1),(7.2,27.8),(6.0,28.7),(5.0,29.8),(4.1,31.1),(3.3,32.3),(2.7,33.4),(2.4,34.2)],6,crosses)]
    for i in range(6):
        a=i*pi/3;k+=[tore(0,28.55,8.35,a,.78,.50),tore(0,28.65,8.35,a,.18,.34)]
        for t in np.linspace(0,1,9):q=8.3-5.6*t;bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.42-.12*t);o=bpy.context.object;o.data.transform(M4.Translation((0,27.9+t*5.4-.9*np.sin(pi*t),q)));o.data.transform(M4.Rotation(a,4,'Y'));k.append(o)
    k+=[tour([(2.2,33.8),(2.6,34.4),(2.5,34.8),(1.7,35.2)],40),tour([(1.6,35.0),(2.5,35.6),(2.75,36.2),(2.4,36.5)],40,petales(8,.12)),tour([(1.3,36.3),(2.0,36.9),(2.25,37.7),(2.0,38.6),(1.3,39.5),(.6,40.2),(.12,40.9)],32)]
    # --- Yukimi
    y=[]
    for i in range(3):
        a=i/3*2*pi+.5;Q,l=courbe([[2.0,6.6,0],[3.9,5.6,0],[5.1,3.4,0],[5.2,1.2,0],[6.0,-1.2,0]],26);Q=np.stack([Q[:,0]*np.cos(a),Q[:,1],Q[:,0]*np.sin(a)],1);t=np.linspace(0,1,26);y.append(objet('p',tubes([(Q,1.15-.22*np.sin(pi*t)+.10*(t>.9),l)],14)))
    y+=[tour([(3.6,5.7),(4.4,6.1),(4.75,6.5),(4.75,7.3),(4.4,7.6)],6),percer(tour([(3.25,7.4),(3.25,12.0)],6),[tour([(2.72,7.9),(2.72,11.6)],6)]+[boite(0,9.75,2.8,i*pi/3+pi/6,1.75,2.6,2.2) for i in range(6)]),tour([(3.4,11.6),(5.2,11.9),(8.8,12.05),(9.5,12.35),(9.45,12.9),(8.3,13.5),(6.4,14.2),(4.4,14.85),(2.6,15.3),(2.0,15.5)],6,lambda a,r,y_,j:crosses(a,r,y_,j,6.,9.5,.75)),tour([(1.5,15.2),(1.9,15.6),(1.5,16.0)],32),tour([(1.0,15.8),(1.7,16.4),(1.8,17.0),(1.4,17.7),(.6,18.3),(.1,18.8)],32)]
    HA=[];BA=[];FO=[2.3,8.5];MA=[4400,2800]
    for g,L in enumerate((k,y)):
        choisir(L,L[0]);bpy.ops.object.join();ob=L[0];ob.modifiers.clear();q=ob.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.075;q=ob.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=7;fige(ob);dit('soudée',len(ob.data.vertices));co=lire(ob.data)+[g*31.,0,0];no=lire(ob.data,'n')
        F1,F2,I=cell(co*3.1);G1,G2,J=cell(co*.55);gr=bruit(co*.8,1)*.5+bruit(co*2.,2)*.5;fn=bruit(co*8.,3)
        # l'usure : le grain se creuse, les arêtes s'écornent, le temps arrondit
        d=(gr-.5)*.20+(fn-.5)*.07-.10*smo(.35,.05,F1)*(I>.72)-.16*smo(.30,.05,G1)*(J>.80);poser(ob,co-[g*31.,0,0]+no*d[:,None]);n2=lire(ob.data,'n');y_=co[:,1]
        col=mx(c([.255,.245,.225])[None],c([.375,.360,.335])[None],np.clip(gr*1.3-.1,0,1));col=mx(col,c([.085,.082,.080])[None],smo(.42,.25,F1)*(I<.26)*.75);col=mx(col,c([.56,.53,.50])[None],smo(.42,.25,F1)*(I>.80)*.55);col*=(.72+.5*fn)[:,None]
        # traînées noires, lichens blancs et verts, mousse sur ce qui regarde le ciel
        tr=smo(.46,.70,bruit(co*c([1.1,.16,1.1]),4)*.7+bruit(co*c([3.,.5,3.]),5)*.3);col=mx(col,c([.070,.068,.062])[None],np.clip(tr*.62+smo(.15,-.75,n2[:,1])*.45,0,.85));li=smo(.57,.66,bruit(co*.9,6)*.55+bruit(co*3.2,7)*.45);col=mx(col,c([.45,.47,.40])[None]*(.7+.6*fn)[:,None],li*.75);lv=smo(.56,.68,bruit(co*.6,8)*.6+bruit(co*2.2,9)*.4);col=mx(col,c([.17,.20,.10])[None],lv*.55)
        tx=.45+1.1*bruit(co*7.,10);mo=np.clip(smo(.45,.90,n2[:,1]+(bruit(co*.7,11)-.5)*.9)*smo(.36,.56,bruit(co*.5,12))+smo(2.6,.0,y_+(gr-.5)*3)*smo(-.3,.4,n2[:,1]+.25),0,1);col=mx(col,c([.075,.115,.027])[None]*tx[:,None],mo*.92);couleur(ob.data,np.clip(col,0,1));poser(ob,lire(ob.data)+n2*(mo*(.04+.13*tx))[:,None]);HA.append(ob);BA.append(alleger(ob,MA[g]))
    dit('sculptées');n=assembler(HA,BA,1.15,.004);N,K,A=cuire(HA[0],BA[0],TX,.18,.6,4.,32);images('lanternes',N,K,A);ecrire('lanternes',{'g':[paquet([x]) for x in separer(BA[0],n)]})
