/* La pièce : murs de terre, charpente, alcôve en creux, cloisons de papier, plafond de planches, vase et branche.
   Sa lumière a été calculée d'avance (lumiere.js) : de chaque point partent des rayons ; ceux qui sortent par la baie rapportent le jour,
   ceux qui touchent le papier sa clarté douce, les autres un rebond tiède. Le résultat est gardé dans la forme elle-même : l'afficher ne coûte rien. */
const ALC={z0:-31,z1:47,y0:2.6,y1:95,p:20};
class Salle{
 constructor(jd){this.jd=jd;this.L={};this.occ=[];this.n=0;this.id=0}
 // un rectangle : origine, deux côtés, finesse. La normale est u×v. ax : 0 = le fil suit u, 1 = le fil suit v
 rect(t,o,u,v,nu,nv,c,ax=0,occ){const T=THREE,l=this.L[t]=this.L[t]||{p:[],n:[],c:[],u:[],i:[]},U=new T.Vector3(...u),V=new T.Vector3(...v),N=U.clone().cross(V).normalize(),lu=U.length(),lv=V.length(),k=new T.Color(c),s=hash(this.n++,7)*50,d0=this.id,
   P=(i,j)=>{l.i.push(d0+i*(nv+1)+j);const a=i/nu,b=j/nv;l.p.push(o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b);l.n.push(N.x,N.y,N.z);l.c.push(k.r,k.g,k.b);l.u.push(ax?b*lv:a*lu,ax?a*lu:b*lv,s)};
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){P(i,j);P(i+1,j);P(i+1,j+1);P(i,j);P(i+1,j+1);P(i,j+1)}this.id+=(nu+1)*(nv+1)}
 // une pièce de bois, fil dans la longueur. Elle arrête aussi les rayons
 boite(t,w,h,d,c,x,y,z,o={}){const D=[w,h,d],m=D.indexOf(Math.max(w,h,d)),sg=v=>Math.max(1,Math.min(44,Math.round(v/(o.pas||4)))),a=[x-w/2,y-h/2,z-d/2],b=[x+w/2,y+h/2,z+d/2],F=[[[b[0],a[1],b[2]],[0,0,-d],[0,h,0],2,1],[[a[0],a[1],a[2]],[0,0,d],[0,h,0],2,1],[[a[0],b[1],b[2]],[w,0,0],[0,0,-d],0,2],[[a[0],a[1],a[2]],[w,0,0],[0,0,d],0,2],[[a[0],a[1],b[2]],[w,0,0],[0,h,0],0,1],[[b[0],a[1],a[2]],[-w,0,0],[0,h,0],0,1]];
  F.forEach(([p,u,v,i,j],f)=>{if(o.sans&&o.sans.includes(f))return;this.rect(t,p,u,v,sg(D[i]),sg(D[j]),c,j===m?1:0)});if(!o.libre)this.occ.push(...a,...b)}
 // une forme quelconque. un : toute la forme partage la lumière de son centre
 forme(t,g0,c,o={}){const g=g0.index?g0.toNonIndexed():g0,l=this.L[t]=this.L[t]||{p:[],n:[],c:[],u:[],i:[]},p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,k=new THREE.Color(c),s=hash(this.n++,7)*50;if(o.un){(l.un=l.un||[]).push([l.p.length/3,p.count])}
  const q=g0.index,viv=o.un||this.viv;for(let i=0;i<p.count;i++)l.i.push(viv?-1:this.id+(q?q.getX(i):i));if(!viv)this.id+=q?g0.attributes.position.count:p.count;
  for(let i=0;i<p.count;i++){l.p.push(p.getX(i),p.getY(i),p.getZ(i));l.n.push(n.getX(i),n.getY(i),n.getZ(i));l.c.push(k.r,k.g,k.b);l.u.push(uv?uv.getX(i)*(o.u||1):0,uv?uv.getY(i)*(o.v||1):0,s)}}
 // la matière commune : lumière gardée dans la forme, lampes la nuit, et le grain propre à chaque matériau
 matiere(t,map){const T=THREE,u=this.jd.u,m=new T.ShaderMaterial({side:t==='feuille'?T.DoubleSide:T.FrontSide,uniforms:{...u,uLx:u.uLi,uMap:{value:map||null}},
  vertexShader:'attribute vec3 aC,aU;attribute vec4 aL;varying vec3 vWP,vN,vC,vU;varying vec4 vL;void main(){vWP=position;vN=normal;vC=aC;vU=aU;vL=aL;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:Jardin.glsl+`varying vec3 vN,vC,vU;varying vec4 vL;uniform vec3 uPi,uPa;uniform vec4 uLx[5];uniform sampler2D uMap;
vec3 jour(vec4 l){return l.x*vec3(3.5,3.6,3.7)*uDe+l.y*vec3(1.75,1.62,1.42)*uPa+l.z*vec3(1.30,1.12,.88)*mix(uDe,uPa,.5)+.035*uPi;}
vec3 lampesS(vec3 p,vec3 n){if(uLa<.01)return vec3(0.);float s=0.;for(int i=0;i<5;i++){vec3 d=uLx[i].xyz-p;float q=1.+dot(d,d)/(uLx[i].w*uLx[i].w);s+=(.35+.65*max(0.,dot(n,normalize(d))))/(q*q);}return uLa*min(s,1.1)*vec3(1.35,.78,.36);}
// ce qu'une surface lisse reflète de la pièce : la baie, le papier et sa trame, le reste dans l'ombre
vec3 reflet(vec3 p,vec3 r,float f){vec3 c=baie(p,r,f);if(r.x<-.02){float t=(-124.5-p.x)/r.x;vec3 h=p+r*t;float e=1.+f*.5;if(h.z>-62.-e&&h.z<62.+e&&h.y>-2.){vec2 g=abs(fract(vec2(h.z/10.35,(h.y-15.)/9.6))-.5);float l=mix(smoothstep(.44,.49,max(g.x,g.y)),.10,clamp(f*.12,0.,1.));c+=vec3(.80,.74,.62)*uPa*(1.-.7*l)*smoothstep(84.+e,82.-e,h.y)*smoothstep(-62.-e,-62.+e,h.z)*smoothstep(62.+e,62.-e,h.z)*smoothstep(13.-e,16.+e,h.y);}}
 return c+vec3(.10,.085,.065)*uPi*(.6+.4*r.y);}
void main(){vec3 n=normalize(vN),V=normalize(vWP-cameraPosition);if(!gl_FrontFacing)n=-n;vec3 c=vC,vers=normalize(vec3(clamp(vWP.x,-80.,80.),34.,-66.)-vWP);float relief=0.;vec3 spec=vec3(0.);vec3 L=jour(vL);
`+{
   terre:`vec2 q=vU.xy+vU.z;float a=texture2D(uBt,q/83.).r,b=texture2D(uBt,q/21.).r,g=texture2D(uBt,q/3.1).g,g2=texture2D(uBt,q/1.13+.3).g;vec3 br=texture2D(uRa,q/6.5).rgb,br2=texture2D(uRa,q.yx/4.3+.37).rgb;
c*=(.86+.18*a)*(.92+.16*b)*(.80+.24*g+.16*g2);c=mix(c,c*vec3(1.22,1.10,.80),clamp(br.r*.9+br2.r*.5,0.,1.)*.55);c*=1.-.28*br2.g;
c=mix(c,c*vec3(.80,.74,.66),smoothstep(.60,.80,a*.6+b*.5)*.35);relief=(g-.5)*.55+(g2-.5)*.5+br.r*.25-(texture2D(uBt,(q+vec2(.12,.10))/3.1).g-.5)*.55;`,
   bois:`vec2 q=vec2(vU.x*.010+vU.z,vU.y*.085+vU.z*7.);float a=texture2D(uBt,q).r,w=texture2D(uBt,q*vec2(2.3,.7)+.2).r;float v=.5+.5*sin((vU.y*.95+a*11.+w*3.)*2.4),f=texture2D(uBt,vec2(vU.x*.035,vU.y*.9)+vU.z).g,f2=texture2D(uBt,vec2(vU.x*.08,vU.y*2.3)+vU.z*3.).g;
c*=(.70+.34*a)*mix(.80,1.08,v)*(.72+.34*f+.22*f2);vec3 us=texture2D(uRa,vU.xy/17.+vU.z).rgb;c*=1.+us.r*.16-us.g*.25;relief=(f-.5)*.5+(v-.5)*.18;
vec3 r=reflect(V,normalize(n+vec3(f-.5,f2-.5,a-.5)*.05));float fr=.035+.55*pow(clamp(1.+dot(V,n),1e-4,1.),5.);spec=reflet(vWP,r,15.)*fr*(.55+.5*f)*clamp(vL.x*4.+vL.y*3.+.15,0.,1.);`,
   laque:`vec3 us=texture2D(uRa,vU.xy/19.+vU.z).rgb;float a=texture2D(uBt,vU.xy/27.).r;vec3 r=reflect(V,normalize(n+vec3(0.,0.,(a-.5)*.012)));float fr=.05+.85*pow(clamp(1.+dot(V,n),1e-4,1.),5.);spec=reflet(vWP,r,3.+us.r*8.)*fr*(1.-.35*us.r);c*=1.+us.r*.8;`,
   email:`float a=texture2D(uBt,vec2(vU.x*.9,vU.y*.05)+.2).r,b=texture2D(uBt,vec2(vU.x*3.,vU.y*.16)).g,h=vWP.y-${ALC.y0.toFixed(2)};float cou=smoothstep(10.5+a*7.,8.+a*7.,h);c=mix(c*vec3(1.35,1.42,1.30),c*vec3(.62,.72,.74),cou);c*=.70+.42*b;c=mix(c,vec3(.17,.085,.04),smoothstep(1.3,.5,h+a*.8));
vec3 r=reflect(V,normalize(n+vec3(b-.5,a-.5,0.)*.045));float fr=.045+.80*pow(clamp(1.+dot(V,n),1e-4,1.),5.);spec=reflet(vWP,r,2.5)*fr*1.25*smoothstep(.7,1.6,h);`,
   peint:`vec4 t=texture2D(uMap,vU.xy);c=t.rgb*(.93+.14*texture2D(uBt,vWP.xy/9.+vWP.z/11.).g);relief=(texture2D(uBt,vWP.xy/2.7).g-.5)*.25;`,
   soie:`vec4 t=texture2D(uMap,vU.xy);vec2 q=vWP.zy;float tr=sin(q.x*31.)*sin(q.y*31.),a=texture2D(uBt,q/33.).r;c=t.rgb*(.94+.06*tr)*(.88+.22*a);relief=sin(q.x*.42+sin(q.y*.05)*2.)*.10*(1.-t.a*0.);L=mix(L,vec3(dot(L,vec3(.33))),.25)*1.18+.05*uPi;`,
   feuille:`float s=.5+.5*dot(n,vers);c*=.80+.35*texture2D(uBt,vU.xy*.7+vU.z).g;L*=.62+.75*abs(dot(n,vers));L+=L.r*vec3(.35,.34,.10)*max(0.,dot(V,vers));vec3 r=reflect(V,n);spec=reflet(vWP,r,14.)*.05*(.5+s);`,
  }[t]+`
 float pr=1.+relief*(.55+.45*dot(n,vers));vec3 o=c*(L+(vL.w<0.?lampesS(vWP,n):uLa*vL.w*vec3(1.12,.655,.31)))*max(.3,pr)+spec;if(!(o.r+o.g+o.b>=0.&&o.r+o.g+o.b<60.))o=c*.4;gl_FragColor=vec4(max(o,vec3(0.)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});return m}
 monter(map={}){const T=THREE;this.M=[];for(const t in this.L){const l=this.L[t],[ty,k]=t.split(':'),g=new T.BufferGeometry,F=a=>new Float32Array(a),n=l.p.length/3,A=new Float32Array(n*4);for(let i=0;i<n;i++){A[i*4]=.09;A[i*4+1]=.12;A[i*4+2]=.30;A[i*4+3]=-1}
   g.setAttribute('position',new T.BufferAttribute(F(l.p),3));g.setAttribute('normal',new T.BufferAttribute(F(l.n),3));g.setAttribute('aC',new T.BufferAttribute(F(l.c),3));g.setAttribute('aU',new T.BufferAttribute(F(l.u),3));g.setAttribute('aL',new T.BufferAttribute(A,4));
   const m=new T.Mesh(g,this.matiere(ty,map[k]));m.frustumCulled=false;this.jd.G.add(m);this.M.push([m,l]);m.userData.t=t}this.L=null;return this}
 /* --- les rayons --- */
 // directions réparties en cosinus autour de +z
 static dirs(n){const D=new Float32Array(n*3);for(let i=0;i<n;i++){const u=(i+.5)/n,a=i*2.399963,r=Math.sqrt(u);D[i*3]=r*Math.cos(a);D[i*3+1]=r*Math.sin(a);D[i*3+2]=Math.sqrt(1-u)}return D}
 // ce que rapporte le rayon : R[0] jour de la baie, R[1] papier, R[2] rebond
 lance(x,y,z,a,b,c,w,R){const O=this.oc,{x:X,z:Z,h:H,sol:S}=PIECE,ia=1/a,ib=1/b,ic=1/c;let tm=1e9;for(let i=0;i<O.length;i+=6){let p=(O[i]-x)*ia,q=(O[i+3]-x)*ia,lo=p<q?p:q,hi=p<q?q:p;p=(O[i+1]-y)*ib;q=(O[i+4]-y)*ib;if(p>q){const t=p;p=q;q=t}if(p>lo)lo=p;if(q<hi)hi=q;if(lo>hi)continue;p=(O[i+2]-z)*ic;q=(O[i+5]-z)*ic;if(p>q){const t=p;p=q;q=t}if(p>lo)lo=p;if(q<hi)hi=q;if(lo<=hi&&lo>.02&&lo<tm)tm=lo}
  if(x>X){// depuis l'alcôve : il faut d'abord en sortir
   const t=a<0?(X-x)*ia:1e9,h=y+b*t,k=z+c*t;if(t>=tm||t===1e9||h<ALC.y0||h>ALC.y1||k<ALC.z0||k>ALC.z1){R[2]+=.16*w;return}}
  const tx=((a>0?X:-X)-x)*ia,ty=((b>0?H:S)-y)*ib,tz=((c>0?Z:-Z)-z)*ic,tt=x>X?a<0?(-X-x)*ia:1e9:tx,t=Math.min(tt,ty,tz);if(tm<t){R[2]+=.13*w;return}
  if(t===tz){const h=y+b*t,k=Math.abs(x+a*t);if(c<0){if(k<X-38&&h<82){R[0]+=w*(b>.02?1:.42);return}if(h<82&&k>X-38){R[1]+=.8*w;return}R[2]+=.20*w}else R[2]+=.26*w;return}
  if(t===ty){if(b<0){const k=z+c*t,q=x+a*t;R[2]+=w*(.16+.62*Math.exp(-(k+Z)/42)*(Math.abs(q)<X-30?1:.6)+.22*Math.exp(-(q+X)/40))}else R[2]+=.20*w;return}
  if(a<0&&y+b*t<82){R[1]+=w*(y+b*t>15?1:.12);return}R[2]+=.24*w}
 point(x,y,z,nx,ny,nz,D,R){const s=Math.abs(nx)>.9,tx=s?0:1,ty=s?1:0;let ax=ty*nz,ay=-tx*nz,az=tx*ny-ty*nx;const l=1/Math.hypot(ax,ay,az);ax*=l;ay*=l;az*=l;const bx=ny*az-nz*ay,by=nz*ax-nx*az,bz=nx*ay-ny*ax,n=D.length/3,w=1/n;R[0]=R[1]=R[2]=0;x+=nx*.12;y+=ny*.12;z+=nz*.12;for(let i=0;i<D.length;i+=3){const a=D[i],b=D[i+1],c=D[i+2];this.lance(x,y,z,ax*a+bx*b+nx*c||1e-6,ay*a+by*b+ny*c||1e-6,az*a+bz*b+nz*c||1e-6,w,R)}}
 // la lumière des murs vient de la table ; seule la branche, qui change avec la saison, est calculée ici, par petites tranches. Sans table, tout l'est
 static lire(t){const b=atob(t),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a}
 async cuire(){this.oc=new Float32Array(this.occ);const W=96,H=48,D=Salle.dirs(120),DB=Salle.dirs(40),memo=new Map,R=[0,0,0],n0=this.id;let t0=performance.now();const pause=async()=>{if(performance.now()-t0>6){await new Promise(r=>setTimeout(r,0));t0=performance.now()}};
  let B=typeof LUMIERE==='string'?Salle.lire(LUMIERE):null;if(B&&B.length!==n0*4+W*H)B=null;const neuf=!B;if(neuf)B=new Uint8Array(n0*4+W*H);const vu=neuf?new Uint8Array(n0):null,A=this.M.map(([m,l])=>new Float32Array(l.i.length*4)),
   poser=async viv=>{for(let k=0;k<this.M.length;k++){const l=this.M[k][1],a=A[k],P=l.p,N=l.n,I=l.i,n=I.length,bloc=new Map(l.un||[]);let i=0;while(i<n){const d=I[i],z=i*3;if(d>=0){if(!viv){if(neuf&&!vu[d]){vu[d]=1;/* sans table, les lanternes sont estimées à l'écran */B[d*4+3]=0;this.point(P[z],P[z+1],P[z+2],N[z],N[z+1],N[z+2],D,R);for(let j=0;j<3;j++)B[d*4+j]=Math.round(Math.sqrt(Math.min(1,R[j]))*255);await pause()}for(let j=0;j<4;j++){const v=B[d*4+j]/255;a[i*4+j]=v*v}if(!B[d*4+3])a[i*4+3]=-1}i++;continue}
     const q=bloc.get(i)||1;if(viv){const id=q>1?0:[P[z],P[z+1],P[z+2]].map(v=>v*32|0).join()+(N[z]*3|0)+(N[z+2]*3|0),r=id&&memo.get(id);if(r){a.set(r,i*4);a[i*4+3]=-1;i++;continue}if(q>1)this.point(P[z],P[z+1],P[z+2],-.45,.45,-.77,DB,R);else this.point(P[z],P[z+1],P[z+2],N[z],N[z+1],N[z+2],DB,R);for(let e=0;e<q;e++)for(let j=0;j<3;j++)a[(i+e)*4+j]=R[j];for(let e=0;e<q;e++)a[(i+e)*4+3]=-1;if(id)memo.set(id,[...R]);await pause()}else for(let e=0;e<q;e++)a.set([.16,.10,.28,-1],(i+e)*4);i+=q}}},
   donner=()=>this.M.forEach(([m],k)=>{m.geometry.attributes.aL.array.set(A[k]);m.geometry.attributes.aL.needsUpdate=true});
  // la même lumière au sol : les nattes s'assombrissent au fond de la pièce, au pied du vase et des lampes
  if(neuf){const{x:X,z:Z,sol:S}=PIECE,v=r=>3.6*r[0]+1.6*r[1]+1.1*r[2];this.point(0,S,0,0,1,0,D,R);const ref=v(R);for(let j=0;j<H;j++)for(let i=0;i<W;i++){this.point(((i+.5)/W*2-1)*X,S,((j+.5)/H*2-1)*Z,0,1,0,D,R);B[n0*4+j*W+i]=Math.min(255,Math.pow(v(R)/ref,.75)*127);await pause()}}
  await poser(0);{const I=new Uint8Array(W*H*4);for(let i=0;i<W*H;i++){I[i*4]=B[n0*4+i];I[i*4+3]=255}const t=new THREE.DataTexture(I,W,H);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;this.jd.u.uSl.value=t}donner();if(neuf)this.table=B;
  const sc=this.jd.sc,voir=()=>{this.jd.pris=0;sc.ph&&sc.ph.direct();sc.dirty()};voir();t0=performance.now();await poser(1);donner();this.M.forEach(([m,l])=>{l.p=l.n=l.c=l.u=l.i=null});this.fait=1;if(sc.jd&&sc.ph&&sc.ph.dec)voir();else sc.dirty()}
 /* --- la branche du vase : bois noueux, feuilles ou fleurs selon la saison --- */
 branche(x,y,z,sai){this.viv=1;const T=THREE,tube=Paysage.prototype.tube,c0=sai==='feuille'?0x5a4a34:0x3a2a20,pt=[],pousse=(P,d,l,r,k)=>{const L=[P];let p=[...P],q=[...d];for(let i=0;i<4;i++){q=[q[0]+(hash(p[1]*3+i,k)-.5)*.55,q[1]+(hash(p[2]*3+i,k+2)-.42)*.40,q[2]+(hash(p[0]*3-i,k+4)-.5)*.55];const m=Math.hypot(...q);q=q.map(v=>v/m);p=p.map((v,j)=>v+q[j]*l/4);L.push(p);if(k<3)pt.push([p,q,k])}this.forme('bois',tube(L,r,r*.5,k>2?9:6)[0],c0,{u:l,v:2});if(k>0)for(let i=0;i<2+(k>1?1:0);i++){const a=i*2.3+hash(p[0],k)*5,b=L[i?2+(i%2):4],e=[q[0]*.5+Math.cos(a)*.35,q[1]*.75+.12,q[2]*.5+Math.sin(a)*.8],m=Math.hypot(...e);pousse(b,e.map(v=>v/m),l*(.60+hash(i,k)*.18),r*.52,k-1)}};
  pousse([x,y,z],[-.12,1,-.22],19,.62,3);pousse([x+.3,y,z+.3],[.05,1,.34],12,.42,2);
  const fleur=sai==='prunier'||sai==='cerisier',C=fleur?sai==='prunier'?[0xb82336,0xd04a55,0xa01a2c]:[0xf4c3d0,0xf9dbe2,0xec9fb6]:sai==='roux'?[0xb8301c,0xd2571f,0x9a2318]:[0x55843a,0x6f9c45,0x3f6c30],V=T.Vector3;
  const petale=(l,w,cr)=>{const g=new T.BufferGeometry,p=[0,0,0,l*.55,cr*l,w,l,cr*l*.6,0,0,0,0,l,cr*l*.6,0,l*.55,cr*l,-w];g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,.5,.5,1,1,.5,0,.5,1,.5,.5,0],2));g.computeVertexNormals();return g};
  const joindre=L=>{const g=new T.BufferGeometry;for(const k of['position','normal','uv']){const a=[];for(const q of L)a.push(...q.attributes[k].array);g.setAttribute(k,new T.Float32BufferAttribute(a,k==='uv'?2:3))}return g};
  const mod=fleur?joindre([0,1,2,3,4].map(i=>petale(.95,.46,.34).rotateY(i*1.2566))):joindre([-2.1,-1.35,-.65,0,.65,1.35,2.1].map(a=>petale(1.75*(1-Math.abs(a)*.20),.30,.10+.05*Math.abs(a)).rotateY(a))),m=new T.Matrix4,Q=new T.Quaternion;
  // décembre et janvier : le houx à baies rouges, sans feuilles, que l'on met en vase pour le Nouvel An
  if(sai==='baies'){const g0=new T.IcosahedronGeometry(1,1);pt.forEach(([p,q,k],i)=>{const n=k<1?5:4;for(let j=0;j<n;j++){if(hash(i,j+60)<.12)continue;const a=j*2.4+i,s=.22+hash(i,j+61)*.12,u=(hash(i,j+65)-.5)*2.6,g=g0.clone().scale(s,s*.95,s).translate(p[0]+q[0]*u+Math.cos(a)*(s+.12),p[1]+q[1]*u+(hash(i,j+66)-.5)*.35,p[2]+q[2]*u+Math.sin(a)*(s+.12));this.forme('feuille',g,new T.Color([0x9c2a24,0xa93a2a,0x7e211e,0x8a3a26][hash(i,j+68)*4|0]).multiplyScalar(.72+hash(i,j+69)*.40),{un:1})}});this.viv=0;return}
  pt.forEach(([p,q,k],i)=>{const n=fleur?(k<1?3:k<2?2:1):(k<1?3:2);for(let j=0;j<n;j++){if(hash(i,j+60)<.16)continue;const g=mod.clone(),s=(fleur?.8:.95)+hash(i,j+61)*.55;Q.setFromEuler(new T.Euler((hash(i,j+62)-.5)*(fleur?2.6:1.3)-(fleur?.5:.25),hash(i,j+63)*6.28,(hash(i,j+64)-.5)*(fleur?2.4:1.2)+(fleur?.7:.15)));const e=fleur?.55:1.5;m.compose(new V(p[0]+(hash(i,j+65)-.5)*e*2,p[1]+(hash(i,j+66)-.45)*e*1.4,p[2]+(hash(i,j+67)-.5)*e*2),Q,new V(s,s,s));g.applyMatrix4(m);this.forme('feuille',g,new T.Color(C[hash(i,j+68)*3|0]).multiplyScalar(.75+hash(i,j+69)*.4),{un:1});
     if(fleur){const o=new T.IcosahedronGeometry(.17*s,0).applyMatrix4(m.clone().setPosition(m.elements[12],m.elements[13]+.12,m.elements[14]));this.forme('feuille',o,0xe0b040,{un:1})}}});this.viv=0}
}
/* --- construction --- */
Jardin.prototype.bati=function(){const T=THREE,{x:X,z:Z,h:H,sol:S}=PIECE,hh=H-S,u=this.u,s=this.salle=new Salle(this),A=ALC,B1=0x7a5636,B2=0x4c3422,TE=0xb9a276,TB=0xcdbd9c;u.uSl={value:null};{const t=new T.DataTexture(new Uint8Array([127,0,0,255]),1,1);t.needsUpdate=true;u.uSl.value=t}
 // galerie
 const gal=this.toile(1024,512,(x,w,h)=>{for(let k=0;k<4;k++){const t=.86+hash(k,2)*.2;x.fillStyle=`rgb(${134*t},${98*t},${66*t})`;x.fillRect(0,k*128,w,128);for(let i=0;i<120;i++){x.strokeStyle=hash(i,k+9)<.7?`rgba(54,32,16,${.05+hash(i,k)*.12})`:`rgba(228,196,150,${.04+hash(i,k)*.08})`;x.lineWidth=.6+hash(k,i)*2.2;const y=k*128+hash(i,k+4)*128;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+(hash(i,k+5)-.5)*16,w*.7,y+(hash(i,k+6)-.5)*16,w,y);x.stroke()}x.fillStyle='rgba(20,10,4,.85)';x.fillRect(0,k*128+124,w,4);x.fillStyle='rgba(255,230,190,.16)';x.fillRect(0,k*128,w,2)}},{rep:1});gal.repeat.set(3,.72);
 this.plan(X*2+40,20,this.vivre(new T.MeshPhysicalMaterial({map:gal,bumpMap:gal,bumpScale:.8,roughness:.5,clearcoat:.22,clearcoatRoughness:.32,envMapIntensity:.4,fog:false}),3,6),0,S-.6,-Z-10,0,-Math.PI/2);
 // le dessous de la maison : par la fente entre deux pièces de bois, on voit de l'ombre, pas le ciel
 this.plan(X*2+90,Z*2+20,new T.MeshBasicMaterial({color:0x150d07,fog:false}),10,S-.5,9.5,0,-Math.PI/2);
 s.boite('bois',X*2+40,2,1.2,B2,0,S-1.8,-Z-20.4);s.boite('bois',X*2,1.2,2.2,B1,0,S-.1,-Z);
 // cloisons de papier : le jour y passe, les ombres des bambous aussi ; la trame de bois a une épaisseur, le papier ses fibres et ses reprises
 const pap=(w,h,n,m,g)=>new T.ShaderMaterial({extensions:{derivatives:true},uniforms:{...u,uW:{value:new T.Vector2(w,h)},uC:{value:new T.Vector2(n,m)},uGc:{value:g}},vertexShader:'varying vec2 vU;varying vec3 vWP;void main(){vU=uv;vWP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:Jardin.glsl.replace('varying vec3 vWP;','varying vec3 vWP;varying vec2 vU;uniform vec2 uW,uC;uniform vec3 uPa;uniform float uGc;')+`
// part du pixel couverte par une latte de demi-largeur w, dont l'axe passe à la distance d ; f = largeur que ce pixel voit sur la cloison
float latte(float d,float w,float f){return clamp((min(d+f*.5,w)-max(d-f*.5,-w))/f,0.,1.);}
void main(){vec2 p=vU*uW,fp=fwidth(p)*1.25;float bas=step(vU.y,.2);
 // le papier reçoit l'ombre du jardin par-derrière, quand le soleil donne de ce côté. Il la diffuse : il n'en reste qu'une nuance large et pâle
 float face=abs(vWP.x)>124.?smoothstep(.02,.22,uDi.x):1.,o=0.;for(int i=0;i<9;i++){float a=float(i)*2.39996,r=sqrt(float(i)/8.)*11.;o+=plantes(vWP+(abs(vWP.x)>124.?vec3(0.,cos(a),sin(a)):vec3(cos(a),sin(a),0.))*r,3.).r;}o*=face*.052;
 vec2 ce=vec2(vU.x*uC.x,(vU.y-.2)/.8*uC.y),id=floor(ce),tc=vec2(uW.x/uC.x,uW.y*.8/uC.y),g=abs(fract(ce)-.5)*tc,d=tc*.5-g;
 float hp=fract(sin(dot(id,vec2(12.9,78.2)))*437.5),fi=texture2D(uBt,p/7.+hp).g,nu=texture2D(uBt,p/41.).r;vec3 br=texture2D(uRa,p/11.+hp*3.).rgb;
 vec3 c=mix(vec3(.86,.78,.64),vec3(1.,.955,.87),smoothstep(0.,.9,vU.y))*(1.-o*.55*mix(1.,uFe,.75))*(.86+.14*uN);c*=(.93+.09*hp)*(.90+.14*fi)*(.90+.18*nu)*(1.-.10*br.r);
 float md=min(d.x,d.y);c*=mix(.86,1.,smoothstep(.24,.75,md));float l=(1.-latte(d.x,.25,max(.10,fp.x)))*(1.-latte(d.y,.25,max(.10,fp.y)));
 float gx=texture2D(uBt,vec2(p.x*.9,p.y*.03)).g,gy=texture2D(uBt,vec2(p.y*.9,p.x*.03)).g,gr=d.x<d.y?gx:gy;vec3 bo=vec3(.31,.215,.135)*(.66+.64*gr)*mix(1.16,.80,smoothstep(.0,.25,md));
 float pn=floor(vU.x*uC.x/4.);float mt=min(fract(vU.x*uC.x/4.),1.-fract(vU.x*uC.x/4.))*uW.x/uC.x*4.;float cadre=(1.-latte(mt,1.05,max(.2,fp.x)))*(1.-latte(min(p.y,uW.y-p.y),1.5,max(.2,fp.y)));
 c=mix(bo,c,l);float va=texture2D(uBt,vec2(p.x*.0045+pn*.37,p.y*.021+pn*.17)).g,vr=fract(p.y*1.55+(va-.5)*2.6+(texture2D(uBt,vec2(p.x*.012+pn*.2,p.y*.05)).r-.5)*.9),vf=texture2D(uBt,vec2(p.x*.03+pn*.7,p.y*.9)).g;float cen=mix(smoothstep(0.,.72,vr)*(1.-smoothstep(.86,1.,vr)),.45,clamp(fp.y*1.1-.15,0.,1.));c=mix(c,vec3(.350,.248,.158)*(1.03-.20*cen)*(.82+.32*vf),bas);c=mix(vec3(.29,.198,.124)*(.7+.6*mix(gx,gy,step(p.y,1.8))),c,cadre*(1.-latte(abs(p.y-.2*uW.y),.8,max(.2,fp.y))));
 vec2 lp=(vU-vec2(uGc,.17))*uW;gl_FragColor=vec4(c*c*.86*(uPa+uLa*vec3(1.05,.60,.27)*(.05+.62/(1.+dot(lp,lp)/1100.))),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 this.plan(Z*2,84,pap(Z*2,84,12,7,.72),-X,S+42,0,Math.PI/2);for(const e of[-1,1])this.plan(38,84,pap(38,84,4,7,.5),e*(X-19),S+42,-Z+.4);
 // enduit clair au-dessus des cloisons
 s.rect('terre',[-X+.02,82,Z],[0,0,-2*Z],[0,H-82,0],30,6,TB);s.rect('terre',[-X,82,-Z+.02],[2*X,0,0],[0,H-82,0],60,6,TB);s.rect('terre',[X,82,Z-.02],[-2*X,0,0],[0,H-82,0],60,6,TB);
 // mur de droite, ouvert sur l'alcôve
 s.rect('terre',[X,S,-Z],[0,0,A.z0+Z],[0,hh,0],10,30,TE);s.rect('terre',[X,S,A.z1],[0,0,Z-A.z1],[0,hh,0],6,30,TE);s.rect('terre',[X,A.y1,A.z0],[0,0,A.z1-A.z0],[0,H-A.y1,0],24,4,TE);
 const P=A.p,az=A.z1-A.z0,ay=A.y1-A.y0;s.rect('terre',[X+P,A.y0,A.z0],[0,0,az],[0,ay,0],40,46,0xa99266);s.rect('terre',[X,A.y0,A.z0],[P,0,0],[0,ay,0],8,46,0xa99266);s.rect('terre',[X+P,A.y0,A.z1],[-P,0,0],[0,ay,0],8,46,0xa99266);s.rect('bois',[X,A.y1,A.z0],[P,0,0],[0,0,az],6,24,B2,1);
 // plancher de l'alcôve, d'une seule planche, et son seuil laqué
 s.rect('bois',[X,A.y0,A.z1],[P,0,0],[0,0,-az],9,36,0x8a5f3a,1);s.boite('laque',1.6,A.y0-S+.1,az,0x140d0a,X-.4,(A.y0+S)/2+.05,(A.z0+A.z1)/2);
 // le poteau de l'alcôve, simplement écorcé, et la charpente
 {const g=new T.CylinderGeometry(2.3,2.6,hh,20,24),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.05*Math.sin(y*.11+a*2)+.03*Math.sin(y*.31+a*3+1);p.setX(i,p.getX(i)*k+.35*Math.sin(y*.045));p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();g.translate(X-.6,(H+S)/2,A.z1+1.2);s.forme('bois',g,0x8a6844,{u:15,v:hh});s.occ.push(X-3,S,A.z1-1,X+1.6,H,A.z1+3.4)}
 s.boite('bois',2.4,hh,2.4,B2,X-.2,(H+S)/2,A.z0-1);s.boite('bois',2.2,3.4,az+2,B2,X-.3,A.y1+1.4,(A.z0+A.z1)/2);
 s.boite('bois',X*2,3,2.6,B1,0,83.6,-Z);s.boite('bois',2.6,3,Z*2,B1,-X,83.6,0);s.boite('bois',2.6,3,A.z0+Z-1,B1,X,83.6,(A.z0-Z)/2);s.boite('bois',2.6,3,Z-A.z1-3,B1,X,83.6,(Z+A.z1+3)/2);s.boite('bois',X*2,3,2.2,B1,0,83.6,Z);
 for(const[x,z]of[[-X,-Z],[X,-Z],[-X+38,-Z],[X-38,-Z],[-X,Z],[X,Z]])s.boite('bois',3.2,hh,3.2,B1,x,(H+S)/2,z);
 for(const[w,d,x,z]of[[X*2,1.1,0,Z-.6],[1.1,A.z0+Z,X-.5,(A.z0-Z)/2],[1.1,Z-A.z1,X-.5,(Z+A.z1)/2]])s.boite('bois',w,1.3,d,B2,x,S+.65,z);
 // plafond : planches larges, posées sur des liteaux
 for(let i=0;i<10;i++)s.rect('bois',[-X+i*X/5,H,-Z],[X/5,0,0],[0,0,2*Z],6,30,new T.Color(0x8d7456).multiplyScalar(.86+hash(i,3)*.26),1);for(let i=0;i<7;i++)s.boite('bois',X*2,1.5,1.3,B2,0,H-.75,-Z+9+i*17.6,{pas:6});
 // portes peintes, derrière le joueur
 // cloisons peintes : un papier de fibres, des vagues de mica (karakami) que l'on ne voit qu'à jour frisant, une brume de poudre d'or, un vol de grues
 const fus=this.toile(2048,1024,(x,w,h)=>{x.scale(2,2);w/=2;h/=2;const ex=w/(X*2),ey=h/84,g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfba8a');g.addColorStop(.6,'#c6ae7c');g.addColorStop(1,'#b99e6b');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){const c=hash(i,1),l=3+hash(i,4)*13;x.strokeStyle=c<.5?`rgba(255,246,214,${.05+hash(i,5)*.10})`:`rgba(120,88,44,${.04+hash(i,5)*.07})`;x.lineWidth=.4+hash(i,6)*.4;x.beginPath();const X0=hash(i,2)*w,Y0=hash(i,3)*h,a=hash(i,7)*6.28;x.moveTo(X0,Y0);x.quadraticCurveTo(X0+Math.cos(a)*l*.6+2,Y0+Math.sin(a)*l*.6,X0+Math.cos(a)*l,Y0+Math.sin(a)*l);x.stroke()}
  // les lés : sept feuilles collées par panneau, dont le bord se devine
  for(let j=1;j<7;j++){x.fillStyle='rgba(120,90,48,.09)';x.fillRect(0,j*h/7,w,.8);x.fillStyle='rgba(255,246,214,.12)';x.fillRect(0,j*h/7+.8,w,.8)}
  // vagues au pochoir : elles naissent au ras du sol et s'effacent vers le haut, avec des manques de pigment
  x.lineCap='round';for(let j=0;j<19;j++){const Y0=h-6-j*13.5,al=.46*Math.pow(1-j/19,1.15);for(let i=-1;i<w/30+1;i++){const X0=(i+(j%2)*.5)*30+(hash(i,j+400)-.5)*7,Lg=20+hash(j,i+402)*7,H=11+hash(i,j+401)*5;for(let k=0;k<5;k++){if(hash(i*5+k,j+403)<.09)continue;const q=k*2.5;x.strokeStyle=`rgba(252,244,218,${al*(.62+hash(i+k,j+404)*.45)})`;x.lineWidth=.95-k*.09;x.beginPath();x.moveTo(X0-Lg+q*1.3,Y0+5);x.quadraticCurveTo(X0-Lg*.15+q*.2,Y0-H*1.35+q*1.5,X0+Lg*.85-q*1.1,Y0+2-q*.3);x.stroke()}}}
  // brume d'or : la poudre se pose en nappes, dense au cœur, grain à grain sur les bords
  for(const[X0,Y0,Lx,Ly,n]of[[150,92,170,26,5200],[520,330,210,34,6400],[800,70,190,24,5200],[930,300,130,26,3600],[250,300,130,22,3000]])for(let i=0;i<n;i++){const a=hash(i,X0)*6.283,r=Math.pow(hash(i,X0+1),.72),u=Math.cos(a)*r,v=Math.sin(a)*r,q=X0+u*Lx,z=Y0+v*Ly+Math.sin(u*4+X0)*7,s=.45+hash(i,X0+2)**4*1.7;x.fillStyle=hash(i,X0+3)<.62?`rgba(232,196,108,${.62-.34*r})`:`rgba(150,108,40,${.44-.26*r})`;x.fillRect(q,z,s*ex/ey*1.2,s)}
  // un vol de grues. Le panneau étire l'image en largeur : on dessine plus étroit d'autant
  const et=(84/h)/(X*2/w);for(const[X0,Y0,k,a,q]of[[128,196,.62,-.10,1],[396,212,1.02,-.13,0],[652,132,.70,-.17,1],[884,206,.86,-.10,0]]){x.save();x.translate(X0,Y0);x.scale(k*et,k);x.rotate(a);Grue.peindre(x,q);x.restore()}
  for(let i=0;i<=4;i++){x.fillStyle='#2f2018';x.fillRect(i*w/4-4,0,8,h);x.fillStyle='rgba(255,220,170,.18)';x.fillRect(i*w/4+3,0,1,h)}x.fillStyle='#2f2018';x.fillRect(0,0,w,7);x.fillRect(0,h-7,w,7);
  // tirettes : une cuvette de bronze patiné, un jonc clair, l'ombre du bord au fond
  for(const X0 of[w/4+24,w/2+24,w/2-24,w*.75-24]){const Y0=h*.555,R=1.75,el=(r,dy=0)=>{x.beginPath();x.ellipse(X0,Y0+dy,r*R*ex,r*R*ey,0,0,7)};x.fillStyle='rgba(50,30,12,.30)';el(1.12,.9);x.fill();let q=x.createLinearGradient(0,Y0-R*ey,0,Y0+R*ey);q.addColorStop(0,'#a98d5c');q.addColorStop(.5,'#6d5534');q.addColorStop(1,'#3c2c1a');x.fillStyle=q;el(1);x.fill();q=x.createLinearGradient(0,Y0-R*ey*.8,0,Y0+R*ey*.8);q.addColorStop(0,'#150e08');q.addColorStop(.45,'#33261a');q.addColorStop(1,'#705a3a');x.fillStyle=q;el(.78);x.fill();x.strokeStyle='rgba(226,200,146,.55)';x.lineWidth=.7;x.beginPath();x.ellipse(X0,Y0,.9*R*ex,.9*R*ey,0,3.5,5.9);x.stroke()}});
 {const g=new T.PlaneGeometry(X*2,84,60,20);g.rotateY(Math.PI);g.translate(0,S+42,Z);s.forme('peint:fus',g,0xffffff)}
 // le rouleau de l'alcôve : une estampe de Kuniyoshi, « Tadanobu au goban » (avant 1861, Bibliothèque du Congrès), montée sur soie.
 // On y voit le dessous d'un goban : ses quatre pieds et le creux taillé au milieu. L'image se charge à part, sans rien retarder
 const rz=-1.45,rx=X+P-.9,soie=this.toile(1024,1800,(x,w,h)=>{x.scale(2,2);w/=2;h/=2;x.fillStyle='#4a584c';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=`rgba(${hash(i,1)<.5?'20,30,22':'190,200,170'},.05)`;x.fillRect(hash(i,2)*w,hash(i,3)*h,10+hash(i,4)*40,.7)}x.strokeStyle='rgba(206,182,120,.26)';x.lineWidth=1.4;for(let j=0;j<=19;j++)for(let i=0;i<=10;i++){const X0=i*51.2+(j%2)*25.6,Y0=j*48;for(const r of[8,16,24]){x.beginPath();x.arc(X0,Y0,r,Math.PI,0);x.stroke()}}
   x.fillStyle='#7f6136';x.fillRect(43,150,426,626);x.fillStyle='#ddceb0';x.fillRect(49,156,414,614);x.fillStyle='#3c473e';x.fillRect(150,0,14,150);x.fillRect(348,0,14,150);x.fillStyle='rgba(0,0,0,.20)';x.fillRect(0,0,4,h);x.fillRect(w-4,0,4,h);x.fillRect(150,150,14,1);for(const X0 of[148,164,346,362]){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(X0,0,2,150)}});
 // la soie n'est jamais tout à fait plane
 const onde=(g,k)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),x=p.getX(i);p.setZ(i,k*(Math.sin(x*.16+y*.02)*.16+Math.sin(y*.09)*.12+Math.pow(Math.abs(x)/23,3)*.35))}g.computeVertexNormals();return g},pose=(g,y,dx)=>{g.rotateY(-Math.PI/2);g.translate(rx-dx,y,rz);return g};
 s.forme('soie:soie',pose(onde(new T.PlaneGeometry(46,81,18,34),1),48.6,0),0xffffff);s.occ.push(rx-.35,8.2,rz-23,rx+.1,89,rz+23);
 for(const[y,l,r]of[[8,51,1.5],[89,47,.7]]){const g=new T.CylinderGeometry(r,r,l,18,14);g.rotateX(Math.PI/2);g.translate(rx-r*.7,y,rz);s.forme('laque',g,0x24140d,{u:9,v:l});s.occ.push(rx-r*1.7,y-r,rz-l/2,rx+r*.3,y+r,rz+l/2)}
 // l'attache : deux anneaux de laiton sur la baguette, un cordon de soie qui monte se rejoindre au crochet du mur, et le ruban qui sert à nouer le rouleau
 {const cx=rx-.5,V=(x,y,z)=>new T.Vector3(x,y,z),fil=(P,r,c,n=20)=>{const k=new T.CatmullRomCurve3(P),g=new T.TubeGeometry(k,n,r,6,false);s.forme('bois',g,c,{u:1,v:k.getLength(),un:1})};
  for(const e of[-1,1]){const g=new T.TorusGeometry(.42,.10,8,16);g.rotateY(Math.PI/2);g.translate(cx,90.0,rz+e*8);s.forme('laque',g,0xa8854a,{un:1});const b=new T.TorusGeometry(.78,.13,8,18);b.translate(cx,89,rz+e*8);s.forme('laque',b,0xa8854a,{un:1});
   fil([V(cx,90.28,rz+e*8),V(cx-.03,91.3,rz+e*5.3),V(cx-.03,92.4,rz+e*2.5),V(cx-.02,93.2,rz+e*.42),V(cx-.02,93.4,rz)],.17,0xa9824e)}
  // le crochet : une tige plantée dans l'enduit, relevée au bout, sur sa rosace
  fil([V(X+P-.02,93.15,rz),V(cx-.1,93.12,rz),V(cx-.5,93.3,rz),V(cx-.62,94.0,rz)],.17,0x54483e,14);{const g=new T.CylinderGeometry(.62,.72,.16,20);g.rotateZ(Math.PI/2);g.translate(X+P-.1,93.15,rz);s.forme('laque',g,0x4a4038,{un:1})}
  // le ruban : noué au cordon, il retombe derrière la baguette et dépasse un peu sur la soie
  fil([V(cx-.12,91.2,rz+5.6),V(cx-.35,90.8,rz+5.9),V(cx-.95,90.0,rz+6.05),V(cx-1.0,88.4,rz+6.0),V(cx-.55,85.6,rz+6.15),V(cx-.5,83.4,rz+6.0)],.16,0x9a7444,24)}
 const te=new T.Texture;te.colorSpace=T.SRGBColorSpace;te.anisotropy=8;s.forme('soie:est',pose(onde(new T.PlaneGeometry(35.6,52.4,16,24),1),47,.14),0xffffff);
 // vase et branche, dans l'alcôve
 {const vx=X+8.5,vz=35.5,v=[[0,0],[2.9,0],[3.3,.35],[3.2,.8],[4.3,2.6],[5.0,5.2],[5.05,7.4],[4.4,10],[3.1,12.6],[1.95,15],[1.55,17],[1.6,18.6],[2.15,19.8],[2.35,20],[2.2,20.1],[1.4,19],[1.2,16]].map(p=>new T.Vector2(...p)),g=new T.LatheGeometry(new T.SplineCurve(v).getPoints(56),44);g.translate(vx,A.y0,vz);s.forme('email',g,0x2f4a4a,{u:3,v:20});s.occ.push(vx-3.6,A.y0,vz-3.6,vx+3.6,A.y0+10,vz+3.6,vx-1.6,A.y0+10,vz-1.6,vx+1.6,A.y0+20,vz+1.6);
  s.boite('laque',11,.7,11,0x1b100b,vx,A.y0+.36,vz,{pas:3});s.branche(vx,A.y0+17,vz,this.cal.vase)}
 this.carte={fus,soie,est:te};
 const im=new Image;im.onload=()=>{te.image=im;te.needsUpdate=true;if(this.est)this.est.visible=true;this.sc.dirty()};im.src='estampe.jpg'};
Jardin.prototype.finirSalle=function(){const s=this.salle;s.monter(this.carte);this.est=s.M.find(q=>q[0].userData.t==='soie:est')[0];this.est.visible=!!this.carte.est.image;this.est.material.color=new THREE.Color;s.cuire()};
