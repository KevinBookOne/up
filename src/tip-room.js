'use strict';
// THE TIPPING PLATE's test room (?level=tip; tip.js): the small walking leg (giant-leg.js, giant-room.js), high on its right side nothing but the plate, a ledge before it and two behind it. Nobody is hurt here, nothing runs out; who falls is back on his ledge at once.
// tipRoomLevel: the leg with a side of its own, with him walking from the start; tipRoomPlay: the one line that says what to do.
// LIST: where it lies, as in every level (tip.js): u: metres aside of the middle of that side (+: to the right, as one looks at it), v: height; a little back, so that its far end lies where he bulges most and both ledges lie ahead of it (his ledges reach 2.6 m out, no farther). LIPS: the ledges (giant-leg.js): FROM: one begins there; OVER: level with it, nearly: whoever is quick jumps there; HIGH: farther and higher behind it, only from the high end.
const tipRoom={LIST:[{u:-2.2,v:20.6}],FROM:{f:140,y:20.2,w:2.0,d:2.6,h:3,cut:true},OVER:{f:68,y:20.5,w:2.0,d:2.6,h:3,cut:true},HIGH:{f:55,y:22.2,w:2.6,d:2.6,h:.7,cut:true}};
function tipRoomLevel(){
  const R=tipRoom,own=[R.FROM,R.OVER,R.HIGH];
  const level=giantLevel({shape({LIPS,TREES,SPIKES}){for(const l of [LIPS,TREES])for(let i=l.length;i--;)if(l[i].f>14&&l[i].f<152)l.splice(i,1);LIPS.push(...own.map((q,i)=>({...q,...(i?{}:{spot:'side'})})));SPIKES.length=0;}}),{deg}=giantLeg;
  // (Bare round the hinge and where it turns: it has rubbed all off.)
  const bare=(x,y,z)=>x>3&&Math.hypot(y-20.2,z-2.2)<4.6&&Math.abs(z-2.2)<4.9;
  const n=level.LIPS.length-3,ledge=i=>4+n+i,first=level.LEDGES[ledge(0)],look=(q,x,y,z)=>{q.yaw=Math.atan2(-(x-q.x),-(z-q.z));q.pitch=Math.atan2(y-q.y-1.68,Math.hypot(x-q.x,z-q.z));};
  look(first,9.4,19.6,1);look(level.LEDGES[ledge(1)],9.2,20.4,2.2);look(level.LEDGES[ledge(2)],9.2,20.2,2.2);level.SPOTS.ring=ledge(0);
  Object.assign(level,{name:'tip',title:'TIPPING PLATE',goal:'Get over it, and up to the high ledge',note:'Test room: a loose plate of his armour on its old hinge. It sinks where you stand, slowly at first. Be quick, and jump. Or let its near end sink a little and run up: from the high end you jump farther.',start:first,course:11/* his walk (giant-room.js) */,bareAt:bare,tipLedges:[0,1,2].map(ledge),
    demo:(scene,p,fight)=>tipRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  // (On the plate one is on no ledge, however near one is: who falls from it has not been over there.)
  const at=level.ledgeAt;level.ledgeAt=function(p){return (this&&this.tips||level.tips).stands?-1:at(p);};
  return tippingPlate(level,R.LIST,{wall:{n:[1,0],s:[0,-1],F:level.rock,top:12.2,place:(u,v,w)=>[w,v,-u]}});
}
function tipRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  for(const q of room.course.LIST[level.course].parts)if(q.warn)q.warn='He moves: hold on to the rock';// (There are no spikes here.)
  let line='';const been=[false,false,false];
  return Object.assign(Object.create(room),{
    // (E and Q would go to another exercise; P: its climber does not know the plate.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);been.fill(false);return r;}return code==='KeyQ'||code==='KeyP'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){
      room.update(dt);const at=level.ledgeAt(p),i=level.tipLedges.indexOf(at);if(i>0)been[i]=true;
      line=room.course.M.tell()?room.course.line:i===2?'You are up. Go back over it, if you like':i===1?'Over! Now the high ledge: from its high end':i===0?been[1]?'Let its near end sink, then run up and jump':'It sinks where you stand: walk over it, and jump':'';
      if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={tipRoom};
