// Print margins in source pixels. Only the exposed strips are processed at export resolution.
(() => {
 'use strict';
 const editions={
  contact2:['Контакт 02','#111112',.011,.014,'Тонкая неровная линия контактной печати.'],
  baryta:['Барит','#dcdee0',.061,.065,'Холодный барит с серебристой фактурой.'],
  archive79:['Архив 79','#d0c5ac',.068,.07,'Старая фотобумага с потемнением краёв.'],
  micro:['Микрофильм','#131519',.016,.034,'Техническая кромка с номером кадра.'],
  trim:['Срез','#201d1a',.029,.022,'Неровный ручной срез эмульсии.'],
  demi:['Полукадр','#131212',.022,.035,'Полоса повторяет край текущего снимка, имитируя соседний кадр.'],
  repro:['Репродукция','#bcb9b1',.05,.052,'Фактура копии, тень и второй контур отпечатка.'],
  proofprint:['Проба','#b4aaa0',.038,.052,'Неравномерная проявка по краю бумаги.'],
  voidmat:['Пустота','#0d0e10',.13,.092,'Асимметричные глубокие чёрные поля.'],
  verso:['Обратная сторона','#ccc6b5',.042,.04,'Отворот со штампом и инвентарным номером.']
 };
 for(const [id,[label]] of Object.entries(editions))Archive.labels[id]=label;
 Archive.groups.push(['Авторская печать',Object.keys(editions)]);
 const paper=['paper','carbon','folio'];
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const defaults={width:50,density:50,warmth:0,texture:28,holes:100,spill:22,rough:12,wear:8,
  left:100,right:100,top:100,bottom:100,dx:0,dy:0,round:7,ratio:'free',partial:0,adapt:45};
 const config=s=>({...defaults,ratio:paper.includes(s.frame)?'source':'free',...s.xMount});
 const customized=s=>Object.keys(defaults).some(k=>s.xMount?.[k]!=null&&s.xMount[k]!==defaults[k]);
 const special=id=>Object.hasOwn(editions,id);
 const perf=id=>id==='full200'||(Archive.modes[id]?.[1]<3);
 const active=s=>s.frame!=='none'&&(s.frame!=='full200'||customized(s));
 const surface=(w,h)=>{const t=document.createElement('canvas');t.width=Math.max(1,Math.round(w));t.height=Math.max(1,Math.round(h));return t};
 function shape(src,s,max=Infinity){
  const id=s.frame,p=config(s),spec=editions[id],a=Archive.modes[id],v=src.height>src.width;
  let w=src.width,h=src.height;
  const ratio=a?.[1]>=3&&({r645:4/3,r66:1,r67:7/6,r69:1.5})[s.rollRatio];
  if(ratio){const r=v?1/ratio:ratio;if(w/h>r)w=h*r;else h=w/r}
  const m=Math.min(w,h),L=Math.max(w,h),isPaper=paper.includes(id);
  const factor=p.width/50*(a?({thin:.72,normal:1,wide:1.32}[s.edgeSize]||1):1);
  let side,band;
  if(spec){side=m*spec[2];band=m*spec[3]}
  else if(isPaper){side=band=m*(s.matSize||6)/100}
  else if(perf(id)){
   side=L*.017;
   band=L*(Archive.isScan(id) ? .144 : id==='full200' ? .16 : .071)*(1-p.partial*.006);
   if(v)[side,band]=[band,side]
  }else {
   const u={ar30:[.025,.034],ar32:[.031,.047],ar40:[.021,.027],ar41:[.038,.042],copy01:[.032,.032],copy02:[.052,.032]}[id]||[.03,.03];
   side=m*u[0];band=m*u[1];if(v)[side,band]=[band,side]
  }
  let l=side,r=side,t=band,b=band;
  if(id==='voidmat'){l*=.33;r*=1.92;t*=.55;b*=1.88}
  if(id==='demi')r+=m*.128;
  if(id==='verso')b+=m*.13;
  if(id==='folio')b+=m*.068;
  l*=factor*p.left/100;r*=factor*p.right/100;t*=factor*p.top/100;b*=factor*p.bottom/100;
  const ar=p.ratio==='wide'?16/9:p.ratio==='source'?src.width/src.height:0;
  if(ar){
   const extra=(h+t+b)*ar-(w+l+r);
   if(extra>0){l+=extra/2;r+=extra/2}else{t-=extra/ar/2;b-=extra/ar/2}
  }
  const W=w+l+r,H=h+t+b;
  l=clamp(l+(l+r)*p.dx/100,0,W-w);t=clamp(t+(b+t)*p.dy/100,0,H-h);
  const limit=isPaper?Math.min(max,Math.max(src.width,src.height)):max;
  let k=Math.min(1,limit/Math.max(W,H));
  let width=Math.max(1,Math.round(W*k)),height=Math.max(1,Math.round(H*k));
  if(p.ratio==='wide'&&width>=16){width=16*Math.floor(width/16);height=width*9/16;k=width/W}
  return {width,height,W,H,w,h,l,t,v,k};
 }
 function marks(c,id,x,y,w,h,m,info,s,p){
  const W=c.canvas.width,H=c.canvas.height,gap=H-y-h;
  const no=(info.num||'24A').toString().slice(0,15);
  c.save();
  if(id==='demi'&&W-x-w>m*.035){
   const space=W-x-w,cut=m*.016;
   c.drawImage(c.canvas,x+w*.08,y,Math.min(w,space-cut),h,x+w+cut,y,space-cut,h);
   c.fillStyle='#5f261947';c.fillRect(x+w+cut,y,space-cut,h)
  }
  if(id==='repro'){
   c.strokeStyle='#403b3677';c.lineWidth=m*.002;
   c.strokeRect(x-m*.006,y-m*.005,w+m*.015,h+m*.014)
  }
  if(gap>m*.012){
   const font=Math.min(gap*.45,m*(id==='micro'?.012:.021));
   c.textBaseline='middle';c.font=font+'px Consolas, monospace';c.fillStyle=id==='micro'?'#bab6a2':'#31302e';
   const line=y+h+gap*.55;
   if(id==='micro')c.fillText('SVEMA   /   MICROFILM     +     '+no+'     '+Math.round(w)+' × '+Math.round(h),x,line,w*.9);
   if(id==='folio'){
    c.fillText(s.frameText?.trim()||info.film.name,x,line,w*.73);
    c.textAlign='right';c.fillText(no,x+w,line,w*.23)
   }
   if(id==='verso'){
    c.fillStyle='#e1d9c6';c.beginPath();c.moveTo(0,H-gap*.86);c.lineTo(W,H-gap*.98);c.lineTo(W,H);c.lineTo(0,H);c.fill();
    c.translate(x,line);c.rotate(-.019);
    c.fillStyle=c.strokeStyle='#344365b0';c.lineWidth=m*.0017;
    c.strokeRect(0,-font*.94,font*14,font*1.9);c.fillText('ИНВ. №  '+no,font*.6,0,font*12);
    c.font='italic '+font*1.3+'px Georgia';c.fillText(s.frameText?.trim()||'Контрольный отпечаток',w*.53,font*.5,w*.43)
   }
  }
  c.restore()
 }
 function draw(target,src,s,info,max){
  const id=s.frame,p=config(s),g=shape(src,s,max),{v}=g;
  target.width=g.width;target.height=g.height;
  const c=target.getContext('2d'),W=target.width,H=target.height;
  const x=Math.round(g.l*W/g.W),y=Math.round(g.t*H/g.H);
  const w=Math.max(1,Math.min(W-x,Math.round(g.w*W/g.W))),h=Math.max(1,Math.min(H-y,Math.round(g.h*H/g.H)));
  const m=Math.min(w,h),spec=editions[id],scan=Archive.scan(id);
  const bg=spec?.[1]||({paper:'#e6e5de',carbon:'#101112',folio:'#edeae1',ar00:'#1c110d',ar02:'#12171e',ar20:'#0b0b0b',ar22:'#1c1c1c',ar30:'#11100f',ar32:'#20130e',ar40:'#0a0a0a',ar41:'#1e1e1e'})[id]||'#101014';
  c.fillStyle=bg;c.fillRect(0,0,W,H);
  c.imageSmoothingQuality='high';
  // Work in the film's own orientation. The photograph stays upright.
  c.save();
  if(v){c.translate(W,0);c.rotate(Math.PI/2)}
  const fw=v?H:W,fh=v?W:H,start=v?y:x,top=v?W-x-w:y,len=v?h:w,short=v?w:h;
  const pitch=len/8,rows=[top,fh-top-short];
  if(scan&&!perf(id)){
    const a=scan.width,b=scan.height,lead=a*.021,tail=a*(id==='copy02'?.953:.983),end=fw-start-len;
    if(start>0)c.drawImage(scan,0,0,lead,b,0,0,start,fh);
    if(end>0)c.drawImage(scan,tail,0,a-tail,b,start+len,0,end,fh);
    if(top>0)c.drawImage(scan,lead,0,tail-lead,b*.026,start,0,len,top);
    if(rows[1]>0)c.drawImage(scan,lead,b*.974,tail-lead,b*.026,start,top+short,len,rows[1])
  }
  if(perf(id)){
   const plate=id==='full200'?(s.monoFx&&Negative.plates.full200?Rebates.gray(Negative.plates.full200):Negative.plates.full200):scan;
   if(scan){
    const a=scan.width,b=scan.height,border=a*.144;
    // Continue the physical scan down the side rails without rescaling the perforations.
    const right=fw-start-len;
    if(start>0)c.drawImage(scan,0,border,a*.012,b-2*border,0,top,start,short);
    if(right>0)c.drawImage(scan,a*.988,border,a*.012,b-2*border,start+len,top,right,short)
   }
   for(const [j,depth] of rows.entries()){
    if(depth<=0)continue;
    c.save();if(j){c.translate(0,fh);c.scale(1,-1)}
    c.beginPath();c.rect(0,0,fw,depth);c.clip();
    c.globalAlpha=p.holes/100;
    if(plate){
     const cut=id==='full200'?244:plate.width*.144;
     const scale=(len*1.038)/plate.width;
     const d=cut*scale,edge=Math.min(0,(depth-d)*(.07+.007*p.partial));
     if(id==='full200'){
      c.fillStyle=s.monoFx?'#393939':'#352f2d';c.fillRect(start-len*.019,0,len*1.038,Math.min(depth,d))
     }
     if(j){c.translate(0,2*edge+d);c.scale(1,-1)}
     c.drawImage(plate,0,j?plate.height-cut:0,plate.width,cut,start-len*.019,edge,len*1.038,d)
    }else{
     c.fillStyle=id==='ar20'?'#aaa9a5':id==='ar22'?'#777774':'#050507';
     const cy=Math.min(depth*.51,pitch*.32)-p.partial*pitch*.0012;
     for(let i=0;i<8;i++){
      c.beginPath();c.roundRect(start+pitch*(i+.289),cy-pitch*.17,pitch*.422,pitch*.34,pitch*.066);c.fill()
     }
    }
    c.restore()
   }
  }
  c.restore();
  const ox=(src.width-g.w)*.5,oy=(src.height-g.h)*.5;
  const chip=surface(96,64),q=chip.getContext('2d');
  q.drawImage(src,ox,oy,g.w,g.h,0,0,96,64);
  const pixels=q.getImageData(0,0,96,64).data;
  finish(c,{x,y,w,h,W,H,m},pixels,id,p,s);
  c.save();
  const radius=(p.width>0?m*p.round*.001:0),rag=m*(p.rough*.000043+(id==='trim'?.003:id==='contact2'?.0012:0));
  c.beginPath();c.roundRect(x,y,w,h,radius);c.clip();
  c.drawImage(src,ox,oy,g.w,g.h,x,y,w,h);
  if(id==='full200'&&s.fxPower){
   c.save();c.globalCompositeOperation='screen';c.globalAlpha=s.fxPower*.003;
   const glow=c.createRadialGradient(x+w*.84,y+h,0,x+w*.84,y+h,m*.53);
   glow.addColorStop(0,s.monoFx?'#888':'#9636d4');glow.addColorStop(1,'#0000');
   c.fillStyle=glow;c.fillRect(x,y,w,h);c.restore()
  }
  if(p.width>0)for(const [side,span,depth] of [[0,w,y],[1,w,H-y-h],[2,h,x],[3,h,W-x-w]]){
   if(!depth)continue;
   c.save();
   if(side<2){c.translate(x,y+side*h);if(side)c.scale(1,-1)}
   else{c.translate(x+(side-2)*w,y);c.rotate(Math.PI/2);if(side===2)c.scale(1,-1)}
   const shadow=Math.max(1,m*.004);
   const grad=c.createLinearGradient(0,0,0,shadow);grad.addColorStop(0,'#0a080632');grad.addColorStop(1,'#0a080600');
   c.fillStyle=grad;c.fillRect(0,0,span,shadow);
   if(rag>0){
    c.fillStyle=bg;c.beginPath();c.moveTo(0,0);
    const n=Math.min(1250,Math.max(30,Math.round(span)));
    for(let i=0;i<=n;i++){
      const t=i/n;
      c.lineTo(t*span,rag*(.45+.21*Math.sin(32*t+side)+.16*Math.sin(133*t)+.18*Math.sin(934*t+side)))
    }
    c.lineTo(span,0);c.fill()
   }
   c.restore()
  }
  c.restore();
  marks(c,id,x,y,w,h,m,info,s,p);
  return {x,y,w,h}
 }

 function finish(c,g,d,id,p,s){
  const {x,y,w,h,W,H,m}=g;
  // Black percentile and fine detail control paper density and grain.
  const bins=new Uint32Array(256);
  let detail=0,min=0,total=0;
  for(let i=0;i<d.length;i+=4){
   bins[(d[i]*.22+d[i+1]*.71+d[i+2]*.07)|0]++;
   if(i>0)detail+=Math.abs(d[i+1]-d[i-3])
  }
  while(min<255&&total<d.length*.0125)total+=bins[min++];
  const adapt=p.adapt*.01,black=(min-20)*.22*adapt;
  const noise=p.texture*.15*(.78+adapt*(Math.min(1,detail/95000)+(s.grain||0)*.007));
  const temp=p.warmth*.37,density=(50-p.density)*1.32;
  const aged=id==='archive79',proof=id==='proofprint',paperLike=aged||proof||['baryta','paper','folio','repro','verso'].includes(id);
  const grain=Archive.grain;
  function paint(sx,sy,sw,sh,side){
   if(sw<1||sh<1)return;
   const layer=c.getImageData(sx,sy,sw,sh),a=layer.data;
   const horizontal=side<2;
   for(let j=0,k=0;j<sh;j++)for(let i=0;i<sw;i++,k+=4){
    const X=sx+i,Y=sy+j,tx=X/m,ty=Y/m;
    const edge=horizontal?(side===0?y-Y:Y-y-h+1):(side===2?x-X:X-x-w+1);
    const depth=edge/(horizontal?sh:sw);
    const u=clamp((X-x)/w),v=clamp((Y-y)/h);
    const src=4*(Math.round(u*95)+96*Math.round(v*63));
    const l=.22*d[src]+.71*d[src+1]+.07*d[src+2];
    const mottled=grain(tx*107,ty*107);
    const hash=((Math.imul(X,73856093)^Math.imul(Y,19349663)^Math.imul(X*Y,83492791))>>>0)/4294967295;
    const worn=p.wear*.01*(hash>.993?75:Math.max(0,mottled-1)*21);
    const spill=p.spill*.01*Math.exp(-edge/(m*.013))*(.16+.84*(l/255)**2);
    const darken=aged?22*depth*depth:proof?(17+mottled*14+13*Math.sin(tx*22+ty*11))*(1-depth):0;
    const light=density+black+(l-100)*.042*adapt-darken+noise*(grain(tx*1100,ty*1100)*.66+mottled*.26+hash-.5)+(paperLike?-worn:worn);
    for(let ch=0;ch<3;ch++){
     const mix=d[src+ch]*.64+.36*l;
     const tone=a[k+ch]+light+(1-ch)*temp;
     a[k+ch]=tone+(mix-tone*.28)*spill*.57+(mix-l)*adapt*.037
    }
   }
   c.putImageData(layer,sx,sy)
  }
  paint(0,0,W,y,0);paint(0,y+h,W,H-y-h,1);
  paint(0,y,x,h,2);paint(x+w,y,W-x-w,h,3)
 }
 window.Mount={shape,draw,config,defaults,active,perf,special,editions,customized,paper};
})();
