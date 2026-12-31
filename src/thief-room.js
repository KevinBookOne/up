'use strict';
// THE THIEF BIRD's test room (?level=thief; thief.js): the small walking leg (giant-leg.js, giant-room.js); on its sunny side one bird, its nest over you, and three blue crystals in the rock beside you: only so that there is something to steal (crystal.js: three quick clicks; Q: a bubble). Two are at your belt from the start. Nobody is hurt; when all three are mined they grow again.
// LIST: the birds, as in any list for thiefBirds; aside in metres round the leg (M: a degree of it), up from the ring at his foot. START: the bearing where one begins; LOOK: which way one looks then, and how far up (degrees). ROCK: the crystals: bearing, height.
const thiefRoom={M:.1484,LIST:[{u:5.9,v:11.6,loot:1,rest:13,reach:60}],START:52,LOOK:[49,30],ROCK:[[60,1.9],[44,2.3],[66,5.6]],STOCK:2,AGAIN:15,LINE:'A thief: it wants your blue crystals. Shoot at it, and it drops what it has'};
function thiefRoomLevel(){
  const level=giantLevel(),{deg}=giantLeg,Q=thiefRoom,first=level.stand(Q.START*deg,0,6,11.4).at(.62);
  first.yaw=Q.LOOK[0]*deg;first.pitch=Q.LOOK[1]*deg;level.LEDGES[level.SPOTS.ring]=first;
  level.clusters=Q.ROCK.map(([f,y])=>{const w=level.wallAt(f,y);return {x:w.x,y:w.y,z:w.z,n:w.n,gone:false};});
  // No pick holds in a crystal.
  const surface=level.surface;level.surface=(q,n)=>level.clusters.some(c=>!c.gone&&Math.hypot(q.x-c.x,q.y-c.y,q.z-c.z)<.42)?{kind:'gone',tile:-1,lean:n.y<level.LEANS}:surface(q,n);
  Object.assign(level,{name:'thief',title:'THIEF BIRD',goal:'Keep your crystals',note:'Test room: a dark bird on the walking giant. It steals one blue crystal from your belt and flies off in a straight line. Shoot, a hit or close beside it: it drops the crystal, and it falls back to you. What it gets away with lies in its nest.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,kit:['crystal'],noCrystals:false,crystalsCount:true,
    demo:(scene,p,fight)=>thiefRoomPlay(giantRoom(scene,p,fight,level),p,level)});
  // In a bubble his moves do nothing to you (as giant-crystals.js).
  const held=()=>{const c=typeof game!=='undefined'&&game?game.crystal:null;return !!c&&!!c.state.bubble&&c.hold.active;},NO=[0,0,0];level.shelter=m=>{const {drag,blow,heave,share}=m;m.drag=()=>held()?NO:drag();m.blow=()=>held()?NO:blow();m.heave=()=>held()?0:heave();m.share=d=>held()?1:share(d);};
  return thiefBirds(level,Q.LIST,{taught:1e9,place:(q,u,v)=>{const w=level.wallAt(u/Q.M,v);return [w.x,w.y,w.z];},out:(q,u)=>[Math.sin(u/Q.M*deg),0,-Math.cos(u/Q.M*deg)]});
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
