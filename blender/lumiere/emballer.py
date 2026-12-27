"""python emballer.py nom dossier : écrit ciel-nom.webp (volume) et sol-nom.webp"""
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
nom,out=sys.argv[1:3];d=np.load('sortie/vol-%s.npz'%nom);V,R=d['V'].astype(float),d['R'].astype(float) # z, y, x, direction
ok=np.isfinite(V[...,0])
def lisser(a,s):
    """moyenne des voisins valables ; les points sous terre prennent la lumière du plus proche point à l'air"""
    w=nd.gaussian_filter(ok.astype(float),s);b=nd.gaussian_filter(np.where(ok,np.nan_to_num(a),0),s)/np.maximum(w,1e-6);i=nd.distance_transform_edt(~ok,sampling=(3,2.2,3),return_distances=False,return_indices=True);return b[tuple(i)]
V=np.stack([lisser(V[...,k],(.55,.35,.55)) for k in range(6)],-1);R=np.stack([lisser(R[...,k,:].mean(-1)*0+R[...,:,c].mean(-1),(.7,.5,.7)) for k,c in((0,0),(0,1),(0,2))],-1)
m=V.mean(-1);b=np.stack([(V[...,0]-V[...,1])/2,(V[...,2]-V[...,3])/2,(V[...,4]-V[...,5])/2],-1);l=(R[...,0]+R[...,1])/2;g=R[...,1]/np.maximum(R[...,0]+R[...,1],1e-5)
A=np.stack([np.sqrt(m),np.sqrt(l),g],-1);B=b*.5+.5;q=lambda a:np.clip(np.rint(a.transpose(1,0,2,3)*255),0,255).astype('u1').reshape(-1,V.shape[2],3)
Image.fromarray(np.concatenate([q(A),q(B)])).save(out+'/ciel-%s.webp'%nom,lossless=True,method=6)
s=np.load('sortie/sol-%s.npz'%nom)['V'].astype(float) # rangée 0 : z = -240
# sous les objets, la valeur du bord ; puis un léger lissage du grain
n=s<.03;i=nd.distance_transform_edt(n,return_distances=False,return_indices=True);s=np.where(n,s[tuple(i)]*.6,s);f=nd.median_filter(s,3);f=nd.gaussian_filter(f,.6);print(nom,'ciel moyen',m.mean().round(3),'sol',np.median(f[f>.05]).round(3),'max rebond',l.max().round(3))
Image.fromarray(np.clip(f*1.6*255,0,255).astype('u1')).convert('RGB').save(out+'/sol-%s.webp'%nom,quality=82,method=6)
