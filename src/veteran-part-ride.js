'use strict';
// PART 1 OF THE VETERAN, THE RIDE (?level=veteran&part=ride): night; far off he walks. One calls the horse and rides after him, over the plain, over the river, in his footprints, until one is beside his right foot; a leap to the small light on it, and one stands in the first camp of the climb (veteran.js), which is as ever.
// Two levels behind one face, as at the beginning of THE GIANT (start.js): the climb's, and this plain in a scene of its own. He himself is drawn by the climb's own picture (veteran-ride-look.js: him). As one is up there all of this goes, and nothing of it is left between game.js and the climb.
// rideLevel: the plain; rideFace: the level's face; ridePart: the room's. veteranPart.ride: the same as the frame's list of parts wants it (paths/frame/handin/form.txt).
var veteranPart=typeof veteranPart!=='undefined'?veteranPart:{};
veteranPart.ride=[{id:'ride',kind:'ride',name:'The ride',level:giant=>rideFace(giant)}];
function rideLevel(){
  const R=rideWay,{min,max,abs,hypot}=Math,noise=caveNoise(20261229),K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'];let W=null;const still=R.OLD;
  const ground=(x,z)=>W?W.land(x,z):R.land(x,z,still);
  const kinds=plainStones(7117,(x,z)=>R.land(x,z,still),noise),{KINDS,STONES,stone,from,about}=kinds;for(const q of R.stones())stone(...q);const stonesAt=about();
  function rock(x,y,z){
    const g=max(ground(x,z),R.WATER-1.15);let d=min((y-g)*.94,3);const l=y<g+9&&stonesAt(x,z);if(l)for(const q of l)if(hypot(x-q.x,z-q.z)-q.reach<d)d=min(d,from(q,x,y,z));
    const e=R.deck(x,z);if(e!==null&&y>e-1.6)d=min(d,abs(y-e+.7)-.7);
    if(W)for(const f of W.feet)if(!f.up&&abs(x-f.x)<230&&abs(z-f.z)<230)d=min(d,(R.sole(f,x,z)-1)*50);return d;
  }
  const kit=caveKit(rock,{top:150,bottom:-14}),M=kit.movement,START={...R.BEGIN,y:ground(R.BEGIN.x,R.BEGIN.z)};
  function normal(x,y,z,e=.1){const a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'veteran',revolver:true,title:'THE RIDE',goal:'Catch up with him',note:'He walks and never waits. Call your horse, ride after him, leap onto his right foot.',
    live:false,bloomLuma:false,kit:[],noCrystals:true,egg:null,start:START,sight:3400,SIDE:64,DOTS:64,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,
    LAND:999,TOP:999,FOOT:null,HEART:null,LEDGES:[START],LEANS:-.3,KINDS,STONES,stonesAt,ground,normal,rock,F:rock,centre:()=>[0,0],from,
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],surface:(q,n)=>({kind:'stone',tile:-1,lean:n.y<-.3}),
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>ground(x,z),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // The first is the ride's one line; the last five are the arms' (climbRoom).
    hints:['','Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:()=>-1,set world_(w){W=w;},get map(){return tex||(tex=stoneNoise(grain));},
  };
  return level;
}

// giant: the climb's level (veteran.js).
function rideFace(giant){
  const face=Object.create(giant);let plain=null,look=null;
  return Object.assign(face,{
    buildScene(scene,shared,renderer){
      const r=giant.buildScene(scene,shared,renderer);
      try{plain=rideLevel();Object.assign(plain,{places:giant.places,scene:new THREE.Scene(),climbScene:scene});const own={...shared};for(const k of ['partBounce','partHaze'])own[k]={value:own[k].value.clone()};look=rideLook(plain,giant,own,renderer);
        if(typeof giantFast!=='undefined'&&giantFast.side(renderer))giantFast.early(renderer,plain.scene,new THREE.PerspectiveCamera(70,1,.035,3400));/* AHEAD: the shaders of the plain, the dust's too, are begun here; those of what comes into it later: warm, below */
        // (Else for a picture that is not the screen's: three.js makes other shaders for that; the dust's, made as it first rose, stopped the page for .4 s.)
        else{const was=renderer.getRenderTarget(),to=new THREE.WebGLRenderTarget(1,1);renderer.setRenderTarget(to);renderer.compile(plain.scene,new THREE.PerspectiveCamera(70,1,.035,3400));renderer.setRenderTarget(was);to.dispose();}}catch(e){console.error(e);plain=null;}
      return r;
    },
    demo:(scene,p,fight)=>plain?ridePart(scene,p,fight,face,giant,plain,look):giant.demo(scene,p,fight)});
}

