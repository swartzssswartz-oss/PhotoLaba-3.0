// Corrections operate on the cropped source, before stock response and synthetic grain.
filmModule(function (root) {
'use strict';
const limit=(x,a,b)=>x<a?a:x>b?b:x;
function project(d,w,h,s){
 const k=s.lensDistortion*.003,ax=s.lensHorizontal*.0023,ay=s.lensVertical*.0023;
 if(!k&&!ax&&!ay)return;
 const source=d.slice(),cx=(w-1)/2,cy=(h-1)/2;
 const aspect=w*w/(w*w+h*h);
 // Fit the inverse projection to avoid transparent triangles or mirrored borders.
 const fit=(1-Math.abs(ax)-Math.abs(ay))/(1+Math.max(0,k));
 for(let y=0,i=0;y<h;y++){
  const v=(y-cy)/(cy||1);
  for(let x=0;x<w;x++,i+=4){
   const u=(x-cx)/(cx||1);
   const m=fit*(1+k*(aspect*u*u+(1-aspect)*v*v))/(1+ax*u+ay*v);
   const fx=limit(cx*(1+u*m),0,w-1),fy=limit(cy*(1+v*m),0,h-1);
   const X=fx|0,Y=fy|0,a=fx-X,b=fy-Y;
   const j=4*(Y*w+X),right=X<w-1?4:0,down=Y<h-1?w*4:0;
   for(let c=0;c<4;c++){
    const q=j+c;
    d[i+c]=(1-b)*(source[q]*(1-a)+source[q+right]*a)+b*(source[q+down]*(1-a)+source[q+down+right]*a)
   }
  }
 }
}
// Sliding box with replicated edges. Buffers are reused within each render.
function blur(src,tmp,out,w,h,r){
 const inv=1/(2*r+1);
 for(let y=0;y<h;y++){
  const start=y*w,end=start+w-1;
  let sum=src[start]*(r+1);
  for(let j=1;j<=r;j++)sum+=src[Math.min(end,start+j)];
  for(let i=start;i<=end;i++){
   tmp[i]=sum*inv;
   sum+=src[Math.min(end,i+r+1)]-src[Math.max(start,i-r)]
  }
 }
 const sums=new Float64Array(w);
 for(let x=0;x<w;x++)sums[x]=tmp[x]*(r+1);
 for(let j=1;j<=r;j++){
  const base=Math.min(j,h-1)*w;
  for(let x=0;x<w;x++)sums[x]+=tmp[base+x]
 }
 for(let y=0;y<h;y++){
  const before=Math.max(0,y-r)*w,after=Math.min(h-1,y+r+1)*w;
  for(let x=0;x<w;x++){
   out[y*w+x]=sums[x]*inv;
   sums[x]+=tmp[after+x]-tmp[before+x]
  }
 }
}
function render(d,w,h,s){
 project(d,w,h,s);
 if(!(s.lensNoise||s.lensColorNoise||s.lensDehaze||s.lensTexture||s.lensClarity||s.lensSharp||s.lensSoft||s.lensDiffusion))return;
 const n=w*h,scale=Math.max(w,h)/2400;
 const luma=new Uint8ClampedArray(n),low=new Float32Array(n),tmp=new Float32Array(n);
 function luminance(){
  for(let j=0,i=0;j<n;j++,i+=4)luma[j]=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]
 }
 function smooth(radius,twice=false){
  const r=Math.max(1,Math.round(radius*scale));
  blur(luma,tmp,low,w,h,r);
  if(twice)blur(low,tmp,low,w,h,r)
 }
 luminance();
 if(s.lensNoise||s.lensColorNoise){
  const yn=s.lensNoise/100,cn=s.lensColorNoise/100;
  smooth(1.7);
  // Suppress chroma on the two colour-difference planes, preserving luminance.
  if(cn){
   const plane=new Float32Array(n),avg=new Float32Array(n);
   for(const k of [0,2]){
    for(let j=0;j<n;j++)plane[j]=d[4*j+k]-luma[j];
    blur(plane,tmp,avg,w,h,Math.max(1,Math.round(scale*3)));
    for(let j=0;j<n;j++){
     const edge=(luma[j]-low[j])/26;
     d[j*4+k]+=cn*(avg[j]-plane[j])/(1+edge*edge)
    }
   }
  }
  for(let j=0,i=0;j<n;j++,i+=4){
   const delta=low[j]-luma[j],shift=yn*delta/(1+(delta/(6+yn*24))**2);
   if(cn)d[i+1]=(luma[j]-.2126*d[i]-.0722*d[i+2])/.7152;
   for(let c=0;c<3;c++)d[i+c]+=shift
  }
  luminance()
 }
 if(s.lensDehaze){
  // Local haze estimate from the dark channel with a highlight guard.
  const dark=new Uint8Array(n);
  for(let j=0,i=0;j<n;j++,i+=4)dark[j]=Math.min(d[i],d[i+1],d[i+2]);
  blur(dark,tmp,low,w,h,Math.max(2,Math.round(26*scale)));
  blur(low,tmp,low,w,h,Math.max(1,Math.round(14*scale)));
  for(let j=0,i=0;j<n;j++,i+=4){
   const fog=Math.min(.65,low[j]/285)*(s.lensDehaze/100)*(1-(luma[j]/255)**4);
   for(let c=0;c<3;c++)d[i+c]=(d[i+c]-fog*244)/(1-fog)
  }
  luminance()
 }
 function detail(amount,radius,mode){
  if(!amount)return;
  smooth(radius,true);
  for(let j=0,i=0;j<n;j++,i+=4){
   const delta=luma[j]-low[j];let weight=1;
   if(mode==='texture'){
    weight=1/(1+(delta/26)**2)
   }else{
    const u=luma[j]/255;weight=4*u*(1-u)
   }
   const shift=amount*delta*weight;
   d[i]+=shift;d[i+1]+=shift;d[i+2]+=shift
  }
  luminance()
 }
 detail(s.lensClarity*.009,19,'clarity');
 detail(s.lensTexture*.014,3.3,'texture');
 // Fractional radius changes the result even in a small preview.
 const sharpRadius=s.lensRadius*scale;
 const r=Math.max(1,Math.floor(sharpRadius)),frac=Math.max(0,sharpRadius-r);
 if(s.lensSharp){
  const sharp=s.lensSharp*.012*Math.min(1,sharpRadius);
  blur(luma,tmp,low,w,h,r);
  if(frac){
   const next=new Float32Array(n);
   blur(luma,tmp,next,w,h,r+1);
   for(let j=0;j<n;j++)low[j]+=frac*(next[j]-low[j])
  }
  const threshold=s.lensMask*.32;
  for(let j=0,i=0;j<n;j++,i+=4){
   const delta=luma[j]-low[j],weight=threshold?limit((Math.abs(delta)-threshold*.4)/(threshold+.1),0,1):1;
   const shift=delta*sharp*weight;
   d[i]+=shift;d[i+1]+=shift;d[i+2]+=shift
  }
  luminance()
 }
 if(s.lensSoft||s.lensDiffusion){
  const channel=new Uint8ClampedArray(n);
  for(let c=0;c<3;c++){
   if(s.lensSoft){
    for(let j=0;j<n;j++)channel[j]=d[4*j+c];
    const r=Math.max(1,Math.round(scale*6));
    blur(channel,tmp,low,w,h,r);blur(low,tmp,low,w,h,r);
    for(let j=0;j<n;j++)d[4*j+c]+=(low[j]-d[4*j+c])*s.lensSoft*.008
   }
   if(s.lensDiffusion){
    const radius=Math.max(1,Math.round(scale*s.lensSpread));
    for(let j=0;j<n;j++)channel[j]=d[4*j+c]*limit((luma[j]-120)/110,0,1);
    blur(channel,tmp,low,w,h,radius);blur(low,tmp,low,w,h,radius);
    for(let j=0;j<n;j++){
     const i=j*4+c;
     d[i]+=s.lensDiffusion*.006*low[j]*(1-d[i]/255)
    }
   }
  }
 }
}
FilmEngine.Lens={render};
});
