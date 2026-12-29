'use strict';
// Parts (Blender exports or code-built) use Three.js axes. firstPerson selects the weapon
// shading. frost tints the part toward ice.
function buildPart(part, flash, firstPerson, frost={value:0}){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(part.positions,3));
  geo.setAttribute('normal',new THREE.Float32BufferAttribute(part.normals,3));
  if(part.indices?.length)geo.setIndex(part.indices);
  const color=n=>new THREE.Color(n||0).convertLinearToSRGB();
  const material=new THREE.ShaderMaterial({
    uniforms:{
      base:{value:color(part.color)},lit:{value:color(part.emissive)},
      alloy:{value:part.metalness??.4},rough:{value:part.roughness??.4},
      flash, frost, tiles:shaders.uniforms.tiles, weapon:{value:firstPerson},
      // The level's light thrown up from below (lava in the Caldera) and its distance haze.
      bounce:shaders.uniforms.partBounce, haze:shaders.uniforms.partHaze
    },
    vertexShader:`
      varying vec3 n,v,pos;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        v=-eye.xyz;n=normalMatrix*normal;pos=position;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 n,v,pos;
      uniform vec3 base,lit,bounce,haze;
      uniform float alloy,rough,flash,frost;
      uniform bool weapon;
      uniform sampler2D tiles;
      void main(){
        vec3 N=normalize(n),V=normalize(v),R=reflect(-V,N);
        float edge=pow(1.-max(dot(V,N),0.),3.);
        float light=max(0.,dot(N,normalize(vec3(-.5,.85,.23))));
        float gloss=pow(max(0.,dot(R,normalize(vec3(-.33,.95,-.12)))),mix(58.,6.,rough));
        vec3 noise=texture2D(tiles,(pos.xy+vec2(.37,1.)*pos.z)*vec2(11.,2.)).rgb;
        vec3 col=base*(vec3(.40,.36,.42)+vec3(.72,.75,.85)*light);
        col+=vec3(.64,.71,.82)*(gloss+.3*edge)*(.35+alloy);
        float lower=smoothstep(.03,.8,-R.y);
        float hot=max(0.,dot(N,normalize(vec3(-.8,-.6,-.7))));
        // Lava bounce. On the first-person parts it follows alloy, so matte gloves and a dull
        // slide stay grey instead of turning pink.
        col+=bounce*(.15*edge+lower*.33*alloy+.25*hot)*(weapon ? .35+alloy : 1.);
        col*=weapon ? .71+.32*noise.r+.18*noise.g : .47+.72*noise.r+.18*noise.b;
        if(weapon){
          float wear=texture2D(tiles,(pos.xy+pos.z)*39.).g;
          col*=.82+.27*wear;
          col+=vec3(.45,.48,.50)*pow(max(0.,1.-abs(R.y-.48)),18.)*alloy;
          col+=vec3(.76,.22,.058)*pow(max(0.,1.-abs(R.x+.77)),15.)*alloy*.56;
        }
        col+=lit*.88;
        if(weapon)col+=flash*vec3(1.,.47,.13)*max(0.,-pos.z*1.85+.17)*(.45+light);
        else{
          col+=flash*vec3(.85,1.,.54);
          col=mix(col,haze,smoothstep(9.,33.,length(v))*.66);
        }
        col=mix(col,vec3(.55,.85,1.),frost*.75);
        gl_FragColor=vec4(col,1.);
      }`
  });
  const mesh=new THREE.Mesh(geo,material);
  mesh.name=part.name;
  return mesh;
}

