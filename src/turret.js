'use strict';
// THE TURRET: you carry it folded by its handle (4), put it down with a click, and it shoots by itself at what comes; E takes
// it back. Empty, it folds up and waits for you; in the bag it fills up again.
// turretRules: the numbers, where it may stand, whom it shoots at, how it turns (pure); turretUnit: from the bag to the bag, no
// drawing (both Node-tested); turretSystem: it in the game. How it looks and moves: turret-art.js.
const turretRules=(()=>{
  const {sin,cos,tan,atan2,asin,hypot,min,max,abs,sign,ceil,PI}=Math;
  // SHOTS in it, one every GAP s; empty it is full again after FILL s in the bag. RANGE: it sees that far (m). REACH: E takes it from
  // that near, LOOK: the cosine off the middle of the view.
  const SHOTS=36,GAP=.42,FILL=14,RANGE=13,REACH=2.8,LOOK=.8;
  // Put down NEAR to FAR m before you. EVEN: a foot stands at most this much higher or lower than its middle; ROOM: rock is no nearer
  // to its middle than this; UP, DOWN: the ground there, over and under your feet (m).
  const NEAR=1.2,FAR=2.6,EVEN=.2,ROOM=.55,UP=.9,DOWN=1.3;
  // s: from the click to its landing, from there to ready; from the last shot to folded; from E to your bag, and that alone for a folded one.
  const TOSS=.36,OPEN=.84,EMPTY=1.95,FOLD=.5,PICK=.28;
  // Where its feet are: round it, 0 ahead (rad), STANCE from its middle (m). BODY: you keep this far off its middle, up to TALL.
  const FEET=[-1,1,PI],STANCE=.42,BODY=.6,TALL=.95;
  // The gun's axis: HIGH over its feet, SIDE right of its middle, LONG: the muzzle ahead of that (m).
  const HIGH=.64,SIDE=.175,LONG=.6;
  // One jerk of the head: at most JERK (rad) in STEP s, then REST s still; DEAD: it does not turn for less. AIMED: it may fire (rad).
  const JERK=.45,STEP=.1,REST=.025,DEAD=.035,AIMED=.06,UPMOST=.9,LOWMOST=-.6;
  // KEEP: another one has to be this much nearer (m) to be shot before the one it aims at. LOOKS: so many rays a look, one every EACH s.
  const KEEP=1.5,LOOKS=8,EACH=.1;
  const GRAVITY=18,LOST=12;
  const wrap=a=>atan2(sin(a),cos(a)),clamp=(x,a=0,b=1)=>min(b,max(a,x)),dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  // Something heavy from 0 to 1 while x goes from 0 to 1: it gathers speed, runs k past its stop and falls back into it.
  const slam=(x,k)=>{x=clamp(x);const h=.62;if(x<h)return Math.pow(x/h,2.1);const w=(x-h)/(1-h);return 1+k*sin(w*PI)*(1-w)*1.6;};

  // ---------- where it may stand ----------
  // Foot i of one that stands turned by yaw: [x, z] from its middle.
  const foot=(i,yaw)=>{const x=STANCE*sin(FEET[i]),z=-STANCE*cos(FEET[i]);return [x*cos(yaw)+z*sin(yaw),z*cos(yaw)-x*sin(yaw)];};
  // p: you {x, y: the feet, z, eye, yaw, pitch}. o: {ground(x,y,z): the height of the ground under a point, -Infinity: none or in rock;
  // open(x,y,z): no rock there; may(x,y,z): false: not there}. {x, y, z, yaw, feet: each foot's ground over the middle's, ok, why}.
  function spot(p,o){
    const h=p.eye||1.68,d=p.pitch<0?clamp(h/tan(-p.pitch),NEAR,FAR):FAR,x=p.x-sin(p.yaw)*d,z=p.z-cos(p.yaw)*d,y=o.ground(x,p.y+UP,z);
    const s={x,y,z,yaw:p.yaw,feet:[0,0,0],ok:false,why:''},no=why=>{s.why=why;return s;};
    if(!(y>p.y-DOWN)){s.y=p.y;return no('edge');}
    let steep=false,edge=false;
    for(let i=0;i<3;i++){const [a,b]=foot(i,p.yaw),g=o.ground(x+a,y+.6,z+b);if(!(g>-1e8)){edge=true;continue;}s.feet[i]=clamp(g-y,-EVEN,EVEN);if(g<y-1)edge=true;else if(abs(g-y)>EVEN+1e-9)steep=true;}
    if(edge)return no('edge');if(steep)return no('steep');
    for(let i=0;i<8;i++){const a=i*PI/4;for(const e of [.5,.85])if(!o.open(x+ROOM*sin(a),y+e,z+ROOM*cos(a)))return no('rock');}
    if(!o.open(x,y+.95,z))return no('rock');
    // Nothing between your eye and it.
    for(let i=1,n=ceil(hypot(d,h)/.12);i<n;i++){const k=i/n;if(!o.open(p.x+(x-p.x)*k,p.y+h+(y+.5-p.y-h)*k,p.z+(z-p.z)*k))return no('rock');}
    if(o.may&&!o.may(x,y,z))return no('bar');
    s.ok=true;return s;
  }

  // ---------- whom it shoots ----------
  // list: level.prey(): [{at: [x,y,z] or null, shoot(dir), foe: who it is, if it says}]. The nearest within RANGE of `from` that sees(from,at)
  // allows; last: the one it aimed at.
  const same=(q,l,a)=>!!l&&(l.foe!==undefined?q.foe===l.foe:!!l.at&&dist(a,l.at)<.8);
  // It looks at the LOOKS nearest; are they all behind something, at the one it aimed at and at LOOKS more, from skip.n on, others each time.
  function choose(list,from,sees,last=null,range=RANGE,skip={n:0}){
    const l=[];for(const q of list){const a=q.at;if(!a)continue;const d=dist(a,from);if(d<=range)l.push([same(q,last,a)?d-KEEP:d,q,a]);}
    l.sort((a,b)=>a[0]-b[0]);for(const [,q,a] of l.slice(0,LOOKS))if(sees(from,a))return q;
    const far=l.slice(LOOKS);if(!far.length)return null;
    const was=last&&far.find(([,q,a])=>same(q,last,a));if(was&&sees(from,was[2]))return was[1];
    if(skip.n>=far.length)skip.n=0;for(const [,q,a] of far.slice(skip.n,skip.n+LOOKS))if(sees(from,a))return q;
    skip.n+=LOOKS;return null;
  }

  // ---------- how it turns ----------
  // yaw: in the world; from, by: the jerk under way, t of time s of it.
  const aiming=(yaw=0)=>({yaw,pitch:0,from:0,by:0,low:0,up:0,t:0,time:0,rest:0});
  // One step toward yaw and pitch. True as a jerk begins.
  function turn(A,dt,yaw,pitch){
    if(A.time){
      A.t+=dt;const x=A.t/A.time,k=slam(x,.1);A.yaw=A.from+A.by*k;A.pitch=A.low+A.up*k;
      if(x<1)return false;
      A.yaw=wrap(A.from+A.by);A.pitch=A.low+A.up;A.time=0;A.rest=REST;return false;
    }
    A.rest-=dt;const a=wrap(yaw-A.yaw),b=clamp(pitch,LOWMOST,UPMOST)-A.pitch;
    if(A.rest>1e-9||abs(a)<DEAD&&abs(b)<DEAD)return false;
    A.from=A.yaw;A.low=A.pitch;A.by=clamp(a,-JERK,JERK);A.up=clamp(b,-JERK,JERK);A.t=0;A.time=STEP*(.6+.4*max(abs(A.by),abs(A.up))/JERK);return true;
  }
  // (Near it a creature is wide, and runs round it quicker than it turns: anywhere on it will do.)
  const tight=d=>max(AIMED,min(.5,atan2(.32,d)));
  const aimed=(A,yaw,pitch,e=AIMED)=>abs(wrap(yaw-A.yaw))<e&&abs(clamp(pitch,LOWMOST,UPMOST)-A.pitch)<e;
  // Where its gun has to point for the point at: the gun is beside the drum.
  function toward(S,at){const x=at[0]-S.x,z=at[2]-S.z,d=max(.3,hypot(x,z));return {yaw:wrap(atan2(-x,-z)+asin(min(.9,SIDE/d))),pitch:atan2(at[1]-S.y-S.sink-HIGH,d)};}
  const along=({aim:A})=>[-sin(A.yaw)*cos(A.pitch),sin(A.pitch),-cos(A.yaw)*cos(A.pitch)];
  // The muzzle in the world; the middle of its head, from where it looks.
  function muzzle(S){const {yaw}=S.aim,f=along(S);return [S.x+cos(yaw)*SIDE+f[0]*LONG,S.y+S.sink+HIGH+f[1]*LONG,S.z-sin(yaw)*SIDE+f[2]*LONG];}
  const eye=S=>[S.x,S.y+S.sink+HIGH,S.z];
  // Where it looks while it waits: s until the next look, how far to a side of where it was put (rad), how high.
  const IDLE=[[.5,.62,.05],[.85,.3,-.05],[.55,-.55,.03],[1,-.95,.08],[.6,-.2,.1],[.9,.12,0]];
  // How far the body has to sink so that every foot is on the ground.
  const sink=feet=>min(0,min(...feet)+.045);
  return {SHOTS,GAP,FILL,RANGE,REACH,LOOK,NEAR,FAR,EVEN,ROOM,TOSS,OPEN,EMPTY,FOLD,PICK,FEET,STANCE,BODY,TALL,HIGH,SIDE,LONG,JERK,STEP,REST,EACH,GRAVITY,LOST,IDLE,wrap,clamp,dist,slam,foot,spot,choose,aiming,turn,tight,aimed,toward,along,muzzle,eye,sink,
    // What stands in the way of creatures now (turretUnit), for any room's: null or blocks(q).
    now:null};
})();

