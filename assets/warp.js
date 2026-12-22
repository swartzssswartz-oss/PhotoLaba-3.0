(()=>{
'use strict';
const names=['Нагрев','Усадка','Вздутие','Залом','Сканирование','Отслоение'];
const notes=['Плёнка стягивается вокруг горячей точки.','Волны сжимают прямые линии и меняют масштаб.','Эмульсия преломляет свет как группа маленьких линз.','Сгиб смещает соседние участки кадра.','Каретка растягивает и сдвигает строки.','Верхний слой смещается, оставляя слабый отпечаток.'];
const defaults=()=>({mode:0,x:.20,y:.63,seed:173,strength:55,radius:37,warp:62,damage:29,opacity:86,temp:62,rough:42,angle:24});
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const smooth=t=>t*t*(3-2*t);
const radius=(p,w,h)=>Math.min(w,h)*p.radius*.007;
function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function noiseGrid(seed){
 const rng=random(seed),v=Float32Array.from({length:4096},()=>rng()*2-1);
 return (x,y)=>{
  x+=1024;y+=1024;
  const a=Math.floor(x),b=Math.floor(y),dx=smooth(x-a),dy=smooth(y-b);
  const X=a&63,Y=(b&63)*64,U=(a+1)&63,V=((b+1)&63)*64;
  return (v[X+Y]*(1-dx)+v[U+Y]*dx)*(1-dy)+(v[X+V]*(1-dx)+v[U+V]*dx)*dy
 }
}
function sample(data,w,h,x,y,k){
 // Mirror samples at the film edge. This also avoids a transparent seam.
 x=clamp(Math.abs(x),0,2*w-2);if(x>w-1)x=2*w-2-x;
 y=clamp(Math.abs(y),0,2*h-2);if(y>h-1)y=2*h-2-y;
 const X=x|0,Y=y|0,u=x-X,v=y-Y,j=(X+w*Y)*4+k,r=X===w-1?0:4,b=Y===h-1?0:w*4;
 return (data[j]*(1-u)+data[j+r]*u)*(1-v)+(data[j+b]*(1-u)+data[j+b+r]*u)*v
}
function distort(ctx,p){
 if(!p||!p.strength||!p.opacity||!p.radius||(!p.warp&&!p.damage))return;
 const {width:W,height:H}=ctx.canvas,R=radius(p,W,H),cx=p.x*(W-1),cy=p.y*(H-1);
 const l=Math.max(0,Math.floor(cx-R-2)),t=Math.max(0,Math.floor(cy-R-2));
 const w=Math.min(W,Math.ceil(cx+R+2))-l,h=Math.min(H,Math.ceil(cy+R+2))-t;
 if(w<=0||h<=0)return;
 const img=ctx.getImageData(l,t,w,h),out=img.data,d=new Uint8ClampedArray(out);
 const N=noiseGrid(p.seed),rand=random(p.seed),m=p.mode,S=p.strength/100,A=S*p.warp/100,D=S*p.damage/100,B=p.opacity/100,F=p.rough/100;
 const rad=p.angle*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad),T=(p.temp-50)/50;
 const bubbles=[[0,0,.44],...Array.from({length:8},()=>[(rand()-.5)*1.35,(rand()-.5)*1.35,.09+.24*rand()])];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+l-cx)/R,v=(y+t-cy)/R,rr=u*u+v*v;
  if(rr>=1)continue;
  const j=4*(x+w*y),r=Math.sqrt(rr),fade=smooth(clamp((1-r)*1.65));
  const n=F*(.65*N(u*4,v*4)+.25*N(u*13,v*13)+.10*N(u*41,v*41));
  const q=r+.22*n,a=u*co+v*si,b=v*co-u*si;
  let dx=0,dy=0,light=0,heat=0,ghost=0,blur=0;
  switch(m){
   case 0:{
    const pull=(1.18+.22*Math.sin(q*23)+n)*Math.max(0,1-q);
    dx=u*pull+n*.14;dy=v*pull-n*.11;
    const hot=Math.exp(-q*q*17),rim=Math.exp(-Math.pow((q-.25)*19,2));
    light=hot*158+rim*74;heat=hot*180+rim*114;blur=hot*.023;break
   }
   case 1:{
    const wave=.095*Math.sin(10*b+3*n)+.06*n;
    dx=(a*.6+wave)*co-(wave-.17*b)*si;dy=(a*.6+wave)*si+(wave-.17*b)*co;
    light=48*Math.cos(b*10+3*n)+n*50;heat=light*.15;break
   }
   case 2:{
    for(const [X,Y,z] of bubbles){
     const f=u-X,g=v-Y,k=(f*f+g*g)/(z*z)+n*.19;
     if(k>=1)continue;
     dx-=f*(1-k)*1.65;dy-=g*(1-k)*1.65;
     light+=((f+g)/z)*Math.sin(k*Math.PI)*90+Math.exp(-((k-.8)**2)*150)*90;
     blur+=.007*(1-k)
    }heat=light*.2;break
   }
   case 3:{
    const line=b+n*.047,dist=Math.abs(line),shift=Math.tanh(line*85)*.12*Math.exp(-dist*5);
    dx=-si*shift+co*a*shift;dy=co*shift+si*a*shift;
    light=238*Math.exp(-dist*140)-Math.sign(line)*104*Math.exp(-dist*18);heat=light*.09;break
   }
   case 4:{
    const jitter=N(4,b*72)*F;
    const shift=.25*Math.sin(b*9+F*N(2,b*5)*3)+.022*jitter;
    dx=shift*co-.16*si*Math.sin(b*6);dy=shift*si+.16*co*Math.sin(b*6);
    light=jitter*78+N(1,b*16)*39;heat=light*.4;break
   }
   case 5:{
    const edge=.55-r+n*.47;
    const skin=smooth(clamp(edge*34+.5));
    dx=-skin*(.31+n*.12)*co;dy=-skin*(.31+n*.12)*si;
    ghost=skin*.55;light=skin*63+151*Math.exp(-Math.abs(edge)*42);heat=light*.32;break
   }
  }
  const sx=x+dx*A*R*fade,sy=y+dy*A*R*fade,alpha=D*fade;
  const grain=F*N(u*240,v*240)*Math.min(30,Math.abs(light)*.4);
  for(let k=0;k<3;k++){
   let val=sample(d,w,h,sx,sy,k);
   if(blur&&D){const z=blur*R*alpha;val=(2*val+sample(d,w,h,sx+z,sy,k)+sample(d,w,h,sx-z,sy,k)+sample(d,w,h,sx,sy+z,k)+sample(d,w,h,sx,sy-z,k))/6}
   val+=(d[j+k]-val)*ghost*alpha;
   val+=alpha*(light+grain+heat*(1-k)*T*2.5);
   out[j+k]=d[j+k]+B*(val-d[j+k])
  }
 }
 ctx.putImageData(img,l,t)
}
let capture=null;
function render(ctx,p){
 if(capture){capture.width=ctx.canvas.width;capture.height=ctx.canvas.height;capture.getContext('2d').drawImage(ctx.canvas,0,0)}
 distort(ctx,p)
}
const $=id=>document.getElementById(id);
const dialog=document.createElement('dialog');dialog.id='warpDialog';dialog.setAttribute('aria-label','Деформация');
const fields={strength:'Интенсивность',radius:'Радиус',warp:'Искажение',damage:'Эмульсия',opacity:'Непрозрачность',temp:'Теплота',rough:'Органичность',angle:'Угол'};
const icons=names.map((_,i)=>'<svg width="32" height="20" viewBox="0 0 32 20" aria-hidden="true" fill="none" stroke="currentColor">'+[4,10,16].map(y=>'<path d="M1 '+y+' '+[
 'Q10 '+y+' 16 10 T31 '+y,'q4 -5 8 0t8 0t7 0t7 0','h6 q9 '+(y-10)+' 18 0h6','h11l4 -3 4 6h11','h9v-2h8v4h13','h12l6 -3h11 M14 '+y+'h17'][i]+'"/>').join('')+'</svg>');
