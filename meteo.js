/* Le temps qu'il fait au jardin : celui de la saison, celui que l'on choisit, ou celui du lieu où l'on joue.
   La météo réelle vient d'Open-Meteo (open-meteo.com, données CC BY 4.0). La position est demandée une fois, quand le joueur le veut,
   arrondie au dixième de degré (une dizaine de kilomètres) avant de quitter l'appareil, et gardée ici seulement. */
const Meteo={cle:'petitgoban.meteo',d:{mode:'saison'},sur:null,
 // nu : nuages, pl : pluie, ne : neige qui tombe, br : brouillard, ve : vent, de 0 à 1. sol : neige au sol, sinon celle de la saison
 choix:{clair:{nu:0,pl:0,ne:0,br:0,ve:.25},nuages:{nu:1,pl:0,ne:0,br:.15,ve:.35},pluie:{nu:1,pl:.75,ne:0,br:.25,ve:.4,sol:false},neige:{nu:.9,pl:0,ne:.8,br:.2,ve:.2,sol:true}},
 lire(){try{const d=JSON.parse(localStorage.getItem(this.cle));if(d&&d.mode)this.d=d}catch(e){}},
 garder(){try{localStorage.setItem(this.cle,JSON.stringify(this.d))}catch(e){}},
 // dans la page claude.ai, ni la position ni un service extérieur ne sont accessibles
 reel:()=>!(self.claude&&claude.use)&&location.protocol.startsWith('http')&&!!self.fetch,
 // un relevé de plus de six heures ne dit plus rien du ciel
 etat(){const d=this.d;return d.mode==='ici'?d.r&&Date.now()-d.t<216e5?this.traduire(d.r):null:this.choix[d.mode]||null},
 lat(){return this.d.mode==='ici'&&this.d.la!=null?this.d.la:null},
 traduire(r){const c=r.c,P={51:.25,53:.35,55:.5,56:.3,57:.5,61:.45,63:.7,65:1,66:.5,67:.9,80:.5,81:.75,82:1,95:.9,96:1,99:1},N={71:.4,73:.7,75:1,77:.4,85:.6,86:1},pl=P[c]||0,ne=N[c]||0,br=c===45||c===48?1:0;
  return{nu:Math.max((r.n||0)/100,pl?.8+pl*.2:0,ne?.85:0,br?.8:0),pl,ne,br:br||pl*.3,ve:Math.min(1,(r.v||0)/45),sol:(r.s||0)>=.01||ne>0}},
 mots(){const d=this.d,r=d.r;if(!r)return'';const c=r.c,t=c===0?'ciel dégagé':c===1?'ciel presque dégagé':c===2?'quelques nuages':c===3?'ciel couvert':c<50?'brouillard':c<58?'bruine':c<68?'pluie':c<78?'neige':c<83?'averses':c<87?'averses de neige':'orage';return`${d.nom||'Autour de toi'} : ${t}, ${Math.round(r.d)} °C`},
 async relever(){const d=this.d;if(d.la==null)throw Error('lieu');const c=new AbortController,t=setTimeout(()=>c.abort(),12e3);
  try{const q=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${d.la}&longitude=${d.lo}&current=temperature_2m,weather_code,cloud_cover,snow_depth,wind_speed_10m`,{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!q.ok)throw Error('service');const w=(await q.json()).current;if(!w||w.weather_code==null)throw Error('service');d.r={c:w.weather_code,n:w.cloud_cover,s:w.snow_depth,v:w.wind_speed_10m,d:w.temperature_2m};d.t=Date.now();this.garder()}finally{clearTimeout(t)}},
 rond:v=>Math.round(v*10)/10,
 position(){return new Promise((ok,ko)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok(p.coords),()=>ko(Error('position')),{maximumAge:18e5,timeout:15e3}):ko(Error('position')))},
 async ici(){const p=await this.position();Object.assign(this.d,{la:this.rond(p.latitude),lo:this.rond(p.longitude),nom:'',mode:'ici',r:null,t:0});await this.relever();this.dire()},
 async ville(n){const q=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(n)}&count=1&language=${LANGUE.slice(0,2)}`,{credentials:'omit',referrerPolicy:'no-referrer'});if(!q.ok)throw Error('service');const v=((await q.json()).results||[])[0];if(!v)throw Error('ville');Object.assign(this.d,{la:this.rond(v.latitude),lo:this.rond(v.longitude),nom:v.name,mode:'ici',r:null,t:0});await this.relever();this.dire()},
 regler(m){this.d.mode=m;this.garder();this.dire()},
 dire(){this.garder();if(this.sur)this.sur()},
 // relu toutes les demi-heures, quand la page est sous les yeux
 veiller(){const f=()=>{if(this.d.mode==='ici'&&this.reel()&&!document.hidden&&Date.now()-(this.d.t||0)>18e5&&Date.now()-(this.es||0)>12e4){this.es=Date.now();this.relever().then(()=>this.dire(),()=>{})}};addEventListener('visibilitychange',f);setInterval(f,3e5);f()}};
Meteo.lire();
