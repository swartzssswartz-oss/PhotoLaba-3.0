window.addEventListener('error',e=>document.title+=' ERROR '+e.message+' '+e.lineno);
window.addEventListener('unhandledrejection',e=>document.title+=' REJECT '+e.reason);
window.addEventListener('load',async()=>{
 const log=x=>document.title+=' | '+x;
 const check=(v,t)=>{if(!v)throw Error(t)};
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 try{
  const src=ProcessLab.surface(720,450);
  const colors=['#1c2430','#395762','#e1d1ae','#a75542','#fce3c7','#4c6260'];
  const g=src.createLinearGradient(0,0,720,225);
  colors.forEach((c,i)=>g.addColorStop(i/5,c));src.fillStyle=g;src.fillRect(0,0,720,450);
  for(let i=0;i<12;i++){src.fillStyle=i%2?'#30383c':'#cbb597';src.fillRect(i*69-40,170-i*7,65,320)}
  src.fillStyle='#da473c';src.fillRect(238,226,79,137);
  sourceImg=src.canvas;showEditor();preparePreviewBuffer();renderFilmPipeline();renderPresetsList();
  if(innerWidth<=900)$('.m-tab[data-tab=presets]').click();
  const ui=location.search.slice(1);
  if(ui){
   selectPreset('co32d');renderFilmPipeline();
   if(ui==='card')FilmShelf.passport('co32d');
   if(ui==='four')FilmShelf.compare();
   return
  }
  const chart=ProcessLab.surface(288,192);
  const chips=['#151515','#333333','#585858','#808080','#a0a0a0','#c0c0c0','#e0e0e0','#f6f6f6','#c6372e','#e2a038','#e7d94a','#399944','#304428','#2e86a7','#2e4397','#b97458','#e5bfaa','#f2dfdb','#8468ba','#d35182','#93b0c2','#364563','#e7dfbc','#464851'];
  chips.forEach((x,i)=>{chart.fillStyle=x;chart.fillRect(i%6*48,Math.floor(i/6)*48,48,48)});
  sourceImg=chart.canvas;preparePreviewBuffer();
  const wanted='svema64 svema32 svema16 svema125 svema130 svema200 svema250 svema400 din250 tip6 tip10 mz2 mz3 a2 a2sh tasma25 tasma32 tasma64 tasma100 tasma130 tasma_fn64 tasma_fn32 foto32 foto65 foto130 mikrat200 mikrat100 sn2 sn6 sovcolor sovcolor2 ds5m ds6 co32d co64 co90 cp22 cp22a cp32 cp45 svemacv32 svemacv45 svemacv65 svemaco50 svemaco64 tasmacnb tasmacn130 kinapln1 kinapln3 kinapln5 tasmai810 tasmai740 ortho ortho32 panir panir64 uvfilm sovis'.split(' ');
  check(wanted.every(id=>FilmStock.byId[id]&&$('.stock-row[data-id="'+id+'"]'))&&all('.stock-row').length===58,'IDs');
  log('58 IDs');
  function run(s,colors){
   const v=new Uint8ClampedArray(colors.flatMap(q=>[...q,255]));
   FilmEngine.Core.prepareColor(s,filmDatabase,FILM_COLOR_SCIENCE).run(v,colors.length,colors.length,1);return v
  }
  const ramp=Array.from({length:256},(_,k)=>[k,k,k]);
  const pick=id=>$('.stock-row[data-id="'+id+'"] .stock-choose').click();
  let warm=0,renderedWarm=0;
  const devs=new Set(),looks=new Set();
  for(const id of wanted){
   applyPresetById(id);
   const p=FilmStock.byId[id],a=run(state,ramp);
   check(state.preset===id&&$('#paramDevType').value===p.recipe.devType,'developer '+id);
   devs.add(state.devType);looks.add(a.join());
   for(let i=4;i<a.length;i+=4)check(a[i]+a[i+1]+a[i+2]>=a[i-4]+a[i-3]+a[i-2]-2,'curve '+id);
   if(findType(id)==='color'&&a[896]>a[898]+5)warm++;
   Object.assign(state,{grainLock:true,grainSeed:10,defectLock:true,defectSeed:71,frame:'none',imprint:false});
   lowResMode=false;renderFilmPipeline();
   if(findType(id)==='color'){
    const patch=ctx.getImageData(12,60,24,24).data;
    let r=0,b=0;
    for(let k=0;k<patch.length;k+=4){r+=patch[k];b+=patch[k+2]}
    if(Math.round(r/576)-Math.round(b/576)>5)renderedWarm++
   }
   if(p.bw)check(a[512]===a[513]&&a[512]===a[514],id+' tint');
   const flat=run({...state,filmAmount:0},[[222,77,14],[17,129,62]]);
   check(Math.abs(flat[0]-222)<2&&Math.abs(flat[1]-77)<2&&Math.abs(flat[2]-14)<2,'zero '+id+' '+flat);
   for(const key of Object.keys(p.recipe)){
    const el=document.getElementById('param'+key[0].toUpperCase()+key.slice(1));
    if(el)check(el.value===String(state[key]),id+' '+key+' '+el.value+' vs '+state[key])
   }
  }
  function findType(id){return filmDatabase.find(f=>f.id===id).type}
  log('curves '+looks.size+' developer models '+devs.size+' warm '+warm+'/21');
  log('chart after rendering '+renderedWarm+'/21 warm');
  check(!FilmStock.byId.sovcolor.slide&&FilmStock.byId.co32d.slide,'kind');
  pick('mikrat200');const mk=run(state,[[222,10,10],[10,10,222],[128,128,128]]);
  check(mk[0]<mk[4]&&mk[8]>50&&mk[8]<220,'ortho '+mk);
  pick('tasmai810');const ir=run(state,[[39,157,49],[72,122,224]]);
  check(ir[0]>ir[4]+80,'IR');
  pick('foto65');state.grain+=5;$('#stock-tools [type=checkbox]').click();pick('ds5m');
  check(state.grain===FilmStock.byId.ds5m.recipe.grain+5,'offset');
  const slider=$('#stock-tools [type=range]');slider.value=62;slider.oninput();slider.onchange();undo();
  check(state.filmAmount===100,'undo');redo();check(state.filmAmount===62,'redo');
  log('film logic');
  $('.stock-row[data-id=ds5m] .stock-fav').click();$('.stock-top button').click();
  check(all('.stock-row').length===1,'stars');
  $('.stock-top button:nth-child(2)').click();check($('.stock-row').dataset.id==='ds5m','recent');
  $('[data-filter=all]').click();renderFilmPipeline();
  const snapshot=JSON.stringify(state);
  FilmShelf.compare();check(all('.stock-slot canvas').length===4,'compare');
  const sel=$('.stock-slot select');sel.value='foto32';sel.onchange();
  check(snapshot===JSON.stringify(state),'preview mutated settings');
  $('.stock-bar button').click();check(state.preset==='foto32','apply preview');
  await new Promise(r=>setTimeout(r,60));
  $('.stock-card').click();check($('.stock-ref').textContent.includes('135'),'passport');
  $('.stock-actions button').click();check(state.filmModel===1&&state.grain===filmDatabase.find(f=>f.id==='foto32').recipe.grain,'legacy');
  undo();check(state.filmModel===2,'restore model');
  log('stars + recent + compare + passport + legacy');
  const recover=structuredClone(state);
  delete recover.filmModel;delete recover.filmAmount;
  const saved=loadCustomPresets();
  saveCustomPresetsToStorage([...saved,{id:'legacy-test',name:'old',snapshot:recover,createdAt:Date.now()}]);
  pick('ds6');selectCustomPreset('legacy-test');
  check(state.filmModel===1&&state.preset===recover.preset&&state.grain===recover.grain,'old custom preset');
  pick('co32d');saveCustomPreset('new');
  check(loadCustomPresets().length===saved.length+2&&loadCustomPresets()[0].snapshot.filmModel===2,'both custom recipes');
  log('old and new personal recipes');
  await new Promise(r=>setTimeout(r,150));log('PASS')
 }catch(e){log('FAIL '+e.stack)}
});
