(() => {
 const modes={
  repair14:['Реставрация','Отдельный фрагмент возвращён в кадр с небольшим сдвигом и закреплён лентой.','Сдвиг фрагмента','c41film'],
  censor14:['Изъято','Восковая черта проходит поверх изображения. Высоту можно менять.','Высота черты','pan100'],
  peel14:['Слой','Под отслоившейся эмульсией видна оборотная сторона снимка.','Линия отслоения','rvp100'],
  time14:['Задержка','Узкая вертикальная полоса растягивается, как при остановке протяжки.','Длина задержки','dx400'],
  scope14:['Поле зрения','Внутри круглого окна кадр резкий, снаружи остаётся рассеянный свет.','Диаметр окна','pan100']
 };
 const api=window.Traces={modes,draw,ready:false},im=new Image(),parts=[];
 im.onload=()=>{
  for(const [row,top] of [91,425,750].entries()){
   const cv=document.createElement('canvas');cv.width=1536;cv.height=180;
   const c=cv.getContext('2d');c.drawImage(im,0,top,1536,180,0,0,1536,180);
   const px=c.getImageData(0,0,1536,180),d=px.data;
   for(let i=0;i<d.length;i+=4){
    const l=Math.max(d[i],d[i+1],d[i+2]);
    d[i+3]=Math.max(0,l-5)*[3.4,1.25,2.3][row];
   }
   c.putImageData(px,0,0);parts.push(cv)
  }
  api.parts=parts;api.ready=true;
  if(window.refreshPassport){refreshPassport();if(sourceImg)requestRender()}
 };
 im.src=window.tracePlate;
 function draw(target,src,s,info,max){
  const id=s.frame,a=(s.fxPower??55)/100;
  const box=s.monoBorder?Rebates.draw(target,src,{...s,frame:'mono16',holeTone:'light'},info,max):s.openGate?Negative.openGate(target,src,s,info,max):Negative.draw(target,src,{...s,frame:modes[id][3]},info,max);
  const c=target.getContext('2d'),{x,y,w,h}=box,m=Math.min(w,h);
  c.save();c.translate(x,y);c.imageSmoothingQuality='high';
  const clip=()=>{c.beginPath();c.rect(0,0,w,h);c.clip()};
  function trace(n,X,Y,W,H,r,alpha){
   if(!parts[n])return;
   c.save();c.translate(X,Y);c.rotate(r);c.globalAlpha=alpha;
   c.drawImage(s.monoFx?Rebates.gray(parts[n]):parts[n],-W/2,-H/2,W,H);c.restore()
  }
  if(id==='repair14'){
   const d=m*.51,X=w*.59,Y=h*.49;
   c.save();clip();c.translate(X,Y);c.rotate(-.032-.038*a);
   c.fillStyle=s.monoFx?'#141414':'#151412';c.fillRect(-d*.505,-d*.505,d*1.01,d*1.01);
   c.beginPath();c.rect(-d/2,-d/2,d,d);c.clip();
   c.drawImage(src,-X-m*a*.19,-Y+m*a*.095,w,h);c.restore();
   trace(0,X-d*.28,Y-d*.49,d*.68,d*.19,-.24,.76);
   trace(0,X+d*.29,Y+d*.47,d*.72,d*.195,-.16,.74);
  }else if(id==='censor14'){
   const Y=h*(.16+.68*a);
   trace(1,w*.49,Y,w*.77,m*.18,-.036,.97);
   trace(1,w*.51,Y+m*.032,w*.68,m*.114,.021,.81);
  }else if(id==='peel14'){
   clip();const Y=h*(.34+.49*a);
   c.save();c.beginPath();c.rect(0,Y,w,h-Y);c.clip();
   c.translate(w,h);c.scale(-1,-1);c.drawImage(src,0,0,w,h);
   c.globalCompositeOperation='difference';c.fillStyle=s.monoFx?'#e9e9e9':'#e0e9f5';c.fillRect(0,0,w,h);c.restore();
   trace(2,w*.5,Y,w*1.05,m*.21,0,1);
  }else if(id==='time14'){
   clip();const L=w*(.08+.55*a),start=(w-L)*.57;
   c.drawImage(src,src.width*start/w,0,Math.max(1,src.width*.009),src.height,start,0,L,h);
   c.fillStyle=s.monoFx?'rgba(21,21,21,.65)':'rgba(18,21,27,.65)';c.fillRect(start+L,0,Math.max(1,m*.003),h);
   for(let i=0;i<19;i++){
    const t=i/19;
    c.globalAlpha=(1-t)*.72;
    c.drawImage(src,(start+L*t)/w*src.width,0,src.width*.002,src.height,start+L*t*t,0,m*.0017,h);
   }
  }else{
   clip();const R=m*(.17+.31*a);
   c.save();c.beginPath();c.rect(0,0,w,h);c.moveTo(w/2+R,h/2);c.arc(w/2,h/2,R,0,Math.PI*2);c.clip('evenodd');
   const soft=document.createElement('canvas');soft.width=Math.round(w/m*32);soft.height=Math.round(h/m*32);
   soft.getContext('2d').drawImage(src,0,0,soft.width,soft.height);
   c.drawImage(soft,0,0,w,h);c.fillStyle=s.monoFx?'rgba(8,8,8,.72)':'rgba(4,8,13,.72)';c.fillRect(0,0,w,h);c.restore();
   c.beginPath();c.arc(w/2,h/2,R,0,Math.PI*2);c.lineWidth=m*.0018;c.strokeStyle=s.monoFx?'#d2d2d299':'#d4d2c799';c.stroke()
  }
  c.restore();return box;
 }
})();
