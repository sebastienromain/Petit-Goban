/* Relie la page au cerveau du sensei (cerveau.js, chargé à la première partie). Tout se passe dans un ouvrier à part. */
function cerveauOuvrier(){let X=null,cur='',job=null,wait=null;const F=(p,n)=>new Float32Array(X.memory.buffer,p,n),un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 function result(q){const nn=q.n*q.n,r=F(X.result(),4+38*17).slice(),C=[],m=r[3];for(let i=0;i<m;i++){const o=4+i*17;if(!(r[o+1]>0)&&i>5)continue;const pv=[];for(let j=0;j<10&&r[o+7+j]>-2;j++)pv.push(r[o+7+j]);
   C.push({i:r[o],n:r[o+1],pr:r[o+2],win:(r[o+3]+1)/2,lead:r[o+4],pv,own:r[o+1]>0&&r[o+5]>=0&&(C.length<6||(q.force||[]).includes(r[o]))?F(X.ownPtr(r[o+5]),nn).slice():null})}
  return{n:r[0],win:(r[1]+1)/2,lead:r[2],own:F(X.ownPtr(-1),nn).slice(),C}}
 function setup(q){const k=JSON.stringify([q.n,q.komi,q.h,q.mv,q.t,q.cap,q.s]);X.setMode(q.cap?1:0);X.unforce();if(k!==cur){X.init(q.n,q.komi);for(const i of q.h||[])X.setStone(i,1);for(const[i,c]of q.s||[])X.setStone(i,c);let c=q.t;for(const i of q.mv){X.move(i,c);c=3-c}X.setTurn(c);X.begin();cur=k}for(const i of q.force||[])X.force(i,q.quota||8)}
 function tick(){if(!job)return;const j=job,t=Date.now();do j.v=X.run(1);while(Date.now()-t<45&&j.v<j.q.max&&!X.fini());const d=Date.now()-j.t0;if(j.v>=j.q.max||X.fini()||d>=j.q.ms&&(j.v>=(j.q.min||12)||d>j.q.ms*3))return end();setTimeout(tick,0)}
 function end(){const j=job;job=null;if(j)postMessage({id:j.q.id,...result(j.q),ms:Date.now()-j.t0})}
 function go(q){end();if(q.stop)return;q.max=q.max||900;setup(q);job={q,t0:Date.now(),v:0};tick()}
 onmessage=async e=>{const q=e.data;if(q.net){try{let ok=null;for(const w of q.w){const b=un(w);if(WebAssembly.validate(b)){ok=(await WebAssembly.instantiate(b,{})).instance.exports;break}}
    if(!ok)throw Error('wasm');X=ok;new Uint8Array(X.memory.buffer).set(un(q.net),X.filePtr());if(!X.load())throw Error('réseau');postMessage({pret:1})}catch(x){postMessage({pret:0,err:String(x)})}return}
  if(X)try{go(q)}catch(x){job=null;cur='';postMessage({id:q.id,err:String(x)})}}}
const Cerveau=(()=>{let w=null,st=null,id=0;const cb={};
 const die=()=>{w=null;st=Promise.resolve(false);for(const k in cb){cb[k](null);delete cb[k]}};
 // charge une seule fois ; rend vrai quand le cerveau est prêt
 const load=()=>st=st||new Promise(res=>{const s=document.createElement('script');s.src='cerveau.js';s.onerror=()=>{st=null;res(false)};s.onload=()=>{try{w=new Worker(URL.createObjectURL(new Blob(['('+cerveauOuvrier+')()'],{type:'text/javascript'})));
   w.onerror=()=>{die();res(false)};w.onmessage=e=>{const d=e.data;if('pret'in d){if(!d.pret){w.terminate();die()}return res(!!d.pret)}const f=cb[d.id];delete cb[d.id];if(f)f(d.err?null:d)};w.postMessage(self.CERVEAU);self.CERVEAU=null}catch(e){die();res(false)}s.remove()};document.head.append(s)});
 const think=async q=>{if(!await load()||!w)return null;return new Promise(res=>{q.id=++id;cb[id]=res;w.postMessage(q)})};
 return{load,think,stop(){if(w)w.postMessage({stop:1})}}})();
