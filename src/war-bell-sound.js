'use strict';
// THE WAR BELL'S SOUNDS (war-bell.js), worked out as a bell rings: every tone it really has (hum, prime, minor third, fifth, octave and those over it), each struck at once and dying away in its own time, the high ones soon, the low ones last; each a pair a hair apart, so that it breathes slowly. Under the stroke the blow itself, short and dense: metal on metal, the weight of the bell. No echo is added, nothing hisses on.
// Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part). Nobody has listened to them while they were made: only measured.
// KINDS: stroke: a bullet or a pick: one long clear stroke; knock: its own clapper, as it swings out: the same tones, soft and round, short. say(what, v, at: yours, p: you, {size, far, wait}): as loud, from that side, as late as sound needs for the way.
const warBellSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,hypot}=Math,RATE=32000,TWO=2*PI;
  // s, how many, how loud: the rms of its loudest 50 ms. PRIME: its strike note (Hz) at size 1.
  const KINDS={stroke:[6.5,2,.20],knock:[2.2,3,.055]},PRIME=494;
  // Its tones: [times the prime, how loud, dies away in (s, to a third)]. The bell is thick for its size and old: so little over the double octave.
  const TONES=[[.5,.42,3.1],[1,.62,2.1],[1.19,.74,1.7],[1.5,.16,.80],[2,.92,1.05],[2.52,.26,.52],[2.67,.20,.42],[3.01,.40,.46],[4.16,.22,.25],[5.43,.12,.14],[6.8,.065,.085],[8.2,.035,.055]];
  let seed=20261230;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f Hz, q: how narrow, dying away in d s.
  function rush(o,t0,s,f,q,v,d){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q,g=tan(PI*min(.45*RATE,f)/RATE),c1=1/(1+g*(g+k)),c2=g*c1,c3=g*c2;let a=0,b=0;for(let i=0;i<n;i++){const t=i/RATE,x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v*min(1,t/.0006)*exp(-t/d);}}
  // hard: 1: metal: all tones at once; less: a soft blow wakes the low ones only.
  function ring(o,hard,long,v){
    for(const [q,a,d] of TONES){const f=PRIME*q,g=a*exp(-(1-hard)*max(0,q-1)*1.5)*v*R(.93,1.07),pair=R(.18,.42)*sqrt(q),part=R(.17,.26),D=d*long,up=.0009+.0022/q+(1-hard)*.004,n=min(o.length,round(D*7.2*RATE));
      for(const [e,k] of [[f-pair/2,1-part],[f+pair/2,part]]){const w=TWO*e/RATE,c=2*cos(w);let y1=-sin(w),y2=-sin(2*w);/* (it starts at 0) */let h=g*k,l=1;const dh=exp(-1/(D*RATE)),dl=exp(-1/(up*RATE));for(let i=0;i<n;i++){const y=c*y1-y2;y2=y1;y1=y;o[i]+=h*y*(1-l);h*=dh;l*=dl;}}}
  }
  const MAKE={
    // The blow: 8 ms of hard metal, the bell's own weight under it (a dull thump), then it is all bell.
    stroke(o){rush(o,0,.05,2350,1.1,.62,.0050);rush(o,.0004,.03,4300,1.4,.20,.0022);rush(o,0,.10,760,1.2,.55,.016);let a=0;for(let i=0;i<RATE*.18;i++){const t=i/RATE;a+=TWO*(118+70*exp(-t/.012))/RATE;o[i]+=.80*tanh(1.6*sin(a))*exp(-t/.034)*min(1,t/.0012);}ring(o,1,1,1);},
    knock(o){rush(o,0,.05,900,1,.30,.008);ring(o,.35,.55,1);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);const c=exp(-TWO*70/RATE);let q=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}
    // (Its level; no peak that would clip; its last part fades to nothing.)
    const k=level/loud(o),n=o.length,top=level*3.2,f=RATE*min(1.2,s*.35);for(let i=0;i<n;i++){const e=min(1,(n-1-i)/f);o[i]=top*tanh(o[i]*k/top)*e*e*(3-2*e);}return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  // One of those still to be made (true), so that none has to be made in the picture in which it is heard.
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  // FAR: so much of the stroke is heard however far off it is: 60 m away it is still clear.
  const FAR={stroke:.60,knock:.22};
  function say(what,v,at,p,{size=1,far=null}={}){
    if(typeof audio==='undefined'||!audio.part)return;const x=at[0]-p.x,z=at[2]-p.z,l=hypot(x,at[1]-p.y-1.4,z),d=far??l,k=max(1/(1+(d/16)**2),FAR[what]*(1-min(.3,d/250)));
    audio.part(next(what),{v:v*k,pan:.9*(x*cos(p.yaw)-z*sin(p.yaw))/(l||1),pitch:pow(size,-.75),rate:RATE,wait:min(.2,d/340)});
  }
  return {RATE,KINDS,TONES,PRIME,FAR,next,make,warm,loud,say};
})();
if(typeof module!=='undefined')module.exports={warBellSound};
