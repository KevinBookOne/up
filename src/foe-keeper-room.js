'use strict';
// THE LEDGE KEEPER'S ROOM (?level=ledge; foe-keeper.js): his side in the evening light, three long ledges; in the wall behind each one of the giant's watchmen has stood for years, his shield before him. Whoever looks sees a seam in the rock, a worn sign. 1: a wide ledge: room to step aside, to get behind him, to go round him while he comes. 2: the same, where the way up comes near him. 3: he stands between you and the way in.
// Nobody is hurt here, a fall ends on the last small ledge, bullets for the bag never run out; -: all begins anew. Its rock, ledges, light are the kit's (parts/kit*.js): partRooms.ledge; keeperRoom: where they stand; keeperRoomLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const keeperRoom={KEEPERS:[{x:-1.2,y:0,z:0,n:[0,1],hard:10,wide:14,deep:5,near:4.6},{x:11.9,y:9,z:0,n:[0,1],hard:10,wide:10.4,deep:5,near:3.9},{x:-1.8,y:19,z:0,n:[0,1],hard:10,wide:12.6,deep:5,near:4.4}]};
partRooms.ledge={
  title:'THE LEDGE KEEPER',goal:'Up past three old sentries',hint:'Esc: how hard he is',
  // (In pieces, each when it helps, until the first of them is down; above, where it hides nothing.)
  line(){const k=keeperRoom.now;if(!k)return '';if(k.S.fly)return 'Click: a pickaxe catches the rock';if(k.S.downs)return '';const b=k.all.find(b=>b.S&&!b.S.gone&&!/hides|enters|falls/.test(b.S.st)),s=b&&b.S;if(!s)return k.S.thrown?'Esc: how hard he is':'';return /sign|bursts/.test(s.st)?'':/reaches|holds/.test(s.st)?'Keep away from his hand':s.st==='edge'?'Once more!':s.bare?'Now shoot him: <kbd>F</kbd>':'Shoot the shield: <kbd>F</kbd>';},
  walks:false,deep:7.5,tires:.25,moss:.35,
  // (Thick ledges: so there is rock below the edge for the pick of one who is thrown off. The small ones reach to the side of the big one over them: no gap to fall into.)
  ledges:[{x:-11.4,y:0,z:1.05,w:5.8,d:2.1,h:9},{x:-1.6,y:0,z:2.5,w:14,d:5,h:9},{x:5.45,y:7.0,z:.8,w:2.6,d:1.6,h:1},{x:11.9,y:9,z:2.5,w:10.6,d:5,h:9},{x:4.95,y:15.6,z:.8,w:2.9,d:1.6,h:1},{x:-2.3,y:19,z:2.5,w:12.8,d:5,h:9}],
  wall:{x0:-17,x1:21,y1:27,holes:[{x0:-7.9,x1:-4.9,y0:19,y1:22.4,d:5}]},
  bodies:[{id:'still',forms:[[-13.2,2.6,.55],[-5.4,21.8,-3.2]].flatMap(([x,y,z])=>[{lamp:.10,at:[x,y,z],ghost:true},{box:[.30,.05,.30],at:[x,y+.17,z],kind:'rust',hold:false,ghost:true},{box:[.30,.05,.30],at:[x,y-.17,z],kind:'rust',hold:false,ghost:true},...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>({box:[.03,.34,.03],at:[x+a*.13,y,z+b*.13],kind:'rust',hold:false,ghost:true})),{box:[.04,.7,.04],at:[x,y+.5,z],kind:'rust',hold:false,ghost:true}])}],
  lamps:[{x:-13.2,y:2.55,z:.7,far:9},{x:-5.5,y:21.7,z:-3.0,far:8},...Array.from({length:10},()=>({x:0,y:-900,z:0,far:1}))],
  rests:[{x:-12.9,y:0,z:1.1,yaw:-Math.PI/2,pitch:.02},{x:5.1,y:7.0,z:.9,yaw:-.7,pitch:.3},{x:5.4,y:15.6,z:.9,yaw:.7,pitch:.3}],
  end:{x:-6.4,y:19,z:-3,r:1.5},
  start(M){M.b.still={x:0,y:0,z:0};},step(){},
};
function keeperRoomLevel(){
  const level=partLevel('ledge');
  Object.assign(level,{name:'ledge',note:'Test room: three of the giant\'s old watchmen, hidden in the wall behind their ledges: a seam, a worn sign. Come near and one bursts out behind his shield and rams you far away: step aside at the sign. Then he comes at you, slowly; at arm\'s length he grabs you and throws you off. Each bullet pushes his shield a little aside; after three you see him: then each one knocks him back, one into the back farther; then he has his shield up again. At the edge he staggers: one more. In the wall bullets ring off. Esc: how hard he is, how far he pushes you and you him, how fast he comes. Nothing hurts you here.'});
  if(typeof document!=='undefined'&&document.head){const e=document.createElement('style');e.textContent='body.climbing-room.part-room.level-ledge #climbHint{top:calc(var(--u,2px)*10);bottom:auto}';document.head.appendChild(e);}
  // (Before the gun's own line, as long as they are needed.)
  const urgent=level.urgent;level.urgent=()=>!!partRooms.ledge.line()||!!(urgent&&urgent());
  keeperRoom.now=ledgeKeeper(level,keeperRoom.KEEPERS);if(typeof keeperPanel!=='undefined')keeperPanel(keeperRoom.now);return level;
}
if(typeof module!=='undefined')module.exports={keeperRoom,partRooms};
