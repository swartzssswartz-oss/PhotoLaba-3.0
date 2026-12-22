(()=>{
 const $=id=>document.getElementById(id),root=$('xp'),E=Experimental,all=q=>[...root.querySelectorAll(q)];
 const groups=[['xScanner','xScanAmount'],['xCurves'],['xStrokes','xGeometry'],['xCopy','xThreshold','xToner','xCopyAmount'],['xPrint','xDensity','xContrast'],['sabattier','xSolarLimit'],['xWarp']];
 let page=0,ch=0,point=2,snap=null;
 const copy=v=>JSON.parse(JSON.stringify(v));
 function commit(fields){
  pushHistoryEntry();Object.assign(state,fields);saveToLocalStorage();requestRender()
 }
 function clear(keys){
  const fields={};for(const k of keys)fields[k]=copy(defaultState[k]);
  commit(fields);
  for(const k of keys){
   const field=$('param'+k[0].toUpperCase()+k.slice(1));
   if(field){field.value=state[k];field.dispatchEvent(new Event('input'))}
  }
 }
 const cv=$('xpCurve'),g=cv.getContext('2d');
 function curves(){return state.xCurves?copy(state.xCurves):Array.from({length:4},()=>E.neutral.slice())}
 const X=v=>20+520*v/255,Y=v=>324-304*v/255;
 function graph(){
  const lines=curves(),p=lines[ch],cols=['#eef1f6','#ff6169','#66dca2','#629eff'];
  g.fillStyle='#141619';g.fillRect(0,0,560,344);
  g.lineWidth=1;g.strokeStyle='#43474e';g.beginPath();
  for(let v=0;v<256;v+=255/4){g.moveTo(X(v),20);g.lineTo(X(v),324);g.moveTo(20,Y(v));g.lineTo(540,Y(v))}
  g.moveTo(20,324);g.lineTo(540,20);g.stroke();
  for(const q of [0,1,2,3].filter(q=>q!==ch).concat(ch)){
   const t=E.lut(lines[q]);g.beginPath();g.globalAlpha=q===ch?1:.26;g.strokeStyle=cols[q];g.lineWidth=q===ch?4:2;
   t.forEach((v,i)=>g.lineTo(X(i),Y(v)));g.stroke()
  }
  p.forEach((v,i)=>{g.beginPath();g.arc(X(E.neutral[i]),Y(v),i===point?12:9,0,7);g.fillStyle=i===point?'#175bde':'#101010';g.fill();g.stroke()});
  $('xpLevels').textContent='Вход '+E.neutral[point]+'  →  '+p[point];
 }
 function sync(){
  Warp.status();
  all('[data-xp]').forEach((b,i)=>{
   b.setAttribute('aria-pressed',page===i);b.classList.toggle('used',!![state.xScanner,state.xCurves,state.xStrokes?.length,state.xCopy,state.xPrint,state.sabattier,state.xWarp][i])
  });
  if(!root.classList.contains('fd-stack'))all('[data-xpage]').forEach((b,i)=>b.hidden=i!==page);
  all('[data-value]').forEach(b=>b.setAttribute('aria-pressed',state[b.parentNode.dataset.key]===+b.dataset.value));
  all('[data-channel]').forEach((b,i)=>b.setAttribute('aria-pressed',ch===i));
  $('xpScanText').textContent=['Выберите профиль сканирования.','Мягкий контраст, прохладные света и лёгкая резкость.','Плотные тени, насыщенный цвет и тёплые света.','Нейтральный цвет и акцент на мелких деталях.'][state.xScanner];
  $('xpPrintText').textContent=['Выберите способ печати.','Берлинская лазурь и прохладные светлые поля.','Тёплые полутона и глубокая коричневая тень.','Нейтральная серебряно-желатиновая печать.'][state.xPrint];
  $('xpCount').textContent=!sourceImg?'Сначала откройте фотографию.':state.xStrokes?.length?(state.xGeometry===E.geometry()?'Мазков на кадре — '+state.xStrokes.length:'Мазки приостановлены после кадрирования. Верните прежнее кадрирование или нанесите новые.'):'Мазков пока нет.';
  $('xpPaint').disabled=!sourceImg;
  if(root.classList.contains('fd-stack')){
   if(cv.offsetWidth)drawCurrentCurve()
  }else if(page===1)graph()
 }
 // В режиме прокрутки график остаётся на странице при смене метода.
 // Перерисовываем его только при изменении канала, контрольной точки или самой кривой.
 let previousCurve;
 function drawCurrentCurve(){
  const key=JSON.stringify([ch,point,state.xCurves]);
  if(key===previousCurve)return;
  graph();
  previousCurve=key
 }
 new ResizeObserver(()=>{
  if(cv.offsetWidth && root.classList.contains('fd-stack'))drawCurrentCurve()
 }).observe(cv);
 window.ExperimentUI={clearPart(index){
  if(groups[index])clear(groups[index]);
 }};
 window.syncExperiment=sync;
 all('[data-xp]').forEach((b,i)=>b.onclick=()=>{page=i;sync()});
 all('[data-value]').forEach(b=>b.onclick=()=>commit({[b.parentNode.dataset.key]:+b.dataset.value}));
 all('[data-channel]').forEach((b,i)=>b.onclick=()=>{ch=i;sync()});
 $('xpReset').onclick=()=>clear(groups[page]);$('xpClear').onclick=()=>clear(groups.flat());
 $('xpFlat').onclick=()=>{const c=curves();c[ch]=E.neutral.slice();commit({xCurves:compact(c)})};
 function compact(c){return c.every(r=>r.every((v,i)=>v===E.neutral[i]))?null:c}
 function level(v){
  const c=curves();c[ch][point]=Math.round(Math.max(0,Math.min(255,v)));state.xCurves=compact(c);graph();requestRenderLive()
 }
 cv.onpointerdown=e=>{
  if(e.button!==0)return;
  cv.setPointerCapture(e.pointerId);snap=copy(state);
  const r=cv.getBoundingClientRect();point=Math.max(0,Math.min(4,Math.round(((e.clientX-r.left)*560/r.width-20)/130)));
  cv.onpointermove(e)
 };
 cv.onpointermove=e=>{if(snap){let r=cv.getBoundingClientRect();level((324-(e.clientY-r.top)*344/r.height)*255/304)}};
 cv.onlostpointercapture=()=>{if(snap){pushHistoryEntry(snap);snap=null;saveToLocalStorage();requestRender()}};
 cv.ondblclick=()=>{pushHistoryEntry();level(E.neutral[point]);saveToLocalStorage()};
 cv.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return;e.preventDefault();e.stopPropagation();
  if(['ArrowRight','ArrowLeft'].includes(e.key))point=Math.min(4,Math.max(0,point+(e.key==='ArrowRight'?1:-1)));
  else{pushHistoryEntry();level(curves()[ch][point]+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?10:1));saveToLocalStorage()}
  graph()
 };
 const dlg=document.createElement('dialog');dlg.id='xpDialog';
 dlg.innerHTML='<div class="xpRow"><strong>Локальная проявка</strong><button id="xpCancel">Отмена</button><button class="xpPrimary" id="xpDone">Применить</button></div><div id="xpStage"><canvas id="xpSheet"></canvas><i></i></div><div class="xpBar" id="xpTools"><button>Осветлить</button><button>Затемнить</button><button>Ластик</button><button id="xpMask">Маска</button></div><div id="xpParams">'+['Размер','Сила','Мягкость'].map((t,i)=>'<label>'+t+' <output></output><input type="range" min="'+[1,1,0][i]+'" max="'+[70,100,100][i]+'" value="'+[18,30,70][i]+'"></label>').join('')+'</div><div class="xpRow"><button id="xpUndo">Отменить мазок</button><button id="xpErase">Очистить</button><span id="xpTotal"></span></div>';
 document.body.append(dlg);
 const sheet=$('xpSheet'),ctx=sheet.getContext('2d'),ring=$('xpStage').querySelector('i'),ranges=[...dlg.querySelectorAll('input')];
 let strokes=[],mode=0,overlay=false,brush=null,base,cache,queued=false;
 function draw(){
  queued=false;if(!dlg.open)return;
  const w=sheet.width,h=sheet.height,out=ctx.createImageData(w,h),d=out.data;d.set(base.data);
  if(!cache)cache=E.mask(w,h,strokes);
  const live=brush?E.mask(w,h,[brush.ev?brush:{...brush,ev:1}]):null;
  for(let i=0;i<cache.length;i++){
   let e=cache[i];if(live)e=brush.ev?Math.max(-3,Math.min(3,e+live[i])):e*(1-live[i]);
   if(!e)continue;
   E.local(d,i*4,e);
   if(overlay){const k=i*4;d[k]*=.5;d[k+1]*=.5;d[k+2]*=.5;d[k+(e>0?0:2)]+=127}
  }
  ctx.putImageData(out,0,0);$('xpTotal').textContent='Мазков · '+strokes.length;
  $('xpUndo').disabled=!strokes.length;$('xpErase').disabled=!strokes.length
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(draw)}}
 function options(){
  ranges.forEach(r=>r.previousElementSibling.textContent=r.value+'%');
  ranges[1].disabled=mode===2;
  [...$('xpTools').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===3?overlay:i===mode))
 }
 ranges.forEach(r=>r.oninput=options);
 [...$('xpTools').children].forEach((b,i)=>b.onclick=()=>{if(i===3)overlay=!overlay;else mode=i;options();queue()});
 $('xpPaint').onclick=()=>{
  if(!sourceImg)return;
  const src=previewCanvas,k=Math.min(1,1080/Math.max(src.width,src.height));
  sheet.width=Math.max(1,Math.round(src.width*k));sheet.height=Math.max(1,Math.round(src.height*k));
  const temp=document.createElement('canvas');temp.width=sheet.width;temp.height=sheet.height;temp.getContext('2d').drawImage(src,0,0,temp.width,temp.height);
  FilmEngine.Core.render({ctx,canvas:sheet,previewCanvas:temp,state,filmDatabase,filmColorScience:FILM_COLOR_SCIENCE,applyChroma,extLut:window.SvemaExtLut});
  E.render(ctx,sheet.width,sheet.height,state,true);base=ctx.getImageData(0,0,sheet.width,sheet.height);
  strokes=state.xGeometry===E.geometry()?copy(state.xStrokes):[];cache=null;overlay=false;brush=null;dlg.showModal();options();draw()
 };
 function pointAt(e){
  const r=sheet.getBoundingClientRect(),sz=Math.min(r.width,r.height)*ranges[0].value/100;
  Object.assign(ring.style,{display:'block',width:sz+'px',height:sz+'px',left:e.clientX+'px',top:e.clientY+'px'});
  if(!brush||e.pointerId!==brush.id)return;
  const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,p=brush.points;
  if(p.length&&Math.hypot(x-p.at(-2),y-p.at(-1))<.001)return;
  p.push(+x.toFixed(5),+y.toFixed(5));queue()
 }
 sheet.onpointerdown=e=>{
  if(brush||e.button!==0)return;sheet.setPointerCapture(e.pointerId);
  brush={id:e.pointerId,points:[],ev:[1,-1,0][mode]*ranges[1].value/50,size:+ranges[0].value,soft:+ranges[2].value};pointAt(e)
 };
 sheet.onpointermove=pointAt;sheet.onpointerleave=()=>ring.style.display='none';
 sheet.onlostpointercapture=e=>{
  if(!brush||brush.id!==e.pointerId)return;
  delete brush.id;strokes.push(brush);brush=null;cache=null;queue()
 };
 $('xpUndo').onclick=()=>{strokes.pop();cache=null;queue()};
 $('xpErase').onclick=()=>{strokes=[];cache=null;queue()};
 $('xpCancel').onclick=()=>dlg.close();
 $('xpDone').onclick=()=>{commit({xStrokes:strokes,xGeometry:E.geometry()});dlg.close()};
 dlg.onclose=()=>{brush=cache=base=null;ring.style.display='none'};
 dlg.onkeydown=e=>{e.stopPropagation();if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();$('xpUndo').click()}};
 sync()
})();
