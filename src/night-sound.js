'use strict';
// THE NIGHT ON THE PLAIN, to be heard (the ride to the giant, start.js): crickets near and far, each with its own pitch, pace and rests; wind that breathes in long grass; seldom an owl, far off; two frogs in a hollow;
// from very far his steps. Towards morning the crickets stop one by one, the owl is gone, the first bird sings alone, then a few. By day: wind and birds.
// nightTones: the samples, plain arithmetic, no files (pure); nightRules: who sings at which k, how long they rest (pure; both Node-tested); nightSound(): plays them: set(k, ride), step(dt, {x,y,z, yaw}), foot(v, pan), stop().
// k: 1 deep night, 0 day. All of it stays well under the game's other sounds.
const nightTones=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,pow,abs}=Math;
  // What: samples a second, how many different ones, how loud: the rms of its loudest 50 ms (loops: of all of it). (The dull ones need few: quickly made. High ones: 48000: with fewer the browser's own stretching adds a whistle above them.)
  const KINDS={wind:[8000,1,.0125],grass:[12000,1,.0040],owlA:[12000,2,.015],owlB:[12000,3,.015],frog:[12000,4,.0085],step:[8000,3,.040],fluty:[48000,9,.0105],twitter:[48000,5,.0032],tit:[48000,2,.0056],lark:[48000,12,.0036]};
  // The crickets (nightRules.VOICES): three takes each, at its own pitch.
  const TAKES=3,NEAR=.042,FAR=.0050;
  // (Dice of its own: recordings replay the game's.)
  let seed=20261227;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=(s,r)=>new Float32Array(round(s*r));
  const bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // (The same dice inside the loops, as whole numbers: five times as fast.)
  const ROLL=1/2147483648;
  // Noise in a band round f(t) Hz, q: how narrow, v(t): how loud; added into o.
  function rush(o,r,f,q,v){
    const n=o.length,k=1/q;let a=0,b=0,c1=0,c2=0,c3=0,g=0,z=seed|0;
    for(let i=0;i<n;i++){const t=i/r;if(i%32===0){const w=Math.tan(PI*min(.45*r,f(t))/r);c1=1/(1+w*(w+k));c2=w*c1;c3=w*c2;g=k*v(t);}z=Math.imul(1664525,z)+1013904223|0;const x=z*ROLL-b,y=c1*a+c2*x,l=b+c2*a+c3*x;a=2*y-a;b=2*l-b;o[i]+=y*g;}
    seed=z>>>0;
  }
  // A living voice from t0 on, s seconds: f(u), v(u): its pitch (Hz) and strength on its way u 0..1. Never quite steady (shake), a little breath in it, faint overtones (two, three): else it is a beep.
  function voice(o,r,t0,s,f,v,{two=.03,three=.01,shake=.004,breath=0,flutter=.12}={}){
    const j=round(t0*r),n=round(s*r),soft=exp(-2*PI*90/r),slow=exp(-2*PI*260/r),up=1/sqrt((1-soft)/(1+soft))*1.7,ups=1/sqrt((1-slow)/(1+slow))*1.7;let a=R(0,6),d=0,e=0,h=0,z=seed|0;
    for(let i=0;i<n&&j+i<o.length;i++){
      const u=i/n;z=Math.imul(1664525,z)+1013904223|0;d=d*soft+z*ROLL*(1-soft);z=Math.imul(1664525,z)+1013904223|0;e=e*slow+z*ROLL*(1-slow);z=Math.imul(1664525,z)+1013904223|0;h=h*soft+z*ROLL*(1-soft);a+=2*PI*f(u)*(1+shake*d*up)/r;
      const w=v(u)*max(0,1+flutter*e*ups);o[j+i]+=w*(sin(a)*(1+breath*h*up)+two*sin(2*a+.7)+three*sin(3*a+1.9)+breath*.5*d*up*cos(a));
    }
    seed=z>>>0;
  }
  // What air takes from it: all above top Hz, twice.
  function dull(o,r,top){const c=1-exp(-2*PI*top/r);let a=0,b=0;for(let q=0;q<o.length;q++){a+=c*(o[q]-a);b+=c*(a-b);o[q]=b;}return o;}
  // Open land: what comes back late and scattered from grass, stones and hills (s: for how long, wet: how much, n: how many), and dull (top).
  function open(x,r,s,wet,top,n=26,late=0){
    const o=new Float32Array(x.length);o.set(x);
    for(let i=0;i<n;i++){const t=.002+s*pow((i+rnd())/n,1.4),d=round(t*r),g=(rnd()<.5?-1:1)*wet*exp(-2.6*t/s)*R(.6,1.3)/sqrt(n)*2.2;for(let q=d;q<o.length;q++)o[q]+=g*x[q-d];}
    // (One hill that answers.)
    if(late)for(let q=round(late*r);q<o.length;q++)o[q]+=.13*x[q-round(late*r)];
    return dull(o,r,top);
  }
  // One chirp: n strokes of the wings, gap s apart, len s long: each swells and drops off, and its pitch falls a little; the first ones are softer.
  function chirp(v){
    const r=48000,far=!v.near,o=buf(v.n*v.gap+(far?.20:.09),r),strength=[.42,.78,1,.96,.86];
    for(let i=0;i<v.n;i++){const p=v.n>6?bell(i/v.n,.3,1.25):strength[min(4,i)];
      voice(o,r,.003+i*v.gap*(1+R(-.02,.02)),v.len*R(.94,1.06),u=>v.f*(1.017-.040*u),u=>p*(u<.42?pow(sin(PI/2*u/.42),1.6):pow(cos(PI/2*(u-.42)/.58),1.25)),{two:far?.004:.03,three:far?0:.012,shake:.0035,flutter:.16});}
    return v.n>6?open(o,r,.08,.6,5200,24):open(o,r,far?.16:.05,far?1.1:.42,far?5200:9000,far?34:22);
  }
  // Each of these gives its samples.
  const MAKE={
    // Loops: their last second runs over into their first: no seam.
    wind(r){const L=11.3,x=buf(L+1,r),w=k=>2*PI*k/L;rush(x,r,t=>250+70*sin(w(2)*t)+45*sin(w(5)*t+1),.7,t=>.9+.2*sin(w(1)*t+2)+.14*sin(w(3)*t));rush(x,r,t=>520+130*sin(w(3)*t+.5),1.1,t=>.34*(1+.5*sin(w(4)*t+1)));return ring(dull(x,r,900),r,L);},
    // Stems that brush each other: many small soft strokes, no even hiss.
    grass(r){const L=7.9,x=buf(L+1,r);for(let i=0;i<260;i++){const t=R(0,L+.9),s=R(.05,.17),j=round(t*r),n=round(s*r),y=new Float32Array(n),f=R(600,1900),v=pow(rnd(),1.4)*(.55+.45*sin(2*PI*t/L*3));rush(y,r,()=>f,1.6,u=>v*bell(u,s*.45,s));for(let q=0;q<n&&j+q<x.length;q++)x[j+q]+=y[q];}return ring(open(x,r,.04,.5,2400,6),r,L);},
    // The tawny owl: a long note; then, after a rest, a short one and a long one that trembles as it begins. Far: dull, and a hill answers.
    owlA(r){const o=buf(2.5,r),p=R(.985,1.015);voice(o,r,.01,.95,u=>p*(690+95*bell(u,.22,1.5)-30*u),u=>pow(bell(u,.4,1),.8),OWL);return open(o,r,.95,.42,1500,46,.84);},
    owlB(r){const o=buf(3.3,r),p=R(.985,1.015);voice(o,r,.01,.13,u=>p*(700+30*sin(PI*u)),u=>.42*sin(PI*u)**1.2,OWL);
      voice(o,r,.40,1.45,u=>p*(720+75*bell(u,.35,1.2)-20*u+9*sin(2*PI*u*1.45*13.5)*max(0,1-u*2)),u=>pow(bell(u,.17,1),.6)*(1-.86*(1-bell(u-.38,.34,9))*(.5+.5*cos(2*PI*u*1.45*13.5))),OWL);return open(o,r,.95,.42,1500,46,.84);},
    // The common frog: a low purr: some 28 small knocks a second in a wet, small body.
    frog(r){const T=R(.42,.62),o=buf(T+.35,r),p=R(.97,1.03);let t=.005;while(t<T){const u=t/T,v=pow(sin(PI*min(1,.1+u*.9)),.8)*R(.75,1),j=round(t*r);for(const [f,l,d] of [[365,1,.013],[720,.5,.0085],[1180,.2,.005]]){const w=2*PI*f*p*(1+.05*sin(PI*u))/r;for(let i=0;i<d*6*r&&j+i<o.length;i++)o[j+i]+=v*l*sin(w*i)*exp(-i/r/d)*min(1,i/r/.0012);}t+=1/(23+8*sin(PI*u))*R(.93,1.07);}return open(o,r,.22,.6,1500,26);},
    // His foot, from so far that no blow is left: the ground swells and settles. (Noise in low bands, no tone: a tone would be a drum machine's.)
    step(r){const o=buf(2.6,r),p=R(.92,1.08);rush(o,r,t=>(46+16*exp(-t/.25))*p,2.4,t=>1.5*bell(t,.09,2.5)*exp(-t/.6));rush(o,r,t=>(88+22*exp(-t/.2))*p,1.8,t=>.55*bell(t,.07,1.6)*exp(-t/.34));rush(o,r,()=>150,.8,t=>.16*bell(t-.05,.2,1.8)*exp(-t/.7));return open(o,r,.5,.4,190,18);},
    // The blackbird, one note of its song each: low, round, it slides; the last of them trembles.
    fluty(r,i){const s=[.10,.15,.21,.12,.26,.09,.17,.13,.24][i],[f,g]=[[2050,2280],[2520,2180],[1880,2010],[2900,2450],[2240,2120],[1750,2150],[2380,2720],[2650,2590],[2000,2060]][i],o=buf(s+.17,r);
      voice(o,r,.004,s,u=>f+(g-f)*u*u*(3-2*u)+f*.035*sin(PI*u)+(i===8||i===2?f*.045*sin(2*PI*u*s*24):0),u=>pow(sin(PI*pow(u,.8)),.85),{two:.05,three:.012,shake:.006,breath:.05,flutter:.2});return open(o,r,.15,.7,4200,26);},
    // What it adds softly at the end.
    twitter(r,i){const o=buf(.20,r),f=[4300,3700,4900,4100,5200][i];for(let j=0;j<2+i%2;j++)voice(o,r,.003+j*.034,R(.022,.034),u=>f*(1.12-.26*u)*(1+j*.05),u=>sin(PI*u)*(1-j*.2),{two:.03,shake:.012,flutter:.3});return open(o,r,.09,.8,5200,20);},
    // The great tit: two notes, high and lower.
    tit(r,i){const s=[.085,.135][i],o=buf(s+.10,r);voice(o,r,.003,s,u=>[4350,3420][i]*(1+.03*sin(PI*u)-.02*u),u=>pow(sin(PI*pow(u,.7)),.8),{two:.04,shake:.006,breath:.05,flutter:.2});return open(o,r,.09,.7,5200,22);},
    // The lark, high up: small quick notes, each another way.
    lark(r,i){const s=.045+.05*((i*7%12)/11),o=buf(s+.09,r),f=2500+2300*((i*5%12)/11),b=[.18,-.22,.10,-.12][i%4],w=i%3===0?.05:0;voice(o,r,.003,s,u=>f*(1+b*(u-.5)+w*sin(2*PI*u*s*62)),u=>sin(PI*u)**1.1,{two:.03,shake:.008,flutter:.25});return open(o,r,.085,1,4600,24);}
  };
  const OWL={two:.022,three:.012,shake:.0045,breath:.16,flutter:.10};
  function ring(x,r,L){const n=round(L*r),o=new Float32Array(n),m=x.length-n;o.set(x.subarray(0,n));for(let i=0;i<m;i++){const k=i/m*PI/2;o[i]=x[i]*sin(k)+x[n+i]*cos(k);}return o;}
  // The loudest `win` s of x (rms).
  function loud(x,r,win=.05){const m=min(x.length,round(win*r));let s=0,top=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];top=max(top,s);}return sqrt(top/m);}
  const loops={wind:1,grass:1};
  function make(what,i){
    const v=nightRules.VOICES.find(q=>q.id===what),K=v?[48000,TAKES,v.near?NEAR:FAR]:KINDS[what],r=K[0],x=v?chirp(v):MAKE[what](r,i),loop=loops[what];
    // Nothing slower than 28 Hz (a loop goes round once before, or its seam ticks); its level; its last 15 ms fade out.
    const c=exp(-2*PI*28/r);{let p=0,y=0;if(loop)for(let q=0;q<x.length;q++){y=c*(y+x[q]-p);p=x[q];}for(let q=0;q<x.length;q++){y=c*(y+x[q]-p);p=x[q];x[q]=y;}}
    const k=K[2]/loud(x,r,loop?x.length/r:v?.03:.05),n=x.length;for(let q=0;q<n;q++)x[q]*=k*(loop?1:min(1,(n-1-q)/(r*.015),q/(r*.001)));
    x.rate=r;return x;
  }
  // get(what, i): the samples (x.rate: how many a second). ready(): works them all out, once (some .3 s): while the page loads.
  const made={},count=what=>KINDS[what]?KINDS[what][1]:TAKES,get=(what,i)=>made[what+i]||(made[what+i]=make(what,i));
  function ready(){for(const w of [...Object.keys(KINDS),...nightRules.VOICES.map(v=>v.id)])for(let i=0;i<count(w);i++)get(w,i);}
  return {KINDS,TAKES,NEAR,FAR,count,get,ready,loud};
})();

