'use strict';
// Bottles and skeletons: the climbing rooms' only supplies. Old clay bottles stand about on the floor, the
// pegs and the ledges; a pickaxe swing that hits one (left click while aiming at it, within the pick's
// reach) smashes it, and so does the rope's thrown loop hitting it in flight (the loop then counts as a
// miss and is reeled back; no rope is used). Few bottles hold anything (BOTTLE). The remains of earlier
// climbers sit slumped on a few ledges, a peg and the floor; only the pickaxe searches one (the loop passes
// over it): the bones scatter into a small pile, which stays, and the worn pack gives up what it held, far
// more often than a bottle (SKELETON), now and then two things (TWO). What comes out is a rope, a sack or a
// chalk bag (the shaft: chalk only); it hops out onto the same floor, peg or ledge and is picked up by
// walking over it, as the old pickups were. The contents are dealt at the room's start from a seed that
// changes at every restart (R, T; ?seed=N in the address fixes the first one). In the rope room the deal is
// checked against the guaranteed route (pegs.js: level.loot.route) and fixed if it would leave the climb
// short of ropes. Broken and searched stay so until the restart. A snapped peg takes whatever stood on it.
// The rope room and the shaft are in backups/test-rooms-2026-12-23; no live level has loot now (world.loot).
const lootRules = (() => {
  const {min,max,abs,hypot,sqrt,cos,sin,PI}=Math;
  // BOTTLE: the chance a bottle holds an item; SKELETON: the chance a skeleton holds anything; TWO: the
  // chance a skeleton that holds something holds two items.
  const BOTTLE=.15,SKELETON=.75,TWO=.3;
  // What an item is, by room and container: [item, weight], the weights adding up to 1.
  const TABLES={
    pegs:{bottle:[['rope',.4],['sack',.25],['chalk',.35]],skeleton:[['rope',.5],['sack',.25],['chalk',.25]]},
    shaft:{bottle:[['chalk',1]],skeleton:[['chalk',1]]}};
  // START: ropes at the start (ropeRules.START); REACH: eye to the thing the pick hits (m, pickRules.REACH);
  // LOOP: how much farther than a bottle's own size the flying loop still strikes it (m).
  const START=3,REACH=2.5,LOOP=.15;
  // A dropped item's hop: HOP: its rise (m); DROP_T: its time (s); SPREAD: how far from the container it
  // comes to rest (m, at most); EDGE: kept this far inside the support's edges (m); GAP: apart (m, if room).
  const HOP=.35,DROP_T=.45,SPREAD=.45,EDGE=.12,GAP=.3;
  // Walking over an item takes it: the feet within PICKUP (m) across, as the old pickups (ropeRules.reach).
  const PICKUP=.8;
  // Bottle shapes: the lathe profile [radius, height] (m, before the bottle's scale), and handles. R: the
  // widest radius, H: the height.
  const SHAPES=[
    {name:'jug',prof:[[0,0],[.09,0],[.12,.04],[.135,.14],[.12,.24],[.075,.3],[.045,.34],[.05,.38],[.062,.4],[.05,.415],[0,.415]]},
    {name:'pot',prof:[[0,0],[.1,0],[.15,.05],[.165,.12],[.14,.2],[.085,.245],[.08,.26],[.095,.28],[0,.28]]},
    {name:'amphora',prof:[[0,0],[.045,0],[.07,.04],[.125,.15],[.14,.26],[.105,.36],[.055,.42],[.05,.47],[.07,.49],[0,.49]],handles:true},
    {name:'flask',prof:[[0,0],[.075,0],[.095,.05],[.095,.13],[.06,.18],[.032,.22],[.032,.25],[.045,.27],[0,.27]]}];
  SHAPES.forEach(s=>{s.R=max(...s.prof.map(q=>q[0]));s.H=s.prof[s.prof.length-1][1];});
  // A skeleton's frame: x across the wall, y up, z out of the wall, origin on the support at SK_OUT from the
  // wall. Its pack lies beside it ('side', on the floor and the ledges) or in front of its feet ('front', on a
  // peg, which is too narrow for it beside). SK_PACK: the pack's place; SK_BOX: what the pick can hit (the
  // body and the pack); SK_DROP: where its things come out (the pack).
  const SK_OUT=.32;
  const SK_PACK={side:{x:-.39,y:.15,z:.16-SK_OUT,ry:.35,rz:.12},front:{x:.02,y:.15,z:.95-SK_OUT,ry:1.45,rz:.1}};
  const SK_BOX={side:{x0:-.56,x1:.34,y0:0,y1:.7,z0:-SK_OUT,z1:.56},front:{x0:-.3,x1:.3,y0:0,y1:.7,z0:-SK_OUT,z1:.8}};
  const SK_DROP={side:{x:-.36,y:.22,z:0},front:{x:0,y:.22,z:.62}};
  // A point of a frame facing n ({x,z}, out of the wall) in the world, relative to its origin; the frame's
  // x axis is (n.z, -n.x), as a mesh turned by atan2(n.x, n.z) about y has it.
  const toWorld=(n,l)=>({x:n.z*l.x+n.x*l.z,y:l.y,z:-n.x*l.x+n.z*l.z});

  // ---------- layout (used by the levels) ----------
  // A support: the top of the floor, a peg or a ledge, as a rectangle {x0,x1,z0,z1,y,on,of}.
  // A bottle standing on support u at (x, z): o = {v: shape, s: scale, tint, moss, yaw}.
  function bottleAt(u,x,z,o={}){
    const sh=SHAPES[o.v||0],s=o.s||1;
    return {kind:'bottle',x,y:u.y,z,on:u.on,of:u.of,sup:u,v:o.v||0,s,r:sh.R*s,h:sh.H*s,tint:o.tint||0,moss:o.moss||0,yaw:o.yaw||0};
  }
  // A skeleton sitting with its back to the wall whose outward normal is n, its frame's origin at (x, z) on
  // support u. gate: the catches made on the guaranteed route when it can be reached (null: off the route);
  // near: the route peg it sits beside (if any).
  // o.pack: 'side' (default) or 'front'.
  function skeletonAt(u,x,z,n,o={}){
    const pack=o.pack==='front'?'front':'side',B=SK_BOX[pack],c=[];
    for(const a of [B.x0,B.x1])for(const b of [B.z0,B.z1])c.push(toWorld(n,{x:a,y:0,z:b}));
    const box={x0:x+min(...c.map(q=>q.x)),x1:x+max(...c.map(q=>q.x)),y0:u.y+B.y0,y1:u.y+B.y1,z0:z+min(...c.map(q=>q.z)),z1:z+max(...c.map(q=>q.z))};
    const d=toWorld(n,SK_DROP[pack]);
    return {kind:'skeleton',x,y:u.y,z,n:{x:n.x,z:n.z},pack,on:u.on,of:u.of,sup:u,box,drop:{x:x+d.x,y:u.y+d.y,z:z+d.z},
      gate:o.gate==null?null:o.gate,near:o.near==null?null:o.near};
  }

  // ---------- the deal ----------
  // A seeded generator (mulberry32): the same seed, the same sequence. nextSeed: the restart's next seed.
  function rng(seed){
    let a=seed>>>0;
    return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
  }
  const nextSeed=s=>(s+1)>>>0;
  // One item from a weighted list.
  function item(r,list){
    let x=r();
    for(const [k,w] of list){if(x<w)return k;x-=w;}
    return list[list.length-1][0];
  }
  // A bottle's contents: [] or [item]. A skeleton's: [], [item] or [item, item].
  const bottle=(r,t)=>r()<BOTTLE?[item(r,t.bottle)]:[];
  function skeleton(r,t){
    if(r()>=SKELETON)return [];
    const two=r()<TWO,out=[item(r,t.skeleton)];
    if(two)out.push(item(r,t.skeleton));
    return out;
  }
  const ropes=c=>c.filter(k=>k==='rope').length;
  // The rope guarantee: on the guaranteed route (route: {catches, start}), the k-th catch needs k ropes in
  // all; the ropes there are the start's and those in skeletons that can be reached before it (gate at most
  // k-1; gates[i] null: off the route, never counted). True if every catch has enough.
  function guarantee(skel,gates,route){
    if(!route)return true;
    for(let k=1;k<=route.catches;k++){
      let have=route.start;
      for(let i=0;i<skel.length;i++)if(gates[i]!=null&&gates[i]<=k-1)have+=ropes(skel[i]);
      if(have<k)return false;
    }
    return true;
  }
  // Makes a deal meet the guarantee with as few changes as it can: while the first short catch k lacks a
  // rope, one of the skeletons that can be reached before it (chosen by r) gets one: a sack or chalk bag it
  // holds becomes a rope, or else (empty, or holding one rope) it gets a rope more. Returns the changes made.
  function repair(skel,gates,route,r){
    let n=0;
    for(let guard=0;guard<64&&!guarantee(skel,gates,route);guard++){
      let k=1;
      for(;k<=route.catches;k++){
        let have=route.start;
        for(let i=0;i<skel.length;i++)if(gates[i]!=null&&gates[i]<=k-1)have+=ropes(skel[i]);
        if(have<k)break;
      }
      const can=[];
      for(let i=0;i<skel.length;i++)if(gates[i]!=null&&gates[i]<=k-1&&(skel[i].some(q=>q!=='rope')||skel[i].length<2))can.push(i);
      if(!can.length)break;
      const c=skel[can[Math.floor(r()*can.length)]],j=c.findIndex(q=>q!=='rope');
      if(j>=0)c[j]='rope';else c.push('rope');
      n++;
    }
    return n;
  }
  // The room's deal from seed: {seed, bottles: [contents], skeletons: [contents], repaired}. spec: the
  // level's loot (table, bottles, skeletons with their gates, route or null).
  function draw(seed,spec){
    const r=rng(seed),t=TABLES[spec.table];
    const bottles=spec.bottles.map(()=>bottle(r,t));
    const skeletons=spec.skeletons.map(()=>skeleton(r,t));
    const repaired=spec.route?repair(skeletons,spec.skeletons.map(k=>k.gate),spec.route,r):0;
    return {seed:seed>>>0,bottles,skeletons,repaired};
  }

  // ---------- hits ----------
  // A ray (o, unit d) against an upright cylinder (base centre c, radius r, height h) from outside: the
  // first hit {dist, nx, ny, nz} or null.
  function rayCylinder(o,d,c,r,h){
    let best=null;
    const ox=o.x-c.x,oz=o.z-c.z,a=d.x*d.x+d.z*d.z;
    if(a>1e-12){
      const b=ox*d.x+oz*d.z,cc=ox*ox+oz*oz-r*r,disc=b*b-a*cc;
      if(disc>=0){
        const t=(-b-sqrt(disc))/a;
        if(t>=0){const y=o.y+d.y*t;if(y>=c.y&&y<=c.y+h)best={dist:t,nx:(ox+d.x*t)/r,ny:0,nz:(oz+d.z*t)/r};}
      }
    }
    if(abs(d.y)>1e-12)for(const [yy,ny] of [[c.y+h,1],[c.y,-1]]){
      const t=(yy-o.y)/d.y;
      if(t<0||ny*d.y>0||best&&t>=best.dist)continue;
      const hx=ox+d.x*t,hz=oz+d.z*t;
      if(hx*hx+hz*hz<=r*r)best={dist:t,nx:0,ny,nz:0};
    }
    return best;
  }
  // A ray against a box {x0..z1}: the first hit {dist, nx, ny, nz} (the face entered), or null. From inside: 0.
  function rayBox(o,d,b){
    let t0=-Infinity,t1=Infinity,ax=0,sg=0;
    const lo=[b.x0,b.y0,b.z0],hi=[b.x1,b.y1,b.z1],oo=[o.x,o.y,o.z],dd=[d.x,d.y,d.z];
    for(let k=0;k<3;k++){
      if(abs(dd[k])<1e-12){if(oo[k]<lo[k]||oo[k]>hi[k])return null;continue;}
      let ta=(lo[k]-oo[k])/dd[k],tb=(hi[k]-oo[k])/dd[k],s=-1;
      if(ta>tb){const q=ta;ta=tb;tb=q;s=1;}
      if(ta>t0){t0=ta;ax=k;sg=s;}
      if(tb<t1)t1=tb;
    }
    if(t0>t1||t1<0)return null;
    if(t0<0)return {dist:0,nx:-d.x,ny:-d.y,nz:-d.z};
    const n=[0,0,0];n[ax]=sg;
    return {dist:t0,nx:n[0],ny:n[1],nz:n[2]};
  }
  // Where along a..b (0..1) it first comes within r of c: 0 if a already is, Infinity if never.
  function segSphere(a,b,c,r){
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,fx=a.x-c.x,fy=a.y-c.y,fz=a.z-c.z;
    const A=dx*dx+dy*dy+dz*dz,B=fx*dx+fy*dy+fz*dz,C=fx*fx+fy*fy+fz*fz-r*r;
    if(C<=0)return 0;
    if(A<1e-18)return Infinity;
    const disc=B*B-A*C;if(disc<0)return Infinity;
    const t=(-B-sqrt(disc))/A;
    return t>=0&&t<=1?t:Infinity;
  }
  // The flying loop's reach round a bottle: a ball at its middle.
  const loopBall=b=>({c:{x:b.x,y:b.y+b.h/2,z:b.z},r:(b.r+b.h/2)/2+LOOP});
  // A pick swing: lootDist: the nearest bottle or skeleton along the view (m, Infinity: none); rockDist: rock
  // along it; canBite: the wall there would take a bite. A bottle or skeleton within reach and not behind the
  // rock is smashed, whatever the wall behind it; else a bite if the wall takes one; else a whiff.
  const pickAction=(lootDist,rockDist,canBite)=>lootDist<=REACH+1e-9&&lootDist<=rockDist+1e-6?'smash':canBite?'bite':'whiff';
  // What a hit by tool ('pick' or 'rope', the flying loop) does to a kind: breaks (a bottle smashed, a
  // skeleton searched), miss (the loop's throw ends as a miss).
  const loopHits=kind=>kind==='bottle';
  function strike(kind,tool){
    if(kind==='bottle')return {breaks:true,miss:tool==='rope'};
    if(kind==='skeleton'&&tool==='pick')return {breaks:true,miss:false};
    return {breaks:false,miss:false};
  }

  // ---------- drops ----------
  // n resting points for things coming out at o onto support u: within SPREAD of o, EDGE inside its edges,
  // GAP apart where there is room (else as far apart as the tries found).
  function restSpots(u,o,n,r){
    const out=[],x0=u.x0+EDGE,x1=u.x1-EDGE,z0=u.z0+EDGE,z1=u.z1-EDGE;
    const cx=x=>min(x1,max(x0,x)),cz=z=>min(z1,max(z0,z));
    for(let k=0;k<n;k++){
      let best=null,bd=-1;
      for(let t=0;t<12;t++){
        const a=r()*2*PI,d=SPREAD*(.35+.65*r()),q={x:cx(o.x+cos(a)*d),y:u.y,z:cz(o.z+sin(a)*d)};
        const gap=out.reduce((m,p)=>min(m,hypot(p.x-q.x,p.z-q.z)),Infinity);
        if(gap>=GAP){best=q;break;}
        if(gap>bd){bd=gap;best=q;}
      }
      out.push(best);
    }
    return out;
  }
  // The hop from the container f to the rest spot to, t seconds in: straight across, up HOP at the middle.
  function dropAt(f,to,t){
    const k=min(1,max(0,t/DROP_T));
    return {x:f.x+(to.x-f.x)*k,y:f.y+(to.y-f.y)*k+4*HOP*k*(1-k),z:f.z+(to.z-f.z)*k};
  }
  // Feet f near enough an item lying at c to take it (as ropeRules.reach and chalkRules.reach).
  const reach=(f,c)=>hypot(f.x-c.x,f.z-c.z)<=PICKUP&&f.y>=c.y-.3&&f.y<=c.y+1.2;
  return {BOTTLE,SKELETON,TWO,TABLES,START,REACH,LOOP,HOP,DROP_T,SPREAD,EDGE,GAP,PICKUP,SHAPES,SK_OUT,SK_PACK,SK_BOX,SK_DROP,
    toWorld,bottleAt,skeletonAt,rng,nextSeed,item,bottle,skeleton,guarantee,repair,draw,
    rayCylinder,rayBox,segSphere,loopBall,pickAction,loopHits,strike,restSpots,dropAt,reach};
})();

