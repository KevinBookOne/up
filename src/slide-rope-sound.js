'use strict';
// THE SOUNDS OF THE SLIDE ROPE (slide-rope.js), from the way of the old handgun: dense, dry, short, heavy; no long echo, no singing metal. hook: the pick comes down over the hawser and your weight falls into it; jerk: the slide begins; band: over an iron band; hand: hand over hand; press: the second pick is laid across; letgo; land: boots on old boards; bump: into the sacking round the low post; creak: post and rope take the load;
// run, brake, wind: round and round: iron over hemp with wire in it, iron pressed across it, the air. Plain arithmetic on samples, no files (Node-tested: slide-rope-tests.js); audio.js plays them (part, partLoop). ready(): works them all out, as a level with the rope is made. (Nobody who made them has heard them: measured only.)
const slideRopeSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={hook:[.55,3,.135],jerk:[.40,2,.085],band:[.22,5,.115],hand:[.16,4,.060],press:[.30,3,.090],letgo:[.25,2,.050],land:[.45,3,.120],bump:[.65,3,.165],creak:[.70,2,.060],run:[1.4,1,.085],brake:[1.2,1,.120],wind:[2.4,1,.070]},ROUND=/^(run|brake|wind)$/;
  let seed=20261241;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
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
    // Iron on iron wire, dull because hemp lies under it; right behind it the weight: rope and post take it with a low knock and a short groan.
    hook(o){const p=R(.95,1.05);rush(o,0,.04,()=>3100,.8,t=>1.1*exp(-t/.005));struck(o,.001,IRON(372*p,.55),.75);struck(o,.018,WOODY(188*p,.8),.6);struck(o,.075,[[69*p,1.3,.075],[104*p,.9,.055],[151*p,.5,.04]],1.25,.7);strain(o,.08,.36,t=>95-190*t,[[262*p,1,.013],[470*p,.55,.008]],t=>.40*exp(-t/.13));for(let i=0;i<7;i++)thread(o,.004+i*R(.02,.05),.45);},
    jerk(o){const p=R(.95,1.05);struck(o,.002,[[78*p,1,.06],[121*p,.7,.045]],1.1,.6);strain(o,.01,.22,t=>120-250*t,[[300*p,1,.011],[520*p,.6,.007]],t=>.45*exp(-t/.09));for(let i=0;i<4;i++)thread(o,.004+i*.024,.5);},
    band(o){const p=R(.90,1.10);rush(o,0,.03,()=>4200,.8,t=>1.0*exp(-t/.0035));struck(o,.001,IRON(338*p,.55),1);struck(o,.0015,IRON(611*p,.32),.5);struck(o,.002,[[126*p,1,.040]],.9,.4);struck(o,.030+.01*rnd(),IRON(420*p,.30),.35);},
    hand(o){const p=R(.92,1.08);struck(o,.001,IRON(430*p,.28),.5);for(let i=0;i<4;i++)thread(o,.004+i*.018,.7);},
    press(o){const p=R(.94,1.06);struck(o,.001,IRON(296*p,.6),.8);struck(o,.003,[[98*p,1,.05]],.8,.4);rush(o,.01,.24,t=>1500+900*t,1.1,t=>.9*exp(-t/.07));for(let i=0;i<5;i++)thread(o,.01+i*.026,.6);},
    letgo(o){for(let i=0;i<5;i++)thread(o,i*.016,.5);struck(o,.004,IRON(395*p_(),.3),.35);rush(o,.02,.18,()=>520,1,t=>.3*bell(t,.04,.18));},
    land(o){const p=R(.94,1.06);for(const [t,k] of [[.002,1],[.105+.03*rnd(),.62]]){struck(o,t,[[86*p,1.1,.05],[133*p,.8,.038]],1.1*k,.5);struck(o,t+.002,WOODY(204*p*(k<1?1.13:1),.75),.7*k);rush(o,t,.06,()=>900,.8,q=>.9*k*exp(-q/.010));}strain(o,.05,.16,()=>58,[[330*p,1,.010]],()=>.16);},
    bump(o){const p=R(.95,1.05);struck(o,.002,[[54*p,1.5,.095],[81*p,1.1,.07],[122*p,.6,.045]],1.5,.9);rush(o,0,.20,t=>900*exp(-t*14)+170,.7,t=>1.6*exp(-t/.030),true);struck(o,.012,WOODY(142*p,1.2),.6);strain(o,.05,.34,t=>70-90*t,[[205*p,1,.016],[372*p,.6,.010]],t=>.34*exp(-t/.13));for(let i=0;i<9;i++)rush(o,.08+.4*rnd(),.05,()=>R(500,1500),2.5,t=>.18*min(1,t/.001)*exp(-t/R(.006,.014)));},
    creak(o){const p=R(.93,1.07);strain(o,.02,.62,t=>26+30*bell(t,.25,.62),[[172*p,1,.020],[318*p,.7,.013],[536*p,.35,.008]],t=>.5*bell(t,.20,.62));struck(o,.05,[[92*p,1,.05]],.35,.3);},
    run(o){round_(o,(x,s)=>{rush(x,0,s,()=>880,1.0,()=>.75);rush(x,0,s,()=>2300,1.5,t=>.34*(.8+.2*sin(t*2*PI*5)));strain(x,0,s,()=>92,[[410,1,.0045],[742,.6,.003]],()=>R(.10,.34));strain(x,0,s,()=>23,[[148,1,.012]],()=>R(.10,.30));});},
    brake(o){round_(o,(x,s)=>{rush(x,0,s,()=>1450,1.3,t=>.9*(.82+.18*sin(t*2*PI*15)));rush(x,0,s,()=>3300,1.6,()=>.30);rush(x,0,s,()=>420,1.1,()=>.55);strain(x,0,s,()=>61,[[286,1,.008],[531,.7,.005]],()=>R(.2,.55));});},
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
if(typeof module!=='undefined')module.exports={slideRopeSound};
