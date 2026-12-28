'use strict';
// THE WIND HORSE, called and ridden (docs/concepts/horse, C): an item with its own place, key 4. It is wind: fast, it flows over small stones, it stops before walls. To catch up with the giant.
// horseRules: how it goes, turns, bursts and breathes, how it comes to you, the jump out of the saddle (pure, Node-tested); horsePlay: in play, on top of any room that climbs.
// How it looks: horse.js, horse-gait.js; its sounds: horse-sound.js; a room to try it: horse-room.js. (src/ride.js is something else: the gliding alien.)
// h, the horse: x, y, z, yaw: it looks along (sin yaw, cos yaw), its left is (cos yaw, -sin yaw); v: how fast (m/s), rate: how fast it turns (rad/s, + to its left).
const horseRules=(()=>{
  const {min,max,abs,hypot,sin,cos,exp,sqrt,sign,atan2,PI}=Math;
  // WALK, TROT, GALLOP, BURST: m/s. START: how hard it starts up to a trot, PULL: from there on, RUSH: in a burst, BRAKE: S, EASE: from a burst back to the gallop (m/s2).
  const WALK=1.8,TROT=5,GALLOP=40,BURST=60,START=8,PULL=13,RUSH=26,BRAKE=24,EASE=9;
  // LASTS: s of a burst, BREATHES: until it has its breath back.
  const LASTS=3.5,BREATHES=6;
  // SPIN: the most it turns (rad/s), SIDE: and sideways (m/s2): so a gallop's circle is wide; TURNS: how fast it comes into a bend (1/s). LEAN: at most (rad).
  const SPIN=2.4,SIDE=34,TURNS=6,LEAN=.4;
  // Its body for rock: WIDE: half its width, NOSE, TAIL: how far before and behind its middle (m). HALT: how hard it stops before a wall (m/s2), GAP: so far off it. SEES: s ahead: there it goes round what is narrow. FADES: how fast it forgets the speed it had before it stopped for rock (m/s2): a jump just then still has it (fast).
  const WIDE=.5,NOSE=1.3,TAIL=.9,HALT=45,GAP=.35,SEES=1.1,FADES=26;
  // OVER: stones up to so high it flows over (m). FLOW: how soon it is up there (1/s), AHEAD: s ahead that it feels them.
  const OVER=1.05,FLOW=9,AHEAD=.32;
  // SEAT: your feet over its (m). HIGH: a jump out of the saddle (m), ON: at least so fast ahead (m/s) and so much on top of its own speed. REACH: so near you get on (m). MOUNT: s to be up.
  const SEAT=.47,GRAVITY=20.5,HIGH=3.5,ON=5,MORE=2,REACH=2.4,MOUNT=.4;
  const turn=a=>a-2*PI*Math.round(a/(2*PI)),cl=(x,a,b)=>max(a,min(b,x));
  const horse=(x=0,y=0,z=0,yaw=0)=>({x,y,z,yaw,v:0,fast:0,vy:0,rate:0,lean:0,burst:0,breath:1,px:0,pz:0});
  const gait=v=>v<.25?'stand':v<3?'walk':v<9?'trot':v<=GALLOP+1?'gallop':'burst';
  const most=v=>min(SPIN,SIDE/max(1,abs(v)));
  // A burst, if it has its breath.
  const spur=h=>{if(h.breath<1||h.burst>0)return false;h.burst=LASTS;return true;};

  // ---------- rock ----------
  // W: {ground(x, z): the ground; clear(x, z): metres to what it cannot go over (less than 0: in it); top(x, z): the stone it flows over there, or the ground}.
  // How far it can go from where it is, that way, no farther than `far`.
  function free(h,W,yaw,far){const s=sin(yaw),c=cos(yaw);let t=NOSE;while(t<far+NOSE){const d=W.clear(h.x+s*t,h.z+c*t)-WIDE;if(d<.02)return max(0,t-NOSE);t+=max(.12,d);}return far;}
  const least=(W,x,z,yaw)=>{const s=sin(yaw),c=cos(yaw);return min(W.clear(x+s*NOSE,z+c*NOSE),W.clear(x,z),W.clear(x-s*TAIL,z-c*TAIL))-WIDE;};
  // One step the way it looks, turned by turn; never into rock (nor deeper, if it stands in some).
  function go(h,turned,dt,W){
    const yaw=h.yaw+turned,x=h.x+(sin(yaw)*h.v+h.px)*dt,z=h.z+(cos(yaw)*h.v+h.pz)*dt,now=least(W,x,z,yaw);h.stopped=false;
    if(now>=0||now>=least(W,h.x,h.z,h.yaw)){h.x=x;h.z=z;h.yaw=yaw;}
    else{h.stopped=true;h.v=h.px=h.pz=0;if(least(W,h.x,h.z,yaw)>=min(0,least(W,h.x,h.z,h.yaw)))h.yaw=yaw;}
    const k=exp(-dt*2.4);h.px*=k;h.pz*=k;if(hypot(h.px,h.pz)<.05)h.px=h.pz=0;
    // Up and down: it feels the ground a little ahead, so that it is over a stone when it is there.
    const s=sin(h.yaw),c=cos(h.yaw),a=2/FLOW*h.v;let to=W.ground(h.x+s*a,h.z+c*a);
    if(h.v>.3)for(let i=0;i<5;i++){const t=NOSE*.5+h.v*AHEAD*i/4;to=max(to,W.top(h.x+s*t,h.z+c*t));}to=max(to,W.top(h.x,h.z));
    h.vy+=(FLOW*FLOW*(to-h.y)-2*FLOW*h.vy)*dt;h.y+=h.vy*dt;const g=W.ground(h.x,h.z);if(h.y<g){h.y=g;h.vy=max(0,h.vy);}
  }
  function lean(h,dt){h.lean+=(cl(h.rate*h.v/9.81*.24,-LEAN,LEAN)-h.lean)*(1-exp(-dt*7));}

  // ---------- you ride it ----------
  // i: {go: 1 W, -1 S, 0: it keeps its pace; turn: 1 to its left (A), -1 to its right (D)}. A short W: it walks; the longer, the faster.
  function ride(h,i,dt,W){
    if(h.burst>0){h.burst=max(0,h.burst-dt);h.breath=h.burst/LASTS;if(i.go<0){h.burst=0;}}else h.breath=min(1,h.breath+dt/BREATHES);
    let v=h.v;
    if(h.burst>0)v=min(BURST,v+RUSH*dt);
    else if(v>GALLOP)v=max(i.go<0?0:GALLOP,v-(i.go<0?BRAKE:EASE)*dt);
    else if(i.go>0)v=min(GALLOP,v+(v<TROT?START:PULL)*dt);
    else if(i.go<0)v=max(0,v-(v<TROT?START*1.5:BRAKE)*dt);
    else if(v>0&&v<WALK)v=min(WALK,v+START*dt);
    // Something in its way: round it, if it is narrow and you let it; else it stops before it.
    let to=i.turn*most(v);
    const far=max(8,v*SEES+GAP),d=v>.2||i.go>0?free(h,W,h.yaw,max(far,v*v/2/HALT+GAP+1)):far;h.ahead=d;
    if(d<far&&v>TROT){const a=max(.12,min(.5,3/d)),l=free(h,W,h.yaw+a,far),r=free(h,W,h.yaw-a,far);if(max(l,r)>d+2&&i.turn*(l-r)>=0)to=(l>r?1:-1)*most(v)*(1-.5*d/far);}
    // Standing before a stone, and you want on: it steps round it. (Before what is wider than some 8 m it stands.)
    else if(d<2.5&&v<TROT&&i.go>0&&!i.turn)for(const a of [.6,.95]){const l=free(h,W,h.yaw+a,8),r=free(h,W,h.yaw-a,8);if(max(l,r)>7.5){to=(l>=r?1:-1)*SPIN*.8;break;}}
    v=min(v,sqrt(2*HALT*max(0,d-GAP)));
    h.rate+=(to-h.rate)*(1-exp(-dt*TURNS));h.v=v;h.fast=i.go<0?v:max(v,h.fast-FADES*dt);go(h,h.rate*dt,dt,W);lean(h,dt);
    return h;
  }
  // The jump: your speed as you leave the saddle.
  const leap=h=>{const v=max(ON,h.v+MORE,h.fast);return {vx:sin(h.yaw)*v,vy:sqrt(2*GRAVITY*HIGH),vz:cos(h.yaw)*v};};

  // ---------- it goes by itself ----------
  // To a place that moves {x, z, vx, vz}: at most `fast`. True: it is there.
  function seek(h,q,dt,W,fast=14){
    const x=q.x-h.x,z=q.z-h.z,d=hypot(x,z),vq=hypot(q.vx||0,q.vz||0);h.burst=0;h.breath=min(1,h.breath+dt/BREATHES);
    let wx=(q.vx||0)+x*1.6,wz=(q.vz||0)+z*1.6,w=hypot(wx,wz);if(w>fast){wx*=fast/w;wz*=fast/w;w=fast;}
    const there=d<.4&&vq<.5,e=w>.05?turn(atan2(wx,wz)-h.yaw):0,far=max(8,h.v*SEES),dd=free(h,W,h.yaw,far);
    let to=there?0:cl(e*4.5,-1,1)*min(3.2,60/max(1,h.v)),v=there?0:w*max(.12,cos(min(1.4,abs(e))));
    if(dd<min(far,d)){const l=free(h,W,h.yaw+.5,far),r=free(h,W,h.yaw-.5,far);to=(l>=r?1:-1)*most(h.v);v=min(v,sqrt(2*HALT*max(0,dd-GAP)));}
    h.v+=cl(v-h.v,-BRAKE*dt,18*dt);h.rate+=(to-h.rate)*(1-exp(-dt*8));go(h,h.rate*dt,dt,W);lean(h,dt);
    return there&&h.v<.1;
  }
  // Nobody on it any more: it runs on, slower and slower. True: it stands.
  function loose(h,dt,W){h.burst=0;if(h.v>TROT)h.v-=EASE*dt;return ride(h,{go:h.v>TROT?0:-1,turn:0},dt,W).v<.05;}
  // Where it stands beside you once called: before you, a little to a side, across your view; and where it comes from. yaw: yours (game.js), moving: how fast you run.
  // ok(x, z, X, Z): there is room for it there, and on its way to (X, Z). {from: {x, z, yaw}, to: how far off you (ahead, right)}
  function comes(p,ok){
    const s=sin(p.yaw),c=cos(p.yaw),at=(f,r)=>({x:p.x-s*f+c*r,z:p.z-c*f-s*r}),v=hypot(p.vx,p.vz);let best=null;
    if(v>5){const x=p.vx/v,z=p.vz/v;for(const b of [13,9,6])for(const r of [-2.2,2.2,0]){const q={x:p.x-x*b+z*r,z:p.z-z*b-x*r};if(ok(q.x,q.z,p.x+x*2-z*(r<0?1.4:-1.4),p.z+z*2+x*(r<0?1.4:-1.4)))return {from:{...q,yaw:atan2(p.vx,p.vz),v:v+3},side:r<0?1:-1,runs:true};}}
    for(const f of [8,6.5,10,5,3.5])for(const r of [-4.5,4.5,-2,2,0]){const q=at(f,r),g=at(2,r<0?-.3:.3);if(ok(q.x,q.z,g.x,g.z)){best={from:{...q,yaw:atan2(g.x-q.x,g.z-q.z)+(r<0?-.35:.35)*-1,v:0},side:r<0?-1:1,runs:false};return best;}}
    for(let i=0;i<12;i++){const a=i/12*2*PI,q={x:p.x+sin(a)*3,z:p.z+cos(a)*3};if(ok(q.x,q.z))return {from:{...q,yaw:a+PI/2,v:0},side:1,runs:false};}
    return null;
  }
  // The place beside you it goes to: q: your body, side: as comes says.
  function beside(q,side){
    const v=hypot(q.vx,q.vz);if(v>3){const x=q.vx/v,z=q.vz/v;return {x:q.x-z*side*1.35+x*.5,z:q.z+x*side*1.35+z*.5,vx:q.vx,vz:q.vz};}
    const s=sin(q.yaw),c=cos(q.yaw);return {x:q.x-s*2+c*side*.25,z:q.z-c*2-s*side*.25,vx:0,vz:0};
  }
  // How far you are from it (from its length, level). near: near enough to get on.
  function off(h,q){const s=sin(h.yaw),c=cos(h.yaw),x=q.x-h.x,z=q.z-h.z,a=cl(x*s+z*c,-.7,.7);return hypot(x-s*a,z-c*a);}
  const near=(h,q)=>off(h,q)<REACH+min(1.2,h.v*.12)&&abs(q.y-h.y)<1.7;
  // Where you come down as you get off: beside it, left first; fits(x, z): {y} or null.
  function down(h,fits){const s=sin(h.yaw),c=cos(h.yaw);for(const [a,l] of [[0,1.05],[0,-1.05],[-.6,1.2],[-.6,-1.2],[-1.9,0],[1.9,0],[0,1.6],[0,-1.6],[0,0]]){const x=h.x+s*a+c*l,z=h.z+c*a-s*l,q=fits(x,z);if(q)return {x,y:q.y,z};}return {x:h.x,y:h.y,z:h.z};}
  return {WALK,TROT,GALLOP,BURST,START,PULL,BRAKE,LASTS,BREATHES,SPIN,SIDE,WIDE,NOSE,TAIL,HALT,GAP,OVER,SEAT,HIGH,GRAVITY,REACH,MOUNT,LEAN,turn,horse,gait,most,spur,free,least,ride,leap,seek,loose,comes,beside,off,near,down};
})();

