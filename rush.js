'use strict';
let cars;
function paintCars(){
 // Isolate the rear-view sprite from the lower half of the drive atlas once.
 let base=buffer(850,518,g=>{
 g.drawImage(drive,202,688,850,518,0,0,850,518);
 let img=g.getImageData(0,0,850,518),p=img.data;
 for(let i=0;i<p.length;i+=4){
 let diff=p[i+1]-Math.max(p[i],p[i+2]);
 if(diff>15){p[i+3]=clamp(255-(diff-15)*3,0,255);p[i+1]-=diff}
 }
 g.putImageData(img,0,0)
 });
 return [base,...[75,198,139].map(h=>buffer(340,207,g=>{g.filter='hue-rotate('+h+'deg) saturate(1.2)';g.drawImage(base,0,0,340,207)}))]
}
makers[0]=()=>{
 cars??=paintCars();
 let x=0,lane=0,m=0,time=78,boost=0,inv=0,speed=45,passed=0,pads=0,drag,objects=[],next=86,
     sky=H*.36,ground=H*.81,bend=0;
 const road=(z,l=0)=>{
 let k=28/(28+z);
 return [200+(l*119-x*33)*k+bend*(1-k)**2,sky+(ground-sky)*k,k]
 };
 function spawn(){
 while(next<m+420){
 let l=pick([-1,0,1]),pad=Math.random()<.27||next===86;
 objects.push({m:next,l,type:pad?0:pick([1,2,3])});
 if(!pad&&next>650&&Math.random()<.38)objects.push({m:next,l:pick([-1,0,1].filter(n=>n!==l)),type:pick([1,2,3])});
 next+=rand(71,99)-Math.min(19,next/245);
 }}
 spawn();
 function steer(d){lane=clamp(lane+d,-1,1);tone(165,105,.1,'triangle',.04)}
 function car(X,Y,k,type){
 c.save();c.translate(X,Y);c.scale(k,k);
 if(!type)c.rotate((lane-x)*.063);
 box(-49,-8,98,11,'#070319c0',5);
 c.save();c.scale(1,.3);glow(0,0,70,type?'#ff1759b0':'#1bfaffd0');c.restore();
 c.drawImage(cars[type],-52,-62,104,63);
 for(let side of [-1,1]){
 glow(32*side,-24,21,'#ff164396');
 if(type)box(side*31-10,-26,20,3,'#ff512c',2);
 if(!type&&boost>0){
 let a=side*22;glow(a,-4,28,ice);
 poly('#5ffaff',a-6,-8,a+6,-8,a,rand(20,54));poly('white',a-3,-8,a+3,-8,a,rand(12,32))
 }}
 c.restore()
 }
 function pole(X,Y,k,side,i){
 c.save();c.translate(X,Y);c.scale(-side*k,k);
 if(i%3===0){
 line('#120c25',11,0,0,-11,-100,-4,-179);
 for(let j=-4;j<=4;j++){
 let a=j*.44,dx=Math.sin(a)*80,dy=Math.cos(a)*85;
 poly('#150d28',-4,-174,dx*.53-4,-191-dy*.68,dx,-133-dy,dx*.45,-176-dy*.45);
 }
 }else{
 line('#120923',5,0,0,0,-115,15,-131,50,-131);line('#4fc8fc',1.5,2,0,2,-113);
 line(ice,5,18,-130,50,-130);glow(32,-128,36,'#50eaff99')
 }
 c.restore()
 }
 return {
 get score(){return Math.floor(m)+passed*65+pads*175+(m>=5000?Math.ceil(time)*50:0)},
 down(p){drag=p.x},
 move(p){if(drag==null)return;let d=p.x-drag;if(Math.abs(d)>32){steer(Math.sign(d));drag=null}},
 up(p){if(drag!=null)steer(p.x<200?-1:1);drag=null},cancel(){drag=null},
 key(k){if(k==='ArrowLeft'||k==='a')steer(-1);if(k==='ArrowRight'||k==='d')steer(1)},
 update(dt){
 x+=(lane-x)*(1-Math.exp(-13*dt));boost-=dt;inv-=dt;time-=dt;
 speed+=((boost>0?108:65+m*.002)-speed)*dt*2.1;m+=speed*dt;
 bend=87*Math.sin(m/290)+26*Math.sin(m/130);
 spawn();
 for(let o of objects){
 if(o.done||o.m>m+4)continue;
 if(o.m<m-4){if(o.type)passed++;o.done=true;continue}
 if(Math.abs(x-o.l)>.68)continue;
 o.done=o.hit=true;let X=200+x*86;
 if(!o.type){boost=2.35;pads++;chime();callout('NITRO',X,ground-74,ice);burst(X,ground,ice)}
 else if(boost>0){passed+=2;burst(X,ground-48,gold,36,245);tone(160,35,.3,'square',.056)}
 else if(inv<=0){speed=17;time-=2;hit();inv=1.25;burst(X,ground-30,pink);callout('−2 SEC',X,ground-75,pink)}
 }
 objects=objects.filter(o=>o.m>m-15);
 if(m>=5000||time<=0)finish(m>=5000,m>=5000?'Finish line':'Time’s up',Math.min(5000,Math.floor(m))+' m covered · '+passed+' overtakes · '+pads+' boosts')
 },
 draw(){
 c.drawImage(drive,0,0,1254,623,-110+bend*.28,0,620,sky+3);
 box(0,sky,400,H-sky,gradient(0,sky,0,H,'#bf4f92','#361942','#100e27','#07091e'));
 // Fade the horizon into the causeway and reflect the skyline in the water.
 c.save();c.translate(0,sky*2);c.scale(1,-1);c.globalAlpha=.44;
 c.drawImage(drive,0,0,1254,623,-110+bend*.28,0,620,sky);c.restore();
 box(0,sky,400,sky,gradient(0,sky,0,sky*2,'#180a3200','#28164088','#160f31'));
 for(let i=1;i<87;i++){
 let y=sky+((clock*15+i*39)%sky);
 box((i*37)%430-30,y,15+i%35,1,i%2?'#f888c43d':'#0c08294a')
 }
 function strip(z,Z,l,r,color){
 let [a,b,k]=road(z),[A,B,K]=road(Z);
 poly(color,a+l*k,b+1,a+r*k,b+1,A+r*K,B,A+l*K,B)
 }
 for(let n=Math.floor(m/4)-4;n<m/4+110;n++){
 let z=n*4-m,Z=z+4;
 if(z< -15)continue;
 strip(z,Z,-193,193,n%2?'#211935':'#201832');
 for(let side of [-1,1]){
 strip(z,Z,side*175,side*191,n%3?'#ff298f':'#ffe2fe');
 strip(z,Z,side*168,side*171,ice);
 if(n%4<2)strip(z,Z,side*58,side*61,'#ffefff');
 strip(z,Z,side*190,side*231,'#fc25922a')
 }}
 c.save();c.globalCompositeOperation='lighter';
 for(let l of [-1,0,1]){
 let [X]=road(0,l);let g=gradient(X-54,0,X+54,0,'#ef387500',l===0?'#ff62462e':'#2c86ef31','#ea237800');
 box(X-54,sky,108,H-sky,g)}
 c.restore();
 for(let n=Math.floor((m+360)/22);n*22>m-10;n--){
 let z=n*22-m;
 for(let s of [-1,1]){
 let [X,Y,k]=road(z,s*1.65),[A,B,K]=road(z+22,s*1.65);
 poly('#1b0f2e',X,Y,X,Y-21*k,A,B-21*K,A,B);
 line('#fa3eac',Math.max(1,k*4),X,Y-21*k,A,B-21*K);line(ice,k*2,X,Y-11*k,A,B-11*K);
 pole(X,Y-15*k,k,s,n)
 }}
 for(let o of [...objects].reverse()){
 if(o.hit)continue;
 let [X,Y,k]=road(o.m-m,o.l);
 if(o.type)car(X,Y,k,o.type);
 else{c.save();c.translate(X,Y);c.scale(k,k);glow(0,-20,60,'#03eaffb8');
 for(let j=0;j<3;j++)line(ice,7,-34,-14*j,0,-14*j-10,34,-14*j);c.restore()}
 }
 if(inv<=0||Math.sin(clock*35)>0)c.globalAlpha=1;else c.globalAlpha=.45;
 car(200+x*86,ground,1,0);c.globalAlpha=1;
 if(boost>0)for(let i=0;i<24;i++){let y=sky+(H-sky)*((clock*2+i*.618)%1),xx=(i%2?1:-1)*(120+i*3);line('#9ffcff99',1.5,200+xx,y,200+xx*1.16,y+48)}
 panel('DISTANCE',Math.floor(m)+' m','TIME',Math.ceil(time)+'s',m/5000,time<12?pink:ice);
 if(boost>0)badge('BOOST',200,100,ice,98);
 if(inv>0)box(0,H-100,400,100,gradient(0,H-100,0,H,'#ff122600','#fa14284a'));
 label(Math.round(speed*3.6)+' km/h',200,H-43,22);
 for(let s of [-1,1]){
 let X=200+s*137;box(X-39,H-73,78,58,'#ffffff17',17);
 line('#ffffffcb',4,X-s*7,H-56,X+s*6,H-44,X-s*7,H-32)
 }
 if(clock<4)label('TAP TO STEER',200,H-18,11,ice)
 }
 }
};
