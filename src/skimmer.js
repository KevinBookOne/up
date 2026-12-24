'use strict';
// The skimmer: a gliding alien that attacks from the sky (Level 1's broken hall). A thin, wide membrane
// stretched over three long curved spars a side, dark on top and pale underneath, with a cluster of glowing
// eyes at the front. It circles 10-14 m over the player, then marks them (eyes flare, a rising screech,
// nose tipped at them, MARK s), then dives along a straight line through where they were at the end of the
// mark at DIVE m/s, pulls up short of the rock and climbs back to its circle. A dive passing within HIT_R
// of the chest knocks the player (KNOCK m/s along the dive, KNOCK_UP up) and tears out a pickaxe bite.
// No damage. Lassoed with the rope (ride.js, rope.js), it takes the thrower on a glide ('ride'), shakes the
// loop off and flies away ('leave', then 'away' out of sight); a new one comes down to the circle later.
// skimmerRules: the pure state machine (tests/skimmer-tests.js); skimmerSystem: the game side.
const skimmerRules = (() => {
  const {sin,cos,hypot,min,max,abs,sqrt,acos,exp,PI}=Math;
  // SPEED: circling speed (m/s); ALTS: height over the player of each alien in turn (m); ALT_MIN: the
  // circle never comes lower than the wall top minus this (m), so from the floor it is seen against the
  // sky; ALT_RATE: how fast it follows the player's height (m/s); BOB/BOB_W: the gentle bob (m, rad/s).
  const SPEED=7.5,ALTS=[12,10.5,13.5,11.25],ALT_MIN=5,ALT_RATE=3,BOB=.45,BOB_W=2.1;
  // FIRST: circling before the first mark (s), STAGGER: added per alien; COOLDOWN: circling after a dive
  // before the next mark (s); MARK: the telegraph (s); MARK_SLOW: circling speed while marking (share);
  // RETRY: wait after a mark could not start or a dive could not be planned (s).
  const FIRST=3.5,STAGGER=2.2,COOLDOWN=4,MARK=1.2,MARK_SLOW=.45,RETRY=.6;
  // DIVE: the dive's speed (m/s); PULL: speed in the pull-up (m/s); CLIMB: speed climbing back (m/s);
  // TURN: turn rate climbing back (rad/s); EXIT: straight run after the pull-up arc (m).
  const DIVE=22,PULL=14,CLIMB=12,TURN=3.2,EXIT=2;
  // HIT_R: a dive this close to the chest hits (m); CHEST: chest over the feet (m); KNOCK, KNOCK_UP: the
  // knock (m/s); BODY: clearance kept from rock with the wings swept back (dive, pull-up, climb) (m);
  // SPAN: half span (m), kept clear of rock while circling.
  const HIT_R=1,CHEST=1,KNOCK=9,KNOCK_UP=3.5,BODY=.45,SPAN=1.5;
  // The pull-up plans tried, in order: overshoot past the target along the dive (m), arc radius (m); NEAR:
  // a plan passing this close to the target is taken at once (m).
  // PAD: extra clearance the plan keeps, as it samples the path every 0.1 m.
  const OVER=[2.5,1.5,.8,.3,0,-.2,-.4,-.6,-.8,-1],RADII=[2.2,1.5,1,.7],PAD=.05,NEAR=.6;
  const norm=v=>{const l=hypot(v.x,v.y,v.z)||1;return {x:v.x/l,y:v.y/l,z:v.z/l};};
  const add=(a,b,k=1)=>({x:a.x+b.x*k,y:a.y+b.y*k,z:a.z+b.z*k});
  const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
  // Distance from point q to the segment a-b.
  function segDist(a,b,q){
    const ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,l2=ux*ux+uy*uy+uz*uz;
    const t=l2>1e-12?max(0,min(1,((q.x-a.x)*ux+(q.y-a.y)*uy+(q.z-a.z)*uz)/l2)):0;
    return hypot(a.x+ux*t-q.x,a.y+uy*t-q.y,a.z+uz*t-q.z);
  }
  // Whether the segment a-b keeps c clear of rock (room.clear: distance to the nearest rock), sampled
  // every 0.12 m.
  function segClear(room,a,b,c){
    const l=hypot(b.x-a.x,b.y-a.y,b.z-a.z),n=max(1,Math.ceil(l/.12));
    for(let i=0;i<=n;i++){const k=i/n;if(room.clear(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,a.z+(b.z-a.z)*k)<c)return false;}
    return true;
  }
  // The chest of a player standing or hanging with feet at p.
  const chest=p=>({x:p.x,y:p.y+CHEST,z:p.z});
  // Where the dive aims for a chest at T: T itself, or, tucked into a corner where the body could not pass
  // BODY+PAD clear of the rock, the nearest point out from it that it can (still well within HIT_R).
  function aimAt(room,T){
    let q={...T};
    for(let k=0;k<12;k++){
      const c=room.clear(q.x,q.y,q.z);if(c>=BODY+PAD+.005)break;
      const g=grad(room,q.x,q.y,q.z);q=add(q,g,BODY+PAD+.01-c);
    }
    return q;
  }
  // Height of alien i's circle over a player whose feet are at y, under the room's wall top.
  const altFor=(i,y,room)=>max(y+ALTS[i%ALTS.length],room.top-ALT_MIN+(ALTS[i%ALTS.length]-12)*.5);
  // Point on the circle at angle a, height y.
  const circleAt=(room,a,y)=>({x:room.cx+room.R*cos(a),y,z:room.cz+room.R*sin(a)});
  // A fresh alien i, on its circle; phase a (rad).
  function fresh(i,room,player,a=i*2.1){
    const alt=altFor(i,player.y,room),q=circleAt(room,a,alt);
    return {i,mode:'circle',a,alt,clock:i*1.3,x:q.x,y:q.y,z:q.z,vx:0,vy:0,vz:0,wait:FIRST+i*STAGGER,t:0,
      off:{x:0,y:0,z:0},plan:null,u:0,hit:false,dir:{x:0,y:0,z:1},target:null,marks:0,dives:0,hits:0,
      ride:null,rt:0,rideEnd:null,goneAt:null,rides:0};
  }
  // The dive's path: a straight line from A through T (the chest at the end of the mark) for L, then a
  // pull-up arc of radius r turning the heading from d to U, then EXIT m along U. Tries the overshoots,
  // radii and climb-out headings in order and keeps the first whose whole path keeps BODY clear of rock.
  // room: {cx, cz, clear(x,y,z), ray(origin, dir): distance to rock}. Null: the line to T is blocked.
  function plan(A,T,room){
    const D={x:T.x-A.x,y:T.y-A.y,z:T.z-A.z},L0=hypot(D.x,D.y,D.z);
    if(L0<1)return null;
    const d=norm(D);
    if(!segClear(room,A,T,BODY))return null;
    const wall=room.ray(A,d);
    let spare=null;
    let hd={x:d.x,y:0,z:d.z};const hl=hypot(hd.x,hd.z);
    for(const s of OVER){
      const L=L0+s;
      if(L>wall-BODY||L<.5)continue;
      const S=add(A,d,L);
      if(s>0&&!segClear(room,T,S,BODY+PAD))continue;
      const toC=norm({x:room.cx-S.x,y:0,z:room.cz-S.z});
      const fw=hl>.15?{x:hd.x/hl,y:0,z:hd.z/hl}:toC;
      const exits=[norm({x:fw.x,y:1.3,z:fw.z}),norm({x:toC.x,y:1.5,z:toC.z}),{x:0,y:1,z:0},norm({x:-fw.x,y:1.3,z:-fw.z}),norm({x:toC.x,y:.4,z:toC.z})];
      for(const r of RADII)for(const U of exits){
        const p=arcPlan(A,d,L,S,r,U);
        if(!p||!pathClear(room,p))continue;
        // The closest the path comes to T: a plan that passes through the chest is kept at once; one that
        // must turn away before it (rock just behind the target) only if nothing better turns up.
        p.near=nearest(p,T);
        if(p.near<=NEAR)return p;
        if(!spare)spare=p;
      }
    }
    return spare;
  }
  function nearest(P,T){
    let best=Infinity;
    for(let u=max(0,P.L-2);u<=P.total+1e-9;u+=.05){const q=pathAt(P,u).pos;best=min(best,hypot(q.x-T.x,q.y-T.y,q.z-T.z));}
    return best;
  }
  function arcPlan(A,d,L,S,r,U){
    const c=max(-1,min(1,dot(d,U)));
    const phi=acos(c);
    let m=add(U,d,-c);
    if(hypot(m.x,m.y,m.z)<1e-4)return null;
    m=norm(m);
    const E=add(add(S,d,r*sin(phi)),m,r*(1-cos(phi)));
    const arc=r*phi;
    return {A:{...A},d,L,S,r,U,m,phi,E,arc,total:L+arc+EXIT};
  }
  // Position and heading at distance u along a planned path.
  function pathAt(P,u){
    if(u<=P.L)return {pos:add(P.A,P.d,u),dir:P.d};
    if(u<=P.L+P.arc){
      const th=(u-P.L)/P.r,s=sin(th),c=cos(th);
      return {pos:add(add(P.S,P.d,P.r*s),P.m,P.r*(1-c)),dir:norm(add({x:P.d.x*c,y:P.d.y*c,z:P.d.z*c},P.m,s))};
    }
    return {pos:add(P.E,P.U,u-P.L-P.arc),dir:P.U};
  }
  // The whole path from the end of the straight run keeps BODY clear (the straight run was checked).
  function pathClear(room,P){
    for(let u=max(0,P.L-1);u<=P.total+1e-9;u+=.1){const q=pathAt(P,u).pos;if(room.clear(q.x,q.y,q.z)<BODY+PAD)return false;}
    return true;
  }
  // The knock on a hit by a dive heading dir: KNOCK m/s along the dive's horizontal heading and KNOCK_UP
  // up. A near-vertical dive pushes away from the circle's centre. Against a wall (n: its outward normal,
  // hanging) the push into the wall bounces off it, so the body is thrown clear of the wall.
  function knock(dir,n,away){
    let hx=dir.x,hz=dir.z,l=hypot(hx,hz);
    if(l<.2){hx=away?away.x:0;hz=away?away.z:1;l=hypot(hx,hz)||1;}
    let kx=hx/l*KNOCK,kz=hz/l*KNOCK;
    if(n){const into=kx*n.x+kz*n.z;if(into<0){kx-=2*into*n.x;kz-=2*into*n.z;}}
    return {vx:kx,vy:KNOCK_UP,vz:kz};
  }
  // Turns unit vector v toward unit vector w by at most ang (rad).
  function turn(v,w,ang){
    const c=max(-1,min(1,dot(v,w))),a=acos(c);
    if(a<=ang||a<1e-6)return {...w};
    const k=ang/a,sa=sin(a),p=sin((1-k)*a)/sa,q=sin(k*a)/sa;
    return norm({x:v.x*p+w.x*q,y:v.y*p+w.y*q,z:v.z*p+w.z*q});
  }
  function grad(room,x,y,z){
    const h=.15,c=room.clear;
    return norm({x:c(x+h,y,z)-c(x-h,y,z),y:c(x,y+h,z)-c(x,y-h,z),z:c(x,y,z+h)-c(x,y,z-h)});
  }
  // One step of alien s. env: {player: feet {x,y,z}, room, busy: another alien is marking or diving}.
  // Returns the event of this step: 'mark' (the telegraph starts), 'dive', 'abort' (no clear line: back to
  // circling), 'pull' (the pull-up starts), 'hit', 'climb', 'circle' (back on the circle), or null.
  function step(s,dt,env){
    const room=env.room,pl=env.player;let ox=s.x,oy=s.y,oz=s.z;
    let ev=null;
    s.clock+=dt;s.t+=dt;
    const target=altFor(s.i,pl.y,room);
    s.alt+=max(-ALT_RATE*dt,min(ALT_RATE*dt,target-s.alt));
    const onCircle=k=>{
      s.a+=SPEED*k/room.R*dt;
      const q=circleAt(room,s.a,s.alt+BOB*sin(BOB_W*s.clock+s.i*1.7)),f=exp(-2.5*dt);
      s.off.x*=f;s.off.y*=f;s.off.z*=f;
      s.x=q.x+s.off.x;s.y=q.y+s.off.y;s.z=q.z+s.off.z;
    };
    if(s.mode==='circle'){
      onCircle(1);
      s.wait-=dt;
      if(s.wait<=0&&!env.busy){
        if(segClear(room,{x:s.x,y:s.y,z:s.z},aimAt(room,chest(pl)),BODY)){s.mode='mark';s.t=0;s.marks++;ev='mark';}
        else s.wait=RETRY;
      }
    }else if(s.mode==='mark'){
      onCircle(MARK_SLOW);
      if(s.t>=MARK-1e-9){
        const T=aimAt(room,chest(pl)),P=plan({x:s.x,y:s.y,z:s.z},T,room);
        if(P){Object.assign(s,{mode:'dive',plan:P,u:0,hit:false,t:0,target:T,dir:P.d});s.dives++;ev='dive';}
        else{s.mode='circle';s.wait=RETRY;s.t=0;ev='abort';}
      }
    }else if(s.mode==='dive'){
      const P=s.plan,was=s.u;
      s.u+=(s.u<P.L?DIVE:PULL)*dt;
      if(was<P.L&&s.u>=P.L)ev='pull';
      const q=pathAt(P,min(s.u,P.total));
      s.x=q.pos.x;s.y=q.pos.y;s.z=q.pos.z;s.dir=q.dir;
      if(!s.hit&&segDist({x:ox,y:oy,z:oz},q.pos,chest(pl))<=HIT_R){s.hit=true;s.hits++;ev='hit';}
      if(s.u>=P.total){s.mode='climb';s.t=0;if(!ev)ev='climb';}
    }else if(s.mode==='ride'){
      // Lassoed: along the planned glide (rideRules.plan); at its end the loop is shaken off.
      s.rt+=dt;
      const q=rideRules.at(s.ride,min(s.rt,rideRules.RIDE));
      s.x=q.x;s.y=q.y;s.z=q.z;s.dir=norm({x:q.vx,y:q.vy,z:q.vz});
      if(s.rt>=rideRules.RIDE-1e-9){s.mode='leave';s.rideEnd=s.rt;s.t=0;ev='shake';}
    }else if(s.mode==='leave'||s.mode==='away'){
      // Off up and out of sight, gone; RESPAWN s after the ride ended a new one glides down from high above.
      s.rt+=dt;
      if(s.mode==='leave'&&rideRules.leaveStep(s,room,dt)){s.mode='away';s.goneAt=s.rt;ev='gone';}
      if(rideRules.phase(s.rt,s.rideEnd,s.goneAt)==='back'){
        const q=circleAt(room,s.a,s.alt);
        Object.assign(s,{mode:'climb',x:q.x,y:room.top+rideRules.GONE,z:q.z,dir:{x:0,y:-1,z:0},t:0,ride:null,off:{x:0,y:0,z:0},hit:false});
        ox=s.x;oy=s.y;oz=s.z;ev='back';
      }
    }else if(s.mode==='climb'){
      s.a+=SPEED/room.R*dt;
      const goal=circleAt(room,s.a,s.alt);
      const to={x:goal.x-s.x,y:goal.y-s.y,z:goal.z-s.z},dist=hypot(to.x,to.y,to.z);
      let v=turn(s.dir,norm(to),TURN*dt);
      const ahead=add(s,v,1);
      const ca=room.clear(ahead.x,ahead.y,ahead.z);
      if(ca<1.2){const g=grad(room,ahead.x,ahead.y,ahead.z);v=norm(add(v,g,(1.2-ca)*3));}
      let nx=s.x+v.x*CLIMB*dt,ny=s.y+v.y*CLIMB*dt,nz=s.z+v.z*CLIMB*dt;
      if(room.clear(nx,ny,nz)<BODY){const g=grad(room,s.x,s.y,s.z);nx=s.x+g.x*CLIMB*dt;ny=s.y+g.y*CLIMB*dt;nz=s.z+g.z*CLIMB*dt;v=g;}
      s.x=nx;s.y=ny;s.z=nz;s.dir=v;
      if(dist<1.5){
        const q=circleAt(room,s.a,s.alt+BOB*sin(BOB_W*s.clock+s.i*1.7));
        s.off={x:s.x-q.x,y:s.y-q.y,z:s.z-q.z};
        s.mode='circle';s.wait=COOLDOWN;s.t=0;s.plan=null;ev='circle';
      }
    }
    s.vx=(s.x-ox)/dt;s.vy=(s.y-oy)/dt;s.vz=(s.z-oz)/dt;
    return ev;
  }
  // Lassoed: the alien s follows glide P (rideRules.plan) from now; its dive (and hit) is over.
  function ride(s,P){Object.assign(s,{mode:'ride',ride:P,rt:0,rideEnd:null,goneAt:null,t:0,plan:null,hit:true,target:null});s.rides=(s.rides||0)+1;}
  // Let go before the end: it flies off at once.
  function letGo(s){if(s.mode!=='ride')return false;s.mode='leave';s.rideEnd=s.rt;s.t=0;return true;}
  // Whether the loop can catch it: not while it is ridden, leaving or gone.
  const catchable=s=>s.mode==='circle'||s.mode==='mark'||s.mode==='dive'||s.mode==='climb';
  return {SPEED,ALTS,ALT_MIN,ALT_RATE,BOB,BOB_W,FIRST,STAGGER,COOLDOWN,MARK,MARK_SLOW,RETRY,DIVE,PULL,CLIMB,TURN,EXIT,
    HIT_R,CHEST,KNOCK,KNOCK_UP,BODY,SPAN,OVER,RADII,MAX:4,
    segDist,segClear,chest,aimAt,altFor,circleAt,fresh,plan,arcPlan,pathAt,pathClear,knock,turn,step,ride,letGo,catchable};
})();

