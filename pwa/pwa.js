/* Spécifique à la version installable : mode hors ligne, invitation à installer, touche Retour d'Android. */
(()=>{
const D=document,$=i=>D.getElementById(i),pl=$('player');
// Une nouvelle version vient d'être téléchargée : on recharge aussitôt, ou au retour à l'accueil si une leçon ou une partie est ouverte.
let neuf=false;const libre=()=>pl.hidden&&$('modal').hidden&&!D.querySelector('.lire')&&!D.querySelector('.inst'),maj=()=>{if(neuf&&libre()){neuf=false;location.reload()}};
if('serviceWorker'in navigator){const avant=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(avant){neuf=true;maj()}else pret()});
 if(LANGUE!=='fr')navigator.serviceWorker.ready.then(r=>r.active&&r.active.postMessage({langue:LANGUE}));
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{
  // une application installée reste parfois ouverte des jours : on regarde s'il y a du neuf quand on y revient
  let vu=Date.now();D.addEventListener('visibilitychange',()=>{if(!D.hidden&&Date.now()-vu>36e5){vu=Date.now();r.update().catch(()=>{})}})}).catch(()=>{}))}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

// ---- installation ----
const UA=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,android=/Android/.test(UA),
 posee=()=>navigator.standalone===true||['standalone','fullscreen','minimal-ui'].some(m=>matchMedia(`(display-mode:${m})`).matches),
 // les navigateurs cachés dans Instagram, Facebook, Messenger… ne savent pas installer
 dedans=/FBAN|FBAV|Instagram|Line\/|TikTok|Snapchat|LinkedInApp|GSA\//.test(UA)||android&&/; wv\)/.test(UA);
const CLE='petitgoban.installer',lu=()=>{try{return JSON.parse(localStorage.getItem(CLE))||{}}catch(e){return{}}},note=o=>{try{localStorage.setItem(CLE,JSON.stringify({...lu(),...o}))}catch(e){}};
let ev=null;const b=D.createElement('button');b.className='btn pri';b.id='inst';b.textContent='Installer';b.hidden=true;b.style.cssText='min-height:40px;font-size:15px';
const w=$('who');w.parentNode.insertBefore(b,w);
const st=D.createElement('style');st.textContent=`.inst{position:fixed;inset:0;z-index:40;display:grid;align-items:end;justify-items:center;background:rgba(10,14,16,.6)}
.inst>div{width:min(520px,100%);background:var(--card);color:var(--ink);border-radius:22px 22px 0 0;padding:20px 20px calc(20px + env(safe-area-inset-bottom));display:grid;gap:14px;max-height:92dvh;overflow:auto}
.inst .t{display:grid;grid-template-columns:64px 1fr;gap:14px;align-items:center}.inst img{width:64px;height:64px;border-radius:15px}.inst h2{margin:0;font-size:22px}.inst p{margin:0;color:var(--mut)}
.inst ol{margin:0;padding:0;list-style:none;display:grid;gap:10px;counter-reset:e}.inst li{counter-increment:e;display:grid;grid-template-columns:32px 1fr;gap:12px;align-items:center;background:var(--tile);border-radius:14px;padding:12px}
.inst li:before{content:counter(e);display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--ink);color:var(--card);font-weight:800}.inst li svg{width:24px;height:24px;vertical-align:-6px;margin:0 2px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.inst .bs{display:grid;grid-template-columns:1fr 1fr;gap:10px}.inst .bs .btn{min-height:52px}.inst .bs .btn:only-child{grid-column:1/-1}
.pret{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:30;background:var(--ink);color:var(--card);border-radius:14px;padding:12px 18px;font-weight:700;width:max-content;max-width:calc(100% - 32px);text-align:center}
body{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}#player{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
@media(min-width:700px){.inst{align-items:center}.inst>div{border-radius:22px}}`;D.head.append(st);
const PART='<svg viewBox="0 0 24 24" aria-label="Partager"><path d="M12 15V3M8 6.500L12 2.500l4 4M7 10H5v11h14V10h-2"/></svg>',PLUS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM12 8v8M8 12h8"/></svg>',PTS='<svg viewBox="0 0 24 24" aria-label="menu"><path d="M12 5v.1M12 12v.1M12 19v.1" stroke-width="3.500"/></svg>';
const etapes=()=>dedans?[`Ouvre cette page dans ${ios?'Safari':'Chrome'} : menu ${PTS}, puis « Ouvrir dans le navigateur »`,'Reviens ensuite sur « Installer »']
 :ios?[`Touche Partager ${PART}, parfois rangé dans le menu « ··· »`,`Choisis « Sur l’écran d’accueil » ${PLUS}`,'Touche « Ajouter », en haut à droite']
 :android?[`Ouvre le menu ${PTS} du navigateur`,'Choisis « Installer l’application » ou « Ajouter à l’écran d’accueil »']
 :['Ouvre le menu du navigateur','Choisis « Installer Petit Goban » (ou « Ajouter au Dock » dans Safari)'];
