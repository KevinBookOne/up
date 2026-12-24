'use strict';
// PARACHUTE ROOM (?level=chute): a high round cave (worm-room.js: wormLevel) without creatures: you start on a ledge 21 m up; other
// ledges at three heights to steer to; every wall takes a pick. T: up there again at once. The parachute itself: chute.js.
function chuteLevel(){
  const {hypot,abs,sin,cos,PI}=Math,K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],WASD='<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>';
  // The ledges: f: bearing (0 north, 90 east), y: top, w: half width, d: how far out, h: how far below it starts to lean out. The first: where
  // you jump. PILLAR: here a buttress in the wall.
  const LIPS=[{f:0,y:21,w:2.3,d:2.2,h:3.2},{f:58,y:10.6,w:2.5,d:2.6,h:3},{f:-92,y:7.6,w:2.6,d:2.6,h:3},{f:172,y:3.6,w:2.7,d:2.6,h:2.6}];
  const level=wormLevel({VAULT:26.5,TOP:31,LIPS,PILLAR:{x:-6.9,z:6.3,r:.6},noise:20261225,remains:[['bones',-2.9,.5,-6.6],['jar',4.6,.4,-5.4],['pot',5.1,.4,-4.8],['bones',6.3,.5,3.2],['jug',-6.6,.4,1.4],['jar',1.2,3.9,6.9],['pot',-6.9,7.9,.9]]});
  const [ground,top,...rest]=level.LEDGES,LEDGES=[top,...rest,ground];top.pitch=-.5;
  const at=(f,y)=>{const w=level.wallAt(f,y+.5),a=f*PI/180;return {x:w.x-sin(a)*.7,y,z:w.z+cos(a)*.7,top:y+.55,whole:true};};
  return Object.assign(level,{name:'chute',title:'PARACHUTE ROOM',goal:'Jump, and steer to a ledge',note:'Test room: step off the ledge, the parachute opens by itself. T takes you up again.',
    kit:[],noCrystals:true,LAND:18,start:top,LEDGES,
    lamps:[[-24,23.2],[168,20.5],[100,18],[-60,16],[36,13],[180,13.5],[-112,10],[108,8.2],[-14,6.4],[192,6],[60,3]].map(q=>at(...q)),
    // (Soft light without a lantern: the sky's, down the middle, and some on each ledge.)
    lights:[[level.HOLE.x,22,level.HOLE.z,.9,.95,.85,17],[0,13,0,.72,.74,.65,16],[0,4.5,1,.6,.62,.52,14],...rest.map(q=>[q.x*.85,q.y+2.6,q.z*.85,.85,.72,.5,6.5])],
    // The last five are the arms' (climbRoom).
    hints:['Step off the edge: it opens by itself',WASD+' steer · <kbd>Space</kbd> fold it · at a wall: click to catch it','<kbd>T</kbd>: up again','',
      'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>3,ledgeAt:p=>p.ground?LEDGES.findIndex(q=>abs(p.y-q.y)<.5&&hypot(p.x-q.x,p.z-q.z)<2.2):-1,
    demo:(scene,p,fight)=>chutePlay(scene,p,fight,level)});
}

// ---------- the play: the climbing room's, with the parachute (chuteRoom, chute.js) ----------
function chutePlay(scene,p,fight,level){
  const base=remains(scene,p,fight,level,climbRoom(scene,p,fight,level)),room=chuteRoom(scene,p,fight,level,base),{chute}=room;
  // (0: up on a ledge, 1: it is open, 2: down on the ground.)
  level.part=()=>chute.open?1:!p.ground?3:p.y>5?0:2;
  const nav=document.querySelector('nav.climb');
  if(nav)nav.innerHTML='<span>A deep fall opens the parachute</span><span>Open: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> steer · <kbd>Space</kbd> fold it</span>'+nav.innerHTML.replace('Last ledge','Up to the first ledge');
  return teachRoom(p,fight,level,Object.assign(Object.create(room),{key(code){if(code==='KeyT'){room.key(code);base.go(0);return 'eat';}return room.key(code);}}),
    ()=>({near:{chute:()=>p.ground&&p.y>5},past:()=>chute.open?['chute']:[]}));
}
