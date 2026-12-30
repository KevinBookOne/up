'use strict';
// THE ARMOUR CRAB's test room (?level=crab; crab.js): the small walking leg (giant-leg.js, giant-room.js), on its right side nothing but the crab and its way up and down. Nobody is hurt here, nothing runs out.
// crabRoomLevel: the leg with a side of its own, with him walking from the start; crabRoomPlay: the one line that says what to do.
// LIST: where they are, as in every level (crab.js): u: metres aside of the middle of that side (+: to the right, as one looks at it), v: height. ?crab=2: two of them, the second small and quick. START: the bearing where one begins, on the ring at his foot: far enough off to watch it first.
const crabRoom={LIST:[{u:0,v:5.4,turn:0,long:19.5,size:1,speed:1.15,rest:6,from:1}],TWO:[{u:-1.4,v:5.4,turn:0,long:19.5,size:.9,from:1},{u:5.2,v:7,turn:-8,long:14,size:.6,speed:.9,rest:4}],START:117,END:{f:90,y:29.1,w:2.3,d:1.4,h:1.6,cut:true},CLEAR:6.2};
function crabRoomLevel(){
  const R=crabRoom,two=typeof location!=='undefined'&&/[?&]crab=2/.test(location.search),
    level=giantLevel({shape({LIPS,TREES,SPIKES}){for(const l of [LIPS,TREES])for(let i=l.length;i--;)if(l[i].f>40&&l[i].f<140)l.splice(i,1);LIPS.push({...R.END},{f:126,y:7.4,w:1.3,d:1.3},{f:54,y:17,w:1.4,d:1.3});SPIKES.length=0;}}),{deg}=giantLeg;
  const first=level.stand(R.START*deg,0,6,11.4).at(.72);{const x=7.3-first.x,y=12-first.y-1.68,z=-first.z;first.yaw=Math.atan2(-x,-z);first.pitch=Math.atan2(y,Math.hypot(x,z))-.16;}level.LEDGES[level.SPOTS.ring]=first;
  // (Its way is bare: a hundred years of walking.)
  const bare=(x,y,z)=>x>3&&y>1.2&&y<29&&Math.abs(z)<3.4+2.6*Math.abs(Math.sin(y*7.3+z*3.1));
  Object.assign(level,{name:'crab',title:'ARMOUR CRAB',goal:'Ride it up',note:'Test room: a huge old crab walks up and down on the giant. Hook into its back and let it carry you. It holds on when he moves, so you are safe on it. Do not shoot: it shakes.',start:first,course:11/* his walk (giant-room.js) */,bareAt:bare,
    demo:(scene,p,fight)=>crabRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  return crab(level,two?R.TWO:R.LIST,{wall:{n:[1,0],s:[0,-1],F:level.rock,top:12.2,place:(u,v,w)=>[w,v,-u]}});
}
function crabRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  let line='';for(const q of room.course.LIST[level.course].parts)if(q.warn)q.warn='When he moves, hold on: its back holds you best';// (There are no spikes here.)
  return Object.assign(Object.create(room),{
    // (E and Q would go to another exercise; P: its climber does not know the crab.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}return code==='KeyQ'||code==='KeyP'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){
      room.update(dt);const D=game.demo,H=D&&D.crabs;if(!H||!H.all.length)return;const c=H.all[0].w.c,on=H.all.some(q=>q.w.c.aboard>0),q=room.course.M.tell();
      line=on?q?'It holds on for you: here you are safe':c.st==='rest'&&c.dir<0?'The end of its way: climb on':c.rides<1&&c.aboard<4?'It carries you: hold on, look round':'':c.knows&&c.st==='rest'&&c.dir>0?'It waits for you':q?room.course.line:c.rides<1?'Hook both picks into its back, from below or from the side':'';
      if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={crabRoom};
