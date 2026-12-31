'use strict';
// THE SOUNDS OF THE FLOATING PIECES (floating-pieces.js): dense, dry and heavy, no tones that sing: a block of a hundred tons that gives under a weight; stone on stone in its breaks, and grit that falls; the light in it that swells before he comes down, more felt than heard; and the heave as he does. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop).
// say(what, v, q: where, p: who hears it); hum([{v, q}], p): the rest of his power in the pieces next to one; warm(): one of the sounds still to be made; halt().
const pieceSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,hypot}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms. FAR: that much of it is heard however far it is.
  const KINDS={sag:[.85,3,.30],grind:[1.15,3,.13],swell:[1.05,1,.15],heave:[1.10,2,.24],hum:[4.2,1,.075]},FAR={sag:.5,grind:.25,swell:.45,heave:.5};
  let seed=20261230;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2,down=.03){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/down))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0015);}}
  // Stones that knock against each other: short dull knocks, each its own.
  const knocks=(o,t0,s,n,v,lo=180,hi=620)=>{for(let i=0;i<n;i++){const u=rnd(),t=t0+s*u**1.4,f=R(lo,hi),k=v*R(.25,1)*(1-.6*u);boom(o,t,f,f*.62,k,R(.008,.022),2.4,.006);rush(o,t,.03,()=>f*3.2,1,x=>k*.8*min(1,x/.0005)*exp(-x/.005));}};
  // Rock that slides on rock under a load: it catches and lets go, unevenly.
  const drag=(o,t0,s,f,v)=>{let a=.5,m=0;rush(o,t0,s,t=>f*(1+.25*sin(t*9)),.8,t=>{m+=((rnd()<.004?R(.1,1):a)-m)*.02;if(rnd()<.0016)a=R(.1,1);return v*(.25+m)*sin(PI*min(1,t/s))**.7;});};
  const MAKE={
    // A man of a hundred kilos on a hundred tons that hang: the blow of the feet, dry; then the block gives, deep, with a creak in its breaks.
    sag(o){rush(o,0,.05,t=>1300*exp(-t/.014)+320,.8,t=>1.9*exp(-t/.008));boom(o,0,130,58,1.7,.09,2.6,.03);boom(o,.05,64,41,1.25,.24,1.8,.10);drag(o,.10,.55,R(170,230),1.5);knocks(o,.06,.55,9,.45);},
    grind(o){drag(o,0,1.05,R(240,330),1.6);knocks(o,.02,.95,22,.55,200,780);for(let i=0;i<26;i++)rush(o,.12+.95*rnd(),.025,()=>1900,1,t=>.20*rnd()*min(1,t/.0004)*exp(-t/.004));},
    // Before he comes down: a pressure that grows.
    swell(o){const T=1.05;rush(o,0,T,t=>70+60*(t/T)**2,1.1,t=>2.2*(t/T)**2.2*(t>T-.05?(T-t)/.05:1));let a=0;for(let i=0;i<o.length;i++){const t=i/RATE,k=min(1,t/T);a+=TWO*(46+10*k)/RATE;o[i]+=.9*tanh(1.8*sin(a))*k**2.4*(.75+.25*sin(TWO*11*t))*(t>T-.05?max(0,(T-t)/.05):1);}},
    // He is down, and all of it is thrown up a little: a heavy blow, stones that lift off each other.
    heave(o){boom(o,0,92,38,2.0,.20,2.6,.05);rush(o,0,.30,t=>420*exp(-t/.08)+110,.7,t=>1.6*exp(-t/.06));drag(o,.04,.70,210,1.2);knocks(o,.02,.75,16,.6,150,560);},
    // Without a seam: low, uneven, with small ticks as of iron that cools.
    hum(o){const n=o.length,m=8000,x=new Float32Array(n+m),T=n/RATE;rush(x,0,x.length/RATE,t=>84+9*sin(TWO*t/T),2.6,t=>.9+.25*sin(TWO*2*t/T));let a=0;for(let i=0;i<x.length;i++){const t=i/RATE;a+=TWO*(49+1.6*sin(TWO*t/T))/RATE;x[i]+=.42*tanh(1.6*sin(a))*(.7+.3*sin(TWO*3*t/T));}for(const t of [.42,1.30,1.61,2.75,3.62]){rush(x,t,.03,()=>1500,1.1,u=>.42*min(1,u/.0005)*exp(-u/.004));boom(x,t,310,190,.25,.012,2);}for(let i=0;i<n;i++){const k=i<m?i/m:1;o[i]=x[i]*k+(i<m?x[n+i]*(1-k):0);}}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),r=what==='hum';MAKE[what](o);
    // Little under 38 Hz; its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*38/RATE);{let q=r?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}}
    const k=level/loud(o),n=o.length,top=level*3.2;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(r?1:min(1,(n-1-i)/(RATE*.01)));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  // Heard: from its side, less far off.
  const loudAt=(q,p)=>1/(1+(hypot(q.x-p.x,q.y-p.y-1.4,q.z-p.z)/9)**2),side=(q,p)=>{const x=q.x-p.x,z=q.z-p.z,l=hypot(x,q.y-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;},on=()=>typeof audio!=='undefined'&&audio.part;
  function say(what,v,q,p){if(on())audio.part(next(what),{v:v*max(loudAt(q,p),FAR[what]||0),pan:side(q,p),rate:RATE});}
  let keys=0;function hum(l,p){if(!on())return;l.forEach((e,i)=>audio.partLoop('pieces'+i,next('hum'),e.v*loudAt(e.q,p),side(e.q,p),.94+.12*min(1,e.v),RATE));for(let i=l.length;i<keys;i++)audio.partLoop('pieces'+i,null,0);keys=max(keys,l.length);}
  function halt(){if(on())for(let i=0;i<keys;i++)audio.partLoop('pieces'+i,null,0);}
  return {RATE,KINDS,next,warm,loud,make,say,hum,halt};
})();
if(typeof module!=='undefined')module.exports={pieceSound};
