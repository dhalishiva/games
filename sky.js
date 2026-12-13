'use strict';
const skyArt=new Image();
skyArt.src='art/sky.webp';

// Each island is [gap, width, elevation, feature]. Heights are relative to
// the first island, so rotating the phone never changes the jump geometry.
const skyCourses=[
 ['Breezy Bluffs','#b4ee50','#23874a','#013e6000',[
  [0,390,0,'lamp'],[62,240,12,'blob'],[58,130,54],[74,295,8,'flag'],
  [55,178,28,'blob'],[63,148,67],[77,212,10,'lamp'],[64,220,22,'blob'],[68,254,0,'gate']]],
 ['Honey Heights','#ffdb54','#b9531f','#ff942a26',[
  [0,305,0,'lamp'],[70,140,38],[74,190,17,'blob'],[72,190,21,'pad'],
  [127,237,98,'flag'],[74,163,48],[56,165,0,'blob'],[76,200,33,'pad'],
  [153,178,63],[77,240,8,'blob'],[80,232,32,'gate']]],
 ['Drifting Gardens','#7df6c8','#117f7b','#057e9c36',[
  [0,300,0,'lamp'],[66,150,22,'lift'],[71,180,32,'blob'],[76,135,38,'lift'],
  [58,125,67],[84,216,20,'flag'],[88,170,34,'blob'],[70,139,55,'lift'],
  [74,120,30,'lift'],[60,220,8,'lamp'],[75,180,30,'wing'],[86,242,0,'gate']]],
 ['Blossom Pass','#ffbddb','#a23869','#af337d33',[
  [0,325,0,'lamp'],[69,210,19,'wing'],[73,104,36],[77,128,62,'lift'],
  [65,220,0,'pad'],[144,160,76,'blob'],[59,222,30,'flag'],[75,156,15,'wing'],
  [68,172,4,'pad'],[150,170,58,'lift'],[62,160,28,'blob'],[73,118,52],
  [99,204,17,'wing'],[74,220,6,'gate']]],
 ['Starfall Summit','#9aa1ff','#594094','#24145280',[
  [0,320,0,'lamp'],[80,170,18,'blob'],[75,126,51,'lift'],[64,200,12,'wing'],
  [82,102,40],[74,195,4,'pad'],[160,165,74],[86,220,16,'flag'],
  [77,186,24,'lamp'],[84,176,0,'wing'],[80,118,26,'lift'],[68,177,40,'blob'],
  [73,180,6,'pad'],[158,211,62,'wing'],[74,116,34,'lift'],[82,120,50],[98,261,15,'gate']]]
];
makers[5]=level=>{
 const [name,grass,moss,tint,layout]=skyCourses[level];
 const islands=[],coins=[],touches=new Map();
 let edge=0;
 layout.forEach(([gap,w,h,type],i)=>{
  let a={i,x:edge+gap,w,y:-h,base:-h,type},mid=a.x+w/2;
  a.mid=mid;
  if(type==='blob'||type==='wing')a.enemy={x:mid,y:-h-14};
  if(i){
   for(let j=1;j<=3;j++){
    let t=j/4,prev=islands[i-1];
    coins.push({x:edge-34+(gap+68)*t,y:prev.base+(a.base-prev.base)*t-29-Math.sin(Math.PI*t)*(prev.type==='pad'?126:65)})
   }
  }
  if(type==='lamp'){
   a.lamp=mid+10;
   coins.push({x:a.lamp-36,y:a.y-30},{x:a.lamp+36,y:a.y-30})
  }
  if(type==='pad')a.pad=a.x+w-43;
  if(type==='lift')coins.push({x:mid,y:a.y-66});
  islands.push(a);edge=a.x+w
 });
 const end=islands.at(-1).mid;
 let x=68,y=0,vx=0,vy=0,face=1,floor=islands[0],respawn=floor,cam=0,shield=false,
     lives=3,score=0,collected=0,grace=.1,queued=0,spring=false,immune=0,respawnTime=0,done=false,run=0;
 const baseline=()=>Math.round(H*.695);
 const sx=u=>u-cam,sy=v=>v+baseline();
 function input(){
  let dir=Number(!!(keys.ArrowRight||keys.d))-Number(!!(keys.ArrowLeft||keys.a));
  let jump=!!(keys[' ']||keys.ArrowUp||keys.w);
  for(let t of touches.values()){if(t==='jump')jump=true;else dir+=t}
  return [Math.sign(dir),jump]
 }
 function touch(pid,action,p){
  if(action==='up'){touches.delete(pid);return}
  if(action==='move'&&(!touches.has(pid)||touches.get(pid)==='jump'))return;
  if(action==='down'&&p.x>W*.5){touches.set(pid,'jump');queued=.15}
  else touches.set(pid,p.x<97?-1:1)
 }
 function award(u,v,pts,col=gold){
  score+=pts;burst(sx(u),sy(v),col,14,110);callout('+'+pts,sx(u),sy(v)-18,col,17)
 }
 function lose(){
  hit();lives--;shield=false;
  if(!lives){done=true;finish(false,'Out of hearts',name+' · '+collected+' sun coins. Hold jump to reach the far islands.');return}
  respawnTime=.5;queued=0;burst(sx(x),sy(y-20),pink,24)
 }
 function hop(speed){
  vy=-speed;floor=null;grace=queued=0;spring=speed>540;
  tone(spring?230:330,spring?1120:820,.22,'triangle',.085);
  burst(sx(x),sy(y),'#ffffdf',7,67)
 }
 function physics(dt,dir,holding){
  if(done)return;
  if(respawnTime>0){
   respawnTime-=dt;
   if(respawnTime<=0){
    x=respawn.i?respawn.mid:68;y=respawn.y;floor=respawn;vx=vy=0;immune=1.5;
    cam=clamp(x-W*.31,0,Math.max(0,edge-W));face=1
   }
   return
  }
  immune-=dt;queued-=dt;
  if(floor){grace=.105;y=floor.y}else grace-=dt;
  if(queued>0&&grace>0)hop(538);
  if(dir)face=dir;
  let change=dt*(floor?1620:1060);
  vx+=clamp(dir*213-vx,-change,change);
  x=clamp(x+vx*dt,16,edge-10);
  cam=clamp(cam+((x-W*.33)-cam)*(1-Math.exp(-8*dt)),0,Math.max(0,edge-W));
  run+=Math.abs(vx)*dt*.08;
  let prev=y;
  if(!spring&&!holding&&vy< -343)vy=-343;
  vy=Math.min(770,vy+1170*dt);y+=vy*dt;
  let old=floor;floor=null;
  for(let a of islands){
   if(x<a.x-26||x>a.x+a.w+26)continue;
   if(vy>=0&&prev<=a.y+1.2&&y>=a.y&&x>a.x-8&&x<a.x+a.w+8){
    floor=a;y=a.y;vy=0;spring=false;
    if(!old)burst(sx(x),sy(y),'#ffe4bf',5,50);
    if(a.pad&&Math.abs(x-a.pad)<23)hop(710);
    if(a.type==='flag'&&respawn!==a&&x>=a.x+12){
     respawn=a;chime(1.25);callout('CHECKPOINT',sx(x)+22,sy(y)-90,'white',16)
    }
    if(a.type==='gate'&&x>=end-12){
     score+=500*lives;done=true;
     finish(true,level===4?'Sky kingdom saved':'Portal reached',name+' · '+collected+' of '+coins.length+' sun coins · '+lives+(lives===1?' heart':' hearts'),level<4);
     return
    }
   }
   if(a.lamp&&!a.open&&Math.abs(x-a.lamp)<29&&vy<0&&prev-39>=a.y-119&&y-39<=a.y-96){
    a.open=true;shield=true;award(a.lamp,a.y-102,250,ice);chime(1.35);
    callout('SHIELD',sx(a.lamp),sy(a.y)-158,ice,16)
   }
   let b=a.enemy;
   if(b&&!b.gone&&Math.abs(x-b.x)<25&&y>b.y-14&&y-37<b.y+12){
    if(vy>0&&prev<=b.y+3){
     b.gone=true;award(b.x,b.y,150);hop(holding?553:389);spring=true
    }else if(immune<=0){
     if(shield){shield=false;b.gone=true;immune=1;award(b.x,b.y,100,ice);tone(590,100,.3)}
     else{lose();return}
    }
   }
  }
  for(let p of coins)if(!p.got&&Math.abs(p.x-x)<21&&Math.abs(p.y-y+22)<30){
   p.got=true;collected++;score+=50;chime(.94+.08*(collected%6));burst(sx(p.x),sy(p.y),gold,7,82)
  }
  if(y>Math.min(150,H-baseline()-15))lose()
 }
 function update(dt){
  for(let a of islands){
   if(a.type==='lift')a.y=a.base+23*Math.sin(clock*2+a.i);
   if(a.enemy){
    a.enemy.x=a.mid+(a.w*.5-52)*Math.sin(clock*(1.28+level*.11)+a.i);
    a.enemy.y=a.y-14-(a.type==='wing'?22+18*Math.sin(clock*3):0)
   }
  }
  let [dir,holding]=input(),steps=Math.ceil(dt*120);
  for(let i=0;i<steps;i++)physics(dt/steps,dir,holding)
 }
 function oval(u,v,rx,ry,col,angle=0){
  c.beginPath();c.ellipse(u,v,rx,ry,angle,0,TAU);c.fillStyle=col;c.fill()
 }
 function fox(){
  c.save();c.translate(sx(x),sy(y));c.scale(face,1);
  let t=floor?Math.sin(run):.8,bob=floor?Math.abs(Math.cos(run))*2:0;
  let fur=gradient(-12,-36,7,-12,'#ffce45','#ff7b19','#c53811'),paw='#452031',cream='#fff6d9';
  if(floor)oval(0,1,19,4,'#20214060');
  if(shield){glow(0,-23,38,'#53fff796');ring(0,-23,32,'#ebffff',2);ring(0,-23,34,'#00bbc8',1.5)}
  c.translate(0,-bob);
  c.save();c.translate(-8,-14);c.rotate(.18*Math.sin(clock*7)+(floor?.04:-.36));
  c.beginPath();c.moveTo(3,1);c.bezierCurveTo(-6,-19,-15,-9,-31,-19);c.bezierCurveTo(-23,5,-10,9,3,1);
  c.fillStyle=fur;c.fill();c.clip();poly(cream,-34,-24,-17,-14,-21,-12,-15,-5,-20,-8,-15,0,-30,2);c.restore();
  for(let side of [-1,1]){
   let dx=side*t*10;
   line(paw,6,side*4,-12,dx,-3);oval(dx+2,-3,6,3.6,paw)
  }
  oval(0,-16,12,12,fur);oval(5,-16,7,9,cream);
  let f=Math.sin(clock*11)*3;
  poly('#006483',0,-24,-17,-30,-37,-24+f,-26,-23+f,-32,-19+f,-15,-23,0,-20);
  line('#3cfff9',2,-2,-25,-16,-29,-33,-24+f);
  oval(0,-24,14,4,'#00babc');
  for(let side of [-1,1]){
   let u=side*10;
   poly(paw,u*1.66,-54,u-8,-34,u+8,-34);
   poly('#ff9237',u*1.52,-51,u-7,-34,u+7,-34);
   poly('#8e3c32',u*1.38,-47,u-3,-38,u+3,-38)
  }
  oval(2,-36,16,13,gradient(0,-48,0,-23,'#ffb82e','#ff6111','#d33c07'));
  poly(cream,-15,-35,-8,-32,2,-31,18,-36,15,-27,4,-24,-8,-27);
  oval(11,-30,10,5.5,cream);oval(19,-33,3.1,2.4,paw);
  for(let u of [1,13]){
   oval(u,-37,3.5,5.2,paw);orb(u+1,-39,1.45,'white');orb(u,-34,1,'#00c8d7')
  }
  line(paw,1.1,9,-30,12,-28,15,-29);
  oval(-8-t*4,-16,4.5,7,paw,t*.86);c.restore()
 }
 function sparkle(u,v,r,col){
  poly(col,u,v-r,u+r*.32,v-r*.3,u+r,v,u+r*.32,v+r*.3,u,v+r,u-r*.32,v+r*.3,u-r,v,u-r*.32,v-r*.3)
 }
 function island(a){
  let u=sx(a.x),v=sy(a.y),w=a.w;
  if(u>W+32||u+w< -32)return;
  c.save();c.translate(u,v);
  let depth=a.type==='lift'?44:Math.min(146,w*.47);
  // Faceted rock, trailing roots and a soft lip of turf.
  let n=Math.ceil(w/28),d=w/n;
  for(let i=0;i<n;i++){
   let l=i*d,r=l+d,h=depth*(.42+.5*Math.sin(i*Math.PI/n)+.15*Math.sin(i*3.82));
   let k=(w*.5-l)*.29+l;
   poly('#39265c',l,4,r,4,k+d,h*.72,k,h);
   poly(i%2?'#60386a':'#774260',l,4,l+d*.65,4,k+2,h*.89);
   poly('#402554',r,5,l+d*.6,4,k+2,h*.89,k+d,h*.72);
  }
  box(0,0,w,27,gradient(0,0,0,27,'#d48a46','#864141','#593056'),7);
  for(let i=8;i<w-6;i+=13){
   let h=8+Math.sin(i)*7;
   oval(i,10,10,h,moss);
   if(i%4===0){
    line('#1e6c47',2,i,9,i-3,27+h,i+2,46+h);
    for(let j=0;j<4;j++)oval(i+Math.sin(j*3.5+2)*4,21+j*9,5,3,j%2?grass:moss,j%2?1:-1)
   }
  }
  box(-3,-2,w+6,16,moss,8);box(-3,-3,w+6,12,gradient(0,-3,0,9,'#fffbb2',grass,moss),6);
  for(let i=10;i<w-10;i+=17){
   let h=4+Math.sin(i*7)*3;
   poly(grass,i-4,0,i-7,-h,i,-3,i+3,-h-2,i+4,2);
   if((i+5*a.i)%7===0){
    line(moss,2,i,0,i,-11);for(let j=0;j<5;j++)orb(i+4*Math.cos(j*1.256),-11+4*Math.sin(j*1.256),2.7,'#fffceb');
    orb(i,-11,2.6,'#ff9812')
   }
  }
  let m=w*.5;
  if(a.type==='flag'){
   line('#784027',5,m,0,m,-75);
   poly(respawn===a?'#18ebc7':'#ff5356',m,-74,m+41,-62+3*Math.sin(clock*6),m,-47);
   orb(m,-77,5,gold);sparkle(m+13,-60,7,'white')
  }
  if(a.type==='gate'){
   for(let j=0;j<3;j++)oval(m,-41,40-j*5,54-j*5,['#432548','#ffca50','#0796b6'][j]);
   oval(m,-41,26,39,gradient(m,-82,m,0,'#5238b3','#55ffd8'));
   glow(m,-40,43,'#98ffef');sparkle(m,-42,15,'white');
   for(let j=0;j<10;j++){let t=clock*1.4+j*.628;orb(m+35*Math.sin(t),-41+48*Math.cos(t),3,'#fffcd8')}
   box(m-46,-5,92,10,'#ffe18c',5)
  }
  if(a.pad){
   let p=a.pad-a.x;
   line('#45244b',4,p-13,-2,p+11,-8,p-13,-13,p+11,-17);
   box(p-21,-22,42,10,'#ff4364',5);box(p-18,-22,36,3,'#ffe658',2);
   for(let i=0;i<2;i++){let q=-30-i*11+Math.sin(clock*7)*3;line('#ff375d',4,p-9,q,p,q-6,p+9,q)}
  }
  if(a.lamp){
   let p=a.lamp-a.x,q=-112;
   if(!a.open)glow(p,q,38,'#fff34eaf');
   box(p-17,q-17,34,34,a.open?'#63486a':'#a75213',8);
   box(p-15,q-16,30,29,a.open?'#9e84ae':gradient(0,q-16,0,q+12,'#fff580','#ff9c00'),6);
   if(!a.open){orb(p,q-1,9,'#f68400');sparkle(p,q-1,9,'white')}
  }
  c.restore();
  let b=a.enemy;
  if(b&&!b.gone){
   let u=sx(b.x),v=sy(b.y),j=Math.sin(clock*10);
   oval(u,sy(a.y),16,3,'#27183355');
   if(a.type==='wing')for(let k of [-1,1])oval(u+18*k,v-5,12,6,'#fffde8',k*j);
   oval(u,v,17,15+j*1.5,gradient(u,v-16,u,v+14,'#ff9ef5','#a03cdf','#482162'));
   oval(u,v+2,14,8,'#2c184d');for(let k of [-1,1])oval(u+5*k,v+2,2.5,4,'#fff682',k*.32);
   oval(u-4,v-9,5,2,'#ffceff',-.2)
  }
 }
 function controls(){
  let [dir,jumping]=input(),v=H-66;
  box(0,H-142,W,142,gradient(0,H-142,0,H,'#08234900','#111f49a8'));
  for(let k of [-1,1,0]){
   let u=k===0?W-66:k<0?55:139,r=k?34:41,held=k?dir===k:jumping;
   orb(u,v+5,r,'#10213aaa');orb(u,v,r,held?'#fff':k?'#13254dcc':lime);
   ring(u,v,r,'#ffffffa8',2);
   if(k)line(held?'#183261':'white',5,u-k*6,v-12,u+k*7,v,u-k*6,v+12);
   else{line('#152438',5,u-13,v+1,u,v-12,u+13,v+1);line('#152438',5,u,v-10,u,v+15)}
  }
 }
 function draw(){
  let bgW=Math.max(H*1.5,W*1.08);
  c.drawImage(skyArt,0,415,1254,839,-(bgW-W)*cam/edge,0,bgW,H);
  box(0,0,W,H,tint);
  if(level===4){
   box(0,0,W,H,gradient(0,0,0,H,'#261758b8','#d7579a20','#0d175968'));
   for(let i=0;i<38;i++)sparkle((i*73+clock*4)%W,(i*107)%(H*.52),2+Math.sin(clock*3+i),'#fffacc')
  }
  for(let i=0;i<43;i++){
   let u=((i*139-cam*.4-clock*16)%W+W)%W,v=(i*173+Math.sin(clock+i)*12)%H;
   oval(u,v,1.6+Math.sin(clock*3+i),2,'#ffffbacc',i)
  }
  for(let a of islands)island(a);
  for(let p of coins){
   let u=sx(p.x),v=sy(p.y)+Math.sin(clock*5+p.x*.06)*3;
   if(p.got||u< -16||u>W+16)continue;
   let r=3+6*Math.abs(Math.cos(clock*3+p.x*.009));
   oval(u,v+1,r+2,12,'#bc5a00');oval(u,v,r+1,11,'#fff888');
   oval(u,v,r-1,9,'#ffc118');oval(u-1,v-2,r*.36,6,'#fff6a5',.2)
  }
  if(respawnTime<=0&&(immune<=0||Math.cos(clock*26)>-.3))fox();
  box(0,0,W,103,gradient(0,0,0,103,'#081834e3','#0a1b3f00'));
  label('LEVEL '+(level+1)+' / 5',18,20,12,gold,'left');
  label(name,18,42,17,'white','left');
  for(let i=0;i<3;i++){
   let u=W-82-i*20,col=i<lives?'#ff7180':'#18335996';
   orb(u-3.8,27,4.9,col);orb(u+3.8,27,4.9,col);
   poly(col,u-8.5,28,u,38,u+8.5,28);
  }
  sparkle(W-184,30,9,gold);label(collected,W-172,30,17,'#fff2a6','left');
  box(18,62,W-36,4,'#15153666',2);box(18,62,(W-36)*clamp(x/end,0,1),4,gold,2);
  if(level===0&&!islands[0].open&&x<210&&clock<10)badge('HIT THE LANTERN FROM BELOW',W*.5,Math.max(99,baseline()-215),'white',256);
  if(respawnTime>0)box(0,0,W,H,'rgba(7,16,51,'+Math.sin(respawnTime*TAU)*.55+')');
  controls()
 }
 return {get score(){return score},update,draw,touch,
  key(k){if(['ArrowUp',' ','w'].includes(k))queued=.15},
  cancel(){touches.clear();queued=0}
 }
};
