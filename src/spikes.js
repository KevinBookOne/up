'use strict';
// THE WALL THAT STABS: patches on the rock with spikes behind them. Whatever touches one (your pick, a creature, a round) makes it
// rattle; then the spikes shoot out, stab who hangs before them and tear the picks out; then they slide back and wait.
// Four looks: 'trap', 'vines', 'burrs', 'canes' (spikes-art.js). A patch is one of level.tiles, as the crumbling stones are (climb.js).
// spikeRules: times, shape, whom it meets (pure, Node-tested); spikeWalls: what is seen, heard and hurt of them in a room.
const spikeRules=(()=>{
  const {min,max,hypot,abs,sin,cos,exp,PI}=Math;
  const LOOKS=['trap','vines','burrs','canes'];
  // WARN: it rattles so long, OUT: the spikes stay out, BACK: until they are in again, REST: until it can be woken again; SHOOT: from in to out (s).
  // QUICK: so long only if a creature woke it: they are over it before WARN is up.
  const WARN=.7,QUICK=.3,OUT=1,BACK=.4,REST=.25,SHOOT=.05;
  // A, B: half as wide, half as high as a patch is (m). REACH: they stab whose middle line is nearer to the rock than this, EDGE: also so
  // far beside the patch (m); ARM, ASIDE: the same for who still holds on to it. HURT: of your health (healthRules.FULL). PUSH: off the wall, LIFT: up (m/s): a click still catches the wall.
  const A=.66,B=.86,REACH=.9,EDGE=.1,ARM=1.6,ASIDE=.4,HURT=25,PUSH=1.2,LIFT=1.6;
  // A patch round c ([x,y,z] on the rock, n: the way out of it there). size: times A and B; mirror: which way round it is drawn.
  function patch({c,n,look,size=1,seed=1,rock=null,normal=null}){
    const h=hypot(n[0],n[2])||1,U=[n[2]/h,0,-n[0]/h],W=[n[1]*U[2]-n[2]*U[1],n[2]*U[0]-n[0]*U[2],n[0]*U[1]-n[1]*U[0]];
    return {spikes:true,look,c,N:n,U,W,a:A*size,b:B*size,size,seed,rock,normal,n:{x:n[0]/h,z:n[2]/h},state:'whole',t:0,hit:false,
      // A point on it: k: 0 its middle .. 1 its rim, at angle g; about on the rock.
      spot(k,g){const u=k*A*size*cos(g),v=k*B*size*sin(g);return {x:c[0]+U[0]*u+W[0]*v+n[0]*.04,y:c[1]+U[1]*u+W[1]*v+n[1]*.04,z:c[2]+U[2]*u+W[2]*v+n[2]*.04};}};
  }
  // Where (x,y,z) is from the patch's middle: to its side, up it, off the rock.
  const from=(q,x,y,z)=>{const d=[x-q.c[0],y-q.c[1],z-q.c[2]],dot=a=>a[0]*d[0]+a[1]*d[1]+a[2]*d[2];return [dot(q.U),dot(q.W),dot(q.N)];};
  const inside=(q,u,v,m=0)=>abs(u/(q.a+m))**3+abs(v/(q.b+m))**3<=1;
  // Whether a point on the rock is on the patch (which bends with the rock).
  const has=(q,x,y,z)=>{const [u,v,w]=from(q,x,y,z);return abs(w)<.4&&inside(q,u,v);};
  // Whether a body with its feet at p is before it, near enough: its feet, its middle, its head. held: a pick of its is in the patch.
  const meets=(q,p,held=false)=>[.25,.95,1.6].some(h=>{const [u,v,w]=from(q,p.x,p.y+h,p.z);return w>-.3&&w<(held?ARM:REACH)&&inside(q,u,v,held?ASIDE:EDGE);});
  const touch=q=>{if(q.state!=='whole')return false;q.state='rattle';q.t=0;q.hit=false;return true;};
  // One step: 'stab' as the spikes come, 'back' as they go, 'rest' as they are in, else null.
  function tick(q,dt){
    if(q.state==='whole')return null;q.t+=dt;
    const next=(s,e)=>{q.state=s;q.t=0;return e;};
    if(q.state==='rattle'&&q.t>=WARN-1e-9)return next('out','stab');
    if(q.state==='out'&&q.t>=OUT-1e-9)return next('back','back');
    if(q.state==='back'&&q.t>=BACK-1e-9)return next('rest','rest');
    if(q.state==='rest'&&q.t>=REST-1e-9)return next('whole',null);
    return null;
  }
  // How far out the spikes are: 0..1, a little over it as they shoot. They twitch while it rattles, more and more.
  function out(q){
    const t=q.t;
    if(q.state==='rattle')return (.03+.09*t/WARN)*(.5+.5*sin(t*71))*(.6+.4*sin(t*23));
    if(q.state==='out')return t<SHOOT?t/SHOOT*1.1:1+.1*exp(-(t-SHOOT)*16)*cos((t-SHOOT)*60);
    if(q.state==='back'){const k=t/BACK;return 1-k*k*(3-2*k);}
    return 0;
  }
  // What a pick meets on it: a hold, or spikes that are out.
  const kind=q=>q.state==='out'?'spikes':'spike';
  return {LOOKS,WARN,QUICK,OUT,BACK,REST,SHOOT,A,B,REACH,EDGE,ARM,ASIDE,HURT,PUSH,LIFT,patch,from,has,meets,touch,tick,out,kind};
})();
// Puts patches into a level: they join its tiles, its surface tells of them. l: [{f, y, look, size}]: at bearing f, height y (level.wallAt).
function spikePatches(level,l){
  const R=spikeRules,first=level.tiles.length,surface=level.surface;
  level.spikes=l.map((o,i)=>{const w=level.wallAt(o.f,o.y);return R.patch({c:[w.x,w.y,w.z],n:w.n,look:o.look,size:o.size||1,seed:i*37+11,rock:level.rock,normal:level.normal});});
  level.tiles=[...level.tiles,...level.spikes];
  level.surface=(p,n)=>{const i=level.spikes.findIndex(q=>R.has(q,p.x,p.y,p.z));return i<0?surface(p,n):{kind:R.kind(level.spikes[i]),tile:first+i,lean:n.y<level.LEANS};};
  return level.spikes;
}

