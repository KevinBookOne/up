'use strict';
// The crystal (docs/concepts/ideas-2026-12-21/crystal-bubble.jpg): a light blue, symmetric crystal that turns
// slowly in the hand. A click deploys it: it floats to chest height where you stand, spins faster and a
// bubble of radius RADIUS forms round it for LIFE seconds. Creatures cannot enter; those already inside are
// pushed out to its surface. Creatures that reach it while you are inside climb onto it and crawl over it
// toward the point above you, keeping SEP apart, so they cover it. The last WARN seconds it flickers and
// cracks; then it bursts, flinging every creature within BURST_RANGE outward and up (they tumble, land and
// come on again after RECOVER), and the crystal is gone. The bubble stays where it was put and holds you: from
// the click to its burst your whole body stays inside, however you move, and its inside is ground under your
// feet, also on a wall: let go and rest on it (bubbleHold). One bubble at a time; STOCK crystals (R refills).
// crystalRules: the pure rules (Node-tested); crystalSwarm: the pure simulation of the creatures (walking,
// climbing the bubble, flung by the burst) on flipper's walk (creature.js); bubbleHold: the player's body in it, pure;
// crystalSystem: the browser side.
const crystalRules = (() => {
  const {sqrt,sin,cos,acos,atan2,min,max,hypot,abs,PI}=Math;
  // STOCK: crystals at the start (more are mined from the walls: HITS pick hits break a cluster for YIELD); LIFE: the bubble's life from the click (s); FORM: its growth to full size;
  // WARN: the flicker and cracks before the burst; RISE: the crystal's float from the hand to its spot;
  // RADIUS: the bubble (m); LIFT: the crystal's height over the feet (chest height); SPIN_HAND / SPIN_OUT:
  // its turn in the hand and deployed (rad/s). AHEAD: it stops this far in front of you (m), so you see it
  // spin; the bubble, centred on it, still holds you.
  const STOCK=1,LIFE=5,FORM=.25,WARN=1.5,RISE=.3,RADIUS=3,LIFT=1.3,AHEAD=.9,SPIN_HAND=1.2,SPIN_OUT=7;
  // BODY_H: a walking creature's height kept clear of the bubble; MARGIN: extra keep-out (m); MOUNT_H: the
  // height over the floor where a creature gets onto the bubble; MOUNT_REACH: how near (centroid to the
  // keep-out ring) it must be; SEP: least distance between climbing creatures' bodies (centroids and the
  // points a step plans); WALK_SEP: the same on the floor; PLAYER_GAP: walkers stop this far from the
  // player; GAIN: a climbing step must bring the body this much nearer the goal (rad); SHUFFLE: with no
  // such step, a step that loses at most this much is taken now and then, so the swarm keeps writhing;
  // FLOOR_CLEAR: climbing feet stay this far over the floor. The swarm is small and quick: SIZE times
  // flipper's size and QUICK times its ground speed (about 3.5 m/s), so lengths below go with SIZE and the
  // gait's times with TIME. PLAYER_GAP: the player's 0.35 m plus half a creature. The swarm's look
  // (docs/concepts/creature/10-pale-webbed-hero.png): SKIN grey-white with faint VEIN lines, legs darkening to
  // TIP at the feet, each creature's skin TINT lighter or darker at random, webs between the legs, no core ball,
  // no orange or red. STANCE: the hub sits this fraction of the gait's low height (low like a spider; the vault
  // still rises to the full tall stalk).
  const SIZE=.5,QUICK=1.5,TIME=SIZE/QUICK,SKIN=0xd2cec8,VEIN=0x8c9cb4,TIP=0x2a2422,TINT=.07,STANCE=.4;
  const BODY_H=.65*SIZE,MARGIN=.08*SIZE,MOUNT_H=.95*SIZE,MOUNT_REACH=.9*SIZE,SEP=1.3*SIZE,WALK_SEP=.85*SIZE,PLAYER_GAP=.35+.35*SIZE,
    GAIN=.02*SIZE,SHUFFLE=.12*SIZE,FLOOR_CLEAR=.15*SIZE;
  // The burst: range from the bubble's centre (m), outward and upward speed (m/s) at the surface, falling
  // off by BURST_FALL at the range's end; gravity; RECOVER: lying still after landing (s); DROP_RECOVER:
  // after dropping off the bubble; BOUNCE: a hard landing bounces back this much; TUMBLE: spin (rad/s).
  // The pile: the bubble's surface holds only so many at SEP (capacity), so the rest climb on the backs of
  // those below, in layers LAYER thick (layer k is the sphere RADIUS + k LAYER), up to LAYERS of them; each
  // layer keeps SEP apart within itself only. BURST_RANGE reaches past the outermost layer.
  // A layer opens once the one below holds FULL of its capacity, so the heap grows layer on layer while the
  // ones under it still fill (a crowd settling at random jams at about 0.6 of capacity).
  const LAYER=.3,LAYERS=8,FULL=.2;
  const BURST_RANGE=RADIUS+LAYERS*LAYER+.6,BURST_OUT=14,BURST_UP=8,BURST_FALL=.45,GRAVITY=20.5,RECOVER=1,DROP_RECOVER=.35,BOUNCE=.3,TUMBLE=[6,14];
  // The swarm, a flood: at most CAP alive (CAPS: the steps ] and [ go through), SPAWN_RATE a second out of
  // the holes, each hole LANES side by side LANE apart, growing to full size at GROW per second; each comes
  // out SPAWN_IN inside the hole's mouth and heads straight out until EXIT past it. BACKOFF: a walker with
  // no step free waits about this long before trying again (the crowd's cost stays low).
  const CAPS=[150,300,600,1000,1500],CAP=600,SPAWN_RATE=90,LANES=3,LANE=.65,GROW=1.35/TIME,SPAWN_IN=.5*SIZE,EXIT=1.2*SIZE,BACKOFF=.12;
  // The speed bar: the swarm's pace (ground, climbing and step cadence alike) times SPEED, from SPEED_MIN to
  // SPEED_MAX in steps of SPEED_STEP. CLIMB: on a wall or the pillar they go this fraction of their ground pace.
  // SCALE_SEP: least distance between bodies of one layer on a wall or the pillar.
  // Out of a rising mass: within FRINGE_IN m above its level.
  const FRINGE_IN=1.2;
  const SPEED=1,SPEED_MIN=.25,SPEED_MAX=3,SPEED_STEP=.25,CLIMB=.7,SCALE_SEP=WALK_SEP;
  // The burst's shock wave: a ring out along the ground to SHOCK_RADIUS in SHOCK_TIME (fast at first); every
  // creature it passes (by distance across the ground, any height) is paralysed when the front reaches it:
  // over onto its back in FLIP, legs up, twitching, for PARALYSE s, then back on its feet in RIGHT.
  const SHOCK_RADIUS=8,SHOCK_TIME=.35,PARALYSE=4,RIGHT=.3,FLIP=.2;
  // far: SHOCK_RADIUS, or the crystal's upgraded reach (upgrades.js), for everything that asks (the swarm, the Caldera's
  // creature, the arena's walkers).
  const shockFar=()=>upgrades.val('crystal','shock',SHOCK_RADIUS);
  const shockFront=(t,far=shockFar())=>t<=0?0:t>=SHOCK_TIME?far:far*(1-(1-t/SHOCK_TIME)**2);
  // When the front reaches distance d (s after the burst), or null past far.
  const shockReach=(d,far=shockFar())=>d<0||d>far?null:SHOCK_TIME*(1-Math.sqrt(1-d/far));
  // Paralysed a s ago: phase (flip, down, right, done) and up, how far over on its back (0 feet down, 1 belly up).
  const ease=k=>k*k*(3-2*k);
  function paralysed(a){
    if(a<0)return {phase:'none',up:0};
    if(a<FLIP)return {phase:'flip',up:ease(a/FLIP)};
    if(a<PARALYSE)return {phase:'down',up:1};
    if(a<PARALYSE+RIGHT)return {phase:'right',up:1-ease((a-PARALYSE)/RIGHT)};
    return {phase:'done',up:0};
  }
  // The dead-insect pose of leg l (0-2) a s into it (seed: the creature's own): out, the foot's distance from
  // the body as a share of its reach (drawn in, curled); lift, its height above the ground the creature lies
  // on as a share of its tall height; both twitch now and then, irregularly, each leg on its own.
  function legsUp(l,a,seed=0){
    const p=seed*7.31+l*2.17,f=x=>Math.sin(x);
    // A twitch: a burst gated by a slow, uneven wave, the jerk itself quick.
    const gate=Math.max(0,f(a*1.9+p)+f(a*.73+p*1.7)*.8-.9)/.9;
    const jerk=f(a*31+p*3)*.6+f(a*47.3+p)*.4;
    const tw=gate*jerk;
    return {out:.42+.08*tw,lift:.62+.14*tw-.04*f(a*2.3+p)};
  }
  const speedClamp=v=>Math.min(SPEED_MAX,Math.max(SPEED_MIN,Math.round((Number.isFinite(+v)?+v:SPEED)/SPEED_STEP)*SPEED_STEP));
  const speedStep=(v,dir)=>speedClamp(speedClamp(v)+Math.sign(dir)*SPEED_STEP);
  // The next cap up (dir 1) or down (-1) from cap.
  function stepCap(cap,dir){
    if(dir>0){const n=CAPS.find(c=>c>cap);return n??CAPS[CAPS.length-1];}
    const n=[...CAPS].reverse().find(c=>c<cap);return n??CAPS[0];
  }
  // The sphere layer k: its radius.
  const layerR=(r,k)=>r+k*LAYER;
  // Whether layer k is open, counts[j] climbers being on layer j.
  const layerOpen=(k,counts,c,r,floorY=0)=>k<=0||(counts[k-1]||0)>=FULL*capacity(c,layerR(r,k-1),floorY);
  // Where a walker whose body is at floor point m gets on: the lowest layer whose ring it stands at (within
  // MOUNT_REACH outside it, or a LAYER further in, under the layer's edge) that free(k, point) says has room
  // at the mount point and something under it (the swarm: a body of layer k-1 within SEP below), MOUNT_H up the layer on the walker's side. {k, r, n (unit, from the centre), at} or null.
  function mountLayer(c,r,floorY,m,free){
    const dx=m[0]-c[0],dz=m[1]-c[2],d=hypot(dx,dz);
    if(d<1e-6)return null;
    for(let k=0;k<LAYERS;k++){
      const rk=layerR(r,k),ring=keepOut(c,rk,floorY);
      if(d>=ring+MOUNT_REACH)continue;
      if(d<ring-LAYER-MOUNT_REACH)return null;
      const y=floorY+MOUNT_H-c[1],hr=sqrt(max(0,rk*rk-y*y)),n=[dx/d*hr/rk,y/rk,dz/d*hr/rk],at=add(c,mul(n,rk));
      if(free(k,at))return {k,r:rk,n,at};
    }
    return null;
  }
  // How many bodies a sphere (centre c, radius r) can hold above floorY+FLOOR_CLEAR at least sep apart: hexagonal
  // packing (0.9069 of the area in discs of diameter sep) of that part of the sphere. An upper bound; a crowd
  // that settles at random fills about 60% of it.
  function capacity(c,r,floorY=0,sep=SEP){
    const h=Math.min(2*r,Math.max(0,c[1]+r-(floorY+FLOOR_CLEAR)));
    return Math.floor(.9069*2*PI*r*h/(PI*sep*sep/4));
  }
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a);return l>1e-12?mul(a,1/l):[0,1,0];};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const clamp=(x,a,b)=>min(b,max(a,x));
  // The angle (rad) between two unit vectors: the distance along the sphere in radii.
  const angle=(a,b)=>acos(clamp(dot(a,b),-1,1));

  // ---------- the bubble's life ----------
  // life: this bubble's (LIFE, longer with the upgrade). age: seconds since the click. 'form' (growing), 'hold', 'warn' (flicker and cracks), 'burst' (over).
  function phase(age,life=LIFE){return age<0?'none':age<FORM?'form':age<life-WARN?'hold':age<life?'warn':'burst';}
  // The radius at age: eased out over FORM, full until life, then 0.
  function radiusAt(age,life=LIFE){
    if(age<0||age>=life)return 0;
    const k=min(1,age/FORM);return RADIUS*(1-(1-k)**3);
  }
  const left=(age,life=LIFE)=>max(0,life-age);
  // How far into the warning (0 before it, 1 at the burst).
  const warnK=(age,life=LIFE)=>clamp((age-(life-WARN))/WARN,0,1);
  // The bubble's brightness: 1, but in the warning it drops out in flickers that come faster to the end.
  function flicker(age,life=LIFE){
    const k=warnK(age,life);if(k<=0)return 1;
    const rate=3+11*k,f=((age-(life-WARN))*rate)%1;
    return f<.25+.25*k?.3:1;
  }

  // ---------- the sphere ----------
  // A point p inside the sphere (c, r) projected out to its surface: {point, normal}; null outside.
  function contain(p,c,r){
    const d=sub(p,c),l=len(d);
    if(l>=r)return null;
    const n=l>1e-9?mul(d,1/l):[0,1,0];
    return {point:add(c,mul(n,r)),normal:n};
  }
  const inside=(p,c,r,tol=0)=>len(sub(p,c))<r-tol;
  // The sphere's horizontal radius at height y (0 where the plane misses it).
  function ringAt(c,r,y){const h=y-c[1];return abs(h)<r?sqrt(r*r-h*h):0;}
  // How far (horizontally) from the centre a walking creature must keep: the widest the sphere is between
  // the floor and BODY_H over it, plus MARGIN. 0 when the bubble does not reach that band.
  function keepOut(c,r,floorY){
    const y0=floorY,y1=floorY+BODY_H;
    const w=c[1]>=y0&&c[1]<=y1?r:max(ringAt(c,r,y0),ringAt(c,r,y1));
    return w>0?w+MARGIN:0;
  }
  // A floor point (x, z) pushed out to ro from the centre's (x, z); null when it is already out.
  function pushOut(x,z,c,ro){
    let dx=x-c[0],dz=z-c[2],d=hypot(dx,dz);
    if(d>=ro)return null;
    if(d<1e-9){dx=1;dz=0;d=1;}
    return [c[0]+dx/d*ro,c[2]+dz/d*ro];
  }
  // ---------- the bubble holds you ----------
  // Your body: balls of radius BODY, the lowest on your feet, the highest under HEAD m. The feet's place p {x,y,z} is in the bubble
  // (c, r) when both of those are. STEP: walking out over its curved floor you rise at most this much at once (m); REST: its
  // floor can be stood on out to this share of its width (45 degrees), steeper you slide back; LOST: further out than this in
  // one step the body was put elsewhere (T, a new start), and the bubble lets it go (m).
  const BODY=.35,HEAD=1.8,STEP=.35,REST=.7,LOST=1.5;
  // The lowest and the highest place for the feet, h m from its axis.
  const lowIn=(c,r,h)=>{const q=r-BODY;return h<q?c[1]-BODY-sqrt(q*q-h*h):Infinity;};
  const highIn=(c,r,h)=>{const q=r-BODY;return h<q?c[1]-HEAD+BODY+sqrt(q*q-h*h):-Infinity;};
  const restIn=(r,h)=>h<=REST*(r-BODY)+1e-9;
  const fitsIn=(c,r,p,tol=1e-6)=>{const h=hypot(p.x-c[0],p.z-c[2]);return p.y>=lowIn(c,r,h)-tol&&p.y<=highIn(c,r,h)+tol;};
  // How far from its axis the feet can go sideways from height y: also up its floor, where that can be stood on.
  function wideIn(c,r,y){
    const q=r-BODY,at=d=>abs(d)<q?sqrt(q*q-d*d):0,a=y+BODY-c[1],b=y+HEAD-BODY-c[1];
    return min(max(at(a),a<0?min(REST*q,at(min(0,a+STEP))):0),at(b));
  }
  // The feet were at from, in the bubble, and would be at p: where they stay in it, or null if p is in it. Sideways first, so that
  // running against it does not carry you up; its steep lower side leads down and in.
  function holdIn(c,r,from,p){
    if(fitsIn(c,r,p))return null;
    const q=r-BODY,w=wideIn(c,r,from.y);let x=p.x-c[0],z=p.z-c[2],h=hypot(x,z),y=p.y;
    if(h>w){x*=w/h;z*=w/h;h=w;}
    if(y>=lowIn(c,r,h))y=min(y,highIn(c,r,h));
    else if(restIn(r,h))y=lowIn(c,r,h);
    else{const d=y+BODY-c[1],k=q/hypot(h,d);x*=k;z*=k;y=c[1]-BODY+d*k;}
    return {x:c[0]+x,y,z:c[2]+z};
  }
  // Its centre, moved as little as it takes for a body with its feet at p to be in it.
  function around(c,r,p){
    for(let i=0;i<12;i++)for(const h of [BODY,HEAD-BODY]){const o=[p.x,p.y+h,p.z],d=sub(c,o),l=len(d),q=r-BODY-.01;if(l>q)c=add(o,mul(d,q/l));}
    return c;
  }
  // Its centre for one who hangs on a wall (n: the wall's normal {x,z}; s: 1 or -1, the side the crystal floats on).
  const onWall=(p,n,s)=>[p.x+n.x*.2+n.z*s*.7,p.y+1.75,p.z+n.z*.2-n.x*s*.7];
  // The climbing goal as a unit direction from the centre: the point on the bubble over the player
  // (straight up when the player is at the centre); from outside, the point nearest the player.
  function goalDir(c,r,player){
    const dx=player[0]-c[0],dz=player[2]-c[2],h=hypot(dx,dz);
    if(h>=r)return unit([dx,player[1]-c[1],dz]);
    return unit([dx,sqrt(r*r-h*h),dz]);
  }
  // A chart: the tangent plane at the sphere point c + r n, with Y along n and Z as near zHint as the
  // plane allows. Walking points are [x, z] in it; the ground under them is the sphere (ground).
  function chart(c,r,n,zHint=[0,0,1]){
    const Y=unit(n);
    let Z=sub(zHint,mul(Y,dot(zHint,Y)));
    if(len(Z)<1e-6){const a=abs(Y[1])<.9?[0,1,0]:[1,0,0];Z=sub(a,mul(Y,dot(a,Y)));}
    Z=unit(Z);
    const X=cross(Y,Z);
    return {c:c.slice(),r,o:add(c,mul(Y,r)),X,Y,Z};
  }
  // The sphere's height under chart point (x, z), measured along the chart's Y from its plane.
  function ground(ch,x,z){const q=ch.r*ch.r-x*x-z*z;return (q>0?sqrt(q):0)-ch.r;}
  // The world point at chart (x, z), h over the sphere (along the chart's Y).
  function toWorld(ch,x,z,h=0){
    const y=ground(ch,x,z)+h;
    return [ch.o[0]+ch.X[0]*x+ch.Y[0]*y+ch.Z[0]*z,ch.o[1]+ch.X[1]*x+ch.Y[1]*y+ch.Z[1]*z,ch.o[2]+ch.X[2]*x+ch.Y[2]*y+ch.Z[2]*z];
  }
  // A world point's chart (x, z).
  function toChart(ch,p){const d=sub(p,ch.o);return [dot(d,ch.X),dot(d,ch.Z)];}
  // A world direction's chart (x, z).
  const dirToChart=(ch,v)=>[dot(v,ch.X),dot(v,ch.Z)];
  // The unit direction from the centre to chart point (x, z) on the sphere.
  const normalAt=(ch,x,z)=>unit(sub(toWorld(ch,x,z),ch.c));

  // ---------- the burst ----------
  // The velocity a burst at centre c gives a creature whose body is at pos: outward (horizontally, or
  // along i's angle when right over the centre) at BURST_OUT and up at BURST_UP, plus a little more up the
  // higher on the bubble it sits, falling off by BURST_FALL from the surface to BURST_RANGE. null if out of range.
  function burst(pos,c,i=0){
    const d=sub(pos,c),l=len(d);
    if(l>BURST_RANGE)return null;
    let hx=d[0],hz=d[2],h=hypot(hx,hz);
    if(h<1e-3){hx=cos(i*2.4);hz=sin(i*2.4);h=1;}
    const k=1-BURST_FALL*clamp((l-RADIUS)/(BURST_RANGE-RADIUS),0,1);
    const up=l>1e-9?max(0,d[1]/l):1;
    return [hx/h*BURST_OUT*k,(BURST_UP+3*up)*k,hz/h*BURST_OUT*k];
  }

  // ---------- mining (the wall clusters) ----------
  // HITS: pick hits that break a cluster; YIELD: crystals it gives; CLUSTER_R: its hit sphere (m).
  const HITS=3,YIELD=1,CLUSTER_R=.4;
  // Distance along the unit ray (eye, dir: {x,y,z}) to a cluster's sphere, or Infinity.
  function rayCluster(eye,dir,cl){
    const ox=eye.x-cl.x,oy=eye.y-cl.y,oz=eye.z-cl.z,b=ox*dir.x+oy*dir.y+oz*dir.z,c=ox*ox+oy*oy+oz*oz-CLUSTER_R*CLUSTER_R,q=b*b-c;
    if(q<0)return Infinity;
    const t=-b-sqrt(q);return t>=0?t:(c<0?0:Infinity);
  }
  // One pick hit on a cluster (state {hits}): {hits, broke, got}. A broken cluster gives nothing more.
  function mineHit(cl){
    if(cl.hits>=HITS)return {hits:cl.hits,broke:false,got:0};
    cl.hits++;const broke=cl.hits>=HITS;
    return {hits:cl.hits,broke,got:broke?YIELD:0};
  }

  // ---------- the stock ----------
  const canDeploy=(stock,active)=>stock>0&&!active;
  const take=stock=>stock>0?{ok:true,stock:stock-1}:{ok:false,stock};

  return {FRINGE_IN,SHOCK_RADIUS,SHOCK_TIME,PARALYSE,RIGHT,FLIP,shockFar,shockFront,shockReach,paralysed,legsUp,SPEED,SPEED_MIN,SPEED_MAX,SPEED_STEP,CLIMB,SCALE_SEP,speedClamp,speedStep,SIZE,QUICK,TIME,SKIN,VEIN,TIP,TINT,STANCE,LAYER,LAYERS,CAPS,SPAWN_RATE,LANES,LANE,BACKOFF,FULL,layerOpen,stepCap,layerR,capacity,mountLayer,SPAWN_IN,EXIT,STOCK,LIFE,FORM,WARN,RISE,RADIUS,LIFT,AHEAD,SPIN_HAND,SPIN_OUT,BODY_H,MARGIN,MOUNT_H,MOUNT_REACH,SEP,WALK_SEP,PLAYER_GAP,
    GAIN,SHUFFLE,FLOOR_CLEAR,BURST_RANGE,BURST_OUT,BURST_UP,BURST_FALL,GRAVITY,RECOVER,DROP_RECOVER,BOUNCE,TUMBLE,CAP,GROW,
    HITS,YIELD,CLUSTER_R,rayCluster,mineHit,v:{add,sub,mul,dot,len,unit,cross,angle},phase,radiusAt,left,warnK,flicker,contain,inside,ringAt,keepOut,pushOut,goalDir,
    BODY,HEAD,STEP,REST,LOST,lowIn,highIn,restIn,fitsIn,wideIn,holdIn,around,onWall,
    chart,ground,toWorld,toChart,dirToChart,normalAt,burst,canDeploy,take};
})();

