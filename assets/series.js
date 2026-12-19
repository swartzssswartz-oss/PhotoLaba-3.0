(() => {
 const modes={
  strip35:['Лента 35','Светлая перфорация с двух сторон кадра.'],
  gate16:['Кино 16','Односторонняя перфорация и узкое кадровое окно.'],
  rebate66:['Тип 220','Тонкая кромка с янтарной нумерацией, без перфорации.'],
  proof9:['Отбор','Девять проб одного кадра. Выбранная проба отмечена красным.'],
  gap12:['Пропуск','Между двумя фрагментами кадра оставлена пустая экспозиция.'],
  stereo12:['Параллакс','Два окна стереоплёнки со сдвигом одного снимка.'],
  enlarge12:['Улика','Полный кадр и увеличенный фрагмент отмеченной области.'],
  reverse12:['Инверсия','Позитив и его зеркальный негатив на одной полосе.'],
  splice12:['Склейка','Разрыв между кадрами проходит через изображение.'],
  test12:['Проба света','Ступенчатая экспозиция одного отпечатка.']
 };
 function draw(target,src,s,info,max){
  const id=s.frame,w=src.width,h=src.height,m=Math.min(w,h),u=m/600;
  const portrait=h>w,classic=Object.keys(modes).indexOf(id)<3;
  const strip=id==='strip35',gate=id==='gate16',proof=id==='proof9',gap=id==='gap12',splice=id==='splice12',test=id==='test12';
  const a=(s.fxPower??55)/100;
  const pair=['stereo12','reverse12','enlarge12'].includes(id);
  const light=id==='enlarge12'||test;
  const X=classic?(gate?87:strip&&portrait?85:22):34,Y=classic?(strip&&!portrait?85:26):42;
  const x=X*u,y=Y*u,g=20*u;
  let W=w+x+(gate?20*u:x),H=h+2*y;
  if(pair||gap||splice){
   let more=pair?(portrait?w:h)+g:gap?m*.38:12*u;
   if(portrait)W+=more;else H+=more;
  }
  const k=Math.min(max/Math.max(W,H),1);
  target.width=Math.max(1,Math.round(W*k));target.height=Math.max(1,Math.round(H*k));
  const c=target.getContext('2d');c.save();c.scale(k,k);c.imageSmoothingQuality='high';
  const rect=(x,y,w,h,col)=>{c.fillStyle=s.monoFx?Rebates.tone(col):col;c.fillRect(x,y,w,h)};
  const text=(t,x,y,col='#ebbb7d',sz=14)=>{c.fillStyle=s.monoFx?Rebates.tone(col):col;c.font='bold '+sz*u+'px Consolas, monospace';c.fillText(t,x,y)};
  const num=String(info.num||'01').slice(0,8);
  rect(0,0,W,H,light?'#eeede7':'#111113');
  let box=[x,y,w,h];
  const photo=(X,Y,A=w,B=h,z=1,f=.5)=>c.drawImage(src,(w-w/z)*f,(h-h/z)*f,w/z,h/z,X,Y,A,B);
  if(classic){
   photo(x,y);
   if(strip||gate){
    const vertical=gate||portrait,L=vertical?H:W,N=gate?3:8,t=Math.min(L/N*.5,53*u);
    for(let i=0;i<N;i++)for(const opposite of gate?[false]:[false,true]){
     const d=(i+.5)*L/N-t*.5,r=opposite?(vertical?W:H)-64*u:19*u;
     c.beginPath();c.roundRect(vertical?r:d,vertical?d:r,vertical?t*.82:t,vertical?t:t*.82,t*.16);
     c.fillStyle='#f3f0e7';c.fill();
    }
   }
   text((strip?'135    ▸   ':gate?'16   •   ':'220    +   ')+num,x+8*u,H-6*u,'#ecba7c',13);
   if(!strip&&!gate)for(let i=0;i<3;i++)rect(x+w*.8+i*13*u,6*u,7*u,12*u,'#e39b59');
  }else if(proof){
   const A=(w-2*g)/3,B=(h-2*g)/3;
   for(let i=0;i<9;i++){
    const l=x+(i%3)*(A+g),t=y+Math.floor(i/3)*(B+g);
    photo(l,t,A,B,i===4?1:1+a*(1+i%3),i/8);
    if(i!==4)rect(l,t,A,B,'rgba(0,0,0,'+(.06+i*.025)+')');
    text('0'+(i+1),l,t+B+14*u,'#d4b481',12);
   }
   const l=x+A+g,t=y+B+g;box=[l,t,A,B];
   c.translate(l+A/2,t+B/2);c.rotate(-.026);Rebates.mark(c,-A/2-5*u,-B/2-4*u,A+10*u,B+8*u,s.monoFx?'#fafafa':'#fb452f',5*u);
  }else if(pair){
   const l=portrait?x+w+g:x,t=portrait?y:y+h+g;
   photo(x,y,w,h,id==='stereo12'?1+a*.24:1,0);
   if(id==='reverse12'){
    c.save();c.translate(l+w,t);c.scale(-1,1);photo(0,0);
    c.globalCompositeOperation='difference';rect(0,0,w,h,'#ffffff');c.restore();
   }else if(id==='enlarge12'){
    const z=1.6+a*4;
    photo(l,t,w,h,z);Rebates.mark(c,x+(w-w/z)/2,y+(h-h/z)/2,w/z,h/z,s.monoFx?'#efefef':'#1553cb',4*u);
    text('01     /     × '+z.toFixed(1),x,H-13*u,'#171717',16);
   }else{
    photo(l,t,w,h,1+a*.24,1);
    // Stereo strip, based on the paired windows in Handige Harrie's VM1 diagram.
    c.save();
    if(!portrait){c.translate(W,0);c.rotate(Math.PI/2)}
    const len=portrait?W:H,depth=portrait?H:W;
    const rail=Rebates.rail();
    if(rail&&!s.monoBorder)for(const off of [0,depth-25*u])for(const start of [0,len/2])c.drawImage(rail,0,8,1536,135,start,off,len/2,25*u);
    for(const [i,label] of ['L','R'].entries())text(label,len*(.22+.5*i),depth-26*u,'#f4c37e',12);
    c.restore();
   }
   if(id==='reverse12')text('POS   /   '+num+'   /   NEG',x,H-14*u);
  }else if(test){
   photo(x,y);
   for(let i=0;i<7;i++){
    const q=i-3,dx=x+i*w/7;
    rect(dx,y,w/7,h,'rgba('+(q<0?'0,0,0':'255,255,255')+','+Math.abs(q)*a*.21+')');
    text((q>0?'+':'')+q,dx,H-14*u,'#191919',16);
   }
  }else{
   const f=.32+.36*a,D=gap?m*.38:12*u;
   if(portrait){
    c.drawImage(src,0,0,w*f,h,x,y,w*f,h);
    c.drawImage(src,w*f,0,w*(1-f),h,x+w*f+D,y,w*(1-f),h);
    box=[x,y,w*f,h];
   }else{
    c.drawImage(src,0,0,w,h*f,x,y,w,h*f);
    c.drawImage(src,0,h*f,w,h*(1-f),x,y+h*f+D,w,h*(1-f));
    box=[x,y,w,h*f];
   }
   if(gap)text('—   '+num+'   —',portrait?x+w*f+g:x,portrait?y+g:y+h*f+D/2,'#a39c8f');
   else{
    const l=portrait?x+w*f:x,t=portrait?y:y+h*f;
    const tape=Traces.parts?.[0];
    if(tape){c.save();c.translate(l+6*u,t+6*u);if(portrait)c.rotate(Math.PI/2);
     const length=portrait?h:w;c.globalAlpha=.8;c.drawImage(s.monoFx?Rebates.gray(tape):tape,-length*.025,-36*u,length*1.05,72*u);c.restore()}
   }
  }
  c.restore();return {x:box[0]*k,y:box[1]*k,w:box[2]*k,h:box[3]*k};
 }
 window.Series={modes,draw};
})();
