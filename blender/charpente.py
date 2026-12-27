"""Pin noir taillé en plateaux : la charpente et son écorce, modélisées et cuites dans Blender.
   python charpente.py [taille des textures] [triangles]   →  sortie/pin.js, sortie/pin-bois.png, sortie/pin-relief.png
   Repère du jeu : y vers le haut, origine au pied. D'après les pins de Ritsurin et du Kenroku-en : bras coudés, dessous visible, plateaux à dessous plat."""
import bpy,sys,json,base64,time,os
import numpy as np
from mathutils import Vector
from scipy.spatial import cKDTree
D=os.path.dirname(os.path.abspath(__file__));O=D+'/sortie/';TX=int(sys.argv[1]) if len(sys.argv)>1 else 1024;TR=int(sys.argv[2]) if len(sys.argv)>2 else 9000
R=np.random.default_rng(7);T0=time.time();dit=lambda *a:print('%5.1f s'%(time.time()-T0),*a,flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
S.render.engine='CYCLES';S.cycles.device='CPU';S.render.threads_mode='FIXED';S.render.threads=3
sol=json.load(open(D+'/sol.json'));H=np.array(sol['g']).reshape(49,49)-sol['py']
def terre(x,z):
    i=int(np.clip(round(x+24),0,48));j=int(np.clip(round(z+24),0,48));return H[j,i]
def courbe(P,n):
    """Catmull-Rom centripète, n points à pas égal"""
    P=[np.array(p,float) for p in P];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];L=[]
    for a,b,c,d in zip(P,P[1:],P[2:],P[3:]):
        t0=0;t1=t0+max(1e-4,np.linalg.norm(b-a))**.5;t2=t1+max(1e-4,np.linalg.norm(c-b))**.5;t3=t2+max(1e-4,np.linalg.norm(d-c))**.5
        for t in np.linspace(t1,t2,16,endpoint=False):
            A=(t1-t)/(t1-t0)*a+(t-t0)/(t1-t0)*b;B=(t2-t)/(t2-t1)*b+(t-t1)/(t2-t1)*c;C=(t3-t)/(t3-t2)*c+(t-t2)/(t3-t2)*d
            E=(t2-t)/(t2-t0)*A+(t-t0)/(t2-t0)*B;F=(t3-t)/(t3-t1)*B+(t-t1)/(t3-t1)*C;L.append((t2-t)/(t2-t1)*E+(t-t1)/(t2-t1)*F)
    L.append(P[-2]);L=np.array(L);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];u=np.linspace(0,s[-1],n);return np.stack([np.interp(u,s,L[:,k]) for k in range(3)],1),s[-1]
AX=[] # chaque axe : points, rayons, longueur
FIN=[]
def axe(P,r0,r1,puis=1.,n=None,fin=False,dos=0):
    Q,L=courbe(P,n or max(6,int(np.linalg.norm(np.diff(np.array(P,float),axis=0),axis=1).sum()/.35)));t=np.linspace(0,1,len(Q));r=r0+(r1-r0)*t**puis
    (FIN if fin else AX).append((Q,r,L));return Q,r
