'use strict';
// THE PISTONS IN HIS SHIN (?level=part-pistons): the old war machine that lifts his foot. It does its duty still, step after step: each move of his walk pushes some of them up and draws others down.
// UP lifts the first, FORWARD the second, DOWN the third; then he STANDS, and there is time to climb. So one rides from one to the next, and changes before it sinks.
// Two ways: on the left the soldiers' lifts, with railings, from landing to landing (slow); on the right the great pistons, from one to the next without a rest (quick). High up both come to the KING, the greatest: old and tired, he sticks half way, trembles, and breaks loose as the foot comes down.
// pistonRules: when and how far each goes, from his walk alone (carryMotion, carry.js): the same in the room and in the real giant. Pure (Node-tested: tests/parts/pistons.js); partRooms.pistons: the room; pistonsLook, pistonTones: seen and heard, only in the browser.
// x to the right, y up, z out of the wall. Wood holds a pick; polished iron, dark plates and bronze do not.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const pistonRules=(()=>{
  const {min,max,abs,hypot,sin,exp,sqrt}=Math,clamp=(v,a=0,b=1)=>max(a,min(b,v)),ease=k=>{k=clamp(k);return k*k*(3-2*k);};
  // STROKE: how far one goes (m). KING: how far he goes in all, STUCK: here he sticks (share), CREEP: he is there after this share of FORWARD.
  // LEAP: so long from stuck to his height (s), HOLD: he stays there, SIGH: and sinks again (s). SAG: a piston gives under you (m). WARN: all is told so long before (s; carryRules.WARN).
  const STROKE=5.7,KING=10.2,STUCK=.235,CREEP=.5,LEAP=.85,HOLD=3.3,SIGH=4.2,SAG=.05,WARN=.9;
  // Which move lifts each group, which one lets it down.
  const GROUPS={up:['up','down'],forward:['forward','down'],down:['down','up']};
  // How much of a move m (carryRules.go) is done t s after it began: 0..1.
  function done(m,t){const C=carryRules,d=m.changes[0].dv,l=hypot(...d)||1;let s=0,a=0;for(const c of m.changes){const v=(c.dv[0]*d[0]+c.dv[1]*d[1]+c.dv[2]*d[2])/l*c.T;s+=v*C.way((t-c.at)/c.T,c.w);a+=v*C.way((m.end-c.at)/c.T,c.w);}return a?clamp(s/a):1;}
  // How far a thing has gone at u (0..1) that swells for the part w of its time, keeps its speed, and dies away for the part e.
  function gone(u,w,e){if(u<=0)return 0;if(u>=1)return 1;const all=1-w/2-e/2,h=(x,q)=>q*(x*x*x-x*x*x*x/2);return (u<w?h(u/w,w):u<1-e?w/2+u-w:all-h((1-u)/e,e))/all;}
  const leap=t=>STUCK+(1-STUCK)*gone(t/LEAP,.7,.16);
  // The engine: at: how high each group stands (0..1), v: how fast (1/s); king: {x, v, s: 'low', 'creep', 'stuck', 'leap', 'high', 'sink', t: s in it}. As he stands: the third one is up.
  const engine=()=>({at:{up:0,forward:0,down:1},v:{up:0,forward:0,down:0},from:{up:0,forward:0,down:1},q:null,name:'',king:{x:0,v:0,s:'low',t:0,from:0}});
  // One step: W: his walk (carryMotion). tell(what, group): 'go', 'end' of a group; 'stuck', 'loose', 'up', 'sigh', 'low' of the king.
  function step(E,W,dt,tell=()=>{}){
    const S=W&&W.S,K=E.king,was={...E.at},x0=K.x;
    if(S)for(const q of S.moves){const t=S.t-q.t0,n=q.m.name;if(t<0||q===E.q||E.q&&q.t0<E.q.t0||!Object.values(GROUPS).some(g=>g.includes(n)))continue;finish(E,tell);E.q=q;E.name=n;Object.assign(E.from,E.at);
      for(const g in GROUPS)if(GROUPS[g].includes(n))tell('go',g);
      if(n==='forward'&&K.x<STUCK-.01)to(K,'creep');if(n==='down'&&K.s!=='low'&&K.s!=='high'&&K.s!=='sink'){to(K,'leap');tell('loose','king');}}
    if(E.q){const t=S?S.t-E.q.t0:1e9,m=E.q.m,k=done(m,t);for(const g in GROUPS){const i=GROUPS[g].indexOf(E.name);if(i>=0){const a=E.from[g];E.at[g]=a+((i?0:1)-a)*k;}}
      if(K.s==='creep'){const u=t/(m.end*CREEP);K.x=K.from+(STUCK-K.from)*(1-(1-min(1,u))**2);if(u>=1){to(K,'stuck');tell('stuck','king');}}
      if(t>=m.end)finish(E,tell);}
    K.t+=dt;if(K.s==='leap'){K.x=leap(K.t);if(K.t>=LEAP){to(K,'high');tell('up','king');}}else if(K.s==='high'&&K.t>=HOLD){to(K,'sink');tell('sigh','king');}else if(K.s==='sink'){K.x=K.from*(1-gone(K.t/SIGH,.3,.35));if(K.t>=SIGH){to(K,'low');K.x=0;tell('low','king');}}
    for(const g in GROUPS)E.v[g]=(E.at[g]-was[g])/dt;K.v=(K.x-x0)/dt;
  }
  const to=(K,s)=>{K.s=s;K.t=0;K.from=K.x;};
  function finish(E,tell){if(!E.q)return;for(const g in GROUPS){const i=GROUPS[g].indexOf(E.name);if(i>=0){E.at[g]=i?0:1;tell('end',g);}}E.q=null;}
  // What comes next, or is on, for a group: 0: nothing, up to 1: it begins (it is told WARN s before); less than 0: it sinks.
  function near(m,g){if(!m||!GROUPS[g])return 0;const i=GROUPS[g].indexOf(m.name);return i<0?0:(m.on?1:m.near)*(i?-1:1);}
  return {STROKE,KING,STUCK,CREEP,LEAP,HOLD,SIGH,SAG,WARN,GROUPS,done,gone,leap,engine,step,near,ease,clamp};
})();

