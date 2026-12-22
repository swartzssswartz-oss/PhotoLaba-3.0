// Полноэкранный просмотр хранит черновик отдельно от рецепта.
// Пиксели референса не попадают в историю, хранилище или пресет.
window.ColorWork=(()=>{
  'use strict';
  const C=FilmEngine.ColorLab;
  const {el,btn,row,note,read,put,merge,edit,clone,group,drag,select,labels,curves,session}=ColorDesk;
  const dlg=el('dialog',document.body);
  dlg.id='cl-work';
  dlg.setAttribute('aria-labelledby','cl-work-title');
  const top=el('div',dlg,'cl-top');
  const title=el('h2',top);
  title.id='cl-work-title';
  const compare=btn(top,'До',()=>{before=!before;select(compare,before);refresh()});
  const expand=btn(top,'Развернуть',()=>{dlg.classList.toggle('cl-wide');select(expand,dlg.classList.contains('cl-wide'))});
  const close=btn(top,'×',()=>dlg.close(),'cl-close');
  close.setAttribute('aria-label','Закрыть без применения');
  const view=el('div',dlg,'cl-view');
  const screen=el('canvas',view,'cl-photo');
  const ctx=screen.getContext('2d',{willReadFrequently:true});
  const panel=el('div',dlg,'cl-sidebar');
  const bottom=el('div',dlg,'cl-bottom');
  const message=el('span',bottom,'cl-message');
  btn(bottom,'Отмена',()=>dlg.close());
  const done=btn(bottom,'Применить',apply,'cl-primary');
  const file=el('input',dlg);
  file.type='file';file.accept='image/*';file.hidden=true;
  let id,work,base,original,canvasSource,drawUI,overlay,start,move,finish,request=0,token=0;
  let before=false,points,reference;
  function surface(w,h){
    const v=el('canvas');v.width=w;v.height=h;return v;
  }
  function scaled(img,limit){
    const k=Math.min(1,limit/Math.max(img.width,img.height));
    const cv=surface(Math.max(1,Math.round(k*img.width)),Math.max(1,Math.round(k*img.height)));
    cv.getContext('2d',{willReadFrequently:true}).drawImage(img,0,0,cv.width,cv.height);
    return cv;
  }
  function pixels(cv){
    return cv.getContext('2d').getImageData(0,0,cv.width,cv.height);
  }
  function color(data,[u,v],radius=2){
    const {width:w,height:h}=screen;
    const x=Math.round(u*(w-1)),y=Math.round(v*(h-1));
    let n=0,r=0,g=0,b=0;
    for(let j=Math.max(0,y-radius);j<=Math.min(h-1,y+radius);j++)
      for(let k=Math.max(0,x-radius);k<=Math.min(w-1,x+radius);k++){
        const i=4*(j*w+k);
        if(data[i+3]){r+=data[i];g+=data[i+1];b+=data[i+2];n++}
      }
    return n?[r/n,g/n,b/n].map(Math.round):[0,0,0];
  }
  const hex=rgb=>'#'+rgb.map(v=>Math.round(C.clamp(v,0,255)).toString(16).padStart(2,'0')).join('').toUpperCase();
  const asRGB=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
  const rgb=[0,1,2];
  function describe(p,r,label=''){
    const box=el('div',p,'cl-value');
    el('i',box).style.background=hex(r);
    const value=el('div',box);
    el('b',value,'',label+' '+hex(r));
    el('div',value,'','RGB '+r.join('  '));
    el('div',value,'','Lab '+C.lab(r).map(v=>v.toFixed(1)).join('  '));
  }
  function update(){
    if(!dlg.open)return;
    if(!request)request=requestAnimationFrame(refresh);
  }
  function hint(msg){message.textContent=msg}
  function refresh(){
    if(request)cancelAnimationFrame(request);
    request=0;
    if(!dlg.open||!base)return;
    const {width:w,height:h}=screen;
    const data=new Uint8ClampedArray(base);
    let alpha;
    if(id==='white'){
      if(!before)C.before(data,work,true);
    }else if(!before)alpha=C.apply(data,w,h,work,true,id==='areas'?activeLayer:-1);
    else data.set(original);
    if(!before&&overlay)overlay(data,alpha);
    ctx.putImageData(new ImageData(data,w,h),0,0);
    if(!before&&drawUI)drawUI(ctx,w,h);
  }
  drag(screen,(p,e)=>{
    if(!start||before)return false;
    return start(p,e);
  },p=>move?.(p),(abort,p)=>finish?.(abort,p));
  let currentBase;
  function open(tool){
    if(!sourceImg){showToast('Сначала открой фотографию');return}
    if(dlg.open)return;
    id=tool;token++;
    work=clone(screenSettings());
    points=clone(session.samples);
    reference=session.reference;
    before=false;
    start=move=finish=drawUI=overlay=null;
    select(compare,false);
    select(expand,false);
    dlg.classList.remove('cl-wide');
    dlg.dataset.task=id;
    done.disabled=false;
    done.textContent='Применить';
    title.textContent=labels[id]||'Зоны и клиппинг';
    panel.replaceChildren();
    panel.scrollTop=0;
    hint('');
    canvasSource=scaled(previewCanvas,Math.min(940,Math.max(560,innerWidth*.66)));
    const w=canvasSource.width,h=canvasSource.height;
    screen.width=w;screen.height=h;
    currentBase=surface(w,h);
    const c=currentBase.getContext('2d',{willReadFrequently:true});
    if(id==='white'){
      c.drawImage(canvasSource,0,0);
      if(work.labInput?.mono)put(work,'mono',null);
    }else{
      renderDeveloped(canvasSource,currentBase,c,work);
      Printing.render(c,w,h,work.xGrade);
    }
    original=pixels(currentBase).data;
    base=original;
    if(id!=='white') {
      const prev=new Uint8ClampedArray(base);
      C.apply(prev,w,h,work,true);
      original=prev;
    }
    const tasks={white:pickWhite,curves:editCurves,warp:editWarp,areas:editAreas,
      ref:transfer,palette:editPalette,zones:zones};
    expand.hidden=!['curves','warp','areas'].includes(id);
    dlg.showModal();
    tasks[id]();
    refresh();
    fit();
  }
  function apply(){
    if(!work)return;
    const key=id==='zones'?'tone':id;
    const result=read(key,work);
    if(id==='palette')session.samples=points;
    if(id==='ref')session.reference=reference;
    if(JSON.stringify(read(key))!==JSON.stringify(result)){
      edit(()=>put(state,key,result));
    }else ColorDesk.sync();
    dlg.close();
  }
  function fit(){
    if(!dlg.open||!screen.width)return;
    const k=Math.max(0,Math.min((view.clientWidth-12)/screen.width,(view.clientHeight-12)/screen.height));
    screen.style.width=Math.floor(screen.width*k)+'px';
    screen.style.height=Math.floor(screen.height*k)+'px';
  }
  new ResizeObserver(fit).observe(view);
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  dlg.addEventListener('close',()=>{
    token++;
    cancelAnimationFrame(request);request=0;
    work=base=original=currentBase=canvasSource=drawUI=overlay=start=move=finish=reference=points=null;
    screen.width=screen.height=1;
    panel.replaceChildren();
    file.value='';
  });

  function range(p,name,obj,key,min,max,def,unit='',step=1,after=update){
    const box=el('label',p,'cl-range');
    const line=el('span',box);
    el('span',line,'',name);
    const val=el('b',line);
    const input=el('input',box);
    Object.assign(input,{type:'range',min,max,step,value:obj[key]??def});
    const show=()=>{val.textContent=(min<0&&+input.value>0?'+':'')+input.value+unit};
    input.addEventListener('input',()=>{obj[key]=+input.value;show();after()});
    input.addEventListener('dblclick',()=>{input.value=def;obj[key]=def;show();after()});
    show();return input;
  }
  function init(key,def={}){
    let cfg=read(key,work);
    if(!cfg){cfg=def;put(work,key,cfg)}
    return cfg;
  }
  function paintTarget(c,x,y,number){
    c.save();
    const d=Math.max(screen.width,screen.height)/550;
    c.translate(x,y);c.scale(d,d);c.lineWidth=3;
    c.strokeStyle='#fff';c.fillStyle='#0a111f';
    c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle='white';c.textAlign='center';c.font='bold 12px Arial';c.fillText(number,0,4);
    c.restore();
  }
  function pickWhite(){
    note(panel,'Нажми на серый или белый участок без бликов. Здесь показан исходник до применения плёнки.');
    const info=el('div',panel,'cl-group');
    let marker=null;
    done.disabled=true;
    start=p=>{
      const sample=color(base,p,3);
      info.replaceChildren();describe(info,sample,'Проба');
      if(Math.min(...sample)<12||Math.max(...sample)>250){
        hint('Нужен участок без провала или пересвета');return false;
      }
      marker=p;done.disabled=false;
      merge('white',{gain:C.neutral(sample),source:'По точке',tint:0,kelvin:6500},work);
      hint('Баланс по нейтрали');update();
    };
    drawUI=(c,w,h)=>{if(marker)paintTarget(c,marker[0]*w,marker[1]*h,'+')};
    hint('Выбери нейтральный участок');
  }

  function editCurves(){
    const map=init('curves');
    let idx=0,chosen=-1,saved,aim=null;
    const current=()=>curves[idx][0], cyclic=()=>current()[0]==='h';
    const get=()=>map[current()]||[];
    group(panel,curves.map(c=>c[1]),()=>idx,i=>{idx=i;chosen=-1;aim=null;draw()},3);
    const heading=el('div',panel,'cl-caption');
    const graph=el('canvas',panel,'cl-graph');
    graph.width=660;graph.height=390;
    graph.setAttribute('aria-label','Кривая коррекции');
    const c=graph.getContext('2d');
    const tools=row(panel);
    const del=btn(tools,'− Узел',()=>{
      if(chosen>=0)get().splice(chosen,1);
      chosen=-1;draw();update();
    });
    btn(tools,'Сброс кривой',()=>{delete map[current()];chosen=-1;draw();update()});
    note(panel,'Коснись снимка, чтобы поставить точку на кривой. Тяни вверх или вниз. По горизонтали меняется выбранный диапазон.');
    const xAt=t=>20+620*t,yAt=t=>178-t*155;
    function draw(){
      const list=get(), p=list[chosen], name=current();
      const scale=name[1]==='h'?90:name[1]==='s'?100:36;
      heading.textContent=curves[idx][2]+(p?'    '+Math.round(p[0]*(cyclic()?360:100))+(cyclic()?'°':'%')+'  /  '+Math.round(p[1]*scale)+(name[1]==='h'?'°':'%'):'');
      del.disabled=!p;
      c.fillStyle='#0c0e12';c.fillRect(0,0,660,390);
      for(let x=0;x<=620;x++){
        c.fillStyle=cyclic()?'hsl('+x*360/620+' 76% 54%)':name[0]==='l'?'hsl(0 0% '+x*100/620+'%)':'hsl(218 '+x*100/620+'% 54%)';
        c.fillRect(x+20,356,1,23);
      }
      c.lineWidth=1.7;c.strokeStyle='#333740';c.beginPath();
      for(let j=0;j<=8;j++){
        const x=xAt(j/8);c.moveTo(x,23);c.lineTo(x,333);
        const y=yAt(j/4-1);c.moveTo(20,y);c.lineTo(640,y);
      }
      c.stroke();c.fillStyle='#666d77';c.fillRect(20,177,620,2);
      c.strokeStyle='#84b2ff';c.lineWidth=4;c.beginPath();
      for(let i=0;i<=620;i+=2)c.lineTo(i+20,yAt(C.curveValue(list,i/620,cyclic())));
      c.stroke();
      list.forEach((p,i)=>{
        c.fillStyle=chosen===i?'#1963e3':'#151923';c.strokeStyle='white';c.lineWidth=3;
        c.fillRect(xAt(p[0])-10,yAt(p[1])-10,20,20);c.strokeRect(xAt(p[0])-10,yAt(p[1])-10,20,20);
      });
    }
    function place(x,y,pick){
      let points=get();
      if(!points.length){
        points=cyclic()?[[C.turn(x+.2),0],[C.turn(x-.2),0]]:[[0,0],[1,0]];
        map[current()]=points;points.sort((a,b)=>a[0]-b[0]);
      }
      let dist=.035;
      chosen=-1;
      points.forEach((p,i)=>{const d=Math.abs(p[0]-x);if(d<dist){dist=d;chosen=i}});
      if(chosen<0){
        const point=[x,pick?C.curveValue(points,x,cyclic()):y];
        points.push(point);points.sort((a,b)=>a[0]-b[0]);chosen=points.indexOf(point);
      }
      draw();update();
    }
    const coords=([u,v])=>[C.clamp((u*660-20)/620,0,cyclic() ? .999 : 1),C.clamp((178-v*390)/155,-1,1)];
    drag(graph,p=>{saved=clone(get());place(...coords(p),false)},p=>{
      const list=get(),[x,y]=coords(p);
      if(chosen<0)return;
      list[chosen]=[C.clamp(x,(list[chosen-1]?.[0]??-.006)+.006,(list[chosen+1]?.[0]??1.005)-.006),y];
      draw();update();
    },abort=>{if(abort){map[current()]=saved;chosen=-1;draw();update()}});
    start=p=>{
      aim=p;
      const sample=color(base,p).map(v=>v/255);
      const [h,s]=C.polar(...sample);
      const k=current()[0];
      place(k==='h'?h:k==='s'?s:C.luma(...sample),0,true);
    };
    drawUI=(c,w,h)=>{if(aim)paintTarget(c,w*aim[0],h*aim[1],'+')};
    hint('Пипетка на снимке');draw();
  }

  function editWarp(){
    const cfg=init('warp');
    const pins=cfg.pins??=[];
    let active=-1,initial=null,grab=null;
    const graph=el('canvas',panel,'cl-graph cl-mesh');
    graph.width=graph.height=580;
    graph.setAttribute('aria-label','Сетка оттенков и насыщенности');
    const c=graph.getContext('2d'), bg=surface(580,580), b=bg.getContext('2d');
    const img=b.createImageData(580,580);
    for(let i=0;i<580*580;i++){
      const x=(i%580-290)/264,y=((i/580|0)-290)/264;
      const r=Math.hypot(x,y);
      if(r>1)continue;
      const hue=C.spectrum(Math.atan2(y,x)/(Math.PI*2));
      for(let j=0;j<3;j++)img.data[4*i+j]=72*(1-r)+r*(28+hue[j]*155);
      img.data[4*i+3]=255;
    }
    b.putImageData(img,0,0);
    const controls=row(panel);
    const lock=btn(controls,'Закрепить',()=>{
      const p=pins[active];p.lock=!p.lock;
      if(p.lock)p.u=p.v=0;
      draw();update();
    });
    const del=btn(controls,'Удалить',()=>{pins.splice(active,1);active=-1;draw();update()});
    btn(controls,'Сброс',()=>{pins.length=0;active=-1;draw();update()});
    range(panel,'Радиус влияния',cfg,'radius',8,145,36,'%',1,()=>{draw();update()});
    note(panel,'Выбери цвет на снимке или в сетке. Тяни точку по кругу для смены оттенка, к центру для снижения насыщенности. Закрепление защищает исходный цвет.');
    const pos=x=>290+264*x;
    const xy=([u,v])=>[(u*580-290)/264,(v*580-290)/264];
    function draw(){
      c.clearRect(0,0,580,580);c.drawImage(bg,0,0);
      c.strokeStyle='#fafcff65';c.lineWidth=1.6;c.beginPath();
      const line=(r,h,start)=>{
        const p=C.warpXY(r*Math.cos(h),r*Math.sin(h),cfg);
        c[start?'moveTo':'lineTo'](pos(p[0]),pos(p[1]));
      };
      for(let n=0;n<24;n++)for(let j=0;j<=36;j++)line(j/36,n*Math.PI/12,!j);
      for(let n=1;n<=6;n++)for(let j=0;j<=144;j++)line(n/6,j*Math.PI/72,!j);
      c.stroke();
      pins.forEach((p,i)=>{
        const x=pos(p.x+p.u),y=pos(p.y+p.v);
        c.strokeStyle='#fff';c.lineWidth=3;
        c.beginPath();c.moveTo(pos(p.x),pos(p.y));c.lineTo(x,y);c.stroke();
        c.fillStyle=p.lock?'#f7f7ef':i===active?'#165bd5':'#0b1019';
        c.fillRect(x-11,y-11,22,22);c.strokeRect(x-11,y-11,22,22);
        if(p.lock){c.fillStyle='#16171a';c.fillRect(x-5,y-5,10,10)}
      });
      lock.disabled=del.disabled=active<0;
      lock.textContent=pins[active]?.lock?'Отпустить':'Закрепить';
      select(lock,pins[active]?.lock);
    }
    function add(x,y,fromPhoto){
      let best=.082;
      active=-1;
      pins.forEach((p,i)=>{
        const d=Math.hypot(x-p.x-(fromPhoto?0:p.u),y-p.y-(fromPhoto?0:p.v));
        if(d<best){best=d;active=i}
      });
      if(active===-1){
        if(Math.hypot(x,y)>1)return false;
        if(pins.length>=32){hint('До 32 узлов');return false}
        active=pins.push({x,y,u:0,v:0})-1;
      }
      draw();return true;
    }
    drag(graph,p=>{
      initial=clone(pins);
      const [x,y]=xy(p);
      if(!add(x,y,false))return false;
      const pin=pins[active];
      grab=[x-pin.u,y-pin.v];
    },p=>{
      const pin=pins[active];
      if(!pin||pin.lock)return;
      const [x,y]=xy(p),u=pin.x+x-grab[0],v=pin.y+y-grab[1],r=Math.max(1,Math.hypot(u,v));
      pin.u=u/r-pin.x;pin.v=v/r-pin.y;
      draw();update();
    },abort=>{if(abort){pins.splice(0,pins.length,...initial);active=-1;draw();update()}});
    start=p=>{
      const [h,s]=C.polar(...color(base,p).map(v=>v/255));
      if(s<.03){hint('Выбери более насыщенный участок');return false}
      add(s*Math.cos(h*2*Math.PI),s*Math.sin(h*2*Math.PI),true);
      hint('Тяни выделенный узел');
    };
    hint('Коснись цвета на снимке');draw();
  }

  function transfer(){
    const cfg=init('ref');
    const image=el('canvas',panel,'cl-ref-photo');
    const picker=btn(panel,'Выбрать референс',()=>file.click());
    const ranges=el('div',panel,'cl-group');
    const info=note(panel,'Фото анализируется локально. Защита кожи ориентируется на тёплые телесные оттенки.');
    const sync=()=>{
      done.disabled=!cfg.target;
      image.hidden=!reference||reference.token!==cfg.token;
      if(!image.hidden){
        image.width=reference.image.width;image.height=reference.image.height;
        image.getContext('2d').drawImage(reference.image,0,0);
      }
      ranges.hidden=!cfg.target;
      picker.textContent=cfg.target?'Заменить референс':'Выбрать референс';
      ranges.replaceChildren();
      if(!cfg.target)return;
      for(const [key,label,def] of [['amount','Сила переноса',65],['hue','Оттенки',80],['contrast','Контраст',60],
        ['saturation','Насыщенность',70],['preserve','Сохранить светотень',65],['skin','Защита оттенков кожи',75],
        ['shadows','Тени',100],['lights','Света',100]])range(ranges,label,cfg,key,0,100,def,'%');
      btn(ranges,'Пересчитать для этого кадра',()=>{cfg.source=C.stats(base);update()});
    };
    file.onchange=async()=>{
      const selected=file.files?.[0], requestId=++token;
      file.value='';
      if(!selected)return;
      const url=URL.createObjectURL(selected);
      try{
        const img=new Image();
        img.src=url;await img.decode();
        if(!dlg.open||requestId!==token)return;
        const small=scaled(img,420);
        cfg.source=C.stats(base);cfg.target=C.stats(pixels(small).data);
        cfg.amount??=65;cfg.token=Date.now();
        reference={image:small,token:cfg.token};
        sync();update();hint('Референс загружен');
      }catch(e){
        if(token===requestId)hint('Выбери JPEG, PNG или WebP');
      }finally{URL.revokeObjectURL(url)}
    };
    sync();hint('Перенос по трём зонам');
  }

  function editPalette(){
    const changes=init('palette',[]);
    let count=7,pick=null,focus=false,probe=false,active=-1;
    const selectCount={n:count};
    const colors=el('div',panel,'cl-palette');
    const size=range(panel,'Количество цветов',selectCount,'n',5,12,count,'',1,()=>{});
    size.onchange=()=>{count=+size.value;discover()};
    const actions=row(panel);
    const mark=btn(actions,'Выделение',()=>{focus=!focus;select(mark,focus);update()});
    const pin=btn(actions,'Точки',()=>{probe=!probe;select(pin,probe);hint(probe?'Коснись фото для замера':'Выбери цвет для замены')});
    const editBox=el('div',panel,'cl-group'),records=el('div',panel,'cl-group');
    function discover(){
      colors.replaceChildren();
      const list=C.palette(base,count);
      for(const sample of list){
        const b=btn(colors,(sample.share*100).toFixed(1)+'%',()=>choose(sample.rgb),'cl-sample');
        b.title=hex(sample.rgb);
        const sw=el('i',null);sw.style.background=hex(sample.rgb);b.prepend(sw);
      }
      if(!pick&&list.length)choose(list[0].rgb);
    }
    function displayRecords(){
      records.replaceChildren();
      if(changes.length){
        el('h4',records,'cl-sub','Замены');
        changes.forEach((p,i)=>{
          const actions=row(records);
          const b=btn(actions,hex(p.from)+' → '+hex(p.to),()=>choose(p.from));
          select(b,i===active);
          btn(actions,'×',()=>{
            const removed=changes.splice(i,1)[0];choose(removed.from);
          }).setAttribute('aria-label','Убрать замену '+hex(p.from));
        });
      }
      if(points.length){
        el('h4',records,'cl-sub','Исходник / результат');
        const input=pixels(canvasSource).data,output=new Uint8ClampedArray(base);
        C.apply(output,screen.width,screen.height,work,true);
        points.forEach((p,i)=>{
          const a=color(input,p),b=color(output,p);
          const line=row(records);
          const label=el('span',line,'cl-coords',(i+1)+'   '+hex(a)+' → '+hex(b));
          label.title='Lab '+C.lab(a).map(Math.round).join(' ')+' → '+C.lab(b).map(Math.round).join(' ');
          btn(line,'×',()=>{points.splice(i,1);displayRecords();update()}).setAttribute('aria-label','Удалить точку '+(i+1));
        });
      }
    }
    function choose(sample){
      active=changes.findIndex(p=>hex(p.from)===hex(sample));
      pick=changes[active]||{from:sample,to:[...sample],strength:100,radius:17};
      editBox.replaceChildren();describe(editBox,sample);
      const line=row(editBox);
      const sw=el('i',line,'cl-target');
      const code=el('input',line,'cl-hex');
      code.type='text';code.maxLength=7;code.setAttribute('aria-label','Новый цвет HEX');
      const props={r:pick.to[0],g:pick.to[1],b:pick.to[2]};
      const sliders=[];
      function changed(){
        if(active<0)active=changes.push(pick)-1;
        sw.style.background=code.value=hex(pick.to);
        focus=false;select(mark,false);
        update();displayRecords();
      }
      rgb.forEach(i=>{
        const key='rgb'[i];
        sliders.push(range(editBox,key.toUpperCase(),props,key,0,255,0,'',1,()=>{pick.to[i]=props[key];changed()}));
      });
      code.onchange=()=>{
        const str=code.value.trim().replace(/^#/,'');
        if(!/^[0-9a-f]{6}$/i.test(str)){code.value=hex(pick.to);return}
        pick.to=asRGB('#'+str);
        chooseWithTarget();
      };
      function chooseWithTarget(){changed();choose(pick.from)}
      sw.style.background=code.value=hex(pick.to);
      range(editBox,'Допуск',pick,'radius',3,65,17,'%',1,()=>{update();displayRecords()});
      range(editBox,'Сила замены',pick,'strength',0,100,100,'%',1,()=>{update();displayRecords()});
      mark.disabled=false;displayRecords();update();
    }
    start=p=>{
      if(probe){
        if(points.length>=12){hint('До 12 контрольных точек');return false}
        points.push(p);displayRecords();update();
      }else choose(color(base,p));
    };
    drawUI=(c,w,h)=>points.forEach((p,i)=>paintTarget(c,p[0]*w,p[1]*h,i+1));
    overlay=data=>{
      if(!focus||!pick)return;
      const target=pick.from.map(x=>x/255);
      for(let i=0;i<data.length;i+=4){
        const w=C.rangeWeight([base[i]/255,base[i+1]/255,base[i+2]/255],target,pick.radius*.01);
        const gray=.26*C.luma(data[i],data[i+1],data[i+2]);
        data[i]=gray+w*34;data[i+1]=gray+w*140;data[i+2]=gray+w*220;
      }
    };
    discover();hint('Палитра до цветокоррекции');
  }

  let activeLayer=0;
  function editAreas(){
    const key=C.geometry(work);
    let cfg=init('areas',{layers:[],key});
    if(cfg.key!==key) {
      note(panel,'Кадрирование изменилось. Сохрани старые маски, вернув прежний кадр, или начни заново для текущей композиции.');
      done.disabled=true;
      btn(panel,'Создать маски заново',()=>{
        put(work,'areas',null);panel.replaceChildren();done.disabled=false;editAreas();update();
      });
      return;
    }
    const layers=cfg.layers;
    const addLayer=()=>({parts:[],exposure:0});
    if(!layers.length)layers.push(addLayer());
    activeLayer=layers.length-1;
    let tool=0,op=0,maskOn=true,part=null;
    const modes=['brush','line','radial','luma','color'];
    const options={radius:7,range:24,softness:60};
    const active=()=>layers[activeLayer];
    function controls(){
      const top=panel.scrollTop;
      panel.replaceChildren();
      const tabs=el('div',panel,'cl-layer-list');
      layers.forEach((layer,i)=>{
        const button=btn(tabs,'Маска '+(i+1),()=>{activeLayer=i;controls();update()});
        select(button,activeLayer===i);
      });
      btn(tabs,'＋',()=>{layers.push(addLayer());activeLayer=layers.length-1;controls();update()}).setAttribute('aria-label','Новая маска');
      const a=active();
      if(!a){hint('Добавь маску');return}
      const ops=row(panel);
      const maskButton=btn(ops,'Маска',b=>{maskOn=!maskOn;select(b,maskOn);update()});
      select(maskButton,maskOn);
      select(btn(ops,'Инверсия',b=>{a.invert=!a.invert;select(b,a.invert);update()}),a.invert);
      select(btn(ops,'Вкл',b=>{a.hidden=!a.hidden;select(b,!a.hidden);update()}),!a.hidden);
      group(panel,['Кисть','Линия','Радиус','Яркость','Цвет'],()=>tool,i=>{tool=i;controls()},3);
      const help=['Нарисуй область на снимке','Проведи от прозрачного края к плотному','Тяни от центра к краю области',
        'Коснись нужного уровня яркости на фото','Коснись нужного цвета на фото'];
      hint(help[tool]);
      group(panel,['Добавить','Вычесть','Пересечь'],()=>op,i=>op=i);
      const last=a.parts.at(-1);
      function setting(title,key,min,max){
        const v=last?.type===modes[tool]?last:options;
        range(panel,title,v,key,min,max,options[key],'%',1,()=>{options[key]=v[key];update()});
      }
      if(tool===0)setting('Радиус кисти','radius',1,42);
      if(tool>=3)setting('Допуск','range',1,90);
      setting('Растушёвка','softness',0,100);
      const buttons=row(panel);
      btn(buttons,'Отменить штрих',()=>{a.parts.pop();controls();update()}).disabled=!last;
      btn(buttons,'Удалить маску',()=>{
        layers.splice(activeLayer,1);
        activeLayer=Math.max(0,activeLayer-1);
        controls();update();
      });
      el('h4',panel,'cl-sub','Коррекция · '+a.parts.length+' эл.');
      const applyLayer=()=>{maskOn=false;select(maskButton,false);update()};
      range(panel,'Экспозиция',a,'exposure',-300,300,0,'',1,applyLayer);
      for(const [key,title] of [['temp','Температура'],['sat','Насыщенность'],['contrast','Контраст'],['detail','Детализация']])
        range(panel,title,a,key,-100,100,0,'',1,applyLayer);
      range(panel,'Оттенок',a,'hue',0,360,220,'°',1,applyLayer);
      range(panel,'Тонирование',a,'tone',0,100,0,'%',1,applyLayer);
      panel.scrollTop=top;
    }
    start=p=>{
      const a=active();
      if(!a)return false;
      if(!a.parts.length&&op!==0){hint('Начни с добавления области');return false}
      const before=new Uint8ClampedArray(base);
      const input={...work,xAreas:{key,layers:layers.slice(0,activeLayer)}};
      C.apply(before,screen.width,screen.height,input,true);
      part={...options,type:modes[tool],op:['add','cut','intersect'][op],points:[p],rgb:color(before,p)};
      a.parts.push(part);maskOn=true;update();
    };
    move=p=>{
      if(!part||tool>=3)return;
      if(tool===0) {
        const prev=part.points.at(-1);
        if(Math.hypot(p[0]-prev[0],p[1]-prev[1])>.003)part.points.push(p);
      }else part.points[1]=p;
      update();
    };
    finish=(abort,p)=>{
      if(!part)return;
      move(p);
      if(abort||((tool===1||tool===2)&&part.points.length<2))active().parts.pop();
      part=null;
      controls();update();
    };
    overlay=(data,alpha)=>{
      if(!maskOn||!alpha)return;
      for(let j=0,i=0;j<alpha.length;j++,i+=4){
        const a=alpha[j]/380;
        data[i]=data[i]*(1-a)+43*a;data[i+1]=data[i+1]*(1-a)+125*a;data[i+2]=data[i+2]*(1-a)+255*a;
      }
    };
    drawUI=(c,w,h)=>{
      const p=active()?.parts.at(-1);
      if(!p||!maskOn||p.type==='brush')return;
      const [x,y]=p.points[0], [u,v]=p.points.at(-1);
      if(p.points.length>1) {
        c.save();c.strokeStyle='white';c.setLineDash([4,4]);c.lineWidth=1.6;
        c.beginPath();c.moveTo(x*w,y*h);c.lineTo(u*w,v*h);c.stroke();
        if(p.type==='radial'){c.beginPath();c.arc(x*w,y*h,Math.hypot(w*(u-x),h*(v-y)),0,Math.PI*2);c.stroke()}
        c.restore();
      }
      paintTarget(c,x*w,y*h,'+');
    };
    controls();
  }

  function zones(){
    const cfg=init('tone');
    let mode=0,focus=-1,point=null;
    group(panel,['Зоны','Клиппинг RGB','Без меток'],()=>mode,i=>{mode=i;focus=-1;update()});
    const legend=el('div',panel,'cl-zones');
    const names=['0','I','II','III','IV','V','VI','VII','VIII','IX','X'];
    names.forEach((v,i)=>{
      const b=btn(legend,v,()=>{
        focus=focus===i?-1:i;
        if(mode!==0){mode=0;panel.querySelector('.cl-tabs button').click()}
        update();
      });
      b.style.background='hsl(0 0% '+i*10+'%)';b.style.color=i<6?'white':'black';
    });
    const detail=note(panel,'');
    const counts=el('div',panel,'cl-counts');
    note(panel,'Зоны 0–X показывают яркость отпечатка. Коснись участка для замера. В режиме RGB синий отмечает провал, цветные пятна — отсечение светов по каналам.');
    range(panel,'Спад в светах',cfg,'roll',0,100,0,'%');
    range(panel,'Сжатие светов',cfg,'highlights',0,100,0,'%');
    range(panel,'Сжатие теней',cfg,'shadows',0,100,0,'%');
    range(panel,'Глубина чёрного',cfg,'depth',-100,100,0);
    const zone=(r,g,b)=>Math.round(C.luma(r,g,b)*10/255);
    overlay=data=>{
      const histogram=new Array(11).fill(0),hi=[0,0,0],lo=[0,0,0];
      const sample=point?color(data,point):null;
      detail.textContent=sample?'Зона '+names[zone(...sample)]+'   /   '+hex(sample)+'   /   RGB '+sample.join(' '):'Выбери зону на шкале';
      let total=0;
      for(let i=0;i<data.length;i+=4) {
        if(!data[i+3])continue;
        const r=data[i],g=data[i+1],b=data[i+2],z=zone(r,g,b);
        histogram[z]++;total++;
        for(let j=0;j<3;j++){if(data[i+j]>=254)hi[j]++;if(data[i+j]<=1)lo[j]++}
        if(mode===0){
          if(z===focus){data[i]=36;data[i+1]=114;data[i+2]=242}
          else data[i]=data[i+1]=data[i+2]=z*(focus===-1?25.5:11);
        }else if(mode===1){
          if(Math.max(r,g,b)>=254){
            data[i]=r>=254?255:0;data[i+1]=g>=254?255:0;data[i+2]=b>=254?255:0;
          }else if(Math.min(r,g,b)<=1){data[i]=20;data[i+1]=80;data[i+2]=255}
          else data[i]=data[i+1]=data[i+2]=C.luma(r,g,b)*.65;
        }
      }
      const pct=v=>(100*v/Math.max(1,total)).toFixed(1)+'%';
      Array.from(legend.children).forEach((b,i)=>{select(b,i===focus);b.title=pct(histogram[i])});
      counts.textContent='Света RGB  '+hi.map(pct).join('   ')+'\nТени RGB   '+lo.map(pct).join('   ');
      if(focus!==-1)hint('Зона '+names[focus]+' · '+pct(histogram[focus]));
      else hint('Диагностика не попадёт в экспорт');
    };
    start=p=>{point=p;update()};
    drawUI=(c,w,h)=>{if(point)paintTarget(c,w*point[0],h*point[1],'+')};
  }
  return {open};
})();
