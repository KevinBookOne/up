'use strict';
// THE DARK ONES' SOUNDS (dark-ones.js): dry and close, never long: claws on stone, breath through a narrow throat, your own pick that rattles in its hole. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop).
// WHEN: what is heard as something happens: [which, how loud]; FAR: that much of it is heard however far it is. next(what): one of them, never the same twice in a row; loop(): their breath, when they sit round you.
const darkSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={tick:[.045,6,.050],out:[.75,2,.10],sign:[1.08,2,.20],pulled:[.42,2,.27],run:[.50,3,.13],hiss:[.30,3,.14],hurt:[.36,2,.20],sniff:[.26,2,.08],breath:[2.4,1,.06]};
  const WHEN={step:['tick',1],comes:['out',1],sign:['sign',1],pulled:['pulled',1],flees:['run',1],hiss:['hiss',1],knocked:['hurt',1],struck:['hurt',.8],baulked:['sniff',1]},FAR={sign:.32,pulled:.35,run:.10,hiss:.12,hurt:.2};
  let seed=20261230;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2,down=.03){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/down))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0012);}}
  // A claw on stone: a hard dry point.
  const claw=(o,t0,v,k=1)=>{const f=R(1900,3000)*k;rush(o,t0,.022,t=>f*(1-.3*t/.022),1.6,t=>v*1.6*min(1,t/.0006)*exp(-t/.0042));boom(o,t0,R(520,760)*k,R(300,420)*k,v*.42,.007,1.5,.003);};
  const crumbs=(o,t0,n,s,v)=>{for(let i=0;i<n;i++){const f=R(900,2900),d=R(.003,.009);rush(o,t0+s*pow(rnd(),1.6),d*6,()=>f,2.4,t=>v*R(.7,1)*min(1,t/.001)*exp(-t/d));}};
  // Iron in stone, that gives a little: dull, without a ring.
  const iron=(o,t0,v)=>{boom(o,t0,R(360,430),R(190,230),v*.8,.018,2.6,.004);rush(o,t0,.03,()=>R(1500,2100),1.1,t=>v*1.1*exp(-t/.0055));};
  // A throat: breath that flutters.
  const throat=(o,t0,s,f0,f1,v,flutter=31,deep=.6)=>rush(o,t0,s,t=>f0+(f1-f0)*t/s,2.1,t=>v*(1-deep+deep*(.5+.5*sin(TWO*flutter*t+2*sin(t*23)))**2)*pow(sin(PI*min(1,t/s)),.8));
  const MAKE={
    tick(o){claw(o,0,1);if(rnd()<.6)claw(o,R(.006,.014),.6,1.15);},
    // Out of the crack: skin on stone, a few claws, a small stone falls.
    out(o){rush(o,0,.55,t=>640+260*sin(t*17)+300*t,.9,t=>.55*pow(sin(PI*min(1,t/.55)),1.2)*(.6+.4*sin(TWO*11*t)));for(const t of [.10,.19,.34,.52,.60])claw(o,t+R(0,.02),R(.5,1));throat(o,.25,.42,420,300,.5,27);crumbs(o,.12,9,.55,.4);},
    // THE SIGN: a drawn breath that rises, and your pick: it rattles, three pulls, each harder.
    sign(o){throat(o,0,1.05,380,980,.75,38,.75);for(const [t0,v,n] of [[.17,.5,3],[.48,.8,4],[.84,1.15,6]])for(let i=0;i<n;i++)iron(o,t0+i*.034+R(0,.006),v*(1-.08*i));crumbs(o,.5,8,.5,.35);claw(o,.02,.8);claw(o,.07,.7);},
    pulled(o){boom(o,0,330,120,1.5,.045,3.2,.02);rush(o,0,.20,t=>2500*exp(-t/.05)+420,.8,t=>1.7*exp(-t/.034));for(let i=0;i<4;i++)iron(o,.02+i*.023,.8-.14*i);crumbs(o,.03,20,.33,.6);},
    run(o){let t=0;while(t<.44){claw(o,t,R(.5,1)*(1-.5*t/.44),1.05);t+=R(.013,.030);}throat(o,0,.16,1500,900,.7,52,.5);},
    hiss(o){rush(o,0,.26,t=>2100-1900*t,1.3,t=>1.1*min(1,t/.012)*exp(-t/.085)*(.7+.3*sin(TWO*47*t)));throat(o,.01,.2,640,430,.7,44);},
    hurt(o){let a=0;for(let i=0;i<o.length;i++){const t=i/RATE,f=690-520*min(1,t/.24)+60*sin(TWO*29*t);a+=TWO*f/RATE;o[i]+=.62*tanh(2.4*sin(a)+.8*sin(a*2.02))*min(1,t/.006)*exp(-t/.085);}throat(o,0,.3,1300,700,1,41,.6);boom(o,0,210,95,.9,.04,2);},
    sniff(o){throat(o,0,.10,900,1500,.8,60,.3);throat(o,.13,.11,1000,1700,.7,60,.3);},
    breath(o){const n=o.length,x=new Float32Array(n+4000);for(const [t,s,f,g] of [[0,.62,330,560],[.78,.55,520,300],[1.42,.45,360,640],[1.98,.60,500,310]])throat(x,t,s,f,g,.8,29,.7);for(let i=0;i<7;i++)claw(x,R(.05,2.3),R(.15,.4));for(let i=0;i<n;i++){const k=i<4000?i/4000:1;o[i]=x[i]*k+(i<4000?x[n+i]*(1-k):0);}}};
  const ROUND=new Set(['breath']);
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),r=ROUND.has(what);MAKE[what](o);
    // Little under 90 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*85/RATE);{let q=r?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}}
    const k=level/loud(o),n=o.length,top=level*3.4;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(r?1:min(1,(n-1-i)/(RATE*.01)));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  // warm: one of those still to be made (true), so that none has to be made in the picture in which it is heard.
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,WHEN,FAR,next,loop:()=>next('breath'),warm,loud,make};
})();
if(typeof module!=='undefined')module.exports={darkSound};