// ---------- the machine: any pistons, anywhere ----------
// pistonMachine({great, lifts, wall, deep}): the pistons themselves, without a room: what they are made of, when they go, what warns, what one may hold on to, how they throw. The room below uses it; a level can, too.
// great: [{id, x, low: its head as it is down (m), g: 'up', 'forward', 'down' or 'king' (at most one), foot: where its cylinder begins, z, r, h, thick, rod, lagged: its cylinder is clad with wood, skirt, leg}]: x and low are enough. leg: 0: it goes with M.walk; 1: with M.walk2, the same of his other foot (if there is none: with M.walk): nothing pulls at the climber then, so its signals are louder, lower, and its sign is of pale iron. lifts: [{id, x, low: [its platforms ..], g, side: where one gets on and off (1: right), z, foot, broken: which platform is}].
// z: where they stand if they do not say it. wall: there is a wall at z 0: what hangs high has brackets to it. deep: how far down the others' cylinders go.
// -> bodies: [{id, forms}] (the language of forms: kit-shape.js; partShape({bodies}) makes metres, holds and going along of it), start(M), step(M, dt, you), fling(M, q): off one of them, when: {v, free} or null, lifted(A, q), PISTONS ..
// M: {b: {}, walk: his walk (carryMotion), t}; it sets M.b[id] = {x, y, z, turn, a} and M.any (its own state: so each machine has an M of its own). What M may have, too: say, shake, toss, dust (kit-play.js). you: {x, y, z, vx, vy, vz, stands: id, on: [{body, firm}], load: {id: 0..1}}.
const pistonMachine=(o)=>{
  const R=pistonRules,{STROKE:H,KING,clamp}=R,{min,max,abs,sin,cos,exp,hypot,sqrt,atan2,PI}=Math,UP=[0,0,PI/2],DARK={kind:'plate',tone:.8},WOOD={kind:'wood'},Z=o.z??3.4,DEEP=o.deep??-8.6,WIDE=2.3;
  // r: how wide (m), h: how thick its wooden head is, skirt: so much longer its staves are, thick: of its cylinder, cone: how high its gland is, long: its rod, top: where its cylinder ends.
  const GREAT=(o.great||[]).map(q=>{const k=q.g==='king';q={z:Z,r:k?2.5:1.5,h:k?2.2:1.7,rod:k?.75:.42,thick:k?1.65:1.15,skirt:0,foot:DEEP,...q,leg:q.leg||0,stroke:k?KING:H};q.cone=max(.9,(q.thick*.97-q.rod-.1)*1.8);q.long=q.reach??q.stroke+q.cone+.9;/* VET: reach: so long is its rod: where another one rides below, no longer than it must be */q.top=q.low-q.h-q.cone-.24;return q;}),king=GREAT.find(q=>q.g==='king');
  const LIFTS=(o.lifts||[]).map(q=>({leg:0,z:Z,rod:.2,thick:.72,cone:.85,foot:DEEP,broken:-1,...q}));
  // A cylinder, upright, from y0 to y1: dark iron, bands of bronze; on it the gland: so steep that nobody stands under the head, and a nut as of a watch.
  function cylinder(q,y0,y1,rod=q.rod){
    const l=y1-y0,n=max(2,Math.round(l/1.9)),r=q.thick,c=q.cone,o=[{rod:[r,l],at:[q.x,(y0+y1)/2,q.z],turn:UP,...DARK,edge:false}];
    if(q.lagged){const N=16;for(let i=0;i<N;i++){const a=i*2*PI/N;o.push({box:[2*r*Math.tan(PI/N)+.01,l-.08,.1],at:[q.x+sin(a)*(r+.0),(y0+y1)/2,q.z+cos(a)*(r+.0)],turn:[0,a,0],...WOOD,tone:.62+.2*((i*7)%5)/5,ghost:true});}o[0].kind='wood';o[0].seen=false;
      for(const y of [y0+.3,(y0+y1)/2,y1-.3])o.push({ring:[r-.1,r+.09,.15],at:[q.x,y,q.z],turn:UP,kind:'rust',ghost:true});
    }else o.push({ring:[r-.1,r+.07,.17],at:[q.x,y0+.4,q.z],turn:UP,repeat:[n,0,(l-.8)/(n-1),0],kind:'gold',tone:.42,edge:false});
    o.push({turned:[[0,r*.97],[.12,r*.97],[c,rod+.10]],thick:.12,at:[q.x,y1,q.z],turn:UP,kind:'gold',tone:.5,edge:false},{cog:[rod+.17,rod+.24,.2,6,rod+.01],at:[q.x,y1+c+.02,q.z],turn:UP,kind:'gold',tone:.7,edge:false});
    return o;
  }
  // Turned by a in its own face, the face by e round the upright, as THREE.Euler XYZ has it.
  const turned=(e,a)=>{const [ca,sa,ce,se]=[cos(a),sin(a),cos(e),sin(e)];/* rows of Ry(e) Rz(a) */const m=[ce*ca,-ce*sa,se,sa,ca,0,-se*ca,se*sa,ce];return [atan2(-m[5],m[8]),Math.asin(clamp(m[2],-1,1)),atan2(-m[1],m[0])];};
  // (skirt: the staves of the fourth hang down over its gland: so there is wood in reach for who climbs up to it.)
  // A piston's head: staves of old oak, two hoops, planks on top; in its middle a post to hold on to, with a signal lamp. Its top is its y 0. Under it the polished rod.
  function head(q){
    const {r,h,rod,skirt:k0}=q,H1=h+k0,o=[{rod:[r,h],at:[0,-h/2,0],turn:UP,...WOOD,seen:false}],N=r>2?22:14,w=2*r*Math.tan(PI/N);
    for(let i=0;i<N;i++){const a=(i+.5)*2*PI/N;o.push({box:[w+.004,H1-.02,.14],at:[sin(a)*(r-.05),-H1/2,cos(a)*(r-.05)],turn:[0,a,0],...WOOD,tone:.72+.34*((i*5)%7)/7,ghost:true});}
    const b=r>2?.62:.5,k=Math.ceil(2*r/b);for(let i=0;i<k;i++){const x=(i-(k-1)/2)*b,l=2*sqrt(max(.1,(r-.1)**2-(abs(x)+b/2-.05)**2));if(l>.5)o.push({box:[b-.02,.1,l],at:[x,-.032,0],...WOOD,tone:.8+.3*((i*3)%5)/5,ghost:true});}
    // (The hoops are only to be seen: else one steps down onto them at the edge.)
    if(k0)o.push({ring:[r-.14,r,k0],at:[0,-h-k0/2,0],turn:UP,...WOOD,seen:false,edge:false});
    for(const y of [-.26,-H1+.26])o.push({ring:[r-.1,r+.06,.16],at:[0,y,0],turn:UP,kind:'rust',ghost:true});
    o.push({ring:[rod,r-.12,.1],at:[0,-h-.03,0],turn:UP,kind:'plate',edge:false},{rod:[rod,q.long],at:[0,-h-q.long/2,0],turn:UP,kind:'steel',edge:false,seen:false});
    const p=r>2?.26:.17,t=r>2?1.7:1.35,at=o.length;o.push({rod:[p,t],at:[0,t/2,0],turn:UP,...WOOD,tone:.9,edge:false},{ring:[p-.02,p+.07,.2],at:[0,t*.62,0],turn:UP,kind:'rope',ghost:true},{ring:[p-.02,p+.05,.09],at:[0,t-.06,0],turn:UP,kind:'gold',ghost:true},{ring:[p-.03,p+.16,.12],at:[0,.05,0],turn:UP,kind:'rust',ghost:true});
    for(const y of [.03,.34])o.push({ring:[.05,.13,.03],at:[0,t+y,0],turn:UP,kind:'rust',ghost:true});for(let i=0;i<4;i++)o.push({rod:[.012,.32],at:[.11*sin(i*PI/2),t+.18,.11*cos(i*PI/2)],turn:UP,kind:'rust',ghost:true});
    if(q.post)for(const f of o.slice(at)){f.at[0]+=q.post[0];f.at[2]+=q.post[1];}/* SHOTS: the post stands aside: one leaps onto the middle (giant-pistons.js) */
    // Which move of his lifts it, in bronze: up, forward, down, as the gauge shows it.
    // (On two sides: a disc of iron, on it two bars; e: which way it looks.)
    const s=r>2?1.5:1.15,D=PI/4,B=q.g==='up'?[[-.17,0,D],[.17,0,-D]]:q.g==='forward'?[[0,.17,-D],[0,-.17,D]]:[[-.17,0,-D],[.17,0,D]];
    for(const e of [-.75,.75]){o.push({rod:[.5*s,.07],at:[sin(e)*(r+.03),-h/2,cos(e)*(r+.03)],turn:[0,e-PI/2,0],...DARK,ghost:true});for(const [x,y,a] of B)o.push({box:[.58*s,.14*s,.07],at:[sin(e)*(r+.09)+cos(e)*x*s,-h/2+y*s,cos(e)*(r+.09)-sin(e)*x*s],turn:turned(e,a),kind:q.leg?'steel':'gold',tone:1.3,ghost:true,rivets:false});if(q.leg)o.push({ring:[.5*s,.58*s,.09],at:[sin(e)*(r+.04),-h/2,cos(e)*(r+.04)],turn:[0,e-PI/2,0],kind:'steel',ghost:true});}
    // The king: broken arrows of the old war still stick in him, and iron clasps hold him together.
    if(q===king){for(const [a,y,l,e] of [[.5,-.7,1.1,.3],[.72,-1.3,.7,-.2],[-.55,-1,.9,.25],[2.3,-.8,1,.2],[-2,-1.2,.8,-.1]])o.push({rod:[.028,l],at:[sin(a)*(r+l/2-.1),y+e*l/2,cos(a)*(r+l/2-.1)],turn:[0,a-PI/2,e],...WOOD,tone:1.2,ghost:true});
      for(let i=0;i<5;i++){const a=.35+i*2*PI/5;o.push({box:[.3,h+.08,.16],at:[sin(a)*(r+.02),-h/2,cos(a)*(r+.02)],turn:[0,a,0],kind:'rust',ghost:true});}}
    return o;
  }
  // A lift: its rod goes right through; platforms with a railing on three sides. (One that is broken: half a floor, no railing: hold on to its post.)
  function lift(q){
    const o=[],w=WIDE/2,top=q.low[q.low.length-1]+.6,low=q.low[0]-2.75-H-.5;/* (its end stays in the cylinder, also when it is up) */o.push({rod:[.2,top-low],at:[0,(top+low)/2,0],turn:UP,kind:'steel',edge:false,seen:false});q.shaft=[low,top];
    q.low.forEach((y,i)=>{
      const half=q.broken===i,s=q.side,rail=(x,z,l,along)=>{for(const h of [1.02,.55])o.push({box:along?[l,.09,.08]:[.08,.09,l],at:[x,y+h,z],...WOOD,tone:.8,hold:false,edge:false});},post=(x,z,h=1.1)=>o.push({box:[.1,h,.1],at:[x,y+h/2,z],kind:'plate',edge:false,rivets:false});
      const d=half?1.25:WIDE,z=half?-(WIDE-d)/2:0;o.push({box:[WIDE,.16,d],at:[0,y-.08,z],...WOOD,seen:false,hold:false});
      for(let k=0,n=Math.round(d/.46);k<n;k++)o.push({box:[WIDE-.06-(half&&k===n-1?.5:0),.1,d/n-.015],at:[half&&k===n-1?-.2:0,y-.05,z-d/2+(k+.5)*d/n],...WOOD,tone:.75+.35*((k*3+i)%4)/4,ghost:true});
      for(const x of [-.8,.8])o.push({box:[.16,.24,WIDE],at:[x,y-.26,0],...DARK,edge:false,rivets:false});for(const x of [-w+.03,w-.03])o.push({box:[.07,.2,d],at:[x,y-.1,z],...DARK,edge:false,rivets:false});
      o.push({ring:[.18,.34,.3],at:[0,y-.42,0],turn:UP,kind:'gold',tone:.55,edge:false},{ring:[.18,.3,.1],at:[0,y+.05,0],turn:UP,kind:'gold',tone:.55,edge:false,ghost:true});
      if(half){o.push({rod:[.13,1.45],at:[-s*.75,y+.72,-.75],turn:UP,...WOOD,edge:false},{ring:[.11,.19,.18],at:[-s*.75,y+1,-.75],turn:UP,kind:'rope',ghost:true});return;}
      const u=-s*(w-.07);for(const zz of [-w+.07,w-.07]){rail(0,zz,WIDE,true);post(u,zz);post(-u,zz);}rail(u,0,WIDE,false);
    });
    return o;
  }

  // ---------- all of it ----------
  const glands=[],lagged=[];for(const q of GREAT)(q.lagged?lagged:glands).push(...cylinder(q,q.foot,q.top));
  // (What the two that hang high stand on: brackets out of the wall.)
  // (The king's go up from him to the wall: under him one walks.)
  if(o.wall)for(const q of GREAT)if(q.foot>DEEP)for(const s of [-1,1]){const u=q===king?-1:1;lagged.push({box:[.34,.5,q.z+q.thick*.7],at:[q.x+s*q.thick*.62,q.foot-(u>0?.2:-.25),(q.z+q.thick*.7)/2],...DARK,edge:false,rivets:false},{box:[.26,.26,hypot(q.z,q.z*.7)],at:[q.x+s*q.thick*.62,q.foot+(u>0?-.45:.5)-u*q.z*.35,q.z/2],turn:[-u*atan2(.7,1),0,0],...DARK,edge:false,rivets:false});}
  // The lifts' rods: at the foot of each a small cylinder, higher up only collars, each on an arm: so far under a platform that nobody is caught between them and a landing.
  const small=[];for(const q of LIFTS)q.low.forEach((y,i)=>{const y1=y-2.75;if(!i)return small.push(...cylinder(q,q.foot,y1-q.cone));small.push({ring:[.2,.42,.55],at:[q.x,y1,q.z],turn:UP,kind:'gold',tone:.5,edge:false});if(o.wall)small.push({box:[.5,.3,q.z-.3],at:[q.x,y1,(q.z-.3)/2],...DARK,edge:false,rivets:false});});
  const bodies=[...GREAT.map(q=>({id:q.id,forms:head(q)})),...LIFTS.map(q=>({id:q.id,forms:lift(q)})),{id:'glands',forms:glands},{id:'lagged',forms:lagged},{id:'small',forms:small}].filter(b=>b.forms.length);
  // (heads: where one stands on it as it is down.)
  const PISTONS=[...GREAT.map(q=>({...q,heads:[q.low]})),...LIFTS.map(q=>({...q,heads:q.low,stroke:H}))];
  // ---------- how it goes ----------
  // (An engine for each of his feet that pistons go with.)
  const LEGS=PISTONS.some(q=>q.leg)?[0,1]:[0],E_=(A,q)=>A.legs[q.leg].E,kleg=king?king.leg:0;
  function start(M){
    const A=M.any=Object.assign(M.any||{},{sag:{},you:null,mood:0,shot:0,tossed:true,loud:[],legs:LEGS.map(()=>({E:R.engine(),near:0,ticks:0}))});for(const b of bodies)M.b[b.id]={x:0,y:0,z:0,turn:[0,1,0],a:0};A.E=A.legs[0].E;/* (his own foot's) */place(M);return A;
  }
  /* (his: CALM: from his hip up the climber feels nothing of his walk, his pistons do: full-room.js) */const walkOf=(M,leg=0)=>leg&&M.walk2||(M.walk&&M.walk.his?M.walk.his():M.walk)||null,walk=(M,leg=0)=>{const w=walkOf(M,leg);return w?w.tell():null;},OF=Object.fromEntries(PISTONS.map(q=>[q.id,q]));
  // How high piston q stands now (m over where it is when it is down).
  const lifted=(A,q)=>q.g==='king'?E_(A,q).king.x*KING:E_(A,q).at[q.g]*H,speed=(A,q)=>q.g==='king'?E_(A,q).king.v*KING:E_(A,q).v[q.g]*H;
  function place(M){
    const A=M.any,K=A.legs[kleg].E.king;
    for(const q of PISTONS){
      const m=walk(M,q.leg);
      // (Before it goes it trembles; the king trembles as long as he is stuck, more and more.)
      let k=0;if(q.g==='king')k=K.s==='stuck'?.35+.65*(m&&m.name==='down'?m.near:0):K.s==='creep'?.3:0;else k=m&&!m.on?abs(R.near(m,q.g)):0;const shiver=k*k*(.007*sin(M.t*71+q.x)+.005*sin(M.t*113+q.x*2))*(q.g==='king'?1.8:1);
      const b=M.b[q.id];b.x=q.x;b.z=q.z;b.y=(LIFTS.some(l=>l.id===q.id)?0:q.low)+lifted(A,q)+shiver-(A.sag[q.id]||0);
    }
  }
  // The sounds: (what, how loud, where, {pitch}): the kit's, and the machine's own (pistonTones): thud, hiss, knock, squeal, bang, sigh: pistonsLook plays them.
  const OWN=['thud','hiss','knock','squeal','bang','sigh'];
  function sound(M,name,v,at,o={}){if(OWN.includes(name)){const l=M.any.loud;l.push([name,v,at,o.pitch||1]);if(l.length>24)l.shift();if(M.heard)M.heard(name,v,at);}else if(M.say)M.say(name,v,{at,...o});}
  // Of a group the piston that is next to you: its gland.
  function next(M,g,leg=0){const y=M.any.you?M.any.you.y:0,x=M.any.you?M.any.you.x:0;let b=null,d=1e9;for(const q of PISTONS)if(q.g===g&&q.leg===leg)for(const l of q.heads){const e=hypot((q.x-x)*.7,l-q.stroke*.2-y);if(e<d){d=e;b=[q.x,l+1,q.z];}}return b;}
  function step(M,dt,you={}){
    const A=M.any,on=you.on||[];if(you.y!==undefined)A.you={x:you.x,y:you.y,z:you.z,vx:you.vx,vy:you.vy,vz:you.vz,stands:you.stands,holds:on.length>0};
    // Told before: a groan in the glands that go next, four knocks, quicker and quicker. (Of his other foot: louder and lower.)
    for(const leg of LEGS){const G=A.legs[leg],E=G.E,m=walk(M,leg),loud=leg?1.35:1,low=leg?.78:1,near=m&&!m.on?m.near:0,mine=m?Object.keys(R.GROUPS).filter(g=>R.GROUPS[g].includes(m.name)&&PISTONS.some(q=>q.g===g&&q.leg===leg)):[];
    if(near>0){if(!G.near){G.ticks=0;for(const g of mine){const p=next(M,g,leg);sound(M,'groan',.55*loud,p,{pitch:low});}}[.02,.42,.7,.88].forEach((at,i)=>{if(G.ticks===i&&near>=at){G.ticks++;if(mine.length)sound(M,'knock',min(1,(.45+.14*i)*loud),next(M,mine[0],leg),{pitch:(1+.06*i)*low});}});}G.near=near;
    R.step(E,walkOf(M,leg),dt,(what,g)=>{
      if(!PISTONS.some(q=>q.g===g&&q.leg===leg))return;
      const p=next(M,g,leg)||[0,0,0];
      if(what==='go'){sound(M,'hiss',.6,p,{pitch:m&&m.name==='forward'?.85:1});if(M.dust)for(const q of PISTONS)if(q.g===g&&q.leg===leg)for(const l of q.heads)M.dust([q.x,l+lifted(A,q)-(q.h||.6)-.3,q.z+q.thick*.8],5);}
      else if(what==='end')sound(M,'thud',g==='forward'?.6:.8,p);
      else if(what==='stuck'){sound(M,'squeal',.9,p);sound(M,'thud',.7,p,{pitch:1.2});if(M.shake)M.shake(.5);}
      else if(what==='loose'){sound(M,'bang',1,p);A.tossed=false;if(M.dust)M.dust([king.x,king.low+KING*R.STUCK-2.3,king.z+1.4],30);}
      else if(what==='up'){sound(M,'thud',1,p,{pitch:.8});sound(M,'clack',.7,p);if(M.shake)M.shake(.9);}
      else if(what==='sigh')sound(M,'sigh',.8,p);else if(what==='low')sound(M,'thud',.5,p,{pitch:.8});
    });}
    // It grinds as it goes: loudest is what is next to you.
    let v=0,where=null;for(const q of PISTONS){const s=abs(speed(A,q));if(s<.05)continue;const p=A.you?A.you:{x:0,y:0},y=q.heads.reduce((a,l)=>abs(l+lifted(A,q)-p.y)<abs(a-p.y)?l+lifted(A,q):a,1e9),k=min(1,s/6)/(1+hypot(q.x-p.x,y-p.y)/9);if(k>v){v=k;where=[q.x,y-1.5,q.z];}}if(M.say){M.say('turn',v*.7,{at:where,pitch:.72});M.say('rush',v*.45,{at:where,pitch:.8});}
    const K=A.legs[kleg].E.king,m=walk(M,kleg);if(king&&K.s==='stuck'){const k=m&&m.name==='down'?m.near:0;if(A.you&&(A.you.stands===king.id||on.some(h=>h.body===king.id))&&M.shake)M.shake(.18+.5*k);A.mood=(A.mood||0)+dt*(1.4+5*k);if(A.mood>1){A.mood=0;sound(M,'squeal',.25+.4*k,next(M,'king',kleg),{pitch:.9+.3*k});if(M.dust)M.dust([king.x+2.2*sin(M.t*9),king.low+.2,king.z+1.6],4);}}else A.mood=0;
    // It gives a little under you.
    for(const q of PISTONS){const w=(you.load&&you.load[q.id]||0)*R.SAG;A.sag[q.id]=(A.sag[q.id]||0)+(w-(A.sag[q.id]||0))*(1-exp(-dt*7));}
    // The king comes to his height so hard that who only stands there flies up a little (7 m/s, and what is left of his own speed), and comes down on him again.
    if(!A.tossed&&(K.s!=='leap'||K.t>R.LEAP*.86)){A.tossed=true;if(king&&you.stands===king.id&&!on.length&&M.toss)M.toss([clamp((king.x-you.x)*.5,-1,1),7,clamp((king.z-you.z)*.5,-1,1)],king.id,.3);}
    place(M);
  }
  // Off a piston (the kit asks): as he goes DOWN, whoever jumps with one that rises flies: as high as on the great giant (carryRules: until LATE after he has begun; then less and less; EARLY: a little before it, too: not more, or who only wants to change would fly). As he goes UP one is heavy: the piston adds nothing.
  const EARLY=.12;
  const HIGH=()=>carryRules.height(carryRules.go('down',12),1);
  function fling(M,q){
    if(!q.jumped||!OF[q.body]||OF[q.body].leg&&M.walk2||M.walk&&walkOf(M)!==M.walk/* CALM: there his DOWN throws nobody, off a piston neither */)return null;/* (His other foot does not move the climber: only the piston's own speed goes along.) */const A=M.any,m=walk(M),y=A.you||{vx:0,vz:0};if(!m)return null;
    if(m.name==='down'&&OF[q.body].g!=='up'&&OF[q.body].g!=='forward'){const d=m.on?m.t:-(1-m.near)*carryRules.WARN,k=d<-EARLY?0:carryRules.timed(max(0,d));if(k>.05){A.shot++;const h=HIGH()*k;return {v:[clamp(y.vx,-5,5),sqrt(2*20.5*max(1.5,h)),clamp(y.vz,-5,5)],free:.4+1.4*k};}}
    if(m.name==='up'&&m.on)return {v:[clamp(y.vx,-5,5),0,clamp(y.vz,-5,5)],free:.2};return null;
  }
  // Where the signal lamp of head i of q is, from the middle of its body (m).
  const lamp=(q,i=0)=>LIFTS.some(l=>l.id===q.id)?q.broken===i?[-q.side*.75,q.heads[i]+1.6,-.75]:[-q.side*(WIDE/2-.07),q.heads[i]+1.28,WIDE/2-.07]:[0,q.g==='king'?1.88:1.53,0];
  // What each lamp tells: n: 0: nothing comes; more: it rises (1: now, less: so near is it); less than 0: it sinks. -> [{q, i, at: from the middle of its body, n}].
  const lamps=PISTONS.flatMap(q=>q.heads.map((_,i)=>({q,i,at:lamp(q,i),n:0})));
  function signals(M){for(const s of lamps){const q=s.q,m=walk(M,q.leg),K=E_(M.any,q).king;s.n=q.g!=='king'?R.near(m,q.g):K.s==='stuck'?(m&&m.name==='down'?m.near:.4):K.s==='leap'||K.s==='creep'?1:K.s==='sink'?-1:K.s==='high'&&K.t>R.HOLD-1?-.8:m&&m.name==='forward'&&!m.on?m.near:0;}return lamps;}
  return {bodies,GREAT,LIFTS,PISTONS,WIDE,OWN,HIGH,start,step,fling,lifted,speed,signals};
};
if(typeof module!=='undefined')module.exports={pistonRules,pistonMachine};

