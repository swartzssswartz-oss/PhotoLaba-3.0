window.addEventListener('error',e=>document.title+=' ERROR '+e.message+' '+e.lineno);
window.addEventListener('unhandledrejection',e=>document.title+=' REJECT '+e.reason);
window.addEventListener('load',async()=>{
 const log=s=>document.title+=' | '+s;
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const pump=setInterval(()=>{for(let j=0;j<410;j++)ctx.getImageData(0,0,2,2)},10);
 try{
  check(window.fixture&&SvemaRaw.isRawFile(fixture),'fixture');
  const full=location.search.includes('full');
  rawEl('rawRes').value=full?'auto':'half';
  const original=SvemaRaw.develop;
  SvemaRaw.develop=async(...args)=>{
    try{return await original(...args)}catch(e){log(e.message);throw e}
  };
  const transfer=new DataTransfer();transfer.items.add(fixture);
  document.getElementById('dropZone').dispatchEvent(new DragEvent('drop',{dataTransfer:transfer,bubbles:true,cancelable:true}));
  for(let j=0;j<1500&&!sourceImg;j++)await sleep(20);
  check(sourceImg,'no image');
  log(sourceImg.width+'x'+sourceImg.height);
  check(sourceImg.raw16?.src instanceof Uint16Array&&rawFile&&!rawEl('rawPanel').hidden,'no 16 bit RAW');
  check(sourceImg.rawHalf,'expected half');
  const half=sourceImg.width;
  if(full){
   for(let j=0;j<4500&&sourceImg.rawHalf;j++)await sleep(20);
   check(!sourceImg.rawHalf&&sourceImg.raw16&&sourceImg.width>=half*2-1,'upgrade '+rawEl('rawStatus').textContent);
   log('full '+sourceImg.width+'x'+sourceImg.height)
  }else{
   const sample=()=>{let sum=0;const data=sourceImg.raw16.src;for(let i=0;i<data.length;i+=127)sum+=data[i];return sum};
   const before=sample();
   rawEl('rawEv').value='1';await redevelopRaw();
   check(sample()>before,'EV '+rawEl('rawStatus').textContent);log('EV +1');
  }
  check(!document.getElementById('uploadStatusText')&&document.getElementById('uploadOverlay').classList.contains('hidden'),'overlay');
  log('PASS')
 }catch(e){log('FAIL '+e.message)}finally{clearInterval(pump)}
});