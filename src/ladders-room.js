'use strict';
// THE SIEGE LADDERS' ROOM (?level=ladders): his side in the evening light, three ladders from terrace to terrace, and nothing else: the wall between them is dressed smooth, no pick holds in it. The first has two pale steps, the second five and hangs askew, the third has lost its foot: one has to reach up for it.
// He walks (kit-play.js), so all is seen as it will hang on him; nobody is hurt here, a fall ends where one last stood. Broken steps are there again after a while, where nobody looks; E: all at once.
// Its rock, ledges, light and walk are the kit's (parts/kit*.js): partRooms.ladders; laddersRoom: where they hang; laddersLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const laddersRoom={LADDERS:[{at:[-6,-.02,.13],long:8.45,weak:2,seed:4},{at:[5.4,8.48,.13],long:10.12,weak:5,tilt:4,seed:9},{at:[-2.2,20.5,.13],long:7.42,weak:3,tilt:-6,seed:15}],AGAIN:20};
partRooms.ladders={
  title:'THE SIEGE LADDERS',goal:'Up the three ladders',hint:'Pale, cracked steps break: keep your picks out of them',
  walks:true,walk:[['up',8,1],['forward',10,1],['down',8,13]],deep:22,low:-7,tires:.25,moss:.3,
  ledges:[{x:0,y:0,z:4.7,w:23,d:9.4,h:2.4},{x:-3.4,y:8.5,z:-2.2,w:10.6,d:4.4,h:1},{x:5,y:8.5,z:1.55,w:9,d:3.1,h:1.1},{x:5,y:18.6,z:-2.2,w:8.4,d:4.4,h:1},{x:-1.6,y:18.6,z:1.55,w:7.6,d:3.1,h:1.1},{x:-2.6,y:27.9,z:-2.3,w:8.6,d:4.6,h:1}],
  wall:{x0:-12,x1:12.5,y1:33,rough:[{x0:-40,x1:-39,y0:0,y1:1}],
    holes:[{x0:-8.9,x1:2.1,y0:8.5,y1:12.4,d:4.6},{x0:.8,x1:9.4,y0:18.6,y1:22.6,d:4.6},{x0:-7.1,x1:1.9,y0:27.9,y1:31.8,d:4.8}]},
  bodies:[{id:'still',forms:[[-8.3,11,-4.3],[1.6,21.2,-4.3],[1.2,30.4,-4.5]].flatMap(([x,y,z])=>[{lamp:.10,at:[x,y,z],ghost:true},{box:[.30,.05,.30],at:[x,y+.17,z],kind:'rust',hold:false,ghost:true},{box:[.30,.05,.30],at:[x,y-.17,z],kind:'rust',hold:false,ghost:true},...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>({box:[.03,.34,.03],at:[x+a*.13,y,z+b*.13],kind:'rust',hold:false,ghost:true})),{box:[.05,.05,.5],at:[x,y+.26,z-.2],kind:'rust',hold:false,ghost:true}])}],
  lamps:[{x:-8.2,y:10.9,z:-4,far:8},{x:1.7,y:21.1,z:-4,far:8},{x:1.1,y:30.3,z:-4.2,far:8},...Array.from({length:9},()=>({x:0,y:-900,z:0,far:1}))],
  rests:[{x:-2.6,y:0,z:6.6,yaw:.48,pitch:.34},{x:-1,y:8.5,z:-1.6,yaw:-1.0,pitch:.1},{x:3.4,y:18.6,z:-1.6,yaw:1.0,pitch:.1}],
  end:{x:-2.6,y:27.9,z:-2.6,r:1.6},
  start(M){M.b.still={x:0,y:0,z:0};},step(){},
};
function laddersLevel(){
  const level=partLevel('ladders');
  Object.assign(level,{name:'ladders',note:'Test room: old siege ladders. A pick holds in their wood. Pale, cracked steps creak and break: a pick in one is lost. Look, and do not stand still. Nothing hurts you here.'});
  siegeLadders(level,laddersRoom.LADDERS.map(q=>({...q,out:[0,0,1]})),{again:laddersRoom.AGAIN,key:'KeyE'});
  const demo=level.demo;level.demo=(...a)=>{const r=demo(...a),nav=document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> The broken steps are there again</span>');return r;};
  return level;
}
if(typeof module!=='undefined')module.exports={laddersRoom,partRooms};
