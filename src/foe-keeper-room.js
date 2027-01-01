'use strict';
// THE LEDGE KEEPER'S ROOM (?level=ledge; foe-keeper.js): his side in the evening light, three ledges, on each an old sentry. 1: one comes in from the side, along the rock; the ledge is wide enough for two to go round each other: he wants you before the drop, you want him there. 2: his back is to the rock: shots from the front only press him against it; from the side, or from the step above him. 3: one comes from below, hanging.
// Nobody is hurt here, a fall ends on the last small ledge, bullets for the bag never run out; -: all begins anew. Its rock, ledges, light are the kit's (parts/kit*.js): partRooms.ledge; keeperRoom: where they stand; keeperRoomLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const keeperRoom={KEEPERS:[{x:0,y:0,z:0,n:[0,1],turn:0,wide:9.4,deep:5,near:6.2},{x:9.8,y:9,z:0,n:[0,1],turn:0,out:1.55,wide:6.4,deep:4.4,near:5.5},{x:0,y:19,z:0,n:[0,1],turn:20,wide:7.4,deep:4.6,near:5.5}]};
partRooms.ledge={
  title:'THE LEDGE KEEPER',goal:'Up past three old sentries',hint:'He wants you over the edge. Push him over it first: each bullet is one step',
  line(){const k=keeperRoom.now;return k&&k.S.fly?'Click: a pickaxe catches the rock':'';},
  walks:false,deep:7.5,tires:.25,moss:.35,
  // (Thick ledges: so there is rock below the edge for the pick of one who is thrown off. The small ones reach to the side of the big one over them: no gap to fall into.)
  ledges:[{x:-7.4,y:0,z:1.05,w:5.8,d:2.1,h:9},{x:0,y:0,z:2.5,w:9.4,d:5,h:9},{x:5.45,y:7.0,z:.8,w:2.6,d:1.6,h:1},{x:9.8,y:9,z:2.2,w:6.4,d:4.4,h:9},{x:9.8,y:12.3,z:.45,w:1.7,d:.9,h:.6},{x:4.95,y:15.6,z:.8,w:2.9,d:1.6,h:1},{x:0,y:19,z:2.3,w:7.4,d:4.6,h:9}],
  wall:{x0:-13,x1:17,y1:27,holes:[{x0:-1.5,x1:1.5,y0:19,y1:22.4,d:5}]},
  bodies:[{id:'still',forms:[[-9.2,2.6,.55],[1.0,21.8,-3.2]].flatMap(([x,y,z])=>[{lamp:.10,at:[x,y,z],ghost:true},{box:[.30,.05,.30],at:[x,y+.17,z],kind:'rust',hold:false,ghost:true},{box:[.30,.05,.30],at:[x,y-.17,z],kind:'rust',hold:false,ghost:true},...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>({box:[.03,.34,.03],at:[x+a*.13,y,z+b*.13],kind:'rust',hold:false,ghost:true})),{box:[.04,.7,.04],at:[x,y+.5,z],kind:'rust',hold:false,ghost:true}])}],
  lamps:[{x:-9.2,y:2.55,z:.7,far:9},{x:.9,y:21.7,z:-3.0,far:8},...Array.from({length:10},()=>({x:0,y:-900,z:0,far:1}))],
  rests:[{x:-8.9,y:0,z:1.1,yaw:-Math.PI/2,pitch:.02},{x:5.1,y:7.0,z:.9,yaw:-.7,pitch:.3},{x:5.4,y:15.6,z:.9,yaw:.7,pitch:.3}],
  end:{x:0,y:19,z:-3,r:1.5},
  start(M){M.b.still={x:0,y:0,z:0};},step(){},
};
function keeperRoomLevel(){
  const level=partLevel('ledge');
  Object.assign(level,{name:'ledge',note:'Test room: old sentries of stone and iron. Bullets do not hurt them: each one pushes them one step, the way you shoot. At the edge they stagger: one more. They go round you until the drop is behind you; then they shove you off. Nothing hurts you here.'});
  keeperRoom.now=ledgeKeeper(level,keeperRoom.KEEPERS);return level;
}
if(typeof module!=='undefined')module.exports={keeperRoom,partRooms};
