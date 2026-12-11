/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
/* Visual effects: chakra sphere, lightning, wind blades, fire, smoke. Original drawing code. */
(function(){
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,eo=t=>1-Math.pow(1-clamp(t,0,1),3);
const NS=window.NS={rnd,clamp,lerp,eo,TAU,shake:0,flash:0,flashH:200,calm:!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};
const cache={};
function spr(h,s,l){const k=h+'_'+s+'_'+l;if(cache[k])return cache[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  r.addColorStop(0,`hsla(${h},${s}%,${Math.min(96,l+32)}%,1)`);r.addColorStop(.25,`hsla(${h},${s}%,${l}%,.55)`);r.addColorStop(1,`hsla(${h},${s}%,${l}%,0)`);g.fillStyle=r;g.fillRect(0,0,64,64);return cache[k]=c;}
NS.spr=spr;
// particles (glowing) and smoke (opaque-ish grey)
const P=[],S=[];
NS.p=(x,y,o)=>{if(P.length<2600)P.push(Object.assign({x,y,vx:0,vy:0,life:1,age:0,size:8,h:200,s:100,l:60,drag:1,gy:0,grow:0,a:1},o));};
NS.smoke=(x,y,o)=>{if(S.length<400)S.push(Object.assign({x,y,vx:0,vy:0,life:1.6,age:0,size:30,grow:70,a:.8,drag:.97,l:88},o));};
NS.poof=(x,y,sz)=>{for(let i=0;i<11;i++){const a=rnd(0,TAU),v=rnd(30,120)*sz/90;NS.smoke(x+Math.cos(a)*sz*.2,y+Math.sin(a)*sz*.2,{vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-20,size:sz*rnd(.12,.22),grow:sz*rnd(.2,.45),life:rnd(.8,1.3),l:rnd(80,95)});}
  NS.p(x,y,{size:sz*.9,life:.25,h:200,s:20,l:90});};
NS.stepP=function(c,dt){
  c.globalCompositeOperation='source-over';
  for(let i=S.length-1;i>=0;i--){const p=S[i];p.age+=dt;if(p.age>=p.life){S.splice(i,1);continue;}const k=Math.pow(p.drag,dt*60);p.vx*=k;p.vy*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;const u=p.age/p.life,z=p.size+p.grow*p.age;c.globalAlpha=p.a*Math.min(1,(1-u)*2.2);c.fillStyle='rgb(244,246,252)';c.strokeStyle='rgb(140,150,178)';c.lineWidth=Math.max(2,z*.06);c.beginPath();c.arc(p.x,p.y,z,0,TAU);c.fill();c.stroke();c.globalAlpha*=.5;c.fillStyle='rgb(200,208,228)';c.beginPath();c.arc(p.x+z*.22,p.y+z*.26,z*.68,0,TAU);c.fill();}
  c.globalCompositeOperation='lighter';
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.age+=dt;if(p.age>=p.life){P.splice(i,1);continue;}const k=Math.pow(p.drag,dt*60);p.vx*=k;p.vy*=k;p.vy+=p.gy*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const u=p.age/p.life,z=Math.max(.5,(p.size+p.grow*p.age)*(1-u*.4));c.globalAlpha=p.a*(1-u);c.drawImage(spr(p.h,p.s,p.l),p.x-z,p.y-z,z*2,z*2);}
  c.globalAlpha=1;};
NS.clearP=()=>{P.length=0;S.length=0;};

// ---- Rasengan: a ball of spinning chakra. White-blue, streaks wheeling around the sphere in several directions.
NS.rasengan=function(c,x,y,R,t,ch){
  c.globalCompositeOperation='lighter';
  const fl=.85+.15*Math.sin(t*37);
  c.globalAlpha=.28*ch*fl;c.drawImage(spr(205,100,48),x-R*7,y-R*7,R*14,R*14);
  for(let k=0;k<3;k++){const u=((t*.9+k/3)%1);c.globalAlpha=(1-u)*.5*ch;c.strokeStyle='#9fdcff';c.lineWidth=Math.max(1,R*.03);c.beginPath();c.arc(x,y,R*(1.05+u*1.5),0,TAU);c.stroke();}
  c.globalAlpha=.75*ch;c.drawImage(spr(205,100,50),x-R*2.6,y-R*2.6,R*5.2,R*5.2);
  c.globalAlpha=.9*ch;c.drawImage(spr(195,85,68),x-R*1.35,y-R*1.35,R*2.7,R*2.7);
  c.lineCap='round';
  for(let L=0;L<18;L++){
    const dir=L%2?1:-1,tilt=(L*.61)%1,ry=R*(.18+.82*tilt),rot=L*.52+t*dir*(1.4+tilt*3.2),a0=t*dir*(4+L*.4)+L*1.3,arc=1.1+.5*((L*.37)%1);
    c.save();c.translate(x,y);c.rotate(rot);
    [[R*.12,.12,'#58c8ff'],[R*.06,.55,'#bfeaff'],[R*.026,.95,'#ffffff']].forEach(([w,al,col])=>{c.globalAlpha=al*ch;c.strokeStyle=col;c.lineWidth=Math.max(1,w);c.beginPath();c.ellipse(0,0,R,ry,0,a0,a0+arc);c.stroke();});
    c.restore();}
  c.globalAlpha=.3*ch;c.strokeStyle='#cfefff';c.lineWidth=Math.max(1,R*.03);c.beginPath();c.arc(x,y,R,0,TAU);c.stroke();
  c.globalAlpha=ch;c.drawImage(spr(190,30,86),x-R*.8,y-R*.8,R*1.6,R*1.6);
  c.save();c.translate(x,y);c.rotate(t*.8);c.globalAlpha=.5*ch*fl;c.fillStyle='#e8f8ff';for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,-R*.12);c.lineTo(R*1.9,0);c.lineTo(0,R*.12);c.closePath();c.fill();}c.restore();
  if(Math.random()<.7){const a=rnd(0,TAU),d=R*rnd(2.6,3.6);NS.p(x+Math.cos(a)*d,y+Math.sin(a)*d,{vx:-Math.cos(a)*d*2.2-Math.sin(a)*d*1.4,vy:-Math.sin(a)*d*2.2+Math.cos(a)*d*1.4,h:200,l:80,size:R*.09,life:.45});}
  if(Math.random()<.9)NS.p(x+Math.cos(t*9)*R,y+Math.sin(t*9)*R,{vx:rnd(-40,40),vy:rnd(-40,40),h:198,l:75,size:R*.13,life:.5});
  c.globalAlpha=1;};

