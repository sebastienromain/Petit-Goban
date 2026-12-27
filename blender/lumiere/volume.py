"""La lumière du ciel dans tout le volume du jardin, calculée par lancer de rayons.
   python volume.py scène sortie.npz    → V : ciel reçu selon six directions (hors rebonds), R : lumière renvoyée par le sol, les feuilles, la maison (rouge, vert, bleu)"""
import sys;from scene import *
from mathutils.bvhtree import BVHTree
NX,NY,NZ=128,16,52;X0,X1,Z0,Z1,Y0,YH=-195.,195.,-240.,-84.,-7.,52.
AX=np.array([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1.]])
def yk(k):return Y0+YH*((k+.5)/NY)**1.6
def maison():
    """la maison barre le ciel au nord du jardin : façade de bois et de papier, et l'avant-toit"""
    for n,a,b in(('mur',(-190,-8,-62),(190,125,60)),('toit',(-200,86,-86),(200,90,-60))):
        P=np.array([[x,y,z] for x in(a[0],b[0]) for y in(a[1],b[1]) for z in(a[2],b[2])],float);I=np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]]);o=maille(n,P,I);o.data.polygons.foreach_set('use_smooth',np.zeros(12,bool));o.data.materials.append(matiere(n,(.33,.27,.20)))
def cible(o,nom,W,H):
    im=bpy.data.images.new(nom,W,H,float_buffer=True);im.colorspace_settings.name='Non-Color';m=o.data.materials[0];n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n;return im
def cuire(o,im,filtre,spp,marge=0):
    S=bpy.context.scene;S.cycles.samples=spp
    for q in S.collection.all_objects:q.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.bake(type='DIFFUSE',pass_filter=filtre,margin=marge,use_clear=True)
    a=np.empty(im.size[0]*im.size[1]*4,np.float32);im.pixels.foreach_get(a);return a.reshape(im.size[1],im.size[0],4)[...,:3].copy()
def sonder(P,D,spp,taille=.02):
    """une petite facette blanche par point et par direction, invisible aux autres rayons ; un pixel chacune"""
    n=len(P);W=1024;H=(n+W-1)//W;t=np.abs(D[:,1:2])>.9;u=np.cross(D,np.where(t,[[1.,0,0]],[[0,1.,0]]));u/=np.linalg.norm(u,axis=1)[:,None];v=np.cross(D,u);c=[(-1,-1),(1,-1),(1,1),(-1,1)]
    Q=np.stack([P+taille*(a*u+b*v) for a,b in c],1).reshape(-1,3);k=np.arange(n)[:,None]*4;I=np.concatenate([k+[0,1,2],k+[0,2,3]],1).reshape(-1,3);i=np.arange(n);U=np.stack([np.stack([(i%W+.5+a*.49)/W,(i//W+.5+b*.49)/H],1) for a,b in c],1).reshape(-1,2)
    o=maille('sondes',Q,I,U);o.data.polygons.foreach_set('use_smooth',np.zeros(len(I),bool));o.data.materials.append(matiere('sonde',(1,1,1),mxi=1));o.visible_diffuse=o.visible_shadow=o.visible_transmission=o.visible_glossy=False
    im=cible(o,'sondes',W,H);R=[cuire(o,im,{f},s).reshape(-1,3)[:n] for f,s in(('DIRECT',spp),('INDIRECT',spp))];bpy.data.objects.remove(o);return R
def valide(P,s):
    """un point sous terre ou dans une roche ne vaut rien : il voit l'envers des surfaces"""
    ok=np.ones(len(P),bool);D=[Vector(v).normalized() for v in((.1,.2,1),(.9,.3,.3),(-.8,.5,.4),(.1,-.9,.4))]
    for m in s.m:
        if m['g']!='jardin' or m['type']!='MeshStandardMaterial' or not m['vis'] or m['bamb']>=0 or 'soleil2' in m['ck']:continue
        Q,I,_,_=s.geo(m);nap='aM' in m['f'] or m['ck'].strip()=='huDl01' and not m['inst'];b=BVHTree.FromPolygons(B(Q).tolist(),I.tolist());lo,hi=Q.min(0),Q.max(0)
        for i in np.flatnonzero(ok&(P>lo-.5).all(1)&(P<hi+.5).all(1)) if not nap else np.flatnonzero(ok&(P[:,1]<14)):
            p=Vector(B(P[i]));e=0
            for d in D[:1] if nap else D:
                h=b.ray_cast(p,d);e+=h[0] is not None and h[1].dot(d)>0
            if e>=(1 if nap else 3):ok[i]=False
    return ok
def monter(d):
    S=ouvrir();s=Sc(d);O=jardin(s);maison();ciel(1.,(1,1,1),(1,1,1));S.cycles.sample_clamp_indirect=0;S.cycles.diffuse_bounces=4;S.cycles.max_bounces=5;return s,O
if __name__=='__main__':
    s,O=monter(sys.argv[1]);g=np.stack(np.meshgrid(np.arange(NZ),np.arange(NY),np.arange(NX),indexing='ij'),-1).reshape(-1,3);P=np.stack([X0+(g[:,2]+.5)/NX*(X1-X0),yk(g[:,1]),Z0+(g[:,0]+.5)/NZ*(Z1-Z0)],1)
    ok=valide(P,s);dit('points valables',ok.sum(),'/',len(P));Q=np.repeat(P[ok],6,0);D=np.tile(AX,(int(ok.sum()),1));V,R=sonder(Q,D,int(os.environ.get('SPP',48)));dit('cuit',len(Q))
    F=lambda a,c:(lambda z:(z.__setitem__(ok,a.reshape(-1,6,c)),z)[1])(np.full((len(P),6,c),np.nan,np.float32)).reshape(NZ,NY,NX,6,c)
    np.savez_compressed(sys.argv[2],V=F(V[:,:1],1)[...,0],R=F(R,3));v=F(V[:,:1],1)[...,0];print('ciel vers le haut, par étage',np.nanmean(v[...,2],(0,2)).round(2));r=F(R,3);print('rebond',np.nanmean(r,(0,1,2,3)).round(3))
