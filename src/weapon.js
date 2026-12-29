'use strict';
// The first-person handgun: a code-built pistol held in gloved hands, and spring-driven motion
// that makes it behave like something carried by a person. View space: x right, y up, -z ahead.
// Gun frame: origin at the web of the right hand on top of the grip, barrel along -z.
const handgun = (() => {
  const {sin,cos,abs,min,max,tanh,random,ceil,PI}=Math;
  const MAG=15,COOL=.14,RELOAD=2.2,HOLD=2,RECOIL={k:484,c:26},STAGES=[.18,.32,.64,.84];
  const clamp=x=>min(1,max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,k)=>a+(b-a)*k;
  // Poses as [x,y,z,pitch,yaw,roll]; Euler order YXZ, so roll turns the gun about its barrel.
  const CARRY=[.07,-.175,-.33,-.42,.02,-.05], AIM=[.092,-.112,-.37,.015,.05,0];
  const SPRINT=[.012,-.018,.03,.2,.12,-.22];
  // Added in proportion to the eased slide and crouch amounts (0..1): tilted about 12 deg and lowered.
  const SLIDE=[-.025,-.015,-.01,.2,.03,.21],CROUCH=[0,-.006,0,.02,0,.02];
  const RAISE=[.08,.012,-.41,.62,-.2,-.95], RACK=[.05,-.1,-.38,.25,.37,0];
  const LOCK=.024,TRAVEL=.03;

  // Damped spring, semi-implicit Euler. s = {x, v}.
  function spring(s,target,k,c,dt){
    s.v+=(-(s.x-target)*k-s.v*c)*dt;s.x+=s.v*dt;
    return s;
  }
  // The reload's five stages; every value in 0..1.
  function reloadPose(u){
    const [a,b,c,d]=STAGES,r={raise:0,cant:0,magDrop:0,magIn:0,offHand:0,rack:0,slideUp:0,bump:0};
    if(u<=0)return r;
    if(u>=1)return {...r,magIn:1};
    r.raise=r.cant=u<a?ease(u/a):u<d?1:1-ease((u-d)/(1-d));
    if(u>=a&&u<c)r.magDrop=u<b?ease((u-a)/(b-a)):1;
    if(u>=b){
      r.offHand=u<c?ease((u-b)/((c-b)*.5)):u<d?1:1-ease((u-d)/((1-d)*.6));
      r.magIn=u<c?ease((u-b)/((c-b)*.5)-1):1;
    }
    r.bump=max(0,1-abs(u-c)/.04);
    if(u>=c){
      r.slideUp=u<d?ease((u-c)/((d-c)*.4)):1-ease((u-d)/(1-d));
      const t=(u-c)/((d-c)*.6)-2/3;
      if(u<d&&t>0)r.rack=sin(PI*t);
    }
    return r;
  }

  function motion(){
    const S=()=>({x:0,v:0}),pose=CARRY.map(S);
    const aim=S(),flip=S(),push=S(),twist=S(),side=S(),lagYaw=S(),lagPitch=S(),air=S(),kick=S(),shake=S();
    let hold,slam;
    const soft=x=>.075*tanh(x/.075);
    // Back to rest in the carry pose: every spring still, no hold, slide home.
    function reset(){
      for(const s of [aim,flip,push,twist,side,lagYaw,lagPitch,air,kick,shake])s.x=s.v=0;
      pose.forEach((s,j)=>{s.x=CARRY[j];s.v=0;});hold=slam=0;
    }
    reset();
    return {reset,step(i,dt){
      const n=max(1,ceil(dt*120-1e-6)),h=dt/n;
      if(i.fired){
        // The kick's impulse is raised by the share the first substep's damping removes, so its
        // peak stays near 0.6 deg at any frame rate.
        hold=HOLD;slam=.07;
        flip.v+=6.9;push.v+=1.76;twist.v+=(random()-.5)*2.4;side.v+=(random()-.5)*.5;kick.v+=.42/(1-24*h);
      }
      lagYaw.v+=1.5*tanh(i.dx*.0037);lagPitch.v+=1.5*tanh(i.dy*.0037);
      if(i.landed){air.v-=min(9,i.landed)*.05;shake.v-=min(9,i.landed)*.04;}
      const sprint=i.sprint&&i.speed>1?1:0,reloading=i.reload>=0,r=reloadPose(reloading?i.reload:0);
      if(sprint||reloading)hold=0;
      const sl=i.slide||0,cr=i.crouch||0,walk=i.ground?min(1.85,i.speed/4.65)*(1-sl):0,s=i.stride,t=i.clock;
      for(let k=0;k<n;k++){
        hold=max(0,hold-h);slam=max(0,slam-h);
        spring(aim,hold>0?1:0,hold>0?1600:81,hold>0?80:18,h);
        const a=clamp(aim.x),swing=walk*(1+sprint)*(1-.6*a);
        // Figure-eight bob: across once per two steps, down on every footstep.
        const bob=[sin(s)*.007*swing,(sin(s)**2-.5)*.008*swing+sin(t*1.8)*.001,0,
          cos(2*s)*.01*swing,0,sin(s)*.035*swing+sin(t*.9)*.012];
        bob[0]+=sin(t*.9)*.002;
        for(let j=0;j<6;j++){
          let target=mix(CARRY[j],AIM[j],a)+SPRINT[j]*sprint+SLIDE[j]*sl+CROUCH[j]*cr;
          target=mix(target,mix(RAISE[j],RACK[j],r.slideUp),j===5?r.cant:r.raise);
          target+=bob[j]+[0,.01,-.01,.06,0,0][j]*r.bump+[0,0,-.01,0,0,0][j]*r.rack;
          spring(pose[j],target,900,42,h);
        }
        for(const x of [flip,push,twist,side])spring(x,0,RECOIL.k,RECOIL.c,h);
        spring(lagYaw,0,144,10.8,h);spring(lagPitch,0,144,10.8,h);
        spring(air,i.ground?0:min(.02,max(-.008,i.vy*.0025)),150,12,h);
        spring(kick,0,400,24,h);spring(shake,0,900,15,h);
      }
      const a=clamp(aim.x),ly=soft(lagYaw.x),lp=soft(lagPitch.x),p=pose.map(x=>x.x);
      // The rack releases the locked slide once it is pulled past its peak.
      const released=reloading&&i.reload>STAGES[2]+(STAGES[3]-STAGES[2])*.7;
      return {
        pos:[p[0]+side.x-ly*.06,p[1]+air.x+lp*.05,p[2]+push.x],
        rot:[p[3]+flip.x+lp,p[4]+ly+side.x*1.5,p[5]+twist.x+ly*.4],
        slide:max(TRAVEL*slam/.07,TRAVEL*r.rack,i.empty&&!released?LOCK:0),
        magDrop:r.magDrop,magIn:r.magIn,offHand:max(r.offHand,clamp((a-.35)/.5)),aimed:a,
        reload:reloading?i.reload:-1,slideUp:r.slideUp,rack:r.rack,
        cam:{pitch:kick.x+.004*r.bump,roll:sin(s)*.005*walk+.045*r.raise,y:shake.x}
      };
    }};
  }

  // Pistol and hands in the gun frame. apply(result) poses them from a motion step.
  function build(buildPart,flash){
    const V=THREE.Vector3,GRIP=.3;
    const part=(name,geos,color,metalness,roughness,emissive)=>{
      const positions=[],normals=[],indices=[];
      for(const g of geos){
        const base=positions.length/3;
        positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
        for(const i of g.index.array)indices.push(base+i);
        g.dispose();
      }
      return buildPart({name,positions,normals,indices,color,emissive,metalness,roughness},flash,true);
    };
    const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    const tube=(r0,r1,l,y)=>new THREE.CylinderGeometry(r1,r0,l,8).translate(0,y+l/2,0);
    // Grip frame: down the grip and back, origin at the grip's centre.
    const gripAt=new V(0,-.052,.016),axis=new V(0,-cos(GRIP),sin(GRIP));
    const inGrip=g=>g.rotateX(-GRIP).translate(gripAt.x,gripAt.y,gripAt.z);
    const group=new THREE.Group(),slide=new THREE.Group(),mag=new THREE.Group(),off=new THREE.Group();
    group.rotation.order='YXZ';
    // Tones chosen to stay apart at 270 rows: black polymer frame, lighter steel slide with a
    // bright top edge, mid-grey gloves with lighter fingers, light grey sleeves.
    const POLY=0x101113,STEEL=0x4b5157,EDGE=0x9aa0aa,GLOVE=0x404349,KNUCKLE=0x5c6067,SLEEVE=0x80848c,HEM=0x2a2c30;
    const COOL_GREY=0x080c10;
    group.add(slide,mag,off,
      part('frame',[box(.026,.02,.165,0,.018,-.075),box(.026,.012,.026,0,.022,.032),inGrip(box(.03,.118,.048,0,0,0)),
        box(.006,.028,.007,0,-.012,-.104),box(.006,.006,.062,0,-.027,-.074),box(.02,.004,.05,0,.007,-.125)],POLY,.05,.85),
      part('trigger',[box(.005,.019,.006,0,-.007,-.06),box(.003,.004,.022,-.0145,.024,-.035)],0x2c2f34,.3,.5),
      part('gloveR',[inGrip(box(.016,.07,.056,.023,-.006,.004)),inGrip(box(.044,.026,.02,.006,.042,.034)),
        inGrip(box(.04,.05,.024,.008,-.04,.034)),inGrip(box(.036,.03,.04,.006,-.075,.03))],GLOVE,.05,.9),
      part('fingersR',[...[0,1,2].flatMap(i=>[inGrip(box(.046,.018,.02,.006,-.008-.022*i,-.034)),inGrip(box(.012,.016,.03,-.021,-.008-.022*i,-.017))]),
        box(.01,.012,.038,.018,-.006,-.033),box(.012,.011,.012,.009,-.011,-.057),
        box(.012,.014,.05,-.02,.016,-.03),box(.016,.02,.032,-.017,.008,.01)],KNUCKLE,.05,.85));
    slide.add(part('slide',[box(.028,.03,.2,0,.043,-.07)],STEEL,.1,.6,COOL_GREY),
      part('slideEdge',[box(.018,.003,.172,0,.0595,-.082),...[0,1,2,3,4].map(i=>box(.0305,.022,.0035,0,.042,.026-.008*i))],EDGE,.15,.5,COOL_GREY),
      part('sights',[box(.005,.008,.008,0,.063,-.162),box(.007,.009,.009,-.0085,.063,.022),box(.007,.009,.009,.0085,.063,.022),
        box(.012,.0035,.03,.0045,.0605,-.03),new THREE.CylinderGeometry(.0042,.0042,.004,8).rotateX(PI/2).translate(0,.044,-.18)],0x050506,.1,.8),
      part('barrel',[new THREE.CylinderGeometry(.0078,.0078,.012,8).rotateX(PI/2).translate(0,.044,-.173),box(.008,.002,.024,.0045,.0618,-.03)],0x8a8f98,.3,.4,COOL_GREY));
    // The magazine group sits in the grip frame; its body is hidden inside the grip while seated.
    mag.rotation.x=-GRIP;
    mag.add(part('mag',[box(.024,.12,.042,0,.002,0)],STEEL,.1,.6),part('magBase',[box(.033,.011,.054,0,-.064,.002)],0x25272b,.05,.8));
    // Forearms taper from the wrist to the elbow; each has a glove cuff and a dark hem at the wrist.
    const sleeveGeo=()=>tube(.021,.032,1,0);
    const cuff=()=>{const g=new THREE.Group();g.add(part('cuff',[tube(.0235,.025,.032,-.004)],GLOVE,.05,.9),part('hem',[tube(.0245,.025,.008,.028)],HEM,.05,.9));return g;};
    const sleeveR=part('sleeveR',[sleeveGeo()],SLEEVE,.05,.9),sleeveL=part('sleeveL',[sleeveGeo()],SLEEVE,.05,.9),cuffR=cuff(),cuffL=cuff();
    group.add(sleeveR,cuffR);
    // Left hand: origin at the palm, palm facing +x, fingers up and curled over toward +x, wrist at -y.
    off.add(part('gloveL',[box(.024,.068,.06,-.002,-.004,0),box(.026,.03,.05,-.003,-.045,0)],GLOVE,.05,.9),
      part('fingersL',[...[0,1,2,3].flatMap(i=>{const z=-.0225+.015*i;return [box(.016,.026,.013,0,.042,z),box(.026,.013,.013,.016,.054,z)];}),
        box(.014,.016,.042,.012,-.02,-.042)],KNUCKLE,.05,.85),sleeveL,cuffL);
    const WRIST_R=new V(.008,-.105,.07),WRIST_L=new V(-.004,-.062,0);
    const ELBOW_R=new V(.2,-.44,-.2),ELBOW_L=new V(-.32,-.42,-.26),HIDE=new V(-.22,-.2,.03),DOWN=new V(-.45,-1,0);
    // Left-hand placements in the gun frame: [position, rotation]. Beside the grip when aiming,
    // palm up under the magazine, palm down over the slide.
    const turn=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
    const SUPPORT=[new V(-.034,-.05,-.004),turn(.2,0,-.35)];
    const UNDER=[axis.clone().multiplyScalar(.085).add(gripAt),turn(-GRIP,0,0).multiply(turn(0,-PI,PI/2))];
    const OVER=[new V(0,.075,-.02),turn(0,0,-PI/2)];
    const q=new THREE.Quaternion(),inv=new THREE.Quaternion(),up=new V(0,1,0),w=new V(),dir=new V(),hide=new V(),drop=new V();
    function reach(sleeve,cuff,wrist,elbow){
      sleeve.position.copy(wrist);cuff.position.copy(wrist);
      sleeve.parent.localToWorld(w.copy(wrist));
      dir.copy(elbow).sub(w);
      sleeve.scale.set(1,dir.length(),1);
      sleeve.parent.getWorldQuaternion(q).invert();
      sleeve.quaternion.setFromUnitVectors(up,dir.applyQuaternion(q).normalize());
      cuff.quaternion.copy(sleeve.quaternion);
    }
    function apply(o){
      group.position.fromArray(o.pos);group.rotation.set(o.rot[0],o.rot[1],o.rot[2]);
      slide.position.z=o.slide;
      inv.copy(group.quaternion).invert();
      hide.copy(HIDE).applyQuaternion(inv).multiplyScalar(1-o.offHand);
      const u=o.reload,inHand=u>=STAGES[1]&&u<STAGES[2];
      // Magazine: seated, falling out of view, or carried up into the grip by the left hand.
      mag.position.copy(gripAt);mag.visible=true;
      if(o.magDrop>0&&o.magIn<1){
        if(!inHand){
          drop.copy(DOWN).applyQuaternion(inv).multiplyScalar(o.magDrop**2*.32);
          mag.position.addScaledVector(axis,.045*min(1,o.magDrop*3)).add(drop);
          mag.visible=o.magDrop<1;
        }else{
          mag.position.addScaledVector(axis,.1*(1-o.magIn)).add(hide);
          mag.visible=o.offHand>0;
        }
      }
      off.visible=o.offHand>0;
      off.position.copy(SUPPORT[0]);off.quaternion.copy(SUPPORT[1]);
      if(u>=STAGES[1]){
        const k=u>=STAGES[3]?1:u>=STAGES[2]?o.slideUp:0;
        off.position.copy(UNDER[0]).addScaledVector(axis,inHand?.1*(1-o.magIn):0).lerp(OVER[0],k);
        off.position.z+=.035*o.rack;
        off.quaternion.copy(UNDER[1]).slerp(OVER[1],k);
      }
      off.position.add(hide);
      group.updateMatrixWorld(true);
      reach(sleeveR,cuffR,WRIST_R,ELBOW_R);
      if(off.visible)reach(sleeveL,cuffL,WRIST_L,ELBOW_L);
    }
    return {group,slide,mag,off,muzzle:[0,.044,-.182],apply};
  }

  return {MAG,COOL,RELOAD,HOLD,RECOIL,STAGES,spring,reloadPose,motion,build};
})();

