/* Partie à distance : le protocole, sans réseau ni affichage (vérifié par test.js).
   Chaque participant publie une seule fiche, toujours complète : qui il est, et la partie telle qu'il la connaît.
   st (la partie) : ep = numéro d'époque, qui augmente à chaque événement autre qu'un coup ; mv = les coups, deux signes chacun ;
   s = places [noir, blanc] ; nn = noms ; mo = pierres mortes proposées ; ok = accords sur le compte ; fin = {w, how}.
   Règle unique pour s'accorder : la plus haute époque l'emporte, puis la partie la plus longue, puis l'hôte. */
function GoDuel(E,komiDe,hand){
 const P2=i=>i<0?'zz':i.toString(36).padStart(2,'0'),code=L=>L.map(P2).join(''),lit=s=>(s.match(/../g)||[]).map(q=>q==='zz'?-1:parseInt(q,36));
 const mot=(t,k)=>typeof t==='string'?t.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').trim().slice(0,k):'';
 // relit une partie reçue : tout est vérifié, chaque coup est rejoué
 function valide(q){try{if(!q||typeof q!=='object')return null;const g=q.g==='atari'?'atari':'aire',n=q.n,h=q.h|0;if(![5,7,9,13,19].includes(n)||h<0||h>9||h===1||typeof q.mv!=='string'||q.mv.length>1600||!/^([0-9a-z]{2})*$/.test(q.mv)||!Number.isInteger(q.ep)||q.ep<0||q.ep>1e6)return null;
   const mv=lit(q.mv),b=new E.Board(n);if(h)for(const p of hand(n,h))b.play(b.pt(...p),1);b.last=b.last2=0;b.cap=[0,0,0];const H=new Set([b.key()]);let c=h?2:1,ps=0;
   for(let k=0;k<mv.length;k++){const i=mv[k];if(i>=n*n||ps>1)return null;const p=i<0?0:b.pt(i%n,i/n|0);if(p){if(!b.legal(p,c))return null;b.play(p,c);const y=b.key();if(H.has(y))return null;H.add(y);if(g==='atari'&&b.capn&&k<mv.length-1)return null;ps=0}else{b.play(0,c);ps++}c=3-c}
   const s=Array.isArray(q.s)?[mot(q.s[0],24),mot(q.s[1],24)]:['',''],nn=Array.isArray(q.nn)?[mot(q.nn[0],16),mot(q.nn[1],16)]:['',''],ok=Array.isArray(q.ok)?[q.ok[0]?1:0,q.ok[1]?1:0]:[0,0];
   const mo=typeof q.mo==='string'&&/^([0-9a-z]{2})*$/.test(q.mo)&&q.mo.length<=2*n*n&&ps>1?q.mo:null,fin=q.fin&&(q.fin.w===1||q.fin.w===2)?{w:q.fin.w,how:mot(q.fin.how,60)}:null;
   const r=q.r==null?'fr':q.r;if(!['fr','cn','us','jp','kr'].includes(r))return null;return{ep:q.ep,g,n,h,r,komi:komiDe(h,r),mv:q.mv,s,nn,mo,ok,fin}}catch(e){return null}}
 const pareil=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 class Duel{
  /* o : {id, nm, st (hôte ou reprise), hote, voir (spectateur), pub(fiche), maj(raison)} */
  constructor(o){Object.assign(this,o);this.id=o.id;this.nm=mot(o.nm,16)||'Joueur';this.F=new Map;this.st=o.st?valide(o.st):null;this.dem=null;this.rep=null;this.re=null}
  static neuve({n,g,h,c,id,nm,rg}){const s=['',''],nn=['',''];s[c-1]=id;nn[c-1]=nm;return{ep:0,g,n,h,r:rg||'fr',komi:komiDe(h,rg),mv:'',s,nn,mo:null,ok:[0,0],fin:null}}
  get coul(){return this.st?this.st.s.indexOf(this.id)+1:0}
  get plein(){return!!(this.st&&this.st.s[0]&&this.st.s[1])}
  get adv(){const c=this.coul;return c&&this.F.get(this.st.s[2-c])||null}
  get spectateurs(){const s=this.st?this.st.s:[];return[...this.F.values()].filter(f=>f.ici&&!s.includes(f.id)&&f.r!==-1)}
  la(c){const i=this.st&&this.st.s[c-1];return!!i&&(i===this.id||!!(this.F.get(i)||{}).ici)}
  fiche(){return{id:this.id,nm:this.nm,r:this.coul||(this.voir||this.plein?0:-1),h:this.hote?1:0,st:this.coul||this.hote?this.st:null,dem:this.dem,rep:this.rep,re:this.re,ici:1}}
  publie(){this.pub(this.fiche())}
  // un changement décidé ici
  change(o,bump=1){this.st={...this.st,...o,ep:this.st.ep+bump};this.dem=null;this.publie();this.maj('moi')}
  // fiche reçue (ou {id, ici:0} quand quelqu'un s'en va)
  recoit(f,direct=1){if(!f||typeof f!=='object')return;const id=mot(f.id,24);if(!id||id===this.id)return;const a=this.F.get(id);
   if(f.ici===0){if(a&&a.ici){a.ici=0;this.maj('absent')}return}
   const x={id,nm:mot(f.nm,16)||'Quelqu’un',r:[1,2,-1].includes(f.r)?f.r:0,h:f.h?1:0,ici:direct?1:(a?a.ici:0),dem:f.dem&&/^(undo|rev)$/.test(f.dem.k)?{k:f.dem.k,ep:f.dem.ep|0,l:f.dem.l|0,t:+f.dem.t||0}:null,rep:f.rep&&{t:+f.rep.t||0},re:f.re&&Number.isInteger(f.re.k)&&f.re.k>=0&&f.re.k<9?{k:f.re.k,t:+f.re.t||0}:null};
   if(!a&&this.F.size>=60)return;this.F.set(id,x);const neuf=direct&&(!a||!a.ici);let r=neuf?'arrive':a&&direct&&x.re&&(!a.re||a.re.t!==x.re.t)?'mot':'fiche';this.qui=x;
   const v=f.st&&valide(f.st);
   if(v&&(x.h||(this.st||v).s.includes(id))){const s=this.st;let d=1;
    if(s){d=v.ep-s.ep||v.mv.length-s.mv.length;if(!d&&v.mv===s.mv&&v.mo===s.mo&&!pareil(v,s)&&pareil({...v,ok:0},{...s,ok:0})){const ok=[v.ok[0]|s.ok[0],v.ok[1]|s.ok[1]];d=pareil(ok,s.ok)?0:1;v.ok=ok}else if(!d&&!pareil(v,s)&&x.h)d=1}
    if(d>0){this.st=v;this.dem=null;r='partie';if(this.coul)this.publie()}else if(this.coul&&direct&&(d<0||!d&&this.hote&&!pareil(v,s)))this.publie()}
   // l'hôte donne la place libre au premier qui la demande
   if(this.hote&&x.r===-1&&direct&&this.st&&!this.plein&&!this.st.fin){const i=this.st.s[0]?1:0,s=[...this.st.s],nn=[...this.st.nn];s[i]=id;nn[i]=x.nm;this.st={...this.st,s,nn,ep:this.st.ep+1};r='place';this.publie()}
   else if(neuf)this.publie();
   if(this.dem&&x.rep&&this.adv===x&&x.rep.t===this.dem.t){this.dem=null;r='refus'}
   if(r==='fiche'&&!(a&&!pareil(a.dem,x.dem)))return;this.maj(r)}
  coup(i){if(this.st.fin)return false;const v=valide({...this.st,mv:this.st.mv+P2(i)});if(!v)return false;this.st=v;this.dem=null;this.publie();return true}
  demande(k){this.dem={k,ep:this.st.ep,l:this.st.mv.length/2,t:Math.max(Date.now(),(this.tq||0)+1)};this.tq=this.dem.t;this.rep=null;this.publie()}
  // la demande de l'autre joueur, si elle porte bien sur la position actuelle
  get demandee(){const a=this.adv,d=a&&a.dem;return d&&d.ep===this.st.ep&&d.l===this.st.mv.length/2&&!(this.rep&&this.rep.t===d.t)?d:null}
  refuse(){const d=this.demandee;if(d){this.rep={t:d.t};this.publie()}}
  accepte(){const d=this.demandee,s=this.st;if(!d)return;if(d.k==='rev')return this.change({s:[s.s[1],s.s[0]],nn:[s.nn[1],s.nn[0]],mv:'',mo:null,ok:[0,0],fin:null});
   const k=s.mv.length/2,trait=(k%2)^(s.h?1:0)?2:1,lui=3-this.coul,ote=trait===lui?2:1;if(k<ote)return this.refuse();this.change({mv:s.mv.slice(0,-2*ote)})}
  abandon(){this.change({fin:{w:3-this.coul,how:'par abandon'}})}
  morts(L){this.change({mo:code(L),ok:[0,0]})}
  accord(){const ok=[...this.st.ok];ok[this.coul-1]=1;this.change({ok},0)}
  continuer(){this.change({mv:this.st.mv.replace(/(zz)+$/,''),mo:null,ok:[0,0]})}
  dit(k){this.re={k,t:Date.now()};this.publie()}}
 return{Duel,valide,code,lit}}
