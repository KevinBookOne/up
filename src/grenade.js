'use strict';
// One freeze grenade: thrown from the eye, it bursts on first contact or when the fuse runs out,
// and a new one is ready a set time after each throw.
// Upgraded (upgrades.js): ammo, the next one is ready sooner, so more in the same time; damage, a wider freeze.
function grenadeSystem(scene,player,fight){
  const SPEED=14,GRAVITY=20.5,FUSE=2.5,RADIUS=3,RECHARGE=8;
  const V=THREE.Vector3,state={cool:0,live:false,full:RECHARGE,radius:RADIUS};
  const geo=new THREE.IcosahedronGeometry(.09,0);
  const ball=buildPart({name:'grenade',positions:geo.attributes.position.array,normals:geo.attributes.normal.array,
    color:0x5fb8f0,emissive:0x0e3c5a,metalness:.6,roughness:.2},{value:0},false,{value:.35});
  geo.dispose();ball.visible=false;scene.add(ball);
  const pos=new V(),vel=new V(),move=new V(),ray=new THREE.Ray(),euler=new THREE.Euler(0,0,0,'YXZ');
  let fuse=0,shown='';
  function hud(){
    const w=(1-state.cool/state.full)*100+'%';
    if(w!==shown)document.getElementById('nadeFill').style.width=shown=w;
  }
  // A brief icy shell grows to the freeze radius and fades, so the burst reads from afar.
  const shell=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0xbfeaff,
    transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  shell.visible=false;scene.add(shell);
  const GLOW=.3;let glow=0;
  function burst(point){
    state.radius=RADIUS*upgrades.val('grenade','damage',1);
    fight.freezeAt(point,state.radius);fight.spark(point,'ice',40);audio.freeze();
    ball.visible=state.live=false;shell.position.copy(point);glow=GLOW;
  }
  function update(dt){
    state.cool=Math.max(0,state.cool-dt);
    glow=Math.max(0,glow-dt);shell.visible=glow>0;
    if(glow){const k=1-glow/GLOW;shell.scale.setScalar(state.radius*(.25+.75*Math.sqrt(k)));shell.material.opacity=.45*(1-k);}
    if(state.live){
      fuse-=dt;vel.y-=GRAVITY*dt;
      move.copy(vel).multiplyScalar(dt);
      const length=move.length();
      ray.origin.copy(pos);ray.direction.copy(move).divideScalar(length);
      const {dist}=fight.hitScan(ray,length);
      if(dist<Infinity){
        // The hit test's lava plane is y=0; lava bursts sit just above it.
        ray.at(dist,pos);
        pos.y=Math.max(pos.y,world.hazardTop(pos.x,pos.z));
        burst(pos);
      }else{
        pos.add(move);
        const ground=world.groundBelow(pos.x,pos.y,pos.z);
        if(pos.y<=ground){pos.y=ground;burst(pos);}
        else if(fuse<=0)burst(pos);
        else{
          // Shown once clear of the camera's near plane.
          ball.visible=fuse<FUSE-.05;ball.position.copy(pos);ball.rotation.x+=dt*11;ball.rotation.y+=dt*7;
        }
      }
    }
    hud();
  }
  return {state,update,
    throw(){
      if(state.cool>0||state.live||!fight.state.eggHP)return;
      const p=player;
      pos.set(p.x,p.y+(p.eye||1.68)+Math.sin(p.step)*p.bob*.004-p.kick,p.z);
      vel.set(0,0,-1).applyEuler(euler.set(p.pitch,p.yaw,0,'YXZ')).multiplyScalar(SPEED);
      fuse=FUSE;state.live=true;state.cool=state.full=(typeof ENDLESS!=='undefined'&&ENDLESS)?.5:RECHARGE/upgrades.val('grenade','ammo',1);
      hud();
    },
    reset(){state.cool=glow=0;state.live=ball.visible=shell.visible=false;hud();}
  };
}
