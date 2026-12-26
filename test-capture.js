/* Première capture : les gains « prouvés » par le cerveau (moteur/goban.c) sont comparés à une recherche exhaustive écrite à part. node test-capture.js */
const fs=require('fs'),E=require('./engine.js')(),self={};eval(fs.readFileSync(__dirname+'/cerveau.js','utf8'));const n=5;let s=7;const rnd=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff,un=t=>Buffer.from(t,'base64');
const T=[...Array(n*n).keys()],at=(b,c)=>T.some(i=>{const p=b.pt(i%n,i/n|0);return b.c[p]===c&&b.atari(p)});let memo;
const gagne=(b,c)=>{if(at(b,3-c))return true;const k=c+b.c.join('');if(memo.has(k))return memo.get(k);let r=false;for(const i of T){const p=b.pt(i%n,i/n|0);if(b.c[p]||!b.legal(p,c))continue;const x=b.clone();x.play(p,c);if(!at(x,c)&&!gagne(x,3-c)){r=true;break}}memo.set(k,r);return r};
(async()=>{const x=(await WebAssembly.instantiate(un(self.CERVEAU.w[1]),{})).instance.exports;new Uint8Array(x.memory.buffer).set(un(self.CERVEAU.net),x.filePtr());if(!x.load())throw'réseau';let v=0,err=0,coup=0;
 while(v<25){const b=new E.Board(n),mv=[];let c=1;for(let k=0;k<200&&mv.length<11;k++){const i=rnd()*n*n|0,p=b.pt(i%n,i/n|0);if(b.c[p]||!b.legal(p,c))continue;const z=b.clone();z.play(p,c);if(z.capn||at(z,c)||at(z,3-c)&&rnd()<.7)continue;b.play(p,c);mv.push(i);c=3-c}if(mv.length<11)continue;
  x.init(n,.5);x.setMode(1);let d=1;for(const i of mv){x.move(i,d);d=3-d}x.setTurn(d);x.begin();for(let q=0;q<250&&!x.fini();q++)x.run(1);if(!x.fini())continue;memo=new Map;const vrai=gagne(b,c),r=new Float32Array(x.memory.buffer,x.result(),8);v++;if(r[1]!==(vrai===(c===1)?1:-1))err++;
  if(vrai){const z=b.clone();z.play(b.pt(r[4]%n,r[4]/n|0),c);if(!z.capn&&(at(z,c)||gagne(z,3-c)))err++;else coup++}}
 console.log(v,'positions prouvées,',coup,'coups gagnants,',err,'erreur(s)');process.exitCode=err?1:0})();
