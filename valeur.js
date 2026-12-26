/* Combien vaut ce coup ? Valeur d'une frontière ouverte : on joue la zone jusqu'au bout, une fois en commençant par Noir, une fois par Blanc,
   et on compare les deux décomptes (règle française : pierres et points contrôlés). Chaque intersection qui change de camp compte donc double. */
function GoValeur(E){
 // les pierres laissées en atari à la fin sont mortes
 const mortes=b=>{const L=[];for(let p=0;p<b.S;p++)if((b.c[p]===1||b.c[p]===2)&&b.atari(p))L.push(p);return L},compte=b=>E.count(b,mortes(b)),sc=b=>{const r=compte(b);return r.B-r.W};
 // meilleur jeu des deux camps dans la zone R, passes comprises : [score de Noir, suite de coups]
 function lit(b,R,c,ps=0,al=-1e9,be=1e9,d=0,N={n:0}){if(++N.n>(N.m||60000))throw Error('zone trop grande');if(ps===2||d>13)return[sc(b),[]];
  const s=c===1?1:-1;let best=null;
  const M=R.filter(p=>!b.c[p]&&b.legal(p,c)&&!oeil(b,p,c)&&lie(b,p,c));
  for(const p of M){const x=b.clone();x.play(p,c);if(x.atari(p)&&!x.capn)continue;const r=lit(x,R,3-c,0,al,be,d+1,N);if(!best||(r[0]-best[0])*s>0||r[0]===best[0]&&r[1].length+1<best[1].length)best=[r[0],[p,...r[1]]];if(s>0)al=Math.max(al,best[0]);else be=Math.min(be,best[0]);if(al>be)return best}
  const r=lit(b,R,3-c,ps+1,al,be,d+1,N);if(!best||(r[0]-best[0])*s>=0)best=[r[0],[0,...r[1]]];return best}
 function oeil(b,p,c){for(const d of b.D){const v=b.c[p+d];if(v!==c&&v!==3)return false}return true}
 // un coup de frontière touche ses pierres, de côté ou en diagonale : on n'étudie pas les invasions
 function lie(b,p,c){const[a,d]=[b.D[0],b.D.find(q=>Math.abs(q)!==Math.abs(b.D[0]))];for(const q of[...b.D,a+d,a-d,d-a,-a-d])if(b.c[p+q]===c)return true;return false}
 const joue=(b,L,c)=>{const x=b.clone();for(const p of L){if(p)x.play(p,c);c=3-c}return x};
 // à qui revient chaque intersection une fois la suite jouée
 const camp=x=>{const m=new Set(mortes(x)),r=E.count(x,[...m]),o={};for(let p=0;p<x.S;p++)if(x.c[p]!==3)o[p]=m.has(p)?r.T[p]||0:x.c[p]||r.T[p]||0;return o};
 // {v: valeur, n, b: [score, suite] si Noir commence, w: idem si Blanc commence, ch: intersections qui changent de camp, neu: à moitié}
 function vaut(b,R,m){const net=L=>{L=[...L];while(L.length&&!L[L.length-1])L.pop();return L},f=c=>{const r=lit(b,R,c,0,-1e9,1e9,0,{n:0,m});return[r[0],net(r[1])]},n=f(1),w=f(2),A=camp(joue(b,n[1],1)),Z=camp(joue(b,w[1],2)),ch=[],neu=[];for(const p in A)if(A[p]!==Z[p])(A[p]&&Z[p]?ch:neu).push(+p);return{v:n[0]-w[0],b:n,w,ch,neu}}
 // les endroits encore ouverts : cases vides entre les deux couleurs, et leurs voisines, par groupes
 function zones(b){const H=b.D.find(d=>d>1),V=[1,-1,H,-H,H+1,H-1,-H+1,-H-1],R=new Set;for(let p=0;p<b.S;p++)if(!b.c[p]){const q=V.map(d=>b.c[p+d]);if(q.includes(1)&&q.includes(2))R.add(p)}
  for(const p of[...R])for(const d of b.D)if(!b.c[p+d])R.add(p+d);const g=[];while(R.size){const c=[[...R][0]];R.delete(c[0]);for(const q of c)for(const d of V)if(R.has(q+d)){R.delete(q+d);c.push(q+d)}g.push(c)}return g}
 return{vaut,joue,camp,sc,compte,zones}}
