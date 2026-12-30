'use strict';
// THE SLIME SNAIL'S SOUNDS (slime-snail.js): wet and close, never long: a pick that goes into slime, one that comes out of it; thick old lime when it is struck; the heavy wet body that goes on, slowly. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop).
// WHEN: what is heard as something happens: [which, how loud]; FAR: that much of it is heard however far it is. next(what): one of them, never the same twice in a row; loop(): it creeps; slide(): you, down through its slime.
const snailSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tanh,tan,abs}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={dip:[.22,3,.13],slips:[.24,3,.15],bites:[.26,2,.24],grip:[.20,3,.19],shot:[.34,3,.26],knock:[.18,3,.17],flesh:[.24,2,.16],in:[1.2,2,.20],comes:[1.7,2,.07],waits:[.5,2,.05],loop:[2,1,.06],slide:[1,1,.16]};
  const WHEN={dip:['dip',1],slides:['dip',1.1],slips:['slips',1],bites:['bites',1],grip:['grip',1],shot:['shot',1],knock:['knock',1],flesh:['flesh',1],in:['in',1],comes:['comes',1],waits:['waits',1]},FAR={shot:.3,in:.18};
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function boom(o,t0,f,g,v,d,rough=2,down=.03){let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.002)break;a+=TWO*(g+(f-g)*exp(-t/down))/RATE;o[j+i]+=v*tanh(rough*sin(a))*e*min(1,t/.0015);}}
  // A bubble: a short tone that rises as it closes.
  const bubble=(o,t0,f,v,d)=>{let a=0;for(let i=0,j=round(t0*RATE);j+i<o.length;i++){const t=i/RATE,e=exp(-t/d);if(e<.01)break;a+=TWO*f*(1+1.6*t/d*.35)/RATE;o[j+i]+=v*sin(a)*e*min(1,t/.002);}};
  const wet=(o,t0,s,n,v,f0=380,f1=1100)=>{for(let i=0;i<n;i++)bubble(o,t0+s*rnd(),R(f0,f1),v*R(.3,1),R(.006,.018));};
  // Thick lime: a dense knock without a ring.
  const lime=(o,t0,v,k=1)=>{boom(o,t0,R(520,600)*k,R(210,240)*k,v,.030,2.6,.006);boom(o,t0,R(980,1150)*k,R(640,720)*k,v*.5,.014,2,.004);rush(o,t0,.05,t=>2600*k*exp(-t/.02)+700,.8,t=>1.5*v*exp(-t/.007));};
  const crumbs=(o,t0,n,s,v)=>{for(let i=0;i<n;i++){const f=R(900,2800),d=R(.004,.010);rush(o,t0+s*pow(rnd(),1.6),d*6,()=>f,2.5,t=>v*R(.7,1)*min(1,t/.001)*exp(-t/d));}};
  const MAKE={
    // In: a dull blow on rock through something soft, and it closes round it.
    dip(o){boom(o,0,240,120,.9,.035,1.8);rush(o,0,.12,t=>520+900*exp(-t/.012),1,t=>1.2*exp(-t/.022));rush(o,.035,.13,t=>420+1500*pow(t/.13,1.5),2.2,t=>.8*sin(PI*min(1,t/.13)));wet(o,.03,.12,7,.35);},
    // Out: it sucks at it, and lets go.
    slips(o){rush(o,0,.13,t=>380+2300*pow(t/.13,2),2.4,t=>1.1*pow(min(1,t/.12),1.4)*(t>.12?exp(-(t-.12)/.008):1));boom(o,.125,420,190,.9,.022,1.6,.010);wet(o,.12,.10,8,.4,500,1500);},
    bites(o){boom(o,0,300,130,1.3,.05,3);rush(o,0,.2,t=>1700*exp(-t/.03)+300,.7,t=>1.8*exp(-t/.030));crumbs(o,.01,14,.2,.6);},
    grip(o){lime(o,0,1);crumbs(o,.012,5,.08,.35);},
    knock(o){lime(o,0,1,1.12);crumbs(o,.01,3,.06,.3);},
    // A shot: hard and short on the lime, bits fly off, and behind it the hollow of the shell, dull.
    shot(o){lime(o,0,1.5,1.25);boom(o,.003,190,105,1,.075,2.2,.02);rush(o,0,.03,()=>4200,.9,t=>1.6*exp(-t/.004));crumbs(o,.015,16,.24,.55);},
    flesh(o){boom(o,0,210,105,1.1,.05,1.5);rush(o,0,.14,t=>480+700*exp(-t/.02),.9,t=>1.3*exp(-t/.03));wet(o,.02,.14,8,.35);},
    // It draws in: a long heavy wet pull, then (FALLS + SINKS, slime-snail.js) the shell comes down on the rock.
    in(o){const L=.80;rush(o,0,L,t=>210+620*pow(t/L,1.6),1.5,t=>.8*pow(sin(PI*min(1,pow(t/L,.6))),1.3));for(let k=0;k<8;k++)boom(o,.03+k*.075,140,88,.38,.035,1.6);wet(o,.03,.68,26,.3,240,820);lime(o,L+.02,1.2,.66);boom(o,L+.02,160,74,1.7,.11,2.6,.03);crumbs(o,L+.035,14,.28,.45);},
    comes(o){for(let t=0;t<1.5;t+=R(.10,.22)){const f=R(260,520),s=R(.10,.22);rush(o,t,s,u=>f*(1+.6*u/s),2.6,u=>R(.6,1)*.9*sin(PI*min(1,u/s)));}wet(o,.05,1.45,26,.4,260,820);},
    waits(o){rush(o,0,.4,t=>300+160*sin(t*9),2,t=>sin(PI*min(1,t/.4)));wet(o,.05,.35,7,.4,240,600);},
    // It creeps: a low rubbing that swells and sinks, small bubbles; without a seam.
    loop(o){const n=o.length,x=new Float32Array(n+4000);rush(x,0,x.length/RATE,t=>210+70*sin(TWO*t)+30*sin(TWO*2.5*t),1.3,t=>.55+.45*sin(TWO*1*t-.6));wet(x,0,1.95,30,.34,220,640);for(let i=0;i<n;i++){const k=i<4000?i/4000:1;o[i]=x[i]*k+(i<4000?x[n+i]*(1-k):0);}},
    slide(o){const n=o.length,x=new Float32Array(n+3000);rush(x,0,x.length/RATE,t=>620+190*sin(TWO*3*t)+120*sin(TWO*7*t),1.1,t=>.8+.2*sin(TWO*5*t));rush(x,0,x.length/RATE,()=>190,1.2,()=>.8);wet(x,0,.98,34,.5,350,1200);for(let i=0;i<n;i++){const k=i<3000?i/3000:1;o[i]=x[i]*k+(i<3000?x[n+i]*(1-k):0);}}};
  const ROUND=new Set(['loop','slide']);
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE)),r=ROUND.has(what);MAKE[what](o);
    // Little under 90 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*85/RATE);{let q=r?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}}
    const k=level/loud(o),n=o.length,top=level*3.2;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(r?1:min(1,(n-1-i)/(RATE*.01)));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1+(n>2?rnd()*(n-1)|0:0))%n;return l[i]||(l[i]=make(what));}
  // warm: one of those still to be made (true), so that none has to be made in the picture in which it is heard.
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,WHEN,FAR,next,loop:()=>next('loop'),slide:()=>next('slide'),warm,loud,make};
})();
if(typeof module!=='undefined')module.exports={snailSound};
