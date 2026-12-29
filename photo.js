/* L'appareil photo du goban.
   Tout est dessiné en lumière réelle (haute dynamique), puis « développé » : courbe AgX, léger halo de l'objectif, vignettage et grain.
   Dès que le goban ne bouge plus, une pose longue s'accumule par-dessus l'image directe : à chaque passe, la lampe se déplace dans la fenêtre,
   le ciel éclaire depuis un nouveau point, l'œil bouge dans l'ouverture de l'objectif et de moins d'un pixel sur l'image.
   Leur moyenne donne de vraies pénombres, l'ombre exacte de la lumière ambiante, la profondeur de champ et des bords parfaits.
   La lampe (K) et le reste (R) s'accumulent à part : l'ombre des feuilles continue de bouger sur la photo finie, qui ne coûte plus qu'une passe d'écran.
   Quand la caméra bouge, la photo reste : ce que la pose a appris de la lumière (rapport à l'image directe, part de la lampe) est collé
   aux objets, puis reporté sur chaque nouvelle vue. La pose suivante repart de cette image, sans saut.
   Même chose quand l'écran change de taille, que la qualité s'adapte ou que le jour avance. Pour un nouveau goban, l'image précédente
   reste affichée le temps que la nouvelle photo ait déjà ses ombres.
   Une pierre jouée n'interrompt rien : on ajoute à la photo la différence entre deux images directes, le temps que la suivante se fasse. */
