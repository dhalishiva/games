'use strict';
// A room is a single triangle batch. All distances are in metres.
const atlas=new Image();
atlas.src='../art/hotel.webp';
const sin=Math.sin,cos=Math.cos,clip=(v,a,b)=>Math.max(a,Math.min(b,v));
const view=document.getElementById('view'),fx=document.getElementById('effects'),ink=fx.getContext('2d');
let eye={x:0,y:1.57,z:2.85,yaw:0,pitch:-.09},width,height,focal,scene;
function resize(){
 width=innerWidth;height=innerHeight;
 focal=Math.max(width*.539,height*.59);
 let res=Math.min(1.6,devicePixelRatio,Math.sqrt(1280000/(width*height)));
 fx.width=width*res;fx.height=height*res;ink.setTransform(res,0,0,res,0,0);
 const scale=gl?res:Math.min(1,Math.sqrt(135000/(width*height)));
 view.width=Math.round(width*scale);view.height=Math.round(height*scale);
}
function camera(x,y,z){
 x-=eye.x;y-=eye.y;z-=eye.z;
 let a=cos(eye.yaw),b=sin(eye.yaw),d=sin(eye.pitch),e=cos(eye.pitch),f=b*x-a*z;
 return [a*x+b*z,e*y-d*f,e*f+d*y]
}
function project(x,y,z){
 let [u,v,d]=camera(x,y,z);
 return {u:width/2+u*focal/d,v:height/2-v*focal/d,d}
}
function mesh(){
 let data=[],spots=[],boxes=[],lights=[],windowLight=[0,2,-4],lamp=[0,2,0];
 // Wall-relative coordinates let furniture face into the room.
 let ox=0,oz=0,cs=1,sn=0;
 function local(x,z,yaw=0){ox=x;oz=z;cs=cos(yaw);sn=sin(yaw)}
 function world(x,y,z){return [ox+x*cs-z*sn,y,oz+z*cs+x*sn]}
 function point(id,x,y,z){
  let [X,Y,Z]=world(x,y,z);spots.push({id,x:X,y:Y,z:Z})
 }
 function light(x,y,z,type){
  let p=world(x,y,z);lights.push({p,type});
  if(type==='window')windowLight=p;if(type==='lamp')lamp=p
 }
 function block(x,z,w,d){
  let [X,,Z]=world(x,0,z);let h=Math.abs(cs)*w+Math.abs(sn)*d,l=Math.abs(sn)*w+Math.abs(cs)*d;
  boxes.push([X-h/2,Z-l/2,X+h/2,Z+l/2])
 }
 // Quads use a top-left origin, a right vector and a down vector.
 function quad(start,right,down,t,shade=1,emit=0){
  const solid=typeof t==='string',tile=solid?0:t;
  let col=solid?[1,3,5].map(i=>parseInt(t.slice(i,i+2),16)/255):[1,1,1];
  for(let i of [0,1,2,2,1,3]){
   let u=i&1,v=i>>1,p=start.map((n,j)=>n+u*right[j]+v*down[j]);
   data.push(...world(...p),((tile%4)+.014+u*.972)/4,((tile>>2)+.014+v*.972)/4,...col.map(k=>k*shade),emit,solid?1:0)
  }
 }
 const face=(x,y,z,w,h,t,s,e)=>quad([x-w/2,y+h/2,z],[w,0,0],[0,-h,0],t,s,e);
 const flat=(x,y,z,w,d,t,s,e)=>quad([x-w/2,y,z-d/2],[w,0,0],[0,0,d],t,s,e);
 function box(x,y,z,w,h,d,t,s=1,e=0){
  face(x,y,z+d/2,w,h,t,s,e);face(x,y,z-d/2,w,h,t,s*.76,e);
  flat(x,y+h/2,z,w,d,t,s*1.22,e);flat(x,y-h/2,z,w,d,t,s*.42,e);
  for(let i of [-1,1])quad([x+i*w/2,y+h/2,z-d/2],[0,0,d],[0,-h,0],t,s*(.78+i*.11),e)
 }
 function build(){return {data:new Float32Array(data),spots,boxes,lights,windowLight,lamp}}
 return {local,point,light,block,quad,face,flat,box,build}
}
let gl=view.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false}),program,buf,soft;
const vert=`
attribute vec3 pos,shade;
attribute vec2 uv,flags;
uniform vec3 eye;
uniform vec4 rot;
uniform vec2 lens;
varying vec2 tex,material;
varying vec3 color,world,cam;
void main(){
 vec3 p=pos-eye;
 float f=p.x*rot.y-p.z*rot.x;
 cam=vec3(p.x*rot.x+p.z*rot.y,p.y*rot.z-f*rot.w,f*rot.z+p.y*rot.w);
 gl_Position=vec4(cam.xy*lens,cam.z*1.006-.126,cam.z);
 color=shade;tex=uv;world=pos;material=flags;
}`;
const frag=`
precision highp float;
uniform sampler2D sheet;
uniform vec3 sun,lamp;
uniform float flicker,flash;
varying vec2 tex,material;
varying vec3 color,world,cam;
void main(){
 vec3 base=mix(texture2D(sheet,tex).rgb,vec3(1.),material.y)*color;
 float dist=length(cam);
 float spot=1.-smoothstep(.12,.69,length(cam.xy)/cam.z);
 float pool=distance(world,lamp);
 float skylight=distance(world,sun);
 float ao=.55+.45*smoothstep(.0,.65,min(world.y,3.65-world.y)+.15);
 float rim=min(4.-abs(world.x),4.-abs(world.z));
 ao*=.73+.27*smoothstep(.0,.42,rim);
 vec3 fill=vec3(.28,.39,.48)*ao;
 fill+=vec3(.36,.72,1.14)*(1.+flash*3.)/(.58+.48*skylight*skylight);
 fill+=vec3(2.9,1.52,.59)*flicker/(.56+1.45*pool*pool);
 fill+=vec3(1.24,1.23,1.09)*spot/(1.+.084*dist*dist);
 fill+=material.x;
 vec3 rgb=base*fill;
 float fog=1.-exp(-.004*dist*dist);
 gl_FragColor=vec4(mix(rgb,vec3(.066,.114,.146),fog),1.);
}`;
function setupRenderer(){
 resize();
 if(!gl){soft=software();return}
 function shader(kind,s){
  let h=gl.createShader(kind);gl.shaderSource(h,s);gl.compileShader(h);
  if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));return h
 }
 program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
 for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 for(let [name,n,offset] of [['pos',3,0],['uv',2,3],['shade',3,5],['flags',2,8]]){
  let a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,offset*4)
 }
}
function upload(m){
 scene=m;if(gl)gl.bufferData(gl.ARRAY_BUFFER,m.data,gl.STATIC_DRAW)
}
function render(flicker,flash){
 if(!gl){soft(flicker,flash);return}
 const un=k=>gl.getUniformLocation(program,k);
 gl.viewport(0,0,view.width,view.height);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 gl.uniform3f(un('eye'),eye.x,eye.y,eye.z);gl.uniform4f(un('rot'),cos(eye.yaw),sin(eye.yaw),cos(eye.pitch),sin(eye.pitch));
 gl.uniform2f(un('lens'),2*focal/width,2*focal/height);
 gl.uniform3fv(un('lamp'),scene.lamp);gl.uniform3fv(un('sun'),scene.windowLight);
 gl.uniform1f(un('flicker'),flicker);gl.uniform1f(un('flash'),flash);
 gl.drawArrays(gl.TRIANGLES,0,scene.data.length/10)
}
window.addEventListener('resize',resize);
view.addEventListener('webglcontextlost',e=>e.preventDefault());
view.addEventListener('webglcontextrestored',()=>{setupRenderer();upload(scene)});
