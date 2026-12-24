'use strict';
// The rocket launcher: three rockets, one loaded at a time. Each flies straight from the muzzle
// toward the aimed point and bursts on rock, the creature or the egg, or at the end of its range;
// the blast hurts what it can see within its radius, the player included, and shoves the player.
const rocketRules = (() => {
  const MAX=3,LOAD=1.8,RECHARGE=8,SPEED=30,RANGE=40,RADIUS=3.5,KILL=2,EGG=3,SELF=2.5,SHOVE=9,LIFT=.4;
  // Ammunition. rockets: held, the loaded one included. load: seconds until the next one seats.
  // recharge: seconds until a spent rocket comes back (0 while all are held).
  // cap: the most held (MAX; more with the upgrade).
  const ammo=(cap=MAX)=>({rockets:cap,cap,loaded:true,load:0,recharge:0});
  // A pull of the trigger: true if a rocket left. The next loads by itself if any remain.
  function shoot(s){
    if(!s.loaded)return false;
    s.rockets--;s.loaded=false;
    if(s.rockets>0)s.load=LOAD;
    if(!s.recharge)s.recharge=RECHARGE;
    return true;
  }
  // One step of loading and recharging. Spent rockets come back one at a time, every RECHARGE s;
  // one coming back to an empty launcher loads as usual. Returns what happened in the step, in e if given.
  function tick(s,dt,e={}){
    e.seated=e.recharged=false;
    if(s.rockets<s.cap){
      s.recharge-=dt;
      if(s.recharge<=1e-9){s.rockets++;e.recharged=true;s.recharge=s.rockets<s.cap?s.recharge+RECHARGE:0;}
    }
    if(!s.loaded&&!s.load&&s.rockets>0)s.load=LOAD;
    if(s.load){
      s.load=s.load-dt>1e-9?s.load-dt:0;
      if(!s.load){s.loaded=true;e.seated=true;}
    }
    return e;
  }
  // A new level: cap rockets at most, the added ones held at once.
  function resize(s,cap){
    if(cap===s.cap)return;
    s.rockets=Math.min(cap,s.rockets+Math.max(0,cap-s.cap));s.cap=cap;
    if(s.rockets===cap)s.recharge=0;
  }
  // Hits on the creature from a blast d metres from its centre; Infinity kills.
  const creatureHits=(d,frozen,direct)=>direct||d<=KILL?Infinity:d<=RADIUS?(frozen?Infinity:1):0;
  // Hits on the egg from a blast d metres from its surface.
  const eggHits=(d,direct)=>direct||d<=RADIUS?EGG:0;
  // Line of sight: rock wall metres along the line to a target d metres away whose near side is r closer.
  const clear=(wall,d,r=0)=>wall>=d-r;
  const selfHit=d=>d<=SELF;
  // The velocity a blast at b adds to a player whose chest is at c, written to out: straight away from
  // the blast, SHOVE m/s at the blast falling linearly to 0 at RADIUS; from below the chest at least
  // LIFT of it is upward.
  function shove(b,c,out){
    let x=c.x-b.x,y=c.y-b.y,z=c.z-b.z;
    const d=Math.hypot(x,y,z),speed=SHOVE*Math.max(0,1-d/RADIUS);
    if(!speed){out.x=out.y=out.z=0;return out;}
    if(d<1e-6){x=z=0;y=1;}else{x/=d;y/=d;z/=d;}
    if(b.y<c.y&&y<LIFT){
      const h=Math.hypot(x,z),k=h>1e-9?Math.sqrt(1-LIFT*LIFT)/h:0;
      x*=k;z*=k;y=LIFT;
    }
    out.x=x*speed;out.y=y*speed;out.z=z*speed;
    return out;
  }
  return {MAX,LOAD,RECHARGE,SPEED,RANGE,RADIUS,KILL,EGG,SELF,SHOVE,LIFT,ammo,shoot,tick,resize,creatureHits,eggHits,clear,selfHit,shove};
})();

