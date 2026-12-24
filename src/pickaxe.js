'use strict';
// The climbing pickaxe (key 1). A mark on the wall shows where the pick
// would bite: rock in the view within reach whose face is near upright. Left click swings and bites
// there and the player hangs, stopped dead, eased in under the bite. Space lets go with a hop up the
// wall; aim and click to catch it again. Each bite holds for 10 s, warns for the last 3 s, then slips.
const pickRules = (() => {
  const {min,max,abs,hypot,sqrt}=Math;
  // REACH: eye to bite (m); FLAT: |normal.y| below this is a wall; GRIP: hold per bite (s); WARN: the
  // warning before the slip (s); HOP: rise of the hop's peak (m); PUSH: the hop's push off the wall
  // (m/s); EASE: time to ease into the hang (s); REBITE: no bite this long after a hop, slip or switch
  // (s); HANG_OFF: body centre to the wall (m); HANG_BELOW: eye under the bite (m); GRAVITY as game.js
  // (m/s²); EYE: standing eye height (m); STEP: the movement step the hop is tuned to (s).
  const REACH=2.5,FLAT=.5,GRIP=10,WARN=3,HOP=3,PUSH=1,EASE=.12,REBITE=.25,HANG_OFF=.5,HANG_BELOW=.35;
  const GRAVITY=20.5,EYE=1.68,STEP=1/120;
  // A fresh state: mode 'free' or 'hang'; grip left (s); wait: re-bite delay left (s); warned: the
  // warning has started; why: the last release ('hop', 'slip', 'switch', 'reset'); at: the bite point;
  // n: the wall's outward normal (horizontal, unit); from: where the body was at the bite; ease: time
  // since the bite (s).
  const fresh=()=>({mode:'free',grip:0,wait:0,warned:false,why:'',at:{x:0,y:0,z:0},n:{x:0,z:1},from:{x:0,y:0,z:0},ease:0});
  // A ray hit {dist, ny}: whether the pick can bite there.
  const target=h=>!!h&&h.dist<=REACH+1e-9&&abs(h.ny)<FLAT;
  const canBite=s=>s.mode!=='hang'&&s.wait<=1e-9;
  // The bite at point at, on a wall with outward normal n ({x,z}). The body p stops dead: every place
  // that would carry speed is cleared, as the grapple's attach does. grip: how long it holds (s; GRIP
  // unless chalk says otherwise, chalk.js). False if it cannot bite now.
  function bite(s,p,at,n,grip=GRIP){
    if(!canBite(s))return false;
    const l=hypot(n.x,n.z)||1;
    Object.assign(s,{mode:'hang',grip,warned:false,why:'',ease:0,
      at:{x:at.x,y:at.y,z:at.z},n:{x:n.x/l,z:n.z/l},from:{x:p.x,y:p.y,z:p.z}});
    p.vx=p.vy=p.vz=0;
    p.fling=p.skid=p.sliding=false;p.boost=0;p.jumpWait=0;
    return true;
  }
  // Feet position while hanging from the bite at with wall normal n, eye height eye.
  const hangAt=(at,n,eye=EYE)=>({x:at.x+n.x*HANG_OFF,y:at.y-HANG_BELOW-eye,z:at.z+n.z*HANG_OFF});
  // Eased from a to b, t seconds after the bite.
  function ease(a,b,t){
    const k=min(1,max(0,t/EASE)),e=k*k*(3-2*k);
    return {x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,z:a.z+(b.z-a.z)*e};
  }
  // The hop's velocity off a wall with normal n: up so the peak is HOP above the start under the game's
  // stepping (semi-implicit, STEP), and PUSH out from the wall.
  const hop=n=>({vx:n.x*PUSH,vy:sqrt(2*GRAVITY*HOP)+GRAVITY*STEP/2,vz:n.z*PUSH});
  // Lets go. False if not hanging.
  function release(s,why){
    if(s.mode!=='hang')return false;
    Object.assign(s,{mode:'free',why,wait:REBITE,grip:0,warned:false});
    return true;
  }
  // One step: drains the grip while hanging, the re-bite delay otherwise. Returns 'warn' on the step
  // the warning starts, 'slip' on the step the grip runs out (the state is released), else null.
  function tick(s,dt){
    if(s.mode!=='hang'){s.wait=max(0,s.wait-dt);return null;}
    s.ease+=dt;s.grip-=dt;
    if(s.grip<=1e-9){release(s,'slip');return 'slip';}
    if(!s.warned&&s.grip<=WARN+1e-9){s.warned=true;return 'warn';}
    return null;
  }
  const warning=s=>s.mode==='hang'&&s.grip<=WARN+1e-9;
  // The bite in the hand gets grip seconds from now (chalking up while hanging). False if not hanging.
  function topUp(s,grip){
    if(s.mode!=='hang')return false;
    s.grip=grip;s.warned=false;
    return true;
  }
  // The weapon in hand changed to w: anything but the pick lets go. True if it let go.
  const switched=(s,w)=>w!=='pick'&&release(s,'switch');
  return {REACH,FLAT,GRIP,WARN,HOP,PUSH,EASE,REBITE,HANG_OFF,HANG_BELOW,GRAVITY,EYE,STEP,
    fresh,target,canBite,bite,hangAt,ease,hop,release,tick,warning,switched,topUp};
})();

