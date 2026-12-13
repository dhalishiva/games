'use strict';
makers[2]=()=>{
 const base=H*.72,X=84;
 let s=0,y=base,vy=0,jumps=0,landed=true,grace=0,queue=0,lamps=0,shield=false,
 roofs=[{x:-100,y:base,w:510}],loot=[],spikes=[],petals=Array.from({length:45},()=>[rand(0,400),rand(0,H),rand(.5,1.6)]);
 function extend(){
 let r=roofs.at(-1);
 while(r.x+r.w<s+820){
 let x=r.x+r.w+rand(74,132),Y=clamp(r.y+pick([-35,0,35]),base-70,base+35),w=rand(232,385);
 r={x,y:Y,w};roofs.push(r);
 if(Math.random()<.58&&x>850){
 spikes.push({x:x+w*.55,y:Y});loot.push({x:x+w*.55,y:Y-107})
 }else{
 for(let i=0;i<3;i++)loot.push({x:x+56+i*47,y:Y-62-32*Math.sin(i*1.57)})
 }
 }}
 function jump(){
 if(jumps>=2&&grace<=0){queue=.12;return}
 if(grace>0)jumps=0;
 landed=false;grace=queue=0;jumps++;vy=-490;tone(jumps===1?250:400,780,.15,'triangle');
 burst(X,y,'#ffdbc1',8,85)
 }
 function pagoda(x,y,w,h){
 box(x-w*.28,y,w*.56,h,'#340f27');
 for(let j=0;j<4;j++){
 let Y=y+j*w*.32,W=w*(.34+j*.06);
 poly('#200f24',x-W,Y-6,x-W*.68,Y,x,Y-W*.48,x+W*.68,Y,x+W,Y-6,x+W*.75,Y+8,x-W*.75,Y+8);
 for(let k=-2;k<=2;k++)box(x+W*.17*k-2,Y+11,4,w*.09,'#fb6745')
 }
 line('#200f24',2,x,y,x,y-w*.47)
 }
 function roof(r){
 let a=r.x-s,b=a+r.w,Y=r.y;
 box(a+9,Y+17,r.w-18,H-Y,'#130e21');
 for(let j=0;j<2;j++){
 let h=Y+46+j*93;
 box(a+19,h,r.w-38,53,gradient(a,h,a,h+53,'#34132b','#a42d31','#531b26'));
 for(let i=24;i<r.w-18;i+=13)box(a+i,h,5,55,'#1c1020');
 for(let i=0;i<3;i++)box(a+16,h+i*22,r.w-32,4,'#130d21')
 }
 poly('#29162b',a,Y,b,Y,b+12,Y+26,a-12,Y+26);
 for(let i=0;i<r.w;i+=12){
 let dx=(i/r.w-.5)*20;
 line('#100c1d',7,a+i,Y+2,a+i+dx,Y+25);line('#784050',2,a+i+2,Y+2,a+i+dx+2,Y+25);
 orb(a+i+dx,Y+25,6,'#120b1d');orb(a+i+dx,Y+25,3,'#4e243a')
 }
 line('#ffaf6b',2,a,Y,b,Y);line('#150818',4,a-10,Y+32,b+10,Y+32);
 for(let x of [a+10,b-10])box(x-5,Y+33,10,H-Y,'#39142a')
 }
 function ninja(){
 let t=clock*18,f=landed?Math.sin(t):.6,b=landed?Math.abs(Math.cos(t))*3:0;
 c.save();c.translate(X,y+b);c.lineCap='round';c.lineJoin='round';
 for(let side of [-1,1]){
 let k=f*side,col=side===1?'#100c1f':'#372039';
 let ax=5+k*13,ay=-19-5*k,fx=k*20-7,fy=-4-Math.max(0,-k)*11;
 line(col,10,-2,-28,ax,ay,fx,fy);line(col,6,fx,fy,fx+6,fy+1);
 line('#bd5346',2,fx+(ax-fx)*.35-2,fy-3,fx+(ax-fx)*.35+3,fy-2)
 }
 poly('#110d1c',-12,-25,0,-48,12,-44,6,-23);
 line('#120c1e',7,6,-41,15-f*10,-32,22-f*17,-39);
 line('#33162a',7,4,-41,-9+f*9,-33,-20+f*9,-36);
 line('#b84b40',4,-10,-28,5,-26);
 orb(10,-53,10,'#110b20');poly('#100c1b',6,-60,-11,-65,3,-55,-6,-55,7,-49);
 line('#ffde9a',2,14,-53,20,-54);
 let a=Math.sin(t*.65)*6;
 poly('#c6192a',12,-46,-8,-52,-30,-49+a,-72,-62-a,-46,-48-a,-60,-47-a,-29,-42+a,-8,-45,9,-41);
 line('#ff3f36',3,11,-45,-10,-49,-30,-46+a,-62,-58-a);
 if(jumps===2&&!landed){
 line('#ffdea052',2,-27,-37,-53,-28);
 line('#ffd08d94',1.5,-20,-25,-73,-14);
 line('#ffdea052',2,-14,-14,-39,-6)
 }
 if(shield){ring(0,-29,39,gold,2);glow(0,-29,45,'#ffb4263d')}
 c.restore()
 }
 extend();
 return {
 get score(){return Math.floor(s/10)+lamps*75},down:jump,key(k){if(k===' '||k==='ArrowUp')jump()},
 update(dt){
 let v=206+s*.009;s+=dt*v;extend();
 roofs=roofs.filter(r=>r.x+r.w>s-35);spikes=spikes.filter(p=>p.x>s-40);loot=loot.filter(p=>p.x>s-40);
 let prev=y;vy+=dt*1190;y+=vy*dt;grace-=dt;queue-=dt;
 let floor=roofs.find(r=>s+X>r.x-6&&s+X<r.x+r.w+5&&prev<=r.y+2&&y>=r.y&&vy>=0);
 if(floor){
 if(!landed)burst(X,y,'#ffb873',6,62);
 y=floor.y;vy=0;landed=true;jumps=0;grace=.095;if(queue>0)jump()
 }else if(landed){landed=false;jumps=1}
 for(let p of loot){
 if(!p.gone&&Math.hypot(p.x-s-X,p.y-y+33)<39){
 p.gone=true;lamps++;chime(1+.07*(lamps%5));burst(p.x-s,p.y,gold);
 if(lamps%5===0){shield=true;callout('SHIELD',X+12,y-85,gold)}
 }}
 for(let p of spikes){
 if(!p.gone&&Math.abs(p.x-s-X)<22&&y>p.y-30&&y<p.y+55){
 if(shield){shield=false;p.gone=true;hit();burst(X,y,gold,25)}
 else{hit();finish(false,'Caught on spikes','Jump just before the red spikes. A second tap in the air gives you more height.')}
 }}
 if(y>H+10){hit();finish(false,'Missed the roof',Math.floor(s/10)+' m · '+lamps+' lanterns. Save your second jump for the gap.')}
 if(s>=10000)finish(true,'Shrine reached','1,000 m crossed · '+lamps+' lanterns collected')
 },
 draw(){
 backdrop(2);
 for(let j=0;j<3;j++)pagoda((j*235+720-s*.23%720)%720-110,base-100-60*Math.sin(j*3.8),93+j*16,H);
 box(0,base-85,400,H-base+85,gradient(0,base-85,0,H,'#ff483200','#ff654ea3','#240d21'));
 for(let r of roofs)roof(r);
 for(let p of spikes)if(!p.gone){
 let x=p.x-s;glow(x,p.y-10,42,'#ff152fda');
 for(let j=-1;j<=1;j++){let u=x+j*14;poly('#ff2947',u-8,p.y,u,p.y-32,u+8,p.y);line('#ffebbb',2,u-7,p.y,u,p.y-32)}
 }
 for(let p of loot)if(!p.gone){
 let x=p.x-s,y=p.y+Math.sin(clock*5+p.x)*4;
 glow(x,y,34,'#ffab2be6');box(x-6,y-14,12,28,'#71262a',2);box(x-10,y-11,20,22,'#ff9b19',8);
 box(x-6,y-11,12,22,'#fff28b',5);line(gold,2,x,y+14,x,y+22)
 }
 if(s>9600) {
 let u=10000-s+X;
 for(let X of [u-59,u+59]){box(X-7,base-155,14,310,'#862231');box(X-9,base-126,18,10,'#1d1121')}
 box(u-81,base-125,162,8,'#b12929');
 poly('#211124',u-92,base-171,u-66,base-159,u+66,base-159,u+92,base-171,u+82,base-147,u-82,base-147);
 box(u-11,base-151,22,37,'#642333');label('✦',u,base-134,18,gold)
 }
 ninja();
 for(let [x,y,v] of petals){
 let a=(x+400-(clock*54*v+s*.53)%400)%400,b=(y+clock*42*v)%H;
 line('#ffa68bd9',v*2,a,b,a+4*v,b+4*Math.sin(clock*3+x))
 }
 panel('TO SHRINE',Math.max(0,1000-Math.floor(s/10))+' m','LANTERNS',lamps,s/10000,gold);
 if(clock<4)badge('TAP TWICE TO DOUBLE JUMP',200,H-50,'white',250);
 }
 }
};
