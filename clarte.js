/* La lumière du jardin, séparée comme dans la nature : le soleil, direct, qui porte les ombres ; et le ciel, qui remplit les ombres de sa clarté douce.
   Le soleil est calculé ici, en direct, d'après l'heure et la saison. Ce que chaque point voit du ciel, et la couleur que lui renvoient le sol,
   les feuilles et la maison, ont été calculés d'avance dans Blender par lancer de rayons (dossier « nature », ciel-*.webp).
   Sans ces images, l'occlusion est estimée d'après la carte des hauteurs, comme avant. */
class Clarte{
 static D={x:128,y:16,z:52};
 constructor(p){this.p=p;const T=THREE,V=(a,b,c)=>({value:new T.Vector3(a,b,c)}),d=(w,h)=>new T.WebGLRenderTarget(w,h,{format:T.RedFormat,depthTexture:new T.DepthTexture(w,h)});
  // deux cartes d'ombre : l'une serrée sur ce qu'on voit de près, l'autre pour tout le reste
  this.pr=d(3072,2048);this.lo=d(1024,1024);this.cam=[new T.OrthographicCamera,new T.OrthographicCamera];
  Object.assign(p.uS,{uSm:{value:this.lo.depthTexture},uSm2:{value:this.pr.depthTexture},uSv2:{value:new T.Matrix4},uSq:{value:new T.Vector4(1,1,1,1)},uSo:V(1,1,1),uCi:V(.3,.35,.4),uCa:{value:this.vide()},uCb:{value:this.vide(128)},uCs:{value:null},uCk:{value:0}})}
 vide(v=0){const t=new THREE.Data3DTexture(new Uint8Array(4).fill(v),1,1,1);t.needsUpdate=true;return t}
 // le volume : une image dont les bandes, de bas en haut, sont les étages de l'air du jardin. Moitié haute : ciel, rebond, teinte ; moitié basse : sa direction
 poser([vol,sol]){const T=THREE,{x,y,z}=Clarte.D,U=this.p.uS,c=mkCanvas(x,2*y*z),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(vol,0,0);const D=new Uint8Array(g.getImageData(0,0,x,2*y*z).data.buffer),n=x*y*z*4,f=i=>{const t=new T.Data3DTexture(D.slice(i*n,i*n+n),x,z,y);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t};
  U.uCa.value.dispose();U.uCb.value.dispose();U.uCa.value=f(0);U.uCb.value=f(1);const s=new T.Texture(sol);s.flipY=false;s.minFilter=T.LinearMipmapLinearFilter;s.anisotropy=4;s.needsUpdate=true;U.uCs.value=s;U.uCk.value=1}
 liberer(){const U=this.p.uS;for(const t of[this.pr,this.lo]){t.depthTexture.dispose();t.dispose()}U.uCa.value.dispose();U.uCb.value.dispose();if(U.uCs.value)U.uCs.value.dispose()}
 // le soleil, vu d'où il est : tout ce qui le cache y laisse sa distance
 ombres(r,s){const p=this.p,U=p.uS,T=THREE,d=p.jd.sc.key.position.clone().normalize(),v=p.sans.map(o=>[o,o.visible]);for(const[o]of v)o.visible=false;const t=r.getRenderTarget(),a=U.uSm.value,b=U.uSm2.value;U.uSm.value=U.uSm2.value=null;
  // cadre juste : les coins du volume utile, vus du soleil
  [[this.cam[0],[-104,-9,-204],[112,34,-84],U.uSv2,this.pr],[this.cam[1],[-195,-12,-250],[195,62,-66],U.uSv,this.lo]].forEach(([c,m,n,u,cible],k)=>{const o=new T.Vector3((m[0]+n[0])/2,0,(m[2]+n[2])/2);c.position.copy(o).addScaledVector(d,330);c.lookAt(o);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();const B=new T.Box3;for(let i=0;i<8;i++)B.expandByPoint(new T.Vector3(i&1?m[0]:n[0],i&2?m[1]:n[1],i&4?m[2]:n[2]).applyMatrix4(c.matrixWorldInverse));
   c.left=B.min.x;c.right=B.max.x;c.bottom=B.min.y;c.top=B.max.y;c.near=1;c.far=641;c.updateProjectionMatrix();u.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);if(!k)U.uSq.value.set(1/(c.right-c.left),1/(c.top-c.bottom),(c.right-c.left)/3072,0);r.setRenderTarget(cible);r.clear();r.render(s,c)});
  r.setRenderTarget(t);U.uSm.value=a;U.uSm2.value=b;for(const[o,w]of v)o.visible=w}
 /* l'ombre portée. Le soleil est un disque : l'ombre est nette au contact et s'adoucit avec la distance de ce qui la porte.
    On cherche d'abord à quelle distance se trouve l'obstacle, puis on mesure la part du disque qu'il cache. n : nombre de mesures */
 static soleil=`uniform sampler2D uSm,uSm2;uniform mat4 uSv,uSv2;uniform vec4 uSq;
float soleilN(vec3 p,int n){vec3 q=(uSv2*vec4(p,1.)).xyz*.5+.5;
 if(q.x>.004&&q.x<.996&&q.y>.004&&q.y<.996){float z=q.z-.00035,h=0.,k=0.;for(int i=0;i<6;i++){float a=float(i)*2.39996+.7,r=sqrt((float(i)+.5)/6.)*.62,e=textureLod(uSm2,q.xy+vec2(cos(a),sin(a))*r*uSq.xy,0.).r,c=step(e,z);h+=c*(z-e);k+=c;}
  if(k<.5)return 1.;float R=clamp(h/k*640.*.0105,uSq.z*1.1,.62),s=0.;for(int i=0;i<n;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/float(n))*R;s+=step(z,textureLod(uSm2,q.xy+vec2(cos(a),sin(a))*r*uSq.xy,0.).r);}return s/float(n);}
 q=(uSv*vec4(p,1.)).xyz*.5+.5;if(q.x<.005||q.x>.995||q.y<.005||q.y>.995)return 1.;float s=0.;for(int i=0;i<5;i++){float a=float(i)*2.39996,r=sqrt(float(i)+.5)*.0012;s+=step(q.z-.0018,textureLod(uSm,q.xy+vec2(cos(a),sin(a))*r,0.).r);}return s*.2;}
float soleil(vec3 p){return soleilN(p,14);}
`;
 /* le ciel vu par un point, dans une direction donnée (1 : un sol dégagé du jardin), et la lumière renvoyée par ce qui l'entoure */
 static ciel=`uniform sampler2D uHt,uCs;uniform highp sampler3D uCa,uCb;uniform float uCk;uniform vec3 uSo,uCi;
float cielHt(vec3 p){vec2 q=(p.xz-vec2(-195.,-240.))/vec2(390.,156.);if(q.x<.004||q.x>.996||q.y<.004||q.y>.996)return 1.;
 float a=textureLod(uHt,q,1.6).r-p.y,b=textureLod(uHt,q,3.4).r-p.y,c=textureLod(uHt,q,5.2).r-p.y;
 float o=.34*clamp((a-.25)/1.8,0.,1.)*(1.-.45*clamp((a-9.)/30.,0.,1.))+.34*clamp((b-.2)/5.,0.,1.)*(1.-.40*clamp((b-20.)/40.,0.,1.))+.26*clamp(c/15.,0.,1.);return 1.-min(.90,o);}
float cielN(vec3 p,vec3 n,out vec3 reb){if(uCk<.5){float o=cielHt(p);reb=vec3(.10,.10,.06)*o;return(.62+.38*n.y)*o;}
 vec3 c=vec3((p.x+195.)/390.,(p.z+240.)/156.,pow(clamp((p.y+7.)/52.,0.,1.),.625));vec4 a=textureLod(uCa,c,0.),b=textureLod(uCb,c,0.)*2.-1.;float hors=smoothstep(0.,.16,max(max(-c.x,c.x-1.),max(-c.y,c.y-1.)));
 float l=a.g*a.g*(1.+.25*n.y);reb=l*vec3(2.*(1.-a.b),2.*a.b,.62);return mix(max(0.,a.r*a.r+dot(b.xyz,n))*2.35,.44+.32*n.y,hors);}
float cielVu(vec3 p){vec3 r;return cielN(p,vec3(0.,1.,0.),r);}
`;
 // les lanternes du jardin : la pierre n'est éclairée que du côté de la flamme
 static lanternes=`
vec3 lanternes(vec3 p,vec3 n){if(uLa<.01)return vec3(0.);float s=0.;for(int i=0;i<6;i++){vec3 d=uLx[i].xyz-p;float q=1.+dot(d,d)/(uLx[i].w*uLx[i].w);s+=(.22+1.05*max(0.,dot(n,normalize(d))+.12))/(q*q);}return uLa*min(s,.85)*vec3(1.35,.76,.33);}
`;
 // pour les matières éclairées : cet éclairage remplace celui de la pièce. Le reflet du ciel s'éteint là où le ciel est caché
 static lampe=(sol)=>`
vec3 geometryPosition=-vViewPosition,geometryNormal=normal,geometryViewDir=normalize(vViewPosition),geometryClearcoatNormal=vec3(0.);
vec3 nW=inverseTransformDirection(normal,viewMatrix),reb;float oS=soleil(vHe+inverseTransformDirection(nonPerturbedNormal,viewMatrix)*.16),oC=${sol?'mix(cielN(vHe+vec3(0.,1.2,0.),nW,reb),texture2D(uCs,(vHe.xz+vec2(195.,240.))/vec2(390.,156.)).r*1.47*(.55+.45*nW.y),uCk*step(abs(vHe.x),194.)*step(vHe.z,-84.5)*step(-239.,vHe.z))':'cielN(vHe+nW*1.1,nW,reb)'};
IncidentLight directLight;directLight.color=uSo*oS*3.14159;directLight.direction=normalize((viewMatrix*vec4(uSoL,0.)).xyz);directLight.visible=true;RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
vec3 iblIrradiance=vec3(0.),radiance=vec3(0.),clearcoatRadiance=vec3(0.),irradiance=(uCi*(oC+reb*2.)+uSo*reb*1.25+lanternes(vHe,nW)*(.45+.55*min(1.,oC)))*3.14159;`;
 // la part du soleil et celle du ciel, selon l'heure, les nuages et la saison. Leur somme garde la clarté voulue pour l'heure
 regler(e){const U=this.p.uS,D=e.de,l=D[0]*.3+D[1]*.59+D[2]*.11,k=e.k||0,n=Math.min(1,e.la),te=this.p.jd.he.te==null?.5:this.p.jd.he.te,s=(1.34+.20*te)*(1-.86*k)*(1-.62*n),c=(.33-.05*te)*(1+1.8*k)*(1+.75*n),m=(a,b)=>a+(b-a)*.6*(1-k*.7);
  U.uSo.value.set(D[0]*1.05*s,D[1]*s,D[2]*.90*s);U.uCi.value.set(m(D[0],l*.80)*c,m(D[1],l*.95)*c,m(D[2],l*1.24)*c);U.uSoL.value.set(...e.di).normalize()}
}
