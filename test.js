/* node test.js : vérifie toutes les leçons et tous les exercices avec le moteur */
const E=require('./engine.js')(),U=require('./lessons.js'),P=require('./problems.js'),D=require('./diagram.js');let bad=0,nb=0;const er=(w,m)=>{bad++;console.log('ERREUR',w,m)};
const swap=a=>a.map(v=>v?3-v:0);
function solveCheck(w,a,n,t,g,reg,sol){const b=E.Board.from(n,a),tp=b.pt(...t);if(b.cap[1]||b.cap[2])return er(w,'capture à la pose');let good;
 if(g==='catch')good=E.catchMoves(b,tp);else{const L=new E.Life(b,tp,reg&&reg.map(p=>b.pt(...p)));good=L.good(b,g==='kill'?3-b.c[tp]:b.c[tp]);const oth=L.kills(b,g==='kill'?b.c[tp]:3-b.c[tp]);if(g==='kill'&&oth)er(w,'déjà mort')
   if(g==='live'&&!oth)er(w,'déjà vivant')}
 const G=good.map(p=>b.xy(p).join(''));if(!G.length)er(w,'aucune solution');if(sol&&(G.length!==1||G[0]!==sol))er(w,'solution '+G+' attendu '+sol);return G}
const pb=k=>{const[s,i]=k.split(':'),o=P[s][i];if(!o)throw Error(k);return o};
for(const u of U)for(const l of u.L)l.S.forEach((s,i)=>{nb++;const w=l.id+' #'+(i+1);try{
 if(s.pb){pb(s.pb);return}
 if(s.gm){const x=new E.Board(9);U.GAME.forEach(([X,Y],j)=>{const p=x.pt(X,Y);if(!x.legal(p,j%2+1))er(w,'partie');x.play(p,j%2+1)});const c=E.count(x);if(c.B!==45||c.W!==36)er(w,'score '+c.B+' '+c.W);return}
 const g=D(s.d,s.n),b=E.Board.from(s.n,g.a);if(b.cap[1]||b.cap[2])er(w,'capture à la pose');
 const mortes=g.marks.filter(m=>m.k==='dead').map(m=>b.pt(m.x,m.y)),sc=E.count(b,mortes);
 if(s.cpt&&(sc.B!==s.cpt[0]||sc.W!==s.cpt[1]))er(w,'compte '+sc.B+' '+sc.W);
 if(s.cpt||s.rap){const T=g.marks.filter(m=>m.k==='tb'||m.k==='tw');for(const m of T)if(sc.T[b.pt(m.x,m.y)]!==(m.k==='tb'?1:2))er(w,'territoire '+m.x+','+m.y);if(s.rap&&[1,2].some(v=>T.filter(m=>m.k===(v===1?'tb':'tw')).length!==s.rap[v-1]))er(w,'vides')}
 if(s.mort){const t=b.pt(...g.hi[0]),reg=[];for(let y=0;y<4;y++)for(const x of[5,6])reg.push(b.pt(x,y));const L=new E.Life(b,t,reg);if(!L.kills(b,2))er(w,'pas morte');const V=new E.Life(b,b.pt(1,0));if(V.kills(b,1))er(w,'coin pas vivant')}
 for(const c of s.ok||'')if(!g.pts[c]&&!(c==='o'||c==='x')||(c==='o'||c==='x')&&!g.hi.length)er(w,'point '+c);
 if(s.k==='move'&&s.ok)for(const c of s.ok){const p=b.pt(...g.pts[c]),t=s.t||1;if(!b.legal(p,t))er(w,'illégal');const x=b.clone();x.play(p,t);if(s.g==='cap'&&!x.capn)er(w,'ne capture pas');if(!s.g&&x.atari(p))er(w,'reste en atari')}
 if(s.k==='quiz'){for(const v of[0,1]){if(s.a_===0)continue;const o=Array.isArray(s.opts[0])?s.opts[v]:s.opts,a=Array.isArray(s.a)?s.a[v]:s.a;if(!o||!(a<o.length))er(w,'quiz '+v)}}
 if(s.an&&s.an!=='*'){const x=b.clone();let c=s.t||1;for(const q of s.an){const p=x.pt(...g.pts[q]);if(x.c[p])er(w,'démo occupée '+q);x.play(p,c);c=3-c}}
 if(s.seq){const x=b.clone();let c=s.t||1;for(const q of s.seq){const p=x.pt(...q);if(!x.legal(p,c))er(w,'suite');x.play(p,c);c=3-c}}
 if(s.k==='solve'){if(!g.hi.length)return er(w,'cible');console.log(w,s.g,'->',(solveCheck(w,g.a,s.n,g.hi[0],s.g)||[]).join(' '))}
 }catch(e){er(w,e.message)}});
