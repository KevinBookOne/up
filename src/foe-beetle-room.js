'use strict';
// THE SHIELD BEETLE's test room (?level=beetle; foe-beetle.js): the small walking leg (giant-leg.js, giant-room.js), old scales of armour on its sunny side, and one of them is a beetle. Nobody is hurt here, nothing runs out; when it is beaten, a new one comes.
// beetleRoomLevel: the leg, with him walking from the start, without its list of exercises and its spikes; beetleRoomPlay: the one line that says what to do.
// SEATS: where they sit: bearing, height; START: the bearing where one begins, on the ring at his foot: far enough off to watch it first. ?beetle=2: two of them.
const beetleRoom={SEATS:[[45,12.5],[31,15.5]],START:70,AGAIN:7};
function beetleRoomLevel(){
  const level=giantLevel(),{deg}=giantLeg,first=level.stand(beetleRoom.START*deg,0,6,11.4).at(.8),two=typeof location!=='undefined'&&/[?&]beetle=2/.test(location.search);
  {const w=level.wallAt(...beetleRoom.SEATS[0]),x=w.x-first.x,y=w.y-first.y-1.68,z=w.z-first.z;first.yaw=Math.atan2(-x,-z);first.pitch=Math.atan2(y,Math.hypot(x,z))-.22;}/* (it stands in the upper half of the picture) */level.LEDGES[level.SPOTS.ring]=first;
  Object.assign(level,{name:'beetle',title:'SHIELD BEETLE',goal:'Find the scale that is none',note:'Test room: old scales on the walking giant. One of them is a beetle: it springs open and rams you at once. Move aside: it sticks in the rock, and its soft end is bare: one shot, and it bursts. All else of it is bulletproof. After three rams it sleeps.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,
    demo:(scene,p,fight)=>beetleRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  // u: bearing, v: height.
  return beetle(level,(two?beetleRoom.SEATS:beetleRoom.SEATS.slice(0,1)).map(([u,v],i)=>({u,v,scales:9,tilt:i?.07:-.05})),{again:beetleRoom.AGAIN,sleep:6,taught:1e9,
    place:(q,u,v)=>{const w=level.wallAt(u,v);return [w.x,w.y,w.z];},out:(q,u,v)=>{const {n}=level.wallAt(u,v),l=Math.hypot(n[0],n[2]);return [n[0]/l,0,n[2]/l];}});
}
function beetleRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  let line='';
  return Object.assign(Object.create(room),{
    // (E and Q would go to another exercise.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}/* (all anew: he walks again, not the first exercise) */return code==='KeyQ'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){
      room.update(dt);const B=game.demo&&game.demo.beetles,H=B&&B.herds[0];if(!H)return;const q=room.course.M.tell(),l=H.list,out=l.every(c=>c.st==='off'||c.dead),n=H.stats.beaten;
      line=q?room.course.line:out?'Beaten. A new one is on its way':l.some(c=>c.sleeps)?'It rests. In a moment it can again':l.every(c=>c.st==='shut')?(n?'It is a scale again. Climb up to it':'One of the scales up there is a beetle. Climb up to them'):'';
      if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={beetleRoom};
