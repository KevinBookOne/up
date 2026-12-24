'use strict';
// One placeable turret: it turns toward the creature when it can see it and fires until its
// shots are spent, then breaks apart and a new one is ready after the recharge.
function turretSystem(scene,player,fight,notify){
  const PLACE=1.6,RANGE=9,INTERVAL=.6,SHOTS=12,RECHARGE=12,PICKUP=2.5,TURN=8,ALIGN=.15,MUZZLE=.75;
  const {sin,cos,atan2,hypot,min,max,abs,random,PI}=Math,V=THREE.Vector3;
  const state={mode:'ready',shots:SHOTS,cool:0,x:0,y:0,z:0,cap:SHOTS};
  // The shots it holds at its level (upgrades.js).
  const full=()=>upgrades.ammo('turret',SHOTS);
  const part=(name,geos,color,emissive,metalness,roughness)=>{
    const positions=[],normals=[],indices=[];
    for(const g of geos){
      const base=positions.length/3;
      positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
      for(const i of g.index.array)indices.push(base+i);
      g.dispose();
    }
    return buildPart({name,positions,normals,indices,color,emissive,metalness,roughness},{value:0},false);
  };
  // Three splayed legs under a post; the head turns on the post at muzzle height, barrel along -z.
  const root=new THREE.Group(),head=new THREE.Group(),legs=[],up=new V(0,1,0);
  for(let i=0;i<3;i++){
    const a=i*PI*2/3,foot=new V(cos(a)*.3,0,sin(a)*.3),top=new V(cos(a)*.05,.42,sin(a)*.05),dir=top.clone().sub(foot);
    legs.push(new THREE.CylinderGeometry(.022,.03,dir.length(),6)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,dir.clone().normalize()))
      .translate(...foot.add(top).multiplyScalar(.5).toArray()));
  }
  const light=part('turretLight',[new THREE.SphereGeometry(.028,8,6).translate(0,.085,.05)],0x1a1206,0xffa020,.2,.5);
  const AMBER=light.material.uniforms.lit.value,GREEN=new THREE.Color(0x30ff50).convertLinearToSRGB();
  root.add(part('turretLegs',legs,0x15161a,0,.7,.4),
    part('turretBody',[new THREE.CylinderGeometry(.08,.11,.3,8).translate(0,.5,0),new THREE.CylinderGeometry(.035,.035,.12,6).translate(0,.68,0)],0x2b2e35,0,.8,.35),head);
  head.position.y=MUZZLE;head.add(light,part('turretHead',[new THREE.BoxGeometry(.2,.14,.26),
    new THREE.CylinderGeometry(.026,.026,.36,8).rotateX(PI/2).translate(0,.01,-.3)],0x2b2e35,0,.8,.35));
  const flame=new THREE.Group();
  head.add(flame);flame.position.set(0,.01,-.48);
  for(let i=0;i<5;i++){
    const mesh=new THREE.Mesh(new THREE.ConeGeometry(i?.035:.06,i?.2:.32,6),
      new THREE.MeshBasicMaterial({color:i?0xff8a2a:0xfff0c8,transparent:true,opacity:i?.75:1,blending:THREE.AdditiveBlending,depthWrite:false}));
    const a=i*PI/2,dir=new V(i?cos(a):0,i?sin(a):0,-1.4).normalize();
    mesh.quaternion.setFromUnitVectors(up,dir);
    mesh.position.copy(dir).multiplyScalar(i?.08:.13);flame.add(mesh);
  }
  root.visible=flame.visible=false;scene.add(root);
  const muzzle=new V(),ray=new THREE.Ray(),hit=new V();
  let yaw=0,flash=0,shown='';const FREE=(typeof ENDLESS!=='undefined'&&ENDLESS);// (test rooms)
  function hud(){
    const m=state.mode,w=(m==='recharging'?1-state.cool/RECHARGE:state.shots/state.cap)*100+'%',n=FREE?'∞':String(state.shots).padStart(2,'0');
    const t=m==='placed'?'DEPLOYED '+n:m==='recharging'?'RECHARGING':state.shots<state.cap?'READY '+n:'READY';
    if(w+t!==shown){
      shown=w+t;
      document.getElementById('turretFill').style.width=w;document.getElementById('turretText').textContent=t;
    }
  }
  function hide(){root.visible=flame.visible=false;flash=0;}
  function update(dt){
    flash=max(0,flash-dt);flame.visible=flash>0;
    // A new level: the added shots are in it at once.
    const cap=full();
    if(cap!==state.cap){if(state.mode!=='recharging')state.shots=min(cap,state.shots+max(0,cap-state.cap));state.cap=cap;}
    // Rounding left by summed steps is dropped, so 12 s of steps is exactly 12 s.
    state.cool=state.cool-dt>1e-9?state.cool-dt:0;
    if(state.mode==='recharging'){
      if(!state.cool)Object.assign(state,{mode:'ready',shots:state.cap});
    }else if(state.mode==='placed'){
      // The creature, if alive, within range and the first thing on the line from the muzzle.
      const target=fight.state.eggHP?fight.enemyTarget():null,d=target?muzzle.distanceTo(target):Infinity;
      let range=null,struck=null;
      if(d>0&&d<=RANGE){
        ray.origin.copy(muzzle);ray.direction.copy(target).sub(muzzle).divideScalar(d);
        const r=fight.hitScan(ray,RANGE);
        // (target: a level's own creature, if fight.enemyTarget gives those, safe-room.js.)
        if(r.what==='enemy'||r.what==='target'){range=r.dist;struck=r.hitT;}
      }
      light.material.uniforms.lit.value=range===null?AMBER:GREEN;
      if(range!==null){
        const want=atan2(-ray.direction.x,-ray.direction.z),turn=atan2(sin(want-yaw),cos(want-yaw));
        yaw+=max(-TURN*dt,min(TURN*dt,turn));head.rotation.y=yaw;
        if(abs(atan2(sin(want-yaw),cos(want-yaw)))<ALIGN&&!state.cool){
          state.cool=INTERVAL;if(!FREE)state.shots--;flash=.06;flame.rotation.z=random()*PI;
          fight.damageEnemy(ray.at(range,hit),true);fight.again(upgrades.hits('turret')-1,hit,struck);audio.turret();
          if(!state.shots){
            fight.spark(hit.copy(root.position).setY(root.position.y+.5),'rock',40);audio.breakup();
            hide();Object.assign(state,{mode:'recharging',cool:RECHARGE});
          }
        }
      }
    }
    hud();
  }
  return {state,update,
    toggle(){
      if(state.mode==='ready'){
        const x=player.x-sin(player.yaw)*PLACE,z=player.z-cos(player.yaw)*PLACE;
        const y=world.placeAt(x,z,player.y);
        if(y===null)return notify("Can't place here");
        // cool carries over from before a pickup, so re-placing does not skip the firing interval.
        Object.assign(state,{mode:'placed',x,y,z});
        root.position.set(x,y,z);muzzle.set(x,root.position.y+MUZZLE,z);
        head.rotation.y=yaw=player.yaw;light.material.uniforms.lit.value=AMBER;root.visible=true;
      }else if(state.mode==='placed'&&hypot(player.x-state.x,player.z-state.z)<=PICKUP){
        state.mode='ready';hide();
      }
      hud();
    },
    reset(){const cap=full();Object.assign(state,{mode:'ready',shots:cap,cap,cool:0});hide();hud();}
  };
}
