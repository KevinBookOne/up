'use strict';
// THE GIANT'S SOUNDS (giant-room.js): groan: his stone groans, he is about to move; tear: he starts; land: his foot comes down; thud: a softer one: a move
// ends, or his other foot far below; air: the wind as he moves, a loop. Plain arithmetic on samples, no files (Node-tested); audio.js plays them.
// ready(): works them all out (about .2 s), as the room is made.
const giantSound=(()=>{
  const {sin,exp,sqrt,PI,max,min,round,pow,tanh}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms (air: of all of it).
  const KINDS={groan:[1.25,3,.075],tear:[.95,2,.12],land:[1.6,2,.15],thud:[1,2,.06],air:[6,1,.03]};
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
  const MAKE={
    // Stone on stone that catches and slips, forty times a second, in a hollow as large as he is.
    groan(o){
      const T=1.12,p=R(.88,1.1);let t=.01;while(t<T){const k=t/T,v=pow(sin(PI*min(1,k*1.08)),1.3)*R(.6,1),j=round(t*RATE);
        for(const [f,l,d] of [[131,1,.045],[212,.8,.034],[338,.5,.02],[560,.2,.01]]){const w=2*PI*f*p*(1-.12*k)/RATE;for(let i=0;i<d*5*RATE&&j+i<o.length;i++)o[j+i]+=v*l*sin(w*i)*exp(-i/RATE/d);}
        t+=1/(p*(30+16*sin(PI*k)))*R(.75,1.3);}
      rush(o,.05,1.1,()=>260*p,.8,t=>.35*pow(sin(PI*min(1,t/1.1)),2));crumbs(o,.2,9,.9,.35);
    },
    tear(o){
      boom(o,0,190,112,1,.17);rush(o,0,.3,t=>1500*exp(-t/.05)+260,.7,t=>1.5*exp(-t/.05));for(const t of [.05,.11,.2])rush(o,t*R(.9,1.1),.12,()=>R(900,1700),1.4,u=>.8*min(1,u/.002)*exp(-u/.018));
      rush(o,.04,.88,t=>420+1100*sin(PI*min(1,t/.8)),.8,t=>1.1*pow(sin(PI*min(1,t/.88)),1.4));
    },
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
  const made={},last={};
  // One of them, never the same twice in a row; its samples stay the same array.
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,next,ready,loud};
})();
