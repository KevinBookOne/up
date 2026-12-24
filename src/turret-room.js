'use strict';
// TURRET (?level=turret): the bomb room's cave and its waves of creatures (bomb-room.js), without the bombs, for the turret (turret.js):
// it is in your bag from the start and never runs out (its three lights go down and up again); K empties it, to see what it does then.
function turretLevel(){
  const level=bombLevel(),K='<kbd>LMB</kbd>',own=['<kbd>4</kbd>: take the turret in hand',K+': put it down · pale: it fits, red: it does not','<kbd>G</kbd>: call enemies · it shoots by itself','<kbd>E</kbd>: take it back'],{hypot,min}=Math;
  // Small ones walk round it: past its side, the shorter way.
  const travel=level.swarm.travel;
  level.swarm.travel=(c,m,pl)=>{
    const d=travel(c,m,pl),T=turretRules.now;if(!d||!T||!T.out)return d;
    const x=T.state.x-m[0],z=T.state.z-m[1],far=hypot(x,z),s=x*d[0]+z*d[1],o=x*d[1]-z*d[0];if(far>1.7||far<1e-3||s<=0||Math.abs(o)>.8)return d;
    const k=o<0?-1:1,a=[-z/far*k,x/far*k],w=min(1,(1.7-far)/.7),u=[d[0]*(1-w)+a[0]*w,d[1]*(1-w)+a[1]*w],l=hypot(...u)||1;return [u[0]/l,u[1]/l];
  };
  const walkable=level.swarm.walkable;level.swarm.walkable=(x,z,y=0)=>!(turretRules.now&&turretRules.now.blocks([x,y,z],.5))&&walkable(x,z,y);
  return Object.assign(level,{name:'turret',title:'TURRET',goal:'Put it down',note:'Test room: the turret, and creatures for it. It never runs out here. Nothing hurts you.',kit:['crystal','turret'],
    // (Two places more for its lights.)
    spare:2,hints:[...own,...level.hints.slice(-5)],
    part:()=>{const t=typeof game!=='undefined'&&game?game.turret:null,m=t?t.state.mode:'bag';return m==='hand'?1:m==='bag'?0:t.near()?3:2;},
    demo:(scene,p,fight)=>turretTeach(p,fight,level,turretRoom(scene,p,fight,level))});
}
// The bomb room's play with the bombs taken out; what the turret may shoot is its swarm.
function turretRoom(scene,p,fight,level){
  const room=bombRoom(scene,p,fight,level),swarm=()=>typeof game!=='undefined'&&game&&game.crystal?game.crystal.swarm:null;
  screenHud.have('bomb',false);
  level.prey=()=>{const s=swarm();return s?s.list.map(c=>({foe:c,get at(){return s.list.includes(c)?s.hub(c):null;},shoot(){level.foes.shoot({foe:c});}})):[];};
  const css=document.createElement('style');css.textContent='.level-turret #turret{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');
  if(nav){for(const q of [...nav.children])if(/Bomb|Empty stamina/.test(q.textContent))q.remove();nav.insertAdjacentHTML('afterbegin','<span><kbd>4</kbd> Turret: in hand / away · <kbd>LMB</kbd> put it down</span><span><kbd>E</kbd> Take it back</span><span><kbd>K</kbd> Empty it</span>');}
  function key(code){
    if(code==='KeyB')return 'eat';
    if(code==='KeyK'){const s=game.turret.state;if(s.mode==='stands')s.shots=0;return 'eat';}
    return room.key(code);
  }
  return Object.assign(Object.create(room),{key});
}
// What the room teaches (teach.js): the turret as long as it is not put down.
function turretTeach(p,fight,level,room){
  const held=()=>/^(bag|hand)$/.test(game.turret.state.mode);
  return teachRoom(p,fight,level,room,seen=>({near:{turret:held,creature:()=>{const s=game.crystal.swarm;return seen('creature',s.list.map(c=>s.hub(c)));}},past:()=>held()?[]:['turret']}));
}
