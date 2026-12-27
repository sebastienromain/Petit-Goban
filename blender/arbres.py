"""Cerisier et érable : la charpente. python arbres.py cerisier|erable [texture] [triangles]
   Cerisier de Kaiseizan : tronc court et sombre, bras largement étalés, ramille dense. Érable : fût fourchu bas, branches en nappes horizontales superposées."""
from atelier import *
import atelier as at
esp=sys.argv[1];TX=int(sys.argv[2]) if len(sys.argv)>2 else 1024;TR=int(sys.argv[3]) if len(sys.argv)>3 else 11000;CE=esp=='cerisier'
S=ouvrir(2);R=graine(11 if CE else 23);sol=json.load(open(D+'/sol-'+esp+'.json'));H=np.array(sol['g']).reshape(49,49)-sol['y0']
def terre(x,z):return H[int(np.clip(round(z+24),0,48)),int(np.clip(round(x+24),0,48))]
# le houppier : des nuages de points à atteindre
att=[]
if CE:
    # penché vers l'eau, plus large que haut, en grandes masses
    M=[(c([8,60,0]),20,13,18),(c([-16,55,3]),18,12,16),(c([23,52,4]),17,12,16),(c([33,41,8]),13,8,13),(c([-32,43,6]),16,9,14),(c([12,47,17]),20,11,11),(c([12,74,-2]),14,8,12),(c([0,42,-14]),20,11,10),(c([22,67,-2]),12,8,12)]
    n=1900;tr=[[0,-1.6,0],[.5,3.5,.2],[1.8,7.5,.5],[2.9,11,.3],[4.2,14.5,.0]];pas,tue,voir,rb,rt=1.8,3.1,17,3.7,.10
else:
    M=[(c([-9,48,0]),15,3.2,12),(c([5,43,2]),17,3,13),(c([-22,40,3]),14,3,12),(c([-7,34,8]),20,3,10),(c([14,33,3]),14,3,12),(c([-28,29,5]),12,2.8,11),(c([-10,55,-1]),9,2.6,8),(c([20,24,6]),10,2.6,9),(c([0,26,12]),14,2.4,7)]
    n=1500;tr=[[0,-1.6,0],[-.5,2.6,.2],[-1.4,6,.3],[-2.3,9.4,.1]];pas,tue,voir,rb,rt=1.5,2.5,15,2.4,.085
V=c([m[1]*m[2]*m[3] for m in M],float);V/=V.sum()
while len(att)<n:
    k=R.choice(len(M),p=V);q=R.normal(size=3);q*=R.random()**(1/2.4)/np.linalg.norm(q);att.append(M[k][0]+q*c(M[k][1:]))
T,_=courbe(tr,10);N,pa=coloniser(att,T,pas,tue,voir,.45 if CE else .30,(0,-.02,0) if CE else (0,-.03,0));L,NO,r,ch=ramifier(N,pa,rb,rt,10)
dit(len(N),'nœuds,',len(L),'axes, rayon au-dessus du tronc %.2f'%r[9])
# évasement du pied et racines d'assise
L[0]=(L[0][0],L[0][1]*(1+.55*np.exp(-np.maximum(0,L[0][0][:,1])/rb*1.0)));axes(L,.24)
for i in range(7):
    a=i/7*6.283+R.uniform(-.35,.35);l=rb*R.uniform(1.2,2.4);u,v=np.cos(a),np.sin(a);w=R.uniform(-.35,.35);P=[[u*rb*.45,rb*R.uniform(.7,1.0),v*rb*.45]]
    for k,e in((.36,.10),(.62,-.04),(.85,-.18),(1,-.45)):x=(u-v*w*k)*(rb*.6+l*k);z=(v+u*w*k)*(rb*.6+l*k);P.append([x,terre(x,z)+e*rb,z])
    Q,ll=courbe(P,24);AX.append((Q,rb*R.uniform(.30,.40)*(1-.74*np.linspace(0,1,24)**.8),ll))
