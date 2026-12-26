/* Hors connexion : tout le jeu est gardé sur l'appareil à la première visite.
   Chaque fichier porte l'empreinte de son contenu : une mise à jour ne télécharge que ce qui a changé, le reste est repris de la version d'avant. */
const V='petit-goban-__V__',F=__F__,LISTE='./__empreintes';
const chercher=async(u,n=3)=>{for(let i=1;;i++)try{const r=await fetch(new Request(u,{cache:'no-cache'}));if(!r.ok)throw Error(r.status+' '+u);return r}catch(e){if(i>=n)throw e;await new Promise(r=>setTimeout(r,700*i))}};
async function installer(){
 const neuf=await caches.open(V),avant=[];
 for(const k of await caches.keys())if(k.startsWith('petit-goban-')){const c=await caches.open(k),l=await c.match(LISTE);if(l)avant.push([c,await l.json()])}
 const L=Object.entries(F);let i=0;
 // quatre fichiers à la fois : un téléphone en 4G n'aime ni un par un, ni tout d'un coup
 await Promise.all([0,1,2,3].map(async()=>{while(i<L.length){const[u,h]=L[i++];let r;for(const[c,l]of avant)if(!r&&l[u]===h)r=await c.match(u);await neuf.put(u,r||await chercher(u))}}));
 await neuf.put(LISTE,new Response(JSON.stringify(F),{headers:{'content-type':'application/json'}}))}
self.addEventListener('install',e=>e.waitUntil(installer().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('petit-goban-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 e.respondWith(caches.open(V).then(c=>c.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?c.match('./'):null))).then(r=>r||fetch(q)))});
