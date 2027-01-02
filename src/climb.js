'use strict';
// Climbing with two pickaxes: momentum, stamina and the wall's surface (used by CLIMBING ROOM, climb-room.js;
// every other level keeps the single pickaxe, pickaxe.js).
// Left button: left hand, right button: right hand. A free hand held CHARGE s grips the wall firmly; a quick click
// is an attack, except in the air, where it catches the wall with a light grip that slides. A stuck hand's
// press takes its pick out; held on, the same press grips anew as you let go. While hanging, W A S D move the body within the arms' reach and Space jumps off the
// wall, up or the way the keys push, for a lot of stamina and much more by one pick, and only from a firm grip;
// from a sliding one it is a small free hop. F, anywhere, draws a handgun (hanging: with the free or the lower hand) and fires it, then
// fires it; that hand's button puts it away.
// climbRules: the rules, pure (Node-tested); climbSystem: the hands and the body on a wall; climbFx: chips,
// dust and the picks' marks (pick-marks.js); climbMark: the landing mark; climbArms: the two arms; climbGun: the handgun in one hand.

// ---------- rules (pure, Node-testable) ----------
const climbRules = (() => {
  const {min,max,sqrt,exp,abs,hypot}=Math;
  // REACH: eye to bite (m); FLAT: |normal.y| below this is a wall; WINDUP: press to impact (s); CHARGE: held
  // this long is a deep strike (s); SNAP: letting go to impact once wound up (s); RECOVER, BOUNCE_REST: before
  // the hand can strike again after a miss or a pick taken out, and after a bounce (s); STOP: hit-stop (s).
  const REACH=1.6,FLAT=.5,WINDUP=.15,CHARGE=.5,SNAP=.05,RECOVER=.2,BOUNCE_REST=.35,STOP=.03;
  // SWIPE: how far an attack reaches (m); SWIPE_REST: before that hand can do anything again (s).
  const SWIPE=2,SWIPE_REST=.22;
  // OFF: body centre to the wall (m); ARM: the eye at most this far from every pick, along the wall (m); PARK:
  // and at most this far over the highest (m); EYE: standing eye height (m).
  const OFF=.5,ARM=1.53,PARK=.5,EYE=1.68;
  // Moving on the wall: UP, DOWN, ACROSS (m/s), ACC: speeding up and BRAKE: slowing before the arms' limit (m/s2).
  // Space: JUMP: speed up (m/s), or JUMP_UP up and JUMP_SIDE across with A or D; JUMP_COST, JUMP_ONE: stamina by two picks and by one, all of it needed.
  const UP=4,DOWN=2.4,ACROSS=2.5,ACC=10,BRAKE=14,JUMP=8.4,JUMP_UP=6.2,JUMP_SIDE=4.6,JUMP_COST=35,JUMP_ONE=60;
  // HOP_UP, HOP_SIDE: Space from a sliding pick: little more than letting go, and free (m/s).
  const HOP_UP=2.4,HOP_SIDE=1.8;
  // TIRED_UP, TIRED_SIDE: Space without the stamina for the real jump: a small one that takes all that is left (m/s).
  const TIRED_UP=4.2,TIRED_SIDE=2.6;
  // Stamina: FULL; TWO, ONE: drain hanging by two hands and by one (per s); SHALLOW: extra per shallow pick
  // (per s); LEAN: the overhang's factor; REFILL: standing (per s); WARN: the near-slip warning starts here.
  const FULL=100,TWO=100/18/* ENERGY18: the owner, 1 January 2027: two seconds less: one hangs by both for 18 s (was 20), by one for 10 (was 11) */,ONE=10,SHALLOW=3,LEAN=2,REFILL=50,WARN=18;
  // SLIP: a shallow pick's slide (m/s). FREE: a fall slower than this is caught at once for nothing (m/s);
  // COST: stamina per m/s above it; SAVE_V: the most speed the saving scrape starts with (m/s); SAVE_SLIDE:
  // its length (m). SCRAPE1, SCRAPE2: the speed a scrape without stamina settles at with one pick and two
  // (m/s); SETTLE: how fast it gets there (s); STEER: sideways while scraping (m/s).
  const SLIP=.15,FREE=3,COST=2.2,SAVE_V=6,SAVE_SLIDE=.5,SCRAPE1=2.7,SCRAPE2=2.1,SETTLE=.25,STEER=2;
  // Crumbling stone: BREAK after a bite (s), CRACK_WARN: about to break (s), REGROW after breaking (s).
  const BREAK=2,CRACK_WARN=1.3,REGROW=4;
  // KNOCK: a bounce's push off the wall (m/s); MANTLE: a ledge's
  // top at most this far over the feet is in reach: Space climbs onto it (m).
  const KNOCK=1.2,MANTLE=2,GRAVITY=20.5;

  // The handgun: MAG rounds, DRAW: from F or 2 to the first shot, COOL: between shots, LOAD: the reload that starts by
  // itself after the last round (s), LEVEL: picks this close in height count as level: the right hand draws (m).
  const GUN={MAG:12,DRAW:.2,COOL:.14,LOAD:1.5,LEVEL:.02};
  // THE REVOLVER (a level's `revolver`: it has it instead of the handgun). F is held: for HAMMER s the hammer goes back, then it fires; let go before, it does not. One press, one shot; COOL: the kick, before the hammer can go
  // back again (so COOL + HAMMER from shot to shot). Loaded one by one, LOAD s each, until it is full or F stops it: then what is in it is fired. SHUT: full, he still closes it (s).
  const REVOLVER={MAG:5,DRAW:.2,HAMMER:.2,COOL:.2,LOAD:.5,SHUT:.4};
  // Rounds at the handgun's level, and the pick's: less stamina hanging (upgrades.js; level 0: as here).
  const up=(item,key,n)=>typeof upgrades==='undefined'?n:upgrades.val(item,key,n),mag=g=>g&&g.rev?REVOLVER.MAG:Math.ceil(GUN.MAG*up('gun','ammo',1)-1e-9);// (g: which one)
  // The revolver's (rev) besides: pull: s until the hammer falls (0: it is at rest), down: F is held, shut: s he still closes it, both: he loads in sight, with both hands; and counted for the picture: dries: it fell on an empty chamber,
  // snaps: the loading was broken off by F, eases: the hammer went softly down again.
  const gun=rev=>({hand:-1,held:false,ammo:mag({rev}),cool:0,load:0,t:0,want:false,shots:0,...rev?{rev:true,pull:0,down:false,shut:0,both:false,dries:0,snaps:0,eases:0}:{}}),times=g=>g.rev?REVOLVER:GUN;
  // Which hand draws: the free one if only one pick is stuck, else the lower pick's; off the wall the right one, or
  // the left one if the right has a bomb or a rope.
  function draws([a,b]){
    const l=a.st==='stuck',r=b.st==='stuck';if(a.st==='gone'||b.st==='gone')return a.st==='gone'?0:1;// STONE: an empty hand first (its pick is gone for a while: false-stone.js)
    return l&&r?(a.at.y<b.at.y-GUN.LEVEL?0:1):l?1:r?0:b.st==='bomb'||b.st==='rope'?0:1;
  }
  // One step: 'shot' when a press that came too early goes off now, 'load' or 'loaded', else null.
  function gunTick(g,dt){
    if(g.rev)return revTick(g,dt);if(g.hand<0)return null;
    g.t+=dt;g.cool=max(0,g.cool-dt);
    if(g.load>0){g.load=max(0,g.load-dt);if(g.load>1e-9)return null;g.load=0;g.ammo=mag();return 'loaded';}
    if(g.want&&g.cool<=1e-9)return gunFire(g);
    return null;
  }
  // R with the gun out: a reload, unless one is under way or nothing is missing.
  const gunLoad=g=>g.hand>=0&&!g.load&&!g.pull&&g.ammo<mag(g)?(g.load=times(g).LOAD+(g.rev?g.cool:0),g.want=false,true):false;
  // F with the gun out: 'shot', 'early' (goes off as soon as it can) or 'dry' (reloading).
  function gunFire(g){
    if(g.rev)return revHold(g);g.want=false;
    if(g.load>0||!g.ammo)return 'dry';
    if(g.cool>1e-9){g.want=true;return 'early';}
    g.ammo--;g.shots++;g.cool=GUN.COOL;if(!g.ammo)g.load=GUN.LOAD;
    return 'shot';
  }
  // ---------- the revolver ----------
  // F goes down: 'haul' (the hammer begins to go back), 'early' (it will, as soon as it can, if F is still held), 'empty' (nothing in it yet: he goes on loading, and fires the first one that is in if F is still held).
  function revHold(g){
    g.down=g.want=true;if(g.pull>0){g.want=false;return 'early';}
    return !g.ammo&&g.load>0?'empty':g.cool>1e-9||g.t<REVOLVER.DRAW-REVOLVER.HAMMER-1e-9?'early':haul(g);
  }
  // (Loading, or still closing it: broken off, and it comes up while the hammer goes back.)
  function haul(g){g.want=false;if(g.load>0||g.shut>0){g.load=g.shut=0;g.snaps++;}g.pull=REVOLVER.HAMMER;return 'haul';}
  // F is let go: the hammer goes softly down again: 'ease', else null.
  function gunFree(g){if(!g.rev)return null;g.down=g.want=false;if(!(g.pull>0))return null;g.pull=0;g.eases++;return 'ease';}
  // One step: 'haul', 'shot', 'dry' (it fell on an empty chamber), 'open' (after the last shot's kick he begins to load), 'load' (one more is in, the next one comes), 'loaded' (the last one), else null.
  function revTick(g,dt){
    g.cool=max(0,g.cool-dt);if(g.hand<0)return null;g.t+=dt;g.shut=max(0,g.shut-dt);
    if(g.pull>0){
      g.pull=max(0,g.pull-dt);if(g.pull>1e-9)return null;g.pull=0;g.cool=REVOLVER.COOL;const was=g.ammo;if(was){g.ammo--;g.shots++;}else g.dries++;
      if(!g.ammo)g.load=REVOLVER.LOAD+g.cool;return was?'shot':'dry';
    }
    if(g.want&&g.down&&g.cool<=1e-9&&(g.ammo||!g.load))return haul(g);
    if(g.load>0){const was=g.load;g.load=max(0,was-dt);if(g.load>1e-9)return was>REVOLVER.LOAD+1e-9&&g.load<=REVOLVER.LOAD+1e-9?'open':null;g.load=0;if(++g.ammo<REVOLVER.MAG){g.load=REVOLVER.LOAD;return 'load';}g.shut=REVOLVER.SHUT;return 'loaded';}
    return null;
  }
  // Put away: it is closed with what is in it. Drawn: empty, he loads it at once.
  const revAway=g=>{if(g.rev)Object.assign(g,{load:0,shut:0,pull:0,down:false,both:false});},revDraw=g=>{if(g.rev)Object.assign(g,{pull:0,shut:0,down:false,both:false,load:g.ammo?0:REVOLVER.LOAD+REVOLVER.DRAW});};
  // In sight, with both hands, he loads it only while he stands safely and the other hand has nothing to do (hands: the two; stands: on ground or ledge). Else the gun is out of the picture until it is full.
  const inSight=(g,hands,stands)=>{const h=hands[1-g.hand];return g.hand>=0&&g.load>0&&g.load<=REVOLVER.LOAD+1e-9&&stands&&!!h&&h.st==='free'&&!h.down;};
  // Where a ray (unit d) meets a hanging jar {x, y (its middle), z, r, h}, taken as an egg shape: metres, or Infinity.
  function jarHit(o,d,j){
    const k=j.r/(j.h/2),ox=o[0]-j.x,oy=(o[1]-j.y)*k,oz=o[2]-j.z,dy=d[1]*k;
    const a=d[0]*d[0]+dy*dy+d[2]*d[2],b=ox*d[0]+oy*dy+oz*d[2],q=b*b-a*(ox*ox+oy*oy+oz*oz-j.r*j.r);
    if(q<0)return Infinity;
    const t=(-b-sqrt(q))/a;return t>=0?t:Infinity;
  }

  // A hand. st: 'free', 'wind' (raised, striking), 'stuck', 'gun' (it holds the handgun), 'bomb' (bomb.js) or 'rope' (rope-stick.js). t: since the press (s); down: its button is
  // held; charged; out: this press took the pick out of the wall; hit: impact time once let go; cool: rest left (s); deep, at, n, ny, lean, tile: the bite's.
  const hand=()=>({st:'free',t:0,down:false,want:false,charged:false,out:false,hit:-1,cool:0,deep:false,at:{x:0,y:0,z:0},n:{x:0,z:1},ny:0,lean:false,tile:-1});
  // A press: 'wind' (the strike begins), 'out' (a stuck pick comes out; held on, it is raised for the next grip), 'holster' (the
  // handgun goes away) or null.
  function press(h){
    if(h.st==='gun'){rest(h,RECOVER);return 'holster';}
    if(h.st==='stuck'){rest(h,0);wind(h);h.out=true;return 'out';}
    if(h.st!=='free')return null;
    // Still resting: a button kept down winds up as soon as the hand can.
    if(h.cool>1e-9){h.want=true;return null;}
    return wind(h);
  }
  const wind=h=>{Object.assign(h,{st:'wind',t:0,down:true,charged:false,out:false,hit:-1,want:false});return 'wind';};
  // Letting go. A raised hand strikes: at the end of the wind-up, or SNAP later if that is over. (One that has only taken its
  // pick out does not, before it is charged.)
  function lift(h){
    h.want=false;
    if(!h.down)return null;
    h.down=false;
    if(h.st==='wind'&&h.out&&!h.charged){rest(h,max(0,RECOVER-h.t));return null;}
    if(h.st==='wind'){h.deep=h.charged;h.hit=h.t>=WINDUP-1e-9?h.t+SNAP:WINDUP;return 'strike';}
    return null;
  }
  // One step: 'charged' when the deep strike is ready, 'strike' on the impact, else null.
  function tick(h,dt){
    h.cool=max(0,h.cool-dt);
    if(h.want&&h.st==='free'&&h.cool<=1e-9)wind(h);
    if(h.st!=='wind')return null;
    h.t+=dt;
    if(h.hit>=0)return h.t>=h.hit-1e-9?'strike':null;
    if(!h.charged&&h.t>=CHARGE-1e-9){h.charged=true;return 'charged';}
    return null;
  }
  const rest=(h,s)=>Object.assign(h,{st:'free',t:0,charged:false,out:false,hit:-1,cool:s,down:false,want:false,tile:-1});

  // The jump's speed along the wall [across, up]; side: -1, 0 or 1.
  const leap=side=>side?[side*JUMP_SIDE,JUMP_UP]:[0,JUMP];
  const hop=side=>[side*HOP_SIDE,HOP_UP],tiredHop=side=>[side*TIRED_SIDE,TIRED_UP];
  // What a jump costs with these hands: far more by one pick.
  const jumpCost=hands=>hands.every(h=>h.st==='stuck'&&h.deep)?JUMP_COST:JUMP_ONE;
  // Whether the hands hold still enough to jump: hanging, by at least one deep pick (shallow ones creep down).
  // 'ok', 'slides', 'tired', or 'one': too tired by one pick, though two would do.
  // share: how much of it you pay (a wall that throws you: carry.js).
  const canJump=(mode,hands,stam,share=1)=>mode!=='hang'||!hands.some(h=>h.st==='stuck'&&h.deep)?'slides':stam>=jumpCost(hands)*share?'ok':stam<JUMP_COST*share?'tired':'one';
  // How far a leap at v m/s up rises (m).
  const rise=v=>v*v/(2*GRAVITY);

  // Stamina per second while hanging by n hands, shallow of them shallow; lean: any on an overhang. holds: {TWO, ONE} of a level that names its own (journey.js: HOLDS).
  const drain=({n,shallow=0,lean=false,holds=null})=>n<=0?0:((n>1?holds&&holds.TWO||TWO:holds&&holds.ONE||ONE)+SHALLOW*shallow)*(lean?LEAN:1)*up('pick','drain',1);
  const saveCost=v=>max(0,v-FREE)*COST;
  // A strike while falling at v m/s (down is positive) with stamina left: 'catch' (stops at once), 'save'
  // (stops after SAVE_SLIDE) or 'scrape' (cannot stop).
  const caught=(stam,v)=>stam<=0?'scrape':v<=FREE?'catch':saveCost(v)>=stam?'scrape':'save';
  // The saving scrape from fall speed v: metres slid at t, and whether it has stopped.
  function saveAt(v,t){
    const v0=min(v,SAVE_V),T=2*SAVE_SLIDE/v0,k=min(1,t/T);
    return {d:SAVE_SLIDE*k*(2-k),v:v0*(1-k),done:t>=T};
  }
  // The scrape without stamina: the next speed. n: picks in the wall.
  const scrape=(v,n,dt)=>{const to=n>1?SCRAPE2:SCRAPE1;return to+(v-to)*exp(-dt/SETTLE);};

  // Crumbling stone. A tile: state 'whole', 'crack' or 'gone', t: seconds in it.
  const tile=(o={})=>Object.assign({state:'whole',t:0},o);
  // (A tile with spikes keeps its own times: spikes.js.)
  const crack=q=>{if(q.spikes)return spikeRules.touch(q);if(q.state==='whole'){q.state='crack';q.t=0;return true;}return false;};
  function tileTick(q,dt){
    if(q.spikes)return spikeRules.tick(q,dt);if(q.state==='whole')return null;
    q.t+=dt;
    if(q.state==='crack'&&q.t>=BREAK-1e-9){q.state='gone';q.t=0;return 'break';}
    if(q.state==='gone'&&q.t>=REGROW-1e-9){q.state='whole';q.t=0;return 'regrow';}
    return null;
  }
  // What a strike on a surface does: 'stick', 'bounce' (bronze, spikes that are out) or 'none' (a hole where crumbling stone was).
  const strikes=kind=>kind==='bronze'||kind==='spikes'||kind==='hollow'||kind==='thin'/* SECRET: a door that only a bomb opens; the thin rock at the way's end, from inside */?'bounce':kind==='gone'||!kind?'none':'stick';
  const target=h=>!!h&&h.dist<=REACH+1e-9&&Math.abs(h.ny)<FLAT;
  return {REACH,FLAT,WINDUP,CHARGE,SNAP,RECOVER,BOUNCE_REST,STOP,SWIPE,SWIPE_REST,OFF,ARM,PARK,EYE,UP,DOWN,ACROSS,ACC,BRAKE,JUMP,JUMP_UP,JUMP_SIDE,JUMP_COST,JUMP_ONE,HOP_UP,HOP_SIDE,TIRED_UP,TIRED_SIDE,FULL,TWO,ONE,SHALLOW,LEAN,REFILL,WARN,
    SLIP,FREE,COST,SAVE_V,SAVE_SLIDE,SCRAPE1,SCRAPE2,SETTLE,STEER,BREAK,CRACK_WARN,REGROW,KNOCK,MANTLE,GRAVITY,
    GUN,REVOLVER,mag,gun,times,draws,gunLoad,gunTick,gunFire,gunFree,revAway,revDraw,inSight,jarHit,hand,press,lift,tick,rest,leap,hop,tiredHop,jumpCost,canJump,rise,drain,saveCost,caught,saveAt,scrape,tile,crack,tileTick,strikes,target};
})();

