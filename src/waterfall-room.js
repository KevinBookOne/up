'use strict';
// HIS WATERFALL's test room (?level=fall; waterfall.js): the small walking leg (giant-leg.js, giant-room.js), and on its right side one waterfall, with a hollow behind it. Nothing else is here. Nobody is hurt, nothing runs out.
// fallRoomLevel: the leg with a side of its own, with him walking from the start, without the list of exercises and the spikes; fallRoomPlay: the one line that says what to do.
// LIST: the waterfalls, as in any list for waterfall(): u: metres aside of the bearing AT (degrees), + to the left as one looks at it; v: metres up. OWN: the ledges here: one to wait on beside it, one over there; what it breaks on: over the hollow a brow that throws it clear, a boulder under it. START: the bearing where one begins, on the ring at his foot: beside it, the sun behind.
const fallRoom={AT:76,R:8.45,LIST:[{u:0,v:29.6,wide:3.8,long:36,hollow:17.2,tilt:-8}],START:63,LOOK:[76,30],
  OWN:[{f:79,y:22.9,w:1.25,d:.85,h:1.7,cut:true},{f:76,y:17.1,w:2.1,d:.72,h:1.9,cut:true},{f:73,y:6.2,w:1.35,d:1.15},{f:76,y:12.4,w:1.5,d:.7,h:1.4,cut:true},{f:56.5,y:12.2,w:1.2,d:1.15,h:1.8,cut:true},{f:96,y:12.4,w:1.25,d:1.15,h:1.8,cut:true},{f:54,y:19.6,w:1.3,d:1.2,h:1.8,cut:true},{f:100,y:21.4,w:1.3,d:1.2}],
  LINE:'The water presses you down. It stops with each of his steps: cross then'};
// BIGFALL: another size, by the address: ?level=fall&wide=15&long=36&strong=1&hollow=0&tilt=4&calm=1. Wider than 6 m: in its calm lanes the steps are ledges; one begins beside it, on a ledge as high as the lowest of them but one.
if(typeof location!=='undefined'){const e=fallRoom.LIST[0],ask=k=>{const m=new RegExp('[?&]'+k+'=(-?[\\d.]+)').exec(location.search||'');return m?+m[1]:null;};for(const k of ['wide','long','strong','hollow','tilt','calm','stop']){const v=ask(k);if(v!==null)e[k]=v;}
  const own=fallRules.own(e),deg=Math.PI/180/* (giantLeg is not asked here) */,at=u=>fallRoom.AT+u/fallRoom.R/deg,L=fallRules.steps(own);if(own.wide>6){const side=own.wide/2+1.3;fallRoom.OWN=[...L.filter(s=>e.v-s.D>3).map(s=>({f:at(s.x),y:e.v-s.D,w:1.7,d:1.95,h:2.3,cut:true}))/* (.7 m and more to stand on: who lets go over it hangs .6 m out) */,...[...new Set(L.map(s=>Math.round(e.v-L.find(q=>Math.abs(q.D-s.D)<3).D)))].filter(y=>y>3).flatMap(y=>[{f:at(-side-.4),y,w:1.8,d:1.9,h:2.2,cut:true},{f:at(side+.4),y,w:1.8,d:1.9,h:2.2,cut:true}])];fallRoom.START=at(-side-1.2);fallRoom.LOOK=[at(-own.wide/4),22];}}
function fallRoomLevel(){
  const Q=fallRoom,{deg}=giantLeg,list=Q.LIST,owns=list.map(fallRules.own),own=e=>owns[list.indexOf(e)],turn=a=>a-2*Math.PI*Math.round(a/(2*Math.PI)),
    level=giantLevel({shape({LIPS,TREES,SPIKES}){for(const l of [LIPS,TREES])for(let i=l.length;i--;)if(owns[0].wide>6?Math.abs(((l[i].f-Q.AT+540)%360)-180)<(owns[0].wide/2+3.5)/Q.R/deg/* BIGFALL */:l[i].f>38&&l[i].f<112)l.splice(i,1);LIPS.push(...Q.OWN.map(q=>({...q})));SPIKES.length=0;},
      carve(x,y,z,face){const r=Math.hypot(x,z);if(r<5||face>1.5||face<-3.4)return 9;const a=turn(Math.atan2(x,-z)-Q.AT*deg)*Q.R;let d=9;for(const e of list)if(Math.abs(a-e.u)<Math.max(5,own(e).wide/2+1)/* BIGFALL (5) */)d=Math.min(d,fallRules.cut(own(e),a-e.u,y-e.v,face));return d;}});
  const first=level.stand(Q.START*deg,0,6,11.4).at(.86);first.yaw=0;{const f=Q.LOOK[0]*deg,x=Math.sin(f)*8.6-first.x,z=-Math.cos(f)*8.6-first.z;first.yaw=Math.atan2(-x,-z);first.pitch=Q.LOOK[1]*deg;}level.LEDGES[level.SPOTS.ring]=first;
  Object.assign(level,{name:'fall',title:'HIS WATERFALL',goal:'Behind the water',note:'Test room: rain runs out of a crack in the walking giant. In the water you cannot climb, it presses you down. As he puts his foot down it stops for a moment: cross then, and look what is behind it.',start:first,course:level.WALKS??11/* his walk (giant-room.js) */,thornless:true,
    // (Bare where it runs, and where it sprays.)
    barren:(x,y,z)=>{const a=turn(Math.atan2(x,-z)-Q.AT*deg)*Q.R;return list.some(e=>Math.abs(a-e.u)<own(e).wide/2+.75&&y<e.v+1.2&&y>e.v-own(e).long-.5);},
    demo:(scene,p,fight)=>fallRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  // (On the face as it was before the crack was cut.)
  const face=(u,v)=>{const f=Q.AT+u/Q.R/deg,w=level.wallAt(f,v-.45);return [w.x,v,w.z];};
  return waterfall(level,list,{taught:1e9,place:(q,u,v)=>face(u,v),out:(q,u)=>{const a=Q.AT*deg+u/Q.R;return [Math.sin(a),0,-Math.cos(a)];}});
}
function fallRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  let line='';for(const q of room.course.LIST[level.course].parts)if(q.warn)q.warn='When he moves, hold on';// (There are no spikes here.)
  return Object.assign(Object.create(room),{
    // (E and Q would go to another exercise; P: its climber does not know the water.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}return code==='KeyQ'||code==='KeyP'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){room.update(dt);const S=level.falls.play,q=room.course.M.tell();line=S&&S.behind?'Behind his water':S&&S.dry?'Now: it has stopped. Cross!':q?room.course.line:fallRoom.LINE;if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={fallRoom};