const nightRules=(()=>{
  const {sin,cos,min,max,pow,PI,hypot,round}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // The crickets. f: pitch (Hz), n: strokes in a chirp, gap: s from one to the next, len: how long one is, every: s from chirp to chirp; from: it sings while k is above this (they stop one by one).
  // near: [x, z]: where it sits (m) in a square of TILE m that repeats for ever: one rides past them. at: from which side, for those far away.
  const TILE=96,VOICES=[
    {id:'c1',f:4480,n:4,gap:.034,len:.0175,every:.78,near:[9,-7],from:.22},
    {id:'c2',f:4790,n:3,gap:.031,len:.0160,every:.97,near:[-28,20],from:.42},
    {id:'c3',f:4240,n:4,gap:.037,len:.0190,every:.86,near:[36,34],from:.34},
    {id:'c4',f:5030,n:3,gap:.029,len:.0150,every:.69,near:[-14,-38],from:.54},
    {id:'c5',f:4390,n:3,gap:.035,len:.0180,every:1.08,at:.7,from:.26},
    {id:'c6',f:4620,n:4,gap:.032,len:.0165,every:.91,at:2.5,from:.46},
    {id:'c7',f:4110,n:4,gap:.038,len:.0195,every:1.02,at:-1.9,from:.38},
    {id:'c8',f:4900,n:3,gap:.030,len:.0155,every:.83,at:-.5,from:.50},
    // A tree cricket in a bush: lower, one soft purr of a second.
    {id:'c9',f:2760,n:36,gap:.0262,len:.0165,every:3.4,at:1.6,from:.30}];
  // The others. from: only above this k; until: only below it.
  const OTHERS=[{id:'owl',at:-2.6,from:.66},{id:'frog',at:2.05,from:.52,pitch:1},{id:'frog2',at:2.2,from:.58,pitch:1.19},
    {id:'bird',at:.9,until:.62,v:1},{id:'bird2',at:-1.3,until:.42,v:.6,pitch:.93},{id:'tit',at:-2.4,until:.34,v:1},{id:'lark',at:.2,until:.24,v:1}];
  // How strongly one sings at k, 0..1.
  const on=(v,k)=>(v.from===undefined?1:ease(v.from,v.from+.05,k))*(v.until===undefined?1:1-ease(v.until-.05,v.until,k));
  // His steps from afar: how much of this dull one there is; the rest (1 less it) is his own, near (giantSound: land).
  const steps=k=>ease(.30,.60,k);
  // How the wind breathes, 0..1 (t: s): long, slow, never twice the same.
  const breath=t=>pow(min(1,max(0,.5+.24*sin(t*2*PI/13.7)+.17*sin(t*2*PI/21.1+1.3)+.13*sin(t*2*PI/8.3+4))),1.5);
  function dice(seed){let s=seed>>>0;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);for(let i=0;i<4;i++)rnd();return {rnd,R:(a,b)=>a+(b-a)*rnd(),n:(a,b)=>a+Math.floor((b-a+1)*rnd()*.999999)};}
  // Everyone at the beginning. next: s until it begins, once it may: one cricket at once, the others as it comes.
  function all(D){const FIRST={c1:.5,c5:1.6,c9:5,owl:D.R(7,12),frog:D.R(9,15),frog2:D.R(16,24),bird:.3,bird2:1.4};return [...VOICES,...OTHERS].map(v=>({...v,next:FIRST[v.id]??(v.every?D.R(2,20):D.R(.5,3)),left:v.every?D.n(6,12):v.id[0]==='f'?D.n(2,4):0,last:-1,pace:1,sung:0}));}
  const other=(s,D,n)=>{let i=D.n(0,n-1);if(i===s.last)i=(i+1)%n;s.last=i;return i;};
  // What s sings now: [{what, i: which take, at: s from now, v, pitch}]; s.next: s until it goes on.
  function sing(s,D){
    const {R,n}=D,l=[],say=(what,i,at=0,v=1,pitch=1)=>l.push({what,i,at,v,pitch});
    if(s.every){
      // A cricket: 4 to 12 chirps, softer at first, never quite the same pace or strength; then it rests.
      const purr=s.n>6;s.sung++;say(s.id,other(s,D,nightTones.TAKES),0,min(1,.45+.2*s.sung)*R(.82,1),R(.996,1.004));
      if(--s.left>0){s.next=s.every*s.pace*R(.95,1.06)*(purr?R(.8,1.5):1);return l;}
      s.left=purr?n(1,3):n(4,12);s.sung=0;s.pace=R(.93,1.08);s.next=purr?R(16,40):R(10,38);return l;
    }
    if(s.id==='owl'){const p=R(.985,1.015);s.at+=R(-.25,.25);say('owlA',n(0,1),0,R(.8,1),p);if(D.rnd()<.75)say('owlB',n(0,2),R(3.2,4.6),R(.8,1),p);s.next=R(26,58);return l;}
    if(s.id[0]==='f'){say('frog',other(s,D,4),0,R(.7,1),s.pitch*R(.98,1.02));if(--s.left>0)s.next=R(.95,1.7);else{s.left=n(2,4);s.next=R(15,42);}return l;}
    if(s.id[0]==='b'){
      let t=0;const p=(s.pitch||1)*R(.985,1.015),m=n(3,6);for(let i=0;i<m;i++){const w=other(s,D,9);say('fluty',w,t,R(.65,1),p*R(.99,1.01));t+=[.10,.15,.21,.12,.26,.09,.17,.13,.24][w]+R(.03,.13);}
      if(D.rnd()<.6)for(let i=n(2,4);i>0;i--){say('twitter',n(0,4),t,R(.6,1),R(.96,1.04));t+=R(.09,.17);}s.next=t+R(4.5,11);return l;
    }
    if(s.id==='tit'){const e=R(.36,.42),p=R(.985,1.015);let t=0;for(let i=n(3,6);i>0;i--){say('tit',0,t,R(.7,1),p*R(.996,1.004));say('tit',1,t+e*.42,R(.8,1),p*R(.996,1.004));t+=e*R(.98,1.02);}s.next=t+R(10,24);return l;}
    // The lark: one small note some times, then another, for some seconds.
    let t=0;const end=R(3,6.5);while(t<end){const w=other(s,D,12),e=R(.085,.14),p=R(.97,1.03);for(let i=n(2,5);i>0;i--){say('lark',w,t,R(.5,1)*min(1,.4+t,.3+(end+.5-t)),p*R(.99,1.01));t+=e*R(.95,1.05);}t+=R(0,.05);}
    s.next=t+R(12,28);return l;
  }
  // Where s is, seen from q {x, z}: [x, z, how far] (m). (Near ones: the nearest of all the squares'.)
  const wrap=a=>a-TILE*round(a/TILE);
  function place(s,q){if(!s.near)return [sin(s.at)*300,cos(s.at)*300,300];const x=wrap(s.near[0]-q.x),z=wrap(s.near[1]-q.z);return [x,z,hypot(x,z)];}
  // How loud a near one is d m away; HUSH: so close it falls silent, and waits.
  const HUSH=4.5,far=d=>1/(1+pow(d/9,1.5));
  return {TILE,VOICES,OTHERS,HUSH,on,steps,breath,dice,all,sing,place,far,ease};
})();

