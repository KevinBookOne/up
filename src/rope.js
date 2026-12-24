'use strict';
// The lasso rope (key 2). Hold left click to whirl the loop overhead; the
// longer the whirl, the further it flies (6 m to 18 m of rope over 1 s). Let go and the loop is thrown
// along the view, flying in an arc under gravity and trailing the rope from the hand. If its path passes
// over the end of a peg it drops over it and tightens: caught, and one rope from the stock is used. A miss
// costs nothing; the rope falls slack and is reeled back in. A caught rope stays on its peg for the rest of
// the run. Holding it on the ground the player walks about freely (the rope goes slack, or pays out);
// stepping off, the hands hold it where it is snug and the body swings on it as a pendulum bob on a real
// rope (taut only at its length). On the rope W/S/A/D push the swing the way they point from the view,
// Shift climbs, Ctrl (or C) lets down, Space lets go with the swing's speed and a small hop. At the top,
// a fresh Shift press mantles onto the peg. A peg holds 30 s of standing in all, creaks for its last 5 s,
// then snaps and takes its ropes with it.
const ropeRules = (() => {
  const {min,max,abs,hypot,sqrt,exp,ceil,acos,sin,cos}=Math;
  // CHARGE: whirl time to full charge (s); MIN/MAX: rope paid out at no charge / full charge (m), which is
  // also the most a caught rope can hang; SPEED_K: launch speed over sqrt(g*range), so the loop can reach
  // its full range up to about 60 deg up; GRAVITY as game.js (m/s²); STEP: the flight's fixed step (s);
  // CATCH: the loop drops over a peg whose end the path passes within this (m); REEL: reel-in after a miss
  // (s); FLIGHT_MAX: the longest flight (s).
  const CHARGE=1,MIN=6,MAX=18,SPEED_K=1.4,GRAVITY=20.5,STEP=1/120,CATCH=.6,REEL=.8,FLIGHT_MAX=3;
  // START: ropes in stock at the start; ROPE_MIN: the shortest rope left hanging (m).
  const START=3,ROPE_MIN=2;
  // HAND: the hands above the feet when holding the rope (m), the pendulum's bob; TOP: the shortest hold,
  // peg to hands (m): the top of the rope; CLIMB: climbing and letting-down speed (m/s) with the rope
  // loaded by the body's weight alone; climbing is slower under a heavier load (see climbRate); GRAB: how
  // near the rope must be to the body to grab it (m); GRAB_BELOW: rope within this of the peg (m) is too
  // high to grab.
  const HAND=1.95,TOP=.8,CLIMB=3,GRAB=.9,GRAB_BELOW=.6;
  // The swing. DRAG: air drag on the body (1/s, on the velocity): a free swing keeps about 97-98% of its
  // amplitude per swing. TAUT_W / TAUT_Z: the taut rope is a stiff, damped tie (natural frequency, rad/s,
  // and damping ratio): it takes up a catch over about 0.05-0.1 s instead of in one step, and gives about
  // 4 cm under a hard swing, never more than STRETCH (m), where it holds hard. It only ever pulls. PUSH: the keys' push across the rope (m/s²)
  // while it is taut, full when the body moves its way or is nearly still (PUSH_REST m/s), BRAKE times that
  // against the swing; the push is the key direction projected across the rope, so it fades to nothing
  // as the rope nears level (it cannot hold the body up). PUSH_CAP / PUSH_FADE: pushing adds no energy
  // past that of a PUSH_CAP swing, fading in over the PUSH_FADE before it (rad); none at all above the
  // peg. HOP: the upward speed Space adds as it lets go (m/s).
  const DRAG=.012,TAUT_W=40,TAUT_Z=.8,STRETCH=.25,PUSH=4,PUSH_REST=.5,BRAKE=.4,PUSH_CAP=70*Math.PI/180,PUSH_FADE=10*Math.PI/180,HOP=2.5,PLAIN={push:PUSH,brake:BRAKE,turn:0};
  // ROLL: the camera's roll into the swing (rad) at ROLL_SPEED (m/s) across the view and above.
  const ROLL=4*Math.PI/180,ROLL_SPEED=10;
  // BOUNCE: share of the speed into a wall sent back out of it; WALL_KEEP: share of the speed along the
  // wall kept in a bump; MANTLE: the climb onto the peg (s); PEG_TIME: standing a peg holds (s); PEG_WARN:
  // its creaking warning (s); PICKUP: horizontal reach for a coil (m); FOOT: the feet's footprint radius (m)
  // as the stone levels use it; SNAG: rock along the rope between the hands and SNAG metres short of the
  // peg lets go. Only the rope's own peg can be nearer the peg than that (it sticks 1.5 m out of a wall
  // of a box-shaped room), so the rope may slide over its own peg but never cut through other rock.
  // SLACK: how far rock may hold the body past the rope's full length before it lets go (m).
  const BOUNCE=.3,WALL_KEEP=.85,MANTLE=.4,PEG_TIME=30,PEG_WARN=5,PICKUP=.8,FOOT=.3,SNAG=1.6,SLACK=.05;
  const clamp01=x=>min(1,max(0,x));

  // ---------- the throw ----------
  // prof: an optional throw profile {MAX, SPEED_K} in place of the plain loop's (the counterweight sack's
  // heavier throw, sack.js; an upgraded throw also has its own MIN); without one, the plain loop.
  const charge=(held,full=CHARGE)=>clamp01(held/full);
  const range=(c,prof)=>{const lo=prof&&prof.MIN||MIN;return lo+((prof?prof.MAX:MAX)-lo)*clamp01(c);};
  const speed=(c,prof)=>(prof?prof.SPEED_K:SPEED_K)*sqrt(GRAVITY*range(c,prof));
  // The loop leaving o along d (any length) at charge c: position, velocity, origin, rope it may pay out.
  function launch(o,d,c,prof){
    const l=hypot(d.x,d.y,d.z)||1,v=speed(c,prof);
    return {x:o.x,y:o.y,z:o.z,ox:o.x,oy:o.y,oz:o.z,vx:d.x/l*v,vy:d.y/l*v,vz:d.z/l*v,range:range(c,prof),c:clamp01(c),t:0};
  }
  // The segment a..b's closest approach to point q: t (0..1 along it) and the distance.
  function nearest(ax,ay,az,bx,by,bz,q){
    const dx=bx-ax,dy=by-ay,dz=bz-az,l2=dx*dx+dy*dy+dz*dz;
    const t=l2>1e-18?clamp01(((q.x-ax)*dx+(q.y-ay)*dy+(q.z-az)*dz)/l2):0;
    return {t,d:hypot(q.x-ax-dx*t,q.y-ay-dy*t,q.z-az-dz*t)};
  }
  // Where along a..b (0..1) the loop leaves the sphere of radius r round o (a inside); 2 if it does not.
  function leaves(ax,ay,az,bx,by,bz,o,r){
    const dx=bx-ax,dy=by-ay,dz=bz-az,fx=ax-o.ox,fy=ay-o.oy,fz=az-o.oz;
    const A=dx*dx+dy*dy+dz*dz,B=fx*dx+fy*dy+fz*dz,C=fx*fx+fy*fy+fz*fz-r*r;
    if(A<1e-18)return C>=0?0:2;
    if(C>=0)return 0;
    const t=(-B+sqrt(B*B-A*C))/A;
    return t<=1?t:2;
  }
  // One fixed step of the loop L's flight. pegs: [{x,y,z}: a peg end's centre, gone: broken]; hit(a..b):
  // the fraction along the segment where it first meets rock (Infinity: none). Returns null while it
  // flies; {kind:'catch', peg} when the flown part of the step passes within CATCH of a peg end (the
  // nearest along it); {kind:'miss', why:'wall'|'range'|'time'} when it meets rock, runs out of rope or
  // flies too long. The real throw and the prediction both run this, so they always agree.
  // movers (optional, the gliding aliens): movers(t0, dt) -> [{b0, b1}] each alien at the start and end of
  // this step (null: not catchable); the loop's path and the alien's are swept together (rideRules.sweep),
  // and an alien met before any peg is {kind:'alien', alien: its index}.
  function flight(L,pegs,hit,dt=STEP,movers){
    const ax=L.x,ay=L.y,az=L.z;
    L.vy-=GRAVITY*dt;
    const bx=ax+L.vx*dt,by=ay+L.vy*dt,bz=az+L.vz*dt;
    L.t+=dt;
    let end=1,why='';
    const r=leaves(ax,ay,az,bx,by,bz,L,L.range);
    if(r<=1){end=r;why='range';}
    const w=hit(ax,ay,az,bx,by,bz);
    if(w<=end){end=max(0,w);why='wall';}
    if(!why&&L.t>=FLIGHT_MAX-1e-9)why='time';
    const ex=ax+(bx-ax)*end,ey=ay+(by-ay)*end,ez=az+(bz-az)*end;
    let best=-1,bt=Infinity;
    for(let i=0;i<pegs.length;i++){
      const g=pegs[i];if(g.gone)continue;
      const n=nearest(ax,ay,az,ex,ey,ez,g);
      if(n.d<=CATCH+1e-12&&n.t<bt){bt=n.t;best=i;}
    }
    if(movers){
      // Swept over the whole step's time; only the part flown before rock or the rope's end counts.
      const m=rideRules.sweep({x:ax,y:ay,z:az},{x:bx,y:by,z:bz},movers(L.t-dt,dt));
      if(m&&m.t<=end+1e-12&&(best<0||m.t<bt*end)){
        L.x=ax+(bx-ax)*m.t;L.y=ay+(by-ay)*m.t;L.z=az+(bz-az)*m.t;
        return {kind:'alien',peg:-1,alien:m.i,why:''};
      }
    }
    if(best>=0){
      L.x=ax+(ex-ax)*bt;L.y=ay+(ey-ay)*bt;L.z=az+(ez-az)*bt;
      return {kind:'catch',peg:best,why:''};
    }
    L.x=ex;L.y=ey;L.z=ez;
    return why?{kind:'miss',peg:-1,why}:null;
  }
  // What a throw from o along d at charge c (profile prof) would do: the same flight, run to its end.
  function predict(o,d,c,pegs,hit,prof,movers){
    const L=launch(o,d,c,prof),n=ceil(FLIGHT_MAX/STEP)+2;
    for(let i=0;i<n;i++){const r=flight(L,pegs,hit,STEP,movers);if(r)return r;}
    return {kind:'miss',peg:-1,why:'time'};
  }
  // hit(a..b) for flight from a level's rayDistance(ray) (metres to rock along a unit ray, 85: none).
  function hitter(rayDistance){
    const ray={origin:{x:0,y:0,z:0},direction:{x:0,y:0,z:0}};
    return (ax,ay,az,bx,by,bz)=>{
      const dx=bx-ax,dy=by-ay,dz=bz-az,l=hypot(dx,dy,dz);
      if(l<1e-9)return Infinity;
      ray.origin.x=ax;ray.origin.y=ay;ray.origin.z=az;
      ray.direction.x=dx/l;ray.direction.y=dy/l;ray.direction.z=dz/l;
      const d=rayDistance(ray);
      return d>=85?Infinity:d/l;
    };
  }
  // The rope left hanging: peg to the hands at the catch, kept between ROPE_MIN and full (MAX unless upgraded).
  const ropeLength=(a,h,full=MAX)=>min(full,max(ROPE_MIN,hypot(h.x-a.x,h.y-a.y,h.z-a.z)));

  // ---------- the swing ----------
  // Grabbing the rope with the hands at h, anchored at a: the velocity v without its part along the rope.
  function grab(v,h,a){
    const dx=h.x-a.x,dy=h.y-a.y,dz=h.z-a.z,d=hypot(dx,dy,dz);
    if(d<1e-9)return {x:v.x,y:v.y,z:v.z};
    const ux=dx/d,uy=dy/d,uz=dz/d,al=v.x*ux+v.y*uy+v.z*uz;
    return {x:v.x-al*ux,y:v.y-al*uy,z:v.z-al*uz};
  }
  // Moves the bob b (hands {x,y,z,vx,vy,vz,len}) along the rope to nl from the peg a, keeping its angular
  // momentum about the peg: the speed across the rope scales by old/new distance.
  function shorten(b,a,nl){
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dy,dz);
    if(d<1e-9){b.len=nl;return b;}
    const ux=dx/d,uy=dy/d,uz=dz/d,vr=b.vx*ux+b.vy*uy+b.vz*uz,k=d/nl;
    b.vx=(b.vx-vr*ux)*k+vr*ux;b.vy=(b.vy-vr*uy)*k+vr*uy;b.vz=(b.vz-vr*uz)*k+vr*uz;
    b.x=a.x+ux*nl;b.y=a.y+uy*nl;b.z=a.z+uz*nl;b.len=nl;
    return b;
  }
  // How fast the hands can climb at load T (the rope's tension per unit mass, m/s²): CLIMB at the body's
  // weight or less, (g/T)² of it above, so a hard swing slows the climb and the climb cannot pump endless
  // energy in (the work it does is the tension times the rope taken in).
  const climbRate=T=>CLIMB*(T<=GRAVITY?1:(GRAVITY/T)**2);
  // The tension per unit mass the taut rope from a carries for the bob b: centripetal plus gravity along it.
  function load(b,a){
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dy,dz);
    if(d<1e-9)return 0;
    const ux=dx/d,uy=dy/d,uz=dz/d,vr=b.vx*ux+b.vy*uy+b.vz*uz,v2=b.vx*b.vx+b.vy*b.vy+b.vz*b.vz-vr*vr;
    return max(0,v2/d-GRAVITY*uy);
  }
  // One step of the bob b on the rope from peg a. inp: {climb: 1 up, -1 down, 0; push: {x,z} the keys'
  // horizontal direction in the world (length up to 1, see pushDir); ropeLen: the whole rope}. A rope,
  // not a rod: inside its length the body moves freely (a projectile with a little drag); at its length
  // the tie (TAUT_W) pulls only along the rope, taking out the speed outward along it over a few steps
  // and leaving the speed across it alone. Climbing first takes up any slack, then moves along the rope
  // (shorten, keeping the angular momentum) at climbRate of the load (letting down is always CLIMB). The
  // push acts only while taut (see the constants). Semi-implicit Euler: it never adds energy.
  // inp.steer (the rope stick's: stickRules.STEER): {push, brake: times push against the swing, turn: how fast (1/s) the speed across
  // the way the keys point goes, so that they turn the swing}; none: PUSH, BRAKE, and no turning.
  function swing(b,a,inp,dt){
    let dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dy,dz);
    const climb=inp.climb||0,ropeLen=inp.ropeLen;
    if(climb){
      if(climb>0&&d<b.len)b.len=max(TOP,min(b.len,d));
      const taut=d>=b.len-1e-6,rate=climb>0&&taut?climbRate(load(b,a)):CLIMB;
      const nl=min(ropeLen,max(TOP,b.len-climb*rate*dt));
      if(nl!==b.len){if(d>=b.len-1e-6&&d>1e-9)shorten(b,a,nl);else b.len=nl;}
      dx=b.x-a.x;dy=b.y-a.y;dz=b.z-a.z;d=hypot(dx,dy,dz);
    }
    b.vy-=GRAVITY*dt;
    const P=inp.push;
    if(P&&(P.x||P.z)&&d>=b.len-.02&&d>1e-9&&dy<0){
      const ux=dx/d,uy=dy/d,uz=dz/d,pu=P.x*ux+P.z*uz;
      const px=P.x-pu*ux,py=-pu*uy,pz=P.z-pu*uz,pl=hypot(px,py,pz);
      if(pl>1e-9){
        const along=(b.vx*px+b.vy*py+b.vz*pz)/pl,adds=along>=-PUSH_REST;
        const T=inp.steer||PLAIN,k=T.push*(adds?pushRoom(b,a):T.brake)*dt;
        b.vx+=px*k;b.vy+=py*k;b.vz+=pz*k;
        if(T.turn){
          const sx=(uy*pz-uz*py)/pl,sy=(uz*px-ux*pz)/pl,sz=(ux*py-uy*px)/pl,s=(b.vx*sx+b.vy*sy+b.vz*sz)*(1-exp(-T.turn*dt));
          b.vx-=s*sx;b.vy-=s*sy;b.vz-=s*sz;
        }
      }
    }
    const e=exp(-DRAG*dt);b.vx*=e;b.vy*=e;b.vz*=e;
    tie(b,a,d,dt);
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    hold(b,a);
    return b;
  }
  // The taut rope's pull for one step (d: the bob's distance from the peg): a stiff damped spring on the
  // stretch at the end of the step (implicit, so it catches a fast fall without overshooting), that only
  // acts when the rope would be stretched by then and only pulls inward.
  function tie(b,a,d,dt){
    if(d<1e-9)return;
    const s=d-b.len,ux=(b.x-a.x)/d,uy=(b.y-a.y)/d,uz=(b.z-a.z)/d,vr=b.vx*ux+b.vy*uy+b.vz*uz;
    if(s+vr*dt<=0)return;
    const K=TAUT_W*TAUT_W,C=2*TAUT_Z*TAUT_W,vn=(vr-K*s*dt)/(1+C*dt+K*dt*dt);
    if(vn<vr){const k=vn-vr;b.vx+=k*ux;b.vy+=k*uy;b.vz+=k*uz;}
  }
  // Past STRETCH the rope holds hard: back onto len+STRETCH, the speed outward along it dropped.
  function hold(b,a){
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dy,dz),L=b.len+STRETCH;
    if(d<=L||d<1e-9)return false;
    const ux=dx/d,uy=dy/d,uz=dz/d;
    b.x=a.x+ux*L;b.y=a.y+uy*L;b.z=a.z+uz*L;
    const vr=b.vx*ux+b.vy*uy+b.vz*uz;
    if(vr>0){b.vx-=vr*ux;b.vy-=vr*uy;b.vz-=vr*uz;}
    return true;
  }
  // How much of the push may still add energy (0..1): the swing's energy above the bottom of the rope,
  // as the amplitude of a swing with that energy, against PUSH_CAP.
  function pushRoom(b,a){
    const e=.5*(b.vx*b.vx+b.vy*b.vy+b.vz*b.vz)+GRAVITY*(b.y-(a.y-b.len)),c=1-e/(GRAVITY*b.len);
    const th=c<=-1?Math.PI:acos(min(1,c));
    return clamp01((PUSH_CAP-th)/PUSH_FADE);
  }
  // Back onto the rope if past its length; the speed outward along it is dropped. True if it was taut.
  function constrain(b,a){
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dy,dz);
    if(d<=b.len||d<1e-9)return false;
    const ux=dx/d,uy=dy/d,uz=dz/d;
    b.x=a.x+ux*b.len;b.y=a.y+uy*b.len;b.z=a.z+uz*b.len;
    const vr=b.vx*ux+b.vy*uy+b.vz*uz;
    if(vr>0){b.vx-=vr*ux;b.vy-=vr*uy;b.vz-=vr*uz;}
    return true;
  }
  // The push direction in the world for the keys (fwd: W 1, S -1; right: D 1, A -1) at view yaw: W the
  // way the view faces, flat; a diagonal is no stronger than one key.
  function pushDir(fwd,right,yaw){
    const x=right*cos(yaw)-fwd*sin(yaw),z=-fwd*cos(yaw)-right*sin(yaw),n=max(1,hypot(x,z));
    return {x:x/n,z:z/n};
  }
  // On the ground, holding: the held length after dt. Walking never meets the rope: toward the peg it
  // goes slack (the length stays), away from it the rope pays out, up to full. climb (Shift 1, Ctrl -1):
  // Shift takes in the slack and then shortens at CLIMB (the rope then pulls the body: see move/leash);
  // Ctrl lets out at CLIMB.
  function walkLen(len,d,climb,dt,full=MAX){
    if(climb>0)return max(TOP,min(len,d)-CLIMB*dt);
    if(climb<0)return min(full,len+CLIMB*dt);
    return min(full,max(len,d));
  }
  // The feet leave the ground: the hands hold the rope where it is snug (d from the peg), so a step off
  // a ledge swings at once instead of dropping the slack first.
  const takeoff=(len,d)=>min(len,d);
  // Letting go: the swing's velocity, with HOP added upward for Space ('jump'); unchanged otherwise.
  const letGo=(v,why)=>({x:v.x,y:v.y+(why==='jump'?HOP:0),z:v.z});
  // The keys while holding a rope (k: w,a,s,d,shift,ctrl,c as 0/1; hanging: off the ground on it). Shift
  // climbs, Ctrl or C let down; W/S/A/D push. None of them slides or crouches while holding; Shift may
  // tap the sprint only on the ground.
  function ropeKeys(k,hanging){
    return {fwd:(k.w?1:0)-(k.s?1:0),right:(k.d?1:0)-(k.a?1:0),climb:(k.shift?1:0)-(k.ctrl||k.c?1:0),
      sprint:!hanging,slide:false,crouch:false};
  }
  // The camera's roll on the rope: into the speed across the view (v world velocity, yaw the view).
  function swingRoll(v,yaw){
    const across=v.x*cos(yaw)-v.z*sin(yaw);
    return -max(-1,min(1,across/ROLL_SPEED))*ROLL;
  }
  // A bump: v loses its part into the wall (n: the wall's outward normal, horizontal) and BOUNCE of it
  // comes back out; the part along the wall keeps WALL_KEEP. Unchanged when moving away from the wall.
  function bump(v,n){
    const into=v.x*n.x+v.z*n.z;
    if(into>=0)return v;
    const tx=v.x-into*n.x,tz=v.z-into*n.z;
    v.x=tx*WALL_KEEP-into*BOUNCE*n.x;v.z=tz*WALL_KEEP-into*BOUNCE*n.z;v.y*=WALL_KEEP;
    return v;
  }
  // The mantle: at the top of the rope (len at TOP), taut (dist the hands' distance to the peg), on a
  // fresh W press.
  const canMantle=(len,pressed,dist)=>!!pressed&&len<=TOP+1e-6&&dist>=len-.3;
  // The feet t seconds into the mantle from from to peg.stand, round the peg's end through peg.over (just
  // past the end, above the top). Going up: straight out from under the end to below over, up in front of
  // the end to over, in over the top to the stand point. Going down (to a rope's top below): the reverse.
  // The body never cuts the peg's corner. Eased over the whole path, at an even pace along it.
  function mantleAt(from,peg,t){
    const o=peg.over,to=peg.stand,up=to.y>=from.y;
    const w=[from,up?{x:o.x,y:from.y,z:o.z}:o,up?o:{x:o.x,y:to.y,z:o.z},to];
    const k=clamp01(t/MANTLE),e=k*k*(3-2*k),len=[];let total=0;
    for(let i=0;i<3;i++){const l=hypot(w[i+1].x-w[i].x,w[i+1].y-w[i].y,w[i+1].z-w[i].z);len.push(l);total+=l;}
    let d=e*total;
    for(let i=0;i<3;i++){
      if(d<=len[i]||i===2){const f=len[i]>1e-9?min(1,d/len[i]):1,a=w[i],b=w[i+1];
        return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f};}
      d-=len[i];
    }
  }

  // ---------- pegs, stock, pickups, grabbing ----------
  // The rope's length after rock held the hands d from the peg: fed out to d (never past full), or -1 to let
  // go when d is past the full length by more than SLACK.
  const feed=(len,d,full)=>d>full+SLACK?-1:max(len,min(full,d));
  // The snag rule: rock on the line from the hands h to the peg a, more than SNAG short of the peg.
  // rayDistance(ray): metres to rock along a unit ray. Holding, this lets go; at a catch, the rope is
  // left hanging on its peg and the thrower is not tied to it (standing on a peg and catching a lower
  // one: the line would run through the peg underfoot).
  const snagRay={origin:{x:0,y:0,z:0},direction:{x:0,y:0,z:0}};
  function snagged(h,a,rayDistance){
    const dx=a.x-h.x,dy=a.y-h.y,dz=a.z-h.z,d=hypot(dx,dy,dz);
    if(d<=SNAG+.05)return false;
    const r=snagRay;r.origin.x=h.x;r.origin.y=h.y;r.origin.z=h.z;r.direction.x=dx/d;r.direction.y=dy/d;r.direction.z=dz/d;
    return rayDistance(r)<d-SNAG;
  }
  const freshPeg=()=>({left:PEG_TIME,warned:false,gone:false});
  // Standing on peg g for dt: 'warn' on the step its last PEG_WARN seconds start, 'snap' when it runs out
  // (then it is gone), else null.
  function wear(g,dt){
    if(g.gone)return null;
    g.left-=dt;
    if(g.left<=1e-9){g.left=0;g.gone=true;return 'snap';}
    if(!g.warned&&g.left<=PEG_WARN+1e-9){g.warned=true;return 'warn';}
    return null;
  }
  const warning=g=>!g.gone&&g.left<=PEG_WARN+1e-9;
  // The peg p stands on (feet on its top, within the footprint, on the ground), or -1.
  function onPeg(p,pegs){
    if(!p.ground)return -1;
    for(let i=0;i<pegs.length;i++){
      const g=pegs[i];if(g.gone||abs(p.y-g.y1)>.02)continue;
      const x=max(g.x0,min(g.x1,p.x)),z=max(g.z0,min(g.z1,p.z));
      if((p.x-x)**2+(p.z-z)**2<=FOOT*FOOT+1e-9)return i;
    }
    return -1;
  }
  // start: the level's own stock at the start, else START.
  const fresh=(start=START)=>({stock:start,mode:'ready',held:0,reel:0});
  const canThrow=s=>s.stock>0&&s.mode==='ready';
  function use(s){if(s.stock<=0)return false;s.stock--;return true;}
  const pickup=s=>{s.stock++;return s;};
  // Feet near enough a coil to take it.
  const reach=(f,c)=>hypot(f.x-c.x,f.z-c.z)<=PICKUP&&f.y>=c.y-.3&&f.y<=c.y+1.2;
  // The nearest grabbable point of a rope (pts: [x,y,z] nodes from the peg down) to the body standing at
  // feet f, or null: within GRAB of the body's axis (feet+0.2 to the hands), at least GRAB_BELOW down the
  // rope from the peg. {d, s: rope length from the peg to there, x, y, z}.
  function grabPoint(f,pts){
    const y0=f.y+.2,y1=f.y+HAND;
    let best=null,s=0;
    for(let i=0;i+1<pts.length;i++){
      const a=pts[i],b=pts[i+1],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      // Sample the segment finely enough; segments are well under a metre.
      const n=max(1,ceil(l/.1));
      for(let j=0;j<=n;j++){
        const t=j/n,sj=s+l*t;
        if(sj<GRAB_BELOW-1e-9)continue;
        const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;
        const cy=max(y0,min(y1,y)),d=hypot(x-f.x,y-cy,z-f.z);
        if(d<=GRAB+1e-9&&(!best||d<best.d))best={d,s:sj,x,y,z};
      }
      s+=l;
    }
    return best;
  }
  return {CHARGE,MIN,MAX,SPEED_K,GRAVITY,STEP,CATCH,REEL,FLIGHT_MAX,START,ROPE_MIN,HAND,TOP,CLIMB,GRAB,GRAB_BELOW,
    DRAG,TAUT_W,TAUT_Z,STRETCH,PUSH,PUSH_REST,BRAKE,PUSH_CAP,PUSH_FADE,HOP,ROLL,ROLL_SPEED,BOUNCE,WALL_KEEP,MANTLE,PEG_TIME,PEG_WARN,PICKUP,FOOT,SNAG,SLACK,
    charge,range,speed,launch,nearest,flight,predict,hitter,ropeLength,grab,shorten,climbRate,load,swing,tie,hold,pushRoom,constrain,
    pushDir,walkLen,takeoff,letGo,ropeKeys,swingRoll,bump,canMantle,mantleAt,
    feed,snagged,freshPeg,wear,warning,onPeg,fresh,canThrow,use,pickup,reach,grabPoint};
})();

