'use strict';
// THE FALSE STONE's test room (?level=stone; false-stone.js): the small walking leg (giant-leg.js, giant-room.js), on its sunny side nine stones that look like good holds: four of them live. Nothing else is here. Nobody is hurt, nothing runs out; the pick comes back by itself, and so do they.
// falseStoneRoomLevel: the leg, with him walking from the start, without its list of exercises and its spikes; falseStoneRoomPlay: the one line that says what to do.
// LIST: as in any list for falseStone; aside in metres round the leg (M: so many a degree of it), up from the ring at his foot. START: the bearing where one begins, looking at the first of them.
const falseStoneRoom={M:.1484,START:57,LIST:[{u:7.7,v:2.05,turn:15,to:84,goes:4,home:20},{u:7.2,v:6,turn:-20,to:52,goes:4,home:20},{u:7.6,v:11.2,turn:-35,to:52,goes:3.4,home:20},{u:6.6,v:17,turn:20,to:-60,goes:3,home:20},
  {u:9.6,v:2.6,turn:70,real:1,size:.9},{u:4.9,v:4.5,turn:60,real:1},{u:9,v:7.4,turn:200,real:1,size:.9},{u:5.2,v:9.4,turn:120,real:1},{u:8,v:14.2,turn:-20,real:1,size:1.1}],LINE:'Look twice before you strike: some of these stones breathe'};
function falseStoneRoomLevel(){
  const level=giantLevel(),{deg}=giantLeg,Q=falseStoneRoom,first=level.stand(Q.START*deg,0,6,11.4).at(.8);
  {const w=level.wallAt(50,2.2),x=w.x-first.x,y=w.y-first.y-1.68,z=w.z-first.z;first.yaw=Math.atan2(-x,-z);first.pitch=Math.atan2(y,Math.hypot(x,z));}level.LEDGES[level.SPOTS.ring]=first;
  Object.assign(level,{name:'stone',title:'FALSE STONE',goal:'Up past the stones',note:'Test room: some stones on the walking giant are alive. They breathe, nothing grows on them, and they duck when he goes down. Strike a pick into one, and it walks off with it. A shot, and it throws the pick back to you.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,
    demo:(scene,p,fight)=>falseStoneRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  return falseStone(level,Q.LIST,{taught:1e9,place:(q,u,v)=>{const w=level.wallAt(u/Q.M,v);return [w.x,w.y,w.z];},out:(q,u)=>[Math.sin(u/Q.M*deg),0,-Math.cos(u/Q.M*deg)]});
}
function falseStoneRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  let line='';
  return Object.assign(Object.create(room),{
    // (E and Q would go to another exercise.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}/* (all anew: he walks again, not the first exercise) */return code==='KeyQ'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){room.update(dt);const q=room.course.M.tell();line=q?room.course.line:falseStoneRoom.LINE;if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={falseStoneRoom};
