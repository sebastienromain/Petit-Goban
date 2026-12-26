/* Moteur de go : règles, IA (Monte-Carlo + RAVE), estimation, solveurs.
   La fonction entière est aussi envoyée telle quelle au Web Worker. */
function GoEngine(){
'use strict';
// couleurs : 0 vide, 1 noir, 2 blanc, 3 bord
const rnd=Math.random;

/* ---------- motifs 3x3 (X = couleur, x = pas X, ? = tout, espace = bord) ---------- */
const PAT=new Uint8Array(65536);
{const src=[['XOX','...','???'],['XO.','...','?.?'],['XO?','X..','x.?'],['.O.','X..','...'],['XO?','O.o','?o?'],['XO?','O.X','???'],['?X?','O.O','ooo'],['OX?','o.O','???'],['X.?','O.?','   '],['OX?','X.O','   '],['?X?','x.O','   '],['?XO','x.x','   '],['?OX','X.O','   ']];
 const V={X:[1],O:[2],'.':[0],' ':[3],x:[0,2,3],o:[0,1,3],'?':[0,1,2,3]},IDX=[0,1,2,3,5,6,7,8];
 const rot=a=>[6,3,0,7,4,1,8,5,2].map(i=>a[i]),flip=a=>[2,1,0,5,4,3,8,7,6].map(i=>a[i]);
 const swap=s=>({X:'O',O:'X',x:'o',o:'x'}[s]||s);
 const fill=(a,k,code)=>{if(k===8){PAT[code]=1;return}for(const v of V[a[IDX[k]]])fill(a,k+1,code|v<<2*k)};
 for(const p of src){let a=p.join('').split('');for(let f=0;f<2;f++){for(let r=0;r<4;r++){fill(a,0,0);fill(a.map(swap),0,0);a=rot(a)}a=flip(a)}}}

class Board{
 constructor(n){this.n=n;const W=this.W=n+2,S=this.S=W*W;this.c=new Uint8Array(S).fill(3);this.hd=new Int16Array(S);this.nx=new Int16Array(S);this.cnt=new Int16Array(S);this.sum=new Int32Array(S);this.sq=new Int32Array(S);this.sz=new Int16Array(S);this.em=new Int16Array(n*n);this.ei=new Int16Array(S);this.ne=0;this.ko=0;this.cap=[0,0,0];this.capn=0;this.last=0;this.last2=0;
  this.D=[-W,-1,1,W];this.G=[-W-1,-W+1,W-1,W+1];this.A=[-W-1,-W,-W+1,-1,1,W-1,W,W+1];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const p=(y+1)*W+x+1;this.c[p]=0;this.ei[p]=this.ne;this.em[this.ne++]=p}}
 copy(b){this.c.set(b.c);this.hd.set(b.hd);this.nx.set(b.nx);this.cnt.set(b.cnt);this.sum.set(b.sum);this.sq.set(b.sq);this.sz.set(b.sz);this.em.set(b.em);this.ei.set(b.ei);this.ne=b.ne;this.ko=b.ko;this.cap[1]=b.cap[1];this.cap[2]=b.cap[2];this.capn=b.capn;this.last=b.last;this.last2=b.last2;return this}
 clone(){return new Board(this.n).copy(this)}
 pt(x,y){return(y+1)*this.W+x+1}
 xy(p){return[p%this.W-1,(p/this.W|0)-1]}
 atari(p){const h=this.hd[p];return this.cnt[h]*this.sq[h]===this.sum[h]*this.sum[h]}
 lib1(p){const h=this.hd[p];return this.sum[h]/this.cnt[h]}
 legal(p,c){if(this.c[p]!==0||p===this.ko)return false;const C=this.c,D=this.D;
  for(let i=0;i<4;i++){const q=p+D[i],v=C[q];if(v===0)return true;if(v===3)continue;if(v===c?!this.atari(q):this.atari(q))return true}return false}
 play(p,c){const C=this.c,D=this.D,o=3-c;this.ko=0;this.capn=0;this.last2=this.last;this.last=p;if(!p)return 0;
  C[p]=c;const li=this.em[--this.ne],ix=this.ei[p];this.em[ix]=li;this.ei[li]=ix;
  this.hd[p]=p;this.nx[p]=p;this.sz[p]=1;let n=0,s=0,s2=0;
  for(let i=0;i<4;i++){const q=p+D[i],v=C[q];if(v===0){n++;s+=q;s2+=q*q}else if(v!==3){const h=this.hd[q];this.cnt[h]--;this.sum[h]-=p;this.sq[h]-=p*p}}
  this.cnt[p]=n;this.sum[p]=s;this.sq[p]=s2;
  let one=0;
  for(let i=0;i<4;i++){const q=p+D[i],v=C[q];
   if(v===c){if(this.hd[q]!==this.hd[p])this.merge(q,p)}
   else if(v===o&&this.cnt[this.hd[q]]===0){one=q;this.capn+=this.kill(q)}}
  this.cap[c]+=this.capn;
  if(this.capn===1){const h=this.hd[p];if(this.sz[h]===1&&this.cnt[h]===1)this.ko=one}
  return this.capn}
 merge(a,b){let x=this.hd[a],y=this.hd[b];if(this.sz[x]<this.sz[y]){const t=x;x=y;y=t}
  let q=y;do{this.hd[q]=x;q=this.nx[q]}while(q!==y);const t=this.nx[x];this.nx[x]=this.nx[y];this.nx[y]=t;
  this.sz[x]+=this.sz[y];this.cnt[x]+=this.cnt[y];this.sum[x]+=this.sum[y];this.sq[x]+=this.sq[y]}
 kill(p){const C=this.c,D=this.D,L=[];let q=p;do{L.push(q);q=this.nx[q]}while(q!==p);
  for(const s of L){C[s]=0;this.ei[s]=this.ne;this.em[this.ne++]=s}
  for(const s of L)for(let i=0;i<4;i++){const r=s+D[i],v=C[r];if(v===1||v===2){const h=this.hd[r];this.cnt[h]++;this.sum[h]+=s;this.sq[h]+=s*s}}
  return L.length}
 chain(p){const L=[];let q=p;do{L.push(q);q=this.nx[q]}while(q!==p);return L}
 libs(p){const S=new Set;for(const q of this.chain(p))for(const d of this.D)if(this.c[q+d]===0)S.add(q+d);return[...S]}
 eye(p,c){const C=this.c;for(let i=0;i<4;i++){const v=C[p+this.D[i]];if(v!==c&&v!==3)return false}
  let bad=0,edge=0;for(let i=0;i<4;i++){const v=C[p+this.G[i]];if(v===3)edge=1;else if(v===3-c)bad++}return bad+edge<2}
 code(p){let k=0;const C=this.c,A=this.A;for(let i=0;i<8;i++)k|=C[p+A[i]]<<2*i;return k}
 key(){let s='';const{n,W,c}=this;for(let y=1;y<=n;y++)for(let x=1;x<=n;x++)s+=c[y*W+x];return s}
 static from(n,a,o={}){const b=new Board(n);for(let i=0;i<n*n;i++)if(a[i])b.play(b.pt(i%n,i/n|0),a[i]);b.cap=[0,...(o.cap||[0,0])];b.ko=o.ko||0;b.last=o.last||0;b.last2=o.last2||0;return b}
 flat(){const r=[];for(let y=0;y<this.n;y++)for(let x=0;x<this.n;x++)r.push(this.c[this.pt(x,y)]);return r}
}

