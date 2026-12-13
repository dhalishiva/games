'use strict';
const rooms=['Reception','Library','Room 307','Switch room','Archive','Broadcast booth'];
const doors=[
 {library:1,suite:2,stairs:3},{foyer:0},{foyer:0},{foyer:0,archive:4},{power:3,booth:5},{shelves:4}
];
function interior(index){
 const {local,point,light,block,face,flat,box,build}=mesh();
 const brass='#c99043',iron='#414553',paper='#eedcaa',oak=2,pine='#382119';
 const north=()=>local(0,-4),east=()=>local(4,0,Math.PI/2),south=()=>local(0,4,Math.PI),west=()=>local(-4,0,-Math.PI/2);
 const basement=index>=3;
 function door(x,id){
  box(x,1.27,.075,1.63,2.54,.15,2);
  face(x,1.23,.156,1.46,2.46,4,1.16);
  for(let k of [-1,1]){
   box(x+.79*k,1.29,.14,.085,2.58,.15,2);
   face(x+.79*k,1.29,.22,.016,2.53,brass)
  }
  box(x,2.59,.11,1.83,.14,.24,2);face(x,2.58,.236,1.85,.027,brass);
  box(x,1.85,.18,.35,.145,.047,brass);
  face(x,1.85,.206,.31,.11,pine);
  for(let i of [-1,0,1])face(x+i*.05,1.85,.21,.022,.067,brass);
  box(x+.51,1.09,.24,.084,.084,.15,brass,1.5);
  point(id,x,1.48,.31)
 }
 function windowPane(x,w=1.6){
  box(x,1.96,.092,w+.23,2.48,.15,2);
  face(x,1.96,.174,w,2.3,5,1.23,.52);
  for(let i of [-1,1]){
   for(let j=0;j<4;j++)box(x+i*(w*.53+j*.055),1.85,.23+j%2*.05,.1,2.86,.14,13,.65+j*.11)
  }
  box(x,3.26,.21,w+.91,.08,.12,brass);
  box(x,.79,.23,w+.36,.085,.4,2);
  light(x,2.05,.38,'window')
 }
 function picture(x,t,id,w=1.22,h=1.45){
  box(x,2.01,.11,w+.08,h+.08,.15,brass,.71);face(x,2.01,.19,w,h,t,1.29);
  if(id)point(id,x,1.95,.24)
 }
 function bureau(x,w=1.8,d=.82,h=.95){
  box(x,h/2,d/2+.11,w,h,d,2);
  face(x,h/2,d+.12,w-.06,h-.05,14);
  box(x,h+.038,d/2+.12,w+.1,.076,d+.1,2,1.2);
  block(x,d/2+.11,w,d)
 }
 function shelf(x,w=1.94){
  box(x,1.5,.36,w,3,.58,2);
  for(let k of [0,1])face(x,.83+k*1.4,.66,w-.14,1.43,7,1.22);
  box(x,3.05,.365,w+.15,.13,.77,2);block(x,.37,w,.66)
 }
 function note(x,z,y,id){
  flat(x,y,z,.39,.29,paper,1.24);
  for(let i=0;i<6;i++)flat(x-.024,y+.003,z-.082+i*.032,.22+.04*cos(i*9),.009,pine);
  point(id,x,y+.19,z+.04)
 }
 function lamp(x,z,y){
  box(x,y+.03,z,.25,.06,.25,brass);
  box(x,y+.29,z,.041,.5,.041,brass);
  for(let i=0;i<6;i++){
   let w=.48-i*.034;box(x,y+.42+i*.052,z,w,.055,w,'#ffad55',1,1.2)
  }
  box(x,y+.72,z,.07,.078,.07,brass);light(x,y+.52,z+.205,'lamp')
 }
 function candle(x,z,y){
  box(x,y+.022,z,.155,.044,.155,brass);
  box(x,y+.18,z,.072,.31,.072,paper);
  box(x,y+.37,z,.032,.086,.032,'#ffb761',1,1.8);
  light(x,y+.37,z,'candle')
 }
 function sofa(x){
  box(x,.36,.72,2.07,.55,1.03,13);box(x,.8,.34,2.1,.89,.35,13);
  for(let j of [-1,1])box(x+j,.67,.76,.22,.51,1.05,13);
  block(x,.72,2.28,1.12)
 }
 function radio(x,y,z,id){
  box(x,y+.34,z,.88,.68,.41,2);
  face(x,y+.34,z+.21,.85,.66,12,1.3,.23);point(id,x,y+.39,z+.25);
  light(x,y+.27,z+.22,'dial')
 }
 function crates(x){
  for(let i=0;i<3;i++){
   let w=1.08-.14*i;box(x,.29+i*.58,.85,w,.57,w,2);
   for(let j of [-1,1])face(x+j*w*.35,.29+i*.58,.86+w*.5,.055,.57,15)
  }block(x,.85,1.14,1.16)
 }
 for(let x=-3;x<=3;x+=2)for(let z=-3;z<=3;z+=2){
  flat(x,0,z,2,2,basement?15:1,.91);flat(x,3.65,z,2,2,3,.58)
 }
 if(!basement||index===5)flat(0,.01,.25,3.38,5.65,6,1.08);
 for(let wall of [north,east,south,west]){
  wall();
  for(let x=-3;x<=3;x+=2){
   face(x,1.825,0,2,3.65,basement?3:index===2?11:0,basement?.6:1);
   face(x,.52,.012,2,1.04,basement?15:2,.87)
  }
  for(let u=-4;u<=4;u+=.66)face(u,.53,.034,.038,1,basement?iron:2);
  for(let y of [.09,1.02,3.53])box(0,y,.042,8,.105,.09,basement?15:oak);
  face(0,1.06,.09,8,.015,brass);
  for(let x of [-3.89,3.89])box(x,1.82,.11,.21,3.64,.22,basement?15:2)
 }
 local(0,0);
 for(let j of [-1,1]){
  box(2.2*j,3.54,0,.16,.21,8,2);
  box(0,3.54,2.2*j,8,.21,.16,2)
 }
 // Rooms have clear central aisles. The return door always faces south.
 if(index===0){
  north();windowPane(0,1.84);picture(-2.65,10,null,1.63,1.29);picture(2.68,8,null);
  local(0,-2.45);
  box(0,.52,.46,3.83,1.04,.91,2);block(0,.46,3.83,.91);
  for(let i=-1;i<=1;i++){
   face(i*1.24,.54,.923,1.18,.85,brass,.5);face(i*1.24,.54,.927,1.12,.79,13)
  }
  box(0,1.064,.46,4,.087,1.05,2,1.2);
  lamp(-1.56,.47,1.11);note(0,.67,1.112,'book');
  for(let i=0;i<5;i++)box(-.88,1.123+i*.026,.62,.26-i*.036,.028,.26-i*.036,brass,1.65);
  point('bell',-.88,1.36,.64);
  box(1.16,1.4,.49,.75,.58,.61,15);face(1.16,1.4,.802,.63,.44,iron);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)face(1.16+i*.085,1.5-j*.09,.808,.055,.055,brass);
  point('safe',1.16,1.47,.85);
  west();door(0,'library');sofa(2.39);picture(2.4,9);shelf(-2.46,1.48);
  east();door(0,'suite');picture(2.4,10);sofa(-2.37);
  south();door(0,'stairs');picture(-2.34,9);picture(2.34,8)
 }else if(index===1){
  north();shelf(-2.56);shelf(2.56);picture(0,9,'eye',1.5,1.92);
  west();shelf(-2.55);windowPane(0);shelf(2.55);
  east();shelf(2.59);picture(0,10);bureau(0);note(0,.66,1.03,'obit');candle(.67,.63,1.03);shelf(-2.6);
  local(-.55,-1.38);bureau(0,2.36,1.04,.85);note(.22,.87,.93,'moon');lamp(-.84,.63,.93);
  south();door(0,'foyer');sofa(2.41);picture(-2.45,8)
 }else if(index===2){
  north();windowPane(-1.89);picture(1.58,9);
  box(1.5,.76,.32,2.35,1.46,.32,13);box(1.5,.38,1.93,2.25,.71,3,3);
  box(1.5,.68,2.37,2.29,.19,2.02,13);block(1.5,1.82,2.35,3.19);
  for(let x of [.95,2.04])box(x,.82,.96,.87,.19,.61,3,1.6);
  box(1.54,.96,2.42,.87,.38,.57,2);face(1.54,.97,2.71,.89,.07,brass);
  point('case',1.54,1.11,2.72);
  west();bureau(.25,2.4);lamp(-.61,.51,1.03);note(.57,.73,1.03,'diary');picture(.27,10);
  east();picture(1.95,8);bureau(1.95);radio(1.95,1.03,.63,'warning');
  south();door(0,'foyer');picture(2.47,8)
 }else if(index===3){
  north();box(0,1.66,.22,2.3,1.68,.42,15);block(0,.2,2.35,.44);
  for(let i=0;i<4;i++){
   let x=i*.47-.71;box(x,1.55,.47,.3,.71,.1,iron);
   box(x,1.56,.58,.21,.12,.22,2);face(x,2.08,.465,.145,.075,state.power?'#7fffc2':'#e64a32',1,1)
  }
  point('panel',0,1.74,.68);bureau(-2.7);lamp(-2.71,.72,1.03);
  west();crates(-2.13);windowPane(1.06);
  east();door(0,'archive');crates(2.58);crates(-2.42);
  south();door(0,'foyer');crates(-2.7);
  for(let i of [-1,1])box(i*3.47,3.14,.4,.21,.18,.68,15)
 }else if(index===4){
  north();shelf(-2.59);door(0,'booth');shelf(2.59);
  west();shelf(-2.45);bureau(.11);picture(.11,10);note(.11,.68,1.03,'report');candle(.78,.61,1.03);shelf(2.56);
  east();windowPane(0);crates(-2.41);shelf(2.55);
  local(.28,-.97);bureau(0,2.43,1.04,.86);lamp(-.79,.65,.94);
  box(.32,1.045,.72,.93,.21,.66,15);
  for(let j of [-1,1]){box(.32+j*.212,1.18,.65,.368,.069,.368,iron);box(.32+j*.212,1.229,.65,.085,.045,.085,brass)}
  point('reel',.32,1.31,.76);south();door(0,'power')
 }else{
  north();windowPane(0,2.55);picture(-2.81,9);picture(2.81,8);
  local(0,-2.08);bureau(0,3.52,1.05,.85);radio(0,.93,.68,'tuner');
  lamp(-1.37,.57,.93);candle(1.39,.55,.93);
  box(.99,1.2,.61,.055,.53,.055,iron);box(.99,1.51,.61,.17,.31,.15,15);
  for(let j=0;j<6;j++)face(.99,1.4+j*.04,.69,.15,.017,'#13161c');
  west();sofa(0);picture(0,10);east();shelf(-1.4);shelf(1.41);south();door(0,'shelves')
 }
 return build()
}