// ---- Chidori: crackling white-blue lightning gathered around the hand.
let bolts=[],boltT=0;
function jag(x0,y0,x1,y1,d,out){const L=Math.hypot(x1-x0,y1-y0);if(d<=0||L<9){out.push([x0,y0,x1,y1]);return;}const mx=(x0+x1)/2+rnd(-1,1)*L*.3,my=(y0+y1)/2+rnd(-1,1)*L*.3;jag(x0,y0,mx,my,d-1,out);jag(mx,my,x1,y1,d-1,out);if(Math.random()<.25)jag(mx,my,mx+rnd(-1,1)*L*.7,my+rnd(-1,1)*L*.7,d-2,out);}
NS.chidori=function(c,x,y,R,t,ch,dt){
  boltT-=dt;if(boltT<=0){boltT=.045;bolts=[];const n=Math.round(8+5*ch);for(let i=0;i<n;i++){const a=rnd(0,TAU),l=R*rnd(.9,2.1)*(.5+.5*ch),o=[];jag(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,4,o);bolts.push(o);}}
  c.globalCompositeOperation='lighter';
  c.globalAlpha=.8*ch;c.drawImage(spr(212,100,55),x-R*2.2,y-R*2.2,R*4.4,R*4.4);
  c.globalAlpha=ch;c.drawImage(spr(200,60,88),x-R*.9,y-R*.9,R*1.8,R*1.8);
  for(let i=0;i<7;i++){const a=t*(3+i*.4)+i*2.4,d=R*(.8+.35*Math.sin(t*5+i));c.globalAlpha=ch*(.5+.5*Math.sin(t*31+i*5));c.drawImage(spr(200,40,92),x+Math.cos(a)*d-R*.14,y+Math.sin(a)*d*.8-R*.14,R*.28,R*.28);}
  c.globalAlpha=.35*ch;c.drawImage(spr(215,100,60),x-R*4,y-R*4,R*8,R*8);
  c.lineCap='round';c.lineJoin='round';
  for(const [w,al,col] of [[R*.12,.22,'#4fb0ff'],[R*.05,.7,'#bfe4ff'],[R*.018,1,'#ffffff']]){c.globalAlpha=al*ch;c.strokeStyle=col;c.lineWidth=Math.max(1,w);c.beginPath();for(const b of bolts)for(const q of b){c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);}c.stroke();}
  if(Math.random()<.5){const a=rnd(0,TAU);NS.p(x+Math.cos(a)*R*1.3,y+Math.sin(a)*R*1.3,{vx:Math.cos(a)*90,vy:Math.sin(a)*90,h:205,l:80,size:R*.1,life:.35});}
  c.globalAlpha=1;};

