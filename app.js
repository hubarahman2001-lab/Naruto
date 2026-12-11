/* © 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell. */
(function(){
const {rnd,clamp,lerp,eo,TAU}=NS;
const $=s=>document.querySelector(s),cv=$('#cv'),c=cv.getContext('2d'),vid=$('#vid');
let W=0,H=0,DPR=1;
function fit(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;c.setTransform(DPR,0,0,DPR,0,0);}
addEventListener('resize',fit);fit();

// ---------- the five jutsu ----------
const IC={
 rasengan:'<path d="M12 12.6c-.9 0-1.3-.9-.9-1.5.7-1.2 2.6-1 3.4.3 1 1.8-.3 4-2.4 4.4-2.8.4-5-2-4.6-4.8.5-3.500 4.100-5.300 7.200-4.400 4.100 1.200 5.900 5.800 4.400 9.400"/>',
 chidori:'<path d="M13.500 2.500 5.500 13.500h5.500l-1 8 8.500-11.500h-5.500z"/><path d="M3 6l2 1.500M21 15l-2-1.500M4 18.500l2-1"/>',
 shuriken:'<path d="M12 2.500c.8 3 2 5.500 2 7.500 2-.5 5-.6 8-.2-3 1-5.500 2.500-6.500 4.200 1.500 1.500 2.800 4.500 3.500 7.500-3-.8-5.500-2-7-2.500-1 2-1.800 4.800-2 7.500-.7-3-2.200-5.600-3.700-7-2 .8-5 1.200-8 1 2.500-1.500 4.200-3.500 5.200-5-1.500-1.500-2.700-4.300-3-7.200 3 .8 5.700 2.200 7 3.200.2-2 .2-4.500.5-7z" transform="translate(12 12) scale(.82) translate(-12 -12)"/><circle cx="12" cy="12" r="2"/>',
 clone:'<circle cx="8" cy="6.500" r="2.600"/><path d="M3.500 20v-5a4.500 4.500 0 0 1 9 0v5"/><circle cx="17" cy="9" r="2.100" opacity=".7"/><path d="M13.500 20v-3.800a3.500 3.500 0 0 1 7 0V20" opacity=".7"/>',
 fire:'<path d="M12 2.500c.8 4 5.200 6 5.200 11a5.200 5.200 0 0 1-10.400 0c0-2.200 1-3.500 2.200-4.600.1 2 .9 3 2 3.100-.4-4-1-6 1-9.500z"/><path d="M12 19c-1.300 0-2.200-1-2.200-2.300 0-1 .6-1.700 1.400-2.400.2.900.6 1.300 1.100 1.400.8.600 1.900 1.100 1.900 2 0 .8-.8 1.300-2.200 1.300z" opacity=".6"/>'
};
const ICON=k=>'<svg viewBox="0 0 24 24">'+IC[k]+'</svg>';
const J={
 rasengan:{n:'Rasengan',h:'Hold both palms facing each other. The sphere spins up in the gap between your hands. Bring it slowly closer to your face and wind blades grow. Close your fists to strike, or push it at the camera to explode it.',g:'Two palms, close together',t:'Spiral sphere'},
 chidori:{n:'Chidori',h:'Open one hand and grip its wrist with your other fist (or raise two fingers). Close your fist to release the lightning.',g:'Two fingers up',t:'Lightning'},
 shuriken:{n:'Rasenshuriken',h:'Hold the Rasengan between your hands until blades grow around it, then close both fists to throw.',g:'Open both palms',t:'Wind blades'},
 clone:{n:'Shadow Clones',h:'Two fingers up on both hands, fingertips touching.',g:'Cross your fingers',t:'Clones'},
 fire:{n:'Fireball',h:'Hold two fists side by side. The fire gathers between them. Open your hands to breathe it out.',g:'Two fists together',t:'Fireball'}
};
const ORDER=['rasengan','chidori','shuriken','clone','fire'];
$('#dock').innerHTML=ORDER.map(k=>`<button class="tal" data-k="${k}" aria-label="${J[k].n}">${ICON(k)}<span>${J[k].t}</span></button>`).join('');
$('#guide').innerHTML=ORDER.map(k=>`<li>${ICON(k)}<div><b>${J[k].n}</b>${J[k].h}</div></li>`).join('');

// ---------- sound (all made in code) ----------
let AC=null,master=null,nbuf=null,soundOn=true;
function audio(){if(AC){AC.resume&&AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}master=AC.createGain();master.gain.value=soundOn?.55:0;master.connect(AC.destination);const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;nbuf=b;}
function noise(type,f0,f1,q,dur,vol){if(!AC)return;const s=AC.createBufferSource();s.buffer=nbuf;const f=AC.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,AC.currentTime);f.frequency.exponentialRampToValueAtTime(f1,AC.currentTime+dur);const g=AC.createGain();g.gain.setValueAtTime(0,AC.currentTime);g.gain.linearRampToValueAtTime(vol,AC.currentTime+.03);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);s.connect(f);f.connect(g);g.connect(master);s.start();s.stop(AC.currentTime+dur+.05);}
function tone(type,f0,f1,dur,vol){if(!AC)return;const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,AC.currentTime);o.frequency.exponentialRampToValueAtTime(f1,AC.currentTime+dur);const g=AC.createGain();g.gain.setValueAtTime(vol,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);o.connect(g);g.connect(master);o.start();o.stop(AC.currentTime+dur+.05);}
function hum(kind){ // a sound that goes on while the jutsu is held; returns a stopper
  if(!AC)return()=>{};const nodes=[],g=AC.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.5,AC.currentTime+.4);g.connect(master);let iv=0;
  const osc=(t,f)=>{const o=AC.createOscillator();o.type=t;o.frequency.value=f;o.start();nodes.push(o);return o;};
  const nz=()=>{const s=AC.createBufferSource();s.buffer=nbuf;s.loop=true;s.start();nodes.push(s);return s;};
  if(kind==='rasengan'){const n=nz(),f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=1.2;n.connect(f);const a=AC.createGain();a.gain.value=.5;f.connect(a);a.connect(g);const l=osc('sine',13),lg=AC.createGain();lg.gain.value=300;l.connect(lg);lg.connect(f.frequency);const o=osc('sawtooth',90),og=AC.createGain();og.gain.value=.05;o.connect(og);og.connect(g);}
  else if(kind==='shuriken'){const o=osc('sawtooth',1500),f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=2200;f.Q.value=5;o.connect(f);const a=AC.createGain();a.gain.value=.09;f.connect(a);a.connect(g);const l=osc('sine',9),lg=AC.createGain();lg.gain.value=300;l.connect(lg);lg.connect(o.frequency);const n=nz(),nf=AC.createBiquadFilter();nf.type='highpass';nf.frequency.value=3000;n.connect(nf);const na=AC.createGain();na.gain.value=.1;nf.connect(na);na.connect(g);}
  else if(kind==='fire'){const n=nz(),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=500;n.connect(f);const a=AC.createGain();a.gain.value=.9;f.connect(a);a.connect(g);}
  else if(kind==='chidori'){iv=setInterval(()=>{tone('sine',rnd(2600,3400),rnd(4200,5600),.07,.09);if(Math.random()<.5)noise('highpass',4000,6000,1,.05,.12);},65);const n=nz(),f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=2500;n.connect(f);const a=AC.createGain();a.gain.value=.1;f.connect(a);a.connect(g);}
  return()=>{clearInterval(iv);try{g.gain.cancelScheduledValues(AC.currentTime);g.gain.setValueAtTime(g.gain.value,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+.15);}catch(e){}setTimeout(()=>nodes.forEach(n=>{try{n.stop();}catch(e){}}),250);};}
