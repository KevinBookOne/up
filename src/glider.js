'use strict';
// The glider cloth (key 3): an old patched square of cloth. In the air, holding
// left click snaps it open overhead, held by its corners; letting go folds it. Open, it is a canopy: the
// fall is braked toward a slow sink, the player drifts forward along the view, a speed brought in (a rope
// swing, a hop) is kept and bleeds off slowly, and the travel turns toward the view at a limited rate, so
// turns are banked arcs. Walls stop it; touching ground folds it. Unlimited use. It cannot be open while
// hanging on the pick or holding the rope.
const gliderRules = (() => {
  const {min,max,abs,hypot,sin,cos,atan2,exp,PI}=Math;
  // SINK: the open cloth's sink rate (m/s); GLIDE: its forward drift (m/s), so a steady glide goes
  // GLIDE/SINK = 4 m forward per metre down; OPEN: the cloth filling (s); FOLD: folding away (s).
  const SINK=2,GLIDE=8,OPEN=.15,FOLD=.2;
  // The vertical drag, as d = vy + SINK (m/s) measured from the sink rate: falling faster (d < 0), d
  // rises as dd/dt = BRAKE*|d| + BRAKE_MIN, so 20 m/s comes down to SINK in 0.31 s with the cloth full
  // (about 0.39 s from the click, counting the fill), hard at first and softer near the end, landing
  // exactly on SINK; slower or rising (d > 0), it falls as BRAKE*d + GRAVITY: upward speed is gone in
  // about a quarter second and the cloth never climbs.
  const BRAKE=4.5,BRAKE_MIN=26,GRAVITY=20.5;
  // CARRY: how fast a speed over GLIDE bleeds back to it (m/s²); BUILD: how fast a speed under GLIDE
  // builds up to it (m/s², 0 to GLIDE in 0.5 s); TURN: the travel's turn toward the view (deg/s); ROLL:
  // the camera's roll into a full-rate turn (deg); HEAD_MIN: under this speed (m/s) the travel simply
  // takes the view's direction; WALL_HOLD: after a wall stopped the travel, how long (s) the speed does
  // not build up again, so a wall stops the glide instead of being scraped along at full speed.
  const CARRY=1.5,BUILD=16,TURN=90,ROLL=6,HEAD_MIN=.5,WALL_HOLD=.15;
  // Whether the cloth can be open: i = {held: the button held (pressed with the cloth in hand), inHand,
  // swap: an item change under way, ground, hanging: on the pick, onRope: holding the rope or mantling}.
  // When it cannot, it folds.
  const canOpen=i=>!!i.held&&!!i.inHand&&!i.swap&&!i.ground&&!i.hanging&&!i.onRope;
  // The cloth's openness k (0 folded .. 1 open) after dt: filling over OPEN, folding over FOLD.
  const fill=(k,open,dt)=>open?min(1,k+dt/OPEN):max(0,k-dt/FOLD);
  // x after dt under dx/dt = -(a*x + b), exactly (so the result does not depend on the step size).
  const approach=(x,a,b,dt)=>a>1e-9?(x+b/a)*exp(-a*dt)-b/a:x-b*dt;
  // The vertical speed after dt with the cloth k open (the drag scales with k; gravity's share 1-k).
  // Never slower than sink from a fast fall, never faster than it from above (SINK, less with the upgrade).
  function vertical(vy,dt,k=1,sink=SINK){
    const d=vy+sink;
    if(d<0){const e=approach(-d,BRAKE*k,BRAKE_MIN*k-(1-k)*GRAVITY,dt);return -sink-max(0,e);}
    if(d>0){const e=approach(d,BRAKE*k,GRAVITY,dt);return -sink+max(0,e);}
    return vy;
  }
  // The horizontal speed after dt: over GLIDE it bleeds down at CARRY, under it builds up at BUILD,
  // except against a wall (blocked), where it does not build up.
  function horizontal(s,dt,k=1,blocked=false){
    if(s>GLIDE)return max(GLIDE,s-CARRY*k*dt);
    if(s<GLIDE)return blocked?s:min(GLIDE,s+BUILD*k*dt);
    return s;
  }
  // The travel (vx, vz) turned toward the view's yaw (yaw 0 faces -z) by at most TURN deg/s, keeping its
  // speed. turn: the angle turned, positive to the left (yaw up), as slideRules.steer. Slower than
  // HEAD_MIN the travel takes the view's direction (no turn reported); with no speed nothing changes.
  function steer(vx,vz,yaw,dt,k=1){
    const s=hypot(vx,vz);
    if(s<1e-9)return {vx:0,vz:0,turn:0};
    if(s<HEAD_MIN)return {vx:-sin(yaw)*s,vz:-cos(yaw)*s,turn:0};
    const h=atan2(-vx,-vz);
    let d=(yaw-h)%(2*PI);if(d>PI)d-=2*PI;else if(d<-PI)d+=2*PI;
    const lim=TURN*PI/180*dt*k,turn=max(-lim,min(lim,d)),n=h+turn;
    return {vx:-sin(n)*s,vz:-cos(n)*s,turn};
  }
  // One step of the open cloth on the body's velocity v {vx, vy, vz}: steer, then the speed along the
  // travel, then the vertical drag (blocked: a wall stopped the travel just now; glide: the
  // glide ratio times this, by a slower sink). Returns the new
  // {vx, vy, vz, turn}.
  function step(v,yaw,dt,k=1,blocked=false,glide=1){
    const r=steer(v.vx,v.vz,yaw,dt,k),s=hypot(r.vx,r.vz),h=s>1e-9?atan2(-r.vx,-r.vz):yaw,n=horizontal(s,dt,k,blocked);
    return {vx:-sin(h)*n,vy:vertical(v.vy,dt,k,SINK/glide),vz:-cos(h)*n,turn:r.turn};
  }
  // The camera roll (rad) for a step that turned by turn: ROLL at the full turn rate, into the turn.
  const roll=(turn,dt)=>dt>0?max(-1,min(1,turn/(TURN*PI/180*dt)))*ROLL*PI/180:0;
  return {SINK,GLIDE,OPEN,FOLD,BRAKE,BRAKE_MIN,GRAVITY,CARRY,BUILD,TURN,ROLL,HEAD_MIN,WALL_HOLD,
    canOpen,fill,approach,vertical,horizontal,steer,step,roll};
})();