class Photo{
 static PAUSE=260;static REPRISE=130;static VOILE=480;static CYCLES=33;
 constructor(sc){this.sc=sc;this.on=true;this.et=0;this.n=0;this.ech=1;this.ej=1;this.epo=1;this.tb=0;this.age=0;this.nM=0;const T=THREE,r=sc.r,x=r.extensions,gl=r.getContext();this.ok=false;
  if(!r.capabilities.isWebGL2)return;const f32=x.has('EXT_color_buffer_float')&&x.has('EXT_float_blend');if(!x.has('EXT_color_buffer_float')&&!x.has('EXT_color_buffer_half_float'))return;this.tAcc=f32?T.FloatType:T.HalfFloatType;this.f32=f32;
  // essai réel : certains appareils annoncent ce qu'ils ne savent pas dessiner
  const t=this.cible(8,8,{s:4,p:1});r.setRenderTarget(t);const bon=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;r.setRenderTarget(null);t.dispose();if(!bon)return;
  // les ombres se contentent de pierres moins détaillées : trois fois moins de triangles à chaque passe
  const S=sc.key.shadow,um=S.updateMatrices;S.updateMatrices=l=>{if(!this.fin&&sc.sl){this.fin=[];for(const m of[sc.ib,sc.iw,...(sc.bs||[]),...(sc.ls||[])])if(m&&m.geometry===sc.sg){this.fin.push([m,m.geometry]);m.geometry=sc.sl}}um.call(S,l)};
  // pendant une pose, chaque passe a sa propre lampe : leur moyenne fait la pénombre, quatre lectures au lieu de dix-sept suffisent
  {const K=T.ShaderChunk,c=K.shadowmap_pars_fragment,a='#if defined( SHADOWMAP_TYPE_PCF )',b='#elif defined( SHADOWMAP_TYPE_PCF_SOFT )';if(!this.constructor.pcf&&c.includes(a)&&c.includes(b)){this.constructor.pcf=1;K.shadowmap_pars_fragment=c.replace(a,a+`
 if(shadowRadius<1.01){vec2 tS=1./shadowMapSize,fS=fract(shadowCoord.xy*shadowMapSize+.5),uS=shadowCoord.xy-fS*tS;shadow=mix(mix(texture2DCompare(shadowMap,uS,shadowCoord.z),texture2DCompare(shadowMap,uS+vec2(tS.x,0.),shadowCoord.z),fS.x),mix(texture2DCompare(shadowMap,uS+vec2(0.,tS.y),shadowCoord.z),texture2DCompare(shadowMap,uS+tS,shadowCoord.z),fS.x),fS.y);}else{`).replace(b,'}\n'+b)}}
  this.ok=true;this.xt=x.has('EXT_disjoint_timer_query_webgl2')?x.get('EXT_disjoint_timer_query_webgl2'):null;this.niv=0;this.tm=[];this.tr=[];const V=v=>({value:v}),n=()=>V(null);
  this.fs=new T.Scene;this.fc=new T.OrthographicCamera(-1,1,1,-1,0,1);const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));this.q=new T.Mesh(g);this.q.frustumCulled=false;this.fs.add(this.q);
  const vs='varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',M=(u,f,o={})=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,...o});
  const u=this.u={tV:n(),tZ:n(),tR:n(),tK:n(),tP:n(),tQ:n(),tJ:n(),tD:n(),tH:n(),uI:V(new T.Matrix4),uM:V(new T.Vector4),uPx:V(new T.Vector2),uBg:V(new T.Color),uFl:V(0),uRay:V(new T.Vector2),tG:n(),tL:n(),tC:n(),uTx:V(new T.Vector2),uNF:V(new T.Vector2(1,100)),uAvO:V(new T.Matrix4),uZn:V(new T.Vector4(-1,-1,2,2)),tW:n(),tY:n(),uJ:V(new T.Vector2),uNet:V(.05),uEx:V(1),uKid:V(0),tM:sc.jd.u.tM,uMa:sc.jd.u.uMa,uMb:sc.jd.u.uMb,uMt:sc.jd.u.uMt,uNr:V(24),uSc:V(new T.Vector2(1,1)),uLk:V(new T.Vector2(1.3,1.16))};this.look={ex:2.75,co:1.6,sa:1.2,k:1.35,a:.5,f:.4};
  // la scène telle qu'elle doit être affichée. uM : x photo ou direct, y avancement, z différence en cours, w jardin présent
  const scene=Jardin.glsl.replace('varying vec3 vWP;','')+`varying vec2 vU;uniform sampler2D tV,tZ,tR,tK,tP,tQ,tJ,tD;uniform mat4 uI;uniform vec4 uM;uniform vec2 uPx,uSc;uniform vec3 uBg;uniform float uFl;uniform vec2 uRay;uniform sampler2D tG,tL,tC;uniform vec2 uTx,uNF;float loin(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
uniform mat4 uAvO;uniform sampler2D tW,tY;uniform vec2 uJ;uniform float uNet;
float pf(vec2 v){return textureLod(tD,v+uJ,0.).r;}
uniform float uNr;uniform vec4 uZn;
// l'image directe n'est redessinée qu'autour des pierres qui bougent ; partout ailleurs, elle est restée celle du jour de la photo
vec4 vive(vec2 e){return e.x>=uZn.x&&e.y>=uZn.y&&e.x<=uZn.z&&e.y<=uZn.w?textureLod(tV,e,0.):textureLod(tZ,e,0.);}
const vec3 LU=vec3(.3,.6,.1);
float ecart(vec3 a,vec3 z){return smoothstep(.05,.16,length(a-z)/(dot(a+z,LU)*.7+.03));}
void base(vec2 v,out vec4 R,out vec3 K){R=mix(textureLod(tP,v,0.),textureLod(tR,v,0.)*uSc.x,uM.y);K=mix(textureLod(tQ,v,0.).rgb,textureLod(tK,v,0.).rgb*uSc.y,uM.y);}
// en mouvement : chaque point de l'image directe retrouve sa place dans la dernière photo et en reprend la lumière.
// S'il n'y était pas visible, ses voisins les plus proches répondent pour lui ; hors du cadre, c'est le bord de la photo,
// avec d'autant plus de tolérance qu'on s'en éloigne. Rouge, vert, bleu : la lumière ; alpha : la part de la lampe
// Le sol et le goban ont mieux : une carte de leur lumière, dressée pendant la pose, juste sous tous les angles.
// la clarté du sol dégagé, tout autour du goban
vec4 autour(){float k;vec4 L=vec4(0.);for(int i=0;i<8;i++){float w=float(i)*.7854+.39;L+=carte(vec3(cos(w),0.,sin(w))*uMb.w*.82+vec3(0.,-1.9,0.),k);}return L/8.;}
vec4 porter(vec2 v){float z=pf(v);if(z>.99999)return vec4(1.,1.,1.,0.);
 vec4 p=uI*vec4(v*2.-1.,z*2.-1.,1.);p.xyz/=p.w;vec4 cM=vec4(0.);float kM=0.;if(uMa>.5){cM=carte(p.xyz,kM);if(cM.r<=0.)kM=0.;cM.rgb/=clarte(cM.rgb);if(kM>.99)return cM;}vec4 o=uAvO*vec4(p.xyz,1.);float s=3e-4;vec4 G=textureLod(tG,vec2(.5),9.)*s;
 // au-delà de la carte, le sol n'a plus d'ombre portée : il est éclairé comme le bord de la carte
 if(uMa>.5&&p.y<-1.80&&p.y>-2.6){vec4 L=autour();L.rgb/=mix(1.,clarte(L.rgb),kM);return mix(L,cM,kM);}
 else if(uMa>.5&&p.y<uMb.z){G=vec4(autour().rgb*(p.y<.2?.62:.88),.35)*2e-3;s=2e-3;}
 if(o.w>.5){vec2 u=o.xy/o.w*.5+.5;for(int i=0;i<15;i++){float t=float(i)/14.,w=float(i)*2.39996;vec2 e=u+uRay*t*1.5*vec2(cos(w),sin(w)),b=clamp(e,.002,.998);float d=length(e-b);
  float r=abs(textureLod(tL,b,0.).r-o.w)/(o.w*(.008+d*.7)),k=exp(-r*r)*(i==0?1.:.03*exp(-t*3.));G+=k*textureLod(tG,b,min(d*12.,4.));s+=k;if(i==0&&k>.5)break;}
  // caché jusqu'ici par le goban : la même surface se retrouve de part et d'autre, à la même distance de l'œil
  if(s<.06)for(int i=0;i<16;i++){float t=float(i/2+1)*.065*(i%2==0?1.:-1.);vec2 b=vec2(clamp(u.x+t,.004,.996),clamp(u.y,.002,.998));float r=(textureLod(tL,b,0.).r-o.w)/(o.w*.02),k=.02*exp(-r*r-abs(t)*5.);G+=k*textureLod(tG,b,3.);s+=k;}}
 return mix(G/s,cM,kM);}
void etat(vec2 v,out vec4 R,out vec3 K){if(uM.z>1.5){R=textureLod(tW,v,0.);
  // un film reconstruit est toujours un peu doux : on lui rend son mordant, sans jamais sortir des couleurs voisines
  vec3 n=textureLod(tW,v+vec2(0.,uPx.y),0.).rgb,b=textureLod(tW,v-vec2(0.,uPx.y),0.).rgb,e=textureLod(tW,v+vec2(uPx.x,0.),0.).rgb,o=textureLod(tW,v-vec2(uPx.x,0.),0.).rgb,lo=min(R.rgb,min(min(n,b),min(e,o))),hi=max(R.rgb,max(max(n,b),max(e,o)));
  float q=sqrt(clamp(min(dot(lo,LU),.8)/max(dot(hi,LU),1e-3),0.,1.))*uNet;R.rgb=clamp((R.rgb-(n+b+e+o)*q)/(1.-4.*q),lo*.92,hi*1.04);K=R.rgb*clamp(textureLod(tY,v+uJ,0.).a,0.,1.);R.rgb-=K;return;}base(v,R,K);
 if(uM.z>.5){vec4 V=vive(v),Z=textureLod(tZ,v,0.),D=V-Z;float k=dot(K,LU),q=clamp(k/(k+dot(R.rgb,LU)+1e-4),0.,1.);
  // là où une pierre vient d'arriver ou de partir, on ne retouche pas l'ancienne photo : on prend l'image directe,
  // à la clarté du bois voisin et avec le même partage entre soleil et ombre. Sinon le contour de l'ancienne pierre resterait imprimé
  float m=0.;for(int i=0;i<17;i++){float r=i==0?0.:i<9?3.2:9.,w=float(i)*.7854+(i<9?0.:.39);vec2 e=v+uPx*r*vec2(cos(w),sin(w));vec3 z=textureLod(tZ,e,0.).rgb;m=max(m,ecart(vive(e).rgb,z)*(i<9?1.:.45));}
  R+=vec4(D.rgb*(1.-q),D.a);K+=D.rgb*q;
  if(m>.003){float s=1e-5;vec3 g=vec3(1e-4),h=g,r=vec3(1e-6),cv=V.rgb/(dot(V.rgb,vec3(1.))+1e-3);float al=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.283;for(int i=0;i<16;i++){float w=float(i)*2.39996+al;vec2 e=v+uRay*(1.3+float(i)*.11)*vec2(cos(w),sin(w));vec3 z=textureLod(tZ,e,0.).rgb,a=vive(e).rgb;vec4 R1;vec3 K1;base(e,R1,K1);
    float p=1.-smoothstep(.0,.35,ecart(a,z)),b;p*=1.002-smoothstep(.02,.09,distance(z/(dot(z,vec3(1.))+1e-3),cv));b=p*min(dot(z,LU),dot(V.rgb,LU)*1.6);g+=p*(R1.rgb+K1);h+=p*z;r+=b*R1.rgb;s+=b;}
   g=clamp((g+V.rgb*.05)/(h+V.rgb*.05),.82,1.22);r/=s;vec3 N=V.rgb*g,A=min(N,r);R=mix(R,vec4(A,V.a),m);K=mix(K,N-A,m);}}
 R=max(R,vec4(0.));K=max(K,vec3(0.));}
// l'ombre des feuilles là où la photo a été prise ; au bord d'un objet, moyenne de part et d'autre, comme la photo elle-même
float feuilles(vec2 v,float z){vec4 p=uI*vec4(v*2.-1.,z*2.-1.,1.);return ombreV(p.xyz/p.w);}
float ombreF(vec2 v){float z=pf(v);vec2 e=uPx*2.;float a=pf(v+vec2(e.x,0.)),b=pf(v-vec2(e.x,0.)),c=pf(v+vec2(0.,e.y)),d=pf(v-vec2(0.,e.y)),k=(1.-z)*.03+1e-6;
 float f=feuilles(v,z);if(abs(a+b-2.*z)<k&&abs(c+d-2.*z)<k)return f;float s=.45;f*=s;for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.)*2.2,w=float(i)*2.39996,k=exp(-r*r*.9);vec2 q=v+uPx*r*vec2(cos(w),sin(w));f+=k*feuilles(q,pf(q));s+=k;}return f/s;}
vec3 sain(vec3 c){return vec3(c.r>=0.?min(c.r,40.):0.,c.g>=0.?min(c.g,40.):0.,c.b>=0.?min(c.b,40.):0.);}
vec3 image(vec2 v){if(uM.x<.5)return sain(textureLod(tV,v,0.).rgb);vec4 R;vec3 K;etat(v,R,K);float a=min(1.,R.a);
 vec3 c=R.rgb+K*(a>.004?ombreF(v):1.);if(uM.w<.5)return c+uBg*(1.-a);
 // le jardin et la pièce : dessinés plus petits, puis vus à travers l'ouverture de l'objectif. Chaque rayon ne passe devant la pièce
 // que s'il touche quelque chose de plus proche qu'elle : les bords du fond sont flous comme sur une photo, et le goban reste net devant
 vec4 j=textureLod(tJ,v,0.),b=j,F=vec4(0.);bool flou=uFl>.3;float A=0.;vec2 h=1./vec2(textureSize(tD,0));
 vec2 r=max(uFl*uPx,uTx*(flou?1.3:.8));if(flou)b=vec4(0.);float s=0.;
 // rien du fond à portée de l'objectif, ou rien devant lui : on s'épargne le calcul
 float zO=loin(pf(v));float cm=textureLod(tJ,v,max(0.,log2(max(r.x/uTx.x,r.y/uTx.y)))+1.).a;if(cm<.0005&&a>.998)return c;bool nu=a<.002&&pf(v)>.99999;int N=flou?int(uNr):8;float wS=0.;
 for(int i=0;i<24;i++){if(i>=N)break;float t=(float(i)+.5)/float(N),w=float(i)*2.39996;vec2 o=v+sqrt(t)*r*vec2(cos(w),sin(w));vec4 e=textureLod(tJ,o,flou?clamp(log2(uFl*.18),0.,3.):0.);float al=min(1.,e.a),zc=loin(textureLod(tC,o,0.).r),f=nu||al>.002&&zc<loin(pf(v+h*(fract(float(i)*vec2(.7548777,.5698403)+.5)-.5)))*1.004?1.:0.;
  // une ombre posée à même les nattes suit leur surface : elle vaut pour ce point dès que le sol est continu entre les deux
  if(f<.5&&al>.002){float zs=loin(pf(o));if(abs(zc-zs)<zs*.012)f=smoothstep(1.14,1.06,zs/zO);}
  e*=1.+min(3.,dot(e.rgb,vec3(.33)));if(flou)b+=e;s+=1.;A+=al*f;F+=e*f;
  // un rayon arrêté par le goban ne dit rien du fond : il ne compte pas, sinon le fond pâlit tout autour du bois
  wS+=al>.002?1.:smoothstep(.84,.92,zc/zO);}
 if(flou)b/=s;A/=max(wS,.5);// entre le bord des nattes et le pied d'une cloison, ni l'un ni l'autre ne couvre tout à fait le pixel : on prolonge alors la cloison voisine,
 // jamais la couleur du ciel, qui dessinait là un pointillé clair
 vec4 pr=b.a>.02?b:F;if(a>.004){if(pr.a<=.02)pr=textureLod(tJ,v,1.5);if(pr.a<=.004)pr=textureLod(tJ,v,3.);}else pr=b;vec3 g=pr.a>(a>.004?.004:.02)?pr.rgb/pr.a:uBg,d=!flou&&j.a>.5?j.rgb/j.a:F.a>.001?F.rgb/F.a:g;
 return A*d+(1.-A)*(c+g*(1.-a))+j.rgb*a*(1.-smoothstep(0.,.03,j.a));}
`;
  this.mI=M({...sc.jd.u,...u},scene+'void main(){gl_FragColor=vec4(sain(image(vU)),1.);}');
  this.mB=M({...sc.jd.u,...u,uQ:V(0)},scene+'uniform float uQ;void main(){vec4 R;vec3 K;etat(vU,R,K);gl_FragColor=uQ<.5?R:uQ<1.5?vec4(K,0.):vec4(R.rgb+K,R.a);}');
  // la lumière apprise : rouge, vert, bleu = photo / image directe, lissé sans franchir les bords ; alpha = part de la lampe
  this.mG=M({...sc.jd.u,...u},scene+`void main(){vec3 a=vec3(0.),d=a;float k=0.,s=0.,z=textureLod(tL,vU,0.).r;for(int i=0;i<14;i++){float t=float(i)*2.39996;vec2 e=vU+uPx*sqrt(float(i)/13.)*2.6*vec2(cos(t),sin(t));vec4 r;vec3 l;base(e,r,l);
 float p=exp(-abs(textureLod(tL,e,0.).r-z)/(z+.01)*160.);a+=p*(r.rgb+l);d+=p*textureLod(tZ,e,0.).rgb;k+=p*dot(l,LU);s+=p;}
 vec3 g=clamp((a+s*.006)/(d+s*.006),.2,1.9);gl_FragColor=vec4(sain(g),clamp(k/(dot(a,LU)+s*.004),0.,1.));}`);
  // la carte : la même chose, mais rangée par surface. Moyenne de toutes les lampes / lumière directe
  this.mM=M({tR:n(),tK:n(),tZ:n(),uSc:V(new T.Vector2(1,1))},'varying vec2 vU;uniform sampler2D tR,tK,tZ;uniform vec2 uSc;void main(){vec3 k=textureLod(tK,vU,0.).rgb*uSc.y,a=textureLod(tR,vU,0.).rgb*uSc.x+k,d=textureLod(tZ,vU,0.).rgb;const vec3 L=vec3(.3,.6,.1);float t=dot(d,L);if(!(t>1e-4)||!(dot(a,L)>=0.)){gl_FragColor=vec4(0.);return;}gl_FragColor=vec4(clamp((a+2e-4)/(d+2e-4),.02,3.),clamp(dot(k,L)/(dot(a,L)+.001),0.,1.));}');
  this.mL=M({...sc.jd.u,...u},scene+'void main(){vec4 p=uI*vec4(vU*2.-1.,pf(vU)*2.-1.,1.);gl_FragColor=vec4((uAvO*vec4(p.xyz/p.w,1.)).w);}');
  this.mY=M({...sc.jd.u,...u},scene+'void main(){gl_FragColor=porter(vU-uJ);}');
  // l'image en mouvement, reconstruite en pleine définition : chaque vue est décalée de moins d'un pixel, et complète ce que les précédentes savent déjà.
  // Le passé (tW, au départ la photo elle-même) est relu là où se trouvait ce point, puis ramené parmi les couleurs voisines s'il ne correspond plus à rien
  // le passé de chaque point : à quelle distance il était, et depuis combien d'images on le voit. Ce que le goban cachait à l'image d'avant est neuf :
  // il ne doit rien hériter, ni garder longtemps sa première vue, encore grossière
  this.mP=M({tD:n(),tU:n(),uRe:V(new T.Matrix4),uNF:u.uNF,uRz:V(1)},`varying vec2 vU;uniform sampler2D tD,tU;uniform mat4 uRe;uniform vec2 uNF;uniform float uRz;
void main(){float z=textureLod(tD,vU,0.).r,w=uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x)),k=uRz;if(k<.5){k=1.;vec4 p=uRe*vec4(vU*2.-1.,z*2.-1.,1.);vec2 u=p.xy/p.w*.5+.5,h=1./vec2(textureSize(tU,0));
 if(p.w>0.&&u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec2 e=textureLod(tU,u,0.).rg;vec4 f=vec4(textureLod(tU,u+h,0.).r,textureLod(tU,u-h,0.).r,textureLod(tU,u+vec2(h.x,-h.y),0.).r,textureLod(tU,u+vec2(-h.x,h.y),0.).r);float l=p.w*w*.965,m=max(e.r,max(max(f.x,f.y),max(f.z,f.w))),n=min(e.r,min(min(f.x,f.y),min(f.z,f.w)));
 // au ras d'un objet, un point découvert n'hérite pas de l'âge du bois d'à côté
 k=m<l?1.:min(e.g+1.,n<l&&length((u-vU)/h)>.4?2.:12.);}}
 gl_FragColor=vec4(w,k,0.,1.);}`);
  this.mT=M({tU:n(),tV:n(),tY:n(),tD:n(),tW:n(),uRe:V(new T.Matrix4),uJ:u.uJ,uAl:V(1),uLu:V(0)},`varying vec2 vU;uniform sampler2D tV,tY,tD,tW,tU;uniform mat4 uRe;uniform vec2 uJ;uniform float uAl,uLu;
vec4 ton(vec4 c){c=max(c,vec4(0.));return vec4(c.rgb/(1.+max(c.r,max(c.g,c.b))),c.a);}
// clarté et teinte séparées : une bavure se reconnaît d'abord à sa teinte
vec4 yc(vec4 c){return vec4(c.r*.25+c.g*.5+c.b*.25,(c.r-c.b)*.5,(-c.r+2.*c.g-c.b)*.25,c.a);}vec4 cy(vec4 c){float t=c.x-c.z;return vec4(t+c.y,c.x+c.z,t-c.y,c.a);}
vec4 passe(vec2 u){vec2 s=vec2(textureSize(tW,0)),p=u*s,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(c-1.)/s,b=(c+w2/w)/s,d=(c+2.)/s;
 float k0=w.x*w0.y,k1=w0.x*w.y,k2=w.x*w.y,k3=w3.x*w.y,k4=w.x*w3.y;
 return(k0*textureLod(tW,vec2(b.x,a.y),0.)+k1*textureLod(tW,vec2(a.x,b.y),0.)+k2*textureLod(tW,b,0.)+k3*textureLod(tW,vec2(d.x,b.y),0.)+k4*textureLod(tW,vec2(b.x,d.y),0.))/(k0+k1+k2+k3+k4);}
void main(){vec2 s=vec2(textureSize(tV,0)),q=(vU+uJ)*s;ivec2 c=ivec2(floor(q)),M=ivec2(s)-1;vec4 C=vec4(0.),m=C,m2=C;float W=0.,z=1.,g=0.;
 for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 e=c+ivec2(i,j),p=clamp(e,ivec2(0),M);vec4 a=texelFetch(tV,p,0);if(uLu>.5)a.rgb*=texelFetch(tY,p,0).rgb;a=yc(ton(a));
  vec2 d=vec2(e)+.5-q;float w=exp(-3.*dot(d,d));C+=w*a;W+=w;g=max(g,w);m+=a;m2+=a*a;z=min(z,texelFetch(tD,p,0).r);}
 C/=W;m/=9.;float ne=textureLod(tU,vU,0.).g;bool pl=float(textureSize(tV,0).x)>.78*float(textureSize(tW,0).x);if(!pl)C=mix(C,m,.5*smoothstep(5.,1.,ne));vec4 o=C;vec4 p=uRe*vec4(vU*2.-1.,z*2.-1.,1.);vec2 u=p.xy/p.w*.5+.5;
 if(uAl<.99&&p.w>0.&&u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec4 H=yc(ton(passe(u))),v=H-m,e=sqrt(max(vec4(0.),m2/9.-m*m))*(1.2+.45*vec2(textureSize(tW,0)).x/s.x)+.004,r=abs(v)/e;float k=max(max(r.x,r.y),max(r.z,r.w));if(k>1.)H=m+v/k;
  vec2 x=(u-vU)*vec2(textureSize(tW,0));o=mix(H,C,ne<1.5?1.:pl&&ne<11.5?.85:clamp(max(uAl,1./ne)*mix(ne<6.?.8:.35,1.,g)+min(.25,length(x)*.005),0.,1.));}
 o=max(cy(o),vec4(0.));float l=max(o.r,max(o.g,o.b));o.rgb/=max(.02,1.-l);if(!(l>=0.))o=vec4(0.,0.,0.,1.);gl_FragColor=o;}`);
  this.mF=M({...sc.jd.u,...u,uDp:V(0),tO:n(),uOv:V(0),tI:n(),tN:V(Photo.grain()),uPR:V(1),uFin:V(0)},scene+`uniform float uFin;uniform sampler2D tH;uniform sampler2D tO,tI,tN;uniform float uOv,uPR;uniform float uEx,uKid,uDp;uniform vec2 uLk;
vec3 agx(vec3 c){c=mat3(.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956)*c;c=mat3(.856627153,.137318973,.111898213,.095121241,.761241991,.076799419,.048251606,.101439036,.811302368)*c;
 c=clamp((log2(max(c,vec3(1e-10)))+12.47393)/16.5,0.,1.);vec3 a=c*c,b=a*a;c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;
 c=pow(max(c,vec3(0.)),vec3(uLk.x));float l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*uLk.y;
 c=mat3(1.127100582,-.141329763,-.141329763,-.110606643,1.157823702,-.110606643,-.016493939,-.016493939,1.251936407)*c;c=pow(max(c,vec3(0.)),vec3(2.2));return clamp(mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187)*c,0.,1.);}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// l'objectif : aucun verre ne rend un bord au pixel près. Le piqué est très bon au centre, plus mou vers les coins,
// où le rouge et le bleu ne tombent plus tout à fait au même endroit
vec3 verre(vec2 v){vec2 d=v-.5;float q=dot(d,d);vec2 r=uPx*uPR*(.42+1.1*q),k=d*q*.0014;vec3 m=textureLod(tI,v,0.).rgb,c;r=mix(r,uPx*1.15,uFin);c=m*.30+.175*(textureLod(tI,v+r*vec2(.95,.38),0.).rgb+textureLod(tI,v+r*vec2(-.38,.95),0.).rgb+textureLod(tI,v+r*vec2(-.95,-.38),0.).rgb+textureLod(tI,v+r*vec2(.38,-.95),0.).rgb);
 // Cette mollesse se compte en pixels : sur un grand goban, où une ligne n'en fait que deux, elle mangerait le dessin.
 // On la remplace alors par un léger mordant, borné pour qu'aucun liseré clair n'apparaisse
 if(uFin>.01){vec3 h=clamp(m+(m-c)*.6,m*.72,m*1.12+.004);c=mix(c,h,uFin);}
 if(q>.05){c.r+=textureLod(tI,v+k,0.).r-m.r;c.b+=textureLod(tI,v-k,0.).b-m.b;}return max(c,vec3(0.));}
void main(){vec3 c=verre(vU);vec3 h=textureLod(tH,vU,1.).rgb*.34+textureLod(tH,vU,2.5).rgb*.33+textureLod(tH,vU,4.).rgb*.33;
 // l'objectif : un voile infime autour des lumières, et des coins un peu plus sombres
 c=mix(c,h,.026)+max(vec3(0.),h-1.)*vec3(.17,.11,.07);
 // l'air de la pièce : plus un point est loin, plus la clarté alentour se dépose devant lui
 {vec3 H=.5*(textureLod(tH,vU+vec2(.05,.04),4.6).rgb+textureLod(tH,vU-vec2(.05,.04),4.6).rgb);float z=pf(vU);c=mix(c,H*vec3(1.03,1.,.96),.072*(1.-exp(-max(0.,loin(z)-22.)/60.)));}
 vec2 d=(vU-.5)*vec2(1.,.92);c*=mix(1.,1./pow(1.+dot(d,d)*.62,2.),.62);
 c=agx(c*uEx);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
 // les repères et la pierre en attente, posés sur l'image développée
 if(uOv>.5){vec4 o=textureLod(tO,vU,0.);if(o.a>.003){vec3 k=min(vec3(1.),o.rgb/o.a);k=mix(k*12.92,1.055*pow(max(k,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,k));c=mix(c,k,min(1.,o.a));}}
 // grain du capteur, plus présent dans les ombres moyennes ; il évite aussi les paliers dans les dégradés
 // Il a une taille, comme sur un film : des amas irréguliers, pas un point par pixel
 vec4 gr=textureLod(tN,gl_FragCoord.xy/(256.*max(1.,uPR*.62)),0.)-.5;float l=dot(c,vec3(.3,.6,.1)),r=gr.a*2.;vec3 rc=gr.rgb;
 c=c*.985+vec3(.0085,.0075,.006);c+=(r*.8+rc*.45)*(.008+.040*sqrt(l)*(1.-l)*(1.-.35*l))*(1.-.45*uKid);
 gl_FragColor=vec4(c,1.);gl_FragDepth=uDp>.5?textureLod(tD,vU,0.).r:1.;}`,{depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth});
  this.mA=M({tS:n(),uK:V(1),uGr:V(0)},'varying vec2 vU;uniform sampler2D tS;uniform float uK,uGr;void main(){vec4 c=clamp(texelFetch(tS,ivec2(gl_FragCoord.xy),0),vec4(0.),vec4(60.));if(!(c.r+c.g+c.b>=0.))c=vec4(0.,0.,0.,1.);float r=fract(sin(dot(gl_FragCoord.xy+uGr,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=c*(1.+r*.004)*uK;}',{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,transparent:true});
  this.mE=M({tS:n()},'varying vec2 vU;uniform sampler2D tS;void main(){vec4 c=textureLod(tS,vU,0.);if(!(c.r+c.g+c.b+c.a>=0.&&c.r+c.g+c.b<1e4))c=vec4(0.);gl_FragColor=c;}',{blending:T.CustomBlending,blendSrc:T.ConstantAlphaFactor,blendDst:T.OneMinusConstantAlphaFactor,blendSrcAlpha:T.ConstantAlphaFactor,blendDstAlpha:T.OneMinusConstantAlphaFactor,transparent:true});
  this.mC=M({tS:n(),tT:n(),uK:V(0)},'varying vec2 vU;uniform sampler2D tS,tT;uniform float uK;void main(){vec4 c=textureLod(tS,vU,0.);if(uK>.5)c.rgb=max(vec3(0.),c.rgb-textureLod(tT,vU,0.).rgb);gl_FragColor=c;}');
  // uMx : pour les repères, posés à fleur du bois. L'image de travail est plus petite que l'écran : on garde le plus lointain des points voisins,
  // sinon le bois recouvre le repère une ligne sur deux
  this.mD=M({tD:u.tD,uMx:V(0)},'varying vec2 vU;uniform sampler2D tD;uniform float uMx;void main(){gl_FragColor=vec4(0.);float z=textureLod(tD,vU,0.).r;if(uMx>.5){vec2 h=1./vec2(textureSize(tD,0));for(int i=0;i<9;i++)z=max(z,textureLod(tD,vU+h*(vec2(float(i%3),float(i/3))-1.),0.).r);z=min(1.,z+(1.-z)*.003);}gl_FragDepth=z;}',{depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth,colorWrite:false});
  this.mD2=this.mD.clone();this.mD2.uniforms=this.mD.uniforms;this.mD2.depthFunc=T.LessDepth;this.mD2.colorWrite=true;
  this.mK=M({tC:n(),tZ:n()},'uniform sampler2D tC,tZ;void main(){ivec2 p=ivec2(gl_FragCoord.xy);float z=texelFetch(tZ,p,0).r;gl_FragColor=z>=1.?vec4(0.):texelFetch(tC,p,0);gl_FragDepth=z;}',{depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth})}
 cible(w,h,o={}){const T=THREE,t=new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:o.t||T.HalfFloatType,format:T.RGBAFormat,samples:o.s||0,depthBuffer:!!(o.p||o.d),minFilter:o.m?T.LinearMipmapLinearFilter:o.t===T.FloatType?T.NearestFilter:T.LinearFilter,magFilter:o.t===T.FloatType?T.NearestFilter:T.LinearFilter,generateMipmaps:!!o.m});
  if(o.p){t.depthTexture=new T.DepthTexture(t.width,t.height,T.UnsignedIntType);t.depthTexture.minFilter=t.depthTexture.magFilter=T.NearestFilter}return t}
 // V, Z, Y, J : l'image de travail, à la définition que l'appareil tient sans peine (ech pour la pièce, ej pour le décor).
 // Une photo, elle, part toujours d'une image de pleine définition : ses contours en dépendent.
 // Tout le reste est à la taille de l'écran, et n'en change pas quand la définition s'adapte en plein mouvement
 taille(){const r=this.sc.r,s=r.getDrawingBufferSize(new THREE.Vector2),fin=r.getPixelRatio()>=1.5,pose=!this.sc.an.length&&performance.now()-this.tb>Photo.REPRISE,e=(pose?1:this.ech)*(fin?.8:1),k=s.x+'x'+s.y+'x'+this.epo;this.dj=fin?.8:1;
  if(k!==this.k){const net=this.W!==s.x||this.H!==s.y;if(this.et&&this.F&&this.V){this.apprendre();this.et=3;this.tb=performance.now()}else{this.et=0;this.tb=performance.now()}r.shadowMap.needsUpdate=true;this.k=k;this.W=s.x;this.H=s.y;this.jeter();this.net=net;this.h=this.cible(s.x/6,s.y/6,{m:1});this.I=this.cible(s.x,s.y)}
  else if(e===this.ef||this.et===1||this.et===2||this.et===3&&!this.appris)return;
  this.ef=e;for(const k of['V','Z','Y'])this.oter(k);const w=s.x*e,h=s.y*e;this.V=this.cible(w,h,{s:w*h>1.7e6?2:4,p:1})}
 oter(k){const t=this[k];if(t){if(t.depthTexture)t.depthTexture.dispose();t.dispose();this[k]=null}}
 jeter(){this.oublier();for(const k of['O','V','h','I','Z','Y','P','Q','T','F','R','K','J','Je','Ib'])this.oter(k)}
 // la lumière apprise sort de la photo en cours avant qu'on ne la quitte
 apprendre(){if(this.et===3&&this.appris)return;if(this.et===2||this.et===3&&this.touche){this.et=2;this.figer();this.et=3;this.y=0;this.su=0}this.unis();this.u.uM.value.z=0;if(!this.su)this.passe(this.mG,this.G);
  // et la photo devient la première image du mouvement
  this.film();this.passer(1);const q=this.mB.uniforms.uQ;q.value=2;this.passe(this.mB,this.T);[this.A,this.T]=[this.T,this.A];(this.vpA||(this.vpA=new THREE.Matrix4)).copy(this.u.uAvO.value);this.nT=12;this.appris=1;this.touche=0}
 cacher(v){const c=this.sc.cv.style;if(v){this.cache=1;c.transition='none';c.opacity=0}else if(this.cache){this.cache=0;c.transition=this.sc.calm.matches?'none':'opacity .22s';c.opacity=1}}
 pellicules(){const v=this.V;if(!this.Z)this.Z=this.cible(v.width,v.height);if(this.F)return;const w=this.W,h=this.H,a=w*this.epo,b=h*this.epo;for(const k of['P','Q'])this[k]=this.cible(w,h);this.film();this.F=this.cible(a,b,{d:1});for(const k of['R','K'])this[k]=this.cible(a,b,{t:this.tAcc})}
 film(){const t=this.T;if(!t||t.width!==this.W||t.height!==this.H){this.oter('T');this.T=this.cible(this.W,this.H)}}
 // l'œil tremble de moins d'un pixel : d'une vue à l'autre, il ne voit jamais tout à fait les mêmes points
 trembler(){const c=this.sc.cam,k=this.cam||(this.cam=new THREE.PerspectiveCamera),h=Photo.halton,i=this.nJ=((this.nJ||0)+1)%16,x=(h(i,2)-.5)/this.V.width,y=(h(i,3)-.5)/this.V.height,e=k.copy(c,false).projectionMatrix.elements;
  e[8]-=2*x;e[9]-=2*y;k.projectionMatrixInverse.copy(k.projectionMatrix).invert();k.matrixWorld.copy(c.matrixWorld);k.matrixWorldInverse.copy(c.matrixWorldInverse);this.u.uJ.value.set(x,y);return k}
 // la vue qui vient d'être dessinée rejoint celles d'avant
 temporel(){const v=this.V,u=this.u,c=this.sc.cam,m=this.mT.uniforms,vp=new THREE.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),lu=this.et===3;this.film();this.unis();
  if(lu){if(!this.Y)this.Y=this.cible(v.width,v.height);this.passe(this.mY,this.Y)}const W=this.A&&this.nT?this.A:null;
  m.tV.value=v.texture;m.tD.value=v.depthTexture;m.tY.value=lu?this.Y.texture:null;m.tW.value=W?W.texture:null;m.uLu.value=lu?1:0;m.uAl.value=W?Math.max(.09,1/(this.nT+1)):1;
  if(W)m.uRe.value.multiplyMatrices(this.vpA,m.uRe.value.multiplyMatrices(c.matrixWorld,c.projectionMatrixInverse));
  if(W)this.mP.uniforms.uRe.value.copy(m.uRe.value);this.passer(W?0:1,W?0:1);m.tU.value=this.U.texture;
  this.passe(this.mT,this.T);[this.A,this.T]=[this.T,this.A];this.vpA=vp;this.nT=(this.nT||0)+1}
 // k : 1 = tout repart de cette image ; neuf : on la voit pour la première fois
 passer(k,neuf){const v=this.V,m=this.mP.uniforms;if(!v)return;if(!this.U)k=k||1;if(!this.U2||this.U2.width!==v.width||this.U2.height!==v.height){this.oter('U2');this.U2=this.cible(v.width,v.height)}
  this.u.uNF.value.set(this.sc.cam.near,this.sc.cam.far);m.tD.value=v.depthTexture;m.tU.value=this.U?this.U.texture:null;m.uRz.value=k?(neuf?1:12):0;this.passe(this.mP,this.U2);[this.U,this.U2]=[this.U2,this.U]}
 passe(m,t){const r=this.sc.r;this.q.material=m;r.setRenderTarget(t);const a=r.autoClear;r.autoClear=false;r.render(this.fs,this.fc);r.autoClear=a}
 effacer(t){const r=this.sc.r;r.setRenderTarget(t);r.setClearColor(0,0);r.clear(true,true,false)}
 /* ce qui se dessine. quoi : 0 toute la scène, 1 la pièce seule (sans décor), 2 le décor seul */
 rendre(t,quoi,cam=this.sc.cam,fige){const sc=this.sc,r=sc.r,s=sc.s,j=sc.jd,G=j.G.visible,D=j.D.visible,bg=s.background,ac=r.autoClear;r.setRenderTarget(t);r.setClearColor(0,0);j.u.uMip.value=t===this.V?Math.log2(this.ef)-.35:t===this.F?-.7:0;
  if(quoi){s.background=null;if(quoi===1)j.G.visible=false;else{sc.tb.visible=false;if(sc.fl)sc.fl.visible=false}}const fx=fige?sc.jd.pay.fixes:[];if(quoi===2){r.clear();if(fige){this.reposer(t);for(const o of fx)o.layers.disable(0)}this.passe(fige?this.mD2:this.mD,t);r.autoClear=false}
  r.render(s,cam);for(const o of fx)o.layers.enable(0);if(this.fin){for(const[m,g]of this.fin)m.geometry=g;this.fin=0}r.autoClear=ac;s.background=bg;j.G.visible=G;sc.tb.visible=true;if(sc.fl)sc.fl.visible=true}
 /* Au repos, le sol, les roches, les troncs, la palissade et le ciel ne bougent pas : inutile de les recalculer trente fois par seconde.
    On les garde sur quelques calques, décalés chacun d'une fraction de point, que l'on repose à chaque image, un par échantillon : les bords restent aussi fins.
    Les feuilles, l'eau, la brume et les bêtes, elles, sont redessinées par-dessus. Un calque se rafraîchit de temps en temps, car l'ombre des bambous passe sur la mousse */
 fixes(){const p=this.sc.jd.pay;if(!p.fixes){p.fixes=[];p.D.traverse(o=>{const m=o.material;if(o.isMesh&&!Array.isArray(m)&&!m.transparent&&!m.userData.vent){o.layers.enable(6);p.fixes.push(o);o.userData.mw=o.matrixWorld.clone()}});for(const l of[this.sc.key,this.sc.hem,this.sc.fil])l.layers.enable(6)}
  // ce qui se révèle mobile quitte les calques
  let b=0;for(const o of p.fixes)if(!o.userData.mw.equals(o.matrixWorld)){o.layers.disable(6);b=1}if(b){p.fixes=p.fixes.filter(o=>o.layers.isEnabled(6));this.nS=0}return p.fixes}
 calque(i){const T=THREE,sc=this.sc,r=sc.r,s=sc.s,J=this.J,c=this.cS||(this.cS=new T.PerspectiveCamera),S=this.S[i]||(this.S[i]=this.cible(J.width,J.height,{p:1})),bg=s.background,ac=r.autoClear,ns=r.shadowMap.needsUpdate,[x,y]=(this.S.nb>2?[[-.125,-.375],[.375,-.125],[-.375,.125],[.125,.375]]:[[-.25,-.25],[.25,.25]])[i];
  c.matrixAutoUpdate=c.matrixWorldAutoUpdate=false;c.matrixWorld.copy(sc.cam.matrixWorld);c.matrixWorldInverse.copy(sc.cam.matrixWorldInverse);c.projectionMatrix.copy(sc.cam.projectionMatrix);c.projectionMatrix.elements[8]+=2*x/J.width;c.projectionMatrix.elements[9]+=2*y/J.height;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();c.layers.set(6);
  sc.jd.u.uMip.value=0;s.background=null;r.shadowMap.needsUpdate=false;r.setRenderTarget(S);r.setClearColor(0,0);r.autoClear=true;r.render(s,c);r.autoClear=ac;r.shadowMap.needsUpdate=ns;s.background=bg}
 reposer(t){const g=this.sc.r.getContext(),u=this.mK.uniforms,n=this.S.nb;for(let i=0;i<n;i++){u.tC.value=this.S[i].texture;u.tZ.value=this.S[i].depthTexture;if(i){g.enable(g.SAMPLE_COVERAGE);g.sampleCoverage(1-i/n,false)}this.passe(this.mK,t)}g.disable(g.SAMPLE_COVERAGE);g.sampleCoverage(1,false)}
 oublier(){for(const t of this.S||[])if(t){t.depthTexture.dispose();t.dispose()}this.S=null;this.nS=0}
 jardin(){const sc=this.sc,j=sc.jd,J=this.J,k=[this.vu,J.width,J.height,j.lu].join();if(this.cleS!==k||this.payS!==j.pay){this.cleS=k;this.payS=j.pay;this.nS=0}if(this.et!==1||this.vuJ!==this.vu||!j.D.visible||!j.G.visible||!j.pay.pret)return this.rendre(J,2);
  const nb=J.width*J.height>7e5?2:4;if(!this.S||this.S.nb!==nb||this.S[0]&&(this.S[0].width!==J.width||this.S[0].height!==J.height)){this.oublier();this.S=[];this.S.nb=nb}if(!this.fixes().length)return this.rendre(J,2);
  // l'image où l'on dessine un calque se contente du décor de la précédente : jamais deux efforts à la fois
  if(this.nS<nb){this.calque(this.nS++);return 0}if((this.tS=(this.tS||0)+1)%20===0){this.calque(this.tS/20%nb);return 0}this.rendre(J,2,sc.cam,1)}
 // la lumière d'une passe. m : 0 image directe, 1 lampe seule, 2 lumière ambiante, 3 lampe d'appoint
 lampe(m,i=0,fige=0){const sc=this.sc,L=sc.key,e=sc.jd.he.e,u=sc.jd.u,p=u.uPo.value,S=L.shadow;if(!e)return;const lk=this.look;if(S.co){S.camera=S.co;S.co=null}u.uLs.value.w=0;u.uLn.value=0;sc.fil.intensity=m?0:e.fi*lk.f;u.uBa.value=m===1?0:1;u.uOm.value=m||fige?0:1;
  if(!m){p.set(0,lk.a,0,1);L.position.set(...e.di);L.color.copy(e.cl);L.intensity=e.ki*lk.k;S.radius=3.2;S.normalBias=.028;return}
  const V=THREE.Vector3,[h1,h2]=Photo.tirage(i,2+m);let d,k;
  if(m===1){p.set(1,0,0,0);L.color.copy(e.cl);L.intensity=e.ki*lk.k;if(fige){L.position.set(...e.di);return}
   // la fenêtre : un cœur assez franc, et un large halo de papier autour
   const c=Photo.tirage(i,6)[0],ray=(c<.62?.055-.03*(sc.jd.he.te==null?.5:sc.jd.he.te)+.05*e.la:.20+.05*e.la);d=this.cone(new V(...e.di),h1,h2,ray)}
  else if(m===2){p.set(1,1.5*lk.a,1,1.5);L.intensity=0;const y=Math.max(.13,h1),a=h2*6.28319,q=Math.sqrt(1-y*y);d=new V(q*Math.cos(a),y,q*Math.sin(a))}
  else{p.set(1,0,0,0);const n=u.uLa.value>.01?i%3:0,nb=u.uLa.value>.01?9:3;
   // le soir, cette passe revient tour à tour aux cloisons derrière le joueur et à chacune des deux lanternes : un point au hasard de leur papier,
   // à sa vraie place, d'où partent la lumière et les ombres
   if(n){const[x,y,z,f,a,b]=Heure.lan[n-1],g=Photo.tirage(i,9),C=this.cl||(this.cl=new THREE.PerspectiveCamera),P=new V(x+(h1*2-1)*a,y+(h2*2-1)*b,z+(g[0]*2-1)*a),D=P.length(),R=S.camera.right||S.co.right;
    L.color.setRGB(...Heure.lanC);L.intensity=u.uLa.value*nb*f/(D*D);u.uLs.value.set(P.x,P.y,P.z,D*D);u.uLn.value=n;C.fov=2*Math.atan(R*1.05/D)*57.296;C.aspect=1;C.near=Math.max(4,D-R*1.5);C.far=D+180;C.updateProjectionMatrix();if(S.camera!==C){S.co=S.camera;S.camera=C}
    L.position.copy(P);S.radius=1;S.normalBias=.035;return}
   L.color.copy(e.fc);L.intensity=e.fi*nb*lk.f;d=this.cone(new V(9,8,22),h1,h2,.26+.3*e.la)}
  L.position.copy(d.normalize().multiplyScalar(27));S.radius=1;S.normalBias=.035}
 cone(d,a,b,r){d.normalize();const V=THREE.Vector3,x=new V(0,1,0).cross(d).normalize(),y=new V().crossVectors(d,x),k=Math.sqrt(a)*r,t=b*6.28319;return d.addScaledVector(x,Math.cos(t)*k).addScaledVector(y,Math.sin(t)*k)}
 // les tirages d'une pose : suite de Sobol mélangée à la manière d'Owen, une par usage (g). À nombre égal de passes,
 // les pénombres sont un quart plus justes qu'avec une suite de Halton
 static melange(x,g){const m=Math.imul,r=x=>{x=x>>>1&0x55555555|(x&0x55555555)<<1;x=x>>>2&0x33333333|(x&0x33333333)<<2;x=x>>>4&0x0f0f0f0f|(x&0x0f0f0f0f)<<4;x=x>>>8&0x00ff00ff|(x&0x00ff00ff)<<8;return(x>>>16|x<<16)>>>0};x=r(x)+g>>>0;x=(x^m(x,0x6c50b47c))>>>0;x=(x^m(x,0xb82f1e52))>>>0;x=(x^m(x,0xc7afe638))>>>0;x=(x^m(x,0x8d22f6e6))>>>0;return r(x)}
 static tirage(i,g){const m=Photo.melange,j=m(i,g*7919+11);let a=0,b=0,v=0x80000000;for(let k=0,q=j;k<32;k++,q>>>=1){if(q&1){a=(a|1<<31-k)>>>0;b=(b^v)>>>0}v=(v^v>>>1)>>>0}return[m(a,g*31+5)/2**32,m(b,g*101+77)/2**32]}
 static halton(i,b){let f=1,r=0;i++;while(i>0){f/=b;r+=f*(i%b);i=i/b|0}return r}
 // de 0 à 1 : à quel point les cases sont petites à l'écran, quand on regarde le goban d'en haut
 finesse(){const sc=this.sc;if(!sc.BW||sc.vk==='estampe'||sc.vk==='jardin'||sc.vk==='seance')return 0;const s=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};return s(sc.el,.2,.5)*(1-s(this.H/2/Math.tan(sc.cam.fov*.0087266)/Math.max(1,sc.dist||48),46,84))}
 // L'ouverture. Au ras du goban, on photographie un objet : le fond se noie. Vu d'en haut, on lit une position : on ferme l'objectif
 // jusqu'à ce que le plateau entier soit net, d'un coin à l'autre, si grand soit-il
 ouverture(F,av,fov){const sc=this.sc,o=.0052*F*(F>45?.8:1),t=Math.min(1,Math.max(0,(sc.el-.24)/.28)),g=t*t*(3-2*t);if(!sc.BW||g<=0)return o;
  const D=Math.abs(av.x)*sc.BW/2+Math.abs(av.z)*sc.BH/2,px=this.H*.0005,f=this.H/2/Math.tan(fov*.0087266),l=px*F/f*Math.max(.2,F-D)/Math.max(.1,D);return o+(Math.min(o,l)-o)*g}
 // l'œil d'une passe : moins d'un pixel de côté, et quelque part dans l'ouverture de l'objectif
 oeil(i,m){const sc=this.sc,c=sc.cam,k=this.cam||(this.cam=new THREE.PerspectiveCamera),[a0,t0]=Photo.tirage(i,6+m),[x0,y0]=Photo.tirage(i,12+m),f=a=>{const t=a*2-1;return t<0?Math.sqrt(1+t)-1:1-Math.sqrt(1-t)};k.copy(c,false);k.view=null;k.projectionMatrix.copy(c.projectionMatrix);
  const V=THREE.Vector3,av=new V(0,0,-1).applyQuaternion(c.quaternion),x=new V(1,0,0).applyQuaternion(c.quaternion),y=new V(0,1,0).applyQuaternion(c.quaternion),F=Math.max(8,new V(sc.px,sc.lev,sc.pz).sub(c.position).dot(av)),o=this.ouv=sc.vk==='estampe'?0:this.ouverture(F,av,k.fov)*(1-sc.ailleurs),a=Math.sqrt(a0)*o,l0=1.8-.35*this.finesse(),t=t0*6.28319,lx=Math.cos(t)*a,ly=Math.sin(t)*a;this.F0=F;
  k.position.copy(c.position).addScaledVector(x,lx).addScaledVector(y,ly);k.quaternion.copy(c.quaternion);k.updateMatrixWorld();const e=k.projectionMatrix.elements;e[8]-=lx*e[0]/F+f(x0)*l0/this.F.width;e[9]-=ly*e[5]/F+f(y0)*l0/this.F.height;k.projectionMatrixInverse.copy(k.projectionMatrix).invert();return k}
 // une autre scène : on repart de zéro, derrière l'image précédente
 direct(){if(this.air)this.air.k='';this.nM=0;this.part=0;this.perime=1;if(this.ok)this.u.uMa.value=0;this.et=0;this.nT=0;this.voile=this.permis?this.voile||1:0;this.sc.r.shadowMap.needsUpdate=true;this.tb=performance.now()}
 // la caméra seule a bougé : la lumière de la photo suit
 bouger(){const c=this.sc.cam,v=[...c.matrixWorld.elements,...c.projectionMatrix.elements].join();if(v===this.vu&&this.et)return;this.vu=v;if(!this.et){/* sans photo, les vues s'ajoutent quand même d'une image à l'autre : c'est ce qui lisse les bords */if(!this.permis&&this.nT){this.tb=performance.now();this.nd=0;return}return this.direct()}this.suivre(1)}
 suivre(oeil){if(!this.et)return this.direct();if(!oeil){this.nM=0;this.part=0;this.perime=1}if(this.et!==3){this.touche=this.et===2;this.et=3;this.appris=0;this.sc.r.shadowMap.needsUpdate=true}this.tb=performance.now()}
 /* Pendant qu'une pierre tombe, seul change le petit rectangle où elle passe, avec son ombre : on ne redessine que lui.
    Sur un téléphone, c'est ce qui fait que la pierre part sous le doigt, et non un instant après */
 zone(z){this.zn=z;this.znL=0;if(!this.u)return;const u=this.u.uZn.value;if(!z){u.set(-1,-1,2,2);return}const V=this.V,a=1/V.width,b=1/V.height;u.set(z[0]+a,z[1]+b,z[2]-a,z[3]-b)}
 // limite un dessin à la zone ; k : marge en points, pour ce que le raccord avec la photo retouche tout autour
 borner(t,k=0){const z=this.zn;if(!z)return 0;const w=t.width,h=t.height,x=Math.max(0,Math.floor(z[0]*w)-k),y=Math.max(0,Math.floor(z[1]*h)-k);t.scissorTest=true;t.scissor.set(x,y,Math.min(w,Math.ceil(z[2]*w)+k)-x,Math.min(h,Math.ceil(z[3]*h)+k)-y);return 1}
 // L : les pierres en mouvement ; rien : tout a pu changer
 zoner(L){const sc=this.sc,V=this.V;if(!L||!L.length||!V||!this.permis||this.et!==1&&!(this.et===2&&this.zn)||sc.ailleurs){this.zone(null);return}
  const c=sc.cam,p=new THREE.Vector3,d=sc.jd.u.uDi.value,l=Math.hypot(d.x,d.y),B=sc.BW/2,H=sc.BH/2,n=sc.n,z=this.et===2?this.zn.slice():[1,1,0,0],bas=this.znL&&this.et===2;let ok=1;
  const pt=(x,y,w)=>{p.set(x,y,w).applyMatrix4(c.matrixWorldInverse);if(p.z>-c.near)ok=0;p.applyMatrix4(c.projectionMatrix);const a=p.x*.5+.5,b=p.y*.5+.5;z[0]=Math.min(z[0],a);z[1]=Math.min(z[1],b);z[2]=Math.max(z[2],a);z[3]=Math.max(z[3],b)},
   boite=(x,y,w,r,h)=>{for(let i=0;i<8;i++)pt(x+(i&1?r:-r),y+(i&2?h:0),w+(i&4?r:-r))};
  for(const q of L){const i=q.i<0?q.y*n+q.x:q.i,[X,Z]=sc.pos(i%n,i/n|0),h=q.out?3.2:1.7;boite(X,sc.lev,Z,1.15,h);
   // l'ombre court sur le bois, puis, si le soleil est bas, sur les flancs et la natte
   for(let k=1;k<6;k++){const e=h*k/5,x=X+d.x*e,w=Z+d.y*e,r=.8+.35*l;boite(x,sc.lev,w,r,0);if(Math.abs(x)+r>B||Math.abs(w)+r>H){const s=e+sc.lev+2.1;boite(X+d.x*s,-2.1,Z+d.y*s,r,0);boite(x,-2.1,w,r,sc.lev+2.1)}}}
  const a=4/V.width,b=4/V.height;z[0]=Math.max(0,z[0]-a);z[1]=Math.max(0,z[1]-b);z[2]=Math.min(1,z[2]+a);z[3]=Math.min(1,z[3]+b);
  if(!ok||z[2]<=z[0]||z[3]<=z[1]||(z[2]-z[0])*(z[3]-z[1])>.6){this.zone(null);return}this.zone(z);this.znL=bas?1:0}
 // seules des pierres ont changé : la photo reste, on y ajoute la différence
 // (la carte de lumière reste juste partout, sauf sur le dessus du goban)
 pierres(prises){if(prises&&this.zn)this.znL=1;/* la carte n'est à refaire que là où la pierre est tombée */this.part=this.u.uMa.value&&!this.perime?Math.max(prises?2:1,this.part||0):0;this.nM=this.tard=0;if(this.ok&&this.u.uMa.value)this.u.uMa.value=.7;this.su=0;this.et=this.et===3?3:this.et?2:0;this.tb=performance.now();this.vieux=1;this.nd=0}
 regler(v){v=!!v;if(v===this.on)return;this.on=v;if(v)this.lent=0;else this.liberer();this.essais=0;this.direct();this.sc.dirty()}
 get pose(){return this.et===1&&this.n<Photo.CYCLES*5}
 get prete(){return!this.permis||this.et===3||this.et===1&&this.n>=40&&this.y>.98}
 get avecAir(){return this.ok&&!this.lent&&!this.sansAir}
 get permis(){return this.ok&&this.on&&!this.lent}
 // fige l'état affiché comme point de départ, puis relance une pose
 commencer(){const sc=this.sc,r=sc.r;this.pellicules();this.u.uJ.value.set(0,0);
  if(this.et>1){const m=this.et===3&&this.u.uMa.value;this.figer();if(m){this.lampe(0,0,1);this.rendre(this.V,1);this.lampe(0);this.copie(this.V,this.Z)}this.cartographier()}
  else{r.shadowMap.needsUpdate=true;this.lampe(0,0,1);this.rendre(this.V,1);this.cartographier();this.copie(this.V,this.Z);this.lampe(1,0,1);this.rendre(this.V,1);this.copie(this.V,this.Q);const m=this.mC.uniforms;m.tS.value=this.Z.texture;m.tT.value=this.Q.texture;m.uK.value=1;this.passe(this.mC,this.P);m.tT.value=null;this.lampe(0)}
  r.shadowMap.needsUpdate=true;
  if(!this.G||this.G.width!==this.V.width||this.G.height!==this.V.height){for(const k of['G','L'])if(this[k])this[k].dispose();this.G=this.cible(this.V.width,this.V.height,{m:1});this.L=this.cible(this.V.width,this.V.height)}
  this.reperer();this.plein=this.su=0;/* la nouvelle photo est encore vide : tant qu'elle n'a rien, rien d'elle ne doit se voir, même si une pierre tombe à cet instant */this.y=0;
  this.effacer(this.R);this.effacer(this.K);this.et=1;this.raf=0;this.n=this.nR=this.nK=0;this.t0=performance.now();this.dec=this.hors()}
 figer(){this.unis();const m=this.mB,q=m.uniforms.uQ;q.value=0;this.passe(m,this.T);q.value=1;this.passe(m,this.F);this.copie(this.T,this.P);this.copie(this.F,this.Q);this.borner(this.Z);this.copie(this.V,this.Z);this.Z.scissorTest=false;this.zone(null)}
 // d'où cette photo est prise, et à quelle distance se trouve chaque point
 reperer(){const c=this.sc.cam,u=this.u;u.uAvO.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);u.tD.value=this.V.depthTexture;u.uI.value.multiplyMatrices(c.matrixWorld,c.projectionMatrixInverse);this.passe(this.mL,this.L)}
 copie(a,b){const m=this.mC.uniforms;m.tS.value=a.texture;m.uK.value=0;this.passe(this.mC,b)}
 // le jardin ou les murs sont-ils dans l'image ?
 hors(){const sc=this.sc,j=sc.jd,G=j.G;if(!G.visible)return false;const f=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(sc.cam.projectionMatrix,sc.cam.matrixWorldInverse));let v=false;G.traverseVisible(o=>{if(v||o===j.pet)return;if(o.isMesh)v=o.frustumCulled?f.intersectsObject(o):true;else if(o.isSprite)v=o.visible&&f.intersectsSprite(o)});return v||j.D.visible}
 /* la carte de lumière : le sol, le dessus et les quatre flancs du goban, chacun vu bien en face et rangé dans une seule image.
    Elle profite des lampes de la pose, ombres déjà calculées. Tourner autour du goban ne la périme pas */
 // part : 0 toute la carte ; 1 le dessus du goban seul, car une pierre posée ne change rien d'autre ; 2 et l'intérieur des couvercles, si l'on a capturé
 static REG=[[[0,0,1024,1024]],[[512,0,512,512]],[[512,0,512,512],[256,768,256,128]]];
 lever(t,part=0){const sc=this.sc,r=sc.r,s=sc.s,G=sc.jd.G,B=sc.BW/2,H=sc.BH/2,L=sc.lev,K=sc.Tk,F=Math.max(B,H)+15,c=this.co||(this.co=new THREE.OrthographicCamera),bg=s.background,g=G.visible,vus=[],cache=o=>{vus.push([o,o.visible]);o.visible=false};
  this.u.uMb.value.set(B,H,L,F);this.u.uMt.value=K;s.background=null;G.visible=false;r.setClearColor(0,0);const u=sc.jd.u.uMip,mp=u.value;u.value=0;t.scissorTest=true;
  const cadre=(x,y,w,h)=>t.scissor.set(x,y,w,h),tuile=(x,y,w,h,a,b,p,q,up)=>{t.viewport.set(x,y,w,h);cadre(x,y,w,h);c.left=-a;c.right=a;c.top=b;c.bottom=-b;c.near=.1;c.far=8;c.position.set(...p);c.up.set(...up);c.lookAt(...q);c.updateMatrixWorld();c.updateProjectionMatrix();r.setRenderTarget(t);r.render(s,c)};
  const tb=sc.tb,bd=sc.bd,E=sc.jd.u.uEb.value,C=sc.jd.u.uCv.value,cu=sc.jd.u.uCu,rien=()=>{for(const o of bd.children)o.visible=false};for(const o of tb.children)if(o!==bd)cache(o);for(const o of bd.children){cache(o)}
  if(!part)tuile(0,0,512,512,F,F,[0,2.1,0],[0,-1.9,0],[0,0,-1]);
  if(sc.fl)cache(sc.fl);const montre=(...L)=>{rien();for(const o of L)o.visible=true};montre(bd.children[0],bd.children[1]);
  tuile(512,0,512,512,B,H,[0,L+2,0],[0,L,0],[0,0,-1]);const y=L-K/2,[pi,b1,b2,l1,l2]=sc.cuits;if(!part){
  tuile(0,512,256,128,B,K/2,[0,y,H+2],[0,y,0],[0,1,0]);tuile(256,512,256,128,B,K/2,[0,y,-H-2],[0,y,0],[0,1,0]);
  tuile(512,512,256,128,H,K/2,[B+2,y,0],[0,y,0],[0,1,0]);tuile(768,512,256,128,H,K/2,[-B-2,y,0],[0,y,0],[0,1,0]);
  // les pieds, puis le ventre des bols et le dessous des couvercles : déroulés à leur place par le sommet lui-même
  const plein=(n,x,w,y,...L)=>{montre(...L);cu.value=n;for(const o of L){o.fr=o.frustumCulled;o.frustumCulled=false;for(const e of o.children)e.visible=false}t.viewport.set(0,0,1024,1024);cadre(x,y,w,128);r.setRenderTarget(t);r.render(s,c);cu.value=0;for(const o of L){o.frustumCulled=o.fr;for(const e of o.children)e.visible=true}};
  plein(1,0,512,640,pi);plein(2,512,256,640,b1,b2);plein(3,768,256,640,l1,l2);plein(4,512,256,768,b1,b2)}
  // et ce que l'on voit d'en haut : l'intérieur des bols, les prisonniers
  // (des pierres simplifiées y suffisent : la carte n'en garde que la lumière)
  if(part!==1)[[b1,E,1],[b2,E,-1],[l1,C,1],[l2,C,-1]].forEach(([o,q,k],i)=>{if(part&&i<2)return;montre(o);const pe=o.children.filter(e=>e.geometry===sc.sg);for(const e of pe)e.geometry=sc.sl;tuile(i*128,768,128,128,2.95,2.95,[q.x*k,3.5,q.y*k],[q.x*k,-1.9,q.y*k],[0,0,-1]);for(const e of pe)e.geometry=sc.sg});
  for(let i=vus.length;i--;)vus[i][0].visible=vus[i][1];s.background=bg;G.visible=g;u.value=mp;t.scissorTest=false}
 // 1 : sans ombre portée là où la carte de lumière la donnera ; 2 : et avec la clarté lue dans la carte
 nue(v){this.sc.jd.u.uNu.value=v}
 cartographier(m,seul){/* à l'accueil, on ne tourne pas autour du goban : inutile */if(this.sc.vk==='vitrine')return;if(m==null){// l'image directe, qui sert de référence. Les ombres directes viennent d'être dessinées
   if(this.nM)return;this.nB=0;if(!this.u.uMa.value||!this.cM)this.part=0;const pt=this.part||0;if(!pt)this.entiere=0;if(!this.cT){this.cT=this.cible(1024,1024,{d:1});this.cZ=this.cible(1024,1024,{d:1});for(const k of['cR','cK'])this[k]=this.cible(1024,1024)}
   this.lampe(0,0,1);this.nue(1);this.lever(this.cZ,pt);this.nue(0);this.lampe(0);this.regions([this.cR,this.cK],t=>this.effacer(t));return}
  if(!this.cT||!seul&&this.n!==this.nM+this.nB||this.nM>=Math.min(12,Photo.CYCLES)*5)return;this.lever(this.cT,this.part);const a=this.mA.uniforms;a.tS.value=this.cT.texture;this.regions([m===1?this.cK:this.cR],t=>this.passe(this.mA,t));const c=++this.nM/5;
  const bout=c===Math.min(12,Photo.CYCLES);if(!this.tard&&(c===3||c===6)||bout){const f=this.mM.uniforms;if(!this.cM)this.cM=this.cible(1024,1024);f.tR.value=this.cR.texture;f.tK.value=this.cK.texture;f.tZ.value=this.cZ.texture;f.uSc.value.set(1/(c*3),1/(c*2));this.regions([this.cM],t=>this.passe(this.mM,t));this.u.tM.value=this.cM.texture;this.u.uMa.value=1;if(!this.part)this.perime=0;if(bout){const p=this.part;this.part=this.tard=0;if(!p)this.entiere=1;
    // la première carte avait été interrompue par une pierre : la photo a encore des passes à donner, on la reprend en entier, sans rien montrer avant la fin
    else if(!this.entiere&&!seul&&this.n+1+c*5<=Photo.CYCLES*5){this.nM=0;this.cartographier();this.nB=this.n+1;this.tard=1}}}}
 // n'écrit que dans la partie de la carte en cours de réfection
 regions(L,f){const R=Photo.REG[this.part||0];for(const t of L){for(const r of R){t.scissorTest=!!this.part;t.scissor.set(...r);f(t)}t.scissorTest=false}}
 // une pierre arrive pendant que l'on tourne autour du goban : la carte, qui ne dépend pas de l'œil, se refait sans attendre l'arrêt,
 // une lampe par image. Un appareil déjà chargé attend, lui, que la vue se pose
 affiner(){const sc=this.sc,r=sc.r;if(this.sc.vk==='vitrine'||!this.u.uMa.value||this.niv>1||sc.an.length||this.nM>=Math.min(12,Photo.CYCLES)*5)return 0;if(!this.nM)this.cartographier();
  const n=this.nM,c=n%5,cy=n/5|0,m=c===4?3:c%2?1:2,io=sc.io.visible,om=sc.ombreSol,t=this.pt||(this.pt=this.cible(4,4,{d:1}));sc.io.visible=false;if(om)om.visible=false;
  this.lampe(m,m===3?cy:cy*2+(c>1?1:0));r.shadowMap.needsUpdate=true;this.rendre(t,1);this.cartographier(m,1);sc.io.visible=io;if(om)om.visible=true;this.lampe(0);return 1}
 // une passe de pose : lampe, ciel, lampe, ciel, appoint
 poser(){const sc=this.sc,r=sc.r,n=this.n,c=n%5,cy=n/5|0,m=c===4?3:c%2?1:2,i=m===3?cy:cy*2+(c>1?1:0),o=sc.io.visible,s=sc.ombreSol,u=sc.jd.u,T=u.uT.value;sc.io.visible=false;if(s)s.visible=false;
  this.lampe(m,i);r.shadowMap.needsUpdate=true;this.rendre(this.F,1,this.oeil(i,m));const a=this.mA.uniforms;a.tS.value=this.F.texture;a.uGr.value=n%97;this.passe(this.mA,m===1?this.K:this.R);m===1?this.nK++:this.nR++;this.cartographier(m);sc.io.visible=o;if(s)s.visible=true;this.lampe(0);this.n++}
 unis(){const u=this.u,sc=this.sc,c=sc.cam,t=x=>x?x.texture:null,k=Photo.CYCLES,cy=this.n/5;u.tV.value=t(this.et===0&&this.nT&&this.A?this.A:this.V);u.tW.value=t(this.A);u.tY.value=t(this.Y);u.tD.value=this.V.depthTexture;u.tZ.value=t(this.Z);u.tR.value=t(this.R);u.tK.value=t(this.K);u.tP.value=t(this.P);u.tQ.value=t(this.Q);u.tJ.value=t(this.Je);u.tH.value=t(this.h);u.tG.value=t(this.G);u.tL.value=t(this.L);if(this.J){u.tC.value=this.J.depthTexture;u.uTx.value.set(1/this.J.width,1/this.J.height)}u.uNF.value.set(c.near,c.far);u.uNr.value=this.et===3&&(this.niv>0||this.W*this.H>2.2e6)?12:24;
  u.uI.value.multiplyMatrices(c.matrixWorld,c.projectionMatrixInverse);/* la nouvelle photo ne se montre que déjà propre, et se fond sans marche : on ne doit jamais la voir se calculer */const s=Math.min(1,cy>=k?1:Math.max(0,(cy-4)/Math.max(1,Math.min(14,k-4))),(performance.now()-(this.t0||0))/800),y=this.et===1?Math.max(this.plein?Math.min(1,cy/5):0,s*s*(3-2*s)):this.y||0;this.y=y;
  // seules les séries complètes comptent : une série entamée fausserait l'équilibre des lumières
  u.uSc.value.set(1/Math.max(1,this.nR),1/Math.max(1,this.nK));u.uM.value.set(this.et?1:0,y,this.et>1?this.et-1:0,this.dec&&this.J?1:0);u.uPx.value.set(1/this.W,1/this.H);{const y=ST_R/(Math.tan(c.fov*.0087266)*2*Math.max(1,sc.dist||30));u.uRay.value.set(y/c.aspect,y)}u.uBg.value.copy(sc.s.background||new THREE.Color(0));
  const v=sc.vk,b=v==='estampe'?0:v==='jardin'||v==='seance'?.35*(1-sc.ailleurs):1;this.fl=this.et?Math.min(1,(this.fl||0)+.04):0;u.uFl.value=b*this.fl*Math.min(this.H*.012,14);u.uKid.value=sc.kid?1:0;const l=this.look;u.uLk.value.set(l.co,l.sa+(sc.kid?.14:0));u.uEx.value=l.ex*(1+.12*(sc.jd.he.e?sc.jd.he.e.la:0))}
 // tous les effets se préparent d'avance, pendant que l'on choisit sa partie : aucun à-coup au premier geste
 chauffer(){const r=this.sc.r;for(const m of[this.mI,this.mB,this.mG,this.mL,this.mY,this.mT,this.mP,this.mA,this.mC,this.mE,this.mD,this.mD2,this.mK,this.mM,this.mF]){r.setRenderTarget(m===this.mF?null:this.V);this.q.material=m;r.compile(this.fs,this.fc)}r.setRenderTarget(null)}
 /* la carte graphique dit elle-même combien de temps lui prend chaque image. Quand elle peine, la vue de travail rétrécit d'un cran ;
    dès qu'elle a de la marge, elle regrandit. La reconstruction temporelle rend le changement invisible.
    Sans chronomètre, on regarde l'intervalle entre deux images, et l'on remonte plus prudemment */
 static NIV=[1,.85,.72,.6,.5];
 image(){const g=this.sc.r.getContext(),x=this.xt,mv=this.et===3||!this.et&&!this.permis,t=performance.now();
  if(this.qr&&g.getQueryParameter(this.qr[0],g.QUERY_RESULT_AVAILABLE)){const ko=g.getParameter(x.GPU_DISJOINT_EXT),ms=g.getQueryParameter(this.qr[0],g.QUERY_RESULT)/1e6;g.deleteQuery(this.qr[0]);if(!ko&&ms>0)this.recu(this.qr[1],ms);this.qr=null}
  if(!x&&mv&&this.t1&&t-this.t1<130)this.recu(3,t-this.t1,1);this.t1=mv&&!this.raf?t:0;
  const e=mv?3:this.et===1&&this.fait?1:0;if(!x||this.qr||!e)return this.tirer();const q=g.createQuery();g.beginQuery(x.TIME_ELAPSED_EXT,q);try{this.tirer()}finally{g.endQuery(x.TIME_ELAPSED_EXT)}if(!this.raf&&(this.et===e||e===3&&!this.et))this.qr=[q,e];else g.deleteQuery(q)}
 recu(e,ms,dt){const L=e===3?this.tm:this.tr;L.push(ms);if(L.length<(dt?12:7))return;const m=L.sort((a,b)=>a-b)[L.length>>1],t=performance.now(),N=Photo.NIV,i=this.niv;L.length=0;
  if(e===1){this.sc.vif=m<(this.sc.vif?6:4)&&matchMedia('(pointer:fine)').matches;return}if(this.force)return;
  if(m>(dt?24:12)&&i<N.length-1){this.niv=Math.min(N.length-1,i+(m>(dt?45:24)?2:1));this.att2=Math.min(12e4,(this.att2||4e3)*2);this.tb2=t}
  else if(i&&(dt?m<18.5&&t-this.tb2>this.att2:m*(N[i-1]/N[i])**2<9))this.niv=i-1;
  if(this.niv!==i)this.ech=N[this.niv];
  // au plus bas et toujours trop lent : c'est l'écran lui-même, trop grand pour cette carte, que l'on allège
  else if(i===N.length-1&&m>(dt?30:15)&&(this.sc.pmax||3.4e6)>1.2e6){this.sc.pmax=(this.sc.pmax||Math.min(3.4e6,this.W*this.H))*.7;this.sc.resize(this.sc.w,this.sc.h);this.sc.dirty()}}
 // le grain, tiré une fois pour toutes : rouge, vert, bleu = couleur, en amas larges ; alpha = clarté, en amas fins et irréguliers
 static grain(){const S=256,D=new Uint8Array(S*S*4),b=(k,p)=>{const L=new Float32Array(p*p).map((_,i)=>hash(i,k)),o=new Float32Array(S*S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const X=x*p/S,Y=y*p/S,i=X|0,j=Y|0,f=X-i,g=Y-j,s=f*f*(3-2*f),t=g*g*(3-2*g),q=(a,c)=>L[(c%p)*p+a%p];o[y*S+x]=(q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t}return o},
  A=b(901,256),B=b(902,151),R=[b(903,171),b(904,163),b(905,179)];for(let i=0;i<S*S;i++){for(let k=0;k<3;k++)D[i*4+k]=R[k][i]*255;D[i*4+3]=Math.max(0,Math.min(255,127.5+255*((A[i]-.5)*.42+(B[i]-.5)*.62)))}
  const t=new THREE.DataTexture(D,S,S);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
 // une image à l'écran
 tirer(){const sc=this.sc,r=sc.r,t=performance.now(),an=sc.an.length>0;let neuf=0;this.taille();
  // la première photo d'un genre de vue prépare ses effets : on montre alors l'image directe sans attendre
  const j=sc.jd,vue=(j.G.visible?1:0)+(j.D.visible?2:0)+(sc.kid?4:0)+(sc.n>13?8:0),vus=this.vus||(this.vus=new Set);if(this.et===1&&this.n>=40)vus.add(vue);
  if(this.voile&&(an||!this.permis||!vus.has(vue))){this.voile=0;this.tb=Math.min(this.tb,t-Photo.REPRISE+30)}
  if(!this.et){if(!this.voile){this.lampe(0);if(this.permis){this.nT=0;this.u.uJ.value.set(0,0);this.rendre(this.V,0)}else{this.rendre(this.V,0,this.trembler());this.temporel();/* image directe au repos : une vingtaine de vues décalées la rendent aussi nette qu'une photo */const c=!an&&t-this.tb>Photo.REPRISE;if(!c){this.nd=0;this.plusTard(Photo.REPRISE-(t-this.tb)+20)}else if((this.nd=(this.nd||0)+1)<24)this.plusTard(0)}}if(this.permis&&!an){if(this.voile||t-this.tb>Photo.REPRISE)this.commencer();else this.plusTard(Photo.REPRISE-(t-this.tb)+20)}}
  else if(this.et===3){const fin=!an&&t-this.tb>Photo.REPRISE;/* l'affinage a laissé les ombres d'une autre lampe. On les refait ici, goban présent, et pas à la fin de l'affinage : le décor, dessiné juste après, les aurait calculées sans lui */if(this.raf)r.shadowMap.needsUpdate=true;this.apprendre();this.lampe(0,0,1);if(fin)this.u.uJ.value.set(0,0);/* les ombres de contact peintes, sous le bloc et sous les pierres, ne servent que tant que la carte n'existe pas */const om=sc.ombreSol,mp=this.u.uMa.value;this.nue(mp?2:0);const io=sc.io.visible;if(om)om.visible=!mp;sc.io.visible=io&&mp<.9;this.rendre(this.V,1,fin?sc.cam:this.trembler());if(om)om.visible=true;sc.io.visible=io;this.nue(0);this.lampe(0);this.temporel();this.raf=fin?0:this.affiner();if(this.raf)this.plusTard(0);this.dec=this.hors();this.tj=0;if(!an){if(fin)this.commencer();else this.plusTard(Photo.REPRISE-(t-this.tb)+20)}}
  else if(this.et===2){this.u.uJ.value.set(0,0);/* les prisonniers rejoignent le couvercle quand les pierres prises ont fini de s'envoler : on redessine alors tout */if(this.znL&&!an){this.zone(null);this.vieux=1}if(this.vieux){this.vieux=0;neuf=1;r.shadowMap.needsUpdate=true;this.lampe(0,0,1);this.borner(this.V);this.rendre(this.V,1);this.V.scissorTest=false;this.lampe(0);this.borner(this.L);this.reperer();this.L.scissorTest=false}if(!an){if(t-this.tb>Photo.PAUSE)this.commencer();else this.plusTard(Photo.PAUSE-(t-this.tb)+20)}}
  const N=Photo.CYCLES*5;let fini=true;
  if(this.et===1&&this.n<N){fini=false;/* un doigt sur l'écran : la photo se tait, la carte graphique est libre au moment où la pierre tombe */if(sc.doigt){this.tp=0;return this.plusTard(60)}this.rythme(t);if(!this.et)return sc.dirty();for(let k=0;k<this.pp;k++){this.poser();if(this.n%5===0&&k>=this.pp-5)break}if(this.n%5){sc.dirty();return}}
  if(this.voile){if(this.voile===1)this.voile=t;if(this.net)this.cacher(1);if(this.et===1&&this.n<40&&t-this.voile<Photo.VOILE)return sc.dirty();this.voile=0;this.plein=this.et===1&&this.n>=10?1:0;/* le fond est flou dès la première image, il ne le devient pas sous les yeux */if(this.et===1)this.fl=1}
  if((this.et===1||this.et===3)&&this.dec&&(t-(this.tj||0)>(sc.vif?12:30)||!this.J)){this.tj=t;const g=sc.vk==='jardin'||sc.vk==='seance'||sc.vk==='estampe'||sc.vk==='vitrine'?1:.5,k=Math.max(.42,this.ej*this.dj*g),w=this.W*k|0;if(!this.J||this.J.width!==w){if(this.J){this.J.depthTexture.dispose();this.J.dispose()}this.J=this.cible(w,this.H*k,{s:4,p:1});this.oter('Je');this.Je=this.cible(w,this.H*k,{m:1});this.vuJ=''}this.u.tD.value=this.V.depthTexture;if(this.jardin()!==0){
   // vue immobile : le décor se moyenne sur quelques images. Une feuille plus fine qu'un point de l'écran ne clignote plus, elle bouge
   const m=this.mE,fixe=this.et===1&&this.vuJ===this.vu;m.uniforms.tS.value=this.J.texture;m.blendAlpha=fixe?sc.vif?.15:.3:1;this.vuJ=this.et===3?'':this.vu;this.passe(m,this.Je)}}
  this.unis();
  /* l'image sans l'air ni ce qui y flotte se garde d'une fois sur l'autre : pendant une chute, on n'y retouche que la zone */
  const gd=this.et===1||this.et===2,cI=[this.vu,this.W,this.H].join(),part=this.et===2&&neuf&&this.zn&&this.Ib&&this.cI===cI;/* la lueur, très floue, attend la fin de la chute */if(!part)this.passe(this.mI,this.h);if(gd&&!this.Ib)this.Ib=this.cible(this.W,this.H);const I=gd?this.Ib:this.I;if(part)this.borner(I,14);this.passe(this.mI,I);I.scissorTest=false;
  this.cI=gd&&(this.et===2||fini&&this.y>=1&&this.fl>=1)?cI:'';
  if(!(this.avecAir&&(this.air||(this.air=new Air(this))).passe(part?null:this.h,this.I,gd?I:null))&&gd)this.copie(I,this.I);if(sc.jd.vol.la)sc.jd.vol.passe(this);if(sc.jd.flo&&sc.jd.flo.la)sc.jd.flo.passe(this);const o=sc.pou.o.visible,f=this.mF.uniforms;f.tI.value=this.I.texture;f.uPR.value=r.getPixelRatio();f.uFin.value=this.finesse();const ov=this.surcouche();if(ov)this.reperes();f.tO.value=ov?this.O.texture:null;f.uOv.value=ov?1:0;f.uDp.value=o?1:0;this.passe(this.mF,null);this.net=0;this.cacher(0);
  if(o)this.dessus(1,null);
  if(!fini||this.et===1&&this.y<1)sc.dirty();if(fini&&this.et===1&&!this.fait){this.fait=t;/* la photo est finie : on apprend sa lumière tout de suite, le premier geste n'aura pas à attendre */this.unis();this.passe(this.mG,this.G);this.su=1}if(!fini)this.fait=0}
 surcouche(){const s=this.sc;return s.mk.length>0||s.gh.visible||s.cx.visible}
 // les repères ne sont redessinés que s'ils changent, ou si l'on tourne autour du goban
 reperes(){const sc=this.sc,r=sc.r,c=sc.cam,k=sc.nr+'|'+this.V.width+'|'+this.W+'|'+this.H+'|'+c.matrixWorld.elements.join()+c.projectionMatrix.elements.join();if(k===this.kO&&this.O)return;this.kO=k;
  if(!this.O){this.O=this.cible(this.W,this.H,{s:4,d:1,t:THREE.UnsignedByteType});this.O.texture.colorSpace=THREE.SRGBColorSpace}
  this.effacer(this.O);this.u.tD.value=this.V.depthTexture;const mx=this.mD.uniforms.uMx;mx.value=1;this.passe(this.mD,this.O);mx.value=0;this.dessus(2,this.O)}
 dessus(n,t){const sc=this.sc,r=sc.r,c=sc.cam,b=sc.s.background,a=r.autoClear,m=c.layers.mask,ns=r.shadowMap.needsUpdate;sc.s.background=null;r.autoClear=false;c.layers.set(n);r.shadowMap.needsUpdate=false;r.setRenderTarget(t);r.render(sc.s,c);r.shadowMap.needsUpdate=ns;c.layers.mask=m;r.autoClear=a;sc.s.background=b}
 plusTard(ms){if(this.att)return;this.att=setTimeout(()=>{this.att=0;this.sc.dirty()},ms)}
 // un appareil lent reçoit une pose plus légère, un appareil très lent garde l'image directe
 rythme(t){if(this.n===0){this.tp=0;this.pas=[];this.pp=Math.min(2,this.pp||2)}else if(t-this.tp<1500){const e=t-this.tp;this.pas.push(e/(this.pp+1.5));/* développer l'image coûte à peu près une passe et demie *//* on monte par paliers tant que l'écran suit, et l'on redescend d'un coup au juste nombre dès qu'il peine */this.pp=e<21?Math.min(10,this.pp+1):e>34?Math.max(1,Math.min(this.pp-1,Math.floor(this.pp*30/e))):this.pp}this.tp=t;if(this.force)return;const p=this.pas;if(p.length===5){const m=[...p].sort((a,b)=>a-b)[2];/* la photo ne se retire que si tout est vraiment bloqué, et elle revient toujours */if(m>650&&this.epo<=.6){this.lent=1;this.direct();this.liberer();this.essais=Math.min(5,(this.essais||0)+1);setTimeout(()=>{this.lent=0;this.sc.dirty()},9e3*this.essais)}else if(m>110&&this.epo>.6){this.epo=this.epo>.8?.75:.55;this.k=''}}}
 liberer(){this.oublier();if(this.air){this.air.liberer();this.air.p=null}for(const k of['Z','Y','P','Q','T','A','U','U2','F','R','K','J','Je','G','L','cT','cZ','cR','cK','cM','Ib'])this.oter(k);this.zone(null);this.nT=this.nM=this.part=this.tard=0;this.perime=1;this.u.uMa.value=0}
}
