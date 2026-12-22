window.addEventListener('error',e=>document.title+=' ERROR '+e.message+' '+e.lineno);
window.addEventListener('unhandledrejection',e=>document.title+=' REJECT '+e.reason);
window.addEventListener('load',async()=>{
 const log=x=>document.title+=' | '+x;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 // Keep Chromium's virtual clock from advancing by seconds before the
 // dedicated worker gets its first real-time CPU slice.
 const pump=setInterval(()=>{for(let j=0;j<420;j++)ctx.getImageData(0,0,2,2)},10);
 const sleep=t=>new Promise(r=>setTimeout(r,t));
 async function waitFor(fn,msg){
  for(let i=0;i<600;i++){
   if(LivePreview.stats.error)throw Error(LivePreview.stats.error);
   if(fn())return;
   await sleep(20)
  }
  throw Error(msg+' '+JSON.stringify(LivePreview.stats))
 }
 const idle=()=>LivePreview.idle&&!lowResMode&&!state.renderPending&&!liveSession;
 const input=document.getElementById('paramExp');
 const move=v=>{input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))};
 const pointer=type=>input.dispatchEvent(new PointerEvent(type,{pointerId:7,bubbles:true}));
 const read=()=>ctx.getImageData(0,0,canvas.width,canvas.height).data;
 function compare(a,b,msg){
  check(a.length===b.length,msg+' length');
  let total=0;
  for(let i=0;i<a.length;i++)total+=Math.abs(a[i]-b[i]);
  const diff=total/a.length;
  log(msg+' '+diff.toFixed(3));check(diff<.6,msg+' mismatch')
 }
 const dims=()=>[canvas.width,canvas.height,canvas.clientWidth,canvas.clientHeight].join('/');
 try{
  showEditor();
  const src=ProcessLab.surface(2200,1467),g=src.createLinearGradient(0,0,2200,1467);
  ['#081622','#9f8266','#d53d41','#82c6e1','#f3eddd'].forEach((s,i)=>g.addColorStop(i/4,s));
  src.fillStyle=g;src.fillRect(0,0,2200,1467);
  for(let j=0;j<22;j++){src.fillStyle='#1f2531';src.fillRect(j*107,402,16,650)}
  sourceImg=src.canvas;
  applyPresetById('ds5m');Object.assign(state,{grainLock:false,grain:48,frame:'none',imprint:false});
  preparePreviewBuffer();renderFilmPipeline();
  const base=read();await sleep(310);renderFilmPipeline();
  compare(base,read(),'stable grain');log('ready');
  const size=dims();
  const mutations=[];
  const watcher=new MutationObserver(list=>mutations.push(...list));
  watcher.observe(canvas,{attributes:true,attributeFilter:['width','height']});
  pointer('pointerdown');move(4);
  await waitFor(()=>LivePreview.stats.drawn>0,'first');
  await sleep(300);check(lowResMode,'early settle');
  check(dims()===size,'draft size');
  for(let i=0;i<30;i++){move(i-9);await sleep(16)}
  move(17);pointer('pointerup');
  await waitFor(idle,'release');check(state.exp===17&&dims()===size&&!mutations.length,'resize');
  watcher.disconnect();
  let a=read();renderFilmPipeline();compare(a,read(),'worker vs direct');
  await Studio.frameSet();
  Object.assign(state,{frame:'gold100',xMount:{ratio:'wide'},imprint:true,imprintStyle:'archive',border:{mode:'outside',width:4},
    chroma:2,lensClarity:12,grainLock:true,xGrade:{roll:12,glass:15,uneven:11},xScanner:1,dust:8});
  renderFilmPipeline();
  const framed=dims(),count=LivePreview.stats.drawn;
  pointer('pointerdown');move(-21);
  await waitFor(()=>LivePreview.stats.drawn>count,'framed');
  check(dims()===framed,'frame jump '+framed+' vs '+dims());
  pointer('pointercancel');await waitFor(idle,'cancel');
  check(dims()===framed,'frame settle');
  a=read();renderFilmPipeline();compare(a,read(),'framed');
  move(8);await waitFor(idle,'keyboard');
  move(9);await waitFor(()=>!LivePreview.idle,'in flight');
  preparePreviewBuffer(1200);renderFilmPipeline();
  const exported=dims();await waitFor(()=>LivePreview.idle,'cancel for export');await sleep(300);
  check(dims()===exported&&!lowResMode,'late draft');
  check(!LivePreview.stats.error,'worker fallback');
  log('worker frames '+LivePreview.stats.drawn+' / '+LivePreview.stats.submitted);
  preparePreviewBuffer();renderFilmPipeline();
  const localSize=dims(),enqueue=LivePreview.enqueue;
  LivePreview.enqueue=()=>false;
  try{
   pointer('pointerdown');move(11);await waitFor(()=>!state.renderPending,'local frame');
   check(lowResMode&&dims()===localSize,'local jump');
   pointer('pointerup');await waitFor(idle,'local settle');
   a=read();renderFilmPipeline();compare(a,read(),'local')
  }finally{LivePreview.enqueue=enqueue}
  log('PASS')
 }catch(e){log('FAIL '+e.message+' '+JSON.stringify(LivePreview.stats))}finally{clearInterval(pump)}
});
