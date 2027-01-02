'use strict';
// THE SECRET WAY IN A LEVEL (secret-rules.js: the numbers and the hollow): doors of cracked rock that nothing but a bomb opens, the bombs, the boxes they lie in; in a room of the kit as on any part of the walking giant.
// secretWays(level, {doors, boxes}, o): call it as the level is made; what it adds wraps itself round level.demo.
//   doors: [{id, part: his part's name or null, at: [x, y, z]: the middle of the door, on the rock's face, out: [x, 0, z]: its way out, kind, long, lean, see, seed, size; fill: how thick it is (m), tone: [r, g, b]: a wall that is not his rock}]; boxes: [{id, part, at: its foot, out}].
//   o: {endless: no box is ever empty, stock: bombs on the belt as one begins, face(e, a, b): how far out his rock stands there, from `at` (m) or null, opened: ids that are open already}.
// level.secrets: {doors: [{e, id, P: the door, lid: the thin rock at the upper end or null, path}], boxes, open: Set of ids (an id and '+' for its lid), knock(place, how): true: a door was struck there, line: one line to say or ''}.
function secretWays(level,list,o={}){
  const R=secretRules,T=level.secrets={doors:[],boxes:[],open:new Set(o.opened||[]),line:'',told:false,knock:()=>false,o};
  // How high his rock stands round about it, as brittle-rock.js wants it: looked at from outside; where there is a hole: as beside it.
  function rims(face,w,h){
    const N=28,l=[];for(let i=0;i<N;i++){const t=i/N*2*Math.PI,k=1/Math.pow(Math.pow(Math.abs(Math.cos(t)),R.P)+Math.pow(Math.abs(Math.sin(t)),R.P),1/R.P),c=face(Math.cos(t)*k*w*1.03,Math.sin(t)*k*h*1.03);l.push(c!==null&&Math.abs(c)<1.05?c:null);}
    if(l.every(v=>v===null))return [0];return l.map((v,i)=>{if(v!==null)return v;for(let k=1;k<N;k++){const a=l[(i+k)%N],b=l[(i-k+N)%N];if(a!==null)return a;if(b!==null)return b;}return 0;}).map((v,i,l)=>(l[(i+N-1)%N]+2*v+l[(i+1)%N])/4);
  }
  const marched=(at,out)=>(a,b)=>{let z=2.5;for(let j=0;j<60;j++){const d=level.stone(at[0]+out[2]*a+out[0]*z,at[1]+b,at[2]-out[0]*a+out[2]*z);if(d<.02)return z;z-=Math.max(.02,Math.min(.5,d*.85));if(z<-1.1)return null;}return null;};
  function make(e,i){
    const path=secretPath(e),look=R.look(e.see),seed=e.seed||i*3+5,face=e.face||(o.face?(a,b)=>o.face(e,a,b):marched(e.at,e.out)),plug=(at,w,h,f,rules,s,out=e.out)=>brittlePlug({at,out,w,h,seed:s,rims:rims(f,w,h),rules,/* (its outline: broken, never round) */rag:t=>1.0+.09*Math.sin(t*2+s)+.07*Math.sin(t*3.7+s*2.3)+.05*Math.sin(t*7.3+s*.7)+.04*Math.sin(t*13+s)});
    const P=plug(e.at,path.w,path.h,face,{MOST:18,PIECE:[.20,.62],FILL:e.fill||R.FILL,OUT:.08+.03*look.wide,LIFE:9},seed),D={e,id:e.id||'s'+i,no:i,part:e.part||null,path,look,P,into:e.into||P.own,outof:e.outof||P.world,lid:null,seen:0,glow:0,light:0,sand:2+3*Math.random(),breath:0};
    if(path.exit){const x=path.exit,s=e.exit;D.lid=plug(s?s.at:P.world([x.a,x.b,0]),x.w,x.h,s?s.face:(a,b)=>face(a+x.a,b+x.b),{MOST:10,PIECE:[.20,.5],FILL:R.LID,OUT:.06,LIFE:8},seed+4,s?s.out:e.out);}
    for(const [k,Q] of [['',D.P],['+',D.lid]])if(Q&&T.open.has(D.id+k)){Q.solid=false;Q.state='gone';for(const q of Q.pieces)q.on=false;}
    return D;
  }
  T.make=make;(list.doors||[]).forEach((e,i)=>T.doors.push(make(e,i)));(list.boxes||[]).forEach((e,i)=>T.boxes.push({...e,id:e.id||'b'+i,part:e.part||null,n:R.FULL}));
  const all=(part,x,y,z,d)=>{for(const D of T.doors)if(D.part===part){d=D.P.F(x,y,z,d);if(D.lid)d=D.lid.F(x,y,z,d);}return d;},parts=[...new Set(T.doors.map(D=>D.part))],S=parts.length?levelSolid(level,parts.map(part=>({part,F:(x,y,z,d)=>all(part,x,y,z,d),kind:'hollow'}))):null,demo=level.demo,surface=level.surface;
  // (The thin rock from inside: no cross over it: a blow there is just what it wants.)
  if(S)level.surface=(a,n)=>{const r=surface(a,n);if(r&&r.kind==='hollow')for(const D of T.doors)if(D.lid&&D.lid.solid&&D.fr){const o=D.lid.own(frameAt(D.fr.H.to,[a.x,a.y,a.z]));if(Math.abs(o[0])<D.lid.w+.3&&Math.abs(o[1])<D.lid.h+.3&&o[2]<-R.LID*.45&&o[2]>-2)return {...r,kind:'thin'};}return r;};
  level.demo=(scene,p,fight)=>{const room=demo(scene,p,fight);if(S)S.attach();return secretPlay(scene,p,fight,level,T,room);};return level;
}

