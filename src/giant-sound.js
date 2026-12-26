'use strict';
// THE GIANT'S SOUNDS (giant-room.js). Before he moves: rise: a groan that climbs: he will lift; sink: one that falls: he will come down; creak: stone on stone:
// ahead or to a side, heard from there. As he goes: lift, drop: the air, up or down the scale, sweep: along. land: his foot comes down; thud: a softer one: a move
// ends, or his other foot far below; wings: birds go up; air: the wind as he moves, a loop. Plain arithmetic on samples, no files (Node-tested); audio.js plays them.
// His voice and his footsteps are real takes (assets/giant-roar.js, GIANT_ROAR: chosen by the owner in docs/concepts/giant-roar): a mountain moves, and now and then,
// as a surprise, a lonely whale. Without that file: worked out here, all of it.
// ready(): works them all out (about .2 s), as the room is made.
const giantSound=(()=>{
  const {sin,exp,sqrt,PI,max,min,round,pow,tanh,abs}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms (air: of all of it).
  const KINDS={rise:[1.05,2,.22],sink:[1.05,2,.22],creak:[1.05,3,.21],lift:[1.25,2,.115],drop:[1.25,2,.115],sweep:[1.25,2,.115],land:[1.6,2,.16],thud:[1,2,.06],wings:[1.1,2,.035],air:[6,1,.03]};
  // (Dice of its own: recordings replay the game's.)
  let seed=20261226;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; added into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){
    const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;
    for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=Math.tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}
  }
  // A great weight that strikes: from f down to g Hz, gone after d s; rough: overtones, so that small speakers have it too.
  function boom(o,t0,f,g,v,d,rough=2){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=2*PI*(g+(f-g)*exp(-t/.05))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.004);}}
  const crumbs=(o,t0,n,s,v)=>{for(let i=0;i<n;i++){const f=R(700,2600),d=R(.006,.018);rush(o,t0+s*pow(rnd(),1.6),d*6,()=>f,3,t=>v*R(.7,1)*min(1,t/.001)*exp(-t/d));}};
  // His stone groans: it catches and slips, some forty times a second, in a hollow as large as he is; from so high to so high (times), rough: how unevenly.
  function groan(o,from,to,rough=0){
    const T=1;let t=.01;while(t<T){const k=t/T,p=from*pow(to/from,k),v=pow(sin(PI*min(1,.12+k*.9)),1.1)*R(.65-rough*.5,1),j=round(t*RATE);
      for(const [f,l,d] of [[150,1,.045],[242,.8,.034],[385,.55,.022],[640,.25,.011]]){const w=2*PI*f*p/RATE;for(let i=0;i<d*5*RATE&&j+i<o.length;i++)o[j+i]+=v*l*sin(w*i)*exp(-i/RATE/d);}
      t+=1/(34*pow(p,.6))*R(.8-rough*.5,1.25+rough);}
    rush(o,.03,1,t=>280*from*pow(to/from,min(1,t)),.9,t=>.3*pow(sin(PI*min(1,t)),2));crumbs(o,.2,7,.8,.3);
  }
  const start=o=>{boom(o,0,190,112,.9,.15);rush(o,0,.3,t=>1500*exp(-t/.05)+260,.7,t=>1.3*exp(-t/.05));for(const t of [.05,.11,.2])rush(o,t*R(.9,1.1),.12,()=>R(900,1700),1.4,u=>.7*min(1,u/.002)*exp(-u/.018));};
  const MAKE={
    rise(o){groan(o,.62,1.75);},
    sink(o){groan(o,1.75,.6);},
    // Uneven: it holds, and gives with a crack.
    creak(o){groan(o,1.02,.96,.5);for(let t=.12;t<.95;t+=R(.09,.2))rush(o,t,.09,()=>R(1100,2300),2.6,u=>.9*min(1,u/.0015)*exp(-u/.013));},
    lift(o){start(o);rush(o,.03,1.2,t=>300+1500*pow(min(1,t/.95),1.5),1.1,t=>1.25*pow(sin(PI*min(1,t/1.2)),1.1));},
    drop(o){start(o);rush(o,.03,1.2,t=>1900-1550*pow(min(1,t/.95),.7),1.1,t=>1.25*pow(sin(PI*min(1,t/1.2)),1.1));},
    sweep(o){start(o);rush(o,.03,1.2,t=>760+260*sin(PI*min(1,t/1.2)),1.3,t=>1.2*pow(sin(PI*min(1,t/1.2)),1.1));},
    wings(o){for(let b=0;b<4;b++){let t=R(0,.15);const f=R(11,15),d=R(.6,.9);while(t<d){const at=t;rush(o,at,.05,()=>R(900,1500),1,u=>(1-at/1.1)*min(1,u/.006)*exp(-u/.014));t+=1/f*R(.92,1.08);}}},
    land(o){
      boom(o,0,175,104,1.25,.34,3);rush(o,0,.9,t=>900*exp(-t/.07)+170,.6,t=>1.9*exp(-t/.16));rush(o,.03,1.3,()=>330,.7,t=>.55*exp(-t/.4)*min(1,t/.03));crumbs(o,.1,26,1.2,.5);
    },
    thud(o){boom(o,0,150,106,1,.2,1.6);rush(o,0,.7,t=>420*exp(-t/.06)+150,.7,t=>.9*exp(-t/.12));crumbs(o,.12,7,.6,.18);},
    // (Its last second runs over into its first: no seam.)
    air(o){
      const x=new Float32Array(7*RATE),w=k=>2*PI*k/6;rush(x,0,7,t=>520+170*sin(w(2)*t)+90*sin(w(5)*t+1),.7,t=>.85+.2*sin(w(1)*t+2)+.12*sin(w(3)*t));rush(x,0,7,t=>1700+350*sin(w(3)*t+.5),1.1,t=>.22*(1+.5*sin(w(4)*t)));
      const n=o.length,m=x.length-n;for(let i=0;i<n;i++)o[i]=x[i];for(let i=0;i<m;i++){const k=i/m*PI/2;o[i]=x[i]*sin(k)+x[n+i]*Math.cos(k);}
    }};
  // The loudest `win` s of x (rms).
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),air=what==='air';MAKE[what](o);
    // Little under 100 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-2*PI*95/RATE);{let p=air?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}}
    const k=level/loud(o,air?s:.05),n=o.length,top=level*3.6;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(air?1:min(1,(n-1-i)/(RATE*.01)));
    return o;
  }
  // The takes: one byte a sample (mu-law) into -1..1. RARE: how often the whale, never again within the next APART roars, never the first.
  const RARE=.16,APART=5,TAKES={rise:'often',sink:'often',creak:'often',land:'step',thud:'step'},taken={};let since=0;
  const real=what=>typeof GIANT_ROAR!=='undefined'&&what in TAKES;
  function take(kind,what){const k=kind+what;if(!taken[k]){const b=atob(GIANT_ROAR[kind][what]),x=new Float32Array(b.length);for(let i=0;i<x.length;i++){const v=b.charCodeAt(i)/127.5-1;x[i]=(v<0?-1:1)*(pow(256,abs(v))-1)/255;}taken[k]=x;}return taken[k];}
  function voice(what){let kind=TAKES[what];if(kind==='often'){since++;if(since>APART&&rnd()<RARE){kind='rare';since=0;}}return take(kind,what);}
  // How fast one is played: a real take a little different each time (times).
  const pace=what=>real(what)?R(.94,1.05):1;
  const made={},last={};
  // One of them, never the same twice in a row; its samples stay the same array.
  function next(what){if(real(what))return voice(what);const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{if(real('rise'))for(const k in TAKES){take(TAKES[k],k);if(TAKES[k]==='often')take('rare',k);}for(const k in KINDS)if(!real(k))for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,RARE,APART,next,pace,real,ready,loud};
})();