// The glider in the game. game.js calls fly(dt) from its movement step while the cloth is open (instead
// of the walking control and gravity), update(dt) every step after the movement, halt() on pause and
// reset(); the combat trigger calls click(down) while the cloth is in hand. pick, rope: the other climbing
// tools (the cloth cannot be open while hanging on either). state: mode ('folded' | 'open'), k (how open,
// 0..1), held, turn and roll of the last step, opened (where and how fast it last opened), stats.
function gliderSystem(scene,player,fight,pick,rope){
  const R=gliderRules,{min,max,hypot}=Math;
  const fresh=()=>({mode:'folded',k:0,held:false,turn:0,roll:0,speed:0,sink:0,opened:null,blocked:0,
    stats:{opens:0,folds:0,tugs:0,walls:0}});
  const state=fresh();
  // Events and pose inputs for the first-person model; one-shot flags cleared by the combat render.
  const motion={k:0,open:false,tug:false,opened:false,folded:false,speed:0,turn:0};
  const $=id=>typeof document!=='undefined'?document.getElementById(id):null;
  let hudKey='';
  const inHand=()=>fight.state.weapon==='glider';
  const inputs=()=>({held:state.held,inHand:inHand(),swap:!!fight.state.swap,ground:!!player.ground,
    hanging:!!(pick&&pick.hanging),onRope:!!(rope&&rope.holding)||!!player.onRope});
  // Left click with the cloth in hand: held while down. On the ground the bundle only gives a tug.
  function click(down){
    if(!down){state.held=false;return;}
    state.held=true;
    if(player.ground&&state.mode!=='open'){motion.tug=true;state.stats.tugs++;audio.gliderTug&&audio.gliderTug();}
  }
  function open(){
    const p=player;
    state.mode='open';state.stats.opens++;state.opened={x:p.x,y:p.y,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz};
    // The cloth takes over the air control, so no fling carries; no grapple-style pull-up while gliding.
    p.fling=false;p.skid=false;p.sliding=false;p.boost=0;
    motion.opened=true;audio.gliderOpen&&audio.gliderOpen();
  }
  function fold(){
    const p=player;
    state.mode='folded';state.stats.folds++;state.turn=state.roll=0;
    // Folded in the air: the speed carries on under gravity until the landing, as after a rope release.
    if(!p.ground&&!(pick&&pick.hanging)&&!(rope&&rope.holding))p.fling=true;
    motion.folded=true;audio.gliderFold&&audio.gliderFold();
  }
  // The movement step while open: the canopy acts on the body's velocity (game.js then moves the body
  // through the level: walls stop it, the ground lands it).
  function fly(dt){
    const p=player,v=R.step({vx:p.vx,vy:p.vy,vz:p.vz},p.yaw,dt,state.k,state.blocked>0,upgrades.val('glider','glide',1));
    state.blocked=max(0,state.blocked-dt);
    p.vx=v.vx;p.vy=v.vy;p.vz=v.vz;
    state.turn=v.turn;state.roll=R.roll(v.turn,dt);
  }
  // game.js after the level's move while open: hit, the move took speed off the travel (a wall).
  function wall(hit){if(hit){if(!state.blocked)state.stats.walls++;state.blocked=R.WALL_HOLD;}}
  function update(dt){
    const p=player;
    // The button counts only while it stays down with the cloth in hand.
    if(!inHand()||!fight.state.held)state.held=false;
    const want=R.canOpen(inputs());
    if(want&&state.mode!=='open')open();
    else if(!want&&state.mode==='open')fold();
    state.k=R.fill(state.k,state.mode==='open',dt);
    state.speed=hypot(p.vx,p.vz);state.sink=-p.vy;
    Object.assign(motion,{k:state.k,open:state.mode==='open',speed:state.speed,turn:state.roll});
    hud();
  }
  // The wind's level (0..1) and pitch (0..1, with the speed) for the sound loop.
  function wind(){
    if(state.k<=0)return {level:0,pitch:0};
    const s=hypot(player.vx,player.vy,player.vz);
    return {level:state.k*min(1,.35+s/14),pitch:min(1,s/16)};
  }
  function halt(){state.held=false;if(state.mode==='open')fold();}
  function hud(){
    const box=$('gliderHud');if(!box)return;
    const on=inHand(),open=state.mode==='open';
    const key=on+'|'+open+'|'+!!player.ground;
    if(key===hudKey)return;hudKey=key;
    box.style.display=on?'block':'none';
    box.classList.toggle('open',open);
    $('gliderText').textContent=open?'OPEN':'READY';
    $('gliderHint').textContent=open?'RELEASE: FOLD':player.ground?'IN THE AIR: HOLD LMB':'HOLD LMB: OPEN';
  }
  function reset(){
    Object.assign(state,fresh());
    Object.assign(motion,{k:0,open:false,tug:false,opened:false,folded:false,speed:0,turn:0});
    hudKey='';hud();
  }
  return {state,motion,click,fly,wall,update,halt,reset,wind,
    get open(){return state.mode==='open';}};
}
