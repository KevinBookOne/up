'use strict';
// WORM ROOM (?level=worm): one round old cave with a pillar, three ledges and a hole to the sky, for the worm that digs in
// the rock (worm.js: what it does; worm-art.js: how it looks; audio.worms: how it sounds).
// wormLevel: the room, pure but for its meshes (buildCaveScene, cave-room.js); wormRoom: the play, on top of climbRoom.
// o: another cave of this kind (spike-room.js, flower-room.js, diamond-room.js): VAULT, TOP, HOLE, LIPS, PILLAR, ROCKS, RAD, START (x, z), noise (its seed), remains, lamps
// ([bearing, height, how far out its wall is looked for]), more(y): more rock at that height: (x, z, a: as it is there) -> as it is then.
function wormLevel(o={}){
  const {abs,min,max,hypot,atan2,sin,cos,sqrt,PI}=Math,{smin,smax}=caveMath,noise=caveNoise(o.noise||20261227),deg=PI/180;
  // RAD: the walls from the middle; VAULT: how high; HOLE: open to the sky up to TOP (m).
  const RAD=o.RAD||8.6,VAULT=o.VAULT||9.2,TOP=o.TOP||13,HOLE=o.HOLE||{x:-1.5,z:-.4,r:2.1},EDGE=RAD+3,BOX={x0:-EDGE,x1:EDGE,y0:-2.4,y1:TOP+1,z0:-EDGE,z1:EDGE,cell:.2};
  const PILLAR=o.PILLAR||{x:3.5,z:-1.9,r:.85};
  // Ledges as the lips of the Climbing Room: f: bearing (0 north, 90 east), y: top, w: half width, d: how far out, h: how
  // far below the top it starts to lean out. None in the north: that wall is before you as you start.
  const LIPS=o.LIPS||[{f:98,y:3.2,w:2,d:1.6,h:2.6},{f:-84,y:4.6,w:2.2,d:1.9,h:3},{f:158,y:4.9,w:1.9,d:1.9,h:3.2}];
  const ROCKS=o.ROCKS||[[-4.6,.1,3.4,.75],[-3.9,-.1,4.2,.5],[5.9,.1,3.2,.8],[1.3,-.1,-6.3,.6],[-5.9,.1,-3.6,.65]];
  const turn=a=>a-2*PI*Math.round(a/(2*PI));
  for(const q of LIPS){const a=q.f*deg;Object.assign(q,{a,ux:sin(a),uz:-cos(a),cx:0,cz:0});}
  // The rock at height y, as a function of x and z (metres to rock, roughly; positive in the open).
  function layer(y){
    const lips=LIPS.filter(q=>y>q.y-q.h-1&&y<q.y+1.2),flare=.9*min(1.2,max(0,abs(y-4.6)-2.3)/2.4)**2,more=o.more&&o.more(y);
    return (x,z)=>{
      const r=hypot(x,z),f=r>1?atan2(x,-z):0;if(r>RAD+3)return RAD+1.4-r;
      let base=RAD-r+min(1,max(0,r-1))*(.5*sin(2*f+y*.24+.6)+.34*sin(3*f-y*.36)+.2*sin(5*f+y*.2+1.3));
      const near=1-abs(base)/2.6;if(near>0)base+=min(1,near*1.6)*(noise(x*.34,y*.34,z*.34)*.5+noise(x*.85+9,y*.7,z*.85)*.16);
      let a=base*.92;
      if(base>-1.2)for(const q of lips){
        const t=turn(f-q.a);if(base>q.d*1.2+1||abs(t)>1.4||abs(t)*r>q.w*1.3+1)continue;
        const s=abs(r*sin(t))/(q.w*(1+.16*noise(x*.7,q.y,z*.7))),cap=s<1?1-s*s*s:0,k=max(0,min(1,(y-q.y+q.h)/q.h)),out=q.d*cap*k*(1+.14*noise(x*.9,y*.9+q.y,z*.9));
        a=smin(a,smax((base-out)*.86,y-q.y-.07*noise(x*1.1,q.y,z*1.1),.16),.12);
      }
      // The vault, broken open to the sky.
      if(y>4){
        a=smin(a,(VAULT-y+.55*noise(x*.32,2,z*.32)+.16*noise(x*.9,y*.6,z*.9))*.94,3.4);
        if(y>VAULT-2.6&&r<HOLE.r+4)a=smax(a,min(HOLE.r-hypot(x-HOLE.x,z-HOLE.z)+.35*noise(x*.6,y*.35,z*.6)+.1*noise(x*1.7,y*1.7,z*1.7),y-VAULT+2.4)*.92,.5);
      }
      {const q=PILLAR,d=hypot(x-q.x-.3*sin(y*.45),z-q.z-.3*cos(y*.38))-q.r-flare;if(d<2.4)a=smin(a,(d+.26*noise(x*.6,y*.45,z*.6)+.08*noise(x*1.4,y*1.4,z*1.4))*.86,.7);}
      if(y<3){
        a=smin(a,(y-.13*noise(x*.4,0,z*.4)-.05*noise(x*1.1,0,z*1.1)-.6*max(0,(r-RAD+2.2)/2.1)**2)*.96,.6);
        for(const [bx,by,bz,br] of ROCKS)a=smin(a,(hypot(x-bx,(y-by)*1.15,z-bz)-br*(1+.2*noise(x*1.5,y*1.5,z*1.5)))*.85,.14);
      }
      return more?more(x,z,a):a;
    };
  }
  const field=caveField(layer,BOX),F=field.at,kit=caveKit(F,{top:VAULT+.6,bottom:-1.6}),M=kit.movement;
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  // The wall at a bearing and height, seen from the middle (past the pillar): {x,y,z, n}.
  function wallAt(f,y,out=5.4){
    const a=f*deg,ux=sin(a),uz=-cos(a);let t=out,d;while((d=F(ux*t,y,uz*t))>.002&&t<RAD+2.4)t+=max(.004,d*.7);
    while(F(ux*t,y,uz*t)<0&&t>1)t-=.02;
    return {x:ux*t,y,z:uz*t,n:normal(ux*t,y,uz*t)};
  }
  // The middle of a ledge's standing room, facing the cave.
  function stand(q){
    let a=0,b=0;
    for(let r=RAD+1.2;r>RAD-q.d-1.4;r-=.04){const x=q.ux*r,z=q.uz*r,y=kit.floorAt(x,z,q.y+.1);if(abs(y-q.y)<.3&&!kit.insideBody(x,y,z,1.8,kit.R)){if(!a)a=r;b=r;}else if(a)break;}
    const r=(a+b)/2,x=q.ux*r,z=q.uz*r;return {x,z,y:kit.floorAt(x,z,q.y+.1),yaw:-q.a+PI,pitch:-.15,room:a-b};
  }
  // (From the start the north wall is 11 m off: the worm in it has not noticed you yet.)
  const START={x:0,z:3.2,yaw:0,pitch:.1,y:0,...o.START};START.y=kit.floorAt(START.x,START.z,1.5);
  const LEDGES=[START,...LIPS.map(stand)];
  const lamps=(o.lamps||[[-31,3],[27,3.3],[66,5.4],[122,3],[180,3.4],[-142,3.1],[-88,6.6],[-60,3.2]]).map(([f,y,out])=>{const w=wallAt(f,y+.5,out),a=f*deg;return {x:w.x-sin(a)*.7,y,z:w.z+cos(a)*.7,top:y+.55,whole:true};});
  // Where a worm may come from: far walls all round (the first: before you as you start), a little over the floor.
  const spots=[0,-40,40,80,-80,120,-120,160,-160].map((f,i)=>{const w=wallAt(f,i?1.8+i%3*.6:2.4);return [w.x,w.y,w.z];});
  let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'];
  const level={
    name:'worm',title:'WORM ROOM',goal:'Kill the worm',note:'Test room: a worm digs in the rock. Any hit kills it once it is out; a bomb gets it in the rock too. It does you no harm yet.',
    live:false,bloomLuma:true,kit:['crystal'],egg:null,start:START,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,
    LAND:7,TOP,VAULT,HOLE,PILLAR,RAD,BOX,LIPS,LEDGES,LEANS:-.3,field,rock:F,F,centre:()=>[0,0],wallAt,normal,lamps,spots,rand,crystals:Infinity,
    // (Soft light without a lantern: the sky's, and some for the south.)
    lights:[[HOLE.x,7.2,HOLE.z,.55,.6,.54,15],[1.5,4.4,4.6,.4,.36,.3,13]],
    flash:true,bombs:Infinity,clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],jarTint:()=>[1,1,1],surface:(q,n)=>({kind:'stone',tile:-1,lean:n.y<-.3}),
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(0,kit.floorAt(x,z,1)),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // The worm's own hints (wormRoom); the last five are the arms' (climbRoom), before them the bomb's.
    hints:['It digs around in the rock: see its trail, hear where it is','It comes straight for you!','The rock swells: here it comes…','NOW! Strike it or shoot it','Dead. A new one comes · <kbd>G</kbd> one more at once',
      'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on',
      '<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:p=>p.ground?LEDGES.findIndex(q=>abs(p.y-q.y)<.5&&hypot(p.x-q.x,p.z-q.z)<1.7):-1,
    demo:(scene,p,fight)=>wormTeach(p,fight,level,wormRoom(scene,p,fight,level)),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,uniforms)=>buildCaveScene(scene,uniforms,level),
  };
  // Skeletons and jars on the ground, none with a crystal: here they never run out.
  if(typeof remainsSpots!=='undefined')remainsSpots(level,(o.remains||[['bones',-6.7,.5,1.6],['bones',4.6,.5,-6.4],['jar',2.6,.4,7.4],['pot',3.2,.4,7],['jug',2.1,.4,7.7],['shards',-2.9,.4,6.6],['jar',-6.6,.5,-3.1],['pot',7.4,3.4,1.2],['jug',-7.6,4.8,-1.1]]).map(q=>[...q,{gem:0}]));
  return level;
}

