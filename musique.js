/* La musique du jardin : « Jardin sous la neige », composée pour Petit Goban (3 min, en boucle), sur les gammes in et yo.
   Cithare, harpe et clochettes : Versilian Community Sample Library (CC0). Shakuhachi : enregistrement CC0 de Wikimedia Commons.
   Elle attend le premier geste, se tait quand l'application est cachée, et baisse quand le sensei parle. */
const Musique=(()=>{const VOL=[0,.17,.42];let n=0,el=null,g=null,ctx=null,ch=0,baisse=0,tm=0,sil=0;
 const cible=()=>document.hidden?0:VOL[n]*(baisse?.3:1);
 const regle=(d=1.2)=>{if(!g)return;const t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(cible(),t,d/3);clearTimeout(tm);if(!cible())tm=setTimeout(()=>{if(!cible()&&el)el.pause()},document.hidden?250:d*1000);else if(el&&el.paused&&!sil)el.play().catch(()=>{})};
 async function charge(){if(ch)return;ch=1;try{const r=await fetch('jardin.mp3');if(!r.ok)throw 0;const u=URL.createObjectURL(new Blob([await r.blob()],{type:'audio/mpeg'}));el=new Audio(u);el.loop=false;
   // un silence entre deux passages : le morceau respire
   el.onended=()=>{sil=setTimeout(()=>{sil=0;if(cible())el.play().catch(()=>{})},14e3)};
   g=ctx.createGain();g.gain.value=0;ctx.createMediaElementSource(el).connect(g).connect(ctx.destination);regle(5)}catch(e){ch=0}}
 document.addEventListener('visibilitychange',()=>regle(.4));
 return{// v : 0 non, 1 très discrète, 2 plus présente. ac : le contexte audio, créé par un geste
  regler(v,ac){n=VOL[v]===undefined?1:v;if(ac)ctx=ac;if(n&&ctx&&!ch)charge();else regle()},
  geste(ac){if(!ctx&&ac)ctx=ac;if(n&&ctx&&!ch)charge();else if(n&&el&&el.paused&&!sil)regle(2)},
  parole(b){if(b!==baisse){baisse=b;regle(.8)}},get etat(){return{n,joue:!!el&&!el.paused,gain:g?g.gain.value:0,t:el?el.currentTime:0}}}})();
