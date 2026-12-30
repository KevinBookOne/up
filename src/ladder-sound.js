'use strict';
// THE SOUNDS OF THE SIEGE LADDERS (siege-ladders.js), after the old handgun's way: dense, dry, short. creak: a cracked step takes a load: dry wood that gives, faster and faster for .8 s; snap: it breaks. Plain arithmetic on samples, no files (Node-tested: ladders-tests.js); audio.js plays them (part). Nobody has listened to them yet.
// voice(p): {say(name, loud, [x, y, z] or null, {pitch, wait}), step(), halt()}: farther off softer, from its side.
const ladderSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,tanh,tan,hypot}=Math,RATE=24000,KINDS={creak:[.86,3,.120],snap:[.46,4,.200]};
  let seed=20261242;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  function rush(o,t0,s,f,q,v){const at=round(t0*RATE),n=min(o.length-at,round(s*RATE)),k=1/q;let a=0,b=0,c1=0,c2=0,c3=0;for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,max(20,f(t)))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[at+i]+=y*k*v(t);}}
  function struck(o,t0,l,v=1,glide=0){const j=round(t0*RATE);for(const [f,a,d] of l){let p=0;for(let i=0;j+i<o.length&&i<d*6*RATE;i++){const t=i/RATE;p+=2*PI*f*(1+glide*exp(-t*30))/RATE;o[j+i]+=v*a*sin(p)*exp(-t/d)*min(1,i/20);}}}
  const DRY=(f,k=1)=>[[f,1,.016*k],[f*1.62,.75,.011*k],[f*2.44,.55,.008*k],[f*3.9,.35,.005*k]],crack=(o,t,v,lo=900,hi=4200)=>rush(o,t,.05,()=>A(lo,hi),1.3,q=>v*min(1,q/.0006)*exp(-q/A(.0015,.006)));
  const MAKE={
    // (Fibres let go one after the other: few, then many.)
    creak(o){const p=A(.9,1.12);let t=.005;while(t<.80){const k=t/.8,v=.30+.60*k*k;struck(o,t,DRY(A(205,250)*p*(1+.25*k),1.1),v);if(rnd()<.35+.4*k)crack(o,t,v*A(.3,.9));t+=A(.7,1.3)/(20+46*k*k+10*sin(t*19)**2);}rush(o,0,.84,t=>(420+260*t)*p,3.4,t=>.22*(t/.8)**1.3*min(1,(.84-t)/.04));struck(o,0,[[118*p,.7,.05],[176*p,.5,.035]],.8);},
    snap(o){const p=A(.92,1.1);rush(o,0,.03,()=>3600,.6,t=>1.9*exp(-t/.0028));struck(o,.001,DRY(310*p,1.6),1.1,.4);struck(o,.0,[[96*p,1.3,.050],[143*p,1,.036],[62,.7,.06]],1,.8);rush(o,.002,.18,t=>1700*exp(-t*16)+420,.8,t=>1.0*exp(-t/.024));for(let i=0;i<16;i++)crack(o,.008+.26*rnd()**1.6,A(.25,1)*(1-i*.03));struck(o,A(.055,.08),DRY(240*p,1.3),.5);struck(o,A(.12,.17),DRY(410*p),.3);}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){const [s,,level]=KINDS[what],o=new Float32Array(round(s*RATE));MAKE[what](o);const c=exp(-2*PI*50/RATE);let p=0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}const k=level/loud(o),n=o.length,top=level*3.1,end=RATE*.02;for(let i=0;i<n;i++)o[i]=top*tanh(o[i]*k*1.25/top)*min(1,(n-1-i)/end);return o;}
  const made={},last={};
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));},FAR={creak:14,snap:24};
  function voice(p){
    ready();const au=()=>typeof audio!=='undefined'?audio:{};
    return {say(name,v=1,at=null,{pitch=1,wait=0}={}){if(!(v>0)||!au().part)return;let k=1,pan=0;if(at){const x=at[0]-p.x,y=at[1]-p.y-1.6,z=at[2]-p.z,l=hypot(x,z)||1;k=.08+.92/(1+(hypot(x,y,z)/FAR[name])**2);pan=(x*cos(p.yaw)-z*sin(p.yaw))/l*min(1,l/2)*.8;}au().part(next(name),{v:min(1,v)*k,pan,pitch,wait,rate:RATE});},step(){},halt(){}};
  }
  return {RATE,KINDS,next,ready,loud,voice};
})();
if(typeof module!=='undefined')module.exports={ladderSound};
