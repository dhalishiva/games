'use strict';
makers[3]=level=>{
 const N=7,S=50,L=25,T=H/2-157,colors=['#ff215b','#2fcaff','#2df89a','#ffad11','#c551ff','#ff713a'],
 types=level<3?5:6,goal=1050+level*125;
 let board=[],score=0,moves=18+Math.floor(level/3),combo=0,selected=-1,drag,phase='idle',timer=0,pair,hint,idle=0;
 const ix=i=>i%7,iy=i=>Math.floor(i/7),px=i=>L+ix(i)*S+25,py=i=>T+iy(i)*S+25;
 const near=(i,j)=>Math.abs(ix(i)-ix(j))+Math.abs(iy(i)-iy(j))===1;
 function gem(offset=0){return {type:Math.floor(rand(0,types)),dx:0,dy:offset,blast:false}}
 function runs(){
 let matches=[];
 for(let dir of [1,7])for(let i=0;i<49;i++){
 let same=j=>j<49&&(dir===7||iy(j)===iy(i))&&board[j].type===board[i].type;
 if(i>=dir&&same(i-dir))continue;
 let run=[i];for(let j=i+dir;same(j);j+=dir)run.push(j);
 if(run.length>=3)matches.push(run)
 }
 return matches
 }
 function swap(a,b){[board[a],board[b]]=[board[b],board[a]]}
 function possible(){
 for(let a=0;a<49;a++)for(let b of [a+1,a+7]){
 if(b>=49||!near(a,b))continue;
 swap(a,b);let ok=runs().length;swap(a,b);if(ok)return [a,b]
 }}
 function reset(){
 do{
 board=[];
 for(let i=0;i<49;i++){
 let g;
 do{g=gem()}while((ix(i)>1&&[board[i-1],board[i-2]].every(o=>o.type===g.type))||(i>=14&&[board[i-7],board[i-14]].every(o=>o.type===g.type)));
 board.push(g)
 }
 hint=possible()
 }while(!hint)
 }
 reset();
 function trade(a,b,undo=false){
 if(phase!=='idle'&&!undo)return;
 selected=-1;drag=null;idle=0;pair=[a,b];swap(a,b);
 for(let [i,j] of [[a,b],[b,a]]){board[i].dx=px(j)-px(i);board[i].dy=py(j)-py(i)}
 phase=undo?'undo':'swap';timer=.145;tone(310,undo?135:560,.13)
 }
 function resolve(){
 let r=runs();
 if(!r.length){
 if(phase==='swap'){trade(...pair,true);return}
 phase='idle';combo=idle=0;
 if(score>=goal||moves===0){
 let win=score>=goal;
 finish(win,win?(level===11?'Temple cleared':'Level clear'):'Out of moves','Level '+(level+1)+' · '+scoreText(score)+' of '+scoreText(goal)+' points',win&&level<11);
 return
 }
 hint=possible();if(!hint){reset();callout('RESHUFFLED',200,T+120)}
 return
 }
 if(phase==='swap')moves--;
 combo++;
 let gone=new Set(r.flat()),special=new Set();
 for(let group of r)if(group.length>=4){
 let mid=group.find(i=>phase==='swap'&&pair.includes(i))??group[Math.floor(group.length/2)];
 if(!board[mid].blast)special.add(mid)
 }
 for(let i of gone)if(board[i].blast){
 for(let j=0;j<49;j++)if(Math.abs(ix(i)-ix(j))<=1&&Math.abs(iy(i)-iy(j))<=1)gone.add(j);
 shake=3
 }
 let pts=gone.size*20*Math.min(5,combo);score+=pts;
 callout((combo>1?'×'+Math.min(5,combo)+'   ':'')+'+'+pts,clamp(px(r[0][1]),70,330),py(r[0][1]),gold,23);
 chime(1+.1*Math.min(combo,6));
 for(let i of gone){
 burst(px(i),py(i),colors[board[i].type],10);
 if(special.has(i))board[i].blast=true;else board[i]=null
 }
 phase='pop';timer=.17
 }
 function fall(){
 for(let col=0;col<N;col++){
 let write=42+col;
 for(let j=write;j>=0;j-=7)if(board[j]){
 let g=board[j];g.dy=py(j)-py(write);board[write]=g;write-=7
 }
 let dy=-S*(iy(write)+1);
 for(let j=write;j>=0;j-=7)board[j]=gem(dy)
 }
 phase='fall';timer=.3
 }
 function index(p){
 let a=Math.floor((p.x-L)/S),b=Math.floor((p.y-T)/S);
 return a>=0&&a<N&&b>=0&&b<N?a+b*7:-1
 }
 function jewel(g,x,y){
 let col=colors[g.type],n=[4,6,8,5,4,6][g.type],a=[0,0,.39,0,.785,.52][g.type],r=[23,22,21,22,24,21][g.type];
 c.save();c.translate(x,y);c.rotate(a);
 let points=Array.from({length:n},(_,i)=>[r*Math.sin(i*TAU/n),-r*Math.cos(i*TAU/n)]);
 c.shadowColor='#030314';c.shadowBlur=5;c.shadowOffsetY=3;
 poly(col,...points.flat());c.shadowBlur=0;c.shadowOffsetY=0;
 for(let i=0;i<n;i++){
 let [x1,y1]=points[i],[x2,y2]=points[(i+1)%n];
 poly(['#ffffffa6','#ffffff26','#01132447','#30093484','#04091d55','#ffffff39','#ffffff74','#ffffff26'][Math.floor(i*8/n)],x1,y1,x2,y2,0,0);
 }
 poly(gradient(0,-13,0,15,'#ffffffa3',col,'#03112c59'),...points.flat().map(x=>x*.62));
 line('#ffffffb0',1.6,...points.slice(-1).flat(),...points[0],...points[1]);
 c.restore();
 if(g.blast){ring(x,y,20+Math.sin(clock*4)*2,'#fff',2);label('✦',x,y,25)}
 }
 return {
 get score(){return score},down(p){
 if(phase!=='idle')return;idle=0;let i=index(p);
 if(i===-1){selected=-1;return}
 if(selected>=0&&near(i,selected)){trade(selected,i);return}
 drag={p,i};selected=i
 },
 move(p){
 if(!drag||dist(p,drag.p)<15)return;
 let {i,p:q}=drag,d=p.x-q.x,e=p.y-q.y,j=i+(Math.abs(d)>Math.abs(e)?Math.sign(d):7*Math.sign(e));
 if(j>=0&&j<49&&near(i,j))trade(i,j)
 },up(){drag=null},cancel(){drag=null},
 update(dt){
 if(phase==='idle'){idle+=dt;return}
 timer-=dt;
 if(timer<=0){if(phase==='pop')fall();else resolve()}
 },
 draw(){
 backdrop(3,.32);
 for(let i=0;i<28;i++)glow((i*183)%400,(H+i*47-clock*(10+i*.5)%H)%H,5,'#ffff99ad');
 panel('SCORE',scoreText(score),'MOVES',moves,score/goal,gold);
 badge('LEVEL '+(level+1)+'   /   GOAL '+scoreText(goal),200,T-33,gold,231);
 box(L-8,T-8,366,366,'#d3b66e',17);box(L-6,T-6,362,362,'#04171fec',15);
 for(let i=0;i<49;i++){
 let active=selected===i||idle>4&&hint?.includes(i)&&Math.sin(clock*6)>-.3;
 box(px(i)-24,py(i)-24,48,48,active?'#fff5a4ba':i%2?'#1e3e48a1':'#1030389f',9)
 }
 c.save();c.beginPath();c.rect(L,T,350,350);c.clip();
 board.forEach((g,i)=>{
 if(!g)return;
 let f=phase==='fall'?Math.pow(Math.max(timer,0)/.3,2):phase==='swap'||phase==='undo'?timer/.145:0;
 jewel(g,px(i)+g.dx*f,py(i)+g.dy*f)
 });c.restore();
 badge(idle>4?'TRY THE FLASHING PAIR':'MATCH 4 FOR A BLAST',200,T+388,'#f9edb5',223)
 }
 }
};

