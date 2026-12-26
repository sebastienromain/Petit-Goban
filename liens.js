/* Groupes solides, pierres isolées : la banque de la série « Relié ou isolé ? », et la lecture qui la vérifie.
   d : diagramme. Les deux pierres noires en minuscules sont celles dont on parle.
   q : 'oui' (le lien tient, même si Blanc joue le premier), 'non' (Blanc coupe), 'soin' (Noir joue et répare ; ok = tous les bons points),
   'seule' (deux pierres A et B, chacune avec son amie la plus proche ; seul = la pierre isolée, 0 ou 1).
   w : l'explication [enfant, adulte]. Les positions sont tournées au hasard : aucun texte ne parle de haut, de bas ou de côté. */
const LIENS=[
{d:'//..x/...x',q:'oui',w:['Il y a deux chemins. Si Blanc bouche l’un, tu prends l’autre !','Deux points de liaison : Blanc en prend un, Noir prend l’autre.']},
{d:'//..x.x/..X.X',q:'oui',w:['C’est le bambou : deux passages, impossible à couper.','Le bambou : les deux passages sont miai.']},
{d:'//..x.x/...X',q:'oui',w:['La gueule du tigre ! Si Blanc entre, croc, tu le captures.','La gueule du tigre : la pierre qui entre est aussitôt en atari.']},
{d:'//..xO/..X/..Xx',q:'oui',w:['Les pierres se touchent : c’est une seule chaîne.','Une seule chaîne : il n’y a rien à couper.']},
{d:'//..xO/..X/...x',q:'oui',w:['La pierre blanche est là, mais il reste deux chemins.','La pierre blanche ne gêne pas : il reste deux points de liaison.']},
{d:'//..xO/...x',q:'non',w:['Blanc a déjà bouché un chemin. Il n’en reste qu’un, et il va le prendre.','Un des deux points de liaison est déjà pris. Blanc coupe sur l’autre.']},
{d:'//..xO/..XO/...x',q:'non',w:['Un seul chemin reste ouvert : Blanc le bouche.','Un seul point de liaison reste libre. Blanc le prend, et la chaîne est coupée.']},
{d:'//...O/..x.x/...O',q:'non',w:['Blanc est des deux côtés : il se glisse au milieu.','Blanc passe au milieu, soutenu des deux côtés.']},
{d:'///..x.x/...O',q:'non',w:['La pierre blanche est tout près : elle passe au milieu.','Avec une pierre blanche au contact du passage, Blanc s’y installe sans risque.']},
{d:'//.x...x/...O',q:'non',w:['Elles sont trop loin l’une de l’autre. Blanc se pose entre les deux.','Trop loin, et Blanc est déjà sur le chemin.']},
{d:'//..xO/..Ox',q:'non',w:['Blanc a pris les deux chemins : tes pierres sont séparées.','Les deux points de liaison sont blancs : la coupe est faite.']},
{d:'//..xO/...x',q:'soin',ok:'31 42 13 23 24',w:['Blanc ne peut plus couper !','Le lien tient désormais : directement, ou par une gueule du tigre.']},
{d:'//...O/..x.x/...O',q:'soin',ok:'33',w:['Le trou est bouché, plus rien ne passe.','Le passage est fermé : une seule chaîne.']},
{d:'//..O/..x.O/..Ox',q:'soin',ok:'33 14 25',w:['Une petite pierre, et tes amies sont réunies.','Un seul coup, et deux pierres faibles n’en font plus qu’une forte.']},
{d:'/.X/..X///....O.O/.X...X/....O.O',n:9,q:'seule',AB:['11 22','56 16'],seul:1,w:['B a des pierres blanches tout autour, et ses amies sont loin.','A a deux chemins vers son amie. B est seule parmi les blanches.']},
{d:'/O.O/.X/O.O///.....X/......X',n:9,q:'seule',AB:['12 56','56 67'],seul:0,w:['A est entourée. B tient la main de sa voisine en diagonale.','B a deux chemins vers sa voisine, A n’en a aucun.']},
{d:'......X/......X//..O/.OXO',n:9,q:'seule',AB:['60 61','24 61'],seul:1,w:['B n’a plus qu’un trou pour respirer, et personne à côté.','B n’a plus qu’une liberté, et aucune amie à portée.']}
];
/* Le lien entre les pierres noires p et q tient-il si Blanc joue le premier ? Lecture de tous les coups, dans le rectangle des deux pierres élargi
   d'un point. Noir doit former une seule chaîne en k coups au plus : au-delà, ce n'est plus un lien, c'est une bataille. */
function lienTient(E,b,p,q,k=3){const[x1,y1]=b.xy(p),[x2,y2]=b.xy(q),n=b.n,Z=[],memo=new Map;
 for(let y=Math.max(0,Math.min(y1,y2)-1);y<=Math.min(n-1,Math.max(y1,y2)+1);y++)for(let x=Math.max(0,Math.min(x1,x2)-1);x<=Math.min(n-1,Math.max(x1,x2)+1);x++)Z.push(b.pt(x,y));const dans=new Set(Z);
 // combien de points libres faut-il encore remplir pour rejoindre q ? 9 : aucun chemin
 const manque=b=>{const D=new Map([[p,0]]),F=[p];while(F.length){F.sort((a,c)=>D.get(a)-D.get(c));const c=F.shift();if(c===q)return D.get(c);for(const d of b.D){const r=c+d,v=b.c[r];if(!dans.has(r)||v>1)continue;const w=D.get(c)+(v?0:1);if(!(D.get(r)<=w)){D.set(r,w);F.push(r)}}}return 9};
 const lire=(b,t,k)=>{if(b.c[p]!==1||b.c[q]!==1)return false;const m=manque(b);if(!m)return true;if(m>k+1)return false;const cle=Z.map(z=>b.c[z]).join('')+t+k+','+b.ko;if(memo.has(cle))return memo.get(cle);let r;
  if(t===1){r=false;if(k)for(const z of Z)if(b.legal(z,1)){const x=b.clone();x.play(z,1);if(lire(x,2,k-1)){r=true;break}}}
  else{r=true;for(const z of Z)if(b.legal(z,2)){const x=b.clone();x.play(z,2);if(!lire(x,1,k)){r=false;break}}}
  memo.set(cle,r);return r};
 return lire(b,2,k)}
if(typeof module!=='undefined')module.exports={LIENS,lienTient};
