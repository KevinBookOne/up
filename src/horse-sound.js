'use strict';
// THE WIND HORSE'S SOUNDS (horse-ride.js), all of wind: call: a whistle that makes it; hoof: a soft dull gust for each hoof; breath: it snorts; burst: a rush of wind; mount: up or down; leap: off the saddle;
// gone: it blows away; air: the wind of speed, a loop; shade: something very large comes down out of the air (horse-room.js). Plain arithmetic on samples, no files (Node-tested); audio.js plays them.
// ready(): works them all out (about .15 s), as the room is made.
const horseSound=(()=>{const all=()=>{/* JERKS: source: for a worker (sound-worker.js) */
  const {sin,cos,exp,sqrt,PI,max,min,round,pow}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms (air: of all of it).
  const KINDS={call:[1.7,2,.055],hoof:[.22,6,.032],breath:[.75,3,.03],burst:[1.5,2,.085],mount:[.42,2,.03],leap:[.7,2,.055],gone:[1.5,2,.05],shade:[3.2,1,.06],air:[5,1,.045]};
  // (Dice of its own: recordings replay the game's.)
  let seed=20261227;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=s=>new Float32Array(round(s*RATE));
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; added into o.
  function rush(o,f,q,v){
    const n=o.length,k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;
    for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=Math.tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[i]+=y*k*v(t);}
  }
  const bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  const MAKE={
    // Two notes, breathed more than blown, that slide up and bend down; then leaves.
    call(o){const p=R(.96,1.04),f=t=>p*(t<.42?720*pow(1.42,bell(t,.36,.9)):980*pow(.80,(t-.42)/.5)*pow(1.24,bell(t-.5,.22,.7)));
      rush(o,f,16,t=>.55*(bell(t,.2,.55)+1.1*bell(t-.42,.12,.85)));rush(o,t=>f(t)*2.01,14,t=>.10*bell(t-.1,.4,1.1));rush(o,t=>330+500*bell(t,.9,1.7),.8,t=>.85*bell(t-.15,.7,1.5));rush(o,()=>3300,.9,t=>.22*bell(t-.5,.45,1.15)*(.6+.4*sin(t*61)*sin(t*23)));},
    hoof(o){const p=R(.85,1.2),v=R(.9,1.1);let a=0;for(let i=0;i<o.length;i++){const t=i/RATE;a+=2*PI*(98+70*exp(-t/.018))*p/RATE;o[i]+=v*.9*sin(a)*exp(-t/.038)*min(1,t/.004);}
      rush(o,t=>(300+520*exp(-t/.03))*p,.8,t=>1.2*exp(-t/.045)*min(1,t/.006));rush(o,()=>2300*p,.8,t=>.16*bell(t,.03,.2));},
    breath(o){const p=R(.9,1.12);rush(o,t=>(520+260*bell(t,.12,.5))*p,1.1,t=>bell(t,.09,.62)*(.72+.28*sin(2*PI*27*t)*(t<.4?1:0)));rush(o,()=>1700*p,.9,t=>.3*bell(t,.1,.5));},
    burst(o){const p=R(.94,1.06);rush(o,t=>(210+900*bell(t,.35,1.5))*p,.8,t=>1.2*bell(t,.22,1.5));rush(o,t=>(900+1500*bell(t,.3,1.2))*p,1.4,t=>.45*bell(t,.25,1.1));rush(o,t=>640*p*pow(1.5,bell(t,.4,1.3)),9,t=>.18*bell(t,.35,1.2));},
    mount(o){const p=R(.9,1.1);rush(o,t=>(360+420*bell(t,.14,.42))*p,.9,t=>bell(t,.12,.42));rush(o,()=>2100,.9,t=>.18*bell(t,.15,.4));},
    leap(o){const p=R(.94,1.08);rush(o,t=>(300+950*bell(t,.2,.7))*p,.9,t=>bell(t,.14,.7));rush(o,()=>2600,.9,t=>.2*bell(t,.18,.6));},
    gone(o){const p=R(.95,1.05);rush(o,t=>(760*exp(-t*.7)+180)*p,1,t=>bell(t,.2,1.5));rush(o,t=>840*p*pow(.6,t),12,t=>.22*bell(t,.25,1.3));rush(o,()=>3100,.9,t=>.24*bell(t,.35,1.4)*(.6+.4*sin(t*53)*sin(t*19)));},
    // Air that is pressed down: it swells and grows deeper.
    shade(o){rush(o,t=>420-80*t,.7,t=>pow(min(1,t/2.9),2)*max(0,min(1,(3.2-t)/.2)));rush(o,t=>150+18*sin(t*3),1.1,t=>.8*pow(min(1,t/2.9),1.6)*max(0,min(1,(3.2-t)/.2)));},
    // (Its last second runs over into its first: no seam.)
    air(o){const L=KINDS.air[0],x=buf(L+1),w=k=>2*PI*k/L;rush(x,t=>430+110*sin(w(2)*t)+60*sin(w(5)*t+1),.7,t=>.9+.16*sin(w(1)*t+2)+.12*sin(w(4)*t));rush(x,t=>1500+300*sin(w(3)*t+.5),1,t=>.30*(1+.4*sin(w(4)*t+1)));
      const n=o.length,m=x.length-n;for(let i=0;i<n;i++)o[i]=x[i];for(let i=0;i<m;i++){const k=i/m*PI/2;o[i]=x[i]*sin(k)+x[n+i]*cos(k);}}};
  // The loudest `win` s of x (rms).
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=buf(s),air=what==='air';MAKE[what](o);
    // Little under 80 Hz (small speakers cannot play it); its level; the last 10 ms fade out.
    const c=exp(-2*PI*80/RATE);{let p=air?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}}
    const k=level/loud(o,air?s:.05),n=o.length;for(let i=0;i<n;i++)o[i]*=k*(air?1:min(1,(n-1-i)/(RATE*.01)));
    return o;
  }
  const made={},last={};
  // One of them, never the same twice in a row; its samples stay the same array.
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  const one=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};/* VET: one at a time; false: all are there */
  // (JERKS: a worker makes them (sound-worker.js), all in this order: 'more' stays true until they are there; what is asked for before that is made here, at once. No worker: one at a time, here, as before.)
  let asked=0;const names=Object.keys(KINDS).flatMap(k=>Array.from({length:KINDS[k][1]},(_,i)=>[k,i])),all=()=>{while(one());return names.map(([k,i])=>made[k][i]);};
  function more(){if(asked===1)return true;if(asked===2||typeof soundWorker==='undefined')return one();asked=1;soundWorker(`const S=(${horseSound.source})(),l=S.all()`,l=>{asked=2;if(l)names.forEach(([k,i],n)=>{const o=made[k]||(made[k]=[]);o[i]=o[i]||l[n];});});return true;}
  return {RATE,KINDS,next,ready,more,all,loud};
};return {...all(),source:all.toString()};})();
