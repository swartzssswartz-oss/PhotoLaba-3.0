(() => {
 const melt=new Image(),fx=window.Emulsion={};
 melt.onload=()=>{
  const plate=document.createElement('canvas');
  plate.width=1536;plate.height=1024;
  const c=plate.getContext('2d');
  c.drawImage(melt,0,0);
  const pixels=c.getImageData(0,0,1536,1024),d=pixels.data;
  // Keep dark folds and bubbles inside the damaged area.
  for(let y=0;y<1024;y++){
   let edge=1536;
   for(let x=1110;x<1536;x++){
    const i=(y*1536+x)*4;
    if(d[i]>54&&d[i+4]>36){edge=x;break}
   }
   for(let x=0;x<1536;x++){
    const i=(y*1536+x)*4;
    d[i+3]=Math.min(255,Math.max(0,(d[i]-6)*4,(x-edge)*4));
   }
  }
  c.putImageData(pixels,0,0);fx.plate=plate;
  if(window.refreshPassport){refreshPassport();if(sourceImg)requestRender()}
 };
 melt.src=window.meltPlate;
 function glow(c,x,y,w,h,color,a){
  c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha=a;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color);g.addColorStop(.48,color+'77');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
 }
 fx.draw=(target,src,s,info,max)=>{
  const tail=s.frame==='tail',burn=s.frame==='melt',v=!burn&&src.height>src.width;
  const w=v?src.height:src.width,h=v?src.width:src.height;
  const p=Math.min(w,h),a=(s.fxPower??55)/100;
  const side=tail?p*.23:0,rail=tail?p*.036:0,W=w+side,H=h+2*rail,k=Math.min(1,max/Math.max(W,H));
  target.width=Math.max(1,Math.round((v?H:W)*k));target.height=Math.max(1,Math.round((v?W:H)*k));
  const c=target.getContext('2d'),b={x:rail*k,y:rail*k,w:src.width*k,h:src.height*k};
  c.save();c.scale(k,k);c.fillStyle=(s.monoFx?Rebates.tone('#060816'):'#060816');c.fillRect(0,0,target.width/k,target.height/k);
  c.drawImage(src,rail,rail,src.width,src.height);
  if(burn){
   const pos=s.burnCorner||'br';
   if(pos.endsWith('l')){c.translate(w,0);c.scale(-1,1)}
   if(pos.startsWith('t')){c.translate(0,h);c.scale(1,-1)}
   const size=p*(.53+.59*a);
   if(a&&fx.plate){
    c.globalCompositeOperation='screen';
    glow(c,w-.12*size,h-.27*size,.46*size,.56*size,(s.monoFx?Rebates.tone('#c02c09'):'#c02c09'),a*.62);
    c.globalCompositeOperation='source-over';c.globalAlpha=Math.min(1,a*2.25);
    c.drawImage(s.monoFx?Rebates.gray(fx.plate):fx.plate,w-size*1.5,h-size,size*1.5,size);
   }
   c.restore();return b;
  }
  if(v){c.translate(H,0);c.rotate(Math.PI/2)}
  const n=info.num||'17A';
  if(tail){
   c.fillStyle=(s.monoFx?Rebates.tone('#02040b'):'#02040b');c.fillRect(w,0,side,H);
   c.fillStyle=(s.monoFx?Rebates.tone('#10214e'):'#10214e');c.globalAlpha=.25*a;c.fillRect(0,0,w,H);c.globalAlpha=1;
   c.globalCompositeOperation='screen';
   glow(c,W,H*.28,side*1.08,H*.78,(s.monoFx?Rebates.tone('#163a86'):'#163a86'),.55);
   glow(c,w,H*.88,p*.22,p*.59,(s.monoFx?Rebates.tone('#1648e8'):'#1648e8'),a);
   glow(c,w+side*.73,H*.13,p*.13,p*.105,(s.monoFx?Rebates.tone('#ff2136'):'#ff2136'),a);
   glow(c,W*.73,rail,p*.64,p*.045,(s.monoFx?Rebates.tone('#f80013'):'#f80013'),a);
   glow(c,w,rail,p*.2,p*.027,(s.monoFx?Rebates.tone('#ff5322'):'#ff5322'),a);
   c.globalCompositeOperation='source-over';
   c.fillStyle=(s.monoFx?Rebates.tone('#04040a'):'#04040a');c.fillRect(0,0,W,rail);c.fillRect(0,H-rail,W,rail);
   c.fillRect(w-.003*p,0,.009*p,H);
   c.fillStyle=(s.monoFx?Rebates.tone('#e5cb83'):'#e5cb83');c.font='bold '+p*.017+'px monospace';
   for(const y of [rail*.72,H-rail*.26]){
    c.fillText('SVEMA  200',p*.04,y);c.fillText('▶ '+n,w-p*.14,y);c.fillText('135',w+p*.08,y);
   }
  }else{
   const pitch=W/11,unit=Math.min(pitch*.46,p*.065);
   c.globalCompositeOperation='screen';
   glow(c,W*.21,H*.18,W*.55,H*.92,(s.monoFx?Rebates.tone('#0084b9'):'#0084b9'),a*.87);
   glow(c,W*.75,H*.64,W*.58,H*.65,(s.monoFx?Rebates.tone('#7725b6'):'#7725b6'),a*.8);
   glow(c,W*.43,H*.62,W*.12,H*.53,(s.monoFx?Rebates.tone('#ff4254'):'#ff4254'),a*.63);
   glow(c,W*.31,H*.53,W*.071,H*.39,(s.monoFx?Rebates.tone('#f7a055'):'#f7a055'),a*.64);
   glow(c,W*.56,H*.22,W*.15,H*.65,(s.monoFx?Rebates.tone('#00cbb7'):'#00cbb7'),a*.5);
   c.globalCompositeOperation='source-over';
   for(const bottom of [false,true]){
    c.save();if(bottom){c.translate(W,H);c.rotate(Math.PI)}
    const g=c.createLinearGradient(0,0,0,unit*2.1);
    g.addColorStop(0,(s.monoFx?Rebates.tone('#ffdb94'):'#ffdb94'));g.addColorStop(.12,(s.monoFx?Rebates.tone('#f26f45aa'):'#f26f45aa'));g.addColorStop(.68,(s.monoFx?Rebates.tone('#13438c55'):'#13438c55'));g.addColorStop(1,(s.monoFx?Rebates.tone('#16529900'):'#16529900'));
    c.globalAlpha=.28+.72*a;c.fillStyle=g;c.fillRect(0,0,W,unit*2.1);
    c.globalAlpha=1;c.shadowColor=bottom?(s.monoFx?Rebates.tone('#ff6b31'):'#ff6b31'):(s.monoFx?Rebates.tone('#5bcfee'):'#5bcfee');c.shadowBlur=unit*k*.22;
    for(let j=0;j<11;j++){
     c.beginPath();c.roundRect((j+.5)*pitch-unit*.45,unit*.58,unit*.9,unit*1.18,unit*.21);
     c.fillStyle=(s.monoFx?Rebates.tone('#03050a'):'#03050a');c.fill();
    }
    c.shadowBlur=0;c.font='bold '+unit*.46+'px monospace';c.fillStyle=(s.monoFx?Rebates.tone('#fff0c6'):'#fff0c6');
    if(!bottom){c.fillText('200-8   SVEMA',W*.09,unit*.44);c.fillText(n+'   SVEMA  200',W*.66,unit*.44)}
    else{
     c.translate(W,unit*.5);c.rotate(Math.PI);
     for(let j=0;j<116;j++)if(j%29<22)c.fillRect(j*W/116,0,W/240,unit*(j%3?.41:.67));
     c.fillText(n,W*.196,unit*.44);c.fillText('18',W*.452,unit*.44);
    }
    c.restore();
   }
   const d=unit*1.86*k;
   if(v){b.x=d;b.w-=2*d}else{b.y=d;b.h-=2*d}
  }
  c.restore();return b;
 };
})();
