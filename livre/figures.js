// Les diagrammes du livre, joués et vérifiés avec le moteur de l'application
const A='../',E=require(A+'engine.js')(),PD=require(A+'diagram.js'),assert=require('assert');
const L='ABCDEFGHJKLMNOPQRST',xy=(s,n)=>[L.indexOf(s[0]),n-(+s.slice(1))];
const bo=(n,b,w)=>{const B=new E.Board(n);b.forEach(s=>{const p=B.pt(...xy(s,n));assert(B.legal(p,1),s);B.play(p,1)});w.forEach(s=>{const p=B.pt(...xy(s,n));assert(B.legal(p,2),s);B.play(p,2)});assert.equal(B.cap[1]+B.cap[2],0);return B};
const dg=(d,n)=>E.Board.from(n,PD(d,n).a);
const F={};const lib=(B,s)=>B.libs?B.libs(B.pt(...xy(s,B.n))).length:null;
const libs=(B,s)=>{const n=B.n,a=B.flat(),i0=(([x,y])=>y*n+x)(xy(s,n)),c=a[i0],S=new Set([i0]),q=[i0],R=new Set;while(q.length){const i=q.pop(),x=i%n,y=i/n|0;for(const[u,v]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){if(u<0||v<0||u>=n||v>=n)continue;const j=v*n+u;if(a[j]===c&&!S.has(j)){S.add(j);q.push(j)}else if(!a[j])R.add(j)}}return[...R].map(j=>L[j%n]+(n-(j/n|0)))};
const zone=(a,n)=>{const r=Array(n*n).fill(0),v=new Set;for(let i=0;i<n*n;i++)if(!a[i]&&!v.has(i)){const q=[i],R=[i],C=new Set;v.add(i);while(q.length){const k=q.pop(),x=k%n,y=k/n|0;for(const[u,w]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){if(u<0||w<0||u>=n||w>=n)continue;const j=w*n+u;if(a[j])C.add(a[j]);else if(!v.has(j)){v.add(j);q.push(j);R.push(j)}}}if(C.size===1)for(const k of R)r[k]=[...C][0]}return r};
// souffle
{const B=bo(9,['E5','A1','J5'],[]);const m=['E5','A1','J5'].map(s=>libs(B,s));assert.deepEqual(m.map(x=>x.length),[4,2,3]);F.air={n:9,a:B.flat(),pt:m.flat(),alt:'Trois pierres noires, au centre, au bord et dans le coin, avec leurs libertés marquées.'}}
// partage : 41 à 40
{const B=dg('...XO..../..XXO..../...XO..../..XXOO.../...XXO.../....XO.../..X.XOO../....XOO../....XO...',9),a=B.flat(),z=zone(a,9),t=[1,2].map(c=>a.filter(v=>v===c).length+z.filter(v=>v===c).length);assert.deepEqual(t,[41,40]);F.part={n:9,a,z,alt:'Une frontière traverse le goban : Noir à gauche, Blanc à droite.'}}
// contre-prise
{const d='.OO..X/.OXOOX/..XXX',B=dg(d,9),p=B.pt(3,0),q=B.pt(4,0);assert(B.legal(p,1));F.snap1={n:9,a:B.flat(),mv:[['D9',1,1]],z4:[0,0,7,4],alt:'Noir joue dans l’espace blanc.'};B.play(p,1);assert.equal(B.capn,0);assert(B.legal(q,2));B.play(q,2);assert.equal(B.capn,1);const a=B.flat();a[4]=0;F.snap2={n:9,a,mv:[['E9',2,2]],lab:{3:'D9'},z4:[0,0,7,4],alt:'Blanc a capturé, Noir peut reprendre au même endroit.'};assert(B.legal(p,1));B.play(p,1);assert.equal(B.capn,3);F.snap2.pris=B.capn}
// formes
{const B=bo(5,['B3','C3','D3'],[]),l=libs(B,'C3');assert.equal(l.length,8);F.ligne={n:5,a:B.flat(),pt:l,ouvert:1,alt:'Trois pierres en ligne, huit libertés.'};const C=bo(5,['B3','C3','B2'],[]),m=libs(C,'B3');assert.equal(m.length,7);F.triangle={n:5,a:C.flat(),pt:m,ouvert:1,alt:'Trois pierres en triangle, sept libertés.'}}
// neuf points
{const B=dg('###X..X###X/###X..X###X/###X..X###X/XXX....XXX//....XXX/...X###X/...X###X/...X###X/....XXX',13),a=B.flat(),z=zone(a,13);const nb=z.filter(v=>v).length;
 // la grande zone ouverte n'est bordée que de noir : on ne garde que les trois enclos
 const g=PD('###X..X###X/###X..X###X/###X..X###X/XXX....XXX//....XXX/...X###X/...X###X/...X###X/....XXX',13).marks.filter(m=>m.k==='tb');assert.equal(g.length,27);const t=Array(169).fill(0);g.forEach(m=>t[m.y*13+m.x]=1);
 // chaque enclos est bien fermé : 9 points d'un seul tenant, et 6, 9, 12 pierres
 const comp=(x,y)=>{const S=new Set,q=[[x,y]],st=new Set;while(q.length){const[u,v]=q.pop();if(u<0||v<0||u>12||v>12)continue;const k=v*13+u;if(a[k]){st.add(k);continue}if(S.has(k))continue;S.add(k);q.push([u-1,v],[u+1,v],[u,v-1],[u,v+1])}return[S.size,st.size]};assert.deepEqual([comp(0,0),comp(8,1),comp(5,7)],[[9,6],[9,9],[9,12]]);F.neuf={n:13,a,z:t,alt:'Trois enclos de neuf points : coin, bord et centre.'}}
