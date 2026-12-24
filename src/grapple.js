'use strict';
// The grappling hook: Q fires a hook along the view that bites rock within reach and reels the player
// toward it until a release; a steel cable runs from low left of the view to the hook.
const grappleRules = (() => {
  const RANGE=22,SPEED=60,ACCEL=30,MAX=16,GRAVITY=.35,AIR=12,NEAR=2,ANGLE=100,HOLD=3,HOP=4,SIGHT=.75;
  // A shot at rock dist metres along the view (Infinity: none): whether it bites, and the hook's flight.
  const cast=dist=>({stick:dist<=RANGE,time:Math.min(dist,RANGE)/SPEED});
  // One step of reeling: velocity v gains ACCEL*dt along the rope from point p to anchor a, with that
  // component held to MAX; the part across the rope is left as it is, so swings carry.
  function pull(v,p,a,dt){
    let x=a.x-p.x,y=a.y-p.y,z=a.z-p.z;const d=Math.hypot(x,y,z);
    if(!d)return v;
    x/=d;y/=d;z/=d;
    const along=v.x*x+v.y*y+v.z*z,k=Math.min(MAX,along+ACCEL*dt)-along;
    v.x+=x*k;v.y+=y*k;v.z+=z*k;
    return v;
  }
  // Why the hook lets go, or null. s={dist: chest to anchor (m), angle: view to anchor (deg),
  // time: attached (s), blocked: rock between the eye and the anchor}.
  const release=s=>s.dist<NEAR?'near':s.blocked?'blocked':s.angle>ANGLE?'look':s.time>=HOLD-1e-9?'time':null;
  const hop=p=>{p.vy=Math.max(p.vy,HOP);};
  // The moment the hook bites: the player stops dead, so the reel starts from a standstill. Every place
  // that would carry speed into a later step is cleared: velocity, the fling of an earlier release or a
  // rocket shove, a landing skid, a slide and its unspent kick, and a jump still queued from before.
  // The eye height is left to its spring.
  function attach(p){
    p.vx=p.vy=p.vz=0;
    p.fling=p.skid=p.sliding=false;p.boost=0;p.jumpWait=0;
    return p;
  }
  return {RANGE,SPEED,ACCEL,MAX,GRAVITY,AIR,NEAR,ANGLE,HOLD,HOP,SIGHT,cast,pull,release,hop,attach};
})();

