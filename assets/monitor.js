(() => {
 'use strict';
 const launch=document.createElement('button');
 launch.id='dr-monitor';launch.title='Контроль изображения';launch.setAttribute('aria-label',launch.title);
 launch.innerHTML='<svg class="labIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 0v6m0 12v6M0 12h6m12 0h6"/></svg><span class="labCaption">Контроль</span>';
 document.getElementById('focusMode').before(launch);
 const d=document.createElement('dialog');d.id='monitorLab';d.setAttribute('aria-label','Контроль изображения');
 d.innerHTML=`<div class="ml-head"><strong>Контроль</strong><button data-close>Закрыть ×</button></div>
 <div class="ml-tabs"><button data-page="scope">Приборы</button><button data-page="zoom">100%</button><button data-page="ref">Референс</button><button data-page="versions">Варианты</button></div>
 <div class="ml-view"><div class="ml-scene"><canvas id="ml-image"></canvas></div><div class="ml-side"></div></div>
 <div class="ml-footer" role="status"></div>`;
 document.body.append(d);
 const $=q=>d.querySelector(q);
 const side=$('.ml-side'),view=$('.ml-scene'),display=$('#ml-image'),status=$('.ml-footer');
 const ctx=display.getContext('2d',{willReadFrequently:true});
 let page,frame=null,reference=null,session=0,reading=false,threshold=250,zebra=false,sensor='wave',zone;
 const selected=(b,on)=>b.setAttribute('aria-pressed',String(on));
 const node=(tag,root,text='')=>{const e=document.createElement(tag);e.textContent=text;root.append(e);return e};
 const button=(caption,fn,root=side)=>{const b=node('button',root,caption);b.onclick=fn;return b};
 const note=t=>node('p',side,t);
 const row=()=>{const r=node('div',side);r.className='ml-row';return r};
 const rgb=['#ff786e','#64df9f','#729bff'];
 function copy(src){
  const cv=document.createElement('canvas');cv.width=src.width;cv.height=src.height;
  cv.getContext('2d').drawImage(src,0,0);return cv
 }
 function capture(src,stage='finish'){
  if(!reading||stage!==(page==='picker'?'base':'finish'))return;
  if(page==='zoom'){
   // Keep only the visible full-resolution copy while restoring the editor preview.
   display.width=src.width;display.height=src.height;ctx.drawImage(src,0,0);frame=display
  }else frame=copy(src)
 }
 function draw(){
  if(!frame||frame===display)return;
  display.width=frame.width;display.height=frame.height;
  ctx.drawImage(frame,0,0);
  if(page==='zone'){
   const r=(state.xGrade?.zone??42)*.01*Math.min(display.width,display.height);
   ctx.beginPath();ctx.arc(zone[0]*display.width,zone[1]*display.height,r,0,Math.PI*2);
   ctx.lineWidth=4;ctx.strokeStyle='#000a';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#f3f3f3';ctx.stroke();
   ctx.fillStyle='#1969ff';ctx.fillRect(zone[0]*display.width-6,zone[1]*display.height-6,12,12)
  }
 }
 function plot(canvas,mode){
  const ctx=canvas.getContext('2d'),vector=mode==='vector',w=canvas.width=vector?420:630,h=canvas.height=vector?420:330;
  const tmp=document.createElement('canvas'),k=Math.min(1,800/Math.max(frame.width,frame.height));
  const W=tmp.width=Math.max(1,Math.round(frame.width*k)),H=tmp.height=Math.max(1,Math.round(frame.height*k));
  const t=tmp.getContext('2d');
  t.drawImage(frame,0,0,W,H);
  const d=t.getImageData(0,0,W,H).data,im=ctx.createImageData(w,h),a=im.data;
  const dot=(x,y,c0,c1,c2)=>{
   const i=4*(Math.min(h-1,Math.max(0,Math.round(y)))*w+Math.min(w-1,Math.max(0,Math.round(x))));
   a[i]+=c0;a[i+1]+=c1;a[i+2]+=c2;a[i+3]=255
  };
  function uv(r,g,b){
   const L=.2126*r+.7152*g+.0722*b;
   return [210+(b-L)*.77,210-(r-L)*.91]
  }
  for(let i=0;i<d.length;i+=4){
   const r=d[i],g=d[i+1],b=d[i+2],x=(i/4%W)/W;
   if(mode==='wave')dot(x*w,(1-(.2126*r+.7152*g+.0722*b)/255)*(h-1),28,36,45);
   else if(mode==='parade'){
    dot(x*w/3,(1-r/255)*(h-1),32,9,8);dot((1+x)*w/3,(1-g/255)*(h-1),7,32,15);dot((2+x)*w/3,(1-b/255)*(h-1),9,17,37)
   }else{
    const [u,v]=uv(r,g,b);dot(u,v,r/15+3,g/15+3,b/15+3)
   }
  }
  ctx.putImageData(im,0,0);ctx.strokeStyle='#8a95a870';ctx.lineWidth=1.5;
  const line=(x,y,u,v)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()};
  ctx.font='18px Consolas,monospace';ctx.fillStyle='#dce0e5';
  if(vector){
   for(const r of [60,120,180]){ctx.beginPath();ctx.arc(210,210,r,0,Math.PI*2);ctx.stroke()}
   line(0,210,w,210);line(210,0,210,h);
   for(const [label,r,g,b,color] of [['R',1,0,0,rgb[0]],['G',0,1,0,rgb[1]],['B',0,0,1,rgb[2]],['C',0,1,1,'cyan'],['M',1,0,1,'magenta'],['Y',1,1,0,'yellow']]){
    const [u,v]=uv(r*230,g*230,b*230);ctx.fillStyle=color;ctx.fillText(label,u-5,v+5)
   }
  }else{
   for(let i=0;i<5;i++){const y=i*(h-1)/4;line(0,y,w,y);ctx.fillText(100-25*i,5,i===4?y-5:y+18)}
   if(mode==='parade'){line(w/3,0,w/3,h);line(w*2/3,0,w*2/3,h)}
  }
 }
 function scopes(){
  const choices=row(),chart=node('canvas',side);
  chart.className='ml-graph';
  const comment=note('');
  function show(mode){
   sensor=mode;plot(chart,mode);
   [...choices.children].forEach(b=>selected(b,b.dataset.scope===mode));
   comment.textContent=mode==='wave'?'Яркость по горизонтали кадра, от 0 до 100%.':mode==='parade'?'Уровни красного, зелёного и синего слева направо.':'Центр — нейтральные тона. Чем дальше точка, тем насыщеннее цвет.'
  }
  for(const [key,label] of [['wave','Waveform'],['parade','RGB Parade'],['vector','Вектороскоп']]){
   const b=button(label,()=>show(key),choices);b.dataset.scope=key
  }
  show(sensor);
  const toggle=button('Зебра',()=>{zebra=!zebra;overlay()});
  const title=node('label',side),value=node('span',title),slider=node('input',title);
  Object.assign(slider,{type:'range',min:180,max:255,value:threshold});
  slider.oninput=()=>{threshold=+slider.value;zebra=true;overlay()};
  function overlay(){
   draw();selected(toggle,zebra);value.textContent='Порог канала · '+threshold+' / 255';
   const im=ctx.getImageData(0,0,display.width,display.height),a=im.data;
   let count=0;
   for(let i=0;i<a.length;i+=4)if(Math.max(a[i],a[i+1],a[i+2])>=threshold){
    count++;
    if(zebra){const n=i/4,v=(n%display.width+Math.floor(n/display.width))%15<7;a[i]=v?255:15;a[i+1]=v?188:15;a[i+2]=v?37:15}
   }
   if(zebra)ctx.putImageData(im,0,0);
   status.textContent='Достигли порога · '+(400*count/a.length).toFixed(2)+'% пикселей превью. Разметка не экспортируется.'
  }
  overlay()
 }
 function compare(){
  const input=node('input',side);input.type='file';input.accept='image/*';input.hidden=true;
  button(reference?'Заменить референс':'Выбрать референс',()=>input.click());
  input.onchange=async()=>{
   const file=input.files[0],id=session;if(!file)return;
   try{
    const image=await createImageBitmap(file);
    if(id===session){
     reference?.close();reference=image;if(page==='ref')paint()
    }else image.close()
   }catch{status.textContent='Не удалось прочитать изображение'}
  };
  if(!reference){note('Выбери фотографию для сравнения. Она останется только в текущем сеансе.');return}
  const bar=row(),split=button('Шторка',()=>slide(true),bar),pair=button('Рядом',()=>slide(false),bar);
  const range=node('input',side);range.type='range';range.value=50;range.setAttribute('aria-label','Положение шторки');
  range.oninput=()=>slide(true);
  const fit=(img,x,w,h)=>{
   const k=Math.min(w/img.width,h/img.height);
   ctx.drawImage(img,x+(w-img.width*k)/2,(h-img.height*k)/2,img.width*k,img.height*k)
  };
  function slide(on){
   selected(split,on);selected(pair,!on);range.hidden=!on;
   const w=display.width=on?frame.width:frame.width*2,h=display.height=frame.height;
   if(on){
    ctx.drawImage(frame,0,0);
    const x=w*range.value/100,k=Math.max(w/reference.width,h/reference.height);
    ctx.save();ctx.beginPath();ctx.rect(0,0,x,h);ctx.clip();
    ctx.drawImage(reference,(w-reference.width*k)/2,(h-reference.height*k)/2,reference.width*k,reference.height*k);ctx.restore();
    ctx.fillStyle='white';ctx.fillRect(x-1,0,2,h)
   }else{fit(reference,0,w/2,h);fit(frame,w/2,w/2,h)}
   status.textContent='Слева — референс, справа — текущая обработка.'+(on?' Референс вписан с обрезкой.':'')
  }
  slide(true);button('Убрать референс',()=>{reference.close();reference=null;paint()})
 }
 function versions(){
  const label=node('input',side);label.type='text';label.placeholder='Название варианта';label.maxLength=60;label.setAttribute('aria-label',label.placeholder);
  const saveButton=button('+ Сохранить вариант',()=>{
   const saved=Studio.storeVersion(label.value.trim());paint();status.textContent=saved?'Снимок настроек добавлен в проект.':'Вариант доступен до закрытия файла.'
  });
  label.onkeydown=e=>{if(e.key==='Enter')saveButton.click()};
  note('Настройки хранятся в проекте на этом устройстве. Исходник, проявка RAW и дополнительные фотографии общие для всех вариантов.');
  Studio.snapshots().forEach((name,i)=>{
   const r=row();
   button((i+1)+' / '+name,()=>{Studio.applyVersion(i);refresh();paint()},r);
   const b=button('×',()=>{Studio.removeVersion(i);paint()},r);
   b.setAttribute('aria-label','Удалить вариант '+(i+1))
  })
 }
 function refresh(){
  lowResMode=false;clearTimeout(settleTimer);
  reading=true;
  try{renderFilmPipeline()}finally{reading=false}
 }
 function paint(){
  side.replaceChildren();status.textContent='Кадр до рамки и штампа · '+frame.width+' × '+frame.height+' px';
  d.dataset.mode=page;
  d.querySelectorAll('[data-page]').forEach(b=>selected(b,b.dataset.page===page));
  $('.ml-tabs').hidden=['picker','zone'].includes(page);
  draw();display.onclick=null;
  if(page==='scope')scopes();
  if(page==='ref')compare();
  if(page==='versions')versions();
  if(page==='picker'||page==='zone'){
   note(page==='picker'?'Нажми на нужный цвет. Диапазон HSL будет привязан к оттенку до выборочной коррекции.':'Нажми на снимок, чтобы переместить центр рабочей области.');
   if(page==='zone')button('Применить',()=>{Darkroom.place(Math.round(zone[0]*100),Math.round(zone[1]*100));d.close()});
   display.onclick=e=>{
    const b=display.getBoundingClientRect(),k=Math.min(b.width/display.width,b.height/display.height);
    const x=(e.clientX-b.left-b.width/2)/k/display.width+.5,y=(e.clientY-b.top-b.height/2)/k/display.height+.5;
    if(x<0||x>=1||y<0||y>=1)return;
    if(page==='zone'){zone=[x,y];draw();return}
    const [r,g,z]=ctx.getImageData(Math.floor(x*display.width),Math.floor(y*display.height),1,1).data;
    if(Math.max(r,g,z)-Math.min(r,g,z)<4){status.textContent='Слишком нейтральный пиксель. Выбери более насыщенный участок.';return}
    Darkroom.pick(Printing.hue(r,g,z));d.close()
   }
  }
  if(page==='zoom'){
   display.style.width=display.width+'px';display.style.height=display.height+'px';
   status.textContent='100% · '+frame.width+' × '+frame.height+' px'+(sourceImg.rawHalf?' · RAW проявлен в половинном разрешении':'');
   note('Масштаб 1:1 в браузере. Перемещай фрагмент мышью или пальцем.');
   view.scrollTo((display.width-view.clientWidth)/2,(display.height-view.clientHeight)/2)
  }else{display.style.width=display.style.height=''}
 }
 let busy=false;
 async function choose(name){
  if(busy||page===name)return;
  const was=page;page=name;
  if(page==='zoom'){
   busy=true;
   try{
    status.textContent='Подготовка полного разрешения…';
    await new Promise(r=>setTimeout(r,40));
    if(!d.open)return;
    reading=true;
    try{preparePreviewBuffer(Infinity);renderFilmPipeline('detail')}
    finally{reading=false;preparePreviewBuffer();renderFilmPipeline()}
   }catch(e){page='scope';refresh();showToast('Недостаточно памяти для полного разрешения')}
   finally{busy=false}
  }else if(was==='zoom')refresh();
  paint()
 }
 function open(name='scope'){
  if(!sourceImg||busy||d.open)return;
  page=name;zone=[(state.xGrade?.cx??50)/100,(state.xGrade?.cy??50)/100];
  refresh();d.showModal();paint()
 }
 let start;
 view.onpointerdown=e=>{
  if(page!=='zoom')return;
  view.setPointerCapture(e.pointerId);start=[view.scrollLeft+e.clientX,view.scrollTop+e.clientY]
 };
 view.onpointermove=e=>{if(start)view.scrollTo(start[0]-e.clientX,start[1]-e.clientY)};
 view.onlostpointercapture=()=>start=null;
 d.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>choose(b.dataset.page));
 d.onkeydown=e=>e.stopPropagation();
 d.onclose=()=>{if(d.open)return;frame=null;display.width=display.height=1;side.replaceChildren();start=null};
 $('[data-close]').onclick=()=>d.close();launch.onclick=()=>open();
 window.MonitorLab={open,capture,reset(){session++;reference?.close();reference=null;if(d.open)d.close()}}
})();
