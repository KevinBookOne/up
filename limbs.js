'use strict';
// Shooting the three-legged creature apart (the owner's idea, 2026-12-21): "if you shoot off one leg, it
// will crawl like an earthworm / if you shoot off two, it will still try and crawl with one leg / if you
// shoot the core, it's dead", and "only creatures with full legs can climb onto the bubble".
// limbRules (pure, Node-tested): hit volumes that follow the pose (a sphere for the core, a capsule along
// each leg's arc), the leg and core states, the two crawls and the bite by legs left. limbView and
// limbDebris (browser): hiding a lost leg, the stump, the core's roll and pulse, and the falling leg.
// Ground points are [x,z] as in flipper (creature.js); heading 0 faces -z.
const limbRules = (() => {
  const {hypot,sin,cos,atan2,asin,PI,min,max,sqrt}=Math;
  // CORE_R: the core's hit sphere at the junction (no ball is drawn: the legs meet in a small saddle, and
  // this volume is the invisible kill spot); LEG_R: each leg's capsule at the root, LEG_TIP times that at
  // the tip (legs are thicker at the root); webs have no volume: a shot through a web alone does nothing.
  // SETTLE: seconds the body takes to slump into its crawl after losing a leg. LIFT: as the model's.
  const CORE_R=.17,LEG_R=.12,LEG_TIP=.6,SETTLE=.4,LIFT=flipper.LIFT??.045;
  // The earthworm (two legs): legs in a line, D0 apart when bunched; each cycle (T s) the front leg reaches
  // S forward (stretch), plants, then the core arches up (ARCH) and drags the rear leg up behind (contract).
  const WORM={D0:.46,S:.62,T:.8,LOW:.17,ARCH:.27,LIFT:.07,DRAG:.035,TURN:40};
  // The one-leg haul: the tip hooks from NEAR to FAR ahead of the core (HOOK high), grips, and the core is
  // jerked up to NEAR behind it with a sideways roll (ROLL), then rests. Phases as fractions of T.
  const HAUL={NEAR:.24,FAR:.78,T:1.42,LOW:.09,HOOK:.34,ROLL:.06,TURN:30,PH:[.46,.58,.76]};
  // The bite by legs left: reach (m) and seconds between bites. Two legs bite as usual; one leg is short
  // and slow; no legs, no bite.
  const BITE={3:{range:1.42,cool:1.55},2:{range:1.42,cool:1.55},1:{range:1.05,cool:2.6},0:null};
  const E=k=>{k=min(1,max(0,k));return k*k*k*(k*(6*k-15)+10);};
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k];
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  const unit=a=>{const l=hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l];};
  const rot=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[1]*cos(a)+v[0]*sin(a)];
  const mid=(a,b)=>lerp(a,b,.5),perp=d=>[d[1],-d[0]];
  const headingOf=d=>atan2(-d[0],-d[1]);
  const at=(g,h)=>[g[0],h,g[1]];
  const v3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],
    mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};
  v3.len=a=>sqrt(v3.dot(a,a));
  const count=b=>b.legs.filter(Boolean).length;

  // A creature's body around its flipper walker w: all three legs, walking. legs/canClimb/heading read it.
  function body(w){
    const b={w,legs:[true,true,true],mode:'walk',dead:false,c:null,settle:null,stub:[null,null,null],clock:0};
    Object.defineProperties(b,{
      count:{get:()=>count(b)},
      canClimb:{get:()=>!b.dead&&count(b)===3},
      heading:{get:()=>b.mode==='walk'?b.w.heading:b.c.heading},
    });
    return b;
  }
  const isBody=x=>!!(x&&x.legs&&x.w);

  // The crawl a body falls into for its legs left, from the pose snap it had when hit: centred on the hub's
  // ground point, facing the way it was going.
  function setup(b,snap){
    const n=count(b),hg=[snap.hub[0],snap.hub[2]],d=b.mode==='walk'?unit(flipper.dirOf(b.w.heading)):b.c.d;
    const keep=[0,1,2].filter(i=>b.legs[i]),roll=b.c?b.c.roll:0;
    const c={kind:n===2?'worm':n===1?'haul':'still',u:0,go:false,wait:0,d,dPrev:d,heading:headingOf(d),roll,cycles:0,side:1};
    if(n===2){
      const [a,e]=keep,fa=dot([snap.feet[a][0],snap.feet[a][2]],d),fe=dot([snap.feet[e][0],snap.feet[e][2]],d);
      Object.assign(c,{rear:fa<=fe?a:e,front:fa<=fe?e:a,R0:sub(hg,mul(d,WORM.D0/2)),F0:add(hg,mul(d,WORM.D0/2))});
    }else if(n===1)Object.assign(c,{leg:keep[0],C0:hg,P0:add(hg,mul(d,HAUL.NEAR))});
    else c.at=hg;
    b.mode='crawl';b.c=c;
  }
  // A shot at part ('core' or a leg index). Returns {kind:'dead'} for the core, {kind:'leg',leg,count}
  // for a leg shot off, {kind:'none'} otherwise.
  function shoot(b,part){
    if(b.dead)return {kind:'none'};
    if(part==='core'){b.dead=true;return {kind:'dead'};}
    if(!(part>=0&&part<3)||!b.legs[part])return {kind:'none'};
    const snap=pose(b),tall=min(1,max(0,(snap.hub[1]-flipper.LOW)/(flipper.TALL-flipper.LOW)));
    // The stump points where the leg left the core, kept relative to the heading.
    const q=flipper.legCurve(snap.hub,snap.feet[part],snap.f,snap.air===part,snap.s,tall),dir=v3.sub(q[1],q[0]),l=v3.len(dir)||1;
    b.stub[part]={yaw:atan2(dir[0],dir[2])-headingOf(snap.f),up:asin(max(-1,min(1,dir[1]/l)))};
    b.legs[part]=false;
    setup(b,snap);
    b.settle={t:0,from:snap};
    return {kind:'leg',leg:part,count:count(b)};
  }

  // Plans the next crawl cycle toward travel (unit [x,z], or a function of the body giving one), turning at
  // most TURN degrees a cycle; ok([x,z]) says where a foot or the core may go. False if nothing fits.
  function plan(b,travel,ok){
    const c=b.c,G=c.kind==='worm'?WORM:HAUL;
    let t=typeof travel==='function'?travel(b):travel;
    t=t?unit(t):c.d;
    let turn=atan2(c.d[0]*t[1]-c.d[1]*t[0],dot(c.d,t));
    const lim=G.TURN*PI/180;turn=max(-lim,min(lim,turn));
    for(const extra of [0,.5,-.5,1,-1,1.6,-1.6]){
      const d=rot(c.d,turn+extra*lim);
      if(c.kind==='worm'){
        const F1=add(c.R0,mul(d,WORM.D0+WORM.S)),R1=sub(F1,mul(d,WORM.D0));
        if(ok(F1)&&ok(mid(R1,F1))){Object.assign(c,{F1,R1,dPrev:c.d,d});c.heading=headingOf(d);return true;}
      }else{
        const P1=add(c.C0,mul(d,HAUL.FAR)),C1=sub(P1,mul(d,HAUL.NEAR));
        if(ok(P1)&&ok(C1)){Object.assign(c,{P1,C1,dPrev:c.d,d});c.heading=headingOf(d);c.side=-c.side;return true;}
      }
    }
    return false;
  }
  // Advances dt seconds. The walking body goes through flipper.advance (returns its touchdowns); a crawling
  // one through its cycles (returns cycles finished).
  function advance(b,dt,travel,ok=()=>true){
    if(!isBody(b))return flipper.advance(b,dt,travel,ok);
    if(b.dead)return 0;
    b.clock+=dt;
    // Paralysed by the crystal's shock wave (crystalRules.paralysed): lies on its back, then carries on.
    if(b.para!=null){
      b.para+=dt;
      if(PARA().paralysed(b.para).phase!=='done')return 0;
      b.para=null;dt=0;
    }
    if(b.mode==='walk')return flipper.advance(b.w,dt,travel,ok);
    if(b.settle){
      b.settle.t+=dt;
      if(b.settle.t<SETTLE)return 0;
      dt=b.settle.t-SETTLE;b.settle=null;
    }
    const c=b.c;let done=0;
    if(c.kind==='still')return 0;
    const T=c.kind==='worm'?WORM.T:HAUL.T;
    for(let guard=0;dt>1e-12&&guard<100;guard++){
      if(!c.go){
        if(c.wait>dt){c.wait-=dt;break;}
        dt-=c.wait;c.wait=0;
        if(plan(b,travel,ok)){c.go=true;c.u=0;}else{c.wait=.25;continue;}
      }
      const du=dt/T;
      if(c.u+du<1){c.u+=du;dt=0;}
      else{
        dt-=(1-c.u)*T;
        if(c.kind==='worm'){c.R0=c.R1;c.F0=c.F1;}
        else{c.roll+=hypot(c.C1[0]-c.C0[0],c.C1[1]-c.C0[1])/CORE_R;c.C0=c.C1;c.P0=c.P1;}
        c.u=0;c.go=false;c.cycles++;done++;
      }
    }
    return done;
  }
  // The pose of a body (or a bare flipper walker): hub [x,h,z], feet by leg, air, f, glow, s as
  // flipper.pose, plus gone (legs lost), stub (each lost leg's stump direction, unit [x,y,z]), roll (the
  // core's roll in radians about the axis across f) and pulse (0..1, the legless core's throb).
  function pose(b){
    if(!isBody(b))return flipper.pose(b);
    let p;
    if(b.mode==='walk')p=flipper.pose(b.w);
    else{
      p=crawlPose(b);
      if(b.settle){
        const S=b.settle.from,k=E(b.settle.t/SETTLE),L=(a,z)=>a.map((v,i)=>v+(z[i]-v)*k);
        const hub=L(S.hub,p.hub);
        const feet=p.feet.map((f,i)=>{
          if(!b.legs[i])return hub.slice();
          const g=L(S.feet[i],f),moved=hypot(f[0]-S.feet[i][0],f[2]-S.feet[i][2]);
          if(moved>.05)g[1]=max(g[1],.1*sin(PI*k));
          return g;
        });
        p={...p,hub,feet,glow:p.glow.map((g,i)=>max(g,(S.glow[i]||0)*(1-k)))};
      }
    }
    p.gone=b.legs.map(l=>!l);
    p.stub=b.stub.map(s=>{
      if(!s)return null;
      const a=s.yaw+headingOf(p.f),c=cos(s.up);
      return [sin(a)*c,sin(s.up),cos(a)*c];
    });
    if(p.roll===undefined)p.roll=0;
    if(p.pulse===undefined)p.pulse=0;
    if(b.para!=null)p=paraPose(b,p);
    return p;
  }
  // ---- paralysed (the crystal's shock wave; timings and the twitching legs from crystalRules) ----
  // crystal.js loads after this file: its rules are looked up when needed.
  const PARA=()=>crystalRules;
  // Struck by the shock wave: a step under way lands, then it goes over onto its back. Not when dead.
  function paralyse(b){
    if(!isBody(b)||b.dead)return false;
    const w=b.w;
    if(b.mode==='walk'&&w.step){w.feet[w.step.leg]=w.step.land.slice();Object.assign(w,{phase:'pause',timer:flipper.PAUSE,s:0,step:null});}
    b.para=0;b.paraSeed=b.paraSeed??Math.random();
    return true;
  }
  // The pose on its back: the hub let down to the ground, the legs it still has drawn in and pointing up,
  // twitching (lost legs stay lost); up (0..1) blends from the pose it had, over and back.
  function paraPose(b,p){
    const R=PARA(),up=R.paralysed(b.para).up;
    if(up<=0)return p;
    const h=p.hub,low=.06,feet=p.feet.map((f,i)=>{
      if(!b.legs[i])return [h[0],h[1]+(low-h[1])*up,h[2]];
      let dx=f[0]-h[0],dz=f[2]-h[2],d=hypot(dx,dz);
      if(d<1e-3){const a=headingOf(p.f)+i*2*PI/3;dx=-sin(a);dz=-cos(a);d=1;}
      const g=R.legsUp(i,b.para,b.paraSeed),r=flipper.REACH*(g.out+.18),y=low+g.lift*.6*flipper.REACH;
      const t=[h[0]+dx/d*r,y,h[2]+dz/d*r];
      return f.map((v,k)=>v+(t[k]-v)*up);
    });
    return {...p,hub:[h[0],h[1]+(low-h[1])*up,h[2]],feet,air:-1,s:0,para:up};
  }
  const paralysed=b=>isBody(b)&&b.para!=null;
  function crawlPose(b){
    const c=b.c,glow=[0,0,0],feet=[0,1,2].map(()=>null);
    let hub,f=c.d,roll=c.roll,pulse=0;
    if(c.kind==='worm'){
      const u=c.go?c.u:0,W=WORM;
      if(!c.go){feet[c.rear]=at(c.R0,0);feet[c.front]=at(c.F0,0);hub=at(mid(c.R0,c.F0),W.LOW);}
      else if(u<.5){
        const k=E(u/.5),F=lerp(c.F0,c.F1,k);
        feet[c.rear]=at(c.R0,0);feet[c.front]=at(F,W.LIFT*sin(PI*k));
        hub=at(lerp(mid(c.R0,c.F0),mid(c.R0,c.F1),k),W.LOW-.02*sin(PI*k));glow[c.front]=sin(PI*k);
      }else{
        const k=E((u-.5)/.5),R=lerp(c.R0,c.R1,k);
        feet[c.front]=at(c.F1,0);feet[c.rear]=at(R,W.DRAG*sin(PI*k));
        hub=at(lerp(mid(c.R0,c.F1),mid(c.R1,c.F1),k),W.LOW+W.ARCH*sin(PI*k));glow[c.rear]=.6*sin(PI*k);
      }
      if(c.go)f=unit(lerp(c.dPrev,c.d,E(u/.5)));
    }else if(c.kind==='haul'){
      const H=HAUL,[p1,p2,p3]=H.PH,u=c.go?c.u:0,i=c.leg;
      if(!c.go){feet[i]=at(c.P0,0);hub=at(c.C0,H.LOW);}
      else if(u<p1){
        // The hook: the tip swings up and over to FAR ahead; the core strains back a little and sways.
        const k=E(u/p1),side=perp(c.d),P=lerp(c.P0,c.P1,k);
        feet[i]=at(P,H.HOOK*sin(PI*k));glow[i]=sin(PI*k);
        hub=at(add(sub(c.C0,mul(c.d,.03*sin(PI*k))),mul(side,.012*c.side*sin(2*PI*k))),H.LOW+.015*sin(PI*k));
        f=unit(lerp(c.dPrev,c.d,k));
      }else if(u<p2){
        // The grip: the tip planted, the core quivering against it.
        const k=(u-p1)/(p2-p1);
        feet[i]=at(c.P1,0);hub=at(c.C0,H.LOW+.008*sin(PI*k)*sin(6*PI*k));
      }else if(u<p3){
        // The haul: the core jerked up to the tip with a roll to the side.
        const k=E((u-p2)/(p3-p2)),side=perp(c.d);
        feet[i]=at(c.P1,0);
        hub=at(add(lerp(c.C0,c.C1,k),mul(side,H.ROLL*c.side*sin(PI*k))),H.LOW+.05*sin(PI*k));
        roll=c.roll+hypot(c.C1[0]-c.C0[0],c.C1[1]-c.C0[1])*k/CORE_R;
      }else{
        feet[i]=at(c.P1,0);hub=at(c.C1,H.LOW);
        roll=c.roll+hypot(c.C1[0]-c.C0[0],c.C1[1]-c.C0[1])/CORE_R;
      }
    }else{
      hub=at(c.at,HAUL.LOW);pulse=.5+.5*sin(b.clock*5.5);
    }
    for(let i=0;i<3;i++)if(!feet[i])feet[i]=hub.slice();
    return {hub,feet,air:-1,f,glow,s:0,roll,pulse};
  }

  // ---- hit volumes ----
  // The parts in the world for pose p (as flipper's place draws it: y(x,z) the ground, size the growth):
  // core {c,r} and each leg's arc as a polyline with radius lr (null when lost).
  function parts(p,y,size=1){
    const gx=p.hub[0],gz=p.hub[2];
    const world=q=>{const x=gx+(q[0]-gx)*size,z=gz+(q[2]-gz)*size;return [x,y(x,z)+LIFT+q[1]*size,z];};
    const hub=world(p.hub),tall=min(1,max(0,(p.hub[1]-flipper.LOW)/(flipper.TALL-flipper.LOW))),r=CORE_R*size;
    const legs=[0,1,2].map(i=>{
      if(p.gone&&p.gone[i])return null;
      const [a,m,e]=flipper.legCurve(hub,world(p.feet[i]),p.f,p.air===i,p.s,tall),pts=[];
      for(let k=0;k<=6;k++){
        const t=k/6,A=(1-t)*(1-t),B=2*t*(1-t),C=t*t;
        pts.push([a[0]*A+m[0]*B+e[0]*C,a[1]*A+m[1]*B+e[1]*C,a[2]*A+m[2]*B+e[2]*C]);
      }
      return pts;
    });
    // lrs: the capsule's radius at each of the 7 points, root to tip.
    return {core:hub,r,legs,lr:LEG_R*size,lrs:[0,1,2,3,4,5,6].map(k=>LEG_R*size*(1-(1-LEG_TIP)*k/6))};
  }
  function sphere(o,d,c,r){
    const oc=v3.sub(o,c),b=v3.dot(oc,d),q=v3.dot(oc,oc)-r*r;
    if(q<=0)return 0;
    const disc=b*b-q;if(disc<0||b>0)return Infinity;
    return -b-sqrt(disc);
  }
  // Closest approach of the ray o+s d (s>=0, d unit) to segment a-b: {s,dist}.
  function raySeg(o,d,a,b){
    const u=v3.sub(b,a),w=v3.sub(o,a),B=v3.dot(d,u),C=v3.dot(u,u)||1e-12,D=v3.dot(d,w),Ew=v3.dot(u,w);
    const den=C-B*B;
    let t=den>1e-9?min(1,max(0,(Ew-B*D)/den)):0;
    let s=max(0,B*t-D);
    t=min(1,max(0,(B*s+Ew)/C));s=max(0,B*t-D);
    const pr=v3.add(o,v3.mul(d,s)),q=v3.add(a,v3.mul(u,t));
    return {s,dist:v3.len(v3.sub(pr,q))};
  }
  // The first part along the ray (o, unit d, arrays) within maxDist: {dist, part ('core' or 0-2)} or null.
  function rayHit(P,o,d,maxDist=Infinity){
    let best=null;
    const cd=sphere(o,d,P.core,P.r);
    if(cd<Infinity&&cd<=maxDist)best={dist:cd,part:'core'};
    P.legs.forEach((pts,i)=>{
      if(!pts)return;
      // The capsule starts outside the core, so a shot at the ball hits the ball.
      for(let k=0;k<pts.length-1;k++){
        const a=k?pts[k]:v3.add(pts[0],v3.mul(v3.sub(pts[1],pts[0]),min(.9,P.r/(v3.len(v3.sub(pts[1],pts[0]))||1))));
        const h=raySeg(o,d,a,pts[k+1]),lr=P.lrs?(P.lrs[k]+P.lrs[k+1])/2:P.lr;
        if(h.dist>lr)continue;
        const dist=max(0,h.s-sqrt(lr*lr-h.dist*h.dist));
        if(dist<=maxDist&&(!best||dist<best.dist-1e-9))best={dist,part:i};
      }
    });
    // A ray that also meets the ball, struck on a leg's root next to it, counts as a core shot.
    if(best&&best.part!=='core'&&cd<Infinity&&cd<=maxDist){
      const x=v3.add(o,v3.mul(d,best.dist));
      if(v3.len(v3.sub(x,P.core))<P.r+(P.lrs?P.lrs[0]:P.lr)+.05)best={dist:cd,part:'core'};
    }
    return best;
  }
  // Distance from point x to each leg (Infinity when lost), and to the core's surface.
  function legDistances(P,x){
    return P.legs.map(pts=>{
      if(!pts)return Infinity;
      let m=Infinity;
      for(let k=0;k<pts.length-1;k++){
        const a=pts[k],u=v3.sub(pts[k+1],a),t=min(1,max(0,v3.dot(v3.sub(x,a),u)/(v3.dot(u,u)||1e-12)));
        m=min(m,v3.len(v3.sub(x,v3.add(a,v3.mul(u,t)))));
      }
      return m;
    });
  }
  // The part a point on or near the body belongs to (a turret's or other weapon's impact point).
  function nearestPart(P,x){
    const core=v3.len(v3.sub(x,P.core))-P.r;
    const legs=legDistances(P,x).map(d=>d-P.lr);
    let best='core',bd=core;
    legs.forEach((d,i)=>{if(d<bd-.02)best=i,bd=d;});
    return best;
  }
  // The n legs nearest to point x, nearest first (a blast or the flame strips these).
  function nearestLegs(P,x,n=1){
    return legDistances(P,x).map((d,i)=>[d,i]).filter(a=>a[0]<Infinity).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1]);
  }
  const bite=n=>BITE[n]||null;
  return {CORE_R,LEG_R,LEG_TIP,LIFT,SETTLE,WORM,HAUL,BITE,body,isBody,shoot,advance,pose,plan,parts,rayHit,raySeg,nearestPart,nearestLegs,legDistances,bite,count,paralyse,paralysed,
    canClimb:b=>!b.dead&&count(b)===3};
})();

