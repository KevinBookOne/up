'use strict';
// THE SOUNDS OF THE WATCH LAMP (foe-lamp.js): shot: its machine gun: made as your own guns' shots are (shotParts, turret-sound.js), lower and harder: dense, dry, short, so that a burst is one hammering; sign: it has you: iron stops iron, the red lids fall shut; belt: the crank pulls the belt in: two heavy strokes;
// turn: its old joints as it swings round; knot: a pawl at the end of each stretch of its way; meet: its fire hums as the light lies on you; rock, iron, wood: where its bullets strike; hit: one hits you; ping: a bullet of yours rings off; glass: the glass breaks; flick: it catches fire again; dry: the hammer falls on nothing;
// bell: the stand-in in its room; pull, torn: the belt under the pick; crack: old boards break. Plain arithmetic on samples, no files (Node-tested: foe-lamp-tests.js); audio.js plays them (part). ready(): works them all out, one after the other, from when a level with a lamp is made.
const lampSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,abs}=Math,RATE=32000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={shot:[.42,5,.205],sign:[.60,1,.150],belt:[.62,2,.160],turn:[.95,2,.060],knot:[.34,3,.080],meet:[.70,1,.050],rock:[.42,4,.120],iron:[.40,4,.110],wood:[.34,3,.115],hit:[.45,2,.150],ping:[.34,3,.110],glass:[1.3,1,.150],flick:[1.5,1,.060],dry:[.16,2,.090],pull:[.55,1,.110],torn:[1.5,1,.120],crack:[.8,2,.130],bell:[2.4,1,.105]};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // Something struck: tones [f, how loud, how long (s)].
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=rnd()*.3;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/30);}}}
  // (Heavy iron: many tones close together, all spent within a tenth of a second: it does not sing.)
  const IRON=(f,k=1)=>[[f,1,.050*k],[f*1.41,.85,.045*k],[f*1.93,.7,.036*k],[f*2.67,.55,.028*k],[f*3.71,.42,.020*k],[f*5.3,.3,.013*k]],WOODY=(f,k=1)=>[[f,1,.050*k],[f*1.83,.6,.034*k],[f*2.92,.42,.022*k],[f*4.4,.25,.012*k]];
  const clank=(o,t,f,v,k=1)=>{struck(o,t,IRON(f,k),v,.05);rush(o,t,.04,()=>2600,.8,q=>1.5*v*exp(-q/.005));struck(o,t,[[f*.36,1.2,.045]],v,.6);};
  // Dry iron on iron that catches and lets go, n(t) times a second.
  function grind(o,t0,s,n,l,v){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01)struck(o,t,l,a*R(.6,1));t+=1/max(6,n(t-t0))*R(.7,1.3);}}
  let parts=null;const MAKE={
    // The recipe of your handgun ("dry punch"), a bigger one: two blasts, dull gas, a deep blow, all pressed hard; the bolt slams behind it.
    shot(o){if(typeof shotParts==='undefined'){struck(o,0,[[90,2,.05],[60,2,.07]],1,1);rush(o,0,.2,t=>2600*exp(-t*20)+300,.6,t=>3*exp(-t/.03));return;}
      parts=parts||shotParts(20261229);const {RATE:Q,buf,add,high,blast,roar,snap,thump}=parts,x=buf(.30);add(x,blast(.0014*R(.94,1.06)));add(x,blast(.0044*R(.94,1.06)),.0003,1.1);add(x,roar(.3,5600,300,.024,.048),0,2.7);add(x,high(roar(.3,8800,2600,.05,.012),900),0,.75);add(x,thump(.3,138*R(.96,1.04),46,.026,.078),0,1.25);add(x,snap(.85));for(let i=0;i<x.length;i++)x[i]=tanh(3.1*x[i])/tanh(3.1);
      for(let i=0;i<o.length;i++){const p=i*Q/RATE,j=p|0,f=p-j;if(j+1<x.length)o[i]+=x[j]*(1-f)+x[j+1]*f;}clank(o,.036*R(.95,1.05),R(400,430),.16,.5);},
    sign(o){clank(o,.0,232,1,1.2);clank(o,.085,310,.75,.8);clank(o,.128,296,.40,.6);struck(o,0,[[61,1.6,.10],[92,1.1,.075]],1,.5);rush(o,.0,.28,t=>900*exp(-t*9)+160,.8,t=>.7*exp(-t/.07));rush(o,.10,.45,t=>120+20*sin(t*60),6,t=>.45*bell(t,.08,.45));},
    belt(o){const p=R(.96,1.04);grind(o,.0,.13,()=>95,IRON(610*p,.35),t=>.35*bell(t,.09,.13));clank(o,.13,268*p,1,.9);grind(o,.22,.13,()=>120,IRON(720*p,.3),t=>.30*bell(t,.08,.13));clank(o,.35,198*p,1.25,1.1);struck(o,.35,[[74,1.4,.07]],1,.5);clank(o,.41,420*p,.30,.5);},
    turn(o){const p=R(.92,1.08);grind(o,0,.9,t=>26+30*bell(t,.3,.9),IRON(168*p,.8),t=>.55*bell(t,.25,.9));rush(o,0,.9,t=>(260+150*bell(t,.35,.9))*p,7,t=>.55*bell(t,.3,.9)*(.6+.4*sin(t*83)));rush(o,0,.9,()=>1500*p,3,t=>.10*bell(t,.3,.9)*(.5+.5*sin(t*61)));},
    knot(o){const p=R(.95,1.05);clank(o,0,250*p,.9,.8);clank(o,.075,330*p,.35,.5);struck(o,0,[[84,.8,.06]],1,.3);},
    meet(o){rush(o,0,.7,()=>100,18,t=>1.4*bell(t,.2,.7));rush(o,0,.7,()=>200,20,t=>1.0*bell(t,.2,.7));rush(o,0,.7,()=>3100,2.5,t=>.12*bell(t,.25,.7)*(sin(t*2*PI*50)>.2?1:.15));},
    rock(o){const p=R(.85,1.15);struck(o,0,[[96*p,1.3,.040],[142*p,.9,.030]],1.1,.9);rush(o,0,.02,()=>3900,.7,t=>2.4*exp(-t/.003));rush(o,.001,.16,t=>1900*p*exp(-t*20)+260,.6,t=>1.9*exp(-t/.020));for(let i=0;i<9;i++)rush(o,.05+.32*rnd()**1.4,.04,()=>R(1100,3400),3,t=>.22*min(1,t/.001)*exp(-t/R(.003,.008)));},
    iron(o){const p=R(.8,1.2);rush(o,0,.02,()=>5200,.8,t=>1.6*exp(-t/.003));struck(o,0,IRON(395*p,.9),1);struck(o,.002,IRON(870*p,.5),.6);struck(o,0,[[128*p,.9,.035]],1,.6);if(rnd()<.5)rush(o,.03,.30,t=>(3000-5200*t)*p,11,t=>.30*bell(t,.02,.30));},
    wood(o){const p=R(.85,1.15);struck(o,0,WOODY(236*p,.8),1.1);rush(o,0,.03,()=>3000,.7,t=>1.6*exp(-t/.004));for(let i=0;i<6;i++)rush(o,.004+.16*rnd(),.05,()=>R(900,2800),1.6,t=>.7*exp(-t/R(.004,.010)));},
    hit(o){const p=R(.95,1.05);struck(o,.002,[[82*p,1.4,.07],[123*p,.8,.05]],1.3,.7);rush(o,0,.2,t=>1100*exp(-t*18)+180,.7,t=>1.6*exp(-t/.026));rush(o,0,.02,()=>3000,.8,t=>1.2*exp(-t/.004));},
    ping(o){const p=R(.93,1.08);rush(o,0,.02,()=>5600,.8,t=>1.3*exp(-t/.003));struck(o,.001,IRON(940*p,.55),1);struck(o,.003,IRON(430*p,.6),.55);rush(o,.03,.26,t=>(3200-5600*t)*p,12,t=>.30*bell(t,.02,.25));},
    glass(o){rush(o,0,.03,()=>5200,.7,t=>2.4*exp(-t/.005));rush(o,.002,.22,t=>4200*exp(-t*5)+1500,.8,t=>1.3*exp(-t/.040));struck(o,0,[[104,1.1,.05],[157,.8,.04]],1,.6);for(let i=0;i<46;i++){const t=.02+1.15*rnd()**2.2,f=R(2300,6200);struck(o,t,[[f,.5,R(.006,.020)],[f*1.47,.35,R(.004,.012)]],R(.10,.42)*exp(-t*1.4));}rush(o,.05,.5,()=>900,1.2,t=>.35*bell(t,.02,.5)*(.5+.5*sin(t*190)));},
    flick(o){for(const [t,v] of [[0,1],[.17,.6],[.42,.9],[.55,.5],[.93,1]]){rush(o,t,.05,()=>R(2200,3600),1.2,q=>1.4*v*exp(-q/.006));rush(o,t,.22,()=>100,12,q=>1.1*v*exp(-q/.09));rush(o,t,.16,()=>2900,2.2,q=>.20*v*exp(-q/.06)*(sin(q*2*PI*100)>0?1:.1));}rush(o,1.0,.5,()=>100,16,t=>1.0*bell(t,.2,.5));},
    dry(o){const p=R(.95,1.05);clank(o,0,470*p,.9,.45);clank(o,.045,330*p,.35,.4);},
    pull(o){clank(o,0,300,.6,.6);for(let i=0;i<9;i++)clank(o,.05+.045*i*(1+.04*i),R(420,640),.55*(1-i/12),.35);rush(o,.04,.4,()=>1700,1.4,t=>.45*bell(t,.08,.4)*(.6+.4*sin(t*140)));},
    torn(o){clank(o,0,240,1,.9);rush(o,0,.05,()=>2600,.8,t=>1.4*exp(-t/.010));for(let i=0;i<34;i++){const t=.06+1.3*pow(i/34,1.25);clank(o,t,R(360,700),.62*(1-i/40),.35);}struck(o,.02,[[88,1,.07]],1,.4);},
    crack(o){for(let i=0,t=0;i<9&&t<.5;i++){struck(o,t,WOODY(R(170,420),.8),R(.5,1.1));rush(o,t,.05,()=>R(900,2600),1.4,q=>1.2*exp(-q/.008));t+=R(.012,.08);}struck(o,.02,[[72,1.2,.08]],1,.4);},
    // (Only for the stand-in in its test room.)
    bell(o){struck(o,0,[[262,.5,.60],[523,1,.42],[628,.8,.34],[786,.6,.26],[1050,.5,.17],[1410,.35,.10],[2010,.25,.05]],1);clank(o,0,540,.5,.4);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 45 Hz; its level; no peak that would clip; the last 20 ms fade out.
    const c=exp(-2*PI*45/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=level*3.4;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*min(1,(n-1-i)/(RATE*.02));return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  function ready(){const l=[];for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)l.push([k,i]);const one=()=>{const q=l.shift();if(!q)return;const [k,i]=q;(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));if(typeof setTimeout==='function')setTimeout(one,30);else one();};one();}
  return {RATE,KINDS,next,ready,loud,make};
})();
if(typeof module!=='undefined')module.exports={lampSound};