// ---------- in play (game.js: body, hold, key, update, view, halt) ----------
// On top of any room that climbs: horsePlay(scene, p, fight, level, room, o). o: {ground(x, z): the ground it runs on; clear(x, z, y): metres to where it cannot go, y: the ground there (left out: level.F, 1.5 and 2.1 m up);
// top(x, z, y): how high a small stone there is (left out: level.F); page: false: nothing on the screen (tests); on(what): 'call', 'on', 'gallop', 'burst', 'jump', 'off', 'gone' as it happens; sun: [x, y, z]}. The level: F, space, look. Key 4, its place on the belt (hud.js), E, Space, Shift.
// room.horse: {state: S, h, blow(x, z, up): a gust takes it and you, call(), away(), shift(dx, dz), get rides()}.
function horsePlay(scene,p,fight,level,room,o){
  const R=horseRules,{sin,cos,min,max,hypot,exp,abs,PI}=Math,space=level.space,F=level.F,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},the=()=>typeof game!=='undefined'?game:null,told=(e,d)=>{if(o.on)o.on(e,d);};
  // st: 'none', 'comes' (it is born, it comes to you), 'waits', 'runs' (you jumped off), 'goes' (it blows away); on: you ride; t: s of that; born: how much of it is there; mount: how you came up: {x, y, z, yaw, k}.
  // stuck: s it cannot get on to you; asked: you called it (else it follows you of itself).
  // want: s that an E pressed too early still counts.
  // flew: s you may still hold on to rock you hit after a jump off it.
  // say, talks: a word to you, for so long (s). lost: s it is far from you or waits for nothing.
  const CLING=.9;
  const S={st:'none',on:false,t:0,born:0,mount:null,side:1,say:'',talks:0,lost:0,stuck:0,asked:true,flew:0,want:0,jumps:0,calls:0,beat:0,wide:0,low:[0,0]},h=R.horse();
  const W={ground:o.ground,
    clear:(x,z)=>{const y=o.ground(x,z);return o.clear?o.clear(x,z,y):min(F(x,y+1.5,z),F(x,y+2.1,z));},
    top:(x,z)=>{const y=o.ground(x,z);if(o.top)return o.top(x,z,y);let t=y+1.45;for(let i=0;i<9;i++){const d=F(x,t,z);if(d<.03||t<=y+.04)break;t-=d*.9;}return t<y+.1?y:min(t,y+R.OVER);}};
  const art=level.look&&typeof windHorse!=='undefined'?windHorse({look:level.look,ground:W.ground}):null;if(art){art.born=0;scene.add(art.group);}
  const talk=(s,t=2.4)=>{S.say=s;S.talks=t;},climb=room.climb,held=()=>!!(climb&&climb.active||room.sticks&&room.sticks.swinging);
  // Ground for hoofs under you: not a wall, not the air, not a rock's top.
  const grounded=()=>p.ground&&!held()&&!p.onBubble&&p.y-o.ground(p.x,p.z)<1.5;
  const ok=(x,z,X=x,Z=z)=>{const n=Math.ceil(hypot(X-x,Z-z)/.8);for(let i=0;i<=n;i++)if(W.clear(x+(X-x)*i/(n||1),z+(Z-z)*i/(n||1))<R.WIDE+(i?.35:.9))return false;return abs(o.ground(x,z)-o.ground(p.x,p.z))<6;};
  // A free place close beside you: {x, z, yaw}, or null.
  const ring=()=>{for(const r of [1.5,2,2.6,3.2])for(let i=0;i<16;i++){const a=p.yaw+(i%2?1:-1)*(PI/2+(i>>1)*PI/8),x=p.x+sin(a)*r,z=p.z+cos(a)*r;for(const yaw of [p.yaw+PI,a+PI/2,a-PI/2])if(R.least(W,x,z,yaw)>.05&&abs(o.ground(x,z)-p.y)<2)return {x,z,yaw};}return null;};
  const at=()=>({x:h.x,y:h.y,z:h.z,yaw:h.yaw,v:h.v,rate:h.rate,lean:h.lean});
  const pan=()=>{const x=h.x-p.x,z=h.z-p.z,d=hypot(x,z);return S.on||d<.5?0:(x*cos(p.yaw)-z*sin(p.yaw))/d;},loud=()=>S.on?1:1/(1+max(0,R.off(h,p)-1.5)*.13);

  // ---------- called, sent away ----------
  const wait=()=>{talk('It needs grass under its hoofs: call it on the ground');say('click');return false;};
  function call(){
    if(!grounded())return wait();
    const q=R.comes(p,ok);if(!q){talk('No room for it here');say('click');return false;}
    Object.assign(h,R.horse(q.from.x,o.ground(q.from.x,q.from.z),q.from.z,q.from.yaw),{v:q.from.v});Object.assign(S,{st:'comes',t:0,born:.001,side:q.side,runs:q.runs,lost:0,stuck:0,asked:true});S.calls++;
    if(art){art.put(at());art.born=S.born;art.whirl(14);}say('horse','call',1,pan());told('call');return true;
  }
  // From where it is, over to you.
  function over(){const c=cos(p.yaw),s=sin(p.yaw);Object.assign(S,{st:'comes',t:0,lost:0,born:1,runs:false,side:(h.x-p.x)*c-(h.z-p.z)*s<0?-1:1});}
  function away(){if(S.st==='none'||S.st==='goes')return;if(S.on)leave('gone');S.st='goes';S.t=0;if(art)art.whirl(18);say('horse','gone',loud(),pan());told('gone');}
  // Gone at once (another place, a restart).
  function reset(){if(S.on){S.on=false;p.vx=p.vy=p.vz=0;}Object.assign(S,{st:'none',t:0,born:0,mount:null,talks:0,lost:0});if(art)art.born=0;say('horseAir',0);}

  // ---------- on and off ----------
  function up(){
    const v=max(h.v,min(R.TROT*2,p.vx*sin(h.yaw)+p.vz*cos(h.yaw)));if(v>.5)h.v=v;
    S.mount={x:p.x-h.x,y:p.y-h.y,z:p.z-h.z,yaw:R.turn(h.yaw+PI-p.yaw),k:0,still:hypot(p.vx,p.vz)<3};// (still: you stood: then it stands too.)
    // It swings round under you to where you look; at a run, or with rock in its way, your view turns to where it goes.
    S.mount.swing=S.mount.still&&[.2,.4,.6,.8,1].every(k=>R.least(W,h.x,h.z,h.yaw-S.mount.yaw*k)>0);
    S.on=true;S.st='waits';S.t=0;
    Object.assign(p,{vx:0,vy:0,vz:0,ground:true,fling:false,ropeFling:false,skid:false,sliding:false,run:false,runArmed:false});say('horse','mount',1);told('on');
  }
  // how: 'jump', 'off' (E), 'wall' (you hold on to something), 'thrown', 'gone'.
  function leave(how){
    S.on=false;S.mount=null;S.st=S.st==='goes'?'goes':'runs';S.t=S.lost=0;const s=sin(h.yaw),c=cos(h.yaw),fast=h.v;
    if(how==='wall'||how==='thrown')return;
    Object.assign(p,{ground:false,grace:0,jumpWait:0,skid:false,sliding:false});
    if(how==='jump'){Object.assign(p,R.leap(h),{fling:true,ropeFling:true});S.jumps++;S.flew=CLING;say('horse','leap',1);told('jump');return;}
    if(how==='off'&&fast<3){
      const q=R.down(h,(x,z)=>{if(!space)return {y:o.ground(x,z)};const f=space.floorAt(x,z,h.y+.6);return f>-Infinity&&abs(f-h.y)<1.6&&!space.insideBody(x,f,z,1.8,space.R)?{y:f}:null;});
      Object.assign(p,{x:q.x,z:q.z,vx:0,vy:0,vz:0});S.down={y:p.y-q.y,t:0};p.y=q.y;p.ground=true;S.st='waits';h.v=0;
    }else Object.assign(p,{vx:s*fast+c*2.6,vy:how==='gone'?2:3.4,vz:c*fast-s*2.6,fling:true,ropeFling:true});// (At speed you come off to its left, running on.)
    say('horse','mount',.7);told('off');
  }
  // In the saddle: where your body is.
  function sit(){p.x=h.x-sin(h.yaw)*.1;p.z=h.z-cos(h.yaw)*.1;p.y=h.y+R.SEAT;p.vx=p.vy=p.vz=0;p.ground=true;p.fling=p.ropeFling=false;p.landed=0;}
  function riding(dt){
    const k=the()&&the().keys,i=k?{go:+k.has('KeyW')-k.has('KeyS'),turn:+k.has('KeyA')-k.has('KeyD')}:o.keys?o.keys():{go:0,turn:0},was=h.yaw,b=h.burst,m=S.mount;
    R.ride(h,m?{go:i.go>0?1:m.still?-1:0,turn:i.turn}:i,dt,W);S.t+=dt;if(b>0&&!h.burst)say('horse','breath',1);if(h.v>30)told('gallop');
    // Your view turns with it; where you look from there is yours.
    p.yaw+=R.turn(h.yaw-was);sit();
    if(m){const a=m.k;m.k=min(1,m.k+dt/R.MOUNT);const e=m.k*m.k*(3-2*m.k),d=e-a*a*(3-2*a);if(m.swing)h.yaw-=m.yaw*d;else p.yaw+=m.yaw*d;p.x+=(h.x+m.x-p.x)*(1-e);p.z+=(h.z+m.z-p.z)*(1-e);p.y+=(h.y+m.y-p.y)*(1-e)+.3*sin(PI*e);if(m.k>=1)S.mount=null;}
    // (The run's key means a burst here.)
    p.run=p.runArmed=false;
  }
  // A gust: it goes that way (m/s) and you with it; on foot you are thrown.
  function blow(x,z,up=5){
    if(S.st!=='none'&&S.st!=='goes'){h.px=x;h.pz=z;}
    if(!S.on&&climb&&!held()){climb.fling({x,y:up,z});p.y+=.02;}
  }

  // ---------- keys ----------
  function key(code){
    if(room.frozen)return room.key(code);
    if(code==='Digit4'){
      // (It stands a little off, as after a jump: it comes over. Far off: it comes to you anew.)
      const d=R.off(h,p);if(S.st==='none'||S.st==='goes'||!S.on&&S.st!=='comes'&&d>16)call();else if(!S.on&&(S.st!=='comes'||!S.asked)&&d>4){if(!grounded())wait();else{over();S.asked=true;say('horse','call',.8,pan());told('call');}}else away();return 'eat';
    }
    if(S.on){
      if(code==='Space'){if(!S.mount)leave('jump');return 'eat';}
      if(code==='KeyE'){if(!S.mount)leave('off');return 'eat';}
      if(code==='ShiftLeft'||code==='ShiftRight'){if(R.spur(h)){say('horse','burst',1);told('burst');if(art)art.whirl(8);}else{say('click');if(h.burst<=0)talk('It gets its breath back',1.1);}return 'eat';}
      if(code==='ControlLeft'||code==='KeyC')return 'eat';
    }else if(code==='KeyE'){if(can()){up();return 'eat';}const r=room.key(code);if(r!=='eat'&&S.st==='comes'&&R.off(h,p)<14)S.want=.9;return r;}
    if(code==='Minus'||code==='KeyT'||code==='BracketLeft'||code==='BracketRight')reset();
    return room.key(code);
  }
  const can=()=>!S.on&&(S.st==='waits'||S.st==='runs'||S.st==='comes'&&S.born>.75)&&p.ground&&!held()&&R.near(h,p);

  // ---------- each step ----------
  function body(dt){
    if(S.on&&!p.ground)leave('thrown');// (a blast)
    const b=room.body(dt);if(b){if(S.on)leave('wall');return b;}
    return S.on;
  }
  function hold(dt){if(S.on)riding(dt);else room.hold(dt);}
  function update(dt){
    // Out of the saddle against rock: it does not throw you aside: it takes your speed, and you have a moment to strike a pick in.
    if(S.flew>0){
      if(S.on||p.ground||held())S.flew=0;
      else if(level.F&&level.F(p.x,p.y+1,p.z)<.8){S.flew-=dt;const k=exp(-dt*14);p.vx*=k;p.vz*=k;if(p.vy<-1.5)p.vy=-1.5+(p.vy+1.5)*k;}
    }
    if(S.want>0){S.want-=dt;if(can()){S.want=0;up();}}
    if(S.talks>0)S.talks-=dt;if(S.down&&(S.down.t+=dt/.22)>=1)S.down=null;
    if(!S.on&&S.st!=='none'){
      S.t+=dt;const d=R.off(h,p);
      if(S.st==='comes'){
        S.born=min(1,S.born+dt/(S.runs?.6:.95));const q=R.beside(p,S.side);if(!S.runs&&hypot(p.vx,p.vz)>5)S.runs=true;
        if(S.born>.55&&R.seek(h,q,dt,W,S.runs?24:min(24,max(9,d*1.3)))||S.t>9){S.st='waits';S.t=0;}
        // (Stuck behind a stone: it blows round it, and is beside you.)
        S.stuck=S.born>.9&&d>R.REACH&&(h.v<.4||d<12&&!S.runs)?S.stuck+dt*(h.v<.4?1:.3):0;if(S.stuck>.45){S.stuck=0;const g=ring();if(g){if(art)art.whirl(10);Object.assign(h,R.horse(g.x,o.ground(g.x,g.z),g.z,g.yaw));S.born=.3;}}
      }else if(S.st==='waits'){
        // It stays; if you go off, it comes along.
        R.loose(h,dt,W);
        S.lost=grounded()&&d>12&&!(o.stay&&o.stay())?S.lost+dt:0;if(S.lost>.8&&d<60){over();S.asked=false;}
        if(d>150&&S.t>6)away();
      }else if(S.st==='runs'){if(R.loose(h,dt,W)){S.st='waits';S.t=0;}else if(d>170)away();}
      else if(S.st==='goes'){S.born=max(0,S.born-dt/.9);R.loose(h,dt,W);if(!S.born){S.st='none';}}
    }else if(S.on)S.born=min(1,S.born+dt/.4);
    room.update(dt);
  }

  // ---------- each picture ----------
  // The word under the middle of the view: what E does now, or why it does not come. (In the letters of the cards: teach.js.)
  const page=typeof document!=='undefined'&&o.page!==false,css=page&&document.createElement('style');let el=null,drawn='';
  if(page){
  css.textContent=`#horseSay{position:fixed;left:50%;top:56%;transform:translateX(round(-50%,1px));white-space:nowrap;pointer-events:none;padding:calc(var(--u,2px)*3) calc(var(--u,2px)*9);background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;color:#f6ead6}
#horseSay:empty,body:not(.play) #horseSay,body.reading #horseSay{display:none}
#horseSay kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}`;
  document.head.appendChild(css);el=document.createElement('div');el.id='horseSay';document.body.appendChild(el);
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>4</kbd> Call the wind horse, send it away</span><span><kbd>E</kbd> Get on, get off</span><span>In the saddle: <kbd>W</kbd> faster, <kbd>S</kbd> slower, <kbd>A</kbd><kbd>D</kbd> turn, <kbd>Shift</kbd> a burst, <kbd>Space</kbd> jump off</span>');
  if(typeof screenHud!=='undefined')screenHud.item('horse',()=>({hand:S.on,load:h.breath<1&&S.st!=='none'?max(.02,h.breath):0,stands:!S.on&&S.st!=='none'}));
  }
  if(typeof horseSound!=='undefined'&&typeof audio!=='undefined')horseSound.ready();
  const lines=art?horseAir(scene,level.look):null,FOV=70;let then=performance.now(),snort=5;
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;
    room.view(camera);
    const q=S.talks>0?S.say:can()?'<kbd>E</kbd> get on':'';if(el&&q!==drawn)el.innerHTML=drawn=q;
    const run=S.on?min(1,h.v/R.GALLOP):0,rush=S.on?max(0,(h.v-R.GALLOP)/(R.BURST-R.GALLOP)):0;
    if(art){
      art.born=S.born;
      if(art.group.visible){
        art.near=S.on?1:0;art.step(max(1e-4,dt),at());const s=art.state;
        if(S.born>.5)for(const b of s.beats)say('horse','hoof',(.35+.65*b.force)*loud(),pan()+(b.left?-.12:.12));
        if((snort-=dt)<0){snort=5+4*((S.t*7.3)%1);if(h.v<3&&S.born>=1&&S.st!=='goes')say('horse','breath',.5*loud(),pan());}
        // The beat of its back: you sit in it; a small nod with it. (Not your aim.)
        if(S.on){const y=(art.seat.eye.y-h.y-R.SEAT-1.68)*.62;S.beat+=(y-S.beat)*(1-exp(-dt*30));}
      }
    }
    if(!S.on)S.beat*=exp(-dt*9);
    if(S.down)camera.position.y+=S.down.y*(1-S.down.t)**2;
    camera.position.y+=S.beat;camera.rotation.x+=S.beat*.12;if(S.on||S.wide>.01)camera.rotation.z+=h.lean*.36*(S.on?1:0);
    // A wider view, the faster.
    const to=S.on?7*run*run+6*rush:0;S.wide+=(to-S.wide)*(1-exp(-dt*(S.on?2.6:4)));const f=S.wide<.02&&!to?FOV:FOV+S.wide;if(abs(camera.fov-f)>1e-3){camera.fov=f;camera.updateProjectionMatrix();}
    // (Your pickaxes are away while you ride, each until you use it; up again as you jump, in time to catch.)
    if(room.arms)for(const a of room.arms.arms){const q=S.low[a.i]+=((S.on&&climb.state.hands[a.i].st==='free'?1:0)-S.low[a.i])*(1-exp(-dt*(S.on?8:24)));a.root.position.y=q<.01?0:-.75*q;}
    if(lines)lines.view(camera,dt,S.on?h.v:hypot(p.vx,p.vy,p.vz),S.on?[sin(h.yaw),h.vy/max(1,h.v),cos(h.yaw)]:null);
    say('horseAir',S.on?.10*min(1,h.v/8)+.62*run*run+.28*rush:0,run*.55+rush*.45);
  }
  const horse={state:S,h,rules:R,W,art,blow,call,away,reset,get can(){return can();},shift(dx,dz){h.x+=dx;h.z+=dz;if(art)art.shift(dx,dz);},get rides(){return S.on;}};
  return Object.assign(Object.create(room),{horse,key,body,hold,update,view,halt(){room.halt();say('horseAir',0);}});
}

