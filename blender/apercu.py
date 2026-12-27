"""Relit les fichiers du jeu et les photographie : python apercu.py sortie.png largeur hauteur echelle nom[:rang[:rotation]] …"""
from atelier import *
import base64
S=ouvrir(4);out,W,H,SC=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]);L=sys.argv[5:];D8=lambda s,t:np.frombuffer(base64.b64decode(s),t)
MT={}
def mat(n):
    if n in MT:return MT[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.85;a=t.nodes.new('ShaderNodeTexImage');a.image=bpy.data.images.load(O+n+'-bois.png' if os.path.exists(O+n+'-bois.png') else O+n+'.png');r=t.nodes.new('ShaderNodeTexImage');r.image=bpy.data.images.load(O+n+'-relief.png');r.image.colorspace_settings.name='Non-Color';q=t.nodes.new('ShaderNodeNormalMap');t.links.new(a.outputs[0],b.inputs['Base Color']);t.links.new(r.outputs[0],q.inputs['Color']);t.links.new(q.outputs[0],b.inputs['Normal']);MT[n]=m;return m
for i,x in enumerate(L):
    n,*r=x.split(':');j=json.load(open(O+n+'.json'));k=int(r[0]) if r and r[0] else 0;g=j['g'][k] if 'g' in j else j
    if len(r)>2:g=j[r[2]][k]
    p=D8(g['p'],'<i2').reshape(-1,3)/32767*g['E'];u=D8(g['u'],'<u2').reshape(-1,2)/65535;f=D8(g['i'],'<u2').reshape(-1,3);a=float(r[1]) if len(r)>1 else 0
    if n=='roches':p=p*[4,4*[2.4,.85,1.3,1.3,.62][k],4]
    q=np.stack([p[:,0]*np.cos(a)+p[:,2]*np.sin(a)+(i-(len(L)-1)/2)*SC,p[:,1],p[:,2]*np.cos(a)-p[:,0]*np.sin(a)],1);m=bpy.data.meshes.new(x);m.from_pydata(q.tolist(),[],f.tolist());w=m.uv_layers.new(name='uv');w.data.foreach_set('uv',u[f.ravel()].astype(np.float32).ravel());m.shade_smooth();m.materials.append(mat(n));objet(x,m)
w=bpy.data.worlds.new('w');w.use_nodes=True;S.world=w;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.72,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
l=bpy.data.lights.new('s','SUN');l.energy=3.2;l.angle=.02;l.color=(1,.95,.87);o=objet('s',l);o.rotation_euler=(-.75,.55,0)
S.cycles.samples=32;S.cycles.use_denoising=False;S.render.resolution_x=W;S.render.resolution_y=H;S.view_settings.view_transform='Standard'
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=SC*len(L);ca=objet('c',cd);S.camera=ca;yc=float(os.environ.get('YC','4'));ca.location=(0,yc+14,80);ca.rotation_euler=(-.173,0,0);S.render.filepath=out;bpy.ops.render.render(write_still=True)
