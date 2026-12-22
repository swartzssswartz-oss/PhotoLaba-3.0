const Z=(()=>{
'use strict';
const E=Edition,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),clone=structuredClone;
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,label)=>'<button type="button" data-z="'+id+'">'+label+'</button>';
const num=(id,name,v,min,max,step=1)=>'<label>'+name+'<input type="number" data-zn="'+id+'" value="'+v+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
const check=(id,name,v)=>'<label class="zc"><input type="checkbox" data-zn="'+id+'" '+(v?'checked':'')+'>'+name+'</label>';
const opts=(id,name,v,list)=>'<label>'+name+'<select data-zn="'+id+'">'+list.map(([a,b])=>'<option value="'+esc(a)+'" '+(a==v?'selected':'')+'>'+esc(b)+'</option>').join('')+'</select></label>';
const dialog=document.createElement('dialog');dialog.id='zDialog';document.body.append(dialog);
let active=0,multi=[],pan=null,styleCopy=null,drag=null,sequence=0,dragItem,range=null,loadedFonts=new Set();
const page=l=>clamp(Math.floor((l.x+l.w/2)/W),0,S.n-1);
const selected=l=>l.id===sel||multi.includes(sel)&&multi.includes(l.id);
const selection=()=>S.L.filter(selected);
const members=l=>l.group?S.L.filter(x=>x.group===l.group):[l];
const select=(l,extend=false)=>{
 let ids=extend?selection().map(x=>x.id):[];
 const add=l?members(l).map(x=>x.id):[];
 ids=extend&&ids.includes(l?.id)?ids.filter(x=>!add.includes(x)):[...new Set([...ids,...add])];
 sel=ids.includes(l?.id)?l.id:ids.at(-1)||null;multi=ids;pan=null;
 if(l)active=page(l)
};
function resetView(){pan=null;multi=[];active=clamp(active,0,S.n-1);refresh()}
function commit(){push();all()}
function pop(title,content,done,submit='Применить'){
 if(dialog.open)dialog.close();
 dialog.className='';dialog.innerHTML='<form><div class="zh"><strong>'+title+'</strong><button type="button" aria-label="Закрыть" data-close>×</button></div><div class="zb">'+content+'</div>'+(done?'<button class="zOk">'+submit+'</button>':'')+'</form>';
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.onsubmit=e=>{
  e.preventDefault();const data={};
  dialog.querySelectorAll('[data-zn]').forEach(el=>data[el.dataset.zn]=el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:el.value);
  dialog.close();done?.(data)
 };dialog.showModal()
}
function jump(i){
 active=clamp(i,0,S.n-1);select(null);all();
 const b=$('#st');b.scrollLeft=$('#wr').offsetLeft+(active+.5)*W*sc-b.clientWidth/2;draw();mark()
}
function mark(){
 document.querySelectorAll('#zPages [data-p]').forEach(b=>b.classList.toggle('current',+b.dataset.p===active));
 const b=$('#zPages .current');
 if(b){
  const strip=b.parentElement,r=b.getBoundingClientRect(),s=strip.getBoundingClientRect();
  strip.scrollLeft+=Math.min(0,r.left-s.left)+Math.max(0,r.right-s.right)
 }
}
function refresh(){
 active=clamp(ly()?page(ly()):active,0,S.n-1);
 const r=$('#zPages'),seq=++sequence;
 r.innerHTML='<div class="zStrip">'+S.bg.map((_,i)=>'<button data-p="'+i+'" draggable="true" title="Страница '+(i+1)+'"><span>'+E.fmt(i)+'</span></button>').join('')+'</div><div class="zOps">'+btn('prev','←')+btn('next','→')+btn('duplicate','Дубль')+btn('blank','＋')+btn('remove','−')+'</div>';
 const names=['Переместить влево','Переместить вправо','Дублировать','Вставить пустую','Удалить'];
 r.querySelectorAll('.zOps button').forEach((b,i)=>{b.title=names[i];b.setAttribute('aria-label',names[i])});mark();
 requestAnimationFrame(async()=>{
  for(const b of r.querySelectorAll('[data-p]')){
   if(seq!==sequence)return;
   try{const thumb=await E.render(+b.dataset.p,Math.min(122,Math.max(8,Math.round(90*W/H()))),false,true);if(seq===sequence)b.prepend(thumb)}catch{b.title='Не удалось загрузить фото'}
  }
 })
}
function remap(order,to){
 // A continuous spread is anchored to the page containing its centre.
 const L=[],groups=new Map();
 for(const l of S.L){
  const from=page(l);
  let first=true;
  order.forEach((index,n)=>{
   if(index!==from)return;
   const x={...l,x:l.x+(n-from)*W};
   if(!first){
    x.id=nid();
    if(x.group){if(!groups.has(x.group))groups.set(x.group,nid());x.group=groups.get(x.group)}
   }
   first=false;L.push(x)
  })
 }
 S.bg=order.map(i=>i===-1?BG:S.bg[i]);S.n=order.length;S.L=L;select(null);active=to;push();jump(to)
}
const indices=()=>Array.from({length:S.n},(_,i)=>i);
function move(i,j){
 if(i===j||j<0||j>=S.n)return;
 const order=indices();order.splice(j,0,...order.splice(i,1));remap(order,j)
}
async function remove(){
 if(S.n<2)return;
 const i=active;
 if(!await LabUI.ask('Удалить страницу '+(i+1)+' и слои с центром на ней?'))return;
 remap(indices().filter(n=>n!==i),Math.min(i,S.n-2))
}
function insert(i,copy=false){const order=indices();order.splice(i,0,copy?i-1:-1);remap(order,i)}
function grid(){return {cols:4,rows:4,margin:48,gap:0,visible:false,rulers:false,snap:true,x:[],y:[],...S.layout}}
function guides(g,axis){
 const dimension=axis==='x'?W:H(),n=axis==='x'?g.cols:g.rows,m=Math.min(g.margin,dimension/2),a=[0,dimension/2,dimension];
 if(g.visible)for(let i=0;i<=n;i++){
  const pos=m+i*(dimension-2*m)/n;
  if(i&&i<n&&g.gap)a.push(pos-g.gap/2,pos+g.gap/2);else a.push(pos)
 }
 return [...a,...g[axis]]
}
function overlay(){
 const p=$('#pc'),g=grid();p.querySelectorAll('.zOverlay').forEach(e=>e.remove());
 for(let i=0;i<S.n;i++){
  if(S.numbers){const e=document.createElement('div');E.paint(e,E.folio(i));e.classList.add('zOverlay');p.append(e)}
  if(!g.visible&&!g.rulers&&!g.x.length&&!g.y.length)continue;
  const e=document.createElement('div');e.className='zOverlay zGrid';e.style.left=i*W+'px';e.style.width=W+'px';
  const line=(axis,t,cls='')=>'<i class="'+axis+' '+cls+'" style="'+(axis==='x'?'left':'top')+':'+t+'px"></i>';
  for(const axis of ['x','y']){
   if(g.visible)e.innerHTML+=guides(g,axis).slice(3).map(t=>line(axis,t)).join('');
   e.innerHTML+=g[axis].map(t=>line(axis,t,'custom')).join('');
   if(g.rulers)for(let t=0;t<(axis==='x'?W:H());t+=Math.ceil(50/sc/50)*50){
    const b=document.createElement('b');b.style.cssText='transform:scale('+1/sc+');'+(axis==='x'?'left:'+t+'px;top:0':'top:'+t+'px;left:0');b.textContent=t;e.append(b)
   }
  }
  if(g.visible)e.innerHTML+='<div style="inset:'+g.margin+'px"></div>';
  p.append(e)
 }
}
function layout(){
 const g=grid();pop('Сетка и направляющие',check('visible','Сетка и безопасные поля',g.visible)+check('rulers','Линейки',g.rulers)+check('snap','Привязка к сетке и слоям',g.snap)+
 '<div class="zTwo">'+num('cols','Колонки',g.cols,1,24)+num('rows','Строки',g.rows,1,24)+num('margin','Поля, px',g.margin,0,Math.floor(Math.min(W,H())/2))+num('gap','Средник, px',g.gap,0,100)+'</div>'+
 ['x','y'].map(a=>'<label>Направляющие '+a.toUpperCase()+' · px через запятую<input data-zn="'+a+'" value="'+esc(g[a].join(', '))+'"></label>').join(''),d=>{
  for(const a of ['x','y'])d[a]=d[a].split(/[,; ]+/).map(Number).filter(v=>v>0&&v<(a==='x'?W:H()));
  S.layout=d;commit()
 })
}
function settings(custom=false){
 const c=E.cfg(),[mw,mh]=sizeForForm();
 function sizeForForm(){return custom&&S.fmt!=='custom'?[210,297]:E.size()}
 const fields=opts('format','Бумага',custom?'custom':S.fmt,[...Object.keys(E.sizes).map(k=>[k,k]),...(!E.sizes[S.fmt]&&S.fmt!=='custom'?[[S.fmt,S.fmt]]:[]),['custom','Свой размер']])+
 '<div class="zTwo">'+num('mw','Ширина, мм',+mw.toFixed(2),10,1200,.01)+num('mh','Высота, мм',+mh.toFixed(2),10,1200,.01)+'</div>'+
 opts('mode','Растровый экспорт',custom?'dpi':c.mode,[['screen','Экран · 1080 px'],['source','По детализации оригиналов'],['dpi','По размеру бумаги'],['custom','Задать ширину']])+
 '<div class="zTwo">'+opts('dpi','DPI',c.dpi,[150,300,600].map(v=>[v,v]))+num('width','Ширина, px',c.width,100,16384)+'</div>'+
 num('bleed','Зеркальный вылет, мм',c.bleed,0,15,.5)+check('marks','Метки реза · дополнительное поле 5 мм',c.marks)+check('book','Спуск под скрепку · добавлять пустые до кратности 4',c.book)+
 '<p>PDF сохраняет растровые страницы. Для векторного текста выберите «Печать · PDF» и сохраните через браузер при масштабе 100% без полей и колонтитулов.</p><output id="zPlan"></output>';
 pop('Размер и печать',fields,d=>{
  S.fmt=d.format;if(d.format==='custom')S.mm=[d.mw,d.mh];
  S.output={mode:d.mode,width:d.width,dpi:+d.dpi,bleed:d.bleed,marks:d.marks,book:d.book};commit()
 });
 const field=k=>dialog.querySelector('[data-zn="'+k+'"]');
 function update(){
  const name=field('format').value,mm=E.sizes[name]||(name==='custom'?null:E.size());
  for(const [j,n] of ['mw','mh'].entries()){if(mm)field(n).value=+mm[j].toFixed(2);field(n).readOnly=!!mm}
  const mode=field('mode').value;field('width').disabled=mode!=='custom';field('dpi').disabled=mode!=='dpi';
  const paper=mm||[+field('mw').value,+field('mh').value];
  const out=$('#zPlan');
  if(paper.some(v=>!(v>0))){out.textContent='Укажите размеры бумаги';return}
  const p=E.plan({mode,width:+field('width').value,dpi:+field('dpi').value,bleed:+field('bleed').value,marks:field('marks').checked},paper);
  const w=p.w*(field('book').checked?2:1);
  out.textContent=w+' × '+p.h+' px · '+S.n+' стр.'+(w*p.h>85000000||Math.max(w,p.h)>16384?' · Для растра уменьшите размер':'')
 }
 field('format').onchange=()=>{field('mode').value='dpi';update()};dialog.querySelector('form').oninput=update;update()
}
function format(name){
 if(name==='custom'){$('#fm').value=S.fmt;return settings(true)}
 S.fmt=name;S.output={...E.cfg(),mode:E.sizes[name]?'dpi':'screen'};commit()
}
async function preview(){
 await E.ready();
 pop('Просмотр','<div class="zModes">'+btn('single','Лист')+btn('spread','Разворот')+btn('phone','Телефон')+btn('full','Во весь экран')+'</div><div id="zProof"></div><div class="zModes">'+btn('back','←')+'<output></output>'+btn('forward','→')+'</div>');
 dialog.className='zPreview';let i=active,mode='single',seq=0;
 async function show(){
  const id=++seq,box=$('#zProof');box.className=mode;box.replaceChildren();
  if(mode==='spread'&&i>0&&i%2===0)i--;
  const pair=mode==='spread'&&i>0&&i+1<S.n?[i,i+1]:[i];
  dialog.querySelector('output').textContent=pair.map(x=>x+1).join('–')+' / '+S.n;
  for(const j of pair){const c=await E.render(j,Math.min(1080,Math.round(1700*W/H())));if(id===seq)box.append(c)}
 }
 const step=dir=>{i=clamp(i+dir*(mode==='spread'&&(i>0||dir<0)?2:1),0,S.n-1);show()};
 for(const b of dialog.querySelectorAll('[data-z]'))b.onclick=()=>{
  const a=b.dataset.z;if(a==='full')return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  if(a==='back'||a==='forward')step(a==='back'?-1:1);else{mode=a;show()}
 };
 let start;$('#zProof').onpointerdown=e=>start=e.clientX;$('#zProof').onpointerup=e=>{if(Math.abs(e.clientX-start)>35)step(e.clientX<start?1:-1)};
 dialog.onkeydown=e=>{if(e.key.startsWith('Arrow'))step(e.key==='ArrowLeft'?-1:1)};
 dialog.onclose=()=>{dialog.onkeydown=dialog.onclose=null;if(document.fullscreenElement)document.exitFullscreen()};
 show()
}

