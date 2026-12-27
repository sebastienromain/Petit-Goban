"""Rameaux d'aiguilles du pin noir : modélisés aiguille par aiguille, puis photographiés par Blender sur fond transparent.
   Aiguilles par deux, raides, de 5 à 10 cm ; ici 1 unité pour un arbre de quatre mètres. python aiguilles.py [neige]  →  sortie/r0..3.png"""
import bpy,sys,os,time
import numpy as np
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__));O=D+'/sortie/';NE='neige' in sys.argv;T0=time.time();Z=512;F=4.3
for v in [int(c) for c in sys.argv[1:] if c.isdigit()] or range(4):
    R=np.random.default_rng(100+v);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.render.threads_mode='FIXED';S.render.threads=1;S.cycles.samples=48;S.cycles.use_denoising=False
    S.render.resolution_x=S.render.resolution_y=Z;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
    def mat(n,c,tr=0):
        m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='Col';d=t.nodes.new('ShaderNodeBsdfDiffuse');t.links.new(a.outputs[0],d.inputs[0])
        if tr:e=t.nodes.new('ShaderNodeBsdfTranslucent');t.links.new(a.outputs[0],e.inputs[0]);x=t.nodes.new('ShaderNodeMixShader');x.inputs[0].default_value=tr;t.links.new(d.outputs[0],x.inputs[1]);t.links.new(e.outputs[0],x.inputs[2]);t.links.new(x.outputs[0],o.inputs[0])
        else:t.links.new(d.outputs[0],o.inputs[0])
        return m
    V=[];Fa=[];C=[];sn=[]
    def tige(P,r,c,n=3):
        P=[np.array(p,float) for p in P];o=len(V)
        for i,p in enumerate(P):
            d=P[min(i+1,len(P)-1)]-P[max(i-1,0)];d/=np.linalg.norm(d);a=np.cross(d,[.3,.1,.95]);a/=np.linalg.norm(a);b=np.cross(d,a)
            for j in range(n):h=j/n*6.283;V.append(p+(a*np.cos(h)+b*np.sin(h))*r[i]);C.append((*c[i],1))
        for i in range(len(P)-1):
            for j in range(n):a=o+i*n+j;b=o+i*n+(j+1)%n;Fa.append((a,b,b+n,a+n))
    u=lambda a:a/np.linalg.norm(a)
    # sept ou huit pousses, montées sur un rameau qui se divise ; les plus hautes au fond
    pied=np.array([0,-1.05,0.]);nb=9;bois=np.array([.13,.085,.058])
    for k in range(nb):
        x=(k/(nb-1)-.5)*2.35+R.uniform(-.14,.14);z=R.uniform(-.8,.8);y=-.60+.46*(1-(x/1.5)**2)+(-z)*.42+R.uniform(-.12,.12);b=np.array([x,y,z]);ax=u(np.array([x*.34+R.uniform(-.12,.12),1.,.20+z*.3+R.uniform(-.1,.1)]));t=b+ax*.42
        mi=pied+(b-pied)*np.array([.62,.34,.6])+[R.uniform(-.1,.1),R.uniform(-.05,.05),0];tige([pied,mi,b,t],[.050,.040,.032,.02],[bois,bois,bois*1.1,bois*1.5],5);a1=u(np.cross(ax,[.2,.1,1]));a2=np.cross(ax,a1)
        jeune=R.uniform(0,1);tips=[]
        for i in range(88):
            h=R.random()**.8;az=i*2.39996+R.uniform(-.3,.3);ou=(1.42-1.05*h)+R.uniform(-.14,.14);L=R.uniform(.84,1.12)*(.80+.2*(1-h));p0=b+ax*(.02+.40*h);rd=a1*np.cos(az)+a2*np.sin(az)
            for q in(-1,1):# le faisceau de deux
                d=u(ax*np.cos(ou)+rd*np.sin(ou)+np.cross(ax,rd)*q*.055+R.normal(0,.02,3));g=np.array([0,-.055,0])*L if ou>.7 else 0
                v0=np.array([.052,.112,.030]);v1=np.array([.088,.165,.040]);c=v0+(v1-v0)*np.clip(jeune*.5+h*.5+R.uniform(-.25,.25),0,1);c=c*R.uniform(.80,1.22)
                if R.random()<.025:c=np.array([.20,.125,.045])# une aiguille qui a fait son temps
                p1=p0+d*L*.5+ax*.02;p2=p0+d*L+g;tige([p0,p1,p2],[.0125,.0135,.004],[c*.75,c,c*1.12]);tips.append(p0+d*L*.62)
        if NE:sn.append((b,ax,tips))
    m=bpy.data.meshes.new('a');m.from_pydata([tuple(p) for p in V],[],Fa);a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.array(C,np.float32).ravel());m.materials.append(mat('a',0,.30));o=bpy.data.objects.new('a',m);S.collection.objects.link(o)
    if NE:# la neige : des coussins posés sur les aiguilles du dessus, soudés entre eux
        mb=bpy.data.metaballs.new('n');mb.resolution=.045;mb.render_resolution=.045;mb.threshold=.42;ob=bpy.data.objects.new('n',mb);S.collection.objects.link(ob)
        for b,ax,tips in sn:
            q=[t for t in tips if t[1]>b[1]+.40];R.shuffle(q)
            for t in q[:30]:e=mb.elements.new();e.type='ELLIPSOID';e.co=(t[0],t[1]-.02,t[2]);e.radius=R.uniform(.36,.50);e.size_x=1;e.size_z=1;e.size_y=.52
        dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));bpy.data.objects.remove(ob);n=len(me.vertices);a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.tile(np.array([.80,.84,.90,1],np.float32),n));me.materials.clear();me.materials.append(mat('n',0));me.shade_smooth();S.collection.objects.link(bpy.data.objects.new('ne',me))
    w=bpy.data.worlds.new('w');w.use_nodes=True;S.world=w;t=w.node_tree;bg=t.nodes['Background'];tc=t.nodes.new('ShaderNodeTexCoord');sp=t.nodes.new('ShaderNodeSeparateXYZ');mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=-.5;mr.inputs[2].default_value=.7;mr.inputs[3].default_value=.12;mr.inputs[4].default_value=1.45;t.links.new(tc.outputs['Generated'],sp.inputs[0]);t.links.new(sp.outputs[1],mr.inputs[0]);t.links.new(mr.outputs[0],bg.inputs[1]);bg.inputs[0].default_value=(1,1,1,1)
    cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=F;ca=bpy.data.objects.new('c',cd);S.collection.objects.link(ca);S.camera=ca;vz=Vector((0,np.sin(.17),np.cos(.17)));ca.location=vz*12;ca.rotation_euler=(-.17,0,0)
    S.render.filepath=O+('n' if NE else 'r')+str(v)+'.png';bpy.ops.render.render(write_still=True);print('rameau',v,len(Fa)*2,'triangles','%.1f s'%(time.time()-T0),flush=True)
