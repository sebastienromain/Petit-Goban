"""Rameaux, touffes et feuilles : modélisés feuille par feuille, puis photographiés par Blender sur fond transparent.
   python rameaux.py espèce variante [taille]   →  sortie/<espèce><variante>.png"""
from atelier import *
import atelier as at
esp,var=sys.argv[1],int(sys.argv[2]);Z=int(sys.argv[3]) if len(sys.argv)>3 else 512
S=ouvrir(1);R=graine(1000+var*17+sum(map(ord,esp)));u_=lambda a:a/np.linalg.norm(a)
V=[];Fa=[];C=[];nv=0
def ajouter(P,F,K):
    global nv
    V.append(np.asarray(P,float));Fa.extend([tuple(int(i)+nv for i in f) for f in F]);C.append(np.broadcast_to(np.asarray(K,float),(len(P),3)));nv+=len(P)
def tige(P,r,k,n=4):
    P=np.array(P,float);r=np.broadcast_to(r,len(P));d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;a=np.cross(d,[.3,.1,.95]);a/=np.linalg.norm(a,axis=1)[:,None];b=np.cross(d,a);h=np.arange(n)/n*6.283
    ajouter((P[:,None]+(a[:,None]*np.cos(h)[None,:,None]+b[:,None]*np.sin(h)[None,:,None])*r[:,None,None]).reshape(-1,3),[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(P)-1) for j in range(n)],k)
# --- gabarits : x le long de la feuille, y la face, z la largeur ; troisième terme : clarté (nervure claire, bord sombre)
def ovale(w,pli=.30,tombe=.16,st=(0,.12,.32,.55,.78,1),la=(.03,.62,1,.92,.55,0)):
    P=[];K=[];F=[]
    for u,l in zip(st,la):
        y=-tombe*u*u
        for q in(-1,0,1):P.append([u,y+pli*abs(q)*l*w/2,q*l*w/2]);K.append(1.14 if q==0 else 1-.10*(q<0))
    for i in range(len(st)-1):
        for q in(0,1):a=i*3+q;F.append((a,a+1,a+4,a+3))
    return c(P),F,c(K)
def palme():
    P=[[0,0,0]];K=[1.1];F=[];G=[(-2.15,.36),(-1.42,.66),(-.70,.92),(0,1.04),(.70,.92),(1.42,.66),(2.15,.36)]
    for a,l in G:
        d=c([np.cos(a),0,np.sin(a)]);e=c([-np.sin(a),0,np.cos(a)]);i=len(P)
        P+=[d*l*.30-e*l*.075+[0,.012,0],d*l*.56-e*l*.125+[0,.03-.05*l,0],d*l*.60-[0,.05*l,0],d*l*.56+e*l*.125+[0,.03-.05*l,0],d*l*.30+e*l*.075+[0,.012,0],d*l-[0,.17*l,0]];K+=[.95,.9,1.12,1,1,.92];F+=[(0,i,i+1,i+2),(0,i+2,i+3,i+4),(i+1,i+5,i+2),(i+2,i+5,i+3)]
    P=c(P);P[:,0]+=.10;P[0,0]=0;return P,F,c(K)
def corolle(cre=.42,lar=.30):# cinq pétales échancrés, en coupe
    P=[];K=[];F=[]
    for k in range(5):
        a=k*1.2566;d=c([np.cos(a),0,np.sin(a)]);e=c([-np.sin(a),0,np.cos(a)]);i=len(P);h=lambda t:[0,cre*t*(1.15-.45*t),0]
        P+=[d*.05,d*.45-e*lar*.85+h(.45),d*.85-e*lar*.9+h(.85),d*.92+h(.92),d*.85+e*lar*.9+h(.85),d*.45+e*lar*.85+h(.45),d*.5+h(.36)];K+=[.62,.98,1.03,1,1.03,.98,.92];F+=[(i,i+1,i+6),(i+1,i+2,i+6),(i+2,i+3,i+6),(i+3,i+4,i+6),(i+4,i+5,i+6),(i+5,i,i+6)]
    return c(P),F,c(K)
