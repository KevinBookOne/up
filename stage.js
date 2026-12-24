'use strict';
// STAGE 1 (stage-room.js): the clock, the rising bug ocean, death and the checkpoint.
// You start in safe room A under a closed shield. E at its mouth, or SHIELD s, opens it; the clock starts as you step out.
// At WARN s left it warns; at 0:00 the ocean rises from the floor, faster and faster. Its touch kills: covered by creatures,
// YOU DIED, and the stage starts over. In safe room B the stage is clear.
// stageRules: the rules, pure (Node-tested); stageSystem: the clock, the touch, death and the HUD; the ocean's looks:
// stage-ocean.js.
const stageRules = (() => {
  const {min,max,sin,hypot,sqrt}=Math;
  // Seconds. TIME: the clock; WARN: the warning's length; SKIP: K leaves this much; SHIELD: safe room A opens by itself
  // after this; COVER: covered by creatures, then YOU DIED until DIE.
  const TIME=180,WARN=30,SKIP=35,SHIELD=60,COVER=1.5,DIE=3.2;
  // The ocean's speed: from SLOW to FAST (m/s) over RAMP s; DROP: a bubble's burst knocks it down (m); LOW: how far under
  // the floor it waits (m).
  const SLOW=.35,FAST=1.1,RAMP=60,DROP=2,LOW=1;
  // Its face: HEAVE: the height of its lumps; HEAP: how high it piles up against the rock, from HEAP_AT m off it; GAP: how
  // far it keeps under a bubble (m).
  const HEAVE=.16,HEAP=.45,HEAP_AT=.9,GAP=.25;
  // Metres it has risen t s after 0:00, and its speed then.
  const speed=t=>t<=0?0:min(FAST,SLOW+(FAST-SLOW)*t/RAMP);
  const risen=t=>t<=0?0:t<RAMP?SLOW*t+(FAST-SLOW)*t*t/(2*RAMP):(SLOW+FAST)/2*RAMP+FAST*(t-RAMP);
  // Seconds from 0:00 until it has risen h m.
  function timeTo(h){const a=(FAST-SLOW)/(2*RAMP),t=(-SLOW+sqrt(SLOW*SLOW+4*a*max(0,h)))/(2*a);return t<RAMP?t:RAMP+(h-risen(RAMP))/FAST;}
  const heave=(x,z,t)=>HEAVE*(.45*sin(.9*x+1.3*t)+.35*sin(1.1*z-1.7*t+.6)+.2*sin(.7*(x+z)+2.3*t+1.9));
  // How much higher it stands d m off the rock (0 and less: in it).
  function heap(d){const k=1-max(0,min(1,d/HEAP_AT));return HEAP*k*k*(3-2*k);}
  // Under a bubble {c, r} it keeps below its lower half, and round it eases down to that.
  function held(x,z,b){
    if(!b||!(b.r>0))return Infinity;
    const d=hypot(x-b.c[0],z-b.c[2]);if(d>=b.r+1)return Infinity;
    const k=max(0,d-b.r);return b.c[1]-sqrt(max(0,b.r*b.r-min(d,b.r)**2))-GAP+k*k*3;
  }
  // Its height at (x, z), d m off the rock.
  const surface=(x,z,level,t,d=9,b=null)=>min(level+heave(x,z,t)+heap(d),held(x,z,b));

  // ---------- the state ----------
  // phase: 'safe' (in safe room A), 'explore', 'warn', 'rising', 'dead', 'clear'. left: on the clock; time: since you
  // stepped out; shield: until safe room A opens; open: it is; sea: since 0:00 (0: not yet); level: the ocean's height;
  // die: since the touch.
  const fresh=bottom=>({phase:'safe',left:TIME,time:0,shield:SHIELD,open:false,sea:0,level:bottom-LOW,die:0,bursts:0});
  // One step. e: {bottom, top: the highest it gets, stop: where it stops once you are in safe room B, inStart, inGoal,
  // touched, hold: the height a bubble holds it at, or null}. Returns the events, in order.
  function step(s,dt,e){
    const ev=[];
    if(s.phase==='dead'){
      const was=s.die;s.die+=dt;
      if(was<COVER&&s.die>=COVER)ev.push('dead');
      if(s.die>=DIE){Object.assign(s,fresh(e.bottom));ev.push('again');}
      return ev;
    }
    if(s.phase==='safe'){
      if(!s.open){s.shield=max(0,s.shield-dt);if(!s.shield||!e.inStart)open(s,ev);}
      if(e.inStart)return ev;
      s.phase='explore';ev.push('start');
    }
    // In safe room B: it stops under the floor, and sinks to there if it was higher.
    if(s.phase==='clear'){if(s.sea){const at=e.stop===undefined?e.top:e.stop;if(s.level>at)s.level=max(at,s.level-3*dt);else flow(s,dt,e,at);}return ev;}
    if(e.inGoal){s.phase='clear';ev.push('clear');return ev;}
    s.time+=dt;s.left=max(0,s.left-dt);
    if(s.phase==='explore'&&s.left<=WARN){s.phase='warn';ev.push('warn');}
    if(s.phase==='warn'&&s.left<=1e-9){s.left=0;s.phase='rising';ev.push('rise');}
    if(s.phase==='rising'){
      flow(s,dt,e,e.top);
      if(e.touched){s.phase='dead';s.die=0;ev.push('touch');}
    }
    return ev;
  }
  function flow(s,dt,e,top){
    const up=risen(s.sea+dt)-risen(s.sea);s.sea+=dt;
    let to=s.level+up;if(e.hold!=null&&s.level<=e.hold+.01)to=min(to,e.hold);
    s.level=max(s.level,min(top,to));
  }
  function open(s,ev=[]){if(s.phase!=='safe'||s.open)return ev;s.open=true;ev.push('open');return ev;}
  // A bubble's burst.
  function burst(s,bottom){if(!s.sea)return;s.level=max(bottom-LOW,s.level-DROP);s.bursts++;}
  // K: the clock to SKIP s left.
  function skip(s){if(s.phase!=='explore'||s.left<=SKIP)return false;s.time+=s.left-SKIP;s.left=SKIP;return true;}
  const clock=s=>{const n=Math.ceil(max(0,s)-1e-6);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
  return {TIME,WARN,SKIP,SHIELD,COVER,DIE,SLOW,FAST,RAMP,DROP,LOW,HEAVE,HEAP,HEAP_AT,GAP,speed,risen,timeTo,heave,heap,held,surface,fresh,step,open,burst,skip,clock};
})();

// ---------- the browser side ----------
// o: {field(x,y,z): metres to rock, bounds {x0,x1,z0,z1}, bottom: the cave floor's height, top: the highest the ocean gets,
// stop: what it keeps under once you are in safe room B, its creatures too (default top), centre(y): the cave's middle, inStart(p), inCheckpoint(p):
// in safe room A (up to its mouth), in B, bubble(): {c,r} or null (a crystal's bubble), crystals(): yours, look, on(event)}.
// Events: 'open', 'start', 'warn', 'rise', 'touch', 'dead' (YOU DIED shows), 'again' (put everything back), 'clear'.
// view(camera) before the frame is drawn, render(renderer,camera) after it (the creatures over your view).
function stageSystem(scene,p,o){
  const R=stageRules,{min,max,abs,hypot,sin,exp,random}=Math,f=o.field;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},on=(e,d)=>{if(o.on)o.on(e,d);};
  const state=R.fresh(o.bottom);state.t=0;
  const ocean=typeof stageOcean==='function'?stageOcean(scene,{...o,state}):null;
  const cover=typeof stageDeath==='function'?stageDeath():null;
  const bubble=()=>{const b=o.bubble&&o.bubble();return b&&b.r>0?b:null;};
  let origin=null,lock=null,shake=0,next=0,vdt=0;
  const env={bottom:o.bottom,top:o.top,stop:o.stop===undefined?undefined:o.stop-.9};

  // The ocean's height at (x, z) now.
  const level=(x,z)=>R.surface(x,z,state.level,state.t,f(x,state.level+.1,z),bubble());
  const inBubble=b=>!!b&&[.1,.9,1.7].some(h=>hypot(p.x-b.c[0],p.y+h-b.c[1],p.z-b.c[2])<b.r+.2);
  function touched(b){
    if(state.phase!=='rising'||inBubble(b))return false;
    return p.y<=level(p.x,p.z)||!!ocean&&ocean.touches(p);
  }

  // ---------- the HUD ----------
  const css=document.createElement('style');
  css.textContent=`#stClock{position:fixed;top:3.6vh;right:3vw;font:600 24px Arial,sans-serif;font-variant-numeric:tabular-nums;color:#fff1df;text-shadow:0 2px 5px #000,0 0 3px #000;pointer-events:none;opacity:0;z-index:6}
.play #stClock.on{opacity:1}#stClock.red{color:#ff5a3a}
#stDied{position:fixed;inset:0;display:none;align-items:center;justify-content:center;font:700 46px Arial,sans-serif;letter-spacing:.24em;color:#ff6a55;text-shadow:0 2px 12px #000,0 0 4px #000;background:#0009;pointer-events:none;z-index:7}
#stClear{position:fixed;top:21%;left:50%;transform:translateX(-50%);text-align:center;font:600 15px Arial,sans-serif;letter-spacing:.06em;color:#e6fbff;text-shadow:0 2px 6px #000,0 0 3px #000;pointer-events:none;opacity:0;transition:opacity .7s;z-index:6}
#stClear.on{opacity:1}#stClear b{display:block;font-size:34px;letter-spacing:.2em;margin-bottom:8px}`;
  document.head.appendChild(css);
  const el=(id,text='')=>{const e=document.createElement('div');e.id=id;e.innerHTML=text;document.body.appendChild(e);return e;};
  const clockEl=el('stClock'),died=el('stDied','YOU DIED'),clearEl=el('stClear');
  let shown='',clearT=0;
  function hud(){
    const s=state,running=s.phase!=='safe'&&s.phase!=='clear',text=R.clock(s.left)+(running?'':'|')+(s.left<=R.WARN?'!':'');
    if(text!==shown){shown=text;clockEl.textContent=R.clock(s.left);clockEl.classList.toggle('on',running);clockEl.classList.toggle('red',s.left<=R.WARN);}
    died.style.display=s.phase==='dead'&&s.die>=R.COVER?'flex':'none';
    if(clearT>0&&(clearT-=vdt)<=0)clearEl.classList.remove('on');
  }

  // ---------- step ----------
  function tell(list){
    for(const e of list){
      if(e==='warn'||e==='rise'){rumble(e==='rise'?1:.8);next=e==='rise'?5:7;}
      else if(e==='touch'){lock={x:p.x,y:p.y,z:p.z};say('bite');if(cover)cover.start();}
      else if(e==='again')restart();
      else if(e==='clear'){const n=o.crystals?o.crystals():null;clearEl.innerHTML='<b>STAGE CLEAR</b>Time '+R.clock(state.time)+(n===null?'':' · '+n+' crystal'+(n===1?'':'s'));clearEl.classList.add('on');clearT=7;}
      on(e);
    }
  }
  function rumble(k){shake=max(shake,k);say('stageRumble',k);if(ocean)ocean.dust(p,k);on('rumble',k);}
  function update(dt){
    state.t+=dt;vdt+=dt;
    if(!origin)origin={x:p.x,y:p.y,z:p.z};
    const b=bubble();
    env.inStart=o.inStart?!!o.inStart(p):hypot(p.x-origin.x,p.z-origin.z)<.05&&abs(p.y-origin.y)<.3;
    env.inGoal=!!o.inCheckpoint(p);
    env.hold=b?b.c[1]:null;env.touched=!env.inGoal&&touched(b);
    tell(R.step(state,dt,env));
    if(state.phase==='dead'){Object.assign(p,lock,{vx:0,vy:0,vz:0});if(cover)cover.update(dt,state.die>=R.COVER);}
    if((state.phase==='warn'||state.phase==='rising')&&(next-=dt)<=0){const w=state.phase==='rising';rumble(w?.35+random()*.3:.45+random()*.4);next=w?4+random()*5:5+random()*4;}
    shake*=exp(-dt*1.6);
  }
  function restart(){
    lock=origin=null;shake=0;clearT=0;clearEl.classList.remove('on');if(cover)cover.clear();if(ocean)ocean.reset();
  }
  function reset(){Object.assign(state,R.fresh(o.bottom));restart();hud();}

  // Before the frame is drawn: the ocean, the tremble, the sound of it.
  let viewed=false,ready=false;
  function view(camera){
    const dt=min(.1,vdt);viewed=true;
    const x=camera&&camera.position;
    if(ocean)ocean.draw(dt,x,bubble());
    if(x&&shake>.01){const t=state.t,j=.022*shake;x.x+=sin(t*47)*j;x.y+=sin(t*61+1)*j;camera.rotation.z+=sin(t*39)*j*.25;}
    const s=state,far=max(0,p.y-s.level);
    say('stageSea',s.phase==='dead'?1:s.phase==='rising'?.18+.82*exp(-far/7):s.phase==='warn'?.06+.1*(1-s.left/R.WARN):0);
    hud();vdt=0;
  }
  function render(renderer,camera){
    if(!viewed)view(null);viewed=false;
    // The shaders made ready early, so nothing stutters when the ocean comes.
    if(!ready&&renderer&&camera){ready=true;if(ocean)for(const m of ocean.meshes)renderer.compile(m,camera,scene);if(cover)cover.ready(renderer);}
    if(cover&&state.phase==='dead'&&renderer)cover.render(renderer,camera);
  }
  // A crystal's burst (crystal.js tells of it): once, though the level may call it too.
  let burstAt=-9;
  function burst(){if(state.t-burstAt<.3)return;burstAt=state.t;R.burst(state,o.bottom);}
  if(typeof addEventListener==='function')addEventListener('crystal-shock',burst);
  function key(code){if(code!=='KeyK')return false;R.skip(state);return 'eat';}
  hud();
  return {state,level,update,view,render,reset,key,skip:()=>R.skip(state),burst,
    open(){tell(R.open(state));},look(dx){if(cover&&state.phase==='dead')cover.look(dx);},
    get dead(){return state.phase==='dead';},ocean,cover};
}
