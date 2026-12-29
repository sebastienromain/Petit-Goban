/* L'air. Entre l'œil et ce qu'il regarde, l'humidité et la poussière renvoient un peu de lumière, et en retiennent un peu.
   On avance le long de chaque rayon de vue : à chaque pas, le soleil n'éclaire l'air que si rien ne le cache, et le ciel ne l'éclaire qu'autant qu'on le voit
   de là. L'air s'assombrit donc sous les bambous et contre la maison, et la lumière dessine ses rais d'elle-même, là où les feuilles s'écartent.
   Mesures : une visibilité V donne une extinction de 3,9 / V. Brume entre 1 et 2 km, brouillard au-dessous de 1 km. Une unité du jardin vaut dix centimètres.
   Le calcul se fait en petit, il est lissé sans franchir les contours, et n'est refait que si la vue ou la lumière change. */
class Air{
 constructor(ph){this.ph=ph;const T=THREE,V=v=>({value:v}),n=()=>V(null),j=ph.sc.jd,p=j.pay;
  // uAi : air sec, nappe au ras du sol, sa hauteur, air de la pièce
  this.u={uAi:V(new T.Vector4),uSi:V(new T.Color),uAm:V(new T.Color),tA:n(),tB:n(),uTa:V(new T.Vector2)};this.p=null;this.k='';this.i=0;
  const vs='varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  this.M=(f,o={})=>new T.ShaderMaterial({uniforms:{...j.u,...this.p.uS,...ph.u,...this.u},vertexShader:vs,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,...o});
  // la distance de ce que l'on voit : la pièce, ou le jardin derrière elle
  this.fond=`varying vec2 vU;uniform sampler2D tD,tC;uniform vec4 uM;uniform vec2 uNF;
float loin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
float fond(vec2 v){float z=textureLod(tD,v,0.).r;return uM.x>.5&&uM.w>.5?min(z,textureLod(tC,v,0.).r):z;}
`}
 preparer(p){this.liberer();this.p=p;const T=THREE,g=Jardin.glsl.replace('varying vec3 vWP;',''),de=(d,n)=>new RegExp('uniform [^;]*\\b'+n+'\\b').test(d)?'':1;
  this.m1=this.M(g+Clarte.ciel+Clarte.soleil+this.fond+`uniform mat4 uI;uniform vec4 uAi,uLo[6],uLi[5];uniform vec3 uSi,uAm;${de(g,'uSoL')&&'uniform vec3 uSoL;'}${de(g,'uLa')&&'uniform float uLa;'}
// la lumière part surtout vers l'avant : face au soleil, l'air s'allume ; dos à lui, il reste clair
float phase(float c){const float g=.62;return .0796*(.22+.78*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5));}
float onde(vec3 p){return texture2D(uBt,p.xz*.0065+vec2(uT*.0011,p.y*.011)).r*.6+texture2D(uBt,p.xz*.019-vec2(uT*.0019,p.y*.02)).g*.4;}
float ombreA(vec3 p){vec3 q=(uSv2*vec4(p,1.)).xyz*.5+.5;if(q.x>.004&&q.x<.996&&q.y>.004&&q.y<.996)return step(q.z-.0004,textureLod(uSm2,q.xy,0.).r);
 q=(uSv*vec4(p,1.)).xyz*.5+.5;if(q.x<.005||q.x>.995||q.y<.005||q.y>.995)return 1.;return step(q.z-.002,textureLod(uSm,q.xy,0.).r);}
vec3 lampesA(vec3 p,vec4 l){vec3 d=(p-l.xyz)/l.w;float q=1.+dot(d,d);return uLa*vec3(1.35,.76,.33)/(q*q);}
void main(){vec4 a=uI*vec4(vU*2.-1.,fond(vU)*2.-1.,1.);vec3 o=cameraPosition,d=a.xyz/a.w-o;float L=length(d);d/=L;
 // trame de seize départs, que le lissage de quatre points sur quatre efface exactement
 ivec2 k=ivec2(gl_FragCoord.xy)&3;int b=((k.x^k.y)&1)*8+(k.y&1)*4+((k.x^k.y)>>1)*2+(k.y>>1);float tr=(float(b)+.5)/16.;
 float tB=o.z<-62.?0.:d.z<-.001?(-62.-o.z)/d.z:1e5,c=dot(d,uSoL);vec3 S=vec3(0.);float T=1.;
 // la pièce : le faisceau du soleil par la baie, le jour qui entre, les lanternes
 {float l=min(min(tB,L),190.),h=l/7.;for(int i=0;i<7;i++){vec3 p=o+d*(float(i)+tr)*h;vec3 s=vec3(0.);
  float tz=(-62.-p.z)/min(uSoL.z,-.05);vec2 e=p.xy+uSoL.xy*tz;float f=smoothstep(88.,84.,abs(e.x))*smoothstep(76.,70.,e.y);if(f>0.)s+=uSi*f*ombreV(p)*phase(c);
  // l'ouverture vue de ce point : c'est tout le ciel dont dispose l'air de la pièce
  vec3 q=vec3(clamp(p.x,-70.,70.),clamp(p.y,8.,60.),-62.)-p;float r=dot(q,q)+900.;s+=uAm*.5*min(1.,2600./r)*(.35+.65*abs(q.z)/sqrt(r));
  if(uLa>.01)for(int n=0;n<5;n++)s+=lampesA(p,uLi[n])*.30;
  float x=exp(-uAi.w*h);S+=T*s*(1.-x);T*=x;}}
 // le jardin
 if(L>tB){float t0=max(tB,0.),l=min(L,d.z<-.001?(-246.-o.z)/d.z:330.)-t0;if(l>0.){float h=l/14.;for(int i=0;i<14;i++){vec3 p=o+d*(t0+(float(i)+tr)*h);
  float n=uAi.x;if(uAi.y>0.)n+=uAi.y*exp(-max(0.,p.y+6.)/uAi.z)*smoothstep(.22,.78,onde(p))*smoothstep(-80.,-100.,p.z);
  vec3 b1,s=uSo*3.14159*ombreA(p)*phase(c)+uCi*cielN(p,vec3(0.,1.,0.),b1)*.9;s+=(uCi*.8+uSo*.5)*b1;
  if(uLa>.01)for(int m=0;m<6;m++)s+=lampesA(p,uLo[m])*.55;
  float x=exp(-n*h);S+=T*s*(1.-x);T*=x;}}}
 gl_FragColor=vec4(S.r>=0.?min(S,vec3(8.)):vec3(0.),T);}`);
  this.m2=this.M(this.fond+`uniform sampler2D tA;uniform vec2 uTa;void main(){float z=loin(fond(vU)),w=0.;vec4 s=vec4(0.);for(int i=0;i<16;i++){vec2 v=vU+(vec2(float(i&3),float(i>>2))-1.5+.5)*uTa;float q=(loin(fond(v))-z)/(z*.10+2.),k=exp(-q*q)+1e-4;s+=k*textureLod(tA,v,0.);w+=k;}gl_FragColor=s/w;}`);
  // l'air se pose sur l'image : il en retient une part, et y ajoute sa clarté
  const pose=f=>this.fond+`uniform sampler2D tA,tB;uniform vec2 uTa;void main(){float z=loin(fond(vU)),w=0.;vec4 s=vec4(0.);vec2 p=vU/uTa-.5,f=fract(p),c=floor(p)+.5;for(int i=0;i<4;i++){vec2 e=vec2(float(i&1),float(i>>1)),v=(c+e)*uTa,g=mix(1.-f,f,e);float q=(loin(fond(v))-z)/(z*.10+2.),k=(g.x*g.y+.002)*(exp(-q*q)+1e-4);s+=k*textureLod(tA,v,0.);w+=k;}s/=w;gl_FragColor=${f};}`;
  this.m4=this.M(pose('vec4(textureLod(tB,vU,0.).rgb*s.a+s.rgb,1.)'));this.m3=this.M(pose('s'),
   {transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.SrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})}
 liberer(){for(const k of['m1','m2','m3','m4'])if(this[k]){this[k].dispose();this[k]=null}for(const k of['a','b'])if(this[k]){this[k].dispose();this[k]=null}this.k=''}
 // ce que contient l'air : l'heure, la saison et le temps qu'il fait
 regler(){const j=this.ph.sc.jd,e=j.he.e,m=j.met,te=j.he.te==null?.5:j.he.te,h=j.he.hh,ma=e.di[0]<0,A=this.u.uAi.value,pl=m?m.pl:0,ne=m?m.ne:0,br=m?m.br:0;
  // la nappe du matin : elle naît dans la nuit, couvre l'étang à l'aube et se dissipe quand le soleil monte
  const b=Math.max(0,1-Math.abs(h-1)/9)*(ma||h<-3?1:.35),hu=.7+.6*te;
  A.set((.00006*hu+.00026*b)*(1+.5*(e.k||0))+.0006*pl+.0004*ne+.0030*br,.0030*b*hu*(1-.7*ne)+.0045*br+.0012*pl,9+16*br,.00026);
  const lk=this.ph.look,ki=e.ki*lk.k*(1-Math.min(1,e.la));this.u.uSi.value.copy(e.cl).multiplyScalar(ki);this.u.uAm.value.setRGB(...e.de)}
 // h : la lueur, où l'on pose l'air ; I : l'image, d'après B (sinon posé sur I même). Rend faux s'il n'y a pas d'air ici
 passe(h0,I,B){const ph=this.ph,sc=ph.sc,j=sc.jd,p=j.pay,e=j.he.e;if(!e||!p||!p.pret||!j.G.visible||sc.vk==='vitrine')return false;if(this.p!==p)this.preparer(p);
  const w=Math.ceil(ph.W/(ph.W>1500?5:4)),h=Math.ceil(ph.H/(ph.W>1500?5:4));if(!this.a||this.a.width!==w||this.a.height!==h){for(const k of['a','b']){if(this[k])this[k].dispose();this[k]=ph.cible(w,h)}this.k=''}
  const mv=!ph.et||ph.et===3,k=[ph.vu,j.lu,ph.u.uM.value.w,mv,sc.kid].join();this.u.uTa.value.set(1/w,1/h);
  if(k!==this.k||mv||++this.i%(this.u.uAi.value.y>1e-5?6:40)===0){this.k=k;this.regler();ph.passe(this.m1,this.a);this.u.tA.value=this.a.texture;ph.passe(this.m2,this.b)}
  this.u.tA.value=this.b.texture;if(h0)ph.passe(this.m3,h0);if(B){this.u.tB.value=B.texture;ph.passe(this.m4,I)}else ph.passe(this.m3,I);return true}
}