// joseki : le coin contre le mur
{const s=['C3','C4','D3','E3','E2','F2','D2','F3','B4','B5','B3','C5'],B=bo(19,['D4'],[]);let c=2;const mv=s.map((q,i)=>{const p=B.pt(...xy(q,19));assert(B.legal(p,c),q);B.play(p,c);assert.equal(B.capn,0);const r=[q,c,i+1];c=3-c;return r});F.mur={n:19,a:bo(19,['D4'],[]).flat(),mv,z4:[0,9,10,18],pas:1,alt:'Une séquence de coin en douze coups.'};
 const b=['D4',...mv.filter(m=>m[1]===1).map(m=>m[0])],w=mv.filter(m=>m[1]===2).map(m=>m[0]);F.murB=[b,w]}
{const[b,w]=F.murB;delete F.murB;const G=(k,b,w,lab,alt,n=19,z4)=>{const B=bo(n,b,w);for(const s of Object.values(lab))assert(B.legal(B.pt(...xy(s,n)),1));F[k]={n,a:B.flat(),lab,alt,z4,jeu:{nom:k,n,b,w,t:1,force:Object.values(lab)}}};
 G('loin',[...b,'Q16'],[...w,'D16','Q4'],{A:'K4',B:'G4'},'Un mur noir en bas à gauche. A est loin du mur, B tout près.');
 G('direction',[...b,'Q16','Q4'],[...w,'D16','L3'],{A:'N3',B:'J3'},'Une pierre blanche seule en bas. A est à sa droite, B entre elle et le mur noir.');
 G('urgent',['D4','D16','K3','K4','Q3','Q6'],['Q16','H3','H5','M3','M5','K17'],{A:'K6',B:'C10'},'Deux pierres noires pressées en bas. A sort vers le centre, B est au milieu du côté gauche.');
 G('reduire',['D4','D10','C7'],['K4','K10','L7'],{A:'J7',B:'M4'},'Blanc tient le côté droit. A est à la limite de sa zone, B est au fond.',13)}
// yeux
{const B=dg('.X.XO/XXXXO/OOOOO',9);assert(!B.legal(B.pt(0,0),2)&&!B.legal(B.pt(2,0),2));F.yeux={n:9,a:B.flat(),pt:['A9','C9'],z4:[0,0,6,4],alt:'Un groupe noir avec deux yeux dans le coin.'};
 const d='.XX.XO/XXOXXO/OOOOOO',C=dg(d,9);const D=C.clone();assert(D.legal(D.pt(3,0),2));D.play(D.pt(3,0),2);assert.equal(D.capn,3);const H=C.clone();H.play(H.pt(3,0),1);assert(H.legal(H.pt(0,0),2));H.play(H.pt(0,0),2);assert.equal(H.capn,8);F.fauxoeil={n:9,a:C.flat(),pt:['A9'],faux:['D9'],z4:[0,0,6,4],alt:'Un groupe noir avec un vrai œil et un faux.'}}
// bambou
{const B=dg('//..X.X/..X.X',7);for(const[p,q]of[[[3,2],[3,3]],[[3,3],[3,2]]]){const C=B.clone();C.play(C.pt(...p),2);C.play(C.pt(...q),1);assert.equal(C.hd[C.pt(2,2)],C.hd[C.pt(4,2)])}F.bambou={n:7,a:B.flat(),lab:{A:'D5',B:'D4'},ouvert:1,alt:'Deux paires de pierres noires face à face, séparées par deux points vides.'}}
// échelle, menée par le moteur jusqu'à la capture
{const B=dg('/..X/.XO/.X',9),a=B.flat(),t=B.pt(2,2),mv=[];let k=0,pris=0;while(k<40){const g=E.catchMoves(B,t);assert(g.length,'échelle '+k);const p=g[0];B.play(p,1);k++;if(B.capn){pris=B.capn;break}mv.push([L[B.xy(p)[0]]+(9-B.xy(p)[1]),1,k]);const l=libs(B,'C7');assert.equal(l.length,1,'atari '+k);const q=B.pt(...xy(l[0],9));if(!B.legal(q,2))break;B.play(q,2);assert.equal(B.capn,0);k++;mv.push([l[0],2,k])}assert(pris>=5);F.echelle={n:9,a,mv,pas:1,alt:'Une échelle qui court en diagonale jusqu’au bord.'}}
module.exports=F;
