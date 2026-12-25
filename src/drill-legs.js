'use strict';
// The big creature of the drill's tunnel (drill-place.js): the full-size one with the three legs that can be shot off
// (creature.js, limbs.js), larger than life and slow. It drops down the shaft out of the dark, catches the lip at the entry,
// pulls itself up, walks over the bridge, or over the living one, and down the tunnel to you. Three legs: it vaults; two: it
// crawls like an earthworm; one: it hauls itself on; its middle hit: dead.
// legsRules: when, how many, how fast (pure); legsPack: what they do (pure, Node-tested); drillLegs: the browser side.
const legsRules=(()=>{
  // SIZE: times flipper's lengths (its legs are four times as long as the small ones'). VAULT: s for one vault, REST: s it stands
  // after it; CRAWL: s for one pull, with one leg, with two; SPEED: what all that gives, by the legs left (m/s, measured).
  // BODIES: made at load.
  const SIZE=2.2,VAULT=.95,REST=.66,CRAWL=[0,4.4,2.8],SPEED=[0,.25,.45,1.1],BODIES=5;
  // The crawls are made larger than limbs.js has them, to be told apart from afar: HUMP: times how high the two-legged one arches,
  // ARM: times how high the last leg swings; WEAVE: so far off their way they wind, left and right (rad): from the side they are longer.
  const HUMP=1.8,ARM=2.1,WEAVE=.62;
  // MIDDLE: times limbs.js' its middle, the spot that kills (SIZE times would be so large that nearly every round found it).
  const MIDDLE=1.3;
  // TOUGH: what it takes at its middle to kill it (swarmRules.HURT: what a hit is worth).
  const TOUGH=6;
  // By the reboots of the drill so far (0: none come): MOST: alive at once, one that has lost a leg counts HALF, one without any
  // not at all; GAP: s from room for another to its coming. FIRST: s from the first reboot to the first one.
  const MOST=[0,2,2,3],GAP=[0,10,9,7],FIRST=7,HALF=.5;
  // LIP: the middle of the ledge it stands on first (x). HIGH: so far above it lets go (m), OUT: so far out from its place, clear of
  // the wall; GRAVITY; LAND: s from its claws on the lip until it stands. LEFT: one without legs lives so long (s).
  const LIP=16.95,HIGH=15,OUT=2.1,GRAVITY=14,LAND=1,LEFT=6;
  // The bite: the leg next to you goes up, strikes at HIT s, is back at DONE. BITE: what it takes of your health. (How far and how often: limbRules.bite.)
  const HIT=.55,UP=.4,DONE=1.2,BITE=15;
  // After a lost leg no other comes off for so long (s), to see it crawl; its middle can always be hit.
  const SPARE=.9;
  // Its body keeps this far off you, off the machine, off another of its kind (m); PUSH: how fast it is shoved out of the way (m/s).
  const YOU=1,KEEP=.4,APART=1.5,PUSH=3.2;
  // On the bridge it draws its legs in sideways to NARROW of their spread, within EDGE m of its middle; in the tunnel as far as
  // the walls ask for. On the lip it crouches, its feet CROUCH m from its middle.
  const NARROW=.4,EDGE=.8,CROUCH=.62;
  const reboot=front=>Math.max(0,drillPlace.STOPS.filter(s=>front>s+1e-3).length-1);
  const most=r=>MOST[Math.min(r,MOST.length-1)],gap=r=>GAP[Math.min(r,GAP.length-1)];
  // The striking leg t s into a bite: up: 0..1 raised, at: 0..1 on its way to you.
  function strike(t){
    const e=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
    return {up:t<UP?e(t/UP):1-e((t-UP)/(HIT-UP)),at:t<HIT?e((t-UP)/(HIT-UP)):1-e((t-HIT-.12)/(DONE-HIT-.12))};
  }
  return {SPARE,SIZE,MIDDLE,TOUGH,VAULT,REST,CRAWL,SPEED,HUMP,ARM,WEAVE,BODIES,MOST,GAP,FIRST,HALF,LIP,HIGH,OUT,GRAVITY,LAND,LEFT,HIT,UP,DONE,BITE,YOU,KEEP,APART,PUSH,NARROW,EDGE,CROUCH,reboot,most,gap,strike};
})();

