'use strict';
// CLIMBING ROOM's crystals and sleeping creatures.
// Crystals: clusters in the solid rock a little off the way up. Three quick clicks (the attack) mine one; they are
// for upgrades (safe room), Q spends one on the bubble (crystal.js).
// Creatures: the small pale webbed one with the vaulting walk (creature.js). They sleep on the rock; how far you are
// is all that counts: within WAKE they warn for WARN s, then come, crawling over the rock at any slope, and jump onto
// your view (latch.js), where each drains your stamina until you shake it off. Past GIVE they give up and sleep.
// foeRules: numbers and the spots; foeSpots: puts them into a level; foePack: the creatures, pure (Node-tested);
// climbFoes: the browser side, on top of climbRoom (climb-room.js).
const foeRules = (() => {
  // Metres and seconds. DRAIN: stamina a second for each one on you; AGAIN: from shaken off to coming again;
  // LEAP: jumps from this close; CROUCH: before the jump; GRAB: this near your body it holds on.
  const WAKE=6,WARN=1,GIVE=12,DRAIN=12,AGAIN=3,LEAP=2.3,CROUCH=.25,GRAB=.6;
  // SIZE, TIME: flipper's lengths and times by these (2.57 m/s at most, 2.5 along its line); APART: between two bodies; HIT: hit sphere (m);
  // LOW: the body over the rock, awake and asleep.
  const SIZE=.72,TIME=.7,APART=.65,HIT=.36,LOW=.16,CURLED=.2,GRAVITY=14;
  // Where: bearing (0 north, 90 east) and height. Three of the six crystals have a guard (at: crystal, off: bearing, height).
  const CRYSTALS=[[62,2.2],[-172,9.9],[156,14.8],[2,13.6],[-112,20.4],[16,24.4]];
  const SLEEPERS=[{at:1,off:[16,.8]},{at:2,off:[10,1.4]},{at:4,off:[-14,.8]},{f:47,y:11.7},{f:-108,y:10.9},{f:-84,y:29.2}];
  // What distance does: the next state. d: metres to you, t: seconds in this state.
  function next(st,t,d){
    if(st==='sleep')return d<=WAKE?'warn':st;
    if(st==='warn')return d>WAKE?'sleep':t>=WARN-1e-9?'aggro':st;
    if(st==='aggro')return d>GIVE?'sleep':st;
    return st;
  }
  const guarded=spots=>new Set(spots.filter(q=>q.guard>=0).map(q=>q.guard)).size;
  return {WAKE,WARN,GIVE,DRAIN,AGAIN,LEAP,CROUCH,GRAB,SIZE,TIME,APART,HIT,LOW,CURLED,GRAVITY,CRYSTALS,SLEEPERS,next,guarded};
})();

// Gives a level (climbLevel) its crystals and sleepers: level.clusters, level.sleepers, the kit's crystal and the play.
function foeSpots(level){
  const R=foeRules,{hypot}=Math;
  const at=(f,y)=>{const w=level.wallAt(f,y);return {x:w.x,y:w.y,z:w.z,n:w.n,f,gone:false};};
  level.clusters=R.CRYSTALS.map(([f,y])=>at(f,y));
  level.sleepers=R.SLEEPERS.map(q=>q.at===undefined?{...at(q.f,q.y),guard:-1}:{...at(R.CRYSTALS[q.at][0]+q.off[0],R.CRYSTALS[q.at][1]+q.off[1]),guard:q.at});
  // No pick holds in a crystal: a grip on one finds nothing.
  const surface=level.surface;
  level.surface=(p,n)=>level.clusters.some(c=>!c.gone&&hypot(p.x-c.x,p.y-c.y,p.z-c.z)<.42)?{kind:'gone',tile:-1,lean:n.y<level.LEANS}:surface(p,n);
  // What they crawl on: the rock and the top of the rope bridge, taken as a thick slab whose sides are barred.
  const D=level.DECK,slab=(x,y,z)=>{
    const px=x-D.x,pz=z-D.z,s=px*D.ux+pz*D.uz,a=Math.abs(px*D.uz-pz*D.ux)-D.w,t=level.deckTop(s),b=Math.max(y-t,t-.7-y),c=Math.max(-s,s-D.l),o=hypot(Math.max(a,0),Math.max(b,0),Math.max(c,0));
    return o>0?o:Math.max(a,b,c);
  },spans=y=>y>13.5&&y<18.5;
  level.crawl=(x,y,z)=>spans(y)?Math.min(level.rock(x,y,z),slab(x,y,z)):level.rock(x,y,z);
  level.barred=(q,n)=>n[1]<.35&&spans(q[1])&&slab(...q)<.03&&level.rock(...q)>.03;
  level.kit=['crystal'];
  level.demo=(scene,p,fight)=>climbTeach(p,fight,level,climbFoes(scene,p,fight,level));
  return level;
}

