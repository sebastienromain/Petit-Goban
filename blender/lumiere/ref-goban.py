"""Le goban, ses pierres et ses bols, dans la même pièce et sous le même soleil : l'image qui sert de juge. python ref-goban.py scène sortie "x,y,z,tx,ty,tz,fov" [soleil baie]"""
import sys;from volume import *
S=ouvrir(int(os.environ.get('SPP',64)));S.cycles.use_denoising=True;s=Sc(sys.argv[1]);v=[float(x) for x in sys.argv[3].split(',')];X,Z,H,S0=124.5,62.1,104,-1.9
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=0
def brillant(n,c,r):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;return m
for m in s.m:
    if m['g']!='goban' or not m['vis'] or m['transp'] or not m.get('f') or m['id']>150:continue
    P,I,U,C=s.geo(m);c=m['coul'];noir=max(c)<.05;blanc=m['map']=='256x256';o=maille('g%d'%m['id'],P,I)
    if P.shape[0]<300 and not m['inst']:o.data.polygons.foreach_set('use_smooth',np.zeros(len(I),bool))
    o.data.materials.append(brillant('n',(.012,.012,.013),.28) if noir else brillant('b',(.80,.78,.72),.22) if blanc else brillant('bol',(.24,.085,.035),.35) if c[0]<.5 else brillant('kaya',(.70,.42,.16),.45))
def pan(o,u,v,mat):
    o,u,v=map(lambda a:np.array(a,float),(o,u,v));q=maille('p',np.array([o,o+u,o+u+v,o+v]),np.array([[0,1,2],[0,2,3]]));q.data.materials.append(mat);return q
def natte():
    # la natte creusée exactement comme dans le jeu (Scene3D.tasser), et ses brins
    BW,BH=9.76,8*1.07+1.76;Tk=9.76*(.21+.204*(4/14)**.8);ph=.6*Tk;po=.075*ph;pr=.395*(ph+po);ex,ez=BW/2-pr*1.4,BH/2-pr*1.4;a=.31*.72*pr
    g=np.concatenate([[-X,-40,-20],np.linspace(-10,10,900),[20,40,X]]);x,z=np.meshgrid(g,np.clip(g,-Z,Z));q=np.maximum(0,np.hypot(abs(x)-ex,abs(z)-ez)-a)
    y=S0-po*np.where(q<=0,1,.6*np.exp(-q/(1.1*a))+.4*np.exp(-q*q/(20*a*a)))*(1-float(os.environ.get('PLAT',0)))
    n=len(g);i=np.arange(n*n).reshape(n,n);A,B_,C,D=[k.ravel() for k in(i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1])]
    o=maille('natte',np.c_[x.ravel(),y.ravel(),z.ravel()],np.r_[np.c_[A,C,B_],np.c_[A,D,C]]);m=matiere('n',(.50,.42,.22));N=m.node_tree;w=N.nodes.new('ShaderNodeTexWave');w.bands_direction='Y';w.inputs['Scale'].default_value=3.6
    t=N.nodes.new('ShaderNodeTexCoord');N.links.new(t.outputs['Object'],w.inputs['Vector']);r=N.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.30,.25,.13,1);r.color_ramp.elements[1].color=(.56,.47,.25,1);N.links.new(w.outputs['Color'],r.inputs[0])
    b=[k for k in N.nodes if 'BSDF' in k.type][0];N.links.new(r.outputs[0],b.inputs[0]);o.data.materials.append(m)
b=X-38;mur=matiere('m',(.45,.36,.24));natte();pan((-X,H,-Z),(2*X,0,0),(0,0,2*Z),matiere('p',(.25,.17,.10)));pan((X,S0,Z),(-2*X,0,0),(0,H,0),mur);pan((X,S0,-Z),(0,0,2*Z),(0,H,0),mur);pan((-b,82,-Z),(2*b,0,0),(0,H-82,0),mur)
f=float(sys.argv[5]) if len(sys.argv)>5 else 1.
bay=pan((-b,S0,-Z),(2*b,0,0),(0,82-S0,0),matiere('b',emis=(3.5*f,3.6*f,3.7*f)));pp=matiere('p',emis=(1.75*f,1.62*f,1.42*f));l=[bay,pan((-X,15,Z),(0,0,-2*Z),(0,67,0),pp)]
for a in(-b,X):l.append(pan((a,15,-Z),(-38,0,0),(0,67,0),pp))
for o in l:o.visible_shadow=False
soleil(s.inf['soleil'],float(sys.argv[4]) if len(sys.argv)>4 else 5.,(1,.90,.74),.05);camera(v[:3],v[3:6],v[6],1000,640);rendre(sys.argv[2],'AgX',float(os.environ.get('EXPO',-.4)))
