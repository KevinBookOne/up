'use strict';
// LEVEL 1 · THE THROAT: THE GATE's fight (throat.js has the rules, throat-play.js calls this). E at the plinth pulls
// the lever: the great door grinds up over 60 s (throatRules.doorH) while pale webbed walkers (creature.js, limbs.js:
// their legs can be shot off) come out of three holes in waves. One that reaches you leaps onto your face (latch.js's
// cover); shake it off (mouse, Space); three on you and you are done. The handgun's hits come here (combat's
// setTargets); the turret, the freeze grenade and the crystal's shock work on them too. Open: a shock lays them all out.
// api: {cover, die(why), hint(text,key), clock()}.
function throatGate(scene,p,fight,level,api){
  const T=throatRules,G=T.GATE,L=limbRules,V=THREE.Vector3,{hypot,random,min,max,sin,cos,PI,atan2,abs}=Math;
  const GY=G.y,height=()=>GY;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const shadowMat=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.35,depthWrite:false});
  const shadowGeo=new THREE.CircleGeometry(.75,20).rotateX(-PI/2);
  const pool=[];
  const state={t:null,spawned:0,killed:0,legs:0,latched:0,queue:[],open:false,shockAt:-1,active:false};
  // ---------- the door and the lever ----------
  const part=(name,geos,color,metal=.2,rough=.8)=>{
    const positions=[],normals=[],indices=[];
    for(const q of geos){const b=positions.length/3;positions.push(...q.attributes.position.array);normals.push(...q.attributes.normal.array);for(const i of q.index.array)indices.push(b+i);q.dispose();}
    return buildPart({name,positions,normals,indices,color,emissive:0,metalness:metal,roughness:rough},{value:0},false);
  };
  const boxG=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
  const D=G.door,DW=D.x*2,DH=D.h,dz=(D.z0+D.z1)/2;
  const door=new THREE.Group();
  {
    const slabs=[];for(let i=0;i<4;i++)slabs.push(boxG(DW-.06,DH/4-.05,1,0,DH/8+i*DH/4,0));
    const bands=[];for(let i=1;i<4;i++)bands.push(boxG(DW+.02,.14,1.1,0,i*DH/4,0));
    const studs=[];for(let i=0;i<4;i++)for(const x of [-2,-.7,.7,2])studs.push(boxG(.18,.18,1.16,x,DH/8+i*DH/4,0));
    door.add(part('gateDoor',slabs,0x4a4540,.05,.95),part('gateBands',bands,0x2a2622,.6,.5),part('gateStuds',studs,0x5a5048,.7,.45));
  }
  door.position.set(0,GY,dz);scene.add(door);
  const solid=level.solids[level.doorSolid];
  const lever=new THREE.Group(),handle=new THREE.Group();
  handle.add(part('leverRod',[boxG(.08,.9,.08,0,.45,0)],0x3b3630,.6,.5),part('leverGrip',[boxG(.3,.12,.12,0,.9,0)],0x6b2a1a,.1,.7));
  handle.rotation.x=-.7;lever.add(handle);lever.position.set(G.plinth.x,GY+1.05,G.plinth.z);scene.add(lever);
  const glow=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);
    g.addColorStop(0,'rgba(255,190,110,.8)');g.addColorStop(.4,'rgba(255,150,80,.25)');g.addColorStop(1,'rgba(255,150,80,0)');x.fillStyle=g;x.fillRect(0,0,32,32);
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(1.4);return s;})();
  glow.position.set(G.plinth.x,GY+1.7,G.plinth.z);scene.add(glow);
  // The crack of light under the door as it creeps up.
  const crack=new THREE.Mesh(new THREE.PlaneGeometry(DW,1),new THREE.MeshBasicMaterial({color:0xbfe2ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
  crack.position.set(0,GY+.5,D.z1+.02);scene.add(crack);
  function setDoor(t){
    const h=T.doorH(t);solid.y0=GY+h;solid.y1=GY+h+DH;door.position.y=GY+h;
    crack.scale.y=max(.01,h);crack.position.y=GY+h/2;crack.material.opacity=h>0?.55:0;
  }

  // ---------- the walkers (limbs.js) ----------
  function make(){
    const wound={value:0},frost={value:0},model=flipper.build(buildPart,{flash:wound,frost});
    const view=limbView(model),shadow=new THREE.Mesh(shadowGeo,shadowMat);
    scene.add(model.group,shadow);model.group.visible=shadow.visible=false;
    const c={model,view,shadow,wound,frost,body:null,on:false,st:'off',bite:0,pose:null,hit:null,frozen:0,shockIn:null,x:0,z:0,dieIn:-1};
    Object.defineProperties(c,{parts:{get:()=>c.on&&c.pose?c.hit||(c.hit=L.parts(c.pose,height,1)):null}});
    pool.push(c);return c;
  }
  const hide=c=>{c.on=false;c.st='off';c.model.group.visible=c.shadow.visible=false;c.pose=null;c.hit=null;};
  function show(c){
    const pose=L.pose(c.body);
    c.model.place(pose,height,1);c.view.dress(pose,1);
    c.pose=pose;c.hit=null;
    c.shadow.position.set(pose.hub[0],GY+.02,pose.hub[2]);
    c.x=pose.hub[0];c.z=pose.hub[2];
  }
  function spawn(hole){
    const h=G.holes[hole],at=[h.mouth[0]-h.dir[0]*1.6,h.mouth[1]-h.dir[1]*1.6];
    const c=pool.find(c=>!c.on&&c.st==='off')||make();
    const w=flipper.walker(at,atan2(-h.dir[0],-h.dir[1]),{rand:random,wait:.1+random()*.3,side:random()<.5?1:-1});
    Object.assign(c,{body:L.body(w),on:true,st:'walk',bite:0,frozen:0,shockIn:null,dieIn:-1});
    c.model.group.visible=c.shadow.visible=true;c.wound.value=0;c.frost.value=0;
    show(c);state.spawned++;say('chitter');
  }
  // Where they may walk: the arena (short of its walls, the corner stones and the plinth) or a hole's tunnel; not in
  // the crystal's bubble; never onto the player.
  function walkable(x,z){
    const inArena=abs(x)<G.x-.5&&z<G.z0-.5&&z>G.z1+.5&&!(abs(x-G.plinth.x)<1&&abs(z-G.plinth.z)<1)
      &&!(abs(x)>G.x-2.6&&(z>G.z0-2.6||z<G.z1+2.6));
    let ok=inArena;
    if(!ok)for(const h of G.holes){const s=(x-h.mouth[0])*h.dir[0]+(z-h.mouth[1])*h.dir[1],w=abs((x-h.mouth[0])*h.dir[1]-(z-h.mouth[1])*h.dir[0]);if(s>-2.3&&s<.6&&w<.95)ok=true;}
    if(!ok)return false;
    const cr=game&&game.crystal&&game.crystal.bubble;
    if(cr&&hypot(x-cr.c[0],z-cr.c[2])<cr.r+.3)return false;
    return true;
  }
  const alive=()=>pool.filter(c=>c.on);
  // Where a walker heads: at you, or round the plinth's nearer side when the plinth stands between.
  function aimFor(c){
    const px=G.plinth.x,pz=G.plinth.z,R=1.9;
    const between=(c.z-pz)*(p.z-pz)<0&&abs(c.x-px)<R&&abs(p.x-px)<R+1;
    if(!between)return [p.x,p.z];
    const s=(c.x-px)||(p.x-px)||1;
    return [px+(s>0?R:-R),pz];
  }
  // ---------- hits: the handgun (setTargets), the turret and grenades (the fight's own calls, redirected here) ----------
  function rayHit(o,d){
    let best=null;
    for(const c of pool){
      if(!c.on||c.st!=='walk'||!c.parts)continue;
      const h=L.rayHit(c.parts,o,d);
      if(h&&(!best||h.dist<best.dist))best={dist:h.dist,c,part:h.part};
    }
    return best;
  }
  function kill(c,quiet){
    fight.spark(c.model.group.position.clone(),'flesh',38);hide(c);state.killed++;
    if(!quiet)say('hit');
  }
  function shoot(hit,point){
    const c=hit.c,r=L.shoot(c.body,hit.part);
    if(r.kind==='none')return false;
    c.wound.value=1;say('hit');
    if(r.kind==='leg'){if(fight.debris)fight.debris.detach(c.model,r.leg);say('legSnap');fight.spark(c.model.group.position,'flesh',22);state.legs++;}
    else kill(c,true);
    return r.kind==='dead';
  }
  fight.setTargets({rayHit,shoot});
  // The turret asks fight.enemyTarget / hitScan / damageEnemy; the grenade fight.freezeAt: in the arena these answer
  // for the walkers (outside it the fight's own answers stand).
  const own={enemyTarget:fight.enemyTarget,hitScan:fight.hitScan,damageEnemy:fight.damageEnemy,freezeAt:fight.freezeAt};
  const tPos=new V();
  fight.enemyTarget=()=>{
    if(!state.active)return own.enemyTarget();
    const tr=game&&game.turret&&game.turret.state;let best=null,bd=Infinity;
    const ox=tr?tr.x:p.x,oz=tr?tr.z:p.z;
    for(const c of pool)if(c.on&&c.st==='walk'&&L.paralysed(c.body)===false){const d=hypot(c.x-ox,c.z-oz);if(d<bd){bd=d;best=c;}}
    return best?tPos.set(best.x,GY+.55,best.z):null;
  };
  fight.hitScan=(ray,maxDist)=>{
    const r=own.hitScan(ray,maxDist);
    return state.active&&r.what==='target'?Object.assign(r,{what:'enemy',hitT:r.part}):r;
  };
  fight.damageEnemy=(point,quiet,part)=>{
    if(!state.active)return own.damageEnemy(point,quiet,part);
    let best=null,bd=Infinity;
    for(const c of pool)if(c.on&&c.st==='walk'){const d=hypot(c.x-point.x,c.z-point.z);if(d<bd){bd=d;best=c;}}
    if(!best||bd>2)return false;
    const P=best.parts;let pt=part;
    if(pt===undefined||pt==='burn'){pt=P?L.nearestPart(P,point.toArray()):'core';if(pt!=='core'&&!best.body.legs[pt])pt='core';}
    return shoot({c:best,part:pt},point);
  };
  fight.freezeAt=(point,radius)=>{
    if(!state.active)return own.freezeAt(point,radius);
    let n=0;
    for(const c of pool)if(c.on&&c.st==='walk'&&hypot(c.x-point.x,c.z-point.z)<=radius+.5){c.frozen=4;c.frost.value=1;n++;}
    return n;
  };
  // The crystal's shock wave: each walker in reach lies paralysed when its front gets there.
  addEventListener('crystal-shock',e=>{
    if(!state.active)return;const o=e.detail.c;
    for(const c of pool){if(!c.on||c.st!=='walk')continue;const t=crystalRules.shockReach(hypot(c.x-o[0],c.z-o[2]));if(t!==null)c.shockIn=t;}
  });
  // Shed off the face: it drops on its back a little way off.
  function shed(c){
    if(!c||!c.body||c.st!=='face')return;
    // Thrown off ahead of you, or to whichever side has floor (never left lying at your feet).
    const a0=p.yaw+(random()-.5)*1.2;let a=a0,x=p.x,z=p.z;
    find:for(const r of [1.6,1.2,2.2])for(const da of [0,.8,-.8,1.6,-1.6,2.4,-2.4,PI]){
      const b=a0+da,qx=p.x-sin(b)*r,qz=p.z-cos(b)*r;if(walkable(qx,qz)){a=b;x=qx;z=qz;break find;}}
    const w=flipper.walker([x,z],a,{rand:random,wait:.3,side:1});
    const had=c.body.legs.slice();c.body=L.body(w);
    for(let i=0;i<3;i++)if(!had[i])L.shoot(c.body,i);
    c.body.settle=null;c.on=true;c.st='walk';c.model.group.visible=c.shadow.visible=true;L.paralyse(c.body);c.bite=1;show(c);
  }

  // ---------- the step ----------
  function update(dt){
    if(!state.active)return;
    if(state.t!=null&&!state.open){
      const t0=state.t;state.t+=dt;
      for(const s of T.due(t0,state.t))state.queue.push(s.hole);
      if(state.queue.length&&alive().length<T.MAX_ALIVE)spawn(state.queue.shift());
      setDoor(state.t);
      if(T.doorOpen(state.t)){
        state.open=true;state.shockAt=0;say('crystalBurst');
        for(const c of pool)if(c.on){if(c.st==='walk'){L.paralyse(c.body);c.dieIn=2.5+random();}}
        api.cover.clear();
        fight.spark(new V(0,GY+1,G.door.z1+1),'ice',60);
        api.hint('THE DOOR IS OPEN · GO THROUGH','open');
      }
      handle.rotation.x+=(.7-handle.rotation.x)*min(1,dt*6);
    }
    if(state.shockAt>=0)state.shockAt+=dt;
    for(const c of pool){
      if(!c.on||c.st!=='walk')continue;
      c.wound.value=max(0,c.wound.value-dt*7);
      if(c.dieIn>=0&&(c.dieIn-=dt)<=0){kill(c,true);continue;}
      if(c.frozen>0){c.frozen-=dt;c.frost.value=max(0,c.frozen/4);if(c.frozen>0){show(c);continue;}}
      if(c.shockIn!=null&&(c.shockIn-=dt)<=0){c.shockIn=null;L.paralyse(c.body);}
      L.advance(c.body,dt,()=>{const [tx,tz]=aimFor(c),dx=tx-c.x,dz=tz-c.z,d=hypot(dx,dz)||1;return [dx/d,dz/d];},([x,z])=>walkable(x,z)&&hypot(x-p.x,z-p.z)>=.6);
      show(c);
      // Within reach and free to move: it leaps onto your face (not while you hang in the doorway or are dying).
      const jaw=!L.paralysed(c.body)?L.bite(L.count(c.body)):null;
      c.bite-=dt;
      if(jaw&&c.bite<=0&&abs(p.y-GY)<1.2&&hypot(p.x-c.x,p.z-c.z)<jaw.range&&!api.dying()){
        c.st='face';c.model.group.visible=c.shadow.visible=false;c.on=false;c.pose=null;
        api.cover.jumpOn('big',c);state.latched++;say('bite');
      }
    }
  }
  function key(code){
    if(code!=='KeyE'||!state.active||state.t!=null)return false;
    if(hypot(p.x-G.plinth.x,p.z-G.plinth.z)<2.2&&abs(p.y-GY)<.5){
      state.t=0;handle.rotation.x=.7;say('clank');say('rocketSeat');
      api.hint('HOLD OUT UNTIL THE DOOR IS OPEN · 1 GUN · F TURRET · G FREEZE','lever');
      return true;
    }
    return false;
  }
  const near=()=>state.active&&state.t==null&&hypot(p.x-G.plinth.x,p.z-G.plinth.z)<2.2&&abs(p.y-GY)<.5;
  function reset(){
    for(const c of pool)hide(c);
    Object.assign(state,{t:null,spawned:0,killed:0,legs:0,latched:0,queue:[],open:false,shockAt:-1});
    handle.rotation.x=-.7;setDoor(null);
  }
  function setActive(on){
    if(on===state.active)return;state.active=on;
    for(const c of pool)if(c.on){c.model.group.visible=c.shadow.visible=on;}
  }
  // Lamp pulse on the lever until pulled.
  function view(){glow.visible=state.t==null;glow.material.opacity=.6+.4*sin(performance.now()/300);}
  function stats(){return {t:state.t,door:T.doorH(state.t),open:state.open,alive:alive().length,queued:state.queue.length,spawned:state.spawned,killed:state.killed,legs:state.legs,latched:state.latched,active:state.active};}
  reset();
  return {update,key,reset,setActive,view,stats,state,pool,shed,near,rayHit};
}
