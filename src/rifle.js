'use strict';
// The assault rifle, a rack weapon: held down it fires on, 10 rounds a second out of a curved magazine of 30, which
// is taken out and put in by hand (R, or by itself when empty; the spare ones never run out).
// rifleRules: rate, rounds, reload, the kick and spread of a long burst (pure, Node-tested); rifler: the first-person
// model and its motion (as weapon.js's); rifleSystem: the firing, tracers, empty cases and chips.
const rifleRules=(()=>{
  const {min,max,sqrt,sin,cos,exp,PI}=Math;
  // GAP: s between two rounds. RELOAD: s in all; the new magazine is in at SEAT of it. BEAT: s from the last round to
  // the reload that starts by itself.
  const MAG=30,GAP=.1,RELOAD=2,SEAT=.62,BEAT=.2;
  // Heat 0..1: HEAT more with each round; WAIT s after the last one it falls, from full to none in COOL s. It widens the
  // aim to SPREAD and lifts the view to RISE (rad); a round fired cold goes exactly where you aim.
  const HEAT=.13,WAIT=.12,COOL=.35,SPREAD=1.1*PI/180,RISE=2*PI/180;
  const gun=(mag=MAG)=>({ammo:mag,mag,cool:0,load:0,dry:false,pull:false,idle:9,heat:0,rise:0,wide:0,shots:0});
  // R, or by itself: takes the magazine out, unless it is full or a reload is under way. dry: it was empty.
  function reload(s){
    if(s.load||s.ammo>=s.mag)return false;
    s.load=RELOAD;s.dry=!s.ammo;return true;
  }
  // One step. held: the trigger is down (s.pull: it was pulled since the last step, however shortly); ready: the rifle
  // is up in your hands (if not, a reload is dropped). What happened, in e: shot, click (nothing to fire), load (a reload
  // began), was and now (how far the reload got in this step, 0..1).
  function tick(s,dt,held,ready=true,e={}){
    e.shot=e.click=e.load=false;e.was=e.now=0;
    s.idle+=dt;if(s.idle>WAIT)s.heat=max(0,s.heat-dt/COOL);
    const to=RISE*s.heat;s.rise+=(to-s.rise)*(1-exp(-dt*(to>s.rise?30:9)));
    const left=s.cool;s.cool-=dt;
    if(!ready){s.load=0;s.pull=false;s.cool=max(0,s.cool);return e;}
    if(s.load){
      e.was=1-s.load/RELOAD;s.load=s.load-dt>1e-9?s.load-dt:0;e.now=1-s.load/RELOAD;
      if(e.was<SEAT&&e.now>=SEAT)s.ammo=s.mag;
      e.click=s.pull;s.pull=false;s.cool=max(0,s.cool);return e;
    }
    if((held||s.pull)&&s.cool<=1e-9){
      s.pull=false;
      if(s.ammo){
        s.ammo--;s.shots++;s.wide=s.heat;s.heat=min(1,s.heat+HEAT);s.idle=0;e.shot=true;
        // (What is left of the step goes to the next round: ten a second at any frame rate.)
        s.cool=GAP+(left>0?s.cool:0);
      }else{e.click=true;e.load=reload(s);}
    }else if(!s.ammo&&s.idle>=BEAT)e.load=reload(s);
    s.cool=max(0,s.cool);
    return e;
  }
  // How far a round leaves the line of sight, [sideways, up] (rad), at heat wide; u, v: random, 0..1.
  function scatter(wide,u,v){const r=SPREAD*wide*sqrt(u),a=2*PI*v;return [r*cos(a),r*sin(a)];}
  // A new level: the added rounds are in the magazine at once.
  function resize(s,mag){if(mag!==s.mag){s.ammo=min(mag,s.ammo+max(0,mag-s.mag));s.mag=mag;}}
  return {MAG,GAP,RELOAD,SEAT,BEAT,HEAT,WAIT,COOL,SPREAD,RISE,gun,reload,tick,scatter,resize};
})();

