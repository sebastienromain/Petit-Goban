/* L'heure du décor : aube, jour, soir, nuit. La hauteur du soleil est calculée d'après l'heure et le mois, et tout en découle :
   ciel, brume, lampe principale, reflets, papier des cloisons, lanternes. Le passage se fait en douceur, sans recompiler aucun matériau. */
class Heure{
 // hauteur du soleil en degrés, à nos latitudes (47° nord). ma : avant midi
 static soleil(d=new Date()){const y=d.getFullYear(),ete=Math.max(new Date(y,0,1).getTimezoneOffset(),new Date(y,6,1).getTimezoneOffset())>d.getTimezoneOffset()?1:0,la=Meteo.lat(),j=(d.getMonth()*30.4+d.getDate()-81)/365.25*6.2832,D=.409*Math.sin(j),L=la==null?.82:la*.01745,H=(d.getHours()+d.getMinutes()/60-12.75-ete)/12*Math.PI;return{h:Math.asin(Math.sin(L)*Math.sin(D)+Math.cos(L)*Math.cos(D)*Math.cos(H))*57.296,ma:Math.sin(H)<0,az:Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(Math.abs(L))-Math.tan(L<0?-D:D)*Math.cos(L))}}
 static force={aube:{h:3.5,ma:true,az:-1.4},jour:{h:36,ma:true,az:-.62},soir:{h:3,ma:false,az:1.4},nuit:{h:-20,ma:false,az:1.4}};
 // la saison de la lumière, de 0 au solstice d'hiver à 1 au solstice d'été, d'après la hauteur du soleil à midi. L'hiver il est bas : il traverse plus d'air,
 // sa lumière est pâle, douce, et ses ombres molles ; l'été elle est chaude, franche et contrastée
 static saison(d=new Date()){const j=(d.getMonth()*30.4+d.getDate()-81)/365.25*6.2832,s=.5+.5*Math.sin(j);return Meteo.lat()<0?1-s:s}
 saisonner(e){const s=Heure.saison(),j=1-Math.min(1,e.la),C=THREE.Color,x=(a,b)=>a+(b-a)*j;this.te=s;e.ki*=x(1,.78+.36*s);e.hi*=x(1,1.32-.46*s);e.fi*=x(1,1.20-.36*s);e.feu*=x(1,.66+.42*s);e.cl.lerp(new C(s<.5?0xeef0f4:0xffe2b4),j*Math.abs(s-.5)*.55);return e}
 // d'où vient le soleil dans la pièce, d'après sa vraie position (date, heure, latitude). Le jardin est au sud : à gauche le matin, en face à midi, à droite
 // le soir ; ombres longues en hiver et en fin de journée, courtes à midi l'été. Deux libertés seulement, pour que la lumière atteigne toujours le goban :
 // sa course est resserrée devant la baie, et tout en bas il ne descend pas sous 26 degrés, où palissade et bambous cacheraient tout
 static rayon({h,az}){const a=.66*Math.tanh(az/.9),e=Math.min(26+8*Math.log(1+Math.exp((h-26)/8)),Math.atan(Math.cos(a)/.77)*57.296)/57.296;return[25*Math.sin(a)*Math.cos(e),25*Math.sin(e),-25*Math.cos(a)*Math.cos(e)]}
 // les quatre lumières de référence. Listes : [rouge, vert, bleu] en facteur, ou couleur
 static etats(co){const ciel=co.ciel;
  return{jour:{cl:0xfff0d8,ki:2.7,di:[-13,21,-11],hc:0xfff6e8,hs:0x7a624a,hi:.75,fc:0xffe9d2,fi:.95,de:[1,1,1],pi:[1,1,1],pa:[1,1,1],ra:[1,1,1],feu:1,la:0,ci:ciel,br:co.brume,gl:[1,.93,.74,.85],et:0},
   aube:{cl:0xffc9a4,ki:2.55,di:[-17,14,-12],hc:0xf2dcdc,hs:0x6d5a50,hi:.68,fc:0xffd9cc,fi:.75,de:[1,.82,.80],pi:[.90,.77,.74],pa:[1,.80,.72],ra:[1.3,.95,.80],feu:1,la:.12,ci:['#7391c0','#efbdb6','#ffe2bd'],br:0xefd2c6,gl:[1,.80,.62,1],et:0},
   soir:{cl:0xffb878,ki:2.7,di:[15,14,-12],hc:0xffd6b4,hs:0x5e4532,hi:.60,fc:0xffc08e,fi:.70,de:[1.18,.68,.42],pi:[.92,.70,.53],pa:[1.12,.72,.44],ra:[1.7,.95,.45],feu:1,la:.35,ci:['#5673a8','#f0a06a','#ffd183'],br:0xf0bd8c,gl:[1,.66,.30,1],et:0},
   brun:{cl:0xffcb9c,ki:2.15,di:[-10,18,-14],hc:0x9a94c0,hs:0x43342c,hi:.52,fc:0xe0a898,fi:.45,de:[.30,.29,.46],pi:[.40,.33,.33],pa:[.34,.33,.50],ra:[0,0,0],feu:.35,la:.85,ci:['#22305c','#6d5480','#d98463'],br:0x5f5577,gl:[1,.50,.28,.5],et:.25},
   nuit:{cl:0xffdebc,ki:2.35,di:[-10,18,-14],hc:0x8088ac,hs:0x4a3626,hi:.52,fc:0xffd6b0,fi:.85,de:[.125,.175,.31],pi:[.155,.125,.12],pa:[.10,.12,.21],ra:[0,0,0],feu:0,la:1,ci:['#050a1b','#0e1a38','#22345c'],br:0x141f38,gl:[.5,.6,.9,.12],et:1}}}
 constructor(jd){this.jd=jd;this.sc=jd.sc;this.mode='auto';const T=THREE,V=(a,b,c)=>({value:new T.Vector3(a,b,c)});
  // De : dehors, matières simples. Dl : dehors, matières éclairées. Pi : la pièce. Pa : le papier. Lampes : position et portée
  Object.assign(jd.u,{uDe:V(1,1,1),uDl:V(1,1,1),uPi:V(1,1,1),uPa:V(1,1,1),uLa:{value:0},uFe:{value:1},uDi:{value:new T.Vector2(.619,.524)},uLo:{value:Heure.dehors.map(q=>new T.Vector4(...q))},uLi:{value:Heure.dedans.map(q=>new T.Vector4(...q))}});
  this.ref=Heure.etats({ciel:['#fff','#fff','#fff'],brume:0}).jour;addEventListener('visibilitychange',()=>this.maj());setInterval(()=>{if(!document.hidden)this.maj()},6e4)}
 static dehors=[[-49,16,-132,30],[86,8,-128,24],[20,-3,-122,14],[44,-3,-132,14],[2,-3,-131,12],[-88,17,-560,60]];
 static dedans=[[-25.5,6,-46,32],[90,9,-35,34],[-62,56,-63,26],[62,56,-63,26],[-32.5,58.5,-45.5,34]];
 // les lanternes posées sur les nattes, comme sources réelles : centre du papier, force (éclairement × distance²), demi-largeur, demi-hauteur.
 // Une ampoule de lampe de chevet dans l'andon, à 1,15 m du goban, y compte presque autant que la grande lampe suspendue à 1,90 m
 static lan=[[-25.5,4.8,-46,2768*.95,2.2,4],[90,9.3,-35,9325*.42,3.7,6.8]];static lanC=[1,.70,.40];
 // teinte d'un point : lumière générale de l'heure, plus la lueur des lampes voisines
 static glsl=(k,n)=>`uniform vec3 ${k};uniform float uLa;uniform vec4 uLx[${n}];
vec3 teinte(vec3 p){vec3 c=${k};if(uLa>.01){float s=0.;for(int i=0;i<${n};i++){vec3 d=(p-uLx[i].xyz)/uLx[i].w;float q=1.+dot(d,d);s+=1./(q*q);}s=min(s,.72);c+=uLa*s*vec3(1.35,.78,.36);}return c;}
`;
 /* les feuilles : ombre du ciel, soleil filtré par les autres feuilles, et la lumière qui les traverse à contre-jour */
 static feuille=(t,loin)=>`uniform vec3 uSoL;uniform float uSe;
vec3 feuillage(vec3 c,vec3 p){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l)*vec3(1.04,1.,.86),c,.80);vec3 V=normalize(p-cameraPosition),N=normalize(cross(dFdx(p),dFdy(p))),reb=vec3(0.);N=normalize(N*-sign(dot(N,V))+vec3((c.g-l)*4.,1.1,0.));
 float o=${loin?'1.':'min(1.35,cielN(p+N*.6,N,reb))'},s=${loin?'1.':'soleilN(p+N*.10,6)'},d=max(0.,dot(V,uSoL)),t=${(+t).toFixed(2)}*(.35+1.5*d*d*d),cire=pow(max(0.,dot(N,normalize(uSoL-V))),22.)*s*uSe*min(1.,o);
 return vec3(1.,.97,.86)*cire*min(.30,l*1.1)+c*(vec3(.36,.43,.52)*(1.65-.65*uSe)*(.12+.88*o)+(vec3(1.05,1.,.90)*uSe*1.4+.6)*reb+vec3(.62,.50,.52)*${Math.max(0,t-1).toFixed(2)}*(.5+.5*min(1.,o))+vec3(1.12,1.02,.84)*uSe*s*(.62*(.5+.5*min(1.,o))+t*vec3(${t>1.5?'1.05,.84,.86':'.95,1.12,.42'})));}
`;
 // k : 'uDe', 'uDl' ou 'uPi'
 teinter(m,k){if(m.userData.h||m.isShaderMaterial)return;m.userData.h=1;const u=this.jd.u,n=k==='uPi'?5:6,L=k==='uPi'?u.uLi:u.uLo,F=k==='uDe'?m.userData.feuille:0,E=k==='uDl',dh=E||k!=='uPi'&&m.fog!==false,av=m.onBeforeCompile,ck=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')?m.customProgramCacheKey():'';
  m.onBeforeCompile=(s,r)=>{av.call(m,s,r);s.uniforms[k]=u[k];s.uniforms.uLa=u.uLa;s.uniforms.uLx=L;if(dh)Object.assign(s.uniforms,this.jd.pay.uS);
   s.vertexShader='varying vec3 vHe;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvHe=transpose(mat3(viewMatrix))*mvPosition.xyz+cameraPosition;');
   const f=Heure.glsl(k,n);s.fragmentShader='varying vec3 vHe;\n'+(dh?Clarte.ciel+Clarte.soleil:'')+(F?Heure.feuille(F,m.userData.loin):'')+(E?'uniform vec3 uSoL;\n':'')+(/uniform float[^;]*\buLa\b/.test(s.fragmentShader)?f.replace('uniform float uLa;',''):f)+(E?Clarte.lanternes:'')+s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb=clamp(gl_FragColor.rgb,0.,60.);\n'+(F?'gl_FragColor.rgb=feuillage(gl_FragColor.rgb,vHe);':dh&&!E?'gl_FragColor.rgb*=min(1.,cielVu(vHe)*1.15)*mix(.55,1.,soleilN(vHe,6));':'')+(E?'':'gl_FragColor.rgb*=teinte(vHe);'));
   if(E)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',Clarte.lampe(m.userData.sol)).replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\niblIrradiance=vec3(0.);radiance*=min(1.,oC)*teinte(vHe);')};
  m.customProgramCacheKey=()=>'h'+k+(F||0)+(m.userData.loin?'l':'')+(dh?1:0)+ck}
 // toutes les matières d'un groupe, sauf celles qui éclairent
 teinterTout(G,dehors){G.traverse(o=>{for(const m of[].concat(o.material||[]))if(!m.userData.lueur)if(dehors)this.teinter(m,m.isMeshStandardMaterial?'uDl':'uDe');else if(!m.isMeshStandardMaterial)this.teinter(m,'uPi')})}
 // mélange deux états
 mel(a,b,k){const C=(x,y)=>new THREE.Color(x).lerp(new THREE.Color(y),k),n=(x,y)=>x+(y-x)*k,o={};for(const q in a){const x=a[q],y=b[q];o[q]=q==='ci'?x.map((c,i)=>C(c,y[i])):/^(cl|hc|hs|fc|br)$/.test(q)?C(x,y):Array.isArray(x)?x.map((v,i)=>n(v,y[i])):n(x,y)}return o}
 etat({h,ma}){const E=Heure.etats(this.jd.pay.co),L=[[-10,E.nuit],[-4,E.brun],[2.5,ma?E.aube:E.soir],[5,ma?E.aube:E.soir],[17,E.jour]];if(h<=-10)return this.mel(E.nuit,E.nuit,0);for(let i=1;i<L.length;i++)if(h<L[i][0])return this.mel(L[i-1][1],L[i][1],(h-L[i-1][0])/(L[i][0]-L[i-1][0]));return this.mel(E.jour,E.jour,0)}
 // les nuages : soleil éteint, ombres effacées, ciel gris, étoiles cachées, et les lanternes s'allument plus tôt
 voiler(e){const m=this.jd.met;if(!m)return e;const C=THREE.Color,s=Math.min(1,Math.max(0,(m.nu-.3)/.65)),k=s*s*(3-2*s),j=1-Math.min(1,e.la),p=1-.22*m.pl,lum=c=>c.r*.3+c.g*.59+c.b*.11,
   gris=(c,h)=>{const l=lum(c),n=new C(l*.86,l*.93,l*1.06).lerp(new C(0x222a38),.65);return c.clone().lerp(n.lerp(new C(h).multiplyScalar(p),j),k*.93)},x=(a,b)=>a.map((v,i)=>v*(1+(b[i]-1)*k));
  e.ci=[gris(e.ci[0],0x8f999f),gris(e.ci[1],0xaeb6ba),gris(e.ci[2],0xc6cbcb)];e.br=gris(e.br,0xbcc4c6);e.gl[3]*=1-.95*k;e.et*=1-k;e.de=x(e.de,[.74*p,.79*p,.86*p]);e.pi=x(e.pi,[.84,.87,.92].map(v=>v+(1-v)*(1-j)));e.pa=x(e.pa,[.74,.80,.88]);e.ra=e.ra.map(v=>v*(1-k));e.feu*=1-k;
  e.ki*=1-.50*k*j;e.cl.lerp(new C(0xeef2f6),k*j*.8);e.hi*=1+.22*k*j;e.la=Math.max(e.la,.42*k*j);e.k=k;return e}
 regler(m){this.mode=m||'auto';this.maj()}
 // relit l'heure et n'agit que si la lumière a changé
 maj(force){const s=Heure.force[this.mode]||Heure.soleil(),h=Math.round(Math.max(-10,Math.min(17,s.h))*2)/2,k=h+(h>-4&&h<17&&s.ma?'m':'')+(h>-4?'/'+Math.round(s.az*12)+'/'+Math.round(s.h/4):'');/* le ciel tourne : un quart de degré par minute */if(k===this.k&&!force){const a=this.jd.pay.astres;if(a&&a.maj(null,this.mode))this.sc.dirty();return}this.pas=!force&&this.k!=null&&this.md===this.mode&&Math.abs(h-this.hh)<1.1;this.k=k;this.md=this.mode;this.hh=h;const e=this.etat({h,ma:s.ma});if(e.la<.7)e.di=Heure.rayon(s);this.poser(this.voiler(this.saisonner(e)))}
 poser(e){const{sc,jd}=this,u=jd.u,p=jd.pay,V=(x,a)=>x.value.set(a[0],a[1],a[2]);this.e=e;jd.lu=(jd.lu||0)+1;this.nuit=e.la>.5;
  sc.key.color.copy(e.cl);sc.key.intensity=e.ki;sc.key.position.set(...e.di);sc.hem.color.copy(e.hc);sc.hem.groundColor.copy(e.hs);sc.hem.intensity=e.hi;sc.fil.color.copy(e.fc);sc.fil.intensity=e.fi;
  p.uS.uSe.value=1-.72*(e.k||0);V(u.uDe,e.de);V(u.uPi,e.pi);V(u.uPa,e.pa);u.uLa.value=Math.max(0,(e.la-.3)/.7);u.uFe.value=e.feu;u.uDi.value.set(-e.di[0]/e.di[1],-e.di[2]/e.di[1]);
  // les matières éclairées du jardin reçoivent aussi la lampe de la pièce : on rend au jardin sa propre lumière
  const lu=(E,c)=>{const g=x=>new THREE.Color(x)[c];return g(E.cl)*E.ki*.62+g(E.hc)*E.hi+g(E.fc)*E.fi*.45};['r','g','b'].forEach((c,i)=>u.uDl.value.setComponent(i,e.de[i]*Math.min(3,Math.max(.4,lu(this.ref,c)/lu(e,c)))));
  sc.env(e);if(sc.s.fog){sc.s.fog.color.copy(e.br);sc.s.background.copy(e.br);const m=jd.met,v=m?Math.max(m.pl*.7,m.ne*.6,m.br):0;sc.s.fog.near=230-120*v;sc.s.fog.far=900-470*v}
  if(p.heure)p.heure(e);jd.lampes(e);sc.r.shadowMap.needsUpdate=true;jd.pris=jd.omb=0;if(sc.ph)this.pas?sc.ph.suivre():sc.ph.direct();sc.dirty()}
}