// ---------- the game side (browser only) ----------
// scene, the player p, the combat system (unused but for symmetry) and the pick system. game.js calls
// update(dt) every step, draw(camera) before each frame, reset() on a restart and add() on N.
function skimmerSystem(scene,p,fight,pick,lv=world){
  const R=skimmerRules,{sin,cos,atan2,hypot,min,max,exp,PI,abs}=Math;
  const cfg=lv.skimmers,snd=typeof audio!=='undefined'?audio:{};
  const ray={origin:{x:0,y:0,z:0},direction:{x:0,y:0,z:0}},hitOut={};
  const room={cx:cfg.cx,cz:cfg.cz,R:cfg.R,top:cfg.top,clear:lv.clearance,
    ray(o,d){Object.assign(ray.origin,o);Object.assign(ray.direction,d);return lv.rayHit(ray,hitOut).dist;}};
  const list=[];let count=cfg.count;
  const fx={shake:0,flash:0,time:0};
  const stats={marks:0,dives:0,hits:0,aborts:0,maxSpeed:0,minClear:Infinity,knocks:[],tornGrips:0,log:[],
    catches:0,shakes:0,letGos:0,gone:0,back:0,rideHitsIgnored:0,paths:[]};
  // The ride (ride.js): the alien being ridden {i, s, a: the rope's anchor under its body, v: its velocity};
  // null when nobody rides. rideRoom: the box the glide keeps to. listeners: told 'shake' at the ride's end.
  const RR=rideRules;
  const rideRoom={cx:cfg.cx,cz:cfg.cz,half:lv.W,floor:lv.floorAt(cfg.cx,cfg.cz,cfg.top),top:cfg.top,clear:lv.clearance};
  let riding=null,seedBase=(Math.random()*1e9)>>>0;const listeners=[];
    // A hint line under the goal and a white flash for a hit, made here so the page needs no markup.
  let hint=null,flashEl=null;
  if(typeof document!=='undefined'&&document.createElement){
    hint=document.createElement('div');hint.id='skimHint';
    hint.style.cssText='position:fixed;top:calc(5vh + 26px);left:3.4vw;font:600 10px Arial,sans-serif;letter-spacing:.14em;color:#ffe6c2;text-shadow:0 2px 5px #000;text-transform:uppercase';
    document.querySelector('aside').appendChild(hint);
    flashEl=document.createElement('div');
    flashEl.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(#ffffff00 30%,#fff4e8);opacity:0';
    document.body.appendChild(flashEl);
  }
  function hud(){if(hint)hint.textContent='Skimmers '+list.length+'/'+R.MAX+' · N add one · R restart · lasso an alien to ride it · Space lets go';}

  // ---------- the model ----------
  // Local frame: +z forward, +x right, +y up; 3 m span. Spars per side: quadratic curves from the shoulder.
  const SH={x:.08,y:0,z:.15};
  const SPARS=[[{x:.7,y:.05,z:.55},{x:1.5,y:0,z:.05}],[{x:.75,y:.03,z:.02},{x:1.3,y:0,z:-.5}],[{x:.45,y:.02,z:-.38},{x:.75,y:0,z:-.95}],[{x:.04,y:0,z:-.3},{x:.02,y:0,z:-.72}]];
  const NI=6,NJ=3;
  // The flat layout: per side (s = 1 right, -1 left), per gap between spars, a grid of points; vein: 1 on a spar.
  const flat=[],veins=[],index=[];
  const bez=(c,t)=>{const a=SH,b=c[0],e=c[1],u=1-t;return {x:u*u*a.x+2*u*t*b.x+t*t*e.x,y:u*u*a.y+2*u*t*b.y+t*t*e.y,z:u*u*a.z+2*u*t*b.z+t*t*e.z};};
  for(const s of [1,-1])for(let g=0;g<3;g++){
    const base=flat.length;
    for(let i=0;i<=NI;i++)for(let j=0;j<=NJ;j++){
      const P=bez(SPARS[g],i/NI),Q=bez(SPARS[g+1],i/NI),k=j/NJ;
      let x=P.x+(Q.x-P.x)*k,y=P.y+(Q.y-P.y)*k,z=P.z+(Q.z-P.z)*k;
      // The scalloped trailing edge: the membrane between spar tips is drawn in toward the shoulder.
      const pull=.3*(i/NI)**2*sin(PI*k);
      x-=(x-SH.x)*pull;z-=(z-SH.z)*pull;
      flat.push({x:x*s,y,z,f:Math.abs(x)/1.5,j:k});
      veins.push(j===0||j===NJ&&g<2?1:0);
    }
    for(let i=0;i<NI;i++)for(let j=0;j<NJ;j++){
      const a=base+i*(NJ+1)+j,b=a+1,c=a+NJ+1,d=c+1;
      // Wound so the top faces up on both sides.
      if(s>0)index.push(a,c,b,b,c,d);else index.push(a,b,c,b,d,c);
    }
  }
  // The body: a slim spindle along the middle, with a raised hood over the eyes.
  const BODY=[[0,.03,.66],[0,.0,-.92],[.11,0,.15],[-.11,0,.15],[0,.12,.2],[0,-.09,.15],[0,.08,.48]];
  const bodyBase=flat.length;
  for(const [x,y,z] of BODY){flat.push({x,y,z,f:0,j:0,body:1});veins.push(.6);}
  {const H=bodyBase,T=H+1,Rr=H+2,Lf=H+3,Up=H+4,Dn=H+5,Hd=H+6;
    index.push(H,Rr,Hd,H,Hd,Lf,Hd,Rr,Up,Hd,Up,Lf,Up,Rr,T,Up,T,Lf,H,Dn,Rr,H,Lf,Dn,Dn,T,Rr,Dn,Lf,T);}
  // The eyes: five on the front of the hood.
  const EYES=[[0,.08,.62],[.05,.07,.58],[-.05,.07,.58],[.09,.05,.52],[-.09,.05,.52]];
  // glow/hot: the rope's aim cue (as a peg's: faint while aiming, bright and pulsing while whirling).
  const membrane=scene&&new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{glow:{value:0},hot:{value:0}},
    vertexShader:`attribute float vein;varying float v;varying float h;void main(){v=vein;h=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float glow,hot;varying float v;varying float h;void main(){
      vec3 top=vec3(.16,.13,.19),under=vec3(.66,.58,.54);
      vec3 c=gl_FrontFacing?top+vec3(.05,.04,.06)*clamp(h*4.,0.,1.):under;
      c*=1.-v*(gl_FrontFacing?.35:.45);
      c=mix(c,vec3(1.,.86,.45)*(.55+.45*hot),glow*.42);
      gl_FragColor=vec4(c,1.);}`});
  // The aim cue's outline: the membrane a little bigger, behind it, in the pegs' highlight colour.
  const outlineMat=scene&&new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{hot:{value:0},t:{value:0}},polygonOffset:true,polygonOffsetFactor:6,polygonOffsetUnits:6,
    vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float hot,t;void main(){vec3 c=mix(vec3(.95,.72,.32),vec3(1.,.97,.75),hot);gl_FragColor=vec4(c*(.85+.15*sin(t*12.)*hot),1.);}`});
  const eyeMat=scene&&new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{glow:{value:0},px:{value:2},fine:typeof shaders!=='undefined'&&shaders.uniforms.fine||{value:1}},
    vertexShader:`uniform float px,glow,fine;void main(){gl_PointSize=fine*px*(1.+glow*1.4);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float glow;void main(){gl_FragColor=vec4(mix(vec3(.55,1.,.8),vec3(1.,.35,.2),glow)*(1.+glow),1.);}`});
  // The mark's flare: a soft red-white glow around the head, pulsing.
  const flareTex=scene&&(()=>{
    const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');
    const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,240,220,1)');r.addColorStop(.25,'rgba(255,90,40,.8)');r.addColorStop(1,'rgba(255,40,0,0)');
    g.fillStyle=r;g.fillRect(0,0,32,32);const t=new THREE.CanvasTexture(c);return t;})();
  const shadowGeo=scene&&(()=>{
    const s=new THREE.Shape();const pts=[[0,.66],[1.5,.05],[1.3,-.5],[.75,-.95],[0,-.72],[-.75,-.95],[-1.3,-.5],[-1.5,.05]];
    s.moveTo(pts[0][0],pts[0][1]);for(const q of pts.slice(1))s.lineTo(q[0],q[1]);
    return new THREE.ShapeGeometry(s).rotateX(-PI/2).scale(1,1,-1);})();
  function makeArt(){
    if(!scene)return null;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(flat.length*3),3));
    geo.setAttribute('vein',new THREE.BufferAttribute(new Float32Array(veins),1));
    geo.setIndex(index);
    const group=new THREE.Group();group.rotation.order='YXZ';
    const mesh=new THREE.Mesh(geo,membrane.clone());mesh.frustumCulled=false;group.add(mesh);
    const outline=new THREE.Mesh(geo,outlineMat.clone());outline.frustumCulled=false;outline.scale.set(1.16,1.5,1.18);outline.visible=false;group.add(outline);
    const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(EYES.flat()),3));
    const eyes=new THREE.Points(eg,eyeMat.clone());eyes.frustumCulled=false;group.add(eyes);
    const flare=new THREE.Sprite(new THREE.SpriteMaterial({map:flareTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
    flare.position.set(0,.06,.6);flare.scale.setScalar(0);group.add(flare);
    // Two thin trailing filaments that ripple behind.
    const tails=[1,-1].map(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(8*3),3));
      const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0x1a1420}));l.frustumCulled=false;group.add(l);return l;});
    const shadow=new THREE.Mesh(shadowGeo,new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    shadow.frustumCulled=false;scene.add(shadow);scene.add(group);
    return {group,mesh,outline,geo,eyes,flare,tails,shadow,yaw:0,bank:0,pitch:0,tuck:0,flareK:0,lastYaw:null,aim:0};
  }
  function dropArt(a){if(!a)return;scene.remove(a.group);scene.remove(a.shadow);a.geo.dispose();a.mesh.material.dispose();a.outline.material.dispose();a.eyes.geometry.dispose();a.eyes.material.dispose();a.flare.material.dispose();for(const t of a.tails){t.geometry.dispose();t.material.dispose();}a.shadow.material.dispose();}
  // Sets the membrane's vertices for this frame: tuck (0 spread .. 1 swept back for the dive), the wing
  // dihedral and its slow flex, the bank flex (the high wing bends up), flare (the mark: wings raised),
  // and a flutter of the trailing edge at speed.
  function shape(a,s,time,speed){
    const pos=a.geo.attributes.position.array,tk=a.tuck,fl=a.flareK,bk=a.bank;
    const wave=sin(time*1.7+s.i)*.07,flut=min(1,speed/22);
    for(let n=0;n<flat.length;n++){
      const q=flat[n];let x=q.x,y=q.y,z=q.z;
      if(!q.body){
        const side=x>0?1:-1,f=q.f;
        x*=1-.55*tk;z-=tk*.75*f;
        const dih=.16+wave+.45*fl-.12*tk+side*bk*.35;
        y+=dih*f*f*1.5;
        y+=q.j>0&&q.j<1?.05*flut*sin(time*31+n*.7)*f:0;
      }
      pos[n*3]=x;pos[n*3+1]=y;pos[n*3+2]=z;
    }
    a.geo.attributes.position.needsUpdate=true;
    for(const [k,t] of a.tails.entries()){
      const arr=t.geometry.attributes.position.array,sx=k?-.05:.05;
      for(let m=0;m<8;m++){const u=m/7;arr[m*3]=sx*(1+u*2)+sin(time*6+u*5+k)*.09*u;arr[m*3+1]=sin(time*5+u*4+k*2)*.07*u;arr[m*3+2]=-.85-u*1.1*(1-.3*tk);}
      t.geometry.attributes.position.needsUpdate=true;
    }
  }

  // ---------- the aliens ----------
  function make(i,a){const s=R.fresh(i,room,p,a);return {s,art:makeArt()};}
  function build(n){
    while(list.length){dropArt(list.pop().art);}
    for(let i=0;i<n;i++)list.push(make(i));
    hud();
  }
  // N: one more, up to MAX, on the circle opposite the first.
  function addOne(){
    if(list.length>=R.MAX)return false;
    const i=list.length,a=list.length?list[0].s.a+PI*(i%2?1:.5)+i*.4:0;
    const o=make(i,a);o.s.wait=R.COOLDOWN*.75;list.push(o);count=list.length;hud();
    return true;
  }
  // For checks and recordings: exactly n aliens (0 allowed), fresh.
  function set(n){count=max(0,min(R.MAX,n|0));build(count);}
  function reset(){riding=null;build(count);fx.shake=fx.flash=0;if(snd.skimAir)snd.skimAir(0);}

  // Another alien is marking or diving, or one is being ridden: no new attack starts.
  const busy=()=>list.some(o=>o.s.mode==='mark'||o.s.mode==='dive'||o.s.mode==='ride');

  // ---------- the lasso (rope.js calls these) ----------
  // The aliens the loop can catch over the next dt: [{b0, b1}] by index (null: not catchable), from where
  // each is now along its velocity.
  function movers(dt){
    return list.map(({s})=>R.catchable(s)?{b0:{x:s.x,y:s.y,z:s.z},b1:{x:s.x+s.vx*dt,y:s.y+s.vy*dt,z:s.z+s.vz*dt}}:null);
  }
  // For the throw's prediction (the aim cue): copies of the aliens stepped along with the predicted flight,
  // as the real ones will move. Returns movers(t0, dt) for the flight.
  function predictor(){
    const ghosts=list.map(({s})=>R.catchable(s)?{...s,off:{...s.off},dir:{...s.dir}}:null);
    const penv={player:{x:p.x,y:p.y,z:p.z},room,busy:busy()},out=ghosts.map(()=>null);
    return (t0,dt)=>{
      for(let k=0;k<ghosts.length;k++){
        const g=ghosts[k];if(!g||!R.catchable(g)){out[k]=null;continue;}
        const b0={x:g.x,y:g.y,z:g.z};penv.busy=busy()&&g.mode==='circle';R.step(g,dt,penv);
        out[k]={b0,b1:{x:g.x,y:g.y,z:g.z}};
      }
      return out;
    };
  }
  // The loop caught alien i: it takes the body (hands {x,y,z,vx,vy,vz}, rope len0) on a glide. seed: the
  // glide's seed (a fresh one each catch in play). Other marks are called off. Returns the ride.
  function catchAlien(i,body,len0,seed){
    const o=list[i];if(!o||!R.catchable(o.s)||riding)return null;
    const s=o.s;
    const P=RR.plan(seed===undefined?(seedBase+stats.catches*1000003)>>>0:seed,{x:s.x,y:s.y,z:s.z,vx:s.vx,vy:s.vy,vz:s.vz},body,len0,rideRoom);
    R.ride(s,P);stats.catches++;
    stats.paths.push({seed:P.seed,tries:P.tries,ok:P.check.ok,why:P.check.why,climb:P.check.climb,minBody:P.check.minBody,swing:P.check.swing});
    if(stats.paths.length>50)stats.paths.shift();
    for(const q of list)if(q!==o&&q.s.mode==='mark'){q.s.mode='circle';q.s.wait=RR.GRACE;q.s.t=0;}
    riding={i,s,a:{x:s.x,y:s.y-.12,z:s.z},v:{x:s.vx,y:s.vy,z:s.vz}};
    stats.log.push({t:fx.time,ev:'catch',i});
    snd.skimScreech&&snd.skimScreech(.5);
    return riding;
  }
  // The ride is over (shaken off, or let go): the alien leaves; the others wait GRACE before a mark.
  function endRide(){
    if(!riding)return;
    riding=null;
    for(const o of list)if(o.s.mode==='circle')o.s.wait=max(o.s.wait,RR.GRACE);
  }
  // You let go early (Space, a switch, rock): the alien flies off at once.
  function letGo(){if(!riding)return false;R.letGo(riding.s);stats.letGos++;endRide();return true;}
  const env={player:p,room,busy:false};
  function hit(s){
    const hanging=pick.hanging,n=hanging?pick.state.n:null;
    const away={x:p.x-room.cx,z:p.z-room.cz};
    const k=R.knock(s.dir,n,away);
    if(hanging){pickRules.release(pick.state,'knock');pick.motion.slip=true;stats.tornGrips++;}
    p.vx=k.vx;p.vz=k.vz;p.vy=max(p.vy,0)+k.vy;p.ground=false;p.fling=true;p.grace=0;p.sliding=false;p.skid=false;
    stats.knocks.push({speed:hypot(k.vx,k.vy,k.vz),hanging,t:fx.time});if(stats.knocks.length>50)stats.knocks.shift();
    fx.shake=1;fx.flash=.55;
    snd.skimHit&&snd.skimHit();
  }
  function update(dt){
    fx.time+=dt;
    fx.shake=max(0,fx.shake-dt*2.2);fx.flash=max(0,fx.flash-dt*2.6);
    for(const o of list){
      env.busy=busy()&&o.s.mode==='circle';
      const ev=R.step(o.s,dt,env),s=o.s;
      if(riding&&riding.s===s&&s.mode==='ride'){riding.a.x=s.x;riding.a.y=s.y-.12;riding.a.z=s.z;riding.v.x=s.vx;riding.v.y=s.vy;riding.v.z=s.vz;}
      const sp=hypot(s.vx,s.vy,s.vz);
      if(s.mode==='dive'||s.mode==='climb'){
        stats.maxSpeed=max(stats.maxSpeed,sp);
        stats.minClear=min(stats.minClear,room.clear(s.x,s.y,s.z));
      }
      if(!ev)continue;
      stats.log.push({t:fx.time,ev,i:s.i});if(stats.log.length>300)stats.log.shift();
      if(ev==='mark'){stats.marks++;snd.skimScreech&&snd.skimScreech(R.MARK);}
      else if(ev==='dive'){stats.dives++;snd.skimDive&&snd.skimDive();}
      else if(ev==='abort')stats.aborts++;
      else if(ev==='hit'){if(riding)stats.rideHitsIgnored++;else{stats.hits++;hit(s);}}
      else if(ev==='shake'){stats.shakes++;const was=riding&&riding.s===s;if(was)endRide();if(was)for(const f of listeners)f('shake');snd.skimFlap&&snd.skimFlap();}
      else if(ev==='gone'){stats.gone++;}
      else if(ev==='back'){stats.back++;}
      else if(ev==='pull'){snd.skimFlap&&snd.skimFlap();}
    }
  }
  const tmp=new THREE.Vector3();
  function draw(camera){
    const time=fx.time;
    let near=Infinity,dive=0;
    for(const o of list){
      const s=o.s,a=o.art;if(!a)continue;
      a.group.visible=s.mode!=='away';
      if(s.mode==='away'){a.shadow.visible=false;continue;}
      // The rope's aim cue on this one: faint aiming, bright and pulsing whirling.
      a.outline.visible=a.aim>0;a.mesh.material.uniforms.glow.value=a.aim?(a.aim>1?.75+.25*sin(time*12):.45):0;
      a.mesh.material.uniforms.hot.value=a.outline.material.uniforms.hot.value=a.aim>1?1:0;a.outline.material.uniforms.t.value=time;
      const sp=hypot(s.vx,s.vy,s.vz),hs=hypot(s.vx,s.vz);
      // Heading from the velocity; while marking the nose tips toward the player's chest.
      let yaw=sp>.1?atan2(s.vx,s.vz):a.yaw,pitch=sp>.1?-atan2(s.vy,hs):0;
      const mk=s.mode==='mark'?min(1,s.t/.35):0;
      if(mk>0){
        const dx=p.x-s.x,dy=p.y+R.CHEST-s.y,dz=p.z-s.z;
        const ty=atan2(dx,dz),tp=-atan2(dy,hypot(dx,dz));
        let dyaw=ty-yaw;dyaw=atan2(sin(dyaw),cos(dyaw));
        yaw+=dyaw*mk*.85;pitch+=(tp-pitch)*mk*.7;
      }
      // Bank into the turn from the heading's rate of change.
      if(a.lastYaw!==null){
        let dy=yaw-a.lastYaw;dy=atan2(sin(dy),cos(dy));
        const w=dy/max(1/240,a.dt||1/60);
        const want=s.mode==='dive'?0:max(-1.1,min(1.1,Math.atan(hs*w/20.5)));
        a.bank+=(want-a.bank)*.12;
      }
      a.lastYaw=yaw;
      const tk=s.mode==='dive'?(s.u<s.plan.L?1:.55):s.mode==='climb'?.25:0;
      a.tuck+=(tk-a.tuck)*.25;
      a.flareK+=((s.mode==='mark'?1:0)-a.flareK)*.2;
      a.group.position.set(s.x,s.y,s.z);
      a.group.rotation.set(pitch,yaw,-a.bank);
      shape(a,s,time,sp);
      const glow=s.mode==='mark'?.6+.4*sin(s.t*28):s.mode==='dive'?.8:0;
      a.eyes.material.uniforms.glow.value=glow;
      a.flare.scale.setScalar(s.mode==='mark'?(2+.7*sin(s.t*28))*min(1,s.t/.2):s.mode==='dive'&&s.u<s.plan.L?.9:0);
      // The shadow on whatever lies under it, fainter the higher it flies.
      const f=lv.floorAt(s.x,s.z,s.y-.5);
      if(f>-Infinity){
        const h=s.y-f;
        a.shadow.visible=true;a.shadow.position.set(s.x,f+.03,s.z);a.shadow.rotation.y=yaw;
        a.shadow.scale.set(1-.5*a.tuck,1,1+.2*a.tuck);
        a.shadow.material.opacity=.38*max(.25,1-h/34);
      }else a.shadow.visible=false;
      const d=camera?tmp.set(s.x,s.y,s.z).distanceTo(camera.position):99;
      near=min(near,d);if(s.mode==='dive')dive=max(dive,1-min(1,d/12));
    }
    // A quiet airy sound for the nearest, louder and brighter in a dive close by.
    if(snd.skimAir)snd.skimAir(list.length?min(1,.35/(1+near/10)+dive*.8):0,dive);
    if(camera&&fx.shake>0){
      const k=fx.shake*fx.shake;
      camera.position.y+=k*.06*sin(time*83);camera.position.x+=k*.04*sin(time*61+1);
      camera.rotation.z+=k*.03*sin(time*57+2);camera.rotation.x+=k*.02*sin(time*71);
    }
    if(flashEl)flashEl.style.opacity=fx.flash.toFixed(3);
  }
  // Frame time for the bank (draw runs once a frame; update many times).
  let last=0;
  const drawTimed=camera=>{const dt=fx.time-last;last=fx.time;for(const o of list)if(o.art)o.art.dt=dt;draw(camera);};
  build(count);
  // The rope's aim cue: alien i (-1 none), hot (whirling).
  function aim(i,hot){list.forEach((o,k)=>{if(o.art)o.art.aim=k===i?(hot?2:1):0;});}
  return {list,stats,fx,room,update,draw:drawTimed,reset,add:addOne,set,movers,predictor,catchAlien,letGo,aim,rideRoom,
    get riding(){return riding;},onShake:f=>{listeners.push(f);},
    get count(){return list.length;},
    // For checks: each alien's state in brief.
    brief:()=>list.map(({s})=>({mode:s.mode,x:s.x,y:s.y,z:s.z,v:hypot(s.vx,s.vy,s.vz),t:s.t,wait:s.wait,alt:s.alt,marks:s.marks,dives:s.dives,hits:s.hits,target:s.target,d:s.plan?s.plan.d:null,rt:s.rt,rides:s.rides}))};
}