// ---------- the model and its motion ----------
// Ours: a short, square carbine of dark steel, worn orange plates on its sides, a vented forend, a square muzzle and a
// curved magazine. Frame: origin at the web of the right hand on top of the rear grip, barrel along -z.
const rifler=(()=>{
  const {sin,cos,min,max,abs,tanh,random,ceil,PI}=Math,{spring}=handgun;
  const clamp=x=>min(1,max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},over=(u,a,b)=>ease((u-a)/(b-a));
  // Poses as [x,y,z,pitch,yaw,roll], Euler order YXZ. FIRE: brought up while it fires; LOAD: muzzle up and turned over, so
  // the magazine shows; RACK added while the left hand works the handle.
  const CARRY=[.155,-.158,-.4,-.01,.12,-.05],FIRE=[.122,-.136,-.375,.012,.07,-.015],SPRINT=[-.02,-.03,.04,.2,.42,-.3];
  const LOAD=[.1,-.105,-.43,.34,.3,-.62],RACK=[.01,-.01,.01,-.12,-.05,.28];
  const SLIDE=[-.015,-.02,.01,.05,.02,.2],CROUCH=[0,-.007,0,.015,0,.02];
  // The reload's stages (fractions of it): the hand on the magazine, it is out, the new one comes up, it is in
  // (rifleRules.SEAT), the hand on the handle, the handle pulled back, let go.
  const AT={grab:.15,out:.33,up:.4,seat:rifleRules.SEAT,hook:.72,back:.8,go:.84};
  // u: 0..1 of the reload (-1: none); dry: the magazine was empty, so the handle is pulled too. tilt: the pose; hand: the
  // left hand 0 at the forend .. 1 at the magazine; mag: 0 seated .. 1 out of sight; hook: 1 at the handle.
  function loadPose(u,dry){
    const r={tilt:0,rack:0,hand:0,mag:0,hook:0,pull:0,bump:0,fresh:u>=(AT.out+AT.up)/2};
    if(u<0||u>=1)return r;
    const end=dry?AT.go+.02:.72;
    r.tilt=over(u,0,AT.grab)*(1-over(u,end,1));
    r.hand=u<AT.seat+.03?over(u,.02,AT.grab):dry?1:1-over(u,.68,.88);
    r.mag=u<AT.up?over(u,AT.grab+.02,AT.out):1-over(u,AT.up,AT.seat-.02);
    if(u>=AT.seat)r.mag=0;
    if(dry&&u>AT.seat+.03){r.hook=over(u,AT.seat+.03,AT.hook);r.rack=r.hook*(1-over(u,AT.go,1));r.pull=u<AT.go?over(u,AT.hook,AT.back):max(0,1-(u-AT.go)/.012);if(u>AT.go){r.hand=1-over(u,AT.go+.01,.98);}}
    r.bump=max(0,1-abs(u-AT.seat)/.035)+(dry?.7*max(0,1-abs(u-AT.go-.01)/.03):0);
    return r;
  }
  function motion(){
    const S=()=>({x:0,v:0}),pose=CARRY.map(S);
    const up=S(),push=S(),flip=S(),side=S(),twist=S(),kick=S(),lagYaw=S(),lagPitch=S(),air=S(),land=S(),bolt=S();
    const all=[up,push,flip,side,twist,kick,lagYaw,lagPitch,air,land,bolt],soft=x=>.075*tanh(x/.075);
    let hold=0,flash=0;
    function reset(){for(const s of all)s.x=s.v=0;pose.forEach((s,j)=>{s.x=CARRY[j];s.v=0;});hold=flash=0;}
    reset();
    // i: as the handgun's, with shots (rounds fired since the last frame), load (0..1, or -1), dry, empty and rise (the
    // view lifted by a long burst, rad).
    return {reset,step(i,dt){
      const n=max(1,ceil(dt*120-1e-6)),h=dt/n;
      flash=max(0,flash-dt*24);
      for(let k=0;k<i.shots;k++){
        // Straight back and a little up: short and hard, so it is home again before the next round.
        hold=1.1;flash=1;push.v+=1.25+random()*.25;flip.v+=.95+random()*.5;side.v+=(random()-.5)*.34;twist.v+=(random()-.5)*2.6;
        kick.v+=.13/(1-24*h);bolt.x=1;bolt.v=0;
      }
      lagYaw.v+=1.35*tanh(i.dx*.0037);lagPitch.v+=1.35*tanh(i.dy*.0037);
      if(i.landed)land.v-=min(9,i.landed)*.05;
      const loading=i.load>=0,r=loadPose(loading?i.load:-1,i.dry);if(loading)hold=0;
      const sl=i.slide||0,cr=i.crouch||0,s=i.stride,t=i.clock,sprint=i.sprint&&i.speed>1&&hold<=0&&!loading?1:0;
      const walk=i.ground?min(1.85,i.speed/4.65)*(1-sl):0;
      for(let k=0;k<n;k++){
        hold=max(0,hold-h);spring(up,hold>0?1:0,hold>0?900:70,hold>0?60:17,h);
        const a=clamp(up.x),swing=walk*(1+sprint)*(1-.6*a)*(1-.6*r.tilt);
        const bob=[sin(s)*.009*swing+sin(t*.9)*.002,(sin(s)**2-.5)*.011*swing+sin(t*1.8)*.0012,0,
          cos(2*s)*.012*swing,sin(s)*.01*swing,sin(s)*.04*swing+sin(t*.9)*.011];
        for(let j=0;j<6;j++){
          let to=CARRY[j]+(FIRE[j]-CARRY[j])*a+SPRINT[j]*sprint+SLIDE[j]*sl+CROUCH[j]*cr;
          to+=(LOAD[j]-to)*r.tilt+RACK[j]*r.rack+bob[j]+[0,.012,-.008,.07,0,-.03][j]*r.bump;
          spring(pose[j],to,560,40,h);
        }
        for(const x of [push,flip,side,twist])spring(x,0,900,38,h);
        spring(kick,0,400,24,h);bolt.x=max(0,bolt.x-h*15);
        spring(lagYaw,0,144,10.8,h);spring(lagPitch,0,144,10.8,h);
        spring(air,i.ground?0:min(.02,max(-.008,i.vy*.0025)),150,12,h);spring(land,0,900,15,h);
      }
      const ly=soft(lagYaw.x),lp=soft(lagPitch.x),p=pose.map(x=>x.x);
      return {
        pos:[p[0]+side.x-ly*.06,p[1]+air.x+land.x*.6+lp*.05,p[2]+push.x],
        rot:[p[3]+flip.x+lp,p[4]+ly+side.x*1.2,p[5]+twist.x+ly*.4],
        load:r,flash,bolt:max(sin(min(1,bolt.x)*PI),r.pull,i.empty&&!r.fresh?.8:0),empty:!!i.dry&&!r.fresh,
        cam:{pitch:(i.rise||0)+kick.x+.005*r.bump,roll:sin(s)*.005*walk+.012*r.tilt,y:land.x}
      };
    }};
  }

  function build(buildPart){
    const V=THREE.Vector3,GRIP=.28,glint={value:0};
    const part=(name,geos,color,metalness,roughness,emissive)=>{
      const positions=[],normals=[],indices=[];
      for(const g of geos){
        const base=positions.length/3;
        positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
        for(const i of g.index.array)indices.push(base+i);
        g.dispose();
      }
      return buildPart({name,positions,normals,indices,color,emissive,metalness,roughness},glint,true);
    };
    const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
    // The same on both sides.
    const both=(w,h,d,x,y,z)=>[box(w,h,d,x,y,z),box(w,h,d,-x,y,z)];
    // A square tube along z with its edges cut off, w wide and h high.
    const bar=(w,h,l,x,y,z)=>new THREE.CylinderGeometry(.5412,.5412,l,8).rotateY(PI/8).rotateX(PI/2).scale(w,h,1).translate(x,y,z);
    const tube=(r0,r1,l,y)=>new THREE.CylinderGeometry(r1,r0,l,8).translate(0,y+l/2,0);
    const gripAt=new V(0,-.05,.014),inGrip=g=>g.rotateX(-GRIP).translate(gripAt.x,gripAt.y,gripAt.z);
    const group=new THREE.Group(),mag=new THREE.Group(),off=new THREE.Group(),bolt=new THREE.Group();group.rotation.order='YXZ';
    // Tones kept apart at 270 rows: near-black grips, dark blue-grey steel, paler worn edges, orange plates.
    const POLY=0x17191d,STEEL=0x343a43,DARK=0x23272d,EDGE=0x7e8690,BARE=0xa9b0b8,ORANGE=0xb4541c,RUST=0x74340f,BLACK=0x060607,BRASS=0xc09a48;
    const GLOVE=0x404349,KNUCKLE=0x5c6067,SLEEVE=0x80848c,HEM=0x2a2c30,Y=.04;
    group.add(
      part('rifleBody',[box(.034,.034,.21,0,.008,-.075),box(.036,.04,.052,0,-.012,-.138),inGrip(box(.029,.1,.043,0,-.002,0)),
        box(.006,.004,.058,0,-.03,-.055),box(.006,.026,.006,0,-.018,-.084),box(.03,.018,.03,0,.018,.045),
        box(.03,.034,.014,0,Y-.004,.036),box(.026,.1,.016,0,.004,.17)],POLY,.05,.85),
      // The stock: two bare rods to a thin butt plate, so the hand on the grip stays in sight.
      part('rifleStock',[...both(.007,.007,.13,.0095,Y+.004,.1),box(.009,.009,.135,0,-.026,.112).rotateX(-.12)],EDGE,.35,.5),
      part('rifleUpper',[bar(.04,.046,.235,0,Y,-.085),bar(.046,.05,.17,0,Y,-.285)],STEEL,.22,.6),
      // Worn edges: along the top and the forend's rims, the lip of the magazine well.
      part('rifleEdges',[...both(.003,.003,.225,.0118,Y+.0218,-.088),...both(.003,.003,.16,.0136,Y+.0238,-.285),
        bar(.048,.052,.006,0,Y,-.369),bar(.048,.052,.005,0,Y,-.2025),box(.039,.005,.055,0,-.033,-.138)],EDGE,.3,.5),
      part('rifleOrange',[...both(.0035,.024,.092,.0195,Y-.004,-.058),...both(.0035,.0105,.128,.0225,Y+.001,-.29),box(.0375,.012,.0535,0,-.024,-.138)],ORANGE,.08,.75),
      // What the paint has lost: corners and scratches.
      part('rifleWorn',[...both(.0042,.006,.01,.0195,Y+.0052,-.1),...both(.0042,.005,.007,.0195,Y-.0135,-.0155),...both(.0042,.003,.018,.0195,Y-.009,-.07),
        ...both(.0042,.004,.012,.0225,Y+.0045,-.348),...both(.0042,.003,.01,.0225,Y-.003,-.232),box(.0382,.004,.011,0,-.021,-.12)],BARE,.35,.5),
      part('rifleRust',[...both(.0039,.004,.03,.0195,Y-.014,-.045),...both(.0039,.003,.022,.0195,Y+.0065,-.03),...both(.0039,.003,.03,.0225,Y-.0035,-.3)],RUST,.05,.9),
      // Vents along the forend, over the plate; the slot the handle runs in; the port on the right.
      part('rifleVents',[...[0,1,2,3].flatMap(i=>both(.003,.007,.022,.0213,Y+.0125,-.232-.035*i)),box(.003,.005,.075,-.0197,Y+.013,-.068),
        box(.003,.015,.05,.0202,Y+.0085,-.115),box(.022,.022,.002,0,Y,-.475)],BLACK,0,1),
      part('rifleBarrel',[bar(.022,.022,.05,0,Y,-.395),bar(.014,.014,.04,0,Y-.02,-.385)],EDGE,.35,.45),
      part('rifleMuzzle',[bar(.032,.032,.055,0,Y,-.446)],DARK,.25,.55),
      part('rifleMuzzleCuts',[...[0,1].flatMap(i=>[...both(.003,.014,.008,.0155,Y,-.436-.018*i),box(.014,.003,.008,0,Y+.0155,-.436-.018*i)])],BLACK,0,1),
      // The spine: a tall rib on two feet over the forend, open under it, flat behind.
      part('rifleRail',[box(.013,.009,.16,0,Y+.0275,-.105),box(.015,.009,.2,0,Y+.043,-.27),box(.013,.02,.022,0,Y+.032,-.36),box(.013,.024,.02,0,Y+.031,-.183)],DARK,.2,.6),
      part('rifleRailEdge',[...both(.0025,.0025,.2,.0068,Y+.047,-.27),box(.0155,.0095,.012,0,Y+.043,-.225),box(.0155,.0095,.012,0,Y+.043,-.265),box(.0155,.0095,.012,0,Y+.043,-.305)],EDGE,.3,.5),
      // Sights: a post in front, a square frame behind.
      part('rifleSights',[box(.005,.022,.007,0,Y+.055,-.352),box(.022,.006,.012,0,Y+.034,-.03),...both(.0045,.026,.009,.0105,Y+.046,-.03),box(.0255,.0045,.009,0,Y+.06,-.03)],POLY,.1,.7),
      part('rifleDot',[box(.0062,.006,.003,0,Y+.064,-.3475)],ORANGE,0,.8,0x8a3a08),
      part('rifleTrigger',[box(.005,.02,.006,0,-.012,-.058),box(.003,.007,.014,-.0185,.012,.012)],BARE,.3,.5));
    // The bolt: a handle on the left, bright steel in the port on the right; back with every round.
    bolt.add(part('rifleHandle',[box(.022,.009,.013,-.029,Y+.013,-.102),box(.009,.015,.017,-.04,Y+.013,-.102)],BARE,.35,.45),
      part('rifleBolt',[box(.003,.01,.034,.0206,Y+.0085,-.118)],BARE,.5,.35));
    // The magazine, curving forward: five pieces along an arc, ribs, the round on top, a worn orange foot.
    const SEAT=new V(0,-.026,-.138),steel=[],ribs=[],slots=[];let my=0,mz=0,mb=0;
    const along=(g,b)=>g.rotateX(b).translate(0,my,mz);
    for(let i=0;i<5;i++){
      const l=.03;mb=.02+i*.1;my-=cos(mb)*l/2;mz-=sin(mb)*l/2;
      steel.push(along(box(.024,l+.004,.046,0,0,0),mb));
      ribs.push(along(box(.0265,l+.003,.004,0,0,-.0235),mb),along(box(.0265,l+.003,.004,0,0,.0235),mb),along(box(.0262,.0035,.03,0,0,0),mb));
      if(i)slots.push(along(box(.0272,.0062,.022,0,.0105,0),mb));
      my-=cos(mb)*l/2;mz-=sin(mb)*l/2;
    }
    my-=.005;const foot=along(box(.031,.012,.054,0,0,0),mb);
    const brass=part('rifleRounds',[...slots,box(.009,.009,.03,0,.006,.004)],BRASS,.3,.5);
    mag.add(part('rifleMag',steel,0x4c545e,.2,.6),part('rifleMagRibs',ribs,EDGE,.25,.55),part('rifleMagFoot',[foot],ORANGE,.08,.75),brass);
    // The flash at the muzzle: a hot core, a long tongue and four short ones out of the cuts. Turned and resized each round.
    const flare=new THREE.Group(),glow=(color,opacity)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    flare.position.set(0,Y,-.478);
    const tongue=(r,l,color,o,x,y,z)=>{const d=new V(x,y,z).normalize(),m=new THREE.Mesh(new THREE.ConeGeometry(r,l,4),glow(color,o));
      m.quaternion.setFromUnitVectors(new V(0,1,0),d);m.position.copy(d).multiplyScalar(l*.46);m.visible=false;flare.add(m);return m;};
    const tongues=[tongue(.03,.2,0xffefc8,1,0,0,-1),tongue(.05,.15,0xff9430,.8,0,0,-1),
      ...[0,1,2,3].map(i=>tongue(.02,.12,i%2?0xff8326:0xffb050,.8,cos(i*PI/2+.6),sin(i*PI/2+.6),-.55))];
    const muzzle=new THREE.Object3D(),port=new THREE.Object3D();muzzle.position.set(0,Y,-.49);port.position.set(.03,Y+.01,-.115);
    group.add(bolt,mag,flare,muzzle,port);
    // The right hand round the rear grip, as on the flamethrower.
    group.add(part('rifleGloveR',[inGrip(box(.016,.07,.054,.023,-.004,.004)),inGrip(box(.044,.026,.02,.006,.042,.032)),
        inGrip(box(.04,.05,.024,.008,-.04,.032)),inGrip(box(.036,.03,.04,.006,-.072,.028))],GLOVE,.05,.9),
      part('rifleFingersR',[...[0,1,2].flatMap(i=>[inGrip(box(.046,.018,.02,.006,-.006-.022*i,-.032)),inGrip(box(.012,.016,.03,-.021,-.006-.022*i,-.016))]),
        box(.012,.012,.036,.02,-.008,-.04),box(.012,.014,.046,-.024,.024,-.022)],KNUCKLE,.05,.85));
    // The left hand: a fist round an upright bar (+y) at its origin, the palm on its -x side, the wrist at -y.
    off.add(part('rifleGloveL',[box(.02,.076,.05,-.027,0,.002),box(.03,.05,.046,-.036,-.012,.008)],GLOVE,.05,.9),
      part('rifleFingersL',[...[0,1,2,3].flatMap(i=>{const y=.027-.0185*i;return [box(.046,.0165,.016,-.003,y,-.03),box(.013,.0165,.03,.0215,y,-.014)];}),
        box(.014,.016,.044,-.018,.044,-.004)],KNUCKLE,.05,.85));
    const cuff=()=>{const g=new THREE.Group();g.add(part('cuff',[tube(.0235,.025,.032,-.004)],GLOVE,.05,.9),part('hem',[tube(.0245,.025,.008,.028)],HEM,.05,.9));return g;};
    const sleeveR=part('sleeveR',[tube(.021,.032,1,0)],SLEEVE,.05,.9),sleeveL=part('sleeveL',[tube(.021,.032,1,0)],SLEEVE,.05,.9),cuffR=cuff(),cuffL=cuff();
    group.add(sleeveR,cuffR,off);off.add(sleeveL,cuffL);
    const WRIST_R=new V(.008,-.105,.07),WRIST_L=new V(-.044,-.045,.022),ELBOW_R=new V(.34,-.48,-.1),ELBOW_L=new V(-.2,-.56,-.42);
    // Where the left hand goes: under the forend, round the magazine, over the handle.
    const turn=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ')),roll=a=>turn(0,0,a);
    const FORE=new V(-.002,Y-.018,-.262),FORE_Q=roll(.5).multiply(turn(-1.05,0,0));
    const HOLD=new V(0,-.092,-.018),HOLD_Q=turn(.2,-.15,0),HOOK=new V(-.03,Y+.012,-.085),HOOK_Q=roll(.5).multiply(turn(-.5,-.5,0));
    // Out: down along the well, tipped forward, then away below the view (AWAY: in view space).
    const AWAY=new V(-.2,-.42,.1),PULL=.1;
    const q=new THREE.Quaternion(),inv=new THREE.Quaternion(),up=new V(0,1,0),w=new V(),dir=new V(),gone=new V(),held=new V();
    function reach(sleeve,cuffs,wrist,elbow){
      sleeve.position.copy(wrist);cuffs.position.copy(wrist);
      sleeve.parent.localToWorld(w.copy(wrist));
      dir.copy(elbow).sub(w);
      sleeve.scale.set(1,dir.length(),1);
      sleeve.parent.getWorldQuaternion(q).invert();
      sleeve.quaternion.setFromUnitVectors(up,dir.applyQuaternion(q).normalize());
      cuffs.quaternion.copy(sleeve.quaternion);
    }
    let lit=false;
    function apply(o){
      const r=o.load;
      group.position.fromArray(o.pos);group.rotation.set(o.rot[0],o.rot[1],o.rot[2]);
      bolt.position.z=.05*o.bolt;brass.visible=!o.empty;
      // The magazine, seated or on its way.
      inv.copy(group.quaternion).invert();
      const down=clamp(r.mag/.4),far=clamp((r.mag-.3)/.7);
      mag.position.copy(SEAT);mag.position.y-=PULL*down;mag.position.z-=.012*down;mag.rotation.x=.3*down+.4*far;
      mag.position.add(gone.copy(AWAY).applyQuaternion(inv).multiplyScalar(far));
      mag.visible=r.mag<.999;
      // The left hand with it, then at the handle.
      held.copy(HOLD).applyQuaternion(mag.quaternion).add(mag.position);
      off.position.copy(FORE).lerp(held,r.hook?1:r.hand);off.quaternion.copy(FORE_Q).slerp(HOLD_Q,r.hook?1:r.hand);
      if(r.hook){
        held.copy(HOOK);held.z+=.05*r.pull;
        if(r.hand<1){off.position.copy(FORE).lerp(held,r.hand);off.quaternion.copy(FORE_Q).slerp(HOOK_Q,r.hand);}
        else{off.position.lerp(held,r.hook);off.quaternion.slerp(HOOK_Q,r.hook);}
      }
      // A new shape each round, gone in two frames.
      const on=o.flash>.3;glint.value=o.flash*.25;
      if(on&&!lit){flare.rotation.z=random()*PI;const k=.8+random()*.5;flare.scale.set(k,k,.75+random()*.7);}
      lit=on&&o.flash<1;
      for(const m of tongues)m.visible=on;
      group.updateMatrixWorld(true);
      reach(sleeveR,cuffR,WRIST_R,ELBOW_R);reach(sleeveL,cuffL,WRIST_L,ELBOW_L);
    }
    return {group,mag,off,muzzle,port,apply};
  }
  return {CARRY,FIRE,LOAD,AT,loadPose,motion,build};
})();

