'use strict';
// THE VETERAN, part 1: the great scar on his foot (?level=veteran): a fork of THE GIANT (journey.js). The same giant, the same walk, the same rules; other is only what stands here: one wide wound in place of five narrow climbs (veteran-walls.js, veteran-rock.js), its camps, its end.
// veteranTrip: what differs from tripRules (journey.js takes it where it is there); veteranLevel: the level; veteranPlay: its play on top of the journey's.
const veteranTrip=(()=>{
  const T=tripRules,{hypot,max,min,floor,sqrt,atan2}=Math,E=edgeRules;
  // LOW: so far under the wound's lower edge one has fallen (m). NEXT: a camp less than so far under the last one counts, too: whoever goes over to another way begins there again.
  // OUTSIDE: so long one may be on his rock beyond the armour (s).
  const LOW=5,NEXT=9,OUTSIDE=.8,rock=q=>journeyRock.at(q);
  // Where one stands in a camp, looking up: {part, at, yaw, pitch}.
  function camp(q,i){const S=rock(q),c=q.camps[i],at=S.place(c.u,c.v+.6,1.25);at[1]=c.v+.05;return {part:q.part,at,yaw:atan2(q.n[0],q.n[1]),pitch:.42};}
  // Which camp is that? -1: none. (u, v: your feet.)
  const near=(q,u,v)=>q.camps.findIndex(c=>Math.abs(v-c.v)<1.1&&Math.abs(u-c.u)<4);
  // All the finest rock of the wound (near.js: hold), what lies nearest to the first camp first. w: how wide a cube is.
  function cubes(q,w){
    const S=rock(q),l=new Map(),c=q.camps[0],add=(u,v,o)=>{const [x,y,z]=[q.n[0]*o+q.s[0]*u,v,q.n[1]*o+q.s[1]*u],k=[x,y,z].map(a=>floor(a/w)),id=k.join(),d=hypot((u-c.u)*.7,v-c.v),m=l.get(id);if(!m)l.set(id,{k,d});else if(d<m.d)m.d=d;};
    for(let v=S.LOW-4;v<=S.TOP+4;v+=2)for(let u=q.mid-q.half-8;u<=q.mid+q.half+8;u+=2){const b=S.shut(u,v);if(b>6)continue;const m=S.base(u,v);for(let o=Math.min(-6,S.high(u,v)-m-5);o<=6;o+=3)add(u,v,m+o);}
    // (And what lies deeper in: the way inside.)
    for(const h of q.holes||[])for(const [u,v,e,r] of h.pts)for(const a of [-r-1,0,r+1])for(const b of [-r-1,0,r+1])add(u+a,v+b,S.base(u,v)+e-r-1);
    return [...l.values()].sort((a,b)=>a.d-b.d).map(q=>q.k);
  }
  // THE STORM (edge.js): only far outside, where the armour ends: the last resort. It blows one back to the nearest place a little inside the edge.
  function storm(q,at,o){
    const K=rock(q),m=q.mid-180,P=q.outline,cu=q.mid,cv=(K.LOW+K.TOP)/2,way=[...P,P[0]].map(([u,v])=>[cu+(u-cu)*.7-m,cv+(v-cv)*.86,1]);
    const c=E.climb({metres:1,way,start:{x:at[0],y:at[1],z:at[2]},out:null,low:-1e9,at:(x,y,z)=>[x*q.s[0]+z*q.s[1]-m,y]}),beyond=(f,y)=>K.shut(f+m,y)-K.WIDE,S={d:0,k:0,u:0,v:0};
    c.beyond=beyond;c.sense=(f,y,d=beyond(f,y))=>d;c.storm=(f,y)=>{const d=S.d=beyond(f,y);S.k=E.ease(0,c.soft,d);[S.u,S.v]=d>-E.NEAR?K.inward(f+m,y):[0,0];return S;};return Object.assign(c,{K,m,belts:[]});
  }
  return (typeof veteranFrame!=='undefined'?veteranFrame.trip:o=>o)/* FRAME: all his parts, not the foot alone (veteran-frame-play.js) */({...T,LOW,NEXT,OUTSIDE,walls:veteranWalls,ALL:1,STEPS:[{id:'scar',climb:1,name:'His foot',more:'Hold on when he moves, also on a ledge'}],camp,near,cubes,storm,start:q=>camp(q,0),low:q=>rock(q).LOW-LOW,past:(q,u,v)=>rock(q).shut(u,v),inside:()=>false,above:()=>false});
})();