B=souder(.12 if CE else .10);co,no,lat,s,r1,ob=B.co,B.no,B.lat,B.s,B.r,B.ob
g=c([terre(a,b) for a,b in zip(co[:,0],co[:,2])]);haut=co[:,1]-g;fin=bruit(co*[9.,5.,9.],5);gros=bruit(co*.30,6);an=np.arctan2(lat[:,2]+lat[:,1]*.7,lat[:,0])
nz=np.stack([bruit(co*1.3,k) for k in(1,2,3)],1)-.5
if CE:# peau lisse brun gris, lenticelles couchées ; au pied, l'âge a fendu l'écorce
    q=np.stack([lat[:,0]*.55,s*3.4,lat[:,2]*.55+lat[:,1]*.4],1)+nz*[.5,1.1,.5];F1,F2,I=cell(q);le=smo(.30,.10,F1)*(I>.46)*smo(.3,.7,bruit(co*.7,12))
    q=np.stack([lat[:,0],s*.30,lat[:,2]+lat[:,1]*.7],1)/.62+nz*1.5;G1,G2,J=cell(q);vi=smo(26,5,haut)*smo(.8,2.2,r1);fis=1-(1-smo(0,.10+.45*bruit(co*.9,24),G2-G1))*vi
    h=.55*fis+.30*le+.12*fin;col=mx(c([.105,.078,.066])[None],c([.150,.128,.116])[None],np.clip(gros*1.4-.2,0,1))*(.62+.62*fin)[:,None];col=mx(col,c([.215,.160,.118])[None]*(.7+.5*fin)[:,None],le*.75);col=mx(c([.026,.019,.016])[None],col,.12+.88*fis);am=.26;tl=.62
else:# gris clair rayé, cicatrices rondes, plaques de lichen blanc
    q=np.stack([lat[:,0]*2.6,s*.42,lat[:,2]*2.6+lat[:,1]*2],1)+nz*1.1;st=bruit(q,13)*.6+bruit(q*2.3,14)*.4;cr=smo(.0,.10,np.abs(bruit(np.stack([lat[:,0]*.5,s*2.1,lat[:,2]*.5],1)+nz*1.4,15)-.5))
    q=co*.55+nz*.3;F1,F2,I=cell(q);ci=smo(.20,.12,F1)*(I>.78)*smo(.5,1.2,r1);h=st*.5+.22*cr-.5*ci;col=mx(c([.118,.098,.080])[None],c([.225,.200,.168])[None],smo(.3,.7,st))*(.70+.45*fin)[:,None];col=mx(col*.45,col,.35+.65*cr);col=mx(col,c([.05,.035,.026])[None],ci*.7);am=.13;tl=.55
li=smo(tl,tl+.12,bruit(co*.55,9)*.62+bruit(co*2.4,10)*.38)*smo(.3,1.1,r1)*(.45 if CE else .75);col=mx(col,c([.30,.32,.27] if CE else [.42,.43,.38])[None]*(.7+.6*fin)[:,None],li)
mo=smo(7,.3,haut+(bruit(co*.7,11)-.5)*9)*smo(-.35,.55,no[:,1]+.28)*.86;col=mx(col,c([.070,.110,.026])[None]*(.55+fin)[:,None],mo)
couleur(ob.data,np.clip(col,0,1));poser(ob,co+no*((h-.4)*am*np.minimum(1.3,r1**.7)+(bruit(co*.7,8)-.5)*.34*np.minimum(1,r1*.4))[:,None]);dit('écorce sculptée')
ba=alleger(ob,TR);derouler(B,ba);fi=objet('fin',tubes(FIN,6));bn=[.085,.062,.052] if CE else [.150,.110,.075];couleur(fi.data,np.tile(c(bn),(len(fi.data.vertices),1)))
NM,K,A=cuire(ob,ba,TX,.18,.6,3.,20,bn);images(esp,NM,K,A)
# attaches du feuillage : les nœuds fins, assez espacés ; la direction est celle du rameau
X=[];esp0=3.7 if CE else 2.8
ordre=np.argsort(r+R.random(len(r))*.05)
for i in ordre:
    if r[i]>.34 or pa[i]<0:continue
    p=NO[i]
    if X and np.min(np.linalg.norm((c([x[0] for x in X])-p)*([1,1.2,1] if CE else [1,1.9,1]),axis=1))<esp0:continue
    X.append((p,(NO[i]-NO[pa[pa[i]]])))
P=c([x[0] for x in X]);d=c([x[1] for x in X]);d/=np.linalg.norm(d,axis=1)[:,None];ct=P.mean(0);oc=[]
for p in P:
    v=P-p;h=np.hypot(v[:,0],v[:,2]);oc.append(((h<v[:,1]*.75+1.5)&(v[:,1]>1.5)).sum())
oc=np.exp(-(.055 if CE else .045)*c(oc));dit(len(P),'bouquets ; ciel vu',oc.min().round(2),oc.mean().round(2))
o=paquet([coins_uv(ba),brindilles()]);o['r']=[[round(float(v),2) for v in a] for a in np.c_[P,d,oc]];ecrire(esp,o)
