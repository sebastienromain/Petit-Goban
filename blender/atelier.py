"""L'atelier : outils communs à tous les modèles du jardin. Repère du jeu : y vers le haut, origine au pied, 1 unité pour 10 cm environ."""
import bpy,bmesh,sys,json,base64,time,os
import numpy as np
from mathutils import Vector
from scipy.spatial import cKDTree
D=os.path.dirname(os.path.abspath(__file__));O=D+'/sortie/';T0=time.time();dit=lambda *a:print('%5.1f s'%(time.time()-T0),*a,flush=True)
c=np.array
def ouvrir(fils=3):
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.render.threads_mode='FIXED';S.render.threads=fils;return S
R=np.random.default_rng(7)
def graine(n):
    global R;R=np.random.default_rng(n);return R
AX=[];FIN=[]
def courbe(P,n):
    """Catmull-Rom centripète, n points à pas égal"""
    P=[np.array(p,float) for p in P];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];L=[]
    for a,b,c,d in zip(P,P[1:],P[2:],P[3:]):
        t0=0;t1=t0+max(1e-4,np.linalg.norm(b-a))**.5;t2=t1+max(1e-4,np.linalg.norm(c-b))**.5;t3=t2+max(1e-4,np.linalg.norm(d-c))**.5
        for t in np.linspace(t1,t2,16,endpoint=False):
            A=(t1-t)/(t1-t0)*a+(t-t0)/(t1-t0)*b;B=(t2-t)/(t2-t1)*b+(t-t1)/(t2-t1)*c;C=(t3-t)/(t3-t2)*c+(t-t2)/(t3-t2)*d
            E=(t2-t)/(t2-t0)*A+(t-t0)/(t2-t0)*B;F=(t3-t)/(t3-t1)*B+(t-t1)/(t3-t1)*C;L.append((t2-t)/(t2-t1)*E+(t-t1)/(t2-t1)*F)
    L.append(P[-2]);L=np.array(L);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];u=np.linspace(0,s[-1],n);return np.stack([np.interp(u,s,L[:,k]) for k in range(3)],1),s[-1]
def axe(P,r0,r1,puis=1.,n=None,fin=False,dos=0):
    Q,L=courbe(P,n or max(6,int(np.linalg.norm(np.diff(np.array(P,float),axis=0),axis=1).sum()/.35)));t=np.linspace(0,1,len(Q));r=r0+(r1-r0)*t**puis
    (FIN if fin else AX).append((Q,r,L));return Q,r
