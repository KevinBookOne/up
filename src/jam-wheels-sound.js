'use strict';
// THE JAMMED WHEELS' SOUNDS (jam-wheels.js): dense, dry, heavy: tooth after tooth of iron-shod oak, over a deep rolling; they stop with one blow and a crunch of wood; the wood creaks, tighter and tighter; it cracks, dry and close; it breaks. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop).
// say(what, v, q: where, p: who hears it, {n}); hum([{v: how fast (1: 4 m/s), pull: how they strain, q}], p); warm(): one of those still to be made.
const jamSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,hypot,floor}=Math,RATE=24000,TWO=2*PI,BEAT=.671/4;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms. FAR: that much of it is heard however far it is.
  const KINDS={bite:[.30,2,.20],jam:[1.30,2,.36],add:[.30,2,.20],crack:[.42,3,.27],snap:[.85,2,.36],free:[1.10,1,.20],bat:[.36,3,.26],knock:[.40,2,.30],turns:[BEAT*14,1,.15],strain:[2.3,1,.11]},FAR={jam:.55,snap:.5,crack:.42,free:.35,bite:.4,add:.4};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2,down=.03){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/down))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0015);}}
  // Iron on oak: tones that do not fit together, each soon gone: a knock, no singing.
  function metal(o,t0,l,v,d){for(const [f,k,q] of l){const w=TWO*f/RATE,h=R(0,6);for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/(d*q));if(e<.002)break;o[j+i]+=v*k*sin(w*i+h)*e*min(1,t/.0008);}}}
  // Wood that gives: many small dry ticks, closer or wider. A break: thread after thread, within a tenth of a second.
  const creak=(o,t0,s,f,v,g=.018)=>{let t=t0;while(t<t0+s){boom(o,t,f*R(.94,1.07),f*.8,v*R(.5,1)*sin(PI*min(1,(t-t0)/s+.08)),.013,2.2,.006);g*=R(.92,1.09);g=min(.05,max(.006,g));t+=g;}};
  const threads=(o,t0,s,n,v)=>{for(let i=0;i<n;i++){const t=t0+s*pow(rnd(),1.6),k=R(.35,1)*v;rush(o,t,.012,x=>R(1200,2600),.8,x=>2.2*k*exp(-x/.0025));boom(o,t,R(420,820),R(240,380),.8*k,R(.008,.020),2.6,.005);}};
  const blow=(o,t0,k,v)=>{boom(o,t0,150*k,52*k,1.5*v,.075,2.8,.018);boom(o,t0,330*k,150*k,.55*v,.022,2.4,.007);metal(o,t0,[[236*k,.6,1],[389*k,.45,.7],[655*k,.22,.4]],.5*v,.032);rush(o,t0,.05,t=>760*exp(-t/.018)+220,.8,t=>.9*v*exp(-t/.012));};
  const MAKE={
    bite(o){threads(o,0,.10,7,.7);boom(o,.01,240,120,1.0,.05,2.4,.015);creak(o,.04,.18,170,.6,.010);},
    // They stop dead: tons of oak and iron, one tooth against the other; then what is loose in them rattles, his rock answers.
    jam(o){const k=R(.95,1.05);rush(o,0,.04,t=>1500*exp(-t/.012)+260,.75,t=>1.9*exp(-t/.010));boom(o,0,150*k,44*k,2.5,.21,3.0,.030);boom(o,.002,290*k,112*k,1.2,.06,2.6,.016);metal(o,0,[[131*k,1,1.6],[212*k,.8,1.2],[343*k,.5,.8],[561*k,.26,.5]],.8,.10);threads(o,.012,.16,16,.75);boom(o,.085,112,58,.95,.09,2.3);boom(o,.19,104,54,.55,.08,2.2);rush(o,.01,.6,t=>380*exp(-t/.16)+105,.7,t=>1.0*exp(-t/.13));creak(o,.16,.75,118,.55,.016);for(let i=0;i<8;i++)boom(o,R(.15,.7),R(170,320),120,R(.05,.13),.018,2.2,.006);},
    add(o){blow(o,0,1.5,.6);threads(o,.01,.10,7,.6);creak(o,.05,.18,180,.4,.012);},
    // A crack: dry, close to the ear.
    crack(o){const k=R(.9,1.1);rush(o,0,.02,t=>2300*exp(-t/.008)+700,.75,t=>2.6*exp(-t/.0035));boom(o,0,560*k,230*k,1.5,.028,2.8,.007);boom(o,.001,190*k,88*k,1.0,.07,2.4,.018);threads(o,.010,.13,9,.65);creak(o,.09,.26,150*k,.45,.011);},
    // It breaks: all at once, and the wheels leap on.
    snap(o){const k=R(.95,1.06);rush(o,0,.035,t=>2100*exp(-t/.010)+520,.72,t=>3.0*exp(-t/.006));boom(o,0,470*k,170*k,1.9,.05,3.0,.010);boom(o,.002,170*k,56*k,1.9,.15,2.8,.026);threads(o,.006,.22,24,.85);blow(o,.13,1,.55);blow(o,.36,.95,.45);rush(o,.02,.5,t=>300,.7,t=>.45*exp(-t/.15));},
    free(o){creak(o,0,.55,82,1,.022);creak(o,.05,.45,141,.5,.018);let t=.30,g=.30;while(t<1.02){blow(o,t,R(.93,1.05),.55);t+=g;g*=.72;}},
    // A pick, a stick on teeth that go by: struck twice, thrown out.
    bat(o){const k=R(.94,1.08);metal(o,0,[[640*k,1,1],[1010*k,.7,.7],[1490*k,.4,.45]],.75,.034);blow(o,0,1.25*k,.9);blow(o,BEAT*.55,1.1*k,.6);threads(o,.004,.08,5,.5);},
    knock(o){boom(o,0,165,58,2.0,.10,2.8,.02);rush(o,0,.12,t=>650*exp(-t/.03)+180,.8,t=>1.7*exp(-t/.024));blow(o,.05,.9,.5);},
    // They turn: at 4 m/s, tooth for tooth, no two alike; under it the deep rolling of the axles. (Without a seam: fourteen teeth.)
    turns(o){const n=o.length,m=4000,x=new Float32Array(n+m),T=n/RATE;rush(x,0,x.length/RATE,t=>118+22*sin(TWO*2*t/T),.8,t=>.62+.18*sin(TWO*3*t/T));rush(x,0,x.length/RATE,t=>420+90*sin(TWO*t/T),.8,t=>.10+.05*sin(TWO*5*t/T));for(let i=0;i<14;i++){const h=[1,.62,.8,.55,.95,.7,.6,.88,.58,.75,1,.5,.82,.66][i];blow(x,i*BEAT+.004+R(0,.007),R(.90,1.10),h*.80);blow(x,(i+.46)*BEAT+R(0,.008),R(1.35,1.6),h*.26);}for(let i=0;i<n;i++){const k=i<m?i/m:1;o[i]=x[i]*k+(i<m?x[n+i]*(1-k):0);}},
    // They stand, and the wood holds: it creaks without end, now here, now there.
    strain(o){const n=o.length,m=5000,x=new Float32Array(n+m),T=n/RATE;rush(x,0,x.length/RATE,t=>92,.9,t=>.40+.15*sin(TWO*2*t/T));creak(x,.05,.8,104,.75,.024);creak(x,.70,.75,148,.55,.017);creak(x,1.35,.85,120,.7,.021);creak(x,.35,.5,205,.28,.013);for(let i=0;i<n;i++){const k=i<m?i/m:1;o[i]=x[i]*k+(i<m?x[n+i]*(1-k):0);}}};
  const LOOPS=['turns','strain'];
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),r=LOOPS.includes(what);MAKE[what](o);
    // Little under 38 Hz; its level; no peak that would clip; its end fades out.
    const c=exp(-TWO*38/RATE);{let q=r?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}}
    const k=level/loud(o),n=o.length,top=level*3.0,end=RATE*.012;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(r?1:min(1,(n-1-i)/end));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  const loudAt=(q,p)=>1/(1+(hypot(q.x-p.x,q.y-p.y-1.4,q.z-p.z)/11)**2),side=(q,p)=>{const x=q.x-p.x,z=q.z-p.z,l=hypot(x,q.y-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;},on=()=>typeof audio!=='undefined'&&audio.part;
  function say(what,v,q,p,o={}){if(on())audio.part(next(what),{v:v*max(loudAt(q,p),FAR[what]||0),pan:side(q,p),rate:RATE,wait:(o&&o.wait)||0});}
  let keys=0;function hum(l,p){if(!on())return;l.forEach((e,i)=>{const k=loudAt(e.q,p),s=side(e.q,p);audio.partLoop('jam'+i,next('turns'),min(1.2,.25+.8*e.v)*k*(e.v>.02?1:0),s,max(.3,e.v),RATE);audio.partLoop('jamS'+i,next('strain'),e.pull*max(.25,k),s,.92+.28*e.pull,RATE);});keys=max(keys,l.length);}
  function halt(){if(on())for(let i=0;i<keys;i++){audio.partLoop('jam'+i,null,0);audio.partLoop('jamS'+i,null,0);}}
  return {RATE,KINDS,next,warm,loud,make,say,hum,halt};
})();
if(typeof module!=='undefined')module.exports={jamSound};