// The rope in the game. scene may be null (then nothing is drawn). game.js calls move(dt) from its
// movement step while holding (on the rope or mantling), jump() on Space, halt() on pause, update(dt)
// every step and draw(camera) before each frame; the combat trigger calls click(down) while the rope is
// in hand. pick: the pickaxe system, whose climb clock the rope's catches start too. keys: held key codes.
// Where there are any (setSky) the loop also catches the gliding aliens (skimmer.js, ride.js): see "riding an alien".
// state: the rules' state (stock, mode: 'ready' | 'whirl' | 'fly' | 'reel' | 'hold' | 'mantle'), plus
// ropes (each caught rope: peg, anchor, length, lost; a rope thrown with the counterweight sack also has
// sack: see "the counterweight sack" below), pegs (each peg's wear: left, gone), coils (still lying there),
// len (the held length), on (the peg stood on, -1), aim (the peg the throw would catch), weighted (the
// whirl or flight under way carries the sack), stats.
function ropeSystem(scene,player,fight,pick,keys){
  const R=ropeRules,{sin,cos,min,max,abs,hypot,exp,random,floor,PI}=Math,V=THREE.Vector3;
  const P=world.pegs,rock=R.hitter(world.rayDistance),NODES=20,ITER=8,EYE=1.68;
  // The ropes in stock at the start: the level's own, else ropeRules.START.
  const START=typeof world.ropeStart==='number'?world.ropeStart:R.START;
  // The rope's upgrade (upgrades.js): more ropes in stock (state.given: how many of them are already counted in) and
  // a longer throw, reach times: the rope's full length and the throw's profile (weighted: with the sack on it).
  const extra=()=>upgrades.val('rope','ropes',0),reach=()=>upgrades.val('rope','throw',1),full=()=>R.MAX*reach();
  function profile(w){
    const k=reach(),q=w?SR.THROW:R;
    return k===1?(w?q:undefined):{MIN:R.MIN*k,MAX:q.MAX*k,SPEED_K:q.SPEED_K};
  }
  // The flight's hit: rock, or a bottle standing in the loop's path (loot.js), whichever comes first along
  // the step; lootHit: the bottle the last call found first, -1 if rock or nothing. The throw and its
  // prediction (the peg outline) both use it, so they agree.
  let loot=null,lootHit=-1;
  const hit=(ax,ay,az,bx,by,bz)=>{
    const w=rock(ax,ay,az,bx,by,bz);lootHit=-1;
    if(!loot)return w;
    const l=loot.loopFraction(ax,ay,az,bx,by,bz);
    if(l.t<w){lootHit=l.i;return l.t;}
    return w;
  };
  // Peg ends for the flight and peg boxes for standing, each with its gone flag.
  const ends=P.map(g=>({x:g.end.x,y:g.end.y,z:g.end.z,gone:false}));
  const boxes=P.map(g=>({x0:g.x0,x1:g.x1,y0:g.y0,y1:g.y1,z0:g.z0,z1:g.z1,gone:false}));
  const freshStats=()=>({thrown:0,caught:0,missed:0,pickups:0,grabs:0,snaps:0,lost:0,bumps:0,snags:0,hung:0,
    weighted:0,sackCatches:0,rides:0,tosses:0,blocked:0,landed:0,jams:0});
  const state=Object.assign(R.fresh(START+extra()),{given:extra(),ropes:[],pegs:P.map(()=>R.freshPeg()),coils:world.coils.map(()=>true),
    len:0,on:-1,aim:-1,aimHot:false,canGrab:false,hold:null,loop:null,mantle:null,weighted:false,stats:freshStats()});
  // Events and pose inputs for the first-person model, one-shot flags cleared by the combat render.
  const motion={mode:'ready',charge:0,spin:0,climb:0,stock:START,thrown:false,caught:false,dry:false,grabbed:false,reel:0};
  const eye=new V(),dir=new V(),euler=new THREE.Euler(0,0,0,'YXZ'),grip=new V(),gripOk={v:false},mv={x:0,z:0,nx:0,nz:0,hit:false};
  // shiftTap: a fresh Shift press (the mantle); turn: the creak at the swing's turnaround (last speed,
  // whether it was slowing, the fastest since the last creak).
  let shiftTap=false,snag=0,creak=0,pegCreak=0,whoosh=0,clock=0,grabClock=0,hudKey='';
  const turn={sp:0,slowing:false,peak:0};
  const $=id=>typeof document!=='undefined'?document.getElementById(id):null;
  function look(){
    const p=player;
    eye.set(p.x,p.y+(p.eye||EYE),p.z);
    dir.set(0,0,-1).applyEuler(euler.set(p.pitch,p.yaw,0));
  }
  const hands=()=>({x:player.x,y:player.y+R.HAND,z:player.z});

  // ---------- rope chains (the drawn rope) ----------
  // A chain of n nodes, Verlet with stretch-only links (a rope sags but does not stretch), ITER passes.
  function chain(n){return {n,p:new Float32Array(n*3),q:new Float32Array(n*3),rest:new Float32Array(n-1)};}
  function lay(c,ax,ay,az,bx,by,bz){
    for(let i=0;i<c.n;i++){const t=i/(c.n-1),j=i*3;c.p[j]=c.q[j]=ax+(bx-ax)*t;c.p[j+1]=c.q[j+1]=ay+(by-ay)*t;c.p[j+2]=c.q[j+2]=az+(bz-az)*t;}
  }
  const pin=(c,i,x,y,z)=>{const j=i*3;c.p[j]=x;c.p[j+1]=y;c.p[j+2]=z;};
  // One step: inertia with damping, gravity, a gentle breeze (wind: m/s²), the links, the floor and walls.
  // pins: [[node, x, y, z], ...] held every pass.
  function simulate(c,dt,pins,wind=0,phase=0){
    const g=R.GRAVITY*dt*dt,damp=.985,WX=(world.WX||world.W)-.03,WZ=(world.WZ||world.W)-.03,wx=wind*sin(clock*.7+phase)*dt*dt,wz=wind*cos(clock*.53+phase*1.7)*dt*dt;
    for(let i=0;i<c.n;i++){
      const j=i*3;
      for(let k=0;k<3;k++){const v=(c.p[j+k]-c.q[j+k])*damp;c.q[j+k]=c.p[j+k];c.p[j+k]+=v;}
      c.p[j+1]-=g;c.p[j]+=wx*i/c.n;c.p[j+2]+=wz*i/c.n;
    }
    for(let it=0;it<ITER;it++){
      for(const [i,x,y,z] of pins)pin(c,i,x,y,z);
      for(let i=0;i<c.n-1;i++){
        const a=i*3,b=a+3,dx=c.p[b]-c.p[a],dy=c.p[b+1]-c.p[a+1],dz=c.p[b+2]-c.p[a+2],d=hypot(dx,dy,dz),r=c.rest[i];
        if(d<=r||d<1e-9)continue;
        const f=(d-r)/d*.5;
        c.p[a]+=dx*f;c.p[a+1]+=dy*f;c.p[a+2]+=dz*f;c.p[b]-=dx*f;c.p[b+1]-=dy*f;c.p[b+2]-=dz*f;
      }
      for(let i=0;i<c.n;i++){
        const j=i*3;
        if(c.p[j+1]<.03)c.p[j+1]=.03;
        if(c.p[j]>WX)c.p[j]=WX;else if(c.p[j]<-WX)c.p[j]=-WX;
        if(c.p[j+2]>WZ)c.p[j+2]=WZ;else if(c.p[j+2]<-WZ&&!(world.OPEN&&abs(c.p[j])<world.OPEN&&c.p[j+1]>world.SILL))c.p[j+2]=-WZ;
      }
    }
    for(const [i,x,y,z] of pins)pin(c,i,x,y,z);
  }
  const nodes=c=>{const out=[];for(let i=0;i<c.n;i++)out.push([c.p[i*3],c.p[i*3+1],c.p[i*3+2]]);return out;};
  // A caught rope's chain: node 0 at the anchor. Uniform links over its length, or, while held, links
  // that put node k (the hands) at the held length with the rest of the rope hanging below.
  // A sack rope is drawn from where it leaves the peg (r.pin), ext metres from its anchor.
  function restRope(r){
    if(state.hold!==r&&r.sack&&r.sack.phase==='rest')sackSide(r);
    const c=r.chain,n=c.n,ext=r.ext||0;
    if(state.hold===r){
      const k=Math.round(min(n-2,max(1,state.len/r.length*(n-1))));
      r.k=k;
      for(let i=0;i<n-1;i++)c.rest[i]=i<k?(state.len+ext)/k:max(.02,(r.length-state.len)/(n-1-k));
    }else c.rest.fill((r.length+ext)/(n-1));
  }

  // ---------- throwing ----------
  function aimNow(c){look();return R.predict(eye,dir,c,ends,hit,profile(weighted()),sky?sky.predictor():undefined);}
  function click(down){
    if(!down){if(state.mode==='whirl')throwLoop();return;}
    if(state.mode!=='ready'||sack&&sack.state.busy>0)return;
    const r=ropeBelow();
    if(r&&startDescend(r))return;
    const g=nearestGrab();
    if(g){grabRope(g.rope,g.point);return;}
    if(R.canThrow(state)){state.mode='whirl';state.held=0;whoosh=0;motion.spin=0;state.weighted=weighted();return;}
    if(state.stock<=0){motion.dry=true;audio.ropeDry&&audio.ropeDry();}
  }
  function throwLoop(){
    const w=state.weighted,prof=profile(w),c=w?SR.charge(state.held):R.charge(state.held);look();
    const L=R.launch(eye,dir,c,prof),ch=chain(NODES);
    lay(ch,grip.x,grip.y,grip.z,eye.x,eye.y,eye.z);
    state.loop={L,chain:ch,acc:0,result:null,predicted:R.predict(eye,dir,c,ends,hit,prof,sky?sky.predictor():undefined),from:{x:eye.x,y:eye.y,z:eye.z},c,weighted:w,at:{x:L.x,y:L.y,z:L.z}};
    state.mode='fly';state.charge=c;state.stats.thrown++;if(w)state.stats.weighted++;
    motion.thrown=true;audio.ropeThrow&&audio.ropeThrow(c);
  }
  function caught(peg){
    const lp=state.loop,g=P[peg],a=g.anchor,h=hands();
    const length=R.ropeLength(a,h,full());
    R.use(state);state.stats.caught++;
    // The flying chain, turned round so node 0 is at the anchor.
    const c=chain(NODES),f=lp.chain;
    for(let i=0;i<NODES;i++){const j=(NODES-1-i)*3,k=i*3;for(let m=0;m<3;m++){c.p[k+m]=f.p[j+m];c.q[k+m]=f.q[j+m];}}
    const r={peg,a,length,chain:c,lost:false,fall:0,k:NODES-1,phase:random()*6.28,born:clock};
    state.ropes.push(r);state.loop=null;
    motion.caught=true;audio.ropeCatch&&audio.ropeCatch();
    // A rope whose line to the hands runs through rock (thrown down from a peg at a lower one): it stays
    // hanging on its peg, ready to grab later, and the thrower is not tied to it.
    if(R.snagged(h,a,world.rayDistance)){state.mode='ready';restRope(r);state.stats.hung++;return;}
    const d=hypot(h.x-a.x,h.y-a.y,h.z-a.z);
    startHold(r,max(R.TOP,min(length,d)));
    const cl=pick&&pick.state.climb;
    if(cl&&!cl.running)Object.assign(cl,{time:0,running:true,top:false});
  }
  function missed(why){
    const lp=state.loop;state.stats.missed++;
    state.mode='reel';state.reel=R.REEL;lp.why=why;
    lp.tip={x:lp.L.x,y:lp.L.y,z:lp.L.z};lp.out=hypot(lp.L.x-grip.x,lp.L.y-grip.y,lp.L.z-grip.z);
    audio.ropeMiss&&audio.ropeMiss();audio.ropeReel&&audio.ropeReel();
  }

  // ---------- holding and grabbing ----------
  // The velocity is kept: on the ground the player walks on; in the air the rope's tie takes up any
  // speed outward along it over a few steps.
  function startHold(r,len){
    const p=player;
    state.hold=r;state.len=len;state.mode='hold';restRope(r);
    p.fling=p.ropeFling=p.sliding=false;p.boost=0;p.jumpWait=0;p.onRope=true;
    if(!p.ground)p.skid=false;
    shiftTap=false;snag=0;turn.sp=0;turn.peak=0;
  }
  function nearestGrab(){
    const f={x:player.x,y:player.y,z:player.z};let best=null;
    for(const r of state.ropes){
      // The rope of the peg you stand on is not grabbed by a click (that click throws); look down for it.
      if(r.lost||r.alien||r===state.hold||r.peg===state.on||moving(r))continue;
      const g=R.grabPoint(f,nodes(r.chain));
      if(g&&(!best||g.d<best.point.d))best={rope:r,point:g};
    }
    return best;
  }
  // Standing on a peg with a rope hanging from it and looking down (DOWN_PITCH): that rope, else null.
  const DOWN_PITCH=-.6;
  function ropeBelow(){
    if(state.on<0||player.pitch>DOWN_PITCH)return null;
    for(const r of state.ropes)if(!r.lost&&r.peg===state.on&&!moving(r))return r;
    return null;
  }
  // Over the peg's end and down onto its rope: the mantle in reverse, ending at the top of the rope.
  function startDescend(r){
    const p=player,g=P[r.peg],path={over:g.over,stand:{x:r.a.x,y:r.a.y-R.TOP-R.HAND,z:r.a.z}};
    if(!pathClear({x:p.x,y:p.y,z:p.z},path))return false;
    state.mode='mantle';
    state.mantle={peg:r.peg,t:0,from:{x:p.x,y:p.y,z:p.z},down:r,path};
    p.vx=p.vy=p.vz=0;p.ground=false;p.onRope=true;
    state.stats.grabs++;motion.grabbed=true;audio.ropeGrab&&audio.ropeGrab();
    return true;
  }
  function grabRope(r){
    const h=hands(),d=hypot(h.x-r.a.x,h.y-r.a.y,h.z-r.a.z);
    startHold(r,max(R.TOP,min(r.length,d)));
    state.stats.grabs++;motion.grabbed=true;audio.ropeGrab&&audio.ropeGrab();
  }
  // Lets go, keeping the velocity: in the air it carries (fling) until landing. why: 'jump', 'switch',
  // 'snag', 'snap', 'reset'. False if not holding.
  // Space ('jump') adds the hop (ropeRules.letGo). A rope's fling does not get the stone levels' lip
  // pull-up (p.ropeFling): it lands only on what the feet come down on.
  function release(why){
    if(state.mode!=='hold')return false;
    const p=player;
    state.mode='ready';const r=state.hold;state.hold=null;
    if(r&&r.sack&&r.sack.phase==='ride')startRun(r);
    if(r)restRope(r);
    const v=R.letGo({x:p.vx,y:p.vy,z:p.vz},why);p.vx=v.x;p.vy=v.y;p.vz=v.z;
    if(why==='jump'&&p.ground)p.ground=false;
    p.onRope=false;p.fling=!p.ground;p.ropeFling=p.fling&&why!=='toss'&&why!=='blocked';p.jumpWait=0;
    if(why==='snag'){state.stats.snags++;audio.pickSlip&&audio.pickSlip();}
    else if(why!=='reset')audio.ropeLetGo&&audio.ropeLetGo();
    if(r&&r.alien)alienOff(r,why);
    return true;
  }
  function jump(){return release('jump');}
  // A key went down (game.js passes every play keydown): a Shift press is latched for the mantle, so even
  // a tap shorter than a step counts.
  function keyDown(code){if((code==='ShiftLeft'||code==='ShiftRight')&&state.mode==='hold')shiftTap=true;}
  const keyState=()=>({w:keys.has('KeyW'),a:keys.has('KeyA'),s:keys.has('KeyS'),d:keys.has('KeyD'),
    shift:keys.has('ShiftLeft')||keys.has('ShiftRight'),ctrl:keys.has('ControlLeft')||keys.has('ControlRight'),c:keys.has('KeyC')});
  function halt(){if(state.mode==='whirl'){state.mode='ready';state.held=0;}}

  // ---------- the body on the rope ----------
  // The movement step while holding off the ground or mantling (game.js calls it instead of walking).
  function move(dt){
    const p=player;
    if(state.mode==='mantle')return mantleStep(dt);
    if(state.hold.alien)return alienMove(dt);
    if(state.hold.sack&&state.hold.sack.phase==='ride')return rideMove(dt);
    const r=state.hold,a=r.a,ox=p.x,oy=p.y,oz=p.z;
    const k=R.ropeKeys(keyState(),true);
    const pressed=shiftTap;shiftTap=false;
    const b={x:p.x,y:p.y+R.HAND,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,len:state.len};
    const dist=hypot(b.x-a.x,b.y-a.y,b.z-a.z);
    if(R.canMantle(state.len,pressed,dist)&&startMantle(r))return;
    // W/S/A/D push the swing the way they point from the view (ropeRules.pushDir); Shift / Ctrl climb.
    const push=R.pushDir(k.fwd,k.right,p.yaw);
    const before=state.len;
    R.swing(b,a,{climb:k.climb,push,ropeLen:r.length},dt);
    state.len=b.len;
    if(b.len!==before)motion.climb+=(before-b.len)*7;
    // Walls, the floor and ceilings: the body cannot be pulled into rock.
    let feet=b.y-R.HAND;
    world.slideCircle(p.x,p.z,b.x,b.z,feet,1.8,mv);
    const v={x:b.vx,y:b.vy,z:b.vz};
    if(mv.hit){
      const into=v.x*mv.nx+v.z*mv.nz;
      if(into<-1.5){state.stats.bumps++;audio.ropeBump&&audio.ropeBump(min(1,-into/8));}
      R.bump(v,{x:mv.nx,z:mv.nz});
    }
    const x=mv.x,z=mv.z,f=world.floorAt(x,z,max(p.y,feet));
    let ground=false,pushed=mv.hit&&hypot(mv.x-b.x,mv.z-b.z)>1e-6;
    // The feet come down on something (the floor, a platform, a peg): a landing, still holding the rope;
    // the speed along the ground carries into the walk (a skid if faster than a run).
    if(feet<=f){
      feet=f;if(v.y<0){p.landed=max(p.landed||0,-v.y);if(v.y<-3)audio.foot&&audio.foot(.8);v.y=0;}ground=true;
      if(hypot(v.x,v.z)>5)p.skid=true;if(!p.ground)state.stats.landings=(state.stats.landings||0)+1;
    }
    const c=world.ceilingAt(x,z,feet);
    if(feet+1.8>c){feet=max(f>-Infinity?f:feet,c-1.8);if(v.y>0)v.y=0;pushed=true;}
    if(ground)pushed=true;
    p.x=x;p.z=z;p.y=feet;p.vx=v.x;p.vy=v.y;p.vz=v.z;p.ground=ground;
    world.settle(p,ox,oy,oz);
    if(hypot(p.x-x,p.y-feet,p.z-z)>1e-6)pushed=true;
    // Rock holding the body farther from the peg than the rope's length (climbing into a ledge or a peg from
    // below, say) feeds the rope back out to match: the climb is blocked, the rope never stretches. Held
    // beyond the rope's full length, you let go. Only when rock moved the body this step: the tie's own
    // few centimetres of give are not rock.
    if(pushed){const h=hands(),l=R.feed(state.len,hypot(h.x-a.x,h.y-a.y,h.z-a.z),r.length);
      if(l<0){release('stretch');return;}
      state.len=l;}
    // The rope must not cut through rock: checked 30 times a second, rock short of the peg lets go.
    if((snag-=dt)<=0){
      snag=1/30;
      if(R.snagged(hands(),a,world.rayDistance)){release('snag');return;}
    }
    // A creak at each turnaround of a real swing (the speed stops falling and starts rising again).
    const sp=hypot(p.vx,p.vy,p.vz);
    if(!ground){
      turn.peak=max(turn.peak,sp);
      const slowing=sp<turn.sp;
      if(turn.slowing&&!slowing&&turn.peak>4&&creak<=0){
        creak=.5;turn.peak=sp;audio.ropeCreak&&audio.ropeCreak(min(1,turn.sp/10+.3));state.stats.creaks=(state.stats.creaks||0)+1;}
      turn.slowing=slowing;turn.sp=sp;
    }
    creak=max(0,creak-dt);
  }
  // The step after game.js walked the body while it holds the rope on the ground (or it stepped off this
  // step): the held length follows the walk (ropeRules.walkLen: slack toward the peg, paid out away from
  // it; Shift takes in, Ctrl lets out), and if it is now shorter than the hands' distance the rope pulls
  // them in along it (out of the climb, a lift off the ground). Leaving the ground, the hands hold the
  // rope where it is snug (ropeRules.takeoff). True when the body is now off the ground on the rope.
  function leash(dt){
    if(state.mode!=='hold'||state.hold.alien||state.hold.sack&&state.hold.sack.phase==='ride')return false;
    const p=player,r=state.hold,a=r.a,ox=p.x,oy=p.y,oz=p.z,k=R.ropeKeys(keyState(),false);
    let h=hands(),d=hypot(h.x-a.x,h.y-a.y,h.z-a.z);
    const before=state.len;
    if(p.ground){
      state.len=R.walkLen(state.len,d,k.climb,dt,full());
      if(state.len>r.length)r.length=state.len;
    }
    if(d>state.len+1e-9&&d>1e-9){
      // pulled in along the rope: the hands onto its length, the speed outward along it dropped
      const ux=(h.x-a.x)/d,uy=(h.y-a.y)/d,uz=(h.z-a.z)/d,vr=p.vx*ux+p.vy*uy+p.vz*uz,L=state.len;
      p.x=a.x+ux*L;p.y=a.y+uy*L-R.HAND;p.z=a.z+uz*L;
      if(vr>0){p.vx-=vr*ux;p.vy-=vr*uy;p.vz-=vr*uz;}
      world.settle(p,ox,oy,oz);
      const f=world.floorAt(p.x,p.z,p.y+.05);
      if(p.y>f+1e-4){p.ground=false;}else{p.y=max(p.y,f);}
      h=hands();d=hypot(h.x-a.x,h.y-a.y,h.z-a.z);
    }
    if(state.len!==before)motion.climb+=(before-state.len)*7;
    if(!p.ground){state.len=max(R.TOP,R.takeoff(state.len,d));p.skid=false;turn.sp=hypot(p.vx,p.vy,p.vz);turn.peak=0;}
    if((snag-=dt)<=0){
      snag=1/30;
      if(R.snagged(hands(),a,world.rayDistance)){release('snag');return false;}
    }
    return !p.ground;
  }
  // The camera's roll into the swing (rad), and the wind of the swing for the sound loop.
  const hanging=()=>state.mode==='hold'&&!player.ground&&!(state.hold.sack&&state.hold.sack.phase==='ride');
  function roll(){return hanging()?R.swingRoll({x:player.vx,z:player.vz},player.yaw):0;}
  function wind(){
    if(!hanging())return {level:0,pitch:0};
    const sp=hypot(player.vx,player.vy,player.vz);
    return {level:min(.8,max(0,(sp-3)/12)),pitch:min(1,sp/16)};
  }
  // At the top of the rope with room on the peg: the mantle starts. False if it cannot.
  // The mantle's path from from (MANTLE_SAMPLES points along it) is clear of rock.
  const MANTLE_SAMPLES=24;
  function pathClear(from,path){
    for(let i=1;i<=MANTLE_SAMPLES;i++){const q=R.mantleAt(from,path,R.MANTLE*i/MANTLE_SAMPLES);if(world.insideBody(q.x,q.y,q.z,1.8))return false;}
    return true;
  }
  function startMantle(r){
    const g=P[r.peg],p=player;
    if(state.pegs[r.peg].gone||!pathClear({x:p.x,y:p.y,z:p.z},g))return false;
    state.hold=null;restRope(r);state.mode='mantle';
    state.mantle={peg:r.peg,t:0,from:{x:p.x,y:p.y,z:p.z}};
    p.vx=p.vy=p.vz=0;p.ground=false;
    audio.ropeMantle&&audio.ropeMantle();
    return true;
  }
  function mantleStep(dt){
    const p=player,m=state.mantle;
    if(state.pegs[m.peg].gone){state.mode='ready';state.mantle=null;p.onRope=false;p.fling=true;return;}
    m.t+=dt;
    const q=R.mantleAt(m.from,m.path||P[m.peg],m.t);
    p.x=q.x;p.y=q.y;p.z=q.z;p.vx=p.vy=p.vz=0;p.ground=false;
    if(m.t>=R.MANTLE-1e-9){
      state.mantle=null;
      if(m.down){state.mode='ready';startHold(m.down,R.TOP);}
      else{state.mode='ready';p.onRope=false;p.ground=true;p.fling=false;}
    }
  }

  // ---------- pegs breaking ----------
  const debris=[];
  function snapPeg(i){
    world.breakPeg(i);ends[i].gone=boxes[i].gone=true;state.pegs[i].gone=true;state.stats.snaps++;
    for(const r of state.ropes)if(r.peg===i&&!r.lost){
      if(state.hold===r)release('snap');
      r.lost=true;r.fall=0;state.stats.lost++;
      if(r.sack)loseSack(r);
    }
    if(state.mode==='mantle'&&state.mantle.peg===i){state.mode='ready';state.mantle=null;player.onRope=false;player.fling=true;}
    if(art){
      const a=art.pegs[i];a.mesh.visible=false;
      const g=P[i];
      for(let k=0;k<3;k++){
        const m=new THREE.Mesh(k<2?halfGeo:splinterGeo,a.mesh.material);
        const s=k===0?.35:k===1?1.05:.75;
        m.position.set(g.base.x+g.n.x*s,g.base.y,g.base.z+g.n.z*s);m.rotation.copy(a.mesh.rotation);
        scene.add(m);
        debris.push({m,v:new V(g.n.x*(1+k)+(random()-.5),-.5-random(),g.n.z*(1+k)+(random()-.5)),w:new V(random()*6-3,random()*6-3,random()*6-3),life:4});
      }
    }
    audio.pegSnap&&audio.pegSnap();
  }

  // ---------- every step ----------
  function update(dt){
    clock+=dt;
    const p=player,s=state,inHand=fight.state.weapon==='rope';
    // A new level brings its rope at once.
    if(s.given!==extra()){s.stock+=max(0,extra()-s.given);s.given=extra();}
    // Changing to the pickaxe lets go keeping the swing's speed, and drops a whirl.
    if(!inHand){if(s.mode==='whirl')halt();if(s.mode==='hold')release('switch');}
    if(s.mode==='whirl'){
      // The weighted loop charges slower and turns slower, with a heavier whoosh.
      const w=s.weighted;
      s.held+=dt;s.charge=w?SR.charge(s.held):R.charge(s.held);
      const rate=w?1+1.5*s.charge:1.6+2.4*s.charge;motion.spin+=rate*PI*2*dt;
      if((whoosh-=dt)<=0){whoosh=1/rate;if(w)audio.sackWhoosh&&audio.sackWhoosh(s.charge);else audio.ropeWhoosh&&audio.ropeWhoosh(s.charge);}
    }else if(s.mode!=='fly')s.charge=0;
    if(s.mode==='fly'){
      const lp=s.loop;lp.acc+=dt;
      while(lp.acc>=R.STEP-1e-9&&s.mode==='fly'){
        lp.acc-=R.STEP;
        const r=R.flight(lp.L,ends,hit,R.STEP,sky?liveMovers:undefined);
        // The loop struck a bottle: it smashes, and the throw is a miss (reeled back, nothing used).
        if(r&&r.kind==='miss'&&r.why==='wall'&&lootHit>=0){const i=lootHit;r.why='bottle';loot.loopStrike(i);s.stats.bottles=(s.stats.bottles||0)+1;}
        if(r&&r.kind==='alien'){lp.result=r;caughtAlien(r.alien);}
        else if(r){lp.result=r;if(r.kind==='catch'){if(lp.weighted)caughtSack(r.peg);else caught(r.peg);}else missed(r.why);}
      }
    }
    if(s.mode==='reel'){s.reel=max(0,s.reel-dt);if(!s.reel){s.mode='ready';s.loop=null;s.weighted=false;}}
    motion.reel=s.mode==='reel'?1-s.reel/R.REEL:0;
    // The peg stood on wears; in its last seconds it creaks and shakes, then snaps.
    s.on=s.mode==='mantle'?-1:R.onPeg(p,boxes);
    if(s.on>=0){
      const g=s.pegs[s.on],ev=R.wear(g,dt);
      if(ev==='warn')pegCreak=0;
      if(ev==='snap')snapPeg(s.on);
      else if(R.warning(g)&&(pegCreak-=dt)<=0){pegCreak=.8;audio.pegCreak&&audio.pegCreak();}
    }
    // Coils picked up by walking over them.
    for(let i=0;i<s.coils.length;i++)if(s.coils[i]&&R.reach(p,world.coils[i])){
      s.coils[i]=false;R.pickup(s);s.stats.pickups++;
      if(art)art.coils[i].visible=false;
      audio.ropePickup&&audio.ropePickup();
    }
    // Ropes: the hanging ones sway and settle, the held one runs from the peg to the hands, lost ones fall.
    for(let i=s.ropes.length-1;i>=0;i--){
      const r=s.ropes[i],c=r.chain;
      if(r.lost){
        r.fall+=dt;simulate(c,dt,[]);
        if(r.sack)fallSack(r,dt);
        if(r.fall>4){s.ropes.splice(i,1);}
        continue;
      }
      if(r.sack)sackStep(r,dt);
      restRope(r);
      const pin=r.pin||r.a,pins=[[0,pin.x,pin.y,pin.z]];
      if(s.hold===r){const h=gripOk.v?grip:hands();pins.push([r.k,h.x,h.y,h.z]);}
      simulate(c,dt,pins,s.hold===r?0:.35,r.phase);
      if(r.sack&&r.sack.phase==='hang')hangSack(r);
    }
    if(s.loop&&s.loop.weighted)loopAt3(s.loop);
    if(s.loop){
      const lp=s.loop,c=lp.chain;
      if(s.mode==='fly'){
        const out=hypot(lp.L.x-lp.from.x,lp.L.y-lp.from.y,lp.L.z-lp.from.z);
        c.rest.fill(max(.05,(out+.3)*1.01/(c.n-1)));
        simulate(c,dt,[[0,grip.x,grip.y,grip.z],[c.n-1,lp.L.x,lp.L.y,lp.L.z]]);
      }else if(s.mode==='reel'){
        const k=s.reel/R.REEL,t=lp.tip;
        const tx=grip.x+(t.x-grip.x)*k,ty=grip.y+(t.y-grip.y)*k,tz=grip.z+(t.z-grip.z)*k;
        c.rest.fill(max(.02,lp.out*k*1.1/(c.n-1)));
        simulate(c,dt,[[0,grip.x,grip.y,grip.z],[c.n-1,tx,ty,tz]]);
      }
    }
    for(let i=debris.length-1;i>=0;i--){
      const d=debris[i];d.life-=dt;d.v.y-=R.GRAVITY*dt;d.m.position.addScaledVector(d.v,dt);
      d.m.rotation.x+=d.w.x*dt;d.m.rotation.y+=d.w.y*dt;d.m.rotation.z+=d.w.z*dt;
      if(d.m.position.y<.25){d.m.position.y=.25;d.v.multiplyScalar(.3);d.v.y=abs(d.v.y);d.w.multiplyScalar(.5);}
      if(d.life<=0){scene.remove(d.m);debris.splice(i,1);}
    }
    // Whether a rope is within reach to grab, a few times a second (for the HUD).
    if((grabClock-=dt)<=0){grabClock=1/30;s.canGrab=s.mode==='ready'&&inHand&&!!nearestGrab();s.below=s.mode==='ready'&&inHand&&!!ropeBelow();}
    motion.mode=s.mode;motion.charge=s.charge;motion.stock=s.stock;
    hud();
  }

  // ---------- the counterweight sack ----------
  // With a sack tied on the loop (the sack system's state.tied, sack.js) the whirl, the throw and the peg
  // indicator use the weighted profile (sackRules.THROW). A weighted catch leaves the rope with r.sack:
  // {phase, f: the peg's frame (sackRules.frame: pulley P, edges E and S, the sack's line), len: rope from
  // the pulley to the hands, s: rope on the sack's side, u: the rope's speed over the peg, T: rope below
  // the hands, pos: the sack's centre, v: its velocity falling free, spin}. The rope's anchor r.a is the
  // pulley P, just past the peg's end; it is drawn from the end's top edge (r.pin). phase: 'armed' (the
  // sack sits on the peg's end; an ordinary rope to climb or swing on), 'ride' (dropped with E: the sack
  // hauls the player holding it up to the peg), 'run' (dropped with nobody on it: the sack falls and the
  // free end runs up to the peg), 'hang' (the free end jammed at the peg: the rope is now the sack's side,
  // hanging from the peg's side with the sack at its end), 'rest' (the sack landed on something: the rope
  // is the hands' side, from the pulley), 'lost' (its peg snapped). The physics and decisions are
  // sackRules'; this section applies them to the rope's own state.
  const SR=typeof sackRules!=='undefined'?sackRules:null;
  let sack=null,zip=0;
  const weighted=()=>!!(sack&&SR&&sack.state.tied);
  const moving=r=>!!r.sack&&(r.sack.phase==='ride'||r.sack.phase==='run');
  function caughtSack(peg){
    const lp=state.loop,g=P[peg],h=hands(),f=SR.frame(g,SR.side(g,player)),a={x:f.P.x,y:f.P.y,z:f.P.z};
    const length=R.ropeLength(a,h,full());
    SR.caught(state,sack.state);state.stats.caught++;state.stats.sackCatches++;
    // The flying chain, turned round so node 0 is at the peg.
    const c=chain(NODES),fl=lp.chain;
    for(let i=0;i<NODES;i++){const j=(NODES-1-i)*3,k=i*3;for(let m=0;m<3;m++){c.p[k+m]=fl.p[j+m];c.q[k+m]=fl.q[j+m];}}
    const r={peg,a,length,chain:c,lost:false,fall:0,k:NODES-1,phase:random()*6.28,born:clock,pin:f.E,ext:hypot(f.E.x-a.x,f.E.y-a.y,f.E.z-a.z),
      sack:{phase:'armed',f,len:0,s:0,u:0,T:0,pos:{x:f.rest.x,y:f.rest.y,z:f.rest.z},v:{x:0,y:0,z:0},spin:0,thud:false}};
    state.ropes.push(r);state.loop=null;state.weighted=false;
    motion.caught=true;audio.ropeCatch&&audio.ropeCatch();audio.sackLand&&audio.sackLand();
    // Standing on the very peg it caught (the pulley just past its end): the rope is left hanging on it, as
    // a snagged one is; climb down onto it to ride.
    if(R.snagged(h,a,world.rayDistance)||R.onPeg(player,boxes)===peg){state.mode='ready';restRope(r);state.stats.hung++;return;}
    const d=hypot(h.x-a.x,h.y-a.y,h.z-a.z);
    startHold(r,max(R.TOP,min(length,d)));
    const cl=pick&&pick.state.climb;
    if(cl&&!cl.running)Object.assign(cl,{time:0,running:true,top:false});
  }
  // E holding an armed rope: the sack tips off the side of the peg away from the body and the ride starts.
  // False if not holding one.
  function dropSack(){
    const r=state.hold;
    if(state.mode!=='hold'||!r||!r.sack||r.sack.phase!=='armed'||state.pegs[r.peg].gone||!SR.canDrop(hands().y,r.a.y))return false;
    const k=r.sack,g=P[r.peg];
    k.f=SR.frame(g,SR.side(g,player));
    Object.assign(k,{phase:'ride',len:state.len,s:0,u:0,T:max(0,r.length-state.len)});
    state.stats.rides++;zip=0;snag=0;
    audio.sackDrop&&audio.sackDrop();
    return true;
  }
  // The movement step during the ride: the counterweight hauls the hands toward the pulley
  // (sackRules.rideStep); rock that blocks the body or the rope ends it, as do the hands reaching the
  // peg (the toss) and the sack landing.
  function rideMove(dt){
    const p=player,r=state.hold,k=r.sack,f=k.f,ox=p.x,oy=p.y,oz=p.z;
    const b={x:p.x,y:p.y+R.HAND,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz};
    const res=SR.rideStep(b,f.P,k,dt);
    state.len=k.len;r.length=k.len+k.T;
    let blocked=false,feet=b.y-R.HAND;
    world.slideCircle(p.x,p.z,b.x,b.z,feet,1.8,mv);
    const v={x:b.vx,y:b.vy,z:b.vz};
    if(mv.hit){
      if(hypot(mv.x-b.x,mv.z-b.z)>.02)blocked=true;
      const into=v.x*mv.nx+v.z*mv.nz;if(into<0){v.x-=into*mv.nx;v.z-=into*mv.nz;}
    }
    const x=mv.x,z=mv.z,fl=world.floorAt(x,z,max(p.y,feet));
    let ground=false;
    if(feet<=fl){feet=fl;if(v.y<0)v.y=0;ground=true;}
    const c=world.ceilingAt(x,z,feet);
    if(feet+1.8>c){feet=max(fl>-Infinity?fl:feet,c-1.8);if(v.y>0)v.y=0;blocked=true;}
    p.x=x;p.z=z;p.y=feet;p.vx=v.x;p.vy=v.y;p.vz=v.z;p.ground=ground;
    world.settle(p,ox,oy,oz);
    if(hypot(p.x-x,p.y-feet,p.z-z)>.02)blocked=true;
    if((snag-=dt)<=0){snag=1/30;if(R.snagged(hands(),f.P,world.rayDistance))blocked=true;}
    // Rock holding the body farther from the pulley than the rope (a peg's top underfoot as the haul drags
    // the body along it, say): the rope cannot be shorter than that, so the sack is held back with it and
    // the rope runs only as fast as the body comes in. Rope length stays conserved.
    {const h=hands(),dx=h.x-f.P.x,dy=h.y-f.P.y,dz=h.z-f.P.z,d=hypot(dx,dy,dz);
      if(d>k.len+1e-6){const back=min(d-k.len,k.s);k.len+=back;k.s-=back;
        const vin=d>1e-9?-(p.vx*dx+p.vy*dy+p.vz*dz)/d:0;k.u=min(k.u,max(0,vin));
        state.len=k.len;r.length=k.len+k.T;}}
    if(res.taut&&k.u>2&&(zip-=dt)<=0){zip=max(.06,.4-k.u*.022);audio.sackZip&&audio.sackZip(min(1,k.u/SR.HAUL));}
    placeSack(k);
    const why=SR.rideEnd({top:res.top,blocked,landed:sackLanded(k),snapped:false});
    if(why)endRide(r,why);
  }
  function endRide(r,why){
    if(why==='landed'){landSack(r);return;}
    if(why==='top'){state.stats.tosses++;audio.sackToss&&audio.sackToss();}
    else state.stats.blocked++;
    // Let go with the ride's speed: in the air it carries (fling); the sack runs on (release).
    release(why==='top'?'toss':'blocked');
  }
  // Nobody holds the dropped rope any more: the rope below the hands joins the hands' side.
  function startRun(r){const k=r.sack;k.phase='run';k.len+=k.T;k.T=0;r.length=k.len;}
  // Every step for a sack rope (not lost): the running rope and where the sack is.
  function sackStep(r,dt){
    const k=r.sack;
    if(k.phase==='run'){
      const u0=k.u,jam=SR.runStep(k,dt);r.length=k.len;
      placeSack(k);
      if(sackLanded(k))landSack(r);
      else if(jam)jamSack(r,u0);
      else if(k.u>2&&(zip-=dt)<=0){zip=max(.06,.4-k.u*.022);audio.sackZip&&audio.sackZip(min(1,k.u/SR.HAUL)*.7);}
    }else if(k.phase==='armed'){k.pos.x=k.f.rest.x;k.pos.y=k.f.rest.y;k.pos.z=k.f.rest.z;}
  }
  function placeSack(k){const q=SR.sackAt(k.f,k.s);k.pos.x=q.x;k.pos.y=q.y;k.pos.z=q.z;k.spin+=k.u*.004;}
  // The sack has come down on what is under it (after it has left the peg's top).
  function sackLanded(k){
    if(k.s<=SR.TIP)return false;
    return SR.landed(k.pos.y-SR.SACK_H/2,world.floorAt(k.pos.x,k.pos.z,k.pos.y));
  }
  // The sack landed: it rests there; the rope is the hands' side from the pulley (still held, if it was).
  function landSack(r){
    const k=r.sack,f=world.floorAt(k.pos.x,k.pos.z,k.pos.y);
    k.phase='rest';k.u=0;k.pos.y=f+SR.SACK_H/2;
    r.length=max(.3,k.len+k.T);if(state.hold===r)state.len=min(state.len,r.length);
    state.stats.landed++;audio.sackFloor&&audio.sackFloor();
    if(state.hold!==r)restRope(r);
  }
  // Nobody holds a rope whose sack rests: what is left on the hands' side is a short end at the pulley,
  // so the rope to climb is the sack's side, from the peg's side edge down to the sack (the 'hang' rope).
  function sackSide(r){
    const k=r.sack,f=k.f,top={x:k.pos.x,y:k.pos.y+SR.SACK_H*.42,z:k.pos.z};
    k.phase='hang';
    r.a={x:f.S.x,y:f.S.y-.05,z:f.S.z};r.pin=f.S;r.ext=.05;
    r.length=max(R.ROPE_MIN,min(max(k.s,R.ROPE_MIN),hypot(top.x-f.S.x,top.y-f.S.y,top.z-f.S.z)));
    lay(r.chain,f.S.x,f.S.y,f.S.z,top.x,top.y,top.z);
  }
  // The free end jammed at the peg: the rope is now the sack's side, from the peg's side edge down to the
  // sack, which jerks to a stop and swings.
  function jamSack(r,u0){
    const k=r.sack,f=k.f,c=r.chain;
    k.phase='hang';state.stats.jams++;
    r.a={x:f.S.x,y:f.S.y-.05,z:f.S.z};r.pin=f.S;r.ext=.05;r.length=max(R.ROPE_MIN,k.s);
    lay(c,f.S.x,f.S.y,f.S.z,k.pos.x,k.pos.y+SR.SACK_H/2,k.pos.z);
    // Still moving down at the rope's speed and a little out: the chain bounces and sways.
    for(let i=1;i<c.n;i++){const t=i/(c.n-1);c.q[i*3+1]+=u0/120*t*.6;c.q[i*3]-=f.tx*.02*t;c.q[i*3+2]-=f.tz*.02*t;}
    audio.sackJam&&audio.sackJam();
  }
  // A hanging sack follows the rope's end.
  function hangSack(r){
    const k=r.sack,c=r.chain,j=(c.n-1)*3;
    k.pos.x=c.p[j];k.pos.y=c.p[j+1]-SR.SACK_H/2;k.pos.z=c.p[j+2];
    const f=world.floorAt(k.pos.x,k.pos.z,k.pos.y+.3);
    if(k.pos.y-SR.SACK_H/2<f)k.pos.y=f+SR.SACK_H/2;
  }
  // The peg snapped: the sack falls away with the rope.
  function loseSack(r){
    const k=r.sack,down=moving(r)?k.u:0;
    k.phase='lost';k.thud=false;
    k.v={x:k.f.tx*.6+(random()-.5)*.6,y:-down,z:k.f.tz*.6+(random()-.5)*.6};
  }
  function fallSack(r,dt){
    const k=r.sack;
    if(k.phase!=='lost')return;
    k.v.y-=R.GRAVITY*dt;k.pos.x+=k.v.x*dt;k.pos.y+=k.v.y*dt;k.pos.z+=k.v.z*dt;k.spin+=dt*3*hypot(k.v.x,k.v.z);
    const W=world.W-.3;k.pos.x=max(-W,min(W,k.pos.x));k.pos.z=max(-W,min(W,k.pos.z));
    const f=world.floorAt(k.pos.x,k.pos.z,k.pos.y+.3);
    if(k.pos.y-SR.SACK_H/2<f){
      if(!k.thud&&k.v.y<-3){k.thud=true;audio.sackFloor&&audio.sackFloor();}
      k.pos.y=f+SR.SACK_H/2;k.v.x*=.3;k.v.z*=.3;k.v.y=0;
    }
  }
  // Where the flying or reeling weighted loop is (the sack rides on it).
  function loopAt3(lp){
    if(state.mode==='fly'){lp.at.x=lp.L.x;lp.at.y=lp.L.y;lp.at.z=lp.L.z;}
    else if(state.mode==='reel'&&lp.tip){const k=state.reel/R.REEL,t=lp.tip;lp.at.x=grip.x+(t.x-grip.x)*k;lp.at.y=grip.y+(t.y-grip.y)*k;lp.at.z=grip.z+(t.z-grip.z)*k;}
  }
  // The rope's other parts: over the peg's top to the sack, down to it, the jammed free end.
  const seg=new Float32Array(4*3);
  function line3(a,b,camera,sag=0){
    for(let i=0;i<4;i++){const t=i/3;seg[i*3]=a.x+(b.x-a.x)*t;seg[i*3+1]=a.y+(b.y-a.y)*t-sag*4*t*(1-t);seg[i*3+2]=a.z+(b.z-a.z)*t;}
    strip(seg,4,camera);
  }
  const tieTop={x:0,y:0,z:0},stub={x:0,y:0,z:0};
  function sackStrands(r,camera){
    if(r.lost)return;
    const k=r.sack,f=k.f;
    tieTop.x=k.pos.x;tieTop.y=k.pos.y+SR.SACK_H*.42;tieTop.z=k.pos.z;
    if(k.phase==='armed')line3(f.E,tieTop,camera,-.04);
    else if(k.phase==='hang'){line3(f.E,f.S,camera,-.03);stub.x=f.E.x+f.tx*.05;stub.y=f.E.y-SR.KNOT;stub.z=f.E.z+f.tz*.05;line3(f.E,stub,camera);}
    else{line3(f.E,f.S,camera,-.03);line3(f.S,tieTop,camera);}
  }
  // The rope HUD's hint for the sack, or ''.
  function sackHint(){
    if(!sack)return '';
    const s=state,ss=sack.state;
    if(s.mode==='hold'&&s.hold&&s.hold.sack){const ph=s.hold.sack.phase;if(ph==='armed')return SR.canDrop(hands().y,s.hold.a.y)?'E: DROP THE SACK':'';if(ph==='ride')return 'HAULED UP';}
    if(fight.state.weapon!=='rope')return '';
    if(ss.busy>0)return ss.act==='untie'?'UNTYING THE SACK':'TYING ON THE SACK';
    if(s.mode==='whirl'&&s.weighted)return 'WEIGHTED THROW';
    if(s.mode!=='ready'||s.canGrab||s.below)return '';
    if(ss.tied)return 'WEIGHTED · E: UNTIE';
    if(ss.stock>0&&s.stock>0)return 'E: TIE ON A SACK';
    return '';
  }

  // ---------- drawing ----------
  const art=scene&&world.art,look3=scene&&world.look;
  const halfGeo=scene&&new THREE.BoxGeometry(.5,.5,.7),splinterGeo=scene&&new THREE.BoxGeometry(.18,.14,.6);
  // Every rope, the flying loop and the collars are camera-facing ribbons in one mesh: chunky twisted
  // rope at least 2.5 pixels wide, lit like the stone around it.
  const CAP=1400;
  const ribbon=scene&&(()=>{
    const geo=new THREE.BufferGeometry();
    const pos=new Float32Array(CAP*2*3),ed=new Float32Array(CAP*2),uu=new Float32Array(CAP*2),idx=new Uint16Array(CAP*6);
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('edge',new THREE.BufferAttribute(ed,1).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('along',new THREE.BufferAttribute(uu,1).setUsage(THREE.DynamicDrawUsage));
    geo.setIndex(new THREE.BufferAttribute(idx,1).setUsage(THREE.DynamicDrawUsage));
    const mesh=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:look3.U,side:THREE.DoubleSide,
      vertexShader:`attribute float edge,along;varying float e,u;varying vec3 p;
        void main(){e=edge;u=along;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader:look3.common+look3.lightsGLSL+`
        varying float e,u;varying vec3 p;
        void main(){
          float tw=step(.5,fract(u*6.+e*.55));
          vec3 col=mix(vec3(.5,.38,.21),vec3(.3,.21,.11),tw);
          col*=e>.45?1.25:e<-.45?.55:1.;
          vec3 amb=vec3(.36,.38,.32);
          vec3 c=col*(amb+lamps(p,vec3(0.,.7,.7))*.8);
          gl_FragColor=vec4(haze(c,p),1.);
        }`}));
    mesh.frustumCulled=false;scene.add(mesh);
    return {mesh,geo,pos,ed,uu,idx};
  })();
  const tv=new V(),sv=new V(),cv=new V(),pv=new V();
  let nv=0,ni=0;
  // Adds a strip through pts (flat [x,y,z,...], count nodes) to the ribbon; closed joins the ends.
  function strip(pts,count,camera,closed=false,u0=0){
    if(nv+count>CAP||count<2)return;
    const r=ribbon,start=nv,px=2.6*2*Math.tan(camera.fov*PI/360)/270;
    let u=u0;
    for(let i=0;i<count;i++){
      const a=i>0?i-1:closed?count-1:0,b=i<count-1?i+1:closed?0:count-1;
      tv.set(pts[b*3]-pts[a*3],pts[b*3+1]-pts[a*3+1],pts[b*3+2]-pts[a*3+2]);
      pv.set(pts[i*3],pts[i*3+1],pts[i*3+2]);
      cv.copy(camera.position).sub(pv);const dist=cv.length();
      sv.crossVectors(tv,cv);const l=sv.length();if(l>1e-9)sv.multiplyScalar(1/l);else sv.set(0,1,0);
      if(sv.y<0)sv.negate();
      const w=max(.028,px*dist)*.5;
      if(i>0)u+=hypot(pts[i*3]-pts[i*3-3],pts[i*3+1]-pts[i*3-2],pts[i*3+2]-pts[i*3-1]);
      const k=(start+i)*2;
      r.pos[k*3]=pv.x+sv.x*w;r.pos[k*3+1]=pv.y+sv.y*w;r.pos[k*3+2]=pv.z+sv.z*w;
      r.pos[k*3+3]=pv.x-sv.x*w;r.pos[k*3+4]=pv.y-sv.y*w;r.pos[k*3+5]=pv.z-sv.z*w;
      r.ed[k]=1;r.ed[k+1]=-1;r.uu[k]=r.uu[k+1]=u;
    }
    const segs=closed?count:count-1;
    for(let i=0;i<segs;i++){
      const a=(start+i)*2,b=(start+(i+1)%count)*2;
      r.idx[ni++]=a;r.idx[ni++]=a+1;r.idx[ni++]=b;r.idx[ni++]=b;r.idx[ni++]=a+1;r.idx[ni++]=b+1;
    }
    nv+=count;
  }
  const ring=new Float32Array(16*3);
  // A loop of radius rad round centre c, in the plane across axis ax (unit), turned by spin.
  function loopAt(c,ax,rad,spin,camera){
    const u=new V(),w=new V();
    u.set(0,1,0);if(abs(ax.y)>.9)u.set(1,0,0);
    w.crossVectors(ax,u).normalize();u.crossVectors(w,ax).normalize();
    for(let i=0;i<12;i++){
      const t=i/12*PI*2+spin;
      ring[i*3]=c.x+(u.x*cos(t)+w.x*sin(t))*rad;ring[i*3+1]=c.y+(u.y*cos(t)+w.y*sin(t))*rad;ring[i*3+2]=c.z+(u.z*cos(t)+w.z*sin(t))*rad;
    }
    strip(ring,12,camera,true);
  }
  // The tightened loop round a peg's end: a band round the beam 0.1 m in from the end.
  function collar(g,camera){
    const n=g.n,cx=g.end.x-n.x*.1,cz=g.end.z-n.z*.1,sx=n.z?.28:0,sz=n.x?.28:0,y0=g.y0-.02,y1=g.y1+.02;
    const c=[[cx-sx,y1,cz-sz],[cx+sx,y1,cz+sz],[cx+sx,y0,cz+sz],[cx-sx,y0,cz-sz]];
    for(let i=0;i<4;i++){ring[i*3]=c[i][0];ring[i*3+1]=c[i][1];ring[i*3+2]=c[i][2];}
    strip(ring,4,camera,true);
  }
  const vel=new V(),ctr=new V();
  function draw(camera){
    if(fight.ropeHand)gripOk.v=fight.ropeHand(grip);
    if(!gripOk.v){look();grip.copy(eye).addScaledVector(dir,.4);grip.y-=.2;}
    if(!scene)return;
    camera.updateMatrixWorld();
    // The peg the throw would catch: the same prediction the throw makes, at the charge now while
    // whirling (bright), at full charge while just aiming (faint).
    const s=state,inHand=fight.state.weapon==='rope'&&!fight.state.swap;
    s.aim=-1;s.aimAlien=-1;s.aimHot=s.mode==='whirl';
    if(inHand&&(s.mode==='ready'&&!s.below||s.mode==='whirl')&&s.stock>0){
      const r=aimNow(s.mode==='whirl'?s.charge:1);
      if(r.kind==='catch')s.aim=r.peg;
      if(r.kind==='alien')s.aimAlien=r.alien;
    }
    if(sky)sky.aim(s.aimAlien,s.aimHot);
    art.pegs.forEach((a,i)=>{
      const g=s.pegs[i],on=i===s.aim;
      a.line.visible=on;a.u.hot.value=on&&s.aimHot?1:0;a.u.glow.value=on?(s.aimHot?.75+.25*sin(clock*12):.45):0;
      a.u.crack.value=g.gone?0:min(1,max(0,(R.PEG_WARN-g.left)/R.PEG_WARN));
      a.mesh.position.copy(a.home);
      if(i===s.on&&R.warning(g)){const k=.008+.02*a.u.crack.value;a.mesh.position.x+=(random()-.5)*k;a.mesh.position.y+=(random()-.5)*k;a.mesh.position.z+=(random()-.5)*k;}
    });
    nv=ni=0;
    for(const r of s.ropes){
      const c=r.chain;
      if(r.alien){ctr.set(r.a.x,r.a.y+.04,r.a.z);vel.set(0,1,0);loopAt(ctr,vel,.22,0,camera);}
      else if(r.sack)sackStrands(r,camera);
      else if(!r.lost&&!s.pegs[r.peg].gone)collar(P[r.peg],camera);
      strip(c.p,c.n,camera);
    }
    if(s.loop){
      const lp=s.loop,c=lp.chain;
      if(s.mode==='fly'){
        strip(c.p,c.n,camera);
        vel.set(lp.L.vx,lp.L.vy,lp.L.vz).normalize();ctr.set(lp.L.x,lp.L.y,lp.L.z);
        loopAt(ctr,vel,.3,clock*14,camera);
      }else if(s.mode==='reel')strip(c.p,c.n,camera);
    }
    const r=ribbon;
    for(const n of ['position','edge','along'])r.geo.attributes[n].needsUpdate=true;
    r.geo.index.needsUpdate=true;r.geo.setDrawRange(0,ni);
  }

  // ---------- HUD ----------
  function hud(){
    const count=$('ropeCount');if(!count)return;
    const s=state,pg=s.on>=0?s.pegs[s.on]:null;
    const sh=sackHint();
    const key=s.stock+'|'+(s.mode==='whirl'?s.charge.toFixed(2):'')+'|'+(pg?pg.left.toFixed(1):'')+'|'+s.canGrab+'|'+s.below+'|'+s.mode+'|'+(s.len<=R.TOP+1e-6)+'|'+sh+'|'+!!player.ground;
    if(key===hudKey)return;hudKey=key;
    count.textContent='× '+s.stock;
    $('ropeHud').classList.toggle('empty',s.stock<=0);
    $('ropeCharge').style.visibility=s.mode==='whirl'?'visible':'hidden';
    $('ropeChargeFill').style.width=(s.charge*100).toFixed(1)+'%';
    $('ropeHint').textContent=sh||(s.mode==='hold'&&s.hold&&s.hold.alien?'RIDING · SPACE LET GO':s.mode==='hold'?(s.len<=R.TOP+1e-6&&!player.ground?'SHIFT: ONTO THE PEG':player.ground?'WALK OFF TO SWING · SHIFT/CTRL ROPE · SPACE LET GO':'WASD SWING · SHIFT/CTRL CLIMB · SPACE LET GO'):s.canGrab?'CLICK: GRAB THE ROPE':s.below?'CLICK: DOWN ONTO THE ROPE':s.stock<=0&&s.mode==='ready'?'NO ROPE':'');
    const box=$('pegHud');
    box.style.display=pg?'block':'none';
    if(pg){$('pegText').textContent=pg.left.toFixed(1)+' S';$('pegFill').style.width=(pg.left/R.PEG_TIME*100).toFixed(1)+'%';box.classList.toggle('warn',R.warning(pg));}
  }
  function reset(){
    if(world.restorePegs)world.restorePegs();
    for(const r of state.ropes)void r;
    Object.assign(state,R.fresh(START+extra()),{given:extra(),ropes:[],pegs:P.map(()=>R.freshPeg()),coils:world.coils.map(()=>true),len:0,on:-1,aim:-1,aimHot:false,
      canGrab:false,hold:null,loop:null,mantle:null,weighted:false,stats:freshStats()});
    zip=0;
    ends.forEach(e=>e.gone=false);boxes.forEach(b=>b.gone=false);
    player.onRope=false;player.ropeFling=false;
    for(const d of debris)scene&&scene.remove(d.m);debris.length=0;
    if(art){art.pegs.forEach(a=>{a.mesh.visible=true;a.mesh.position.copy(a.home);a.line.visible=false;a.u.crack.value=0;});art.coils.forEach(m=>m.visible=true);}
    Object.assign(motion,{mode:'ready',charge:0,spin:0,climb:0,stock:state.stock,thrown:false,caught:false,dry:false,grabbed:false,reel:0});
    hudKey='';hud();
  }
  // A rope coil found in a bottle or on a skeleton (loot.js) and walked over: one more in stock.
  function collect(){R.pickup(state);state.stats.pickups++;audio.ropePickup&&audio.ropePickup();hud();}
  // ---------- riding an alien ----------
  // The loop caught a gliding alien (skimmer.js; ride.js): the loop tightens round its body, the rope is
  // taken in to rideRules.LEN and the alien flies a glide with the body hanging under it, swinging as on a
  // peg's rope but from a moving anchor (rideRules.bodyStep). No push, no climb: Space lets go (the alien
  // then flies off); after rideRules.RIDE s it shakes the loop off and you fall with the speed you have.
  // Either way the rope slips off and is reeled back in: a catch uses no rope.
  let sky=null;
  const liveMovers=(t0,dt)=>sky.movers(dt);
  function setSky(sys){
    sky=sys;
    sky.onShake(()=>{if(state.mode==='hold'&&state.hold&&state.hold.alien)release('shake');});
  }
  function caughtAlien(i){
    const lp=state.loop,h=hands(),p=player,o=sky.list[i];
    const len0=R.ropeLength({x:o.s.x,y:o.s.y-.12,z:o.s.z},h,full());
    const ride=sky.catchAlien(i,{x:h.x,y:h.y,z:h.z,vx:p.vx,vy:p.vy,vz:p.vz},len0);
    if(!ride){missed('alien');return;}
    state.stats.caught++;state.stats.alienCatches=(state.stats.alienCatches||0)+1;
    const c=chain(NODES),f=lp.chain;
    for(let k=0;k<NODES;k++){const j=(NODES-1-k)*3,q=k*3;for(let m=0;m<3;m++){c.p[q+m]=f.p[j+m];c.q[q+m]=f.q[j+m];}}
    const r={peg:-1,alien:ride,a:ride.a,length:len0+.6,chain:c,lost:false,fall:0,k:NODES-1,phase:random()*6.28,born:clock};
    state.ropes.push(r);state.loop=null;
    motion.caught=true;audio.ropeCatch&&audio.ropeCatch();
    const d=hypot(h.x-ride.a.x,h.y-ride.a.y,h.z-ride.a.z);
    startHold(r,max(R.TOP,min(len0,d)));
    state.stats.rideStretch=0;
  }
  // The movement step on an alien's rope: the moving-anchor swing, then walls, the floor and ceilings as
  // on a peg's rope. Rock holding the body off the rope, or across the rope, lets go.
  function alienMove(dt){
    const p=player,r=state.hold,rd=r.alien,A=rd.a,ox=p.x,oy=p.y,oz=p.z;
    const b={x:p.x,y:p.y+R.HAND,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,len:state.len};
    rideRules.bodyStep(b,A,rd.v,dt);
    state.len=b.len;r.length=b.len+.6;
    let feet=b.y-R.HAND;
    world.slideCircle(p.x,p.z,b.x,b.z,feet,1.8,mv);
    const v={x:b.vx,y:b.vy,z:b.vz};
    let pushed=false;
    if(mv.hit){
      const into=v.x*mv.nx+v.z*mv.nz;
      if(into<-1.5){state.stats.bumps++;audio.ropeBump&&audio.ropeBump(min(1,-into/8));}
      R.bump(v,{x:mv.nx,z:mv.nz});pushed=hypot(mv.x-b.x,mv.z-b.z)>1e-6;
    }
    const x=mv.x,z=mv.z,f=world.floorAt(x,z,max(p.y,feet));
    let ground=false;
    if(feet<=f){feet=f;if(v.y<0)v.y=0;ground=true;}
    const c=world.ceilingAt(x,z,feet);
    if(feet+1.8>c){feet=max(f>-Infinity?f:feet,c-1.8);if(v.y>0)v.y=0;pushed=true;}
    p.x=x;p.z=z;p.y=feet;p.vx=v.x;p.vy=v.y;p.vz=v.z;p.ground=ground;
    world.settle(p,ox,oy,oz);
    if(hypot(p.x-x,p.y-feet,p.z-z)>1e-6)pushed=true;
    // Where the anchor will be at the end of this step (the alien moves after this).
    const ax=A.x+rd.v.x*dt,ay=A.y+rd.v.y*dt,az=A.z+rd.v.z*dt,h=hands(),d=hypot(h.x-ax,h.y-ay,h.z-az);
    state.stats.rideStretch=max(state.stats.rideStretch||0,d-state.len);
    if(pushed&&d>state.len+R.STRETCH+R.SLACK){release('stretch');return;}
    if((snag-=dt)<=0){snag=1/30;if(R.snagged(h,{x:ax,y:ay,z:az},world.rayDistance)){release('snag');return;}}
  }
  // The ride ended (why: 'shake' at its end, else you let go): the alien flies off (it already does after a
  // shake), the loop slips off it and the rope is reeled back in as after a miss.
  function alienOff(r,why){
    const i=state.ropes.indexOf(r);if(i>=0)state.ropes.splice(i,1);
    if(why!=='shake'&&sky)sky.letGo();
    const p=player;
    state.stats.alienRides=(state.stats.alienRides||0)+1;
    state.stats.lastRelease={why,t:clock,vx:p.vx,vy:p.vy,vz:p.vz};
    if(why==='reset')return;
    const ch=chain(NODES),a=r.a;
    lay(ch,grip.x,grip.y,grip.z,a.x,a.y,a.z);
    state.loop={chain:ch,tip:{x:a.x,y:a.y,z:a.z},out:hypot(a.x-grip.x,a.y-grip.y,a.z-grip.z),why:'slip',L:{x:a.x,y:a.y,z:a.z,vx:0,vy:0,vz:0},from:{x:a.x,y:a.y,z:a.z},at:{x:a.x,y:a.y,z:a.z}};
    state.mode='reel';state.reel=R.REEL;
    audio.ropeReel&&audio.ropeReel();
  }
  return {state,motion,click,jump,halt,keyDown,move,leash,roll,wind,update,draw,reset,release,dropSack,collect,setSack:sys=>{sack=sys;},setLoot:sys=>{loot=sys;},
    get holding(){return state.mode==='hold'||state.mode==='mantle';},
    // Holding the rope with the feet on the ground: game.js walks the body (then leash); hanging: on it.
    get walking(){return state.mode==='hold'&&!!player.ground&&!state.hold.alien&&!(state.hold.sack&&state.hold.sack.phase==='ride');},
    // The gliding aliens the loop can catch (skimmer.js); for checks, the hold's alien ride.
    setSky,get riding(){return state.mode==='hold'&&state.hold&&state.hold.alien?state.hold.alien:null;},
    get hanging(){return hanging();},
    // For checks: snap peg i now (as its wear running out would).
    snapPeg:i=>{if(!state.pegs[i].gone)snapPeg(i);},
    // For checks: what a throw now would do at charge c.
    predict:c=>aimNow(c),
    // For checks: break peg i now, as its wear running out would.
    snap:i=>{if(!state.pegs[i].gone)snapPeg(i);},
    nearestGrab:()=>{const g=nearestGrab();return g&&{peg:g.rope.peg,d:g.point.d,s:g.point.s};}};
}
