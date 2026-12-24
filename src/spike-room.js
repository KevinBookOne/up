'use strict';
// SPIKE ROOM (?level=spikes): the walls that stab (spikes.js, spikes-art.js) in a round cave as the worm's (worm-room.js: wormLevel), higher:
// before you the four looks side by side, on your right a climb between many of them up to a ledge; three creatures sleep over there.
function spikeLevel(){
  const R=spikeRules,L=R.LOOKS,K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],{hypot,abs}=Math;
  // The ledges: f: bearing (0 north, 90 east), y: top, w: half width, d: how far out, h: how far below it starts to lean out.
  const LIPS=[{f:0,y:5.2,w:3.6,d:1.25,h:3},{f:90,y:7.6,w:2.3,d:1.7,h:1.7},{f:-84,y:4.4,w:2.2,d:1.9,h:3}];
  const level=wormLevel({VAULT:11.6,TOP:15,LIPS,PILLAR:{x:-3.6,z:1.2,r:.8},noise:20261224,remains:[['bones',-6.7,.5,3.6],['bones',4.6,.5,6.4],['jar',2.6,.4,7.4],['pot',3.2,.4,7],['jug',-2.1,.4,7.6]]});
  // On the wall before you one of each; the climb: rows with a way through, never the same look side by side.
  const ROW=[[-37,2.3],[-13,2.2],[12,2.3],[36,2.2]].map(([f,y],i)=>({f,y,look:L[i]}));
  const WAY=[[80,1.7],[100,1.8],[90,3.35],[71,3.5],[110,3.4],[79.5,5],[101,5.05]].map(([f,y],i)=>({f,y,look:L[(i*3+1)%4],size:.92}));
  spikePatches(level,[...ROW,...WAY]);
  const at=(f,y)=>{const w=level.wallAt(f,y);return {x:w.x,y:w.y,z:w.z,n:w.n,f,gone:false,guard:-1};};
  return Object.assign(level,{name:'spikes',title:'SPIKE ROOM',goal:'Get up without a scratch',note:'Test room: four walls that stab. It rattles, then the spikes come out. They throw you off, but cost no health here.',
    clusters:[],sleepers:[at(140,5.6),at(122,6.2),at(92,6.3)],crawl:level.rock,barred:()=>false,
    // The last five are the arms' (climbRoom), before them climbFoes puts its own.
    hints:['Grip one of the four: it rattles, then it stabs','It rattles! Move on, or let go','Stabbed: click at the wall to catch it','Now up between them, to the ledge on the right · <kbd>G</kbd>: creatures',
      'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on',
      '<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:p=>p.ground?level.LEDGES.findIndex(q=>abs(p.y-q.y)<.5&&hypot(p.x-q.x,p.z-q.z)<1.9):-1,
    demo:(scene,p,fight)=>spikeTeach(p,fight,level,spikeRoom(scene,p,fight,level))});
}

// ---------- the play: the climbing room's with its creatures (climbFoes), and the walls ----------
function spikeRoom(scene,p,fight,level){
  let near=0,stabbed=0;
  // (0: grip one, 1: it rattles, 2: stabbed, 3: the way up.)
  level.part=()=>stabbed>0?2:level.spikes.some(q=>q.state==='rattle'&&spikeRules.meets(q,p,true))?1:p.x>3&&p.z>-5?3:0;
  level.urgent=()=>level.part()===1||level.part()===2;
  const room=climbFoes(scene,p,fight,level),{climb,pack,shake,fx}=room;
  const walls=level.stabs=spikeWalls(scene,p,fight,level,{pack,fx,jolt:k=>{shake.k=Math.max(shake.k,k);}}),on=walls.on;
  walls.on=(e,d)=>{if(e==='stabbed')stabbed=2;on(e,d);};
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span>Buds, holes, burrs, canes: spikes behind them · a shot wakes them from afar</span><span><kbd>G</kbd> The creatures, awake</span>');
  // G: all three from their places, awake.
  function call(){pack.reset();for(const c of pack.list){c.st='aggro';c.t=0;}}
  return Object.assign(Object.create(room),{walls,
    key(code){if(code==='KeyG'){call();return 'eat';}return room.key(code);},
    update(dt){stabbed=Math.max(0,stabbed-dt);walls.update(dt);room.update(dt);},
    view(camera){room.view(camera);walls.view();}});
}
// What the room teaches (teach.js): the wall, near and in view; the creatures.
function spikeTeach(p,fight,level,room){
  return teachRoom(p,fight,level,room,seen=>({near:{spikes:()=>seen('spikes',level.spikes.map(q=>q.c.map((v,i)=>v+q.N[i]*.25)))},past:()=>room.cover.onYou()?['creature']:[]}));
}