// The player's body p in the bubble (no drawing; runs in Node). bubble(): the one that is up, {c}, or null; space: the level's
// collision (caveKit, stoneKit) or null. active: it holds the body. For what moves the body: floor(x,z): its ground to stand
// on there; low, high(x,z): the feet's lowest and highest; wall(m,y): keeps {x,z} in; fits(x,y,z). keep(): after each step,
// puts a body that got out back in. No rock knows of this floor: not the ledges, nor the creatures. p.onBubble: you stand on it.
function bubbleHold(p,bubble,space){
  const R=crystalRules,r=R.RADIUS,{hypot,min,max}=Math;
  // last: the body's last place in it; feet: where they touch it.
  let b=null,last=null;const feet=[0,0,0];
  function now(){
    const q=bubble();
    // A new one: round the body, wherever it was put.
    if(q!==b){b=q;if(b){b.c=R.around(b.c,r,p);last={x:p.x,y:p.y,z:p.z};}}
    return b&&!b.lost?b:null;
  }
  const off=(x,z)=>hypot(x-b.c[0],z-b.c[2]);
  const low=(x,z)=>now()?R.lowIn(b.c,r,off(x,z)):-Infinity,high=(x,z)=>now()?R.highIn(b.c,r,off(x,z)):Infinity;
  const floor=(x,z)=>now()&&R.restIn(r,off(x,z))?R.lowIn(b.c,r,off(x,z)):-Infinity,fits=(x,y,z)=>!now()||R.fitsIn(b.c,r,{x,y,z});
  function wall(m,y){if(!now())return;const h=off(m.x,m.z),w=R.wideIn(b.c,r,y);if(h>w){m.x=b.c[0]+(m.x-b.c[0])*w/h;m.z=b.c[2]+(m.z-b.c[2])*w/h;}}
  function keep(){
    p.onBubble=false;if(!now())return;
    const q=R.holdIn(b.c,r,last,p);
    if(q){
      if(hypot(p.x-last.x,p.y-last.y,p.z-last.z)>R.LOST){b.lost=true;return;}
      // Rock wins: then only up or down, only sideways, or back to the last good place.
      const tall=p.crouch||p.sliding?1.25:R.HEAD,ok=a=>R.fitsIn(b.c,r,a)&&!(space&&space.insideBody(a.x,a.y,a.z,tall));
      const a=[q,{x:last.x,y:q.y,z:last.z},{x:q.x,y:last.y,z:q.z}].find(ok)||last;
      // The speed into it is gone: on its steep lower side only that, to slide down it; else sideways and up or down each
      // by itself. Held up: that is ground.
      const x=p.x-a.x,y=p.y-a.y,z=p.z-a.z,up=y<-1e-7,steep=up&&a===q&&!R.restIn(r,off(a.x,a.z)),k=steep?y:0;
      const v=max(0,p.vx*x+p.vy*k+p.vz*z)/(x*x+k*k+z*z||1);p.vx-=x*v;p.vy-=k*v;p.vz-=z*v;
      if(y>1e-7)p.vy=min(0,p.vy);else if(up&&!steep&&p.vy<=0){p.vy=0;p.ground=true;p.fling=p.ropeFling=false;}
      p.x=a.x;p.y=a.y;p.z=a.z;
    }
    last.x=p.x;last.y=p.y;last.z=p.z;
    p.onBubble=!!p.ground&&p.y<low(p.x,p.z)+.11&&!(space&&space.floorAt(p.x,p.z,p.y)>p.y-.03);
    if(p.onBubble){const d=[p.x-b.c[0],p.y+R.BODY-b.c[1],p.z-b.c[2]],k=r/hypot(...d);for(let i=0;i<3;i++)feet[i]=b.c[i]+d[i]*k;}
  }
  // Another frame (the walking giant: full-room.js, body.moves): the body has been told anew by f([x,y,z]) -> [x,y,z], and so is its last place here.
  function turn(f){if(!last)return;[last.x,last.y,last.z]=f([last.x,last.y+.9,last.z]);last.y-=.9;const q=f(feet);for(let i=0;i<3;i++)feet[i]=q[i];}
  return {keep,low,high,floor,fits,wall,feet,turn,get active(){return !!now();}};
}