NS.onBoom=k=>{if(!AC)return;
  if(k==='slam'){tone('sine',140,35,.45,.9);noise('lowpass',2500,200,1,.5,.9);}
  else if(k==='zap'){noise('highpass',3000,9000,1,.3,.9);tone('sawtooth',900,90,.3,.25);}
  else if(k==='throw'){noise('bandpass',900,3200,3,.7,.6);}
  else if(k==='boom'){tone('sine',110,28,1,1);noise('lowpass',3000,150,1,1.2,1);noise('highpass',2500,5000,1,.8,.5);}
  else if(k==='fireThrow'){noise('lowpass',1200,300,1,.9,.9);}
  else if(k==='fireBoom'){tone('sine',90,30,.9,.9);noise('lowpass',2000,120,1,1,1);}
  else if(k==='poof'){noise('lowpass',4000,400,1,.35,.9);}};
$('#snd').onclick=()=>{soundOn=!soundOn;$('#snd').classList.toggle('off',!soundOn);if(master)master.gain.value=soundOn?.55:0;audio();};

// ---------- camera and hand tracking ----------
const MP_VER='0.4.1675469240',CDNS=['https://cdn.jsdelivr.net/npm/@mediapipe/hands@'+MP_VER+'/','https://unpkg.com/@mediapipe/hands@'+MP_VER+'/'];
let camOn=false,model=null,busy=false,raw=[],injected=null;
const status=(t,k)=>{$('#stxt').textContent=t;$('#status').className='pill'+(k?' '+k:'');};
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.crossOrigin='anonymous';s.onload=ok;s.onerror=()=>{s.remove();no();};document.head.appendChild(s);});}
async function startCamera(){
  try{status('Asking for camera');const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:720}},audio:false});vid.srcObject=st;await vid.play();camOn=true;}
  catch(e){status('No camera · use the mouse','err');return;}
  status('Loading hand tracking');
  for(const b of CDNS){try{if(typeof Hands==='undefined')await loadScript(b+'hands.js');const h=new Hands({locateFile:f=>b+f});h.setOptions({maxNumHands:2,modelComplexity:1,minDetectionConfidence:.6,minTrackingConfidence:.5});h.onResults(r=>{raw=r.multiHandLandmarks||[];});await h.initialize();model=h;break;}catch(e){}}
  if(!model){status('Hand tracking blocked · use the mouse','err');return;}
  status('Show your hands','ok');
  (async function pump(){if(model&&vid.readyState>=2&&!busy){busy=true;try{await model.send({image:vid});}catch(e){}busy=false;}requestAnimationFrame(pump);})();}
