'use strict';
// DIAMOND ROOM (?level=diamond): the big diamond (diamond.js, diamond-art.js, diamond-foes.js, diamond-sound.js) in a round cave as the worm's
// (worm-room.js: wormLevel), wider and darker: its five looks in a wide arc before you, a pillar and rocks to run round, a ledge to rest on; on the far side
// the white plate that takes a diamond as a safe room will. All else is as in the other test rooms: picks, handgun, bombs, the turret, endless; nothing hurts.
function diamondLevel(){
  const {hypot,abs,min,max}=Math,K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],RAD=12.4,START={x:0,z:7.4,pitch:-.16};
  // The stones, left to right; no rock and nothing lies near them.
  const SPOTS=[[-7.4,.3],[-4.1,-3.3],[.1,-4.6],[4.3,-3.3],[7.5,.3]],PLATE={x:-.3,z:-9.3};
  // (The ground is even under the plate.)
  const even=y=>(x,z,a)=>{const r=hypot(x-PLATE.x,z-PLATE.z);if(y>1||r>2.4)return a;const k=min(1,max(0,(2.3-r)/.8));return a+(y+.02-a)*k*k*(3-2*k);};
  const level=wormLevel({RAD,START,more:even,HOLE:{x:-1.2,z:1.4,r:1.2},LIPS:[{f:112,y:3.4,w:2.4,d:1.9,h:2.8}],PILLAR:{x:4.6,z:-7.2,r:.75},ROCKS:[[-3.9,.05,1.7,.62],[-3.2,-.1,2.2,.42],[-8.6,.1,-5.9,.8],[8.4,-.1,-5.2,.65],[-9.2,.1,4.4,.7],[2.9,-.1,9.6,.6]],noise:20261231,
    lamps:[[-38,3.2],[34,3.3],[86,3.2],[-92,3.3],[-146,3.1],[152,3.2],[112,6.4,9]],
    remains:[['bones',-9.4,.5,2.2],['bones',9.6,.4,3.1],['jar',-6.3,.4,8],['pot',-6.9,.4,7.5],['jug',6.1,.4,8.4],['shards',5.5,.4,8.9],['jar',5.6,.4,-9.2],['pot',6.2,.4,-8.8]]});
  Object.assign(level,{dim:.95,lights:[[level.HOLE.x,7.2,level.HOLE.z,.42,.46,.44,13],[0,5,-1,.36,.36,.33,17]]});
  diamondPlant(level,SPOTS.map(([x,z],i)=>({x,z,look:diamondRules.LOOKS[i],way:Math.atan2(START.x-x,START.z-z)})));
  const plate=diamondGoal(level,PLATE);plate.light=level.lamps.length+level.lights.length;level.lights.push([0,-500,0,0,0,0,.001]);
  // (Two places more for the turret's lights: the last.)
  level.lights.push(...[0,1].map(()=>[0,-500,0,0,0,0,.001]));
  return Object.assign(level,{name:'diamond',title:'DIAMOND ROOM',goal:'Pull a diamond out',note:'Test room: five big diamonds, each a plug in a hole full of creatures. Nothing hurts you, nothing runs out.',kit:['crystal','turret'],
    clear:(x,y,z)=>!level.diamonds.some(q=>hypot(x-q.x,z-q.z)<1.25)&&hypot(x-plate.x,z-plate.z)>plate.r+.35,
    clusters:[],sleepers:[],crawl:level.rock,barred:()=>false,ledgeAt:p=>p.ground?level.LEDGES.findIndex(q=>abs(p.y-q.y)<.5&&hypot(p.x-q.x,p.z-q.z)<1.9):-1,
    // The last five are the arms' (climbRoom), before them bombRoom's and climbFoes'.
    hints:['Five big diamonds: go to one','Hold <kbd>E</kbd>: pull it out','Keep holding <kbd>E</kbd>!','Both hands full: <kbd>E</kbd> puts it down · then fight','Creatures! <kbd>E</kbd>: put it down, then fight','<kbd>2</kbd> revolver · <kbd>B</kbd> bomb · <kbd>3</kbd> turret · keep moving','The big one: shoot its legs off, or its middle','The hole is empty: bring the diamond to the white plate','<kbd>E</kbd>: put it down on the plate','5 crystals','No room for it here: turn round','<kbd>E</kbd>: lift it',
      'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on',
      '<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    demo:(scene,p,fight)=>diamondTeach(p,fight,level,diamondRoom(scene,p,fight,level))});
}

// ---------- the play: the picks, the handgun, bombs (bombRoom, which here blow no rock away), the turret (turret.js), the diamonds over it ----------
function diamondRoom(scene,p,fight,level){
  const list=level.diamonds,plate=level.goals[0],B=level.hints.length-5,b='<kbd>B</kbd>',{hypot}=Math;let got=0;
  level.hints.splice(B,0,...['<kbd>LMB</kbd>','<kbd>RMB</kbd>'].flatMap(k=>[k+': light the bomb · '+b+': put it away',k+': throw it, into a hole too']),'Get clear! The blast throws you, but does not hurt you');
  const crowd=holeCrowd({F:level.rock,floor:level.floorAt,list,box:level.BOX,top:level.TOP-2,on:(...a)=>crowd.on&&crowd.on(...a)});level.pack=crowd.foes;
  Object.assign(level,{hint:0,WAVE:0,blast:()=>({box:null,pieces:[],props:[],lamps:[]}),drop:()=>[],restore(){},follow(){},kill:()=>[],base:(...a)=>remains(...a,climbFoes(...a)),brought(){got=4;}});
  const base=bombRoom(scene,p,fight,level),under=level.part,room=diamondBeds(scene,p,fight,level,base,crowd),{beds}=room,S=beds.hands;
  const css=document.createElement('style');css.textContent='.level-diamond #turret{display:none}';document.head.appendChild(css);
  // ---------- the hints ----------
  const held=()=>S.holds,out=()=>crowd.alive(),near=()=>list.find(q=>q===beds.mine());
  let last=0;
  const part=()=>{
    if(S.pulls)return 2;if(S.busy&&!held())return last;if(beds.full)return 10;if(got>0)return 9;if(base.cover.onYou())return under();
    if(held()){if(hypot(p.x-plate.x,p.z-plate.z)<plate.r+.9)return 8;return out()>2?4:list.some(q=>q.hole.st==='open')?3:7;}
    const q=near();if(q)return q.st==='in'?1:11;
    if(level.hint>0&&level.hint<6)return B+level.hint-1;
    if(crowd.big.alive())return 6;if(out())return 5;
    return list.some(q=>q.st==='down'&&q.hole.st==='spent')?7:0;
  };
  level.part=()=>last=part();
  level.urgent=()=>S.busy||beds.full||got>0||base.cover.onYou()>0||!!near();
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> Hold: pull a diamond out · put it down · lift it</span><span><kbd>3</kbd> Turret: in hand / away · <kbd>LMB</kbd> put it down · <kbd>E</kbd> take it back</span><span>The white plate: 5 crystals for each</span>');
  return Object.assign(Object.create(room),{update(dt){got=Math.max(0,got-dt);room.update(dt);}});
}
// What the room teaches (teach.js): one near and in view; the creatures.
function diamondTeach(p,fight,level,room){
  const S=room.beds.hands,list=level.diamonds;
  return teachRoom(p,fight,level,room,seen=>({near:{diamond:()=>!S.busy&&seen('diamond',list.filter(q=>q.st==='in').map(q=>[q.x,q.y+.3,q.z])),turret:()=>false,creature:()=>false},past:()=>[...S.busy?['diamond']:[],...room.cover.onYou()?['creature']:[]]}));
}
