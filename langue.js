/* La langue du jeu : choisie dans les réglages, sinon celle de l'appareil. Le français est la source ; les autres langues sont dans l/<code>/, fabriquées par langues/outil.js. */
const LANGUES={fr:'Français',en:'English',zh:'简体中文','zh-hant':'繁體中文',ja:'日本語',ko:'한국어',de:'Deutsch',ru:'Русский',es:'Español'};
const LANGUE=(()=>{let v='',vieux=false;try{v=localStorage.getItem('petitgoban.langue')||'';vieux=!!localStorage.getItem('petitgoban.v1')}catch(e){}if(LANGUES[v])return v;
 // premier lancement : la langue de l'appareil, retenue ensuite ; qui jouait déjà avant les langues reste en français
 const g=c=>{try{localStorage.setItem('petitgoban.langue',c)}catch(e){}return c};if(vieux)return g('fr');
 for(const l of navigator.languages||[navigator.language||'fr']){const a=l.toLowerCase(),z=/^zh/.test(a)?(/hant|tw|hk|mo/.test(a)?'zh-hant':'zh'):a.slice(0,2);if(LANGUES[z])return g(z)}return g('en')})();
document.documentElement.lang={zh:'zh-Hans','zh-hant':'zh-Hant'}[LANGUE]||LANGUE;
const VIRGULE=/^(en|zh|zh-hant|ja|ko)$/.test(LANGUE)?'.':',';
// la bonne forme d'un mot selon le nombre : « point|points », ou trois formes en russe
const PLU=(()=>{const R=new Intl.PluralRules(LANGUE.slice(0,2)),I={one:0,few:1,many:2};return(n,f)=>{const F=f.split('|');if(F.length<2)return f;n=typeof n==='number'?n:parseFloat(String(n).replace(',','.'));if(LANGUE==='fr')return F[Math.abs(n)>=2?1:0];if(LANGUE==='ru'&&n%1)return F[1];return F[Math.min(F.length-1,I[R.select(Math.abs(n))]??F.length-1)]}})();
// allemand, russe, espagnol : « ‹masculin|féminin› » suit le nom qui vient, « ‹un|deux|cinq› » le nombre qui précède, « Белые#р » donne le cas en russe
const ACCORDE=t=>{if(/[‹#(]/.test(t)){if(LANGUE==='ru')t=t.replace(/((?:Белые|Чёрные)(?:<\/?\w+>|[\s,\u00a0])*)‹[^~›|]*~([^›|]*)›/gi,'$1$2').replace(/‹([^~›|]*)~[^›|]*›/g,'$1');t=t.replace(/(\d[\d,]*)([ \u00a0])‹([^|›]*)\|([^|›]*)\|([^›]*)›/g,(m,n,b,x,y,z)=>n+b+PLU(n,x+'|'+y+'|'+z)).replace(/‹([^|›]*)\|([^|›]*)›(?=([^‹.!?:]*))/g,(m,x,y,q)=>{const w=/Stein|Kette|Gruppe|кам(?:ень|ня)|цеп|групп/i.exec(q);return w&&/^(stein|кам)/i.test(w[0])?x:y});
  if(LANGUE==='de')t=t.replace(/\(n\)(?= (?:<b>)?Stein(?!e))/g,'n').replace(/\(n\)/g,'');
  if(LANGUE==='ru')t=t.replace(/(Белые|Чёрные)#([рдт])/g,(m,w,c)=>(w[0]==='Б'?'Бел':'Чёрн')+{р:'ых',д:'ым',т:'ыми'}[c]).replace(/#[рдт]/g,'')}
 if(LANGUE==='de')return t.replace(/(: )(du|er|es|sie)(?= )/g,(m,a,b)=>a+b[0].toUpperCase()+b.slice(1));
 if(LANGUE==='ru')return t.replace(/(?<=[\p{L}\d,»;)][,;]? )(Белые|Чёрные|Белых|Чёрных|Белым|Чёрным|Белыми|Чёрными)(?!\p{L})/gu,m=>m.toLowerCase());
 return t.replace(/(^|[ (>])(a|de) el (?=\p{Ll}|<)/gu,(m,a,b)=>a+(b==='a'?'al ':'del '))};
// chinois et japonais : ni espace entre les phrases, ni ponctuation latine ; coréen : la particule qui convient au mot, « 백이(가) » devient « 백이 »
const SERRE=(()=>{if(LANGUE==='ko')return t=>t.replace(/([\uac00-\ud7a3])((?:<\/\w+>|[”’»)])*)(으로|을|이|은|과)\((로|를|가|는|와)\)/g,(m,c,b,x,y)=>{const f=(c.charCodeAt(0)-0xac00)%28;return c+b+(f&&!(y==='로'&&f===8)?x:y)}).replace(/(으로|을|이|은|과)\((로|를|가|는|와)\)/g,'$2').replace(/(\d) (?=집|개)/g,'$1');const E=t=>t.replace(/(?<=[\p{L}\d)»”])[ \u00a0\u202f]([:!?])(?=[ <]|$)/gu,'$1');if(LANGUE==='en')return E;if(LANGUE==='de'||LANGUE==='ru'||LANGUE==='es')return t=>ACCORDE(E(t));if(!/^(zh|ja)/.test(LANGUE))return t=>t;const C='[\\u3000-\\u30ff\\u3400-\\u9fff\\uff00-\\uffef]',Q='[\\u3000-\\u30ff\\u3400-\\u9fff\\uff00-\\uffef“”）A-Z0-9]',V=LANGUE==='ja'?'、':'，',R=(a,b)=>t=>t.replace(new RegExp(a,'g'),b),F=[R(`(?<=${C}(?:</(?:b|button)>)?),\\s*`,V),R(`(?<=[A-G](?:</(?:b|button)>)?), (?=${C})`,V),R(`(?<=${C}(?:</(?:b|button)>)?)\\.(?=\\s|<|$)`,'。'),R(`(?<=${C}(?:</(?:b|button)>)?) +(?=(?:<b(?:utton)?[^>]*>)?${Q})`,''),R(`(?<=[0-9A-G%”](?:</(?:b|button)>)?) +(?=${C})`,'')];return t=>F.reduce((x,f)=>f(x),t)})();
// « ton groupe » et « dans le coin » : l'ordre et la particule changent en Asie
const SITUE=(w,l)=>LANGUE==='ja'?l.replace(/に$/,'の')+w:LANGUE==='ko'?l.replace(/에$/,'의')+' '+w:/^zh/.test(LANGUE)?l.replace(/^在/,'')+w:w+' '+l;
const GAGNE=(a,n,l)=>LANGUE==='ja'||LANGUE==='ko'?`${a} ${l} ${n}.`:LANGUE==='zh'||LANGUE==='zh-hant'?`${l}，${a} ${n}.`:`${a} ${n} ${l}.`;
function choisirLangue(c){try{localStorage.setItem('petitgoban.langue',c)}catch(e){}location.reload()}
// à appeler dans la page, à la place d'une balise script : le fichier traduit s'il existe
function charge(...L){for(const f of L)document.write(`<script src="${LANGUE==='fr'?'':'l/'+LANGUE+'/'}${f}"><\/script>`)}
// les quelques mots écrits dans la page elle-même
function traduirePage(P){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n;while(n=w.nextNode()){if(n.nodeType===3){const t=n.data.trim();if(t&&P[t])n.data=n.data.replace(t,P[t])}else{const a=n.getAttribute('aria-label');if(a&&P[a])n.setAttribute('aria-label',P[a])}}}
