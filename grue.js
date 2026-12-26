/* La grue du Japon (tancho), dessinée une fois pour les panneaux et une fois pour son ombre.
   Plumage : corps et bout des ailes blancs, arrière de l'aile et cou noirs, calotte rouge. En vol, le cou est tendu et les pattes traînent derrière. */
const Grue={
 // une plume : pied en (0,0), pointe arrondie en (l,0)
 plume(x,X,Y,a,l,w,f,b,ne){x.save();x.translate(X,Y);x.rotate(a);x.beginPath();x.moveTo(0,-w*.22);x.bezierCurveTo(l*.35,-w*.62,l*.80,-w*.60,l,-w*.02);x.bezierCurveTo(l*.86,w*.50,l*.35,w*.52,0,w*.22);x.closePath();x.fillStyle=f;x.fill();if(b){x.strokeStyle=b;x.lineWidth=.9;x.stroke();x.globalAlpha=ne||.35;x.lineWidth=.7;x.beginPath();x.moveTo(l*.08,0);x.quadraticCurveTo(l*.5,-w*.10,l*.95,-w*.02);x.stroke()}x.restore()},
 // une aile levée. e : épaule, c : poignet ; les rémiges s'ouvrent en éventail de a0 (vers l'arrière) à a1 (vers le haut)
 aile(x,e,c,a0,a1,k,loin){const L=(a,b,t)=>a+(b-a)*t,bl=loin?'#ded6c2':'#f7f2e4',tr=loin?'#8d8470':'#7d735f',no=loin?'#3b3a38':'#1d1d1e',P=(...q)=>this.plume(x,...q),au=t=>{const m=[L(e[0],c[0],.5)+k*9,L(e[1],c[1],.5)-k*2],u=1-t;return[u*u*e[0]+2*u*t*m[0]+t*t*c[0],u*u*e[1]+2*u*t*m[1]+t*t*c[1]]};
  // rémiges primaires, blanches : la plus longue au milieu de l'éventail
  for(let i=9;i>=0;i--){const t=i/9,a=L(a0+.16,a1,t);P(c[0]-k*2*(1-t),c[1]+k*3*(1-t),a,k*(74+34*Math.sin(.55+t*1.75)),k*13.5,bl,tr)}
  // secondaires, noires, puis tertiaires qui recouvrent la croupe
  for(let i=10;i>=0;i--){const t=i/10,p=au(t*.98);P(p[0],p[1],L(a0-.34,a0+.13,t),k*L(50,73,t),k*13,no,loin?'#55524c':'#4a4844',.6)}
  // couvertures : trois rangs d'écailles blanches
  for(const[n,l,w,d]of[[11,40,12,0],[10,27,11,1],[9,16,9,2]])for(let i=n;i>=0;i--){const t=i/n,p=au(t);P(p[0]+d*k*.8,p[1]-d*k*.6,L(a0-.30,L(a0,a1,.42),t*t),k*l*(.82+.3*t),k*w,bl,tr,.18)}
  // le bord de l'aile
  x.strokeStyle=bl;x.lineCap='round';x.lineWidth=k*6.5;x.beginPath();x.moveTo(...e);const m=au(.5);x.quadraticCurveTo(2*m[0]-(e[0]+c[0])/2,2*m[1]-(e[1]+c[1])/2,c[0],c[1]);x.stroke();x.strokeStyle=tr;x.lineWidth=.9;x.beginPath();x.moveTo(e[0]+k*3.4,e[1]);x.quadraticCurveTo(2*m[0]-(e[0]+c[0])/2+k*3.4,2*m[1]-(e[1]+c[1])/2,c[0]+k*2.6,c[1]-k*2);x.stroke()},
 // vue de côté, tête vers la droite, environ 300 de long. bas : ailes à l'horizontale ou levées
 peindre(x,pose=0){x.lineCap='round';x.lineJoin='round';
  const B=pose?{l:[[26,-5],[62,-52],-2.55,-1.02],p:[[14,-6],[4,-66],-2.92,-1.62]}:{l:[[28,-4],[70,-38],-2.42,-.72],p:[[14,-5],[-6,-58],-3.12,-1.98]};
  this.aile(x,...B.l,.90,1);
  // pattes, tendues et jointes
  x.strokeStyle='#33312e';for(const[d,w]of[[0,2.5],[4,2.2]]){x.lineWidth=w;x.beginPath();x.moveTo(-46,7+d*.6);x.quadraticCurveTo(-92,13+d,-138,12+d*1.5);x.stroke();x.lineWidth=1.3;for(const q of[-3,0,3.4]){x.beginPath();x.moveTo(-137,12+d*1.5);x.lineTo(-152,12+d*1.5+q);x.stroke()}}
  // queue courte, blanche
  for(let i=0;i<5;i++)this.plume(x,-40,1+i*1.6,Math.PI+.16-i*.09,34,10,'#f3eddd','#8a806b');
  // cou noir, d'un seul trait effilé, qui sort du corps
  x.fillStyle='#1d1d1e';x.beginPath();x.moveTo(44,-9);x.bezierCurveTo(70,-15,92,-22,121,-25);x.lineTo(123,-18.5);x.bezierCurveTo(96,-13,74,-3,46,7);x.closePath();x.fill();
  // corps
  const g=x.createLinearGradient(0,-16,0,18);g.addColorStop(0,'#fbf7eb');g.addColorStop(.6,'#f1eada');g.addColorStop(1,'#cfc5ac');x.fillStyle=g;x.strokeStyle='#7d735f';x.lineWidth=1;x.beginPath();x.moveTo(66,-11);x.bezierCurveTo(48,-19,8,-20,-22,-9);x.bezierCurveTo(-40,-3,-50,2,-54,6);x.bezierCurveTo(-34,14,4,20,30,13);x.bezierCurveTo(48,8,58,-2,66,-11);x.closePath();x.fill();x.stroke();
  x.globalAlpha=.30;x.lineWidth=.8;for(let i=0;i<16;i++){const X=-34+(i%6)*13+(i/6|0)*5,Y=1+(i/6|0)*4.6-(i%6)*1.1;x.beginPath();x.arc(X,Y,5,.3,1.9);x.stroke()}x.globalAlpha=1;
  // tête : nuque blanche, calotte rouge, long bec
  x.fillStyle='#f7f2e4';x.beginPath();x.ellipse(124,-23,9.5,5.4,-.14,0,7);x.fill();x.fillStyle='#1d1d1e';x.beginPath();x.ellipse(127,-20.6,6.5,3.2,-.14,0,7);x.fill();x.fillStyle='#c2321f';x.beginPath();x.ellipse(127,-26.4,5.6,2.6,.02,0,7);x.fill();
  x.fillStyle='#8c8560';x.beginPath();x.moveTo(132,-25.4);x.quadraticCurveTo(146,-25.6,158,-23.6);x.quadraticCurveTo(145,-21.2,132,-20.6);x.closePath();x.fill();x.fillStyle='#f3e7c0';x.beginPath();x.arc(129,-23.2,1.1,0,7);x.fill();
  this.aile(x,...B.p,1,0)},
 // vue de dessous, tête vers la droite, dans un carré de côté 2 : l'ombre. Cou et pattes un peu forcés, car le flou les amincit
 ombre(x){const f=(...q)=>this.plume(x,...q,'#fff');x.fillStyle=x.strokeStyle='#fff';x.lineCap='round';
  x.beginPath();x.ellipse(.0,0,.27,.095,0,0,7);x.fill();x.beginPath();x.moveTo(.18,-.075);x.quadraticCurveTo(.36,-.036,.66,-.032);x.lineTo(.66,.032);x.quadraticCurveTo(.36,.036,.18,.075);x.fill();x.beginPath();x.ellipse(.68,0,.062,.046,0,0,7);x.fill();x.beginPath();x.moveTo(.70,-.034);x.lineTo(.90,0);x.lineTo(.70,.034);x.fill();
  x.lineWidth=.062;x.beginPath();x.moveTo(-.2,0);x.lineTo(-.80,0);x.stroke();for(let i=-2;i<3;i++)f(-.18,i*.024,Math.PI-i*.10,.18,.07);
  for(const s of[-1,1]){x.beginPath();x.moveTo(.17,s*.05);x.bezierCurveTo(.24,s*.18,.27,s*.34,.16,s*.54);x.lineTo(-.04,s*.56);x.bezierCurveTo(-.17,s*.42,-.18,s*.22,-.14,s*.05);x.closePath();x.fill();for(let i=0;i<7;i++){const t=i/6;f(.13-t*.15,s*(.48+t*.02),s*(1.62+t*.80),.50-t*.17,.085)}for(let i=0;i<8;i++)f(-.04,s*(.08+i*.06),Math.PI-s*.12,.17,.085)}}};