// o: {cap(): shots it holds, endless: it never runs out, spot(): turretRules.spot for you now, ground(x,y,z), prey(): level.prey(), sees(a,b): no rock
// between two points, rand, on(event, data)}. Events: 'take', 'away', 'no' (it does not fit), 'toss', 'land' {hard: m/s}, 'feet', 'body', 'gun', 'eye',
// 'jerk', 'shot' {foe, at, dir}, 'empty', 'sag', 'thud', 'fold', 'back', 'lost'.
function turretUnit(o){
  const R=turretRules,{min,max,abs,hypot,sin,cos}=Math,emit=(e,d)=>{if(o.on)o.on(e,d||{});};
  // mode: 'none' (not yours), 'bag', 'hand', 'toss', 'open', 'stands', 'empty' (it folds, then lies there), 'fold'; t: s in it. aim: turretRules.aiming; shot: s since
  // the last shot, n: how many so far; heat: 0..1; from: how it stood as you took it (turretMoves), vy: it falls.
  const S={mode:'none',t:0,shots:0,cap:o.cap(),x:0,y:0,z:0,yaw:0,feet:[0,0,0],sink:0,aim:R.aiming(),shot:9,n:0,heat:0,mark:null,from:null,vy:0,way:-1,look:0,idle:0,wait:0,drop:0,yours:false,skip:{n:0}};
  const OUT=['open','stands','empty','fold'],enter=m=>{S.mode=m;S.t=0;};
  const out=()=>OUT.includes(S.mode);
  const AT=()=>turretMoves.AT,past=(a,dt)=>S.t>=a&&S.t-dt<a;
  function give(q){S.cap=o.cap();S.shots=q&&q.shots!==undefined?min(S.cap,q.shots):S.cap;S.yours=true;S.heat=0;enter('bag');}
  // Out of the bag for good (another thing takes its place): what is left in it.
  function drop(){const q={shots:S.shots};S.yours=false;enter('none');return q;}
  function key(){
    if(S.mode==='bag'){enter('hand');emit('take');return true;}
    if(S.mode==='hand'){enter('bag');emit('away');return true;}
    return false;
  }
  function click(){
    if(S.mode!=='hand')return false;
    const q=o.spot();if(!q||!q.ok||S.shots<1){emit('no',q||{});return true;}
    set(q);enter('toss');emit('toss');return true;
  }
  function set(q){Object.assign(S,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,feet:q.feet.slice(),sink:R.sink(q.feet),aim:R.aiming(q.yaw),shot:9,mark:null,look:0,idle:0,wait:.4,vy:0,drop:0,from:null});}
  // Whether E takes it, p: you.
  function near(p){
    if(S.mode!=='stands'&&S.mode!=='empty'||S.vy)return false;
    const x=S.x-p.x,y=S.y+.45-p.y-(p.eye||1.68),z=S.z-p.z;if(hypot(x,z)>R.REACH||abs(S.y-p.y)>1.6)return false;
    const c=cos(p.pitch);return (-x*sin(p.yaw)*c+y*sin(p.pitch)-z*cos(p.yaw)*c)/(hypot(x,y,z)||1)>=R.LOOK;
  }
  // (sure: whether you look at it or not.)
  function take(p,sure=false){
    if(!(sure?(S.mode==='stands'||S.mode==='empty')&&!S.vy:near(p)))return false;
    // (A folded one only has to be picked up.)
    S.from=turretMoves.pose(S);const lies=S.mode==='empty'&&S.t>=R.EMPTY;enter('fold');if(lies)S.t=R.FOLD-R.PICK+.06;emit('fold',{lies});return true;
  }
  function reset(){S.cap=o.cap();S.shots=S.cap;S.heat=0;S.shot=9;S.mark=null;S.way=-1;S.vy=0;enter(S.yours?'bag':'none');}

  // ---------- at work ----------
  function spend(){
    if(!o.endless){S.shots=max(0,S.shots-1);return;}
    S.shots=Math.round(S.shots)+S.way;if(S.shots<=1)S.way=1;else if(S.shots>=S.cap)S.way=-1;
  }
  function work(dt){
    if((S.look-=dt)<=0){S.look=R.EACH;const q=R.choose(o.prey(),R.eye(S),o.sees,S.mark,R.RANGE,S.skip);if(q&&!S.mark)S.wait=0;S.mark=q;}
    const at=S.mark&&S.mark.at;
    if(!at){
      // It waits, and looks about.
      S.mark=null;if(!S.aim.time&&(S.wait-=dt)<=0){S.idle++;S.wait=R.IDLE[S.idle%R.IDLE.length][0]*(.8+.6*o.rand());}
      const [,a,b]=R.IDLE[S.idle%R.IDLE.length];if(R.turn(S.aim,dt,S.yaw+a,b))emit('jerk',{by:abs(S.aim.by),idle:true});
      return;
    }
    // It turns to where that one will be as the jerk ends. (A leap of the way there: another one.)
    const w=R.toward(S,at),v=R.wrap(w.yaw-(S.seen??w.yaw))/dt;S.seen=w.yaw;S.rate=abs(v)>12?0:(S.rate||0)+(v-(S.rate||0))*min(1,dt*20);
    if(R.turn(S.aim,dt,w.yaw+R.clamp(S.rate*R.STEP*.8,-.4,.4),w.pitch))emit('jerk',{by:abs(S.aim.by)});
    if(S.shot<R.GAP-1e-9||!R.aimed(S.aim,w.yaw,w.pitch,R.tight(hypot(at[0]-S.x,at[2]-S.z)))||!o.sees(R.eye(S),at))return;
    const m=R.muzzle(S),d=at.map((v,i)=>v-m[i]),l=hypot(...d)||1,dir=d.map(v=>v/l),q=S.mark;
    S.shot=0;S.n++;S.heat=min(1,S.heat+.085);spend();emit('shot',{foe:q.foe,at:at.slice(),dir});
    q.shoot(dir);S.mark={...q,at:at.slice()};S.look=0;
  }
  // The ground under it: gone, it falls; for good, it is lost.
  function rest(dt){
    if(!S.vy&&(S.drop-=dt)>0)return false;
    S.drop=.15;const g=o.ground(S.x,S.y+.4,S.z);
    if(!S.vy){if(g>S.y-.06)return false;S.vy=1e-3;S.fell=S.y;}
    S.vy+=R.GRAVITY*dt;const y=S.y-S.vy*dt;
    if(g>=y){S.y=g;const hard=S.vy;S.vy=0;S.feet=S.feet.map((_,i)=>{const [a,b]=R.foot(i,S.yaw),h=o.ground(S.x+a,g+.6,S.z+b)-g;return abs(h)<=R.EVEN?h:0;});S.sink=R.sink(S.feet);emit('land',{hard});return false;}
    S.y=y;if(S.fell-y>R.LOST){S.vy=0;enter('bag');emit('lost');}
    return true;
  }
  function step(dt){
    const cap=o.cap();if(cap!==S.cap){S.shots=min(cap,S.shots+max(0,cap-S.cap));S.cap=cap;}
    if(S.mode==='none')return;
    S.t+=dt;S.shot+=dt;if(S.shot>.6)S.heat=max(0,S.heat-dt*.16);
    if(S.mode==='bag'||S.mode==='hand'){S.shots=o.endless?S.shots:min(S.cap,S.shots+S.cap/R.FILL*dt);if(S.cap-S.shots<1e-6)S.shots=S.cap;return;}
    if(S.mode==='toss'){if(S.t>=R.TOSS-1e-9){enter('open');emit('land',{hard:6});}return;}
    if(S.mode==='open'){for(const e of ['feet','body','gun','eye'])if(past(AT()[e],dt))emit(e);if(S.t>=R.OPEN-1e-9)enter('stands');return;}
    if(S.mode==='fold'){if(past(AT().shut,dt))emit('thud',{soft:true});if(S.t>=R.FOLD-1e-9){enter('bag');emit('back');}return;}
    if(rest(dt))return;
    if(S.mode==='stands'){
      if(S.shots>=1)work(dt);
      else if(S.shot>.34){enter('empty');emit('empty');}
    }else for(const e of ['sag','thud'])if(past(AT()[e],dt))emit(e);
  }

  // ---------- in the way ----------
  const solid=()=>out()&&!(S.mode==='fold'&&S.t>.2);
  // Whether a creature at q would be in it.
  const blocks=(q,r=.55)=>solid()&&hypot(q[0]-S.x,q[2]-S.z)<r&&q[1]>S.y-.6&&q[1]<S.y+R.TALL;
  // (On its way from `from` to q: only what brings it nearer is barred.)
  const bars=(q,from)=>blocks(q)&&hypot(q[0]-S.x,q[2]-S.z)<hypot(from[0]-S.x,from[2]-S.z);
  // Your step to (x,z), walk(b,x,z,probing,out): the level's own, kept out of its middle: along it, or back out.
  function hold(b,x,z,walk,out,probing=false){
    walk(b,x,z,probing,out);
    if(!solid()||b.y>S.y+R.TALL||b.y<S.y-1.7)return;
    let dx=out.x-S.x,dz=out.z-S.z,d=hypot(dx,dz);if(d>=R.BODY)return;
    if(d<1e-6){dx=sin(b.yaw||0);dz=cos(b.yaw||0);d=1;}
    // (Already well inside, as it lands on you: out bit by bit.)
    const was=hypot(b.x-S.x,b.z-S.z),r=was<R.BODY-.05?min(R.BODY,max(d,was+.03)):R.BODY;walk(b,S.x+dx/d*r,S.z+dz/d*r,probing,out);
  }
  return {state:S,key,click,give,drop,near,take,reset,step,blocks,bars,hold,get out(){return out();}};
}