// Read the EXIF IFDs of a JPEG without sending the original anywhere.
async function exif(file){
 try{
  const d=new DataView(await file.slice(0,524288).arrayBuffer());
  if(d.getUint16(0)!==0xffd8)return '';
  let pos=2;
  while(pos<d.byteLength-10&&!(d.getUint16(pos)===0xffe1&&d.getUint32(pos+4)===0x45786966))pos+=2+d.getUint16(pos+2);
  const base=pos+10,le=d.getUint16(base)===0x4949,u=i=>d.getUint16(i,le),v=i=>d.getUint32(i,le),tags={};
  function scan(p){
   for(let i=0;i<Math.min(512,u(p));i++){
    const a=p+2+12*i,key=u(a),type=u(a+2),count=v(a+4),ptr=base+v(a+8);
    if(type===2&&count<256)tags[key]=new TextDecoder().decode(new Uint8Array(d.buffer,count<=4?a+8:ptr,count)).replace(/\0/g,'').trim();
    if(type===3)tags[key]=u(a+8);if(type===4)tags[key]=v(a+8);
    if(type===5&&v(ptr+4))tags[key]=v(ptr)/v(ptr+4)
   }
  }
  scan(base+v(base+4));if(tags[34665])scan(base+tags[34665]);
  return [tags[272],tags[37386]&&+tags[37386].toFixed(1)+' мм',tags[33437]&&'ƒ/'+tags[33437].toFixed(1),tags[33434]&&(tags[33434]<1?'1/'+Math.round(1/tags[33434]):tags[33434])+' с',tags[34855]&&'ISO '+tags[34855],tags[36867]?.slice(0,10)].filter(Boolean).join(' · ')
 }catch{return ''}
}
async function read(f){
 const src=await readPhoto(f),im=await photoInfo(src),a=nid();A[a]=src;
 return {a,iw:im.naturalWidth,ih:im.naturalHeight,meta:await exif(f),filename:f.name}
}
async function importPhotos(list,at,slot){
 const files=list.filter(f=>f.type.startsWith('image/')||/\.(?:jpe?g|png|webp|avif|gif|bmp)$/i.test(f.name));if(!files.length)return;
 const empty=S.L.filter(l=>l.t==='slot'&&!l.locked),target=slot||(ly()?.t==='slot'?ly():null);
 if(target?.locked)return;
 const queue=target||files.length>1||(!at&&empty.some(l=>l.sourceKey))
   ? EditionLayout.firstSlots(empty,target)
   : [];
 let i=0,last,errors=0;
 for(const f of files)try{
  const data=await read(f);let l=queue.shift();
  if(!l){
   const scale=Math.min(1,W*.84/data.iw,H()*.84/data.ih),w=data.iw*scale,h=data.ih*scale;
   const n=active+i;if(!at&&files.length>1&&n>=S.n){S.bg.push(BG);S.n++}
   const p=at||{x:(n+.5)*W,y:H()/2};
   l={id:nid(),w,h,x:clamp(p.x-w/2+i*(at?30:0),0,S.n*W-w),y:clamp(p.y-h/2,0,H()-h),r:0,o:1};
   S.L.push(l);i++
  }
  EditionLayout.fill(S.L,l,data);last=l
 }catch{errors++}
 if(last){select(last);commit()}
 if(errors)LabUI.notice('Не загружено фотографий: '+errors)
}
function pick(accept,fn){const el=document.createElement('input');el.type='file';el.accept=accept;el.onchange=async()=>{try{if(el.files[0])await fn(el.files[0])}catch{LabUI.notice('Не удалось прочитать файл')}};el.click()}
async function font(name,src){
 const face=await new FontFace(name,'url("'+src+'")').load();document.fonts.add(face);if(!FONTS.includes(name))FONTS.push(name);loadedFonts.add(name)
}
async function load(j){
 const next=j.S;
 if(!Array.isArray(next.L)||!FM[next.fmt]||!Array.isArray(next.bg)||next.bg.length!==next.n)throw Error('Формат проекта');
 if(!next.version&&['A4','A5'].includes(next.fmt))next.fmt='old'+next.fmt;
 if(next.fmt==='custom'&&(!next.mm||next.mm.some(x=>!Number.isFinite(x)||x<=0)))throw Error('Размер');
 for(const l of next.L){
  if(!/^[a-z0-9_-]+$/i.test(l.id)||!['x','y','w','h'].every(k=>Number.isFinite(l[k])))throw Error('Слой');
  if(l.t==='img'&&!/^data:image\//.test(j.A?.[l.a]))throw Error('Нет изображения');
  if(l.t==='text'&&!FONTS.includes(l.ff)&&!next.fonts?.[l.ff])l.ff='Arial'
 }
 for(const [name,src] of Object.entries(next.fonts||{})){
  if(!/^[\wа-яё .-]+$/i.test(name)||!/^data:/.test(src))continue;
  try{await font(name,src)}catch{console.warn('Шрифт недоступен',name)}
 }
 S=next;A=j.A||{};E.reset();clip=null;sel=null;hist=[];hi=-1;active=0;
 for(const l of S.L)if(l.t==='img'&&!l.iw)try{const im=E.image(l.a);await im.decode();l.iw=im.naturalWidth;l.ih=im.naturalHeight}catch{}
 resetView()
}
function edit(l,k,v){
 if(l.locked)return;
 if(k==='txt'&&v!==l.txt)l.runs=[];
 if(['w','h','fs'].includes(k))v=clamp(v,1,100000);
 if(k==='o')v=clamp(v,0,1);
 if(l.ratio&&['w','h'].includes(k)){const other=k==='w'?'h':'w';l[other]*=v/l[k]}
 l[k]=v
}
const styleKeys=['ff','fs','weight','italic','tracking','leading','ta','col','o','blend','mask','vertical','tint'];
const styleOf=l=>Object.fromEntries(styleKeys.filter(k=>l[k]!=null).map(k=>[k,l[k]]));
function panel(){
 const l=ly(),r=$('#rp'),set=selection();
 if(l)active=page(l);
 mark();
 for(const row of r.querySelectorAll('.layer-row')){
  const b=row.querySelector('[data-select-layer]'),x=S.L.find(o=>o.id===b.dataset.selectLayer);if(!x)continue;
  row.draggable=true;row.classList.toggle('active',selected(x));row.dataset.row=x.id;
  if(x.name)b.textContent=x.name;
  b.textContent=(x.locked?'▣ ':'')+(x.group?'↳ ':'')+b.textContent;
  row.ondragstart=e=>{dragItem=x.id;e.dataTransfer.setData('text/plain',x.id)};
  row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();const i=S.L.findIndex(y=>y.id===dragItem),j=S.L.indexOf(x);if(i>=0&&i!==j&&!S.L[i].locked){S.L.splice(j,0,...S.L.splice(i,1));commit()}}
 }
 if(!l)return;
 let data='<div class="zRow">'+btn('lock',l.locked?'Разблокировать':'Блокировка')+btn('rename','Имя')+btn('ratio',l.ratio?'Пропорции ✓':'Пропорции')+'</div>';
 if(set.length>1)data+='<h2>Выделено · '+set.length+'</h2><div class="zRow">'+btn('group','Группа')+btn('ungroup','Разгруппировать')+btn('swap','Поменять фото')+'</div>';
 if(l.group&&set.length===1)data+=btn('ungroup','Разгруппировать');
 const linked=EditionLayout.sourceLayers(S.L,l);
 if(linked.length>1){
  data+='<div class="zLinked"><p>Один снимок в '+linked.length+' рамках. Позиция и масштаб у каждой свои.</p>';
  if(l.t==='img')data+=btn('replace-source','Заменить во всех');
  data+=btn('unlink-source','Отделить эту рамку')+'</div>'
 }
 if(l.t==='img'||l.t==='slot'){
  data+=opts('tint','Краска фото',l.tint||'plain',PrintInks.options)
 }
 if(l.t==='img'){
  data+='<div class="zRow">'+btn('pan',pan===l.id?'Готово':'Внутри рамки')+btn('replace','Заменить')+btn('span','На разворот')+'</div>';
  data+='<div class="g">'+num('zoom','Масштаб ×',l.zoom||1,.05,20,.05)+num('angle','Фото, °',l.angle||0,-360,360)+num('dx','Сдвиг X, %',+(l.dx||0).toFixed(2),-500,500,.1)+num('dy','Сдвиг Y, %',+(l.dy||0).toFixed(2),-500,500,.1)+'</div>';
  data+='<div class="zRow">'+btn('flipX','Отразить X')+btn('flipY','Отразить Y')+btn('caption','EXIF')+'</div><p>'+esc(l.filename||'Фото')+' · '+(l.iw||'—')+' × '+(l.ih||'—')+'</p>'
 }
 if(l.t==='text'){
  const box=r.querySelector('textarea');
  box.onselect=()=>{range={id:l.id,a:box.selectionStart,b:box.selectionEnd}};
  box.parentElement.insertAdjacentHTML('afterend','<div class="zRow">'+btn('bold','Жирный')+btn('italic','Курсив')+btn('vertical',l.vertical?'Горизонтально':'Вертикально')+'</div>');
  data+='<div class="g">'+num('tracking','Трекинг, px',l.tracking||0,-30,200,.5)+num('leading','Интерлиньяж',l.leading||1.2,.5,5,.1)+'</div><div class="zRow">'+btn('font','Загрузить шрифт')+btn('saveStyle','Запомнить стиль')+'</div>';
  if(S.styles?.length)data+=opts('style','Стили','',[['','Выберите стиль'],...S.styles.map((x,i)=>[String(i),x.name])])
 }
 data+='<details><summary>Выравнивание и интервалы</summary>'+opts('alignTo','Относительно',set.length>1?'set':'page',[['page','Страницы'],['set','Выделения']])+'<div class="zRow">'+['Слева','Центр X','Справа','Сверху','Центр Y','Снизу','Равные X','Равные Y'].map((t,i)=>btn('align'+i,t)).join('')+'</div><p>'+distances(set)+'</p></details>';
 data+='<details><summary>Оформление и маска</summary>'+opts('blend','Наложение',l.blend||'normal',[['normal','Обычное'],['multiply','Умножение'],['screen','Экран'],['overlay','Перекрытие'],['darken','Темнее'],['lighten','Светлее'],['difference','Разница']])+opts('mask','Маска обрезки',l.mask||'rect',[['rect','Прямоугольник'],['circle','Эллипс'],['diamond','Ромб'],...EditionLayout.options])+'<div class="zRow">'+btn('take','Копировать стиль')+btn('give','Применить стиль')+'</div></details>';
 r.querySelector('h2').insertAdjacentHTML('afterend',data);
 if(l.locked)for(const e of r.querySelectorAll('input,textarea,select,button:not([data-z=lock])'))if(!e.closest('.layer-row,.slide-colors'))e.disabled=true;
 r.querySelectorAll('[data-zn]').forEach(input=>input.oninput=()=>{
  const k=input.dataset.zn;if(k==='alignTo')return;
  if(k==='style'){if(input.value!=='')Object.assign(l,S.styles[+input.value].values);commit();return}
  if(input.type==='number'&&!Number.isFinite(input.valueAsNumber))return;
  l[k]=input.type==='number'?clamp(+input.value,+input.min,+input.max):input.value;patchLayer(l)
 });
 r.querySelectorAll('[data-zn]').forEach(input=>input.onchange=()=>{if(!['alignTo','style'].includes(input.dataset.zn)){if(input.type==='number')input.value=l[input.dataset.zn];push()}})
}
function bounds(list){
 const x=Math.min(...list.map(l=>l.x)),y=Math.min(...list.map(l=>l.y));
 return {x,y,w:Math.max(...list.map(l=>l.x+l.w))-x,h:Math.max(...list.map(l=>l.y+l.h))-y}
}
function distances(list){
 if(list.length!==2)return 'Выберите два слоя с Shift для измерения расстояний.';
 const [a,b]=list,dx=Math.max(b.x-a.x-a.w,a.x-b.x-b.w),dy=Math.max(b.y-a.y-a.h,a.y-b.y-b.h);
 return 'X '+Math.round(dx)+' px · Y '+Math.round(dy)+' px. Минус означает перекрытие.'
}
function align(i){
 const list=selection(),b=$('#rp [data-zn=alignTo]').value==='page'?{x:active*W,y:0,w:W,h:H()}:bounds(list);
 const axis=i<3||i===6?'x':'y',size=axis==='x'?'w':'h';
 if(i<6)for(const l of list)l[axis]=b[axis]+(i%3)/2*(b[size]-l[size]);
 else{
  if(list.length<3)return LabUI.notice('Для равных промежутков выделите три слоя или больше.');
  list.sort((a,b)=>a[axis]-b[axis]);const gap=(b[size]-list.reduce((v,l)=>v+l[size],0))/(list.length-1);
  let pos=b[axis];for(const l of list){l[axis]=pos;pos+=l[size]+gap}
 }
 commit()
}

