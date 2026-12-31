'use strict';
// THE MOTH'S SOUNDS (foe-moth.js): dry, soft and heavy: old cloth in the wind, dust, claws on stone, a loose iron helmet; and THE SIGN: its wings begin to shiver, faster and harder for one second, with a hoarse chirr in it; then it comes. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part).
// WHEN: what is heard as something happens: [which, how loud]; FAR: that much of it is heard however far it is: the sign must reach you from 20 m. next(what): one of them, never the same twice in a row.
const mothSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,abs}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={beat:[.20,6,.075],shiver:[.15,5,.040],wakes:[.95,2,.075],lifts:[.45,2,.16],sign:[1.04,1,.21],dives:[.62,2,.17],hit:[.5,2,.28],flap:[.16,4,.17],struck:[.42,4,.25],torn:[.62,2,.24],thud:[.42,3,.22],clang:[.20,3,.17],foot:[.07,6,.045],grips:[.34,2,.16],slides:[.85,2,.10],rears:[1.04,1,.21],lunges:[.28,2,.17],dies:[1.1,1,.15],lands:[.6,1,.06]};
  const WHEN={wakes:['wakes',1],lifts:['lifts',1],signs:['sign',1],dives:['dives',1],hit:['hit',1],struck:['struck',1],torn:['torn',1],thuds:['thud',1],clang:['clang',1],slides:['slides',1],grips:['grips',1],rears:['rears',1],lunges:['lunges',1],dies:['dies',1],lands:['lands',1],beat:['beat',1],flap:['flap',1],shiver:['shiver',1],foot:['foot',1]},FAR={sign:.55,rears:.55,dives:.4,struck:.5,torn:.5,lifts:.3,wakes:.3,hit:1,flap:.5};
  let seed=20261231;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/.04))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.003);}}
  const crumbs=(o,t0,n,s,v)=>{for(let i=0;i<n;i++){const f=R(800,2400),d=R(.004,.011);rush(o,t0+s*pow(rnd(),1.6),d*6,()=>f,2.5,t=>v*R(.7,1)*min(1,t/.001)*exp(-t/d));}};
  const claw=(o,t0,v)=>{const f=R(850,1400);rush(o,t0,.03,()=>f,1.6,t=>v*exp(-t/.005));boom(o,t0,R(210,280),150,.45*v,.011,1.4);};
  const drag=(o,t0,s,f,g,v)=>{for(let t=0;t<s;t+=R(.011,.026)){const k=t/s,h=(f+(g-f)*k)*R(.9,1.1);rush(o,t0+t,.03,()=>h,2,u=>v*sin(PI*min(1,k+.08))*R(.4,1)*exp(-u/.007));}};
  // One beat of a great dry wing: the air it pushes (a soft low blow), and its skin, that gives way: cloth, no snap. d: how long.
  function wing(o,t0,v,d=.075,f=300){const a=f*R(.92,1.08);boom(o,t0,118*R(.95,1.05),66,.85*v,d*.55,1.3);rush(o,t0,d*2.2,t=>a*.7+a*1.5*exp(-pow((t-d*.45)/(d*.4),2)),.75,t=>v*1.15*pow(sin(PI*min(1,t/(d*2.1))),1.6));rush(o,t0+d*.30,d*1.1,()=>a*4.2,1.1,t=>v*.20*sin(PI*min(1,t/(d*1.05))));}
  // Many small quick ones, from r0 to r1 a second, v0 to v1 loud.
  function flutter(o,t0,s,r0,r1,v0,v1,f=420){for(let t=0;t<s;){const k=t/s,v=(v0+(v1-v0)*k)*R(.82,1.1);rush(o,t0+t,.05,()=>f*R(.95,1.05),.9,u=>v*sin(PI*min(1,u/.046)));boom(o,t0+t,150,92,.6*v,.016,1.4);t+=1/(r0+(r1-r0)*k)*R(.94,1.07);}}
  // Its voice: hoarse, broken up, no tone that rings: f0 to f1 Hz; two hollows in it.
  function chirr(o,t0,s,f0,f1,a,b,v,trill=31){const n=round(s*RATE),x=new Float32Array(n);let p=0,h=0,w=0;for(let i=0;i<n;i++){const t=i/n;if(i%200===0)w=R(-1,1);h+=(w-h)*.008;p+=(f0+(f1-f0)*t)*(1+.7*h*.1)/RATE;const u=p-Math.floor(p);x[i]=((exp(-u*6)-.16)*.75+(rnd()-.5)*.75*exp(-u*3))*(.35+.65*pow(abs(sin(PI*trill*i/RATE)),.8));}
    for(const [f,q,g] of [[a,3,1],[b,4,.45]]){let y1=0,y2=0;const c=2*exp(-PI*f/q/RATE)*cos(TWO*f/RATE),d=exp(-TWO*f/q/RATE),j=round(t0*RATE);for(let i=0;i<n&&j+i<o.length;i++){const y=x[i]*.11+c*y1-d*y2;y2=y1;y1=y;const t=i/n;o[j+i]+=v*g*y*min(1,t/.10)*min(1,(1-t)/.18);}}}
  // Its helmet: thin old iron, dented, held by hair: a dull short clack.
  const iron=(o,t0,v)=>{for(const [f,g,d] of [[640,.8,.016],[1010,.5,.011],[1570,.3,.007]]){const w=TWO*f*R(.97,1.03)/RATE,j=round(t0*RATE);for(let i=0;j+i<o.length;i++){const e=exp(-i/RATE/d);if(e<.004)break;o[j+i]+=v*g*e*sin(w*i)*min(1,i/20);}}rush(o,t0,.02,()=>1300,1.2,t=>v*.8*exp(-t/.004));};
  const grow=o=>{for(let i=0;i<o.length;i++)o[i]*=.28+.72*pow(min(1,i/RATE/.92),1.3);};
  const MAKE={
    beat(o){wing(o,0,1,.072);},
    flap(o){wing(o,0,1.2,.055,380);rush(o,.02,.09,()=>1500,.8,t=>.35*sin(PI*min(1,t/.09)));},
    shiver(o){flutter(o,0,.12,20,20,.8,.8,520);},
    // Dry skin that has lain folded for a long time; the iron on its head shifts; then it begins to shiver.
    wakes(o){drag(o,0,.38,520,900,.8);rush(o,.05,.34,t=>500+500*t,.8,t=>.7*sin(PI*min(1,t/.34)));iron(o,.40,.45);rush(o,.43,.22,t=>900-1500*t,.7,t=>1.1*pow(sin(PI*min(1,t/.22)),1.3));flutter(o,.66,.28,14,20,.35,.7,480);},
    lifts(o){wing(o,0,1.25,.08);wing(o,.155,1.05,.075);wing(o,.30,.9,.07);crumbs(o,.02,8,.2,.3);},
    // THE SIGN, 1 s: 11 to 27 a second, each harder; under it its voice; the helmet knocks three times.
    sign(o){flutter(o,0,.98,11,27,.35,1.35,430);chirr(o,.12,.86,92,168,520,1180,1.15);for(const [t,v] of [[.10,.30],[.44,.45],[.74,.65]])iron(o,t,v);grow(o);},
    rears(o){flutter(o,0,.98,11,27,.30,1.2,470);chirr(o,.05,.93,104,186,560,1240,1.3);for(const t of [.06,.36,.66,.88])claw(o,t,.6+t*.5);grow(o);},
    dives(o){rush(o,0,.60,t=>220+780*pow(t/.6,1.5),.7,t=>1.2*pow(min(1,t/.52),1.5)*min(1,(.6-t)/.05));flutter(o,.0,.55,26,34,.3,.8,520);},
    // Hair, dust and bones, in your face.
    hit(o){boom(o,0,165,74,1.5,.085,2);rush(o,0,.28,t=>760*exp(-t/.05)+240,.7,t=>1.5*exp(-t/.045));iron(o,.004,.55);rush(o,.05,.42,()=>1700,.6,t=>.42*sin(PI*min(1,pow(t/.42,.5))));},
    // A bullet in an old dry body: dull, a crack, a breath of dust; it cries out hoarsely.
    struck(o){boom(o,0,230,96,1.5,.040,2.2);rush(o,0,.12,t=>1500*exp(-t/.02)+320,.8,t=>1.6*exp(-t/.018));rush(o,.004,.03,()=>1900,1.2,t=>.8*exp(-t/.006));rush(o,.03,.26,()=>1150,.6,t=>.34*exp(-t/.09));chirr(o,.05,R(.20,.27),R(190,215),R(120,140),R(680,760),1500,1.0,42);},
    // Skin that tears, from its root out.
    torn(o){boom(o,0,190,88,1.3,.05,2.2);for(let t=0;t<.34;t+=R(.006,.016)){const f=R(700,1900)*(1-.9*t);rush(o,t,.02,()=>f,1.8,u=>1.5*(1-t*1.6)*R(.5,1)*exp(-u/.005));}chirr(o,.12,.42,205,112,700,1450,1.1,38);},
    thud(o){boom(o,0,150,66,1.4,.075,2.2);rush(o,0,.2,t=>800*exp(-t/.03)+210,.7,t=>1.3*exp(-t/.032));iron(o,.012,.7);crumbs(o,.03,12,.32,.4);},
    // A bullet rings off bark and iron.
    clang(o){iron(o,0,1.2);claw(o,.001,1.1);boom(o,0,300,180,.7,.022,1.6);rush(o,.01,.1,()=>900,.8,t=>.5*exp(-t/.03));},
    foot(o){claw(o,0,1);if(rnd()<.6)claw(o,R(.010,.018),.5);},
    grips(o){drag(o,0,.20,1100,700,1);claw(o,.20,1.5);claw(o,.222,1.2);crumbs(o,.18,6,.14,.35);},
    slides(o){drag(o,0,.78,1250,560,1);drag(o,.02,.7,700,420,.7);crumbs(o,.05,12,.7,.3);},
    lunges(o){claw(o,0,1.2);rush(o,0,.22,t=>300+1300*t/.22,.8,t=>1.1*sin(PI*min(1,t/.22)));chirr(o,.02,.24,180,150,640,1300,1.0,40);},
    dies(o){chirr(o,0,.55,170,84,560,1200,1.1,27);for(const [t,v] of [[.05,.9],[.19,.8],[.36,.6],[.60,.45],[.88,.3]])wing(o,t,v,.09,260);},
    lands(o){claw(o,0,.8);claw(o,.05,.7);claw(o,.09,.8);rush(o,.12,.42,t=>700-700*t,.8,t=>.8*sin(PI*min(1,t/.42)));}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);
    // Little under 70 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*70/RATE);let q=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}
    const k=level/loud(o),n=o.length,top=level*3.4;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*min(1,(n-1-i)/(RATE*.01));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  // One of those still to be made (true), so that none has to be made in the picture in which it is heard.
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,WHEN,FAR,next,make,warm,loud};
})();
if(typeof module!=='undefined')module.exports={mothSound};
