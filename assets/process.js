(()=>{
'use strict';
const {clamp,response}=Optics;
const cache=new Map();
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})
}
function shape(m,w,h){
 if(!m.points?.length)return null;
 const key=JSON.stringify([m.type,w,h,m.points,m.breaks,m.size,m.soft]);
 if(cache.has(key))return cache.get(key);
 const c=surface(w,h),pts=m.points.map(([x,y])=>[x*w,y*h]),a=pts[0],b=pts.at(-1);
 const d=Math.hypot(a[0]-b[0],a[1]-b[1])||1;
 if(m.type==='Линия'||m.type==='Круг'){
  const g=m.type==='Линия'?c.createLinearGradient(...a,...b):c.createRadialGradient(...a,0,...a,d);
  g.addColorStop(0,'white');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,w,h)
 }else{
  c.lineJoin=c.lineCap='round';c.lineWidth=m.size*Math.min(w,h)/100;
  if(m.soft)c.filter='blur('+m.soft*Math.min(w,h)/1500+'px)';
  c.beginPath();c.moveTo(...a);
  const breaks=new Set(m.breaks);pts.forEach((pt,i)=>breaks.has(i)?c.moveTo(...pt):c.lineTo(...pt));
  if(m.type==='Полигон')c.fill();else c.stroke()
 }
 const data=c.getImageData(0,0,w,h).data;
 if(w*h<3000000){if(cache.size>=5)cache.delete(cache.keys().next().value);cache.set(key,data)}
 return data
}
function layers(ctx,w,h,s,overlay=-1){
 if(!s.layers.length&&!Object.keys(s.film).length)return;
 const image=ctx.getImageData(0,0,w,h),d=image.data;
 if(Object.keys(s.film).length){
  const apply=response(s.film);for(let i=0;i<d.length;i+=4)apply(d,i,1)
 }
 let prev;
 for(const [idx,m] of s.layers.entries()){
  const mask=shape(m,w,h),fn=response(m.film),col=m.color.match(/\w\w/g).map(x=>parseInt(x,16));
  const next=new Uint8Array(w*h);
  for(let i=0,j=0;i<d.length;i+=4,j++){
   let v=(mask?.[i+3]||0)/255;
   if(m.type==='Яркость')v=clamp(1-Math.abs((d[i]*.21+d[i+1]*.72+d[i+2]*.07)/2.55-m.center)/m.range);
   if(m.type==='Цвет')v=clamp(1-Math.hypot(d[i]-col[0],d[i+1]-col[1],d[i+2]-col[2])/(m.range*4.42));
   if(m.inverse)v=1-v;
   if(m.intersect&&prev)v*=prev[j]/255;
   next[j]=v*255;
   if(m.on&&v)fn(d,i,v*m.opacity/100);
   if(idx===overlay){d[i]+=v*(255-d[i])*.6;d[i+1]*=1-v*.6;d[i+2]*=1-v*.4}
  }
  prev=next
 }
 ctx.putImageData(image,0,0);
 if(s.film.bloom){ctx.save();ctx.filter='blur('+Math.max(1,w*.008)+'px)';ctx.globalAlpha=s.film.bloom/180;ctx.globalCompositeOperation='screen';ctx.drawImage(ctx.canvas,0,0);ctx.restore()}
}
function geometry(ctx,w,h,p){
 if(!p.mode||!p.amount)return;
 const src=ctx.getImageData(0,0,w,h).data,out=ctx.createImageData(w,h),d=out.data;
 const k=p.amount*.01,X=p.x*.01,Y=p.y*.01,r=p.radius*.01;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  let u=x/w,v=y/h;
  const dx=u-X,dy=v-Y,q=clamp(1-Math.hypot(dx,dy)/r);
  switch(p.mode){
   case 'Разрыв':if(dx>0)v+=k*dy*.65;else u+=k*dy*.3;break;
   case 'Повтор':if(Math.abs(dx)<r)u=X+((dx+r)*p.count%(2*r)-r)/p.count;break;
   case 'Пустота':u=X+dx*(1-.96*k*clamp(1-Math.abs(dx)/r));break;
   case 'Линза':u-=dx*q*k*2;v-=dy*q*k*2;break;
   case 'Сдвиг':if(Math.max(Math.abs(dx),Math.abs(dy))<r){u-=k*.26;v+=k*.1}break;
   case 'Симметрия':if(dx>0)u-=2*dx*k;break;
   case 'Петля':if(q>0){const a=q*k*6.283*p.count/3;u=X+dx*Math.cos(a)-dy*Math.sin(a);v=Y+dx*Math.sin(a)+dy*Math.cos(a)}break
  }
  const j=4*((clamp(v*h,0,h-1)|0)*w+(clamp(u*w,0,w-1)|0)),t=p.mode==='Повтор'?k:1;
  for(let c=0;c<3;c++)d[i+c]=src[i+c]+(src[j+c]-src[i+c])*t;
  d[i+3]=255
 }
 ctx.putImageData(out,0,0)
}
function time(ctx,w,h,p,images){
 if(!images.length||!p.mode||!p.amount)return;
 const c=surface(w,h),n=images.length+1;
 c.drawImage(ctx.canvas,0,0);
 images.forEach((im,i)=>{
  const k=Math.max(w/im.width,h/im.height),W=im.width*k,H=im.height*k;
  c.save();
  if(p.mode==='Щель'||p.mode==='Дни'){
   const stripes=p.mode==='Дни'?1:p.count;
   for(let j=0;j<stripes;j++)c.rect(Math.floor(w*(j*n+i+1)/(n*stripes)),0,Math.ceil(w/(n*stripes)),h);
   c.clip()
  }else if(p.mode==='Силуэты')c.globalCompositeOperation='lighten';
  else if(p.mode==='Мультиэкспозиция')c.globalCompositeOperation='screen';
  else c.globalAlpha=p.mode==='Последовательно'?.5:1/(i+2);
  c.drawImage(im,(w-W)/2,(h-H)/2,W,H);c.restore()
 });
 ctx.save();ctx.globalAlpha=p.amount/100;ctx.drawImage(c.canvas,0,0);ctx.restore()
}
function paper(ctx,w,h,p){
 if(!p.mode||!p.amount)return;
 const k=p.amount/100;
 if(p.mode==='Пересъёмка'){
  const c=surface(w,h);c.drawImage(ctx.canvas,0,0);
  ctx.save();ctx.fillStyle='#eeeae4';ctx.fillRect(0,0,w,h);ctx.translate(w/2,h/2);ctx.rotate(k*.035);ctx.scale(1-.12*k,1-.12*k);ctx.filter='blur('+w*.00065*k+'px) contrast(90%)';ctx.drawImage(c.canvas,-w/2,-h/2);ctx.restore();return
 }
 const img=ctx.getImageData(0,0,w,h),d=img.data;
 let seed=p.seed|0;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const cells=Array.from({length:28},()=>[rnd(),rnd(),rnd()*.14+.02]);
 const src=p.mode==='Мокрая бумага'?d.slice():null;
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  const u=x/w,v=y/h,l=.21*d[i]+.72*d[i+1]+.07*d[i+2],noise=rnd()-.5;
  let z=0;
  if(p.mode==='Химия')for(const [a,b,r] of cells)z=Math.max(z,1-((u-a)**2+(v-b)**2)/(r*r));
  if(p.mode==='Ретикуляция'){
   const a=u*290+Math.sin(v*163)+noise,b=v*290+Math.sin(u*226);
   z=Math.abs(Math.sin(a)+Math.cos(b)+.55*Math.sin(a+b))<.18?-56:noise*36
  }
  if(p.mode==='Ксерокс'){
   z=l;for(let t=0;t<p.count;t++)z=clamp((z-128)*1.42+128+(rnd()-.5)*49,8,249)
  }
  for(let j=0;j<3;j++){
   const t=d[i+j];let value=t;
   switch(p.mode){
    case 'Химия':value+=clamp(z*2+noise*.15)*([226,158,92][j]-t+noise*120);break;
    case 'Ретикуляция':value+=z;break;
    case 'Мокрая бумага':value=src[(clamp(y+Math.round(Math.sin(u*62+Math.sin(v*41))*h*.006),0,h-1)*w+x)*4+j]*.93+13+noise*17;break;
    case 'Засветка':value+=(255-t)*[1,.42,.12][j]*Math.exp(-Math.abs(u-p.x*.01)*7);break;
    case 'Красители':value=t*[.92,.77,.58][j]+[30,39,51][j];break;
    case 'Контакт':value=clamp(242-1.1*l,12,243)+noise*11;break;
    case 'Ксерокс':value=z;break
   }
   d[i+j]+=k*(value-t)
  }
 }
 ctx.putImageData(img,0,0)
}
window.ProcessLab={layers,geometry,time,paper,surface}
})();