// ---------- the room ----------
partRooms.pistons=(()=>{
  const R=pistonRules,{STROKE:H,KING}=R,{min,max,abs,sin,cos,hypot,sqrt,atan2,PI}=Math,L=i=>i*H,DARK={kind:'plate',tone:.8},WOOD={kind:'wood'},Z=3.4;
  // ---------- where ----------
  // The shaft inside his shin: from X0 to X1, FRONT: his armour from inside. DEEP: how far down it goes.
  const X0=-13.3,X1=13.3,FRONT=9.6,DEEP=-8.6,ROOF=49,MID=-8.8;
  const machine=pistonMachine({z:Z,wall:true,deep:DEEP,
    great:[{id:'g1',x:.6,low:0,g:'up'},{id:'g2',x:5.6,low:L(1),g:'forward'},{id:'g3',x:10.6,low:L(2),g:'down'},{id:'g4',x:5.6,low:L(4),g:'up',foot:L(2)+3.2,thick:1.12,lagged:true,skirt:.62},{id:'king',x:-1,low:L(5),g:'king',foot:L(3)+2.7}],
    // (The soldiers' lifts: each platform two strokes over the other.)
    lifts:[{id:'le',x:-11.2,g:'up',low:[0,L(2),L(4)],side:1},{id:'re',x:-6.4,g:'down',low:[L(1),L(3)],side:-1,foot:0,broken:1}]}),{GREAT,LIFTS,PISTONS,WIDE}=machine;
  // What stands still to be stood on: x, y, z of its top's middle, w, d.
  const LAND={start:{x:-5.55,y:0,z:4.72,w:8.7,d:9.44},m1:{x:MID,y:L(1),z:2.35,w:2.2,d:4.7},m2:{x:MID,y:L(2),z:2.35,w:2.2,d:4.7},m3:{x:MID,y:L(3),z:2.35,w:2.2,d:4.7},m4:{x:MID-.35,y:L(4),z:2.35,w:1.5,d:4.7},m5:{x:-7.15,y:L(5),z:2.35,w:5.5,d:4.7},
    a:{x:3.1,y:L(1),z:.8,w:1.9,d:1.6},b:{x:8.35,y:L(2),z:.8,w:1.9,d:1.6},cross:{x:.6,y:L(3),z:.625,w:16.6,d:1.25},end:{x:6.5,y:L(5)+KING,z:3,w:8,d:6}};

  // ---------- of what ----------
  // Planks on an iron frame, two struts back to the wall; rail: a railing in front [from, to] (x, from its middle).
  function landing(q,o=[],{rail=null,struts=true,along=q.w>q.d,lips=[]}={}){
    const {x,y,z,w,d}=q,n=Math.max(2,Math.round((along?d:w)/.5));o.push({box:[w,.2,d],at:[x,y-.1,z],...WOOD,seen:false,edge:true});
    for(let k=0;k<n;k++){const u=(k+.5)/n-.5;o.push({box:along?[w-.02,.12,d/n-.015]:[w/n-.015,.12,d-.02],at:along?[x,y-.055,z+u*d]:[x+u*w,y-.055,z],...WOOD,tone:.66+.4*((k*5+Math.round(y))%7)/7,ghost:true});}
    // (Shod with iron all round: no pick holds in its edge.)
    for(const s of [1,-1])o.push({box:[w+.06,.26,.08],at:[x,y-.14,z+s*(d/2)],...DARK,edge:false,rivets:false},{box:[.08,.26,d],at:[x+s*w/2,y-.14,z],...DARK,edge:false,rivets:false});
    // (A sill towards a lift: nobody gets a foot into the gap.)
    for(const s of lips)o.push({box:[.16,.12,min(d,WIDE)],at:[x+s*(w/2+.045),y-.17,Z-.02],...DARK,edge:false,rivets:false});
    if(struts)for(const s of w>3?[-1,-.33,.33,1]:[-1,1]){const X=x+s*(w/2-.25),l=min(d,2.6)*1.25,Zf=min(z+d/2-.3,2.2);o.push({box:[.16,.16,hypot(Zf,Zf*.8)],at:[X,y-.3-Zf*.4,Zf/2],turn:[-atan2(.8,1),0,0],...DARK,edge:false,rivets:false});}
    if(rail){const [a,b]=rail,f=z+d/2-.06;for(const h of [1.02,.55])o.push({box:[b-a,.09,.08],at:[x+(a+b)/2,y+h,f],...WOOD,tone:.8,hold:false,edge:false});for(const X of [a+.05,(a+b)/2,b-.05])o.push({box:[.1,1.1,.1],at:[x+X,y+.55,f],...DARK,edge:false,rivets:false});}
    return o;
  }
  // A plate of his armour a shot went through: w wide, h high; the hole: middle cx, cy, about r wide, torn. As numbers and as triangles.
  const torn=(r,s)=>a=>r*(1+.17*sin(3*a+s)+.10*sin(7*a+2.3*s)+.07*sin(12*a+s*5));
  function shot(w,h,r,cx=0,cy=0,s=1){
    const T=.07,edge=torn(r,s),d=(x,y,z)=>{const u=abs(x)-w/2,v=abs(y)-h/2,q=abs(z)-T,b=hypot(max(u,0),max(v,0),max(q,0))+min(0,max(u,v,q)),X=x-cx,Y=y-cy;return max(b,(edge(atan2(Y,X))-hypot(X,Y))*.62);};
    // (Its rim is bent inwards, bright where it tore.)
    function skin(){const pos=[],idx=[],bare=[],N=72,P=(x,y,z,e)=>{pos.push(x,y,z);bare.push(e);return pos.length/3-1;},rim=[];
      for(let i=0;i<=N;i++){const a=i/N*2*PI,c=cos(a),q=sin(a),e=edge(a),X=c>0?(w/2-cx)/c:c<0?(-w/2-cx)/c:1e9,Y=q>0?(h/2-cy)/q:q<0?(-h/2-cy)/q:1e9,f=min(X,Y);rim.push([e,min(f,e+.35),f].map(l=>[cx+c*l,cy+q*l]));}
      for(const z of [T,-T])for(let i=0;i<N;i++)for(let j=0;j<2;j++){const v=(k,m)=>P(...rim[k][m],z-(m?0:.05),m?0:1),A=v(i,j),B=v(i+1,j),C=v(i+1,j+1),E=v(i,j+1);if(z>0)idx.push(A,C,B,A,E,C);else idx.push(A,B,C,A,C,E);}
      for(let i=0;i<N;i++){const a=rim[i][0],b=rim[i+1][0],A=P(...a,T-.05,1),B=P(...b,T-.05,1),C=P(...b,-T-.05,1),E=P(...a,-T-.05,1);idx.push(A,B,C,A,C,E);}return {pos,idx,edge:bare};}
    return {own:{d,reach:hypot(w/2,h/2,.2),size:[w,h,2*T],skin}};
  }
  // His armour from inside: plates like scales, holes where the war came through. HOLES: [column, row, how wide, x, y in the plate]; the breach at the top: evening light.
  const PW=4.4,PH=5.6,at=(c,i)=>[-11+PW*c,-6.2+PH*i],HOLES=[[0,2,.75,1,-.5],[2,3,1.05,.6,-1.2],[4,4,1.15,0,-.6],[1,5,1,0,-.8],[3,6,.85,-.4,0],[0,7,1.1,.4,0],[5,6,.6,-.6,.8]],BREACH={x:6.6,y:41.4,w:13.4,h:11.4,r:4.1,cx:.2,cy:.9};
  const shell=[],far=[];for(let c=0;c<6;c++)for(let i=0;i<10;i++){if(c>2&&i>7)continue;const [x,y]=at(c,i),o=HOLES.find(q=>q[0]===c&&q[1]===i),t={at:[x,y,FRONT+.06*(c%2)],turn:[-.022,0,0],...DARK,tone:.62+.3*((c*3+i*5)%7)/7,edge:false};(i%2?shell:far).push(o?{...shot(PW+.34,PH+.3,o[2],o[3],o[4],c+i),...t}:{box:[PW+.34,PH+.3,.13],...t});}
  shell.push({...shot(BREACH.w,BREACH.h,BREACH.r,BREACH.cx,BREACH.cy,2.1),at:[BREACH.x,BREACH.y,FRONT],...DARK,edge:false});
  shell.push({box:[27.2,2.3,.13],at:[0,48.05,FRONT+.03],...DARK,tone:.7,edge:false});
  // (Ribs of iron before them, sunk into them: no light between; the sides; the roof; far down the floor.)
  for(let c=0;c<=6;c++)if(c<4||c>5)far.push({box:[c%6?.58:.7,ROOF-DEEP,.52],at:[-13.2+PW*c+(c===0?-.15:c===6?.15:0),(ROOF+DEEP)/2,FRONT-.16],...DARK,tone:.55,edge:false,rivets:false});else far.push({box:[.58,BREACH.y-6-DEEP,.52],at:[-13.2+PW*c,(BREACH.y-6+DEEP)/2,FRONT-.16],...DARK,tone:.55,edge:false,rivets:false});
  for(const s of [-1,1])for(const z of [2.4,7.2])far.push({box:[.14,PH+.2,4.95],at:[s*(X1+.12),-6.2,z],turn:[0,0,s*.02],repeat:[11,0,PH,0],...DARK,tone:z>5?.7:.85,edge:false});
  for(const x of [-8.7,0,8.7])far.push({box:[8.8,.16,FRONT+.4],at:[x,ROOF,FRONT/2],...DARK,tone:.6,edge:false,rivets:false},{box:[8.8,.2,FRONT+.4],at:[x,DEEP,FRONT/2],...DARK,tone:.35,edge:false,rivets:false});
  // Great wheels in the wall behind it all, that go with the pistons (only to be seen). [x, y, r, teeth, group, how far one stroke turns it (rad)]
  const WHEELS=[[-3.7,8.6,2.5,18,'up',2.2],[3.2,11.4,2.1,15,'forward',-2.6],[10.2,24.4,2.7,20,'down',2],[1.2,33.6,2.4,18,'up',-2.3]];

  const floors=[],high=[];landing(LAND.start,floors,{struts:false,lips:[-1]});landing(LAND.m1,floors,{rail:[-1.1,1.1],lips:[-1,1]});landing(LAND.a,floors);landing(LAND.b,floors);landing(LAND.m2,floors,{rail:[-1.1,1.1],lips:[-1,1]});
  landing(LAND.cross,high,{});landing(LAND.m3,high,{rail:[-1.1,1.1],lips:[-1,1]});landing(LAND.m4,high,{lips:[-1]});landing(LAND.m5,high,{rail:[-2.75,2.2],lips:[-1]});landing(LAND.end,high,{});
  // Towards the first piston its planks are cut round it: .1 m from it all along.
  for(let i=0;i<11;i++){const z=Z-1.65+i*.3,q=GREAT[0],d=max(0,abs(z+.15-Z)-.15),x0=LAND.start.x+LAND.start.w/2-.02,x1=q.x-sqrt(max(0,(q.r+.1)**2-d*d));if(x1-x0>.05)floors.push({box:[x1-x0,.16,.285],at:[(x0+x1)/2,-.08,z+.15],...WOOD,tone:.7+.35*((i*3)%5)/5,rivets:false,hold:false});}
  // (Round the start a railing towards the depth, but where the first piston and the first lift are.)
  for(const [e,z,l] of [[4.3,1,2],[4.3,7.3,4],[-4.3,1,2],[-4.3,7.1,4.4]]){const x=LAND.start.x+e;for(const h of [1.02,.55])floors.push({box:[.08,.09,l],at:[x,h,z],...WOOD,tone:.8,hold:false,edge:false});for(const s of [-1,1])floors.push({box:[.1,1.1,.1],at:[x,.55,z+s*(l/2-.05)],...DARK,edge:false,rivets:false});}


  const still=[{id:'floors',forms:floors},{id:'high',forms:high},{id:'shell',forms:shell},{id:'far',forms:far},
    ...WHEELS.map(([x,y,r,n],i)=>({id:'wheel'+i,forms:[{cog:[r-.32,r,.34,n,r-.95],turn:[0,-PI/2,0],...DARK,tone:.9,ghost:true},{ring:[.18,.5,.44],turn:[0,-PI/2,0],kind:'gold',tone:.4,ghost:true},...[0,1,2].map(k=>({box:[.3,2*r-1.4,.2],turn:[0,0,k*PI/3],...DARK,ghost:true,rivets:false}))]}))];
  const wheels=M=>WHEELS.forEach(([x,y,r,n,g,turn],i)=>{const b=M.b['wheel'+i];b.x=x;b.y=y;b.z=.04;b.turn=[0,0,1];b.a=M.any.E.at[g]*turn;});

  // Few words, only what one needs just there. (Which way is which: only as long as he is below.)
  const HINT='Left: the lifts, slow. Right: the great pistons, quick',GOAL='Up to the light, from piston to piston';
  function line(M,you){
    if(this){const up=M.any.you&&M.any.you.y>2;this.hint=up?'':HINT;this.goal=up?'':GOAL;}const A=M.any,m=walk(M),K=A.E.king,s=you.stands||(you.on[0]&&you.on[0].body)||'';if(s==='king'){if(K.s==='stuck'||K.s==='creep')return m&&m.name==='down'?'Now: hold on, or jump with him: <kbd>Space</kbd>':'He is stuck. As the foot comes down he breaks loose';if(K.s==='low')return 'The old one. Hold on to his post';if(K.s==='high')return 'Off, before he sinks';}
    if(s==='g3'&&A.E.at.down<.3)return 'DOWN lifts this one. Jump with it (<kbd>Space</kbd>), and you fly';if((s==='g1'||s==='le')&&A.E.at.up<.5)return 'UP lifts this one. Change before it sinks';if(s==='re'&&A.E.at.down<.5)return A.you&&A.you.y>L(2)+1?'Half a floor: hold on to its post':'DOWN lifts this one';if(s==='g2'&&A.E.at.forward<.5)return 'FORWARD lifts this one';if(s==='g1'&&A.E.at.up>.9)return 'On to the next one, before FORWARD';if(s==='g2'&&A.E.at.forward>.9)return 'On to the next one, before DOWN';return '';
  }
  // Where one begins again. (r: how far round it counts, also on the piston's head beside it: who only rides past has reached it, too. There his step throws nobody. The one on the fourth goes along with it.)
  const REST=[{x:-4,y:0,z:7.7,r:6.2,yaw:-.62,pitch:.26},{x:MID,y:L(1),z:2.7,r:1.5,yaw:-1.35,pitch:.05},{x:3.1,y:L(1),z:.85,r:5,yaw:-2.35,pitch:.05},{x:MID,y:L(2),z:2.7,r:1.5,yaw:1.35,pitch:.05},{x:8.35,y:L(2),z:.85,r:5,yaw:-2.35,pitch:.05},
    {x:MID,y:L(3),z:2.7,r:1.5,yaw:-1.35,pitch:.05},{x:4.4,y:L(3),z:.65,r:8.4,yaw:-2.72,pitch:.2},{x:MID-.35,y:L(4),z:2.3,r:1.5,yaw:1.35,pitch:.05},{on:'g4',x:0,y:0,z:.95,r:1.6,yaw:1.2,pitch:.15},{x:-6.4,y:L(5),z:2.5,r:3,yaw:-1.6,pitch:.15}];
  return {
    title:'HIS PISTONS',ready:true,goal:GOAL,hint:HINT,walks:true,walk:typeof carryCourse!=='undefined'?carryCourse.WALK:undefined,deep:9,low:-3.2,tires:.22,
    ledges:[],wall:{x0:X0,x1:X1,y0:DEEP-.4,y1:ROOF-3,holes:[],rough:[]},rests:REST,end:{x:6.8,y:LAND.end.y,z:3.1,r:2.4},
    bodies:[...machine.bodies,...still],fling:machine.fling,line,
    start(M){for(const b of still)M.b[b.id]={x:0,y:0,z:0,turn:[0,1,0],a:0};machine.start(M);wheels(M);},step(M,dt,you){machine.step(M,dt,you);wheels(M);},
    look:(scene,M,level)=>pistonsLook(scene,M,machine,{sky:()=>level.outside&&level.outside.sky,at:id=>level.X.by[id].T,holes:partRooms.pistons.HOLES,front:FRONT}),
    // (The first three lamps go along: the signals next to you.)
    lamps:[0,1,2].map(()=>({x:0,y:-900,z:0,far:7})),grows:false,moss:.12,sun:[-.42,.36,.83],inside:'(.42+.40*smoothstep(24.,42.,p.y))',
    // For its tests, its bots, its picture.
    machine,GREAT,LIFTS,PISTONS,LAND,HOLES:HOLES.map(([c,i,r,x,y])=>[at(c,i)[0]+x,at(c,i)[1]+y,torn(r,c+i),r]).concat([[BREACH.x+BREACH.cx,BREACH.y+BREACH.cy,torn(BREACH.r,2.1),BREACH.r]]),WIDE,Z,L,lifted:machine.lifted,HIGH:machine.HIGH,OWN:machine.OWN,FRONT,DEEP,ROOF,
  };
})();

