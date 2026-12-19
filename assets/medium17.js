(() => {
 const api=window.Medium={ready:false,draw};
 const img=new Image(),t=document.createElement('canvas');
 t.width=t.height=1254;
 img.onload=()=>{
  t.getContext('2d').drawImage(img,0,0,1254,1254);
  api.ready=true;
  if(window.refreshPassport){refreshPassport();if(sourceImg)requestRender()}
 };
 img.src=window.rollPlate;
 function draw(target,src,s,info,max){
  const mono=s.frame==='rollBW',plate=mono&&api.ready?Rebates.gray(t):t;
  const portrait=src.height>src.width;
  let w=src.width,h=src.height;
  const aspect=({r645:4/3,r66:1,r67:7/6,r69:1.5})[s.rollRatio];
  if(aspect){
   const ratio=portrait?1/aspect:aspect;
   if(w/h>ratio)w=h*ratio;else h=w/ratio;
  }
  const L=portrait?h:w,S=portrait?w:h,u=S/1132;
  const W=L+92*u,H=S+126*u,k=Math.min(1,max/Math.max(W,H));
  target.width=Math.max(1,Math.round((portrait?H:W)*k));target.height=Math.max(1,Math.round((portrait?W:H)*k));
  const c=target.getContext('2d'),sx=target.width/(portrait?H:W),sy=target.height/(portrait?W:H);
  c.save();c.scale(sx,sy);c.imageSmoothingQuality='high';
  c.save();if(portrait){c.translate(H,0);c.rotate(Math.PI/2)}
  c.fillStyle='#131313';c.fillRect(0,0,W,H);
  if(api.ready){
   const mid=520*u;
   for(const [y,dh,Y,D] of [[0,55,0,61*u],[1194,60,H-67*u,67*u]]){
    c.drawImage(plate,0,y,520,dh,0,Y,mid,D);
    c.drawImage(plate,515,y,224,dh,mid-u,Y,W-2*mid+2*u,D);
    c.drawImage(plate,734,y,520,dh,W-mid,Y,mid,D);
   }
   c.drawImage(plate,0,55,41,1140,0,59*u,47*u,S+3*u);
   c.drawImage(plate,1213,55,41,1140,W-47*u,59*u,47*u,S+3*u);
  }
  c.restore();
  const x=(portrait?66:46)*u,y=(portrait?46:60)*u;
  c.drawImage(src,(src.width-w)/2,(src.height-h)/2,w,h,x,y,w,h);c.restore();
  return {x:x*sx,y:y*sy,w:w*sx,h:h*sy}
 }
})();