function fermer(){const o=D.querySelector('.inst');if(o){o.remove();b.focus({preventScroll:true})}}
function ouvrir(){fermer();const o=D.createElement('div');o.className='inst';
 o.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Installer Petit Goban"><div class="t"><img src="icons/192.png" alt=""><div><h2>Petit Goban</h2><p>Plein écran, à portée de pouce, et sans connexion.</p></div></div>${ev?'':`<ol>${etapes().map(t=>`<li><span>${t.replace(/« /g,'«\u00a0').replace(/ »/g,'\u00a0»')}</span></li>`).join('')}</ol>`}<div class="bs"><button class="btn" data-i="non">${ev?'Plus tard':'Compris'}</button>${ev?'<button class="btn pri" data-i="oui">Installer</button>':''}</div></div>`;
 o.addEventListener('click',async e=>{const k=e.target.closest('[data-i]');if(!k&&e.target!==o)return;if(k&&k.dataset.i==='oui'&&ev){const q=ev;ev=null;q.prompt();const r=await q.userChoice.catch(()=>({}));if(r.outcome==='accepted')b.hidden=true}note({t:Date.now()});fermer()});
 o.addEventListener('keydown',e=>{if(e.key==='Escape')fermer()});D.body.append(o);o.querySelector('.bs .btn:last-child').focus({preventScroll:true})}
b.onclick=ouvrir;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;b.hidden=false;inviter()});addEventListener('appinstalled',()=>{ev=null;b.hidden=true;note({ok:1});fermer()});
if(!posee()&&(ios||android))setTimeout(()=>{b.hidden=false;inviter()},ev?0:3500);
// On ne propose de soi-même qu'une fois, sur téléphone, après une première leçon ou partie : quelqu'un qui découvre veut d'abord jouer
let joue=!!lu().j;function inviter(){if(!joue||posee()||lu().t||lu().ok||b.hidden||!libre()||!(ios||android))return;note({t:Date.now()});ouvrir()}
function pret(){if(!posee()&&!lu().p){note({p:1});const o=D.createElement('p');o.className='pret';o.setAttribute('role','status');o.textContent='Petit Goban est prêt à jouer sans connexion.';D.body.append(o);setTimeout(()=>o.remove(),4500)}}

// ---- l'habillage du téléphone : barre d'état à la couleur de l'écran, et écran d'attente de l'iPhone ----
const tc=D.querySelector('meta[name=theme-color]'),teinte=()=>{const h=pl.hidden?D.querySelector('header'):pl,c=h&&getComputedStyle(h).backgroundColor,o=c&&!/, ?0\)$|transparent/.test(c)?c:getComputedStyle(D.body).backgroundColor;if(tc&&o&&tc.content!==o)tc.content=o},plusTard=()=>setTimeout(teinte,60);
new MutationObserver(plusTard).observe(D.documentElement,{attributes:true});new MutationObserver(plusTard).observe(pl,{attributes:true,attributeFilter:['hidden']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',plusTard);plusTard();
// l'iPhone veut une image exactement à la taille de son écran : on la dessine sur place, une par sens
if(ios&&!posee()){const im=new Image;im.onload=()=>{const k=devicePixelRatio||1,a=Math.min(screen.width,screen.height),b=Math.max(screen.width,screen.height);
 for(const[w,h,s]of[[a,b,'portrait'],[b,a,'landscape']])try{const c=D.createElement('canvas');c.width=w*k;c.height=h*k;const g=c.getContext('2d'),t=Math.round(a*k*.3);g.fillStyle='#212426';g.fillRect(0,0,c.width,c.height);g.drawImage(im,(c.width-t)/2,(c.height-t)/2,t,t);
  const l=D.createElement('link');l.rel='apple-touch-startup-image';l.media=`(orientation:${s})`;l.href=c.toDataURL();D.head.append(l)}catch(e){}};im.src='icons/512.png'}

// ---- Retour : ferme la leçon ou la partie (elle est sauvegardée) au lieu de quitter l'application ----
let on=false;const sorti=()=>{if(!joue){joue=true;note({j:1})}setTimeout(maj,300);setTimeout(inviter,900)};
// une page de lecture ou d'exercices ouverte depuis l'accueil a son propre bouton Retour : la touche du téléphone fait comme lui
const page=()=>pl.hidden&&D.querySelector('#view .lire .bts .btn,#view .wrap>.btn[data-tab]:first-child');
const etat=()=>{const v=!pl.hidden||!!page();if(v===on)return;on=v;if(v)history.pushState({jeu:1},'');else{if(history.state&&history.state.jeu)history.back();sorti()}};new MutationObserver(etat).observe(pl,{attributes:true,attributeFilter:['hidden']});new MutationObserver(etat).observe($('view'),{childList:true});etat(); // une partie coupée peut déjà être rouverte
addEventListener('popstate',()=>{if(D.querySelector('.inst'))fermer();if(on&&!$('lex').hidden){D.querySelector('[data-act=lexx]').click();history.pushState({jeu:1},'');return}const p=on&&page();if(p){p.click();if(page())history.pushState({jeu:1},'');else{on=false;setTimeout(maj,300)}return}if(on&&!pl.hidden){on=false;D.querySelector('[data-act=quit]').click();sorti()}});

// ---- l'écran ne s'éteint pas pendant qu'on réfléchit ----
let veille=null;const garder=async()=>{try{if(!pl.hidden&&!D.hidden&&navigator.wakeLock){if(!veille||veille.released)veille=await navigator.wakeLock.request('screen')}else if(veille){veille.release();veille=null}}catch(e){}};
new MutationObserver(garder).observe(pl,{attributes:true,attributeFilter:['hidden']});D.addEventListener('visibilitychange',garder);
})();
