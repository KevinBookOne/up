'use strict';
// FLOWER ROOM (?level=flower): the man-eating flower (flower.js, flower-art.js) in a round cave as the worm's (worm-room.js: wormLevel), wider.
// Before you its three looks side by side; in the east a passage behind a wall of rock, guarded by one of them: past it you must run, or lure a
// creature to it and walk by while it rests; at the passage's end you climb to a ledge with another beside the wall. Behind the three one grows out of the wall, 5 m up (flower-wall.js).
function flowerLevel(){
  const {hypot,abs,atan2,sin,cos,max,min,PI}=Math,{smin}=caveMath,K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],deg=PI/180,noise=caveNoise(20261225);
  // The wall of rock before the passage: from bearing FROM on (0 north, 90 east) round the middle, MID m off it and THICK to each side; from
  // BEND on it swings out to the cave's own wall: there the passage ends.
  const RAD=10.8,FROM=82,BEND=172,END=190,MID=5,THICK=.55;
  const spine=f=>MID+(f>BEND?(RAD+.8-MID)*((f-BEND)/(END-BEND))**1.2:0);
  const more=y=>(x,z,a)=>{
    if(a<-.8)return a;
    let f=atan2(x,-z)/deg;if(f<-90)f+=360;const r=hypot(x,z),k=max(FROM,min(END,f)),m=spine(k);if(abs(r-m)>3.4&&f>FROM-40)return a;
    const d=f===k?abs(r-m)*(k>BEND?.82:1):hypot(x-sin(k*deg)*m,z+cos(k*deg)*m);
    if((d-THICK-.8)*.9>a+.5)return a;
    return smin(a,(d-THICK-.5*max(0,(y-5.4)/3.6)**2+.2*noise(x*.6,y*.45,z*.6)+.07*noise(x*1.6,y*1.6,z*1.6))*.9,.45);
  };
  const level=wormLevel({RAD,LIPS:[{f:144,y:4.7,w:2.3,d:1.7,h:2.3}],PILLAR:{x:-6.2,z:4.3,r:.75},ROCKS:[[-8.3,.1,-4.4,.8],[-7.5,-.1,-5.4,.55],[4.4,-.1,-8.2,.6],[-3.2,-.1,7.4,.5],[3.1,.1,2.6,.6]],START:{x:-1.2,z:5.4,pitch:-.05},noise:20261225,more,
    lamps:[[-24,3.1],[14,3.2],[52,3.4],[-66,3.2],[-104,5.8],[-150,3.1],[113,3.4,7],[144,6.6,7],[164,3,7]],
    remains:[['bones',6.4,.4,-6.4],['bones',7.2,.3,5.6],['jar',-3.4,.4,8.4],['pot',-3.9,.4,8],['jug',7.8,.4,-4.9],['shards',2.2,.4,3.2]]});
  const at=(f,r)=>({x:sin(f*deg)*r,z:-cos(f*deg)*r}),on=(f,y,out)=>{const w=level.wallAt(f,y,out);return {x:w.x,y:w.y,z:w.z,n:w.n,f,gone:false,guard:-1};},ground=(f,r)=>{const q=at(f,r);return {...q,y:level.floorAt(q.x,q.z,1),n:[0,1,0],f,gone:false,guard:-1};};
  flowerPlant(level,[{x:-5.5,z:-.9,look:'jug',turn:1.3},{x:-3.2,z:-4.3,look:'lashes',turn:.2,side:-1},{x:1.1,z:-5.6,look:'bloom',turn:-.7},
    {...at(99,9.1),look:'lashes',turn:-2.4},{...at(164,8.9),look:'bloom',turn:2.2},
    // FLOWERWALL: one out of the steep wall behind the three, 5 m up: who climbs there passes it; who walks below is safe.
    (w=>({look:'bloom',turn:0,wall:{at:[w.x,w.y,w.z],F:level.rock}}))(level.wallAt(-15,5,0))]);
  return Object.assign(level,{name:'flower',title:'FLOWER ROOM',goal:'Do not get eaten',note:'Test room: flowers that eat you, and creatures. They wake as you come near. Eaten, you start over; it costs nothing here.',
    // Creatures (climbFoes): one over the first two flowers, one behind the one that guards the passage: it comes to you past it; one at the far wall.
    spots:[],clusters:[],sleepers:[ground(125,7),on(-52,4.8),on(47,4.2)],crawl:level.rock,barred:()=>false,
    // The last five are the arms' (climbRoom), before them bombRoom's and climbFoes'.
    hints:['Go near one: it wakes and turns to you','3 metres: not nearer, or it eats you','It draws back: get away!','It snapped at the air: now run past','On the right one guards the way · <kbd>G</kbd>: creatures. It eats them too','Up to the ledge: keep out of its reach','It ate, now it rests: walk past','It sleeps now, but not for long: walk past',
      'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on',
      '<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    demo:(scene,p,fight)=>flowerTeach(p,fight,level,flowerRoom(scene,p,fight,level))});
}

// ---------- the play: the picks, the handgun, the creatures (climbFoes) and the bombs (bombRoom, which here blow no rock away), the flowers over it ----------
function flowerRoom(scene,p,fight,level){
  const list=level.flowers,B=level.hints.length-5,b='<kbd>B</kbd>';let pack=null;
  level.hints.splice(B,0,...['<kbd>LMB</kbd>','<kbd>RMB</kbd>'].flatMap(k=>[k+': light the bomb · '+b+': put it away',k+': throw it at a flower']),'Get clear! The blast throws you, but does not hurt you');
  const is=(...l)=>list.some(q=>q.who==='me'&&l.includes(q.st)&&q.d<6);
  // (0: before you go near one; the danger goes before all else.)
  level.part=()=>level.hint>0&&level.hint<6?B+level.hint-1:list.some(q=>q.st==='eat')?1:list.some(q=>q.deep>0&&Math.hypot(q.x-p.x,q.z-p.z)<9)?7:is('draw','leap')?2:list.some(q=>q.st==='rest'&&Math.hypot(q.x-p.x,q.z-p.z)<7)?6:is('miss')?3:list.some(q=>q.who==='me'&&q.st==='watch'&&q.d<4.2)?1:p.x>4&&p.z>5?5:p.x>4.4||list.slice(0,3).every(q=>q.known)?4:0;
  level.urgent=()=>is('draw','leap');
  Object.assign(level,{hint:0,WAVE:0,blast:()=>({box:null,pieces:[],props:[],lamps:[]}),drop:()=>[],restore(){},follow(){},kill:()=>[],base:(...a)=>{const foes=climbFoes(...a);pack=foes.pack;return remains(...a,foes);},
    // A bomb kills the creatures near it, as in Stage 1.
    blown(at){for(const c of pack.list){const q=pack.where(c);if(c.st!=='on'&&bombRules.kills(at,q)){const d=Math.hypot(q[0]-at.x,q[1]-at.y,q[2]-at.z)||1;pack.kill(c,[(q[0]-at.x)/d*4,3,(q[2]-at.z)/d*4]);}}}});
  const room=flowerBeds(scene,p,fight,level,bombRoom(scene,p,fight,level));
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span>The flowers: not nearer than 3 m · quick ones run past · a hit shuts the mouth for a moment · five shots: it sleeps for a while · one that ate rests</span><span><kbd>G</kbd> The creatures, awake</span>');
  // G: all of them from their places, awake.
  function call(){pack.reset();for(const c of pack.list){c.st='aggro';c.t=0;}}
  return Object.assign(Object.create(room),{
    key(code){if(code==='KeyG'&&!room.beds.eaten){call();return 'eat';}return room.key(code);},
    update(dt){room.update(dt);for(const q of list)if(q.st==='watch')q.known=true;}});
}
// What the room teaches (teach.js): one near and in view; the creatures.
function flowerTeach(p,fight,level,room){
  return teachRoom(p,fight,level,room,seen=>({near:{flower:()=>seen('flower',level.flowers.map(q=>[q.x,q.y+1.2,q.z]))},past:()=>[...level.urgent()?['flower']:[],...room.cover.onYou()?['creature']:[]]}));
}
