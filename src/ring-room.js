'use strict';
// WIND RING (?level=ring): the wide plain, a broken tower in its middle (ring-tower.js) and three rings of wind (ring-play.js): from the grass once and a half round the tower up to its top; from there down again through the hole in it and
// under its arch; and from the high rock on the top far out over the plain and back. ringLevel: the place (pure but for buildScene: ring-plain.js); ringRoom: its play.
function ringLevel(bird/* BIRD: bird-room.js: no rings, a second high rock: bird(T, ground) */){
  const {abs,min,max,hypot,sin,cos,floor,PI}=Math,noise=caveNoise(20261228),K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],D=PI/180;
  const ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // ---------- the ground ----------
  // Long low waves, as on the horse's plain; hills farther off, higher ones at the end of it; a low mound the tower stands on. (GROUND: the same for the graphics card.)
  function ground(x,z){
    const r=hypot(x,z),h=1.5*sin(x*.034+1)*sin(z*.029+.4)+.55*sin(x*.071+z*.049)+.07*sin(x*.31-z*.27)+4*(1-ease(20,95,r));if(r<280)return h;
    return h+ease(280,560,r)*(13+13*sin(x*.011+.7)*sin(z*.009+2.1)+5*sin(x*.027+z*.023))+(r>1300?ease(1300,3800,r)*(150+130*sin(x*.0019+1.1)*sin(z*.0023+.4)+60*sin(x*.0047-z*.0039)):0);
  }
  const GROUND=`float ground(vec2 q){float r=length(q),h=1.5*sin(q.x*.034+1.)*sin(q.y*.029+.4)+.55*sin(q.x*.071+q.y*.049)+.07*sin(q.x*.31-q.y*.27)+4.*(1.-smoothstep(20.,95.,r));
    return h+smoothstep(280.,560.,r)*(13.+13.*sin(q.x*.011+.7)*sin(q.y*.009+2.1)+5.*sin(q.x*.027+q.y*.023))+smoothstep(1300.,3800.,r)*(150.+130.*sin(q.x*.0019+1.1)*sin(q.y*.0023+.4)+60.*sin(q.x*.0047-q.y*.0039));}`;
  const T=ringTower(ground),TOP=T.TOP,at=(x,z,y)=>[x,y===undefined?ground(x,z)+ringStone.SIZE[1][1]-.04:y,z];

  // ---------- the rings ----------
  // a: bearing round the tower (0: where you begin, on to its right), r: how far from its middle, y: how high.
  const round=(a,r,y)=>[r*sin(a*D),y,r*cos(a*D)],unit=v=>{const l=hypot(...v);return v.map(x=>x/l);},fixed=v=>()=>v,low=(x,h,z)=>[x,ground(x,z)+h,z],
    // (Drawn by hand, then each point a little towards its neighbours: no bend is sharper than need be.)
    mild=P=>fixed(P.map((p,i)=>i&&i<P.length-1?p.map((v,k)=>(P[i-1][k]+4*v+P[i+1][k])/6):p));
  const GRASS=[10,168],HIGH=TOP+.28,SPOT={x:0,y:TOP+.09,z:-1.5,yaw:PI,pitch:-.06},LAND=[14,191];
  const RINGS=[
    {name:'up',at:fixed(at(...GRASS)),out:fixed(unit([.36,.42,-.83])),long:16.5,
      way:mild([round(17,146,16),round(42,122,28),round(68,108,38),round(95,99,48),round(125,91,58),round(160,84,69),round(200,78,81),round(240,74,93),round(280,70,105),round(320,66,117),round(360,62,128),round(399,59,139.5),round(431,57,150),round(460,50,160),round(482,36,167),round(504,19,166.5)]),
      to:fixed(SPOT),into:fixed(unit([-.74,-.28,.61])),
      see:({t,T,at})=>({at:[at[0]*.12,min(150,at[1]+14),at[2]*.12],w:.60*ease(1.6,4,t)})},
    // Out over the edge, a wide bow back, straight through the hole in the tower, round behind it, under its arch, and round to where you began.
    {name:'down',at:fixed([1,HIGH,11.6]),out:fixed(unit([-.16,.38,.91])),long:18.5,
      way:mild([[-10,176,48],[-34,181,90],[-48,174,136],[-32,160,174],[4,146,184],[33,132,160],[34,120,120],[18,109,80],[4,101.5,42],[0,99,14],[0,96,-16],[2,90,-56],[12,80,-98],[38,68,-134],[74,56,-146],[108,45,-124],[114,35,-78],[80,28,-34],[45,23,3],[28,20,44],[30,18,92],[42,17,134],[51,14.5,166],[46,9.8,190],[30,5,196]]),
      to:fixed({x:LAND[0],y:ground(...LAND)+.09,z:LAND[1],yaw:.12,pitch:.16}),into:fixed(unit([-.93,-.20,-.30])),
      // (The tower, as long as you come towards it; not once you are in it.)
      see:({t,at})=>({at:[0,T.EYE.y,0],w:t<9.5&&at[2]>0?.85*ease(2,3.8,t)*ease(16,58,at[2]):0})},
    // Down to the grass, low and fast through two more arches, over the river, up high: there he is, on his walk; and home.
    {name:'far',at:fixed([T.HORN.x,T.top(T.HORN.x,T.HORN.z)+.28,T.HORN.z]),out:fixed(unit([-.50,.33,-.80])),long:26.5,
      way:mild([[-28,172,-42],[-28,156,-86],[-4,116,-136],[50,68,-182],low(92,30,-236),low(124,20,-284),low(150,18,-318),low(192,17,-346),low(266,18,-356),low(356,24,-350),low(446,36,-362),[530,80,-380],[590,128,-342],[596,176,-266],[546,212,-200],[452,234,-168],[336,238,-158],[220,228,-150],[126,212,-138],[56,195,-114],[14,181,-76],[2,170.5,-34]]),
      to:fixed(SPOT),into:fixed(unit([.0,-.28,.96])),
      see:({t})=>{const a=level.outside?level.outside.giant.at:-.4;return {way:[-sin(a),.10,-cos(a)],w:ease(10.4,12.6,t)*(1-ease(17,19.6,t))};}}];

  // ---------- the stones ----------
  const {KINDS,STONES,stone,A,rnd,from,about,FAR}=plainStones(8128,ground,noise);
  for(const [x,z,s] of T.FALLEN){stone(1,x,z,s*1.6,A(0,6.3),.62);for(let j=0;j<3;j++){const b=A(0,6.3),e=s*A(1.6,2.8);stone(floor(rnd()*4),x+e*sin(b),z+e*cos(b),s*A(.25,.6),A(0,6.3),A(.5,.75));}}
  // Old stones: two gates of them on the way to the first ring, a ring of them farther on.
  for(const [x,z,k,s] of [[4,180,4,1.15],[16.5,180,5,1.2],[2.5,157,5,1.1],[18,156,4,1.25]])stone(k,x,z,s*1.15,A(0,6.3),.58,A(-.1,.1));
  for(const [i,k,s] of [[0,4,1],[1,5,1.05],[2,4,.9],[4,5,1.15],[5,6,1],[7,4,1.1]]){const a=.9+i/9*2*PI;stone(k,-92+8*sin(a),104+8*cos(a),s*1.35,a+A(-.3,.3),k===6?.5:.6,k===6?0:A(-.12,.12));}
  const clear=(x,z)=>hypot(x,z)>46&&hypot(x-ARCHX,z)>17&&hypot(x-GRASS[0],z-GRASS[1])>9&&hypot(x-LAND[0],z-LAND[1])>9,ARCHX=T.ARCH.x+T.ARCH.w;
  for(let i=0;i<230;i++){
    const a=A(0,6.3),d=44+240*rnd()**.7,x=d*sin(a),z=d*cos(a),s=i<34?A(1.5,2.8):A(.25,.85);if(!clear(x,z))continue;stone(floor(rnd()*4),x,z,s,A(0,6.3),A(.5,.8));
    if(i%3===0)for(let j=0;j<2;j++){const b=A(0,6.3),e=s*A(1.2,2),X=x+e*sin(b),Z=z+e*cos(b);if(clear(X,Z))stone(floor(rnd()*4),X,Z,s*A(.25,.5),A(0,6.3),A(.5,.8));}
  }
  const stonesAt=about();

  // ---------- all of it: metres to the nearest rock or the ground ----------
  const second=bird?bird(T,ground):null;/* BIRD */
  const LOW=[];if(!bird)for(const q of RINGS){LOW.push([1,q.at()]);const e=q.to();if(!LOW.some(o=>o[0]===0&&hypot(o[1][0]-e.x,o[1][2]-e.z)<1))LOW.push([0,[e.x,e.y,e.z]]);}
  function rock(x,y,z){
    let d=min((y-ground(x,z))*.96,T.F(x,y,z));for(const [k,q] of LOW){const a=abs(x-q[0]),b=abs(z-q[2]);if(a<d+3&&b<d+3)d=min(d,ringStone.rock(k,x-q[0],y-q[1],z-q[2]));}
    if(second)d=min(d,second.F(x,y,z));/* BIRD */d=min(d,max(FAR,y-9));const l=y<9&&stonesAt(x,z);if(l)for(const q of l)if(hypot(x-q.x,z-q.z)-q.reach<d)d=min(d,from(q,x,y,z));return d;
  }
  // Metres to the nearest of the ways one flies: there nothing may grow.
  const AIR=[];for(const q of RINGS){const e=q.to(),a=q.at(),w=ringRules.way([[a[0],a[1]+ringRules.HIGH,a[2]],...q.way(),[e.x,e.y+ringRules.HIGH,e.z]],q.out(),q.into());for(let s=0;s<=w.L;s+=5)AIR.push([...w.at(s).at]);}
  const CLEAR=(x,y,z)=>AIR.reduce((d,q)=>min(d,hypot(x-q[0],y-q[1],z-q[2])),1e9);
  const kit=caveKit(rock,{top:420,bottom:-9}),M=kit.movement,START={x:LAND[0],z:LAND[1],y:ground(...LAND)+.09,yaw:.12,pitch:.20};
  function normal(x,y,z,e=.1){const a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'ring',title:'WIND RING',goal:'Jump into the ring',note:'Test room: a ring of wind that sends you flying: round a broken tower, down through it, and far out over the plain.',
    live:false,bloomLuma:false,kit:[],noCrystals:true,egg:null,start:START,sight:7000,SIDE:640,DOTS:2048,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,
    LAND:999,TOP,FOOT:null,HEART:null,LEDGES:[START],LEANS:-.3,GROUND,KINDS,STONES,tower:T,second,RINGS,CLEAR,ground,normal,rock,F:rock,centre:()=>[0,0],from,
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],surface:(q,n)=>({kind:'stone',tile:-1,lean:n.y<-.3}),
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>ground(x,z),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // The first is the room's one line (ringRoom); the last five are the arms' (climbRoom).
    hints:['','Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:p=>p.ground&&hypot(p.x-START.x,p.z-START.z)<3?0:-1,
    demo:(scene,p,fight)=>teachRoom(p,fight,level,ringRoom(scene,p,fight,level),()=>({near:{ring:()=>false},past:()=>[]})),
    get map(){if(!tex){tex=stoneNoise(grain);tex.anisotropy=8;}return tex;},// (From high up the plain lies very flat before you.)
    buildScene:(scene,shared)=>buildRingPlain(scene,shared,level),
  };
  return level;
}

