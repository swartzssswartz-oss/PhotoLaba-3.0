window.addEventListener('load',()=>{
 const log=x=>document.title+=' | '+x;
 try{
  sourceImg=document.createElement('canvas');
  sourceImg.width=3600;sourceImg.height=2400;
  const g=sourceImg.getContext('2d'),grad=g.createLinearGradient(0,0,3600,2400);
  ['#132430','#85a340','#bd4762','#f2ece1'].forEach((v,i)=>grad.addColorStop(i/3,v));
  g.fillStyle=grad;g.fillRect(0,0,3600,2400);
  for(let j=0;j<3600;j+=63)g.fillRect(j,0,4,2400);
  Object.assign(state,{grain:32,grainLock:true,grainSeed:131,grainContrast:38,grainColor:14,frame:'none',imprint:false,lensClarity:15,lensSharp:28});
  preparePreviewBuffer();lowResMode=true;
  log(fastPreviewCanvas.width+'x'+fastPreviewCanvas.height);
  const render=()=>{renderFilmPipeline();return ctx.getImageData(0,0,canvas.width,canvas.height).data};
  const checksum=data=>{let h=0;for(let i=0;i<data.length;i++)h=Math.imul(h,31)+data[i]|0;return h};
  const median=values=>values.sort((a,b)=>a-b)[values.length>>1].toFixed(1);
  const compare=(label,a,b)=>{
   if(a.length!==b.length) throw Error(label+' size');
   for(let i=0;i<a.length;i++)if(a[i]!==b[i]){
    throw Error(label+' byte '+i+' '+a[i]+' vs '+b[i]);
   };
  };
  let pixels;
  const put=ctx.putImageData.bind(ctx);
  ctx.putImageData=(img,...args)=>{pixels=img.data;return put(img,...args)};
  for(const k of ['grain','vignette','exp']){
   const times=[[],[]];let sum;
   for(let i=0;i<13;i++){
    const pair=[],base=[];
    for(const mode of [i%2,1-i%2]){
     const saved=draftCache;
     if(!mode)draftCache=null;
     // Change the value before each exposure pass to include a LUT rebuild in both paths.
     if(k==='exp'){state.exp=-10;render()}
     state[k]=i+6;
     const start=performance.now();
     pair[mode]=render();
     if(i>=4)times[mode].push(performance.now()-start);
     base[mode]=pixels.slice();draftCache=saved;
    }
    for(let j=0;j<base[0].length;j++)if(base[0][j]!==base[1][j])throw Error(k+' before composite '+j);
    compare(k+i,pair[0],pair[1]);sum=checksum(pair[1]);
   }
   log(k+' '+times.map(median).join('/')+'ms '+sum);
  }
  const verify=label=>{
   const data=render(),saved=draftCache;
   draftCache=null;
   compare(label,data,render());draftCache=saved;
  };
  for(const patch of [{lensClarity:41},{grainSize:13},{maskGrain:{target:'shadows'}},{grainDensity:62},{uniformRandom:12},{grainSeed:17},{lutEngine:false},{temp:8},{lutEngine:true},{grainColor:0},{grainContrast:0}]){
   Object.assign(state,patch);verify(Object.keys(patch)[0]);
  }
  state.cropRect={x:.1,y:.1,w:.7,h:.7};
  preparePreviewBuffer();lowResMode=true;verify('crop');
  const before=checksum(render());
  sourceImg=sourceImg.cloneNode(false);
  sourceImg.getContext('2d').fillRect(0,0,3600,2400);
  preparePreviewBuffer();lowResMode=true;verify('new source');
  if(checksum(render())===before)throw Error('stale frame');
  preparePreviewBuffer(1024);
  if(draftCache||lowResMode)throw Error('draft during export');
  log('pixels OK');
  log('PASS')
 }catch(e){log('FAIL '+e.stack)}
});
