'use strict';
// Riding a gliding alien: throw the rope's loop over a skimmer (skimmer.js) and it takes you on a
// random winding glide for RIDE seconds, then shakes the loop off and flies away; a new one comes RESPAWN s
// later. rideRules: the pure parts (tests/skimmer-tests.js): the swept catch test, the seeded glide path
// (checked by simulating the hanging body on it), the body on a moving anchor, the timeline. The game side
// is in skimmer.js (the alien rides and leaves) and rope.js (the catch, the hold, the let-go).
const rideRules = (() => {
  const {sin,cos,atan2,asin,hypot,min,max,abs,sqrt,PI,floor}=Math;
  // RIDE: the ride (s); SPEED: the glide's speed (m/s); CLIMB_MIN/MAX: net climb over the ride (m); RESPAWN:
  // a new alien this long after the shake-off (s); GRACE: no mark this long after a ride ends (s); CATCH_R:
  // the loop's centre within this of the alien's body catches it (m): its half span (1.5) plus the loop's
  // radius (0.3), so a loop touching a wingtip holds. A throw led by the alien's speed then catches a
  // circling one about 85% of the time (1.5 m: 30%).
  const RIDE=5,SPEED=12,CLIMB_MIN=3,CLIMB_MAX=6,RESPAWN=10,GRACE=1,CATCH_R=1.8;
  // LEN: the rope from the alien to the hands while riding (m): a longer catch is taken in at REEL m/s (the
  // loop tightens and the alien hauls you up). The glide starts at V0 m/s (the jerk of the catch) and comes
  // up to SPEED over RAMP s. TURN: the most it turns (rad/s, heading), TURN_ACC: how fast the turn rate
  // changes (rad/s²), so turns ease in and out; PITCH_MAX: steepest climb or descent (rad), PITCH_RATE (rad/s).
  const LEN=3,REEL=12,V0=4,RAMP=1.5,TURN=3.2,TURN_ACC=7,PITCH_MAX=.5,PITCH_RATE=1.4;
  // A_MAX: the most sideways acceleration in a turn (m/s²): the glide slows into tight turns, to V_MIN at
  // least (m/s), and changes speed at ACC (m/s²) at most. DAMP: the swing under the alien dies away at
  // this rate (1/s, on the body's speed relative to the alien): the rope and the alien's wingbeats soak it up.
  const A_MAX=18,V_MIN=5,ACC=6,DAMP=1.8,STEER=3,SLOW=1.5;
  // Clearances (m): WING for the alien from rock (its half span), BODY for the hanging body's axis from rock,
  // FEET over the floor; LIFT: the body may still touch the floor this long after the catch (s).
  const WING=1.5,BODY=.35,LIFT=1.3,RECOVER=1;
  // LEAVE: the alien's speed flying off (m/s); GONE: it despawns this far above the wall top (m).
  const LEAVE=15,GONE=16,DT=1/120,TRIES=40;
  const G=typeof ropeRules!=='undefined'?ropeRules.GRAVITY:20.5,HAND=typeof ropeRules!=='undefined'?ropeRules.HAND:1.95;

  // ---------- the catch ----------
  // The first fraction t (0..1) of a step at which a point moving a0->a1 comes within r of a point moving
  // b0->b1 over the same time (both linear), or -1. The relative motion is swept, so a fast alien crossing
  // the loop's path between two samples is still caught.
  function enter(a0,a1,b0,b1,r){
    const px=a0.x-b0.x,py=a0.y-b0.y,pz=a0.z-b0.z;
    const ux=(a1.x-a0.x)-(b1.x-b0.x),uy=(a1.y-a0.y)-(b1.y-b0.y),uz=(a1.z-a0.z)-(b1.z-b0.z);
    const A=ux*ux+uy*uy+uz*uz,B=px*ux+py*uy+pz*uz,C=px*px+py*py+pz*pz-r*r;
    if(C<=0)return 0;
    if(A<1e-12)return -1;
    const D=B*B-A*C;if(D<0)return -1;
    const t=(-B-sqrt(D))/A;
    return t>=0&&t<=1?t:-1;
  }
  // The loop moves a0->a1 over a step; movers: [{b0, b1}] (an alien at the start and end of the same step,
  // null: not catchable). The earliest catch along the step: {i, t}, or null.
  function sweep(a0,a1,movers,r=CATCH_R){
    let best=null;
    for(let i=0;i<movers.length;i++){
      const m=movers[i];if(!m)continue;
      const t=enter(a0,a1,m.b0,m.b1,r);
      if(t>=0&&(!best||t<best.t))best={i,t};
    }
    return best;
  }

  // ---------- the glide ----------
  function rng(seed){let s=seed>>>0||1;return ()=>{s=s+0x6D2B79F5>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
  const ease=u=>{u=min(1,max(0,u));return u*u*(3-2*u);};
  // The rope's length t s into the ride after a catch at len0.
  const lenAt=(len0,t)=>max(min(len0,LEN),len0-REEL*t);
  // The glide's speed t s into the ride.
  const speedAt=t=>V0+(SPEED-V0)*ease(t/RAMP);
  // The box the alien keeps to: room {cx, cz, half (inner half width), floor, top, clear(x,y,z)}; its ceiling
  // is the wall top + 4 m, or higher when the catch itself was higher.
  const ceilOf=(room,y0)=>max(room.top+4,y0+CLIMB_MAX+1);
  // One candidate glide from the catch (start: the alien {x,y,z,vx,vy,vz}) with rng r. Samples every DT:
  // positions and velocities. Heading changes are rate-limited (TURN, TURN_ACC, PITCH_RATE); it steers for a
  // wandering point near the room's middle, turns in hard when it would run toward a wall, and climbs
  // along an eased curve to its chosen net climb.
  function candidate(r,start,room,len0){
    const n=Math.round(RIDE/DT),pts=new Float64Array((n+1)*6);
    let x=start.x,y=start.y,z=start.z,v=V0;
    const hs=hypot(start.vx,start.vz);
    let yaw=hs>.05?atan2(start.vx,start.vz):r()*PI*2;
    // A dive's steep heading is flared out by the jerk of the catch.
    let pitch=max(-.2,min(PITCH_MAX,atan2(start.vy,max(hs,.01))));
    let w=0;
    const climb=CLIMB_MIN+.5+(CLIMB_MAX-CLIMB_MIN-1)*r();
    const yEnd=start.y+climb,low=room.floor+LEN+HAND+1.6,ceil=ceilOf(room,start.y)-.6;
    const lim=room.half-WING-.4;
    // A catch right by the rock (a dive caught near the end): the jerk of the rope turns it to the middle.
    if(room.clear(x+sin(yaw)*4,y,z+cos(yaw)*4)<WING+.5)yaw=atan2(room.cx-x,room.cz-z);
    // The first point it makes for is the middle (it hauls a body beside a wall away from it).
    let wx=room.cx,wz=room.cz,wt=.8;
    const wob=(r()*2-1)*1.2,wobW=1.5+r()*1.5,wobP=r()*PI*2;
    const pick=()=>{const a=r()*PI*2,d=sqrt(r())*2.6;wx=room.cx+cos(a)*d;wz=room.cz+sin(a)*d;wt=.6+r()*1.1;};
    for(let i=0;i<=n;i++){
      const t=i*DT;
      const cp=cos(pitch),hx=sin(yaw)*cp,hz=cos(yaw)*cp,hy=sin(pitch);
      const k=i*6;pts[k]=x;pts[k+1]=y;pts[k+2]=z;pts[k+3]=hx*v;pts[k+4]=hy*v;pts[k+5]=hz*v;
      if(i===n)break;
      // Yaw: toward a point wandering about the middle, or hard toward the middle if the heading runs out
      // of the box soon.
      wt-=DT;if(wt<=0||hypot(wx-x,wz-z)<1.5)pick();
      const look=.45*v,px=x+sin(yaw)*look,pz=z+cos(yaw)*look;
      let tx=wx-x,tz=wz-z;
      if(abs(px-room.cx)>lim||abs(pz-room.cz)>lim){tx=room.cx-x;tz=room.cz-z;}
      let da=atan2(tx,tz)-yaw;da=atan2(sin(da),cos(da));
      // A turn is held under A_MAX sideways: the glide slows into a hard turn (down to V_MIN) and speeds up
      // out of it, never faster than the ramp to SPEED.
      const want=da*STEER,hc=max(cp,.5);
      const vt=min(speedAt(t),max(V_MIN,A_MAX/max(abs(da)*SLOW*hc,1e-6)));
      v+=max(-ACC*DT,min(ACC*DT,vt-v));
      const wmax=min(TURN,A_MAX/(v*hc));
      w+=max(-TURN_ACC*DT,min(TURN_ACC*DT,max(-wmax,min(wmax,want))-w));
      yaw+=w*DT;
      // Pitch: along the climb curve with a slow wobble, never low enough to drag the body on the floor
      // once the rope is taken in, never over the ceiling.
      const u=t/RIDE,goal=start.y+(yEnd-start.y)*ease(u*1.08)+wob*sin(PI*min(1,u*1.08))*sin(wobW*t+wobP);
      const yd=min(ceil,max(low,goal)),vy=max(-v*sin(PITCH_MAX),min(v*sin(PITCH_MAX),(yd-y)*1.6));
      const pd=asin(max(-1,min(1,vy/max(v,1e-6))));
      pitch+=max(-PITCH_RATE*DT,min(PITCH_RATE*DT,pd-pitch));
      x+=hx*v*DT;y+=hy*v*DT;z+=hz*v*DT;
    }
    return {pts,n,dt:DT,climb};
  }
  // Position and velocity t s into the glide (cubic Hermite between samples, so the velocity is smooth).
  function at(P,t,out={}){
    const n=P.n,f=min(n-1e-9,max(0,t/P.dt)),i=min(n-1,floor(f)),u=f-i,a=i*6,b=a+6,h=P.dt,p=P.pts;
    const u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=(u3-2*u2+u)*h,h01=-2*u3+3*u2,h11=(u3-u2)*h;
    const d00=(6*u2-6*u)/h,d10=3*u2-4*u+1,d11=3*u2-2*u;
    out.x=h00*p[a]+h10*p[a+3]+h01*p[b]+h11*p[b+3];out.vx=d00*(p[a]-p[b])+d10*p[a+3]+d11*p[b+3];
    out.y=h00*p[a+1]+h10*p[a+4]+h01*p[b+1]+h11*p[b+4];out.vy=d00*(p[a+1]-p[b+1])+d10*p[a+4]+d11*p[b+4];
    out.z=h00*p[a+2]+h10*p[a+5]+h01*p[b+2]+h11*p[b+5];out.vz=d00*(p[a+2]-p[b+2])+d10*p[a+5]+d11*p[b+5];
    return out;
  }

  // ---------- the body on the moving anchor ----------
  // One step of the hands b {x,y,z,vx,vy,vz,len} hanging from the alien at A moving at va: the rope room's
  // swing (ropeRules.swing, no climb, no push) in the alien's moving frame, so the rope pulls only along
  // itself relative to the alien and its length is never exceeded past ropeRules.STRETCH; then the frame is
  // carried on by va*dt. A rope longer than LEN is first taken in at REEL m/s: the body is drawn up along
  // it, keeping its velocity (it adds no swing speed).
  function bodyStep(b,A,va,dt){
    let dx=b.x-A.x,dy=b.y-A.y,dz=b.z-A.z,d=hypot(dx,dy,dz);
    if(b.len>LEN){
      b.len=max(LEN,min(b.len,max(d,LEN))-REEL*dt);
      if(d>b.len&&d>1e-9){const k=b.len/d;b.x=A.x+dx*k;b.y=A.y+dy*k;b.z=A.z+dz*k;}
    }
    b.vx-=va.x;b.vy-=va.y;b.vz-=va.z;
    const e=Math.exp(-DAMP*dt);b.vx*=e;b.vy*=e;b.vz*=e;
    ropeRules.swing(b,A,{climb:0,push:null,ropeLen:1e9},dt);
    b.x+=va.x*dt;b.y+=va.y*dt;b.z+=va.z*dt;
    b.vx+=va.x;b.vy+=va.y;b.vz+=va.z;
    return b;
  }
  // The swing's energy per unit mass in the alien's frame, above the lowest point of the rope.
  function energy(b,A,va){
    const ux=b.vx-va.x,uy=b.vy-va.y,uz=b.vz-va.z;
    return .5*(ux*ux+uy*uy+uz*uz)+G*(b.y-(A.y-b.len));
  }
  // The body on the floor (the validator's stand-in for the game's floor): feet never under it.
  function floorClamp(b,f){const feet=b.y-HAND;if(feet<f){b.y=f+HAND;if(b.vy<0)b.vy=0;return true;}return false;}

  // Runs the hanging body along glide P from body0 (hands {x,y,z,vx,vy,vz}) and rope len0, and measures it:
  // ok when the alien keeps WING clear of rock inside the box, the body keeps BODY clear of rock (after LIFT
  // s for the floor) and the turn rate stays under TURN; also the net climb, the most the rope stretched,
  // the swing's peak energy (as a swing angle, deg).
  function check(P,body0,len0,room){
    const b={x:body0.x,y:body0.y,z:body0.z,vx:body0.vx,vy:body0.vy,vz:body0.vz,len:len0};
    const A={},A2={},va={x:0,y:0,z:0};
    const c0=bodyClear(b,room),ceil=ceilOf(room,P.pts[1]),p0=P.pts;
    // A catch mid-dive may be nearer rock or the walls than a glide keeps: the first RECOVER s may not be
    // nearer than the catch was, after that the full clearances.
    const w0=room.clear(p0[0],p0[1],p0[2]),out0=max(0,abs(p0[0]-room.cx)-(room.half-WING),abs(p0[2]-room.cz)-(room.half-WING));
    let minWing=Infinity,minBody=Infinity,stretch=0,peak=0,maxTurn=0,why='';
    for(let i=0;i<P.n;i++){
      const t=i*DT;at(P,t,A);at(P,t+DT,A2);
      va.x=(A2.x-A.x)/DT;va.y=(A2.y-A.y)/DT;va.z=(A2.z-A.z)/DT;
      bodyStep(b,A,va,DT);
      floorClamp(b,room.floor);
      const d=hypot(b.x-A2.x,b.y-A2.y,b.z-A2.z);stretch=max(stretch,d-b.len);
      const e=energy(b,A2,va);peak=max(peak,e/(G*b.len));
      const early=t<RECOVER,wc=room.clear(A2.x,A2.y,A2.z);
      if(early?wc<min(WING,w0)-.05:wc<WING-1e-9)why=why||'wing';
      if(!early)minWing=min(minWing,wc);
      const out=max(abs(A2.x-room.cx),abs(A2.z-room.cz))-(room.half-WING);
      if(out>(early?out0+.05:1e-9)||A2.y>ceil)why=why||'box';
      const bc=bodyClear(b,room,t<LIFT);
      if(t>.5||bc<c0-.02)minBody=min(minBody,bc);
    }
    for(let i=1;i<P.n;i++){
      const a=i*6-6,c=i*6,p=P.pts,la=hypot(p[a+3],p[a+4],p[a+5]),lc=hypot(p[c+3],p[c+4],p[c+5]);
      const cs=(p[a+3]*p[c+3]+p[a+4]*p[c+4]+p[a+5]*p[c+5])/(la*lc);
      maxTurn=max(maxTurn,Math.acos(min(1,cs))/DT);
    }
    if(minBody<BODY)why=why||'body';
    const climb=P.pts[P.n*6+1]-P.pts[1];
    if(climb<CLIMB_MIN||climb>CLIMB_MAX)why=why||'climb';
    if(maxTurn>TURN*1.2)why=why||'turn';
    return {ok:!why,why,minWing,minBody,stretch,swing:Math.acos(max(-1,1-peak))*180/PI,peak,maxTurn,climb,
      end:{x:b.x,y:b.y,z:b.z,vx:b.vx,vy:b.vy,vz:b.vz}};
  }
  // The body's axis (hands down to the feet) from rock; on the floor in the first LIFT s it counts as clear.
  function bodyClear(b,room,lift){
    let c=Infinity;
    for(const k of [0,.9,HAND-.25]){
      const y=b.y-k;
      let q=room.clear(b.x,y,b.z);
      if(lift&&k>1&&y-room.floor<.5&&room.clear(b.x,room.floor+.6,b.z)>=BODY)q=Infinity;
      c=min(c,q);
    }
    return c;
  }
  // The glide for a catch: seeded candidates (seed, seed+1, ...) until one checks out; else the one whose
  // body stays clearest. start: the alien {x,y,z,vx,vy,vz}; body: the hands; len0: the rope at the catch.
  function plan(seed,start,body,len0,room){
    let best=null;
    for(let k=0;k<TRIES;k++){
      const P=candidate(rng(seed+k*7919),start,room,len0);
      const c=check(P,body,len0,room);
      P.check=c;P.seed=seed+k*7919;P.tries=k+1;
      if(c.ok)return P;
      if(!best||score(c)>score(best.check))best=P;
    }
    return best;
  }
  const score=c=>min(c.minBody-BODY,c.minWing-WING)+(c.climb>=CLIMB_MIN&&c.climb<=CLIMB_MAX?0:-1);

  // ---------- the timeline ----------
  // What the caught alien does t s after the catch, given when the ride ended (end: RIDE, or earlier when
  // you let go) and when it was out of sight (gone, or null still flying off): 'ride', 'leave', 'away'
  // (despawned), 'back' (a new one appears RESPAWN s after the ride ended).
  function phase(t,end=RIDE,gone=null){
    if(t<end)return 'ride';
    if(t>=end+RESPAWN)return 'back';
    if(gone===null||t<gone)return 'leave';
    return 'away';
  }
  // The flight off: up and out over the nearest wall top, speeding up to LEAVE. s {x,y,z,vx,vy,vz}.
  function leaveStep(s,room,dt){
    const ox=s.x-room.cx,oz=s.z-room.cz,ol=hypot(ox,oz)||1;
    const want={x:ox/ol*.55,y:.83,z:oz/ol*.55};
    const sp=hypot(s.vx,s.vy,s.vz),v=min(LEAVE,max(sp,6)+8*dt),k=1-Math.exp(-2.2*dt);
    let hx=(sp>1e-6?s.vx/sp:want.x)*(1-k)+want.x*k,hy=(sp>1e-6?s.vy/sp:want.y)*(1-k)+want.y*k,hz=(sp>1e-6?s.vz/sp:want.z)*(1-k)+want.z*k;
    const l=hypot(hx,hy,hz)||1;hx/=l;hy/=l;hz/=l;
    // Rock ahead: climb more steeply.
    if(room.clear(s.x+hx*2,s.y+hy*2,s.z+hz*2)<WING){hy=max(hy,.95);const m=hypot(hx,hy,hz);hx/=m;hy/=m;hz/=m;}
    s.vx=hx*v;s.vy=hy*v;s.vz=hz*v;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
    return s.y>room.top+GONE;
  }
  return {RIDE,SPEED,CLIMB_MIN,CLIMB_MAX,RESPAWN,GRACE,CATCH_R,LEN,REEL,V0,RAMP,TURN,TURN_ACC,A_MAX,V_MIN,ACC,DAMP,PITCH_MAX,PITCH_RATE,WING,BODY,LIFT,RECOVER,LEAVE,GONE,DT,TRIES,
    enter,sweep,rng,lenAt,speedAt,ceilOf,candidate,at,bodyStep,energy,floorClamp,check,bodyClear,plan,phase,leaveStep};
})();
