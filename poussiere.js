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
