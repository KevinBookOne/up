'use strict';
// HIS WATERFALL'S SOUNDS (waterfall.js): heavy water on stone: masses that strike one after the other, not an even hiss; in it, close and dull on your head and shoulders; it stops: the last of it patters down; it comes again: a rush from above, and it strikes. Plain arithmetic on samples, no files (Node-tested); audio.js plays them (part, partLoop).
const fallSound=(()=>{
  const {exp,sqrt,PI,max,min,round,pow,tanh,tan,sin}=Math,RATE=24000,TWO=2*PI;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms.
  const KINDS={roar:[3.2,1,.13],spray:[2.6,1,.06],inside:[2.2,1,.17],drip:[2.8,1,.035],stops:[1.7,1,.13],comes:[1.5,2,.20],slip:[.24,3,.11]},ROUND=new Set(['roar','spray','inside','drip']);
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; from t0 on, for s seconds.
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  // A mass of water strikes: a dull soft blow, and behind it its spray.
  const mass=(o,t,v,k=1)=>{const d=R(.030,.075)/k,f=R(130,300)*k;rush(o,t,d*5,u=>f*(1+1.2*exp(-u/.012)),.75,u=>v*min(1,u/.006)*exp(-u/d));if(rnd()<.5)rush(o,t+.008,d*4,()=>R(900,1900)*k,.8,u=>v*.22*min(1,u/.01)*exp(-u/d*1.1));};
  const drop=(o,t,v)=>{const f=R(700,2100),d=R(.004,.012);let a=0;for(let i=0,j=round(t*RATE);j+i<o.length;i++){const u=i/RATE,e=exp(-u/d);if(e<.01)break;a+=TWO*f*(1+.5*u/d)/RATE;o[j+i]+=v*sin(a)*e*min(1,u/.001);}};
  const slow=(a,b,p)=>t=>a+b*sin(TWO*t*p[0]+p[1])*sin(TWO*t*p[2]+1);
  const MAKE={
    // A pick slides a hand's breadth down wet rock: a short scrape, in jerks.
    slip(o,L){rush(o,0,L,t=>2100-2600*t,1.3,t=>min(1,t/.012)*exp(-t/.085)*(.55+.45*sin(TWO*t*58)));rush(o,0,.12,()=>420,.9,t=>.8*min(1,t/.004)*exp(-t/.03));for(let t=.01;t<.15;t+=R(.008,.026))rush(o,t,.014,()=>R(1500,3600),1.8,u=>R(.4,1)*exp(-u/.003));},
    roar(o,L){rush(o,0,L,slow(230,50,[.7,0,1.3]),.55,slow(.52,.16,[1.1,.4,1.9]));rush(o,0,L,()=>560,.5,slow(.24,.08,[1.7,2,2.3]));rush(o,0,L,()=>95,.8,()=>.42);for(let t=0;t<L-.3;t+=R(.018,.075))mass(o,t,R(.25,1)**2*1.5);},
    spray(o,L){rush(o,0,L,slow(2600,500,[.9,0,1.7]),.45,slow(.7,.16,[1.3,1,2.1]));rush(o,0,L,()=>1300,.6,()=>.35);for(let t=0;t<L-.1;t+=R(.004,.02))rush(o,t,.02,()=>R(1700,4200),1.6,u=>R(.2,.8)*exp(-u/.004));},
    inside(o,L){rush(o,0,L,slow(170,40,[1.3,0,2.1]),.6,slow(.8,.2,[1.9,1,2.7]));rush(o,0,L,()=>420,.55,()=>.42);for(let t=0;t<L-.3;t+=R(.012,.05))mass(o,t,R(.3,1)**2*1.9,1.15);},
    drip(o,L){for(let t=0;t<L-.05;t+=R(.015,.09))drop(o,t,R(.2,1)**2);rush(o,0,L,()=>1500,.7,()=>.05);},
    // It tears off: the roar falls away in a third of a second, what hung in the air comes down as rain.
    stops(o,L){rush(o,0,.9,t=>520*exp(-t/.35)+130,.6,t=>1.1*min(1,t/.02)*exp(-t/.20));for(let t=.25;t<1.35;t+=R(.004,.02)*(1+3*t))rush(o,t,.03,()=>R(900,2900),1.4,u=>R(.2,.9)*(1.25-t*.8)*exp(-u/.006));for(let t=.3;t<1.6;t+=R(.02,.07))drop(o,t,R(.1,.5));},
    // It comes: a rush that grows, and the first mass strikes.
    comes(o,L){rush(o,0,.62,t=>300+900*pow(t/.62,2),.7,t=>.75*pow(t/.62,2.2));for(let i=0;i<9;i++)mass(o,.55+i*R(.012,.05),R(.7,1.4)*exp(-i*.14)*1.6,.8);rush(o,.56,.9,t=>1500*exp(-t/.2)+420,.5,t=>1.0*min(1,t/.008)*exp(-t/.26));}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],r=ROUND.has(what),n=round(s*RATE),B=round(.25*RATE),x=new Float32Array(n+(r?B:0));MAKE[what](x,x.length/RATE);let o=x;
    if(r){o=new Float32Array(n);for(let i=0;i<n;i++){const k=i<B?i/B:1;o[i]=i<B?x[i]*sqrt(k)+x[n+i]*sqrt(1-k):x[i];}}
    // Little under 60 Hz (small speakers cannot play it); its level; no peak that would clip; the last 10 ms fade out.
    const c=exp(-TWO*60/RATE);{let q=r?o[n-1]:0,y=0;for(let i=0;i<n;i++){y=c*(y+o[i]-q);q=o[i];o[i]=y;}}
    const k=level/loud(o),top=level*3.4;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k/top)*(r?1:min(1,(n-1-i)/(RATE*.01)));return o;
  }
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  // warm: one of those still to be made (true), so that none has to be made in the picture in which it is heard.
  const warm=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++){const l=made[k]||(made[k]=[]);if(!l[i]){l[i]=make(k);return true;}}return false;};
  return {RATE,KINDS,ROUND,next,warm,loud,make};
})();
// p: the body, say(what, ..): audio.js. hum(falls, api): once a picture.
function fallSounds(p,say){
  const N=fallSound,{hypot,cos,sin,min,max}=Math;let done=false,wait=0;const was=new Map();
  // Heard from where it is nearest to you, and where it strikes.
  const at=(f,y)=>{const C=f.C,r=max(C.back,min(C.rows-1,C.back+((C.top-y)/fallRules.ROW|0))),m=(r*C.N+(C.N>>1));return {q:frameAt(f.H.fro,[C.P[m*3],C.P[m*3+1],C.P[m*3+2]]),age:C.A[m*4+1]};},ear=q=>{const x=q[0]-p.x,y=q[1]-p.y-1.5,z=q[2]-p.z,d=hypot(x,y,z);return {d,pan:(x*cos(p.yaw)-z*sin(p.yaw))/max(1.5,d)*min(1,d/2.5)};};
  return {warm(){if(!done&&(wait-=1)<0){wait=4;done=!N.warm();}},
    hum(falls,api){falls.forEach((f,i)=>{const on=f.C.ready&&f.H.on(),key='fall'+i;if(!on){for(const k of ['roar','spray','drip'])say('partLoop',key+k,null,0);return;}
        const y=frameAt(f.H.to,[p.x,p.y+1.5,p.z])[1],a=at(f,y),e=ear(a.q),g=f.t.gives(f.t.tau-a.age),k=1/(1+(e.d/8)**2),own=1-.45*api.k;
        // (Heard all along it at once: so where it stands with you counts, and a little of the whole.)
        const w=(.72*g+.28*f.t.gives(f.t.tau-.5))*max(.15,min(1.25,.4+.6*f.t.r))*f.own.strong;
        say('partLoop',key+'roar',N.next('roar'),k*w*own,e.pan,.94+.06*min(1.5,f.t.r),N.RATE);say('partLoop',key+'spray',N.next('spray'),1/(1+(e.d/4)**2)*w*own,e.pan,1,N.RATE);say('partLoop',key+'drip',N.next('drip'),(1-g)/(1+(e.d/3.5)**2)*.8,e.pan,1,N.RATE);
        const q=was.get(f)||{since:9,g:1};if(f.t.since<q.since-.5)say('part',N.next('stops'),{v:min(1,k*1.2),pan:e.pan,rate:N.RATE});if(g>.5&&q.g<=.5&&f.t.since>.5)say('part',N.next('comes'),{v:min(1,k*1.3),pan:e.pan,rate:N.RATE});was.set(f,{since:f.t.since,g:g>.5?1:g<.3?0:q.g});});
      say('partLoop','fallInside',N.next('inside'),api.k>.02?min(1,api.k)*.95:0,0,1,N.RATE);},
    halt(){for(let i=0;i<8;i++)for(const k of ['roar','spray','drip'])say('partLoop','fall'+i+k,null,0);say('partLoop','fallInside',null,0);}};
}
if(typeof module!=='undefined')module.exports={fallSound};
