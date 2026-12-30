'use strict';
// THE OLD MINE'S ROOM (?level=mine): his side in the evening light, and in it nothing but mines and what they open. Before you, at the height of your eyes, one to get to know them by, from the ground. Then: a mine on an iron plate over a cleft; another one that guards the bare rock on the right: past it one gets along the edge, while it ticks. Above: three in a row, the last beside a tall crack full of brittle rock: shoot one, and all three go off, and the way up is open. Without a shot: left, at the edge.
// He walks (kit-play.js), so all is seen as it will be on him; nobody is hurt here, a fall ends where one last stood. All comes back by itself some time after it burst, while nobody is near; E: at once.
// Its rock, ledges, light and walk are the kit's (parts/kit*.js): partRooms.mine; mineRoom: where things are; mineLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const mineRoom={
  PLATE:{id:'plate',at:[-5.4,6.4,.42],rivets:1,tilt:-4,seed:5},ROCK:{at:[4.6,22.1,0],w:1.95,h:3.65,seed:9},
  MINES:[{at:[-5.35,6.75,.4],seed:3,turn:8},{at:[6.2,7.2,0],seed:4,turn:-20},{at:[-3.6,18.6,0],seed:5,turn:15},{at:[-.5,20.0,0],seed:6,turn:-8},{at:[2.0,20.9,0],seed:3,turn:30},{at:[.65,2.1,0],seed:6,turn:10,wake:7}],AGAIN:14};
partRooms.mine={
  title:'THE OLD MINE',goal:'Up, past the mines',hint:'Old mines: shoot them from far away: <kbd>F</kbd>',
  walks:true,walk:[['up',8,1],['forward',10,1],['down',8,13]],deep:22,low:-7,tires:.25,moss:.3,
  ledges:[{x:0,y:0,z:4.7,w:23,d:9.4,h:2.4},{x:1.6,y:13,z:2.75,w:11,d:5.5,h:1.2},
    {x:-5.4,y:13,z:-3.3,w:5.4,d:3.8,h:1},{x:9.1,y:13,z:-1.7,w:4.8,d:3.3,h:1},{x:-9.1,y:13,z:.55,w:4.4,d:1.3,h:.8},
    {x:4.5,y:26.6,z:-3.4,w:5.8,d:3.6,h:1},{x:-8.4,y:26.6,z:-1.7,w:5,d:3.3,h:1},{x:-1.8,y:26.6,z:1.4,w:9,d:2.8,h:1}],
  wall:{x0:-12,x1:12.5,y1:32,
    // Dressed smooth: only there no pick holds: round the cleft below, round the crack above.
    smooth:[{x0:-14,x1:-7.7,y0:8.4,y1:12.3},{x0:-3.1,x1:6.8,y0:8.4,y1:12.3},{x0:-7.8,x1:2.9,y0:22.2,y1:25.9},{x0:6.3,x1:14,y0:22.2,y1:25.9}],
    holes:[{x0:-6.5,x1:-4.3,y0:4.9,y1:15,d:1.35},{x0:-8.2,x1:-2.7,y0:13,y1:16.8,d:5.2},{x0:6.7,x1:11.5,y0:13,y1:16.2,d:3.4},{x0:3.45,x1:5.75,y0:19.0,y1:28.6,d:1.6},{x0:1.6,x1:7.4,y0:26.6,y1:30.4,d:5.2},{x0:-11,x1:-5.8,y0:26.6,y1:30.2,d:3.4}]},
  bodies:[
    // Small lanterns where one rests.
    {id:'still',forms:[[-3.3,15.5,.35],[2.3,29,-4.85]].flatMap(([x,y,z])=>[{lamp:.10,at:[x,y,z],ghost:true},{box:[.30,.05,.30],at:[x,y+.17,z],kind:'rust',hold:false,ghost:true},{box:[.30,.05,.30],at:[x,y-.17,z],kind:'rust',hold:false,ghost:true},...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>({box:[.03,.34,.03],at:[x+a*.13,y,z+b*.13],kind:'rust',hold:false,ghost:true})),{box:[.05,.05,.5],at:[x,y+.26,z-.2],kind:'rust',hold:false,ghost:true}])},
  ],
  // (Lights: those two; the others are the mines' own, and their fire's: level-frame.js. Twelve in all: so the kit hangs none of its own.)
  lamps:[{x:-3.3,y:15.5,z:.6,far:7},{x:2.4,y:28.9,z:-4.5,far:7},...Array.from({length:10},()=>({x:0,y:-900,z:0,far:1}))],
  rests:[{x:2.4,y:0,z:8.2,yaw:.80,pitch:.34},{x:5.9,y:13,z:4.7,yaw:.95,pitch:.50},{x:-1.8,y:26.6,z:1.5,yaw:-.6,pitch:0}],
  end:{x:4.5,y:26.6,z:-3.6,r:1.5},
  start(M){M.b.still={x:0,y:0,z:0};},step(){},
  // One line: what to do as its spring runs off beside you.
  line(){const l=mineRoom.mines;return l&&l.some(M=>M.state==='fuse'&&M.d<6)?'It goes off: let go, or climb back!':'';},
};
function mineLevel(){
  const level=partLevel('mine'),R=mineRoom,again=R.AGAIN;
  Object.assign(level,{name:'mine',darkHands:true,note:'Test room: old war mines, half grown over. They wake as you come near, tick and blink faster and faster, and go off: that throws you, but does not hurt. Shot from far away they go off alone, and tear open a way: an iron plate, brittle rock. Mines near each other go off in a row.'});
  // The plate: nothing but what the mine sits on: it holds by one rivet right under the mine, that nobody sees and nobody can hit.
  rivetPlates(level,[{...R.PLATE,out:[0,0,1]}],{again});for(const P of level.plates){P.SPOTS[0]=P.own(R.MINES[0].at).slice(0,2);P.hit=()=>null;P.rivet=()=>[0,-1e4,0];}
  brittleRock(level,[{...R.ROCK,out:[0,0,1]}],{again});
  oldMines(level,R.MINES.map(q=>({...q,out:[0,0,1]})),{again,key:'KeyE'});
  mineRoom.mines=level.mines.list;const demo=level.demo;level.demo=(...a)=>{const r=demo(...a),nav=document.querySelector('nav.climb'),key=r.key;if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> All mines are there again</span>');
    // (E: plate and rock first, then the mines on them.)
    r.key=code=>{if(code!=='KeyE')return key(code);const p=a[1];for(const P of level.plates){if(P.behind([p.x,p.y+.9,p.z],.8))continue;P.anew(false);}for(const B of level.brittle.list)if(!B.behind([p.x,p.y+.9,p.z]))B.whole();return key(code);};return r;};
  return level;
}
if(typeof module!=='undefined')module.exports={mineRoom,partRooms};