// ---------- the climbing (no drawing; runs in Node with a level's collision) ----------
// p: the player's body as game.js keeps it. o: {space: the level's collision (stoneKit: slideCircle, pushOut,
// pos, insideBody, floorAt, STEP), rayHit(ray,out): rock along a ray and its normal, surface(point,normal):
// {kind: 'stone', 'bronze', 'crumble', 'gone', 'spike' or 'spikes' (out), tile: its index or -1, lean: on an overhang}, tiles: the
// crumbling tiles, keys(): the held keys (a Set), on(event,data): sounds and effects, beside(p,n): on curved
// rock, the wall next to the body (caveKit), which it then follows; without it the wall is the pick's plane; bubble(): the
// crystal's bubble that holds the body (bubbleHold, crystal.js), or null; carry(): on a wall that moves, what drags at the body
// just now ([x,y,z], m/s2; carry.js); share(d): there, how much of its energy a jump the way d costs (0..1); tires(hands): how much of what hanging costs it costs there (edge.js); front(): true: all he holds is a thing that moves with him; mayEdge(x,y,z): false: no edge to climb onto there (parts/kit-play.js)}.
// The game's step calls body(dt) first; when it answers true the system has the body and hold(dt) moves it.
function climbSystem(p,o){
  const R=climbRules,{min,max,abs,hypot,ceil,exp,sin,cos}=Math,V=THREE.Vector3,K=o.space,H=1.8;
  const tiles=o.tiles||[],emit=(e,d)=>{if(o.on)o.on(e,d||{});},keys=()=>(o.keys&&o.keys())||new Set();
  // mode: 'free' (the game moves the body), 'hang', 'save' (scraping to a stop), 'scrape' (no stamina) or
  // 'mantle' (climbing onto a ledge). hands: left, right. footed: hanging with the feet on something. v: the
  // hanging body's speed. limit: null, or {hand, t}: the keys have pushed against the arms' reach for t s; hand:
  // the one that holds back (-1: both picks are too low). used: stamina spent since the reset.
  // ledge: the ledge in reach that Space climbs onto, or null; look: s to the next look for one.
  // nojump: null, or why the last jump was only a small one ('one', 'tired'), t: s it is still told.
  // n: on curved rock, the normal of the wall at the body.
  // carry: on a wall that moves, what that does to the hands (carryRules.hands), else null.
  // gun: hand: the one that holds it (-1: put away), held: switched to (key 2), t: seconds in it, load: reload left (s), want: fire once ready.
  const S={mode:'free',stam:R.FULL,hands:[R.hand(),R.hand()],gun:R.gun(o.revolver),n:null,carry:null,nojump:null,limit:null,ledge:null,look:0,stop:0,frozen:false,footed:false,
    v:{x:0,y:0,z:0},save:null,sv:0,mantle:null,duck:-1,low:0,got:0,warn:false,creak:0,used:0,bites:0,attacks:0,launches:0,hops:0,saves:0,scrapes:0,bounces:0,breaks:0,stabs:0};
  const eye=new V(),dir=new V(),ray=new THREE.Ray(),euler=new THREE.Euler(0,0,0,'YXZ'),hit={},moved={x:0,z:0},pt=new V();
  const stuck=()=>S.hands.filter(h=>h.st==='stuck');
  const bubble=()=>o.bubble&&o.bubble()||null;
  const spend=x=>{const u=min(S.stam,x);S.stam-=u;S.used+=u;};

  // The view's ray, from the eye.
  function sight(){
    eye.set(p.x,p.y+(p.eye||R.EYE)+sin(p.step||0)*(p.bob||0)*.004-(p.kick||0),p.z);if(p.sees)eye.add(p.sees);/* SLIDE: on a tight rope your weight moves your eyes (rope-ride.js, eyes): a shot goes where you look */
    dir.set(0,0,-1).applyEuler(euler.set(p.pitch,p.yaw,0));
    ray.origin.copy(eye);ray.direction.copy(dir);
  }
  // Where the view points: {ok, act: 'stick', 'bounce' or 'none', kind, dist, point, normal, tile, lean}; near: {at, n}: stone an
  // attack reaches though no pick holds there (too far off, a floor, a ceiling).
  function aim(){
    sight();o.rayHit(ray,hit);
    if(!R.target(hit))return {ok:false,act:'none',kind:'',dist:hit.dist,near:hit.dist<=R.SWIPE?{at:eye.clone().addScaledVector(dir,hit.dist),n:new V(hit.nx,hit.ny,hit.nz)}:null};
    const point=eye.clone().addScaledVector(dir,hit.dist),normal=new V(hit.nx,hit.ny,hit.nz),s=o.surface(point,normal);
    const act=R.strikes(s.kind);
    return {ok:act!=='none',act,kind:s.kind,dist:hit.dist,point,normal,tile:s.tile,lean:!!s.lean};
  }

  // ---------- the body against the rock ----------
  // Moves the body by (dx,dy,dz) in short steps, never into rock. {up: stopped by rock overhead, down: came
  // to a floor}. In the bubble its inside is the limit, all round.
  function shift(dx,dy,dz){
    const n=max(1,ceil(max(abs(dx),abs(dy),abs(dz))/.08)),r={up:false,down:false},B=bubble(),brow=!!K.brow&&S.mode!=='mantle',near=(x,z,y=p.y)=>K.F(x,y+R.EYE,z);
    for(let i=0;i<n;i++){
      if(dx||dz){
        K.slideCircle(p.x,p.z,p.x+dx/n,p.z+dz/n,p.y,H,moved);if(B)B.wall(moved,p.y);
        const y=B?max(p.y,B.low(moved.x,moved.z)):p.y;
        // (K.brow: a step at whose end the rock would throw him farther back than he was is not made: else he hangs there trembling, in and out. Nor one that takes his eyes right up to it.)
        if(brow&&((moved.x-p.x)*dx+(moved.z-p.z)*dz<0||near(moved.x,moved.z)<min(.06,near(p.x,p.z)))&&!K.insideBody(p.x,p.y,p.z,H))dx=dz=0;
        else if(!K.insideBody(moved.x,y,moved.z,H)){p.x=moved.x;p.y=y;p.z=moved.z;}
      }
      if(dy>0){
        const y=p.y+dy/n;
        if(B&&y>B.high(p.x,p.z)){r.up=true;dy=0;}
        else if(brow&&near(p.x,p.z,y)<min(.04,near(p.x,p.z))){r.up=true;dy=0;}// (his eyes are up to it)
        else if(!K.insideBody(p.x,y,p.z,H))p.y=y;
        else{
          // Only under a rim (the overhang's next course): out from under it, and on up.
          const d=K.pushOut(p.x,p.z,y+K.STEP,y+H,K.R||.35),x=K.pos[0],z=K.pos[1];
          // (K.soft: so far at once, no more: parts/kit.js.)
          if(d<=.3&&!K.insideBody(x,y,z,H)&&(!B||B.fits(x,y,z))){if(K.soft&&d>K.soft()){const k=K.soft()/d,a=p.x+(x-p.x)*k,b=p.z+(z-p.z)*k;if(!K.insideBody(a,p.y,b,H)){p.x=a;p.z=b;}dy=0;}else{p.x=x;p.z=z;p.y=y;}}else{r.up=true;dy=0;}
        }
      }else if(dy<0){
        const y=p.y+dy/n,f=under(B);
        if(y<=f){p.y=max(f,min(p.y,f));if(!K.insideBody(p.x,f,p.z,H))p.y=f;r.down=true;break;}
        // Rock that bulges out below: round it.
        if(o.beside&&K.insideBody(p.x,y,p.z,H)){
          const d=K.pushOut(p.x,p.z,y+K.STEP,y+H,K.R),x=K.pos[0],z=K.pos[1];
          if(d>.3||K.insideBody(x,y,z,H)||B&&!B.fits(x,y,z)){r.down=true;break;}
          if(K.soft&&d>K.soft()){const k=K.soft()/d,a=p.x+(x-p.x)*k,b=p.z+(z-p.z)*k;if(!K.insideBody(a,p.y,b,H)){p.x=a;p.z=b;}break;}
          p.x=x;p.z=z;
        }
        p.y=y;
      }
    }
    return r;
  }
  // A step aside of 2 cm (x, z: which way): is there no room for it where he is, but is there a little lower? (W lifts him until his head is at the roof. From then on no key aside did anything where that comes down by even a centimetre: every step would have ended with his head in it.)
  const DUCK=[.02,.05,.1,.15,.2,.25];
  function lower(x,z){
    const fits=d=>{const y=p.y-d;K.slideCircle(p.x,p.z,p.x+x*.02,p.z+z*.02,y,H,moved);return (moved.x-p.x)*x+(moved.z-p.z)*z>.01&&!K.insideBody(moved.x,y,moved.z,H)&&!K.insideBody(p.x,y,p.z,H)&&(!K.brow||K.F(moved.x,y+R.EYE,moved.z)>=.06);};
    return !fits(0)&&DUCK.some(fits);
  }
  // The ground under the feet, the bubble's inside too (it curves away under them: a hand over it still counts).
  const under=B=>{const f=K.floorAt(p.x,p.z,p.y);return B?max(f,B.low(p.x,p.z)):f;};
  const onFloor=()=>{const B=bubble();return p.y<=under(B)+.02||!!B&&p.y<=B.low(p.x,p.z)+.1;};

  // ---------- hands ----------
  function out(h,s=R.RECOVER){R.rest(h,s);}
  function allOut(){for(const h of S.hands)if(h.st==='stuck')out(h);S.save=null;S.limit=S.n=S.carry=null;}
  // The body is the game's again, with velocity v.
  function free(v){
    allOut();S.mode='free';S.footed=false;
    p.vx=v.x;p.vy=v.y;p.vz=v.z;p.ground=false;p.grace=0;p.jumpWait=0;
    // As a fling: momentum carries and the keys steer; ropeFling: no pull-up onto far ledges (temple.js).
    p.fling=p.ropeFling=true;p.skid=p.sliding=false;p.boost=0;
  }
  function land(){
    allOut();S.mode='free';S.footed=false;
    p.vx=p.vy=p.vz=0;p.ground=true;p.fling=p.ropeFling=false;p.grace=.1;emit('land');
  }
  // Crumbling stone starts to break, spikes start to rattle.
  function touch(i){if(i>=0&&R.crack(tiles[i]))emit(tiles[i].spikes?'rattle':'crack',{tile:i});}
  // The strike's impact: what the view points at now. A quick one is an attack, unless the body is falling.
  function strike(h,i){
    const a=aim(),falling=S.mode==='free'?!p.ground:S.mode!=='hang';
    if(!h.deep&&!falling){
      R.rest(h,R.SWIPE_REST);S.attacks++;
      emit('attack',{i,ray,ok:a.ok,at:a.point,n:a.normal,kind:a.kind,dist:a.dist,near:a.near});
      if(a.ok)touch(a.tile);
      return;
    }
    if(a.act==='none'){R.rest(h,R.RECOVER);emit('whiff',{i,at:a.point,near:a.near&&abs(a.near.n.y)>=R.FLAT?a.near:null});return;}
    if(a.act==='bounce'){
      R.rest(h,R.BOUNCE_REST);S.bounces++;
      if(S.mode==='free'&&!p.ground){p.vx+=a.normal.x*R.KNOCK;p.vz+=a.normal.z*R.KNOCK;p.fling=p.ropeFling=true;}
      emit('bounce',{i,at:a.point,n:a.normal});return;
    }
    const l=hypot(a.normal.x,a.normal.z)||1,deep=h.deep;
    R.rest(h,0);
    Object.assign(h,{st:'stuck',deep,at:{x:a.point.x,y:a.point.y,z:a.point.z},n:{x:a.normal.x/l,z:a.normal.z/l},ny:a.normal.y,lean:a.lean,tile:a.tile,from:null});
    S.bites++;S.stop=R.STOP;
    const v=-p.vy;
    emit('bite',{i,deep,at:a.point,n:a.normal,kind:a.kind,v:S.mode==='free'?v:0});
    touch(a.tile);
    if(S.mode!=='free')return;
    S.v.x=p.vx;S.v.y=p.vy;S.v.z=p.vz;
    p.fling=p.ropeFling=p.skid=p.sliding=false;p.boost=0;
    const c=p.ground?'catch':R.caught(S.stam,v);
    S.footed=!!p.ground;
    if(c==='catch')S.mode='hang';
    else if(c==='save'){spend(R.saveCost(v));S.mode='save';S.save={v,t:0,d:0};S.saves++;S.v.y=0;emit('save',{v});}
    else{spend(S.stam);S.mode='scrape';S.sv=max(0,v);S.scrapes++;S.v.y=0;emit('slip',{v});}
  }
  // button: 0 left hand, 1 right hand. With the last pick out the body falls (or stands, if it can).
  function press(i){
    // The hand with the handgun: it fires, if switched to; else the pickaxe comes back.
    if(i===S.gun.hand&&S.hands[i].st==='gun')return S.gun.held?trigger():holster();
    const r=R.press(S.hands[i]);
    if(r!=='out')return r;
    S.limit=null;emit('out',{i});
    if(!stuck().length&&S.mode!=='free'&&S.mode!=='mantle'){
      if(S.footed)land();else free({x:S.v.x,y:S.mode==='hang'?S.v.y:S.mode==='scrape'?-S.sv:0,z:S.v.z});
    }
    return r;
  }
  const lift=i=>{if(i===S.gun.hand)release();return R.lift(S.hands[i]);};
  // The handgun away, the pickaxe back in that hand.
  function holster(){
    const g=S.gun,i=g.hand;if(i<0)return null;
    R.press(S.hands[i]);Object.assign(g,{hand:-1,held:false,want:false});R.revAway(g);emit('holster',{i});return 'holster';
  }
  // Key 2: the handgun in hand, to stay there until key 1 (holster).
  function wield(){const r=S.gun.hand<0?draw():null;if(S.gun.hand>=0)S.gun.held=true;return r;}
  // F: fires the handgun; without it in hand draws it and fires as soon as it is up. What it did: 'draw', 'shot',
  // 'early', 'dry' or null.
  function trigger(){
    const g=S.gun;
    if(g.hand>=0){const r=R.gunFire(g);if(r==='shot')shot();else if(r==='dry')emit('dry');else if(r==='haul')emit('haul');return r;}
    // (The revolver's hammer goes back while it comes up.)
    const r=draw();if(r&&g.rev){if(R.gunFire(g)==='haul')emit('haul');}else if(r)g.want=!g.load;return r;
  }
  // F let go (the revolver: gunFree).
  function release(){const r=R.gunFree(S.gun);if(r)emit(r);return r;}
  // (R.draws: the last pick is never taken out; a hand with a bomb or a rope keeps it.)
  function draw(){
    const g=S.gun,i=R.draws(S.hands),h=S.hands[i];if(h.st==='bomb'||h.st==='rope')return null;
    if(h.st==='stuck'){S.limit=null;emit('out',{i});}
    R.rest(h,0);h.st='gun';Object.assign(g,{hand:i,held:false,t:0,cool:g.rev?g.cool:R.GUN.DRAW,want:false});R.revDraw(g);emit('draw',{i});
    return 'draw';
  }
  const reload=()=>{const g=S.gun,r=R.gunLoad(g);if(r&&!(g.rev&&g.cool>0))emit(g.rev?'open':'load');return r;};
  function shot(){sight();emit('shot',{i:S.gun.hand,ray});if(S.gun.load>0&&!S.gun.rev)emit('load');}
  // Space while on the wall: onto the ledge in reach (S.ledge), if there is one; else the jump, if a pick
  // holds still; without the stamina for it a small one that takes all that is left (S.nojump: why).
  // True if the key was the wall's, so it does not also jump.
  function jump(){
    if(S.mode==='free'||S.mode==='mantle')return S.mode==='mantle';
    if(S.ledge&&(S.ledge=ledge()))return climbOn(S.ledge);
    if(S.footed){land();return false;}
    const n=S.n||stuck()[0].n,rx=n.z,rz=-n.x,q=R.leap(sideways(n)),share=o.share?o.share([rx*q[0],q[1],rz*q[0]]):1;
    const both=S.lent?stuck():S.hands,why=R.canJump(S.mode,both,S.stam,share);// STONE (lent: one pick hangs on its cord in a stone's back, false-stone.js: so long one hand costs what two do)
    if(why==='tired'||why==='one'){
      const h=R.tiredHop(sideways(n));S.hops++;S.nojump={why,t:1.6};spend(S.stam);
      free({x:rx*h[0],y:h[1],z:rz*h[0]});p.leapt=true;for(const q of S.hands)q.cool=0;emit('hop',{tired:true});return true;
    }
    // Sliding: a small hop; a fall it is braking goes on.
    if(why==='slides'){
      const h=R.hop(sideways(n));S.hops++;
      free({x:rx*h[0],y:S.mode==='hang'?h[1]:S.mode==='scrape'?-S.sv:0,z:rz*h[0]});p.leapt=true;for(const q of S.hands)q.cool=0;emit('hop');return true;
    }
    const cost=R.jumpCost(both)*share;spend(cost);S.launches++;
    free({x:rx*q[0],y:q[1],z:rz*q[0]});p.leapt=true;/* (carry.js: he goes down) */for(const h of S.hands)h.cool=0;// both can catch the wall at once
    emit('launch',{v:hypot(...q),cost,with:share});
    return true;
  }

  // ---------- ledges ----------
  // The nearest ledge whose top is in reach over the feet (up: m), with a clear way up beside it: {x,y,z,r} or null.
  // (Of the rock only, and none that the bubble keeps you from. at(x,z): false where none counts, if given.)
  function ledge(up=R.MANTLE,at=null){
    const B=bubble();let best=null;
    for(let k=0;k<16;k++)for(const r of [.5,.7,.9,1.1]){
      const a=k/16*Math.PI*2,x=p.x+cos(a)*r,z=p.z+sin(a)*r;if(at&&!at(x,z))continue;const f=K.over?K.over(x,z,p.y+up,p.y+.3):K.floorAt(x,z,p.y+up,0);// (over: as floorAt, not lower than that: parts/kit.js)
      if(f<p.y+.3||best&&best.r<=r||K.insideBody(x,f,z,H)||o.mayEdge&&!o.mayEdge(x,f,z)||B&&!(B.fits(x,f,z)&&B.fits(p.x,f,p.z)))continue;
      // The whole footprint on it, so the body does not teeter on the edge.
      if((K.over?K.over(x+cos(a)*.15,z+sin(a)*.15,f+K.STEP,f-.15):K.floorAt(x+cos(a)*.15,z+sin(a)*.15,f))<f-(o.beside?.14:.01))continue;
      if(!stays(x,f,z))continue;
      let clear=true;
      for(let y=p.y;y<f&&clear;y+=.12)clear=!K.insideBody(p.x,y,p.z,H);
      // Nor may rock stand in the way over the edge.
      for(let q=0;q<r&&clear;q+=.12)clear=!K.insideBody(p.x+cos(a)*q,f,p.z+sin(a)*q,H);
      if(clear)best={x,y:f,z,r};
    }
    return best;
  }
  // Would he stay there? (Whoever stands is kept as far from the rock as his shoulders are wide, a ledge is only looked at as wide as his feet: so he is pushed out from the rock behind it, on a round rim again and again: there must be floor all the way until he stands. At the burst holes of THE VETERAN's bolts he crept over the edge within .1 s, and fell 10 and 23 m.)
  function stays(x,y,z){
    let f=y;for(let i=0;i<40;i++){if(K.pushOut(x,z,f+K.STEP,f+H,K.R||.35)<.0007)return true;x=K.pos[0];z=K.pos[1];f=K.floorAt(x,z,f);if(!(f>y-.15))return false;}
    return false;
  }
  // S.ledge: kept up to date while on the wall (for the mark on it and for Space).
  function lookout(dt){
    if(S.mode==='free'||S.mode==='mantle'){S.ledge=null;S.look=0;return;}
    if((S.look-=dt)<=0){S.look=.12;S.ledge=ledge();}
  }
  function climbOn(q){allOut();S.mode='mantle';S.ledge=null;S.mantle={...q,t:0};emit('mantle');return true;}
  function mantling(dt){
    const m=S.mantle;m.t+=dt;
    if(p.y<m.y-.01){
      // (ledge() looks at this way each .12 m: a knob between two such places, .27 m from him in place of the .3 of his feet, held him under the edge till the time was up. That way has been promised: so he rises past it, as below over the edge.)
      const y=p.y,up=min(m.y-y,3.6*dt);shift(0,up,0);if(p.y<=y&&!K.insideBody(p.x,y+up,p.z,H,.2))p.y=y+up;
    }
    if(p.y>m.y-.3){
      const dx=m.x-p.x,dz=m.z-p.z,l=hypot(dx,dz),s=min(l,3.2*dt);
      // (JOURNEY: a hair short of it, held by a bump: it was seen that one can stand there: so it glides there, not down the wall.)
      // (Straight there as long as the body fits: that is the way ledge() has looked at. shift() keeps the shoulders off the rock, wider than that: a knob beside the way held one in front of it till the time was up, and no key helped. Not yet up: only where it is free there and at the top, so that one does not leave that way; .24: a little narrower than the feet. Up: that way has been promised, so only the rock itself stops one, .1: between the places ledge() looks at, each .12 m, real rock may leave much less than at them; one who left the way there fell off the wall.)
      const top=p.y>=m.y-.01,fits=(x,y,z,r=.24)=>!K.insideBody(x,y,z,H,r)&&!(bubble()&&!bubble().fits(x,y,z)),x=p.x+dx/(l||1)*s,z=p.z+dz/(l||1)*s,free=l>1e-6&&(top?fits(x,m.y,z,.1):fits(x,m.y,z)&&fits(x,p.y,z)),glides=top&&!free&&(m.held>.05||m.glides)&&l<.09&&fits(m.x,m.y,m.z,.3);if(glides)m.glides=true;
      if(free){p.x=x;p.z=z;if(top)p.y=m.y;}else if(top&&l>1e-6&&!glides)shift(dx/l*s,0,dz/l*s);
      if(!top||glides||!(l>(m.best===undefined?9:m.best)-.01)){m.held=0;m.best=l;}else m.held+=dt;
      if(glides){const k=min(1,dt*14);p.x+=dx*k;p.z+=dz*k;if(l<.012){p.x=m.x;p.z=m.z;S.mantle=null;p.y=m.y;land();return;}}
      else if(l<.03&&p.y>=m.y-.01){S.mantle=null;p.y=m.y;land();return;}
    }
    // (No nearer for .2 s: the keys are one's own again, at once.)
    if(m.t>1.4||m.held>.2){S.mantle=null;if(onFloor())land();else free({x:0,y:0,z:0});}
    // (cave.js: settle() lets him be so near to the rock at this step: else it pushes him back out of the way that ledge() has found free.)
    if(S.mantle)p.slim=.1;
  }

  // ---------- on the wall ----------
  // Follows a pick that has slid with the body: back onto the wall's face. False if it has run off it. flat, roof: it stays in rock that slopes less than this, up and under.
  function trace(h,flat=R.FLAT,roof=flat){
    ray.origin.set(h.at.x+h.n.x*.4,h.at.y,h.at.z+h.n.z*.4);ray.direction.set(-h.n.x,0,-h.n.z);
    o.rayHit(ray,hit);
    if(!(hit.dist<.9)||hit.ny>=flat||-hit.ny>=roof||hit.nx*h.n.x+hit.nz*h.n.z<.7)return false;
    pt.copy(ray.origin).addScaledVector(ray.direction,hit.dist);
    const s=o.surface(pt,{x:hit.nx,y:hit.ny,z:hit.nz});
    if(R.strikes(s.kind)!=='stick')return false;
    if(o.beside){const l=hypot(hit.nx,hit.nz);h.n.x=hit.nx/l;h.n.z=hit.nz/l;}
    h.at.x=pt.x;h.at.z=pt.z;h.ny=hit.ny;h.lean=!!s.lean;h.tile=s.tile;
    return true;
  }
  // The body and every pick go down d metres (less than 0: up; and across by dx, dz) together, scratching the stone.
  // True if the feet came to a floor; 'roof': on the way up a pick came under one: it holds there.
  function slideDown(d,dx=0,dz=0,flat){
    const x=p.x,y=p.y,z=p.z,r=shift(dx,-d,dz);let roof=false;
    for(const [i,h] of S.hands.entries()){
      if(h.st!=='stuck')continue;
      const from={x:h.at.x,y:h.at.y,z:h.at.z};
      h.at.x+=p.x-x;h.at.y-=d<0?y-p.y:max(0,y-p.y);h.at.z+=p.z-z;
      if(!trace(h,flat,d<0?R.FLAT:flat)){if(d<0&&hit.dist<.9&&hit.ny<0){h.at=from;roof=true;}else{out(h);emit('out',{i,torn:true,at:from});}}
      else emit('scratch',{i,from,to:h.at,n:h.n,ny:h.ny});
    }
    return roof?'roof':r.down;
  }
  function lost(){if(stuck().length)return false;free({x:S.v.x*.5,y:S.mode==='scrape'?-S.sv:min(0,S.v.y),z:S.v.z*.5});return true;}
  // D is the view's right, along the wall; looking straight along the wall it keeps the side it had.
  let sideSign=1;
  function sideways(n){
    const k=keys(),d=cos(p.yaw)*n.z+sin(p.yaw)*n.x;
    if(abs(d)>.2)sideSign=Math.sign(d);
    return (+k.has('KeyD')-k.has('KeyA'))*sideSign;
  }
  // The wind of his way (carry.js, blow), taken apart at the wall.
  const blown=(b,rx,rz,n)=>({bs:b[0]*rx+b[2]*rz,by:b[1],bn:b[0]*n.x+b[2]*n.z});
  // Is there iron with a rail just where a pick would be dragged to?
  function rimmed(list,x,y,z){const l=hypot(x,y,z)||1,k=1+.14/l;for(const q of list){const s=o.surface({x:q.at.x+x*k,y:q.at.y+y*k,z:q.at.z+z*k},{x:q.n.x,y:q.ny||0,z:q.n.z});if(s.rim)return true;}return false;}
  // The wall moves: it drags body and picks over the rock, presses you on, or pulls you off. True: nothing holds you any more.
  function carried(dt){
    const d=o.carry(),n=S.n||stuck()[0].n,rx=n.z,rz=-n.x,k=keys(),list=stuck(),firm=list.filter(h=>h.deep).length,h=S.carry||(S.carry=carryRules.hands());
    // (On your feet a firm pick holds you; a light one is torn out, and you only stand: carryPlay.)
    S.pinned=S.footed&&firm>0&&!!o.heave&&(Math.abs(o.heave())>.15||o.blow&&hypot(...o.blow())>.15);// (He moves: you hold on, and stay)
    if(S.footed){S.carry=null;if(firm||hypot(d[0],d[2])<=carryRules.OFF)return false;for(const [i,q] of S.hands.entries())if(q.st==='stuck'){const at={...q.at};out(q,0);emit('out',{i,torn:true,at});}land();emit('swept',{why:'stand'});return true;}
    // (Sliding down without energy, any pull takes you.)
    if(S.mode==='scrape'){if(d[0]*n.x+d[2]*n.z<carryRules.EASY)return false;free({x:n.x*carryRules.FLY,y:-S.sv,z:n.z*carryRules.FLY});emit('swept',{why:'tired'});return true;}
    const r=carryRules.hold(h,{s:d[0]*rx+d[2]*rz,y:d[1],n:d[0]*n.x+d[2]*n.z,...(o.blow?blown(o.blow(),rx,rz,n):null),he:o.heave?o.heave():0,far:o.far?o.far():1/* MOVES */},{firm:S.lent&&firm?2/* STONE */:firm,light:list.length-firm,side:sideways(n),up:+k.has('KeyW')-k.has('KeyS'),stam:S.stam},dt);
    // (An iron rail, surface rim: a pick that is dragged against it catches there, and you go no farther that way.)
    if(r.ds&&rimmed(list,rx*r.ds,0,rz*r.ds)){r.ds=0;h.u=0;if(!h.rim)emit('rim',{});h.rim=true;}else if(r.ds)h.rim=false;if(r.dy&&rimmed(list,0,r.dy,0)){r.dy=0;h.w=0;}
    spend(r.cost);if(r.bump)emit('bump',{v:r.bump});
    const goes=!!(r.ds||r.dy);for(const q of list)if(!goes||!h.on||!q.from)q.from={x:q.n.x,z:q.n.z};h.on=goes;
    if(r.ds||r.dy){
      const x=p.x,y=p.y,z=p.z,s=slideDown(-r.dy,rx*r.ds,rz*r.ds,carryRules.STEEP);if(s==='roof')h.w=0;else if(s&&r.dy<0){S.footed=onFloor();h.w=0;}
      h.way[0]+=p.x-x;h.way[1]+=p.y-y;h.way[2]+=p.z-z;
      // (A pick that is dragged over an edge comes out: the rock turns away there, from where it was in as he began. What faces you only stops you.)
      if(hypot(h.u,h.w)>.6)for(const [i,q] of S.hands.entries())if(q.st==='stuck'&&q.n.x*q.from.x+q.n.z*q.from.z<.6&&(q.n.x*rx+q.n.z*rz)*h.u+q.ny*h.w>0){const at={...q.at};out(q,0);emit('out',{i,torn:true,at});}
    }
    const why=r.torn||(stuck().length?'':'edge');
    for(const [i,q] of S.hands.entries())if(q.st==='stuck'&&(why||r.light&&!q.deep)){const at={...q.at};out(q,0);emit('out',{i,torn:true,at});}
    if(!why)return false;
    const off=why==='edge'?0:carryRules.FLY;if(off)spend(carryRules.JAR);free({x:rx*h.u*.6+n.x*off,y:h.w*.6,z:rz*h.u*.6+n.z*off});for(const q of S.hands)q.cool=0;emit('swept',{why});return true;
  }
  // Hanging: W S A D move the body up, down and along the wall, as far as the arms of all stuck picks reach.
  function hanging(dt){
    const list=stuck();
    if(!list.length)return;
    // On curved rock the body keeps to the wall beside it, not to the plane of its picks, and turns with it.
    const was=S.n||list[0].n,F=!!o.front&&o.front(),by=o.beside&&!F?o.beside(p,was):null;
    if(o.beside){
      // (front: all he holds moves with him: then he stays before his picks, and nothing beside him turns him: parts/kit-play.js.)
      const to=by?by.n:F&&list[1]?{x:(list[0].n.x+list[1].n.x)/2,z:(list[0].n.z+list[1].n.z)/2}:list[0].n,q=1-exp(-dt*9),x=was.x+(to.x-was.x)*q,z=was.z+(to.z-was.z)*q,l=hypot(x,z)||1;
      S.n={x:x/l,z:z/l};
    }
    const n=S.n||list[0].n,rx=n.z,rz=-n.x,k=keys();
    let up=+k.has('KeyW')-k.has('KeyS'),side=sideways(n);
    // (duck: his head is in the way of a step aside, a little lower it is not: he goes down for a moment, as by S, and W does not lift him again before he is past it.)
    if(S.duck>-.3){S.duck-=dt;if(side)up=S.duck>0?-1:min(up,0);}
    if(S.footed&&up<0)up=0;
    const W=o.water&&!S.footed?o.water(side):null;if(W&&up>0)up=0;// FALL: water that falls on him: he sinks until his arms are straight, he cannot climb, and only slowly aside (waterfall.js)
    const C=S.carry,q=C?C.keys:1;if(!q||S.pinned&&S.footed)up=side=0;// (dragged along, or pressed on, you climb slower: carried)
    const against=v=>C&&C.drags&&v<0?carryRules.AGAINST:1,qs=q*against(side*(C?C.u:0)),qu=q*against(up*(C?C.w:0));
    const push=up||side,l=hypot(up,side)||1;
    // In to the wall without a bounce.
    const flat=list.filter(h=>h.n.x*n.x+h.n.z*n.z>.9);
    let on=0;for(const h of flat)on+=((h.at.x+h.n.x*R.OFF-p.x)*n.x+(h.at.z+h.n.z*R.OFF-p.z)*n.z)/flat.length;
    if(o.beside){
      // At OFF from the rock; under a brow no further in than half a metre past the picks.
      const at=list.reduce((a,h)=>a+(h.at.x-p.x)*n.x+(h.at.z-p.z)*n.z,0)/list.length+R.OFF;
      on=max(by?R.OFF-by.gap:-1,at-(F?0:.5),-.4);
    }
    // (K.brow: W held, and slanting rock overhead: he leans out, and gets up round it, as before by being thrown out from under it again and again.)
    if(S.under>0){S.under-=dt;on=max(on,.12);}
    if(C)on+=C.out;
    let vn=S.v.x*n.x+S.v.z*n.z,vt=S.v.x*rx+S.v.z*rz,vy=S.v.y;
    vn+=(130*on-22*vn)*dt;
    // Along it: the keys speed the body up; without them it swings out and stops.
    const toward=(v,to,calm)=>to&&v*to>=0&&abs(v)<=abs(to)?v+Math.sign(to-v)*min(abs(to-v),R.ACC*dt):to+(v-to)*exp(-dt/calm);
    vt=toward(vt,qs*side/l*R.ACROSS*(W?W.aside:1),side?.06:.15);vy=toward(vy,W?min(0,qu*up/l*R.DOWN)-W.press:qu*up/l*(up>0?R.UP:R.DOWN),.06);
    if(!side&&abs(vt)<.01)vt=0;if(!up&&abs(vy)<.01)vy=0;
    // The arms' reach: slower toward the limit, along it at the limit, drawn back in beyond it.
    const e=p.y+R.EYE;let top=-Infinity,far=-1,most=R.ARM-.04;
    const cap=room=>room>0?Math.sqrt(2*R.BRAKE*room):max(-3,room*20);
    for(let pass=0;pass<2;pass++)for(const h of list){
      const da=(p.x-h.at.x)*rx+(p.z-h.at.z)*rz,dy=e-h.at.y,l=hypot(da,dy)||1e-6;
      // Round a bend the pick is also further off along the normal than the body stands from the wall.
      const deep=o.beside?max(0,abs((p.x-h.at.x)*n.x+(p.z-h.at.z)*n.z)-R.OFF):0,r=hypot(l,deep),v=(vt*da+vy*dy)/l,c=cap(R.ARM-r);
      top=max(top,h.at.y);
      if(v>c){vt-=(v-c)*da/l;vy-=(v-c)*dy/l;}
      if(r>most&&(side*da+up*dy)>0){most=r;far=S.hands.indexOf(h);}
    }
    const room=top+R.PARK-e;vy=min(vy,cap(room));
    if(S.footed&&vy<0)vy=0;
    S.v.x=n.x*vn+rx*vt;S.v.z=n.z*vn+rz*vt;S.v.y=vy;
    const x=p.x,y=p.y,z=p.z,rests=!!o.carry&&S.footed&&!push;
    if(shift(S.v.x*dt,vy*dt,S.v.z*dt).up&&up>0&&o.space.brow)S.under=.3;
    // (low: no lower than that, and what he still slides on, .25 m in all, until he has got on aside by 5 cm, got: not down and down where something else is in his way.)
    const on1=((p.x-x)*rx+(p.z-z)*rz)*side;S.got+=on1;if(!side||S.got>.05){S.got=0;S.low=p.y-.2;}
    if(side&&on1<abs(vt)*dt*.5&&p.y>S.low&&!S.footed&&!bubble()&&lower(rx*side,rz*side)){S.duck=.05;S.under=0;}
    // (On a wall that moves you rest by holding on: the pick never draws you off your feet, over the edge of a narrow ledge.)
    if(rests&&!onFloor()){Object.assign(p,{x,y,z});S.v.x=S.v.y=S.v.z=0;}
    if(hypot(p.x-x,p.z-z)<hypot(S.v.x,S.v.z)*dt*.5){S.v.x*=.5;S.v.z*=.5;}
    // Rock overhead stops the body.
    if(vy>.05&&p.y-y<vy*dt*.3)S.v.y=0;
    S.footed=onFloor();
    const stopped=(((p.x-x)*rx+(p.z-z)*rz)*side+(p.y-y)*up)/l<.12*dt;
    if(push&&!S.footed&&stopped){const hand=far>=0?far:up>0&&room<.05?-1:-2;S.limit=hand>-2?{hand,t:(S.limit?S.limit.t:0)+dt}:null;}
    else S.limit=null;
    // Shallow picks alone: they creep down the stone.
    if(!S.footed&&list.every(h=>!h.deep)){if(slideDown(R.SLIP*dt))S.footed=true;lost();}
  }
  function steer(dt){
    const h=stuck()[0];if(!h)return [0,0];
    const n=S.n||h.n,s=sideways(n);
    return [n.z*s*R.STEER*dt,-n.x*s*R.STEER*dt];
  }

  // The rock under some picks is gone: those that lost(hand) names come out; with none left the body falls.
  function loosen(lost){
    const had=stuck().length;
    for(const h of S.hands)if(h.st==='stuck'&&lost(h))out(h);
    if(had&&!stuck().length&&S.mode!=='free'&&S.mode!=='mantle'){
      if(S.footed)land();else free({x:S.v.x,y:S.mode==='scrape'?-S.sv:S.v.y,z:S.v.z});
    }
  }
  // Before the game's own step: timers, strikes, stamina. True: the system moves the body (hold).
  function body(dt){
    S.frozen=false;if(S.nojump&&(S.nojump.t-=dt)<=0)S.nojump=null;
    // (A bomb took its hand.)
    if(S.gun.hand>=0&&S.hands[S.gun.hand].st!=='gun'){Object.assign(S.gun,{hand:-1,held:false,want:false});R.revAway(S.gun);}
    const g=R.gunTick(S.gun,dt);if(g==='shot')shot();else if(g)emit(g);if(S.gun.rev)S.gun.both=R.inSight(S.gun,S.hands,S.mode==='free'&&!!p.ground);
    if(S.stop>0){S.stop=max(0,S.stop-dt);S.frozen=true;return S.mode!=='free';}
    tiles.forEach((q,i)=>{
      const e=R.tileTick(q,dt);
      if(e)emit(e,{tile:i});
      if(e==='break'){S.breaks++;loosen(h=>h.tile===i);}
      if(!q.spikes)return;
      // Spikes: a pick that has slid onto them wakes them too. Once they are all the way out (S.stop holds that picture) they stab you,
      // once each time, and throw you off, whatever you were doing; a pick in them is torn out.
      const held=stuck().some(h=>h.tile===i);if(held)touch(i);
      if(q.state!=='out'||q.t<spikeRules.SHOOT)return;
      const met=!q.hit&&spikeRules.meets(q,p,held);if(held)loosen(h=>h.tile===i);
      if(met){
        q.hit=true;S.stabs++;S.mantle=null;free({x:q.n.x*spikeRules.PUSH,y:spikeRules.LIFT,z:q.n.z*spikeRules.PUSH});S.stop=.07;emit('stabbed',{tile:i});
      }
    });
    S.hands.forEach((h,i)=>{const e=R.tick(h,dt);if(e==='charged')emit('charged',{i});if(e==='strike'){if(S.mode==='mantle')R.rest(h,0);else strike(h,i);}});
    if(S.stop>0)S.frozen=true;
    // Stamina.
    const list=stuck();
    if(S.mode==='free'?p.ground:S.footed)S.stam=min(R.FULL,S.stam+R.REFILL*dt);
    else if(S.mode==='hang'){
      spend(R.drain({n:S.lent?2/* STONE */:list.length,shallow:list.filter(h=>!h.deep).length,lean:list.some(h=>h.lean),holds:o.holds})*(o.tires?o.tires(S.carry):o.carry?carryRules.tires(S.carry):1)*dt);
      if(S.stam<=1e-9){S.stam=0;S.limit=null;S.mode='scrape';S.sv=.2;S.scrapes++;emit('slip',{v:0});}
    }
    lookout(dt);
    // About to slip: the last of the stamina, or crumbling stone about to go.
    S.warn=(S.mode==='hang'&&!S.footed&&S.stam<R.WARN)||list.some(h=>h.tile>=0&&tiles[h.tile].state==='crack'&&tiles[h.tile].t>R.CRACK_WARN);
    if(S.warn){if((S.creak-=dt)<=0){S.creak=.45;const h=list[list.length-1];emit('creak',{at:h&&h.at,n:h&&h.n});}}else S.creak=0;
    return S.mode!=='free';
  }
  // The movement step while the system has the body.
  function hold(dt){
    p.vx=p.vy=p.vz=0;p.ground=false;
    if(S.frozen||S.mode==='free')return;
    if(S.mode==='mantle')return mantling(dt);
    if(o.carry&&S.mode!=='save'&&stuck().length&&carried(dt))return;
    if(S.mode==='save'){
      const q=S.save;q.t+=dt;
      const a=R.saveAt(q.v,q.t),d=a.d-q.d;q.d=a.d;
      const s=exp(-dt/.1);S.v.x*=s;S.v.z*=s;
      if(slideDown(d,S.v.x*dt,S.v.z*dt))return land();
      if(lost())return;
      if(a.done){S.mode='hang';S.save=null;S.v.y=0;}
      return;
    }
    if(S.mode==='scrape'){
      S.sv=R.scrape(S.sv,stuck().length,dt);
      const [x,z]=steer(dt),h=stuck()[0];
      // Drawn in to the wall as well, if it was struck from further out.
      let ix=0,iz=0;
      if(h){const off=(h.at.x-p.x)*h.n.x+(h.at.z-p.z)*h.n.z+R.OFF,k=1-exp(-dt*10);ix=h.n.x*off*k;iz=h.n.z*off*k;}
      if(slideDown(S.sv*dt,x+ix,z+iz))return land();
      lost();return;
    }
    hanging(dt);
    if(S.mode!=='hang')return;
    p.ground=S.footed;
    // A pick left out of reach of its hand comes out by itself.
    const all=stuck();
    if(all.length>1){
      const e=p.y+R.EYE,far=all.map(h=>hypot(h.at.x-p.x,h.at.y-e,h.at.z-p.z)),w=far[0]>far[1]?0:1,i=S.hands.indexOf(all[w]);
      if(far[w]>R.REACH+.2+(S.carry?max(0,S.carry.out):0)){out(all[w],0);emit('out',{i});}
    }
  }
  // The buttons let go with nothing happening (pause): no strike.
  function halt(){for(const h of S.hands){h.down=h.want=false;if(h.st==='wind')R.rest(h,0);}}
  function reset(){
    Object.assign(S,{mode:'free',stam:R.FULL,hands:[R.hand(),R.hand()],gun:R.gun(o.revolver),n:null,carry:null,nojump:null,limit:null,ledge:null,look:0,stop:0,frozen:false,footed:false,v:{x:0,y:0,z:0},
      save:null,sv:0,mantle:null,duck:-1,low:0,got:0,warn:false,creak:0,used:0,bites:0,attacks:0,launches:0,hops:0,saves:0,scrapes:0,bounces:0,breaks:0,stabs:0});
    for(const q of tiles){q.state='whole';q.t=0;}
    p.ropeFling=false;
  }
  // fling(v): off the wall or the ground at once, with velocity v (a blast).
  return {state:S,aim,press,lift,trigger,release,wield,holster,reload,jump,body,hold,halt,reset,shift,loosen,ledge,climbOn,bubble,fling(v){S.mantle=null;free(v);},get active(){return S.mode!=='free';},get stuck(){return stuck().length;}};
}

