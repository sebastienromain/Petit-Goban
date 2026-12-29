/* Goban, pierres et décor en 3D (three.js). Le décor vivant est dans jardin.js. Sans lui, le rendu se fait à la demande. */
const SZ=1.07,ST_R=.487,ST_H=.205;          // un vrai goban est un peu plus long que large ; pierres biconvexes 22 x 9 mm
// Le goban de tradition, en 19 × 19, est un bloc de 18 cm d'épaisseur pour 43 de large, sur quatre pieds d'une onzaine de centimètres.
// Les petits plateaux sont plus minces, en proportion aussi : 10 cm en 13 × 13, 6 cm (deux « sun ») en 9 × 9, moins de 3 cm (un « sun ») en 5 × 5.
// Le sol est à y = -1.9 ; le plateau et ses pierres sont dans un groupe levé de « lev », son dessus est à y = 0 dans ce groupe.
const epais=n=>(n+.76)*(.21+.204*Math.pow(Math.max(0,n-5)/14,.8)),PIEDS=.6;
const LET='ABCDEFGHJKLMNOPQRST';
const HOSHI={5:[[2,2]],7:[[3,3]],9:[[2,2],[6,2],[4,4],[2,6],[6,6]],13:[[3,3],[9,3],[6,6],[3,9],[9,9]],19:[3,9,15].flatMap(x=>[3,9,15].map(y=>[x,y]))};
const WOODS={kaya:{n:'Kaya',c:[[238,184,92],[205,136,50]],line:'#2a1a0c'},erable:{n:'Érable',c:[[243,214,168],[219,178,122]],line:'#33230f'},noyer:{n:'Noyer',c:[[176,118,70],[116,70,38]],line:'#160b04'}};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x,y){const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g);const a=hash(X,Y),b=hash(X+1,Y),c=hash(X,Y+1),d=hash(X+1,Y+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const woodCache={};
// même bruit, lu dans une table : la texture se calcule bien plus vite
const NT=new Float32Array(65536).map((_,i)=>hash(i&255,i>>8));
function nq(x,y){const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),i=X&255,k=X+1&255,j=(Y&255)<<8,l=(Y+1&255)<<8,a=NT[i|j],b=NT[k|j],c=NT[i|l];return a+(b-a)*u+(c-a)*v+(a-b-c+NT[k|l])*u*v}
const HN=new Float32Array(256).map((_,n)=>Math.pow(hash(n,17),1.5));
// cernes du bois : position u en travers (0..1), j le long du fil (0..768). Rend [cerne 0..1, nuance large]
// une année large, une année maigre : l'écart et la force des cernes changent de l'un à l'autre
function cerne(u,j){const v=u*46+(nq(u*3+7,j*.0045)*.9+nq(u*9,j*.0016+3)*.5)*3.2+nq(u*21,5)*2.6,n=Math.floor(v),r=v-n,k=.22+.95*HN[n&255],m=.5+.34*NT[(n&255)|7936];// le bois d'été fonce peu à peu, puis s'arrête net
 return[(r<m?r/m*.42:r<.9?.42+(r-m)/(.9-m)*.58:(1-r)*10)*k,nq(u*4.2,j*.0032+20)*.45]}
/* Le bloc du goban. Une seule fonction décrit le bois en tout point (X en travers, d sous la surface, Z le long du fil), et chaque face n'en est
   qu'une coupe : cernes, fibres et nuances passent donc d'une face à l'autre sans rupture. Le cœur de l'arbre est en bas à gauche, hors du bloc :
   fil presque droit sur le dessus et les côtés, arcs devant et derrière (bois de bout). */
const BISEAU=.075,retrait=d=>d<BISEAU?BISEAU-Math.sqrt(Math.max(0,BISEAU*BISEAU-(BISEAU-d)**2)):0;// arête adoucie : de combien la surface rentre à cette profondeur
const n3=(x,y,z)=>{const k=Math.floor(z),f=z-k,a=nq(x+k*37.31,y+k*91.73);return a+(nq(x+k*37.31+37.31,y+k*91.73+91.73)-a)*f*f*(3-2*f)};
const BLOCS=new Map;// les quatre derniers bois taillés
function bloc(w,n,BW,BH,Tk){const key=[w,BW,BH].join();const mem=BLOCS.get(key);if(mem){BLOCS.delete(key);BLOCS.set(key,mem);return mem}const[A,B]=WOODS[w].c,q=Math.min(90,1040/BH),V=1/BW,D=.42*BW,X0=.46*BW,C0=Math.hypot(X0,D),dens=(27+n)*V,g1=q/3.4,g2=q/10,ST=3;
 const bois=(X,d,Z)=>{const x=X*V,y=d*V,z=Z*V;let v=(Math.hypot(X+X0,D-d)-C0)*dens+20+(n3(x*2.4,y*2.4,z*.55)-.5)*3+(n3(x*8+40,y*8,z*1.1)-.5)*.8;v+=nq(v*.13,5)*3;
  const N=Math.floor(v),r=v-N,k=.25+.9*HN[N&255],m=.5+.34*NT[(N&255)|7936],ce=(r<m?r/m*.42:r<.9?.42+(r-m)/(.9-m)*.58:(1-r)*10)*k;// une année large, une année maigre ; le bois d'été fonce peu à peu, puis s'arrête net
  return ce*.38+.05+n3(X*g1,d*g1,Z*.62)*.23+n3(X*g2+9,d*g2,Z*.24)*.19+n3(x*4+7,y*4,z*.7)*.24-.23};
 const met=(O,p,t)=>{t=t<0?0:t>1?1:t;for(let z=0;z<3;z++)O[p+z]=A[z]+(B[z]-A[z])*t;O[p+3]=255},toile=(W,H,f)=>{const c=mkCanvas(W,H),x=c.getContext('2d'),I=x.createImageData(W,H);for(let j=0,p=0;j<H;j++)for(let i=0;i<W;i++,p+=4)met(I.data,p,f(i,j));x.putImageData(I,0,0);return c};
 // le long du fil le bois change lentement : trois fois moins de points suffisent
 const W=Math.ceil(BW*q),Lg=Math.ceil(BH*q/ST),h=Math.ceil(Tk*q),hb=h+16,top=toile(W,Lg,(i,j)=>bois((i+.5)/W*BW,0,(j+.5)/Lg*BH));
 // quatre bandes : devant, gauche, droite, derrière ; huit points de marge pour qu'aucune ne déteigne sur sa voisine
 const c=toile(W,hb*4,(i,j)=>{const k=j/hb|0,d=Math.min(h-.5,Math.max(0,j-k*hb-7.5))/q,rt=retrait(d);if(k===0||k===3)return(bois((i+.5)/q,d,k?rt:BH-rt)-.3)*1.5+.34;return i>Lg+8?.4:bois(k===1?rt:BW-rt,d,Math.min(BH,(i+.5)/q*ST))});
 /* un vieux goban bien entretenu : avec les années le kaya passe de la paille au miel ambré, et le bois de bout, qui boit la lumière et l'huile
    des mains, vire plus vite et plus chaud que les côtés de fil (gobans Meiji et Shōwa en photo) */
 {const y=top.getContext('2d'),x=c.getContext('2d'),v=(x,s,a,b,w,h)=>{x.globalCompositeOperation='multiply';x.fillStyle=s;x.fillRect(a,b,w,h);x.globalCompositeOperation='source-over'};v(y,'rgb(253,240,208)',0,0,W,Lg);v(x,'rgb(255,247,230)',0,0,W,hb*4);for(const b of[0,3]){v(x,w==='kaya'?'rgb(248,226,191)':'rgb(246,210,152)',0,b*hb,W,hb);
  // des plages plus ambrées, comme bues par le bois
  const m=mkCanvas(96,48),o=m.getContext('2d'),I=o.createImageData(96,48);for(let j=0,p=0;j<48;j++)for(let i=0;i<96;i++,p+=4){const g=n3(i*.055+b*7,j*.075,2.3)*.62+n3(i*.17,j*.21+b,6.1)*.38,t=Math.min(1,Math.max(0,(g-.42)*2.6));I.data.set([244,204,138,96*t*t*(3-2*t)],p)}o.putImageData(I,0,0);x.globalCompositeOperation='multiply';x.drawImage(m,0,b*hb,W,hb);x.globalCompositeOperation='source-over'}}
 // patine des flancs : plus sombres vers le bas et aux endroits où l'on saisit le bloc, arête du haut polie par les manches
 {const S=64,x=c.getContext('2d');for(let b=0;b<4;b++){const L=b===0||b===3?W:Lg,m=mkCanvas(S*2,S),y=m.getContext('2d'),I=y.createImageData(S*2,S);for(let j=0,p=0;j<S;j++)for(let i=0;i<S*2;i++,p+=4){const u=i/S/2,v=j/S,g=n3(u*7+b*9,v*3,3.3)*.65+n3(u*24,v*7+b*5,7.7)*.35,co=Math.max(0,1-Math.min(u,1-u)*11),ma=Math.exp(-Math.pow((u-.5)*3.4,2))*Math.max(0,1-v*1.6);I.data.set([104,60,10,255*Math.min(.24,Math.max(0,(g-.42)*.34)+v*v*.08+co*.07+ma*.06)],p)}y.putImageData(I,0,0);x.drawImage(m,0,b*hb+7.5,L,h);
  // coulures anciennes et frottements dans le sens du fil
  for(let i=0;i<7;i++){const X=hash(i+b*9,70)*L,l=h*(.2+hash(i,71+b)*.5),y0=b*hb+7.5+hash(i,72+b)*h*.4;x.fillStyle=`rgba(${i%3?'74,38,12':'255,228,184'},${.015+hash(i,73+b)*.025})`;x.beginPath();x.ellipse(X,y0+l/2,q*(.03+hash(i,74)*.10)*(b%3?1/ST:1),l/2,0,0,7);x.fill()}
  for(let i=0;i<9;i++){const X=hash(i+b*13,75)*L,e=b%3?1/ST:1,r=q*(.10+hash(i,76+b)*.5);x.fillStyle=`rgba(255,226,178,${.05+hash(i,77)*.08})`;x.beginPath();x.ellipse(X,b*hb+8+q*.02,r*e,q*(.012+hash(i,78)*.02),0,0,7);x.fill()}}}
 // arêtes et flancs : quelques chocs et de fines rayures
 {const x=c.getContext('2d');for(let i=0;i<16;i++){const b=i%4,ar=i%4<3||i%3<2,L=b===0||b===3?W:Lg,X=(.04+.92*hash(i,90))*L,d=ar?.02+hash(i,91)*.09:.2+hash(i,91)*(Tk-.4),Y=b*hb+7.5+d*q,r=q*(.012+hash(i,92)*(ar?.030:.018));if(ar||i%2){const e=b===0||b===3?1:1/ST;x.fillStyle=`rgba(84,44,14,${.07+hash(i,93)*.11})`;x.beginPath();x.ellipse(X,Y,r*1.5*e,r*.7,0,0,7);x.fill();x.fillStyle='rgba(255,236,200,.10)';x.beginPath();x.ellipse(X,Y+r*.7,r*1.2*e,r*.35,0,0,7);x.fill()}else{x.strokeStyle=`rgba(${hash(i,94)<.5?'255,236,200':'84,44,14'},${.06+hash(i,95)*.09})`;x.lineWidth=.8;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(hash(i,96)-.5)*q*1.6,Y+(hash(i,97)-.5)*q*.7);x.stroke()}}}
 const F={key,top,c,W,h,hb,l:[q/W,q/ST/W]};BLOCS.set(key,F);if(BLOCS.size>4)BLOCS.delete(BLOCS.keys().next().value);return F}
// pose ces bandes sur le bloc : chaque triangle reçoit celle de son côté. L'arête reçoit une normale arrondie, pour que la lumière tourne sans cassure
// du dessus vers le flanc, et le flanc un peu de la clarté que lui renverraient les nattes.
function poseBloc(g,F,Tk,BW,BH,bv){const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,H=F.hb*4,C=new Float32Array(p.count*3).fill(1);for(let i=0;i<p.count;i+=3){const nx=n.getX(i)+n.getX(i+1)+n.getX(i+2),ny=n.getY(i)+n.getY(i+1)+n.getY(i+2),cap=Math.abs(nx)+Math.abs(ny)<.01,s=Math.abs(nx)>Math.abs(ny)?(nx<0?1:2):ny>0?3:0;for(let j=i;j<i+3;j++){const d=Math.min(Tk,Math.max(0,Tk-bv-p.getZ(j))),l=s%3?BH/2-p.getY(j):p.getX(j)+BW/2;u.setXY(j,l*F.l[s%3?1:0],1-(s*F.hb+8+d/Tk*F.h)/H);
  if(cap)continue;const a=Math.max(0,1-d/bv)-Math.max(0,1-(Tk-d)/bv),b=Math.sqrt(Math.max(0,1-a*a));n.setXYZ(j,s===1?-b:s===2?b:0,s===3?b:s===0?-b:0,a);C.set([1+.55*b*b,1+.64*b*b,1+.8*b*b],j*3)}}g.setAttribute('color',new THREE.BufferAttribute(C,3));u.needsUpdate=n.needsUpdate=true}
