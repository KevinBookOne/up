'use strict';
// THE SOUNDS OF THE LEDGE KEEPER (foe-keeper.js): old stone and rusty iron, heavy and low, never a voice. wake: stone that has stood for years comes loose; step; sign: .8 s before he throws you over the edge, always the same: his bar knocks on his chest, is drawn over the stone, and under it all of him strains; lift: the smaller sign before he only pushes; shove, stamp: the blow; hit: it meets you;
// ping: a bullet on him; ring: a pick, in vain; scrape: his heels over the rock; thud: his back against the rock; edge: he staggers, gravel runs over the edge; catch: his foot is on the ledge again; tip: he leans out too far: a long low tone goes down; fall: the air about him; breaks: far below. Plain arithmetic on samples, no files (Node-tested: foe-keeper-tests.js); audio.js plays them (part). ready(): works them all out, as a level with one is made.
const keeperSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,tanh,tan,abs}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={step:[.46,4,.115],wake:[1.50,1,.105],sign:[.86,1,.135],lift:[.50,1,.080],shove:[.46,2,.170],stamp:[.66,2,.190],hit:[.50,2,.140],ping:[.36,3,.120],ring:[.42,3,.090],scrape:[.64,3,.150],thud:[.46,2,.140],edge:[1.50,1,.110],catch:[.62,1,.130],tip:[1.15,1,.125],fall:[1.70,1,.095],breaks:[2.70,1,.140]};
  let seed=20270101;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // Something struck: tones [f, how loud, how long (s)].
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/30);}}}
  const STONE=(f,k=1)=>[[f,1,.046*k],[f*1.47,.7,.034*k],[f*2.19,.5,.024*k],[f*3.35,.3,.014*k]],IRON=(f,k=1)=>[[f,1,.11*k],[f*1.59,.72,.09*k],[f*2.31,.60,.07*k],[f*3.27,.42,.05*k],[f*4.61,.30,.035*k],[f*6.13,.2,.025*k]],DEEP=(f,k=1)=>[[f,1.5,.085*k],[f*1.5,1.1,.065*k],[f*2.26,.6,.042*k]];
  // Stone over stone: it catches and lets go, n(t) times a second, no two alike.
  function grind(o,t0,s,n,f,v){let t=t0;while(t<t0+s){const q=t-t0,a=v(q);if(a>.01){struck(o,t,STONE(f*R(.8,1.25),.45),a*R(.5,1));rush(o,t,.02,()=>f*R(4,9),1.2,u=>1.1*a*exp(-u/.004));}t+=1/max(5,n(q))*R(.6,1.4);}}
  // Small stones that run away: n of them from a to b s.
  const grit=(o,a,b,n,v,lo=900,hi=3200)=>{for(let i=0;i<n;i++)rush(o,a+(b-a)*rnd(),.05,()=>R(lo,hi),3,t=>v*R(.4,1)*min(1,t/.001)*exp(-t/R(.003,.010)));};
  const MAKE={
    // (The heel, then all his weight, then the iron on him.)
    step(o){const p=R(.93,1.07);rush(o,0,.02,()=>2600,.7,t=>1.0*exp(-t/.004));struck(o,.002,STONE(172*p),.7);struck(o,.016,DEEP(50*p),1.35,.6);rush(o,.014,.16,t=>760*exp(-t*14)+170,.7,t=>1.3*exp(-t/.028));struck(o,.060,IRON(231*p,.30),.16);struck(o,.105,IRON(318*p,.24),.09);grit(o,.04,.34,7,.16);},
    wake(o){grind(o,0,.95,t=>16+44*t,118,t=>.20+.55*bell(t,.55,.95));rush(o,0,1.0,t=>300+260*t,1.6,t=>.50*bell(t,.5,1.0)*(.55+.45*abs(sin(t*37))));struck(o,.34,IRON(146,.7),.22);struck(o,.98,STONE(140,1.6),.9);struck(o,.99,DEEP(47,1.3),1.3,.5);rush(o,.98,.2,t=>700*exp(-t*12)+160,.7,t=>1.2*exp(-t/.035));struck(o,1.05,IRON(205,.6),.30);grit(o,.3,1.4,26,.17);},
    sign(o){struck(o,0,IRON(188,.8),.85);struck(o,.002,STONE(150,1.2),.8);struck(o,.004,DEEP(56,.9),.9,.5);rush(o,0,.03,()=>3000,.8,t=>1.0*exp(-t/.006));
      // (The bar over the stone, higher and higher; under it he strains.)
      grind(o,.12,.62,t=>60+70*t,196,t=>.10+.30*t/.62);rush(o,.10,.68,t=>700+1500*t,2.6,t=>.34*min(1,t*5)*(t>.60?max(0,(.68-t)*12):1)*(.6+.4*abs(sin(t*83))));let a=0,b=0;for(let j=round(.08*RATE);j<round(.82*RATE);j++){const q=j/RATE,k=(q-.08)/.74,f=44+19*k*k;a+=2*PI*f/RATE;b+=2*PI*f*1.497/RATE;o[j]+=(.12+.50*k*k)*min(1,(.82-q)*34)*tanh(1.6*(sin(a)+.55*sin(b)+.3*sin(2*a)))*(.8+.2*sin(2*PI*19*q));}},
    lift(o){struck(o,0,IRON(241,.5),.5);grind(o,.05,.32,t=>58+60*t,176,t=>.14+.5*t);rush(o,.04,.36,t=>620+900*t,2.2,t=>.24*bell(t,.2,.36));},
    shove(o){const p=R(.96,1.04);rush(o,0,.24,t=>420+1500*bell(t,.09,.24),1.3,t=>1.5*bell(t,.085,.24));struck(o,.075,DEEP(54*p),1.2,.7);struck(o,.078,STONE(138*p,1.1),.7);struck(o,.085,IRON(208*p,.6),.42);rush(o,.075,.14,t=>1100*exp(-t*18)+220,.7,t=>1.2*exp(-t/.026));grit(o,.12,.40,6,.14);},
    stamp(o){const p=R(.96,1.04);rush(o,0,.03,()=>3600,.6,t=>2.0*exp(-t/.005));struck(o,.001,DEEP(43*p,1.25),1.6,.9);struck(o,.001,STONE(128*p,1.5),1.0);rush(o,.001,.2,t=>1200*exp(-t*14)+180,.6,t=>1.9*exp(-t/.036));struck(o,.03,IRON(222*p,.45),.28);grit(o,.05,.58,20,.24);},
    hit(o){const p=R(.95,1.05);struck(o,.002,[[78*p,1.3,.07],[117*p,.8,.05]],1.3,.7);rush(o,0,.2,t=>900*exp(-t*16)+170,.7,t=>1.6*exp(-t/.03));struck(o,.004,IRON(262*p,.35),.35);rush(o,.02,.32,()=>390,.9,t=>.28*bell(t,.05,.32));},
    // (Lead on stone: a hard dry crack, chips; the iron on him rings a moment after.)
    ping(o){const p=R(.92,1.08);rush(o,0,.02,()=>5200,.7,t=>2.3*exp(-t/.0032));struck(o,.001,STONE(388*p,.8),1.1);struck(o,.002,DEEP(92*p,.5),.7,.9);rush(o,.001,.08,t=>2600*exp(-t*26)+500,.7,t=>1.4*exp(-t/.013));struck(o,.006,IRON(520*p,.45),.34);rush(o,.03,.2,t=>(2500-4200*t)*p,11,t=>.16*bell(t,.02,.2));grit(o,.03,.30,9,.18,1400,4200);},
    ring(o){const p=R(.94,1.07);rush(o,0,.015,()=>4600,.8,t=>1.5*exp(-t/.003));struck(o,.001,IRON(412*p,.85),.9);struck(o,.001,STONE(240*p,.9),.8);grit(o,.02,.2,4,.16);},
    scrape(o){const p=R(.94,1.06);grind(o,0,.46,t=>150*exp(-t*4.2)+22,150*p,t=>.85*(1-t/.46)**.7+.05);rush(o,0,.50,t=>(1700*exp(-t*3.4)+380)*p,1.3,t=>1.05*max(0,1-t/.5)**1.2*(.5+.5*abs(sin(t*71))));rush(o,0,.46,t=>300*exp(-t*2)+90,1.0,t=>.9*(1-t/.46));struck(o,.40,DEEP(52*p,.9),.8,.4);struck(o,.405,STONE(130*p),.5);struck(o,.43,IRON(215*p,.35),.18);grit(o,.1,.60,12,.20,1500,4600);},
    thud(o){const p=R(.95,1.05);struck(o,0,DEEP(49*p,1.1),1.4,.6);struck(o,0,STONE(122*p,1.4),1.0);rush(o,0,.18,t=>900*exp(-t*16)+180,.7,t=>1.5*exp(-t/.03));struck(o,.012,IRON(196*p,.4),.24);grit(o,.04,.42,12,.22);},
    // (To and fro, each time a little farther, as his arms go: foe-keeper-moves.js.)
    edge(o){for(let i=0;i<4;i++){const t=.06+.37*i;grind(o,t,.26,()=>34,104+8*i,q=>(.30+.12*i)*bell(q,.12,.26));struck(o,t+.10,IRON(R(190,270),.40),.22+.05*i);}rush(o,0,1.46,t=>240+50*sin(t*6.4),1.4,t=>.34*(.35+.65*sin(t*6.4)**2)*min(1,t*6));grit(o,0,1.4,46,.24,1100,4200);grit(o,.5,1.45,24,.10,500,1200);},
    catch(o){rush(o,0,.2,t=>500+400*t,1.3,t=>.5*bell(t,.14,.2));struck(o,.19,DEEP(47,1.15),1.5,.6);struck(o,.19,STONE(134,1.3),.9);rush(o,.19,.2,t=>950*exp(-t*15)+170,.7,t=>1.5*exp(-t/.03));struck(o,.25,IRON(224,.5),.30);struck(o,.33,IRON(288,.35),.15);grit(o,.22,.58,10,.18);},
    // (Like a great stone that gives up; the tone is the hollow of his helmet.)
    tip(o){grind(o,0,.60,t=>26+70*t,112,t=>.35+.5*t);rush(o,0,.72,t=>360+500*t,1.5,t=>.6*bell(t,.5,.72));let a=0,b=0;for(let j=0;j<o.length;j++){const q=j/RATE,f=98*exp(-q*.62);a+=2*PI*f/RATE;b+=2*PI*f*1.19/RATE;o[j]+=.62*bell(q,.34,1.13)*(sin(a)+.45*sin(b)+.25*sin(2*a)+.12*sin(3*a));}grit(o,.1,1.0,34,.24);struck(o,.62,IRON(171,.7),.30);},
    fall(o){rush(o,0,1.68,t=>260+340*t,1.1,t=>.85*bell(t,.7,1.68));rush(o,0,1.66,t=>760+500*t,2.4,t=>.24*bell(t,.9,1.66)*(.6+.4*sin(t*21)));for(const [t,f,v] of [[.18,212,.30],[.55,176,.24],[.98,190,.15],[1.3,158,.08]])struck(o,t,IRON(f,.6),v);},
    breaks(o){for(const [t,v] of [[.02,1.1],[.30,.55],[.52,.72],[.95,.34],[1.35,.20],[1.72,.12]]){struck(o,t,DEEP(R(40,52),1.5),v*1.3,.4);struck(o,t,STONE(R(96,150),1.8),.8*v);rush(o,t,.5,q=>850*exp(-q*7)+150,.7,q=>1.4*v*exp(-q/.07));}struck(o,.03,IRON(163,1.5),.34);struck(o,.56,IRON(228,1.3),.24);struck(o,1.0,IRON(297,1.1),.14);grit(o,.05,2.5,70,.22,350,1500);
      // (From far below: little of it above 1100 Hz.)
      const c=1-exp(-2*PI*1100/RATE);let a=0;for(let i=0;i<o.length;i++){a+=c*(o[i]-a);o[i]=a;}}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 40 Hz; its level; no peak that would clip; the last 20 ms fade out.
    const c=exp(-2*PI*40/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=level*3.6;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*min(1,(n-1-i)/(RATE*.02));return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,next,ready,loud};
})();
if(typeof module!=='undefined')module.exports={keeperSound};