// ---------- chips, dust and the picks' marks (browser only) ----------
// look: the level's shader chunks and uniforms (stoneScene); level: where the rock is. chips(at,n,count,o), dust(at,n,count,o); the marks (pick-marks.js):
// scratch(i,from,to,n): hand i's pick is dragged, mark(event,d): what climbSystem tells; update(dt), draw(), clear(), move(m): into another frame.
function climbFx(scene,look,level){
  const {random}=Math,N=260;
  const pos=new Float32Array(N*3),col=new Float32Array(N*4),size=new Float32Array(N),vel=new Float32Array(N*3),life=new Float32Array(N),age=new Float32Array(N).fill(9),soft=new Uint8Array(N);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('tint',new THREE.BufferAttribute(col,4));geo.setAttribute('size',new THREE.BufferAttribute(size,1));
  const mat=new THREE.ShaderMaterial({uniforms:{scale:{value:270},fine:typeof shaders!=='undefined'&&shaders.uniforms.fine||{value:1}},transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 tint;attribute float size;varying vec4 c;uniform float scale,fine;
      void main(){c=tint;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=fine*clamp(scale*size/max(.1,-v.z),1.,9.);}`,
    fragmentShader:`varying vec4 c;void main(){if(c.a<=.01)discard;gl_FragColor=c;}`});
  const points=new THREE.Points(geo,mat);points.frustumCulled=false;scene.add(points);
  let next=0;
  function add(at,n,o){
    const i=next++%N,k=i*3,s=o.speed||2.4;
    pos[k]=at.x+(n.x||0)*.04;pos[k+1]=at.y;pos[k+2]=at.z+(n.z||0)*.04;
    vel[k]=(n.x||0)*s*(.3+random()*.7)+(random()-.5)*s;vel[k+1]=(random()-.25)*s+(o.up||0);vel[k+2]=(n.z||0)*s*(.3+random()*.7)+(random()-.5)*s;
    life[i]=o.life*(.6+random()*.6);age[i]=0;soft[i]=o.soft?1:0;size[i]=o.size*(.6+random()*.8);
    const b=.75+random()*.4,c=o.tint;col[i*4]=c[0]*b;col[i*4+1]=c[1]*b;col[i*4+2]=c[2]*b;col[i*4+3]=1;
  }
  // Loose stone is as dark as the place (what comes with a colour of its own is not); dust: fine grains.
  const STONE=[[.64,.59,.49],[.4,.37,.31]],tint=[0,0,0],as=c=>{const k=marks.bright();for(let i=0;i<3;i++)tint[i]=c[i]*k;return tint;};
  const chips=(at,n,count,o)=>{for(let i=0;i<count;i++)add(at,n,{life:.7,size:.021,tint:as(STONE[random()<.35?0:1]),...o});};
  const dust=(at,n,count,o)=>{const fine=!(o&&o.size);for(let i=fine?count*3:count;i>0;i--)add(at,n,{life:.8,size:fine?.008:.1,speed:fine?1:.8,soft:true,tint:as([.66,.63,.54]),...o});};
  const marks=pickMarks.make(scene,look,level,{chips,dust,sparks:chips});
  function update(dt){
    marks.update(dt);
    for(let i=0;i<N;i++){
      if(age[i]>=life[i])continue;
      age[i]+=dt;const k=i*3,s=soft[i];
      vel[k+1]-=(s?.6:12)*dt;if(s){vel[k]*=1-2.5*dt;vel[k+1]*=1-1.5*dt;vel[k+2]*=1-2.5*dt;}
      pos[k]+=vel[k]*dt;pos[k+1]+=vel[k+1]*dt;pos[k+2]+=vel[k+2]*dt;
    }
  }
  function draw(){
    for(let i=0;i<N;i++){const t=age[i]/(life[i]||1);col[i*4+3]=t>=1?0:soft[i]?.38*(1-t):1;}
    geo.attributes.position.needsUpdate=geo.attributes.tint.needsUpdate=geo.attributes.size.needsUpdate=true;
    marks.draw();
  }
  function clear(){age.fill(9);life.fill(1);marks.clear();}
  clear();
  return {chips,dust,scratch:marks.scratch,mark:marks.on,move:marks.move,marks,update,draw,clear};
}

// ---------- the landing mark (browser only) ----------
// Flat on the wall where the view points, by what the strike would do: stick: an amber diamond ring with a
// dot; bounce: a red cross; crumble: a pale diamond in four broken pieces. Nothing where nothing would bite.
function climbMark(scene){
  const toward=new THREE.Vector3();
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.24,.24),new THREE.ShaderMaterial({
    uniforms:{t:shaders.uniforms.t,kind:{value:0}},transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float t,kind;varying vec2 u;
      void main(){
        vec2 a=abs(u);float d=a.x+a.y,on=0.,edge=0.;vec3 c;
        if(kind<.5){c=vec3(1.,.78,.36);
          on=max(step(d,.2),step(.5,d)*step(d,.76));edge=max(step(d,.34),step(.36,d)*step(d,.94));}
        else if(kind<1.5){c=vec3(1.,.2,.12);
          float x=abs(a.x-a.y);on=step(x,.17)*step(max(a.x,a.y),.8);edge=step(x,.36)*step(max(a.x,a.y),.95);}
        else{c=vec3(.97,.95,.86);
          float gap=min(a.x,a.y);
          on=step(.46,d)*step(d,.8)*step(.17,gap);edge=step(.3,d)*step(d,.96)*step(.06,gap);
          float z=abs(u.x+.16*sign(sin(u.y*9.)));on=max(on,step(z,.09)*step(a.y,.34));edge=max(edge,step(z,.2)*step(a.y,.42));}
        if(on>.5)gl_FragColor=vec4(c*(.92+.12*sin(t*9.)),1.);
        else if(edge>.5)gl_FragColor=vec4(.05,.03,.02,1.);
        else discard;
      }`}));
  // (Over the rock: where that is curved, half of it would lie inside.)
  m.visible=false;m.frustumCulled=false;m.renderOrder=9;scene.add(m);
  const KIND={stone:0,bronze:1,spikes:1,hollow:1/* SECRET */,crumble:2};
  return {mesh:m,show(a){
    m.visible=!!(a&&a.ok);
    if(!m.visible)return;
    m.material.uniforms.kind.value=KIND[a.kind]||0;
    m.scale.setScalar(Math.min(1,Math.max(.5,a.dist/1.3)));
    m.position.copy(a.point).addScaledVector(a.normal,.02);
    m.lookAt(toward.copy(m.position).add(a.normal));
  }};
}

