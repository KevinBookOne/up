'use strict';
// THE SOUNDS OF THE GRABBING VINES AND THE OIL LAMP (grab-vines.js, oil-lamps.js). sign: one second before each lash, always the same: wet wood that bends, higher and higher, with a hiss over it; lash, slap: it strikes, it meets only rock; catch: it closes round your pick; strain: it does not let go; free, tear, cut; stir: all the while near them, a slow rustle; hold: it pulls;
// squeak, chain: the lamp swings, is let down; smash: thick glass; pour: oil that catches fire; catchfire: the vines do; fire: it burns; singe: too near. Plain arithmetic on samples, no files (Node-tested: grab-vines-tests.js); audio.js plays them (part, partLoop). Nobody has listened to them yet.
// voice(p): {say(name, loud, [x, y, z] or null, {pitch, wait}), level(name, loud, at): asked for in every step it goes on, step(dt), halt()}: farther off softer, from its side.
const vinesSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={sign:[1.06,2,.115],lash:[.30,2,.120],slap:[.34,3,.110],catch:[.6,2,.135],strain:[.5,2,.090],free:[.6,2,.115],tear:[.8,1,.130],cut:[.42,3,.130],squeak:[.5,3,.030],chain:[1.9,1,.055],smash:[1.5,1,.170],pour:[1.5,1,.110],catchfire:[1.6,1,.140],singe:[.7,2,.120],stir:[3.4,1,.050],hold:[1.6,1,.070],fire:[3.6,1,.105]},LOOPS=['stir','hold','fire'];
  let seed=20261240;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd(),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; into o from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,max(20,f(t)))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/30);}}}
  // Something tough under a load: it catches and lets go, n(t) times a second.
  function strain(o,t0,s,n,l,v){let t=t0;while(t<t0+s){const a=v(t-t0);if(a>.01)struck(o,t,l,a);t+=1/max(6,n(t-t0))*A(.7,1.3);}}
  const WET=(f,k=1)=>[[f,1,.030*k],[f*1.47,.7,.022*k],[f*2.21,.45,.014*k],[f*3.4,.25,.009*k]],crack=(o,t,v)=>{rush(o,t,.05,()=>A(900,3600),1.6,q=>v*min(1,q/.0008)*exp(-q/A(.003,.009)));},GLASS=f=>[[f,1,.10],[f*1.41,.7,.08],[f*2.13,.6,.06],[f*2.9,.4,.045],[f*4.1,.25,.03]];
  const MAKE={
    sign(o){const p=A(.95,1.05);strain(o,0,1.0,t=>16+70*t*t+26*t,WET(230*p,.8),t=>.30+.55*min(1,t/.8));strain(o,.12,.9,t=>30+90*t,WET(520*p,.45),t=>.10+.30*min(1,t/.85)**1.5);rush(o,.05,1.0,t=>1500*pow(2,1.1*t),2.6,t=>.05+.42*min(1,t/.92)**1.8*(.8+.2*sin(t*57)));rush(o,.0,1.0,t=>340*pow(2,.8*t),7,t=>.30*min(1,t/.9)**1.2);},
    lash(o){rush(o,0,.24,t=>500+3600*bell(t,.13,.2),1.3,t=>1.1*bell(t,.12,.2));struck(o,.12,WET(170,1.4),.7,.4);},
    slap(o){const p=A(.92,1.1);struck(o,.002,[[118*p,1,.045],[190*p,.7,.03]],1,.5);struck(o,.004,WET(310*p),.8);rush(o,0,.14,t=>2400*exp(-t*22)+500,.8,t=>1.1*exp(-t/.018));for(let i=0;i<5;i++)crack(o,A(.05,.25),A(.1,.3));},
    catch(o){struck(o,.002,[[96,1.1,.07],[150,.7,.05]],1,.6);struck(o,.0,WET(240,1.3),.8);rush(o,0,.2,t=>1300*exp(-t*12)+300,.8,t=>1.0*exp(-t/.035));strain(o,.08,.46,t=>52+60*t,WET(330,.6),t=>.45*bell(t,.12,.45));},
    strain(o){const p=A(.9,1.1);strain(o,.0,.44,t=>34+50*sin(t*6)**2,WET(270*p,.9),t=>.6*bell(t,.15,.44));rush(o,0,.45,()=>700*p,5,t=>.25*bell(t,.2,.44));},
    free(o){const p=A(.95,1.05);crack(o,.0,1);struck(o,.004,WET(420*p,1.5),.9,.7);rush(o,.01,.35,t=>2800*exp(-t*7)+420,1.1,t=>.7*exp(-t/.06));for(let i=0;i<7;i++)crack(o,A(.02,.3),A(.2,.6));struck(o,.05,[[172*p,.5,.12]],.5,.3);},
    tear(o){for(let i=0;i<14;i++)crack(o,.34*rnd()**.8,A(.4,1));strain(o,0,.4,t=>40+160*t,WET(300,.9),t=>.7*bell(t,.25,.4));struck(o,.34,[[84,1.1,.09],[131,.7,.06]],1,.6);rush(o,.30,.4,t=>900*exp(-t*9)+200,.8,t=>.9*exp(-t/.07));},
    cut(o){const p=A(.93,1.08);struck(o,.001,[[1240*p,.35,.03],[1960*p,.22,.02]],.7);rush(o,0,.03,()=>4200,.8,t=>1.2*exp(-t/.005));struck(o,.004,WET(210*p,1.4),1,.6);rush(o,.01,.22,t=>1000*exp(-t*10)+260,1.1,t=>.9*exp(-t/.04));for(let i=0;i<5;i++)crack(o,A(.04,.3),A(.1,.35));},
    squeak(o){const p=A(.8,1.25);let ph=0;for(let i=0;i<o.length;i++){const t=i/RATE,f=(980+160*sin(t*13)+240*t)*p;ph+=2*PI*f/RATE;o[i]+=bell(t,.16,.42)*(sin(ph)+.4*sin(2.01*ph)+.25*sin(3.02*ph))*(.7+.3*sin(t*210));}rush(o,0,.45,()=>2600*p,4,t=>.2*bell(t,.15,.42));},
    chain(o){for(let i=0,t=.02;t<1.7;i++){struck(o,t,[[A(700,1150),1,.022],[A(1500,2300),.6,.014],[A(320,420),.5,.03]],A(.3,1)*(1-.3*t));t+=.055+.03*rnd()+.02*t;}},
    // Thick glass, then its pieces, the bronze that rings on.
    smash(o){rush(o,0,.06,()=>5200,.7,t=>1.6*exp(-t/.008));struck(o,.002,GLASS(1320),.8);struck(o,.006,GLASS(1870),.6);for(let i=0;i<34;i++){const t=.02+.9*rnd()**2;struck(o,t,[[A(2100,6800),1,A(.012,.05)],[A(3000,8000),.6,.015]],A(.12,.5)*(1-.6*t));}struck(o,.003,[[233,.7,.5],[311,.5,.42],[467,.35,.3],[702,.2,.2]],.5);rush(o,.02,.4,t=>2600*exp(-t*5)+700,.8,t=>.5*exp(-t/.09));},
    pour(o){rush(o,0,1.4,t=>260+500*bell(t,.35,1.4),.8,t=>1.0*bell(t,.22,1.4)*(.8+.2*sin(t*31)));rush(o,.05,1.3,t=>1500,.9,t=>.25*bell(t,.3,1.3));for(let i=0;i<16;i++)crack(o,1.3*rnd(),A(.15,.5));},
    catchfire(o){rush(o,0,1.5,t=>140+420*bell(t,.4,1.5),.7,t=>1.3*bell(t,.30,1.5)*(.75+.25*sin(t*23+sin(t*9))));rush(o,.0,1.5,t=>900+900*bell(t,.4,1.4),.8,t=>.4*bell(t,.35,1.4));for(let i=0;i<40;i++)crack(o,.1+1.3*rnd(),A(.2,.8));strain(o,.2,1.1,t=>26,WET(180,1.2),t=>.35*bell(t,.4,1.1));},
    singe(o){rush(o,0,.6,t=>4200-2600*t,1.2,t=>.8*exp(-t/.16)*min(1,t/.01));rush(o,0,.3,t=>700,.8,t=>.9*exp(-t/.05));for(let i=0;i<8;i++)crack(o,A(0,.4),A(.2,.6));},
    // ---------- loops ----------
    stir(o){rush(o,0,3.4,t=>760+260*sin(t*1.9),1.4,t=>.35+.30*sin(t*2.3+sin(t*1.1)*2)**2);strain(o,.0,3.3,t=>5+3*sin(t*2)**2,WET(190,1.6),t=>.28);for(let i=0;i<26;i++)crack(o,3.3*rnd(),A(.05,.22));},
    hold(o){strain(o,0,1.6,t=>44+16*sin(t*8),WET(250,.8),()=>.5);rush(o,0,1.6,t=>420+60*sin(t*11),4,t=>.45+.2*sin(t*17));},
    fire(o){rush(o,0,3.6,t=>210+70*sin(t*2.7)+40*sin(t*7.1),.6,t=>.85+.25*sin(t*3.9+sin(t*2.2)*2));rush(o,0,3.6,t=>1300+300*sin(t*4.3),.7,t=>.20+.10*sin(t*5.7)**2);for(let i=0;i<120;i++)crack(o,3.5*rnd(),A(.1,1)**2*1.6);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  // (A loop: its end runs into its beginning.)
  function round_(o,s=.35){const n=round(s*RATE),m=o.length-n,q=o.slice(0,m);for(let i=0;i<n;i++){const k=i/n;q[i]=o[i]*sqrt(k)+o[m+i]*sqrt(1-k);}return q;}
  function make(what){const [s,,level]=KINDS[what];let o=new Float32Array(round(s*RATE));MAKE[what](o);if(LOOPS.includes(what))o=round_(o);
    // Little under 70 Hz; its level; no peak that would clip; the last 20 ms fade out.
    const c=exp(-2*PI*70/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=level*3.6,end=LOOPS.includes(what)?0:RATE*.02;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(end?min(1,(n-1-i)/end):1);return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  function voice(p){
    ready();const want={},now={},A_=()=>typeof audio!=='undefined'?audio:{},hear=(q,far=11)=>{if(!q)return [1,0];const x=q[0]-p.x,y=q[1]-p.y-1.6,z=q[2]-p.z,l=Math.hypot(x,z)||1;return [.10+.90/(1+(Math.hypot(x,y,z)/far)**2),(x*cos(p.yaw)-z*sin(p.yaw))/l*min(1,l/2)];},FAR={smash:34,pour:26,catchfire:26,sign:15};
    return {say(name,v=1,at=null,{pitch=1,wait=0}={}){if(!(v>0)||!A_().part)return;const [k,pan]=hear(at,FAR[name]);A_().part(next(name),{v:min(1,v)*k,pan,pitch,wait,rate:RATE});},
      level(name,v,at){const [k,pan]=hear(at,name==='fire'?22:9);want[name]={v:min(1,max(0,v))*k,pan};},
      step(){for(const k in want){const w=want[k],n=now[k]||0;if((w.v>.004||n>0)&&A_().partLoop)A_().partLoop('vines-'+k,next(k),w.v>.004?w.v:0,w.pan,1);now[k]=w.v>.004?w.v:0;}},
      halt(){for(const k in want){if(A_().partLoop)A_().partLoop('vines-'+k,null,0);now[k]=0;}}};
  }
  return {RATE,KINDS,LOOPS,next,ready,loud,voice};
})();
if(typeof module!=='undefined')module.exports={vinesSound};