function combatSystem(scene,camera,player,resetPlayer){
  const {min,max,cos,sin,hypot,random,PI}=Math, V=THREE.Vector3;
  const $=id=>document.getElementById(id);
  const layer=new THREE.Scene(),view=new THREE.PerspectiveCamera(55,1,.018,3);
  const flash={value:0},pistol=handgun.build(buildPart,flash),gun=pistol.group,motion=handgun.motion();
  const {MAG,COOL,RELOAD,STAGES}=handgun;
  // The magazine at the handgun's level (upgrades.js).
  const mag=()=>upgrades.ammo('gun',MAG);
  let cam={pitch:0,roll:0,y:0};
  // The flamethrower shares the layer; only the weapon in hand is shown. SWAP: seconds to change.
  const torch=flamer.build(buildPart),torchMotion=flamer.motion(),SWAP=.4,nozzle=new V();
  // The rocket launcher too; muzzle: its muzzle in camera space, where rockets leave from.
  const tube=launcher.build(buildPart),tubeMotion=launcher.motion(),muzzle=new V(.15,-.08,-.7);
  let launch=null;
  // The assault rifle (rifle.js); barrel, port: its muzzle and case port in camera space.
  const carbine=typeof rifler!=='undefined'?rifler.build(buildPart):null,carbineMotion=carbine&&rifler.motion(),barrel=new V(.12,-.1,-.8),port=new V(.15,-.1,-.5);
  let rifle=null;
  // The climbing pickaxe too, only in a level whose kit has it; pick: the pick system's click handler.
  const axe=pickaxe.build(buildPart),axeMotion=pickaxe.motion(),plant={at:new V(),n:new V(),up:new V()},camQ=new THREE.Quaternion();
  let pick=null;
  // The lasso rope too, only in a level whose kit has it; rope: the rope system (clicks, motion events).
  const ropeModel=lasso.build(buildPart),ropeMotion=lasso.motion(),ropeGrip=new V();
  let rope=null,gripSeen=false;
  // The glider cloth too, only in a level whose kit has it; glider: the glider system (button, motion events).
  const clothModel=canopy.build(buildPart),clothMotion=canopy.motion();
  let glider=null;
  // The counterweight sack's tying gesture and the sack on the loop (sack: the sack system).
  let sack=null,chalk=null,crystal=null;
  const FOV=Math.tan(35*PI/180)/Math.tan(27.5*PI/180);
  layer.add(gun,torch.group,tube.group,axe.group,axe.left,ropeModel.group,clothModel.group);
  if(carbine)layer.add(carbine.group);
  // A burst of luminous gas at the muzzle, visible even on slow frames.
  const flame=new THREE.Group();
  gun.add(flame);flame.position.fromArray(pistol.muzzle);
  for(let i=0;i<8;i++){
    const mesh=new THREE.Mesh(new THREE.ConeGeometry(i?.018:.035,i?.14:.24,6),
      new THREE.MeshBasicMaterial({color:i?0xff8220:0xffefd0,transparent:true,opacity:i?.72:1,blending:THREE.AdditiveBlending,depthWrite:false}));
    const a=i*PI*2/7,dir=new V(i?cos(a):0,i?sin(a):0,-1.2).normalize();
    mesh.quaternion.setFromUnitVectors(new V(0,1,0),dir);
    mesh.position.copy(dir).multiplyScalar(i?.066:.10);flame.add(mesh);
  }

  const wound={value:0},frost={value:0},creature=flipper.build(buildPart,{flash:wound,frost});
  // Legs that can be shot off (limbs.js): the look of a lost leg, and the legs falling away.
  const limbLook=limbView(creature),debris=limbDebris(scene,world.height);
  const model=creature.group;
  scene.add(model);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.98,1.74).rotateX(-PI*.5),
    new THREE.ShaderMaterial({transparent:true,depthWrite:false,
      vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 u;void main(){gl_FragColor=vec4(.035,.009,.018,.86*(1.-smoothstep(.05,.51,length(u-.5))));}`}));
  scene.add(shadow);

  const state={};
  // live: the level has the creature and a breakable egg. Without it (the temple walk-around) the egg
  // is only decoration, nothing spawns and nothing takes damage.
  // A level without an egg (world.egg null) keeps the model out of sight below it.
  const live=world.live,holes=world.holes,hasEgg=!!world.egg,eggAt=world.egg||{x:0,y:-100,z:0};
  // The weapons this level's kit allows, in key order, and the one in hand at the start.
  // A level may name the item in hand at the start (world.hand).
  const FIRST=world.hand&&kitRules.has(world.kit,world.hand)?world.hand:kitRules.first(world.kit);
  const enemy={},floor=world.height;
  const egg=new THREE.Group(),shellHit={value:0},eggFrost={value:0},maxHP=16;
  egg.position.set(eggAt.x,eggAt.y,eggAt.z);
  egg.rotation.y=PI-.22;
  for(const part of eggData.parts)egg.add(buildPart(part,shellHit,false,eggFrost));
  const rootShadow=shadow.clone();
  rootShadow.scale.set(1.84,1,1.84);
  rootShadow.position.copy(egg.position);rootShadow.position.y+=.13;
  scene.add(egg,rootShadow);
  const eggCenter=egg.position.clone().add(new V(0,1.06,0));
  const eggScale=new V(.825,1.12,.825);
  function eggDistance(ray){
    const a=ray.origin.clone().sub(eggCenter).divide(eggScale);
    const b=ray.direction.clone().divide(eggScale);
    const d=a.dot(b),q=b.dot(b),disc=d*d-q*(a.dot(a)-1);
    if(disc<0)return Infinity;
    const hit=(-d-Math.sqrt(disc))/q;
    return hit>0?hit:Infinity;
  }
  // Each mouth has a dark unlit opening; an ice sheet covers it while the hole is frozen.
  // Both take the same distance haze as the rock.
  const arch=new THREE.Shape().moveTo(-1.1,-.4).lineTo(1.1,-.4).lineTo(1.1,1).absarc(0,1,1.1,0,PI,false).lineTo(-1.1,-.4);
  const archGeo=new THREE.ShapeGeometry(arch,12);
  const flat=(color,opacity)=>new THREE.ShaderMaterial({transparent:opacity<1,depthWrite:opacity===1,
    uniforms:{color:{value:new THREE.Color(color).convertLinearToSRGB()},opacity:{value:opacity}},
    vertexShader:`varying float d;void main(){vec4 eye=modelViewMatrix*vec4(position,1.);d=length(eye.xyz);gl_Position=projectionMatrix*eye;}`,
    fragmentShader:`varying float d;uniform vec3 color;uniform float opacity;
      void main(){gl_FragColor=vec4(mix(color,vec3(.78,.13,.045),smoothstep(9.,33.,d)*.66),opacity);}`});
  const covers=holes.map(({mouth:[x,z],dir:[dx,dz]})=>{
    const place=(mesh,s)=>{mesh.position.set(x+dx*s,floor(x,z),z+dz*s);mesh.rotation.y=Math.atan2(dx,dz);scene.add(mesh);return mesh;};
    place(new THREE.Mesh(archGeo,flat(0,1)),-1.1);
    return place(new THREE.Mesh(archGeo,flat(0xbfeaff,.7)),.1);
  });
  // Each creature crawls out of a random unfrozen wall hole, starting just inside the mouth.
  // Returns false while every hole is frozen.
  function spawn(){
    if(!live){enemy.hp=0;enemy.respawn=Infinity;model.visible=shadow.visible=false;return false;}
    const open=holes.map((h,i)=>i).filter(i=>state.frozen.holes[i]<=0);
    if(!open.length)return false;
    const hole=open[Math.floor(random()*open.length)],{mouth:[mx,mz],dir:[dx,dz]}=holes[hole];
    let s=-.6;
    while(s<2&&!world.walkable(mx+dx*s,mz+dz*s))s+=.1;
    const heading=Math.atan2(-dx,-dz);
    // The hub starts over the first walkable point in the mouth; the rear foot is still in the hole.
    Object.assign(enemy,{w:flipper.walker([mx+dx*s,mz+dz*s],heading,{rand:random,wait:.62,side:random()<.5?1:-1}),
      clock:0,hole,hp:4,respawn:0,bite:1,lunge:false,fast:false});
    // body: its legs (limbs.js); hp is legs left + the core; legs and canClimb (the bubble's rule) are read by others.
    enemy.body=limbRules.body(enemy.w);enemy.legs=3;enemy.canClimb=true;
    model.visible=shadow.visible=true;
    state.frozen.enemy=frost.value=wound.value=0;show(enemy.body,.16);
    return true;
  }
  function reset(){
    egg.visible=rootShadow.visible=hasEgg;shellHit.value=eggFrost.value=0;
    for(const s of pool){s.mesh.visible=false;s.life=0;}
    for(const c of covers)c.visible=false;
    debris.clear();
    Object.assign(state,{eggHP:maxHP,kills:0,victory:0,ammo:mag(),mag:mag(),cool:0,reload:0,fired:false,hit:0,damage:0,
      invincible:0,dx:0,dy:0,clock:0,eggClock:0,weapon:FIRST,from:FIRST,swap:0,held:false,burning:false,
      launched:false,rocketLoad:-1,rocketLoaded:true,frozen:{enemy:0,egg:0,holes:holes.map(()=>0)}});
    // The player is placed after this call, so the route is refreshed on the next update.
    flash.value=0;navClock=0;motion.reset();torchMotion.reset();tubeMotion.reset();if(carbine)carbineMotion.reset();axeMotion.reset();clothMotion.reset();spawn();hud();
  }
  function preview(){
    if(!live)return;
    // Hub near (0,7.3), turned three-quarters to the camera, the rear leg rising so the leg shape reads.
    const h=2.2,w=flipper.walker([0,7.3],h,{rand:()=>.5});
    flipper.advance(w,flipper.PAUSE+flipper.KEYS[1]*flipper.STEP_TIME,flipper.dirOf(h));show(w,1);
  }
  function hud(){
    $('ammo').classList.toggle('flame',state.weapon==='flame');
    $('ammo').classList.toggle('rocket',state.weapon==='rocket');
    $('shell').style.width=(state.eggHP/maxHP*100)+'%';
    $('vital').style.width=(3-state.damage)*100/3+'%';
    // The rounds of the handgun, or of the rifle in its place.
    const r=state.weapon==='rifle'&&rifle?rifle.state:null,{ammo,mag}=r||state,load=r?r.load/rifleRules.RELOAD:state.reload/RELOAD;
    $('count').textContent=String(ammo).padStart(2,'0');
    if($('mag'))$('mag').textContent='/ '+mag;
    $('mode').textContent=r?(load?'RELOADING':'AUTO'):load?'LOADING':ammo?'SEMI':'R  RELOAD';
    $('count').style.color=ammo<=(r?6:4)?'#ff703b':'';
    $('rounds').style.width=(load?1-load:ammo/mag)*100+'%';
  }
  function reload(){
    if(state.ammo>=mag()||state.reload||!state.eggHP||state.weapon!=='gun'||state.swap)return;
    state.reload=RELOAD;hud();
  }
  const nav=live?navGrid(world.walkable):null,sight=new THREE.Ray();
  let navClock=0;
  // Poses the creature from its walker (flipper.pose) and keeps enemy.x/z on the ground under the hub.
  // w: a walker or a limbs.js body; its hit volumes (enemy.parts) follow the pose drawn.
  function show(w,size){
    const p=limbRules.pose(w);
    creature.place(p,floor,size);limbLook.dress(p,size);enemy.parts=limbRules.parts(p,floor,size);
    enemy.x=p.hub[0];enemy.z=p.hub[2];
    shadow.position.set(enemy.x,floor(enemy.x,enemy.z)+.064,enemy.z);
    shadow.rotation.set(0,w.heading,0);shadow.scale.set(.85*size,1,1.0*size);
  }
  // Ledge first, then the walking route; close by with a clear line, straight at the player.
  function travel(e){
    const fx=e.x,fz=e.z,dx=player.x-fx,dz=player.z-fz,d=hypot(dx,dz);
    const {mouth:[mx,mz],join:[jx,jz],dir}=holes[e.hole],straight=d?[dx/d,dz/d]:dir;
    if(e.lunge)return straight;
    if(d<3){
      sight.origin.set(fx,floor(fx,fz)+.5,fz);
      sight.direction.set(player.x,player.y+.5,player.z).sub(sight.origin);
      const l=sight.direction.length();
      sight.direction.divideScalar(l);
      if(wallDistance(sight)>=l)return straight;
    }
    const along=max(0,min(hypot(jx-mx,jz-mz),(fx-mx)*dir[0]+(fz-mz)*dir[1]));
    if(hypot(fx-mx-dir[0]*along,fz-mz-dir[1]*along)<1&&hypot(fx-jx,fz-jz)>1)return dir;
    return nav.direction(fx,fz)||straight;
  }
  // The crystal's burst (crystal.js): struck when the shock wave's front reaches it, if within its reach.
  if(window.__enemyShock)removeEventListener('crystal-shock',window.__enemyShock);
  window.__enemyShock=ev=>{
    if(!enemy.hp||!enemy.body||typeof crystalRules==='undefined')return;
    const o=ev.detail.c,t=crystalRules.shockReach(hypot(enemy.x-o[0],enemy.z-o[2]));
    if(t!==null)enemy.shockIn=t;
  };
  addEventListener('crystal-shock',window.__enemyShock);
  function moveEnemy(dt){
    const e=enemy,frozen=state.frozen;
    if(!e.hp){
      // No creature to bite, but a rocket can still hurt: the invincibility keeps running out.
      state.invincible-=dt;
      // A frozen egg pauses the countdown; with every hole frozen, retry each update.
      if(frozen.egg<=0)e.respawn-=dt;
      if(e.respawn<=0&&spawn())audio.emerge();
      return;
    }
    // Frozen: the pose and every timer hold, and it cannot bite.
    if(frozen.enemy>0){state.invincible-=dt;return;}
    e.clock+=dt;
    // The crystal's shock wave (crystal-shock below): paralysed when its front gets here.
    if(e.shockIn!=null&&(e.shockIn-=dt)<=0){e.shockIn=null;limbRules.paralyse(e.body);}
    e.bite-=dt;
    // One vault at a time (flipper.advance); a step is planned from the hub's ground point, staying on
    // the route and off the player. The bite's lunge doubles the speed of the next step actually planned.
    const w=e.w,before=w.step,limit=nav.distance(e.x,e.z)+flipper.STEP;
    const ok=([x,z])=>world.walkable(x,z)&&hypot(x-player.x,z-player.z)>=.7&&nav.distance(x,z)<=limit;
    // With a leg shot off it crawls instead (limbs.js), on the same route; the bite by legs left (limbRules.bite).
    limbRules.advance(e.body,dt*(e.fast&&w.step?2:1),()=>travel(e),ok);
    if(w.step&&w.step!==before){e.fast=e.lunge;e.lunge=false;}
    if(!w.step)e.fast=false;
    show(e.body,min(1,.16+e.clock*1.35));
    const d=hypot(player.x-e.x,player.z-e.z),y=floor(e.x,e.z),jaw=limbRules.paralysed(e.body)?null:limbRules.bite(e.legs);
    if(jaw&&d<jaw.range&&Math.abs(player.y-y)<.85&&e.bite<=0&&state.invincible<=0){
      e.bite=jaw.cool;e.lunge=e.legs===3;
      if(hurt())return;
    }
    state.invincible-=dt;
  }

  // One health bar lost, from a bite or the player's own rocket, then a brief invincibility.
  // The third resets the round; returns true then, so the caller stops.
  function hurt(){
    if(state.invincible>0)return false;
    audio.bite();player.flash=.47;state.invincible=1.3;
    state.damage++;hud();
    if(state.damage>=3){resetPlayer();player.flash=1;return true;}
    return false;
  }

  // Short-lived impact sparks, shared by hits on rock, magma and the alien.
  const pool=Array.from({length:88},()=>{
    const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial());
    mesh.visible=false;scene.add(mesh);return {mesh,v:new V(),life:0};
  });
  let cursor=0;
  function spark(point,kind,count){
    for(let i=0;i<count;i++){
      const s=pool[cursor++%pool.length];
      s.life=.1+random()*.27;
      s.mesh.position.copy(point);s.mesh.scale.setScalar(.09*s.life+.005);s.mesh.visible=true;
      // flesh: the pale creature's dark red blood and pale skin (no orange on it).
      s.mesh.material.color.setHex(kind==='alien'?0xc3ff49:kind==='ice'?0xbfeaff:kind==='flesh'?(random()<.35?0xd8d0c4:0x7a1016):random()<.3?0xfff8cd:0xff8032);
      s.v.set(random()-.5,random()-.15,random()-.5).multiplyScalar(2+random()*3);
    }
  }
  const wallDistance=world.rayDistance;
  const aim=new THREE.Ray(),target=new THREE.Box3();
  const center=()=>new V(enemy.x,floor(enemy.x,enemy.z)+.45,enemy.z);
  // First thing along the ray within maxDist: the creature's box, the egg, or rock and lava.
  // ray.direction must be normalised: distances are measured in its units.
  // The creature is its parts as posed (limbs.js: a sphere for the core, a capsule along each leg); part: which.
  // targets: a level's own shootable creatures (CLIMBING ROOM's jars, climb-room.js): rayHit(origin,dir) gives
  // {dist,...} or null, and the handgun's hit goes to targets.shoot(hit,point).
  let targets=null;
  function hitScan(ray,maxDist=Infinity){
    const range=wallDistance(ray),shell=live&&state.eggHP?eggDistance(ray):Infinity;
    const o=ray.origin.toArray(),d=ray.direction.toArray();
    const h=enemy.hp&&enemy.parts?limbRules.rayHit(enemy.parts,o,d):null,body=h?h.dist:Infinity;
    const t=targets?targets.rayHit(o,d):null,other=t?t.dist:Infinity;
    const [dist,what]=other<min(body,shell,range)?[other,'target']:body<min(shell,range)?[body,'enemy']:shell<range?[shell,'egg']:range<80?[range,'rock']:[Infinity,null];
    return dist<=maxDist?{dist,what,part:what==='enemy'?h.part:what==='target'?t:undefined}:{dist:Infinity,what:null};
  }
  // One hit on the creature, from any weapon. True if it died. part: 'core' (dies at once), a leg index (shot
  // off), 'burn' (the flame: the leg nearest the player, the core once no leg is left) or none (the part
  // nearest point, e.g. where a turret's round struck). hp is legs left + 1.
  // quiet: not the player's shot, so the crosshair hit marker is left alone.
  function damageEnemy(point=center(),quiet=false,part){
    if(!live||!enemy.hp)return false;
    const P=enemy.parts;
    // (parts are redrawn each frame, so a leg lost earlier this frame is skipped by hand.)
    const alive=i=>enemy.body.legs[i];
    if(part==='burn'){const n=P?limbRules.nearestLegs(P,[player.x,player.y+1,player.z],3).filter(alive):[];part=n.length?n[0]:'core';}
    else if(part===undefined){part=P?limbRules.nearestPart(P,point.toArray()):'core';if(part!=='core'&&!alive(part))part='core';}
    const r=limbRules.shoot(enemy.body,part);
    if(r.kind==='none')return false;
    wound.value=1;audio.hit();
    if(r.kind==='leg'){
      enemy.legs=r.count;enemy.canClimb=false;enemy.hp=r.count+1;
      debris.detach(creature,r.leg);if(audio.legSnap)audio.legSnap();
      spark(model.position,'flesh',22);
    }else enemy.hp=0;
    if(!quiet){state.hit=.18;$('marker').style.color=enemy.hp?'#e6ffcc':'#ff7144';}
    if(!enemy.hp){
      model.visible=shadow.visible=false;enemy.respawn=3.5;state.kills++;
      state.frozen.enemy=frost.value=0;
      spark(model.position.clone(),'flesh',38);
    }else spark(point,'flesh',10);
    hud();
    return !enemy.hp;
  }
  // A blast at p worth n hits (rocketRules.creatureHits): as many as the creature has left kill it through the
  // core; fewer strip that many legs, nearest the blast first.
  function blastEnemy(p,n,quiet=false){
    if(!live||!enemy.hp||!(n>0))return false;
    if(n>=enemy.hp)return damageEnemy(model.position.clone(),quiet,'core');
    const legs=limbRules.nearestLegs(enemy.parts,p.toArray(),3).filter(i=>enemy.body.legs[i]).slice(0,n);
    legs.forEach((i,k)=>damageEnemy(p,quiet||k<legs.length-1,i));
    return false;
  }
  // n more hits from the same strike (an upgraded weapon, upgrades.hits), at point: each takes the next leg, the
  // core once none is left. t: the level's own creature it struck ({c: {body, parts}}, throat-gate.js), if any.
  function again(n,point,t){
    for(;n>0;n--){
      if(!t){damageEnemy(point,true,'burn');continue;}
      const c=t.c;if(!targets||!c||!c.body||c.body.dead)return;
      const leg=limbRules.nearestLegs(c.parts,point.toArray(),3).find(i=>c.body.legs[i]);
      if(targets.shoot({...t,part:leg??'core'},point))$('marker').style.color='#ff7144';
    }
  }
  const enemyTarget=()=>enemy.hp?model.position.clone():null;
  // Freezes the creature, egg and hole mouths near a burst, each to its full time.
  function freezeAt(point,radius){
    const f=state.frozen;let n=0;
    if(!live)return 0;
    if(enemy.hp&&model.position.distanceTo(point)<=radius){f.enemy=4;n++;}
    if(state.eggHP&&eggCenter.distanceTo(point)<=radius+.8){f.egg=6;n++;}
    holes.forEach(({mouth:[x,z]},i)=>{
      if(point.distanceTo(new V(x,floor(x,z),z))<=radius){f.holes[i]=4;n++;}
    });
    return n;
  }
  function fire(){
    if(state.cool>0||state.reload||!state.ammo||!state.eggHP)return;
    --state.ammo;state.cool=COOL;state.fired=true;
    flash.value=1;flame.rotation.z=random()*PI;audio.shot();
    aim.origin.set(player.x,player.y+(player.eye||1.68)+sin(player.step)*player.bob*.004-player.kick,player.z);
    aim.direction.set(0,0,-1).applyEuler(new THREE.Euler(player.pitch,player.yaw,0,'YXZ'));
    strike(aim,'gun');
    hud();
  }
  // One round of item (handgun, rifle) along the ray: the first thing in its way takes the hit; sparks off rock. Returns
  // hitScan's {dist, what}.
  function strike(ray,item,sparks=8){
    const h=hitScan(ray),{dist,what,part}=h;
    const n=what==='enemy'||what==='target'||what==='egg'?upgrades.hits(item):0;
    if(what==='enemy'){damageEnemy(ray.at(dist,new V()),false,part);again(n-1,ray.at(dist,new V()));}
    else if(what==='target'){const dead=targets.shoot(part,ray.at(dist,new V()));state.hit=part.plain?0:.18;$('marker').style.color=dead?'#ff7144':'#e6ffcc';again(n-1,ray.at(dist,new V()),part);}
    else if(what==='egg')for(let i=0;i<n;i++)damageEgg(ray.at(dist,new V()));
    else if(what==='rock')spark(ray.at(max(0,dist-.045),new V()),'rock',sparks);
    return h;
  }
  // One point of damage to the egg, from any weapon. True if it was destroyed.
  function damageEgg(point,quiet=false){
    if(!live||!state.eggHP)return false;
    state.eggHP--;shellHit.value=.87;
    if(!quiet){state.hit=.15;$('marker').style.color='#e4ff8c';}
    audio.hit();spark(point,'alien',9);
    if(!state.eggHP){
      audio.bite();audio.foot(2);
      egg.visible=rootShadow.visible=model.visible=shadow.visible=false;
      spark(eggCenter,'alien',86);
    }
    hud();
    return !state.eggHP;
  }
  // The handgun is semi-automatic: one shot per press; releasing does nothing. held is read by
  // the flamethrower, which burns while the button is down.
  // The launcher fires one rocket per press, through the rocket system's launch.
  // The pickaxe goes to the pick system's click instead, so a click never also fires a gun.
  function trigger(down){
    state.held=down;
    if(state.weapon==='pick'){if(pick&&!state.swap)pick.click(down);return;}
    if(state.weapon==='rope'){if(rope&&(!state.swap||!down))rope.click(down);return;}
    if(state.weapon==='glider'){if(glider)glider.click(down);return;}
    // The crystal (crystal.js) takes its own clicks.
    if(state.weapon==='crystal'){if(crystal)crystal.click(down);return;}
    if(!down||state.swap)return;
    if(state.weapon==='rocket'){if(launch)launch();return;}
    // The rifle fires on while state.held (rifle.js).
    if(state.weapon==='rifle'){if(rifle)rifle.pull();return;}
    if(state.weapon!=='gun')return;
    if(!state.ammo)audio.click();
    fire();
  }
  // 'gun', 'flame', 'rocket' or 'rifle'. The weapon in hand (from) lowers for half of SWAP and the chosen one
  // rises for the rest. Mid-change, choosing again lowers whatever is showing from where it is; if the
  // old weapon is still going down, only the weapon that comes up changes. Leaving the handgun drops a reload.
  // Only what the level's kit allows (world.kit, through kitRules).
  function select(w){
    if(w===state.weapon||!state.eggHP||!kitRules.has(world.kit,w))return;
    if(!state.swap){state.from=state.weapon;state.swap=SWAP;}
    else if(w===state.from||state.swap<=SWAP/2){state.from=state.weapon;state.swap=SWAP-state.swap;}
    state.weapon=w;
    if(w!=='gun')state.reload=0;
    hud();
  }
  function update(dt){
    state.clock+=dt;
    let f=state.frozen;
    if(f.egg<=0)state.eggClock+=dt;
    shellHit.value=max(0,shellHit.value-dt*8);
    const pulse=sin(state.eggClock*3.5)*.016+shellHit.value*.035;
    egg.scale.set(1-pulse,1+pulse,1-pulse);
    if(!state.eggHP)state.victory+=dt;
    state.cool=max(0,state.cool-dt);
    state.swap=state.swap-dt>1e-9?state.swap-dt:0;
    state.hit=max(0,state.hit-dt);
    flash.value=max(0,flash.value-dt*19);wound.value=max(0,wound.value-dt*7);
    debris.update(dt);
    // A new level: the added rounds are in the magazine at once.
    const m=mag();
    if(m!==state.mag){state.ammo=min(m,state.ammo+max(0,m-state.mag));state.mag=m;hud();}
    if(state.reload){
      // Clicks at the magazine drop, the seat and the slide slamming home after the rack.
      const u0=1-state.reload/RELOAD;
      state.reload=max(0,state.reload-dt);
      const u1=1-state.reload/RELOAD;
      for(const u of [STAGES[0],STAGES[2],STAGES[3]])if(u0<u&&u1>=u)audio.click();
      if(!state.reload)state.ammo=state.mag;
      hud();
    }
    if(live&&(navClock-=dt)<=0){navClock=.5;nav.update(player.x,player.z);}
    if(live&&state.eggHP)moveEnemy(dt);
    // A third bite resets the round inside moveEnemy and replaces state.frozen.
    f=state.frozen;
    // Freeze timers run after the move, so a 4 s freeze holds for 4 s of updates. Ice fades over 0.4 s.
    f.enemy=max(0,f.enemy-dt);f.egg=max(0,f.egg-dt);
    frost.value=min(1,f.enemy/.4);eggFrost.value=min(1,f.egg/.4);
    covers.forEach((c,i)=>{
      f.holes[i]=max(0,f.holes[i]-dt);
      c.visible=f.holes[i]>0;c.material.uniforms.opacity.value=.7*min(1,f.holes[i]/.4);
    });
    for(const s of pool){
      if(s.life<=0)continue;
      s.life-=dt;s.mesh.visible=s.life>0;
      s.v.y-=dt*9;s.mesh.position.addScaledVector(s.v,dt);
      s.mesh.scale.setScalar(.09*s.life+.005);
    }
  }
  // dt: real frame time. Mouse deltas, the shot and the landing are consumed here.
  // live: false while paused or in the menu, so stale movement neither swings nor sprints the gun.
  function render(renderer,dt=0,live=true){
    const p=player,move={dx:state.dx,dy:state.dy,speed:live?hypot(p.vx,p.vz):0,sprint:live&&!!p.sprint,ground:p.ground,vy:p.vy,
      landed:p.landed||0,stride:p.step,clock:state.clock,slide:p.slideAmt||0,crouch:p.crouchAmt||0};
    const o=motion.step({...move,fired:state.fired,reload:state.reload?1-state.reload/RELOAD:-1,empty:!state.ammo},dt);
    const t=torchMotion.step({...move,firing:state.burning},dt);
    const r=tubeMotion.step({...move,fired:state.launched,load:state.rocketLoad,loaded:state.rocketLoaded},dt);
    // The pick's motion events are this frame's; they are cleared once read.
    const pm=pick?pick.motion:{},a=axeMotion.step({...move,swing:pm.swing,hop:pm.hop,slip:pm.slip,hang:pm.hang,warn:pm.warn},dt);
    if(pick){pm.swing=null;pm.hop=pm.slip=false;}
    const rm=rope?rope.motion:{},sm=sack?sack.motion:{},l=ropeMotion.step({...move,...rm,sackTied:sm.tied,sackAct:sm.act,sackK:sm.k},dt);
    if(rope){rm.thrown=rm.caught=rm.dry=rm.grabbed=false;}
    const gm=glider?glider.motion:{},c=clothMotion.step({...move,...gm},dt);
    if(glider){gm.tug=gm.opened=gm.folded=false;}
    let g=null;
    if(carbine&&rifle){
      const q=rifle.state;
      g=carbineMotion.step({...move,shots:q.fired,load:q.load?1-q.load/rifleRules.RELOAD:-1,dry:q.dry,empty:!q.ammo,rise:q.rise},dt);q.fired=0;
    }
    state.dx=state.dy=0;state.fired=state.launched=false;p.landed=0;
    // Mid-change: the old weapon for the first half, the new one after, each dropped out of view.
    const half=SWAP/2,out=state.swap>half,shown=out?state.from:state.weapon;
    const k=state.swap?(out?(SWAP-state.swap)/half:state.swap/half):0,low=k*k*(3-2*k),w=shown==='gun'?o:shown==='flame'?t:shown==='pick'?a:shown==='rope'?l:shown==='glider'?c:shown==='rifle'&&g?g:r;
    w.pos[1]-=.3*low;w.rot[0]-=.9*low;
    gun.visible=shown==='gun';torch.group.visible=shown==='flame';tube.group.visible=shown==='rocket';axe.group.visible=shown==='pick';ropeModel.group.visible=shown==='rope';clothModel.group.visible=shown==='glider';
    if(carbine)carbine.group.visible=shown==='rifle'&&!!g;
    if(!axe.group.visible)axe.left.visible=false;
    if(axe.group.visible){
      // The bite in the layer's view space: the camera's, with the layer's narrower field of view.
      let at=null;
      if(pm.anchor){
        camera.updateMatrixWorld();camera.getWorldQuaternion(camQ).invert();
        at=plant;camera.worldToLocal(plant.at.copy(pm.anchor));plant.at.x/=FOV;plant.at.y/=FOV;
        plant.n.copy(pm.normal).applyQuaternion(camQ);plant.n.x/=FOV;plant.n.y/=FOV;plant.n.normalize();
        plant.up.set(0,1,0).applyQuaternion(camQ);
      }
      camera.getWorldQuaternion(camQ).invert();shaders.uniforms.handUp.value.set(0,1,0).applyQuaternion(camQ);// PICK (pick-look.js)
      axe.apply(a,at,chalk?chalk.motion.k:-1);
    }else if(ropeModel.group.visible){
      ropeModel.apply(l);
      // The right fist's grip in the world, where the drawn rope meets the hand.
      ropeGrip.copy(ropeModel.hand);ropeGrip.x*=FOV;ropeGrip.y*=FOV;camera.updateMatrixWorld();camera.localToWorld(ropeGrip);gripSeen=true;
    }else if(clothModel.group.visible)clothModel.apply(c);
    else if(carbine&&carbine.group.visible){
      carbine.apply(g);
      for(const [o,v] of [[carbine.muzzle,barrel],[carbine.port,port]]){o.getWorldPosition(v);v.x*=FOV;v.y*=FOV;}
    }
    else if(gun.visible)pistol.apply(o);else if(torch.group.visible)torch.apply(t);else tube.apply(r);
    cam=w.cam;
    if(tube.group.visible){tube.muzzle.getWorldPosition(muzzle);muzzle.x*=FOV;muzzle.y*=FOV;}
    // The nozzle in world space: the layer's view is the camera's, with a narrower field of view.
    torch.nozzle.getWorldPosition(nozzle);nozzle.x*=FOV;nozzle.y*=FOV;camera.localToWorld(nozzle);
    flame.visible=gun.visible&&flash.value>0;
    flame.scale.setScalar(.6+flash.value*.65);
    $('marker').style.opacity=min(1,state.hit*12);
    view.aspect=camera.aspect;view.updateProjectionMatrix();
    renderer.autoClear=false;renderer.clearDepth();renderer.render(layer,view);renderer.autoClear=true;
  }
  return {state,enemy,egg,live,trigger,select,update,render,reload,reset,camKick:()=>cam,preview,hitScan,damageEnemy,damageEgg,enemyTarget,freezeAt,spark,wallDistance,nozzle,
    // Legs (limbs.js): a blast's hits, a level's own shootable creatures, the falling legs.
    blastEnemy,again,mag,setTargets:sys=>{targets=sys;},debris,
    muzzle,hurt,eggShape:{center:eggCenter,scale:eggScale},setLauncher:fn=>{launch=fn;},setRifle:sys=>{rifle=sys;},strike,hud,barrel,port,setPick:sys=>{pick=sys;},setRope:sys=>{rope=sys;},setGlider:sys=>{glider=sys;},setSack:sys=>{sack=sys;},setChalk:sys=>{chalk=sys;},
    // The crystal system (crystal.js): its clicks, and the view layer and camera it draws the hand in.
    setCrystal:sys=>{crystal=sys;},layer,camera,
    // The rope hand's grip in the world as last drawn (out), and whether it was drawn while the rope was in hand.
    ropeHand:out=>{out.copy(ropeGrip);return gripSeen&&state.weapon==='rope'&&ropeModel.group.visible;},
    // The pick model and its last plant, for checks: the blade tip and the bite in the layer's view space.
    axeCheck:()=>({tip:axe.group.localToWorld(pickaxe.TIP.clone()).toArray(),at:plant.at.toArray(),visible:axe.group.visible})};
}
