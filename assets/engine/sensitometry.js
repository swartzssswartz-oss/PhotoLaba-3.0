// Relative response model, not a calibration of any particular stock.
// Optical density D = -log10(T). Neutral settings retain the existing stock curve.
filmModule(function (root) {
 'use strict';
 function build(s){
  const min=s.emMin??.08,max=s.emMax??2.4;
  const callier=(s.emCallier||0)/100,spent=(s.emSpent||0)/100,drift=(s.emDrift||0)/10;
  const crossover=(s.emCross||0)*.55+drift*13;
  const interaction=(s.emLayers||0)*.0025;
  const shift=[s.emDensityR||0,s.emDensityG||0,s.emDensityB||0];
  if(min===.08&&max===2.4&&!callier&&!spent&&!drift&&!crossover&&!interaction&&!shift.some(Boolean))return null;
  const clear=10**(-.08),black=10**(-2.4);
  const tables=shift.map((delta,k)=>{
   const table=new Float32Array(4097),balance=[1,-.18,-1][k];
   for(let j=0;j<=4096;j++){
    const u=j/4096;
    const density=-Math.log10(black+u*(clear-black));
    const z=(density-.08)/(2.4-.08);
    // Scattering increases effective density most in the silver-rich regions.
    const effective=min+z*(max-min)*(1+.48*callier*(1-z*.5)-spent*.28)+delta*.0015;
    let v=(10**(-effective)-black)/(clear-black);
    v=v*(1-.16*spent)+.072*spent;
    table[j]=v*255+crossover*balance*(2*u-1)*(.55+1.8*u*(1-u))
   }
   return table
  });
  function read(t,x){
   const pos=Math.min(4095.999999,Math.max(0,x*4096/255)),i=pos|0;
   return t[i]+(t[i+1]-t[i])*(pos-i)
  }
  return (data,i,r,g,b)=>{
   const y=.2126*r+.7152*g+.0722*b;
   const coeff=interaction*(1+Math.abs(y-127.5)/255);
   data[i]=Math.max(0,Math.min(255,read(tables[0],r+(r-y)*coeff)));
   data[i+1]=Math.max(0,Math.min(255,read(tables[1],g+(g-y)*coeff)));
   data[i+2]=Math.max(0,Math.min(255,read(tables[2],b+(b-y)*coeff)))
  }
 }
 FilmEngine.Sensitometry={build}
});
