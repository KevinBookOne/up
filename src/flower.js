'use strict';
// THE MAN-EATING FLOWER: it sleeps. Come near, and it wakes, turns its whole head to you and opens its mouth, wider the nearer you are; its
// head follows you a moment late. Too near: it draws back (the warning), then shoots at you: still in its reach, it eats you whole; gone by
// then, it snaps at the air and needs a moment. Nothing kills it; whatever hits it makes it shut its mouth for a moment; SHOTS bullets put it to sleep for a while: then it wakes again. It eats creatures
// that come near as well, whichever is nearest; full, it rests for a while, head hanging, chewing: then you can walk past.
// Three looks: 'jug', 'lashes', 'bloom' (flower-art.js). flowerRules: numbers, what it does and how it holds itself (pure, Node-tested);
// flowerBeds: the play with them, over any room that is climbed: what is seen, heard and done to you.
const flowerRules=(()=>{
  const {min,max,hypot,abs,sin,cos,exp,atan2,PI}=Math;
  const LOOKS=['jug','lashes','bloom'];
  // SEE: it wakes that near, LOSE: past this, or out of its sight, for FORGET s: it falls asleep again. NEAR: that near it strikes, REACH: so far
  // it reaches (all from its head's place to your chest, m, with no rock between).
  const SEE=7,LOSE=8.5,FORGET=3,NEAR=3,REACH=3.4;
  // WAKE: until it is quite awake, SOON: from then on it can strike all the same; WARN: it draws back, LEAP: it shoots at you, REST: from a snap
  // at the air to the next time; FLINCH: a hit keeps its mouth shut; DOZE: back to sleep (s).
  const WAKE=.8,SOON=.3,WARN=.35,LEAP=.2,REST=1.2,FLINCH=.6,DOZE=1;
  // A creature eaten: BITE: until its head is back, FULL: then it rests so long; STUFFED: so long after you; CHEW: it chews at first, SWALLOW: what
  // goes down its stem, when; YAWN: before the end it stretches and yawns (s). COVER: how far its head goes over a creature.
  const BITE=.5,FULL=6,STUFFED=8,CHEW=3.2,SWALLOW=[1.2,2.7,4.1],DOWN=1.1,YAWN=1,COVER=.64;
  // Its head's place: so high over its foot, so far out towards you; your chest over your feet; its foot: nobody walks through it, so wide and high (m).
  const UP=1.75,OUT=.5,CHEST=1.2,FOOT=.4,TALL=1.2;
  // LATE: how much later its head follows (s); QUICK, LOOSE: the spring it turns by (1/s; 1: never too far).
  const LATE=.24,STEP=.02,QUICK=9,LOOSE=.6;
  // Eaten, s from the bite on: IN: its head is over you, SHUT: its mouth is shut and it is dark, GULP: that is heard, OVER: you stand at the start
  // again, LIGHT: until it is light then.
  const IN=.17,SHUT=.57,GULP=.66,OVER=1.35,LIGHT=.45;
  // SHOTS bullets, none more than FADE s after the one before (time to load all five again): it falls into a deep sleep of DEEP s: nothing wakes it; the last STIR s it stirs: a warning. Each one makes it hang its head more (DROOP: at the last but one).
  const SHOTS=5,FADE=8,DEEP=15,STIR=2,DROOP=.45;
  const clamp=(v,a=0,b=1)=>max(a,min(b,v)),ease=k=>k*k*(3-2*k),turned=a=>a-2*PI*Math.round(a/(2*PI));

  // One of them with its foot at (x,y,z), turned by `turn` as it sleeps (0: to +z, 90 degrees: to +x). side: where its stem swings out, 1 or -1.
  // a: how far up from its sleep, o: how open, b: how far at you, snap: shut again as it bites (each 0 to 1, a and o a little over);
  // over: how far off your eyes its head still is (1: before them, 0: you are in it); who: whom it has in its eye, aim: where that one's eyes are,
  // slip: how far it still looks past them, having turned from another; full: how long it rests; fat: how thick its head is of what it ate.
  function plant({x,y,z,look='bloom',turn=0,side=1,seed=1}){
    return calm({flower:true,x,y,z,look,home:turn,side,seed,dice:seed*7919+13});
  }
  // Asleep, at once.
  function calm(q){return Object.assign(q,{st:'sleep',t:0,d:Infinity,sees:false,ask:0,lost:0,turn:q.home,tv:0,path:Array(12).fill(q.home),tick:0,a:0,av:0,o:0,ov:0,b:0,snap:0,over:1,jerk:0,sniff:9,next:1.2,tilt:0,lean:0,creak:0,clock:(q.seed||0)*1.7,met:null,who:null,aim:null,slip:[0,0,0],full:0,fat:0,chews:0,shots:0,since:0,deep:0,tired:0});}
  const dice=q=>((q.dice=Math.imul(1664525,q.dice)+1013904223>>>0)/4294967296);
  const place=q=>[q.x+sin(q.turn)*OUT,q.y+UP,q.z+cos(q.turn)*OUT];
  // (Low as you slide or crouch: your chest too.)
  const chest=p=>[p.x,p.y+min(CHEST,(p.eye||1.68)*CHEST/1.68),p.z];
  const far=(q,at)=>hypot(at[0]-q.x-sin(q.turn)*OUT,at[1]-q.y-UP,at[2]-q.z-cos(q.turn)*OUT);
  const awake=q=>q.st!=='sleep'&&q.st!=='doze';

  // From where a prey is measured: your chest; a creature on the ground as high over it, for it bends down to that.
  const mark=(q,e)=>e.me?e.at:[e.at[0],max(e.at[1],min(e.at[1]+1,q.y+UP)),e.at[2]];
  // The nearest prey no rock hides (one it has in its eye already: half a metre nearer; you, where it cannot eat you: farther), or null.
  function pick(q,env){
    const l=[];for(const e of env.prey){const d=far(q,mark(q,e));if(d<=LOSE+.5)l.push([d-(e.who===q.who?.5:0)+(e.me&&!env.free?NEAR:0),e]);}
    for(const [,e] of l.sort((a,b)=>a[0]-b[0]))if(env.clear(q,e))return e;return null;
  }
  // One step. env: {prey: who can be eaten: [{who, me: it is you, at: its middle or your chest, eye: its eyes}], clear(q,e): no rock between its head's
  // place and that one, free: you can be eaten, on(what,q,e)}: 'wake', 'sniff', 'turn' (its head swings round), 'draw' (the warning), 'leap', 'eat'
  // (you: it holds you until fed() or calm()), 'bite' (a creature: it is gone), 'miss', 'chew', 'swallow', 'yawn', 'doze'.
  function step(q,dt,env){
    let e=env.prey.find(o=>o.who===q.who)||null;const say=w=>{if(env.on)env.on(w,q,e);},go=(s,w)=>{q.st=s;q.t=0;if(w)say(w);},busy=()=>q.st==='draw'||q.st==='leap'||q.st==='eat'||q.st==='bite';
    q.t+=dt;q.clock+=dt;if(q.shots&&(q.since+=dt)>FADE)q.shots=0;
    if(q.deep>0){const was=q.deep;q.deep=max(0,q.deep-dt);if(q.st==='doze'&&q.t>=DOZE)go('sleep');if(was>STIR&&q.deep<=STIR)say('yawn');q.who=null;q.sees=false;q.d=Infinity;q.lost=0;look(q,dt,null,say);hold(q,dt);return;}
    if(!busy()&&((q.ask-=dt)<=0||!e)){
      q.ask=.05;const o=pick(q,env);q.sees=!!o;
      if(o&&o.who!==q.who){if(q.aim)q.slip=q.aim.map((v,i)=>v-o.eye[i]);q.who=o.who;e=o;}
    }
    if(!e)q.sees=false;q.d=e?far(q,mark(q,e)):Infinity;
    if(e){const k=exp(-dt*7);q.slip=q.slip.map(v=>v*k);q.aim=e.eye.map((v,i)=>v+q.slip[i]);}
    const may=()=>e&&(!e.me||env.free)&&env.clear(q,e),close=()=>q.d<=NEAR&&may();
    if(q.st==='sleep'||q.st==='doze'){
      if(q.d<=SEE&&q.sees&&(q.st==='sleep'||q.t>.3)&&env.clear(q,e)){q.lost=0;q.sniff=9;q.next=1.1;go('wake','wake');}
      else if(q.st==='doze'&&q.t>=DOZE)go('sleep');
    }else if(q.st==='wake'){if(q.t>=SOON&&close())go('draw','draw');else if(q.t>=WAKE)go('watch');}
    else if(q.st==='watch'){
      q.lost=q.d>LOSE||!q.sees?q.lost+dt:0;
      if(close())go('draw','draw');else if(q.lost>=FORGET)go('doze','doze');
    }
    else if(q.st==='draw'){if(q.t>=WARN-1e-9)go('leap','leap');}
    else if(q.st==='leap'){if(q.t>=LEAP-1e-9){const w=q.d<=REACH&&may()?e.me?'eat':'bite':'miss';go(w,w);}}
    else if(q.st==='miss'){if(q.t>=REST-1e-9)go('watch');}
    else if(q.st==='flinch'){if(q.t>=FLINCH-1e-9)go('watch');}
    else if(q.st==='bite'){if(q.t>=BITE-1e-9)fed(q);}
    else if(q.st==='rest')rest(q,dt,say,go);
    look(q,dt,e,say);hold(q,dt);
  }
  // It has eaten: it rests so many s.
  function fed(q,s=FULL){Object.assign(q,{st:'rest',t:0,full:s,chews:0,b:0,lost:0,who:null});}
  function rest(q,dt,say,go){
    const was=q.t-dt,at=t=>was<t&&q.t>=t;
    if(q.t<CHEW&&q.t>=q.chews*.62+.1){q.chews++;say('chew');}for(const t of SWALLOW)if(at(t))say('swallow');
    if(at(q.full-YAWN))say('yawn');if(q.t>=q.full-1e-9)go(q.sees?'watch':'doze',q.sees?null:'doze');
  }
  // A hit: it winces, awake from now on; one that has eaten rests on. False: it has you in its mouth.
  // shot: a bullet: the last of SHOTS: 'sleep': it falls asleep (in its deep sleep nothing more happens to it).
  function hit(q,shot=false){if(q.st==='eat')return false;q.jerk=1;if(q.deep>0){q.jerk=.35;return true;}
    if(shot&&q.st!=='bite'){q.since=0;if(++q.shots>=SHOTS){Object.assign(q,{shots:0,deep:DEEP,st:'doze',t:0,who:null,full:0,lost:0});return 'sleep';}}
    q.lost=0;if(q.st!=='bite'&&q.st!=='rest'){q.st='flinch';q.t=0;}return true;}

  // ---------- its head follows it ----------
  function look(q,dt,e,say){
    const up=awake(q),x=e?e.at[0]-q.x:0,z=e?e.at[2]-q.z:0,to=!up?q.home:q.st!=='rest'&&q.st!=='bite'&&hypot(x,z)>.35?atan2(x,z):q.turn,sure=q.st==='draw'||q.st==='leap'||q.st==='eat';
    for(q.tick+=dt;q.tick>=STEP;q.tick-=STEP){q.path.push(to);q.path.shift();}
    const w=!up?4:sure?15:QUICK,k=!up?1:LOOSE;q.tv+=(turned((sure?to:q.path[0])-q.turn)*w*w-2*k*w*q.tv)*dt;q.turn+=q.tv*dt;
    if(q.st!=='watch')return;
    if((q.creak-=dt)<=0&&abs(q.tv)>.9){q.creak=1;say('turn');}
    // Now and then it sniffs, its head to one side.
    q.sniff+=dt;if((q.next-=dt)<=0){q.next=2.6+2.4*dice(q);q.sniff=0;q.lean=(dice(q)<.5?-1:1)*(.22+.12*dice(q));say('sniff');}
  }
  // ---------- how it holds itself ----------
  // A spring from v (speed w) to `to`.
  const spring=(q,v,w,to,fast,loose,dt)=>{q[w]+=((to-q[v])*fast*fast-2*loose*fast*q[w])*dt;q[v]+=q[w]*dt;};
  const wide=q=>.16*clamp((5-q.d)/2);
  function hold(q,dt){
    const s=q.st,t=q.t,up=awake(q),end=s==='rest'?t-q.full+YAWN:-1,full=s==='rest'&&end<0;
    q.tired+=((up?q.shots/(SHOTS-1)*DROOP:0)-q.tired)*(1-exp(-dt*6));
    spring(q,'a','av',full?q.look==='lashes'?.7:.42:up?1-q.tired:q.deep>0&&q.deep<STIR?.10*(1-q.deep/STIR)*(1+sin(q.clock*7)):0,full?5:up?9:5,up?.62:.95,dt);
    const open=!up?0:s==='wake'?t>.2?1:0:s==='draw'?.72:s==='leap'||s==='eat'?1.15:s==='flinch'?t>FLINCH-.2?1:0:s==='miss'?t>REST-.35?1:.1:s==='bite'?.1:
      full?t<CHEW?.18+.08*sin(t*2*PI/.62):.1:s==='rest'?end>.2&&end<.72?1.2:.1:1+wide(q)-.16*sniffs(q),shuts=open<q.o-.3;
    spring(q,'o','ov',open,shuts?s==='flinch'?26:15:full?22:13,shuts||full?1:.55,dt);if(q.o<0){q.o=0;q.ov=max(0,q.ov);}
    const back=(from,l)=>1-ease(clamp((t-from)/l));
    q.b=s==='leap'?clamp(t/LEAP)**1.7:s==='eat'?1:s==='miss'?back(.12,.4):s==='bite'?back(.13,BITE-.15):max(0,q.b-dt/.2);
    q.over=s==='eat'?1-.86*clamp(t/.14)**.6:q.who!=='me'&&s==='leap'?1-(1-COVER)*clamp(t/LEAP)**2:s==='bite'?COVER:1;
    q.snap=s==='eat'?.62*clamp(t/IN)**1.5:s==='miss'||s==='bite'?clamp(t/.07):0;
    // (Snapped shut and back home it is as shut as in its sleep: from there it opens again.)
    if(s==='miss'||s==='bite')q.o=max(.1,min(q.o,1));const shut=s==='miss'&&t>=.6||s==='rest';if(shut){if(!q.met){q.o=.1;q.ov=0;}q.snap=0;}q.met=shut;
    q.fat+=((s==='bite'||full&&t<CHEW?1:full&&t<SWALLOW[2]?.55:full?.3:0)-q.fat)*(1-exp(-dt*(s==='bite'?14:3)));
    q.jerk*=exp(-dt*9);q.tilt+=((s==='watch'&&q.sniff<1?q.lean:0)-q.tilt)*(1-exp(-dt*9));
  }
  const bump=(t,c,w)=>exp(-(((t-c)/w)**2)),sniffs=q=>q.st==='watch'&&q.sniff<.5?bump(q.sniff,.06,.05)+bump(q.sniff,.28,.05):0;
  // Its head off its place now: [to its left, up, to you], rolled, nodding; bud: how much of the bloom's sleeping scales is left, 1: all;
  // lump: what goes down its stem: [where, 1: at its head, how thick].
  function sway(q){
    const c=q.clock,t=q.t,s=q.st,up=clamp(q.a),r=s==='wake'?exp(-t*7):0,n=sniffs(q),back=s==='draw'?ease(clamp(t/(WARN-.03))):s==='leap'?1-clamp(t/.1):0,shake=back*.02*sin(c*83),idle=up*(1-back),j=q.jerk,hang=s==='rest'?ease(clamp(t/.5))*(1-ease(clamp((t-q.full+YAWN)/.35))):0,chew=hang*clamp((CHEW-t)*3)*sin(t*PI/.62),gone=s==='rest'?SWALLOW.findIndex(v=>t>=v&&t<v+DOWN):-1;
    return {shift:[.05*r*sin(c*62)+.03*idle*sin(c*2.1)+shake+.07*chew,.018*sin(c*1.9)*(1-up)+.04*r*sin(c*47)+.025*idle*sin(c*3.1)+.05*n+.1*back+.1*j-hang*(.12+.045*sin(c*1.7)),.16*n-.42*back-.4*j],
      roll:.22*r*sin(c*55)+.05*idle*sin(c*2.3)+q.tilt+.25*j*sin(c*40)+.16*chew+.3*hang,nod:.06*idle*sin(c*2.6)+.16*n-.1*back+.35*j-.5*hang,bud:clamp(1-q.o/.07),lump:gone<0?[2,0]:[1-(t-SWALLOW[gone])/DOWN,1-.2*gone]};
  }

  // ---------- in its way ----------
  // Whoever walks into its foot, p: your feet: where to be pushed to, or null.
  function solid(q,p,body=.35){
    const x=p.x-q.x,z=p.z-q.z,d=hypot(x,z),r=FOOT+body;if(d>=r||p.y>q.y+TALL||p.y<q.y-1.5)return null;
    return d<1e-6?{x:q.x+r,z:q.z}:{x:q.x+x/d*r,z:q.z+z/d*r};
  }
  // How far along a ray (o, d unit) the first of its balls [x,y,z,r] is; Infinity: it goes past.
  const ray=(balls,o,d)=>balls.reduce((m,[x,y,z,r])=>{const a=x-o[0],b=y-o[1],c=z-o[2],t=a*d[0]+b*d[1]+c*d[2],s=r*r-(a*a+b*b+c*c-t*t);return s<0||t<0?m:min(m,max(0,t-Math.sqrt(s)));},Infinity);
  return {SHOTS,FADE,DEEP,STIR,DROOP,LOOKS,SEE,LOSE,FORGET,NEAR,REACH,WAKE,SOON,WARN,LEAP,REST,FLINCH,DOZE,UP,OUT,CHEST,FOOT,TALL,LATE,BITE,FULL,STUFFED,CHEW,SWALLOW,DOWN,YAWN,COVER,IN,SHUT,GULP,OVER,LIGHT,clamp,ease,plant,calm,place,chest,far,awake,step,fed,hit,sway,solid,ray};
})();
// Puts flowers into a level: l: [{x, z, look, turn, side, y: near this height}], each on the floor there.
function flowerPlant(level,l){
  return level.flowers=l.map((o,i)=>o.wall?flowerWall.plant({...o,...o.wall,seed:i+1}):/* FLOWERWALL: out of a wall: wall: {at, n, F} (flower-wall.js) */flowerRules.plant({...o,y:level.floorAt(o.x,o.z,o.y??1.5),seed:i+1}));
}