// ---------- the browser side ----------
// o: {pack: the room's creatures (foePack) or null, fx: climbFx's, jolt(k): shakes the view}. on(event,{tile}): from climbSystem ('rattle',
// 'stab', 'back', 'stabbed'); update(dt) each step, view() each frame; prod(x,y,z): something hit the rock there.
function spikeWalls(scene,p,fight,level,o={}){
  const R=spikeRules,V=THREE.Vector3,{sin,cos,min,max,hypot,random,PI}=Math,list=level.spikes,art=spikeArt(scene,level.look,list),stats={stabs:0,kills:0};
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  function heard(what,q){const x=q.c[0]-p.x,y=q.c[1]-p.y-1.2,z=q.c[2]-p.z,d=hypot(x,y,z);say('spikes',what,q.look,min(1,1.6/(1+d*.4)),max(-1,min(1,(x*cos(p.yaw)-z*sin(p.yaw))/(d+.5))));}
  const spray=(q,n,k)=>{if(!o.fx)return;for(let i=0;i<n;i++){const s=q.spot(random(),random()*2*PI);o.fx.chips(s,q.n,1,k);if(i%4===0)o.fx.dust(s,q.n,1);}};
  // Where nothing takes your health (the test rooms): only the red edge.
  let edge=null,red=0;
  function hurt(){
    if(level.hurt)return level.hurt(R.HURT,'spikes');
    if(!edge){edge=document.createElement('div');edge.id='spikeEdge';edge.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,transparent 42%,#4a0406d0 88%,#2a0203f0)';document.body.appendChild(edge);}
    red=1;say('hurt',.7);
  }
  function on(e,d){
    const q=level.tiles[d.tile];if(!q||!q.spikes)return;
    if(e==='rattle'){heard('rattle',q);spray(q,7,{speed:.5});}
    else if(e==='stab'){heard('stab',q);spray(q,16,{speed:1.8});if(R.meets(q,p,true)&&o.jolt)o.jolt(1.2);}
    else if(e==='back')heard('back',q);
    else if(e==='stabbed'){
      stats.stabs++;heard('hit',q);if(o.jolt)o.jolt(2.6);
      const a=p.yaw;fight.spark(new V(p.x-sin(a)*.5,p.y+1.35,p.z-cos(a)*.5),'flesh',20);hurt();
    }
  }
  const wake=i=>{if(R.touch(level.tiles[i]))on('rattle',{tile:i});},first=level.tiles.length-list.length;
  function prod(x,y,z){list.forEach((q,i)=>{if(R.has(q,x,y,z))wake(first+i);});}
  function update(dt){
    // The creatures: they wake it as you do, and die of it.
    if(o.pack)list.forEach((q,i)=>{
      if(q.state!=='whole'&&q.state!=='out')return;
      for(const c of o.pack.list){
        if(!['aggro','crouch','warn'].includes(c.st)||c.air||!R.has(q,...c.pos))continue;
        if(q.state==='whole'){wake(first+i);q.t=R.WARN-R.QUICK;break;}
        if(o.pack.kill(c,[q.N[0]*3,1.5,q.N[2]*3])){stats.kills++;heard('hit',q);}
      }
    });
    if(red>0&&edge){red=max(0,red-dt/.45);edge.style.opacity=(red*red*.95).toFixed(2);}
  }
  return {on,update,view:art.draw,prod,art,stats,list};
}
