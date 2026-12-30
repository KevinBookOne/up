'use strict';
// NOISE, one thing for all: what is loud says so here, and whoever has ears is told. Plain, no sound of its own, no drawing (Node-tested).
// The owner's rule (29 December): what YOU do brings them to YOU: a shot, picks, a hard landing, a bomb; where a bullet strikes, nothing is heard. Only a BELL draws them somewhere else.
//   giantNoise.yours(p, loud, kind)            you were loud: p: {x, y, z}: where you stand or hang (the same as game.p); they come to where you are just now.
//   giantNoise.make(place, loud, kind, stays)  something else is loud there. place: {x, y, z} or [x, y, z] in your frame (the same as p.x, p.y, p.z). kind 'bell': they go there, and stay `stays` seconds (nothing given: as long as each likes). Any other kind: told to all, but nobody goes there.
//   giantNoise.on(f) -> off()                  f({at: [x, y, z], loud, kind, yours, stays}) is called at once, each time. off(): it listens no more.
//   giantNoise.calls(e)                        does one go to such a noise? (yours, or a bell)
// loud: so many metres off it is still heard; LOUD: the usual ones. Up to SMALL it is a small noise: one alone wakes nobody; louder wakes at once whoever is that near.
// Who makes it: gun, picks, a hard landing (climb-room.js: one line each), bomb (bomb-room.js), and each thing of its own. A bell: `if(typeof giantNoise!=='undefined')giantNoise.make(at,giantNoise.LOUD.bell,'bell',6);`
const giantNoise=(()=>{
  const LOUD={pick:12,land:13,shot:40,bell:60,blast:70,horn:90},SMALL=12,LURES=['bell'];
  // HARD: from this speed on one lands hard (m/s; 9: a fall of 2 m, no jump on level ground is so fast), each m/s more is heard MORE m farther, most: MOST. CHEST: so high over your feet it is.
  const HARD=9.4,MORE=1.6,MOST=30,CHEST=1.4,ears=new Set();
  // The last ones, newest first, to look at (bots, tests).
  const last=[];
  function make(at,loud,kind='',stays=0,yours=false){
    const p=Array.isArray(at)?at.slice(0,3):[at.x,at.y,at.z];if(!(loud>0)||!p.every(Number.isFinite))return null;
    const e={at:p,loud,kind,yours,stays:stays>0?stays:0};last.unshift(e);if(last.length>40)last.pop();for(const f of [...ears])f(e);return e;
  }
  const yours=(p,loud,kind='')=>make([p.x,p.y+CHEST,p.z],loud,kind,0,true);
  const on=f=>{ears.add(f);return ()=>ears.delete(f);},calls=e=>e.yours||LURES.includes(e.kind);
  // What a landing at v m/s is heard: metres, 0: soft.
  const landing=v=>v<HARD?0:Math.min(MOST,LOUD.land+(v-HARD)*MORE);
  // What the climbing tells (climb.js: on(event, data)), as noise. p: you.
  function climb(e,d,p){
    if(e==='bite'||e==='bounce'||e==='attack'&&(d.ok||d.near&&d.near.at)||e==='whiff'&&d.near)yours(p,LOUD.pick,'pick');
    else if(e==='shot')yours(p,LOUD.shot,'shot');
  }
  function land(p,v){const l=landing(v);if(l)yours(p,l,'land');}
  return {LOUD,SMALL,HARD,LURES,make,yours,on,calls,climb,land,landing,last,get ears(){return ears.size;}};
})();
if(typeof module!=='undefined')module.exports={giantNoise};
