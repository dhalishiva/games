'use strict';
makers[4]=hole=>{
 // All course physics use a fixed-height playfield independent of the screen ratio.
 const top=(H-560)/2,dt=1/120;
 const courses=[
 [[310,191],[],[197,288]],
 [[86,167],[[176,342,36]],[286,218]],
 [[298,194],[[222,245,43]],[108,222]],
 [[80,160],[[104,340,38],[276,190,28]],[208,274]],
 [[314,198],[[154,372,35],[255,286,28]],[125,230]],
 [[74,164],[[307,315,35],[153,217,39]],[196,389]],
 [[320,159],[[85,306,29],[220,245,42]],[315,304]],
 [[91,195],[[138,318,41],[321,227,36]],[208,154]],
 [[305,158],[[103,260,38],[250,320,32],[208,138,24]],[187,225]]
 ];
 let [goal,rocks,star]=courses[hole];
 let start={x:hole%2?318:82,y:461},ball={...start,vx:0,vy:0},shots=0,aim,drag,flight=false,age=0,acc=0,trail=[],bonus=false,win=false;
 const isleW=hole<2?55:45;
 function step(p){
 p.vy+=252*dt;
 for(let [x,y,r] of rocks){
 let d=Math.max(r,Math.hypot(p.x-x,p.y-y)),f=13000*r/d**3;
 p.vx+=(x-p.x)*f*dt;p.vy+=(y-p.y)*f*dt
 }
 let prev=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.x<9||p.x>391){p.x=clamp(p.x,9,391);p.vx*=-.8}
 if(p.y<78){p.y=78;p.vy=Math.abs(p.vy)*.64}
 for(let [x,y,r] of rocks){
 let d=Math.hypot(p.x-x,p.y-y);
 if(d<r+8){
 let nx=(p.x-x)/d,ny=(p.y-y)/d,dot=p.vx*nx+p.vy*ny;
 p.x=x+nx*(r+8);p.y=y+ny*(r+8);
 if(dot<0){p.vx-=dot*1.82*nx;p.vy-=dot*1.82*ny}
 }}
 if(Math.abs(p.x-goal[0])<isleW&&prev<=goal[1]-8&&p.y>=goal[1]-8)return 1;
 if(p.y>558)return -1;
 return 0
 }
 function move(p){
 if(!drag)return;
 let x=drag.x-p.x,y=drag.y-p.y,s=Math.min(4.6,525/Math.hypot(x,y));
 aim={...ball,vx:x*s,vy:y*s}
 }
 function release(p){
 if(!drag)return;move(p);drag=null;
 if(Math.hypot(aim.vx,aim.vy)>50){
 ball=aim;flight=true;shots++;acc=age=0;trail=[];tone(210,750,.17,'triangle',.11)
 }aim=null
 }
 function island(x,y,w,flag){
 c.save();c.translate(x,y);
 for(let i=-4;i<=4;i++){
 let a=i*w*.19,h=20+(4-Math.abs(i))*7+Math.cos(i*26)*9;
 poly(i%2?'#452f60':'#685593',a-12,0,a+12,0,a,h);
 poly('#292047',a,3,a+10,0,a,h)
 }
 for(let i=0;i<6;i++){
 let u=i*w*.18-w*.68;
 line('#5bc8f4aa',2,u,4,u,24+((clock*46+i*31)%33))
 }
 box(-w,y-y,2*w,10,'#207866',6);box(-w,-1,w*2,6,'#81db56',3);box(-w+1,-1,w*2-2,2,'#e0ff8e');
 for(let i=0;i<7;i++){let u=-w+7+i*13;line('#53a954',2,u,7,u,9+Math.sin(i)*6)}
 if(flag){
 line('#fbf9ea',3,0,0,0,-54);orb(0,-55,3,gold);
 poly('#ff3f62',0,-52,27,-43+3*Math.cos(clock*4),0,-33);
 box(-6,-2,12,4,'#24213d',2)
 }
 c.restore()
 }
 function planet(x,y,r,i){
 let col=[ice,'#ff9164','#f3aaff'][i];
 glow(x,y,r*1.7,col+'5a');
 let g=c.createRadialGradient(x-r*.45,y-r*.48,1,x,y,r);
 g.addColorStop(0,'#fff2d7');g.addColorStop(.36,col);g.addColorStop(.78,['#247ca4','#b54b74','#8d53c1'][i]);g.addColorStop(1,'#31205c');
 orb(x,y,r,g);ring(x,y,r,'#ffffff80',1);
 c.save();c.translate(x,y);c.rotate(-.38);c.beginPath();c.ellipse(0,0,r*1.4,r*.31,0,-.6,Math.PI+.65);c.strokeStyle=col+'c0';c.lineWidth=3;c.stroke();c.restore()
 }
 return {
 get score(){return (win?(6-shots)*250:0)+(bonus?250:0)},
 down(p){if(!flight){drag=p;move(p)}},move,up:release,cancel(){aim=drag=null},
 update(delta){
 if(!flight)return;acc+=delta;
 while(acc>=dt){
 acc-=dt;age+=dt;let event=step(ball);
 if(!bonus&&Math.hypot(star[0]-ball.x,star[1]-ball.y)<24){bonus=true;chime();burst(star[0],top+star[1],gold);callout('+250',star[0],top+star[1])}
 if(event===1){
 win=true;flight=false;finish(true,hole===8?'Course complete':'On the green','Hole '+(hole+1)+' in '+shots+(shots===1?' stroke':' strokes')+(bonus?' · Star collected':''),hole<8);break
 }
 if(event===-1||age>6){
 flight=false;trail=[];ball={...start,vx:0,vy:0};tone(310,94,.32);
 if(shots===5)finish(false,'Out of shots','Try a higher arc or bank off the side walls.');
 else callout('TRY AGAIN',200,top+411,'#ffffff',16);
 break
 }
 }
 if(flight){trail.unshift({...ball});if(trail.length>16)trail.pop()}
 },
 draw(){
 backdrop(4,.14);c.save();c.translate(0,top);
 for(let i=0;i<45;i++)orb((i*171)%400,(i*47)%550,.85+.65*Math.sin(clock*3+i),'#fff');
 rocks.forEach(([x,y,r],i)=>planet(x,y,r,i));
 island(start.x,start.y+8,43,false);island(...goal,isleW,true);
 if(!bonus){
 glow(...star,30,'#ffff9aae');let v=[];
 for(let i=0;i<10;i++){let r=i%2?6:13;v.push(star[0]+Math.sin(i*Math.PI/5)*r,star[1]-Math.cos(i*Math.PI/5)*r)}
 poly(gold,...v)
 }
 if(aim){
 let p={...aim};
 for(let i=0;i<420;i++){
 let event=step(p);
 if(i%6===0)orb(p.x,p.y,2.5,i<126?'white':'#ffffff91');
 if(event)break
 }
 let strength=Math.hypot(aim.vx,aim.vy)/525;
 box(99,514,202,9,'#1110298a',5);box(100,515,200*strength,7,gradient(100,0,300,0,ice,gold,pink),5)
 }else if(!flight)badge('PULL DOWN TO LAUNCH',200,523,'#ffffff',218);
 trail.forEach((p,i)=>orb(p.x,p.y,7-i*.4,'#ffe9a877'));
 glow(ball.x,ball.y,22,'#fffababa');orb(ball.x,ball.y,8.8,'#bbc0ff');orb(ball.x-1,ball.y-1,7.7,'white');
 c.restore();panel('HOLE',(hole+1)+' / 9','SHOTS LEFT',5-shots,null,'#f6cdff')
 }
 }
};

