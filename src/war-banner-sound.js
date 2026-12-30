'use strict';
// THE WAR BANNER'S SOUNDS (war-banner.js): dense, dry and heavy: a taut old cord that is shot through; layers of cloth that have stuck together for so long and tear apart; each turn of the roll, a dull blow, faster and faster; the jerk at the end; a pick in heavy cloth, threads that give. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop).
// say(what, v, q: where, p: who hears it, {wait}); hum([{v, q}], p): the cloth in the air, round and round; warm(): one of those still to be made.
const bannerSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,abs,hypot}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms. FAR: that much of it is heard however far it is.
  const KINDS={cut:[.34,2,.27],stick:[.32,1,.17],loose:[.62,1,.22],turn:[.24,4,.20],jerk:[1.05,2,.30],hit:[.16,3,.17],bite:[.26,3,.21],slash:[.30,2,.19],tear:[.13,4,.075],rip:[.20,4,.14],wound:[.20,3,.09],tied:[.40,1,.16],rise:[.70,1,.12],flap:[3.2,1,.10]},FAR={cut:.55,stick:.4,loose:.5,turn:.42,jerk:.60};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2,down=.03){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/down))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0015);}}
  // Threads that give one after the other: very short dry knocks, each its own tone; from few to many.
  const threads=(o,t0,s,n,v,lo=700,hi=2600)=>{for(let i=0;i<n;i++){const u=rnd(),t=t0+s*u,f=R(lo,hi),d=R(.0012,.0035),k=v*R(.35,1)*(.5+.5*sin(PI*min(1,u+.15)));rush(o,t,d*7,()=>f,1.6,x=>k*min(1,x/.0004)*exp(-x/d));}};
  // Wood that takes a load: a short row of dull knocks close together.
  const creak=(o,t0,s,f,v)=>{let t=t0,g=.016;while(t<t0+s){boom(o,t,f*R(.95,1.06),f*.8,v*R(.5,1)*sin(PI*min(1,(t-t0)/s+.08)),.013,2.2,.006);g*=R(.93,1.12);t+=max(.007,g);}};
  const MAKE={
    // The cord: a dry crack with a body, then its ends strike the wood.
    cut(o){rush(o,0,.03,t=>2600*exp(-t/.02)+600,.8,t=>2.3*exp(-t/.005));boom(o,0,330,120,1.2,.045,2.8,.012);threads(o,.004,.10,26,.8,900,3000);boom(o,.13,210,130,.5,.030,2);boom(o,.21,240,150,.35,.022,2);},
    stick(o){boom(o,0,150,74,1.3,.07,2.4);rush(o,0,.10,t=>520*exp(-t/.05)+180,.8,t=>1.1*exp(-t/.03));creak(o,.05,.22,190,.6);},
    // Stuck together for a hundred years: they come apart, first here, then all at once.
    loose(o){threads(o,0,.40,150,.75,420,1700);rush(o,.02,.42,t=>420+900*pow(t/.42,1.5),.9,t=>.9*pow(min(1,t/.36),1.5)*(t>.36?exp(-(t-.36)/.02):1));boom(o,.40,120,62,1.5,.11,2.4,.03);rush(o,.40,.18,t=>640*exp(-t/.06)+150,.7,t=>1.2*exp(-t/.045));},
    // One turn of the roll: heavy cloth thrown open.
    turn(o){const k=R(.88,1.12);boom(o,0,128*k,66*k,1.5,.055,2.2,.025);rush(o,0,.15,t=>780*k*exp(-t/.05)+170,.75,t=>1.7*min(1,t/.004)*exp(-t/.030));rush(o,.02,.16,t=>330*k,.9,t=>.7*exp(-t/.05));threads(o,0,.08,7,.3);},
    // The end: all of it goes taut; the yard takes the blow, and gives.
    jerk(o){rush(o,0,.05,t=>2300*exp(-t/.018)+500,.7,t=>2.4*exp(-t/.010));boom(o,0,150,52,2.0,.16,3,.035);boom(o,.002,260,96,.9,.06,2.4,.02);rush(o,.01,.40,t=>620*exp(-t/.12)+140,.7,t=>1.7*exp(-t/.075));creak(o,.10,.42,128,.75);boom(o,.44,110,64,.65,.07,2);rush(o,.43,.24,t=>420*exp(-t/.09)+150,.8,t=>.75*min(1,t/.02)*exp(-t/.07));threads(o,.03,.30,30,.3);},
    hit(o){rush(o,0,.05,t=>1500*exp(-t/.012)+420,.8,t=>2*exp(-t/.007));boom(o,0,230,110,.8,.030,2);threads(o,.004,.05,8,.4);},
    // A pick into it: a dull blow, and it tears a hand wide.
    bite(o){boom(o,0,210,92,1.4,.045,2.4,.02);rush(o,0,.09,t=>900*exp(-t/.02)+260,.8,t=>1.5*exp(-t/.020));threads(o,.012,.15,46,.65,520,2000);rush(o,.02,.14,t=>700+500*t/.14,1.1,t=>.42*sin(PI*min(1,t/.14)));},
    slash(o){boom(o,0,190,95,1,.035,2.2);threads(o,.005,.20,80,.7,560,2300);rush(o,.0,.22,t=>640+1000*t/.22,1,t=>.65*sin(PI*min(1,t/.22)));},
    tear(o){threads(o,0,.10,9,.8,480,1900);},
    rip(o){threads(o,0,.18,54,.75,460,1900);rush(o,0,.19,t=>620+120*sin(t*60),1,t=>.55*sin(PI*min(1,t/.19)));},
    wound(o){boom(o,0,110,70,1,.04,1.8);rush(o,0,.16,t=>420*exp(-t/.08)+160,.9,t=>.9*min(1,t/.02)*exp(-t/.05));},
    tied(o){creak(o,0,.20,230,.7);boom(o,.22,190,100,1.2,.05,2.4);rush(o,.22,.08,t=>800*exp(-t/.02)+260,.8,t=>1.1*exp(-t/.018));},
    rise(o){creak(o,0,.62,140,.8);creak(o,.05,.5,205,.4);},
    // In the air: it fills and empties, slowly; now and then it strikes against itself. Without a seam.
    flap(o){const n=o.length,m=6000,x=new Float32Array(n+m),T=n/RATE;rush(x,0,x.length/RATE,t=>250+70*sin(TWO*t/T)+50*sin(TWO*3*t/T+1),.8,t=>.42+.30*sin(TWO*t/T-.5)+.20*sin(TWO*4*t/T));for(const t of [.35,.95,1.32,2.05,2.72]){boom(x,t,R(95,120),62,.55,.05,1.8);rush(x,t,.12,u=>560*exp(-u/.05)+160,.8,u=>.75*min(1,u/.008)*exp(-u/.035));}for(let i=0;i<n;i++){const k=i<m?i/m:1;o[i]=x[i]*k+(i<m?x[n+i]*(1-k):0);}}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),r=what==='flap';MAKE[what](o);
    // Little under 55 Hz; its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*55/RATE);{let q=r?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}}
    const k=level/loud(o),n=o.length,top=level*3.2;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(r?1:min(1,(n-1-i)/(RATE*.01)));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  // Heard: from its side, less far off.
  const loudAt=(q,p)=>1/(1+(hypot(q.x-p.x,q.y-p.y-1.4,q.z-p.z)/11)**2),side=(q,p)=>{const x=q.x-p.x,z=q.z-p.z,l=hypot(x,q.y-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;},on=()=>typeof audio!=='undefined'&&audio.part;
  function say(what,v,q,p,o={}){if(on())audio.part(next(what),{v:v*max(loudAt(q,p),FAR[what]||0),pan:side(q,p),rate:RATE,wait:o.wait||0});}
  let keys=0;function hum(l,p){if(!on())return;l.forEach((e,i)=>audio.partLoop('banner'+i,next('flap'),e.v*loudAt(e.q,p),side(e.q,p),.92+.12*min(1,e.v),RATE));keys=max(keys,l.length);}
  function halt(){if(on())for(let i=0;i<keys;i++)audio.partLoop('banner'+i,null,0);}
  return {RATE,KINDS,next,warm,loud,make,say,hum,halt};
})();
if(typeof module!=='undefined')module.exports={bannerSound};
