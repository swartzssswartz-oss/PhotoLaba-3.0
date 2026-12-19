/* Film margins and laboratory marks. Coordinates of the stock are independent
   of the photo, so rotating the film never rotates the image. */
(() => {
 const models={rollC:[],rollBW:[],mono16:['#111','#eee','PAN 135','B&W',8],gate135:[], ...Object.fromEntries(Object.keys(Traces.modes).map(key=>[key,[]])), ...Object.fromEntries(Object.keys(Negative.modes).map(key=>[key,[]])), ...Object.fromEntries(Object.keys(Series.modes).map(key=>[key,[]])), tail:[],sprocket:[],melt:[],amber:['','','','',0],graphite:['','','','',0],
  svema:['#100f10','#edcd8e','СВЕМА','ГОСТ 64-85',8],
  orwo:['#16130f','#f3b557','ORWO','SAFETY FILM',8],
  tasma:['#180f10','#eb8864','ТАСМА','КАЗАНЬ',8],
  cine:['#160f0d','#ef934b','SVEMA LAB','ECN  52',8],
  silver:['#101113','#dddeda','PAN','B&W  •  135',8],
  half:['#141213','#edba6d','HALF','18 × 24',4],
  roll:['#0f1011','#ccaa75','120','ROLLFILM',0],
  sheet:['#151517','#dadada','4 × 5','SHEET FILM',0],
  mount:['#e3ded1','#9b302b','DIA','REVERSAL',0],
  instant:['#eeeae0','#23201d','','',0]
 };
 const el=(w,h)=>{const a=document.createElement('canvas');a.width=Math.max(1,Math.round(w));a.height=Math.max(1,Math.round(h));return a};
 const hash=str=>Array.from(str).reduce((v,c)=>Math.imul(v^c.charCodeAt(0),16777619)>>>0,2166136261);
 function stream(seed){let m=seed;return ()=>{m=(Math.imul(1664525,m)+1013904223)>>>0;return m/4294967296}}
 function rect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,Math.min(Math.abs(w/2),Math.abs(h/2),r))}
 let grain;
 function texture(c,w,h,amount,r){
  if(!grain){
   grain=el(384,384);const g=grain.getContext('2d'),im=g.createImageData(384,384),rand=stream(802);
   for(let i=0;i<im.data.length;i+=4){
    const k=rand()*255;im.data[i]=im.data[i+1]=im.data[i+2]=k;im.data[i+3]=255;
   }g.putImageData(im,0,0)
  }
  c.save();c.globalAlpha=.023+.105*amount;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,w,h);
  c.globalAlpha=1;
  for(let i=0;i<27;i++){
   const x=r()*w,y=r()*h,rad=w*(.02+.22*r()),g=c.createRadialGradient(x,y,0,x,y,rad);
   g.addColorStop(0,i%2?'#00000036':'#ffb06d14');g.addColorStop(1,'#00000000');
   c.globalAlpha=.22+amount*.78;c.fillStyle=g;c.fillRect(x-rad,y-rad,2*rad,2*rad);
  }
  for(let i=0;i<amount*360;i++){
   const x=w*r(),y=h*r();c.globalAlpha=.1+r()*.48;c.fillStyle=r()>.5?'#faf3dc':'#180d08';
   c.fillRect(x,y,w*(.0002+r()**3*.0013),w*(.0002+r()*.0008));
  }c.restore();
 }
 function edgeText(c,text,x,y,size,color,maxWidth,r,wear){
  if(!text)return;
  c.save();c.translate(x,y);c.fillStyle=color;c.textBaseline='middle';c.textAlign='left';
  c.font='bold '+size+'px Consolas, "Courier New", monospace';
  const tracking=size*.095,chars=Array.from(text),total=c.measureText(text).width+chars.length*tracking;
  c.scale(Math.min(1,maxWidth/Math.max(1,total)),1);
  c.shadowColor=color;c.shadowBlur=size*.06;
  for(const ch of chars){
   c.globalAlpha=.92-wear*r()*.33;c.fillText(ch,0,(r()-.5)*wear*size*.068);
   c.translate(c.measureText(ch).width+tracking,0);
  }c.restore();
 }
 function perforations(c,w,h,b,mode,s,info,r,wear){
  const [base,ink,name,tag,count]=models[mode],pitch=w/count;
  const half=mode==='half',num=info.num, label=s.frameText?.trim()||name;
  const fw=Math.min(b*.46,pitch*.58),fh=Math.min(b*.37,pitch*.45);
  const dark=s.holeTone==='dark'||(s.holeTone!=='light'&&['cine','orwo','tasma'].includes(mode));
  const row=b*.263;
  for(const bottom of [false,true]){
   for(let j=0;j<count;j++){
    const cx=(j+.5)*pitch,cy=(bottom?h-row:row)+(r()-.5)*b*.009*wear;
    c.save();c.translate(cx,cy);c.rotate((r()-.5)*.017*wear);
    const g=c.createLinearGradient(0,-fh*.5,0,fh*.5);
    g.addColorStop(0,dark?'#020204':'#c4bfb4');g.addColorStop(.32,dark?'#0c0d0d':'#ece8df');g.addColorStop(1,dark?'#050606':'#d4d1c8');
    c.shadowColor=dark?'#f2bb7b80':'#fff4cd85';c.shadowBlur=fh*(.045+.11*wear);
    rect(c,-fw/2,-fh/2,fw,fh,fh*(mode==='cine'?.35:.16));c.fillStyle=g;c.fill();
    c.shadowBlur=0;c.strokeStyle=dark?'#553d2c':'#fff7dc8a';c.lineWidth=fh*.034;c.stroke();
    if(wear>.1){
     c.clip();c.fillStyle=dark?'#544732':'#70502e';
     for(let k=0;k<20;k++){c.globalAlpha=r()*.32*wear;c.fillRect((r()-.5)*fw,(r()-.5)*fh,fw*.018,fw*.013)}
    }c.restore();
   }
  }
  const f=Math.min(b*.247,w*.033),top=b*.691,bt=h-top;
  if(s.edgePrint!==false){
   edgeText(c,label,w*.048,top,f,ink,w*.5,r,wear);
   edgeText(c,tag,w*.579,top,f*.83,ink,w*.36,r,wear);
   edgeText(c,num,w*.077,bt,f*1.08,ink,w*.15,r,wear);
   if(num){
    c.beginPath();c.moveTo(w*.026,bt-f*.36);c.lineTo(w*.026,bt+f*.36);c.lineTo(w*.026+f*.65,bt);c.fillStyle=ink;c.fill();
   }
   if(!half&&/^\d+A?$/i.test(num))edgeText(c,/a$/i.test(num)?String(parseInt(num)+1):num+'A',w*.54,bt,f,ink,w*.13,r,wear);
   if(mode==='cine'||mode==='silver'){
    let x=w*.237;while(x<w*.46){const bw=w*(.0011+.0032*r());c.fillStyle=ink;c.fillRect(x,bt-f*.51,bw,f*.98);x+=bw+w*(.0016+.004*r())}
    edgeText(c,mode==='cine'?'K  2183  074':'135 • 36',w*.71,bt,f*.72,ink,w*.26,r,wear);
   }else{
    edgeText(c,half?'135 / 72':info.film.gost||'135',w*.254,bt,f*.83,ink,w*.24,r,wear);
    edgeText(c,half?'135':name,w*.73,bt,f*.8,ink,w*.24,r,wear);
   }
  }
 }
 const textures={},scan=new Image();
 scan.onload=()=>{
  const plate=el(1536,1024),c=plate.getContext('2d');
  c.drawImage(scan,0,0,1536,1024);
  const pixels=c.getImageData(0,0,1536,1024),d=pixels.data;
  for(let y=160;y<867;y++)for(let x=23;x<1514;x++){
   const i=(y*1536+x)*4;
   if(x>56&&x<1480&&y>180&&y<850)d[i+3]=0;
   else d[i+3]=Math.min(255,Math.max(0,(244-Math.min(d[i],d[i+1],d[i+2]))*1.55));
  }
  c.putImageData(pixels,0,0);textures.amber=plate;
  for(let i=0;i<d.length;i+=4){
   const l=d[i]*.32+d[i+1]*.58+d[i+2]*.1;
   d[i]=l*.94;d[i+1]=l*.97;d[i+2]=l+4;
  }
  textures.graphite=el(1536,1024);
  textures.graphite.getContext('2d').putImageData(pixels,0,0);
  window.LabFilm.ready=true;window.refreshPassport?.();
  if(window.refreshPassport&&sourceImg)requestRender();
 };
 scan.src=window.stockScan;
 function scanFrame(target,src,texture,maxEdge){
  const portrait=src.width<src.height,L=Math.max(src.width,src.height),S=Math.min(src.width,src.height);
  const u=Math.min(L/1472,S/550),W=L+64*u,H=S+336*u;
  const k=Math.min(1,maxEdge/Math.max(W,H));
  target.width=Math.round((portrait?H:W)*k);target.height=Math.round((portrait?W:H)*k);
  const c=target.getContext('2d'),x=portrait?168*u:32*u,y=portrait?32*u:168*u;
  c.save();c.scale(target.width/(portrait?H:W),target.height/(portrait?W:H));
  c.imageSmoothingQuality='high';
  const w=src.width,h=src.height,e=10*u;
  c.fillStyle='#140e0c';c.fillRect(0,0,w+2*x,h+2*y);
  c.drawImage(src,0,0,w,1,x,y-e,w,e+1);
  c.drawImage(src,0,h-1,w,1,x,y+h-1,w,e+1);
  c.drawImage(src,0,0,1,h,x-e,y,e+1,h);
  c.drawImage(src,w-1,0,1,h,x+w-1,y,e+1,h);
  c.drawImage(src,x,y,w,h);
  if(portrait){c.translate(H,0);c.rotate(Math.PI/2)}
  // Keep both perforated rails at a constant pitch. Only stretch the side strips.
  const band=205*u;
  c.drawImage(texture,0,0,1536,205,0,0,W,band);
  c.drawImage(texture,0,818,1536,206,0,H-206*u,W,206*u);
  c.drawImage(texture,0,204,1536,615,0,band-u,W,H-409*u);
  c.restore();
  return {x:x*k,y:y*k,w:src.width*k,h:src.height*k};
 }

 function drawFrame(target,src,s,info,maxEdge){
  if(['mono16','svema','orwo','tasma','cine','silver','half','strip35','gate16'].includes(s.frame))return Rebates.draw(target,src,s,info,maxEdge);
  if(s.frame==="gate135")return Negative.openGate(target,src,s,info,maxEdge);
  if(Object.hasOwn(Traces.modes,s.frame))return Traces.draw(target,src,s,info,maxEdge);
  if(s.frame==='sprocket')return Negative.draw(target,src,{...s,frame:'full200',prism:true},info,maxEdge);
  if(s.frame==='rollC'||s.frame==='rollBW')return Medium.draw(target,src,s,info,maxEdge);
  if(Object.hasOwn(Negative.modes,s.frame))return Negative.draw(target,src,s,info,maxEdge);
  if(Object.hasOwn(Series.modes,s.frame))return Rebates.artwork(target,src,s,info,maxEdge,Series.draw);
  if(['tail','melt'].includes(s.frame))return Rebates.artwork(target,src,s,info,maxEdge,Emulsion.draw);
  if((s.frame==='amber'||s.frame==='graphite')&&textures.amber)return scanFrame(target,src,textures[s.frame],maxEdge);
 
  const mode=s.frame,[base,ink,name,tag,holes]=models[mode];
  const sw=src.width,sh=src.height,paper=mode==='instant'||mode==='mount',sheet=mode==='sheet';
  const vertical=mode==='half'?sw>=sh:!paper&&sw<sh;
  const iw=vertical?sh:sw,ih=vertical?sw:sh;
  const m=Math.min(iw,ih),wear=(s.edgeWear??42)/100;
  const side=holes?iw*.029:paper?m*(mode==='mount'?.115:.058):sheet?m*.048:m*.028;
  const band=holes?Math.min(ih*.32,iw/(holes*4.75-2)*5.5):paper?m*(mode==='mount'?.145:.06):sheet?m*.064:m*.052;
  const foot=mode==='instant'?m*.211:band;
  const W=iw+2*side,H=ih+band+foot,k=Math.min(1,maxEdge/Math.max(W,H));
  target.width=Math.max(1,Math.round((vertical?H:W)*k));target.height=Math.max(1,Math.round((vertical?W:H)*k));
  const c=target.getContext('2d'),sx=target.width/(vertical?H:W),sy=target.height/(vertical?W:H);
  const r=stream(hash([mode,info.num,s.preset].join('/')));
  c.save();c.scale(sx,sy);if(vertical){c.translate(H,0);c.rotate(Math.PI/2)}
  c.fillStyle=base;c.fillRect(0,0,W,H);
  // Texture is restricted to the stock, never baked into the photograph.
  c.save();c.beginPath();c.rect(0,0,W,H);c.rect(side,band,iw,ih);c.clip('evenodd');texture(c,W,H,wear,r);c.restore();
  if(holes)perforations(c,W,H,band,mode,s,info,r,wear);
  else {
   const fs=m*(mode==='instant'?.042:paper?.032:.024);
   const caption=s.frameText?.trim()||(mode==='instant'?'':mode==='mount'?'СВЕМА  •  ДИА':info.film.name);
   if(s.edgePrint!==false){
    edgeText(c,caption,side,mode==='instant'?H-foot*.52:band*.48,fs,ink,iw*.72,r,wear);
    edgeText(c,info.num,W-side-iw*.155,H-foot*.5,fs,ink,iw*.155,r,wear);
    if(mode!=='instant')edgeText(c,name+'   /   '+tag,side,H-foot*.5,fs*.88,ink,iw*.62,r,wear);
   }
   if(sheet){
    c.fillStyle='#e4e2dc';for(const [x,rad] of [[.1,.013],[.137,.009],[.168,.009]]){
     c.beginPath();c.arc(W*x,0,m*rad,0,Math.PI*2);c.fill()
    }
   }
   if(mode==='mount'){
    c.strokeStyle='#ffffff98';c.lineWidth=m*.004;rect(c,side-m*.024,band-m*.024,iw+m*.048,ih+m*.048,m*.021);c.stroke();
    c.translate(0,-m*.004);c.strokeStyle='#594b394e';c.stroke();c.translate(0,m*.004);
   }
  }
  const radius=m*(mode==='mount'?.021:mode==='instant'?.008:.005);
  c.save();rect(c,side,band,iw,ih,radius);c.shadowColor=paper?'#2118088a':'#000';c.shadowBlur=m*.012;c.lineWidth=m*.004;c.strokeStyle=paper?'#a9a194':'#030305';c.stroke();c.restore();
  c.save();rect(c,side,band,iw,ih,radius);c.clip();c.imageSmoothingQuality='high';
  if(vertical){c.translate(side,band+ih);c.rotate(-Math.PI/2);c.drawImage(src,0,0,sw,sh)}
  else c.drawImage(src,side,band);
  c.restore();
  // A narrow irregular gate edge; keep the centre and geometry of the original untouched.
  if(!paper&&wear>0){
   for(let j=0;j<4;j++){
    c.save();c.translate(side+(j===1||j===2?iw:0),band+(j>=2?ih:0));c.rotate(j*Math.PI/2);
    const len=j%2?ih:iw;
    c.beginPath();c.moveTo(0,-m*.001);
    for(let n=0;n<=320;n++)c.lineTo(len*n/320,m*wear*(.00024+r()*.00035+Math.sin(n*.19)*.00014));
    c.lineTo(len,-m*.001);c.closePath();c.fillStyle=base+'c7';c.fill();
    if(j===0||j===2){
     const grad=c.createLinearGradient(0,0,0,m*.013);grad.addColorStop(0,'#5024108c');grad.addColorStop(1,'#77340700');
     c.fillStyle=grad;c.globalAlpha=wear;c.fillRect(0,0,len,m*.013)
    }c.restore()
   }
  }
  c.restore();
  return {x:(vertical?foot:side)*sx,y:(vertical?side:band)*sy,w:sw*sx,h:sh*sy};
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
