(()=>{
'use strict';
const {profiles,master,clamp}=Optics,{surface,layers,geometry,paper,time}=ProcessLab;
const fresh=()=>({film:{},layers:[],space:{},time:{},paper:{},stock:'Нейтральная'});
const lab=()=>state.studio??=fresh();
const copy=x=>JSON.parse(JSON.stringify(x));
const dialog=document.createElement('dialog');
dialog.id='studio';dialog.setAttribute('aria-label','Студия');
dialog.innerHTML=`<div class="sbar">
 <button data-exit>Редактор</button>
 <div class="sbrand"><img src="assets/icons/icon.svg" alt="" width="30" height="30"><div>СВЕМА ЛАБ<small>СТУДИЯ</small></div></div>
 <button data-history="undo" aria-label="Отменить" title="Отменить (Ctrl+Z)"></button>
 <button data-history="redo" aria-label="Повторить" title="Повторить (Ctrl+Y)"></button>
 <button data-export>Экспорт</button>
</div>
<div class="srail"><div class="sinfo"><b>Студия</b><p></p></div><nav aria-label="Разделы студии"></nav></div>
<div class="swork"><div class="sview"><canvas></canvas></div><div class="sfoot"></div>
<div class="sstatus"><span></span><span></span></div></div>
<div class="spanel"></div>`;
document.body.append(dialog);
const $=s=>dialog.querySelector(s),view=$('.sview'),screen=$('canvas'),side=$('.spanel'),footer=$('.sfoot');
const tabs=['Эмульсия','Маски','Пространство','Время','Материал','Проект'];
let tab=0,active=0,highlight=false,zoom=false,split=0,base,original,images=[],file,key,versions=[],saved={},draft,loading=false;
const loads={};
function loadStock(id){
 const name=id==='full200'?'rails':Archive.isScan(id)?'scans25':id&&id!=='none'?'surface24':null;
 if(!name)return Promise.resolve();
 return loads[name]??=new Promise((ok,no)=>{
  const tag=document.createElement('script');tag.src='assets/'+name+'.js';
  tag.onload=()=>Promise.resolve(({rails:Negative.init,surface24:initSurface,scans25:initScans})[name]()).then(ok,no);
  tag.onerror=no;document.head.append(tag)
 }).catch(e=>{delete loads[name];throw e})
}
function textured(){
 const p=state.xGrade;
 return p&&(p.glass||p.retake||p.uneven)
}
function frames(id){
 const job=loadStock(id);
 return textured()||Archive.isScan(id)||(id==='full200'&&Mount.customized(state))?Promise.all([job,loadStock('ar40')]):job
}
const frameSet=()=>Promise.all(['full200','ar00','gold100'].map(frames));
function render(c,w,h){
 if(state.frame!=='none'||textured())frames(state.frame).catch(()=>showToast('Текстура недоступна'));
 const s=state.studio;
 if(dialog.open){
  base=surface(w,h);base.drawImage(c.canvas,0,0);
  original=lowResMode?fastPreviewCanvas:previewCanvas
 }
 if(s){geometry(c,w,h,s.space);time(c,w,h,s.time,images);layers(c,w,h,s);paper(c,w,h,s.paper)}
 if(dialog.open&&base?.canvas.width===w)paint(c.canvas);
 if(!lowResMode&&!loading&&!batch&&key&&frameLimit!==Infinity){
  const stamp=JSON.stringify(state);
  if(stamp!==lastState){clearTimeout(pending);pending=setTimeout(save,350)}
 }
}
function paint(rendered){
 if(!base||!dialog.open)return;
 const s=lab(),{width:w,height:h}=base.canvas;
 screen.width=w;screen.height=h;
 const c=screen.getContext('2d',{willReadFrequently:true});if(rendered&&!(tab===1&&highlight))c.drawImage(rendered,0,0);else{c.drawImage(base.canvas,0,0);
 geometry(c,w,h,s.space);time(c,w,h,s.time,images);layers(c,w,h,s,tab===1&&highlight?active:-1);paper(c,w,h,s.paper)}
 if(split){c.drawImage(original,0,0,w*split,h,0,0,w*split,h);c.fillStyle='white';c.fillRect(w*split,0,Math.ceil(w/650),h)}
 const m=s.layers[active];
 if(tab===1&&m?.points.length&&['Линия','Круг','Полигон'].includes(m.type)){
  c.beginPath();for(const [x,y] of m.points)c.lineTo(x*w,y*h);
  if(m.type==='Полигон')c.closePath();c.strokeStyle='#195cff';c.lineWidth=2;c.stroke()
 }
 fit()
}
function fit(){
 if(!screen.width)return;
 const pad=view.clientWidth<500?32:48;
 const k=zoom?1:Math.max(0,Math.min((view.clientWidth-pad)/screen.width,(view.clientHeight-pad)/screen.height));
 screen.style.width=screen.width*k+'px';screen.style.height=screen.height*k+'px'
}
new ResizeObserver(fit).observe(view);
let raf;
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
function commit(){historyButtons();saveToLocalStorage();requestRender();schedule()}
function change(fn,rebuild=true){pushHistoryEntry();fn();if(rebuild)panel();commit()}
const db=new Promise((ok,no)=>{
 const req=indexedDB.open('svema-studio',1);req.onupgradeneeded=()=>req.result.createObjectStore('projects');
 req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)
});
db.catch(()=>{});
async function get(k){
 const store=(await db).transaction('projects').objectStore('projects');
 return new Promise((ok,no)=>{const r=store.get(k);r.onsuccess=()=>ok(r.result);r.onerror=no})
}
let pending,lastState,batch=false,second=null,secondRequest=0;
async function setSecond(blob){
 const request=++secondRequest;
 const im=blob?await decode(blob):null;
 if(request!==secondRequest){im?.close();return false}
 second?.close();second=im;return true
}
function save(){
 if(batch)return;
 clearTimeout(pending);lastState=JSON.stringify(state);
 if(!loading&&key&&file){
  resume.hidden=false;resume.textContent='Продолжить · '+file.name;
  resume.onclick=async()=>{const rec=await get(await get('last'));if(rec)handleFileSelected(rec.file)}
 }
 if(!key||loading)return;
 const id=key,record={file,state:copy(state),versions:copy(versions),raw:readRawSettings(),second:second?.blob,images:images.map(i=>i.blob)};
 db.then(database=>{
  const tx=database.transaction('projects','readwrite'),o=tx.objectStore('projects');
  o.put(record,id);o.put(id,'last');tx.onabort=()=>showToast('Не удалось сохранить проект. Проверьте место в браузере.')
 }).catch(()=>showToast('Локальные проекты недоступны'))
}
function restore(v){
 state=copy(v);delete state.xVariantName;state.renderPending=false;
 withControlWritesSuppressed(restoreStateToUI);preparePreviewBuffer();requestRender()
}
async function decode(blob){const im=await createImageBitmap(blob);im.blob=blob;return im}
async function openFile(f){
 file=f;key=[f.name,f.size,f.lastModified].join('|');const id=key;
 loading=true;setSecond(null);images.forEach(im=>im.close());images=[];versions=[];state.studio=fresh();state.xStrokes=[];state.xGeometry='';
 undoStack=[];redoStack=[];updateUndoRedoButtons();
 try{
  const record=await get(id);if(key!==id)return;
  if(record){
   versions=record.versions||[];
   const pics=await Promise.all(record.images.map(decode));if(key!==id)return;
   images=pics;
   if(record.second){
    try{await setSecond(record.second)}catch{showToast('Не удалось открыть второй кадр')}
    if(key!==id)return
   }
   restore(record.state);
   if(rawFile&&record.raw){
    for(const [k,v] of Object.entries(record.raw)){const el=document.getElementById('raw'+k[0].toUpperCase()+k.slice(1));if(el)el.value=v}
    await redevelopRaw()
   }
   showToast('Проект восстановлен')
  }
 }catch(e){if(key===id){key=null;loading=false}console.warn(e);showToast('Не удалось восстановить проект. Копия сохранена без изменений.')}
 finally{if(key===id){loading=false;save()}}
}
const resume=document.createElement('button');resume.id='studioResume';resume.hidden=true;
document.querySelector('#dropZone').parentElement.after(resume);
get('last').then(id=>id&&get(id)).then(r=>{
 if(!r||key)return;resume.hidden=false;resume.textContent='Продолжить · '+r.file.name;
 resume.onclick=async()=>{const rec=await get(await get('last'));if(rec)handleFileSelected(rec.file)}
}).catch(()=>{});
try{saved=JSON.parse(localStorage.getItem('svema-films'))||{}}catch{}
function el(tag,text,root=side){const e=document.createElement(tag);if(text!=null)e.textContent=text;root.append(e);return e}
function btn(name,fn,root=side,on=false){const e=el('button',name,root);e.onclick=fn;if(on)e.className='chosen';return e}
function row(parent=side){const r=el('div',null,parent);r.className='srow';return r}
function pick(title,list,value,fn,root=side){
 const label=el('label',title,root),s=el('select',null,label);
 for(const x of list)s.add(new Option(x,x,false,x===value));
 s.onchange=()=>fn(s.value);return s
}
function range(obj,k,name,min=-100,max=100,init=0,root=side){
 const sections={ev:'Свет и тон',red:'Цветовые каналы',redCurve:'Кривые эмульсии',age:'Спектр и старение',amount:'Параметры'};
 if(sections[k])el('h4',sections[k],root);
 const format=v=>k==='ev'?(v/100).toFixed(2):v;
 const label=el('label',name,root),out=el('output',format(obj[k]??init),label),i=el('input',null,label);
 i.type='range';i.min=min;i.max=max;i.value=obj[k]??init;
 let before;
 i.oninput=()=>{before??=copy(state);obj[k]=+i.value;out.value=format(i.value);schedule()};
 i.onchange=()=>{if(before)pushHistoryEntry(before);before=null;commit()};
 i.ondblclick=()=>change(()=>obj[k]=init)
}
function film(obj,local=false){
 if(local)el('h4','Локальная эмульсия');
 const list={...profiles,...saved};
 pick('Профиль',Object.keys(list),obj.stock,x=>change(()=>{
  obj.stock=x;obj.film=copy(list[x])
 }));
 if(!local){
  const film=filmDatabase.find(f=>f.id===state.preset);
  pick('Базовая плёнка',filmDatabase.map(f=>f.name),film?.name,name=>change(()=>{
   applyPresetById(filmDatabase.find(f=>f.name===name).id);renderPresetsList()
  }));
  if(film?.type==='bw'){
   el('p','Основа чёрно-белая. Для цветных профилей и белой листвы выберите цветную основу.');
   btn('Перейти на цветную ДС-5М',()=>change(()=>{applyPresetById('ds5m');renderPresetsList()}))
  }
 }
 if(!local){
  const r=row(),input=el('input',null,r);input.setAttribute('aria-label','Имя эмульсии');input.placeholder='Имя эмульсии';input.maxLength=40;
  btn('Сохранить',()=>{
   const name=input.value.trim();if(!name||name in profiles||Object.hasOwn(saved,name)){input.placeholder='Укажите новое имя';input.value='';return}
   saved[name]=copy(obj.film);localStorage.setItem('svema-films',JSON.stringify(saved));obj.stock=name;panel();save()
  },r)
 }
 const p=obj.film;
 range(p,'ev','Экспозиция · EV',-300,300);
 for(const [k,n] of Object.entries({contrast:'Контраст',sat:'Насыщенность',temp:'Температура',shadow:'Тени',highlight:'Света',tone:'Тонирование',red:'Красный',green:'Зелёный',blue:'Синий',redCurve:'Кривая R',greenCurve:'Кривая G',blueCurve:'Кривая B',shift:'Сдвиг при экспозиции'}))range(p,k,n);
 for(const [k,n] of Object.entries({age:'Старение',ir:'ИК · белая листва',ortho:'Ортохром',falseColor:'Ложный цвет',...(!local?{density:'Зерно в полутонах',bloom:'Рассеяние'}:{})}))range(p,k,n,0);
 btn('Сбросить эмульсию',()=>change(()=>{obj.film={};obj.stock='Нейтральная'}))
}
function masks(s){
 const kinds=['Кисть','Линия','Круг','Полигон','Яркость','Цвет'];
 const r=row();r.classList.add('maskTypes');for(const type of kinds)btn('+ '+type,()=>change(()=>{
  s.layers.push({type,on:true,points:[],opacity:100,center:50,range:32,color:'#a03328',soft:6,size:10,film:{ev:35},stock:'Нейтральная'});
  active=s.layers.length-1;highlight=true
 }),r);
 active=Math.max(0,Math.min(active,s.layers.length-1));
 const m=s.layers[active];if(!m){el('p','Добавьте маску и настройте проявку внутри неё.');return}
 el('h4','Активная маска');const list=row();s.layers.forEach((a,i)=>btn((i+1)+' '+a.type,()=>{active=i;panel();paint()},list,i===active));
 const rr=row();
 for(const [k,n] of [['on','Вкл'],['inverse','Инверсия'],['intersect','Пересечение']])if(k!=='intersect'||active)btn(n,()=>change(()=>m[k]=!m[k]),rr,m[k]);
 btn('Показать',()=>{highlight=!highlight;paint();panel()},rr,highlight);
 btn('Удалить',()=>change(()=>s.layers.splice(active,1)),rr);
 if(m.type==='Цвет'){const e=el('input');e.type='color';e.value=m.color;e.onchange=()=>change(()=>m.color=e.value)}
 if(m.type==='Яркость')range(m,'center','Яркость',0);
 if(['Яркость','Цвет'].includes(m.type))range(m,'range','Допуск',1);
 else{
  el('p',m.type==='Полигон'?'Щёлкайте по вершинам контура.':'Протяните по фотографии для задания маски.');
  if(m.type==='Кисть')range(m,'size','Диаметр',1,70);
  if(['Кисть','Полигон'].includes(m.type))range(m,'soft','Растушёвка',0,40);
  btn('Очистить контур',()=>change(()=>{m.points=[];m.breaks=[]}))
 }
 range(m,'opacity','Непрозрачность',0);film(m,true)
}
function fx(s){
 const [obj,modes]=[
  [s.space,['Разрыв','Повтор','Пустота','Линза','Сдвиг','Симметрия','Петля']],
  [s.time,['Мультиэкспозиция','Последовательно','Силуэты','Щель','Выдержка','Дни']],
  [s.paper,['Химия','Ретикуляция','Мокрая бумага','Засветка','Красители','Контакт','Пересъёмка','Ксерокс']]
 ][tab-2];
 if(tab===3){
  el('p','Добавьте фотографии в порядке наложения. Они заполнят кадр с обрезкой по центру.');
  const input=el('input');input.type='file';input.multiple=true;input.accept='image/*';
  input.onchange=async()=>{try{
   const pics=await Promise.all([...input.files].map(decode));images.push(...pics);
   if(!obj.mode)Object.assign(obj,{mode:modes[0],amount:70,count:15});
   panel();commit()
  }catch{el('p','Не удалось прочитать файл')}}
  images.forEach((im,i)=>btn('×  '+(i+1)+' · '+im.blob.name,()=>{images.splice(i,1)[0].close();panel();commit()}))
 }
 const r=row();for(const mode of ['',...modes])btn(mode||'Выкл',()=>change(()=>Object.assign(obj,{amount:65,radius:32,x:50,y:50,count:tab===3?15:4,seed:19,...obj,mode})),r,(obj.mode||'')===mode);
 if(!obj.mode)return;
 const help={'Разрыв':'Разделяет кадр по вертикали и изменяет перспективу справа.','Повтор':'Повторяет вертикальную полосу вокруг X.','Пустота':'Растягивает пространство вокруг выбранной оси.','Симметрия':'Отражает правую часть вокруг оси X.','Щель':'Узкие вертикальные полосы берутся из разных кадров.','Дни':'Собирает один кадр из вертикальных фрагментов снимков.','Выдержка':'Усредняет экспозиции всех кадров.','Силуэты':'Сохраняет самые светлые участки каждого снимка.','Контакт':'Имитирует контактную печать с негатива.'};
 if(help[obj.mode])el('p',help[obj.mode]);
 range(obj,'amount','Сила',0);
 if(tab===2||obj.mode==='Засветка')range(obj,'x','Положение X',0);
 if(tab===2){
  if(['Разрыв','Линза','Сдвиг','Петля'].includes(obj.mode))range(obj,'y','Положение Y',0);
  if(!['Разрыв','Симметрия'].includes(obj.mode))range(obj,'radius','Радиус',1)
 }
 if(['Повтор','Петля','Щель','Ксерокс'].includes(obj.mode))range(obj,'count','Повторы',2,tab===3?100:10);
 if(tab===4&&!['Пересъёмка','Красители','Засветка'].includes(obj.mode))btn('Другой отпечаток',()=>change(()=>obj.seed++))
}

const keys={studio:'KeyL',compare:'KeyV',zoom:'Digit1',focus:'Tab'};
try{Object.assign(keys,JSON.parse(localStorage.getItem('svema-keys')||'{}'))}catch{}
function project(){
 el('p',(file?.name||'')+' · '+sourceImg.width+' × '+sourceImg.height+' px');
 el('p','Проект сохраняется в этом браузере. Повторное открытие файла возвращает правки. Варианты хранят настройки, фотографии во вкладке «Время» общие.');
 btn('+ Снимок обработки',()=>{versions.push(copy(state));save();panel()});
 versions.forEach((v,i)=>{const r=row();btn('Вариант '+(i+1)+' · '+(v.studio?.stock||v.preset),()=>{pushHistoryEntry();restore(v);commit();panel()},r);btn('×',()=>{versions.splice(i,1);panel();save()},r)});
 el('h3','История');
 const r=row();btn('← Отмена',()=>{undo();panel();commit()},r).disabled=!undoStack.length;
 btn('Повтор →',()=>{redo();panel();commit()},r).disabled=!redoStack.length;
 el('h3','Хранение');
 if(key)btn('Удалить локальную копию проекта',e=>{
  const b=e.currentTarget;b.textContent='Подтвердить удаление копии';
  b.onclick=async()=>{
   const database=await db,tx=database.transaction('projects','readwrite'),store=tx.objectStore('projects');
   store.delete(key);store.delete('last');key=null;resume.hidden=true;panel()
  }
 });
 else btn('Сохранить проект на устройстве',()=>{key=[file.name,file.size,file.lastModified].join('|');save();panel()});
 el('h3','Рабочая поверхность');
 pick('Фон',['Графит','Серый','Белый'],localStorage.getItem('svema-bg')||'Графит',theme);
 el('h3','Клавиши');
 for(const [k,n] of Object.entries({studio:'Студия',compare:'Сравнение',zoom:'Масштаб 1:1',focus:'Скрыть панели'})){
  btn(n+' · '+keys[k],e=>{
   e.currentTarget.textContent='Нажмите клавишу…';
   e.currentTarget.onkeydown=ev=>{
    ev.stopPropagation();ev.preventDefault();
    if(!ev.ctrlKey&&!ev.altKey&&!ev.metaKey&&ev.code!=='Escape'&&!Object.values(keys).includes(ev.code)){
     keys[k]=ev.code;localStorage.setItem('svema-keys',JSON.stringify(keys))
    }
    panel()
   }
  })
 }
}
function theme(name){
 document.documentElement.style.setProperty('--bench',({'Графит':'#202123','Серый':'#808080','Белый':'#fafafa'})[name]);
 localStorage.setItem('svema-bg',name)
}
try{theme(localStorage.getItem('svema-bg')||'Графит')}catch{}
const hints=['Плёнка, цвет и тон. Сохраните свою эмульсию как профиль.','Выберите область кадра и настройте её отдельно.','Деформация, отражение и повтор фрагментов.','Совместите несколько снимков в одном кадре.','Фактура эмульсии, бумага и фотопечать.','Варианты обработки и параметры рабочего места.'];
const groups=['Плёнка и профиль','Добавить маску','Преобразование','Исходные кадры','Способ печати','Текущий снимок'];
function historyButtons(){
 $('[data-history=undo]').disabled=!undoStack.length;
 $('[data-history=redo]').disabled=!redoStack.length;
}
function panel(){
 historyButtons();
 $('.sinfo p').textContent=hints[tab];
 $('.sstatus span').textContent=file?.name||'Кадр';
 $('.sstatus span:last-child').textContent=sourceImg.width+' × '+sourceImg.height+' PX';

 side.replaceChildren();view.classList.toggle('drawing',tab===1);
 [...$('nav').children].forEach((b,i)=>{b.classList.toggle('chosen',i===tab);b.setAttribute('aria-pressed',String(i===tab))});
 el('h3',tabs[tab]);el('h4',groups[tab]);
 const s=lab();
 if(tab===0)film(s);else if(tab===1)masks(s);else if(tab===5)project();else fx(s);
 for(const [i,h] of [...side.querySelectorAll('h4,h3:not(:first-child)')].entries()){
  h.dataset.index=String(i+1).padStart(2,'0')
 }
}
tabs.forEach((n,i)=>{
 const b=btn(n,()=>{tab=i;side.scrollTop=0;panel();paint()},$('nav'));
 b.dataset.index='0'+(i+1);b.dataset.short=['Эмульсия','Маски','Простр.','Время','Материал','Проект'][i]
});
LabUI.decorate($('[data-exit]'),'back');
LabUI.decorate($('[data-export]'),'export');
for(const b of dialog.querySelectorAll('[data-history]')){
 const f=b.dataset.history;LabUI.decorate(b,f,true);
 b.onclick=()=>{if(f==='undo')undo();else redo();panel();commit()}
}
const toggleZoom=()=>{zoom=!zoom;preparePreviewBuffer();view.classList.toggle('zoomed',zoom);zoomBtn.classList.toggle('chosen',zoom);fit()};
const zoomBtn=btn('1:1',toggleZoom,footer);
const toggleSplit=()=>{split=split?0:.5;slider.value=split*100;paint()};
LabUI.decorate(btn('До / после',toggleSplit,footer),'compare');
const slider=el('input',null,footer);slider.type='range';slider.value=0;slider.setAttribute('aria-label','Граница сравнения');slider.oninput=()=>{split=slider.value/100;paint()};
$('[data-export]').onclick=()=>{dialog.close();openExportDialog()};
const focus=btn('Без панелей',()=>{const on=dialog.classList.toggle('sFocus');focus.classList.toggle('chosen',on);focus.querySelector('span').textContent=on?'Панели':'Без панелей'},footer);
LabUI.decorate(focus,'focus');
function open(){
 if(dialog.open)return;
 if(!sourceImg){document.getElementById('fileUploader').click();return}
 dialog.showModal();panel();requestRender()
}
$('[data-exit]').onclick=()=>dialog.close();
dialog.onclose=()=>{
 if(dialog.classList.contains('sFocus'))focus.click();
 if(dialog.querySelector('.labPop'))LabUI.dismiss();
 base=original=null;screen.width=screen.height=1;
 if(zoom){zoom=false;zoomBtn.classList.remove('chosen');view.classList.remove('zoomed');preparePreviewBuffer()}
 save();requestRender()
};
document.getElementById('labPlus').onclick=open;
function point(e){const r=screen.getBoundingClientRect();return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]}
screen.onpointerdown=e=>{
 const m=lab().layers[active];
 if(tab!==1||!m||['Цвет','Яркость'].includes(m.type))return;
 e.preventDefault();screen.setPointerCapture(e.pointerId);pushHistoryEntry();
 if(m.type==='Полигон'){m.points.push(point(e));commit();return}
 draft=m;
 if(m.type==='Кисть'){m.breaks??=[];m.breaks.push(m.points.length);m.points.push(point(e),point(e))}
 else m.points=[point(e),point(e)];
 schedule()
};
screen.onpointermove=e=>{
 if(!draft)return;
 if(draft.type==='Кисть')draft.points.push(point(e));else draft.points[1]=point(e);schedule()
};
screen.onlostpointercapture=()=>{if(draft){draft=null;commit()}};
window.addEventListener('keydown',e=>{
 if(dialog.open&&(e.ctrlKey||e.metaKey)&&!e.target.matches('input:not([type=range]),textarea')&&['KeyZ','KeyY'].includes(e.code)){
  e.preventDefault();e.stopImmediatePropagation();
  if(e.code==='KeyY'||e.shiftKey)redo();else undo();
  panel();commit();return
 }
 if(e.target.closest('.labPop')||e.target.onkeydown||!sourceImg||!document.getElementById('editorPage').offsetWidth||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.closest('input,select,textarea,[contenteditable=true]')||document.querySelector('dialog[open]:not(#studio),.export-overlay.visible,.crop-overlay.visible'))return;
 const action=Object.keys(keys).find(k=>keys[k]===e.code);if(!action)return;
 if(dialog.open&&action==='focus'){if(e.code==='Tab')return;e.preventDefault();focus.click();return}
 e.preventDefault();e.stopImmediatePropagation();
 if(action==='focus')return document.getElementById('focusMode').click();
 if(action==='studio')return dialog.open?dialog.close():open();
 if(!dialog.open)open();if(action==='compare')toggleSplit();else toggleZoom()
},true);
document.addEventListener('click',e=>{if(e.target.closest('[data-tab=frame],[data-tab=style],#passport'))frameSet().catch(()=>showToast('Текстуры недоступны'))},true);
window.addEventListener('pagehide',save);
window.Studio={preview(c,w,h,s){
 if(s){geometry(c,w,h,s.space);time(c,w,h,s.time,images);layers(c,w,h,s);paper(c,w,h,s.paper)}
},setSecond,get second(){return second},snapshots(){
  return versions.map(v=>v.xVariantName||[filmDatabase.find(f=>f.id===v.preset)?.name||v.preset,
   v.frame!=='none'?Archive.labels[v.frame]:''].filter(Boolean).join(' · '))
 },storeVersion(label){const v=copy(state);if(label)v.xVariantName=label;versions.push(v);save();return !!key},
 applyVersion(i){if(!versions[i])return;pushHistoryEntry();restore(versions[i]);save()},
 removeVersion(i){versions.splice(i,1);save()},batch(value){batch=value},native:()=>dialog.open&&zoom,render,master,frames,frameSet,openFile,save,open,changing(){loading=true;key=null}};
})();