function camRect(){const vw=vid.videoWidth||1280,vh=vid.videoHeight||720,s=Math.max(W/vw,H/vh),dw=vw*s,dh=vh*s;return{ox:(W-dw)/2,oy:(H-dh)/2,dw,dh};}

// classify one hand from 21 landmarks already in screen pixels
const d2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
NS.classify=function(p){
  const ext=(tip,pip)=>d2(p[tip],p[0])>d2(p[pip],p[0])*1.02;
  const e=[ext(8,6),ext(12,10),ext(16,14),ext(20,18)],n=e.filter(Boolean).length;
  let g='other';if(n===4)g='palm';else if(n===0)g='fist';else if(e[0]&&e[1]&&!e[2]&&!e[3])g='two';
  const cx=(p[0].x+p[5].x+p[9].x+p[13].x+p[17].x)/5,cy=(p[0].y+p[5].y+p[9].y+p[13].y+p[17].y)/5;
  return{g,c:{x:cx,y:cy},s:d2(p[0],p[9]),tip:{x:(p[8].x+p[12].x)/2,y:(p[8].y+p[12].y)/2}};};
function readHands(){
  if(injected)return injected;if(!model||!raw.length)return[];
  const m=camRect();return raw.map(lm=>NS.classify(lm.map(q=>({x:m.ox+(1-q.x)*m.dw,y:m.oy+q.y*m.dh}))));}

// ---------- the casting logic ----------
function want(hands){
  if(hands.length>=2){const a=hands[0],b=hands[1],sz=(a.s+b.s)/2,mid={x:(a.c.x+b.c.x)/2,y:(a.c.y+b.c.y)/2};
    if(a.g==='two'&&b.g==='two'&&d2(a.tip,b.tip)<sz*1.1)return{type:'clone'};
    if(a.g==='palm'&&b.g==='palm'&&d2(a.c,b.c)<sz*6)return{type:'rasengan',two:true,x:mid.x,y:mid.y,R:clamp(d2(a.c,b.c)*.27,26,H*.24),ha:a.c,hb:b.c};
    const pf=a.g==='palm'&&b.g==='fist'?[a,b]:b.g==='palm'&&a.g==='fist'?[b,a]:null;
    if(pf&&d2(pf[0].c,pf[1].c)<sz*2.4)return{type:'chidori',x:pf[0].c.x,y:pf[0].c.y,R:clamp(pf[0].s*.55,22,H*.22)};
    if(a.g==='fist'&&b.g==='fist'&&d2(a.c,b.c)<sz*5)return{type:'fire',x:mid.x,y:mid.y,R:clamp(d2(a.c,b.c)*.4,26,H*.25),ha:a.c,hb:b.c};}
  for(const h of hands)if(h.g==='two')return{type:'chidori',x:h.c.x,y:h.c.y,R:clamp(h.s*.55,22,H*.22)};
  return null;}
