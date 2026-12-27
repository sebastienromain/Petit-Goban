/* Le jardin vivant : roches, arbres, massifs, bambous, herbes et lanternes, modélisés d'après photos, sculptés puis cuits dans Blender.
   Le dossier « nature » contient leurs formes (formes.js) et leurs images. Seules celles de la saison sont chargées.
   Si un fichier manque, paysage.js dessine cet élément lui-même, comme avant. */
const NATURE={formes:null,
 image:f=>new Promise((o,n)=>{const i=new Image;i.onload=()=>o(i);i.onerror=n;i.src='nature/'+f+'.webp'}),
 // les formes : un seul fichier, chargé une fois
 modeles(){return this._m||(this._m=new Promise((o,n)=>{const s=document.createElement('script');s.src='nature/formes.js';s.onload=()=>o(this.formes);s.onerror=()=>{this._m=null;n(Error('formes'))};document.head.appendChild(s)}))},
 // tout part en même temps, pendant que le jardin se construit ; chaque étape n'attend que ce qui la concerne
 charger({nei,jd:{cal}}){const I=f=>this.image(f),M=()=>this.modeles(),b=n=>[I(n+'-bois'),I(n+'-relief')],ar=(n,e)=>[...b(n),I((n==='cerisier'||e!=='nu'?n+'-':'')+(e==='nu'&&nei?'nu-neige':e))],G=[],
   L={roches:b('roches'),bambou:[I('bambou')],pin:[...b('pin'),I(nei?'pin-neige':'pin-aiguilles')],cerisier:ar('cerisier',cal.cer),erable:ar('erable',cal.era),lanternes:b('lanternes'),azalee:[...b('azalee'),I('azalee')],herbe:[I('herbe')],nenuphar:cal.nen?[I('nenuphar')]:[]},o={};
  for(const k in L){const p=Promise.all([M(),...L[k]]).then(r=>r.slice(1));o[k]=Promise.race([p,new Promise(r=>setTimeout(r,25e3))]).catch(()=>null)}return o},
 etapes:{cailloux:['roches'],bambous:['bambou'],arbres:['pin','cerisier','erable'],ouvrages:['lanternes'],vegetation:['azalee','herbe','nenuphar']},
 lire(s,T){const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer)},
 forme(f){const T=THREE,g=new T.BufferGeometry,A=(t,k,n,B)=>new t(this.lire(f[k],B),n,true);g.setAttribute('position',A(T.BufferAttribute,'p',3,Int16Array));g.setAttribute('normal',A(T.BufferAttribute,'o',3,Int8Array));g.setAttribute('uv',A(T.BufferAttribute,'u',2,Uint16Array));g.setIndex(new T.BufferAttribute(this.lire(f.i,Uint16Array),1));return g},
 matiere(pay,[bois,relief],r=.88,rep,cl=1){const T=THREE,m=pay.pierre(0xffffff,{cuite:1,r}),tx=(im,c)=>{const t=new T.Texture(im);t.colorSpace=c?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t};m.map=tx(bois,1);m.normalMap=tx(relief);m.color.setScalar(cl);return m},
 // une planche porte plusieurs variantes, rangées par deux : tout le feuillage d'un arbre part en un seul appel de dessin
 planche(im,n){const c=mkCanvas(im.width,im.height);c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.userData.va=[2,Math.ceil(n/2)];return t},
 poser(pay,f,mat,x,y,z){const o=new THREE.Mesh(this.forme(f),mat);o.scale.setScalar(f.E);o.position.set(x,y,z);return o},
 // le rameau se tourne vers la maison et se couche dans le sens de sa branche
 rameau(x,y,z,d,s,i,bas,ouv=1.5){let ry=Math.atan2(-x,20-z)+(hash(i,1)-.5)*ouv+(hash(i,2)<.5?Math.PI:0);const u=d[0]*Math.cos(ry)-d[2]*Math.sin(ry),rz=-Math.atan2(u,Math.max(.12,d[1]+.25))*.85,k=s*bas;return[x-Math.sin(rz)*Math.cos(ry)*k,y+Math.cos(rz)*k,z+Math.sin(rz)*Math.sin(ry)*k,s,(hash(i,8)-.5)*.35,ry,rz]},
 // le cerisier pleure : la branchette coiffe le nœud, ses lianes tombent d'aplomb
 liane(x,y,z,i,s){return[x,y-s*(.26+hash(i,6)*.12),z,s,0,Math.atan2(-x,20-z)+(hash(i,1)-.5)*1.7+(hash(i,2)<.5?Math.PI:0),(hash(i,7)-.5)*.34]},
 /* --- cerisier pleureur, à l'échelle d'un petit jardin ; érable --- */
 arbre(pay,nom,et,x0,z0){const T=THREE,nu=et==='nu',ti=et==='fleur'?[1.09,.95,.92]:et==='roux'?nom==='erable'?[1.12,.70,.55]:[1.05,.88,.62]:nu&&pay.nei?[1.10,1,.90]:[1,1,1],im=pay.na[nom],f=this.formes[nom],y0=pay.h(x0,z0),tom=et==='roux'?pay.jd.cal.tom[nom==='cerisier'?'cer':'era']:0,N=[],K=nu?pay.nei?1.15:1.7:et==='fleur'?.98:et==='roux'?1.45:2.3;const bo=this.matiere(pay,im,.86);bo.color.setScalar(nom==='cerisier'?1.9:1.35);pay.D.add(this.poser(pay,f,bo,x0,y0,z0));
  f.r.forEach(([x,y,z,a,b,c,o],i)=>{if(tom&&hash(i,61)<tom)return;const q=nom==='cerisier'?this.liane(x0+x,y0+y,z0+z,i,Math.min(7.5+hash(i,3)*6.5,y*.72)):this.rameau(x0+x,y0+y,z0+z,[a,b,c],8*(.88+hash(i,3)*.34)*(nu?.9:1),i,.27),l=K*(.40+.60*o)*(.80+hash(i,9)*.38),j=nu||et==='fleur'?0:o*hash(i,5)*.35;const e=[...q,new T.Color(l*(1+j)*ti[0],l*(1+j*.6)*ti[1],l*(1-j*.2)*ti[2])];e.v=i%4;N.push(e)});
  if(N.length)pay.cartes(this.planche(im[2],4),N,nu?'.00006':'.00012',nu?{at:.28,tr:.6}:{tr:et==='fleur'?2:1})},
 /* --- le pin noir de l'îlot --- */
 pin(pay,x0,y0,z0){const T=THREE,im=pay.na.pin,f=this.formes.pin,nei=pay.nei,N=[];pay.D.add(this.poser(pay,f,this.matiere(pay,im),x0,y0,z0));
  f.r.forEach(([x,y,z,k,q,h,o],i)=>{/* sous un autre plateau, les aiguilles restent vertes */const abri=nei&&f.r.some(b=>b[3]!==k&&b[1]>y+3&&Math.hypot(b[0]-x,b[2]-z)<.5+hash(i,12)),v=nei?(abri&&hash(i,13)<.4||h<.10&&hash(i,11)<.4?3:i%3):i%4,s=4.3*(.90+hash(i,3)*.24),l=2.4*(.42+.58*o)*(.62+.38*Math.max(0,h))*(.80+hash(i,9)*.40),j=nei?0:Math.max(0,h)*o*hash(i,5),c=new T.Color(l*(1+j*.55),l*(1.05+j*.22),l*(.92-j*.15)).multiplyScalar(nei&&v<3?.50:1);if(nei&&v<3){c.r*=1.10;c.b*=.93}const r=(hash(i,4)-.5);
   const e=[x0+x,y0+y+s*.225,z0+z,s,-.10+(hash(i,8)-.5)*.25,r*1.0+(hash(i,2)<.5?Math.PI:0),(hash(i,1)-.5)*.30,c];e.v=v;N.push(e)});
  pay.cartes(this.planche(im[2],4),N,'.00010',{tr:.75})},
 /* --- karikomi : massifs d'azalées taillés, lisses comme des galets, d'après le Shisen-dō et le Jikō-in. H : x, z, demi-largeur, hauteur --- */
 massifs(pay,H,nH){const T=THREE,im=pay.na.azalee,cal=pay.jd.cal,nei=pay.nei,P=[],Nn=[],U=[],Q=[],I=[],C=[],L=[],au=pay.aut?[1.5,.86,.62]:pay.hiv?[1.02,.84,.80]:[1,1,1];
  H.forEach(([x,z,r,h],k)=>{const y=pay.hs(x,z),n=k<nH?32:20,m=k<nH?12:8,b0=P.length/3,S=(a,b)=>{const cb=Math.cos(b),e=[Math.cos(a)*cb,Math.sin(b),Math.sin(a)*cb],g=1+(noise(e[0]*1.3+k*7,e[1]*1.5+e[2]*1.2+k)-.5)*.26+(noise(e[0]*4+k*3,e[2]*4+e[1]*3)-.5)*.05,q=.62;/* plus carré qu'une bulle : la cisaille aplatit le dessus et redresse les flancs */return[x+Math.sign(e[0])*Math.abs(e[0])**.86*r*g,y+Math.pow(e[1]<0?0:e[1],q)*h*g-(e[1]<0?2.5:0),z+Math.sign(e[2])*Math.abs(e[2])**.86*r*.8*g]};
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*6.2832,b=j===0?-.05:(j-1)/(m-1)*1.5708,p=S(a,b),t=Math.sqrt(2)*Math.sin((1.5708-b)/2)*r*1.25/8;P.push(...p);U.push(Math.cos(a)*t+k*.37,Math.sin(a)*t+k*.61);const l=(j?.55+.75*Math.pow(j/m,.7):.25)*(.74+.52*noise(p[0]*.21+k,p[2]*.21+p[1]*.3));C.push(l*au[0],l*au[1],l*au[2]);if(j<m&&i<n){const q=b0+j*(n+1)+i;I.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}}
   // les pousses de l'année dépassent la taille ; en mai, elles sont en fleurs
   const fl=cal.aza&&k%3<2,c=k<nH?fl?230:64:fl?80:30,G=k<nH?1:1.6;for(let i=0;i<c;i++){const v=hash(i,k+40)**.8,a=hash(k,i+41)*6.2832,b=Math.asin(v),p=S(a,b),d=[Math.cos(a)*Math.cos(b)*.8,.5+v*.6,Math.sin(a)*Math.cos(b)*.8];if(d[2]<-.55)continue;const s=(2.9+hash(i,k+44)*1.3)*G,F=fl&&hash(i,k+43)<.80,q=this.rameau(p[0],p[1],p[2],d,s,i+k*200,.02,1.1),l=(F?k%2?1.75:1.35:1.55)*(.55+.55*v)*(.78+hash(i,k+42)*.4),e=new T.Color(l*(F?1:au[0]),l*(F?1:au[1]),l*(F?1:au[2]));if(nei&&v+hash(i,k)*.4>.6)e.lerp(new T.Color(3.2,3.3,3.5),.62);const w=[...q,e];w.v=F?2+k%2:i%2;L.push(w)}});
  const g=new T.BufferGeometry,F=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',F(P,3));g.setAttribute('uv',F(U,2));g.setAttribute('color',F(C,3));g.setIndex(I);g.computeVertexNormals();const m=this.matiere(pay,im,.80,1);m.vertexColors=true;m.color.setScalar(1.5);const o=new T.Mesh(g,m);pay.D.add(o);
  pay.cartes(this.planche(im[2],4),L,'.00002')}};
