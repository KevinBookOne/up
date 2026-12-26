'use strict';
// THE SOUNDS OF HIS MACHINES (wheel-room.js): dull old iron, near, not loud. groan: before the wheel goes: iron that takes a load; turn: it goes: a slow grinding, tooth by tooth; clack: the claw falls into the next tooth; out, in: the rod slides in its sleeve; stop: it is at its end;
// chain: links that shift; tick: a drop of rust, a small creak; grip: a pick on iron. Plain arithmetic on samples, no files (Node-tested: wheel-tests.js); audio.js plays them. ready(): works them all out (about .3 s), as the room is made.
const wheelSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,abs}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={groan:[1.35,2,.052],turn:[2.35,2,.070],clack:[1.1,3,.120],out:[2.3,2,.060],in:[2.7,2,.056],stop:[.6,2,.075],chain:[.8,3,.050],tick:[.35,4,.030],grip:[.4,3,.070]};
  // (Dice of its own: recordings replay the game's.)
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=s=>new Float32Array(round(s*RATE)),up=(t,a)=>min(1,max(0,t/a)),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; added into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){
    const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;
    for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=Math.tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}
  }
  // A thick piece of iron that is struck: it does not ring like a bell: many tones that do not fit each other, soon gone. f: about how high (Hz), d: how long (s), v: how loud, dull: how much of the high ones is missing.
  const PART=[[1,1,1],[1.59,.72,.8],[2.31,.60,.62],[3.27,.42,.45],[4.61,.30,.32],[6.13,.20,.22],[8.3,.12,.15]];
  function iron(o,t0,f,d,v,dull=1){const j=round(t0*RATE);for(const [m,l,s] of PART){const w=2*PI*f*m*R(.985,1.015)/RATE,p=rnd()*6.283,A=v*l*pow(dull,m-1),D=d*s*R(.85,1.15);for(let i=0;j+i<o.length&&i<D*6*RATE;i++)o[j+i]+=A*sin(w*i+p)*exp(-i/RATE/D)*min(1,i/48);}rush(o,t0,.03,()=>f*7,.8,t=>v*1.5*dull*exp(-t/.005));}
  // Iron on iron under a load: it catches and lets go, n(t) times a second, in a hollow body with the tones of `body` (Hz).
  function rub(o,t0,s,n,body,v,rough=.35){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01){const j=round(t*RATE);for(const [f,l,d] of body){const w=2*PI*f*R(.99,1.01)/RATE;for(let i=0;i<d*5*RATE&&j+i<o.length;i++)o[j+i]+=a*l*sin(w*i)*exp(-i/RATE/d);}}t+=1/max(6,n(t-t0))*R(1-rough,1+rough);}}
  const BODY=[[188,1,.040],[301,.75,.030],[467,.50,.020],[742,.30,.012],[1180,.16,.007]],THIN=[[395,1,.030],[640,.7,.022],[1015,.45,.014],[1620,.22,.008]];
  const MAKE={
    // It strains: slow, uneven, a little higher and higher.
    groan(o){const p=R(.92,1.08),B=BODY.map(([f,l,d])=>[f*p*1.05,l,d*1.5]);rub(o,.02,1.25,t=>17+16*up(t,1.2),B,t=>.55*bell(t,.95,1.3),.30);rush(o,.05,1.2,t=>(420+260*up(t,1.1))*p,9,t=>.20*bell(t,.8,1.2)*(.7+.3*sin(t*37)));for(let i=0;i<4;i++)iron(o,R(.2,1),R(420,900),.03,.10,.7);},
    // It goes: heavy grinding, the claw pushing; low rumble there is none: only iron.
    turn(o){const p=R(.95,1.05),go=t=>bell(t,.9,2.2);rub(o,.02,2.2,t=>20+34*go(t),BODY.map(([f,l,d])=>[f*p,l,d]),t=>.50*go(t)+.06,.42);rush(o,0,2.3,t=>(340+300*go(t))*p,.9,t=>.55*go(t)*(.75+.25*sin(t*23+sin(t*7)*2)));rush(o,0,2.3,t=>1500*p,1.2,t=>.13*go(t)*(.5+.5*sin(t*61)));for(let i=0;i<9;i++){const t=R(.25,1.95);iron(o,t,R(260,620),.045,.24*go(t),.62);}},
    // The claw: it drops (a short breath), a dull heavy blow, the wheel settles back on it, crumbs.
    clack(o){const p=R(.94,1.06);iron(o,.035,158*p,.110,1.0,.74);iron(o,.041,217*p,.075,.65,.66);iron(o,.135+R(-.01,.02),171*p,.07,.42,.60);iron(o,.225,240*p,.05,.18,.6);rush(o,.03,.4,t=>900*exp(-t/.05)+260,.7,t=>1.1*exp(-t/.05));for(let i=0;i<9;i++)rush(o,.12+.7*pow(rnd(),1.5),.06,()=>R(1100,2900),3,t=>.22*min(1,t/.001)*exp(-t/R(.006,.014)));},
    out(o){const p=R(.95,1.05),go=t=>bell(t,.8,2.2);rush(o,0,2.3,t=>(520+520*go(t))*p,1.0,t=>.60*go(t)*(.82+.18*sin(t*47)));rub(o,.05,2.1,t=>30+44*go(t),THIN.map(([f,l,d])=>[f*p*(1),l,d]),t=>.22*go(t),.35);rush(o,.1,2.1,t=>260*p,.8,t=>.35*go(t));},
    in(o){const p=R(.92,1.02),go=t=>bell(t,1.1,2.6);rush(o,0,2.7,t=>(700-240*up(t,2.4)+260*go(t))*p,1.0,t=>.55*go(t)*(.82+.18*sin(t*41)));rub(o,.05,2.5,t=>26+36*go(t),THIN.map(([f,l,d])=>[f*p*.93,l,d]),t=>.20*go(t),.35);rush(o,.1,2.5,()=>240*p,.8,t=>.35*go(t));},
    stop(o){const p=R(.95,1.05);iron(o,.01,176*p,.085,.9,.66);iron(o,.075,262*p,.05,.3,.6);rush(o,.0,.3,t=>700*exp(-t/.05)+240,.7,t=>.8*exp(-t/.05));},
    chain(o){for(let i=0,t=.02;i<5&&t<.6;i++){iron(o,t,R(250,520),R(.035,.07),R(.4,1)*(1-t),.66);t+=R(.05,.17);}rub(o,.02,.6,()=>38,THIN,t=>.12*bell(t,.2,.6),.5);},
    tick(o){iron(o,.01,R(420,980),R(.02,.045),1,.6);if(rnd()<.6)iron(o,R(.06,.16),R(420,980),.025,.5,.6);},
    // A pick that bites iron: steel, hard, then the big piece answers.
    grip(o){iron(o,.004,R(560,690),.05,1,.80);iron(o,.012,R(205,250),.10,.75,.66);rush(o,.0,.05,()=>3600,.8,t=>.7*exp(-t/.007));}};
  // The loudest `win` s of x (rms).
  // As it is heard from farther off: the high ones go.
  function dull(x,f=1500){const c=1-exp(-2*PI*f/RATE),o=new Float32Array(x.length);let a=0,b=0;for(let i=0;i<x.length;i++){a+=c*(x[i]-a);b+=c*(a-b);o[i]=b;}return o;}
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=buf(s);MAKE[what](o);
    // Little under 100 Hz (small speakers cannot play it, and it would boom); its level; no peak that would clip; the last 15 ms fade out.
    const c=exp(-2*PI*100/RATE);for(let n=0;n<2;n++){let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}}
    const k=level/loud(o),n=o.length,top=level*3.4;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*min(1,(n-1-i)/(RATE*.015));return o;
  }
  const made={},last={};
  // One of them, never the same twice in a row; its samples stay the same array.
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  return {RATE,KINDS,next,ready,loud,dull};
})();
