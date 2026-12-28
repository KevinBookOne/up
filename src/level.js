'use strict';
// Which level this page plays: ?level=tutorial (or any name in LEVELS) in the address wins, then the choice
// remembered from the start menu, then the Tutorial. Changing level reloads the page (see chooseLevel).
const LEVELS=[];
LEVELS.push('safe');// SAFE ROOM, the safe spot: shield, weapon rack, upgrade station (safe-room.js, safe.js)
LEVELS.push('bomb');// BOMB ROOM, bombs that blow the rock away (bomb-room.js, bomb.js)
LEVELS.push('climb');// CLIMBING ROOM, two pickaxes up a winding cave (cave-room.js, cave.js, climb.js)
LEVELS.push('rope');// ROPE STICK, a stick with a rope to swing on (rope-stick-room.js, rope-stick.js)
LEVELS.push('worm');// WORM ROOM, a worm that digs in the rock (worm-room.js, worm.js, worm-art.js)
LEVELS.push('turret');// TURRET, it stands and shoots (turret-room.js, turret.js, turret-art.js)
LEVELS.push('spikes');// SPIKE ROOM, walls that stab whoever climbs on them (spike-room.js, spikes.js, spikes-art.js)
LEVELS.push('flower');// FLOWER ROOM, the man-eating flower (flower-room.js, flower.js, flower-art.js, flower-sound.js)
LEVELS.push('diamond');// DIAMOND ROOM, the big diamond that plugs a hole (diamond-room.js, diamond.js, diamond-art.js, diamond-foes.js, diamond-sound.js)
LEVELS.push('chute');// PARACHUTE ROOM, a deep fall opens it by itself (chute-room.js, chute.js)
LEVELS.push('wind');// WIND WALL, a circle of wind one cannot walk out of (wind-room.js, wind-wall.js, wind-plain.js, wind-sound.js)
LEVELS.push('giant');// GIANT, a leg of the walking giant: he moves, you slide (giant-leg.js, giant-room.js, giant-art.js, giant-sound.js, carry.js)
LEVELS.push('horse');// WIND HORSE, a horse of wind to call and ride, and a foot of the giant to catch up with (horse-room.js, horse-ride.js, horse.js, horse-gait.js, horse-plain.js, horse-sound.js)
LEVELS.push('ring');// WIND RING, a ring of wind that throws you: round a broken tower, down through it, far out and back (ring-room.js, ring-rules.js, ring-play.js, ring-art.js, ring-tower.js, ring-plain.js, ring-sound.js)
LEVELS.push('edges');// BORDERS, one climb on the giant and what ends it: armour, a storm, one way out, a fall (edge-room.js, edge.js, edge-leg.js, edge-look.js, edge-iron.js, edge-grow.js, edge-art.js, edge-sound.js, edge-auto.js)
LEVELS.push('wheel');// HIS HIP, the climb on his machines: a chain, a rod, the great wheel (wheel-room.js, wheel-rules.js, wheel-play.js, wheel-rock.js, edge-rock.js, wheel-art.js, wheel-forms.js, wheel-scene.js, wheel-sky.js, wheel-life.js, wheel-sound.js)
// PART-NAME, one of his parts alone (src/parts/NAME.js, CONTRACT.md): any name, only the one that is asked for (src/parts/kit*.js)
try{const v=new URLSearchParams(location.search).get('level')||localStorage.getItem('cinderfall.level')||'';if(/^part-[a-z0-9]+$/.test(v))LEVELS.push(v);}catch{}
LEVELS.push('full');// GIANT, FULL SIZE, all 10,000 m of him to climb (full-room.js, giant/, docs/concepts/stone-giant)
LEVELS.push('journey');// THE GIANT, the journey: from his foot to his eye, five climbs on him while he walks (journey*.js, and all of 'full')
LEVELS.push('veteran');// THE VETERAN, a fork of the journey: one wide wound at his foot, three ways up (veteran*.js, and all of 'journey')
LEVELS.push('part3','part4','part5');// The tutorial's bombs, its safe room and its drill, each alone while it is being built (tutorial.js, SPANS)
LEVELS.push('tutorial');// TUTORIAL, the Climbing Room with a waking up, cards and a showcase on Tab (tutorial.js)
// The other test rooms are in backups/test-rooms-2026-12-23; Level 1, the Caldera and the Temple in backups/levels-2026-12-23;
// Stage 1 in backups/stage-1-2026-12-23 (its files stay here too: the tutorial uses its safe room).
const LEVEL = (() => {
  let v=null;
  try{v=new URLSearchParams(location.search).get('level');}catch{}
  if(!LEVELS.includes(v)){try{v=localStorage.getItem('cinderfall.level');}catch{}}
  return LEVELS.includes(v)?v:'tutorial';
})();
// In the test rooms nothing you carry runs out: bombs, sticks, the bubble, the rack's weapons. (Crystals for upgrades are
// still mined and spent.) Not in the normal stages.
const ENDLESS=['climb','bomb','safe','rope','worm','turret','spikes','flower','diamond','chute','wind','giant','horse','ring'].includes(LEVEL)||LEVEL==='full'||LEVEL==='journey'||LEVEL==='veteran'/* VET */||LEVEL==='edges'||LEVEL==='wheel'||/^part-/.test(LEVEL);
// Remembers the choice and reloads into it.
function chooseLevel(name){
  if(!LEVELS.includes(name)&&!/^part-[a-z0-9]+$/.test(name))return;
  try{localStorage.setItem('cinderfall.level',name);}catch{}
  if(name===LEVEL)return;
  const url=new URL(location.href);
  url.searchParams.set('level',name);
  location.href=url.href;
}
// The kit a level allows: world.kit lists the items it allows; a level without one has the full kit.
// weapons(kit): the hand-held items in key order (Digit1 is the first); has(kit,item); first(kit): the
// weapon in hand at the start. The pickaxe, the rope and the glider are only in a kit that names them.
const kitRules = (() => {
  const FULL=['gun','flame','rocket','grenade','turret','grapple'],HAND=['gun','flame','rocket','rifle','pick','rope','glider','crystal'];
  const list=kit=>Array.isArray(kit)?kit:FULL;
  const has=(kit,item)=>list(kit).includes(item);
  const weapons=kit=>HAND.filter(w=>has(kit,w));
  const first=kit=>weapons(kit)[0]||'gun';
  return {FULL,HAND,has,weapons,first};
})();