// The first-person flamethrower: a fuel tank on the left of the body, a vented barrel shroud with a
// flared nozzle and a pilot flame under it, held low at the right hip in both hands.
// Frame: origin at the web of the right hand on top of the rear grip, barrel along -z.
const flamer = (() => {
  const {sin,cos,min,max,tanh,random,ceil,PI}=Math,{spring}=handgun;
  // Poses as [x,y,z,pitch,yaw,roll], Euler order YXZ.
  const CARRY=[.19,-.158,-.4,-.03,.2,-.08],SPRINT=[.02,-.035,.05,.16,.3,-.24],PUSH=[0,-.003,.016,.03,0,.01];
  const SLIDE=[-.015,-.03,.01,.04,.02,.21],CROUCH=[0,-.008,0,.015,0,.02];
  const AMP=[.004,.003,.003,.02,.016,.026];
  function motion(){
    const S=()=>({x:0,v:0}),pose=CARRY.map(S),shake=CARRY.map(S);
    const fire=S(),lagYaw=S(),lagPitch=S(),air=S(),land=S(),tremble=S();
    const soft=x=>.075*tanh(x/.075);
    function reset(){
      for(const s of [...shake,fire,lagYaw,lagPitch,air,land,tremble])s.x=s.v=0;
      pose.forEach((s,j)=>{s.x=CARRY[j];s.v=0;});
    }
    reset();
    // i: as the handgun's, with firing instead of fired/reload.
    return {reset,step(i,dt){
      const n=max(1,ceil(dt*120-1e-6)),h=dt/n;
      lagYaw.v+=1.2*tanh(i.dx*.0037);lagPitch.v+=1.2*tanh(i.dy*.0037);
      if(i.landed)land.v-=min(9,i.landed)*.05;
      const sl=i.slide||0,cr=i.crouch||0;
      const sprint=i.sprint&&i.speed>1&&!i.firing?1:0,walk=i.ground?min(1.85,i.speed/4.65)*(1-sl):0,s=i.stride,t=i.clock;
      for(let k=0;k<n;k++){
        spring(fire,i.firing?1:0,160,24,h);
        const f=max(0,fire.x),swing=walk*(1+sprint)*(1-.4*f);
        // A heavier figure-eight than the handgun's: across once per two steps, down on every step.
        const bob=[sin(s)*.01*swing+sin(t*.9)*.002,(sin(s)**2-.5)*.012*swing+sin(t*1.8)*.0012,0,
          cos(2*s)*.014*swing,sin(s)*.012*swing,sin(s)*.045*swing+sin(t*.9)*.01];
        for(let j=0;j<6;j++){
          spring(pose[j],CARRY[j]+SPRINT[j]*sprint+PUSH[j]*f+SLIDE[j]*sl+CROUCH[j]*cr+bob[j],600,40,h);
          // The shake chases a fresh random target every substep while the flame runs.
          spring(shake[j],i.firing?(random()-.5)*2*AMP[j]:0,2600,34,h);
        }
        spring(tremble,i.firing?(random()-.5)*.004:0,1800,40,h);
        spring(lagYaw,0,144,10.8,h);spring(lagPitch,0,144,10.8,h);
        spring(air,i.ground?0:min(.02,max(-.008,i.vy*.0025)),150,12,h);
        spring(land,0,900,15,h);
      }
      const ly=soft(lagYaw.x),lp=soft(lagPitch.x),p=pose.map(x=>x.x),q=shake.map(x=>x.x);
      return {
        pos:[p[0]+q[0]-ly*.06,p[1]+q[1]+air.x+land.x*.6+lp*.05,p[2]+q[2]],
        rot:[p[3]+q[3]+lp,p[4]+q[4]+ly,p[5]+q[5]+ly*.4],
        firing:max(0,fire.x),
        cam:{pitch:tremble.x,roll:sin(s)*.005*walk,y:land.x}
      };
    }};
  }

  // Flamethrower and hands in its frame. apply(result) poses them from a motion step.
  function build(buildPart){
    const V=THREE.Vector3,GRIP=.26;
    const part=(name,geos,color,metalness,roughness,emissive)=>{
      const positions=[],normals=[],indices=[];
      for(const g of geos){
        const base=positions.length/3;
        positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
        for(const i of g.index.array)indices.push(base+i);
        g.dispose();
      }
      return buildPart({name,positions,normals,indices,color,emissive,metalness,roughness},{value:0},true);
    };
    const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    // A cylinder along z: r0 at the back, r1 at the front, centred at (x,y,z).
    const rod=(r0,r1,l,x,y,z,seg=10)=>new THREE.CylinderGeometry(r1,r0,l,seg).rotateX(-PI/2).translate(x,y,z);
    const tube=(r0,r1,l,y)=>new THREE.CylinderGeometry(r1,r0,l,8).translate(0,y+l/2,0);
    const gripAt=new V(0,-.052,.014);
    const inGrip=g=>g.rotateX(-GRIP).translate(gripAt.x,gripAt.y,gripAt.z);
    const group=new THREE.Group();group.rotation.order='YXZ';
    // Tones kept apart at 270 rows: olive tank with pale bands, dark grey body and grips, a mid-grey
    // shroud with light vent rings, a brass nozzle; gloves and sleeves as on the handgun.
    const OLIVE=0x4a5530,BAND=0xc8b070,BODY=0x24262b,SHROUD=0x3a3e44,RING=0x7d838c,BRASS=0x9a7838;
    const GLOVE=0x404349,KNUCKLE=0x5c6067,SLEEVE=0x80848c,HEM=0x2a2c30;
    const Y=.036,TY=-.048,TZ=-.178,TR=.038;
    group.add(
      part('flamerBody',[box(.036,.048,.19,0,.024,-.065),inGrip(box(.03,.104,.044,0,0,0)),
        box(.006,.004,.05,0,-.026,-.035),box(.006,.026,.006,0,-.014,-.058),
        box(.028,.016,.04,0,.009,-.375),box(.026,.09,.034,0,-.04,-.375),
        box(.022,.03,.02,0,-.008,-.13),box(.022,.03,.02,0,-.008,-.225)],BODY,.1,.8),
      // The tank: a canister with domed ends slung under the body ahead of the grip, two pale bands,
      // a valve on its left and a feed pipe up into the barrel.
      part('flamerTank',[rod(TR,TR,.13,0,TY,TZ,14),new THREE.SphereGeometry(TR,14,8).scale(1,1,.55).translate(0,TY,TZ+.065),
        new THREE.SphereGeometry(TR,14,8).scale(1,1,.55).translate(0,TY,TZ-.065)],OLIVE,.1,.7),
      part('flamerBand',[rod(TR+.002,TR+.002,.02,0,TY,TZ-.035,14),rod(TR+.002,TR+.002,.02,0,TY,TZ+.035,14)],BAND,.15,.6),
      part('flamerCaps',[new THREE.CylinderGeometry(.007,.007,.026,6).rotateZ(PI/2).translate(-TR-.008,TY,TZ),box(.008,.03,.008,-TR-.022,TY,TZ),
        new THREE.CylinderGeometry(.006,.006,.07,6).translate(0,TY+.03,TZ-.085)],BODY,.3,.6),
      part('flamerShroud',[rod(.027,.027,.26,0,Y,-.305,12)],SHROUD,.2,.6),
      part('flamerRings',[0,1,2,3,4].map(k=>rod(.0285,.0285,.012,0,Y,-.2-.05*k,12)),RING,.35,.45),
      part('flamerNozzle',[rod(.014,.014,.05,0,Y,-.455),rod(.016,.03,.05,0,Y,-.5,12),rod(.006,.006,.09,0,Y-.034,-.47,6)],BRASS,.5,.4));
    // Pilot flame under the nozzle mouth: a blue core in an orange tip, always lit.
    const glow=(color,opacity)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false});
    const pilot=new THREE.Group(),jet=new THREE.Group(),nozzle=new THREE.Object3D();
    pilot.position.set(0,Y-.034,-.517);nozzle.position.set(0,Y,-.525);
    for(const [r,l,c,o] of [[.011,.05,0xff9a30,.85],[.006,.026,0x4a7dff,1]])
      pilot.add(new THREE.Mesh(new THREE.ConeGeometry(r,l,6).rotateX(-PI/2).translate(0,0,-l/2),glow(c,o)));
    // The jet at the mouth while firing: a white-hot core and a ring of orange tongues.
    nozzle.add(jet);
    for(let i=0;i<7;i++){
      const mesh=new THREE.Mesh(new THREE.ConeGeometry(i?.026:.04,i?.2:.3,6).rotateX(-PI/2).translate(0,0,i?-.1:-.15),glow(i?0xff7a1c:0xfff0c8,i?.8:1));
      const a=i*PI*2/6;mesh.position.set(i?cos(a)*.012:0,i?sin(a)*.012:0,0);mesh.rotation.set(i?sin(a)*.18:0,i?-cos(a)*.18:0,0);
      jet.add(mesh);
    }
    group.add(pilot,nozzle);
    // Right hand around the rear grip, thumb over the left side of the body.
    group.add(part('flamerGloveR',[inGrip(box(.016,.07,.054,.023,-.004,.004)),inGrip(box(.044,.026,.02,.006,.042,.032)),
        inGrip(box(.04,.05,.024,.008,-.04,.032)),inGrip(box(.036,.03,.04,.006,-.072,.028))],GLOVE,.05,.9),
      part('flamerFingersR',[...[0,1,2].flatMap(i=>[inGrip(box(.046,.018,.02,.006,-.004-.022*i,-.032)),inGrip(box(.012,.016,.03,-.021,-.004-.022*i,-.016))]),
        box(.012,.012,.036,.018,-.006,-.04),box(.012,.014,.046,-.024,.03,-.03)],KNUCKLE,.05,.85));
    // Left hand around the front handle: palm on its left, fingers wrapped round the front.
    const HZ=-.375,HY=-.04;
    group.add(part('flamerGloveL',[box(.018,.074,.05,-.024,HY,HZ+.004),box(.03,.05,.044,-.034,HY-.01,HZ+.01)],GLOVE,.05,.9),
      part('flamerFingersL',[...[0,1,2,3].flatMap(i=>{const y=HY+.026-.019*i;return [box(.044,.016,.014,-.002,y,HZ-.024),box(.012,.016,.03,.019,y,HZ-.008)];}),
        box(.014,.014,.04,-.016,HY+.044,HZ+.004)],KNUCKLE,.05,.85));
    // Forearms from each wrist to an elbow fixed in view space, with glove cuffs, as on the handgun.
    const cuff=()=>{const g=new THREE.Group();g.add(part('cuff',[tube(.0235,.025,.032,-.004)],GLOVE,.05,.9),part('hem',[tube(.0245,.025,.008,.028)],HEM,.05,.9));return g;};
    const sleeveR=part('sleeveR',[tube(.021,.032,1,0)],SLEEVE,.05,.9),sleeveL=part('sleeveL',[tube(.021,.032,1,0)],SLEEVE,.05,.9),cuffR=cuff(),cuffL=cuff();
    group.add(sleeveR,cuffR,sleeveL,cuffL);
    const WRIST_R=new V(.008,-.105,.07),WRIST_L=new V(-.046,HY-.03,HZ+.03);
    const ELBOW_R=new V(.34,-.48,-.14),ELBOW_L=new V(-.02,-.5,-.45);
    const q=new THREE.Quaternion(),up=new V(0,1,0),w=new V(),dir=new V();
    function reach(sleeve,cuff,wrist,elbow){
      sleeve.position.copy(wrist);cuff.position.copy(wrist);
      group.localToWorld(w.copy(wrist));
      dir.copy(elbow).sub(w);
      sleeve.scale.set(1,dir.length(),1);
      group.getWorldQuaternion(q).invert();
      sleeve.quaternion.setFromUnitVectors(up,dir.applyQuaternion(q).normalize());
      cuff.quaternion.copy(sleeve.quaternion);
    }
    function apply(o){
      group.position.fromArray(o.pos);group.rotation.set(o.rot[0],o.rot[1],o.rot[2]);
      const f=.85+random()*.3;pilot.scale.set(f,f,.8+random()*.5);
      jet.visible=o.firing>.15;
      if(jet.visible){jet.rotation.z=random()*PI*2;jet.scale.set(.8+random()*.4,.8+random()*.4,(.6+random()*.6)*min(1,o.firing*1.5));}
      group.updateMatrixWorld(true);
      reach(sleeveR,cuffR,WRIST_R,ELBOW_R);reach(sleeveL,cuffL,WRIST_L,ELBOW_L);
    }
    return {group,nozzle,pilot,jet,apply};
  }

  return {CARRY,motion,build};
})();