// Make it while the page loads: the first time it works out its samples (some .3 s).
// o (only for tests and the listening page): tap(): {ctx, bus, cavern}; seed; only: [ids]. Else: audio.js's.
function nightSound(o={}){
  const {sin,cos,min,max,exp,hypot,PI}=Math,N=nightTones,R=nightRules,D=R.dice(o.seed??Date.now()),tap=o.tap||(()=>typeof audio!=='undefined'&&audio.tap?audio.tap():null),LATE=.05,kept=new Map();
  N.ready();
  const all=R.all(D).filter(s=>!o.only||o.only.includes(s.id)),plays=id=>!o.only||o.only.includes(id);
  let k=1,want=1,ride=0,T=0,link=null,over=false,tick=0,was=null,yaw=0,ear={x:0,y:0,z:0};
  const buffer=x=>{let b=kept.get(x);if(!b){b=link.ctx.createBuffer(1,x.length,x.rate);b.getChannelData(0).set(x);kept.set(x,b);}return b;};
  function begin(q){if(kept.ctx!==q.ctx){kept.clear();kept.ctx=q.ctx;}const out=q.ctx.createGain(),t=q.ctx.currentTime;out.gain.setValueAtTime(0,t);out.connect(q.bus);link={...q,out,loops:{}};tick=0;}
  // CAVERN: what is left here of the cavern's rumble (audio.js): all of it is louder than the whole night. It comes back at stop().
  const CAVERN=.08;
  // It fades (tau: s; after five of them nothing is left), then lets go of everything.
  function end(tau){
    if(!link)return;const l=link,t=l.ctx.currentTime,g=l.out.gain;link=null;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else g.cancelScheduledValues(t);g.setTargetAtTime(0,t,tau);
    const L=Object.values(l.loops);for(const q of L)q.s.stop(t+tau*7);if(L[0])L[0].s.onended=()=>l.out.disconnect();if(l.cavern)l.cavern.gain.setTargetAtTime(1,t,max(.1,tau*1.6));
  }
  function play(x,v,pan,pitch,at){
    if(!(v>.004))return;const c=link.ctx,s=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner();s.buffer=buffer(x);s.playbackRate.value=pitch;g.gain.value=3*v;p.pan.value=max(-1,min(1,pan));s.connect(g).connect(p).connect(link.out);s.start(c.currentTime+LATE+max(0,at));
  }
  function loop(what,v,pitch,pan){
    const t=link.ctx.currentTime;let l=link.loops[what];if(!l){if(!plays(what))return;const x=N.get(what,0),s=link.ctx.createBufferSource(),g=link.ctx.createGain(),p=link.ctx.createStereoPanner();s.buffer=buffer(x);s.loop=true;g.gain.setValueAtTime(0,t);p.pan.value=pan;s.connect(g).connect(p).connect(link.out);s.start(t,D.R(0,5));l=link.loops[what]={s,g,p};}
    l.g.gain.setTargetAtTime(3*v,t,.35);l.s.playbackRate.setTargetAtTime(pitch,t,.5);l.p.pan.setTargetAtTime(pan,t,.6);
  }
  // From which side: the way one looks (yaw), or else the way one goes.
  const side=(x,z,d)=>d<.5?0:.85*(x*cos(yaw)-z*sin(yaw))/d*min(1,d/6);
  // His foot comes down, far away. v: how hard. (Only whoever sees him walk knows when.)
  function foot(v=1,pan=0){if(link&&plays('step'))play(N.get('step',D.n(0,2)),v*R.steps(k)*D.R(.85,1),.5*pan,D.R(.95,1.05),0);}
  function step(dt,at){
    if(over)return;
    if(at){if(at.yaw!==undefined)yaw=at.yaw;else if(was){const x=at.x-was.x,z=at.z-was.z;if(hypot(x,z)>.02)yaw=Math.atan2(-x,-z);}ear=was={x:at.x,y:at.y,z:at.z};}
    T+=dt;k+=(want-k)*(1-exp(-dt/.7));
    const q=tap();if(!q){end(.05);}else{if(link&&link.ctx!==q.ctx)link=null;if(!link)begin(q);}
    if(link&&(tick-=dt)<=0){
      // (No step for .17 s: a pause: it is silent at .3 s, by the sound card's own clock.)
      tick=.05;const t=link.ctx.currentTime,b=R.breath(T),c=R.breath(T-1.4),g=link.out.gain;g.cancelScheduledValues(t);g.setTargetAtTime(1-.55*ride,t,.4);g.setTargetAtTime(0,t+.17,.03);
      if(link.cavern)link.cavern.gain.setTargetAtTime(CAVERN,t,.6);
      loop('wind',.22+.78*b,.9+.2*b,.25*sin(T*.11));loop('grass',.10+.90*c*c*1.2,.94+.12*c,-.3*sin(T*.083+1));
    }
    for(const s of all){
      const v=R.on(s,k);if(!(v>0))continue;
      const [x,z,d]=R.place(s,ear);if(s.near&&d<R.HUSH&&link){s.next=max(s.next,D.R(3,8));s.sung=0;continue;}
      if((s.next-=dt)>0)continue;const late=s.next,l=R.sing(s,D);s.next+=late;if(s.next<0)s.next=.1;
      if(link)for(const n of l)play(N.get(n.what,n.i),n.v*v*(s.v||1)*(s.near?R.far(d):1),side(x,z,d),n.pitch,n.at+late);
    }
  }
  return {
    // k: 1 deep night, 0 day; galloping: how fast one rides, 0..1: the wind of it covers the rest a little.
    set(to,galloping=0){want=min(1,max(0,to));if(!T)k=want;ride=min(1,max(0,galloping));},
    step,foot,
    // Silent within some four seconds, by itself (no step needed).
    stop(){if(over)return;over=true;end(.7);},
    // far: how much of his step is foot()'s, 0..1.
    get k(){return k;},get far(){return R.steps(k);},get voices(){return all.filter(s=>R.on(s,k)>0).map(s=>s.id);}
  };
}
