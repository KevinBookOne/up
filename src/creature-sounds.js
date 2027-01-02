'use strict';
// The two quiet sounds of a creature, chosen by the owner (docs/concepts/creature-sounds/quiet.html): skin(): dry skin brushed
// over rock (Q2), EACH steps of each of its three legs, SLOT s apart, one channel; hold(): grit that rubs on your clothes while it
// holds you (Q3), LOOP s without a seam, two channels. Plain arithmetic on samples, as loud as audio.js expects, a little at a
// time: they are generators, a yield between two pieces.
const creatureQuiet=(()=>{const all=()=>{/* JERKS: source: for a worker (sound-worker.js) */
  const {sin,cos,exp,tan,PI,pow,round,sqrt}=Math,RATE=48000,SLOT=.4,EACH=8,LOOP=12,TWO=2*PI;
  let seed=20261224;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();

  // Three bricks; each adds itself into o, a list of one or two channels, at t s, and wraps at the end. side: how much of it each ear gets.
  const side=(o,pan)=>o.length<2?[1]:[sqrt((1-pan)/2),sqrt((1+pan)/2)],put=(o,g,i,y)=>{const a=o[0],j=i<a.length?i:i%a.length;a[j]+=y*g[0];if(g.length>1)o[1][j]+=y*g[1];};
  // Skin: noise round f Hz gliding to `to`, dull above, swelling for a s and dying away for d s, both without a corner.
  // rough 0..1: how much it catches on the stone, grab times a second.
  function hush(o,t,{f,to=f,q=.8,v=1,a,d,rough=0,grab=250,pan=0}){
    const at=round(t*RATE),n=round((a+d)*RATE),up=a*RATE,ears=side(o,pan);let s1=0,s2=0,g=0,k=1/q,c1=0,c2=0,c3=0,cut=0,y=0,want=1,now=1;
    for(let i=0;i<n;i++){
      if(i%16===0){const h=f*pow(to/f,i/n);g=tan(PI*h/RATE);cut=1-exp(-TWO*2*h/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}
      if(rough&&rnd()<grab/RATE)want=1-rough+rough*2.4*pow(rnd(),2);
      now+=(want-now)*.012;
      const x=rnd()*2-1-s2,b=c1*s1+c2*x,l=s2+c2*s1+c3*x;s1=2*b-s1;s2=2*l-s2;y+=(b*k-y)*cut;
      put(o,ears,at+i,y*v*(i<up?pow(sin(PI/2*i/up),2):pow(cos(PI/2*(i-up)/(n-up)),3))*now);
    }
  }
  // A touch: a small hard thing at f Hz and a few uneven tones above it (each time others), up within a s, gone after d s.
  function touch(o,t,{f,v=1,a,d,pan=0}){
    const at=round(t*RATE),up=a*RATE,ears=side(o,pan);
    for(const [m,l] of [[1,1],[1.37,.6],[1.83,.5],[2.4,.25]]){
      const h=m>1?m*R(.92,1.08):1,w=TWO*f*h/RATE,n=round(up+d/h*RATE),from=R(0,TWO);
      for(let i=0;i<n;i++)put(o,ears,at+i,sin(from+w*i)*l*v*(i<up?pow(sin(PI/2*i/up),2):1)*(exp(-6*i/n)-exp(-6)));
    }
  }
  // Little stones: n of them within s seconds, most at the start; one in three hops on, each hop sooner and softer.
  function stones(o,t,n,s,v,p=1,pan=0){
    for(let i=0;i<n;i++){
      let u=t+s*pow(rnd(),1.5),l=v*R(.25,1),gap=R(.022,.05);const f=750*pow(2.6,rnd())*p;
      for(let k=rnd()<.33?3:1;k>0;k--){const h=f*R(.95,1.05);touch(o,u,{f:h,v:.3*l,a:R(.003,.005),d:R(.018,.035),pan});hush(o,u,{f:h,q:2.2,v:2*l,a:.004,d:R(.015,.03),pan});u+=gap;gap*=.68;l*=.5;}
    }
  }
  // Nothing under 110 Hz (small speakers cannot play it), and the level. Round twice: a loop has no seam.
  function finish(o,level){
    const w=TWO*110/RATE,al=sin(w)/(2*.707),c=cos(w),a0=1+al,b0=(1+c)/2/a0,a1=-2*c/a0,a2=(1-al)/a0;
    for(const a of o){let x1=0,x2=0,y1=0,y2=0;const from=a.slice();for(let i=0,n=a.length;i<2*n;i++){const x=from[i%n],y=b0*(x-2*x1+x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;if(i>=n)a[i-n]=y*level;}}
    return o;
  }
  const blank=(s,channels)=>Array.from({length:channels},()=>new Float32Array(round(s*RATE)));

  // p: pitch, v: how firmly; now and then a foot is hardly heard.
  function* skin(){
    const o=blank(3*EACH*SLOT,1);
    for(let i=0;i<3*EACH;i++){
      yield;const t=i*SLOT+.004+R(0,.03),p=[1,.9,1.09][i%3]*R(.93,1.07),v=rnd()<.17?R(.25,.4):R(.6,1),s=R(.85,1.2);
      hush(o,t,{f:900*p,to:1500*p,q:.9,v,a:.05*s,d:.11*s,rough:.85,grab:330});
      hush(o,t+.01,{f:480*p,to:600*p,v:.45*v,a:.04*s,d:.1*s,rough:.5});
      if(rnd()<.35)hush(o,t+R(.1,.14),{f:1300*p,to:1000*p,v:.35*v,a:.03,d:.05,rough:.9,grab:420});
    }
    yield;return finish(o,.43);
  }
  // Grit rubs between it and your clothes, then a few grains fall.
  function* hold(){
    const o=blank(LOOP,2);
    for(let t=.08;t<LOOP-1.2;){
      yield;const s=R(.3,.7),v=R(.6,1),pan=R(-.4,.4);
      hush(o,t,{f:560,to:680,v:.4*v,a:s*.5,d:s*.6,rough:.8,pan});
      for(let i=0,n=s*30|0;i<n;i++)stones(o,t+s*(rnd()+rnd())/2,1,.01,.7*v*R(.3,1),.82,pan);
      t+=s+R(.05,.2);stones(o,t,2+(rnd()*3|0),.35,.5*v,1,pan);t+=R(.25,.5);
    }
    yield;return finish(o,.856);
  }
  // JERKS: both, in this order, by a worker (sound-worker.js): then a promise of [skin, hold], or of null: no worker; else null: as before.
  const whole=g=>{for(;;){const r=g.next();if(r.done)return r.value;}};let asked=null;const apart=()=>typeof soundWorker==='undefined'?null:asked=asked||new Promise(r=>soundWorker(`const S=(${creatureQuiet.source})(),l=[S.whole(S.skin()),S.whole(S.hold())]`,r));
  return {skin,hold,whole,apart,RATE,SLOT,EACH,LOOP};
};return {...all(),source:all.toString()};})();