def planter(g,o,x,n,t,k):
    x=u_(x);n=n-x*n.dot(x);n=u_(n+1e-6);z=np.cross(x,n);P,F,K=g;ajouter(o+(P[:,:1]*x+P[:,1:2]*n+P[:,2:3]*z)*t,F,np.clip(c(k)[None]*K[:,None],0,1))
teinte=lambda L:(lambda a,b,t:a+(b-a)*t)(c(L[R.integers(len(L))]),c(L[R.integers(len(L))]),R.random())*R.uniform(.80,1.20)
trans=.35;cam=.17;F0=8.;cy=0;neige=False
# --- la ramille : elle pousse dans son volume, comme une vraie branche
def ramille(nuage,pied,pas=.36,tuer=.52,voir=4,rb=.060,rt=.014,k=(.085,.060,.048)):
    N,pa=coloniser(nuage,pied,pas,tuer,voir,.25,(0,.02,0));L,NO,r,ch=ramifier(N,pa,rb,rt,len(pied))
    for P,q in L:
        if len(P)>1:tige(P,q,c(k)*R.uniform(.8,1.25))
    return NO,pa,r,L
def nuee(n,G):
    V_=c([g[1]*g[2]*g[3] for g in G]);A=[]
    for _ in range(n):g=G[R.choice(len(G),p=V_/V_.sum())];q=R.normal(size=3);q*=R.random()**(1/2.6)/np.linalg.norm(q);A.append(c(g[0])+q*c(g[1:]))
    return A
pied=[[0,-2.3,0],[.05,-2.1,0],[0,-1.9,.05]]
if esp in('ce-feuille','ce-roux','ce-fleur'):
    b=R.uniform(-.5,.5);NO,pa,r,L=ramille(nuee(420 if esp=='ce-fleur' else 300,[([b,-.1,0],3.6,2.6,2.2),([-b*2,1.1,0],2.7,1.9,1.8)]),pied)
    if esp=='ce-fleur':
        g=corolle();trans=.30
        for i in range(3,len(NO)):# une ombelle à chaque nœud : quatre ou cinq fleurs au bout de leur pédoncule, tournées de tous côtés
            if R.random()<.18:continue
            for _ in range(R.integers(3,6)):
                d=u_(R.normal(size=3)+[0,.15,.35]);p=NO[i]+d*R.uniform(.22,.42);tige([NO[i],(NO[i]+p)/2+[0,-.03,0],p],.010,[.20,.17,.06],3)
                if R.random()<.10:planter(ovale(.5,.5,0),p,d,c([0,1.,0])+R.normal(size=3)*.2,.18,[.80,.28,.40])
                else:planter(g,p,np.cross(d,R.normal(size=3)),d,R.uniform(.17,.215),teinte([[.93,.80,.83],[.90,.70,.75],[.96,.90,.91]]));planter(ovale(1,.6,0),p+d*.03,np.cross(d,[.2,1,.1]),d,.06,[.72,.30,.32])
    else:
        g=ovale(.50);co=[[.075,.160,.034],[.115,.225,.050],[.060,.130,.030]] if esp=='ce-feuille' else [[.52,.17,.035],[.40,.070,.028],[.55,.34,.065],[.24,.20,.045],[.60,.24,.05]]
        for i in range(2,len(NO)):
            if r[i]>.04:continue
            for q in range(2 if R.random()<.45 else 1):
                t=u_(NO[i]-NO[pa[i]]);a=R.uniform(0,6.28);d=u_(t*.6+c([np.cos(a),0,np.sin(a)])*.9+[0,R.uniform(-.55,.15),0]);o=NO[i]+d*.10;tige([NO[i],o],.012,[.14,.12,.04],3);planter(g,o,d,c([0,1.,.25])+R.normal(size=3)*.38,R.uniform(.70,1.05),teinte(co))
