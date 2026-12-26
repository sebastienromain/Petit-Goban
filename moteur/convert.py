# Convertit un réseau KataGo (.bin.gz, version 8) vers le format compact lu par goban.c : poids sur 8 bits, une échelle par canal de sortie.
import gzip,sys,struct,re,numpy as np
D=gzip.open(sys.argv[1]).read();pos=0
def tok():
    global pos
    while D[pos:pos+1].isspace():pos+=1
    s=pos
    while not D[pos:pos+1].isspace():pos+=1
    return D[s:pos].decode()
def fl(n):
    global pos
    while D[pos:pos+1]!=b'@':pos+=1
    assert D[pos:pos+5]==b'@BIN@';pos+=5;a=np.frombuffer(D,'<f4',n,pos);pos+=4*n;return a
def conv():tok();y,x,i,o,_,_=[int(tok())for _ in range(6)];return y,i,o,fl(y*x*i*o)
def mat():tok();i,o=int(tok()),int(tok());return 1,i,o,fl(i*o)
def bias():tok();n=int(tok());return fl(n)
def bn():
    tok();n=int(tok());e=float(tok());hs,hb=int(tok()),int(tok());m,v=fl(n),fl(n);s=fl(n) if hs else np.ones(n,'f4');b=fl(n) if hb else np.zeros(n,'f4');S=s/np.sqrt(v+e);return S,b-S*m
act=tok
name,ver,nf,ng=tok(),int(tok()),int(tok()),int(tok());print(name,ver,nf,ng);assert ver==8
tname=tok();h=[int(tok())for _ in range(6)];print(tname,h)
net={'nb':h[0],'c':h[1],'i':conv(),'g':mat(),'b':[]}
for _ in range(h[0]):
    k=tok();tok();b={'t':int(k=='gpool_block')};assert k in('ordinary_block','gpool_block'),k
    b['n1']=bn();act();b['c1']=conv()
    if b['t']:b['cg']=conv();b['ng']=bn();act();b['mg']=mat()
    b['n2']=bn();act();b['c2']=conv();net['b'].append(b)
net['tip']=bn();act();tok()
P=net['p']=dict(p1=conv(),g1=conv(),gn=bn(),_=act(),gb=mat(),pn=bn(),__=act(),p2=conv(),gp=mat());tok()
V=net['v']=dict(v1=conv(),vn=bn(),_=act(),v2=mat(),v2b=bias(),__=act(),v3=mat(),v3b=bias(),sv=mat(),svb=bias(),vo=conv())
print('fin',pos,len(D),V['sv'][2])
def q(c):
    k,i,o,w=c;w=w.reshape(-1,o)
    # échelle qui minimise l'erreur quadratique, pas seulement le maximum
    m=np.abs(w).max(0)+1e-12;best=None
    for r in(1,.9,.8,.7,.6):
        s=m*r/127;e=((np.clip(np.round(w/s),-127,127)*s-w)**2).sum(0)
        if best is None:best=(e,s)
        else:z=e<best[0];best=(np.where(z,e,best[0]),np.where(z,s,best[1]))
    s=best[1];return s.astype('<f4').tobytes()+np.clip(np.round(w/s),-127,127).astype('i1').tobytes()
O=[struct.pack('<3i',0x4f424f47,net['nb'],net['c']),q(net['i']),q(net['g'])]
cv=lambda c:O.append(struct.pack('<3i',*c[:3])+q(c));nm=lambda n:O.append(struct.pack('<i',len(n[0]))+n[0].astype('<f4').tobytes()+n[1].astype('<f4').tobytes());bi=lambda b:O.append(b.astype('<f4').tobytes())
for b in net['b']:
    O.append(struct.pack('<i',b['t']));nm(b['n1']);cv(b['c1'])
    if b['t']:cv(b['cg']);nm(b['ng']);cv(b['mg'])
    nm(b['n2']);cv(b['c2'])
nm(net['tip']);cv(P['p1']);cv(P['g1']);nm(P['gn']);cv(P['gb']);nm(P['pn']);cv(P['p2']);cv(P['gp'])
cv(V['v1']);nm(V['vn']);cv(V['v2']);bi(V['v2b']);cv(V['v3']);bi(V['v3b']);cv(V['sv']);bi(V['svb']);cv(V['vo']);O.append(struct.pack('<i',0x4e4946))
if len(sys.argv)>2:
    o=b''.join(O);open(sys.argv[2],'wb').write(o);print(len(o))
