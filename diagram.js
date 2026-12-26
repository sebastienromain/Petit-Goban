/* Lecture des diagrammes : partagée entre l'application et les tests */
function parseDiagram(d,n){const a=Array(n*n).fill(0),pts={},marks=[],hi=[];d.split('/').forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch==='.')return;if(x>=n||y>=n)throw Error('hors plateau '+d);const i=y*n+x;
 if(ch==='X')a[i]=1;else if(ch==='O')a[i]=2;else if(ch==='x'){a[i]=1;hi.push([x,y])}else if(ch==='o'){a[i]=2;hi.push([x,y])}
 else if(ch==='K'||ch==='k'){a[i]=ch==='K'?1:2;marks.push({x,y,k:'dead'})}
 else if(ch==='+')marks.push({x,y,k:'lib'});else if(ch==='*')marks.push({x,y,k:'hl'});else if(ch==='%')marks.push({x,y,k:'ch'});else if(ch==='#')marks.push({x,y,k:'tb'});else if(ch==='=')marks.push({x,y,k:'tw'});
 else if(/[a-h]/.test(ch))pts[ch]=[x,y];else throw Error('signe inconnu '+ch)}));return{a,pts,marks,hi}}
if(typeof module!=='undefined')module.exports=parseDiagram;