function woodCanvas(k){if(woodCache[k])return woodCache[k];const S=768,c=mkCanvas(S,S),x=c.getContext('2d'),I=x.createImageData(S,S),D=I.data,[A,B]=WOODS[k].c;
 // veines droites (masame) : anneaux serrés, légèrement ondulés, plus une fibre très fine
 for(let j=0;j<S;j++){for(let i=0;i<S;i++){const u=i/S;
  const[ring,big]=cerne(u,j),fib=nq(i*.9,j*.022)*.34+nq(i*.35,j*.008+9)*.3;let t=Math.min(1,Math.max(0,ring*.42+fib*.62+big*.5-.18));
  const p=(j*S+i)*4;D[p]=A[0]+(B[0]-A[0])*t;D[p+1]=A[1]+(B[1]-A[1])*t;D[p+2]=A[2]+(B[2]-A[2])*t;D[p+3]=255}}
 x.putImageData(I,0,0);return woodCache[k]=c}

// carte de normales tirée d'un champ de hauteur répétable (0..1)
function normalCanvas(H,S,k){const c=mkCanvas(S,S),x=c.getContext('2d'),I=x.createImageData(S,S),D=I.data;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const a=(H[j*S+(i+S-1)%S]-H[j*S+(i+1)%S])*k,b=(H[((j+1)%S)*S+i]-H[((j+S-1)%S)*S+i])*k,l=1/Math.hypot(a,b,1),q=(j*S+i)*4;D[q]=127.5+a*l*127.5;D[q+1]=127.5+b*l*127.5;D[q+2]=127.5+l*127.5;D[q+3]=255}x.putImageData(I,0,0);return c}

function drawMark(kind,ac){const c=mkCanvas(128,128),x=c.getContext('2d');x.translate(64,64);x.lineWidth=11;x.lineCap='round';const circ=(r)=>{x.beginPath();x.arc(0,0,r,0,7)};
 const[k,t]=kind.split(':');
 if(k==='hl'){circ(44);x.fillStyle=ac+'55';x.fill();x.strokeStyle=ac;x.stroke()}
 else if(k==='lib'){circ(19);x.fillStyle=ac;x.fill();x.lineWidth=5;x.strokeStyle='#fff';x.stroke()}
 else if(k==='on'){circ(48);x.lineWidth=15;x.strokeStyle=ac;x.stroke()}
 else if(k==='last'){circ(26);x.lineWidth=9;x.strokeStyle=ac;x.stroke()}
 else if(k==='good'){circ(50);x.fillStyle='#1d9a63';x.fill();x.strokeStyle='#fff';x.lineWidth=13;x.beginPath();x.moveTo(-22,2);x.lineTo(-6,19);x.lineTo(24,-17);x.stroke()}
 else if(k==='bad'){circ(50);x.fillStyle='#d53a2c';x.fill();x.strokeStyle='#fff';x.lineWidth=13;x.beginPath();x.moveTo(-18,-18);x.lineTo(18,18);x.moveTo(18,-18);x.lineTo(-18,18);x.stroke()}
 else if(k==='tb'||k==='tw'){x.fillStyle=k==='tb'?'#16181a':'#fbf8f0';x.strokeStyle=k==='tb'?'#fbf8f0':'#16181a';x.lineWidth=5;x.beginPath();x.rect(-23,-23,46,46);x.fill();x.stroke()}
 else if(k==='ch'||k==='ch2'){const r=k==='ch'?50:31;x.beginPath();x.moveTo(0,-r);x.lineTo(r,0);x.lineTo(0,r);x.lineTo(-r,0);x.closePath();x.fillStyle='#f2b632';x.fill();x.lineWidth=k==='ch'?8:6;x.lineJoin='round';x.strokeStyle='#5a3405';x.stroke();if(k==='ch'){x.fillStyle='#3a2204';x.font='700 44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('2',0,3)}}
 else if(k==='dead'){x.lineWidth=15;x.strokeStyle='#d53a2c';x.beginPath();x.moveTo(-30,-30);x.lineTo(30,30);x.moveTo(30,-30);x.lineTo(-30,30);x.stroke()}
 else if(k==='lab'){circ(52);x.fillStyle='#fff';x.fill();x.lineWidth=7;x.strokeStyle=ac;x.stroke();x.fillStyle='#16181a';x.font='700 66px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,0,5)}
 return c}

/* géométrie de saisie commune 2D / 3D */
class PickBase{
 // toucher = jouer ; glisser = tourner ; appui long puis glisser = viser ; deux doigts = zoomer, pivoter, déplacer
 bindPointer(el){const P=new Map;let st=null,pin=null,lp=0;
  const stop=()=>{clearTimeout(lp);lp=0};
  el.addEventListener('contextmenu',e=>e.preventDefault());
  const leve=()=>{clearTimeout(this.dgt);this.dgt=setTimeout(()=>{this.doigt=0;this.dirty()},40)};
  el.addEventListener('pointerdown',e=>{clearTimeout(this.dgt);this.doigt=1;this.dgT=performance.now();/* jamais plus d'une seconde, même si le navigateur oublie de dire que le doigt est parti */this.dgt=setTimeout(()=>{this.doigt=0;this.dirty()},900);this.spin(0,0);try{el.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,[e.clientX,e.clientY]);stop();
   if(P.size===2){st=null;this.ghost(null);pin=this.pinch0(P);return}
   if(P.size>1)return;const s=st={x:e.clientX,y:e.clientY,t:e.pointerType,b:e.button,mv:0,aim:0,vx:0,vy:0,tm:0,nul:this.presser()};
   if(s.t!=='mouse'&&!s.nul)lp=setTimeout(()=>{if(st===s&&!s.mv){s.aim=1;this.hover({clientX:s.x,clientY:s.y})}},280);
   // appui long à côté du goban : un menu, si l'application en veut un
   if(this.onLong&&!s.nul&&!s.b)s.lg=setTimeout(()=>{const o=P.get(e.pointerId);if(st===s&&!s.mv&&P.size===1&&o&&Math.hypot(o[0]-s.x,o[1]-s.y)<9&&!this.pick({clientX:s.x,clientY:s.y})&&this.onLong()){s.nul=1;this.ghost(null)}},620)});
  el.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)){if(e.pointerType==='mouse')this.hover(e);return}
   const o=P.get(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);
   if(P.size===2&&pin){this.pinch(P,pin);return}
   if(!st)return;if(st.aim){this.hover(e);return}
   if(!st.mv){if(Math.hypot(e.clientX-st.x,e.clientY-st.y)<8)return;st.mv=1;this.doigt=2;stop();this.ghost(null)}
   const dx=e.clientX-o[0],dy=e.clientY-o[1];if(st.b===2||e.shiftKey){this.pan(dx,dy);return}
   st.vx=st.vx*.5+dx*.5;st.vy=st.vy*.5+dy*.5;st.tm=e.timeStamp;this.orbit(dx,dy);this.onOrbit()});
  const end=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);if(!P.size)leve();stop();if(P.size<2)pin=null;const s=st;st=null;if(s)clearTimeout(s.lg);if(!s||e.type==='pointercancel'){this.ghost(null);return}
   if(s.mv){if(e.timeStamp-s.tm<60&&s.b!==2)this.spin(s.vx,s.vy);return}if(s.b||s.nul)return;
   const p=this.pick(e);this.ghost(null);if(p)this.onTap(p[0],p[1],s.t!=='mouse'&&!s.aim);else if(!s.aim||s.t!=='mouse')this.onVide(this.bol(e))};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('pointerleave',e=>{if(!P.size)this.ghost(null)});
  el.addEventListener('wheel',e=>{e.preventDefault();this.zoom(Math.exp(Math.max(-240,Math.min(240,e.deltaY*(e.deltaMode===1?33:e.deltaMode?400:1)))*.001))},{passive:false})}
 hover(e){if(this.arr)return;const p=this.pick(e);this.ghost(p&&this.canGhost(p[0],p[1])?p:null)}
 presser(){return false}arrivee(){}
 canGhost(){return false}bol(){return false}onVide(){}onTap(){}onOrbit(){}spin(){}onLand(){}onCap(){}
 pinch0(P){const[a,b]=[...P.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,r:Math.atan2(b[1]-a[1],b[0]-a[0])}}
 pinch(P,s){const n=this.pinch0(P);this.zoom(s.d/n.d);let t=n.r-s.r;t-=Math.round(t/6.2832)*6.2832;this.twist(t);this.onOrbit();this.pan(n.x-s.x,n.y-s.y);Object.assign(s,n)}
 orbit(){}twist(){}pan(){}zoom(){}
}

