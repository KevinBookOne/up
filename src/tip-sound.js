'use strict';
// THE TIPPING PLATE'S SOUNDS (tip.js): some tons of old iron on oak, that turn on a dry pin: heavy, dull, dry. Nothing rings, nothing sings. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop).
// WHEN: what is heard as something happens: [which, how loud, that much of it however far it is]. next(what): one of them, never the same twice in a row; warm(): makes one that is still missing. groan, scrape: they go round and round.
const tipSound=(()=>{
  const {sin,exp,sqrt,PI,max,min,round,pow,tanh,tan}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={tread:[.42,4,.13],leaves:[.38,2,.12],goes:[1.3,2,.15],groan:[3.1,1,.15],stop:[1.5,2,.30],settles:[.55,2,.12],slips:[.40,2,.13],scrape:[1.6,1,.13]},LOOPS=['groan','scrape'];
  const WHEN={tread:['tread',1],leaves:['leaves',.8],goes:['goes',1,.15],stop:['stop',1,.30],settles:['settles',1],slips:['slips',1]};
  let seed=41909177;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // A blow: a low body that drops from f to g Hz and is gone after d s, its skin torn (rough).
  function blow(o,t0,f,g,v,d,rough=2.2){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/.022))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0015);}}
  // A knock on something thick: noise that dies at once, high first, low last.
  const knock=(o,t0,v,f,d)=>{rush(o,t0,d*7,t=>f*(.35+.65*exp(-t/(d*.7))),.9,t=>v*min(1,t/.0008)*exp(-t/d));};
  const crumbs=(o,t0,n,s,v)=>{for(let i=0;i<n;i++){const f=R(700,2600),d=R(.004,.012);rush(o,t0+s*pow(rnd(),1.5),d*6,()=>f,2.2,t=>v*R(.6,1)*min(1,t/.001)*exp(-t/d));}};
  // Iron that turns on dry iron under tons: it sticks and slips, so many times a second (f), each slip a dull small blow into the plate.
  function turns(o,t0,s,f,v){let t=0;while(t<s){const k=t/s,e=v(k)*R(.55,1),g=f(k)*R(.82,1.22);if(e>.01){knock(o,t0+t,e*.55,R(420,900),R(.004,.009));blow(o,t0+t,R(210,270),R(88,112),e*.75,R(.014,.024),3);if(rnd()<.35)knock(o,t0+t,e*.35,R(1300,2100),.004);}t+=1/g;}}
  // Oak that gives under a load: fewer, sharper.
  const oak=(o,t0,s,n,v)=>{for(let i=0;i<n;i++){const t=t0+s*rnd();knock(o,t,v*R(.4,1),R(600,1300),R(.005,.012));blow(o,t,R(260,380),R(150,200),v*.5*R(.4,1),.012,2);}};
  const MAKE={
    // Boots on a hand of iron with oak under it.
    tread(o){blow(o,0,R(150,180),R(70,84),1.3,R(.055,.075),2.4);knock(o,0,1,R(620,820),.018);knock(o,.004,.5,R(1500,2100),.005);knock(o,R(.05,.07),.35,480,.022);if(rnd()<.7)crumbs(o,.05,4,.2,.12);},
    leaves(o){knock(o,0,.8,900,.014);blow(o,.004,130,76,.9,.06,2);for(let i=0;i<3;i++)knock(o,.07+.06*i+R(0,.02),.4/(i+1),R(500,800),.016);},
    // It gives way: a jerk in the pin, then slip after slip, closer and closer.
    goes(o){knock(o,0,1.1,560,.03);blow(o,0,140,62,1.1,.09,2.6);turns(o,.10,1.0,k=>16+38*k,k=>.75*min(1,k*4)*(1-k*.6));oak(o,.1,.9,7,.5);crumbs(o,.05,9,.5,.18);},
    groan(o){round1(o,.25,x=>{const S=o.length/RATE;turns(x,0,S,k=>34+13*sin(TWO*k)+7*sin(TWO*3*k+1),k=>.70+.22*sin(TWO*2*k+.6)+.12*sin(TWO*5*k));for(let i=0;i<14;i++)oak(x,S*i/14,S/14,1,.42);rush(x,0,S,()=>150,.8,()=>.16);});},
    // Tons of iron come down on their stop: one dense blow through iron, oak and rock, then what is loose on it.
    stop(o){blow(o,0,120,44,2.6,.17,3);blow(o,.002,260,96,1.5,.07,3.5);knock(o,0,2.4,1500,.012);knock(o,.001,2.0,620,.045);knock(o,R(.09,.12),.9,520,.04);blow(o,.10,110,58,.8,.09,2);for(let i=0;i<7;i++)knock(o,.16+.6*pow(rnd(),1.4),R(.12,.32),R(500,1100),R(.010,.022));oak(o,.05,.5,5,.5);crumbs(o,.06,26,.9,.28);},
    settles(o){knock(o,0,.8,520,.03);blow(o,0,120,60,1,.08,2);knock(o,R(.13,.18),.35,600,.02);crumbs(o,.05,4,.3,.12);},
    slips(o){rush(o,0,.32,t=>900+900*t/.32,1.1,t=>.9*sin(PI*min(1,t/.32)));for(let i=0;i<9;i++)knock(o,.03*i+R(0,.02),.4,R(900,1700),.006);},
    // Nailed boots that slide over old iron.
    scrape(o){round1(o,.2,x=>{const S=o.length/RATE;rush(x,0,S,t=>1050+260*sin(TWO*3*t/S)+150*sin(TWO*7*t/S),.9,t=>.42+.14*sin(TWO*5*t/S));rush(x,0,S,()=>420,1,()=>.30);for(let t=0;t<S;t+=R(.012,.045))knock(x,t,R(.15,.6),R(800,2000),R(.003,.007));});}};
  // One that goes round and round without a seam: what is longer than it lies over its beginning.
  function round1(o,more,f){const n=o.length,x=new Float32Array(n+round(more*RATE));f(x);for(let i=0;i<n;i++)o[i]=x[i]+(i<x.length-n?x[n+i]:0);}
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),loop=LOOPS.includes(what);MAKE[what](o);
    // Little under 40 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*40/RATE);let q=loop?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}
    const k=level/loud(o),n=o.length,top=level*3.2;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(loop?1:min(1,(n-1-i)/(RATE*.01)));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,LOOPS,WHEN,next,warm,loud,make};
})();
if(typeof module!=='undefined')module.exports={tipSound};
