/* La poussière dans l'air : visible seulement là où passe le soleil, donc entre les ombres des bambous, et seulement par beau temps.
   Elle est dessinée après la photo, toujours vivante : chaque grain dérive, tourne et s'allume un instant quand il renvoie la lumière. */
class Poussiere{
 constructor(sc){this.sc=sc;const T=THREE;this.bl=new T.Color(1,1,1);const n=120,p=[],q=[];for(let k=0;k<n;k++){p.push(hash(k,501),hash(k,502),hash(k,503));q.push(hash(k,504))}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,1));this.k=0;
  const u=this.u={...sc.jd.u,uBx:{value:new T.Vector4(24,15,24,0)},uH:{value:800},uF0:{value:30},uPR:{value:1},uFo:{value:0},uCl:{value:new T.Color(0xfff0d8)},uL:{value:new T.Vector3(0,1,0)}};
  this.o=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,vertexShader:Jardin.glsl.replace('varying vec3 vWP;','')+`attribute float q;uniform vec4 uBx;uniform float uH,uF0,uFo,uPR;uniform vec3 uL;varying float vA;
void main(){float t=uT*(.5+q);vec3 c=position;c+=vec3(uT*.0042*(.4+q)+sin(t*.23+q*50.)*.022,uT*-.0021*(.2+q)+sin(t*.31+q*31.)*.018,sin(t*.19+q*70.)*.024+uT*.0016);c=fract(c);
 vec3 b=smoothstep(vec3(0.),vec3(.12),c)*(1.-smoothstep(vec3(.88),vec3(1.),c));vec3 p=vec3((c.x-.5)*uBx.x,-1.9+c.y*uBx.y,(c.z-.5)*uBx.z);
 vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=max(1.,-m.z),px=uH*projectionMatrix[1][1]*.5;
 // un grain reste toujours un point minuscule, compté en pixels d'écran : jamais de pastille. Plus il est flou, plus il se dilue dans l'air, jusqu'à disparaître
 float r=.008+.015*q*q,flou=abs(1./d-1./uF0)*uF0*.03,s=(r+flou*d/uF0)*2.*px/d;float e=s/uPR,taille=clamp(e,1.,2.2);gl_PointSize=max(1.5,taille*uPR);
 float so=ombreV(p);so=smoothstep(.42,.95,so);vec3 V=normalize(p-cameraPosition);float face=.35+1.5*pow(max(0.,dot(V,uL)*.5+.5),3.);
 float eclat=.30+.70*pow(.5+.5*sin(uT*(.5+q*1.3)+q*90.),6.);vA=so*face*eclat*b.x*b.y*b.z*uFo*min(1.,e*1.2)*(1.-smoothstep(2.4,6.,e));}`,
   fragmentShader:'uniform vec3 uCl;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*3.2)*(1.-smoothstep(.8,1.,d));gl_FragColor=vec4(uCl,a*vA);}'}));
  this.o.frustumCulled=false;this.o.renderOrder=9;this.o.visible=false;this.o.layers.set(1);sc.s.add(this.o)}
 // dt : temps écoulé. Le grain n'existe que si le soleil entre ; en hiver, seulement pendant les éclaircies
 pas(){const sc=this.sc,e=sc.jd.he.e,u=this.u;if(!e)return;const but=sc.vit&&!sc.calm.matches?Math.max(0,1-e.la/.5)*sc.jd.beau:0;this.k+=(but-this.k)*.05;this.o.visible=this.k>.02;if(!this.o.visible)return;
  const R=Math.max(sc.BW||10,sc.BH||10);u.uBx.value.set(R*2.3,R*.95+6,R*2.3,0);u.uH.value=sc.h*sc.r.getPixelRatio();u.uPR.value=sc.r.getPixelRatio();u.uF0.value=Math.max(8,sc.dist||30);u.uFo.value=.5*this.k;u.uCl.value.copy(e.cl).lerp(this.bl,.45);u.uL.value.set(...e.di).normalize()}
}

/* La neige qui tombe, et les pétales d'avril. Un flocon mesure de 1 à 5 mm et descend d'un mètre par seconde environ : à quelques mètres, ce n'est plus
   qu'un point pâle, nombreux et vif, que le temps de pose étire à peine. On les dessine un par un, à la pleine finesse de l'écran, par-dessus la photo
   mais avant son développement : même objectif, même grain, même lumière. Les profondeurs de l'image disent ce qui les cache. */