// The creatures, no drawing. cfg: {F: the field (cave.js), box, top, barred(p,n): rock
// they keep off, spots: [{x,y,z,n}], rand}. Points are [x,y,z].
// update(dt,env): env {at: your middle, y: your feet, v: your velocity, eye, bubble: {c,r} or null}.
// A creature: st: 'sleep', 'warn', 'aggro', 'crouch', 'leap', 'on' (your view), 'fall', 'lie' (stunned or shaken off),
// 'dead' or 'off'; pos: the rock under its body, n: the way out of the rock there, dir: its heading along the rock;
// feet: where they stand on the rock; curl: 0 spread .. 1 asleep; back: 1 on its back.
// events: {type: 'warn','aggro','sleep','step','leap','grab','land','stun','kill','burst', c}. (A dead one stays where it was hit, swells
// and bursts, burst.js: 'burst' has {at, feet, n, size}; then it is off.)
// More in cfg, for a crowd elsewhere (drill-swarm.js); all of it left out in the climb. time: the gait's times by this; give: past this
// far they give up; only(q): where the net is made, cell: how wide its meshes are; reach: how far along the rock the way to you is
// worked out, again: how far you move (m) until it is anew; turns: at most so many plan their next step at a time. way(c,env): the
// heading, or null to stand (else its own way()); pace(c): so much quicker it walks; rest(c): s until one that cannot step tries
// again; apart(c): between it and another (m), 0: it climbs over them; barred's third: which creature. shift(q): how far (m, up) what
// they stand on is off its place now; link(c): the pose of one in st 'link', which nothing hurts or moves. life: what it takes to kill
// one (hit(c,push,n)), none: 1.
function foePack(cfg){
  const R=foeRules,GIVE=cfg.give??R.GIVE,F=cfg.F,rand=cfg.rand||Math.random,{min,max,abs,hypot,sin,cos,ceil,round,PI,exp,sqrt}=Math;
  const G=flipperKind({scale:R.SIZE,time:cfg.time??R.TIME}),STEP=G.STEP,WIDE=G.WIDE;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const len=a=>hypot(a[0],a[1],a[2]),dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},ease=k=>k*k*(3-2*k);

  // ---------- on the rock ----------
  const f3=q=>F(q[0],q[1],q[2]);
  function normal(q,e=.16){const [x,y,z]=q;return unit([F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)]);}
  // The nearest point of the rock's face.
  function snap(q){for(let i=0;i<6;i++){const d=f3(q);if(abs(d)<.0015)break;q=add(q,normal(q,.05),-d);}return q;}
  // Direction f, along the rock where its normal is a, turned with the rock to where it is b.
  function bend(f,a,b){
    const v=cross(a,b),c=dot(a,b);let g=f;
    if(c>-.9){const w=cross(v,f),k=dot(v,f)/(1+c);g=[f[0]*c+w[0]+v[0]*k,f[1]*c+w[1]+v[1]*k,f[2]*c+w[2]+v[2]*k];}
    return unit(add(g,b,-dot(g,b)));
  }
  const flat=(t,n)=>{const g=add(t,n,-dot(t,n)),l=len(g);return l>1e-4?mul(g,1/l):null;};
  const anyWay=n=>flat(abs(n[1])<.9?[0,1,0]:[1,0,0],n);
  const spin=(f,n,a)=>add(mul(f,cos(a)),cross(n,f),sin(a));
  // Along the rock from {p,n,f} for s metres, round every bend.
  function glide(o,s,each){
    const k=max(1,ceil(abs(s)/.07));let {p,n,f}=o;
    for(let i=0;i<k;i++){p=snap(add(p,f,s/k));const m=normal(p);f=bend(f,n,m);n=m;if(each)each({p,n,f});}
    return {p,n,f};
  }
  const beside=(o,s)=>s?glide({p:o.p,n:o.n,f:cross(o.n,o.f)},s).p:o.p;

  // ---------- the way to you: a net over the rock's face ----------
  const C=cfg.cell??.4,B=cfg.box,NX=ceil((B.x1-B.x0)/C),NY=ceil((min(B.y1,cfg.top||1e3)-B.y0)/C),NZ=ceil((B.z1-B.z0)/C),nodes=[],cell=new Int32Array(NX*NY*NZ).fill(-1);
  for(let j=0;j<NY;j++)for(let k=0;k<NZ;k++)for(let l=0;l<NX;l++){
    const q=[B.x0+(l+.5)*C,B.y0+(j+.5)*C,B.z0+(k+.5)*C];if(cfg.only&&!cfg.only(q)||abs(f3(q))>C*.8)continue;
    const s=snap(q);if(dist(s,q)>C*.85||abs(f3(s))>.02)continue;
    const n=normal(s);if(f3(add(s,n,.3))<.12||cfg.barred&&cfg.barred(s,n))continue;
    cell[(j*NZ+k)*NX+l]=nodes.length;nodes.push({p:s,n,l,j,k});
  }
  function near(q,r,f){
    const l=((q[0]-B.x0)/C)|0,j=((q[1]-B.y0)/C)|0,k=((q[2]-B.z0)/C)|0;
    for(let b=max(0,j-r);b<=min(NY-1,j+r);b++)for(let c=max(0,k-r);c<=min(NZ-1,k+r);c++)for(let a=max(0,l-r);a<=min(NX-1,l+r);a++){const i=cell[(b*NZ+c)*NX+a];if(i>=0)f(nodes[i],i);}
  }
  // Node i's neighbours: link[first[i]] .. link[first[i+1]-1], far[..] metres off.
  const first=new Int32Array(nodes.length+1),link=[],off=[];
  nodes.forEach((q,m)=>{near(q.p,1,(o,i)=>{const d=dist(o.p,q.p);if(o!==q&&d<C*2.1&&dot(o.n,q.n)>-.5&&f3(mix(add(o.p,o.n,.12),add(q.p,q.n,.12),.5))>.02){link.push(i);off.push(d);}});first[m+1]=link.length;});
  const LINK=Int32Array.from(link),OFF=Float32Array.from(off);
  // Metres along the rock to where you are, for every node within FAR (road). Worked out a part at a time (WORK nodes
  // a step), so no frame waits for it; until it is done the last one stands.
  const FAR=cfg.reach??20,BUCKET=.1,WORK=350;let road=new Float32Array(nodes.length).fill(Infinity),next=new Float32Array(nodes.length),job=null,goal=null;
  function survey(at){
    goal=at.slice();next.fill(Infinity);job={b:0,i:0,q:[]};
    const push=(i,d)=>{next[i]=d;const b=(d/BUCKET)|0;(job.q[b]||(job.q[b]=[])).push(i);};
    let any=false;near(at,4,(q,i)=>{const d=dist(q.p,at);if(d<1.7){push(i,d);any=true;}});
    if(!any){let b=-1,m=Infinity;nodes.forEach((q,i)=>{const d=dist(q.p,at);if(d<m){m=d;b=i;}});if(b>=0)push(b,m);}
  }
  function work(n=WORK){
    if(!job)return;const Q=job.q;
    while(n>0){
      const list=Q[job.b];
      if(!list||job.i>=list.length){job.b++;job.i=0;if(job.b>=Q.length||job.b*BUCKET>=FAR){const r=road;road=next;next=r;job=null;return;}continue;}
      const i=list[job.i++],d0=next[i];if(((d0/BUCKET)|0)!==job.b)continue;n--;
      for(let e=first[i];e<first[i+1];e++){const j=LINK[e],d=d0+OFF[e];if(d<next[j]-1e-6){next[j]=d;const b=(d/BUCKET)|0;(Q[b]||(Q[b]=[])).push(j);}}
    }
  }
  // Metres along the rock to where you are from the place {p,n} on it.
  function left(o){let m=Infinity;near(o.p,1,(q,i)=>{if(dot(q.n,o.n)>.1){const d=road[i]+dist(q.p,o.p);if(d<m)m=d;}});return m;}
  // The heading down the net to where far(i) gets less, about s metres on; null off the net or where it ends. Quick: no look at the rock.
  function down(c,s=1,far=i=>road[i]){
    let b=-1,m=Infinity;near(c.pos,1,(q,i)=>{if(dot(q.n,c.n)>.1){const d=far(i)+dist(q.p,c.pos);if(d<m){m=d;b=i;}}});if(b<0)return null;
    for(let k=0,l=0;k<8&&l<s;k++){let j=-1,v=far(b);for(let e=first[b];e<first[b+1];e++){const w=far(LINK[e])+OFF[e]*.5;if(w<v){v=w;j=e;}}if(j<0)break;l+=OFF[j];b=LINK[j];}
    return flat(sub(nodes[b].p,c.pos),c.n);
  }
  // The heading that brings c nearest to you, tried a good step ahead round every bend.
  function way(c,env){
    const n=c.n,to=flat(sub(env.at,c.pos),n)||c.dir;let b=to,m=Infinity;
    // No nearer for a while: it casts about for a second.
    const now=left({p:c.pos,n}),lost=c.t-c.bestAt>1.2;
    if(now<c.best-.25||c.t<c.bestAt||lost&&c.t-c.bestAt>2.4){c.best=now;c.bestAt=c.t;}
    if(!lost&&dist(c.pos,env.at)<1.3&&clear(add(c.pos,n,.3),env.at))return to;
    for(let i=0;i<12;i++){
      const f=spin(to,n,i*PI/6),e=glide({p:c.pos,n,f},.65),d=left(e)-.12*dot(f,c.dir)+(lost?rand()*1.4:0);if(d<m){m=d;b=f;}
    }
    return b;
  }

  const heading=cfg.way||way;

  // ---------- the vaulting walk, on the rock ----------
  // Lets it stand at p (n: the way out there), feet spread as the gait's.
  function stand(c,p,f){
    c.pos=snap(p);c.n=normal(c.pos);c.dir=flat(f||c.dir||[0,1,0],c.n)||anyWay(c.n);c.up=c.n;c.step=null;c.rest=.05;
    const o={p:c.pos,n:c.n,f:c.dir},put=(u,v)=>beside(u?glide(o,u):o,v);
    c.feet=[put(-STEP*.8,WIDE*1.6),put(STEP*.8,WIDE*1.6),put(0,-WIDE*3)];
  }
  function free(c,q,n,env){
    if(q[1]>(cfg.top||1e3)-1||f3(add(q,n,.3))<.14||cfg.barred&&cfg.barred(q,n,c))return false;
    const b=env.bubble;if(b&&dist(q,b.c)<b.r+.25&&dist(q,b.c)<dist(c.pos,b.c))return false;
    if(typeof turretRules!=='undefined'&&turretRules.now&&turretRules.now.bars(q,c.pos))return false;// (round your turret, turret.js)
    if(hypot(q[0]-env.at[0],q[2]-env.at[2])<.45&&abs(q[1]-env.at[1])<1)return false;
    const apart=cfg.apart?cfg.apart(c):R.APART;if(!apart)return true;
    for(const o of list)if(o!==c&&['sleep','warn','aggro','crouch','lie'].includes(o.st)){const d=dist(q,o.pos);if(d<apart&&d<dist(c.pos,o.pos))return false;}
    return true;
  }
  // A place u along and v left of a step's line: {p,n,f}.
  function onLine(L,u,v){
    const x=max(0,min(L.q.length-1.001,(u-L.u0)/L.du)),i=x|0,k=x-i,a=L.q[i],b=L.q[i+1],n=unit(mix(a.n,b.n,k)),f=unit(mix(a.f,b.f,k));
    return {p:snap(add(add(mix(a.p,b.p,k),f,u-L.u0-x*L.du),cross(n,f),v)),n,f};
  }
  function plan(c,t,env){
    const [a,b,e]=[0,1,2].sort((i,j)=>dot(c.feet[i],t)-dot(c.feet[j],t)),M=snap(mix(c.feet[b],c.feet[e],.5)),n=normal(M);
    const t0=flat(bend(t,c.n,n),n);if(!t0)return null;
    const z=c.zig,far=1.5*STEP;
    for(const g of [z*(G.ZIG+rand()*8-4),-z*G.ZIG,z*42,-z*42,z*78,-z*78,z*120,-z*120]){
      const f=spin(t0,n,g*PI/180),o={p:M,n,f},side=dot(sub(c.feet[b],M),cross(n,f))>=0?1:-1,end=glide(o,far),land=beside(end,side*WIDE),ln=normal(land);
      const c1=[-side*WIDE/3,-far/3],body=glide(o,far/3);
      if(!free(c,land,ln,env)||!free(c,body.p,body.n,env))continue;
      // The line of the step over the rock, from behind the rear foot to past the landing.
      const du=.09,u0=-ceil(1.9*STEP/du)*du,q=[o];glide(o,u0,x=>q.unshift(x));glide(o,ceil(1.7*STEP/du)*du,x=>q.push(x));
      const L={q,du:0,u0};L.du=(ceil(1.7*STEP/du)*du-u0)/(q.length-1);
      const spot=w=>{let i=0,m=Infinity;q.forEach((x,j)=>{const d=dist(x.p,w);if(d<m){m=d;i=j;}});const x=q[i],d=sub(w,x.p);return [-dot(d,cross(x.n,x.f)),-(u0+i*L.du+dot(d,x.f))];};
      const from=c.feet[a],s={leg:a,from:spot(from),land:[-side*WIDE,-far],M:[0,0],c0:spot(c.pos),c1,f:[0,-1]};
      return {...s,L,A:from,Z:land,offA:sub(from,onLine(L,-s.from[1],-s.from[0]).p),offZ:sub(land,onLine(L,far,side*WIDE).p),off0:sub(c.pos,onLine(L,-s.c0[1],-s.c0[0]).p),zig:-Math.sign(g)||-z};
    }
    return null;
  }
  // Walks for dt along t(): the way asked for at each step. True when it stands still (between steps).
  function walk(c,dt,t,env){
    for(let guard=0;dt>1e-9&&guard<20;guard++){
      if(c.step){
        const ds=dt/G.STEP_TIME;
        if(c.s+ds<1){c.s+=ds;return false;}
        dt-=(1-c.s)*G.STEP_TIME;
        const S=c.step,o=onLine(S.L,-S.c1[1],-S.c1[0]);
        c.feet[S.leg]=S.Z;c.pos=o.p;c.n=normal(o.p);c.dir=flat(o.f,c.n);c.step=null;c.s=0;c.rest=G.PAUSE;c.steps++;c.glow[S.leg]=1;
        events.push({type:'step',c});
      }else{
        if(c.rest>dt){c.rest-=dt;return true;}
        if(turns<=0){c.rest=1e-3;return true;}
        dt-=c.rest;c.rest=0;turns--;const w=t&&t(),S=w&&plan(c,w,env);
        if(!S){c.rest=cfg.rest?cfg.rest(c):.08;return true;}
        c.step=S;c.s=0;c.zig=S.zig;c.glow[S.leg]=1;
      }
    }
    return !c.step;
  }
  // Its up eases round the edges of the rock (c.up), step by step.
  function lean(c,dt){
    let to=c.n;if(c.step){const g=c.s*c.s*(3-2*c.s);to=onLine(c.step.L,-(c.step.c0[1]+(c.step.c1[1]-c.step.c0[1])*g),0).n;}
    c.up=unit(mix(c.up,to,1-exp(-dt*20)));
  }
  // How it looks now: {hub, up, f, feet, air, s, glow, tall}. The body stands LOW, or CURLED asleep, over the rock.
  const pose=!cfg.shift?still:c=>{
    const q=still(c);if(c.st==='link'||c.air)return q;
    const up=w=>[w[0],w[1]+cfg.shift(w),w[2]];return {...q,hub:up(q.hub),feet:q.feet.map(up)};
  };
  function still(c){
    if(c.st==='link')return cfg.link(c);
    const glow=c.glow,base=R.LOW+(R.CURLED-R.LOW)*c.curl;
    if(c.st==='fall'||c.st==='leap'||c.st==='dead'&&c.air){
      // In the air: legs spread to jump, drawn in to fall.
      const r=G.REACH*(c.st==='leap'?.75:.45),l=cross(c.n,c.dir),lift=c.st==='leap'?-.1:.02;
      return {hub:c.p,up:c.n,f:c.dir,feet:[0,1,2].map(i=>{const a=i*2.094+.5;return add(add(add(c.p,c.dir,cos(a)*r),l,sin(a)*r),c.n,-lift+.05*sin(clock*31+i*2));}),air:-1,s:0,glow,h:R.LOW};
    }
    if(c.step){
      const S=c.step,g=G.pose({phase:'step',feet:[[0,0],[0,0],[0,0]],glow,s:c.s,step:S}),e=1-ease(c.s),tall=min(1,max(0,(g.hub[1]-G.LOW)/(G.TALL-G.LOW)));
      const o=onLine(S.L,-g.hub[2],-g.hub[0]),h=base+(g.hub[1]-R.LOW)*tall,feet=c.feet.slice(),q=g.feet[S.leg],w=onLine(S.L,-q[2],-q[0]),k=ease(c.s);
      feet[S.leg]=add(add(add(w.p,w.n,q[1]),S.offA,1-k),S.offZ,k);
      if(f3(feet[S.leg])<0)feet[S.leg]=snap(feet[S.leg]);// not through an edge on its way
      return {hub:add(add(o.p,c.up,h),S.off0,e),up:c.up,f:o.f,feet,air:S.leg,s:c.s,glow,h};
    }
    // Standing, curled up, or on its back.
    const k=ease(c.curl),b=ease(c.back),l=cross(c.n,c.dir),breath=sin(clock*1.7+c.id*2),up=c.rear*.17;
    const jerk=c.st==='warn'?(sin(clock*41+c.id)*sin(clock*13)*.035):0,hub=add(add(c.pos,c.up,(base+up)*(1-b)+.07*b+k*(1-b)*breath*.018),l,jerk);
    const feet=c.feet.map((q,i)=>{
      const d=flat(sub(q,c.pos),c.n)||c.dir;let w=q;
      if(k>0){const r=G.REACH*(.28+.02*breath);w=mix(q,snap(add(c.pos,d,r)),k);if(k<1)w=add(w,c.n,.05*sin(PI*k));}
      // Warning: one leg up after another, trembling.
      if(c.st==='warn'){const u=max(0,sin(c.t*9-i*2.1));w=add(add(w,c.n,.13*u*c.rear),d,.03*sin(clock*47+i));}
      if(b>0){const g=crystalRules.legsUp(i,clock,c.id);w=mix(w,add(add(c.pos,d,G.REACH*g.out),c.n,.07+G.TALL*g.lift*.8),b);}
      return w;
    });
    return {hub,up:c.up,f:c.dir,feet,air:-1,s:0,glow,h:dot(sub(hub,c.pos),c.up)};
  }

  // ---------- the creatures ----------
  // LIFE: see hit(). FLINCH: s one goes slowly after a hit; SHAKEN: s until one that a hit took off the wall comes on again.
  const events=[],LIFE=cfg.life??1,FLINCH=.4,SHAKEN=.35;let clock=0,turns=0;
  const list=cfg.spots.map((q,id)=>({id,home:q}));
  function wake(c){
    Object.assign(c,{st:'sleep',t:0,curl:1,back:0,rear:0,zig:c.id%2?1:-1,glow:[0,0,0],steps:0,s:0,wait:0,shockIn:null,struck:false,air:false,size:1,p:[0,0,0],v:[0,0,0],dir:null,best:Infinity,bestAt:0,life:LIFE,slow:0,pop:0,was:1});
    stand(c,[c.home.x,c.home.y,c.home.z],spin(anyWay(normal([c.home.x,c.home.y,c.home.z])),normal([c.home.x,c.home.y,c.home.z]),c.id*1.9));
  }
  function reset(){for(const c of list)wake(c);events.length=0;clock=0;goal=job=null;road.fill(Infinity);}
  const go=(c,st)=>{c.st=st;c.t=0;events.push({type:st==='lie'?'land':st==='crouch'?'ready':st,c});};
  const where=c=>c.st==='leap'||c.st==='fall'||c.st==='dead'&&c.air?c.p:c.pos;
  // The middle of its body, for hits.
  const middle=c=>{if(c.st==='off'||c.st==='on')return null;const q=pose(c);return add(q.hub,q.up,.04);};
  // Lets go of the rock (or your view) with velocity v; wait: s until it can come again. grips: holds onto any rock
  // it meets, else only where it can lie.
  function drop(c,from,v,wait,grips){
    c.step=null;c.p=from.slice();c.v=v;c.wait=wait;c.grips=grips;c.air=true;c.back=0;c.rear=0;c.turn=[rand()-.5,rand()-.5,rand()-.5].map(x=>x*12);
    if(c.st!=='dead'){c.st='fall';}c.t=0;
  }
  function fly(c,dt){
    c.v[1]-=R.GRAVITY*dt;c.p=add(c.p,c.v,dt);
    const d=f3(c.p);
    if(c.st!=='leap'&&len(c.turn)>.01){const w=len(c.turn)*dt,a=unit(c.turn),r=q=>add(add(mul(q,cos(w)),cross(a,q),sin(w)),a,dot(a,q)*(1-cos(w)));c.n=unit(r(c.n));c.dir=flat(r(c.dir),c.n)||anyWay(c.n);}
    if(d>.1)return false;
    const n=normal(c.p,.1);
    if(c.grips&&c.t>.12||n[1]>.45){stand(c,add(c.p,n,-d),c.dir);c.air=false;return true;}
    // Steep rock: it slides along it, down.
    c.p=add(c.p,n,.1-d);const k=dot(c.v,n);if(k<0)c.v=add(c.v,n,-k*1.25);
    return false;
  }
  function kill(c,push=null){
    if(!c||c.st==='off'||c.st==='dead'||c.st==='on'||c.st==='link')return false;
    events.push({type:'kill',c,at:pose(c).hub});
    // (Several at once burst one after another.)
    const B=burstRules,many=list.some(o=>o.st==='dead');c.st='dead';c.t=0;c.was=c.size;c.pop=B.SWELL+(many?rand()*B.CROWD:0);
    return true;
  }
  // A hit worth n of its life: 'dead', or 'hurt': off the wall or out of its jump, on the floor it is shoved back and flinches. null: nothing.
  function hit(c,push=null,n=1){
    if(!c||c.st==='off'||c.st==='dead'||c.st==='on'||c.st==='link')return null;
    c.life-=n;if(c.life<=1e-6)return kill(c,push)?'dead':null;
    events.push({type:'hurt',c,at:pose(c).hub});for(let i=0;i<3;i++)c.glow[i]=1;c.slow=FLINCH;const v=push||[0,1,0];
    if(c.air){if(c.st==='leap'){c.st='fall';c.t=0;c.grips=true;c.wait=SHAKEN;}c.v=[c.v[0]*.15+v[0]*.6,max(c.v[1]*.2,.6),c.v[2]*.15+v[2]*.6];}
    else if(c.n[1]<.45)drop(c,add(c.pos,c.n,.16),add(mul(c.n,1.4),[v[0]*.4,0,v[2]*.4]),SHAKEN,true);
    else if(c.st==='crouch'||c.st==='sleep'||c.st==='warn')go(c,'aggro');
    return 'hurt';
  }
  // Eaten whole (flower.js): gone, no corpse. One on your view, or part of a chain, cannot be.
  function eat(c){if(['off','dead','on','link'].includes(c.st))return false;c.st='off';c.air=false;c.step=null;events.push({type:'eaten',c});return true;}
  // How badly it is hurt: 0..1.
  const sore=c=>c.st==='dead'?0:1-max(0,c.life)/LIFE;
  // Off your view, from beside your head: v: which way it goes.
  function shed(c,at,v){if(c&&c.st==='on')drop(c,at,v,R.AGAIN,true);}
  // The bubble (soon r wide) throws those on your view out through its skin, each its own way: where the open
  // goes on past it, ahead of you first. How many.
  function cast(eye,yaw,r){
    const l=list.filter(c=>c.st==='on'),used=[];
    for(const c of l){
      let best=null;
      for(let i=0;i<24;i++)for(const y of [.12,.5,-.25]){
        const a=yaw+(i%2?1:-1)*ceil(i/2)*PI/12,k=sqrt(1-y*y),u=[-sin(a)*k,y,-cos(a)*k];if(used.some(q=>dot(q,u)>.85))continue;
        let t=.3,e;while(t<r*2&&(e=f3(add(eye,u,t)))>.12)t+=max(.08,e*.8);
        const s=min(r*1.6,t)-(i>8?.4:0);if(!best||s>best.s+.05)best={s,u,t};
      }
      if(!best)best={u:[-sin(yaw),0,-cos(yaw)],t:1};
      used.push(best.u);drop(c,add(eye,best.u,min(.7,best.t*.5)),add(mul(best.u,12),[0,1.2,0]),R.AGAIN,true);
    }
    return l.length;
  }
  // The crystal's shock wave from c0: each in its reach is struck when the front gets there.
  function shock(c0){let n=0;for(const c of list){if(c.st==='off'||c.st==='dead'||c.st==='on'||c.st==='link')continue;const t=crystalRules.shockReach(dist(where(c),c0));if(t!==null){c.shockIn=t;n++;}}return n;}
  function strike(c){
    const w=crystalRules.PARALYSE;c.shockIn=null;events.push({type:'stun',c});
    if(c.st==='leap'||c.st==='fall'){c.st='fall';c.wait=max(c.wait,w);c.grips=false;c.turn=c.turn||[1,0,0];}
    else if(c.n[1]>.45){c.step=null;c.st='lie';c.t=0;c.wait=w;c.over=true;}
    else drop(c,add(c.pos,c.n,.16),add(mul(c.n,.8),[0,.5,0]),w,false);
    c.struck=true;
  }
  const toward=(x,to,s)=>x<to?min(to,x+s):max(to,x-s);
  function update(dt,env){
    clock+=dt;turns=cfg.turns??Infinity;work();
    const b=env.bubble,far=c=>dist(where(c),env.at);
    if(list.some(c=>c.st==='aggro')&&!job&&(!goal||dist(goal,env.at)>(cfg.again??.4)))survey(env.at);
    for(const c of list){
      if(c.st==='off'||c.st==='on')continue;
      if(c.st==='link'){c.t+=dt;continue;}
      c.t+=dt;if(c.slow>0)c.slow-=dt;for(let i=0;i<3;i++)if(!c.step||c.step.leg!==i)c.glow[i]=max(0,c.glow[i]-dt/.12);
      if(c.shockIn!==null&&(c.shockIn-=dt)<=0)strike(c);
      // The bubble throws out what is in it.
      if(b&&c.st!=='dead'&&c.st!=='fall'&&dist(where(c),b.c)<b.r){const o=unit(sub(where(c),b.c));drop(c,c.st==='leap'?c.p:add(c.pos,c.n,.16),add(mul(o,5),[0,1.5,0]),1,true);}
      if(!c.air)lean(c,dt);
      const asleep=c.st==='sleep';
      c.curl=toward(c.curl,asleep?1:c.st==='warn'?.25:c.st==='lie'&&c.back<=0&&!c.over?.9:c.st==='crouch'?.3:0,dt/(asleep?.7:.3));
      c.rear=toward(c.rear,c.st==='warn'?1:0,dt/.2);
      c.back=toward(c.back,c.over&&(c.st==='lie'||c.st==='dead')?1:0,dt/.22);
      if(c.st==='sleep'||c.st==='warn'){const s=R.next(c.st,c.t,far(c));if(s!==c.st)go(c,s);}
      else if(c.st==='aggro'){
        const still=walk(c,(cfg.pace?dt*cfg.pace(c):dt)*(c.slow>0?.25:1),c.curl<.2?()=>heading(c,env):null,env),d=dist(add(c.pos,c.n,.15),env.at);
        if(still&&far(c)>GIVE){go(c,'sleep');continue;}
        if(still&&c.t>.3&&d<R.LEAP&&!(b&&dist(env.at,b.c)<b.r+.4)&&!(cfg.holds&&cfg.holds(c))/* VET: not now (veteran-foes.js) */){
          // At your head, or your chest if an edge is before the head.
          const o=add(c.pos,c.n,.3),head=clear(o,env.eye);if(head||clear(o,env.at)){c.low=!head;go(c,'crouch');}
        }
      }else if(c.st==='crouch'){
        const w=flat(sub(env.at,c.pos),c.n);if(w)c.dir=unit(mix(c.dir,w,min(1,dt*12)));
        if(c.t>=R.CROUCH){
          // At where that will be.
          const p0=add(c.pos,c.n,.2),aim=c.low?env.at:env.eye,d=dist(p0,aim);if(d>R.LEAP+1.2){go(c,'aggro');continue;}
          const T=max(.2,d/7.5),to=add(add(aim,env.v,T*.8),[0,c.low?0:-.2,0]);
          c.p=p0;c.v=mul(sub(to,p0),1/T);c.v[1]+=R.GRAVITY*T/2;c.air=true;c.grips=true;go(c,'leap');
        }
      }else if(c.st==='leap'){
        const y=max(env.y+.3,min(env.y+1.75,c.p[1]));c.dir=flat(c.v,c.n)||c.dir;
        if(hypot(c.p[0]-env.at[0],c.p[1]-y,c.p[2]-env.at[2])<R.GRAB){c.st='on';c.air=false;c.t=0;events.push({type:'grab',c});continue;}
        if(fly(c,dt)){c.wait=.5;c.over=false;go(c,'lie');}
      }else if(c.st==='fall'){
        c.wait-=dt;if(fly(c,dt)||c.t>9){if(c.air){stand(c,c.p);c.air=false;}c.over=c.n[1]>.45;go(c,'lie');}
      }else if(c.st==='lie'){
        c.wait-=dt;if(c.wait<=.25)c.over=false;if(c.wait<=0){c.struck=false;go(c,far(c)<=GIVE?'aggro':'sleep');}
      }else if(c.st==='dead'){
        // It swells, redder and redder, and bursts.
        const u=min(1,max(0,1-(c.pop-c.t)/burstRules.SWELL));c.size=c.was*burstRules.swell(u);for(let i=0;i<3;i++)c.glow[i]=u;
        if(c.t>=c.pop){c.size=c.was;const q=pose(c);c.st='off';c.air=false;events.push({type:'burst',c,at:q.hub.slice(),feet:q.feet.map(f=>f.slice()),n:c.air?null:c.n.slice(),size:c.was});}
      }
    }
  }
  // Nothing between two points.
  function clear(a,b){const d=dist(a,b),u=unit(sub(b,a));for(let t=0;t<d-.2;){const e=f3(add(a,u,t));if(e<.03)return false;t+=max(.06,e*.8);}return true;}
  // The nearest creature along a ray: {dist, foe} or null.
  function rayHit(o,d){
    let b=null;
    for(const c of list){if(c.st==='dead')continue;const m=middle(c);if(!m)continue;const q=sub(m,o),t=dot(q,d),k=dot(q,q)-t*t;if(t<0||k>R.HIT*R.HIT)continue;const s=max(0,t-sqrt(R.HIT*R.HIT-k));if(!b||s<b.dist)b=c.st==='link'?{dist:s,foe:c,hard:true}:{dist:s,foe:c};}
    return b;
  }
  reset();
  return {list,events,update,left,down,stand,drop,reset,pose,kill,hit,eat,sore,shed,cast,shock,rayHit,clear,middle,where,survey,work,nodes,snap,normal,wake/* VET */,gait:G,on:()=>list.filter(c=>c.st==='on').length};
}

