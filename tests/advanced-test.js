// Browser integration checks on a reproducible gradient with colour, fine detail and flats.
function checkAdvanced(note){
 const w=128,h=93,source=new Uint8ClampedArray(w*h*4);
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  const q=(x*17+y*41)%13;
  source[i]=x*2+q;source[i+1]=(y*3)%255;source[i+2]=(x^y)*2;source[i+3]=255
 }
 const stock={...defaultState,preset:'ds5m'};
 const check=(test,msg)=>{if(!test)throw Error('Advanced '+msg)};
 const pixels=(s,lens)=>{
  const d=source.slice();
  if(lens)FilmEngine.Lens.render(d,w,h,s);
  else FilmEngine.Core.prepareColor(s,filmDatabase,FILM_COLOR_SCIENCE).run(d,w*h,w,h,null);
  return d
 };
 const base=pixels(stock,true);
 check(!base.some((v,i)=>v!==source[i]),'neutral optics');
 const old={...stock};for(const {key} of Advanced.fields)delete old[key];
 const neutral=pixels(stock,false),legacy=pixels(old,false);
 check(!neutral.some((v,i)=>v!==legacy[i]),'neutral film');
 for(const {id,key} of Advanced.fields){
  const el=document.getElementById(id),s={...stock},isLens=key.startsWith('lens');
  if(key==='lensMask'||key==='lensRadius')s.lensSharp=120;
  if(key==='lensSpread')s.lensDiffusion=90;
  const before=pixels(s,isLens);
  el.value=el.max;el.dispatchEvent(new Event('input'));
  check(state[key]===+el.max,key+' binding');
  s[key]=state[key];
  const after=pixels(s,isLens);
  check(after.some((v,i)=>v!==before[i]),key+' ineffective');
  check(!after.some((v,i)=>i%4===3&&v!==255),key+' alpha');
  el.value=stock[key];el.dispatchEvent(new Event('input'))
 }
 for(const block of document.querySelectorAll('.advBlock')){
  for(const b of block.querySelectorAll('.advNav button')){
   b.click();check(!document.getElementById(b.getAttribute('aria-controls')).hidden,'tab')
  }
  const control=block.querySelector('input');
  control.value=control.max;control.dispatchEvent(new Event('input'));
  block.querySelector('.panel-reset-btn').click();
  const field=Advanced.fields.find(f=>f.id===control.id);
  check(+control.value===stock[field.key]&&state[field.key]===stock[field.key],'reset '+field.key);
  undo();check(+control.value===+control.max,'undo '+field.key+' got '+control.value+' state '+state[field.key]+' history '+undoStack.length);
  redo();check(+control.value===stock[field.key],'redo '+field.key);
  block.querySelector('.advNav button').click()
 }
 note('advanced '+Advanced.fields.length+' sliders, reset, undo, redo')
}