function secretPlay(scene,p,fight,level,T,room){
  const R=secretRules,V=THREE.Vector3,{min,max,hypot,random,exp,sin,cos,PI,abs}=Math,A=(a,b)=>a+(b-a)*random(),climb=room.climb,light=levelLight(level),voice=secretSound.voice(p),stones=mineSound.voice(p),play=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},say=(k,v,at,q)=>voice.say(k,v,at,q),shake=k=>{if(room.shake)room.shake.k=max(room.shake.k||0,k);};
  const ease=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t);},frames=new Map(),frame=part=>{if(!frames.has(part))frames.set(part,{H:levelFrame(level,part),fx:null,used:-99});return frames.get(part);},ready=()=>!(level.body&&level.body.S&&level.body.S.wait);
  const giant=giant_(level);let clock=0,quiet=0,back=false;
  // ---------- what belongs to each ----------
  for(const D of T.doors){
    D.fr=frame(D.part);D.art=secretDoorArt(scene,D.P,light,level,{look:D.look,tone:D.e.tone,part:D.part});if(D.lid)D.lidArt=secretDoorArt(scene,D.lid,light,level,{look:{...R.look(Math.max(2,Math.min(3,D.e.see||3)-1)),pale:.04,day:1},part:D.part});
    if(D.path.glass.length)D.glass=secretGlass(scene,D.path.glass.map(c=>({...c,at:D.P.own(D.outof(c.at))})),D.P);if(D.e.kind!=='nothing')D.ray=secretRay(scene,D.P);D.days=D.path.slits.map(s=>({at:D.outof([s.a,s.b,-1.75])}));if(D.path.slits.length)D.beams=secretBeams(scene,D.path.slits.map(s=>[[s.a,s.b+.05,-1.0],[s.a+.12,s.b-1.75,-4.1]].map(D.outof)),D.P.side);if(D.lid)D.days.push({lid:true,at:D.lid.world([0,.1,-1.15])});
  }
  for(const B of T.boxes){B.fr=frame(B.part);B.art=secretBoxArt(scene,B,light,level);}
  const blastOf=f=>f.fx||(f.fx=mineBlast(scene,light,level,f.H,giant?.8:.42),f.was=true,f.fx),G=T.o.lights||5,glows=light.slots(G),lit=[];if(T.doors.length)blastOf(T.doors[0].fr);
  if(giant)secretLight.n.value=0;
  const mine=(D,q=p,h=1)=>D.into(frameAt(D.fr.H.to,[q.x,q.y+h,q.z])),there=(D,at)=>frameAt(D.fr.H.fro,at),pt=([x,y,z])=>({x,y,z});
  // (What has crumbled from it, where there is anything for it to lie on: looked for once, when his rock is there.)
  function crumbs(D){D.crumbs=true;const spots=[],F=D.fr.H.F,P=D.P;for(let i=0;i<D.look.stones*2&&spots.length<D.look.stones;i++){const a=A(-1.5,1.5)*P.w,c=.25+1.1*random()**1.5;let b=-P.h*.3,q=P.world([a,b,c]);for(let k=0;k<40;k++){const d=F(q[0],q[1],q[2]);if(d<.03)break;q[1]-=max(.02,d*.8);if(q[1]<P.at[1]-P.h-4)break;}if(F(q[0],q[1],q[2])<.05&&F(q[0],q[1]+.3,q[2])>.15)spots.push([...q,A(.05,.05+.13*random())]);}D.rubble=secretStones(scene,spots,light,level);}

  // ---------- struck: nothing but a bomb opens it ----------
  const near=(Q,a,most)=>Q.form(...a,1)<most,tell=s=>{T.line=s;T.until=clock+R.LINE;};
  T.knock=(at,how='pick')=>{
    for(const D of T.doors){if(!D.fr.H.on())continue;const a=frameAt(D.fr.H.to,[at.x,at.y,at.z]);for(const Q of [D.P,D.lid]){if(!Q||!Q.solid||!near(Q,a,.14))continue;
      const o=Q.own(a),k={x:at.x,y:at.y,z:at.z};D.knocks=(D.knocks||0)+1;
      // (The thin rock at the upper end, from inside: one blow.)
      if(Q===D.lid&&o[2]<-R.LID*.45){if(how==='pick')openLid(D,a);return true;}
      const n=pt(frameWay(D.fr.H.fro,Q.out));say('tock',how==='gun'?.75:1,[k.x,k.y,k.z],{pitch:Q===D.P?A(.96,1.04):A(1.08,1.16)});shake(.45);
      if(room.fx){room.fx.chips(k,n,how==='gun'?7:3,{speed:how==='gun'?3.2:1.6,size:.016});room.fx.dust(k,n,3);}
      sand(D,Q,min(1.2,.5+.5*random()),[o[0],o[1]]);if(!T.told){T.told=true;tell('Hollow. A bomb would open it.');}return true;}}
    return false;};
  // A little sand runs out of one of its cracks, for s seconds. from: [aside, up] or anywhere.
  const runs=[];function sand(D,Q,s,from){const a=from?from[0]+A(-.12,.12):A(-.7,.7)*Q.w,b=from?from[1]-.05:A(-.1,.75)*Q.h;runs.push({D,Q,at:[a,b,Q.front(a,b)+.03],t:0,s});}
  function pour(dt){for(let i=runs.length;i--;){const q=runs[i];q.t+=dt;if(q.t>q.s||!q.Q.solid){runs.splice(i,1);continue;}q.due=(q.due||0)-dt;if(q.due>0||!room.fx)continue;q.due=.022;const at=there(q.D,q.Q.world([q.at[0]+A(-.03,.03),q.at[1],q.at[2]])),n=pt(frameWay(q.D.fr.H.fro,q.Q.out)),k=sin(PI*q.t/q.s);if(random()<.35+.65*k)room.fx.chips(pt(at),{x:n.x*.4,z:n.z*.4},1,{speed:.16,size:.010,life:1.1,tint:[.74,.62,.42]});if(random()<.10)room.fx.dust(pt(at),n,1,{size:.03,speed:.2,life:.9});}}

  // ---------- it breaks ----------
  function burst(D,Q,a,hard){
    if(!Q||Q.state!=='whole')return false;Q.burst(a,hard);const f=D.fr,fx=blastOf(f);f.used=clock;const big=Q===D.P;
    for(let i=0;i<(big?34:12);i++)fx.dust(Q.world([A(-.9,.9)*Q.w,A(-.9,.9)*Q.h,.1]),Q.out,1,{size:[.5,big?1.7:1.1],speed:big?3.6:2.2,life:2.8,thick:.6,pale:1,wait:.14});fx.stones(Q.world([0,0,.2]),Q.out,big?46:16,{speed:big?6.5:4,size:big?.10:.07,spread:Q.w*.8});
    // (Who holds on to it has nothing left to hold on to.)
    climb.loosen(h=>near(Q,frameAt(f.H.to,[h.at.x,h.at.y,h.at.z]),.12));return true;
  }
  const open=(D,a)=>{if(!burst(D,D.P,a,1))return;T.open.add(D.id);D.openAt=clock;say('opens',1,there(D,D.P.at));quiet=clock+7;if(T.changed)T.changed();};
  const openLid=(D,a)=>{if(!burst(D,D.lid,a,.7))return;T.open.add(D.id+'+');D.lidAt=clock;say('lid',1,there(D,D.lid.at));shake(1.1);if(T.changed)T.changed();};

  // ---------- a bomb goes off ----------
  const BODY=[.3,1.0,1.6];
  function boom(at,how={}){
    const k=[at.x,at.y,at.z],F=(x,y,z)=>level.F(x,y,z);let d=1e9,rock=1e9;for(const h of BODY){const q=[p.x,p.y+h,p.z],e=hypot(q[0]-k[0],q[1]-k[1],q[2]-k[2]);d=min(d,e);rock=min(rock,R.rock(F,k,q));}
    const hit=R.blast(d,rock),near_=1/(1+d*.09);let D0=null,best=1e9;for(const D of T.doors){if(!D.fr.H.on())continue;const e=hypot(...D.P.own(frameAt(D.fr.H.to,k)));if(e<best){best=e;D0=D;}}
    // What one sees of it lives in the metres of the rock it went off at.
    const f=D0?D0.fr:frame(level.body&&level.body.S?partHere():null),H=f.H;H.turn();if(H.on()){const a=frameAt(H.to,k),e=.15,g=[H.F(a[0]+e,a[1],a[2])-H.F(a[0]-e,a[1],a[2]),H.F(a[0],a[1]+e,a[2])-H.F(a[0],a[1]-e,a[2]),H.F(a[0],a[1],a[2]+e)-H.F(a[0],a[1],a[2]-e)],l=hypot(...g),free=H.F(...a)>1.2||l<.01;blastOf(f).boom(a,free?[0,1,0]:g.map(v=>v/l),{size:.9});f.used=clock;}
    play('bombBoom',near_*.75);stones.say('blast',.8,k);shake(min(2.6,20/(5+d)));white=max(white,hit.how==='seen'&&rock>=R.SHELTER?.10:max(.12,.9-d/16));
    if(typeof giantNoise!=='undefined')giantNoise.yours(p,giantNoise.LOUD.blast,'blast');
    // The doors near by: with no rock between. (Two blasts at once: the first one opens it, the second finds it gone.)
    for(const D of T.doors){if(!D.fr.H.on())continue;const a=frameAt(D.fr.H.to,k);for(const Q of [D.P,D.lid]){if(!Q||Q.state!=='whole')continue;const o=Q.own(a),c=Q.front(max(-Q.w,min(Q.w,o[0]))*.6,max(-Q.h,min(Q.h,o[1]))*.6);if(R.far(o[0],o[1],max(0,abs(o[2]-c)-(o[2]<c?R.LID:0)),Q.w,Q.h)>R.BREAK)continue;
      // (The straight way to its face, a hand's breadth before it.)
      const q=Q.world([max(-Q.w*.7,min(Q.w*.7,o[0])),max(-Q.h*.7,min(Q.h*.7,o[1])),o[2]<c?c-(Q===D.P?D.e.fill||R.FILL:R.LID)-.2:c+.18]);if(R.rock(D.fr.H.F,a,q)>.45)continue;if(Q===D.P)open(D,a);else openLid(D,a);}}
    // And all else that a blast near by sets off (brittle rock, old mines).
    for(const g of level.blasts||[])g({at:new V(...k),r:R.BREAK});
    if(hit.how==='thrown'){const v=bombRules.push(at,{x:p.x,y:p.y+1,z:p.z})||[0,4,0];climb.loosen(()=>true);climb.fling({x:p.vx*.3+v[0]*R.FLING,y:max(v[1],p.vy*.3+v[1])*.85,z:p.vz*.3+v[2]*R.FLING});T.thrown=(T.thrown||0)+1;}
    else if(hit.how==='shaken'){const s=climb.state,c=min(s.stam,R.COST*(.35+.65*hit.k));s.stam-=c;s.used+=c;shake(1.6+1.4*hit.k);if(room.fx)for(const h of s.hands)if(h.st==='stuck')room.fx.chips(h.at,h.n,5,{speed:1.4});T.shaken=(T.shaken||0)+1;}
    T.last={d,rock,...hit};
  }
  const partHere=()=>{const B=level.body,H=B.S.here;for(const q of B.near.parts.keys?B.near.parts.keys():[])if(q===H)return T.doors.length?T.doors[0].part:T.boxes[0]&&T.boxes[0].part;return null;};
  // The flash, over the whole screen.
  let white=0;const css=document.createElement('style');css.textContent='#secretFlash{position:fixed;inset:0;pointer-events:none;background:#fff1cf;opacity:0}';document.head.appendChild(css);const flash=document.createElement('div');flash.id='secretFlash';document.body.insertBefore(flash,document.querySelector('main'));
  // A door that this bomb touches: where on it it stays (told in his part's metres, so it goes along with him).
  function touch(b){for(const D of T.doors){if(!D.fr.H.on())continue;const a=frameAt(D.fr.H.to,[b.x,b.y,b.z]);for(const Q of [D.P,D.lid])if(Q&&Q.solid&&Q.form(...a,1)<bombRules.SIZE+R.STICK&&Q.own(a)[2]>-.1){const H=D.fr.H,o=Q.own(a),u=max(-Q.w*.85,min(Q.w*.85,o[0])),v=max(-Q.h*.85,min(Q.h*.85,o[1])),on=Q.world([u,v,Q.front(u,v)+bombRules.SIZE*.8]),t0=clock;say('stick',1,[b.x,b.y,b.z]);if(room.fx)room.fx.chips({x:b.x,y:b.y,z:b.z},pt(frameWay(H.fro,Q.out)),5,{speed:1.3});sand(D,Q,.9,[u,v]);
    // (The last hand's breadth it goes by itself.)
    return ()=>{if(!Q.solid)return null;const k=ease(0,.07,clock-t0);return frameAt(H.fro,a.map((q,i)=>q+(on[i]-q)*k));};}}return null;}
  // The door one looks at as one throws, and where on it: -> where that is now (), or null. (Hanging close beside it one sees it all aslant: without this the bomb glances off the rock before it and is gone.)
  function aims({x,y,z,dx,dy,dz}){for(const D of T.doors){if(!D.fr.H.on())continue;const H=D.fr.H;for(const Q of [D.P,D.lid]){if(!Q||!Q.solid)continue;
    for(let t=.4;t<R.AIM;t+=.12){const w=[x+dx*t,y+dy*t,z+dz*t],a=frameAt(H.to,w),f=Q.form(...a,1);if(f<.3&&Q.own(a)[2]>-.2){const o=Q.own(a),u=max(-Q.w*.7,min(Q.w*.7,o[0])),v=max(-Q.h*.7,min(Q.h*.7,o[1])),g=Q.world([u,v,Q.front(u,v)+.1]);return {at:()=>Q.solid?frameAt(H.fro,g):null,out:()=>frameWay(H.fro,Q.out)};}if(level.F(...w)<-.05)break;}}}return null;}
  const bombs=secretBombs(scene,p,fight,level,room,{stock:T.o.stock||0,touch,aims,boom,clock:()=>clock,tell});T.bombs=bombs;

  // ---------- each step ----------
  const clear=Q=>F=>true;
  function update(dt){
    room.update(dt);clock+=dt;voice.step();stones.step();if(T.line&&clock>T.until)T.line='';bombs.step(dt);if(!ready())return;pour(dt);
    // (Set back to the last camp: the boxes are full again.)
    const J=room.journey;if(J){if(J.to!==null&&J.to!==undefined)back=true;else if(back){back=false;T.refill();}}
    for(const f of frames.values())f.H.turn();
    for(const D of T.doors){
      const H=D.fr.H;if(!H.on()){D.seen=0;continue;}if(!D.crumbs&&(H.still||H.made(D.P.at,2)))crumbs(D);
      if(D.later&&!inIt(D))shut(D);
      const o=mine(D),far=D.far=R.far(o[0],o[1],max(0,abs(o[2])-.3),D.P.w,D.P.h),whole=D.P.state==='whole';
      for(const Q of [D.P,D.lid])if(Q){Q.step(dt,{rock:H.F,clear:clear(Q)});for(const e of Q.events.splice(0)){const at=there(D,e.at);if(e.type==='falls'){if(e.v>.25)stones.say('rock',e.v,at);if(e.v>.3)blastOf(D.fr).dust(e.at,Q.out,1,{size:[.25,.9],life:1.3,pale:1,thick:.24});D.fr.used=clock;}}}
      // Before it is open: light in its cracks, sand, a draught. (Nothing of it in the moments after a blast.)
      const k=ease(R.NEAR+1.2,R.NEAR-2.2,far),L=D.look,breath=.80+.20*sin(clock*.7+D.no)*sin(clock*.43+2);D.glow+=((whole?max(L.near*k,L.far)*breath:0)-D.glow)*(1-exp(-dt*(whole?3:16)));
      if(whole&&far<32&&clock>quiet){if((D.sand-=dt)<=0){D.sand=A(...R.SAND)/max(.5,L.sand);if(L.sand>0&&o[2]>-.5){sand(D,D.P,A(.8,1.6));if(far<14)say('sand',.9,there(D,D.P.at));}}
        if(far<R.NEAR+1&&(D.breath-=dt)<=0){D.breath=A(2.4,3.2);say('draught',ease(R.NEAR+1,1,far),there(D,D.P.at),{pitch:A(.92,1.08)});}}
      // Inside: the crystals.
      const c=D.glass&&!whole?D.path.sd(...o):9;D.inside=c<.1&&o[2]<-.8;if(D.inside&&(D.hum=(D.hum||0)-dt)<=0){D.hum=2.6;let e=9;for(const l of D.glass.lights){const q=there(D,l.at);e=min(e,hypot(q[0]-p.x,q[1]-p.y-1,q[2]-p.z));}say('hum',ease(7,1.2,e),null);}
      // (Behind the thin rock one hears the wind.)
      if(D.lid&&D.lid.solid&&D.inside){const q=D.lid.own(frameAt(H.to,[p.x,p.y+1,p.z])),e=hypot(...q);if(e<5&&(D.wind=(D.wind||0)-dt)<=0){D.wind=2.7;say('draught',ease(5,1,e),there(D,D.lid.at),{pitch:1.25});}}
    }
    // A box: whoever touches it takes what fits on his belt.
    for(const B of T.boxes){B.say=max(0,(B.say||0)-dt);if(!B.fr.H.on())continue;const a=frameAt(B.fr.H.to,[p.x,p.y,p.z]),d=hypot(a[0]-B.at[0],a[2]-B.at[2]);if(d<R.REACH&&a[1]-B.at[1]>-1.6&&a[1]-B.at[1]<1.2){const [left,n]=R.fill(bombs.S.left,B.n,T.o.endless);if(left>bombs.S.left){bombs.S.left=left;B.n=n;B.art.bump();say('take',1,there({fr:B.fr},B.at));if(!T.armed){T.armed=true;tell('Bombs: <kbd>B</kbd>');}}}}
    white*=exp(-dt*7);
  }
  let vt=0;
  function view(camera){
    room.view(camera);const now=clock,dt=min(.1,now-vt);vt=now;flash.style.opacity=white>.01?white.toFixed(3):0;bombs.view(camera,dt);
    for(const f of frames.values())if(f.fx){if(f.ahead===1){f.ahead=2;f.fx.ahead(false);f.was=true;}if(now-f.used<22){if(dt>0)f.fx.step(dt);f.fx.view(camera,dt,f.H.on());f.was=true;}else if(f.was){f.fx.view(camera,0,false);f.was=false;}if(!f.ahead&&now-f.used>=22&&f.H.on()){f.ahead=1;f.fx.ahead(true);}/* (its shaders, in the first picture) */}
    // The nearest crystals light up the rock round them; the first one is what falls out of the hole.
    lit.length=0;const e=camera.position;
    for(const D of T.doors){const H=D.fr.H,/* (a door is there as far as one sees: without it there is a black hole in the rock; also under the start card, before the first step) */there_=H.on(),far=level.calm||level.stirs?0/* EDIT: while one builds nobody hangs there to be near it: p is put far away (edit/play.js: rest) */:D.far??0,on=there_&&far<70;D.art.draw(there_&&far<400,H.fro,D.glow);if(D.lid)D.lidArt.draw(there_&&far<400,H.fro,D.inside&&D.lid.solid?-.9:D.glow*.25);if(D.rubble)D.rubble.draw(on,H.fro);
      const seen=on&&D.P.state!=='whole';if(D.glass)D.glass.draw(seen||on&&D.lid&&D.lid.state!=='whole',H.fro,clock);if(D.beams)D.beams.draw(on&&D.inside,H.fro,clock);if(on&&!D.ahead){D.ahead=true;if(D.glass)D.glass.draw(true,H.fro,clock);if(D.beams)D.beams.draw(true,H.fro,clock);}/* (their shaders too: shut up in his rock nobody sees them) */
      const t=D.openAt===undefined?0:now-D.openAt,k=seen?(.16+.84*exp(-max(0,t-1.6)*.35))*ease(.05,.9,t):0;if(D.ray)D.ray.set(D.openAt===undefined?seen?.10:D.rayed||!on?0:(D.rayed=true,.0101)/* (once, unseen: its shader) */:k*.9,H.fro,clock);
      if(seen&&k>.02)lit.push({at:there(D,D.P.world([0,.1,.55])),d:hypot(...mine(D))*.5,far:7,v:1.9*k,D,own:D.P.world([0,.1,.55])});
      if(D.glass&&(seen||D.inside))for(const l of D.glass.lights){const q=there(D,l.at);lit.push({at:q,d:hypot(q[0]-e.x,q[1]-e.y,q[2]-e.z),far:6.4+2.8*l.size,v:3.1*l.size*(.9+.1*sin(clock*.9+l.size*20)),D,own:l.at});}
      // (Daylight: what falls in through the cracks of the outer wall and through the thin rock at the end.)
      if(D.glass&&D.inside)for(const l of D.days){if(l.lid&&!D.lid.solid)continue;const q=there(D,l.at);lit.push({at:q,d:hypot(q[0]-e.x,q[1]-e.y,q[2]-e.z)*.8,far:l.lid?7:6.5,v:l.lid?2.6:3.4,day:true,D,own:l.at});}}
    lit.sort((a,b)=>a.d-b.d);for(let i=0;i<G;i++){const l=lit[i];
      // (Where the next one would be as near as the last, the last is faint: none goes out at once.)
      const m=lit[G]?ease(0,1.6,lit[G].d-(l?l.d:0)):1;if(l)glows.set(i,l.at,l.far,(l.day?SECRET_DAY:SECRET_GLOW).map(v=>v*l.v*m*(T.o.glow||1)));else glows.set(i,null);}
    // (On him: his rock takes it from these: secret-look.js: secretLight.)
    if(giant){const L=secretLight,K=T.o.his??1.4;let n=0;for(let i=0;i<L.N&&i<lit.length;i++){const l=lit[i];if(l.d>26)break;const m=lit[L.N]?ease(0,1.6,lit[L.N].d-l.d):1,c=l.day?SECRET_DAY:SECRET_GLOW,v=l.v*m*K;L.at.value[i].set(...l.at,l.far);L.col.value[i].set(c[0]*v,c[1]*v,c[2]*v);n++;}L.n.value=n;}
    for(const B of T.boxes){const on=B.fr.H.on();B.art.draw(on,B.fr.H.fro,T.o.endless?R.FULL:B.n,dt);}
  }
  function key(code){const r=bombs.key(code);if(r)return r;return room.key(code);}
  const mouse=(button,down)=>bombs.mouse(button,down)||room.mouse(button,down);
  // All is as it was at the start. (Nobody is ever shut in: who is inside stays where he is, and his door stays open. anew: he is on his way back to the beginning: it closes as soon as he is out.)
  const shut=D=>{T.open.delete(D.id);T.open.delete(D.id+'+');for(const Q of [D.P,D.lid])if(Q)Q.whole();D.openAt=D.lidAt=undefined;D.later=false;},inIt=D=>{const o=mine(D);return D.path.sd(...o)<.5&&o[2]<1;};
  T.again=anew=>{if(giant)secretLight.n.value=0;for(const D of T.doors)if(inIt(D))D.later=!!anew;else shut(D);for(const B of T.boxes)B.n=R.FULL;bombs.reset(T.o.stock||0);runs.length=0;for(const f of frames.values())if(f.fx)f.fx.clear();};
  // (A camp: the boxes are full again.)
  T.refill=()=>{for(const B of T.boxes)B.n=R.FULL;if(!T.boxes.length)bombs.S.left=max(bombs.S.left,T.o.stock||0);T.filled=(T.filled||0)+1;};
  T.boom=boom;return Object.assign(Object.create(room),{update,view,key,mouse,secrets:T});
}

