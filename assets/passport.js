(() => {
 const root=document.getElementById('passport'),by=id=>document.getElementById(id);
 for(const [id,label] of Object.entries(Archive.labels))by('paramFrame').add(new Option(label,id));
 const selectPane=key=>{
  if(root.classList.contains('fd-stack')){
   window.PhotoDesk?.openTool('passport',key);
   return
  }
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
    const real=sel.id==='paramFrame'?true:LabFilm.styles.includes(opt.value);
    const art=document.createElement(real?'canvas':'span');if(real)mini.className='samplePrint';
    mini.append(art);btn.append(mini);
   }
   btn.append(document.createTextNode(opt.text));
   btn.onclick=()=>choose(sel,opt.value);
   group.append(btn);
  }
 }
 const total=Object.keys(Archive.labels).length-1;
 const frameGrid=root.querySelector('[data-source=paramFrame]');
 const stampGrid=root.querySelector('[data-source=paramImprintStyle]');
 const watch=new ResizeObserver(entries=>{if(entries.some(e=>e.contentRect.width))refresh()});
 watch.observe(frameGrid);watch.observe(stampGrid);

 const dialog=document.createElement('dialog');
 dialog.id='fullSheet';
 dialog.innerHTML='<div class="sheetTitle"><strong></strong><button type="button" aria-label="Закрыть">Закрыть ×</button></div><div class="sheetScroll"></div>';
 root.append(dialog);
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 const sheet=dialog.querySelector('.sheetScroll');
 function showGrid(grid){
  const frames=grid===frameGrid;
  samples(true);
  dialog.querySelector('strong').textContent=frames?'Рамки / '+total:'Штампы / 12';
  sheet.replaceChildren();
  const groups=frames?Archive.groups:[['Все образцы',Array.from(grid.children,b=>b.dataset.opt)]];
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
  open.textContent=(grid===frameGrid?'Все рамки · '+total:'Все штампы')+'    ↗';
  open.onclick=()=>showGrid(grid);grid.before(open);
 }
 for(const [title,ids] of Archive.groups){
  const label=document.createElement('div');label.className='frameHeading';label.textContent=title;
  frameGrid.insertBefore(label,frameGrid.querySelector('[data-opt="'+ids[0]+'"]'))
 }
 const fit=document.createElement('button');fit.id='proofOpen';fit.type='button';fit.textContent='Примерить рамки ↗';
 frameGrid.previousElementSibling.before(fit);
 fit.onclick=()=>ProofDesk.open(proof);
 const fx=by('fxTools');
 function positionTools(f){
  const edge=root.querySelector('.dr-mount');
  if(edge)edge.hidden=f==='none';
  const ids=Archive.groups.find(g=>g[1].includes(f))?.[1];
  if(!ids||f==='none')return;
  const last=ids[Math.min(ids.length-1,ids.indexOf(f)|1)];
  const row=frameGrid.querySelector('button[data-opt="'+last+'"]');
  if(edge&&row.nextElementSibling!==edge)row.after(edge);
  const anchor=edge||row;
  if(!fx.hidden&&anchor.nextElementSibling!==fx)anchor.after(fx)
 }

 let photoRef=null,swatchKey='',revision=0;
 const proof=document.createElement('canvas');
 let proofOwner=null;
 window.captureFilmProof=(src)=>{
  if(!sourceImg||!src.width||!src.height)return;
  const k=Math.min(1,900/Math.max(src.width,src.height));
  proof.width=Math.max(1,Math.round(src.width*k));proof.height=Math.max(1,Math.round(src.height*k));
  proof.getContext('2d').drawImage(src,0,0,proof.width,proof.height);
  proofOwner=sourceImg;revision++;
 };

 // Only rasterize samples close to the viewport. The full sheet asks for
 // all canvases synchronously before it copies the individual thumbnails.
 const visibleSamples=new Set();
 const observeSamples=new IntersectionObserver(entries=>{
  for(const item of entries){
   if(item.isIntersecting)visibleSamples.add(item.target);
   else visibleSamples.delete(item.target)
  }
  if(visibleSamples.size&&!lowResMode)samples(false)
 },{rootMargin:'80px'});
 const allSamples=[...root.querySelectorAll('.ppPane .samplePrint canvas')];
 allSamples.forEach(cv=>observeSamples.observe(cv));
 function samples(all=false){
  if(!all&&!visibleSamples.size)return;
  const sample=document.createElement('canvas');sample.width=205;sample.height=136;
  const g=sample.getContext('2d'),info={...passportInfo(),num:'24A'};
  if(sourceImg&&sourceImg===proofOwner){
   const k=Math.min(1,260/Math.max(proof.width,proof.height));sample.width=Math.max(1,Math.round(proof.width*k));sample.height=Math.max(1,Math.round(proof.height*k));g.drawImage(proof,0,0,sample.width,sample.height);
  }else if(sourceImg&&previewCanvas.width){
   const k=Math.min(1,260/Math.max(previewCanvas.width,previewCanvas.height));
   sample.width=Math.max(1,Math.round(previewCanvas.width*k));sample.height=Math.max(1,Math.round(previewCanvas.height*k));
   g.drawImage(previewCanvas,0,0,sample.width,sample.height);
  }else{g.fillStyle='#879097';g.fillRect(0,0,205,136)}
  (all?allSamples:visibleSamples).forEach(cv=>{
   const v=cv.closest('button').dataset.opt;
   if(Object.hasOwn(LabFilm.models,v))LabFilm.drawFrame(cv,sample,{...state,frame:v},info,480);
   else if(Object.hasOwn(Archive.labels,v)){
    cv.width=sample.width;cv.height=sample.height;
    if(v==='none')cv.getContext('2d').drawImage(sample,0,0);
    else drawPaperFrame(cv.getContext('2d'),sample,v,info);
   }
   else{
    cv.width=280;cv.height=136;
    const c=cv.getContext('2d');c.fillStyle=['quartz','counter','lab'].includes(v)?'#202023':'#e1dccc';c.fillRect(0,0,280,136);
    LabFilm.stamp(c,{x:0,y:0,w:280,h:136},{...state,imprintStyle:v,imprintText:'',stampAlpha:100,stampTurn:0},info,true);
   }
  });
 }
 function refresh(){
  const {film,dev,format,num}=passportInfo();
  const key=[state.edgeSize,state.matSize,state.fxPower,state.frameText,state.rotation,JSON.stringify(state.cropRect),state.rollRatio,state.monoFx,state.monoBorder,state.openGate,film.name,dev,format,num,state.frame,state.burnCorner,state.imprint,state.imprintStyle,state.stampPlace,state.imprintText,!!state.cropRect,state.edgePrint,state.holeTone].join('|');
  const artKey=[JSON.stringify(state.xMount),state.edgeSize,state.matSize,state.fxPower,state.frameText,state.rotation,JSON.stringify(state.cropRect),Archive.version,state.rollRatio,state.monoFx,state.monoBorder,state.openGate,state.holeTone,state.preset,Negative.ready,revision].join('/');
  if(!lowResMode&&(!sourceImg||frameGrid.offsetWidth||stampGrid.offsetWidth)&&(sourceImg!==photoRef||artKey!==swatchKey)){photoRef=sourceImg;swatchKey=artKey;samples()}
  if(refresh.last===key)return;
  refresh.last=key;
  for(const group of root.querySelectorAll('[data-source]')){
   const sel=by(group.dataset.source),v=sel.value;
   for(const b of group.children)if(b.dataset.opt)b.setAttribute('aria-pressed',String(b.dataset.opt===v));
  }
  const f=state.frame,mat=['paper','carbon','folio'].includes(f);
  by('ppWidth').hidden=!mat;
  const stock=!!Archive.modes[f]||f==='full200',style=state.imprintStyle;
  const ar=Archive.modes[f],medium=ar&&ar[1]>=3,gate=false;
  by('edgeSizes').hidden=!ar;
  by('gateNote').hidden=true;
  by('monoTools').hidden=f!=='full200';
  by('rollTools').hidden=!medium;
  by('rollNotice').textContent=state.rollRatio==='keep'?'Кадр целиком, без обрезки.':'Обрезка по центру. Чтобы вернуть весь кадр, выберите «Целиком».';
  by('silverChoice').hidden=by('gateChoice').hidden=true;
  by('paramFxPower').closest('.control-unit').hidden=f!=='full200';
  const special=ar?Archive.notes[ar[1]]:Negative.modes[f]?.[1];
  by('fxTools').hidden=!special;
  positionTools(f);
  by('paramFxPower').closest('.control-unit').querySelector('.control-head span').textContent='Сила засветки';
  by('meltPos').hidden=f!=='melt';
  const scan=!!special||f==='amber'||f==='graphite';
  by('applyMark').textContent=state.imprint?'Удалить штамп':'Добавить штамп';
  by('applyMark').dataset.active=String(state.imprint);
  by('stockTools').hidden=!stock||(scan&&!gate);
  by('paramEdgeWear').closest('.control-unit').hidden=medium||gate||f==='reverse12';
  by('perfs').hidden=!stock||!LabFilm.models[f][4];
  by('ppLegend').hidden=(scan&&!gate)||!(f==='folio'||f==='verso'||(stock&&state.edgePrint!==false));
  by('markTools').hidden=!LabFilm.styles.includes(style);
  by('wornInk').hidden=style==='quartz';
  by('stampHint').textContent=({quartz:'Оранжевая дата с мягким свечением. Введите свою дату цифрами. Без текста ставится сегодняшняя дата.',archive:'Прямоугольный оттиск с инвентарным номером.',oval:'Овальный оттиск лаборатории. Номер берётся из паспорта.',lab:'Строка минилаба с декоративной кодовой полосой.',counter:'Счётчик с номером из паспорта.',proof:'Красный оттиск пробной печати.',stamp:'Красный штамп с регулируемым износом краски.'})[style]||'';
  by('stampHint').hidden=!by('stampHint').textContent;
  by('ppHelp').textContent=Mount.editions[f]?.[4]|| (special?special:scan?'Сгенерированная кромка SVEMA 64. Маркировка 24A встроена в рамку.':f==='none'?'Без полей. Штамп добавляется вручную.':mat?'Размер файла в пикселях сохраняется.':'Поля добавляются вокруг снимка. Итоговые пропорции меняются. Номер кадра задаётся в паспорте.');
  by('ppFilm').textContent=film.name;by('ppNum').textContent=num?'№ '+num:'—';
  by('ppSpeed').textContent=[film.gost,film.res].filter(Boolean).join(' · ');
  by('ppFormat').textContent=format;by('ppDev').textContent=dev;
  const r=state.cropRect;
  by('ppPixels').textContent=r?'Кадрирован':'Целиком';
  by('paramFrameText').placeholder=f==='verso'?'Контрольный отпечаток':film.name;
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
 root.addEventListener('input',()=>{if(!lowResMode)refresh()});root.addEventListener('change',refresh);
 window.positionFrameTools=positionTools;window.refreshPassport=refresh;refresh();
})();
