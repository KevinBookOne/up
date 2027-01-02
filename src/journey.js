'use strict';
// THE GIANT (?level=journey): from his foot to his eye, 9,871 m, while he walks. Five climbs on rock made for it (journey-rock.js, journey-walls.js); at the end of each a door or a ring of wind takes one on. All else is the giant at full size (full-room.js).
// tripRules: the chain and what counts as a fall (pure, Node-tested); tripLevel: the level; tripPlay: its play.
const tripRules=(()=>{
  // The chain, step by step. climb: a wall of journey-walls.js: what the small line says (name; more: and under it). What he does to you is the same everywhere, and the same as on the practice leg (carry.js): a climb is harder by its rock only.
  // place: only a spot to stand on (part, at, yaw, pitch). ring: at its end stands a ring of wind that flies one on (journey-fly.js: WAYS); else a door.
  // THE BORDERS of a climb (armour, storm, the glowing hole) are hung in here, one entry for each: start and door: journey-walls.js (ledges[0], door), the region: past(q, u, v) below, its lower edge: low(q).
  const STEPS=[{id:'foot',climb:1,name:'His foot',more:'Hold on when he moves, also on a ledge'},{id:'knee',climb:2,name:'His knee',ring:'hip'},{id:'hip',climb:3,name:'His hip'},{id:'core',climb:4,name:'The core'},
    {id:'shoulder',name:'His shoulder',place:{part:'chest',at:[903.5,1847.05,-433.2],yaw:Math.PI,pitch:.02,flat:[903.5,1847,-428,7.5]},ring:'head'},{id:'head',climb:5,name:'His head'}],ALL=5;
  // BORDER: so far to each side of the way it is calm (m). LOW: so far under the rock one can climb (24 m of it lie under the start) one has fallen (m); AWAY: or so far out from the wall. IN: so far inside the door one is through. DARK: s until it is dark.
  const LOW=4,AWAY=130,BORDER=10,SURE=20,AHEAD=26,IN=1.2,DARK=.3,SAID=6;
  // HOLDS: what hanging by two picks and by one costs here (per s): as before ENERGY18, when its five walls were made and measured: with less strength nobody gets up his head. In ?level=journey alone: the Veteran, his hand and the start are made by tripLevel, too, and keep climb.js's own.
  const HOLDS={TWO:5,ONE:9},holds=level=>level==='journey'?HOLDS:null;
  const wall=(walls,id)=>walls.find(q=>q.id===id);
  // Metres past the border of a climb (less than 0: here one may climb). q: the wall. The one place that says where.
  const past=(q,u,v)=>journeyRock.at(q).far(u,v);
  const low=q=>journeyRock.at(q).LOW-LOW;
  // Where one stands at the start: on the first ledge, looking up the way. {part, at, yaw, pitch}
  function start(q){
    const S=journeyRock.at(q),l=q.ledges[0],at=S.place(l.u,l.v+.5,Math.min(1.5,l.d*.5));at[1]=l.v+.05;
    // (Its face, and a little to where the way goes.)
    const [u,v]=q.way[Math.min(2,q.way.length-1)],to=S.place(u,v),dx=to[0]-at[0],dz=to[2]-at[2],into=[-q.n[0],-q.n[1]],x=dx/Math.hypot(dx,dz)*.6+into[0],z=dz/Math.hypot(dx,dz)*.6+into[1];
    return {part:q.part,at,yaw:Math.atan2(-x,-z),pitch:.42};
  }
  const inside=(q,x,y,z)=>{const S=journeyRock.at(q),[u,v,w]=S.uv(x,y,z),D=S.door;return !!D&&!q.door.ring&&Math.abs(u-q.door.u)<D.w+.4&&v>q.door.v-.6&&v<q.door.v+D.h&&w<D.out-IN&&w>D.out-D.deep-1;};
  // The cubes of finest rock of a whole climb (near.js: hold), from its start up: SURE m to both sides of the way, all the iron and a little more. w: how wide a cube is.
  const cubes=(q,w)=>{const l=new Map(),add=(x,y,z)=>{const c=[x,y,z].map(v=>Math.floor(v/w));l.set(c.join(),c);};
    if(q.flat){const [X,Y,Z,r]=q.flat,R=r+17;for(let x=-R;x<=R;x+=w/3)for(let z=-R;z<=R;z+=w/3)for(let y=-14;y<=14;y+=w/3)add(X+x,Y+y,Z+z);return [...l.values()];}
    const S=journeyRock.at(q);for(let v=S.LOW-12;v<=S.TOP+7;v+=3)for(let e=-SURE;e<=SURE;e+=3){const u=S.at0(v)+e,m=S.base(u,v);for(let o=-7;o<=7;o+=3.5)add(q.n[0]*(m+o)+q.s[0]*u,v,q.n[1]*(m+o)+q.s[1]*u);}
    return [...l.values()];};
  // THE STORM of a climb (edge.js), told by metres aside and up on the wall: "bearings" of a metre each, 180 in the middle of the way. Over the iron one feels what lies so far from the way (BORDER), no more. Its own border is the iron's outer edge, everywhere:
  // from there on, on bare rock, it takes one off within one to two seconds (GRIP: so far past its border it is told there, m; SOON: so much rock until then; beside a belt a metre of it counts half). (Before, it began by the way alone: beside the iron a strip was left where one could hold on, and climb round a belt.)
  // at: the start in his part's metres. hands(): where picks are in, [[u, v] ..]: who stands over the iron and reaches past it is out there, too. passed(belt): whether one has been above it in this try: else it sets one down on the ledge under it, never higher.
  const GRIP=5.8,SOON=.12;
  function storm(q,at,{hands=()=>[],passed=()=>true}={}){
    const K=journeyRock.at(q),E=edgeRules,m=q.way.reduce((s,w)=>s+w[0],0)/q.way.length-180,belts=[...q.belts||[]].sort((a,b)=>a.v0-b.v0);
    const c=E.climb({metres:1,way:q.way.map(([u,v])=>[u-m,v,BORDER]),start:{x:at[0],y:at[1],z:at[2]},out:null,low:-1e9,at:(x,y,z)=>[x*q.s[0]+z*q.s[1]-m,y],calm:(f,y)=>Math.max(0,K.WIDE-K.shut(f+m,y))}),was={...c};
    const out=(f,y)=>K.side(f+m,y)-K.WIDE,told=(d,e)=>e<=0?d:d+(Math.max(d,GRIP+e)-d)*E.ease(0,SOON,e);
    c.beyond=(f,y)=>told(was.beyond(f,y),out(f,y));c.sense=(f,y,d=c.beyond(f,y))=>was.sense(f,y,d);
    c.storm=(f,y)=>{const s=was.storm(f,y);let e=out(f,y);for(const [u,v] of hands())if(Math.hypot(u-m-f,v-y)<2.2)e=Math.max(e,K.side(u,v)-K.WIDE+SOON);if(e>0){s.d=told(s.d,e);s.k=E.ease(0,c.soft,s.d);if(!s.u&&!s.v)s.u=Math.sign(K.at0(y)-m-f)||1;}return s;};
    // (Heights here are those of the hands: 1.1 m over the feet.)
    c.home=(f,y)=>{const b=was.home(f,y),no=belts.find(z=>!passed(z));if(no&&b[1]>no.from+1.5){const l=q.ledges.find(l=>Math.abs(l.v-no.from)<.1);b[0]=l.u-m;b[1]=no.from+1.5;b[2]=Math.hypot(b[0]-f,b[1]-y);}return b;};
    return Object.assign(c,{K,m,belts});
  }
  // Whether one is above a belt, inside the iron: stands there, or holds on over its edge. (picks: [[u, v] ..])
  const above=(K,b,u,v,stands,picks)=>stands&&v>b.v1-.3&&K.side(u,v)<1.5||picks.some(([a,h])=>h>b.v1+.1&&K.side(a,h)<0);
  const time=s=>{s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  return {STEPS,ALL,BORDER,SURE,AHEAD,cubes,LOW,AWAY,IN,DARK,SAID,GRIP,holds,wall,past,low,start,inside,storm,above,time};
})();

function tripLevel(){
  const VINES=1e-6,R=typeof veteranTrip!=='undefined'?veteranTrip:tripRules/* VET */,level=fullLevel(),walls=[...R.walls||journeyWalls,...R.STEPS.filter(s=>s.place).map(s=>({id:s.id,part:s.place.part,flat:s.place.flat,ring:true}))];
  const bolts=typeof giantBolts!=='undefined'&&typeof location!=='undefined'&&/[?&]bolts=1/.test(location.search)?giantBolts.TRY:null;if(bolts)walls[0].bumps=giantBolts.bumps(bolts);// VET: to try the giant bolts at his foot (veteran-bolts.js)
  const falls=typeof waterfall!=='undefined'?waterfall.asked(walls):null;// FALL: to try it out on him (waterfall.js)
  const starts=R.STEPS.map(c=>{const q=c.climb?R.wall(walls,c.id):null,s=q?R.start(q):c.place||c.spot/* FRAME: a part that is not there yet: about here */;return {id:c.id,title:c.name,name:c.name.toLowerCase(),part:s.part,at:s.at,yaw:s.yaw,pitch:s.pitch,high:0,wall:q};});
  // Nothing grows where one climbs, nor in the stretch under it (trees.js, meadow.js): places all along each way.
  const keep=[];for(const q of walls){if(q.flat)continue;const S=journeyRock.at(q);for(let v=S.LOW-4;v<=S.TOP+2;v+=5)for(const a of [-9,0,9])for(const o of [0,12,24])keep.push({part:q.part,at:S.place(S.at0(v)+a,v,o),own:!!(a||o)});}/* (own: only what stands on this part of him) */
  // (Where one glides back to, under each start, and up the climb: what stands on other parts of him does not reach in there either, all through his step: his thigh comes up under his hip.)
  for(const q of walls)if(!q.flat){const S=journeyRock.at(q);for(let v=S.LOW;v<=S.TOP;v+=v<q.ledges[0].v+8?9:22)for(const o of [4,18,32])keep.push({part:q.part,at:S.place(S.at0(v),v,o),own:2});}
  for(const s of starts)if(!s.wall&&s.part)keep.push({part:s.part,at:s.at});
  Object.assign(level,{
    name:'journey',revolver:true,holds:R.holds(typeof LEVEL==='undefined'?'':LEVEL),title:'THE GIANT',goal:'Climb him',note:'From his foot to his eye. He walks. Look for the warm light: there the way goes on.',walls,PLACES:starts,keep,
    // The vines on the faces are those of journey-vines.js; of the small ones that hang everywhere else on him (look.js) there are none here (VINES: so many times as many).
    bare(part,x,y,z,ny,die){for(const q of walls){if(q.part!==part||q.flat)continue;const S=journeyRock.at(q),[u,v]=S.uv(x,y,z);const b=S.shut(u,v);if(b>S.WIDE+1)continue;if(b>-.4)return true;const D=q.door;if(D&&Math.abs(u-D.u)<2.6&&v>D.v+.4&&v<D.v+5.2)return true;return ny<-.15||VINES;}return 0;},
    // What a pick meets: iron all round a climb: there it bounces; and one that is dragged against it catches in its rail (rim: climb.js).
    surface(at,n){const B=level.body.S,lean=n.y<-.3;for(const q of walls){if(q.flat||level.body.part(q.part)!==B.here)continue;const S=journeyRock.at(q),[u,v,w]=S.uv(at.x+B.at.x,at.y+B.at.y,at.z+B.at.z);if(v<S.LO||v>S.HI)continue;const b=S.shut(u,v);if(b>-.03&&b<S.WIDE+.4&&Math.abs(w-S.plain(u,v))<6)return {kind:'bronze',tile:-1,lean,rim:true};}return {kind:'stone',tile:-1,lean};},
    demo:(scene,p,fight)=>tripPlay(scene,p,fight,level),
  });
  if(typeof location!=='undefined'&&typeof giantFoes!=='undefined'){const m=/[?&]foes=(\d+)/.exec(location.search);if(m)giantFoes(level,giantFoes.few(+m[1]));}// VET: sleeping creatures, to try them out (veteran-foes.js)
  if(typeof location!=='undefined'&&typeof jamWheels!=='undefined'&&!R.walls){const m=/[?&]jam=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(m)jamWheels.try(level,c?c[1]:'foot',+m[1]);}// JAM: to try it out on him (jam-wheels.js)
  if(typeof location!=='undefined'&&typeof warBanner!=='undefined'&&!R.walls){const m=/[?&]banner=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(m)warBanner.try(level,+m[1],c?c[1]:'foot');}// BANNER: to try it out on him (war-banner.js)
  if(typeof location!=='undefined'&&typeof falseStone!=='undefined'&&!R.walls){const m=/[?&]stone=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(m)falseStone.try(level,+m[1],c?c[1]:'foot');}// STONE: to try them out on him (false-stone.js)
  if(typeof location!=='undefined'&&typeof darkOnes!=='undefined'&&!R.walls){const m=/[?&]dark=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(m)darkOnes.try(level,+m[1],c?c[1]:'foot');}// DARK: to try them out on him (dark-ones.js)
  if(typeof location!=='undefined'&&typeof hisClock!=='undefined'&&!R.walls&&/[?&]clock=1/.test(location.search)){const c=/[?&]climb=(\w+)/.exec(location.search);hisClock.try(level,c?c[1]:'foot');}// CLOCK: to try it out on him (his-clock.js)
  if(bolts)giantBolts(level,bolts);// VET
  if(typeof location!=='undefined'&&typeof ironTick!=='undefined'&&!R.walls&&/[?&]tick=1/.test(location.search))ironTick(level,[ironTick.at(level,(/[?&]climb=(\w+)/.exec(location.search)||[])[1]||'foot')].filter(Boolean));// TICK: to try it out on him (foe-tick.js); off by default
  if(typeof location!=='undefined'&&typeof slimeSnail!=='undefined'&&!R.walls){const m=/[?&]snail=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(m)slimeSnail.try(level,+m[1],c?c[1]:'foot');}// SNAIL: to try it out on him (slime-snail.js)
  if(typeof location!=='undefined'&&typeof thiefBirds!=='undefined'&&!R.walls){const m=/[?&]thief=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(m)thiefBirds.try(level,+m[1],c?c[1]:'foot');}// THIEF: to try it out on him (thief.js)
  if(typeof location!=='undefined'&&typeof beetle!=='undefined'&&!R.walls){const m=/[?&]beetle=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(m)beetle.try(level,+m[1],c?c[1]:'foot');}// BEETLE: to try it out on him (foe-beetle.js)
  if(typeof location!=='undefined'&&typeof sail!=='undefined'&&!R.walls){const m=/[?&]sail=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(m)sail.try(level,+m[1],c?c[1]:'foot');}// SAIL: to try it out on him (foe-sail.js)
  if(falls){level.fallsAsked=falls;if(!R.walls)waterfall(level,falls);}// FALL
  return typeof startLevel!=='undefined'&&!R.walls/* VET */&&startRules.begins(location.search)?startLevel(level):level;// START2: with its beginning (start.js)
}

// ---------- the play ----------
// The giant's (fullPlay), with the chain on top. room.journey: {state: S, go(i), again(), next()}.
function tripPlay(scene,p,fight,level){
  const R=typeof veteranTrip!=='undefined'?veteranTrip:tripRules/* VET */,{max,min,exp}=Math,starts=level.PLACES,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  // step: which climb; t: s played, falls; said: s the small line still stands; to: where one goes when it is dark: a step, dark: s of that; done: the end.
  const S=level.trip={step:0,wall:starts[0].wall,t:0,falls:0,said:R.SAID,to:null,dark:0,done:false,times:[]};
  const full=fullPlay(scene,p,fight,level),body=level.body,B=body.S,climb=full.climb,doors=journeyDoors(scene,level.walls.filter(q=>q.door),level.world),iron=journeyIron(scene,level.walls,level.world.world,level.world.cubes),vines=level.vines=journeyVines.draw(scene,level.walls.filter(q=>!q.hand)/* HAND: none on rock that turns over */,level.world)/* VINES (journey-vines.js) */,gale=journeyStorm(scene,level.walls,level.world.world,level.world.cubes),F=fullRules,V4=THREE.Matrix4,part=n=>body.part(n);
  const clear=clearPlay(p,level,{walls:level.walls,ring:()=>ring,climb,chute:full.chute,lost:()=>B.lost()});// CLEAR: never through him
  const flocks=typeof birdsOnHim==='undefined'?null:birdsOnHim(scene,p,level,{clear,wall:()=>S.to===null?starts[S.step].wall||level.walls.find(q=>q.id===starts[S.step].id&&!q.box/* FRAME */)||null:null,calm:()=>S.done||ring.flies});// BIRDS (birds.js)
  // ---------- the rings (ring-play.js) ----------
  // Told in the frame one is in now; the way itself in that of the part it goes round (journey-fly.js).
  // (The same for all who ask in one moment.)
  let asked='';const known=new Map(),from=n=>{const a=B.at,k=B.walk.u+'|'+B.here+'|'+a.x+'|'+a.y+'|'+a.z+'|'+B.base;if(k!==asked){asked=k;known.clear();}let m=known.get(n);if(!m)known.set(n,m=new V4().copy(body.frame()).invert().multiply(body.stand(n)).elements);return m;},here=(n,q)=>F.spot(from(part(n)),q),ways=(n,v)=>F.way(from(part(n)),v);
  const rings=R.STEPS.filter(s=>s.ring).map(s=>{
    const W=journeyFly.WAYS[s.ring],stand=journeyFly.stand(W,level.walls,journeyRock),goal=starts.find(q=>q.id===s.ring),C=W.frame,now=clear.way(s.ring,goal);// CLEAR: the way as he will stand when one comes by
    return {name:s.ring,step:R.STEPS.indexOf(s),goal,frame:C,long:W.long,open:()=>S.step===R.STEPS.indexOf(s)&&S.to===null,land:false,
      at:()=>here(stand.part,stand.at),whole(){const c=now(),P=c.P.map(q=>here(C,q)),m=here(stand.part,stand.at),u=ways(stand.part,[0,1,0]);P.mid=m.map((v,i)=>v+u[i]*ringRules.HIGH);return [P,ways(C,c.out),ways(C,c.into)];},up:()=>ways(stand.part,[0,1,0]),out:()=>ways(C,now().out),
      to(){const q=here(goal.part,goal.at),v=F.view(from(part(goal.part)),goal.yaw,goal.pitch,0);return {x:q[0],y:q[1],z:q[2],yaw:v.yaw,pitch:v.pitch};},
      see:({t,T})=>({at:here(W.look[0],W.look.slice(1)),w:W.gaze*ringRules.ease(2,6,t)*(1-ringRules.ease(T-9,T-5,t))})};});
  // ---------- the borders: iron (journey-iron.js), and past it, where the bare rock goes on, a storm (edge.js): the farther the harder, and in the end it carries one back ----------
  // (tripRules.storm. BORDER: so far to each side of the way it is calm, m. A fall is told by this file: low.) over: the belts one has been above in this try.
  const EC=new Map(),over=new Set(),picks=q=>climb.active?climb.state.hands.filter(h=>h.st==='stuck').map(h=>journeyRock.at(q).uv(h.at.x+B.at.x,h.at.y+B.at.y,h.at.z+B.at.z)):[];
  const storm=q=>{let c=EC.get(q.id);if(!c)EC.set(q.id,c=R.storm(q,(starts.find(o=>o.wall===q)||starts.find(o=>o.part===q.part)/* FRAME: a place without a wall comes first */).at,{hands:()=>S.wall===q&&B.here===part(q.part)?picks(q):[],passed:b=>over.has(b)}));return c;};
  const dust={value:0},look=level.look,art=look&&typeof edgeArt!=='undefined'?edgeArt(scene,{climb:storm(level.walls[0]),U:{t:look.U.t,tiles:look.U.tiles,murk:dust},common:look.common,sun:null,dust:[.86,.78,.66]}):null;
  const onWall=(x,y,z)=>{const q=S.wall;return q&&B.here===part(q.part)&&!B.wait&&!ring?.flies?[x+B.at.x,y+B.at.y,z+B.at.z]:null;};let ring=null;
  // (Within one step you may come into another frame, or a ring takes you: then the storm knows no place of yours until it looks again.)
  const inner=Object.assign(Object.create(full),{update(dt){full.update(dt);if(!onWall(p.x,p.y,p.z))edges.edge.here=null;}}),edges=edgePlay(scene,p,fight,level,inner,{climb:storm(level.walls[0]),art,put(){},frame:{to:onWall,way:v=>v}});
  if(typeof window!=='undefined')window.GRAINS=()=>art&&art.count;if(art)body.moves.push(m=>art.move((v,w)=>w?F.spot(m,v):F.way(m,v)));
  const BIRD=typeof bigBird!=='undefined'&&typeof location!=='undefined'&&/[?&]bird=1/.test(location.search)||typeof bigBird!=='undefined'&&!!level.birdWays/* FRAME */;// BIRD: the big old bird in place of the rings (to try it: &bird=1)
  const base=BIRD?birdOnHim(scene,p,fight,level,edges,{S,rings,starts,clear,from,part,arrive}):ringPlay(scene,p,fight,level,edges,{rings,F:body.F,guard:clear.guard/* CLEAR */,ready:()=>body.near.ready(8,0)&&body.near.ready(30,1),night:()=>level.world.world.night?level.world.world.night.k:0,on:(e,n)=>{if(e==='down')arrive(n.q.goal.id);}});ring=base.ring;const Q=ring.state;
  body.moves.push(m=>ring.turn(m));
  // While it has you: your place comes from the ring; he walks on, and the rock where you come down is made before you are there.
  const himself=level.himself=typeof hisMoves!=='undefined'?hisMoves.play(level,body):null;// MOVES: how often he moves and how far he drags you, for each part (his-moves.js)
  {const old=body.step;let look=0;const spot=new THREE.Vector3();body.step=(dt,h,l)=>{
    if(himself)himself.step(dt);/* MOVES */if(!ring.flies)return old(dt,h,l);
    body.along();const q=Q.now.q,C=part(Q.st==='fly'&&Q.t<Q.fly.T-9?q.frame:q.goal.part)/* CLEAR: in the end told as what one comes down on */;if(B.here!==C&&Q.st==='fly'&&Q.t>.3)body.over(C);
    B.wait=false;B.air=B.on=0;B.walk.go=true;B.walk.to=null;F.walk(B.walk,dt,'');for(const v of [body.jolts.M.S.v,body.jolts.M.S.drag])v.fill(0);const d=body.carry();d[0]=d[1]=d[2]=0;const k=Math.exp(-dt*2.4);B.roll*=k;B.off.multiplyScalar(k);
    if((look-=dt)<=0){look=.25;body.neighbours();
      // (The last seconds: the rock round the landing, asked for in its own part's cubes; it has to be among the parts near you for that.)
      if(Q.st!=='wait'&&(Q.st!=='fly'||Q.t>Q.fly.T-9)){const g=part(q.goal.part);if(!B.list.includes(g))B.list.push(g);body.place();const e=q.to();spot.set(e.x,e.y+.9,e.z);body.near.update(spot,Q.st==='fly'?10:24,0);}else{body.place();body.near.update(body.middle(),8,0);}}
    else body.place();
    body.near.feed(Q.st==='fly'?1:4);if(Q.st==='caught'){const e=q.to();spot.set(e.x,e.y+.9,e.z);body.near.update(spot,24);}};}
  // Under a belt of iron, until one has flown past one for the first time: how it goes (carry.js: he goes DOWN: you fly up). (Before the last five: those are the arms'.)
  const JUMP=level.hints.length-5;level.hints.splice(JUMP,0,'He goes DOWN: jump with him (<kbd>Space</kbd>)');
  function under(){const q=S.wall;if(S.flew||!q||!q.belts||B.wait||S.to!==null||B.here!==part(q.part))return false;const [u,v]=journeyRock.at(q).uv(p.x+B.at.x,p.y+B.at.y,p.z+B.at.z);return q.belts.some(b=>!over.has(b)&&v>b.from-1&&v<b.v0+.6&&q.ledges.some(l=>l.v===b.from&&Math.abs(u-l.u)<l.w+1.5));}
  level.part=()=>base.bird&&base.bird.line()/* BIRD */||(base.chute.open?3:full.ropePart(p)/* SWING */||(under()?JUMP:0));level.hints[3]='<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> steer · at the wall: click to catch it';
  // He walks all the time. As one comes to a place his foot has just come down there: so one has some seconds before the first pull.
  B.always=true;B.want=true;const rules=()=>{const c=R.STEPS[S.step];S.wall=B.wall/* MOVES */=starts[S.step].wall;B.quiet=typeof frameRules!=='undefined'&&frameRules.calm(c.part)/* CALM: from his hip up (veteran-frame.js) */;if(B.quiet)body.jolts.hush(true);B.calm=B.quiet||!S.wall&&!c.moves/* FRAME: a place where one fights: he moves there, too */;S.done=false;S.said=R.SAID;S.from=S.t;over.clear();if(S.wall)edges.edge.use(storm(S.wall));};
  // The rock of the climb you are on is all there before it begins, and stays; that of the next one is made while you climb: so it is never dark in the middle of one.
  const rock=starts.map(a=>{const q=level.walls.find(w=>w.id===a.id);const w=giantSkin.wide(0),l=q?R.cubes(q,w):[];/* first: all below the start and what one can reach in the first half minute; the rest comes while you climb */return {id:a.id,part:body.bone(part(a.part))/* HAND */,cubes:l,first:q&&!q.flat?l.filter(c=>c[1]*w<a.at[1]+R.AHEAD):l};}),holds=()=>body.near.hold([rock[S.step],...rock[S.step+1]?[rock[S.step+1]]:[]]);
  S.rock=(i,l=rock[i].cubes)=>{const a=starts[i],w=giantSkin.wide(0);rock[i]={id:a.id,part:body.bone(part(a.part)),cubes:l,first:l.filter(c=>c[1]*w<a.at[1]+R.AHEAD)};if(i===S.step||i===S.step+1)holds();};// FRAME: the rock of a part that has come, or gone
  B.whole=()=>body.near.made({part:rock[S.step].part,cubes:rock[S.step].first});B.lost=()=>{if(S.to===null&&!ring.flies)fall();};
  function put(i){S.bare=true;ring.reset();S.step=max(0,min(starts.length-1,i));holds();full.go(S.step);Object.assign(B.walk,{rate:1,go:true,to:null});rules();if(BIRD){const r=rings.find(r=>r.step===S.step);if(r)iron.make(r.goal.wall);}/* BIRD: while it is dark: the iron where it will set you down (else all at once as you come in) */}
  // Set down by a ring: there one goes on, with all one's energy.
  function arrive(id){S.step=starts.findIndex(q=>q.id===id);if(level.frame)level.frame.arrived(S.step);/* FRAME */holds();body.near.S.on=body.bone(B.here)/* HAND */;climb.state.stam=climbRules.FULL;rules();}
  // Through the dark to a step of the chain.
  function pass(to){if(S.to!==null)return;S.to=to;S.dark=0;say('climbTick');}
  function fall(){if(S.to!==null)return;S.falls++;pass(S.step);}
  function through(){S.times[S.step]=S.t-S.from;if(S.step===starts.length-1){S.done=true;end(true);return;}pass(S.step+1);}

  // ---------- on the page: small, at the edge ----------
  const css=document.createElement('style');css.textContent=`#fullTell,#fullName,#fullDark{display:none}
/* The small line: low, over the gauge, in the letters of the cards, as in the practice leg (giant-room.js). */
.level-journey #climbHint{top:auto;bottom:calc(var(--bars) + var(--u,2px)*36 + var(--lift2));box-sizing:border-box;width:max-content;max-width:calc(100vw - var(--u,2px)*8);white-space:normal;text-align:center;text-wrap:balance;padding:calc(var(--u,2px)*4) calc(var(--u,2px)*10);border-radius:0;background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
.level-journey #climbHint kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);text-align:center;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#journeyLine,#journeyTime{position:fixed;top:calc(var(--u,2px)*8);pointer-events:none;white-space:nowrap;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*15) Thin,Arial,sans-serif;color:#f6ead6;text-shadow:0 1px 3px #000,0 0 2px #000}
#journeyLine{left:calc(var(--u,2px)*10);opacity:0;font-size:calc(var(--u,2px)*21);line-height:calc(var(--u,2px)*22)}#journeyLine small{font-size:calc(var(--u,2px)*14)}#journeyTime{right:calc(var(--u,2px)*10);text-align:right;color:#d9c7ab;opacity:.8}
body.ringed #giantGauge{opacity:0}#giantGauge{transition:opacity .4s}
#journeyVeil{position:fixed;inset:0;background:#0b0705;opacity:0;pointer-events:none}
#journeyEnd{position:fixed;inset:0;display:none;place-content:center;text-align:center;pointer-events:none;background:#0b0705d0;font:400 calc(var(--u,2px)*21)/calc(var(--u,2px)*28) Thin,Arial,sans-serif;color:#f6ead6}#journeyEnd.on{display:grid}#journeyEnd b{font-weight:400;font-size:calc(var(--u,2px)*42);line-height:calc(var(--u,2px)*52);color:#fff3e0}`;document.head.appendChild(css);
  const div=id=>{const e=document.createElement('div');e.id=id;document.body.insertBefore(e,document.querySelector('main'));return e;},veil=div('journeyVeil'),line=div('journeyLine'),clock=div('journeyTime'),last=div('journeyEnd');let shown='',told='';
  function end(on){if(on)last.innerHTML=`<b>You are at his eye</b><span>Time ${R.time(S.t)} · Falls ${S.falls}</span><span>- : from the start again</span>`;last.classList.toggle('on',on);}
  const nav=document.querySelector('nav.climb');
  if(nav)nav.innerHTML='<span><kbd>3</kbd> Next climb</span><span><kbd>2</kbd> The climb before</span><span><kbd>T</kbd> This climb again</span><span><kbd>P</kbd> It climbs by itself · again: faster · <kbd>←</kbd> <kbd>→</kbd> three bots</span>'+nav.innerHTML.replace(/<span><kbd>[23TB]<.*?<\/span>/g,'');

  // ---------- keys ----------
  function key(code){
    if(code==='Item:next'||code==='Item:before'){end(false);pass(max(0,min(starts.length-1,S.step+(code==='Item:next'?1:-1))));return 'eat';}
    if(code==='KeyT'){end(false);pass(S.step);return 'eat';}
    if(code==='Minus'){end(false);S.t=S.falls=0;S.times.length=0;pass(0);return 'eat';}
    if(code==='KeyE'&&S.to===null&&!ring.flies&&full.sticks.take())return 'eat';// SWING
    if(code==='KeyE'||code==='KeyB'||S.to!==null&&code!=='KeyM')return code==='KeyE'?undefined:'eat';
    return base.key(code);
  }

  // ---------- each step, each picture ----------
  const play=()=>!B.wait&&!B.own/* HAND */&&S.to===null&&!S.done&&!ring.flies;
  function update(dt){
    base.update(dt);clear.step(dt);// CLEAR
    if(flocks)flocks.step(dt);// BIRDS
    if(S.to!==null){S.dark+=dt;if(S.dark>=R.DARK&&(!level.frame||level.frame.ready(S.to))/* FRAME: another part: when it is there */){const to=S.to;S.to=null;put(to);}return;}
    if(ring.flies){S.t+=dt;S.said=max(0,S.said-dt);return;}if(!play())return;
    S.t+=dt;S.said=max(0,S.said-dt);const q=S.wall,o=B.at,x=p.x+o.x,y=p.y+o.y,z=p.z+o.z;
    if(!q){const a=starts[S.step];if(B.here!==part(a.part)||y<a.at[1]-(a.low??R.LOW)/* FRAME */)fall();return;}
    if(B.here===body.part(q.part)){
      if(R.inside(q,x,y,z))return through();
      if(q.belts&&over.size<q.belts.length){const K=journeyRock.at(q),[a,h]=K.uv(x,y,z),l=picks(q);for(const z of q.belts)if(!over.has(z)&&R.above(K,z,a,h,p.ground,l)){over.add(z);S.flew=true;}}
      // (Nobody stands on the iron: whoever comes down on it slides off, out and towards the rock one can climb.)
      const K=journeyRock.at(q),[a,h]=K.uv(x,y,z),b=max(K.shut(a,h),K.shut(a,h-.15));if(p.ground&&!climb.active&&b>.15&&b<K.WIDE+.3&&!(K.metal&&!K.metal(a,h-.1,K.uv(x,y,z)[2]))/* VET */&&!(K.ribs&&K.ribs(a,h-.1,K.uv(x,y,z)[2])<.5)/* LIFT: on the rib one stands */&&!(level.bolts&&level.bolts.stands)/* VET: and on a giant bolt */&&!(level.tips&&level.tips.stands)/* TIP: and on a tipping plate */&&!(level.lamp&&level.lamp.stands)/* LAMP: and on its floor, its neck */&&!(level.bow&&level.bow.stands)/* BOW: and on its deck, its arrows */&&!(level.safe&&level.safe())/* CRYSTALS: nor out of a bubble */&&!(level.crabs&&level.crabs.stands)/* CRAB: and on its back */&&!(level.siege&&level.siege.stands)/* SIEGEARM: and on its boards */&&!(level.slideRope&&level.slideRope.stands)/* SLIDE: and on its stages */&&!(level.harpoon&&level.harpoon.stands)/* HARPOON: and on its deck */&&!(level.chains&&level.chains.stands)/* CHAIN: and on an old bridge */&&!(level.floats&&level.floats.stands)/* PIECES: and on a piece in the air */){const to=K.inward?K.inward(a,h)[0]/* VET */:a<K.at0(h)?1:-1;p.ground=false;p.grace=0;p.y+=.02;p.vx=q.n[0]*2.4+q.s[0]*to*1.6;p.vz=q.n[1]*2.4+q.s[1]*to*1.6;p.vy=min(p.vy,-1);}
      const [,v,w]=journeyRock.at(q).uv(x,y,z);if(v<R.low(q)||w-journeyRock.at(q).base(...journeyRock.at(q).uv(x,y,z))>R.AWAY)return fall();
    }else if(!climb.active&&p.ground)return fall();
  }
  let seen=0,before=performance.now();
  const nexts=new Proxy([],{get:(_,i)=>(starts.slice(+i+1).find(b=>b.wall)||{}).wall||null})/* FRAME: asked each time: parts come and go */;/* VINES: the climb after each */
  // Behind the dark at the very start: a few pictures of what comes only later, by day and by night, he as a whole, from in front, from the side, from behind: so nothing has to be made ready (shaders, his far trees ..) when one flies or when night falls.
  const night=level.world.world.night,nightAt=night&&night.at,PRIME=[[2600,1500,900,0],[-2400,2600,-600,0],[2600,1500,900,.45],[1800,4200,1500,1],[-2600,2600,0,1]];let primed=0;
  function prime(camera){
    if(primed>PRIME.length)return;if(!B.wait||S.lit/* VET: one comes by the leap of the ride, not out of the dark */){if(night)night.at=nightAt;if(primed)primed=PRIME.length+1;return;}
    const v=PRIME[primed++];if(!v){if(night)night.at=nightAt;return;}const q=level.walls[0],[o,up,side,k]=v;if(night)night.at=()=>k;
    camera.position.set(q.n[0]*o+q.s[0]*side,p.y+up,q.n[1]*o+q.s[1]*side);camera.up.set(0,1,0);camera.lookAt(p.x-q.n[0]*600,p.y+up+1500,p.z-q.n[1]*600);
  }
  // While his rock is made for you (after a jump to another climb: key 3, 2, T) you see him from outside, and then come in to where you stand: never a long dark.
  let out=0,waits=0;const E0=new THREE.Vector3(),Q0=new THREE.Quaternion(),O0=new THREE.Vector3(),L0=new THREE.Matrix4(),QO=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0);
  function outside(camera,dt){
    waits=B.wait&&S.to===null?waits+dt:0;if(waits>.03&&primed>PRIME.length)out=1;else if(!B.wait)out=max(0,out-dt/.8);
    if(base.arms&&out>=.03){for(const a of base.arms.arms)a.root.visible=false;if(base.gun)base.gun.root.visible=false;/* REVOLVER: nor the gun, seen from outside */}/* (else climb.js says which one is seen: not the one whose hand has the handgun or the rope) */if(!out)return;const q=S.wall,n=q?q.n:[0,-1],s=q?q.s:[1,0],k=out*out*(3-2*out);E0.copy(camera.position);Q0.copy(camera.quaternion);
    O0.set(E0.x+n[0]*70+s[0]*18,E0.y+(q?14:46),E0.z+n[1]*70+s[1]*18);L0.lookAt(O0,E0,UP);QO.setFromRotationMatrix(L0);camera.position.lerpVectors(E0,O0,k);camera.quaternion.slerpQuaternions(Q0,QO,k);
  }
  // Iron, vines, storm and door of the climb one has just come to by the dark (put) wait until his rock is drawn under them: he is cut open round you at once, the coarse cubes stand there only some pictures later (middle.js looks every .3 s).
  // Drawn: at some places up the middle of the wall a coarse cube or a fine one. (He as a whole is no wall yet: at his foot the iron hung metres in front of him.)
  function drawn(q,eye){
    if(q.hand==='raised')return true;// HAND: the same rock as before, only the other way up
    const n=part(q.part),K=journeyRock.at(q),{cubes,middle}=level.world,of=cubes.S.of(n),has=(m,P,w,yes)=>{for(const c of m.values())if(yes(c)&&P.every((v,i)=>{const a=v-[c.x,c.y,c.z][i];return a>=0&&a<=(w||c.w);}))return true;return false;},M=middle.list.find(m=>m.n===n),N=body.near.parts.get(n);
    for(const up of [-17,-10,-3,5,14,24,36]){const v=q.ledges[0].v+up;if(v<K.LOW+1||v>K.TOP-1)continue;const P=K.place(K.at0(v),v,0),d=Math.hypot(P[0]-eye.x-B.at.x,P[1]-eye.y-B.at.y,P[2]-eye.z-B.at.z);
      if(M&&M.cubes.some((m,i)=>M.shown[i]>d&&has(m,P,0,c=>c.state===2&&c.mesh))||N&&N.cubes.some((m,l)=>of[l]>d&&has(m,P,giantSkin.wide(l),c=>c.done&&c.mesh)))continue;return false;}
    return true;
  }
  function view(camera){
    if(art){const n=level.world.world.night?level.world.world.night.k:0,k=1-.78*n;art.mesh.material.uniforms.dust.value.set(.86*k,.78*k*(1-.06*n),.66*k*(1+.12*n));}
    base.view(camera);clear.view(camera);/* CLEAR */const now=performance.now(),dt=min(.1,max(0,now-before)/1000);before=now;if(S.bare&&(!S.wall||ring.flies||!B.wait&&!out||drawn(S.wall,camera.position)))S.bare=false;doors.view(camera,ring.flies||S.bare?null:S.wall,body,dt);const at=ring.flies?(Q.now&&Q.st!=='wait'&&Q.st!=='set'&&(Q.st!=='fly'||Q.t>Q.fly.T-3)?starts.find(a=>a.id===Q.now.q.goal.id).wall:S.wall):S.wall;iron.view(at,body);vines.view(at,body,nexts[at?starts.findIndex(a=>a.wall===at):S.step]);/* VINES */gale.view(at,body,camera.position,dt);if(art)art.mesh.visible=!S.bare;if(S.bare)for(const l of [iron,vines,gale]){const g=l.sets.get(at.id);if(g)(g.mesh||g).visible=false;}outside(camera,dt);prime(camera);if(flocks)flocks.view(camera);/* BIRDS */
    seen=S.to!==null?min(1,S.dark/R.DARK):B.wait&&!out?1:max(0,seen-dt*2.6);const o=seen.toFixed(2);if(veil.style.opacity!==o)veil.style.opacity=o;
    const l=(B.wait?0:min(1,S.said*1.2,(R.SAID-S.said)*2)).toFixed(2),c=R.STEPS[S.step],t=`${c.climb&&!R.names/* FRAME: by name, not by number */?c.climb+' of '+R.ALL+': ':''}${c.name}${c.more?`<br><small>${c.more}</small>`:''}`;if(line.style.opacity!==l)line.style.opacity=l;if(t!==told)line.innerHTML=told=t;
    const s=`${R.time(S.t)} · ${S.falls} ${S.falls===1?'fall':'falls'}`;if(s!==shown)clock.textContent=shown=s;
  }
  // (AUTOPLAY: P: journey-auto.js finds the way.)
  if(typeof journeyAuto!=='undefined')level.auto=journeyAuto(level,{p,S,body,climb,ring});
  // (&climb=knee: it begins there: to look at one that has just been changed: docs/how-to-change-the-climbs.md.)
  {const q=typeof location!=='undefined'&&/[?&]climb=(\w+)/.exec(location.search);put(R.begin!==undefined?R.begin/* FRAME */:q?max(0,starts.findIndex(a=>a.id===q[1])):0);if(level.world.cubes.fast)body.rest(0,true);/* START: all the rock of this climb is asked for now: it is made while the first picture is */}
  return Object.assign(Object.create(base),{clear,flocks/* BIRDS */,journey:Object.assign(S,{go:put,arrive/* HAND */,pass,fall,through,drawn,over}),key,update,view,body(dt){if(S.done||S.to!==null){fight.trigger(false);if(S.done)return true;}return base.body(dt);},hold(dt){if(S.done){p.vx=p.vy=p.vz=0;return;}base.hold(dt);}});
}
if(typeof module!=='undefined')module.exports={tripRules};
