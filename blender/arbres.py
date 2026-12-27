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
    # pleureur de petit jardin : 4 m et demi, un tronc souple de vingt centimètres, une fourche à hauteur d'homme, des branches fines qui s'arquent en ombrelle
    tr=[[0,-1.5,0],[.5,3.5,.2],[1.9,8.5,.5],[2.3,12.5,.4],[1.1,17,.1]]
    BR=[(9,.70,[[-2.5,23,-1],[-5,29,-2],[-10,34,-3],[-17,34.5,-3.5],[-24,30,-3.5]]),(9,.74,[[2.6,23,0],[1.8,30,-.6],[4,37,-1],[9,41,-1.5],[15,39.5,-2]]),(8,.62,[[5.2,19,1.5],[10,25,2],[16,29,2.4],[23,28.5,3],[28,24,3.5]]),(7,.54,[[-2.5,17.5,3],[-8,22.5,5.5],[-15,24.5,7.5],[-22,22,9]]),(9,.52,[[1.4,22,5],[2,27.5,10],[3,29,15],[4,27,19]]),(9,.50,[[0,23,-5],[-2,29,-10],[-1,31,-15]])]
    M=[(c([-18,35,-3]),11,2.6,10),(c([-6,38,-4]),10,2.8,9),(c([9,42,-1]),12,2.6,10),(c([20,32,2]),11,2.6,10),(c([26,27,4]),7,2.2,8),(c([-18,26,8]),10,2.4,9),(c([2,31,14]),11,2.6,9),(c([-1,33,-13]),11,2.6,8),(c([14,34,11]),9,2.4,8),(c([-8,31,8]),9,2.4,8)]
    n=5200;pas,tue,voir,rb,rt=1.15,2.0,15,1.12,.062
else:
    M=[(c([-9,48,0]),15,3.2,12),(c([5,43,2]),17,3,13),(c([-22,40,3]),14,3,12),(c([-7,34,8]),20,3,10),(c([14,33,3]),14,3,12),(c([-28,29,5]),12,2.8,11),(c([-10,55,-1]),9,2.6,8),(c([20,24,6]),10,2.6,9),(c([0,26,12]),14,2.4,7)]
    n=1500;tr=[[0,-1.6,0],[-.5,2.6,.2],[-1.4,6,.3],[-2.3,9.4,.1]];pas,tue,voir,rb,rt=1.5,2.5,15,2.4,.085
V=c([m[1]*m[2]*m[3] for m in M],float);V/=V.sum()
while len(att)<n:
    k=R.choice(len(M),p=V);q=R.normal(size=3);q*=R.random()**(1/2.4)/np.linalg.norm(q);att.append(M[k][0]+q*c(M[k][1:])-([0,.026*((q[0]*M[k][1])**2+(q[2]*M[k][3])**2),0] if CE else 0))
T,_=courbe(tr,10);T=list(T);pa0=[-1]+list(range(9));pl={}
if CE:
    for d,r0,P in BR:
        Q,l=courbe([T[d]]+P,8);Q,l=courbe([T[d]]+P,max(6,int(l/1.35)));k=d
        for j,q in enumerate(Q[1:]):T.append(q+R.normal(0,.10,3));pa0.append(k);k=len(T)-1;pl[k]=r0*(1-.84*(j/len(Q))**.8)
N,pa=coloniser(att,T,pas,tue,voir,.42 if CE else .30,(0,.0,0) if CE else (0,-.03,0),pa0=pa0);L,NO,r,ch=ramifier(N,pa,rb,rt,10,pl)
dit(len(N),'nœuds,',len(L),'axes, rayon au-dessus du tronc %.2f'%r[9])
# évasement du pied et racines d'assise
L[0]=(L[0][0],L[0][1]*(1+(.34 if CE else .55)*np.exp(-np.maximum(0,L[0][0][:,1])/rb*(1.5 if CE else 1.))));axes(L,.24)
for i in range(7):
    a=i/7*6.283+R.uniform(-.35,.35);l=rb*R.uniform(1.4,2.8);u,v=np.cos(a),np.sin(a);w=R.uniform(-.35,.35);P=[[u*rb*.45,rb*R.uniform(.7,1.0)*(.75 if CE else 1),v*rb*.45]]
    for k,e in((.36,.04),(.62,-.10),(.85,-.24),(1,-.5))if CE else((.36,.10),(.62,-.04),(.85,-.18),(1,-.45)):x=(u-v*w*k)*(rb*.6+l*k);z=(v+u*w*k)*(rb*.6+l*k);P.append([x,terre(x,z)+e*rb,z])
    Q,ll=courbe(P,24);AX.append((Q,rb*R.uniform(.30,.40)*(.8 if CE else 1)*(1-.74*np.linspace(0,1,24)**.8),ll))
