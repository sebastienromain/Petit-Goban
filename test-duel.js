/* node test-duel.js : le protocole des parties à distance, sur un réseau simulé qui retarde, double et mélange les fiches */
const E=require('./engine.js')();const fs=require('fs');const GoDuel=new Function('E','k','h',fs.readFileSync(__dirname+'/duel.js','utf8')+';return GoDuel(E,k,h)');
const G=GoDuel(E,require('./regles.js').komi,(n,h)=>[[2,2],[n-3,n-3],[2,n-3],[n-3,2]].slice(0,h));let ok=0,ko=0;const V=(b,m)=>{b?ok++:(ko++,console.log('ERREUR',m))};
const base=(o={})=>({...G.Duel.neuve({n:9,g:'aire',h:0,c:1,id:'a',nm:'A'}),...o});
V(G.valide(base()),'neuve');for(const[m,o]of[['coup occupé',{mv:'0a0a'}],['hors goban',{mv:'2a'.replace('2a','zy')}],['taille',{n:6}],['epoque',{ep:-1}],['epoque nan',{ep:'1'}],['mv nombre',{mv:12}],['impair',{mv:'0a1'}],['trois passes',{mv:'zzzzzz'}],['handicap',{h:1}],['trop long',{mv:'zz'.repeat(900)}]])V(G.valide(base(o))===null,m);
V(G.valide(null)===null&&G.valide('x')===null&&G.valide([])===null,'déchets');V(G.valide(base({nn:['<b>\u202ex'+'y'.repeat(99),'']})).nn[0].length<=16,'nom borné');V(!/\u202e/.test(G.valide(base({nn:['a\u202eb','']})).nn[0]),'nom nettoyé');
let g=1;const rnd=()=>(g=(g*1103515245+12345)&0x7fffffff)/0x7fffffff;
for(let essai=0;essai<200;essai++){const D={},Q=[];const mk=(id,o)=>{D[id]=new G.Duel({id,nm:id,...o,pub:f=>{for(const k in D)if(k!==id){Q.push([k,JSON.stringify(f)]);if(rnd()<.2)Q.push([k,JSON.stringify(f)])}},maj(){}});D[id].publie()};
 // chaque destinataire reçoit les fiches d'un même auteur dans l'ordre (le transport le garantit), mais entre auteurs tout se mélange, et certaines se perdent
 const livre=n=>{for(let i=0;i<n&&Q.length;i++){const j=rnd()*Q.length|0,[k,s]=Q[j],id=JSON.parse(s).id;const p=Q.findIndex(q=>q[0]===k&&JSON.parse(q[1]).id===id);const[[kk,f]]=Q.splice(p,1);if(rnd()<.1)continue;D[kk].recoit(JSON.parse(f))}},tout=()=>{for(let r=0;r<6;r++){for(const k in D)D[k].publie();livre(400)}};
 mk('hote',{hote:1,st:G.Duel.neuve({n:9,g:'aire',h:0,c:1+(rnd()*2|0),id:'hote',nm:'H'})});mk('x',{});mk('y',{});mk('z',{voir:1});tout();
 V(D.hote.plein&&(D.x.coul>0)+(D.y.coul>0)===1&&D.z.coul===0,'places '+essai);const J=D.x.coul?D.x:D.y;
 for(let k=0;k<30;k++){const L=[D.hote,J],p=L[rnd()*2|0],s=p.st,t=s.mv.length/2%2+1;if(t===p.coul&&!s.fin)p.coup(rnd()*81|0);else if(rnd()<.15&&!p.dem)p.demande('undo');if(p.demandee)rnd()<.5?p.accepte():p.refuse();livre(rnd()*6|0)}tout();
 const c=JSON.stringify(D.hote.st);V(['x','y','z'].every(k=>JSON.stringify(D[k].st)===c),'accord '+essai+' '+c+' '+JSON.stringify(J.st));V(G.valide(D.hote.st),'valide')
 // accords simultanés sur le compte
 D.hote.change({mv:'zzzz',mo:'',ok:[0,0]});tout();D.hote.accord();J.accord();tout();V(['hote','x','y','z'].every(k=>D[k].st.ok.join()==='1,1'),'double accord');}
{const D={},mk=(id,o)=>{D[id]=new G.Duel({id,nm:id,...o,pub:f=>{for(const k in D)if(k!==id)D[k].recoit(JSON.parse(JSON.stringify(f)))},maj(){}});D[id].publie()};mk('a',{hote:1,st:G.Duel.neuve({n:9,g:'aire',h:0,c:1,id:'a',nm:'A'})});mk('b',{});D.a.publie();D.b.publie();D.a.coup(40);D.b.coup(41);D.a.coup(42);
 // refuser une demande ne bloque pas la suivante, même sur la même position
 for(let i=0;i<3;i++){D.a.demande('undo');V(D.b.demandee,'demande '+i);D.b.refuse();V(!D.a.dem&&!D.b.demandee,'refus '+i)}D.a.demande('undo');D.b.accepte();V(D.a.st.mv.length===4&&D.b.st.mv===D.a.st.mv,'reprise après refus')}
// la règle de comptage voyage avec la partie
for(const[r,h,k]of[['fr',0,7.5],['cn',2,2.5],['us',3,2.5],['jp',0,6.5],['kr',4,.5]]){const q=G.Duel.neuve({n:9,g:'aire',h,c:1,id:'a',nm:'A',rg:r});V(q.r===r&&q.komi===k,'règle '+r);const v=G.valide(JSON.parse(JSON.stringify({...q,komi:99})));V(v&&v.r===r&&v.komi===k,'règle reçue '+r)}
{const q=G.Duel.neuve({n:9,g:'aire',h:0,c:1,id:'a',nm:'A'});V(q.r==='fr','règle par défaut');V(!G.valide({...q,r:'xx'}),'règle inconnue');const a={...q};delete a.r;V(G.valide(a).r==='fr','ancienne partie sans règle')}
console.log(ok,'vérifications',ko,'erreur(s)');process.exit(ko?1:0);
