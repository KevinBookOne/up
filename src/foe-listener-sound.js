'use strict';
// THE LISTENER'S SOUNDS (foe-listener.js): dry, short and heavy: breath, hide, claws on stone; and THE SIGN: three rattles deep in its throat, each harder, then it comes. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part).
// WHEN: what is heard as something happens: [which, how loud]; FAR: that much of it is heard however far it is: the sign must reach you from 20 m. next(what): one of them, never the same twice in a row.
const listenerSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,abs}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={breath:[2.6,2,.030],ears:[.16,3,.055],head:[.5,2,.11],rises:[.65,2,.17],sign:[1.05,1,.22],leaps:[.45,2,.18],lands:[.75,2,.30],hit:[.4,2,.27],sniff:[.6,3,.06],step:[.12,4,.085],struck:[.2,3,.17],lies:[1.7,1,.07]};
  const WHEN={breath:['breath',1],ears:['ears',1],head:['head',1],rises:['rises',1],signs:['sign',1],leaps:['leaps',1],lands:['lands',1],hit:['hit',1],listens:['sniff',1],step:['step',1],struck:['struck',1],beds:['lies',1]},FAR={sign:.62,leaps:.45,lands:.35,rises:.35,head:.25,hit:1};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/.04))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.003);}}
  const crumbs=(o,t0,n,s,v)=>{for(let i=0;i<n;i++){const f=R(800,2600),d=R(.004,.012);rush(o,t0+s*pow(rnd(),1.6),d*6,()=>f,2.5,t=>v*R(.7,1)*min(1,t/.001)*exp(-t/d));}};
  // A claw on stone: a dry knock, no ring; claws that drag.
  const claw=(o,t0,v)=>{const f=R(900,1500);rush(o,t0,.03,()=>f,1.6,t=>v*exp(-t/.005));boom(o,t0,R(210,280),150,.5*v,.012,1.4);};
  const drag=(o,t0,s,f,g,v)=>{for(let t=0;t<s;t+=R(.012,.028)){const k=t/s,h=(f+(g-f)*k)*R(.9,1.1);rush(o,t0+t,.03,()=>h,2,u=>v*sin(PI*min(1,k+.08))*R(.4,1)*exp(-u/.007));}};
  // Its throat: a rough low tone, broken up; f0 to f1 Hz; two hollows in it, a (Hz) and b.
  function throat(o,t0,s,f0,f1,a,b,v,rough=.5){const n=round(s*RATE),x=new Float32Array(n);let p=0,h=0,w=0;for(let i=0;i<n;i++){const t=i/n;if(i%240===0)w=R(-1,1);h+=(w-h)*.006;p+=(f0+(f1-f0)*t)*(1+.10*rough*h*8)/RATE;const u=p-Math.floor(p);x[i]=(exp(-u*7)-.14)*(1-rough*.6*abs(h)*3)+(rnd()-.5)*.35*exp(-u*4);}
    for(const [f,q,g] of [[a,4,1],[b,5,.6]]){let y1=0,y2=0,c=2*exp(-PI*f/q/RATE)*cos(TWO*f/RATE),d=exp(-TWO*f/q/RATE);for(let i=0;i<n&&round(t0*RATE)+i<o.length;i++){const y=x[i]*.09+c*y1-d*y2;y2=y1;y1=y;const t=i/n;o[round(t0*RATE)+i]+=v*g*y*min(1,t/.06)*min(1,(1-t)/.15);}}}
  // A rattle: fast dry knocks from its throat, r0 to r1 a second.
  function rattle(o,t0,s,r0,r1,f,v){for(let t=0;t<s;){const k=t/s,h=f*R(.94,1.06);rush(o,t0+t,.03,()=>h,3.2,u=>v*(.45+.55*k)*exp(-u/.0045));boom(o,t0+t,h*.42,h*.30,.55*v*(.5+.5*k),.011,1.5);t+=1/(r0+(r1-r0)*k)*R(.92,1.08);}}
  const MAKE={
    // In, slowly, through a wide nose; out, longer and lower, with a rattle in it.
    breath(o){rush(o,.02,1.05,t=>430+260*sin(PI*t/1.05),1.1,t=>.9*pow(sin(PI*min(1,t/1.05)),1.5));rush(o,1.15,1.4,t=>330-110*t,.9,t=>1.3*pow(sin(PI*min(1,pow(t/1.4,.6))),1.3)*(.8+.2*sin(TWO*23*t)));},
    // Hide flicks: soft and dry.
    ears(o){for(const [t,v] of [[0,1],[R(.05,.075),.55]]){rush(o,t,.06,()=>R(620,820),.8,u=>v*min(1,u/.002)*exp(-u/.011));boom(o,t,190,120,.4*v,.014,1.2);}},
    // It stops breathing: one short snort, a grunt.
    head(o){rush(o,0,.2,t=>620+900*t,.9,t=>1.2*sin(PI*min(1,t/.2)));throat(o,.2,.26,74,62,310,760,1,.5);},
    rises(o){throat(o,0,.42,66,88,340,820,.9,.7);drag(o,.05,.42,700,1200,.8);claw(o,.10,1);claw(o,.27,1.1);claw(o,.44,1.2);crumbs(o,.12,10,.45,.4);},
    // THREE RATTLES at 0, .36, .70 s (listenerRules.BEATS), each harder and faster, and under them its throat.
    sign(o){[[0,.22,24,30,560,.42],[.36,.23,30,38,640,.70],[.70,.32,38,58,760,1.25]].forEach(([t,s,a,b,f,v])=>{rattle(o,t,s,a,b,f,v);boom(o,t,130,86,.75*v,.05,2.2);});throat(o,.02,1.0,58,104,330,900,.40,.8);},
    leaps(o){boom(o,0,170,90,.8,.05,2);drag(o,0,.12,1000,600,1.1);throat(o,.02,.36,120,84,420,1050,.9,.8);rush(o,.03,.4,t=>300+900*sin(PI*min(1,t/.4)),.8,t=>.7*sin(PI*min(1,t/.4)));},
    // A heavy body against rock; its claws go in; stones run down.
    lands(o){boom(o,0,150,62,1.5,.11,2.6);rush(o,0,.3,t=>900*exp(-t/.04)+190,.7,t=>1.7*exp(-t/.045));claw(o,.012,1.6);claw(o,.03,1.4);claw(o,.055,1.2);drag(o,.05,.22,1100,650,.8);crumbs(o,.05,24,.6,.5);},
    hit(o){boom(o,0,190,82,1.5,.10,2.2);rush(o,0,.25,t=>700*exp(-t/.04)+220,.7,t=>1.6*exp(-t/.04));},
    // It takes the air in, in small pieces.
    sniff(o){let t=.02;for(let i=0;i<4;i++){const f=R(560,760);rush(o,t,.09,u=>f+900*u,1,u=>R(.7,1)*sin(PI*min(1,u/.09)));t+=R(.10,.17);}},
    step(o){claw(o,0,1);claw(o,R(.008,.018),.7);if(rnd()<.6)crumbs(o,.02,2,.06,.3);},
    // A bullet in thick hide: dull, dead.
    struck(o){boom(o,0,240,110,1.2,.035,1.8);rush(o,0,.1,t=>800*exp(-t/.02)+260,.8,t=>1.4*exp(-t/.018));},
    lies(o){drag(o,.0,.7,620,420,.5);boom(o,.72,120,70,.6,.07,1.6);rush(o,.85,.8,t=>340-120*t,.9,t=>1.2*sin(PI*min(1,pow(t/.8,.6))));}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 80 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*80/RATE);let q=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}
    const k=level/loud(o),n=o.length,top=level*3.4;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*min(1,(n-1-i)/(RATE*.01));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  // One of those still to be made (true), so that none has to be made in the picture in which it is heard.
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,WHEN,FAR,next,make,warm,loud};
})();
if(typeof module!=='undefined')module.exports={listenerSound};
