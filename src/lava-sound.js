'use strict';
// HIS LAVA'S SOUNDS (lava.js): thick bubbles that burst; deep in him a rumble before a wave; stone that cracks; the spit of a pick in it; crust that ticks as it cools; the thump of hot air. Dense, dry, short. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop). (Nobody who made them could hear them.)
const lavaSound=(()=>{
  const {exp,sqrt,PI,max,min,round,pow,tanh,tan,sin}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={boil:[3.4,1,.10],deep:[2.8,1,.17],hiss:[2.2,1,.06],draft:[2.6,1,.07],comes:[1.7,2,.20],sizzle:[.50,3,.13],ticks:[1.7,1,.07],bursts:[.85,1,.24],breaks:[1.5,1,.21],air:[.62,2,.19],bigair:[.95,1,.23]},ROUND=new Set(['boil','deep','hiss','draft']);
  let seed=20270101;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // A tone that slides: f(t), v(t).
  function tone(o,t0,s,f,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE));let a=0;for(let i=0;i<n;i++){const t=i/RATE;a+=TWO*f(t)/RATE;o[at+i]+=sin(a)*v(t);}}
  // A thick bubble: it swells, bursts with a dull plop that goes up, and spits.
  const plop=(o,t,v,k=1)=>{const f=R(85,190)*k,d=R(.030,.065);tone(o,t,d*5,u=>f*(1+1.3*min(1,u/d*.5)),u=>v*min(1,u/.004)*exp(-u/d));rush(o,t,.05,()=>f*3.2,1.2,u=>v*.7*min(1,u/.002)*exp(-u/.012));if(rnd()<.6)rush(o,t+R(.005,.03),.03,()=>R(1200,2600),1.5,u=>v*.20*exp(-u/.006));};
  // Stone that cracks: a dry hard edge, and a short body.
  const crack=(o,t,v,k=1)=>{rush(o,t,.012,()=>3200*k,.7,u=>v*1.1*exp(-u/.0022));const f=R(240,520)*k;rush(o,t,.12,u=>f*(1+.8*exp(-u/.01)),1.1,u=>v*1.2*min(1,u/.001)*exp(-u/.022));},spit=(o,t,v)=>rush(o,t,.02,()=>R(1900,5200),1.8,u=>v*exp(-u/R(.002,.006)));
  const slow=(a,b,p)=>t=>a+b*sin(TWO*t*p[0]+p[1])*sin(TWO*t*p[2]+1);
  const MAKE={
    boil(o,L){rush(o,0,L,slow(150,30,[.6,0,1.1]),.7,slow(.16,.06,[.9,1,1.7]));for(let t=0;t<L-.35;t+=R(.05,.26))plop(o,t,R(.3,1)**1.6,R(.8,1.5));for(let t=0;t<L-.05;t+=R(.03,.14))spit(o,t,R(.02,.12));},
    deep(o,L){rush(o,0,L,slow(92,16,[.7,0,1.3]),1.1,slow(.8,.25,[1.9,1,2.7]));rush(o,0,L,slow(210,40,[1.1,0,1.9]),.8,slow(.30,.14,[2.9,0,3.7]));for(let t=.05;t<L-.3;t+=R(.10,.38))crack(o,t,R(.15,.5),.35);},
    hiss(o,L){rush(o,0,L,slow(3300,500,[.7,0,1.2]),.6,slow(.34,.10,[3.1,0,4.3]));for(let t=0;t<L-.03;t+=R(.006,.04))spit(o,t,R(.1,.8)**1.5);},
    draft(o,L){rush(o,0,L,slow(430,120,[.8,0,1.5]),.8,slow(.5,.17,[1.3,0,2.1]));rush(o,0,L,slow(1250,260,[1.1,2,1.9]),.7,slow(.22,.10,[1.9,0,2.9]));},
    comes(o,L){for(let i=0;i<4;i++)crack(o,.02+i*R(.03,.07),R(.7,1.2),.6);rush(o,.05,1.55,t=>150+190*exp(-t/.5),.8,t=>1.0*min(1,t/.14)*exp(-t/.62));for(let t=.12;t<1.3;t+=R(.03,.11))plop(o,t,R(.3,.9)*(1.35-t),R(.7,1.2));for(let t=.1;t<1.1;t+=R(.01,.05))spit(o,t,R(.05,.3));},
    sizzle(o,L){rush(o,0,L,t=>4300-3200*t,.7,t=>min(1,t/.003)*exp(-t/.11));rush(o,0,.16,()=>900,1,t=>.5*min(1,t/.002)*exp(-t/.03));for(let t=.005;t<L-.06;t+=R(.004,.018)*(1+4*t))spit(o,t,R(.3,1.1)*exp(-t/.25));},
    ticks(o,L){for(let t=.01,g=.018;t<L-.05;t+=g*R(.5,1.6),g*=1.11){const f=R(1500,3900);tone(o,t,.02,()=>f,u=>R(.3,1)*exp(-u/.0025)*.8);if(rnd()<.3)crack(o,t,R(.1,.3),1.5);}},
    bursts(o,L){crack(o,0,1.6,.8);crack(o,.018,1.2,.5);rush(o,0,.5,t=>420*exp(-t/.06)+110,.7,t=>1.5*min(1,t/.002)*exp(-t/.075));for(let t=.05;t<.65;t+=R(.012,.05))crack(o,t,R(.1,.5)*exp(-t/.25),R(.8,1.8));rush(o,.05,.7,()=>240,.8,t=>.55*min(1,t/.08)*exp(-t/.25));},
    breaks(o,L){crack(o,0,1.4,.5);crack(o,.16,1.0,.7);rush(o,.20,1.1,t=>190-60*t,.8,t=>1.1*min(1,t/.06)*exp(-t/.32));for(let t=.22;t<1.3;t+=R(.018,.07))crack(o,t,R(.15,.8)*exp(-(t-.2)/.5),R(.4,1.3));},
    air(o,L){tone(o,0,.3,t=>120-60*min(1,t/.1),t=>.9*min(1,t/.004)*exp(-t/.05));rush(o,0,L,t=>260+1500*min(1,t/.18),.7,t=>min(1,t/.012)*exp(-t/.13));},
    bigair(o,L){tone(o,0,.4,t=>130-72*min(1,t/.12),t=>1.2*min(1,t/.004)*exp(-t/.075));rush(o,0,.5,()=>170,.8,t=>1.1*min(1,t/.008)*exp(-t/.09));rush(o,0,L,t=>300+2300*min(1,t/.30),.65,t=>1.0*min(1,t/.012)*exp(-t/.21));}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],r=ROUND.has(what),n=round(s*RATE),B=round(.25*RATE),x=new Float32Array(n+(r?B:0));MAKE[what](x,x.length/RATE);let o=x;
    if(r){o=new Float32Array(n);for(let i=0;i<n;i++){const k=i<B?i/B:1;o[i]=i<B?x[i]*sqrt(k)+x[n+i]*sqrt(1-k):x[i];}}
    // Little under 55 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*55/RATE);{let q=r?o[n-1]:0,y=0;for(let i=0;i<n;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}}
    const k=level/loud(o),top=level*3.6;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(r?1:min(1,(n-1-i)/(RATE*.01)));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,ROUND,next,warm,loud,make};
})();
// p: the body, say(what, ..): audio.js.
function lavaSounds(p,say){
  const N=lavaSound,{hypot,cos,sin,min,max}=Math;let done=false,wait=0;const ear=q=>{const x=q[0]-p.x,y=q[1]-p.y-1.5,z=q[2]-p.z,d=hypot(x,y,z);return {d,pan:(x*cos(p.yaw)-z*sin(p.yaw))/max(1.5,d)*min(1,d/2.5)};},loop=(key,what,v,pan=0,rate=1)=>say('partLoop','lava'+key,v>.004?N.next(what):null,v>.004?v:0,pan,rate,N.RATE);
  // (No more than three boil at once: the nearest.)
  return {warm(){if(!done&&(wait-=1)<0){wait=4;done=!N.warm();}},once(what,at,v=1){const e=ear(at);say('part',N.next(what),{v:min(1,v/(1+(e.d/11)**2)),pan:e.pan,rate:N.RATE});},
    hum(flows,api,hotAt){let roar=0,pan=0,draft=0,dp=0;const l=[];
      for(const f of flows){if(!f.C||!f.H.on())continue;const c=f.C,fall=f.e.form==='fall',z=fall?(c.n-1)*3:0,a=c.pool?c.O:[c.c[z],c.c[z+1],c.c[z+2]]/* (a fall is heard where it strikes) */,e=ear(frameAt(f.H.fro,a));
        const r=f.wave?f.wave.roar:f.tongue?f.tongue.roar*.8:fall?.45:0,k=r/(1+(e.d/16)**2);if(k>roar){roar=k;pan=e.pan;}if(f.air){const v=1/(1+(e.d/5)**2);if(v>draft){draft=v;dp=e.pan;}}
        const on=f.wave?max(f.wave.hot(3),f.wave.hot(9)):f.tongue?f.tongue.S.runs>=0?1:.15:1;l.push([on/(1+(min(e.d,f.d+2)/5)**2)*(fall?1.15:.8),e.pan]);}
      l.sort((a,b)=>b[0]-a[0]);for(let i=0;i<3;i++)loop('boil'+i,'boil',l[i]?l[i][0]:0,l[i]?l[i][1]:0,[1,.93,1.08][i]);
      loop('deep','deep',roar,pan*.5);loop('draft','draft',draft*.9,dp);loop('hiss','hiss',min(1,api.near*.55+api.burn*.9));},
    halt(){for(const k of ['boil0','boil1','boil2','deep','draft','hiss'])say('partLoop','lava'+k,null,0);}};
}
if(typeof module!=='undefined')module.exports={lavaSound};
