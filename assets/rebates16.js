(()=>{
 const make=(w,h)=>{const t=document.createElement('canvas');t.width=w;t.height=h;return t};
 const cache=new WeakMap();
 function gray(texture){
  if(!texture)return texture;
  if(cache.has(texture))return cache.get(texture);
  const t=make(texture.width,texture.height),c=t.getContext('2d');
  c.drawImage(texture,0,0);
  const p=c.getImageData(0,0,t.width,t.height),d=p.data;
  for(let i=0;i<d.length;i+=4)d[i]=d[i+1]=d[i+2]=d[i]*.27+d[i+1]*.62+d[i+2]*.11;
  c.putImageData(p,0,0);cache.set(texture,t);return t;
 }
 function tone(color){
  if(!/^#[a-f0-9]{6,8}$/i.test(color))return color;
  const n=parseInt(color.slice(1,7),16);
  const v=Math.round((n>>16)*.27+((n>>8)&255)*.62+(n&255)*.11).toString(16).padStart(2,'0');
  return '#'+v.repeat(3)+color.slice(7)
 }
 window.Rebates={gray,tone};
})();