// What the turret (turret.js) may shoot of a pack: those that ok(c) allows; n: what a round of it is worth. still, eaten(): for the flowers
// that eat them (flower.js).
const foePrey=(pack,ok=()=>true,n=1)=>pack.list.filter(c=>!['off','dead','on','link'].includes(c.st)&&ok(c)).map(c=>({foe:c,get at(){return c.st==='dead'?null:pack.middle(c);},shoot:d=>pack.hit(c,[d[0]*4,1.8,d[2]*4],n),still:c.st==='sleep',eaten:()=>pack.eat(c)}));

// ---------- the browser side of a pack: its bodies, and what is heard and seen of what they do ----------
// draw(camera): every creature as it is now (all bodies are made here, none later). With a camera, those out of its view
// are left out: posing a body is most of what a creature costs.
function foeBodies(scene,pack){
  const V=THREE.Vector3,{sin,min,max,abs,hypot}=Math;
  const shadowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.004*gl_Position.w;}',
    fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.03,.03,.03,.55*(1.-smoothstep(.1,1.,length(u))));}'}),shadowGeo=new THREE.PlaneGeometry(1,1);
  const bodies=pack.list.map(()=>{
    const frame=new THREE.Group(),model=pack.gait.build(buildPart,{flash:{value:0},frost:{value:0}}),shadow=new THREE.Mesh(shadowGeo,shadowMat);
    // Paler than elsewhere, to be seen in the dark of the cave.
    model.group.traverse(m=>{const a=m.isMesh&&m.geometry.attributes.skin;if(a&&!a.pale){a.pale=true;for(let i=0;i<a.array.length;i++)a.array[i]=min(1.5,a.array[i]*1.42);}});
    frame.add(model.group);scene.add(frame,shadow);return {frame,model,shadow};
  });
  const X=new V(),Y=new V(),Z=new V(),M=new THREE.Matrix4(),from=new V(0,0,1),LIFT=pack.gait.LIFT-.006,E=new V(),WIDE=1.1;
  // (A ball of WIDE m round it touches the view.)
  function seen(c,camera){
    const k=camera.projectionMatrix.elements,x=1/k[0],y=1/k[5];E.fromArray(pack.where(c)).applyMatrix4(camera.matrixWorldInverse);
    return E.z<WIDE&&abs(E.x)<-E.z*x+WIDE*hypot(1,x)&&abs(E.y)<-E.z*y+WIDE*hypot(1,y);
  }
  function draw(camera=null){
    if(camera){camera.updateMatrixWorld();camera.matrixWorldInverse.copy(camera.matrixWorld).invert();}
    pack.list.forEach((c,i)=>{
      const B=bodies[i],on=c.st!=='off'&&c.st!=='on'&&(!camera||seen(c,camera));B.frame.visible=B.shadow.visible=on;if(!on)return;
      const q=pack.pose(c);
      // The body's own frame: up out of the rock, its heading ahead (-z).
      Y.fromArray(q.up).normalize();Z.fromArray(q.f).multiplyScalar(-1);Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);
      B.frame.quaternion.setFromRotationMatrix(M.makeBasis(X,Y,Z));B.frame.position.fromArray(q.hub).addScaledVector(Y,-q.h);
      const O=B.frame.position,local=w=>{const x=w[0]-O.x,y=w[1]-O.y,z=w[2]-O.z;return [x*X.x+y*X.y+z*X.z,x*Y.x+y*Y.y+z*Y.z-LIFT,x*Z.x+y*Z.y+z*Z.z];};
      const breath=c.st==='sleep'?1+.05*sin(performance.now()*.0017+c.id*2):1;
      B.model.place({hub:[0,q.h-LIFT,0],feet:q.feet.map(local),air:q.air,s:q.s,f:[0,-1],glow:q.glow},()=>0,max(.02,c.size));
      B.model.hub.scale.multiplyScalar(1.25*breath);
      const s=c.air?0:(1.15-.35*c.curl)*c.size;B.shadow.visible=s>0;
      if(s){B.shadow.position.fromArray(c.pos).addScaledVector(Y.fromArray(c.n),.025);B.shadow.quaternion.setFromUnitVectors(from,Y);B.shadow.scale.setScalar(s);}
    });
  }
  return {bodies,draw};
}
// As foeBodies, for many at once: the same model, but bent into its pose on the graphics card, all of a kind in one draw: eight draws
// however many there are. shade(q,c): 0..1, how much light c has at q. (In GLSL here what creature.js does in tube() and web().)
function foeCrowd(scene,pack,{shade=()=>1}={}){
  const V=THREE.Vector3,{sin,min,max,abs,hypot}=Math,G=pack.gait,LIFT=G.LIFT-.006,WIDE=1.1,SIZE=44,f1=v=>v.toFixed(5);
  const model=G.build(buildPart,{flash:{value:0},frost:{value:0}}),own=model.legs[0].mat,frame=new THREE.Group();
  // What each body is, 11 times 4 numbers: hub, size; for each leg: knee, glow, foot, light; up, the hub's swell; back; the ground
  // under it, how wide its shadow is; the ground's normal.
  const data=new Float32Array(pack.list.length*SIZE),buf=new THREE.InstancedInterleavedBuffer(data,SIZE,1).setUsage(THREE.DynamicDrawUsage),meshes=[];
  const at=(k,n=4)=>new THREE.InterleavedBufferAttribute(buf,n,k*4);
  const head=`varying vec3 n,v,col0,mk;varying float flushA,flushB,dim;attribute vec3 skin,mark;attribute vec4 hub;
    const float S=${f1(G.SCALE)};
    vec3 bend(vec3 a,vec3 b,vec3 c,float t){vec3 k=b-(a+c)*.5;float l=length(k),q=1.-t,u=(t-.47)/.11;if(l>1e-5)k/=l;return a*q*q+b*2.*t*q+c*t*t+k*.035*S*hub.w*exp(-u*u);}
    void show(vec3 p,vec3 m,float a,float b,float light){vec4 e=viewMatrix*vec4(p,1.);v=-e.xyz;n=mat3(viewMatrix)*m;col0=skin;mk=mark;flushA=a;flushB=b;dim=light;gl_Position=projectionMatrix*e;}`;
  const fragment=own.fragmentShader.replace('flushA,flushB,fade','fade').replace('uniform vec3 bounce','varying float flushA,flushB,dim;uniform vec3 bounce').replace('vec4(c,fade)','vec4(c*dim,fade)');
  function add(from,attributes,main,thin=0){
    const g=new THREE.InstancedBufferGeometry();g.setIndex(from.index);g.instanceCount=1;
    // Paler than elsewhere, as foeBodies.
    const pale=from.attributes.skin.clone();for(let i=0;i<pale.array.length;i++)pale.array[i]=min(1.5,pale.array[i]*1.42);
    for(const [k,a] of Object.entries({position:from.attributes.position,normal:from.attributes.normal,skin:pale,mark:from.attributes.mark,hub:at(0),...attributes}))g.setAttribute(k,a);
    const {flash,frost,bounce,haze}=own.uniforms,m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:thin?THREE.DoubleSide:THREE.FrontSide,vertexShader:head+main,fragmentShader:fragment,uniforms:{flash,frost,bounce,haze,fade:{value:1},thin:{value:thin}}}));
    m.frustumCulled=false;frame.add(m);meshes.push(m);
  }
  // A leg: rings round the bent line (ring: how far along, cos, sin, radius).
  const {SEG,RING}=model;
  model.legs.forEach((l,i)=>{
    const ring=new Float32Array((SEG+1)*(RING+1)*4);for(let a=0,k=0;a<=SEG;a++)for(let j=0;j<=RING;j++,k++)ring.set([a/SEG,Math.cos(j/RING*Math.PI*2),sin(j/RING*Math.PI*2),l.rad[k]],k*4);
    add(l.mesh.geometry,{ring:new THREE.BufferAttribute(ring,4),knee:at(1+i*2),foot:at(2+i*2),up:at(7)},`attribute vec4 ring,knee,foot,up;
      void main(){float t=ring.x;vec3 a=hub.xyz,b=knee.xyz,c=foot.xyz,s=cross(c-a,b-a);if(dot(s,s)<1e-10)s=cross(c-a,up.xyz);if(dot(s,s)<1e-10)s=vec3(1.,0.,0.);s=normalize(s);
        vec3 d=normalize((b-a)*(1.-t)+(c-b)*t+1e-7),m=normalize(cross(s,d)),o=m*ring.y+s*ring.z;show(bend(a,b,c,t)+o*ring.w*hub.w,o,knee.w,knee.w,foot.w);}`);
  });
  // A web: a sheet between two legs (at: from leg to leg, out from the crotch), its normal from the points beside.
  model.webs.forEach(({a,b,mesh},i)=>{
    const g=mesh.geometry,NV=8,NU=g.attributes.position.count/(NV+1)-1,sheet=new Float32Array(g.attributes.position.count*2);for(let u=0,k=0;u<=NU;u++)for(let w=0;w<=NV;w++,k++)sheet.set([u/NU,w/NV],k*2);
    add(g,{sheet:new THREE.BufferAttribute(sheet,2),kneeA:at(1+a*2),footA:at(2+a*2),kneeB:at(1+b*2),footB:at(2+b*2),up:at(7)},`attribute vec2 sheet;attribute vec4 kneeA,footA,kneeB,footB,up;
      vec3 web(float u,float w){
        float k=max(0.,sin(3.14159*u)),v=w*(.56-.14*pow(k,1.5)),s=S*hub.w;vec3 a=bend(hub.xyz,kneeA.xyz,footA.xyz,v),b=bend(hub.xyz,kneeB.xyz,footB.xyz,v),d=b-a,m=cross(d,bend(hub.xyz,kneeA.xyz,footA.xyz,min(1.,v+.02))-a);
        float l=length(m);m=l>1e-9?m/l:up.xyz;if(dot(m,up.xyz)<0.)m=-m;
        float slack=1.-smoothstep(.25,.9,length(d)/max(v*${f1(G.REACH/G.SCALE)}*s,.05*s));return a+d*u+m*s*(.004+.016*slack)*sin(u*21.9911)*k*w-up.xyz*s*.015*k*w;}
      void main(){float u=sheet.x,w=max(.03,sheet.y);vec3 m=cross(web(u+.03,w)-web(u-.03,w),web(u,w+.06)-web(u,w-.03));show(web(u,sheet.y),m/max(length(m),1e-9),kneeA.w,kneeB.w,footA.w);}`,1);
  });
  // Where the legs meet.
  add(model.hub.geometry,{up:at(7),back:at(8),foot:at(2)},'attribute vec4 up,back,foot;void main(){vec3 x=cross(up.xyz,back.xyz);show(hub.xyz+(x*position.x+up.xyz*position.y+back.xyz*position.z)*hub.w*up.w,x*normal.x+up.xyz*normal.y+back.xyz*normal.z,0.,0.,foot.w);}');
  {
    const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.setIndex(q.index);g.setAttribute('position',q.attributes.position);g.setAttribute('ground',at(9));g.setAttribute('up',at(10));g.instanceCount=1;
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
      vertexShader:`attribute vec4 ground,up;varying vec2 u;void main(){u=position.xy*2.;vec3 a=normalize(cross(up.xyz,abs(up.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(up.xyz,a);
        gl_Position=projectionMatrix*viewMatrix*vec4(ground.xyz+up.xyz*.025+(a*position.x+b*position.y)*ground.w,1.);gl_Position.z-=.004*gl_Position.w;}`,
      fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.03,.03,.03,.55*(1.-smoothstep(.1,1.,length(u))));}'}));
    m.frustumCulled=false;frame.add(m);meshes.push(m);
  }
  scene.add(frame);

  const X=new V(),Y=new V(),Z=new V(),E=new V(),RISE=G.TALL-G.LOW;
  function seen(c,camera){
    const k=camera.projectionMatrix.elements,x=1/k[0],y=1/k[5];E.fromArray(pack.where(c)).applyMatrix4(camera.matrixWorldInverse);
    return E.z<WIDE&&abs(E.x)<-E.z*x+WIDE*hypot(1,x)&&abs(E.y)<-E.z*y+WIDE*hypot(1,y);
  }
  let shown=0;
  function draw(camera=null){
    if(camera){camera.updateMatrixWorld();camera.matrixWorldInverse.copy(camera.matrixWorld).invert();}
    let o=0;
    for(const c of pack.list){
      if(c.st==='off'||c.st==='on'||camera&&!seen(c,camera))continue;
      const q=pack.pose(c),size=max(.02,c.size),light=shade(q.hub,c),sore=.6*pack.sore(c);// (The more it is hurt, the redder.)
      Y.fromArray(q.up).normalize();Z.fromArray(q.f).multiplyScalar(-1);Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);
      const O=[0,1,2].map(i=>q.hub[i]-Y.getComponent(i)*q.h),h=[0,LIFT+(q.h-LIFT)*size,0],tall=q.taut??min(1,max(0,(q.h-LIFT-G.LOW)/RISE));
      const put=(k,a,w)=>{const [x,y,z]=a;data[k]=O[0]+X.x*x+Y.x*y+Z.x*z;data[k+1]=O[1]+X.y*x+Y.y*y+Z.y*z;data[k+2]=O[2]+X.z*x+Y.z*y+Z.z*z;data[k+3]=w;};
      put(o,h,size);
      for(let i=0;i<3;i++){
        const [a,b,d]=[0,1,2].map(j=>q.feet[i][j]-O[j]),foot=[(a*X.x+b*X.y+d*X.z)*size,LIFT+(a*Y.x+b*Y.y+d*Y.z-LIFT)*size,(a*Z.x+b*Z.y+d*Z.z)*size],l=G.legCurve(h,foot,[0,-1],q.air===i,q.s,tall);
        put(o+4+i*8,l[1],max(q.glow[i]||0,sore));put(o+8+i*8,l[2],light);
      }
      const s=c.air||c.st==='link'?0:(1.15-.35*c.curl)*c.size;
      data.set([Y.x,Y.y,Y.z,1.25*(c.st==='sleep'?1+.05*sin(performance.now()*.0017+c.id*2):1),Z.x,Z.y,Z.z,0,c.pos[0],c.pos[1],c.pos[2],s,c.n[0],c.n[1],c.n[2],0],o+28);o+=SIZE;
    }
    // (One of no size at the least: the first picture makes the shaders ready.)
    shown=o/SIZE;if(!shown)data.fill(0,0,SIZE);for(const m of meshes)m.geometry.instanceCount=max(1,shown);
    buf.clearUpdateRanges();buf.addUpdateRange(0,max(SIZE,o));buf.needsUpdate=true;
  }
  return {bodies:[{frame}],draw,get shown(){return shown;}};
}
// heard(at): the pack's events since the last call, at: your middle. feet: audio.creatureFeet's. shade(q,c): how light it is at q. Those that grab get on the cover.
// left (SMALL): {pop(e), hurt(e)}: another way to draw what flies off one, in place of burst.js's pieces and the sparks (veteran-foes-look.js).
function foeHeard({pack,p,fight,cover,feet,shade=()=>1,left=null}){
  const V=THREE.Vector3,{sin,cos,min,max,hypot}=Math;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},voice=(k,...a)=>{if(typeof audio!=='undefined'&&audio.latch)audio.latch[k](...a);};
  return at=>{
    for(const e of pack.events.splice(0)){
      const {type,c,at:w}=e;if(type==='burst'){if(left)left.pop(e);else/* SMALL */ popFoe({at:w,feet:e.feet,n:e.n,size:e.size,lit:shade(w,c)});continue;}
      const o=pack.where(c),d=hypot(o[0]-at[0],o[1]-at[1],o[2]-at[2]),loud=min(1,1.6/(1+d*.35)),pan=max(-1,min(1,((o[0]-p.x)*cos(p.yaw)-(o[2]-p.z)*sin(p.yaw))/(d+.5)));
      if(type==='step'){if(feet)feet.step(c,c.steps,o[0]-at[0],o[1]-at[1],o[2]-at[2],p.yaw);}
      else if(type==='warn'||type==='aggro')voice('chitter',pan,loud*(type==='warn'?2:3));
      else if(type==='leap')voice('hop',pan);
      else if(type==='grab'){cover.jumpOn('small',c);}
      else if(type==='land'){if(c.wait>.6)voice('thud');}
      else if(type==='hurt'){if(left)left.hurt(e);else/* SMALL */ fight.spark(new V(...w),'flesh',12);say('hit');}
      // (quiet: not by you.)
      else if(type==='kill'){swellFoe({at:w,until:c.pop});if(!e.quiet){if(left)left.hurt(e);else/* SMALL */ fight.spark(new V(...w),'flesh',12);say('hit');}}
    }
  };
}