const SQ={q:[],last:null};
let cool=0,act=null,wantT=0,wantType=null,cloneCool=0,stopHum=null,capT=0;
const CAPN=$('#capN'),CAPH=$('#capH'),CAP=$('#cap');
function caption(k,sub){CAPN.textContent=J[k].n;CAPH.textContent=sub||J[k].h;CAP.style.opacity=1;capT=3.2;}
function begin(w,src){
  end(false);audio();act={type:w.type,x:w.x,y:w.y,R:w.R,ch:0,t:0,lost:0,src,two:!!w.two,wind:0,ha:w.ha,hb:w.hb};stopHum=hum(w.type);setBtn(w.type);caption(w.type);}
function end(release,push){
  if(!act)return;const a=act;act=null;if(stopHum){stopHum();stopHum=null;}setBtn(null);
  if(!release||(a.ch<.55&&!push))return;cool=.9;if(!NS.calm){HIT.stop=a.type==='fire'?.05:.09;HIT.slow=HIT.slowD=.55;}
  try{navigator.vibrate&&navigator.vibrate(push?[60,30,120]:[45]);}catch(e){}
  const R=a.R*(.4+.6*a.ch)*(push?1.6:1),tx=W/2+(W/2-a.x)*.1,ty=H*.42;
  if(a.type==='rasengan'&&a.wind>.6)NS.throwShuriken(a.x,a.y,R,tx,ty);
  else if(a.type==='rasengan')NS.slam(a.x,a.y,R);
  else if(a.type==='chidori')NS.zap(a.x,a.y,R);
  else if(a.type==='shuriken')NS.throwShuriken(a.x,a.y,R,tx,ty);
  else if(a.type==='fire')NS.throwFire(a.x,a.y,R,tx,ty);
  if(push){NS.flash=Math.max(NS.flash,.7);NS.flashH=a.type==='fire'?25:200;if(!NS.calm)NS.shake=Math.max(NS.shake,16);NS.onBoom&&NS.onBoom(a.type==='fire'?'fireBoom':'boom');}}
function setBtn(k){document.querySelectorAll('.tal').forEach(b=>b.classList.toggle('on',b.dataset.k===k));}
function releasing(type,hands){ // did the hands just make the closing (or opening) gesture?
  if(type==='fire')return hands.some(h=>h.g==='palm'||h.g==='two');
  return hands.some(h=>h.g==='fist');}

// shadow clones
const CL={on:false,t:0,items:[]};
function cloneJutsu(){audio();NS.onBoom('poof');caption('clone','Which one is the real you?');setBtn('clone');setTimeout(()=>setBtn(act?act.type:null),900);
  const s=Math.min(W,H*1.2);CL.items=[[.18,.6,.44],[.82,.6,.44],[.06,.78,.3],[.94,.78,.3]].map(([fx,fy,sc],i)=>({x:W*fx,y:H*fy,sc,ph:i*1.3,flip:i%2}));
  CL.on=true;CL.t=0;CL.items.forEach(it=>NS.poof(it.x,it.y,H*.2*it.sc));}
function drawFigure(x,y,h){ // a plain silhouette, used when there is no camera
  c.save();c.translate(x,y);c.fillStyle='#10131c';c.strokeStyle='rgba(111,216,255,.7)';c.lineWidth=2;c.beginPath();c.arc(0,-h*.42,h*.1,0,TAU);c.fill();c.stroke();c.beginPath();c.moveTo(-h*.2,h*.5);c.lineTo(-h*.17,-h*.26);c.quadraticCurveTo(0,-h*.34,h*.17,-h*.26);c.lineTo(h*.2,h*.5);c.closePath();c.fill();c.stroke();c.restore();}
