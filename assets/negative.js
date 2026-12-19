(() => {
 const modes={
  full200:['Свема 200','Экспозиция до края плёнки. Перфорация перекрывает часть кадра.'],
  leader17:['Хвост 17А','Фрагмент соседнего кадра и красная засветка на краю.'],
  pan100:['PAN 100','Чёрная основа, светлая перфорация.'],
  c41film:['Негатив 400','Коричневая маска, тёмная перфорация.'],
  rvp100:['RVP 100','Холодная основа обращаемой плёнки.'],
  dx400:['DX 400','Оливковая кромка со светлой перфорацией.'],
  mini135:['Деми 18','Полукадр. Четыре отверстия вдоль короткой стороны.']
 };
 const plates={},api=window.Negative={openGate,modes,ready:0,draw};
 function canvas(w,h){const t=document.createElement('canvas');t.width=w;t.height=h;return t}
 function load(url,process){
  const im=new Image();
  im.onload=()=>{
   process(im);api.ready++;
   if(window.refreshPassport){refreshPassport();if(sourceImg)requestRender()}
  };im.src=url;
 }
 load(window.stockPlate,im=>{
  Object.keys(modes).slice(2).forEach((id,i)=>{
   const half=i===4,ox=i%2*768,oy=(i===2||i===3)?512:0;
   const t=canvas(half?462:870,508),c=t.getContext('2d');
   // Add one pitch to the seven-hole plate, retaining both ends and the stock code.
   const slice=(x,l,d)=>c.drawImage(im,ox+x,oy+2,l,508,d,0,l,508);
   if(half){slice(1,224,0);slice(529,237,224);slice(766,1,461)}
   else{slice(0,224,0);slice(122,102,224);slice(224,544,326)}
   plates[id]=t;
  })
 });
 load(window.endPlate,im=>{
  const t=canvas(1536,1024),c=t.getContext('2d');c.drawImage(im,0,0);
  const pixels=c.getImageData(0,0,1536,1024),d=pixels.data;
  for(let y=34;y<998;y++)for(let x=0;x<1081;x++){
   const i=(y*1536+x)*4;
   d[i+3]=Math.max(0,250-Math.min(d[i],d[i+1],d[i+2]))*1.06;
   if(d[i]>210&&d[i+1]<230){d[i+1]*=.28;d[i+2]*=.34}
  }
  c.putImageData(pixels,0,0);plates.leader17=t;
 });
 load(window.railsPlate,im=>{
  const t=canvas(1536,1024),c=t.getContext('2d');c.drawImage(im,0,0);
  const p=c.getImageData(0,0,1536,1024),d=p.data;
  for(let i=0;i<d.length;i+=4){
   const r=d[i],g=d[i+1],b=d[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
   const alpha=Math.min(1,Math.max(0,(132-hi)/105,(hi-lo-10)/96,(lo-157)/92));
   d[i+3]=alpha*255;
   if(alpha>0&&hi>90){
    for(let j=0;j<3;j++)d[i+j]=138+(d[i+j]-138)/Math.max(.24,alpha);
   }
  }
  c.putImageData(p,0,0);plates.full200=t;
 });
 function openGate(target,src,s,info,max){return Rebates.draw(target,src,s,info,max)}
 function draw(target,src,s,info,max){
  const id=s.frame,plate=s.monoFx&&['leader17','full200'].includes(id)?Rebates.gray(plates[id]):plates[id],full=id==='full200',end=id==='leader17',half=id==='mini135';
  const rot=half?src.width>=src.height:src.width<src.height;
  const w=rot?src.height:src.width,h=rot?src.width:src.height;
  const u=w/(half?426:834),a=(s.fxPower??55)/100;
  const x=full||end?0:18*u,y=full?0:end?w*36/1078:67*u;
  const W=end?w*1536/1078:w+2*x,H=end?h+y+w*30/1078:h+2*y;
  const k=Math.min(1,max/Math.max(W,H));
  target.width=Math.max(1,Math.round((rot?H:W)*k));target.height=Math.max(1,Math.round((rot?W:H)*k));
  const c=target.getContext('2d');c.save();
  c.scale(target.width/(rot?H:W),target.height/(rot?W:H));
  c.imageSmoothingQuality='high';
  if(rot){c.translate(H,0);c.rotate(Math.PI/2)}
  c.fillStyle=s.monoFx?'#0b0b0b':'#0b0b10';c.fillRect(0,0,W,H);
  if(plate&&!full&&!end){
   const l=plate.width;
   c.drawImage(plate,0,0,l,64,0,0,W,64*u);
   c.drawImage(plate,0,443,l,65,0,H-65*u,W,65*u);
   c.drawImage(plate,0,63,14,381,0,63*u,18*u,H-127*u);
   c.drawImage(plate,l-13,63,13,381,W-18*u,63*u,18*u,H-127*u);
  }
  c.save();c.beginPath();c.roundRect(x,y,w,h,full||end?0:3*u);c.clip();
  if(rot){c.translate(x,y+h);c.rotate(-Math.PI/2);c.drawImage(src,0,0,h,w)}
  else c.drawImage(src,x,y,w,h);
  c.restore();
  if(plate&&full){
   c.save();c.globalCompositeOperation='screen';
   function tint(X,Y,R,color){if(s.monoFx)color=Rebates.tone(color);
    const f=c.createRadialGradient(X*w,Y*h,0,X*w,Y*h,R*h);
    f.addColorStop(0,color);f.addColorStop(1,color+'00');c.globalAlpha=a*.48;c.fillStyle=f;c.fillRect(0,0,w,h)
   }
   if(s.prism){tint(.16,.55,.59,'#2ba8c9');tint(.47,.48,.28,'#fd674d');tint(.73,.17,.56,'#9253c9')}else tint(.28,.04,.51,'#29b9ed');tint(.87,.82,.43,'#9636d4');tint(.42,.65,.23,'#ff5741');c.restore();
   const band=Math.min(.28*h,w*244/1536);
   c.drawImage(plate,0,0,1536,244,0,0,w,band);
   c.drawImage(plate,0,244,1536,536,0,band,w,h-2*band);
   c.drawImage(plate,0,780,1536,244,0,h-band,w,band);
  }
  if(plate&&end){
   const e=w/1078,b=Math.min(h*.2,100*e);
   c.drawImage(plate,0,0,1536,136,0,0,W,y+b);
   c.drawImage(plate,0,135,1536,760,0,y+b-e,W,h-2*b+2*e);
   c.drawImage(plate,0,894,1536,130,0,y+h-b,W,b+30*e);
   c.globalCompositeOperation='screen';c.globalAlpha=a;
   const f=c.createRadialGradient(w,y,0,w,y,.21*w);
   f.addColorStop(0,s.monoFx?'#aaaaaa':'#fe2637');f.addColorStop(.4,s.monoFx?'#7878785c':'#ed09205c');f.addColorStop(1,s.monoFx?'#33333300':'#c2001200');
   c.fillStyle=f;c.fillRect(0,y,w,h);
  }
  c.restore();
  const safe=full?Math.min(.28*h,w*244/1536)*.59:0;
  const b={x:x*k,y:(y+safe)*k,w:w*k,h:(h-2*safe)*k};
  return rot?{x:(H-y-h+safe)*k,y:b.x,w:b.h,h:b.w}:b;
 }
})();

