'use strict';
// THE CAMP FIRE (camp-fire.js), heard: strike: the pick on a stone of the ring, short and dry; kindle: grass and twigs catch; whoof: the logs do, soft and deep; fizz: broken off before that; burn: it burns, a loop: a low breath, small snaps, now and then a loud one.
// Plain arithmetic on samples, no files (Node-tested); audio.js plays them. ready(): has them all worked out, as a level with fires is made.
const fireSound=(()=>{const all=()=>{/* JERKS: source: for a worker (sound-worker.js) */
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tan}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms (the loop: of all of it).
  const KINDS={strike:[.34,3,.130],kindle:[.8,2,.058],whoof:[1.6,1,.190],fizz:[.7,1,.060],burn:[11,1,.044]},LOOPS=['burn'];
  let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=s=>new Float32Array(round(s*RATE));
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; added into o.
  function rush(o,f,q,v){
    const n=o.length,k=1/q;let a=0,b=0,c1=0,c2=0,c3=0,g1=0,g0=v(0);
    for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;g1=(v(t+16/RATE)-g0)/16;}g0+=g1;const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[i]+=y*k*g0;}
  }
  // One snap of wood at t: a crack of a millisecond, and the piece it sits in answers, dull (f Hz).
  function snap(o,t,v,f){
    const j=round(t*RATE),n=round(.030*RATE),a=2*cos(2*PI*f/RATE)*.965,b=-.965*.965;let y1=0,y2=0,h=0;for(let i=0;i<n&&j+i<o.length;i++){const s=i/RATE,x=(rnd()*2-1)*exp(-s/.0011);h+=(x-h)*.75;const y=h+a*y1+b*y2;y2=y1;y1=y;o[j+i]+=v*(h*.9+y*.10*exp(-s/.006))*min(1,i/3);}
  }
  function loop(o,s,fill){const x=buf(s+1);fill(x,k=>2*PI*k/s);const n=o.length,m=x.length-n;for(let i=0;i<n;i++)o[i]=x[i];for(let i=0;i<m;i++){const k=i/m*PI/2;o[i]=x[i]*sin(k)+x[n+i]*cos(k);}}
  const hump=(t,a,b)=>exp(-(((t-a)/b)**2));
  const MAKE={
    // Steel on stone: the blow, a scrape after it, a little of the stone; hardly any ring.
    strike(o){const p=R(.9,1.12);rush(o,()=>2700*p,1.1,t=>1.5*exp(-t/.007)*min(1,t/.0006));rush(o,()=>5600*p,1.4,t=>.8*exp(-t/.012)*min(1,t/.0006)+.22*max(0,sin(PI*min(1,max(0,(t-.018)/.085))))*(.6+.4*sin(t*900)));rush(o,()=>420*p,1.6,t=>1.1*exp(-t/.016)*min(1,t/.001));
      for(const [f,v,d] of [[2310,.10,.030],[3870,.07,.022]])for(let i=0;i<o.length;i++){const t=i/RATE;o[i]+=v*sin(2*PI*f*p*t)*exp(-t/d)*min(1,t/.001);}},
    kindle(o){rush(o,t=>1500+900*t,.8,t=>.20*min(1,t*4)*max(0,1-t/.8));rush(o,()=>5200,1,t=>.10*min(1,t*5)*max(0,1-t/.8)*(.5+.5*sin(t*61)));for(let t=.02;t<.7;t+=R(.012,.055))snap(o,t,R(.15,.8)*min(1,.4+t),R(1200,3400));},
    // Air drawn in, then the flame opens: low, round, no blow to it.
    whoof(o){rush(o,t=>240+420*hump(t,.20,.16),.75,t=>1.5*(t<.17?sin(PI/2*t/.17)**2:exp(-(t-.17)/.26)));rush(o,t=>95+60*exp(-t*3),1.0,t=>2.2*(t<.20?sin(PI/2*t/.20)**2:exp(-(t-.20)/.34)));rush(o,t=>1100+1500*hump(t,.18,.14),.8,t=>.26*(t<.15?(t/.15)**2:exp(-(t-.15)/.20)));for(let t=.24;t<1.4;t+=R(.03,.11))snap(o,t,R(.10,.55),R(900,2600));},
    fizz(o){rush(o,t=>3400-2200*t,.8,t=>.5*exp(-t/.16)*min(1,t/.02));rush(o,t=>700,.9,t=>.35*exp(-t/.12)*min(1,t/.02));},
    burn(o){loop(o,11,(x,w)=>{
      // Its breath: low, uneven, never a hiss.
      const puff=t=>.62+.20*sin(w(3)*t+1)+.14*sin(w(8)*t)+.12*sin(w(17)*t+2)+.10*sin(w(31)*t);rush(x,t=>170+50*sin(w(4)*t)+30*sin(w(13)*t+1),.8,t=>.60*puff(t));rush(x,t=>430+130*sin(w(6)*t+2),.8,t=>.26*puff(t+.2));rush(x,()=>2300,.7,t=>.035*puff(t+.5));
      // Snaps come in flurries, few of them loud.
      let s=0;while(s<11.9){const busy=.5+.5*sin(w(2)*s+.7)*sin(w(5)*s);s+=-Math.log(1-rnd()*.999)*(.035+.16*(1-busy));const v=pow(rnd(),5);snap(x,s,.10+1.15*v,R(700,1500)+1900*rnd()*(1-v));}
      for(let t=1.2;t<11.5;t+=R(1.6,3.4)){snap(x,t,R(1.5,2.4),R(520,900));for(let i=1;i<5;i++)if(rnd()<.7)snap(x,t+i*R(.018,.05),R(.3,.9),R(900,2400));}});}};
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=buf(s),round_=LOOPS.includes(what),low=what==='whoof'?45:90;MAKE[what](o);
    const c=exp(-2*PI*low/RATE);let p=round_?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}
    const k=level/loud(o,round_?s:.05),n=o.length;for(let i=0;i<n;i++){const v=o[i]*k*(round_?1:min(1,(n-1-i)/(RATE*.03)));o[i]=Math.abs(v)>.45?Math.sign(v)*(.45+.15*(1-exp(-(Math.abs(v)-.45)/.15))):v;}// (a snap is short: it may stand out, not hurt)
    return o;
  }
  const made={},last={};
  function next(what){if(asked&&!full)now();const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  // (JERKS: .1 s: a worker does it (sound-worker.js); now: here, all at once: what is asked for before they are there, or if there is no worker. Always in the same order: so they are always the same.)
  let asked=false,full=false;const names=Object.keys(KINDS).flatMap(k=>Array.from({length:KINDS[k][1]},(_,i)=>[k,i])),now=()=>{full=true;for(const [k,i] of names)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  const ready=()=>{if(asked||full)return;if(typeof soundWorker==='undefined')return now();asked=true;soundWorker(`const S=(${fireSound.source})(),l=S.all()`,l=>{if(full)return;if(!l)return now();full=true;names.forEach(([k,i],n)=>{const o=made[k]||(made[k]=[]);o[i]=o[i]||l[n];});});},all=()=>{now();return names.map(([k,i])=>made[k][i]);};
  // How loud it burns for one d metres away: beside it as it is, at 14 m nothing.
  const heard=d=>max(0,1-d/14)**1.7;
  return {RATE,KINDS,LOOPS,next,ready,all,loud,heard};
};return {...all(),source:all.toString()};})();
if(typeof module!=='undefined')module.exports=fireSound;
