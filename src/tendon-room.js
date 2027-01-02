'use strict';
// THE TENDONS' ROOM (?level=tendon1): two single tendons, one over the other, on a tall wall, hung as the level editor hangs them on him (one-tendon.js), and nothing else; his moves come often. The first throws one up beside the second, the second to the hollow at the top. Or by the bare rock.
// (?level=part-tendon is the old machine inside him, with nets.) Its rock, ledges, light and walk are the kit's (parts/kit*.js). partRooms.tendon1: the room; tendonsLevel: the level.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
partRooms.tendon1=(()=>{
  const q={n:[0,1],s:[1,0],id:'room'},TOP=54,X=3,LIST=[{u:-6,v:7,up:22},{u:X,v:27.5,up:30}],
    place={ledges:[{x:-1,y:0,z:3.6,w:29,d:7.2,h:2.4},{x:X+.5,y:TOP,z:-1.4,w:6,d:3.4,h:1}],wall:{x0:-16,x1:16,y1:TOP+9,holes:[{x0:X-2.5,x1:X+3.5,y0:TOP,y1:TOP+4.6,d:3.3}]}},
    rock=partRock(place),all=LIST.map((e,i)=>{const s=oneTendon.put(q,e,(u,v)=>rock.face(u,v));return {id:'tendons'+i,at:s.at,turn:s.turn,room:s.room,entry:s.e,long:s.long,q,s};}),m=giantParts(all);
  return Object.assign(m,place,{all,q,
    title:'TWO TENDONS',goal:'Let them throw you up',hint:'Hang in the middle of it. As it snaps tight, let go: <kbd>Space</kbd>',
    walks:true,walk:[['up',8,2],['forward',9,2],['down',8,4]],deep:36/* (from the top of the second down onto it again: no fall) */,low:-6,tires:.2,rises:8,
    lamps:[{x:-9,y:2.6,z:1.4,far:9},{x:X-1.8,y:TOP+2.6,z:-2,far:9},...Array.from({length:10},()=>({x:0,y:-900,z:0,far:1}))],
    rests:[{x:-6,y:0,z:5.8,yaw:0,pitch:.35},{x:X+.5,y:TOP,z:-1.2,yaw:Math.PI,pitch:-.2}],end:{x:X+.5,y:TOP,z:-1.5,r:2.2},
    // (Its picture is the old room's: parts/tendon.js, look; told where the ropes of this one lie.)
    look(scene,M,level){const l=all.map(e=>({y:e.at[1],o:e.room.look(scene,M,{get outside(){return level.outside;}/* (made only after this) */,X:{ROPES:e.room.bodies.flatMap(b=>b.forms).filter(f=>f.rope).map(f=>({name:f.rope,ghost:f.ghost,get P(){return M.rope[e.id+'/'+f.rope];}}))}})})),eye={position:{y:0}};return {view(camera){for(const {y,o} of l){eye.position.y=camera.position.y-y;o.view(eye);}}};}});
})();
function tendonsLevel(){
  const level=partLevel('tendon1'),R=partRooms.tendon1,X=level.X;
  oneFlight(level,R.all,[R],()=>R.machines,()=>({at:()=>({x:0,y:0,z:0}),part:()=>0,gone:()=>false,calm(){}}));
  return Object.assign(level,{name:'tendon1',note:'Test room: two single tendons. They hang slack; as he moves they snap tight and throw you up: the first 22 m, the second 30 m. Nothing hurts you here.'});
}
if(typeof module!=='undefined')module.exports={partRooms};
