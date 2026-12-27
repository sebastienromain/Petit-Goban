/* La grue du Japon (tancho), dessinée une fois pour les panneaux et une fois pour son ombre.
   Plumage : corps et bout des ailes blancs, arrière de l'aile et cou noirs, calotte rouge. En vol, le cou est tendu et les pattes traînent derrière. */
const Grue={
 // une plume : pied en (0,0), pointe arrondie en (l,0)
 plume(x,X,Y,a,l,w,f,b,ne){x.save();x.translate(X,Y);x.rotate(a);x.beginPath();x.moveTo(0,-w*.22);x.bezierCurveTo(l*.35,-w*.62,l*.80,-w*.60,l,-w*.02);x.bezierCurveTo(l*.86,w*.50,l*.35,w*.52,0,w*.22);x.closePath();x.fillStyle=f;x.fill();if(b){x.strokeStyle=b;x.lineWidth=.9;x.stroke();x.globalAlpha=ne||.35;x.lineWidth=.7;x.beginPath();x.moveTo(l*.08,0);x.quadraticCurveTo(l*.5,-w*.10,l*.95,-w*.02);x.stroke()}x.restore()},
 // une aile levée. e : épaule, c : poignet ; les rémiges s'ouvrent en éventail de a0 (vers l'arrière) à a1 (vers le haut)
 aile(x,e,c,a0,a1,k,loin){const L=(a,b,t)=>a+(b-a)*t,bl=loin?'#ded6c2':'#f7f2e4',tr=loin?'#8d8470':'#7d735f',no=loin?'#3b3a38':'#1d1d1e',P=(...q)=>this.plume(x,...q),au=t=>{const m=[L(e[0],c[0],.5)+k*9,L(e[1],c[1],.5)-k*2],u=1-t;return[u*u*e[0]+2*u*t*m[0]+t*t*c[0],u*u*e[1]+2*u*t*m[1]+t*t*c[1]]};
  // rémiges primaires, blanches : la plus longue au milieu de l'éventail
  for(let i=9;i>=0;i--){const t=i/9,a=L(a0+.16,a1,t);P(c[0]-k*2*(1-t),c[1]+k*3*(1-t),a,k*(74+34*Math.sin(.55+t*1.75)),k*13.5,bl,tr)}
  // secondaires, noires, puis tertiaires qui recouvrent la croupe
  for(let i=10;i>=0;i--){const t=i/10,p=au(t*.98);P(p[0],p[1],L(a0-.34,a0+.13,t),k*L(50,73,t),k*13,no,loin?'#55524c':'#4a4844',.6)}
  // couvertures : trois rangs d'écailles blanches
  for(const[n,l,w,d]of[[11,40,12,0],[10,27,11,1],[9,16,9,2]])for(let i=n;i>=0;i--){const t=i/n,p=au(t);P(p[0]+d*k*.8,p[1]-d*k*.6,L(a0-.30,L(a0,a1,.42),t*t),k*l*(.82+.3*t),k*w,bl,tr,.18)}
  // le bord de l'aile
  x.strokeStyle=bl;x.lineCap='round';x.lineWidth=k*6.5;x.beginPath();x.moveTo(...e);const m=au(.5);x.quadraticCurveTo(2*m[0]-(e[0]+c[0])/2,2*m[1]-(e[1]+c[1])/2,c[0],c[1]);x.stroke();x.strokeStyle=tr;x.lineWidth=.9;x.beginPath();x.moveTo(e[0]+k*3.4,e[1]);x.quadraticCurveTo(2*m[0]-(e[0]+c[0])/2+k*3.4,2*m[1]-(e[1]+c[1])/2,c[0]+k*2.6,c[1]-k*2);x.stroke()},
 // vue de côté, tête vers la droite, environ 300 de long. bas : ailes à l'horizontale ou levées
 peindre(x,pose=0){x.lineCap='round';x.lineJoin='round';
  const B=pose?{l:[[26,-5],[62,-52],-2.55,-1.02],p:[[14,-6],[4,-66],-2.92,-1.62]}:{l:[[28,-4],[70,-38],-2.42,-.72],p:[[14,-5],[-6,-58],-3.12,-1.98]};
  this.aile(x,...B.l,.90,1);
  // pattes, tendues et jointes
  x.strokeStyle='#33312e';for(const[d,w]of[[0,2.5],[4,2.2]]){x.lineWidth=w;x.beginPath();x.moveTo(-46,7+d*.6);x.quadraticCurveTo(-92,13+d,-138,12+d*1.5);x.stroke();x.lineWidth=1.3;for(const q of[-3,0,3.4]){x.beginPath();x.moveTo(-137,12+d*1.5);x.lineTo(-152,12+d*1.5+q);x.stroke()}}
  // queue courte, blanche
  for(let i=0;i<5;i++)this.plume(x,-40,1+i*1.6,Math.PI+.16-i*.09,34,10,'#f3eddd','#8a806b');
  // cou noir, d'un seul trait effilé, qui sort du corps
  x.fillStyle='#1d1d1e';x.beginPath();x.moveTo(44,-9);x.bezierCurveTo(70,-15,92,-22,121,-25);x.lineTo(123,-18.5);x.bezierCurveTo(96,-13,74,-3,46,7);x.closePath();x.fill();
  // corps
  const g=x.createLinearGradient(0,-16,0,18);g.addColorStop(0,'#fbf7eb');g.addColorStop(.6,'#f1eada');g.addColorStop(1,'#cfc5ac');x.fillStyle=g;x.strokeStyle='#7d735f';x.lineWidth=1;x.beginPath();x.moveTo(66,-11);x.bezierCurveTo(48,-19,8,-20,-22,-9);x.bezierCurveTo(-40,-3,-50,2,-54,6);x.bezierCurveTo(-34,14,4,20,30,13);x.bezierCurveTo(48,8,58,-2,66,-11);x.closePath();x.fill();x.stroke();
  x.globalAlpha=.30;x.lineWidth=.8;for(let i=0;i<16;i++){const X=-34+(i%6)*13+(i/6|0)*5,Y=1+(i/6|0)*4.6-(i%6)*1.1;x.beginPath();x.arc(X,Y,5,.3,1.9);x.stroke()}x.globalAlpha=1;
  // tête : nuque blanche, calotte rouge, long bec
  x.fillStyle='#f7f2e4';x.beginPath();x.ellipse(124,-23,9.5,5.4,-.14,0,7);x.fill();x.fillStyle='#1d1d1e';x.beginPath();x.ellipse(127,-20.6,6.5,3.2,-.14,0,7);x.fill();x.fillStyle='#c2321f';x.beginPath();x.ellipse(127,-26.4,5.6,2.6,.02,0,7);x.fill();
  x.fillStyle='#8c8560';x.beginPath();x.moveTo(132,-25.4);x.quadraticCurveTo(146,-25.6,158,-23.6);x.quadraticCurveTo(145,-21.2,132,-20.6);x.closePath();x.fill();x.fillStyle='#f3e7c0';x.beginPath();x.arc(129,-23.2,1.1,0,7);x.fill();
  this.aile(x,...B.p,1,0)}};