dialog.innerHTML='<header><strong>Деформация</strong><button id="wdCancel">Отмена</button><button id="wdDone">Применить</button></header>'+
 '<div class="wdStage"><div id="wdBox"><canvas id="wdPhoto" tabindex="0" aria-label="Переместите центр мышью или стрелками"></canvas><i></i></div></div>'+
 '<div class="wdBar"><button id="wdCompare" aria-pressed="false">До / после</button><button id="wdGuide" aria-pressed="true">Контур</button><button id="wdReset">Сброс</button></div>'+
 '<aside><div id="wdModes">'+names.map((name,i)=>'<button>'+icons[i]+name+'</button>').join('')+'</div><p id="wdNote"></p><div id="wdSliders">'+Object.entries(fields).map(([key,label])=>'<label>'+label+'<output></output><input id="wd-'+key+'" type="range" min="0" max="'+(key==='angle'?180:100)+'"></label>').join('')+'</div><button id="wdSeed">↻ Другая структура</button><p>Укажите точку на фото или перетащите центр. Для точной настройки используйте стрелки.</p></aside>';
document.body.append(dialog);
const photo=$('wdPhoto'),box=$('wdBox'),ring=box.querySelector('i'),stage=box.parentNode,buttons=[...$('wdModes').children];
const g=photo.getContext('2d',{willReadFrequently:true});
let base,p,compare=false,guide=true,frame=0;
function status(){
 $('warpStatus').textContent=state.xWarp?names[state.xWarp.mode]+' · интенсивность '+state.xWarp.strength+'%':'Выберите область на снимке и настройте изгиб плёнки.';
 $('warpOpen').disabled=!sourceImg
}
function layout(){
 if(!dialog.open)return;
 const k=Math.min((stage.clientWidth-24)/photo.width,(stage.clientHeight-24)/photo.height);
 box.style.width=photo.width*k+'px';box.style.height=photo.height*k+'px'
}
new ResizeObserver(layout).observe(stage);
function paint(){
 frame=0;if(!dialog.open)return;
 g.drawImage(base,0,0);
 if(!compare)distort(g,p);
 const r=radius(p,photo.width,photo.height);
 Object.assign(ring.style,{left:p.x*100+'%',top:p.y*100+'%',width:200*r/photo.width+'%',height:200*r/photo.height+'%',display:guide&&!compare?'block':'none'});
 $('wdCompare').setAttribute('aria-pressed',compare);$('wdGuide').setAttribute('aria-pressed',guide)
}
function queue(){if(!frame)frame=requestAnimationFrame(paint)}
function update(){
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===p.mode));
 $('wdNote').textContent=notes[p.mode];
 for(const k in fields){
  const el=$('wd-'+k);el.value=p[k];el.previousElementSibling.textContent=p[k]+(k==='angle'?'°':'%');
  if(k==='angle')el.parentElement.hidden=![1,3,4,5].includes(p.mode)
 }
 compare=false;queue()
}
for(const k in fields)$('wd-'+k).oninput=e=>{p[k]=+e.target.value;update()};
buttons.forEach((b,i)=>b.onclick=()=>{p.mode=i;update()});
$('warpOpen').onclick=()=>{
 if(!sourceImg)return;
 p={...defaults(),...state.xWarp};guide=true;
 base=document.createElement('canvas');capture=base;
 try{renderFilmPipeline()}finally{capture=null}
 photo.width=base.width;photo.height=base.height;
 dialog.showModal();layout();update();photo.focus({preventScroll:true})
};
$('wdDone').onclick=()=>{pushHistoryEntry();state.xWarp={...p};dialog.close();saveToLocalStorage();requestRender()};
$('wdCancel').onclick=()=>dialog.close();
$('wdReset').onclick=()=>{p=defaults();update()};
$('wdCompare').onclick=()=>{compare=!compare;queue()};
$('wdGuide').onclick=()=>{guide=!guide;queue()};
$('wdSeed').onclick=()=>{p.seed=Math.floor(Math.random()*2147483647);update()};
dialog.onclose=()=>{base=null;cancelAnimationFrame(frame);frame=0};
function place(e){
 const r=photo.getBoundingClientRect();p.x=clamp((e.clientX-r.left)/r.width);p.y=clamp((e.clientY-r.top)/r.height);compare=false;queue()
}
photo.onpointerdown=e=>{if(e.button||!e.isPrimary)return;photo.setPointerCapture(e.pointerId);place(e)};
photo.onpointermove=e=>{if(photo.hasPointerCapture(e.pointerId))place(e)};
dialog.onkeydown=e=>{
 e.stopPropagation();if(e.target!==photo||!e.key.startsWith('Arrow'))return;
 e.preventDefault();const step=e.shiftKey?10:1;
 p.x=clamp(p.x+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))/photo.width);
 p.y=clamp(p.y+step*((e.key==='ArrowDown')-(e.key==='ArrowUp'))/photo.height);compare=false;queue()
};
window.Warp={render,status};
})();