// ---------- the play (game.js: body, hold, drag, mouse, key, look, view, update, halt) ----------
// The climbing room's, with the parachute and the rings; a short list to tick, and one line.
function ringRoom(scene,p,fight,level){
  const {min,max,hypot}=Math,T=level.tower,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const room=ringPlay(scene,p,fight,level,chuteRoom(scene,p,fight,level,climbRoom(scene,p,fight,level)),{rings:level.RINGS,on:event}),S=room.ring.state,list=room.ring.list;
  // ---------- what to do: a list, ticked, and one line ----------
  const LIST=['Jump into the ring','Look round while you fly','Land on the top','Fly through the tower','Fly far out'],DONE=LIST.map(()=>false);
  function tick(i){if(DONE[i])return;DONE[i]=true;say('climbPeak');}
  function event(e,n){
    if(e==='take')tick(0);else if(e==='free')tick(1);
    else if(e==='down'){if(n.q.name==='up')tick(2);if(n.q.name==='far')tick(4);}
  }
  const WASD='<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>';
  function line(){
    if(S.st==='wait')return '';
    // (Until you have looked round yourself; then the air is free of words.)
    if(S.st==='fly')return DONE[1]||S.t<1.6||S.t>9?'':'<kbd>Mouse</kbd> look round '+WASD+' drift';
    if(S.st!=='none')return '';
    if(p.y>level.TOP-4)return !DONE[3]?'The ring at the edge: down, through the tower':!DONE[4]?'The ring on the high rock: far out and back':'';
    return p.y<20?!DONE[0]?'Walk into the ring':!DONE[2]||!DONE[3]||!DONE[4]?'The ring takes you up again':'':'';
  }
  const css=document.createElement('style');
  css.textContent=`/* The letters of the cards (teach.js), thin, in whole letter pixels (--u), as in the horse's room. */
.level-ring #climbHint{top:auto;bottom:calc(var(--bars) + var(--u,2px)*8);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*10);border-radius:0;background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
.level-ring #climbHint kbd,#ringList kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);text-align:center;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#ringList{position:fixed;left:0;top:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*9) calc(var(--u,2px)*7) calc(var(--u,2px)*6);pointer-events:none;background:linear-gradient(90deg,#0b0705c8,#0b0705b4 74%,#0b070500);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*13) Thin,Arial,sans-serif;color:#e6d6bc;opacity:0;transition:opacity .4s}
.play #ringList{opacity:1}body.reading #ringList{opacity:0}
#ringList p{position:relative;margin:0;padding:0 calc(var(--u,2px)*16) 0 calc(var(--u,2px)*16);white-space:nowrap;opacity:.86}#ringList p b{position:absolute;left:0;width:calc(var(--u,2px)*10);text-align:right;font-weight:400;color:#b99c7c}
#ringList p.ok{opacity:.9}#ringList p.on{opacity:1;color:#fff3e0;background:linear-gradient(90deg,#b98a5e55,#b98a5e00)}#ringList p.on b{color:#ffd08a}
#ringList p i{display:none;position:absolute;right:0;top:calc(var(--u,2px)*3);left:auto;border:0;box-shadow:none;transform:none;width:calc(var(--u,2px)*9);height:calc(var(--u,2px)*7);background:#ffd08a;clip-path:polygon(0 43%,14% 43%,14% 57%,28% 57%,28% 71%,43% 71%,43% 57%,57% 57%,57% 43%,71% 43%,71% 28%,86% 28%,86% 0,100% 0,100% 28%,86% 43%,86% 57%,71% 57%,71% 71%,57% 71%,57% 86%,43% 86%,43% 100%,28% 100%,28% 86%,14% 86%,14% 71%,0 71%)}#ringList p.ok i{display:block}
#ringList div{margin:calc(var(--u,2px)*5) 0 0 calc(var(--u,2px)*3);color:#cbb294}`;
  document.head.appendChild(css);
  const box=document.createElement('aside');box.id='ringList';box.innerHTML=LIST.map((q,i)=>`<p><b>${i+1}</b>${q}<i></i></p>`).join('')+'<div><kbd>T</kbd> back to the start</div>';document.body.appendChild(box);
  const rows=[...box.querySelectorAll('p')];let drawn='';
  function draw(){
    const i=DONE.findIndex(q=>!q),s=i+'|'+DONE.map(Number).join('');if(s!==drawn){drawn=s;rows.forEach((e,j)=>{e.className=(DONE[j]?'ok ':'')+(j===i?'on':'');});}
    const l=line();if(l!==level.hints[0])level.hints[0]=l;
  }
  const nav=document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('afterbegin','<span>Go into a ring: it throws you</span><span>In the air: <kbd>Mouse</kbd> look round, <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> drift</span>');
  function key(code){if(code==='Minus')DONE.fill(false);return room.key(code);}
  function update(dt){
    room.update(dt);
    // (Through the hole in the tower.)
    if(S.st==='fly'&&Math.abs(p.z)<8&&Math.abs(p.x)<T.EYE.w&&Math.abs(p.y+1.5-T.EYE.y)<T.EYE.h)tick(3);
    draw();
  }
  let then=performance.now();
  return Object.assign(Object.create(room),{key,update,done:DONE,list:box,
    view(camera){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;room.view(camera);level.plain.view(camera,dt);if(level.outside)level.outside.view(camera,dt,S);}});
}
