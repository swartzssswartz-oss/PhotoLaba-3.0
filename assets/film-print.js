/* Film margins and laboratory marks. Coordinates of the stock are independent
   of the photo, so rotating the film never rotates the image. */
(() => {
 const models={...Archive.modes,full200:[],...Mount.editions};
 const el=(w,h)=>{const a=document.createElement('canvas');a.width=Math.max(1,Math.round(w));a.height=Math.max(1,Math.round(h));return a};
 const hash=str=>Array.from(str).reduce((v,c)=>Math.imul(v^c.charCodeAt(0),16777619)>>>0,2166136261);
 function stream(seed){let m=seed;return ()=>{m=(Math.imul(1664525,m)+1013904223)>>>0;return m/4294967296}}
 function rect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,Math.min(Math.abs(w/2),Math.abs(h/2),r))}
 let grain;
 function drawFrame(target,src,s,info,maxEdge){
  if(s.frame==='full200'&&!Mount.customized(s))return Negative.draw(target,src,s,info,maxEdge);
  return Mount.draw(target,src,s,info,maxEdge);
 }
 const styles=['quartz','archive','oval','counter','lab','proof','stamp'];
 const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
 const segs=[[.13,.05,.61,.05],[.67,.11,.67,.62],[.67,.76,.67,1.26],[.61,1.32,.13,1.32],[.07,1.26,.07,.76],[.07,.62,.07,.11],[.13,.69,.61,.69]];
 function qdText(){
  const d=new Date();return "'"+String(d.getFullYear()).slice(-2)+' '+String(d.getMonth()+1).padStart(2,'0')+' '+String(d.getDate()).padStart(2,'0')
 }
 function digital(c,str,x,y,size){
  c.save();c.translate(x,y);c.scale(size,size);c.transform(1,0,-.065,1,.06,0);
  c.strokeStyle='#ff842b';c.lineWidth=.092;c.lineCap='square';
  for(const ch of str){
   if(/\d/.test(ch)){
    for(const l of digits[Number(ch)]){
     const [a,b,d,e]=segs[l.charCodeAt(0)-97];c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke();
    }
   }else if(ch!==' '){
    c.fillStyle='#ff882d';
    if(ch==="'"||ch==='’')c.fillRect(.04,0,.1,.3);
    else if(ch==='-')c.fillRect(.04,.65,.3,.09);
    else if(ch==='/'){c.beginPath();c.moveTo(.04,1.28);c.lineTo(.38,.05);c.stroke()}
    else {c.fillRect(.14,1.21,.12,.12);if(ch===':')c.fillRect(.14,.31,.12,.12)}
   }
   c.translate(/\d/.test(ch)?.955:.47,0);
  }c.restore()
 }
 function mark(type,str,no,wear){
  const isDigits=type==='quartz'&&/^[0-9 .’':\/-]+$/.test(str);
  const length=Array.from(str).reduce((a,ch)=>a+(/\d/.test(ch)?.955:.47),0);
  const w=type==='oval'?640:type==='archive'?760:type==='proof'?590:type==='lab'?990:
   isDigits?Math.ceil(length*90+30):Math.min(1600,Math.max(235,str.length*49+92));
  const h=({oval:358,archive:275,proof:252,lab:124,counter:152,stamp:149,quartz:154})[type];
  const layer=el(w,h),g=layer.getContext('2d'),rand=stream(hash(type+str));
  const ink={oval:'#234ca1',archive:'#223f87',proof:'#b52619',stamp:'#d22b1b',counter:'#f4c374',quartz:'#ff892d',lab:'#ece6d8'}[type];
  g.fillStyle=g.strokeStyle=ink;g.textAlign='center';g.textBaseline='middle';g.lineWidth=7;
  function text(value,x,y,sz,limit,font='Consolas, monospace'){
   g.font='bold '+sz+'px '+font;g.fillText(value,x,y,limit);
  }
  function rule(x,y,a,b){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
  if(type==='quartz'){
   if(isDigits)digital(g,str,21,15,90);else text(str,w/2,h/2,92,w-32);
  }else if(type==='archive'){
   g.strokeRect(10,10,w-20,h-20);g.lineWidth=3;g.strokeRect(20,20,w-40,h-40);
   text('Ф О Т О А Р Х И В',w/2,62,51,w-66,'Arial');rule(20,99,w-20,99);
   text(str,w/2,147,70,w-70);rule(20,195,w-20,195);
   text('СВЕМА ЛАБ',181,227,34,270);rule(355,195,355,255);text(no?'№  '+no:'ОТПЕЧАТОК',542,227,35,330);
  }else if(type==='oval'){
   for(const n of [9,23]){g.beginPath();g.ellipse(w/2,h/2,w/2-n,h/2-n,0,0,Math.PI*2);g.stroke();g.lineWidth=3}
   text('С В Е М А   Л А Б',320,86,38,410,'Arial');rule(78,124,562,124);
   text(str,320,181,68,526);rule(78,231,562,231);text(no?'—   '+no+'   —':'ФОТООТДЕЛ',320,269,41,340);
  }else if(type==='proof'){
   g.lineWidth=9;g.strokeRect(10,10,w-20,h-20);g.lineWidth=4;rule(10,157,w-10,157);
   text(str,w/2,90,94,w-52,'Arial');text('ПРОБНЫЙ ОТПЕЧАТОК',w/2,202,33,w-58);
  }else if(type==='stamp'){
   g.strokeRect(8,8,w-16,h-16);text(str,w/2,h/2,72,w-52);
  }else if(type==='counter'){
   text(str,w/2,h/2,102,w-40);
  }else{
   text(str,392,66,48,734);
   for(let x=790;x<970;){const width=rand()*7+2;g.fillRect(x,26,width,72);x+=width+rand()*7+3}
  }
  if(wear>0&&type!=='quartz'){
   const img=g.getImageData(0,0,w,h),a=img.data;
   const field=FilmEngine.Noise.makeFractalField(w,h,31,hash(str),3);
   for(let i=3;i<a.length;i+=4)if(a[i]){
    const x=(i>>2)%w,y=Math.floor((i>>2)/w);
    const q=field(x,y),v=rand();
    a[i]*=v<wear*(.13-.2*q)?.09:Math.min(1,1-wear*(.55*v+.18-q*.67));
   }
   g.putImageData(img,0,0);
   g.globalCompositeOperation='destination-out';
   for(let j=0;j<w*wear*.26;j++){
    g.globalAlpha=.32+rand()*.68;g.beginPath();g.ellipse(rand()*w,rand()*h,1+rand()**3*9,1+rand()*2,rand(),0,Math.PI*2);g.fill()
   }
  }
  return layer;
 }
 function stamp(c,b,s,info,preview=false){
  const type=s.imprintStyle,custom=s.imprintText?.trim(),num=info.num||'';
  const str=custom||({quartz:qdText(),counter:'▶ '+(num||'01'),archive:'ИНВ. '+(num||'0001'),oval:'ПРОЯВЛЕНО',proof:'ПРОБА',lab:[info.film.name,info.dev,num].filter(Boolean).join(' / '),stamp:info.film.name})[type];
  const pos=s.stampPlace&&s.stampPlace!=='auto'?s.stampPlace:({archive:'bl',proof:'tl',counter:'bl',lab:'bl'}[type]||'br');
  const wear=(s.inkWear??55)/100,tile=mark(type,str,num,wear);
  const m=Math.min(b.w,b.h),pad=m*.044;
  const turn=({stamp:-.059,archive:-.038,oval:-.122,proof:.045}[type]||0)+(s.stampTurn||0)*Math.PI/180;
  const bw=tile.width,bh=tile.height,cos=Math.abs(Math.cos(turn)),sin=Math.abs(Math.sin(turn));
  const aw=cos*bw+sin*bh,ah=sin*bw+cos*bh;
  const unit=({archive:.146,proof:.132,oval:.172,counter:.068,lab:.052,stamp:.074,quartz:.064})[type];
  const k=preview?Math.min(.91*b.w/aw,.86*b.h/ah):Math.min(unit*m*(s.stampSize||100)/100/bh,(b.w-2*pad)/aw,(b.h-2*pad)/ah);
  const x=preview?b.x+b.w/2:b.x+(pos[1]==='l'?pad+aw*k/2:b.w-pad-aw*k/2);
  const y=preview?b.y+b.h/2:b.y+(pos[0]==='t'?pad+ah*k/2:b.h-pad-ah*k/2);
  if(!preview&&['archive','oval','stamp','proof'].includes(type)){
   const sample=el(8,8).getContext('2d');
   sample.drawImage(c.canvas,x-aw*k/2,y-ah*k/2,aw*k,ah*k,0,0,8,8);
   const data=sample.getImageData(0,0,8,8).data;
   let light=0;
   for(let i=0;i<data.length;i+=4)light+=(data[i]*.21+data[i+1]*.72+data[i+2]*.07)/64;
   if(light<116){
    const ink=tile.getContext('2d');
    ink.save();ink.globalCompositeOperation='source-atop';
    ink.globalAlpha=Math.min(.95,(116-light)/84);
    ink.fillStyle=['archive','oval'].includes(type)?'#9dbaff':'#ff997e';
    ink.fillRect(0,0,bw,bh);ink.restore();
   }
  }
  c.save();c.translate(x,y);c.rotate(turn);c.globalAlpha=(s.stampAlpha??95)/100;c.imageSmoothingQuality='high';
  const place=()=>c.drawImage(tile,-bw*k/2,-bh*k/2,bw*k,bh*k);
  if(type==='quartz'){
   c.shadowColor='#ff3e00';c.shadowBlur=bh*k*.21;place();c.shadowColor='#ff7b25';c.shadowBlur=bh*k*.06;
  }else if(['counter','lab'].includes(type)){
   c.shadowColor='#130d08ae';c.shadowBlur=bh*k*.09
  }
  place();c.restore();
 }
 window.LabFilm={models,styles,drawFrame,stamp,qdText};
})();
