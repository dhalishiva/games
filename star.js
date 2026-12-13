'use strict';
makers[1]=()=>{
 const ship={x:200,y:H*.79},target={...ship},stars=Array.from({length:105},()=>[rand(0,400),rand(0,H),rand(.4,2)]);
 let hp=5,score=0,inv=0,wave=1,count=0,fire=0,spawn=1,level=1,anchor,enemies=[],rays=[],hazards=[],drops=[],kills=0,boss;
 const duration=[0,9,12,15,18,1];
 function fighter(x,y,s,kind,bank=0){
 c.save();c.translate(x,y);c.rotate(bank);c.scale(s,kind?-s:s);
 let light=[ice,pink,'#ffb534','#fb77ff','#ff2258'][kind],metal=kind?'#665b94':'#dee7ff';
 for(let side of [-1,1]){
 c.save();c.scale(side,1);
 let h=rand(21,31);glow(7,14,14,light+'c0');
 poly(light,4,11,10,11,7,h);poly('white',5,11,9,11,7,h-5);
 poly('#111631',1,-11,23,10,24,18,5,11);
 poly(metal,5,-7,21,9,8,7);poly('#555782',7,5,21,9,22,15);
 poly(light,11,1,20,7,18,8);
 box(18,-1,2,12,metal);box(18,-3,2,4,light);
 poly('#282344',0,-25,5,-12,10,13,0,11);
 poly(metal,0,-24,5,-9,6,9,0,5);
 poly('#404678',5,-9,10,11,7,9);
 box(4,10,6,3,light);c.restore()
 }
 poly('#0a122c',0,-16,3,-5,2,3,-2,3,-3,-5);poly(light,0,-14,1.5,-6,0,-1,-1.5,-6);
 if(kind===4){orb(0,4,5,'#27122c');orb(0,4,3,'#fff');glow(0,4,10,pink)}
 c.restore()
 }
 function damage(){
 if(inv>0)return;hp--;inv=1.45;hit();burst(ship.x,ship.y,pink,30);
 if(!hp)finish(false,'Ship lost',kills+' enemies down · Wave '+wave+' of 5')
 }
 function shoot(e,a,v){hazards.push({x:e.x,y:e.y+12,vx:v*Math.cos(a),vy:v*Math.sin(a)})}
 function create(){
 let kind=wave===5?4:wave>=3&&count%5===4?3:wave>=2&&count%3===1?2:1;
 let x=kind===4?200:rand(52,348),life=[0,2,3,6,145][kind];
 let e={x,base:x,y:-35,life,kind,r:[0,16,19,24,54][kind],t:0,cool:rand(1.45,2.4)};
 if(kind===4)boss=e;enemies.push(e);count++
 }
 function move(p){
 if(!anchor)return;
 target.x=clamp(anchor.x+(p.x-anchor.p.x)*1.22,20,380);target.y=clamp(anchor.y+(p.y-anchor.p.y)*1.22,90,H-33)
 }
 return {
 get score(){return score},
 down(p){anchor={p,...ship}},move,up(){anchor=null},cancel(){anchor=null},
 update(dt){
 target.x=clamp(target.x+dt*310*((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)),20,380);
 target.y=clamp(target.y+dt*310*((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0)),90,H-33);
 ship.x+=(target.x-ship.x)*(1-Math.exp(-23*dt));ship.y+=(target.y-ship.y)*(1-Math.exp(-23*dt));
 inv-=dt;spawn-=dt;fire-=dt;
 if(spawn<=0&&count<duration[wave]){create();spawn=1.18-wave*.119}
 if(count===duration[wave]&&!enemies.length&&wave<5){
 wave++;count=0;spawn=1.85;hp=Math.min(5,hp+1);chime(1.3);
 callout(wave===5?'CRUISER INBOUND':'WAVE 0'+wave,200,H*.44,ice,26)
 }
 if(fire<=0){
 fire=.155;tone(675,240,.092,'triangle',.025);
 for(let i=0;i<level;i++){
 let n=i-(level-1)/2;
 rays.push({x:ship.x+n*8,y:ship.y-18,vx:n*42})
 }}
 for(let e of enemies){
 let b=e.kind===4;e.t+=dt;e.cool-=dt;
 e.x=e.base+Math.sin(e.t*(b?1.45:2.3))*(b?126:36);
 e.y=b?Math.min(e.y+dt*85,155+24*Math.sin(e.t*2)):e.y+dt*(80+wave*15-e.kind*9);
 if(e.cool<=0&&e.y<ship.y-36&&e.y>56){
 let a=Math.atan2(ship.y-e.y,ship.x-e.x);
 if(b){for(let j=-3;j<=3;j++)shoot(e,Math.PI/2+j*.32+Math.sin(e.t*3)*.24,144);e.cool=.82}
 else{shoot(e,a,145+wave*10);if(e.kind===3){shoot(e,a-.3,155);shoot(e,a+.3,155)}e.cool=2.4}
 }
 if(dist(ship,e)<e.r+9){damage();if(!b)e.life=0}
 }
 for(let r of rays){
 r.y-=650*dt;r.x+=r.vx*dt;
 for(let e of enemies)if(e.life>0&&dist(r,e)<e.r+7){
 r.y=-80;e.life--;burst(e.x,e.y+7,ice,2,65);
 if(!e.life){
 kills++;score+=e.kind*125;burst(e.x,e.y,'#ff984c',28,200);burst(e.x,e.y,gold);tone(145,30,.19,'sawtooth',.045);
 if(kills%4===0)drops.push({x:e.x,y:e.y,heal:kills%12===0});
 if(e===boss){score+=2000+hp*400;finish(true,'Sector clear',kills+' enemies down · '+hp+' hull remaining')}
 }break
 }}
 for(let r of hazards){r.x+=r.vx*dt;r.y+=r.vy*dt;if(dist(ship,r)<13){r.y=H+50;damage()}}
 for(let p of drops){
 p.y+=dt*107;
 if(dist(ship,p)<39){p.y=H+50;chime();score+=200;
 if(p.heal)hp=Math.min(5,hp+1);else level=Math.min(4,level+1);
 callout(p.heal?'REPAIR':level===4?'MAX POWER':'POWER UP',clamp(ship.x,72,328),ship.y-45,ice,16)}
 }
 drops=drops.filter(p=>p.y<H+15);rays=rays.filter(p=>p.y>0);hazards=hazards.filter(p=>p.y<H+20&&p.x>-15&&p.x<415);
 enemies=enemies.filter(e=>e.life>0&&e.y<H+30)
 },
 draw(){
 backdrop(1,.14);
 for(let [x,y,v] of stars){
 let Y=(y+clock*v*72)%H;line('#b6f4ff99',v*.6,x,Y,x,Y+v*4)
 }
 for(let r of rays){line('#16caff',5,r.x,r.y,r.x,r.y+17);line('white',2,r.x,r.y,r.x,r.y+14)}
 for(let e of enemies)fighter(e.x,e.y,e.r/22,e.kind);
 for(let r of hazards){glow(r.x,r.y,15,'#ff2456');orb(r.x,r.y,5,pink);orb(r.x,r.y,3,'#fffada')}
 for(let p of drops){glow(p.x,p.y,27,ice);orb(p.x,p.y,12,'#071536');ring(p.x,p.y,13,ice,2);label(p.heal?'+':'↑',p.x,p.y,20)}
 if(inv>0)ring(ship.x,ship.y,29+3*Math.cos(clock*17),ice,2);
 fighter(ship.x,ship.y,1.04,0,clamp((target.x-ship.x)*.004,-.25,.25));
 panel('SCORE',scoreText(score),'WAVE',wave+' / 5',boss?boss.life/145:null,boss?pink:ice);
 for(let j=0;j<5;j++)box(15+20*j,boss?75:61,16,5,hp>j?pink:'#ffffff45',2);
 if(clock<3)badge('DRAG TO FLY',200,H-49,ice);
 }
 }
};

