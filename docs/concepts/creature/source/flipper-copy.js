// Snapshot of the game's creature.js (2026-12-21), used only for the walk poses (walker/advance/pose/legCurve). Not loaded by the game.
'use strict';
// The three-legged creature and its walk, as drawn (docs/concepts/ideas-2026-12-21/wall-alien-creature-walk.jpg):
// three curved legs from a glowing hub. Each step the rear leg vaults up, stands straight up over the
// two planted feet (the tall stalk), tips over forward and lands in front, so the body flips end over
// end: legs 1,3,2 (rear to front) become 3,2,1. Planted feet never move. Feet fall left and right of the
// line in turn and each step leans 15 degrees off the travel line, the other way each time, so it
// cannot walk straight. Ground points are [x,z]; heading 0 faces -z.
// flipperKind({scale, time}): the same creature and walk with every length times scale and every duration
// times time (the bubble room's small, quick swarm); flipper is the full-size one every other level uses.
function flipperKind({scale=1,time=1}={}){
  const {sin,cos,atan2,hypot,sqrt,PI,max,min}=Math,RAD=PI/180,S=scale;
  // REACH: leg length; STEP: foot spacing along the line (the body moves one STEP a step, a foot three);
  // WIDE: feet this far left/right of the line; STEP_TIME: one vault; PAUSE: all feet down between
  // steps; LOW: hub height with all feet down; FADE: the airborne leg's red fades this long after touchdown.
  const REACH=.8*S,STEP=.8*S,WIDE=.18*S,STEP_TIME=.28*time,PAUSE=.04*time,LOW=.4*S,FADE=.12*time,ZIG=15,JITTER=6;
  // The drawing's six frames as step phases: all down, rear leg lifting, straight up, the tall stalk
  // over the planted pair, tipping over forward, landed in front.
  const KEYS=[0,.2,.4,.58,.8,1];
  // Hub height of the tall stalk: legs nearly straight down to the planted pair.
  const TALL=sqrt((.97*REACH)**2-(hypot(STEP,2*WIDE)/2)**2);
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k];
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  const unit=a=>{const l=hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l];};
  const left=f=>[f[1],-f[0]];
  const rot=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[1]*cos(a)+v[0]*sin(a)];
  const mean=(...p)=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
  const dirOf=h=>[-sin(h),-cos(h)];

  // A new walker, hub over start, facing heading: leg 1 at the rear, leg 3 in the middle (on the
  // right), leg 2 in front. wait: seconds before the first step.
  function walker(start,heading,{rand=Math.random,wait=PAUSE,side=1}={}){
    const f=dirOf(heading),l=left(f),c=sub(start,mul(l,WIDE/3));
    const feet=[add(sub(c,mul(f,STEP)),mul(l,WIDE)),add(add(c,mul(f,STEP)),mul(l,WIDE)),sub(c,mul(l,WIDE))];
    return {feet,phase:'pause',timer:wait,s:0,step:null,glow:[0,0,0],zig:side,rand,heading,steps:0};
  }
  // Legs ordered rear to front along the travel direction t.
  const order=(w,t)=>[0,1,2].sort((a,b)=>dot(w.feet[a],t)-dot(w.feet[b],t));
  // The next step toward unit ground direction travel: the rear leg vaults over the other two and lands
  // 1.5 STEP past their midpoint, on the side of the nearer planted foot. ok([x,z]) says where it may
  // land and stand; body([x,z]), where the body may end up (ok by default). Tries the zig, the other way,
  // then steeper turns; null if nothing is allowed.
  function plan(w,travel,ok=()=>true,body=ok){
    const [a,b,c]=order(w,travel),A=w.feet[a],B=w.feet[b],C=w.feet[c],M=mean(B,C);
    const z=w.zig,j=(w.rand()*2-1)*JITTER;
    for(const ang of [z*(ZIG+j),-z*ZIG,z*40,-z*40,z*70,-z*70]){
      const f=rot(travel,ang*RAD),l=left(f),side=Math.sign(dot(sub(B,M),l))||z;
      const land=add(add(M,mul(f,1.5*STEP)),mul(l,side*WIDE)),c1=mean(B,C,land);
      if(ok(land)&&body(c1)&&ok(M))return {leg:a,planted:[b,c],from:A,land,M,c0:mean(A,B,C),c1,f:unit(sub(land,A)),zig:-Math.sign(ang)||-z};
    }
    return null;
  }
  // Advances dt seconds; travel is a unit [x,z] or a function of the walker giving one, asked only when a
  // step is planned. Returns the number of touchdowns. ok, body: as plan's.
  function advance(w,dt,travel,ok,body){
    let landed=0;
    for(let i=0;i<3;i++)if(!w.step||w.step.leg!==i)w.glow[i]=max(0,w.glow[i]-dt/FADE);
    for(let guard=0;dt>1e-12&&guard<1000;guard++){
      if(w.phase==='pause'){
        if(w.timer>dt){w.timer-=dt;dt=0;break;}
        dt-=w.timer;w.timer=0;
        const t=typeof travel==='function'?travel(w):travel,p=t&&plan(w,unit(t),ok,body);
        if(p){Object.assign(w,{phase:'step',s:0,step:p,zig:p.zig,heading:atan2(-p.f[0],-p.f[1])});w.glow[p.leg]=1;}
        else w.timer=PAUSE;
      }else{
        const ds=dt/STEP_TIME;
        if(w.s+ds<1){w.s+=ds;dt=0;for(const k of KEYS)if(Math.abs(w.s-k)<1e-7)w.s=k;}
        else{
          dt-=(1-w.s)*STEP_TIME;
          w.feet[w.step.leg]=w.step.land.slice();
          Object.assign(w,{phase:'pause',timer:PAUSE,s:0,step:null});w.steps++;landed++;
        }
      }
    }
    return landed;
  }
  // Seconds to the next key frame (from a pause: to the end of the pause and on to the second frame).
  function toNextKey(w){
    if(w.phase==='pause')return w.timer+KEYS[1]*STEP_TIME;
    const k=KEYS.find(k=>k>w.s+1e-6);
    return (k-w.s)*STEP_TIME;
  }
  // Which of the six drawn frames the pose is on (0-5), or -1 between them.
  function keyIndex(w){
    if(w.phase==='pause')return 0;
    const i=KEYS.findIndex(k=>Math.abs(k-w.s)<1e-6);
    return i;
  }
  // Cubic Hermite through keyed points (arrays) at times T; m: tangents.
  function hermite(T,P,m,s){
    let i=0;while(i<T.length-2&&s>T[i+1])i++;
    const h=T[i+1]-T[i],u=min(1,max(0,(s-T[i])/h)),u2=u*u,u3=u2*u;
    const a=2*u3-3*u2+1,b=u3-2*u2+u,c=-2*u3+3*u2,d=u3-u2;
    return P[i].map((_,k)=>a*P[i][k]+b*h*m[i][k]+c*P[i+1][k]+d*h*m[i+1][k]);
  }
  // Catmull-Rom tangents on uneven times; ends given; the tall frames held (slowed) by HOLD.
  const HOLD=.35,LIFT=1.2*S;
  function tangents(T,P,first,last){
    return P.map((p,i)=>i===0?first:i===P.length-1?last:
      p.map((_,k)=>(P[i+1][k]-P[i-1][k])/(T[i+1]-T[i-1])*(i===2||i===3?HOLD:1)));
  }
  const at=(g,h)=>[g[0],h,g[1]];
  // The pose: hub [x,h,z] and feet [x,h,z] by leg, h above the ground; air: the leg in the air (or -1);
  // f: the vault's ground direction; glow: each leg's red (1 in the air, fading after touchdown).
  function pose(w){
    const feet=w.feet.map(q=>at(q,0));
    if(w.phase!=='step'){
      const c=mean(...w.feet),f=dirOf(w.heading);
      return {hub:at(c,LOW),feet,air:-1,f,glow:w.glow.slice(),s:0};
    }
    const {leg,from,land,M,c0,c1,f}=w.step,s=w.s,L=REACH;
    const H=[at(c0,LOW),at(lerp(c0,M,.25),.52*S),at(lerp(c0,M,.3),TALL),at(add(M,mul(f,.05*S)),TALL-.02*S),at(lerp(M,c1,.55),.56*S),at(c1,LOW)];
    const off=(p,fw,up)=>[p[0]+f[0]*fw*L,p[1]+up*L,p[2]+f[1]*fw*L];
    const F=[at(from,0),off(H[1],-.55,.8),off(H[2],-.06,1),off(H[3],0,1),off(H[4],.78,.45),at(land,0)];
    const zero=[0,0,0];
    const hub=hermite(KEYS,H,tangents(KEYS,H,zero,zero),s);
    // The foot lifts straight up and sets straight down, gently (LIFT: height per unit of step).
    const foot=hermite(KEYS,F,tangents(KEYS,F,[0,LIFT,0],[0,-LIFT,0]),s);
    foot[1]=max(0,foot[1]);
    feet[leg]=foot;
    return {hub,feet,air:leg,f,glow:w.glow.slice(),s};
  }
  // The leg from hub to foot as a quadratic Bezier [hub, control, foot] in [x,h,z]: bowed by the sagitta
  // that gives about REACH of arc (at least 14% of the chord); legs on the ground straighten as the hub
  // rises to the tall stalk (tall: 0 low, 1 tall). A leg on the ground bows upward (backward
  // when straight under the hub); the vaulting leg bows like a whip, back while rising, forward while
  // falling, straight at the top, blending into the ground bow at lift-off and touchdown.
  function legCurve(hub,foot,f,air,s,tall=0){
    const c=[foot[0]-hub[0],foot[1]-hub[1],foot[2]-hub[2]],n=hypot(...c)||1e-6,u=c.map(v=>v/n);
    const b=min(.32*S,max(.14*n,sqrt(max(0,3*n*(REACH-n)/8))))*(air?1:1-.75*tall);
    const perp=v=>{const d=v[0]*u[0]+v[1]*u[1]+v[2]*u[2];return [v[0]-d*u[0],v[1]-d*u[1],v[2]-d*u[2]];};
    const norm=v=>{const l=hypot(...v);return l>1e-6?v.map(x=>x/l):null;};
    const back=[-f[0],0,-f[1]],pu=perp([0,1,0]),pb=perp(back);
    let g=norm([pu[0]+.3*pb[0],pu[1]+.3*pb[1],pu[2]+.3*pb[2]])||norm(pb)||[0,1,0];
    if(air){
      // cross(u, left(f)): the chord turned a quarter back, in the plane of the vault.
      const l=[f[1],0,-f[0]],wv=norm([u[1]*l[2]-u[2]*l[1],u[2]*l[0]-u[0]*l[2],u[0]*l[1]-u[1]*l[0]])||g;
      const m=-cos(PI*s),k=min(1,s/.12,(1-s)/.12),e=k*k*(3-2*k);
      g=g.map((v,i)=>v*(1-e)+wv[i]*m*e);
    }
    const mid=[(hub[0]+foot[0])/2,(hub[1]+foot[1])/2,(hub[2]+foot[2])/2];
    return [hub,mid.map((v,i)=>v+2*b*g[i]),foot];
  }

  // The model: a hub and three legs whose tubes are rebuilt each pose (in the group's frame, which sits
  // on the hub). The leg in the air glows red.
  function build(buildPart,{flash,frost}){
    const SEG=20,RING=8,RAD0=.07*S,RAD1=.04*S,TIP=.045*S;
    const group=new THREE.Group();
    const ringIdx=[];
    for(let i=0;i<SEG;i++)for(let j=0;j<RING;j++){
      const a=i*(RING+1)+j,b=a+RING+1;ringIdx.push(a,a+1,b,b,a+1,b+1);
    }
    const count=(SEG+1)*(RING+1);
    const legs=[0,1,2].map(i=>{
      const mesh=buildPart({name:'leg'+(i+1),positions:new Array(count*3).fill(0),normals:new Array(count*3).fill(0),indices:ringIdx,
        color:0x0b0b10,emissive:0,metalness:.7,roughness:.25},flash,false,frost);
      mesh.frustumCulled=false;
      const tip=new THREE.Mesh(new THREE.SphereGeometry(TIP,8,6),mesh.material);
      tip.frustumCulled=false;
      group.add(mesh,tip);
      return {mesh,tip,lit:mesh.material.uniforms.lit.value};
    });
    const hubGeo=new THREE.SphereGeometry(.13*S,12,8);
    const hub=buildPart({name:'hub',positions:[...hubGeo.attributes.position.array],normals:[...hubGeo.attributes.normal.array],
      indices:[...hubGeo.index.array],color:0x3a0800,emissive:0xff3a0c,metalness:.3,roughness:.4},flash,false,frost);
    hubGeo.dispose();group.add(hub);
    const RED=new THREE.Color(1,.09,.035);
    const V=THREE.Vector3,P=new V(),T=new V(),N=new V(),Bn=new V(),tmp=new V();
    // Writes one leg's tube for the curve q (group frame), radius scaled by size.
    function tube(leg,q,size){
      const pos=leg.mesh.geometry.attributes.position,nor=leg.mesh.geometry.attributes.normal;
      const [p0,p1,p2]=q.map(a=>new V(...a));
      // The bow's plane: its normal is fixed along the leg.
      Bn.copy(p2).sub(p0).cross(tmp.copy(p1).sub(p0));
      if(Bn.lengthSq()<1e-10)Bn.copy(p2).sub(p0).cross(new V(0,1,0));
      if(Bn.lengthSq()<1e-10)Bn.set(1,0,0);
      Bn.normalize();
      for(let i=0;i<=SEG;i++){
        const t=i/SEG,a=(1-t)*(1-t),b=2*t*(1-t),c=t*t;
        P.set(0,0,0).addScaledVector(p0,a).addScaledVector(p1,b).addScaledVector(p2,c);
        T.set(0,0,0).addScaledVector(p1.clone().sub(p0),2*(1-t)).addScaledVector(p2.clone().sub(p1),2*t).normalize();
        N.copy(Bn).cross(T).normalize();
        const r=(RAD0+(RAD1-RAD0)*t)*size;
        for(let j=0;j<=RING;j++){
          const th=j/RING*PI*2,cx=cos(th),sy=sin(th),k=i*(RING+1)+j;
          const nx=N.x*cx+Bn.x*sy,ny=N.y*cx+Bn.y*sy,nz=N.z*cx+Bn.z*sy;
          pos.setXYZ(k,P.x+nx*r,P.y+ny*r,P.z+nz*r);nor.setXYZ(k,nx,ny,nz);
        }
      }
      pos.needsUpdate=nor.needsUpdate=true;
      leg.tip.position.copy(p2);leg.tip.scale.setScalar(size);
    }
    // Places the model for pose p (flipper.pose). y(x,z): the ground's height there. size: growth
    // while crawling out of a hole, about the hub's ground point.
    function place(p,y,size=1){
      const gx=p.hub[0],gz=p.hub[2];
      const world=q=>{const x=gx+(q[0]-gx)*size,z=gz+(q[2]-gz)*size;return [x,y(x,z)+TIP+q[1]*size,z];};
      const hub=world(p.hub),feet=p.feet.map(world);
      group.position.set(...hub);
      hubMesh.scale.setScalar(size);
      for(let i=0;i<3;i++){
        const local=a=>[a[0]-hub[0],a[1]-hub[1],a[2]-hub[2]];
        const q=legCurve(hub,feet[i],p.f,p.air===i,p.s,min(1,max(0,(p.hub[1]-LOW)/(TALL-LOW)))).map(local);
        tube(legs[i],q,size);
        legs[i].lit.setRGB(0,0,0).lerp(RED,p.glow[i]);
      }
      return {hub,feet};
    }
    const hubMesh=hub;
    return {group,place,legs};
  }
  return {SCALE:S,TIME:time,REACH,STEP,WIDE,STEP_TIME,PAUSE,LOW,TALL,FADE,ZIG,KEYS,walker,order,plan,advance,pose,toNextKey,keyIndex,legCurve,dirOf,build};
}
const flipper=flipperKind();
