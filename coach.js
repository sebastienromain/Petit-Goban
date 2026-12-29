/* Coach : traduit l'analyse du moteur en phrases. Chaque texte est [enfant, adulte]. */
function GoCoach(E){
 const adj=(b,p,c)=>{const S=new Map;for(const d of b.D)if(b.c[p+d]===c)S.set(b.hd[p+d],p+d);return[...S.values()]};
 const chains=(b,c)=>{const S=new Set;for(let p=0;p<b.S;p++)if(b.c[p]===c)S.add(b.hd[p]);return[...S]};
 const caught=(b,t,c)=>{E.catches.n=0;return b.libs(t).length<3&&E.catches(b,t,c)}; // c au trait
 const pl=(n,w)=>n+' '+(typeof PLU==='function'?PLU(n,w):w.split('|')[n>1?1:0]);
 // chaînes de c que l'adversaire capturerait s'il jouait maintenant
 const threats=(b,c)=>chains(b,c).filter(t=>caught(b,t,3-c));
 const after=(b,p,c)=>{const x=b.clone();x.play(p,c);return x};
 const nearest=(b,p,c)=>{const[X,Y]=b.xy(p);let m=99;for(let q=0;q<b.S;q++)if(c?b.c[q]===c:b.c[q]===1||b.c[q]===2){const[x,y]=b.xy(q);m=Math.min(m,Math.max(Math.abs(x-X),Math.abs(y-Y)))}return m};
 // à quoi sert ce coup ? {k: idée générale, t: explication}
 function why(b,p,c,own){const o=3-c,x=after(b,p,c),mine=adj(b,p,c),his=adj(b,p,o),O=o===1?'Noir':'Blanc';
  if(x.capn)return{k:'cap',t:[`Ce coup capture ${pl(x.capn,'pierre|pierres')}.`,`Ce coup capture ${pl(x.capn,'pierre|pierres')}.`]};
  const inDanger=threats(b,c),saved=inDanger.filter(t=>x.c[t]===c&&!caught(x,t,o)&&(b.libs(t).length<3));
  if(saved.length)return{k:'save',t:['Il sauve une chaîne qui allait être capturée.','Il met à l’abri une chaîne qui allait être capturée.']};
  const got=his.filter(t=>x.c[t]===o&&caught(x,t,o));
  if(got.length&&!x.atari(p))return{k:'catch',t:[`La chaîne de ${O} ne peut plus s’échapper.`,`La chaîne de ${O} ne peut plus s’échapper.`]};
  if(his.length>1)return{k:'cut',t:[`Il coupe : deux chaînes de ${O} ne peuvent plus se donner la main ici.`,`Il sépare deux chaînes de ${O} et les affaiblit.`]};
  if(mine.length>1)return{k:'link',t:['Tes pierres se donnent la main : plus solide !','Il relie tes chaînes et supprime une faiblesse.']};
  if(his.some(t=>x.atari(t))&&!x.atari(p))return{k:'atari',t:[`Atari ! ${O} doit répondre.`,`Atari : ${O} doit répondre, tu gardes l’initiative.`]};
  const[X,Y]=b.xy(p),h=Math.min(X,Y,b.n-1-X,b.n-1-Y),dA=nearest(b,p,0),dO=nearest(b,p,o),dM=nearest(b,p,c);
  if(dA>2||dA===99)return{k:'big',t:['Il s’installe dans un grand espace vide.','Il occupe un grand espace encore vide.']};
  if(his.length||dO<=1)return h<=1?{k:'close',t:['Il ferme la barrière près du bord.','Il ferme la frontière au bord.']}:{k:'block',t:[`Il empêche ${O} d’avancer.`,`Il bloque la progression de ${O} et fixe la frontière.`]};
  if(dM<=2)return{k:'grow',t:['Il agrandit ton espace en restant près de tes amies.','Il agrandit ta zone en gardant tes pierres reliées.']};
  return{k:'reduce',t:[`Il réduit l’espace de ${O}.`,`Il limite la zone de ${O}.`]}}
 const IDEA={cap:['Cherche bien : tu peux capturer !','Une capture est possible.'],save:['Une de tes chaînes a besoin d’aide.','Une de tes chaînes doit être secourue.'],catch:['Une chaîne ennemie peut être attrapée.','Une chaîne adverse peut être prise.'],cut:['Tu peux couper deux chaînes ennemies.','Une coupe est possible.'],link:['Pense à relier tes pierres.','Pense à relier tes pierres.'],atari:['Un atari est intéressant.','Un atari est intéressant.'],big:['Il reste un grand espace vide. Va t’y installer !','Un grand espace est libre : occupe-le avant l’adversaire.'],close:['C’est le moment de fermer les barrières.','C’est le moment de fermer les frontières au bord.'],block:['Empêche l’autre d’entrer chez toi.','Bloque l’avancée adverse et fixe la frontière.'],grow:['Agrandis ton espace, sans coller tes pierres.','Agrandis ta zone d’un coup large.'],reduce:['L’autre a un grand espace : réduis-le.','La zone adverse grandit : réduis-la.']};
 // conseil avant de jouer, sans donner le point
 function before(b,c,A){const T=threats(b,c);if(T.length)return{warn:T,t:['Danger ! La chaîne marquée peut être capturée.','Danger : la chaîne marquée peut être capturée.']};
  if(!A||!A.best.length)return null;let open=0;for(const p of b.em.slice(0,b.ne))if(Math.abs(A.own[p])<.75)open++;
  if(b.ne<b.n*b.n*.6&&!open)return{t:['Tout est partagé. Tu peux passer.','Les frontières sont fixées : tu peux passer.']};
  return{t:IDEA[why(b,A.best[0].p,c,A.own).k]}}
 // jugement d'un coup joué
 function judge(b,p,c,A,A1,mode){const s=c===1?1:-1,top=A.best[0],x=after(b,p,c),o=3-c;
  const loss=mode==='atari'?(A.win-A1.win)*s*20:(A.score-A1.score)*s,w=why(b,p,c,A.own),big=b.n>9?1.7:1;
  if(!top||top.p===p||loss<3*big)return{lv:0,loss:Math.max(0,loss),t:w.t};
  const bw=why(b,top.p,c,A.own),lost=threats(x,c),bx=after(b,top.p,c),kept=lost.filter(t=>b.c[t]!==c||!caught(bx,t,o)),mine=A.own[p]*s,[X,Y]=b.xy(p),h=Math.min(X,Y,b.n-1-X,b.n-1-Y),O=o===1?'Noir':'Blanc';let r,mk=[];
  if(x.atari(p)&&!x.capn&&lost.includes(x.hd[p])){r=[`Ta pierre n’a plus qu’une liberté : ${O} va la prendre.`,`Cette chaîne n’a plus qu’une liberté : ${O} la capture.`];mk=x.chain(p)}
  else if(h===0&&!x.capn&&b.ne>b.n*b.n*.5&&!kept.some(t=>t!==x.hd[p]))r=['Tout au bord, on n’entoure presque rien. Vise plutôt la 3e ligne.','Au bord, on n’entoure presque rien. Vise plutôt la troisième ligne.'];
  else if(kept.length&&kept.every(t=>t===x.hd[p])){r=[`${O} peut attraper la pierre que tu viens de poser.`,`${O} peut capturer la pierre que tu viens de poser.`];mk=x.chain(p)}
  else if(kept.length){r=['Une de tes chaînes est en danger, et ce coup ne l’aide pas.','Une de tes chaînes est en danger et ce coup ne la protège pas.'];mk=x.chain(kept.find(t=>t!==x.hd[p]))}
  else if(bw.k==='cap'||bw.k==='catch')r=['Tu avais une chaîne ennemie à attraper !','Une chaîne adverse était prenable.'];
  else if(mine>.78)r=['Cet endroit était déjà à toi. Jouer chez soi ne rapporte rien.','Ce point t’était déjà acquis : y jouer ne rapporte rien.'];
  else if(mine<-.72)r=[`C’est chez ${O} : ta pierre aura du mal à y vivre.`,`C’est la zone de ${O} : la pierre y survivra difficilement.`];
  else if(bw.k==='big')r=['C’est trop petit : un grand espace vide t’attend.','Trop petit : un grand espace vide restait à prendre.'];
  else r=['Un autre endroit était plus utile.',`${w.t[1]} Mais un autre point pressait davantage.`];
  return{lv:loss>=5*big?2:1,loss,t:r,best:top.p,bt:bw.t,bk:bw.k,mk}}
 return{why,before,judge,threats,IDEA}}
if(typeof module!=='undefined')module.exports=GoCoach;