def coude(a,b,k,am,haut=0):
    """de a à b en ligne brisée : chaque taille d'autrefois a laissé un coude"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);l=np.cross(d/L,[0,1,0]);l/=max(.2,np.linalg.norm(l));sg=1 if R.random()<.5 else -1;P=[a]
    for i in range(1,k):
        u=(i+R.uniform(-.18,.18))/k;P.append(a+d*u+l*sg*am*L*R.uniform(.55,1)*np.sin(np.pi*min(1,u+.12))+np.array([0,(R.uniform(-.6,1.)*am*.75*L)+haut*np.sin(np.pi*u),0]));sg*=-1
    return P+[b]
# le tronc : il part vers l'eau, se reprend deux fois
tr=[[-.9,-1.6,0],[.3,1.2,.1],[2.5,4.3,.7],[4.7,8.0,1.1],[4.1,11.6,.6],[.6,14.6,-.4],[-2.9,17.6,-.6],[-3.1,21.2,.2],[-.9,24.2,.9],[2.0,27.3,.5],[2.3,30.8,-.1],[.7,34.2,.1],[1.2,36.6,0]]
TQ,TRr=axe(tr,2.75,.62,.80,150);TRr*=1+.42*np.exp(-np.linspace(0,1,150)*24)
def tronc(t):i=int(t*149);return TQ[i],TRr[i]
# racines d'assise, qui suivent le terrain puis plongent
for i in range(8):
    a=i/8*6.283+R.uniform(-.3,.3);l=R.uniform(4.6,8.2);c,s=np.cos(a),np.sin(a);w=R.uniform(-.35,.35);P=[[-.5+c*1.1,1.9+R.uniform(0,.8),s*1.1]]
    for u,e in((.36,.42),(.62,.12),(.85,-.18),(1,-.95)):
        x=-.4+(c-s*w*u)*(1.6+l*u);z=(s+c*w*u)*(1.6+l*u);P.append([x,terre(x,z)+e,z])
    axe(P,R.uniform(.85,1.15),.22,.8)
# plateaux : centre du dessous, rayon, naissance sur le tronc
PL=[[-15.8,13.2,1.6,8.4,.385],[17.6,15.6,2.4,9.6,.285],[-10.2,20.6,4.2,6.4,.53],[14.8,23.4,-2.6,7.6,.64],[-10.6,28.2,-2.0,7.2,.735],[11.2,31.0,1.8,6.2,.83],[-6.4,33.6,2.2,5.0,.90],[1.4,37.0,.2,7.0,.985],[5.8,18.6,7.0,4.6,.47]]
ANC=[] # attaches des rameaux : x,y,z,plateau,bord(0..1),hauteur dans le dôme(0..1)
for k,(x,y,z,r,t) in enumerate(PL):
    b,rt=tronc(t);C=np.array([x,y,z]);d=C-b;d[1]=0;cime=k==7;dl=max(1e-3,np.linalg.norm(d));u=d/dl if not cime else np.array([1.,0,0]);v=np.array([-u[2],0,u[0]])
    bout=C+u*r*.55 if not cime else C;P=coude(b,bout-[0,.5,0],2 if cime else 6 if dl>11 else 4,.02 if cime else .115,.5);rb=rt*(.92 if cime else .60)
    BQ,BR=axe(P,rb,max(.24,rb*.30),.85)
    # sous-dômes : le contour d'un plateau est fait de plusieurs coussins, pas d'un disque
    n=6 if r>7 else 5;LO=[(C+[0,r*.10,0],r*.60)]
    for i in range(n):a=i/n*6.283+R.uniform(-.35,.35)+k;q=r*R.uniform(.50,.66);LO.append((C+u*np.cos(a)*q+v*np.sin(a)*q*.86+[0,-r*.05+R.uniform(-.35,.35),0],r*R.uniform(.36,.50)))
    pts=[]
    for c,R1 in LO:
        for _ in range(500):
            a=R.uniform(0,6.283);q=np.sqrt(R.random());p=c+np.array([np.cos(a)*q*R1,R1*.40*np.sqrt(1-q*q*.96),np.sin(a)*q*R1])
            # sous un coussin voisin : inutile
            if any(np.hypot(p[0]-e[0],p[2]-e[2])<E1*.98 and p[1]<e[1]+E1*.40*np.sqrt(max(0,1-(np.hypot(p[0]-e[0],p[2]-e[2])/E1)**2*.96))-.45 for e,E1 in LO if e is not c):continue
            if all(np.linalg.norm((p-w[0])*[1,1.15,1])>1.72 for w in pts):pts.append((p,c,R1,q))
    # branches secondaires, une par coussin
    for c,R1 in LO:
        m=[w for w in pts if w[1] is c]
        if not m:continue
        dd=np.linalg.norm(BQ-(c-u*R1*.9),axis=1);dd[:int(len(BQ)*(.1 if cime else .34))]=99;j=int(dd.argmin());a=BQ[j];cb=c-[0,.25,0]
        if np.linalg.norm(cb-a)>1.2:SQ,SR=axe(coude(a,cb,3,.13),BR[j]*.68,.20,.9)
        else:SQ,SR=BQ[max(0,j-3):j+4],BR[max(0,j-3):j+4]
        # rameaux : chacun porte trois ou quatre bouquets
        reste=list(m);
        while reste:
            w=max(reste,key=lambda w:np.linalg.norm(w[0]-c));reste.sort(key=lambda q:np.linalg.norm(q[0]-w[0]));gr=reste[:4];reste=reste[4:]
            g=np.mean([q[0] for q in gr],0)-[0,.75,0];i=int((np.linalg.norm(SQ-(g*.45+c*.55-[0,.4,0]),axis=1)).argmin());AQ,_=axe(coude(SQ[i],g,3,.14),max(.17,SR[i]*.55),.13)
            for q in gr:
                e=AQ[-1] if R.random()<.6 else AQ[int(len(AQ)*.6)];axe([e,(e+q[0])/2+[0,-.22,0],q[0]],.115,.07,1,5,True);ANC.append([*q[0],k,q[3],(q[0][1]-c[1])/(R1*.4)])
dit(len(AX),'axes,',len(FIN),'brindilles,',len(ANC),'rameaux')
def tubes(A,c):
    V=[];F=[];o=0
    for Q,r,L in A:
        n=len(Q);d=np.gradient(Q,axis=0);d/=np.linalg.norm(d,axis=1)[:,None];N=np.cross(d[0],[.31,.2,.93]);N/=np.linalg.norm(N)
        for i in range(n):
            N=N-d[i]*N.dot(d[i]);N/=np.linalg.norm(N);B=np.cross(d[i],N)
            for j in range(c):h=j/c*6.28319;V.append(Q[i]+(N*np.cos(h)+B*np.sin(h))*r[i])
        V+=[Q[0]-d[0]*r[0]*.3,Q[-1]+d[-1]*r[-1]*.6]
        for i in range(n-1):
            for j in range(c):a=o+i*c+j;b=o+i*c+(j+1)%c;F.append((a,b,b+c,a+c))
        for j in range(c):F.append((o+n*c,o+(j+1)%c,o+j));F.append((o+n*c+1,o+(n-1)*c+j,o+(n-1)*c+(j+1)%c))
        o+=n*c+2
    m=bpy.data.meshes.new('t');m.from_pydata([tuple(v) for v in V],[],F);m.validate();return m
def objet(n,m):o=bpy.data.objects.new(n,m);S.collection.objects.link(o);return o
def fige(o):dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=m;return o
def lire(m,k='co',n=3):a=np.empty(len(m.vertices)*n,np.float32);(m.vertices if k=='co' else m.vertex_normals).foreach_get('co' if k=='co' else 'vector',a);return a.reshape(-1,n)
# soudure de toute la charpente en un seul volume : plus de tuyaux emboîtés, de vraies aisselles
ob=objet('haut',tubes(AX,14));q=ob.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=.085;q.use_smooth_shade=True;q=ob.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=5;fige(ob);dit('soudé',len(ob.data.vertices))
# --- écorce sculptée : plaques écailleuses, fissures profondes
def smo(a,b,v):v=np.clip((v-a)/(b-a),0,1);return v*v*(3-2*v)
def hh(*k):
    h=np.uint32(2166136261)
    for q in k:h=(h^q.astype(np.int64).astype(np.uint32))*np.uint32(16777619);h^=h>>np.uint32(13)
    h*=np.uint32(1274126177);return ((h^(h>>np.uint32(16)))&np.uint32(0xffffff)).astype(np.float32)/16777216.
np.seterr(over='ignore')
def bruit(p,g=0):
    i=np.floor(p);f=p-i;f=f*f*(3-2*f);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+hh(i[:,0]+a,i[:,1]+b,i[:,2]+c+g*57)*np.abs(1-a-f[:,0])*np.abs(1-b-f[:,1])*np.abs(1-c-f[:,2])
    return o
def cell(p):
    i=np.floor(p);F1=np.full(len(p),9.,np.float32);F2=F1.copy();I=np.zeros(len(p),np.float32)
    for a in(-1,0,1):
        for b in(-1,0,1):
            for c in(-1,0,1):
                x,y,z=i[:,0]+a,i[:,1]+b,i[:,2]+c;d=np.sqrt((x+.1+.8*hh(x,y,z)-p[:,0])**2+(y+.1+.8*hh(y,z,x+31)-p[:,1])**2+(z+.1+.8*hh(z,x,y+77)-p[:,2])**2)
                m=d<F1;F2=np.where(m,F1,np.minimum(F2,d));I=np.where(m,hh(x+5,y+9,z),I);F1=np.where(m,d,F1)
    return F1,F2,I
P=np.concatenate([a[0] for a in AX]);RR=np.concatenate([a[1] for a in AX]);TT=np.concatenate([np.gradient(a[0],axis=0) for a in AX]);TT/=np.linalg.norm(TT,axis=1)[:,None]
SS=np.concatenate([np.linspace(0,a[2],len(a[0]))+i*23.7 for i,a in enumerate(AX)]);co=lire(ob.data);no=lire(ob.data,'n')
d,ix=cKDTree(P).query(co,k=10,workers=3);ix=np.take_along_axis(ix,(d/RR[ix]).argmin(1)[:,None],1)[:,0]
rel=co-P[ix];al=(rel*TT[ix]).sum(1);lat=rel-TT[ix]*al[:,None];s=SS[ix]+al;r=RR[ix];pl=.30+.40*np.sqrt(r) # largeur d'une plaque
nz=np.stack([bruit(co*1.7,1),bruit(co*1.7,2),bruit(co*1.7,3)],1)-.5
# plaques allongées dans le sens du bois, aux bords déchirés ; les fissures s'ouvrent ici, se referment là
nz2=np.stack([bruit(co*[.8,.45,.8],21),bruit(co*[.8,.45,.8],22),bruit(co*[.8,.45,.8],23)],1)-.5
qp=np.stack([lat[:,0],s*.27,lat[:,2]+lat[:,1]*.8],1)/pl[:,None]+nz*1.15+nz2*1.4
F1,F2,I=cell(qp);G1,G2,J=cell(qp*2.3+5);ouv=bruit(co*1.1,24)
fis=smo(.0,.10+.55*ouv,F2-F1)*(.72+.28*smo(0,.25,G2-G1));I=np.clip(I*.7+J*.3,0,1);ec=np.abs(bruit(co*[3.,7.,3.]*1.1,4)-.5)*2;fin=bruit(co*[11.,5.,11.],5);gros=bruit(co*.33,6)
h=fis*(.62+.38*I)+.22*(1-ec)*fis+.10*fin;co2=co+no*((h-.62)*.20*np.minimum(1.25,r**.62)+(bruit(co*.8,8)-.5)*.30*np.minimum(1,r*.5))[:,None]
ob.data.vertices.foreach_set('co',co2.astype(np.float32).ravel());ob.data.update()
c=np.array
mx=lambda a,b,k:a+(b-a)*k[:,None]
col=mx(c([.205,.150,.115])[None],c([.200,.182,.165])[None],np.clip(gros*1.5+I*.5-.5,0,1))*(.62+.55*fin+.30*I)[:,None]
col=mx(col,c([.235,.120,.070])[None],smo(.35,.9,I)*smo(.55,.9,ec)*.35)
col=mx(c([.040,.028,.021])[None],col,.10+.90*fis)
g=np.array([terre(a,b) for a,b in zip(co[:,0],co[:,2])]);haut=co[:,1]-g
li=smo(.56,.70,bruit(co*.62,9)*.62+bruit(co*2.6,10)*.38)*fis*smo(.35,1.2,r)*.60;col=mx(col,c([.300,.320,.260])[None]*(.7+.6*fin)[:,None],li)
mo=smo(5.2,.2,haut+(bruit(co*.9,11)-.5)*6)*smo(-.35,.55,no[:,1]+.25)*.86;col=mx(col,(c([.070,.110,.026])[None]*(.55+1.0*fin)[:,None]),mo)
# brindilles : écorce lisse, trop fines pour des plaques
def couleur(m,C):a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype(np.float32).ravel())
couleur(ob.data,np.clip(col,0,1));dit('écorce sculptée')
fi=objet('fin',tubes(FIN,8));f=lire(fi.data);couleur(fi.data,c([.150,.105,.076])[None]*(.6+.8*bruit(f*6.))[:,None])
# --- version légère : la silhouette d'abord
ba=objet('bas',ob.data.copy());q=ba.modifiers.new('d','DECIMATE');nf=len(FIN)*3*2*2;q.ratio=(TR-nf)/(len(ba.data.polygons)*2);q.use_collapse_triangulate=True;fige(ba)
fb=objet('finbas',tubes([(Q[[0,2,4]],r[[0,2,4]],L) for Q,r,L in FIN],3))
# les bouts d'une brindille ne se voient pas : inutile de les fermer
import bmesh
bm=bmesh.new();bm.from_mesh(fb.data);bm.faces.ensure_lookup_table();n=3*2+6;bmesh.ops.delete(bm,geom=[f for i,f in enumerate(bm.faces) if i%n>=6],context='FACES');bm.to_mesh(fb.data);bm.free()
def choisir(L,a):bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in L];bpy.context.view_layer.objects.active=a
for o in(ba,ob,fb):o.data.shade_smooth()
q=ba.modifiers.new('t','TRIANGULATE');fige(ba);dit('léger',len(ba.data.polygons),'triangles,',len(ba.data.vertices),'sommets')
# patron : chaque branche déroulée comme un cylindre, le tronc en trois manchons
m=ba.data;nl=len(m.loops);vi=np.empty(nl,np.int32);m.loops.foreach_get('vertex_index',vi);p=lire(m);nf0=nl//3;ce=p[vi].reshape(-1,3,3);cf=ce.mean(1)
BR=np.concatenate([np.full(len(a[0]),i) for i,a in enumerate(AX)]);NN=[]
for Q,_,_ in AX:
    dd=np.gradient(Q,axis=0);dd/=np.linalg.norm(dd,axis=1)[:,None];N=np.cross(dd[0],[.31,.2,.93]);N/=np.linalg.norm(N)
    for t in dd:N=N-t*N.dot(t);N/=np.linalg.norm(N);NN.append(N.copy())
NN=np.array(NN);BB=np.cross(TT,NN);ar=cKDTree(P)
d,ix=ar.query(cf,k=14);ix=np.take_along_axis(ix,(d/RR[ix]).argmin(1)[:,None],1)[:,0];bf=BR[ix]
UV=np.empty((nf0,3,2));CH=np.empty(nf0,int)
for b in np.unique(bf):
    f=np.where(bf==b)[0];w=np.where(BR==b)[0];t=cKDTree(P[w])
    def cyl(x):
        k=w[t.query(x)[1]];rl=x-P[k];a=(rl*TT[k]).sum(1);return SS[k]-b*23.7+a,np.arctan2((rl*BB[k]).sum(1),(rl*NN[k]).sum(1)),RR[k]
    sc,tc,rc=cyl(cf[f]);sv,tv,rv=cyl(ce[f].reshape(-1,3));tv=tv.reshape(-1,3);tv=tc[:,None]+(tv-tc[:,None]+np.pi)%(2*np.pi)-np.pi;rm=np.maximum(.16,rv.reshape(-1,3));UV[f]=np.stack([tv*rm,sv.reshape(-1,3)],2);CH[f]=b*10+(sc//(13 if b==0 else 9)).astype(int)
z=1
for i,h in enumerate(np.unique(CH)):UV[CH==h]+=[(i%20)*40,(i//20)*40] # à part, pour que Blender y voie des pièces distinctes
uvl=m.uv_layers.new(name='uv');uvl.data.foreach_set('uv',(UV.reshape(-1,2)/900).astype(np.float32).ravel())
choisir([ba],ba);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=.003,rotate=True);bpy.ops.object.mode_set(mode='OBJECT');uvl=ba.data.uv_layers.active
q=np.empty(nl*2,np.float32);uvl.data.foreach_get('uv',q);q=q.reshape(-1,2);print('occupation',q.min(0),q.max(0));q[:,1]=.02+q[:,1]*.98;uvl.data.foreach_set('uv',q.ravel());dit('déplié',len(np.unique(CH)),'pièces')
# --- cuisson : relief, couleur, lumière du ciel retenue dans les creux
mh=bpy.data.materials.new('h');mh.use_nodes=True;nt=mh.node_tree;nt.nodes.clear();at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='Col';em=nt.nodes.new('ShaderNodeEmission');ou=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(at.outputs[0],em.inputs[0]);nt.links.new(em.outputs[0],ou.inputs[0]);ob.data.materials.clear();ob.data.materials.append(mh)
mb=bpy.data.materials.new('b');mb.use_nodes=True;nb=mb.node_tree;ti=nb.nodes.new('ShaderNodeTexImage');nb.nodes.active=ti;ba.data.materials.clear();ba.data.materials.append(mb)
def cuire(nom,ty,sp,**k):
    im=bpy.data.images.new(nom,TX,TX,float_buffer=True);im.colorspace_settings.name='Non-Color';ti.image=im;S.cycles.samples=sp;choisir([ob,ba],ba)
    bpy.ops.object.bake(type=ty,use_selected_to_active=True,cage_extrusion=.16,max_ray_distance=.5,margin=14,**k);a=np.empty(TX*TX*4,np.float32);im.pixels.foreach_get(a);dit('cuit',nom);return a.reshape(TX,TX,4)[::-1,:,:3]
w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=2.2
N=cuire('relief','NORMAL',4,normal_space='TANGENT');K=cuire('couleur','EMIT',4);A=cuire('ao','AO',24)[:,:,:1]
from PIL import Image
srgb=lambda x:np.where(x<.0031308,x*12.92,1.055*np.clip(x,1e-6,1)**(1/2.4)-.055)
A=np.repeat(A,3,2);b0=int(TX*.014);bd=np.linspace(0,1,TX);K[-b0:]=np.array([.120,.082,.058])*(.7+.6*bruit(np.c_[bd*90,bd*0,bd*0])[None,:,None]);A[-b0:]=1;N[-b0:]=[.5,.5,1]
sv=lambda a,n:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(O+n)
sv(srgb(np.clip(K*(.22+.78*A),0,1)),'pin-bois.png');sv(N,'pin-relief.png')
# --- export : position 16 bits, normale 8 bits, uv 16 bits
def coins(m,uv=None):
    nl=len(m.loops);vi=np.empty(nl,np.int32);m.loops.foreach_get('vertex_index',vi);ln=np.empty(nl*3,np.float32);m.corner_normals.foreach_get('vector',ln);p=lire(m)[vi]
    if uv is None:# brindilles : une bande commune
        uv=np.c_[(p[:,0]*.37+p[:,2]*.21)%1,np.full(nl,.006)]
        for t in range(0,nl,3):uv[t:t+3,0]=uv[t,0]+np.array([0,.004,.008])*(uv[t,0]<.9)
    return p,ln.reshape(-1,3),uv
q=fb.modifiers.new('t','TRIANGULATE');fige(fb)
u0=np.empty(len(ba.data.loops)*2,np.float32);ba.data.uv_layers.active.data.foreach_get('uv',u0);G=[coins(ba.data,u0.reshape(-1,2)),coins(fb.data)];p,ln,uv=[np.concatenate([g[k] for g in G]) for k in range(3)];nl=len(p)
E=float(np.abs(p).max());q=np.c_[np.round(p/E*32767),np.round(ln*127),np.round(np.clip(uv,0,1)*65535)].astype(np.int32);U,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.ravel()
b6=lambda a:base64.b64encode(a.tobytes()).decode()
an=np.array(ANC);X=an[:,:3];om=[]
for x in X:dv=X-x;om.append(((np.hypot(dv[:,0],dv[:,2])<3.2)&(dv[:,1]>.7)).sum())
an=np.c_[an,np.exp(-.13*np.array(om))]
json.dump({'E':E,'n':len(U),'p':b6(U[:,:3].astype('<i2')),'o':b6(U[:,3:6].astype('i1')),'u':b6(U[:,6:8].astype('<u2')),'i':b6(inv.astype('<u2')),'r':[[round(float(v),2) for v in a] for a in an]},open(O+'pin.json','w'),separators=(',',':'))
assert len(U)<65536;dit('écrit :',len(U),'sommets,',nl//3,'triangles,',os.path.getsize(O+'pin.json')//1024,'Ko')
if 'blend' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=O+'pin.blend')