// The creatures of a room with a bubble, as a pure simulation (no drawing): a flood of them pours out of the
// holes, walks at the player on a small quick flipper gait, climbs the bubble and piles up on it in layers,
// and flies when it bursts. cfg: {holes: [{mouth:[x,z],dir:[x,z]}], floorY, walkable(x,z), half, rand, cap}.
// Each creature: mode 'walk' (on the floor), 'climb' (on the bubble's layer `layer`, in its chart ch) or
// 'fly' (thrown, at p with velocity v, tumbling by spin about axis from basis); w: its walker (in floor
// coordinates, or the chart's while climbing); size: growth out of the hole. Keeping apart goes through a
// spatial hash rebuilt each update, so an update costs O(n).
function crystalSwarm(cfg){
  const R=crystalRules,F=flipperKind({scale:R.SIZE,time:R.TIME}),{add,sub,mul,dot,len,unit,angle}=R.v;
  const {min,max,hypot,atan2,sin,cos,sqrt,PI,floor}=Math;
  const rand=cfg.rand||Math.random,floorY=cfg.floorY||0,surfaces=cfg.surfaces||[];
  const walkable=cfg.walkable,groundAt=cfg.groundAt||(()=>floorY);
  let cap=cfg.cap??R.CAP,speed=R.speedClamp(cfg.speed??R.SPEED),swallowT=0;
  const list=[];let clock=0,nextId=0,due=0;
  const events=[];
  const mean=f=>[(f[0][0]+f[1][0]+f[2][0])/3,(f[0][1]+f[1][1]+f[2][1])/3];
  // A creature's body (feet centroid) in the world, on the floor or on the bubble.
  function centroid(c){
    if(c.mode==='fly')return c.p.slice();
    const m=mean(c.w.feet);
    return c.mode==='climb'?R.toWorld(c.ch,m[0],m[1]):c.mode==='scale'?sworld(c,m[0],m[1]):[m[0],c.fy,m[1]];
  }
  // Where a planned step leaves the body (its c1), or null.
  function planned(c){
    if(c.mode==='fly'||!c.w.step)return null;
    const q=c.w.step.c1;
    return c.mode==='climb'?R.toWorld(c.ch,q[0],q[1]):c.mode==='scale'?sworld(c,q[0],q[1]):[q[0],c.fy,q[1]];
  }
  // The hub in the world (for the inside count and the burst).
  function hub(c){
    if(c.mode==='fly')return [c.p[0]+c.basis[1][0]*F.LOW,c.p[1]+c.basis[1][1]*F.LOW,c.p[2]+c.basis[1][2]*F.LOW];
    // The model grows about the hub's ground point (flipper's place), so only its height scales.
    const p=F.pose(c.w),x=p.hub[0],z=p.hub[2],h=.045*F.SCALE+p.hub[1]*c.size;
    return c.mode==='climb'?R.toWorld(c.ch,x,z,h):c.mode==='scale'?sworld(c,x,z,h):[x,c.fy+h,z];
  }
  // The spatial hash: bodies (now, and where their steps end) in cubes CELL wide, with their layer (-1: the floor).
  const CELL=R.SEP,grid=new Map(),counts=new Array(R.LAYERS).fill(0);
  const key=(i,j,k)=>((i+512)*1024+(j+512))*1024+(k+512);
  function put(id,q,layer){const k=key(floor(q[0]/CELL),floor(q[1]/CELL),floor(q[2]/CELL));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push({id,q,layer});}
  // f(o) for every body in the cells within d of p, until one returns false; whether all passed.
  function every(p,d,f){
    const i0=floor((p[0]-d)/CELL),i1=floor((p[0]+d)/CELL),j0=floor((p[1]-d)/CELL),j1=floor((p[1]+d)/CELL),k0=floor((p[2]-d)/CELL),k1=floor((p[2]+d)/CELL);
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(let k=k0;k<=k1;k++){const a=grid.get(key(i,j,k));if(a)for(const o of a)if(!f(o))return false;}
    return true;
  }
  const gap=(o,p)=>hypot(o.q[0]-p[0],o.q[1]-p[1],o.q[2]-p[2]);
  // Room on layer at p: no other body of that layer nearer than d.
  const clearIn=(layer,id,p,d)=>every(p,d,o=>o.id===id||o.layer!==layer||gap(o,p)>=d);
  // Something to stand on at p on layer k over the bubble centred at bc: the bubble itself (layer 0) or a
  // body of layer k-1 within SEP of the point under p.
  function held(k,id,p,bc){
    if(k<=0)return true;
    const d=sub(p,bc),l=len(d),below=add(bc,mul(d,(l-R.LAYER)/l));
    return !every(below,R.SEP,o=>o.id===id||o.layer!==k-1||gap(o,below)>=R.SEP);
  }
  // A floor step ending at p (from the body at from): no other body nearer than WALK_SEP, walkers or the low
  // climbers of the heap, except that a step moving away from another walker is allowed (so two that came
  // out or landed on top of each other can part).
  const floorOk=(id,from,p)=>every(p,R.WALK_SEP,o=>{if(o.id===id)return true;const d=gap(o,p);return d>=R.WALK_SEP||(o.layer<0&&d>gap(o,from)+.05);});
  // A body's id in the hash: its layer (-1 on a floor, the bubble's layers 0..), or 10 + its layer on a wall or the pillar.
  const gid=c=>c.mode==='scale'?10+c.layer:c.layer;

  // ---------- on a wall or the pillar (cfg.surfaces) ----------
  // A creature in mode 'scale' walks on surface c.surf in a chart anchored at the surface point c.at ([s, v]):
  // chart z runs up the surface's profile (arc length s), chart x across it (v, times the surface's width
  // there, mv); c.layer: 0 on the rock, k on the backs of layer k-1, LAYER further out along the normal.
  // The surface (pillar.js): at(s, v) -> {p, n, tu (unit, up the profile), tv (unit, across), mv};
  // len; fromFloor(x, z) -> [s, v] on its flat start; exit (s past which it steps off onto a floor at exitY)
  // or stop (s it climbs no higher than).
  function frameAt(sf,at){const q=sf.at(at[0],at[1]),Y=q.n,Z=q.tu,X=R.v.cross(Y,Z);return {q,X,Y,Z,o:q.p,sg:dot(X,q.tv)<0?-1:1,mv:max(q.mv,.05)};}
  const toParam=(c,x,z)=>[c.at[0]+z,c.at[1]+c.fr.sg*x/c.fr.mv];
  const fromParam=(c,s,v)=>[(v-c.at[1])*c.fr.mv*c.fr.sg,s-c.at[0]];
  // The world point at chart (x, z), h out along the normal, on layer k (its own by default).
  // (Out on a layer the normal is averaged over the offset either way up the profile, so a body riding the
  // backs of others round a tight corner, the cap's lip, swings round it no faster than one on the rock.)
  function sworld(c,x,z,h=0,k=c.layer){
    const [s,v]=toParam(c,x,z),q=c.surf.at(s,v),o=h+k*R.LAYER;let n=q.n;
    if(o>.15){const a=c.surf.at(s-o,v).n,b=c.surf.at(s+o,v).n;n=unit([a[0]+2*n[0]+b[0],a[1]+2*n[1]+b[1],a[2]+2*n[2]+b[2]]);}
    return [q.p[0]+n[0]*o,q.p[1]+n[1]*o,q.p[2]+n[2]*o];
  }
  const wrapTo=(a,ref)=>ref+Math.atan2(Math.sin(a-ref),Math.cos(a-ref));
  // From the floor onto surface sf: the feet keep their places (the surface starts flat on the floor).
  function enter(c,sf){
    const w=c.w,ps=w.feet.map(f=>sf.fromFloor(f[0],f[1]));
    for(const q of ps)q[1]=wrapTo(q[1],ps[0][1]);
    const m=[(ps[0][0]+ps[1][0]+ps[2][0])/3,(ps[0][1]+ps[1][1]+ps[2][1])/3];
    Object.assign(c,{mode:'scale',surf:sf,at:m,layer:0,wait:0,stuck:0,since:clock,from:{mode:'walk'}});c.fr=frameAt(sf,m);
    const d=[-sin(w.heading),0,-cos(w.heading)],hx=dot(d,c.fr.X),hz=dot(d,c.fr.Z);
    w.feet=ps.map(q=>fromParam(c,q[0],q[1]));w.heading=atan2(-hx,-hz);
  }
  // After a step: the chart re-anchored on the body (feet and heading carried over; the charts are aligned).
  function rechartS(c){
    const ps=c.w.feet.map(f=>toParam(c,f[0],f[1]));
    c.at=[(ps[0][0]+ps[1][0]+ps[2][0])/3,(ps[0][1]+ps[1][1]+ps[2][1])/3];c.fr=frameAt(c.surf,c.at);
    c.w.feet=ps.map(q=>fromParam(c,q[0],q[1]));
  }
  // Off the surface's flat end onto the floor there (the cap's top).
  function leave(c){
    const w=c.w,sf=c.surf,fr=c.fr,f=[-sin(w.heading),-cos(w.heading)],d=add(mul(fr.X,f[0]),mul(fr.Z,f[1]));
    w.feet=w.feet.map(q=>{const p=sworld(c,q[0],q[1],0,0);return [p[0],p[2]];});
    w.heading=atan2(-d[0],-d[2]);
    Object.assign(c,{mode:'walk',fy:sf.exitY,layer:-1,surf:null,at:null,fr:null,since:clock,from:{mode:'scale'}});
  }
  // Room on layer k at chart (x, z): no body of that layer within SCALE_SEP (on the rock, no walker either), and
  // something under it (layer k-1 within 1.5 SCALE_SEP of the point below).
  function roomAt(c,x,z,k){
    const p=sworld(c,x,z,0,k),g=10+k,d=R.SCALE_SEP;
    if(!every(p,d,o=>o.id===c.id||(o.layer!==g&&(k>0||o.layer!==-1))||gap(o,p)>=d))return false;
    if(k===0)return true;
    const q=sworld(c,x,z,0,k-1),d2=d*1.5;
    return !every(q,d2,o=>o.id===c.id||o.layer!==g-1||gap(o,q)>=d2);
  }
  function scale(c,dt,b){
    const w=c.w,sf=c.surf,before=w.phase;
    // A live bubble set down over it (at the cap's rim): thrown off.
    if(b){const p=hub(c);if(R.inside(p,b.c,b.r+.15)){const n=unit(sub(p,b.c));fling(c,add(mul(n,5),[0,3,0]),R.DROP_RECOVER);return;}}
    F.advance(w,dt,()=>null,()=>false);
    if(before==='step'&&w.phase==='pause')rechartS(c);
    if(w.phase!=='pause')return;
    const s=c.at[0];
    if(sf.exit!=null&&s>=sf.exit&&c.layer===0){leave(c);return;}
    c.wait-=dt;if(c.wait>0)return;
    // (A room with a ceiling for climbers, cfg.ceilY(): the rising mass's fringe, they keep just ahead of it.)
    const up=(sf.stop==null||s<sf.stop)&&(!cfg.ceilY||centroid(c)[1]<cfg.ceilY());
    const okF=q=>{const t=toParam(c,q[0],q[1]);if(t[0]<0||t[0]>sf.len)return false;
      if(b&&R.inside(sworld(c,q[0],q[1]),b.c,b.r+.1))return false;return true;};
    const bodyF=q=>okF(q)&&roomAt(c,q[0],q[1],c.layer);
    let p=null;
    if(up){p=F.plan(w,[0,1],okF,bodyF);if(p&&p.c1[1]<.02)p=null;}
    if(!p){
      // Blocked: down a layer where there is room, else (stuck a while) out onto the backs of those ahead,
      // else now and then a shuffle that loses little height.
      const m=mean(w.feet);
      if(up)c.stuck++;
      if(c.layer>0&&roomAt(c,m[0],m[1],c.layer-1)){c.layer--;c.shift++;}
      else if(up&&c.stuck>=2&&c.layer<R.LAYERS-1&&roomAt(c,m[0],m[1],c.layer+1)){c.layer++;c.shift++;c.stuck=0;}
      else if(rand()<.5){
        const a=rand()*PI*2,q=F.plan(w,[cos(a),sin(a)],okF,bodyF);
        if(q&&q.c1[1]>-.1&&(up||q.c1[1]<=0))p=q;
      }
      if(c.shift&&!p)put(c.id,centroid(c),gid(c));
    }
    if(p){
      Object.assign(w,{phase:'step',s:0,step:p,zig:p.zig,heading:atan2(-p.f[0],-p.f[1])});w.glow[p.leg]=1;
      put(c.id,sworld(c,p.c1[0],p.c1[1]),gid(c));c.wait=0;if(up&&p.c1[1]>=.02)c.stuck=0;
    }else c.wait=(.2+rand()*.4)*R.TIME;
  }

  // The spawn spots: LANES across each hole, SPAWN_IN inside its mouth.
  const lanes=[];
  for(const h of cfg.holes)for(let i=0;i<R.LANES;i++){
    const o=(i-(R.LANES-1)/2)*R.LANE,[mx,mz]=h.mouth,[dx,dz]=h.dir;
    lanes.push({h,at:[mx-dx*R.SPAWN_IN+dz*o,mz-dz*R.SPAWN_IN-dx*o]});
  }
  // Out of a lane with no walker within 1.5 WALK_SEP of its spot; null if every lane is taken.
  // A room with a rising mass gives cfg.massY() (its level) and cfg.pick(rand, y)
  // ({sf, s, v}: a place on a wall or the pillar at height y): creatures come out of the mass onto a surface
  // just above it, and any it swallows come out again there.
  function surfaceAt(c,y){
    for(let t=0;t<6;t++){
      const q=cfg.pick(rand,y);if(!q)return false;
      const sf=q.sf;
      Object.assign(c,{mode:'scale',surf:sf,at:[q.s,q.v],layer:0,wait:0,stuck:0,since:clock,from:{mode:'scale'},exit:false,fy:floorY,para:null,paraLand:false,shockAt:null});
      c.fr=frameAt(sf,c.at);
      if(!roomAt(c,0,0,0))continue;
      c.w=F.walker([0,0],PI,{rand,wait:.2*R.TIME,side:rand()<.5?1:-1});
      if(!c.goal)c.goal={wall:-1};
      c.shift++;put(c.id,centroid(c),gid(c));
      return true;
    }
    return false;
  }
  function spawn(){
    if(cfg.massY&&cfg.massY()>.6){
      const c={id:nextId++,mode:'scale',layer:0,fy:floorY,surf:null,at:null,fr:null,stuck:0,shift:0,goal:null,w:null,size:.16,clock:0,hole:null,exit:false,
        wait:0,ch:null,p:null,v:null,axis:null,spin:0,ang:0,basis:null,since:clock,from:null};
      if(cfg.assign)cfg.assign(c,rand);
      if(!surfaceAt(c,cfg.massY()+rand()*R.FRINGE_IN))return null;
      list.push(c);events.push({type:'spawn',id:c.id});return c;
    }
    const n=lanes.length,s=floor(rand()*n);
    for(let t=0;t<n;t++){
      const L=lanes[(s+t)%n],at=[L.at[0],floorY,L.at[1]];
      if(!every(at,R.WALK_SEP*1.5,o=>o.layer>=0||gap(o,at)>=R.WALK_SEP*1.5))continue;
      const [dx,dz]=L.h.dir,heading=atan2(-dx,-dz);
      const c={id:nextId++,mode:'walk',layer:-1,fy:floorY,surf:null,at:null,fr:null,stuck:0,shift:0,goal:null,w:F.walker([at[0],at[2]],heading,{rand,wait:.35*R.TIME,side:rand()<.5?1:-1}),size:.16,clock:0,hole:L.h,exit:true,
        wait:0,ch:null,p:null,v:null,axis:null,spin:0,ang:0,basis:null,since:clock,from:null};
      if(cfg.assign)cfg.assign(c,rand);
      list.push(c);events.push({type:'spawn',id:c.id});put(c.id,centroid(c),-1);
      return c;
    }
    return null;
  }
  // Moves a walker's every point by (dx, dz).
  function shiftWalker(w,dx,dz){
    const s=q=>{q[0]+=dx;q[1]+=dz;};
    w.feet.forEach(s);
    if(w.step){const t=w.step;[t.from,t.land,t.M,t.c0,t.c1].forEach(s);}
  }
  // The yaw basis of a heading ([X, Y, Z] columns: -Z along the heading).
  function yawBasis(h){const f=[-sin(h),0,-cos(h)];return [[-f[2],0,f[0]],[0,1,0],mul(f,-1)];}
  // Throws a creature: from its body, at velocity v; orientation from its current frame.
  function fling(c,v,recover){
    const body=centroid(c);
    const basis=c.mode==='climb'?[c.ch.X,c.ch.Y,c.ch.Z]:c.mode==='scale'?[c.fr.X,c.fr.Y,c.fr.Z]:yawBasis(c.w.heading);
    const a=unit([rand()-.5,rand()-.5,rand()-.5]);
    Object.assign(c,{mode:'fly',layer:-1,surf:null,p:body,v:v.slice(),axis:a,spin:R.TUMBLE[0]+rand()*(R.TUMBLE[1]-R.TUMBLE[0]),ang:0,basis,recover,since:clock,ch:null});
  }
  // One that was killed: whoever took it out of the list gives it here. It stays as it is, swells and bursts (burst.js): events 'swell' {at, until}, 'burst' {at, feet, n, size}.
  const dying=[];
  function die(c){const B=burstRules;c.pop=B.SWELL+(dying.length?rand()*B.CROWD:0);c.was=c.size;c.para=null;c.popT=0;if(dying.length<90){dying.push(c);events.push({type:'swell',at:hub(c),until:c.pop});}}
  const out=(c,q)=>c.mode==='climb'?R.toWorld(c.ch,q[0],q[2]):c.mode==='scale'?sworld(c,q[0],q[2]):[q[0],c.fy+q[1],q[2]];
  function swell(dt){
    for(let i=dying.length;i-->0;){
      const c=dying[i],B=burstRules;c.popT+=dt;if(c.popT<c.pop){c.size=c.was*B.swell(1-(c.pop-c.popT)/B.SWELL);continue;}
      c.size=c.was;const at=hub(c),n=c.mode==='climb'?c.ch.Y:c.mode==='scale'?c.fr.Y:null;
      events.push({type:'burst',at,feet:c.mode==='fly'?[0,1,2].map(k=>[at[0]+.4*cos(k*2.1),at[1],at[2]+.4*sin(k*2.1)]):F.pose(c.w).feet.map(q=>out(c,q)),n,size:.8*c.size});dying.splice(i,1);
    }
  }
  // The bubble and player of this update: bubble {c, r, age} or null; player [x, y, z] (the chest).
  function update(dt,env){
    clock+=dt;swell(dt);
    const b=env.bubble&&env.bubble.r>0?env.bubble:null,pl=env.player;
    const inBubble=!!b&&R.inside(pl,b.c,b.r);
    const mountable=!!b&&b.age>=R.FORM&&inBubble;
    const goal=b?R.goalDir(b.c,b.r,pl):null;
    grid.clear();counts.fill(0);
    for(const c of list){
      if(c.mode==='fly')continue;
      if(c.mode==='climb')counts[c.layer]++;
      const g=gid(c);put(c.id,centroid(c),g);const n=planned(c);if(n)put(c.id,n,g);
    }
    // The flood: SPAWN_RATE a second while fewer than cap are about, each at a free lane.
    if(list.length>=cap)due=0;else due=min(due+dt*R.SPAWN_RATE,R.LANES*cfg.holes.length);
    while(due>=1&&list.length<cap&&spawn())due--;
    // The speed bar runs the walk, the climb and the step cadence (not falling) at speed times their pace.
    const mdt=dt*speed;
    // Swallowed by a rising mass: out again just above it (a cheap check every 1/4 s).
    if(cfg.massY&&(swallowT+=dt)>=.25){
      swallowT=0;const y=cfg.massY();
      if(y>.05)for(const c of list){
        if(c.mode==='fly'||c.mode==='climb')continue;
        if(centroid(c)[1]<y-.3)surfaceAt(c,y+rand()*R.FRINGE_IN);
      }
    }
    for(const c of list){
      c.clock+=dt;
      c.size=min(1,.16+c.clock*R.GROW);
      if(c.shockAt!=null&&clock>=c.shockAt){c.shockAt=null;strike(c);}
      // Frozen (a level's play sets frozen, the seconds left): it stays as it is; in the air it falls on.
      const ice=c.frozen>0;
      if(ice){c.frozen-=dt;if(c.para!=null)c.para+=dt;c.wait=max(c.wait,.01);}
      // Paralysed: lies there (thrown clear if a bubble forms on it), then gets up and walks on.
      if((ice||c.para!=null)&&c.mode==='walk'){
        if(ice||R.paralysed(clock-c.para).phase!=='done'){
          const m=mean(c.w.feet),ko=b?R.keepOut(b.c,b.r,c.fy):0;
          if(ko&&hypot(m[0]-b.c[0],m[1]-b.c[2])<ko){const dx=m[0]-b.c[0],dz=m[1]-b.c[2],d=hypot(dx,dz)||1;fling(c,[dx/d*4,4,dz/d*4],R.RECOVER);c.paraLand=true;c.para=null;}
          continue;
        }
        c.para=null;
      }
      if(c.mode==='walk')walk(c,mdt,b,b?R.keepOut(b.c,b.r,c.fy):0,pl,mountable,goal);
      else if(c.mode==='climb')climb(c,ice?0:mdt,b,pl,inBubble,goal);
      else if(c.mode==='scale')scale(c,ice?0:mdt*R.CLIMB,b);
      else fly(c,dt,b);
    }
  }
  function walk(c,dt,b,ko,pl,mountable,goal){
    const w=c.w,m=mean(w.feet);
    // The bubble pushes it out: every foot and the body past the keep-out ring.
    if(b&&ko>0){
      let need=0;
      const dx=m[0]-b.c[0],dz=m[1]-b.c[2],d=hypot(dx,dz)||1e-9,ux=d>1e-6?dx/d:1,uz=d>1e-6?dz/d:0;
      for(const q of [m,...w.feet,...(w.step?[w.step.land,w.step.c1]:[])]){
        const r=hypot(q[0]-b.c[0],q[1]-b.c[2]);need=max(need,ko-r);
      }
      // Out past the ring, and on past a walker already there; with the crowd packed out there, the forming
      // bubble tosses it out over the others (it lands and parts from them).
      if(need>0){
        const free=q=>every(q,R.WALK_SEP,o=>o.id===c.id||o.layer>=0||gap(o,q)>=R.WALK_SEP);
        let t=0;for(;t<3&&!free([m[0]+ux*need,c.fy,m[1]+uz*need]);t++)need+=R.WALK_SEP*.5;
        if(t<3){shiftWalker(w,ux*need,uz*need);put(c.id,[m[0]+ux*need,c.fy,m[1]+uz*need],-1);}
        else{const o=3+2*rand();fling(c,[ux*o,4+2*rand(),uz*o],R.DROP_RECOVER);return;}
      }
    }
    // Onto the bubble: near it, between steps, with the player inside, onto the lowest layer whose ring it is
    // at and that has room there (the bubble itself is layer 0; the others are the backs of those below).
    // Only a creature with all its legs climbs (canClimb, from the leg-shooting; missing counts as true):
    // the others stay at the bubble's foot and crawl round it on the floor.
    if(mountable&&w.phase==='pause'&&!c.exit&&c.canClimb!==false){
      const mm=mean(w.feet),on=R.mountLayer(b.c,b.r,c.fy,mm,(k,at)=>R.layerOpen(k,counts,b.c,b.r,c.fy)&&clearIn(k,c.id,at,R.SEP+.03)&&held(k,c.id,at,b.c));
      if(on){
        const {k,r:rk,n,at}=on;
        // Facing up the bubble toward the goal.
        const ch=R.chart(b.c,rk,n,mul(sub(goal,mul(n,dot(goal,n))),-1));
        const g=R.toChart(ch,add(b.c,mul(goal,rk))),heading=atan2(-g[0],-g[1]);
        c.from={mode:'walk',heading:w.heading,body:[mm[0],c.fy,mm[1]]};
        Object.assign(c,{mode:'climb',layer:k,ch,w:F.walker([0,0],heading,{rand,wait:.12*R.TIME,side:rand()<.5?1:-1}),wait:.12*R.TIME,since:clock});
        put(c.id,at,k);counts[k]++;
        return;
      }
    }
    if(c.exit){
      const {mouth,dir}=c.hole;
      if((m[0]-mouth[0])*dir[0]+(m[1]-mouth[1])*dir[1]>R.EXIT)c.exit=false;
    }
    // Onto a wall or the pillar (a room with climbable surfaces says when: cfg.enter), between steps.
    if(!c.exit&&w.phase==='pause'&&cfg.enter){const sf=cfg.enter(c,m);if(sf){enter(c,sf);return;}}
    const travel=c.exit?c.hole.dir:cfg.travel?cfg.travel(c,m,pl):(()=>{const dx=pl[0]-m[0],dz=pl[2]-m[1],d=hypot(dx,dz);return d>1e-6?[dx/d,dz/d]:null;})();
    const from=[m[0],c.fy,m[1]];
    // Feet only need ground; the body (where the step leaves it) also needs room in the crowd, so they pack in.
    // The player's stand-off ring counts only on the player's own floor.
    const near=Math.abs(pl[1]-1-c.fy)<1.5;
    const ok=q=>walkable(q[0],q[1],c.fy)&&(c.exit||!near||hypot(q[0]-pl[0],q[1]-pl[2])>=R.PLAYER_GAP)&&(!b||!ko||hypot(q[0]-b.c[0],q[1]-b.c[2])>=ko);
    const body=q=>ok(q)&&floorOk(c.id,from,[q[0],c.fy,q[1]]);
    let asked=false;
    F.advance(w,dt,()=>{asked=true;return travel;},ok,body);
    // No step toward the player free: now and then jostle, a step any way that gets no farther from the
    // player (so the crowd writhes and packs into its gaps), else wait a little before asking again.
    if(asked&&w.phase==='pause'&&!c.exit&&rand()<.5){
      // (Progress: nearness to the player, or along a room's own travel.)
      const a=rand()*PI*2,t=travel||[0,0],tq=cfg.travel?q=>-(q[0]*t[0]+q[1]*t[1]):q=>hypot(q[0]-pl[0],q[1]-pl[2]),d0=tq(m);
      const p=F.plan(w,[cos(a),sin(a)],ok,q=>tq(q)<=d0+.02&&body(q));
      if(p){Object.assign(w,{phase:'step',s:0,step:p,zig:p.zig,heading:atan2(-p.f[0],-p.f[1])});w.glow[p.leg]=1;}
    }
    if(asked&&w.phase==='pause')w.timer=R.BACKOFF*(.5+rand());
    else if(asked&&w.step)put(c.id,[w.step.c1[0],c.fy,w.step.c1[1]],-1);
  }
  function climb(c,dt,b,pl,inBubble,goal){
    const w=c.w;
    // The bubble gone or left: drop off it.
    if(!b||!inBubble){fling(c,add(mul(R.normalAt(c.ch,...mean(w.feet)),2.5),[0,1,0]),R.DROP_RECOVER);return;}
    const before=w.phase;
    F.advance(w,dt,()=>null,()=>false);
    // A step landed: re-centre the chart on the body, keeping its Z as near as it was.
    if(before==='step'&&w.phase==='pause')rechart(c);
    if(w.phase!=='pause')return;
    c.wait-=dt;
    if(c.wait>0)return;
    const ch=c.ch,m=mean(w.feet),e0=angle(R.normalAt(ch,m[0],m[1]),goal);
    // Feet stay over the floor; the body also keeps SEP from its layer (.03: the chart's rounding when it is
    // moved after a step).
    const ok=q=>R.toWorld(ch,q[0],q[1])[1]>=c.fy+R.FLOOR_CLEAR;
    const body=q=>{const p=R.toWorld(ch,q[0],q[1]);return p[1]>=c.fy+R.FLOOR_CLEAR&&clearIn(c.layer,c.id,p,R.SEP+.03)&&held(c.layer,c.id,p,b.c);};
    const energy=q=>angle(R.normalAt(ch,q[0],q[1]),goal);
    const g=R.toChart(ch,add(b.c,mul(goal,ch.r)));
    const toGoal=hypot(g[0],g[1])>1e-6?[g[0]/hypot(g[0],g[1]),g[1]/hypot(g[0],g[1])]:null;
    let p=toGoal&&F.plan(w,toGoal,ok,body);
    if(p&&energy(p.c1)>e0-R.GAIN)p=null;
    // No step that gets nearer: now and then shuffle a little, so the swarm keeps writhing.
    if(!p&&rand()<.5){
      const a=rand()*PI*2,q=F.plan(w,[cos(a),sin(a)],ok,body);
      if(q&&energy(q.c1)<e0+R.SHUFFLE)p=q;
    }
    if(p){
      Object.assign(w,{phase:'step',s:0,step:p,zig:p.zig,heading:atan2(-p.f[0],-p.f[1])});w.glow[p.leg]=1;
      put(c.id,R.toWorld(ch,p.c1[0],p.c1[1]),c.layer);
      c.wait=0;
    }else c.wait=(.2+rand()*.4)*R.TIME;
  }
  // The chart moved to the body's spot on the sphere; feet and heading carried over.
  function rechart(c){
    const old=c.ch,w=c.w,world=w.feet.map(f=>R.toWorld(old,f[0],f[1]));
    const m=mean(w.feet),n=R.normalAt(old,m[0],m[1]);
    const ch=R.chart(old.c,old.r,n,old.Z);
    w.feet=world.map(p=>R.toChart(ch,p));
    const f=[-sin(w.heading),-cos(w.heading)],fw=add(mul(old.X,f[0]),mul(old.Z,f[1])),g=R.dirToChart(ch,fw);
    w.heading=atan2(-g[0],-g[1]);
    c.ch=ch;
  }
  function fly(c,dt,b){
    const g=R.GRAVITY;
    c.v[1]-=g*dt;
    c.p=add(c.p,mul(c.v,dt));
    c.ang+=c.spin*dt;
    // Still inside a bubble (dropping off, or a new one): out to its surface, the inward speed reversed.
    if(b){
      const s=R.contain(c.p,b.c,b.r+.1);
      if(s){c.p=add(b.c,mul(s.normal,b.r+.1));const vn=dot(c.v,s.normal);if(vn<0)c.v=sub(c.v,mul(s.normal,1.4*vn));}
    }
    // The room's walls, and its rock (cfg.solid: a point inside pushed out, or null).
    const lim=cfg.half-.4;
    for(const k of [0,2])if(Math.abs(c.p[k])>lim){c.p[k]=Math.sign(c.p[k])*lim;c.v[k]*=-.4;}
    if(cfg.solid){const q=cfg.solid(c.p);if(q){c.p=q;c.v[0]*=-.3;c.v[2]*=-.3;}}
    const gy=groundAt(c.p[0],c.p[2],c.p[1]+.3);
    if(c.p[1]<=gy&&c.v[1]<0){
      c.fy=gy;
      if(-c.v[1]>6){c.p[1]=gy;c.v[1]*=-R.BOUNCE;c.v[0]*=.6;c.v[2]*=.6;c.spin*=.5;events.push({type:'thud',id:c.id,v:1});return;}
      // Landed: lies still for its recovery, then walks on; its heading from its travel.
      const heading=hypot(c.v[0],c.v[2])>.1?atan2(-c.v[0],-c.v[2]):rand()*PI*2;
      c.from={mode:'fly'};
      Object.assign(c,{mode:'walk',layer:-1,w:F.walker([c.p[0],c.p[2]],heading,{rand,wait:c.recover,side:rand()<.5?1:-1}),exit:false,since:clock});
      // Not on the floor in a wall: pulled in to walkable ground.
      let m=mean(c.w.feet);if(!walkable(m[0],m[1],c.fy)){const s=Math.min(1,(cfg.half-1.2)/max(Math.abs(m[0]),Math.abs(m[1])));shiftWalker(c.w,m[0]*s-m[0],m[1]*s-m[1]);}
      // On top of another: it slides off to the nearest free spot (drawn eased), within 4 m.
      m=mean(c.w.feet);
      const ko=b?R.keepOut(b.c,b.r,c.fy):0;
      const free=(x,z)=>walkable(x,z,c.fy)&&(!ko||hypot(x-b.c[0],z-b.c[2])>=ko)&&every([x,c.fy,z],R.WALK_SEP,o=>o.id===c.id||gap(o,[x,c.fy,z])>=R.WALK_SEP);
      find:for(let ri=0;ri<=20;ri++)for(let a=0;a<(ri?6+2*ri:1);a++){
        const t=a*2*PI/(6+2*ri),x=m[0]+cos(t)*ri*.2,z=m[1]+sin(t)*ri*.2;
        if(free(x,z)){shiftWalker(c.w,x-m[0],z-m[1]);break find;}
      }
      put(c.id,centroid(c),-1);
      events.push({type:'land',id:c.id,v:min(1,-c.v[1]/10)});
      // Struck while up: lands on its back.
      if(c.paraLand){c.paraLand=false;c.para=clock;c.seed=c.seed??rand();c.w.timer=0;}
    }
  }
  // The burst at centre c: every creature within BURST_RANGE is thrown. Returns how many.
  function burst(c){
    let n=0;
    list.forEach((k,i)=>{
      const v=R.burst(k.mode==='fly'?k.p:hub(k),c,i);
      if(!v)return;
      fling(k,v,R.RECOVER);n++;
    });
    return n;
  }
  // The shock wave from centre c (the burst's): each creature within its reach (shockFar) across the ground (any
  // height) is struck when the front gets to it. Returns how many it will strike.
  function shock(c){
    let n=0;
    for(const k of list){
      const q=k.mode==='fly'?k.p:hub(k),t=R.shockReach(hypot(q[0]-c[0],q[2]-c[2]));
      if(t===null)continue;
      k.shockAt=clock+t;n++;
    }
    return n;
  }
  // Struck: on the floor it goes over where it stands (a step under way finished); on a wall, the pillar,
  // the bubble's pile or in the air it drops and goes over where it lands.
  function strike(c){
    events.push({type:'shock',id:c.id});
    if(c.mode==='walk'){
      const w=c.w;
      if(w.step){w.feet[w.step.leg]=w.step.land.slice();Object.assign(w,{phase:'pause',timer:F.PAUSE,s:0,step:null});}
      c.para=clock;c.seed=c.seed??rand();
    }else{
      if(c.mode!=='fly'){
        const n=c.mode==='climb'?c.ch.Y:c.fr.Y;
        fling(c,[n[0]*1.2,max(.5,n[1]*1.2),n[2]*1.2],R.RECOVER);
      }
      c.paraLand=true;
    }
  }
  function reset(){list.length=dying.length=0;events.length=0;clock=0;due=0;}
  // A new cap; past it, the newest go.
  function setCap(n){cap=n;if(list.length>cap)list.length=cap;}
  // Counts for checks: inside the bubble (hub within it, short of tol), on it (and by layer), and the
  // climbers' angles from the goal and around it.
  function stats(env,tol=.05){
    const b=env.bubble&&env.bubble.r>0?env.bubble:null;
    const out={alive:list.length,cap,walk:0,climb:0,scale:0,fly:0,para:0,inside:0,layers:[],angles:[],azimuths:[],surf:{}};
    const goal=b?R.goalDir(b.c,b.r,env.player):null;
    for(const c of list){
      out[c.mode]++;if(c.para!=null||c.paraLand)out.para++;
      if(c.mode==='scale'){const k=c.surf.name;out.surf[k]=(out.surf[k]||0)+1;}
      if(!b)continue;
      if(c.mode!=='climb'&&R.inside(hub(c),b.c,b.r,tol))out.inside++;
      if(c.mode==='climb'){
        out.layers[c.layer]=(out.layers[c.layer]||0)+1;
        const m=mean(c.w.feet),n=R.normalAt(c.ch,m[0],m[1]);
        out.angles.push(angle(n,goal)*180/PI);out.azimuths.push(atan2(n[2],n[0])*180/PI);
      }
    }
    for(let i=0;i<out.layers.length;i++)out.layers[i]=out.layers[i]||0;
    return out;
  }
  return {list,dying,die,events,update,burst,shock,reset,stats,centroid,hub,setCap,gait:F,surfaces,sworld,toParam,fromParam,groundAt,
    setSpeed(v){speed=R.speedClamp(v);return speed;},get speed(){return speed;},get cap(){return cap;},get clock(){return clock;}};
}

