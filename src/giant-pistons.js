'use strict';
// THE GREAT PISTONS, OUTSIDE ON HIM: a tower of the pistons that once lifted his foot (their look: src/parts/pistons.js), open to the wind, as high as one likes, anywhere on his wall. They stand still, whatever he does. On each cylinder a brass valve that shines as all that one can shoot. A shot at it: a hiss, then steam SHOOTS its head 9 m up in .6 s, with whoever stands on it or holds its post; there it trembles 4 s, then it sinks. With nobody on it, it holds back up to 2.2 s: who shoots the next one's valve from where he stands leaps onto it, and it goes as he lands. Who jumps as it comes to its height flies on to the next.
// pistonShots: the rules. pistonTower({count}): the machine and what carries it, as a room of the kit (both pure; Node-tested: tests/giant-pistons-tests.js). giantPistons(level, list, o): sets any number of them on the walking giant (kit-on-him.js: how one goes along, holds on, is pushed). valvePlay: the shots, the shine (browser).
// list: plain numbers: {u, v: where the first one's head is as it is down, in the wall's metres; turn: about the upright (degrees), count: how many pistons, 3 to 15 (every third stands farther out: from it one does not get back to the rock: 4, 5, 7, 8, 10 .. are good), side: 1 or -1: to which side the second one stands, out: farther out than it needs (m), wall: its id}.
// Metres of its own: x aside, y up from the first head, z out from his rock (z 0: where it stands out farthest behind it).
const pistonShots=(()=>{
  const {min,max,abs,sin,exp,hypot}=Math,gone=(typeof pistonRules!=='undefined'?pistonRules:require('./parts/pistons.js').pistonRules).gone,clamp=(v,a=0,b=1)=>max(a,min(b,v));
  // S: so far a head goes (m). HISS: from the shot until it goes, WAIT: with nobody on it: so long it holds back, shaking (then a foot on it lets it go at once): who shoots from the one before can leap onto it. RISE: up, STAY: it stays there, WARN: the last of that its lamp is red, SINK: down again (s). SAG: it gives under you (m).
  // LEAP: who jumps off as it comes to its height is thrown so fast (m/s), SPRING: later, up there (it stands on steam: it gives, and gives back), JUMP: while it still goes; EARLY: so long after it has gone, LATE: so long after it has come there, that is over (s). HIT: so near to the valve's middle a shot counts (m), WIDER: and so much more for each metre it comes from.
  const R={S:9,HISS:.3,WAIT:2.2,RISE:.6,STAY:4,WARN:1.3,SINK:3.4,SAG:.05,LEAP:12.5,SPRING:9.6,JUMP:8,EARLY:.26,LATE:.24,HIT:.42,WIDER:.006};
  const one=()=>({s:'low',t:0,x:0,from:0,v:0,a:0,w:0});
  // (A shot counts as long as the valve is not open: as it is down, and as it sinks.)
  const ready=q=>q.s==='low'||q.s==='sink',shot=q=>{if(!ready(q))return false;Object.assign(q,{s:'hiss',t:0,from:q.x});return true;};
  // One step. mine: somebody stands on it or holds its post. tell(what): 'go', 'up', 'sink', 'low'.
  function step(q,dt,tell=()=>{},mine=true){
    const x0=q.x,to=s=>{q.t=0;q.s=s;q.from=q.x;tell(s==='rise'?'go':s==='high'?'up':s);};q.t+=dt;
    if(q.s==='hiss'&&q.t>=(mine?R.HISS:R.WAIT)){const t=min(dt,q.t-(mine?R.HISS:R.WAIT));to('rise');q.t=t;}
    if(q.s==='rise'){const T=R.RISE*max(.35,1-q.from);q.x=q.from+(1-q.from)*gone(q.t/T,.3,.3);if(q.t>=T){q.x=1;to('high');}}
    else if(q.s==='high'){if(q.t>=R.STAY)to('sink');}
    else if(q.s==='sink'){q.x=q.from*(1-gone(q.t/R.SINK,.3,.3));if(q.t>=R.SINK){q.x=0;to('low');}}
    // (The wheel of the valve spins from the shot, and runs out.)
    q.w=q.s==='hiss'?26:q.w*exp(-dt*1.6);q.a=(q.a+q.w*dt)%6.2832;q.v=dt>0?(q.x-x0)/dt:0;
  }
  // How good the moment is to jump off: 0..1.
  const timed=q=>q.s==='rise'?clamp((q.t-R.EARLY)/.16):q.s==='high'?clamp(1-q.t/R.LATE):0;
  // How it trembles (m): before it goes, up there, most just before it sinks.
  const shiver=(q,t,n=0)=>{const k=q.s==='hiss'?.8+min(1,q.t/R.WAIT):q.s==='high'?.45+.55*clamp((q.t-R.STAY+R.WARN)/R.WARN):0;return k*(.010*sin(t*71+n)+.006*sin(t*113+n*2));};
  // What its lamp tells: 1: it goes up, or is there; -1: it is about to sink, or sinks; 0: nothing.
  const lamp=q=>q.s==='hiss'||q.s==='rise'?1:q.s==='high'?q.t>R.STAY-R.WARN?-.7:1:q.s==='sink'?-1:0;
  return Object.assign(R,{one,ready,shot,step,timed,shiver,lamp,clamp});
})();
const pistonTower=(()=>{
  const {max,min,sin,cos,hypot,atan2,PI,abs,round,sqrt}=Math,Q=pistonShots,S=Q.S,DARK={kind:'plate',tone:.8},UP=[0,0,PI/2],BRASS={kind:'gold',tone:.95,edge:false,rivets:false};
  // Three columns, 5 m from middle to middle: two before the wall, one farther out, over nothing. (Of two in one column the upper stands three heads higher: its rod, as it is down, ends well over who stands on the lower one as that is up. REACH: so long is a rod.)
  const COL=[[0,2.9],[-5,2.9],[-2.5,7.23]],REACH=S+1.27+.28,R=1.5;
  // Where the valve of each stands, from its middle: outwards, away from the other two: against the sky, before one's eyes on its own head and on the one before. ARM: so far out (m), HIGH: over the head as it is down.
  const ARM=3.05,HIGH=1.5,WAY=[[.6,.8],[-.6,.8],[0,1]],POST=[[-.51,-.68],[.51,-.68],[.85,0]];/* (POST: where the post stands on each: beside the ways one leaps, never where one lands) */
  const pistons=(count,side)=>Array.from({length:count},(_,i)=>{const [x,z]=COL[i%3],low=i*S,[a,b]=WAY[i%3],[c,d]=POST[i%3];return {id:'g'+i,post:[c*side,d],x:x*side,z,low,g:'up',reach:REACH,foot:low-1.7-REACH-.05,valve:{x:x*side+a*side*ARM,y:low+HIGH,z:z+b*ARM,way:[a*side,b]}};});
  // (Out here they have stood in sun and rain for ages: its boards are dark, its brass is dull.)
  const OLD={wood:.42,gold:.20,rope:.40,rust:.75},old=b=>({...b,forms:b.forms.filter(f=>!(f.kind==='gold'&&f.box?.[0]>.5&&f.ghost))/* (no arrows on them any more: they do not go with his steps) */.map(f=>{const k=OLD[f.kind||'wood'];return k?{...f,tone:(f.tone??1)*k}:f;})});
  // A brass pipe from the cylinder out and up to the valve; the valve's wheel is a body of its own: it spins.
  function pipe(q){
    const v=q.valve,[a,b]=v.way,e=atan2(a,b),y=q.top-.35,r=1.1,l=ARM-r,o=[];
    o.push({ring:[1.08,1.34,.34],at:[q.x,y,q.z],turn:UP,kind:'gold',tone:.4,edge:false},{rod:[.11,l],at:[q.x+a*(r+l/2),y,q.z+b*(r+l/2)],turn:[0,e-PI/2,0],...BRASS,tone:.55},{rod:[.17,.34],at:[v.x,y,v.z],turn:UP,...BRASS,tone:.5},
      {rod:[.09,v.y-y-.2],at:[v.x,(v.y-.2+y)/2,v.z],turn:UP,...BRASS,tone:.55});
    for(const k of [.33,.66])o.push({rod:[.135,.12],at:[v.x,y+(v.y-y)*k,v.z],turn:UP,...BRASS,tone:.8});
    // The valve: a belly of brass, a cap, a short spout to the side.
    o.push({turned:[[-.30,.10],[-.20,.24],[0,.29],[.20,.24],[.30,.11],[.42,.11],[.46,.17],[.54,.16],[.58,.05]],at:[v.x,v.y,v.z],turn:UP,...BRASS},{rod:[.07,.34],at:[v.x-a*.36,v.y,v.z-b*.36],turn:[0,e-PI/2,0],...BRASS,tone:.7});return o;
  }
  const wheel=()=>[{ring:[.235,.315,.075],...BRASS,tone:1.1,ghost:true,turn:[0,-PI/2,0]},...[0,1,2].map(k=>({box:[.52,.055,.045],turn:[0,0,k*PI/3],...BRASS,ghost:true})),{rod:[.065,.13],turn:[0,-PI/2,0],...BRASS,ghost:true}];
  // rock(x, y): how far back his rock is there (z, 0 or less): so far go the girders.
  function tower({count=5,side=1,rock=()=>0}={}){
    count=max(3,min(15,round(count)));const great=pistons(count,side),M=pistonMachine({z:2.9,wall:false,deep:-9,great}),o=[],brass=[],back=(x,y)=>max(-9,min(0,rock(x,y)))-.7,beam=(x,y,z1,w,h)=>{const z0=back(x,y);o.push({box:[w,h,z1-z0],at:[x,y,(z0+z1)/2],...DARK,edge:false,rivets:false},{box:[w+.5,h+.5,.34],at:[x,y,z0+.72],kind:'rust',tone:.8,edge:false});};/* (and the plate it is bolted to him with) */
    for(const q of great){q.top=M.GREAT.find(g=>g.id===q.id).top;brass.push(...pipe(q));}
    // What carries each cylinder: beside it, never under it: there somebody's head comes up. For the two before the wall a girder on each side; the third hangs at the end of one great girder that goes out between them, with a strut under it.
    for(const q of great)for(const y of [q.foot+.45,q.foot+S*.62]){
      const r=1.15,low=y<q.foot+1;o.push({ring:[r-.05,r+.14,.4],at:[q.x,y,q.z],turn:UP,...DARK,edge:false},{ring:[r-.03,r+.10,.22],at:[q.x,y+2.6,q.z],turn:UP,kind:'rust',edge:false});
      if(q.z<5){for(const s of [-1,1]){beam(q.x+s*(r+.16),y,q.z+r*.6,.26,.42);const x=q.x+s*(r+.16),z0=back(x,y-2),l=hypot(q.z-z0,2.2);if(low)o.push({box:[.2,.24,l],at:[x,y-1.25,(q.z+z0)/2],turn:[atan2(2.2,q.z-z0)*-1,0,0],...DARK,edge:false,rivets:false});}}
      else if(low){beam(q.x,y,q.z-r+.1,.44,.62);const z0=back(q.x,y-4.4),z1=q.z-r-.2,l=hypot(z1-z0,4.2);o.push({box:[.32,.40,l],at:[q.x,y-2.35,(z0+z1)/2],turn:[-atan2(4.2,z1-z0),0,0],...DARK,edge:false,rivets:false});}}
    const ids=great.map((q,i)=>'v'+i),OF=Object.fromEntries(great.map(q=>[q.id,q]));
    // ---------- how it goes ----------
    const lifted=(A,q)=>A.at[great.indexOf(OF[q.id])].x*S,sound=(M,name,v,at,o={})=>{const l=M.any.loud;l.push([name,v,at,o.pitch||1]);if(l.length>24)l.shift();if(M.heard)M.heard(name,v,at);},steam=(M,at,n,w)=>{const l=M.any.steam;l.push([at,n,w]);if(l.length>24)l.shift();};
    function place(I){const A=I.any;great.forEach((q,i)=>{const e=A.at[i],b=I.b[q.id];b.x=q.x;b.z=q.z;b.y=q.low+e.x*S+Q.shiver(e,I.t,q.x+i)-(A.sag[i]||0);const w=I.b[ids[i]],v=q.valve;/* (Before the valve, towards the head: there one stands who shoots.) */w.x=v.x-v.way[0]*.33;w.y=v.y;w.z=v.z-v.way[1]*.33;const f=atan2(-v.way[0],-v.way[1])/2,s=e.a/2;/* (turned that way, then round itself) */w.q=[sin(f)*sin(s),sin(f)*cos(s),cos(f)*sin(s),cos(f)*cos(s)];});}
    function start(I){I.any=Object.assign(I.any||{},{at:great.map(Q.one),sag:[],loud:[],steam:[],you:null,shots:0});for(const b of [...M.bodies,{id:'girders'},{id:'brass'},...ids.map(id=>({id}))])I.b[b.id]={x:0,y:0,z:0,turn:[0,1,0],a:0};place(I);}
    // A shot has met valve i. false: it is open already.
    function shot(I,i){const q=great[i],v=q.valve;if(!Q.shot(I.any.at[i]))return false;I.any.shots++;const at=[v.x,v.y,v.z];sound(I,'knock',.9,at,{pitch:1.9});sound(I,'hiss',1,at,{pitch:1.35});steam(I,[v.x-v.way[0]*.5,v.y,v.z-v.way[1]*.5],9,.55);return true;}
    function step(I,dt,you={}){
      const A=I.any,on=you.on||[];if(you.y!==undefined)A.you={x:you.x,y:you.y,z:you.z,vx:you.vx,vy:you.vy,vz:you.vz,stands:you.stands,holds:on.length>0};
      great.forEach((q,i)=>{const e=A.at[i],at=[q.x,q.low-2.2,q.z],up=[q.x,q.low+S-2,q.z],mine=you.stands===q.id||on.some(h=>h.body===q.id);if(mine&&e.s==='high'&&A.at[i+1]?.s==='hiss')e.t=min(e.t,Q.STAY-Q.WARN);/* (it waits for him, as the next one does) */
        Q.step(e,dt,what=>{
          if(what==='go'){sound(I,'bang',1,at,{pitch:1.15});sound(I,'whoosh',1,[q.x,q.low+S*.5,q.z]);steam(I,at,26,2.4);steam(I,[q.x,q.low-.1,q.z],16,2.6);/* (round its rim, too: who rides leaves a cloud behind) */if(I.shake)I.shake(mine?1:.35);if(mine&&I.press)I.press(3.2);if(I.dust)I.dust([q.x,q.low-1.9,q.z+1.2],26);}
          else if(what==='up'){sound(I,'thud',1,up,{pitch:.85});if(I.say)I.say('clack',.8,{at:up});steam(I,up,10,1.6);if(mine&&I.shake)I.shake(.8);if(mine&&I.press)I.press(-1.4);}
          else if(what==='sink'){sound(I,'sigh',.8,up);sound(I,'squeal',.35,up,{pitch:.8});}else if(what==='low')sound(I,'thud',.5,at,{pitch:.8});},mine);
        // (Steam under it as it goes; a thin breath as long as it stands up there.)
        const wet=e.s==='rise'?150:e.s==='hiss'?22:e.s==='high'?6:0;/* (puffs a second) */if(wet&&(e.wet=(e.wet||0)+dt*wet)>=2){const n=Math.floor(e.wet);e.wet-=n;steam(I,e.s==='rise'?[q.x,q.low+e.x*S-2.3,q.z]:at,n,e.s==='rise'?1.7:e.s==='hiss'?1.3:1);}
        // (It holds back: louder and higher, till somebody is there.)
        if(e.s==='hiss'&&e.t>=1&&e.t-dt<1)sound(I,'hiss',1.3,at,{pitch:1.7});if(e.s==='high'&&mine&&e.t>Q.STAY-Q.WARN&&I.shake)I.shake(.16);
        A.sag[i]=(A.sag[i]||0)+((you.load&&you.load[q.id]||0)*Q.SAG-(A.sag[i]||0))*(1-Math.exp(-dt*7));});
      if(I.say){let v=0,where=null;great.forEach((q,i)=>{const s=abs(A.at[i].v)*S;if(s>.05&&A.at[i].s==='sink'){v=max(v,min(1,s/6)*.6);where=[q.x,q.low+A.at[i].x*S-1.5,q.z];}});I.say('turn',v,{at:where,pitch:.72});}
      place(I);
    }
    // (free: s that his steps cannot push him: till he has landed.)
    // Off a head (the kit asks): who jumps just as it comes to its height flies on, 3.8 m high; else as he jumps himself, and never faster, however fast it goes.
    function fling(I,q){const i=great.findIndex(g=>g.id===q.body);if(i<0)return null;const e=I.any.at[i],y=I.any.you||{vx:0,vz:0},k=Q.timed(e),c=v=>max(-5.5,min(5.5,v||0));if(q.jumped){if(e.s!=='rise'&&e.s!=='high')return null;const u=e.s==='high'?Q.SPRING:Q.JUMP;return {v:[c(y.vx),u+(Q.LEAP-u)*k,c(y.vz)],free:.95+.35*k};}if(e.s==='rise'||e.v>.3)return {v:[0,min(Q.JUMP,e.v*S),0],free:.3};return null;}
    // What each lamp tells (pistonsLook).
    const lamps=great.map((q,i)=>({q:{...q,thick:1.15},i:0,at:[q.post[0],1.53,q.post[1]],n:0,k:i}));
    const machine={PISTONS:M.PISTONS,GREAT:M.GREAT,signals(I){for(const s of lamps)s.n=Q.lamp(I.any.at[s.k]);return lamps;}};
    return {title:'THE GREAT PISTONS',count,side,great,machine,valves:great.map(q=>q.valve),shot,start,step,fling,lifted:(I,q)=>lifted(I.any,q),top:count*S,
      bodies:[...M.bodies.map(old),{id:'girders',forms:o,drag:false},{id:'brass',forms:brass,drag:false},...ids.map(id=>({id,forms:wheel(),drag:false}))]};
  }
  return Object.assign(tower,{S,COL,R,REACH,ARM,HIGH,pistons,
    // How far out his rock may stand behind it: where a head goes by with somebody on it (x, from, to): [x, how far before z 0 the rock must stay].
    near:side=>[[0,2.9-R],[-5*side,2.9-R]].map(([x,z])=>[x,z-.75])});
})();

