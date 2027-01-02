'use strict';
// THE THIEF BIRD's test room (?level=thief; thief.js): the small walking leg (giant-leg.js, giant-room.js); on its sunny side one bird, its nest over you, and three blue crystals in the rock beside you: only so that there is something to steal (crystal.js: three quick clicks; Q: a bubble). Two are at your belt from the start. Nobody is hurt; when all three are mined they grow again. Dead, a new bird comes to the nest (ANOTHER, s).
// The way to its nest: STEP, a ledge half way, and REST, the ledge beside the nest: one stands there and takes back what is yours (the leg's own rest there is gone).
// LIST: the birds, as in any list for thiefBirds; aside in metres round the leg (M: a degree of it), up from the ring at his foot. START: the bearing where one begins: one looks up to the nest. ROCK: the crystals: bearing, height.
const thiefRoom={M:.1484,LIST:[{u:6.97,v:9.25,loot:1,reach:60}],STEP:{f:53,y:4,w:1.5,d:1.35},REST:{f:37.5,y:8,w:1.6,d:1.4,h:2,cut:true},START:64,ROCK:[[68,1.9],[40,1.8],[70,5.4]],STOCK:2,AGAIN:15,ANOTHER:12,LINE:'A thief: it wants your blue crystals. Three hits, and it is dead'};
function thiefRoomLevel(){
  const Q=thiefRoom,level=giantLevel({shape({LIPS}){for(let i=LIPS.length;i--;)if(LIPS[i].f>10&&LIPS[i].f<62&&LIPS[i].y<14)LIPS.splice(i,1);LIPS.push({...Q.STEP},{...Q.REST});}}),{deg}=giantLeg,first=level.stand(Q.START*deg,0,6,11.4).at(.72);
  {const n=level.wallAt(Q.LIST[0].u/Q.M,Q.LIST[0].v),x=n.x-first.x,z=n.z-first.z;first.yaw=Math.atan2(-x,-z)-.10;first.pitch=Math.atan2(n.y-first.y-1.68,Math.hypot(x,z))-.16;}level.LEDGES[level.SPOTS.ring]=first;
  level.clusters=Q.ROCK.map(([f,y])=>{const w=level.wallAt(f,y);return {x:w.x,y:w.y,z:w.z,n:w.n,gone:false};});
  // No pick holds in a crystal.
  const surface=level.surface;level.surface=(q,n)=>level.clusters.some(c=>!c.gone&&Math.hypot(q.x-c.x,q.y-c.y,q.z-c.z)<.42)?{kind:'gone',tile:-1,lean:n.y<level.LEANS}:surface(q,n);
  Object.assign(level,{name:'thief',title:'THIEF BIRD',goal:'Keep your crystals',note:'Test room: a dark bird on the walking giant. It flies round you, cries twice, and steals one blue crystal from your belt. Hit it, and it drops the crystal; three hits, and it is dead. What it gets away with lies in its nest: climb up and take it back.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,kit:['crystal'],noCrystals:false,crystalsCount:true,
    demo:(scene,p,fight)=>thiefRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  // In a bubble his moves do nothing to you (as giant-crystals.js).
  const held=()=>{const c=typeof game!=='undefined'&&game?game.crystal:null;return !!c&&!!c.state.bubble&&c.hold.active;},NO=[0,0,0];level.shelter=m=>{const {drag,blow,heave,share}=m;m.drag=()=>held()?NO:drag();m.blow=()=>held()?NO:blow();m.heave=()=>held()?0:heave();m.share=d=>held()?1:share(d);};
  return thiefBirds(level,Q.LIST,{taught:1e9,again:Q.ANOTHER,place:(q,u,v)=>{const w=level.wallAt(u/Q.M,v);return [w.x,w.y,w.z];},out:(q,u)=>[Math.sin(u/Q.M*deg),0,-Math.cos(u/Q.M*deg)]});
}
function thiefRoomPlay(room,p,level){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'')+'<span>Blue crystal: quick click three times to mine it</span><span><kbd>Q</kbd> Bubble, costs a crystal: in it no bird reaches you</span>';
  const crystal=()=>typeof game!=='undefined'&&game?game.crystal:null,climb=room.climb;let line='',hooked=false,first=null,empty=0;
  // The game's own beginning gives one crystal (crystal.js: STOCK): here it is two, and after a fall you keep what you have.
  function hook(){const c=crystal();if(hooked||!c)return;hooked=true;const r=c.reset;first=()=>{const n=c.state.stock;r();c.state.stock=n;for(const q of level.clusters)q.gone=false;};c.reset=()=>{r();c.state.stock=thiefRoom.STOCK;for(const q of level.clusters)q.gone=false;};c.reset();}
  // As climb-foes.js: an attack that strikes one.
  level.struck=(ray,limit)=>{const c=crystal(),m=c&&c.mine&&c.mine.target(ray.origin,ray.direction);if(!m||m.dist>climbRules.SWIPE||m.dist>limit||m.dist>level.rayDistance(ray)+.05)return false;const r=c.mine.strike(m,'pick');if(r&&r.breaks)level.clusters[m.i].gone=true;return !!r;};
  function bubble(){
    const c=crystal();if(!c)return;const was=c.state.deployed;c.click(true);const b=c.state.bubble;if(!b||c.state.deployed===was)return;
    if(climb.active&&!climb.state.footed){const n=climb.state.n||{x:0,z:1},s=Math.cos(p.yaw)*n.z+Math.sin(p.yaw)*n.x>=0?1:-1;b.c=crystalRules.onWall(p,n,s);}
    for(let i=0;i<4;i++){const d=level.F(...b.c);if(d>=.36)break;const n=level.normal(...b.c,.12);for(let j=0;j<3;j++)b.c[j]+=n[j]*(.37-d);}
  }
  return Object.assign(Object.create(room),{
    // (E would go to another exercise.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}if(code==='KeyQ'){bubble();return 'eat';}return code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){hook();room.update(dt);empty=level.clusters.every(q=>q.gone)?empty+dt:0;if(empty>thiefRoom.AGAIN&&first&&!crystal().state.bubble){empty=0;first();}
      const q=room.course.M.tell();line=q?room.course.line:thiefRoom.LINE;if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={thiefRoom};