// The bottles and skeletons in the game. scene may be null (tests: nothing is drawn). deps: {pick, rope,
// sack, chalk}: the item systems (any may be null); rope.state.pegs tells which pegs have snapped, and a
// dropped item is handed to its system's collect(). level: the level (world). opts.seed: the first seed
// (else ?seed=N in the address, else a random one). game.js calls update(dt) every step, draw(camera)
// before each frame, reset() on every restart and next() first on a restart that should reshuffle (R, T).
// The pick asks target(eye, dir) and calls strike(target, 'pick'); the rope's flight asks
// loopFraction(a..b) and calls loopStrike(i).
function lootSystem(scene,player,fight,deps,level=world,opts={}){
  const L=lootRules,spec=level.loot,{sin,cos,min,max,abs,hypot,random,PI,atan2}=Math;
  const D=deps||{};
  let seed=opts.seed!=null?opts.seed>>>0:urlSeed();
  function urlSeed(){
    try{const q=new URLSearchParams(location.search).get('seed');if(q!==null&&/^\d+$/.test(q))return (+q)>>>0;}catch{}
    return Math.floor(random()*4294967296)>>>0;
  }
  const bottles=spec.bottles.map((b,i)=>({...b,i,state:'whole',contents:[]}));
  const skeletons=spec.skeletons.map((k,i)=>({...k,i,state:'whole',contents:[]}));
  const items=[],snapped=[];
  const freshStats=()=>({smashed:0,searched:0,byRope:0,byPick:0,dropped:0,collected:{rope:0,sack:0,chalk:0},lost:0,repaired:0});
  let stats=freshStats(),dropRng=L.rng(1),deal=null;
  const sfx=(name,...a)=>{if(typeof audio!=='undefined'&&audio[name])audio[name](...a);};

  // ---------- hits ----------
  // The nearest whole bottle or skeleton along the ray within the pick's reach: {kind, i, dist, point,
  // normal} or null. Rock is not looked at here (the pick weighs it: lootRules.pickAction).
  function target(eye,dir){
    let best=null;
    for(const b of bottles){
      if(b.state!=='whole')continue;
      const h=L.rayCylinder(eye,dir,b,b.r,b.h);
      if(h&&h.dist<=L.REACH&&(!best||h.dist<best.dist))best={kind:'bottle',i:b.i,dist:h.dist,n:h};
    }
    for(const k of skeletons){
      if(k.state!=='whole')continue;
      const h=L.rayBox(eye,dir,k.box);
      if(h&&h.dist<=L.REACH&&(!best||h.dist<best.dist))best={kind:'skeleton',i:k.i,dist:h.dist,n:h};
    }
    if(!best)return null;
    const d=best.dist;
    return {kind:best.kind,i:best.i,dist:d,point:{x:eye.x+dir.x*d,y:eye.y+dir.y*d,z:eye.z+dir.z*d},normal:{x:best.n.nx,y:best.n.ny,z:best.n.nz}};
  }
  // The flying loop's segment a..b: the first whole bottle it strikes, {t: 0..1 along it, i}, or {t: Infinity, i: -1}.
  function loopFraction(ax,ay,az,bx,by,bz){
    let t=Infinity,i=-1;
    const a={x:ax,y:ay,z:az},b={x:bx,y:by,z:bz};
    for(const q of bottles){
      if(q.state!=='whole')continue;
      const s=L.loopBall(q),f=L.segSphere(a,b,s.c,s.r);
      if(f<t){t=f;i=q.i;}
    }
    return {t,i,kind:i>=0?'bottle':null};
  }
  // A hit on a bottle or skeleton by tool: smashes or searches it and drops its contents. Returns the
  // rules' {breaks, miss}, or null if there was nothing whole there.
  function strike(t,tool){
    const e=t.kind==='bottle'?bottles[t.i]:t.kind==='skeleton'?skeletons[t.i]:null;
    if(!e||e.state!=='whole')return null;
    const s=L.strike(t.kind,tool);
    if(!s.breaks)return s;
    const isB=t.kind==='bottle';
    e.state=isB?'broken':'searched';
    if(isB)stats.smashed++;else stats.searched++;
    if(tool==='rope')stats.byRope++;else stats.byPick++;
    const from=isB?{x:e.x,y:e.y+e.h*.55,z:e.z}:{...e.drop};
    const spots=L.restSpots(e.sup,from,e.contents.length,dropRng);
    e.contents.forEach((type,j)=>{
      const it={type,from,to:spots[j],x:from.x,y:from.y,z:from.z,t:-.06*j,landed:false,got:false,lost:false,
        peg:e.on==='peg'?e.of:-1,spin:dropRng()*6.28,mesh:null,fall:null};
      items.push(it);stats.dropped++;
      if(art)art.itemMesh(it);
    });
    if(isB){
      sfx('bottleSmash',e.i%2);
      sfx(e.contents.length?'lootDrop':'lootEmpty');
      if(art)art.shatter(e,tool==='rope');
    }else{
      sfx('boneRattle');sfx('packRustle');
      sfx(e.contents.length?'lootDrop':'lootEmpty');
      if(art)art.scatter(e,false);
    }
    return s;
  }
  const loopStrike=i=>strike({kind:'bottle',i},'rope');
  // A peg snapped: whatever stood on it falls with it and is lost.
  function loseOn(i){
    for(const b of bottles)if(b.state==='whole'&&b.on==='peg'&&b.of===i){b.state='lost';stats.lost++;if(art)art.fallBottle(b);}
    for(const k of skeletons)if(k.state==='whole'&&k.on==='peg'&&k.of===i){k.state='lost';stats.lost++;if(art)art.scatter(k,true);}
    for(const it of items)if(!it.got&&!it.lost&&it.peg===i){it.lost=true;stats.lost++;if(art)art.fallItem(it);}
  }
  function collect(it){
    it.got=true;stats.collected[it.type]++;
    const sys=D[it.type];
    if(sys&&sys.collect)sys.collect();
    if(art)art.hideItem(it);
  }

  function update(dt){
    const pegs=D.rope&&D.rope.state&&D.rope.state.pegs;
    if(pegs)for(let i=0;i<pegs.length;i++)if(pegs[i].gone&&!snapped[i]){snapped[i]=true;loseOn(i);}
    const p=player;
    for(const it of items){
      if(it.got||it.lost)continue;
      if(!it.landed){
        it.t+=dt;
        const q=L.dropAt(it.from,it.to,max(0,it.t));it.x=q.x;it.y=q.y;it.z=q.z;
        if(it.t>=L.DROP_T){it.landed=true;it.x=it.to.x;it.y=it.to.y;it.z=it.to.z;sfx('lootLand');}
      }else if(L.reach(p,it))collect(it);
    }
    if(art)art.step(dt);
  }
  // Before each frame: the dropped items' meshes follow their hops; the pooled bits are written.
  function draw(){
    if(!art)return;
    for(const it of items)if(it.mesh){it.mesh.position.set(it.x,it.y+(it.dy||0),it.z);if(!it.landed)it.mesh.rotation.y=it.spin+it.t*9;}
    art.draw();
  }
  function reset(){
    deal=L.draw(seed,spec);
    bottles.forEach((b,i)=>{b.state='whole';b.contents=deal.bottles[i].slice();});
    skeletons.forEach((k,i)=>{k.state='whole';k.contents=deal.skeletons[i].slice();});
    if(art){for(const it of items)art.hideItem(it);art.clear();}
    items.length=0;snapped.length=0;
    stats=freshStats();stats.repaired=deal.repaired;
    dropRng=L.rng(seed^0x5bd1e995);
  }
  function next(){seed=L.nextSeed(seed);}

  // ---------- meshes (browser only) ----------
  const look=scene&&level.look;
  const art=scene&&look&&lootArt(scene,level,look,D,player);
  reset();
  return {update,draw,reset,next,target,strike,loopFraction,loopStrike,art,
    get seed(){return seed;},get bottles(){return bottles;},get skeletons(){return skeletons;},get items(){return items;},
    get stats(){return stats;},get repaired(){return deal?deal.repaired:0;},
    // For checks: a plain summary (with the contents, which the player cannot see).
    summary:()=>({seed,repaired:deal.repaired,bottles:bottles.map(b=>({i:b.i,on:b.on,of:b.of,x:+b.x.toFixed(2),y:+b.y.toFixed(2),z:+b.z.toFixed(2),state:b.state,contents:b.contents})),
      skeletons:skeletons.map(k=>({i:k.i,on:k.on,of:k.of,gate:k.gate,x:+k.x.toFixed(2),y:+k.y.toFixed(2),z:+k.z.toFixed(2),state:k.state,contents:k.contents})),
      items:items.map(it=>({type:it.type,x:+it.x.toFixed(2),y:+it.y.toFixed(2),z:+it.z.toFixed(2),landed:it.landed,got:it.got,lost:it.lost,peg:it.peg})),stats})};
}

