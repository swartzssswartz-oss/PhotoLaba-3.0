// Баланс на входе, цвет отпечатка и локальные операции. Этот модуль
// устанавливается и в окне, и в выделенном потоке предпросмотра.
filmModule(function(root) {
  'use strict';
  const E = root.FilmEngine;
  const PI = Math.PI;
  const clamp = (v,lo=0,hi=1) => Math.min(hi, Math.max(lo,v));
  const turn = v => v - Math.floor(v);
  const luma = (r,g,b) => .2126*r + .7152*g + .0722*b;
  function smooth(a,b,x) {
    const t = clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  }
  const mix = (a,b,t) => a+(b-a)*t;
  function polar(r,g,b) {
    const max = Math.max(r,g,b), min = Math.min(r,g,b);
    const d = max-min;
    if (d < 1e-7) return [0,0];
    const h = max===r ? (g-b)/d : max===g ? 2+(b-r)/d : 4+(r-g)/d;
    return [turn(h/6), d/max];
  }
  function spectrum(h) {
    const k = turn(h)*6;
    return [clamp(Math.abs(k-3)-1),clamp(2-Math.abs(k-2)),clamp(2-Math.abs(k-4))];
  }
  function chroma(h) {
    const c=spectrum(h), y=luma(...c);
    return [c[0]-y,c[1]-y,c[2]-y];
  }
  function neutral(rgb) {
    const mean = luma(...rgb);
    return rgb.map(v=>clamp(mean/Math.max(v,1),.35,2.9));
  }
  // Оценка белого на слабо окрашенных пикселях без провалов и клиппинга.
  function autoWhite(data) {
    const sum=[0,0,0];
    let total=0;
    for(let i=0;i<data.length;i+=4){
      const r=data[i],g=data[i+1],b=data[i+2];
      const max=Math.max(r,g,b), min=Math.min(r,g,b);
      if (!data[i+3] || min<18 || max>247) continue;
      const w=(max/255)*Math.pow(1-(max-min)/max,4);
      total+=w;
      sum[0]+=w*r; sum[1]+=w*g; sum[2]+=w*b;
    }
    return total>0 ? neutral(sum.map(v=>v/total)) : null;
  }

  // Цветность планковского излучателя в xy, преобразование XYZ в линейный sRGB.
  // Шкала относительна к уже проявленному источнику, опорная точка 6500 K.
  function illuminant(k) {
    const t=1000/clamp(k,2000,15000);
    const x=k<=4000 ? -.2661239*t**3-.234358*t*t+.8776956*t+.17991
      : -3.0258469*t**3+2.1070379*t*t+.2226347*t+.24039;
    const y=k<=2222 ? -1.1063814*x**3-1.3481102*x*x+2.18555832*x-.20219683
      : k<=4000 ? -.9549476*x**3-1.37418593*x*x+2.09137015*x-.16748867
      : 3.081758*x**3-5.8733867*x*x+3.75112997*x-.37001483;
    const X=x/y, Z=(1-x-y)/y;
    return [3.24045*X-1.53714-.49853*Z, -.96927*X+1.87601+.04156*Z,
      .05564*X-.20403+1.05723*Z].map(v=>Math.max(.035,v));
  }
  const D=illuminant(6500);
  const filterHues=[0,0,30,56,120,205];
  const bandHues=[0,30,60,120,180,240,278,320];
  function spectral(h,band) {
    const deg=turn(h)*360;
    let i=0;
    while (i<7 && deg>bandHues[i+1]) i++;
    const t=smooth(bandHues[i],bandHues[i+1]||360,deg);
    return mix(band[i],band[(i+1)%8],t);
  }
  function inputTransform(cfg) {
    const a=cfg?.white||{}, m=cfg?.mono||{};
    const {kelvin=6500,tint=0,warmLow=0,warmHigh=0,protect=0,gain=[1,1,1]}=a;
    const pivot=a.pivot||6500;
    if (!m.enabled && !a.gain && kelvin===pivot && !tint && !warmLow && !warmHigh) return null;
    const wb=illuminant(kelvin),base=pivot===6500?D:illuminant(pivot);
    const gains=wb.map((v,i)=>gain[i]*Math.pow(base[i]/v,1/2.2)*2**(tint*(i===1?-.0025:.0012)));
    const bands=bandHues.map((_,i)=>m['channel'+i]||0);
    const density=m.filter ? (m.strength??45)*.008 : 0;
    const filter=(filterHues[m.filter]||0)/360;
    return (r,g,b)=>{
      const y=luma(r,g,b);
      const warm=(warmLow*(1-smooth(.12,.63,y))+warmHigh*smooth(.4,.96,y))*.0022;
      r*=gains[0]*(1+warm); g*=gains[1]; b*=gains[2]*(1-warm);
      const L=luma(r,g,b);
      const safe=smooth(.68,.99,y)*protect*.01;
      if(safe){
        r=mix(r,L,safe);g=mix(g,L,safe);b=mix(b,L,safe);
      }
      if(m.enabled) {
        const [h,s]=polar(r,g,b);
        const separation=(m.separation||0)*.0015*Math.cos(12*PI*h);
        const exposure=spectral(h,bands)*.013 + density*Math.cos(2*PI*(h-filter)) + separation;
        const mono=L*2**(s*exposure);
        return [mono,mono,mono];
      }
      return [r,g,b];
    };
  }

  // Ломаная с гладкой монотонной интерполяцией. Вход Hue замкнут на 360°.
  function curveValue(points,x,periodic) {
    if(!points?.length)return 0;
    if(points.length===1)return points[0][1];
    const n=points.length;
    x=periodic?turn(x):clamp(x);
    if(!periodic && x<=points[0][0])return points[0][1];
    if(!periodic && x>=points[n-1][0])return points[n-1][1];
    let i=0;
    while(i<n && x>=points[i][0])i++;
    const at=j=>{
      if(!periodic)return points[clamp(j,0,n-1)];
      const p=points[(j+n)%n];
      return [p[0]+Math.floor(j/n),p[1]];
    };
    const a=at(i-2),b=at(i-1),c=at(i),d=at(i+1);
    const width=Math.max(.00001,c[0]-b[0]), t=clamp((x-b[0])/width);
    const slope=(u,v)=>(v[1]-u[1])/Math.max(1e-6,v[0]-u[0]);
    const tangent=(u,v)=>u*v>0 ? 2*u*v/(u+v) : 0;
    const l=tangent(slope(a,b),slope(b,c)), r=tangent(slope(b,c),slope(c,d));
    return mix(b[1],c[1],t*t*(3-2*t)) + width*t*(1-t)*((1-t)*l-t*r);
  }
  function buildCurves(curves) {
    return ['hh','hs','hl','ls','ss','lh'].map(id=>{
      if(!curves?.[id]?.length)return ()=>0;
      const table=Float32Array.from({length:1025},(_,i)=>curveValue(curves[id],i/1024,id[0]==='h'));
      return x=>table[Math.round(clamp(x)*1024)];
    });
  }
  // Сетка в плоскости оттенка и насыщенности. Закреплённая точка
  // подавляет смещение рядом с собой, сохраняя непрерывный переход.
  function warpXY(x,y,warp) {
    const radius=(warp.radius??36)/100;
    let dx=0,dy=0,total=0,lock=1;
    for(const pin of warp.pins||[]) {
      const d=Math.hypot(x-pin.x,y-pin.y)/radius;
      if(pin.lock) {lock*=smooth(0,1,d);continue}
      if(d>=1)continue;
      const w=1-smooth(0,1,d);
      dx+=pin.u*w;dy+=pin.v*w;total+=w;
    }
    const w=lock*smooth(0,.07,Math.hypot(x,y))/Math.max(1,total);
    return [x+dx*w,y+dy*w];
  }

  function stats(data) {
    const count=[0,0,0,0], sum=Array.from(count,()=>[0,0,0,0]);
    for(let i=0;i<data.length;i+=4){
      if(!data[i+3])continue;
      const r=data[i]/255,g=data[i+1]/255,b=data[i+2]/255;
      const y=luma(r,g,b), u=r-y,v=b-y;
      const zone=y<.33?0:y<.68?1:2;
      for(const j of [zone,3]){
        count[j]++;
        sum[j][0]+=y;sum[j][1]+=y*y;sum[j][2]+=u;sum[j][3]+=v;
      }
    }
    const result=sum.map((row,i)=>row.map(x=>x/Math.max(1,count[i])));
    let variance=0;
    for(let i=0;i<data.length;i+=4) {
      if(!data[i+3])continue;
      const r=data[i]/255,b=data[i+2]/255,y=luma(r,data[i+1]/255,b);
      variance+=(r-y-result[3][2])**2+(b-y-result[3][3])**2;
    }
    return {avg:result[3][0],sigma:Math.sqrt(Math.max(.0004,result[3][1]-result[3][0]**2)),
      chroma:Math.sqrt(variance/Math.max(1,count[3])),zones:result.slice(0,3).map((v,i)=>
        (count[i]>count[3]*.005?v:result[3]).slice(2))};
  }
  function referenceMatch(ref){
    if(!ref?.source||!ref.target||!ref.amount)return null;
    const {source:a,target:b,amount,hue=80,contrast=60,saturation=70,
      preserve=65,skin=75,shadows=100,lights=100}=ref;
    const k=clamp(b.sigma/a.sigma,.4,2.5),s=clamp(b.chroma/Math.max(.01,a.chroma),.15,3);
    return (r,g,b0)=>{
      const y=luma(r,g,b0), [h,sat]=polar(r,g,b0);
      const protect=smooth(.0,.2,sat)*(1-smooth(.18,1,Math.abs(h*360-27)/38))*smooth(.04,.2,y);
      const w=amount*.01*(1-skin*.01*protect);
      const t=clamp(3*y-.5,0,2), i=Math.min(1,t|0), f=smooth(0,1,t-i);
      const weight=w*mix([shadows,100,lights][i],[shadows,100,lights][i+1],f)*.01;
      const grade=(d,c)=>{
        const avg=o=>mix(o.zones[i][c],o.zones[i+1][c],f);
        const base=avg(a);
        return d+weight*((avg(b)-base)*hue*.01+(d-base)*(s-1)*saturation*.01);
      };
      const Y=mix(y,(y-a.avg)*k+b.avg,w*contrast*.01*(1-preserve*.01));
      const R=grade(r-y,0), B=grade(b0-y,1);
      return [Y+R,Y-(.2126*R+.0722*B)/.7152,Y+B];
    };
  }
  function wheelWeights(y,grade) {
    const mid=.5+(grade.balance||0)*.002;
    const width=.12+(grade.feather??55)*.0028;
    const a=1-smooth(mid-.24-width,mid-.24+width,y);
    const b=smooth(mid+.24-width,mid+.24+width,y);
    return [a,1-a-b,b,1];
  }
  const wheelNames=['low','mid','high','master'];
  function wheelOffsets(grade) {
    return wheelNames.map(name=>{
      const {x=0,y=0,l=0}=grade[name]||{};
      const c=chroma(Math.atan2(y,x)/(2*PI));
      return c.map(v=>v*Math.hypot(x,y)*.42+l*.003);
    });
  }
  function distance(a,b) {
    return Math.sqrt(.30*(a[0]-b[0])**2+.5*(a[1]-b[1])**2+.2*(a[2]-b[2])**2);
  }
  function rangeWeight(rgb,from,radius){
    return 1-smooth(.02,1,distance(rgb,from)/Math.max(.01,radius));
  }

  function outputTransform(config,input) {
    const {white={},mono={}}=input||{};
    const {grade,curves,warp,chem={},tone={},palette=[],ref}=config||{};
    const match=referenceMatch(ref);
    const vibrance=white.vibrance||0;
    if(!grade && !curves && !warp?.pins?.length && !match && !mono.enabled &&
      !vibrance && !Object.values(chem).some(Boolean) && !Object.values(tone).some(Boolean))return null;
    const wheels=grade && wheelOffsets(grade);
    const [hh,hs,hl,ls,ss,lh]=buildCurves(curves);
    const roll=(tone.roll||0)*.01, toe=(tone.depth||0)*.0017;
    const lowTint=chroma((mono.shadowHue??216)/360),highTint=chroma((mono.lightHue??42)/360);
    const filters=[chem.cyan,chem.magenta,chem.yellow].map(v=>2**(-(v||0)*.006));
    const dyes=[chem.dye0,chem.dye1,chem.dye2].map(v=>2**((v||0)*.004));
    return (r,g,b)=>{
      let y=luma(r,g,b);
      if(mono.enabled) {
        const contrast=2**(((mono.grade??2)-2)*.29);
        const m=clamp((y-.5)*contrast+.5);
        const l=(1-smooth(.1,.64,m))*(mono.shadow||0)*.003;
        const h=smooth(.36,.94,m)*(mono.light||0)*.003;
        r=m+lowTint[0]*l+highTint[0]*h;
        g=m+lowTint[1]*l+highTint[1]*h;
        b=m+lowTint[2]*l+highTint[2]*h;
      }
      if(match)[r,g,b]=match(r,g,b);
      y=luma(r,g,b);
      const [h,s]=polar(r,g,b);
      const guard=smooth(.005,.085,s);
      let hue=h+(hh(h)+lh(y))*.25, sat=1+hs(h)*guard+ls(y)+ss(s);
      if(warp?.pins?.length && guard) {
        const [x1,y1]=warpXY(s*Math.cos(2*PI*h),s*Math.sin(2*PI*h),warp);
        hue+=Math.atan2(y1,x1)/(2*PI)-h;
        sat*=clamp(Math.hypot(x1,y1)/s,0,4);
      }
      sat*=1+vibrance*.012*(1-s)**1.45;
      sat*=1-(chem.highDesat||0)*.01*smooth(.52,.96,y);
      sat*=1+(chem.shadowChroma||0)*.01*(1-smooth(.06,.52,y));
      sat=Math.max(0,sat);
      const density=(chem.density||0)*.01;
      sat*=1+density*.35;
      const bypass=(chem.bleach||0)*.01;
      sat*=1-bypass*.78;
      const light=y+hl(h)*guard*.36-s*density*.15+(.5-y)*(-.47*bypass);
      if(hue!==h){
        const c=chroma(hue), d=(Math.max(r,g,b)-Math.min(r,g,b))*sat;
        r=light+c[0]*d;g=light+c[1]*d;b=light+c[2]*d;
      }else{
        r=light+(r-y)*sat;g=light+(g-y)*sat;b=light+(b-y)*sat;
      }
      if(grade) {
        const weights=wheelWeights(y,grade);
        for(let j=0;j<4;j++) {
          const a=weights[j], c=wheels[j];
          r+=c[0]*a;g+=c[1]*a;b+=c[2]*a;
        }
      }
      const paper=(chem.paper||0)*.00085*smooth(.36,1,y);
      r=1-(1-r*filters[0])*dyes[0]+paper;
      g=1-(1-g*filters[1])*dyes[1]+paper*.33;
      b=1-(1-b*filters[2])*dyes[2]-paper;
      // Сжимаем света до ограничения по каналам, оставляя запас под блики.
      const Y=luma(r,g,b), low=(tone.shadows||0)*.0019;
      let out=Y+(low-toe)*(1-smooth(0,.52,Y)) - (tone.highlights||0)*.0018*smooth(.45,.98,Y);
      const knee=.96-.35*roll;
      if(roll && out>knee)out=mix(out,knee+(1-knee)*(1-Math.exp(-(out-knee)/(1-knee))),roll);
      const max=Math.max(r,g,b)-Y, min=Y-Math.min(r,g,b);
      const available=Math.min((1-clamp(out))/Math.max(1e-6,max),clamp(out)/Math.max(1e-6,min));
      const ceiling=available<1.2 ? Math.min(1,available*(1-.12*smooth(1.2,.6,available))) : 1;
      const factor=mix(1,ceiling,(tone.protect||0)*.01);
      return [out+(r-Y)*factor,out+(g-Y)*factor,out+(b-Y)*factor];
    };
  }
  const caches={};
  function table(stage,key,transform,quick) {
    if (!transform) return null;
    const size=quick?17:41;
    const cached=caches[stage];
    if (cached?.size===size&&cached.key===key)return cached;
    const data=new Float32Array(4*size**3);
    const step=1/(size-1);
    let i=0;
    for(let b=0;b<size;b++) for(let g=0;g<size;g++) for(let r=0;r<size;r++){
      const p=transform(r*step,g*step,b*step);
      data[i++]=255*clamp(p[0]);data[i++]=255*clamp(p[1]);data[i++]=255*clamp(p[2]);data[i++]=255;
    }
    return caches[stage]={data,size,key};
  }
  function mapColors(data,lut) {
    if(lut)E.Lut.apply(lut.data,lut.size,data,data.length/4,null,1);
  }
  function before(data,settings,draft=false) {
    const cfg=settings.labInput;
    if(!cfg)return;
    mapColors(data,table('input',JSON.stringify(cfg),inputTransform(cfg),draft));
  }
  function geometry(settings) {
    return JSON.stringify([settings.cropRect||null,settings.rotation||0,settings.lensDistortion||0,
      settings.lensVertical||0,settings.lensHorizontal||0]);
  }
  function hasAreas(settings) {
    return settings.xAreas?.layers?.length>0 && settings.xAreas.key===geometry(settings);
  }

  // Растеризация мазков в координатах снимка. Отрезки непрерывны
  // даже при редких событиях указателя на медленных телефонах.
  function paintStroke(dst,w,h,part) {
    const path=part.points, radius=Math.max(1,part.radius*.01*Math.min(w,h));
    const center=clamp(1-part.softness*.01,0,.995);
    for(let i=0;i<path.length;i++){
      const a=path[Math.max(0,i-1)],b=path[i];
      const x=a[0]*w,y=a[1]*h, dx=b[0]*w-x,dy=b[1]*h-y;
      const x0=Math.max(0,Math.floor(Math.min(x,x+dx)-radius)), x1=Math.min(w,Math.ceil(Math.max(x,x+dx)+radius));
      const y0=Math.max(0,Math.floor(Math.min(y,y+dy)-radius)), y1=Math.min(h,Math.ceil(Math.max(y,y+dy)+radius));
      const den=dx*dx+dy*dy||1;
      for(let j=y0;j<y1;j++)for(let k=x0;k<x1;k++){
        const u=k+.5-x, v=j+.5-y;
        const t=clamp((u*dx+v*dy)/den);
        const d=Math.sqrt((u-t*dx)**2+(v-t*dy)**2)/radius;
        const pos=j*w+k;
        dst[pos]=Math.max(dst[pos],255*(1-smooth(center,1,d)));
      }
    }
  }
  function mask(layer,data,w,h) {
    const target=new Uint8ClampedArray(w*h);
    let brush=null;
    layer.parts.forEach((p,index)=>{
      const paint=p.type==='brush', [ax,ay]=p.points[0], [bx,by]=p.points.at(-1);
      const x=ax*w,y=ay*h,dx=bx*w-x,dy=by*h-y;
      const length=Math.max(1,dx*dx+dy*dy);
      const [r,g,b]=p.rgb||[0,0,0];
      const width=(p.range??28)*.01, edge=clamp((p.softness??60)*.01,.01,1);
      if(paint){
        brush??=new Uint8ClampedArray(w*h);
        brush.fill(0);
        paintStroke(brush,w,h,p);
      }
      for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i++){
        const u=k+.5-x,v=j+.5-y, pos=i*4;
        let f;
        if(paint) f=brush[i]/255;
        else if(p.type==='line') f=smooth(.5-.5*edge,.5+.5*edge,(u*dx+v*dy)/length);
        else if(p.type==='radial') f=1-smooth(1-edge,1,Math.sqrt((u*u+v*v)/length));
        else {
          const R=data[pos]-r,G=data[pos+1]-g,B=data[pos+2]-b;
          const d=p.type==='luma'?Math.abs(luma(R,G,B)):Math.sqrt(.3*R*R+.5*G*G+.2*B*B);
          f=1-smooth(1-edge,1,d/(255*width));
        }
        const old=target[i]/255;
        target[i]=255*(!index?f:p.op==='cut'?old*(1-f):p.op==='intersect'?old*f:Math.max(old,f));
      }
    });
    if(layer.invert&&layer.parts.length)for(let i=0;i<target.length;i++)target[i]=255-target[i];
    return target;
  }

  // Разделимый скользящий фильтр. Память ограничена одной плоскостью света.
  function blur(data,w,h,radius) {
    const plane=new Uint8ClampedArray(w*h);
    const line=new Uint8ClampedArray(Math.max(w,h));
    const r=Math.max(1,Math.round(radius*Math.min(w,h)));
    function sweep(n,offset,stride) {
      let sum=0;
      for(let i=-r;i<=r;i++)sum+=line[clamp(i,0,n-1)];
      for(let i=0;i<n;i++){
        plane[offset+i*stride]=sum/(2*r+1);
        sum+=line[Math.min(n-1,i+r+1)]-line[Math.max(0,i-r)];
      }
    }
    for(let j=0;j<h;j++){
      for(let x=0,i=j*w*4;x<w;x++,i+=4)line[x]=luma(data[i],data[i+1],data[i+2]);
      sweep(w,j*w,1);
    }
    for(let x=0;x<w;x++){
      for(let j=0;j<h;j++)line[j]=plane[j*w+x];
      sweep(h,x,w);
    }
    return plane;
  }
  function local(data,w,h,p,alpha) {
    const {exposure=0,contrast=0,temp=0,sat=0,detail=0,tone=0,hue=220}=p;
    if(!exposure&&!contrast&&!temp&&!sat&&!detail&&!tone)return;
    const gain=2**(exposure/220), weight=contrast*.008;
    const color=chroma(hue/360).map(v=>v*tone*.94);
    const base=detail?blur(data,w,h,alpha ? .003 : .022):null;
    for(let j=0,i=0;j<w*h;j++,i+=4) {
      const a=alpha?alpha[j]/255:1;
      if(!a)continue;
      const r=data[i],g=data[i+1],b=data[i+2],y=luma(r,g,b);
      const light=(y-118)*weight+(base?(y-base[j])*detail*.017:0);
      const s=sat*.01;
      data[i]=mix(r,(r+light+(r-y)*s+temp*.57+color[0])*gain,a);
      data[i+1]=mix(g,(g+light+(g-y)*s+color[1])*gain,a);
      data[i+2]=mix(b,(b+light+(b-y)*s-temp*.57+color[2])*gain,a);
    }
  }
  function apply(data,w,h,settings,quick=false,inspect=-1) {
    const cfg=settings.xColor, input=settings.labInput;
    const transform=outputTransform(cfg,input);
    if(transform)mapColors(data,table('output',JSON.stringify([cfg,input]),transform,quick));
    if(cfg?.tone?.local)local(data,w,h,{detail:cfg.tone.local});
    // Подбор по тому же цвету, что виден под пипеткой, даже после тонирования.
    if(cfg?.palette?.length) {
      const replacements=cfg.palette.map(p=>({...p,src:p.from.map(x=>x/255),dst:p.to.map(x=>x/255)}));
      for(let i=0;i<data.length;i+=4) {
        const original=[data[i]/255,data[i+1]/255,data[i+2]/255];
        let r=0,g=0,b=0,sum=0;
        for(const p of replacements){
          const w=rangeWeight(original,p.src,p.radius*.01)*p.strength*.01;
          r+=(p.dst[0]-p.src[0])*w;
          g+=(p.dst[1]-p.src[1])*w;
          b+=(p.dst[2]-p.src[2])*w;
          sum+=w;
        }
        const k=255/Math.max(1,sum);
        data[i]=clamp(data[i]+r*k,0,255);
        data[i+1]=clamp(data[i+1]+g*k,0,255);
        data[i+2]=clamp(data[i+2]+b*k,0,255);
      }
    }
    let selection=null;
    if(hasAreas(settings)) {
      settings.xAreas.layers.forEach((layer,i)=>{
        if(!layer.parts.length || (layer.hidden&&i!==inspect))return;
        const alpha=mask(layer,data,w,h);
        if(i===inspect)selection=alpha;
        if(!layer.hidden)local(data,w,h,layer,alpha);
      });
    }
    return selection;
  }
  function render(ctx,w,h,settings,quick=false) {
    if(!settings.xColor&&!settings.labInput?.mono?.enabled&&!settings.labInput?.white?.vibrance&&!hasAreas(settings))return;
    const image=ctx.getImageData(0,0,w,h);
    apply(image.data,w,h,settings,quick);
    ctx.putImageData(image,0,0);
  }
  // sRGB D65 → CIE Lab. Цветовые кластеры и контрольные точки используют одну шкалу.
  function lab(rgb){
    const [r,g,b]=rgb.map(v=>v<=10.31475?v/3294.6:((v/255+.055)/1.055)**2.4);
    const f=t=>t>216/24389?Math.cbrt(t):841*t/108+4/29;
    const X=f((.4124564*r+.3575761*g+.1804375*b)/.95047);
    const Y=f(.2126729*r+.7151522*g+.072175*b);
    const Z=f((.0193339*r+.119192*g+.9503041*b)/1.08883);
    return [116*Y-16,500*(X-Y),200*(Y-Z)];
  }
  function palette(data,n) {
    const bins=new Map();
    let total=0;
    for(let i=0;i<data.length;i+=4) {
      if(!data[i+3])continue;
      const r=data[i],g=data[i+1],b=data[i+2];
      const key=(r>>3)*1024+(g>>3)*32+(b>>3);
      if(!bins.has(key))bins.set(key,[0,0,0,0]);
      const row=bins.get(key);
      row[0]+=r;row[1]+=g;row[2]+=b;row[3]++;total++;
    }
    const points=Array.from(bins.values(),v=>{
      const rgb=v.slice(0,3).map(x=>x/v[3]);
      return {rgb,lab:lab(rgb),n:v[3],d:Infinity};
    }).sort((a,b)=>b.n-a.n);
    if(!points.length)return [];
    const centers=[];
    const dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
    let winner=points[0];
    while(centers.length<n){
      const c=winner.lab;
      centers.push(c);
      let best=0;
      for(const p of points){
        p.d=Math.min(p.d,dist(c,p.lab));
        const score=p.d*Math.sqrt(p.n);
        if(score>best){best=score;winner=p}
      }
      if(best===0)break;
    }
    let groups;
    for(let pass=0;pass<8;pass++){
      groups=centers.map(()=>[0,0,0,0]);
      for(const p of points) {
        let best=Infinity, index=0;
        for(let j=0;j<centers.length;j++){
          const d=dist(centers[j],p.lab);
          if(d<best){best=d;index=j}
        }
        const group=groups[index];
        for(let j=0;j<3;j++)group[j]+=p.rgb[j]*p.n;
        group[3]+=p.n;
      }
      groups.forEach((row,i)=>{
        if(row[3])centers[i]=lab(row.slice(0,3).map(v=>v/row[3]));
      });
    }
    return groups.filter(row=>row[3]).sort((a,b)=>b[3]-a[3])
      .map(row=>({rgb:row.slice(0,3).map(v=>Math.round(v/row[3])),share:row[3]/total}));
  }
  E.ColorLab={before,apply,render,local,mask,geometry,hasAreas,autoWhite,neutral,stats,palette,
    lab,polar,spectrum,curveValue,warpXY,rangeWeight,luma,clamp,turn,wheelNames,inputTransform,outputTransform};
});