/* ---------- parties aléatoires guidées ---------- */
const AF=new Uint8Array(500);
function saves(b,p,c){ // c joue p : la chaîne obtenue a-t-elle au moins 2 libertés ?
 const T=saves.t&&saves.t.n===b.n?saves.t:(saves.t=new Board(b.n));T.copy(b);T.play(p,c);return!T.atari(p)}
function policy(b,c){const C=b.c,l=b.last;
 if(l&&C[l]){
  if(C[l]!==c&&b.atari(l)&&rnd()<.95){const q=b.lib1(l);if(b.legal(q,c))return q}
  for(let i=0;i<4;i++){const q=l+b.D[i];if(C[q]===c&&b.atari(q)&&rnd()<.9){
    for(const s of b.chain(q))for(let k=0;k<4;k++){const r=s+b.D[k];if(C[r]===3-c&&b.atari(r)){const m=b.lib1(r);if(b.legal(m,c))return m}}
    const m=b.lib1(q);if(b.legal(m,c)&&saves(b,m,c))return m}}
  if(rnd()<.95){let k=0,pick=0;for(const L of[l,b.last2]){if(!L)continue;for(let i=0;i<8;i++){const q=L+b.A[i];if(C[q]===0&&PAT[b.code(q)]&&b.legal(q,c)&&!b.eye(q,c)&&rnd()*++k<1)pick=q}if(pick)break}
   if(pick&&(!selfAt(b,pick,c)||rnd()<.1))return pick}}
 const n=b.ne;if(!n)return 0;let i=rnd()*n|0;
 for(let t=0;t<n;t++){const p=b.em[i];if(++i===n)i=0;if(b.legal(p,c)&&!b.eye(p,c)&&(rnd()<.2||!selfAt(b,p,c)))return p}
 return 0}