// ---------- how it sounds: plain arithmetic on samples, no files ----------
const pistonTones=(()=>{
  const {sin,cos,exp,PI,min,max,round,tan,tanh,sqrt}=Math,RATE=24000;let seed=20261228;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),made={},buf=s=>new Float32Array(round(s*RATE)),swell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise in a band round f(t) Hz; struck: a body with the tones l [[Hz, how loud, how long (s)], ..].
  function air(o,f,q,v){let a=0,b=0;const k=1/q;for(let i=0;i<o.length;i++){const t=i/RATE,g=tan(PI*min(.45*RATE,f(t))/RATE),c=1/(1+g*(g+k)),x=rnd()*2-1-b,y=c*(a+g*x),l=b+g*y;a=2*y-a;b=2*l-b;o[i]+=y*k*v(t);}}
  function struck(o,t0,l,v=1){const j=round(t0*RATE);for(const [f,a,d] of l){const w=2*PI*f*R(.985,1.015)/RATE,p=rnd()*6.28;for(let i=0;j+i<o.length&&i<d*6*RATE;i++)o[j+i]+=v*a*sin(w*i+p)*exp(-i/RATE/d)*min(1,i/50);}}
  const OAK=[[118,1,.11],[176,.8,.09],[263,.55,.06],[402,.32,.04],[655,.16,.022]],IRON=[[171,1,.20],[272,.7,.16],[396,.5,.12],[560,.36,.09],[823,.22,.06],[1240,.12,.04]];
  // seconds, how loud (the rms of its loudest 50 ms), how it is made.
  const MAKE={
    // A ton of oak comes to its stop.
    thud:[1.1,.11,o=>{struck(o,.01,OAK);struck(o,.055,OAK,.45);const w=2*PI/RATE;let p=0;for(let i=0;i<o.length;i++){const t=i/RATE;p+=w*(62+60*exp(-t/.05));o[i]+=.9*sin(p)*exp(-t/.17);}air(o,t=>240+900*exp(-t/.03),.7,t=>.9*exp(-t/.06));}],
    // The old seals let air through.
    hiss:[1.7,.035,o=>{air(o,t=>2700-700*t,.6,t=>swell(t,.09,1.6)*(.85+.15*sin(t*53)));air(o,()=>720,.8,t=>.5*swell(t,.15,1.4));}],
    // The signal: a mallet on a hollow beam.
    knock:[.34,.055,o=>{struck(o,.004,[[388,1,.05],[702,.6,.034],[1130,.35,.02],[1890,.15,.01]]);air(o,()=>1500,.8,t=>.6*exp(-t/.006));}],
    // Iron that is stuck, and strains.
    squeal:[1.25,.040,o=>{let p=0;for(let i=0;i<o.length;i++){const t=i/RATE,f=455+70*sin(t*5.3)+34*sin(t*41)+18*sin(t*97);p+=2*PI*f/RATE;const v=swell(t,.35,1.2)*(.55+.45*sin(t*27+2*sin(t*9)));o[i]+=v*(sin(p)+.5*sin(2*p+.6)+.33*sin(3*p)+.2*sin(4.02*p));}air(o,()=>980,3,t=>.5*swell(t,.4,1.2));}],
    // He breaks loose.
    bang:[1.8,.14,o=>{struck(o,.004,IRON,1.1);struck(o,.03,OAK,.9);struck(o,.09,IRON,.5);air(o,t=>420+2600*exp(-t/.05),.6,t=>1.6*exp(-t/.09)+.35*swell(t,.35,1.5));}],
    // SHOTS: steam shoots one up past you (giant-pistons.js): a roar that climbs, and is over.
    whoosh:[1.25,.15,o=>{air(o,t=>240+2900*min(1,t/.62)**1.5,.55,t=>swell(t,.40,1.15));air(o,t=>150+260*min(1,t/.6),.8,t=>1.3*swell(t,.16,.95));}],
    // And sinks, tired.
    sigh:[4.2,.050,o=>{air(o,t=>520-65*t,.8,t=>swell(t,.9,4.1)*(.9+.1*sin(t*7)));air(o,t=>1300-160*t,.9,t=>.28*swell(t,.7,3.6));}]};
  function get(k){if(made[k])return made[k];const [s,v,f]=MAKE[k],o=buf(s);f(o);const m=round(.05*RATE);let e=0,top=0;for(let i=0;i<o.length;i++){e+=o[i]*o[i];if(i>=m)e-=o[i-m]*o[i-m];top=max(top,e);}const g=v/(sqrt(top/m)||1),n=o.length;for(let i=0;i<n;i++)o[i]=v*3.4*tanh(o[i]*g/(v*3.4))*min(1,i/48,(n-1-i)/360);return made[k]=o;}
  return {RATE,MAKE,get};
})();

