'use strict';
// THE STORM AT A CLIMB'S BORDERS (edge.js), heard: air: wind that goes over bare rock, a loop, soft, with grit in it; howl: the same grown strong, it whistles over the edges of the stone; throw: the gust that takes you;
// drop: it lets go of you; fall: into the clouds. Plain arithmetic on samples, no files (Node-tested); audio.js plays them. ready(): works them all out (about .2 s), as a room with borders is made.
const edgeSound=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,tan}=Math,RATE=24000;
  // What: seconds, how many different ones, how loud: the rms of its loudest 50 ms (loops: of all of it).
  const KINDS={air:[8,1,.055],howl:[7,1,.062],throw:[1.7,2,.078],drop:[.8,2,.045],fall:[1.3,1,.05]},LOOPS=['air','howl'];
  // (Dice of its own: recordings replay the game's.)
  let seed=20261227;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=s=>new Float32Array(round(s*RATE));
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; added into o.
  function rush(o,f,q,v){
    const n=o.length,k=1/q;let a=0,b=0,c1=0,c2=0,c3=0,g1=0,g0=v(0);
    for(let i=0;i<n;i++){const t=i/RATE;if(i%16===0){const g=tan(PI*min(.45*RATE,f(t))/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;g1=(v(t+16/RATE)-g0)/16;}g0+=g1;const x=rnd()*2-1-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[i]+=y*k*g0;}
  }
  const bell=(t,a,b)=>t<a?sin(PI/2*max(0,t)/a)**2:max(0,cos(PI/2*min(1,(t-a)/(b-a))))**1.6;
  // A loop: its last second runs over into its first: no seam. fill(x, w): w(k): k times round in the loop.
  function loop(o,s,fill){
    const x=buf(s+1);fill(x,k=>2*PI*k/s);const n=o.length,m=x.length-n;for(let i=0;i<n;i++)o[i]=x[i];for(let i=0;i<m;i++){const k=i/m*PI/2;o[i]=x[i]*sin(k)+x[n+i]*cos(k);}
  }
  const MAKE={
    air(o){loop(o,8,(x,w)=>{
      const swell=t=>.72+.22*sin(w(1)*t+.6)+.16*sin(w(3)*t+2)+.10*sin(w(7)*t);
      rush(x,t=>430+130*sin(w(2)*t)+60*sin(w(5)*t+1),.75,t=>.9*swell(t));rush(x,t=>980+260*sin(w(1)*t+1),.9,t=>.34*swell(t+.4));
      // Fine sand over stone.
      rush(x,t=>4200+800*sin(w(3)*t),1,t=>.10*max(0,.5+.5*sin(w(2)*t+1)+.25*sin(w(11)*t))**1.5);});},
    howl(o){loop(o,7,(x,w)=>{
      const swell=t=>.80+.16*sin(w(2)*t+.3)+.12*sin(w(5)*t+2)+.07*sin(w(11)*t);
      rush(x,t=>360+90*sin(w(2)*t),.8,t=>.8*swell(t));rush(x,t=>820+230*sin(w(1)*t+1)+90*sin(w(4)*t),1,t=>.75*swell(t));rush(x,t=>1900+420*sin(w(3)*t+2),1.1,t=>.30*swell(t));
      // It whistles, where it is torn at an edge: two narrow voices that slide.
      rush(x,t=>640*pow(2,.30*sin(w(1)*t+2.4)+.16*sin(w(3)*t)),13,t=>.10*(.45+.55*sin(w(2)*t+1))**2);rush(x,t=>1130*pow(2,.24*sin(w(2)*t)+.08*sin(w(5)*t+1)),17,t=>.055*(.5+.5*sin(w(3)*t+3))**2);
      // Grit in gusts.
      rush(x,t=>3600+900*sin(w(3)*t+1),.9,t=>.24*swell(t)*(.65+.35*sin(w(9)*t))**2);});},
    throw(o){
      const p=R(.92,1.08),T=1.7;rush(o,t=>(340+900*bell(t,.42,T))*p,.8,t=>1.2*bell(t,.36,T));rush(o,t=>(900+1900*bell(t,.38,T))*p,1.1,t=>.55*bell(t,.34,1.4));rush(o,()=>4000,.8,t=>.24*bell(t,.3,1.2)*(.7+.3*sin(t*41)));
      // Cloth and straps beat in it.
      for(let t=.22;t<1.15;t+=R(.05,.085)){const j=round(t*RATE),v=.42*bell(t,.4,1.3)*R(.5,1),f=R(520,900);let a=0,b=0;for(let i=0;i<.05*RATE&&j+i<o.length;i++){const w=2*sin(PI*f/RATE),x=rnd()*2-1;b+=w*a;a+=w*(x-b-a*.9);o[j+i]+=a*v*exp(-i/RATE/.011)*1.6;}}
    },
    drop(o){const p=R(.9,1.1);rush(o,t=>(1300*exp(-t*3)+320)*p,.8,t=>bell(t,.07,.75));rush(o,()=>2800*p,.9,t=>.18*bell(t,.05,.4));},
    fall(o){rush(o,t=>1500*exp(-t*2.2)+260,.7,t=>.9*bell(t,.25,1.3));rush(o,t=>3200*exp(-t*3)+500,.8,t=>.25*bell(t,.12,.8));}};
  // The loudest `win` s of x (rms).
  function loud(x,win=.05){const m=min(x.length,round(win*RATE));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  function make(what){
    const [s,,level]=KINDS[what],o=buf(s),round_=LOOPS.includes(what);MAKE[what](o);
    // Nothing deep that booms (under 150 Hz); its level; the last 20 ms fade out.
    const c=exp(-2*PI*150/RATE);for(let r=0;r<2;r++){let p=round_?o[o.length-1]:0,y=0;for(let i=0;i<o.length;i++){y=c*(y+o[i]-p);p=o[i];o[i]=y;}}
    const k=level/loud(o,round_?s:.05),n=o.length;for(let i=0;i<n;i++)o[i]*=k*(round_?1:min(1,(n-1-i)/(RATE*.02)));
    return o;
  }
  const made={},last={};
  // One of them, never the same twice in a row; its samples stay the same array.
  function next(what){const l=made[what]||(made[what]=[]),n=KINDS[what][1],i=last[what]=((last[what]??-1)+1)%n;return l[i]||(l[i]=make(what));}
  const ready=()=>{for(const k in KINDS)for(let i=0;i<KINDS[k][1];i++)(made[k]||(made[k]=[]))[i]||(made[k][i]=make(k));};
  // How it is heard: near: 0..1 (edgeRules: body.near), k: how strong it blows on you (0..1), side: -1 left .. 1 right, front: 1 before you .. -1 behind: {air, howl: how loud each, pace: how high the howl, pan, tone: nothing much over so many Hz}.
  const heard=(near,k,side,front)=>({air:.9*near**1.2*(1-.45*k),howl:min(1,1.05*k**.9),pace:.86+.34*k,pan:.75*max(-1,min(1,side))*(1-.4*k),tone:(900+5200*near)*(front<0?1+.4*front:1)});
  return {RATE,KINDS,LOOPS,next,ready,loud,heard};
})();