function veteranLevel(){
  if(typeof veteranFrame!=='undefined'&&veteranFrame.on)return veteranFrame.level();// FRAME
  const level=tripLevel(),q=level.walls[0],surface=level.surface;
  Object.assign(level,{name:'veteran',revolver:true,treeless:true/* his plain is bare grass (scene.js); what grows on him stays */,sun:[-.62,.50,.42],/* a morning sun, on his right: it shines on the wound (scene.js, night.js) */title:'THE VETERAN',goal:'Climb him',note:'Part 1, the great scar on his foot. Three ways up; one may leave each of them anywhere. Light the camp fires (E): at the last one you lit you start again.',
    // (Armour only where it is: not in the way behind it.)
    surface(at,n){const B=level.body.S,S=journeyRock.at(q);if(level.body.part(q.part)===B.here&&S.metal(...S.uv(at.x+B.at.x,at.y+B.at.y,at.z+B.at.z)))return {kind:'bronze',tile:-1,lean:n.y<-.3,rim:true};return {kind:'stone',tile:-1,lean:n.y<-.3};},
    demo:(scene,p,fight)=>veteranPlay(tripPlay(scene,p,fight,level),p,level,q,scene)});
  return veteranFoot(level,q);
}
// All that stands on his foot, hung into the level. (FRAME: a function of its own: with all his parts in one level the foot comes and goes like the others.)
function veteranFoot(level,q){
  // (No tree of his stands in the long tear, nor where one comes out in it.)
  {const S=journeyRock.at(q),c=q.camps[0];for(const [x,y] of [[33,85],[37,88],[40.5,91],[44,95]])for(const o of [0,8,16])level.keep.push({part:q.part,at:S.place(c.u+x,c.v+y,o),own:o>0});}
  {const m=typeof location!=='undefined'&&typeof jamWheels!=='undefined'&&/[?&]jam=(\d)/.exec(location.search);if(m)jamWheels.try(level,q.id,+m[1]);}// JAM: to try it out on him
  {const m=typeof location!=='undefined'&&typeof slimeSnail!=='undefined'&&/[?&]snail=(\d)/.exec(location.search);if(m)slimeSnail.try(level,+m[1],q.id);}// SNAIL: to try it out on him
  {const m=typeof location!=='undefined'&&typeof tippingPlate!=='undefined'&&/[?&]tip=(\d)/.exec(location.search);if(m)tippingPlate.try(level,+m[1],q);}// TIP: to try it out on him (tip.js)
  if(typeof location!=='undefined'&&typeof grabVines!=='undefined'&&/[?&]vines=1/.test(location.search))grabVines.try(level,q);// VINES: to try them out on him (grab-vines.js); off by default
  giantFoes(level,q.sleepers);giantBolts(level,q.bolts);tornArmour(level,{wall:q,rock:veteranArmourBase,...veteranArmourFoot,marks:level.marks/* FRAME */});giantCrystals(level,q.crystals);if(typeof location!=='undefined'&&typeof sandbagLift!=='undefined'&&/[?&]sandbag=1/.test(location.search))sandbagLift(level,sandbagLift.TRY.map(e=>({...e,wall:q.id})));/* SANDBAG: to try it on him; off by default */if(typeof location!=='undefined'&&typeof giantPistons!=='undefined'&&/[?&]pistons=1/.test(location.search))giantPistons(level,giantPistons.TRY);/* PISTONS: to try them on him; off by default */if(typeof location!=='undefined'&&typeof siegeLadders!=='undefined'&&/[?&]ladders=1/.test(location.search))siegeLadders(level,siegeLadders.TRY,{again:20,key:'KeyE'});/* LADDERS: to try them on him; off by default */if(typeof location!=='undefined'&&typeof rivetPlates!=='undefined'&&/[?&]rivets=1/.test(location.search))rivetPlates(level,rivetPlates.TRY,{again:20,key:'KeyE'});/* RIVET: to try them on him; off by default */if(typeof location!=='undefined'&&typeof oldMines!=='undefined'&&/[?&]mines=1/.test(location.search)){brittleRock(level,brittleRock.TRY,{again:20});oldMines(level,oldMines.TRY,{again:20});}/* MINE: to try them on him; off by default */level.saplings=parts=>veteranGarden.saplings(q,parts);{const m=typeof location!=='undefined'&&typeof warBanner!=='undefined'&&/[?&]banner=(\d)/.exec(location.search);if(m)warBanner.try(level,+m[1],q.id);}/* BANNER: to try it out on him */if(typeof location!=='undefined'&&typeof hisClock!=='undefined'&&/[?&]clock=1/.test(location.search))hisClock.try(level,q.id);/* CLOCK: to try it out on him */{const m=typeof location!=='undefined'&&typeof crab!=='undefined'&&/[?&]crab=(\d)/.exec(location.search);if(m)crab.try(level,+m[1],q);}// CRAB: to try it out on him (crab.js)
  if(typeof location!=='undefined'&&typeof ironTick!=='undefined'&&/[?&]tick=1/.test(location.search))ironTick(level,[ironTick.at(level,q.id)].filter(Boolean));// TICK: to try it out on him (foe-tick.js); off by default
  if(typeof location!=='undefined'&&typeof watchLamp!=='undefined'&&/[?&]lamp=1/.test(location.search)){const c=q.camps[0];watchLamp(level,[{u:c.u+17,v:c.v+19},{cover:true,u:c.u-3,v:c.v+10,h:2.6},{wood:true,u:c.u+2,v:c.v+15}]);}// LAMP: to try it out (foe-lamp.js); off by default
  if(typeof location!=='undefined'&&typeof rustyChains!=='undefined'&&/[?&]chain=1/.test(location.search))rustyChains(level,rustyChains.TRY.map(e=>({...e,wall:q.id})),{again:20});// CHAIN: to try them out on him (chain-fall.js); before the bow: so its eye knows the plate; no key here: E lights the camp fires (camp-fire.js)
  if(typeof location!=='undefined'&&typeof bow!=='undefined'&&/[?&]bow=1/.test(location.search)){const c=q.camps[0];bow(level,[{u:c.u+15,v:c.v+19}],{covers:[{u:c.u-4,v:c.v+10,h:2.6},{u:c.u+1,v:c.v+16},{u:c.u-6,v:c.v+22,loose:true}]});}// BOW: to try it out (foe-bow.js); off by default
  {const m=typeof location!=='undefined'&&typeof falseStone!=='undefined'&&/[?&]stone=(\d)/.exec(location.search);if(m)falseStone.try(level,+m[1],q.id);}// STONE: to try them out on him (false-stone.js)
  {const m=typeof location!=='undefined'&&typeof darkOnes!=='undefined'&&/[?&]dark=(\d)/.exec(location.search);if(m)darkOnes.try(level,+m[1],q.id);}// DARK: to try them out on him (dark-ones.js)
  {const m=typeof location!=='undefined'&&typeof listener!=='undefined'&&/[?&]listener=(\d)/.exec(location.search);if(m)listener.try(level,+m[1]);}// LISTENER: to try it out on him (foe-listener.js)
  {const m=typeof location!=='undefined'&&typeof beetle!=='undefined'&&/[?&]beetle=(\d)/.exec(location.search);if(m)beetle.try(level,+m[1],q.id);}// BEETLE: to try it out on him
  {const m=typeof location!=='undefined'&&typeof sail!=='undefined'&&/[?&]sail=(\d)/.exec(location.search);if(m)sail.try(level,+m[1],q.id);}// SAIL: to try it out on him
  {const m=typeof location!=='undefined'&&typeof polishedIron!=='undefined'&&/[?&]bounce=(\d)/.exec(location.search);if(m)polishedIron.try(level,+m[1],q);}// BOUNCE: to try it out on him (bounce.js)
  {const m=typeof location!=='undefined'&&typeof nestMother!=='undefined'&&/[?&]mother=(\d)/.exec(location.search);if(m)nestMother.try(level,+m[1],q);}// MOTHER: to try her out on him (foe-mother.js)
  if(typeof location!=='undefined'&&typeof carousel!=='undefined'&&/[?&]carousel=1/.test(location.search))carousel(level,carousel.TRY);// CAROUSEL: to try the lying wheel: over the first camp
  if(level.fallsAsked)waterfall(level,level.fallsAsked);// FALL: to try it out on him
  {const m=typeof location!=='undefined'&&typeof warBells!=='undefined'&&/[?&]bells=(\d)/.exec(location.search);if(m)warBells.try(level,+m[1]);}// BELL: to try them out on him (war-bell.js)
  if(typeof location!=='undefined'&&typeof pendulum!=='undefined'&&/[?&]pendulum=1/.test(location.search))pendulum(level,pendulum.TRY);// PENDULUM: to try it out on him
  if(typeof siegeArm!=='undefined'&&typeof location!=='undefined'&&/[?&]siegearm=1/.test(location.search))siegeArm(level,siegeArm.TRY);// SIEGEARM: to try it on his foot (siege-arm.js)
  {const m=typeof location!=='undefined'&&typeof ledgeKeeper!=='undefined'&&/[?&]ledge=(\d)/.exec(location.search);if(m)ledgeKeeper.try(level,+m[1],q.id);}// LEDGE: to try him out on the giant (foe-keeper.js)
  {const m=typeof location!=='undefined'&&typeof moth!=='undefined'&&/[?&]moth=(\d)/.exec(location.search);if(m)moth.try(level,+m[1],q.id);}// MOTH: to try it out on him (foe-moth.js)
  if(typeof slideRope!=='undefined'&&typeof location!=='undefined'&&/[?&]slide=1/.test(location.search))slideRope(level,slideRope.TRY);// SLIDE: to try the slide rope on his foot (slide-rope.js)
  if(typeof harpoon!=='undefined'&&typeof location!=='undefined'&&/[?&]harpoon=1/.test(location.search))harpoon(level,harpoon.TRY);// HARPOON: to try the harpoon gun on his foot (harpoon.js)
  if(typeof floatingPieces!=='undefined'&&typeof location!=='undefined'&&/[?&]pieces=1/.test(location.search))floatingPieces.try(level,q);// PIECES: to try them at his foot (floating-pieces.js)
  if(typeof bronzeMouth!=='undefined'&&typeof location!=='undefined'&&/[?&]mouth=1/.test(location.search)){const c=q.camps[0];bronzeMouth(level,[{u:c.u+13,v:c.v+16,turn:-165,far:12,wall:q.id}]);}// MOUTH: to try it out on his foot (bronze-mouth.js); off by default
  {const m=typeof location!=='undefined'&&typeof thiefBirds!=='undefined'&&/[?&]thief=(\d)/.exec(location.search);if(m)thiefBirds.try(level,+m[1],q.id);}// THIEF: to try it out on him
  return level;
}

