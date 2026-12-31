'use strict';
// THE NEST MOTHER'S SOUNDS (foe-mother.js): deep, dry, near: breath that takes its time, a body that drags over stone, feet that come down with her weight; and THE SIGN: bristles rubbed on each other, faster and harder, one second long, then the blow. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part).
// WHEN: what is heard as something happens: [which, how loud, that much of it however far she is]: the sign must reach you from 20 m. next(what): one of them, never the same twice in a row.
const motherSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,abs}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={breath:[4.4,2,.050],wakes:[1.0,2,.13],rises:[2.1,2,.20],step:[.62,5,.17],touch:[.22,3,.055],sign:[1.05,1,.23],blow:[.95,2,.33],hit:[.4,2,.27],struck:[.24,3,.17],sinks:[1.8,2,.11],pinned:[1.5,1,.33]};
  const WHEN={breath:['breath',1,.10],wakes:['wakes',1,.45],rises:['rises',1,.40],step:['step',1,.05],touch:['touch',1],signs:['sign',1,.62],blow:['blow',1,.40],hit:['hit',1,1],struck:['struck',1],settles:['sinks',1,.15],sinks:['sinks',.6],pinned:['pinned',1,.4]};
  let seed=20261230;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/.04))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.003);}}
  const crumbs=(o,t0,n,s,v)=>{for(let i=0;i<n;i++){const f=R(700,2300),d=R(.004,.014);rush(o,t0+s*pow(rnd(),1.6),d*6,()=>f,2.5,t=>v*R(.7,1)*min(1,t/.001)*exp(-t/d));}};
  const claw=(o,t0,v)=>{const f=R(700,1200);rush(o,t0,.03,()=>f,1.6,t=>v*exp(-t/.006));boom(o,t0,R(170,230),120,.5*v,.014,1.4);};
  const drag=(o,t0,s,f,g,v)=>{for(let t=0;t<s;t+=R(.012,.028)){const k=t/s,h=(f+(g-f)*k)*R(.9,1.1);rush(o,t0+t,.03,()=>h,2,u=>v*sin(PI*min(1,k+.08))*R(.4,1)*exp(-u/.008));}};
  // A joint that gives: a dull crack under thick hide.
  const joint=(o,t0,v)=>{const f=R(260,420);rush(o,t0,.05,()=>f,2.2,t=>v*exp(-t/.009));boom(o,t0,R(130,170),85,.7*v,.022,2);};
  // Her throat: a rough low tone, broken up; f0 to f1 Hz; two hollows in it, a (Hz) and b.
  function throat(o,t0,s,f0,f1,a,b,v,rough=.5){const n=round(s*RATE),x=new Float32Array(n);let p=0,h=0,w=0;for(let i=0;i<n;i++){const t=i/n;if(i%240===0)w=R(-1,1);h+=(w-h)*.006;p+=(f0+(f1-f0)*t)*(1+.10*rough*h*8)/RATE;const u=p-Math.floor(p);x[i]=(exp(-u*7)-.14)*(1-rough*.6*abs(h)*3)+(rnd()-.5)*.35*exp(-u*4);}
    for(const [f,q,g] of [[a,4,1],[b,5,.6]]){let y1=0,y2=0,c=2*exp(-PI*f/q/RATE)*cos(TWO*f/RATE),d=exp(-TWO*f/q/RATE);for(let i=0;i<n&&round(t0*RATE)+i<o.length;i++){const y=x[i]*.09+c*y1-d*y2;y2=y1;y1=y;const t=i/n;o[round(t0*RATE)+i]+=v*g*y*min(1,t/.08)*min(1,(1-t)/.18);}}}
  // Bristles on bristles: short dry strokes, r0 to r1 a second.
  function rasp(o,t0,s,r0,r1,f,g,v){for(let t=0;t<s;){const k=t/s,h=(f+(g-f)*k)*R(.92,1.08),l=.6/(r0+(r1-r0)*k);rush(o,t0+t,l,u=>h*(1+.5*u/l),1.5,u=>v*(.35+.65*k*k)*sin(PI*min(1,u/l)));boom(o,t0+t,h*.20,h*.15,.35*v*k,.012,1.5);t+=1/(r0+(r1-r0)*k)*R(.93,1.07);}}
  const MAKE={
    // In: long, through many narrow ways; a stop; out: longer and lower, and something loose rattles in it.
    breath(o){rush(o,.05,1.75,t=>250+170*sin(PI*t/1.75),1.0,t=>.9*pow(sin(PI*min(1,t/1.75)),1.4));rush(o,2.05,2.25,t=>210-85*t/2.25,.8,t=>1.35*pow(sin(PI*min(1,pow(t/2.25,.55))),1.3)*(.78+.22*sin(TWO*17*t+2*sin(TWO*3*t))));},
    // The breath stops short; a joint; then nothing.
    wakes(o){rush(o,0,.34,t=>260+700*t,.9,t=>1.2*sin(PI*min(1,t/.34)));joint(o,.40,1);joint(o,.52,.6);throat(o,.42,.5,46,40,190,520,.9,.6);},
    // She gets up: weight goes from leg to leg; dust and stones run off her.
    rises(o){throat(o,0,1.7,38,52,170,480,1.0,.7);for(const t of [.06,.30,.52,.83,1.07,1.38,1.62])joint(o,t+R(0,.05),R(.6,1));drag(o,.1,1.7,420,760,.7);crumbs(o,.25,40,1.7,.45);},
    // A foot: her weight on stone, claws after it, grit.
    step(o){boom(o,0,R(105,125),52,1.4,.085,2.6);rush(o,0,.2,t=>600*exp(-t/.03)+150,.7,t=>1.2*exp(-t/.030));claw(o,.018,.9);claw(o,R(.030,.05),.7);if(rnd()<.7)drag(o,.05,.12,800,520,.5);crumbs(o,.05,9,.45,.35);},
    touch(o){for(const t of [0,R(.06,.09)]){rush(o,t,.05,()=>R(420,620),.9,u=>min(1,u/.002)*exp(-u/.010));boom(o,t,150,95,.5,.016,1.3);}},
    // THE SIGN (motherRules.SIGN: 1 s).
    sign(o){rasp(o,0,1.0,9,30,900,1900,1.0);throat(o,0,1.02,44,92,240,700,.8,.9);boom(o,.96,140,80,.8,.03,2);},
    blow(o){boom(o,0,132,46,1.7,.15,3);rush(o,0,.35,t=>900*exp(-t/.045)+140,.7,t=>1.9*exp(-t/.05));claw(o,.012,1.5);claw(o,.035,1.3);drag(o,.09,.32,1000,520,1.0);crumbs(o,.06,34,.8,.55);},
    hit(o){boom(o,0,175,76,1.5,.11,2.2);rush(o,0,.25,t=>700*exp(-t/.04)+200,.7,t=>1.6*exp(-t/.04));},
    // A bullet, a pick: into thick hair and hide: dead, dull.
    struck(o){boom(o,0,190,82,1.3,.040,1.8);rush(o,0,.12,t=>620*exp(-t/.02)+200,.8,t=>1.4*exp(-t/.020));},
    // She lies down: all her weight, slowly; a long breath out.
    sinks(o){drag(o,0,.7,520,330,.6);boom(o,.55,96,54,.9,.10,1.8);joint(o,.60,.5);rush(o,.7,1.05,t=>230-90*t,.8,t=>1.3*sin(PI*min(1,pow(t/1.05,.55))));},
    pinned(o){boom(o,0,120,42,1.8,.2,3);rush(o,0,.5,t=>1100*exp(-t/.05)+130,.7,t=>1.9*exp(-t/.07));throat(o,.12,1.1,70,48,210,620,1.0,.9);for(const t of [.3,.55,.9])joint(o,t,1);crumbs(o,.08,40,1.1,.5);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 60 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*60/RATE);let q=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}
    const k=level/loud(o),n=o.length,top=level*3.4;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*min(1,(n-1-i)/(RATE*.01));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  // One of those still to be made (true), so that none has to be made in the picture in which it is heard.
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,WHEN,next,make,warm,loud};
})();
if(typeof module!=='undefined')module.exports={motherSound};