elif esp[:3]=='pl-':# cerisier pleureur, d'après le Matabei-zakura et le Takizakura : une branchette en arc d'où tombent des lianes
    qu=esp[3:];trans=.34 if qu=='fleur' else .35 if qu in('feuille','roux') else 0;BO=c([.085,.060,.052]);AR=[];g=corolle();o_=ovale(.44)
    # la branchette arrive d'un côté, file, se divise et plie : jamais deux arceaux pareils
    se=[-1,1,-1,1][var%4];x0=-se*R.uniform(1.9,2.9);a0=R.uniform(.15,.50);px=lambda t:x0+se*t*R0
    R0=R.uniform(4.6,5.6);t=np.linspace(0,1,14);M0=np.stack([x0+se*t*R0,2.0+a0+R.uniform(.9,1.4)*np.sin(np.pi*np.minimum(1,t*.9)**.75)-1.7*t**3+.14*np.sin(t*9+var),.25*np.sin(t*4+var)],1);AR.append(M0);tige(M0,np.linspace(.062,.022,14),BO,5)
    for q0,s in((3,1),(6,-1),(8,1)):
        o=M0[q0];l=R.uniform(1.3,2.7);d=c([se*R.uniform(.35,.95) if s>0 else -se*R.uniform(.2,.7),R.uniform(.15,.75),s*.4]);t1=np.linspace(0,1,14)[:,None];P=o+d*l*t1-c([0,1,0])*l*.75*t1**2.2;tige(P,np.linspace(.040,.018,14),BO,5);AR.append(P)
    LI=[]
    for k in range({'fleur':18,'feuille':18,'roux':16}.get(qu,20)):
        P0=AR[k%4];q=P0[int(np.clip(((k//4+R.random())/4)*13+1,1,13))];l=1.2+5.9*R.random()**1.25;n=int(l/.13);v=c([np.sign(q[0]+R.normal()*.4)*R.uniform(.15,.55),R.uniform(.1,.35),R.uniform(-.4,.5)]);ph=R.uniform(0,6,3);t=np.linspace(0,l,n)
        P=q+np.stack([v[0]*(1-np.exp(-t*1.4))+.10*np.sin(t*.9+ph[0])-.10*np.sin(ph[0])+.025*np.sin(t*4+ph[2]),v[1]*(np.exp(-t*1.2)-1)*-.8*np.exp(-t*.5)-t,v[2]*(1-np.exp(-t*1.4))+.08*np.sin(t*1.1+ph[1])],1);P=P[P[:,1]>-3.85];LI.append((P,l));w=np.linspace(.024,.010,len(P));tige(P,w,BO*R.uniform(.85,1.3),4)
        if qu[:2]=='nu':
            for i in range(4,len(P),3):
                if R.random()<.45:
                    d=u_(c([R.normal(),-1.0,R.normal()]));e=P[i]+d*R.uniform(.25,1.0);tige([P[i],(P[i]+e)/2+[0,.05,0],e],[.012,.010,.008],BO,3)
                planter(ovale(.5,.6,0),P[i],u_(c([R.normal(),-.8,R.normal()])),c([0,.3,1.]),.13,[.17,.085,.065])
            if qu=='nu-neige':tige(P+c([.012,.016,.006]),w*.95*smo(.35,.6,bruit(P*1.6)),[.84,.88,.93],4)
            continue
        for i in range(2,len(P),2 if qu=='fleur' else 3):
            u=i/len(P)
            if R.random()<(.06+.30*u**3):continue
            if qu=='fleur':
                for _ in range(R.integers(3,6) if u<.85 else R.integers(1,4)):
                    d=u_(R.normal(size=3)+[0,-.55,.40]);p=P[i]+d*R.uniform(.18,.38)*(1.1-.35*u);tige([P[i],(P[i]+p)/2+[0,.03,0],p],.009,[.24,.13,.08],3)
                    if R.random()<.06+.5*u**4:planter(ovale(.55,.5,0),p,d,c([0,1.,0])+R.normal(size=3)*.2,.17,[.80,.24,.38])
                    else:planter(g,p,np.cross(d,R.normal(size=3)),d,R.uniform(.165,.215),teinte([[.95,.74,.80],[.92,.60,.70],[.97,.86,.89]]));planter(ovale(1,.6,0),p+d*.03,np.cross(d,[.2,1,.1]),d,.06,[.70,.22,.28])
            else:
                for _ in range(R.integers(1,4)):
                    a=R.uniform(0,6.28);d=u_(c([np.cos(a)*.75,-.75,np.sin(a)*.75]));p=P[i]+d*.12;tige([P[i],p],.010,[.16,.12,.04],3);planter(o_,p,d,c([0,.6,.6])+R.normal(size=3)*.45,R.uniform(.55,.90)*(1.1-.35*u),teinte([[.075,.160,.034],[.115,.225,.050],[.060,.130,.030]] if qu=='feuille' else [[.52,.17,.035],[.40,.070,.028],[.55,.34,.065],[.24,.20,.045],[.60,.24,.05]]))
    # la branchette aussi est vêtue
    for P in AR:
        P=c(P)
        for i in range(1,14):
            if qu[:2]=='nu':
                if qu=='nu-neige':continue
                planter(ovale(.5,.6,0),P[i],u_(R.normal(size=3)),c([0,.3,1.]),.14,[.17,.085,.065]);continue
            for _ in range(R.integers(0,5) if qu=='fleur' else R.integers(0,4)):
                d=u_(R.normal(size=3)+[0,-.15,.3]);p=P[i]+d*R.uniform(.15,.40)
                if qu=='fleur':planter(g,p,np.cross(d,R.normal(size=3)),d,R.uniform(.165,.215),teinte([[.95,.74,.80],[.92,.60,.70],[.97,.86,.89]]))
                else:planter(o_,p,u_(d-[0,.6,0]),c([0,.8,.5])+R.normal(size=3)*.4,R.uniform(.55,.85),teinte([[.075,.160,.034],[.115,.225,.050],[.060,.130,.030]] if qu=='feuille' else [[.52,.17,.035],[.40,.070,.028],[.55,.34,.065],[.60,.24,.05]]))
        if qu=='nu-neige':tige(P+[0,.055,.02],np.linspace(.060,.030,14)*smo(.25,.5,bruit(P*1.3)),[.84,.88,.93],5)
elif esp in('er-feuille','er-roux'):
    trans=.42;cam=.30;y0=R.uniform(-.2,.2);NO,pa,r,L=ramille(nuee(330,[([-.4,-1.35+y0,.2],3.4,.22,2.2),([.5,.15+y0,-.1],3.7,.24,2.4),([-.2,1.6+y0,-.3],2.7,.22,1.8)]),pied,.34,.46,4,.055,.013,(.150,.085,.055))
    g=palme();co=[[.125,.270,.045],[.170,.330,.060],[.090,.205,.036]] if esp=='er-feuille' else [[.58,.050,.022],[.72,.150,.028],[.36,.024,.022],[.78,.28,.040],[.62,.080,.025]]
    for i in range(2,len(NO)):
        if r[i]>.036:continue
        t=u_(NO[i]-NO[pa[i]])
        for q in(-1,1):# feuilles opposées, étalées à plat, la pointe qui retombe
            d=u_(t*.5+np.cross(t,[0,1,0])*q*.9+[0,-.22,0]+R.normal(size=3)*.22);o=NO[i]+d*.18;tige([NO[i],o],.009,[.30,.08,.04],3);planter(g,o,d,c([0,1.,.30])+R.normal(size=3)*.30,R.uniform(.40,.60),teinte(co))
elif esp in('nu','nu-neige'):
    trans=0;NO,pa,r,L=ramille(nuee(640,[([0,-.1,0],3.8,2.6,2.0),([.3,1.2,0],2.8,1.9,1.6)]),pied,.32,.40,4,.060,.013,(.085,.066,.056))
    for i in range(3,len(NO)):
        if r[i]<.016 and R.random()<.5:planter(ovale(.5,.6,0),NO[i],u_(NO[i]-NO[pa[i]]),c([0,1.,.2]),.12,[.16,.085,.06])
    if esp=='nu-neige':
        for P,q in L:
            if len(P)<3:continue
            d=np.gradient(P,axis=0);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;pl=1-np.abs(d[:,1])*.8;w=np.maximum(.002,(.012+q*.85)*pl**2*smo(.36,.62,bruit(P*1.1)));tige(P+c([0,1,.10])*(q*.80+w*.35)[:,None],w,[.84,.88,.93],5)
elif esp=='azalee':# pousses courtes et serrées, coupées au ras du massif ; deux variantes en fleurs
    F0=3.4;trans=.25;g=ovale(.46,.35,.10);f=corolle(.55,.34)
    for k in range(74):
        a=R.uniform(0,6.28);q=np.sqrt(R.random())*1.30;b=c([np.cos(a)*q,-.75+R.uniform(0,.25)+.55*(1-(q/1.2)**2),np.sin(a)*q]);x=u_(c([np.cos(a)*q*.5,1.,np.sin(a)*q*.5])+R.normal(size=3)*.16);e=b+x*R.uniform(.34,.55);tige([b-x*.22,b,e],[.022,.016,.010],[.115,.075,.050],3)
        for j in range(17):h=(j+.5)/17;d=u_(x*(.25+.55*h)+c([np.cos(j*2.4),0,np.sin(j*2.4)])*(1.05-.5*h));planter(g,b+(e-b)*(.15+.85*h),d,x+R.normal(size=3)*.2,R.uniform(.26,.36)*(1.1-.3*h),teinte([[.050,.115,.026],[.085,.170,.038],[.040,.090,.022]])*(.75+.45*h))
        if var>1 and R.random()<.62:
            for j in range(R.integers(1,4)):d=u_(x+R.normal(size=3)*.45);planter(f,e+d*.05,np.cross(d,R.normal(size=3)),d,R.uniform(.22,.30),teinte([[.80,.17,.36],[.86,.34,.52]] if var==2 else [[.88,.58,.68],[.92,.74,.80]]))
elif esp=='bambou':# d'Arashiyama : tiges fines qui retombent, éventails de feuilles effilées
    F0=28.;trans=.40;g=ovale(.15,.35,.22,(0,.06,.25,.5,.78,1),(.05,.75,1,.86,.45,0))
    for k in range(30):
        a=(k+R.random())/30*6.283;l=R.uniform(6.5,12.5);o=c([R.uniform(-1.6,1.6),R.uniform(1,5),R.uniform(-1,1)]);v=c([np.cos(a),R.uniform(.05,.6)+.35*np.sin(a),np.sin(a*1.7)*.55]);P=[]
        for t in np.linspace(0,1,9):P.append(o+v*l*t+c([0,-l*.62*t**2.1,0]))
        P=c(P);tige(P,np.linspace(.085,.022,9),[.20,.24,.08])
        for i in range(2,9):
            t=u_(P[i]-P[i-1])
            for s in(-1,1):
                if R.random()<.2:continue
                x=u_(t*.7+np.cross(t,[0,.3,1])*s*R.uniform(.3,1.)+[0,-.35,0]);n=R.integers(3,7);e=P[i]+x*R.uniform(.4,1.3);tige([P[i],e],[.03,.02],[.20,.24,.08],3);w=np.cross(x,[0,0,1.]) 
                for j in range(n):h=(j-(n-1)/2)*.36+R.normal()*.10;d=u_(x*np.cos(h)+w*np.sin(h)+[0,-.30,R.normal()*.25]);planter(g,e,d,c([.2*R.normal(),.7,.8])+R.normal(size=3)*.3,R.uniform(1.5,2.9),teinte([[.13,.25,.050],[.22,.35,.085],[.095,.19,.040]]))
elif esp=='herbe':# laîches (0, 1), fougères (2, 3) : teinte presque neutre, le jardin les colore selon la saison
    F0=1.;cy=.5;cam=.0;trans=.3;bl=c([.80,.86,.62])
    if var<2:
        for k in range(150 if var else 120):
            a=R.uniform(0,6.28);l=R.uniform(.40,1.05)*(1. if var else .95);v=R.uniform(.10,1.05)*(1. if var else .85);o=c([R.normal()*.045,-.01,R.normal()*.045]);P=[]
            for t in np.linspace(0,1,8):P.append(o+c([np.cos(a)*v*l*t**1.35*.62,l*(.96*t-.42*v*t**2.6),np.sin(a)*v*l*t**1.35*.62]))
            P=c(P);w=.0105*np.sin(np.pi*np.linspace(.22,1,8)**.8)+.0006;d=np.cross(np.gradient(P,axis=0),[np.cos(a+.9),0,np.sin(a+.9)]);d/=np.linalg.norm(d,axis=1)[:,None]+1e-9;k_=teinte([bl,bl*[1.1,.96,.7],bl*.8]);sec=R.random()<.10;k_=c([.95,.78,.45])*.8 if sec else k_
            sh=np.linspace(.42,1.1,8)[:,None];ajouter(np.concatenate([P-d*w[:,None],P+[0,0,.003],P+d*w[:,None]]),[(i,i+1,i+9,i+8) for i in range(7)]+[(i+8,i+9,i+17,i+16) for i in range(7)],np.clip(np.concatenate([k_*sh*.92,k_*sh*1.1,k_*sh]),0,1))
    else:
        g=ovale(.42,.2,.1)
        for k in range(11):
            a=k*2.4+R.uniform(-.3,.3);l=R.uniform(.72,1.02);v=R.uniform(.55,.95);x=c([np.cos(a),0,np.sin(a)]);P=c([[0,0,0]+x*v*l*t**1.2*.52+c([0,l*(1.0*t-.60*v*t**2.4),0]) for t in np.linspace(0,1,24)]);tige(P,np.linspace(.0065,.0015,24),[.42,.34,.16],3);z=c([-x[2],0,x[0]]);k_=teinte([bl,bl*[.9,1,.8]])*(.62+.5*R.random())
            for i in range(4,24):
                t=i/23;w=.17*np.sin(np.pi*min(1,(1-t)*.90+.06))**.8*l;ax=u_(np.gradient(P,axis=0)[i])
                for s in(-1,1):
                    e=u_(z*s+ax*.38-[0,.18,0]);n=max(3,int(w/.021))
                    for j in range(n):h=(j+.6)/n;o=P[i]+e*w*h;[planter(g,o,u_(ax*q+e*.55),np.cross(z,ax)*1.+R.normal(size=3)*.1,.030*(1.25-.8*h),k_*(.8+.3*t)) for q in(-1,1)]
elif esp=='tapis':# la surface d'un massif taillé, vue de face, qui se répète sans raccord
    F0=8.;cam=np.pi/2;trans=.2;g=ovale(.46,.35,.10);n=26
    for i in range(n):
        for j in range(n):
            o=c([(i+R.random())/n*8-4,-R.random()**2*.45,(j+R.random())/n*8-4]);x=u_(c([R.normal()*.22,1,R.normal()*.22]));t0=R.uniform(.24,.36);k0=c(teinte([[.050,.115,.026],[.085,.170,.038],[.040,.090,.022]]));ph=R.uniform(0,6);cp=[(a,b) for a in(-8,0,8) for b in(-8,0,8) if abs(o[0]+a)<4.6 and abs(o[2]+b)<4.6]
            for q in range(11):
                h=(q+.5)/11;d=u_(x*(.12+.70*h)+c([np.cos(ph+q*2.4),0,np.sin(ph+q*2.4)])*(1.05-.55*h));e=R.normal(size=3)*.15
                for a,b in cp:planter(g,o+c([a,h*.26,b]),d,x+e,t0*(1.1-.35*h),k0*(.55+.62*h))
    ajouter([[-9,-.62,-9],[9,-.62,-9],[9,-.62,9],[-9,-.62,9]],[(0,1,2,3)],[.018,.028,.010])
elif esp=='nenuphar':# vu de dessus : fente, nervures rayonnantes, bord relevé par endroits
    F0=2.16;cam=np.pi/2;trans=.1;n=72;m=14;fe=R.uniform(.10,.20);ph=R.uniform(0,6);P=[];K=[];k0=c([.55,.62,.41])
    for j in range(m+1):
        q=j/m
        for i in range(n+1):
            a=fe*(1-.55*q)+(6.283-2*fe*(1-.55*q))*i/n;e=.985+.012*np.sin(a*9+ph)+.02*np.sin(a*3+ph);bo=smo(.86,1,c([q]))[0]*(.05+.05*np.sin(a*2+ph));P.append([np.cos(a)*q*e,bo+.012*np.sin(a*22)*q,np.sin(a)*q*e]);ne=np.exp(-((a*22/6.283)%1-.5)**2*60)*(1-q*.6);K.append(k0*(.62+.42*q-.20*ne+.16*(np.sin(a*3+ph)*q*.5))+c([.16,.03,.0])*smo(.93,1,c([q]))[0]*.6)
    K=np.clip(c(K)*(.82+.36*bruit(c(P)*7.))[:,None],0,1)
    for _ in range(R.integers(2,6)):q=c(P);o=R.uniform(-.7,.7,2);d=np.hypot(q[:,0]-o[0],q[:,2]-o[1]);K=mx(K,c([.55,.40,.18])[None],smo(.13,.04,d)*.7)
    ajouter(P,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(m) for i in range(n)],K)
V=np.concatenate(V);C=np.concatenate(C);m=bpy.data.meshes.new('a');m.from_pydata(V.tolist(),[],Fa);couleur(m,C)
mt=bpy.data.materials.new('a');mt.use_nodes=True;t=mt.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='Col';d=t.nodes.new('ShaderNodeBsdfDiffuse');e=t.nodes.new('ShaderNodeBsdfTranslucent');x=t.nodes.new('ShaderNodeMixShader');x.inputs[0].default_value=trans;[t.links.new(a.outputs[0],q.inputs[0]) for q in(d,e)];t.links.new(d.outputs[0],x.inputs[1]);t.links.new(e.outputs[0],x.inputs[2]);t.links.new(x.outputs[0],o.inputs[0]);m.materials.append(mt);objet('a',m)
w=bpy.data.worlds.new('w');w.use_nodes=True;S.world=w;t=w.node_tree;bg=t.nodes['Background'];tc=t.nodes.new('ShaderNodeTexCoord');sp=t.nodes.new('ShaderNodeSeparateXYZ');mr=t.nodes.new('ShaderNodeMapRange')
for i,v in((1,-.5),(2,.7),(3,.14),(4,1.45)):mr.inputs[i].default_value=v
t.links.new(tc.outputs['Generated'],sp.inputs[0]);t.links.new(sp.outputs[1],mr.inputs[0]);t.links.new(mr.outputs[0],bg.inputs[1]);bg.inputs[0].default_value=(1,1,1,1)
S.cycles.samples=40;S.cycles.use_denoising=False;S.render.resolution_x=S.render.resolution_y=Z;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=F0;cd.clip_end=200;ca=objet('c',cd);S.camera=ca;ca.location=Vector((0,cy+np.sin(cam)*40,np.cos(cam)*40));ca.rotation_euler=(-cam,0,0);S.render.filepath=O+esp+str(var)+'.png';bpy.ops.render.render(write_still=True);dit('image',esp,var,len(Fa),'faces')
if esp=='tapis':# la même surface, en relief
    t=mt.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');g=t.nodes.new('ShaderNodeNewGeometry');sp=t.nodes.new('ShaderNodeSeparateXYZ');cb=t.nodes.new('ShaderNodeCombineXYZ');ab=t.nodes.new('ShaderNodeMath');ab.operation='ABSOLUTE';em=t.nodes.new('ShaderNodeEmission');vm=t.nodes.new('ShaderNodeVectorMath');vm.operation='MULTIPLY_ADD';vm.inputs[1].default_value=(.5,.5,.5);vm.inputs[2].default_value=(.5,.5,.5);nz=t.nodes.new('ShaderNodeMath');nz.operation='MULTIPLY';nz.inputs[1].default_value=-1
    t.links.new(g.outputs['Normal'],sp.inputs[0]);t.links.new(sp.outputs[0],cb.inputs[0]);t.links.new(sp.outputs[2],nz.inputs[0]);t.links.new(nz.outputs[0],cb.inputs[1]);t.links.new(sp.outputs[1],ab.inputs[0]);t.links.new(ab.outputs[0],cb.inputs[2]);t.links.new(cb.outputs[0],vm.inputs[0]);t.links.new(vm.outputs[0],em.inputs[0]);t.links.new(em.outputs[0],o.inputs[0]);S.view_settings.view_transform='Raw';S.cycles.samples=16;S.render.filepath=O+'tapis-n.png';bpy.ops.render.render(write_still=True)