// ---------- browser: a body's look (lost legs, stumps, torn webs, the saddle's roll and twitch) ----------
// model: flipper.build's. Its place(p,...) draws all of it from the pose (gone, stub, roll, pulse), so
// dress(p,size) after model.place(p,...) is kept for older callers and only re-checks what is shown.
function limbView(model){
  function dress(p){
    for(let i=0;i<3;i++){
      const gone=!!(p.gone&&p.gone[i]);
      model.legs[i].mesh.visible=!gone;model.legs[i].tip.visible=false;
      if(model.stumps)model.stumps[i].visible=gone;
    }
  }
  return {dress,stumps:model.stumps||[]};
}

// ---------- browser: legs shot off, falling, twitching and fading ----------
// ground(x,z): the floor's height. detach(model,i) copies leg i as drawn (pale, its veins still flushed)
// and throws it from the junction.
function limbDebris(scene,ground){
  const {random,exp,max,min}=Math,V=THREE.Vector3;
  const TWITCH=1.5,STILL=3.2,FADE=1,list=[],MAX=16;
  const q=new THREE.Quaternion(),w=new V(),tmp=new V();
  function detach(model,i){
    const src=model.legs[i].mesh,g=src.geometry,P=g.attributes.position.array;
    const c=new V();for(let k=0;k<P.length;k+=3)c.x+=P[k],c.y+=P[k+1],c.z+=P[k+2];
    c.divideScalar(P.length/3);
    const geo=new THREE.BufferGeometry();
    for(const name of Object.keys(g.attributes))geo.setAttribute(name,g.attributes[name].clone());
    const pos=geo.attributes.position.array;
    for(let k=0;k<pos.length;k+=3){pos[k]-=c.x;pos[k+1]-=c.y;pos[k+2]-=c.z;}
    geo.setIndex(g.index.clone());
    const mat=model.skinMaterial(false,{flash:{value:0},frost:{value:src.material.uniforms.frost.value}});
    mat.transparent=true;
    const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;
    mesh.position.copy(model.group.position).add(c);
    scene.add(mesh);
    // Thrown out from the junction along the leg, a little up, spinning.
    const out=c.clone().setY(0);if(out.lengthSq()<1e-6)out.set(random()-.5,0,random()-.5);out.normalize();
    const v=out.multiplyScalar(1.2+random()*.8).setY(1.6+random()*.8);
    const SEG=model.SEG,RING=model.RING,samples=[];
    for(let s=0;s<=4;s++)for(const j of [0,Math.round(RING/2)])samples.push(new V().fromArray(pos,(Math.round(s*SEG/4)*(RING+1)+j)*3));
    const d={mesh,mat,v,w:new V(random()-.5,random()-.5,random()-.5).multiplyScalar(9),age:0,kick:.05,samples,ground:false};
    list.push(d);
    while(list.length>MAX)remove(list[0]);
    return d;
  }
  function remove(d){scene.remove(d.mesh);d.mesh.geometry.dispose();d.mat.dispose();list.splice(list.indexOf(d),1);}
  function update(dt){
    for(const d of list.slice()){
      d.age+=dt;
      if(d.age<TWITCH){
        // Twitching: sudden small kicks and curls, weaker as it dies.
        if((d.kick-=dt)<=0){
          d.kick=.07+random()*.16;const k=1-d.age/TWITCH;
          d.w.add(tmp.set(random()-.5,random()-.5,random()-.5).multiplyScalar(14*k));
          if(d.ground)d.v.add(tmp.set((random()-.5)*.6,.5+random()*.7,(random()-.5)*.6).multiplyScalar(k));
        }
      }
      d.v.y-=9.8*dt;
      d.mesh.position.addScaledVector(d.v,dt);
      const a=d.w.length();
      if(a>1e-6){q.setFromAxisAngle(w.copy(d.w).divideScalar(a),a*dt);d.mesh.quaternion.premultiply(q);}
      // The lowest sample against the floor: pushed up, bounce killed, slid and spun down by friction.
      let low=Infinity;
      for(const s of d.samples){tmp.copy(s).applyQuaternion(d.mesh.quaternion).add(d.mesh.position);low=min(low,tmp.y-ground(tmp.x,tmp.z));}
      d.ground=low<.05;
      if(low<.03){
        d.mesh.position.y+=.03-low;
        if(d.v.y<0)d.v.y*=-.25;
        const f=exp(-(d.age<TWITCH?5:12)*dt);d.v.x*=f;d.v.z*=f;d.w.multiplyScalar(f);
      }
      if(d.age>=TWITCH&&d.ground){const f=exp(-10*dt);d.v.multiplyScalar(f);d.w.multiplyScalar(f);}
      // The veins stay flushed while it twitches, then go pale; then it fades out.
      const u=d.mat.uniforms;
      u.flushA.value=u.flushB.value=.8*max(0,1-d.age/TWITCH);
      u.fade.value=min(1,max(0,1-(d.age-STILL)/FADE));
      if(d.age>=STILL+FADE)remove(d);
    }
  }
  function clear(){for(const d of list.slice())remove(d);}
  return {detach,update,clear,list,TWITCH,STILL,FADE};
}