// ---------- how it looks (only in the browser) ----------
// The signal lamps on the posts: gold before a piston rises and while it does, red before it sinks; the light that falls through his wounds; dust in it; breath from the old seals.
// pistonsLook(scene, M, machine, o): {view(camera, dt)}. scene: what it is put into (a group that is turned and set down will do: all is in the machine's metres). o: {sky(): the light (partSky: U, glsl, LAMPS, SUN, cast), null until it is there; at(id): where a body is now [x, y, z] (without it: M.b); holes: [[x, y, edge(angle), about how wide] ..] in a wall at z front: where the light falls in; three: false: the first three of sky's lamps do not go along; rod: a material of one's own for the polished rods; ear(camera): [x, y, z, yaw]: where one hears, in the machine's metres}.
function pistonsLook(scene,M,machine,o={}){
  const {min,max,abs,sin,cos,hypot,exp,PI,random}=Math,V=THREE.Vector3,PALE=[1,.5,.17],GOLD=[1,.60,.20],RED=[1,.13,.045];let sky=null,glow=null,puffs=null,clock=0;
  // ---------- lamps ----------
  const spots=machine.signals(M).map(s=>({s,k:.12,red:0})),where=o.at||(id=>{const b=M.b[id];return [b.x,b.y,b.z];}),part={HOLES:o.holes,FRONT:o.front||0};let ear=[0,0,0,0];
  function sprites(n,frag,more=''){const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),at=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),how=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);g.index=q.index;g.setAttribute('position',q.attributes.position);for(const b of [at,how])b.setUsage(THREE.DynamicDrawUsage);g.setAttribute('at',at);g.setAttribute('how',how);g.instanceCount=n;
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:sky.U,transparent:true,depthWrite:false,blending:more?THREE.NormalBlending:THREE.AdditiveBlending,vertexShader:`attribute vec4 at,how;varying vec2 u;varying vec4 h;varying float l;void main(){u=position.xy;h=how;vec3 a=(modelMatrix*vec4(at.xyz,1.)).xyz,d=cameraPosition-a;l=length(d);vec4 v=viewMatrix*vec4(a+d/l*min(.5,l*.3),1.);v.xy+=position.xy*at.w*(1.+l*.006);gl_Position=projectionMatrix*v;}`,fragmentShader:`uniform float t;uniform sampler2D tiles;varying vec2 u;varying vec4 h;varying float l;void main(){${frag}}`}));m.frustumCulled=false;m.renderOrder=5;scene.add(m);return {m,at,how};}
  // ---------- the light through the holes ----------
  function beams(){
    const S=sky.SUN,pos=[],own=[],idx=[],N=40;
    for(const [x,y,edge,r] of part.HOLES||[]){const long=(part.FRONT+.5)/S.z;for(const k of [.35,.6,.82,1]){const v=pos.length/3;for(let j=0;j<=8;j++)for(let i=0;i<=N;i++){const a=i/N*2*PI,e=edge(a)*k,s=j/8,d=long*s;pos.push(x+cos(a)*e-S.x*d,y+sin(a)*e-S.y*d,part.FRONT-S.z*d);own.push(cos(a),sin(a),s,min(1,1.1/r));if(j&&i){const c=v+j*(N+1)+i;idx.push(c-N-2,c-N-1,c,c-N-2,c,c-1);}}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('own',new THREE.Float32BufferAttribute(own,4));g.setIndex(idx);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:sky.U,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'attribute vec4 own;varying vec4 o;varying vec3 p;void main(){o=own;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float t;uniform sampler2D tiles;uniform vec3 sunAt;varying vec4 o;varying vec3 p;void main(){vec3 d=normalize(p-cameraPosition),n=normalize(vec3(o.xy,0.)-sunAt*dot(vec3(o.xy,0.),sunAt));float f=pow(abs(dot(n,normalize(d-sunAt*dot(d,sunAt)))),1.6),q=texture2D(tiles,vec2(p.x+p.z*.4,p.y)*.045+vec2(t*.004,-t*.006)).r,l=length(p-cameraPosition);
        gl_FragColor=vec4(vec3(1.,.60,.27)*f*(.35+1.1*q)*(1.-.62*o.z)*smoothstep(1.,.93,o.z)*.040*o.w*smoothstep(.3,2.5,l),1.);}`}));m.frustumCulled=false;m.renderOrder=4;scene.add(m);
    // (Specks that drift through it.)
    const n=part.HOLES.length*46,P=new Float32Array(n*3),D=new Float32Array(n);let s0=5;const rnd=()=>((s0=Math.imul(1664525,s0)+1013904223>>>0)/4294967296);for(let i=0;i<n;i++){const [x,y,edge]=part.HOLES[i%part.HOLES.length],a=rnd()*2*PI,e=edge(a)*Math.sqrt(rnd()),d=part.FRONT/S.z*rnd();P.set([x+cos(a)*e-S.x*d,y+sin(a)*e-S.y*d,part.FRONT-S.z*d],i*3);D[i]=rnd();}
    const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(P,3));h.setAttribute('dice',new THREE.BufferAttribute(D,1));const u=new THREE.Points(h,new THREE.ShaderMaterial({uniforms:sky.U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'uniform float t;attribute float dice;varying float k;void main(){vec3 p=position+vec3(sin(t*.31+dice*40.),sin(t*.23+dice*70.),sin(t*.27+dice*90.))*.35;vec4 v=viewMatrix*vec4(p,1.);k=(.4+.6*sin(t*.9+dice*60.)*sin(t*.9+dice*60.))*smoothstep(.4,1.5,-v.z)*(1.-smoothstep(12.,30.,-v.z));gl_PointSize=clamp(16./-v.z,1.2,4.);gl_Position=projectionMatrix*v;}',fragmentShader:'varying float k;void main(){vec2 u=gl_PointCoord-.5;gl_FragColor=vec4(vec3(1.,.72,.40)*k*.55*smoothstep(.5,.1,length(u)),1.);}'}));u.frustumCulled=false;u.renderOrder=6;scene.add(u);
  }
  // ---------- the polished rods: bright iron, oiled, worn by ten thousand steps ----------
  const rods=[];function polished(){
    const m=o.rod||new THREE.ShaderMaterial({uniforms:sky.U,vertexShader:'varying vec3 p,q,nW;void main(){q=position;nW=normal;vec4 a=modelMatrix*vec4(position,1.);p=a.xyz;gl_Position=projectionMatrix*viewMatrix*a;}',
      fragmentShader:sky.glsl+`varying vec3 p,q,nW;void main(){vec3 N=normalize(nW),e=cameraPosition-p,v=normalize(e);float a=atan(q.z,q.x),near=1.-smoothstep(4.,16.,length(e));vec4 f=tex(vec2(a*1.9,q.y*.05)),g=tex(vec2(a*.35,q.y*.11+.3));N=normalize(N+cross(N,vec3(0.,1.,0.))*(f.g-.33)*.22*near);
        vec3 c=mix(vec3(.50,.54,.58),vec3(.66,.69,.71),f.r);c=mix(c,vec3(.20,.17,.13),smoothstep(.54,.72,g.r*.7+f.a*.3)*.55);float rough=.20+.22*g.r;
        // (What it mirrors in here: the pale light of the holes, a bright line down its length, and lamps.)
        vec3 r=reflect(-v,N);float h=pow(max(dot(normalize(r.xz+1e-4),normalize(vec2(-.42,.83))),0.),22.),w=pow(max(dot(normalize(r.xz+1e-4),normalize(vec2(.75,.4))),0.),9.);vec3 o=shine(p,N,v,c,rough,.94,1.,sunlit(p,N))+c*(vec3(.30,.37,.50)*h+vec3(.075,.085,.115)*w+vec3(.030,.034,.042))*(.55+.6*smoothstep(0.,40.,p.y));
        vec3 L=vec3(0.);for(int i=0;i<LAMPS_;i++){vec3 d=lampAt[i].xyz-p;float l=length(d),k=max(0.,1.-l/lampAt[i].w);L+=lampCol[i]*k*k*pow(max(dot(normalize(vec3(r.x,0.,r.z)+1e-4),normalize(vec3(d.x,0.,d.z)+1e-4)),0.),14.);}gl_FragColor=vec4(develop(air(o+c*L*.55,p)),1.);}`.replace('LAMPS_',sky.LAMPS.length)});
    for(const q of machine.PISTONS){const [lo,hi]=q.shaft||[-q.h-q.long,-q.h],g=new THREE.CylinderGeometry(q.rod,q.rod,hi-lo,30,1);g.translate(0,(lo+hi)/2,0);const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.matrixAutoUpdate=false;scene.add(e);if(sky.cast)sky.cast(e);rods.push([q.id,e]);}
  }
  // ---------- breath from the seals ----------
  const P=Array.from({length:o.puffs||44/* SHOTS: more of them for those one shoots (giant-pistons.js) */},()=>({t:9,T:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:1}));let turn=0;
  function breathe(at,n,wide=1,pale=.30){for(let i=0;i<n;i++){const p=P[turn++%P.length],a=random()*2*PI,v=(.8+1.6*random())*wide;Object.assign(p,{t:0,T:.9+random()*.9,x:at[0]+sin(a)*.6*wide,y:at[1]+random()*.3,z:at[2]+cos(a)*.6*wide,vx:sin(a)*v,vy:.3+.8*random(),vz:cos(a)*v,s:(.5+.5*random())*wide,c:pale});}}
  // ---------- each picture ----------
  const tones=typeof audio!=='undefined'&&audio.part?pistonTones:null;if(tones)for(const k in tones.MAKE)tones.get(k);
  function view(camera,dt){
    if(!sky){sky=o.sky&&o.sky();if(!sky)return;if(o.three!==false){sky.U.lampAt.value.forEach((l,i)=>{if(i>2)l.w*=1.5;});sky.U.lampCol.value.forEach((l,i)=>{if(i>2)l.multiplyScalar(1.25);});}/* (Here it is dark: they reach farther.) */glow=sprites(spots.length+(o.three===false?0:sky.LAMPS.length),`float r=length(u),a=pow(max(0.,1.-r),2.6)*.7+1.1*exp(-r*r*90.);gl_FragColor=vec4(h.rgb*a*h.a*smoothstep(.5,3.,l)*(.95+.05*sin(t*6.1+h.r*40.)),1.);`);if(part.HOLES)beams();polished();puffs=sprites(P.length,`float r=length(u),n=texture2D(tiles,u*.22+h.y).r;gl_FragColor=vec4(h.zzz*vec3(1.,.90,.78),h.x*(1.-smoothstep(.15,1.,r+(.5-n)*.9)));`,'soft');}
    for(const [id,e] of rods){e.matrix.makeTranslation(...where(id));e.matrixWorldNeedsUpdate=true;}
    clock+=dt;const A=M.any,U=sky.U,C=camera.position,lit=n=>clock*(3+4*n)%1<.6?1:.25;ear=o.ear?o.ear(camera):[C.x,C.y,C.z,camera.rotation.y];
    // The signals.
    machine.signals(M);for(const s of spots){const {q,at,n}=s.s,on=n?abs(n)>=1?1:lit(abs(n)):0,e=1-exp(-dt*(on?22:7)),b=where(q.id);s.k+=((n?.10+.9*on:.13)-s.k)*e;s.red+=((n<0?1:0)-s.red)*(1-exp(-dt*20));s.p=[b[0]+at[0],b[1]+at[1],b[2]+at[2]];s.d=hypot(s.p[0]-ear[0],s.p[1]-ear[1],s.p[2]-ear[2]);}
    // (Three of them light what is round them: those that count most just here.)
    if(o.three!==false){const best=[...spots].sort((a,b)=>b.k/(3+b.d)-a.k/(3+a.d));for(let i=0;i<3;i++){const s=best[i],c=GOLD.map((g,j)=>g+(RED[j]-g)*s.red),v=2.6*s.k;U.lampAt.value[i].set(s.p[0],s.p[1]+.05,s.p[2],11);U.lampCol.value[i].set(c[0]*v,c[1]*v,c[2]*v);}}
    let i=0;const put=(x,y,z,w,c,k)=>{glow.at.array.set([x,y,z,w],i*4);glow.how.array.set([c[0],c[1],c[2],k],i*4);i++;};
    for(const s of spots)put(...s.p,.34+.75*s.k,GOLD.map((g,j)=>g+(RED[j]-g)*s.red),.35+.95*s.k);
    if(o.three!==false)sky.LAMPS.forEach((l,j)=>{if(j<3)return put(0,-900,0,0,PALE,0);put(l[0],l[1],l[2],l[3]*.15+.3,PALE,.34+l[3]*.02);});glow.at.needsUpdate=glow.how.needsUpdate=true;
    // What it does: heard from its side, softer farther off; and its breath.
    for(const [name,v,at,pitch] of A.loud.splice(0)){const x=at[0]-ear[0],y=at[1]-ear[1],z=at[2]-ear[2],d=hypot(x,y,z);if(tones){const yaw=ear[3];audio.part(tones.get(name),{v:v*(.12+.88/(1+(d/15)**2)),pan:(x*cos(yaw)-z*sin(yaw))/(hypot(x,z)||1)*min(1,hypot(x,z)/2),pitch,rate:tones.RATE});}
      if(d<30){if(name==='hiss')breathe([at[0],at[1]-3.2,at[2]],7);if(name==='bang')breathe([at[0],at[1]-1,at[2]],20,2);if(name==='sigh')breathe([at[0],at[1]-1,at[2]],14,1.7);}}
    if(A.steam)for(const [at,n,w] of A.steam.splice(0))if(hypot(at[0]-ear[0],at[1]-ear[1],at[2]-ear[2])<60)breathe(at,n,w,o.steam||.75);/* SHOTS */
    P.forEach((p,j)=>{p.t+=dt;const u=p.t/p.T;if(u>=1){puffs.at.array.set([0,-900,0,0],j*4);puffs.how.array[j*4]=0;return;}const k=exp(-dt*1.8);p.vx*=k;p.vz*=k;p.vy*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;puffs.at.array.set([p.x,p.y,p.z,p.s*(.4+1.1*Math.sqrt(u))],j*4);puffs.how.array.set([(p.c>.3?.62:.34)*min(1,u*8)*(1-u),j*.137%1,p.c||.30,0],j*4);});puffs.at.needsUpdate=puffs.how.needsUpdate=true;
  }
  return {view};
}
if(typeof module!=='undefined')module.exports={pistonRules,partRooms,pistonTones};
