'use strict';
// THE BEGINNING OF THE JOURNEY (?level=journey from the start card, or &from=tutorial: at once): a film of him by night (start-film.js), out of the hole in the mountain (start-hole.js), the ride to his foot on the wind horse while day comes
// (horse-room.js; plain-night.js, night-sound.js), the dust of his step, and as it clears one stands at the first climb (journey.js). &climb=..: none of it.
// Two levels behind one face: the giant's, as ever, and the horse's plain in a scene of its own. What game.js holds of the level and of its room are two thin things; behind them stands the giant, for film's end, hole and ride the plain, then the giant for good.
// It is handed over once, under the dust; after that the plain is thrown away, and all is as if there had been no beginning.
// startRules: the order, the dust, what fades when (pure, Node-tested); startLevel: the level's face; startPlay: the room's.
const startRules=(()=>{
  const {min,max}=Math,ease=(a,b,v)=>{const k=max(0,min(1,(v-a)/(b-a)));return k*k*(3-2*k);};
  // HOLDS: so long one has held on to his foot, or stood on it, before its step throws up the dust (s). RISES, STAYS, FALLS: how long that comes, covers all, goes (s). LONG: longer it does not wait for his rock: then one sees him from outside meanwhile, as after the keys 2 and 3 (journey.js: outside).
  const HOLDS=.35,RISES=.45,STAYS=.3,FALLS=.9,LONG=1.5;
  // The plain: where one begins without a mountain, where his foot steps (about 480 m off, then nearer), the wind round it all. The far giant: PACE: how fast he goes by (rad/s: 232 m/s, 40 km away); BEHIND: so far (rad) he has still to go at first to stand where his foot is; swing(d): how fast he gets there as one comes nearer to it (d m: rad/s).
  const START={x:0,z:258,yaw:0,pitch:.06},SPOTS=[[-74,-228],[0,-100],[74,-228]],RING=[0,25,310],PACE=.0058,BEHIND=.1;
  // How much of the far giant is there d metres from the foot: the morning's mist has him before one stands under it.
  const there=d=>ease(90,300,d),swing=d=>PACE+.055*(1-ease(330,420,d));
  // The address: does it begin here; at once, without the card?
  const begins=q=>!/[?&]climb=\w/.test(q),straight=q=>begins(q)&&/[?&]from=tutorial\b/.test(q);
  // S.at: 'film', 'hole', 'ride', 'climb'; t: s of that; dust: 0 none, 1 it comes, 2 it covers all, 3 it goes, 4 all of the beginning is over; k: how much of it (0..1).
  // step(dt, {done: the film or the hole is at its end, hole: is there one, holds: one has hold of his foot, ready: his rock is there}) -> what happens now: 'hole', 'ride', 'climb' (the hand-over: the dust covers all), 'over', or ''.
  function order(){
    const S={at:'film',t:0,dust:0,k:0,held:0,u:0},go=at=>{S.at=at;S.t=S.held=0;return at;};
    return Object.assign(S,{
      // Space: film and hole, both at once.
      skip(){if(S.dust||S.at!=='film'&&S.at!=='hole')return '';return go('ride');},
      // The dust: his step, or a key that leads on to his foot.
      on(){if(S.dust||S.at==='climb')return false;S.dust=1;S.u=0;return true;},
      step(dt,q={}){
        S.t+=dt;let e='';
        if(!S.dust){
          if(S.at==='film'&&q.done)e=go(q.hole?'hole':'ride');else if(S.at==='hole'&&q.done)e=go('ride');
          else if(S.at==='ride'){S.held=q.holds?S.held+dt:0;if(S.held>=HOLDS)S.on();}
          return e;
        }
        S.u+=dt;
        if(S.dust===1){S.k=ease(0,RISES,S.u);if(S.u>=RISES){S.dust=2;S.u=0;S.k=1;e=go('climb');}}
        else if(S.dust===2){if(S.u>=STAYS&&(q.ready||S.u>=LONG)){S.dust=3;S.u=0;}}
        else if(S.dust===3){S.k=1-ease(0,FALLS,S.u);if(S.u>=FALLS){S.dust=4;S.k=0;e='over';}}
        return e;
      }});
  }
  return {HOLDS,RISES,STAYS,FALLS,LONG,START,SPOTS,RING,PACE,BEHIND,swing,ease,there,begins,straight,order};
})();

