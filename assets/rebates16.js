(() => {
 const api=window.Rebates={ready:0,draw};
 const textures={};
 const stocks={
  mono16:['PAN   135','B&W',0],gate135:['SVEMA   •   135','135 / 36',1],
  svema:['СВЕМА','ГОСТ 64-85',1],orwo:['ORWO','SAFETY FILM',2],
  tasma:['ТАСМА','КАЗАНЬ',3],silver:['PAN','135 / 36',0],
  cine:['SVEMA LAB','ECN 52',4],half:['HALF','18 × 24',1],
  strip35:['135','36',0],gate16:['16','',1]
 };
 const make=(w,h)=>{const t=document.createElement('canvas');t.width=w;t.height=h;return t};
 const cache=new WeakMap();
 function gray(texture){
  if(!texture)return texture;
  if(cache.has(texture))return cache.get(texture);
  const t=make(texture.width,texture.height),c=t.getContext('2d');
  c.drawImage(texture,0,0);
  const p=c.getImageData(0,0,t.width,t.height),d=p.data;
  for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=d[i]*.27+d[i+1]*.62+d[i+2]*.11;
  c.putImageData(p,0,0);cache.set(texture,t);return t;
 }
 function tone(color){
  if(!/^#[a-f0-9]{6,8}$/i.test(color))return color;
  const n=parseInt(color.slice(1,7),16);
  const v=Math.round((n>>16)*.27+((n>>8)&255)*.62+(n&255)*.11).toString(16).padStart(2,'0');
  return '#'+v.repeat(3)+color.slice(7)
 }
 function mark(c,x,y,w,h,color,weight){
  if(!Traces.parts?.[1])return;
  const t=make(768,90),g=t.getContext('2d');g.drawImage(Traces.parts[1],0,0,768,90);
  g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,768,90);
  c.save();c.translate(x,y);
  for(const len of [w,h,w,h]){
   c.drawImage(t,-weight,-weight,len+weight*2,weight*2);
   c.translate(len,0);c.rotate(Math.PI/2);
  }c.restore()
 }
 function artwork(target,src,s,info,max,render){
  if(!s.monoBorder)return render(target,src,s,info,max);
  const t=make(1,1),inner=render(t,src,s,info,max);
  const b=draw(target,t,{...s,frame:'mono16',holeTone:'light'},info,max);
  const kx=b.w/t.width,ky=b.h/t.height;
  return {x:b.x+inner.x*kx,y:b.y+inner.y*ky,w:inner.w*kx,h:inner.h*ky}
 }
 Object.assign(api,{gray,tone,mark,artwork,rail:()=>textures.silver?.[0]});

 function prepare(url,warm){
  const im=new Image();
  im.onload=()=>{
   const t=make(1536,1024),c=t.getContext('2d');
   c.drawImage(im,0,0);
   const p=c.getImageData(0,0,1536,1024),d=p.data;
   for(let y=0;y<1024;y++)for(let x=0;x<1536;x++){
    const i=(y*1536+x)*4;
    const l=.27*d[i]+.62*d[i+1]+.11*d[i+2];
    const inside=warm?(x>36&&x<1496&&y>170&&y<860):(x>6&&x<1528&&y>173&&y<862);

    if(inside)d[i+3]=255;
    const v=inside?Math.min(l,32):l;
    d[i]=d[i+1]=d[i+2]=v;
   }
   c.putImageData(p,0,0);
   const dark=make(1536,1024),dc=dark.getContext('2d');
   for(let y=0;y<1024;y++){
    if(y>=144&&y<885)continue;
    for(let x=0;x<1536;x++){
     const i=(y*1536+x)*4,v=d[i];
     if(v>74)d[i]=d[i+1]=d[i+2]=Math.max(4,110-v*.42);
    }
   }
   dc.putImageData(p,0,0);
   textures[warm?'warm':'silver']=[t,dark];api.ready++;
   if(window.refreshPassport){refreshPassport();if(sourceImg)requestRender()}
  };im.src=url;
 }
 prepare(window.silver16,false);prepare(window.base16,true);
 function draw(target,src,s,info,max){
  const id=s.frame,stock=stocks[id]||stocks.gate135;
  const half=id==='half',single=id==='gate16',mono=stock[2]===0;
  const warm=half||single||id==='orwo'||id==='tasma';
  const vertical=single|| (half?src.width>=src.height:src.height>src.width);
  const w=vertical?src.height:src.width,h=vertical?src.width:src.height;
  const full=id==='gate135'||id==='mono16'||!stocks[id];
  const count=single?3:half?4:8;
  const iw=count*190,side=full?46:warm?48:18,top=warm?189:194,foot=single?22:warm?181:179;
  const u=w/iw,ih=h/u,W=iw+2*side,H=ih+top+foot;
  const scale=Math.min(u,max/Math.max(W,H));
  target.width=Math.max(1,Math.round((vertical?H:W)*scale));target.height=Math.max(1,Math.round((vertical?W:H)*scale));
  const sx=target.width/(vertical?H:W),sy=target.height/(vertical?W:H);
  const c=target.getContext('2d');c.save();c.scale(sx,sy);c.imageSmoothingQuality='high';
  if(vertical){c.translate(H,0);c.rotate(Math.PI/2)}
  const dark=s.holeTone==='dark'||(s.holeTone!=='light'&&[2,3,4].includes(stock[2]));
  const plate=textures[warm?'warm':'silver']?.[+dark];
  c.fillStyle='#121212';c.fillRect(0,0,W,H);
  const a=vertical?ih:iw,b=vertical?iw:ih;
  if(plate){
   const pad=warm?52:16,right=warm?1480:1518;
   const segments=[[0,pad,0,side]];
   if(warm){
    // Keep original pitch when adapting the seven-pitch scan to other lengths.
    for(let j=0;j<count;j++){
     const index=count===8?[0,1,2,3,4,5,1,6][j]:j+1;
     const from=index===0?52:17+index*200,to=index===6?1480:217+index*200;
     segments.push([from,to-from,side+j*190,190]);
    }
   }else segments.push([pad,right-pad,side,iw]);
   segments.push([right,1536-right,side+iw,side]);
   const extra=Math.min(ih*.2,64),start=top+extra,end=H-foot-extra;
   const split=warm?189:194,low=warm?843:845;
   for(const [x,l,X,L] of segments){
    const strip=(y,len,Y,D)=>c.drawImage(plate,x,y,l,len,X,Y,L+.45,D);
    strip(0,split+extra,0,start);
    strip(split+extra-1,low-split-2*extra+2,start-1,end-start+2);
    if(single)strip(low-extra,extra+22,end,extra+22);
    else strip(low-extra,1024-low+extra,end,foot+extra);
   }
  }
  // Keep the original emulsion texture outside the exposure window only.
  c.save();c.translate(side,top);
  if(vertical){c.translate(0,ih);c.rotate(-Math.PI/2)}
  c.drawImage(src,0,0,a,b);c.restore();
  // Restrict toning and print wear to the rebate.
  c.save();c.beginPath();c.rect(0,0,W,H);c.rect(side,top,iw,ih);c.clip('evenodd');
  if(!mono){
   c.globalCompositeOperation='overlay';
   c.fillStyle=['','#a07a55','#99714d','#b35b42','#cc7547'][stock[2]];
   c.globalAlpha=full?.33:.65;c.fillRect(0,0,W,H);
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  const wear=(s.edgeWear??42)/100;
  if(!full){
   c.fillStyle='#000';c.globalAlpha=.32*(1-wear);c.fillRect(0,0,W,H);
  }
  c.restore();
  if(s.edgePrint!==false){
   const ink=mono?'#dedede':stock[2]===3?'#f89c77':'#e7be84';
   const print=(str,x,y,width)=>{
    if(!str)return;
    const mask=make(Math.ceil(width),38),g=mask.getContext('2d');
    g.font='bold 23px Consolas,monospace';g.fillStyle=ink;g.textBaseline='middle';
    g.fillText(str,2,20,width-4);
    const p=g.getImageData(0,0,mask.width,38);
    for(let j=3;j<p.data.length;j+=4)p.data[j]*=.89-(.12+wear*.3)*((j*137.37)%53)/53;
    g.putImageData(p,0,0);
    c.save();c.globalCompositeOperation='screen';c.globalAlpha=.8;
    c.drawImage(mask,x,y-19);c.globalAlpha=.18;c.drawImage(mask,x-1,y-18);c.restore()
   };
   const num=String(info.num||'').slice(0,10);
   print(s.frameText?.trim()||stock[0],W*.06,158,W*.45);
   print(num,W*.77,158,W*.18);
   if(!single){print(num,W*.075,H-151,W*.2);print(stock[1],W*.64,H-151,W*.31)}
  }
  c.restore();
  return vertical?{x:foot*sx,y:side*sy,w:ih*sx,h:iw*sy}:{x:side*sx,y:top*sy,w:iw*sx,h:ih*sy};
 }
})();