/* Positions trouvées par recherche, vérifiées par test.js : [diagramme, [valeur, suite si Noir commence, suite si Blanc commence]...] */
const VALS={
un:[['.XO..../.XO..../.XO..../.XO..../.X.O.../..XO.../..XO...',[2,'24','24']],
['...XO../...XO../...XO../XXX.O../OOOO.../XXXO.../..XO...',[2,'33','33']],
['...XO../...XO../...XO../...XO../...XO../...XO../...X.O.',[2,'46','46']],
['...XO../...XO../XXX.O../OOOO.../XXO..../.XO..../.XO....',[2,'32','32']],
['...XO../...XO../...XO../...XO../..X.O../..XO.../..XO...',[2,'34','34']],
['...XO../...XO../..XXO../...X.O./...XO../...XO../...XO..',[2,'43','43']],
['..XO.../..XO.../..XO.../..XO.../..XO.../..XO.../..X.O..',[2,'36','36']],
['...XO../...XOOO/...XXXX/..X.OOO/...XO../...XO../...XO..',[2,'33','33']],
['.XO..../.XO..../.XO..../......./.XO..../.XO..../.XO....',[4,'23 33 13','13 03 23']],
['......./...XO../...XO../...XO../...XO../...XO../...XO..',[4,'40 50 30','30 20 40']],
['.XO..../.XO..../......./.XO..../.XO..../.XO..../.XO....',[4,'22 32 12','12 02 22']],
['...XO../...XO../...XO../......./...XO../...XO../...XO..',[4,'43 53 33','33 23 43']],
['.XO..../.XO..../.XO..../.XO..../..O..../.OO..../..OO...',[4,'04 05 14','04 03 14']],
['..XO.../..XO.../..XO.../..XO.../......./..XO.../.XXO...',[4,'34 44 24','24 14 34']],
['..O..../.OO..../..O..../.XO..../.XO..../.XO..../.XO....',[4,'02 01 12','02 03 12']],
['..XO.../..XO.../..XO.../..XO.../..XO.../..X..../....O..',[4,'35 45 36','35 26 36']],
['.XO..../.XO..../.XO..../.XO..../.XO..../XXOO.../O.O....',[4,'16','16']],
['.OXXXO./.OOOO../.XO..../.XO..../.XO..../.XO..../.XO....',[4,'01 00 02','02 03 01']],
['..XO.../..XO.../..XO.../.XXO.../X....../.XXO.../..XO...',[4,'34 44 24','24 14 34']],
['.XO..../.XO..../.XO..../.XO..../.XO..../.OO..../.O.....',[4,'05 06 04','04 03 05']],
['.XO..../.XO..../.XO..../..O..../XO...../OOO..../XXO....',[4,'03 13 02','03 02 13']],
['...XO../...XO../...XO../..XX.../....O../..XO.../..XO...',[4,'43 53 34','34 24 43']],
['.....O./..XOO../..XO.../..XO.../..XO.../..XO.../..XO...',[4,'30 40 20','20 10 30']],
['X....../.XXO.../..XO.../..XO.../..XO.../..XO.../..XO...',[4,'30 40 20','20 10 30']],
['...XO../...XO../...XO../...XOOO/...X.XX/...XOOO/...XO..',[6,'44','44']],
['...XO../...XO../....OOO/...X.XX/...XOOO/...XO../...XO..',[6,'43 32 22','32 22 43']],
['...XO../...XO../...XO../...XO../...XO../...XOOO/...X.XX',[6,'46','46']],
['...XO../...XO../...XOOO/...X.XX/...XOOO/...XO../...XO..',[6,'43','43']],
['..XO.../XXXO.../OO.O.../XXO..../.XO..../.XO..../.XO....',[6,'22','22']],
['..XO.../..XO.../XXXO.../OO.O.../XXXO.../..XO.../..XO...',[6,'23','23']],
['...XO../...XOOO/...X.XX/....OOO/...XO../...XO../...XO..',[6,'42 33 23','33 23 42']],
['..XO.../..XO.../XXX..../OO.O.../XXOO.../.XO..../.XO....',[6,'32 42 23','23 32 42']],
['.XO..../.XO..../.XO..../XXOO.../OO.O.../XXXO.../..XO...',[6,'24','24']],
['.XO..../.XO..../XXO..../OO...../XX.O.../..XO.../..XO...',[6,'23 33 24','23 24 33']],
['.XO..../.XO..../XXO..../OO.O.../XXXO.../..XO.../..XO...',[6,'23','23']],
['..XO.../..XO.../XXX..../OO.O.../XXXO.../..XO.../..XO...',[6,'32 42 23','23 32 42']],
['..XO.../..XO.../..XO.../..XO.../..XO.../XXXO.../OO.O...',[6,'26','26']],
['..XO.../..XO.../..XO.../XXXO.../OO.O.../XXXO.../..XO...',[6,'24','24']],
['..XO.../..XO.../..XO.../..XO.../..XO.../XX.O.../OO.....',[6,'25 36 26','26 25 36']],
['.XO..../.XO..../XXO..../OO.O.../XXX..../..XO.../..XO...',[6,'34 44 23','23 34 44']],
['XXO..../O.O..../XXO..../.XO..../.XO..../.XO..../.XO....',[8,'11','11']],
['..XO.../..XO.../..X.OOO/....XXX/...XOOO/...XO../...XO..',[8,'33 32 23','32 23 33']],
['.XO..../.XO..../.XO..../.XO..../XX...../O.O..../XXO....',[8,'24 34 15','15 24 34']],
['XXOO.../O.O..../XXO..../.XO..../.XO..../.XO..../.XO....',[8,'11','11']],
['OOO..../XXX.O../...XO../...XO../...XO../...XO../...XO..',[8,'30 40 31','30 31 40']],
['.XO..../.XO..../.XO..../.XO..../XX...../O.O..../XXOO...',[8,'24 34 15','15 24 34']],
['..XO.../XXXO.../OO...../XXOO.../.XO..../.XO..../.XO....',[8,'32 42 22','22']],
['...XO../...XO../...XO../...XO../...XOOO/...X.XX/...XOOO',[12,'45','45']],
['...XOOO/...X.XX/....OOO/...XO../...XO../...XO../...XO..',[12,'41 32 22','32 22 41']],
['XXXO.../OO.O.../XXX..../..XO.../..XO.../..XO.../..XO...',[12,'32 42 21','21 32 42']],
['...XO../...XO../...XO../...XO../...XOOO/...X.XX/..XXOOO',[12,'45','45']],
['XX.O.../OO...../XXO..../.XO..../.XO..../.XO..../.XO....',[12,'21 31 20','20']],
['.XO..../.XO..../.XO..../.XO..../XXO..../OO.O.../XXXO...',[12,'25','25']],
['..XO.../..XO.../..XO.../..XO.../XXXO.../OO.O.../XXXO...',[12,'25','25']],
['...XO../...XO../...XO../...XO../....OOO/...X.XX/..XXOOO',[12,'45 34 24','34 24 45']],
['.XO..../.XO..../.XO..../.XO..../XXOO.../OO.O.../XXXO...',[12,'25','25']],
['..X.OOO/....XXX/...XOOO/...XO../...XO../...XO../...XO..',[16,'30','31 21 30']]],
deux:[['.XO....../.XO....../........./.XO....../.XO....../.XO....../XXO....../O.O....../XXO......',[4,'22 32 12','12 02 22'],[8,'17','17']],
['XX......./O.O....../XXO....../.XO....../.XO....../.XO....../.XO....../..OO...../....O....',[10,'20 30 11','11'],[2,'17 18 07','17 07 18']],
['XXX....../OO.O...../XXO....../.XO....../.XO....../.XO....../.XO....../..O....../..O......',[14,'30 40 21','21'],[2,'17 18 07','17 07 18']],
['XXO....../O.O....../XX......./.XO....../.XO....../.XO....../.XO....../..O....../..O......',[8,'22 32 11','11 22 32'],[2,'17 18 07','17 07 18']],
['XXO....../O.O....../XXO....../.XO....../.XO....../.XO....../.XO....../..O....../...O.....',[8,'11','11'],[2,'17 18 07','17 07 18']],
['.OO....../..O....../..O....../.XO....../.XO....../.XO....../XXO....../O.O....../XXO......',[2,'12 11 02','12 02 11'],[8,'17','17']],
['.XO....../.XO....../........./.XO....../.XO....../XXO....../O.O....../XXO....../.XO......',[4,'22 32 12','12 02 22'],[12,'16','16']],
['O.O....../XXO....../.XO....../.XO....../.XO....../XXO....../O.O....../XXO....../.XO......',[4,'10','10'],[12,'16','16']],
['.X.O...../.XO....../.XO....../.XO....../.XO....../.XO....../XXO....../OO.O...../XXXO.....',[2,'20','20'],[12,'27','27']],
['........./.....XO../.....XO../.....XO../.....XO../.....XO../.....XOOO/.....X.XX/.....XOOO',[4,'60 70 50','50 40 60'],[12,'67','67']],
['O.O....../XXO....../.XO....../.XO....../.XO....../.XO....../XXO....../O.O....../XXO......',[4,'10','10'],[8,'17','17']],
['XX......./O.O....../XXO....../.XO....../.XO....../.XO....../.XO....../.XO....../.X.O.....',[10,'20 30 11','11'],[2,'28','28']],
['XXO....../O.O....../XXO....../.XO....../.XO....../.XO....../.XO....../..O....../.........',[8,'11','11'],[2,'17 18 07','17 07 18']],
['XXOO...../O.O....../XXO....../.XO....../.XO....../.XO....../.XO....../XXO....../O.O......',[8,'11','11'],[4,'18','18']],
['..O....../..O....../.XO....../.XO....../.XO....../.XO....../XXO....../O.O....../XXO......',[2,'11 10 01','11 01 10'],[8,'17','17']],
['.....XXOO/.......XX/.....XOOO/.....XO../.....XO../.....XO../.....XOOO/.....X.XX/.....XOOO',[4,'61','51 41 61'],[12,'67','67']],
['XXO....../O.O....../XX......./.XO....../.XO....../.XO....../.XO....../.OO....../.OXO.....',[8,'22 32 11','11 22 32'],[4,'07 08 06','06 05 07']],
['O.O....../XXO....../.XO....../.XO....../.XO....../.XO....../XXO....../O.O....../XX.......',[4,'10','10'],[10,'28 38 17','17']],
['XX......./O.O....../XXO....../.XO....../.XO....../.XO....../.XO....../..OO...../..O......',[10,'20 30 11','11'],[2,'17 18 07','17 07 18']],
['XXO....../O.O....../XXO....../.XO....../.XO....../.XO....../..O....../...O...../..O......',[8,'11','11'],[2,'16 17 06','16 06 17']],
['....X.O../.....XO../.....XO../.....XO../.....XO../.....XO../.....XOOO/.....X.XX/.....XOOO',[2,'50','50'],[12,'67','67']],
['...O...../..O....../.XO....../.XO....../.XO....../.XO....../XX......./O.O....../XXO......',[2,'11 10 01','11 01 10'],[8,'26 36 17','17 26 36']],
['...OOO.../..OXXXO../.XOOOO.../.XO....../.XO....../.XO....../XXO....../O.O....../XXO......',[2,'11 10 01','11 01 10'],[8,'17','17']],
['.XO....../XXO....../O.O....../XXO....../.XO....../.XO....../XXO....../O.O....../XXO......',[12,'12','12'],[8,'17','17']],
['XXO....../O.O....../XX......./.XO....../.XO....../.XO....../.XO....../XXO....../O.O......',[8,'22 32 11','11 22 32'],[4,'18','18']],
['........./..XO...../..XO...../..XO...../..XO...../..XO...../XXXO...../OO.O...../XXXO.....',[4,'30 40 20','20 10 30'],[12,'27','27']]]};

if(typeof module!=='undefined')module.exports=GoValeur,GoValeur.VALS=VALS;
