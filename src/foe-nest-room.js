'use strict';
// THE CREATURE NEST's test room (?level=nest; foe-nest.js): the small walking leg (giant-leg.js, giant-room.js), one nest on its sunny side. Short and hard: straight up, by a ledge under it where it hears you, three steps beside it, to the ledge over it. Long and easy: to the left round the leg, over three ledges where it does not hear you. Nobody is hurt here, nothing runs out.
// SPOT: bearing, height; OWN: its numbers here; START, END: where one begins, and the ledge over it; MID: the one under it; EASY: the ledges of the long way. ?every=, most=, near=, shots=, size=, turn=: other numbers, to try them.
// The small creatures were made for the great giant (veteran-foes.js, used as they are): nestHim tells them of this leg what they ask of him.
const nestRoom={SPOT:[76,18],OWN:{near:9},START:{f:76,y:5,w:1.7,d:1.5},MID:{f:58,y:12.4,w:1.5,d:1.3,cut:true},END:{f:60,y:22.4,w:2,d:1.5,h:1.6,cut:true},EASY:[{f:-3,y:10.8,w:1.7,d:1.4,cut:true},{f:-38,y:16.4,w:1.7,d:1.4,cut:true},{f:-10,y:22,w:1.7,d:1.4,cut:true}],LINE:'Straight up past it, or to the left round the leg. Or shoot into its mouths as they swell'};
function nestRoomLevel(o=nestRoom){
  const {deg}=giantLeg,R=nestRules,q=new URLSearchParams(typeof location!=='undefined'?location.search:''),own=R.own({...o.OWN,...Object.fromEntries(Object.keys(R.NUMBERS).filter(k=>q.has(k)).map(k=>[k,+q.get(k)]))});
  const level=giantLevel({shape({LIPS,TREES,SPIKES}){for(const l of [LIPS,TREES])l.length=0;LIPS.push({...o.START},{...o.END},...o.EASY.map(e=>({...e})),{...o.MID});SPIKES.length=0;}});
  const first=level.stand(o.START.f*deg,o.START.y).at(.45),[f,v]=o.SPOT,w0=level.wallAt(f,v);{const x=w0.x-first.x,y=v-3-first.y-1.68,z=w0.z-first.z;first.yaw=Math.atan2(-x,-z);first.pitch=Math.atan2(y,Math.hypot(x,z));}
  level.LEDGES[level.SPOTS.ring]=first;
  Object.assign(level,{name:'nest',title:'CREATURE NEST',goal:'Up past it',note:'Test room: small creatures keep coming out of it as long as you are near. Killing them does not end it. Bullets do nothing to its skin; three shots into a mouth as it swells or stands open, or a bomb beside it, and it is dead.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,kit:['crystal'],noCrystals:false,crystalsCount:true,
    demo:(scene,p,fight)=>nestRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  return creatureNest(nestHim(level),[{u:f,v,...own}],{leg:true,place:(q,u,v)=>{const w=level.wallAt(u,v);return [w.x,w.y,w.z];}}).real;
}
// The leg, told as he is: one part that stands where you stand, all its rock there from the beginning. S.puts: how often you were set down somewhere else. What is written onto it is written onto the level itself.
function nestHim(level){
  const {deg}=giantLeg,I={elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]},part={e:true,at:I,back:I},S={puts:0,more:null},M={S:{air:[0,0,0],blow:[0,0,0]},tell:()=>null},a=nestRoom.SPOT[0]*deg,wall={id:'leg',part:'leg',n:[Math.sin(a),-Math.cos(a)],s:[Math.cos(a),Math.sin(a)]};
  const near={parts:new Map([['leg',part]]),own:(q,x,y,z)=>level.rock(x,y,z),made:()=>true,S},his={real:level,walls:[wall],world:{world:{night:null}},body:{near,part:()=>'leg',S:{wait:false},jolts:{M,thrown:0}}};
  level.him=his.body;return new Proxy(level,{get:(l,k)=>k in his?his[k]:l[k],has:(l,k)=>k in his||k in l,set:(l,k,v)=>{l[k]=v;return true;}});
}
function nestRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'')+'<span><kbd>Q</kbd> Bubble: in it nothing reaches you</span>';
  const him=level.him,crystal=()=>typeof game!=='undefined'&&game?game.crystal:null,climb=room.climb;him.jolts.M=room.course.M;
  const held=()=>{const c=crystal();return !!c&&!!c.state.bubble&&c.hold.active;};level.safe=held;level.bubble=()=>{const c=crystal(),b=c&&c.bubble;return b?{c:[...b.c],r:b.r}:null;};
  // In a bubble his moves do nothing to you (as thief-room.js).
  {const m=level.moves,NO=[0,0,0],{drag,blow,heave,share}=m;m.drag=()=>held()?NO:drag();m.blow=()=>held()?NO:blow();m.heave=()=>held()?0:heave();m.share=d=>held()?1:share(d);}
  // A bomb goes off: it blows no rock away here, but the nest hears of it.
  const blast=level.blast;level.blast=at=>{const r=blast(at);for(const f of level.blasts||[])f({at:Array.isArray(at)?{x:at[0],y:at[1],z:at[2]}:at,r:0,who:'you'});return r;};
  function bubble(){
    const c=crystal();if(!c)return;const was=c.state.deployed;c.click(true);const b=c.state.bubble;if(!b||c.state.deployed===was)return;
    if(climb.active&&!climb.state.footed){const n=climb.state.n||{x:0,z:1},s=Math.cos(p.yaw)*n.z+Math.sin(p.yaw)*n.x>=0?1:-1;b.c=crystalRules.onWall(p,n,s);}
    for(let i=0;i<4;i++){const d=level.F(...b.c);if(d>=.36)break;const n=level.normal(...b.c,.12);for(let j=0;j<3;j++)b.c[j]+=n[j]*(.37-d);}
  }
  const was=[p.x,p.y,p.z];let line='';
  return Object.assign(Object.create(room),{
    // (E would go to another exercise, P: its climber does not know the nest.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);him.near.S.puts++;return r;}if(code==='KeyQ'){bubble();return 'eat';}return code==='KeyP'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){
      room.update(dt);if(Math.hypot(p.x-was[0],p.y-was[1],p.z-was[2])>2.5)him.near.S.puts++;was[0]=p.x;was[1]=p.y;was[2]=p.z;
      const q=room.course.M.tell();line=q?room.course.line:nestRoom.LINE;if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={nestRoom};
