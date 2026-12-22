// Share the very same render functions with a dedicated worker. No fetch or
// importScripts: opening the editor directly from disk must also work.
const filmFactories=[];
function filmModule(install){
  filmFactories.push(install);
  install(globalThis);
}
filmModule(function(root){
  root.FilmEngine={makeCanvas:()=>root.document?root.document.createElement('canvas'):new OffscreenCanvas(1,1)};
});

const LivePreview=(()=>{
  let worker=null,broken=false,epoch=0,serial=0,busy=null,pending=null,watchdog;
  let sent={},texture=null;
  const stats={submitted:0,drawn:0,discarded:0,error:null};
  function workerLoop(){
    const inputs={},pool={};
    self.Archive={grain:sampleGrain};
    self.onmessage=({data:m})=>{
      if(m.init){
        self.filmDatabase=m.stocks;self.FILM_COLOR_SCIENCE=m.science;
        for(const install of modules)install(self);
        return
      }
      if(m.reset){
        for(const mode of [true,false]){delete inputs[mode];delete pool[mode]}
        return
      }
      if(m.texture)field=m.texture;
      const {draft,id,settings}=m;
      self.state=settings;
      if(m.source){
        const src=m.source,cv=new OffscreenCanvas(src.width,src.height);
        cv.getContext('2d',{willReadFrequently:true}).putImageData(src,0,0);
        let opaque=true;
        for(let i=3;i<src.data.length;i+=4)if(src.data[i]!==255){opaque=false;break}
        inputs[draft]={src:cv,cache:draft&&opaque?{opaque}:null};
      }
      const {src,cache}=inputs[draft],w=src.width,h=src.height;
      const target=pool[draft]??=new OffscreenCanvas(w,h);
      if(target.width!==w||target.height!==h){target.width=w;target.height=h}
      const ctx=target.getContext('2d',{willReadFrequently:true});
      ctx.clearRect(0,0,w,h);
      FilmEngine.Core.render({canvas:target,ctx,previewCanvas:src,state:settings,filmDatabase,filmColorScience:FILM_COLOR_SCIENCE,
        draft:cache,applyChroma:(a,b)=>chroma(a,b,ctx,settings)});
      Experimental.render(ctx,w,h,settings);
      const grade=settings.xGrade,finishHere=!(grade?.secondary&&grade.repeat);
      if(finishHere){
        Printing.render(ctx,w,h,grade);
        FilmEngine.ColorLab?.render(ctx,w,h,settings,draft);
      }
      const bitmap=target.transferToImageBitmap();
      self.postMessage({id,bitmap,finishHere,lut:FilmEngine.Lut.last},[bitmap])
    }
  }
  function fail(err){
    clearTimeout(watchdog);
    broken=true;worker?.terminate();worker=null;
    stats.error=String(err?.message||err);
    console.warn('Фоновый предпросмотр недоступен',stats.error);
    const last=pending||busy;
    pending=busy=null;
    if(last?.epoch===epoch)last.fallback()
  }
  function start(){
    if(worker||broken)return !!worker;
    if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return false;
    // Only code from this application goes in the blob. User data is always
    // structured-cloned, never interpolated into JavaScript.
    const js=['let field=null;const sampleGrain=',Archive.grain.toString(),
      ';const chroma=',applyChroma.toString(),';const modules=[',
      filmFactories.map(fn=>fn.toString()).join(',\n'),'];(',workerLoop.toString(),')()'];
    const url=URL.createObjectURL(new Blob(js,{type:'text/javascript'}));
    try{worker=new Worker(url,{name:'SVEMA preview'})}finally{URL.revokeObjectURL(url)}
    worker.onerror=worker.onmessageerror=e=>{if(e.target===worker)fail(e)};
    worker.onmessage=({data,target})=>{
      if(target!==worker){data.bitmap.close();return}
      clearTimeout(watchdog);
      const done=busy;
      busy=null;
      // An in-flight draft may be displayed during the same drag so that a
      // continuous stream of pointer events cannot starve the display.
      const valid=done&&done.id===data.id&&done.epoch===epoch&&
        (done.id===serial||(done.draft&&pending?.draft&&lowResMode));
      try{
        if(valid){done.present(data,done.settings,done.draft);stats.drawn++}
        else stats.discarded++
      }finally{data.bitmap.close();send()}
    };
    worker.postMessage({init:true,stocks:filmDatabase,science:FILM_COLOR_SCIENCE});
    return true
  }
  function send(){
    if(!pending||busy)return;
    const job=busy=pending;pending=null;
    try{
      const {draft,id,settings,src}=job;
      const msg={draft,id,settings},transfer=[];
      if(sent[draft]!==epoch){
        msg.source=src.getContext('2d').getImageData(0,0,src.width,src.height);
        transfer.push(msg.source.data.buffer);sent[draft]=epoch
      }
      if(texture!==Archive.texture){texture=Archive.texture;msg.texture=texture}
      worker.postMessage(msg,transfer);stats.submitted++;
      watchdog=setTimeout(()=>fail('Время ожидания истекло'),15000)
    }catch(err){fail(err)}
  }
  function enqueue(src,settings,draft,present,fallback){
    if(broken||window.SvemaExtLut?.data||document.querySelector('#studio[open]'))return false;
    try{if(!start())return false}catch(e){fail(e);return false}
    pending={src,settings,draft,present,fallback,epoch,id:++serial};
    send();return true
  }
  function cancel(){
    serial++;pending=null;
    if(busy)busy.epoch=-1
  }
  function reset(){cancel();epoch++;sent={};worker?.postMessage({reset:true})}
  function release(){
    reset();clearTimeout(watchdog);worker?.terminate();worker=null;busy=null;texture=null
  }
  return {enqueue,cancel,reset,release,stats,get idle(){return !busy&&!pending}}
})();