class Flocons{
 static NB=[2600,420];
 constructor(jd,petale){const T=THREE,n=Flocons.NB[petale?1:0],p=[],q=[],u=jd.u,g=new T.BufferGeometry;for(let k=0;k<n;k++){p.push(hash(k,91),hash(k,92),hash(k,93));q.push(hash(k,94),hash(k,95),hash(k,96))}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,3));this.petale=petale;const V=v=>({value:v});
  this.u={uT:u.uT,uV:u.uV,uDe:u.uDe,uLa:u.uLa,uLx:u.uLo,uK:V(new T.Color(petale?0xf6c3d0:0xffffff)),uOp:V(1),uVi:V(jd.vie??0),uPe:V(petale?1:0),uRe:V(new T.Vector2(800,600)),uFl:V(0),uPR:V(1),tD:V(null),tC:V(null),uC:V(0),uNF:V(new T.Vector2(1,100))};
  const o=this.o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.u,vertexShader:Heure.glsl('uDe',6)+`attribute vec3 q;uniform float uT,uV,uOp,uVi,uPe,uFl,uPR;uniform vec2 uRe,uNF;uniform sampler2D tD,tC;uniform float uC;varying float vA,vE;float loin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}varying vec2 vD;varying vec3 vC;
void main(){
 // plus de flocons au loin qu'au près, comme dans l'air ; le champ s'élargit avec la distance
 float z=74.+165.*pow(position.z,.62),L=46.+z*.95,v=mix(11.,7.,uPe)+mix(9.,3.,uPe)*q.x,H=z*.55+34.;
 float x=fract(position.x+uT*(1.1+1.5*q.y)*(.5+uV)/(2.*L)),y=fract(position.y-uT*v/H);
 vec3 p=vec3((x-.5)*2.*L,-13.+y*H,-z);
 // le vent les porte par bouffées : deux flocons voisins dévient ensemble. Chacun y ajoute son petit tournoiement
 float s=uT*.42;p.x+=uV*(3.2*sin(p.x*.021+p.y*.045+s)+1.5*sin(p.z*.07-p.y*.09+s*2.1));p.z+=uV*1.8*sin(p.x*.05+p.y*.06-s*1.3);
 float t=uT*(1.6+2.2*q.y)+q.x*40.;vec2 w=mix(.30,1.5,uPe)*(.4+q.z)*vec2(sin(t),cos(t*.83));p.xz+=w;
 vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float vZ=-m.z,f=uRe.y*projectionMatrix[1][1]*.5/max(1.,vZ);
 // la taille : beaucoup de petits, quelques amas. Le flou de l'objectif l'étale sans jamais en faire une pastille, et pâlit d'autant
 float d=mix(.10+.24*pow(q.z,3.5),.52+.36*q.z,uPe)*f,b=sqrt(d*d+uFl*uFl*.24+.45*uPR*uPR),e=(1.-uPe)*v*f/110.;
 vD=normalize(vec2(uV*2.2+cos(t)*.8,v));vE=sqrt(b*b+e*e)/b;gl_PointSize=b*vE*1.5;
 vA=uVi*min(1.,pow(d/b,1.15)*1.5)/mix(vE,1.,.45)*(1.-smoothstep(uOp-.12,uOp,q.y*.9))*smoothstep(0.,.05,y)*(1.-smoothstep(.93,1.,y))*smoothstep(0.,.04,x)*(1.-smoothstep(.96,1.,x));
 if(uPe>.5){vD=vec2(cos(t*.7),sin(t*.7));vE=1.35+.6*sin(t*1.1);gl_PointSize=b*1.5;}
 vC=teinte((modelMatrix*vec4(p,1.)).xyz);
 // caché ou non, mais jamais coupé en deux
 if(uC>-.5){vec2 k=gl_Position.xy/gl_Position.w*.5+.5;if(gl_Position.w<=0.||loin(textureLod(tD,k,0.).r)<vZ||uC>.5&&loin(textureLod(tC,k,0.).r)<vZ)vA=0.;}
 if(vA<.004)gl_Position=vec4(2.,2.,2.,1.);}`,
   fragmentShader:`uniform vec3 uK;varying float vA,vE;varying vec2 vD;varying vec3 vC;
void main(){vec2 c=(gl_PointCoord-.5)*vec2(1.,-1.);c=vec2(c.x*vD.y-c.y*vD.x,dot(c,vD));c.x*=vE;float r=length(c)*2.;gl_FragColor=vec4(uK*vC*.92,vA*exp(-r*r*3.4)*(1.-smoothstep(.8,1.,r)));
#include <colorspace_fragment>
}`}));o.frustumCulled=false;o.renderOrder=7}
 // sans la photo, ils font partie de la scène ; avec elle, ils ont leur propre passe
 regler(sc,h){const k=sc.ph&&sc.ph.ok,u=this.u;this.o.layers.set(k?3:0);if(!k){const r=sc.r.getPixelRatio();u.uC.value=-1;u.uFl.value=0;u.uPR.value=r;u.uRe.value.set(1,h*r)}}
 get la(){let o=this.o;if(!(this.u.uOp.value>.01&&this.u.uVi.value>.01))return false;for(;o;o=o.parent)if(!o.visible)return false;return true}
 passe(ph){const u=this.u,w=ph.u;u.tD.value=ph.V.depthTexture;u.uC.value=w.uM.value.x>.5&&w.uM.value.w>.5?1:0;u.tC.value=ph.J?ph.J.depthTexture:ph.V.depthTexture;u.uRe.value.set(ph.W,ph.H);u.uFl.value=w.uFl.value;u.uPR.value=ph.sc.r.getPixelRatio();u.uNF.value.copy(w.uNF.value);ph.dessus(3,ph.I)}
}