function tool(a){
 const l=ly(),set=selection();
 switch(a){
 case 'auto':{
  const list=set.filter(x=>x.t==='img'),photos=list.length>1?list:S.L.filter(x=>x.t==='img'&&!x.locked&&!x.hidden);
  if(!photos.length)return LabUI.notice('Добавьте фотографии для раскладки.');
  return pop('Раскладка · '+photos.length+' фото',num('cols','Колонки',2,1,6)+num('rows','Строки',2,1,6)+num('gap','Отступ, px',28,0,150)+'<p>Снимки займут сетку начиная с текущей страницы. Остальные слои останутся на месте.</p>',d=>{
   const w=(W-d.gap*(d.cols+1))/d.cols,h=(H()-d.gap*(d.rows+1))/d.rows;
   if(w<10||h<10)return LabUI.notice('Слишком большой отступ.');
   photos.forEach((o,j)=>{const i=active+Math.floor(j/(d.rows*d.cols));while(i>=S.n){S.n++;S.bg.push(BG)}
    Object.assign(o,{x:i*W+d.gap+j%d.cols*(w+d.gap),y:d.gap+Math.floor(j/d.cols)%d.rows*(h+d.gap),w,h,r:0})
   });commit()
  })
 }
 case 'layout':return layout();
 case 'settings':return settings();
 case 'preview':return preview().catch(e=>LabUI.notice(e.message));
 case 'numbers':return pop('Нумерация страниц',check('on','Показывать номера',S.numbers)+opts('color','Цвет',S.numberColor||'#555555',[['#555555','Графит'],['#ffffff','Белый'],['#1557c8','Синий']]),d=>{S.numbers=d.on;S.numberColor=d.color;commit()});
 case 'blank':return insert(active+1);
 case 'duplicate':return insert(active+1,true);
 case 'remove':return remove();
 case 'prev':return move(active,active-1);
 case 'next':return move(active,active+1);
 }
 if(!l)return;
 if(a==='lock'){const lock=!set.some(x=>x.locked);set.forEach(x=>x.locked=lock);pan=null;return commit()}
 if(set.some(x=>x.locked))return;
 if(a.startsWith('align'))return align(+a.slice(5));
 switch(a){
 case 'rename':return pop('Имя слоя','<label>Название<input data-zn="name" maxlength="60" value="'+esc(l.name)+'"></label>',d=>{l.name=d.name;commit()});
 case 'group':{const id=nid();set.forEach(x=>x.group=id);break}
 case 'ungroup':set.forEach(x=>delete x.group);break;
 case 'pan':pan=pan===l.id?null:l.id;return all();
 case 'ratio':case 'flipX':case 'flipY':case 'vertical':l[a]=!l[a];break;
 case 'unlink-source':
  delete l.sourceKey;
  delete l.photoIndex;
  l.name=l.filename||'Отдельный кадр';
  break;
 case 'replace-source':return pick('image/*',async f=>{
  const data=await read(f);
  const linked=EditionLayout.sourceLayers(S.L,l);
  for(const layer of linked)Object.assign(layer,data);
  commit()
 });
 case 'replace':return pick('image/*',async f=>{
  Object.assign(l,await read(f));
  delete l.sourceKey;
  commit()
 });
 case 'swap':{
  if(set.length!==2||set.some(o=>o.t!=='img'))return LabUI.notice('Выделите два фото с Shift.');
  const [a,b]=set;for(const key of ['a','iw','ih','meta','filename'])[a[key],b[key]]=[b[key],a[key]];break
 }
 case 'span':return pop('Непрерывный снимок',num('count','На сколько страниц',2,2,30),d=>{
  const start=page(l);while(S.n<start+d.count){S.bg.push(BG);S.n++}
  Object.assign(l,{x:start*W,y:0,w:W*d.count,h:H(),r:0,angle:0,fit:'cover',dx:0,dy:0,zoom:1});commit()
 });
 case 'caption':if(!l.meta)return LabUI.notice('В этом снимке не найден EXIF. Поддерживаются метаданные JPEG.');return add({t:'text',txt:l.meta,x:l.x,y:Math.min(H()-64,l.y+l.h+12),w:l.w,h:64,fs:22,ff:'Arial',col:'#444444',ta:'left'});
 case 'font':return pick('.ttf,.otf,.woff,.woff2',async f=>{
  const name=f.name.replace(/\.[^.]+$/,'').replace(/[^\wа-яё .-]/gi,'_')+' '+nid(),src=await readPhoto(f);
  await font(name,src);(S.fonts??={})[name]=src;l.ff=name;commit()
 });
 case 'bold':case 'italic':{
  if(range?.id===l.id&&range.b>range.a){
   const last=l.runs?.findLast(r=>r.a<=range.a&&r.b>=range.b);
   const mark={...range,weight:last?.weight??l.weight??400,italic:last?.italic??l.italic??false};
   if(a==='bold')mark.weight=mark.weight===700?400:700;else mark.italic=!mark.italic;
   (l.runs??=[]).push(mark);range=null
  }else if(a==='bold')l.weight=l.weight===700?400:700;else l.italic=!l.italic;break
 }
 case 'saveStyle':return pop('Стиль текста','<label>Название<input data-zn="name" maxlength="40" required></label>',d=>{(S.styles??=[]).push({name:d.name,values:styleOf(l)});commit()});
 case 'take':styleCopy=styleOf(l);return;
 case 'give':if(!styleCopy)return LabUI.notice('Сначала скопируйте стиль слоя.');set.forEach(x=>Object.assign(x,styleCopy));break;
 default:return
 }
 commit()
}
function action(a){
 const list=selection();
 if(a==='slInsert'||a==='slAdd'){insert(a==='slAdd'?S.n:active+1);return true}
 if(list.some(l=>l.locked)&&['del','mvL','mvR','up','down','fillSlide','hide'].includes(a))return true;
 if(a==='del'&&list.length>1){S.L=S.L.filter(x=>!selected(x));select(null);commit();return true}
 if(a==='dup'&&list.length>1){
  const group=nid(),copies=list.map(x=>({...clone(x),x:x.x+25,y:x.y+25,id:nid(),group:x.group?group:null}));
  S.L.push(...copies);multi=copies.map(x=>x.id);sel=multi[0];commit();return true
 }
 return false
}
const st=$('#st');
let lastDown=0,lastId='';
st.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.target.closest('.si'))return;
 const point=canvasPoint(e.clientX,e.clientY),node=e.target.closest('.l'),l=node&&S.L.find(x=>x.id===node.dataset.id);
 active=clamp(Math.floor(point.x/W),0,S.n-1);
 if(!l){
  if(e.pointerType==='touch'){select(null);all();return}
  if(!e.shiftKey)select(null);
  drag={mode:'box',point,ids:selection().map(x=>x.id)}
 }else{
  if(e.shiftKey){select(l,true);all();return}
  if(!selected(l))select(l);
  const twice=lastId===l.id&&performance.now()-lastDown<360;
  lastDown=performance.now();lastId=l.id;
  if(l.t==='img'&&twice)pan=pan===l.id?null:l.id;
  if(selection().some(o=>o.locked)){all();return}
  if(l.t==='slot'&&twice){$('#fi').click();return}
  drag={mode:e.target.closest('.h')?'resize':pan===l.id?'pan':'move',l,items:selection().map(x=>[x,{...x}])}
 }
 Object.assign(drag,{x:e.clientX,y:e.clientY});st.setPointerCapture(e.pointerId);e.preventDefault();all()
});
function magnet(v,d,targets){
 let best=8/sc,offset=0;
 for(const t of targets)for(const a of [0,d/2,d])if(Math.abs(t-v-a)<best){offset=t-v-a;best=Math.abs(offset)}
 return v+offset
}
st.addEventListener('pointermove',e=>{
 if(!drag)return;
 let dx=(e.clientX-drag.x)/sc,dy=(e.clientY-drag.y)/sc;
 if(Math.abs(dx)+Math.abs(dy)<1&&!drag.moved)return;
 drag.moved=true;
 if(drag.mode==='box'){
  const a=drag.point,b=canvasPoint(e.clientX,e.clientY),x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(b.x-a.x),h=Math.abs(b.y-a.y);
  let rect=$('#zRect');if(!rect){rect=document.createElement('div');rect.id='zRect';$('#pc').append(rect)}
  Object.assign(rect.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  multi=[...new Set([...drag.ids,...S.L.filter(l=>!l.hidden&&!l.locked&&l.x<x+w&&l.x+l.w>x&&l.y<y+h&&l.y+l.h>y).flatMap(members).map(l=>l.id)])];sel=multi.at(-1)||null;
  for(const el of document.querySelectorAll('#pc .l'))el.classList.toggle('on',multi.includes(el.dataset.id));return
 }
 const g=grid(),l=drag.l,o=drag.items.find(t=>t[0]===l)[1],next=clamp(Math.floor((o.x+o.w/2+dx)/W),0,S.n-1);
 const others=S.L.filter(x=>!x.hidden&&!selected(x)&&page(x)===next);
 const xs=guides(g,'x').map(x=>x+next*W).concat(others.flatMap(x=>[x.x,x.x+x.w/2,x.x+x.w]));
 const ys=guides(g,'y').concat(others.flatMap(x=>[x.y,x.y+x.h/2,x.y+x.h]));
 if(drag.mode==='pan'){
  const r=o.r*Math.PI/180;
  l.dx=(o.dx||0)+(dx*Math.cos(r)+dy*Math.sin(r))*100/o.w;
  l.dy=(o.dy||0)+(dy*Math.cos(r)-dx*Math.sin(r))*100/o.h;patchLayer(l)
 }else if(drag.mode==='resize'){
  const snap=g.snap&&!e.altKey;
  l.w=Math.max(20,(snap?magnet(o.x+o.w+dx,0,xs):o.x+o.w+dx)-o.x);
  l.h=l.ratio||e.shiftKey?o.h*l.w/o.w:Math.max(20,(snap?magnet(o.y+o.h+dy,0,ys):o.y+o.h+dy)-o.y);patchLayer(l)
 }else{
  if(g.snap&&!e.altKey){dx=magnet(o.x+dx,o.w,xs)-o.x;dy=magnet(o.y+dy,o.h,ys)-o.y}
  for(const [item,b] of drag.items){item.x=b.x+dx;item.y=b.y+dy;patchLayer(item)}
 }
});
st.addEventListener('pointercancel',()=>{if(drag){drag.items?.forEach(([l,o])=>Object.assign(l,o));drag=null;all()}});
st.addEventListener('pointerup',()=>{if(!drag)return;const d=drag;drag=null;if(d.moved&&d.mode!=='box')push();all()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-z]');if(b&&!dialog.contains(b)){tool(b.dataset.z);return}
 const p=e.target.closest('[data-p]');if(p)jump(+p.dataset.p)
});
$('#rp').addEventListener('click',e=>{
 const b=e.target.closest('[data-select-layer],[data-delete-layer],[data-hide-layer]');if(!b)return;
 const l=S.L.find(x=>x.id===Object.values(b.dataset)[0]);if(!l)return;
 if(b.dataset.selectLayer){e.stopImmediatePropagation();select(l,e.shiftKey);all()}
 else if(l.locked)e.stopImmediatePropagation()
},true);
$('#zPages').addEventListener('dragstart',e=>{const b=e.target.closest('[data-p]');if(b)e.dataTransfer.setData('text/plain',b.dataset.p)});
$('#zPages').addEventListener('dragover',e=>e.preventDefault());
$('#zPages').addEventListener('drop',e=>{e.preventDefault();const b=e.target.closest('[data-p]'),v=e.dataTransfer.getData('text/plain');if(b&&/^\d+$/.test(v)&&+v<S.n)move(+v,+b.dataset.p)});
window.addEventListener('keydown',e=>{
 if(dialog.open||$('#modalRoot:not([hidden])')||e.target.closest('input,select,textarea'))return;
 if(e.key==='Escape'){select(null);all();return}
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyG'){e.preventDefault();tool(e.shiftKey?'ungroup':'group')}
 if(e.key.startsWith('Arrow')&&selection().length>1){
  e.preventDefault();e.stopImmediatePropagation();const d=e.shiftKey?10:1;
  for(const l of selection())if(!l.locked){l.x+=e.key==='ArrowLeft'?-d:e.key==='ArrowRight'?d:0;l.y+=e.key==='ArrowUp'?-d:e.key==='ArrowDown'?d:0}commit()
 }
},true);
return {resetView,load,exif,selected,refresh,paint:(e,l)=>{E.paint(e,l,true);if(pan===l.id)e.classList.add('zPan')},panel,edit,importPhotos,action,overlay,format,remove,move,insert,jump,tool,exportAll:E.exportAll,current:()=>active,select}
})();

