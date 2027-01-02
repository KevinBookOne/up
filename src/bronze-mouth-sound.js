'use strict';
// THE SOUNDS OF THE BRONZE MOUTH (bronze-mouth.js): sign: one second and a quarter before each shot, always the same: it draws its breath in, a draught through old bronze, higher and higher, the barrel groans; shot: the loudest and deepest of all: a dense, dry, short blow (as the gun its owner likes, far bigger: everything pressed together, no ringing); flies: the piece flutters by, burning; burst: it breaks on his rock; hit: it hits you; off: it chokes (he moves);
// gulp: a bomb rolls down its throat; choke: it goes off in there; wakes: it coughs, its fire comes back; ping: a bullet rings off, it did nothing. Plain arithmetic on samples, no files (Node-tested: bronze-mouth-tests.js); audio.js plays them (part). ready(): works them all out, as a level with a mouth is made.
const mouthSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms; (top: no peak over it, else 3.6 times as loud).
  const KINDS={sign:[1.25,2,.110],shot:[.9,3,.245,.42],flies:[1.3,2,.060],burst:[1.1,3,.140],hit:[.5,2,.130],off:[.6,1,.070],gulp:[.6,1,.110],choke:[1.0,1,.120],wakes:[2.5,1,.070],ping:[.34,3,.110]};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // Something struck: tones [f, how loud, how long (s)]; glide: so much higher at first.
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/30);}}}
  // Thick bronze: dull, it does not sing long. Stones: short, dry.
  const BRONZE=(f,k=1)=>[[f,1,.12*k],[f*1.48,.62,.09*k],[f*2.04,.55,.07*k],[f*2.71,.38,.05*k],[f*3.9,.22,.03*k]],STONE=(f,k=1)=>[[f,1,.035*k],[f*1.7,.6,.024*k],[f*2.6,.35,.015*k]];
  // Under a load it catches and lets go, n(t) times a second.
  function strain(o,t0,s,n,l,v){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01)struck(o,t,l,a);t+=1/max(6,n(t-t0))*R(.7,1.3);}}
  const crumble=(o,t0,s,n,v)=>{for(let i=0;i<n;i++){const t=t0+s*pow(rnd(),1.7);struck(o,t,STONE(R(420,1500),.8),v*R(.3,1)*(1-(t-t0)/s*.7));}};
  const MAKE={
    sign(o){const p=R(.96,1.04);rush(o,0,1.2,t=>(170+520*pow(t/1.2,1.8))*p,3.2,t=>.9*pow(t/1.12,1.6)*(t>1.10?max(0,1-(t-1.10)/.10):1));rush(o,.1,1.08,t=>(900+2300*pow(t/1.1,2))*p,2.2,t=>.24*pow(t/1.02,2.2)*(t>1.0?max(0,1-(t-1.0)/.08):1));strain(o,.12,.95,t=>16+26*t,[[118*p,1,.040],[187*p,.7,.030],[301*p,.4,.018]],t=>.50*bell(t,.6,.98));struck(o,.0,BRONZE(164*p,.8),.55);},
    shot(o){const p=R(.96,1.04),n=o.length;let a=0;
      // The blow: two blasts, one into the other; under them a beat that falls from 135 to 50 Hz; the gas: wide at first, in a moment dull.
      for(let i=0;i<n;i++){const t=i/RATE;let x=0;for(const [T,v] of [[.0030*p,1],[.0095*p,1.1]])if(t<T*9)x+=v*(1-t/T)*exp(-t/T);a+=2*PI*(50+85*exp(-t/.034))*p/RATE;o[i]+=x+1.7*sin(a)*min(1,t/.003)*exp(-t/.105);}
      rush(o,0,.5,t=>230+2600*exp(-t/.020),.55,t=>3.0*min(1,t/.0015)*exp(-t/.042));rush(o,0,.12,t=>3000,.6,t=>1.1*exp(-t/.014));
      for(let i=0;i<n;i++)o[i]=tanh(2.6*o[i]);
      // (His rock gives it back once, low; a breath of smoke after it.)
      rush(o,.10,.34,t=>210*exp(-t*3)+70,.9,t=>.22*bell(t,.03,.30));struck(o,.004,[[143*p,.10,.05]],1);rush(o,.16,.70,t=>420*exp(-t*2.2)+120,.8,t=>.085*bell(t,.06,.66));},
    flies(o){const p=R(.92,1.08);rush(o,0,1.3,t=>(300+240*bell(t,.7,1.3))*p,1.1,t=>.8*bell(t,.65,1.28)*(.62+.38*sin(2*PI*(11*t+2*t*t))));rush(o,0,1.3,()=>1900*p,1.6,t=>.16*bell(t,.7,1.25)*(.5+.5*sin(2*PI*17*t)));for(let i=0;i<14;i++)rush(o,R(.05,1.1),.03,()=>R(1500,4200),2,t=>.35*exp(-t/.004));},
    burst(o){const p=R(.94,1.06);struck(o,.002,[[74*p,1.3,.09],[118*p,.9,.06]],1.3,.6);rush(o,0,.16,t=>2800*exp(-t*20)+420,.7,t=>1.6*exp(-t/.020));rush(o,.01,.6,t=>700*exp(-t*4)+200,.8,t=>.7*exp(-t/.13));struck(o,.004,STONE(290*p,1.6),.8);crumble(o,.05,.95,26,.26);for(let i=0;i<16;i++)rush(o,R(.12,1.0),.025,()=>R(1800,4600),2,t=>.24*exp(-t/.004));},
    hit(o){const p=R(.95,1.05);struck(o,.002,[[80*p,1.3,.08],[121*p,.8,.05]],1.3,.6);rush(o,0,.2,t=>900*exp(-t*16)+180,.7,t=>1.5*exp(-t/.03));rush(o,.02,.4,()=>420,.9,t=>.3*bell(t,.05,.38));},
    off(o){rush(o,0,.5,t=>620*exp(-t*3)+160,1.2,t=>.9*bell(t,.06,.48)*(.7+.3*sin(t*90)));struck(o,.02,BRONZE(150,.6),.4);},
    gulp(o){for(const [t,f,v] of [[0,310,1],[.16,262,.8],[.29,228,.62],[.39,204,.5]]){struck(o,t+.002,BRONZE(f,.55),v);rush(o,t,.03,()=>2400,.8,q=>.8*v*exp(-q/.005));}rush(o,.05,.45,()=>330,2,t=>.25*bell(t,.1,.42)*(.6+.4*sin(t*70)));},
    choke(o){struck(o,.003,[[52,1.5,.20],[79,1,.13]],1.4,.7);struck(o,.004,BRONZE(112,1.2),.8);rush(o,0,.7,t=>420*exp(-t*6)+110,.8,t=>1.4*exp(-t/.10));rush(o,.12,.85,t=>800*exp(-t*2)+250,.9,t=>.45*bell(t,.12,.8));struck(o,.09,BRONZE(171,.5),.3);},
    wakes(o){for(const [t,v] of [[.10,.6],[.62,.45],[1.05,.75],[1.75,.5]]){rush(o,t,.30,q=>420*exp(-q*5)+170,1,q=>1.2*v*bell(q,.03,.28));struck(o,t+.01,[[96,1,.05]],v*.8,.4);}rush(o,.9,1.6,t=>220+180*t,1.6,t=>.38*bell(t,1.2,1.6)*(.75+.25*sin(t*39)));for(let i=0;i<18;i++)rush(o,R(.2,2.3),.03,()=>R(1600,4400),2,t=>.3*exp(-t/.004));},
    ping(o){const p=R(.93,1.08);rush(o,0,.02,()=>6200,.8,t=>1.2*exp(-t/.003));struck(o,.001,[[1260*p,1,.028],[2010*p,.8,.024],[3310*p,.45,.014]],1);struck(o,.004,BRONZE(386*p,.55),.5);rush(o,.03,.28,t=>(3400-6000*t)*p,14,t=>.36*bell(t,.02,.27));}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level,peak]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 45 Hz; its level; no peak that would clip; the last 20 ms fade out.
    const c=exp(-2*PI*45/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=peak||level*3.6;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*min(1,(n-1-i)/(RATE*.02));return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,next,ready,loud};
})();
if(typeof module!=='undefined')module.exports={mouthSound};