// ---------- the room's face ----------
// room.ride: {at: 'ride' or 'climb', world, horse, look, night, camp}: for the tests, too.
function ridePart(scene,p,fight,face,giant,plain,look){
  const R=rideWay,{min,max,abs,hypot,sin,cos,exp,PI}=Math,{ease,cl}=R,page=document.body,foot=document.querySelector('footer');
  const none=()=>null;
  // What a room puts on the page, on the belt, before your eyes as it is made: so that only that of one of them is there (as start.js: apart).
  function apart(make){
    const had=new Set(page.children),names=new Set(page.classList),hands=new Set(fight.layer.children),belt=new Map(),item=screenHud.item,aims=fight.setTargets,scan=fight.hitScan,q={belt,aim:null};
    screenHud.item=(id,read)=>{belt.set(id,read);item(id,read);};fight.setTargets=t=>{q.aim=t;aims(t);};try{q.room=make();}finally{screenHud.item=item;fight.setTargets=aims;}
    q.scan=fight.hitScan;fight.hitScan=scan;q.page=[...page.children].filter(e=>!had.has(e));q.names=[...page.classList].filter(n=>!names.has(n));q.hands=fight.layer.children.filter(o=>!hands.has(o));q.nav=foot&&foot.querySelector('nav.climb');if(q.nav)q.nav.remove();return q;
  }
  const climb=apart(()=>giant.demo(scene,p,fight)),from={x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch,eye:1.68},W=giant.world,him=W.world,body=giant.body,B=body.S,near=body.near,J=climb.room.journey;
  const css=document.createElement('style');css.textContent='[data-away]{display:none!important}';document.head.appendChild(css);

  // ---------- the ride ----------
  const sound=rideSound(),night=typeof nightSound!=='undefined'?nightSound({}):{set(){},step(){},foot(){},stop(){}},hour=look.night;let level0='';
  const S={at:'ride',t:0,camp:0,k:1,dust:0,veil:0,colour:[.75,.66,.52],edge:0,sway:1,near:0,wrong:0,off:0,shake:0,done:new Set(),line:'',word:'',falls:0,z:R.TOP};
  const world=rideWorld({sink:him.earth&&him.earth.sink?(m,u)=>him.earth.sink(m,u/him.walk.slow):undefined,tell});plain.world_=world;
  const G={get ground(){return world.ground;}};let H=null;
  function tell(e,q){
    if(S.at!=='ride')return;
    if(e==='step'){sound.foot(q.d,q.x,q.z,p);const n=ease(1500,60,q.d);S.shake=max(S.shake,.12+1.5*n*n);wall(q);}
    else if(e==='rock')sound.thing('rock',q.d,q.x,q.z,p,1.1);
    else if(e==='hit'){sound.thing('hit',q.d,q.x,q.z,p,1.3);S.shake=max(S.shake,1.1/(1+q.d*.05));const n=22;for(let i=0;i<n;i++){const a=i/n*2*PI+Math.random()*.4,v=7+9*Math.random();look.puff({x:q.x+sin(a)*q.size,y:world.land(q.x,q.z)+.5,z:q.z+cos(a)*q.size,vx:sin(a)*v,vy:2+7*Math.random(),vz:cos(a)*v,size:q.size*(.5+.5*Math.random()),grow:4.5,life:1.4+1.3*Math.random(),k:.62,kind:i%3?0:2});}}
  }
  // The dust of his step: a wall that runs out from under his sole, then hangs.
  function wall(q){const s=sin(q.a),c=cos(q.a),n=54;for(let i=0;i<n;i++){const a=(i+Math.random()*.6)/n*2*PI,l=sin(a)*R.SOLE.wide*1.02,f=cos(a)*R.SOLE.long*1.02,x=q.x+l*c+f*s,z=q.z-l*s+f*c,d=hypot(x-q.x,z-q.z)||1,v=20+22*Math.random();look.puff({x,y:world.land(x,z)+3,z,vx:(x-q.x)/d*v,vy:3+7*Math.random(),vz:(z-q.z)/d*v,size:8+9*Math.random(),grow:15,life:5.5+4*Math.random(),drag:.75,k:.55,kind:i%4?0:2});}}
  // Where the leap ends, in the climb's own measure: the eyes before the wall at the first camp, the feet a little over its floor, so that the picks reach the rock. (Found once, when his rock is there: by the climb's own rays.)
  const SWING=.2,EYE=1.68;let aim=null;
  function wall_(){
    const f=(x,y,z,yaw,pitch)=>{const c=cos(pitch),d=giant.rayDistance({origin:new THREE.Vector3(x,y,z),direction:new THREE.Vector3(-sin(yaw)*c,sin(pitch),-cos(yaw)*c)});return d>0&&d<12?d:0;},yaw=from.yaw,s=sin(yaw),c=cos(yaw),d=f(from.x,from.y+EYE,from.z,yaw,0);
    if(d)for(let m=max(0,d-.9);m>-.05;m-=.1){const x=from.x-s*m,z=from.z-c*m,y=giant.floorAt(x,z,from.y+1,0);if(abs(y-from.y)>1)continue;
      for(const up of [.8,.6,.4,.2])if(!giant.insideBody(x,y+up,z,1.8)&&[-1,1].every(i=>{const e=f(x,y+up+EYE,z,yaw+i*SWING,.10);return e>.8&&e<1.42;}))return {x,y:y+up+EYE,z,yaw,pitch:.10,hits:true,d,m};}
    return {x:from.x,y:from.y+EYE,z:from.z,yaw,pitch:from.pitch,hits:false,d};
  }
  function arrive(){if(!aim)aim=there(wall_);const g=aim,e=look.out([g.x,g.y,g.z],g.yaw+(g.hits?SWING:0),g.pitch,world),b=new THREE.Vector3(0,0,1).applyQuaternion(e.q);e.back=[b.x,b.y,b.z];return e;}
  // The blow: the climb's own hands drive the picks in, one after the other, and one hangs on his foot as after any leap.
  function strike(){
    const g=aim;if(!g||!g.hits)return;Object.assign(p,{x:g.x,y:g.y-EYE,z:g.z,yaw:g.yaw+SWING,pitch:g.pitch,vx:0,vy:0,vz:0,ground:false,grace:0,fling:true,ropeFling:true});S.sway=0;
    climb.room.climb.state.hands.forEach((h,i)=>Object.assign(h,{st:'wind',t:.3,down:false,want:false,charged:true,out:false,deep:true,hit:.3+(i?.19:.02),cool:0}));
    const a=ride.room.arms.arms;climb.room.arms.arms.forEach((b,i)=>b.pose.forEach((c,j)=>Object.assign(c,a[i].pose[j])));
  }
  // In play: on foot as in any room that climbs; the horse on top of it.
  const art=windHorse({look:plain.look,ground:world.ground,quick:1.06});plain.scene.add(art.group);art.born=0;
  const ride=apart(()=>{Object.assign(plain,{hint:0,base:(...a)=>climbRoom(...a)});return ridePlay(plain.scene,p,fight,plain,climbRoom(plain.scene,p,fight,plain),{W:world,look,say:sound.say,art,on:event,arrive});});H=ride.room.horse;ride.names.push('level-journey');
  const ids=new Set([...climb.belt.keys(),...ride.belt.keys()]);
  function show(q,on){
    for(const e of q.page)e.toggleAttribute('data-away',!on);for(const o of q.hands)if(on)fight.layer.add(o);else fight.layer.remove(o);
    if(on){for(const id of ids)screenHud.item(id,q.belt.get(id)||none);fight.setTargets(q.aim);fight.hitScan=q.scan;}
  }
  // The card: the climb's keys, and before them those of the ride.
  if(climb.nav&&foot){foot.appendChild(climb.nav);climb.nav.insertAdjacentHTML('afterbegin',['<kbd>4</kbd> Call the horse','<kbd>E</kbd> Get on, get off','In the saddle: <kbd>W</kbd> faster, <kbd>S</kbd> slower, <kbd>A</kbd><kbd>D</kbd> turn, <kbd>Shift</kbd> a burst, <kbd>Space</kbd> jump'].map(t=>`<span data-begin>${t}</span>`).join(''));}
  const health=plain.health=bodyHealth({on(e){if(e==='hurt'&&typeof audio!=='undefined'&&audio.hurt)audio.hurt(1);},over(){S.lit=healthRules.LIGHT;S.falls++;again();}}),dark=typeof youDied!=='undefined'?youDied():null;S.lit=0;

  function event(e,d){
    S.done.add(e);if(e==='thrown'){S.shake=2.2;S.falls++;}else if(e==='there'){S.dust=1;S.u=0;}else if(e==='leap'){S.edge=1;S.shake=max(S.shake,.6);S.leapt=0;}
  }
  // One line, and only while it is new.
  function line(){
    const D=S.done,h=H.h;if(H.state.leap||S.dust||H.rides&&H.may())return '';/* (then the saddle's own line stands there: leap!) */
    if(!D.has('call')&&!H.rides/* (who begins at a later camp sits already) */)return S.t>2.5?'<kbd>4</kbd>: call your horse':'';
    if(!H.rides)return H.state.st==='none'?'<kbd>4</kbd>: call your horse':'';
    if(S.shadow)return 'His foot! Out of its shadow';
    if(world.astray>3)return 'He is behind you: turn round';
    if(!D.has('gallop'))return 'Hold <kbd>W</kbd>: walk, trot, gallop · <kbd>A</kbd><kbd>D</kbd> turn';
    const q=world.waves.find(q=>!q.past&&hypot(h.x-q.x,h.z-q.z)-q.r<330&&hypot(h.x-q.x,h.z-q.z)>q.r);if(q&&!D.has('cleared'))return 'The earth moves: <kbd>Space</kbd>: jump over the wave';
    if(D.has('cleared')&&!D.has('burst')&&h.v>28&&world.near>700)return '<kbd>Shift</kbd>: a burst of wind';
    // (Said for some seconds; again only to one who rides wrong.)
    return S.word;
  }

  // ---------- where one begins again ----------
  // He is as far as he should be then; you are on the horse, on your way.
  function again(from=S.camp){
    const z=R.CAMPS[from],last=S.z>5200;if(last){// Beside him already: behind his right foot, at a gallop.
      const f=world.feet[1],a=f.a,x=f.x-sin(a)*330-cos(a)*95,q=f.z-cos(a)*330+sin(a)*95;world.waves.length=world.rocks.length=0;H.sitAt(x,q,a,18);}
    else{const x=z===2560?R.BRIDGE.x-34:z===1780?0:-8;world.put(from?R.lead(z):R.FROM,from?x:R.BEGIN.x,z);const w=R.way(world.s);H.reset();if(from)H.sitAt(x,z,Math.atan2((w[0]-x)*.6,max(400,w[1]-z)),12);else Object.assign(p,{x:R.BEGIN.x,z:R.BEGIN.z,y:world.ground(R.BEGIN.x,R.BEGIN.z),yaw:R.BEGIN.yaw,pitch:R.BEGIN.pitch,vx:0,vy:0,vz:0,ground:true,fling:false,ropeFling:false});}
    S.edge=S.dust=S.veil=0;look.puffs.clear();S.z=from?z:R.TOP;S.k=R.night(p.z);
  }
  // The foot over you: its air drives you out; who is still under it is dead.
  function under(dt){
    S.shadow=false;const h=H.h,x=H.rides?h.x:p.x,z=H.rides?h.z:p.z;
    for(const f of world.feet){const e=R.sole(f,x,z);
      if(f.up&&f.lands<2.6&&e<1.16){S.shadow=true;if(f.lands<1.15&&H.rides&&!h.air){const s=sin(f.a),c=cos(f.a),u=(x-f.x)*c-(z-f.z)*s,m=u<0?-1:1,v=44*ease(1.15,.5,f.lands)*dt,X=h.x+c*m*v,Z=h.z-s*m*v;if(R.sole(f,X,Z)>e){h.x=X;h.z=Z;}S.shake=max(S.shake,.9);}}
      if(!f.up&&f.lands>-.4&&e<.90&&!health.dead){H.leave('off');H.state.st='goes';health.die('foot');}
      // (Pushed aside at its rim.)
      else if(!f.up&&e<1.02){const s=sin(f.a),c=cos(f.a),u=(x-f.x)*c-(z-f.z)*s,m=u<0?-1:1;if(H.rides){h.x+=c*m*dt*60;h.z-=s*m*dt*60;}else{p.x+=c*m*dt*60;p.z-=s*m*dt*60;}}}
  }

  // ---------- which picture ----------
  let flat=null;const size=new THREE.PerspectiveCamera(70,1,.035,giant.sight||80);let first=true,peek=2;
  function before(on){if(flat===on)return;flat=on;Object.setPrototypeOf(face,on?plain:giant);const c=game.camera;c.near=on?.05:.035;c.far=on?3400:giant.sight||80;c.updateProjectionMatrix();}
  function there(f){const was={...p};Object.assign(p,from);try{return f();}finally{for(const k in p)if(!(k in was))delete p[k];Object.assign(p,was);}}
  // His rock at the first camp is made meanwhile, a little for each picture; once on the last stretch that climb is drawn as it will be seen, under the picture of the ride (each time costs a picture drawn twice).
  function build(){const busy=typeof giantFast!=='undefined'&&giantFast.making()<1;/* AHEAD: behind the bar what the workers bring stays with them: the card is at its shaders, and the page would wait for it (4 s) */there(()=>{body.rest(1.2);if(busy)return;W.builders.work(1);if(W.cubes.fast)giantFast.work(1);});if(near.left)near.feed(1);}
  function sees(renderer,frame,camera){size.aspect=camera.aspect;size.updateProjectionMatrix();size.rotation.set(from.pitch,from.yaw,0,'YXZ');size.position.set(from.x,from.y+from.eye,from.z);there(()=>giant.paint(renderer,scene,size,frame));}
  // (Meanwhile, and in the menu, the sounds: one for each picture; made as first heard, each was a picture of 20 to 75 ms.)
  let mute=typeof audio!=='undefined';const tones=()=>{if(mute)mute=rideTones.more()||typeof horseSound!=='undefined'&&horseSound.more();};
  plain.unready=(r,a)=>{const q=!!giant.unready&&giant.unready(r,a);if(q||!a)tones();return q;};
  let drawn=performance.now();
  plain.paint=(renderer,s,camera,frame)=>{
    const now=performance.now(),dt=min(.1,(now-drawn)/1e3);drawn=now;
    if(first){first=false;const u=B.walk.u;sees(renderer,frame,camera);B.walk.u=u;if(!(typeof giantFast!=='undefined'&&giantFast.side())){renderer.setRenderTarget(frame);renderer.compile(plain.scene,camera);/* (what came into it since: the horse) */veil.ahead(renderer,camera);}}
    else if((peek-=dt)<0&&world.near<900&&!H.state.leap&&world.near>330){peek=1e9;look.end();sees(renderer,frame,camera);}
    // (The night of his world: a little lighter than the plain's: one has to see him from the first moment on.)
    plain.crystals=plain.crystals||(c=>{const q=climb.room.crystals;if(q&&q.draw)q.draw(c);});plain.campEye=plain.campEye||new THREE.Vector3(from.x,from.y+from.eye,from.z);
    look.him(camera,frame,world,min(.93,S.k),H.state.leap?ease(.35,.95,H.state.leap.k):0);
    renderer.setRenderTarget(frame);renderer.render(plain.scene,camera);
  };

  // ---------- up there ----------
  function toClimb(){
    S.at='climb';ride.room.halt();H.reset();night.stop();look.end();before(false);show(ride,false);show(climb,true);Object.setPrototypeOf(room,climb.room);const c=game.camera;c.fov=70;c.updateProjectionMatrix();if(climb.nav)for(const e of climb.nav.querySelectorAll('[data-begin]'))e.remove();
    Object.assign(p,{run:false,runArmed:false,slideAmt:0,crouchAmt:0,lean:0,flash:0});B.walk.u=world.u;climb.room.toCamp(0);Object.assign(J,{t:0,falls:0,to:null,dark:0,done:false,lit:true/* (no trial pictures of him from outside: they flashed up here) */});if(giant.frame&&giant.frame.done)giant.frame.done('ride',{t:S.t,falls:S.falls});/* (the frame's: his time and falls go on) */shaders.uniforms.handLight.value.set(1,1,1);
  }
  // (The climb begins out of the dark of its own: not after the leap.)
  const unseen=on=>{const e=climb.page.find(e=>e.id==='journeyVeil');if(e)e.style.visibility=on?'hidden':'';};
  function over(){
    unseen(false);    for(const k of Object.keys(own))delete room[k];for(const k of Object.keys(face))delete face[k];for(const e of ride.page)e.remove();const l=[],keep=new Set(Object.values(shaders.uniforms).map(u=>u.value));
    plain.scene.traverse(o=>{if(o.geometry)l.push(o.geometry);for(const m of [].concat(o.material||[])){l.push(m);for(const k in m.uniforms||{}){const t=m.uniforms[k].value;if(t&&t.isTexture&&!keep.has(t)){keep.add(t);l.push(t);}}}});l.push(look.pic);
    const some=()=>{for(let i=0;i<4&&l.length;i++)l.pop().dispose();if(l.length)requestAnimationFrame(some);else plain.scene.clear();};some();
  }
  // Before all else, in the big pixels of the hands: the dust in which one arrives. k: how much of it.
  const veil=(()=>{
    const u={k:{value:0},edge:{value:0},dim:{value:new THREE.Vector3(1,1,1)},colour:{value:new THREE.Vector3(...S.colour)},t:shaders.uniforms.t,tiles:shaders.uniforms.tiles,wide:{value:1}},q=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`uniform float k,t,wide,edge;uniform vec3 colour,dim;uniform sampler2D tiles;varying vec2 v;float n(vec2 q){return texture2D(tiles,q).r;}void main(){vec2 q=v*vec2(wide,1.);q*=1.-.35*k;float a=n(q*.10+vec2(.02,-.11)*t)*.55+n(q*.23+vec2(-.05,-.17)*t+.3)*.30+n(q*.61+vec2(.04,-.21)*t+.7)*.15,b=n(q*.17+vec2(-.03,-.14)*t+.5);
          float o=smoothstep(0.,.55,k*2.1-.55-.42*length(v)*(k-1.)*-1.-(1.-a)*1.1);vec3 c=colour*(.62+.75*smoothstep(.25,.75,a*.6+b*.4)+.10*v.y);// (From the leap: only at the rim: one has to see the wall and the blow.)
          if(edge>0.)o=smoothstep(.62,1.42,length(v)+.45*(a-.5))*k*(.55+.45*a);gl_FragColor=vec4(c*dim*o,o);}`}));
    m.frustumCulled=false;q.add(m);if(giant.warm&&typeof giantFast!=='undefined'&&giantFast.side())giant.warm.push([plain.scene,fight.camera],[q,fight.camera],hour.casts);/* AHEAD (full-room.js): what came into the plain since (the horse), this, and what the moon's shadows are worked out with: with all the others behind the bar */return {ahead(renderer,camera){renderer.compile(q,camera);},draw(renderer,camera){if(!(S.veil>.002))return;u.k.value=S.veil;u.edge.value=S.edge;u.wide.value=camera.aspect;u.dim.value.set(1,1,1).divide(shaders.uniforms.handLight.value);const was=renderer.autoClear;renderer.autoClear=false;renderer.render(q,camera);renderer.autoClear=was;}};
  })();

  // ---------- each key, each step, each picture ----------
  let vdt=0,clock=0,begun=false,rumble=new WeakSet();const r=()=>S.at==='climb'?climb.room:ride.room;
  const camera2=new THREE.Vector3();
  const own={
    key(code){
      if(S.at==='climb')return climb.room.key(code);if(code==='KeyM')return;if(health.dead||S.dust)return 'eat';
      if(code==='KeyT'){again();return 'eat';}if(code==='Minus'){S.camp=0;S.z=R.TOP;S.done.clear();S.t=0;again(0);return 'eat';}
      // (3, 2: the next stretch, the one before: to look at a place at once; after the last: up there.)
      if(code==='Item:next'){if(S.camp>=R.CAMPS.length-1){S.dust=1;S.u=0;S.edge=0;}else{S.camp++;S.z=R.TOP;again();}return 'eat';}if(code==='Item:before'){S.camp=max(0,S.camp-1);S.z=R.TOP;again();return 'eat';}
      if(/^(Key[BGK]|Bracket.*)$/.test(code))return 'eat';return ride.room.key(code);
    },
    body(dt){if(S.at==='ride'&&health.dead){fight.trigger(false);return true;}return r().body(dt);},hold(dt){if(S.at==='ride'&&health.dead)return;r().hold(dt);},drag(dt){const q=r();if(q.drag)q.drag(dt);},look(dx,dy){const q=r();if(q.look)q.look(dx,dy);},mouse(b,down){return r().mouse(b,down);},halt(){climb.room.halt();ride.room.halt();},
    update(dt){
      if(S.at==='climb'){climb.room.update(dt);if(S.sway<1){const a=ease(0,1,S.sway);S.sway=min(1,S.sway+dt/.17);p.yaw-=SWING*2*(ease(0,1,S.sway)-a);}if(S.dust===3){S.u+=dt;S.veil=(S.edge?.85:1)*(1-ease(0,1.1,S.u));if(S.u>1.1){S.dust=4;S.veil=0;over();}}return;}
      vdt+=dt;S.t+=dt;health.step(dt);S.lit=max(0,S.lit-dt);const h=H.h,on=H.rides;
      world.step(dt,{x:on?h.x:p.x,z:on?h.z:p.z,rides:on,v:h.v,yaw:h.yaw});ride.room.update(dt);if(!health.dead&&!H.state.leap)under(dt);
      // On foot never under the land, nor deeper in water than to the breast.
      if(!on&&!H.state.leap){const g=max(world.land(p.x,p.z),R.WATER-1.15);if(p.y<g-.25){p.y=g;p.vy=0;}}
      const x=on?h.x:p.x,z=on?h.z:p.z;S.z=max(S.z,z);while(S.camp<R.CAMPS.length-1&&z>R.CAMPS[S.camp+1]&&on)S.camp++;
      // One hears a wave before it is there.
      for(const q of world.waves){const d=hypot(x-q.x,z-q.z);if(d>q.r&&(d-q.r)/R.QUICK<1.5&&!rumble.has(q)){rumble.add(q);const v=R.high(d)/2.5;sound.wave(.25+.85*v);}else if(d<q.r&&!q.shook){q.shook=true;S.shake=max(S.shake,(H.h.air?.35:1)*1.5*R.high(d));}}
      {const q=H.state.leap;if(q)S.veil=.85*ease(.86,1,q.k);}if(S.dust===1&&S.edge){S.dust=2;toClimb();unseen(true);strike();S.dust=3;S.u=-.1;}
      else if(S.dust===1){S.u+=dt;S.veil=ease(0,.34,S.u);if(S.u>.34){S.veil=1;S.dust=2;S.u=0;toClimb();S.dust=3;S.u=-.35;}}
      // Wrong: one has been told, is near him or falls behind, and for 3 s comes no nearer to the light: then the line stands there for 4 s. (Who waits on his right for the foot to come down does right; who falls behind on a tired horse, too.)
      // (Once begun it stands its time, and changes only to the good news: no line for a blink.)
      if(S.near||world.near<520&&on)S.near+=dt;S.wrong=max(0,S.wrong-dt);if(!(on&&S.near>0&&S.near<4.5||S.wrong>0))S.word='';else if(!S.word||world.stands>.6)S.word=world.stands>.6?'To the small light on his right foot':'Stay beside him, on his right: his foot comes down';
      if(world.near<1000&&S.near>4.5&&on&&!H.state.leap){const f=world.feet[1],s=sin(f.a),c=cos(f.a),X=x-f.x,Z=z-f.z,out=Z*s-X*c,ahead=X*s+Z*c,d=hypot(x-world.lamp.x,z-world.lamp.z),waits=f.up&&out>0&&out<260&&abs(ahead)<330;const tired=world.near>520&&abs(horseRules.turn(Math.atan2(world.lamp.x-x,world.lamp.z-z)-h.yaw))<1;S.off=d>75&&!waits&&!tired&&d>S.was-dt*2?S.off+dt:max(0,S.off-dt*2);S.was=d;if(S.off>3){S.off=0;S.wrong=4;}}
      level0=line();plain.hints[0]=level0;
    },
    view(camera){
      const dt=min(.1,vdt);vdt=0;
      if(!begun){begun=true;climb.room.view(camera);show(climb,false);show(ride,true);before(true);for(const n of ride.names)page.classList.add(n);again(0);const c=/[?&]from=(\d+)/.exec(location.search);if(c){S.camp=min(R.CAMPS.length-1,+c[1]);S.done.add('call');again();}Object.setPrototypeOf(room,ride.room);}
      if(S.at==='climb'){climb.room.view(camera);return;}
      build();clock+=dt;ride.room.view(camera);if(dark)dark.show(health.t,S.lit/healthRules.LIGHT,true);
      S.shake*=exp(-dt*2.6);const k=S.shake*(H.state.leap?1-ease(.3,.8,H.state.leap.k):1),t=clock*31;camera.position.x+=sin(t)*k*.020;camera.position.y+=sin(t*1.27+1)*k*.036;camera.position.z+=sin(t*.83+2)*k*.020;camera.rotation.z+=sin(t*.71)*k*.0075;camera.rotation.x+=sin(t*.93+1)*k*.0075;
      // (Never under the ground.)
      const g=max(world.ground(camera.position.x,camera.position.z),R.WATER)+.45;if(camera.position.y<g)camera.position.y=g;
      const to=R.night(H.rides?H.h.z:p.z);S.k+=cl(to-S.k,-.022*dt,0);hour.set(S.k);world.horse=H;world.lampOn=ease(900,420,world.near)*(.55+.45*S.k);plain.outside.giant.at=PI-.42+PI;
      night.set(S.k,H.rides?min(1,H.h.v/40):0);if(dt)night.step(dt,p);look.view(camera,dt,world);
    },
    render(renderer,camera){veil.draw(renderer,camera);}};
  const room=Object.create(climb.room);
  return Object.assign(room,own,{ride:{S,world,horse:H,look,plain,giant,get aim(){return aim;},climb:climb.room,room:ride.room,again,health,event,get at(){return S.at;}},journey:J});
}
if(typeof module!=='undefined')module.exports={veteranPart};
