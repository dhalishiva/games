'use strict';
// A lower resolution depth buffer keeps the same rooms playable without WebGL.
function software(){
 let context=view.getContext('2d',{alpha:false}),tile=document.createElement('canvas'),n=tile.width=tile.height=atlas.width;
 let pen=tile.getContext('2d');pen.drawImage(atlas,0,0);
 let tex=pen.getImageData(0,0,n,n).data,img,depth,spot,w,h;
 function triangle(a,b,c,t,solid,emit){
  const left=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),right=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),
   top=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),bottom=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  if(left>right||top>bottom)return;
  const D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(D)<.001)return;
  let ax=(b[1]-c[1])/D,ay=(c[0]-b[0])/D,bx=(c[1]-a[1])/D,by=(a[0]-c[0])/D,out=img.data;
  for(let y=top;y<=bottom;y++){
   let p=(left-c[0])*ax+(y-c[1])*ay,q=(left-c[0])*bx+(y-c[1])*by;
   for(let x=left;x<=right;x++,p+=ax,q+=bx){
    let r=1-p-q;if(p<-.00001||q<-.00001||r<-.00001)continue;
    let i=x+y*w,P=p*a[2],Q=q*b[2],R=r*c[2],z=P+Q+R;if(z<=depth[i])continue;
    depth[i]=z;
    let j=4*(((P*a[3]+Q*b[3]+R*c[3])*n/z|0)+n*((P*a[4]+Q*b[4]+R*c[4])*n/z|0));
    let beam=spot[i]/(1+.09/(z*z))+emit;
    for(let k=0;k<3;k++)out[i*4+k]=(solid?255:tex[j+k])*t[k]*((P*a[5+k]+Q*b[5+k]+R*c[5+k])/z+beam);
    out[i*4+3]=255
   }
  }
 }
 return function(fire,flash){
  if(w!==view.width||h!==view.height){
   w=view.width;h=view.height;img=context.createImageData(w,h);depth=new Float32Array(w*h);spot=new Float32Array(w*h);
   for(let i=0;i<w*h;i++)spot[i]=1.25*clip(1.15-Math.hypot((i%w/w-.5)*width,((i/w|0)/h-.5)*height)/focal*1.9,0,1)
  }
  depth.fill(0);
  let data=scene.data,l=scene.lamp,m=scene.windowLight;
  for(let i=0;i<data.length;i+=30){
   let vs=[];
   for(let k=i;k<i+30;k+=10){
    let x=data[k],y=data[k+1],z=data[k+2],a=fire/(.56+1.45*((x-l[0])**2+(y-l[1])**2+(z-l[2])**2)),
     b=(1+flash*3)/(.58+.48*((x-m[0])**2+(y-m[1])**2+(z-m[2])**2));
    vs.push([...camera(x,y,z),data[k+3],data[k+4],.22+a*2.9+b*.36,.31+a*1.52+b*.72,.36+a*.59+b*1.14])
   }
   let poly=[];
   for(let j=0;j<3;j++){
    let a=vs[j],b=vs[(j+1)%3];if(a[2]>=.063)poly.push(a);
    if((a[2]>=.063)!==(b[2]>=.063)){
     let f=(.063-a[2])/(b[2]-a[2]);poly.push(a.map((u,k)=>u+(b[k]-u)*f))
    }
   }
   for(let a of poly){a[2]=1/a[2];a[0]=(.5+a[0]*focal*a[2]/width)*w;a[1]=(.5-a[1]*focal*a[2]/height)*h}
   for(let j=2;j<poly.length;j++)triangle(poly[0],poly[j-1],poly[j],data.subarray(i+5,i+8),data[i+9],data[i+8])
  }
  context.putImageData(img,0,0)
 }
}
