'use strict';
// THE BOUNCING SHOT'S SOUNDS (bounce.js): dense, dry and short: a bullet on a thick iron disc: a crack, a heavy knock that is damped at once, no singing; its way on through the air, hardly heard; an old clay pot that bursts. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part).
// say(what, v, q: where, p: who hears it, {wait}); warm(): one of those still to be made.
const bounceSound=(()=>{
  const {sin,exp,sqrt,PI,max,min,round,tanh,tan,hypot,cos}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms. FAR: that much of it is heard however far it is.
  const KINDS={ring:[.34,4,.27],pot:[.46,3,.25]},FAR={ring:.62,pot:.55};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2,down=.03){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/down))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0015);}}
  // Very short dry knocks, each its own tone.
  const threads=(o,t0,s,n,v,lo=700,hi=2600)=>{for(let i=0;i<n;i++){const u=rnd(),t=t0+s*u,f=R(lo,hi),d=R(.0012,.0035),k=v*R(.35,1)*(.5+.5*sin(PI*min(1,u+.15)));rush(o,t,d*7,()=>f,1.6,x=>k*min(1,x/.0004)*exp(-x/d));}};
  const MAKE={
    // A bullet on the disc: the crack; the iron's knock, three tones that do not belong together, held fast by rim and arm; a dull push into the arm; then the bullet's way on: a short hiss that falls.
    ring(o){const k=R(.90,1.12);rush(o,0,.03,t=>4200*exp(-t/.010)+1500,.8,t=>2.6*exp(-t/.0045));for(const [f,v,d] of [[298,1.0,.042],[517,.85,.034],[823,.60,.026],[1340,.34,.016]]){boom(o,0,f*k*1.06,f*k,v,d*R(.85,1.15),1.7,.006);}boom(o,.001,190*k,92,1.1,.050,2.4,.016);rush(o,.004,.10,t=>900*k,1.1,t=>.8*exp(-t/.022));
      rush(o,.03,.20,t=>2500*exp(-t/.09)+520,2.2,t=>.34*min(1,t/.012)*exp(-t/.055));boom(o,.055,150*k,96,.35,.030,2);},
    // Fired clay: a hollow knock, then shards, thick and dry; ash that runs out.
    pot(o){const k=R(.88,1.12);rush(o,0,.03,t=>2600*exp(-t/.012)+800,.8,t=>2.1*exp(-t/.006));boom(o,0,330*k,205*k,1.3,.030,2.6,.010);boom(o,.004,520*k,430*k,.6,.018,2);threads(o,.004,.10,26,1.0,850,2900);threads(o,.07,.24,20,.55,700,2300);rush(o,.02,.34,t=>720*exp(-t/.2)+260,.8,t=>.55*exp(-t/.09));}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),r=false;MAKE[what](o);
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
  return {RATE,KINDS,next,warm,loud,make,say};
})();
if(typeof module!=='undefined')module.exports={bounceSound};
