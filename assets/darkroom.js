(() => {
 'use strict';
 const el=(tag,parent,cls='',text='')=>{
  const n=document.createElement(tag);n.className=cls;n.textContent=text;
  if(parent)parent.append(n);
  return n
 };
 const btn=(root,label,click)=>{
  const b=el('button',root,'',label);b.type='button';b.onclick=click;return b
 };
 const shows=[];
 const add=(parent,title,open=false)=>{
  const d=el('details',parent,'dr-controls');d.open=open;
  el('summary',d,'',title);
  return el('div',d,'dr-body')
 };
 function tabs(parent,names){
  const bar=el('div',parent,'dr-row');
  const sections=names.map(()=>el('div',parent,'dr-tab'));
  const choose=i=>sections.forEach((sec,j)=>{
   sec.hidden=j!==i;bar.children[j].setAttribute('aria-pressed',String(i===j))
  });
  names.forEach((name,i)=>btn(bar,name,()=>choose(i)));
  choose(0);return sections
 }
 const note=(node,t)=>el('p',node,'dr-hint',t);
 const clean=()=>state.xGrade||{};
 for(const k of ['xGrade','xMount']){defaultState[k]={};state[k]??={}}
 function patch(data,live=false){
  if(!live)pushHistoryEntry();
  Object.assign(state,data);if(!live)sync();
  if(live)requestRenderLive();else {saveToLocalStorage();requestRender()}
 }
 function slider(parent,desc,read,assign,update=shows,local=false){
  const [key,title,min=0,max=100,fallback=0,unit='%']=desc;
  const label=el('label',parent,'dr-unit'),line=el('span',label,'dr-label',title);
  const num=el('output',line),input=el('input',label);
  Object.assign(input,{type:'range',min,max,step:1});
  input.setAttribute('aria-label',title);input.dataset.dr=key;
  let before=null;
  const refresh=()=>{
   const v=read()[key]??fallback;
   if(input.value!==String(v))input.value=v;
   num.textContent=(min<0&&v>0?'+':'')+v+unit
  };
  input.oninput=()=>{
   if(!local&&!before)before=structuredClone(state);
   assign({[key]:+input.value});refresh()
  };
  input.onchange=()=>{
   if(before){pushHistoryEntry(before);before=null;saveToLocalStorage()}
  };
  update.push(refresh);refresh();
  return label
 }
 const input=(root,row)=>slider(root,row,clean,delta=>patch({xGrade:{...clean(),...delta}},true));
 function controls(panel,rows){
  for(const row of rows)input(panel,row)
 }
 function reset(root,fields,title='Сбросить раздел'){
  const b=btn(root,title,()=>{
   const next={...clean()};fields.forEach(k=>delete next[k]);patch({xGrade:next})
  });
  b.className='dr-reset'
 }
 const style=document.querySelector('[data-m-group=style]');
 const dock=el('div',null,'dr-dock');style.prepend(dock);
 const tone=add(dock,'Выборочный цвет · HSL');
 const gray=note(tone,'На чёрно-белой плёнке HSL затрагивает только сохранившиеся оттенки. Для работы с исходными цветами выбери цветную плёнку.');
 shows.push(()=>{gray.hidden=state.filmModel===2?!FilmStock.byId[state.preset]?.bw||state.filmAmount<100:['color','aero'].includes(passportFilm().type)});
 const [mix,neutral]=tabs(tone,['Диапазоны','Нейтрали']);
 const hueNames=['Красный','Оранжевый','Жёлтый','Зелёный','Голубой','Синий','Фиолетовый','Пурпурный'];
 let ch=0;
 const band=()=>clean().bands?.[ch]||{};
 function setBand(delta,live=false){
  const bands=Array.from({length:8},(_,i)=>clean().bands?.[i]||{});
  bands[ch]={...bands[ch],...delta};
  patch({xGrade:{...clean(),bands}},live)
 }
 const palette=el('div',mix,'dr-palette');
 hueNames.forEach((name,i)=>{
  const b=btn(palette,'',()=>{ch=i;sync()});
  b.style.setProperty('--hue',Printing.bands[i]);b.title=name;b.setAttribute('aria-label',name)
 });
 const pickLine=el('div',mix,'dr-pick');
 const active=el('span',pickLine);
 btn(pickLine,'Пипетка ↗',()=>MonitorLab.open('picker'));
 const spans=[34,25,32,65,48,50,48,44];
 const controlsBand=()=>({width:spans[ch],center:Printing.bands[ch],...band()});
 for(const row of [['center','Центр',0,359,0,'°'],['width','Ширина',4,130,0,'°'],['h','Оттенок',-90,90,0,'°'],['s','Насыщенность',-100,100],['l','Светлота',-100,100],['d','Плотность',-100,100]]){
  slider(mix,row,controlsBand,delta=>setBand(delta,true))
 }
 shows.push(()=>{
  active.textContent=hueNames[ch];
  [...palette.children].forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===ch));
   b.classList.toggle('edited',!!Object.keys(clean().bands?.[i]||{}).length)
  })
 });
 btn(mix,'Сбросить этот цвет',()=>{
  const bands=[...(clean().bands||[])];bands[ch]={};patch({xGrade:{...clean(),bands}})
 });
 controls(neutral,[['guard','Защита нейтральных',0,100,75],['yellow','Убрать желтизну'],['green','Убрать зелень']]);
 note(neutral,'Защита ослабляет цветовые правки на почти серых и белых участках.');
 reset(tone,['bands','guard','yellow','green'],'Сбросить HSL');
 function pick(h){
  ch=Printing.bands.reduce((best,center,i)=>{
   const dist=a=>Math.min(Math.abs(a-h),360-Math.abs(a-h));
   return dist(center)<dist(Printing.bands[best])?i:best
  },0);
  setBand({center:Math.round(h)%360})
 }
 const light=add(dock,'Фотографический свет');
 const [glow,mist,flare]=tabs(light,['Свечение','Фильтры','Блики']);
 const lightFields=[
  [['roll','Сжатие светов'],['threshold','Порог источников',20,250,165,''],['scatter','Рассеивание'],['radius','Радиус',1,80,28,''],['neon','Неон'],['tint','Цвет ореола',-180,180,36,'°']],
  [['blackMist','Black Mist'],['whiteMist','White Mist'],['wet','Влажная линза']],
  [['ghost','Старая оптика'],['flare','Направленный блик'],['angle','Направление',-90,90,0,'°']]
 ];
 [glow,mist,flare].forEach((pane,i)=>controls(pane,lightFields[i]));
 note(glow,'Порог задаёт, какие источники создают ореолы и блики. Сжатие смягчает света до печати.');
 note(mist,'Black Mist оставляет плотные тени. White Mist добавляет светлую вуаль.');
 note(flare,'Старая оптика даёт цветные отражения ярких источников. Направленный блик вытягивает свет вдоль выбранной оси.');
 reset(light,lightFields.flat().map(r=>r[0]),'Сбросить свет');

 const links=el('div',dock,'dr-links');
 btn(links,'Рамки · '+(Object.keys(Archive.labels).length-1)+' ↓',()=>{
  document.querySelector('#passport [data-pane=edge]').click();
  document.getElementById('passport').scrollIntoView({block:'start',behavior:'instant'})
 });
 btn(links,'Примерка A/B ↗',()=>document.getElementById('proofOpen').click());

 const extra=el('div',null,'dr-dock');
 document.querySelector('[data-m-group=experiment]').prepend(extra);
 const print=add(extra,'Экспериментальная печать');
 const [mask,chem,copy]=tabs(print,['Область','Химия','Оттиск']);
 const printFields=[
  [['solar','Соляризация'],['limit','Порог',0,250,138,''],['bleach','Обесцвечивание'],['repeat','Повторная экспозиция'],['repeatX','Смещение по X',-45,45,7],['repeatY','Смещение по Y',-45,45]],
  [['register','Смещение эмульсий',-100,100],['uneven','Неравномерность']],
  [['glass','Фактурное стекло'],['retake','Пересъёмка отпечатка']]
 ];
 btn(mask,'Выбрать центр на фото ↗',()=>MonitorLab.open('zone'));
 controls(mask,[['zone','Радиус области',3,150,42],['cx','Центр X',0,100,50],['cy','Центр Y',0,100,50]]);
 note(mask,'Укажи область для трёх эффектов ниже. За её границей правки плавно исчезают.');
 [mask,chem,copy].forEach((part,i)=>controls(part,printFields[i]));
 const secondBar=el('div',null,'dr-row');
 mask.querySelector('[data-dr=repeat]').closest('label').before(secondBar);
 const chooseSecond=el('input',secondBar);
 chooseSecond.type='file';chooseSecond.accept='image/*';chooseSecond.hidden=true;
 const chooseBtn=btn(secondBar,'Второй кадр ↗',()=>chooseSecond.click());
 const sameBtn=btn(secondBar,'Этот снимок',()=>{
  patch({xGrade:{...clean(),secondary:false,repeatX:7,repeatY:0}})
 });
 const description=el('p',null,'dr-hint');secondBar.after(description);
 shows.push(()=>{
  const other=clean().secondary,im=Studio.second;
  chooseBtn.setAttribute('aria-pressed',String(!!other));
  sameBtn.setAttribute('aria-pressed',String(!other));
  description.textContent=other?(im?'Второй кадр · '+(im.blob.name||'Загруженное фото'):'Выбери второй кадр для этой фотографии.'):'Повторная экспозиция использует текущий снимок.'
 });
 chooseSecond.onchange=async()=>{
  const pic=chooseSecond.files[0];if(!pic)return;
  chooseSecond.value='';
  try{
   if(await Studio.setSecond(pic)){
    patch({xGrade:{...clean(),secondary:true,repeat:clean().repeat||35,repeatX:0,repeatY:0}})
   }
  }catch{showToast('Не удалось открыть второй кадр')}
 };
 note(chem,'Смещение красного и синего слоёв и локальная разница плотности по всему отпечатку.');
 note(copy,'Искажения света на стекле и повторная съёмка через оптику с зерном и падением яркости по краям.');
 reset(print,['cx','cy','zone','secondary',...printFields.flat().map(r=>r[0])],'Сбросить печать');

 function mountOptions(container,settings,redraw){
  const local=!!settings,updates=local?[]:shows;
  const get=()=>settings||state,read=()=>Mount.config(get());
  const body=add(container,'Кромка и материал');
  const [stock,shape,sides]=tabs(body,['Основа','Форма','Поля']);
  function update(next,live){
   if(local){settings.xMount=next;updates.forEach(f=>f());redraw()}
   else patch({xMount:next},live)
  }
  function rows(panel,list){
   for(const row of list){
    const unit=slider(panel,row,read,d=>update({...get().xMount,...d},true),updates,local);
    if(['holes','partial'].includes(row[0]))updates.push(()=>unit.hidden=!Mount.perf(get().frame))
   }
  }
  rows(stock,[['width','Ширина кромки'],['density','Плотность основы'],['warmth','Температура',-100,100],['texture','Фактура'],['adapt','Адаптация к снимку'],['spill','Проникновение света'],['wear','Износ']]);
  const choices=el('div',shape,'dr-row');
  for(const [id,name] of [['free','Свободно'],['source','Как фото'],['wide','16:9']]){
   const b=btn(choices,name,()=>update({...get().xMount,ratio:id},false));
   updates.push(()=>b.setAttribute('aria-pressed',String(read().ratio===id)))
  }
  note(shape,'Пропорции задаются полями. Для полного снимка в формате 120 оставь «Целиком».');
  rows(shape,[['rough','Неровность края'],['round','Скругление'],['holes','Видимость перфорации'],['partial','Скрыть часть перфорации']]);
  rows(sides,[['left','Слева',0,200],['right','Справа',0,200],['top','Сверху',0,200],['bottom','Снизу',0,200],['dx','Сдвиг X',-50,50],['dy','Сдвиг Y',-50,50]]);
  const help=note(body,'');
  updates.push(()=>{
   const s=get();
   help.textContent=s.frame==='full200'?(Mount.customized(s)?'Режим кромки. Сброс вернёт исходную «Свему 200».':'Оригинал. Изменение кромки вынесет перфорацию за кадр.'):(Mount.editions[s.frame]?.[4]||'');
   help.hidden=!help.textContent;
   body.parentElement.hidden=s.frame==='none'
  });
  btn(body,'Сбросить кромку',()=>update({},false)).className='dr-reset';
  if(local)updates.forEach(f=>f())
 }
 const edge=el('div',null,'dr-mount');
 document.getElementById('proofOpen').before(edge);
 mountOptions(edge);
 window.positionFrameTools(state.frame);
 function sync(){for(const f of shows)f()}
 window.Darkroom={sync,mountOptions,pick,place:(cx,cy)=>patch({xGrade:{...clean(),cx,cy}})};
 sync()
})();
