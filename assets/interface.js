/* СВЕМА ЛАБ — единые элементы управления для обоих рабочих экранов. */
(() => {
'use strict';
const one=(s,root=document)=>root.querySelector(s), many=(s,root=document)=>[...root.querySelectorAll(s)];
const photo=!!one('#editorPage'), click=s=>()=>one(s)?.click();
function el(tag,cls,text){
 const x=document.createElement(tag);if(cls)x.className=cls;
 if(text!=null)x.textContent=text;if(tag==='button')x.type='button';return x;
}
const iconPaths={
 undo:'M8 5 3 10l5 5M3 10h11a6 6 0 0 1 6 6v2',
 redo:'m16 5 5 5-5 5m5-5H10a6 6 0 0 0-6 6v2',
 back:'M21 12H3m7-7-7 7 7 7',open:'M3 7h7l2-3h5v4M3 7v13h16l3-11H7L4 19',
 crop:'M6 2v16h16M2 6h16v16',compare:'M12 2v20M4 5h16v14H4zM8 6v12',
 focus:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',hist:'M3 20V4m0 16h18M7 16v-5m4 5V5m4 11V9m4 7v-3',
 export:'M4 14v6h16v-6M12 16V3m-5 5 5-5 5 5',
 batch:'M3 7v13h13M7 3h13v13H7z', reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 addImg:'M3 4h18v16H3zM3 17l5-5 4 4 3-3 6 6M16 8h1v1h-1z',
 templates:'M3 3h7v18H3zM14 3h7v7h-7zM14 14h7v7h-7z',
 addText:'M4 7V4h16v3M12 4v16m-4 0h8',addRect:'M3 5h18v14H3z',
 addCircle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',addLine:'M4 20 20 4',
 copy:'M8 8h12v13H8zM4 16V3h12',paste:'M8 5H4v16h16V5h-4M8 3h8v5H8zM8 12h8m-8 4h5'
};
function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.classList.add('labIcon');
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',iconPaths[name]);svg.append(path);return svg;
}
function decorate(node,name,only=false){
 if(!node)return;
 if(!node.hasAttribute('aria-label'))node.setAttribute('aria-label',node.title||node.textContent);
 const txt=el('span','labCaption',node.textContent.trim());
 node.replaceChildren(icon(name));if(!only)node.append(txt);
}
let popup=null,anchor=null,tip=null;
function clearTip(){tip?.remove();tip=null}
function dismiss(focus=false){
 if(!popup)return;
 const last=anchor;anchor=null;popup.remove();popup=null;
 if(last){last.setAttribute('aria-expanded','false');if(focus&&last.isConnected)last.focus({preventScroll:true})}
}
function place(box,ref){
 const r=ref instanceof Element?ref.getBoundingClientRect():{left:ref.clientX,bottom:ref.clientY,top:ref.clientY,width:0};
 const w=document.documentElement.clientWidth,h=innerHeight;
 box.style.minWidth=Math.min(w-20,Math.max(200,r.width))+'px';
 box.style.maxHeight=Math.min(620,h-20)+'px';
 const y=r.bottom+5+box.offsetHeight<=h-8?r.bottom+5:Math.max(8,Math.min(h-8-box.offsetHeight,r.top-box.offsetHeight-5));
 box.style.left=Math.max(8,Math.min(w-8-box.offsetWidth,r.left))+'px';box.style.top=y+'px';
}
function openBox(ref,kind){
 dismiss();clearTip();anchor=ref instanceof Element?ref:null;anchor?.setAttribute('aria-expanded','true');
 popup=el('div','labPop '+kind);
 if(photo && kind==='labPicker' && one('#editorPage')?.offsetWidth && !one('#studio[open]'))popup.classList.add('fd-popup');
 (anchor?.closest('dialog[open]')||document.body).append(popup);
 popup.addEventListener('click',e=>e.stopPropagation());return popup;
}
function menu(ref,label,items,list=false){
 const box=openBox(ref,'labMenu');box.setAttribute('role',list?'listbox':'menu');box.setAttribute('aria-label',label);
 if(list && photo && one('#editorPage')?.offsetWidth && !one('#studio[open]'))box.classList.add('fd-popup');
 box.append(el('div','labTitle',label));
 for(const item of items){
  if(!item){box.append(el('hr'));continue}
  const [text,run,key,off,active,font]=item,b=el('button','labItem');
  b.setAttribute('role',list?'option':'menuitem');b.disabled=!!off;
  if(list)b.setAttribute('aria-selected',String(!!active));
  const title=el('span','',text);if(font)title.style.fontFamily=font+', Arial';
  b.append(title,el('small','',active?'✓':key||''));b.onclick=()=>{dismiss(true);run()};box.append(b);
 }
 place(box,ref);
 const first=one('[aria-selected=true]:enabled',box)||one('button:enabled',box);
 if(first){first.focus({preventScroll:true});box.scrollTop=Math.max(0,first.offsetTop-box.clientHeight/2)}
}
let typed='',timer;
addEventListener('keydown',e=>{
 if(!popup)return;
 e.stopImmediatePropagation();
 if(e.key==='Escape'||e.key==='Tab'){if(e.key==='Escape')e.preventDefault();dismiss(true);return}
 if(!popup.classList.contains('labMenu'))return;
 const all=many('button:enabled',popup);if(!all.length)return;
 let i=all.indexOf(document.activeElement);
 if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
  e.preventDefault();i=e.key==='Home'?0:e.key==='End'?all.length-1:(i+(e.key==='ArrowUp'?-1:1)+all.length)%all.length;
  all[i].focus();
 }else if(e.key.length===1&&e.key.trim()){
  clearTimeout(timer);typed+=e.key.toLowerCase();timer=setTimeout(()=>typed='',600);
  all.find(b=>b.innerText.toLowerCase().startsWith(typed))?.focus();
 }
},true);
addEventListener('pointerdown',e=>{clearTip();if(popup&&!popup.contains(e.target)&&!anchor?.contains(e.target))dismiss()},true);
addEventListener('scroll',e=>{clearTip();if(popup&&!popup.contains(e.target))dismiss()},true);
addEventListener('resize',()=>{dismiss();clearTip()});
addEventListener('blur',()=>{dismiss();clearTip()});
function bindMenu(b,fn){
 b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false');
 b.onclick=e=>{e.preventDefault();e.stopPropagation();if(anchor===b)dismiss(true);else fn(b)};
 b.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();fn(b)}};
}
function message(text,ask){
 dismiss();return new Promise(resolve=>{
  const d=el('dialog','labDialog'),foot=el('div','labFoot'),ok=el('button','labPrimary',ask?'Продолжить':'Понятно');
  d.append(el('div','labTitle','СВЕМА ЛАБ   /   '+(ask?'Подтверждение':'Сообщение')),el('p','',text),foot);
  if(ask){const cancel=el('button','','Отмена');cancel.onclick=()=>d.close();foot.append(cancel)}
  foot.append(ok);ok.onclick=()=>d.close('ok');
  d.addEventListener('keydown',e=>e.stopPropagation());
  d.onclose=()=>{resolve(d.returnValue==='ok');d.remove()};document.body.append(d);d.showModal();
 });
}
window.LabUI={icon,decorate,dismiss,notice:t=>message(t,false),ask:t=>message(t,true)};
const seen=new WeakSet();
function syncValue(input,update){
 const desc=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input),'value');
 Object.defineProperty(input,'value',{configurable:true,get(){return desc.get.call(this)},set(v){desc.set.call(this,v);update()}});
 input.addEventListener('input',update);input.addEventListener('change',update);update();
}
function commit(input,value){
 input.value=value;for(const name of ['input','change'])input.dispatchEvent(new Event(name,{bubbles:true}));
}
const formatHints={'4:5':'Портрет','9:16':'Истории','1:1':'Квадрат','3:4':'Портрет','2:3':'Вертикальный','3:2':'35 мм','4:3':'Альбомный','16:9':'Широкий',A4:'Печать',A5:'Печать'};
function enhance(input){
 if(input.closest('#zDialog,#stock-dialog,.ed-library')||seen.has(input)||input.matches("#passport select[hidden]"))return;seen.add(input);
 if(input.type==='range'){
  const update=()=>{
   const min=Number(input.min||0),max=Number(input.max||100);
   input.style.setProperty('--fill',(100*(input.valueAsNumber-min)/Math.max(.00001,max-min))+'%');
  };
  syncValue(input,update);return;
 }
 const color=input.type==='color',b=el('button','labField'+(color?' labColor':'')),caption=el('span');
 const label=input.getAttribute('aria-label')||input.closest('label')?.firstChild.textContent.trim()||one('.control-head',input.closest('.control-unit')||input)?.innerText||'Выбор';
 b.append(caption);input.classList.add('labNative');input.after(b);
 const update=()=>{
  caption.textContent=color?input.value.toUpperCase():input.selectedOptions[0]?.text||'—';
  b.setAttribute('aria-label',label+' — '+caption.textContent);b.disabled=input.disabled;
  if(color)b.style.setProperty('--swatch',input.value);
  if(input.dataset.k==='ff')caption.style.fontFamily=input.value+', Arial';
 };
 syncValue(input,update);
 new MutationObserver(update).observe(input,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','selected']});
 bindMenu(b,ref=>{
  if(color)return picker(ref,input);
  menu(ref,label,[...input.options].filter(o=>!o.hidden).map(o=>[o.text,()=>commit(input,o.value),input.id==='fm'?formatHints[o.value]:'',o.disabled,o.selected,input.dataset.k==='ff'?o.value:null]),true);
 });
 b.setAttribute('aria-haspopup',color?'dialog':'listbox');
}

function picker(ref,input){
 const p=openBox(ref,'labPicker');p.setAttribute('role','dialog');p.setAttribute('aria-label','Цвет');
 const hex=el('input'),chip=el('span','labChip'),row=el('div','labHex'),swatches=el('div','labSwatches'),sliders=[];
 hex.maxLength=7;hex.setAttribute('aria-label','HEX');row.append(chip,hex);p.append(el('div','labTitle','Цвет  /  RGB'),row);
 let value=input.value;
 function render(v){
  value=v.toUpperCase();hex.value=value;hex.removeAttribute('aria-invalid');chip.style.background=value;
  sliders.forEach((s,i)=>{
   s.value=parseInt(v.slice(1+i*2,3+i*2),16);s.nextSibling.textContent=s.value;
   const c=t=>v.slice(0,1+i*2)+t+v.slice(3+i*2);
   s.style.background='linear-gradient(90deg,'+c('00')+','+c('ff')+')';
  });
 }
 for(const name of ['R','G','B']){
  const r=el('label','labRGB',name),s=el('input');s.type='range';s.max=255;s.min=0;
  sliders.push(s);r.append(s,el('output'));p.append(r);
  s.oninput=()=>render('#'+sliders.map(a=>(+a.value).toString(16).padStart(2,'0')).join(''));
 }
 for(const v of ['#080808','#555555','#999999','#E8E6DF','#FFFFFF','#1557C8','#85ABF8','#BD3626','#EAB62E','#337060']){
  const s=el('button');s.style.background=v;s.setAttribute('aria-label',v);s.onclick=()=>render(v);swatches.append(s);
 }
 const footer=el('div','labFoot'),cancel=el('button','','Отмена'),save=el('button','labPrimary','Применить');
 cancel.onclick=()=>dismiss(true);save.onclick=()=>{
  if(!/^#?[a-f0-9]{6}$/i.test(hex.value)){hex.setAttribute('aria-invalid','true');hex.focus();return}
  dismiss(true);commit(input,value);
 };
 hex.oninput=()=>{if(/^#?[a-f0-9]{6}$/i.test(hex.value))render('#'+hex.value.replace('#',''))};
 hex.onkeydown=e=>{if(e.key==='Enter')save.click()};
 footer.append(cancel,save);p.append(swatches,footer);render(value);place(p,ref);cancel.focus({preventScroll:true});
}
function enhanceTree(root){
 if(root.nodeType!==1)return;
 const fields='select,input[type=color],#editorPage input[type=range],.fd-popup input[type=range],#xpDialog input[type=range],.crop-overlay input[type=range],#studio :is(.sfoot,.spanel) input[type=range]';
 if(root.matches(fields))enhance(root);
 many(fields,root).forEach(enhance);
}
enhanceTree(document.body);
new MutationObserver(records=>{
 if(anchor&&!anchor.isConnected)dismiss();
 for(const r of records)for(const n of r.addedNodes)enhanceTree(n);
}).observe(document.body,{subtree:true,childList:true});
document.addEventListener('pointerover',e=>{
 if(e.pointerType==='touch')return;
 const b=e.target.closest('[title],[data-hint]');if(!b||b.contains(e.relatedTarget))return;
 if(b.title){b.dataset.hint=b.title;b.removeAttribute('title')}
 clearTip();if(!b.dataset.hint||popup)return;
 tip=el('div','labTip',b.dataset.hint);document.body.append(tip);
 const r=b.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-10,r.left))+'px';
 tip.style.top=(r.bottom+tip.offsetHeight+10<innerHeight?r.bottom+6:r.top-tip.offsetHeight-6)+'px';
 b.addEventListener('pointerleave',clearTip,{once:true});
});
function cmd(text,id,key){return [text,click('#'+id),key,one('#'+id)?.disabled]}
function photoMenu(ref,target){
 if(!target)return menu(ref,'Инструменты',[
  cmd('Открыть RAW','btnCenterUploadRaw'),cmd('Пакетная обработка','btnBatch'),cmd('Сохранить пресет','btnSavePreset'),
  cmd('Студия','labPlus','L'),['Поиск инструментов',()=>window.PhotoDesk?.send('find'),'Ctrl K'],
  ['По задаче',()=>window.PhotoDesk?.send('guide')],
  cmd('Сбросить настройки','btnReset','R'),null,['Карусель ↗',click('.header-index')]
 ]);
 const row=target?.closest('.preset-row'),unit=target?.closest('.control-unit,.dr-unit,.stock-strength'),panel=target?.closest('.panel-block');
 if(row)return menu(ref,'Плёнка',[
  ['Применить',()=>row.click()],cmd('Сохранить настройки','btnSavePreset'),
  ...(one('.preset-del-btn',row)?[['Удалить пресет',()=>one('.preset-del-btn',row).click()]]:[])
 ]);
 const range=target?.closest('input[type=range]')||(unit&&one('input[type=range]',unit)),reset=panel&&one('.panel-reset-btn',panel);
 if(range||reset){
  const items=[];
  if(range){
   const step=n=>{n>0?range.stepUp():range.stepDown();commit(range,range.value)};
   items.push(['Точное значение',()=>one('.control-val,output',unit||panel)?.click(),'',!unit||!one('.control-val,output',unit)],['Увеличить на шаг',()=>step(1),'+'],['Уменьшить на шаг',()=>step(-1),'−']);
  }
  if(reset)items.push(['Сбросить раздел',()=>reset.click()]);
  return menu(ref,'Настройки',items);
 }
 menu(ref,'Свема Лаб',[
  cmd('Открыть фото','btnHeaderUpload'),cmd('Открыть RAW','btnCenterUploadRaw'),cmd('Пакетная обработка','btnBatch'),null,
  cmd('Кадрировать','btnOpenCrop'),cmd('До / после','compare','\\'),['Гистограмма',click('.hist-toggle'),'H'],cmd('Показать / скрыть панели','focusMode','F'),
  cmd('Сохранить пресет','btnSavePreset'),cmd('Сбросить настройки','btnReset','R'),null,
  cmd('Экспорт','btnExport','E'),['Карусель ↗',click('.header-index')]
 ]);
}
function layerActions(ref,layer){
 const action=(title,a,key,off)=>[title,()=>act(a),key,off];
 if(!layer)return menu(ref,'Холст',[
  action('Добавить фото','addImg'),action('Добавить текст','addText'),action('Вставить слой','paste','Ctrl V',!clip),
  action('Шаблоны','templates'),null,action('Вставить слайд рядом','slInsert'),action('Добавить слайд в конец','slAdd'),['Все слайды',()=>changeView('all')]
 ]);
 const i=S.L.indexOf(layer);
 menu(ref,'Слой   /   '+String(i+1).padStart(2,'0'),[
  action('Копировать','copy','Ctrl C'),action('Дублировать','dup','Ctrl D'),action('Вставить','paste','Ctrl V',!clip),null,
  ...(layer.t==='img'?[action('Заполнить слайд','fillSlide')]:[]),
  action('На уровень выше','up','',i===S.L.length-1),action('На уровень ниже','down','',i===0),
  action(layer.hidden?'Показать':'Скрыть','hide'),null,action('Удалить слой','del','Del')
 ]);
}
document.addEventListener('contextmenu',e=>{
 if(e.target.closest('.labDialog,.fd-modal'))return;
 const field=e.target.closest('textarea,input:not([type=range],[type=checkbox],[type=file])');
 if(field&&!field.closest('.labPop')){
  e.preventDefault();const start=field.selectionStart??0,end=field.selectionEnd??field.value.length;
  const restore=()=>{field.focus();if(field.selectionStart!==null)field.setSelectionRange(start,end)};
  const insert=text=>{
   restore();
   if(field.selectionStart!==null)field.setRangeText(text,start,end,'end');
   else field.value=text;
   commit(field,field.value);
  };
  const copy=async cut=>{
   try{await navigator.clipboard.writeText(field.value.slice(start,end));if(cut)insert('');else restore()}
   catch{restore();document.execCommand(cut?'cut':'copy')}
  };
  const paste=async()=>{try{insert(await navigator.clipboard.readText())}catch{restore();await LabUI.notice('Браузер не дал доступ к буферу. Для вставки нажмите Ctrl + V.');restore()}};
  return menu(e,'Текст',[
   ['Вырезать',()=>copy(true),'Ctrl X',start===end||field.readOnly],
   ['Копировать',()=>copy(false),'Ctrl C',start===end],
   ['Вставить',paste,'Ctrl V',field.readOnly],null,
   ['Выделить всё',()=>{field.focus();field.select()},'Ctrl A']
  ]);
 }
 if(e.target.closest('.labPop')){e.preventDefault();return}
 if(photo){
  if(e.target.closest('.crop-overlay,.save-preset-overlay,.export-overlay,.export-preview-overlay')){e.preventDefault();return}
  if(!e.target.closest('#editorPage'))return;
  e.preventDefault();photoMenu(e,e.target);
 }else{
  if(e.target.closest('#modalRoot')){e.preventDefault();return}
  e.preventDefault();const id=e.target.closest('.l')?.dataset.id||e.target.closest('.layer-row')?.querySelector('[data-select-layer]')?.dataset.selectLayer;
  if(id||e.target.closest('#st')){sel=id||null;all()}
  layerActions(e,ly());
 }
});
if(photo){
 const editor=one('#editorPage'),compare=one('#compare'),focus=one('#focusMode'),film=one('#filmCanvas');
 const hist=one('.hist-toggle');one('.proof').insertBefore(hist,focus);
 hist.textContent='Гистограмма';
 for(const [id,name] of Object.entries({btnUndo:'undo',btnRedo:'redo',btnHeaderUpload:'open',btnBatch:'batch',btnExport:'export',btnBackToHome:'back',btnReset:'reset',quickCrop:'crop',compare:'compare',focusMode:'focus'})){
  decorate(one('#'+id),name,['btnUndo','btnRedo'].includes(id));
 }
 decorate(hist,'hist');
 const more=one('#btnMoreMenu');more.removeAttribute('aria-controls');more.setAttribute('aria-label','Ещё');more.title='Ещё';
 bindMenu(more,ref=>photoMenu(ref));
 one('#quickCrop').onclick=click('#btnOpenCrop');
 one('#quickCrop').title='Кадрирование и поворот';
 one('#btnHeaderUpload').title='Открыть фотографию';
 one('#btnExport').title='Экспорт кадра (E)';
 function original(show){
  if(show&&!sourceImg)return;
  compare.setAttribute('aria-pressed',String(show));editor.classList.toggle('original',show);
  if(show){
   previewCanvas.className='labBefore';previewCanvas.style.transform=film.style.transform;
   film.after(previewCanvas);
  }else previewCanvas.remove();
 }
 compare.onclick=()=>original(!editor.classList.contains('original'));
 new MutationObserver(()=>{if(previewCanvas.isConnected)previewCanvas.style.transform=film.style.transform}).observe(film,{attributes:true,attributeFilter:['style']});
 for(const input of many('#fileUploader,#rawFileUploader'))input.addEventListener('change',()=>original(false));
 one('#btnExport').addEventListener('click',()=>original(false),true);
 one('#canvasContainer').addEventListener('drop',()=>original(false));
 one('#btnBackToHome').addEventListener('click',()=>{original(false);if(editor.classList.contains('focused'))focus.click()});
 focus.onclick=()=>{
  const on=editor.classList.toggle('focused');focus.setAttribute('aria-pressed',String(on));
  one('span',focus).textContent=on?'Панели':'Без панелей';window.resetCanvasZoom?.();
 };
 addEventListener('keydown',e=>{
  if(one('#studio[open]')||!editor.offsetWidth||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.closest?.('input,textarea,select,[contenteditable=true]')||one('.labDialog,.crop-overlay,.save-preset-overlay.active,.save-preset-overlay.visible,.export-overlay.visible,.export-preview-overlay.visible'))return;
  if(e.code==='KeyF'||(e.key==='Escape'&&editor.classList.contains('focused')))focus.click();
  if(e.code==='Backslash')compare.click();
 });
 const search=one('#findFilm'),list=one('#presetsList');
 function filter(){
  const q=search.value.toLowerCase().trim();let count=0;
  many('.preset-row',list).forEach(row=>{row.hidden=!row.textContent.toLowerCase().includes(q);if(!row.hidden)count++});
  one('#noFilm').hidden=!q||count>0;one('#clearFilm').hidden=!q;
 }
 search.oninput=filter;one('#clearFilm').onclick=()=>{search.value='';filter();search.focus()};
 new MutationObserver(filter).observe(list,{childList:true});filter();
}else{
 for(const b of many('#tl button')){const i=one('i',b);if(i&&iconPaths[b.dataset.a])i.replaceWith(icon(b.dataset.a))}
 decorate(one('[data-a=undo]'),'undo',true);decorate(one('[data-a=redo]'),'redo',true);
 decorate(one('[data-a=png]'),'export');
 bindMenu(one('#projectMenu'),b=>menu(b,'Проект',[['Открыть проект',()=>act('load')],['Сохранить проект',()=>act('save')],null,['Новый проект',()=>act('reset')]]));
 bindMenu(one('#slidesMenu'),b=>menu(b,'Слайды',[['Добавить в конец',()=>act('slAdd')],['Вставить рядом',()=>act('slInsert')],null,['Удалить выбранный',()=>act('slDel'),'',S.n<2]]));
 bindMenu(one('#layerMenu'),b=>layerActions(b,ly()));
}
})();