// cfg: {F: metres to what is solid now, bridge(): 'whole' or 'broken', links(): 0..1 how far the living one is, deck(x,z): the
// height of either or null (then as the bridge lies when it is whole), rand}.
// update(dt,env,{phase,front,live,reboot}): env {at: your middle, y: your feet, bubble: {c,r} or null}. list: the creatures: st 'off',
// 'drop' (down the shaft), 'go', 'fall' (into the shaft); body: limbs.js'; parts: what a shot can hit, in the world.
// events: {type: 'drop','land','step','ready' (it draws back),'bite','leg','dead','fall','stun', c, at}.
// limbs.js walks on a plane of its own (gait): x and z over SIZE, z from the tunnel's middle; narrow() draws it in on the bridge.
function legsPack(cfg){
  const R=legsRules,L=limbRules,D=drillPlace,K=R.SIZE,{min,max,hypot,sin,cos,abs,atan2,PI}=Math,rand=cfg.rand||Math.random;
  const A=D.BRIDGE.A,B=D.BRIDGE.B,X0=A[0]+.2,X1=B[0]-.4,Z=D.Z;
  const NONE=[0,0,0,0],events=[],stats={out:0,legs:0,kills:0,bites:0,most:0};let clock=0,wait=R.FIRST,crossing=true,fled=false,env={at:[1e3,0,0],y:0,bubble:null},front=D.PRE;
  const ease=k=>{k=max(0,min(1,k));return k*k*(3-2*k);};
  const narrow=x=>R.NARROW+(min(1,(D.half(x)-.35)/2.05)-R.NARROW)*ease((x-X1-.6)/3.4);
  const out=g=>{const x=g[0]*K;return [x,Z+g[1]*K*narrow(x)];},into=(x,z)=>[x/K,(z-Z)/K/narrow(x)];
  const over=x=>x>X0&&x<X1;
  // Whether there is a way across.
  const crosses=()=>cfg.bridge()==='whole'||cfg.links()>=1;
  // The floor's height at (x,z).
  function ground(x,z){
    if(over(x))return (cfg.deck?cfg.deck(x,z):null)??D.bridgeAt(x);
    const y0=x<=X0?A[1]:D.Y;let y=y0;
    for(let i=0;i<4;i++){const d=cfg.F(x,y,z);if(abs(d)>.7)return y0;y-=d;}
    // (Its brim is broken off a little: it stands on it all the same.)
    return max(x<=X0?y0-.05:y0-.4,min(y0+1,y));
  }
  // Whether a foot or the body of c may be there.
  function free(c,g){
    const [x,z]=out(g),h=c.hub;
    if(over(x)){if(!crosses()||abs(z-Z)>R.EDGE)return false;}
    else if(x<=X0?cfg.F(x,A[1]+.5,z)<.2:cfg.F(x,D.Y+.6,z)<.25||x<X1+2.5&&abs(z-Z)>1.3||x>front-D.BEHIND||D.machine(x,D.Y+.5,z,front)<R.KEEP)return false;
    const a=env.at,b=env.bubble,near=(p,q,r)=>{const d=hypot(x-p,z-q);return d<r&&d<hypot(h[0]-p,h[2]-q);};
    if(near(a[0],a[2],R.YOU)||b&&near(b.c[0],b.c[2],b.r+.35))return false;
    return !list.some(o=>o!==c&&o.st==='go'&&near(o.hub[0],o.hub[2],R.APART));
  }

  const list=Array.from({length:R.BODIES},(_,id)=>{
    const c={id,st:'off',body:null,hub:[0,0,0]};
    Object.defineProperty(c,'parts',{get:()=>c.st==='off'?null:c.hit||(c.hit=parts(c))});return c;
  });
  const left=c=>c.body.count,lives=c=>c.st==='drop'||c.st==='go';
  const alive=()=>list.reduce((n,c)=>n+(lives(c)&&left(c)>0),0);
  // Those that count when the next one is due.
  const weight=()=>list.reduce((n,c)=>n+(!lives(c)||!left(c)?0:left(c)<3?R.HALF:1),0);

  // How it looks now, for flipper's place(): in the drawing's own space, the world's over SIZE with its origin at (0, D.Y, D.Z).
  // lift: metres above the floor. extra: how much higher the crawl's hub and feet are than limbs.js has them.
  function extra(c,p){
    const b=c.body,k=b.c&&b.c.kind;if(b.mode==='walk')return NONE;
    if(b.settle){const e=1-ease(b.settle.t/L.SETTLE*2);return c.more.map(v=>v*e);}
    return [k==='worm'?(R.HUMP-1)*max(0,p.hub[1]-L.WORM.LOW):0,...p.feet.map((f,i)=>k==='haul'&&b.legs[i]?(R.ARM-1)*f[1]:0)];
  }
  function pose(c){
    if(c.st==='swell')return c.last.q;
    const b=c.body,p=L.pose(b),up=L.paralysed(b)?NONE:extra(c,p),w=(q,h)=>[q[0],q[1]+h,q[2]*narrow(q[0]*K)],hub=w(p.hub,up[0]),feet=p.feet.map((f,i)=>w(f,up[i+1]));
    if(c.st==='drop'){
      // Its legs trail above it, then reach for the lip.
      const k=1-ease(c.lift/3.4);hub[0]+=R.OUT/K;hub[1]+=.1;
      feet.forEach((f,i)=>{const a=i*2.1+.6,to=[hub[0]+.62*cos(a),hub[1]+.55+.13*sin(clock*21+i*2.1),hub[2]+.55*sin(a)];f[1]-=c.lift/K*k;for(let j=0;j<3;j++)f[j]=to[j]+(f[j]-to[j])*k;});
    }else if(c.st==='fall')feet.forEach((f,i)=>{if(!p.gone[i])f[1]+=.45+.3*sin(clock*17+i*2.3);});
    // It hangs from the lip by its claws and pulls itself up.
    else if(c.land>0){const t=(R.LAND-c.land)/R.LAND,k=1-ease((t-.3)/.7);hub[0]+=R.OUT/K*k;hub[1]+=.1*(1-t)-.42*sin(PI*min(1,t/.62))*k+.2*sin(PI*max(0,(t-.4)/.6));}
    // Waiting at the gap it feels for the other side with its foremost leg.
    else if(c.feel>0&&!b.w.step){let i=0;for(let j=1;j<3;j++)if(feet[j][0]>feet[i][0])i=j;const k=c.feel*(.5-.5*cos(clock*2.2));feet[i][0]+=.35*k;feet[i][1]+=.7*k;hub[1]+=.1*k;p.glow[i]=max(p.glow[i],k);}
    // (Not into the back of the hollow.)
    if(c.hub[0]<19)for(const f of feet)f[0]=max(f[0],(R.LIP-.6)/K);
    if(c.bite>=0&&c.arm>=0){
      // The body leans to you, the arm goes up and comes down on you.
      const s=R.strike(c.bite),f=feet[c.arm],far=min(c.far-.3,1.2),lean=.3*s.at-.12*s.up;hub[0]+=c.to[0]*lean;hub[2]+=c.to[1]*lean;hub[1]+=.16*max(s.up,s.at)*(left(c)/3);
      const to=[hub[0]+c.to[0]*far,.6,hub[2]+c.to[1]*far],top=[hub[0]+c.to[0]*.42,.98,hub[2]+c.to[1]*.42];
      for(let i=0;i<3;i++){const a=f[i]+(top[i]-f[i])*s.up;f[i]=a+(to[i]-a)*s.at;}
      p.glow[c.arm]=max(p.glow[c.arm],s.up,s.at);
    }
    for(let i=0;i<3;i++)if(p.gone[i])feet[i]=hub.slice();
    return {...p,hub,feet};
  }
  const drawn=c=>c.st==='swell'?c.last.y:(x,z)=>(ground(x*K,Z+z*K)-D.Y+c.lift)/K;
  function parts(c){
    const P=L.parts(pose(c),drawn(c)),w=q=>[q[0]*K,D.Y+q[1]*K,Z+q[2]*K];
    return {core:w(P.core),r:P.r*R.MIDDLE,legs:P.legs.map(l=>l&&l.map(w)),lr:P.lr*K,lrs:P.lrs.map(r=>r*K)};
  }
  function place(c){const h=L.pose(c.body).hub,[x,z]=out([h[0],h[2]]);c.hub=[x,ground(x,z)+c.lift+h[1]*K,z];c.hit=null;}

  // Moves the whole body by (dx,dz) on the gait's plane.
  function shift(b,dx,dz){
    const go=q=>{if(q){q[0]+=dx;q[1]+=dz;}},w=b.w,c=b.c,s=w.step;
    if(b.mode==='walk'){w.feet.forEach(go);if(s)for(const k of ['from','land','M','c0','c1'])go(s[k]);}
    else for(const q of new Set([c.R0,c.F0,c.R1,c.F1,c.C0,c.P0,c.C1,c.P1,c.at]))go(q);
    if(b.settle){const f=b.settle.from;for(const q of [f.hub,...f.feet]){q[0]+=dx;q[2]+=dz;}}
  }
  // Out of the way: away from (x,z) as long as it is within r of it, if there is room.
  function shove(c,x,z,r,dt){
    const dx=c.hub[0]-x,dz=c.hub[2]-z,d=hypot(dx,dz);if(d>=r)return;
    const s=min(R.PUSH*dt,r-d),u=d>.05?[dx/d,dz/d]:[-1,0],from=into(c.hub[0],c.hub[2]);
    for(const [a,b] of [u,[Math.sign(u[0])||-1,0]]){
      const to=into(c.hub[0]+a*s,c.hub[2]+b*s),[tx,tz]=out(to);
      if(over(tx)?!crosses()||abs(tz-Z)>R.EDGE:cfg.F(tx,(tx<=X0?A[1]:D.Y)+.6,tz)<.5)continue;
      shift(c.body,to[0]-from[0],to[1]-from[1]);place(c);return;
    }
  }

  function reset(){for(const c of list){c.st='off';c.hit=null;}events.length=0;wait=R.FIRST;crossing=true;fled=false;stats.out=stats.legs=stats.kills=stats.bites=stats.most=0;}
  // One lets go high above the lip.
  function drop(){
    const c=list.find(c=>c.st==='off');if(!c||list.some(o=>o.st==='drop'||o.st==='go'&&o.hub[0]<R.LIP+R.APART))return false;
    const w=flipper.walker(into(R.LIP,Z),-PI/2,{rand,side:rand()<.5?1:-1}),C=R.CROUCH;
    w.feet=[[-.9*C,-1.1*C],[1.1*C,-.7*C],[.5*C,1.3*C]].map(q=>into(R.LIP+q[0],Z+q[1]));
    Object.assign(c,{st:'drop',body:L.body(w),more:NONE,arm:-1,far:1,feel:0,lift:R.HIGH,v:0,land:0,bite:-1,cool:.3,to:[1,0],shockIn:null,stun:false,old:0,spare:0,tough:R.TOUGH});
    place(c);stats.out++;events.push({type:'drop',c});return true;
  }
  function fall(c){c.st='fall';c.v=0;c.bite=-1;events.push({type:'fall',c});}
  // Toward you; on the lip and the bridge along its middle. None: it stands and waits.
  const reach=c=>{const J=L.bite(left(c));return J?J.range*K:0;};
  const off=c=>hypot(c.hub[0]-env.at[0],c.hub[2]-env.at[2]);
  function way(c){
    if(c.stun)return null;
    if(c.hub[0]<X1&&!crosses()&&c.hub[0]>R.LIP-.6)return null;
    if(off(c)<reach(c)*.72)return null;
    const h=into(c.hub[0],c.hub[2]),t=c.hub[0]<X1+1?into(c.hub[0]+4,Z):into(env.at[0],env.at[2]),a=atan2(t[1]-h[1],t[0]-h[0])+(c.body.mode==='crawl'&&c.hub[0]>X1+1&&off(c)>4?(c.body.c.cycles+c.id&2?1:-1)*R.WEAVE:0);
    return [cos(a),sin(a)];
  }
  function step(c,dt){
    const b=c.body,w=b.w,J=L.bite(left(c)),bub=env.bubble,stunned=L.paralysed(b);
    if(c.land>0)c.land=max(0,c.land-dt);
    const waits=b.mode==='walk'&&!crosses()&&c.hub[0]<X1&&!c.land&&!L.paralysed(b);c.feel=max(0,min(1,c.feel+(waits?dt:-dt)/.6));
    if(!left(c)&&(c.old+=dt)>R.LEFT)return die(c,true);
    // The burst's shock wave: a step under way is finished quickly, then it goes over.
    if(c.shockIn!==null&&(c.shockIn-=dt)<=0){c.shockIn=null;c.stun=true;c.bite=-1;}
    if(c.stun&&!(b.mode==='walk'&&w.step)){c.stun=false;L.paralyse(b);events.push({type:'stun',c});}
    if(!stunned){
      if(bub)shove(c,bub.c[0],bub.c[2],bub.r+.7,dt);
      shove(c,env.at[0],env.at[2],R.YOU,dt);
      const safe=bub&&hypot(env.at[0]-bub.c[0],env.at[1]-bub.c[1],env.at[2]-bub.c[2])<bub.r+.3,near=()=>J&&!safe&&off(c)<J.range*K&&abs(env.y-c.hub[1])<1.3;
      c.cool-=dt;
      if(c.bite<0&&c.cool<=0&&!c.stun&&!c.land&&!b.settle&&!(b.mode==='walk'&&w.step)&&near()){
        const h=into(c.hub[0],c.hub[2]),x=env.at[0]/K-h[0],z=(env.at[2]-Z)/K-h[1]*narrow(c.hub[0]),l=hypot(x,z)||1,q=pose(c);c.to=[x/l,z/l];c.far=l;c.bite=0;
        // The leg that is nearest to you strikes.
        let m=Infinity;c.arm=-1;q.feet.forEach((f,i)=>{const d=hypot(f[0]-env.at[0]/K,f[2]-(env.at[2]-Z)/K);if(b.legs[i]&&d<m){m=d;c.arm=i;}});events.push({type:'ready',c});
      }
      if(c.bite>=0){
        const was=c.bite;c.bite+=dt;if(was<R.HIT&&c.bite>=R.HIT){c.cool=(J||{cool:1}).cool;if(near()){stats.bites++;events.push({type:'bite',c});}}
        if(c.bite>=R.DONE)c.bite=-1;place(c);return;
      }
    }
    // (Going down after a shot, and lying stunned, take their own time.)
    const leg=w.step&&w.step.leg,k=c.land>0?0:b.settle||stunned||c.stun?1:b.mode==='crawl'?(b.c.kind==='worm'?L.WORM.T:L.HAUL.T)/(R.CRAWL[left(c)]||1):w.step?flipper.STEP_TIME/R.VAULT:flipper.PAUSE/R.REST,n=k&&L.advance(b,dt*k,()=>way(c),g=>free(c,g));
    if(n&&!stunned)events.push({type:'step',c,leg:b.mode==='walk'?leg||0:b.c.cycles%3});
    place(c);
  }
  // Dead it stays as it is, swells and bursts (burst.js); then its place is free.
  function die(c,quiet=false){
    const P=c.parts;c.last={q:pose(c),y:drawn(c),at:P.core.slice(),feet:P.legs.filter(Boolean).map(l=>l[l.length-1].slice())};
    c.body.dead=true;events.push({type:'dead',c,quiet,at:c.last.at});if(!quiet)stats.kills++;c.st='swell';c.pop=0;c.size=1;
  }
  function swell(c,dt){
    const S=burstRules.BIG;c.pop+=dt;c.size=burstRules.swell(c.pop/S.SWELL,S.TO);c.last.q.glow=NONE.slice(1).fill(min(1,c.pop/S.SWELL));
    if(c.pop>=S.SWELL){c.st='off';events.push({type:'burst',c,at:c.last.at,feet:c.last.feet});}
  }

  function update(dt,e,st){
    clock+=dt;env=e;front=st.front;const r=st.reboot??R.reboot(front);
    // The bridge gone, or the living one: whoever is on it goes down with it.
    const now=crosses();if(crossing&&!now)for(const c of list)if(c.st==='go'&&c.hub[0]>X0-.5&&c.hub[0]<X1)fall(c);crossing=now;
    const m=!fled&&st.live!==false&&(st.phase==='runs'||st.phase==='still')?R.most(r):0;
    if(m&&weight()+1<=m&&(wait-=dt)<=0)wait=drop()?R.gap(r)*(.8+.4*rand()):.5;
    for(const c of list){
      if(c.st==='off')continue;
      if(c.st==='swell'){swell(c,dt);continue;}
      if(c.st==='drop'){
        c.v+=R.GRAVITY*dt;c.lift-=c.v*dt;if(c.lift<=0){c.lift=0;c.land=R.LAND;c.st='go';events.push({type:'land',c});}
        place(c);
      }else if(c.st==='fall'){c.v+=R.GRAVITY*dt;c.lift-=c.v*dt;place(c);if(c.lift<-24)c.st='off';}
      else{if(fled&&(c.end-=dt)<=0){die(c,true);continue;}step(c,dt);}
    }
    stats.most=max(stats.most,alive());
  }

  // ---------- what meets them ----------
  // The nearest part along a ray: {dist, foe, c, part} or null. (c: for the rounds after the first of an upgraded weapon, combat.js.)
  function rayHit(o,d){
    let b=null;for(const c of list){if(!lives(c))continue;const h=L.rayHit(c.parts,o,d,b?b.dist:Infinity);if(h&&(!b||h.dist<b.dist))b={dist:h.dist,foe:c,c,part:h.part};}
    return b;
  }
  // A hit on part, worth n: the leg goes; at its middle it dies of TOUGH. True if it is dead.
  function shoot(c,part,n=1){
    if(!lives(c)||part!=='core'&&clock<c.spare)return false;
    if(part==='core'&&(c.tough-=n)>1e-6){events.push({type:'hurt',c,at:c.parts.core.slice()});return false;}
    const was=c.parts,q=L.pose(c.body);c.more=L.paralysed(c.body)?NONE:extra(c,q);const r=L.shoot(c.body,part);if(r.kind==='none')return false;
    if(r.kind==='dead'){die(c);return true;}
    stats.legs++;c.spare=clock+R.SPARE;c.bite=-1;if(!r.count)c.old=0;events.push({type:'leg',c,leg:r.leg,at:was.legs[r.leg][2].slice()});place(c);return false;
  }
  // A bomb went off at {x,y,z}: near it dies, a little farther off the leg nearest to it goes. How many died.
  function blast(at){
    let n=0;for(const c of list){
      if(!lives(c))continue;const q=c.parts.core;
      if(bombRules.kills(at,q)){die(c);n++;}
      else if(hypot(q[0]-at.x,q[1]-at.y,q[2]-at.z)<bombRules.PUSH){const [i]=L.nearestLegs(c.parts,[at.x,at.y,at.z]);if(i!==undefined)shoot(c,i);}
    }
    return n;
  }
  // The burst of the crystal's bubble at c0.
  function shock(c0){for(const c of list)if(c.st==='go'){const q=c.parts.core,t=crystalRules.shockReach(hypot(q[0]-c0[0],q[1]-c0[1],q[2]-c0[2]));if(t!==null)c.shockIn=t;}}
  // The last rock is out: no more come, those alive drop dead one after another.
  function flee(){if(fled)return;fled=true;for(const c of list)c.end=.3+rand();}
  // Who is on the bridge: [x, z, weight].
  const walkers=()=>list.filter(c=>c.st==='go'&&c.hub[0]>X0&&c.hub[0]<X1).map(c=>[c.hub[0],c.hub[2],4]);
  return {list,events,stats,update,reset,flee,shoot,rayHit,blast,shock,walkers,pose,drawn,ground,free,drop,alive,off,reach,left,lives,get fled(){return fled;}};
}