// ---- Wind blades: a small sphere with four large curved points, spinning fast.
function blades(c,R,rot,al){c.save();c.rotate(rot);
  for(let i=0;i<4;i++){c.rotate(TAU/4);c.beginPath();c.moveTo(R*.18,R*.02);c.quadraticCurveTo(R*.55,-R*.5,R,-R*.03);c.quadraticCurveTo(R*.62,R*.12,R*.18,R*.2);c.closePath();
    const g=c.createLinearGradient(R*.2,0,R,0);g.addColorStop(0,'rgba(255,255,255,'+al+')');g.addColorStop(1,'rgba(130,205,255,'+al*.8+')');c.fillStyle=g;c.fill();c.strokeStyle='rgba(235,248,255,'+al+')';c.lineWidth=Math.max(1,R*.025);c.stroke();}
  c.restore();}
NS.shuriken=function(c,x,y,R,t,ch,rot){
  rot=rot===undefined?t*13:rot;
  c.globalCompositeOperation='lighter';
  c.globalAlpha=.7*ch;c.drawImage(spr(205,100,55),x-R*1.9,y-R*1.9,R*3.8,R*3.8);
  c.globalAlpha=.3*ch;c.drawImage(spr(205,100,48),x-R*7,y-R*7,R*14,R*14);
  c.save();c.translate(x,y);c.rotate(-.35);c.globalAlpha=.55*ch;{const gr=c.createRadialGradient(0,0,R*.3,0,0,R*1.9);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(160,220,255,0)');c.fillStyle=gr;c.beginPath();c.ellipse(0,0,R*1.9,R*.34,0,0,TAU);c.fill();}c.restore();
  c.lineCap='round';c.strokeStyle='#dff4ff';for(let k=0;k<9;k++){const a0=t*(9+k%3*2)+k*.7;c.globalAlpha=.55*ch;c.lineWidth=Math.max(1,R*.02);c.beginPath();c.arc(x,y,R*(1.15+.08*(k%3)),a0,a0+.7);c.stroke();}
  c.save();c.translate(x,y);
  for(let g=3;g>=1;g--){c.globalAlpha=.16*ch;blades(c,R*(1+.02*g),rot-g*.2,1);}
  c.globalAlpha=.95*ch;blades(c,R,rot,.9);
  c.restore();
  NS.rasengan(c,x,y,R*.4,t,ch);
  for(let i=0;i<2;i++){const a=rnd(0,TAU);NS.p(x+Math.cos(a)*R,y+Math.sin(a)*R,{vx:Math.cos(a+1.6)*140,vy:Math.sin(a+1.6)*140,h:200,l:85,size:R*.07,life:.4});}
  c.globalAlpha=1;};

// ---- Fire: a big ball of flame breathed out.
NS.fire=function(c,x,y,R,t,ch){
  c.globalCompositeOperation='lighter';
  c.globalAlpha=.8*ch;c.drawImage(spr(14,100,50),x-R*2.8,y-R*2.8,R*5.6,R*5.6);
  c.globalCompositeOperation='source-over';
  [[1.12,'#b3241a',0],[.92,'#ee5a1c',1.7],[.68,'#ffa12b',3.1],[.4,'#fff0a0',4.6]].forEach(([k,col,sd],li)=>{c.globalAlpha=.96*ch;c.fillStyle=col;c.beginPath();for(let a=0;a<=TAU+.01;a+=.1){const r=R*k*(1+.17*Math.sin(a*5+t*(9+li)+sd)+.09*Math.sin(a*9-t*14+sd*2)+.05*Math.sin(a*3+t*5))*(1+.08*Math.max(0,-Math.sin(a)));const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*1.05-R*.06*Math.max(0,-Math.sin(a))*li;a?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fill();});
  c.globalCompositeOperation='lighter';
  for(let i=0;i<5;i++){const a=rnd(0,TAU),d=R*rnd(0,.8);NS.p(x+Math.cos(a)*d,y+Math.sin(a)*d,{vx:rnd(-30,30),vy:rnd(-130,-40)*(R/60),h:rnd(8,48),l:56,size:R*rnd(.22,.4),life:rnd(.5,.9),gy:-40});}
  c.globalAlpha=1;};

// ---- Effects that run on their own after a jutsu is let go
const FX=[];NS.fxCount=()=>FX.length;NS.clearFX=()=>{FX.length=0;};
NS.onBoom=null;
function speedLines(c,x,y,W,H,al,n){c.fillStyle=typeof al==='string'?al:'rgba(255,255,255,'+al+')';const L=Math.hypot(W,H);for(let i=0;i<n;i++){const a=rnd(0,TAU),w=rnd(.004,.016),r0=rnd(.12,.45)*L*.5,r1=L;c.beginPath();c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);c.lineTo(x+Math.cos(a-w)*r1,y+Math.sin(a-w)*r1);c.lineTo(x+Math.cos(a+w)*r1,y+Math.sin(a+w)*r1);c.closePath();c.fill();}}
NS.speedLines=speedLines;
// an anime "impact frame": one inverted frame, then a white-out with black lines from the point of impact
NS.impact=function(x,y,big){if(NS.calm){NS.flash=Math.max(NS.flash,.35);return;}
  NS.add(big?.16:.1,(c,dt,t,W,H)=>{const f=big?.05:.035;if(t<f){c.globalCompositeOperation='difference';c.globalAlpha=1;c.fillStyle='#fff';c.fillRect(0,0,W,H);}
    else{c.globalCompositeOperation='source-over';c.globalAlpha=Math.max(0,1-(t-f)/(big?.11:.065))*.95;c.fillStyle='#fff';c.fillRect(0,0,W,H);speedLines(c,x,y,W,H,'rgba(0,0,0,.9)'.replace(/.*/,'rgba(0,0,0,1)'),30);}
    c.globalAlpha=1;});};
NS.add=(life,draw)=>FX.push({life,t:0,draw});
NS.stepFX=function(c,dt,W,H){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;if(f.t>f.life){if(f.end)f.end();FX.splice(i,1);continue;}f.draw(c,dt,f.t,W,H);}
  c.globalCompositeOperation='lighter';if(NS.flash>.01){c.globalAlpha=Math.min(.85,NS.flash);c.fillStyle=`hsl(${NS.flashH},100%,85%)`;c.fillRect(0,0,W,H);c.globalAlpha=1;NS.flash*=Math.pow(.02,dt);}
  NS.shake*=Math.pow(.004,dt);if(NS.shake<.3)NS.shake=0;};