// ---------- in the game ----------
// What the level gives: groundBelow, rayDistance, F (or rock, solidAt): the rock; prey(): what it may shoot (none: the fight's one enemy, as
// fight.enemyTarget has it); turretMay(x,y,z): false: not there (a bridge); turretLight(k,x,y,z,r,g,b,far): its two lights, else two free places
// of level.look's; turret: true: you get it later (it is made at load), a kit with 'turret': it is yours from the start.
function turretSystem(scene,player,fight,notify){
  const R=turretRules,V=THREE.Vector3,{sin,cos,min,max,abs,hypot,exp,random,PI}=Math,W=world,p=player,FREE=typeof ENDLESS!=='undefined'&&ENDLESS;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},near=(x,y,z)=>1/(1+max(0,hypot(x-p.x,y-p.y-1,z-p.z)-1)*.12);
  // ---------- the rock ----------
  const rock=W.F||W.rock,ground=rock?(x,y,z)=>W.groundBelow(x,y,z):(x,y,z)=>{const h=W.placeAt?W.placeAt(x,z,p.y):null;return h===null||h>y?-Infinity:h;};
  const land={ground,open:rock?(x,y,z)=>rock(x,y,z)>0:()=>true,may:(x,y,z)=>!W.turretMay||W.turretMay(x,y,z)};
  const eyed=()=>({x:p.x,y:p.y,z:p.z,eye:p.eye||1.68,yaw:p.yaw,pitch:p.pitch}),spot=()=>R.spot(eyed(),land);
  const ray=new THREE.Ray(),hit=new V();
  function sees(a,b){ray.origin.set(...a);const d=ray.direction.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).length();ray.direction.divideScalar(d||1);return fight.wallDistance(ray)>d-.35;}
  // Where a level has no prey(): the fight's own enemy, met by a round as any other is.
  const hits=()=>upgrades.hits('turret');
  const shown=()=>{const t=fight.state.eggHP?fight.enemyTarget():null;return t?[{foe:'enemy',at:[t.x,t.y,t.z],shoot(dir){
    ray.origin.set(...R.eye(S));ray.direction.copy(t).sub(ray.origin).normalize();const h=fight.hitScan(ray,R.RANGE+1);
    if(h.what==='enemy'||h.what==='target'){fight.damageEnemy(ray.at(h.dist,hit),true);fight.again(hits()-1,hit,h.hitT);}}}]:[];};
  const prey=()=>W.prey?W.prey().map(q=>({foe:q.foe,get at(){return q.at;},shoot(d){for(let n=hits();n>0;n--)q.shoot(d);}})):shown();
  const kit=()=>kitRules.has(W.kit,'turret');
  const unit=turretUnit({cap:()=>upgrades.ammo('turret',R.SHOTS),endless:FREE,spot,ground,prey,sees,rand:random,on}),S=unit.state;R.now=unit;
  if(W.move){const walk=W.move;W.move=(b,x,z,probing,out)=>unit.hold(b,x,z,walk,out,probing);}

  // ---------- both hands on it ----------
  // before: the weapon it took the place of. The picks go down as for a bomb (climb.js: a hand in st 'bomb'), at once if a weapon hid them (hid).
  let before='',kick=0,sway=0;
  const demo=()=>typeof game!=='undefined'&&game?game.demo:null,climb=()=>{const d=demo();return d&&d.climb;};
  function claim(on){const c=climb();if(c)for(const h of c.state.hands)if(on){if(h.st!=='bomb'){climbRules.rest(h,0);h.st='bomb';h.hid=!!before&&before!=='none';}}else if(h.st==='bomb'){climbRules.rest(h,.1);h.hid=false;}}
  // What was in hand goes away. False: not now (on the wall, a bomb that is lit).
  function stow(){
    const d=demo(),c=climb(),f=fight.state;if(c&&c.active||d&&d.pouch&&d.pouch.state.lit)return false;
    if(d&&d.pouch&&d.pouch.state.hand>=0)d.pouch.key();if(d&&d.sticks)d.sticks.drop();if(c)c.holster();
    before=f.weapon;f.weapon=f.from='none';f.swap=0;f.held=false;return true;
  }
  // And comes back: the rifle, else the picks.
  function restore(){claim(false);const f=fight.state;if(before&&before!=='none'&&f.weapon==='none'){f.from='none';fight.select(before);f.swap/=2;f.from=before;if(f.weapon==='none')f.weapon=before;}before='';}
  function key(){if(S.mode==='bag'&&!stow()){say('click');return false;}return unit.key();}
  function on(e,d){
    const v=near(S.x,S.y,S.z);if(show)show.on(e,d,v);
    if(e==='take')say('turretTake');else if(e==='away'){restore();say('turretTake',.6);}
    else if(e==='no')say('turretNo');
    else if(e==='toss')say('pickWhiff');
    else if(e==='land'){kick=-.03*v*min(1.4,d.hard/6);say('turretLand',v*min(1.3,d.hard/6));}
    else if(e==='feet'){kick-=.012*v;say('turretFeet',v);}else if(e==='body')say('turretBody',v);else if(e==='gun')say('turretGun',v);else if(e==='eye')say('turretEye',v);
    else if(e==='jerk')say('turretTurn',v*(d.idle?.3:.8)*(.5+.5*d.by/R.JERK));
    else if(e==='shot'){kick+=.006*v*v;say('turretShot',v);}
    else if(e==='empty')say('turretEmpty',v);else if(e==='sag')say('turretSag',v);
    else if(e==='thud'){if(!d.soft)kick-=.01*v;say('turretFold',v*(d.soft?.7:1));}
    else if(e==='fold')say('turretFold',v*.6);else if(e==='back')say('turretBack');
    else if(e==='lost'&&notify)notify('The turret is in your bag again');
  }

  // ---------- on the screen ----------
  // (hud.js, once it has a picture of it: stands: it is out, its picture pale.)
  const read=()=>S.mode==='none'?null:{n:FREE?Infinity:Math.floor(S.shots+1e-6),max:FREE?0:S.cap,hand:S.mode==='hand'||S.mode==='toss',load:S.mode==='bag'&&S.shots<S.cap?S.shots/S.cap:0,stands:unit.out};
  if(typeof screenHud!=='undefined'&&screenHud.NAMES&&screenHud.NAMES.turret)screenHud.item('turret',read);
  let said='';
  function hud(){
    const w=S.shots/S.cap*100+'%',n=FREE?'∞':String(Math.floor(S.shots+1e-6)).padStart(2,'0'),t=unit.out?'DEPLOYED '+n:S.shots<S.cap?'READY '+n:'READY';if(w+t===said)return;said=w+t;
    const a=document.getElementById('turretFill'),b=document.getElementById('turretText');if(a)a.style.width=w;if(b)b.textContent=t;
  }

  // ---------- step ----------
  let show=null,vdt=0;
  function make(){if(!show&&typeof turretArt!=='undefined')show=turretShow(scene,p,fight,unit,{ground,spot,look:W.look});}
  if(kit()){S.yours=true;unit.reset();}if(kit()||W.turret)make();
  function update(dt){
    vdt+=dt;const was=S.mode;
    // (On the wall after all, or another weapon was chosen meanwhile: away with it.)
    if(was==='hand'){const c=climb(),w=fight.state.weapon!=='none';if(w)before='';if(w||c&&c.active)unit.key();}
    unit.step(dt);if(S.mode==='hand'||S.mode==='toss'&&S.t<.3)claim(true);if(was==='toss'&&S.mode==='open')restore();
    kick*=exp(-dt*13);if(S.mode!=='none')hud();
  }
  function view(camera){
    if(!show)return;
    const dt=min(.1,vdt);vdt=0;show.view(camera,dt);
    // The small shake: down and back up.
    sway+=dt;camera.rotation.x+=kick;camera.rotation.z+=kick*.35*sin(sway*61);camera.position.y+=kick*.5;
  }
  function give(q){make();unit.give(q);}
  function drop(){if(S.mode==='hand'||S.mode==='toss')restore();return unit.drop();}
  function reset(){before='';if(S.mode==='hand'||S.mode==='toss')claim(false);kick=0;if(kit())S.yours=true;unit.reset();if(show)show.clear();hud();}
  // F, where there is no hand for it: down at once where you look, or back.
  function toggle(){
    if(S.mode==='bag'){const q=spot();if(!q.ok)return notify("Can't place here");unit.key();unit.click();S.t=R.TOSS-.1;}
    else if(hypot(S.x-p.x,S.z-p.z)<=2.7)unit.take(null,true);
    hud();
  }
  return {state:S,key,click:()=>unit.click(),take:()=>{const c=climb();return !(c&&c.active)&&unit.take(eyed());},near:()=>{const c=climb();return !(c&&c.active)&&unit.near(eyed());},give,drop,update,view,reset,toggle,spot,read,blocks:unit.blocks,get show(){return show;}};
}

