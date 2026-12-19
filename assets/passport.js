(() => {
 const root=document.getElementById('passport'),by=id=>document.getElementById(id);
 const scans=Object.keys(Negative.modes);const traces=Object.keys(Traces.modes);const options=Object.entries({rollC:['Свема 120'],rollBW:['Ч/Б 120'],mono16:['Ч/Б 35 мм'],gate135:['Полный скан'],...Traces.modes,...Negative.modes,...Series.modes});
 for(const [id,[label]] of options.reverse())by('paramFrame').add(new Option(label,id),1);
 const selectPane=key=>{
  root.querySelectorAll('[data-pane]').forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.pane)));
  root.querySelectorAll('[data-sheet]').forEach(s=>s.hidden=s.dataset.sheet!==key);
  root.querySelector('.ppTabs').scrollIntoView({block:'center',behavior:'instant'});
 };
 root.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>selectPane(b.dataset.pane));
 function choose(sel,v){
  sel.value=v;sel.dispatchEvent(new Event('change',{bubbles:true}));refresh();
 }
 const corners={tl:'Слева сверху',tr:'Справа сверху',bl:'Слева снизу',br:'Справа снизу',auto:'Автоматически'};
 for(const group of root.querySelectorAll('[data-source]')){
  const sel=by(group.dataset.source);
  for(const opt of sel.options){
   const btn=document.createElement('button');btn.type='button';btn.dataset.opt=opt.value;
   btn.setAttribute('aria-label',['paramStampPlace','paramBurnCorner'].includes(sel.id)?corners[opt.value]:opt.text);
   if(sel.id==='paramFrame'||sel.id==='paramImprintStyle'){
    const mini=document.createElement('i');mini.setAttribute('aria-hidden','true');
    const real=sel.id==='paramFrame'?Object.hasOwn(LabFilm.models,opt.value):LabFilm.styles.includes(opt.value);
    const art=document.createElement(real?'canvas':'span');if(real)mini.className='samplePrint';
    mini.append(art);btn.append(mini);
   }
   btn.append(document.createTextNode(opt.text));
   btn.onclick=()=>choose(sel,opt.value);
   group.append(btn);
  }
 }
 const frameGrid=root.querySelector('[data-source=paramFrame]');
 const stampGrid=root.querySelector('[data-source=paramImprintStyle]');
 const names=Object.keys(Series.modes);
 const dialog=document.createElement('dialog');
 dialog.id='fullSheet';
 dialog.innerHTML='<div class="sheetTitle"><strong></strong><button type="button" aria-label="Закрыть">Закрыть ×</button></div><div class="sheetScroll"></div>';
 root.append(dialog);
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 const sheet=dialog.querySelector('.sheetScroll');
 function showGrid(grid){
  const frames=grid===frameGrid;
  dialog.querySelector('strong').textContent=frames?'Рамки / '+by('paramFrame').options.length:'Штампы / 12';
  sheet.replaceChildren();
  const groups=frames?[['Средний формат · 120',['rollC','rollBW','leader17','roll']],['Плёнка · вмешательства',['mono16','gate135',...traces]],['Засветка и перфорация',scans.slice(0,1)],['Плёнка · классика',scans.slice(2)],['Концептуальные',names.slice(3)],['Классика',names.slice(0,3)],['Коллекция',Array.from(grid.children,b=>b.dataset.opt).filter(v=>v&&!['rollC','rollBW','roll'].includes(v)&&v!=='gate135'&&v!=='mono16'&&!traces.includes(v)&&!names.includes(v)&&!scans.includes(v))]]:[['Все образцы',Array.from(grid.children,b=>b.dataset.opt)]];
  for(const [title,items] of groups){
   const label=document.createElement('h3');label.textContent=title;sheet.append(label);
   const row=document.createElement('div');row.className='ppOptions '+(frames?'largeFrame':'largeStamp');sheet.append(row);
   for(const v of items){
    const orig=grid.querySelector('button[data-opt="'+v+'"]'),copy=orig.cloneNode(true);
    if(orig.querySelector('canvas'))copy.querySelector('canvas').getContext('2d').drawImage(orig.querySelector('canvas'),0,0);
    copy.onclick=()=>{dialog.close();orig.click();orig.scrollIntoView({block:'center',behavior:'instant'})};
    row.append(copy);
   }
  }
  dialog.showModal();sheet.scrollTop=0;
 }
 for(const grid of [frameGrid,stampGrid]){
  const open=document.createElement('button');open.className='sheetOpen';open.type='button';
  open.textContent=(grid===frameGrid?'Все рамки':'Все штампы')+'    ↗';
  open.onclick=()=>showGrid(grid);grid.before(open);
 }
 const fx=by('fxTools');
 function positionTools(f){
  const active=frameGrid.querySelector('button[data-opt="'+f+'"]');
  if(!active||fx.hidden)return;
  const cards=Array.from(frameGrid.querySelectorAll(':scope > button'));
  const columns=getComputedStyle(frameGrid).gridTemplateColumns.split(' ').length;
  const end=Math.ceil((cards.indexOf(active)+1)/columns)*columns;
  frameGrid.insertBefore(fx,cards[end]||null);
 }

 let photoRef=null,swatchKey='';
 function samples(){
  const sample=document.createElement('canvas');sample.width=205;sample.height=136;
  const g=sample.getContext('2d'),info={...passportInfo(),num:'24A'};
  if(sourceImg&&previewCanvas.width){
   const k=Math.max(205/previewCanvas.width,136/previewCanvas.height),w=k*previewCanvas.width,h=k*previewCanvas.height;
   g.drawImage(previewCanvas,(205-w)/2,(136-h)/2,w,h);
  }else{g.fillStyle='#879097';g.fillRect(0,0,205,136)}
  root.querySelectorAll('.samplePrint canvas').forEach(cv=>{
   const v=cv.closest('button').dataset.opt;
   if(Object.hasOwn(LabFilm.models,v))LabFilm.drawFrame(cv,sample,{...state,frame:v,fxPower:65,burnCorner:'br',frameText:'',edgePrint:true},info,300);
   else{
    cv.width=280;cv.height=136;
    const c=cv.getContext('2d');c.fillStyle=['quartz','counter','lab'].includes(v)?'#202023':'#e1dccc';c.fillRect(0,0,280,136);
    LabFilm.stamp(c,{x:0,y:0,w:280,h:136},{...state,imprintStyle:v,imprintText:'',stampAlpha:100,stampTurn:0},info,true);
   }
  });
 }
 function refresh(){
  const {film,dev,format,num}=passportInfo();
  const key=[state.rollRatio,state.monoFx,state.monoBorder,state.openGate,film.name,dev,format,num,state.frame,state.burnCorner,state.imprint,state.imprintStyle,state.stampPlace,state.imprintText,!!state.cropRect,state.edgePrint,state.holeTone].join('|');
  const artKey=[Medium.ready,state.rollRatio,state.monoFx,state.monoBorder,state.openGate,state.holeTone,state.preset,LabFilm.ready,Rebates.ready,Traces.ready,Negative.ready,!!Emulsion.plate].join('/');
  if(sourceImg!==photoRef||artKey!==swatchKey){photoRef=sourceImg;swatchKey=artKey;samples()}
  if(refresh.last===key)return;
  refresh.last=key;
  for(const group of root.querySelectorAll('[data-source]')){
   const sel=by(group.dataset.source),v=sel.value;
   for(const b of group.children)if(b.dataset.opt)b.setAttribute('aria-pressed',String(b.dataset.opt===v));
  }
  const f=state.frame,mat=['paper','carbon','folio'].includes(f);
  by('ppWidth').hidden=!mat;
  const stock=Object.hasOwn(LabFilm.models,f),style=state.imprintStyle;
  const mono=f==='mono16',gate=f==='gate135'||mono;
  by('gateNote').textContent=mono?'Серебристо-чёрная кромка. Цвет снимка сохраняется.':'Оба ряда перфорации и поля за краями снимка. Номер кадра задаётся в паспорте.';
  const arts=traces.includes(f)||names.slice(3).includes(f)||['tail','sprocket','melt','leader17','full200'].includes(f);
  by('monoTools').hidden=!arts;
  const medium=f==='rollC'||f==='rollBW';
  by('rollTools').hidden=!medium;
  by('rollNotice').textContent=state.rollRatio==='keep'?'Кадр целиком, без обрезки.':'Обрезка по центру. Чтобы вернуть весь кадр, выберите «Целиком».';
  by('silverChoice').hidden=['leader17','sprocket','full200'].includes(f);
  by('gateChoice').hidden=!traces.includes(f)||state.monoBorder;
  by('gateNote').hidden=!gate;
  by('paramFxPower').closest('.control-unit').hidden=medium||gate||f==='reverse12';
  const special=medium?'Средний формат без перфорации. Маркировка 08 встроена в кромку.':mono?'Чёрно-белая плёнка с нейтральной маркировкой.':gate?'Полный скан 35 мм. Маркировку можно отключить.':Traces.modes[f]?.[1]||Negative.modes[f]?.[1]||Series.modes[f]?.[1]||{tail:'Соседний участок плёнки добавляется за краем снимка. Ползунок меняет засветку.',sprocket:'Перфорация поверх снимка. Ползунок регулирует интенсивность засветки.',melt:'Выберите угол и отрегулируйте размер прожога.'}[f];
  by('fxTools').hidden=!special||[...scans.slice(2),'strip35','gate16','rebate66'].includes(f);
  positionTools(f);
  by('fxTools').querySelector('.control-head span').textContent=Traces.modes[f]?.[2]||({leader17:'Засветка угла',full200:'Цвет засветки · сила',proof9:'Масштаб проб',gap12:'Линия разрыва',splice12:'Положение склейки',stereo12:'Сдвиг',enlarge12:'Увеличение',test12:'Разброс экспозиций'})[f]||'Сила эффекта';
  by('meltPos').hidden=f!=='melt';
  const scan=!!special||f==='amber'||f==='graphite';
  by('applyMark').textContent=state.imprint?'Удалить штамп':'Добавить штамп';
  by('applyMark').dataset.active=String(state.imprint);
  by('stockTools').hidden=!stock||(scan&&!gate);
  by('paramEdgeWear').closest('.control-unit').hidden=medium||gate||f==='reverse12';
  by('perfs').hidden=!stock||!LabFilm.models[f][4];
  by('ppLegend').hidden=(scan&&!gate)||!(f==='folio'||(stock&&state.edgePrint!==false));
  by('markTools').hidden=!LabFilm.styles.includes(style);
  by('wornInk').hidden=style==='quartz';
  by('stampHint').textContent=({quartz:'Оранжевая дата с мягким свечением. Введите свою дату цифрами. Без текста ставится сегодняшняя дата.',archive:'Прямоугольный оттиск с инвентарным номером.',oval:'Овальный оттиск лаборатории. Номер берётся из паспорта.',lab:'Строка минилаба с декоративной кодовой полосой.',counter:'Счётчик с номером из паспорта.',proof:'Красный оттиск пробной печати.',stamp:'Красный штамп с регулируемым износом краски.'})[style]||'';
  by('stampHint').hidden=!by('stampHint').textContent;
  by('ppHelp').textContent=special?special:scan?'Сгенерированная кромка SVEMA 64. Маркировка 24A встроена в рамку.':f==='none'?'Без полей. Штамп добавляется вручную.':mat?'Размер файла в пикселях сохраняется.':'Поля добавляются вокруг снимка. Итоговые пропорции меняются. Номер кадра задаётся в паспорте.';
  by('ppFilm').textContent=film.name;by('ppNum').textContent=num?'№ '+num:'—';
  by('ppSpeed').textContent=[film.gost,film.res].filter(Boolean).join(' · ');
  by('ppFormat').textContent=format;by('ppDev').textContent=dev;
  const r=state.cropRect;
  by('ppPixels').textContent=r?'Кадрирован':'Целиком';
  by('paramFrameText').placeholder=mono?'PAN 135':gate?'SVEMA   •   135':f==='instant'?'Без подписи':f==='mount'?'СВЕМА • ДИА':LabFilm.models[f]?.[4]?LabFilm.models[f][2]:film.name;
  by('paramImprintText').placeholder=style==='quartz'?LabFilm.qdText():LabFilm.styles.includes(style)?'Автоматически':state.imprintStyle==='classic'?new Date().toLocaleDateString('ru-RU'):[film.name,num].filter(Boolean).join(' / ');
 }
 by('applyMark').onclick=()=>{
  pushHistoryEntry();
  state.imprint=!state.imprint;
  if(!state.imprint){
   state.imprintText='';by('paramImprintText').value='';
  }
  saveToLocalStorage();requestRender();refresh();
 };
 by('ppUse').onclick=()=>{
  pushHistoryEntry();state.imprintText=printLine();state.imprintStyle='minimal';
  by('paramImprintText').value=state.imprintText;by('paramImprintStyle').value='minimal';
  saveToLocalStorage();requestRender();selectPane('print');refresh();
 };
 root.addEventListener('input',refresh);root.addEventListener('change',refresh);
 window.refreshPassport=refresh;refresh();
})();
