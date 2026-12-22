// One measurement and placement model for the canvas, proofs and print.
const Edition=(()=>{
'use strict';
const sizes={A3:[297,420],A4:[210,297],A5:[148,210],A6:[105,148]};
const size=()=>sizes[S.fmt]||(S.fmt==='custom'?S.mm:[W*25.4/96,H()*25.4/96]);
const cfg=()=>({dpi:300,bleed:0,marks:false,book:false,mode:sizes[S.fmt]||S.fmt==='custom'?'dpi':'screen',width:2160,...S.output});
const measure=document.createElement('canvas').getContext('2d');
const rad=a=>a*Math.PI/180;
const fmt=i=>String(i+1).padStart(2,'0');
const cache=new Map();
function image(id){
 if(!cache.has(id)){
  const im=new Image();im.src=A[id];cache.set(id,im)
 }
 return cache.get(id)
}
function reset(){cache.clear();PrintInks.clear()}
function dimensions(l,im=image(l.a)){
 const w=im.naturalWidth||im.width||l.iw||l.w,h=im.naturalHeight||im.height||l.ih||l.h;
 const q=(l.fit==='contain'?Math.min:Math.max)(l.w/w,l.h/h)*(l.zoom||1);
 return l.fit==='stretch'?[l.w*(l.zoom||1),l.h*(l.zoom||1)]:[w*q,h*q]
}
function typography(l){
 const vertical=l.vertical,limit=vertical?l.h:l.w,step=l.fs*(l.leading||1.2);
 const result=[],chars=Array.from(l.txt||''),tracking=l.tracking||0;
 let line=[],width=0,y=0,index=0;
 function flush(last){
  const spaces=line.filter(t=>t.c===' ').length;
  const extra=!last&&spaces&&l.ta==='justify'?(limit-width)/spaces:0;
  let x=l.ta==='center'?(limit-width)/2:l.ta==='right'?limit-width:0;
  for(const t of line){
   result.push({...t,x,y:y+l.fs*.85});x+=t.w+(t.c===' '?extra:0)
  }
  line=[];width=0;y+=step
 }
 for(const c of chars){
  const pos=index;index+=c.length;
  if(c==='\n'){flush(true);continue}
  const mark=l.runs?.findLast(r=>r.a<=pos&&pos<r.b);
  const weight=mark?.weight??l.weight??400,italic=mark?.italic??l.italic??false;
  const font=(italic?'italic ':'')+weight+' '+l.fs+'px "'+l.ff+'",Arial,sans-serif';
  measure.font=font;const w=measure.measureText(c).width+tracking;
  if(width+w>limit&&line.length){
   const split=line.map(t=>t.c).lastIndexOf(' ');
   if(split>0&&c!==' '){
    const tail=line.splice(split+1);line.pop();width=line.reduce((n,t)=>n+t.w,0);flush(false);
    line=tail;width=tail.reduce((n,t)=>n+t.w,0)
   }else flush(false)
  }
  if(c===' '&&!line.length&&y)continue;
  line.push({c,w,font,weight,italic});width+=w
 }
 flush(true);return result
}
function textSVG(l){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('width',l.w);svg.setAttribute('height',l.h);
 const g=document.createElementNS(ns,'g');svg.append(g);
 if(l.vertical)g.setAttribute('transform','translate('+l.w+' 0) rotate(90)');
 let node;
 for(const t of typography(l)){
  if(!node||node.dataset.f!==t.font||node.getAttribute('y')!==String(t.y)){
   node=document.createElementNS(ns,'text');node.dataset.f=t.font;node.style.font=t.font;
   node.style.whiteSpace='pre';node.setAttribute('fill',l.col);node.setAttribute('y',t.y);g.append(node)
  }
  node.setAttribute('x',((node.getAttribute('x')||'')+' '+t.x).trim());node.textContent+=t.c
 }
 return svg
}
function paint(e,l,editing=false){
 e.replaceChildren();e.className=editing?'l'+(Z.selected(l)?' on':'')+(l.t==='slot'?' slot':''):'zObject';
 if(editing)e.dataset.id=l.id;
 e.style.cssText='position:absolute;left:'+l.x+'px;top:'+l.y+'px;width:'+l.w+'px;height:'+l.h+'px;transform:rotate('+l.r+'deg);opacity:'+l.o;
 e.style.mixBlendMode=l.blend||'normal';
 if(editing&&l.locked)e.classList.add('locked');
 const box=document.createElement('div');box.className='zContent';e.append(box);
 if(l.mask==='circle'||l.t==='circle')box.style.borderRadius='50%';
 if(l.mask==='diamond')box.style.clipPath='polygon(50% 0,100% 50%,50% 100%,0 50%)';
 const shape = EditionLayout.style(l.mask);
 if(shape){
  box.style.clipPath=shape;
  e.classList.add('cut-frame');
 }
 if(l.t==='text')box.append(textSVG(l));
 else if(l.t==='img'){
  const img=image(l.a).cloneNode();img.draggable=false;
  img.style.cssText='width:100%;height:100%;object-fit:'+(l.fit==='stretch'?'fill':l.fit||'cover');
  img.style.transform='translate('+(l.dx||0)+'%,'+(l.dy||0)+'%) rotate('+(l.angle||0)+'deg) scale('+(l.flipX?-1:1)*(l.zoom||1)+','+(l.flipY?-1:1)*(l.zoom||1)+')';
  // Scale the actual uncropped image so panning reveals the full source.
  const place=()=>{const [w,h]=dimensions(l);Object.assign(img.style,{width:w+'px',height:h+'px',position:'absolute',left:(l.w-w)/2+(l.dx||0)*l.w/100+'px',top:(l.h-h)/2+(l.dy||0)*l.h/100+'px',transform:'rotate('+(l.angle||0)+'deg) scale('+(l.flipX?-1:1)+','+(l.flipY?-1:1)+')'})};
  if(image(l.a).naturalWidth||l.iw)place();else img.onload=place;
  PrintInks.attach(img,l.tint);
  box.append(img)
 }else if(l.t==='slot'){
  box.style.background=l.col;
  if(l.photoIndex){
   e.classList.add('edition-frame');
   const chip=document.createElement('span');
   chip.textContent='＋ '+String(l.photoIndex).padStart(2,'0');
   const pos=EditionLayout.label(l);
   Object.assign(chip.style,{
    position:'absolute',left:pos.x+'%',top:pos.y+'%',
    transform:'translate(-50%,-50%)',
    fontSize:Math.min(32,pos.width*.26,l.h*.54)+'px'
   });
   box.append(chip);
   e.title='Фото '+l.photoIndex+' · двойной щелчок для загрузки';
  }else{
   box.textContent='＋ МЕСТО ДЛЯ ФОТО';
   box.style.color=l.labelColor||'#555'
  }
 }
 else box.style.background=l.col;
 if(editing&&l.id===sel&&!l.locked)e.insertAdjacentHTML('beforeend','<i class="h"></i>')
}
function folio(i){
 return {t:'text',txt:fmt(i),x:i*W+40,y:H()-66,w:W-80,h:50,ta:i%2?'right':'left',fs:24,ff:'Arial',col:S.numberColor||'#555555',o:1,r:0}
}
function layers(i,proof=false){
 const list=S.L.filter(l=>!l.hidden&&(l.t!=='slot'||(proof&&l.photoIndex))&&(l.r||l.x+l.w>i*W&&l.x<(i+1)*W));
 if(S.numbers)list.push(folio(i));return list
}
function plan(c=cfg(),[mw,mh]=size()){
 const pad=c.bleed+(c.marks?5:0);
 let width=c.mode==='dpi'?Math.round(mw*c.dpi/25.4):c.mode==='custom'?c.width:W;
 if(c.mode==='source'){
  for(const l of S.L)if(!l.hidden&&l.t==='img'){
   const [w,h]=dimensions(l),im=image(l.a);
   width=Math.max(width,Math.round(W*Math.max((l.iw||im.naturalWidth)/w,(l.ih||im.naturalHeight)/h)))
  }
 }
 const p=width/mw;
 return {mw,mh,pad,px:p,w:Math.round((mw+pad*2)*p),h:Math.round((mh+pad*2)*p),mm:[mw+pad*2,mh+pad*2],width}
}
function marks(x,p){
 const {mw,mh,pad}=p;
 x.strokeStyle='#000';x.lineWidth=.12;
 for(const a of [0,mw])for(const b of [0,mh]){
  x.beginPath();x.moveTo(a+(a?1:-1)*(pad-4),b);x.lineTo(a+(a?1:-1)*(pad-.5),b);
  x.moveTo(a,b+(b?1:-1)*(pad-4));x.lineTo(a,b+(b?1:-1)*(pad-.5));x.stroke()
 }
}
// Общая геометрия каталога, просмотра, миниатюр и файлов.
function ink(x,i,l,im){
 x.save();
 try{
  x.translate(l.x-i*W+l.w/2,l.y+l.h/2);
  x.rotate(rad(l.r||0));
  x.translate(-l.w/2,-l.h/2);
  x.globalAlpha=l.o??1;
  x.globalCompositeOperation=l.blend==='normal'||!l.blend?'source-over':l.blend;
  EditionLayout.clip(x,l);
  if(im){
   const [a,b]=dimensions(l,im);
   x.translate(l.w*(.5+(l.dx||0)/100),l.h*(.5+(l.dy||0)/100));
   x.rotate(rad(l.angle||0));
   x.scale(l.flipX?-1:1,l.flipY?-1:1);
   PrintInks.draw(x,im,l,a,b)
  }else if(l.t==='text'){
   if(l.vertical){x.translate(l.w,0);x.rotate(Math.PI/2)}
   x.fillStyle=l.col;
   for(const t of typography(l)){
    x.font=t.font;
    x.fillText(t.c,t.x,t.y)
   }
  }else{
   x.fillStyle=l.col;
   x.fillRect(0,0,l.w,l.h);
   if(l.t==='slot'&&l.photoIndex){
    const pos=EditionLayout.label(l);
    x.font='bold '+Math.min(l.h*.52,pos.width*.55,132)+'px Arial';
    x.textAlign='center';
    x.textBaseline='middle';
    x.fillStyle=l.labelColor||'#eee';
    x.fillText(String(l.photoIndex),l.w*pos.x/100,l.h*pos.y/100)
   }
  }
 }finally{x.restore()}
}
async function render(i,width,print=false,proof=false){
 const p=plan(),c=cfg(),pad=print?p.pad:0;
 const cv=document.createElement('canvas');
 const w=print?p.w:width,h=print?p.h:Math.round(width*H()/W);
 if(w*h>85000000||Math.max(w,h)>16384)throw Error('Слишком большой лист. Уменьшите DPI или ширину.');
 cv.width=w;cv.height=h;
 const x=cv.getContext('2d');x.imageSmoothingQuality='high';
 if(print){
  x.scale(w/p.mm[0],h/p.mm[1]);x.translate(pad,pad);
  x.fillStyle='#fff';x.fillRect(-pad,-pad,...p.mm);
  if(c.marks)marks(x,p);
  x.scale(p.mw/W,p.mh/H())
 }else x.scale(w/W,h/H());
 const bleed=print?c.bleed*W/p.mw:0;
 x.fillStyle=S.bg[i];x.fillRect(-bleed,-bleed,W+2*bleed,H()+2*bleed);
 x.beginPath();x.rect(0,0,W,H());x.clip();
 for(const l of layers(i,proof)){
  const im=l.t==='img'?image(l.a):null;
  if(im&&!im.naturalWidth)await im.decode();
  ink(x,i,l,im)
 }
 // Mirror the trimmed edges into the bleed, leaving the trim marks outside it.
 if(print&&bleed){
  const t=cv.getContext('2d');t.restore();t.resetTransform();
  const a=Math.round(pad*p.px),b=Math.round(c.bleed*p.px),u=w-2*a,v=h-2*a;
  const temp=document.createElement('canvas');temp.width=w;temp.height=h;temp.getContext('2d').drawImage(cv,0,0);
  cv.width=w;t.drawImage(temp,0,0);
  for(const f of [-1,1]){
   const pos=f<0?a:w-a;t.save();t.translate(2*pos,0);t.scale(-1,1);
   t.drawImage(temp,f<0?a:pos-b,a,b,v,f<0?a:pos-b,a,b,v);t.restore()
  }
  temp.getContext('2d').drawImage(cv,0,0);
  for(const f of [-1,1]){
   const pos=f<0?a:h-a;t.save();t.translate(0,2*pos);t.scale(1,-1);
   t.drawImage(temp,a-b,f<0?a:pos-b,u+2*b,b,a-b,f<0?a:pos-b,u+2*b,b);t.restore()
  }
 }
 return cv
}
function order(n,book){
 if(!book)return Array.from({length:n},(_,i)=>[i]);
 const total=Math.ceil(n/4)*4,out=[];
 for(let i=0;i<total/4;i++)out.push([total-1-i*2,i*2],[1+i*2,total-2-i*2]);
 return out
}
async function ready(){
 await Promise.all([...new Set(S.L.filter(l=>!l.hidden&&l.t==='img').map(l=>l.a))].map(id=>image(id).decode()));
 await Promise.allSettled(S.L.filter(l=>l.t==='text').map(l=>document.fonts.load(l.fs+'px "'+l.ff+'"')));
 await document.fonts.ready
}
function warnings(){
 const p=plan(),out=[],reported=new Set();
 for(const [i,l] of S.L.entries()){
  if(l.hidden)continue;
  if(l.t==='slot'){
   if(l.sourceKey){
    if(!reported.has(l.sourceKey)){
     reported.add(l.sourceKey);
     const n=S.L.filter(t=>!t.hidden&&t.t==='slot'&&t.sourceKey===l.sourceKey).length;
     out.push('Фото '+String(l.photoIndex).padStart(2,'0')+' не добавлено. Пустых рамок на экспорте — '+n+'.')
    }
   }else out.push('Пустая фотозона '+(i+1)+' будет пропущена.')
  }
  if(l.t!=='img')continue;
  const im=image(l.a),[w,h]=dimensions(l),ratio=Math.min((l.iw||im.naturalWidth)/w,(l.ih||im.naturalHeight)/h);
  if(ratio*W<p.width*.995)out.push('Фото '+(i+1)+' · '+Math.round(ratio*W*25.4/p.mw)+' ppi. Потребуется увеличение.')
 }
 return out
}
async function printSheets(){
 const root=document.createElement('div');root.id='zPrint';
 const p=plan(),c=cfg(),style=document.createElement('style'),width=p.mm[0]*(c.book?2:1);
 style.textContent='@page{size:'+width+'mm '+p.mm[1]+'mm;margin:0}';
 root.append(style);document.body.append(root);
 try{
  for(const pair of order(S.n,c.book)){
   const sheet=document.createElement('div');sheet.className='zSheet';sheet.style.cssText='width:'+width+'mm;height:'+p.mm[1]+'mm';
   root.append(sheet);
   for(const i of pair){
    const page=document.createElement('div');page.className='zPage';page.style.cssText='width:'+p.mm[0]+'mm;height:'+p.mm[1]+'mm';sheet.append(page);
    if(i>=S.n)continue;
    if(c.bleed||c.marks){
     const bg=await render(i,0,true),pic=document.createElement('img');pic.src=bg.toDataURL('image/png');pic.style.cssText='width:100%;height:100%';page.append(pic);
     // Only the outer rim is rasterised. Text inside the trim stays SVG.
     const u=100*p.pad/p.mm[0],v=100*p.pad/p.mm[1];
     pic.style.clipPath='polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+u+'% '+v+'%,'+(100-u)+'% '+v+'%,'+(100-u)+'% '+(100-v)+'%,'+u+'% '+(100-v)+'%,'+u+'% '+v+'%)'
    }
    const trim=document.createElement('div');
    trim.style.cssText='position:absolute;isolation:isolate;overflow:hidden;left:'+p.pad+'mm;top:'+p.pad+'mm;width:'+W+'px;height:'+H()+'px;transform-origin:0 0;transform:scale('+p.mw*96/25.4/W+','+p.mh*96/25.4/H()+');background:'+S.bg[i];
    for(const l of layers(i)){const e=document.createElement('div');paint(e,{...l,x:l.x-i*W});trim.append(e)}
    page.append(trim)
   }
  }
  await Promise.all([...root.querySelectorAll('img')].map(im=>im.decode()));window.print()
 }finally{root.remove()}
}
async function exportAll(){
 const button=$('[data-a=png]'),format=$('#ef').value;
 button.disabled=true;
 try{
  await ready();const warn=warnings();
  if(warn.length&&!await LabUI.ask(warn.slice(0,5).join('\n')+'\nПродолжить экспорт?'))return;
  const c=cfg(),p=plan(),pages=[],files=[],pdf=format==='pdf';
  if(format==='print')return await printSheets();
  const ext=format==='jpg'||pdf?'jpg':'png';
  for(const [j,pair] of order(S.n,c.book).entries()){
   let cv;
   if(pair.length===1)cv=await render(j,0,true);
   else{
    if(p.w*p.h*2>85000000||p.w*2>16384)throw Error('Уменьшите DPI для разворота.');
    cv=document.createElement('canvas');cv.width=p.w*2;cv.height=p.h;
    const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);
    for(const [k,i] of pair.entries())if(i<S.n)x.drawImage(await render(i,0,true),k*p.w,0)
   }
   const blob=await new Promise(ok=>cv.toBlob(ok,ext==='jpg'?'image/jpeg':'image/png',.95));
   if(!blob)throw Error('Недостаточно памяти для кодирования');
   const bytes=new Uint8Array(await blob.arrayBuffer());
   if(pdf)pages.push(bytes);else files.push({n:'slide-'+fmt(j)+'.'+ext,d:bytes});
   cv.width=1
  }
  if(pdf)await save(buildPdf(pages,p.w*(c.book?2:1),p.h,[p.mm[0]*(c.book?2:1),p.mm[1]]),'karusel.pdf');
  else await save(zip(files),'karusel-'+ext+'.zip')
 }catch(e){LabUI.notice('Ошибка экспорта. '+e.message)}finally{button.disabled=false}
}
return {size,sizes,cfg,plan,image,reset,paint,ink,render,ready,exportAll,order,warnings,folio,fmt}
})();