for(const k in P)P[k].forEach((o,i)=>{nb++;const g=D(o.d,9),live=k.startsWith('live');solveCheck(k+':'+i,g.a,9,[+o.t[0],+o.t[1]],live?'live':k.startsWith('kill')?'kill':'catch',o.r&&o.r.split(' ').map(z=>[+z[0],+z[1]]),o.s)});
// affirmations des quiz de formes et d'échelle
const st=(d,g,n=7)=>{const q=D(d,n),b=E.Board.from(n,q.a),t=b.pt(...q.hi[0]),L=new E.Life(b,t);return[L.kills(b,1),L.kills(b,2)]};
console.log('4 en ligne',st('....xO/xxxxxO/OOOOOO'),'carré',st('..xO/..xO/xxxO/OOOO'));
for(const d of['/..X/.Xo/.X','/..X/.Xo/.X///......O']){const q=D(d,9),b=E.Board.from(9,q.a);console.log('échelle',E.catchMoves(b,b.pt(...q.hi[0])).map(p=>b.xy(p)+''))}
const f=D('.OO/OXXO/.OXO/..X',5),fb=E.Board.from(5,f.a);console.log('libertés après extension',fb.libs(fb.pt(2,3)).length);
// la voie : chaque leçon y figure une fois, avec les paroles du sensei ; les exercices existent
{const{VOIE,TUTO}=require('./voie.js'),ids=U.flatMap(u=>u.L.map(l=>l.id)),seen=VOIE.flatMap(v=>v.I).filter(i=>typeof i==='string');for(const i of ids)if(seen.filter(q=>q===i).length!==1||!TUTO[i])er('voie',i);for(const i of seen)if(!ids.includes(i))er('voie inconnue',i);
 const K=new Set;for(const v of VOIE)for(const i of v.I)if(i.k){nb++;if(K.has(i.k))er('clé',i.k);K.add(i.k);(i.pb||[]).forEach(pb);if(!i.x||i.x.length!==2)er('texte',i.k);if(i.lire)for(const v of['adulte','enfant'])for(const s of require('./esprit.js')[v].S)if(s.d&&s.d[0].split('|').some(r=>r.length!==s.d[1])||s.d&&s.d[0].split('|').length!==s.d[1])er('figure',s.h)}
 for(const i in TUTO)for(const t of TUTO[i].flat())if(t.length>330)er('long '+t.length,i)}