// scene may be null (tests): then nothing is drawn. fight.muzzle is the launcher's muzzle in camera
// space; fight.state.launched, rocketLoad and rocketLoaded drive the first-person motion.
function rocketSystem(scene,player,fight){
  const R=rocketRules,{sin,min,max,exp,random,PI}=Math,V=THREE.Vector3;
  // Metres a burst sits back from the surface it struck, so that surface does not hide everything.
  // RISE: line of sight is also tried from this far above the burst, over low ground between.
  const OFFSET=.15,RISE=.5,CHEST=1,SHAKE=.45,SHAKE_RANGE=15;
  const cap=()=>upgrades.ammo('rocket',R.MAX);
  const state=Object.assign(R.ammo(cap()),{blasts:0});
  const eye=new V(),dir=new V(),from=new V(),aimAt=new V(),c=new V(),gap=new V(),push=new V(),chest=new V(),last=new V(),tail=new V(),high=new V();
  const ray=new THREE.Ray(),euler=new THREE.Euler(0,0,0,'YXZ'),FORWARD=new V(0,0,-1);
  // The camera shake for this frame, read by the game's draw.
  const shake={pitch:0,roll:0,y:0};
  const step={seated:false,recharged:false};
  let quake=0,quakeAmp=0,clock=0,shown='',lift=false,pips=R.MAX;
  function look(){
    const p=player;
    eye.set(p.x,p.y+(p.eye||1.68)+sin(p.step)*p.bob*.004-p.kick,p.z);
    dir.set(0,0,-1).applyEuler(euler.set(p.pitch,p.yaw,0));
  }
  // Line of sight from the burst to a target whose near side is r closer than its centre; failing that,
  // from RISE above the burst when that point is clear of rock, so a slope it landed on does not hide
  // everything just above it.
  function clearFrom(o,target,r){
    const d=o.distanceTo(target);
    if(d<1e-6)return true;
    ray.origin.copy(o);ray.direction.copy(target).sub(o).divideScalar(d);
    return R.clear(fight.wallDistance(ray),d,r);
  }
  function see(target,r){
    return clearFrom(last,target,r)||lift&&clearFrom(high,target,r);
  }
  // Distance from p to the egg's surface, measured along the line to its centre.
  function eggGap(p){
    const {center,scale}=fight.eggShape;
    gap.copy(p).sub(center).divide(scale);
    const l=gap.length();
    return l<=1?0:p.distanceTo(center)*(1-1/l);
  }

  // Pooled rockets, each a bold body with a bright exhaust.
  const rockets=Array.from({length:4},()=>({live:false,p:new V(),d:new V(),went:0,carry:0,mesh:null,jet:null}));
  // Pooled smoke-and-fire points: trail flame (kind 0), trail smoke (1), fireball (2), blast smoke (3).
  const fx=scene&&(()=>{
    const N=384,pos=new Float32Array(N*3),look=new Float32Array(N*3);
    for(let i=0;i<N;i++)look[i*3]=1;
    const parts=Array.from({length:N},()=>({p:new V(),v:new V(),age:1,life:1,kind:0,seed:0,drag:0,rise:0}));
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    geo.setAttribute('look',new THREE.BufferAttribute(look,3));
    const points=new THREE.Points(geo,new THREE.ShaderMaterial({
      uniforms:{pixelScale:shaders.uniforms.pixelScale},transparent:true,depthWrite:false,
      // pixelScale is 0.019 of the render height, so pixelScale/.038 is half the height in pixels.
      vertexShader:`attribute vec3 look;uniform float pixelScale;varying float a,s,k;
        void main(){
          a=look.x;s=look.y;k=look.z;
          vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
          float size=a>=1.?0.:k<.5?mix(.34,.12,a):k<1.5?mix(.22,.85,a):k<2.5?mix(1.1,3.,sqrt(a)):mix(1.4,3.4,a);
          gl_PointSize=size*(.8+.4*s)*projectionMatrix[1][1]*pixelScale/.038/max(.05,-v.z);
        }`,
      fragmentShader:`varying float a,s,k;
        void main(){
          vec2 u=gl_PointCoord-.5;float d=length(u)*2.;
          float edge=.8+.16*sin(atan(u.y,u.x)*5.+s*40.+a*7.);
          if(d>edge)discard;
          float core=d<edge*.5?1.:0.;
          vec3 c;float o;
          if(k<.5){c=mix(vec3(1.,.96,.75),vec3(1.,.48,.08),smoothstep(0.,.7,a-core*.2));o=1.-smoothstep(.55,1.,a);}
          else if(k<1.5){c=mix(vec3(.5,.43,.38),vec3(.2,.17,.16),a);o=.6*(1.-smoothstep(.3,1.,a));}
          else if(k<2.5){
            c=mix(vec3(1.,.97,.82),vec3(1.,.62,.13),smoothstep(.06,.3,a-core*.1));
            c=mix(c,vec3(.78,.18,.035),smoothstep(.3,.62,a-core*.08));
            c=mix(c,vec3(.13,.075,.06),smoothstep(.62,.92,a));
            o=1.-smoothstep(.82,1.,a);
          }else{c=mix(vec3(.3,.21,.17),vec3(.07,.055,.05),a);o=.8*smoothstep(.12,.32,a)*(1.-smoothstep(.5,1.,a));}
          gl_FragColor=vec4(c,o);
        }`}));
    points.frustumCulled=false;scene.add(points);
    const jit=new V();
    let cursor=0;
    function emit(at,kind,life,speed,drag=0,rise=0,spread=0){
      const q=parts[cursor++%N];
      q.p.copy(at);if(spread)q.p.add(jit.set(random()-.5,random()-.5,random()-.5).multiplyScalar(spread));
      q.v.set(random()-.5,random()-.5,random()-.5).normalize().multiplyScalar(speed*(.4+random()*.6));
      q.age=0;q.life=life*(.8+random()*.4);q.kind=kind;q.seed=random();q.drag=drag;q.rise=rise;
      return q;
    }
    return {emit,
      update(dt){
        for(let i=0;i<N;i++){
          const q=parts[i];
          if(q.age<q.life){
            q.age+=dt;q.v.multiplyScalar(exp(-dt*q.drag));q.v.y+=q.rise*dt;q.p.addScaledVector(q.v,dt);
          }
          q.p.toArray(pos,i*3);look[i*3]=min(1,q.age/q.life);look[i*3+1]=q.seed;look[i*3+2]=q.kind;
        }
        geo.attributes.position.needsUpdate=geo.attributes.look.needsUpdate=true;
      },
      clear(){for(const q of parts)q.age=q.life=1;for(let i=0;i<N;i++)look[i*3]=1;geo.attributes.look.needsUpdate=true;}
    };
  })();
  // A bright flash that swells to most of the blast radius in a tenth of a second and fades.
  const flashes=scene?Array.from({length:3},()=>{
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshBasicMaterial({color:0xffb050,
      transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
    mesh.visible=false;scene.add(mesh);return {mesh,t:0};
  }):[];
  const FLASH=.16;let flashCursor=0;
  if(scene){
    const merge=(name,geos,color,emissive,metalness,roughness)=>{
      const positions=[],normals=[],indices=[];
      for(const g of geos){
        const base=positions.length/3;
        positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
        for(const i of g.index.array)indices.push(base+i);
        g.dispose();
      }
      return buildPart({name,positions,normals,indices,color,emissive,metalness,roughness},{value:0},false);
    };
    // Nose along -z: an olive body, a pale band, a dark nose cone and four fins.
    const rod=(r0,r1,l,z,seg=10)=>new THREE.CylinderGeometry(r1,r0,l,seg).rotateX(-PI/2).translate(0,0,z);
    const glow=(color,opacity)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false});
    for(const r of rockets){
      const g=new THREE.Group(),jet=new THREE.Group();
      g.add(merge('rocketBody',[rod(.06,.06,.34,0)],0x5d6a3a,0x10140a,.2,.6),
        merge('rocketBand',[rod(.064,.064,.05,-.12)],0xd8c27a,0x2a2210,.3,.5),
        merge('rocketNose',[rod(.06,.012,.16,-.25),...[0,1,2,3].map(i=>new THREE.BoxGeometry(.012,.11,.1).translate(0,.1,.15).rotateZ(i*PI/2))],0x2a2c30,0,.4,.5));
      // Exhaust: a white-hot core in an orange plume, trailing behind (+z).
      for(const [rad,l,col,o] of [[.1,.55,0xff7a20,.85],[.055,.32,0xfff2c0,1]])
        jet.add(new THREE.Mesh(new THREE.ConeGeometry(rad,l,7).rotateX(-PI/2).translate(0,0,l/2+.17),glow(col,o)));
      g.add(jet);g.visible=false;scene.add(g);
      r.mesh=g;r.jet=jet;
    }
  }

  function hud(){
    const loading=state.load>0,k=loading?1-state.load/R.LOAD:state.loaded?1:0;
    const back=state.rockets<state.cap?1-state.recharge/R.RECHARGE:0;
    const key=state.cap+' '+state.rockets+' '+state.loaded+' '+k.toFixed(2)+' '+back.toFixed(2);
    if(key===shown)return;
    shown=key;
    // One pip per rocket held at most; more are added when an upgrade needs them.
    for(let i=state.cap;i<pips;i++)document.getElementById('rocketPip'+i).style.display='none';
    for(let i=0;i<state.cap;i++){
      let pip=document.getElementById('rocketPip'+i);
      if(!pip){pip=document.createElement('b');pip.id='rocketPip'+i;document.getElementById('rocketPip0').parentNode.appendChild(pip);}
      pip.style.display='';
      pip.className=i<state.rockets?(i===0?(state.loaded?'on loaded':'on loading'):'on'):'';
      // The next spent rocket fills its pip as it recharges.
      pip.style.backgroundSize=(i<state.rockets?100:i===state.rockets?back*100:0)+'% 100%';
    }
    pips=Math.max(pips,state.cap);
    document.getElementById('rocketLoad').style.width=k*100+'%';
    document.getElementById('rocketText').textContent=state.loaded?'READY':loading?'LOADING':'EMPTY';
  }

  // The burst: the fireball, sparks, sound and shake, then damage and the shove. True if it ended
  // the round (a third hurt), so the caller stops at once.
  function explode(p,what){
    state.blasts++;last.copy(p);
    ray.origin.copy(p);ray.direction.set(0,1,0);
    lift=fight.wallDistance(ray)>RISE;high.copy(p);high.y+=RISE;
    look();
    const far=eye.distanceTo(p);
    audio.rocketBoom(1/(1+far/9));
    const amp=max(0,1-far/SHAKE_RANGE);
    if(amp>0){quakeAmp=max(amp,quake>0?quakeAmp*quake/SHAKE:0);quake=SHAKE;}
    fight.spark(p,'rock',26);
    if(fx){
      // Centred a little above the burst, so ground it struck does not cut the ball in half.
      tail.copy(p);tail.y+=.35;
      for(let i=0;i<36;i++)fx.emit(tail,2,.55,6,5,1.2,.6);
      for(let i=0;i<18;i++)fx.emit(tail,3,1.1,2.4,2.5,1.6,.9);
      const f=flashes[flashCursor++%flashes.length];f.t=FLASH;f.mesh.position.copy(p);f.mesh.visible=true;
    }
    const f=fight.state;
    if(!f.eggHP)return false;
    // (A level's own creatures: world.foes.blast, safe-room.js.)
    if(world.foes&&world.foes.blast)world.foes.blast(p,R.RADIUS,see);
    let marked=false;
    const e=fight.enemy;
    if(e.hp){
      c.set(e.x,world.height(e.x,e.z)+.45,e.z);
      const d=c.distanceTo(p),direct=what==='enemy';
      if(direct||(d<=R.RADIUS&&see(c,.45))){
        const frozen=f.frozen.enemy>0,n=min(upgrades.hits('rocket',R.creatureHits(d,frozen,direct)),e.hp);
        if(n>0){
          if(frozen)fight.spark(c,'ice',34);
          // One hit marker per rocket: only the last hit is the player's own.
          // With legs (limbs.js): a killing blast goes through the core, a lesser one strips the nearest legs.
          if(fight.blastEnemy)fight.blastEnemy(p,n);
          else for(let i=0;i<n;i++)fight.damageEnemy(c,i<n-1);
          marked=true;
        }
      }
    }
    if(f.eggHP){
      const {center}=fight.eggShape,d=eggGap(p),direct=what==='egg';
      if(direct||(d<=R.RADIUS&&see(center,p.distanceTo(center)-d))){
        const n=upgrades.hits('rocket',R.eggHits(d,direct));
        // Sparks where the blast meets the shell.
        c.copy(p).sub(center).multiplyScalar(d>0?1-d/p.distanceTo(center):0).add(center);
        for(let i=0;i<n&&f.eggHP;i++)fight.damageEgg(c,marked||i<n-1);
      }
    }
    // The egg is gone: the round is won, and the blast leaves the player alone.
    if(!f.eggHP)return false;
    const pl=player;
    chest.set(pl.x,pl.y+CHEST,pl.z);
    const d=chest.distanceTo(p);
    if(d<=R.RADIUS&&see(chest,.2)){
      if(R.selfHit(d)&&fight.hurt())return true;
      R.shove(p,chest,push);
      pl.vx+=push.x;pl.vy+=push.y;pl.vz+=push.z;
      // Like a grapple release: momentum carries until landing, then skids off (or slides, key held).
      if(pl.vy>0){pl.ground=false;pl.fling=true;pl.skid=false;pl.sliding=false;}
      else if(pl.ground)pl.skid=true;
      else pl.fling=true;
    }
    return false;
  }
  // A rocket bursting where it is, or just off what it struck.
  function burst(r,what){
    r.live=false;if(r.mesh)r.mesh.visible=false;
    if(what)r.p.addScaledVector(r.d,-OFFSET);
    // Over lava or water a burst sits just above the surface.
    r.p.y=max(r.p.y,world.hazardTop(r.p.x,r.p.z));
    return explode(r.p,what);
  }
  function fire(){
    const f=fight.state;
    if(!f.eggHP)return false;
    if(!R.shoot(state)){audio.rocketDry();hud();return false;}
    if(typeof ENDLESS!=='undefined'&&ENDLESS)state.rockets=state.cap;// (test rooms)
    f.launched=true;audio.rocketLaunch();
    look();
    from.copy(fight.muzzle).applyEuler(euler).add(eye);
    const r=rockets.find(r=>!r.live)||rockets[0];
    Object.assign(r,{live:true,went:0,carry:0});
    // Rock between the eye and the muzzle (pressed against a wall): it bursts there.
    const l=eye.distanceTo(from);
    if(l>1e-6){
      ray.origin.copy(eye);ray.direction.copy(from).sub(eye).divideScalar(l);
      const w=fight.wallDistance(ray);
      if(w<l){r.p.copy(eye).addScaledVector(ray.direction,w);r.d.copy(ray.direction);burst(r,'rock');hud();return true;}
    }
    // It flies from the muzzle toward the point under the crosshair.
    ray.origin.copy(eye);ray.direction.copy(dir);
    const h=fight.hitScan(ray,R.RANGE);
    aimAt.copy(eye).addScaledVector(dir,h.what?h.dist:R.RANGE);
    r.p.copy(from);r.d.copy(aimAt).sub(from);
    const ahead=r.d.dot(dir),len=r.d.length();
    if(len<1e-6||ahead<.2*len)r.d.copy(dir);else r.d.divideScalar(len);
    if(r.mesh){r.mesh.quaternion.setFromUnitVectors(FORWARD,r.d);r.mesh.position.copy(r.p);r.mesh.visible=true;}
    // A small puff of fire and smoke just ahead of the muzzle.
    if(fx)for(let i=0;i<7;i++)fx.emit(tail.copy(r.p).addScaledVector(r.d,.5),i<3?0:1,i<3?.12:.45,1.5,4,.6,.15);
    hud();
    return true;
  }
  // One step of a rocket's flight. True if its burst ended the round.
  function fly(r,dt){
    const len=min(R.SPEED*dt,R.RANGE-r.went);
    ray.origin.copy(r.p);ray.direction.copy(r.d);
    const h=fight.hitScan(ray,len);
    if(h.what){r.p.copy(ray.at(h.dist,tail));return burst(r,h.what);}
    r.p.addScaledVector(r.d,len);r.went+=len;
    if(r.went>=R.RANGE-1e-9)return burst(r,null);
    if(r.mesh){
      r.mesh.position.copy(r.p);
      const f=.8+random()*.45;r.jet.scale.set(f,f,.75+random()*.6);
    }
    if(fx){
      // Trail: about 140 points a second, fire close behind and smoke that lingers.
      for(r.carry+=dt*140;r.carry>=1;r.carry--){
        tail.copy(r.p).addScaledVector(r.d,-.3);
        const q=fx.emit(tail,random()<.45?0:1,.2,.6,1.5,.5,.06);
        if(q.kind===1)q.life=.55+random()*.25;
        q.v.addScaledVector(r.d,-3);
      }
    }
    return false;
  }
  function update(dt){
    const f=fight.state;
    clock+=dt;
    R.resize(state,cap());
    const e=R.tick(state,dt,step);
    if(e.seated)audio.rocketSeat();
    f.rocketLoad=state.load>0?1-state.load/R.LOAD:-1;f.rocketLoaded=state.loaded;
    for(const r of rockets){
      if(!r.live)continue;
      // The egg is destroyed: rockets still flying are taken away.
      if(!f.eggHP){r.live=false;if(r.mesh)r.mesh.visible=false;continue;}
      if(fly(r,dt))return;
    }
    quake=max(0,quake-dt);
    const k=quakeAmp*(quake/SHAKE)**2;
    shake.pitch=k*.022*sin(clock*71);shake.roll=k*.016*sin(clock*53+1);shake.y=k*.03*sin(clock*89+2);
    for(const fl of flashes){
      if(fl.t<=0)continue;
      fl.t=max(0,fl.t-dt);fl.mesh.visible=fl.t>0;
      const u=1-fl.t/FLASH;fl.mesh.scale.setScalar(.4+2.2*Math.sqrt(u));fl.mesh.material.opacity=.9*(1-u);
    }
    if(fx)fx.update(dt);
    hud();
  }
  function reset(){
    Object.assign(state,R.ammo(cap()),{blasts:0});
    for(const r of rockets){r.live=false;if(r.mesh)r.mesh.visible=false;}
    for(const fl of flashes){fl.t=0;fl.mesh.visible=false;}
    if(fx)fx.clear();
    quake=quakeAmp=0;shake.pitch=shake.roll=shake.y=0;
    const f=fight.state;f.launched=false;f.rocketLoad=-1;f.rocketLoaded=true;
    hud();
  }
  fight.setLauncher(fire);
  return {state,update,fire,explode,reset,shake,last,
    // Rockets in flight, for checks.
    flying:()=>rockets.filter(r=>r.live).length};
}
