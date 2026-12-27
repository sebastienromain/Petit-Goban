"""La scène du jeu dans Blender, à partir de ce qu'écrit exporter.js. Unités et repère du jeu ; Blender a z en haut : (x, y, z) devient (x, -z, y)"""
import bpy,json,os,time,sys
import numpy as np
from mathutils import Vector,Matrix
T0=time.time();dit=lambda *a:print('%5.1f s'%(time.time()-T0),*a,flush=True)
B=lambda a:np.stack([a[...,0],-a[...,2],a[...,1]],-1)
def ouvrir(spp=64):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=spp;S.cycles.use_denoising=False;S.cycles.max_bounces=6;S.cycles.diffuse_bounces=5;S.cycles.transparent_max_bounces=24;S.cycles.sample_clamp_indirect=8;S.cycles.caustics_reflective=S.cycles.caustics_refractive=False;S.render.threads_mode='FIXED';S.render.threads=4;return S
class Sc:
    def __init__(s,d):
        s.d=d;j=json.load(open(d+'/scene.json'));s.m=j['m'];s.inf=j['inf']
    def lire(s,m,k):
        t=np.uint32 if k=='index' else np.float32;return np.fromfile(f"{s.d}/{m['id']}.{k}",t)
    def geo(s,m):
        """sommets du monde, triangles, uv, couleur par sommet"""
        P=s.lire(m,'position').reshape(-1,3).astype(np.float64);n=len(P);I=s.lire(m,'index').reshape(-1,3).astype(np.int64) if 'index' in m['f'] else np.arange(n).reshape(-1,3);U=s.lire(m,'uv').reshape(-1,2) if 'uv' in m['f'] else None;C=s.lire(m,'color').reshape(-1,3) if 'color' in m['f'] else np.ones((n,3));M=np.array(m['mat']).reshape(4,4).T
        if m['inst']:
            A=s.lire(m,'im').reshape(-1,4,4).transpose(0,2,1).astype(np.float64);k=len(A);Q=np.einsum('kij,nj->kni',A[:,:3,:3],P)+A[:,None,:3,3];K=s.lire(m,'ic').reshape(-1,3) if 'ic' in m['f'] else np.ones((k,3));C=(C[None]*K[:,None]).reshape(-1,3);I=(I[None]+np.arange(k)[:,None,None]*n).reshape(-1,3)
            if U is not None:
                U=np.broadcast_to(U[None],(k,n,2)).copy()
                if 'aV' in m['f']:U+=s.lire(m,'aV').reshape(-1,2)[:,None]
                U=U.reshape(-1,2)
            P=Q.reshape(-1,3)
        return P@M[:3,:3].T+M[:3,3],I,U,C
def maille(nom,P,I,U=None,C=None):
    m=bpy.data.meshes.new(nom);m.vertices.add(len(P));m.vertices.foreach_set('co',B(P).astype(np.float32).ravel());m.loops.add(I.size);m.loops.foreach_set('vertex_index',I.ravel().astype(np.int32));m.polygons.add(len(I));m.polygons.foreach_set('loop_start',np.arange(0,I.size,3,dtype=np.int32));m.polygons.foreach_set('loop_total',np.full(len(I),3,np.int32));m.update(calc_edges=True);m.polygons.foreach_set('use_smooth',np.ones(len(I),bool))
    if U is not None:u=m.uv_layers.new(name='u');u.data.foreach_set('uv',U[I.ravel()].astype(np.float32).ravel())
    if C is not None:a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype(np.float32).ravel())
    o=bpy.data.objects.new(nom,m);bpy.context.scene.collection.objects.link(o);return o
