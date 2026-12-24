'use strict';
// The flamethrower: a fuel tank, a short cone of fire from the eye that burns the creature and the
// egg and melts ice, and a pooled stream of flame billboards drawn from the nozzle.
const flameRules = (() => {
  const FUEL=5,DELAY=1,REFILL=8,RESTART=.1,RANGE=6,HALF=8*Math.PI/180,RATE=2.5,SLOPE=Math.tan(HALF);
  // One step of the tank. s={fuel 0..1, idle: seconds since the flame stopped, dry: locked out until
  // RESTART}. want: trigger held with the flamethrower ready. tank: seconds of flame in a full tank (a bigger
  // one refills in the same time). Returns whether flame comes out.
  function fuel(s,want,dt,tank=FUEL){
    if(s.dry&&s.fuel>=RESTART-1e-9)s.dry=false;
    const on=want&&!s.dry&&s.fuel>0;
    if(on){s.idle=0;s.fuel-=dt/tank;if(s.fuel<1e-9){s.fuel=0;s.dry=true;}}
    else{
      const over=Math.max(0,s.idle+dt-Math.max(s.idle,DELAY));
      s.idle+=dt;s.fuel=s.fuel+over/REFILL>1-1e-9?1:s.fuel+over/REFILL;
    }
    return on;
  }
  // A target sphere (centre c, radius r) is in the flame if its near side is within RANGE of the eye e
  // and it overlaps the cone around the unit view direction d.
  function reaches(e,d,c,r){
    const x=c.x-e.x,y=c.y-e.y,z=c.z-e.z,dist=Math.hypot(x,y,z),along=x*d.x+y*d.y+z*d.z;
    if(dist-r>RANGE||along<=0)return false;
    return Math.sqrt(Math.max(0,dist*dist-along*along))<=along*SLOPE+r;
  }
  return {FUEL,DELAY,REFILL,RESTART,RANGE,HALF,RATE,fuel,reaches};
})();