function selfAt(b,p,c){let e=0;const C=b.c;for(let i=0;i<4;i++){const q=p+b.D[i],v=C[q];if(v===0){if(++e>1)return false}else if(v===c){const h=b.hd[q];if(!b.atari(q)&&b.cnt[h]>3)return false}else if(v===3-c&&b.atari(q))return false}
 let n=0;for(let i=0;i<4;i++)if(C[p+b.D[i]]===c)n+=b.sz[b.hd[p+b.D[i]]];if(n<1&&e)return false;return!saves(b,p,c)}
function area(b,own){let s=0;const{n,W,c,D}=b;for(let y=1;y<=n;y++)for(let x=1;x<=n;x++){const p=y*W+x;let v=c[p];if(!v){let m=0;for(let i=0;i<4;i++)m|=c[p+D[i]]===3?0:1<<c[p+D[i]];v=m===2?1:m===4?2:0}if(v===1){s++;if(own)own[p]++}else if(v===2){s--;if(own)own[p]--}}return s}
function sim(b,c,atariGo,own){let ps=0;const max=b.n*b.n*2.4;
 for(let k=0;k<max&&ps<2;k++){const m=policy(b,c);b.play(m,c);if(m){ps=0;if(!AF[m])AF[m]=c;if(atariGo&&b.capn)return c===1?999:-999}else ps++;c=3-c}
 return area(b,own)}

/* ---------- arbre ---------- */
function mk(b,c,ban,ag){const m=[],n=[],w=[],C=b.c,N=b.n,T=new Board(N);
 const near=new Map;if(b.last&&C[b.last]){for(const q of b.chain(b.last))for(const l of b.D)if(!C[q+l])near.set(q+l,24);for(const d of b.A)if(!C[b.last+d]&&!near.has(b.last+d))near.set(b.last+d,20);for(const d of b.A)for(const e of b.D){const q=b.last+d+e;if(q>0&&q<b.S&&C[q]===0&&!near.has(q))near.set(q,8)}}
 for(let i=0;i<b.ne;i++){const p=b.em[i];if(!b.legal(p,c)||b.eye(p,c)||ban&&ban.has(p))continue;
  let v=10,s=5;const add=(k,good)=>{v+=k;if(good)s+=k};
  T.copy(b);T.play(p,c);const cap=T.capn;
  if(cap)add(cap>1?34:18,1);
  let esc=0;for(let k=0;k<4;k++){const q=p+b.D[k];if(C[q]===c&&b.atari(q))esc+=b.sz[b.hd[q]]}
  if(T.atari(p)&&T.ko===0)add(ag?40:14,0);else if(esc)add(esc>1?26:14,1);
  if(!cap)for(let k=0;k<4;k++){const q=p+b.D[k];if(C[q]===3-c&&T.atari(q)){add(5,1);break}}
  if(PAT[b.code(p)])add(10,1);
  const nr=near.get(p);if(nr)add(nr*(N>13?.7:.5),1);
  const[x,y]=b.xy(p),h=Math.min(x,y,N-1-x,N-1-y);
  let emp=1;for(let dy=-2;dy<=2&&emp;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<N&&Y<N&&C[b.pt(X,Y)]){emp=0;break}}
  if(emp){if(h<=1)add(12,0);else if(h===2||h===3&&N>9)add(12,1)}else if(h===0&&!cap&&!esc)add(5,0);
  m.push(p);n.push(v);w.push(s)}
 return{c,m,n:Float32Array.from(n),w:Float32Array.from(w),rn:new Float32Array(m.length),rw:new Float32Array(m.length),k:Array(m.length).fill(null),v:0}}
