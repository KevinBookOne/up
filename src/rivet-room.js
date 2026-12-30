'use strict';
// THE LAST RIVET'S ROOM (?level=rivet): his side in the evening light, twice the same thing: one plate on one rivet over a narrow cleft, straight up; a great plate on two over a small cave with a way up inside. Right of the one, left of the other one gets up without a shot, by the bare rock, farther and harder. All else is dressed smooth: no pick holds there.
// He walks (kit-play.js), so all is seen as it will hang on him; nobody is hurt here, a fall ends where one last stood. The plates hang there again some time after they fell; E: at once.
// Its rock, ledges, light and walk are the kit's (parts/kit*.js): partRooms.rivet; rivetRoom: where the plates hang; rivetLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const rivetRoom={PLATES:[{id:'one',at:[-5.4,6.4,.42],rivets:1,seed:5},{id:'great',at:[4.5,20.1,.46],rivets:2,seed:12}],AGAIN:14};
partRooms.rivet={
  title:'THE LAST RIVET',goal:'Up, past the two plates or behind them',hint:'A plate hangs on its last rivet: it shines. Shoot it: <kbd>F</kbd>',
  walks:true,walk:[['up',8,1],['forward',10,1],['down',8,13]],deep:22,low:-7,tires:.25,moss:.3,
  ledges:[{x:0,y:0,z:4.7,w:23,d:9.4,h:2.4},{x:1.6,y:13,z:2.75,w:11,d:5.5,h:1.2},
    // Behind the cleft's upper end; behind the right way's; the cave's floor; and the same above.
    {x:-5.4,y:13,z:-3.3,w:5.4,d:3.8,h:1},{x:9.1,y:13,z:-1.7,w:4.8,d:3.3,h:1},{x:5.25,y:17.2,z:-2.4,w:2.1,d:4.6,h:1},{x:4.5,y:26.6,z:-3.4,w:5.8,d:3.6,h:1},{x:-8.4,y:26.6,z:-1.7,w:5,d:3.3,h:1},{x:-1.8,y:26.6,z:1.4,w:9,d:2.8,h:1},
    {x:-9.1,y:13,z:.55,w:4.4,d:1.3,h:.8}],
  wall:{x0:-12,x1:12.5,y1:32,
    rough:[{x0:-7.3,x1:-3.5,y0:-1,y1:13},{x0:7.3,x1:11.9,y0:-1,y1:16.4},{x0:-11.3,x1:-2.4,y0:12.9,y1:30.6},{x0:1.3,x1:7.7,y0:12.9,y1:23.4},{x0:1.9,x1:5.1,y0:23.3,y1:26.7},{x0:1.3,x1:7.7,y0:26.5,y1:30.8}],
    holes:[{x0:-6.5,x1:-4.3,y0:4.9,y1:15,d:1.35},{x0:-8.2,x1:-2.7,y0:13,y1:16.8,d:5.2},{x0:6.7,x1:11.5,y0:13,y1:16.2,d:3.4},{x0:3.65,x1:6.3,y0:17.2,y1:20,d:4.7},{x0:2.5,x1:4.6,y0:17.2,y1:28.6,d:1.55},{x0:1.6,x1:7.4,y0:26.6,y1:30.4,d:5.2},{x0:-11,x1:-5.8,y0:26.6,y1:30.2,d:3.4}]},
  bodies:[
    // Small lanterns where one rests, one in the cave.
    {id:'still',forms:[[-3.3,15.5,.35],[5.8,19.1,-4.35],[2.3,29,-4.85]].flatMap(([x,y,z])=>[{lamp:.10,at:[x,y,z],ghost:true},{box:[.30,.05,.30],at:[x,y+.17,z],kind:'rust',hold:false,ghost:true},{box:[.30,.05,.30],at:[x,y-.17,z],kind:'rust',hold:false,ghost:true},...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>({box:[.03,.34,.03],at:[x+a*.13,y,z+b*.13],kind:'rust',hold:false,ghost:true})),{box:[.05,.05,.5],at:[x,y+.26,z-.2],kind:'rust',hold:false,ghost:true}])},
  ],
  // (Lights: those three; two of the others are the rivets' own: level-frame.js. Twelve in all: so the kit hangs none of its own.)
  lamps:[{x:-3.3,y:15.5,z:.6,far:7},{x:5.7,y:19,z:-4,far:8},{x:2.4,y:28.9,z:-4.5,far:7},...Array.from({length:9},()=>({x:0,y:-900,z:0,far:1}))],
  rests:[{x:2.4,y:0,z:7.8,yaw:.80,pitch:.34},{x:-3.0,y:13,z:4.7,yaw:-1.05,pitch:.50},{x:-1.8,y:26.6,z:1.5,yaw:-.6,pitch:0}],
  end:{x:4.5,y:26.6,z:-3.6,r:1.5},
  start(M){M.b.still={x:0,y:0,z:0};},step(){},
};
function rivetLevel(){
  const level=partLevel('rivet');
  Object.assign(level,{name:'rivet',note:'Test room: a plate of his torn armour on its last rivet. The rivet shines: shoot it off, and the plate falls; behind it is a way. The great plate has two. Without a shot: by the rock beside it. Nothing hurts you here.'});
  rivetPlates(level,rivetRoom.PLATES.map(q=>({...q,out:[0,0,1]})),{again:rivetRoom.AGAIN,key:'KeyE'});
  const demo=level.demo;level.demo=(...a)=>{const r=demo(...a),nav=document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> The plates hang there again</span>');return r;};
  return level;
}
if(typeof module!=='undefined')module.exports={rivetRoom,partRooms};