function drawClones(dt){
  if(!CL.on)return;CL.t+=dt;if(CL.t>6){CL.on=false;CL.items.forEach(it=>NS.poof(it.x,it.y,H*.2*it.sc));NS.onBoom('poof');return;}
  for(const it of CL.items){const age=CL.t-.3;if(age<0)continue;const k=eo(age/.3),fade=CL.t>5.6?1-(CL.t-5.6)/.4:1,sc=it.sc,bob=Math.sin(CL.t*2.2+it.ph)*4;
    c.save();c.globalAlpha=fade*k;c.translate(it.x,it.y+bob);
    if(camOn&&vid.readyState>=2){const m=camRect(),w=m.dw*sc,h=m.dh*sc;c.save();c.beginPath();const r=Math.min(w,h)*.2;c.rect(-w/2,-h*.55,w,h);c.clip();c.scale(it.flip?1:-1,1);c.drawImage(vid,-w/2,-h*.55,w,h);c.restore();c.fillStyle='rgba(40,70,120,.28)';c.fillRect(-w/2,-h*.55,w,h);}
    else drawFigure(0,0,H*.5*sc*2);
    c.restore();}}

// ---------- mouse, touch and demo ----------
let sel='rasengan',demo=null,ptr={x:W/2,y:H/2,down:false};
function pick(k){sel=k;audio();if(k==='clone'){cloneJutsu();return;}
  end(false);const R={rasengan:.1,chidori:.09,shuriken:.14,fire:.11}[k]*Math.min(W,H);demo={k,x:W/2,y:H*.52,R,t:0};begin({type:k,x:demo.x,y:demo.y,R},'demo');}
document.querySelectorAll('.tal').forEach(b=>b.onclick=()=>pick(b.dataset.k));
cv.addEventListener('pointerdown',e=>{audio();if(model||injected)return;cv.setPointerCapture(e.pointerId);ptr={x:e.clientX,y:e.clientY,down:true};demo=null;if(sel==='clone'){cloneJutsu();return;}const R={rasengan:.1,chidori:.09,shuriken:.14,fire:.11}[sel]*Math.min(W,H);begin({type:sel,x:ptr.x,y:ptr.y,R},'mouse');});
cv.addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY;});
const pup=()=>{if(ptr.down){ptr.down=false;if(act&&act.src==='mouse')end(true);}};cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);
$('#goCam').onclick=()=>{audio();$('#intro').classList.add('off');startCamera();};
$('#goMouse').onclick=()=>{audio();$('#intro').classList.add('off');status('Pick a jutsu, then press and hold','ok');setBtn(null);};

