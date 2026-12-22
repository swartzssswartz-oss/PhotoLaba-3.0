window.addEventListener('error',e=>document.title+=' ERROR '+e.message+' '+e.lineno);
window.addEventListener('unhandledrejection',e=>document.title+=' REJECT '+e.reason);
window.addEventListener('load',async()=>{
 const note=t=>document.title+=' | '+t,ok=(v,t)=>{if(!v)throw Error(t)};
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d');cv.width=2850;cv.height=1350;
 const timer=setInterval(()=>{for(let t=0;t<60;t++)ctx.getImageData(0,0,4,4)},10);
 try{
 await window.zReady;note('loaded');
 const g=ctx.createLinearGradient(0,0,0,1350);g.addColorStop(0,'#7794af');g.addColorStop(.7,'#f1ece7');g.addColorStop(.72,'#7b7471');g.addColorStop(1,'#37353b');ctx.fillStyle=g;ctx.fillRect(0,0,2850,1350);
 ctx.fillStyle='#44434b';ctx.fillRect(320,400,1510,630);ctx.fillStyle='#aaa';for(let i=0;i<15;i++)for(let j=0;j<5;j++)ctx.fillRect(340+i*100,420+j*120,62,76);
 const f=new File([await new Promise(done=>cv.toBlob(done,'image/jpeg'))],'DSCF1234.jpg',{type:'image/jpeg'});
 await Z.load({S:{fmt:'A4',n:1,L:[],bg:['#fff']},A:{}});ok(H()===3054,'legacy A4');
 resetProject();
 for(const i of [2,0]){
  Z.jump(i);act('addText');ok(Math.floor(ly().x/W)===i,'active page '+i)
 }
 resetProject();await importPhotos([f,f]);ok(S.L.length===2&&ly().iw===2850,'source');
 Z.select(S.L[0]);Z.select(S.L[1],true);Z.tool('group');ok(S.L[0].group===S.L[1].group,'group');Z.tool('ungroup');
 Z.jump(0);Z.select(S.L[0]);all();note('import');
 if(location.search.includes('shot'))return;
 Z.edit(ly(),'zoom',1.3);Z.tool('flipX');Z.tool('lock');act('del');ok(S.L.length===2,'lock');Z.tool('lock');
 Z.insert(1,true);ok(S.n===4&&S.L.length===3,'duplicate');Z.move(1,3);ok(S.L.some(l=>l.x>3*W),'move');
 LabUI.ask=async()=>true;LabUI.notice=msg=>{throw Error(msg)};
 await Z.remove();ok(S.n===3,'delete');act('undo');ok(S.n===4,'undo');act('redo');ok(S.n===3,'redo');
 Z.format('A4');ok(H()===1527&&Edition.plan().w===2480,'A4');Z.format('4:5');
 act('addText');ly().txt='Тест 123';ly().ff='Arial';Z.tool('bold');Z.tool('vertical');
 Z.tool('layout');document.querySelector('[data-zn=visible]').click();document.querySelector('.zOk').click();ok($('.zGrid'),'guides');
 const snapshot=JSON.parse(JSON.stringify({S,A}));await Z.load(snapshot);push();all();ok(S.L.length===3,'roundtrip');note('pages + layers');
 S.output={mode:'custom',width:400,bleed:3,marks:true,book:true,dpi:300};
 Z.tool('settings');ok($('#zPlan').textContent.startsWith((2*Edition.plan().w)+' × '+Edition.plan().h),'export size');$('#zDialog').close();
 ok(JSON.stringify(Edition.order(4,true))==='[[3,0],[1,2]]','imposition');
 let result;save=async data=>result=data;
 for(const format of ['png','jpg','pdf']){
  $('#ef').value=format;await Edition.exportAll();
  const head=await result.slice(0,4).text();ok(head.startsWith(format==='pdf'?'%PDF':'PK'),format);note(format+' '+result.size)
 }
 let proof=false;window.print=()=>proof=!!document.querySelector('#zPrint svg text')&&document.querySelectorAll('.zSheet').length===2;
 $('#ef').value='print';await Edition.exportAll();ok(proof,'vector');
 note('PASS')
 }catch(e){note('FAIL '+e.stack)}finally{clearInterval(timer)}
});
