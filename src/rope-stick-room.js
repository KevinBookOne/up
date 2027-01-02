'use strict';
// ROPE STICK (?level=rope): the swinging place of the tutorial (tutorial-swing.js) by itself, to learn the stick with a rope
// (rope-stick.js): START closed behind you, sticks without end, the wall's flat top the end.
// ropeStickLevel: the place as a level (pure but for buildScene); ropeStickRoom: the stick's play, on top of any room that climbs.
function ropeStickLevel(){
  const {abs,hypot,PI}=Math;
  const S=swingPart({alone:true,box:{z0:-72.25,z1:-9.25,cell:.25},noise:caveNoise(20261226)}),B={...S.box,z0:-72.25,z1:-9.25,cell:.25};
  const field=caveField(S.layer,B),F=field.at,kit=caveKit(F,{top:60,bottom:-1.5}),M=kit.movement;
  const LEDGES=S.places.map(q=>({...q,y:kit.floorAt(q.x,q.z,q.y)})),LEANS=-.3;
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'rope',title:'ROPE STICK',goal:'Swing over, climb the wall',note:'Test room: throw the stick at the hanging rock, step off, swing. Sticks without end.',
    live:false,bloomLuma:true,kit:['crystal'],egg:null,start:LEDGES[0],SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,
    TOP:60,LAND:S.Y[3],BOX:B,LEDGES,LEANS,swing:S,field,F,surface:(q,n)=>({kind:'stone',tile:-1,lean:n.y<LEANS}),
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],jarTint:()=>[1,1,1],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>Math.max(0,kit.floorAt(x,z,40)),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // The last five are the arms' (climb-room.js); the place's own come before them (swingPart's play).
    hints:['','Left arm at full reach: click <kbd>LMB</kbd> to let go','Right arm at full reach: click <kbd>RMB</kbd> to let go','As far as you reach: grip further on',
      '<kbd>F</kbd> shoot · <kbd>LMB</kbd> pickaxe back','<kbd>F</kbd> shoot · <kbd>RMB</kbd> pickaxe back'],
    part:()=>0,ledgeAt:S.standsOn,
    demo:(scene,p,fight)=>ropeStickTeach(p,fight,level,S.play(scene,p,fight,level,climbRoom)),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,shared)=>buildSwingScene(scene,shared,level),
  };
  return level;
}
// Its meshes: the cave's stone (cave-room.js) on this rock, in the place's own light (swingPart's build).
function buildSwingScene(scene,shared,level){
  const {hypot}=Math,f=level.field,rock=f.at,group=new THREE.Group();scene.add(group);
  let seed=5150;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const normal=(x,y,z,e=.1)=>{const a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];};
  // (TOP: so low that no corner looks for the cave's daylight; lights: places for the soft light; wallAt: where vines would hang.)
  const q={field:f,rock,normal,rand,space:level.space,map:level.map,centre:()=>[0,0],before:rock,carver:{},blast(){},restore(){},cuts:[],changes:[],
    TOP:1,LAND:1,RAD:1,LIPS:[],pieces:[],tiles:[],beams:[],ropes:[],jars:[],lamps:[],lights:Array.from({length:13},()=>[0,-500,0,0,0,0,.001]),wallAt:(a,y)=>({x:0,y:12,z:-69,n:[0,1,0]})};
  buildCaveScene(group,shared,q);
  level.look=q.look;level.swing.build(group,shared,q);
  level.sceneStats={chunks:q.mesh.chunks.filter(c=>c.mesh).length};
}

