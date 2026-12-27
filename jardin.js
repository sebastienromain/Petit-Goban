/* La pièce et son jardin : tatamis ouverts sur une galerie de bois, bambous dans le vent, oiseaux, lumière qui passe.
   Tout ce qui bouge dehors se devine dedans : l'ombre des feuilles sur le goban, la baie dans le reflet des pierres.
   Aucune image ni recalcul d'ombre : une texture de feuillage, lue dans les matériaux, suffit. Unités : 1 = un intervalle du goban (22 mm). */
const PIECE={x:124.5,z:62.1,h:104,sol:-1.9};
const vb=(t,i)=>Math.sin(t*1.1+i*1.9)+.4*Math.sin(t*2.3+i);
// face à un soleil bas, le plateau verni miroite, mais jamais au point d'effacer ses lignes
const PLAFOND='reflectedLight.directSpecular/=1.+reflectedLight.directSpecular*9.;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect/=1.+clearcoatSpecularDirect*9.;\n#endif\n';
class Jardin{
 constructor(sc){const T=THREE;this.sc=sc;this.t=0;this.beau=1;this.G=new T.Group;sc.s.add(this.G);const mo=(new Date().getMonth()+(Meteo.lat()<0?6:0))%12;this.sai=mo<2||mo>10?'hiver':mo<5?'printemps':mo<8?'été':'automne';
  // le calendrier des plantes, au jour près (mois × 100 + jour), sur celui de Kyoto
  const j=(mo+1)*100+new Date().getDate(),du=(a,b)=>j>=a&&j<=b;this.cal={cer:du(320,420)?'fleur':du(421,1004)?'feuille':du(1005,1130)?'roux':'nu',era:du(405,1024)?'feuille':du(1025,1130)?'roux':'nu',
   vase:du(1201,1231)||j<=131?'baies':j<320?'prunier':j<=420?'cerisier':j<1025?'feuille':'roux',aza:du(420,615),nen:du(501,1031),nym:du(601,910),luc:du(525,810)};
  // l'automne avance : le cerisier se dégarnit dès la fin d'octobre, l'érable dans la seconde moitié de novembre. Part des feuilles déjà tombées
  {const q=mo*30.4+new Date().getDate(),p=(a,b)=>Math.min(1,Math.max(0,(q-a)/(b-a)));this.cal.tom={cer:.85*p(298,334),era:.62*p(316,334)}}
  // l'air devant le Fuji : part des matins où la montagne se montre tout entière, mois par mois, trente-cinq ans de relevés de la ville de Fuji (1991-2025)
  {const V=[.600,.526,.407,.363,.302,.124,.099,.146,.272,.411,.539,.617],q=mo+(new Date().getDate()-15)/30,a=Math.floor(q),f=q-a;this.clair=V[(a+12)%12]*(1-f)+V[(a+13)%12]*f}
  this.met=Meteo.etat();this.nei=this.neige();
  this.u={uPl:{value:this.met?this.met.pl:0},uT:{value:0},uF:{value:(this.oj=this.ombrage()).texture},uJa:{value:new T.Vector4(0,-30,512,420)},uV:{value:.6},uN:{value:1},uP:{value:new T.Vector3(999,0,0)},uA:{value:1},uG:{value:null},uGp:{value:new T.Vector4(0,9,-64,.62)},uPo:{value:new T.Vector4(0,1,0,1)},uBa:{value:1},uOm:{value:1},uMip:{value:0},tM:{value:null},uMa:{value:0},uMb:{value:new T.Vector4(1,1,1,1)},uMt:{value:1},uNu:{value:0},uCu:{value:0},uLs:{value:new T.Vector4(0,0,0,0)},uLn:{value:0},uCv:{value:new T.Vector2(999,999)},uBo:{value:new T.Vector4(5,5,3,5)},uEn:{value:new T.Vector4(999,999,1,0)},uEb:{value:new T.Vector4(999,999,1,0)},uBt:{value:this.taches()},uRa:{value:this.rayures()}};
  this.rt=Jardin.ecran(new T.WebGLRenderTarget(1024,768,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}));this.u.uG.value=this.rt.texture;
  this.he=new Heure(this);this.pe={t0:26,on:0};this.bati();this.luminaires();this.finirSalle();this.he.teinterTout(this.G,false);this.dehors()}
 // une cible traitée comme l'écran (mêmes couleurs, même rendu) : les programmes graphiques ne sont compilés qu'une fois.
 // L'image y est donc en sRVB : les shaders qui la lisent la remettent en lumière linéaire (lum)
 static ecran(t){if(Jardin.hdr)t.texture.type=THREE.HalfFloatType;else{t.texture.colorSpace=THREE.SRGBColorSpace;t.isXRRenderTarget=true}return t}
 static hdr=false;
 // relire l'image du jardin : en haute dynamique, on adoucit seulement les très hautes lumières
 static lum=(c,k='1.25')=>Jardin.hdr?`(${c}/(1.+.22*${c}))`:`(pow(${c},vec3(2.2))*${k})`;
 // l'usage : rouge = rayures très fines, vert = éclats et petits coups. Chaque pierre en lit un morceau différent
 rayures(){const S=512,c=mkCanvas(S,S),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,S,S);x.globalCompositeOperation='lighter';x.lineCap='round';const tour=(X,Y,f)=>{for(const a of[-S,0,S])for(const b of[-S,0,S])if(X+a>-90&&X+a<S+90&&Y+b>-90&&Y+b<S+90){x.save();x.translate(X+a,Y+b);f();x.restore()}};
  for(let i=0;i<150;i++){const a=hash(i,60)*6.3,l=14+hash(i,61)*hash(i,62)*150,k=(hash(i,63)-.5)*l*.35,w=.5+hash(i,64)*.9;tour(hash(i,65)*S,hash(i,66)*S,()=>{x.rotate(a);x.lineWidth=w;x.strokeStyle=`rgba(255,0,0,${.12+hash(i,67)*.5})`;x.beginPath();x.moveTo(-l/2,0);x.quadraticCurveTo(0,k,l/2,0);x.stroke()})}
  for(let i=0;i<64;i++){const r=1.2+hash(i,70)*hash(i,71)*8,n=5+(hash(i,72)*4|0);tour(hash(i,73)*S,hash(i,74)*S,()=>{x.fillStyle=`rgba(0,255,0,${.35+hash(i,75)*.6})`;x.beginPath();for(let k=0;k<n;k++){const a=k/n*6.283,q=r*(.55+hash(i+k*7,76)*.6);x.lineTo(Math.cos(a)*q*1.3,Math.sin(a)*q)}x.fill()})}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
 // irrégularités communes à toutes les matières : rouge = larges nuances, vert = moyennes, bleu = poussière et fibres
 taches(){const S=256,c=mkCanvas(S,S),x=c.getContext('2d'),I=x.createImageData(S,S),b=(u,v,p,k)=>{const X=u*p,Y=v*p,i=Math.floor(X),j=Math.floor(Y),f=X-i,g=Y-j,s=f*f*(3-2*f),t=g*g*(3-2*g),h=(a,b)=>hash((a+p)%p+k*31,(b+p)%p+k*17);return(h(i,j)*(1-s)+h(i+1,j)*s)*(1-t)+(h(i,j+1)*(1-s)+h(i+1,j+1)*s)*t};
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const u=i/S,v=j/S,q=(j*S+i)*4;I.data[q]=255*(b(u,v,4,1)*.5+b(u,v,8,2)*.28+b(u,v,16,3)*.14+b(u,v,32,4)*.08);I.data[q+1]=255*(b(u,v,24,5)*.45+b(u,v,48,6)*.33+b(u,v,96,7)*.22);I.data[q+2]=0;I.data[q+3]=255}x.putImageData(I,0,0);
  const y=mkCanvas(S,S),z=y.getContext('2d');z.fillStyle='#000';z.fillRect(0,0,S,S);z.lineCap='round';for(let i=0;i<90;i++){z.strokeStyle=z.fillStyle=`rgba(0,0,255,${.25+hash(i,50)*.6})`;const X=hash(i,51)*S,Y=hash(i,52)*S;if(i%6){z.beginPath();z.arc(X,Y,.35+hash(i,53)*.6,0,7);z.fill()}else{const a=hash(i,54)*6.3,l=4+hash(i,55)*10;z.lineWidth=.6;z.beginPath();z.moveTo(X,Y);z.quadraticCurveTo(X+Math.cos(a+.7)*l*.6,Y+Math.sin(a+.7)*l*.6,X+Math.cos(a)*l,Y+Math.sin(a)*l);z.stroke()}}
  x.globalCompositeOperation='lighter';x.drawImage(y,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
 // l'ombre du jardin dans la pièce : rouge = ce qui arrête le soleil, vert = à quelle hauteur, alpha = les bambous seuls. Elle est calculée
 // d'après les vraies plantes (Paysage.ombreSalle).
 ombrage(){return new THREE.WebGLRenderTarget(1024,1024,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false})}
 // glsl commun : le vent, l'ombre portée des feuillages, d'un oiseau ou d'un pétale, et la baie vue en reflet
 static get glsl(){return Jardin.brut.replace('LUM',Jardin.lum('c')).replace('BAIE','112.')}
 static brut=`uniform float uMip,uT,uV,uN,uA,uLa,uFe,uBa,uOm;uniform vec4 uPo,uBo,uMb,uEn,uEb;uniform float uMa,uMt,uNu,uCu,uLn;uniform vec4 uLs;uniform vec2 uCv;uniform sampler2D tM;uniform sampler2D uBt,uRa,uSl;uniform vec2 uDi;uniform vec4 uJa;uniform vec3 uDe;uniform sampler2D uF;uniform vec3 uP;uniform sampler2D uG;uniform vec4 uGp;varying vec3 vWP;
float vent(float x){return (sin(uT*.62+x*.021)*.62+sin(uT*1.55+x*.063)*.26+sin(uT*2.9+x*.17)*.08)*uV;}
// en mouvement, le sol, le goban, ses pieds, les bols et leurs couvercles tiennent leur ombre de la carte de lumière (photo.js) : douce comme sur la photo
// lieu : la place d'un point sur cette carte. Le sol et les plats y sont vus de face ; un pied ou le ventre d'un bol, déroulés en disque, du col au centre
// jusqu'à la base au bord. vif : la place dépend des pierres, et se périme quand on en pose une
vec2 disque(vec2 n,vec2 d,float t){return n*128.+64.+vec2(d.x,-d.y)*(64.*mix(.28,.94,t));}
float flancBol(float h){return h<2.8?2.61-.41*(h-1.55)*(h-1.55):9.;}
// la paroi intérieure, que le col cache quand on regarde d'en haut
float paroiBol(float h){float d=h-1.55;return h>1.5&&h<2.76?2.45-d*(.143+.254*d):9.;}
float flancCouv(float r){return .059+.1247*r*r;}
float lieu(vec3 w,out vec2 q,out float vif){vif=0.;q=vec2(0.);vec2 a=abs(w.xz);float b=uMb.z-uMt,h=w.y+1.9,e=1.-max(a.x,a.y)/uMb.w;if(e<=0.||h<-.7||w.y>uMb.z+.012)return 0.;
 if(a.x<uMb.x+.05&&a.y<uMb.y+.05){
  if(w.y>b){vec2 u;if(w.y>uMb.z-.035&&w.y<uMb.z+.012&&a.x<uMb.x&&a.y<uMb.y){vif=1.;q=vec2(512.,0.)+clamp((vec2(w.x,-w.z)/uMb.xy*.5+.5)*512.,1.,511.);return 1.;}
   float v=(w.y-b)/uMt;if(abs(a.y-uMb.y)<.05){u=vec2(w.x*sign(w.z)/uMb.x*.5+.5,v);q.x=w.z>0.?0.:256.;}else if(abs(a.x-uMb.x)<.05){u=vec2(-w.z*sign(w.x)/uMb.y*.5+.5,v);q.x=w.x>0.?512.:768.;}else return 0.;
   q+=vec2(0.,512.)+clamp(u*vec2(256.,128.),vec2(1.),vec2(255.,127.));return 1.;}
  vec2 d=a-uEn.xy;float r=length(d);
#ifdef PIED
if(r<uEn.z*3.7){
#else
if(h>.015&&r<uEn.z*3.7&&(h>.1||r<uEn.z*2.2)){
#endif
q=vec2(0.,640.)+disque(vec2((w.x>0.?1.:0.)+(w.z>0.?2.:0.),0.),d*sign(w.xz)/max(r,1e-3),clamp((b-w.y)/(b+1.9),.02,.98));return 1.;}}
 else if(h>.04&&h<4.){vec2 c=uEb.xy;float n=0.;if(dot(w.xz,c)<0.){c=-c;n=1.;}vec2 d=w.xz-c;float r=length(d);
  if(r<2.95){if(r>flancBol(h))q=vec2(512.,640.)+disque(vec2(n,0.),d/r,clamp((2.78-h)/2.78,.02,.98));else if(r>paroiBol(h)-.09)q=vec2(512.,768.)+disque(vec2(n,0.),vec2(d.x,-d.y)/r,clamp((2.78-h)/1.23,.02,.98));else{vif=1.;q=vec2(n*128.+64.,832.)+vec2(d.x,-d.y)*min(1.,1.85/max(r,1e-3))*(64./2.95);}return 1.;}
  c=uCv;n=0.;if(dot(w.xz,c)<0.){c=-c;n=1.;}d=w.xz-c;r=length(d);
  if(r<2.4&&h<2.6){if(h<flancCouv(r))q=vec2(768.,640.)+disque(vec2(n,0.),d/max(r,1e-3),clamp((.72-h)/.72,.02,.98));else{vif=1.;q=vec2(n*128.+320.,832.)+vec2(d.x,-d.y)*(64./2.95);}return 1.;}}
 if(h>.1)return 0.;q=clamp((vec2(w.x,-w.z)/uMb.w*.5+.5)*512.,1.,511.);return smoothstep(.01,.16,e);}
float surCarte(vec3 w){vec2 q;float v,k=lieu(w,q,v);return v>.5&&uNu>1.5?k*step(.9,uMa):k;}
vec4 carte(vec3 w,out float k){vec2 q;float v;k=lieu(w,q,v);if(v>.5&&uMa<.9)k=0.;return k>0.?textureLod(tM,q/1024.,0.):vec4(0.);}
// la cuisson : un pied ou un bol se peint directement à sa place dans la carte. uCu : 1 pieds, 2 bols, 3 couvercles
float clarte(vec3 c){return max(.02,dot(c,vec3(.3,.6,.1)));}
// l'ombre du jardin : on suit le rayon du soleil depuis p. La carte dit à quelle hauteur il est arrêté ; à cette hauteur, la tige penche exactement
// comme celle qu'on voit dehors (Paysage.vent), et son ombre se déplace d'autant
vec4 plantes(vec3 p,float n){vec2 q=p.xz+(p.y+1.9)*uDi,u=(q-uJa.xy)/uJa.zw+.5,b=min(u,1.-u);float e=smoothstep(0.,.04,min(b.x,b.y));if(e<=0.)return vec4(0.);
 float h=textureLod(uF,u,3.).g*320.,x=q.x-h*uDi.x,d=(sin(uT*.62+x*.021)*.62+sin(uT*1.55+x*.063)*.26)*uV*h*h*.0002;
 vec2 f=vec2(sin(uT*1.25+q.x*.055+q.y*.04),.6*cos(uT*.95+q.y*.05-q.x*.03))*(.02+.0045*h)*uV;return textureLod(uF,u-(vec2(d,0.)+f)/uJa.zw,n)*e;}
vec4 plantes(vec3 p){return plantes(p,0.);}
// la maison : le soleil n'entre que par la baie. Autour de cette tache claire, il ne reste que la lumière du ciel et du papier
float maison(vec3 p){if(uDi.y<.05||p.z<-62.)return 1.;float t=(p.z+62.)/uDi.y,f=.9+t*.011;vec2 h=vec2(p.x-t*uDi.x,p.y+t);
 return smoothstep(-f,f,85.-abs(h.x))*smoothstep(-f,f,BAIE-h.y);}
// les lanternes : deux andon posés sur les nattes (centre, demi-largeur, hauteur) et deux lanternes rondes sous l'avant-toit. La distance du rayon à chacune
// donne l'ombre, et l'éloignement son flou
float andon(vec3 p,vec2 c,float a,float h){float y=max(0.,h-p.y);vec2 d=-uDi*y,v=c-p.xz;float t=clamp(dot(v,d)/max(dot(d,d),1e-4),0.,1.);vec2 e=abs(v-t*d);float f=.12+t*y*.008;return smoothstep(a+f,a-f,max(max(e.x,e.y),(e.x+e.y)*.78));}
float ronde(vec3 p,float x){vec3 d=normalize(vec3(-uDi.x,1.,-uDi.y)),v=vec3(x,56.,-63.)-p;float t=dot(v,d);if(t<=0.)return 0.;v-=d*t;v.y*=.92;return smoothstep(6.7+t*.008,6.4-t*.008,length(v));}
// la coupole suspendue : un disque bombé
float coupole(vec3 p){vec3 d=normalize(vec3(-uDi.x,1.,-uDi.y)),v=vec3(-32.5,60.,-45.5)-p;float t=dot(v,d);if(t<=0.)return 0.;v-=d*t;v.y*=1.35;return .8*smoothstep(11.+t*.009,10.4-t*.009,length(v));}
float lanternes(vec3 p){return max(coupole(p),max(max(andon(p,vec2(-25.5,-46.),2.9,10.1),andon(p,vec2(90.,-35.),4.8,18.1)),max(ronde(p,-62.),ronde(p,62.))));}
// la nuit, un andon éclaire la natte : son pied et ses montants y dessinent des rayons d'ombre, et le goban arrête sa lumière
float lueur0(vec3 p,vec2 c,float k){vec2 d=c-p.xz;float h=9.*k,r=length(d),e=h*h*(h+2.)/pow(h*h+r*r*.55,1.5),b=max(abs(d.x),abs(d.y));e*=smoothstep(4.7*k,6.4*k,b);
 vec2 n=d/max(r,.01);float m=abs(abs(n.x)-abs(n.y));return e*(1.-.42*(1.-smoothstep(.03,.13,m))*smoothstep(60.*k,8.*k,r));}
float lueur(vec3 p,vec2 c,float k){vec2 d=c-p.xz;float h=9.*k,e=lueur0(p,c,k);
 float t=clamp(dot(-p.xz,d)/max(dot(d,d),.01),0.,1.),w=.4+t*3.*k;vec2 g=abs(p.xz+t*d);return e*(1.-.9*smoothstep(w,-w,max(g.x-uBo.x,g.y-uBo.y))*smoothstep(-w,w,uBo.z-mix(p.y,h,t)));}
// hors de la tache de soleil, la lumière vient du papier et du ciel, de partout à la fois : aucune ombre nette n'y survit
/* dense, un feuillage laisse encore passer mille éclats : l'ombre y est moins noire */
float ombreV(vec3 p){vec2 q=p.xz+p.y*uDi;float s=1.;
 if(uFe>0.){float m=maison(p);if(m>0.)m*=(1.-plantes(p).r*(.88-.34*smoothstep(.45,1.,plantes(p,6.).r)))*(1.-.92*lanternes(p));s=(1.+.20*uFe)*(1.-uA*uFe*.67*(1.-m));}
 s*=1.-.34*(1.-smoothstep(uP.z*.3,uP.z+.001,length((q-uP.xy)*vec2(1.,1.5))));
 return s*uN*mix(1.,mix(.5,.10,uLa),smoothstep(mix(34.,17.,uLa),mix(120.,82.,uLa),length(q)));}
vec3 baie(vec3 p,vec3 r,float f){if(r.z>-.03)return vec3(0.);float t=(-62.-p.z)/r.z;vec2 h=p.xy+t*r.xy;if(t>420.||abs(h.x)>100.)return vec3(0.);
 float m=smoothstep(-90.,-84.+f,h.x)*(1.-smoothstep(84.-f,90.,h.x))*smoothstep(-2.,5.+f,h.y)*(1.-smoothstep(62.-f*2.,90.,h.y));
 m*=smoothstep(.8,2.2+f*.5,abs(fract(h.x/42.)-.5)*42.);
 float w=vent(h.x);vec3 g=p+r*((-215.-p.z)/r.z)-uGp.xyz;vec2 v=g.xy/(-g.z)/vec2(uGp.w*1.3333,uGp.w);v.x+=w*.012*max(0.,v.y+.6);
 vec3 c=textureLod(uG,clamp(.5+.5*v,.01,.99),f*.32).rgb;c=LUM;c=mix(c,vec3(1.,.985,.95)*.95*uDe,smoothstep(1.,1.5,v.y)*.8)*mix(1.15,1.7,uLa);
 return c*m*uBa;}
`;
 // rend un matériau sensible au jardin. k : force du reflet, f : flou du reflet
 vivre(m,k=0,f=0,o={}){const u=this.u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
   s.vertexShader='varying vec3 vWP;uniform float uCu,uMt;uniform vec4 uMb;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wP=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwP=instanceMatrix*wP;\n#endif\nvWP=(modelMatrix*wP).xyz;\nif(uCu>.5){vec3 oC=modelMatrix[3].xyz;\n#ifdef USE_INSTANCING\noC=(modelMatrix*instanceMatrix[3]).xyz;\n#endif\nvec2 dC=vWP.xz-oC.xz;float tC=uCu<1.5?(uMb.z-uMt-vWP.y)/(uMb.z-uMt+1.9):uCu<2.5?(.88-vWP.y)/2.78:uCu<3.5?(-1.24-vWP.y)/.66:(.88-vWP.y)/1.23,nC=(oC.x>0.?1.:0.);\nvec2 qC=dC/max(length(dC),1e-4);qC=vec2(uCu<1.5?0.:uCu<2.5||uCu>3.5?512.:768.,uCu>3.5?768.:640.)+vec2((uCu<1.5?nC+(oC.z>0.?2.:0.):1.-nC)*128.+64.,64.)+vec2(qC.x,uCu>3.5?qC.y:-qC.y)*(64.*mix(.28,.94,tC));gl_Position=vec4(qC/512.-1.,0.,1.);}');
   // au bord d'un objet, l'orientation se lit dans la matière et non à côté : sinon des points blancs s'allument sur les arêtes
   if(this.sc.r.capabilities.isWebGL2)for(const k of['vertexShader','fragmentShader']){const q=k[0]==='v'?'vertex':'fragment';s[k]=s[k].replace(`#include <normal_pars_${q}>`,THREE.ShaderChunk['normal_pars_'+q].replace('varying vec3 vNormal','centroid varying vec3 vNormal')).replace('varying vec3 vViewPosition','centroid varying vec3 vViewPosition')}
   let l=THREE.ShaderChunk.lights_fragment_begin;l=l.replace(/(directLight\.color \*= [^;]*directionalShadowMap[^;]*);/,'ombreK=$1;');l=l.replace(/ombreK=directLight\.color \*= ([^;]*);/,'ombreK=$1;ombreS=ombreK;if(uNu>.5)ombreK=mix(ombreK,1.,surCarte(vWP));dirK=directLight.direction;colK=directLight.color*ombre0;if(uLs.w>0.){vec3 vL=uLs.xyz-vWP;float d2=dot(vL,vL);directLight.direction=normalize((viewMatrix*vec4(vL,0.)).xyz);directLight.color*=min(uLs.w/d2,3.);dirK=directLight.direction;colK=directLight.color;}\ndirectLight.color*=ombreK*ombre0;');
   if(o.sol)l=l.replace(/vDirectionalShadowCoord\[ i \]/g,'(vDirectionalShadowCoord[ i ]+directionalShadowMatrix[ i ]*vec4(dE.x,-hE,dE.y,0.))');
   s.fragmentShader=(o.pied?'#define PIED\n':'')+Jardin.glsl+s.fragmentShader.replace('#include <lights_fragment_begin>','float qN=1.,ombre0=uOm>.5?ombreV(vWP):1.,ombreK=1.,ombreS=1.;vec3 dirK=vec3(0.,1.,0.),colK=vec3(0.);\n'+l).replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n{float ec=min(1.,ombreS/max(ombreK,.01));'+(o.sol?'if(uLs.w>0.)ec=0.;':'')+'reflectedLight.directSpecular*=ec;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect*=ec;\n#endif\n}\n'+(o.bois?PLAFOND:'')+Jardin.pose.replace('FRAPPE',o.bois?/* le vernis plafonne le reflet de chaque lanterne, comme sur la photo : sans cela, il pâlissait le plateau dès que l'on tournait */'vec3 sL=reflectedLight.directSpecular;\n#ifdef USE_CLEARCOAT\nvec3 sC=clearcoatSpecularDirect;\n#endif\nRE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);{vec3 dS=reflectedLight.directSpecular-sL;reflectedLight.directSpecular=sL+dS/(1.+81.*dS);}\n#ifdef USE_CLEARCOAT\n{vec3 dS=clearcoatSpecularDirect-sC;clearcoatSpecularDirect=sC+dS/(1.+81.*dS);}\n#endif\n':o.sol?'irradiance+=directLight.color*max(0.,dot(geometryNormal,directLight.direction));':'RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);')).replace('#include <aomap_fragment>',`#include <aomap_fragment>
// l'ombre de la carte éteint la lumière que la matière diffuse ; un reflet, lui, ne s'éteint qu'en partie, exactement comme pendant la pose
if(uNu>1.5){float kC;vec4 cC=carte(vWP,kC);if(kC>0.){qN=mix(1.,clarte(cC.rgb),kC);float qS=mix(1.,.3+.7*min(1.,qN),kC);reflectedLight.directDiffuse*=qN;reflectedLight.indirectDiffuse*=qN;reflectedLight.indirectSpecular*=qS;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=qS;
#endif
}}
${o.bol?'reflectedLight.indirectSpecular*=1.-.8*cx;':''}`)
    .replace('#include <map_fragment>',(o.sol?Jardin.creux+Jardin.joncs:'')+'#include <map_fragment>\n'+(o.sol?Jardin.natte:o.pierre?`vec2 lo=vLo.xz*.46+vec2(vId*7.31,vId*3.17);vec3 raie=texture2D(uRa,lo).rgb;float bordP=length(vLo.xz)/.487,coup=raie.g*smoothstep(.55,.95,bordP)*step(.45,fract(vId*13.7));diffuseColor.rgb*=1.+(vId-.5)*vec3(${o.pierre});`+(o.nacre?'float jau=smoothstep(.42,.75,texture2D(uBt,lo*.6).r);diffuseColor.rgb*=mix(vec3(1.),vec3(.975,.925,.81),jau*(.25+.75*vId));diffuseColor.rgb*=1.-raie.r*vec3(.10,.14,.18)-coup*vec3(.14,.17,.23);':'diffuseColor.rgb+=raie.r*vec3(.022,.023,.024)+coup*vec3(.075,.075,.072);'):''))
    .replace('#include <roughnessmap_fragment>',o.sol?'#include <roughnessmap_fragment>':'#include <roughnessmap_fragment>\nvec3 usure=texture2D(uBt,vWP.xz*.083+vWP.y*vec2(.071,.047)).rgb,grainM=texture2D(uBt,vWP.xz*.41+vWP.y*.29).rgb;roughnessFactor=clamp(roughnessFactor*(.74+.36*usure.r+.16*grainM.g),.04,1.);'+(o.bol?Jardin.patine:'')+(o.pierre?'':'diffuseColor.rgb*=mix(vec3(.93,.915,.89),vec3(1.05,1.055,1.06),usure.r)*(.975+.05*grainM.g);')+(o.pierre?'roughnessFactor=mix(roughnessFactor,.92,max(grainM.b*.30,coup));roughnessFactor=clamp(roughnessFactor+raie.r*.18,.04,1.);diffuseColor.rgb+=vec3(.026,.025,.023)*grainM.b*smoothstep(.2,.9,vNormal.y);':''))
    .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoatRoughness=clamp(material.clearcoatRoughness*(.62+.80*usure.r)+.10*grainM.g*usure.g,.05,1.);material.clearcoat*=1.-.55*grainM.b;'+(o.pierre?'material.clearcoat*=1.-coup;':o.bol?'material.clearcoat*=(.45+.75*nB)*(1.-.6*rB.r);material.clearcoatRoughness=clamp(material.clearcoatRoughness+.16*(1.-nB)+.08*fB,.05,1.);':'')+'\n#endif\n'+(o.bol?/* le fond, dépoli par des années de pierres */'float cx=smoothstep(.45,.9,inverseTransformDirection(normal,viewMatrix).y)*(1.-smoothstep(.62,.73,hB));material.roughness=mix(material.roughness,.88,cx);material.specularColor*=1.-.55*cx;material.specularF90*=1.-.75*cx;\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-.92*cx;\n#endif\n':'')+(o.pied?'{float pli=smoothstep(.74,.97,vColor.r);material.specularColor*=pli;material.specularF90*=pli;\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=pli;\n#endif\n}\n':'')+'if(uCu>.5){material.specularColor=vec3(0.);material.specularF90=0.;\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat=0.;\n#endif\n}');
   s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uCu>1.5){vec2 cC=uCu<2.5||uCu>3.5?uEb.xy:uCv;float hC=vWP.y+1.9,rC=min(length(vWP.xz-cC),length(vWP.xz+cC));if(uCu<2.5?rC<flancBol(hC):uCu<3.5?hC>flancCouv(rC):(hC<1.5||rC>paroiBol(hC)+.07))discard;}');
   if(o.pierre||o.bol)s.vertexShader='varying float vId;varying vec3 vLo;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvLo=transformed;\n#ifdef USE_INSTANCING\nvId=fract(sin(dot(instanceMatrix[3].xz,vec2(12.99,78.23)))*43758.5);\n#else\nvId=fract(sin(dot(modelMatrix[3].xz,vec2(12.99,78.23)))*437.58);\n#endif'),s.fragmentShader='varying float vId;varying vec3 vLo;\n'+s.fragmentShader;
   // la nacre laisse passer un peu de lumière : l'ombre propre de la pierre blanche est tiède, jamais dure
   if(o.nacre)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float nk=dot(geometryNormal,dirK);reflectedLight.directDiffuse+=colK*diffuseColor.rgb*vec3(.34,.27,.19)*RECIPROCAL_PI*max(0.,(nk+.55)/1.55-max(0.,nk))*(.35+.65*ombreK);}');
   if(k)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 vD=normalize(vWP-cameraPosition),nW=inverseTransformDirection(normalize(mix(nonPerturbedNormal,normal,.12)),viewMatrix);float fr=.04+.96*pow(1.-clamp(-dot(vD,nW),0.,1.),5.);${o.bol?'/* le goban se met en travers */float cache=1.;{vec3 rG=reflect(vD,nW);float zG=-vWP.z/min(rG.z,-.03);if(zG>0.){vec3 g=vWP+zG*rG;float w=.3+.05*zG;cache=1.-.9*smoothstep(-w,w,uBo.x-abs(g.x))*smoothstep(-w,w,uBo.z-g.y);}}':''}outgoingLight+=baie(vWP,reflect(vD,nW),${f.toFixed(1)})*fr*${k.toFixed(2)}*mix(.8,1.,uN)${o.bol?'*(1.-.94*cx)*cache':''};}\n#include <opaque_fragment>`);
   // la paille est satinée : elle renvoie la clarté de la baie, étirée vers l'œil, et l'éclat du soleil là où il passe. Le goban se met en travers de ce reflet
   if(o.sol)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 vD=normalize(vWP-cameraPosition),nW=normalize(vec3(0.,1.,0.)+nE*.7+vec3(jN.x,0.,jN.y)*jW*.30),r=reflect(vD,nW);float fr=.03+.97*pow(1.-clamp(-dot(vD,nW),0.,1.),4.),br=(.55+.9*texture2D(uBt,vec2(vWP.z/19.,vWP.x*1.1)).g)*(1.+2.2*tE*(1.-tE)*(1.-tE))*(1.-.95*smoothstep(.25,.95,tE))*(1.-.6*pB);
 if(r.z<-.03){float t=(-62.-vWP.z)/r.z;vec2 h=vWP.xy+t*r.xy;float b=smoothstep(110.,58.,abs(h.x))*smoothstep(150.,30.,h.y),c=1.,z=-vWP.z/r.z;if(z>0.){vec2 g=vWP.xy+z*r.xy;float w=.35+.16*z;c=1.-.85*smoothstep(-w,w,uBo.x-abs(g.x))*smoothstep(-w,w,uBo.z-g.y);}
  outgoingLight+=(vec3(.30,.32,.30)+diffuseColor.rgb*1.1)*uDe*b*c*fr*br*.34*uBa;}
 if(uLa>.01){float lu=uPo.x<.5?lueur(vWP,vec2(-25.5,-46.),.6)+lueur(vWP,vec2(90.,-35.),1.):uLn>1.5?lueur0(vWP,vec2(90.,-35.),1.)*ombreK*9.:uLn>.5?lueur0(vWP,vec2(-25.5,-46.),.6)*ombreK*9.:0.;outgoingLight+=diffuseColor.rgb*vec3(1.35,.80,.38)*uLa*lu*qN*.55;}
 float sp=max(0.,dot(nW,normalize(inverseTransformDirection(dirK,viewMatrix)-vD)));if(uLs.w<=0.)outgoingLight+=colK*ombreS*pow(sp,38.)*(.05+.5*fr)*br*.55;}\n#include <opaque_fragment>`);
   // sur une arête vue par la tranche, le relief peut perdre toute direction : on reprend alors celle de la surface, ou celle de l'œil
   s.fragmentShader=s.fragmentShader.replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\n{float nl=dot(normal,normal);if(!(nl>.5&&nl<1.5)){nl=dot(nonPerturbedNormal,nonPerturbedNormal);normal=nl>.5&&nl<1.5?nonPerturbedNormal:normalize(vViewPosition);}\n#ifdef USE_CLEARCOAT\nnl=dot(clearcoatNormal,clearcoatNormal);if(!(nl>.5&&nl<1.5))clearcoatNormal=normal;\n#endif\n}');
   // les vues tremblent d'un demi-pixel et se moyennent : la matière peut être lue un cran plus fin, sans scintiller
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','texture2D( map, vMapUv'+(o.sol?'+uE':'')+', uMip )')+(o.sol?'\nif(jW>0.)diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*textureLod(map,vMapUv,10.).rgb*jC,jW);':''));
   if(o.sol)s.fragmentShader='#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\nuniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n#endif\n#define ECH_NATTE '+(+o.sol).toFixed(2)+'\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace(/vNormalMapUv/g,'(vNormalMapUv+uE)')+'\nif(jW>0.)normal=normalize(mix(normal,(viewMatrix*vec4(normalize(vec3(jN.x,1.,jN.y)),0.)).xyz,jW));normal=normalize(normal+(viewMatrix*vec4(nE,0.)).xyz);\n');
   // toujours en dernier : aucune valeur aberrante ne doit atteindre l'image
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','{if(!(outgoingLight.r+outgoingLight.g+outgoingLight.b<1e4&&min(outgoingLight.r,min(outgoingLight.g,outgoingLight.b))>-1e4))outgoingLight=vec3(.22,.15,.09);outgoingLight=max(outgoingLight,vec3(0.));float eM=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)),nv=uCu>.5?1.:dot(normal,geometryViewDir),dg=diffuseColor.g>0.&&diffuseColor.g<1.?diffuseColor.g:.3,eL=mix(.06+.36*dg,1.5,nv>.02?smoothstep(.02,.24,min(nv,1.)):0.);if(!(eM<eL))outgoingLight=eM>eL?outgoingLight*((eL+eL*(1.-exp(-min(20.,(eM-eL)/eL))))/eM):vec3(.22,.15,.09);}\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'j'+k+'_'+f+'_'+(o.sol||0)+(o.pierre||0)+(o.nacre||0)+(o.bois||0)+(o.bol||0)+(o.pied||0);return m}
 // la patine des bols : fond assombri, ventre éclairci par les mains, bord frotté, fines rayures et vieux vernis inégal. vMapUv.x fait deux tours de texture par tour de bol
 // le bois : tourné dans un seul bloc, dont les cernes traversent la forme. Ils dessinent des arches sur le ventre et des cercles sur le couvercle
 static patine=`{vec3 p=vLo;float an=vId*6.28;p.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*p.xz;float g1=texture2D(uBt,p.xy*vec2(.045,.09)+p.z*.05+vId).r,g2=texture2D(uBt,vec2(p.x*.11,p.y*.23+p.z*.19)+vId*3.).g;
float R=length(vec2(p.y+1.2+vId,p.z*.9+.7+.10*p.x))+(g1-.5)*.75+(g2-.5)*.10,c=R*(4.6+1.4*sin(R*2.3+vId*9.)*.35),f=fract(c),fw=fwidth(c);if(fw>1.5)fw=0.;
float s=smoothstep(.20,.86,f)*(1.-smoothstep(.90,1.,f));s=mix(s,.36,smoothstep(.35,.95,fw));float fil=texture2D(uBt,vec2(p.x*.09+vId,R*1.7)).g,po=texture2D(uRa,vec2(p.x*.12,R*.55)).r*(1.-s);
diffuseColor.rgb=mix(vec3(.265,.098,.040),vec3(.080,.024,.011),s*.80)*(.80+.40*fil)*(1.-.35*po);}
float hB=vWP.y+1.9,nB=texture2D(uBt,vec2(vMapUv.x*.5,vWP.y*.13)).r,fB=texture2D(uBt,vec2(vMapUv.x*3.,vWP.y*.75)).g;vec3 rB=texture2D(uRa,vec2(vMapUv.x*1.5,vWP.y*.19)).rgb;
{float main1=smoothstep(1.,.1,abs(hB-1.6))*smoothstep(.40,.66,nB),bord=smoothstep(2.5,2.74,hB)*smoothstep(.32,.62,fB);
diffuseColor.rgb*=mix(.76,1.06,smoothstep(0.,1.1,hB))*(.74+.52*nB)*(.90+.20*fB);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.45,1.32,1.16)+vec3(.010,.007,.004),min(1.,.6*main1+.75*bord));diffuseColor.rgb+=rB.r*vec3(.030,.022,.016)+rB.g*vec3(.022,.014,.008);
roughnessFactor=clamp(roughnessFactor+.20*(1.-nB)+.12*fB-.10*main1+.14*rB.r,.2,.95);}\n`;
 /* pendant une pose, la lampe sert aussi de point du ciel : ce que la pièce cache à ce point ne reçoit que le rebond tiède du bois.
    Moyenne exacte : la part du ciel vue d'ici, plus ce que renvoie le sol. uPo : pose, lumière ambiante, ciel, reflets */
 // le rebond : la paille éclairée renvoie sa lumière, blonde, vers tout ce qui la regarde. C'est elle qui éclaire le dessous des choses.
 // Une face tournée vers la lampe voit de la natte claire ; à l'opposé, elle voit l'ombre du goban
 static rebond=`{vec3 nW=inverseTransformDirection(geometryNormal,viewMatrix),lW=inverseTransformDirection(dirK,viewMatrix);float s=max(abs(vWP.x)-uBo.x,abs(vWP.z)-uBo.y),bas=.5-.5*nW.y,ou=clamp(.30+.45*smoothstep(-2.5,4.,s)+.30*(vWP.y+1.9)/uBo.w,.2,1.),v=dot(nW.xz,lW.xz)/max(length(lW.xz),.01);
 irradiance+=colK*max(0.,lW.y)*vec3(.50,.40,.25)*bas*ou*(.62+.38*v)*(vWP.y>uBo.z+.01?.75:1.);
 // image directe : les deux lanternes, sans ombre fine
 if(uPo.x<.5&&uLa>.01){for(int i=0;i<2;i++){vec3 c=i==0?vec3(-25.5,4.8,-46.):vec3(90.,9.3,-35.),d=c-vWP;float l=dot(d,d),n=dot(nW,d),w=i==0?LAN0:LAN1,q0=1.;
  if(n>0.){float t=clamp(dot(-vWP.xz,d.xz)/dot(d.xz,d.xz),0.,1.);vec2 g=abs(vWP.xz+t*d.xz);float q=.3+t*3.;q0=1.-.9*smoothstep(q,-q,max(g.x-uBo.x,g.y-uBo.y))*smoothstep(-q,q,uBo.z-.1-mix(vWP.y,c.y,t))*step(.02,t);}
  // jamais plus de trois fois ce que reçoit le goban : au ras de la lampe, l'éclat est celui de lueur()
  directLight.direction=normalize((viewMatrix*vec4(d,0.)).xyz);directLight.color=uLa*(n>0.?q0:0.)*w/max(l,i==0?923.:3108.)*LANC;directLight.visible=true;FRAPPE}}}`.replace('LAN0',(Heure.lan[0][3]).toFixed(1)).replace('LAN1',(Heure.lan[1][3]).toFixed(1)).replace('LANC','vec3('+Heure.lanC.map(v=>v.toFixed(3)).join()+')');
 static pose=`{vec3 am=vec3(uPo.y);float sv=uPo.w;
 if(uPo.z>.5){vec3 nM=inverseTransformDirection(geometryNormal,viewMatrix);float haut=.5+.5*nM.y,nl=max(0.,dot(geometryNormal,dirK));float so=max(abs(vWP.x)-uBo.x,abs(vWP.z)-uBo.y);vec3 bas=vWP.y>uBo.z+.01?vec3(.62,.50,.36):vec3(.92,.86,.78)*clamp(.24+.5*smoothstep(-2.5,5.,so)+.36*(vWP.y+1.9)/uBo.w,.15,1.);
  am*=(1.-haut)*bas+2.*nl*mix(vec3(.20,.135,.085),vec3(1.),ombreK);sv*=nl>0.?mix(.30,1.,ombreK):1.;}
 irradiance*=am;REBOND
iblIrradiance*=am;radiance*=sv;clearcoatRadiance*=sv;}`.replace('REBOND',o=>Jardin.rebond);
 // le poids : la paille cède sous les quatre pieds et, à peine, sous les bols. nE = pente du creux, hE = profondeur, tE = tassement, uE = décalage de la trame,
 // que l'œil voit plus bas, donc plus loin. L'ombre portée descend dans le creux elle aussi
 static creux=`// sous le bloc, la clarté n'entre que par les bords : la pénombre s'épaissit vers le centre
 vec2 oB=smoothstep(vec2(-.22),vec2(.62),(uBo.xy-abs(vWP.xz))/uBo.x);float pB=oB.x*oB.y;
 // autour des pieds le maillage est déjà creusé (Scene3D.tasser) : il ne manque ici que sa pente exacte, le brin que le poids tire vers le bois, et l'usure
 vec3 nE=vec3(0.);vec2 uE=vec2(0.),dE=vec2(0.);float hE=0.,tE=0.,pE=1.;{vec2 c=abs(vWP.xz)-uEn.xy;float d=length(c),aE=uEn.z*.72,q=max(0.,d-aE)/aE,a=.55*exp(-q/1.2),b=.45*exp(-q*q/26.);
 vec2 r=c/max(d,.001),pl=vec2(-r.y,r.x);nE.xz=-r*sign(vWP.xz)*uEn.w*(a/1.2+b*q*.0769)/aE*step(aE*.98,d);tE=exp(-q/1.2);
 // la paille se tend vers le pied : quelques plis en étoile
 float et=texture2D(uBt,r*.31+sign(vWP.xz)*vec2(.13,.29)).r-texture2D(uBt,(r+pl*.12)*.31+sign(vWP.xz)*vec2(.13,.29)).r;nE.xz+=pl*sign(vWP.xz)*et*uEn.w*4.*a;
 // au ras du bois la clarté ne vient plus que de côté, par la baie : le ventre du pied la prend, et chaque pente du creux s'éclaire ou s'éteint
 float kE=d*.31/uEn.z;pE=(1.-.46*exp(-kE*kE*.75))*(1.-.68*exp(-kE*kE*3.4));{/* côté joueur, le pied lui-même arrête la baie : la pente ne s'éclaire qu'à distance */float sE=-nE.z*2.6;sE*=sE>0.?smoothstep(.45,1.3,kE)*.8:1.;pE*=clamp(1.+sE,.45,1.5);}
 uE=vec2(r.x,-r.y)*vec2(sign(vWP.x),sign(vWP.z))*uEn.w*.45*a/ECH_NATTE;
 vec2 b1=vWP.xz-uEb.xy,b2=vWP.xz+uEb.xy;if(dot(b2,b2)<dot(b1,b1))b1=b2;d=length(b1);q=max(0.,d-uEb.z)/.42;a=exp(-q*q);hE+=uEb.w*a;nE.xz-=b1/max(d,.001)*uEb.w*2.*q*a/.42;tE=min(1.,tE+a*.6);
 vec3 vE=vWP-cameraPosition;dE=vE.xz/max(abs(vE.y),.35*length(vE))*hE;uE+=vec2(dE.x,-dE.y)/ECH_NATTE;}\n`;
 // de près, une image ne suffit plus : chaque jonc est calculé pour lui-même, sans jamais se répéter. Mêmes côtes que l'image (Scene3D.floor), qui reprend la
 // main dès qu'un jonc devient plus fin qu'un point de l'écran : rien ne scintille au loin. jC : teinte, jN : pente, jW : part
 static joncs=`float jW=0.;vec3 jC=vec3(1.);vec2 jN=vec2(0.);{vec2 g=vec2(vMapUv.x*120.,vMapUv.y*8.);float fw=length(vec2(dFdx(g.x),dFdy(g.x)))*exp2(uMip);jW=1.-smoothstep(.34,.80,fw);
 if(jW>0.){g+=uE*vec2(120.,8.);float hM=-1.,k0=floor(g.y-.5);vec4 J=vec4(0.);vec3 hJ=vec3(.5);float sJ=0.;
  for(int e=0;e<2;e++){float k=k0+float(e),t=g.y-k,c=(t-.5)/.575;if(abs(c)>=1.)continue;float a=g.x+mod(k,2.)*.5,n0=floor(a),di=1.-c*c*c*c,co=pow(1.-c*c,.6),bo=.61*(.24+.76*sqrt(di));
   for(int f=0;f<2;f++){float n=n0+(f==0?0.:a-n0<.5?-1.:1.);vec3 h=fract(vec3(n,k,n)*vec3(.1031,.1030,.0973)+vec3(.11,.37,.71));h+=dot(h,h.yxz+33.33);h=fract((h.xxy+h.yzz)*h.zyx);
    float d=(a-n-.5-(h.x-.5)*.30+(h.y-.5)*.30*sin(t*4.+h.y*9.))/(bo*(.86+.28*h.z)),ro=1.-d*d;if(ro<=0.)continue;float q=sqrt(ro),H=.72*co+.24*q*(.45+.55*di)+(h.y-.5)*.09;
    if(H>hM){hM=H;J=vec4(d,c,q,co);hJ=h;sJ=n+d*.5;}}}
  if(hM<0.){jC=vec3(.30,.27,.22);}else{
   // la peau du jonc : fines stries dans le sens de la longueur, plages mates ou lustrées, quelques brins restés verts, d'autres roussis
   float st=texture2D(uBt,vec2(g.y*.085+hJ.x*7.,sJ*.55)).g,pl=texture2D(uBt,vec2(g.y*.31+hJ.y*9.,sJ*.07)).r;
   jC=vec3((.50+.60*pow(J.z,.75))*(.62+.44*J.w)*(1.+(hJ.z-.5)*.30)*(.80+.40*st)*(.93+.14*pl));
   jC*=mix(vec3(1.035,.99,.90),vec3(.97,1.01,1.0),smoothstep(.15,.85,hJ.y));jC*=mix(vec3(1.),vec3(.86,.75,.62),smoothstep(.93,.97,hJ.x)*.8);jC*=mix(vec3(1.),vec3(.92,1.0,.90),smoothstep(.06,.02,hJ.x));
   jN=vec2(J.x*(.55+.75*(1.-J.z))+(st-.5)*.5,-(J.y*.20+J.y*J.y*J.y*J.y*J.y*.55));}}}
`;
 // la natte : chaque tatami a sa teinte, la paille est passée par endroits, et des brins plus clairs ou plus bruns la rayent
 static sol='diffuseColor.rgb*=pow(max(.02,texture2D(uSl,vWP.xz/vec2(249.,124.2)+.5).r*2.008),1.3333*.8);\n';
 static natte=`{vec2 q=vWP.xz;vec2 mt=vec2(0.,floor(q.y/41.4+.5));mt.x=floor(q.x/83.+.5+.5*abs(mt.y));float hm=fract(sin(dot(mt,vec2(41.3,17.7)))*917.3);float a=texture2D(uBt,q/97.+hm).r,b=texture2D(uBt,q.yx/31.+hm*3.).r,c=texture2D(uBt,vec2(q.y/19.,q.x*1.1)+hm).g;
 diffuseColor.rgb*=mix(vec3(.80,.77,.70),vec3(1.12,1.08,1.02),clamp(a*1.5-.25+(hm-.5)*.3,0.,1.))*(.84+.32*b)*(.84+.32*c);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.10,.93,.70),smoothstep(.52,.78,b)*.45);
 // la paille n'est jamais régulière : brins plus blonds ou plus gris par paquets, trame qui ondule, salissures très pâles
 {float e1=texture2D(uBt,vec2(q.y/7.3,q.x*3.1)+hm).g,e2=texture2D(uBt,vec2(q.y/43.,q.x*.37)+hm*5.).r,e3=texture2D(uBt,q/5.7+hm*2.).g;diffuseColor.rgb*=(.91+.18*e1)*(.88+.24*e2)*(.95+.10*e3);diffuseColor.rgb*=mix(vec3(1.),vec3(.95,.97,1.03),smoothstep(.5,.8,e2));}
 vec3 us=texture2D(uRa,q/13.+hm).rgb;diffuseColor.rgb*=1.+us.r*.17-us.g*.12;diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.54,.46),tE*tE)*mix(vec3(1.),vec3(.27,.23,.175),pB)*pow(vec3(pE),vec3(1.,1.06,1.16));}`;
 toile(w,h,f,o={}){const c=mkCanvas(w,h);f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(o.rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
 plan(w,h,m,x,y,z,ry=0,rx=0){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);this.G.add(o);return o}
 boite(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);this.G.add(o);return o}
 // la pièce elle-même (murs, charpente, alcôve, cloisons) est dans piece.js
 /* dehors : le jardin lui-même est dans paysage.js. Ici, ce qui vole et ce qui tombe */
 neige(){const m=this.met;return m&&m.sol!=null?m.sol:this.sai==='hiver'}
 // le temps change. La lumière suit aussitôt ; si la neige arrive ou fond, le jardin est replanté
 temps(){this.met=Meteo.etat();this.u.uPl.value=this.met?this.met.pl:0;const n=this.neige();if(n!==this.nei){this.nei=n;this.replanter()}this.he.maj(true)}
 replanter(){const D=this.D,p=this.pay;this.G.remove(D,this.pet);const j=x=>{for(const k of['map','normalMap'])if(x[k])x[k].dispose();x.dispose()};if(this.pet){this.pet.geometry.dispose();j(this.pet.material)}D.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();for(const m of[].concat(o.material||[]))j(m)});for(const v of Object.values(p))if(v&&v.isTexture)v.dispose();p.cla.liberer();if(p.ht)p.ht.dispose();this.chu=null;this.dehors();this.pris=this.omb=0;this.voir(this.el==null?.9:this.el,this.sc.h||800)}
 dehors(){const T=THREE,D=this.D=new T.Group;this.G.add(D);const nei=this.nei,aut=this.cal.cer==='roux'||this.cal.era==='roux',pri=this.cal.cer==='fleur',C=h=>new T.Color(h),u=this.u;
  this.pay=new Paysage(this,D);
  // les grues, haut dans le ciel (grue.js)
  {const v=this.vol,t0=v?v.t0:8,g=this.vol=new Vol(this);if(v)v.dispose();g.t0=Math.max(t0,this.t+4)}
  // saison : neige, pétales ou feuilles qui descendent dehors
  if(aut&&!nei)this.feuillage(D);
  this.flo=null;if(nei||pri){this.flo=new Flocons(this,pri&&!nei);this.chu=this.flo.o;D.add(this.chu)}
  // la pluie : des traits fins qui penchent avec le vent
  {const n=1500,p=[],q=[],ix=[];for(let k=0;k<n;k++){const x=(hash(k,191)-.5)*380,y=hash(k,192)*150,z=-86-hash(k,193)**1.4*170;for(let c=0;c<4;c++){p.push(x,y,z);q.push(c%2,c>>1,hash(k,194))}const a=k*4;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('q',new T.Float32BufferAttribute(q,3));g.setIndex(ix);
   const m=this.plu=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uT:u.uT,uV:u.uV,uPl:u.uPl,uDe:u.uDe},vertexShader:'attribute vec3 q;uniform float uT,uV,uPl;varying float vA;varying float vB;void main(){vec3 p=position;float v=62.+q.z*26.;p.y=mod(p.y-uT*v,150.)-14.;vec3 di=normalize(vec3(.05+.12*uV,1.,0.));p.x+=p.y*di.x*.6;vec3 a=(modelViewMatrix*vec4(p,1.)).xyz,b=(modelViewMatrix*vec4(p+di*(3.6+2.6*q.z),1.)).xyz,s=normalize(cross(b-a,a));vec3 r=mix(a,b,q.y)+s*(q.x-.5)*max(.09,-a.z*.0011);vA=step(q.z,.25+.75*uPl)*(.35+.65*uPl)*smoothstep(-14.,-8.,p.y);vB=q.y;gl_Position=projectionMatrix*vec4(r,1.);}',fragmentShader:'uniform vec3 uDe;varying float vA;varying float vB;void main(){gl_FragColor=vec4(uDe*vec3(1.05,1.10,1.16)+.05,.55*vA*vB*(1.-vB*.4));\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=6;m.visible=u.uPl.value>0;D.add(m);this.pay.sans.push(m)}
  // la feuille ou le pétale qui entre parfois et se pose sur la natte
  const pf=this.toile(64,64,x=>{x.translate(32,32);x.fillStyle=pri?'#f7cdd8':aut?'#c4502a':'#8fa85c';if(aut)Jardin.erable(x,'#c4502a');else if(pri){x.beginPath();x.moveTo(0,26);x.bezierCurveTo(-30,4,-16,-28,0,-18);x.bezierCurveTo(16,-28,30,4,0,26);x.fill()}else{x.beginPath();x.moveTo(-30,0);x.quadraticCurveTo(-6,-11,30,0);x.quadraticCurveTo(-6,11,-30,0);x.fill()}});
  this.pet=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({map:pf,alphaTest:.45,side:T.DoubleSide,roughness:.8,transparent:true}));this.pet.scale.setScalar(pri?1:aut?1.7:2.4);this.pet.visible=false;this.G.add(this.pet)}
 // une feuille d'érable du Japon : sept lobes effilés, une nervure dans chacun, un pétiole
 static erable(x,c){x.save();x.scale(.96,.96);x.translate(0,5);const A=[-2.35,-1.62,-.82,0,.82,1.62,2.35],R=[13,21,28,32,28,21,13],P=a=>[Math.sin(a),-Math.cos(a)];x.fillStyle=c;x.beginPath();x.moveTo(0,5);A.forEach((a,i)=>{const[u,v]=P(a),r=R[i],l=P(a-.30),d=P(a+.30);x.quadraticCurveTo(l[0]*r*.62,l[1]*r*.62,u*r,v*r);x.quadraticCurveTo(d[0]*r*.62,d[1]*r*.62,...(i<6?P((a+A[i+1])/2).map(q=>q*8.5):[0,5]))});x.fill();x.lineWidth=1;x.strokeStyle='rgba(70,16,8,.42)';A.forEach((a,i)=>{const[u,v]=P(a);x.beginPath();x.moveTo(0,0);x.lineTo(u*R[i]*.84,v*R[i]*.84);x.stroke()});x.lineWidth=1.5;x.strokeStyle=c;x.beginPath();x.moveTo(0,2);x.quadraticCurveTo(2,14,-2,24);x.stroke();x.restore()}
 /* les feuilles d'automne : elles se détachent de l'érable et du cerisier, se balancent de droite et de gauche en descendant,
    se posent sur la mousse, le gravier ou l'eau, y restent un moment, puis une autre se détache */
 feuillage(D){const T=THREE,p=this.pay,to=this.cal.tom,n=80+Math.round(60*Math.max(to.cer,to.era)),A=this.toile(128,64,x=>{x.save();x.translate(32,32);Jardin.erable(x,'#ffffff');x.restore();x.translate(96,32);x.fillStyle='#fff';x.beginPath();x.moveTo(-26,0);x.bezierCurveTo(-13,-17,10,-16,27,-1);x.bezierCurveTo(10,15,-13,16,-26,0);x.fill();x.strokeStyle='rgba(80,34,10,.45)';x.lineWidth=1.3;x.beginPath();x.moveTo(-30,2);x.quadraticCurveTo(0,-2,25,-1);x.stroke()}),
   ps=[],uv=[],o=[],r=[],co=[],ix=[],E=[0xe2542a,0xb92a20,0xf2933a,0xd23c22].map(c=>new T.Color(c)),K=[0xd9762e,0xc04a28,0xe2a544,0xa8542a].map(c=>new T.Color(c)),nuE=this.cal.era!=='roux',nuC=this.cal.cer!=='roux';
  for(let k=0;k<n;k++){const e=nuC||!nuE&&hash(k,501)<.58,h=(a,b=0)=>hash(k,502+a)-b,q1=h(0),q2=h(1),an=h(2)*6.283,d=Math.sqrt(h(3))*(e?34:44),loin=k%5===0/* une sur cinq vient de plus loin, portée par le vent */,x0=loin?(h(9)-.6)*210:(e?90:-72)+Math.cos(an)*d,z0=loin?-120-h(10)*95:(e?-160:-168)+Math.sin(an)*d*.8,y0=loin?70+h(4)*34:(e?24:36)+h(4)*(e?26:36)-d*.2,v=4.5+3*q1,s=e?1.5+h(5)*.8:1.7+h(5)*.8;let g=-4;
   for(let i=0;i<3;i++){const tf=(y0-g)/v,f=tf*(1.6+1.4*q2)+q1*40,X=x0+Math.sin(f)*2.8+tf*(1.4+3.2*q2),Z=z0+Math.cos(f*.7+q2*9)*2;g=p.etang(X,Z)<0?-5.55:p.h(X,Z);g=Math.max(g,-5.55)+.3}
   const c=(e?E:K)[h(6)*4|0].clone().multiplyScalar(.75+h(7)*.35);for(let j=0;j<4;j++){const a=j%2,b=j>>1;ps.push((a-.5)*s,0,(b-.5)*s);uv.push((e?0:.5)+a*.5,1-b);o.push(x0,y0,z0);r.push(q1,g,h(8),q2);co.push(c.r,c.g,c.b)}ix.push(k*4,k*4+2,k*4+1,k*4+1,k*4+2,k*4+3)}
  const G=new T.BufferGeometry,at=(k,a,m)=>G.setAttribute(k,new T.Float32BufferAttribute(a,m));at('position',ps,3);at('uv',uv,2);at('o',o,3);at('r',r,4);at('co',co,3);G.setIndex(ix);
  const m=this.chu=new T.Mesh(G,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uT:this.u.uT,uDe:this.u.uDe,uF:{value:A},uH:{value:800},uOp:{value:1}},vertexShader:`attribute vec3 o,co;attribute vec4 r;uniform float uT;varying vec2 vU;varying vec3 vC;
void main(){float P=(o.y-r.y)/(4.5+3.*r.x)+5.+9.*r.z,t=fract(uT/P+r.x*7.+r.w)*P,v=4.5+3.*r.x,tf=(o.y-r.y)/v,k=min(t,tf),l=1.-smoothstep(tf-.7,tf,t),f=k*(1.6+1.4*r.w)+r.x*40.;
 float a=sin(f)*1.0*l,b=cos(f*.7+r.w*9.)*.8*l+.10,c=r.x*6.283+k*(.7+r.w);vec3 p=position*smoothstep(0.,.5,t)*(1.-smoothstep(P-1.6,P,t));
 p.xz=mat2(cos(c),sin(c),-sin(c),cos(c))*p.xz;p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz;p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;vec3 n=vec3(-sin(a)*cos(b),cos(a)*cos(b),sin(b));
 p+=vec3(o.x+sin(f)*2.8+k*(1.4+3.2*r.w),o.y-v*k+abs(sin(f))*1.1*l,o.z+cos(f*.7+r.w*9.)*2.);vU=uv;vC=co*(.72+.38*abs(n.y)+.22*l*abs(n.x));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:'uniform sampler2D uF;uniform vec3 uDe;uniform float uOp;varying vec2 vU;varying vec3 vC;void main(){vec4 q=texture2D(uF,vU);if(q.a<.5||uOp<.02)discard;gl_FragColor=vec4(q.rgb*vC*uDe,1.);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;D.add(m);p.sans.push(m)}
 /* lampes de papier : deux andon sur les nattes, deux lanternes rondes sous l'avant-toit. Éteintes le jour */
 luminaires(){const T=THREE,S=PIECE.sol,L=this.lam=[],lue=m=>{m.userData.lueur=1;L.push(m);return m},ph=(w,h,f)=>lue(new T.MeshBasicMaterial({map:this.toile(w,h,f),fog:false}));
  const pa=ph(128,256,(x,w,h)=>{const g=x.createRadialGradient(64,160,6,64,140,150);g.addColorStop(0,'#fffaf0');g.addColorStop(.45,'#ffe9c4');g.addColorStop(1,'#e2b983');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=`rgba(150,110,60,${hash(i,1)*.09})`;x.fillRect(hash(i,2)*w,hash(i,3)*h,8+hash(i,4)*20,1)}for(let i=0;i<46;i++){x.strokeStyle=`rgba(${i%3?'255,250,236':'130,96,56'},${.10+hash(i,7)*.16})`;x.lineWidth=.6+hash(i,8);x.beginPath();x.moveTo(hash(i,9)*w,hash(i,10)*h);x.quadraticCurveTo(hash(i,11)*w,hash(i,10)*h+14,hash(i,9)*w+30*(hash(i,12)-.5),hash(i,10)*h+(hash(i,13)-.5)*50);x.stroke()}const q=x.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(90,60,26,.34)');q.addColorStop(.12,'rgba(90,60,26,0)');q.addColorStop(.88,'rgba(90,60,26,0)');q.addColorStop(1,'rgba(90,60,26,.34)');x.fillStyle=q;x.fillRect(0,0,w,h)}),bo2=new T.MeshBasicMaterial({color:0x35210f,fog:false});
  const hx=this.toile(128,128,q=>{const r=q.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,206,130,.55)');r.addColorStop(.14,'rgba(255,196,118,.21)');r.addColorStop(.32,'rgba(255,190,110,.075)');r.addColorStop(.62,'rgba(255,184,100,.018)');r.addColorStop(1,'rgba(255,180,90,0)');q.fillStyle=r;q.fillRect(0,0,128,128)});this.hal=[];const halo=(x,y,z,k)=>{const m=new T.SpriteMaterial({map:hx,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,transparent:true,fog:false});m.userData.lueur=1;const s=new T.Sprite(m);s.position.set(x,y,z);s.scale.setScalar(k);s.renderOrder=6;this.G.add(s);this.hal.push(s)};
  Heure.dedans.slice(0,2).forEach(([x,y,z],i)=>{const G=this.G,g=this.G=new T.Group,k=i?1:.6;G.add(g);this.boite(8,14.5,8,pa,x,S+11.2,z);{const q=this.salle,c=0x5a3a24,W=(w,h,d,m,X,Y,Z,o)=>q.boite('bois',w*k,h*k,d*k,m,x+X*k,S+Y*k,z+Z*k,{pas:3,...o});for(const a of[-1,1])for(const b of[-1,1])W(.8,20,.8,c,a*4.2,10,b*4.2);for(const h of[3.6,18.8]){for(const e of[-1,1]){W(7.6,.7,.7,c,0,h,e*4.2);W(.7,.7,7.6,c,e*4.2,h,0)}}for(const h of[8.6,13.6])for(const e of[-1,1]){W(7.6,.28,.28,c,0,h,e*4.12,{libre:1});W(.28,.28,7.6,c,e*4.12,h,0,{libre:1})}for(const e of[-1,1]){W(.28,14.5,.28,c,0,11.2,e*4.12,{libre:1});W(.28,14.5,.28,c,e*4.12,11.2,0,{libre:1})}W(10,.8,10,0x3a2416,0,.4,0);q.occ.push(x-4*k,S+4*k,z-4*k,x+4*k,S+18.4*k,z+4*k)}this.G=G;g.scale.setScalar(k);g.position.set(x*(1-k),S*(1-k),z*(1-k));halo(x,S+12*k,z,44*k)});
  // la lampe du soir : un « hachiken », large coupole de papier suspendue au-dessus des joueurs, cerclée de laque noire, la flamme dans son petit cadre. Pièce du goban : c'est elle qui l'éclaire la nuit
  {const[x,y,z]=Heure.dedans[4],g=new T.Group,H=PIECE.h-1.5-y,cp=ph(1024,256,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#d9a868');q.addColorStop(.35,'#f4d9a8');q.addColorStop(.8,'#fff3d8');q.addColorStop(1,'#ffe9c2');c.fillStyle=q;c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.strokeStyle=i%3?`rgba(255,250,236,${.08+hash(i,60)*.14})`:`rgba(140,98,52,${.05+hash(i,60)*.12})`;c.lineWidth=.6+hash(i,61);const X=hash(i,62)*w,Y=hash(i,63)*h;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+20*(hash(i,64)-.5),Y+14,X+44*(hash(i,65)-.5),Y+30*(hash(i,66)-.5));c.stroke()}for(let i=0;i<16;i++){const X=(i+.5)*w/16;c.fillStyle='rgba(96,56,22,.50)';c.fillRect(X-2.4,0,4.8,h);c.fillStyle='rgba(120,74,30,.10)';c.fillRect(X-9,0,18,h)}});cp.side=T.DoubleSide;
   const la=new T.MeshBasicMaterial({color:0x2a1710,fog:false}),br=new T.MeshBasicMaterial({color:0x6b4526,fog:false}),add=(q,m,X,Y,Z)=>{const o=new T.Mesh(q,m);o.position.set(X,Y,Z);g.add(o);return o},pr=[];for(let i=0;i<=14;i++){const t=i/14;pr.push(new T.Vector2(2.2+8.8*Math.sin(t*1.5708),6.2*Math.max(0,Math.cos(t*1.5708))**.82))}add(new T.LatheGeometry(pr.reverse(),48),cp,0,0,0);
   const to=(r,e,Y)=>{const q=add(new T.TorusGeometry(r,e,8,56),la,0,Y,0);q.rotation.x=Math.PI/2};to(11.05,.34,0);to(2.25,.24,6.2);for(const a of[0,Math.PI/2]){const q=add(new T.BoxGeometry(22,.34,.34),la,0,-.1,0);q.rotation.y=a}
   for(const a of[-1,1])for(const b of[-1,1])add(new T.BoxGeometry(.28,5.4,.28),br,a*1.7,-2.9,b*1.7);for(const h of[-.4,-5.5])for(const e of[-1,1]){add(new T.BoxGeometry(3.7,.3,.3),br,0,h,e*1.7);add(new T.BoxGeometry(.3,.3,3.7),br,e*1.7,h,0)}
   const fl=lue(new T.MeshBasicMaterial({color:0xffffff,fog:false}));fl.userData.vif=1;add(new T.SphereGeometry(1.15,20,14),fl,0,-2.7,0).scale.y=1.25;add(new T.CylinderGeometry(.9,.6,.7,16),la,0,-4.5,0);
   add(new T.CylinderGeometry(.11,.11,H-6,8),la,0,6+(H-6)/2,0);add(new T.CylinderGeometry(.75,.75,.6,14),la,0,H-.3,0);g.position.set(x,y,z);this.G.add(g);halo(x,y-1.5,z,58)}
  // lanternes suspendues : papier plissé, bagues noires, pompon
  const pl=ph(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e0a765');g.addColorStop(.5,'#fff0d2');g.addColorStop(1,'#e9b271');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<17;i++){x.fillStyle='rgba(120,70,28,.34)';x.fillRect(0,i*15.5+3,w,1.8)}x.strokeStyle='rgba(150,34,22,.85)';x.lineWidth=9;x.lineCap='round';for(const c of[64,192]){x.beginPath();x.ellipse(c,128,14,42,0,-1.9,3.9);x.stroke()}}),pr=[];for(let i=0;i<=20;i++){const v=i/20,a=Math.sin(Math.PI*v);pr.push(new T.Vector2(2.1+4.5*Math.pow(a,.62)+.10*(i%2),(v-.5)*14))}
  this.sus=[];for(const[x,y,z]of Heure.dedans.slice(2,4)){const g=new T.Group,c=(r,h,m,yy)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,18),m);o.position.y=yy;g.add(o)};g.position.set(x,y+27,z);const o=new T.Mesh(new T.LatheGeometry(pr,28),pl);o.position.y=-27;o.rotation.y=-Math.PI/2+(x<0?.45:-.45);g.add(o);c(2.5,1.3,bo2,-19.7);c(2.5,1.3,bo2,-34.3);c(.12,19,bo2,-9.6);c(.5,3.4,new T.MeshBasicMaterial({color:0xa5281c,fog:false}),-36.6);this.G.add(g);this.sus.push(g);halo(x,y,z,40)}}
 lampes(e){const l=e.la;this.est.material.color.setScalar(1+2.1*l);for(const m of this.lam){const v=m.userData.vif?2.6:1;m.color.setRGB(e.pi[0]*.54+1.25*l*v,e.pi[1]*.51+.95*l*v,e.pi[2]*.46+.56*l*v)}this.lh=l;for(const s of this.hal)s.visible=l>.15}
 // le jardin est construit : on prépare ses matières en arrière-plan, puis il apparaît
 async pret(){const p=this.pay,s=this.sc,v=this.G.visible;p.pret=0;this.he.teinterTout(this.D,true);p.heure(this.he.e);if(!s.n&&s.setBoard){/* un premier goban, jamais montré : son bois et ses effets seront prêts quand la partie s'ouvrira */await new Promise(r=>window.requestIdleCallback?requestIdleCallback(r,{timeout:1200}):setTimeout(r,60));if(!s.n){s.setBoard(9,{wood:s.wood});s.setCap([0,1,1])}}this.G.visible=this.D.visible=true;if(s.ph.ok){s.ph.taille();s.ph.chauffer();s.r.setRenderTarget(s.ph.V)}/* pas compileAsync : il s'arrête net si une matière est remplacée entre-temps, et l'on attendait quatre secondes pour rien */const a=s.r.compile(s.s,s.cam),c=new Promise(ok=>{const f=()=>{if(a&&a.forEach)a.forEach(m=>{const q=s.r.properties.get(m).currentProgram;if(!q||q.isReady())a.delete(m)});a&&a.size?setTimeout(f,10):ok()};setTimeout(f,10)});s.r.setRenderTarget(null);this.G.visible=v;this.D.visible=false;try{await Promise.race([c,new Promise(r=>setTimeout(r,4e3))])}catch(e){}p.pret=1;this.D.visible=(this.el||0)<.62;p.pas(this.t,0);s.ph.direct();s.dirty()}
 // photographie le jardin depuis le seuil : c'est lui que reflètent l'eau, les pierres et les bols
 photo(r){const c=new THREE.PerspectiveCamera(2*Math.atan(this.u.uGp.value.w)*57.29578,1.3333,1,1700),p=this.u.uGp.value,g=this.G.visible,d=this.D.visible,e=this.pay.oEau;c.position.set(p.x,p.y,p.z);c.lookAt(p.x,p.y,-500);c.updateMatrixWorld();this.G.visible=this.D.visible=true;if(!this.omb){this.omb=1;this.pay.cla.ombres(r,this.sc.s);this.pay.hauteurs(r,this.sc.s);this.pay.ombreSalle(r,this.sc.s)}e.visible=false;const o=r.getRenderTarget();this.u.uG.value=null;r.setRenderTarget(this.rt);r.render(this.sc.s,c);r.setRenderTarget(o);this.u.uG.value=this.rt.texture;e.visible=true;this.G.visible=g;this.D.visible=d;this.pris=1}
 // ce qui est loin n'est dessiné que si l'œil peut le voir
 voir(el,h){this.vol.regler(this.sc);this.G.visible=el<1;this.D.visible=el<.62&&!!this.pay.pret;this.el=el;if(this.pay.luc)this.pay.luc.material.uniforms.uH.value=h*1.6;if(this.flo)this.flo.regler(this.sc,h);else if(this.chu)this.chu.material.uniforms.uH.value=h*1.6}
 // une image d'ambiance : dt en secondes, R = demi-largeur du goban
 // le décor s'arrête : un flocon, une goutte ou une feuille ne reste jamais suspendu en l'air
 tombe(v){if(this.plu)this.plu.visible=v>.01&&this.u.uPl.value>0;if(this.flo)this.flo.u.uVi.value=v;else if(this.chu)this.chu.visible=v>.01}
 repos(){this.vie=0;this.tombe(0);if(this.sc.ph)this.sc.ph.vuJ='';this.sc.dirty()}
 pas(dt,R){const t=this.t+=dt,u=this.u;u.uT.value=t;const raf=.5+.5*Math.sin(t*.11)*Math.sin(t*.047+1);const mt=this.met;u.uV.value=(.45+.75*raf*raf)*(mt?.65+1.3*mt.ve:1);const nu=.5+.5*Math.sin(t*.083+Math.sin(t*.031)*2);const ln=u.uLa.value;/* un ciel franc, bleu ou couvert, éclaire sans varier ; seuls des nuages épars font respirer la lumière */const ep=mt?.03+.68*mt.nu*(1-mt.nu):.08;u.uN.value=(.96-ep*(1-nu))*(1-ln)+ln*(.99+.004*Math.sin(t*2.3)*Math.sin(t*.9)+.004*Math.sin(t*.7));this.hal.forEach((s,i)=>{s.material.opacity=this.lh*(.82+.015*Math.sin(t*2.1+i*2)*Math.sin(t*.8+i))});this.sus.forEach((g,i)=>{g.rotation.z=vb(t,i)*.030*u.uV.value;g.rotation.x=vb(t+3,i)*.02*u.uV.value});if(this.D.visible)this.pay.pas(t,dt);
  // en hiver, la neige alterne avec des éclaircies
  {/* ce qui tombe : ne paraît que si le temps s'écoule */const v=this.vie=Math.min(1,Math.max(0,(this.vie??0)+(this.va||1)*dt/1.2));this.tombe(v)}if(mt){this.beau=Math.max(0,1-mt.nu*1.3);if(this.chu&&this.nei)this.chu.material.uniforms.uOp.value=mt.ne?.45+.55*mt.ne:0}else if(!this.nei)this.beau=1;else{const v=Math.sin(t*.028+1.1);this.beau=Math.min(1,Math.max(0,v*2.2+.6));if(this.chu)this.chu.material.uniforms.uOp.value=1-this.beau}
  if(this.sc.pou)this.sc.pou.pas();
  if(this.D.visible)this.vol.pas(t);
  // un pétale, ou une feuille
  const p=this.pe;if(!p.on&&t>p.t0){p.on=1;p.a=hash(p.t0|0,21);p.x=(p.a<.5?-1:1)*(R+4+p.a*5);p.z=(hash(p.t0|0,23)-.5)*R*1.6}
  if(p.on){const k=t-p.t0,h=Math.max(0,19-k*2.3),m=this.pet,l=Math.min(1,h/4);m.visible=k<34;const x=p.x-9*Math.min(1,k/8.3)*Math.sign(p.x)*-.4+Math.sin(k*1.7)*2.2*l,z=p.z-16+16*Math.min(1,k/8.3)+Math.cos(k*1.3)*1.6*l;m.position.set(x,PIECE.sol+.06+h,z);m.rotation.set(-Math.PI/2+Math.sin(k*2.1)*.8*l,Math.cos(k*1.6)*.7*l,p.a*6+k*.5*l);m.material.opacity=1-Math.max(0,(k-30)/4);
   u.uP.value.set(x+(PIECE.sol+h)*u.uDi.value.x,z+(PIECE.sol+h)*u.uDi.value.y,k<30?.8+h*.05:0);if(k>34){p.on=0;p.t0=t+45+p.a*50;u.uP.value.x=999}}}
}
