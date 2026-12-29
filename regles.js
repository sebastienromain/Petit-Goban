/* Les règles de comptage. Deux familles :
   par surface (française, chinoise, américaine) : pierres vivantes + points entourés ;
   par territoire (japonaise, coréenne) : points entourés + prisonniers, et un groupe en seki ne marque rien.
   Komi et compensation de handicap d'après la Fédération française, l'AGA et les réglages publiés par KataGo ; un demi-point départage toujours. */
const Regles=(()=>{
 const L={
  fr:{t:'Française',ter:0,komi:7.5,hc:h=>h-.5,sgf:'AGA',km:h=>h?.5:7.5,d:'Surface, komi 7,5'},
  cn:{t:'Chinoise',ter:0,komi:7.5,hc:h=>h+.5,sgf:'Chinese',km:h=>h?.5:7.5,d:'Surface, komi 7,5'},
  us:{t:'Américaine (AGA)',ter:0,komi:7.5,hc:h=>h-.5,sgf:'AGA',km:h=>h?.5:7.5,d:'Surface, komi 7,5'},
  jp:{t:'Japonaise',ter:1,komi:6.5,hc:()=>.5,sgf:'Japanese',km:h=>h?.5:6.5,d:'Territoire et prisonniers, komi 6,5'},
  kr:{t:'Coréenne',ter:1,komi:6.5,hc:()=>.5,sgf:'Korean',km:h=>h?.5:6.5,d:'Territoire et prisonniers, komi 6,5'}};
 const de=r=>L[r]||L.fr,cle=r=>L[r]?r:'fr',komi=(h,r)=>h>0?de(r).hc(h):de(r).komi;
 /* le moteur et le réseau comptent par surface : le komi équivalent, pour qu'ils visent le même résultat. Un point de surface vaut un point de territoire
    plus les pierres posées en plus par l'un des deux ; à égalité de coups il reste un demi-point en moyenne, et les pierres de handicap comptent */
 const pourIA=(k,h,r)=>de(r).ter?(h>0?k+h-.5:k+.5):k;
 // les groupes en seki : vivants sans deux points à eux, au bord d'un point neutre
 function sekis(b,T,dead){const n=b.S,vu=new Uint8Array(n),K=new Uint8Array(n);for(let y=0;y<b.n;y++)for(let x=0;x<b.n;x++){const p0=b.pt(x,y),c=dead.has(p0)?T[p0]:b.c[p0]||T[p0];if(!c||vu[p0])continue;const S=[p0];vu[p0]=1;let te=0,ne=0,pi=0;for(let i=0;i<S.length;i++){const p=S[i],vide=!b.c[p]||dead.has(p);if(vide)te++;else pi++;for(const d of b.D){const q=p+d,v=b.c[q];if(v===3)continue;const w=dead.has(q)||!v?T[q]:v;if(!v&&!T[q]&&!vide)ne=1;if(w===c&&!vu[q]){vu[q]=1;S.push(q)}}}
   if(pi&&ne&&te<2)for(const p of S)K[p]=1}return K}
 /* o : {r, komi, cap:[,pris par Noir,pris par Blanc]} → points de chacun, détail, et d = Noir moins Blanc, komi compris */
 function compte(E,b,dead,o){dead=dead instanceof Set?dead:new Set(dead||[]);const s=E.count(b,dead),T=s.T,v=[0,0,0],R={T,r:cle(o.r),ter:de(o.r).ter};if(!R.ter){for(const q of T)v[q]++;return Object.assign(R,{B:s.B,W:s.W,terB:v[1],terW:v[2],piB:s.B-v[1],piW:s.W-v[2],d:s.B-s.W-o.komi})}
  const K=sekis(b,T,dead);let n=0;for(let p=0;p<b.S;p++)if(T[p]){if(K[p]){T[p]=0;n++}else v[T[p]]++}const m=[0,0,0];for(const p of dead)m[b.c[p]]++;const c=o.cap||[0,0,0],prB=(c[1]|0)+m[2],prW=(c[2]|0)+m[1];
  return Object.assign(R,{B:v[1]+prB,W:v[2]+prW,terB:v[1],terW:v[2],prB,prW,seki:n,d:v[1]+prB-v[2]-prW-o.komi})}
 return{L,de,cle,komi,pourIA,compte}})();
if(typeof module!=='undefined')module.exports=Regles;
