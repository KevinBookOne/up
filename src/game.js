'use strict';
const game = (() => {
  const canvas=document.querySelector('canvas'),main=document.querySelector('main');
  const notice=document.querySelector('#notice'),heat=document.querySelector('#heat');
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false});
  if(!gl){notice.textContent='This game needs WebGL 2. Enable hardware acceleration and reload.';return;}
  const renderer=new THREE.WebGLRenderer({canvas,context:gl});
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(70,1,.035,world.sight||80);// (sight: how far one sees, m, in a level under the open sky. Not "far": the tutorial keeps its rooms there)
  // frame: the world, fine; front: the hands and what lies on your view, in big pixels (picture.js).
  const frame=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,depthTexture:new THREE.DepthTexture(1,1,THREE.UnsignedIntType)});
  frame.texture.generateMipmaps=true;
  const front=new THREE.WebGLRenderTarget(1,1,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),pace=pictureRules.pace();
  // fine: the world is so many times finer than the big pixels; coarser: steps taken off it because the machine was too slow.
  let fine=1,coarser=0;
  const screen=shaders.composite(frame,front,camera);
  shaders.build(scene,renderer);
  let redraw=true;
  function resize(){
    redraw=true;
    const dpr=devicePixelRatio||1,{k,cols,rows,big}=pictureRules.grid(Math.round(innerWidth*dpr),Math.round(innerHeight*dpr),coarser);
    fine=k;pace.calm();const h=rows*fine,w=cols*fine;
    canvas.style.width=cols*big/dpr+'px';canvas.style.height=rows*big/dpr+'px';
    renderer.setSize(w,h,false);
    frame.setSize(w,h);front.setSize(cols,rows);shaders.uniforms.fine.value=fine;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    shaders.uniforms.pixelScale.value=h*.019;
  }
  addEventListener('resize',resize);
  resize();

  const p={}, keys=new Set();
  // The level's name in the title and menu, its objective in the HUD and the two-way level choice.
  document.title='Up • '+world.title.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
  document.body.classList.add('level-'+world.name);
  document.querySelector('.sub').textContent=world.title;
  document.querySelector('#goalText').textContent=world.goal;
  document.querySelector('#levelNote').textContent=world.note||(world.live?'Destroy the egg. Creatures come out of the walls.':'Walk-around: explore the hall. No creatures yet.');
  // The level's kit (world.kit; none: the full kit). has(item): allowed here. WEAPONS: the hand-held
  // ones in key order, Digit1 first, and the wheel's cycle. The page's classes hide what is not allowed.
  const KIT=world.kit,has=item=>kitRules.has(KIT,item),WEAPONS=kitRules.weapons(KIT);
  document.body.classList.toggle('kit-limited',Array.isArray(KIT));
  for(const item of [...kitRules.FULL,'rifle','pick','rope','glider'])document.body.classList.toggle('no-'+item,!has(item));
  for(const el of document.querySelectorAll('b[data-level]')){
    const on=el.dataset.level===world.name;
    el.classList.toggle('on',on);el.setAttribute('aria-checked',on);
    const pick=e=>{e.stopPropagation();e.preventDefault();chooseLevel(el.dataset.level);};
    el.addEventListener('click',pick);
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')pick(e);});
  }
  let active=false,drag=false,lastTime=performance.now(),time=0;
  const {sin,cos,min,max,hypot,exp,PI}=Math;
  const fight=combatSystem(scene,camera,p,reset);
  const nade=grenadeSystem(scene,p,fight);
  let noticeTimer;
  function notify(text,ms=1200){
    notice.textContent=text;clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>notice.textContent='',ms);
  }
  const turret=turretSystem(scene,p,fight,notify);
  const flame=flameSystem(scene,p,fight);
  const grapple=grappleSystem(scene,p,fight);
  const rocket=rocketSystem(scene,p,fight);
  const rifle=rifleSystem(scene,p,fight,keys);
  const pick=pickSystem(scene,p,fight);
  fight.setPick(pick);
  // The sinking wall's panels (sinkwall.js), in a level that has them; it hooks itself into the pick.
  const sink=world.sinks?sinkSystem(scene,p,fight,pick):null;
  // The lasso rope, only in a level whose kit has it.
  const rope=has('rope')?ropeSystem(scene,p,fight,pick,keys):null;
  if(rope)fight.setRope(rope);
  // The glider cloth, only in a level whose kit has it.
  const glider=has('glider')?gliderSystem(scene,p,fight,pick,rope):null;
  if(glider)fight.setGlider(glider);
  // The counterweight sacks, in a level with the rope that has sacks lying about or in its bottles and
  // skeletons.
  const sack=rope&&(world.sacks&&world.sacks.length||world.loot)?sackSystem(scene,p,fight,rope):null;
  if(sack)fight.setSack(sack);
  // The chalk bags, in a level with the pickaxe that has bags lying about or in its bottles and skeletons.
  const chalk=has('pick')&&(world.chalks&&world.chalks.length||world.loot)?chalkSystem(scene,p,fight,pick):null;
  if(chalk){pick.setChalk(chalk);fight.setChalk(chalk);}
  // The bottles and skeletons that hold those supplies: the pick smashes and
  // searches them, the rope's loop smashes bottles; what falls out is picked up by walking over it.
  const loot=world.loot?lootSystem(scene,p,fight,{pick,rope,sack,chalk}):null;
  if(loot){pick.setLoot(loot);if(rope)rope.setLoot(loot);}
  // The crystal and its bubble, only in a level whose kit has it (crystal.js), with that level's swarm.
  // (crystalsCount: it stands in the rock there, and is nothing in one's hand: the giant, whose parts come and go.)
  const crystal=(has('crystal')||world.crystalsCount)&&typeof crystalSystem!=='undefined'?crystalSystem(scene,p,fight,pick):null;
  if(crystal)fight.setCrystal(crystal);
  // A level's own demo (CLIMBING ROOM, SAFE ROOM, Level 1): updated each step, offered each key first.
  const demo=world.demo?world.demo(scene,p,fight):null;
  // AUTOPLAY (key P), where the level tells a climber the way (world.auto: auto-climb.js); null: P does nothing.
  const auto=world.auto&&demo&&demo.climb?autoPlay({p,climb:demo.climb,guide:world.auto,keys,press:i=>demo.mouse(i*2,true),lift:i=>demo.mouse(i*2,false),key:k=>k==='Space'?tap(k):(typed({code:k}),keys.delete(k)),sway:(dx,dy)=>demo.look(dx,dy),
    begin:bare,tidy(){typed({code:'Digit1'});keys.delete('Digit1');bare();},told:why=>{p.jumpWait=0;if(why==='top')sign.say('You are at the top: you play');}}):null,sign=auto?autoSign(auto):null;
  function tap(k){if(demo.key(k)!=='eat'&&k==='Space')p.jumpWait=.14;}
  function bare(){tap('Digit1');p.jumpWait=0;sprintRule({reset:true});}// (only the picks in hand)
  const soften=auto?autoSound(()=>auto.speed):null;
  // How enemies die (burst.js).
  const burst=world.look&&typeof burstFx!=='undefined'?burstFx(scene,world):null;
  const SL=slideRules,R=typeof ropeRules!=='undefined'?ropeRules:null;
  // skid: easing back to normal control after a fast landing or a slide; sliding: the slide itself;
  // crouch: low (slide key held, or no headroom to stand). eye: eye height above the feet, eyeV its
  // rate; boost/cool: the slide kick still to add and its cooldown. slideAmt/crouchAmt/lean: eased
  // 0..1 amounts and the roll lean (rad) for the camera and the weapon. run: the sprint toggle (a Shift
  // tap), runArmed: a movement key has been held since; sprint: actually sprinting this step.
  function reset(){
    if(burst)burst.clear();fight.reset();nade.reset();turret.reset();flame.reset();grapple.reset();rocket.reset();rifle.reset();pick.reset();if(rope)rope.reset();if(glider)glider.reset();if(sack)sack.reset();if(chalk)chalk.reset();if(loot)loot.reset();if(sink)sink.reset();if(crystal)crystal.reset();
    const s=world.start;
    Object.assign(p,{x:s.x,y:s.y,z:s.z,vx:0,vy:0,vz:0,yaw:s.yaw,pitch:s.pitch,
      ground:true,grace:.1,jumpWait:0,bob:0,step:0,kick:0,flash:0,sprint:false,run:false,runArmed:false,landed:0,fling:false,skid:false,rock:false,
      sliding:false,crouch:false,eye:SL.STAND,eyeV:0,boost:0,cool:0,slideAmt:0,crouchAmt:0,lean:0});
    audio.scrape(0);
  }
  reset();fight.preview();
  let opening=true,finished=false;
  // Movement against the level goes through world (world.js): walls and solids, the ground, ceilings,
  // the hazard and the backstop. probe: rock along a short ray, as the level's hit test sees it.
  const probeRay=new THREE.Ray(),moved={x:0,z:0};
  function probe(x,y,z,dx,dy,dz){
    probeRay.origin.set(x,y,z);probeRay.direction.set(dx,dy,dz);
    return fight.wallDistance(probeRay);
  }
  // Room overhead to stand up from a crouch: rock within 0.8 m above crouched head height keeps it low.
  const headroom=()=>probe(p.x,p.y+.95,p.z,0,1,0)>.8;
  const slideHeld=()=>keys.has('ControlLeft')||keys.has('KeyC');
  // The sprint toggle through slideRules.sprint; i: its inputs (tap, reset, or the step's state).
  function sprintRule(i){const s=SL.sprint({on:p.run,armed:p.runArmed},i);p.run=s.on;p.runArmed=s.armed;}
  function step(dt){
    if(pick.hanging)return hang(dt);
    // A level's demo may move the body itself (CLIMBING ROOM: hanging, pulling, scraping).
    if(demo&&demo.body&&demo.body(dt))return hang(dt,demo.hold);
    // Holding the rope off the ground (or mantling): the rope moves the body. Holding it on the ground:
    // the usual walk, without the slide or the crouch (Ctrl lets the rope out), then the rope's leash.
    if(rope&&rope.holding&&!rope.walking)return onRope(dt);
    const roped=!!rope&&rope.walking;
    const forward=+keys.has('KeyW')-keys.has('KeyS');
    const right=+keys.has('KeyD')-keys.has('KeyA');
    const hooked=grapple.state.mode==='hooked',held=slideHeld()&&!roped;
    // The glider cloth open (glider.js), or a parachute (chute.js): it sets the velocity in place of the walking control and gravity.
    const glid=glider&&glider.open?glider:demo&&demo.chute&&demo.chute.open?demo.chute:null;
    SL.tick(p,dt);
    // Slide: start with the key held on the ground fast enough (also straight out of a landing, a
    // skid or a grapple release); end on letting go, below 3.5 m/s, leaving the ground or hooking.
    let v=hypot(p.vx,p.vz);
    if(!p.sliding&&!hooked&&!p.fling&&held&&SL.canStart(p.ground,v)){
      p.sliding=true;p.skid=false;SL.start(p,v);audio.slideDrop();
    }else if(p.sliding&&(hooked||!p.ground||SL.ends(held,v))){
      p.sliding=false;p.boost=0;
      // In the air momentum carries to the landing; on the ground ease back to normal control.
      if(!hooked){if(p.ground)p.skid=true;else p.fling=true;}
    }
    // Sprint stays on until Shift is tapped again or the player comes to a stop on the ground.
    sprintRule({moving:!!(forward||right),ground:p.ground,sliding:p.sliding,hooked,speed:v});
    const load=p.load,shift=p.run&&!load;// (load: a thing in both hands, diamond.js: {walk, jump}: so much slower, lower; no run)
    p.crouch=held||p.sliding||(p.crouch&&!headroom());
    const crouched=p.crouch&&!p.sliding;
    const speed=SL.walkSpeed(shift,crouched)*(load?load.walk:1)/max(1,hypot(forward,right));
    p.sprint=shift&&!crouched&&!p.sliding&&!!(forward||right);
    const free=hooked||p.fling;
    const wx=right*cos(p.yaw)-forward*sin(p.yaw),wz=-forward*cos(p.yaw)-right*sin(p.yaw);
    // Slowing into a crouch eases down like a skid instead of braking at the walking rate.
    if(crouched&&p.ground&&!free&&v>SL.CROUCH+.3)p.skid=true;
    let turn=0;
    if(glid)glid.fly(dt);
    else if(free){
      // Hooked or flung by a release: no drag, so momentum carries. The keys steer by adding
      // up to AIR m/s² along their direction, until the speed that way reaches the run speed.
      const n=max(1,hypot(wx,wz)),ux=wx/n,uz=wz/n,run=shift?8.6:4.65;
      const add=forward||right?min(grappleRules.AIR*dt,max(0,run-p.vx*ux-p.vz*uz)):0;
      p.vx+=ux*add;p.vz+=uz*add;
    }else if(p.sliding){
      // Friction and gravity along the ground set the speed; the view turns the direction; the
      // movement keys neither brake nor push.
      const ux=p.vx/(v||1),uz=p.vz/(v||1),w=SL.speed(p,v,world.slope(p.x,p.z,ux,uz,p),dt);
      const r=SL.steer(ux*w,uz*w,p.yaw,dt);
      p.vx=r.vx;p.vz=r.vz;turn=r.turn;
    }else if(p.skid&&p.ground){
      // Faster than the keys want (a landing from a fling, the end of a slide): the speed falls at
      // 30 m/s² above run speed, gentler below, toward the wished speed along the travel, then the
      // usual control takes over without a jump in speed.
      const ux=p.vx/(v||1),uz=p.vz/(v||1);
      if(SL.skid(p,(wx*ux+wz*uz)*speed,dt))p.skid=false;
    }else{
      const accel=1-exp(-dt*(p.ground?17:4.3));
      p.vx+=(wx*speed-p.vx)*accel;
      p.vz+=(wz*speed-p.vz)*accel;
    }
    if(hooked)grapple.pull(dt);
    p.grace=p.ground?.11:p.grace-dt;
    if(p.jumpWait>0&&p.grace>0){
      // Out of a slide every bit of horizontal speed carries; otherwise the usual jump.
      if(p.sliding)SL.jump(p);
      p.vy=SL.JUMP*(load?load.jump:1);p.ground=false;p.jumpWait=p.grace=0;p.leapt=true;
    }
    p.jumpWait-=dt;
    // (The wind wall: wind-wall.js.)
    if(world.wind)world.wind.body(p,dt);
    // (The ground itself moves: giant-room.js, carry.js.)
    if(demo&&demo.drag)demo.drag(dt);
    const ox=p.x,oy=p.y,oz=p.z;
    let x=p.x+p.vx*dt,z=p.z+p.vz*dt;
    const probing=free||p.rock||p.skid||p.sliding;
    p.hooked=hooked;
    const hv=glid?hypot(p.vx,p.vz):0;
    world.move(p,x,z,probing,moved);
    // Gliding into a wall: the level's move took speed off the travel; the cloth does not build it back
    // up while pressed there.
    if(glid)glid.wall(hypot(p.vx,p.vz)<hv-1e-6);
    x=moved.x;z=moved.z;
    // A slide keeps only the motion the level allowed, so it cannot keep scraping in place against
    // a boulder, the egg, a wall or a column.
    if(p.sliding){
      const ax=(x-p.x)/dt,az=(z-p.z)/dt;
      if(hypot(ax,az)<hypot(p.vx,p.vz)){p.vx=ax;p.vz=az;}
    }
    let floor=world.floor(x,z,p);
    p.x=x;p.z=z;
    if(!glid)p.vy-=20.5*(hooked?grappleRules.GRAVITY:1)*dt;
    p.rock=false;
    floor=world.rise(p,x,z,floor,probing,dt);
    // The crystal's bubble: its inside is ground too, a soft one (crystal.js; it keeps the body in after each step).
    const inside=crystal?crystal.hold.floor(x,z):-Infinity,soft=inside>floor;if(soft)floor=inside;
    p.y+=p.vy*dt;
    world.cap(p);
    if(p.vy<=0&&p.y<=floor+(p.ground&&!hooked?world.SNAP:0)){
      if(!p.ground){
        p.kick=min(.095,-p.vy*(soft?.006:.011));p.landed=max(p.landed,-p.vy);audio.foot(soft?.4:.95);
        // The slide key held at speed goes straight into a slide (next step); a fling without it skids.
        if(SL.land(held,hypot(p.vx,p.vz),p.fling||glid)==='skid')p.skid=true;
        p.fling=p.ropeFling=false;
        // (health.js: what the fall costs; nothing under a cloth.)
        if(demo&&demo.landed&&!soft&&!glid)demo.landed(-p.vy);
      }
      p.y=floor;p.ground=true;p.vy=0;
    }else p.ground=false;
    world.settle(p,ox,oy,oz);
    // Holding the rope: the held length follows the walk; stepping off, the body goes onto the rope.
    if(roped&&rope.leash(dt))sprintRule({reset:true});
    if(world.isHazard(p)){reset();p.flash=1;audio.foot(1.5);}
    p.flash=max(0,p.flash-dt*2.3);
    p.kick*=exp(-dt*12);
    const velocity=hypot(p.vx,p.vz);
    const beat=Math.floor(p.step/PI);
    // No steps while sliding: the stride holds and the bob fades out; crouched steps are quieter.
    if(!p.sliding)p.step+=dt*velocity*1.75;
    if(p.ground&&Math.floor(p.step/PI)>beat)audio.foot(crouched?.3:.55);
    p.bob+=((p.ground&&!p.sliding?velocity:0)-p.bob)*(1-exp(-dt*10));
    // Eye height, and the eased amounts that drive the camera lean and the weapon pose.
    const e={x:p.eye,v:p.eyeV};SL.eye(e,p.crouch?SL.LOW:SL.STAND,dt);p.eye=e.x;p.eyeV=e.v;
    p.slideAmt+=(+p.sliding-p.slideAmt)*(1-exp(-dt*9));
    p.crouchAmt+=(+crouched-p.crouchAmt)*(1-exp(-dt*9));
    const lean=p.sliding?max(-1,min(1,turn/(SL.TURN*PI/180*dt)))*3*PI/180:glid?glid.state.roll:0;
    p.lean+=(lean-p.lean)*(1-exp(-dt*6));
  }
  // The movement step while hanging from the pick: no gravity, no walking, no slide or crouch; the
  // pick system holds the body under the bite. The eye, bob, lean and pose amounts ease as usual.
  function hang(dt,hold=pick.hold){
    const ox=p.x,oy=p.y,oz=p.z;
    p.sliding=p.crouch=p.skid=p.fling=p.sprint=false;p.boost=0;p.jumpWait=0;
    SL.tick(p,dt);
    hold(dt);
    world.settle(p,ox,oy,oz);
    p.flash=max(0,p.flash-dt*2.3);
    p.kick*=exp(-dt*12);
    p.bob+=(0-p.bob)*(1-exp(-dt*10));
    const e={x:p.eye,v:p.eyeV};SL.eye(e,SL.STAND,dt);p.eye=e.x;p.eyeV=e.v;
    p.slideAmt+=(0-p.slideAmt)*(1-exp(-dt*9));
    p.crouchAmt+=(0-p.crouchAmt)*(1-exp(-dt*9));
    p.lean+=(0-p.lean)*(1-exp(-dt*6));
  }
  // The movement step on the rope (holding it, or mantling onto its peg): the rope system moves the body;
  // no walking, slide or crouch. The eye, bob, lean and pose amounts ease as usual.
  // On the rope Shift and Ctrl climb: no sprint (it is reset), slide or crouch. The camera rolls a little
  // into the swing (rope.roll).
  function onRope(dt){
    p.sliding=p.crouch=p.skid=p.sprint=false;p.boost=0;p.jumpWait=0;sprintRule({reset:true});
    SL.tick(p,dt);
    rope.move(dt);
    p.flash=max(0,p.flash-dt*2.3);
    p.kick*=exp(-dt*12);
    p.bob+=(0-p.bob)*(1-exp(-dt*10));
    const e={x:p.eye,v:p.eyeV};SL.eye(e,SL.STAND,dt);p.eye=e.x;p.eyeV=e.v;
    p.slideAmt+=(0-p.slideAmt)*(1-exp(-dt*9));
    p.crouchAmt+=(0-p.crouchAmt)*(1-exp(-dt*9));
    p.lean+=(rope.roll()-p.lean)*(1-exp(-dt*4));
  }
  function look(dx,dy){
    if(auto&&!demo.frozen&&auto.look(dx,dy))return;
    const s=fight.state;
    s.dx+=dx;s.dy+=dy;
    p.yaw-=dx*.00215;
    p.pitch=min(1.54,max(-1.54,p.pitch-dy*.00215));
    // A level's demo may read the look (the mouse wiggle that shakes clingers off).
    if(demo&&demo.look)demo.look(dx,dy);
  }
  // (The false jumps of a caught mouse never reach the view: mouse.js.)
  const hand=mouseRules(look);
  function engage(on){
    hand.reset();
    if(on&&(opening||finished)){
      opening=finished=false;document.body.classList.remove('won');reset();
    }
    keys.clear();p.jumpWait=0;p.sprint=false;sprintRule({reset:true});
    active=on;drag=false;if(demo&&demo.halt)demo.halt();if(rope)rope.halt();if(glider)glider.halt();audio.wind(0);fight.trigger(false);flame.halt();grapple.release('pause');audio.enabled(on);audio.scrape(0);
    if(!on)leaveScreen();
    document.body.classList.toggle('play',active);
    main.inert=active;
    document.querySelector('#action').textContent=finished?'Play again':'Click to resume';
    notice.textContent='';
  }
  function fallback(){
    engage(true);
    notice.textContent=demo&&demo.freeLook?'The browser did not give the mouse: click once more':'The browser did not give the mouse: click once more, or hold the right button and drag to look';
    setTimeout(()=>notice.textContent='',3600);
  }
  // Ctrl is the slide key and is held with W/A/S/D, so browser shortcuts (Ctrl+W closes the window)
  // must not fire during play. In fullscreen the Keyboard Lock API hands even reserved shortcuts to the
  // page; elsewhere the keydown handler prevents what it can and beforeunload asks before leaving.
  // Escape is not locked: it still releases the mouse and leaves fullscreen, which pauses.
  const GAME_KEYS=['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ControlLeft','KeyC','KeyQ','KeyR','KeyG',
    'KeyF','KeyT','KeyM','KeyE','KeyP','KeyX','KeyB','Minus','Digit1','Digit2','Digit3','Digit4','Tab'],GAME_KEY=new Set(GAME_KEYS);
  let screenOwned=false;
  function enterScreen(){
    const el=document.documentElement;
    try{
      if(!document.fullscreenElement&&el.requestFullscreen)
        el.requestFullscreen({navigationUI:'hide'}).then(()=>{screenOwned=true;}).catch(()=>{});
    }catch{}
    try{const k=navigator.keyboard&&navigator.keyboard.lock&&navigator.keyboard.lock(GAME_KEYS);if(k)k.catch(()=>{});}catch{}
  }
  function leaveScreen(){
    try{if(navigator.keyboard&&navigator.keyboard.unlock)navigator.keyboard.unlock();}catch{}
    if(screenOwned&&document.fullscreenElement){try{document.exitFullscreen().catch(()=>{});}catch{}}
    screenOwned=false;
  }
  // Leaving fullscreen during play (Esc, F11) pauses, as losing the mouse does.
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&screenOwned){screenOwned=false;if(active)pause();}});
  // A fallback for shortcuts the page cannot stop: confirm before leaving a round in progress.
  addEventListener('beforeunload',e=>{
    if(active&&!finished&&fight.state.eggHP){e.preventDefault();e.returnValue='';}
  });
  main.onclick=async()=>{
    audio.start();
    // The mouse first: going fullscreen uses the click up, and without a click the browser refuses the mouse
    // (a page newly opened in a browser tab: "A user gesture is required to request Pointer Lock").
    let mouse;try{mouse=canvas.requestPointerLock();}catch{mouse=Promise.reject();}
    enterScreen();
    try{await mouse;}catch{fallback();}
  };
  // The start by a controller (gamepad.js): the mouse is not asked for; the full screen where its press counts as a click.
  function padStart(){
    audio.start();
    if(navigator.userActivation&&navigator.userActivation.isActive)enterScreen();
    engage(true);
  }
  document.addEventListener('pointerlockchange',()=>engage(document.pointerLockElement===canvas));
  document.addEventListener('pointerlockerror',fallback);
  // (Autoplay ends with a press of yours, before it counts.)
  if(auto)addEventListener('mousedown',()=>{if(active&&!demo.frozen)auto.button();},true);
  canvas.onmousedown=e=>{
    if(!active||!fight.state.eggHP)return;
    // Playing without the mouse caught (refused before): every click asks again. (Not a controller's.)
    if(!document.pointerLockElement&&e.isTrusted!==false)try{const r=canvas.requestPointerLock();if(r)r.catch(()=>{});}catch{}
    // A level's demo may take the buttons (CLIMBING ROOM: one hand each).
    // (The turret in hand goes first: put down.)
    if(e.button===0&&!(demo&&demo.frozen)&&turret.click())return;
    if(demo&&demo.mouse&&demo.mouse(e.button,true))return;
    if(e.button===0)fight.trigger(true);
    if(e.button===2)drag=true;
  };
  canvas.oncontextmenu=e=>e.preventDefault();
  addEventListener('mouseup',e=>{
    if(demo&&demo.mouse&&demo.mouse(e.button,false))return;
    if(e.button===0)fight.trigger(false);
    if(e.button===2)drag=false;
  });
  addEventListener('mousemove',e=>{
    if(active&&fight.state.eggHP&&(document.pointerLockElement||drag||demo&&demo.freeLook)){if(document.pointerLockElement)hand.move(e.movementX,e.movementY,e.timeStamp/1000);else look(e.movementX,e.movementY);}
  });
  function pause(){
    if(document.pointerLockElement)document.exitPointerLock();
    engage(false);
  }
  addEventListener('blur',()=>{if(active)pause();});
  // Where you climb with two picks: 1: those; 2 and 3: the two things you carry, each at its own place (level.places() -> [id or null, ..]), as 'Item:' and
  // its name; X: rope sticks, B: bombs. No key ever means another thing.
  const picks=!!(demo&&demo.climb),places=()=>world.bag?world.bag.S.at:world.places?world.places():['gun',turret.state.mode!=='none'?'turret':null];
  const thing=code=>picks&&/^Digit[23]$/.test(code)?'Item:'+(places()[+code[5]-2]||''):code;
  if(picks)screenHud.places(places);
  addEventListener('keydown',e=>{
    if(!active)return;
    if(e.code==='Escape')return pause();
    // Game keys and anything with Ctrl or Meta held do nothing in the browser during play.
    if(GAME_KEY.has(e.code)||e.ctrlKey||e.metaKey)e.preventDefault();
    if(!fight.state.eggHP||e.repeat)return;
    // (Autoplay: P; any key of yours ends it, and counts.)
    if(auto&&!demo.frozen&&auto.press(e.code))return;
    typed(e);
  });
  // A key of the game goes down: yours, or a bot's (auto-climb.js).
  function typed(e){
    keys.add(e.code);
    if(rope)rope.keyDown(e.code);
    // A demo answering 'eat' keeps the key for itself (THE THROAT: no restart key, its own E and number keys).
    const code=e.code==='NumpadSubtract'?'Minus':thing(e.code);
    // (Another thing in hand: the turret goes away first.)
    if(!(demo&&demo.frozen)&&turret.state.mode==='hand'&&(/^(Digit1|KeyF)$/.test(code)||/^Key[BX]$/.test(code)&&(!picks||screenHud.holds(code[3]))||/^Item:(?!turret)./.test(code)))turret.key();
    if(demo&&demo.key(code)==='eat')return;
    // The turret in hand or away; a weapon in hand; nothing there.
    if(code.startsWith('Item:')){const id=code.slice(5);if(id==='turret'&&turret.state.mode!=='none')turret.key();else if(WEAPONS.includes(id))fight.select(id);else audio.click();return;}
    if(code==='Digit4'&&!WEAPONS[3]&&!picks&&turret.state.mode!=='none')return turret.key();
    if(code==='KeyE'&&turret.take())return;
    if(e.code==='Space'&&!pick.jump()&&!(rope&&rope.jump())&&!grapple.jump())p.jumpWait=.14;
    // Shift taps the sprint, except on the rope, where it climbs (ropeRules.ropeKeys).
    const onTheRope=!!rope&&rope.holding&&!rope.walking;
    if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&(!onTheRope||R.ropeKeys({},true).sprint))sprintRule({tap:true,repeat:e.repeat});
    // T: reset.
    if(e.code==='KeyT'){if(loot)loot.next();reset();}
    // R: reload. Minus: restart the room, with the same item in hand, the bottles and skeletons back and their
    // contents dealt again.
    if(e.code==='KeyR'){if(fight.state.weapon==='rifle')rifle.reload();else if(has('gun'))fight.reload();}
    if(code==='Minus'){const w=fight.state.weapon;if(loot)loot.next();reset();fight.state.weapon=fight.state.from=w;}
    // E: the counterweight sack (tie it on, untie it, drop it).
    if(e.code==='KeyE'&&sack)sack.key();
    // Q: chalk up (with the pickaxe in hand).
    if(e.code==='KeyQ'&&chalk)chalk.key();
    if(e.code==='KeyG'&&has('grenade'))nade.throw();
    // F: the turret; with the rifle in hand it fires that, held down too.
    if(e.code==='KeyF'){if(fight.state.weapon==='rifle')rifle.pull(true);else if(has('turret'))turret.toggle();}
    if(e.code==='KeyQ'&&has('grapple'))grapple.fire();
    // Number keys: the kit's weapons in order (full kit: 1 handgun, 2 flamethrower, 3 launcher).
    const slot=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);
    if(slot>=0&&WEAPONS[slot]&&!(picks&&slot))fight.select(WEAPONS[slot]);
    if(e.code==='KeyM')notify(audio.toggle()?'Sound off':'Sound on');
  }
  addEventListener('keyup',e=>keys.delete(e.code));
  // The wheel steps through the kit's weapons, down: handgun, flamethrower, launcher; up: the other way.
  // Further wheel events during a change are ignored. With one weapon it does nothing.
  // Not passive: Ctrl+wheel (the slide key held while changing weapons) would zoom the page.
  addEventListener('wheel',e=>{
    const s=fight.state;
    if(active&&e.ctrlKey)e.preventDefault();
    const n=WEAPONS.length;
    if(active&&s.eggHP&&!s.swap&&e.deltaY&&n>1)fight.select(WEAPONS[(WEAPONS.indexOf(s.weapon)+(e.deltaY>0?1:n-1))%n]);
  },{passive:false});

  // The weapon's camera kick and a blast's shake are visual only: p.pitch, and so the aim, is unchanged.
  function draw(dt=0){
    const k=fight.camKick(),q=rocket.shake;
    // Sliding: a slight lean into the turn and a tiny forward pitch, both eased.
    camera.rotation.set(p.pitch+(auto?auto.pitch:0)+k.pitch+q.pitch-.018*p.slideAmt,p.yaw+(auto?auto.yaw:0),k.roll+q.roll+p.lean,'YXZ');
    camera.position.set(p.x,p.y+p.eye+sin(p.step)*p.bob*.004-p.kick+k.y+q.y,p.z);
    // A level's demo may add to the view (clingers: the tickle's twitches) and draw a near layer after the hands.
    if(demo&&demo.view)demo.view(camera);
    turret.view(camera);
    grapple.draw(camera);rifle.draw(camera,dt);pick.draw();if(rope)rope.draw(camera);if(sack)sack.draw();if(chalk)chalk.draw(camera);if(loot)loot.draw(camera);if(sink)sink.draw();if(crystal)crystal.draw(camera,dt);
    if(burst)burst.view(camera,dt);
    heat.style.opacity=p.flash;
    shaders.uniforms.t.value=time;
    if(world.unready&&world.unready(renderer,active))return;/* START (full-room.js): its shaders are not there yet: the last picture stays */
    renderer.setRenderTarget(frame);
    // (A level with a far world of its own paints that first: full-room.js.)
    if(world.paint)world.paint(renderer,scene,camera,frame);else renderer.render(scene,camera);
    const px=shaders.uniforms.pixelScale,one=shaders.uniforms.fine,scale=px.value;px.value=scale/fine;one.value=1;
    renderer.setRenderTarget(front);renderer.setClearColor(0,0);renderer.clear();
    if(typeof handLight!=='undefined')handLight.view(dt,world,camera);// (the light of the place on your hands: hand-light.js)
    fight.render(renderer,dt,active);
    if(demo&&demo.render)demo.render(renderer,camera);
    // (Hands that do not belong in the picture yet: drawn all the same, so that their shaders are there, and wiped away.)
    if(demo&&demo.handless&&demo.handless())renderer.clear();
    renderer.setClearColor(0,1);px.value=scale;one.value=fine;
    renderer.setRenderTarget(null);
    renderer.render(screen,camera);
  }
  // X11 can keep delivering frames to a covered window. Show one final
  // paused frame on blur, then leave the GPU free for the focused game.
  let focused=document.hasFocus();
  addEventListener('focus',()=>{focused=true;lastTime=performance.now();});
  addEventListener('blur',()=>{focused=false;redraw=true;});
  addEventListener('load',()=>{redraw=true;});
  // The controller presses the same keys and buttons as you do.
  const pad=typeof padPlay!=='undefined'?padPlay({canvas,demo,fight,turret,keys,start:padStart,pause,note:notify,active:()=>active,begun:()=>!opening&&!finished,auto:()=>auto,
    look(dx,dy){if(active&&fight.state.eggHP)look(dx,dy);}}):null;
  function tick(now){
    if(pad)pad.poll(now);
    // A level's demo may stop the clock (TUTORIAL's showcase): the last frame stays on the screen.
    const still=!!(demo&&demo.frozen);
    if(!redraw&&(still||!focused&&!active&&(finished||fight.state.eggHP))){
      lastTime=now;
      requestAnimationFrame(tick);
      return;
    }
    redraw=false;
    // (Too slow for this machine: a coarser picture.)
    // (START: not while a level is still being made for you (the giant: full-room.js): slow then says nothing about the machine.)
    if(world.body&&world.body.S&&world.body.S.wait)pace.calm();else if(active&&focused&&!still){const c=pace.tick((now-lastTime)/1000,fine);if(c){coarser=Math.max(0,coarser-c);resize();}}
    hand.step((now-lastTime)/1000);
    const elapsed=still?0:min(.1,(now-lastTime)/1000);
    lastTime=now;
    // (Autoplay at 2x and 4x: more steps a picture, each as small as ever.)
    const speed=auto?auto.speed:1;time+=elapsed*speed;
    if(active||(!finished&&!fight.state.eggHP)){
      const count=Math.ceil(elapsed*120);
      for(let i=0;i<count*speed;i++){
        if(auto)auto.step(elapsed/count);
        if(fight.state.eggHP)step(elapsed/count);
        fight.update(elapsed/count);
        nade.update(elapsed/count);
        turret.update(elapsed/count);
        flame.update(elapsed/count);
        grapple.update(elapsed/count);
        rocket.update(elapsed/count);
        rifle.update(elapsed/count);
        pick.update(elapsed/count);
        if(rope)rope.update(elapsed/count);
        if(glider)glider.update(elapsed/count);
        if(sack)sack.update(elapsed/count);
        if(chalk)chalk.update(elapsed/count);
        if(loot)loot.update(elapsed/count);
        if(crystal)crystal.update(elapsed/count);
        if(sink)sink.update(elapsed/count);
        if(demo)demo.update(elapsed/count);
        if(crystal)crystal.hold.keep();
      }
      // The scrape follows the slide speed; silent when not sliding.
      audio.scrape(active&&p.sliding?min(1,hypot(p.vx,p.vz)/16):0);
      // The glider's wind follows how open the cloth is and the speed; on the rope, the swing's speed.
      if(glider||rope){const g=glider?glider.wind():{level:0,pitch:0},r=rope?rope.wind():{level:0,pitch:0},w=g.level>=r.level?g:r;audio.wind(active?w.level:0,w.pitch);}
      if(fight.state.victory>.46){
        finished=true;
        const n=fight.state.kills;
        document.querySelector('#result').textContent=n+' creature'+(n===1?'':'s')+' killed';
        document.body.classList.add('won');
        pause();
      }
    }
    if(auto){if(active&&!still)auto.frame(elapsed);sign.draw();soften();}
    draw(elapsed);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return {p,keys,step,reset,draw,pause,fight,nade,turret,flame,grapple,rocket,rifle,pick,rope,glider,sack,chalk,loot,sink,demo,auto,crystal,burst,pad,renderer,scene,camera,WEAPONS,has,
    // Slide state for checks.
    get slide(){return {sliding:p.sliding,crouch:p.crouch,skid:p.skid,held:slideHeld(),eye:p.eye,speed:hypot(p.vx,p.vz),
      kickCooldown:p.cool,boost:p.boost,slideAmt:p.slideAmt,crouchAmt:p.crouchAmt,lean:p.lean};},
    get active(){return active;},get finished(){return finished;},GAME_KEYS};
})();
