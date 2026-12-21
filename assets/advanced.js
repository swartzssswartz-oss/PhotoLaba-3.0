// Same slider/state contract as the editor's built-in panels.
(()=>{
 'use strict';
 const panels=[
  {id:'lens',section:'style',title:'Оптика и детализация',groups:[
   ['Детали','Микроконтраст меняет объём крупных деталей. Текстура подчёркивает мелкую фактуру.',[
    ['lensClarity','Микроконтраст',-100,100],['lensTexture','Текстура',-100,100],
    ['lensDehaze','Удаление дымки',0,100]]],
   ['Резкость','Маскирование защищает гладкие участки. Радиус и маска действуют при ненулевой резкости.',[
    ['lensSharp','Резкость',0,150],['lensRadius','Радиус',.3,5,1.5,.1,' px'],['lensMask','Маскирование',0,100],
    ['lensNoise','Подавление шума · яркость',0,100],['lensColorNoise','Подавление шума · цвет',0,100]]],
   ['Геометрия','Края кадра подрезаются автоматически, чтобы после коррекции не осталось пустых углов.',[
    ['lensDistortion','Дисторсия',-100,100],['lensVertical','Вертикали',-100,100],['lensHorizontal','Горизонтали',-100,100]]],
   ['Свет','Мягкий фокус смягчает весь кадр. Диффузия рассеивает свет вокруг ярких участков.',[
    ['lensSoft','Мягкий фокус',0,100],['lensDiffusion','Диффузия',0,100],['lensSpread','Радиус рассеяния',4,80,24,1,' px']]]
  ]},
  {id:'emulsion',section:'response',title:'Эмуляция плёнки',groups:[
   ['Кривая','D-min задаёт плотность светлой основы, D-max — самых тёмных участков отпечатка.',[
    ['emMin','D-min · плотность основы',0,.55,.08,.01,''],['emMax','D-max · плотность теней',1,3.6,2.4,.01,''],
    ['emToe','Toe · переход в тенях',-100,100],['emShoulder','Shoulder · переход в светах',-100,100]]],
   ['Спектр','Чувствительность к цвету до проявки. На чёрно-белой плёнке меняет яркость цветных объектов.',[
    ['emSensR','Красный',-100,100],['emSensG','Зелёный',-100,100],['emSensB','Синий',-100,100]]],
   ['Слои','Влияние слоёв заметнее на цветной плёнке. Кроссовер разводит оттенки теней и светов.',[
    ['emDensityR','Плотность R',-100,100],['emDensityG','Плотность G',-100,100],['emDensityB','Плотность B',-100,100],
    ['emLayers','Влияние слоёв',-100,100],['emCross','Цветовой кроссовер',-100,100]]],
   ['Химия','Эффект Каллье усиливает плотность тёмных участков. Температурное отклонение считается от режима проявителя.',[
    ['emCallier','Эффект Каллье',0,100],['emSpent','Истощение проявителя',0,100],
    ['emDrift','Отклонение температуры',-10,10,0,.5,' °C']]]
  ]}
 ];
 const fields=[],resets={};
 const make=(tag,cls,text)=>{
  const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e
 };
 for(const spec of panels){
  const block=make('div','panel-block advBlock'),header=make('div','panel-header'),body=make('div','panel-body');
  block.id='adv-'+spec.id;
  header.append(make('span','panel-title',spec.title));
  block.append(header,body);
  const group=document.querySelector('[data-m-group="'+spec.section+'"]');
  const anchor=spec.section==='response'?document.getElementById('rawPanel').nextElementSibling:group.firstElementChild;
  group.insertBefore(block,anchor);
  const nav=make('div','advNav');nav.setAttribute('role','group');nav.setAttribute('aria-label',spec.title);
  body.append(nav);
  if(spec.id==='emulsion'){
   const graph=make('canvas','advGraph');graph.width=640;graph.height=168;graph.title='Тоновый отклик плёнки до внешнего LUT. Пунктир — исходная шкала.';graph.setAttribute('aria-label',graph.title);
   body.append(graph)
  }
  const defaults={};
  for(const [index,[name,hint,rows]] of spec.groups.entries()){
   const button=make('button','',name),part=make('div','advGroup');
   button.type='button';part.id=block.id+'-'+index;
   button.setAttribute('aria-controls',part.id);button.setAttribute('aria-pressed',String(index===0));
   button.onclick=()=>{
    for(const b of nav.children){
     b.setAttribute('aria-pressed',String(b===button));
     document.getElementById(b.getAttribute('aria-controls')).hidden=b!==button
    }
   };
   part.hidden=index!==0;nav.append(button);body.append(part);
   for(const [key,label,min,max,value=0,step=1,unit='%'] of rows){
    const suffix=key[0].toUpperCase()+key.slice(1);
    const box=make('div','control-unit'),head=make('div','control-head'),input=make('input','');
    const format=v=>(min<0&&v>0?'+':'')+v.toFixed(step===.01?2:step<1?1:0)+unit;
    const number=make('span','control-val',format(value));number.id='val'+suffix;
    head.append(make('span','',label),number);
    Object.assign(input,{type:'range',id:'param'+suffix,min,max,step,value});
    input.setAttribute('aria-label',label);
    defaults[key]=defaultState[key]=state[key]=value;
    fields.push({key,id:input.id,format});
    box.append(head,input);part.append(box)
   }
   part.append(make('div','module-note',hint))
  }
  resets[spec.title]=()=>Object.assign(state,defaults)
 }
 let graphKey;
 function update(){
  const graph=document.querySelector('.advGraph');
  if(!graph?.offsetWidth||graph.closest('.collapsed'))return;
  const sig=JSON.stringify(state,(k,v)=>k==='studio'||k==='xStrokes'||k.startsWith('lens')?undefined:v);
  if(sig===graphKey)return;
  graphKey=sig;
  const c=graph.getContext('2d'),w=graph.width,h=graph.height;
  const sample=new Float32Array(256*4);
  for(let j=0;j<256;j++)sample.fill(j,j*4,j*4+3);
  FilmEngine.Core.prepareColor(state,filmDatabase,FILM_COLOR_SCIENCE).run(sample,256,256,1,null);
  c.fillStyle='#101113';c.fillRect(0,0,w,h);
  c.strokeStyle='#333538';c.lineWidth=2;c.beginPath();
  for(let i=1;i<4;i++){
   c.moveTo(w*i/4,0);c.lineTo(w*i/4,h);c.moveTo(0,h*i/4);c.lineTo(w,h*i/4)
  }
  c.stroke();c.strokeStyle='#72767f';c.setLineDash([6,6]);c.beginPath();c.moveTo(0,h);c.lineTo(w,0);c.stroke();c.setLineDash([]);
  for(const [k,color] of ['#f48579','#79c9a6','#518eff','#f1f0ec'].entries()){
   c.strokeStyle=color;c.lineWidth=k===3?3:2;c.beginPath();
   for(let x=0;x<256;x++){
    const j=4*x,y=k===3?.2126*sample[j]+.7152*sample[j+1]+.0722*sample[j+2]:sample[j+k];
    c.lineTo(x*(w-4)/255+2,h-4-y*(h-8)/255)
   }
   c.stroke()
  }
 }
 const graph=document.querySelector('.advGraph');
 graph.closest('.advBlock').querySelector('.panel-header').addEventListener('click',()=>requestAnimationFrame(update));
 new ResizeObserver(()=>{if(window.FilmEngine?.Core)update()}).observe(graph);
 window.Advanced={fields,resets,update};
})();