// The wall clusters as the pickaxe sees them (it takes this as its loot, as it does bottles and skeletons:
// target(eye, dir) and strike(t, tool), so its reach, mark and swing work unchanged). spots: [{x,y,z,n:[x,y,z]}].
// onHit(i, result): each hit that lands (the art and the stock follow it).
function crystalMine(spots,onHit=()=>{}){
  const R=crystalRules,list=spots.map((q,i)=>({...q,i,hits:0}));
  const reach=typeof lootRules!=='undefined'?lootRules.REACH:2.5;
  const stats={hits:0,broken:0,got:0};
  // The nearest whole cluster along the ray within reach: {kind:'crystal', i, dist, point, normal} or null.
  function target(eye,dir){
    let best=null;
    for(const c of list){
      if(c.hits>=R.HITS)continue;
      const d=R.rayCluster(eye,dir,c);
      if(d<=reach&&(!best||d<best.dist))best={c,dist:d};
    }
    if(!best)return null;
    const d=best.dist,pt={x:eye.x+dir.x*d,y:eye.y+dir.y*d,z:eye.z+dir.z*d},c=best.c;
    const nx=pt.x-c.x,ny=pt.y-c.y,nz=pt.z-c.z,l=Math.hypot(nx,ny,nz)||1;
    return {kind:'crystal',i:c.i,dist:d,point:pt,normal:{x:nx/l,y:ny/l,z:nz/l}};
  }
  function strike(t,tool){
    const c=t&&t.kind==='crystal'?list[t.i]:null;
    if(!c||tool!=='pick'||c.hits>=R.HITS)return null;
    const r=R.mineHit(c);stats.hits++;if(r.broke)stats.broken++;stats.got+=r.got;
    onHit(c.i,r);
    return {breaks:r.broke,miss:false};
  }
  function reset(){for(const c of list)c.hits=0;}
  // The rest of the loot interface the game may call (nothing to do here).
  return {list,stats,target,strike,reset,next(){},update(){},draw(){},setOnHit:f=>{onHit=f;}};
}

