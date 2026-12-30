'use strict';
// THE GRABBING VINES' ROOM (?level=vines): twice the same thing on his side, once in the evening light, once in the dark of a deep cleft: a strip of his bare rock, grown over with vines that get you (grab-vines.js), and over it a lamp full of oil (oil-lamps.js). Each strip can be climbed as it is; or shoot the lamp from where you stand, and climb when it has burned out.
// He walks (kit-play.js), so all is seen as it will stand on him; nobody is hurt here, a fall ends on the ledge under it. Vines and lamps come back some time after the fire; E: at once.
// Its rock, ledges, light and walk are the kit's (parts/kit*.js): partRooms.vines; vinesRoom: where they grow, where the lamps hang; vinesLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const vinesRoom={
  // x, y: the middle; z: the wall's face there; w, h: how large. The lamps: over which of them they hang, how long the chain is.
  VINES:[{id:'light',x:-6.75,y:6.7,z:0,w:5.6,h:7.2,seed:11},{id:'dark',x:7.6,y:19.5,z:-6,w:5.2,h:8.3,seed:23}],
  LAMPS:[{over:'light',x:-7.7,y:12.7,z:1.55,chain:3.2},{over:'dark',x:7.0,y:26.4,z:-4.3,chain:4.1}],
  AGAIN:14,
};
partRooms.vines={
  title:'GRABBING VINES',goal:'Up through the vines, or burn them away',hint:'The dark red vines grab at your picks. Or shoot the lamp over them: hold <kbd>F</kbd>',
  walks:true,walk:[['up',8,1],['forward',10,1],['down',8,13]],deep:22,low:-7,tires:.25,inside:'mix(.09,1.,smoothstep(-1.6,.6,p.z))',moss:.3,
  ledges:[{x:.5,y:0,z:4.4,w:20.4,d:8.8,h:2.4},{x:4.4,y:13,z:1.5,w:16.4,d:3,h:1},{x:8.5,y:13,z:-2.9,w:8.8,d:6.2,h:1},{x:11.2,y:25.6,z:-4.9,w:2,d:2.2,h:.9}],
  wall:{x0:-12,x1:15,y1:32,rough:[{x0:-9.7,x1:-3.7,y0:-1,y1:15.4},{x0:4.6,x1:10.7,y0:13,y1:29}],holes:[{x0:4.2,x1:12.8,y0:13,y1:31.5,d:6}]},
  bodies:[
    // What the lamps hang from; two small lanterns where one rests.
    {id:'still',forms:[{box:[.16,.2,2.1],at:[-7.7,16,.75],kind:'rust',hold:false,ghost:true},{box:[.13,.13,1.7],at:[-7.7,15.4,.6],turn:[.66,0,0],kind:'rust',hold:false,ghost:true},{box:[.18,.22,2.6],at:[7,30.62,-4.9],kind:'rust',hold:false,ghost:true},
      ...[[3.2,15.3,.35],[12.35,27.7,-4.6]].flatMap(([x,y,z])=>[{lamp:.10,at:[x,y,z],ghost:true},{box:[.30,.05,.30],at:[x,y+.17,z],kind:'rust',hold:false,ghost:true},{box:[.30,.05,.30],at:[x,y-.17,z],kind:'rust',hold:false,ghost:true},...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>({box:[.03,.34,.03],at:[x+a*.13,y,z+b*.13],kind:'rust',hold:false,ghost:true})),{box:[.05,.05,.5],at:[x,y+.26,z-.2],kind:'rust',hold:false,ghost:true}])]},
  ],
  // (Lights: those two lanterns; four of the others belong to the oil and the fire, which move them: level-frame.js. Twelve in all: so the kit hangs none of its own.)
  lamps:[{x:3.2,y:15.3,z:.6,far:7},{x:12.3,y:27.7,z:-4.4,far:6},...Array.from({length:10},()=>({x:0,y:-900,z:0,far:1}))],
  rests:[{x:7,y:0,z:7.4,yaw:1.06,pitch:.34},{x:0,y:13,z:1.8,yaw:-.5,pitch:.1},{x:9.6,y:13,z:-1.2,yaw:.1,pitch:.62},{x:11.2,y:25.6,z:-4.6,yaw:.4,pitch:0,r:1.4}],
  end:{x:11.2,y:25.6,z:-4.8,r:1.2},
  start(M){M.b.still={x:0,y:0,z:0};},step(){},
};
function vinesLevel(){
  const level=partLevel('vines'),W=vinesRoom,out=[0,0,1];
  Object.assign(level,{name:'vines',note:'Test room: living vines on his side. They feel the blow of a pick and come for it: cut them, or move that hand on. Or shoot the oil lamp over them. Nothing hurts you here.'});
  // (Nothing harmless grows among them.)
  level.barren=(x,y,z)=>W.VINES.some(v=>Math.abs(x-v.x)<v.w/2+.7&&Math.abs(y-v.y)<v.h/2+.9&&Math.abs(z-v.z)<2);
  grabVines(level,W.VINES.map(v=>({id:v.id,at:[v.x,v.y,v.z],out,w:v.w,h:v.h,seed:v.seed})),{again:W.AGAIN,key:'KeyE'});
  oilLamps(level,W.LAMPS.map(v=>({over:v.over,at:[v.x,v.y,v.z],out,chain:v.chain})),{again:W.AGAIN,key:'KeyE'});
  const demo=level.demo;level.demo=(...a)=>{const r=demo(...a),nav=document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> Vines and lamps are there again</span>');return r;};
  return level;
}
if(typeof module!=='undefined')module.exports={vinesRoom,partRooms};
