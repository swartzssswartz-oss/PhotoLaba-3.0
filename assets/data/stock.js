// Positive scan approximations. Parameters in this table are rendering choices,
// not measured spectral sensitivity, processing instructions or exposure indices.
filmModule(function (root) {
 'use strict';
 const developers=FilmEngine.Developer.RECIPES;
 const baths={
  d76:['Д-76',0,0,52],st1:['СТ-1',7,0,56],fine:['Мелкозернистый',-3,5,49],
  aerial:['Аэрофотопроявитель',5,0,60],cn:['Цветной негатив',-2,0,55],
  rev:['Обращаемый процесс',3,0,60],cine:['Кинонегатив',-3,0,55],
  special:['Спектральный ч/б',1,0,50]
 };
 const select=root.document?.getElementById('paramDevType');
 for(const [id,[label,devContrast,devDilution,devAgitation]] of Object.entries(baths)){
  developers[id]={label,devContrast,devDilution,devAgitation,devTemp:20,devTime:100,devFog:4};
  select?.add(new Option(label+' · модель',id))
 }
 // Approximate scan response at 0, 25, 50, 75, 100%, amount of grain,
 // grain scale, processing model, normalised RGB weights (red and blue %).
 const mono={
 svema64:[[5,54,127,201,248],22,12,'st2',29,17],
 svema32:[[4,62,130,198,247],13,10,'d76',27,15],
 svema16:[[4,58,131,200,250],9,10,'fine',26,18],
 svema125:[[9,69,133,194,245],24,13,'d76',32,15],
 svema130:[[7,60,127,195,245],27,14,'st2',33,14],
 svema200:[[9,58,125,197,244],31,15,'st2',34,13],
 svema250:[[10,62,127,194,242],34,16,'st2',34,14],
 svema400:[[12,56,122,196,243],40,18,'d76',35,16],
 din250:[[14,62,124,190,238],37,17,'st2',30,21],
 tip6:[[6,65,132,192,246],14,10,'d76',25,24],
 tip10:[[3,48,121,204,251],12,10,'st2',24,22],
 mz2:[[12,66,129,191,242],23,13,'st2',23,22],
 mz3:[[9,59,124,195,243],27,14,'st2',28,19],
 a2:[[4,46,119,204,250],25,13,'aerial',39,10],
 a2sh:[[4,42,116,208,251],30,14,'aerial',43,9],
 tasma25:[[3,49,124,207,251],10,10,'fine',24,19],
 tasma32:[[3,55,125,202,248],12,10,'d76',25,19],
 tasma64:[[5,58,128,199,249],20,11,'st2',31,14],
 tasma100:[[7,63,129,195,246],22,12,'d76',29,16],
 tasma130:[[8,55,122,200,248],28,14,'st2',32,17],
 tasma_fn64:[[5,52,120,201,248],19,11,'st2',36,12],
 tasma_fn32:[[4,56,123,198,247],14,10,'st2',32,15],
 foto32:[[6,63,128,195,245],15,10,'st2',28,18],
 foto65:[[7,60,128,197,246],20,12,'st2',30,17],
 foto130:[[8,61,127,195,244],26,14,'st2',31,15],
 mikrat200:[[1,9,123,246,254],5,10,'st1',2,38],
 mikrat100:[[2,29,120,228,252],8,10,'fine',12,30],
 sn2:[[6,52,122,201,249],16,11,'d76',46,19],
 sn6:[[4,47,116,207,250],10,10,'d76',57,15],
 tasmai810:[[4,43,116,209,248],18,12,'special',53,3],
 tasmai740:[[5,52,122,202,246],16,11,'special',48,6],
 ortho:[[4,48,120,205,248],12,10,'special',3,41],
 ortho32:[[5,57,128,199,248],15,11,'special',6,35],
 panir:[[5,51,122,202,250],21,13,'special',48,8],
 panir64:[[4,56,125,201,249],16,11,'special',44,10],
 uvfilm:[[4,48,119,202,248],19,12,'special',4,80]
 };
 // Last four columns: relative chroma, shadow and midtone offsets (R,B),
 // then the red, green and blue chroma response around the neutral axis.
 const color={
 sovcolor:[[8,62,130,194,245],23,12,'cn',93,[-3,4],[4,-3],[1.03,.95,.97]],
 sovcolor2:[[12,68,133,192,240],26,13,'cn',82,[1,-3],[2,-4],[.97,.96,.89]],
 ds5m:[[9,71,135,192,241],19,11,'cn',86,[-2,1],[3,-4],[1.04,.93,.96]],
 ds6:[[7,63,130,195,245],23,12,'cn',96,[0,2],[2,-1],[1,.97,.98]],
 co32d:[[2,44,123,209,252],15,10,'rev',110,[-2,5],[-2,3],[1,.98,1.06]],
 co64:[[3,47,125,207,251],19,11,'rev',109,[1,2],[3,-2],[1.07,.97,.98]],
 co90:[[4,52,128,203,250],23,12,'rev',104,[-3,5],[-2,5],[.97,1,1.06]],
 cp22:[[11,71,132,190,242],24,13,'cn',82,[-3,3],[-2,5],[.96,.95,1.04]],
 cp22a:[[8,65,129,197,244],21,12,'cn',90,[-2,2],[0,2],[1,.96,1.02]],
 cp32:[[8,61,127,196,245],20,11,'cn',92,[-1,1],[2,-2],[1.03,.96,1]],
 cp45:[[7,60,129,199,247],23,12,'cn',97,[1,-1],[4,-4],[1.05,.97,.94]],
 svemacv32:[[10,69,135,197,245],22,12,'cn',86,[1,3],[5,1],[1.06,.94,.96]],
 svemacv45:[[9,64,132,196,244],24,13,'cn',94,[-2,0],[5,-5],[1.04,.98,.96]],
 svemacv65:[[7,62,129,197,246],26,13,'cn',98,[-1,3],[2,-2],[1.01,.97,1.02]],
 svemaco50:[[3,46,122,206,251],18,11,'rev',107,[-1,2],[4,-3],[1.06,1,.96]],
 svemaco64:[[3,43,121,208,250],20,12,'rev',112,[-3,2],[1,-1],[1.02,.98,1.04]],
 tasmacnb:[[10,65,129,193,242],24,13,'cn',86,[-3,2],[-1,2],[.98,1.01,1.04]],
 tasmacn130:[[9,57,124,198,245],27,14,'cn',94,[-2,2],[1,-3],[1.03,1,.95]],
 kinapln1:[[8,69,134,193,242],17,10,'cine',88,[-2,3],[-1,5],[.98,.98,1.05]],
 kinapln3:[[7,63,130,196,245],22,12,'cine',95,[-2,2],[0,3],[1.02,.97,1.04]],
 kinapln5:[[9,60,126,195,244],25,13,'cine',99,[-3,5],[1,2],[1.04,.95,1.03]],
 sovis:[[6,54,124,201,246],20,12,'cn',99,[-5,4],[-2,4],[.92,1.08,1.1]]
 };
 const refs={
  foto32:'Фото-32 · СТ-2 · γ 0,8 · вуаль 0,04 · 135 лин/мм',
  foto65:'Фото-65 · СТ-2 · γ 0,8 · вуаль 0,05 · 110 лин/мм',
  foto130:'Фото-130 · СТ-2 · γ 0,8 · вуаль 0,06 · 100 лин/мм',
  mikrat200:'Микрат-200 · ортохроматическая · СТ-1 · γ 3 · 196 лин/мм',
  sovcolor:'ДС-4 · немаскированный негатив · 45 ед. ГОСТ · 63 лин/мм',
  co32d:'ЦО-32Д · обращаемая · 5500 К · 53 лин/мм'
 };
 const modes={tasmai810:.96,tasmai740:.75,panir:.52,panir64:.36};
 const byId={};
 for(const f of filmDatabase){
  const id=f.id,bw=!!mono[id],row=mono[id]||color[id];
  const [curve,grain,grainSize,devType,a,b,mid,gains]=row;
  const slide=devType==='rev',ir=modes[id]||0,tech=id.startsWith('mikrat'),ortho=id.startsWith('ortho')||id==='mikrat200';
  const cine=devType==='cine',special=f.type==='aero';
  const {label,...bath}=developers[devType];
  const name=f.name.toUpperCase();
  const process=devType==='st2'?'СТ-2':label;
  const recipe={...bath,devType,contrast:0,sat:bw?100:a,grain,grainSize,grainDensity:Math.round(10+grain*1.12),
   grainContrast:Math.min(62,Math.round(19+grain*.85)),grainColor:bw?0:(slide?8:13),grainExposureDep:tech?35:58,
   devFog:Math.round(curve[0]*.38)+1,dyeFade:0,frLiftR:0,frLiftG:0,frLiftB:0,frGainR:100,frGainG:100,frGainB:100,
   halation:tech?0:bw?2:slide?3:cine?7:5,halationThreshold:slide?215:195,halationRadius:4+Math.round(grain*.23),
   halationR:100,halationG:bw?100:43,halationB:bw?100:22,bloom:0};
  const kind=slide?'Слайд':tech?'Микрофильм':ir?'ИК · имитация':ortho?'Ортохром':id==='uvfilm'?'УФ · имитация':bw?'Ч/Б негатив':cine?'Кинонегатив':'Цветной негатив';
  const desc=ir?'Светлая листва и тёмное небо. Имитация ИК по RGB.':id==='uvfilm'?'Имитация УФ по синему каналу RGB.':
   ortho?'Красный темнеет, синие детали светлеют.':tech?'Высокий контраст и мелкое зерно.':
   id==='sovcolor'?'Дневной негатив без маски. Умеренная насыщенность.':
   id==='ds5m'?'Маскированный негатив. Мягкий контраст, плавные света.':
   bw?(a>=40?'Светлые красные, тёмная синева.':a<26?'Усилен отклик синего.':'Панхроматическая модель.')+' '+(grain<=15?'Мелкое зерно.':grain>=30?'Выраженное зерно.':'Среднее зерно.'):
   (slide?'Плотные тени. ':cine?'Мягкие света. ':'Плавные света. ')+(mid[1]-mid[0]>=4?'Прохладные полутона.':mid[0]-mid[1]>=5?'Тёплые полутона.':'Сдержанная палитра.');
  const light=ir?'Солнце, листва, открытое небо':tech?'Ровный свет, графика и текст':cine?'Лампы накаливания':id==='co32d'?'Дневной свет, 5500 К':slide?'Дневной свет, без резких перепадов':ortho?'Рассеянный дневной свет':grain>=27?'Слабый свет, уличные сцены':'Дневной или мягкий боковой свет';
  const latitude=['foto32','foto65','foto130'].includes(id)?'1,5 log H · около 5 ступеней':id==='co32d'?'1,2 log H · около 4 ступеней':tech?'Узкая · модель':slide||special?'Ограниченная · модель':curve[1]>62?'Широкая · модель':'Средняя · модель';
  byId[id]={id,name,process,kind,curve,recipe,desc,light,latitude,ref:refs[id],ir,bw,slide,tech,
   ev:slide?'−⅓ EV при ярких светах':tech||special?'0 EV · проверить по гистограмме':'+⅓ EV при плотных тенях',
   mix:bw?[a/100,1-(a+b)/100,b/100]:null,shadow:bw?null:b,mid,gains}
 }

 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 function base(s,p){
  if(!p)return {};
  if(s.filmModel===2)return p.recipe;
  const f=filmDatabase.find(f=>f.id===p.id);
  return {...NEUTRAL_RECIPE,...f.recipe}
 }
 function next(s,id,keep=false){
  const p=byId[id],old=byId[s.preset],start=base(s,old);
  const v={...s,...p.recipe,preset:id,filmModel:2,filmAmount:s.filmAmount??100};
  if(keep)for(const k of Object.keys(p.recipe)){
   const prev=start[k]??defaultState[k];
   if(s[k]==null||s[k]===prev)continue;
   if(k.startsWith('dev')&&s.devType!==(start.devType??defaultState.devType)){
    for(const key of Object.keys(p.recipe))if(key.startsWith('dev'))v[key]=s[key];continue
   }
   if(typeof prev!=='number')continue;
   const field=document.getElementById('param'+k[0].toUpperCase()+k.slice(1));
   v[k]=clamp(p.recipe[k]+s[k]-prev,+(field?.min||0),+(field?.max||255))
  }
  return v
 }
 // Scale the stock contribution around the user's edits, keeping the sliders intact.
 function effective(s){
  const p=s.filmModel===2&&byId[s.preset];
  if(!p||s._stockApplied)return s;
  const amount=(s.filmAmount??100)/100;
  const v={...s,_stockApplied:true};
  for(const [key,zero] of Object.entries({sat:100,grain:0,halation:0,bloom:0,devFog:0,devContrast:0,devDilution:0,devTemp:20,devTime:100})){
   if(key.startsWith('dev')&&s.devType!==p.recipe.devType)continue;
   v[key]=Math.max(key==='devContrast'?-50:0,s[key]+(amount-1)*(p.recipe[key]-zero))
  }
  // Offset the built-in creative S curve. Keep user changes to its handles.
  v.p1={...s.p1,y:s.p1.y-20};v.p2={...s.p2,y:s.p2.y+20};
  return v
 }
 // Monotone cubic interpolation with harmonic slopes. Soft shoulder outside the diagram.
 function response(s){
  const p=s.filmModel===2&&byId[s.preset];if(!p)return null;
  const y=p.curve,k=(s.filmAmount??100)*.01;
  const d=y.slice(1).map((v,i)=>v-y[i]);
  const m=y.map((v,i)=>i===0?d[0]*.58:i===4?d[3]*(p.slide?.78:.34):2*d[i]*d[i-1]/(d[i]+d[i-1]));
  const table=new Float32Array(1025);
  for(let j=0;j<table.length;j++){
   const i=Math.min(3,j>>8),t=j/256-i,u=1-t;
   table[j]=y[i]*u*u*(1+2*t)+y[i+1]*t*t*(1+2*u)+t*u*(u*m[i]-t*m[i+1])
  }
  const tone=x=>{
   if(x>=255)return 255-(255-y[4])*Math.exp(-(x-255)*m[4]/(63.75*(255-y[4])));
   if(x<=0)return y[0]*Math.exp(x*m[0]/(63.75*y[0]));
   const q=x*(1024/255),i=q|0;
   return table[i]+(table[i+1]-table[i])*(q-i)
  };
  const rgb=[0,0,0];
  function expose(r,g,b){
   if(p.bw){
    const w=p.mix,ir=p.ir;
    let value=w[0]*r+w[1]*g+w[2]*b;
    if(ir){
     const foliage=Math.max(0,g-Math.max(b,r*.79)),sky=Math.max(0,b-r);
     value+=ir*(1.16*foliage-.44*sky+.10*(r-b))
    }
    const y=tone(value),t=Math.min(1,k),boost=(y-value)*Math.max(0,k-1);
    rgb[0]=r+t*(y-r)+boost;rgb[1]=g+t*(y-g)+boost;rgb[2]=b+t*(y-b)+boost
   }else{
    const gray=.2126*r+.7152*g+.0722*b,L=clamp(gray/255),ch=p.gains;
    const mid=4*L*(1-L),shadow=6.75*L*(1-L)**2;
    const red=shadow*p.shadow[0]+mid*p.mid[0],blue=shadow*p.shadow[1]+mid*p.mid[1];
    const R=tone(gray+(r-gray)*ch[0])+red;
    const G=tone(gray+(g-gray)*ch[1])-.17*red-.06*blue;
    const B=tone(gray+(b-gray)*ch[2])+blue;
    rgb[0]=r+k*(R-r);rgb[1]=g+k*(G-g);rgb[2]=b+k*(B-b)
   }
   return rgb
  }
  return {expose,p}
 }
 root.FilmStock={byId,next,effective,response}
});