// ---------- the browser side ----------
// Lines one big pixel wide near you, finer farther off, as the picture's pixels are (picture.js): a strip for each pair of
// points, turned to you. (The card's own lines are one of the fine pixels, and break up in the big ones.)
function pixelLines(ends,color){
  const n=ends.count/2,p=[],q=[],s=[],ix=[],fine=typeof shaders!=='undefined'&&shaders.uniforms.fine||{value:1};
  for(let i=0;i<n;i++){
    const a=[ends.getX(i*2),ends.getY(i*2),ends.getZ(i*2)],b=[ends.getX(i*2+1),ends.getY(i*2+1),ends.getZ(i*2+1)];
    p.push(...a,...a,...b,...b);q.push(...b,...b,...a,...a);s.push(1,-1,-1,1);const k=i*4;ix.push(k,k+1,k+2,k+2,k+1,k+3);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('to',new THREE.Float32BufferAttribute(q,3));g.setAttribute('side',new THREE.Float32BufferAttribute(s,1));g.setIndex(ix);
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(color)},fine},side:THREE.DoubleSide,
    vertexShader:`attribute vec3 to;attribute float side;uniform float fine;void main(){
      vec4 v=modelViewMatrix*vec4(position,1.),b=projectionMatrix*modelViewMatrix*vec4(to,1.);
      float w=-v.z<5.?1.:-v.z<11.?max(.5,1./fine):max(.4,1./fine);
      // Toward you by a little more than half its width there: over the facets it lies on, never through the rock before it.
      v.xyz-=normalize(v.xyz)*(.003+1.2*w*-v.z/(270.*projectionMatrix[1][1]));
      vec4 a=projectionMatrix*v;
      vec2 big=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.)*270.,d=(b.xy/max(b.w,.01)-a.xy/max(a.w,.01))*big;d/=max(length(d),1e-6);
      gl_Position=a;gl_Position.xy+=vec2(-d.y,d.x)*side*w/big*a.w;}`,
    fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'}));
  return m;
}
// The crystal's mesh: a six-sided bipyramid, flat facets in light blue lit from inside, pale facet edges and
// a soft halo. h: half height (m). Returns {group, mat, halo}.
function crystalArt(h=.32){
  const V=THREE.Vector3,r=h*.42,N=6,pts=[];
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2;pts.push(new V(Math.cos(a)*r,0,Math.sin(a)*r));}
  const top=new V(0,h,0),bot=new V(0,-h,0),pos=[];
  for(let i=0;i<N;i++){const a=pts[i],b=pts[(i+1)%N];pos.push(top,b,a,bot,a,b);}
  const geo=new THREE.BufferGeometry().setFromPoints(pos);geo.computeVertexNormals();
  const mat=new THREE.ShaderMaterial({uniforms:{glow:{value:1},flick:{value:1},crack:{value:0}},
    vertexShader:`varying vec3 n,v,lp;varying float y;void main(){vec4 e=modelViewMatrix*vec4(position,1.);v=-e.xyz;n=normalMatrix*normal;y=position.y;lp=position;gl_Position=projectionMatrix*e;}`,
    fragmentShader:`varying vec3 n,v,lp;varying float y;uniform float glow,flick,crack;
      void main(){
        vec3 N=normalize(n),V=normalize(v);
        float facet=.55+.45*dot(N,normalize(vec3(-.4,.8,.45)));
        float rim=pow(1.-max(dot(N,V),0.),2.);
        vec3 col=mix(vec3(.13,.36,.62),vec3(.55,.84,.98),facet*facet)*(.75+.2*glow)+vec3(.45,.8,1.)*rim*.45;
        col+=vec3(.3,.6,.85)*.12*glow*flick;
        // Mining cracks: dark zigzag lines, more of them with each hit (crack 0..1).
        if(crack>0.){float z=abs(fract(lp.y*9.+sin(lp.x*40.+lp.z*23.)*.35)-.5),w=abs(fract(lp.x*13.-lp.z*11.+lp.y*5.)-.5);
          float c=max(step(z,.045)*step(.15,crack),step(w,.04)*step(.5,crack));col=mix(col,vec3(.03,.08,.14),c*.85);col*=1.-.25*crack;}
        gl_FragColor=vec4(col,1.);
      }`});
  const mesh=new THREE.Mesh(geo,mat);
  const edges=pixelLines(new THREE.EdgesGeometry(geo,1).attributes.position,0xbfefff);
  // A vertical centre line on the front facets, as in the drawing.
  const group=new THREE.Group();group.add(mesh,edges);
  const c=document.createElement('canvas');c.width=c.height=32;
  const g=c.getContext('2d'),grad=g.createRadialGradient(16,16,0,16,16,16);
  grad.addColorStop(0,'rgba(150,215,255,.55)');grad.addColorStop(.35,'rgba(110,190,255,.2)');grad.addColorStop(1,'rgba(120,200,255,0)');
  g.fillStyle=grad;g.fillRect(0,0,32,32);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
  halo.scale.setScalar(h*3.2);group.add(halo);
  return {group,mat,halo};
}

