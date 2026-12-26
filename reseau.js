/* Le transport des parties à distance. Deux chemins, choisis selon l'endroit où tourne l'application :
   - sur claude.ai : la « salle » de la page, ouverte aux personnes qui l'ont sous les yeux ;
   - ailleurs (application installée) : des relais publics de messagerie (MQTT), plusieurs à la fois au cas où l'un tombe.
     Tout y est chiffré (AES-GCM) avec une clé tirée du code de la partie : les relais ne voient passer que du bruit. */
const Reseau=(()=>{
 const AL='abcdefghjkmnpqrstuvwxyz23456789',hasard=k=>{const a=crypto.getRandomValues(new Uint8Array(k*2));let s='';for(const v of a)if(v<248&&s.length<k)s+=AL[v%31];return s.length<k?s+hasard(k-s.length):s};
 const net=c=>String(c||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,10);
 const RELAIS=()=>self.PG_RELAIS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
 const te=new TextEncoder,td=new TextDecoder;
 /* le strict nécessaire de MQTT 3.1.1 : se connecter, s'abonner, publier, garder la ligne */
 const cat=(...L)=>{const n=L.reduce((a,b)=>a+b.length,0),o=new Uint8Array(n);let i=0;for(const b of L){o.set(b,i);i+=b.length}return o},chaine=s=>{const b=typeof s==='string'?te.encode(s):s;return cat([b.length>>8,b.length&255],b)};
 const paquet=(t,...L)=>{const c=cat(...L),r=[];let n=c.length;do{let b=n&127;n>>=7;if(n)b|=128;r.push(b)}while(n);return cat([t],r,c)};
 class Ligne{constructor(url,o){this.url=url;this.o=o;this.essai=0;this.vie=1;this.ouvre()}
  ouvre(){if(!this.vie)return;clearTimeout(this.tm);let w;this.ok=0;try{w=this.w=new WebSocket(this.url,'mqtt')}catch(e){return this.plus_tard()}w.binaryType='arraybuffer';let buf=new Uint8Array(0);const garde=setTimeout(()=>w.close(),12e3);
   w.onopen=()=>w.send(paquet(0x10,chaine('MQTT'),[4,0x02|0x04,0,60],chaine('pg'+hasard(14)),chaine(this.o.sujet),chaine(this.o.adieu)));
   w.onmessage=e=>{buf=cat(buf,new Uint8Array(e.data));for(;;){let n=0,m=1,i=1,b;if(buf.length<2)return;do{if(i>=buf.length)return;b=buf[i++];n+=(b&127)*m;m*=128}while(b&128&&i<5);if(n>65536)return w.close();if(buf.length<i+n)return;const t=buf[0],p=buf.slice(i,i+n);buf=buf.slice(i+n);this.lit(t,p,garde)}};
   w.onclose=w.onerror=()=>{clearTimeout(garde);if(this.w!==w)return;this.w=null;const a=this.ok;this.ok=0;clearInterval(this.pg);if(a)this.o.etat();this.plus_tard()}}
  plus_tard(){if(this.vie){clearTimeout(this.tm);this.tm=setTimeout(()=>this.ouvre(),Math.min(45e3,1500*2**Math.min(5,this.essai++))+Math.random()*800)}}
  lit(t,p,garde){const k=t>>4;if(k===2){if(p[1]){this.w.close();return}this.w.send(paquet(0x82,[0,1],chaine(this.o.filtre),[0]))}
   else if(k===9){clearTimeout(garde);if(p[2]>2){this.w.close();return}this.ok=1;this.essai=0;this.pg=setInterval(()=>this.envoie(new Uint8Array([0xc0,0])),35e3);this.o.etat(this)}
   else if(k===3){const l=p[0]<<8|p[1],q=t>>1&3;this.o.recu(p.slice(2+l+(q?2:0)),t&1)}}
  envoie(b){try{if(this.ok&&this.w.readyState===1){this.w.send(b);return 1}}catch(e){}return 0}
  publie(sujet,c,garde){return this.envoie(paquet(0x30|(garde?1:0),chaine(sujet),c))}
  ferme(){this.vie=0;clearTimeout(this.tm);clearInterval(this.pg);const w=this.w;this.w=null;if(w)try{w.send(new Uint8Array([0xe0,0]));w.close()}catch(e){}}}
 async function relais(code,id,cb){if(!self.crypto||!crypto.subtle||!self.WebSocket)return null;
  const h=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',te.encode('petit-goban:'+s+':'+code))),hx=[...await h('salon')].slice(0,12).map(v=>v.toString(16).padStart(2,'0')).join(''),cle=await crypto.subtle.importKey('raw',await h('cle'),'AES-GCM',false,['encrypt','decrypt']);
  const base='petitgoban/1/'+hx+'/',sujet=base+id,vu={},ici={};let der=null,q=0,lignes=[],gar=0;
  const chiffre=async o=>{const iv=crypto.getRandomValues(new Uint8Array(12));return cat(iv,new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},cle,te.encode(JSON.stringify(o)))))};
  const envoi=async(L)=>{if(!der)return;const c=await chiffre({...der,q:q=Math.max(q+1,Date.now())});for(const l of L||lignes)l.publie(sujet,c,gar)};
  const recu=async(c,garde)=>{if(c.length<29||c.length>9000)return;let f;try{f=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:c.slice(0,12)},cle,c.slice(12))))}catch(e){return}
   if(!f||f.id===id||typeof f.id!=='string')return;const a=ici[f.id],part=()=>{delete ici[f.id];cb.fiche({id:f.id,ici:0},1)};
   // un départ annoncé compte tout de suite ; une ligne cassée, seulement si rien n'arrive par les autres dans la demi-minute
   if(f.ici===0){if(!a||a.ses!==f.ses)return;if(!f.casse)return part();const t=a.t;setTimeout(()=>{if(ici[f.id]&&ici[f.id].t===t)part()},3e4);return}
   if(!(f.q>(vu[f.id]||0)))return;vu[f.id]=f.q;if(!garde)ici[f.id]={t:Date.now(),ses:f.ses};cb.fiche(f,!garde)};
  const ses=hasard(8),adieu=await chiffre({id,ici:0,ses,casse:1});// l'adieu est remis par le relais si la ligne casse
  const etat=l=>{cb.etat(lignes.filter(l=>l.ok).length);if(l)envoi([l])};
  lignes=RELAIS().map(u=>new Ligne(u,{sujet,filtre:base+'+',adieu,recu,etat}));
  const bat=setInterval(()=>{envoi();const t=Date.now();for(const i in ici)if(t-ici[i].t>1e5){delete ici[i];cb.fiche({id:i,ici:0},1)}},25e3),rev=()=>{if(!document.hidden){for(const l of lignes)if(!l.ok&&(!l.w||l.w.readyState>1)){l.essai=0;l.ouvre()}envoi()}};document.addEventListener('visibilitychange',rev);addEventListener('online',rev);
  return{genre:'relais',pub(f){der={...f,ses};gar=f.st?1:0;envoi()},async quitte(oublie){clearInterval(bat);document.removeEventListener('visibilitychange',rev);removeEventListener('online',rev);if(oublie)for(const l of lignes)l.publie(sujet,new Uint8Array(0),1);const c=await chiffre({id,ici:0,ses,q:q=Math.max(q+1,Date.now())});for(const l of lignes)l.publie(sujet,c,0);setTimeout(()=>lignes.forEach(l=>l.ferme()),150)}}}
 async function salle(code,id,cb){const room=await(self.claude&&claude.use?claude.use('room'):null);if(!room)return null;const s=await room.join('go-'+code);let gens=new Map;
  s.onPeers(({peers})=>{const v=new Map;for(const p of peers){if(p.sameTab)continue;const f=p.presence&&p.presence.f;if(!f||typeof f!=='object'||typeof f.id!=='string'||f.id===id)continue;v.set(f.id,p);if(!gens.has(f.id)||gens.get(f.id)!==p)cb.fiche(f,1)}for(const i of gens.keys())if(!v.has(i))cb.fiche({id:i,ici:0},1);gens=v},()=>cb.etat(0));
  s.onConnection(c=>cb.etat(c?1:0),()=>{});return{genre:'salle',pub(f){s.presence({f}).catch(()=>{})},async quitte(){try{await s.leave()}catch(e){}}}}
 return{hasard,net,joli:c=>c.toUpperCase().replace(/(.{4})(?=.)/g,'$1-'),surClaude:()=>!!(self.claude&&claude.use),
  async ouvre(code,id,cb){return self.claude&&claude.use?salle(code,id,cb):relais(code,id,cb)}}})();