def coude(a,b,k,am,haut=0):
    """de a à b en ligne brisée : chaque taille d'autrefois a laissé un coude"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);l=np.cross(d/L,[0,1,0]);l/=max(.2,np.linalg.norm(l));sg=1 if R.random()<.5 else -1;P=[a]
    for i in range(1,k):
        u=(i+R.uniform(-.18,.18))/k;P.append(a+d*u+l*sg*am*L*R.uniform(.55,1)*np.sin(np.pi*min(1,u+.12))+np.array([0,(R.uniform(-.6,1.)*am*.75*L)+haut*np.sin(np.pi*u),0]));sg*=-1
    return P+[b]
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
mx=lambda a,b,k:a+(b-a)*k[:,None]
# ---------------------------------------------------------------- charpentes
def coloniser(att,P0,pas,tuer,voir,inertie=.35,vers=(0,0,0),tours=260,pa0=None):
    """La ramure pousse vers la lumière libre : chaque bourgeon va vers les points du houppier qu'aucune branche n'a encore atteints."""
    N=[np.array(p,float) for p in P0];pa=list(pa0) if pa0 is not None else [-1]+list(range(len(N)-1));di=[c([0,1,0.])]+[(N[i]-N[pa[i]])/(np.linalg.norm(N[i]-N[pa[i]])+1e-9) for i in range(1,len(N))];att=np.array(att);vers=c(vers,float);nf=[0]*len(N)
    for _ in range(tours):
        if not len(att):break
        T=np.array(N);d,ix=cKDTree(T).query(att);ok=d<voir
        if not ok.any():voir*=1.3;continue
        n0=len(N)
        for i in np.unique(ix[ok]):
            if nf[i]>3:continue
            v=att[ok][ix[ok]==i]-T[i];v/=np.linalg.norm(v,axis=1)[:,None];g=v.mean(0)+di[i]*inertie+vers+R.normal(0,.10,3);g/=np.linalg.norm(g);q=T[i]+g*pas;N.append(q);pa.append(i);di.append(g);nf[i]+=1;nf.append(0)
        N1=np.array(N[n0:])
        if not len(N1):break
        att=att[cKDTree(np.array(N)).query(att)[0]>tuer]
        if _%4==3:att=att[R.random(len(att))>.02]
    return np.array(N),np.array(pa)
def ramifier(N,pa,rb,rt,nt,plaf=None):
    """rayons (la section d'une branche vaut la somme de ce qu'elle porte), puis découpe en axes. nt : nœuds du tronc donnés d'avance"""
    n=len(N);ch=[[] for _ in range(n)]
    for i in range(1,n):ch[pa[i]].append(i)
    def ray(e):
        r=np.zeros(n)
        for i in range(n-1,-1,-1):r[i]=rt if not ch[i] else max(rt,sum(r[k]**e for k in ch[i])**(1/e))
        return r
    lo,hi=1.2,6.
    for _ in range(40):
        m=(lo+hi)/2
        if ray(m)[nt-1]>rb*.80:lo=m
        else:hi=m
    r=ray(m)
    if plaf is not None:
        for i in range(1,n):r[i]=max(rt,min(r[i],plaf.get(i,1e9),r[pa[i]] if i>=nt else 1e9))
    for i in range(nt):r[i]=max(r[i],rb*(1-.20*i/max(1,nt-1)))
    # les coudes s'adoucissent
    M=N.copy()
    for _ in range(2):
        L=M.copy()
        for i in range(1,n):
            if ch[i]:k=max(ch[i],key=lambda k:r[k]);L[i]=M[i]*.5+(M[pa[i]]+M[k])*.25
        M=L
    ax=[];pile=[(0,None)]
    while pile:
        i,p=pile.pop();P=[M[p]] if p is not None else [];Q=[min(r[p],r[i]*1.12)] if p is not None else []
        while True:
            P.append(M[i]);Q.append(r[i])
            if not ch[i]:break
            k=max(ch[i],key=lambda k:r[k]);pile+=[(q,i) for q in ch[i] if q!=k];i=k
        Q=np.array(Q)
        for _ in range(6 if p is None else 2):
            if len(Q)>4:Q[1:-1]=Q[1:-1]*.4+(Q[:-2]+Q[2:])*.3 # l'épaisseur ne change jamais d'un coup
        ax.append((np.array(P),Q))
    return ax,M,r,ch
def axes(L,fin=.2):
    """gros bois : à souder et à sculpter ; brindilles : laissées à part"""
    for P,q in L:
        if len(P)<2:continue
        k=int((q>=fin).sum()) # les rayons décroissent
        if k>1:Q,l=courbe(P[:k],max(4,int(k*3)));AX.append((Q,np.interp(np.linspace(0,k-1,len(Q)),np.arange(k),q[:k]),l))
        P,q=P[max(0,k-1):],q[max(0,k-1):]
        if len(P)>1:n=max(5,len(P)*2);Q,l=courbe(P,n);FIN.append((Q,np.interp(np.linspace(0,len(P)-1,n),np.arange(len(P)),q),l))
class Bois:pass
def souder(vox):
    B=Bois();ob=objet('haut',tubes(AX,14));q=ob.modifiers.new('r','REMESH');q.mode='VOXEL';q.voxel_size=vox;q.use_smooth_shade=True;q=ob.modifiers.new('s','SMOOTH');q.factor=.5;q.iterations=5;fige(ob);dit('soudé',len(ob.data.vertices))
    B.ob=ob;B.P=np.concatenate([a[0] for a in AX]);B.RR=np.concatenate([a[1] for a in AX]);B.TT=np.concatenate([np.gradient(a[0],axis=0) for a in AX]);B.TT/=np.linalg.norm(B.TT,axis=1)[:,None]+1e-9
    B.SS=np.concatenate([np.linspace(0,a[2],len(a[0]))+i*23.7 for i,a in enumerate(AX)]);B.co=lire(ob.data);B.no=lire(ob.data,'n')
    B.ar=cKDTree(B.P);d,ix=B.ar.query(B.co,k=10,workers=3);ix=np.take_along_axis(ix,(d/B.RR[ix]).argmin(1)[:,None],1)[:,0]
    rel=B.co-B.P[ix];al=(rel*B.TT[ix]).sum(1);B.lat=rel-B.TT[ix]*al[:,None];B.s=B.SS[ix]+al;B.r=B.RR[ix];return B
