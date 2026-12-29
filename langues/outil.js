/* Les langues du jeu. Le français écrit dans les fichiers fait foi ; langues/<code>.json donne la traduction de chaque texte ;
   node langues/outil.js          fabrique l/<code>/*.js, les mêmes fichiers avec les textes traduits
   node langues/outil.js liste en montre ce qui manque en anglais (JSON)
   Dans un texte, {0} {1}… sont les morceaux calculés, qu'une traduction peut déplacer ou oublier ; {0:a|b|c} choisit la forme du pluriel. */
const A=require('./acorn.js'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'..')+'/';
const FICHIERS=['diagram.js','lessons.js','valeur.js','liens.js','voie.js','esprit.js','livre.js','lexique.js','coach.js','parole.js','sensei.js','maitre.js','duel.js','meteo.js','regles.js','compte.js','app.js','pwa.js'];
const chemin=f=>R+(f==='pwa.js'?'pwa/':'')+f,LANGUES=fs.readdirSync(__dirname).filter(f=>/^[a-z]{2}(-[a-z]+)?\.json$/i.test(f)).map(f=>f.slice(0,-5));
const PLUS=new Set(JSON.parse(fs.readFileSync(__dirname+'/regles/plus.json'))),NON=new Set(JSON.parse(fs.readFileSync(__dirname+'/regles/non.json')));
const nu=s=>s.replace(/<[^>]*>/g,' ').replace(/&\w+;|\{\d+\}/g,' ');
const CODE=/\b(uniform|vec3|varying|onmessage|display:|position:fixed|env\(|min-width)|^S=\(|minmax\(/;
const texte=(s,f)=>!NON.has(s)&&!CODE.test(s)&&(PLUS.has(s)||PLUS.has(f+'|'+s)||/\} sur \{/.test(s)||/(?:aria-label|placeholder|title|alt)="[^"{}]*[a-zà-ÿ]{3}/i.test(s)||/[a-zà-ÿœ]{2,}/i.test(nu(s))&&(/[àâäéèêëîïôöùûüçœÉÈÀÊÇ’«»…]/.test(s)||/[a-z]{2,}[.,!?]?[ \u00a0']+[a-z]/i.test(nu(s))||/^\s*[A-ZÉ][a-zà-ÿ]{2,}[.!?]?\s*$/.test(nu(s))));
// un morceau de page se découpe en phrases : les balises de mise en page restent, celles qui touchent les mots (b, i, br…) suivent la phrase
const BLOC=/(<\/?(?!(?:b|i|em|strong|br|sup|sub|a)\b)[a-z][^>]*>|\n\s*)/i,ATT=/((?:aria-label|placeholder|title|alt)=")([^"]*)(")/;
function coupe(k){const o=[];for(const m of k.split(BLOC)){if(!m)continue;if(/^<|="/.test(m)&&(BLOC.test(m)&&/^</.test(m)||/^[\w-]+="/.test(m))){const z=m.split(ATT);for(let i=0;i<z.length;i+=4){if(z[i])o.push([0,z[i]]);if(i+1<z.length)o.push([0,z[i+1]],[1,z[i+2]],[0,z[i+3]])}}else{const a=/^(\s*)([^]*?)(\s*)$/.exec(m);if(a[1])o.push([0,a[1]]);if(a[2])o.push([1,a[2]]);if(a[3])o.push([0,a[3]])}}return o}
const mots=k=>coupe(k).filter(q=>q[0]&&!NON.has(q[1])&&/[a-zà-ÿ]{2}|^[àÀ]$/i.test(nu(q[1]))).map(q=>q[1]);
const trad=(k,f,D,manque)=>{let ok=false;const o=coupe(k).map(([t,x])=>{if(!t||NON.has(x)||!/[a-zà-ÿ]{2}|^[àÀ]$/i.test(nu(x)))return x;const v=D[f+'|'+x]??D[x];if(v==null){manque.add(x);return x}ok=true;return v}).join('');return ok?o:null};
const cle=q=>q.type==='Literal'?q.value:q.quasis.map((z,i)=>z.value.cooked+(i<q.expressions.length?`{${i}}`:'')).join('');
// {k:'ko'} est une clé, pas un texte
const cleK=p=>p.key.name==='k'&&p.value.type==='Literal';
// appelle voir(noeud) sur chaque texte ; un modèle contient d'autres textes dans ses morceaux
function marche(t,voir){if(!t||typeof t!=='object')return;if(Array.isArray(t)){for(const x of t)marche(x,voir);return}if(t.type==='Literal'&&typeof t.value==='string'||t.type==='TemplateLiteral'||t.type==='Literal'&&t.regex)voir(t);for(const k in t)if(k!=='type'&&k!=='regex'&&k!=='parent'&&t[k]&&typeof t[k]==='object'){if(t.type==='Property'&&!t.computed&&(k==='key'||cleK(t)))continue;marche(t[k],voir)}}
const lis=f=>{const s=fs.readFileSync(chemin(f),'utf8');return{s,t:A.parse(s,{ecmaVersion:2023})}};
function textes(f){const{t}=lis(f),L=[];marche(t,q=>{const k=q.regex?'/'+q.regex.pattern+'/'+q.regex.flags:cle(q);if(q.regex){if(PLUS.has(k))L.push(k)}else if(texte(k,f))L.push(...mots(k))});return[...new Set(L)]}
const ech=s=>s.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${');
function fabrique(f,D,manque){const{s,t}=lis(f);const rend=(n)=>{let o='',i=n.start;const L=[];const dans=(x)=>{if(!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(dans);return}if(x.type==='Property'&&!x.computed&&!x.shorthand){if(!cleK(x))dans(x.value);return}
   const lit=x.type==='Literal'&&(typeof x.value==='string'||x.regex)||x.type==='TemplateLiteral';if(lit&&x!==n){L.push(x);return}for(const k in x)if(k!=='type'&&k!=='regex'&&x[k]&&typeof x[k]==='object')dans(x[k])};dans(n);L.sort((a,b)=>a.start-b.start);for(const x of L){o+=s.slice(i,x.start)+mot(x);i=x.end}return o+s.slice(i,n.end)},
  mot=x=>{if(x.regex){const k='/'+x.regex.pattern+'/'+x.regex.flags;if(!PLUS.has(k))return s.slice(x.start,x.end);const v=D[f+'|'+k]??D[k];if(v==null)manque.add(k);return v??s.slice(x.start,x.end)}
   const k=cle(x),v=texte(k,f)?trad(k,f,D,manque):null;if(v==null){return x.type==='Literal'?s.slice(x.start,x.end):rend(x)}
   if(x.type==='Literal')return JSON.stringify(v).replace(/\u2028|\u2029/g,'');const E=x.expressions.map(e=>rend(e));return'`'+v.split(/(\{\d+(?::[^{}]*)?\})/).map(p=>{const m=/^\{(\d+)(?::([^{}]*))?\}$/.exec(p);if(!m||!E[m[1]])return ech(p);return m[2]==null?'${'+E[m[1]]+'}':'${PLU('+E[m[1]]+','+JSON.stringify(m[2])+')}'}).join('')+'`'};
  return rend(t)}
// les mots écrits dans index.html
const page=()=>{const h=fs.readFileSync(R+'index.html','utf8').split('</svg>\n\n').slice(1).join('').split('<script')[0],L=new Set;for(const m of h.matchAll(/aria-label="([^"]+)"/g))L.add(m[1]);for(const m of h.matchAll(/>([^<>]+)</g))if(/[a-zà-ÿ]{2}/i.test(m[1])&&!NON.has(m[1].trim()))L.add(m[1].trim());return[...L]};
module.exports={page,coupe,mots,FICHIERS,LANGUES,textes,fabrique,lis,marche,cle,texte,nu};
if(require.main===module){const[cmd,lg,...fs_]=process.argv.slice(2);
 if(cmd==='liste'){const D=lg&&fs.existsSync(__dirname+'/'+lg+'.json')?JSON.parse(fs.readFileSync(__dirname+'/'+lg+'.json')):{};const o=[];const vu=new Set;for(const f of fs_.length?fs_:FICHIERS)for(const k of textes(f))if(!vu.has(k)&&D[k]==null){vu.add(k);o.push([f,k])}console.log(JSON.stringify(o))}
 else if(cmd==='rejets'){for(const f of FICHIERS){const S=new Set;marche(lis(f).t,q=>{const k=q.regex?'/'+q.regex.pattern+'/'+q.regex.flags:cle(q);if((q.regex?!PLUS.has(k)&&/[a-zé]{4}/i.test(k):!texte(k,f)&&!NON.has(k))&&/[a-zà-ÿ]{2}/i.test(nu(k)))S.add(k)});console.log('\n## '+f+'\n'+[...S].map(k=>k.length>70?k.slice(0,70)+'…':k).join(' ¦ '))}}
 else for(const l of LANGUES){const D=JSON.parse(fs.readFileSync(__dirname+'/'+l+'.json'));fs.mkdirSync(R+'l/'+l,{recursive:true});let n=0;for(const f of FICHIERS){const m=new Set,o=fabrique(f,D,m);n+=m.size;try{A.parse(o,{ecmaVersion:2023})}catch(e){console.log(l,f,'code cassé',e.message);process.exitCode=1}fs.writeFileSync(R+'l/'+l+'/'+f,o)}{const P={},m=[];for(const k of page())D[k]==null?m.push(k):P[k]=D[k];n+=m.length;fs.writeFileSync(R+'l/'+l+'/page.js','traduirePage('+JSON.stringify(P)+');')}console.log(l,n?n+' textes encore en français':'complet')}}
