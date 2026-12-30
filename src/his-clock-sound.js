'use strict';
// HIS CLOCK'S SOUNDS (his-clock.js): dense, dry, heavy: the bullet on brass, short; a tooth set free; TOCK: tons of bronze and oak that strike home, felt more than heard; it groans as it creeps back; the great bell, deep, its ring soon in his rock. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop).
// say(what, v, q: where, p: who hears it); hum([{v, q}], p): a hand on its way, iron on iron; warm(): one of those still to be made.
const clockSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,hypot}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms. FAR: that much of it is heard however far it is.
  const KINDS={hit:[.22,3,.22],free:[.16,3,.15],tock:[1.10,3,.34],click:[.10,3,.09],groan:[1.30,1,.14],raise:[.34,1,.13],bell:[5.2,1,.30],whoosh:[.62,2,.17],knock:[.34,1,.26],ring:[.24,2,.14],runs:[2.4,1,.10]},FAR={hit:.45,free:.4,tock:.68,bell:.85,raise:.4,click:.3,groan:.35};
  let seed=20261230;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2,down=.03){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/down))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0015);}}
  // Thick metal: tones that do not fit together, each soon gone: a knock, no singing.
  function metal(o,t0,l,v,d){for(const [f,k,q] of l){const w=TWO*f/RATE,h=R(0,6);for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/(d*q));if(e<.002)break;o[j+i]+=v*k*sin(w*i+h)*e*min(1,t/.0008);}}}
  const creak=(o,t0,s,f,v)=>{let t=t0,g=.018;while(t<t0+s){boom(o,t,f*R(.94,1.07),f*.8,v*R(.5,1)*sin(PI*min(1,(t-t0)/s+.08)),.014,2.2,.006);g*=R(.93,1.10);t+=max(.007,g);}};
  const MAKE={
    // Brass, struck by a bullet: a hard dry crack with a short body.
    hit(o){const k=R(.95,1.06);rush(o,0,.02,t=>3200*exp(-t/.01)+900,.8,t=>2.2*exp(-t/.003));metal(o,0,[[612*k,1,1],[987*k,.7,.7],[1433*k,.5,.45],[2210*k,.3,.3]],.75,.042);boom(o,0,300,140,1.0,.035,2.6,.010);boom(o,.045,210,120,.55,.03,2);},
    free(o){const k=R(.93,1.08);boom(o,0,240*k,130*k,1.1,.022,2.6,.008);metal(o,0,[[410*k,.7,1],[760*k,.45,.6]],.6,.028);boom(o,.05,180*k,100,.6,.03,2.2);rush(o,0,.05,t=>1100*exp(-t/.02)+350,.8,t=>.9*exp(-t/.010));},
    // It strikes home: a deep blow through all of it; wood and bronze answer; then, a moment later, his rock.
    tock(o){const k=R(.96,1.05);rush(o,0,.03,t=>1900*exp(-t/.010)+320,.75,t=>2.0*exp(-t/.007));boom(o,0,168*k,49*k,2.4,.19,3.0,.028);boom(o,.001,310*k,118*k,1.25,.060,2.6,.016);metal(o,0,[[143*k,1,1.6],[231*k,.8,1.2],[367*k,.5,.8],[593*k,.28,.5]],.85,.115);boom(o,.090,120,62,.75,.085,2.2);rush(o,.010,.55,t=>420*exp(-t/.16)+110,.7,t=>1.15*exp(-t/.11));boom(o,.155,96,44,.62,.17,2,.05);for(let i=0;i<9;i++)boom(o,R(.12,.62),R(160,340),120,R(.05,.14),.018,2.2,.006);},
    click(o){const k=R(.9,1.1);boom(o,0,260*k,150,1,.016,2.4,.006);rush(o,0,.03,t=>1300,.9,t=>.8*exp(-t/.005));},
    groan(o){creak(o,0,1.15,74,1);creak(o,.12,.95,131,.6);rush(o,0,1.25,t=>230+70*sin(t*5),1.4,t=>.45*sin(PI*min(1,t/1.25)));},
    raise(o){creak(o,0,.26,150,.8);boom(o,.02,190,110,.6,.04,2);},
    // The bell: cast thick, hung in the open: a dull, deep stroke; its hum beats slowly, and goes down into his rock. (No thin high tones.)
    bell(o){rush(o,0,.03,t=>1500*exp(-t/.012)+300,.75,t=>1.8*exp(-t/.007));boom(o,0,190,84,1.7,.16,2.6,.03);const f=92;for(const [q,k,d] of [[1,1.0,2.1],[1.006,.7,2.1],[2,.95,1.30],[2.012,.45,1.2],[2.41,.62,.95],[3.01,.36,.62],[4.05,.24,.42],[5.4,.12,.22]]){const w=TWO*f*q/RATE,h=R(0,6);for(let i=0;i<o.length;i++){const t=i/RATE;o[i]+=k*.8*sin(w*i+h)*exp(-t/d)*min(1,t/.004);}}},
    whoosh(o){rush(o,0,.60,t=>260+560*sin(PI*min(1,t/.42)),.9,t=>1.1*pow(sin(PI*min(1,t/.60)),1.4));rush(o,.03,.5,t=>150,.8,t=>.8*sin(PI*min(1,t/.5)));},
    knock(o){boom(o,0,170,62,1.9,.09,2.8,.02);rush(o,0,.10,t=>700*exp(-t/.03)+200,.8,t=>1.6*exp(-t/.022));metal(o,0,[[188,.8,1],[305,.5,.7]],.6,.05);},
    ring(o){const k=R(.95,1.05);metal(o,0,[[705*k,1,1],[1130*k,.7,.7],[1720*k,.4,.4]],.8,.050);boom(o,0,280,160,.7,.025,2.2,.008);},
    // A hand on its way: heavy iron over iron, without a seam.
    runs(o){const n=o.length,m=6000,x=new Float32Array(n+m),T=n/RATE;rush(x,0,x.length/RATE,t=>170+40*sin(TWO*2*t/T),.9,t=>.8+.25*sin(TWO*5*t/T));for(let i=0;i<34;i++)boom(x,i*T/34*(1)+.004,R(105,150),80,R(.25,.6),.022,2.2,.007);for(let i=0;i<n;i++){const k=i<m?i/m:1;o[i]=x[i]*k+(i<m?x[n+i]*(1-k):0);}}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),r=what==='runs';MAKE[what](o);
    // Little under 38 Hz; its level; no peak that would clip; its end fades out.
    const c=exp(-TWO*38/RATE);{let q=r?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}}
    const k=level/loud(o),n=o.length,top=level*3.0,end=RATE*(what==='bell'?1.4:.012);for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(r?1:min(1,(n-1-i)/end));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  const loudAt=(q,p)=>1/(1+(hypot(q.x-p.x,q.y-p.y-1.4,q.z-p.z)/12)**2),side=(q,p)=>{const x=q.x-p.x,z=q.z-p.z,l=hypot(x,q.y-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;},on=()=>typeof audio!=='undefined'&&audio.part;
  function say(what,v,q,p,o={}){if(on())audio.part(next(what),{v:v*max(loudAt(q,p),FAR[what]||0),pan:side(q,p),rate:RATE,wait:(o&&o.wait)||0});}
  let keys=0;function hum(l,p){if(!on())return;l.forEach((e,i)=>audio.partLoop('clock'+i,next('runs'),e.v*max(.2,loudAt(e.q,p)),side(e.q,p),.9+.25*min(1,e.v),RATE));keys=max(keys,l.length);}
  function halt(){if(on())for(let i=0;i<keys;i++)audio.partLoop('clock'+i,null,0);}
  return {RATE,KINDS,next,warm,loud,make,say,hum,halt};
})();
if(typeof module!=='undefined')module.exports={clockSound};