// ---------- the play (game.js: body, hold, mouse, key, look, view, update, halt) ----------
// climbRoom does the picks, the handgun and the hints' line, remains the skeletons and jars; this adds the worms (wormPack), their
// drawing (wormArt), their sounds (audio.worms), the bubble, and what a bite does here: a jolt and a red edge, no harm.
function wormRoom(scene,p,fight,level){
  const V=THREE.Vector3,{sin,cos,min,max,round}=Math,K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'];
  const at=new V(),crystal=()=>typeof game!=='undefined'&&game?game.crystal:null,eyeY=()=>p.y+(p.eye||1.68);
  const pack=wormPack({F:level.F,box:level.BOX,top:level.VAULT,spots:level.spots});
  // Bombs (bombRoom): here they blow no rock away; what they kill is the worm, in the rock too.
  const B=level.hints.length-5;level.hints.splice(B,0,...K.flatMap(k=>[k+': light the bomb · it goes off after 3 s · <kbd>B</kbd>: put it away',k+': throw it near the worm, or where it digs']),'Get clear! The blast throws you, but does not hurt you');
  Object.assign(level,{hint:0,WAVE:0,blast:()=>({box:null,pieces:[],props:[],lamps:[]}),drop:()=>[],restore(){},follow(){},kill:()=>[],blown:at=>{pack.blast(at);},base:(...a)=>remains(...a,climbRoom(...a))});
  const room=bombRoom(scene,p,fight,level),climb=room.climb;
  // What the picks and the handgun meet. p: where it bleeds, a little before it: it comes at you.
  level.foes={
    rayHit(o,d){const h=pack.rayHit(o,d);if(h)h.p=new V(...o).addScaledVector(at.set(...d),max(.3,h.dist-.35));return h;},
    shoot(h){const kill=pack.strike(h)==='kill';if(kill)fight.spark(h.p,'flesh',34);return kill;}};
  const art=wormArt(scene,level.look,pack);
  const ears=typeof audio!=='undefined'&&audio.worms?audio.worms():null;

  // ---------- the hints ----------
  // dead: s this line still stays. A worm's line goes before the handgun's (urgent, climb-room.js).
  let dead=0;const DIGS=0,COMES=1,WAIT=2,NOW=3,DEAD=4;
  const comes=level.hints[COMES];
  level.part=()=>{
    let i=DIGS;level.hints[COMES]=env.bubble?'It does not leap at you in the bubble: it goes round you':comes;
    for(const w of pack.list){
      const k=w.st==='leap'||w.st==='dive'&&w.air?NOW:w.st==='swell'?WAIT:w.st==='hunt'?COMES:DIGS;
      if(k>i)i=k;
    }
    return level.hint>0&&level.hint<6?B+level.hint-1:i>=WAIT?i:dead>0?DEAD:i;
  };
  level.urgent=()=>level.part()>DIGS;
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span>The worm: any hit as it jumps out · or step aside · a bomb: in the rock too</span><span><kbd>G</kbd> One more worm (three at most)</span><span><kbd>Q</kbd> Bubble: it does not leap at you in there</span>');

  // ---------- the bite: the screen's edge goes dark red for a moment ----------
  const BITE=.3,edge=document.createElement('div');edge.id='wormBite';
  edge.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,transparent 42%,#4a0406d0 88%,#2a0203f0)';document.body.appendChild(edge);
  let bitten=0,shown=0;

  // ---------- the bubble (Q), as climbFoes puts it ----------
  function clearOf(q){for(let i=0;i<4;i++){const d=level.F(...q);if(d>=.36)break;const n=level.normal(...q,.12);for(let j=0;j<3;j++)q[j]+=n[j]*(.37-d);}return q;}
  function bubble(){
    const c=crystal();if(!c)return;
    const was=c.state.deployed;c.click(true);const b=c.state.bubble;if(!b||c.state.deployed===was)return;
    if(climb.active&&!climb.state.footed){const n=climb.state.n||{x:0,z:1},s=cos(p.yaw)*n.z+sin(p.yaw)*n.x>=0?1:-1;b.c=crystalRules.onWall(p,n,s);}
    clearOf(b.c);
  }
  addEventListener('crystal-shock',e=>pack.shock(e.detail.c));

  // ---------- step, keys ----------
  const env={at:[0,0,0],eye:[0,0,0],yaw:0,pitch:0,v:[0,0,0],y:0,hang:null,run:false,noise:1e9,bubble:null},wall=[0,0,1];let shots=0;
  function look(dt){
    const s=climb.state,q=crystal()&&crystal().bubble,v=climb.active?s.v:null,n=climb.active&&!s.footed&&s.n;
    env.at[0]=env.eye[0]=p.x;env.at[1]=p.y+.95;env.eye[1]=eyeY();env.at[2]=env.eye[2]=p.z;env.y=p.y;env.yaw=p.yaw;env.pitch=p.pitch;
    env.v[0]=v?v.x:p.vx;env.v[1]=v?v.y:p.vy;env.v[2]=v?v.z:p.vz;
    if(n){wall[0]=n.x;wall[2]=n.z;}env.hang=n?wall:null;env.run=!!p.sprint&&!!p.ground;env.bubble=q||null;
    if(s.gun.shots!==shots){env.noise=s.gun.shots>shots?0:1e9;shots=s.gun.shots;}else env.noise+=dt;
    return env;
  }
  // Every reset of the game resets the crystal, and with it this.
  // (home: the first one keeps to the wall before you while it digs its first trail; from here on it goes all over the room.)
  function reset(){
    pack.reset();for(const w of pack.list)w.home=null;art.reset();if(ears)ears.hush();dead=bitten=0;shots=climb.state.gun.shots;env.noise=1e9;
  }
  let hooked=false,vdt=0;
  function hook(){const c=crystal();if(hooked||!c)return;hooked=true;const r=c.reset;c.reset=()=>{r();reset();};c.reset();}
  function heard(){
    for(const e of pack.events.splice(0)){
      if(e.type==='burst'){popFoe({at:e.line[0],line:e.line,size:1.15,skin:wormSkin[e.kind]});continue;}
      if(e.type==='die')swellFoe({at:e.at,size:2,until:wormRules.DIE});
      const a=e.at||e.w.at,x=a[0]-p.x,y=a[1]-p.y-.95,z=a[2]-p.z;
      if(ears&&e.type!=='lose'&&e.type!=='gone')ears.say(e.type,x,y,z,p.yaw);
      if(e.type==='die')dead=3;
      else if(e.type==='bite'){bitten=BITE;room.shake.k=max(room.shake.k,2.2);}
    }
  }
  function update(dt){
    hook();vdt+=dt;pack.update(dt,look(dt));heard();
    dead=max(0,dead-dt);bitten=max(0,bitten-dt);
    if(ears){for(const w of pack.list)if(w.st==='dig'||w.st==='hunt'||w.st==='swell'||w.st==='dive'&&!w.air&&!(w.stun>0))ears.dig(w.id,w.at[0]-p.x,w.at[1]-p.y-.95,w.at[2]-p.z,p.yaw,w.v,w.st==='hunt');ears.hear(dt);}
    room.update(dt);
  }
  function key(code){
    if(code==='KeyQ'){bubble();return 'eat';}
    if(code==='KeyG'){pack.call();return 'eat';}
    return room.key(code);
  }
  return Object.assign(Object.create(room),{update,key,pack,art,env,ears,
    halt(){room.halt();if(ears)ears.hush();},
    view(camera){
      room.view(camera);art.view(camera,min(.1,vdt));vdt=0;
      const k=round(20*min(1,bitten/BITE*1.4))/20;if(k!==shown)edge.style.opacity=shown=k;
    }});
}
// What the room teaches (teach.js): while one digs near you; as soon as it comes for you the hint line says what to do.
function wormTeach(p,fight,level,room){
  const near=w=>Math.hypot(w.at[0]-p.x,w.at[1]-p.y-1,w.at[2]-p.z)<tutorialRules.NEAR.worm;
  return teachRoom(p,fight,level,room,()=>({near:{worm:()=>!level.urgent()&&room.pack.list.some(near)},past:()=>level.urgent()?['worm']:[]}));
}