// scene may be null (tests): then nothing is drawn. The game's movement calls pull(dt) while
// state.mode is 'hooked' and reads player.fling/skid, which a release sets; the bite stops the player.
function grappleSystem(scene,player,fight){
  const R=grappleRules,{sin,min,max,abs,hypot,acos,PI}=Math,V=THREE.Vector3,REEL=90,LOOK=1/30;
  const state={mode:'ready',time:0,metres:0,why:''};
  const eye=new V(),dir=new V(),aim=new V(),from=new V(),to=new V(),chest=new V(),anchor=new V(),tip=new V(),vel=new V();
  const launch=new V(),end=new V(),ray=new THREE.Ray(),euler=new THREE.Euler(0,0,0,'YXZ');
  let flight=0,reach=0,stick=false,reel=0,lx=0,ly=0,lz=0,sight=0,blocked=false;
  function look(){
    const p=player;
    eye.set(p.x,p.y+(p.eye||1.68)+sin(p.step)*p.bob*.004-p.kick,p.z);
    dir.set(0,0,-1).applyEuler(euler.set(p.pitch,p.yaw,0));
  }

  // The cable: a ribbon from z=0 to z=1 of its object, stretched from the launch point to the hook and
  // turned to face the camera in the vertex shader, at least 4.5 pixels wide at any distance: steel with
  // a light upper edge and a near-black lower one, so it reads over both rock and lava.
  const cable=scene&&(()=>{
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-1,0,1,1,0,1],3));
    geo.setIndex([0,1,2,2,1,3]);
    return new THREE.Mesh(geo,new THREE.ShaderMaterial({
      uniforms:{pixelScale:shaders.uniforms.pixelScale},side:THREE.DoubleSide,
      // pixelScale is 0.019 of the render height, so pixelScale/.038 is half the height in pixels.
      vertexShader:`uniform float pixelScale;varying float e;
        void main(){
          vec3 a=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz,b=(modelViewMatrix*vec4(0.,0.,1.,1.)).xyz;
          vec3 c=mix(a,b,position.z),s=cross(normalize(b-a),normalize(-c));
          float l=length(s);s=l>1e-4?s/l:vec3(0.,1.,0.);
          if(s.y<0.)s=-s;
          e=position.x;
          float w=max(.022,4.5*max(.05,-c.z)*.038/(projectionMatrix[1][1]*pixelScale));
          gl_Position=projectionMatrix*vec4(c+s*position.x*w*.5,1.);
        }`,
      fragmentShader:`varying float e;
        void main(){gl_FragColor=vec4(e>.5?vec3(.78,.82,.86):e<-.55?vec3(.025,.025,.03):vec3(.2,.215,.24),1.);}`}));
  })();
  // The hook head: a shank, a point and three barbs splayed wide and swept back, its point along +z,
  // so it reads from behind as well as from the side.
  const head=scene&&(()=>{
    const up=new V(0,1,0),geos=[new THREE.BoxGeometry(.05,.05,.22).translate(0,0,-.11),
      new THREE.ConeGeometry(.055,.1,6).rotateX(PI/2).translate(0,0,.05)];
    for(let i=0;i<3;i++){
      const a=i*PI*2/3+PI/2,d=new V(Math.cos(a)*.88,Math.sin(a)*.88,-.48).normalize();
      geos.push(new THREE.BoxGeometry(.036,.2,.036).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d))
        .translate(...d.clone().multiplyScalar(.1).toArray()));
    }
    const positions=[],normals=[],indices=[];
    for(const g of geos){
      const base=positions.length/3;
      positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
      for(const i of g.index.array)indices.push(base+i);
      g.dispose();
    }
    return buildPart({name:'hook',positions,normals,indices,color:0x6d7682,emissive:0x1b1e23,metalness:.85,roughness:.3},{value:0},false);
  })();
  if(scene){cable.frustumCulled=false;cable.visible=head.visible=false;scene.add(cable,head);}

  function fire(){
    if(state.mode!=='ready'||!fight.state.eggHP)return false;
    look();from.copy(eye);aim.copy(dir);
    ray.origin.copy(eye);ray.direction.copy(dir);
    let d=fight.wallDistance(ray);
    if(d>=80)d=Infinity;
    // The hit test's hazard plane (lava at y=0, the temple's water): the hook stops there but does not bite.
    const lava=dir.y<0&&abs(d+(eye.y-world.hazardY)/dir.y)<1e-4;
    stick=R.cast(d).stick&&!lava;reach=min(d,R.RANGE);flight=0;reel=0;
    if(stick)anchor.copy(eye).addScaledVector(dir,d-.05);
    state.mode='flying';state.why='';audio.hook();
    return true;
  }
  // instant: pause, win and round reset take the cable away at once, without the reel or the zip.
  function release(why){
    if(state.mode!=='hooked')return;
    audio.whirr(false);
    Object.assign(state,{mode:'ready',why});
    const p=player,instant=why==='pause'||why==='win'||why==='reset';
    // Momentum carries: in the air the movement keeps it until landing, on the ground it skids off
    // (or, with the slide key held, slides on).
    p.fling=!p.ground||why==='jump';p.skid=!p.fling;
    if(why==='jump')R.hop(p);
    look();tip.copy(anchor);reel=instant?0:eye.distanceTo(anchor);
    if(!instant)audio.zip();
  }
  function update(dt){
    reel=max(0,reel-REEL*dt);
    const p=player;
    if(state.mode==='flying'){
      flight+=dt;
      if(flight*R.SPEED>=reach-1e-9){
        if(stick&&fight.state.eggHP){
          Object.assign(state,{mode:'hooked',time:0,metres:0});lx=p.x;ly=p.y;lz=p.z;sight=0;blocked=false;
          R.attach(p);
          fight.spark(anchor,'rock',14);audio.clank();audio.whirr(true);
        }else{
          Object.assign(state,{mode:'ready',why:'miss'});
          tip.copy(from).addScaledVector(aim,reach);look();reel=eye.distanceTo(tip);
        }
      }
    }else if(state.mode==='hooked'){
      state.time+=dt;state.metres+=hypot(p.x-lx,p.y-ly,p.z-lz);lx=p.x;ly=p.y;lz=p.z;
      look();
      to.copy(anchor).sub(eye);const d=to.length();to.divideScalar(d);
      // Rock between the eye and the anchor, checked 30 times a second; the last SIGHT metres
      // before the anchor are the surface it is stuck in and do not count.
      if((sight-=dt)<=0){
        sight=LOOK;ray.origin.copy(eye);ray.direction.copy(to);
        blocked=fight.wallDistance(ray)<d-R.SIGHT;
      }
      const angle=acos(max(-1,min(1,to.dot(dir))))*180/PI;
      const why=fight.state.eggHP?R.release({dist:chest.set(p.x,p.y+1,p.z).distanceTo(anchor),angle,time:state.time,blocked}):'win';
      if(why)release(why);
    }
  }
  // Called by the movement step while hooked: reels the player's velocity toward the anchor.
  function pull(dt){
    const p=player;
    R.pull(vel.set(p.vx,p.vy,p.vz),chest.set(p.x,p.y+1,p.z),anchor,dt);
    p.vx=vel.x;p.vy=vel.y;p.vz=vel.z;
  }
  // Places the cable after the camera is set for the frame: from a fixed point low left of the view
  // to the flying hook, the anchor, or the end reeling back in.
  function draw(camera){
    if(!scene)return;
    const show=state.mode!=='ready'||reel>0;
    cable.visible=head.visible=show;
    if(!show)return;
    camera.updateMatrixWorld();camera.localToWorld(launch.set(-.36,-.3,-.4));
    if(state.mode==='flying')end.copy(from).addScaledVector(aim,min(flight*R.SPEED,reach));
    else if(state.mode==='hooked')end.copy(anchor);
    else{
      to.copy(tip).sub(launch);const l=to.length();
      end.copy(launch).addScaledVector(to,l>0?min(1,reel/l):0);
    }
    const l=launch.distanceTo(end);
    if(l<.05){cable.visible=head.visible=false;return;}
    cable.position.copy(launch);cable.lookAt(end);cable.scale.set(1,1,l);
    // Grown with distance so it stays about 8 pixels across.
    head.position.copy(end);head.quaternion.copy(cable.quaternion);head.scale.setScalar(max(1,camera.position.distanceTo(end)*.12));
  }
  return {state,fire,update,pull,draw,
    release,
    // Space while hooked: let go with a hop. True if it let go, so the key does not also jump.
    jump(){if(state.mode!=='hooked')return false;release('jump');return true;},
    reset(){
      release('reset');
      Object.assign(state,{mode:'ready',time:0,metres:0,why:''});reel=0;
      if(scene)cable.visible=head.visible=false;
    }
  };
}
