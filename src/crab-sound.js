'use strict';
// THE ARMOUR CRAB'S SOUNDS (crab.js): heavy, dull, dry: horn feet on rock, old iron with earth on it, a thing of some tons that settles. Nothing rings, nothing sings. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop).
// WHEN: what is heard as something happens: [which, how loud, that much of it however far it is]. next(what): one of them, never the same twice in a row; warm(): makes one that is still missing.
const crabSound=(()=>{
  const {sin,exp,sqrt,PI,max,min,round,pow,tanh,tan}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={step:[.30,5,.085],bite:[.26,3,.17],clang:[.30,3,.24],duck:[.95,2,.20],grip:[.60,2,.12],goes:[1.1,2,.10],greets:[.75,2,.12],shrug:[.55,2,.15],rattle:[1,1,.17]};
  const WHEN={step:['step',1],bite:['bite',1],clang:['clang',1,.35],duck:['duck',1,.3],grip:['grip',1],up:['goes',1],down:['goes',.8],knows:['greets',1],meets:['greets',.7],shy:['shrug',1]};
  let seed=77120261;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // A blow: a low body that drops from f to g Hz and is gone after d s, its skin torn (rough).
  function blow(o,t0,f,g,v,d,rough=2.2){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/.022))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0015);}}
  // A knock on something thick: noise that dies at once, high first, low last.
  const knock=(o,t0,v,f,d)=>{rush(o,t0,d*7,t=>f*(.35+.65*exp(-t/(d*.7))),.9,t=>v*min(1,t/.0008)*exp(-t/d));};
  const crumbs=(o,t0,n,s,v)=>{for(let i=0;i<n;i++){const f=R(700,2600),d=R(.004,.012);rush(o,t0+s*pow(rnd(),1.5),d*6,()=>f,2.2,t=>v*R(.6,1)*min(1,t/.001)*exp(-t/d));}};
  // Horn or iron that is drawn over rock: many small catches close together.
  const drag=(o,t0,s,f,g,v)=>{let t=0;while(t<s){const k=t/s;knock(o,t0+t,v*sin(PI*min(1,k*.9+.07))*R(.35,1),(f+(g-f)*k)*R(.85,1.15),R(.004,.010));t+=R(.008,.022);}};
  const MAKE={
    // A foot of horn is set down: its point, then the weight.
    step(o){knock(o,0,.9,R(1500,2300),.006);blow(o,.006,R(150,190),R(72,88),1.1,R(.045,.065));if(rnd()<.6)crumbs(o,.03,4,.16,.18);},
    // A pick goes through moss and lime and stops on thick iron.
    bite(o){knock(o,0,1.5,2100,.008);blow(o,.003,260,120,1.1,.045,3);knock(o,.010,.9,620,.028);crumbs(o,.02,7,.14,.25);},
    // A bullet on iron as thick as a hand: one dense crack, no ring.
    clang(o){knock(o,0,2.4,4200,.004);knock(o,.001,1.8,1300,.018);blow(o,.001,420,170,1.4,.032,3.5);knock(o,.022,.6,480,.035);crumbs(o,.03,6,.18,.2);},
    // It draws in: six legs over the rock, all at once, then the rim of the plate comes down.
    duck(o){drag(o,0,.32,1900,900,.75);drag(o,.03,.30,900,520,.6);blow(o,.34,170,58,2,.12,2.6);knock(o,.34,1.5,760,.04);crumbs(o,.36,16,.45,.35);},
    grip(o){drag(o,0,.16,1200,800,.35);blow(o,.14,130,60,1.3,.10,2);knock(o,.14,.6,520,.035);crumbs(o,.17,5,.3,.15);},
    // It gets up and goes: a breath through many small gaps, old joints.
    goes(o){rush(o,0,.85,t=>330+140*sin(PI*min(1,t/.8)),1.1,t=>.9*pow(sin(PI*min(1,t/.85)),2)*(.75+.25*sin(TWO*17*t)));drag(o,.35,.4,700,420,.35);blow(o,.70,120,66,.8,.08);},
    // It knows you: two soft taps of its claw on the rock.
    greets(o){for(const [t,v] of [[0,1],[.23,.8]]){knock(o,t,.7*v,1100,.010);blow(o,t+.002,230,125,1.1*v,.05,1.6);}},
    shrug(o){drag(o,0,.2,600,420,.4);blow(o,.12,140,62,1.1,.09,2);crumbs(o,.1,14,.35,.3);},
    // It shakes: plate and body knock on the rock, nine times a second; round and round without a seam.
    rattle(o){const n=o.length,x=new Float32Array(n+RATE*.2|0);for(let i=0;i<18;i++){const t=i/18,v=i%2?.75:1;blow(x,t,R(150,180),R(66,80),1.1*v,.035,2.6);knock(x,t,1.1*v,R(700,1100),.014);knock(x,t+.024,.5*v,R(1500,2300),.006);}for(let i=0;i<14;i++)crumbs(x,R(0,1),1,.02,.35);for(let i=0;i<n;i++)o[i]=x[i]+(i<x.length-n?x[n+i]:0);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),loop=what==='rattle';MAKE[what](o);
    // Little under 60 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*58/RATE);let q=loop?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}
    const k=level/loud(o),n=o.length,top=level*3.2;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(loop?1:min(1,(n-1-i)/(RATE*.01)));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,WHEN,next,warm,loud,make};
})();
if(typeof module!=='undefined')module.exports={crabSound};
