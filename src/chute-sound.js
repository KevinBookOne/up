'use strict';
// THE PARACHUTE'S SOUNDS (chute.js): open: the cloth shoots out, flaps, fills with a soft thump; creak: a cord takes the weight; fold: it
// rustles together; air: the wind in it, a loop. Plain arithmetic on samples, no files (Node-tested); audio.js plays them.
// ready(): works them all out (about .1 s), as a room with a parachute is made.
const chuteSound=(()=>{
  const {sin,exp,abs,sqrt,PI,max,min,round,pow}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms (air: of all of it).
  const KINDS={open:[.8,2,.085],creak:[.4,4,.022],fold:[.6,2,.04],air:[7,1,.013]};
  // (Dice of its own: recordings replay the game's.)
  let seed=20261225;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  const buf=s=>new Float32Array(round(s*RATE));
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; added into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){
    const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;
    for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=Math.tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}
  }
  // One flap of cloth: a dull slap that opens at once and is gone in d s.
  const flap=(o,t,f,v,d)=>rush(o,t,d*5,u=>f*(1+1.2*exp(-u/.012)),.8,u=>v*min(1,u/.003)*exp(-u/d));
  const MAKE={
    open(o){
      // Out of its bag: a rush that climbs, beaten by the loose cloth.
      const w=R(33,40);rush(o,0,.17,t=>500+9000*t,.9,t=>1.25*pow(min(1,t/.13),1.2)*(1-max(0,t-.13)/.04)*(.55+.45*abs(sin(PI*w*t*(1+1.5*t)))));
      for(const [t,v] of [[.015,.5],[.055,.6],[.09,.7]])flap(o,t*R(.9,1.1),1500,v,.012);
      // It fills: soft, no drum.
      rush(o,.115,.4,t=>230+900*exp(-t/.05),.7,t=>1.5*min(1,t/.014)*exp(-t/.085));
      let a=0;for(let i=0,j=round(.12*RATE);i<.3*RATE;i++){const t=i/RATE;a+=2*PI*(112+90*exp(-t/.04))/RATE;o[j+i]+=.62*sin(a)*min(1,t/.012)*exp(-t/.075);}
      // The rim shakes itself out.
      for(const [t,v] of [[.25,.32],[.34,.24],[.45,.15],[.58,.08]])flap(o,t*R(.96,1.04),R(620,820),v,.026);
    },
    // A cord under weight: many small slips, quicker, then slower, each a dry tick in the same narrow places.
    creak(o){
      const p=R(.85,1.2);let t=.004;while(t<.34){const k=t/.34,v=sin(PI*k)*R(.6,1),j=round(t*RATE);
        for(const [f,l,d] of [[410,1,.007],[930,.7,.004],[1750,.3,.002]]){const w=2*PI*f*p*(1+.12*k)/RATE;for(let i=0;i<d*6*RATE&&j+i<o.length;i++)o[j+i]+=v*l*sin(w*i)*exp(-i/RATE/d);}
        for(let i=0;i<60&&j+i<o.length;i++)o[j+i]+=.5*v*(rnd()*2-1)*exp(-i/22);
        t+=1/(p*(62+70*sin(PI*k)))*R(.85,1.15);}
    },
    fold(o){
      for(let t=.01,g=.05;t<.42;t+=g*R(.7,1.2),g*=1.06)flap(o,t,R(900,1900)*(1-.7*t),R(.3,.6)*(1-1.5*t),.02);
      rush(o,0,.5,t=>1500-1700*t,.7,t=>.32*min(1,t/.04)*max(0,1-t/.5));flap(o,.44,420,.6,.03);
    },
    // (Its last second runs over into its first: no seam.)
    air(o){
      const x=buf(8),w=k=>2*PI*k/7;
      rush(x,0,8,t=>430+130*sin(w(2)*t)+70*sin(w(5)*t+1),.8,t=>.8+.25*sin(w(1)*t+2)+.12*sin(w(3)*t));rush(x,0,8,t=>1500+300*sin(w(3)*t+.5),1.2,t=>.16*(1+.6*sin(w(4)*t)));
      // The cloth stirs in it now and then.
      for(let t=.4;t<6.6;t+=R(.35,.9))flap(x,t,R(480,760),R(.25,.5),.035);
      const n=o.length,m=x.length-n;for(let i=0;i<n;i++)o[i]=x[i];for(let i=0;i<m;i++){const k=i/m*PI/2;o[i]=x[i]*sin(k)+x[n+i]*Math.cos(k);}
    }};
  // The loudest `win` s of x (rms).
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=buf(s),air=what==='air';MAKE[what](o);
    // Nothing under 110 Hz (small speakers cannot play it); its level; the last 10 ms fade out.
    const c=exp(-2*PI*110/RATE);for(let r=0;r<2;r++){let p=air?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}}
    const k=level/loud(o,air?s:.05),n=o.length;for(let i=0;i<n;i++)o[i]*=k*(air?1:min(1,(n-1-i)/(RATE*.01)));
    return o;
  }
  const made={},last={};
  // One of them, never the same twice in a row; its samples stay the same array.
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,next,ready,loud};
})();
