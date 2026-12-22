const labDesktop = matchMedia('(min-width: 901px) and (min-aspect-ratio: 1/1) and (hover: hover), (min-width: 1100px) and (min-aspect-ratio: 1/1) and (pointer: none)');
(() => {
  'use strict';
  const home = document.getElementById('landingPage');
  const photo = home.querySelector('.lab-photo');
  const zine = home.querySelector('.lab-zine');
  const expand = document.getElementById('posterExpand');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = (parent, tag, props) => {
    const item = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k,v] of Object.entries(props)) item.setAttribute(k, v);
    parent.append(item);
    return item;
  };

  // A flat strip is projected onto a shallow wave. Frames, emulsion and
  // perforations share one coordinate system as the strip advances.
  const strip = photo.querySelector('.negative');
  const sun = photo.querySelector('.sun');
  const glint = photo.querySelector('#labGlint');
  const base = strip.querySelector('#labNegative');
  const stock = photo.querySelector('.exposures');
  const frames = [-1,0,1].map(i=>{
    const edge = svg(stock,'path',{fill:'#0c0c0d'});
    const disc = svg(stock,'path',{fill:'url(#labSilver)'});
    const label = svg(stock,'text',{fill:'#111','font-family':'Consolas,monospace','font-size':8,'font-weight':700});
    label.textContent='СВЕМА   •   '+(i+6)+'А';
    return {i,edge,disc,label};
  });

  function exposure(time,x,y,lift) {
    const phase = .23*Math.sin(time*.63) + x*.53;
    const turn = -13 + 1.8*y + Math.sin(time*.49)*1.4;
    const curl = 32 + lift*5 + Math.sin(time*.48)*4;
    const advance = x*24 + Math.sin(time*.5)*6;
    const pitch = 208;
    const point=(u,v)=>{
      const a = u*.012 + phase;
      const h = 1-.1*Math.cos(a);
      return [u*.87 + 11*Math.cos(a), curl*Math.sin(a) + v*h];
    };
    const xy=(u,v)=>{
      const [px,py] = point(u,v);
      return px.toFixed(2)+' '+py.toFixed(2);
    };
    function area(u,w,h) {
      const steps=Math.ceil(w/14);
      let d='M'+xy(u,-h);
      for(let j=1;j<=steps;j++)d+='L'+xy(u+j*w/steps,-h);
      for(let j=steps;j>=0;j--)d+='L'+xy(u+j*w/steps,h);
      return d+'Z';
    }
    strip.setAttribute('transform',`rotate(${turn}) scale(${1-.05*lift}) translate(${advance} 0)`);
    sun.setAttribute('transform',`translate(${-x*22} ${-y*15})`);
    glint.setAttribute('gradientTransform',`translate(${-.1*phase} 0)`);
    let film = area(-312,624,96);
    for(let u=-299;u<312;u+=26){
      for(const v of [-80,80]){
        film+='M'+xy(u-5,v-5)+'L'+xy(u+5,v-5)+'Q'+xy(u+7,v-5)+' '+xy(u+7,v-3)+
          'L'+xy(u+7,v+3)+'Q'+xy(u+7,v+5)+' '+xy(u+5,v+5)+'L'+xy(u-5,v+5)+
          'Q'+xy(u-7,v+5)+' '+xy(u-7,v+3)+'L'+xy(u-7,v-3)+'Q'+xy(u-7,v-5)+' '+xy(u-5,v-5)+'Z';
      }
    }
    base.setAttribute('d',film);
    for(const {i,edge,disc,label} of frames){
      const u=i*pitch;
      edge.setAttribute('d',area(u-98,196,66));
      // The three frames are different phases of the same eclipse.
      const eclipse = Math.max(-1,-.24+i*.78+.12*Math.sin(time*.65)+x*.13);
      let d='';
      for(let j=0;j<=40;j++){
        const a = (j/40-.5)*Math.PI;
        d+=(j?'L':'M')+xy(u+57*Math.cos(a),57*Math.sin(a));
      }
      for(let j=40;j>=0;j--){
        const a=(j/40-.5)*Math.PI;
        d+='L'+xy(u+57*Math.cos(a)*eclipse,57*Math.sin(a));
      }
      disc.setAttribute('d',d+'Z');
      const [tx,ty]=point(u-90,93),[ex,ey]=point(u-26,93);
      label.setAttribute('transform',`matrix(${(ex-tx)/64} ${(ey-ty)/64} 0 1 ${tx} ${ty})`);
    }
  }
  // Each face is a 100-unit window onto a single 600-unit print.
  const folds = zine.querySelector('.concertina');
  const pages = Array.from({length:6}, (_,i) => {
    const face = svg(folds,'g',{});
    const leaf = svg(face,'svg',{width:100,height:286,viewBox:`${100*i} 0 100 286`,overflow:'hidden'});
    const area = {x:100*i,width:100,height:286};
    svg(leaf,'rect',{...area,fill:i%2?'url(#labCrease)':'url(#labLeaf)'});
    svg(leaf,'use',{href:'#labInk'});
    svg(leaf,'rect',{...area,fill:'url(#labGrain)',opacity:'.26','style':'mix-blend-mode:overlay'});
    return face;
  });
  function fold(time,x,y,lift) {
    const angle = .71 + .08*Math.sin(time*.61) - .19*lift + y*.13;
    const yaw = .22 + x*.18 + Math.sin(time*.47)*.045;
    const slope = Math.sin(angle)*.6;
    const near = Math.cos(angle-yaw), far = Math.cos(angle+yaw);
    let dx = -150*(near+far);
    const height = .90;
    pages.forEach((page,i)=>{
      const sx = i%2 ? far : near;
      const sy = i%2 ? slope : -slope;
      const dy = -143*height-50*sy;
      page.setAttribute('transform',`matrix(${sx} ${sy} 0 ${height} ${dx} ${dy})`);
      dx += sx*100;
    });
  }

  const panels = [photo,zine].map(panel=>{
    const pos = {x:0,y:0,lift:0};
    const reset = () => {pos.x=pos.y=pos.lift=0};
    const track = event => {
      if(event.pointerType==='touch'||!playing)return;
      const box = panel.getBoundingClientRect();
      pos.x = 2*(event.clientX-box.left)/box.width-1;
      pos.y = 2*(event.clientY-box.top)/box.height-1;
      pos.lift=1;
    };
    panel.addEventListener('pointerenter',track);
    panel.addEventListener('pointermove',track);
    panel.addEventListener('pointerleave',reset);
    panel.addEventListener('pointercancel',reset);
    window.addEventListener('blur',reset);
    return {pos,reset,current:{x:0,y:0,lift:0}};
  });

  let playing = !reduce.matches, visible = false, frame = null, time = 0, last = null;
  const draw = () => {
    const a = panels[0].current, b = panels[1].current;
    exposure(time,a.x,a.y,a.lift);
    fold(time,b.x,b.y,b.lift);
  };
  function tick(now) {
    frame=requestAnimationFrame(tick);
    const dt = last===null ? 33 : Math.min(64,now-last);
    if(dt<30)return;
    last=now;
    time+=dt/1000;
    for(const {pos,current} of panels) {
      const k = 1-Math.exp(-dt/150);
      for(const key of ['x','y','lift']) current[key]+=(pos[key]-current[key])*k;
    }
    draw();
  }
  function sync() {
    if(frame!==null) cancelAnimationFrame(frame);
    frame=last=null;
    if(!labDesktop.matches && playing && visible && !document.hidden) frame=requestAnimationFrame(tick);
    else panels.forEach(p=>p.reset());
  }
  labDesktop.addEventListener('change',sync);
  reduce.addEventListener('change',()=>{playing=!reduce.matches;sync()});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(home);
  draw();
  sync();

  if(document.fullscreenEnabled) {
    expand.hidden=false;
    const update=()=>{
      const active=!!document.fullscreenElement;
      expand.setAttribute('aria-pressed',String(active));
      expand.title=active?'Выйти из полноэкранного режима':'На весь экран';
      expand.setAttribute('aria-label',expand.title);
    };
    document.addEventListener('fullscreenchange',update);
    expand.onclick=async()=>{
      try {
        if(document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {expand.hidden=true}
    };
    update();
  }
})();
