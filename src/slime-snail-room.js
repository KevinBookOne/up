'use strict';
// THE SLIME SNAIL's test room (?level=snail; slime-snail.js): the small walking leg (giant-leg.js, giant-room.js), and on its sunny side one snail that goes its round. Nothing else is here. Nobody is hurt, nothing runs out; the snail never dies, so all comes back by itself.
// snailRoomLevel: the leg, with him walking from the start, without its list of exercises and its spikes; snailRoomPlay: the one line that says what to do.
// SLIME: how wide its slime is: a bar in the menu (Esc), or ?level=snail&slime=4.
// LIST: the snails, as in any list for slimeSnail; aside in metres round the leg (M: a degree of it), up from the ring at his foot. START: the bearing where one begins: under it, a little aside: one sees it go by first. LOOK: which way he looks then, and how far up (degrees): at the snail, over the line of words.
const snailRoom={M:.1484,LIST:[{u:6.4,v:12.4,wide:4.8,high:13,at:.70}]/* (clear of the two trees beside it) */,START:58,LOOK:[54,41],LINE:'What shines is wet slime: picks slip out of it. Climb round it, or ride on its shell'};
function snailRoomLevel(){
  const level=giantLevel(),{deg}=giantLeg,Q=snailRoom,first=level.stand(Q.START*deg,0,6,11.4).at(.8);
  first.yaw=Q.LOOK[0]*deg;first.pitch=Q.LOOK[1]*deg;level.LEDGES[level.SPOTS.ring]=first;
  Object.assign(level,{name:'snail',title:'SLIME SNAIL',goal:'Up past the snail',note:'Test room: a snail as long as a cart, on the walking giant. Its wet slime holds no pick and no foot. It dries, first dull, then gone. Its shell is hard: hang on it, and it carries you. A shot: it draws in and stands still for 8 seconds.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,
    demo:(scene,p,fight)=>snailRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  const m=typeof location!=='undefined'&&/[?&]slime=([\d.]+)/.exec(location.search);return slimeSnail(level,Q.LIST.map(e=>({...e,slime:m?+m[1]:1})),{taught:1e9,place:(q,u,v)=>{const w=level.wallAt(u/Q.M,v);return [w.x,w.y,w.z];},out:(q,u)=>[Math.sin(u/Q.M*deg),0,-Math.cos(u/Q.M*deg)]});
}
function snailRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  // SLIME: the bar: another width, and it begins its round anew with it.
  const note=document.getElementById('levelNote'),R=snailRules,[least,most]=R.NUMBERS.slime;if(note){const row=document.createElement('label'),i=document.createElement('input'),b=document.createElement('b'),e=()=>level.snails.list[0],say=()=>{b.textContent=i.value+' x = '+(2*R.HALF*R.own(e()).size*i.value).toFixed(1)+' m';};row.id='snailSlime';row.style.cssText='display:flex;gap:1em;align-items:center;justify-content:center;font:14px Arial,sans-serif;color:#f7e4d3;cursor:default';Object.assign(i,{type:'range',min:least,max:most,step:.1,value:R.own(e()).slime});i.style.width='14em';
    i.oninput=say;i.onchange=()=>{level.snails.set(level.snails.list.map(e=>({...e,slime:+i.value})));i.blur();};for(const w of ['click','mousedown','pointerdown'])row.addEventListener(w,e=>e.stopPropagation());row.append('How wide its slime is',i,b);note.after(row);say();}
  let line='';
  return Object.assign(Object.create(room),{
    // (E and Q would go to another exercise.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}/* (all anew: he walks again, not the first exercise) */return code==='KeyQ'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){room.update(dt);const S=level.snails.play,q=room.course.M.tell();line=q?room.course.line:S&&S.rides?'It carries you':snailRoom.LINE;if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={snailRoom};
