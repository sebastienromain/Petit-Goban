"""La lumière de la pièce, par lancer de rayons complet (tous les rebonds) : python salle.py salle.json lumiere.js [ancien lumiere.js]
   Pour chaque point : jour reçu de la baie, clarté du papier, et rebond (ce que le jour, le papier et le soleil sur les nattes renvoient)"""
import sys,base64,re;from volume import *
j=json.load(open(sys.argv[1]));n0=j['n0'];X,Z,H,S0=j['x']['x'],j['x']['z'],j['x']['h'],j['x']['sol'];W_,H_=96,48;SPP=int(os.environ.get('SPP',256))
S=ouvrir();S.cycles.max_bounces=9;S.cycles.diffuse_bounces=8;S.cycles.sample_clamp_indirect=0;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=0
P0=np.full((n0,3),np.nan);N0=np.zeros((n0,3))
for l in j['L']:
    P=np.array(l['p'],float).reshape(-1,3);N=np.array(l['n'],float).reshape(-1,3);C=np.array(l['c'],float).reshape(-1,3);i=np.array(l['i']);k=i>=0;P0[i[k]]=P[k];N0[i[k]]+=N[k]
    if 'feuille' in l['t']:continue
    img=l['t'].split(':')[0] in('peint','soie');o=maille(l['t'],P,np.arange(len(P)).reshape(-1,3),None,np.full_like(C,1)*[.60,.50,.33] if img else C);o.data.polygons.foreach_set('use_smooth',np.zeros(len(P)//3,bool));o.data.materials.append(matiere(o.name,(1,1,1),sommet=True))
N0/=np.maximum(np.linalg.norm(N0,axis=1),1e-6)[:,None]
def pan(nom,o,u,v,mat):
    o,u,v=map(lambda a:np.array(a,float),(o,u,v));q=maille(nom,np.array([o,o+u,o+u+v,o+v]),np.array([[0,1,2],[0,2,3]]));q.data.materials.append(mat);return q
# les nattes, le plafond et le mur du fond ferment la boîte ; la baie et le papier l'éclairent
pan('nattes',(-X,S0,Z),(2*X,0,0),(0,0,-2*Z),matiere('n',(.50,.42,.22)));pan('ciel',(-X-9,H+3,-Z-9),(2*X+40,0,0),(0,0,2*Z+30),matiere('p',(.25,.17,.10)));pan('fond',(X+22,-3,Z+2),(-2*X-40,0,0),(0,H+8,0),matiere('m',(.5,.42,.3)))
def lueur(nom,ciel):
    m=bpy.data.materials.new(nom);m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new;o=N('ShaderNodeOutputMaterial');e=N('ShaderNodeEmission');L(e.outputs[0],o.inputs[0])
    if ciel:# vers le haut on voit le ciel, vers le bas le jardin
        g=N('ShaderNodeNewGeometry');s=N('ShaderNodeSeparateXYZ');r=N('ShaderNodeMapRange');L(g.outputs['Incoming'],s.inputs[0]);L(s.outputs[2],r.inputs[0])
        for i,v in((1,.12),(2,-.12),(3,.42),(4,1.)):r.inputs[i].default_value=v
        c=N('ShaderNodeCombineColor');[L(r.outputs[0],c.inputs[i]) for i in range(3)];L(c.outputs[0],e.inputs[0])
    return m,e
mb,eb=lueur('baie',1);mp,ep=lueur('papier',0);b=X-38
pan('baie',(-b,S0,-Z-.9),(2*b,0,0),(0,82-S0,0),mb);pan('pg',(-X-.9,15,Z),(0,0,-2*Z),(0,67,0),mp)
for s in(-1,1):pan('pf',(s*b if s<0 else X,15,-Z-.9),(-(X-b),0,0) if 0 else (-38,0,0),(0,67,0),mp)
# le soleil sur les nattes, tamisé par les bambous
so=soleil([-7.6,15.4,-18.2],0,(1,.93,.80));sol=np.stack(np.meshgrid(((np.arange(W_)+.5)/W_*2-1)*X,[S0+.05],((np.arange(H_)+.5)/H_*2-1)*Z,indexing='ij'),-1)[:,0].transpose(1,0,2).reshape(-1,3)
bon=np.isfinite(P0[:,0]);P=np.concatenate([np.nan_to_num(P0)+N0*.15,sol,[[0,S0+.05,0]]]);D=np.concatenate([np.where(bon[:,None],N0,[0,1.,0]),np.tile([[0,1.,0]],(W_*H_+1,1))])
def passe(baie,papier,sl):eb.inputs[1].default_value=baie;ep.inputs[1].default_value=papier;so.data.energy=sl;return sonder(P,D,SPP)
q=lambda n,a:print(n,'moyenne %.3f  centiles'%a[:n0][bon].mean(),np.percentile(a[:n0][bon],[5,50,95]).round(3))
x=passe(1,0,0)[0].mean(1);dit('baie');y=passe(0,1,0)[0].mean(1);dit('papier');z=passe(3.5,1.75,3.0*np.pi*.30)[1]@[.35,.5,.15]/1.3;dit('rebond')
# les lanternes, la nuit : leur lumière et tout ce qu'elle devient de mur en mur
eb.inputs[1].default_value=ep.inputs[1].default_value=so.data.energy=0;LA=[]
for p,i,ray in(((-25.5,4.8,-46),2628,2.4),((90,9.3,-35),3916,3.8),((-62,56,-63.6),1500,5),((62,56,-63.6),1500,5),((-32.5,58,-45.5),8700,7)):
    l=bpy.data.lights.new('l','POINT');l.energy=i*4*np.pi**2/1000;l.shadow_soft_size=ray;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=Vector(B(np.array(p,float)));LA.append(o)
f=sonder(P,D,SPP);f=f[0].mean(1)+f[1]@[.45,.42,.13];f=np.clip(f/f[-1]*.40,2e-5,1.);dit('lanternes');q('lanternes',f)
q('jour',x);q('papier',y);q('rebond',z)
if len(sys.argv)>3:
    A=np.frombuffer(base64.b64decode(re.search('"(.*)"',open(sys.argv[3]).read()).group(1)),np.uint8);a=(A[:n0*3].reshape(-1,3)/255.)**2
    for i,n in enumerate(('jour avant','papier avant','rebond avant')):print(n,a[bon,i].mean().round(3),np.percentile(a[bon,i],[5,50,95]).round(3))
# le regard s'habitue à la pénombre d'une pièce : même répartition, un peu plus de clarté
x,y,z=x*1.3,y*1.3,z*2.1
v=3.6*x+1.6*y+1.1*z;ref=v[-1];B=np.concatenate([np.rint(np.sqrt(np.clip(np.stack([x,y,z,f],1)[:n0],0,1))*255).ravel(),np.clip(np.rint((v[n0:n0+W_*H_]/ref)**.75*127),0,255)]).astype(np.uint8)
open(sys.argv[2],'w').write("/* Lumière de la pièce, calculée d’avance dans Blender (lancer de rayons, tous les rebonds) : jour, papier, rebond de chaque point, puis clarté du sol. */\nconst LUMIERE=\""+base64.b64encode(B).decode()+"\";\n");np.savez_compressed('sortie/salle.npz',x=x,y=y,z=z)
