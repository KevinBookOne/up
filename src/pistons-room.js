'use strict';
// THE GREAT PISTONS' ROOM (?level=pistons): five of them before his side, in the evening light, over the drop, as they stand outside on him (giant-pistons.js), and nothing else. They stand still. A shot at a head's valve shoots it 9 m up: 45 m in five shots. Or by the bare rock beside them: slow.
// (?level=part-pistons is the old machine inside his shin.) Its rock, ledges, light and walk are the kit's (parts/kit*.js): partRooms.tower; pistonsLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
partRooms.tower=(()=>{
  const T=pistonTower({count:5,side:1,rock:()=>-.35/* (as deep as its face lies in the middle) */}),AT=[1.4,0,0],m=giantParts([{id:'t',room:T,at:AT,turn:0}]),TOP=T.top;
  return Object.assign(m,{
    title:'THE GREAT PISTONS',goal:'Up in five shots',hint:'Stand on a piston, hold its post, shoot the shining valve beside it',
    walks:true,walk:[['down',12,8],['up',12,1],['forward',14,1.2]],deep:24,low:-8,tires:.25,moss:.3,
    ledges:[{x:7.5,y:0,z:2.2,w:9,d:4.4,h:2},{x:-7.6,y:TOP,z:2.1,w:4.9,d:4.2,h:1.3},{x:-8.6,y:TOP,z:-1.6,w:5,d:3.4,h:1}],
    wall:{x0:-13,x1:13,y1:TOP+6,holes:[{x0:-11.1,x1:-6.1,y0:TOP,y1:TOP+3.8,d:3.5}]},
    lamps:[{x:9.6,y:2.6,z:1.2,far:8},{x:-8.8,y:TOP+2.6,z:-2.6,far:9},...Array.from({length:10},()=>({x:0,y:-900,z:0,far:1}))],
    rests:[{x:5.6,y:0,z:2.8,yaw:1.25,pitch:.25},{x:-7.4,y:TOP,z:2.2,yaw:-.9,pitch:0}],end:{x:-8.4,y:TOP,z:-1,r:1.8},tower:T,at:AT,
    look:(scene,M,level)=>pistonsLook(scene,m.by.t.M,T.machine,{sky:()=>level.outside&&level.outside.sky,at:id=>level.X.by['t/'+id].T,puffs:150}),
  });
})();
function pistonsLevel(){const level=partLevel('tower');valvePlay(level,()=>partRooms.tower.machines);return Object.assign(level,{name:'pistons',note:'Test room: the great pistons, outside on him. They stand still. Each has a valve that shines: a shot at it, and steam shoots the piston 9 m up. It stays there 4 s, then it sinks. Nothing hurts you here.'});}
if(typeof module!=='undefined')module.exports={partRooms};