// tas de pierres : positions issues d'une simulation physique, sans aucun recouvrement (x y z puis quaternion, en millièmes).
// bol noir, bol blanc, couvercle (les prisonniers s'y posent dans l'ordre, chaque quantité est donc juste)
const TAS=['1457 1106 -1396 -962 -9 -271 33,-762 1106 732 -2 183 -33 982,644 1106 1594 -23 105 14 994,1912 1119 -459 -155 -22 -983 99,-1693 1107 -908 34 95 12 995,130 1106 -61 33 -208 9 978,966 1109 509 6 100 50 994,-1153 1113 -1714 33 -103 -60 992,-304 1106 -1324 8 -1 -29 1000,556 1106 -1965 5 -31 -30 999,-812 1106 -433 2 483 -27 875,568 1107 -942 -6 -96 -37 995,1259 1216 -386 -116 7 288 951,-2045 1252 916 370 10 851 372,-1564 1107 200 9 -151 -26 988,173 1193 842 15 -199 49 979,1608 1106 1278 -23 46 24 998,-290 1390 -809 98 -266 -133 950,-2182 1303 -256 -147 106 428 886,-516 1106 1726 23 265 -27 964,713 1443 198 -84 -170 72 979,-571 1444 1277 -55 -43 18 997,-516 1383 36 97 -41 -31 994,166 1402 1781 31 -95 86 991,-156 1584 528 41 -153 -106 982,969 1423 -1584 123 -139 73 980,86 1574 -459 85 -93 -249 960,-404 1428 2288 601 -27 52 797,-1539 1425 791 85 739 -110 659,-1314 1443 -662 19 -422 -25 906,1170 1410 1130 22 -176 109 978,988 1504 -636 -93 123 124 980,-184 1392 -2367 -668 254 -257 651,1813 1429 -1064 18 229 -80 970,-1039 1645 679 -105 135 -155 973,2124 1195 474 416 2 -867 275,456 1566 -1322 138 115 230 956,-487 1854 1113 53 49 -71 995,504 1642 1065 3 73 -24 997,1765 1426 312 -201 -194 -864 419,-930 1780 -902 21 -127 -77 989,1005 1623 1834 665 259 -665 218,144 1833 1736 114 -4 -20 993,768 1862 -696 10 -63 144 988,-535 1415 -1741 -102 -562 108 814,-773 1798 45 -103 62 61 991,-1537 1723 -36 32 15 384 923,211 1841 89 531 -75 830 156,-285 1829 -1436 46 299 -154 941,-1272 1266 1722 107 280 375 877,1492 1750 364 311 -477 -324 -756,-771 2105 -524 34 40 -91 994,154 2049 -758 -28 163 73 983,1107 1913 92 885 165 -383 208,-1159 2108 504 121 321 17 939,961 1934 1046 2 319 -254 913,590 2188 190 -5 -9 24 1000,2269 1610 -200 361 704 -317 523,1856 1591 1219 182 92 -359 911,1190 2270 853 113 333 -196 915,-1940 1539 -1014 -252 189 252 915,-882 2003 1795 887 -179 59 421,590 1622 -2118 -353 719 -221 556,860 2333 -501 -132 99 -87 982,1307 1806 -1487 76 80 -97 989,201 2106 -1757 -70 177 41 981,-78 2252 480 133 -130 268 945,-783 2248 1195 21 29 55 998,-1120 1599 -1849 -197 132 206 949',
'491 1106 113 -34 -79 -11 996,-1299 1106 -800 -998 35 53 -14,-1165 1107 584 20 125 -7 992,-629 1106 1556 -13 196 -37 980,-2058 1120 -177 87 -98 990 45,636 1106 1124 -13 15 30 999,-430 1106 -250 25 -134 15 991,1403 1106 -351 -32 -106 -17 994,1523 1106 631 34 -156 8 987,-239 1115 700 -12 13 -76 997,-65 1106 -1261 20 31 -29 999,1163 1411 241 -14 -161 81 984,211 1106 2044 -36 -181 -10 983,327 1418 773 -49 -207 42 976,-1458 1373 -185 89 -64 -59 992,4 1378 1556 -134 -180 10 974,-2055 1220 544 303 -260 900 172,-1529 1139 1366 33 416 154 896,1049 1180 1791 198 72 -141 967,444 1300 -763 104 -1 5 995,607 1120 -1995 109 -210 3 972,1018 1117 -1220 83 9 -36 996,-1762 1516 793 -397 60 908 123,-889 1438 1051 -6 31 -88 996,-774 1376 -891 -12 45 -96 994,-468 1453 207 -21 -320 -47 946,1712 1276 1214 258 -680 -317 609,-594 1142 -1959 -77 -147 144 975,1483 1420 -781 -109 -51 17 993,2187 1355 -812 -162 74 -814 553,-235 1700 1270 -108 192 11 975,-1424 1720 160 94 102 -177 974,455 1532 17 -127 -20 72 989,-137 1590 -667 92 -164 -17 982,-73 1817 16 -15 116 63 991,-906 1813 759 -96 -130 -71 984,-1170 1419 1807 337 -24 64 939,1038 1630 1348 -84 275 16 958,49 1451 -1783 23 -156 -126 979,544 1842 952 -113 -162 21 980,2081 1192 53 -32 69 -267 961,-1332 1196 -1608 -146 -111 235 955,2056 1521 584 222 -595 -334 697,-820 1622 -1571 -96 -129 -188 969,776 1690 -629 -76 56 -19 995,1539 1391 -1787 -271 277 -621 681,831 1516 -1584 -74 -335 -53 938,-348 2039 790 11 45 -143 989,-235 1846 -1539 67 -124 -45 989,1737 1788 -1100 54 -261 -1 964,940 1909 191 -6 -118 -33 992,-904 1757 -576 -804 54 -555 208,457 1538 2114 250 -30 -190 949,-659 2044 -96 225 -118 227 940,1685 1551 1676 604 185 -263 729,54 2031 1876 25 129 60 990,682 1922 -1348 56 -76 52 994,1739 1700 -139 54 -204 -97 973,-1894 1348 -976 -161 -57 264 949,371 2187 570 20 -189 -9 982,-1889 1980 900 199 -41 115 972,-2124 1606 -333 251 -750 58 609,-1199 2130 315 -24 304 64 950,1237 2045 -746 104 35 -15 994,-1571 1886 -1297 -137 415 800 411,-192 2344 1364 17 -88 44 995,-2 2038 -971 154 203 32 966,313 2180 -422 114 -50 -122 985,965 2297 -34 -83 81 -108 987,-780 2121 -1340 -52 162 160 972,-1352 2151 -459 -312 232 197 900,1432 1898 1014 -144 41 -136 979',
'1023 575 125 -25 -4 26 999,23 587 -1139 89 1 11 996,-679 574 504 -9 1 -54 998,-947 576 -437 38 -41 -19 998,871 628 -794 -31 -2 -82 996,410 582 1032 -65 -5 7 998,330 658 -25 -347 -142 -891 256,-1347 783 406 -122 3 206 971,-531 718 1230 145 4 -213 966,-342 747 -335 165 11 -403 900,1513 898 30 -169 -29 -90 981,-846 804 -1125 -196 65 -356 911,1206 771 863 78 23 -24 996,1290 922 -816 -159 -90 -307 934,176 888 1495 237 53 193 951,112 887 545 72 -5 218 973,-1450 902 -447 87 -8 57 995,-500 1162 128 466 48 -275 840,460 888 -1442 -113 33 -215 970,645 1229 949 -25 47 -242 969,-290 1152 -1300 -88 -8 211 973,-1093 1291 -518 77 5 -158 984,276 989 -508 -135 -1 16 991,-1263 1062 1127 452 -192 265 829,-361 1072 1653 491 2 156 857,1598 1122 834 90 -242 -100 961,972 1239 73 -112 -25 224 968,438 1343 -719 -189 12 -111 976,-1584 1152 378 -195 -121 270 935,-504 1171 905 -205 -52 -140 967,-227 1483 282 217 -193 -414 863,-161 1595 1155 -137 -40 10 990,674 1562 197 25 -28 252 967,-1788 1327 -235 -36 116 506 854,1009 1115 1627 749 80 -400 522,-1103 1622 641 -48 27 -239 970,-1077 1684 -287 16 -20 -116 993,1043 1163 -1491 -440 190 -486 731,450 1457 -1319 -363 -159 -245 885,-361 1534 -889 76 6 162 984,1654 1214 -403 -208 -106 -416 879,1321 1553 -936 -563 -14 -39 826,1017 1525 1161 -108 -18 -152 982,172 1815 -435 35 -55 -62 996,788 1885 -1263 -169 -13 -50 984,476 1832 598 133 103 362 917,1037 1870 -322 -254 -15 -134 958,-727 1912 851 -45 -5 -137 990,-732 2000 -57 205 -123 -428 872,-994 1134 -1644 -157 257 9 954,-1080 1566 -1294 -38 48 105 993,-463 1944 -1064 -34 107 65 992,-33 2066 323 96 -44 142 984,439 1925 1353 130 -25 -2 991,566 2230 -594 9 -3 139 990,1670 1527 491 -40 83 -142 986,569 2333 993 -53 0 -82 995,1345 1954 600 83 -88 115 986,-367 2203 1157 148 -5 -72 986,1094 2329 230 -3 -4 -28 1000'].map(t=>t.split(',').map(q=>q.split(' ').map(v=>v/1000)));
const poser=(o,q)=>{o.position.set(q[0],q[1],q[2]);o.quaternion.set(q[3],q[4],q[5],q[6]).normalize();o.updateMatrix()};
/* un pied, d'après photo : le fruit du gardénia (kuchinashi). Un col à huit pans, un étranglement, puis un bulbe aux arêtes vives
   qui s'effile jusqu'à une pointe d'à peine deux centimètres, brunie par le sol. [hauteur, rayon, creux des pans, teinte] */
// Le profil, relevé sur la photo d'un pied de maître : [hauteur depuis le bloc, rayon de l'arête, creux des pans, clarté]. Le calice aux flancs droits se referme
// sur un col étroit ; huit petites lèvres de pétales s'en échappent, puis vient le fruit, rond d'épaules et qui file vers une pointe à peine coupée
const PIED=[[0,1,.035,.80],[.02,1,.04,.93],[.10,1.005,.055,1],[.19,1.005,.075,1],[.25,.995,.09,1],[.30,.955,.105,.98],[.335,.885,.115,.95],[.365,.785,.115,.90],[.393,.655,.10,.82],[.418,.50,.075,.70],[.438,.375,.045,.58],[.455,.300,.02,.50],[.472,.272,.01,.47],[.490,.268,.01,.48],[.500,.290,.012,.50],[.508,.345,.03,.55],[.5145,.435,.06,.66],[.5195,.515,.085,.80],[.5235,.540,.095,.90],[.5275,.525,.09,.78],[.531,.490,.065,.58],[.535,.515,.055,.60],[.541,.625,.065,.74],[.550,.755,.085,.88],[.563,.865,.10,.96],[.582,.945,.112,1],[.607,.990,.12,1.02],[.642,1.005,.125,1.02],[.70,.985,.125,1.01],[.757,.925,.122,.99],[.813,.83,.115,.92],[.868,.695,.10,.85],[.915,.54,.078,.76],[.950,.41,.055,.67],[.976,.31,.03,.59],[.992,.25,.012,.53],[1,.215,0,.48]];
// chaque pan est une gouge : creusé en arc d'une arête à l'autre
function panPied(r,q,a){const A=Math.PI/4,f=Math.floor(a/A),s=a/A-f,b=f*A,c=b+A,m=b+A/2,d=r*q*4*s*(1-s);return[r*(Math.cos(b)*(1-s)+Math.cos(c)*s)-Math.cos(m)*d,r*(Math.sin(b)*(1-s)+Math.sin(c)*s)-Math.sin(m)*d]}
function piedGeo(){const S=[0,.045,.19,.5,.81,.955],K=S.length,N=8*K,P=[],v=[],u=[],k=[],ix=[],n=PIED.length;
 for(let i=0;i<n;i++){P.push(PIED[i]);if(i<n-1&&i>1){const a=PIED[i-1],b=PIED[i],c=PIED[i+1],d=PIED[Math.min(n-1,i+2)];P.push(b.map((x,j)=>j?(9*(x+c[j])-a[j]-d[j])/16:(x+c[j])/2))}}P.push([1,0,0,.5]);
 P.forEach(([h,r,q,t])=>{for(let j=0;j<=N;j++){const s=S[j%K],a=((j/K|0)+s)*Math.PI/4,[x,z]=panPied(r,q,j===N?0:a),l=t*(1-.07*4*s*(1-s));v.push(x,-h,z);u.push(j/N===1?1:a/6.283185,1-h);k.push(l,l*(.94+.06*t),l*(.86+.14*t))}});
 const W=N+1;for(let i=0;i<P.length-1;i++)for(let j=0;j<N;j++){const a=i*W+j,b=a+1,c=a+W,d=c+1;ix.push(a,b,c);if(i<P.length-2)ix.push(b,d,c)}
 const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.setIndex(ix);g.computeVertexNormals();
 // la couture du tour : même direction des deux côtés
 const o=g.attributes.normal;for(let i=0;i<P.length;i++){const a=i*W,b=a+N,x=o.getX(a)+o.getX(b),y=o.getY(a)+o.getY(b),z=o.getZ(a)+o.getZ(b),l=Math.hypot(x,y,z)||1;o.setXYZ(a,x/l,y/l,z/l);o.setXYZ(b,x/l,y/l,z/l)}return g}
// le bois du pied : taillé dans la masse, il montre partout les mêmes cernes, que la gouge découvre en ogives sur les pans et en ronds sous la pointe
const PIEDS_B={};
function piedBois(w){if(PIEDS_B[w])return PIEDS_B[w];const L=768,H=512,c=mkCanvas(L,H),x=c.getContext('2d'),I=x.createImageData(L,H),D=I.data,[A,B]=WOODS[w].c;
 for(let j=0,p=0,i=0;j<H;j++){const h=(j+.5)/H;while(i<PIED.length-2&&PIED[i+1][0]<h)i++;const a=PIED[i],b=PIED[i+1],f=(h-a[0])/(b[0]-a[0]),r=a[1]+(b[1]-a[1])*f,q=a[2]+(b[2]-a[2])*f,y=h*2.56;
  for(let k=0;k<L;k++,p+=4){const[X,Z]=panPied(r,q,(k+.5)/L*6.283185);let v=Math.hypot(X+1.75+y*.045,Z+.85-y*.03)*15.5+(n3(X*1.6+5,y*.7,Z*1.6)-.5)*2.6+(n3(X*5+9,y*1.6,Z*5)-.5)*.55;
   const N=Math.floor(v),e=v-N,g=.35+.75*HN[N&255],m=.5+.34*NT[(N&255)|7936],ce=(e<m?e/m*.42:e<.9?.42+(e-m)/(.9-m)*.58:(1-e)*10)*g;
   let t=ce*.46+.04+n3(X*26,y*2.2,Z*26)*.20+n3(X*3+7,y*.8,Z*3)*.22-.18;t=t<0?0:t>1?1:t;for(let z=0;z<3;z++)D[p+z]=A[z]+(B[z]-A[z])*t;D[p+3]=255}}
 x.putImageData(I,0,0);return PIEDS_B[w]=c}
