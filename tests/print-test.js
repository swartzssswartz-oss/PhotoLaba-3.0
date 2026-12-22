window.addEventListener('error',e=>document.title+=' ERROR '+e.message+' '+e.lineno);
window.addEventListener('unhandledrejection',e=>document.title+=' REJECT '+e.reason);
window.addEventListener('load',async()=>{
 const log=x=>document.title+=' | '+x;
 const check=(v,t)=>{if(!v)throw Error(t)};
 const $=s=>document.querySelector(s),click=s=>$(s).click();
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const set=(key,v,root='#editorPage')=>{
  const el=$(root+' input[data-dr="'+key+'"]');el.value=v;
  for(const e of ['input','change'])el.dispatchEvent(new Event(e,{bubbles:true}))
 };
 const sig=c=>{
  const d=c.getImageData(0,0,c.canvas.width,c.canvas.height).data;let sum=0;
  for(const q of d)sum=Math.imul(31,sum)+q|0;
  return sum
 };
 try{
  const source=ProcessLab.surface(1440,900);
  const grad=source.createLinearGradient(0,0,1250,700);
  ['#162237','#8fbea5','#e6583f','#ead695','#f5fbff'].forEach((value,i)=>grad.addColorStop(i/4,value));
  source.fillStyle=grad;source.fillRect(0,0,1440,900);
  for(let i=0;i<19;i++){
   source.fillStyle=i%2?'#233047bb':'#ffeef8ab';source.fillRect(i*108-140,470-i*18,85,580)
  }
  source.fillStyle='white';source.beginPath();source.arc(940,170,90,0,Math.PI*2);source.fill();
  source.fillStyle='#e84641';source.fillRect(620,330,200,200);
  sourceImg=source.canvas;showEditor();applyPresetById(filmDatabase.find(f=>f.type==='color').id);
  Object.assign(state,{frame:'none',border:null,grain:0,xGrade:{},xMount:{},imprint:false});
  preparePreviewBuffer();renderFilmPipeline();await Studio.frameSet();
  log('start');
  const dest=ProcessLab.surface(360,225),ref=ProcessLab.surface(360,225);
  ref.drawImage(source.canvas,0,0,360,225);
  const base=sig(ref);
  for(const id of ['roll','scatter','neon','blackMist','whiteMist','wet','ghost','flare','solar','bleach','repeat','register','uneven','glass','retake','green','yellow','bands']){
   dest.drawImage(ref.canvas,0,0);
   Printing.render(dest,360,225,id==='bands'?{bands:[{h:35}]}:{[id]:70});
   check(sig(dest)!==base,'effect '+id)
  }
  log('18 effects');
  click('#sectionRail [data-tab=style]');click('[data-m-group=style] .dr-dock summary');
  set('h',-25);renderFilmPipeline();check(state.xGrade.bands[0].h===-25,'slider');
  undo();check(!state.xGrade.bands,'undo');redo();check(state.xGrade.bands[0].h===-25,'redo');
  click('[data-m-group=style] .dr-dock .dr-reset');check(!state.xGrade.bands,'reset');
  log('history');
  for(const src of [ref.canvas,ProcessLab.surface(225,360).canvas]){
   for(const frame of Object.keys(Archive.labels).filter(k=>k!=='none')){
    const s={...state,frame,xMount:{left:30,right:180,top:50,dy:12,ratio:'wide',partial:57,round:18}};
    const b=Mount.draw(dest.canvas,src,s,passportInfo(),640);
    check(dest.canvas.width*9===dest.canvas.height*16,frame+' ratio');
    check(Math.abs(b.w/b.h-src.width/src.height)<.02,frame+' stretch');
   }
  }
  const same=ProcessLab.surface(1,1),stock={...state,frame:'full200',xMount:{}};
  Negative.draw(same.canvas,ref.canvas,stock,passportInfo(),500);
  LabFilm.drawFrame(dest.canvas,ref.canvas,stock,passportInfo(),500);
  check(sig(same)===sig(dest),'legacy svema');
  log('60 shapes + original');
  click('#sectionRail [data-tab=style]');click('.dr-links button');click('#passport [data-opt="voidmat"]');renderFilmPipeline();
  check(state.frame==='voidmat','new frame selection');
  set('width',77,'.dr-mount');
  await ProofDesk.open(sourceImg);
  click('#fit24 [data-slot="0"]');set('width',64,'#fit24');click('#fit24 [data-slot="1"]');check($('#fit24 [data-dr=width]').value==='77','slots');
  click('#fit24 [data-slot="0"]');click('#fit24 [data-save]');check(state.xMount.width===64,'apply');
  state.xMount.ratio='wide';state.xGrade={scatter:35,register:8};const plan=plannedSize(state,1200);
  preparePreviewBuffer(1200);renderFilmPipeline();check(plan===canvas.width+' × '+canvas.height+' px','size '+plan+' vs '+canvas.width+'x'+canvas.height);
  check((await encodeCanvas('jpeg',90)).size>1000,'export');preparePreviewBuffer();renderFilmPipeline();
  log('A/B + export '+plan);
  const dialog=$('#monitorLab'),cv=$('#ml-image');
  MonitorLab.open('picker');check(cv.width===previewCanvas.width,'picker');const pos=cv.getBoundingClientRect();
  cv.dispatchEvent(new MouseEvent('click',{clientX:pos.left+pos.width*.5,clientY:pos.top+pos.height*.5}));
  check(!dialog.open&&state.xGrade.bands.some(b=>b.center!=null),'pick color');
  await wait(35);
  MonitorLab.open('zone');click('#monitorLab .ml-side button');check(state.xGrade.cx===50,'zone');
  await wait(35);
  click('#dr-monitor');check(dialog.open&&cv.width===previewCanvas.width&&cv.height===previewCanvas.height,'measure before mount');
  click('[data-scope=parade]');click('[data-scope=vector]');check($('.ml-graph').height===420,'vector');
  const prev=sig(ctx);click('#monitorLab .ml-side>button');check(sig(ctx)===prev,'zebra exported');
  await $('#monitorLab [data-page=zoom]').onclick();check(cv.width===1440&&cv.height===900,'zoom '+cv.width);
  click('#monitorLab [data-page=ref]');
  const file=$('#monitorLab input[type=file]'),transfer=new DataTransfer();
  transfer.items.add(new File([await new Promise(r=>ref.canvas.toBlob(r))],'test.png',{type:'image/png'}));
  file.files=transfer.files;await file.onchange();click('#monitorLab .ml-row button:last-child');
  check(cv.width===previewCanvas.width*2,'reference');
  click('#monitorLab [data-page=versions]');$('#monitorLab input[type=text]').value='test';click('#monitorLab .ml-side>button');
  check(Studio.snapshots()[0]==='test','version title');
  state.xGrade={};state.xMount={};
  click('#monitorLab .ml-row button');check(state.xGrade.scatter===35&&state.xMount.width===64,'restore');
  click('#monitorLab .ml-row button:last-child');check(!Studio.snapshots().length,'remove');
  dialog.close();log('picker + zone + scopes + zoom + reference + versions');
  const original=transfer.files[0];
  await handleFileSelected(original);
  const importer=$('.dr-dock input[type=file]');importer.files=transfer.files;await importer.onchange();
  check(state.xGrade.secondary&&Studio.second.width===360,'second exposure');
  state.xGrade.ghost=31;state.frame='micro';state.xMount={rough:29};
  renderFilmPipeline();Studio.storeVersion('Print proof');
  await handleFileSelected(original);renderFilmPipeline();
  check(Studio.snapshots().includes('Print proof')&&state.xGrade.ghost===31&&state.xMount.rough===29&&state.frame==='micro'&&Studio.second.width===360,'restore file');
  log('second exposure + reopen project');
  if(location.search.includes('full')){
   const large=ProcessLab.surface(6240,4160);
   large.drawImage(source.canvas,0,0,6240,4160);
   sourceImg=large.canvas;
   Object.assign(state,{frame:'gold100',xMount:{ratio:'wide',adapt:67},border:null,
    xGrade:{bands:[{h:12,s:-13}],roll:18,blackMist:15,flare:8,ghost:21,wet:15,glass:17,register:12,solar:19,uneven:7}});
   preparePreviewBuffer(6240);renderFilmPipeline();
   const jpeg=await encodeCanvas('jpeg',92);
   check(canvas.width===6240&&canvas.height===3510&&jpeg.size>20000,'full 16:9 print');
   log('full print '+canvas.width+'x'+canvas.height+' JPEG '+jpeg.size)
  }
  log('PASS')
 }catch(e){log('FAIL '+e.stack)}
});