// ==================== on the walking giant ====================
function giantPistons(level,list,o={}){
  const wall=e=>e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0],high=o.rock||((q,u,v)=>journeyRock.at(q).high(u,v)),T=pistonTower,{sin,cos,atan2,max,min,PI}=Math;
  const all=list.map((e,i)=>{
    const q=wall(e),count=max(3,min(15,e.count||5)),a=(e.turn||0)*PI/180,n=[q.n[0]*cos(a)+q.n[1]*sin(a),q.n[1]*cos(a)-q.n[0]*sin(a)],turn=atan2(n[0],n[1]),x=[cos(turn),-sin(turn)],along=x[0]*q.s[0]+x[1]*q.s[1],near=x[0]*q.n[0]+x[1]*q.n[1],side=(e.side||1)*(along<0?-1:1);
    // His rock behind it, in its own metres, before it knows how far out it stands.
    const face=(X,y)=>(high(q,e.u+X*along,e.v+y)-X*near)/max(.5,n[0]*q.n[0]+n[1]*q.n[1]);let most=-1e9;
    for(const [X,k] of T.near(side))for(const d of [-1.6,-.8,0,.8,1.6])for(let y=-1.5;y<count*T.S+2.5;y+=.7)most=max(most,face(X+d,y)-k);most+=e.out||0;
    const at=[q.n[0]*0+q.s[0]*e.u+n[0]*most,e.v,q.n[1]*0+q.s[1]*e.u+n[1]*most];return {id:'pistons'+i,part:q.part,at,turn,room:Object.assign(T({count,side,rock:(X,y)=>min(0,face(X,y)-most)}),{rises:10,shows(scene,M,level){return pistonShows(scene,M,level,this.machine);}}),entry:e};});
  // (Those of each part of him by themselves: they go with that part.)
  const parts=[...new Set(all.map(e=>e.part))],R=parts.map((part,i)=>kitOnHim(level,'pistons'+(i||''),all.filter(e=>e.part===part),{part,look:typeof kitLookOnHim!=='undefined'?(...a)=>kitLookOnHim(...a):null}));if(R[0]){R[0].list=all;R[0].each=R;}parts.forEach((part,i)=>valvePlay(level,()=>R[i].m.machines,part));level.pistons=R[0]||null;return level;
}
// ==================== the shots (browser only) ====================
// valvePlay(level, machines, part): a shot at a valve opens it; it shines as all one can shoot (shot-shine.js) as long as it is shut. machines(): those of giant-parts.js, part: which part of him they stand on (null: a room). Call it once, after whatever else hangs itself round level.demo.
function valvePlay(level,machines,part=null){
  const demo=level.demo;level.demo=(scene,p,fight)=>{
    const room=demo(scene,p,fight),R=pistonShots,{hypot,exp}=Math,H=levelFrame(level,part),all=machines().flatMap(m=>(m.room.valves||[]).map((v,i)=>({m,i,at:m.out([v.x,v.y,v.z]),k:1}))),shine=shotShine(scene,all.length),other=level.foes,state=v=>v.m.M.any.at[v.i];
    level.foes={...other,
      rayHit(a,d){let b=other?other.rayHit(a,d):null;if(!H.on())return b;const o=frameAt(H.to,a),w=frameWay(H.to,d);for(const v of all){const x=v.at[0]-o[0],y=v.at[1]-o[1],z=v.at[2]-o[2],t=x*w[0]+y*w[1]+z*w[2],r=R.HIT+R.WIDER*t,q=x*x+y*y+z*z-t*t;if(t<=0||q>r*r)continue;const dist=Math.max(.05,t-.55);/* (before its own wheel, that is iron, too) */if(dist<(b?b.dist:Infinity))b={dist,foe:v,valve:v,shut:true};}return b;},
      // (A pickaxe does not open it.)
      shoot(h,how){if(!h.valve)return other.shoot(h,how);return how==='pick'?false:h.valve.m.room.shot(h.valve.m.M,h.valve.i);}};
    let then=performance.now(),clock=0;
    return Object.assign(Object.create(room),{valves:all,
      update(dt){H.turn();room.update(dt);},
      view(camera){room.view(camera);const now=performance.now(),dt=Math.min(.1,Math.max(0,now-then)/1000);then=now;clock+=dt;const on=H.on();all.forEach((v,i)=>{v.k+=((R.ready(state(v))?1:0)-v.k)*(1-exp(-dt*9));shine.set(i,frameAt(H.fro,v.at),.46,on?v.k:0);});shine.view(camera,clock);}});};
  return level;
}
// To try them: beside the first camp of The Veteran (?level=veteran&pistons=1; off by default).
giantPistons.TRY=[{u:322,v:-537,count:5,side:1}];
if(typeof module!=='undefined')module.exports={pistonShots,pistonTower,giantPistons};
