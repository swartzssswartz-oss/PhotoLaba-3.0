(() => {
 'use strict';
 const db=FilmStock.byId,find=id=>filmDatabase.find(f=>f.id===id);
 const node=(tag,parent,cls='',label='')=>{
  const el=document.createElement(tag);el.className=cls;el.textContent=label;
  if(parent)parent.append(el);return el
 };
 const button=(parent,label,fn,cls='')=>{
  const b=node('button',parent,cls,label);b.type='button';b.onclick=fn;return b
 };
 const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
 const by=id=>document.getElementById(id),rows=by('presetsList');
 const tools=node('div',null);tools.id='stock-tools';
 document.querySelector('#section-presets .filter-group').before(tools);
 const read=key=>{try{return JSON.parse(localStorage.getItem('svema.stock.'+key))}catch{return null}};
 const store=(key,v)=>{try{localStorage.setItem('svema.stock.'+key,JSON.stringify(v))}catch{showToast('Не удалось сохранить настройки списка')}};
 const ids=key=>{const a=read(key);return Array.isArray(a)?a.filter(id=>Object.hasOwn(db,id)):[]};
 const stars=new Set(ids('stars'));
 let recent=ids('recent'),view='all',keep=read('keep')===true,compareIds=[];
 const head=document.querySelector('#section-presets .panel-block--compact');
 const title=head.querySelector('.panel-title');
 const openCard=button(head,'',()=>passport(state.preset),'stock-card');
 title.after(openCard);
 openCard.title='Паспорт эмульсии';openCard.setAttribute('aria-label','Открыть паспорт эмульсии');
 const top=node('div',tools,'stock-top');
 const star=button(top,'☆ Избранное',()=>filter('stars'));
 const clock=button(top,'Недавние',()=>filter('recent'));
 const four=button(top,'2 × 2',()=>compare());
 four.title='Сравнить четыре плёнки';four.setAttribute('aria-label',four.title);
 const mix=node('label',tools,'stock-strength');
 const str=node('span',mix,'','Сила плёнки'),amount=node('input',mix),value=node('output',mix);
 Object.assign(amount,{type:'range',min:0,max:150,step:1,value:100});
 amount.setAttribute('aria-label','Сила плёнки');
 const remember=node('label',tools,'stock-keep'),check=node('input',remember);
 check.type='checkbox';check.checked=keep;
 node('span',remember,'','Сохранять ручные правки');
 remember.title='Переносить изменения зерна, цвета, проявки и свечения относительно рецепта. Кадрирование, экспозиция и локальные правки сохраняются всегда.';
 check.onchange=()=>{keep=check.checked;store('keep',keep);invalidate();update()};
 let before;
 amount.oninput=()=>{
  before??=structuredClone(state);
  state.filmAmount=+amount.value;value.textContent=amount.value+'%';
  requestRenderLive()
 };
 amount.onchange=()=>{if(before){pushHistoryEntry(before);before=null;saveToLocalStorage();invalidate();requestRender()}};
 value.title='Двойной щелчок — 100%';
 value.ondblclick=()=>{amount.value=100;amount.oninput();amount.onchange()};
 function sync(){
  const id=state.preset,p=db[id];if(!p)return;
  const old=state.filmModel!==2;
  const res=p.ref?.match(/\d+ лин\/мм/)?.[0];
  by('hudRes').previousElementSibling.textContent=old||res?'Разрешение':'Тип';
  by('hudRes').textContent=old?find(id).res:res||p.kind;
  by('hudGost').previousElementSibling.textContent=!old&&(!p.ref||p.id==='mikrat200')?'Каталог':'Чувствит.';
  by('hudGost').textContent=find(id).gost;
  by('hudDev').textContent=state.devType==='st2'?'СТ-2':FilmEngine.Developer.RECIPES[state.devType]?.label||p.process;
  title.textContent=old?'Прежний рецепт':'Паспорт эмульсии';
  openCard.textContent=p.name+'  ↗';openCard.setAttribute('aria-label','Паспорт эмульсии · '+p.name);
  amount.disabled=old;amount.value=state.filmAmount??100;
  value.textContent=old?'—':amount.value+'%';
  mix.title=old?'Выбери плёнку для перехода на обновлённый профиль':'0–150%. Двойной щелчок по числу возвращает 100%.';
  for(const r of rows.querySelectorAll('[data-id]')){
   const on=id===r.dataset.id;r.classList.toggle('active',on);
   const b=r.querySelector('.stock-choose');if(b)pressed(b,on)
  }
  document.querySelectorAll('#section-presets .tab-item').forEach(b=>b.classList.toggle('active',b.dataset.filter===state.activeFilter));
  pressed(star,view==='stars');pressed(clock,view==='recent')
 }
 function filter(name){
  hide();view=view===name?'all':name;
  state.activeFilter='all';by('findFilm').value='';renderPresetsList();rows.scrollTop=0
 }
 document.querySelectorAll('#section-presets .tab-item').forEach(b=>b.addEventListener('click',()=>{
  view='all';hide();rows.scrollTop=0;sync()
 },true));
 function record(id){
  recent=[id,...recent.filter(k=>k!==id)].slice(0,16);
  store('recent',recent);hide();sync()
 }
 const overlay=node('div',document.body,'stock-hover');overlay.hidden=true;
 const large=node('canvas',overlay),tag=node('span',overlay);
 let timer=0,owner=null,sourceKey='',rev=0;
 function hide(){clearTimeout(timer);owner=null;overlay.hidden=true}
 function invalidate(){hide();rev++;sourceKey=''}
 const cache=new Map();
 function sample(max){
  const src=previewCanvas,k=Math.min(1,max/Math.max(src.width,src.height));
  const tmp=node('canvas');tmp.width=Math.max(1,Math.round(src.width*k));tmp.height=Math.max(1,Math.round(src.height*k));
  const q=tmp.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(src,0,0,tmp.width,tmp.height);
  return tmp
 }
 function draw(cv,id,src,full=false){
  const s=FilmStock.next(state,id,keep),w=cv.width=src.width,h=cv.height=src.height;
  const c=cv.getContext('2d',{willReadFrequently:true});
  s.lutEngine=false;s.grainLock=true;s.defectLock=true;
  if(!full){
   const C=FilmEngine.Core.prepareColor(s,filmDatabase,FILM_COLOR_SCIENCE);
   c.drawImage(src,0,0);const data=c.getImageData(0,0,w,h);
   C.run(data.data,w*h,w,h);c.putImageData(data,0,0);return
  }
  const stats={...FilmEngine.Lut.last};
  try{
   FilmEngine.Core.render({ctx:c,canvas:cv,previewCanvas:src,state:s,filmDatabase,filmColorScience:FILM_COLOR_SCIENCE,applyChroma:(a,b)=>applyChroma(a,b,c),extLut:window.SvemaExtLut});
   Experimental.render(c,w,h,s);Printing.render(c,w,h,s.xGrade);
   Studio.preview(c,w,h,s.studio);
   const info={...passportInfo(),film:find(id),dev:db[id].process};
   let box;
   if(s.frame!=='none'){
    const copy=node('canvas');copy.width=w;copy.height=h;copy.getContext('2d').drawImage(cv,0,0);
    box=LabFilm.drawFrame(cv,copy,s,info,Math.max(w,h))
   }
   Warp.render(c,s.xWarp);
   if(s.imprint)renderLabImprint(w,h,box,c,info);
   if(s.border?.mode)applyMatBorder(s.border,cv,c)
  }finally{Object.assign(FilmEngine.Lut.last,stats)}
 }
 function hover(b,id){
  hide();if(!sourceImg||!matchMedia('(hover:hover) and (min-width:901px)').matches||id===state.preset&&state.filmModel===2&&keep)return;
  owner=b;
  timer=setTimeout(()=>{
   if(!b.isConnected||owner!==b||!b.matches(':hover')||document.querySelector('dialog[open]'))return;
   const r=canvas.getBoundingClientRect();if(r.width<2||r.height<2)return;
   draw(large,id,sample(740),true);
   Object.assign(overlay.style,{top:r.top+'px',left:r.left+'px',width:r.width+'px',height:r.height+'px'});
   tag.textContent=db[id].name+' · просмотр';overlay.hidden=false
  },200)
 }
 ['scroll','resize','blur','pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,hide,true));
 let srcSmall,srcOwner,job=0;
 const visible=new Set();
 function queue(){
  if(job||!srcSmall)return;
  job=requestAnimationFrame(()=>{
   job=0;const start=performance.now();
   for(const cv of visible){
    if(!cv.isConnected||cv.dataset.rev===String(rev))continue;
    const id=cv.dataset.key;
    let cached=cache.get(id);
    if(!cached){
     cached=node('canvas');draw(cached,id,srcSmall);cache.set(id,cached)
    }
    cv.width=cached.width;cv.height=cached.height;
    cv.getContext('2d').drawImage(cached,0,0);cv.dataset.rev=rev;
    if(performance.now()-start>9){queue();break}
   }
  })
 }
 const io=new IntersectionObserver(entries=>{
  for(const item of entries)if(item.isIntersecting)visible.add(item.target);else visible.delete(item.target);
  queue()
 },{root:rows,rootMargin:'70px'});
 function update(){
  if(!sourceImg||!previewCanvas.width)return;
  const k=FilmEngine.Lut.colorKey(state,true)+JSON.stringify([state.cropRect,state.rotation,keep,previewCanvas.width,previewCanvas.height]);
  if(k===sourceKey&&srcOwner===sourceImg)return;
  sourceKey=k;srcOwner=sourceImg;cache.clear();rev++;
  srcSmall=sample(110);queue()
 }
 function list(container){
  if(state.activeFilter!=='all')view='all';
  io.disconnect();visible.clear();hide();
  const items=view==='recent'?recent.map(find):filmDatabase.filter(f=>(state.activeFilter==='all'||state.activeFilter===f.type)&&(view!=='stars'||stars.has(f.id)));
  if(!items.length)node('div',container,'presets-empty',view==='stars'?'Нажми на звезду рядом с плёнкой, чтобы добавить её сюда.':'Здесь появятся недавно выбранные плёнки.');
  for(const f of items){
   const p=db[f.id],r=node('div',container,'preset-row stock-row');r.dataset.id=f.id;
   const b=button(r,'',null,'stock-choose'),cv=node('canvas',b);cv.dataset.key=f.id;io.observe(cv);
   const meta=node('span',b,'stock-meta');
   node('strong',meta,'',p.name);
   node('small',meta,'',(p.ref&&f.id!=='mikrat200'?f.gost+' · ':'')+p.kind);
   b.onpointerenter=()=>hover(b,f.id);b.onpointerleave=hide;
   const fav=button(r,'',e=>{
    e.stopPropagation();if(stars.has(f.id))stars.delete(f.id);else stars.add(f.id);
    store('stars',[...stars]);if(view==='stars')renderPresetsList();else mark()
   },'stock-fav');
   function mark(){
    const on=stars.has(f.id);pressed(fav,on);fav.textContent=on?'★':'☆';
    fav.title=(on?'Убрать из избранного · ':'В избранное · ')+p.name;fav.setAttribute('aria-label',fav.title)
   }
   mark();
   r.onclick=()=>{hide();selectPreset(f.id)}
  }
  sync();update()
 }
 const d=node('dialog',document.body);d.id='stock-dialog';
 d.onkeydown=e=>e.stopPropagation();
 d.onclose=()=>{d.replaceChildren()};
 function open(name,mode){
  hide();d.replaceChildren();d.dataset.mode=mode;
  const top=node('div',d,'stock-head');node('strong',top,'',name);button(top,'Закрыть ×',()=>d.close());
  d.setAttribute('aria-label',name);if(!d.open)d.showModal()
 }
 function compare(){
  if(!sourceImg)return;
  open('Сравнение плёнок','compare');
  const base=state.preset;
  compareIds=[...new Set([base,...compareIds,...stars,...recent,...filmDatabase.filter(f=>f.type===find(base)?.type).map(f=>f.id)])].slice(0,4);
  const grid=node('div',d,'stock-grid'),src=sample(600);
  const panels=compareIds.map((id,i)=>{
   const box=node('div',grid,'stock-slot'),photo=button(box,'',()=>use(i));
   const cv=node('canvas',photo);
   const bar=node('div',box,'stock-bar');
   const sel=node('select',bar);sel.setAttribute('aria-label','Плёнка '+(i+1));
   for(const f of filmDatabase)sel.add(new Option(db[f.id].name,f.id));
   sel.value=id;sel.onchange=()=>{compareIds[i]=sel.value;paint(i)};
   button(bar,'Применить',()=>use(i));return {photo,cv}
  });
  function paint(i){
   const id=compareIds[i],{cv,photo}=panels[i];
   photo.title='Применить '+db[id].name;photo.setAttribute('aria-label',photo.title);
   draw(cv,id,src,true)
  }
  function use(i){d.close();selectPreset(compareIds[i])}
  panels.forEach((p,i)=>paint(i));
  node('div',d,'stock-foot','Выбери плёнку под каждым кадром. Нажатие на фотографию применяет её профиль.')
 }

 function passport(id){
  const p=db[id],old=state.filmModel!==2;
  open(p.name,'passport');
  const body=node('div',d,'stock-body');
  node('div',body,'stock-kind',p.kind+'  /  '+(p.ref?'Справочные данные и модель':'Модель по типу эмульсии'));
  node('p',body,'',p.desc);
  const plate=node('canvas',body,'stock-curve');plate.width=960;plate.height=308;
  const v=FilmStock.next({...defaultState,filmAmount:100},id),C=FilmEngine.Core.prepareColor(v,filmDatabase,FILM_COLOR_SCIENCE);
  const pixels=new Uint8ClampedArray(256*4);
  for(let i=0;i<256;i++)pixels.set([i,i,i,255],i*4);
  C.run(pixels,256,256,1);
  const c=plate.getContext('2d');c.fillStyle='#090a0b';c.fillRect(0,0,960,308);
  const line=(x,y,w,h)=>{c.beginPath();c.moveTo(x,y);c.lineTo(w,h);c.stroke()};
  c.strokeStyle='#353940';c.lineWidth=2;
  for(let i=0;i<=4;i++){line(20+i*230,18,20+i*230,290);line(20,18+i*68,940,18+i*68)}
  c.strokeStyle='#747981';c.setLineDash([10,10]);line(20,290,940,18);c.setLineDash([]);
  for(let k=0;k<(p.bw?1:3);k++){
   c.beginPath();c.strokeStyle=p.bw?'#d8e4fc':['#fc7a6b','#64d999','#6ba0ff'][k];c.lineWidth=4;
   for(let i=0;i<256;i++)c.lineTo(20+i*920/255,290-pixels[i*4+k]*272/255);
   c.stroke()
  }
  node('small',body,'','Тональная кривая модели при 100% · вход по горизонтали, выход по вертикали');
  const chips=node('div',body,'stock-chips');
  const colors=[[23,26,35],[65,82,109],[44,117,140],[96,126,64],[182,56,41],[202,147,108],[217,208,173],[237,237,237]];
  const data=new Uint8ClampedArray(colors.flatMap(rgb=>[...rgb,255]));
  C.run(data,colors.length,colors.length,1);
  colors.forEach((a,i)=>{const e=node('i',chips);e.style.background='rgb('+data.slice(i*4,i*4+3).join(',')+')'});
  node('small',body,'','Палитра на стандартных образцах редактора');
  const table=node('dl',body);
  for(const [name,info] of [['Модель проявки',p.process],['Зерно',(p.recipe.grain<16?'Мелкое':p.recipe.grain<27?'Среднее':'Крупное')+(p.bw?' · моно':' · цветное')],['Широта',p.latitude],['Свет',p.light],['Стартовая поправка',p.ev]]){
   node('dt',table,'',name);node('dd',table,'',info)
  }
  if(p.ref)node('p',body,'stock-ref',p.ref+'\nД. С. Гурлев, «Справочник по фотографии», 1986 г.');
  node('small',body,'',p.ref?'Кривая и цвета рассчитаны редактором. Экспокоррекция дана как ориентир.':'Точное соответствие маркировки и характеристик исходной эмульсии не подтверждено. Название сохранено из каталога. Экспокоррекция ориентировочная.');
  const actions=node('div',body,'stock-actions');
  button(actions,old?'Включить новый профиль':'Вернуть прежний рецепт',()=>{
   d.close();pushHistoryEntry();
   if(old)Object.assign(state,FilmStock.next({...state,filmAmount:100},id));
   else{
    const f=find(id);
    for(const key of Object.keys(p.recipe))state[key]=defaultState[key];
    Object.assign(state,NEUTRAL_RECIPE,f.recipe,{filmModel:1,filmAmount:100})
   }
   withControlWritesSuppressed(restoreStateToUI);saveToLocalStorage();requestRender()
  });
  button(actions,'Сравнить 2 × 2',compare)
 }
 window.FilmShelf={sync,update,record,invalidate,list,keep:()=>keep,compare,passport};
 renderPresetsList();sync()
})();