// ---------- the level's face ----------
// giant: the journey's level, made as ever (journey.js: tripLevel).
function startLevel(giant){
  const face=Object.create(giant);let first=null;
  return Object.assign(face,{buildScene(scene,shared,renderer){first=startPlain(giant,shared,renderer);return giant.buildScene(scene,shared,renderer);},demo:(scene,p,fight)=>startPlay(scene,p,fight,face,giant,first)});
}
// The plain, what is seen of it, and its shaders: begun before he is made (some 10 s behind the bar, in which the card has nothing to do): so they are ready when his own come. -> {plain, night, hole, ..}; null: it failed.
function startPlain(giant,shared,renderer){
  try{
    const R=startRules,plain=horseLevel({begin:true,start:{...R.START},spots:R.SPOTS,ring:R.RING,hill:typeof startHill!=='undefined'?startHill:null});
    // (places: keys 2 and 3 are the giant's here, too. night: its shaders know of the night: plain-night.js.)
    Object.assign(plain,{places:giant.places,night:true,scene:new THREE.Scene()});
    // (What the plain tells all models of its light, it tells only its own.)
    const own={...shared};for(const k of ['partBounce','partHaze'])own[k]={value:own[k].value.clone()};plain.buildScene(plain.scene,own,renderer);
    // One thing alone, into a picture of 8 x 8 dots (as the game's own frame is: for the browser's own picture it would be another shader).
    const to=new THREE.WebGLRenderTarget(8,8,{depthTexture:new THREE.DepthTexture(8,8,THREE.UnsignedIntType)}),alone=(o,f)=>{const was=renderer.getRenderTarget(),kids=o.children;renderer.setRenderTarget(to);o.children=[];try{f();}finally{o.children=kids;renderer.setRenderTarget(was);}};
    // The hole writes its lamps into the plain's shaders: so before they are made. (hands, fx: the game's own come later: startPlay.)
    const night=typeof plainNight!=='undefined'?plainNight(plain):null,cam=new THREE.PerspectiveCamera(70,1,.035,1700),hands=new THREE.Group(),no=()=>{},fx={chips:no,dust:no,mark:no,update:no,draw:no},hole=typeof startHole!=='undefined'?startHole({scene:plain.scene,level:plain,camera:cam,night,layer:hands,fx}):null;
    const q={plain,night,hole,cam,hands,fx,alone,to,things(){const l=[];plain.scene.updateMatrixWorld();plain.scene.traverse(o=>{if(o.material)l.push(o);});return l;}};
    if(typeof birdsOfPlain!=='undefined')q.birds=birdsOfPlain(plain);// BIRDS (birds.js)
    for(const o of q.things())alone(o,()=>renderer.compile(o,cam,plain.scene));return q;
  }catch(e){console.error(e);return null;}
}
const startNone=()=>null;// (Told by things that stay: nothing of the plain hangs on it.)