// The crystal in hand, deployed, the bubble, the burst and the swarm drawn. p: the player; fight: the combat
// system (its view layer, the item in hand, sparks).
function crystalSystem(scene,p,fight,pick=null){
  const R=crystalRules,V=THREE.Vector3,{min,max,sin,cos,PI,hypot}=Math;
  const $=id=>document.getElementById(id);
  const floorY=0;
  // The bubble costs a crystal, but not in the test rooms (level.js).
  const ENDS=!(typeof ENDLESS!=='undefined'&&ENDLESS)||!!world.crystalsCount;// (crystalsCount: here they count all the same: giant-crystals.js)
  const state={stock:R.STOCK,bubble:null,handBack:1,shock:-1,shockAt:new V(),deployed:0,bursts:0,lastBurst:null};
  const hold=bubbleHold(p,()=>state.bubble,world.space||null);
  // ----- the hand: an open glove, palm up, low at the right, the crystal turning just over it -----
  const layer=fight.layer,hand=new THREE.Group();
  {
    const part=(name,geos,color,metal,rough)=>{
      const positions=[],normals=[],indices=[];
      for(const g of geos){const base=positions.length/3;positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);for(const i of g.index.array)indices.push(base+i);g.dispose();}
      return buildPart({name,positions,normals,indices,color,emissive:0,metalness:metal,roughness:rough},{value:0},true);
    };
    const box=(w,h,d,x,y,z,rx=0)=>new THREE.BoxGeometry(w,h,d).rotateX(rx).translate(x,y,z);
    hand.add(part('crystalGlove',[box(.075,.018,.085,0,0,0)],0x404349,.05,.9),
      part('crystalFingers',[0,1,2,3].map(i=>box(.016,.016,.05,-.027+.018*i,.012,-.058,.5)).concat([box(.016,.016,.045,.05,.01,-.005,0).rotateY(-.6)]),0x5c6067,.05,.85),
      part('crystalCuff',[new THREE.CylinderGeometry(.028,.03,.03,8).rotateX(PI/2).translate(0,-.004,.055)],0x404349,.05,.9),
      part('crystalSleeve',[new THREE.CylinderGeometry(.03,.036,.5,8).rotateX(PI/2).translate(0,-.01,.32)],0x80848c,.05,.9));
  }
  const held=crystalArt(.32);held.group.scale.setScalar(.2);held.group.position.set(0,.09,-.01);hand.add(held.group);
  hand.position.set(.19,-.2,-.42);hand.rotation.set(.35,-.25,.05);
  if(layer)layer.add(hand);
  // ----- deployed: the crystal floating, the bubble, its ring on the floor, the shock ring -----
  const out=crystalArt(.32);out.group.visible=false;scene.add(out.group);
  const bubbleU={t:{value:0},alpha:{value:0},crack:{value:0},flick:{value:1},center:{value:new V()},floorY:{value:floorY},pop:{value:0},feet:{value:new THREE.Vector4()},wave:{value:9}};
  const bubble=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),new THREE.ShaderMaterial({uniforms:bubbleU,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`varying vec3 wp,wn;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;wn=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 wp,wn;uniform float t,alpha,crack,flick,floorY,pop,wave;uniform vec3 center;uniform vec4 feet;
      vec3 hash3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
      // Distance to the nearest cell edge of a 3D Voronoi on the sphere's direction: the cracks.
      float edges(vec3 p,out float id){
        vec3 b=floor(p),f=fract(p);float d1=8.,d2=8.;vec3 best=vec3(0.);
        for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec3 g=vec3(float(i),float(j),float(k)),o=hash3(b+g),r=g+o-f;float d=dot(r,r);
          if(d<d1){d2=d1;d1=d;best=b+g;}else if(d<d2)d2=d;
        }
        id=hash3(best).x;return sqrt(d2)-sqrt(d1);
      }
      void main(){
        vec3 N=normalize(wn),V=normalize(cameraPosition-wp),d=normalize(wp-center);
        float nv=abs(dot(N,V)),fres=pow(1.-nv,2.2);
        float sh=sin(dot(d,vec3(5.1,7.3,3.7))*2.+t*1.7)*sin(dot(d,vec3(-6.3,4.1,8.2))*1.6-t*1.3);
        float bands=smoothstep(.75,1.,sin(d.y*26.-t*3.)*.5+.5)*.25;
        float id,e=edges(d*3.2,id);
        float cr=crack>0.?(1.-smoothstep(0.,.05,e))*step(id,crack*1.2):0.;
        float foot=exp(-abs(wp.y-floorY)*7.);
        // A faint cell pattern on the membrane and a blue tint seen from inside, so the bubble reads overhead.
        float id2,cell=1.-smoothstep(0.,.035,edges(d*7.,id2));
        float inner=gl_FrontFacing?0.:1.;
        vec3 col=vec3(.42,.76,1.)*(.45+.9*fres+.2*sh+bands)+vec3(.85,.97,1.)*(cr*1.3+foot*.6+cell*.35);
        col=mix(col,vec3(.16,.4,.72),inner*(1.-cell)*.55);
        float a=(.07+.5*fres+.05*sh+bands*.4+foot*.35+cell*.16+inner*.24)*flick+cr*.85;
        a=a*alpha+pop*(.25+.6*fres);
        // Your feet on it (feet: where, and how much of it shows): a ring round them, faint ripples outwards, a wider one when
        // you land (wave: s since then); in small blocks.
        if(feet.w>0.){
          float q=distance((floor(wp*26.)+.5)/26.,feet.xyz),s=fract(t*.45),u=wave/.7;
          float rip=(1.-smoothstep(.03,.06,abs(q-.4)))*.55+(1.-smoothstep(.03,.07,abs(q-.4-s*.9)))*.4*(1.-s)+(1.-smoothstep(.03,.09,abs(q-.3-u*1.7)))*.7*max(0.,1.-u);
          col+=vec3(.75,.93,1.)*rip*.8*feet.w;a+=rip*.36*feet.w;
        }
        gl_FragColor=vec4(col,clamp(a,0.,.95));
      }`}));
  bubble.visible=false;bubble.renderOrder=2;scene.add(bubble);
  const ringMat=new THREE.MeshBasicMaterial({color:0xaee8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  const shock=new THREE.Mesh(new THREE.RingGeometry(.94,1,96).rotateX(-PI/2),ringMat);shock.visible=false;scene.add(shock);
  const shell=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.MeshBasicMaterial({color:0xbfeaff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide}));
  shell.visible=false;scene.add(shell);scene.userData.bubble=[out.group,bubble,shock,shell];// (for who makes their shaders ready: giant-crystals.js)

  // ----- the wall clusters (world.clusters): mined with the pickaxe, HITS hits each, YIELD crystals -----
  const clusterArt=(world.clusters||[]).map((q,i)=>{
    const g=new THREE.Group(),pieces=[];
    const n=new V(...q.n),up=new V(0,1,0);
    // Five crystals of the item's look fanning out of the wall, the biggest in the middle.
    // Tilted up and out to the sides, so they read side-on from the room.
    const fan=[[0,.9,1.15],[.95,.75,.85],[-.95,.65,.8],[.55,-.25,.65],[-.55,-.2,.6]];
    fan.forEach(([a,b,sz],j)=>{
      const art=crystalArt(.32*sz);art.halo.visible=j===0;
      const dir=n.clone().multiplyScalar(.6).add(new V(-n.z,0,n.x).multiplyScalar(a)).add(up.clone().multiplyScalar(b)).normalize();
      art.group.quaternion.setFromUnitVectors(up,dir);art.group.position.copy(dir).multiplyScalar(.12*sz);
      g.add(art.group);pieces.push(art);
    });
    g.position.set(q.x-q.n[0]*.12,q.y,q.z-q.n[2]*.12);scene.add(g);
    return {g,pieces,flash:0};
  });
  const mine=world.clusters?crystalMine(world.clusters,(i,r)=>{
    const a=clusterArt[i],c=world.clusters[i],at=new V(c.x,c.y,c.z);
    for(const pc of a.pieces)pc.mat.uniforms.crack.value=r.hits/R.HITS;
    a.flash=1;
    if(fight.spark)fight.spark(at,'ice',r.broke?30:10);
    audio.crystalCrack&&audio.crystalCrack(r.hits/R.HITS);
    if(r.broke){a.g.visible=false;state.stock+=r.got;state.mined++;state.gotFlash=1;audio.crystalDeploy&&audio.crystalDeploy();}
  }):null;
  if(mine&&pick)pick.setLoot(mine);
  state.mined=0;state.gotFlash=0;

  // ----- the swarm (a level with holes and world.swarm) -----
  // Drawn instanced so the draw calls stay the same at any count: every creature is three legs of SEGS straight
  // tapered pieces along flipper's leg curve meeting at the hub (no ball), a small dark claw at each foot, and a
  // web between each pair of legs (one dynamic mesh), with the floor shadows: four draw calls in all.
  const swarm=world.swarm?crystalSwarm({...world.swarm,holes:world.holes,floorY}):null;
  const gait=swarm?swarm.gait:flipper,MAXN=R.CAPS[R.CAPS.length-1],SEGS=3,S=gait.SCALE;
  const RAD0=.07*S,TAPER=Math.pow(.04/.07,1/SEGS);
  const srgb=h=>new THREE.Color(h).convertLinearToSRGB();
  // kind 0: leg pieces (t along the leg from the instance), 1: claws, 2: webs (flat, no instancing).
  const skinMat=kind=>new THREE.ShaderMaterial({side:kind===2?THREE.DoubleSide:THREE.FrontSide,
    uniforms:{skin:{value:srgb(R.SKIN)},vein:{value:srgb(R.VEIN)},tip:{value:srgb(R.TIP)},tint:{value:R.TINT}},
    vertexShader:kind===2?`varying vec3 wp;varying float t,who;attribute float id;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;t=0.;who=id;gl_Position=projectionMatrix*viewMatrix*w;}`
      :`varying vec3 wp,wn;varying float t,who;void main(){mat4 m=modelMatrix*instanceMatrix;vec4 w=m*vec4(position,1.);wp=w.xyz;wn=mat3(m)*normal;
        ${kind===0?`t=(float(gl_InstanceID%${SEGS})+position.y)/${SEGS}.;who=float(gl_InstanceID/${3*SEGS});`:`t=1.;who=float(gl_InstanceID/3);`}
        gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`varying vec3 wp;varying float t,who;${kind===2?'':'varying vec3 wn;'}uniform vec3 skin,vein,tip;uniform float tint;
      void main(){
        vec3 N=${kind===2?'normalize(cross(dFdx(wp),dFdy(wp)))':'normalize(wn)'},V=normalize(cameraPosition-wp);if(dot(N,V)<0.)N=-N;
        float light=max(0.,dot(N,normalize(vec3(-.5,.85,.23)))),edge=pow(1.-max(dot(V,N),0.),3.);
        float gloss=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.33,.95,-.12)))),24.);
        // Each creature a little lighter or darker; faint veins; the legs dark toward the claws; webs thinner, darker.
        float k=1.+tint*(fract(sin(who*12.9898)*43758.5453)*2.-1.);
        vec3 c=skin*k;
        float v=smoothstep(.86,1.,abs(sin(wp.x*61.+sin(wp.y*47.+wp.z*23.)*2.3)));
        c=mix(c,vein,v*${kind===2?'.45':'.28'});
        c=mix(c,tip,smoothstep(.5,.98,t));
        ${kind===2?'c*=.78;':''}
        gl_FragColor=vec4(c*(.42+.62*light)+vec3(.9)*(gloss*.22+edge*.12),1.);
      }`});
  const inst=(geo,n,mat)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.frustumCulled=false;if(swarm)scene.add(m);return m;};
  const tips=inst(new THREE.SphereGeometry(.045*S,6,4),MAXN*3,skinMat(1));
  const segs=inst(new THREE.CylinderGeometry(TAPER,1,1,6,1,true).translate(0,.5,0),MAXN*3*SEGS,skinMat(0));
  // The webs: per creature three quads (hub, a third and two thirds along each leg of a pair), as 9 triangles.
  const webPos=new Float32Array(swarm?MAXN*27*3:3),webId=new Float32Array(swarm?MAXN*27:1);
  const webGeo=new THREE.BufferGeometry();
  webGeo.setAttribute('position',new THREE.BufferAttribute(webPos,3).setUsage(THREE.DynamicDrawUsage));
  webGeo.setAttribute('id',new THREE.BufferAttribute(webId,1).setUsage(THREE.DynamicDrawUsage));
  const webs=new THREE.Mesh(webGeo,skinMat(2));webs.frustumCulled=false;webGeo.setDrawRange(0,0);if(swarm)scene.add(webs);
  const shadowGeo=new THREE.PlaneGeometry(1,1).rotateX(-PI/2);
  const shadows=new THREE.InstancedMesh(shadowGeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 u;void main(){gl_FragColor=vec4(.035,.02,.03,.7*(1.-smoothstep(.05,.5,length(u-.5))));}`}),swarm?MAXN:1);
  shadows.count=0;shadows.frustumCulled=false;scene.add(shadows);
  const tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion(),tmpQ2=new THREE.Quaternion(),tmpS=new V(),tmpP=new V(),basisM=new THREE.Matrix4(),frameM=new THREE.Matrix4();
  // Each drawn creature's frame (eased over a mode change).
  const frames=[];
  const frameOf=i=>frames[i]||(frames[i]={id:-1,shift:0,q:new THREE.Quaternion(),pos:new V(),fromQ:new THREE.Quaternion(),fromP:new V(),curQ:new THREE.Quaternion(),curP:new V(),blend:1,mode:''});
  const qFromBasis=(X,Y,Z,q)=>q.setFromRotationMatrix(basisM.makeBasis(tmpP.set(...X),tmpS.set(...Y),new V(...Z)));
  const flat=()=>0;
  const rest=gait.pose(gait.walker([0,0],0,{}));
  // Writes instance o of mesh's matrix array: a sphere at p of scale k, or a piece from a to b of radius r.
  function ball(arr,o,p,k){o*=16;arr.fill(0,o,o+16);arr[o]=arr[o+5]=arr[o+10]=k;arr[o+12]=p[0];arr[o+13]=p[1];arr[o+14]=p[2];arr[o+15]=1;}
  function piece(arr,o,a,b,r){
    o*=16;let yx=b[0]-a[0],yy=b[1]-a[1],yz=b[2]-a[2];const L=hypot(yx,yy,yz)||1e-6;yx/=L;yy/=L;yz/=L;
    // X: any unit vector across the piece; Z = X x Y.
    let xx,xy,xz;if(Math.abs(yy)<.9){xx=yz;xy=0;xz=-yx;}else{xx=0;xy=-yz;xz=yy;}
    const xl=hypot(xx,xy,xz);xx/=xl;xy/=xl;xz/=xl;
    const zx=xy*yz-xz*yy,zy=xz*yx-xx*yz,zz=xx*yy-xy*yx;
    arr[o]=xx*r;arr[o+1]=xy*r;arr[o+2]=xz*r;arr[o+3]=0;arr[o+4]=yx*L;arr[o+5]=yy*L;arr[o+6]=yz*L;arr[o+7]=0;
    arr[o+8]=zx*r;arr[o+9]=zy*r;arr[o+10]=zz*r;arr[o+11]=0;arr[o+12]=a[0];arr[o+13]=a[1];arr[o+14]=a[2];arr[o+15]=1;
  }
  function drawSwarm(dt){
    if(!swarm)return;
    const T=tips.instanceMatrix.array,G=segs.instanceMatrix.array;
    let s=0,n=0,wv=0;
    const vtx=(p,id)=>{webPos[wv*3]=p[0];webPos[wv*3+1]=p[1];webPos[wv*3+2]=p[2];webId[wv++]=id;};
    const all=swarm.dying.length?swarm.list.concat(swarm.dying):swarm.list;
    for(let i=0;i<all.length&&n<MAXN;i++){
      const c=all[i],md=frameOf(i);
      if(md.id!==c.id){md.id=c.id;md.mode=c.mode;md.blend=1;}
      // A mode change eases the frame over BLEND from where it was drawn.
      // (Floor to wall and back keep every point where it was: no easing. A layer change eases like a mode change.)
      if(md.mode!==c.mode||md.shift!==c.shift){
        const same=(md.mode==='walk'&&c.mode==='scale')||(md.mode==='scale'&&c.mode==='walk');
        md.fromQ.copy(md.curQ);md.fromP.copy(md.curP);md.blend=same?1:0;md.mode=c.mode;md.shift=c.shift;
      }
      let pose,ground=flat,ox=0,oz=0,onRock=null;
      if(c.mode==='walk'){
        const f=c.w.feet;ox=(f[0][0]+f[1][0]+f[2][0])/3;oz=(f[0][1]+f[1][1]+f[2][1])/3;
        md.pos.set(ox,c.fy,oz);md.q.identity();pose=gait.pose(c.w);
        if(c.para!=null){
          // Paralysed: over onto its back about its body (up: how far over), legs drawn in and up, twitching.
          const age=swarm.clock-c.para,up=R.paralysed(age).up;
          if(up>0){
            const size=c.size,tip=.045*S,h=tip+gait.LOW*R.STANCE*size,hb=pose.hub,feet=[];
            for(let l=0;l<3;l++){
              const q=pose.feet[l],dx=q[0]-hb[0],dz=q[2]-hb[2],d=Math.hypot(dx,dz)||1,g=R.legsUp(l,age,c.seed||0);
              const r=gait.REACH*g.out,y=(h-tip-g.lift*gait.TALL*size)/size;
              feet.push([q[0]+(hb[0]+dx/d*r-q[0])*up,q[1]+(y-q[1])*up,q[2]+(hb[2]+dz/d*r-q[2])*up]);
            }
            pose={...pose,hub:[hb[0],hb[1]+(gait.LOW-hb[1])*up,hb[2]],feet,air:-1,s:0};
            md.q.setFromAxisAngle(tmpS.set(pose.f[1],0,-pose.f[0]).normalize(),PI*up);
            tmpP.set(0,h,0).applyQuaternion(md.q);
            md.pos.set(ox-tmpP.x,c.fy+h-tmpP.y-(h-.05*S)*up,oz-tmpP.z);
          }
        }
      }else if(c.mode==='scale'){
        // On a wall or the pillar: the frame at the chart's anchor (out by its layer), the points on the surface.
        const fr=c.fr,o=c.layer*R.LAYER;md.pos.set(fr.o[0]+fr.Y[0]*o,fr.o[1]+fr.Y[1]*o,fr.o[2]+fr.Y[2]*o);qFromBasis(fr.X,fr.Y,fr.Z,md.q);
        pose=gait.pose(c.w);
        const P0=md.pos.toArray();
        onRock=(x,z,h)=>{const p=swarm.sworld(c,x,z,h),w=[p[0]-P0[0],p[1]-P0[1],p[2]-P0[2]];
          return [w[0]*fr.X[0]+w[1]*fr.X[1]+w[2]*fr.X[2],w[0]*fr.Y[0]+w[1]*fr.Y[1]+w[2]*fr.Y[2],w[0]*fr.Z[0]+w[1]*fr.Z[1]+w[2]*fr.Z[2]];};
      }else if(c.mode==='climb'){
        const ch=c.ch;md.pos.set(...ch.o);qFromBasis(ch.X,ch.Y,ch.Z,md.q);
        pose=gait.pose(c.w);ground=(x,z)=>R.ground(ch,x,z);
      }else{
        md.pos.set(...c.p);qFromBasis(...c.basis,md.q);
        tmpQ2.setFromAxisAngle(tmpS.set(...c.axis),c.ang);md.q.premultiply(tmpQ2);
        pose=rest;  // curled: a resting pose about the frame's origin
      }
      md.blend=min(1,md.blend+dt/(c.mode==='walk'&&c.from&&c.from.mode==='fly'?.35:.25));
      const k=md.blend*md.blend*(3-2*md.blend);
      if(k<1){md.curQ.copy(md.fromQ).slerp(md.q,k);md.curP.copy(md.fromP).lerp(md.pos,k);}
      else{md.curQ.copy(md.q);md.curP.copy(md.pos);}
      const e=frameM.compose(md.curP,md.curQ,tmpS.set(1,1,1)).elements;
      // flipper's place: the pose grown by size about the hub's ground point, on the ground, into the frame.
      const size=c.size,gx=pose.hub[0],gz=pose.hub[2],tip=.045*S;
      const world=q=>{const x=gx+(q[0]-gx)*size-ox,z=gz+(q[2]-gz)*size-oz;return onRock?onRock(x,z,tip+q[1]*size):[x,ground(x,z)+tip+q[1]*size,z];};
      // The spider stance: the hub let down by (1 - STANCE) of the low height, less as it rises to the tall stalk.
      const lift=min(1,max(0,(pose.hub[1]-gait.LOW)/(gait.TALL-gait.LOW))),drop=gait.LOW*(1-R.STANCE)*(1-lift)*size;
      const out=q=>[e[0]*q[0]+e[4]*q[1]+e[8]*q[2]+e[12],e[1]*q[0]+e[5]*q[1]+e[9]*q[2]+e[13],e[2]*q[0]+e[6]*q[1]+e[10]*q[2]+e[14]];
      const hub=world(pose.hub),tall=lift;hub[1]-=drop;
      const along=[];
      for(let l=0;l<3;l++){
        const [p0,p1,p2]=gait.legCurve(hub,world(pose.feet[l]),pose.f,pose.air===l,pose.s,tall);
        let a=out(p0),r=RAD0*size;
        for(let j=1;j<=SEGS;j++){
          const t=j/SEGS,u=(1-t)*(1-t),v=2*t*(1-t),w=t*t;
          const b=out([p0[0]*u+p1[0]*v+p2[0]*w,p0[1]*u+p1[1]*v+p2[1]*w,p0[2]*u+p1[2]*v+p2[2]*w]);
          piece(G,(n*3+l)*SEGS+j-1,a,b,r);a=b;r*=TAPER;
          if(j<SEGS)(along[l]||(along[l]=[]))[j]=b;
        }
        ball(T,n*3+l,a,size);
        along[l][0]=out(p0);
      }
      // Webs between each pair of legs, from the hub out to two thirds of the way.
      for(let l=0;l<3;l++){
        const A=along[l],B=along[(l+1)%3],h=A[0];
        vtx(h,n);vtx(A[1],n);vtx(B[1],n);vtx(A[1],n);vtx(A[2],n);vtx(B[2],n);vtx(A[1],n);vtx(B[2],n);vtx(B[1],n);
      }
      n++;
      if((c.mode==='walk'||c.mode==='fly')&&s<shadows.instanceMatrix.count){
        const g=c.mode==='walk'?c.fy:swarm.groundAt(md.curP.x,md.curP.z,md.curP.y),y=g+.03,hgt=Math.max(0,md.curP.y-g);
        tmpM.compose(tmpP.set(md.curP.x,y,md.curP.z),tmpQ.identity(),tmpS.set(1.5*S*size/(1+hgt*.3),1,1.5*S*size/(1+hgt*.3)));
        shadows.setMatrixAt(s++,tmpM);
      }
    }
    tips.count=n*3;segs.count=n*3*SEGS;
    for(const m of [tips,segs])m.instanceMatrix.needsUpdate=true;
    webGeo.setDrawRange(0,wv);webGeo.attributes.position.needsUpdate=webGeo.attributes.id.needsUpdate=true;
    shadows.count=s;shadows.instanceMatrix.needsUpdate=true;
  }

  // ----- HUD (added to the page here; only a level whose kit has the crystal builds this) -----
  if(!$('crystalHud')){
    const st=document.createElement('style');
    st.textContent=`#crystalHud{position:fixed;left:3.4vw;bottom:5vh;font:600 11px Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#d8f3ff;text-shadow:0 2px 5px #000;filter:drop-shadow(0 2px 5px #04101a)}
#crystalHud .pips{display:inline-flex;gap:6px;margin-left:10px;vertical-align:middle}
#crystalHud .pips b{width:9px;height:9px;transform:rotate(45deg) scaleY(1.4);border:1px solid #aee8ff;background:#aee8ff;box-shadow:0 0 6px #7fd4ff}
#crystalHud .pips b.used{background:none;box-shadow:none;opacity:.45}
#bubbleRow{margin-top:10px;opacity:.35}#bubbleRow.on{opacity:1}#bubbleRow.warn{color:#ffb46a;animation:pulse .15s infinite alternate}#bubbleRow.warn #bubbleFill{background:#ffb46a}
#bubbleRow .bar{width:150px;height:5px;margin-top:6px;background:#0a1a24b0}#bubbleFill{background:#9fdcff;height:100%;width:0}
#swarmRow{margin-top:10px}#swarmRow kbd{font:inherit;color:#bcd9e6}
#crystalHint{margin-top:10px;font-weight:400;letter-spacing:.08em;text-transform:none;color:#bcd9e6}`;
    document.head.appendChild(st);
    const a=document.createElement('aside');a.id='crystalHud';
    a.innerHTML='<div>Crystal<span class="pips" id="crystalPips"></span></div><div id="bubbleRow">Bubble <span id="bubbleLeft">—</span><div class="bar"><div id="bubbleFill"></div></div></div><div id="swarmRow"></div><div id="crystalHint">1 pickaxe: mine the blue clusters (3 hits) · 2 crystal: click to deploy · R restart</div>';
    document.body.appendChild(a);
  }
  let hudKey='',swarmKey='';
  // The swarm's live count and cap; ] and [ step the cap through CAPS.
  function swarmHud(){
    const row=$('swarmRow');if(!row)return;
    const k=swarm?swarm.list.length+'/'+swarm.cap+'/'+swarm.speed:'';if(k===swarmKey)return;swarmKey=k;
    row.style.display=swarm?'':'none';
    if(swarm)row.innerHTML='Swarm '+swarm.list.length+' / '+swarm.cap+' <kbd>[ ]</kbd>';
  }
  if(swarm){
    if(window.__swarmKeys)removeEventListener('keydown',window.__swarmKeys);
    window.__swarmKeys=e=>{
      if(e.code==='BracketRight'||e.code==='BracketLeft')swarm.setCap(R.stepCap(swarm.cap,e.code==='BracketRight'?1:-1));
      swarmHud();
    };
    addEventListener('keydown',window.__swarmKeys);
  }
  function hud(){
    swarmHud();
    const b=state.bubble,key=state.stock+'|'+(b?b.age.toFixed(1):'-');
    if(key===hudKey)return;hudKey=key;
    const pips=$('crystalPips');
    if(pips)pips.innerHTML=state.stock?Array.from({length:state.stock},()=>'<b></b>').join(''):'<b class="used"></b>';
    const row=$('bubbleRow');if(!row)return;
    row.classList.toggle('on',!!b);row.classList.toggle('warn',!!b&&R.phase(b.age,b.life)==='warn');
    $('bubbleLeft').textContent=b?R.left(b.age,b.life).toFixed(1)+' S':(state.stock||!ENDS?'ready':'no crystals');
    $('bubbleFill').style.width=(b?R.left(b.age,b.life)/b.life*100:0)+'%';
  }

  // ----- the click, the clock -----
  const from=new V();
  function click(down){
    if(!down||fight.state.swap)return;
    if(ENDS?!R.canDeploy(state.stock,!!state.bubble):!!state.bubble){audio.click();return;}
    if(ENDS)state.stock=R.take(state.stock).stock;state.deployed++;
    // The crystal leaves the hand where it is drawn in the view.
    held.group.getWorldPosition(from);
    const FOV=Math.tan(35*PI/180)/Math.tan(27.5*PI/180);from.x*=FOV;from.y*=FOV;
    const cam=fight.camera;
    if(cam){cam.updateMatrixWorld();cam.localToWorld(from);}else from.set(p.x,p.y+1.2,p.z);
    state.bubble={age:0,life:upgrades.val('crystal','life',R.LIFE),c:[p.x-Math.sin(p.yaw)*R.AHEAD,p.y+R.LIFT,p.z-Math.cos(p.yaw)*R.AHEAD],from:from.toArray(),crackAt:0};
    bubbleU.floorY.value=p.ground?p.y:-1e3;// (its line on the ground)
    state.handBack=0;
    audio.crystalDeploy&&audio.crystalDeploy();
    hud();
  }
  function burstNow(){
    const b=state.bubble;
    const n=swarm?swarm.burst(b.c):0;
    // The shock wave: the swarm's creatures paralysed as its front passes; any other creatures listen for
    // 'crystal-shock' (detail.c: the centre) and use crystalRules.shockReach for when it gets to them.
    state.struck=swarm?swarm.shock(b.c):0;
    dispatchEvent(new CustomEvent('crystal-shock',{detail:{c:b.c.slice()}}));
    state.bursts++;state.lastBurst={c:b.c.slice(),n,at:swarm?swarm.clock:0};
    state.shock=0;state.shockAt.set(...b.c);
    if(fight.spark)fight.spark(new V(...b.c),'ice',46);
    audio.crystalBurst&&audio.crystalBurst();
    state.bubble=null;
  }
  state.clock=0;state.emergeAt=-1;state.thudAt=-1;state.swarmDt=0;
  // The swarm's feet, heard (audio.js): a creature's step gone or another begun: its foot has landed. world.swarm.shut(p):
  // you hear them through a shield.
  const feet=swarm&&typeof audio!=='undefined'&&audio.creatureFeet?audio.creatureFeet():null;
  function hear(dt){
    for(const c of swarm.list){
      const was=c.heard,now=c.heard=c.mode==='fly'?null:c.w.step;if(!was||was===now||c.mode==='fly')continue;
      const q=swarm.centroid(c);feet.step(c,was.leg,q[0]-p.x,q[1]-p.y-1,q[2]-p.z,p.yaw);
    }
    feet.hear(dt,!!world.swarm.shut&&world.swarm.shut(p));
  }
  const BIG_SWARM=700;
  function update(dt){
    state.clock+=dt;hold.keep();
    const b=state.bubble;
    if(b){
      const was=R.phase(b.age,b.life);
      b.age+=dt;
      // A crackle each time the flicker drops out.
      if(R.phase(b.age,b.life)==='warn'){const f=R.flicker(b.age,b.life);if(f<1&&b.lastF===1)audio.crystalCrack&&audio.crystalCrack(R.warnK(b.age,b.life));b.lastF=f;}
      else b.lastF=1;
      if(was!=='burst'&&b.age>=b.life)burstNow();
    }
    state.handBack=min(1,state.handBack+dt/.6);
    if(state.shock>=0){state.shock+=dt;if(state.shock>.7)state.shock=-1;}
    if(swarm){
      const bb=state.bubble;
      // Past BIG_SWARM creatures the swarm steps at 60 Hz (two of the game's 120 Hz steps at once): half the cost.
      state.swarmDt+=dt;
      if(swarm.list.length<=BIG_SWARM||state.swarmDt>=1/60-1e-9){
        swarm.update(state.swarmDt,{player:[p.x,p.y+1,p.z],bubble:bb?{c:bb.c,r:R.radiusAt(bb.age,bb.life),age:bb.age}:null});state.swarmDt=0;
      }
      if(feet)hear(dt);
      // Sounds for the flood, thinned: an emerge at most every 0.2 s, a landing every 0.03 s.
      for(const e of swarm.events.splice(0)){
        if(e.type==='burst')popFoe(e);
        else if(e.type==='swell')swellFoe(e);
        else if(e.type==='spawn'&&audio.emerge&&state.clock-state.emergeAt>.2){audio.emerge();state.emergeAt=state.clock;}
        else if((e.type==='land'||e.type==='thud')&&state.clock-state.thudAt>.03){audio.foot(.25+.5*(e.v||0));state.thudAt=state.clock;}
      }
    }
    hud();
  }
  let time=0;
  function draw(camera,dt=1/60){
    time+=dt;
    // In hand: shown while the crystal is the item, with stock, turning slowly; it comes back up after a deploy.
    // Shown while the crystal is the item in hand; during a change it drops away or comes up (half of SWAP each).
    const fs=fight.state,half=.2,shown=fs.swap>half?fs.from:fs.weapon,low=fs.swap?(fs.swap>half?(2*half-fs.swap)/half:fs.swap/half):0;
    hand.visible=shown==='crystal';
    held.group.visible=state.stock>0;
    const back=state.handBack,e=back*back*(3-2*back);
    held.group.scale.setScalar(.2*e);
    held.group.rotation.set(.08*sin(time*.9),time*R.SPIN_HAND,0);
    const bob=Math.sin(p.step||0)*(p.bob||0)*.0025;
    hand.position.set(.19,-.2-.03*(1-e)-.3*low*low*(3-2*low)+bob+.004*sin(time*1.7),-.42);
    held.group.position.y=.09+.006*sin(time*2.3);
    const b=state.bubble;
    if(b){
      const c=new V(...b.c),k=min(1,b.age/R.RISE),ke=1-(1-k)**3;
      out.group.visible=true;
      out.group.position.set(...b.from).lerp(c,ke);
      out.group.position.y+=.04*sin(b.age*3)*ke;
      const spin=R.SPIN_HAND+(R.SPIN_OUT-R.SPIN_HAND)*ke;
      out.group.rotation.y+=spin*dt;
      out.group.scale.setScalar(.2+.8*ke);
      const f=R.flicker(b.age,b.life),w=R.warnK(b.age,b.life);
      out.mat.uniforms.flick.value=f;out.mat.uniforms.glow.value=1+w*1.5;
      if(w>0)out.group.position.x+=(Math.random()-.5)*.03*w;
      const r=R.radiusAt(b.age,b.life);
      bubble.visible=r>0;bubble.position.copy(c);bubble.scale.setScalar(r);
      Object.assign(bubbleU.t,{value:time});bubbleU.alpha.value=1;bubbleU.flick.value=f;bubbleU.crack.value=w;bubbleU.center.value.copy(c);
      bubbleU.pop.value=max(0,1-b.age/.25)*.6;
      const f4=bubbleU.feet.value,on=p.onBubble;
      if(on&&f4.w<=0)bubbleU.wave.value=0;else bubbleU.wave.value+=dt;
      f4.w=on?min(1,f4.w+dt/.08):max(0,f4.w-dt/.3);if(on){f4.x=hold.feet[0];f4.y=hold.feet[1];f4.z=hold.feet[2];}
    }else{out.group.visible=false;bubble.visible=false;}
    // The burst: a ring racing out over the floor and a bright shell, both gone in 0.7 s.
    if(state.shock>=0){
      const s=state.shock,k=s/.7;
      shock.visible=shell.visible=true;
      shock.position.set(state.shockAt.x,state.shockAt.y-R.LIFT+.05,state.shockAt.z);shock.scale.setScalar(max(.05,R.shockFront(s)));
      ringMat.opacity=.95*max(0,1-max(0,s-R.SHOCK_TIME)/.25)*(1-.4*min(1,s/R.SHOCK_TIME));
      shell.position.copy(state.shockAt);shell.scale.setScalar(R.RADIUS*(1+.7*min(1,s/.25)));shell.material.opacity=.6*max(0,1-s/.3);
    }else shock.visible=shell.visible=false;
    // Clusters: a shake and a white flash on each hit, a faint pulse otherwise.
    clusterArt.forEach((a,i)=>{
      if(!a.g.visible)return;
      a.flash=max(0,a.flash-dt*4);
      const k=a.flash;a.g.scale.setScalar(1+.08*k*sin(time*60));
      for(const pc of a.pieces)pc.mat.uniforms.glow.value=1+.4*sin(time*2+i)+2*k;
    });
    state.gotFlash=max(0,state.gotFlash-dt*1.5);
    const hudEl=$('crystalHud');if(hudEl)hudEl.style.filter=state.gotFlash>0?`drop-shadow(0 0 ${(12*state.gotFlash).toFixed(1)}px #9fe4ff) brightness(${(1+state.gotFlash).toFixed(2)})`:'';
    drawSwarm(dt);
  }
  function reset(){
    state.stock=R.STOCK;state.bubble=null;state.handBack=1;state.shock=-1;hudKey='';state.mined=0;state.gotFlash=0;
    if(mine){mine.reset();clusterArt.forEach(a=>{a.g.visible=true;a.flash=0;for(const pc of a.pieces)pc.mat.uniforms.crack.value=0;});}
    if(swarm)swarm.reset();if(feet)feet.hush();
    hud();
  }
  // Another frame: the bubble, the crystal on its way to its middle and the ring of a burst go along (f: a place, old -> new).
  function turn(f){const b=state.bubble;if(b){const y=bubbleU.floorY.value;if(y>-900)bubbleU.floorY.value=f([b.c[0],y,b.c[2]])[1];const c=f(b.c),q=f(b.from);for(let i=0;i<3;i++){b.c[i]=c[i];b.from[i]=q[i];}}hold.turn(f);if(state.shock>=0)state.shockAt.set(...f(state.shockAt.toArray()));}
  reset();
  return {state,swarm,mine,click,update,draw,reset,hold,turn,
    get bubbleLife(){return state.bubble?state.bubble.life:R.LIFE;},
    // The bubble as the rules see it, for checks: {c, r, age, phase, left} or null.
    get bubble(){const b=state.bubble;return b?{c:b.c.slice(),r:R.radiusAt(b.age,b.life),age:b.age,phase:R.phase(b.age,b.life),left:R.left(b.age,b.life)}:null;},
    stats(){const b=state.bubble;return swarm?swarm.stats({player:[p.x,p.y+1,p.z],bubble:b?{c:b.c,r:R.radiusAt(b.age,b.life),age:b.age}:null}):null;}};
}