// ---------- the air you ride through: seeds and dust that hang in it, long as you pass them (browser only) ----------
function horseAir(scene,look){
  const N=420,BOX=26,g=new THREE.InstancedBufferGeometry(),a=new Float32Array(N*4);let seed=77;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<N;i++)a.set([rnd()*BOX,rnd()*BOX,rnd()*BOX,rnd()],i*4);
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=N;
  const way={value:new THREE.Vector4(0,0,1,0)};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...look.U,way},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:look.common+`uniform vec4 way;attribute vec4 a;varying vec2 u;varying float k;void main(){vec3 c=mod(a.xyz-cameraPosition,${BOX}.)-${BOX/2}.+cameraPosition,v=c-cameraPosition;float far=length(v);u=position.xy;
      // way.w: how fast. Drawn as long as it goes by in a fiftieth of a second.
      float l=.012+way.w*.021,w=.0035+.0045*a.w+far*.0009;vec3 s=normalize(cross(way.xyz,v)+1e-5);k=smoothstep(14.,30.,way.w)*(1.-smoothstep(8.,${BOX/2}.,far))*smoothstep(.9,2.4,far)*(.25+.75*a.w)*smoothstep(.10,.45,length(cross(way.xyz,v))/far);
      gl_Position=projectionMatrix*viewMatrix*vec4(c+way.xyz*u.x*l+s*u.y*w,1.);}`,
    fragmentShader:`varying vec2 u;varying float k;${look.U.DIM?'uniform vec3 DIM;':''/* NIGHT: seen by its light */}void main(){float o=k*(1.-u.x*u.x)*(1.-u.y*u.y)*.62;if(o<.01)discard;gl_FragColor=vec4(${look.U.DIM?'DIM*':''}vec3(1.,.97,.86),o);}`}));
  m.frustumCulled=false;m.renderOrder=21;m.visible=false;scene.add(m);
  return {mesh:m,view(camera,dt,v,d){m.visible=v>14&&!!d;if(m.visible)way.value.set(d[0],d[1],d[2],v);}};
}
