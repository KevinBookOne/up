'use strict';
// THE THIEF BIRD, heard (thief.js): its cries (deep, torn, dry, as a raven's), its wings (quick, a cloth beaten once), feathers, claws on stone, the tug at your belt, a crystal that strikes rock. No files: plain arithmetic (pure, Node-tested); each as loud as its loudest 50 ms (rms), under the game's other sounds. Computed; nobody has heard them yet.
const thiefSound=(()=>{const all=()=>{/* JERKS: source: for a worker (sound-worker.js) */
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,abs}=Math,RATE=24000,cl=x=>x<0?0:x>1?1:x;
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=s=>new Float32Array(round(s*RATE)),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise round f(t) Hz (q: how narrow), as loud as v(t), into o from `at` on.
  function rush(o,at,s,f,q,v){let a=0,b=0;const j=round(at*RATE),n=round(s*RATE);for(let i=0;i<n&&j+i<o.length;i++){const t=i/RATE,g=2*sin(PI*min(.16*RATE,f(t))/RATE),x=rnd()*2-1;b+=g*a;const h=x-b-a/q;a+=g*h;o[j+i]+=a*v(t);}}
  // A throat that croaks: its cords beat f(u) times a second and stop short each time (rasp Hz: how fast it rattles), its mouth and long neck sound along: [Hz, how wide, how loud].
  function caw(o,at,s,{f0=430,f1=320,rasp=74,deep=.72,v=1,mouth=[[980,260,1],[1620,340,.72],[2650,520,.26]],breath=.34}={}){
    const j=round(at*RATE),n=round(s*RATE);let a=R(0,6),b=R(0,6),z=0,w=0,y=0;const k0=R(.97,1.03);
    for(let i=0;i<n&&j+i<o.length;i++){const u=i/n,t=i/RATE,x=rnd()*2-1;z+=(x-z)*.30;y+=(x-y)*.012;const f=k0*(f0+(f1-f0)*pow(u,.8)+60*bell(u,.10,.34))*(1+y*.55);a+=2*PI*f/RATE;b+=2*PI*rasp*(1+y*.8)*(1-.22*u)/RATE;
      let q=0;for(let h=1;h<=12;h++){const H=f*h;let g=.05/h;for(const [m,d,l] of mouth)g+=l*exp(-(((H-m)/d)**2));q+=g*sin(h*a+h*h*.55);}
      // (The rattle: open for a third of each turn, then nearly shut.)
      const open=1-deep+deep*pow(max(0,.5+.5*cos(b)),2.2)*1.9,e=cl(u*18)*pow(cl((1-u)*3.2),.9);w=(q*(1+.7*z)+breath*z*2.2*(.4+q*q))*open*e*v;o[j+i]+=w;}
  }
  // Something small and hard: overtones that die away at once.
  const ring=(o,at,f,l,v,d)=>{const j=round(at*RATE);for(const [k,a,e] of l){const p=R(0,6),n=min(o.length-j,round(d*e*7*RATE));for(let i=0;i<n;i++){const t=i/RATE;o[j+i]+=v*a*exp(-t/(d*e))*sin(2*PI*f*k*t+p)*min(1,t*2500);}}};
  // What comes back from the rock close by: little, and soon.
  function near(x,wet=.35,top=3200){const o=x.slice(),c=1-exp(-2*PI*top/RATE);for(let i=0;i<9;i++){const d=round((.012+.11*pow((i+rnd())/9,1.3))*RATE),g=(rnd()<.5?-1:1)*wet*exp(-2.2*i/9)/3;for(let q=d;q<o.length;q++)o[q]+=g*x[q-d];}let a=0;for(let q=0;q<o.length;q++){a+=c*(o[q]-a);o[q]=a;}return o;}
  const flap=(o,at,p,v)=>{rush(o,at,.20,t=>p*(150+330*bell(t,.055,.18)),.8,t=>1.5*v*bell(t,.050,.17));rush(o,at+.004,.16,()=>980*p,.7,t=>.42*v*bell(t,.040,.13));rush(o,at+.02,.12,()=>3100*p,.7,t=>.10*v*bell(t,.030,.10));};
  // [how many, how loud (rms), how it is made]
  const KINDS={
    far:[3,.046,(i)=>{const o=buf(1.25);caw(o,.01,.36,{f0:405,f1:318});caw(o,.52,.40,{f0:390,f1:296,v:.92});return near(o,.55);}],
    sign:[2,.060,(i)=>{const o=buf(1.0);caw(o,.0,.22,{f0:520,f1:430,rasp:88,deep:.62});caw(o,.30,.38,{f0:580,f1:370,rasp:86,deep:.70,v:1.15});return near(o,.35,3800);}],
    hurt:[2,.058,(i)=>{const o=buf(.65);caw(o,0,.30,{f0:760,f1:400,rasp:104,deep:.45,breath:.6,mouth:[[1250,360,1],[2100,460,.8],[3200,600,.35]]});return near(o,.4,4200);}],
    // Hurt, and in a rage: long and torn, then twice short.
    rage:[2,.064,(i)=>{const o=buf(1.15);caw(o,0,.34,{f0:700,f1:380,rasp:92,deep:.60,breath:.75,mouth:[[1150,380,1],[1950,480,.85],[3100,640,.40]]});caw(o,.40,.16,{f0:620,f1:500,rasp:100,deep:.60,breath:.6});caw(o,.60,.32,{f0:660,f1:340,rasp:80,deep:.72,breath:.7,v:1.1});return near(o,.4,4200);}],
    // Its last: it breaks off.
    last:[1,.060,(i)=>{const o=buf(.85);caw(o,0,.20,{f0:800,f1:560,rasp:110,deep:.40,breath:.7,mouth:[[1250,360,1],[2100,460,.8],[3200,600,.35]]});caw(o,.18,.40,{f0:470,f1:190,rasp:58,deep:.85,breath:.9,v:.8});return near(o,.5,3600);}],
    // A dead bird on stone: soft, heavy, feathers.
    thud:[2,.050,()=>{const o=buf(.42);rush(o,0,.16,t=>190-620*t,.9,t=>2.2*bell(t,.006,.15));rush(o,.004,.07,()=>620,.7,t=>.8*bell(t,.005,.06));flap(o,.01,.72,.8);rush(o,.05,.25,()=>1900,.7,t=>.20*bell(t,.03,.22));return near(o,.3);}],
    // A bullet has passed it: it throws itself aside.
    dodge:[2,.030,()=>{const o=buf(.40);flap(o,0,1.15,1.2);flap(o,.13,1.3,1);rush(o,0,.12,t=>1700+1200*t/.12,.7,t=>.5*bell(t,.03,.09));return o;}],
    scold:[2,.046,(i)=>{const o=buf(.95);for(const [t,d,p] of [[0,.15,1],[.25,.15,1.03],[.50,.20,.95]])caw(o,t,d,{f0:600*p,f1:470*p,rasp:96,deep:.55});return near(o,.4,3800);}],
    proud:[2,.040,(i)=>{const o=buf(1.4);for(const [t,d,p] of [[.05,.24,1],[.42,.24,.97],[.80,.32,.90]])caw(o,t,d,{f0:350*p,f1:270*p,rasp:62,deep:.80});return near(o,.55);}],
    // To itself: a knock, as if water fell into a hollow.
    soft:[3,.020,(i)=>{const o=buf(.40),p=[1,1.12,.9][i];for(const [t,v] of [[0,1],[.13,.8]])ring(o,t,640*p,[[1,1,1],[1.52,.5,.7],[2.7,.25,.4]],v,.014);caw(o,.02,.10,{f0:240,f1:200,rasp:50,deep:.9,v:.35});return near(o,.4);}],
    beat:[5,.030,()=>{const o=buf(.30);flap(o,0,R(.86,1.14),1);return o;}],
    up:[3,.008,()=>{const o=buf(.18);rush(o,0,.15,t=>1500+900*t/.15,.7,t=>bell(t,.05,.14));return o;}],
    // It pushes off: claws, and the first stroke, hard.
    leap:[2,.040,()=>{const o=buf(.42);for(let k=0;k<5;k++)ring(o,.004+.011*k*R(.7,1.3),R(1900,3300),[[1,1,1],[1.7,.5,.6]],.5*R(.5,1),.0022);flap(o,.05,.86,1.35);return near(o,.3);}],
    claws:[3,.026,()=>{const o=buf(.30);for(let k=0;k<9;k++){const t=.010+.022*k*R(.6,1.4);ring(o,t,R(1700,3400),[[1,1,1],[1.6,.6,.7],[2.4,.3,.4]],R(.35,1)*(1-k/12),.0026);rush(o,t,.018,()=>2600,1,u=>.5*(1-u/.018));}rush(o,0,.12,t=>230-600*t,.8,t=>1.1*bell(t,.012,.11));return near(o,.35);}],
    // Feathers laid down, shaken, beaten.
    rustle:[2,.014,()=>{const o=buf(.5);for(let k=0;k<7;k++)rush(o,.02+.055*k*R(.8,1.2),.05,()=>1900*R(.8,1.3),.8,t=>(1-k/9)*bell(t,.012,.045));return o;}],
    burst:[2,.034,()=>{const o=buf(.55);for(let k=0;k<6;k++)flap(o,.055*k*R(.8,1.2),R(1,1.4),1-.12*k);rush(o,0,.10,t=>900-5200*t,.7,t=>1.6*bell(t,.006,.09));return o;}],
    // The tug at your belt: leather, a buckle, wings close by your ear.
    tug:[2,.066,()=>{const o=buf(.62);rush(o,.0,.10,t=>420-1800*t,.9,t=>1.5*bell(t,.010,.09));ring(o,.012,1240,[[1,1,1],[2.3,.5,.5],[3.9,.3,.3]],.55,.010);rush(o,.07,.06,()=>1500,.8,t=>.7*bell(t,.008,.055));for(let k=0;k<3;k++)flap(o,.04+.16*k,R(.8,1),1.1);ring(o,.10,2350,[[1,1,1],[1.51,.6,.8],[2.76,.4,.5]],.30,.030);return near(o,.25);}],
    // A crystal on stone; in your hand.
    clink:[3,.030,(i)=>{const o=buf(.30),p=[1,1.13,.92][i];ring(o,0,2380*p,[[1,1,1],[1.51,.7,.8],[2.76,.45,.5],[4.1,.2,.3]],.8,.032);rush(o,0,.02,()=>1700,.8,t=>1.6*(1-t/.02));return near(o,.35,6000);}],
    caught:[1,.044,()=>{const o=buf(.42);rush(o,0,.07,t=>360-1500*t,.9,t=>1.5*bell(t,.006,.06));for(const [t,f] of [[.012,1760],[.060,2640]])ring(o,t,f,[[1,1,1],[1.51,.5,.7],[2.76,.3,.4]],.55,.040);return near(o,.25,6000);}]};
  const loud=x=>{const m=min(x.length,round(.05*RATE));let s=0,t=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];t=max(t,s);}return sqrt(t/m)||1;};
  function make(what,i){const [,v,f]=KINDS[what],x=f(i),c=exp(-2*PI*45/RATE);let p=0,y=0;for(let q=0;q<x.length;q++){y=c*(y+x[q]-p);p=x[q];x[q]=y;}const k=v/loud(x),n=x.length;for(let q=0;q<n;q++)x[q]*=k*min(1,(n-1-q)/(RATE*.02),(q+1)/(RATE*.0006));return x;}
  const made={},turn={},get=(what,i)=>made[what+i]||(made[what+i]=make(what,i)),next=what=>{const n=KINDS[what][0];turn[what]=((turn[what]??-1)+1)%n;return get(what,turn[what]);};
  // One more of them is made, whenever there is time for it: true while some are left.
  const LIST=Object.keys(KINDS).flatMap(w=>Array.from({length:KINDS[w][0]},(_,i)=>[w,i]));let done=0;const one=()=>{while(done<LIST.length){const [w,i]=LIST[done++];if(!made[w+i]){get(w,i);return true;}}return false;},all=()=>{while(one());return LIST.map(([w,i])=>made[w+i]);};
  // (JERKS: 20 to 45 ms each: a worker makes them (sound-worker.js), all in this order: warm stays true until they are there; what is asked for before that is made here, at once. No worker: one at a time, here, as before.)
  let asked=0;const warm=()=>{if(asked===1)return true;if(asked===2||typeof soundWorker==='undefined')return one();asked=1;soundWorker(`const S=(${thiefSound.source})(),l=S.all()`,l=>{asked=2;if(l)LIST.forEach(([w,i],n)=>{made[w+i]=made[w+i]||l[n];});});return true;};
  // What each thing that happens sounds like: [which, how loud, so far off it is as loud (m)].
  const WHEN={leaps:['leap',1,8],lands:['claws',1,7],swerves:['dodge',1,10],thuds:['thud',1,12],takes:['tug',1,6],feathers:['burst',1,12],clinks:['clink',1,10],caught:['caught',1,6],stows:['clink',.5,8],misses:['rustle',1,8]},CRY={far:22,sign:18,hurt:16,rage:22,last:24,scold:14,proud:18,soft:6};
  return {RATE,KINDS,WHEN,CRY,get,next,warm,all,loud,LIST};
};return {...all(),source:all.toString()};})();
if(typeof module!=='undefined')module.exports={thiefSound};
