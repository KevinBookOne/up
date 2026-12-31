'use strict';
// THE SANDBAG LIFT'S ROOM (?level=sandbag): one lift before his side, in the evening light, over the drop, as it stands outside on him (sandbag-lift.js), and nothing else. A hole in its bag: 24 m up. Two: much faster, and who jumps as it strikes the beam flies on to the lamp. Or by the bare rock beside it: slow.
// Its rock, ledges, light and walk are the kit's (parts/kit*.js): partRooms.sandbag; sandbagLevel: the room.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
partRooms.sandbag=(()=>{
  const RISE=24,T=sandLift({rise:RISE,side:1,rock:()=>-.35/* (as deep as its face lies in the middle) */}),m=giantParts([{id:'s',room:T,at:[0,0,0],turn:0}]),TOP=RISE+2.6;
  return Object.assign(m,{
    title:'THE SANDBAG LIFT',goal:'Up, to the lamp',hint:'Shoot a hole in the sandbag, and the lift goes up',
    walks:true,walk:[['down',10,8],['up',10,1],['forward',12,1.2]],deep:34,low:-8,tires:.25,moss:.3,
    // Below: where one gets on. Up there: where one gets off, and higher, farther in, the lamp: whoever flies on lands there; else one climbs.
    ledges:[{x:6.6,y:0,z:2.3,w:9.6,d:4.6,h:2},{x:4.9,y:RISE,z:2.2,w:6.3,d:4.4,h:1.2},{x:5.8,y:TOP,z:.6,w:6.6,d:2.2,h:3.2}],
    wall:{x0:-12,x1:13,y1:RISE+9,holes:[{x0:4.4,x1:8.4,y0:TOP,y1:TOP+3.2,d:3}]},
    lamps:[{x:8.8,y:2.6,z:1.1,far:8}],
    rests:[{x:7.4,y:0,z:2.7,yaw:1.30,pitch:.10},{x:4.4,y:RISE,z:2.6,yaw:-.9,pitch:.1}],end:{x:6.2,y:TOP,z:-.4,r:2},lift:T,
    line(M,you){const q=m.by.s.M.any.q;if(!q)return '';const on=you.stands==='s/lift'||you.on.some(o=>o.body==='s/lift');if(on&&q.flow===1&&q.y<RISE*.7)return 'One more hole: faster';if(on&&q.flow>1&&q.y>RISE*.35&&!q.up)return '<kbd>Space</kbd> as it strikes the beam';return '';},
    look(scene,M,level){const s=sandShows(scene,m.by.s.M,T,{level});T.look=s;return s;},
  });
})();
// Whoever slips into the crack between the lift's floor and a ledge hangs there, put back at every step (parts/kit.js: settle). As in the caves (cave.js: stuckFor) he stands there after ten such steps, and a jump goes straight up from there, whichever way he pushes.
function sandbagCrack(level){
  let n=0,x=0,z=0;const {settle,floor,rise}=level;
  return Object.assign(level,{
    settle(p,ox,oy,oz){const falls=p.ground||p.vy<-.3,went=p.x!==ox||p.y!==oy||p.z!==oz;settle(p,ox,oy,oz);if(falls&&went&&p.x===ox&&p.y===oy&&p.z===oz){n++;x=ox;z=oz;}else n=0;},
    floor:(X,Z,p)=>{const f=floor(X,Z,p);return n>10&&f<p.y?p.y:f;},
    rise(p,X,Z,f,probing,dt){const v=p.vy,r=rise(p,X,Z,f,probing,dt);if(v>0&&p.vy===0&&n>0&&!level.insideBody(x,p.y+v*dt,z,level.space.height(p))){p.x=x;p.z=z;p.vx=p.vz=0;p.vy=v;}return r;},
  });
}
function sandbagLevel(){const level=sandbagCrack(partLevel('sandbag'));bagPlay(level,()=>partRooms.sandbag.machines);return Object.assign(level,{name:'sandbag',note:'Test room: the sandbag lift, outside on him. A bag of sand holds it down. A bullet makes a hole: the sand runs out, and it goes up; two holes: much faster. Up there it is filled again and comes back by itself. Nothing hurts you here.'});}
if(typeof module!=='undefined')module.exports={partRooms,sandbagCrack};