def matiere(nom,coul=(.5,.5,.5),img=None,alpha=False,sommet=False,trans=0,emis=None,cl=1.,mxi=.8):
    m=bpy.data.materials.new(nom);m.use_nodes=True;t=m.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new;out=N('ShaderNodeOutputMaterial')
    if emis is not None:e=N('ShaderNodeEmission');e.inputs[0].default_value=(*emis,1);L(e.outputs[0],out.inputs[0]);return m
    c=N('ShaderNodeRGB');c.outputs[0].default_value=(*coul,1);s=c.outputs[0]
    def mul(a,b):x=N('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;L(a,x.inputs[6]);L(b,x.inputs[7]);return x.outputs[2]
    if sommet:a=N('ShaderNodeVertexColor');a.layer_name='Col';s=mul(s,a.outputs[0])
    if img:i=N('ShaderNodeTexImage');i.image=bpy.data.images.load(img,check_existing=True)
    if img and not alpha=='seul':s=mul(s,i.outputs[0])
    cp=N('ShaderNodeMix');cp.data_type='RGBA';cp.blend_type='DARKEN';cp.inputs[0].default_value=1;L(s,cp.inputs[6]);cp.inputs[7].default_value=(mxi,mxi,mxi,1);s=cp.outputs[2]
    d=N('ShaderNodeBsdfDiffuse');L(s,d.inputs[0]);o=d.outputs[0]
    if trans:e=N('ShaderNodeBsdfTranslucent');L(s,e.inputs[0]);x=N('ShaderNodeMixShader');x.inputs[0].default_value=trans;L(o,x.inputs[1]);L(e.outputs[0],x.inputs[2]);o=x.outputs[0]
    if alpha:
        q=N('ShaderNodeBsdfTransparent');x=N('ShaderNodeMixShader');g=N('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.4;L(i.outputs[1],g.inputs[0]);L(g.outputs[0],x.inputs[0]);L(q.outputs[0],x.inputs[1]);L(o,x.inputs[2]);o=x.outputs[0]
    L(o,out.inputs[0]);return m
def jardin(s,craie=False,bambous=True):
    """le jardin : sol coloré comme dans le jeu, matières cuites, feuillages percés"""
    O={}
    for m in s.m:
        if m['g']!='jardin' or not m['vis'] or m['transp'] or m['type']=='ShaderMaterial' or not m.get('f'):continue
        if not bambous and (m['bamb']>=0 or m['id'] and m['sans']):continue
        if m['id'] and m['type']=='MeshBasicMaterial' and m['feuille']<0:continue
        P,I,U,C=s.geo(m);q=f"{s.d}/{m['id']}.png";q=q if os.path.exists(q) and m['ck'][:7]!='huDl01s' else None;fe=m['feuille']>=0
        if 'aM' in m['f']:A=s.lire(m,'aM').reshape(-1,3);C=A[:,:1]*np.array([.36,.33,.28])+(1-A[:,:1])*np.array([.085,.115,.030]);O['sol']=m['id']
        col=np.array(m['coul'] or [1,1,1])
        if fe:C=C*.42;col=np.ones(3)
        o=maille('m%d'%m['id'],P,I,U,None if craie else C);o['id']=m['id'];o.data.materials.append(matiere(o.name,(.5,.5,.5) if craie else col,q,('seul' if craie else True) if fe and q else False,not craie,.35 if fe else 0));O[m['id']]=o
    # l'eau : un fond sombre
    e=maille('eau',np.array([[-75,-6.6,-155],[135,-6.6,-155],[135,-6.6,-89],[-75,-6.6,-89.]]),np.array([[0,2,1],[0,3,2]]));e.data.materials.append(matiere('eau',(.05,.075,.06)))
    return O
def ciel(f=1.,bleu=(.62,.80,1.),bas=(.92,.95,1.)):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;t=w.node_tree;N=t.nodes.new;L=t.links.new;bg=t.nodes['Background'];g=N('ShaderNodeTexCoord');s=N('ShaderNodeSeparateXYZ');r=N('ShaderNodeValToRGB');L(g.outputs['Generated'],s.inputs[0]);L(s.outputs[2],r.inputs[0]);r.color_ramp.elements[0].color=(*bas,1);r.color_ramp.elements[1].color=(*bleu,1);r.color_ramp.elements[1].position=.8;L(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=f;return w
def soleil(dir,f=3.,coul=(1,.93,.82),ang=.0093):
    l=bpy.data.lights.new('s','SUN');l.energy=f;l.color=coul;l.angle=ang;o=bpy.data.objects.new('s',l);bpy.context.scene.collection.objects.link(o);d=B(np.array(dir,float));o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler();return o
def camera(p,c,fov,W,H):
    k=bpy.data.cameras.new('c');k.sensor_fit='VERTICAL';k.angle=np.radians(fov);k.clip_end=6000;o=bpy.data.objects.new('c',k);bpy.context.scene.collection.objects.link(o);p,c=Vector(B(np.array(p,float))),Vector(B(np.array(c,float)));o.location=p;o.rotation_euler=(c-p).to_track_quat('-Z','Y').to_euler();S=bpy.context.scene;S.camera=o;S.render.resolution_x=W;S.render.resolution_y=H;return o
def rendre(f,vue='AgX',expo=0.):
    S=bpy.context.scene;S.view_settings.view_transform=vue;S.view_settings.exposure=expo;S.render.image_settings.file_format='PNG';S.render.filepath=os.path.abspath(f);bpy.ops.render.render(write_still=True);dit('image',f)