// ---------- the two arms (browser only) ----------
// Two of the first-person pickaxes (weapon.js) in the view layer, the left one mirrored. A stuck pick's tip is
// put on its bite. step(S,i,dt): the motion; pose(S,camera): places both for this frame.
function climbArms(layer){
  const {sin,cos,min,max,tanh,random,ceil,hypot,PI}=Math,V=THREE.Vector3,{spring}=handgun;
  const FOV=Math.tan(35*PI/180)/Math.tan(27.5*PI/180);
  // Poses [x,y,z,pitch,yaw,roll] of the right hand: carried, holding a pick out of view, raised, raised
  // high for the deep strike, struck.
  const CARRY=[.34,-.45,-.52,-.12,.7,.02],LOW=[.31,-.4,-.44,-.75,.45,.12],RAISE=[.25,-.13,-.42,.55,.6,.2],HIGH=[.24,-.05,-.4,.8,.5,.32],HIT=[.13,-.13,-.62,-1.2,.25,.05];
  // The elbow of a stuck arm, metres from the eye: to its side, down, and out from the wall.
  const ELBOW={side:.32,down:.5,out:.1},SHOULDER=new V(.22,-.42,.32);// The shoulder: behind and under the view, wherever you look.
  // out.bones: [forearm, upper arm] (m): an arm goes straight, it does not stretch; out.wind: the wind on your free hand (Vector3 or null), out.beat: its clock. (carry.js, carryBody)
  // DEEP: how deep a pick goes into the rock [light, firm]: m of its own measure (seen by the climber it is 1.34 times as much); only the picture: the rules know of a point (h.at). FAST, HOLD: how it drives in: hard, a tiny set-back, still.
  // OFF: the shaft stands off the wall [at least, at most] (rad), GAP: so much room the fist wants (m): where rock stands out under the bite, the arm gives way.
  const DEEP=[.038,.072],FAST=[3000,3400],HOLD=[74,66],OFF=[.10,.80],GAP=.105,LEANS=.45,probe={origin:new V(),direction:new V()};
  // out.rock: {rayDistance}: where the rock is, or null.
  const out={bones:null,wind:null,beat:0,rock:null,own:null/* CAMP FIRE */},flow=new V();
  const camQ=new THREE.Quaternion(),lag={yaw:{x:0,v:0},pitch:{x:0,v:0},land:{x:0,v:0}};
  const arms=[0,1].map(i=>{
    const root=new THREE.Group(),axe=pickaxe.build(buildPart,i);
    root.add(axe.group);layer.add(root);
    return {i,root,axe,pose:CARRY.map(x=>({x,v:0})),hang:{x:0,v:0},plant:{x:0,v:0},shake:[0,0,0],hit:0,deep:{x:0,v:0},off:OFF[0],want:OFF[0],feel:0,steel:axe.pick.find(o=>o.bite)||null,at:{at:new V(),n:new V(),up:new V(),elbow:new V(),shoulder:SHOULDER,size:FOV},bite:{at:new V(),n:new V(0,0,1)},was:'free'};
  });
  function step(S,i,dt){
    lag.yaw.v+=1.3*tanh(i.dx*.0037);lag.pitch.v+=1.3*tanh(i.dy*.0037);
    if(i.landed)lag.land.v-=min(9,i.landed)*.05;
    const n=max(1,ceil(dt*120-1e-6)),h=dt/n,walk=i.ground?min(1.6,i.speed/4.65):0,s=i.stride;
    for(const a of arms){
      const k=S.hands[a.i];
      if(a.was==='wind'&&k.st!=='wind')a.hit=.1;
      if(a.was!=='stuck'&&k.st==='stuck'){a.plant.v-=1.6;a.deep.x=a.deep.v=0;a.feel=0;}
      // (Where the fist is there may be rock that stands out: felt at the bite, and again as one slides.)
      if(k.st==='stuck'&&(a.feel-=dt)<=0){const first=a.was!=='stuck';a.want=stands(k,a.i?1:-1);if(first)a.off=a.want;a.feel=S.mode==='hang'?1e9:.08;}
      a.off+=(a.want-a.off)*min(1,dt*14);
      // The pick is lowered out of view before the handgun comes up, and comes back after it.
      a.busy=k.st==='bomb'||k.st==='rope'?(a.busy||(k.hid?1:0))+dt:0;a.root.visible=!(k.st==='gun'&&S.gun.t>.1||a.busy>.1);
      a.was=k.out&&!k.charged?'out':k.st;
    }
    for(let m=0;m<n;m++){
      for(const a of arms){
        const k=S.hands[a.i],sg=a.i?1:-1;a.hit=max(0,a.hit-h);
        const strike=a.hit>0||k.st==='wind'&&k.hit>=0&&k.hit-k.t<R_SNAP,mine=out.own&&k.st==='free'?out.own(a.i):null;/* CAMP FIRE: what a free hand does there (camp-fire.js: hand) */
        const to=mine?mine[0]:strike?HIT:k.st==='wind'?(k.t>.2?HIGH:RAISE):k.st==='gone'/* STONE: it holds the cord */?k.tug||LOW:k.st==='stuck'||k.st==='gun'||k.st==='bomb'||k.st==='rope'?LOW:CARRY,fast=strike||k.st==='wind';
        const jolt=(S.warn||S.carry&&S.carry.drags)&&k.st==='stuck'?1:k.charged&&k.st==='wind'?.25:0;
        for(let j=0;j<6;j++){
          const bob=k.st==='free'?[sin(s)*.009*walk*sg,(sin(s+(a.i?0:1.2))**2-.5)*.012*walk,0,cos(2*s)*.012*walk,0,0][j]+(j===1?sin(i.clock*1.8+a.i)*.0015:0):0;
          spring(a.pose[j],to[j]+bob,mine?mine[1]:strike?4200:fast?1500:420,mine?mine[2]:strike?110:fast?64:36,h);
        }
        for(let j=0;j<3;j++)a.shake[j]+=(((random()-.5)*.03*jolt)-a.shake[j])*min(1,h*70);
        spring(a.hang,k.st==='stuck'?1:0,k.st==='stuck'?4200:900,k.st==='stuck'?130:60,h);spring(a.plant,0,700,26,h);
        const d=k.deep?1:0;if(k.st==='stuck')spring(a.deep,DEEP[d],FAST[d],HOLD[d],h);else spring(a.deep,0,900,60,h);
      }
      spring(lag.yaw,0,144,10.8,h);spring(lag.pitch,0,144,10.8,h);spring(lag.land,0,900,15,h);
    }
  }
  // How far a shaft has to stand off the wall there, so that the fist has room (rad). m: 1 the right hand, -1 the left.
  function stands(k,m){
    const r=out.rock;if(!r||!r.rayDistance)return OFF[0];const n=k.n,s=sin(LEANS)*.5*m,c=cos(LEANS)*.5;
    probe.origin.set(k.at.x+n.z*s+n.x*.6,k.at.y-c,k.at.z-n.x*s+n.z*.6);probe.direction.set(-n.x,0,-n.z);const d=r.rayDistance(probe),bulge=.6-(d>=0?d:0);
    return max(OFF[0],min(OFF[1],Math.asin(min(1,max(0,(bulge+GAP-.12)/.5)))));
  }
  const R_SNAP=climbRules.SNAP+.02;
  // A stuck pick is part of the world: its bite, its turn and the arm's elbow (at the body's side, by the wall, not
  // by the view) are worked out in the camera's own space, so looking around never moves it on the wall. The
  // layer's narrower field of view is undone by the root's scale; `size` keeps the model as large as when carried.
  function pose(S,camera){
    // (How wide you see just now: a pick stays in its hole, however wide.) flow: the wind on your arms (carryBody), told where you look.
    const wide=Math.tan(camera.fov*PI/360)/Math.tan(27.5*PI/180),W=flow.set(0,0,0);
    const soft=x=>.075*tanh(x/.075),ly=soft(lag.yaw.x),lp=soft(lag.pitch.x);
    camera.updateMatrixWorld();camera.getWorldQuaternion(camQ).invert();shaders.uniforms.handUp.value.set(0,1,0).applyQuaternion(camQ);/* PICK: pick-look.js */if(out.wind)W.copy(out.wind).applyQuaternion(camQ);const beat=out.wind?out.wind.length()*sin((out.beat||0)*21)*.02:0;
    for(const a of arms){
      const k=S.hands[a.i],q=a.pose.map(c=>c.x),m=a.i?1:-1,P=a.at,B=a.bite,hang=min(1,max(0,a.hang.x));
      if(k.st==='stuck'){B.at.set(k.at.x-k.n.x*.02,k.at.y,k.at.z-k.n.z*.02);B.n.set(k.n.x,0,k.n.z).normalize();}
      if(hang>.001){
        // The left arm is worked out mirrored, then flipped by its root.
        camera.worldToLocal(P.at.copy(B.at));P.n.copy(B.n).applyQuaternion(camQ);P.up.set(0,1,0).applyQuaternion(camQ);
        P.elbow.set(B.n.z*m*ELBOW.side+B.n.x*ELBOW.out,-ELBOW.down,-B.n.x*m*ELBOW.side+B.n.z*ELBOW.out).applyQuaternion(camQ);
        P.at.x*=m;P.n.x*=m;P.up.x*=m;P.elbow.x*=m;
      }
      P.deep=max(0,a.deep.x-.02/wide);P.off=a.off;if(a.steel)a.steel.bite.value=hang>.04?min(1,hang):0;/* (the bite's place lies 2 cm in the rock already) */P.size=wide;P.bones=out.bones;const loose=1-hang;
      if(out.bend&&hang>.001)out.bend(P,a.i,k,camQ);// CRAB: riding on its back one's elbows are bent, and sway with its steps (crab.js)
      a.root.scale.set(1,1,1);a.root.updateMatrixWorld(true);
      a.axe.apply({pos:[q[0]-ly*.06*m+W.x*m*.13*loose,q[1]+lag.land.x*.6+lp*.05+(W.y*.12+beat)*loose,q[2]+W.z*.08*loose],rot:[q[3]+lp+(W.y*.3+beat*2)*loose,q[4]+ly*m,q[5]+ly*.4*m-W.x*m*.55*loose],hang,plant:a.plant.x,shake:a.shake},
        hang>.001?P:null,-1);
      const f=1+(1/wide-1)*hang;
      a.root.scale.set(m*f,f,1);a.root.updateMatrixWorld(true);
    }
  }
  // For checks: a planted pick's tip and its bite in the layer's view space.
  const check=i=>({tip:arms[i].axe.group.localToWorld(pickaxe.TIP.clone()).toArray(),blade:arms[i].axe.group.localToWorld(pickaxe.blade(arms[i].at.deep||0,new V())).toArray(),deep:arms[i].deep.x,off:arms[i].off,at:[arms[i].at.at.x*(i?1:-1)/FOV,arms[i].at.at.y/FOV,arms[i].at.at.z]});
  return Object.assign(out,{step,pose,arms,check});
}