function search(b0,c0,o){const ag=o.mode==='atari',root=mk(b0,c0,o.ban,ag),own=new Float32Array(b0.S),b=new Board(b0.n),t0=Date.now();let it=0,wins=0,mgs=0;
 const pw=root.n.slice();
 if(root.m.length||!ag)for(;it<o.sims;it++){if((it&15)===0&&Date.now()-t0>o.ms)break;
  b.copy(b0);AF.fill(0);let nd=root;const path=[];let res=null;
  while(nd){let bi=-1,bv=-1;const L=nd.m.length;
   for(let i=0;i<L;i++){const rn=nd.rn[i],n=nd.n[i],be=rn/(rn+n+rn*n/3000),v=(1-be)*nd.w[i]/n+(rn?be*nd.rw[i]/rn:0)+.0001*rnd();if(v>bv){bv=v;bi=i}}
   path.push([nd,bi]);const c=nd.c;
   if(bi<0){b.play(0,c);if(path.length>1&&path[path.length-2][1]<0){res=area(b,own);break}nd.pass=nd.pass||(nd.pv?mk(b,3-c,null,ag):null);nd.pv=1;if(!nd.pass){nd=null;path.nc=3-c;break}nd=nd.pass;continue}
   const p=nd.m[bi];if(!b.legal(p,c)){nd.n[bi]+=1e6;res=0;path.length=0;break}
   b.play(p,c);if(!AF[p])AF[p]=c;
   if(ag&&b.capn){res=c===1?999:-999;break}
   path.nc=3-c;
   if(!nd.k[bi]){if(nd.n[bi]-(nd===root?pw[bi]:10)>4)nd.k[bi]=mk(b,3-c,null,ag);nd=null}else nd=nd.k[bi]}
  if(!path.length)continue;
  if(res===null)res=sim(b,path.nc,ag,own);
  const mg=res-(ag?0:o.komi),bw=ag?(mg>0?1:0):(mg>0?.95:0)+.05*Math.max(0,Math.min(1,.5+mg/(2*b0.n*4)));mgs+=mg;if(mg>0)wins++;
  for(const[nd,i]of path){const v=nd.c===1?bw:1-bw;nd.v++;if(i>=0){nd.n[i]++;nd.w[i]+=v}for(let j=0;j<nd.m.length;j++)if(AF[nd.m[j]]===nd.c){nd.rn[j]++;nd.rw[j]+=v}}}
 for(let i=0;i<own.length;i++)own[i]/=it||1;
 return{root,own,it,score:it?mgs/it:0,win:it?(c0===1?wins/it:1-wins/it):.5,pw}}

function estimate(b,c,k){const own=new Float32Array(b.S),t=new Board(b.n);for(let i=0;i<k;i++){t.copy(b);AF.fill(0);sim(t,i&1?c:3-c,false,own)}for(let i=0;i<own.length;i++)own[i]/=k;return own}
function deadOf(b,own){const D=[],seen=new Set;for(let p=0;p<b.S;p++){const v=b.c[p];if(v!==1&&v!==2||seen.has(b.hd[p]))continue;seen.add(b.hd[p]);const L=b.chain(p);let s=0;for(const q of L)s+=own[q];s/=L.length;if(v===1?s<-.35:s>.35)D.push(...L)}return D}
// comptage par surface : pierres vivantes + territoire
function count(b,dead){const c=b.c.slice(),T=new Uint8Array(b.S);let B=0,W=0;for(const p of dead||[])c[p]=0;const seen=new Uint8Array(b.S);
 for(let y=1;y<=b.n;y++)for(let x=1;x<=b.n;x++){const p=y*b.W+x;if(c[p]===1)B++;else if(c[p]===2)W++;else if(!seen[p]){const L=[p];seen[p]=1;let m=0;for(let i=0;i<L.length;i++)for(const d of b.D){const q=L[i]+d;if(c[q]===0){if(!seen[q]){seen[q]=1;L.push(q)}}else if(c[q]!==3)m|=c[q]}if(m===1){B+=L.length;for(const q of L)T[q]=1}else if(m===2){W+=L.length;for(const q of L)T[q]=2}}}
 return{B,W,T}}

