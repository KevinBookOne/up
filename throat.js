'use strict';
// LEVEL 1 · THE THROAT (?level=throat): the first real level. One continuous ruined temple, from one safe room to the
// next: THE WELL (up) > safe room 1 > THE BROKEN HALL (across) > THE GATE (hold out while the door grinds open) >
// safe room 2 > THE CHUTE (down) > THE CHIMNEY (up) > safe room 3, the way out. Real death is on here (the swarm
// catching you, or three creatures on your face): back to the last safe room reached, with what you carried when you
// left it. throatRules: the pure rules (Node-tested, tests/throat-tests.js): the layout's numbers (the room builder,
// throat-room.js, builds from them), the sections and when they wake, the swarm in each, the door's timeline and the
// waves, items found before they are needed, the crystal budget, reach margins, deaths and snapshots.
// Browser side: throat-room.js (the stone), throat-play.js (the level's system), throat-gate.js (the gate's fight).
const throatRules=(()=>{
  const {min,max,abs,hypot,floor}=Math;
  // ---------- the safe rooms: safe.js's chamber, moved so its own origin sits at O ----------
  // In its own frame (safeRules): floor CH up, x within ±CW, z from -SW-CD (back) to -SW (mouth, facing +z).
  const CH=2.6,CW=2.5,CD=5,SW=7,CHH=3;
  const room=(x,floorY,mouthZ)=>{const O={x,y:floorY-CH,z:mouthZ+SW};
    return {O,floor:floorY,mouth:mouthZ,back:mouthZ-CD,x0:x-CW,x1:x+CW,spawn:{x,y:floorY,z:mouthZ-CD*.45,yaw:0,pitch:0}};};
  // ---------- the layout (m; x east, y up, z south: the way on is north, -z) ----------
  // THE WELL: a cistern 20 m square (floor 0, roof top); in its middle the old well's flue, a tower 7 m square inside
  // (walls TW thick, TH tall). You start in the flue; climb its inside with the pick; from its rim the cistern's walls
  // are out of the pick's reach: rope the peg on the north wall, climb to it, then pick up to safe room 1's mouth.
  const WELL={cis:10,flue:3.5,TW:2,TH:12,top:42,peg:{x:0,top:19,len:1.5}};
  const SAFE1=room(0,28,-WELL.cis);
  // THE BROKEN HALL: safe room 1's back door, a corridor, then a hall 16 m wide whose floor fell into a pit full of the
  // swarm. The old swing room turned to run north: A (the corridor's end), beam 1, B, beams 2 and 3, C (the
  // glider lies there), then a glide over the last chasm down to D.
  const HALL={x:8,z0:-20,z1:-76,pit:16,top:48,corridor:{z0:SAFE1.back,z1:-20},
    A:{z0:-26,z1:-20,x0:-8,x1:8,top:28},B:{z0:-39,z1:-34,x0:-5,x1:3,top:28},C:{z0:-57,z1:-51,x0:-5,x1:3,top:29.5},
    D:{z0:-76,z1:-71,x0:-8,x1:8,top:24},
    // the beams (long pegs out of the side walls, ends 0.35 m off the middle): [z, top, wall]
    beams:[[-30,35.5,'W'],[-44,37.5,'W'],[-44.5,35.5,'E']],
    sky:{cx:0,cz:-58,R:5.5,top:48}};
  // THE GATE: a corridor from D into an arena 24 m square (corners cut); the great door in its north wall, the lever on
  // a plinth before it; three holes in the walls; safe room 2 straight behind the door, its floor level with the arena.
  const GATE={y:24,x:12,z0:-80,z1:-104,cz:-92,corridor:{z0:-80,z1:-76},door:{x:3,h:8,z0:-105,z1:-104},plinth:{x:0,z:-99},
    holes:[{mouth:[-12,-91],dir:[1,0]},{mouth:[12,-91],dir:[-1,0]},{mouth:[7,-80],dir:[0,-1]}],top:38};
  const SAFE2=room(0,GATE.y,GATE.door.z0);
  // THE CHUTE: safe room 2's back door, a corridor, a flat top, then a broken slope (1 in 4) down north, cut by three
  // crevasses whose far lip stands LIP above the slope's end: no jump gets over (10 m and up), the hook does: past each
  // far lip a hook stone stands in the chute; hooked high, the reel lifts you clear of the lip and drops you beyond it.
  const CHUTE=(()=>{
    const top={z0:SAFE2.back-6,z1:SAFE2.back-10,y:GATE.y},K=.25,SEG=24,GAP=10,LIP=1,half=4,segs=[],gaps=[];
    let z=top.z1,y=top.y;
    for(let i=0;i<4;i++){
      const s={z0:z,z1:z-SEG,y0:y,y1:y-SEG*K};segs.push(s);z=s.z1;y=s.y1;
      if(i<3){const z1=z-GAP,far=y+LIP;
        gaps.push({z0:z,z1,near:y,far,bottom:y-10,stone:{x0:-1.2,x1:1.2,z0:z1-3.5,z1:z1-2.5,top:far+6.5},hook:{x:0,y:far+5.5,z:z1-2.5}});
        z=z1;y=far;}
    }
    return {top,K,SEG,GAP,LIP,half,segs,gaps,corridor:{z0:SAFE2.back,z1:top.z0},run:{z0:z,z1:z-5,y}};
  })();
  // THE CHIMNEY: a shaft 20 m square; in it a flue (8 m inside) whose walls sink under the pick (sinkwall.js); from the
  // flue's rim a weighted throw to the peg on the north wall, the sack's haul up, then the pick to safe room 3.
  const CHIM=(()=>{const F=CHUTE.run.y,s0=CHUTE.run.z1;
    return {F,s0,cz:s0-10,shaft:10,flue:4,TW:2,TH:16,top:F+56,door:1.1,band:{y0:F+2,y1:F+14},peg:{x:0,top:F+25,len:1.5}};})();
  const SAFE3=room(0,CHIM.F+40,CHIM.cz-CHIM.shaft);
  const SAFES=[null,SAFE1,SAFE2,SAFE3];

  // ---------- the sections, in order ----------
  // vol: the box that wakes it (feet in it); from: the safe room it comes after; mass: its swarm (a rising one
  // {y0, rise m/s, cap, area} or the chute's front {v, delay, z0}); entry/exit: the way in and out (an exit meets the
  // next entry). Only the section you are in and its neighbours are simulated.
  const SECTIONS=[
    {id:'well',name:'THE WELL',from:0,vol:{x0:-11,x1:11,y0:-6,y1:WELL.top,z0:-11,z1:11},
      entry:{x:0,y:0,z:2.2},exit:{x:0,y:SAFE1.floor,z:SAFE1.mouth},
      mass:{kind:'rise',y0:-2.5,rise:.5,cap:SAFE1.floor-1.2,area:{x0:-10,x1:10,z0:-10,z1:10}}},
    {id:'hall',name:'THE BROKEN HALL',from:1,vol:{x0:-9,x1:9,y0:HALL.pit-4,y1:HALL.top,z0:HALL.z1,z1:HALL.z0},
      entry:{x:0,y:HALL.A.top,z:HALL.z0},exit:{x:0,y:HALL.D.top,z:HALL.z1},
      mass:{kind:'rise',y0:HALL.pit+2,rise:.03,cap:HALL.pit+4.5,area:{x0:-8,x1:8,z0:HALL.D.z1,z1:HALL.A.z0}}},
    {id:'gate',name:'THE GATE',from:1,vol:{x0:-13,x1:13,y0:GATE.y-3,y1:GATE.top,z0:GATE.door.z0,z1:GATE.corridor.z1},
      entry:{x:0,y:GATE.y,z:GATE.corridor.z1},exit:{x:0,y:SAFE2.floor,z:SAFE2.mouth},mass:null},
    {id:'chute',name:'THE CHUTE',from:2,vol:{x0:-6,x1:6,y0:CHUTE.run.y-14,y1:GATE.y+8,z0:CHUTE.run.z1,z1:CHUTE.corridor.z1},
      entry:{x:0,y:CHUTE.top.y,z:CHUTE.corridor.z1},exit:{x:0,y:CHUTE.run.y,z:CHUTE.run.z1},
      mass:{kind:'front',v:5.5,delay:5.5,z0:CHUTE.top.z0,end:CHUTE.run.z0}},
    {id:'chimney',name:'THE CHIMNEY',from:2,vol:{x0:-11,x1:11,y0:CHIM.F-4,y1:CHIM.top,z0:CHIM.cz-CHIM.shaft-1,z1:CHIM.s0},
      entry:{x:0,y:CHIM.F,z:CHIM.s0},exit:{x:0,y:SAFE3.floor,z:SAFE3.mouth},
      mass:{kind:'rise',y0:CHIM.F-6,rise:1,cap:SAFE3.floor-1.2,area:{x0:-10,x1:10,z0:CHIM.cz-10,z1:CHIM.cz+10}}},
  ];
  const index=id=>SECTIONS.findIndex(s=>s.id===id);
  const inBox=(b,p)=>p.x>=b.x0&&p.x<=b.x1&&p.y>=b.y0&&p.y<=b.y1&&p.z>=b.z0&&p.z<=b.z1;
  // The section the feet are in (the later one where two boxes meet), or -1 (a corridor or a safe room).
  function sectionAt(p){let k=-1;SECTIONS.forEach((s,i)=>{if(inBox(s.vol,p))k=i;});return k;}
  // Simulated: the section you are in and its neighbours (two back and more sleep).
  function awake(k){const a=new Set();if(k<0)return a;for(const i of [k-1,k,k+1])if(i>=0&&i<SECTIONS.length)a.add(i);return a;}
  // In safe room k's chamber (feet on its floor, inside its walls).
  const inSafe=(k,p)=>{const S=SAFES[k];return !!S&&p.x>S.x0-.05&&p.x<S.x1+.05&&p.z<S.mouth+.05&&p.z>S.back-.05&&p.y>S.floor-.5&&p.y<S.floor+CHH-.3;};

  // ---------- the swarm in each section ----------
  // When it starts: the well's when the feet leave the floor (or the pick bites), the hall's on leaving A, the
  // chute's on stepping off its top, the chimney's on leaving its floor.
  function trigger(id,p,hanging){
    if(id==='well')return p.y>.6||!!hanging;
    if(id==='hall')return p.z<HALL.A.z0-.3||p.y<HALL.A.top-1;
    if(id==='chute')return p.z<CHUTE.top.z1-.2;
    if(id==='chimney')return p.z<CHIM.s0-1&&(p.y>CHIM.F+.6||!!hanging);
    return false;
  }
  // A rising mass's level t s after it started; the chute front's z t s after it started (it pours north, -z, and
  // stops at the foot of the slope: the chimney is the next mass's).
  const level=(m,t)=>min(m.cap,m.y0+m.rise*max(0,t));
  const frontZ=(m,t)=>max(m.end,m.z0-m.v*max(0,t-m.delay));
  // Caught: feet under a rising mass's level (inside its area), or behind (south of) the front.
  const caught=(m,t,p)=>m.kind==='front'?p.z>frontZ(m,t)-.3:p.y<level(m,t)+.2&&inBox({...m.area,y0:-1e9,y1:1e9},p);
  // Head start: seconds until a still player is caught standing at height `where` (rising) or `where` m down the
  // chute (the front). MIN_HEAD: the least any section gives where you stand when it starts.
  const headStart=(m,where)=>m.kind==='front'?m.delay+(where-.3)/m.v:max(0,(where+.2-m.y0)/m.rise);
  const MIN_HEAD=6;
  const STARTS={well:.6,hall:HALL.A.top,chute:.2+CHUTE.top.z0-CHUTE.top.z1,chimney:CHIM.F+.6};
  // The designed pace: [seconds after the swarm starts, where you should be by then] (height, or m down the chute);
  // paceMargins: the seconds the swarm is still behind at each (positive: you are ahead of it).
  const PACE={well:[[8,WELL.TH],[18,WELL.peg.top],[30,SAFE1.floor]],
    chute:[[3,4+CHUTE.SEG],[6,4+CHUTE.SEG+CHUTE.GAP],[9,4+2*CHUTE.SEG+CHUTE.GAP],[12,4+2*(CHUTE.SEG+CHUTE.GAP)],[15,4+3*CHUTE.SEG+2*CHUTE.GAP],[18,4+3*(CHUTE.SEG+CHUTE.GAP)],[21,4+4*CHUTE.SEG+3*CHUTE.GAP]],
    chimney:[[9,CHIM.F+CHIM.TH],[16,CHIM.peg.top],[24,SAFE3.floor]]};
  function paceMargins(id){const m=SECTIONS[index(id)].mass;return (PACE[id]||[]).map(([t,w])=>headStart(m,w)-t);}

  // ---------- THE GATE: the door, the waves ----------
  // The lever starts the door: it creeps up SLOW_H over SLOW_T (a crack of light, too low to pass even crouched), then
  // heaves up to DOOR_H by OPEN_T. Open: a shock lays every creature in the arena out. A death resets it.
  const OPEN_T=60,SLOW_T=54,SLOW_H=.6,DOOR_H=GATE.door.h,PASS_H=1.2;
  function doorH(t){
    if(t==null||t<=0)return 0;
    if(t<SLOW_T)return SLOW_H*t/SLOW_T;
    return min(DOOR_H,SLOW_H+(DOOR_H-SLOW_H)*min(1,(t-SLOW_T)/(OPEN_T-SLOW_T)));
  }
  const doorK=t=>t==null?0:min(1,max(0,t/OPEN_T));
  const doorOpen=t=>t!=null&&t>=OPEN_T;
  const passable=t=>doorH(t)>=PASS_H;
  // The waves: [s after the lever, how many, their holes in turn]; they build up. MAX_ALIVE at once (more wait).
  const WAVES=[[3,2,[0,1]],[12,3,[2,0,1]],[22,3,[1,2,0]],[31,4,[0,1,2,0]],[41,4,[2,1,0,2]],[50,3,[0,1,2]]];
  const MAX_ALIVE=7,SPACING=.7;
  // Spawns due after t0 up to t1: [{hole, at}] in order.
  function due(t0,t1){
    const out=[];
    for(const [at,n,holes] of WAVES)for(let i=0;i<n;i++){const s=at+i*SPACING;if(s>t0&&s<=t1)out.push({hole:holes[i%holes.length],at:s});}
    return out;
  }
  const waveTotal=()=>WAVES.reduce((a,w)=>a+w[1],0);
  // A walker that reaches you leaps onto your face (latch.js); this many on you and you are done.
  const ON_FACE_DEAD=3;

  // ---------- items: found before they are needed ----------
  const ROUTE=['well:floor','well:flue-top','well:peg','safe1','hall:A','hall:B','hall:C','hall:D','gate:floor','gate:door','safe2',
    'chute:top','chute:gap1','chute:gap2','chute:gap3','chimney:floor','chimney:flue-top','chimney:peg','safe3'];
  const at=k=>ROUTE.indexOf(k);
  const FOUND={pick:'well:floor',chalk:'well:floor',rope:'well:floor',crystal:'well:floor',gun:'safe1',glider:'hall:C',
    turret:'gate:floor',grenade:'gate:floor',heavy:'safe2',grapple:'chute:top',sack:'chimney:floor'};
  const NEED={pick:'well:floor',rope:'well:flue-top',glider:'hall:C',gun:'gate:floor',turret:'gate:floor',grenade:'gate:floor',
    grapple:'chute:gap1',sack:'chimney:flue-top'};
  // Ropes found and used along the route ([where, how many]): a caught throw leaves its rope on the peg.
  const ROPES_FOUND=[['well:floor',2],['hall:A',2],['chimney:floor',1]],ROPES_USED=[['well:flue-top',1],['hall:A',1],['hall:B',1],['chimney:flue-top',1]];
  // Ropes in stock along the route on a clean run (never below zero where one is used).
  function ropesAlong(){
    let n=0;const out=[];
    for(const k of ROUTE){for(const [w,c] of ROPES_FOUND)if(w===k)n+=c;for(const [w,c] of ROPES_USED)if(w===k)n-=c;out.push([k,n]);}
    return out;
  }
  // The hook's charges: one per crevasse and a spare; respawning refills them.
  const GRAPPLE=CHUTE.gaps.length+1;

  // ---------- crystals ----------
  // Clusters (one crystal each) by section. A clean run needs none to finish (the bubble helps at the gate and in the
  // chimney: SUGGESTED); one upgrade at a station costs upgradeRules.COST (3).
  const CLUSTERS={well:3,hall:1,gate:2,chimney:2};
  const CLEAN_NEED=0,SUGGESTED=2;
  const budget=()=>Object.values(CLUSTERS).reduce((a,b)=>a+b,0);

  // ---------- reach: each gap against what crosses it (m) ----------
  // margin = gap / reach, each within MARGIN, except the one gap that must be out of the pick's reach (over: true).
  const ROPE_REACH=18,WEIGHTED=12,HOOK=22,GLIDE=4,SWING=12,EYE=1.68,PICK=2.5;
  function reaches(){
    const P=WELL.peg,rim=-WELL.flue-WELL.TW/2;
    const wellThrow=hypot(-WELL.cis+P.len-rim,P.top-.25-(WELL.TH+EYE));
    const C=CHIM.peg,cRim=CHIM.cz-CHIM.flue-CHIM.TW/2,cEnd=CHIM.cz-CHIM.shaft+C.len;
    const sackThrow=hypot(cEnd-cRim,C.top-.25-(CHIM.F+CHIM.TH+EYE));
    const glideGap=HALL.C.z0-HALL.D.z1,glideDrop=HALL.C.top-HALL.D.top;
    return [
      {what:'well: rope throw, flue rim to the peg',gap:wellThrow,reach:ROPE_REACH},
      {what:'well: flue rim to the cistern wall (must be out of the pick\'s reach)',gap:WELL.cis-WELL.flue-WELL.TW,reach:PICK,over:true},
      {what:'hall: gap 1, A to B (the swing room\'s gap 1)',gap:HALL.A.z0-HALL.B.z1,reach:SWING},
      {what:'hall: gap 2, B to C (the swing room\'s gap 2, run in)',gap:HALL.B.z0-HALL.C.z1,reach:SWING*1.2},
      {what:'hall: the glide, C to D',gap:glideGap,reach:glideDrop*GLIDE},
      ...CHUTE.gaps.map((g,i)=>({what:'chute: crevasse '+(i+1)+', hook from the near lip to the stone past the far one',gap:hypot(g.z0-g.hook.z,g.hook.y-(g.near+EYE)),reach:HOOK})),
      {what:'chimney: weighted throw, flue rim to the peg',gap:sackThrow,reach:WEIGHTED},
    ].map(r=>Object.assign(r,{margin:r.gap/r.reach}));
  }
  const MARGIN=.85;

  // ---------- death, respawn, snapshots ----------
  // What you carry: owned items (hand items and gadgets), stocks, upgrade levels, the hook's charges, the item in
  // hand. The snapshot taken on reaching a safe room is what a death after it gives back; the hook is refilled.
  const fresh=()=>({owned:['pick'],ropes:0,sacks:0,chalk:0,crystals:0,levels:{},grapple:0,weapon:'pick'});
  const snapshot=inv=>JSON.parse(JSON.stringify(inv));
  function restore(snap){const s=snapshot(snap||fresh());if(s.owned.includes('grapple'))s.grapple=GRAPPLE;return s;}
  const START={x:0,y:0,z:2.2,yaw:0,pitch:.15};
  const respawnAt=k=>k>0&&SAFES[k]?SAFES[k].spawn:START;
  // A death: counted with where; back to the last safe room reached with its snapshot; the sections from there on
  // start again (reset: their indices).
  function die(run,why){
    run.deaths++;run.log.push({t:+run.t.toFixed(1),why,section:run.section,safe:run.safe});
    return {to:respawnAt(run.safe),inv:restore(run.snap[run.safe]),reset:SECTIONS.map((s,i)=>i).filter(i=>SECTIONS[i].from>=run.safe)};
  }
  // Reaching safe room k: the latest reached (never back), its snapshot taken (and refreshed on leaving it).
  function reach(run,k,inv){if(k>run.safe){run.safe=k;run.snap[k]=snapshot(inv);return true;}return false;}
  const run0=()=>({t:0,deaths:0,log:[],safe:0,section:0,snap:{0:fresh()},spent:0,done:false});
  // ?from=K: start in safe room K (0: the start) carrying what a player would have there; hidden dev starts at a
  // section's way in: from=hall, gate, chute or chimney.
  function kitAt(K){
    const inv=fresh();
    if(K>=1)Object.assign(inv,{owned:['pick','rope','crystal'],ropes:1,chalk:1,crystals:3});
    if(K>=2)Object.assign(inv,{owned:['pick','rope','crystal','gun','glider','turret','grenade'],ropes:1,crystals:2,levels:{pick:1},weapon:'gun'});
    if(K>=3)Object.assign(inv,{owned:inv.owned.concat(['grapple']),ropes:0,crystals:3});
    return inv;
  }
  function parseFrom(q){
    const v=String(q==null?'':q).trim().toLowerCase();
    if(v==='1'||v==='2'||v==='3')return {safe:+v,at:null};
    const i=['hall','gate','chute','chimney'].indexOf(v);
    if(i>=0)return {safe:[1,1,2,2][i],at:v};
    return {safe:0,at:null};
  }
  // A dev start at a section's way in: where to stand and what to carry.
  function devStart(at){
    const k=kitAt(at==='hall'||at==='gate'?1:2);
    if(at==='hall')return {p:{x:0,y:HALL.A.top,z:HALL.A.z1-1.5,yaw:0,pitch:0},inv:Object.assign(k,{owned:k.owned.concat(['gun']),weapon:'rope',ropes:3})};
    if(at==='gate')return {p:{x:0,y:GATE.y,z:GATE.corridor.z1-1,yaw:0,pitch:0},inv:Object.assign(k,{owned:k.owned.concat(['gun','glider']),weapon:'gun',ropes:1,crystals:1})};
    if(at==='chute')return {p:{x:0,y:CHUTE.top.y,z:CHUTE.top.z0-1,yaw:0,pitch:0},inv:k};
    if(at==='chimney')return {p:{x:0,y:CHIM.F,z:CHIM.s0+1,yaw:0,pitch:0},inv:Object.assign(k,{owned:k.owned.concat(['grapple']),grapple:1})};
    return null;
  }
  // The hand items in key order: the keys follow what you own.
  const HAND=['pick','rope','crystal','gun','glider','flame','rocket'];
  const handOrder=owned=>HAND.filter(i=>owned.includes(i));
  const clock=t=>floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0');
  return {CH,CW,CD,SW,CHH,WELL,HALL,GATE,CHUTE,CHIM,SAFE1,SAFE2,SAFE3,SAFES,SECTIONS,index,inBox,sectionAt,awake,inSafe,
    trigger,level,frontZ,caught,headStart,MIN_HEAD,STARTS,PACE,paceMargins,
    OPEN_T,SLOW_T,SLOW_H,DOOR_H,PASS_H,doorH,doorK,doorOpen,passable,WAVES,MAX_ALIVE,SPACING,due,waveTotal,ON_FACE_DEAD,
    ROUTE,at,FOUND,NEED,ROPES_FOUND,ROPES_USED,ropesAlong,GRAPPLE,CLUSTERS,CLEAN_NEED,SUGGESTED,budget,reaches,MARGIN,EYE,
    fresh,snapshot,restore,START,respawnAt,die,reach,run0,kitAt,parseFrom,devStart,HAND,handOrder,clock};
})();