// Everything of it that is seen (browser only): the turret, the see-through one, the hand, its lights, dust, smoke, cases, the shot's streak.
function turretShow(scene,p,fight,unit,{ground,spot,look}){
  const R=turretRules,M=turretMoves,V=THREE.Vector3,S=unit.state,{sin,cos,min,max,abs,hypot,exp,random,PI}=Math,mix=(a,b,k)=>a+(b-a)*k,ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x);};
  const root=new THREE.Group();scene.add(root);const body=turretArt.build(look),ghost=turretArt.build(look,{ghost:true});root.add(body.group,ghost.group);

  // ---------- its lights: the eye's on the ground before it, the flash ----------
  const slots=(()=>{const U=look&&look.U;if(!U||!U.lampPos)return [];const l=[];U.lampPos.value.forEach((q,i)=>{if(q.y<-400&&U.lampCol.value[i].w<.01)l.push(i);});return l.slice(-2);})();
  const light=world.turretLight||((k,x,y,z,r,g,b,far)=>{const i=slots[k];if(i===undefined)return;look.U.lampPos.value[i].set(x,y,z);look.U.lampCol.value[i].set(r,g,b,far);});
  let lit=false;const off=()=>{if(lit)for(const k of [0,1])light(k,0,-500,0,0,0,0,.001);lit=false;};

  // ---------- the ring on the ground round the see-through one ----------
  const RN=36,ringP=new Float32Array((RN+1)*6),ringG=new THREE.BufferGeometry(),ringU={c:{value:new V()}},ringI=[];for(let i=0;i<RN;i++)ringI.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
  ringG.setAttribute('position',new THREE.BufferAttribute(ringP,3));ringG.setIndex(ringI);
  const ring=new THREE.Mesh(ringG,new THREE.ShaderMaterial({uniforms:ringU,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
    vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z-=.004*gl_Position.w;}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}'}));ring.frustumCulled=false;ring.renderOrder=5;root.add(ring);
  const GOOD=[.55,.95,1.15],BAD=[1.5,.12,.06],shape={x:0,y:0,z:0,yaw:0,feet:[0,0,0],sink:0,on:false,k:1};
  function where(dt){
    const q=spot(),k=shape.on?1-exp(-dt*26):1;shape.on=true;for(const c of ['x','y','z','sink'])shape[c]+=((c==='sink'?R.sink(q.feet):q[c])-shape[c])*k;shape.yaw=q.yaw;shape.feet=shape.feet.map((f,i)=>f+(q.feet[i]-f)*k);
    shape.k+=((q.ok?1:0)-shape.k)*(1-exp(-dt*30));const col=GOOD.map((v,i)=>mix(BAD[i],v,shape.k));
    ghost.uniforms.ghost.value.set(...col);ringU.c.value.set(...col).multiplyScalar(.9);ghost.set({...M.OUT,lid:0,eye:0},shape);
    for(let i=0;i<=RN;i++)for(const j of [0,1]){const a=i/RN*2*PI,r=j?.6:.555,x=shape.x+r*sin(a),z=shape.z+r*cos(a),y=j?ringP[i*6+1]:ground(x,shape.y+.5,z);ringP.set([x,j?y:(y>shape.y-.6?y:shape.y)+.02,z],i*6+j*3);}
    ringG.attributes.position.needsUpdate=true;
  }

  // ---------- in the hand (the near layer) ----------
  // SIZE: how big it is drawn there, HOLD: where the fist is, ELBOW; FOV: that layer's view against the world's.
  const SIZE=.33,HOLD=[.165,-.035,-.5],ELBOW=[.5,-.42,.06],TURN=.35,FOV=Math.tan(35*PI/180)/Math.tan(27.5*PI/180);
  const mine=turretArt.build(look,{hand:true}),glove=turretHand(),grip=new V(),at=new V(),turn=new THREE.Euler(0,0,0,'YXZ'),fist=new THREE.Euler(0,0,0,'YXZ');
  mine.set(M.FOLDED,{x:0,y:0,z:0,yaw:0});mine.where('grip',grip);fight.layer.add(mine.group,glove);
  // up: 0 below the view .. 1 held, t: since it began to come or go; a, b: how it hangs from the fist (rad), swinging as you turn and walk.
  const H={up:0,on:false,t:0,a:0,b:0,va:0,vb:0,yaw:0,pitch:0,clock:0,free:9};
  function held(dt){
    H.clock+=dt;const on=S.mode==='hand'||S.mode==='toss'&&S.t<M.WIND,thrown=S.mode==='toss'&&!on||S.mode==='open'&&S.t<.2;
    if(on!==H.on){H.on=on;H.t=0;if(on&&S.mode==='hand'){H.a=.25;H.va=H.vb=0;}}H.t+=dt;H.free=thrown?H.free+dt:0;
    H.up=on?min(1,H.up+dt/.3):S.mode==='bag'?max(0,H.up-dt/.16):0;
    const speed=hypot(p.vx,p.vz),bob=p.bob||0,s=p.step||0,dy=R.wrap(p.yaw-H.yaw),dp=p.pitch-H.pitch;H.yaw=p.yaw;H.pitch=p.pitch;
    // (A pendulum: the turning view pulls the fist away over it.)
    H.vb+=-dy*5;H.va+=dp*4;const n=Math.ceil(dt*240)||0;for(let i=0;i<n;i++){const h=dt/n;H.vb+=(-70*H.b-5.5*H.vb)*h;H.va+=(-70*H.a-5.5*H.va)*h;H.b+=H.vb*h;H.a+=H.va*h;}
    H.a=max(-.6,min(.6,H.a));H.b=max(-.6,min(.6,H.b));
    const wind=S.mode==='toss'?ease(S.t/M.WIND):0,up=H.on||S.mode!=='bag'?R.slam(H.up,.07):H.up*H.up,low=1-up,walk=bob*.006;
    at.set(HOLD[0]+sin(s)*walk+.05*wind,HOLD[1]-.62*low+(sin(s)**2-.5)*walk*1.3+.003*sin(H.clock*1.7)+.035*wind-min(.05,speed*.004),HOLD[2]+.02*low+.1*wind);
    turn.set(.1+.5*low+H.a-.3*wind+.03*sin(2*s)*bob*.2,TURN,-.05+H.b+.04*sin(s)*bob*.2+.012*sin(H.clock*1.3));fist.set(.1+.5*low+H.a*.35-.3*wind,TURN,-.05+H.b*.35);
    const seen=H.up>0&&(on||S.mode==='bag');mine.group.visible=seen;glove.visible=seen||thrown&&H.free<.24;
    if(seen){hold();glove.position.copy(at);glove.rotation.copy(fist);glove.reach(ELBOW[0],ELBOW[1]-.3*low,ELBOW[2]);}
    else if(glove.visible){
      // It has let go: on after it, open, then down.
      const k=ease(H.free/.1),d=ease((H.free-.07)/.17);glove.position.set(mix(HOLD[0]+.05,.1,k)+.16*d,HOLD[1]+.05*k-.62*d,mix(HOLD[2]+.1,-.68,k)+.16*d);glove.rotation.set(-.3+.9*k,TURN*(1-k),0);glove.reach(.45,-.6,0);
    }
  }
  const off3=new V();
  const turned=new THREE.Quaternion();
  function hold(){off3.copy(grip).multiplyScalar(-SIZE).applyEuler(turn);mine.set(posed,{x:at.x+off3.x,y:at.y+off3.y,z:at.z+off3.z,yaw:0,turn:turned.setFromEuler(turn),size:SIZE,left:S.shots/S.cap,heat:S.heat});mine.uniforms.floorY.value=-999;}

  // ---------- dust, smoke, cases, the shot's streak ----------
  const fx=typeof bombFx==='function'?(()=>{
    const f=bombFx(scene,(x,y,z)=>y-max(-999,ground(x,y+.3,z))),m=scene.children.filter(o=>o.isPoints).pop().material,px=typeof shaders!=='undefined'&&shaders.uniforms.pixelScale;
    // (As big on a finer picture; each puff a little nearer than it is, so that no ground cuts it.)
    if(px){m.uniforms.pixelScale=px;m.vertexShader=m.vertexShader.replace('attribute vec4 tint','uniform float pixelScale;attribute vec4 tint').replace('min(130.,193.*size','min(25.*pixelScale,37.6*pixelScale*size').replace('gl_PointSize','vec4 f=projectionMatrix*vec4(e.xy,min(-.05,e.z+size*.7),1.);gl_Position.z=f.z/f.w*gl_Position.w;gl_PointSize');m.needsUpdate=true;}
    return f;
  })():null;
  const DUST=[.72,.65,.52],SMOKE=[.6,.59,.57],PALE=[.74,.73,.7];let busy=0;
  function stir(k){
    if(!fx)return;busy=3;for(let i=0;i<26;i++){const a=i/26*2*PI+random()*.4,c=sin(a),d=cos(a),r=.24+random()*.2;fx.dust({x:S.x+c*r,y:S.y+.07,z:S.z+d*r},1,{spread:.05,size:.27*(.6+.4*k),speed:(.6+.6*random())*k,life:.8,alpha:.3,tint:DUST,n:new V(c*2.3,.32,d*2.3)});}
    fx.rubble({x:S.x,y:S.y+.1,z:S.z},Math.round(12*k),{spread:.34,tall:.02,size:.026,speed:2.5*k,life:.9,tint:[.5,.44,.33],n:new V(0,.7,0)});
  }
  const v=new V(),puff=(k,n,o={})=>{if(!fx)return;busy=3;body.where(k,v);fx.dust(v,n,{spread:.02,size:.26,speed:.5,life:.8,alpha:.32,tint:SMOKE,n:new V(0,2.2,0),...o});};
  const CASES=10,m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),s3=new V(),X=new V(1,0,0),Z=new V(0,0,1),ax=new V();
  const shells=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.02,.08,6),new THREE.ShaderMaterial({vertexShader:'varying vec3 n;void main(){n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 n;void main(){float l=max(0.,dot(normalize(n),normalize(vec3(-.4,.85,.3))));gl_FragColor=vec4(vec3(.72,.5,.17)*(.45+.65*l)+vec3(.9,.75,.45)*pow(l,8.)*.6,1.);}'}),CASES);
  shells.instanceMatrix.setUsage(THREE.DynamicDrawUsage);shells.frustumCulled=false;root.add(shells);
  const brass=Array.from({length:CASES},()=>({p:new V(),v:new V(),q:new THREE.Quaternion(),w:new V(),t:9,rest:false}));let nb=0;
  function eject(){
    const b=brass[nb++%CASES],{yaw}=S.aim;body.where('port',b.p);const k=1.5+random()*.5,back=.3+random()*.5;b.v.set(cos(yaw)*k+sin(yaw)*back,2.2+random()*.6,-sin(yaw)*k+cos(yaw)*back);
    b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(34);b.q.setFromAxisAngle(X,PI/2);b.t=0;b.rest=false;
  }
  function fall(dt){
    let n=0;
    for(const b of brass){
      if(b.t>=6)continue;b.t+=dt;
      if(!b.rest){
        b.v.y-=14*dt;b.p.addScaledVector(b.v,dt);const l=b.w.length();if(l>.01)b.q.premultiply(q4.setFromAxisAngle(ax.copy(b.w).divideScalar(l),l*dt));
        const g=ground(b.p.x,b.p.y+.35,b.p.z)+.02;
        if(b.p.y<g){b.p.y=g;if(b.v.y<-1.2)say('turretCase',b.p);b.v.set(b.v.x*.5,-b.v.y*.34,b.v.z*.5);b.w.multiplyScalar(.45);if(b.v.y<.5){b.rest=true;b.q.setFromAxisAngle(Z,PI/2).premultiply(q4.setFromAxisAngle(ax.set(0,1,0),random()*6));}}
        else if(b.p.y<S.y-8)b.t=9;
      }
      shells.setMatrixAt(n++,m4.compose(b.p,b.q,s3.setScalar(min(1,(6-b.t)*3))));
    }
    shells.count=n;shells.visible=n>0;if(n)shells.instanceMatrix.needsUpdate=true;
  }
  const say=(k,a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](1/(1+hypot(a.x-p.x,a.z-p.z)*.25));};
  const streak=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xffc765,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));streak.frustumCulled=false;streak.renderOrder=7;root.add(streak);
  const T={a:new V(),d:new V(),len:0,s:1e9};
  // (The fight's sparks are drawn like this one: it is there only for the first pictures.)
  const spark=new THREE.Mesh(streak.geometry,new THREE.MeshBasicMaterial());spark.frustumCulled=false;spark.visible=false;root.add(spark);
  function trace(camera,dt){
    const LONG=4.5;streak.visible=false;if(T.s>=T.len+LONG)return;
    const a=max(0,T.s-LONG),b=min(T.len,max(T.s,1.6));T.s+=dt*170;if(b-a<.05)return;
    streak.position.copy(T.a).addScaledVector(T.d,(a+b)/2);const w=max(.014,.0045*streak.position.distanceTo(camera.position));streak.quaternion.setFromUnitVectors(Z,T.d);streak.scale.set(w,w,b-a);streak.visible=true;
  }
  // What unit tells (turretSystem), v: how near.
  function on(e,d){
    if(e==='land')stir(min(1.5,d.hard/5));else if(e==='feet')stir(.8);else if(e==='thud'&&!d.soft)stir(.75);
    else if(e==='gun')puff('vent',2,{alpha:.2});
    else if(e==='shot'){
      body.set(M.pose(S),place());eject();body.where('muzzle',T.a);T.d.set(...d.at).sub(T.a);T.len=T.d.length();T.d.divideScalar(T.len||1);T.s=0;
      puff('vent',2,{alpha:.13});puff('muzzle',4,{alpha:.13,size:.26,spread:.05,life:.7,n:v.clone().set(d.dir[0]*1.6,1.1,d.dir[2]*1.6)});fight.spark(v.set(...d.at),'flesh',16);
    }
  }

  // ---------- each picture ----------
  let posed=M.FOLDED,smoke=0,warm=2;const start=new V(),from=new V(),bag=new V(),here={x:0,y:0,z:0,yaw:0,feet:S.feet,sink:0,left:1,heat:0,tip:0,size:1,ground:undefined,turn:null};
  const place=()=>Object.assign(here,{x:S.x,y:S.y,z:S.z,yaw:S.yaw,feet:S.feet,sink:S.sink,left:S.shots/S.cap,heat:S.heat,tip:0,size:1,ground:undefined,turn:null});
  // From just where and how it is drawn in the hand (the same place and size in the world's view) to its place.
  const way=new THREE.Quaternion(),left=new THREE.Quaternion(),goal=new THREE.Quaternion(),tilt=new THREE.Quaternion(),SIDEWAYS=new V(1,0,0),UP=new V(0,1,0);let flying=false;
  function fly(camera){
    const {u,up,tip}=M.fly(S.t);
    if(!flying){
      flying=true;left.copy(camera.quaternion).multiply(way.setFromEuler(turn));
      start.set((HOLD[0]+.05)/SIZE,(HOLD[1]+.035)/SIZE,(HOLD[2]+.1)/(SIZE*FOV)).applyMatrix4(camera.matrixWorld).add(from.copy(grip).negate().applyQuaternion(left));
    }
    place();here.x=mix(start.x,S.x,u);here.y=mix(start.y,S.y,u)+up;here.z=mix(start.z,S.z,u);here.ground=S.y;
    here.turn=way.copy(left).slerp(goal.setFromAxisAngle(UP,S.yaw),ease(u*1.15)).multiply(tilt.setFromAxisAngle(SIDEWAYS,-tip));
  }
  // Off the ground into your bag: down past the lower left of the view.
  function away(camera){
    const k=M.along(S.t);place();if(k<=0)return;
    bag.set(-.24,-1.15,-.85).applyMatrix4(camera.matrixWorld);here.x=mix(S.x,bag.x,k);here.y=mix(S.y,bag.y,k)+.45*4*k*(1-k)*.5;here.z=mix(S.z,bag.z,k);here.yaw=S.yaw+1.1*k;here.tip=-.5*k;here.size=1-.15*k;here.ground=S.y;
  }
  function view(camera,dt){
    camera.updateMatrixWorld();posed=M.pose(S);mine.uniforms.out_.value.copy(camera.matrixWorld);
    if(warm){
      // The first pictures (the menu's) have all of it in them, out of sight: no shader is made later, in the middle of a fight.
      warm--;const far={x:p.x,y:-400,z:p.z,yaw:0};body.set({...M.OUT,flash:1},far);ghost.set(M.OUT,far);mine.set(M.OUT,{...far,y:-40});for(const o of [body,ghost,mine])o.group.visible=true;
      for(const o of [body.halo,body.dark,body.flare,ring,streak,shells,glove])o.visible=true;shells.count=1;streak.position.set(0,-400,0);const deep=v.set(p.x,-400,p.z);spark.position.copy(deep);spark.visible=warm>0;if(fx){fx.dust(deep,1,{life:.05});fx.rubble(deep,1,{life:.05});busy=.2;fx.step(.001);}return;
    }
    const m=S.mode,out=unit.out||m==='toss'&&S.t>=M.WIND;
    held(dt);ghost.group.visible=ring.visible=m==='hand';if(m==='hand')where(dt);else shape.on=false;
    body.group.visible=out;if(m!=='toss')flying=false;
    if(out){
      if(m==='toss')fly(camera);else if(m==='fold')away(camera);else place();body.set(posed,here);
      const {eye,flash,red}=posed,{yaw}=S.aim;
      if(slots.length||world.turretLight){
        lit=true;body.where('eye',v);const k=min(1.2,eye)*(m==='fold'?0:1);light(0,v.x-sin(yaw)*.45,v.y+.05,v.z-cos(yaw)*.45,.7*k,(red?.08:.42)*k,(red?.04:.15)*k,2.6);
        body.where('muzzle',v);light(1,v.x-sin(yaw)*.3,v.y+.25,v.z-cos(yaw)*.3,1.05*flash,.62*flash,.26*flash,flash>.02?8:.001);
      }
      // Smoke out of an empty one, and out of the muzzle of a hot one.
      smoke+=dt*(posed.smoke*32+(m==='stands'&&S.heat>.55&&S.shot>.5?6:0));while(smoke>1){smoke--;puff(random()<.65?'muzzle':'vent',1,{size:.2,spread:.045,life:1.5,alpha:.24,speed:.42,tint:PALE});}
    }else off();
    fall(dt);trace(camera,dt);if(busy>0&&fx){busy-=dt;fx.step(dt);}
  }
  function clear(){for(const b of brass)b.t=9;T.s=1e9;if(fx){fx.clear();fx.step(0);}H.up=0;H.on=false;H.free=9;off();}
  return {view,on,clear,body,ghost,mine,glove,ring,fx,shells,get posed(){return posed;},slots};
}
