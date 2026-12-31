'use strict';
// THE SOUNDS OF THE SIEGE ARM (siege-arm.js), from the way of the old handgun: dense, dry, short, heavy; no long echo, no singing metal. strike: the pick into a thick tight rope, the iron jaw springs open; cracks: all its timber takes the shudder; goes: the drum runs free, the arm rushes up; beam: it strikes the beam, wood on sacking on wood; land: you come down on his rock; winds: his step takes up the drum; tooth: one tooth of the wheel; set: the jaw shuts, the rope is tight;
// wind: round and round: the air as one flies. Plain arithmetic on samples, no files (Node-tested: siege-arm-tests.js; the tools: slide-rope-sound.js); audio.js plays them (part, partLoop). ready(): works them all out, as a level with the arm is made. (Nobody who made them has heard them: measured only.)
const siegeArmSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={strike:[.55,3,.170],cracks:[.80,3,.110],goes:[.85,2,.185],beam:[1.0,3,.270],land:[.60,3,.190],winds:[.95,3,.100],tooth:[.22,5,.110],set:[.50,2,.150],wind:[2.4,1,.090]},ROUND=/^wind$/;
  let seed=20261251;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds. low: all of it under f(t).
  function rush(o,t0,s,f,q,v,low=false){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=(low?l:y*k)*v(t);}}
  // Something struck: tones [f, how loud, how long (s)]; glide: it begins so much higher.
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/30);}}}
  const WOODY=(f,k=1)=>[[f,1,.050*k],[f*1.83,.6,.034*k],[f*2.92,.42,.022*k],[f*4.4,.25,.012*k]],IRON=(f,k=1)=>[[f,1,.055*k],[f*1.59,.72,.045*k],[f*2.31,.60,.035*k],[f*3.27,.42,.025*k],[f*4.61,.30,.018*k]];
  // Rope or wood under a load: it catches and lets go, n(t) times a second.
  function strain(o,t0,s,n,l,v){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01)struck(o,t,l,a);t+=1/max(6,n(t-t0))*R(.75,1.25);}}
  const thread=(o,t,v)=>rush(o,t,.05,()=>R(1100,2700),2.2,q=>v*min(1,q/.001)*exp(-q/R(.004,.009)));
  // What goes round and round: its end goes over into its beginning.
  const round_=(o,f)=>{const n=o.length,m=round(.2*RATE),x=new Float32Array(n+m);f(x,(n+m)/RATE);for(let i=0;i<n;i++){const k=i<m?i/m:1;o[i]=x[i]*sqrt(k)+(i<m?x[n+i]*sqrt(1-k):0);}};
  const MAKE={
    // The pick bites into hemp as hard as wood; the rope jumps, low; the iron beside it springs open.
    strike(o){const p=R(.95,1.05);rush(o,0,.04,()=>1900,.8,t=>1.0*exp(-t/.006));struck(o,.001,WOODY(171*p,.9),1);struck(o,.004,[[74*p,1.5,.085],[111*p,1,.055],[167*p,.5,.035]],1.2,.8);struck(o,.045+.01*rnd(),IRON(318*p,.75),.9);struck(o,.052,IRON(521*p,.4),.45);rush(o,.045,.05,()=>3300,.9,t=>.6*exp(-t/.004));strain(o,.09,.36,t=>120-210*t,[[240*p,1,.012],[431*p,.5,.007]],t=>.42*exp(-t/.13));for(let i=0;i<8;i++)thread(o,.006+i*R(.012,.035),.5);},
    cracks(o){const p=R(.93,1.07);strain(o,0,.70,t=>30+70*t,[[128*p,1,.026],[231*p,.8,.016],[402*p,.4,.009]],t=>.62*bell(t,.30,.70));for(const [t,v] of [[.05,.6],[.17,.9],[.27+.03*rnd(),1.1]]){struck(o,t,WOODY(R(190,260),.8),v);rush(o,t,.03,()=>2100,.9,q=>.7*v*exp(-q/.004));}struck(o,.12,[[62*p,1,.09]],.5,.2);},
    // The drum rattles off faster and faster, the rope burns over the block, and the arm takes the air with it.
    goes(o){const p=R(.96,1.04);struck(o,.001,[[58*p,1.6,.10],[88*p,1,.07]],1.1,.8);let t=.01;for(let i=0;t<.62;i++){struck(o,t,WOODY(150*p+190*t,.45),.55*min(1,t*4+.3));struck(o,t+.003,IRON(286*p+160*t,.25),.22);t+=max(.014,.062-.085*t)*R(.9,1.1);}rush(o,0,.72,t=>240+1150*pow(min(1,t/.55),2),.8,t=>1.7*bell(t,.50,.72));rush(o,.05,.60,t=>1300+1500*t,1.3,t=>.42*bell(t,.48,.60));},
    // Wood on sacking on wood: a blow in the chest, then the whole frame groans.
    beam(o){const p=R(.95,1.05);struck(o,.001,[[41*p,2.2,.16],[59*p,1.8,.12],[86*p,1.3,.08],[127*p,.8,.05]],1.6,1.1);rush(o,0,.26,t=>1500*exp(-t*20)+190,.7,t=>2.4*exp(-t/.030),true);struck(o,.004,WOODY(143*p,1.5),1.1);struck(o,.009,WOODY(238*p,1.0),.7);struck(o,.034,IRON(247*p,.6),.42);struck(o,.150,[[52*p,1,.09],[79*p,.7,.06]],.7,.5);struck(o,.152,WOODY(166*p,1),.45);strain(o,.10,.78,t=>66-44*t,[[139*p,1,.024],[262*p,.6,.014]],t=>.44*exp(-t/.26));for(let i=0;i<12;i++)rush(o,.12+.7*rnd(),.05,()=>R(400,1500),2.4,t=>.20*min(1,t/.001)*exp(-t/R(.006,.016)));},
    // Boots, knees, a hand on his stone; crumbs.
    land(o){const p=R(.94,1.06);struck(o,.001,[[49*p,1.9,.085],[72*p,1.4,.06],[109*p,.8,.04]],1.5,.9);rush(o,0,.16,t=>1300*exp(-t*18)+260,.7,t=>1.7*exp(-t/.022),true);struck(o,.07+.02*rnd(),[[88*p,1,.045],[131*p,.6,.03]],.75,.5);rush(o,.07,.08,()=>900,.8,t=>.7*exp(-t/.012));for(let i=0;i<16;i++)rush(o,.05+.48*pow(rnd(),1.4),.05,()=>R(700,2600),2.4,t=>.30*min(1,t/.001)*exp(-t/R(.004,.011)));},
    winds(o){const p=R(.93,1.07);struck(o,.004,[[57*p,1.2,.09],[84*p,.8,.06]],.9,.5);struck(o,.010,WOODY(161*p,1),.5);strain(o,.04,.86,t=>24+26*bell(t,.4,.86),[[118*p,1,.026],[214*p,.8,.017],[371*p,.35,.010]],t=>.62*bell(t,.30,.86));rush(o,.05,.80,()=>330,.9,t=>.22*bell(t,.4,.80));},
    tooth(o){const p=R(.92,1.08);struck(o,.001,IRON(233*p,.8),1);struck(o,.0015,IRON(414*p,.45),.5);struck(o,.002,[[94*p,1.1,.045]],1,.5);rush(o,0,.03,()=>2900,.8,t=>.9*exp(-t/.004));struck(o,.036+.01*rnd(),IRON(279*p,.4),.35);struck(o,.003,WOODY(176*p,.7),.5);},
    set(o){const p=R(.95,1.05);struck(o,.001,IRON(207*p,1),1);struck(o,.002,[[66*p,1.6,.085],[99*p,1,.055]],1.3,.8);rush(o,0,.05,()=>2400,.8,t=>1.1*exp(-t/.006));struck(o,.055,WOODY(139*p,1.1),.7);struck(o,.090,[[82*p,1,.07],[164*p,.5,.05]],.7,.1);strain(o,.06,.34,t=>80-120*t,[[189*p,1,.016],[338*p,.5,.009]],t=>.36*exp(-t/.14));},
    wind(o){round_(o,(x,s)=>{rush(x,0,s,t=>430+130*sin(t*2*PI/2.4*1)+60*sin(t*2*PI/2.4*3+1),.8,t=>.8*(.85+.15*sin(t*2*PI/2.4*2)));rush(x,0,s,()=>1150,1.2,t=>.20*(.7+.3*sin(t*2*PI/2.4*4+2)));});},
  };
  const p_=()=>R(.95,1.05);
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),on=ROUND.test(what);MAKE[what](o);
    // Little under 55 Hz; its level; no peak that would clip; the last 20 ms fade out (not of what goes round).
    if(!on){const c=exp(-2*PI*55/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}}const k=level/loud(o),n=o.length,top=level*3.4;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(on?1:min(1,(n-1-i)/(RATE*.02)));return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,next,ready,loud};
})();
if(typeof module!=='undefined')module.exports={siegeArmSound};