// ---------- the handgun in one hand (browser only) ----------
// The game's handgun (weapon.js) without its supporting hand, mirrored for the left. It comes up from below when
// drawn, goes back down when put away or reloaded. step(S,i,dt): the motion, placed for this frame. cam: its kick.
function climbGun(layer){
  const {min,max,random,cos,sin,PI}=Math,V=THREE.Vector3,flash={value:0};
  const root=new THREE.Group(),model=handgun.build(buildPart,flash),motion=handgun.motion(),flame=new THREE.Group();
  root.add(model.group);layer.add(root);root.visible=false;
  model.group.add(flame);flame.position.fromArray(model.muzzle);
  for(let i=0;i<8;i++){
    const m=new THREE.Mesh(new THREE.ConeGeometry(i?.018:.035,i?.14:.24,6),
      new THREE.MeshBasicMaterial({color:i?0xff8220:0xffefd0,transparent:true,opacity:i?.72:1,blending:THREE.AdditiveBlending,depthWrite:false}));
    const a=i*PI*2/7,d=new V(i?cos(a):0,i?sin(a):0,-1.2).normalize();
    m.quaternion.setFromUnitVectors(new V(0,1,0),d);m.position.copy(d).multiplyScalar(i?.066:.10);flame.add(m);
  }
  // side: the hand drawn with; up: 0 out of view .. 1 in hand; shots: seen so far.
  let side=1,up=0,shots=0;const cam={pitch:0,roll:0,y:0},ease=x=>x*x*(3-2*x);
  function step(S,i,dt){
    const g=S.gun,G=climbRules.GUN;
    if(g.hand>=0&&g.hand!==side){side=g.hand;up=0;motion.reset();}
    up=g.hand>=0?min(1,max(0,(g.t-.1)/(G.DRAW-.1))):max(0,up-dt/.12);
    const fired=g.shots>shots;shots=g.shots;
    flash.value=fired?1:max(0,flash.value-dt*19);if(fired)flame.rotation.z=random()*PI;
    const m=side?1:-1,o=motion.step({dx:i.dx*m,dy:i.dy,speed:i.speed,sprint:false,ground:i.ground,vy:0,landed:i.landed,stride:i.stride,clock:i.clock,
      slide:0,crouch:0,fired,reload:-1,empty:g.load>0},dt);
    root.visible=up>0;
    const u=1-g.load/G.LOAD,dip=g.load>0?ease(max(0,min(1,(u-.12)/.2,(1-u)/.2))):0,low=max(1-ease(up),dip);
    o.offHand=0;o.pos[0]+=.045;o.pos[1]-=.34*low;o.rot[0]-=.9*low;
    root.scale.set(1,1,1);root.updateMatrixWorld(true);model.apply(o);root.scale.set(m,1,1);root.updateMatrixWorld(true);
    flame.visible=flash.value>0;flame.scale.setScalar(.6+flash.value*.65);
    cam.pitch=root.visible?o.cam.pitch:0;
  }
  return {root,model,step,cam,get up(){return up;}};
}