function ring(c,x,y,r,w,al,col){c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();}
// sphere driven into a target: spiral shock
NS.slam=function(x,y,R){NS.impact(x,y,false);NS.flash=.55;NS.flashH=200;NS.shake=10;NS.onBoom&&NS.onBoom('slam');
  for(let i=0;i<70;i++){const a=rnd(0,TAU),v=rnd(120,520);NS.p(x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,h:200,l:78,size:rnd(5,12),life:rnd(.4,.9),drag:.95});}
  NS.add(1.1,(c,dt,t)=>{const u=eo(t/1.1);c.globalCompositeOperation='lighter';c.lineCap='round';
    for(let k=0;k<3;k++){c.globalAlpha=(1-u)*.9;c.strokeStyle=k?'#9fdcff':'#ffffff';c.lineWidth=Math.max(1,R*(.16-.04*k)*(1-u));c.beginPath();for(let a=0;a<=TAU*1.6;a+=.15){const r=R*(.3+u*4.2)*(a/(TAU*1.6)*.7+.3);const th=a+k*2.1-u*6;const px=x+Math.cos(th)*r,py=y+Math.sin(th)*r*.8;a?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}
    ring(c,x,y,R*(.4+u*5),R*.1*(1-u)+1,(1-u)*.7,'#bfeaff');c.globalAlpha=1;});};
// lightning burst
NS.zap=function(x,y,R){NS.impact(x,y,false);NS.flash=.4;NS.flashH=210;NS.shake=7;NS.onBoom&&NS.onBoom('zap');
  NS.add(.7,(c,dt,t)=>{c.globalCompositeOperation='lighter';if(t<.25&&Math.random()<.7){const o=[];for(let i=0;i<7;i++){const a=rnd(0,TAU),l=R*rnd(3,6);jag(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l,5,o);}c.lineCap='round';[[R*.1,.4,'#58b6ff'],[R*.03,1,'#fff']].forEach(([w,al,col])=>{c.globalAlpha=al*(1-t/.7);c.strokeStyle=col;c.lineWidth=Math.max(1,w);c.beginPath();o.forEach(q=>{c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);});c.stroke();});}c.globalAlpha=1;});};
