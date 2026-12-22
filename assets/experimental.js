filmModule(function (root) {
 const clamp=(x,l=0,h=255)=>Math.max(l,Math.min(h,x));
 const neutral=[0,64,128,191,255];
 const api=root.Experimental={neutral,render,mask,local,geometry:()=>JSON.stringify([state.rotation||0,state.cropRect||null])};
 function lut(points){
  const t=new Float32Array(256);
  if(!points||points.every((v,i)=>v===neutral[i])){for(let j=0;j<256;j++)t[j]=j;return t}
  // Monotone cubic interpolation avoids ringing on flat segments.
  const d=points.slice(1).map((v,i)=>(v-points[i])/(neutral[i+1]-neutral[i]));
  const m=points.map((v,i)=>i===0?d[0]:i===4?d[3]:d[i]*d[i-1]<=0?0:2*d[i]*d[i-1]/(d[i]+d[i-1]));
  for(let j=0;j<4;j++){
   const n=neutral[j+1]-neutral[j];
   for(let i=0;i<=n;i++){
    const x=i/n,y=1-x;
    t[i+neutral[j]]=clamp((1+2*x)*y*y*points[j]+x*x*(3-2*x)*points[j+1]+n*x*y*(y*m[j]-x*m[j+1]))
   }
  }
  return t
 }
 api.lut=lut;
 function mask(w,h,strokes){
  const out=new Float32Array(w*h),scratch=new Float32Array(w*h);
  for(const {points,size,ev,soft} of strokes){
   const R=Math.max(1,size*Math.min(w,h)/200),inner=R*(1-soft/100);
   const step=Math.max(1,R*.24);
   let left=w,right=-1,top=h,bottom=-1;
   function dab(X,Y){
    left=Math.min(left,Math.max(0,Math.floor(X-R)));right=Math.max(right,Math.min(w-1,Math.ceil(X+R)));
    top=Math.min(top,Math.max(0,Math.floor(Y-R)));bottom=Math.max(bottom,Math.min(h-1,Math.ceil(Y+R)));
    const x0=Math.max(0,Math.floor(X-R)),x1=Math.min(w-1,Math.ceil(X+R));
    for(let y=Math.max(0,Math.floor(Y-R));y<=Math.min(h-1,Y+R);y++)for(let x=x0;x<=x1;x++){
     const d=Math.sqrt((x-X)**2+(y-Y)**2);
     if(d>=R)continue;
     const t=clamp((R-d)/Math.max(.001,R-inner),0,1),f=t*t*(3-2*t),j=y*w+x;
     scratch[j]=Math.max(scratch[j],f);
    }
   }
   let x=points[0]*w,y=points[1]*h;dab(x,y);
   for(let j=2;j<points.length;j+=2){
    const dx=points[j]*w-x,dy=points[j+1]*h-y,N=Math.max(1,Math.ceil(Math.hypot(dx,dy)/step));
    for(let k=1;k<=N;k++)dab(x+k*dx/N,y+k*dy/N);
    x+=dx;y+=dy;
   }
   for(let row=top;row<=bottom;row++)for(let j=row*w+left;j<=row*w+right;j++)if(scratch[j]){
    out[j]=ev===0?out[j]*(1-scratch[j]):clamp(out[j]+ev*scratch[j],-3,3);
    scratch[j]=0;
   }
  }
  return out
 }
 function local(d,i,ev){
  const gain=Math.pow(2,ev);
  for(let j=i;j<i+3;j++){
   const t=d[j]/255;d[j]=255*t*gain/(1+t*(gain-1))
  }
 }
 function render(ctx,w,h,s,localBase=false){
  const scan=s.xScanner||0,copy=s.xCopy||0,print=s.xPrint||0,curve=s.xCurves;
  const paint=!localBase&&s.xGeometry===api.geometry()&&s.xStrokes?.length;
  if(!scan&&!curve&&!paint&&(localBase||(!copy&&!print)))return;
  const img=ctx.getImageData(0,0,w,h),d=img.data;
  const lines=[0,1,2,3].map(i=>lut(curve?.[i]));
  const tables=lines.slice(1).map(c=>c.map(v=>lines[0][Math.round(v)]));
  const power=s.xScanAmount/100;
  if(scan||curve){
   const Y=scan?new Uint8Array(w*h):null;
   if(scan)for(let i=0;i<Y.length;i++)Y[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];
   const radius=Math.max(1,Math.round(Math.min(w,h)/550));
   for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++,j++){
    const i=j*4;
    if(scan){
     const l=Y[j],t=l/255;
     const avg=(Y[j-Math.min(radius,x)]+Y[j+Math.min(radius,w-x-1)]+Y[j-Math.min(radius,y)*w]+Y[j+Math.min(radius,h-y-1)*w])*.25;
     const detail=clamp(l-avg,-28,28);
     const shift=scan===1?7-12*t+detail*.23:scan===2?12*Math.sin((t-.5)*Math.PI*2)+detail*.62:detail*.95+3-6*t;
     const sat=scan===1?-.08:scan===2?.16:.035;
     for(let k=0;k<3;k++){
      const bias=scan===1?(k-1)*2.6:scan===2?(1-k)*(t*9-4):0;
      d[i+k]+=power*(shift+(d[i+k]-l)*sat+bias)
     }
    }
    if(curve)for(let k=0;k<3;k++)d[i+k]=tables[k][d[i+k]]
   }
  }
  if(localBase){ctx.putImageData(img,0,0);return}
  if(paint){
   const factor=Math.min(1,1400/Math.max(w,h)),mw=Math.max(1,Math.round(w*factor)),mh=Math.max(1,Math.round(h*factor));
   const key=JSON.stringify([mw,mh,s.xStrokes]);
   if(api.key!==key){api.map=mask(mw,mh,s.xStrokes);api.key=key}
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const fx=x*(mw-1)/Math.max(1,w-1),fy=y*(mh-1)/Math.max(1,h-1),X=Math.floor(fx),Y=Math.floor(fy),u=fx-X,v=fy-Y;
    const j=Y*mw+X,r=X<mw-1?1:0,b=Y<mh-1?mw:0,M=api.map;
    const e=(M[j]*(1-u)+M[j+r]*u)*(1-v)+(M[j+b]*(1-u)+M[j+b+r]*u)*v;
    if(e)local(d,(y*w+x)*4,e)
   }
  }
  const amount=s.xDensity/100;
  const inks=[null,[[6,27,64],[21,84,138],[237,242,235]],[[26,14,11],[161,85,45],[253,230,193]],[[10,11,12],[116,116,116],[246,246,246]]];
  const palette=inks[print];
  if(copy||print)for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   let t=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/255;
   let seed=Math.imul(Math.floor(x*1600/w),374761393)^Math.imul(Math.floor(y*1600/h),668265263);
   seed=Math.imul(seed^(seed>>>13),1274126177);
   const noise=((seed^(seed>>>16))>>>0)/4294967296-.5;
   if(copy){
    const score=t-s.xThreshold/100+noise*s.xToner*.003;
    const dots=copy===2?.19*(Math.cos(x*2*Math.PI*88/Math.min(w,h))+Math.cos(y*2*Math.PI*88/Math.min(w,h))):0;
    t=clamp((score+dots)*(copy===2?12:7)+.5,0,1);
    const paper=12+232*t+noise*s.xToner*.23;
    for(let k=0;k<3;k++)d[i+k]+=(paper-d[i+k])*s.xCopyAmount/100;
    t=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/255
   }
   if(print){
    t=clamp(.5+(t-.5)*(1+s.xContrast/100)+noise*.018,0,1);
    if(print===2)t=Math.pow(t,1.31);
    const q=t<.5?0:1,a=t*2-q;
    for(let k=0;k<3;k++)d[i+k]+=amount*(palette[q][k]*(1-a)+palette[q+1][k]*a-d[i+k])
   }
  }
  ctx.putImageData(img,0,0)
 }
});
