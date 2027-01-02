'use strict';
// What is heard of the creatures' feet, pure (Node-tested). A room's ear is told of every landing: the nearest creatures step
// for themselves; how many walk near you, and how near, is the level of the swarm's loop.
const creatureEar=(()=>{
  const {min,max,exp,pow}=Math;
  // OWN: so many, the nearest, step for themselves within SPAN s. CLOSE, FAR: full and nothing (m). FEW: no swarm yet, for
  // EIGHT it is half as loud as it gets. HOLD: how fast it follows (s). REST: slower than this they count for less.
  const OWN=6,SPAN=.2,CLOSE=4,FAR=22,FEW=2.5,EIGHT=8,HOLD=.6,REST=.5;
  const near=d=>max(0,min(1,(FAR-d)/(FAR-CLOSE)))**2;
  // n: creatures walking near you. A step d metres off; within a swarm of level s it is softer, the wet feet lead.
  const swarm=n=>n<=FEW?0:1-exp(-(n-FEW)/EIGHT);
  const step=(d,s=0)=>(1-.6*s)*pow(min(1,1.6/(1+d*.35)),1+2*s)*max(0,min(1,(FAR-d)/6));
  // Left or right (-1..1) of one at (dx, dz) from you, d m off.
  const pan=(dx,dz,yaw,d)=>max(-1,min(1,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/(d+.5)));
  // How they eat: n on you. v: level, close: the bass of a mouth at your ear (dB).
  const meal=n=>n>0?{v:min(1.5,.8+.2*n),close:min(6,3*(n-1))}:{v:0,close:0};
  function ear(){
    const N=512,D=new Float32Array(N),T=new Float64Array(N).fill(-9);let i=0,n=0,close=0,last=0;
    const fade=t=>{const k=exp(-(t-last)/HOLD);n*=k;close*=k;last=t;};
    return {
      // Creature c's foot landed d metres off at t s: the level of its own step, 0 if OWN others are nearer. Each landing
      // counts for the time since the one before (c.trod), so n is the number of them, quick or slow.
      land(d,t,c){
        const gap=min(REST,max(0,t-(c.trod??t-SPAN)));c.trod=t;if(d>=FAR)return 0;
        fade(t);const w=near(d)*gap/HOLD;n+=w;close+=w*max(0,1-d/16);
        let k=0;for(let j=0;j<N&&k<OWN;j++)if(t-T[j]<SPAN&&D[j]<d)k++;
        D[i]=d;T[i]=t;i=(i+1)%N;
        return k<OWN?step(d,swarm(n)):0;
      },
      // The swarm now: its level, how far it is (0 at your feet .. 1).
      level(t){fade(t);return swarm(n);},
      get far(){return n>1e-6?1-close/n:1;},get count(){return n;},
      clear(){n=close=last=i=0;T.fill(-9);}
    };
  }
  return {OWN,CLOSE,FAR,FEW,near,swarm,step,pan,meal,ear};
})();
// The creatures' sounds, chosen by the owner (docs/concepts/creature-sounds/): skin: the steps of one or two, dry skin on rock
// (Q2); feet: the swarm of wet feet (W6), and steps: the claws of its nearest (W2); meal: it holds you, grit on your clothes
// (Q3). Each is worked out once as the page has loaded, then played as one source.
const creatureMade=(()=>{
  const {max,min,round,sin,cos,PI}=Math,RATE=48000;
  // (Dice of their own: recordings replay the game's.)
  const dice=x=>()=>((x=Math.imul(1664525,x)+1013904223>>>0)/4294967296),random=dice(20261224);
  const made={skin:null,steps:null,meal:null,feet:null,SLOT:.4,EACH:4,random};
  const R=(a,b)=>a+(b-a)*random();
  let noise=null;
  // o: where to, t: when, v: level, a: seconds up, d: seconds to nothing.
  function voice(o,src,filter,t,v,a,d){
    const g=o.context.createGain(),end=t+a+d;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,end);
    (filter?src.connect(filter):src).connect(g).connect(o);
    if(src.buffer)src.start(t,random()*2);else src.start(t);
    src.stop(end);
  }
  // grit: noise in a band gliding from f to `to` Hz; note: a gliding tone; crumbs: n tiny cracks within s seconds, f to g Hz.
  function grit(o,t,f,to,q,v,a,d){
    const s=o.context.createBufferSource(),b=o.context.createBiquadFilter();s.buffer=noise;s.loop=true;
    b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+a+d);voice(o,s,b,t,v,a,d);
  }
  function note(o,t,f,to,v,a,d){const s=o.context.createOscillator();s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(to,t+a+d);voice(o,s,null,t,v,a,d);}
  const crumbs=(o,t,n,s,f,g,v,d)=>{for(let i=0;i<n;i++){const h=R(f,g);grit(o,t+s*random()*random(),h,h*.9,R(3,7),v*R(.3,1),.001,d*R(.5,1.5));}};
  // Three dry claw tips in a row on stone, and a scratch as the next leg leaves. p: each leg's pitch.
  function claws(o,t,p){
    let u=t;for(const v of [1,.6,.8]){grit(o,u,R(4000,5800)*p,4000*p,7,2.2*v,.001,.045);grit(o,u,2250*p,2150*p,8,2*v,.001,.055);note(o,u,1250*p,1040*p,.12*v,.001,.03);u+=R(.015,.031);}
    grit(o,t+.045,5200*p,3000*p,3,.42,.05,.04);crumbs(o,t+R(.1,.13),3,.05,3500,6500,1.1,.03);
  }
  // Lets fn play s seconds into a buffer; nothing under 110 Hz, small speakers cannot play it. loops: what rings on past the
  // end comes in at the start, so it loops without a seam.
  async function bake(s,channels,loops,fn){
    const n=round(s*RATE),off=new OfflineAudioContext(channels,n+round(.4*RATE),RATE),low=off.createBiquadFilter();
    low.type='highpass';low.frequency.value=110;low.connect(off.destination);fn(low);
    const full=await off.startRendering(),b=off.createBuffer(channels,n,RATE);
    for(let c=0;c<channels;c++){const a=full.getChannelData(c),q=b.getChannelData(c);q.set(a.subarray(0,n));if(loops)for(let i=n;i<a.length;i++)q[i-n]+=a[i];}
    return b;
  }
  const steps=()=>bake(3*made.EACH*made.SLOT,1,false,out=>{
    for(let i=0;i<3*made.EACH;i++)claws(out,i*made.SLOT+.002,[1,.88,1.11][i%3]*R(.96,1.04));
  });
  // The two quiet ones (creature-sounds.js).
  const buffer=l=>{const b=new AudioBuffer({numberOfChannels:l.length,length:l[0].length,sampleRate:RATE});l.forEach((a,c)=>b.getChannelData(c).set(a));return b;};
  const slowly=async g=>{for(;;){const q=g.next();if(q.done)return buffer(q.value);await new Promise(r=>setTimeout(r,8));}},quiet=async(i,g)=>{const l=await creatureQuiet.apart();return l?buffer(l[i]):slowly(g());}/* JERKS: a worker makes both */,skin=()=>quiet(0,creatureQuiet.skin),meal=()=>quiet(1,creatureQuiet.hold);
  // Forty copies of the one, each with its own speed, side and loudness, as on the samples' page, all the time equally near.
  // The last second runs over into the first: no seam.
  async function feet(){
    const n=12*RATE,m=RATE,off=new OfflineAudioContext(2,n+m,RATE),one=await off.decodeAudioData(Uint8Array.from(atob(SWARM_SOUND),c=>c.charCodeAt(0)).buffer);
    const rnd=dice(7);
    for(let i=0;i<40;i++){
      const s=off.createBufferSource(),g=off.createGain(),p=off.createStereoPanner();
      g.gain.value=.4*(i%8===0?1:.25+.35*rnd());const from=rnd()*7;s.playbackRate.value=.82+.42*rnd();p.pan.value=rnd()*1.8-.9;
      s.buffer=one;s.loop=true;s.connect(g).connect(p).connect(off.destination);s.start(0,from);
    }
    const full=await off.startRendering(),b=off.createBuffer(2,n,RATE);
    for(let c=0;c<2;c++){const a=full.getChannelData(c),q=b.getChannelData(c);q.set(a.subarray(0,n));for(let i=0;i<m;i++){const k=i/m*PI/2;q[i]=a[i]*sin(k)+a[n+i]*cos(k);}}
    return b;
  }
  async function make(){
    noise=new AudioBuffer({length:RATE*3,sampleRate:RATE});const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=random()*2-1;
    // One after another, a rest for the game between them.
    for(const [k,fn] of [['skin',skin],['meal',meal],['steps',steps],['feet',feet]]){try{made[k]=await fn();}catch(e){console.warn('no creature sound: '+k,e);}await new Promise(r=>setTimeout(r,60));}
    noise=null;
  }
  if(typeof OfflineAudioContext!=='undefined'&&typeof addEventListener==='function')addEventListener('load',()=>setTimeout(make,200));
  return made;
})();
// Original synthesized effects, including a low, slowly breathing cavern rumble.
const audio = (() => {
  let out=null, ears=null;// (what goes to the loudspeaker; record.js: the same as a stream)
  let ctx, bus, cavern, noise, muted=false, playing=false, loud=1, roar=null, taut=null, grind=null, gust=null;
  function start(){
    if(!window.AudioContext)return;
    if(ctx){ctx.resume();return;}
    ctx=new AudioContext();
    bus=ctx.createGain();
    bus.gain.value=0;
    // Whatever sounds together never clips: up to .8 of full scale untouched, above that rounded off.
    const soft=ctx.createWaveShaper(),low=ctx.createGain(),n=4097;low.gain.value=.25;
    soft.curve=Float32Array.from({length:n},(_,i)=>{const x=8*i/(n-1)-4,a=Math.abs(x);return a<.8?x:Math.sign(x)*(.8+.19*Math.tanh((a-.8)/.19));});
    bus.connect(low).connect(soft).connect(ctx.destination);out=soft;
    noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    source.buffer=noise;source.loop=true;
    filter.type='lowpass';filter.frequency.value=146;
    const lfo=ctx.createOscillator(),amount=ctx.createGain();
    amount.gain.value=48;lfo.frequency.value=.107;
    lfo.connect(amount).connect(filter.frequency);lfo.start();
    cavern=ctx.createGain();source.connect(filter).connect(cavern).connect(bus);source.start();// NIGHTSOUND: cavern: how much of the cavern's rumble there is (1)
  }
  function enabled(on){
    playing=on;
    if(ctx)bus.gain.setTargetAtTime(on&&!muted?.32*loud:0,ctx.currentTime,.02);
  }
  // All of it softer, 0..1 (autoplay at 2x and 4x: auto-climb.js).
  function soften(k){if(k===loud)return;loud=k;enabled(playing);}
  function toggle(){muted=!muted;enabled(playing);return muted;}
  function sound(freq,vol,duration,delay=0,end=0){
    if(!ctx||!playing||muted)return;
    const start=ctx.currentTime+delay,g=ctx.createGain();
    let src;
    if(end){
      src=ctx.createOscillator();
      src.frequency.setValueAtTime(freq,start);
      src.frequency.exponentialRampToValueAtTime(end,start+duration);
      src.connect(g);
    }else{
      const filter=ctx.createBiquadFilter();
      filter.type='lowpass';filter.frequency.value=freq;
      src=ctx.createBufferSource();src.buffer=noise;
      src.connect(filter).connect(g);
    }
    g.gain.setValueAtTime(0,start);
    g.gain.linearRampToValueAtTime(vol,start+.003);
    g.gain.exponentialRampToValueAtTime(.0001,start+duration);
    g.connect(bus);src.start(start,end?0:Math.random());src.stop(start+duration);
  }
  // The flamethrower's roar: looped noise through a low body and a hissing band, with a fast
  // flutter, faded in and out so it never clicks. Starting it also plays the ignition whoosh.
  function flame(on){
    if(!on){
      if(!roar)return;
      const {src,env,lfo}=roar,t=ctx.currentTime;roar=null;
      env.gain.cancelScheduledValues(t);env.gain.setValueAtTime(env.gain.value,t);
      env.gain.linearRampToValueAtTime(0,t+.09);src.stop(t+.12);lfo.stop(t+.12);
      return;
    }
    if(roar||!ctx||!playing||muted)return;
    const t=ctx.currentTime,src=ctx.createBufferSource(),low=ctx.createBiquadFilter(),hiss=ctx.createBiquadFilter();
    const flutter=ctx.createGain(),env=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain();
    src.buffer=noise;src.loop=true;
    low.type='lowpass';low.frequency.value=420;hiss.type='bandpass';hiss.frequency.value=1900;hiss.Q.value=.7;
    flutter.gain.value=.8;lfo.frequency.value=13;depth.gain.value=.2;lfo.connect(depth).connect(flutter.gain);
    const hissLevel=ctx.createGain();hissLevel.gain.value=.22;
    src.connect(low).connect(flutter);src.connect(hiss).connect(hissLevel).connect(flutter);
    flutter.connect(env).connect(bus);
    env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.9,t+.12);
    src.start(t,Math.random()*2);lfo.start(t);
    roar={src,env,lfo};
    // Ignition: a rising rush of noise.
    const w=ctx.createBufferSource(),wf=ctx.createBiquadFilter(),wg=ctx.createGain();
    w.buffer=noise;wf.type='lowpass';wf.frequency.setValueAtTime(260,t);wf.frequency.exponentialRampToValueAtTime(3400,t+.22);
    wg.gain.setValueAtTime(0,t);wg.gain.linearRampToValueAtTime(.7,t+.03);wg.gain.exponentialRampToValueAtTime(.0001,t+.32);
    w.connect(wf).connect(wg).connect(bus);w.start(t,Math.random());w.stop(t+.33);
  }
  // The grapple reeling in: a narrow band of noise over a rising saw hum, fluttering fast, faded in
  // and out like the roar.
  function whirr(on){
    if(!on){
      if(!taut)return;
      const {src,osc,lfo,env}=taut,t=ctx.currentTime;taut=null;
      env.gain.cancelScheduledValues(t);env.gain.setValueAtTime(env.gain.value,t);
      env.gain.linearRampToValueAtTime(0,t+.06);src.stop(t+.08);osc.stop(t+.08);lfo.stop(t+.08);
      return;
    }
    if(taut||!ctx||!playing||muted)return;
    const t=ctx.currentTime,src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),osc=ctx.createOscillator(),tone=ctx.createBiquadFilter();
    const hum=ctx.createGain(),flutter=ctx.createGain(),env=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain();
    src.buffer=noise;src.loop=true;band.type='bandpass';band.frequency.value=1150;band.Q.value=3;
    osc.type='sawtooth';osc.frequency.setValueAtTime(70,t);osc.frequency.linearRampToValueAtTime(140,t+.6);
    tone.type='lowpass';tone.frequency.value=650;hum.gain.value=.16;
    flutter.gain.value=.75;lfo.frequency.value=31;depth.gain.value=.25;lfo.connect(depth).connect(flutter.gain);
    src.connect(band).connect(flutter);osc.connect(tone).connect(hum).connect(flutter);
    flutter.connect(env).connect(bus);
    env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(.8,t+.05);
    src.start(t,Math.random()*2);osc.start(t);lfo.start(t);
    taut={src,osc,lfo,env};
  }
  // The slide's rock scrape: looped noise through a gritty band and a low rumble, with a slow wobble.
  // level 0..1 follows the slide speed; every change is a short glide, and 0 fades it out and stops it,
  // so it never clicks. Called every frame while playing; 0 on pause, death, win and reset.
  function scrape(level){
    const on=level>0&&ctx&&playing&&!muted;
    if(!on){
      if(!grind)return;
      const {src,lfo,env}=grind,t=ctx.currentTime;grind=null;
      env.gain.cancelScheduledValues(t);env.gain.setValueAtTime(env.gain.value,t);
      env.gain.linearRampToValueAtTime(0,t+.08);src.stop(t+.1);lfo.stop(t+.1);
      return;
    }
    const t=ctx.currentTime;
    if(!grind){
      const src=ctx.createBufferSource(),grit=ctx.createBiquadFilter(),low=ctx.createBiquadFilter(),env=ctx.createGain();
      const lfo=ctx.createOscillator(),depth=ctx.createGain(),wob=ctx.createGain(),lowLevel=ctx.createGain();
      src.buffer=noise;src.loop=true;src.playbackRate.value=.8;
      grit.type='bandpass';grit.Q.value=1.1;grit.frequency.value=900;
      low.type='lowpass';low.frequency.value=220;lowLevel.gain.value=.9;
      wob.gain.value=.85;lfo.frequency.value=7;depth.gain.value=.15;lfo.connect(depth).connect(wob.gain);
      src.connect(grit).connect(wob);src.connect(low).connect(lowLevel).connect(wob);
      wob.connect(env).connect(bus);
      env.gain.setValueAtTime(0,t);
      src.start(t,Math.random()*2);lfo.start(t);
      grind={src,grit,env,lfo};
    }
    const {src,grit,env}=grind;
    env.gain.setTargetAtTime(.55*level,t,.04);
    grit.frequency.setTargetAtTime(600+1400*level,t,.06);
    src.playbackRate.setTargetAtTime(.7+.5*level,t,.06);
  }
  // The glider's wind: looped noise through a rushing band and a low body, with a cloth flutter on the
  // level, faster and brighter with the speed. level 0..1 (how open the cloth is and how fast), pitch
  // 0..1 (the speed). Every change is a short glide; 0 fades it out and stops it, so it never clicks.
  function wind(level,pitch=0){
    const on=level>0&&ctx&&playing&&!muted;
    if(!on){
      if(!gust)return;
      const {src,lfo,env}=gust,t=ctx.currentTime;gust=null;
      env.gain.cancelScheduledValues(t);env.gain.setValueAtTime(env.gain.value,t);
      env.gain.linearRampToValueAtTime(0,t+.12);src.stop(t+.15);lfo.stop(t+.15);
      return;
    }
    const t=ctx.currentTime;
    if(!gust){
      const src=ctx.createBufferSource(),rush=ctx.createBiquadFilter(),low=ctx.createBiquadFilter(),env=ctx.createGain();
      const lfo=ctx.createOscillator(),depth=ctx.createGain(),flap=ctx.createGain(),lowLevel=ctx.createGain();
      src.buffer=noise;src.loop=true;
      rush.type='bandpass';rush.Q.value=.7;rush.frequency.value=700;
      low.type='lowpass';low.frequency.value=180;lowLevel.gain.value=.7;
      flap.gain.value=.75;lfo.type='square';lfo.frequency.value=9;depth.gain.value=.25;lfo.connect(depth).connect(flap.gain);
      src.connect(rush).connect(flap);src.connect(low).connect(lowLevel).connect(flap);
      flap.connect(env).connect(bus);
      env.gain.setValueAtTime(0,t);
      src.start(t,Math.random()*2);lfo.start(t);
      gust={src,rush,env,lfo};
    }
    const {src,rush,env,lfo}=gust;
    env.gain.setTargetAtTime(.42*level,t,.05);
    rush.frequency.setTargetAtTime(450+1500*pitch,t,.1);
    src.playbackRate.setTargetAtTime(.75+.5*pitch,t,.1);
    lfo.frequency.setTargetAtTime(7+12*pitch,t,.1);
  }
  // The sinking wall's grinding (sinkwall.js): looped noise through a low rumble and a dull grit band,
  // juddering slowly as the slabs catch and let go. level 0..1 follows how near the panels are; 0 fades
  // it out and stops it, so it never clicks.
  let sinkLoop=null;
  function sinkGrind(level){
    const on=level>.01&&ctx&&playing&&!muted;
    if(!on){
      if(!sinkLoop)return;
      const {src,lfo,env}=sinkLoop,t=ctx.currentTime;sinkLoop=null;
      env.gain.cancelScheduledValues(t);env.gain.setValueAtTime(env.gain.value,t);
      env.gain.linearRampToValueAtTime(0,t+.15);src.stop(t+.18);lfo.stop(t+.18);
      return;
    }
    const t=ctx.currentTime;
    if(!sinkLoop){
      const src=ctx.createBufferSource(),low=ctx.createBiquadFilter(),grit=ctx.createBiquadFilter(),env=ctx.createGain();
      const lfo=ctx.createOscillator(),depth=ctx.createGain(),jud=ctx.createGain(),gritLevel=ctx.createGain();
      src.buffer=noise;src.loop=true;src.playbackRate.value=.55;
      low.type='lowpass';low.frequency.value=110;grit.type='bandpass';grit.Q.value=1.4;grit.frequency.value=420;gritLevel.gain.value=.35;
      jud.gain.value=.75;lfo.type='triangle';lfo.frequency.value=2.3;depth.gain.value=.25;lfo.connect(depth).connect(jud.gain);
      src.connect(low).connect(jud);src.connect(grit).connect(gritLevel).connect(jud);
      jud.connect(env).connect(bus);
      env.gain.setValueAtTime(0,t);
      src.start(t,Math.random()*2);lfo.start(t);
      sinkLoop={src,env,lfo};
    }
    sinkLoop.env.gain.setTargetAtTime(.8*level,t,.08);
  }
  // The two pickaxes' scrape down the stone (climb.js): running grit (assets/slide-loop.js, chosen by the owner in docs/concepts/slide-sounds), an endless take: the faster,
  // the louder, the brighter and the quicker. level 0..1; 0 stops it. Without the take: noise through a band, as before.
  let climbLoop=null,slideMade=null;
  function slideTake(){
    if(!slideMade&&typeof SLIDE_LOOPS!=='undefined'){
      const b=atob(SLIDE_LOOPS.L4),x=(slideMade=ctx.createBuffer(1,b.length,24000)).getChannelData(0);
      for(let i=0;i<x.length;i++){const v=b.charCodeAt(i)/127.5-1;x[i]=(v<0?-1:1)*(Math.pow(256,Math.abs(v))-1)/255;}
    }
    return slideMade;
  }
  function climbScrape(level,carried){
    if(!ctx||!playing||muted)level=0;
    if(!(level>.01)){
      if(!climbLoop)return;
      // (The slide is over, the grit it has loosened runs on for a moment; at a pause it is silent at once.)
      const {src,env,band,take}=climbLoop,t=ctx.currentTime,on=take&&playing&&!muted;climbLoop=null;
      env.gain.cancelScheduledValues(t);env.gain.setValueAtTime(env.gain.value,t);
      if(on){env.gain.setTargetAtTime(0,t+.05,.24);band.frequency.setTargetAtTime(3200,t,.2);src.stop(t+1.4);}else{env.gain.linearRampToValueAtTime(0,t+.08);src.stop(t+.1);}
      return;
    }
    const t=ctx.currentTime,k=Math.min(1,level);
    if(!climbLoop){
      const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),env=ctx.createGain(),take=slideTake();
      src.buffer=take||noise;src.loop=true;
      if(take){band.type='lowpass';band.frequency.value=1800+9000*k;src.playbackRate.value=.84+.3*k;}else{band.type='bandpass';band.frequency.value=2900;band.Q.value=1.4;}
      src.connect(band).connect(env).connect(bus);env.gain.setValueAtTime(0,t);src.start(t,Math.random()*(take?take.duration:2));
      climbLoop={src,env,band,take};
    }
    const {src,env,band,take}=climbLoop;
    if(!take){env.gain.setTargetAtTime(1.1*k,t,.03);return;}
    // (A light grip that creeps is heard too: .12 of the speed is .4 of the sound. carried: on the giant, over his voice.)
    env.gain.setTargetAtTime((carried?2.7:1.6)*Math.pow(k,.7),t,.04);band.frequency.setTargetAtTime(1800+9000*k,t,.06);src.playbackRate.setTargetAtTime(.84+.3*k,t,.08);
  }
  // ---------- the creatures (creatureMade) ----------
  // A loop of one of them: level, and more for its filter. At 0 it ends within .15 s; asked for no more (the game stands
  // still: Tab, Esc) it falls silent by itself soon after.
  function looped(name,gain,type,tune,from){
    let l=null;
    return (level,more=0)=>{
      if(!(level>.004)||!creatureMade[name]||!ctx||!playing||muted){
        if(!l)return;
        const t=ctx.currentTime,g=l.env.gain;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.03);l.src.stop(t+.3);l=null;return;
      }
      const t=ctx.currentTime;
      if(!l){
        const src=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),env=ctx.createGain();
        src.buffer=creatureMade[name];src.loop=true;tone.type=type;env.gain.setValueAtTime(0,t);tune(tone,more,t,.001);
        src.connect(tone).connect(env).connect(bus);src.start(t,from()*src.buffer.duration);l={src,tone,env,at:-1,level:0,more};
      }
      if(t-l.at<.08&&Math.abs(level-l.level)<.03&&Math.abs(more-l.more)<.03)return;
      const g=l.env.gain;g.cancelScheduledValues(t);g.setTargetAtTime(gain*level,t,.05);g.setTargetAtTime(0,t+.25,.03);
      if(more!==l.more)tune(l.tone,more,t,.1);
      l.at=t;l.level=level;l.more=more;
    };
  }
  // A gun's shot, of: turretSound, gunSound.gun or gunSound.rifle; v: how near. One buffer each kind, made for this card when it is first played.
  const barks=new Map();
  // pan: -1 left .. 1 right; wait: s until then, less than 0: it is on already, so far into it.
  function bark(of,v=1,pan=0,wait=0){
    if(!ctx||!playing||muted||v<.01)return;
    const x=of.shot(of.next(creatureMade.random())),s=ctx.createBufferSource(),g=ctx.createGain();let to=g;
    if(!barks.has(x)){const b=ctx.createBuffer(1,x.length,of.RATE);b.getChannelData(0).set(x);barks.set(x,b);}
    s.buffer=barks.get(x);g.gain.value=v;s.connect(g);if(pan){to=ctx.createStereoPanner();to.pan.value=pan;g.connect(to);}to.connect(bus);
    if(wait)s.start(ctx.currentTime+Math.max(0,wait),Math.max(0,-wait));else s.start();
  }
  // A sound for both ears, [left, right] at so many samples a second (revolver.js); v: how loud, wait: s until then; pitch: so much faster; from: so far into it (s) it begins. Gives back what breaks it off.
  const pairs=new Map();
  function pair(x,rate,{v=1,wait=0,pitch=1,from=0}={}){
    if(!ctx||!playing||muted)return;
    if(!pairs.has(x)){const n=x[0]===x[1]?1:2,b=ctx.createBuffer(n,x[0].length,rate);for(let i=0;i<n;i++)b.getChannelData(i).set(x[i]);pairs.set(x,b);}
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=pairs.get(x);g.gain.value=v;if(pitch!==1)s.playbackRate.value=pitch;const t=ctx.currentTime+wait;if(from){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);}s.connect(g).connect(bus);s.start(t,from);return ()=>{if(from)g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setTargetAtTime(0,ctx.currentTime,.004);};
  }
  // The swarm's wet feet, level 0..1; muffle 0..1: far off, or heard through a shield. stageSea: STAGE 1's ocean (stage.js);
  // stageCrawl: the bugs on a safe room; crowd: those walking near you.
  const FEET=1.35,MEAL=1.8,STEP=1.35;// against the game's own sounds: the table in tests/sound-tests.js
  const wetFeet=()=>looped('feet',FEET,'lowpass',(f,m,t,s)=>f.frequency.setTargetAtTime(9000*Math.pow(.08,m),t,s),creatureMade.random);
  const crowd=wetFeet();
  // They eat you: one loop, n of them on you (latch.js, every step).
  const mouth=looped('meal',MEAL,'lowshelf',(f,db,t,s)=>{f.frequency.value=300;f.gain.setTargetAtTime(db,t,s);},()=>0);
  let eaters=0;
  function eat(n){const m=creatureEar.meal(n);eaters=n;mouth(m.v,m.close);}
  // One step of a leg (any number), v 0..1, swarm: with the claws of a swarm, and the cave's answer: two short echoes, duller each time. At most VOICES at once.
  const VOICES=20;let cave=null,busy=[];
  function creatureStep(v,pan,leg,swarm){
    const from=swarm?creatureMade.steps:creatureMade.skin;if(!from||!ctx||!playing||muted)return;
    const t=ctx.currentTime,{random,SLOT}=creatureMade,EACH=swarm?creatureMade.EACH:creatureQuiet.EACH;
    while(busy.length&&busy[0]<t)busy.shift();
    if(busy.length>=VOICES)return;
    if(!cave){
      cave=ctx.createGain();cave.gain.value=STEP;cave.connect(bus);
      for(const [s,side] of [[.043,-.6],[.071,.6]]){
        const d=ctx.createDelay(.2),f=ctx.createBiquadFilter(),g=ctx.createGain(),b=ctx.createGain(),p=ctx.createStereoPanner();
        d.delayTime.value=s;f.type='lowpass';f.frequency.value=2400;g.gain.value=.1;b.gain.value=.42;p.pan.value=side;
        cave.connect(d).connect(f).connect(p).connect(g).connect(bus);f.connect(b).connect(d);
      }
    }
    const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner(),r=.95+.1*random();
    s.buffer=from;s.playbackRate.value=r;g.gain.value=v;p.pan.value=pan;s.connect(g).connect(p).connect(cave);
    s.start(t,(leg%3+3*(random()*EACH|0))*SLOT,SLOT);busy.push(t+.25/r);
  }
  // The feet of a room's creatures. step(): a leg of creature c landed at (dx, dy, dz) from you, who look along yaw; hear(dt) each step of the game (shut: through a shield, so none by itself); hush() at a reset.
  function creatureFeet(){
    const ear=creatureEar.ear();let t=0,shut=false;
    return {ear,
      step(c,leg,dx,dy,dz,yaw){const d=Math.hypot(dx,dy,dz),v=ear.land(d,t,c);if(v>.01&&!shut)creatureStep(v,creatureEar.pan(dx,dz,yaw,d),leg,ear.level(t)>0);},
      hear(dt,through=false){t+=dt;shut=through;const s=ear.level(t);crowd(s,shut?.85:.8*ear.far);},
      hush(){ear.clear();crowd(0);}};
  }
  // ---------- the drill (drill-art.js) ----------
  // Two loops, worked out once (drillReady: about 60 ms): chug, the engine, and grit, the rock under the teeth, both lower than the
  // creatures' claws (2 to 6 kHz). drillEngine, each step: power 0..1 (less: slower, softer), d: m to the machine (farther: softer,
  // duller), pan -1..1, eats: 0 once there is no rock left; asked no more (Tab, Esc) it falls silent by itself. drillStart: it catches, and its head bites; drillStop: it
  // dies; drillThrough: the last rock falls out.
  const drill=(()=>{
    const RATE=24000,N=3*RATE,ENGINE=.18,{sin,exp,min,max,pow,tanh,random,PI}=Math;let made=null,l=null;
    const near=d=>1/(1+pow(max(0,d-1.5)/6,1.5)),dull=d=>4200*pow(.12,min(1,max(0,d-3)/22));
    function drillReady(){
      if(made)return;
      const chug=new Float32Array(N),grit=new Float32Array(N),env=new Float32Array(N);
      // Twelve strokes a second, no two alike; a hum of gears under them.
      for(let b=0;b<36;b++){
        const v=[1,.7,.88,.62][b%4]*(.88+.24*random()),f=114+6*random();let low=0;
        for(let i=0,n=b*N/36|0;i<RATE*.2;i++){const t=i/RATE;low+=(random()*2-1-low)*.22;chug[(n+i)%N]+=v*(.6*tanh(2.4*sin(2*PI*(f*t+.8*(1-exp(-t*45)))))*exp(-t*24)*min(1,t*900)+1.1*low*exp(-t*38)+.16*sin(2*PI*640*t)*exp(-t*60));}
      }
      for(let i=0;i<N;i++){const t=i/RATE;chug[i]+=(.06*sin(2*PI*276*t)+.035*sin(2*PI*552*t+1)+.02*sin(2*PI*829*t))*(.8+.2*sin(2*PI*4*t));}
      // Noise in three bands, each breaking in its own bursts. (Twice round, so that it closes.)
      for(const [f,q,v,n,s] of [[430,.35,1.1,20,.09],[1150,.3,.8,34,.05],[2300,.4,.24,48,.022]]){
        env.fill(.3);for(let k=0;k<n;k++){const a=.35+random()*.95,at=random()*N|0;for(let i=0;i<RATE*s*5;i++)env[(at+i)%N]+=a*exp(-i/RATE/s);}
        const w=2*sin(PI*f/RATE);let lo=0,bp=0;for(let i=0;i<2*N;i++){const x=random()*2-1;lo+=w*bp;bp+=w*(x-lo-q*2*bp);if(i>=N)grit[i-N]+=v*bp*env[i-N];}
      }
      made={chug,grit};
    }
    function drillEngine(power,d=0,pan=0,eats=1){
      if(!(power>.01)||!made||!ctx||!playing||muted){
        if(!l)return;
        const t=ctx.currentTime,g=l.env.gain;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.05);l.chug.stop(t+.4);l.grit.stop(t+.4);l=null;return;
      }
      const t=ctx.currentTime;
      if(!l){
        const loop=k=>{if(!made[k].getChannelData){const b=ctx.createBuffer(1,N,RATE);b.getChannelData(0).set(made[k]);made[k]=b;}const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=made[k];s.loop=true;s.connect(g);s.level=g;return s;};
        const chug=loop('chug'),grit=loop('grit'),tone=ctx.createBiquadFilter(),env=ctx.createGain(),side=ctx.createStereoPanner();
        tone.type='lowpass';tone.frequency.value=dull(d);for(const [q,v] of [[env.gain,0],[chug.level.gain,0],[grit.level.gain,0],[chug.playbackRate,.42],[side.pan,.8*pan]])q.setValueAtTime(v,t);
        chug.level.connect(tone);grit.level.connect(tone);tone.connect(env).connect(side).connect(bus);chug.start(t);grit.start(t,random()*2);
        l={chug,grit,tone,env,side,at:-1};
      }
      if(t-l.at<.03)return;
      const g=l.env.gain;if(l.at>=0)g.cancelScheduledValues(t);l.at=t;g.setTargetAtTime(ENGINE*near(d),t,.05);g.setTargetAtTime(0,t+.25,.04);
      l.chug.playbackRate.setTargetAtTime(.42+.58*power,t,.04);l.chug.level.gain.setTargetAtTime(.35+.65*power,t,.04);
      l.grit.playbackRate.setTargetAtTime(.7+.3*power,t,.04);l.grit.level.gain.setTargetAtTime(power*power*eats,t,.05);
      l.tone.frequency.setTargetAtTime(dull(d),t,.1);l.side.pan.setTargetAtTime(.8*pan,t,.05);
    }
    return {drillReady,drillEngine,
      drillStart(d=0){const v=.75*near(d);sound(130,.34*v,.7,.05,310);sound(520,.5*v,.12,.3);sound(170,.4*v,.14,.3,80);sound(560,.55*v,.12,.56);sound(180,.45*v,.14,.56,80);sound(2300,.3*v,.07,.95);sound(620,.4*v,.24,.95,380);},
      drillStop(d=0){const v=.8*near(d);[0,.24,.55,.95].forEach((t,i)=>{sound(420-50*i,(.5-.09*i)*v,.13,t);sound(150-10*i,(.36-.06*i)*v,.15,t,70);});sound(4200,.1*v,1.1,1.1);sound(1150,.22*v,.3,1.45,900);sound(2100,.2*v,.05,1.45);},
      drillThrough(d=0){const v=.85*near(d);sound(3400,.6*v,.12);sound(480,.9*v,.9);sound(105,.8*v,1.2,.02,36);sound(1300,.5*v,1.1,.12);sound(260,.7*v,1.8,.25);for(let i=0;i<9;i++)sound(1500+(i*733)%2300,.2*v,.07,.3+i*.13);sound(700,.24*v,2.6,.7);}};
  })();
  // waits: started, but the browser holds the sound back until a key or a click.
  // NIGHTSOUND: where a long sound that mixes itself goes in (night-sound.js); null while nothing is to be heard.
  const tap=()=>ctx&&playing&&!muted?{ctx,bus,cavern}:null;
  // All one hears, as a stream, for the recorder (record.js).
  function ear(){if(!ctx)return null;if(!ears){ears=ctx.createMediaStreamDestination();out.connect(ears);}return ears.stream;}
  return {start,enabled,soften,toggle,ear,tap,get waits(){return !!ctx&&ctx.state==='suspended';},sinkGrind,climbScrape,stageSea:wetFeet(),stageCrawl:wetFeet(),eat,creatureFeet,...drill,
    // For checks: how many eat you, steps sounding.
    creatures:()=>({eaters,steps:ctx?busy.filter(t=>t>ctx.currentTime).length:0}),
    // ---------- the worm in the rock (worm.js) ----------
    // worms() works its sounds out once (plain arithmetic, about .1 s), at the making of a room, and gives {dig, hear, say, hush};
    // x, y, z: from your middle, m. dig, each step for each worm in the rock: two loops, calm and rush, mixed by its speed v (m/s)
    // and by hunt; none at 0, asked no more (Tab, Esc) it falls silent by itself. hear(dt), each step: ends those that are out of
    // the rock. say(event): one of SAYS, else nothing. hush() at a reset. Dry and small on purpose: loudness in tests/worm-sound-tests.js.
    worms:(()=>{
      const RATE=24000,{sin,cos,exp,tan,PI,pow,min,max,round,hypot}=Math,TWO=2*PI;let made=null,seed=5;
      const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
      // Three bricks; each adds itself into o at t s and wraps at the end. rub: noise round f Hz gliding to `to`, a s up, d s down;
      // rough 0..1: how much it catches, grab times a second.
      function rub(o,t,f,to,v,a,d,rough=0,grab=200,q=.8){
        const n=round((a+d)*RATE),up=a*RATE,k=1/q,env=i=>i<up?pow(sin(PI/2*i/up),2):i<n?pow(cos(PI/2*(i-up)/(n-up)),3):0;
        let s1=0,s2=0,c1=0,c2=0,c3=0,cut=0,y=0,want=1,now=1,e=0,de=0;
        for(let i=0,j=round(t*RATE)%o.length;i<n;i++){
          if(i%16===0){const h=f*pow(to/f,i/n),g=tan(PI*h/RATE);cut=1-exp(-TWO*2*h/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;e=env(i);de=(env(i+16)-e)/16;}
          if(rough&&rnd()<grab/RATE)want=1-rough+rough*2.4*pow(rnd(),2);
          now+=(want-now)*.024;const x=rnd()*2-1-s2,b=c1*s1+c2*x,l=s2+c2*s1+c3*x;s1=2*b-s1;s2=2*l-s2;y+=(b*k-y)*cut;
          o[j]+=y*v*now*e;e+=de;if(++j===o.length)j=0;
        }
      }
      // A knock: a small hard thing at f Hz and uneven tones over it, gone after d s.
      function knock(o,t,f,v,d,a=.002){
        for(const [m,l] of [[1,1],[1.41,.55],[1.87,.4],[2.6,.2]]){
          const w=TWO*f*(m>1?m*R(.93,1.07):1)/RATE,n=round((a+d/m)*RATE),up=a*RATE,from=R(0,TWO),at=round(t*RATE);
          for(let i=0;i<n;i++)o[(at+i)%o.length]+=sin(from+w*i)*l*v*(i<up?pow(sin(PI/2*i/up),2):1)*(exp(-6*i/n)-exp(-6));
        }
      }
      // n little stones fall within s seconds, most at the start; one in three hops on. A crack in the rock.
      function stones(o,t,n,s,v){
        for(let i=0;i<n;i++){let u=t+s*pow(rnd(),1.4),l=v*R(.25,1),gap=R(.025,.055);const f=760*pow(2.5,rnd());
          for(let k=rnd()<.33?3:1;k>0;k--){knock(o,u,f*R(.95,1.05),.3*l,R(.018,.035),.003);rub(o,u,f,f,1.6*l,.003,R(.014,.028),0,0,2.2);u+=gap;gap*=.68;l*=.5;}}
      }
      const crack=(o,t,f,v)=>{rub(o,t,1.7*f,f,1.5*v,.002,R(.028,.045),0,0,1.1);knock(o,t,f*.8,.45*v,.035,.0015);};
      // It digs in strokes: a push that grinds, grit in it, stones that fall after it. every: s between them, a, d: how long one is.
      function strokes(o,every,a,d,f,grit,fall,bed){
        const S=o.length/RATE;for(let t=0;t<S-.1;t+=.5)rub(o,t,f*.9,f,bed,.5,.5,.6,120);
        for(let t=0;t<S-every*.6;t+=every*R(.78,1.22)){
          const v=R(.75,1),p=R(.88,1.14);rub(o,t,f*p,1.4*f*p,v,a*R(.8,1.2),d*R(.8,1.2),.7,170);
          for(let i=0;i<grit;i++){const h=R(620,1700);rub(o,t+(a+d)*(rnd()+rnd())/2,h,.8*h,1.3*v*R(.3,1),.002,R(.01,.024),0,0,1.8);}
          stones(o,t+a+.5*d,rnd()*(fall+1)|0,.3,.8*v);
        }
      }
      // name: seconds, how loud (its rms), what. SAYS: seconds, how many different ones, how loud (the rms of its loudest 50 ms), what.
      const LOOPS={calm:[7,.06,o=>strokes(o,.5,.15,.22,560,7,3,.25)],rush:[5,.066,o=>strokes(o,.2,.05,.11,600,5,2,.3)]};
      const SAYS={
        notice:[.7,2,.09,o=>{rub(o,.01,290,560,1,.13,.13,.85);stones(o,.2,4,.25,.9);}],
        // Cracks that come faster and faster until it breaks out, .75 s.
        swell:[.85,3,.09,o=>{rub(o,0,230,430,.4,.62,.13,.6,90);for(let t=.012,gap=.15;t<.735;t+=gap*R(.95,1.05),gap*=.83)crack(o,t,R(480,600)*(1+.5*t),t<.1?1:.5+.7*t);}],
        // Low, so that open is heard through it.
        leap:[.9,3,.12,o=>{rub(o,0,560,280,1.1,.006,.17,.6);for(let i=0;i<5;i++)crack(o,.075*rnd(),R(380,560),.8);rub(o,.05,430,620,.5,.08,.16);stones(o,.12,7,.45,.4);}],
        open:[.3,2,.075,o=>{knock(o,.002,1600,1,.045);knock(o,.05,2050,.9,.055);rub(o,.02,1800,2500,1,.05,.14,0,0,1.6);}],
        bounce:[.25,3,.105,o=>{knock(o,.001,235*R(.94,1.06),1,.11);rub(o,0,420,270,1,.002,.045);}],
        bite:[.4,2,.115,o=>{crack(o,.001,640,1);crack(o,.05,540,.8);knock(o,.004,165,.7,.09,.006);rub(o,.05,330,260,.8,.03,.14,.6);}],
        miss:[.4,2,.075,o=>{rub(o,0,400,760,1,.11,.17,.15,40);}],
        dive:[1.1,3,.1,o=>{rub(o,0,500,270,1.1,.01,.15,.7);crack(o,.004,430,.7);for(let i=0;i<3;i++)rub(o,.13+.13*i,380,480,.6-.15*i,.04,.09,.85);stones(o,.1,9,.7,.6);}],
        // It drops; what bursts then is the pop (burst.js).
        die:[.5,2,.1,o=>{knock(o,.002,175,.8,.1,.006);rub(o,0,340,240,.9,.006,.09);rub(o,.12,620,900,.6,.05,.1,.85,300);}],
        come:[1,2,.12,o=>{crack(o,.002,430,.7);crack(o,.17,480,.8);crack(o,.28,540,1);rub(o,.26,420,300,.8,.01,.15,.7);stones(o,.32,8,.55,.7);}]
      };
      // Nothing under 110 Hz; the level; in a loop no stone far louder than the rest. Round twice: a loop has no seam.
      function finish(o,v,loop){
        const w=TWO*110/RATE,al=sin(w)/1.414,c=cos(w),a0=1+al,b0=(1+c)/2/a0,a1=-2*c/a0,a2=(1-al)/a0,n=o.length,m=RATE*.05,from=o.slice();let x1=0,x2=0,y1=0,y2=0,p=0,top=0;
        for(let i=loop?0:n;i<2*n;i++){const x=from[i%n],y=b0*(x-2*x1+x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;if(i>=n)o[i-n]=y;}
        for(let i=0;i<n;i++){p+=o[i]*o[i];if(i>=m&&!loop)p-=o[i-m]*o[i-m];top=loop?p/n*m:max(top,p);}
        const k=v/Math.sqrt(top/m);for(let i=0;i<n;i++){o[i]*=k;if(loop)o[i]/=1+Math.abs(o[i])/(6*v);}return o;
      }
      function make(){
        const one=(s,v,fn,loop)=>{const o=new Float32Array(round(s*RATE));fn(o);return finish(o,v,loop);};made={};
        for(const k in LOOPS){const [s,v,fn]=LOOPS[k];made[k]=[one(s,v,fn,true)];}
        for(const k in SAYS){const [s,n,v,fn]=SAYS[k];made[k]=Array.from({length:n},()=>one(s,v,fn));}
      }
      // How loud and how dull d m off (behind you a little duller); left or right.
      const near=d=>1/(1+pow(max(0,d-1)/7,1.2))*max(0,min(1,(40-d)/12)),side=(x,z,yaw,d)=>.85*creatureEar.pan(x,z,yaw,d);
      const tone=(x,z,yaw,d)=>5300*pow(.18,min(1,max(0,d-2)/16))*(1-.5*max(0,min(1,(x*sin(yaw)+z*cos(yaw))/(d+.5))));
      return ()=>{
        if(!made)make();
        const dug=new Map(),last={};let out=null,buffers=null,t=0;
        function on(){
          if(!ctx||!playing||muted)return false;
          if(!buffers){buffers={};for(const k in made)buffers[k]=made[k].map(a=>{const b=ctx.createBuffer(1,a.length,RATE);b.getChannelData(0).set(a);return b;});}
          if(!out){out=ctx.createGain();out.gain.value=1;out.connect(bus);}
          return true;
        }
        const chain=(f,v,pan,now)=>{const c={tone:ctx.createBiquadFilter(),env:ctx.createGain(),side:ctx.createStereoPanner()};c.tone.type='lowpass';c.tone.Q.value=-3;c.tone.frequency.setValueAtTime(f,now);c.env.gain.setValueAtTime(v,now);c.side.pan.setValueAtTime(pan,now);c.tone.connect(c.env).connect(c.side).connect(out);return c;};
        function end(id){
          const l=dug.get(id);if(!l)return;dug.delete(id);
          const now=ctx.currentTime,g=l.env.gain;g.cancelScheduledValues(now);g.setTargetAtTime(0,now,.04);for(const s of l.loops)s.stop(now+.3);
        }
        return {
          dig(id,x,y,z,yaw,v,hunt){
            const d=hypot(x,y,z),n=near(d);if(!(v>.02)||!(n>.002)||!on())return end(id);
            const now=ctx.currentTime,fast=max(0,min(1,(v-1.3)/2.1)),h=max(0,min(1,+hunt||0)),mix=PI/2*min(1,.6*fast+.4*h);let l=dug.get(id);
            const f=tone(x,z,yaw,d)*(1-.2*(1-h)),pan=side(x,z,yaw,d),level=n*pow(min(1,v/1.3),.7)*(.8+.1*fast+.1*h),pace=[.72+.28*min(1,v/1.3)+.12*fast,.84+.2*fast];
            if(!l){
              l=chain(f,0,pan,now);l.at=-1;l.own=R(.95,1.05);l.loops=['calm','rush'].map((k,i)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers[k][0];s.loop=true;s.playbackRate.setValueAtTime(pace[i]*l.own,now);
                g.gain.setValueAtTime(i?sin(mix):cos(mix),now);s.connect(g).connect(l.tone);s.level=g;s.start(now,rnd()*s.buffer.duration);return s;});dug.set(id,l);
            }
            l.t=t;if(now-l.at<.04)return;
            const g=l.env.gain;if(l.at>=0)g.cancelScheduledValues(now);l.at=now;g.setTargetAtTime(level,now,.05);g.setTargetAtTime(0,now+.25,.04);
            l.loops.forEach((s,i)=>{s.playbackRate.setTargetAtTime(pace[i]*l.own,now,.08);s.level.gain.setTargetAtTime(i?sin(mix):cos(mix),now,.08);});
            l.tone.frequency.setTargetAtTime(f,now,.06);l.side.pan.setTargetAtTime(pan,now,.05);
          },
          hear(dt){t+=dt;for(const [id,l] of dug)if(t-l.t>.06)end(id);},
          say(type,x,y,z,yaw){
            if(!SAYS[type]||!on())return;
            const d=hypot(x,y,z),n=near(d);if(n<.01)return;
            // (Never the same one twice in a row; swell and open keep their time.)
            const l=buffers[type],i=last[type]=((last[type]??-1)+1+(rnd()*(l.length-1)|0))%l.length,s=ctx.createBufferSource(),now=ctx.currentTime;
            s.buffer=l[i];s.playbackRate.value=type==='swell'||type==='open'?1:R(.95,1.06);s.connect(chain(tone(x,z,yaw,d),n,side(x,z,yaw,d),now).tone);s.start(now);
          },
          hush(){for(const id of [...dug.keys()])end(id);if(out){out.gain.setTargetAtTime(0,ctx.currentTime,.02);out=null;}}
        };
      };
    })(),
    // ---------- the man-eating flower ----------
    // flower(what, look, near 0..1, pan -1..1): wake, sniff, turn, draw (the warning), leap, miss, eat, gulp, chew, swallow, yawn, flinch, doze (flower-sound.js). At
    // most four at once: the farthest makes room; the same again within .06 s, no nearer, is the same one.
    flower:(()=>{
      const buffers={};let live=[];
      return (what,look,near=1,pan=0)=>{
        near=Math.min(1,+near||0);if(!ctx||!playing||muted||!(near>.01)||typeof flowerSound==='undefined')return;
        const q=flowerSound.next(what,look),now=ctx.currentTime;if(!q)return;
        live=live.filter(l=>l.end>now);if(live.some(l=>l.key===q.key&&now-l.at<.06&&l.near>=near))return;
        if(live.length>=4){const far=live.reduce((a,l)=>l.near<a.near?l:a);if(far.near>near)return;live.splice(live.indexOf(far),1);far.env.gain.setTargetAtTime(0,now,.004);far.src.stop(now+.03);}
        if(!buffers[q.which]){const x=q.samples(),b=buffers[q.which]=ctx.createBuffer(1,x.length,flowerSound.RATE);b.getChannelData(0).set(x);}
        const src=ctx.createBufferSource(),env=ctx.createGain(),side=ctx.createStereoPanner();
        src.buffer=buffers[q.which];env.gain.setValueAtTime(near,now);side.pan.value=.85*Math.max(-1,Math.min(1,+pan||0));src.connect(env).connect(side).connect(bus);src.start(now);
        live.push({key:q.key,near,env,src,at:now,end:now+q.long});
      };
    })(),
    // ---------- the big diamond ----------
    // diamond(what, look, near 0..1, pan -1..1): grip, grind, heave, sink, pop, stones, growl, rise, lift, set, lock, hum, beat (diamond-sound.js). At most eight at once: the
    // farthest makes room; the same again within .06 s, no nearer, is the same one.
    diamond:(()=>{
      const buffers={};let live=[];
      return (what,look,near=1,pan=0)=>{
        near=Math.min(1,+near||0);if(!ctx||!playing||muted||!(near>.01)||typeof diamondSound==='undefined')return;
        const q=diamondSound.next(what,look),now=ctx.currentTime;if(!q)return;
        live=live.filter(l=>l.end>now);if(live.some(l=>l.key===q.key&&now-l.at<.06&&l.near>=near))return;
        if(live.length>=8){const far=live.reduce((a,l)=>l.near<a.near?l:a);if(far.near>near)return;live.splice(live.indexOf(far),1);far.env.gain.setTargetAtTime(0,now,.004);far.src.stop(now+.03);}
        if(!buffers[q.which]){const x=q.samples(),b=buffers[q.which]=ctx.createBuffer(1,x.length,diamondSound.RATE);b.getChannelData(0).set(x);}
        const src=ctx.createBufferSource(),env=ctx.createGain(),side=ctx.createStereoPanner();
        src.buffer=buffers[q.which];env.gain.setValueAtTime(near,now);side.pan.value=.85*Math.max(-1,Math.min(1,+pan||0));src.connect(env).connect(side).connect(bus);src.start(now);
        live.push({key:q.key,near,env,src,at:now,end:now+q.long});
      };
    })(),
    // ---------- the parachute (chute-sound.js) ----------
    // chute(what, v): open, creak (v: how hard, 0..1), fold, each played as one source; chuteAir(level): the wind in it, 0 ends it.
    ...(()=>{
      const kept=new Map(),buffer=what=>{const x=chuteSound.next(what);let b=kept.get(x);if(!b){b=ctx.createBuffer(1,x.length,chuteSound.RATE);b.getChannelData(0).set(x);kept.set(x,b);}return b;};let air=null;
      return {
        chute(what,v=1){if(!ctx||!playing||muted||!(v>.05))return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer(what);g.gain.value=3*v;s.connect(g).connect(bus);s.start();},
        chuteAir(level){
          const t=ctx?ctx.currentTime:0;
          if(!(level>0)||!ctx||!playing||muted){if(air){air.g.gain.setTargetAtTime(0,t,.07);air.s.stop(t+.5);air=null;}return;}
          if(!air){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer('air');s.loop=true;g.gain.setValueAtTime(0,t);s.connect(g).connect(bus);s.start();air={s,g};}
          air.g.gain.setTargetAtTime(3*level,t,.12);
        }};
    })(),
    // ---------- the wind wall (wind-sound.js) ----------
    // windShove(v), windBack(v), windDies(), windWakes(): each played as one source; windAir(near, side, front): the wind itself, from where the wall is, 0 ends it.
    ...(()=>{
      const kept=new Map(),buffer=what=>{const x=windSound.next(what);let b=kept.get(x);if(!b){b=ctx.createBuffer(1,x.length,windSound.RATE);b.getChannelData(0).set(x);kept.set(x,b);}return b;};let air=null,then=-1;
      const once=(what,v)=>{if(!ctx||!playing||muted||!(v>.04))return;if(what==='back'){if(ctx.currentTime-then<.05)return;then=ctx.currentTime;}const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer(what);g.gain.value=3*v;s.connect(g).connect(bus);s.start();};
      return {windShove(v=1){once('shove',v);},windBack(v=1){once('back',v);},windDies(){once('dies',1);},windWakes(){once('wakes',1);},
        windAir(near,side=0,front=1){
          const t=ctx?ctx.currentTime:0;
          if(!(near>.002)||!ctx||!playing||muted){if(air){air.g.gain.setTargetAtTime(0,t,.12);air.s.stop(t+.8);air=null;}return;}
          const q=windSound.heard(near,side,front);
          if(!air){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner();s.buffer=buffer('gale');s.loop=true;f.type='lowpass';f.Q.value=.3;f.frequency.value=q.tone;p.pan.value=q.pan;g.gain.setValueAtTime(0,t);s.connect(f).connect(g).connect(p).connect(bus);s.start();air={s,f,g,p};}
          air.g.gain.setTargetAtTime(3*q.gain,t,.1);air.f.frequency.setTargetAtTime(q.tone,t,.12);air.p.pan.setTargetAtTime(q.pan,t,.08);
        }};
    })(),
    // ---------- the walking giant (giant-sound.js) ----------
    // giant(what, v, pan -1..1): rise, sink, creak, lift, drop, sweep, land, thud, wings, each played as one source; ('drag': nothing to hear, a controller feels it: gamepad.js); giantAir(level, pitch 0..1): the
    // wind as he moves, 0 ends it.
    ...(()=>{
      const kept=new Map(),buffer=what=>{const x=giantSound.next(what);let b=kept.get(x);if(!b){b=ctx.createBuffer(1,x.length,giantSound.RATE);b.getChannelData(0).set(x);kept.set(x,b);}return b;};let air=null;
      return {
        giant(what,v=1,pan=0){if(!ctx||!playing||muted||!(v>.05)||!giantSound.KINDS[what])return;const s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createStereoPanner();s.buffer=buffer(what);s.playbackRate.value=giantSound.pace(what);g.gain.value=3*v;q.pan.value=Math.max(-1,Math.min(1,pan));s.connect(g).connect(q).connect(bus);s.start();},
        giantAir(level,pitch=0){
          const t=ctx?ctx.currentTime:0;
          if(!(level>0)||!ctx||!playing||muted){if(air){air.g.gain.setTargetAtTime(0,t,.07);air.s.stop(t+.5);air=null;}return;}
          if(!air){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer('air');s.loop=true;g.gain.setValueAtTime(0,t);s.connect(g).connect(bus);s.start();air={s,g};}
          air.g.gain.setTargetAtTime(3*level,t,.06);air.s.playbackRate.setTargetAtTime(.8+.5*pitch,t,.08);
        }};
    })(),
    // ---------- the storm at a climb's borders (edge-sound.js) ----------
    // edge(what, v, pan): throw, drop, fall, each played as one source; edgeAir(near, k, side, front): the storm itself: how near, how strong on you, from where; 0 ends it.
    ...(()=>{
      const kept=new Map(),buffer=what=>{const x=edgeSound.next(what);let b=kept.get(x);if(!b){b=ctx.createBuffer(1,x.length,edgeSound.RATE);b.getChannelData(0).set(x);kept.set(x,b);}return b;};let air=null;
      return {
        edge(what,v=1,pan=0){if(!ctx||!playing||muted||!(v>.03)||!edgeSound.KINDS[what])return;const s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createStereoPanner();s.buffer=buffer(what);g.gain.value=3*v;q.pan.value=.7*Math.max(-1,Math.min(1,pan));s.connect(g).connect(q).connect(bus);s.start();},
        edgeAir(near,k=0,side=0,front=1){
          const t=ctx?ctx.currentTime:0;
          if(!(near>.003)||!ctx||!playing||muted){if(air){for(const q of [air.a,air.h]){q.g.gain.setTargetAtTime(0,t,.15);q.s.stop(t+1);}air=null;}return;}
          const q=edgeSound.heard(near,k,side,front);
          if(!air){const f=ctx.createBiquadFilter(),p=ctx.createStereoPanner(),one=what=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer(what);s.loop=true;g.gain.setValueAtTime(0,t);s.connect(g).connect(f);s.start();return {s,g};};f.type='lowpass';f.Q.value=.3;f.frequency.value=q.tone;p.pan.value=q.pan;f.connect(p).connect(bus);air={f,p,a:one('air'),h:one('howl')};}
          air.a.g.gain.setTargetAtTime(3*q.air,t,.12);air.h.g.gain.setTargetAtTime(3*q.howl,t,.12);air.h.s.playbackRate.setTargetAtTime(q.pace,t,.2);air.f.frequency.setTargetAtTime(q.tone,t,.12);air.p.pan.setTargetAtTime(q.pan,t,.1);
        }};
    })(),
    // ---------- the camp fire (fire-sound.js) ----------
    // fire(what, v, pan): strike, kindle, whoof, fizz, each played as one source; fireBurn(v, pan): the nearest fire that burns: how loud, from where; 0 ends it.
    ...(()=>{
      const kept=new Map(),buffer=what=>{const x=fireSound.next(what);let b=kept.get(x);if(!b){b=ctx.createBuffer(1,x.length,fireSound.RATE);b.getChannelData(0).set(x);kept.set(x,b);}return b;};let air=null;
      return {
        fire(what,v=1,pan=0){if(!ctx||!playing||muted||!(v>.03)||typeof fireSound==='undefined'||!fireSound.KINDS[what])return;const s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createStereoPanner();s.buffer=buffer(what);g.gain.value=3*v;q.pan.value=.7*Math.max(-1,Math.min(1,pan));s.connect(g).connect(q).connect(bus);s.start();},
        fireBurn(v,pan=0){
          const t=ctx?ctx.currentTime:0;
          if(!(v>.004)||!ctx||!playing||muted){if(air){air.g.gain.setTargetAtTime(0,t,.15);air.s.stop(t+1);air=null;}return;}
          if(!air){const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner();s.buffer=buffer('burn');s.loop=true;g.gain.setValueAtTime(0,t);s.connect(g).connect(p).connect(bus);s.start(0,3);air={s,g,p};}
          air.g.gain.setTargetAtTime(3*v,t,.15);air.p.pan.setTargetAtTime(.75*Math.max(-1,Math.min(1,pan)),t,.1);
        }};
    })(),
    // ---------- the wind horse (horse-sound.js) ----------
    // horse(what, v, pan): call, hoof, breath, burst, mount, leap, gone, shade, each played as one source; horseAir(level, pitch 0..1): the wind of its speed, 0 ends it.
    ...(()=>{
      const kept=new Map(),buffer=what=>{const x=horseSound.next(what);let b=kept.get(x);if(!b){b=ctx.createBuffer(1,x.length,horseSound.RATE);b.getChannelData(0).set(x);kept.set(x,b);}return b;};let air=null;
      return {
        horse(what,v=1,pan=0){if(!ctx||!playing||muted||!(v>.03)||!horseSound.KINDS[what])return;const s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createStereoPanner();s.buffer=buffer(what);g.gain.value=3*v;q.pan.value=.8*Math.max(-1,Math.min(1,pan));s.connect(g).connect(q).connect(bus);s.start();},
        horseAir(level,pitch=0){
          const t=ctx?ctx.currentTime:0;
          if(!(level>.004)||!ctx||!playing||muted){if(air){air.g.gain.setTargetAtTime(0,t,.12);air.s.stop(t+.8);air=null;}return;}
          if(!air){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer('air');s.loop=true;g.gain.setValueAtTime(0,t);s.connect(g).connect(bus);s.start();air={s,g};}
          air.g.gain.setTargetAtTime(3*level,t,.12);air.s.playbackRate.setTargetAtTime(.8+.65*pitch,t,.15);
        }};
    })(),
    // ---------- the giant's machines (wheel-sound.js) ----------
    // iron(what, v, pan): groan, turn, clack, out, in, stop, chain, tick, grip, each played as one source, from its side; farther off: duller (wheelSound.dull).
    // (No filter node here: after a sample of 24 kHz that ends within one of its blocks Chrome's filter runs away, up to where all is noise.)
    ...(()=>{
      const kept=new Map(),buffer=(what,far)=>{const x=wheelSound.next(what);let b=kept.get(x);if(!b)kept.set(x,b=[]);if(!b[far]){const a=far?wheelSound.dull(x):x;b[far]=ctx.createBuffer(1,a.length,wheelSound.RATE);b[far].getChannelData(0).set(a);}return b[far];};
      return {iron(what,v=1,pan=0){if(!ctx||!playing||muted||!(v>.03)||!wheelSound.KINDS[what])return;const s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createStereoPanner();s.buffer=buffer(what,v<.6?1:0);g.gain.value=3*v;q.pan.value=.75*Math.max(-1,Math.min(1,pan));s.connect(g).connect(q).connect(bus);s.start();}};
    })(),
    // ---------- his parts (parts/kit-sound.js) ----------
    // part(x: samples, {v, pan, pitch, wait, rate, corner}): once, wait s from now; partLoop(key, x, v, pan, pitch, rate, corner): round and round, v 0 ends it. corner: what is above it (Hz) is lost on the way (0: nothing).
    ...(()=>{
      const kept=new Map(),buffer=(x,rate)=>{let b=kept.get(x);if(!b){b=ctx.createBuffer(1,x.length,rate);b.getChannelData(0).set(x);kept.set(x,b);}return b;},loops={},dull=(s,corner)=>{if(!corner)return s;const f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=-6;f.frequency.value=corner;s.connect(f);return f;};
      return {
        part(x,{v=1,pan=0,pitch=1,wait=0,rate=24000,corner=0}={}){if(!ctx||!playing||muted||!(v>.01))return;const s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createStereoPanner();s.buffer=buffer(x,rate);s.playbackRate.value=pitch;g.gain.value=3*v;q.pan.value=.75*Math.max(-1,Math.min(1,pan));dull(s,corner).connect(g).connect(q).connect(bus);s.start(ctx.currentTime+wait);},
        partLoop(key,x,v=0,pan=0,pitch=1,rate=24000,corner=0){
          const t=ctx?ctx.currentTime:0;let l=loops[key];if(!(v>.004)||!ctx||!playing||muted){if(l){l.g.gain.setTargetAtTime(0,t,.08);l.s.stop(t+.6);loops[key]=null;}return;}
          if(!l){const s=ctx.createBufferSource(),g=ctx.createGain(),q=ctx.createStereoPanner();s.buffer=buffer(x,rate);s.loop=true;g.gain.setValueAtTime(0,t);const f=dull(s,corner);f.connect(g).connect(q).connect(bus);s.start();l=loops[key]={s,g,q,f};}
          l.g.gain.setTargetAtTime(3*v,t,.07);l.q.pan.setTargetAtTime(.75*Math.max(-1,Math.min(1,pan)),t,.07);l.s.playbackRate.setTargetAtTime(pitch,t,.1);if(corner&&l.f.frequency)l.f.frequency.setTargetAtTime(corner,t,.07);
        }};
    })(),
    // ---------- the wind ring (ring-sound.js) ----------
    // ring(what, v): take, wind, throw, catch, hold, down, each played as one source (take: it winds up right after it); ringHum(near 0..1, pan, climb 0..1): the hum of the nearest; ringAir(level, pitch 0..1): the wind of your flight; 0 ends either.
    ...(()=>{
      const kept=new Map(),buffer=what=>{const x=ringSound.next(what);let b=kept.get(x);if(!b){b=ctx.createBuffer(1,x.length,ringSound.RATE);b.getChannelData(0).set(x);kept.set(x,b);}return b;};let air=null,hum=null,live=[];
      const loop=(what,pan)=>{const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner();s.buffer=buffer(what);s.loop=true;f.type='lowpass';f.Q.value=.3;p.pan.value=pan;g.gain.setValueAtTime(0,ctx.currentTime);s.connect(f).connect(g).connect(p).connect(bus);s.start();return {s,f,g,p};};
      const end=(l,t)=>{l.g.gain.setTargetAtTime(0,t,.1);l.s.stop(t+.7);return null;},once=(what,v,late=0)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer(what);g.gain.value=3*v;s.connect(g).connect(bus);s.start(ctx.currentTime+late);live.push(s);};
      return {
        // (null: what is still to come is not heard: you are elsewhere.)
        ring(what,v=1){if(!ctx)return;if(what===null){for(const s of live)try{s.stop();}catch{}live=[];return;}if(!playing||muted||!ringSound.KINDS[what])return;if(what==='take'||what==='throw')live=[];once(what,v);if(what==='take')once('wind',v);},
        ringHum(near,pan=0,climb=0){
          const t=ctx?ctx.currentTime:0;if(!(near>.012)||!ctx||!playing||muted){if(hum)hum=end(hum,t);return;}
          if(!hum)hum=loop('hum',.7*pan);hum.g.gain.setTargetAtTime(3*near*(1-.5*climb),t,.1);hum.f.frequency.setTargetAtTime(500+6500*Math.min(1,near),t,.12);hum.p.pan.setTargetAtTime(.7*Math.max(-1,Math.min(1,pan)),t,.1);hum.s.playbackRate.setTargetAtTime(1+.8*climb,t,.1);
        },
        ringAir(level,pitch=0){
          const t=ctx?ctx.currentTime:0;if(!(level>.004)||!ctx||!playing||muted){if(air)air=end(air,t);return;}
          if(!air)air=loop('air',0);air.g.gain.setTargetAtTime(3*level,t,.1);air.f.frequency.setTargetAtTime(1200+9000*pitch,t,.12);air.s.playbackRate.setTargetAtTime(.75+.6*pitch,t,.12);
        }};
    })(),
    // ---------- the spikes hidden in the wall ----------
    // spikes(what, look, near 0..1, pan -1..1). what: rattle (the warning, .7 s), stab (they shoot out), back (they slide home), hit (they
    // struck a body: the same for all looks, on top of stab). Each is worked out the first time it is heard (plain arithmetic, a few ms),
    // then played as one source. Loudness in tests/spike-sound-tests.js.
    spikes:(()=>{
      const RATE=24000,{sin,cos,exp,tan,PI,pow,min,max,round}=Math,TWO=2*PI,made={},last={};let live=[],seed=9;
      // MOST: so many sound at once. SAME: s in which the same sound again, no nearer, is the same one.
      const MOST=6,SAME=.06,LOOKS=['trap','vines','burrs','canes'];
      const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
      // Two bricks, each adds itself into o at t s, no farther than its end. rub: noise round f Hz gliding to `to`, a s up, d s down, q: how narrow.
      function rub(o,t,f,to,v,a,d,q=.8){
        const at=round(t*RATE),n=min(o.length-at,round((a+d)*RATE)),up=a*RATE,all=(a+d)*RATE,k=1/q;let s1=0,s2=0,c1=0,c2=0,c3=0;
        for(let i=0;i<n;i++){
          if(i%16===0){const g=tan(PI*f*pow(to/f,i/all)/RATE);c1=1/(1+g*(g+k));c2=g*c1;c3=g*c2;}
          const x=rnd()*2-1-s2,b=c1*s1+c2*x,l=s2+c2*s1+c3*x,e=1-(i-up)/(all-up);s1=2*b-s1;s2=2*l-s2;
          o[at+i]+=b*k*v*(i<up?i/up:e*e*e);
        }
      }
      // ring: a struck thing, its tones over f Hz: [times f, level, times d], each gone after d s.
      function ring(o,t,f,v,d,tones){
        const at=round(t*RATE);
        for(const [m,l,s] of tones){const w=TWO*f*m/RATE,n=min(o.length-at,round(d*s*RATE)),r=exp(-6/d/s/RATE),c=2*r*cos(w);let y=0,z=-l*v*sin(w)/r;for(let i=0;i<n;i++){o[at+i]+=y;const q=c*y-r*r*z;z=y;y=q;}}
      }
      const tap=(o,t,f,v,d,q)=>rub(o,t,f,.85*f,v,.0006,d,q);
      // What they are made of, one knock each (v: level, p: pitch, d: how long it rings): bronze in a stone hole; a dry stem; a quill; a
      // hollow cane.
      const BRONZE=[[1,.45,1],[1.58,.8,1],[2.24,.6,.8],[3.13,.4,.6],[4.4,.2,.4]],CANE=[[1,1,1],[1.62,.18,.5],[2.9,.3,.35]];
      const bronze=(o,t,v,p=1,d=.09)=>{tap(o,t,1100*p,1.2*v,.006,.8);ring(o,t,1480*p*R(.95,1.05),.55*v,d,BRONZE);};
      const stem=(o,t,v,p=1)=>{tap(o,t,R(1500,2500)*p,1.7*v,R(.005,.01),1);ring(o,t,R(640,820)*p,.4*v,.016,[[1,1,1],[2.3,.4,.6]]);};
      const quill=(o,t,v,p=1)=>tap(o,t,R(3600,7600)*p,2*v*R(.45,1),R(.002,.005),2.5);
      const cane=(o,t,v,p=1,d=.045)=>{tap(o,t,2300*p,.9*v,.004,1);ring(o,t,R(920,1130)*p,.9*v,d,CANE);};
      // The warning, one rhythm for all looks: beats that come faster and faster (.09 s apart, at the end .028), harder and a little
      // higher, each with its bounce. loose: how uneven.
      function beats(loose,hit){for(let t=.003;t<.675;){const k=t/.7,gap=(.09-.062*k)*R(1-loose,1+loose),v=.6+.4*k,p=1+.12*k;hit(t,v,p,k);hit(t+gap*R(.42,.52),.45*v,.96*p,k);t+=gap;}}
      const RATTLE={
        trap(o){rub(o,0,620,800,.3,.6,.1);beats(.1,(t,v,p)=>bronze(o,t,v,p*R(.94,1.06)));},
        vines(o){rub(o,0,5600,6400,.22,.6,.1,1.3);beats(.25,(t,v,p)=>{stem(o,t,v,p);if(rnd()<.6)stem(o,t+R(.004,.012),.6*v,1.2*p);rub(o,t,6900,5800,.75*v,.005,.022,1.8);});},
        burrs(o){rub(o,0,3800,5200,.16,.6,.1);beats(.15,(t,v,p,k)=>{for(let i=11+10*k;i>0;i--)quill(o,t+.03*rnd()*rnd(),v,p);});},
        canes(o){rub(o,0,1000,1150,.14,.6,.1,3);beats(.12,(t,v,p)=>cane(o,t,v,p));}
      };
      // They are out at once, the first knock the loudest; then they tremble a little and stand.
      const STAB={
        trap(o){tap(o,0,1700,1.8,.012,.7);rub(o,.001,2400,3900,.8,.003,.045,1);for(let i=0;i<5;i++)bronze(o,.009*i*R(.6,1.2),1-.14*i,R(.8,1.12),R(.2,.25));for(const t of [.085,.14])bronze(o,t*R(.9,1.1),.7-3*t,R(.9,1.1),.1);ring(o,0,330,.5,.05,[[1,1,1]]);},
        vines(o){tap(o,0,2300,2,.012,.6);for(let i=0;i<11;i++)stem(o,.075*pow(rnd(),1.5),R(.5,1),R(.8,1.3));rub(o,.004,4800,2900,.75,.004,.2);ring(o,0,420,.5,.04,[[1,1,1]]);},
        burrs(o){rub(o,0,5000,3600,1.5,.0008,.045,.6);for(let i=0;i<120;i++){const u=pow(rnd(),2.2);quill(o,.008+.22*u,.9-.65*u);}ring(o,0,480,.5,.035,[[1,1,1]]);},
        canes(o){tap(o,0,1900,1.4,.01,.7);rub(o,.001,1300,2100,.5,.003,.05,1.2);for(let i=0;i<6;i++)cane(o,.011*i*R(.6,1.2),1-.12*i,R(.72,1.1),R(.07,.1));for(const t of [.09,.135,.185])cane(o,t*R(.93,1.07),.65-2.5*t,R(.8,1.1),.05);}
      };
      // They slide home, slower and slower, and sit down in their holes at .33 s.
      const slow=hit=>{for(let t=.01,gap=.035;t<.3;t+=gap,gap*=1.35)hit(t,1-2.2*t);};
      const BACK={
        trap(o){rub(o,0,950,560,1,.05,.3,1.1);slow((t,v)=>bronze(o,t,.35*v,.85,.04));tap(o,.33,700,1.1,.03,.8);bronze(o,.33,.3,.8,.05);},
        vines(o){rub(o,0,4200,2600,.7,.05,.32);slow((t,v)=>stem(o,t,.6*v,.85));stem(o,.33,.7,.7);},
        burrs(o){rub(o,0,3600,2600,.35,.05,.32);for(let i=0;i<80;i++){const u=rnd();quill(o,.36*u,.9-.5*u,.8);}},
        canes(o){rub(o,0,1150,700,.8,.05,.3,2);slow((t,v)=>cane(o,t,.3*v,.85,.03));cane(o,.33,.6,.75,.06);}
      };
      const HIT=o=>{rub(o,0,430,250,1.6,.001,.075,.7);ring(o,0,175,1,.12,[[1,1,1]]);tap(o,0,1100,.35,.02,.7);};
      // what: seconds, how many different ones, how loud (the rms of its loudest 50 ms, look by look), how it is made.
      const SOUNDS={rattle:[.7,3,[.057,.062,.059,.069],RATTLE],stab:[.25,3,[.23,.24,.23,.295],STAB],back:[.4,2,[.026,.022,.022,.029],BACK],hit:[.15,2,[.2],[HIT]]};
      function make(what,k){
        const [s,,v,fn]=SOUNDS[what],o=new Float32Array(round(s*RATE)),n=o.length,m=RATE*.05,w=TWO*110/RATE,al=sin(w)/1.414,c=cos(w),a0=1+al,b0=(1+c)/2/a0,a1=-2*c/a0,a2=(1-al)/a0;
        (fn[LOOKS[k]]||fn[0])(o);let x1=0,x2=0,y1=0,y2=0,p=0,top=0;
        // Nothing under 110 Hz; the level; the last 6 ms fade out.
        for(let i=0;i<n;i++){const x=o[i],y=b0*(x-2*x1+x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;o[i]=y*min(1,(n-1-i)/(RATE*.006));}
        for(let i=0;i<n;i++){p+=o[i]*o[i];if(i>=m)p-=o[i-m]*o[i-m];top=max(top,p);}
        const g=v[k]/Math.sqrt(top/m);for(let i=0;i<n;i++)o[i]*=g;
        const b=ctx.createBuffer(1,n,RATE);b.getChannelData(0).set(o);return b;
      }
      return (what,look,near=1,pan=0)=>{
        near=min(1,+near||0);if(!ctx||!playing||muted||!(near>.01)||!Object.keys(SOUNDS).includes(what))return;
        const now=ctx.currentTime,k=what==='hit'?0:max(0,LOOKS.indexOf(look)),key=what+k,[s,n]=SOUNDS[what];
        live=live.filter(l=>l.end>now);if(live.some(l=>l.key===key&&now-l.at<SAME&&l.near>=near))return;
        // Too many: the farthest one makes room, or this is it.
        if(live.length>=MOST){const far=live.reduce((a,l)=>l.near<a.near?l:a);if(far.near>near)return;live.splice(live.indexOf(far),1);far.env.gain.setTargetAtTime(0,now,.004);far.src.stop(now+.03);}
        // (Never the same one twice in a row.)
        const i=last[key]=((last[key]??-1)+1+(rnd()*(n-1)|0))%n,b=(made[key]??=[])[i]??=make(what,k),src=ctx.createBufferSource(),env=ctx.createGain(),side=ctx.createStereoPanner();
        src.buffer=b;env.gain.setValueAtTime(near,now);side.pan.value=.85*max(-1,min(1,+pan||0));src.connect(env).connect(side).connect(bus);src.start(now);
        live.push({key,near,env,src,at:now,end:now+s});
      };
    })(),
    // The cave trembles (k 0..1): a long low roll and a patter of grit. The bugs thrown off a safe room's shield.
    stageRumble(k=1){sound(70,1.1*k,2.6);sound(48,.8*k,2.2,.1,30);sound(160,.4*k,1.6,.3);for(let i=0;i<5;i++)sound(1900+300*i,.05*k,.06,.5+i*.23);},
    stageBurst(){sound(90,1,.8,0,30);sound(700,.7,.45);sound(3600,.35,.5,.02,900);for(let i=0;i<9;i++)sound(2400+((i*733)%2200),.12,.05,.05+i*.05);},
    // Climbing with two pickaxes. A bite: a crisp crack (deeper and heavier for a deep strike).
    climbCrack(deep){sound(6800,.75,.035);sound(2600,.6,.07,.004);sound(1500,.35,.05,0,620);sound(deep?120:190,deep?.75:.4,deep?.16:.09,0,55);},
    // The deep strike is ready: a small tick.
    climbTick(){sound(2600,.13,.04,0,3100);},
    // A card of the tutorial comes in: two soft notes.
    cardNote(){sound(784,.2,.3,0,782);sound(1175,.17,.5,.12,1172);},
    // A pick bouncing off bronze: a bright ringing clang.
    climbBounce(){sound(7200,.5,.04);sound(2130,.4,.5,0,2080);sound(3370,.22,.38,.002,3290);sound(980,.25,.22,0,900);},
    // The pull at its fastest: a soft rising brush. Letting go there: a rush of air (k 0..1 with the speed).
    climbPeak(){sound(1400,.12,.09,0,2100);sound(3800,.1,.05);},
    climbLaunch(k){sound(900+900*k,.14+.26*k,.26);sound(210,.16+.14*k,.12,0,130);},
    // The bomb (bomb.js): out of the bag; the fuse caught; a tick (k: 0..1 of the fuse, higher and harder toward the
    // end; v: 0..1, near or far); knocking on rock; the explosion; wood smashed; a mass of rock landing.
    stickTake(){sound(900,.16,.06);sound(300,.14,.09,.03,220);},
    stickThrow(){sound(2100,.26,.2,0,700);sound(170,.24,.12,0,90);},
    stickHit(k){sound(1700,.35*k+.08,.05);sound(240,.5*k+.12,.14,0,110);sound(3100,.16*k,.05,.01);},
    stickKnock(k){sound(760,.3*k,.05);sound(1900,.14*k,.04,.01);},
    bombTake(){sound(1500,.22,.07);sound(420,.16,.09,.03,300);},
    bombLight(){sound(6200,.4,.12);sound(5200,.28,.5,.05);},
    bombTick(k,v=1){sound(1250+750*k,(.2+.16*k)*v,.045,0,1100+700*k);sound(5200,(.22+.2*k)*v,.03);sound(6500,.1*v,.12,.02);},
    bombBounce(v){sound(2100,.45*v,.06);sound(640,.4*v,.14,0,410);sound(3100,.14*v,.2,0,2900);},
    bombBoom(v){sound(95,1.7*v,1.5,0,21);sound(170,1.2*v,.5,0,34);sound(420,1.8*v,.55);sound(5200,1.1*v,.09);sound(160,1.5*v,2.4,.04);sound(900,.6*v,1.2,.1);sound(2600,.3*v,.8,.35);},
    bombSmash(v){sound(1700,.7*v,.14);sound(320,.4*v,.12,0,140);sound(3600,.35*v,.2,.05);sound(1100,.3*v,.25,.12);},
    bombFall(v){sound(75,1.5*v,.8,0,26);sound(300,1.6*v,.9);sound(1100,.8*v,.7,.05);sound(2600,.35*v,.6,.2);},
    // A pick coming out: a dry click of grit.
    climbOut(){sound(5200,.7,.05);sound(2300,.5,.07,.012);sound(900,.3,.07,0,480);},
    // Crumbling stone: 0 the first cracks, 1 the piece falling away.
    climbCrumble(k){if(k){sound(900,.8,.5);sound(260,.7,.6,0,60);sound(3400,.35,.3,.05);sound(1500,.4,.4,.16);}else{sound(4300,.35,.05);sound(2300,.3,.09,.05);sound(1300,.2,.12,.12);}},
    roar:flame,whirr,scrape,wind,
    // Whether the glider's wind loop is sounding, for checks.
    winding:()=>!!gust,
    // Whether the scrape loop is sounding, for checks.
    scraping:()=>!!grind,
    // Dropping into a slide: a soft low thump and a short brush of grit.
    slideDrop(){sound(170,.32,.16,0,70);sound(1400,.16,.18);},
    // Grapple: a launch thunk, a clank when the hook bites, a short rising zip on release.
    hook(){sound(150,.7,.13,0,55);sound(1700,.35,.05);sound(420,.25,.09,.01,180);},
    clank(){sound(3900,.5,.08);sound(1250,.4,.16,0,980);sound(2650,.22,.2,.012,2400);},
    zip(){sound(5200,.3,.1);sound(1500,.22,.13,0,3800);},
    // Trigger held on an empty tank: a short, dry puff.
    dry(){sound(900,.3,.08);sound(240,.22,.11,0,90);},
    // The groove of a hard drag cools (pick-marks.js; off there: HISS). k: how hot it was.
    climbCool(k){sound(5200,.045*k,.55);sound(2300,.03*k,.8,.06);},
    // Fire meeting ice: a quick hiss.
    melt(){sound(6800,.22,.3);sound(3000,.12,.25,.02);},
    // The handgun (gun-sound.js).
    shot(){bark(gunSound.gun);},
    pair,
    click(){sound(4900,.42,.07);sound(1900,.22,.078,.055);sound(801,.065,.095,0,320);},
    foot(v){sound(770,.62*v,.19);sound(1850,.14*v,.22);sound(97,.25*v,.14,0,36);},
    hit(){sound(1900,.33,.10);sound(1330,.14,.11,0,390);},
    bite(){sound(435,.6,.29,0,80);sound(2800,.45,.27);},
    // You are hurt (health.js), v 0..1: one low dull knock.
    hurt(v){const k=.3+.7*v;sound(185,.8*k,.12,0,90);sound(400,.95*k,.08);},
    // A creature leaving a distant hole: a short, low scrape, well under a bite.
    emerge(){sound(190,.2,.17,0,62);sound(520,.09,.13);},
    freeze(){
      sound(9200,.5,.32);sound(2400,.34,.5,0,5600);sound(3300,.22,.62,.035,7900);
      sound(1250,.42,.24);sound(6100,.18,.85,.09,4700);
    },
    // The assault rifle, ten times a second (gun-sound.js). Empty: a click. The magazine (k 0 out, 1 in); the bolt (0 back, 1 home); a case landing.
    rifleShot(){bark(gunSound.rifle);},
    rifleDry(){sound(4200,.3,.035);sound(1300,.16,.05,.02,900);},
    rifleMag(k){if(k){sound(1500,.5,.06);sound(420,.4,.09,0,190);sound(3800,.3,.04,.05);}else{sound(3400,.32,.045);sound(1700,.26,.13,.04);sound(520,.16,.08,.05,300);}},
    rifleBolt(k){if(k){sound(2600,.5,.05);sound(700,.34,.08,0,260);sound(4600,.24,.05,.02);}else{sound(2300,.3,.09);sound(1100,.18,.06,.03,1500);}},
    rifleCase(){sound(3900+Math.random()*900,.035,.07,0,3600);},
    // The turret (turret.js), v: how near. Taken in hand or away; it does not fit; it lands: a dull heavy knock of iron on stone; its feet dig in;
    // the body comes up; the gun swings up and its tube seats; the eye; a jerk of its head; a shot (turret-sound.js); empty: two
    // clicks; the gun sinks; it drops and folds; into the bag; a case.
    turretTake(v=1){sound(1500,.3*v,.05);sound(380,.22*v,.09,.02,240);},
    turretNo(){sound(900,.22,.05);sound(300,.18,.07,.03,210);},
    turretLand(v){sound(120,.8*v,.16,0,42);sound(620,.55*v,.09);sound(1900,.28*v,.06,.01);sound(340,.3*v,.1,.12,150);},
    turretFeet(v){sound(1500,.5*v,.06);sound(1200,.38*v,.05,.035);sound(1350,.34*v,.05,.07);sound(190,.45*v,.1,0,80);},
    turretBody(v){sound(420,.35*v,.1,0,260);sound(2100,.22*v,.05);},
    turretGun(v){sound(720,.42*v,.07);sound(260,.36*v,.09,0,130);sound(2500,.34*v,.04,.085);sound(540,.3*v,.07,.09,300);},
    turretEye(v){sound(1250,.1*v,.05,0,1500);},
    turretTurn(v){sound(1700+Math.random()*250,.17*v,.035);sound(420,.12*v,.04,.03,300);},
    turretShot(v){bark(turretSound,v);},
    // An enemy swells and bursts, `until` s from now (burst.js); v: how near.
    pop(v,big,pan,until){bark(big?popSound.big:popSound.small,v,pan,until-popSound.SWELL);},
    turretEmpty(v){sound(3200,.3*v,.03);sound(2700,.24*v,.03,.13);sound(900,.16*v,.05,.13,600);},
    turretSag(v){sound(520,.34*v,.08);sound(210,.3*v,.12,0,110);},
    turretFold(v){sound(135,.6*v,.12,0,55);sound(900,.42*v,.08);sound(1700,.26*v,.05,.05);},
    turretBack(){sound(650,.3,.09);sound(230,.26,.1,.01,130);},
    turretCase(v){sound(3300+Math.random()*700,.04*v,.07,0,3000);},
    // Rocket launcher. Launch: a rising rush of noise over a low thump.
    rocketLaunch(){
      sound(130,.9,.2,0,40);sound(2600,.35,.12);
      if(!ctx||!playing||muted)return;
      const t=ctx.currentTime,w=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
      w.buffer=noise;f.type='lowpass';f.frequency.setValueAtTime(350,t);f.frequency.exponentialRampToValueAtTime(3800,t+.3);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.95,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.55);
      w.connect(f).connect(g).connect(bus);w.start(t,Math.random());w.stop(t+.56);
    },
    // The burst: a deep falling boom, a crack and a long rumble; v falls with distance.
    rocketBoom(v){
      sound(95,1.3*v,1.1,0,26);sound(520,1.1*v,.9);sound(3400,.55*v*v,.14);sound(210,.6*v,1.5,.05);sound(60,.8*v,1.4,.02,30);
    },
    // The next rocket seating: a heavy clunk.
    rocketSeat(){sound(620,.55,.1);sound(240,.45,.13,0,110);sound(2300,.2,.05,.07);},
    // Trigger pulled with nothing loaded.
    rocketDry(){sound(5200,.36,.05);sound(1500,.2,.06,.03,900);},
    // Climbing pickaxe. Bite: a bright steel ping over a short crunch into stone and a low knock.
    pickBite(){sound(3600,.5,.06);sound(1150,.55,.16,0,420);sound(2400,.3,.05,.004);sound(160,.5,.1,0,70);},
    // A swing at nothing: a short airy swish.
    pickWhiff(){sound(2400,.5,.15);sound(900,.25,.13,0,300);},
    // Into a creature: a dull wet thud.
    pickFlesh(){sound(1500,.5,.08);sound(430,.26,.14,0,120);sound(3800,.25,.04);},
    // Letting go with a hop: a low grunt and a whoosh.
    pickHop(){sound(190,.32,.13,0,120);sound(1300,.2,.2,.02);},
    // The grip failing: a slow wooden creak with a metal tick.
    pickCreak(){sound(260,.28,.38,0,215);sound(520,.12,.33,.04,430);sound(4200,.12,.03,.1);},
    // The pick tearing out: a gritty scrape falling away.
    pickSlip(){sound(2600,.42,.4);sound(900,.4,.42,0,240);sound(5200,.18,.12);},
    // The lasso rope. A whoosh per turn of the whirl, brighter as it charges (k 0..1).
    ropeWhoosh(k){sound(700+1600*k,.14+.12*k,.15);sound(260+200*k,.06,.12,0,180);},
    // The throw: a long rushing swish and a soft grunt.
    ropeThrow(k){sound(2600,.32+.1*k,.28);sound(1100,.2,.3,.03,500);sound(200,.2,.1,0,140);},
    // Caught: the loop dropping over wood, then the rope tightening with a creak.
    ropeCatch(){sound(900,.4,.06);sound(300,.35,.1,0,180);sound(170,.32,.35,.06,120);sound(520,.12,.3,.08,380);},
    // A miss: the loop slapping rock or the floor.
    ropeMiss(){sound(3200,.4,.05);sound(800,.32,.13);sound(180,.25,.08,0,90);},
    // Reeling in: quick dry ticks for about 0.8 s.
    ropeReel(){for(let i=0;i<8;i++)sound(4200-i*120,.09,.03,i*.09);},
    // Rope creak under load while swinging (k 0..1 with the speed).
    ropeCreak(k){sound(150+70*k,.12+.1*k,.32,0,105);sound(2400,.04+.04*k,.05,.05);},
    // Grabbing a rope: a rough slap of gloves on rope.
    ropeGrab(){sound(1500,.25,.06);sound(210,.2,.1,0,160);},
    // Letting go: a short rub.
    ropeLetGo(){sound(1900,.14,.08);},
    // Hauling up onto a peg: a grunt and a knock of boots on wood.
    ropeMantle(){sound(170,.3,.18,0,110);sound(500,.3,.07,.3);sound(240,.25,.08,.32,160);},
    // Bumping a wall on the rope (k 0..1).
    ropeBump(k){sound(600,.3*k+.1,.09);sound(110,.4*k+.1,.12,0,70);},
    // Picking up a coil.
    ropePickup(){sound(480,.2,.12,0,880);sound(2200,.14,.06);sound(700,.14,.1,.07,1100);},
    // Clicking with no rope: a dry flap of an empty glove.
    ropeDry(){sound(900,.12,.06,0,650);sound(600,.08,.07);},
    // A peg's last seconds: a slow groaning creak of old wood.
    pegCreak(){sound(230,.3,.45,0,150);sound(950,.12,.2,.05);sound(95,.25,.4,0,70);},
    // The peg snapping: a sharp crack, splintering and a falling thud.
    pegSnap(){sound(5200,.6,.08);sound(1500,.5,.3);sound(320,.5,.35,0,60);sound(420,.4,.5,.06);sound(2600,.25,.2,.12);},
    // The counterweight sack. Picking one up: a heavy thud of stones and a rustle of burlap.
    sackPickup(){sound(150,.5,.2,0,60);sound(900,.18,.14);sound(320,.25,.12,.06,110);sound(2400,.08,.06,.02);},
    // Tying it on (or off): rope rasping through a knot in quick pulls, then a tug.
    sackTie(off){for(let i=0;i<4;i++)sound((off?1800:2600)-i*260,.12,.05,i*.1);sound(520,.18,.1,.38,260);},
    // The knot pulled tight (or the sack let off the loop).
    sackKnot(){sound(1300,.16,.05);sound(240,.22,.12,0,150);},
    // A turn of the weighted whirl: lower and heavier than the plain loop's (k 0..1).
    sackWhoosh(k){sound(380+650*k,.2+.12*k,.24);sound(120+70*k,.16,.22,0,70);},
    // The sack landing on top of the peg: a dull thump of stones on wood.
    sackLand(){sound(140,.55,.24,0,60);sound(700,.26,.08);sound(260,.32,.16,.03,110);},
    // Tipping it off the peg: a scrape and the first tug of the rope.
    sackDrop(){sound(500,.32,.1);sound(220,.32,.26,0,90);sound(3000,.12,.12,.05);},
    // The rope zipping over the wood during the haul, brighter with the speed (k 0..1).
    sackZip(k){sound(1800+1600*k,.1+.12*k,.07);sound(240+260*k,.09+.05*k,.06,0,180);},
    // The toss: a rush of air past and the rope going slack with a slap.
    sackToss(){sound(2400,.32,.28);sound(300,.26,.22,0,700);sound(1400,.16,.08,.12);},
    // The rope's free end jamming at the peg: a crack of the knot and a creak as the sack swings.
    sackJam(){sound(900,.3,.06);sound(190,.35,.28,0,95);sound(520,.12,.3,.08,380);},
    // The sack hitting the floor: a heavy thud of stones on stone.
    sackFloor(){sound(105,.65,.32,0,45);sound(620,.32,.12);sound(1800,.12,.06,.02);sound(80,.4,.25,.04,40);},
    // The chalk bag. Picking one up: a soft cloth pat and a puff of powder.
    chalkPickup(){sound(700,.22,.08);sound(3200,.1,.16,.02);sound(420,.14,.1,.04,300);},
    // Chalking up: two muffled claps, each with a hiss of powder.
    chalkClap(){for(const d of [.13,.3]){sound(1100,.36,.05,d);sound(5200,.12,.22,d+.01);sound(260,.18,.06,d,180);}},
    // Q with no bag: a dry rub of bare hands, no powder.
    chalkDry(){sound(1500,.12,.12);sound(800,.08,.1,.12);},
    // Bottles and skeletons (loot.js). A clay bottle smashing: a dry crack and a crumbling crash, then a few
    // shards tinkling; variant v (0, 1) moves the pitches, 2 is one that fell with its peg (duller, further).
    bottleSmash(v=0){
      const k=v===1?1.22:v===2?.8:1,g=v===2?.6:1;
      sound(4200*k,.5*g,.07);sound(1700*k,.48*g,.22);sound(620*k,.32*g,.16,0,260*k);sound(5600*k,.16*g,.2,.02);
      for(let i=0;i<5;i++){const f=(2800+((i*1777+v*613)%1900))*k;sound(f,.08*g,.05,.06+i*.045+(i%2)*.012,f*.96);}
    },
    // Nothing inside: a low hollow note, like blowing over the broken neck.
    lootEmpty(){sound(300,.16,.5,.08,282);sound(150,.1,.45,.1,140);},
    // Something falls out: a bright two-note chime over a soft thud.
    lootDrop(){sound(1180,.2,.35,.1,1175);sound(1770,.16,.42,.2,1760);sound(150,.35,.14,.08,70);sound(2400,.06,.2,.22);},
    // The item coming to rest after its hop.
    lootLand(){sound(240,.2,.08,0,120);sound(1100,.06,.05);},
    // A skeleton searched: dry bones clattering down into a pile.
    boneRattle(){for(let i=0;i<8;i++){const f=900+((i*733)%900);sound(f*2,.2-.015*i,.045,i*.055+(i%3)*.012);sound(f,.1,.05,i*.055+.01,f*.7);}},
    // The old pack torn open: a leathery rustle and a flap falling.
    packRustle(){sound(900,.22,.14,.05);sound(1500,.12,.2,.15);sound(600,.18,.12,.3);sound(130,.25,.12,.36,70);},
    // The glider cloth snapping open: a sharp flap of cloth and a rush of air filling it.
    gliderOpen(){sound(1700,.42,.07);sound(420,.4,.16,0,180);sound(2600,.22,.22,.03);sound(140,.3,.2,.02,90);},
    // Folding it away: a soft double flap and a rustle.
    gliderFold(){sound(1100,.22,.06);sound(900,.18,.06,.07);sound(3200,.08,.18,.02);},
    // A click on the ground: the bundle tugged in the fist.
    gliderTug(){sound(800,.14,.07);sound(260,.1,.08,0,180);},
    // The crystal (crystal.js). Deploy: a rising glassy chime over a soft whoomp as the bubble forms.
    crystalDeploy(){sound(900,.3,.55,0,2200);sound(1350,.22,.7,.06,3300);sound(2700,.12,.5,.12,5400);sound(180,.35,.3,0,70);sound(5200,.1,.25);},
    // A crystal lifted off its socket (safe.js).
    crystalTake(){sound(1500,.24,.16,0,2900);sound(420,.32,.09,0,880);sound(5200,.07,.2,.03);},
    // A crack in the bubble's last seconds (k: 0..1 into the warning, louder to the end).
    crystalCrack(k=0){sound(7400,.6+.3*k,.05);sound(2400,.3+.2*k,.12,0,1900+800*k);sound(3900,.16+.12*k,.2,.004,3700);},
    // The burst: a deep boom, shattering glass and a falling ring.
    crystalBurst(){
      sound(85,1.2,1,0,28);sound(650,.9,.55);sound(5200,.6,.3);sound(3600,.4,.6,.02,7000);
      sound(2200,.35,.8,.05,600);sound(8000,.25,.4,.08);
    },
    // The drill's dynamo (dynamo.js). The handle taken hold of; a pull: a ratchet and the coils whirring up; the spark
    // caught (n 1..3: a note higher each time, the third a chord); the engine coughing, n times and louder each time; a miss.
    dynamoTake(){sound(1900,.3,.05);sound(420,.35,.1,.01,240);sound(3000,.12,.18,.05);},
    dynamoPull(){for(let i=0;i<6;i++)sound(2300+280*i,.22,.03,i*.024);sound(1100,.4,.18);sound(170,.3,.3,.02,520);},
    dynamoHit(n){const f=[523,659,784][n-1];sound(5600,.4,.05);sound(f,.34,.3,0,f*.995);sound(2*f,.14,.22,0,2*f*.995);if(n===3){sound(1047,.3,.6,.07,1044);sound(523,.24,.6,.07,521);}},
    dynamoCough(n){for(let i=0;i<n;i++){const t=.08+.15*i,v=.42+.13*n;sound(150,v,.13,t,72);sound(420,1.1*v,.11,t);sound(1500,.3*v,.06,t+.01);}},
    dynamoMiss(){sound(330,.6,.26,0,92);sound(3600,.45,.07);sound(1300,.5,.16,.02);sound(7000,.16,.3,.05);},
    // The gliding alien (skimmer.js). Its air: looped noise through a soft airy band with a slow swell, as
    // the wind loop; level 0..1 (near and diving: louder), pitch 0..1 (a dive close by: brighter). 0 fades out.
    skimAir:(()=>{let air=null;return (level,pitch=0)=>{
      const on=level>.003&&ctx&&playing&&!muted;
      if(!on){
        if(!air)return;
        const {src,lfo,env}=air,t=ctx.currentTime;air=null;
        env.gain.cancelScheduledValues(t);env.gain.setValueAtTime(env.gain.value,t);
        env.gain.linearRampToValueAtTime(0,t+.2);src.stop(t+.25);lfo.stop(t+.25);
        return;
      }
      const t=ctx.currentTime;
      if(!air){
        const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),env=ctx.createGain(),swell=ctx.createGain();
        const lfo=ctx.createOscillator(),depth=ctx.createGain();
        src.buffer=noise;src.loop=true;band.type='bandpass';band.Q.value=1.4;band.frequency.value=520;
        swell.gain.value=.7;lfo.frequency.value=.45;depth.gain.value=.3;lfo.connect(depth).connect(swell.gain);
        src.connect(band).connect(swell).connect(env).connect(bus);
        env.gain.setValueAtTime(0,t);src.start(t,Math.random()*2);lfo.start(t);
        air={src,band,env,lfo};
      }
      air.env.gain.setTargetAtTime(.5*level,t,.08);
      air.band.frequency.setTargetAtTime(420+1600*pitch,t,.06);
    };})(),
    // The mark: a rising, wavering screech over dur s that swells to its end (the telegraph).
    skimScreech(dur=1.2){
      if(!ctx||!playing||muted)return;
      const t=ctx.currentTime,g=ctx.createGain(),band=ctx.createBiquadFilter(),lfo=ctx.createOscillator(),depth=ctx.createGain();
      band.type='bandpass';band.Q.value=3;band.frequency.setValueAtTime(900,t);band.frequency.exponentialRampToValueAtTime(3200,t+dur);
      lfo.frequency.value=26;depth.gain.value=60;lfo.connect(depth);
      for(const [f0,f1,v] of [[620,1900,.5],[930,2850,.25]]){
        const o=ctx.createOscillator(),og=ctx.createGain();o.type='sawtooth';
        o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);depth.connect(o.frequency);
        og.gain.value=v;o.connect(og).connect(band);o.start(t);o.stop(t+dur+.08);
      }
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.08);g.gain.linearRampToValueAtTime(.32,t+dur*.92);g.gain.linearRampToValueAtTime(0,t+dur+.06);
      band.connect(g).connect(bus);lfo.start(t);lfo.stop(t+dur+.08);
    },
    // The dive: a tearing rush of air; the pull-up: a snap of membrane.
    skimDive(){sound(2600,.3,.55);sound(700,.3,.5,0,240);},
    skimFlap(){sound(1500,.28,.07);sound(400,.25,.12,0,160);},
    // A hit: a heavy thump and a slap.
    skimHit(){sound(110,.9,.3,0,42);sound(900,.45,.12);sound(240,.4,.18,0,90);},
    // A leg shot off the creature (limbs.js): a wet snap, a crack and a falling squeal.
    // Clingers on the view (latch.js), pan -1..1 by the side of the view. tap: a clinger's foot, a tiny dry tick;
    // chitter: a faint breathy chatter; hop: one jumping on; shed: one scrabbling off; thud: it lands on the floor.
    latch:(()=>{
      const one=(freq,vol,dur,pan,delay=0,end=0,q=0)=>{
        if(!ctx||!playing||muted)return;
        const t=ctx.currentTime+delay,g=ctx.createGain(),pn=ctx.createStereoPanner?ctx.createStereoPanner():null;
        let src;
        if(end){src=ctx.createOscillator();src.frequency.setValueAtTime(freq,t);src.frequency.exponentialRampToValueAtTime(end,t+dur);src.connect(g);}
        else{const f=ctx.createBiquadFilter();f.type=q?'bandpass':'highpass';f.frequency.value=freq;if(q)f.Q.value=q;src=ctx.createBufferSource();src.buffer=noise;src.connect(f).connect(g);}
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
        if(pn){pn.pan.value=Math.max(-1,Math.min(1,pan));g.connect(pn).connect(bus);}else g.connect(bus);
        src.start(t,end?0:Math.random()*2);src.stop(t+dur+.01);
      };
      return {
        tap(pan=0,v=1){one(3800+Math.random()*2600,.05*v,.018,pan,0,0,4);one(1800,.025*v,.012,pan,.004,0,3);},
        chitter(pan=0,v=1){for(let i=0,n=5+(Math.random()*4|0);i<n;i++)one(2600+Math.random()*1800,.03*v,.025,pan,i*.032+Math.random()*.01,0,6);one(1200,.02*v,.18,pan,0,0,1.5);},
        hop(pan=0){one(900,.12,.06,pan);one(260,.12,.08,pan,0,140);},
        shed(pan=0){for(let i=0;i<6;i++)one(3000+Math.random()*2000,.06,.02,pan,i*.03,0,4);one(700,.08,.25,pan,0,320);},
        thud(){one(200,.2,.12,0,0,80);one(1400,.05,.05,0);},
      };
    })(),
    legSnap(){sound(3100,.45,.06);sound(820,.5,.16,0,170);sound(1500,.22,.32,.03,520);},
    breakup(){
      sound(3200,.3,.13,0,2100);sound(2100,.3,.16,.06,1500);sound(4700,.22,.1,.12,3500);
      sound(1600,.5,.28);sound(900,.3,.2,.19,620);
    }
  };
})();