/* Le vol des grues, d'après les photos de tancho de Hokkaidō (Tsurui, Kushiro).
   Mesures réelles : 2,35 m d'envergure, 1,45 m du bec aux pattes, 13 à 15 m/s, un peu moins de trois battements par seconde. Elles volent
   en famille de deux ou trois, parfois à sept, en ligne oblique ou en V, de 18 à 45 m au-dessus du sol quand elles rejoignent leur rivière : à cette distance, une grue couvre deux à quatre degrés de ciel.
   Le vol est calculé en mètres, puis chaque oiseau est dessiné dans sa vraie direction, à sa vraie grandeur apparente, derrière les bambous et devant la montagne.
   Trop haut pour porter ombre dans la pièce : à trente mètres, la pénombre du soleil est déjà large de trente centimètres. */
class Vol{
 static NB=7;static R=840;static OEIL=[0,14.5,20];
 constructor(jd){const T=THREE,u=jd.u,N=Vol.NB,g=Vol.corps();this.jd=jd;this.on=0;this.t0=8;this.ib=new T.InstancedBufferAttribute(new Float32Array(N*3),3);this.ib.setUsage(T.DynamicDrawUsage);g.setAttribute('iB',this.ib);const V=v=>({value:v});
  this.u={uDe:u.uDe,uSoL:jd.pay.uS.uSoL,uSe:jd.pay.uS.uSe,uBr:V(new T.Color(0xe6ebef)),uVo:V(0)};
  const o=this.o=new T.InstancedMesh(g,new T.ShaderMaterial({uniforms:this.u,side:T.DoubleSide,vertexShader:`attribute vec3 iB;attribute vec4 aC;varying vec3 vP,vC;varying float vT;
void main(){vec3 p=position;float s=p.x<0.?-1.:1.,x=abs(p.x),a=clamp(x-.07,0.,.53),b=max(0.,x-.60);
 // l'épaule, puis le poignet, qui suit avec un temps de retard
 if(x>.07){p.x=s*(.07+a*cos(iB.x)+b*cos(iB.y));p.y+=a*sin(iB.x)+b*sin(iB.y);p.z-=b*.10*max(0.,-iB.y);}
 vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vP=w.xyz;vC=aC.rgb;vT=aC.a;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform vec3 uDe,uSoL,uBr;uniform float uSe,uVo;varying vec3 vP,vC;varying float vT;
void main(){vec3 V=normalize(vP-cameraPosition),n=normalize(cross(dFdx(vP),dFdy(vP)));n*=-sign(dot(n,V));float d=dot(n,uSoL);
 // le ciel d'en haut, la clarté qui remonte du sol, le soleil, et ce qui traverse les plumes à contre-jour
 vec3 l=mix(vec3(.40,.40,.38),vec3(.56,.66,.80),.5+.5*n.y)+vec3(1.10,1.02,.88)*uSe*(max(0.,d)*.85+vT*.48*max(0.,-d));
 gl_FragColor=vec4(mix(vC*l*uDe,uBr*.92,uVo),1.);
#include <colorspace_fragment>
}`}),N);o.frustumCulled=false;o.visible=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage)}
 // l'oiseau, en mètres : x à droite, y en haut, z vers le bec
 static corps(){const P=[],C=[],A=[.90,.90,.86],G=[.70,.72,.72],N=[.022,.022,.026],B=[.42,.36,.22],R=[.50,.035,.025],pt=(p,c,t)=>{P.push(...p);C.push(...c,t)},tr=(c,t,a,b,d)=>{pt(a,c,t);pt(b,c,t);pt(d,c,t)},q=(c,t,a,b,d,e)=>{tr(c,t,a,b,d);tr(c,t,a,d,e)};
  // le corps, le cou tendu, la tête et le bec : [z, rayon, hauteur]
  const S=[[-.33,.030,.012],[-.24,.075,.004],[-.10,.112,-.012],[.06,.120,-.016],[.17,.090,-.006],[.25,.050,.008],[.36,.031,.018],[.54,.025,.026],[.61,.028,.032],[.665,.030,.034],[.70,.012,.026],[.81,.002,.018]],n=8,k=(i,j)=>{const a=j/n*6.2832;return[Math.cos(a)*S[i][1],Math.sin(a)*S[i][1]+S[i][2],S[i][0]]};
  for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const haut=j>0&&j<3;q(i<5?A:i<8?(i===7&&haut?A:N):i===8?(haut?R:N):i===9?N:B,0,k(i,j),k(i+1,j),k(i+1,j+1),k(i,j+1))}
  // la queue, courte et blanche ; les pattes, jointes, qui dépassent
  for(let i=0;i<5;i++){const a=(i-2)*.17,b=a-.085,c=a+.085,L=.17,z=-.26;q(i%2?G:A,.6,[b*.25,.012,z],[c*.25,.012,z],[c*.62,.014,z-L*Math.cos(c)],[b*.62,.014,z-L*Math.cos(b)])}
  for(const s of[-1,1]){q(N,0,[s*.030-.008,-.030,-.20],[s*.030+.008,-.030,-.20],[s*.020+.007,-.018,-.60],[s*.020-.007,-.018,-.60]);tr(N,0,[s*.020-.014,-.018,-.585],[s*.020+.014,-.018,-.585],[s*.018,-.018,-.69]);
   // l'avant de l'aile, blanc : [x, bord d'attaque, limite des couvertures, bord de fuite]
   const W=[[.06,.150,-.02,-.215],[.22,.196,.005,-.235],[.42,.226,.03,-.215],[.60,.232,.05,-.165]];for(let i=0;i<3;i++){const[a,b,c]=W[i],[d,e,f]=W[i+1],m=.024;q(A,.5,[s*a,.030,b],[s*d,.030,e],[s*d,.046,(e+f)/2],[s*a,.046,(b+c)/2]);q(A,.5,[s*a,.046,(b+c)/2],[s*d,.046,(e+f)/2],[s*d,.034,f],[s*a,.034,c])}
   // les rémiges secondaires, noires, en dents arrondies
   for(let i=0;i<11;i++){const x=.075+i*.0485,u=(x-.06)/.54,v=u*3,j=Math.min(2,v|0),f=v-j,li=(a,b)=>a+(b-a)*f,a=li(W[j][2],W[j+1][2])+.012,b=li(W[j][3],W[j+1][3]);q(N,.05,[s*x,.034,a],[s*(x+.050),.034,a],[s*(x+.049),.022,b+.014],[s*(x+.006),.022,b])}
   // la main : une base blanche, puis neuf longues rémiges blanches qui s'écartent en doigts
   q(A,.5,[s*.60,.030,.232],[s*.76,.028,.205],[s*.74,.034,.05],[s*.60,.034,.05]);
   for(let i=0;i<9;i++){const v=i/8,a=-1.12+1.24*v**.92,L=.225+.225*Math.sin(.42+v*1.42),X=.605+.135*v**.8,Z=.055+.125*v**1.5,c=Math.cos(a),e=Math.sin(a),w=.030,p=(l,h)=>[s*(X+c*l-e*h),.032-l*.012+v*.002,Z+e*l+c*h];q(i%2?A:G,.9,p(0,-w),p(0,w),p(L*.62,w*.82),p(L*.62,-w*.70));tr(i%2?A:G,.9,p(L*.62,-w*.70),p(L*.62,w*.82),p(L,w*.05))}}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(C,4));return g}
 // un nouveau vol : il traverse le ciel, ou bien vient de loin vers la maison, dans l'échappée des bambous
 partir(t){const h=k=>hash(t|0,600+k),n=this.n=[2,2,3,3,3,4,5,7][h(0)*8|0],v=this.v=13+2*h(1),s=h(2)<.5?-1:1;this.on=1;this.t0=t;this.gr=(t*7|0)%997;
  if(h(3)<.6){const q=(h(4)-.5)*.16,z0=-300,z1=-24,loin=h(5)<.3;this.d=(z1-z0)/v;const a=[Math.tan(q)*z0*-1,z0],b=[s*(5+9*h(7)),z1];[this.a,this.b]=loin?[b,a]:[a,b];this.d=Math.hypot(b[0]-a[0],b[1]-a[1])/v;this.y=25+9*h(6)}
  else{const D=32+40*h(4)**1.5,q=(h(5)-.5)*.6,L=D*1.9;this.a=[-s*L,-D-L*q];this.b=[s*L,-D+L*q];this.d=2*L/v;this.y=Math.max(18,D*Math.tan(.36+.17*h(6)))}
  const dx=this.b[0]-this.a[0],dz=this.b[1]-this.a[1],l=Math.hypot(dx,dz);this.f=[dx/l,dz/l];this.cap=Math.atan2(dx,dz)}
 finir(t){this.on=0;this.o.visible=false;const m=this.jd.met;this.t0=t+30+hash(t|0,13)*55+(m&&(m.pl>.3||m.ne>.5)?60:0)}
 // l'aile s'abaisse amplement, et remonte d'un coup de poignet plus vif
 static aile(p){p-=Math.floor(p);return Math.cos(p<.58?Math.PI*p/.58:Math.PI*(1+(p-.58)/.42))}
 pas(t){if(!this.on){if(t>this.t0&&!this.jd.he.nuit)this.partir(t);else return}const k=(t-this.t0)/this.d;if(k>=1||k<0||this.jd.he.nuit)return this.finir(t);
  const T=THREE,o=this.o,M=this.M||(this.M=new T.Object3D),[ex,ey,ez]=Vol.OEIL,al=Math.min(1,k*this.d/1.6,(1-k)*this.d/1.6),b=this.ib.array,[fx,fz]=this.f;M.rotation.order='YXZ';let D=0;this.al=al;
  for(let i=0;i<this.n;i++){const h=j=>hash(this.gr+i*17,640+j),r=this.n>3?Math.ceil(i/2):i,c=this.n>3&&i%2?-1:1,re=r*(2.5+.5*h(0))+.35*Math.sin(t*.31+h(1)*6),la=c*r*(2.2+.4*h(2))+.35*Math.sin(t*.27+h(3)*6),
    X=this.a[0]+(this.b[0]-this.a[0])*k-fx*re-fz*la,Z=this.a[1]+(this.b[1]-this.a[1])*k-fz*re+fx*la,Y=this.y+(h(4)-.5)*1.1+.5*Math.sin(t*.37+h(5)*6)+1.5*Math.sin(k*4+1),d=Math.hypot(X,Y,Z),p=t*2.7*(1+(h(6)-.5)*.07)+r*.21+h(7)*.2,
    pl=Math.min(1,Math.max(0,Math.sin(t*.43+h(8)*6.28+r*.4)*4-2.9)),bt=1-.93*pl*pl*(3-2*pl),w=Vol.aile(p),m=Vol.aile(p-.11);D+=d/this.n;
   b[i*3]=.13+.40*w*bt;b[i*3+1]=.10+.58*m*bt;const q=Vol.R/d;M.position.set(ex+X*q,ey+(Y-1.2-.045*w*bt)*q,ez+Z*q);M.rotation.set(-.03,this.cap+.03*Math.sin(t*.5+i),.05*Math.sin(t*.41+h(9)*6));M.scale.setScalar(q);M.updateMatrix();o.setMatrixAt(i,M.matrix)}
  o.count=this.n;o.instanceMatrix.needsUpdate=this.ib.needsUpdate=true;o.visible=true;const e=this.jd.he.e,mt=this.jd.met;if(e)this.u.uBr.value.copy(e.br);this.u.uVo.value=1-Math.exp(-D/(mt?1100-900*Math.max(mt.br||0,mt.ne*.7,mt.pl*.6):1100))}
 // Un cou ne fait que six centimètres : au loin, moins d'un pixel. Le vol est donc dessiné à part, sur une petite image où chaque point est pris
 // quatre fois, puis reposé sur la photo avant son développement, derrière tout ce qui est plus près que lui
 regler(sc){const p=sc.ph&&sc.ph.ok?this.s||(this.s=new THREE.Scene):this.jd.D;if(this.o.parent!==p)p.add(this.o)}
 get la(){return this.on&&this.o.visible&&!!this.s&&this.al>.004&&this.jd.D.visible&&this.jd.G.visible}
 passe(ph){const T=THREE,r=ph.sc.r,cam=ph.sc.cam,W=ph.I.width,H=ph.I.height,N=512,P=this.P||(this.P=new T.Vector4),M=this.m4||(this.m4=new T.Matrix4);let a=1,b=1,c=-1,d=-1;M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const A=this.o.instanceMatrix.array;
  for(let i=0;i<this.n;i++){P.set(A[i*16+12],A[i*16+13],A[i*16+14],1).applyMatrix4(M);if(P.w<1)continue;const q=Math.hypot(A[i*16],A[i*16+1],A[i*16+2])*1.35/P.w,e=q*cam.projectionMatrix.elements[0],f=q*cam.projectionMatrix.elements[5];a=Math.min(a,P.x/P.w-e);c=Math.max(c,P.x/P.w+e);b=Math.min(b,P.y/P.w-f);d=Math.max(d,P.y/P.w+f)}
  const px=(v,n)=>Math.min(n,Math.max(0,(v*.5+.5)*n)),x=Math.floor(px(a,W)),y=Math.floor(px(b,H)),w=Math.ceil(px(c,W))-x,h=Math.ceil(px(d,H))-y;if(w<2||h<2)return;const k=Math.min(1,N/w,N/h),tw=Math.ceil(w*k),th=Math.ceil(h*k);
  if(!this.rt){const V=v=>({value:v});this.rt=new T.WebGLRenderTarget(N,N,{type:T.HalfFloatType,samples:4});this.c=new T.PerspectiveCamera;this.c.matrixAutoUpdate=false;this.q=new T.Scene;const g=new T.PlaneGeometry(1,1).translate(.5,.5,0),m=this.mq=new T.ShaderMaterial({uniforms:{tI:V(this.rt.texture),uR:V(new T.Vector4),uT:V(new T.Vector2),uAl:V(1),tD:V(null),tC:V(null),uC:V(0),uNF:V(null)},depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false,
   vertexShader:'uniform vec4 uR;uniform vec2 uT;varying vec2 vU,vI;void main(){vI=position.xy*uT;vU=uR.xy+position.xy*uR.zw;gl_Position=vec4(vU*2.-1.,0.,1.);}',
   fragmentShader:`uniform sampler2D tI,tD,tC;uniform float uAl,uC;uniform vec2 uNF;varying vec2 vU,vI;float l(float z){return uNF.x*uNF.y/(uNF.y-z*(uNF.y-uNF.x));}
void main(){vec4 c=textureLod(tI,vI,0.);if(c.a<.002)discard;float k=0.;vec2 h=.7*fwidth(vU);for(int i=0;i<4;i++){vec2 e=vU+h*(vec2(i&1,i>>1)-.5);k+=l(textureLod(tD,e,0.).r)<690.||uC>.5&&l(textureLod(tC,e,0.).r)<690.?0.:.25;}gl_FragColor=c*uAl*k;}`});const o=new T.Mesh(g,m);o.frustumCulled=false;this.q.add(o)}
  // la même vue, resserrée sur le vol
  const C=this.c,X=2*x/W-1,Y=2*y/H-1,sx=W/w,sy=H/h;C.matrixWorld.copy(cam.matrixWorld);C.matrixWorldInverse.copy(cam.matrixWorldInverse);C.matrixWorldAutoUpdate=false;C.projectionMatrix.set(sx,0,0,-1-X*sx,0,sy,0,-1-Y*sy,0,0,1,0,0,0,0,1).multiply(cam.projectionMatrix);
  const u=this.mq.uniforms,z=ph.u,ac=r.autoClear,ns=r.shadowMap.needsUpdate;r.shadowMap.needsUpdate=false;this.rt.viewport.set(0,0,tw,th);r.setRenderTarget(this.rt);r.setClearColor(0,0);r.autoClear=true;r.render(this.s,C);r.shadowMap.needsUpdate=ns;
  u.uR.value.set(x/W,y/H,w/W,h/H);u.uT.value.set(tw/N,th/N);u.uAl.value=this.al;u.tD.value=ph.V.depthTexture;u.uC.value=z.uM.value.x>.5&&z.uM.value.w>.5?1:0;u.tC.value=ph.J?ph.J.depthTexture:ph.V.depthTexture;u.uNF.value=z.uNF.value;r.setRenderTarget(ph.I);r.autoClear=false;r.render(this.q,C);r.autoClear=ac}
 dispose(){this.o.geometry.dispose();this.o.material.dispose();this.o.dispose();if(this.rt){this.rt.dispose();this.mq.dispose()}}
}
