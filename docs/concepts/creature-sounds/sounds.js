'use strict';
// SOUND SAMPLES for the three-legged creature: five ways to walk (WALK), five ways to eat you (EAT). Nothing of it is
// in the game yet. Part 1 is written as audio.js is (ctx, bus and noise are the same things there), to be moved into it
// with only the chosen WALK and EAT entries. Part 2 only makes the samples of index.html and wav/.
const creatureSounds=(()=>{
  const {hypot,max,min,pow,random,round,sqrt}=Math;

  // ================================ PART 1: for audio.js ================================
  // Every sound is worked out once by the browser (bake), then played as one source, so hundreds of feet stay cheap.
  let ctx,bus,noise,cave=null,rnd=random;
  // STEP: seconds from landing to landing of the climbing creature (creature.js .28+.04 by climb-foes.js TIME .7),
  // measured on its walk: .217 or .233 at 60 frames. VOICES: at most this many steps sound at once.
  const STEP=.224,VOICES=20;
  const R=(a,b)=>a+(b-a)*rnd();

  // Three bricks. o: where to, t: when, v: level, a: seconds up, d: seconds to nothing.
  function voice(o,src,filter,t,v,a,d){
    const g=ctx.createGain(),end=t+a+d;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,end);
    (filter?src.connect(filter):src).connect(g).connect(o);
    if(src.buffer)src.start(t,rnd()*2);else src.start(t);
    src.stop(end);
  }
  function band(t,f,to,q,len,type='bandpass'){
    const b=ctx.createBiquadFilter();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);return b;
  }
  // grit: noise in a band gliding from f to `to` Hz. note: a gliding tone (rising fast: a bubble). creak: r to r2 clicks
  // a second, ringing in a band (a peel, a rasp).
  function grit(o,t,f,to,q,v,a,d,type){const s=ctx.createBufferSource();s.buffer=noise;s.loop=true;voice(o,s,band(t,f,to,q,a+d,type),t,v,a,d);}
  function note(o,t,f,to,v,a,d){const s=ctx.createOscillator();s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(to,t+a+d);voice(o,s,null,t,v,a,d);}
  function creak(o,t,r,r2,f,to,q,v,a,d){const s=ctx.createOscillator();s.type='sawtooth';s.frequency.setValueAtTime(r,t);s.frequency.exponentialRampToValueAtTime(r2,t+a+d);voice(o,s,band(t,f,to,q,a+d),t,v,a,d);}
  const bubble=(o,t,f,v,d)=>note(o,t,f,f*R(1.35,1.9),v,.003,d);
  // n tiny cracks within s seconds, most of them early, f to g Hz.
  const crumbs=(o,t,n,s,f,g,v,d)=>{for(let i=0;i<n;i++){const h=R(f,g);grit(o,t+s*rnd()*rnd(),h,h*.9,R(3,7),v*R(.3,1),.001,d*R(.5,1.5));}};

  // ---------- walking ----------
  // One step: the foot lands at t, then the next leg goes up (from .03 s on) and over the top, to land at .224 s.
  // p: pitch (each leg has its own).
  const WALK={
    // W1 Wet slap: a webbed palm smacks wet stone, heel then skin; drops jump off it; the next foot comes loose.
    slap(o,t,p){
      grit(o,t,1900*p,620*p,.8,.9,.001,.14);grit(o,t+R(.012,.018),2700*p,900*p,.9,.75,.001,.16);grit(o,t,4800,3000,.7,.3,.001,.06);note(o,t,330*p,130*p,.26,.002,.11);
      for(let i=0;i<4;i++)bubble(o,t+R(.03,.12),R(800,2100)*p,R(.09,.24),R(.03,.07));
      grit(o,t+.035,700*p,2500*p,2.5,.26,.06,.04);
    },
    // W2 Claw ticks: three dry claw tips in a row on stone, and a scratch as the next leg leaves.
    claws(o,t,p){
      let u=t;for(const v of [1,.6,.8]){grit(o,u,R(4000,5800)*p,4000*p,7,2.2*v,.001,.045);grit(o,u,2250*p,2150*p,8,2*v,.001,.055);note(o,u,1250*p,1040*p,.12*v,.001,.03);u+=R(.015,.031);}
      grit(o,t+.045,5200*p,3000*p,3,.42,.05,.04);crumbs(o,t+R(.1,.13),3,.05,3500,6500,1.1,.03);
    },
    // W3 Sticky peel: a sucker pressed down, then peeled off the stone with a rising rasp until it lets go.
    peel(o,t,p){
      grit(o,t,1500*p,380*p,.8,.5,.008,.12,'lowpass');note(o,t,230*p,160*p,.14,.006,.08);bubble(o,t+R(.01,.03),620*p,.16,.05);
      const e=t+R(.12,.145),s=t+.03;creak(o,s,38*p,R(140,200)*p,800*p,2600*p,4,2,e-s,.015);grit(o,s,600*p,1900*p,2,.25,e-s,.02);
      note(o,e,420*p,820*p,.26,.002,.045);grit(o,e,1900*p,800*p,1.2,.85,.001,.06);
    },
    // W4 Bone clicks: a dry hollow knock as it lands; the joints crack over as the leg tips past the top.
    bones(o,t,p){
      const knock=(u,f,v)=>{note(o,u,f,f*.94,.4*v,.002,.06);note(o,u,f*2.76,f*2.6,.3*v,.001,.035);grit(o,u,f*4.6,f*4.2,5,1.1*v,.001,.03);grit(o,u,f*1.9,f*1.7,3,.9*v,.001,.035);};
      knock(t,540*p,1);const u=t+R(.1,.12);
      crumbs(o,u-.045,5,.05,1500,3600,1.5,.025);knock(u,R(760,860)*p,.65);knock(u+R(.02,.03),680*p,.4);
    },
    // W5 Skin drag: no hard step at all: webs flap up and slide down over the stone, now and then with a rubbed squeak.
    drag(o,t,p){
      grit(o,t,480*p,220*p,.7,.4,.035,.16,'lowpass');grit(o,t,1250*p,560*p,1.2,.75,.06,.22);
      for(let i=0;i<4;i++)grit(o,t+.045+i*.026,(480+150*i)*p,(640+150*i)*p,1.6,.46+.1*i,.012,.05);
      if(rnd()<.6){const f=R(700,900)*p,u=t+R(.02,.05);note(o,u,f,f*R(1.2,1.45),.17,.035,.09);note(o,u,f*2.02,f*2.7,.07,.035,.08);}
    }
  };
  // The cave's answer, one for all steps: two short echoes, duller each time.
  function echo(){
    if(cave&&cave.context===ctx)return cave;
    cave=ctx.createGain();cave.connect(bus);
    for(const [s,pan] of [[.043,-.6],[.071,.6]]){
      const d=ctx.createDelay(.2),f=ctx.createBiquadFilter(),g=ctx.createGain(),b=ctx.createGain(),pn=ctx.createStereoPanner();
      d.delayTime.value=s;f.type='lowpass';f.frequency.value=2400;g.gain.value=.1;b.gain.value=.42;pn.pan.value=pan;
      cave.connect(d).connect(f).connect(pn).connect(g).connect(bus);f.connect(b).connect(d);
    }
    return cave;
  }
  // Lets fn play s seconds (and TAIL more) into a buffer. loops: what rings on past the end comes in at the start, so it
  // loops without a seam.
  const TAIL=.4;
  async function bake(s,channels,loops,fn){
    const sr=ctx.sampleRate,n=round(s*sr),off=new OfflineAudioContext(channels,n+round(TAIL*sr),sr),was=[ctx,bus];
    // Nothing under 110 Hz: small speakers cannot play it.
    const low=off.createBiquadFilter();low.type='highpass';low.frequency.value=110;low.connect(off.destination);
    ctx=off;bus=low;fn();[ctx,bus]=was;
    const full=await off.startRendering(),b=ctx.createBuffer(channels,n,sr);
    for(let c=0;c<channels;c++){const a=full.getChannelData(c),q=b.getChannelData(c);q.set(a.subarray(0,n));if(loops)for(let i=n;i<a.length;i++)q[i-n]+=a[i];}
    return b;
  }
  // Four steps of each of the three legs, SLOT s apart.
  const SLOT=.4,EACH=4;
  const bakeSteps=kind=>bake(3*EACH*SLOT,1,false,()=>{
    const g=ctx.createGain();g.gain.value=LEVEL[kind];g.connect(bus);
    for(let i=0;i<3*EACH;i++)WALK[kind](g,i*SLOT+.002,[1,.88,1.11][i%3]*R(.96,1.04));
  });
  // A landing (climb-foes.js, event 'step'). steps: bakeSteps' buffer; pan -1..1 and v 0..1 as worked out there; leg:
  // c.steps (any number); rate: 1, or .7 for the big creature (deeper, and just as slow as its walk: .32 s a step).
  let busy=[];
  function walk(steps,pan=0,v=1,leg=0,rate=1,t=ctx.currentTime){
    busy=busy.filter(e=>e>t);if(busy.length>=VOICES)return false;
    const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner(),r=rate*R(.95,1.05);
    s.buffer=steps;s.playbackRate.value=r;g.gain.value=v;p.pan.value=max(-1,min(1,pan));s.connect(g).connect(p).connect(echo());
    s.start(t,(leg%3+3*(rnd()*EACH|0))*SLOT,SLOT);busy.push(t+.25/r);return true;
  }
  // The far part of a swarm, however many: the steps of 14, a few of them loud, mixed into one loop, which plays twice at
  // two speeds. level 0..1, near 0..1 (far ones are duller). Only the nearest ones walk() for themselves.
  function bakeCrowd(steps){
    const sr=steps.sampleRate,n=round(9*STEP*sr),m=round(SLOT*sr),a=steps.getChannelData(0),b=ctx.createBuffer(2,n,sr),L=b.getChannelData(0),Q=b.getChannelData(1);
    for(let c=0;c<14;c++){
      const first=R(0,STEP),pan=R(.1,.9),v=.15+.55*pow(rnd(),2);
      for(let i=0;i<9;i++){const at=round((first+i*STEP+R(0,.02))*sr),s=(i%3+3*(rnd()*EACH|0))*m,l=v*sqrt(1-pan),q=v*sqrt(pan);for(let k=0;k<m;k++){const j=(at+k)%n;L[j]+=a[s+k]*l;Q[j]+=a[s+k]*q;}}
    }
    return b;
  }
  let mob=null;
  function crowd(buffer,level,near=1,t=ctx.currentTime){
    if(!(level>.004)){if(!mob)return;const {src,env}=mob;mob=null;env.gain.setTargetAtTime(0,t,.08);for(const s of src)s.stop(t+.5);return;}
    if(!mob){
      const env=ctx.createGain(),dull=ctx.createBiquadFilter(),src=[];env.gain.setValueAtTime(0,t);dull.type='lowpass';dull.frequency.setValueAtTime(900,t);dull.connect(env).connect(bus);
      for(const rate of [.94,1.09]){const s=ctx.createBufferSource();s.buffer=buffer;s.loop=true;s.playbackRate.value=rate;s.connect(dull);s.start(t,rnd()*buffer.duration);src.push(s);}
      mob={src,env,dull};
    }
    mob.env.gain.setTargetAtTime(level,t,.12);mob.dull.frequency.setTargetAtTime(900*pow(11,near),t,.12);
  }

  // ---------- eating you ----------
  // On your head: patterns of LOOP s, baked, then looped while one is on you. o goes through your skull (skull()).
  const LOOP=4;
  // gulp: it swallows. breath: a small wet nose against your ear.
  const gulp=(o,t,v=1)=>{note(o,t,310,180,.26*v,.015,.1);grit(o,t,700,380,2,.7*v,.012,.1);note(o,t+.11,230,520,.28*v,.03,.13);grit(o,t+.1,520,1300,2.2,.7*v,.03,.12);for(let i=0;i<3;i++)bubble(o,t+R(.16,.28),R(500,1000),.16*v,.05);};
  const breath=(o,t,s,v=1)=>{grit(o,t,700,1250,2,.17*v,s*.45,s*.55);grit(o,t,1900,2500,2.5,.09*v,s*.55,s*.45);};
  const EAT={
    // E1 Wet chewing: mouth open, small and busy; then it swallows.
    chew(at,t){
      const bite=(u,v,pan)=>{
        const o=at(pan),p=R(.9,1.12);
        grit(o,u,480,1150*p,1.4,1.1*v,.04,.17);note(o,u+.02,240*p,160,.1*v,.015,.12);crumbs(o,u+.01,9,.13,650,1700,.9*v,.03);
        for(let i=0;i<15;i++)bubble(o,u+R(.01,.15),R(420,1250)*p,R(.05,.22)*v,R(.03,.08));
        const w=u+R(.18,.21);grit(o,w,1000,2000,2,.6*v,.025,.04);note(o,w+.022,560*p,1300*p,.2*v,.003,.05);grit(o,w+.022,1800,1100,1.5,.45*v,.001,.04);
      };
      [.05,.41,.78,1.12,1.5,1.86,2.2].forEach((u,i)=>bite(t+u+R(-.02,.02),[1,.8,.95,.75,1,.85,.7][i],i%2?.3:-.25));
      gulp(at(0),t+2.62);[3.02,3.4].forEach((u,i)=>bite(t+u,[.85,.95][i],i?.2:-.3));
      breath(at(.15),t+2.5,.6);breath(at(-.1),t+3.55,.4);breath(at(-.1),t+.9,.6,.7);breath(at(.1),t+1.7,.6,.7);
    },
    // E2 Long slurp: it drinks: air and wet drawn in through a tight mouth, a smack, a swallow.
    slurp(at,t){
      const sip=(u,s,v,pan)=>{
        const o=at(pan);grit(o,u,700,3300,2.2,.8*v,s*.9,.12);grit(o,u,1900,4200,1.2,.3*v,s*.9,.1);
        for(let x=0;x<s;x+=R(.006,.017)){
          const k=x/s,f=(620+2300*k*k)*R(.85,1.2),e=min(1,k/.18)*(.55+.45*k)*v;
          grit(o,u+x,f,f*1.3,7,2.4*e*rnd()*rnd(),.004,.045);if(rnd()<.4)bubble(o,u+x,f*R(.6,.95),.26*e*rnd(),R(.03,.06));
        }
        note(o,u+s+.02,560,1400,.24*v,.002,.05);grit(o,u+s+.02,2500,1400,1.5,.9*v,.001,.06);
      };
      sip(t+.06,1.05,1,-.15);gulp(at(0),t+1.32);sip(t+1.72,.34,.8,.25);sip(t+2.2,1.0,1,.1);gulp(at(0),t+3.36);breath(at(0),t+3.56,.4);
    },
    // E3 Crunchy gnaw: quick small teeth through something hard, a scrape between; it sniffs; one big crack.
    gnaw(at,t){
      const nip=(u,v,pan,big)=>{
        const o=at(pan);crumbs(o,u,big?30:15,big?.17:.075,1000,4300,1.9*v,.04);grit(o,u,900,700,3,.8*v,.002,big?.13:.07);note(o,u,big?330:290,170,.17*v,.002,big?.13:.07);
        if(!big)creak(o,u+.07,95,62,2300,1500,3,.5*v,.03,.05);
      };
      let u=.05;for(const [n,rest] of [[6,.3],[5,.16],[1,.3],[6,.3]]){for(let i=0;i<n;i++){nip(t+u,n===1?1.05:R(.7,1),R(-.35,.35),n===1);u+=n===1?.12:R(.145,.168);}breath(at(R(-.3,.3)),t+u,rest+.05,1.3);u+=rest;}
    },
    // E4 Throat gurgle: deep wet bubbling in its throat; tiny teeth chatter on you in between.
    gurgle(at,t){
      for(const [u,s,v] of [[.05,1.15,1],[1.35,.8,.75],[2.3,1.45,1]]){
        const o=at(R(-.12,.12));creak(o,t+u,58,71,430,720,2,.9,s*.6,s*.5);
        for(let x=0;x<s;x+=R(.018,.05)){const k=x/s,e=min(1,k/.2,(1-k)/.25)*v,f=R(230,560)*(1+.4*Math.sin(k*7));bubble(o,t+u+x,f,.42*e*R(.4,1),R(.07,.15));if(rnd()<.55)bubble(o,t+u+x,f*R(2,3.4),.3*e,R(.03,.06));grit(o,t+u+x,f*2.4,f*3.4,3,.8*e*rnd(),.01,.07);}
      }
      for(const [u,n,pan] of [[.62,7,-.45],[1.95,6,.5],[2.95,9,-.2]])for(let i=0;i<n;i++){const o=at(pan),w=t+u+i*R(.056,.066);grit(o,w,R(2700,3300),2700,7,3,.001,.035);note(o,w,1500,1350,.14,.001,.025);}
    },
    // E5 Purr and bites: it purrs with pleasure, a rattle breathed in and out, and nips you at every turn of breath.
    purr(at,t){
      for(const [u,s,r,p] of [[.06,.84,31,1.16],[1.1,.84,25,.94],[2.06,.84,31,1.16],[3.08,.82,25,.94]]){
        const o=at(0);grit(o,t+u,800*p,1200*p,1.5,.24,s*.5,s*.6);
        for(let x=0;x<s;x+=R(.93,1.07)/r){const k=x/s,e=min(1,k/.15,(1-k)/.2)+.05;grit(o,t+u+x,440*p,380*p,3,1.5*e,.002,.06);grit(o,t+u+x,1150*p,1000*p,4,2.1*e*R(.7,1),.001,.045);note(o,t+u+x,240*p,190*p,.13*e,.003,.04);}
      }
      for(const [u,pan] of [[.95,-.4],[1.98,.35],[2.13,.4],[2.96,-.3]]){const o=at(pan);crumbs(o,t+u,8,.05,1300,3600,2.6,.03);bubble(o,t+u+.05,760,.36,.05);grit(o,t+u+.04,700,1700,1.5,.9,.02,.07);}
    }
  };
  // Heard through your own head: the top shut off, the chest of it lifted.
  function skull(kind){
    const f=ctx.createBiquadFilter(),b=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';f.frequency.value=3200;f.Q.value=.5;b.type='peaking';b.frequency.value=420;b.Q.value=.8;b.gain.value=2.5;
    g.gain.value=LEVEL[kind];g.connect(f).connect(b).connect(bus);
    return pan=>{const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(g);return p;};
  }
  const bakeEat=kind=>bake(LOOP,2,true,()=>EAT[kind](skull(kind),0));
  // on: one is on you (latch.js, while cover.onYou()); n: how many. Fades in and out, so it never clicks.
  let meal=null;
  function eat(buffer,on,n=1){
    const t=ctx.currentTime;
    if(!on){if(!meal)return;const {src,env}=meal;meal=null;env.gain.setTargetAtTime(0,t,.04);src.stop(t+.3);return;}
    if(!meal){const src=ctx.createBufferSource(),env=ctx.createGain();src.buffer=buffer;src.loop=true;env.gain.setValueAtTime(0,t);src.connect(env).connect(bus);src.start(t);meal={src,env};}
    meal.env.gain.setTargetAtTime(min(1.5,.8+.2*n),t,.03);
  }
  // Evens out the ten (measured). In the game (bus .32) a step beside you is a little softer than a breaking jar, a meal
  // about as loud as it.
  const LEVEL={slap:1,claws:1.12,peel:1.25,bones:1.1,drag:1.42,chew:1.46,slurp:.95,gnaw:1.1,gurgle:.7,purr:1.22};
  function start(c,out){
    ctx=c;bus=out;busy=[];mob=meal=null;
    noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rnd()*2-1;
  }

  // ================================ PART 2: the samples ================================
  // W1: one walks past; W1s: about 40 come closer; E1: it eats you.
  const LIST=[['W1','slap','Wet slap'],['W2','claws','Claw ticks'],['W3','peel','Sticky peel'],['W4','bones','Bone clicks'],['W5','drag','Skin drag'],
    ['E1','chew','Wet chewing'],['E2','slurp','Long slurp'],['E3','gnaw','Crunchy gnaw'],['E4','gurgle','Throat gurgle'],['E5','purr','Purr and bites']];
  // GAIN: from the game's level (bus .32) to one good for listening: a walker, a swarm, a meal.
  const LEN=4,RATE=48000,GAIN={W:3.16,s:2.2,E:2.8};
  // How loud climb-foes.js makes a step d metres off, and the frame it falls in.
  const loud=d=>min(1,1.6/(1+d*.35)),frame=t=>Math.ceil(t*60-1e-6)/60;
  function past(steps){
    for(let i=0;;i++){const t=.05+frame(i*STEP);if(t>3.7)break;const x=(t-1.9)*2.3+(i%2?.12:-.12),d=hypot(x,1.3);walk(steps,x/(d+.5),loud(d),i,1,t);}
  }
  function swarm(steps){
    // 40 on 7 m of cave, 2.3 m/s, the first at your feet at 3.4 s; those within 3 m step for themselves, the nearest much the loudest.
    const all=[],far=bakeCrowd(steps);
    for(let c=0;c<40;c++){const z=1+7*c/40+R(0,.6),x=R(-3,3),T=STEP*R(.96,1.05);for(let t=R(.02,STEP+.02),i=c;t<3.85;t+=T,i++)all.push([frame(t),x,z+max(0,3.4-t)*2.3,i]);}
    all.sort((a,b)=>a[0]-b[0]);
    for(const [t,x,z,i] of all){const d=hypot(x,z);if(d<3)walk(steps,x/(d+.5),pow(loud(d),3),i,1,t);}
    for(let t=0;t<3.9;t+=.05){const k=min(1,t/3.4);crowd(far,.2+.5*k*k,.35+.65*k,t);}
  }
  async function sample(id){
    const many=id.endsWith('s'),[key,kind]=LIST.find(q=>q[0]===id.slice(0,2)),n=LEN*RATE;let x=9;
    const keep=rnd,off=new OfflineAudioContext(2,n,RATE),out=off.createGain();rnd=()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296);
    try{
      start(off,out);out.gain.value=.32*GAIN[many?'s':key[0]];out.connect(off.destination);
      if(key[0]==='E'){const s=off.createBufferSource();s.buffer=await bakeEat(kind);s.connect(out);s.start(0);}
      else{
        const g=out.gain,v=g.value;g.setValueAtTime(v,LEN-(many?.35:.12));g.linearRampToValueAtTime(0,LEN-.005);
        const steps=await bakeSteps(kind);if(many)swarm(steps);else past(steps);
      }
      return await off.startRendering();
    }finally{rnd=keep;}
  }
  return {start,bakeSteps,walk,bakeCrowd,crowd,bakeEat,eat,sample,LIST,LEN,LEVEL,GAIN};
})();