// ---------- the play ----------
// Camps, starting again at the last fire one has lit, the end. T: journey.js's (tripPlay). .veteran: {camp: where one starts again (0 at first, lit or not), met: the fires that burn, done}. (How one is lit: camp-fire.js: campHearth.)
// o: FRAME: its place among the parts: {start: where one is set down (level.PLACES), camp, lit, done: as it was saved, saved(i, S): that fire burns now, finish(S): the last one does, step(code, S) -> true: over the end of this part (keys 2, 3), anew(): from the very beginning}.
function veteranPlay(T,p,level,q,scene,o=null){
  const R=veteranTrip,J=T.journey,B=level.body.S,K=journeyRock.at(q),start=o?o.start:level.PLACES[0],X=fireRules,bare=q.fires===false/* (a wall without fires: there one's way is saved as one comes to a camp) */,S={camp:0,met:new Set(o&&o.lit||[]),done:!!o&&!!o.done,card:false,said:0,out:0},say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const stand=i=>{S.camp=i;const c=R.camp(q,i);Object.assign(start,{at:c.at,yaw:c.yaw,pitch:c.pitch});};
  const css=document.createElement('style');css.textContent=`#vetCamp,#vetEnd{position:fixed;left:0;right:0;pointer-events:none;text-align:center;font:400 calc(var(--u,2px)*21)/calc(var(--u,2px)*24) Thin,Arial,sans-serif;color:#fff3e0;text-shadow:0 2px 6px #000,0 0 2px #000;opacity:0;transition:opacity .4s}#vetCamp{top:15%}
#vetEnd{top:22%;color:#f6ead6}#vetEnd b{display:block;font-weight:400;font-size:calc(var(--u,2px)*42);line-height:calc(var(--u,2px)*50);color:#fff3e0}#vetEnd span{display:inline-block;padding:calc(var(--u,2px)*6) calc(var(--u,2px)*16);background:#0b0705b8}#vetCamp small{display:block;font-size:calc(var(--u,2px)*14);line-height:calc(var(--u,2px)*17);color:#ecd9bb}#vetEnd.on,#vetCamp.on{opacity:1}`;document.head.appendChild(css);
  const div=id=>{const e=document.createElement('div');e.id=id;document.body.insertBefore(e,document.querySelector('main'));return e;},word=div('vetCamp'),last=div('vetEnd');
  const card=on=>{if(o){if(on)o.finish(S);return;}/* FRAME */S.card=on;if(on)last.innerHTML=`<span><b>Part 1 is done</b>Time ${R.time(J.t)} · Falls ${J.falls}<br>Climb on where you like · - : from the start again</span>`;last.classList.toggle('on',on);};
  const tell=(big,small='')=>{word.innerHTML=big+(small?`<small>${small}</small>`:'');S.said=X.SAID;};
  // From now on one starts again at camp i, if it does not lie far under the last one.
  function save(i){
    const first=!S.met.has(i),yes=X.saves(q.camps,S.camp,i,R.NEXT);S.met.add(i);if(yes)stand(i);if(o)o.saved(i,S);/* FRAME */
    if(first)tell(...yes?['Saved',q.camps[i].name]:['The fire burns','You start again higher up: '+q.camps[S.camp].name]);if(i===q.camps.length-1&&!S.done){S.done=true;S.shown=0;S.said=0;card(true);}
  }
  // At a camp whose fire burns one starts again there, too: who has gone over to another way. (On its floor, or hanging at it with the feet on it.)
  function camps(dt){
    S.said=Math.max(0,S.said-dt);word.classList.toggle('on',S.said>0);
    if(S.card&&(S.shown+=dt)>9)card(false);
    if(B.wait||J.to!==null||B.here!==level.body.part(q.part)){S.out=0;return;}
    const [u,v]=K.uv(p.x+B.at.x,p.y+B.at.y,p.z+B.at.z);
    // (Beyond the armour is his bare rock, too: whoever comes to rest there has fallen: back to the last camp.)
    S.out=(p.ground||T.climb.active)&&K.shut(u,v)>K.WIDE+.5?S.out+dt:0;if(S.out>R.OUTSIDE){S.out=0;J.fall();return;}
    if(!(p.ground||T.climb.state.footed))return;const i=R.near(q,u,v);if(i<0||i===S.camp&&(S.met.has(i)||!bare)||!bare&&!S.met.has(i))return;if(X.saves(q.camps,S.camp,i,R.NEXT))save(i);
  }
  function key(code){
    if(hearth&&hearth.key(code))return 'eat';
    // (3, 2: the next camp, the one before: to look at a place at once.)
    if(o&&o.step(code,S))return 'eat';// FRAME
    if(code==='Item:next'||code==='Item:before'){if(J.to===null){stand(Math.max(0,Math.min(q.camps.length-1,S.camp+(code==='Item:next'?1:-1))));J.pass(J.step);}return 'eat';}
    if(code==='Minus'&&o)return o.anew();/* FRAME */if(code==='Minus'){S.met.clear();S.done=false;card(false);stand(0);}
    return T.key(code);
  }
  const nav=o&&!o.first?null:document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace('Next climb','Next camp').replace('The climb before','The camp before').replace('This climb again','Your last fire again')+'<span><kbd>E</kbd> Light the camp fire: your way is saved</span>';
  document.body.classList.add('level-journey');// (its letters)
  // (&camp=2: it begins there.)
  if(o)stand(Math.min(q.camps.length-1,o.camp||0));// FRAME
  {const c=!o&&/[?&]camp=(\d)/.exec(location.search);if(c){stand(Math.min(q.camps.length-1,+c[1]));J.go(0);}}
  const ropes=veteranGarden.ropes(T,p,level,q),wood=level.world?veteranGarden.wood(scene,q,level.world):null;
  if(typeof giantGap!=='undefined'){const was=giantGap.bare,dark=veteranGarden.inside(q);giantGap.bare=(n,x,y,z)=>n===q.part&&dark(x*10,y*10,z*10)||was(n,x,y,z);}// (meadow.js: no grass in there)

  const lamps=typeof veteranCamps!=='undefined'?veteranCamps(scene,q,level.world):null;let then=performance.now();
  const hearth=lamps?campHearth(T,p,level,q,lamps.fires,{lit:S.met,save}):null;Object.assign(S,{save,tell,fire:hearth?hearth.S:X.make()});
  return Object.assign(Object.create(T),{veteran:S,stand,/* (for the bots) */toCamp(i){stand(i);J.go(J.step);},key,view(camera){T.view(camera);const now=performance.now(),dt=Math.min(.1,Math.max(0,now-then)/1000);then=now;if(hearth)hearth.crouch(camera);if(lamps)lamps.view(camera,level.body,dt,S.met);if(hearth)hearth.burns();if(wood)wood(level.body);},update(dt){T.update(dt);ropes.step(dt);if(hearth)hearth.step(dt);camps(dt);},halt(){T.halt();if(hearth)hearth.halt();},off(){if(hearth)hearth.off();const L=level.world&&level.world.world.giant.tech&&level.world.world.giant.tech.lights;if(L&&lamps)for(const f of lamps.fires.all){const i=L.indexOf(f.l);if(i>=0)L.splice(i,1);}}/* FRAME: one has left this part */,oldRopes:ropes});
}
if(typeof module!=='undefined')module.exports={veteranTrip};
