'use strict';
// THE TURRET'S SHOT, "iron hammer", chosen by the owner (docs/concepts/turret-sounds/, D): a crack, the blast, the gas, a thump, the iron
// slamming back and forward, and the cave's answer. Plain arithmetic on samples, no files (Node-tested); audio.js plays it.
// KINDS that differ a little, never the same twice in a row; worked out one by one once the page has loaded, each LONG s.

// What a shot is made of, here and in gun-sound.js. seed: its own dice (recordings replay the game's).
const shotParts=seed=>{
  const {sin,exp,sqrt,PI,min,round}=Math,RATE=48000;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),N=()=>rnd()*2-1;
  const buf=s=>new Float32Array(round(s*RATE)),add=(o,s,t=0,v=1)=>{const j=round(t*RATE);for(let i=0;i<s.length&&i+j<o.length;i++)o[i+j]+=s[i]*v;return o;};
  // Two poles down whose corner f(t) moves (Hz); one pole up.
  function low(x,f){const o=new Float32Array(x.length);let a=0,b=0;for(let i=0;i<x.length;i++){const w=1-exp(-2*PI*f(i/RATE)/RATE);a+=w*(x[i]-a);b+=w*(a-b);o[i]=b;}return o;}
  function high(x,f){const k=exp(-2*PI*f/RATE),o=new Float32Array(x.length);let p=0,y=0;for(let i=0;i<x.length;i++){y=k*(y+x[i]-p);p=x[i];o[i]=y;}return o;}
  // The blast: up at once, down through nothing into a pull, over after a few times T (s).
  const blast=(T,v=1)=>{const o=buf(T*9);for(let i=0;i<o.length;i++){const t=i/RATE;o[i]=v*(1-t/T)*exp(-t/T)*min(1,i/3);}return o;};
  // The gas behind it: a roar that turns dull, its corner from top to floor (Hz) in about `fall` s; it dies away in d (s).
  const roar=(s,top,floor,fall,d)=>{const o=buf(s);for(let i=0;i<o.length;i++)o[i]=N()*min(1,i/40)*exp(-i/RATE/d);return low(o,t=>floor+(top-floor)*exp(-t/fall));};
  // The snap in front: bright, gone at once.
  const snap=(v,d=.009)=>{const o=buf(d*8);for(let i=0;i<o.length;i++)o[i]=v*N()*min(1,i/6)*exp(-i/RATE/d);return add(high(o,1500),blast(.00022,v*.8));};
  const thump=(s,from,to,fall,d)=>{const o=buf(s);let a=0;for(let i=0;i<o.length;i++){const t=i/RATE;a+=2*PI*(to+(from-to)*exp(-t/fall))/RATE;o[i]=sin(a)*min(1,t/.002)*exp(-t/d);}return o;};
  // Iron on iron, s long: a few tones that do not fit together, and a tick.
  function iron(k,d,s=.16){
    const o=buf(s);
    for(const [f,l] of [[1130,1],[1710,.8],[2590,.7],[3470,.5],[5230,.35]]){const g=f*k*R(.98,1.02),p=R(0,6);for(let i=0;i<o.length;i++){const t=i/RATE;o[i]+=.3*l*sin(2*PI*g*t+p)*min(1,t/.0006)*exp(-t/(d*l));}}
    for(let i=0;i<240;i++)o[i]+=.5*N()*exp(-i/60);return o;
  }
  // The cave: the walls near by one by one, then all of it, duller and duller. wet: how much; long: how slowly it dies (s).
  function cave(x,s,wet,long){
    const o=add(buf(s),x),d=low(x,()=>3400),n=o.length;
    for(const [t,v] of [[.011,.5],[.019,-.42],[.031,.36],[.047,-.3],[.071,.24],[.098,.26]])add(o,d,t*R(.96,1.04),v*wet);
    for(const T of [.0297,.0371,.0411,.0437,.0533]){const L=round(T*RATE),g=exp(-T*3/long)*.98,q=new Float32Array(n);let c=0;for(let i=0;i<n;i++){c+=.22*((i>=L?q[i-L]:0)-c);q[i]=(i<d.length?d[i]:0)*.4+g*c;}for(let i=960;i<n;i++)o[i]+=wet*.5*q[i-960];}
    return o;
  }
  // How loud it is to an ear: without the lowest, the first quarter second.
  const loud=x=>{const h=high(high(x,140),140),n=min(h.length,12000);let s=0;for(let i=0;i<n;i++)s+=h[i]*h[i];return sqrt(s/12000);};
  // The end of it all: the last .05 s fade out, and it is as loud as `level`.
  function finish(o,level){const n=round(.05*RATE);for(let i=0;i<n;i++)o[o.length-1-i]*=i/n;const k=level/loud(o);return o.map(v=>v*k);}
  // n kinds of a shot: shot(i): kind i, worked out now if it is not yet; next(dice 0..1): which one to play. All are worked out one by
  // one from `after` ms on, once the page has loaded.
  // JERKS: apart(then): a worker makes them all, in the same order, so they are the same (then(list), or then(null)); what is asked for before is made here at once.
  function kinds(n,make,after,apart=null){
    const shots=[];let last=-1,own=0;
    const next=dice=>last=last<0?dice*n|0:(last+1+(dice*(n-1)|0))%n,shot=i=>{while(!shots[i]){const x=make();shots[own]=shots[own]||x;own++;}return shots[i];};
    if(typeof addEventListener==='function')addEventListener('load',()=>{const here=()=>{let i=0;const go=()=>{shot(i++);if(i<n)setTimeout(go,120);};setTimeout(go,after);};if(apart&&typeof soundWorker!=='undefined')apart(l=>{if(l)l.forEach((x,i)=>{shots[i]=shots[i]||x;});else here();});else here();});
    return {next,shot};
  }
  return {RATE,R,buf,add,high,blast,roar,snap,thump,iron,cave,loud,finish,kinds};
};
const turretSound=(()=>{const all=()=>{/* JERKS: source: for a worker (sound-worker.js) */
  const {tanh}=Math,KINDS=6,LONG=.8,{RATE,R,buf,add,high,blast,roar,snap,thump,iron,cave,loud,finish,kinds}=shotParts(20261224);
  // All as loud as each other to an ear: loud() of each comes to LEVEL.
  const LEVEL=.15813;
  function make(){
    const x=buf(.34);
    add(x,blast(.0012*R(.92,1.08)));add(x,blast(.0036*R(.92,1.08)),.0004,.9);
    add(x,roar(.34,9000,420,.02,.05),0,2.2);add(x,roar(.34,260,120,.05,.1),0,5);add(x,thump(.34,165*R(.95,1.05),50,.028,.085),0,.8);
    add(x,high(roar(.34,9000,2600,.05,.035),900),0,1.6);add(x,snap(1.2));
    for(let i=0;i<x.length;i++)x[i]=tanh(2*x[i])/tanh(2);
    add(x,iron(R(.95,1.05),.03),.052*R(.95,1.05),.16);add(x,iron(R(.8,.88),.035),.112*R(.95,1.05),.13);
    return finish(cave(x,LONG,.27,.42),LEVEL);
  }
  return {RATE,KINDS,LONG,LEVEL,loud,...kinds(KINDS,make,900,then=>soundWorker(`const shotParts=${shotParts},S=(${turretSound.source})(),l=Array.from({length:S.KINDS},(_,i)=>S.shot(i))`,then))};
};return {...all(),source:all.toString()};})();