// ---------- the browser side ----------
// level.flowers with the play: room: the one they stand in (climbRoom or any over it), which this goes over (game.js: body, hold, mouse, key, look,
// view, update, halt). Eaten: where your health counts (level.hurt: health.js) you die of it; else you only stand at the start again. Creatures:
// those of level.prey() (as the turret has them) that can be eaten: eaten(): it is gone, no corpse; still: it sleeps, and is left alone.
// (No eaten(): too big for it.)
function flowerBeds(scene,p,fight,level,room){
  const R=flowerRules,V=THREE.Vector3,{sin,cos,min,max,hypot}=Math,list=level.flowers,art=flowerArt(scene,level,list),stats={eaten:0,fed:0,missed:0,hits:0};
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  // FLOWERWALL: a place as the flower q has it, in the level's metres (on a floor: the same).
  const real=(q,a)=>q.wall?flowerWall.back(q,a):a;
  function heard(what,q){const c=real(q,[q.x,q.y+R.UP,q.z]),x=c[0]-p.x,y=c[1]-p.y-1.4,z=c[2]-p.z,d=hypot(x,y,z);say('flower',what==='bite'?'eat':what,q.look,min(1,1.5/(1+d*.35)),max(-1,min(1,(x*cos(p.yaw)-z*sin(p.yaw))/(d+.5))));}
  const jolt=k=>{if(room.shake)room.shake.k=max(room.shake.k,k);},crystal=()=>typeof game!=='undefined'&&game?game.crystal:null;
  // eaten: null, or {q: by which, t, yaw, pitch}; light: s until it is light again after it.
  let eaten=null,light=0;const way=new V(),from=new V(),hitAt=new V(),sight={origin:from,direction:way};
  // No rock between its head's place and a creature; your chest, or your eyes.
  function clear(q,e){
    e=e.real||e;const h=real(q,R.place(q)),a=e.at;from.set(...h);/* FLOWERWALL */
    for(const y of e.me?[a[1],e.eye[1]]:[a[1]]){way.set(a[0]-h[0],y-h[1],a[2]-h[2]);const d=way.length();way.divideScalar(d||1);if(level.rayDistance(sight)>=d-.45)return true;}
    return false;
  }
  function on(what,q,e){
    heard(what,q);
    if(what==='miss'){stats.missed++;if(q.who==='me'&&q.d<R.REACH+1)jolt(.8);}
    else if(what==='bite'){stats.fed++;e.item.eaten();fight.spark(hitAt.set(...(e.real||e).at)/* FLOWERWALL */,'flesh',9);}
    else if(what==='eat')eat(q);
  }
  function eat(q){
    if(eaten)return;
    stats.eaten++;eaten={q,t:0,yaw:p.yaw,pitch:p.pitch,gulped:false};jolt(1.8);
    // Nothing holds you any more, and you hold nothing.
    fight.trigger(false);const c=room.climb;if(c){if(c.active)c.fling({x:0,y:0,z:0});c.halt();}if(room.sticks)room.sticks.drop();
    shake();
    Object.assign(p,{vx:0,vy:0,vz:0,fling:false,ropeFling:false,skid:false,sliding:false,boost:0,run:false,sprint:false,jumpWait:0});
  }
  // The creatures on your view fall off.
  function shake(){const c=room.cover;if(!c||!c.onYou||!c.onYou())return;for(const o of room.pack.list)if(o.st==='on')room.pack.shed(o,[p.x,p.y+1.4,p.z],[0,1,0]);c.clear();}
  function reset(){for(const q of list)R.calm(q);eaten=null;light=0;}
  // Out of its mouth: all as at the start. Where health counts, the level goes on as it does when you die; this one is full.
  function over(){
    light=R.LIGHT;if(level.hurt){R.fed(eaten.q,R.STUFFED);eaten=null;return;}
    reset();light=R.LIGHT;if(room.pack)room.pack.reset();
    if(room.pouch&&room.pouch.reset)room.pouch.reset();
    if(room.go)room.go(0);else{const s=level.start;Object.assign(p,{x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.pitch,vx:0,vy:0,vz:0,ground:true});}
  }
  function update(dt){
    const c=crystal(),prey=[{who:'me',me:true,at:R.chest(p),eye:[p.x,p.y+(p.eye||1.68),p.z]}],env={prey,clear,on,free:!eaten&&!(level.taken&&level.taken())/* FLOWERWALL: another flower has you */&&!(c&&c.bubble)};
    for(const o of level.prey?level.prey():[]){const a=o.eaten&&!o.still&&o.at;if(a)prey.push({who:o.foe,at:a,eye:a,item:o});}
    for(const q of list)R.step(q,dt,q.wall?{...env,prey:flowerWall.prey(q,prey)}:env);// FLOWERWALL
    if(eaten){
      // (Where you die of it: until you are at the start again.)
      const e=eaten;e.t+=dt;shake();
      if(!e.gulped&&e.t>=R.GULP){e.gulped=true;say('flower','gulp',e.q.look,1,0);if(level.hurt)level.hurt(1e3,'flower');}
      if(e.t>=R.OVER&&!(level.health&&level.health.dead))over();else Object.assign(p,{vx:0,vy:0,vz:0,yaw:e.yaw,pitch:e.pitch});
    }else light=max(0,light-dt);
    room.update(dt);
    for(const q of list){
      const s=eaten?null:q.wall?room.climb&&room.climb.active?null:flowerWall.solid(q,p)/* FLOWERWALL: who hangs climbs over its roots */:R.solid(q,p);if(!s)continue;
      const x=p.x,z=p.z,d=hypot(s.x-x,s.z-z),k=min(1,.07/(d||1));p.x+=(s.x-x)*k;p.z+=(s.z-z)*k;if(level.insideBody(p.x,p.y,p.z,p.sliding||p.crouch?1.25:1.8)){p.x=x;p.z=z;}
    }
  }
  // ---------- what hits it: a round, a pick (level.foes, as climbRoom asks them), a bomb (level.blown) ----------
  function wince(q,point,shot){const h=R.hit(q,shot);if(!h)return;stats.hits++;heard('flinch',q);if(h==='sleep'){stats.slept=(stats.slept||0)+1;heard('yawn',q);heard('doze',q);}if(point)fight.spark(point,'alien',16);}
  const others=level.foes,blown=level.blown;
  level.foes={
    rayHit(o,d){let b=others?others.rayHit(o,d):null;for(const q of list){const t=R.ray(art.balls(q),o,d);if(t<(b?b.dist:Infinity))b={dist:t,foe:q,at:[0,1,2].map(i=>o[i]+d[i]*t)};}return b;},
    shoot(h,how){if(!h.foe.flower)return others.shoot(h,how);wince(h.foe,hitAt.set(...h.at),how!=='pick');return false;}};
  level.blown=(c,r)=>{if(blown)blown(c,r);for(const q of list)if(hypot(q.x-c.x,q.y+1-c.y,q.z-c.z)<6)wince(q,hitAt.set(...art.balls(q)[0]));};

  // ---------- the frame (the dark lies over the picture, under the bars) ----------
  const dark=document.createElement('div');dark.id='flowerDark';dark.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none';document.body.insertBefore(dark,document.querySelector('aside'));
  let black=0;
  function view(camera){
    room.view(camera);
    for(const q of list)art.draw(q,!!eaten&&eaten.q===q&&eaten.t>=R.IN);
    const t=eaten?eaten.t:-1,n=R.clamp;
    art.mouth(eaten&&t>=R.IN&&t<R.SHUT+.1?eaten.q.look:null,camera,1-n((t-R.IN)/(R.SHUT-R.IN)),eaten?eaten.q.clock:0);
    const k=t<0?light/R.LIGHT:max(n((t-.07)/.08)*(1-n((t-R.IN)/.07)),n((t-R.SHUT+.05)/.07));if(k!==black)dark.style.opacity=(black=k).toFixed(3);
  }
  return Object.assign(Object.create(room),{beds:{list,art,stats,reset,get eaten(){return eaten;}},update,view,
    body(dt){if(!eaten)return room.body(dt);fight.trigger(false);return true;},
    hold(dt){if(!eaten)return room.hold(dt);p.vx=p.vy=p.vz=0;},
    mouse:(b,down)=>!!eaten||room.mouse(b,down),look(dx,dy){if(eaten)Object.assign(p,{yaw:eaten.yaw,pitch:eaten.pitch});else room.look(dx,dy);},
    key(code){if(eaten)return code==='KeyM'?undefined:'eat';if(code==='Minus')reset();return room.key(code);}});
}