// ---------- the browser side ----------
// o: {F, front(): the tip's x, level, inner: the play under this, bridge(), links(), deck: as legsPack's}. update(dt,{phase,front,live,reboot}) each step,
// view(camera) each frame, reset() with the part, flee() as the last rock falls, blast(at) for each bomb. foes: as level.foes.
function drillLegs(scene,p,fight,o){
  const R=legsRules,K=R.SIZE,D=drillPlace,V=THREE.Vector3,{sin,cos,min,max,hypot,abs,random,exp}=Math,inner=o.inner||{},level=o.level||{};
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},voice=(k,...a)=>{if(typeof audio!=='undefined'&&audio.latch)audio.latch[k](...a);};
  const pack=legsPack({F:o.F,bridge:o.bridge||(()=>'whole'),links:o.links||(()=>0),deck:o.deck||((x,z)=>level.bridge?level.bridge(x,z,D.bridgeAt(x)+.3):null)}),{list,events}=pack;
  const crystal=()=>typeof game!=='undefined'&&game?game.crystal:null,stats=Object.assign(pack.stats,{step:0,draw:0});
  // The drawing's own space: the world's over SIZE. The shot-off legs fall in it too, beside the bridge into the shaft.
  const PALER=1.2,space=new THREE.Group();space.scale.setScalar(K);space.position.set(0,D.Y,D.Z);scene.add(space);
  const deep=(x,z)=>x>D.BRIDGE.A[0]&&x<D.BRIDGE.B[0]&&(abs(z-D.Z)>.95||o.bridge&&o.bridge()!=='whole');
  const debris=limbDebris(space,(x,z)=>deep(x*K,D.Z+z*K)?-30:x*K<D.BRIDGE.B[0]?(x*K<D.BRIDGE.A[0]?D.ENTRY.y-D.Y:D.bridgeAt(x*K)-D.Y)/K:0);
  const dark=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.004*gl_Position.w;}',
    fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.03,.03,.03,.6*(1.-smoothstep(.1,1.,length(u))));}'}),flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const bodies=list.map(()=>{
    const frame=new THREE.Group(),wound={value:0},model=flipper.build(buildPart,{flash:wound,frost:{value:0}}),shadow=new THREE.Mesh(flat,dark);
    // In the shaft it has the light of its height (drillPlace.light).
    const lit={value:1};model.group.traverse(m=>{const q=m.isMesh&&m.material;if(!q||q.uniforms.lit)return;q.uniforms.lit=lit;q.fragmentShader=q.fragmentShader.replace('uniform vec3 bounce','uniform float lit;uniform vec3 bounce').replace('vec4(c,fade)','vec4(c*lit,fade)');});
    // Paler than elsewhere, as the small ones here.
    model.group.traverse(m=>{const a=m.isMesh&&m.geometry.attributes.skin;if(a&&!a.pale){a.pale=true;for(let i=0;i<a.array.length;i++)a.array[i]=min(1.5,a.array[i]*PALER);}});
    frame.add(model.group,shadow);shadow.frustumCulled=false;space.add(frame);return {frame,model,shadow,wound,lit};
  });
  // What a falling leg is drawn with, made with the bodies and kept, or the first one would stop the game for a moment.
  const spare=new THREE.Mesh(bodies[0].model.legs[0].mesh.geometry,bodies[0].model.skinMaterial(false));spare.material.transparent=true;spare.frustumCulled=false;bodies[0].frame.add(spare);
  const E=new V(),BALL=1.7*K;let jolt=0,shaken=0,made=false;
  // (A ball of BALL m round it touches the view.)
  function seen(c,camera){
    const k=camera.projectionMatrix.elements,x=1/k[0],y=1/k[5];E.fromArray(c.hub).applyMatrix4(camera.matrixWorldInverse);
    return E.z<BALL&&abs(E.x)<-E.z*x+BALL*hypot(1,x)&&abs(E.y)<-E.z*y+BALL*hypot(1,y);
  }
  function draw(c){
    const B=bodies[c.id],q=pack.pose(c),y=pack.drawn(c);B.model.place(q,y,c.st==='swell'?c.size:1);B.lit.value=c.hub[0]<D.JOIN?.06+.94*D.light(c.hub[1]):1;
    const g=y(q.hub[0],q.hub[2])-c.lift/K,k=c.st==='fall'?0:max(0,1-c.lift/6);B.shadow.visible=k>0;
    B.shadow.position.set(q.hub[0],g+.02,q.hub[2]);const n=.4+.2*pack.left(c);B.shadow.scale.set(1.9*k*n,1,(c.hub[0]<D.BRIDGE.B[0]?.7:1.7)*k*n);
  }

  // ---------- what is heard and seen of what they do ----------
  const fx=[inner.blasts,inner.fx].find(f=>f&&f.rubble),ROCK=[.36,.32,.25],PALE=[.82,.8,.78],BLOOD=[.42,.05,.07];
  const rubble=(at,n,k)=>{if(fx)fx.rubble({x:at[0],y:at[1],z:at[2]},n,k);},dust=(at,n,k)=>{if(fx)fx.dust({x:at[0],y:at[1],z:at[2]},n,k);};
  // A leg that comes off never flies at you, into your view: near you it goes off to where it is seen from you.
  function shed(model,i){
    const d=debris.detach(model,i),x=d.mesh.position.x*K-p.x,z=d.mesh.position.z*K+D.Z-p.z,r=hypot(x,z)||1,k=(d.v.x*x+d.v.z*z)/r;
    if(r<6&&k<.8){d.v.x+=x/r*(.8-k);d.v.z+=z/r*(.8-k);}
  }
  function heard(){
    for(const {type,c,leg,at,quiet,feet} of events.splice(0)){
      const q=at||c.hub,x=q[0]-p.x,z=q[2]-p.z,d=hypot(x,q[1]-p.y-1,z),near=1/(1+d*.09),pan=max(-1,min(1,(x*cos(p.yaw)-z*sin(p.yaw))/(d+.5))),B=bodies[c.id];
      if(type==='step'){if(inner.feet)inner.feet.step(c,leg,x,q[1]-p.y-1,z,p.yaw);if(c.st==='go'&&d<14)dust([q[0],c.hub[1]-.1,q[2]],1,{size:.7,speed:.5,alpha:.22,spread:.4});}
      else if(type==='land'){
        say('bombFall',.5*near);say('stickKnock',near);voice('chitter',pan,2);shaken=max(shaken,.5*near);const f=[q[0],q[1]-.2,q[2]];
        dust(f,12,{size:1.8,speed:2.6,alpha:.5,spread:.9,tint:[.5,.45,.37]});rubble(f,16,{size:.07,speed:3,spread:.8,tint:ROCK,life:3});
      }
      else if(type==='ready')voice('chitter',pan,3);
      else if(type==='hurt'){B.wound.value=max(B.wound.value,.55);say('hit');fight.spark(E.fromArray(q).clone(),'flesh',14);}
      else if(type==='bite'){say('bite');jolt=1;if(level.hurt)level.hurt(R.BITE,'legs');}
      else if(type==='leg'){
        shed(B.model,leg);B.wound.value=1;say('legSnap');say('hit');fight.spark(E.fromArray(q).clone(),'flesh',22);
        rubble(q,6,{size:.05,speed:3,spread:.15,tint:BLOOD,life:2});
      }else if(type==='dead'){
        swellFoe({at:q,size:K,until:burstRules.BIG.SWELL});if(!quiet){say('hit');fight.spark(E.fromArray(q).clone(),'flesh',22);}
      }else if(type==='burst'){
        popFoe({at,feet,size:K,lit:c.hub[0]<D.JOIN?.06+.94*D.light(c.hub[1]):1});
      }else if(type==='fall')voice('chitter',pan,3);
    }
  }
  // (As drawn a moment ago, or not at all if you look elsewhere: a leg falls from where it really is.)
  const fresh=()=>{for(const c of list)if(pack.lives(c))draw(c);};
  function shoot(h,how){draw(h.foe);const dead=pack.shoot(h.foe,h.part,swarmRules.HURT[how]||1);heard();return dead;}
  function blast(at){fresh();const n=pack.blast(at);heard();return n;}
  addEventListener('crystal-shock',e=>pack.shock(e.detail.c));
  // A fallen leg does not stay on its end: it tips over until it lies.
  const S=new V(),T=new V(),Q=new THREE.Quaternion();
  function settle(dt){
    for(const d of debris.list){
      if(!d.ground)continue;S.subVectors(d.samples[d.samples.length-1],d.samples[0]).normalize().applyQuaternion(d.mesh.quaternion);if(abs(S.y)<.04)continue;
      T.copy(S).setY(0);if(T.lengthSq()<1e-4)T.set(1,0,0);T.normalize();d.mesh.quaternion.premultiply(Q.setFromUnitVectors(S,T.lerpVectors(S,T,min(1,dt*6)).normalize()));
    }
  }

  function update(dt,st){
    const t0=performance.now(),c=crystal(),b=c&&c.bubble;
    pack.update(dt,{at:[p.x,p.y+.95,p.z],y:p.y,bubble:b?{c:b.c,r:b.r}:null},{live:true,...st,front:st.front??o.front()});
    heard();debris.update(dt);settle(dt);for(const B of bodies)B.wound.value=max(0,B.wound.value-dt*7);
    jolt*=exp(-dt*6);shaken*=exp(-dt*7);stats.step=performance.now()-t0;
  }
  let t=0,n=0;
  function view(camera){
    const t0=performance.now();t+=1/60;
    // The first picture has all of it in view: the graphics card makes its shaders then.
    if(!made){made=true;for(const B of bodies)for(const m of [B.frame,...B.model.group.children,B.shadow])m.visible=true;return;}
    spare.visible=false;camera.updateMatrixWorld();camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    // (Farther than 12 m every second frame does.)
    n++;for(const c of list){const B=bodies[c.id],on=c.st!=='off'&&seen(c,camera),was=B.frame.visible;B.frame.visible=on;if(on&&(!was||c.id%2===n%2||hypot(c.hub[0]-p.x,c.hub[2]-p.z)<12||c.st!=='go'))draw(c);}
    if(jolt>.01){camera.rotation.z+=.055*jolt*sin(t*33);camera.rotation.x-=.05*jolt;camera.position.y-=.09*jolt;}
    if(shaken>.01)camera.position.y+=.05*shaken*sin(t*52);
    stats.draw=performance.now()-t0;
  }
  function reset(){pack.reset();debris.clear();jolt=shaken=0;}
  return {pack,list,bodies,debris,space,update,view,reset,blast,flee:pack.flee,walkers:pack.walkers,stats,
    foes:{rayHit:pack.rayHit,shoot},get alive(){return pack.alive();}};
}
