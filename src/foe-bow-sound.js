'use strict';
// THE SOUNDS OF THE SIEGE BOW (foe-bow.js): notch: the weight pulls, the claw falls into the wheel; sign: one second before each shot, always the same: a clear stroke on iron, then the rope strains higher and higher; fix: .3 s before it a pawl falls in: now it aims no more after you; shot: the string lets go, a hard crack; land: in the same moment a deep blow in the rock, its shaft trembles; iron: it glances off a plate; hit: it hits you;
// ping: a bullet rings off, it did nothing; fray, cut: the rope of the weight; crack: old wood breaks; falls: the weight comes down far below. Plain arithmetic on samples, no files (Node-tested: foe-bow-tests.js); audio.js plays them (part). ready(): works them all out, as a level with a bow is made.
const bowSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,abs}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={notch:[.75,3,.095],sign:[1.05,1,.115],fix:[.22,1,.120],shot:[.62,2,.175],land:[1.1,3,.170],iron:[1.2,2,.130],hit:[.5,2,.130],ping:[.34,3,.110],fray:[.45,2,.080],cut:[.8,1,.120],crack:[.6,2,.090],falls:[1.8,1,.070]};
  let seed=20261231;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // Something struck: tones [f, how loud, how long (s)].
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/30);}}}
  const WOODY=(f,k=1)=>[[f,1,.060*k],[f*1.83,.6,.040*k],[f*2.92,.42,.026*k],[f*4.4,.25,.014*k]],IRON=(f,k=1)=>[[f,1,.11*k],[f*1.59,.72,.09*k],[f*2.31,.60,.07*k],[f*3.27,.42,.05*k],[f*4.61,.30,.035*k],[f*6.13,.2,.025*k]];
  // Rope or wood under a load: it catches and lets go, n(t) times a second.
  function strain(o,t0,s,n,l,v){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01)struck(o,t,l,a);t+=1/max(6,n(t-t0))*R(.75,1.25);}}
  const MAKE={
    notch(o){const p=R(.95,1.05);strain(o,0,.34,t=>22+40*t,WOODY(210*p,.5),t=>.22*bell(t,.2,.34));struck(o,.30,IRON(236*p,.75),1);struck(o,.30,WOODY(150*p),.8);rush(o,.30,.12,t=>1500*exp(-t*14)+400,.8,t=>.8*exp(-t/.02));struck(o,.40,IRON(300*p,.5),.30);},
    sign(o){struck(o,.0,[[1175,1,.30],[1762,.55,.22],[2350,.42,.17],[3520,.30,.10],[4700,.16,.06]],.62);rush(o,0,.03,()=>5200,.8,t=>.5*exp(-t/.006));strain(o,.10,.92,t=>26+92*t*t+30*t,[[310,1,.018],[620,.6,.012],[1010,.4,.008]],t=>.16+.55*min(1,t/.85)**1.5);rush(o,.08,.95,t=>560*pow(2,1.35*t),11,t=>.05+.34*min(1,t/.9)**1.4*(.8+.2*sin(t*71)));},
    fix(o){struck(o,.0,IRON(642,.42),1);struck(o,.0,WOODY(310,.6),.7);rush(o,0,.02,()=>4600,.8,t=>1.0*exp(-t/.004));struck(o,.045,IRON(505,.36),.5);},
    // (Dry and hard: the string strikes its stop: all of it within some hundredths of a second; then the great wood shakes, quickly spent.)
    shot(o){const p=R(.97,1.03);rush(o,0,.03,()=>5400,.6,t=>2.6*exp(-t/.0035));rush(o,.001,.09,t=>2300*exp(-t*30)+500,.6,t=>2.0*exp(-t/.013));struck(o,.001,[[118*p,1.5,.055],[176*p,1.1,.045],[263*p,.7,.034]],1.3,.9);struck(o,.002,WOODY(228*p,.9),1.0);rush(o,.012,.20,t=>1700*exp(-t*9)+260,.8,t=>.55*exp(-t/.045));struck(o,.03,[[88*p,.5,.10],[133*p,.35,.08]],.55,.1);},
    // (Deep: the rock takes it; then the shaft trembles, and splinters fall.)
    land(o){const p=R(.95,1.05);struck(o,.001,[[58*p,1.6,.095],[87*p,1.3,.080],[131*p,.8,.050]],1.4,.8);struck(o,.001,WOODY(212*p,1.1),.8);rush(o,0,.03,()=>3600,.7,t=>1.6*exp(-t/.005));rush(o,.001,.22,t=>1500*exp(-t*16)+170,.6,t=>1.7*exp(-t/.035));const f=R(12.6,14.2);for(let i=0;i<o.length;i++){const t=i/RATE;o[i]+=.34*exp(-t/.26)*abs(sin(PI*f*t))*(sin(2*PI*142*p*t)+.6*sin(2*PI*231*p*t)+.3*sin(2*PI*377*p*t))*min(1,t/.03);}for(let i=0;i<20;i++)rush(o,.06+.95*rnd()**1.5,.05,()=>R(900,3000),3,t=>.22*min(1,t/.001)*exp(-t/R(.004,.012)));},
    iron(o){const p=R(.95,1.05);struck(o,.002,IRON(372*p,2.1),1);struck(o,.006,IRON(561*p,1.3),.5);rush(o,0,.05,()=>4200,.8,t=>1.1*exp(-t/.007));struck(o,.22,IRON(410*p,.8),.22);struck(o,.36,WOODY(230*p,.8),.25);},
    hit(o){const p=R(.95,1.05);struck(o,.002,[[86*p,1.2,.07],[128*p,.7,.05]],1.2,.6);rush(o,0,.2,t=>900*exp(-t*16)+180,.7,t=>1.4*exp(-t/.03));rush(o,.02,.3,t=>420,.9,t=>.25*bell(t,.05,.3));},
    ping(o){const p=R(.93,1.08);rush(o,0,.02,()=>6200,.8,t=>1.2*exp(-t/.003));struck(o,.001,[[1480*p,1,.030],[2360*p,.8,.026],[3890*p,.5,.016],[5210*p,.3,.010]],1);struck(o,.004,IRON(520*p,.45),.35);rush(o,.03,.28,t=>(3600-6200*t)*p,14,t=>.42*bell(t,.02,.27));},
    fray(o){for(let i=0,t=.0;i<9&&t<.3;i++){rush(o,t,.05,()=>R(1300,3200),2.2,q=>R(.5,1)*min(1,q/.001)*exp(-q/R(.004,.010)));t+=R(.012,.05);}struck(o,.0,WOODY(330,.5),.5);struck(o,.06,[[196,.5,.12],[294,.3,.09]],.4,.2);},
    cut(o){rush(o,0,.06,()=>2600,.8,t=>1.4*exp(-t/.010));struck(o,0,[[147,1,.16],[220,.7,.13],[330,.5,.10]],.9,.8);rush(o,.05,.5,t=>2400*exp(-t*5)+300,1.1,t=>.55*bell(t,.06,.45));for(let i=0;i<10;i++)struck(o,.16+.055*i*(1+.05*i),IRON(R(250,330),.35),.34*(1-i/12));},
    crack(o){for(let i=0,t=0;i<7&&t<.36;i++){struck(o,t,WOODY(R(230,520),.6),R(.4,1));rush(o,t,.05,()=>R(1100,2800),1.5,q=>.9*exp(-q/.007));t+=R(.015,.09);}},
    falls(o){for(const [t,v] of [[.05,1],[.42,.55],[.74,.3]]){struck(o,t,[[78,1,.14],[117,.8,.10],[171,.5,.07]],v,.3);rush(o,t,.5,q=>700*exp(-q*7)+160,.7,q=>1.1*v*exp(-q/.08));}for(let i=0;i<16;i++)rush(o,.3+1.3*rnd()**1.3,.06,()=>R(300,900),2,t=>.22*min(1,t/.002)*exp(-t/R(.01,.02)));const c=1-exp(-2*PI*900/RATE);let a=0;for(let i=0;i<o.length;i++){a+=c*(o[i]-a);o[i]=a;}}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 70 Hz; its level; no peak that would clip; the last 20 ms fade out.
    const c=exp(-2*PI*70/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=level*3.6;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*min(1,(n-1-i)/(RATE*.02));return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,next,ready,loud};
})();
if(typeof module!=='undefined')module.exports={bowSound};