// Ce que pèse le goban. Un grand 19 × 19 (43 × 46 × 18 cm de kaya) fait 20 à 25 kg : 60 newtons par pied, sur une pointe large comme un pouce. La norme des
// tatamis (JIS A 5901) admet 5 mm d'écrasement pour 200 newtons sur un poinçon de 25 mm : cela fait ici deux millimètres le premier jour, et cinq avec les années.
// a : rayon du contact, x : distance au bord. Un creux serré contre le bois, puis une cuvette très douce qui s'éteint en quelques centimètres.
// La pente reste partout plus douce que celle du bois : la pointe est posée au fond, entière, jamais enfouie
const TASSE=(x,a)=>x<=0?1:.55*Math.exp(-x/(1.2*a))+.45*Math.exp(-(x*x)/(26*a*a));
// la photo lisse elle-même ses bords : l'écran n'a alors pas besoin d'un second lissage, qui coûterait quatre fois sa mémoire
function SceneFine(){try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return false;const k=!!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float')),x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();return k}catch(e){return false}}
class Scene3D extends PickBase{
 constructor(cv){super();this.cv=cv;const T=THREE,r=this.r=new T.WebGLRenderer({canvas:cv,antialias:!SceneFine(),stencil:false,powerPreference:'high-performance'});
  // sur téléphone, une texture se lit par défaut en demi-précision : la profondeur, arrondie, hachait les ombres en bandes et brouillait la reconstruction
  // en mouvement. On demande donc partout la pleine précision (three ne le fait de lui-même qu'à partir de versions plus récentes)
  {const g=r.getContext(),o=g.shaderSource;g.shaderSource=(s,t)=>o.call(g,s,t.replace(/precision (highp|mediump) int;/,m=>m+'\nprecision highp sampler2D;\nprecision highp samplerCube;'))}
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.02;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;
  // du plus proche au plus lointain : ce qui est caché n'est pas calculé
  r.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id);
  this.s=new T.Scene;this.tb=new T.Group;this.lev=0;this.s.add(this.tb);this.cam=new T.PerspectiveCamera(30,1,1,1700);this.n=0;this.an=[];this.a=[];this.az=0;this.el=1.02;this.zm=1;this.px=0;this.pz=0;this.mt={};this.mk=[];this.wood='kaya';this.cap=[0,0,0];this.ray=new T.Raycaster;
  this.calm=matchMedia('(prefers-reduced-motion: reduce)');this.ty=0;this.env();Jardin.hdr=!!(r.capabilities.isWebGL2&&(r.extensions.has('EXT_color_buffer_float')||r.extensions.has('EXT_color_buffer_half_float')));this.jd=new Jardin(this);this.ph=new Photo(this);this.stones();this.floor('adulte');this.jd.he.maj();
  this.pou=new Poussiere(this);this.gh=new T.Mesh(this.sg,this.mb.clone());this.gh.material.transparent=true;this.gh.visible=false;this.gh.renderOrder=5;this.tb.add(this.gh);this.dessus(this.gh);for(const l of[this.key,this.hem,this.fil]){l.layers.enable(1);l.layers.enable(2)}if(!this.ph.ok){this.cam.layers.enable(1);this.cam.layers.enable(2)}this.nr=0;
  const lm=this.lm=new T.MeshBasicMaterial({color:0xe2452f,transparent:true,opacity:.75,depthWrite:false});this.cx=new T.Mesh(new T.PlaneGeometry(1,1),lm);this.cy=new T.Mesh(new T.PlaneGeometry(1,1),lm);for(const c of[this.cx,this.cy]){c.rotation.x=-Math.PI/2;c.position.y=.012;c.visible=false;this.tb.add(c);this.dessus(c)}
  this.vit=0;this.pr=2;this.tch=performance.now();for(const e of['pointerdown','pointermove','keydown'])addEventListener(e,()=>this.eveil(),{passive:true});document.addEventListener('visibilitychange',()=>this.eveil());
  this.bindPointer(cv);cv.addEventListener('webglcontextrestored',()=>{// tout ce que la carte graphique avait calculé est perdu : photo, carte de lumière, reliefs et reflets du jardin sont à refaire
   const h=this.ph,p=this.jd.pay;r.shadowMap.needsUpdate=true;this.envT=null;this.s.background=this.s.background||new THREE.Color(p.co.brume);h.liberer();h.vus=null;h.k='';h.et=0;if(p.ht)p.ht.dispose();p.ht=p.uS.uHt.value=null;this.jd.he.maj(1);h.direct();this.dirty()})}
 heure(m){this.jd.he.regler(m)}
 photo(v){this.ph.regler(v)}
 // repères et pierre fantôme : dessinés après le développement, dans leurs vraies couleurs
 dessus(o){o.layers.set(2)}
 // reflets de la pièce, selon l'heure : fenêtre de papier à gauche, ciel, et la nuit la lampe
 env(q){const T=THREE,e=new T.Scene,n=q?q.la:0,j=1-n,V=q?q.pa:[1,1,1],bx=(w,h,d,x,y,z,c,k)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);e.add(m)};
  const C=(h,a)=>{const c=new T.Color(h);c.r*=a[0];c.g*=a[1];c.b*=a[2];return c};bx(40,22,40,0,6,0,C(0x8a7d6c,q?q.pi:V),.42);bx(.2,9,5,-17,8,-8,C(0xfff1dc,V),16*j+1.5*n);bx(.2,9,5,-17,8,0,C(0xfff1dc,V),16*j+1.5*n);bx(9,.2,5,2,16,-4,C(0xffffff,V),5*j+1.2*n);bx(7,7,.2,8,7,17,C(0xe6ecff,V),5*j+2*n);if(n>.05){bx(2.6,4.4,2.6,-13,8.5,-9,0xffb866,30*n);bx(2,3.4,2,15,7,6,0xffb866,16*n)}
  const p=this.pm=this.pm||new T.PMREMGenerator(this.r),a=this.envT;this.envT=p.fromScene(e,.02);this.s.environment=this.envT.texture;if(a)a.dispose();e.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});if(this.key)return;
  const L=this.key=new T.DirectionalLight(0xfff0d8,2.7);L.position.set(-13,21,-11);L.castShadow=true;L.shadow.mapSize.set(2048,2048);L.shadow.radius=3.2;L.shadow.bias=-.00012;L.shadow.normalBias=.02;this.s.add(L,L.target);this.s.add(this.hem=new T.HemisphereLight(0xfff6e8,0x7a624a,.75));const F=this.fil=new T.DirectionalLight(0xffe9d2,.95);F.position.set(9,8,22);this.s.add(F)}
 stones(){const T=THREE,P=[],K=16;for(let i=0;i<=K;i++){const u=-Math.PI/2+Math.PI*i/K;P.push(new T.Vector2(Math.max(0,ST_R*Math.cos(u)),ST_H*Math.sign(Math.sin(u))*Math.pow(Math.abs(Math.sin(u)),1.32)))}
  const g=this.sg=new T.LatheGeometry(P,40);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)+.5,p.getZ(i)+.5);
  // coquillage : fines stries parallèles (« neige »)
  const S=256,c=mkCanvas(S,S),x=c.getContext('2d'),I=x.createImageData(S,S),b=mkCanvas(S,S),y=b.getContext('2d'),J=y.createImageData(S,S);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){/* « neige » : vingt à trente lignes de croissance presque droites, qui s'incurvent un peu vers les bords, à peine plus grises que la nacre */const w=i+(j-128)**2*.0011*(i-128)/128+noise(i*.012,j*.007)*9,l=(.5+.5*Math.sin(w*.72))**1.6,f=.35+.65*noise(w*.085,j*.004),t=l*.62*f+noise(i*.03,j*.03)*.16,q=(j*S+i)*4;I.data[q]=255-t*24;I.data[q+1]=252-t*30;I.data[q+2]=244-t*42;I.data[q+3]=255;
   const v=120+noise(i*.8,j*.8)*70+noise(i*.2,j*.2)*50;J.data[q]=J.data[q+1]=J.data[q+2]=v;J.data[q+3]=255}
  x.putImageData(I,0,0);y.putImageData(J,0,0);const tw=new T.CanvasTexture(c);tw.colorSpace=T.SRGBColorSpace;tw.anisotropy=8;const tb=new T.CanvasTexture(b);tb.anisotropy=4;
  this.mw=new T.MeshPhysicalMaterial({map:tw,bumpMap:tw,bumpScale:.35,roughness:.3,clearcoat:.55,clearcoatRoughness:.16,envMapIntensity:.8,shadowSide:T.FrontSide});
  this.mb=new T.MeshPhysicalMaterial({color:0x111315,roughness:.56,roughnessMap:tb,bumpMap:tb,bumpScale:.35,clearcoat:.07,clearcoatRoughness:.52,envMapIntensity:.80,shadowSide:T.FrontSide});
  const I2=(g,m,n,sh)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=!!sh;o.receiveShadow=!!sh;o.frustumCulled=false;o.count=0;this.tb.add(o);return o};
  const lisse=this.jd;lisse.vivre(this.mw,2.6,3,{pierre:'.10,.11,.16',nacre:1});lisse.vivre(this.mb,2.7,11,{pierre:'.5,.5,.55'});
  this.sl=new T.LatheGeometry(P.filter((_,i)=>i%2===0),26);{const p=this.sl.attributes.position,uv=this.sl.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)+.5,p.getZ(i)+.5)}
  // celles des bols : petites, à demi cachées
  this.sb=new T.LatheGeometry([0,2,5,7,8,9,11,14,16].map(i=>P[i]),20);{const p=this.sb.attributes.position,uv=this.sb.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)+.5,p.getZ(i)+.5)}
  this.ib=I2(g,this.mb,400,1);this.iw=I2(g,this.mw,400,1);
  const ao=mkCanvas(128,128),z=ao.getContext('2d'),gr=z.createRadialGradient(64,64,20,64,64,64);gr.addColorStop(0,'rgba(20,8,0,.8)');gr.addColorStop(.6,'rgba(20,8,0,.42)');gr.addColorStop(1,'rgba(20,8,0,0)');z.fillStyle=gr;z.fillRect(0,0,128,128);
  const ag=new T.PlaneGeometry(1.24,1.24);ag.rotateX(-Math.PI/2);this.io=I2(ag,new T.MeshBasicMaterial({map:new T.CanvasTexture(ao),transparent:true,depthWrite:false}),800);this.io.renderOrder=1}
 // tatamis (adulte) ou natte de coton (enfant), à l'échelle des pierres et parallèles au goban
 floor(v){const T=THREE,kid=this.kid=v==='enfant';if(this.fl){this.s.remove(this.fl);this.fl.traverse(m=>{if(m.isMesh){m.geometry.dispose();for(const k of['map','normalMap'])m.material[k]&&m.material[k].dispose();m.material.dispose()}})}
  const G=this.fl=new T.Group,S=1024,an=this.r.capabilities.getMaxAnisotropy();
  const mat=(U,relief,rough,f)=>{const c=mkCanvas(S,S),x=c.getContext('2d'),I=x.createImageData(S,S),H=new Float32Array(S*S);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const q=j*S+i,o=f(i/S,j/S,i,j);H[q]=o[0];I.data[q*4]=o[1];I.data[q*4+1]=o[2];I.data[q*4+2]=o[3];I.data[q*4+3]=255}x.putImageData(I,0,0);
   const tx=(cv,srgb)=>{const t=new T.CanvasTexture(cv);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=an;return t};
   return{U,m:new T.MeshStandardMaterial({map:tx(c,1),normalMap:tx(normalCanvas(H,S,relief)),normalScale:new T.Vector2(.9,.9),roughness:rough,envMapIntensity:.4,fog:false})}};
  const put=(M,w,h,x,y,z)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w/M.U,u.getY(i)*h/M.U);const m=new T.Mesh(g,this.jd.vivre(M.m,0,0,M===main?{sol:M.U}:{}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;G.add(m);return m};
  const PI=Math.PI,W=83,D=41.4;
  // La natte (tatami-omote), d'après photos : les joncs, d'un millimètre, courent en travers, d'une bordure à l'autre. La chaîne de chanvre les pince tous les
  // 15 mm : entre deux sillons ils se bombent en une côte continue, parallèle à la bordure, et leurs bouts effilés s'emboîtent entre ceux de la côte voisine
  const NC=8,NJ=120,BR=[];for(let k=0;k<NC;k++){const p=[],q=[];for(let i=0;i<S;i++){const a=i/S*NJ+(k%2)*.5;let m=9,id=0;for(let e=-1;e<2;e++){const n=Math.floor(a)+e,z=((n%NJ)+NJ)%NJ,d=a-n-.5-(hash(z,k+31)-.5)*.26;if(Math.abs(d)<Math.abs(m)){m=d;id=z}}p.push(m);q.push(id)}BR.push([p,q])}
  const TJ=kid?[88,190,176]:[200,184,128],main=mat(5.6,6,.80,(u,w,i,j)=>{const b=w*NC;let h=0,to=.52;for(let e=0;e<2;e++){const k0=Math.floor(b-.5)+e,t=b-k0;if(t<-.075||t>1.075)continue;const k=(k0+NC)%NC,[p,q]=BR[k],c=(t-.5)/.575,di=Math.max(0,1-c*c*c*c),n=q[i],g=hash(n,k+7),d=p[i]+(g-.5)*.28*Math.sin(t*4+g*9),la=.66*(.24+.76*Math.pow(di,.5))*(.90+.20*hash(n,k+53)),ro=1-d*d/(la*la);if(ro<=0)continue;
    const H=.72*Math.pow(Math.max(0,1-c*c),.62)+.20*Math.sqrt(ro)*(.45+.55*di)+(g-.5)*.06;if(H>h){h=H;to=(.79+.13*Math.sqrt(ro))*(.60+.40*Math.pow(Math.max(0,1-c*c),.45))+(hash(n,k+91)-.5)*.075+.05*Math.sin(t*7+g*20)*hash(n,k+17)}}
   const t=to+(hash(i,j>>3)-.5)*.045;return[h,TJ[0]*t,TJ[1]*t,TJ[2]*t*(kid?1:.94+.12*to)]});
  // les nattes sont posées en quinconce, comme chez soi : quatre coins ne se touchent que pour un deuil. Aux bouts des rangs décalés, des demi-nattes
  for(const z of[-1,0,1])for(const[x,l]of z?[[-.5,1],[.5,1],[-1.25,.5],[1.25,.5]]:[[-1,1],[0,1],[1,1]]){const m=put(main,W*l-.12,D-.02,x*W,-1.9,z*D);if(!x&&!z)this.mil={m,w:W-.12,h:D-.02,U:main.U}}this.tasser();
  // bordures de tissu (heri) entre les nattes
  const C=kid?[232,92,66]:[44,52,46],heri=mat(1.6,4,.9,(u,w)=>{const n=26,a=u*n,b=w*n,o=(Math.floor(a)+Math.floor(b))%2,h=(o?Math.sin(PI*(b%1)):Math.sin(PI*(a%1))),t=.72+.36*h;return[h,C[0]*t,C[1]*t,C[2]*t]});
  
  for(const z of[-1.5,-.5,.5,1.5])for(const e of[-1,1])put(heri,W*3,1.22,0,-1.88,z*D+e*.618);
  const seam=new T.Mesh(new T.PlaneGeometry(W*3,D*3),this.jd.vivre(new T.MeshStandardMaterial({color:0x1a1712,roughness:1,fog:false,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:400})));seam.rotation.x=-PI/2;seam.position.y=-2.25;seam.receiveShadow=true;G.add(seam);this.s.add(G);
  this.s.background=new T.Color(this.jd.pay.co.brume);this.s.fog=new T.Fog(this.jd.pay.co.brume,230,900);if(this.jd.he.e){this.s.background.copy(this.jd.he.e.br);this.s.fog.color.copy(this.jd.he.e.br)}this.r.shadowMap.needsUpdate=true;if(this.ph)this.ph.direct();if(this.n&&this.w)this.place();this.dirty()}
 // la natte cède pour de bon : son maillage se resserre autour des quatre pieds et descend avec eux
 tasser(){const M=this.mil,e=this.jd.u.uEn.value;if(!M||!this.n||!(e.w>0))return;const a=e.z*.72,pas=[0,.5,.85,1.05,1.3,1.6,2,2.6,3.4,4.5,6,8,11],lig=(c,l)=>{const L=[-l/2,l/2];for(const s of[-1,1])for(const p of pas)for(const t of p?[-1,1]:[1]){const v=s*c+t*p*a;if(Math.abs(v)<l/2-.1&&L.every(q=>Math.abs(q-v)>.06*a))L.push(v)}return L.sort((p,q)=>p-q)},X=lig(e.x,M.w),Z=lig(e.y,M.h),v=[],u=[],n=[],ix=[],w=X.length;
  for(const z of Z)for(const x of X){v.push(x,-z,-e.w*TASSE(Math.hypot(Math.abs(x)-e.x,Math.abs(z)-e.y)-a,a));n.push(0,0,1);u.push((x/M.w+.5)*M.w/M.U,(.5-z/M.h)*M.h/M.U)}
  for(let j=0;j<Z.length-1;j++)for(let i=0;i<w-1;i++){const p=j*w+i;ix.push(p,p+w,p+1,p+w,p+w+1,p+1)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);M.m.geometry.dispose();M.m.geometry=g}
 pos(x,y){return[x-(this.n-1)/2,(y-(this.n-1)/2)*SZ]}
 setBoard(n,o={}){const w=o.wood||this.wood,co=!!o.coords;if(this.n===n&&this.wood===w&&this.co===co)return;const T=THREE;
  // les effets de l'ancien goban serviront au nouveau : sans cela, ils seraient jetés puis refaits à chaque partie
  for(const p of this.r.info.programs||[])if(!p.tenu){p.tenu=1;p.usedTimes++}
  if(this.n!==n){this.a=Array(n*n).fill(0);this.an=[];this.zm=1;this.px=this.pz=0}this.n=n;this.wood=w;this.co=co;this.ib.geometry=this.iw.geometry=n>13?this.sl:this.sg;
  if(this.bd){this.tb.remove(this.bd);this.bd.traverse(m=>{if(m.isMesh&&!m.userData.keep){if(m.isInstancedMesh)m.dispose();m.geometry.dispose();for(const k of[m.material].flat()){for(const q of['map','bumpMap','roughnessMap'])k[q]&&k[q].dispose();k.dispose()}}})}
  const M=co?1.2:.88,BW=this.BW=n-1+2*M,BH=this.BH=(n-1)*SZ+2*M,Tk=this.Tk=epais(n),ph=PIEDS*Tk,lev=this.lev=(this.HT=Tk+ph)-1.9,k=Math.min(2048,Math.max(1100,BH*112))/BH,c=mkCanvas(BW*k|0,BH*k|0),x=c.getContext('2d'),F=bloc(w,n,BW,BH,Tk);
  x.imageSmoothingQuality='high';x.drawImage(F.top,0,0,c.width,c.height);
  const P=(i,j)=>[(M+i)*k,(M+j*SZ)*k];const traits=(x,col,g)=>{x.strokeStyle=x.fillStyle=col;x.lineCap='square';for(let i=0;i<n;i++){x.lineWidth=k*((i===0||i===n-1?.066:n>9?.05:.044)+g);x.beginPath();x.moveTo(...P(i,0));x.lineTo(...P(i,n-1));x.stroke();x.beginPath();x.moveTo(...P(0,i));x.lineTo(...P(n-1,i));x.stroke()}
   for(const[i,j]of HOSHI[n]||[]){x.beginPath();x.arc(...P(i,j),k*(.105+g/2),0,7);x.fill()}};
  // la face est rabotée comme un miroir : le fil du bois n'y est qu'une nuance, jamais un sillon.
  // les traits sont posés à la laque, au fil d'une lame : presque à fleur du bois, à peine plus lisses que lui. Rouge = hauteur, vert = rugosité
  const rl=mkCanvas(c.width/2|0,c.height/2|0),z=rl.getContext('2d');z.drawImage(c,0,0,rl.width,rl.height);z.globalCompositeOperation='multiply';z.fillStyle='#000';z.fillRect(0,0,rl.width,rl.height);z.globalCompositeOperation='lighter';z.fillStyle='#a0e600';z.fillRect(0,0,rl.width,rl.height);z.globalCompositeOperation='source-over';z.scale(rl.width/c.width,rl.height/c.height);traits(z,'rgb(154,206,0)',.012);
  x.globalAlpha=.97;traits(x,WOODS[w].line,0);
  if(co){x.font=`600 ${k*.42}px sans-serif`;x.textAlign='center';x.textBaseline='middle';for(let i=0;i<n;i++){for(const j of[-.74,(n-1)+.74/SZ])x.fillText(LET[i],...P(i,j));for(const j of[-.76,n-.24])x.fillText(n-i,...P(j,i))}}
  {const cp=a=>{const b=mkCanvas(a.width,a.height);b.getContext('2d').drawImage(a,0,0);return b},c2=cp(c),r2=cp(rl),x2=c2.getContext('2d'),z2=r2.getContext('2d');z2.setTransform(rl.width/c.width,0,0,rl.height/c.height,0,0);this.usure(x2,z2,F.top,P,k,n,BW,BH);x.globalAlpha=.55;x.drawImage(c2,0,0);x.globalAlpha=1;z.setTransform(1,0,0,1,0,0);z.globalAlpha=.45;z.drawImage(r2,0,0);z.globalAlpha=1;c2.width=r2.width=1;z.setTransform(rl.width/c.width,0,0,rl.height/c.height,0,0);this.chocs(x,z,F.top,P,k,n,c.width,c.height);z.setTransform(1,0,0,1,0,0)}
  const t=new T.CanvasTexture(c),tr=new T.CanvasTexture(rl);t.colorSpace=T.SRGBColorSpace;t.anisotropy=tr.anisotropy=this.r.capabilities.getMaxAnisotropy();
  this.tb.position.y=lev;const G=new T.Group,bv=BISEAU,bm=new T.CanvasTexture(F.c);
  const tg=new T.PlaneGeometry(BW-2*bv+.01,BH-2*bv+.01);{const u=tg.attributes.uv,p=tg.attributes.position;for(let i=0;i<4;i++)u.setXY(i,p.getX(i)/BW+.5,p.getY(i)/BH+.5)}
  const top=new T.Mesh(tg,this.jd.vivre(new T.MeshPhysicalMaterial({map:t,bumpMap:tr,bumpScale:1.3,roughnessMap:tr,roughness:.58,clearcoat:.14,clearcoatRoughness:.38,envMapIntensity:.55}),.8,16,{bois:1}));top.rotation.x=-Math.PI/2;top.receiveShadow=true;G.add(top);
  const sh=new T.Shape,a=BW/2-bv,b=BH/2-bv;sh.moveTo(-a,-b);sh.lineTo(a,-b);sh.lineTo(a,b);sh.lineTo(-a,b);const eg=new T.ExtrudeGeometry(sh,{depth:Tk-2*bv,bevelThickness:bv,bevelSize:bv,bevelSegments:5});
  bm.colorSpace=T.SRGBColorSpace;bm.anisotropy=8;poseBloc(eg,F,Tk,BW,BH,bv);
  // le dessus du bloc, caché juste sous la surface gravée, lui disputait la place : les lignes s'effaçaient par plaques. Il ne sert à rien, on l'ôte
  {const q=eg.attributes.position,ix=[],zh=Tk-bv-1e-4;for(let i=0;i<q.count;i+=3)if(!(q.getZ(i)>zh&&q.getZ(i+1)>zh&&q.getZ(i+2)>zh))ix.push(i,i+1,i+2);if(ix.length<q.count){eg.clearGroups();eg.setIndex(ix)}}
  const body=new T.Mesh(eg,this.jd.vivre(new T.MeshPhysicalMaterial({map:bm,bumpMap:bm,bumpScale:1,vertexColors:true,roughness:.52,clearcoat:.14,clearcoatRoughness:.38,envMapIntensity:.55}),.8,16,{bois:1}));body.rotation.x=-Math.PI/2;body.position.y=-Tk+bv-.004;body.castShadow=body.receiveShadow=true;G.add(body);
  const pt=new T.CanvasTexture(piedBois(w));pt.colorSpace=T.SRGBColorSpace;pt.wrapS=T.RepeatWrapping;pt.anisotropy=8;const pm=this.jd.vivre(new T.MeshPhysicalMaterial({map:pt,bumpMap:pt,bumpScale:.5,shadowSide:T.FrontSide,vertexColors:true,color:0xf2e6d8,roughness:.5,clearcoat:.2,clearcoatRoughness:.35,envMapIntensity:.55}),0,0,{pied:1});pm.color.setRGB(1.12,.96,.80);
  // la teinte du vrai kaya, relevée sur photos : un jaune de miel (34 à 42° sur le cercle des couleurs), jamais orangé, même ambré par les ans
  if(w==='kaya'){top.material.color.setRGB(.98,1.07,1);body.material.color.setRGB(.96,1.06,1.22);pm.color.setRGB(1.08,1.05,1.15)}
  const poids=.05*ph,pr=.395*(ph+poids),pi=new T.InstancedMesh(piedGeo(),pm,4),po=new T.Object3D;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([i,j],q)=>{po.position.set(i*(BW/2-pr*1.40),-Tk,j*(BH/2-pr*1.40));po.scale.set(pr,ph+poids,pr);po.rotation.y=.3927+q*1.5708+(q%2?.05:-.04);po.updateMatrix();pi.setMatrixAt(q,po.matrix)});pi.castShadow=pi.receiveShadow=true;pi.frustumCulled=false;G.add(pi);this.pieds=pi;
  // l'ombre douce sous le bloc et au contact des pieds
  const oc=mkCanvas(256,256),ox=oc.getContext('2d'),W2=BW+5,H2=BH+5,tch=(x,y,r,a)=>{const g=ox.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(20,10,4,${a})`);g.addColorStop(.35,`rgba(20,10,4,${a*.62})`);g.addColorStop(1,'rgba(20,10,4,0)');ox.fillStyle=g;ox.fillRect(0,0,256,256)};
  // sous une masse pareille, si près du sol, la clarté n'entre que par les bords : une pénombre à la forme du bloc, de plus en plus dense vers le centre
  {const d=ox.createImageData(256,256),L=Math.min(ph*1.5,BW*.42),f=t=>{t=Math.min(1,Math.max(0,(t+ph*.45)/L));return t*t*(3-2*t)};for(let j=0;j<256;j++)for(let i=0;i<256;i++){const q=(j*256+i)*4,X=BW/2-Math.abs((i+.5)/256-.5)*W2,Z=BH/2-Math.abs((j+.5)/256-.5)*H2;d.data[q]=18;d.data[q+1]=10;d.data[q+2]=4;d.data[q+3]=255*.30*f(X)*f(Z)}ox.putImageData(d,0,0)}

  for(const i of[-1,1])for(const j of[-1,1])tch(128+i*(BW/2-pr*1.40)/W2*256,128+j*(BH/2-pr*1.40)/H2*256,pr*1.3/W2*256,.30);
  const om=new T.Mesh(new T.PlaneGeometry(W2,H2),new T.MeshBasicMaterial({map:new T.CanvasTexture(oc),/* peinte sur la natte avant que les pieds ne soient dessinés : elle ne passe pas devant leur pointe */blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false}));pi.renderOrder=2;om.rotation.x=-Math.PI/2;om.position.y=-this.HT+.035;om.renderOrder=1;G.add(om);this.ombreSol=om;this.jd.u.uBo.value.set(BW/2,BH/2,lev,this.HT);this.jd.u.uEn.value.set(BW/2-pr*1.40,BH/2-pr*1.40,pr*.31,poids);this.tasser();
  this.bowls(G);this.bd=G;this.tb.add(G);this.ph.direct();this.place();
  const R=Math.max(BW,BH)/2+5+this.HT*.5,q=this.key.shadow.camera;q.left=q.bottom=-R;q.right=q.top=R;q.near=-24;q.far=60;q.updateProjectionMatrix();
  this.sync(this.a,{instant:1})}
 chocs(x,z,bois,P,k,n,W,H){const h=(i,j)=>hash(i+n*3,j+400),rond=(c,X,Y,r,col,e=1,a=0)=>{const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));c.save();c.translate(X,Y);c.rotate(a);c.scale(1,e);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};
  // les micro-chocs : on pose la pierre d'un claquement, sa tranche touche d'abord, puis le ventre. D'où, autour de chaque croisement, de minuscules
  // creux d'un demi à un millimètre, en croissant sous la tranche et ronds au centre ; plus nombreux là où tout le monde joue, coins et bords d'abord.
  // Par endroits le choc a fait sauter un éclat de laque : le trait s'interrompt, comme sur les gobans Meiji
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const di=Math.min(i,j,n-1-i,n-1-j),jo=n>9?(di===2||di===3?1.5:di===0?.35:di===1?.75:.9):1,m=Math.round((h(i*19+j,5)*2.6+.35)*jo);for(let q=0;q<m;q++){const s=i*61+j*7+q*331,tr=h(s,20)<.62,a=h(s,6)*6.283,d=tr?.24+h(s,7)*.16:h(s,7)*.09,[X0,Y0]=P(i,j),X=X0+Math.cos(a)*d*k,Y=Y0+Math.sin(a)*d*k,r=k*(.017+h(s,8)**2*.030),e=tr?.42:.85,t=tr?a+1.571:h(s,9)*3,f=.6+h(s,10)*.4;
   rond(z,X,Y,r*1.7,`rgba(40,214,0,${.95*f})`,e,t);rond(x,X-r*.25,Y-r*.35,r*1.35,`rgba(92,50,14,${.40*f})`,e,t);rond(x,X+r*.45,Y+r*.7,r*.85,`rgba(255,238,200,${.36*f})`,e,t);
   if(!tr&&h(s,21)<.13){const v=h(s,22)<.5,l=k*(.02+h(s,23)*.035),o=(h(s,24)-.5)*k*.5;x.save();x.beginPath();x.ellipse(v?X0:X0+o,v?Y0+o:Y0,v?k*.045:l,v?l:k*.045,0,0,7);x.clip();x.globalAlpha=.75;x.drawImage(bois,0,0,W,H);x.restore()}}}
 }
 /* la vie du goban : laque usée par endroits, marques laissées par les pierres claquées, rayures, bord patiné par les mains.
    x : couleur, z : relief (rouge) et rugosité (vert), à la même échelle */
 usure(x,z,bois,P,k,n,BW,BH){const W=BW*k,H=BH*k,h=(i,j)=>hash(i+n*3,j+400),rond=(c,X,Y,r,col,e=1,a=0)=>{const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));c.save();c.translate(X,Y);c.rotate(a);c.scale(1,e);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()};z.lineCap=x.lineCap='round';x.globalAlpha=1;
  // patine : le bois fonce et se lustre là où l'on pose les mains
  for(const[X,Y,r,a]of[[.5,1.02,.42,.13],[.5,-.02,.40,.11],[.86,1,.22,.10],[.12,0,.2,.08],[.47,.52,.5,.045]]){rond(x,X*W,Y*H,r*W,`rgba(124,74,8,${a})`,.34);rond(z,X*W,Y*H,r*W,`rgba(230,120,0,${a*1.4})`,.34)}
  // le temps : le bois a pris une teinte de miel, inégale, plus brune par plages et plus mate là où l'huile des mains n'est pas passée
  {const S=72,m=mkCanvas(S,S),q=mkCanvas(S,S),mx=m.getContext('2d'),qx=q.getContext('2d'),I=mx.createImageData(S,S),J=qx.createImageData(S,S);for(let j=0,p=0;j<S;j++)for(let i=0;i<S;i++,p+=4){const u=i/S,v=j/S,g=n3(u*4.2+n,v*3.1,1.7)*.6+n3(u*11,v*6.5+n,4.2)*.28+n3(u*26,v*9,8.1)*.12,d=Math.min(u,v,1-u,1-v),b=Math.max(0,1-d*(9+n3(u*9,v*9,2.5)*16)),t=Math.min(1,Math.max(0,(g-.44)*3.2));I.data.set([138,86,10,255*Math.min(.64,.05+t*.36+b*b*.38)],p);J.data.set([224,g>.5?255:90,0,255*Math.min(.5,Math.abs(g-.5)*1.7)],p)}mx.putImageData(I,0,0);qx.putImageData(J,0,0);x.drawImage(m,0,0,W,H);z.drawImage(q,0,0,W,H)}
  // des milliers de pierres posées : autour des croisements le bois est un peu plus sombre et plus lisse
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const[X,Y]=P(i,j),c=Math.hypot(i/(n-1)-.5,j/(n-1)-.5),a=(.03+h(i*23+j,40)*.09)*(1.15-c);rond(x,X+(h(i+j*9,41)-.5)*k*.12,Y+(h(i*7+j,42)-.5)*k*.12,k*.50,`rgba(110,66,10,${a})`);rond(z,X,Y,k*.46,`rgba(226,150,0,${a*2.6})`)}
  // gerces : le bois a séché, deux fentes très fines entrent par les bouts en suivant le fil
  for(let i=0;i<2;i++){const bas=i%2,l=k*(.35+h(i,46)*h(i,47)*(n>9?2:1)),N=22,Q=[];let X=W*(.07+.86*h(i,45));for(let q=0;q<=N;q++){const t=q/N;Q.push([X,bas?H-t*l:t*l,k*.011*(1-t)*(.7+h(i*31+q,59)*.6)+k*.0015]);X+=(h(i*31+q,48)-.5)*k*.016}
   for(const[c,s,e,dx]of[[x,'rgba(255,226,176,.20)',1.3,k*.014],[z,'rgba(30,255,0,.9)',2,0],[x,'rgba(46,23,9,.66)',1,0]]){c.fillStyle=s;c.beginPath();Q.forEach(([X,Y,w],q)=>c[q?'lineTo':'moveTo'](X-w*e+dx,Y));for(let q=N;q>=0;q--)c.lineTo(Q[q][0]+Q[q][2]*e+dx,Q[q][1]);c.fill()}}
  // coups plus francs : un objet tombé, un angle de boîte
  for(let i=0;i<1;i++){const X=h(i,49)*W,Y=h(i,50)*H,r=k*(.035+h(i,51)*.055),t=h(i,52)*3.14,e=.35+h(i,53)*.4;rond(z,X,Y,r*1.5,'rgba(70,235,0,.8)',e,t);rond(x,X,Y,r*1.15,`rgba(70,36,12,${.16+h(i,54)*.16})`,e,t);rond(x,X+r*.55,Y+r*.6,r*.8,'rgba(255,232,190,.24)',e,t)}
  // bord frotté : la patine y est partie par petites longueurs
  for(let i=0;i<18;i++){const c=i%4,l=k*(.12+h(i,55)*.9),e=k*(.012+h(i,56)*.028),t=h(i,57),X=c<2?t*W:c===2?e:W-e,Y=c<2?(c?H-e:e):t*H;x.fillStyle=`rgba(255,226,178,${.10+h(i,58)*.20})`;x.beginPath();x.ellipse(X,Y,c<2?l:e,c<2?e:l,0,0,7);x.fill()}
  // laque : le bois réapparaît un peu, surtout au milieu du jeu
  const L=n*3;for(let i=0;i<L;i++){const v=i%2,a=h(i,1)*n|0,b=h(i,2)*(n-1),[X,Y]=v?P(a,b):P(b,a),l=k*(.12+h(i,3)*.5),e=k*.05;x.save();x.beginPath();x.ellipse(X,Y,v?e:l,v?l:e,0,0,7);x.clip();x.globalAlpha=.06+h(i,4)*.22;x.drawImage(bois,0,0,W,H);x.restore()}
  // rayures : presque toutes dans le sens du jeu, très fines
  for(let i=0;i<5+n*.6;i++){const X=h(i,11)*W,Y=h(i,12)*H,l=k*(.25+h(i,13)*h(i,14)*3.4),a=h(i,15)*3.14,w=k*(.005+h(i,16)*.010),o=.05+h(i,17)*.15,cl=h(i,18)<.55;for(const[c,s]of[[x,cl?`rgba(255,236,200,${o})`:`rgba(78,42,14,${o*1.1})`],[z,'rgba(150,240,0,.35)']]){c.strokeStyle=s;c.lineWidth=w;c.save();c.translate(X,Y);c.rotate(a);c.beginPath();c.moveTo(-l/2,0);c.quadraticCurveTo(0,(h(i,19)-.5)*l*.12,l/2,0);c.stroke();c.restore()}}
  // petits points de résine et un ou deux chocs
  for(let i=0;i<8+n;i++){const r=k*(.012+h(i,20)*.025);rond(x,h(i,21)*W,h(i,22)*H,r,`rgba(70,34,10,${.25+h(i,23)*.35})`,.5,1.57)}
  for(let i=0;i<3;i++){const X=(i%2?.035:.965)*W+(h(i,24)-.5)*k*.2,Y=(.15+h(i,25)*.7)*H,r=k*(.035+h(i,26)*.04);rond(z,X,Y,r*1.4,'rgba(120,230,0,.6)',.6,h(i,27)*3);rond(x,X,Y,r,'rgba(82,44,16,.20)',.6,h(i,27)*3);rond(x,X+r*.5,Y+r*.5,r*.7,'rgba(255,234,196,.16)',.5,h(i,27)*3)}}
 bowls(G){const T=THREE;if(!this.bg){const pr=[[0,0],[1.7,0],[1.9,.12],[2.55,.8],[2.78,1.55],[2.6,2.25],[2.2,2.72],[2.06,2.78],[1.95,2.7],[2.25,2.2],[2.45,1.55]],cv=new T.CatmullRomCurve3(pr.map(p=>new T.Vector3(p[0],p[1],0)),false,'centripetal').getPoints(60).map(p=>new T.Vector2(Math.max(0,p.x),p.y));
   this.bg=new T.LatheGeometry(cv,64);{// tourné à la main : jamais tout à fait rond
    const a=this.bg.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.atan2(z,x),k=1+.0045*Math.sin(2*t+.8+y*.3)+.0028*Math.sin(3*t+2.1-y*.5);a.setX(i,x*k);a.setZ(i,z*k)}}
   // le couvercle, d'après photos : une calotte bombée, un bord fin, une lèvre qui s'emboîte dans le bol. Retourné, il ne touche la natte que par son sommet
   const ld=[[0,0],...[.5,.7,.9,1.1,1.3,1.5,1.7,1.9,2.05,2.16,2.23].map(r=>[r,.1247*(r*r-.25)]),[2.285,.64],[2.312,.672],[2.312,.70],[2.285,.728],[2.23,.737],[2.13,.74],[2.10,.76],[2.09,.85],[2.075,.885],[2.05,.90],[2.025,.89],[2.01,.86],[1.985,.72],[1.95,.655],[1.9,.60],[1.77,.525],[1.6,.45],[1.35,.40],[1.1,.37],[.6,.354],[0,.35]].map(p=>new T.Vector2(...p));/* tracé de dessous vers le dessus, comme le bol : sinon la face tourne le dos à la lumière et se fait de l'ombre */this.lg=new T.LatheGeometry(ld,72);{// taillé en pleine planche : le fil du bois le traverse tout droit
    const p=this.lg.attributes.position,u=this.lg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.31+p.getX(i)*.045,.2+p.getZ(i)*.13)}
   const t=new T.CanvasTexture(woodCanvas('noyer'));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,.25);this.bm=new T.MeshPhysicalMaterial({map:t,color:0xa08a78,bumpMap:t,bumpScale:.35,roughness:.42,clearcoat:.34,clearcoatRoughness:.30,side:T.DoubleSide,envMapIntensity:.62});this.jd.vivre(this.bm,1.05,9,{bol:1});
   const o=new T.Object3D;this.bs=[this.mb,this.mw].map((m,k)=>{const L=TAS[k],im=new T.InstancedMesh(this.sb,m,L.length);L.forEach((q,i)=>{poser(o,q);im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;im.userData.keep=1;return im});
   this.ls=[this.mb,this.mw].map(m=>{const im=new T.InstancedMesh(this.sl,m,60);im.count=0;im.castShadow=im.receiveShadow=true;im.userData.keep=1;im.frustumCulled=false;return im})}
  const X=this.BW*.65+3.1,Z=this.BH/2;const add=(g,x,z)=>{const m=new T.Mesh(g,this.bm);m.position.set(x,-this.HT,z);m.castShadow=m.receiveShadow=true;m.userData.keep=1;G.add(m);return m};
  // bol noir devant à droite, bol blanc au fond à gauche ; les prisonniers vont dans les couvercles
  this.jd.u.uEb.value.set(X,Z-3.2,1.74,.11);const b=add(this.bg,X,Z-3.2),w=add(this.bg,-X,-Z+3.2),lb=add(this.lg,X+.6,Z-8.4),_=this.jd.u.uCv.value.set(X+.6,Z-8.4),lw=add(this.lg,-X-.6,-Z+8.4);b.add(this.bs[0]);w.add(this.bs[1]);lb.add(this.ls[1]);lw.add(this.ls[0]);this.lids={1:lb,2:lw};this.cuits=[this.pieds,b,w,lb,lw];this.setCap(this.cap)}
 setCap(c){const ch=c[1]!==this.cap[1]||c[2]!==this.cap[2]||!this.ls||this.ls[0].count!==Math.min(60,c[2])||this.ls[1].count!==Math.min(60,c[1]);this.cap=[0,c[1],c[2]];if(!this.ls||!ch)return;const o=new THREE.Object3D;for(const k of[1,2]){const im=this.ls[k===1?1:0],n=Math.min(TAS[2].length,c[k]);for(let i=0;i<n;i++){poser(o,TAS[2][i]);im.setMatrixAt(i,o.matrix)}im.count=n;im.instanceMatrix.needsUpdate=true}this.r.shadowMap.needsUpdate=true;this.ph.pierres(1);this.dirty()}
 // affiche une position ; les pierres nouvelles tombent, les pierres prises partent vers le couvercle
 sync(a,o={}){const now=performance.now(),calm=o.instant||this.calm.matches;this.an=this.an.filter(q=>q.out);for(let i=0;i<a.length;i++){if(a[i]===this.a[i]||calm)continue;const x=i%this.n,y=i/this.n|0;/* t : l'instant du départ, fixé à la première image dessinée ; sinon une image lente mangerait la chute */if(a[i])this.an.push({i,c:a[i],t:null,dl:0,d:110});else this.an.push({i:-1,x,y,c:this.a[i],t:null,dl:o.capDelay??110,d:420,out:1})}
  if(calm)this.an=[];this.ph.zoner(this.an);this.a=a.slice();this.last=o.last;if(o.cap)this.setCap(o.cap);this.build(now);this.dirty();if(calm&&o.sound)this.onLand()}
 build(now){this.nr++;const T=THREE,o=this._o||(this._o=new T.Object3D);let b=0,w=0,s=0;const put=(x,y,c,h,sc=1,ix)=>{const[X,Z]=this.pos(x,y),j=.042;o.position.set(X+(hash(x,y+c)-.5)*j,ST_H+h,Z+(hash(y,x+c*3)-.5)*j);o.rotation.set((hash(x,y*5+c)-.5)*.022,hash(x*3+c,y)*6.28,(hash(y*3+c,x)-.5)*.022);const no=c===1,di=sc*(no?1.007:.994)*(.990+hash(x+c*5,y*7)*.018)/* l'œil rapetisse le noir : la vraie pierre d'ardoise fait 22,2 mm, celle de coquillage 21,9 */;o.scale.set(di,sc*(no?1.018:.985)*(.965+hash(y+c*3,x*7)*.07),di);o.updateMatrix();c===1?this.ib.setMatrixAt(b++,o.matrix):this.iw.setMatrixAt(w++,o.matrix);
   if(h<.4){o.position.y=.006;o.rotation.set(0,0,0);o.updateMatrix();this.io.setMatrixAt(s++,o.matrix)}};
  const fly={};for(const q of this.an)if(!q.out)fly[q.i]=q;
  this.a.forEach((c,i)=>{if(!c)return;const q=fly[i];let h=0;if(q){const k=q.t==null?0:Math.min(1,Math.max(0,(now-q.t)/q.d));h=1.1*(1-k*k);if(k>=1&&!q.done){q.done=1;this.onLand()}}put(i%this.n,i/this.n|0,c,h)});
  for(const q of this.an)if(q.out){const k=q.t==null?0:Math.max(0,(now-q.t)/q.d);if(k>=1){q.done=1;continue}if(k>0&&!q.snd){q.snd=1;this.onCap()}put(q.x,q.y,q.c,k*2.4,1-k*k*.85)}
  this.an=this.an.filter(q=>!q.done);
  for(const[m,k]of[[this.ib,b],[this.iw,w],[this.io,s]]){m.count=k;m.instanceMatrix.needsUpdate=true}this.r.shadowMap.needsUpdate=true;this.ph.pierres()}
 // marques : [{x,y,k}]
 marks(L){const T=THREE;this.nr++;for(const m of this.mk)this.tb.remove(m);this.mk=[];if(!this.mg){this.mg=new T.PlaneGeometry(1,1);this.mg.rotateX(-Math.PI/2)}
  for(const{x,y,k}of L){const key=k+this.ac;let mt=this.mt[key];if(!mt){const t=new T.CanvasTexture(drawMark(k,this.ac));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;mt=this.mt[key]=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,fog:false})}
   const m=new T.Mesh(this.mg,mt),[X,Z]=this.pos(x,y),on=this.a[y*this.n+x],big=k==='on'||k==='hl';m.position.set(X,on?ST_H*2+.02:.014,Z);m.scale.setScalar(on?(big?.8:.7):.86);m.renderOrder=on?6:2;this.dessus(m);this.tb.add(m);this.mk.push(m)}this.dirty()}
 accent(c){this.nr++;this.ac=c;this.lm.color.set(c);this.dirty()}
 ghost(p,c){const v=!!p;if(!v&&!this.gh.visible&&!this.cx.visible)return;if(p&&this.gp&&this.gh.visible&&p[0]===this.gp[0]&&p[1]===this.gp[1])return;this.nr++;this.gp=p;this.gh.visible=this.cx.visible=this.cy.visible=v;if(v){c=c||this.gc||1;const m=this.gh.material;{const t=c===2?this.mw.map:null;if(!m.map!==!t)m.needsUpdate=true;m.map=t}m.color.set(c===2?0xffffff:0x101214);m.opacity=.62;const[X,Z]=this.pos(...p),L=this.n-1;this.gh.position.set(X,ST_H,Z);this.cx.scale.set(L,.07,1);this.cx.position.x=0;this.cx.position.z=Z;this.cy.scale.set(.07,L*SZ,1);this.cy.position.x=X;this.cy.position.z=0}this.dirty()}
 pick(e){const r=this.cv.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);this.ray.setFromCamera(v,this.cam);const o=this.ray.ray.origin,d=this.ray.ray.direction;if(d.y>-.01)return null;const at=h=>{const k=(h+this.lev-o.y)/d.y;return[Math.round(o.x+d.x*k+(this.n-1)/2),Math.round((o.z+d.z*k)/SZ+(this.n-1)/2)]};
  const p=at(.12),n=this.n;return p[0]<0||p[1]<0||p[0]>=n||p[1]>=n?null:p}
 view(k){this.spin(0,0);this.vy=this.vp=this.vx=this.vz=0;this.arr=this.pre=null;this.vk=k;Object.assign(this,{az:0,zm:1,px:0,pz:0,el:{assis:.98,dessus:1.553,table:.56,vitrine:.2,jardin:.36,estampe:.2,seance:.56}[k]});if(k==='seance'&&this.w/this.h<1)this.el=.54;if(k==='assis'&&this.w/this.h<1)this.el=1.16;if(k==='vitrine')this.az=-.3;if(k==='estampe')this.az=-Math.PI/2;this.place()}
 /* l'arrivée : on entre par le jardin, au ras du goban, et l'on vient s'asseoir à sa place.
    Un geste abrège le trajet : ce premier toucher ne pose jamais de pierre. */
 arrivee(d=3000){if(this.calm.matches||!this.n||!this.w)return;const f=this.pre||{el:this.el,az:this.az,zm:this.zm},vk=this.vk,A=this.arr={t:performance.now(),d,k:0,s:0};
  const pas=()=>{if(this.arr!==A)return;const t=performance.now();if(A.vu&&t-A.vu>150&&++A.s>2)A.d=Math.min(A.d,t-A.t+300);A.vu=t;const x=Math.min(1,(t-A.t)/A.d),e=x*x*x*(x*(x*6-15)+10);A.k=Math.max(A.k,e);const r=1-A.k;
   this.vk=vk;this.el=f.el+(.3-f.el)*r;this.az=f.az+.5*r;this.zm=f.zm+.5*r;if(x>=1){Object.assign(this,f);this.arr=null}this.place();if(this.arr)requestAnimationFrame(pas)};
  this.pre=null;this.eveil();pas()}
 // derrière les portes encore closes, la première photo se fait depuis l'entrée
 preparer(){if(this.calm.matches||!this.n||!this.w||!this.ph.permis)return;this.pre={el:this.el,az:this.az,zm:this.zm};this.el=.3;this.az+=.5;this.zm+=.5;this.place();this.ph.tb=-1e9}
 renoncer(){if(this.pre){Object.assign(this,this.pre);this.pre=null;this.place()}}
 // le doigt est-il sur un bol, ou sur son couvercle ?
 bol(e){if(!this.bg)return false;const r=this.cv.getBoundingClientRect(),R=this.rb||(this.rb=new THREE.Raycaster);R.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),this.cam);let ok=false;this.tb.updateMatrixWorld();this.tb.traverse(o=>{if(ok||!o.isMesh||o.material!==this.bm)return;ok=R.intersectObject(o,false).length>0});return ok}
 presser(){const A=this.arr;if(!A)return false;const t=performance.now();if(!A.vite){A.vite=1;A.d=Math.min(A.d,t-A.t+320)}return true}
 // dans les vues larges (estampe, jardin, immersion), on n'orbite pas autour du goban : on est assis dans la pièce, et l'on tourne la tête.
 // Le cadrage ne se resserre jamais tout seul, et le regard reste là où on l'a laissé
 get assise(){return this.vk==='estampe'||this.vk==='jardin'||this.vk==='seance'}
 // de 0 à 1 : à quel point le regard a quitté le goban
 get ailleurs(){return this.vk==='jardin'||this.vk==='seance'?Math.min(1,3*(Math.abs(this.vy||0)+Math.abs(this.vp||0))+Math.hypot(this.vx||0,this.vz||0)/15):0}
 // la vue n'est plus celle d'ouverture
 get tourne(){return this.vk==='libre'||this.ailleurs>.05||Math.abs(this.zm-1)>.02||this.assise&&this.vk!=='estampe'&&Math.abs(this.az)>.02||this.vk==='estampe'&&!!(this.vy||this.vp||this.vx||this.vz)}
 tete(dx,dy){const p=this.cam.fov*.01745/Math.max(300,this.h)*1.25,b=this.vk==='estampe'?0:this.pb||0;this.vy=(this.vy||0)-dx*p;this.vp=Math.max(-.75-(b?.45+b:0),Math.min(b?.9-b:.95,(this.vp||0)+dy*p));this.place()}
 // et l'on avance dans la pièce, là où l'on regarde
 pas(av,co){const X=PIECE.x-14,Z=PIECE.z-10,est=this.vk==='estampe',o=est?[-(this.d1||60),0]:this.p0||[0,0],g=new THREE.Vector3(0,0,-1).applyQuaternion(this.cam.quaternion),a=est?this.vy||0:Math.atan2(g.z,g.x),C=Math.cos(a),S=Math.sin(a),b=(v,p,L)=>Math.max(Math.min(0,-L-p),Math.min(Math.max(0,L-p),v));this.vx=b((this.vx||0)+av*C-co*S,o[0],X);this.vz=b((this.vz||0)+av*S+co*C,o[1],Z);this.place()}
 orbit(dx,dy){if(this.arr)return;if(this.assise)return this.tete(dx,dy);this.vk='libre';this.az-=dx*.0075;this.el=Math.max(.14,Math.min(1.56,this.el+dy*.0065));this.place()}
 twist(t){if(this.arr)return;if(this.vk==='estampe'){this.vy=(this.vy||0)-t;return this.place()}if(!this.assise)this.vk='libre';this.az+=t;this.place()}
 spin(vx,vy){cancelAnimationFrame(this.sp);if(this.calm.matches||Math.hypot(vx,vy)<1.5)return;const f=()=>{vx*=.92;vy*=.88;this.orbit(vx,vy);if(Math.hypot(vx,vy)>.25)this.sp=requestAnimationFrame(f)};this.sp=requestAnimationFrame(f)}
 zoom(k){if(this.presser())return;if(this.vk==='estampe'||this.ailleurs>.4)return this.pas((1-k)*90,0);this.zm=Math.max(.35,Math.min(1.8,this.zm*k));if(this.zm>=1)this.px=this.pz=0;this.place()}
 pan(dx,dy){if(this.arr)return;if(this.vk==='estampe'||this.ailleurs>.4)return this.pas(dy*.09,-dx*.09);if(this.zm>=1)return;const k=this.dist*.0011*(900/this.cv.clientHeight);const a=-dx*k*.55,b=-dy*k*.55,C=Math.cos(this.az),S=Math.sin(this.az);this.px=Math.max(-this.BW/2,Math.min(this.BW/2,this.px+a*C+b*S));this.pz=Math.max(-this.BH/2,Math.min(this.BH/2,this.pz-a*S+b*C));this.place()}
 place(){if(!this.n||!this.w)return;const c=this.cam,V=THREE.Vector3,hero=this.vk==='vitrine',sea=this.vk==='seance',jar=sea||this.vk==='jardin',est=this.vk==='estampe';let tz=0,d=30;this.ty=0;c.fov=sea?(this.w/this.h<1?62:56):jar?52:hero?34:30;const X=this.BW/2,Z=this.BH/2,lv=this.lev,cl=Math.cos(this.el),bas=Math.max(0,Math.min(1,(.86-this.el)/.3)),pts=[[-X,0,-Z],[X,0,-Z],[X,0,Z],[-X,0,Z],...[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(q=>[[q[0]*X,-(Math.min(this.Tk,1.9)*(1-bas)+this.Tk*bas)*cl,q[1]*Z],[q[0]*(X-.6),-(Math.min(this.Tk,1.9)*(1-bas)+this.HT*bas)*cl,q[1]*(Z-.6)]])].map(p=>new V(p[0],p[1]+lv,p[2]));
  const set=()=>{const ce=Math.cos(this.el);c.position.set(Math.sin(this.az)*(ce*d+tz),Math.sin(this.el)*d+lv,Math.cos(this.az)*(ce*d+tz));c.lookAt(Math.sin(this.az)*tz,this.ty+lv,Math.cos(this.az)*tz);c.updateMatrixWorld();c.updateProjectionMatrix()};
  if(hero){d=this.w/this.h>1.5?37:44;tz=0;this.ty=-this.HT*.36;set();c.setViewOffset(this.w,this.h,this.w/this.h>1.5?-this.w*.2:-this.w*.02,this.w/this.h>1.5?0:-this.h*.12,this.w,this.h)}
  // l'estampe de l'alcôve, au-dessus du goban vu de côté
  else if(est){c.clearViewOffset();const r=this.w/this.h;c.fov=r<1?50:42;const k=Math.tan(c.fov*.00873);d=this.d1=Math.min(100,Math.max(30,Z*1.12/(k*Math.min(r,1.2))+X));const y0=lv+6.6+X*.12,a=this.vy||0,b=this.vp||0,vx=this.vx||0,vz=this.vz||0,m=Math.min(1,Math.abs(Math.sin(a/2))*1.6+Math.abs(b)*1.3+Math.hypot(vx,vz)/40),y=y0+Math.max(0,27-y0)*m*m*(3-2*m),t=Math.atan(r<1?.13:.10)+b,q=Math.cos(t);
   // dès que l'on regarde ailleurs, on se redresse : la pièce et le jardin se découvrent par-dessus le goban
   c.position.set(-d+vx,y,-1.5+vz);c.lookAt(c.position.x+Math.cos(a)*q,y+Math.sin(t),c.position.z+Math.sin(a)*q);c.updateProjectionMatrix()}
  // vue du jardin : le goban en bas de l'image, la baie ouverte au-dessus
  else if(jar){c.clearViewOffset();for(let k=0;k<16;k++){set();let mx=0,lo=9;for(const p of pts){const q=p.clone().project(c);mx=Math.max(mx,Math.abs(q.x));lo=Math.min(lo,q.y)}d*=Math.max(mx/(sea?(this.w/this.h<1?.97:.62):.80),.6);this.ty+=(lo+(sea?(this.w/this.h<1?.84:.90):.94))*d*.38}this.d1=d;d*=this.zm;set();
   // puis la tête se tourne, depuis cette même place
   const g=new V(0,0,-1).applyQuaternion(c.quaternion);this.p0=[c.position.x,c.position.z];this.pb=Math.asin(g.y);if(this.vx||this.vz||this.vy||this.vp){const a=Math.atan2(g.z,g.x)+(this.vy||0),b=this.pb+(this.vp||0),q=Math.cos(b);c.position.x+=this.vx||0;c.position.z+=this.vz||0;c.lookAt(c.position.x+Math.cos(a)*q,c.position.y+Math.sin(b),c.position.z+Math.sin(a)*q);c.updateMatrixWorld()}}
  else{c.clearViewOffset();for(let k=0;k<12;k++){set();let mx=0,lo=9,hi=-9;for(const p of pts){const q=p.clone().project(c);mx=Math.max(mx,Math.abs(q.x));lo=Math.min(lo,q.y);hi=Math.max(hi,q.y)}const s=Math.max(mx/.975,(hi-lo)/1.93);d*=s;tz-=(hi+lo)/2/s*d*.27/Math.max(.5,Math.sin(this.el))}
   this.d1=d;d*=this.zm;set();if(this.zm<1){c.position.x+=this.px;c.position.z+=this.pz}}
  c.updateMatrixWorld();this.dist=d;this.jd.voir(this.el,this.h);this.ph.bouger();this.dirty()}
 resize(w,h){if(!w||!h)return;this.w=w;this.h=h;this.r.setPixelRatio(Math.min(devicePixelRatio||1,this.pr,Math.sqrt((this.pmax||3.4e6)/(w*h))));this.r.setSize(w,h,false);this.cam.aspect=w/h;this.place()}
 /* décor vivant : 30 images par seconde au plus, et rien quand le goban n'est pas visible, après 10 minutes sans geste,
    ou si l'appareil demande moins d'animations. Un appareil qui peine passe à une image plus légère, puis à moins d'images, et y revient dès qu'il respire.
    Il ne s'arrête que s'il est vraiment bloqué, et il réessaie. À l'arrêt, plus rien ne reste suspendu en l'air (jd.repos). */
 vivant(v){this.vit=v?1:0;this.eveil();if(!v)this.jd.repos()}
 eveil(){const t=this.tch=performance.now();if(this.lp&&t-(this.tic||t)>1500&&!document.hidden){cancelAnimationFrame(this.lp);this.lp=0}if(this.vit&&!this.lp&&!(t<this.bloc))this.boucle()}
 boucle(){let av=0,lent=0,nb=0,ch=0,gros=0,su=0,bon=0;this.tic=performance.now();const REPOS=6e5,f=t=>{const c=this.cv,stop=!this.vit||this.calm.matches||document.hidden||t-this.tch>REPOS||!c.isConnected||!c.clientWidth;if(stop){this.lp=0;if(!document.hidden)this.jd.repos();return}this.lp=requestAnimationFrame(f);this.tic=t;/* un doigt vient de se poser : le décor se tait un instant, pour que la carte graphique soit libre quand la pierre partira */if(this.doigt===1&&t-this.dgT<220){av=0;return}this.jd.va=t-this.tch>REPOS-2500?-1:1;
   const cad=this.cad||31;if(t-av<(cad>31?cad:this.vif?15:31))return;const e=av?t-av:33;av=t;const r=c.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
   // e : temps entre deux images d'ambiance, 33 ms quand tout va bien. On ne juge qu'une fois le jardin affiché
   // et seulement au repos : une photo en cours ou une arrivée ne disent rien du jardin
   const calme=this.jd.pris&&!this.ph.pose&&this.ph.et!==3&&!this.arr&&!this.an.length;su=calme?su+1:0;
   if(su>2&&++ch>3){if(ch<12&&e>160&&++gros>5){cancelAnimationFrame(this.lp);this.lp=0;this.jd.repos();const w=this.att3=Math.min(12e4,(this.att3||1e4)*2);this.bloc=t+w;setTimeout(()=>{this.bloc=0;if(this.vit&&!this.lp)this.boucle()},w);return}if(e<400){nb++;lent+=e}
    if(nb===60){const m=lent/nb;nb=lent=0;if(m>cad*1.87){bon=0;if(this.ph.ok&&this.ph.ej>.6)this.ph.ej=this.ph.ej>.8?.75:.55;else if(cad<90)this.cad=cad<40?48:92;else if(this.pr>1.25){this.pr=this.pr>1.5?1.5:1.25;this.resize(this.w,this.h)}}else if(cad>31&&m<cad*1.25&&++bon>8){bon=0;this.cad=cad>60?48:31}else if(cad<=31&&m<36&&this.ph.ej<1&&(this.mte||0)<2&&++bon>15){bon=0;this.mte=(this.mte||0)+1;this.ph.ej=this.ph.ej<.7?.75:1}}}
   this.jd.pas(Math.min(.1,e/1e3),Math.max(this.BW||10,this.BH||10)/2);this.dirty()};this.lp=requestAnimationFrame(f)}
 dirty(){if(this.rq)return;this.rq=requestAnimationFrame(t=>{this.rq=0;/* carte graphique perdue : rien à dessiner, et une erreur au milieu d'une image laisserait le décor à moitié caché */if(this.r.getContext().isContextLost())return;if(this.an.length){const n=performance.now();for(const q of this.an)if(q.t==null)q.t=n+q.dl;this.build(n);if(this.an.length)this.dirty()}if(this.w){if(!this.jd.pris&&this.jd.pay.pret)this.jd.photo(this.r);if(this.ph.ok)this.ph.image();else this.r.render(this.s,this.cam)}})}
}

/* secours sans WebGL : le même goban, vu de dessus */
class Flat2D extends PickBase{
 constructor(cv){super();this.cv=cv;this.a=[];this.mk=[];this.wood='kaya';this.x=cv.getContext('2d');this.bindPointer(cv)}
 setBoard(n,o={}){if(this.n!==n)this.a=Array(n*n).fill(0);this.n=n;this.wood=o.wood||this.wood;this.dirty()}
 floor(v){this.kid=v==='enfant';this.dirty()}accent(c){this.ac=c}setCap(){}photo(){}view(){}place(){}vivant(){}eveil(){}heure(){}
 sync(a,o={}){const ch=a.some((v,i)=>v&&v!==this.a[i]);this.a=a.slice();if(ch&&!o.instant)this.onLand();this.dirty()}
 marks(L){this.mk=L;this.dirty()}ghost(p){this.gp=p;this.dirty()}
 resize(w,h){this.w=w;this.h=h;const d=Math.min(devicePixelRatio||1,2);this.cv.width=w*d;this.cv.height=h*d;this.dirty()}
 g(){const u=Math.min(this.w/(this.n+.9),this.h/(this.n+.9));return{u,ox:this.w/2-(this.n-1)/2*u,oy:this.h/2-(this.n-1)/2*u}}
 pick(e){const r=this.cv.getBoundingClientRect(),{u,ox,oy}=this.g(),x=Math.round((e.clientX-r.left-ox)/u),y=Math.round((e.clientY-r.top-oy)/u);return x<0||y<0||x>=this.n||y>=this.n?null:[x,y]}
 dirty(){if(this.rq)return;this.rq=requestAnimationFrame(()=>{this.rq=0;this.draw()})}
 draw(){if(!this.w||!this.n)return;const x=this.x,d=this.cv.width/this.w,{u,ox,oy}=this.g(),n=this.n,L=(n-1)*u;x.setTransform(d,0,0,d,0,0);x.fillStyle=this.kid?'#5cc0b2':'#2a2620';x.fillRect(0,0,this.w,this.h);x.drawImage(woodCanvas(this.wood),ox-.8*u,oy-.8*u,L+1.6*u,L+1.6*u);x.strokeStyle=x.fillStyle='#2a1a0c';x.lineWidth=1.2;for(let i=0;i<n;i++){x.beginPath();x.moveTo(ox+i*u,oy);x.lineTo(ox+i*u,oy+L);x.moveTo(ox,oy+i*u);x.lineTo(ox+L,oy+i*u);x.stroke()}
  for(const[i,j]of HOSHI[n]||[]){x.beginPath();x.arc(ox+i*u,oy+j*u,u*.1,0,7);x.fill()}
  const st=(i,j,c)=>{const X=ox+i*u,Y=oy+j*u,g=x.createRadialGradient(X-u*.16,Y-u*.18,u*.04,X,Y,u*.5);c===1?(g.addColorStop(0,'#70757a'),g.addColorStop(1,'#0c0e10')):(g.addColorStop(0,'#fff'),g.addColorStop(1,'#cfc8b8'));x.fillStyle=g;x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=4;x.shadowOffsetY=2;x.beginPath();x.arc(X,Y,u*.47,0,7);x.fill();x.shadowColor='transparent'};
  this.a.forEach((c,i)=>c&&st(i%n,i/n|0,c));if(this.gp){x.globalAlpha=.55;st(...this.gp,this.gc||1);x.globalAlpha=1}
  for(const m of this.mk)x.drawImage(drawMark(m.k,this.ac),ox+(m.x-.4)*u,oy+(m.y-.4)*u,u*.8,u*.8)}
}
function makeScene(cv){try{if(typeof THREE==='undefined')throw 0;return new Scene3D(cv)}catch(e){console.warn('3D indisponible',e);const c=cv.cloneNode();cv.replaceWith(c);return new Flat2D(c)}}
