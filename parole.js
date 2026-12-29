/* La parole du sensei : décrire un coup avec des mots simples et un vrai sujet.
   « tu » quand c'est l'élève qui joue, « il » quand c'est l'adversaire : jamais « il » pour parler du coup lui-même.
   dit(b,p,c,moi) rend {k: idée tactique, n: nom de la forme, f: ce que fait le joueur (« tu sautes une intersection »), q: pourquoi, une phrase, m: le mot de métier, à dire une seule fois}. */
function GoParole(Co){
 const line=(b,x,y)=>Math.min(x,y,b.n-1-x,b.n-1-y)+1,une=(n,w='pierre|pierres')=>n>1?n+' '+(typeof PLU==='function'?PLU(n,w):w.split('|')[n>1?1:0]):'une '+w.split('|')[0],cap1=t=>t[0].toUpperCase()+t.slice(1);
 // l'ouverture : ce qui se passe dans un coin (13 × 13 et 19 × 19)
 function coin(b,p,c){if(b.n<13)return null;const h=b.n>>1,[X,Y]=b.xy(p),qx=X<h?0:X>h?1:-1,qy=Y<h?0:Y>h?1:-1,l=line(b,X,Y),far=b.n===19?7:6;if(qx<0||qy<0||l<2||l>5)return null;const cx=qx?b.n-1-X:X,cy=qy?b.n-1-Y:Y;let M=0,O=0;
  for(let y=0;y<far;y++)for(let x=0;x<far;x++){const q=b.pt(qx?b.n-1-x:x,qy?b.n-1-y:y);if(b.c[q]===c)M++;else if(b.c[q]===3-c)O++}
  if(cx<5&&cy<5&&!M&&!O)return['coin','tu prends un coin vide','il prend un coin vide','C’est un très bon début : dans un coin, peu de pierres suffisent pour faire un territoire.','C’est un bon début pour lui : dans un coin, peu de pierres suffisent pour faire un territoire.'];
  if(cx===2&&cy===2&&O&&!M)return['san','tu entres au fond de son coin','il entre au fond de ton coin','Tu pourras y vivre. En échange, il aura un mur solide tourné vers l’extérieur.','Il pourra y vivre. En échange, tu auras un mur solide : à toi de choisir de quel côté.','C’est une invasion au point 3-3.'];
  if(cx<far&&cy<far&&O===1&&!M)return['kakari','tu t’approches de sa pierre de coin','il s’approche de ta pierre de coin','Tu l’empêches de garder tout le coin pour lui.','Il veut t’empêcher de garder tout le coin pour toi.','Cette approche s’appelle un kakari.'];
  if(cx<far&&cy<far&&M===1&&!O)return['shimari','tu fermes ton coin','il ferme son coin','Avec ces deux pierres, le coin est presque à toi.','Avec ces deux pierres, le coin est presque à lui.','Fermer son coin s’appelle un shimari.'];return null}
 // la forme du coup, vue sur le goban
 function forme(b,p,c){const o=3-c,[X,Y]=b.xy(p),at=(x,y)=>x<0||y<0||x>=b.n||y>=b.n?3:b.c[b.pt(x,y)],D=[[1,0],[-1,0],[0,1],[0,-1]],G=[[1,1],[1,-1],[-1,1],[-1,-1]],l=line(b,X,Y);
  const own=D.filter(([i,j])=>at(X+i,Y+j)===c),opp=D.filter(([i,j])=>at(X+i,Y+j)===o),dg=G.filter(([i,j])=>at(X+i,Y+j)===c);
  // où va un saut, par rapport à la pierre dont il part
  const vers=q=>{const d=l-line(b,...q);return d>0?['Tu avances vers le centre, sans te laisser enfermer.','Il avance vers le centre, pour ne pas se laisser enfermer.']:d<0?['Tu descends vers le bord, pour t’y appuyer.','Il descend vers le bord, pour s’y appuyer.']:null};
  const tete=D.find(([i,j])=>at(X+i,Y+j)===o&&at(X+2*i,Y+2*j)===o&&(at(X+j,Y+i)===c||at(X-j,Y-i)===c||at(X+i+j,Y+j+i)===c||at(X+i-j,Y+j-i)===c));
  if(tete)return['tête','tu te places juste devant ses pierres','il se place juste devant tes pierres','Elles ne peuvent plus avancer tout droit.','Elles ne peuvent plus avancer tout droit.'];
  if(own.length&&opp.length)return own.some(([i,j])=>at(X-i,Y-j)===o)?['blocage','tu lui barres le passage','il te barre le passage','Sinon, il pouvait avancer et te prendre du terrain.','Tu ne pourras pas avancer plus loin par ici.']:['nobi','tu allonges ta chaîne','il allonge sa chaîne','Elle a plus de libertés : elle sera plus difficile à prendre.','Elle a plus de libertés : elle sera plus difficile à prendre.','Allonger sa chaîne au contact s’appelle un nobi.'];
  if(own.length)return['renfort','tu renforces tes pierres','il renforce ses pierres','C’est un coup de prudence, qui répare un point faible.','C’est un coup de prudence, qui répare un point faible.'];
  if(opp.length&&dg.length){const q=opp[0],lq=line(b,X+q[0],Y+q[1]),mil=Math.min(l,lq)>(b.n<13?3:5)||lq===l;return['hane','tu contournes sa pierre','il contourne ta pierre',mil?'Tu te mets en travers de son chemin.':lq<l?'Tu l’empêches de monter vers le centre.':'Tu l’empêches de s’installer au bord.',mil?'Il se met en travers de ton chemin.':lq<l?'Il veut t’empêcher de monter vers le centre.':'Il veut t’empêcher de t’installer au bord.','Contourner une pierre par la diagonale s’appelle un hane.']}
  if(opp.length)return['tsuke','tu te colles à sa pierre','il se colle à ta pierre','Il est obligé de réagir, et tu t’installes pendant ce temps.','Il te force à réagir tout de suite.','Jouer collé s’appelle un tsuke.'];
  if(dg.length)return['kosumi','tu avances en diagonale','il avance en diagonale','C’est un petit pas, mais presque impossible à couper.','C’est un petit pas, mais presque impossible à couper.','Cette avancée en diagonale s’appelle un kosumi.'];
  const J=D.find(([i,j])=>at(X+2*i,Y+2*j)===c&&at(X+i,Y+j)===0);if(J)return['saut','tu fais un saut d’un point','il fait un saut d’un point',...(vers([X+2*J[0],Y+2*J[1]])||['Tu avances vite, et tes pierres restent reliées.','Il avance vite, et ses pierres restent reliées.']),'Ce saut s’appelle un ikken tobi.'];
  const C=[[1,2],[2,1],[1,-2],[2,-1],[-1,2],[-2,1],[-1,-2],[-2,-1]].find(([i,j])=>at(X+i,Y+j)===c);if(C)return['keima','tu avances comme un cheval aux échecs','il avance comme un cheval aux échecs',...(vers([X+C[0],Y+C[1]])||['C’est rapide, mais un peu plus facile à couper qu’un saut simple.','C’est rapide, mais un peu plus facile à couper qu’un saut simple.']),'Ce pas de cheval s’appelle un keima.'];
  let dm=99,lm=0,dO=99;for(let q=0;q<b.S;q++){const v=b.c[q];if(v!==1&&v!==2)continue;const[x,y]=b.xy(q),d=Math.max(Math.abs(x-X),Math.abs(y-Y));if(v===c){if(d<dm){dm=d;lm=line(b,x,y)}}else dO=Math.min(dO,d)}
  if(dO<=2&&dO<dm)return['approche','tu t’approches de sa pierre, sans la toucher','il s’approche de ta pierre, sans la toucher','Tu le gênes, et tu gardes les mains libres.','Il te gêne, mais il ne menace encore rien.'];
  if(dm<=5&&l<=4&&lm<=5&&b.n>9)return['extension','tu t’étends le long du bord','il s’étend le long du bord','Tes deux pierres s’entraident, et il y a la place de faire deux yeux entre elles.','Ses deux pierres s’entraident : ce côté devient solide pour lui.'];
  if(dm<=4)return['pas','tu avances à grands pas','il avance à grands pas','Tes pierres ne se touchent pas, mais elles sont assez proches pour s’aider.','Ses pierres ne se touchent pas, mais elles sont assez proches pour s’aider.'];
  return['grand',...(b.n<13&&l>2?['tu prends de la place','il prend de la place','De là, ta pierre agit de tous les côtés.','De là, sa pierre agit de tous les côtés.']:['tu t’installes dans un grand espace vide','il s’installe dans un grand espace vide','Tu y arrives avant lui, et c’est ce qui compte au début.','Il y arrive avant toi. Reste-t-il un autre grand espace ?'])]}
 // une prise, un sauvetage, une coupe : l'idée tactique passe avant la forme
 function tac(b,p,c,k){const x=b.clone();x.play(p,c);const o=3-c,H=new Set;for(const d of b.D)if(b.c[p+d]===o)H.add(b.hd[p+d]);const nH=Math.max(0,...[...H].map(h=>b.sz[h])),z=nH>1?'chaîne':'pierre';
  if(k==='cap')return[`tu captures ${une(x.capn)}`,`il te prend ${une(x.capn)}`,'Tes pierres voisines respirent mieux.','Vérifie que tes pierres voisines ont encore assez de libertés.'];
  if(k==='save'){const n=Math.max(0,...Co.threats(b,c).map(h=>b.sz[h])),y=n>1?'chaîne':'pierre';return[`tu sauves ta ${y}`,`il sauve sa ${y}`,`Sinon, elle allait être prise.`,`Sinon, tu pouvais la prendre.`]}
  if(k==='catch')return[`tu enfermes sa ${z}`,`il enferme ta ${z}`,'Même si elle essaie de fuir, elle sera prise.','Même si elle essaie de fuir, elle sera prise.'];
  if(k==='cut')return['tu sépares ses pierres en deux','il sépare tes pierres en deux','Chaque morceau devra se défendre tout seul.','Chaque morceau devra se défendre tout seul.'];
  if(k==='link')return['tu relies tes pierres','il relie ses pierres','Il ne pourra plus les séparer.','Tu ne pourras plus les séparer.'];
  if(k==='atari')return[`tu mets sa ${z} en atari`,`il met ta ${z} en atari`,'Il doit répondre tout de suite, sinon tu la prends.','Si tu ne réponds pas, il la prend au prochain coup.'];return null}
 function dit(b,p,c,moi){const k=Co.why(b,p,c).k,t=tac(b,p,c,k),q=t?[k,...t]:coin(b,p,c)||forme(b,p,c);return{k,n:q[0],tac:!!t,f:q[moi?1:2],q:q[moi?3:4],m:q[5]||''}}
 // le sujet et la raison, en deux phrases
 const phrases=d=>[cap1(d.f)+'.',d.q];
 return{dit,phrases,cap1}}
if(typeof module!=='undefined')module.exports=GoParole;
