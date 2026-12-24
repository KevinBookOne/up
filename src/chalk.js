'use strict';
// The chalk bag. Walking over one picks it up. Q with the pickaxe in
// hand chalks up: a clap of the hands in a puff of white dust (about 0.5 s) that uses one bag. The next
// CHALKED pick bites hold GRIP_CHALK seconds instead of the pick's 10 (still warning in their last 3 s).
// Chalked up while hanging, the bite in the hand counts as the first and its grip is topped up to the full
// GRIP_CHALK. It does not stack: chalking again sets the count back to CHALKED. Only the pick uses it.
const chalkRules = (() => {
  const {max,hypot}=Math;
  // START: bags at the start; CLAP: the clap's length (s); CHALKED: bites one chalking lasts; GRIP_CHALK: a
  // chalked bite's hold (s); PICKUP: horizontal reach of the feet to a bag lying there (m).
  const START=0,CLAP=.5,CHALKED=5,GRIP_CHALK=20,PICKUP=.8;
  // stock: bags carried; left: chalked bites left; busy: clap time left (s).
  const fresh=()=>({stock:START,left:0,busy:0});
  const pickup=s=>{s.stock++;return s;};
  // Q: starts the clap and uses a bag. False with no bag (a dry pat) or while already clapping.
  function use(s){
    if(s.stock<=0||s.busy>0)return false;
    s.stock--;s.busy=CLAP;
    return true;
  }
  // One step of the clap. When it ends: chalked (left = CHALKED, or CHALKED - 1 while hanging, the bite in
  // the hand being the first) and {done, topUp: hanging, so that bite gets GRIP_CHALK from now}; else null.
  function tick(s,dt,hanging){
    if(s.busy<=0)return null;
    s.busy=max(0,s.busy-dt);
    if(s.busy>1e-9)return null;
    s.busy=0;s.left=hanging?CHALKED-1:CHALKED;
    return {done:true,topUp:!!hanging};
  }
  // A pick bite now: GRIP_CHALK if a chalked bite is left (it is used), else null (the pick's own grip).
  function biteGrip(s){
    if(s.left<=0)return null;
    s.left--;
    return GRIP_CHALK;
  }
  // Feet f near enough a bag c to take it.
  const reach=(f,c)=>hypot(f.x-c.x,f.z-c.z)<=PICKUP&&f.y>=c.y-.3&&f.y<=c.y+1.2;
  return {START,CLAP,CHALKED,GRIP_CHALK,PICKUP,fresh,pickup,use,tick,biteGrip,reach};
})();