// ---------- the browser side: climbRoom with the crystals and the creatures ----------
function climbFoes(scene,p,fight,level){
  const R=foeRules,V=THREE.Vector3,{sin,cos,min,random,hypot}=Math,SWIPE=climbRules.SWIPE,F=level.F;
  // (level.pack: a room's own, diamond-room.js; many, so drawn as a crowd.)
  const pack=level.pack||foePack({F:level.crawl,barred:level.barred,box:level.BOX,top:level.TOP-2,spots:level.sleepers});
  const crystal=()=>typeof game!=='undefined'&&game?game.crystal:null;
  const eyeY=()=>p.y+(p.eye||1.68);
  // What the picks and the handgun meet (climb-room.js): a creature dies of either, a crystal takes three picks.
  level.foes={rayHit:pack.rayHit,shoot(h){const d=[-sin(p.yaw)*2,1,-cos(p.yaw)*2];return pack.kill(h.foe,d);}};
  level.prey=()=>foePrey(pack);
  // ray: an attack; limit: how far the nearest thing in its way is. True if it struck a crystal.
  level.struck=(ray,limit)=>{
    const c=crystal(),m=c&&c.mine&&c.mine.target(ray.origin,ray.direction);
    if(!m||m.dist>SWIPE||m.dist>limit||m.dist>level.rayDistance(ray)+.05)return false;
    const r=c.mine.strike(m,'pick');if(r&&r.breaks)level.clusters[m.i].gone=true;
    return !!r;
  };
  const room=climbRoom(scene,p,fight,level),climb=room.climb;
  // ---------- on your view ----------
  // Shaken off: along the wall beside you, or to a side of where you look.
  function letGo(c){
    const n=climb.active&&climb.state.n,a=p.yaw+(random()<.5?1.3:-1.3),s=n?[n.z,-n.x]:[-sin(a),-cos(a)],k=(n&&random()<.5?-1:1)*(1.6+random());
    pack.shed(c,[p.x,eyeY()-.15,p.z],[s[0]*k-(n?n.x*.6:0),.4,s[1]*k-(n?n.z*.6:0)]);
  }
  const cover=latchCover({big:false,onShed:letGo}),{bodies,draw}=level.pack?foeCrowd(scene,pack,{shade:level.shade}):foeBodies(scene,pack);

  // ---------- the hints ----------
  document.body.classList.add('climb-foes');
  const FREE=(typeof ENDLESS!=='undefined'&&ENDLESS),nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('beforeend','<span>Blue crystal: quick click three times to mine it</span><span><kbd>Q</kbd> Bubble'+(FREE?'':', costs a crystal')+'</span><span>Creature on you: shake the mouse or tap <kbd>Space</kbd></span>');
  // Hints of its own go before the arms' five, which stay last.
  const own=level.hints.length-5,part=level.part;
  level.hints.splice(own,0,'Shake it off: whip the mouse left and right, or tap <kbd>Space</kbd>','Blue crystal: quick click it three times','It wakes: strike it, shoot it, or get away');
  const eye=new V(),dir=new V();
  level.part=q=>{
    if(cover.onYou())return own;
    if(pack.list.some(c=>c.st==='warn'||c.st==='aggro'&&c.t<2))return own+2;
    const c=crystal();
    if(c&&c.mine){eye.set(p.x,eyeY(),p.z);dir.set(-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch));const m=c.mine.target(eye,dir);if(m&&m.dist<SWIPE)return own+1;}
    return part(q);
  };
  // Q: the crystal's bubble (crystal.js). Its middle keeps clear of the rock. It stays where it was put and holds you
  // until it bursts, also on a wall: let go and rest on it.
  function clearOf(q){for(let i=0;i<4;i++){const d=F(...q);if(d>=.36)break;const n=pack.normal(q,.12);for(let j=0;j<3;j++)q[j]+=n[j]*(.37-d);}return q;}
  function bubble(){
    const c=crystal();if(!c)return;
    const was=c.state.deployed;c.click(true);const b=c.state.bubble;if(!b||c.state.deployed===was)return;
    if(climb.active&&!climb.state.footed){const n=climb.state.n||{x:0,z:1},s=cos(p.yaw)*n.z+sin(p.yaw)*n.x>=0?1:-1;b.c=crystalRules.onWall(p,n,s);}
    clearOf(b.c);
    // Those on you are thrown out.
    if(pack.cast([p.x,eyeY(),p.z],p.yaw,crystalRules.RADIUS))cover.throwOff();
  }
  // The burst: those near it are stunned, those on your view fall off, stunned.
  addEventListener('crystal-shock',e=>{
    for(const c of pack.list)if(c.st==='on'){letGo(c);c.wait=crystalRules.PARALYSE;c.grips=false;}
    cover.clear();pack.shock(e.detail.c);
  });

  // ---------- step, keys ----------
  function reset(){
    pack.reset();cover.clear();if(feet)feet.hush();for(const c of level.clusters)c.gone=false;
    const c=crystal();if(c)c.state.stock=0;// here every crystal is mined
  }
  // Every reset of the game resets the crystal, and with it this.
  let hooked=false;
  function hook(){const c=crystal();if(hooked||!c)return;hooked=true;const r=c.reset;c.reset=()=>{r();reset();};c.reset();}
  // Their feet, heard (audio.js).
  const feet=typeof audio!=='undefined'&&audio.creatureFeet?audio.creatureFeet():null,heard=foeHeard({pack,p,fight,cover,feet,shade:level.shade});
  function update(dt){
    hook();
    const q=crystal()&&crystal().bubble,at=[p.x,p.y+.95,p.z],v=climb.active?climb.state.v:{x:p.vx,y:p.vy,z:p.vz};
    pack.update(dt,{at,y:p.y,v:[v.x,v.y,v.z],eye:[p.x,eyeY(),p.z],bubble:q?{c:q.c,r:q.r}:null});
    heard(at);if(feet)feet.hear(dt);
    // Each one on you drains your stamina, on top of the hanging.
    const s=climb.state,n=cover.onYou();if(n){const u=min(s.stam,R.DRAIN*n*dt);s.stam-=u;s.used+=u;}
    cover.update(dt);room.update(dt);
  }
  function key(code){
    if(code==='Space'&&cover.onYou()){cover.space();return 'eat';}
    if(code==='KeyQ'){bubble();return 'eat';}
    return room.key(code);
  }
  return Object.assign(Object.create(room),{update,key,pack,cover,bodies,feet,
    look(dx,dy){room.look(dx,dy);cover.look(dx);},
    // The game stands still: nobody walks or eats.
    halt(){room.halt();if(feet)feet.hush();cover.quiet();},
    view(camera){room.view(camera);draw(camera);cover.view(camera);},
    render(renderer,camera){cover.render(renderer,camera);}});
}
// What the room teaches (teach.js): the bubble when one is awake; one on you: the hint line says how to shake it off.
function climbTeach(p,fight,level,room){
  return teachRoom(p,fight,level,room,()=>({near:{bubble:()=>room.pack.list.some(c=>/^(aggro|crouch|leap|on)$/.test(c.st))},
    past:()=>[...room.cover.onYou()?['creature']:[],...game.crystal.bubble?['bubble']:[]]}));
}
