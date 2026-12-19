/* СВЕМА ЛАБ · следы проявки и хранения. Координаты в единицах скана 1800 px. */
(function(root){
 const E=root.FilmEngine, tau=Math.PI*2;
 const clamp=x=>Math.min(1,Math.max(0,x));
 function random(seed){
  let s=seed>>>0;
  return ()=>{s=(s+0x6d2b79f5)|0;let a=Math.imul(s^(s>>>15),s|1);a^=a+Math.imul(a^(a>>>7),a|61);return ((a^(a>>>14))>>>0)/4294967296};
 }
 // A single cached, warped cell network gives fine cracks at every preview scale.
 let network;
 function crazing(w,h,seed){
  const W=Math.round(w),H=Math.round(h),key=[W,H,seed].join('/');
  if(network?.key===key)return network.map;
  const map=document.createElement('canvas');map.width=W;map.height=H;
  const ctx=map.getContext('2d'),img=ctx.createImageData(W,H),d=img.data,r=random(seed);
  const pitch=15,cols=Math.ceil(W/pitch)+6,rows=Math.ceil(H/pitch)+6;
  const pts=new Float32Array(cols*rows*2);
  for(let i=0;i<cols*rows;i++){
   pts[2*i]=(i%cols-2.95+.9*r())*pitch;
   pts[2*i+1]=(Math.floor(i/cols)-2.95+.9*r())*pitch;
  }
  const warp=E.Noise.makeFractalField(W,H,18,seed+7,3),warp2=E.Noise.makeFractalField(W,H,15,seed+55,3);
  const patches=E.Noise.makeFractalField(W,H,175,seed+19,4);
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
   const k=clamp(.36+1.45*patches(x,y));if(!k)continue;
   const u=x+warp(x,y)*6,v=y+warp2(x,y)*6;
   const at=(Math.floor(v/pitch)+3)*cols+Math.floor(u/pitch)+3;
   let a=1e9,b=1e9;
   for(let j=-cols;j<=cols;j+=cols)for(let t=-1;t<=1;t++){
    const z=2*(at+j+t),dx=pts[z]-u,dy=pts[z+1]-v,dist=dx*dx+dy*dy;
    if(dist<a){b=a;a=dist}else if(dist<b)b=dist;
   }
   const edge=Math.sqrt(b)-Math.sqrt(a);
   if(edge>3.8)continue;
   const light=edge>1.45;
   d[i]=d[i+1]=d[i+2]=light?247:12;
   d[i+3]=k*(light?42*(3.8-edge)/2.35:144*(1-edge/1.45))*(.55+.45*r());
  }
  ctx.putImageData(img,0,0);network={map,key};return map;
 }
 function render(c,width,height,s,ref,age=0,uneven=0){
  const amt=k=>clamp((Number(s[k])||0)/100);
  const dust=amt('dust'),scratch=amt('scratches'),wound=amt('damage'),stain=amt('spots'),
    density=amt('unevenDensity'),leak=amt('leak'),drag=amt('bromide'),cracks=clamp(amt('reticulation')+age*.24);
  if(!(dust||scratch||wound||stain||density||leak||drag||cracks))return;
  const scale=Math.max(width,height)/1800,w=width/scale,h=height/scale;
  const seed=Math.floor(Number(s.defectSeed)||54321);
  const stream=k=>random(seed^Math.imul(k,0x9e3779b9));
  const mask=s.maskDefects,masked=mask&&mask.target!=='all';
  const src=masked?(ref||c.getImageData(0,0,width,height)):null;
  function layer(mode,alpha,draw){
   c.save();c.globalCompositeOperation=mode;c.globalAlpha=clamp(alpha);draw();c.restore();
  }
  function wash(x,y,rx,ry,angle,stops,alpha,mode='screen'){
   layer(mode,alpha,()=>{
    c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    stops.forEach(([p,color])=>g.addColorStop(p,color));c.fillStyle=g;c.fillRect(-1,-1,2,2);
   });
  }
  function fieldMap(cell,offset,octaves){
   const f=E.Noise.makeFractalField(w,h,cell,seed+offset,octaves);
   const cv=document.createElement('canvas');cv.width=Math.ceil(w/3);cv.height=Math.ceil(h/3);
   const a=cv.getContext('2d'),im=a.createImageData(cv.width,cv.height);
   for(let y=0,i=0;y<cv.height;y++)for(let x=0;x<cv.width;x++,i+=4){
    const z=f(x*3,y*3);im.data[i]=im.data[i+1]=im.data[i+2]=127.5+z*155;im.data[i+3]=255;
   }
   a.putImageData(im,0,0);return cv;
  }
  c.save();c.setTransform(scale,0,0,scale,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;
  if(density){
   const m=fieldMap(350,401,6);
   layer('overlay',density*.95,()=>c.drawImage(m,0,0,w,h));
   layer('source-over',density*.14,()=>c.drawImage(m,0,0,w,h));
  }
  // Uneven developer flow from the film edge, with a soft core and a darker tail.
  if(drag){
   const r=stream(1),pitch=w/17;
   for(let i=0;i<17;i++){
    const x=(i+.14+r()*.76)*pitch,span=pitch*(.22+r()*.59),len=h*(.08+r()**1.7*.78);
    if(r()<.24)continue;
    const alpha=drag*(.12+.73*r()**1.5)*(1+uneven*.25);
    wash(x,0,span,len,(r()-.5)*.019,[[0,'#211d19'],[.33,'#433d3480'],[1,'#58493500']],alpha*.78,'multiply');
    wash(x-span*.38,-len*.08,span*.79,len*.92,0,[[0,'#fff8e7'],[.28,'#eee5cd77'],[1,'#ded0a900']],alpha*.66);
   }
  }
  if(cracks)layer('source-over',cracks,()=>c.drawImage(crazing(w,h,seed+763),0,0,w,h));
  // A closed radial contour with correlated displacement, used for residue and chips.
  function outline(r,n,jitter){
   const p=Array.from({length:8},()=>r()-.5),arr=[];
   for(let i=0;i<n;i++){
    const a=i/n*tau,k=i/n*8,b=Math.floor(k),t=k-b;
    const radius=1+jitter*((1-t)*p[b]+t*p[(b+1)%8]+(r()-.5)*.2);
    arr.push([Math.cos(a)*radius,Math.sin(a)*radius]);
   }return arr;
  }
  function path(points,rx,ry,ratio=1){
   c.beginPath();for(const [x,y] of points)c.lineTo(x*rx*ratio,y*ry*ratio);c.closePath();
  }
  if(stain){
   const r=stream(2);
   for(let i=0;i<Math.ceil(stain*14);i++){
    const x=r()*w,y=r()*h,rx=9+Math.pow(r(),2)*83,ry=rx*(.5+r()*.68);
    const points=outline(r,128,.79),opacity=Math.sqrt(stain)*(.22+r()*.52),warm=r()>.35;
    c.save();c.translate(x,y);c.rotate(r()*tau);
    c.fillStyle=warm?'#986344':'#514c43';c.strokeStyle=warm?'#694328':'#403e34';
    layer('multiply',opacity*.15,()=>{path(points,rx,ry);c.fill()});
    for(let j=0;j<8;j++)layer('multiply',opacity*(.13-j*.012),()=>{
     path(points,rx,ry,1-j*.009);c.lineWidth=.7+j*.22;c.stroke()
    });
    layer('screen',opacity*.24,()=>{path(points,rx,ry,1.018);c.strokeStyle='#f1e8d6';c.lineWidth=1.3;c.stroke()});
    c.restore();
   }
  }
  if(wound){
   const r=stream(3);
   for(let i=0;i<Math.ceil(wound*18);i++){
    const rad=2+Math.pow(r(),2.7)*34,x=r()<.58?(r()<.5?r()*.065:1-r()*.065)*w:r()*w,y=r()*h;
    const light=r()>.3;
    c.save();c.translate(x,y);c.rotate(tau*r());
    for(let j=0;j<56;j++){
     const a=tau*r(),d=rad*r(),size=j===0?rad*.78:rad*(.023+.34*r()**4);
     c.save();if(j)c.translate(Math.cos(a)*d*1.45,Math.sin(a)*d*.86);
     const p=outline(r,j?18:100,1.3);path(p,size,size*.67);
     c.globalAlpha=(j?.28+.61*r():.24)*Math.sqrt(wound);
     c.strokeStyle=light?'#332b21':'#cdbca1';c.lineWidth=j?.45:1.4;c.stroke();
     c.fillStyle=light?'#f4ebd7':'#2b2824';c.fill();
     if(!j){
      c.clip();
      for(let k=0;k<Math.ceil(size*4);k++){
       const dx=size*(r()-.5)*2,dy=size*(r()-.5)*1.45;
       c.globalAlpha=(.07+r()*.21)*wound;
       c.beginPath();c.ellipse(dx,dy,.5+r()*size*.27,.4+r()*size*.09,r()*tau,0,tau);c.fill();
      }
     }
     c.restore();
    }c.restore();
   }
  }
  if(leak){
   const r=stream(4),flip=r()<.5,top=r()<.5;
   c.save();c.translate(flip?w:0,top?h:0);c.scale(flip?-1:1,top?-1:1);
   const y=h*(.08+r()*.76),rx=w*(.22+r()*.29),slope=(r()-.5)*.3;
   wash(-rx*.12,y,rx*1.4,h*.91,slope,[[0,'#ff481e'],[.3,'#ff270db5'],[.64,'#be081c54'],[1,'#7f001b00']],leak*.94);
   wash(0,y,rx*.49,h*.55,slope,[[0,'#fffcd9'],[.2,'#ffcd69de'],[.59,'#ff6e2260'],[1,'#ff330000']],leak);
   wash(0,y,rx*.08,h*.84,0,[[0,'#ffefc9'],[.42,'#ffa7558c'],[1,'#ff530000']],leak*.85);
   wash(rx*.095,y+h*.17,rx*.23,h*.28,slope,[[0,'#ffbe82'],[1,'#fb220000']],leak*.35);
   c.restore();
  }
  if(scratch){
   const r=stream(5);c.lineCap='round';
   for(let i=0;i<Math.ceil(scratch*14);i++){
    const x=r()*w,start=r()*.78*h,reach=h*(.06+.94*r()**2),end=Math.min(h,start+reach);
    const from=i%4?start:0,to=i%4?end:h,thick=.55+r()**2*1.78,drift=(r()-.5)*7;
    const bright=r()>.28,base=(.39+r()*.56)*Math.sqrt(scratch),phase=r()*tau;
    const n=Math.max(6,Math.round((to-from)/8));
    let px=x,py=from,pressure=r();
    for(let j=1;j<=n;j++){
     const t=j/n,nx=x+drift*t+.63*Math.sin(phase+t*7)+.35*(r()-.5),ny=from+t*(to-from);
     pressure=clamp(pressure+(r()-.49)*.29);
     c.globalAlpha=base*(.17+pressure*.83)*Math.min(1,t*12,(1-t)*14+.1);
     c.strokeStyle=bright?'#fff9eb':'#141415';c.lineWidth=thick*(.35+pressure);
     c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();px=nx;py=ny;
    }
   }
  }
  if(dust){
   const r=stream(6),count=Math.ceil(dust*w*h/2400);
   for(let i=0;i<count;i++){
    const x=r()*w,y=r()*h,rad=.37+2.65*r()**5,bright=r()>.34;
    c.save();c.translate(x,y);c.rotate(tau*r());c.globalAlpha=(.32+.65*r())*(.48+.52*Math.sqrt(dust));
    c.fillStyle=c.strokeStyle=bright?'#fffdf4':'#171717';
    if(r()<.035){
     const len=5+r()**2*34;c.lineWidth=.55+r()*.83;c.beginPath();c.moveTo(0,0);
     c.bezierCurveTo(len*.36,-len*.24,len*.72,(r()-.5)*len,len,len*.25);c.stroke();
    }else{
     path(outline(r,10,.88),rad,rad*(.38+.67*r()));c.fill();
    }
    c.restore();
   }
  }
  c.restore();
  // Blend the complete exposure through the same mask, including leak and edge drag.
  if(masked){
   const out=c.getImageData(0,0,width,height),d=out.data,b=src.data;
   for(let y=0,i=0;y<height;y++)for(let x=0;x<width;x++,i+=4){
    const a=E.Masks.getWeight(mask,(.299*b[i]+.587*b[i+1]+.114*b[i+2])/255,x,y,width,height);
    for(let j=i;j<i+4;j++)d[j]=b[j]+a*(d[j]-b[j]);
   }
   c.putImageData(out,0,0);
  }
 }
 E.Defects={render};
})(globalThis);