// wind-blade shuriken thrown into the distance, then it bursts into a vortex of tiny blades
NS.throwShuriken=function(x,y,R,tx,ty){
  NS.onBoom&&NS.onBoom('throw');const dur=.75;
  NS.add(dur,(c,dt,t,W,H)=>{const u=eo(t/dur)*.9+.1*(t/dur),px=lerp(x,tx,u),py=lerp(y,ty,u),r=R*(1+u*1.1);for(let g=4;g>=1;g--){const uu=Math.max(0,u-g*.05);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.1;c.translate(lerp(x,tx,uu),lerp(y,ty,uu));blades(c,r*.95,t*18-g*.4,1);c.restore();}
    c.globalCompositeOperation='lighter';speedLines(c,tx,ty,W,H,'rgba(190,230,255,.22)',14);NS.p(px,py,{vx:rnd(-40,40),vy:rnd(-40,40),h:200,l:85,size:r*.12,life:.9,drag:.92});NS.shuriken(c,px,py,r,t,1,t*18);},
  );
  FX[FX.length-1].end=()=>{NS.vortex(tx,ty,R*3.2);};};
NS.vortex=function(x,y,R){NS.impact(x,y,true);NS.flash=.9;NS.flashH=195;NS.shake=22;NS.onBoom&&NS.onBoom('boom');
  for(let i=0;i<260;i++){const a=rnd(0,TAU),v=rnd(60,700);NS.p(x,y,{vx:Math.cos(a+.9)*v,vy:Math.sin(a+.9)*v*.8,h:rnd(190,210),l:rnd(70,92),size:rnd(3,9),life:rnd(.6,1.6),drag:.965});}
  NS.add(2.2,(c,dt,t,W,H)=>{c.globalCompositeOperation='lighter';c.lineCap='round';const u=eo(t/2.2),fade=1-t/2.2;
    c.globalAlpha=.9*fade;c.drawImage(spr(200,100,60),x-R*(1+u*3),y-R*(1+u*3)*.8,R*(2+u*6),R*(2+u*6)*.8);
    for(let k=0;k<26;k++){const base=k*.241,r0=R*(.25+((k*.37)%1)*u*3.6),sp=(2.6+(k%5)*.5)*(1-u*.6),th=base*4+t*sp*(k%2?1:-1);c.globalAlpha=(.5+.4*((k*.13)%1))*fade;c.strokeStyle=k%3?'#cfeeff':'#ffffff';c.lineWidth=Math.max(1,R*.012*(1+k%3));c.beginPath();c.ellipse(x,y,r0,r0*.55,.35,th,th+1.3+((k*.29)%1));c.stroke();}
    c.globalAlpha=1;});};
// a ball of fire sent flying, then bursting
NS.throwFire=function(x,y,R,tx,ty){NS.onBoom&&NS.onBoom('fireThrow');const dur=.9;
  NS.add(dur,(c,dt,t)=>{const u=eo(t/dur),px=lerp(x,tx,u),py=lerp(y,ty,u),r=R*(1+u*2.2);NS.fire(c,px,py,r,t,1);for(let i=0;i<10;i++)NS.p(px+rnd(-r,r)*.5,py+rnd(-r,r)*.5,{vx:rnd(-60,60),vy:rnd(-60,60),h:rnd(6,40),size:r*rnd(.15,.3),life:.7,gy:-30});});
  FX[FX.length-1].end=()=>{NS.impact(tx,ty,true);NS.flash=.7;NS.flashH=30;NS.shake=14;NS.onBoom&&NS.onBoom('fireBoom');const r=R*3.4;for(let i=0;i<220;i++){const a=rnd(0,TAU),v=rnd(40,520);NS.p(tx,ty,{vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-60,h:rnd(4,52),l:rnd(52,70),size:rnd(10,34),life:rnd(.6,1.5),drag:.95,gy:-90});}
    NS.add(1,(c,dt,t)=>{c.globalCompositeOperation='lighter';c.globalAlpha=(1-t)*.8;c.drawImage(spr(22,100,52),tx-r*(1+t),ty-r*(1+t),r*2*(1+t),r*2*(1+t));c.globalAlpha=1;});};};
})();