// ---------- the bombs in your hand, in the air, in a crack (bomb.js: bombPouch) ----------
// o: {stock, touch(b): a door it stays on: () -> where it is now, or null; aims(eye and view): the door it is thrown at: {at(), out()} or null; boom(at, {held}), tell(line)}. -> {S, key, mouse, step, view, reset}
function secretBombs(scene,p,fight,level,room,o){
  const B=bombRules,V=THREE.Vector3,{sin,cos,min,hypot}=Math,climb=room.climb,play=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},near=q=>1/(1+hypot(q.x-p.x,q.y-p.y-1,q.z-p.z)*.09);
  const aim=()=>({x:p.x,y:p.y+(p.eye||1.68),z:p.z,dx:-sin(p.yaw)*cos(p.pitch),dy:sin(p.pitch),dz:-cos(p.yaw)*cos(p.pitch)}),pouch=bombPouch({stock:1,F:(x,y,z)=>level.F(x,y,z),hands:()=>climb.state.hands,mode:()=>climb.state.mode,on,aim}),S=pouch.state;S.left=o.stock;
  let first=0;
  function pin(b){if(b.pin)return;b.pin=o.touch(b);if(b.pin)b.vx=b.vy=b.vz=0;}
  // Thrown at a door: so that it gets there, at v m/s. (It has touched the rock before it: a little away from that, and on.)
  function send(b,v,off=0){const g=b.goal&&b.goal.at();if(!g)return;const n=b.goal.out(),d=hypot(g[0]-b.x,g[1]-b.y,g[2]-b.z),t=Math.max(.05,d/v);if(d>B.SPEED)return;b.vx=(g[0]-b.x)/t+n[0]*off;b.vy=(g[1]-b.y)/t+B.GRAVITY*t/2;b.vz=(g[2]-b.z)/t+n[2]*off;}
  function on(e,d){
    if(e==='out'||e==='away')play('bombTake');
    else if(e==='none'){play('click');o.tell('No bombs left.');}
    else if(e==='light')play('bombLight');
    else if(e==='tick')play('bombTick',d.k,d.at?near(d.at):1);
    else if(e==='throw'){play('pickWhiff');first=2;const b=S.air[S.air.length-1];b.goal=o.aims(aim());send(b,B.SPEED);}
    else if(e==='bounce'){pin(d.at);if(!d.at.pin&&d.at.goal&&(d.at.hops=(d.at.hops||0)+1)<5)send(d.at,8,1.5);if(!d.at.pin)play('bombBounce',near(d.at)*min(1,d.v/9));}
    else if(e==='boom')o.boom(d.at,d);
  }
  screenHud.item('bomb',()=>S.left>0||S.hand>=0||S.air.length?{n:S.left+(S.lit?1:0),hand:S.hand>=0}:null);
  const nav=document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>B</kbd> Bomb: out / away · click its hand\'s button: light it, again: throw it</span>');
  const hand=bombHand(fight.layer),thrown=Array.from({length:6},()=>{const a=bombArt();a.group.visible=false;scene.add(a.group);return a;}),nv=new V();let clock=0;
  return {S,pouch,
    // (One line as long as it is in the hand, until one has thrown one.)
    get line(){if(S.hand<0||first>1)return '';const k=S.hand?'RMB':'LMB';return S.lit?`<kbd>${k}</kbd> Throw it, and get away`:`<kbd>${k}</kbd> Light it`;},
    key(code){if(code==='KeyB'){pouch.key();return 'eat';}if(code==='Digit1'&&S.hand>=0&&!S.lit)pouch.key();if((code==='KeyT'||code==='BracketLeft'||code==='BracketRight')&&S.hand>=0&&!S.lit)pouch.key();return null;},
    mouse(button,down){const i=button===0?0:button===2?1:-1;if(i>=0&&i===S.hand){if(down)pouch.click();return true;}return false;},
    step(dt){pouch.step(dt);for(const b of S.air){if(!b.pin&&(b.goal||hypot(b.vx,b.vy,b.vz)<14))pin(b);if(b.pin){const q=b.pin();if(q){b.x=q[0];b.y=q[1];b.z=q[2];b.vx=b.vy=b.vz=0;}else b.pin=null;}}},
    view(camera,dt){clock+=dt;hand.step(S,sin(p.step||0)*(p.bob||0)*.0025,clock,dt);thrown.forEach((a,i)=>{const b=S.air[i];a.group.visible=!!b;if(!b)return;a.group.position.set(b.x,b.y,b.z);const s=hypot(b.vx,b.vz);if(s>.05)a.group.rotateOnWorldAxis(nv.set(b.vz/s,0,-b.vx/s),min(14,s/B.SIZE)*dt);a.group.scale.setScalar(1+(B.flashes(b.t)?.12:0));a.set(b.t);});},
    reset(n){pouch.reset();S.left=n;}};
}
if(typeof module!=='undefined')module.exports={secretWays,secretPlay,secretBombs};