// ---------- the firing ----------
// scene may be null (tests): then nothing is drawn. keys: the keys held (game.js); fight.barrel and fight.port: the
// muzzle and the case port in camera space, as last drawn.
function rifleSystem(scene,player,fight,keys){
  const R=rifleRules,A=rifler.AT,{sin,min,max,random,PI}=Math,V=THREE.Vector3;
  const size=()=>upgrades.ammo('rifle',R.MAG),say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  // fired: rounds since the last frame (combat.js's motion takes them).
  const state=Object.assign(R.gun(size()),{fired:0});
  const eye=new V(),dir=new V(),from=new V(),at=new V(),ray=new THREE.Ray(),look=new THREE.Euler(0,0,0,'YXZ'),aim=new THREE.Euler(0,0,0,'YXZ'),e={};
  let fKey=false,shown='';

  // ----- tracers, empty cases, chips: pooled -----
  const fx=scene&&(()=>{
    const CASES=56,LINES=8,SPEED=230,STREAK=5,m=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V(),mid=new V(),ax=new V(),Z=new V(0,0,1);
    const pool=(geo,mat,n)=>{const mesh=new THREE.InstancedMesh(geo,mat,n);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);return mesh;};
    const lines=pool(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xffc765,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}),LINES);
    const shells=pool(new THREE.CylinderGeometry(.007,.007,.034,6),new THREE.ShaderMaterial({
      vertexShader:'varying vec3 n;void main(){n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec3 n;void main(){float l=max(0.,dot(normalize(n),normalize(vec3(-.4,.85,.3))));gl_FragColor=vec4(vec3(.62,.43,.15)*(.5+.6*l)+vec3(.9,.75,.45)*pow(l,8.)*.6,1.);}'}),CASES);
    const trace=Array.from({length:LINES},()=>({p:new V(),d:new V(),len:0,s:9})),brass=Array.from({length:CASES},()=>({p:new V(),v:new V(),q:new THREE.Quaternion(),w:new V(),t:9,floor:0,rest:false}));
    // (bomb.js's flying stone and dust.)
    const bits=typeof bombFx==='function'?bombFx(scene,(x,y,z)=>y-world.groundBelow(x,y+.3,z)):null;
    let nt=0,nc=0,busy=0,tinkle=0;
    return {
      tracer(a,b){const c=trace[nt++%LINES];c.p.copy(a);c.d.copy(b).sub(a);c.len=c.d.length();c.d.divideScalar(c.len||1);c.s=0;},
      eject(a){
        const b=brass[nc++%CASES],p=player,k=1.7+random()*.7;
        b.p.copy(a);b.v.set(k,1.5+random()*.8,.25+random()*.5).applyEuler(look);b.v.x+=p.vx;b.v.y+=max(0,p.vy)*.5;b.v.z+=p.vz;
        b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(50);b.q.setFromEuler(aim);b.t=0;b.rest=false;b.floor=world.groundBelow(a.x,a.y,a.z);
      },
      // Where a round meets the rock: grit thrown back at you, and a puff.
      chip(p,d){
        if(!bits)return;busy=3;ax.copy(d).multiplyScalar(-1);ax.y+=.35;
        bits.rubble(p,4,{size:.035,speed:3.6,spread:.02,n:ax,life:1.3});bits.dust(p,2,{size:.34,speed:1.1,spread:.03,n:ax,life:.55,alpha:.5});
      },
      // Once a frame. camera: for the streaks' width, at least about a pixel.
      draw(camera,dt){
        let n=0;
        for(const c of trace){
          if(c.s>=c.len+STREAK)continue;
          c.s+=SPEED*dt;const a=max(0,c.s-STREAK),b=min(c.len,c.s);if(b-a<.05)continue;
          mid.copy(c.p).addScaledVector(c.d,(a+b)/2);const w=max(.008,.0042*mid.distanceTo(camera.position));
          lines.setMatrixAt(n++,m.compose(mid,q.setFromUnitVectors(Z,c.d),s.set(w,w,b-a)));
        }
        lines.count=n;if(n)lines.instanceMatrix.needsUpdate=true;
        n=0;
        for(const b of brass){
          if(b.t>=5)continue;b.t+=dt;
          if(!b.rest){
            b.v.y-=14*dt;b.p.addScaledVector(b.v,dt);const l=b.w.length();if(l>.01)b.q.premultiply(q.setFromAxisAngle(ax.copy(b.w).divideScalar(l),l*dt));
            if(b.p.y<b.floor+.012){
              // (Over an edge it falls on, to what is under it there.)
              const f=world.groundBelow(b.p.x,b.floor+.3,b.p.z);
              if(f<b.floor-.05)b.floor=f;
              else{
                b.p.y=b.floor+.012;if(b.v.y<-1.4&&tinkle++%4===0)say('rifleCase');
                b.v.set(b.v.x*.5,-b.v.y*.32,b.v.z*.5);b.w.multiplyScalar(.45);
                if(b.v.y<.5){b.rest=true;b.q.setFromAxisAngle(Z,PI/2).premultiply(q.setFromAxisAngle(ax.set(0,1,0),random()*6));}
              }
            }
          }
          shells.setMatrixAt(n++,m.compose(b.p,b.q,s.setScalar(min(1,(5-b.t)*3))));
        }
        shells.count=n;if(n)shells.instanceMatrix.needsUpdate=true;
        if(busy>0&&bits){busy-=dt;bits.step(dt);}
      },
      clear(){for(const c of trace)c.s=1e9;for(const b of brass)b.t=9;lines.count=shells.count=0;if(bits){bits.clear();bits.step(0);}busy=0;}
    };
  })();

  // A round along the view (lifted as the long burst lifts it: always at the crosshair), off it by the spread.
  function shoot(){
    const p=player,[x,y]=R.scatter(state.wide,random(),random());
    eye.set(p.x,p.y+(p.eye||1.68)+sin(p.step)*p.bob*.004-p.kick,p.z);
    look.set(min(1.57,p.pitch+state.rise),p.yaw,0);aim.set(look.x+y,p.yaw+x,0);
    ray.origin.copy(eye);ray.direction.copy(dir.set(0,0,-1).applyEuler(aim));
    state.fired++;say('rifleShot');
    const h=fight.strike(ray,'rifle',5);
    if(!fx)return;
    from.copy(fight.barrel).applyEuler(look).add(eye);ray.at(h.what?h.dist:60,at);
    if(from.distanceToSquared(eye)<eye.distanceToSquared(at))fx.tracer(from,at);
    fx.eject(from.copy(fight.port).applyEuler(look).add(eye));
    if(h.what==='rock')fx.chip(at.copy(eye).addScaledVector(dir,max(0,h.dist-.06)),dir);
  }
  // The trigger pulled (key: with F, which then holds it as the button does).
  function pull(key){state.pull=true;if(key)fKey=true;}
  function reload(){const f=fight.state;if(f.weapon==='rifle'&&!f.swap&&f.eggHP)R.reload(state);}
  function update(dt){
    const f=fight.state,mine=f.weapon==='rifle'&&f.eggHP>0,ready=mine&&!f.swap;
    R.resize(state,size());
    if(!(mine&&keys&&keys.has('KeyF')))fKey=false;
    R.tick(state,dt,ready&&(f.held||fKey),ready,e);
    if(e.shot)shoot();
    if(e.click)say('rifleDry');
    if(e.now){
      const past=u=>e.was<u&&e.now>=u;
      if(past(A.grab+.03))say('rifleMag',0);if(past(A.seat))say('rifleMag',1);
      if(state.dry){if(past(A.hook+.02))say('rifleBolt',0);if(past(A.go))say('rifleBolt',1);}
    }
  }
  // Once a frame, before the scene is drawn.
  function draw(camera,dt){
    if(fx)fx.draw(camera,dt);
    const key=state.ammo+' '+state.mag+' '+state.load.toFixed(2);
    if(key!==shown){shown=key;if(fight.state.weapon==='rifle')fight.hud();}
  }
  function reset(){Object.assign(state,R.gun(size()),{fired:0});fKey=false;if(fx)fx.clear();}
  const sys={state,update,draw,reset,pull,reload};
  fight.setRifle(sys);
  return sys;
}
