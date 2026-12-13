'use strict';
let prevRender='',refreshAt=0;
let ac,bus,ambience,muted=false,last=0,time=0,stepTime=0,flash=0,storm=8,fade=0,scare=0;
let keys={},stick=null,look=null,axes=[0,0],markers=[],focus=null,destination=null,route=[],notice=0,anim;
try{muted=localStorage.getItem('volt-silent')==='1'}catch{}
function audioOn(){
 try{
  if(!ac){
   ac=new AudioContext();bus=ac.createGain();bus.connect(ac.destination);
   ambience=ac.createGain();ambience.gain.value=0;ambience.connect(bus);
   for(let f of [43.65,44.1,65.4,130.81]){
    let osc=ac.createOscillator();osc.frequency.value=f;osc.connect(ambience);osc.start()
   }
   let rain=ac.createBufferSource(),low=ac.createBiquadFilter();
   rain.buffer=hiss(3);rain.loop=true;low.frequency.value=1020;
   rain.connect(low).connect(ambience);rain.start()
  }
  ac.resume();bus.gain.value=muted?0:.68
 }catch{}
}
function hiss(t){
 let b=ac.createBuffer(1,Math.floor(ac.sampleRate*t),ac.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;return b
}
function toggleSound(){
 muted=!muted;audioOn();try{localStorage.setItem('volt-silent',+muted)}catch{}
}
function quiet(){if(ambience)ambience.gain.value=0}
function sound(from,to,len,vol,delay=0){
 if(!ac||!bus||muted)return;
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
 o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g).connect(bus);o.start(t);o.stop(t+len+.01)
}
function noise(t,v){
 if(!ac||muted)return;
 let o=ac.createBufferSource(),g=ac.createGain();o.buffer=hiss(t);g.gain.value=v;
 g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+t);
 o.connect(g).connect(bus);o.start()
}
function tell(msg,len=3){$('message').textContent=msg;notice=len}
function haunt(k){
 const messages={moon:'Someone turned a page behind me.',safe:'The key is warm.',diary:'“Don’t let it hear you.”',power:'Footsteps. One floor below the basement.',report:'A breath, right beside my ear.'};
 tell(messages[k],3.3);scare=k==='moon'||k==='diary'||k==='report'?1.56:.69;
 for(let d of [0,.28,.81])sound(112,27,.34,.16,d);
 sound(245,41,2.2,.07);noise(1,.047)
}
function resetInput(){
 keys={};look=stick=destination=null;axes=[0,0];route=[];$('stick').firstElementChild.style.transform=''
}
function enter(r){
 resetInput();state.room=r;save();hud();
 Object.assign(eye,{x:0,y:1.57,z:2.85,yaw:0,pitch:-.09});
 upload(interior(r));scare=0;fade=.48;markers=[];focus=null;
 $('inspect').hidden=true;$('message').textContent='';
 sound(92,35,.65,.13);noise(.51,.045)
}
function newCase(){
 sheet('Saved investigation','Start over?','<p>This will replace the current investigation on this device.</p>',btn('Keep my save','leave()',true)+btn('Start over','begin(false)'))
}
function begin(resume){
 cancelAnimationFrame(anim);clearTimeout(endingTimer);state=resume?load():fresh();state=state||fresh();
 audioOn();afterRead=null;active=true;modal=false;time=0;last=performance.now();
 prevRender='';refreshAt=0;$('game').hidden=false;$('game').inert=false;$('splash').hidden=$('overlay').hidden=true;
 resize();enter(state.room);anim=requestAnimationFrame(frame);
 if(!resume)sheet('Hotel Vesper · 02:17','Find Iris',
 '<p>Search the hotel for your sister. Start at the reception desk.</p><p><b>Drag</b> to look around. Use the stick to walk, or <b>tap a gold diamond</b> to approach and inspect it. The book keeps your clues and hints.</p>',
 btn('Enter reception','leave()',true)+btn(muted?'Sound off':'Sound on','toggleSound();this.textContent=muted?\'Sound off\':\'Sound on\''))
}
function clear(x,z){
 return Math.abs(x)<3.59&&Math.abs(z)<3.59&&!scene.boxes.some(([a,b,c,d])=>x>a-.23&&x<c+.23&&z>b-.23&&z<d+.23)
}
// Build a short walkable path to the tapped object, accounting for desks and beds.
function pathTo(p){
 let q=[{x:eye.x,z:eye.z}],visited=new Set();
 for(let i=0;i<q.length;i++){
  let node=q[i],{x,z}=node;
  if(Math.hypot(x-p.x,z-p.z)<1.47){
   let list=[];while(node.parent){list.unshift(node);node=node.parent}return list
  }
  for(let [a,b] of [[1,0],[-1,0],[0,-1],[0,1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   let X=x+.16*a,Z=z+.16*b,key=Math.round(X*7)+':'+Math.round(Z*7);
   if(visited.has(key)||!clear(X,Z)||!clear(X,z)||!clear(x,Z))continue;
   visited.add(key);q.push({x:X,z:Z,parent:node})
  }
 }
 return null
}
function approach(p){
 if(!p)return;
 let list=pathTo(p);
 if(!list){tell('Move closer to '+names[p.id]+'.');return}
 resetInput();route=list;destination=p;
 if(list.length)tell(names[p.id],1.6)
}
function move(dt){
 let speed=dt*(destination?3.35:2.66),moving=false;
 let dx=axes[0]+(+!!keys.d)-(+!!keys.a),dz=axes[1]+(+!!keys.w)-(+!!keys.s)+(+!!keys.arrowup)-(+!!keys.arrowdown);
 let turn=(+!!keys.arrowright)-(+!!keys.arrowleft);
 if(dx||dz||turn){destination=null;route=[]}
 if(destination){
  let tx=destination.x-eye.x,tz=destination.z-eye.z;
  let delta=Math.atan2(tx,-tz)-eye.yaw;
  eye.yaw+=Math.atan2(sin(delta),cos(delta))*Math.min(1,dt*10);
  eye.pitch+=(Math.atan2(destination.y-eye.y,Math.hypot(tx,tz))-eye.pitch)*Math.min(1,dt*9);
  while(route.length&&speed>0){
   let u=route[0].x-eye.x,v=route[0].z-eye.z,d=Math.hypot(u,v);
   let f=Math.min(1,speed/Math.max(.00001,d));eye.x+=u*f;eye.z+=v*f;speed-=d;moving=true;
   if(f===1)route.shift()
  }
  if(!route.length&&Math.abs(sin(delta/2))<.05){
   let k=destination.id;destination=null;interact(k)
  }
 }else{
  eye.yaw+=turn*dt*2.16;
  if(dx||dz){
   let len=Math.max(1,Math.hypot(dx,dz)),u=(cos(eye.yaw)*dx+sin(eye.yaw)*dz)*speed/len,v=(sin(eye.yaw)*dx-cos(eye.yaw)*dz)*speed/len;
   if(clear(eye.x+u,eye.z))eye.x+=u;
   if(clear(eye.x,eye.z+v))eye.z+=v;
   moving=true
  }
 }
 if(moving){
  stepTime+=dt;if(stepTime>.42){stepTime=0;sound(89,32,.17,.085);noise(.095,.028)}
 }
 eye.y=1.57+(moving?.024*sin(stepTime*14.96):.005*sin(time*1.55))
}
function halo(x,y,r,color){
 let g=ink.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 ink.fillStyle=g;ink.fillRect(x-r,y-r,r*2,r*2)
}
function shade(){
 const w=width,h=height;
 ink.clearRect(0,0,w,h);
 ink.globalCompositeOperation='lighter';
 for(let l of scene.lights){
  let {u,v,d}=project(...l.p);
  if(d<.32||u< -100||u>w+100)continue;
  let a=l.type==='window',b=l.type==='lamp';
  halo(u,v,Math.min(h*.77,(a?2.2:b?1.12:.46)*focal/d),(a?'#4ccfff32':b?'#ff7b305e':'#ff93306e'))
 }
 ink.globalCompositeOperation='source-over';
 // After power returns, two eyes in the portraits follow the player.
 if(state.power&&[0,1,2,5].includes(state.room)){
  let gaze={0:[2.68,2.21,-3.79],1:[0,2.3,-3.79],2:[1.58,2.23,-3.79],5:[-2.81,2.23,-3.79]}[state.room];
  let {u,v,d}=project(...gaze);
  if(d>.33&&sin(time*1.3)>.28)for(let i of [-1,1]){
   halo(u+i*.047*focal/d,v,.042*focal/d,'#ff491aba');
  }
 }
 // A figure crosses the torch beam after key discoveries.
 if(scare>.05&&scare<=1.56){
  let s=Math.max(0,1.56-scare),k=Math.min(1,Math.sin(s*2.01)*2.6);
  ink.save();ink.translate(w*(.2+.46*s),h*.42);ink.scale(h*.0013,h*.0013);
  ink.globalAlpha=Math.max(0,k*.93);ink.fillStyle='#02090c';ink.shadowColor='#020405';ink.shadowBlur=16;
  ink.beginPath();ink.ellipse(0,-105,25,39,-.22,0,Math.PI*2);ink.fill();
  ink.beginPath();ink.moveTo(-13,-77);ink.lineTo(-55,-51);ink.lineTo(-72,140);ink.lineTo(-44,79);ink.lineTo(-47,228);ink.lineTo(48,228);ink.lineTo(42,75);ink.lineTo(67,135);ink.lineTo(56,-49);ink.lineTo(12,-79);ink.fill();
  ink.restore()
 }
 let g=ink.createRadialGradient(w/2,h/2,Math.min(w,h)*.17,w/2,h/2,Math.hypot(w,h)*.555);
 g.addColorStop(0,'#00081300');g.addColorStop(.7,'#00050e42');g.addColorStop(1,'#010409e8');
 ink.fillStyle=g;ink.fillRect(0,0,w,h);
 let top=ink.createLinearGradient(0,0,0,135);top.addColorStop(0,'#03090df0');top.addColorStop(1,'#03090d00');ink.fillStyle=top;ink.fillRect(0,0,w,135);
 for(let i=0;i<42;i++){
  let x=(i*157+time*5+40*sin(time*.24+i)-eye.yaw*90)%w;
  ink.fillStyle='rgba(255,235,185,'+(.16+.14*cos(i+time))+')';ink.fillRect((x+w)%w,(i*51+time*(2+i%5))%h,1.55,1.55)
 }
 if(fade>0){ink.fillStyle='rgba(0,2,6,'+fade*2+')';ink.fillRect(0,0,w,h)}
}
function targets(){
 let nearest=Infinity;markers=[];focus=null;
 for(let p of scene.spots){
  let {u,v,d}=project(p.x,p.y,p.z);
  if(d<.13||u<9||u>width-9||v<42||v>height-18)continue;
  let delta=Math.hypot(u-width/2,v-height/2),door=p.id in doors[state.room];
  let read=has(p.id)||p.id==='panel'&&state.power;
  let marker={u,v,d,p,delta,read,door};markers.push(marker);
  if(delta<nearest&&delta<Math.min(128,.28*width)){focus=marker;nearest=delta}
 }
 for(let a of markers){
  let {u,v,p,delta,read,door}=a,r=read?6:9+sin(time*2.5);
  let col=read?'#abc0bf':door?'#a7edf1':'#ffdb93';
  ink.save();ink.translate(u,v);
  ink.rotate(Math.PI/4);ink.fillStyle='#030c11d9';ink.strokeStyle=col;ink.lineWidth=1.5;
  ink.fillRect(-r,-r,2*r,2*r);ink.strokeRect(-r,-r,2*r,2*r);ink.fillStyle=col;ink.fillRect(-2.2,-2.2,4.4,4.4);ink.restore();
  if((door||focus===a)&&!destination){
   ink.font='13px Space, sans-serif';let t=names[p.id],m=ink.measureText(t).width+18;
   let x=clip(u,m/2+5,width-m/2-5);
   ink.fillStyle='#031015d9';ink.fillRect(x-m/2,v-47,m,23);
   ink.fillStyle=col;ink.textAlign='center';ink.fillText(t,x,v-31)
  }
 }
 let b=$('inspect');b.hidden=!focus||!!destination;
 if(!b.hidden){let title=(focus.door?'Enter · ':'Inspect · ')+names[focus.p.id];if(b.textContent!==title)b.textContent=title}
 ink.fillStyle='#fffb';ink.beginPath();ink.arc(width/2,height/2,2,0,Math.PI*2);ink.fill()
}
function frame(now){
 anim=requestAnimationFrame(frame);
 let elapsed=Math.max(0,(now-last)/1000),dt=Math.min(.32,elapsed);last=now;
 if(!active||modal)return;
 time+=dt;
 // Follow the pre-checked path in real time even on slow devices.
 move(destination?Math.min(elapsed,.62):Math.min(dt,.09));
 if(modal)return;
 fade=Math.max(0,fade-dt);scare=Math.max(0,scare-dt);
 if(ambience)ambience.gain.value=.029+.008*sin(time*.67);
 if(notice>0){notice-=dt;if(notice<=0)$('message').textContent=''}
 storm-=dt;if(storm<=0){flash=.81;storm=13+Math.random()*16;sound(55,21,2.9,.16,.43)}
 flash=Math.max(0,flash-dt*2);
 let fire=(.82+sin(time*10.8)*.042+sin(time*25)*.025)*(scare>.2?.25:1);
 const frameKey=[state.room,eye.x,eye.z,eye.yaw,eye.pitch,width,height,state.power].join('/');
 if(gl||frameKey!==prevRender||time>=refreshAt||flash>0||scare>0||fade>0){
  render(fire,flash);prevRender=frameKey;refreshAt=time+.17
 }
 shade();targets()
}
function joystick(e){
 let r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 let f=Math.max(29,Math.hypot(x,y));axes=[x/f,-y/f];
 $('stick').firstElementChild.style.transform='translate('+axes[0]*29+'px,'+(-axes[1]*29)+'px)'
}
fx.onpointerdown=e=>{
 if(modal)return;
 fx.setPointerCapture(e.pointerId);destination=null;
 if(e.clientX<138&&e.clientY>height-150){stick=e.pointerId;joystick(e)}
 else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY,length:0}
};
fx.onpointermove=e=>{
 if(e.pointerId===stick)joystick(e);
 if(look?.id!==e.pointerId)return;
 let x=e.clientX-look.x,y=e.clientY-look.y;
 look.length+=Math.hypot(x,y);look.x=e.clientX;look.y=e.clientY;
 eye.yaw+=x*2.8/Math.min(610,width);eye.pitch=clip(eye.pitch-y*2/Math.min(height,680),-.96,.9)
};
function release(e){
 if(e.pointerId===stick){stick=null;axes=[0,0];$('stick').firstElementChild.style.transform=''}
 if(look?.id===e.pointerId){
  if(look.length<12&&e.type==='pointerup'){
   let hits=markers.map(a=>[Math.hypot(a.u-e.clientX,a.v-e.clientY),a]).sort((a,b)=>a[0]-b[0]);
   if(hits.length&&hits[0][0]<61)approach(hits[0][1].p);
   else if(focus&&Math.hypot(e.clientX-width/2,e.clientY-height/2)<58)approach(focus.p)
  }
  look=null
 }
}
fx.onpointerup=fx.onpointercancel=fx.onlostpointercapture=release;
$('turn').onclick=()=>{resetInput();eye.yaw+=Math.PI;eye.pitch=-.08};
$('inspect').onclick=()=>approach(focus?.p);
$('notes').onclick=journal;$('pause').onclick=pauseGame;
window.onkeydown=e=>{
 let k=e.key.toLowerCase();if(!active&&!modal)return;
 if(modal){if(k==='escape'&&$('page').querySelector('.close'))leave();return}
 if(k==='escape'||k==='p')pauseGame();
 else if(k==='e'||k===' '){e.preventDefault();if(focus)approach(focus.p)}
 else if(k==='j')journal();
 else keys[k]=true
};
window.onkeyup=e=>keys[e.key.toLowerCase()]=false;
document.onvisibilitychange=()=>{
 if(document.hidden){if(active&&!modal)pauseGame();ac?.suspend()}else ac?.resume()
};
window.onblur=()=>{if(active&&!modal)pauseGame()};
atlas.decode().then(()=>{
 setupRenderer();let prior=load();
 $('begin').innerHTML=prior&&!prior.completed?btn('Continue · '+rooms[prior.room],'begin(true)',true)+btn('New game','newCase()'):btn('Start investigation','begin(false)',true)
}).catch(()=>{$('begin').innerHTML=btn('Reload hotel','location.reload()',true)});
