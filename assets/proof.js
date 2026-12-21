(()=>{
const d=document.createElement('dialog'),$=s=>d.querySelector(s);
d.id='fit24';d.setAttribute('aria-label','Примерка рамок');
d.innerHTML='<header><strong>Примерка</strong><button data-close>Отмена</button><button data-save>Применить</button></header><div class="fitStage"><canvas></canvas></div><div class="fitBar"><button data-slot="0">A</button><button data-slot="1">B</button></div><aside><div class="fitOptions"></div><div class="fitStrip"></div></aside>';
document.body.append(d);
let current,slots,src,scheduled,view;
const target=$('canvas'),ctx=target.getContext('2d'),strip=$('.fitStrip'),options=$('.fitOptions');
function button(container,label,fn){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;container.append(b);return b
}
const cards=[];
for(const [name,ids] of Archive.groups){
 const h=document.createElement('h4');h.textContent=name;strip.append(h);
 for(const id of ids){
  const card=button(strip,Archive.labels[id],()=>{slots[current].frame=id;refresh()});
  const mini=document.createElement('canvas');card.prepend(mini);cards.push({id,card,mini})
 }
}
function paint(cv,p,thumb){
 const c=cv.getContext('2d'),mode=p.frame,input=thumb?view:src,info=passportInfo(),s={...state,...p};
 const {width:w,height:h}=input;
 let box;
 if(LabFilm.models[mode])box=LabFilm.drawFrame(cv,input,s,info,thumb?240:900);
 else{
  cv.width=w;cv.height=h;
  if(mode==='none')c.drawImage(input,0,0);else box=drawPaperFrame(c,input,mode,info,s)
 }
 if(!thumb){
  Warp.render(c,s.xWarp);
  if(s.imprint)renderLabImprint(w,h,box,c);
  if(s.border?.mode)applyMatBorder(s.border,cv,c)
 }
}
function update(){
 scheduled=0;if(!d.open)return;
 const p=slots[current];
 paint(target,p,false);
 d.querySelectorAll('[data-slot]').forEach((b,i)=>{
  b.textContent=(i?'B  ·  ':'A  ·  ')+Archive.labels[slots[i].frame];b.setAttribute('aria-pressed',i===current)
 });
 for(const {id,card} of cards)card.setAttribute('aria-pressed',p.frame===id)
}
function refresh(){
 const p=slots[current];options.replaceChildren();
 const pick=(key,pairs)=>{
  const row=document.createElement('div');options.append(row);
  for(const [id,label] of pairs)button(row,label,()=>{p[key]=id;refresh()}).setAttribute('aria-pressed',p[key]===id)
 };
 const range=(key,name,min,max)=>{
  const el=document.createElement('label');el.innerHTML=name+' <output></output><input type="range" min="'+min+'" max="'+max+'">';
  const field=el.lastChild;field.value=p[key];field.previousElementSibling.textContent=field.value+'%';
  field.oninput=()=>{p[key]=+field.value;field.previousElementSibling.textContent=field.value+'%';if(!scheduled)scheduled=requestAnimationFrame(update)};
  options.append(el)
 };
 if(Archive.modes[p.frame]){
  pick('edgeSize',[['thin','Узкая'],['normal','Средняя'],['wide','Широкая']]);
  if(Archive.modes[p.frame][1]>=3)pick('rollRatio',[['keep','Целиком'],['r645','6×4,5'],['r66','6×6'],['r67','6×7'],['r69','6×9']])
 }else if(p.frame==='full200')range('fxPower','Засветка',0,100);
 else if(Mount.paper.includes(p.frame))range('matSize','Ширина полей',1,16);
 else if(p.frame==='none')options.textContent='Кадр без рамки';
 if(p.frame!=='none')window.Darkroom?.mountOptions(options,p,()=>{if(!scheduled)scheduled=requestAnimationFrame(update)});
 update()
}
function select(i){
 current=i;refresh();
 const b=cards.find(t=>t.id===slots[i].frame)?.card;
 if(b)strip.scrollTop=Math.max(0,b.offsetTop-42)
}
d.querySelectorAll('[data-slot]').forEach((b,i)=>b.onclick=()=>select(i));
d.onkeydown=e=>{
 e.stopPropagation();
 if(e.target.tagName!=='INPUT'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();select(e.key==='ArrowLeft'?0:1)}
};
$('[data-close]').onclick=()=>d.close();
$('[data-save]').onclick=()=>{
 const next=slots[current];
 if(Object.keys(next).some(k=>JSON.stringify(next[k])!==JSON.stringify(state[k]))){
  pushHistoryEntry();Object.assign(state,next);
  withControlWritesSuppressed(()=>{
   for(const [key,v] of Object.entries(next)){
    if(key==='xMount')continue;
    const el=document.getElementById('param'+key[0].toUpperCase()+key.slice(1));el.value=v;
    if(el.type==='range')el.dispatchEvent(new Event('input'))
   }
  });
  saveToLocalStorage();requestRender()
 }
 d.close();refreshPassport();
 document.querySelector('[data-source=paramFrame] [data-opt="'+state.frame+'"]')?.scrollIntoView({block:'center',behavior:'instant'})
};
d.onclose=()=>{src=view=null;cancelAnimationFrame(scheduled);scheduled=0};
window.ProofDesk={async open(proof){
 try{await Studio.frameSet()}catch{showToast("Не удалось загрузить текстуры");return}
 if(!sourceImg)return;
 src=document.createElement('canvas');src.width=proof.width;src.height=proof.height;src.getContext('2d').drawImage(proof,0,0);
 view=document.createElement('canvas');const k=205/Math.max(src.width,src.height);
 view.width=Math.max(1,Math.round(src.width*k));view.height=Math.max(1,Math.round(src.height*k));view.getContext('2d').drawImage(src,0,0,view.width,view.height);
 const {frame,rollRatio,edgeSize,matSize,fxPower,xMount={}}=state;
 slots=[{frame,rollRatio,edgeSize,matSize,fxPower,xMount:{...xMount}},{xMount:{...xMount},frame:frame==='full200'?'ar40':'full200',rollRatio,edgeSize,matSize,fxPower}];
 for(const {id,mini} of cards)paint(mini,{...slots[0],frame:id},true);
 d.showModal();select(1)
}};
})();