// The chalk in the game: the bags lying there, the stock, Q, the clap, the HUD row, the bags' meshes and
// the puff of dust. scene may be null (tests). game.js calls key() on Q, update(dt) every step,
// draw(camera) before each frame and reset(); the pick asks biteGrip() at each bite (pick.setChalk).
// state: the rules' state, plus spots (bags still lying there) and stats. motion.k: the clap's progress
// (0..1) for the first-person left hand, -1 when not clapping.
function chalkSystem(scene,player,fight,pick){
  const C=chalkRules,{sin,cos,min,max,random,PI}=Math,V=THREE.Vector3;
  const fresh=()=>Object.assign(C.fresh(),{spots:world.chalks.map(()=>true),stats:{pickups:0,uses:0,dry:0,ignored:0,topUps:0,chalked:0}});
  const state=fresh();
  const motion={k:-1};
  const $=id=>typeof document!=='undefined'?document.getElementById(id):null;
  if(typeof document!=='undefined')document.body.classList.add('has-chalk');
  let clock=0,hudKey='',puffs=0;
  // A chalked bite's hold: GRIP_CHALK, longer with the chalk's upgrade, plus what the pick's own upgrade adds.
  const hold=()=>C.GRIP_CHALK*upgrades.val('chalk','lasts',1)+upgrades.val('pick','grip',pickRules.GRIP)-pickRules.GRIP;
  // Q: chalk up with the pick in hand (on the ground, in the air or hanging); a dry pat with no bag left.
  function key(){
    if(fight.state.weapon!=='pick'||fight.state.swap){state.stats.ignored++;return false;}
    if(C.use(state)){state.stats.uses++;puffs=0;audio.chalkClap&&audio.chalkClap();hud();return true;}
    if(state.busy<=0){state.stats.dry++;audio.chalkDry&&audio.chalkDry();}
    return false;
  }
  // The pick's bite: a chalked grip, or null.
  function biteGrip(){
    const g=C.biteGrip(state)==null?null:hold();
    if(g!=null)state.stats.chalked++;
    hud();
    return g;
  }
  function update(dt){
    clock+=dt;
    const p=player;
    // Changing away from the pick stops the clap (the bag is spent).
    if(state.busy>0&&fight.state.weapon!=='pick'){state.busy=0;}
    const ev=C.tick(state,dt,pick.hanging);
    if(ev&&ev.topUp&&pick.topUp(hold()))state.stats.topUps++;
    for(let i=0;i<state.spots.length;i++)if(state.spots[i]&&C.reach(p,world.chalks[i])){
      state.spots[i]=false;C.pickup(state);state.stats.pickups++;
      if(art)art.spots[i].visible=false;
      audio.chalkPickup&&audio.chalkPickup();
    }
    motion.k=state.busy>0?min(1,1-state.busy/C.CLAP):-1;
    hud();
  }
  function hud(){
    const box=$('chalkRow');if(!box)return;
    const key=state.stock+'|'+state.left+'|'+(state.busy>0);
    if(key===hudKey)return;hudKey=key;
    $('chalkCount').textContent='× '+state.stock;
    box.classList.toggle('empty',state.stock<=0&&state.left<=0&&state.busy<=0);
    $('chalkLeft').textContent=state.busy>0?'CHALKING…':state.left>0?'CHALKED: '+state.left+(state.left===1?' BITE':' BITES'):'';
  }

  // ---------- meshes ----------
  // A chalk bag: a squat faded-red canvas pouch with a white-dusted rolled rim, gathered at the neck by a
  // dark drawstring with two tails and a toggle. About 0.22 m tall; it shimmers faintly as the coils do.
  const look=scene&&world.look;
  const art=scene&&(()=>{
    const prof=[[0,0],[.085,0],[.105,.03],[.112,.08],[.1,.13],[.075,.16],[.07,.175],[.088,.195],[.09,.215],[.07,.225],[0,.225]]
      .map(([r,y])=>new THREE.Vector2(r,y));
    const parts=[new THREE.LatheGeometry(prof,12),
      new THREE.TorusGeometry(.074,.012,5,12).rotateX(PI/2).translate(0,.168,0),
      new THREE.BoxGeometry(.016,.07,.016).translate(.07,.13,.05).rotateZ(.15),
      new THREE.BoxGeometry(.016,.06,.016).translate(.085,.135,.025).rotateZ(-.1),
      new THREE.BoxGeometry(.03,.03,.03).translate(.078,.1,.05)];
    const p=[],n=[],idx=[];
    for(const g of parts){
      const base=p.length/3;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);
      for(const i of g.index.array)idx.push(base+i);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
    geo.setIndex(idx);
    const mat=look?new THREE.ShaderMaterial({uniforms:look.U,side:THREE.DoubleSide,
      vertexShader:`varying vec3 p,nrm,lp;void main(){lp=position;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;nrm=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:look.common+look.lightsGLSL+`
        varying vec3 p,nrm,lp;
        void main(){
          vec3 N=normalize(nrm);
          float r=length(lp.xz);
          float ang=atan(lp.z,lp.x);
          vec2 c=vec2(ang*3.,lp.y*30.);
          float weave=mod(floor(c.x*2.)+floor(c.y*2.),2.);
          vec3 col=mix(vec3(.62,.2,.15),vec3(.52,.16,.12),weave);
          // chalk dust: the rolled rim white, streaks and smudges running down from it
          float streak=step(.62,fract(sin(floor(ang*5.)*91.7)*437.5))*smoothstep(.06,.2,lp.y);
          float dust=max(step(.18,lp.y),streak*.7);
          dust=max(dust,.35*step(.55,fract(sin(dot(floor(c*1.5),vec2(12.9,78.2)))*43758.5))*step(.1,lp.y));
          col=mix(col,vec3(.9,.89,.85),dust);
          // the drawstring, its tails and the toggle: dark cord
          if(lp.y>.155&&lp.y<.182&&r>.06)col=vec3(.14,.13,.13);
          if(r>.065&&lp.x>.055&&lp.y>.08&&lp.y<.17&&lp.z>.0)col=vec3(.16,.15,.15);
          col*=.75+.25*smoothstep(0.,.06,lp.y);
          vec3 amb=mix(vec3(.24,.25,.22),vec3(.55,.57,.5),N.y*.5+.5);
          vec3 o=col*(amb+lamps(p,N))+vec3(.4,.38,.33)*(.08+.06*sin(t*3.+p.x*2.));
          gl_FragColor=vec4(haze(o,p),1.);
        }`}):new THREE.MeshLambertMaterial({color:0x9e3a2c});
    const spots=world.chalks.map((c,i)=>{
      const m=new THREE.Mesh(geo,mat);m.position.set(c.x,c.y,c.z);m.rotation.y=c.x*1.7+c.z*.9+i;m.scale.setScalar(1.25);
      scene.add(m);return m;
    });
    // The puff: pooled white points, thrown out from between the hands, spreading, rising a little and
    // fading out over about a second.
    const N=72,pos=new Float32Array(N*3),look2=new Float32Array(N*2).fill(1);
    const parts2=Array.from({length:N},()=>({p:new V(),v:new V(),age:1,life:1,seed:0}));
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('look',new THREE.BufferAttribute(look2,2));
    const points=new THREE.Points(g,new THREE.ShaderMaterial({
      uniforms:{pixelScale:shaders.uniforms.pixelScale},transparent:true,depthWrite:false,
      vertexShader:`attribute vec2 look;uniform float pixelScale;varying float a,s;
        void main(){
          a=look.x;s=look.y;
          vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;
          float size=a<1.?mix(.02,.11,pow(a,.6))*(.7+.6*s):0.;
          gl_PointSize=size*projectionMatrix[1][1]*pixelScale/.038/max(.05,-v.z);
        }`,
      fragmentShader:`varying float a,s;
        void main(){
          vec2 u=gl_PointCoord-.5;float d=length(u)*2.;
          float edge=.84+.12*sin(atan(u.y,u.x)*3.+s*30.);
          if(d>edge)discard;
          vec3 c=mix(vec3(1.,1.,.97),vec3(.86,.86,.82),d);
          gl_FragColor=vec4(c,(1.-smoothstep(.1,1.,a))*.5);
        }`}));
    points.frustumCulled=false;scene.add(points);
    let cursor=0;
    const fwd=new V(),right=new V(),up=new V(),at=new V(),ray=new THREE.Ray();
    // A burst of n points at the hands, in front of the camera.
    function burst(camera,n){
      camera.getWorldDirection(fwd);right.crossVectors(fwd,up.set(0,1,0)).normalize();up.crossVectors(right,fwd).normalize();
      // In front of the hands, but short of rock (hanging, the wall is half a metre away).
      ray.origin.copy(camera.position);ray.direction.copy(fwd);
      const room=world.rayDistance?world.rayDistance(ray):85;
      at.copy(camera.position).addScaledVector(fwd,min(.55,max(.18,room-.15))).addScaledVector(up,-.2).addScaledVector(right,.1);
      for(let i=0;i<n;i++){
        const q=parts2[cursor];cursor=(cursor+1)%N;
        const a=random()*PI*2,sp=.5+random()*1.1;
        q.p.copy(at).addScaledVector(right,(random()-.5)*.06).addScaledVector(up,(random()-.5)*.05);
        q.v.copy(right).multiplyScalar(cos(a)*sp).addScaledVector(up,sin(a)*sp*.7+.35).addScaledVector(fwd,.25+random()*.4);
        q.v.x+=player.vx;q.v.y+=player.vy*.5;q.v.z+=player.vz;
        q.age=0;q.life=.8+random()*.6;q.seed=random();
      }
    }
    function step(dt){
      for(let i=0;i<N;i++){
        const q=parts2[i];
        if(q.age<q.life){q.age+=dt;const k=Math.exp(-3.2*dt);q.v.multiplyScalar(k);q.v.y+=.25*dt;q.p.addScaledVector(q.v,dt);}
        pos[i*3]=q.p.x;pos[i*3+1]=q.p.y;pos[i*3+2]=q.p.z;
        look2[i*2]=q.age<q.life?q.age/q.life:1;look2[i*2+1]=q.seed;
      }
      g.attributes.position.needsUpdate=true;g.attributes.look.needsUpdate=true;
    }
    function clear(){for(const q of parts2)q.age=q.life=1;}
    return {spots,burst,step,clear,geo,mat};
  })();
  let last=0;
  function draw(camera){
    if(!art)return;
    const dt=min(.1,max(0,clock-last));last=clock;
    // Two pats in the clap, each throwing out a cloud of dust.
    if(motion.k>=0&&camera){
      if(puffs<1&&motion.k>=.3){puffs=1;art.burst(camera,24);}
      if(puffs<2&&motion.k>=.62){puffs=2;art.burst(camera,30);}
    }
    art.step(dt);
  }
  function reset(){
    Object.assign(state,fresh());motion.k=-1;puffs=0;hudKey='';
    if(art){art.spots.forEach(m=>{m.visible=true;});art.clear();}
    hud();
  }
  // A chalk bag found in a bottle or on a skeleton (loot.js) and walked over: one more in stock.
  function collect(){C.pickup(state);state.stats.pickups++;audio.chalkPickup&&audio.chalkPickup();hud();}
  // The lying bag's mesh, for the ones loot.js drops (drawn 1.25 times its size, as the old bags).
  const dropLook=art?{geo:art.geo,mat:art.mat,scale:1.25}:null;
  hud();
  return {state,motion,key,update,draw,reset,biteGrip,collect,look:dropLook};
}
