'use strict';
// THE SOUNDS OF THE HARPOON GUN (harpoon.js), from the way of the old handgun: dense, dry, short, heavy; no long echo, no singing metal. take: hands on its bar; load: a bolt is lifted, slides into the barrel; loaded: it is home; shot; strike: the bolt goes into rock; tight: the weight falls and the rope is pulled tight; rings: it glances off iron; gives: a bolt tears out of the rock; winds: a rope is wound in;
// grab, letgo: a pick over the rope, off it; hook: hand over hand; bump: feet first against rock; slide: down a rope, round and round. Plain arithmetic on samples, no files (Node-tested: harpoon-tests.js); audio.js plays them (part, partLoop). ready(): works them all out, as a level with the gun is made. (Nobody who made them has heard them: measured only.)
const harpoonSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={take:[.35,2,.075],load:[1.35,2,.075],loaded:[.4,2,.105],shot:[.95,3,.200],strike:[.6,3,.140],tight:[.75,3,.120],rings:[.5,3,.125],gives:[.7,2,.110],winds:[1.5,1,.060],grab:[.3,3,.085],letgo:[.25,2,.050],hook:[.16,5,.060],bump:[.4,3,.120],slide:[1.2,1,.080]};
  let seed=20261232;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds. low: all of it under f(t).
  function rush(o,t0,s,f,q,v,low=false){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=(low?l:y*k)*v(t);}}
  // Something struck: tones [f, how loud, how long (s)]; glide: it begins so much higher.
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/30);}}}
  const WOODY=(f,k=1)=>[[f,1,.050*k],[f*1.83,.6,.034*k],[f*2.92,.42,.022*k],[f*4.4,.25,.012*k]],IRON=(f,k=1)=>[[f,1,.055*k],[f*1.59,.72,.045*k],[f*2.31,.60,.035*k],[f*3.27,.42,.025*k],[f*4.61,.30,.018*k]];
  // Rope or wood under a load: it catches and lets go, n(t) times a second.
  function strain(o,t0,s,n,l,v){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01)struck(o,t,l,a);t+=1/max(6,n(t-t0))*R(.75,1.25);}}
  const thread=(o,t,v)=>rush(o,t,.05,()=>R(1100,2700),2.2,q=>v*min(1,q/.001)*exp(-q/R(.004,.009)));
  const MAKE={
    take(o){const p=R(.95,1.05);struck(o,.004,WOODY(240*p,.7),.8);struck(o,.03,IRON(330*p,.7),.4);rush(o,0,.10,()=>800,.8,t=>.5*exp(-t/.02));struck(o,.12,IRON(265*p,.6),.3);},
    // Its rope draws tight over the wheel and lifts it; its tail knocks against the mouth; it slides down the barrel.
    load(o){const p=R(.95,1.05);struck(o,.01,WOODY(210*p,.8),.55);strain(o,.05,.72,t=>34-14*t,[[290*p,1,.011],[505*p,.6,.007]],t=>.30*bell(t,.12,.72));for(let i=0;i<5;i++)rush(o,.08+i*.13,.06,()=>R(600,1300),1.6,t=>.12*bell(t,.02,.06));struck(o,.88,IRON(310*p,.8),.55);struck(o,.88,[[128*p,1,.035]],.5,.3);rush(o,1.0,.34,t=>(520+1100*t)*p,2.6,t=>.55*bell(t,.29,.34));strain(o,1.02,.30,t=>60+90*t,IRON(520*p,.12),t=>.18*bell(t,.24,.30));},
    loaded(o){const p=R(.96,1.04);struck(o,.004,[[118*p,1,.045],[176*p,.7,.035]],1.2,.4);struck(o,.004,IRON(255*p,1),.8);rush(o,0,.07,()=>1800,.8,t=>.9*exp(-t/.010));struck(o,.075,IRON(390*p,.5),.45);},
    // Powder: a hard crack, the weight of it right behind, the barrel's bronze for a moment, the stage under it; then only the rope that runs out.
    shot(o){const p=R(.96,1.04);rush(o,0,.05,()=>5200,.7,t=>1.5*exp(-t/.0035));rush(o,.001,.30,t=>3400*exp(-t*18)+240,.75,t=>3.0*exp(-t/.030)+.55*exp(-t/.085),true);struck(o,.001,[[58*p,1.5,.095],[87*p,1.0,.065],[133*p,.6,.040]],1.5,1.1);struck(o,.004,IRON(212*p,1.2),.42,.05);struck(o,.02,WOODY(128*p,1.3),.55);struck(o,.055,WOODY(171*p,.9),.28);rush(o,.09,.75,t=>1500-500*t,1.6,t=>.13*bell(t,.10,.72)*(.75+.25*sin(t*230)));},
    strike(o){const p=R(.94,1.06);struck(o,.002,[[92*p,1,.060],[147*p,.8,.042]],1.3,.5);rush(o,0,.14,t=>2900*exp(-t*22)+420,.7,t=>1.5*exp(-t/.016));struck(o,.003,IRON(286*p,.9),.55);for(let i=0;i<10;i++)rush(o,.07+.42*rnd()**1.4,.05,()=>R(800,2400),3,t=>.24*min(1,t/.001)*exp(-t/R(.005,.012)));},
    tight(o){const p=R(.95,1.05);rush(o,0,.05,()=>1900,.9,t=>.9*exp(-t/.008));struck(o,.002,[[74*p,1.2,.075],[111*p,.8,.055],[163*p,.5,.04]],1.2,.9);strain(o,.02,.32,t=>120-240*t,[[310*p,1,.012],[545*p,.6,.008]],t=>.42*exp(-t/.12));struck(o,.16,WOODY(150*p,1.1),.55);struck(o,.17,[[64*p,.9,.07]],.7,.3);for(let i=0;i<6;i++)thread(o,.05+i*R(.03,.07),.3);},
    rings(o){const p=R(.93,1.07);rush(o,0,.03,()=>4600,.8,t=>1.3*exp(-t/.005));struck(o,.001,IRON(318*p,1.15),1);struck(o,.003,IRON(507*p,.7),.6);struck(o,.002,[[104*p,1,.045]],.9,.4);struck(o,.13,IRON(352*p,.6),.28);},
    gives(o){const p=R(.95,1.05);for(let i=0,t=0;i<6&&t<.30;i++){rush(o,t,.06,()=>R(700,1900),1.4,q=>.9*exp(-q/.010));struck(o,t,WOODY(R(170,300),.6),R(.3,.7));t+=R(.02,.07);}struck(o,.03,[[88*p,1,.06]],.9,.4);for(let i=0;i<12;i++)rush(o,.2+.42*rnd(),.05,()=>R(600,1700),2.5,t=>.22*min(1,t/.001)*exp(-t/R(.006,.014)));},
    winds(o){for(let i=0;i<20;i++){const t=.04+i*.070;struck(o,t,IRON(R(290,330),.22),.55);rush(o,t,.02,()=>2400,1,q=>.35*exp(-q/.003));}rush(o,0,1.45,t=>620,3,t=>.10*bell(t,.3,1.45));},
    grab(o){const p=R(.94,1.06);struck(o,.002,IRON(430*p,.5),.6);for(let i=0;i<5;i++)thread(o,.004+i*.022,.55);struck(o,.02,[[132*p,1,.04]],.7,.3);},
    letgo(o){for(let i=0;i<5;i++)thread(o,i*.016,.5);rush(o,.02,.18,()=>520,1,t=>.3*bell(t,.04,.18));},
    hook(o){const p=R(.92,1.08);struck(o,.001,IRON(470*p,.28),.5);for(let i=0;i<4;i++)thread(o,.004+i*.018,.7);},
    bump(o){const p=R(.94,1.06);struck(o,.002,[[78*p,1.2,.06],[117*p,.8,.045]],1.2,.6);rush(o,0,.16,t=>1100*exp(-t*16)+200,.7,t=>1.4*exp(-t/.024));for(let i=0;i<7;i++)rush(o,.05+.25*rnd(),.05,()=>R(700,1900),3,t=>.2*min(1,t/.001)*exp(-t/R(.005,.011)));},
    // Iron on hemp: dull, grainy; its end goes over into its beginning.
    slide(o){const n=o.length,m=round(.2*RATE),x=new Float32Array(n+m);rush(x,0,(n+m)/RATE,()=>760,1.1,()=>.8);rush(x,0,(n+m)/RATE,()=>1900,1.6,()=>.22);strain(x,0,(n+m)/RATE,()=>64,[[350,1,.006],[610,.6,.004]],()=>R(.08,.30));for(let i=0;i<n;i++){const k=i<m?i/m:1;o[i]=x[i]*sqrt(k)+(i<m?x[n+i]*sqrt(1-k):0);}},
  };
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),round_=what==='slide';MAKE[what](o);
    // Little under 55 Hz; its level; no peak that would clip; the last 20 ms fade out (not of what goes round).
    if(!round_){const c=exp(-2*PI*55/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}}const k=level/loud(o),n=o.length,top=level*3.4;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(round_?1:min(1,(n-1-i)/(RATE*.02)));return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,next,ready,loud};
})();
if(typeof module!=='undefined')module.exports={harpoonSound};