// ---------- the play (game.js: body, hold, mouse, key, look, view, update, halt) ----------
// The rope stick on top of any room that climbs. base: that room's play (climbRoom, climbFoes, bombRoom..); level: also needs F (its
// rock), look (its stone look), surface, rayHit, settle, space; may give sticks (how many; none: stickRules.STOCK; ENDLESS: no end)
// and hung (sticks there from the start). It adds its own hints before the last five.
function ropeStickRoom(scene,p,fight,level,base){
  const R=stickRules,{min,max,hypot}=Math,play=(name,...a)=>{if(typeof audio!=='undefined'&&audio[name])audio[name](...a);};
  const parts=level.hints.length-5,room=(base||climbRoom)(scene,p,fight,level),climb=room.climb,at=new THREE.Vector3(),near=q=>1/(1+hypot(q.x-p.x,q.y-p.y-1,q.z-p.z)*.1);
  const events=[];let clock=0,loose=9;
  const pouch=stickPouch(p,{stock:typeof ENDLESS!=='undefined'&&ENDLESS?Infinity:level.sticks,F:level.F,space:level.space,rayHit:level.rayHit,settle:level.settle,surface:level.surface,tiles:level.tiles,
    climb,hung:level.hung,wind:()=>level.wind,tow:()=>level.tow/* BIRD */,foes:()=>level.foes,keys:()=>typeof game!=='undefined'&&game?game.keys:null,on,ride:level.ride&&level.ride.S,sways:level.ride&&(()=>swingRules.sways(level.ride.S(),level.ride.tug())),part:level.ride&&level.ride.part/* SWING */}),S=pouch.state,art=stickView(scene,fight.layer,p,pouch,level.look);if(level.warm&&giantFast.side())level.warm.push([art.line(),fight.camera]);/* LIGHT: the rope's shader is made behind the bar, too: at the first old rope that picture took 30 ms more (Firefox: as before) */
  function on(e,d){
    events.push(e);if(events.length>300)events.shift();const fx=room.chips||room.fx,shake=room.shake;
    if(e==='out'||e==='away')play('stickTake');
    else if(e==='none')play('click');
    else if(e==='ring')play('stickHit',near(d.at)*.6);// BIRD
    else if(e==='throw'){play('stickThrow');art.throwing();}
    else if(e==='stick'){play('stickHit',near(d.at));if(fx){fx.chips(d.at,d.n,12);fx.dust(d.at,d.n,5);}}
    else if(e==='bounce'){play('climbBounce');fight.spark(at.copy(d.at).addScaledVector(d.n,.05),'rock',16);}
    else if(e==='knock')play('stickKnock',near(d.at)*min(1,d.v/7));
    else if(e==='crack')play('climbCrumble',0);
    else if(e==='pickup')play('ropePickup');
    else if(e==='grab')play('ropeGrab');
    else if(e==='feet'){play('ropeBump',min(.55,d.v/16));flow.feet(d.v);if(fx)fx.dust({x:p.x-d.n[0]*d.d*.9,y:p.y+.35,z:p.z-d.n[2]*d.d*.9},{x:d.n[0],y:0,z:d.n[2]},min(7,2+d.v*.5|0));}// SWING: on your feet at the wall
    else if(e==='off'){if(!level.ride/* SWING: (no sound as you fly off) */)play('ropeLetGo');if(d.why==='jump')loose=0;}
    else if(e==='bump'){play('ropeBump',min(1,d.v/9));shake.k=max(shake.k,min(1.2,d.v*.12));}
  }
  // SWING: he moves, and your rope with him (level.ride: swing.js).
  const flow=pouch.flow=level.ride?swingLook(scene,p,pouch,level,{fx:()=>room.chips||room.fx,say:play}):null;
  // ---------- hints ----------
  const own=level.hints.length-5,part=level.part,BUTTON=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'];
  level.hints.splice(own,0,'','','<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> swing · <kbd>Shift</kbd> up · <kbd>Ctrl</kbd> down · <kbd>Space</kbd> let go','<kbd>E</kbd> next rope · or catch the rock with a click','<kbd>Space</kbd> off the wall, onto the rope');
  const HANGS=level.hints[own+2],MOVES={forward:'FORWARD: he leaves you behind. As he stops: <kbd>W</kbd>, then <kbd>Space</kbd>: you fly on',up:'UP: you are heavy. As he stops you are light: <kbd>Space</kbd>',down:'DOWN: you float. <kbd>Space</kbd>: up you fly'};
  level.part=q=>{
    const i=part(q);if(i>=parts)return i;// (a creature's comes first)
    if(S.hand>=0&&!S.fly){level.hints[own]=BUTTON[S.hand]+' throw · green holds, red does not · <kbd>X</kbd> away';return own;}
    if(pouch.swinging){if(level.ride){const q=level.ride.tell();level.hints[own+2]=q&&MOVES[q.name]||HANGS;}return own+2;}// SWING: what he does now, and what it is good for
    if(S.rope&&climb.active)return own+4;
    if(S.rope&&S.rope.hand>=0){level.hints[own+1]='Step off to swing · '+BUTTON[S.rope.hand]+' let go';return own+1;}
    if(loose<2.5&&!q.ground&&!climb.active)return own+3;
    return i;
  };
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>X</kbd> Rope stick: in hand / away · its hand\'s button throws it</span><span><kbd>E</kbd> Take a hanging rope</span><span>On the rope: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> swing · <kbd>Shift</kbd> up · <kbd>Ctrl</kbd> down · <kbd>Space</kbd> let go</span>');
  level.noCrystals=!(level.clusters||[]).length;

  // ---------- keys, mouse, steps ----------
  function key(code){
    if(code==='KeyX'){pouch.key();return 'eat';}
    if(code==='KeyE'&&pouch.take())return 'eat';
    if(code==='Digit1'){if(!pouch.away()&&S.rope&&!S.rope.swing&&p.ground&&climb.state.gun.hand<0)pouch.letGo('click');}// (a handgun goes first)
    else if(code==='Space'){if(pouch.jump())return 'eat';}
    else if((code==='ShiftLeft'||code==='ShiftRight')&&S.rope)return 'eat';
    else if(code==='Minus'){pouch.reset();loose=9;}
    else if(code==='KeyT'||code==='BracketLeft'||code==='BracketRight')pouch.drop();
    return room.key(code);
  }
  function mouse(button,down){
    const i=button===0?0:button===2?1:-1;
    if(down&&i>=0&&pouch.press(i))return true;
    return room.mouse(button,down);
  }
  function body(dt){const b=room.body(dt);return pouch.body()||b;}
  function hold(dt){if(climb.active)room.hold(dt);else pouch.hold(dt);}
  function update(dt){clock+=dt;loose+=dt;pouch.after(dt);if(flow)flow.step(dt);room.update(dt);}
  let then=performance.now();
  function view(camera){
    const now=performance.now(),dt=min(.1,(now-then)/1000);then=now;
    room.view(camera);if(flow)flow.view(camera,dt);art.view(camera,clock,dt);if(level.nearFirst)level.nearFirst(p);
    const v=hypot(p.vx,p.vy,p.vz);play('wind',pouch.swinging||!level.ride/* SWING: none as you fly off */&&p.fling&&!p.ground?max(0,min(1,(v-4)/13)):0,min(1,v/18));
  }
  return Object.assign(Object.create(room),{key,mouse,body,hold,update,view,halt(){room.halt();play('wind',0);},sticks:pouch,stickArt:art,stickEvents:events});
}
// What the room teaches (teach.js).
function ropeStickTeach(p,fight,level,room){
  const Q=room.sticks;
  return teachRoom(p,fight,level,room,()=>({near:{stick:()=>Q.state.hand<0&&level.swing.near.stick(),swing:()=>Q.swinging},past:()=>[...Q.state.hand<0?[]:['stick'],...Q.swinging?[]:['swing']]}));
}
