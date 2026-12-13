'use strict';
const $=s=>document.querySelector(s), canvas=$('#screen'), c=canvas.getContext('2d',{alpha:false});
let W=400;
const TAU=2*Math.PI,rand=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)],
 clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let H=760,game,id=0,mode='home',clock=0,particles=[],labels=[],shake=0,keys={},pointer=null;
const makers=[],lime='#c4ff49',ice='#62f7ff',gold='#ffda65',pink='#ff547b';
function get(key){try{return +localStorage.getItem('volt-'+key)||0}catch{return 0}}
function put(key,n){try{localStorage.setItem('volt-'+key,n)}catch{}}
function box(x,y,w,h,col,r=0){
 c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
}
function orb(x,y,r,col){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
function ring(x,y,r,col,w=1){c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function path(p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
function poly(col,...p){path(p);c.closePath();c.fillStyle=col;c.fill()}
function line(col,w,...p){path(p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function gradient(x,y,X,Y,...colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,g)}
function label(t,x,y,size=16,color='white',align='center',font='Space'){
 c.font='700 '+size+'px '+font+', sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y)
}
function panel(a,v,b,w,progress,color=lime){
 box(0,0,400,95,gradient(0,0,0,95,'#040517ec','#070817a8','#07081700'));
 label(a,16,20,11,color,'left');label(v,16,43,23,'white','left');
 label(b,214,20,11,color);label(w,214,43,22);
 if(progress!=null){box(16,62,368,4,'#ffffff38',2);box(16,62,368*clamp(progress,0,1),4,color,2)}
}
function badge(t,x,y,col='white',w=150){box(x-w/2,y-17,w,34,'#08091fc9',17);label(t,x,y,14,col)}
function callout(t,x,y,color=gold,size=20){labels.push({t,x,y,color,size,life:1})}
function burst(x,y,color,n=14,speed=150){
 for(let i=0;i<n&&particles.length<240;i++){let a=Math.random()*TAU,v=rand(.2,1)*speed;
 particles.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),color,r:rand(1,3.6),life:rand(.32,.7)})}
}
function effects(dt){
 for(let p of particles){
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=185*dt;p.life-=dt;
 c.globalAlpha=clamp(p.life*2.5,0,1);line(p.color,p.r,p.x,p.y,p.x-p.vx*.035,p.y-p.vy*.035)
 }
 particles=particles.filter(p=>p.life>0);
 for(let p of labels){
 p.life-=dt;p.y-=dt*42;c.globalAlpha=clamp(p.life*3,0,1);
 c.shadowColor='#030416';c.shadowBlur=5;label(p.t,p.x,p.y,p.size,p.color);c.shadowBlur=0}
 labels=labels.filter(p=>p.life>0);c.globalAlpha=1
}
const world=new Image(),drive=new Image();
world.src='art/world.webp';drive.src='art/drive.webp';
function backdrop(i,dark=0){
 let x=(i-1)%2*512+2,y=i>2?770:2;
 c.drawImage(world,x,y,508,764,0,0,400,H);
 if(dark)box(0,0,400,H,'rgba(4,5,20,'+dark+')')
}
function buffer(w,h,draw){
 let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'));return a
}
let audio,muted=get('silent'),beat=0,nextBeat=0;
function unlock(){
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
}
function tone(hz,to=hz,duration=.14,type='sine',vol=.06,delay=0){
 if(!audio||muted)return;
 let t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+duration+.01)
}
function hit(){shake=6;tone(125,28,.45,'sawtooth',.1);tone(63,21,.7,'triangle',.25)}
function chime(k=1){tone(579*k,620*k);tone(870*k,925*k,.28,'sine',.055,.07)}
function music(){
 if(!audio||muted||clock<nextBeat)return;
 let soft=id>=3,f=[110,82.41,98,146.83,130.81,164.81][id],m=[1,1.5,2,2.4,1.5,2,3,2.67],b=beat++;
 let root=f*[1,.8,1.2,.89][Math.floor(b/16)%4];nextBeat=clock+[.128,.116,.145,.225,.24,.136][id];
 if(b%4===0)tone(root,root,.46,'triangle',.043);
 if(b%2===0||b%7===0){let n=m[(b+Math.floor(b/8))%8]*root*2;tone(n,n,soft?.82:.29,soft?'sine':'triangle',.016)}
 if(!soft&&b%4===0)tone(135,35,.16,'sine',.077)
}