// scene may be null (tests): then nothing is drawn. fight.nozzle is the nozzle's world position.
function flameSystem(scene,player,fight){
  const {RANGE,RATE}=flameRules,{sin,min,max,exp,random}=Math,V=THREE.Vector3;
  const state={fuel:1,idle:0,dry:false,on:false,enemy:0,egg:0};
  const eye=new V(),dir=new V(),c=new V(),hit=new V(),ray=new THREE.Ray(),euler=new THREE.Euler(0,0,0,'YXZ');
  let puff=0,scorch=0,reach=RANGE,shown='';
  // In the flame: inside range and cone, with no rock between the eye and the target.
  function touches(c,r){
    if(!flameRules.reaches(eye,dir,c,r))return false;
    ray.origin.copy(eye);ray.direction.copy(c).sub(eye);
    const d=ray.direction.length();ray.direction.divideScalar(d);
    return fight.wallDistance(ray)>=d-r;
  }
  function melt(c){fight.spark(c,'ice',14);audio.melt();}
  // Contact time builds up hits at RATE a second; each whole hit goes through the normal damage path.
  function burn(dt){
    const rate=RATE*upgrades.val('flame','damage',1);
    const f=fight.state,fr=f.frozen,e=fight.enemy,egg=fight.egg.position;
    if(e.hp&&touches(c.set(e.x,world.height(e.x,e.z)+.45,e.z),.45)){
      if(fr.enemy>0){fr.enemy=0;melt(c);}
      state.enemy+=rate*dt;
      // Each hit burns off the leg nearest the player, then the core ('burn', limbs.js).
      while(state.enemy>=1&&e.hp){state.enemy--;if(fight.damageEnemy(c,false,'burn'))state.enemy=0;}
    }
    if(f.eggHP&&fight.live!==false&&touches(c.set(egg.x,egg.y+1.06,egg.z),.85)){
      if(fr.egg>0){fr.egg=0;melt(c);}
      state.egg+=rate*dt;
      while(state.egg>=1&&f.eggHP){state.egg--;fight.damageEgg(c);}
    }
    // (A level's own creatures: world.foes.burn, safe-room.js.)
    if(world.foes&&world.foes.burn)world.foes.burn(rate*dt,eye,dir,touches);
    world.holes.forEach(({mouth:[x,z]},i)=>{
      if(fr.holes[i]>0&&touches(c.set(x,world.height(x,z)+.9,z),1)){fr.holes[i]=0;melt(c);}
    });
  }

  // The stream: pooled points flying from the nozzle toward the aimed point, growing from a
  // yellow-white core through orange to dark red; they splash and fade where the flame is stopped.
  const stream=scene&&(()=>{
    const N=128,SPEED=14,LIFE=.5,RATE=230,pos=new Float32Array(N*3),look=new Float32Array(N*2).fill(1);
    const parts=Array.from({length:N},()=>({p:new V(),v:new V(),age:1,life:1,stop:0,went:0,seed:random()}));
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    geo.setAttribute('look',new THREE.BufferAttribute(look,2));
    const points=new THREE.Points(geo,new THREE.ShaderMaterial({
      uniforms:{pixelScale:shaders.uniforms.pixelScale},transparent:true,depthWrite:false,
      // pixelScale is 0.019 of the render height, so pixelScale/.038 is half the height in pixels.
      vertexShader:`attribute vec2 look;uniform float pixelScale;varying float a,s;
        void main(){
          a=look.x;s=look.y;
          vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
          float size=a<1.?mix(.07,1.05,pow(a,1.1))*(.8+.4*s):0.;
          gl_PointSize=size*projectionMatrix[1][1]*pixelScale/.038/max(.05,-v.z);
        }`,
      fragmentShader:`varying float a,s;
        void main(){
          vec2 u=gl_PointCoord-.5;float d=length(u)*2.;
          float edge=.78+.18*sin(atan(u.y,u.x)*5.+s*40.+a*9.);
          if(d>edge)discard;
          float core=d<edge*.55?1.:0.;
          vec3 c=mix(vec3(1.,.95,.72),vec3(1.,.52,.09),smoothstep(.04,.3,a-core*.08));
          c=mix(c,vec3(.62,.1,.025),smoothstep(.38,.7,a-core*.1));
          c=mix(c,vec3(.2,.045,.03),smoothstep(.7,.95,a));
          gl_FragColor=vec4(c,(1.-smoothstep(.6,1.,a))*(.7+.3*core));
        }`}));
    points.frustumCulled=false;scene.add(points);
    const aimAt=new V(),jit=new V();
    let cursor=0,carry=0;
    function emit(dt){
      const from=fight.nozzle;
      aimAt.copy(eye).addScaledVector(dir,reach);
      const stop=from.distanceTo(aimAt);
      for(carry+=dt*RATE;carry>=1;carry--){
        const q=parts[cursor++%N];
        q.p.copy(from);q.v.copy(aimAt).sub(from).normalize();
        q.v.add(jit.set(random()-.5,random()-.5,random()-.5).multiplyScalar(.14)).normalize().multiplyScalar(SPEED*(.92+random()*.16));
        q.v.x+=player.vx;q.v.z+=player.vz;
        Object.assign(q,{age:random()*.02,life:LIFE*(.9+random()*.2),stop,went:0,seed:random()});
      }
    }
    return {
      update(dt){
        if(state.on)emit(dt);else carry=0;
        const drag=exp(-dt*.6);
        // Written oldest first, so the newer flame near the nozzle is drawn over the older, farther flame.
        parts.forEach((q,j)=>{
          const i=(j-cursor%N+N)%N;
          if(q.age<q.life){
            q.age+=dt;q.v.multiplyScalar(drag);q.v.y+=1.6*dt;
            q.went+=q.v.length()*dt;q.p.addScaledVector(q.v,dt);
            if(q.went>=q.stop){
              q.v.multiplyScalar(.1).add(jit.set(random()-.5,random()*.7,random()-.5).multiplyScalar(2.6));
              q.life=min(q.life,q.age+.17);q.stop=Infinity;
            }
          }
          q.p.toArray(pos,i*3);look[i*2]=min(1,q.age/q.life);look[i*2+1]=q.seed;
        });
        geo.attributes.position.needsUpdate=geo.attributes.look.needsUpdate=true;
      },
      clear(){for(const q of parts)q.age=q.life=1;look.fill(1);geo.attributes.look.needsUpdate=true;carry=0;}
    };
  })();

  function hud(){
    const w=(state.fuel*100).toFixed(1)+'%';
    if(w+state.dry===shown)return;
    shown=w+state.dry;
    document.getElementById('fuelFill').style.width=w;
    document.getElementById('fuel').classList.toggle('dry',state.dry);
  }
  // Stops the flame and its roar at once: pause, round reset.
  function halt(){
    if(state.on)audio.roar(false);
    state.on=fight.state.burning=false;puff=0;
  }
  function update(dt){
    const f=fight.state,want=!!f.held&&f.weapon==='flame'&&!f.swap&&f.eggHP>0,was=state.on;
    state.on=flameRules.fuel(state,want,dt,(typeof ENDLESS!=='undefined'&&ENDLESS)?Infinity:flameRules.FUEL*upgrades.val('flame','ammo',1));f.burning=state.on;
    if(state.on!==was)audio.roar(state.on);
    // Trigger held with nothing to burn: a dry puff, repeated while held.
    if(want&&!state.on){if((puff-=dt)<=0){puff=.55;audio.dry();}}else puff=0;
    if(state.on){
      const p=player;
      eye.set(p.x,p.y+(p.eye||1.68)+sin(p.step)*p.bob*.004-p.kick,p.z);
      dir.set(0,0,-1).applyEuler(euler.set(p.pitch,p.yaw,0));
      burn(dt);
      ray.origin.copy(eye);ray.direction.copy(dir);
      const r=fight.hitScan(ray,RANGE);reach=r.what?r.dist:RANGE;
      if(r.what&&(scorch-=dt)<=0){scorch=.06;fight.spark(ray.at(max(0,reach-.05),hit),'rock',2);}
    }
    if(stream)stream.update(dt);
    hud();
  }
  return {state,update,halt,
    reset(){Object.assign(state,{fuel:1,idle:0,dry:false,enemy:0,egg:0});halt();if(stream)stream.clear();hud();}
  };
}