// The first-person rocket launcher: an olive tube carried on the right shoulder, a sight on its left,
// a rear pistol grip and a front grip; the warhead shows in the muzzle while a rocket is loaded.
// Frame: origin at the web of the right hand on top of the rear grip, tube along -z.
const launcher = (() => {
  const {sin,min,max,abs,tanh,random,ceil,PI}=Math,{spring}=handgun;
  const clamp=x=>min(1,max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  // Poses as [x,y,z,pitch,yaw,roll], Euler order YXZ. LOAD swings the muzzle down and in toward
  // the middle of the view so the warhead can be seen going in.
  const CARRY=[.2,-.2,-.1,.02,.06,.03],SPRINT=[.02,-.05,.05,.16,.22,-.18],LOAD=[.12,-.2,-.45,.1,1.0,.15];
  const SLIDE=[-.015,-.035,.01,.04,.02,.21],CROUCH=[0,-.01,0,.015,0,.02];
  const AXIS=.07,FRONT=-.62,TUBE=.046;
  // The load's motion, every value 0..1: tilt toward the view, the left hand off the front grip
  // carrying the warhead (carry), the warhead's path into the muzzle (feed, -1 while unseen), the seat bump.
  function loadPose(u){
    const r={tilt:0,carry:0,feed:-1,bump:0};
    if(u<0||u>=1)return r;
    r.tilt=u<.2?ease(u/.2):u<.86?1:1-ease((u-.86)/.14);
    r.carry=u<.08?0:u<.28?ease((u-.08)/.2):u<.93?1:1-ease((u-.93)/.07);
    if(u>=.2)r.feed=ease((u-.2)/.72);
    r.bump=max(0,1-abs(u-.93)/.04);
    return r;
  }
  function motion(){
    const S=()=>({x:0,v:0}),pose=CARRY.map(S);
    const push=S(),flip=S(),side=S(),kick=S(),lagYaw=S(),lagPitch=S(),air=S(),land=S();
    const soft=x=>.075*tanh(x/.075);
    function reset(){
      for(const s of [push,flip,side,kick,lagYaw,lagPitch,air,land])s.x=s.v=0;
      pose.forEach((s,j)=>{s.x=CARRY[j];s.v=0;});
    }
    reset();
    // i: as the handgun's, with load (0..1 while loading, else -1) and loaded instead of reload/empty.
    return {reset,step(i,dt){
      const n=max(1,ceil(dt*120-1e-6)),h=dt/n;
      if(i.fired){
        // A heavy shove back and the muzzle thrown up; the camera kick peaks near 1.5 deg.
        push.v+=3.6;flip.v+=4.6;side.v+=(random()-.5)*.6;kick.v+=1.05/(1-24*h);
      }
      lagYaw.v+=1.1*tanh(i.dx*.0037);lagPitch.v+=1.1*tanh(i.dy*.0037);
      if(i.landed)land.v-=min(9,i.landed)*.055;
      const loading=i.load>=0,r=loadPose(loading?i.load:-1),sprint=i.sprint&&i.speed>1&&!loading?1:0;
      const sl=i.slide||0,cr=i.crouch||0,walk=i.ground?min(1.85,i.speed/4.65)*(1-sl):0,s=i.stride,t=i.clock;
      for(let k=0;k<n;k++){
        const swing=walk*(1+sprint)*(1-.7*r.tilt);
        // The heaviest sway of the three: across once per two steps, down on every step.
        const bob=[sin(s)*.011*swing+sin(t*.8)*.0025,(sin(s)**2-.5)*.014*swing+sin(t*1.6)*.0015,0,
          Math.cos(2*s)*.016*swing,sin(s)*.012*swing,sin(s)*.05*swing+sin(t*.8)*.012];
        for(let j=0;j<6;j++){
          let target=CARRY[j]+SPRINT[j]*sprint+SLIDE[j]*sl+CROUCH[j]*cr;
          target+=(LOAD[j]-target)*r.tilt+bob[j]+[0,.012,-.014,.05,0,0][j]*r.bump;
          spring(pose[j],target,520,40,h);
        }
        spring(push,0,484,26,h);spring(flip,0,484,26,h);spring(side,0,484,26,h);
        spring(kick,0,400,24,h);
        spring(lagYaw,0,144,10.8,h);spring(lagPitch,0,144,10.8,h);
        spring(air,i.ground?0:min(.02,max(-.008,i.vy*.0025)),150,12,h);
        spring(land,0,900,15,h);
      }
      const ly=soft(lagYaw.x),lp=soft(lagPitch.x),p=pose.map(x=>x.x);
      return {
        pos:[p[0]+side.x-ly*.06,p[1]+air.x+land.x*.6+lp*.05,p[2]+push.x],
        rot:[p[3]+flip.x+lp,p[4]+ly+side.x*1.2,p[5]+ly*.4],
        feed:loading?r.feed:i.loaded?1:-1,carry:r.carry,
        cam:{pitch:kick.x+.005*r.bump,roll:sin(s)*.005*walk,y:land.x}
      };
    }};
  }

  // Launcher and hands in its frame. apply(result) poses them from a motion step.
  function build(buildPart){
    const V=THREE.Vector3,GRIP=.26;
    const part=(name,geos,color,metalness,roughness,emissive)=>{
      const positions=[],normals=[],indices=[];
      for(const g of geos){
        const base=positions.length/3;
        positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
        for(const i of g.index.array)indices.push(base+i);
        g.dispose();
      }
      return buildPart({name,positions,normals,indices,color,emissive,metalness,roughness},{value:0},true);
    };
    const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    // A cylinder along z: r0 at the back, r1 at the front, centred at (x,y,z).
    const rod=(r0,r1,l,x,y,z,seg=14)=>new THREE.CylinderGeometry(r1,r0,l,seg).rotateX(-PI/2).translate(x,y,z);
    const tube=(r0,r1,l,y)=>new THREE.CylinderGeometry(r1,r0,l,8).translate(0,y+l/2,0);
    const gripAt=new V(0,-.052,.014);
    const inGrip=g=>g.rotateX(-GRIP).translate(gripAt.x,gripAt.y,gripAt.z);
    const group=new THREE.Group();group.rotation.order='YXZ';
    // Tones kept apart at 270 rows: an olive tube, steel rings, a dark sight with a pale lens, dark grips,
    // a bronze warhead with a pale band; matte so the lava bounce does not turn them pink.
    const OLIVE=0x56633a,STEEL=0x60666e,DARK=0x1e2024,BODY=0x26282d,BRONZE=0x8a6430,BAND=0xd0b878;
    const GLOVE=0x404349,KNUCKLE=0x5c6067,SLEEVE=0x80848c,HEM=0x2a2c30;
    group.add(
      part('tube',[rod(TUBE,TUBE,1.02,0,AXIS,FRONT+.51)],OLIVE,.12,.75),
      // A flared steel ring at each end and a band at the grip; the mouth is a dark disc inside the front ring.
      part('tubeRings',[rod(TUBE+.006,TUBE+.012,.06,0,AXIS,FRONT+.03),rod(TUBE+.008,TUBE+.008,.05,0,AXIS,.33),
        rod(TUBE+.004,TUBE+.004,.04,0,AXIS,-.05)],STEEL,.45,.45),
      part('tubeMouth',[rod(TUBE-.004,TUBE-.004,.012,0,AXIS,FRONT+.012)],0x060606,0,1),
      // Sight on the left of the tube: a bracket and a boxy body with a pale lens at the rear.
      part('sight',[box(.014,.022,.04,-.044,AXIS+.03,-.34),box(.026,.034,.085,-.062,AXIS+.046,-.34)],DARK,.2,.6),
      part('sightLens',[box(.018,.022,.005,-.062,AXIS+.048,-.296)],0x9fd8c8,.3,.3,0x18302a),
      part('launcherGrips',[inGrip(box(.032,.11,.046,0,0,0)),box(.03,.03,.13,0,AXIS-TUBE-.008,-.03),
        box(.006,.004,.05,0,-.026,-.035),box(.006,.026,.006,0,-.014,-.058),
        box(.028,.1,.036,0,AXIS-TUBE-.055,-.36),box(.03,.016,.05,0,AXIS-TUBE-.004,-.36)],BODY,.1,.8),
      part('launcherTrigger',[box(.005,.019,.006,0,-.007,-.04)],0x2c2f34,.3,.5));
    // The warhead: base at its origin, nose along -z, a pale band and a dark tip.
    const warhead=new THREE.Group();
    warhead.add(part('warhead',[rod(TUBE-.006,TUBE-.004,.08,0,0,-.04),rod(TUBE-.004,.016,.15,0,0,-.155)],BRONZE,.25,.55),
      part('warheadBand',[rod(TUBE-.002,TUBE-.002,.02,0,0,-.075)],BAND,.2,.5),
      part('warheadTip',[rod(.016,.006,.03,0,0,-.245,8)],DARK,.2,.6));
    const muzzle=new THREE.Object3D();muzzle.position.set(0,AXIS,FRONT-.05);
    group.add(warhead,muzzle);
    // Right hand round the rear grip, as on the flamethrower.
    group.add(part('launcherGloveR',[inGrip(box(.016,.07,.054,.023,-.004,.004)),inGrip(box(.044,.026,.02,.006,.042,.032)),
        inGrip(box(.04,.05,.024,.008,-.04,.032)),inGrip(box(.036,.03,.04,.006,-.072,.028))],GLOVE,.05,.9),
      part('launcherFingersR',[...[0,1,2].flatMap(i=>[inGrip(box(.046,.018,.02,.006,-.004-.022*i,-.032)),inGrip(box(.012,.016,.03,-.021,-.004-.022*i,-.016))]),
        box(.012,.012,.036,.018,-.006,-.04),box(.012,.014,.046,-.024,.03,-.03)],KNUCKLE,.05,.85));
    // Left hand: origin at the palm, wrapped round an upright grip on its +x side, wrist at -y.
    const off=new THREE.Group();
    off.add(part('launcherGloveL',[box(.018,.074,.05,-.024,0,.004),box(.03,.05,.044,-.034,-.01,.01)],GLOVE,.05,.9),
      part('launcherFingersL',[...[0,1,2,3].flatMap(i=>{const y=.026-.019*i;return [box(.044,.016,.014,-.002,y,-.024),box(.012,.016,.03,.019,y,-.008)];}),
        box(.014,.014,.04,-.016,.044,.004)],KNUCKLE,.05,.85));
    const cuff=()=>{const g=new THREE.Group();g.add(part('cuff',[tube(.0235,.025,.032,-.004)],GLOVE,.05,.9),part('hem',[tube(.0245,.025,.008,.028)],HEM,.05,.9));return g;};
    const sleeveR=part('sleeveR',[tube(.021,.032,1,0)],SLEEVE,.05,.9),sleeveL=part('sleeveL',[tube(.021,.032,1,0)],SLEEVE,.05,.9),cuffR=cuff(),cuffL=cuff();
    group.add(sleeveR,cuffR,off);off.add(sleeveL,cuffL);
    const WRIST_R=new V(.008,-.105,.07),WRIST_L=new V(-.046,-.07,.03);
    const ELBOW_R=new V(.36,-.5,.06),ELBOW_L=new V(-.06,-.55,-.22);
    // Left-hand placements: on the front grip, or under the warhead holding it (grip axis along z).
    const turn=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
    const ON_GRIP=new V(0,AXIS-TUBE-.055,-.36),GRIP_Q=turn(0,0,0);
    const HOLD=new V(-.01,-.06,-.07),HOLD_Q=turn(PI/2,0,-.4);
    // The warhead's path: up from below the view, out in front of the muzzle, then back into it.
    const START=new V(-.12,-.32,-.5),OUT=new V(0,AXIS-.01,-.9),SEAT=new V(0,AXIS,FRONT);
    function path(f,out){
      if(f<.6)return out.copy(START).lerp(OUT,ease(f/.6));
      return out.copy(OUT).lerp(SEAT,ease((f-.6)/.4));
    }
    const q=new THREE.Quaternion(),up=new V(0,1,0),w=new V(),dir=new V(),held=new V();
    function reach(sleeve,cuff,wrist,elbow){
      sleeve.position.copy(wrist);cuff.position.copy(wrist);
      sleeve.parent.localToWorld(w.copy(wrist));
      dir.copy(elbow).sub(w);
      sleeve.scale.set(1,dir.length(),1);
      sleeve.parent.getWorldQuaternion(q).invert();
      sleeve.quaternion.setFromUnitVectors(up,dir.applyQuaternion(q).normalize());
      cuff.quaternion.copy(sleeve.quaternion);
    }
    function apply(o){
      group.position.fromArray(o.pos);group.rotation.set(o.rot[0],o.rot[1],o.rot[2]);
      warhead.visible=o.feed>=0;
      path(max(0,o.feed),warhead.position);
      held.copy(warhead.position).add(HOLD);
      off.position.copy(ON_GRIP).lerp(held,o.carry);off.quaternion.copy(GRIP_Q).slerp(HOLD_Q,o.carry);
      group.updateMatrixWorld(true);
      reach(sleeveR,cuffR,WRIST_R,ELBOW_R);reach(sleeveL,cuffL,WRIST_L,ELBOW_L);
    }
    return {group,muzzle,warhead,off,apply};
  }

  return {CARRY,LOAD,loadPose,motion,build};
})();

// The first-person climbing pickaxe: a short steel-headed ice axe held in the right hand, chunky like
// the other models so it reads at 270 rows. A drooping pick blade in front, a flat adze behind, an
// orange-taped grip and a spike at the foot (LOOK 'old'; the same blocks finer, in steel, wood and cloth: pick-look.js). Frame: origin at the top of the right fist on the grip,
// shaft along +y, the blade along -z. While hanging the blade's tip is put on the bite point itself.
const pickaxe = (() => {
  // LOOK: 'black': the finished model, black with a red cloth band (pick-look.js); 'old': the grey blocks with the orange grip, as before 2026-12-28.
  const LOOK='black';
  const {sin,min,max,tanh,random,ceil,PI}=Math,{spring}=handgun;
  const clamp=x=>min(1,max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  // Poses as [x,y,z,pitch,yaw,roll], Euler order YXZ: carried at the right with the head up and
  // forward; swung back; struck forward; pulled down for the hop; arm up when the bite is out of view.
  const CARRY=[.25,-.31,-.46,-.18,.8,.06],SPRINT=[.02,-.05,.04,.18,.2,-.15];
  const SLIDE=[-.015,-.03,.01,.04,.02,.21],CROUCH=[0,-.008,0,.015,0,.02];
  const WIND=[.22,-.2,-.36,.7,.85,.25],STRIKE=[.1,-.12,-.6,-1.35,.2,.05],PULL=[.2,-.38,-.36,-.1,.85,.1];
  const HANG=[.16,.0,-.36,-1.,.6,.1];
  const SWING=.26,HOPT=.32;
  // The blade's tip in the frame: what is put on the bite point.
  const TIP=new THREE.Vector3(0,.335,-.175);
  // The middle of the blade so far behind its tip (m): [how far, y]: what lies on the bite point when it is that deep in the rock (plant.deep).
  const ALONG=[[0,.335],[.025,.349],[.041,.358],[.073,.371],[.095,.376]];
  function blade(d,v){let i=1;while(i<ALONG.length-1&&d>ALONG[i][0])i++;const [a,b]=ALONG[i-1],[c,e]=ALONG[i];return v.set(0,b+(e-b)*min(1,(d-a)/(c-a)),TIP.z+d);}
  // A swing's offset at u (0..1 of SWING): back for the first third, then the strike, then home.
  function swingPose(u){
    if(u<0||u>=1)return 0;
    if(u<.3)return -ease(u/.3);
    if(u<.5)return -1+2*ease((u-.3)/.2);
    return 1-ease((u-.5)/.5);
  }
  function motion(){
    const S=()=>({x:0,v:0}),pose=CARRY.map(S),shake=CARRY.map(S);
    const lagYaw=S(),lagPitch=S(),air=S(),land=S(),hang=S(),plant=S();
    let sw=-1,kind='',hp=-1;
    const soft=x=>.075*tanh(x/.075);
    function reset(){
      for(const s of [...shake,lagYaw,lagPitch,air,land,hang,plant])s.x=s.v=0;
      pose.forEach((s,j)=>{s.x=CARRY[j];s.v=0;});sw=hp=-1;kind='';
    }
    reset();
    // i: as the other weapons', with swing ('bite', 'whiff' or null: this frame's click), hop (let go
    // with a hop this frame), slip, hang (hanging now) and warn (the grip's last 3 s).
    return {reset,step(i,dt){
      const n=max(1,ceil(dt*120-1e-6)),h=dt/n;
      if(i.swing){sw=0;kind=i.swing;if(kind==='bite')plant.v-=1.6;}
      if(i.hop){hp=0;sw=-1;}
      if(i.slip){for(const s of shake)s.v+=(random()-.5)*2;}
      lagYaw.v+=1.3*tanh(i.dx*.0037);lagPitch.v+=1.3*tanh(i.dy*.0037);
      if(i.landed)land.v-=min(9,i.landed)*.05;
      const sl=i.slide||0,cr=i.crouch||0,sprint=i.sprint&&i.speed>1?1:0;
      const walk=i.ground?min(1.85,i.speed/4.65)*(1-sl):0,s=i.stride,t=i.clock;
      for(let k=0;k<n;k++){
        if(sw>=0){sw+=h/SWING;if(sw>=1)sw=-1;}
        if(hp>=0){hp+=h/HOPT;if(hp>=1)hp=-1;}
        const a=swingPose(sw),pull=hp>=0?sin(PI*hp):0,swing=walk*(1+sprint);
        const bob=[sin(s)*.009*swing+sin(t*.9)*.002,(sin(s)**2-.5)*.011*swing+sin(t*1.8)*.0012,0,
          Math.cos(2*s)*.012*swing,sin(s)*.01*swing,sin(s)*.04*swing+sin(t*.9)*.01];
        for(let j=0;j<6;j++){
          let target=CARRY[j]+SPRINT[j]*sprint+SLIDE[j]*sl+CROUCH[j]*cr+bob[j];
          target+=a<0?(WIND[j]-CARRY[j])*-a:(STRIKE[j]-CARRY[j])*a*(kind==='whiff'?1:.6);
          target+=(PULL[j]-CARRY[j])*pull;
          spring(pose[j],target,a?1400:700,a?56:42,h);
          spring(shake[j],i.warn?(random()-.5)*[.004,.004,.003,.05,.03,.05][j]:0,2400,30,h);
        }
        spring(hang,i.hang?1:0,1100,66,h);spring(plant,0,700,26,h);
        spring(lagYaw,0,144,10.8,h);spring(lagPitch,0,144,10.8,h);
        spring(air,i.ground||i.hang?0:min(.02,max(-.008,i.vy*.0025)),150,12,h);
        spring(land,0,900,15,h);
      }
      const ly=soft(lagYaw.x),lp=soft(lagPitch.x),p=pose.map(x=>x.x),q=shake.map(x=>x.x);
      return {
        pos:[p[0]+q[0]-ly*.06,p[1]+q[1]+air.x+land.x*.6+lp*.05,p[2]+q[2]],
        rot:[p[3]+q[3]+lp,p[4]+q[4]+ly,p[5]+q[5]+ly*.4],
        hang:clamp(hang.x),plant:plant.x,shake:q,
        cam:{pitch:0,roll:sin(s)*.005*walk,y:land.x+plant.x*.004}
      };
    }};
  }

  // The pickaxe and the right hand in its frame. apply(result, plant) poses them; plant: while hanging,
  // {at, n, up} in the layer's view space: the bite, the wall's outward normal and the world's up. The
  // blade goes into the wall along -n with its tip on the bite, the shaft hangs down the wall leaning
  // out to the right, so the fist is below and right of the bite. With plant.elbow (climb.js) the pick never
  // leaves the bite, whatever the view does: the arm runs to that elbow, the upper arm from there to plant.shoulder (behind
  // the view, so that its end is never seen), and the model is plant.size times larger.
  // side: 0 the left one's look, 1 the right one's; world: it stands in the world, not in the hands' layer.
  function build(buildPart,side=1,world=false){
    const V=THREE.Vector3,worn=LOOK==='black'&&typeof pickLook!=='undefined'&&pickLook.there();
    const part=(name,geos,color,metalness,roughness,emissive)=>{
      const positions=[],normals=[],indices=[];
      for(const g of geos){
        const base=positions.length/3;
        positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
        for(const i of g.index.array)indices.push(base+i);
        g.dispose();
      }
      return buildPart({name,positions,normals,indices,color,emissive,metalness,roughness},{value:0},true);
    };
    const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    const tube=(r0,r1,l,y)=>new THREE.CylinderGeometry(r1,r0,l,8).translate(0,y+l/2,0);
    const group=new THREE.Group();group.rotation.order='YXZ';
    // Tones kept apart at 270 rows: a dark graphite shaft, orange grip tape with black bands, a mid
    // steel head with a pale edge along the blade's top, dark teeth; gloves and sleeves as the others'.
    const SHAFT=0x2b2e34,TAPE=0xc4622a,BAND=0x141518,STEEL=0x7a828c,EDGE=0xd2d6dc,DARK=0x30343a;
    const GLOVE=0x404349,KNUCKLE=0x5c6067,SLEEVE=0x80848c,HEM=0x2a2c30;
    if(worn)group.add(pickLook.mesh(side,world));else group.add(
      part('pickShaft',[box(.026,.36,.032,0,.15,0),box(.03,.05,.036,0,.335,.002)],SHAFT,.15,.7),
      part('pickTape',[box(.032,.1,.038,0,-.045,0),box(.03,.05,.036,0,.06,0)],TAPE,.05,.85),
      part('pickBands',[box(.034,.01,.04,0,.008,0),box(.034,.01,.04,0,-.098,0),box(.033,.008,.039,0,.088,0)],BAND,.05,.9),
      // Head: a block on the shaft, the blade stepping forward and down to the tip, the adze behind.
      part('pickHead',[box(.042,.05,.06,0,.37,0),box(.024,.032,.05,0,.372,-.05),box(.022,.028,.04,0,.364,-.092),
        box(.018,.024,.035,0,.352,-.128),box(.014,.02,.03,0,.338,-.16),
        box(.04,.016,.075,0,.38,.06),box(.05,.03,.02,0,.378,.1),
        box(.02,.05,.022,0,-.135,0),box(.012,.03,.012,0,-.17,0)],STEEL,.7,.32),
      part('pickEdge',[box(.026,.006,.05,0,.391,-.05),box(.024,.006,.04,0,.38,-.092),box(.02,.006,.035,0,.366,-.128),
        box(.052,.006,.022,0,.394,.1)],EDGE,.6,.25),
      part('pickTeeth',[0,1,2,3].map(k=>box(.016,.012,.012,0,.346-.006*k,-.06-.028*k)),DARK,.5,.5));
    const pick=[...group.children];// (the pickaxe without the hand: so it can also hang somewhere alone)
    // Right fist round the grip: the back of the hand on the right, fingers wrapped in front (-z),
    // the thumb over them on the left; a cuff and sleeve down to the elbow.
    group.add(part('pickGlove',[box(.02,.075,.05,.026,-.045,.004),box(.05,.075,.02,.004,-.045,.03),box(.044,.024,.05,.004,.0,.004)],GLOVE,.05,.9),
      part('pickFingers',[...[0,1,2,3].map(i=>box(.05,.017,.016,.002,-.012-.019*i,-.026)),box(.014,.04,.016,-.024,-.02,-.016)],KNUCKLE,.05,.85));
    const cuff=new THREE.Group();cuff.add(part('cuff',[tube(.0235,.025,.032,-.004)],GLOVE,.05,.9),part('hem',[tube(.0245,.025,.008,.028)],HEM,.05,.9));
    const sleeve=part('sleeveR',[tube(.021,.032,1,0)],SLEEVE,.05,.9);
    const upper=part('upperArm',[tube(.032,.036,1,0),new THREE.SphereGeometry(.0325,8,6)],SLEEVE,.05,.9);upper.visible=false;
    group.add(sleeve,cuff,upper);
    const WRIST=new V(.012,-.1,.03),ELBOW=new V(.32,-.52,-.08),ELBOW_UP=new V(.3,-.36,.06);
    const q=new THREE.Quaternion(),up=new V(0,1,0),w=new V(),d=new V(),elbow=new V(),hand=new V();
    const free=new THREE.Quaternion(),planted=new THREE.Quaternion(),hangQ=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ');
    const pos=new V(),hangPos=new V(),bx=new V(),by=new V(),bz=new V(),basis=new THREE.Matrix4(),tilt=new THREE.Quaternion();
    // An arm with bones (plant.bones: [forearm, upper arm], m): once the forearm would have to be longer than it is, the arm goes straight, and the shoulder comes along.
    const sh=new V(),un=new V(),bend=new V();let fore=0;
    function bones(plant,k){
      const [F,U]=plant.bones,all=(F+U)*.985,far=elbow.distanceTo(w)-F;sh.copy(plant.shoulder);if(far<=-.04)return;
      un.copy(sh).sub(w);let D=un.length()||1;un.divideScalar(D);if(D>all){D=all;sh.copy(w).addScaledVector(un,D);}
      const a=max(-F,min(F,(F*F-U*U+D*D)/(2*D))),h=Math.sqrt(max(0,F*F-a*a));bend.copy(elbow).sub(w);bend.addScaledVector(un,-bend.dot(un)).normalize();
      const t=ease(clamp((far+.04)/.10))*k;elbow.lerp(bend.multiplyScalar(h).addScaledVector(un,a).add(w),t);if(t>.999)return;
      sh.lerpVectors(plant.shoulder,sh,t);
    }
    const LEAN=.45;
    // The left hand, for chalking up (chalk.js): a glove white with chalk and a sleeve, in view space (the
    // layer, beside the group); hidden unless clapping. Its palm faces the right fist.
    const left=new THREE.Group();left.rotation.order='YXZ';
    left.add(part('chalkGlove',[box(.024,.072,.05,0,0,0),box(.03,.024,.046,-.004,.046,0),box(.02,.04,.016,.004,-.004,-.03)],GLOVE,.05,.9),
      part('chalkDust',[box(.006,.056,.044,.013,.002,0),box(.006,.02,.04,.011,.046,0),box(.02,.03,.006,0,-.01,-.027),box(.012,.012,.03,-.013,.02,.008)],0xe9e7e0,0,1),
      part('cuffL',[tube(.027,.028,.03,-.07)],GLOVE,.05,.9),part('hemL',[tube(.028,.029,.008,-.045)],HEM,.05,.9),
      part('sleeveL',[tube(.026,.035,.4,-.47)],SLEEVE,.05,.9));
    left.visible=false;
    const lp=new V(),lt=new V(),LS=new V(-.2,-.58,-.36);
    const bump=(k,c,w)=>Math.exp(-(((k-c)/w)**2));
    // clap: the clap's progress (0..1), or below 0 when not clapping. The hand comes up beside the fist,
    // pats it twice and drops away again.
    const clapUp=clap=>clap>=0?ease(clap/.25)*(1-ease((clap-.72)/.28)):0;
    function clapAt(clap){
      if(!(clap>=0)){left.visible=false;return;}
      const up=clapUp(clap),pat=max(bump(clap,.34,.075),bump(clap,.62,.075));
      lt.set(-.085+.035*pat,.0,.012).add(group.position);
      lp.copy(LS).lerp(lt,up);
      left.position.copy(lp);left.rotation.set(.25-.15*pat,-.35,-.25+.1*pat);
      left.visible=group.visible;
    }
    function apply(o,plant,clap){
      const anchor=plant&&plant.at;
      pos.fromArray(o.pos);free.setFromEuler(e.set(o.rot[0],o.rot[1],o.rot[2]));
      let k=o.hang;
      const fixed=anchor&&plant.elbow,size=fixed?1+(plant.size-1)*k:1;
      if(k>0){
        hangPos.fromArray(HANG);hangQ.setFromEuler(e.set(HANG[3],HANG[4],HANG[5]));
        // Planted on the bite while it is ahead of the view; arm up out of the way when it is not.
        let seen=0;
        if(anchor){
          // Frame axes: +z out of the wall, +y up the wall, then leaned about the normal.
          bz.copy(plant.n).normalize();by.copy(plant.up).addScaledVector(bz,-plant.up.dot(bz)).normalize();bx.crossVectors(by,bz);
          planted.setFromRotationMatrix(basis.makeBasis(bx,by,bz)).multiply(tilt.setFromAxisAngle(bz.set(0,0,1),LEAN));
          // (deep: so far in, in its own measure; off: the shaft's foot stands so far off the wall, rad: climb.js.)
          if(plant.off)planted.multiply(tilt.setFromAxisAngle(bz.set(1,0,0),-plant.off));
          blade(plant.deep||0,w).multiplyScalar(size).applyQuaternion(planted);hand.copy(anchor).sub(w);
          seen=fixed?1:clamp((-anchor.z/Math.hypot(anchor.x,anchor.y,anchor.z)-.35)/.3);
          hangPos.lerp(hand,seen);hangQ.slerp(planted,seen);
        }
        hangPos.x+=o.shake[0];hangPos.y+=o.shake[1]+o.plant*.01;
        pos.lerp(hangPos,k);free.slerp(hangQ,k);
      }
      // Chalking up off the wall, the fist comes up into view to meet the left hand.
      const cu=clapUp(clap)*(1-k);pos.x-=.06*cu;pos.y+=.16*cu;pos.z+=.04*cu;
      group.position.copy(pos);group.quaternion.copy(free);group.scale.setScalar(size);
      group.updateMatrixWorld(true);
      elbow.copy(ELBOW).lerp(fixed?plant.elbow:ELBOW_UP,k);
      sleeve.position.copy(WRIST);cuff.position.copy(WRIST);
      group.localToWorld(w.copy(WRIST));
      if(fixed&&plant.bones&&k>0)bones(plant,k);else if(fixed&&plant.shoulder)sh.copy(plant.shoulder);
      d.copy(elbow).sub(w);fore=d.length();
      sleeve.scale.set(1,d.length()/size,1);
      group.getWorldQuaternion(q).invert();
      sleeve.quaternion.setFromUnitVectors(up,d.applyQuaternion(q).normalize());
      cuff.quaternion.copy(sleeve.quaternion);
      upper.visible=!!(fixed&&plant.shoulder&&k>.5);
      if(upper.visible){
        upper.position.copy(group.worldToLocal(w.copy(elbow)));d.copy(sh).sub(elbow);const l=d.length()/size;
        upper.quaternion.setFromUnitVectors(up,d.applyQuaternion(q).normalize());upper.scale.set(1,l,1);
      }
      clapAt(clap);
    }
    return {group,left,pick,apply,TIP,get fore(){return fore;}};
  }
  return {CARRY,HANG,SWING,TIP,LOOK,blade,swingPose,motion,build};
})();

// The first-person lasso rope: a coil of rope in the left hand and a loop hanging from the right fist,
// chunky like the other models. Whirling raises the right hand and swings the loop round overhead,
// faster as it charges; the throw thrusts the hand forward and the loop leaves it; the reel pulls hand
// over hand; on the rope both fists hold it in front, one above the other, and climb hand over hand.
// With no rope left the hands are empty and a click is a shrug. With the counterweight sack tied on, a
// lumpy patched sack hangs from the loop (and swings round with it in the whirl); tying it on, the left
// hand brings it up to the loop, untying takes it back. GRIP: the right fist's grip in its frame.
const lasso = (() => {
  const {sin,cos,min,max,tanh,random,ceil,PI}=Math,{spring}=handgun;
  const clamp=x=>min(1,max(0,x));
  // Hand poses [x,y,z,pitch,yaw,roll], Euler YXZ, in the layer's view space.
  const R_CARRY=[.21,-.27,-.45,.25,-.1,-.15],L_CARRY=[-.25,-.31,-.48,.2,.25,.2];
  const R_WHIRL=[.2,.08,-.48,-.5,0,-.25],R_THROW=[.05,-.1,-.64,-.9,0,0];
  const R_HOLD=[.15,-.16,-.52,.15,-.15,.1],L_HOLD=[.13,-.3,-.5,.15,-.15,.1];
  const R_EMPTY=[.2,-.26,-.44,.6,-.3,-.9],DOWN=[0,-.35,.05,.6,0,0];
  // With the sack tied on, the right fist holds it up in view, the sack hanging just under it.
  const R_SACK=[.19,-.06,-.5,.1,-.2,-.12];
  const THROW=.3,DRY=.35,GRAB=.25;
  const GRIP=new THREE.Vector3(0,.035,-.005);
  function motion(){
    const S=()=>({x:0,v:0}),r=R_CARRY.map(S),l=L_CARRY.map(S),lagYaw=S(),lagPitch=S(),air=S(),land=S(),climbK=S(),whirlK=S();
    let th=-1,dry=-1,gr=-1;
    const soft=x=>.075*tanh(x/.075);
    function reset(){
      for(const s of [lagYaw,lagPitch,air,land,climbK,whirlK])s.x=s.v=0;
      r.forEach((s,j)=>{s.x=R_CARRY[j];s.v=0;});l.forEach((s,j)=>{s.x=L_CARRY[j];s.v=0;});th=dry=gr=-1;
    }
    reset();
    // i: as the other weapons', with mode (the rope's), charge, spin (the whirl's angle), climb (hand
    // over hand phase), stock, reel (0..1 of the reel-in), and this frame's thrown, caught, dry, grabbed;
    // the sack: sackTied, sackAct ('tie', 'untie' or ''), sackK (0..1 through tying).
    return {reset,step(i,dt){
      const n=max(1,ceil(dt*120-1e-6)),h=dt/n,mode=i.mode||'ready';
      if(i.thrown)th=0;if(i.dry)dry=0;if(i.grabbed||i.caught)gr=0;
      lagYaw.v+=1.3*tanh((i.dx||0)*.0037);lagPitch.v+=1.3*tanh((i.dy||0)*.0037);
      if(i.landed)land.v-=min(9,i.landed)*.05;
      const hold=mode==='hold',mantle=mode==='mantle',whirl=mode==='whirl',fly=mode==='fly',reel=mode==='reel';
      const walk=i.ground&&!hold?min(1.85,(i.speed||0)/4.65)*(1-(i.slide||0)):0,s=i.stride||0,t=i.clock||0;
      const ph=i.climb||0,spin=i.spin||0;
      for(let k=0;k<n;k++){
        if(th>=0){th+=h/THROW;if(th>=1)th=-1;}
        if(dry>=0){dry+=h/DRY;if(dry>=1)dry=-1;}
        if(gr>=0){gr+=h/GRAB;if(gr>=1)gr=-1;}
        const bob=[sin(s)*.009*walk,(sin(s)**2-.5)*.011*walk,0,cos(2*s)*.01*walk,sin(s)*.01*walk,sin(s)*.03*walk];
        const shrug=dry>=0?sin(PI*dry):0,thrust=th>=0?sin(PI*min(1,th*1.6)):0,pull=reel?sin(t*18)*.5+.5:0;
        // Tying: the left hand comes over to the right fist and back.
        const tie=i.sackAct?sin(PI*clamp(i.sackK||0)):0;
        for(let j=0;j<6;j++){
          let tr,tl;
          if(hold){
            const off=j===1?.045*sin(ph):0;
            tr=R_HOLD[j]+off;tl=L_HOLD[j]-off;
          }else if(mantle){tr=R_HOLD[j]+DOWN[j];tl=L_HOLD[j]+DOWN[j];}
          else{
            tr=R_CARRY[j]+bob[j];tl=L_CARRY[j]+bob[j]*.8;
            if(whirl){
              const c=[cos(spin)*.035,sin(spin)*.025,sin(spin)*.03,0,0,0][j];
              tr=R_WHIRL[j]+c;
            }
            if(fly||thrust)tr+=(R_THROW[j]-tr)*max(thrust,fly?1:0);
            if(reel)tr+=[0,-.02,.06,.2,0,0][j]*pull,tl+=[0,.02,-.04,0,0,0][j]*(1-pull);
            if(i.stock<=0&&!fly&&!reel)tr+=(R_EMPTY[j]-tr)*shrug;
            if((i.sackTied||i.sackAct)&&!whirl&&!fly&&!reel&&!thrust)tr+=(R_SACK[j]-tr)*(i.sackAct==='tie'?clamp(i.sackK||0):i.sackAct==='untie'?1-clamp(i.sackK||0):1);
            tl+=[.3,.2,-.02,-.2,-.3,0][j]*tie;tr+=[-.03,-.03,0,.15,0,0][j]*tie;
          }
          if(gr>=0&&j===1){tr-=.03*sin(PI*gr);tl-=.03*sin(PI*gr);}
          spring(r[j],tr,whirl?900:hold?900:700,whirl?50:hold?55:42,h);
          spring(l[j],tl,hold?900:600,hold?55:40,h);
        }
        spring(climbK,hold||mantle?1:0,500,40,h);spring(whirlK,whirl?1:0,300,30,h);
        spring(lagYaw,0,144,10.8,h);spring(lagPitch,0,144,10.8,h);
        spring(air,i.ground||hold?0:min(.02,max(-.008,(i.vy||0)*.0025)),150,12,h);
        spring(land,0,900,15,h);
      }
      const ly=soft(lagYaw.x),lp=soft(lagPitch.x),hold2=hold||mantle;
      const lag=(a,k)=>[a[0].x-ly*.06*k,a[1].x+air.x+land.x*.6+lp*.05*k,a[2].x,a[3].x+lp*k,a[4].x+ly*k,a[5].x+ly*.4*k];
      // pos/rot: an offset for both hands (the weapon change lowers them through these).
      return {right:lag(r,hold2?.3:1),left:lag(l,hold2?.3:1),pos:[0,0,0],rot:[0,0,0],
        // The loop: hidden while it flies or reels and on the rope; overhead and spinning while whirling.
        loop:mode==='ready'||whirl?1:0,whirl:clamp(whirlK.x),spin,empty:i.stock<=0,climb:clamp(climbK.x),
        sack:i.sackAct?(i.sackAct==='tie'?clamp(i.sackK||0):1-clamp(i.sackK||0)):i.sackTied?1:0,tying:!!i.sackAct,
        cam:{pitch:0,roll:sin(s)*.004*walk,y:land.x}};
    }};
  }

  function build(buildPart){
    const V=THREE.Vector3;
    const part=(name,geos,color,metalness,roughness)=>{
      const positions=[],normals=[],indices=[];
      for(const g of geos){
        const base=positions.length/3;
        positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
        for(const i of g.index.array)indices.push(base+i);
        g.dispose();
      }
      return buildPart({name,positions,normals,indices,color,emissive:0,metalness,roughness},{value:0},true);
    };
    const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    const tube=(r0,r1,l,y)=>new THREE.CylinderGeometry(r1,r0,l,8).translate(0,y+l/2,0);
    // A ring of n chunky blocks of rope, radius rad, thickness th, in the x-z plane.
    const ringGeos=(rad,th,n=10)=>{
      const out=[];
      for(let i=0;i<n;i++){
        const a=i/n*PI*2,g=new THREE.BoxGeometry(th,th,2*PI*rad/n*1.08);
        g.rotateY(-a).translate(cos(a)*rad,0,sin(a)*rad);out.push(g);
      }
      return out;
    };
    const ROPE=0xa98450,ROPE_D=0x6e4d2a,GLOVE=0x404349,KNUCKLE=0x5c6067,SLEEVE=0x80848c,HEM=0x2a2c30;
    const group=new THREE.Group();
    // A fist round a rope running up and down through it (y), as the right fist and, mirrored, the left.
    function fist(name,mirror){
      const f=new THREE.Group();f.rotation.order='YXZ';const m=mirror?-1:1;
      f.add(part(name+'Glove',[box(.02,.07,.05,.026*m,-.005,.004),box(.05,.07,.02,.004*m,-.005,.03),box(.044,.024,.05,.004*m,.035,.004)],GLOVE,.05,.9),
        part(name+'Fingers',[...[0,1,2,3].map(i=>box(.05,.016,.016,.002*m,.022-.017*i,-.026)),box(.014,.04,.016,-.024*m,.02,-.016)],KNUCKLE,.05,.85));
      const cuff=new THREE.Group();cuff.add(part(name+'Cuff',[tube(.0235,.025,.032,-.004)],GLOVE,.05,.9),part(name+'Hem',[tube(.0245,.025,.008,.028)],HEM,.05,.9));
      cuff.position.set(.012*m,-.055,.03);cuff.rotation.x=PI;
      f.add(cuff);
      return f;
    }
    const right=fist('lassoR',false),left=fist('lassoL',true);
    // The loop on the right: a ring hanging from the fist on a short tail; the stub of rope through the fist.
    const loop=new THREE.Group();loop.add(part('lassoLoop',ringGeos(.1,.018),ROPE,.05,.9),part('lassoLoopBand',[box(.022,.022,.03,.1,0,0),box(.022,.022,.03,-.1,0,0)],ROPE_D,.05,.9));
    const honda=part('lassoHonda',[box(.016,.07,.016,0,-.035,0)],ROPE,.05,.9);
    right.add(honda);
    // The coil in the left hand: three loops hanging below the fist, facing the camera a little.
    const coil=new THREE.Group();
    coil.add(part('lassoCoil',[...ringGeos(.085,.02).map(g=>g.rotateZ(PI/2).translate(0,-.09,0)),
      ...ringGeos(.078,.02).map(g=>g.rotateZ(PI/2).rotateY(.3).translate(.006,-.085,0)),
      ...ringGeos(.09,.018).map(g=>g.rotateZ(PI/2).rotateY(-.25).translate(-.006,-.095,0))],ROPE,.05,.9),
      part('lassoCoilBands',[box(.03,.024,.03,0,-.005,0),box(.028,.02,.028,0,-.175,0)],ROPE_D,.05,.9));
    left.add(coil);
    // The rope from the coil to the right fist, and on the rope a stub between and below the fists.
    const link=part('lassoLink',[box(.014,.014,1,0,0,.5)],ROPE,.05,.9);
    const stub=part('lassoStub',[box(.018,1,.018,0,.5,0)],ROPE,.05,.9);
    group.add(right,left,loop,link,stub);
    // The counterweight sack: chunky lumps of burlap round its stones, a green patch, a rope tie at its
    // neck; its origin at the tie.
    const SACK=0xa48555,SACK_D=0x76603c,PATCH=0x5b6b4c;
    const sack=new THREE.Group();
    sack.add(part('lassoSack',[box(.1,.085,.085,0,-.075,0),box(.08,.03,.07,0,-.13,0),box(.11,.05,.06,.004,-.07,.006),box(.058,.03,.05,0,-.024,0),box(.03,.03,.03,0,.012,0)],SACK,.05,.95),
      part('lassoSackLumps',[box(.03,.03,.02,-.035,-.095,.04),box(.026,.026,.02,.03,-.05,.043),box(.02,.03,.03,.054,-.09,-.01)],SACK_D,.05,.95),
      part('lassoSackPatch',[box(.036,.032,.006,.018,-.08,.044)],PATCH,.05,.95),
      part('lassoSackTie',[box(.064,.014,.056,0,-.004,0)],ROPE_D,.05,.9));
    sack.scale.setScalar(.85);group.add(sack);
    // Sleeves from each wrist to a fixed elbow out of view.
    const sleeves=[part('lassoSleeveR',[tube(.021,.032,1,0)],SLEEVE,.05,.9),part('lassoSleeveL',[tube(.021,.032,1,0)],SLEEVE,.05,.9)];
    group.add(...sleeves);
    const ELBOW_R=new V(.32,-.52,-.08),ELBOW_L=new V(-.34,-.52,-.08),ELBOW_RH=new V(.22,-.48,-.05),ELBOW_LH=new V(-.2,-.5,-.05);
    const WRIST=new V(.012,-.06,.03),up=new V(0,1,0),e=new THREE.Euler(0,0,0,'YXZ'),w=new V(),d=new V(),el=new V(),a=new V(),b=new V();
    const hand=new V();
    function setArm(s,f,elbow,m){
      f.updateMatrixWorld(true);
      f.localToWorld(w.set(WRIST.x*m,WRIST.y,WRIST.z));
      d.copy(elbow).sub(w);s.position.copy(w);s.scale.set(1,d.length(),1);
      s.quaternion.setFromUnitVectors(up,d.normalize());
    }
    function apply(o){
      const q=o.pos,u=o.rot;
      right.position.set(o.right[0]+q[0],o.right[1]+q[1],o.right[2]+q[2]);right.rotation.set(o.right[3]+u[0],o.right[4]+u[1],o.right[5]+u[2]);
      left.position.set(o.left[0]+q[0],o.left[1]+q[1],o.left[2]+q[2]);left.rotation.set(o.left[3]+u[0],o.left[4]+u[1],o.left[5]+u[2]);
      group.updateMatrixWorld(true);
      const k=o.climb;
      setArm(sleeves[0],right,el.copy(ELBOW_R).lerp(ELBOW_RH,k),1);
      setArm(sleeves[1],left,el.copy(ELBOW_L).lerp(ELBOW_LH,k),-1);
      const has=!o.empty;
      coil.visible=has&&k<.5;honda.visible=has&&k<.5&&o.loop>0;
      // The loop: hanging from the fist, or overhead and spinning while whirling.
      loop.visible=has&&o.loop>0&&k<.5;
      if(loop.visible){
        right.localToWorld(a.set(0,-.07,0));
        if(o.whirl>.02){
          // Overhead: the loop's centre circles the fist, the loop turning with it, seen from below.
          const rad=.09*o.whirl,c=o.spin;
          b.set(a.x-.04+cos(c)*rad,a.y+.16,a.z-.08+sin(c)*rad);
          loop.position.copy(a).lerp(b,o.whirl);loop.rotation.set(.18*o.whirl,-c,0);
          loop.scale.setScalar(1+.45*o.whirl);
        }else{loop.position.set(a.x,a.y-.1,a.z);loop.rotation.set(PI/2-.2,.3,0);loop.scale.setScalar(1);}
      }
      // The sack: on the loop (hanging under it, or flung out from it in the whirl), or between the left
      // hand and the loop while tying.
      sack.visible=has&&k<.5&&o.sack>0&&(loop.visible||o.tying);
      if(sack.visible){
        if(o.whirl>.02)b.set(loop.position.x+cos(o.spin)*.12*o.whirl,loop.position.y-.05,loop.position.z+sin(o.spin)*.12*o.whirl);
        else right.localToWorld(b.set(-.07,-.085,-.035));
        if(o.tying){left.localToWorld(a.set(.01,-.16,0));const e=o.sack*o.sack*(3-2*o.sack);b.lerp(a,1-e);}
        sack.position.copy(b);sack.rotation.set(.1,o.whirl>.02?-o.spin:.4,o.whirl>.02?.5*o.whirl:0);
      }
      // Coil to fist.
      link.visible=has&&k<.5&&o.loop>0&&o.whirl<.5;
      if(link.visible){
        left.localToWorld(a.set(0,-.02,0));right.localToWorld(b.set(0,-.06,0));
        link.position.copy(a);link.lookAt(b);link.scale.set(1,1,a.distanceTo(b));
      }
      // On the rope: a stub through both fists and hanging below.
      stub.visible=k>.5;
      if(stub.visible){
        right.localToWorld(a.set(0,.04,0));left.localToWorld(b.set(0,-.3,0));
        stub.position.copy(b);d.copy(a).sub(b);stub.scale.set(1,d.length(),1);stub.quaternion.setFromUnitVectors(up,d.normalize());
      }
      right.localToWorld(hand.copy(GRIP));
    }
    return {group,apply,hand};
  }
  return {GRIP,motion,build};
})();

// The first-person glider cloth: an old square of cloth, patched and stitched, chunky like the other
// models. Folded, it is a bundle tied with cord in the right fist. Open, both fists hold its front corners
// up at the top of the view and the cloth billows up and back overhead, its trailing part fluttering faster
// with the speed; only a band of its underside shows across the top of the screen. Opening pops it out of
// the bundle with a little overshoot; a click on the ground gives the bundle a tug.
const canopy = (() => {
  const {sin,cos,min,max,tanh,ceil,PI}=Math,{spring}=handgun;
  const clamp=x=>min(1,max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  // Hand poses [x,y,z,pitch,yaw,roll], Euler YXZ, in the layer's view space: the bundle carried low at the
  // right (the left hand out of view); open, each fist up at a top corner of the view.
  const R_CARRY=[.2,-.22,-.45,.4,-.45,-.1],L_CARRY=[-.3,-.62,-.42,0,0,0];
  const R_OPEN=[.37,.12,-.62,-.1,-.15,-.3],L_OPEN=[-.37,.12,-.62,-.1,.15,.3];
  const TUG=.3,N=12;
  function motion(){
    const S=()=>({x:0,v:0}),r=R_CARRY.map(S),l=L_CARRY.map(S),lagYaw=S(),lagPitch=S(),air=S(),land=S(),pop=S(),bank=S();
    let tug=-1,flap=0,breath=0;
    const soft=x=>.075*tanh(x/.075);
    function reset(){
      for(const s of [lagYaw,lagPitch,air,land,pop,bank])s.x=s.v=0;
      r.forEach((s,j)=>{s.x=R_CARRY[j];s.v=0;});l.forEach((s,j)=>{s.x=L_CARRY[j];s.v=0;});tug=-1;flap=breath=0;
    }
    reset();
    // i: as the other weapons', with k (the cloth's openness 0..1), open, speed (m/s), turn (the camera
    // roll of the turn, rad), and this frame's tug, opened, folded.
    return {reset,step(i,dt){
      const n=max(1,ceil(dt*120-1e-6)),h=dt/n,k=ease(i.k||0),sp=i.speed||0;
      if(i.tug)tug=0;
      if(i.opened)pop.v+=7;
      lagYaw.v+=1.3*tanh((i.dx||0)*.0037);lagPitch.v+=1.3*tanh((i.dy||0)*.0037);
      if(i.landed)land.v-=min(9,i.landed)*.05;
      const walk=i.ground?min(1.85,(i.speed||0)/4.65)*(1-(i.slide||0)):0,s=i.stride||0;
      for(let q=0;q<n;q++){
        if(tug>=0){tug+=h/TUG;if(tug>=1)tug=-1;}
        flap+=h*(9+sp*1.1)*k;breath+=h*2.2;
        const shake=tug>=0?sin(PI*tug*3)*(1-tug):0;
        const bob=[sin(s)*.009*walk,(sin(s)**2-.5)*.011*walk,0,cos(2*s)*.01*walk,sin(s)*.01*walk,sin(s)*.03*walk];
        // Open: the fists tremble a little with the cloth's pull.
        const pull=[0,.004*sin(flap*.7)+.003*sin(breath*1.3),0,.02*sin(flap*.5),0,.03*sin(flap*.6)];
        for(let j=0;j<6;j++){
          let tr=R_CARRY[j]+bob[j]+(R_OPEN[j]-R_CARRY[j])*k+pull[j]*k;
          let tl=L_CARRY[j]+bob[j]*.8+(L_OPEN[j]-L_CARRY[j])*k+pull[j]*k*(j===5?-1:1);
          tr+=[.004,.012,0,.25,0,.12][j]*shake;
          spring(r[j],tr,900,50,h);spring(l[j],tl,800,48,h);
        }
        spring(pop,0,260,9,h);spring(bank,i.turn||0,60,14,h);
        spring(lagYaw,0,144,10.8,h);spring(lagPitch,0,144,10.8,h);
        spring(air,i.ground||k>.5?0:min(.02,max(-.008,(i.vy||0)*.0025)),150,12,h);
        spring(land,0,900,15,h);
      }
      const ly=soft(lagYaw.x),lp=soft(lagPitch.x),hold=1-.7*k;
      const lag=(a,m)=>[a[0].x-ly*.06*m,a[1].x+air.x+land.x*.6+lp*.05*m,a[2].x,a[3].x+lp*m,a[4].x+ly*m,a[5].x+ly*.4*m];
      return {right:lag(r,hold),left:lag(l,hold),pos:[0,0,0],rot:[0,0,0],
        k,pop:pop.x,flap,breath,speed:sp,bank:bank.x,
        cam:{pitch:0,roll:sin(s)*.004*walk,y:land.x+.0015*k*sin(flap*.8)}};
    }};
  }

  function build(buildPart){
    const V=THREE.Vector3;
    const part=(name,geos,color,metalness,roughness)=>{
      const positions=[],normals=[],indices=[];
      for(const g of geos){
        const base=positions.length/3;
        positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
        for(const i of g.index.array)indices.push(base+i);
        g.dispose();
      }
      return buildPart({name,positions,normals,indices,color,emissive:0,metalness,roughness},{value:0},true);
    };
    const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    const tube=(r0,r1,l,y)=>new THREE.CylinderGeometry(r1,r0,l,8).translate(0,y+l/2,0);
    // Faded ochre cloth, rust and slate patches, dark cord; gloves and sleeves as the other items'.
    const CLOTH=0x9c7b4c,CLOTH_D=0x6f5434,RUST=0x8a3d28,SLATE=0x4c5d68,CORD=0x3b2a1a;
    const GLOVE=0x404349,KNUCKLE=0x5c6067,SLEEVE=0x80848c,HEM=0x2a2c30;
    const group=new THREE.Group();
    function fist(name,mirror){
      const f=new THREE.Group();f.rotation.order='YXZ';const m=mirror?-1:1;
      f.add(part(name+'Glove',[box(.02,.07,.05,.026*m,-.005,.004),box(.05,.07,.02,.004*m,-.005,.03),box(.044,.024,.05,.004*m,.035,.004)],GLOVE,.05,.9),
        part(name+'Fingers',[...[0,1,2,3].map(i=>box(.05,.016,.016,.002*m,.022-.017*i,-.026)),box(.014,.04,.016,-.024*m,.02,-.016)],KNUCKLE,.05,.85));
      const cuff=new THREE.Group();cuff.add(part(name+'Cuff',[tube(.0235,.025,.032,-.004)],GLOVE,.05,.9),part(name+'Hem',[tube(.0245,.025,.008,.028)],HEM,.05,.9));
      cuff.position.set(.012*m,-.055,.03);cuff.rotation.x=PI;
      f.add(cuff);
      return f;
    }
    const right=fist('clothR',false),left=fist('clothL',true);
    // The bundle: the cloth folded into a fat block, a rust patch and a slate patch showing on the folds,
    // two turns of cord round it and a loop of cord through the fist.
    const bundle=new THREE.Group();
    bundle.add(part('bundleCloth',[box(.15,.034,.1,-.045,.07,-.01),box(.146,.03,.096,-.045,.102,-.01),box(.14,.03,.092,-.047,.13,-.012)],CLOTH,.05,.95),
      part('bundleFolds',[box(.152,.006,.102,-.045,.087,-.01),box(.144,.006,.094,-.046,.117,-.011)],CLOTH_D,.05,.95),
      part('bundlePatch',[box(.05,.035,.004,-.08,.1,.04),box(.004,.03,.04,-.121,.075,0)],RUST,.05,.95),
      part('bundlePatch2',[box(.04,.03,.004,-.015,.072,.04)],SLATE,.05,.95),
      part('bundleCord',[box(.012,.098,.106,-.09,.1,-.01),box(.012,.098,.106,0,.1,-.01),box(.012,.05,.012,0,.03,-.01)],CORD,.05,.9),
      // A loose corner of the cloth hanging out of the folds.
      part('bundleFlap',[new THREE.BoxGeometry(.03,.006,.04).rotateZ(-.7).translate(-.13,.1,.03)],CLOTH_D,.05,.95));
    const BUNDLE=.8;bundle.scale.setScalar(BUNDLE);
    right.add(bundle);
    group.add(right,left);
    // The open cloth: a grid of N x N cells whose points are placed every frame; u runs across (left to
    // right), v from the front edge (in the fists) to the trailing edge overhead and behind.
    const geo=new THREE.BufferGeometry(),M=N+1,pos=new Float32Array(M*M*3),uv=new Float32Array(M*M*2),idx=[];
    for(let j=0;j<M;j++)for(let i=0;i<M;i++){const q=j*M+i;uv[q*2]=i/N;uv[q*2+1]=j/N;}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*M+i,b=a+1,c=a+M,d=c+1;idx.push(a,c,b,b,c,d);}
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
    // Chunky cells (40 across), a hem, patches with dashed stitching, frayed trailing corners; the
    // underside glows a little with the daylight through it.
    const cloth=new THREE.Mesh(geo,new THREE.ShaderMaterial({side:THREE.DoubleSide,
      uniforms:{bounce:shaders.uniforms.partBounce},
      vertexShader:`varying vec2 vu;varying vec3 vn;void main(){vu=uv;vn=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 vu;varying vec3 vn;uniform vec3 bounce;
        float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
        float inRect(vec2 c,vec4 r){return step(r.x,c.x)*step(c.x,r.z)*step(r.y,c.y)*step(c.y,r.w);}
        float onEdge(vec2 c,vec4 r){vec4 g=r+vec4(-1.,-1.,1.,1.)/40.;return inRect(c,g)*(1.-inRect(c,r+vec4(.5,.5,-.5,-.5)/40.));}
        void main(){
          vec2 cell=floor(vu*40.),c=(cell+.5)/40.;
          float n=hash(cell);
          // Frayed trailing edge and corners: a few cells missing.
          if(c.y>.9&&n<.3+.5*step(.96,c.y)*step(abs(c.x-.5),.42))discard;
          vec3 col=vec3(.62,.49,.31);
          col=mix(col,vec3(.52,.40,.25),step(.5,fract(cell.x*.5+cell.y*.25))*.12);
          vec4 p1=vec4(.12,.06,.37,.30),p2=vec4(.62,.04,.87,.22),p3=vec4(.44,.30,.6,.5),p4=vec4(.7,.55,.9,.8),p5=vec4(.18,.6,.36,.75);
          col=mix(col,vec3(.55,.24,.15),inRect(c,p1));
          col=mix(col,vec3(.30,.37,.43),inRect(c,p2));
          col=mix(col,vec3(.38,.27,.16),inRect(c,p3));
          col=mix(col,vec3(.40,.44,.30),inRect(c,p4));
          col=mix(col,vec3(.58,.30,.18),inRect(c,p5));
          // Stitches: every other cell round each patch, pale thread.
          float st=max(max(onEdge(c,p1),onEdge(c,p2)),max(max(onEdge(c,p3),onEdge(c,p4)),onEdge(c,p5)));
          float dash=step(.5,fract((cell.x+cell.y)*.5));
          col=mix(col,vec3(.86,.78,.6),st*dash*.85);
          // The hem: a darker rolled border with its own stitching.
          float hem=1.-step(2.,cell.x)*step(cell.x,37.)*step(2.,cell.y)*step(cell.y,37.);
          float sparse=step(.66,fract((cell.x+cell.y)/3.))*(1.-step(1.,min(min(cell.x,cell.y),min(39.-cell.x,39.-cell.y))));
          col=mix(col,mix(vec3(.40,.30,.18),vec3(.78,.7,.52),sparse*.7),hem);
          col*=.9+.14*n;
          vec3 N=normalize(gl_FrontFacing?vn:-vn);
          float light=max(0.,dot(N,normalize(vec3(-.5,.85,.23))));
          // Seen from below the cloth faces down, away from the light: daylight through the weave.
          float under=max(0.,-N.y);
          col*=vec3(.42,.39,.42)+vec3(.72,.73,.78)*light+vec3(.55,.5,.4)*under*(.6+.4*(1.-hem));
          col+=bounce*.12;
          gl_FragColor=vec4(col,1.);
        }`}));
    cloth.frustumCulled=false;group.add(cloth);
    const sleeves=[part('clothSleeveR',[tube(.021,.032,1,0)],SLEEVE,.05,.9),part('clothSleeveL',[tube(.021,.032,1,0)],SLEEVE,.05,.9)];
    group.add(...sleeves);
    const ELBOW_R=new V(.32,-.52,-.08),ELBOW_L=new V(-.34,-.62,-.08),ELBOW_RU=new V(.62,-.05,-.4),ELBOW_LU=new V(-.62,-.05,-.4);
    const WRIST=new V(.012,-.06,.03),GRIP=new V(0,.045,-.004),up=new V(0,1,0),w=new V(),d=new V(),el=new V();
    const fr=new V(),fl=new V(),clump=new V();
    function setArm(s,f,elbow,m){
      f.updateMatrixWorld(true);
      f.localToWorld(w.set(WRIST.x*m,WRIST.y,WRIST.z));
      d.copy(elbow).sub(w);s.position.copy(w);s.scale.set(1,d.length(),1);
      s.quaternion.setFromUnitVectors(up,d.normalize());
    }
    // The canopy's points from the corners in the fists: the front edge bowed up and back between them,
    // the trailing edge up behind and wider, a dome blown up between, and the flutter running back
    // along it, stronger toward the trailing edge and with the speed. Folding, it collapses to the bundle.
    function shape(o){
      const k=o.k,e=k*k,f=o.flap,b=o.breath,amp=(.006+.0012*min(16,o.speed));
      const dome=.11*(1+.06*sin(b)+.5*o.pop),tilt=o.bank*.35;
      for(let j=0;j<M;j++){
        const v=j/N;
        for(let i=0;i<M;i++){
          const u=i/N,q=(j*M+i)*3,su=sin(PI*u);
          // Front edge between the fists, bowed by the air.
          let x=fl.x+(fr.x-fl.x)*u,y=fl.y+(fr.y-fl.y)*u+.012*su,z=fl.z+(fr.z-fl.z)*u+.05*su;
          // Up and back to the trailing edge, wider than the grip.
          const fy=(fl.y+fr.y)/2,fz=(fl.z+fr.z)/2,bx=(u-.5)*1.4,by=fy+.34,bz=fz+.95;
          x+=(bx-x)*v;y+=(by-y)*v;z+=(bz-z)*v;
          y+=dome*su*sin(PI*min(1,v*1.1));
          // Flutter: waves running back, the trailing edge and the side edges flapping most.
          const edge=v*v+.4*(1-su)*v;
          y+=amp*(1+4*edge)*sin(f*1.3-v*9+u*3.1)+amp*1.5*edge*sin(f*2.3+u*11);
          x+=amp*.8*edge*sin(f*1.7+v*6);
          y+=tilt*(x);
          // Folded: everything gathered at the bundle in the right fist, crumpled.
          const cx=clump.x+.05*(u-.5)+.01*sin(i*2.1+j),cy=clump.y+.04*(v-.5)+.01*sin(j*1.7+i),cz=clump.z+.03*sin(i+j*1.3);
          pos[q]=cx+(x-cx)*e;pos[q+1]=cy+(y-cy)*e;pos[q+2]=cz+(z-cz)*e;
        }
      }
      geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();
    }
    function apply(o){
      const q=o.pos,u=o.rot;
      right.position.set(o.right[0]+q[0],o.right[1]+q[1],o.right[2]+q[2]);right.rotation.set(o.right[3]+u[0],o.right[4]+u[1],o.right[5]+u[2]);
      left.position.set(o.left[0]+q[0],o.left[1]+q[1],o.left[2]+q[2]);left.rotation.set(o.left[3]+u[0],o.left[4]+u[1],o.left[5]+u[2]);
      group.updateMatrixWorld(true);
      const k=o.k;
      setArm(sleeves[0],right,el.copy(ELBOW_R).lerp(ELBOW_RU,k),1);
      setArm(sleeves[1],left,el.copy(ELBOW_L).lerp(ELBOW_LU,k),-1);
      left.visible=sleeves[1].visible=k>.02;
      bundle.visible=k<.25;bundle.scale.setScalar(BUNDLE*(1-k*2.5));
      cloth.visible=k>.03;
      if(cloth.visible){
        right.localToWorld(fr.copy(GRIP));left.localToWorld(fl.set(-GRIP.x,GRIP.y,GRIP.z));
        right.localToWorld(clump.set(-.045*BUNDLE,.1*BUNDLE,-.01));
        shape(o);
      }
    }
    return {group,apply,cloth};
  }
  return {R_CARRY,R_OPEN,L_OPEN,motion,build};
})();