// ---------- the room's face ----------
// room.start: {order, skip(), on(), giant, plain, ride, climb}: for the tests, too.
function startPlay(scene,p,fight,face,giant,first){
  const R=startRules,S=R.order(),{min,max,hypot,sin,cos}=Math,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},ask=location.search,page=document.body,foot=document.querySelector('footer');
  let plain=null,ride=null,hole=null,film=null,night={k:0,set(){},at:()=>0},sound={k:0,set(){},step(){},stop(){}},horse=null,walk=null,made=false,heard=null;

  // ---------- two rooms, one page ----------
  // What a room puts on the page, on the belt, before your eyes and before the handgun as it is made: so that only that of one of them is there. (nav: its keys on the card.)
  function apart(make){
    const had=new Set(page.children),names=new Set(page.classList),hands=new Set(fight.layer.children),belt=new Map(),item=screenHud.item,aims=fight.setTargets,scan=fight.hitScan,q={belt,aim:null};
    screenHud.item=(id,read)=>{belt.set(id,read);item(id,read);};fight.setTargets=t=>{q.aim=t;aims(t);};
    try{q.room=make();}finally{screenHud.item=item;fight.setTargets=aims;}
    q.scan=fight.hitScan;fight.hitScan=scan;q.page=[...page.children].filter(e=>!had.has(e));q.names=[...page.classList].filter(n=>!names.has(n));q.hands=fight.layer.children.filter(o=>!hands.has(o));q.nav=foot.querySelector('nav.climb');if(q.nav)q.nav.remove();
    return q;
  }
  const climb=apart(()=>giant.demo(scene,p,fight)),from={x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch,eye:1.68};
  const ids=new Set([...climb.belt.keys(),'gun','rope','bomb','horse']);
  function show(q,on){
    for(const e of q.page)e.toggleAttribute('data-away',!on);for(const o of q.hands)if(on)fight.layer.add(o);else fight.layer.remove(o);
    if(q===ride)for(const n of q.names)page.classList.toggle(n,on);
    if(on){for(const id of ids)screenHud.item(id,q.belt.get(id)||startNone);fight.setTargets(q.aim);fight.hitScan=q.scan;}
  }
  // The card: the giant's keys, and before them those of the beginning.
  if(climb.nav){foot.appendChild(climb.nav);climb.nav.insertAdjacentHTML('afterbegin',['<kbd>Space</kbd> Skip the film','<kbd>4</kbd> Call the wind horse','<kbd>E</kbd> Get on, get off','In the saddle: <kbd>W</kbd> faster, <kbd>S</kbd> slower, <kbd>A</kbd><kbd>D</kbd> turn, <kbd>Shift</kbd> a burst, <kbd>Space</kbd> jump off'].map(t=>`<span data-begin>${t}</span>`).join(''));}
  const css=document.createElement('style');css.textContent=`[data-away]{display:none!important}
/* In the film nothing lies on the picture. */
body.begins>:is(aside,div):not(#loading,#notice){opacity:0!important}
/* &from=tutorial: no card before it, and no word about the mouse in it. */
body.straight main{opacity:0;transition:none}body.begins.nocard #notice{display:none}`;document.head.appendChild(css);page.classList.add('begins');

  // ---------- the giant behind it ----------
  const J=climb.room.journey,body=giant.body,B=body.S,W=giant.world,him=W.world,near=body.near,G=fullRules,hour=him.night,hourAt=hour&&hour.at,F=footRules;
  // As if you stood where his first climb begins: all of p is given back afterwards.
  function there(f){const was={...p};Object.assign(p,from);try{return f();}finally{for(const k in p)if(!(k in was))delete p[k];Object.assign(p,was);}}
  // Stands at the first climb, as after key T, without a sound.
  function stand(){const tick=typeof audio!=='undefined'?audio.climbTick:null;if(tick)audio.climbTick=()=>{};try{J.go(0);}finally{if(tick)audio.climbTick=tick;}Object.assign(J,{t:0,falls:0,to:null,dark:0,done:false});J.times.length=0;}
  // calm: his shaders are there. ready: his rock.
  const calm=()=>!W.cubes.fast||giantFast.calmed,ready=()=>near.ready(8,0)&&near.ready(30,1)&&B.whole()&&(!W.cubes.fast||giantFast.calmed);
  // A little of his rock for each picture of the ride: asked for, taken from the workers, handed to the card. And now and then, behind the picture of the ride, one of the climb as it will be seen: so all that is only made once it is looked at (his middle distance, trees, shadows) is there as well.
  const eye=new THREE.PerspectiveCamera(70,1,.035,giant.sight||80);let peek=0,peeks=0,whole=false;
  function build(){there(()=>{body.rest(1.5);W.builders.work(1);if(W.cubes.fast)giantFast.work(1);});whole=ready();}
  // The vines of that climb, some bits a picture, as while one climbs (journey-vines.js: view), unseen.
  const beside={S:{wait:false},near,part:body.part};function grow(){const v=giant.vines,q=v&&J.wall&&v.sets.get(J.wall.id);if(!q||q.done)return;for(const end=performance.now()+.8;!q.done&&performance.now()<end;)v.view(J.wall,beside,null);q.mesh.visible=false;}
  function look(renderer,camera,frame,dt){
    if((peek-=dt)>0)return;peek=peeks<12||!J.drawn(J.wall,eye.position)?.3:3;peeks++;
    eye.aspect=camera.aspect;eye.updateProjectionMatrix();eye.rotation.set(from.pitch,from.yaw,0,'YXZ');eye.position.set(from.x,from.y+from.eye,from.z);there(()=>giant.paint(renderer,scene,eye,frame));
  }

  // ---------- which picture ----------
  let flat=false,seen=0,drawn=0;const cam=first?first.cam:new THREE.PerspectiveCamera(70,1,.035,1700),M=new THREE.Matrix4(),V=new THREE.Vector3(),size={w:0,h:0};cam.rotation.order='YXZ';
  // Before the plain (flat) or before him.
  function before(on){if(flat===on)return;flat=on;Object.setPrototypeOf(face,on?plain:giant);const c=game.camera;c.near=.035;c.far=on?1700:giant.sight||80;c.updateProjectionMatrix();}
  face.paint=(renderer,s,camera,frame)=>{
    if(!flat)return giant.paint(renderer,s,camera,frame);
    const now=performance.now(),dt=min(.1,(now-drawn)/1e3);drawn=now;if(S.at==='ride')look(renderer,camera,frame,dt);renderer.setRenderTarget(frame);renderer.render(plain.scene,camera);
  };
  // ---------- the plain is made ----------
  // The rest, behind the card, while the card makes his shaders (full-room.js) and the page has nothing to do: one step a picture. So one waits for the film hardly longer than before for the climb.
  const making=(function*(){
    ({plain,hole}=first);walk=plain.walk;if(film&&hole)film.from=hole.from;plain.hush=()=>1-(sound.far||0);if(first.night)night=first.night;night.set(1);yield;
    // (Its keys are on the card already: what it writes there itself goes.)
    if(climb.nav)climb.nav.remove();ride=apart(()=>horseRoom(plain.scene,p,fight,plain));if(climb.nav)foot.appendChild(climb.nav);ride.names.push('level-horse');horse=ride.room.horse;show(ride,false);yield;
    fight.layer.add(first.hands);Object.assign(first.fx,ride.room.chips||ride.room.fx);
    // The shaders that came with these; about older ones than some hundred the browser may not be asked without waiting (fast.js: open).
    const q=game.renderer,gl=q.getContext(),{alone,to}=first,l=first.things(),maps=new Set(),late=()=>{const a=q.info.programs;let i=0;while(i<a.length&&(!a[i].isReady||a[i].isReady()))i++;return a.length-i;},eye=new THREE.PerspectiveCamera(70,1,.035,1700);
    for(const o of l){while(late()>90)yield;alone(o,()=>q.compile(o,eye,plain.scene));if(performance.now()-tick>8)yield;}
    if(typeof startHeard!=='undefined'){heard=startHeard();yield;}if(typeof nightSound!=='undefined')sound=nightSound(heard?{tap:heard.tap}:{});yield;
    while(!calm()||late())yield;
    // Then all of it is shown once, unseen, also what is hidden now, a few at a time, the next when the card is done: so nothing stops when it is seen for the first time.
    eye.rotation.order='YXZ';eye.position.set(plain.start.x,plain.start.y+2,plain.start.z);eye.updateMatrixWorld();ride.room.view(eye);yield;
    for(const o of l)for(const m of [].concat(o.material))for(const k in m.uniforms||{}){const t=m.uniforms[k].value;if(t&&t.isTexture&&!t.isRenderTargetTexture&&t.image&&t.image.width)maps.add(t);}for(const t of maps){q.initTexture(t);if(performance.now()-tick>8)yield;}
    let gate=null;const free=()=>{if(gate&&gl.getSyncParameter(gate,gl.SYNC_STATUS)!==gl.SIGNALED)return false;if(gate)gl.deleteSync(gate);gate=null;return true;};
    for(const [i,o] of l.entries()){while(!free())yield;const v=o.visible,c=o.frustumCulled;o.visible=true;o.frustumCulled=false;alone(o,()=>q.render(o,eye));o.visible=v;o.frustumCulled=c;if(i%6===5||performance.now()-tick>8){gate=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();yield;}}
    while(!free())yield;to.dispose();made=true;
  })();let tick=0;
  const told=(camera,o,q)=>{camera.position.copy(o.position);camera.quaternion.copy(o.quaternion);if(Math.abs(camera.fov-q)>1e-3){camera.fov=q;camera.updateProjectionMatrix();}};

  // ---------- the film, the hole ----------
  const orbit=()=>{let t=0;const f={LENGTH:22,mist:0,colour:[.02,.03,.05],place:'him',get done(){return t>=22;},end(){},step(dt){t=min(22,t+dt);const a=.8+t/22*6.28;cam.position.set(sin(a)*15000,2500+3000*sin(t*.14),cos(a)*15000);cam.up.set(0,1,0);cam.lookAt(0,4800,0);cam.fov=40;f.mist=max(R.ease(1,0,t),R.ease(20.8,22,t));if(hour)hour.set(1);}};return f;};// (a plain one, if start-film.js is not there)
  const pace=dt=>{B.walk.go=true;B.walk.to=null;G.walk(B.walk,dt*G.STEP/14/* STAND18: in the film he goes at the pace it is made for, a step in 14 s: the camera's way beside him, his steps' sounds and the seam are told in its seconds */,'');const s=body.now().s;body.place();if(near.left)near.feed(1);him.start={t:B.walk.u/him.walk.slow,s};};
  // (The film's first picture stands from the beginning; where it ends is known once the mountain is there.)
  function begin(){
    // (His left foot has just come down, as the camera's way in the grass beside it is made for.)
    if(film&&film.end)film.end();if(typeof filmRules!=='undefined'&&filmRules.BEGIN!==undefined)B.walk.u=filmRules.BEGIN;pace(0);film=typeof startFilm!=='undefined'?startFilm({world:him,camera:cam,night:hour,size,from:hole&&hole.from}):orbit();if(hour)hour.at=()=>1;fight.state.weapon=fight.state.from='none';
  }
  // seat: where the camera is beside him; away: m from it to the drill in the mountain.
  const seat={eye:[0,0,0]},away=()=>flat?cam.position.distanceTo(V.set(0,6,270)):1e3;
  // (Not in a pause: then it falls silent by itself.)
  function hear(dt,at,fast=0){if(!dt)return;sound.set(S.at==='ride'?night.k:1,fast);sound.step(dt,at);}
  // The far giant stands where the foot steps that one rides to: one giant, not two: by night one sees only him, his foot comes out of the morning's mist as it takes him (horse-plain.js: legIs). bear: which way he is, seen from you.
  let bear=NaN;const turn=a=>a-2*Math.PI*Math.round(a/2/Math.PI);
  function outside(dt){
    const o=plain.outside,g=o.giant,c=S.at==='ride'?p:plain.start,w=walk.up&&walk.to?walk.to:walk.at,to=Math.atan2(c.x-w.x,c.z-w.z);if(bear!==bear){bear=to-R.BEHIND;if(night.jump)night.jump();/* (moon and shadows with him, at once) */}
    const q=dt*R.swing(near1);bear+=max(-q,min(q,turn(to-bear)));g.at=bear;if(g.there)g.there.value=mist;if(o.legIs)o.legIs.value=1-R.ease(.2,.8,mist);
  }
  function filmed(camera,dt){
    const c=game.renderer.domElement;size.w=c.width;size.h=c.height;cam.aspect=camera.aspect;
    if(S.at==='film'){
      pace(dt);grow();film.step(dt);before(film.place==='plain');
      // (Told in his own metres, as he stands on his land: turned into those of the part of him you are on.)
      if(flat){outside(dt);cam.updateMatrixWorld();plain.plain.view(cam,dt);plain.outside.view(cam,dt,walk,horse);told(camera,cam,cam.fov);}
      else{cam.updateMatrix();M.copy(body.frame()).invert().multiply(cam.matrix).decompose(cam.position,cam.quaternion,V);told(camera,cam,cam.fov);}
      hear(dt,{x:0,y:2,z:0,yaw:0});if(heard&&typeof filmRules!=='undefined')heard.film(dt,film.t,B.walk.u,filmRules.him(film.t,seat),away());
    }else{before(true);outside(dt);plain.plain.view(cam,dt);plain.outside.view(cam,dt,walk,horse);hole.step(dt);if(heard)heard.hole(dt,hole.t,away(),hole.scene.grips);told(camera,cam,cam.fov);hear(dt,{x:cam.position.x,y:cam.position.y,z:cam.position.z,yaw:cam.rotation.y});}
  }

  // ---------- the ride ----------
  // near1: how near one has come to his foot (m), never back: so it never grows night again, nor does he come out of the mist. steps: how often his foot has come down.
  let near1=1e3,mist=1,steps=0,dead=false,cut=0;
  const off=()=>{let d=F.beside(walk.at,p.x,p.z);if(walk.up&&walk.shade.k>0)d=min(d,F.beside(walk.to,p.x,p.z));return max(0,d);};
  // From the foot of the mountain, by night: at first, after his foot has killed you, with T, 2 and -.
  function again(anew=true){
    if(anew)bear=NaN;
    const told=walk.told;walk.reset();walk.told=told;ride.room.key('KeyT');Object.assign(p,{run:false,runArmed:false,slideAmt:0,crouchAmt:0,lean:0,flash:0});near1=1e3;mist=1;steps=0;night.set(1);if(first.birds)first.birds.reset();// BIRDS
  }
  function toRide(){
    for(const q of [film,hole,heard])if(q&&q.end)q.end();film=null;if(hour)hour.at=hourAt;before(true);Object.setPrototypeOf(room,ride.room);show(climb,false);show(ride,true);page.classList.remove('begins');
    there(stand);again(cut>0);const c=game.camera;c.fov=70;c.updateProjectionMatrix();
  }
  function rides(camera,dt){
    ride.room.view(camera);build();grow();const d=off();near1=min(near1,d);
    if(night.follow)night.follow(near1,dt);else night.set(night.at(near1));
    mist=max(mist-dt*.4,min(mist,R.there(near1)));outside(dt);if(first.birds){first.birds.step(dt,camera);first.birds.view(camera);}// BIRDS
    if(walk.steps!==steps){if(walk.steps>steps&&sound.foot){const x=walk.at.x-p.x,z=walk.at.z-p.z;sound.foot(1/(1+d*.002),(x*cos(p.yaw)-z*sin(p.yaw))/(hypot(x,z)||1));}steps=walk.steps;}
    hear(dt,p,horse.rides?min(1,horse.h.v/60):0);
  }

  // ---------- the dust: in it one is handed over ----------
  function toClimb(){
    if(ride){ride.room.halt();horse.reset();}sound.stop();night.set(0);home();stand();
  }
  // He again behind all of it.
  function home(){
    for(const q of [film,hole,heard])if(q&&q.end)q.end();film=null;if(hour)hour.at=hourAt;before(false);Object.setPrototypeOf(room,climb.room);if(ride)show(ride,false);show(climb,true);page.classList.remove('begins','you-died');
    const c=game.camera;c.fov=70;c.updateProjectionMatrix();Object.assign(p,{wind:0,run:false,runArmed:false});if(climb.nav)for(const e of climb.nav.querySelectorAll('[data-begin]'))e.remove();
  }
  // All that was only for the beginning goes: a piece for each picture, then nothing of this file is left between game.js and the giant's room.
  function over(){
    for(const k of Object.keys(own))delete room[k];for(const k of Object.keys(face))delete face[k];if(ride)for(const e of ride.page)e.remove();room.start={order:S,plain:null};const keep=new Set(Object.values(shaders.uniforms).map(u=>u.value)),l=[];
    if(!plain||!plain.scene)return;plain.scene.traverse(o=>{if(o.geometry)l.push(o.geometry);for(const m of [].concat(o.material||[])){l.push(m);for(const k in m.uniforms||{}){const t=m.uniforms[k].value;if(t&&t.isTexture&&!keep.has(t)){keep.add(t);l.push(t);}}}});
    const some=()=>{for(let i=0;i<4&&l.length;i++)l.pop().dispose();if(l.length)requestAnimationFrame(some);else{plain.scene.clear();plain.scene=null;}};some();
  }
  // Before all else, in the big pixels of the hands: k: how much covers the view; from: it comes up from below; else (mist) evenly.
  const veil=(()=>{
    const u={k:{value:0},even:{value:0},dim:{value:new THREE.Vector3(1,1,1)},colour:{value:new THREE.Vector3()},t:shaders.uniforms.t,tiles:shaders.uniforms.tiles,wide:{value:1}},q=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`uniform float k,even,t,wide;uniform vec3 colour,dim;uniform sampler2D tiles;varying vec2 v;float n(vec2 q){return texture2D(tiles,q).r;}
        void main(){vec2 q=v*vec2(wide,1.);q*=1.-.25*k;float a=n(q*.10+vec2(.02,-.11)*t)*.55+n(q*.23+vec2(-.05,-.17)*t+.3)*.30+n(q*.61+vec2(.04,-.21)*t+.7)*.15,b=n(q*.17+vec2(-.03,-.14)*t+.5);
          float o=mix(smoothstep(0.,.55,k*2.1-.55-.42*v.y*(1.-k)-(1.-a)*1.1),k,even);vec3 c=colour*mix(.62+.75*smoothstep(.25,.75,a*.6+b*.4)+.10*v.y,1.,even);gl_FragColor=vec4(c*dim*o,o);}`}));
    m.frustumCulled=false;q.add(m);const V={dust:new THREE.Vector3(.80,.70,.54),draw(renderer,camera){
      let k=S.k;u.even.value=0;if(k>0)u.colour.value.copy(V.dust).multiplyScalar(S.at==='climb'?1:1-.86*night.k);else if(seen>0){k=seen;u.even.value=1;}u.k.value=k;if(!(k>.002))return;u.wide.value=camera.aspect;
      // (What is drawn with the hands is dimmed with them by night: plain-night.js. This is told as it shall be seen.)
      const h=shaders.uniforms.handLight;u.dim.value.set(1,1,1);if(h)u.dim.value.divide(h.value);
      const was=renderer.autoClear;renderer.autoClear=false;renderer.render(q,camera);renderer.autoClear=was;},mist(k,c){seen=k;if(c)u.colour.value.set(...c);}};
    return V;
  })();

  // ---------- each key, each step, each picture ----------
  const at=()=>S.at==='climb'?climb.room:S.at==='ride'?ride.room:null;
  function skip(){if(S.skip()==='ride'){cut=1;toRide();veil.mist(1,[.012,.017,.03]);}}
  function key(code){
    if(S.at==='climb')return climb.room.key(code);if(code==='KeyM')return;if(!made){early=code;return 'eat';}
    if(code==='Item:next'){if(S.on())dusty();return 'eat';}
    if(S.at!=='ride'){if(code==='Space')skip();return 'eat';}
    if(plain.health.dead)return 'eat';
    if(code==='KeyT'||code==='Item:before'||code==='Minus'){again();return 'eat';}
    if(/^(Key[BGK]|Bracket.*)$/.test(code))return 'eat';
    return ride.room.key(code);
  }
  // His step: heard as it lifts, with the earth it throws up.
  function dusty(){say('giant','lift',1);say('windShove',.8);}
  // early: a key before the film could begin: it counts as soon as it can.
  let vdt=0,begun=false,early='',straight=R.straight(ask);
  const own={key,
    body(dt){const r=at();if(r)return r.body(dt);fight.state.weapon=fight.state.from='none';return true;},hold(dt){const r=at();if(r)r.hold(dt);},drag(dt){const r=at();if(r&&r.drag)r.drag(dt);},look(dx,dy){const r=at();if(r&&r.look)r.look(dx,dy);},
    mouse(b,down){const r=at();return r?r.mouse(b,down):b===0||b===2;},halt(){for(const q of [climb,ride])if(q)q.room.halt();},
    update(dt){
      if(!made)return;if(early){const c=early;early='';key(c);}
      // (P: in the film nothing; in the ride on to his foot, and there it climbs.)
      const a=game.auto;if(a&&a.on&&S.at!=='climb'){if(S.at==='ride'){if(S.on())dusty();}else a.stop('');}
      vdt+=dt;const r=at();if(r)r.update(dt);
      if(S.at==='ride'){const d=plain.health.dead;if(dead&&!d)again();dead=d;}
      const was=S.dust,on=S.at==='ride'&&!dead&&ride.room.foot.state,e=S.step(dt,{done:S.at==='film'?!!film&&film.done:S.at==='hole'?hole.done:false,hole:!!hole,holds:!!on&&on.held>0,ready:!B.wait&&!J.bare});
      if(!was&&S.dust)dusty();if(e==='hole'){if(film.end)film.end();}else if(e==='ride')toRide();else if(e==='climb')toClimb();else if(e==='over')over();
    },
    view(camera){
      const dt=min(.1,vdt);vdt=0;
      if(!begun){begun=true;climb.room.view(camera);show(climb,false);bare();safe(begin);}
      else if(!made&&!document.getElementById('loading'))make();
      // (&from=tutorial: it begins by itself as soon as the bar is gone. The mouse a new page gets only with a click or a key: then as with the card.)
      if(straight&&!document.getElementById('loading')){straight=false;setTimeout(start);}if(game.active)page.classList.remove('straight');
      if(S.at==='climb')climb.room.view(camera);else if(S.at==='ride')rides(camera,dt);else filmed(camera,dt);
      if(film&&S.at==='film')veil.mist(film.mist||0,film.colour);else if(cut>0){cut=max(0,cut-dt/.6);veil.mist(cut*cut*(3-2*cut));}else veil.mist(0);
    },
    render(renderer,camera){veil.draw(renderer,camera);}};
  // (Should one step of it fail: the climb, as it was before there was a beginning.)
  const took=[];// ms each step took (tests)
  function safe(f){try{f();}catch(e){console.error(e);S.at='climb';S.dust=4;made=true;home();over();}}
  function make(){tick=performance.now();safe(()=>{making.next();took.push(Math.round(performance.now()-tick));});}
  function bare(){for(const id of ids)screenHud.item(id,startNone);}
  if(straight)page.classList.add('straight','nocard');
  function start(){
    const main=document.querySelector('main'),click=()=>{if(!document.pointerLockElement)main.onclick();for(const e of ['mousedown','keydown'])removeEventListener(e,first,true);},first=e=>{if(e.isTrusted&&!e.repeat&&e.code!=='Escape')click();};// (Not the key that led here from the tutorial, still held.)
    main.onclick();for(const e of ['mousedown','keydown'])addEventListener(e,first,true);
  }
  const room=Object.create(climb.room);
  return Object.assign(room,own,{start:{order:S,skip,on(){if(S.on())dusty();},giant,climb:climb.room,get plain(){return plain;},get ride(){return ride&&ride.room;},get night(){return night;},get sound(){return sound;},get made(){return made;},took,get film(){return film;},get hole(){return hole;},birds:first&&first.birds/* BIRDS */,get peeks(){return peeks;},get whole(){return whole;}},journey:J});
}
if(typeof module!=='undefined')module.exports={startRules};