def couleur(m,C):a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype(np.float32).ravel())
def poser(ob,co):ob.data.vertices.foreach_set('co',co.astype(np.float32).ravel());ob.data.update()
def choisir(L,a):bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in L];bpy.context.view_layer.objects.active=a
def alleger(ob,n):
    ba=objet('bas',ob.data.copy());q=ba.modifiers.new('d','DECIMATE');q.ratio=n/(sum(len(p.vertices)-2 for p in ba.data.polygons));q.use_collapse_triangulate=True;q=ba.modifiers.new('t','TRIANGULATE');fige(ba)
    for o in(ba,ob):o.data.shade_smooth()
    return ba
def emballer_uv(ba,marge=.003):
    choisir([ba],ba);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=marge,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
    u=ba.data.uv_layers.active;q=np.empty(len(ba.data.loops)*2,np.float32);u.data.foreach_get('uv',q);q=q.reshape(-1,2);q[:,1]=.02+q[:,1]*.98;u.data.foreach_set('uv',q.ravel())
def derouler(B,ba,gros=13,fin=9):
    """patron : chaque branche déroulée comme un cylindre ; le gros bois reçoit plus de matière que le petit"""
    m=ba.data;nl=len(m.loops);vi=np.empty(nl,np.int32);m.loops.foreach_get('vertex_index',vi);ce=lire(m)[vi].reshape(-1,3,3);cf=ce.mean(1);P,RR,TT,SS=B.P,B.RR,B.TT,B.SS
    br=np.concatenate([np.full(len(a[0]),i) for i,a in enumerate(AX)]);NN=[]
    for Q,_,_ in AX:
        dd=np.gradient(Q,axis=0);dd/=np.linalg.norm(dd,axis=1)[:,None]+1e-9;N=np.cross(dd[0],[.31,.2,.93]);N/=np.linalg.norm(N)
        for t in dd:N=N-t*N.dot(t);N/=np.linalg.norm(N);NN.append(N.copy())
    NN=np.array(NN);BB=np.cross(TT,NN);d,ix=B.ar.query(cf,k=14);ix=np.take_along_axis(ix,(d/RR[ix]).argmin(1)[:,None],1)[:,0];bf=br[ix];UV=np.empty((len(cf),3,2));CH=np.empty(len(cf),int)
    for b in np.unique(bf):
        f=np.where(bf==b)[0];w=np.where(br==b)[0];t=cKDTree(P[w]);po=np.clip((RR[w].mean()/1.2)**.6,.42,1)
        def cyl(x):
            k=w[t.query(x)[1]];rl=x-P[k];a=(rl*TT[k]).sum(1);return SS[k]-b*23.7+a,np.arctan2((rl*BB[k]).sum(1),(rl*NN[k]).sum(1)),RR[k]
        sc,tc,rc=cyl(cf[f]);sv,tv,rv=cyl(ce[f].reshape(-1,3));tv=tv.reshape(-1,3);tv=tc[:,None]+(tv-tc[:,None]+np.pi)%(2*np.pi)-np.pi;rm=np.maximum(.16,rv.reshape(-1,3));UV[f]=np.stack([tv*rm,sv.reshape(-1,3)],2)*po;CH[f]=b*20+(sc//(gros if b==0 else fin)).astype(int)
    h=np.unique(CH)
    for i,k in enumerate(h):UV[CH==k]+=[(i%30)*40,(i//30)*40]
    u=m.uv_layers.new(name='uv');u.data.foreach_set('uv',(UV.reshape(-1,2)/1600).astype(np.float32).ravel());emballer_uv(ba,.0025);dit('déplié',len(h),'pièces')
def cuire(ob,ba,TX,cage=.16,dist=.5,ao=2.2,spa=24,bande=None):
    """relief, couleur et lumière du ciel retenue dans les creux"""
    S=bpy.context.scene;mh=bpy.data.materials.new('h');mh.use_nodes=True;nt=mh.node_tree;nt.nodes.clear();at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='Col';em=nt.nodes.new('ShaderNodeEmission');ou=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(at.outputs[0],em.inputs[0]);nt.links.new(em.outputs[0],ou.inputs[0]);ob.data.materials.clear();ob.data.materials.append(mh)
    mb=bpy.data.materials.new('b');mb.use_nodes=True;nb=mb.node_tree;ti=nb.nodes.new('ShaderNodeTexImage');nb.nodes.active=ti;ba.data.materials.clear();ba.data.materials.append(mb)
    def un(nom,ty,sp,**k):
        im=bpy.data.images.new(nom,TX,TX,float_buffer=True);im.colorspace_settings.name='Non-Color';ti.image=im;S.cycles.samples=sp;choisir([ob,ba],ba)
        bpy.ops.object.bake(type=ty,use_selected_to_active=True,cage_extrusion=cage,max_ray_distance=dist,margin=14,**k);a=np.empty(TX*TX*4,np.float32);im.pixels.foreach_get(a);dit('cuit',nom);return a.reshape(TX,TX,4)[::-1,:,:3].copy()
    w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=ao
    N=un('relief','NORMAL',4,normal_space='TANGENT');K=un('couleur','EMIT',4);A=np.repeat(un('ao','AO',spa)[:,:,:1],3,2)
    if bande is not None:b0=int(TX*.014);x=np.linspace(0,1,TX);K[-b0:]=c(bande)*(.7+.6*bruit(np.c_[x*90,x*0,x*0])[None,:,None]);A[-b0:]=1;N[-b0:]=[.5,.5,1]
    return N,K,A
srgb=lambda x:np.where(x<.0031308,x*12.92,1.055*np.clip(x,1e-6,1)**(1/2.4)-.055)
def image(a,n):
    from PIL import Image
    Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(O+n)
def images(nom,N,K,A):image(srgb(np.clip(K*(.22+.78*A),0,1)),nom+'-bois.png');image(N,nom+'-relief.png')
def coins(m,uv=None):
    nl=len(m.loops);vi=np.empty(nl,np.int32);m.loops.foreach_get('vertex_index',vi);ln=np.empty(nl*3,np.float32);m.corner_normals.foreach_get('vector',ln);p=lire(m)[vi]
    if uv is None:# brindilles : une bande commune, au bas de l'image
        uv=np.c_[(p[:,0]*.37+p[:,2]*.21)%1,np.full(nl,.006)]
        for t in range(0,nl,3):uv[t:t+3,0]=uv[t,0]+c([0,.004,.008])*(uv[t,0]<.9)
    return p,ln.reshape(-1,3),uv
def coins_uv(ba):u=np.empty(len(ba.data.loops)*2,np.float32);ba.data.uv_layers.active.data.foreach_get('uv',u);return coins(ba.data,u.reshape(-1,2))
def brindilles(pas=2.6,n=3):
    """prismes à trois faces, un anneau tous les pas ; normales radiales"""
    p=[];o=[];uv=[]
    for Q,r,l in FIN:
        m=max(2,int(round(l/pas))+1);t=np.linspace(0,1,len(Q));k=np.linspace(0,1,m);P=np.stack([np.interp(k,t,Q[:,i]) for i in range(3)],1);q=np.interp(k,t,r);d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;a=np.cross(d,[.31,.2,.93]);a/=np.linalg.norm(a,axis=1)[:,None]+1e-9;b=np.cross(d,a);h=np.arange(n)/n*6.283;N=a[:,None]*np.cos(h)[None,:,None]+b[:,None]*np.sin(h)[None,:,None];V=P[:,None]+N*q[:,None,None];u0=(P[0,0]*.37+P[0,2]*.21)%.95
        for i in range(m-1):
            for j in range(n):
                J=(j+1)%n
                for A,B in((i,j),(i,J),(i+1,J),(i,j),(i+1,J),(i+1,j)):p.append(V[A,B]);o.append(N[A,B]);uv.append((u0+.012*A,.006))
    return np.array(p),np.array(o),np.array(uv)
b6=lambda a:base64.b64encode(a.tobytes()).decode()
def paquet(G):
    """position 16 bits, normale 8 bits, uv 16 bits, triangles 16 bits"""
    p,ln,uv=[np.concatenate([g[k] for g in G]) for k in range(3)];E=float(np.abs(p).max());q=np.c_[np.round(p/E*32767),np.round(ln*127),np.round(np.clip(uv,0,1)*65535)].astype(np.int32);U,inv=np.unique(q,axis=0,return_inverse=True);assert len(U)<65536,len(U)
    dit(len(U),'sommets,',len(p)//3,'triangles');return{'E':E,'p':b6(U[:,:3].astype('<i2')),'o':b6(U[:,3:6].astype('i1')),'u':b6(U[:,6:8].astype('<u2')),'i':b6(inv.ravel().astype('<u2'))}
def ecrire(nom,o):json.dump(o,open(O+nom+'.json','w'),separators=(',',':'));dit('écrit',nom,os.path.getsize(O+nom+'.json')//1024,'Ko')
