'use strict';
// THE SOUNDS OF THE IRON TICK (foe-tick.js): pull: a hook strains and comes out of the rock; foot: it is struck in; sign: one second before the first arrow, always the same: the shell drops on the rock, then a spring is wound, faster and higher, and iron growls under it; fix: a latch: now the aim stands still; shot: a short hard thump; fly (a loop): an arrow in the air; land: it bursts on the rock; down: shot out of the air; hit: it hits you;
// ping: a bullet rings off, it did nothing; crack, break: the pick on a hook; loses: what is left of its hooks tears through the rock; falls: it comes down far below; shut: lids and barrels go back; spent: its barrels are empty, it sinks into its hooks; shrug: it shakes you off. Plain arithmetic on samples, no files (Node-tested: foe-tick-tests.js); audio.js plays them (part). ready(): works them all out, as a level with one is made.
const tickSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,abs}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={pull:[.36,3,.075],foot:[.50,4,.150],sign:[1.05,1,.130],fix:[.16,1,.115],shot:[.50,3,.185],land:[.75,3,.150],down:[.60,3,.150],hit:[.50,2,.130],ping:[.34,3,.110],crack:[.50,2,.150],break:[.95,2,.185],loses:[1.30,1,.130],falls:[2.30,1,.080],shut:[.60,1,.085],spent:[1.60,1,.105],shrug:[.60,1,.095],fly:[1.0,1,.060]};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // Something struck: tones [f, how loud, how long (s)].
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/30);}}}
  const WOODY=(f,k=1)=>[[f,1,.060*k],[f*1.83,.6,.040*k],[f*2.92,.42,.026*k],[f*4.4,.25,.014*k]],IRON=(f,k=1)=>[[f,1,.11*k],[f*1.59,.72,.09*k],[f*2.31,.60,.07*k],[f*3.27,.42,.05*k],[f*4.61,.30,.035*k],[f*6.13,.2,.025*k]];
  // Rope or wood under a load: it catches and lets go, n(t) times a second.
  function strain(o,t0,s,n,l,v){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01)struck(o,t,l,a);t+=1/max(6,n(t-t0))*R(.75,1.25);}}
  const MAKE={
    // (Stone gives way, small and dry; the leg's chain takes the load.)
    pull(o){const p=R(.92,1.08);strain(o,0,.15,()=>70,IRON(205*p,.22),t=>.10+.30*t/.15);rush(o,.13,.05,t=>1500*exp(-t*18)+500,.8,t=>1.3*exp(-t/.010));struck(o,.135,WOODY(168*p,.6),.8);for(let i=0;i<7;i++)rush(o,.15+.16*rnd(),.04,()=>R(900,2600),3,t=>.30*min(1,t/.001)*exp(-t/R(.003,.008)));},
    // (A great pick: the point goes in, the weight comes after it.)
    foot(o){const p=R(.94,1.06);rush(o,0,.03,()=>3800,.7,t=>1.7*exp(-t/.004));struck(o,.001,IRON(188*p,.62),.85);struck(o,.004,[[61*p,1.5,.075],[92*p,1.1,.060],[139*p,.6,.040]],1.25,.7);rush(o,.004,.14,t=>1100*exp(-t*18)+200,.7,t=>1.2*exp(-t/.024));struck(o,.055,IRON(263*p,.36),.28);for(let i=0;i<8;i++)rush(o,.05+.30*rnd()**1.4,.05,()=>R(700,2400),3,t=>.20*min(1,t/.001)*exp(-t/R(.004,.010)));},
    sign(o){struck(o,0,[[54,1.7,.11],[81,1.3,.09],[122,.8,.06]],1.35,.6);rush(o,0,.06,()=>1700,.7,t=>1.3*exp(-t/.010));struck(o,.006,IRON(151,1.1),.9);
      // (The spring: its pawl jumps from tooth to tooth.)
      let t=.17,i=0;while(t<.97){const k=(t-.17)/.8;struck(o,t,IRON(430+330*k,.16),.34+.34*k);rush(o,t,.012,()=>4200,1,q=>.45*exp(-q/.0018));t+=.074-.046*k;i++;}
      let a=0,b=0;for(let j=round(.12*RATE);j<round(1.0*RATE);j++){const q=j/RATE,k=(q-.12)/.88,f=58+34*k*k;a+=2*PI*f/RATE;b+=2*PI*f*1.503/RATE;o[j]+=(.16+.42*k*k)*min(1,(1.0-q)*30)*tanh(1.8*(sin(a)+.6*sin(b)+.3*sin(2*a)))*(.8+.2*sin(2*PI*27*q));}},
    fix(o){struck(o,0,IRON(705,.30),1);struck(o,.028,IRON(540,.26),.6);rush(o,0,.016,()=>4800,.8,t=>1.0*exp(-t/.003));},
    // (Dense and dry: all of it within a tenth of a second; then the iron it came out of.)
    shot(o){const p=R(.97,1.03);rush(o,0,.03,()=>4600,.6,t=>2.8*exp(-t/.004));struck(o,.001,[[74*p,1.8,.060],[112*p,1.3,.048],[171*p,.8,.034]],1.5,1.1);rush(o,.001,.13,t=>1900*exp(-t*24)+300,.6,t=>2.2*exp(-t/.020));struck(o,.004,IRON(236*p,.5),.45);rush(o,.05,.40,t=>2600*exp(-t*3)+900,1.4,t=>.34*bell(t,.03,.36));},
    land(o){const p=R(.95,1.05);rush(o,0,.03,()=>4200,.7,t=>2.0*exp(-t/.005));struck(o,.001,[[70*p,1.5,.070],[104*p,1.1,.055],[156*p,.7,.036]],1.3,.9);rush(o,.001,.18,t=>1700*exp(-t*16)+260,.6,t=>1.9*exp(-t/.030));struck(o,.004,IRON(330*p,.4),.35);for(let i=0;i<18;i++)rush(o,.05+.60*rnd()**1.4,.05,()=>R(900,3200),3,t=>.24*min(1,t/.001)*exp(-t/R(.004,.011)));},
    down(o){const p=R(.95,1.05);rush(o,0,.02,()=>5600,.7,t=>2.2*exp(-t/.0035));struck(o,.001,IRON(415*p,.55),1);struck(o,.002,[[96*p,1.2,.050],[144*p,.8,.036]],1.0,.9);rush(o,.001,.12,t=>2300*exp(-t*22)+420,.7,t=>1.6*exp(-t/.018));for(let i=0;i<4;i++)struck(o,.09+.10*i+.05*rnd(),IRON(R(460,760),.32),.30*(1-i/5));},
    hit(o){const p=R(.95,1.05);struck(o,.002,[[82*p,1.3,.07],[124*p,.8,.05]],1.3,.7);rush(o,0,.2,t=>1000*exp(-t*16)+180,.7,t=>1.6*exp(-t/.03));struck(o,.004,IRON(310*p,.35),.3);rush(o,.02,.3,()=>420,.9,t=>.25*bell(t,.05,.3));},
    ping(o){const p=R(.90,1.08);rush(o,0,.02,()=>5600,.8,t=>1.3*exp(-t/.003));struck(o,.001,IRON(560*p,.55),1);struck(o,.001,[[1310*p,.6,.026],[2090*p,.4,.020],[3300*p,.25,.012]],.8);rush(o,.03,.22,t=>(3000-5200*t)*p,12,t=>.30*bell(t,.02,.2));},
    crack(o){const p=R(.95,1.05);rush(o,0,.02,()=>5200,.8,t=>1.8*exp(-t/.003));struck(o,.001,IRON(296*p,.95),1);struck(o,.002,[[118*p,1,.050],[177*p,.7,.040]],.9,.6);strain(o,.05,.24,t=>90-160*t,IRON(520*p,.14),t=>.42*(1-t/.24));},
    break(o){const p=R(.96,1.04);rush(o,0,.03,()=>5000,.6,t=>2.8*exp(-t/.005));struck(o,.001,[[66*p,1.7,.090],[99*p,1.2,.070],[149*p,.8,.045]],1.4,1.0);struck(o,.002,IRON(214*p,1.3),1.1);struck(o,.008,IRON(337*p,.9),.7);rush(o,.002,.16,t=>2100*exp(-t*18)+300,.6,t=>1.8*exp(-t/.026));for(let i=0;i<7;i++)struck(o,.13+.10*i*(1+.05*i)+.02*rnd(),IRON(R(240,430),.45),.42*(1-i/9));},
    // (Iron drawn over rock, lower and lower as it slides faster: it catches and jumps.)
    loses(o){strain(o,0,1.2,t=>48+70*t,IRON(182,.20),t=>.26+.40*min(1,t/.5)*(t<1.0?1:(1.2-t)*5));rush(o,0,1.22,t=>1500-520*t,2.2,t=>(.20+.42*min(1,t/.6))*(t<1.02?1:(1.22-t)*5)*(.6+.4*abs(sin(t*61))*abs(sin(t*23))));rush(o,0,1.2,t=>420+120*t,1.2,t=>.5*bell(t,.4,1.2));struck(o,1.04,IRON(196,.8),.8);},
    falls(o){for(const [t,v] of [[.05,1],[.50,.62],[.92,.40],[1.22,.22]]){struck(o,t,[[62,1.2,.15],[93,.9,.11],[140,.5,.08]],v,.3);struck(o,t+.004,IRON(R(150,240),1.2),.40*v);rush(o,t,.5,q=>800*exp(-q*7)+170,.7,q=>1.0*v*exp(-q/.08));}for(let i=0;i<20;i++)rush(o,.3+1.7*rnd()**1.3,.06,()=>R(300,900),2,t=>.2*min(1,t/.002)*exp(-t/R(.01,.02)));const c=1-exp(-2*PI*950/RATE);let a=0;for(let i=0;i<o.length;i++){a+=c*(o[i]-a);o[i]=a;}},
    shut(o){rush(o,0,.28,t=>1500*exp(-t*5)+420,1.2,t=>.5*bell(t,.05,.26));struck(o,.24,IRON(248,.55),.9);struck(o,.31,IRON(312,.4),.5);struck(o,.24,[[92,1,.05]],.8,.4);},
    // (Its weight sinks into its hooks; what is left in the barrels goes out, the iron ticks as it cools.)
    spent(o){struck(o,0,[[49,1.6,.13],[73,1.1,.10],[110,.6,.06]],1.2,.5);struck(o,.01,IRON(139,1.0),.6);rush(o,.03,1.35,t=>3400*exp(-t*1.5)+500,1.3,t=>.75*bell(t,.06,1.3));for(let i=0;i<9;i++)struck(o,.45+.11*i+.05*rnd(),IRON(R(820,1350),.10),.20*(1-i/12));},
    shrug(o){for(let i=0;i<6;i++){const t=.075*i+.02*rnd();struck(o,t,IRON(R(170,300),.40),.8*(1-i/8));rush(o,t,.04,()=>2400,.8,q=>.6*(1-i/8)*exp(-q/.006));}struck(o,0,[[70,1.1,.08]],1,.5);},
    // (Goes round and round: its end runs over into its beginning.)
    fly(o){const n=o.length,m=round(.12*RATE),x=new Float32Array(n+m);rush(x,0,(n+m)/RATE,t=>1250+180*sin(2*PI*3*t),1.1,()=>.55);rush(x,0,(n+m)/RATE,()=>3300,1.6,t=>.20+.10*sin(2*PI*17*t));for(let i=0;i<n;i++)o[i]=x[i]*(i<m?sqrt(i/m):1)+(i<m?x[n+i]*sqrt(1-i/m):0);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 45 Hz; its level; no peak that would clip; the last 20 ms fade out.
    const c=exp(-2*PI*45/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=level*3.6;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(what==='fly'?1:min(1,(n-1-i)/(RATE*.02)));return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,next,ready,loud};
})();
if(typeof module!=='undefined')module.exports={tickSound};