const LV=[{sims:60,ms:900,slip:.42},{sims:260,ms:1500,slip:.1},{sims:2200,ms:3000,slip:0},{sims:12000,ms:6500,slip:0}];
function genmove(b,c,o){const L=LV[o.level],N=b.n,ag=o.mode==='atari';
 if(!ag&&N>=13&&o.moves<(N>13?26:12)){ // coins vides d'abord
  const R=N>13?6:5,cs=[];for(const[cx,cy]of[[0,0],[1,0],[0,1],[1,1]]){let e=1;for(let y=0;y<R;y++)for(let x=0;x<R;x++)if(b.c[b.pt(cx?N-1-x:x,cy?N-1-y:y)])e=0;if(e)cs.push([cx,cy])}
  if(cs.length){const[cx,cy]=cs[rnd()*cs.length|0],[x,y]=[[3,3],[3,3],[2,3],[3,2]][rnd()*4|0];return{p:b.pt(cx?N-1-x:x,cy?N-1-y:y),win:.5}}}
 const r=search(b,c,{sims:L.sims,ms:L.ms,komi:o.komi,ban:o.ban,mode:o.mode}),{root,own,win}=r;
 const L2=root.m.map((p,i)=>({p,n:root.n[i]-r.pw[i],q:root.w[i]/root.n[i]})).sort((a,b)=>b.n-a.n);
 if(ag){if(!L2.length)return{p:0,win};let m=L2[0];if(rnd()<L.slip){const ok=L2.slice(0,8);m=ok[rnd()*ok.length|0]}return{p:m.p,win}}
 const es=L.sims<300?estimate(b,c,120):own;
 // un point « réglé » n'apporte plus rien : inutile d'y jouer
 const open=p=>Math.abs(es[p])<.8||(()=>{for(const d of b.D){const q=p+d;if((b.c[q]===1||b.c[q]===2)&&Math.abs(es[q])<.6)return true}return false})();
 const useful=L2.filter(m=>open(m.p));
 if(o.passed){const s=count(b,deadOf(b,es)),d=s.B-s.W-o.komi;if((c===1?d>0:d<0)||!useful.length)return{p:0,win}}
 if(o.moves>N*N*.35&&!useful.length)return{p:0,win};
 if(!L2.length)return{p:0,win};
 if(win<.03&&o.level>1&&o.moves>N*N*.5&&!o.passed){const s=count(b,deadOf(b,es)),d=(s.B-s.W-o.komi)*(c===1?1:-1);if(d<-N*2)return{p:0,win,resign:true}}
 let m=L2[0];if(useful.length&&!open(m.p)&&m.n<useful[0].n*1.6)m=useful[0];
 if(rnd()<L.slip&&useful.length>3)m=useful[rnd()*Math.min(10,useful.length)|0];
 return{p:m.p,win}}

// analyse pour le coach : score moyen (vu de Noir, komi compris), chances de Noir, meilleurs coups, appartenance des points
function analyse(b,c,o){const r=search(b,c,{sims:o.sims||1500,ms:o.ms||1300,komi:o.komi,ban:o.ban,mode:o.mode}),R=r.root;
 return{score:r.score,win:c===1?r.win:1-r.win,own:[...r.own],best:R.m.map((p,i)=>({p,n:R.n[i]-r.pw[i],q:R.w[i]/R.n[i]})).sort((x,y)=>y.n-x.n).slice(0,6)}}

// lecture pour le sensei : suite probable après p, et coup que l'adversaire jouerait si on passait
function deep(b,c,o){const kid=(x,k,sims,ms)=>{const r=search(x,k,{sims,ms,komi:o.komi,mode:o.mode});let bi=-1,bn=-1;r.root.m.forEach((p,i)=>{const n=r.root.n[i]-r.pw[i];if(n>bn&&x.legal(p,k)&&!x.eye(p,k)){bn=n;bi=i}});return bi<0?0:r.root.m[bi]};
 const pv=[],x=b.clone();let k=c,p=o.p;for(let i=0;i<5&&p;i++){pv.push(p);x.play(p,k);if(o.mode==='atari'&&x.capn)break;k=3-k;p=i<4?kid(x,k,500,260):0}
 const y=b.clone();y.play(0,c);return{pv,thr:kid(y,3-c,700,400)}}