// le livre : diagrammes rejoués par le moteur, fichier à jour, liens et mots corrects
{const{js,L0}=require('./livre/construire.js'),C=[...L0.P.flatMap(p=>p.C),L0.fin];nb+=C.length;if(require('fs').readFileSync(__dirname+'/livre.js','utf8')!==js)er('livre.js pas à jour','relancer node livre/construire.js');if(new Set(C.map(c=>c.id)).size!==C.length)er('chapitre','en double');for(const m of(L0.avant+C.map(c=>c.h).join('')).matchAll(/href="#(\w+)"/g))if(!C.some(c=>c.id===m[1]))er('lien',m[1]);for(const c of C)if(/undefined|NaN/.test(c.h))er('texte',c.id)}
// les styles du livre ne débordent pas sur le jeu
{const s=require('fs').readFileSync(__dirname+'/style.css','utf8'),i=s.indexOf('/* le livre */'),L=s.slice(i,s.indexOf('\n.opt.sn{',i)).replace(/\/\*.*?\*\//g,'');nb++;if(i<0)er('style','bloc du livre introuvable');for(const m of L.matchAll(/(?:^|[}{])\s*([^{}@]+)\{/g))for(const q of m[1].split(','))if(!/^\s*(\.livre|\.set\.liv)(?![\w-])/.test(q))er('style du livre qui déborde',q.trim())}
// le lexique : exemples légaux, prises annoncées, deux textes, un mot retrouvé par clé
{const{LEXIQUE,lexDecoupe,lexFigure}=require('./lexique.js'),K=new Set;for(const w of LEXIQUE){nb++;if(K.has(w.k))er('clé',w.k);K.add(w.k);if(w.x.length!==2||w.x.some(t=>!t||t.length>330))er('texte',w.k);if(w.ex)continue;const g=lexFigure(w),b=E.Board.from(g.n,g.a);let c=g.f,cap=0;for(const p of g.s){{const q=b.pt(...p);if(!b.legal(q,c)){er('coup illégal '+p,w.k);break}b.play(q,c);cap+=b.capn}c=3-c}if(cap!==(w.c||0))er('prises '+cap,w.k);for(let p=0;p<b.S;p++)if((b.c[p]===1||b.c[p]===2)&&!b.libs(p).length)er('sans liberté',w.k)}
 const cl=t=>(lexDecoupe(t,new Set)||[]).filter(q=>q[1]).map(q=>q[1]).join();for(const[t,r]of[['Un double atari, puis un atari.','datari,atari'],['L’Échelle, le ko et les faux yeux','echelle,ko,fauxoeil'],['Rejoue les yeux fermés, une bonne base, un coup','' ],['Une chaîne a deux libertés, la chaîne vit','chaine,liberte'],['Kosumi et komi','kosumi,komi'],['On coupe !','coupe'],['le principe de base','']])if(cl(t)!==r)er('mots « '+t+' » → '+cl(t),'lexique')}
// valeur d'un coup : banque et leçon recalculées à partir de zéro
{const GV=require('./valeur.js'),V=GV(E),{VALS}=GV,xy=(b,t)=>t.split(' ').map(q=>b.pt(+q[0],+q[1]));
 const verif=(w,d,n,Z)=>{const b=E.Board.from(n,D(d,n).a),g=V.zones(b);if(g.length!==Z.length)er(w,'zones '+g.length);for(const[v,p,q]of Z){const z=g.find(R=>R.includes(xy(b,p)[0]));if(!z)return er(w,'zone');const r=V.vaut(b,z),A=V.joue(b,xy(b,p),1),B=V.joue(b,xy(b,q),2),s=V.sc(A)-V.sc(B),ca=V.camp(A),cb=V.camp(B),ch=Object.keys(ca).filter(k=>ca[k]!==cb[k]);if(r.v!==v||s!==v||ch.length*2!==v)er(w,`valeur ${r.v} ${s} ${ch.length} attendu ${v}`)}};
 VALS.un.forEach(([d,...Z],i)=>{nb++;verif('un '+i,d,7,Z)});VALS.deux.forEach(([d,...Z],i)=>{nb++;verif('deux '+i,d,9,Z);if(Math.abs(Z[0][0]-Z[1][0])<4)er('deux '+i,'trop proches')});
 for(const s of U.flatMap(u=>u.L).find(l=>l.id==='valeur').S){const d=(s.d||'').replace(/[+%#=]/g,'.');if(s.vb)verif('leçon',d,s.n,[[s.ch*2,s.vb,s.vw]]);if(s.duo2)verif('leçon',d,s.n,s.duo2)}}
// groupes solides, pierres isolées : chaque lien est relu à partir de zéro
{const{LIENS,lienTient}=require('./liens.js'),xy=(b,t)=>t.split(' ').map(q=>b.pt(+q[0],+q[1]));LIENS.forEach((o,i)=>{nb++;const w='lien '+i,n=o.n||7,g=D(o.d,n),b=E.Board.from(n,g.a);if(b.cap[1]||b.cap[2])er(w,'capture à la pose');if(o.w.length!==2)er(w,'texte');
  if(o.q==='seule'){o.AB.forEach((t,k)=>{const[p,q]=xy(b,t);if(b.c[p]!==1||b.c[q]!==1)return er(w,'pierre');if(lienTient(E,b,p,q,2)!==(k!==o.seul))er(w,'AB '+k)});return}
  const[p,q]=g.hi.map(z=>b.pt(...z)),v=lienTient(E,b,p,q);if(g.hi.length!==2)er(w,'deux pierres');if(v!==(o.q==='oui'))er(w,'lien '+v);if(o.q==='soin'){const S=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const z=b.pt(x,y);if(!b.legal(z,1))continue;const c=b.clone();c.play(z,1);if(lienTient(E,c,p,q)&&!c.atari(p)&&!c.atari(q))S.push(x+''+y)}if(S.sort().join()!==o.ok.split(' ').sort().join())er(w,'réparer '+S)}});
 for(const u of U)for(const l of u.L)l.S.forEach((s,i)=>{for(const[p,q,r]of s.li||[]){nb++;const b=E.Board.from(s.n,D(s.d,s.n).a),v=lienTient(E,b,b.pt(...p),b.pt(...q),2);if(v!==r)er(l.id+' #'+(i+1),'lien '+p+' '+q+' '+v)}})}
console.log(nb,'éléments,',bad,'erreur(s)');process.exit(bad?1:0)
