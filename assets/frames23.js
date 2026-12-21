(()=>{
const groups=[
 ['35 мм · перфорация',['none','full200','ar00','ar02','ar20','ar22']],
 ['120 · средний формат',['ar30','ar32','ar40','ar41']],
 ['Поля',['paper','carbon','folio']]
];
const labels={none:'Без рамки',full200:'Свема 200',ar00:'Янтарь 64',ar02:'Слайд 50',ar20:'Сажа 25',ar22:'Графит 400',ar30:'Молоко 80',ar32:'Медь 400',ar40:'Контакт',ar41:'Платина',paper:'Бумага',carbon:'Графит',folio:'Фотозин'};
const modes=Object.fromEntries(Object.keys(labels).filter(id=>id.startsWith('ar')).map(id=>[id,[labels[id],+id[2],+id[3]]]));
const notes=['Тёплая или холодная основа. Весь снимок внутри перфорации.','','Нейтральная кромка. Цвет фотографии сохраняется.','Цветная плёнка 120 без перфорации.','Чёрно-белая плёнка 120 без перфорации.'];
const stocks={
 ar00:[[28,17,13],[7,5,4],.87], ar02:[[18,23,30],[4,5,8],.95],
 ar20:[[11,11,11],[208,208,208],.85], ar22:[[28,28,28],[131,131,131],1.15],
 ar30:[[17,16,15],null,.77], ar32:[[32,19,14],null,1.12],
 ar40:[[10,10,10],null,.80], ar41:[[30,30,30],null,1.18]
};
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=x=>x*x*(3-2*x);
const material=new Image();
let field=null,version=0;

const scanLabels={gold100:'Gold 100',gold200:'Gold 200',portra400:'Portra 400',portra800:'Portra 800',neg12:'Негатив 12',neg06:'Негатив 06',copy01:'Копия 01',copy02:'Копия 02'};
Object.assign(labels,scanLabels);
const scanIds=Object.keys(scanLabels);
groups.push(['Сканы · 35 мм',scanIds.slice(0,6)],['Сканы · 120',scanIds.slice(6)]);
const scans=new Map(),jobs=[];
notes[1]='Скан 35 мм с оригинальной перфорацией и маркировкой.';
notes[5]='Средний формат. Чистая кромка скана.';
notes[6]='Средний формат. Оригинальная рукописная подпись.';
for(const [i,id] of scanIds.entries()){
 modes[id]=[labels[id],i<6?1:i-1,i];
 jobs.push(()=>new Promise((ok,no)=>{const im=new Image();im.onerror=no;
 im.onload=()=>{
  scans.set(id,im);ok();version++;
  if(window.refreshPassport){refreshPassport();if(sourceImg&&state.frame===id)requestRender()}
 };
 im.src=window.svemaScans[id]}));
}
function scanBorder(c,id,g){
 const {W,H,w,h,side,band,med}=g,img=scans.get(id);
 if(!img)return;
 const a=img.width,b=img.height;
 if(!med){
  // Keep both complete perforation rows. The picture covers the unused leader.
  const depth=a*.144;
  c.drawImage(img,0,depth,a,b-2*depth,0,band-1,W,h+2);
  c.drawImage(img,0,0,a,depth,0,0,W,band+.5);
  c.drawImage(img,0,b-depth,a,depth,0,band+h-.5,W,band+.5);
  return
 }
 // Keep the signed end of the contact strip intact.
 const signed=id==='copy02',x=a*.021,y=b*.026,right=a*(signed?.953:.983);
 c.drawImage(img,0,0,x,b,0,0,side+1,H);
 c.drawImage(img,right,0,a-right,b,W-side-1,0,side+1,H);
 c.drawImage(img,x,0,right-x,y,side,0,w,band+1);
 c.drawImage(img,x,b-y,right-x,y,side,H-band-1,w,band+1);
}

material.onload=()=>{
 const t=document.createElement('canvas');t.width=t.height=1024;
 const c=t.getContext('2d');c.drawImage(material,0,0,1024,1024);
 const d=c.getImageData(0,0,1024,1024).data,buf=new Float32Array(1024*1024);
 let sum=0,sq=0;
 for(let i=0;i<buf.length;i++){const l=d[i*4+1];buf[i]=l;sum+=l;sq+=l*l}
 sum/=buf.length;const sigma=Math.max(2,Math.sqrt(sq/buf.length-sum*sum));
 for(let i=0;i<buf.length;i++)buf[i]=Math.max(-3,Math.min(5,(buf[i]-sum)/sigma));
 field=buf;version++;if(window.refreshPassport){refreshPassport();if(sourceImg)requestRender()}
};
window.initScans=()=>Promise.all(jobs.map(job=>job()));
window.initSurface=()=>new Promise((ok,no)=>{material.addEventListener('load',ok,{once:true});material.onerror=no;material.src=window.filmSurface});
function grain(x,y){
 if(!field)return 0;
 const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y;
 const l=X&1023,r=(X+1)&1023,t=(Y&1023)*1024,b=((Y+1)&1023)*1024;
 return (field[t+l]*(1-u)+field[t+r]*u)*(1-v)+(field[b+l]*(1-u)+field[b+r]*u)*v
}
// Sample the nearby emulsion on each edge, in film coordinates.
function palette(src,g){
 const {w,h,vertical}=g,t=document.createElement('canvas');t.width=96;t.height=64;
 const c=t.getContext('2d'),a=vertical?h:w,b=vertical?w:h;
 if(vertical){c.translate(96,0);c.rotate(Math.PI/2)}
 c.imageSmoothingQuality='high';
 c.drawImage(src,(src.width-a)/2,(src.height-b)/2,a,b,0,0,vertical?64:96,vertical?96:64);
 const pix=c.getImageData(0,0,96,64).data;
 return [0,1,2,3].map(side=>{
  const n=side<2?96:64,bins=new Float32Array(n*3);
  for(let i=0;i<n;i++)for(let r=-7;r<=7;r++)for(let j=0;j<3;j++){
   const q=Math.min(n-1,Math.max(0,i+r)),x=side<2?q:side===2?j:95-j,y=side<2?side?63-j:j:q;
   for(let k=0;k<3;k++)bins[3*i+k]+=pix[(y*96+x)*4+k]*(8-Math.abs(r))/192
  }
  return bins
 })
}
function surface(c,src,id,g){
 const {W,H,w,h,vertical,med,side,band,count}=g;
 const ww=vertical?c.canvas.height:c.canvas.width,hh=vertical?c.canvas.width:c.canvas.height;
 const [base,hole,contrast]=stocks[id],mono=['ar20','ar22','ar40','ar41'].includes(id);
 const border=palette(src,g),seed=+id.slice(2)*17+79;
 const px=ww*side/W,py=hh*band/H,pitch=(ww-2*px)/count;
 const density=1600/Math.max(ww,hh),bw=Math.min(ww,Math.ceil(px)+2),bh=Math.min(hh,Math.ceil(py)+2);
 const piece=document.createElement('canvas'),ctx=piece.getContext('2d');
 function fill(f,x0,y0,width,height){
  if(width<=0||height<=0)return;
  piece.width=width;piece.height=height;
  const img=ctx.createImageData(width,height),out=img.data,colors=border[f],horizontal=f<2;
  for(let y=0,j=0;y<height;y++)for(let x=0;x<width;x++,j+=4){
   const X=x+x0+.5,Y=y+y0+.5,along=horizontal?X/ww:Y/hh;
   const edge=f===0?Y:f===1?hh-Y:f===2?X:ww-X,depth=edge/(horizontal?py:px);
   const U=X*density+seed,V=Y*density+seed*.47;
   const grit=grain(U,V),coarse=grain(U*.32+74,V*.32+35);
   const fine=((Math.imul(X|0,15731)^Math.imul(Y|0,789221)^Math.imul((X*Y)|0,1376312589))&255)/255-.5;
   const z=Math.min((colors.length/3)-1,along*(colors.length/3-1)),i=Math.floor(z),ii=3*i,iii=Math.min(ii+3,colors.length-3),mix=z-i;
   const R=colors[ii]*(1-mix)+colors[iii]*mix,G=colors[ii+1]*(1-mix)+colors[iii+1]*mix,B=colors[ii+2]*(1-mix)+colors[iii+2]*mix;
   const L=R*.24+G*.66+B*.10;
   const edgeGlow=(.012+.046*clamp((depth-.58)*2.4)**2)*(L/255);
   const light=(L-112)*.027+contrast*(2.5*grit+1.25*coarse+3.3*fine)+1.4*Math.sin(14*along+f+seed)-4*clamp(1-8*depth);
   let mask=0,lip=0;
   if(!med&&horizontal){
    const n=Math.min(count-1,Math.max(0,Math.floor((X-px)/pitch)));
    const dx=Math.abs(X-px-pitch*(n+.5+.003*Math.sin(n*9+seed+f)));
    const dy=Math.abs(edge-py*(.484+.009*Math.cos(n*3+seed+f)));
    const rad=pitch*(.071+.005*Math.sin(n+f)),ax=dx-pitch*.211+rad,ay=dy-pitch*.17+rad;
    const distance=Math.min(0,Math.max(ax,ay))+Math.hypot(Math.max(0,ax),Math.max(0,ay))-rad+pitch*.0028*coarse;
    const feather=Math.max(.72,pitch*.014);
    mask=smooth(clamp(.5-distance/(2*feather)));
    lip=(1-clamp(Math.abs(distance)/(feather*3.7)))**2*(hole[0]>100?26:12)
   }
   for(let k=0;k<3;k++){
    const local=mono?L:k===0?R:k===1?G:B;
    const tone=base[k]+light+edgeGlow*(local*.58+L*.42)+lip+clamp((depth-.78)*4)*coarse*1.6;
    out[j+k]=tone*(1-mask)+(hole?hole[k]+(L-128)*(hole[k]>90?.22:.015)+grit*1.25:0)*mask
   }
   out[j+3]=255
  }
  ctx.putImageData(img,0,0);c.drawImage(piece,x0,y0)
 }
 c.save();c.setTransform(1,0,0,1,0,0);
 if(vertical){c.translate(hh,0);c.rotate(Math.PI/2)}
 fill(0,0,0,ww,bh);fill(1,0,hh-bh,ww,bh);
 fill(2,0,bh,bw,hh-bh*2);fill(3,ww-bw,bh,bw,hh-bh*2);
 c.restore()
}

function shape(src,s,max){
 const id=s.frame,vertical=src.height>src.width,med=modes[id][1]>=3;
 let w=Math.max(src.width,src.height),h=Math.min(src.width,src.height);
 const ratio=med&&({r645:4/3,r66:1,r67:7/6,r69:1.5})[s.rollRatio];
 if(ratio){if(w/h>ratio)w=h*ratio;else h=w/ratio}
 const width=({thin:.72,normal:1,wide:1.32})[s.edgeSize]||1;
 const count=Math.max(5,Math.round(Math.max(8,4.55*w/h)/width)),pitch=w/count;
 const scan=Object.hasOwn(scanLabels,id);
 const side=scan?(med?h*width*(id==='copy02'?.052:.032):w*.019*width):med?h*width*({ar30:.025,ar32:.031,ar40:.021,ar41:.038}[id]):pitch*.138;
 const band=scan?(med?h*width*.032:w*.148*(.32+.68*width)):med?h*width*({ar30:.034,ar32:.047,ar40:.027,ar41:.042}[id]):pitch*.56;
 const W=w+2*side,H=h+2*band,long=Math.max(W,H);
 // Close a sub-pixel gap at a requested export size, without enlarging small originals.
 const k=max>=900&&max-long>0&&max-long<1?max/long:Math.min(1,max/long);
 return {w,h,W,H,k,vertical,med,side,band,pitch,count,width:Math.max(1,Math.round((vertical?H:W)*k)),height:Math.max(1,Math.round((vertical?W:H)*k))}
}
function draw(target,src,s,info,max){
 const id=s.frame,geom=shape(src,s,max),{w,h,W,H,k,vertical,med,side,band,pitch,count}=geom;
 target.width=geom.width;target.height=geom.height;
 const sx=target.width/(vertical?H:W),sy=target.height/(vertical?W:H);
 const c=target.getContext('2d');
 c.save();c.scale(sx,sy);c.imageSmoothingQuality='high';
 if(vertical){c.translate(H,0);c.rotate(Math.PI/2)}
 c.fillStyle=scanLabels[id]?'#101015':'rgb('+stocks[id][0].join(',')+')';c.fillRect(0,0,W,H);
 if(scanLabels[id])scanBorder(c,id,geom);else surface(c,src,id,geom);
 // A narrow optical spill, sampled from the picture itself.
 const spill=Math.min(h*.009,side*.45),sw=vertical?h:w,sh=vertical?w:h;
 c.save();
 if(vertical){c.translate(side,band+h);c.rotate(-Math.PI/2)}else c.translate(side,band);
 const ox=(src.width-sw)/2,oy=(src.height-sh)/2;
 c.globalCompositeOperation='screen';
 for(let j=0;j<10;j++){
  const e=spill*(1-j*.1);c.globalAlpha=.002+j*.0017;
  c.drawImage(src,ox,oy,sw,1,0,-e,sw,e);
  c.drawImage(src,ox,oy+sh-1,sw,1,0,sh,sw,e);
  c.drawImage(src,ox,oy,1,sh,-e,0,e,sh);
  c.drawImage(src,ox+sw-1,oy,1,sh,sw,0,e,sh);
 }
 c.restore();
 const r=Math.min(h*.007,side*.32);
 c.beginPath();c.roundRect(side,band,w,h,r);c.clip();
 if(vertical){c.translate(side,band+h);c.rotate(-Math.PI/2)}else c.translate(side,band);
 const a=vertical?h:w,b=vertical?w:h;
 c.drawImage(src,(src.width-a)/2,(src.height-b)/2,a,b,0,0,a,b);
 // Very shallow contact shadow at the aperture, no displacement of image detail.
 const fade=Math.min(w,h)*.0034;
 for(const [x,y,dx,dy] of [[0,0,fade,0],[0,0,0,fade],[a,0,-fade,0],[0,b,0,-fade]]){
  const gr=c.createLinearGradient(x,y,x+dx,y+dy);gr.addColorStop(0,'#09070630');gr.addColorStop(1,'#09070600');
  c.fillStyle=gr;c.fillRect(dx?Math.min(x,x+dx):0,dy?Math.min(y,y+dy):0,dx?fade:a,dy?fade:b)
 }
 c.restore();
 return {x:(vertical?band:side)*sx,y:(vertical?side:band)*sy,w:a*sx,h:b*sy}
}
window.Archive={modes,labels,groups,notes,shape,draw,grain,get texture(){return field},scan:id=>scans.get(id),isScan:id=>Object.hasOwn(scanLabels,id),scanBorder,reset(){},get version(){return version}};
})();
