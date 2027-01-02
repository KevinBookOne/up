'use strict';
// Which level this page plays: ?level=tutorial (or any name in LEVELS) in the address wins, then the choice
// remembered from the start menu, then the Tutorial. Changing level reloads the page (see chooseLevel).
const LEVELS=[];
LEVELS.push('safe');// SAFE ROOM, the safe spot: shield, weapon rack, upgrade station (safe-room.js, safe.js)
LEVELS.push('bomb');// BOMB ROOM, bombs that blow the rock away (bomb-room.js, bomb.js)
LEVELS.push('climb');// CLIMBING ROOM, two pickaxes up a winding cave (cave-room.js, cave.js, climb.js)
LEVELS.push('rope');// ROPE STICK, a stick with a rope to swing on (rope-stick-room.js, rope-stick.js)
LEVELS.push('worm');// WORM ROOM, a worm that digs in the rock (worm-room.js, worm.js, worm-art.js)
LEVELS.push('vines');// GRABBING VINES, living vines that get whoever climbs there, and the oil lamp that burns them away (vines-room.js, grab-vines*.js, oil-lamps*.js, vines-sound.js, shot-shine.js, level-frame.js; its rock and light: parts/kit*.js)
LEVELS.push('turret');// TURRET, it stands and shoots (turret-room.js, turret.js, turret-art.js)
LEVELS.push('tick');// IRON TICK, a war machine that walks on him and shoots three arrows (foe-tick-room.js, foe-tick.js, foe-tick-look.js, foe-tick-sound.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('spikes');// SPIKE ROOM, walls that stab whoever climbs on them (spike-room.js, spikes.js, spikes-art.js)
LEVELS.push('flower');// FLOWER ROOM, the man-eating flower (flower-room.js, flower.js, flower-art.js, flower-sound.js)
LEVELS.push('diamond');// DIAMOND ROOM, the big diamond that plugs a hole (diamond-room.js, diamond.js, diamond-art.js, diamond-foes.js, diamond-sound.js)
LEVELS.push('chute');// PARACHUTE ROOM, a deep fall opens it by itself (chute-room.js, chute.js)
LEVELS.push('lamp');// WATCH LAMP, an old war machine on a long neck: where its light finds you it shoots (foe-lamp-room.js, foe-lamp.js, foe-lamp-look.js, foe-lamp-sound.js, foe-lamp-covers.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('wind');// WIND WALL, a circle of wind one cannot walk out of (wind-room.js, wind-wall.js, wind-plain.js, wind-sound.js)
LEVELS.push('giant');// GIANT, a leg of the walking giant: he moves, you slide (giant-leg.js, giant-room.js, giant-art.js, giant-sound.js, carry.js)
LEVELS.push('bow');// SIEGE BOW, an old enemy bow that still sticks in him and still shoots (foe-bow-room.js, foe-bow.js, foe-bow-look.js, foe-bow-sound.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('crab');// ARMOUR CRAB, a huge kind crab that carries one up and down on him (crab*.js; on the small leg of 'giant')
LEVELS.push('tip');// TIPPING PLATE, a loose armour plate on a hinge: it sinks where one stands (tip*.js; on the small leg of 'giant')
LEVELS.push('stone');// THE FALSE STONE, a creature that looks like a good hold and walks off with a pickaxe (false-stone*.js; on the small leg of 'giant')
LEVELS.push('listener');// THE LISTENER, a blind creature in a hole of the giant: it hears (foe-listener*.js, noise.js; on the small leg of 'giant')
LEVELS.push('lava','lava-wave','lava-rock','lava-air','lava-fall');// LAVA: HIS LAVA, four things: a wave to cross, new rock to climb, hot air that throws one up, a lava fall to go behind; side by side, and each alone (lava*.js)
LEVELS.push('fall');// HIS WATERFALL, it presses one down and stops with each of his steps (waterfall*.js; on the small leg of 'giant')
LEVELS.push('bells');// WAR BELLS, two old bells and the listener between them: only a bell draws it away (war-bell*.js, foe-listener*.js, noise.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('horse');// WIND HORSE, a horse of wind to call and ride, and a foot of the giant to catch up with (horse-room.js, horse-ride.js, horse.js, horse-gait.js, horse-plain.js, horse-sound.js)
LEVELS.push('ring');// WIND RING, a ring of wind that throws you: round a broken tower, down through it, far out and back (ring-room.js, ring-rules.js, ring-play.js, ring-art.js, ring-tower.js, ring-plain.js, ring-sound.js)
LEVELS.push('bird');// THE BIG BIRD, it comes by, one hangs from it and lets go over the next rock (bird-room.js, bird.js, bird-shape.js, bird-look.js, bird-play.js, bird-sound.js; the plain: ring-room.js)
LEVELS.push('edges');// BORDERS, one climb on the giant and what ends it: armour, a storm, one way out, a fall (edge-room.js, edge.js, edge-leg.js, edge-look.js, edge-iron.js, edge-grow.js, edge-art.js, edge-sound.js, edge-auto.js)
LEVELS.push('wheel');// HIS HIP, the climb on his machines: a chain, a rod, the great wheel (wheel-room.js, wheel-rules.js, wheel-play.js, wheel-rock.js, edge-rock.js, wheel-art.js, wheel-forms.js, wheel-scene.js, wheel-sky.js, wheel-life.js, wheel-sound.js)
LEVELS.push('slide');// SLIDE ROPE, an old rope of the war over a gap in him: a pick over it, and down (slide-rope-room.js, slide-rope.js, slide-rope-look.js, slide-rope-sound.js; rope-ride.js, rope-legs.js, old-kit.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('chain');// THE CHAIN, a bridge and an armour plate that hang on one rusty chain: shoot it (chain-fall*.js; level-frame.js, level-solid.js, shot-shine.js, old-kit.js; its room: the kit of his parts)
LEVELS.push('harpoon');// HARPOON GUN, an old gun that shoots a rope over to where you want it (harpoon-room.js, harpoon.js, harpoon-look.js, harpoon-sound.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('mouth');// BRONZE MOUTH, old cannons that spit burning rock one way only, in a rhythm (bronze-mouth*.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('carousel');// LYING WHEEL, a wheel one shoots, that brings its platform (CAROUSEL: src/parts/carousel.js, carousel.js, shot-shine.js, and the kit of his parts)
LEVELS.push('secret');// THE SECRET WAY, cracked rock that only a bomb opens, and a path inside him behind it (secret-*.js, brittle-rock.js, bomb.js; its rock and light: parts/kit*.js)
LEVELS.push('mine');// THE OLD MINE, left from the war: it ticks and blinks as one comes near, and goes off; shot from far it opens a way (old-mine*.js, brittle-rock.js; its rock and light: parts/kit*.js)
// PART-NAME, one of his parts alone (src/parts/NAME.js, CONTRACT.md): any name, only the one that is asked for (src/parts/kit*.js)
try{const v=new URLSearchParams(location.search).get('level')||localStorage.getItem('cinderfall.level')||'';if(/^part-[a-z0-9]+$/.test(v))LEVELS.push(v);}catch{}
LEVELS.push('full');// GIANT, FULL SIZE, all 10,000 m of him to climb (full-room.js, giant/, docs/concepts/stone-giant)
LEVELS.push('journey');// THE GIANT, the journey: from his foot to his eye, five climbs on him while he walks (journey*.js, and all of 'full')
LEVELS.push('veteran');// THE VETERAN, a fork of the journey: one wide wound at his foot, three ways up (veteran*.js, and all of 'journey')
LEVELS.push('sandbag');// SANDBAG: an old lift, held down by a bag of sand: a hole in it, and it carries you up (sandbag-lift.js, sandbag-look.js, sandbag-room.js; on the giant: kit-on-him*.js)
LEVELS.push('hand');// THE VETERAN, part 6: his hand, at night, by the light of his eye (veteran-hand*.js, and all of 'veteran')
LEVELS.push('pistons');// THE GREAT PISTONS, outside on him: a shot at its valve shoots one 9 m up (pistons-room.js, giant-pistons.js, giant-parts.js, parts/pistons.js, level-frame.js, shot-shine.js; on the giant: kit-on-him*.js)
LEVELS.push('tendon1');// ONETENDON: two single tendons that throw you up (tendon-room.js, one-tendon.js, parts/tendon.js)
LEVELS.push('snail');// SLIME SNAIL, as long as a cart, its wet slime holds no pick; its shell carries you (slime-snail*.js; on the small leg of 'giant')
LEVELS.push('thief');// THIEF BIRD, it steals a blue crystal from your belt; shoot, and it drops it (thief*.js; on the small leg of 'giant')
LEVELS.push('nest');// CREATURENEST, small creatures keep coming out of it (foe-nest*.js; on the small leg of 'giant')
LEVELS.push('ladders');// THE SIEGE LADDERS, old ladders from the war; pale steps break (ladders-room.js, siege-ladders*.js, ladder-sound.js, level-frame.js, level-solid.js; its rock and light: parts/kit*.js)
LEVELS.push('rivet');// THE LAST RIVET, a plate of his armour that hangs on one rivet: shot off it falls, and behind it is a way (rivet-room.js, rivet-plates*.js, rivet-sound.js, shot-shine.js, level-frame.js; its rock and light: parts/kit*.js)
LEVELS.push('sail');// THE SAIL, a great skin that glides, and wraps itself round you (foe-sail*.js; on the small leg of 'giant')
LEVELS.push('beetle');// SHIELD BEETLE, a scale of the giant's armour that flies up and rams you (foe-beetle*.js; on the small leg of 'giant')
LEVELS.push('dark');// DARK: THE DARK ONES, small, black, afraid of every light; they pull your picks out in the dark (dark-ones*.js; on the small leg of 'giant', by night)
LEVELS.push('mother');// NEST MOTHER, as big as a house, she lies across the way; only a bell draws her off (foe-mother*.js, noise.js; on the small leg of 'giant')
LEVELS.push('ledge');// THE LEDGE KEEPER, an old sentry of stone hidden in the wall behind his shield: he rams you far, then comes slowly; shoot the shield aside, then him; off his ledge with him (foe-keeper*.js, level-frame.js; its rock and light: parts/kit*.js)
LEVELS.push('part3','part4','part5');// The tutorial's bombs, its safe room and its drill, each alone while it is being built (tutorial.js, SPANS)
LEVELS.push('tutorial');// TUTORIAL, the Climbing Room with a waking up, cards and a showcase on Tab (tutorial.js)
LEVELS.push('banner');// WAR BANNER, a rolled-up banner high on him: shoot its cord, and climb the cloth (war-banner-room.js, war-banner.js, war-banner-look.js, war-banner-sound.js; old-kit.js, level-frame.js, shot-shine.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('siegearm');// SIEGE ARM, the throwing arm of an old war machine on him: into its spoon, strike the rope, fly (siege-arm-room.js, siege-arm.js, siege-arm-look.js, siege-arm-sound.js, old-kit.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('clock');// HIS CLOCK, a great dial in his shoulder whose hands go only when one shoots its catch (his-clock*.js; old-kit.js, level-frame.js, shot-shine.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('pendulum');// PENDULUM, a weight on a long chain that swings one over a gap (src/parts/pendulum.js, pendulum.js, and the kit of his parts)
LEVELS.push('moth');// THE MOTH, a great old moth that every shot throws back (foe-moth*.js, noise.js; on the small leg of 'giant')
LEVELS.push('jam');// JAM THE WHEELS, great gear wheels in his armour that a rope stick stops for a while (jam-wheels*.js; old-kit.js, level-frame.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('bounce');// BOUNCING SHOT, shields of polished iron on him: a bullet flies on from them as light would, round the corner (bounce-room.js, bounce.js, bounce-look.js, bounce-sound.js; its light: parts/kit-sky.js, kit-looks.js)
LEVELS.push('pieces');// FLOATING PIECES, blocks of his broken crown that hang round his head: his steps throw you from one to the next (floating-pieces-room.js, floating-pieces.js, -look.js, -sound.js; old-kit.js, level-frame.js; parts/kit-sky.js, kit-looks.js)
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
const ENDLESS=['climb','bomb','safe','rope','worm','turret','spikes','flower','diamond','chute','wind','giant','horse','ring'].includes(LEVEL)||LEVEL==='full'||LEVEL==='journey'||LEVEL==='veteran'/* VET */||LEVEL==='hand'||LEVEL==='edges'||/^lava\b/.test(LEVEL)/* LAVA */||LEVEL==='lamp'/* LAMP */||LEVEL==='sandbag'/* SANDBAG */||LEVEL==='pistons'/* PISTONS */||LEVEL==='tendon1'/* ONETENDON */||LEVEL==='pendulum'/* PENDULUM */||LEVEL==='bow'/* BOW */||LEVEL==='slide'/* SLIDE */||LEVEL==='harpoon'/* HARPOON */||LEVEL==='mouth'/* MOUTH */||LEVEL==='chain'/* CHAIN */||LEVEL==='mine'/* MINE */||LEVEL==='secret'/* SECRET */||LEVEL==='ladders'/* LADDERS */||LEVEL==='rivet'/* RIVET */||LEVEL==='ledge'/* LEDGE */||LEVEL==='vines'/* VINES */||LEVEL==='bird'||LEVEL==='wheel'||LEVEL==='tick'/* TICK */||LEVEL==='jam'/* JAM */||LEVEL==='snail'/* SNAIL */||LEVEL==='thief'/* THIEF */||LEVEL==='nest'/* CREATURENEST */||LEVEL==='crab'/* CRAB */||LEVEL==='tip'/* TIP */||LEVEL==='clock'/* CLOCK */||LEVEL==='banner'/* BANNER */||LEVEL==='siegearm'/* SIEGEARM */||LEVEL==='stone'/* STONE */||LEVEL==='listener'/* LISTENER */||LEVEL==='sail'/* SAIL */||LEVEL==='beetle'/* BEETLE */||LEVEL==='moth'/* MOTH */||LEVEL==='dark'/* DARK */||LEVEL==='fall'/* FALL */||LEVEL==='mother'/* MOTHER */||LEVEL==='bells'/* BELL */||LEVEL==='bounce'/* BOUNCE */||LEVEL==='pieces'/* PIECES */||LEVEL==='carousel'/* CAROUSEL */||/^part-/.test(LEVEL);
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
