window.addEventListener('error',e=>document.title+=' ERROR '+e.message+' '+e.lineno);
window.addEventListener('unhandledrejection',e=>document.title+=' REJECT '+e.reason);
window.addEventListener('load',async()=>{
 const note=x=>{document.title+=' | '+x;};
 try{
 note('loaded');
 const home=document.getElementById('landingPage');
 const hit=(selector,target)=>{
  const r=home.querySelector(selector).getBoundingClientRect();
  if(!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest(target))throw Error('landing target '+target);
 };
 hit('.lab-photo .art','#dropZone');
 hit('.lab-zine .art','a[href="carousel.html"]');
 hit('#btnLandingUploadRaw','#btnLandingUploadRaw');
 if(!home.querySelector('#labNegative')?.getAttribute('d')||home.querySelectorAll('.concertina > g').length!==6)throw Error('poster');
 if(!home.querySelector('a[href="carousel.html"]'))throw Error('constructor link');
 for(const [button,input] of [['dropZone','fileUploader'],['btnLandingUploadRaw','rawFileUploader']]){
  let opened=false;
  document.getElementById(input).addEventListener('click',e=>{e.preventDefault();opened=true},{once:true});
  document.getElementById(button).click();
  if(!opened)throw Error(button)
 }
 note('landing');
 const c=ProcessLab.surface(4500,420),g=c.createLinearGradient(0,0,4500,420);g.addColorStop(0,'red');g.addColorStop(.5,'#019a88');g.addColorStop(1,'#5588ff');c.fillStyle=g;c.fillRect(0,0,4500,420);
 const f=new File([await new Promise(ok=>c.canvas.toBlob(ok))],'check.png',{type:'image/png'});
 const timer=setInterval(()=>{for(let t=0;t<100;t++)c.getImageData(0,0,4,4)},10);
 note('file');await handleFileSelected(f);note('opened');
 document.getElementById('btnBackToHome').click();
 if(!home.clientWidth||document.getElementById('resume').hidden)throw Error('back to home');
 document.getElementById('resume').click();
 if(home.clientWidth||!document.getElementById('editorPage').clientWidth)throw Error('resume');
 note('resume');checkAdvanced(note);
 const data=new Uint8ClampedArray(500*500*4);for(let i=0;i<data.length;i++)data[i]=i*11%251;
 const C=FilmEngine.Core.prepareColor(state,filmDatabase,FILM_COLOR_SCIENCE);
 const table=FilmEngine.Lut.bake(C,33),ref=data.slice();FilmEngine.Lut.apply(table,33,ref,250000,null,1);
 if(Optics.gpu(table,33,data,500,500)){
  let diff=0;for(let i=0;i<data.length;i++)diff=Math.max(diff,Math.abs(data[i]-ref[i]));
  note('GPU diff '+diff);if(diff>1)throw Error('GPU mismatch')
 }else note('CPU fallback');
 
 const click=s=>document.querySelector(s).click();
 click('#labPlus');renderFilmPipeline();note('studio');note('button '+document.querySelector('#labPlus').getBoundingClientRect().width);
 
 
 click('#studio .sfoot button');renderFilmPipeline();
 if(document.querySelector('#studio canvas').width!==4500)throw Error('zoom');click('#studio .sfoot button');renderFilmPipeline();
 
 
 await new Promise(resolve=>setTimeout(resolve,10));
 click('#studio .spanel .labField');
 const choices=document.querySelectorAll('#studio .labPop button');
 if(choices.length!==11)throw Error('profile menu');
 choices[2].click();
 if(document.querySelector('#studio .labPop')||state.studio.stock!==choices[2].querySelector('span').textContent)throw Error('profile selection');
 const focusBtn=document.querySelector('#studio .sfoot button:last-child');focusBtn.click();
 if(document.querySelector('#studio .spanel').offsetWidth)throw Error('focus');
 focusBtn.click();note('studio UI');
 const nav=[...document.querySelectorAll('#studio nav button')];
 let select=document.querySelector('#studio select');
 for(let i=1;i<select.options.length;i++){select=document.querySelector('#studio select');select.selectedIndex=i;select.dispatchEvent(new Event('change'))}
 note('profiles '+(select.options.length-1));
 const film=document.querySelectorAll('#studio select')[1];film.value='ДС-5М';film.dispatchEvent(new Event('change'));if(state.preset!=='ds5m')throw Error(state.preset);
 nav[1].click();
 for(const b of ['Кисть','Цвет','Линия','Яркость','Полигон','Круг']){
  [...document.querySelectorAll('#studio .spanel button')].find(x=>x.textContent==='+ '+b).click();
  state.studio.layers.at(-1).points=[[.1,.1],[.4,.8],[.6,.3]]
 }
 renderFilmPipeline();note('layers '+state.studio.layers.length);
 
 for(let t=2;t<5;t++){nav[t].click();
 if(t===3){
  const picker=document.querySelector('#studio input[type=file]'),transfer=new DataTransfer();
  transfer.items.add(f);transfer.items.add(f);picker.files=transfer.files;await picker.onchange();
  if(document.querySelectorAll('#studio .spanel>button').length!==2)throw Error('time import')
 }
 const names=[...document.querySelectorAll('#studio .spanel .srow button')].map(x=>x.textContent);
 for(const name of names){[...document.querySelectorAll('#studio .spanel button')].find(x=>x.textContent===name).click();renderFilmPipeline()}note('fx'+t)}
 nav[5].click();click('#studio .spanel button');click('#studio [data-exit]');
 await Studio.frameSet();note('frames');
 for(const id of Object.keys(Archive.labels)){state.frame=id;renderFilmPipeline();if(!canvas.width)throw Error(id)}
 note('frames tested '+Object.keys(Archive.labels).length);
 state.frame='none';state.border=null;state.renderPending=true;preparePreviewBuffer(Infinity);renderFilmPipeline();
 note(canvas.width+'x'+canvas.height);
 for(const fmt of ['webp','jpeg','png','tiff'])note((await encodeCanvas(fmt,90)).type);
 note('master');
 let responses=0;const WorkerBase=window.Worker;window.Worker=class extends WorkerBase{constructor(...a){super(...a);this.addEventListener('message',()=>responses++)}};const blob=await Studio.master(sourceImg);note('16 '+blob.size+' worker '+responses);
 const header=new DataView(await blob.slice(0,200).arrayBuffer());if(header.getUint16(170,true)!==16||blob.size!==4500*420*6+202)throw Error('TIFF header');
 const raw=new Uint16Array(4096*3);for(let i=0;i<raw.length;i++)raw[i]=Math.floor(i/3)*16;
 const deep=await Studio.master({width:4096,height:1,raw16:{src:raw,ch:3}});
 const values=new Uint16Array(await deep.slice(202).arrayBuffer());
 const colors=new Set(values.filter((v,k)=>k%3===0)).size;note('16-bit levels '+colors);if(colors<=256)throw Error('precision');
 await handleFileSelected(f);note('restore '+state.studio.stock+' '+state.studio.layers.length);
 clearInterval(timer);if(state.studio.layers.length!==6)throw Error('restore');
 if(document.title.includes('ERROR')||document.title.includes('REJECT'))throw Error('console');
 if(location.search.includes('full')){
   const large=ProcessLab.surface(6240,4160);
   large.drawImage(c.canvas,0,0,6240,4160);
   sourceImg=large.canvas;state.studio=undefined;state.frame='none';
   Object.assign(state,{lensClarity:14,lensTexture:12,lensDehaze:8,lensSharp:38,lensRadius:1.2,lensMask:20,lensNoise:18,lensColorNoise:20,lensSoft:4,lensDiffusion:10,lensSpread:20,lensHorizontal:5,lensVertical:-6,lensDistortion:10,emMin:.12,emMax:2.55,emShoulder:8,emToe:12,emSensR:12,emSensB:7,emSensG:4,emLayers:7,emDensityR:3,emDensityG:-3,emDensityB:4,emCallier:10,emDrift:.5,emCross:6,emSpent:9});
   state.renderPending=true;preparePreviewBuffer(Infinity);renderFilmPipeline();
   const jpeg=await encodeCanvas('jpeg',93);
   note('full optics+film '+canvas.width+'x'+canvas.height+' JPEG '+jpeg.size);
   if(canvas.width!==6240||canvas.height!==4160||!jpeg.size)throw Error('full render')
 }
 note('PASS')
 }catch(e){note('FAIL '+e.stack)}
});
