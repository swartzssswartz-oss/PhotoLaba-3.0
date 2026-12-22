// Панели работают с тем же реестром полей, что поиск, точный ввод
// и управление пальцем. Правки меняют только вложенную часть рецепта.
window.ColorDesk = (()=>{
  'use strict';
  const C=FilmEngine.ColorLab;
  const get=id=>document.getElementById(id);
  const anchor=get('paramTemp').closest('.panel-block');
  const toneAnchor=get('paramExp').closest('.panel-block');
  const bindings=[], renders=[];
  const keys={white:'labInput',mono:'labInput',grade:'xColor',curves:'xColor',
    warp:'xColor',ref:'xColor',chem:'xColor',tone:'xColor',palette:'xColor',areas:'xAreas'};
  const labels={white:'Баланс белого',grade:'Цветовые круги',curves:'Кривые цвета',warp:'Сетка цвета',
    ref:'Цвет с референса',palette:'Палитра',chem:'Цветная печать',mono:'Монохром',
    areas:'Локальный цвет',tone:'Динамический диапазон'};
  const zoneLabels=['Тени','Полутона','Света','Мастер'];
  const curves=[
    ['hh','Тон → тон','Hue vs Hue'],['hs','Тон → насыщ.','Hue vs Sat'],
    ['hl','Тон → свет','Hue vs Lum'],['ls','Свет → насыщ.','Lum vs Sat'],
    ['ss','Насыщ. → насыщ.','Sat vs Sat'],['lh','Свет → тон','Lum vs Hue']
  ];
  const session={samples:[],reference:null};
  const clone=o=>JSON.parse(JSON.stringify(o));
  function el(tag,p,cls,text){
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!=null)node.textContent=text;
    if(p)p.append(node);
    return node;
  }
  function btn(p,label,action,cls=''){
    const b=el('button',p,'cl-btn '+cls,label);
    b.type='button';
    b.addEventListener('click',e=>{e.stopPropagation();action(b,e)});
    return b;
  }
  function select(b,on){b.setAttribute('aria-pressed',String(!!on))}
  function read(id,src=state) {
    return id==='areas'?src.xAreas:src[keys[id]]?.[id];
  }
  function put(src,id,value) {
    const key=keys[id];
    if(id==='areas'){src.xAreas=value;return}
    const cfg={...src[key]};
    if(value==null)delete cfg[id];
    else cfg[id]=value;
    src[key]=Object.keys(cfg).length?cfg:null;
  }
  function merge(id,patch,src=state){put(src,id,{...read(id,src),...patch})}
  function sync(){
    for(const b of bindings)b.sync();
    for(const render of renders)render();
  }
  function commit(before){
    if(!before)return;
    before.renderPending=false;
    pushHistoryEntry(before);
    saveToLocalStorage();
  }
  function edit(fn) {
    const before=clone(state);
    fn();
    sync();commit(before);requestRenderLive();
  }
  function newFile(){
    session.samples=[];
    sync();
  }
  const launch=id=>window.ColorWork.open(id);
  function block(id,icon,hint,words,where='filters') {
    const root=el('section',null,'panel-block cl-panel');
    root.id='cl-'+id;
    const at=where==='tone'?toneAnchor:anchor;
    if(where==='tone')at.after(root);else at.before(root);
    const header=el('div',root,'panel-header');
    el('span',header,'panel-title',labels[id]);
    const reset=btn(header,'Сброс',()=>edit(()=>{
      put(state,id,null);
      if(id==='palette')session.samples=[];
      if(id==='ref')session.reference=null;
    }),'panel-reset-btn');
    reset.setAttribute('aria-label','Сбросить · '+labels[id]);
    renders.push(()=>reset.disabled=!read(id)&&!(id==='palette'&&session.samples.length));
    const body=el('div',root,'panel-body');
    const tool={id:'cl'+id,label:labels[id],icon,group:where==='tone'?'exposure':'color',
      description:hint,keywords:words.split(' '),anchor:'#'+root.id,kind:'panel'};
    const index=DeskTools.findIndex(t=>t.id===where);
    DeskTools.splice(where==='tone'?index+1:index,0,tool);
    return body;
  }
  function slider(parent,id,key,title,min=-100,max=100,def=0,unit='',step=1,hint=''){
    const field='paramCL'+(id==='tone'&&key==='protect'?'toneProtect':key);
    const wrap=el('div',parent,'control-unit');
    const head=el('div',wrap,'control-head');
    el('span',head,'',title);
    const text=el('span',head,'control-val');
    const input=el('input',wrap);
    Object.assign(input,{type:'range',id:field,min,max,step,defaultValue:def,value:def});
    const owner=DeskTools.find(t=>t.id==='cl'+id);
    DeskControls.push({id:field,tool:owner.id,label:title,hint:hint||owner.description,
      keywords:owner.keywords,related:[],divisor:1,element:{type:'range',min,max,step,value:def}});
    let snap;
    const update=()=>{
      const v=Number(input.value);
      const label=(v>0 && min<0?'+':'')+v+unit;
      if(text.textContent!==label)text.textContent=label;
      input.setAttribute('aria-valuetext',label);
    };
    input.addEventListener('input',()=>{
      if(suppressControlWrites)return;
      if(!window.TouchPreview?.pending)snap??=clone(state);
      const patch={[key]:Number(input.value)};
      if(key==='kelvin')patch.pivot=read('white')?.pivot||sourceImg?.rawKelvin||6500;
      merge(id,patch);
      update();requestRenderLive();
    });
    input.addEventListener('change',()=>{
      commit(snap);snap=null;
      sliderGestureSnap=null;
      sync();
    });
    bindings.push({sync(){
      const real=read(id)?.[key]??(key==='kelvin'?sourceImg?.rawKelvin:undefined)??def;
      if(real!==+input.value)input.value=real;
      update();
    }});
    return wrap;
  }
  function note(p,t){return el('p',p,'cl-note',t)}
  function row(parent){return el('div',parent,'cl-row')}
  function action(parent,id,text){
    const b=btn(parent,text,()=>launch(id),'cl-open');
    el('span',b,'cl-arrow','↗').setAttribute('aria-hidden','true');
    return b;
  }
  function group(parent,items,current,set,cols=3) {
    const line=el('div',parent,'cl-tabs');
    line.style.setProperty('--cl-cols',cols);
    items.forEach((label,i)=>btn(line,label,button=>{
      set(i);
      update();
    }));
    function update(){Array.from(line.children).forEach((b,i)=>select(b,i===current()))}
    update();
    return update;
  }
  function point(canvas,e) {
    const r=canvas.getBoundingClientRect();
    return [C.clamp((e.clientX-r.left)/r.width),C.clamp((e.clientY-r.top)/r.height)];
  }
  function drag(node,begin,move,end){
    let active=null;
    node.addEventListener('pointerdown',e=>{
      if(active!==null||e.button!==0)return;
      if(begin(point(node,e),e)===false)return;
      active=e.pointerId;
      node.setPointerCapture(active);
      e.preventDefault();
    });
    node.addEventListener('pointermove',e=>{if(active===e.pointerId)move(point(node,e),e)});
    function done(e){
      if(e.pointerId!==active)return;
      active=null;
      end(e.type!=='pointerup',point(node,e),e);
    }
    for(const k of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(k,done);
  }
  function openWhite() {
    if(!sourceImg){showToast('Сначала открой фотографию');return}
    const src=previewCanvas, c=el('canvas');
    const k=Math.min(1,240/Math.max(src.width,src.height));
    c.width=Math.max(1,Math.round(src.width*k));c.height=Math.max(1,Math.round(src.height*k));
    const ctx=c.getContext('2d');
    ctx.drawImage(src,0,0,c.width,c.height);
    const gain=C.autoWhite(ctx.getImageData(0,0,c.width,c.height).data);
    if(!gain){showToast('Выбери серый участок вручную');return}
    edit(()=>merge('white',{gain,kelvin:6500,pivot:6500,tint:0,source:'Авто'}));
  }
  const white=block('white','drop','Коррекция исходного света до эмуляции. Зелёный оттенок компенсируется пурпурным.','wb температура tint vibrance пипетка');
  const pair=row(white);
  btn(pair,'Авто',openWhite);
  btn(pair,'Серая точка',()=>launch('white'));
  const whiteInfo=note(white,'');
  renders.push(()=>whiteInfo.textContent=(read('white')?.source||'Исходный баланс')+
    (sourceImg?.raw16?' · RAW':'')+' · '+(read('white')?.pivot||sourceImg?.rawKelvin||6500)+' K без сдвига');
  slider(white,'white','kelvin','Температура',2000,15000,6500,' K',50,'Относительная шкала. Меньше — холоднее, больше — теплее. На RAW применяется после баланса декодера.');
  slider(white,'white','tint','Зелёный / пурпурный');
  slider(white,'white','vibrance','Красочность',-100,100,0,'%',1,'Меняет в первую очередь приглушённые оттенки.');
  slider(white,'white','warmLow','Теплота теней');
  slider(white,'white','warmHigh','Теплота светов');
  slider(white,'white','protect','Защита белого',0,100,0,'%');

  const grade=block('grade','color','Перемести маркер к оттенку. Расстояние от центра определяет силу. Стрелки перемещают маркер, Home возвращает его в центр.','grading wheels баланс тени света');
  const wheelGrid=el('div',grade,'cl-wheels');
  function addWheel(parent,name,label,id='grade'){
    const box=el('div',parent,'cl-wheel-box');
    const caption=btn(box,label,()=>edit(()=>merge(id,{[name]:{}})),'cl-wheel-label');
    caption.title='Сбросить · '+label;
    const wheel=el('canvas',box,'cl-wheel');
    wheel.width=wheel.height=240;
    wheel.tabIndex=0;
    wheel.setAttribute('aria-label',label+' · стрелки меняют оттенок, Home сбрасывает его');
    const marker=el('span',box,'cl-coords');
    const light=el('input',box);
    Object.assign(light,{type:'range',min:-100,max:100,step:1,value:0,defaultValue:0});
    light.setAttribute('aria-label','Яркость · '+label);
    let original=null;
    const ctx=wheel.getContext('2d');
    const disc=el('canvas');disc.width=disc.height=240;
    const c=disc.getContext('2d');
    const img=c.createImageData(240,240);
    for(let j=0,i=0;j<240;j++)for(let k=0;k<240;k++,i+=4){
      const u=(k-120)/111,v=(j-120)/111;
      const r=Math.hypot(u,v);
      if(r>1)continue;
      const color=C.spectrum(Math.atan2(v,u)/(2*Math.PI));
      for(let a=0;a<3;a++)img.data[i+a]=76*(1-r)+r*(23+201*color[a]);
      img.data[i+3]=255;
    }
    c.putImageData(img,0,0);
    c.strokeStyle='#ffffff34';c.lineWidth=1.6;
    c.beginPath();c.moveTo(9,120);c.lineTo(231,120);c.moveTo(120,9);c.lineTo(120,231);c.stroke();
    for(const r of [38,75,111]){c.beginPath();c.arc(120,120,r,0,Math.PI*2);c.stroke()}
    function draw(){
      const {x=0,y=0,l=0}=read(id)?.[name]||{};
      ctx.clearRect(0,0,240,240);ctx.drawImage(disc,0,0);
      ctx.beginPath();ctx.arc(120+x*111,120+y*111,9,0,Math.PI*2);
      ctx.strokeStyle='#05070b';ctx.lineWidth=8;ctx.stroke();
      ctx.strokeStyle='#f4f6fe';ctx.lineWidth=4;ctx.stroke();
      const value=Math.round(Math.hypot(x,y)*100)+'%  /  '+(l>0?'+':'')+l;
      marker.textContent=value;
      if(+light.value!==l)light.value=l;
    }
    const set=patch=>{
      original??=clone(state);
      merge(id,{[name]:{...read(id)?.[name],...patch}});
      draw();requestRenderLive();
    };
    function move([u,v]) {
      let x=(u-.5)*240/111,y=(v-.5)*240/111;
      const length=Math.max(1,Math.hypot(x,y));
      set({x:x/length,y:y/length});
    }
    function stop(abort) {
      if(abort&&original){put(state,id,read(id,original));requestRenderLive()}
      else commit(original);
      original=null;sync();
    }
    drag(wheel,move,move,stop);
    wheel.addEventListener('keydown',e=>{
      const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!dir && e.key!=='Home')return;
      e.preventDefault();e.stopPropagation();
      const {x=0,y=0}=read(id)?.[name]||{};
      if(!dir)set({x:0,y:0});
      else move([.5+(x+dir[0]*.02)*111/240,.5+(y+dir[1]*.02)*111/240]);
      stop(false);
    });
    light.addEventListener('input',()=>set({l:+light.value}));
    light.addEventListener('change',()=>stop(false));
    renders.push(draw);
  }
  C.wheelNames.forEach((key,i)=>addWheel(wheelGrid,key,zoneLabels[i]));
  note(grade,'Тяни точку к цвету. Ползунок меняет яркость. Нажми название для сброса круга.');
  slider(grade,'grade','balance','Баланс зон');
  slider(grade,'grade','feather','Мягкость переходов',0,100,55,'%');

  const graphs=block('curves','curve','Связи между оттенком, светлотой и насыщенностью. Пипетка ставит узел на кривой.','hue sat lum насыщенность яркость');
  const plot=el('canvas',graphs,'cl-plot');
  plot.width=520;plot.height=148;
  plot.onclick=()=>launch('curves');
  renders.push(()=>{
    const ctx=plot.getContext('2d');
    ctx.fillStyle='#0d0e10';ctx.fillRect(0,0,520,148);
    for(let i=0;i<520;i++){
      ctx.fillStyle='hsl('+i*360/520+' 62% 50%)';
      ctx.fillRect(i,139,1,9);
    }
    ctx.strokeStyle='#292b31';ctx.lineWidth=1.6;
    ctx.beginPath();
    for(let x=65;x<520;x+=65){ctx.moveTo(x,0);ctx.lineTo(x,139)}
    for(let y=34;y<139;y+=34){ctx.moveTo(0,y);ctx.lineTo(520,y)}
    ctx.stroke();
    const current=read('curves')||{};
    const active=curves.filter(([id])=>current[id]?.length);
    (active.length?active:[curves[0]]).forEach(([id],i)=>{
      ctx.strokeStyle=['#81b0ff','#d9976a','#69c5c4','#eec660','#b790f2','#eda4af'][i];
      ctx.lineWidth=3;ctx.beginPath();
      for(let x=0;x<=520;x+=2)ctx.lineTo(x,68-64*C.curveValue(current[id],x/520,id[0]==='h'));
      ctx.stroke();
    });
  });
  action(graphs,'curves','Редактировать кривые');
  const warp=block('warp','grid','Сетка меняет оттенок и насыщенность. Закрепи цвета, которые нужно сохранить.','warper сетка цвет деформация');
  action(warp,'warp','Открыть сетку');
  const warpCount=note(warp,'');
  renders.push(()=>{
    const pins=read('warp')?.pins||[];
    warpCount.textContent=pins.length?'Узлов · '+pins.length+'   /   Закреплено · '+pins.filter(p=>p.lock).length:
      'Перетащи цвет или выбери его пипеткой на фото.';
  });
  slider(warp,'warp','radius','Радиус влияния',8,145,36,'%');
  const ref=block('ref','drop','Подбор оттенков по статистике светов, полутонов и теней второго снимка. Файл остаётся на устройстве.','перенос референс match палитра');
  const refImage=el('canvas',ref,'cl-ref');
  refImage.width=360;refImage.height=112;
  action(ref,'ref','Подобрать по фото');
  const refSliders=el('div',ref,'cl-lines');
  const refHelp=note(ref,'');
  renders.push(()=>{
    const current=read('ref');
    refSliders.hidden=!current?.source;
    refImage.hidden=!session.reference||!current?.source||current.token!==session.reference.token;
    if(!refImage.hidden){
      const img=session.reference.image, k=Math.max(360/img.width,112/img.height);
      refImage.getContext('2d').drawImage(img,(360-img.width*k)/2,(112-img.height*k)/2,img.width*k,img.height*k);
    }
    refHelp.textContent=current?.source?'В рецепте сохранены только измерения цвета.':'Сравни палитры и настрой силу переноса.';
  });
  for(const [key,label,def] of [['amount','Сила переноса',65],['hue','Оттенки',80],['contrast','Контраст',60],
    ['saturation','Насыщенность',70],['preserve','Сохранить светотень',65],['skin','Защита оттенков кожи',75],
    ['shadows','Влияние в тенях',100],['lights','Влияние в светах',100]])
    slider(refSliders,'ref',key,label,0,100,def,'%');
  const palette=block('palette','drop','Доминирующие цвета и их доли на снимке. Контрольные точки показывают изменение цвета.','палитра lab rgb hex замена анализ');
  action(palette,'palette','Измерить и заменить');
  const swatches=el('div',palette,'cl-swatches');
  renders.push(()=>{
    const items=read('palette')||[];
    swatches.hidden=!items.length;
    swatches.replaceChildren();
    for(const item of items){
      const sw=el('i',swatches);
      sw.style.background='linear-gradient(130deg,rgb('+item.from.join(',')+') 50%,rgb('+item.to.join(',')+') 50%)';
    }
  });
  const areas=block('areas','drop','Маски с независимой экспозицией, цветом и детализацией. Привязаны к открытому снимку.','локальный маска градиент кисть');
  action(areas,'areas','Кисть и маски');
  const status=note(areas,'');
  renders.push(()=>{
    const count=state.xAreas?.layers?.length;
    status.textContent=count?(C.hasAreas(state)?'Областей · '+count:'Маски приостановлены после изменения кадра.'):
      'Кисть, градиенты, выделение по цвету и яркости.';
  });
  const chem=block('chem','rgb','Цифровая имитация цветной печати и плотности красителей.','cmy dye transfer bleach bypass фильтрация печать');
  el('h4',chem,'cl-sub','Фильтрация CMY');
  for(const [key,label] of [['cyan','Голубой'],['magenta','Пурпурный'],['yellow','Жёлтый']])slider(chem,'chem',key,label);
  el('h4',chem,'cl-sub','Красители · Dye Transfer');
  ['Голубой краситель','Пурпурный краситель','Жёлтый краситель'].forEach((l,i)=>slider(chem,'chem','dye'+i,l));
  el('h4',chem,'cl-sub','Отпечаток');
  slider(chem,'chem','bleach','Пропуск отбеливания',0,100,0,'%');
  slider(chem,'chem','density','Плотность цвета');
  slider(chem,'chem','highDesat','Обесцвечивание светов',0,100,0,'%');
  slider(chem,'chem','shadowChroma','Цветность теней');
  slider(chem,'chem','paper','Теплота бумаги');
  const mono=block('mono','sun','Микшер использует исходный цвет до плёнки. Контраст и раздельное тонирование применяются к отпечатку.','чб микшер монохром бумага зоны адамс');
  const enabled=btn(mono,'Монохром',()=>edit(()=>merge('mono',{enabled:!read('mono')?.enabled})));
  const monoRange=el('div',mono,'cl-lines');
  renders.push(()=>{
    const on=!!read('mono')?.enabled;
    select(enabled,on);enabled.textContent=on?'Монохром включён':'Включить монохром';
    monoRange.hidden=!on;
  });
  el('h4',monoRange,'cl-sub','Оптический фильтр');
  renders.push(group(monoRange,['Нет','Красный','Оранж.','Жёлтый','Зелёный','Синий'],()=>read('mono')?.filter||0,
    i=>edit(()=>merge('mono',{filter:i}))));
  slider(monoRange,'mono','strength','Плотность фильтра',0,100,45,'%');
  el('h4',monoRange,'cl-sub','Чувствительность');
  ['Красный','Оранжевый','Жёлтый','Зелёный','Голубой','Синий','Фиолетовый','Пурпурный'].forEach((name,i)=>slider(monoRange,'mono','channel'+i,name));
  slider(monoRange,'mono','separation','Разделение оттенков');
  slider(monoRange,'mono','grade','Контраст бумаги',0,5,2,'',.5);
  el('h4',monoRange,'cl-sub','Тонирование отпечатка');
  slider(monoRange,'mono','shadowHue','Тон теней',0,360,216,'°');
  slider(monoRange,'mono','shadow','Тонирование теней',0,100,0,'%');
  slider(monoRange,'mono','lightHue','Тон светов',0,360,42,'°');
  slider(monoRange,'mono','light','Тонирование светов',0,100,0,'%');
  action(mono,'zones','Зонная шкала');
  const tone=block('tone','sun','Мягкий переход к белому, сжатие тонов, локальный контраст и контроль отсечения каналов.','диапазон roll off клиппинг света тени','tone');
  action(tone,'zones','Зоны и клиппинг RGB');
  slider(tone,'tone','roll','Спад в светах',0,100,0,'%');
  slider(tone,'tone','depth','Глубина чёрного');
  slider(tone,'tone','shadows','Сжатие теней',0,100,0,'%');
  slider(tone,'tone','highlights','Сжатие светов',0,100,0,'%');
  slider(tone,'tone','local','Локальный контраст');
  slider(tone,'tone','protect','Защита насыщенности',0,100,0,'%');
  const rawInfo=btn(tone,'Восстановление светов RAW',()=>PhotoDesk.gotoField('rawHighlight'),'cl-open');
  renders.push(()=>rawInfo.hidden=!sourceImg?.raw16);
  sync();
  return {sync,newFile,el,btn,row,note,read,put,merge,commit,clone,edit,group,point,drag,select,labels,curves,session};
})();
