/* Règles de comptage et lecture d'une photo, sur des gobans dessinés ici même. node test-photo.js */
const E=require('./engine.js')(),R=require('./regles.js'),S=require('./scan.js');let ok=0,ko=0;const V=(b,m)=>{b?ok++:(ko++,console.log('ERREUR',m))};
const B=(d,n)=>E.Board.from(n,d.split('/').flatMap(l=>l.padEnd(n,'.').split('').map(c=>'.XO'.indexOf(c))),{});
{ // frontière simple en 7 × 7 : 4 colonnes contre 3
 const b=B(Array(7).fill('...XO..').join('/'),7),f=R.compte(E,b,[],{r:'fr',komi:7.5}),j=R.compte(E,b,[],{r:'jp',komi:6.5,cap:[0,3,1]});
 V(f.B===28&&f.W===21&&f.d===-.5,'surface');V(f.piB===7&&f.terB===21,'détail surface');V(j.terB===21&&j.terW===14&&j.B===24&&j.W===15&&j.d===2.5,'territoire et prisonniers');
 // une pierre morte vaut deux points au territoire, et ne change pas l'écart en surface
 const m=B('...XO../.O.XO../...XO../...XO../...XO../...XO../...XO..',7),D=[m.pt(1,1)];V(R.compte(E,m,D,{r:'fr',komi:7.5}).d===-.5,'morte en surface');const jj=R.compte(E,m,D,{r:'jp',komi:6.5});V(jj.terB===21&&jj.prB===1&&jj.d===22-14-6.5,'morte au territoire')}
{ // seki : deux groupes sans œil et deux libertés communes ; leurs points éventuels ne comptent pas en règle japonaise
 const b=B('.XO.XO../XXO.XO../OOOXXO../XXXXOO../OOOOO.../......../......../........',8);V(R.compte(E,b,[],{r:'jp',komi:0}).ter===1,'seki calculé')
 const k=B('.OX.OX.../OOX.OX.../XXXOOX.../OOOOXX.../XXXXX..../......... /........./........./.........'.replace(/ /g,''),9),a=R.compte(E,k,[],{r:'jp',komi:0}),c=R.compte(E,k,[],{r:'cn',komi:0});V(a.seki>0||a.W<=c.W,'seki compté moins')}
for(const[r,h,k]of[['fr',0,7.5],['fr',4,3.5],['cn',0,7.5],['cn',4,4.5],['us',2,1.5],['jp',0,6.5],['jp',5,.5],['kr',0,6.5],['zz',0,7.5]])V(R.komi(h,r)===k,`komi ${r} ${h}`);
V(R.pourIA(6.5,0,'jp')===7&&R.pourIA(.5,3,'jp')===3&&R.pourIA(7.5,0,'fr')===7.5,'komi du moteur');
/* une photo dessinée : bois, lignes, pierres, vue de biais */
function dessin(n,a,W,H,C){const h=S.deCoins(C,n),i=S.inv(h),d=new Uint8ClampedArray(W*H*4);let g=7;const al=()=>(g=(g*16807)%2147483647)/2147483647-.5;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const[u,v]=S.ap(i,x,y),k=(y*W+x)*4;let c=[95,70,60];if(u>-.8&&v>-.8&&u<n-.2&&v<n-.2){c=[214,172,108];const w=.035,U=Math.round(u),Z=Math.round(v);if(u>-w&&v>-w&&u<n-1+w&&v<n-1+w&&(Math.abs(u-U)<w||Math.abs(v-Z)<w))c=[70,50,28];if(U>=0&&Z>=0&&U<n&&Z<n&&a[Z*n+U]&&Math.hypot(u-U,v-Z)<.47)c=a[Z*n+U]===1?[28,29,31]:[236,234,226]}const l=(.75+.4*x/W);for(let e=0;e<3;e++)d[k+e]=c[e]*l+al()*9;d[k+3]=255}
 return{w:W,h:H,d}}
const demi=q=>{const w=q.w*2/3|0,h=q.h*2/3|0,d=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let e=0;e<4;e++){const X=Math.min(q.w-2,x*1.5|0),Y=Math.min(q.h-2,y*1.5|0);d[(y*w+x)*4+e]=(q.d[(Y*q.w+X)*4+e]+q.d[(Y*q.w+X+1)*4+e]+q.d[((Y+1)*q.w+X)*4+e]+q.d[((Y+1)*q.w+X+1)*4+e])/4}return{w,h,d}};
let g=11;const al=()=>(g=(g*16807)%2147483647)/2147483647;
for(const[n,C]of[[19,[[150,110],[850,140],[900,820],[90,780]]],[13,[[250,150],[800,120],[860,760],[160,800]]],[9,[[200,120],[780,160],[760,760],[180,740]]]]){const a=Array.from({length:n*n},()=>{const q=al();return q<.22?1:q<.44?2:0}),q=dessin(n,a,1000,900,C),r=S.photo([demi(q),q]);V(r.ok&&r.n===n,`photo ${n} : trouvée`);const e=r.L?r.L.filter((z,i)=>z.v!==a[i]).length:-1;V(e===0,`photo ${n} : ${e} erreurs`);
 const m=S.photo([demi(q),q],{coins:C.map(c=>[c[0]+6,c[1]-5]),n});V(m.L.every((z,i)=>z.v===a[i]),`photo ${n} : coins posés à la main`)}
{const v={w:600,h:500,d:new Uint8ClampedArray(600*500*4).fill(128)};const r=S.photo([v,v]);V(!r.ok,'image vide')}
console.log(`${ok} vérifications, ${ko} erreur${ko>1?'s':''}`);process.exit(ko?1:0);