/* ---------- solveur vie et mort (petites zones fermées) ---------- */
function regionOf(b,t){const d=b.c[t],S=new Set([t]),Q=[t];for(const p of Q)for(const k of b.D){const q=p+k;if(!S.has(q)&&(b.c[q]===0||b.c[q]===d)){S.add(q);Q.push(q)}}return[...S]}
function alive2(b,t){const c=b.c[t],h=b.hd[t],seen=new Set;let eyes=0;for(const l of b.libs(t)){if(seen.has(l))continue;const R=[l];seen.add(l);let ok=1;for(let i=0;i<R.length;i++){let adj=0;for(const d of b.D){const q=R[i]+d,v=b.c[q];if(v===0){if(!seen.has(q)){seen.add(q);R.push(q)}}else if(v===c&&b.hd[q]===h)adj=1;else if(v!==3)ok=0}if(!adj)ok=0}if(ok)eyes++}return eyes>=2}
class Life{ // l'attaquant veut capturer la pierre t
 constructor(b,t,reg){this.t=t;this.d=b.c[t];this.a=3-this.d;this.reg=reg||regionOf(b,t);this.memo=new Map;this.n=0}
 k(b,c,ps){let s=c+''+ps+b.ko+':';for(const p of this.reg)s+=b.c[p];return s}
 moves(b,c){return this.reg.filter(p=>b.c[p]===0&&b.legal(p,c)&&!(c===this.d&&b.eye(p,c)))}
 // vrai si l'attaquant capture, c au trait
 kills(b,c,ps=0,dep=0){if(b.c[this.t]!==this.d)return true;if(alive2(b,this.t))return false;if(dep>26||this.n>250000)return false;
  if(c===this.a&&b.atari(this.t)&&b.legal(b.lib1(this.t),c))return true;
  const k=this.k(b,c,ps);if(this.memo.has(k))return this.memo.get(k);this.memo.set(k,false);this.n++;let r;
  if(c===this.a){r=false;for(const p of this.moves(b,c)){const x=b.clone();x.play(p,c);if(this.kills(x,this.d,0,dep+1)){r=true;break}}if(!r&&!ps){const x=b.clone();x.play(0,c);r=this.kills(x,this.d,1,dep+1)}}
  else{r=true;for(const p of this.moves(b,c)){const x=b.clone();x.play(p,c);if(!this.kills(x,this.a,0,dep+1)){r=false;break}}if(r){if(ps)r=false;else{const x=b.clone();x.play(0,c);r=this.kills(x,this.a,1,dep+1)}}}
  this.memo.set(k,r);return r}
 good(b,c){ // coups gagnants pour c
  return this.moves(b,c).filter(p=>{const x=b.clone();x.play(p,c);return this.kills(x,3-c)===(c===this.a)})}
}
/* ---------- solveur de capture (échelle, filet, contre-prise) ---------- */
function catches(b,t,c,dep=0){ // c au trait ; la chaîne t peut-elle être capturée ?
 const d=b.c[t],a=3-d;if(d!==1&&d!==2)return true;if(dep>60||catches.n++>30000)return false;const L=b.libs(t);
 if(c===a){if(L.length===1)return b.legal(L[0],a);if(L.length>2)return false;
  for(const p of L)if(b.legal(p,a)){const x=b.clone();x.play(p,a);if(catches(x,t,d,dep+1))return true}return false}
 if(L.length>2)return false;const M=new Set(L);for(const q of b.chain(t))for(const k of b.D){const r=q+k;if(b.c[r]===a){const z=b.libs(r);if(z.length<=(L.length>1?2:1))for(const m of z)M.add(m)}}
 for(const p of M)if(b.legal(p,d)){const x=b.clone();x.play(p,d);if(!catches(x,t,a,dep+1))return false}
 return L.length===1||(()=>{const x=b.clone();x.play(0,d);return catches(x,t,a,dep+1)})()}
function catchMoves(b,t){const a=3-b.c[t],S=new Set(b.libs(t));for(const l of[...S])for(const k of b.A)if(b.c[l+k]===0)S.add(l+k);
 return[...S].filter(p=>{if(!b.legal(p,a))return false;const x=b.clone();x.play(p,a);catches.n=0;return x.c[t]!==3-a||catches(x,t,3-a)})}
catches.n=0;
return{Board,policy,area,search,estimate,deadOf,count,genmove,analyse,deep,Life,alive2,regionOf,catches,catchMoves,LV}}

function goWorkerMain(E){onmessage=e=>{const q=e.data,b=E.Board.from(q.n,q.a,q);let r;
 if(q.cmd==='gen')r=E.genmove(b,q.c,{...q,ban:new Set(q.ban||[])});
 else if(q.cmd==='ana')r=E.analyse(b,q.c,{...q,ban:new Set(q.ban||[])});
 else if(q.cmd==='deep')r=E.deep(b,q.c,q);
 else if(q.cmd==='est'){const own=E.estimate(b,q.c,q.k||400);r={own:[...own],dead:E.deadOf(b,own)}}
 postMessage({id:q.id,...r})}}
if(typeof module!=='undefined')module.exports=GoEngine;
