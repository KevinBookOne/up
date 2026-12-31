'use strict';
// THE CHAIN's ROOM (?level=chain; chain-fall.js): his side in the evening light, high over the clouds. One stands before a gap; over there an old bridge leans in one rusty chain. Shot, it comes down across the gap, right before one's feet. On the other side hangs an iron plate, over the ledge: shot, it falls on its point and stands there: something to hide behind. Without a shot: down the side of the ledge and along the bare rock under it, longer and harder.
// He walks (kit-play.js), so all is seen as it will hang on him; nobody is hurt here, a fall ends where one last stood. Some time after it fell, and while nobody is near, it is drawn up again; E: as soon as one is off it.
// Its rock, ledges, light and walk are the kit's (parts/kit*.js): partRooms.chain; chainRoom: where things hang; chainLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const chainRoom={
  LIST:[{kind:'bridge',at:[5.2,.05,2.06],out:[0,0,1],side:-1,long:10.4,wide:3.2,up:54,slope:0,gap:.46,seed:4,face:()=>-2.18},
    {kind:'plate',at:[11.2,0,1.52],out:[0,0,1],side:1,drop:4.4,wide:2.5,high:3.0,lean:6,gap:.27,seed:9,face:()=>-1.6}],AGAIN:25};
partRooms.chain={
  title:'THE CHAIN',goal:'Over the gap',hint:'An old bridge hangs on a rusty chain. Shoot the chain: <kbd>F</kbd>',
  walks:true,walk:[['up',8,1],['forward',10,1],['down',8,15]],deep:22,low:-14,tires:.25,moss:.35,
  ledges:[{x:-10.1,y:0,z:2.9,w:9.8,d:5.8,h:2.6},{x:10.4,y:0,z:2.7,w:10.6,d:5.4,h:2.4}],
  wall:{x0:-15.5,x1:16,y1:21,y0:-11,
    // Dressed smooth: only here a pick holds: under both ledges and between them.
    rough:[{x0:-9,x1:9,y0:-8.4,y1:-2.1},{x0:-14.5,x1:-8.2,y0:1,y1:8},{x0:9,x1:15,y0:.5,y1:12}]},
  bodies:[
    // Small lanterns where one rests.
    {id:'still',forms:[[-13.8,2.4,.35],[14.2,2.4,.35]].flatMap(([x,y,z])=>[{lamp:.10,at:[x,y,z],ghost:true},{box:[.30,.05,.30],at:[x,y+.17,z],kind:'rust',hold:false,ghost:true},{box:[.30,.05,.30],at:[x,y-.17,z],kind:'rust',hold:false,ghost:true},...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>({box:[.03,.34,.03],at:[x+a*.13,y,z+b*.13],kind:'rust',hold:false,ghost:true})),{box:[.05,.05,.5],at:[x,y+.26,z-.2],kind:'rust',hold:false,ghost:true}])},
  ],
  // (Lights: those two; the others are the chain's own: level-frame.js. Twelve in all: so the kit hangs none of its own.)
  lamps:[{x:-13.8,y:2.4,z:.6,far:7},{x:14.2,y:2.4,z:.6,far:7},...Array.from({length:10},()=>({x:0,y:-900,z:0,far:1}))],
  rests:[{x:-11.4,y:0,z:3.9,yaw:-1.42,pitch:.30},{x:9.2,y:0,z:2.7,yaw:1.5,pitch:.1}],
  end:{x:13.2,y:0,z:2.6,r:1.5},
  start(M){M.b.still={x:0,y:0,z:0};},step(){},
};
function chainLevel(){
  const level=partLevel('chain'),R=chainRoom;
  Object.assign(level,{name:'chain',note:'Test room: an old bridge hangs on one rusty chain over a gap. The chain shines where it is nearly rusted through: shoot it, and the bridge comes down. Without a shot: along the rock under it. Over there hangs an iron plate: shot down, it stands on the ledge, and one can hide behind it. Nothing hurts you here.'});
  rustyChains(level,R.LIST,{again:R.AGAIN,key:'KeyE'});
  const demo=level.demo;level.demo=(...a)=>{const r=demo(...a),nav=document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> All is drawn up again</span>');return r;};
  return level;
}
if(typeof module!=='undefined')module.exports={chainRoom,partRooms};