// ---------- drawing ----------
const stars=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:rnd(.6,1.8),s:rnd(.5,2),p:rnd(0,6)}));
function background(t){
  if(camOn&&vid.readyState>=2){const m=camRect();c.save();c.translate(m.ox+m.dw,m.oy);c.scale(-1,1);c.drawImage(vid,0,0,m.dw,m.dh);c.restore();c.fillStyle='rgba(8,10,18,.42)';c.fillRect(0,0,W,H);}
  else{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#06070c');g.addColorStop(.65,'#10131f');g.addColorStop(1,'#241418');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.globalCompositeOperation='lighter';stars.forEach(s=>{c.globalAlpha=.3+.3*Math.sin(t*s.s+s.p);c.fillStyle='#dfe6ff';c.fillRect(s.x*W,s.y*H*.75,s.r,s.r);});c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.fillStyle='rgba(214,64,44,.9)';c.beginPath();c.arc(W*.78,H*.2,Math.min(W,H)*.09,0,TAU);c.fill();c.fillStyle='rgba(6,7,12,.35)';c.fillRect(0,H*.78,W,H*.22);}
  const v=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(6,7,12,0)');v.addColorStop(1,'rgba(6,7,12,.7)');c.fillStyle=v;c.fillRect(0,0,W,H);}
const LEAF=Array.from({length:22},()=>({x:Math.random(),y:Math.random(),v:rnd(.03,.08),w:rnd(.6,1.6),p:rnd(0,6),s:rnd(5,11)})),CLD=Array.from({length:5},(_,i)=>({x:i/5,y:rnd(.05,.4),v:rnd(.004,.012),w:rnd(.25,.5)}));
function living(t,dt){if(camOn&&vid.readyState>=2)return;c.globalCompositeOperation='source-over';
  for(const q of CLD){q.x=(q.x+q.v*dt+1.4)%1.4-.2;const x=q.x*W,y=q.y*H,w=q.w*W,g=c.createRadialGradient(x,y,0,x,y,w*.5);g.addColorStop(0,'rgba(140,150,185,.13)');g.addColorStop(1,'rgba(140,150,185,0)');c.fillStyle=g;c.save();c.translate(x,y);c.scale(1,.28);c.translate(-x,-y);c.beginPath();c.arc(x,y,w*.5,0,TAU);c.fill();c.restore();}
  for(const l of LEAF){l.x-=l.v*dt*1.3;l.y+=l.v*dt*.7+Math.sin(t*l.w+l.p)*.0008;if(l.x<-.05||l.y>1.05){l.x=1.05;l.y=Math.random()*.8;}
    c.save();c.translate(l.x*W,l.y*H);c.rotate(t*l.w+l.p);c.globalAlpha=.55;c.fillStyle='#6f8f5a';c.beginPath();c.ellipse(0,0,l.s,l.s*.38,0,0,TAU);c.fill();c.restore();}c.globalAlpha=1;}
// glow: the bright parts of the picture are blurred and added back on top, so every jutsu bleeds light like the real thing
const bA=document.createElement('canvas'),bAx=bA.getContext('2d'),bB=document.createElement('canvas'),bBx=bB.getContext('2d');
bAx.filter='blur(2px)';const FILT=bAx.filter==='blur(2px)';
function bloom(boost){const w=Math.max(8,cv.width>>2),h=Math.max(8,cv.height>>2);if(bA.width!==w){bA.width=w;bA.height=h;bB.width=w>>2;bB.height=h>>2;}
  bAx.globalCompositeOperation='copy';bAx.filter=FILT?'brightness(.62) contrast(2.6) blur(2px)':'none';bAx.drawImage(cv,0,0,w,h);
  bBx.globalCompositeOperation='copy';bBx.filter=FILT?'blur(3px)':'none';bBx.drawImage(bA,0,0,bB.width,bB.height);
  c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='lighter';c.globalAlpha=(FILT?.55:.22)*boost;c.drawImage(bA,0,0,cv.width,cv.height);c.globalAlpha=(FILT?.8:.3)*boost;c.drawImage(bB,0,0,cv.width,cv.height);c.restore();}
// feel: on release the whole screen holds for a beat, then plays in slow motion before speeding back up
const HIT={stop:0,slow:0,slowD:.5};
let readyDone=false;
let last=performance.now(),T=0,handsNow=[];
function frame(now){try{frame2(now);}catch(e){console.error(e);c.globalCompositeOperation='source-over';c.globalAlpha=1;HIT.stop=HIT.slow=0;}requestAnimationFrame(frame);}
function frame2(now){
  let dt=Math.min(.05,(now-last)/1000);last=now;const dtReal=dt;
  if(HIT.stop>0){HIT.stop-=dtReal;dt=0;}else if(HIT.slow>0){HIT.slow-=dtReal;dt*=lerp(.22,1,eo(1-HIT.slow/HIT.slowD));}
  T+=dt;
  handsNow=(model||injected)?readHands():[];
  // decide what the hands are asking for
  if(!(act&&(act.src==='mouse'||act.src==='demo'))){
    const w=cool>0?null:want(handsNow);
    if(w&&w.type==='clone'){if(cloneCool<=0&&wantType==='clone'&&wantT>.15){cloneJutsu();cloneCool=5;}}
    if(w&&w.type!=='clone'){
      if(act&&act.type===w.type){act.lost=0;const k=1-Math.exp(-dt*18);act.x=lerp(act.x,w.x,k);act.y=lerp(act.y,w.y,k);act.R=lerp(act.R,w.R,k);act.two=!!w.two;act.ha=w.ha;act.hb=w.hb;}
      else if(wantType===w.type&&wantT>.14){if(act&&releasing(act.type,handsNow)&&act.ch>.55)end(true);else begin(w,'hand');}}
    else if(act&&act.src==='hand'){act.lost+=dt;if(releasing(act.type,handsNow)&&act.ch>.55)end(true);else if(act.lost>.3)end(false);}
    wantT=(w&&w.type===wantType)?wantT+dt:0;wantType=w?w.type:null;}
  {const g=handsNow.length&&!act?handsNow[0].g:null;if(g&&g!=='other'&&g!==SQ.last){SQ.last=g;SQ.q.push([g,T]);SQ.q=SQ.q.filter(x=>T-x[1]<3.5).slice(-3);
      if(SQ.q.map(x=>x[0]).join()==='fist,palm,two'){SQ.q=[];cool=1.5;caption('shuriken','Seal combo! Ram, Tiger, Bird.');NS.vortex(W/2,H*.45,H*.2);try{navigator.vibrate&&navigator.vibrate([60,30,160]);}catch(e){}}}
    if(!handsNow.length)SQ.last=null;SQ.q=SQ.q.filter(x=>T-x[1]<3.5);}
  cloneCool-=dt;cool-=dt;
  if(act&&act.src==='hand'&&handsNow.length){const sz=handsNow.reduce((q,h)=>q+h.s,0)/handsNow.length;
    if(!act.base){act.base=sz;act.s0=sz;}else if(act.ch>.35&&sz>act.base*1.34&&act.t>.5)end(true,true);else{if(act.type==='rasengan'&&act.two&&act.ch>.8&&sz>act.s0*1.22)act.windGo=true;act.base=lerp(act.base,sz,1-Math.exp(-dt*2.2));}}
  if(act&&act.src==='mouse'){act.x=lerp(act.x,ptr.x,1-Math.exp(-dt*20));act.y=lerp(act.y,ptr.y,1-Math.exp(-dt*20));}
  if(act&&act.src==='demo'){demo.t+=dt;if(demo.t>2.1)end(true);}
  if(act){act.t+=dt;act.ch=Math.min(1,act.ch+dt/1.1);if(act.type==='rasengan'&&act.two&&((act.src!=='hand'&&act.t>2.4)||act.windGo)){if(act.wind===0)caption('shuriken','Wind chakra added. Close both fists to throw it.');act.wind=Math.min(1,act.wind+dt*1.4);}}
  if(capT>0){capT-=dt;if(capT<=0)CAP.style.opacity=0;}
  // draw
  c.setTransform(DPR,0,0,DPR,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;
  const sh=NS.shake;if(sh>0)c.translate(rnd(-sh,sh),rnd(-sh,sh));
  background(T);if(act){c.fillStyle='rgba(3,5,14,'+(.32*eo(act.ch))+')';c.fillRect(0,0,W,H);if(act.wind>.5)NS.shake=Math.max(NS.shake,2.5);}
  living(T,dt);
  if(handsNow.length){c.globalCompositeOperation='lighter';for(const h of handsNow){const col=act?(act.type==='fire'?'255,150,60':'150,215,255'):'170,200,255',r=h.s*(1.15+.12*Math.sin(T*6+h.c.x)),g=c.createRadialGradient(h.c.x,h.c.y,r*.15,h.c.x,h.c.y,r);g.addColorStop(0,'rgba('+col+','+(act?.5:.22)+')');g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.beginPath();c.arc(h.c.x,h.c.y,r,0,TAU);c.fill();
      if(act&&dt>0&&Math.random()<.5)NS.p(h.c.x+rnd(-r,r)*.5,h.c.y+rnd(-r,r)*.4,{vx:rnd(-15,15),vy:rnd(-90,-30),h:act.type==='fire'?25:200,l:80,size:rnd(2,5),life:.7});}c.globalCompositeOperation='source-over';}
  drawClones(dt);
  if(act){const e=eo(act.ch),R=act.R*(.4+.6*e);
    if(act.type==='rasengan'&&act.wind>0)NS.shuriken(c,act.x,act.y,R*(1+.45*act.wind),T,e);
    else if(act.type==='rasengan')NS.rasengan(c,act.x,act.y,R,T,e);
    else if(act.type==='chidori')NS.chidori(c,act.x,act.y,R,T,e,dt);
    else if(act.type==='shuriken')NS.shuriken(c,act.x,act.y,R,T,e);
    else if(act.type==='fire')NS.fire(c,act.x,act.y,R,T,e);}
  if(SQ.q.length&&!act){c.globalCompositeOperation='source-over';for(let i=0;i<3;i++){c.globalAlpha=i<SQ.q.length?.95:.25;c.fillStyle=i<SQ.q.length?'#d6402c':'#dfe6ff';c.beginPath();c.arc(W/2+(i-1)*26,H*.1,7,0,TAU);c.fill();}c.globalAlpha=1;}
  if(act&&act.ha&&act.hb&&(act.type==='rasengan'||act.type==='fire')){const e=eo(act.ch),f=act.type==='fire',col=f?'255,170,70':'160,225,255',R=act.R*(.4+.6*e);c.globalCompositeOperation='lighter';c.lineCap='round';
    for(const hp of[act.ha,act.hb]){const dx=act.x-hp.x,dy=act.y-hp.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
      for(let k=0;k<3;k++){c.globalAlpha=(k?.28:.7)*e;c.strokeStyle='rgba('+col+',1)';c.lineWidth=k?1.5:Math.max(2,R*.07);c.beginPath();c.moveTo(hp.x,hp.y);
        for(let i=1;i<=8;i++){const u=i/8,j=(i<8?Math.sin(T*22+i*1.7+k*2+hp.x)*(k?R*.22:R*.1)*Math.sin(u*Math.PI):0);c.lineTo(hp.x+dx*u+nx*j,hp.y+dy*u+ny*j);}c.stroke();}
      const g=c.createRadialGradient(hp.x,hp.y,0,hp.x,hp.y,R*.8);g.addColorStop(0,'rgba('+col+','+(.55*e)+')');g.addColorStop(1,'rgba('+col+',0)');c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.arc(hp.x,hp.y,R*.8,0,TAU);c.fill();}
    c.globalAlpha=1;c.globalCompositeOperation='source-over';}
  if(act){const e=eo(act.ch),R=act.R*(.4+.6*e),hue=act.type==='fire'?'255,150,60':act.type==='chidori'?'160,210,255':'170,225,255';
    if(act.ch<1){c.globalCompositeOperation='lighter';c.lineCap='round';const rr=R*(3.4-2*act.ch);c.globalAlpha=.25+.5*act.ch;c.strokeStyle='rgba('+hue+',1)';c.lineWidth=Math.max(2,R*.05);c.beginPath();c.arc(act.x,act.y,rr,-1.57,-1.57+TAU*act.ch);c.stroke();c.globalAlpha=.18;c.lineWidth=1.5;c.beginPath();c.arc(act.x,act.y,rr,0,TAU);c.stroke();
      if(dt>0&&Math.random()<.9){const a=rnd(0,TAU),d=R*rnd(2.4,3.8);NS.p(act.x+Math.cos(a)*d,act.y+Math.sin(a)*d,{vx:-Math.cos(a)*d*2.6,vy:-Math.sin(a)*d*2.6,h:act.type==='fire'?25:200,l:82,size:R*.08,life:.38});}}
    if(act.ch>=1&&!act.rdy){act.rdy=true;try{navigator.vibrate&&navigator.vibrate(18);}catch(e){}NS.flash=Math.max(NS.flash,.25);NS.flashH=act.type==='fire'?25:200;if(!NS.calm)NS.shake=Math.max(NS.shake,5);tone('sine',620,1240,.22,.05);const bx0=act.x,by0=act.y;NS.add(.5,(g,d2,t)=>{const u=eo(t/.5);g.globalCompositeOperation='lighter';g.globalAlpha=(1-u)*.8;g.strokeStyle='rgba('+hue+',1)';g.lineWidth=Math.max(2,R*.12*(1-u));g.beginPath();g.arc(bx0,by0,R*(1+u*3.2),0,TAU);g.stroke();g.globalAlpha=1;});}
    c.globalAlpha=1;}
  NS.stepFX(c,dt,W,H);NS.stepP(c,dt);
  if(FILT||act||NS.fxCount())bloom(act||NS.fxCount()?1:.5);
  c.globalCompositeOperation='source-over';c.globalAlpha=1;}
requestAnimationFrame(frame);
CAP.style.opacity=0;
// hooks used by the tests
$('#shot').onclick=()=>{cv.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='my-jutsu.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);NS.flash=Math.max(NS.flash,.5);},'image/png');};
window.__naruto={pick,setHands:h=>{injected=h;},state:()=>({act:act&&{type:act.type,ch:act.ch,src:act.src,wind:act.wind},clone:CL.on,fx:NS.fxCount()})};
})();