B=souder(.085 if CE else .10);co,no,lat,s,r1,ob=B.co,B.no,B.lat,B.s,B.r,B.ob
g=c([terre(a,b) for a,b in zip(co[:,0],co[:,2])]);haut=co[:,1]-g;fin=bruit(co*[9.,5.,9.],5);gros=bruit(co*.30,6);an=np.arctan2(lat[:,2]+lat[:,1]*.7,lat[:,0])
nz=np.stack([bruit(co*1.3,k) for k in(1,2,3)],1)-.5
if CE:# peau lisse brun gris, lenticelles couchées ; au pied, l'âge a fendu l'écorce
    q=np.stack([lat[:,0]*.55,s*3.4,lat[:,2]*.55+lat[:,1]*.4],1)+nz*[.5,1.1,.5];F1,F2,I=cell(q);le=smo(.30,.10,F1)*(I>.46)*smo(.3,.7,bruit(co*.7,12))
    q=np.stack([lat[:,0],s*.30,lat[:,2]+lat[:,1]*.7],1)/.62+nz*1.5;G1,G2,J=cell(q);vi=smo(22,8,haut)*smo(.5,1.1,r1);fis=1-(1-smo(0,.10+.45*bruit(co*.9,24),G2-G1))*vi
    h=.55*fis+.30*le+.12*fin;col=mx(c([.105,.078,.066])[None],c([.150,.128,.116])[None],np.clip(gros*1.4-.2,0,1))*(.62+.62*fin)[:,None];col=mx(col,c([.215,.160,.118])[None]*(.7+.5*fin)[:,None],le*.75);col=mx(c([.026,.019,.016])[None],col,.12+.88*fis);am=.26;tl=.62
else:# gris clair rayé, cicatrices rondes, plaques de lichen blanc
    q=np.stack([lat[:,0]*2.6,s*.42,lat[:,2]*2.6+lat[:,1]*2],1)+nz*1.1;st=bruit(q,13)*.6+bruit(q*2.3,14)*.4;cr=smo(.0,.10,np.abs(bruit(np.stack([lat[:,0]*.5,s*2.1,lat[:,2]*.5],1)+nz*1.4,15)-.5))
    q=co*.55+nz*.3;F1,F2,I=cell(q);ci=smo(.20,.12,F1)*(I>.78)*smo(.5,1.2,r1);h=st*.5+.22*cr-.5*ci;col=mx(c([.118,.098,.080])[None],c([.225,.200,.168])[None],smo(.3,.7,st))*(.70+.45*fin)[:,None];col=mx(col*.45,col,.35+.65*cr);col=mx(col,c([.05,.035,.026])[None],ci*.7);am=.13;tl=.55
li=smo(tl,tl+.12,bruit(co*.55,9)*.62+bruit(co*2.4,10)*.38)*smo(.3,1.1,r1)*(.45 if CE else .75);col=mx(col,c([.30,.32,.27] if CE else [.42,.43,.38])[None]*(.7+.6*fin)[:,None],li)
mo=smo(3 if CE else 7,.3,haut+(bruit(co*.7,11)-.5)*9)*smo(-.35,.55,no[:,1]+.28)*.86;col=mx(col,c([.070,.110,.026])[None]*(.55+fin)[:,None],mo)
couleur(ob.data,np.clip(col,0,1));poser(ob,co+no*((h-.4)*am*np.minimum(1.3,r1**.7)+(bruit(co*.7,8)-.5)*.34*np.minimum(1,r1*.4)+(smo(0,7,haut)*((bruit(co*.26,31)-.5)*1.5+(bruit(co*.6,32)-.5)*.6)*smo(1.4,3.2,r1)+.24*smo(-.5,5,haut)*np.minimum(r1,3.4)**.9*(np.abs(np.sin(an*2.5+s*.13+4*bruit(co*.10,33)))**.7-.6)*smo(1.0,2.6,r1)*smo(30,14,haut)) if CE else 0)[:,None]);dit('écorce sculptée')
ba=alleger(ob,TR);derouler(B,ba);fi=objet('fin',tubes(FIN,6));bn=[.085,.062,.052] if CE else [.150,.110,.075];couleur(fi.data,np.tile(c(bn),(len(fi.data.vertices),1)))
NM,K,A=cuire(ob,ba,TX,.18,.6,3.,20,bn);images(esp,NM,K,A)
# attaches du feuillage : les nœuds fins, assez espacés ; la direction est celle du rameau
X=[];esp0=3.0 if CE else 2.8
ordre=np.argsort(r+R.random(len(r))*.05)
for i in ordre:
    if r[i]>(.20 if CE else .34) or pa[i]<0:continue
    p=NO[i]
    if CE and bruit(p[None]*[.085,.085,.05],41)[0]<.34:continue # des trouées : on voit les bras et le ciel
    if X and np.min(np.linalg.norm((c([x[0] for x in X])-p)*([1,1.2,1] if CE else [1,1.9,1]),axis=1))<esp0:continue
    X.append((p,(NO[i]-NO[pa[pa[i]]])))
P=c([x[0] for x in X]);d=c([x[1] for x in X]);d/=np.linalg.norm(d,axis=1)[:,None];ct=P.mean(0);oc=[]
for p in P:
    v=P-p;h=np.hypot(v[:,0],v[:,2]);oc.append(((h<v[:,1]*.75+1.5)&(v[:,1]>1.5)).sum())
oc=np.exp(-(.055 if CE else .045)*c(oc));dit(len(P),'bouquets ; ciel vu',oc.min().round(2),oc.mean().round(2))
o=paquet([coins_uv(ba),brindilles()]);o['r']=[[round(float(v),2) for v in a] for a in np.c_[P,d,oc]];ecrire(esp,o)
