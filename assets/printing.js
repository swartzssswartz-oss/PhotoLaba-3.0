// Finishing operations run after development and before the mount and lab marks.
filmModule(function (root) {
 'use strict';
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const bands=[0,30,58,118,179,223,271,319];
 function hue(r,g,b,hi=Math.max(r,g,b),d=hi-Math.min(r,g,b)){
  if(!d)return 0;
  return ((hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360
 }
 function sample(d,x,y,w,h){
  const i=4*(clamp(y|0,0,h-1)*w+clamp(x|0,0,w-1));
  return [d[i],d[i+1],d[i+2]]
 }
 const touch=b=>b&&(b.h||b.s||b.l||b.d);
 function color(c,w,h,p){
  const ranges=(p.bands||[]).map((b,i)=>touch(b)?{...b,center:b.center??bands[i],span:b.width??[34,25,32,65,48,50,48,44][i]}:null).filter(Boolean);
  if(!ranges.length&&!p.green&&!p.yellow&&!p.roll)return;
  const im=c.getImageData(0,0,w,h),d=im.data;
  const guard=(p.guard??75)*.01;
  for(let i=0;i<d.length;i+=4){
   let r=d[i],g=d[i+1],b=d[i+2];
   const high=Math.max(r,g,b),low=Math.min(r,g,b),chroma=high-low;
   if(chroma>0&&(ranges.length||p.green||p.yellow)){
    const H=hue(r,g,b,high,chroma);
    const mask=1-guard*(1-clamp((chroma-3)/42))**2;
    let shift=0,sat=0,lum=0,density=0;
    for(const a of ranges){
     const dist=Math.abs(H-a.center);
     let t=1-Math.min(dist,360-dist)/a.span;
     if(t<=0)continue;
     t=t*t*(3-2*t)*mask;
     shift+=(a.h||0)*t;sat+=(a.s||0)*t;lum+=(a.l||0)*t;density+=(a.d||0)*t
    }
    sat-=((p.yellow||0)*clamp(1-Math.abs(H-56)/42)+(p.green||0)*clamp(1-Math.abs(H-114)/64))*mask;
    if(shift||sat||lum||density){
     const L=(high+low)/510;
     const value=clamp(L+(lum*.006-density*.0035)*Math.min(L,1-L)*2);
     const C=(1-Math.abs(2*value-1))*clamp(chroma/Math.max(.001,255-Math.abs(high+low-255))*(1+sat*.01+density*.003));
     const angle=((H+shift+360)%360)/60;
     const X=C*(1-Math.abs(angle%2-1)),m=value-C/2;
     r=255*(m+(angle<1||angle>=5?C:angle<2||angle>=4?X:0));
     g=255*(m+(angle<1?X:angle<3?C:angle<4?X:0));
     b=255*(m+(angle<2?0:angle<3?X:angle<5?C:X))
    }
   }
   if(p.roll){
    const peak=Math.max(r,g,b),knee=231-p.roll*.97;
    if(peak>knee){
     const k=(knee+(255-knee)*(1-Math.exp(-(peak-knee)/(255-knee))))/peak;
     r*=k;g*=k;b*=k
    }
   }
   d[i]=r;d[i+1]=g;d[i+2]=b;
  }
  c.putImageData(im,0,0)
 }
 function surface(w,h){const cv=FilmEngine.makeCanvas();cv.width=w;cv.height=h;return cv.getContext('2d',{willReadFrequently:true})}
 function light(c,w,h,p){
  if(!(p.scatter||p.neon||p.blackMist||p.whiteMist||p.ghost||p.flare))return;
  const k=Math.min(1,1240/Math.max(w,h)),W=Math.max(1,Math.round(w*k)),H=Math.max(1,Math.round(h*k));
  const z=Math.max(W,H)/1000;
  const gl=surface(W,H),soft=surface(W,H);
  gl.drawImage(c.canvas,0,0,W,H);
  const bright=gl.getImageData(0,0,W,H),d=bright.data;
  for(let i=0;i<d.length;i+=4){
   const R=d[i],G=d[i+1],B=d[i+2],hi=Math.max(R,G,B),L=.21*R+.72*G+.07*B;
   const mask=clamp((hi*.67+L*.33-(p.threshold??165))/Math.max(1,255-(p.threshold??165)));
   for(let j=0;j<3;j++)d[i+j]=mask*mask*(d[i+j]+(d[i+j]-L)*.8)
  }
  gl.putImageData(bright,0,0);
  c.save();c.scale(w/W,h/H);
  function layer(src,blur,alpha,mode='screen',hue=0){
   soft.clearRect(0,0,W,H);
   soft.filter='blur('+Math.max(.35,blur*z)+'px) hue-rotate('+hue+'deg)';
   soft.drawImage(src,0,0,W,H);soft.filter='none';
   c.globalCompositeOperation=mode;c.globalAlpha=clamp(alpha);c.drawImage(soft.canvas,0,0)
  }
  if(p.blackMist){
   layer(c.canvas,3,p.blackMist*.002,'source-over');
   layer(gl.canvas,9,p.blackMist*.005)
  }
  if(p.whiteMist){
   layer(c.canvas,12,p.whiteMist*.004);
   c.globalAlpha=p.whiteMist*.0013;c.fillStyle='#f1f1ef';c.fillRect(0,0,W,H)
  }
  if(p.scatter)layer(gl.canvas,p.radius??28,p.scatter*.01);
  if(p.neon){
   layer(gl.canvas,5,p.neon*.008,p.neon>60?'lighter':'screen',p.tint??36);
   layer(gl.canvas,18,p.neon*.005,'screen',p.tint??36)
  }
  if(p.ghost){
   // Reflected images of bright sources appear on the opposite side of the lens axis.
   const strength=p.ghost*.01;
   c.save();c.translate(W/2,H/2);c.globalCompositeOperation='screen';
   for(const [scale,blur,hue,alpha] of [[-.67,6,18,.29],[-.31,2,179,.22],[.51,16,-25,.24]]){
    c.save();c.scale(scale,scale);
    c.filter='blur('+Math.max(.5,blur*Math.max(w,h)/1000)+'px) hue-rotate('+hue+'deg)';
    c.globalAlpha=strength*alpha;c.drawImage(gl.canvas,-W/2,-H/2);c.restore()
   }
   c.restore()
  }
  if(p.flare){
   const a=(p.angle||0)*Math.PI/180,dx=Math.cos(a)*z,dy=Math.sin(a)*z;
   soft.clearRect(0,0,W,H);
   soft.globalCompositeOperation='lighter';
   // Repeated two-sided box passes elongate only the luminous parts.
   soft.drawImage(gl.canvas,0,0);
   for(let r=1;r<=64;r*=2){
    gl.clearRect(0,0,W,H);gl.drawImage(soft.canvas,0,0);
    soft.clearRect(0,0,W,H);soft.globalAlpha=.5;
    soft.drawImage(gl.canvas,dx*r,dy*r);soft.drawImage(gl.canvas,-dx*r,-dy*r)
   }
   c.globalCompositeOperation='screen';c.globalAlpha=p.flare*.009;c.drawImage(soft.canvas,0,0)
  }
  c.restore()
 }
 function wet(c,w,h,p){
  if(!p.wet)return;
  const k=Math.min(1,1200/Math.max(w,h)),W=Math.max(1,Math.round(w*k)),H=Math.max(1,Math.round(h*k));
  const t=surface(W,H);t.drawImage(c.canvas,0,0,W,H);
  const input=t.getImageData(0,0,W,H).data;
  const out=t.createImageData(W,H),d=out.data;
  let seed=7431;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let n=0;n<160;n++){
   const cx=rand()*W,cy=rand()*H,r=Math.max(2,Math.min(W,H)*(.004+.041*rand()**4)),ry=r*(1+rand()*.4);
   for(let j=Math.max(0,Math.floor(cy-ry));j<Math.min(H,cy+ry);j++)for(let i=Math.max(0,Math.floor(cx-r));i<Math.min(W,cx+r);i++){
    const u=(i-cx)/r,v=(j-cy)/ry,dist=u*u+v*v;if(dist>=1)continue;
    const l=4*(j*W+i),[R,G,B]=sample(input,cx-u*r*1.8,cy-v*ry*1.8,W,H);
    const rim=clamp((dist-.54)*2)*Math.max(0,v+u)*42+124*clamp(1-((u+.48)**2+(v+.57)**2)*37);
    d[l]=R+rim;d[l+1]=G+rim;d[l+2]=B+rim;d[l+3]=clamp((1-dist)*8)*p.wet*1.97
   }
  }
  t.putImageData(out,0,0);c.save();c.drawImage(t.canvas,0,0,w,h);c.restore()
 }
 function experiment(c,w,h,p){
  if(!(p.solar||p.register||p.repeat||p.bleach||p.uneven||p.glass||p.retake))return;
  const im=c.getImageData(0,0,w,h),d=im.data;
  const extra=p.secondary&&p.repeat?root.Studio?.second:null;
  const repeat=p.secondary&&!extra?0:p.repeat;
  let layer;
  if(extra){
   const scale=Math.max(w/extra.width,h/extra.height),s=surface(w,h);
   s.drawImage(extra,(w-extra.width*scale)/2,(h-extra.height*scale)/2,extra.width*scale,extra.height*scale);
   layer=s.getImageData(0,0,w,h).data;s.canvas.width=s.canvas.height=1
  }
  const offset=p.register||(repeat&&!extra)||p.glass||p.retake;
  const base=offset?d.slice():d;
  const length=Math.min(w,h),shift=Math.round((p.register||0)*.00025*length);
  const repeatX=(p.repeatX??7)*w*.01,repeatY=(p.repeatY??0)*h*.01;
  const noise=Archive.grain,local=p.solar||p.repeat||p.bleach;
  const cx=(p.cx??50)*w/100,cy=(p.cy??50)*h/100,r=(p.zone??42)*length/100;
  const retake=(p.retake||0)/100;
  const index=(x,y)=>4*(clamp(Math.round(y),0,h-1)*w+clamp(Math.round(x),0,w-1));
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   const u=x/w-.5,v=y/h-.5,rad=u*u+v*v;
   const a=x/length,b=y/length;
   const mask=local?clamp((1-((x-cx)**2+(y-cy)**2)/(r*r))*1.7):0;
   let sx=x,sy=y;
   if(retake){
    const zoom=1+retake*(.14*rad-.096+.036*v);
    sx=w*(.5+u*zoom-v*.012*retake);sy=h*(.5+v*zoom+u*.012*retake)
   }
   if(p.glass){
    const f=p.glass*length*.00006;
    sx+=f*(noise(a*92,b*92)+.55*Math.sin(b*103));sy+=f*noise(b*94,a*94)
   }
   const j=offset?index(sx,sy):i;
   const dupe=repeat?index(sx-repeatX,sy-repeatY):j;
   const irregular=p.uneven?p.uneven*(noise(a*5,b*5)*.28+noise(a*17,b*17)*.08+.19*Math.sin(a*19+b*4)):0;
   const grain=retake?noise(a*750,b*750)*retake*9:0;
   const solar=p.solar?mask*p.solar*.01*clamp((.2126*base[j]+.7152*base[j+1]+.0722*base[j+2]-(p.limit??138))/48):0;
   const bleach=p.bleach?mask*p.bleach*.01:0;
   for(let k=0;k<3;k++){
    let value=base[shift&&k!==1?index(sx+(1-k)*shift,sy)+k:j+k];
    if(repeat)value+=(255-value)*mask*repeat*.01*(layer||base)[dupe+k]/255;
    value+=solar*(255-2*value);
    if(bleach)value+=bleach*(238-8*k-value);
    if(retake)value+=retake*(11-value*(.09+.37*rad))+grain;
    d[i+k]=value+irregular*(1-k*.14)
   }
  }
  c.putImageData(im,0,0)
 }
 function render(c,w,h,p){
  if(!p)return;
  color(c,w,h,p);light(c,w,h,p);wet(c,w,h,p);experiment(c,w,h,p)
 }
 root.Printing={render,hue,bands};
});