// scene may be null (tests): then no mark is drawn. game.js calls hold(dt) from its movement step while
// hanging, jump() on Space, update(dt) every step and draw() before each frame; the combat trigger
// calls click(down) while the pick is in hand. state: the rules' state, plus climb: the climb timer,
// full: the hanging bite's whole grip (s) and chalked: whether chalk gave it (chalk.js, setChalk).
function pickSystem(scene,player,fight){
  const R=pickRules,{sin,min,max}=Math,V=THREE.Vector3;
  const state=Object.assign(R.fresh(),{climb:{time:0,running:false,top:false,last:null},creak:0,aimOk:false,full:R.GRIP,chalked:false});
  // sink: the sinking wall (sinkwall.js, setSink), in a level with sliding panels.
  let chalk=null,loot=null,smash=null,sink=null;
  const SMASH_AT=.1;
  const eye=new V(),dir=new V(),ray=new THREE.Ray(),euler=new THREE.Euler(0,0,0,'YXZ'),hit={},moved={x:0,z:0};
  const aimAt=new V(),aimN=new V(),anchor=new V();
  // Events for the first-person motion, read and cleared by the combat render.
  const motion={swing:null,hop:false,slip:false,hang:false,warn:false,anchor:null,normal:new V()};
  const $=id=>typeof document!=='undefined'?document.getElementById(id):null;
  function look(){
    const p=player;
    eye.set(p.x,p.y+(p.eye||R.EYE)+sin(p.step||0)*(p.bob||0)*.004-(p.kick||0),p.z);
    dir.set(0,0,-1).applyEuler(euler.set(p.pitch,p.yaw,0));
  }
  // The view's target: aimAt/aimN set and true if the pick could bite there now.
  function aim(){
    look();ray.origin.copy(eye);ray.direction.copy(dir);
    world.rayHit(ray,hit);
    const ok=R.target(hit);
    if(ok){aimAt.copy(eye).addScaledVector(dir,hit.dist);aimN.set(hit.nx,hit.ny,hit.nz);}
    return ok;
  }

  // The landing mark: a small diamond flat on the wall, a bright amber ring in a dark outline with a
  // centre dot, drawn just off the face and pulled toward the camera in depth so it never fights it.
  const mark=scene&&(()=>{
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.ShaderMaterial({
      uniforms:{t:shaders.uniforms.t},polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
      vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float t;varying vec2 u;
        void main(){
          float d=abs(u.x)+abs(u.y);
          vec3 lit=vec3(1.,.78,.36)*(.9+.15*sin(t*9.));
          if(d<.2)gl_FragColor=vec4(lit,1.);
          else if(d<.34)gl_FragColor=vec4(.05,.03,.02,1.);
          else if(d>.5&&d<.78)gl_FragColor=vec4(lit,1.);
          else if(d>.36&&d<.94)gl_FragColor=vec4(.05,.03,.02,1.);
          else discard;
        }`}));
    m.visible=false;m.frustumCulled=false;scene.add(m);return m;
  })();
  const toward=new V();

  function hud(){
    const fill=$('gripFill'),box=$('grip'),text=$('gripText'),goal=$('goalText');
    if(!fill)return;
    const hang=state.mode==='hang',k=hang?state.grip/(state.full||R.GRIP):1;
    fill.style.width=(k*100).toFixed(1)+'%';
    box.classList.toggle('warn',R.warning(state));box.classList.toggle('hang',hang);box.classList.toggle('chalk',hang&&state.chalked);
    text.textContent=hang?state.grip.toFixed(1)+' S':'READY';
    const c=state.climb,clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
    if(goal)goal.textContent=c.top?'TOP REACHED · '+clock(c.time):c.running?'CLIMB · '+clock(c.time):c.last!==null?'FELL · '+clock(c.last):world.goal;
  }
  // What a swing now would do, in a room with bottles and skeletons (loot.js): 'smash' (one within reach
  // in front of the rock, which beats biting the wall behind it), 'bite' or 'whiff' (lootRules.pickAction).
  // lootAt: the bottle or skeleton it would hit. aim() has run, so aimAt/hit describe the rock.
  let lootAt=null;
  function swingAt(){
    look();lootAt=loot.target(eye,dir);
    const ok=aim();
    return lootRules.pickAction(lootAt?lootAt.dist:Infinity,hit.dist,ok&&R.canBite(state));
  }
  // A bite holds R.GRIP, more with the pick's upgrade (upgrades.js).
  // Left click with the pick in hand: a bite at the mark, or a whiff with none; nothing while hanging. With
  // a bottle or skeleton under the mark the swing smashes or searches it instead (no bite, no grip used).
  function click(down){
    if(!down||state.mode==='hang')return;
    if(loot){
      const act=swingAt();
      // The pick lands SMASH_AT seconds into the swing (its strike), and the bottle or skeleton breaks then.
      if(act==='smash'){smash={t:lootAt,left:SMASH_AT};motion.swing='smash';audio.pickWhiff&&audio.pickWhiff();return;}
      if(act==='whiff'){motion.swing='whiff';audio.pickWhiff&&audio.pickWhiff();return;}
    }else{
      const ok=R.canBite(state)&&aim();
      if(!ok){motion.swing='whiff';audio.pickWhiff&&audio.pickWhiff();return;}
    }
    const p=player,grip=chalk?chalk.biteGrip():null,own=upgrades.val('pick','grip',R.GRIP);
    R.bite(state,p,aimAt,{x:aimN.x,z:aimN.z},grip==null?own:grip);
    if(sink)sink.bite(aimAt,aimN);
    state.full=grip==null?own:grip;state.chalked=grip!=null;
    p.ground=false;
    const c=state.climb;
    if(!c.running)Object.assign(c,{time:0,running:true,top:false});
    motion.swing='bite';
    fight.spark(toward.copy(aimAt).addScaledVector(aimN,.04),'rock',12);
    audio.pickBite&&audio.pickBite();
    hud();
  }
  // Space while hanging: let go with the hop. True if it let go, so the key does not also jump.
  function jump(){
    if(state.mode!=='hang')return false;
    const n=state.n,v=R.hop(n),p=player;
    R.release(state,'hop');
    p.vx=v.vx;p.vy=v.vy;p.vz=v.vz;p.ground=false;p.jumpWait=0;
    if(sink)sink.hop(p);
    motion.hop=true;audio.pickHop&&audio.pickHop();hud();
    return true;
  }
  // The movement step while hanging: eases the body to the hang spot under the bite, through the level's
  // own move (it cannot be pushed into a wall), never below a floor or into a ceiling there.
  function hold(dt){
    // A bite in sinking stone rides down with it, and may tear out (sinkwall.js).
    if(sink&&sink.carry(state,player,dt||0))return;
    const p=player,to=R.hangAt(state.at,state.n,R.EYE),q=R.ease(state.from,to,state.ease);
    p.vx=p.vy=p.vz=0;
    world.move(p,q.x,q.z,false,moved);p.x=moved.x;p.z=moved.z;
    let y=q.y;
    // The floor under the body, looked for from the higher of here and the target (a bite low on a wall
    // puts the target below the floor: the body stays standing on it).
    const f=world.floor(p.x,p.z,{y:max(y,p.y)});
    if(f>y)y=f;
    if(y>p.y){
      ray.origin.set(p.x,p.y+.9,p.z);ray.direction.set(0,1,0);
      const room=fight.wallDistance(ray);
      y=min(y,p.y+.9+room-1.82);
      y=max(y,p.y);
    }
    p.y=y;p.ground=false;
  }
  function update(dt){
    const p=player,c=state.climb;
    if(smash&&(smash.left-=dt)<=1e-9){const t=smash.t;smash=null;loot.strike(t,'pick');}
    if(R.switched(state,fight.state.weapon)){p.vx=p.vy=p.vz=0;hud();}
    const ev=R.tick(state,dt);
    if(ev==='warn'){state.creak=0;}
    if(R.warning(state)){if((state.creak-=dt)<=0){state.creak=1;audio.pickCreak&&audio.pickCreak();}}
    if(ev==='slip'){p.vx=p.vy=p.vz=0;if(sink)sink.slip(p);motion.slip=true;audio.pickSlip&&audio.pickSlip();}
    if(c.running){
      c.time+=dt;
      if(world.atTop&&world.atTop(p)){c.running=false;c.top=true;}
      // Back on the floor without reaching the top: the attempt ends; the next bite starts a new one.
      // (Holding the lasso rope while standing on the floor is not a fall.)
      else if(p.ground&&p.y<.1&&state.mode!=='hang'&&!p.onRope){c.running=false;c.last=c.time;}
    }
    motion.hang=state.mode==='hang';motion.warn=R.warning(state);
    hud();
  }
  // Before each frame: the mark (pick in hand, not hanging, a valid target) and the planted pick's anchor.
  // On a bottle or skeleton the swing would hit, the mark sits on it instead (smaller, on its face).
  function draw(){
    const ready=fight.state.weapon==='pick'&&!fight.state.swap&&state.mode!=='hang';
    let show,on=null;
    if(loot){const act=ready?swingAt():'whiff';show=act==='bite'||act==='smash';if(act==='smash')on=lootAt;}
    else show=ready&&R.canBite(state)&&aim();
    state.aimOk=!!show;state.aimLoot=on?on.kind:null;
    if(mark){
      mark.visible=!!show;
      if(on){
        const n=toward.set(on.normal.x,on.normal.y,on.normal.z);
        mark.scale.setScalar(min(.7,max(.35,on.dist/2)));
        mark.position.set(on.point.x,on.point.y,on.point.z).addScaledVector(n,.015);
        mark.lookAt(n.add(mark.position));
      }else if(show){
        // Smaller up close, so it stays about the same size on screen.
        mark.scale.setScalar(min(1,max(.45,hit.dist/1.6)));
        mark.position.copy(aimAt).addScaledVector(aimN,.012);
        mark.lookAt(toward.copy(mark.position).add(aimN));
      }
    }
    // On sinking stone the sinking wall's own mark takes the place of this one.
    if(sink)sink.mark(!!show&&!on,aimAt,aimN,mark);
    motion.anchor=state.mode==='hang'?anchor.set(state.at.x,state.at.y,state.at.z):null;
    motion.normal.set(state.n.x,0,state.n.z);
  }
  // Chalking up while hanging: the bite in the hand holds grip seconds from now. False if not hanging.
  function topUp(grip){
    if(!R.topUp(state,grip))return false;
    state.full=grip;state.chalked=true;state.creak=0;hud();
    return true;
  }
  function reset(){
    smash=null;
    Object.assign(state,R.fresh(),{climb:{time:0,running:false,top:false,last:null},creak:0,aimOk:false,full:R.GRIP,chalked:false});
    Object.assign(motion,{swing:null,hop:false,slip:false,hang:false,warn:false,anchor:null});motion.normal.set(0,0,1);
    if(mark)mark.visible=false;
    hud();
  }
  return {state,motion,click,jump,hold,update,draw,reset,aim,topUp,setChalk:sys=>{chalk=sys;},setLoot:sys=>{loot=sys;},setSink:sys=>{sink=sys;},
    // For checks: what a swing now would do ('smash', 'bite', 'whiff') and the bottle or skeleton it would hit.
    swing(){if(!loot){const ok=R.canBite(state)&&aim();return {act:ok?'bite':'whiff',loot:null};}const act=swingAt();return {act,loot:lootAt};},
    get hanging(){return state.mode==='hang';},
    // The view's target for checks: {ok, point, normal, dist}.
    target(){const ok=aim();return {ok,dist:hit.dist,point:aimAt.toArray(),normal:[hit.nx,hit.ny,hit.nz]};}};
}
