'use strict';
// THE SAIL's test room (?level=sail; foe-sail.js): the small walking leg (giant-leg.js, giant-room.js); high on its sunny side one sail hangs shut. Nothing else is here. Nobody is hurt, nothing runs out; when it is dead, a new one comes.
// sailRoomLevel: the leg, with him walking from the start, without its list of exercises and its spikes; sailRoomPlay: the one line that says what to do.
// SEAT: where it hangs: bearing, height of its claws; START: the bearing where one begins, on the ring at his foot; NEAR: so near one must come until it wakes (m).
const sailRoom={SEAT:[40,20.5],START:66,NEAR:9.5,AGAIN:6};
function sailRoomLevel(){
  const level=giantLevel(),{deg}=giantLeg,Q=sailRoom,first=level.stand(Q.START*deg,0,6,11.4).at(.8);
  {const w=level.wallAt(Q.SEAT[0],Q.SEAT[1]-2.4),x=w.x-first.x,y=w.y-first.y-1.68,z=w.z-first.z;first.yaw=Math.atan2(-x,-z);first.pitch=Math.atan2(y,Math.hypot(x,z))-.16;}level.LEDGES[level.SPOTS.ring]=first;
  Object.assign(level,{name:'sail',title:'THE SAIL',goal:'Climb up, and past it',note:'Test room: a great skin that hangs on the walking giant like a bud. It lets go, sails round you, turns its open side to you: its heart beats three times, then it leaps and closes over you. Move aside, or shoot its red middle before it leaps. All else of it is bulletproof. After three leaps it rests.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,revolver:true,
    demo:(scene,p,fight)=>sailRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  return sail(level,[{u:Q.SEAT[0],v:Q.SEAT[1],near:Q.NEAR}],{again:Q.AGAIN,sleep:6,taught:1e9,place:(q,u,v)=>{const w=level.wallAt(u,v);return [w.x,w.y,w.z];},out:(q,u,v)=>{const {n}=level.wallAt(u,v),l=Math.hypot(n[0],n[2]);return [n[0]/l,0,n[2]/l];}});
}
function sailRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  let line='';
  return Object.assign(Object.create(room),{
    // (E and Q would go to another exercise.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}/* (all anew: he walks again, not the first exercise) */return code==='KeyQ'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){
      room.update(dt);const S=level.sails&&level.sails.play,H=S&&S.herds[0];if(!H)return;const q=room.course.M.tell(),l=H.list,n=H.stats.beaten;
      line=q?room.course.line:l.every(c=>c.st==='off'||c.st==='dies')?'It is dead. A new one is on its way':l.some(c=>c.sleeps)?'It rests. In a moment it can again':l.every(c=>c.st==='hangs')?(n||H.stats.signs?'It hangs there again. Climb up to it':'It hangs up there, shut like a bud. Climb up to it'):'Bulletproof. Watch for its red middle';
      if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={sailRoom};