// The meshes: the bottles (a lathe per shape, a material each for its clay, dust and moss), the skeletons
// (one merged mesh each, coloured per vertex), the dropped items (the old pickups' meshes), and the pooled
// bits: shards and bones (instanced boxes, lit like the stone), and dust (points).
function lootArt(scene,level,look,D,player){
  const L=lootRules,V=THREE.Vector3,{sin,cos,min,max,abs,hypot,random,PI,atan2,floor}=Math;
  const vert=`varying vec3 p,nrm,lp;void main(){lp=position;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;nrm=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
  function merge(parts){
    const pos=[],nrm=[],col=[],idx=[];
    for(const [g,c] of parts){
      const base=pos.length/3,n=g.attributes.position.count;
      pos.push(...g.attributes.position.array);nrm.push(...g.attributes.normal.array);
      for(let i=0;i<n;i++)col.push(c?c[0]:1,c?c[1]:1,c?c[2]:1);
      if(g.index)for(const i of g.index.array)idx.push(base+i);else for(let i=0;i<n;i++)idx.push(base+i);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));
    geo.setAttribute('tone',new THREE.Float32BufferAttribute(col,3));geo.setIndex(idx);
    return geo;
  }

  // ---------- bottles ----------
  // Chunky lathes (7 sides) with a lip; the amphora has two handles. Clay in four tints, with a painted dark
  // band and zigzag, chips, pale dust settled on the upper faces, and moss creeping up from the foot.
  const TINTS=[[.66,.34,.19],[.7,.53,.29],[.53,.48,.41],[.47,.3,.18]].map(c=>new V(...c));
  const bottleGeo=L.SHAPES.map(sh=>{
    const prof=sh.prof.map(([r,y])=>new THREE.Vector2(r,y)),parts=[[new THREE.LatheGeometry(prof,7)]];
    if(sh.handles)for(const s of [-1,1])parts.push([new THREE.BoxGeometry(.03,.13,.035).translate(s*.105,.39,0)],[new THREE.BoxGeometry(.05,.025,.035).translate(s*.08,.45,0)]);
    return merge(parts);
  });
  const bottleFrag=look.common+look.lightsGLSL+`
    uniform vec3 tint;uniform float moss,seed,ht;
    varying vec3 p,nrm,lp;
    float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
    void main(){
      vec3 N=normalize(nrm);
      float ang=atan(lp.z,lp.x),y=lp.y/ht;
      vec2 c=vec2(floor(ang*2.3+seed*5.),floor(lp.y*30.));
      float n=hash(c+seed);
      vec3 col=tint*(.84+.26*n);
      float zz=abs(fract(ang*.955+seed)-.5);
      if(abs(y-.6-zz*.12)<.05)col=tint*.42;
      if(abs(y-.44)<.018)col=tint*.55;
      if(hash(c*2.3+seed*7.)>.94)col*=.6;
      float dust=smoothstep(.15,.75,N.y)*.75+.22*step(.55,hash(c*1.7+seed));
      col=mix(col,vec3(.72,.68,.6),min(.8,dust*.6));
      float m=step(hash(floor(c*.5)+seed*3.),moss*(1.25-y*1.6));
      col=mix(col,vec3(.27,.42,.15)*(.75+.45*n),m);
      vec3 amb=mix(vec3(.27,.28,.25),vec3(.6,.62,.55),N.y*.5+.5)*(.9+.2*smoothstep(0.,30.,p.y));
      vec3 o=col*(amb+lamps(p,N));
      gl_FragColor=vec4(haze(o,p),1.);
    }`;
  const bottleMeshes=[];
  function bottleMesh(b){
    const m=new THREE.Mesh(bottleGeo[b.v],new THREE.ShaderMaterial({uniforms:{...look.U,tint:{value:TINTS[b.tint%TINTS.length]},
      moss:{value:b.moss},seed:{value:(b.x*7.3+b.z*3.1)%1},ht:{value:L.SHAPES[b.v].H}},vertexShader:vert,fragmentShader:bottleFrag}));
    m.position.set(b.x,b.y,b.z);m.rotation.y=b.yaw;m.scale.setScalar(b.s);
    scene.add(m);return m;
  }

  // ---------- skeletons ----------
  // Old dry bones and rags, slumped against the wall with the knees up and one leg out, the skull fallen
  // forward on the chest; a worn leather pack with a rolled blanket on top leans beside it. One merged mesh,
  // coloured per vertex. Frame: x across, y up, z out of the wall, origin at SK_OUT from the wall.
  const BONE=[.88,.84,.72],JOINT=[.66,.61,.5],SOCKET=[.07,.05,.04],RAG=[.42,.33,.22],RAG2=[.33,.38,.27],PACK=[.46,.29,.15],STRAP=[.26,.16,.08],BRASS=[.66,.58,.36];
  const Z=-L.SK_OUT;
  let skParts=[];
  const mtx=new THREE.Matrix4(),up=new V(0,1,0);
  function boxAt(size,at,rot,col,parent){
    const g=new THREE.BoxGeometry(...size);
    const m=new THREE.Matrix4().compose(new V(at[0],at[1],at[2]),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot||[0,0,0]),'YXZ')),new V(1,1,1));
    if(parent)m.premultiply(parent);
    g.applyMatrix4(m);skParts.push([g,col]);return m;
  }
  // A bone of thickness w from a to b (frame points, before the Z shift).
  function bone(a,b,w,col){
    const A=new V(a[0],a[1],a[2]+Z),B=new V(b[0],b[1],b[2]+Z),d=new V().subVectors(B,A),len=d.length();
    const g=new THREE.BoxGeometry(w,w,len);
    const u=abs(d.clone().normalize().y)>.95?new V(1,0,0):up;
    mtx.lookAt(new V(),d,u);mtx.setPosition(A.clone().add(B).multiplyScalar(.5));
    g.applyMatrix4(mtx);skParts.push([g,col]);
    // knobbly ends
    for(const q of [A,B])skParts.push([new THREE.BoxGeometry(w*1.5,w*1.5,w*1.5).translate(q.x,q.y,q.z),JOINT]);
  }
  const P=(x,y,z)=>[x,y,z+Z];
  // pelvis, spine, ribs, sternum, collar bones
  boxAt([.27,.1,.17],P(0,.07,.2),[0,0,0],BONE);
  boxAt([.1,.06,.08],P(0,.08,.1),[0,0,0],JOINT);
  bone([0,.12,.15],[0,.44,.08],.05,BONE);
  // ribs: separate curved-looking bars with gaps between them, so the wall shows through
  for(let k=0;k<4;k++){const w=.29-.03*k,y=.25+k*.055;
    boxAt([w,.028,.03],P(0,y,.21),[-.12,0,0],BONE);
    for(const sd of [-1,1])boxAt([.03,.028,.15],P(sd*(w/2-.012),y,.14),[-.12,sd*.15,0],BONE);}
  bone([0,.24,.22],[0,.41,.2],.03,BONE);
  bone([-.16,.45,.1],[.16,.45,.1],.035,BONE);
  // rags: a scarf at the neck, a torn shawl over one shoulder, tattered strips hanging down
  boxAt([.22,.055,.13],P(0,.47,.11),[0,0,0],RAG2);
  boxAt([.13,.17,.025],P(.1,.37,.2),[-.25,0,-.2],RAG);
  boxAt([.07,.2,.02],P(-.13,.21,.215),[-.1,0,.15],RAG);
  boxAt([.06,.12,.02],P(.15,.22,.22),[-.15,0,-.1],RAG);
  // the skull, fallen forward a little and to one side: a domed cranium, big dark sockets, a nose hole,
  // a row of teeth and the jaw hanging open
  function skullAt(m,jaw=true){
    const skull=boxAt([.155,.14,.17],[0,0,0],[0,0,0],BONE,m);
    boxAt([.135,.05,.15],[0,.085,-.005],[0,0,0],BONE,skull);
    boxAt([.055,.05,.02],[-.038,.012,.083],[0,0,0],SOCKET,skull);
    boxAt([.055,.05,.02],[.038,.012,.083],[0,0,0],SOCKET,skull);
    boxAt([.026,.036,.02],[0,-.03,.084],[0,0,0],SOCKET,skull);
    boxAt([.11,.03,.02],[0,-.065,.078],[0,0,0],SOCKET,skull);
    boxAt([.1,.02,.022],[0,-.06,.08],[0,0,0],[.8,.76,.64],skull);
    if(jaw)boxAt([.13,.035,.11],[0,-.105,.035],[.4,0,0],BONE,skull);
  }
  skullAt(new THREE.Matrix4().compose(new V(...P(.03,.575,.16)),new THREE.Quaternion().setFromEuler(new THREE.Euler(.25,.25,.2,'YXZ')),new V(1,1,1)));
  // arms: the left hanging down to the floor, the right across the lap
  bone([-.16,.44,.1],[-.23,.22,.2],.042,BONE);bone([-.23,.22,.2],[-.2,.04,.4],.038,BONE);
  boxAt([.07,.03,.09],P(-.2,.025,.46),[0,.2,0],BONE);
  bone([.16,.44,.1],[.22,.22,.18],.042,BONE);bone([.22,.22,.18],[.09,.17,.36],.038,BONE);
  boxAt([.08,.03,.07],P(.05,.16,.4),[0,-.4,.3],BONE);
  // legs: the left knee up, the right stretched out with the foot fallen sideways
  bone([-.08,.07,.25],[-.14,.25,.49],.05,BONE);bone([-.14,.25,.49],[-.16,.03,.68],.045,BONE);
  boxAt([.075,.045,.14],P(-.16,.025,.74),[0,.1,0],BONE);
  bone([.08,.06,.26],[.13,.06,.52],.05,BONE);bone([.13,.06,.52],[.15,.05,.76],.045,BONE);
  boxAt([.11,.04,.075],P(.19,.05,.8),[0,0,1.2],BONE);
  // the pack beside it (or in front of its feet), slumped: body, flap, buckle, straps, the rolled blanket
  const body=skParts;
  const skGeo={};
  // the skull alone (without its jaw), for the pile: centred, resting on its base 0.07 below
  skParts=[];skullAt(new THREE.Matrix4(),false);const skullGeo=merge(skParts);skParts=body;
  for(const k of ['side','front']){
    skParts=body.slice();
    const a=L.SK_PACK[k],pack=boxAt([.25,.3,.17],[a.x,a.y,a.z],[0,a.ry,a.rz],PACK);
    boxAt([.26,.09,.18],[0,.13,.01],[0,0,0],[.38,.23,.12],pack);
    boxAt([.05,.05,.02],[0,.06,.095],[0,0,0],BRASS,pack);
    boxAt([.04,.3,.02],[-.08,0,-.095],[0,0,0],STRAP,pack);boxAt([.04,.3,.02],[.08,0,-.095],[0,0,0],STRAP,pack);
    boxAt([.3,.085,.085],[0,.2,0],[0,0,0],RAG2,pack);
    skGeo[k]=merge(skParts);
  }
  const skMat=new THREE.ShaderMaterial({uniforms:look.U,
    vertexShader:`attribute vec3 tone;varying vec3 p,nrm,lp,tn;void main(){lp=position;tn=tone;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;nrm=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:look.common+look.lightsGLSL+`
      varying vec3 p,nrm,lp,tn;
      float hash(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
      void main(){
        vec3 N=normalize(nrm);
        vec3 col=tn*(.86+.22*hash(floor(lp*34.)));
        col=mix(col,vec3(.6,.56,.48),.22*smoothstep(.3,.9,N.y));
        vec3 amb=mix(vec3(.28,.29,.26),vec3(.62,.64,.57),N.y*.5+.5)*(.9+.2*smoothstep(0.,30.,p.y));
        vec3 o=col*(amb+lamps(p,N));
        gl_FragColor=vec4(haze(o,p),1.);
      }`});
  function skeletonMesh(k){
    const m=new THREE.Mesh(skGeo[k.pack||'side'],skMat);
    m.position.set(k.x,k.y,k.z);m.rotation.y=atan2(k.n.x,k.n.z);
    scene.add(m);return m;
  }
  // What a searched skeleton falls into: [size, frame point, colour]; each becomes a bone in the pile (the
  // skull its own small mesh, the rest instanced boxes, a little darker than the standing bones).
  const PB=[.76,.72,.6],PJ=[.6,.56,.46];
  const PILE=[['skull',P(.03,.575,.16)],[[.12,.03,.1],P(.03,.48,.2),PB],[[.24,.08,.15],P(0,.07,.2),PB],
    [[.05,.05,.05],P(0,.2,.13),PJ],[[.05,.05,.05],P(0,.3,.11),PJ],[[.05,.05,.05],P(0,.4,.09),PJ],
    [[.22,.022,.022],P(0,.25,.2),PB],[[.2,.022,.022],P(0,.31,.2),PB],[[.18,.022,.022],P(0,.36,.2),PB],[[.16,.022,.022],P(0,.41,.2),PB],
    [[.04,.04,.3],P(-.11,.16,.37),PB],[[.04,.04,.3],P(.1,.06,.39),PB],[[.035,.035,.26],P(-.15,.14,.58),PB],[[.035,.035,.26],P(.14,.05,.64),PB],
    [[.035,.035,.22],P(-.2,.33,.15),PB],[[.035,.035,.22],P(.19,.33,.14),PB],[[.03,.03,.2],P(-.21,.13,.3),PB],[[.03,.03,.2],P(.15,.2,.27),PB],
    [[.16,.02,.13],P(.1,.37,.2),RAG],[[.26,.12,.22],'pack',PACK],[[.28,.07,.07],'roll',RAG2]];
  const skulls=level.loot.skeletons.map(()=>{const m=new THREE.Mesh(skullGeo,skMat);m.visible=false;scene.add(m);return m;});

  // ---------- shards, bones, dust ----------
  const pieceMat=new THREE.ShaderMaterial({uniforms:look.U,
    vertexShader:`varying vec3 p,nrm,col;
      void main(){
        mat4 m=modelMatrix;
        #ifdef USE_INSTANCING
        m=m*instanceMatrix;
        #endif
        col=vec3(1.);
        #ifdef USE_INSTANCING_COLOR
        col=instanceColor;
        #endif
        vec4 w=m*vec4(position,1.);p=w.xyz;nrm=mat3(m)*normal;gl_Position=projectionMatrix*viewMatrix*w;
      }`,
    fragmentShader:look.common+look.lightsGLSL+`
      varying vec3 p,nrm,col;
      void main(){
        vec3 N=normalize(nrm);
        vec3 amb=mix(vec3(.28,.29,.26),vec3(.62,.64,.57),N.y*.5+.5);
        vec3 o=col*(amb+lamps(p,N));
        gl_FragColor=vec4(haze(o,p),1.);
      }`});
  const unit=new THREE.BoxGeometry(1,1,1);
  function pool(n){
    const m=new THREE.InstancedMesh(unit,pieceMat,n);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;
    const c=new THREE.Color(1,1,1),z=new THREE.Matrix4().makeScale(0,0,0);
    for(let i=0;i<n;i++){m.setColorAt(i,c);m.setMatrixAt(i,z);}
    scene.add(m);return m;
  }
  const SHARDS=192,BONES=level.loot.skeletons.length*PILE.length;
  const shardMesh=pool(SHARDS),boneMesh=pool(BONES);
  // A piece: p, v (m/s), r (Euler), w (spin, rad/s), size, life (s, Infinity: stays), sup: the support it is
  // kept on (null: free, it falls to whatever is below), rest: lying still, fade: shrinking away.
  const shards=[],bones=[],skullPieces=[];let shardAt=0;
  const tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion(),tmpE=new THREE.Euler(),tmpS=new V(),tmpP=new V(),tmpC=new THREE.Color();
  function piece(list,mesh,idx,at,v,size,col,life,sup){
    const q={idx,p:new V(at.x,at.y,at.z),v:new V(v.x,v.y,v.z),r:new THREE.Euler(random()*6,random()*6,random()*6),
      w:new V(random()*14-7,random()*14-7,random()*14-7),size:new V(...size),life,age:0,sup,rest:false};
    mesh.setColorAt(idx,tmpC.setRGB(col[0],col[1],col[2]));mesh.instanceColor.needsUpdate=true;
    list.push(q);return q;
  }
  function groundUnder(q){
    const u=q.sup;
    if(u&&q.p.x>=u.x0&&q.p.x<=u.x1&&q.p.z>=u.z0&&q.p.z<=u.z1&&q.p.y>=u.y-.05)return u.y;
    const f=level.floorAt(q.p.x,q.p.z,q.p.y+.05,0);
    return f>-1e3?f:0;
  }
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function stepPiece(q,dt,keep){
    q.age+=dt;
    if(q.rest){const k=Math.exp(-18*dt);q.r.x=q.tx+(q.r.x-q.tx)*k;q.r.z=q.tz+(q.r.z-q.tz)*k;return;}
    q.v.y-=20.5*dt;
    q.p.addScaledVector(q.v,dt);
    q.r.x+=q.w.x*dt;q.r.y+=q.w.y*dt;q.r.z+=q.w.z*dt;
    const W=level.W-.04;
    q.p.x=max(-W,min(W,q.p.x));q.p.z=max(-W,min(W,q.p.z));
    if(keep&&q.sup){const u=q.sup;q.p.x=max(u.x0+.05,min(u.x1-.05,q.p.x));q.p.z=max(u.z0+.05,min(u.z1-.05,q.p.z));}
    const g=groundUnder(q),half=q.size.y*.5;
    if(q.p.y-half<=g&&q.v.y<0){
      q.p.y=g+half;
      if(-q.v.y<1.2){
        // it comes to rest lying flat (settling over a few frames), keeping its turn about the vertical
        q.v.set(0,0,0);q.w.set(0,0,0);q.rest=true;q.r.x=wrap(q.r.x);q.r.z=wrap(q.r.z);q.p.y=g+half;
        q.tx=(random()-.5)*.25;q.tz=(random()-.5)*.25;
      }else{q.v.y=-q.v.y*.3;q.v.x*=.5;q.v.z*=.5;q.w.multiplyScalar(.5);}
    }
  }
  function writePiece(mesh,q,k=1){
    tmpQ.setFromEuler(q.r);tmpS.copy(q.size).multiplyScalar(k);
    mesh.setMatrixAt(q.idx,tmpM.compose(q.p,tmpQ,tmpS));
  }
  const zero=new THREE.Matrix4().makeScale(0,0,0);
  // Dust: pooled points thrown up and out, spreading and fading over about a second.
  const DN=120,dpos=new Float32Array(DN*3),dlook=new Float32Array(DN*2).fill(1),dcol=new Float32Array(DN*3);
  const dust=Array.from({length:DN},()=>({p:new V(),v:new V(),age:1,life:1,seed:0}));
  const dg=new THREE.BufferGeometry();
  dg.setAttribute('position',new THREE.BufferAttribute(dpos,3));dg.setAttribute('look',new THREE.BufferAttribute(dlook,2));dg.setAttribute('tint',new THREE.BufferAttribute(dcol,3));
  const dustPoints=new THREE.Points(dg,new THREE.ShaderMaterial({
    uniforms:{pixelScale:shaders.uniforms.pixelScale},transparent:true,depthWrite:false,
    vertexShader:`attribute vec2 look;attribute vec3 tint;uniform float pixelScale;varying float a,s;varying vec3 c;
      void main(){
        a=look.x;s=look.y;c=tint;
        vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
        float size=a<1.?mix(.03,.16,pow(a,.5))*(.7+.6*s):0.;
        gl_PointSize=size*projectionMatrix[1][1]*pixelScale/.038/max(.05,-v.z);
      }`,
    fragmentShader:`varying float a,s;varying vec3 c;
      void main(){
        vec2 u=gl_PointCoord-.5;float d=length(u)*2.;
        if(d>.86+.1*sin(atan(u.y,u.x)*3.+s*30.))discard;
        gl_FragColor=vec4(c*(1.-.25*d),(1.-smoothstep(.1,1.,a))*.55);
      }`}));
  dustPoints.frustumCulled=false;scene.add(dustPoints);
  let dustAt=0;
  function puff(at,n,col,spread=1){
    for(let i=0;i<n;i++){
      const q=dust[dustAt];dustAt=(dustAt+1)%DN;
      const a=random()*PI*2,sp=(.3+random()*.9)*spread;
      q.p.set(at.x+(random()-.5)*.15,at.y+random()*.15,at.z+(random()-.5)*.15);
      q.v.set(cos(a)*sp,.25+random()*.7,sin(a)*sp);
      q.age=0;q.life=.7+random()*.7;q.seed=random();
      const j=dustAt===0?DN-1:dustAt-1,k=.9+random()*.2;dcol[j*3]=col[0]*k;dcol[j*3+1]=col[1]*k;dcol[j*3+2]=col[2]*k;
    }
    dg.attributes.tint.needsUpdate=true;
  }

  // ---------- the dropped items: the old pickups' meshes ----------
  const itemLook=type=>type==='rope'?level.art&&level.art.coil:type==='sack'?D.sack&&D.sack.look:type==='chalk'?D.chalk&&D.chalk.look:null;
  function itemMesh(it){
    const lk=itemLook(it.type);if(!lk)return;
    const m=new THREE.Mesh(lk.geo,lk.mat);m.scale.setScalar(lk.scale||1);it.dy=lk.dy||0;
    m.rotation.y=it.spin;m.position.set(it.x,it.y+it.dy,it.z);scene.add(m);it.mesh=m;
  }
  function hideItem(it){if(it.mesh){scene.remove(it.mesh);it.mesh=null;}}
  const fallers=[];
  function fallItem(it){if(it.mesh)fallers.push({m:it.mesh,v:new V((random()-.5)*.6,0,(random()-.5)*.6),w:new V(random()*4-2,random()*4-2,random()*4-2),it,kind:'item',fade:-1});it.mesh=null;}
  function fallBottle(b){
    const m=bottleMeshes[b.i];if(!m||!m.visible)return;
    fallers.push({m,v:new V((random()-.5)*.8,0,(random()-.5)*.8),w:new V(random()*6-3,random()*2-1,random()*6-3),b,kind:'bottle',fade:-1});
  }

  // ---------- events ----------
  const DUST_B=[.78,.7,.58],DUST_S=[.7,.67,.6];
  // A bottle smashed: the mesh goes, a burst of shards in its clay (some dusty, some mossy) and dust.
  function shatter(b,byLoop,at){
    const m=bottleMeshes[b.i];if(m)m.visible=false;
    const c=at||{x:b.x,y:b.y+b.h*.45,z:b.z},t=TINTS[b.tint%TINTS.length];
    for(let i=0;i<16;i++){
      const idx=shardAt;shardAt=(shardAt+1)%SHARDS;
      const old=shards.findIndex(q=>q.idx===idx);if(old>=0)shards.splice(old,1);
      const a=random()*PI*2,sp=.8+random()*1.8,s=.025+random()*.05*b.s;
      const col=i%5===0?[.7,.66,.58]:b.moss>.3&&i%4===1?[.3,.43,.17]:[t.x*(.6+random()*.4),t.y*(.6+random()*.4),t.z*(.6+random()*.4)];
      piece(shards,shardMesh,idx,{x:c.x+cos(a)*b.r*.6,y:c.y+(random()-.3)*b.h*.6,z:c.z+sin(a)*b.r*.6},
        {x:cos(a)*sp,y:.8+random()*2.2,z:sin(a)*sp},[s*(1+random()),s*.45,s*(1+random())],col,1.3+random()*.9,b.sup);
    }
    puff(c,byLoop?18:26,DUST_B,1);
  }
  // A skeleton searched (or lost with its peg): the mesh goes and its bones scatter into a pile on its
  // support (lost: they fall free and fade).
  const skMeshes=[];
  function scatter(k,lost){
    const m=skMeshes[k.i];if(m)m.visible=false;
    const base=k.i*PILE.length,ang=atan2(k.n.x,k.n.z);
    for(let j=0;j<PILE.length;j++){
      const [size,spot,col]=PILE[j],pk=L.SK_PACK[k.pack||'side'],at=spot==='pack'?[pk.x,pk.y-.03,pk.z]:spot==='roll'?[pk.x,pk.y+.17,pk.z]:spot;
      const w=L.toWorld(k.n,{x:at[0],y:at[1],z:at[2]}),isSkull=size==='skull';
      const list=isSkull?skullPieces:bones;
      const old=list.findIndex(q=>q.idx===base+j);if(old>=0)list.splice(old,1);
      const out=.4+random()*1.1,side=(random()-.5)*2;
      const v={x:k.n.x*out+k.n.z*side,y:lost?random():.8+random()*1.2,z:k.n.z*out-k.n.x*side};
      const q=isSkull?{idx:base+j,p:new V(),v:new V(),r:new THREE.Euler(),w:new V(),size:new V(.155,.14,.17),life:lost?3+random():Infinity,age:0,sup:lost?null:k.sup,rest:false,mesh:skulls[k.i]}
        :piece(bones,boneMesh,base+j,{x:0,y:0,z:0},{x:0,y:0,z:0},size,col,lost?3+random():Infinity,lost?null:k.sup);
      q.p.set(k.x+w.x,k.y+w.y,k.z+w.z);q.v.set(v.x,v.y,v.z);
      q.r.set((random()-.5)*.6,ang+(random()-.5)*1.6,(random()-.5)*.6);q.w.set((random()-.5)*9,(random()-.5)*5,(random()-.5)*9);q.keep=!lost;
      if(isSkull){q.w.multiplyScalar(.5);q.mesh.visible=true;q.mesh.scale.setScalar(1);skullPieces.push(q);}
    }
    puff({x:k.x,y:k.y+.3,z:k.z},lost?10:30,DUST_S,.9);
  }
  function step(dt){
    for(let i=shards.length-1;i>=0;i--){const q=shards[i];stepPiece(q,dt,false);if(q.age>=q.life){shardMesh.setMatrixAt(q.idx,zero);shards.splice(i,1);}}
    for(let i=bones.length-1;i>=0;i--){const q=bones[i];stepPiece(q,dt,q.keep);if(q.age>=q.life){boneMesh.setMatrixAt(q.idx,zero);bones.splice(i,1);}}
    for(let i=skullPieces.length-1;i>=0;i--){const q=skullPieces[i];stepPiece(q,dt,q.keep);if(q.age>=q.life){q.mesh.visible=false;skullPieces.splice(i,1);}}
    for(let i=0;i<DN;i++){
      const q=dust[i];
      if(q.age<q.life){q.age+=dt;q.v.multiplyScalar(Math.exp(-3*dt));q.v.y+=.1*dt;q.p.addScaledVector(q.v,dt);}
    }
    for(let i=fallers.length-1;i>=0;i--){
      const f=fallers[i],m=f.m;
      if(f.fade>=0){f.fade+=dt;m.scale.multiplyScalar(Math.exp(-6*dt));if(f.fade>.6){scene.remove(m);fallers.splice(i,1);}continue;}
      f.v.y-=20.5*dt;m.position.addScaledVector(f.v,dt);m.rotation.x+=f.w.x*dt;m.rotation.y+=f.w.y*dt;m.rotation.z+=f.w.z*dt;
      const g=level.floorAt(m.position.x,m.position.z,m.position.y+.05,0),gy=g>-1e3?g:0;
      if(m.position.y<=gy&&f.v.y<0){
        m.position.y=gy;
        if(f.kind==='bottle'){m.visible=false;fallers.splice(i,1);shatter(f.b,false,{x:m.position.x,y:gy+.1,z:m.position.z});if(typeof audio!=='undefined'&&audio.bottleSmash)audio.bottleSmash(2);}
        else f.fade=0;
      }
    }
  }
  // Before each frame: the dropped items' meshes and the pooled bits.
  function draw(){
    for(const q of shards)writePiece(shardMesh,q,q.life-q.age<.45?max(0,(q.life-q.age)/.45):1);
    for(const q of bones)writePiece(boneMesh,q,q.life-q.age<.6?max(0,(q.life-q.age)/.6):1);
    for(const q of skullPieces){q.mesh.position.copy(q.p);q.mesh.rotation.copy(q.r);q.mesh.scale.setScalar(q.life-q.age<.6?max(0,(q.life-q.age)/.6):1);}
    shardMesh.instanceMatrix.needsUpdate=true;boneMesh.instanceMatrix.needsUpdate=true;
    for(let i=0;i<DN;i++){const q=dust[i];dpos[i*3]=q.p.x;dpos[i*3+1]=q.p.y;dpos[i*3+2]=q.p.z;dlook[i*2]=q.age<q.life?q.age/q.life:1;dlook[i*2+1]=q.seed;}
    dg.attributes.position.needsUpdate=true;dg.attributes.look.needsUpdate=true;
  }
  function clear(){
    for(const q of shards)shardMesh.setMatrixAt(q.idx,zero);for(const q of bones)boneMesh.setMatrixAt(q.idx,zero);
    shards.length=bones.length=0;
    for(const q of skullPieces)q.mesh.visible=false;skullPieces.length=0;shardMesh.instanceMatrix.needsUpdate=boneMesh.instanceMatrix.needsUpdate=true;
    for(const q of dust)q.age=q.life=1;
    for(const f of fallers)if(f.kind==='item')scene.remove(f.m);
    fallers.length=0;
    bottleMeshes.forEach((m,i)=>{const b=level.loot.bottles[i];m.visible=true;m.position.set(b.x,b.y,b.z);m.rotation.set(0,b.yaw,0);m.scale.setScalar(b.s);});
    skMeshes.forEach(m=>{m.visible=true;});
  }
  level.loot.bottles.forEach(b=>bottleMeshes.push(bottleMesh(b)));
  level.loot.skeletons.forEach(k=>skMeshes.push(skeletonMesh(k)));
  const art={itemMesh,hideItem,fallItem,fallBottle,shatter,scatter,step,draw,clear,bottleMeshes,skMeshes,shardMesh,boneMesh,dustPoints};
  return art;
}
