// Дополнительный цветовой слой. Координаты масок нормированы по кадру.
(()=>{
'use strict';
const profiles={
 'Нейтральная':{},
 '64 Север':{temp:-11,contrast:13,sat:-14,blue:4,shadow:-6},
 '100 Молоко':{temp:-3,contrast:-10,sat:-23,ev:17,shadow:10},
 '200 Декабрь':{temp:-15,sat:-37,ev:8,highlight:7},
 '400 Блок':{temp:-5,contrast:18,sat:-55,density:40,shadow:-9},
 '800 Ночь':{temp:-18,blue:12,ev:-24,shadow:-15,red:8,density:62},
 'ИК-1':{ir:96,contrast:17,sat:-42},
 'Р-3':{red:32,green:-6,blue:-4,contrast:9},
 'Архив':{age:62,contrast:-10,shadow:7,sat:-18},
 '1991':{age:28,temp:-9,green:-6,sat:-35,contrast:6},
 'Сон':{shadow:16,ev:15,contrast:-22,temp:-7,sat:-24,bloom:45}
};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function response(p={}){
 const gain=2**((p.ev||0)/100),sat=1+(p.sat||0)/100,age=(p.age||0)*.01;
 const channels=['red','green','blue'].map((key,k)=>{
  const t=new Float32Array(4097),bias=[1,0,-1][k]*(p.temp||0)*.8;
  const power=2**(-((p[key+'Curve']||0)/100));
  for(let i=0;i<=4096;i++){
   let x=i/4096*gain*(1+(p[key]||0)*.01);
   x=Math.pow(x,power);
   x+=((p.contrast||0)*.01)*(x-.5)*4*clamp(x)*(1-clamp(x));
   const shift=(p.shift||0)*[1,-.22,-1][k]*(x-.5);
   t[i]=x*255*(1-age*[.09,.14,.22][k])+age*[22,21,19][k]+bias+shift+
    (p.shadow||0)*Math.max(0,1-x)**2+(p.highlight||0)*x*x;
  }
  return t
 });
 function read(t,v){const u=clamp(v*4096/255,0,4095.99999),i=u|0;return t[i]+(u-i)*(t[i+1]-t[i])}
 return (d,i,m)=>{
  let r=d[i],g=d[i+1],b=d[i+2];
  if(p.ir){
   const green=clamp((g-Math.max(r,b)*.83)/56),sky=clamp((b-r)/92);
   const f=p.ir*.01;
   r+=f*((254-r)*green-r*sky*.4);g+=f*((254-g)*green-g*sky*.5);b+=f*((254-b)*green-b*sky*.68)
  }
  if(p.falseColor){const f=p.falseColor*.01;[r,g,b]=[r+(g-r)*f,g+(b-g)*f,b+(r-b)*f]}
  const ortho=(p.ortho||0)/100,y=(1-ortho)*(.2126*r+.7152*g+.0722*b)+ortho*(.11*r+.63*g+.26*b),s=sat*(1-ortho);
  const tone=((p.tone||0)*(y/127.5-1));
  d[i]+=m*(read(channels[0],y+(r-y)*s)+tone-d[i]);
  d[i+1]+=m*(read(channels[1],y+(g-y)*s)-d[i+1]);
  d[i+2]+=m*(read(channels[2],y+(b-y)*s)-tone-d[i+2])
 }
}
// Мастер TIFF обрабатывается полосами в отдельном потоке.
function strip(raw,ch,lut,n,map,apply){
 const len=raw.length/ch,buf=new Float32Array(len*4),out=new Uint16Array(len*3);
 for(let i=0;i<len;i++)for(let k=0;k<3;k++)buf[i*4+k]=raw[i*ch+k]/(raw.BYTES_PER_ELEMENT===2?257:1);
 apply(lut,n,buf,len,null,1);
 for(let i=0;i<len;i++){
  if(map)map(buf,i*4,1);
  for(let k=0;k<3;k++)out[i*3+k]=Math.round(clamp(buf[i*4+k],0,255)*257)
 }
 return out
}
async function master(img){
 const C=FilmEngine.Core.prepareColor(state,filmDatabase,FILM_COLOR_SCIENCE),n=65;
 const lut=FilmEngine.Lut.bake(C,n),film=state.studio?.film,apply=FilmEngine.Lut.apply;
 const parts=[encodeTiff(img,true)],{width:w,height:h}=img;
 let worker,url,c;
 if(!img.raw16){const cv=document.createElement('canvas');cv.width=w;cv.height=128;c=cv.getContext('2d',{willReadFrequently:true})}
 try{
  const script='const clamp='+clamp+';'+response+';'+strip+';'+apply+
   ';let cfg,map;onmessage=e=>{if(e.data.lut){cfg=e.data;map=response(cfg.film);return}const a=strip(e.data,cfg.ch,cfg.lut,cfg.n,map,apply);postMessage(a,[a.buffer])}';
  const ch=img.raw16?.ch||4;
  try{url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));worker=new Worker(url);worker.postMessage({lut,ch,n,film})}catch{worker=null}
  const map=response(film);
  for(let y=0;y<h;y+=128){
   const rows=Math.min(128,h-y);
   if(c)c.drawImage(img,0,y,w,rows,0,0,w,rows);
   const raw=c?c.getImageData(0,0,w,rows).data:img.raw16.src.slice(y*w*ch,(y+rows)*w*ch);
   let result;
   if(worker)try{result=await new Promise((ok,no)=>{const timeout=setTimeout(no,15000);worker.onmessage=e=>{clearTimeout(timeout);ok(e.data)};worker.onerror=no;worker.postMessage(raw)})}
   catch{worker.terminate();worker=null}
   if(!result){result=strip(raw,ch,lut,n,map,apply);await new Promise(r=>setTimeout(r,0))}
   parts.push(result);setExportStatus('TIFF 16  /  '+Math.round(100*(y+rows)/h)+'%')
  }
  return new Blob(parts,{type:'image/tiff'})
 }finally{worker?.terminate();if(url)URL.revokeObjectURL(url)}
}
let gl,program,skip=false;
function gpu(lut,n,data,w,h){
 if(skip||w*h<200000||w*h>4000000)return false;
 try{
  if(!gl){
   gl=document.createElement('canvas').getContext('webgl2',{antialias:false,depth:false,preserveDrawingBuffer:true});
   if(!gl)throw Error('WebGL2');
   program=gl.createProgram();
   function shader(type,src){
    const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s)
   }
   shader(gl.VERTEX_SHADER,'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}');
   shader(gl.FRAGMENT_SHADER,`precision highp float;
    uniform highp sampler3D cube;uniform highp sampler2D src;
    out vec4 result;
    vec3 sampleAt(ivec3 p){return texelFetch(cube,p,0).rgb;}
    void main(){
     vec4 v=texelFetch(src,ivec2(gl_FragCoord.xy),0);
     vec3 pos=v.rgb*float(textureSize(cube,0).x-1);
     ivec3 p=min(ivec3(pos),textureSize(cube,0)-2);
     vec3 f=pos-vec3(p);
     int a=f.x>=f.y?(f.x>=f.z?0:2):(f.y>=f.z?1:2);
     int b=f.x<f.y?(f.x<f.z?0:2):(f.y<f.z?1:2);
     int c=3-a-b;ivec3 u=p;u[a]++;ivec3 t=u;t[c]++;
     result=vec4(((1.-f[a])*sampleAt(p)+(f[a]-f[c])*sampleAt(u)+(f[c]-f[b])*sampleAt(t)+f[b]*sampleAt(p+1))/255.,v.a);
    }`);
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
   gl.useProgram(program);gl.disable(gl.DITHER);
   for(const [i,target] of [gl.TEXTURE_2D,gl.TEXTURE_3D].entries()){
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(target,gl.createTexture());
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(target,key,gl.NEAREST);
    gl.uniform1i(gl.getUniformLocation(program,i?'cube':'src'),i)
   }
  }
  if(gl.isContextLost())return false;
  if(gl.canvas.width!==w)gl.canvas.width=w;if(gl.canvas.height!==h)gl.canvas.height=h;
  gl.viewport(0,0,w,h);gl.activeTexture(gl.TEXTURE1);
  gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA32F,n,n,n,0,gl.RGBA,gl.FLOAT,lut);
  gl.activeTexture(gl.TEXTURE0);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(data.buffer));
  gl.drawArrays(gl.TRIANGLES,0,3);
  const temp=new Uint8Array(data.length);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,temp);
  if(gl.getError()||gl.isContextLost())throw Error('WebGL read');
  data.set(temp);return true
 }catch(e){skip=true;console.warn('LUT CPU',e);return false}
}
window.Optics={profiles,response,master,gpu,clamp}
})();
