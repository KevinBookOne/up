'use strict';
// THE SIEGE LADDERS: old ladders from the war still hang on him: two poles, rungs, here and there what is left of the boards that were nailed behind them, tied to iron hooks in his rock. A pick holds anywhere in their wood, also where the rock beside is smooth; it hooks over a rung also if it was struck a little beside it. Some steps are cracked and pale: as soon as a pick is in one, or a foot on it, it creaks, WARN s later it breaks off, whether one is still on it or not: a pick in it is lost. So: look, and do not stand still.
// Never two pale steps next to each other, none at the ends: with one missing one always reaches the next. A broken step is there again after a while, but only where nobody sees it come.
// ladderRules: the numbers; siegeLadder: one ladder: how it lies, its solid, its steps (pure, Node-tested: tests/ladders-tests.js). siegeLadders(level, list, o): hangs them into any level: the kit's rooms, any part of the walking giant (level-frame.js, level-solid.js). How they look: siege-ladders-look.js; heard: ladder-sound.js.
// list: plain numbers, any number of ladders: {u, v (as o.place knows them) or at: [x, y, z] and out: [x, 0, z]: its foot, long: how long (m), weak: how many pale steps, turn: about the upright (degrees), tilt: how askew (degrees), lean: its upper end out from him (degrees; left out: as his rock leans there), size: 1: as told, wall: its id, seed}. o: {place, rock(q, u, v): how far out his rock is there, again: s until a broken step is there again (0: never), key: a key that mends all at once}.
const ladderRules=(()=>{
  // STEP: from rung to rung (m), told from its upper end: the last one lies END under it, so that from there one gets over the edge it leads to; the lowest is not under FIRST; WIDE: from its middle to a pole; POLE, RUNG: how thick (half); BOARD: the boards behind the rungs: half as wide; HORN: so far the poles stand over its upper end (m). GAP: it lies so far before his rock (m).
  // GRAB: a pick that goes through so near to a rung hooks over it (m); LEFT: so much of its length still has boards.
  // WARN: from the first creak until it breaks (s); FALL: how fast the pieces fall; LOST: s after that they are gone; NEAR: a step does not come back while somebody is so near (m) and could see it. MOST: at most every third step is pale.
  const STEP=.5,FIRST=.28,END=.06,WIDE=.60,POLE=.085,RUNG=.055,BOARD=.51,HORN=.75,GAP=.10,GRAB=.17,LEFT=.24,WARN=.8,FALL=19,LOST=2.6,NEAR=14,MOST=1/3;
  return {STEP,FIRST,END,WIDE,POLE,RUNG,BOARD,HORN,GAP,GRAB,LEFT,WARN,FALL,LOST,NEAR,MOST};
})();
// o: {at, out, long, weak, tilt, lean, size, seed}. a: aside, b: up along it from its foot, c: out of it, in its own metres (size 1).
// F(x, y, z, most): metres to its wood, no more than most; stepAt([x, y, z], near): which step that is, or -1; step(dt, on: [which steps carry somebody]); events: {type: 'creak', 'snap', 'gone', k, at}.
function siegeLadder(o){
  const R=ladderRules,{abs,min,max,hypot,sin,cos,tan,round,floor,PI}=Math,size=o.size||1,long=(o.long||8)/size,out=o.out,at=o.at,rnd=(s=>()=>(s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)((o.seed||7)*7919+13);
  const unit=v=>{const l=hypot(...v);return v.map(q=>q/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],s0=[out[2],0,-out[0]],l=(o.lean||0)*PI/180,u0=unit([out[0]*tan(l),1,out[2]*tan(l)]),O=cross(s0,u0),t=(o.tilt||0)*PI/180,A=s0.map((v,i)=>v*cos(t)+u0[i]*sin(t)),B=u0.map((v,i)=>v*cos(t)-s0[i]*sin(t));
  const own=(x,y,z)=>{x-=at[0];y-=at[1];z-=at[2];return [(x*A[0]+y*A[1]+z*A[2])/size,(x*B[0]+y*B[1]+z*B[2])/size,(x*O[0]+y*O[1]+z*O[2])/size];},world=([a,b,c])=>[0,1,2].map(i=>at[i]+(A[i]*a+B[i]*b+O[i]*c)*size);
  const n=max(2,floor((long-R.FIRST-R.END)/R.STEP)+1),first=long-R.END-(n-1)*R.STEP,rung=k=>first+k*R.STEP,steps=Array.from({length:n},(_,k)=>({k,weak:false,st:'',t:0}));
  // Which are pale: dice, but never two together, not the lowest two, not the upper two.
  {let left=min(o.weak??2,floor(n*R.MOST)),tries=0;while(left>0&&tries++<400){const k=2+floor(rnd()*(n-4));if(k<2||k>n-3||steps[k].weak||steps[k-1].weak||steps[k+1].weak)continue;steps[k].weak=true;left--;}}
  // What is left of its boards: [side, from, to]: single ones, most of them low down, none behind a pale step.
  const boards=[];{let left=long*R.LEFT*2,tries=0;while(left>.3&&tries++<200){const side=rnd()<.5?-1:1,l=.55+1.3*rnd()*rnd(),b=.04+(long-l-.6)*rnd()**1.5,e=b+l;if(e>long-.3||boards.some(q=>q[0]===side&&b<q[2]+.06&&e>q[1]-.06)||steps.some(q=>q.weak&&rung(q.k)>b-.12&&rung(q.k)<e+.12))continue;boards.push([side,b,e]);left-=l;}}
  const pole=[-.12,long+R.HORN];
  function F(x,y,z,most=1e3){
    const [a,b,c]=own(x,y,z),p=abs(a),h=hypot(max(0,p-R.WIDE-R.POLE),max(0,pole[0]-b,b-pole[1]),max(0,-.07-c,c-.18))*size;if(h>=most)return most;if(h>.5)return h;
    let d=hypot(max(0,hypot(p-R.WIDE,c-.07)-R.POLE),max(0,pole[0]-b,b-pole[1]));if(d===0)d=max(hypot(p-R.WIDE,c-.07)-R.POLE,pole[0]-b,b-pole[1]);
    const k=max(0,min(n-1,round((b-first)/R.STEP)));
    for(let i=max(0,k-1);i<=min(n-1,k+1);i++)if(steps[i].st!=='gone')d=min(d,hypot(b-rung(i),c-.10,max(0,p-R.WIDE))-R.RUNG);
    for(const [side,b0,b1] of boards){const v=max(b0-b,b-b1),x_=max(-a*side,p-R.BOARD),w=max(-.06-c,c+.01);d=min(d,hypot(max(x_,0),max(v,0),max(w,0))+min(0,max(x_,v,w)));}
    return min(most,d*size);
  }
  // Which step a place is at (near: so far from its wood at most).
  const stepAt=(q,near=.35)=>{const [a,b,c]=own(...q);if(abs(a)>R.WIDE+near||c>near+.2||c<-near)return -1;const k=round((b-first)/R.STEP);return k>=0&&k<n&&abs(b-rung(k))<=R.STEP/2+.001?k:-1;};
  // A pick that would go through beside a rung hooks over it. grab(from, way, most): how far along that way (m), or null; grabbed(place): is that such a place; seat(place): where the pick then sits, on the rung itself, or null.
  const near=(a,b)=>{const k=round((b-first)/R.STEP);return k>=0&&k<n&&steps[k].st!=='gone'&&abs(b-rung(k))<=R.GRAB&&abs(a)<=R.WIDE?k:-1;},
    grab=(q,d,most)=>{const [a,b,c]=own(...q),[x,y,z]=own(q[0]+d[0],q[1]+d[1],q[2]+d[2]),dc=z-c;if(dc>-.05||c<.11)return null;const t=(.10-c)/dc;return t>0&&t<most&&near(a+(x-a)*t,b+(y-b)*t)>=0?t:null;},
    grabbed=q=>{const [a,b,c]=own(...q);return abs(c-.10)<.02&&near(a,b)>=0;},seat=q=>{const [a,b,c]=own(...q);if(abs(c-.10)>.06)return null;const k=near(a,b);return k<0||abs(b-rung(k))<.03?null:world([a,rung(k)+.02,.10]);};
  const S={o,at,out,size,long,n,steps,boards,A,B,O,own,world,rung,F,stepAt,grab,grabbed,seat,events:[],bits:[]},say=(type,k)=>S.events.push({type,k,at:world([0,rung(k),.1])});
  S.step=(dt,on=[])=>{
    for(const q of steps){if(!q.weak)continue;q.t+=dt;
      if(!q.st&&on.includes(q.k)){q.st='creaks';q.t=0;say('creak',q.k);}
      else if(q.st==='creaks'&&q.t>=R.WARN){q.st='gone';q.t=0;say('snap',q.k);
        // Its two halves: each its own way down.
        for(const s of [-1,1])S.bits.push({k:q.k,s,t:0,a:s*.3,b:rung(q.k),c:.12,x:s*(.3+.5*rnd()),y:.6+.8*rnd(),z:1.1+.9*rnd(),roll:0,pitch:0,vr:-s*(2.2+3*rnd()),vp:1.5+4*rnd()});}}
    for(const e of S.bits){e.t+=dt;e.y-=R.FALL*dt;e.a+=e.x*dt;e.b+=e.y*dt;e.c+=e.z*dt;e.roll+=e.vr*dt;e.pitch+=e.vp*dt;}S.bits=S.bits.filter(e=>e.t<R.LOST);
  };
  S.mend=k=>{for(const q of steps)if(k===undefined||q.k===k){q.st='';q.t=0;}if(k===undefined)S.bits=[];};
  return S;
}
// How a ladder lies along his rock: rock(b): how far out it is b m above its foot, askew by its tilt: {out: how far before that place its foot is, lean}: as near as it can be without going into it anywhere (its lowest half metre does not count: there is the ledge it stands on).
siegeLadder.lies=(rock,long)=>{const R=ladderRules,n=Math.max(4,Math.ceil(long/.4)),l=Array.from({length:n+1},(_,i)=>{const b=Math.min(.5,long*.1)+(long-Math.min(.5,long*.1))*i/n;return [b,rock(b)];});let best=null;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){if(l[j][0]-l[i][0]<long*.3)continue;const s=(l[j][1]-l[i][1])/(l[j][0]-l[i][0]);if(Math.abs(s)>.6)continue;let up=-1e9,sum=0;for(const [b,w] of l)up=Math.max(up,w-s*b);for(const [b,w] of l)sum+=up+s*b-w;if(!best||sum<best.sum)best={sum,s,up};}if(!best){const up=Math.max(...l.map(q=>q[1]));best={s:0,up};}return {out:best.up+R.GAP,lean:Math.atan(best.s)*180/Math.PI};};

// ==================== in a level ====================
function siegeLadders(level,list,o={}){
  const wall=e=>e.wall?level.walls.find(w=>w.id===e.wall):level.walls&&level.walls[0],rock=o.rock||((q,u,v)=>journeyRock.at(q).high(u,v)),place=o.place||((q,u,v,w)=>[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u]);
  const ladders=level.ladders=list.map((e,i)=>{const long=e.long||8,size=e.size||1;let at=e.at,out=e.out,lean=e.lean,part=e.part||null;
    if(!at){const q=wall(e),a=(e.turn||0)*Math.PI/180,t=Math.tan((e.tilt||0)*Math.PI/180);part=q.part;out=[q.n[0]*Math.cos(a)+q.n[1]*Math.sin(a),0,q.n[1]*Math.cos(a)-q.n[0]*Math.sin(a)];
      // (The outermost of his rock across its width; turned, one pole of it stands nearer to him.)
      const near=out[2]*q.n[0]-out[0]*q.n[1],along=out[2]*q.s[0]-out[0]*q.s[1],lies=siegeLadder.lies(b=>Math.max(...[-.72,-.36,0,.36,.72].map(x=>rock(q,e.u+(x*size-t*b)*along,e.v+b)-(x*size-t*b)*near)),long);lean=lean??lies.lean;at=place(q,e.u,e.v,lies.out);}
    else if(e.turn){const a=e.turn*Math.PI/180;out=[out[0]*Math.cos(a)+out[2]*Math.sin(a),0,out[2]*Math.cos(a)-out[0]*Math.sin(a)];}
    return Object.assign(siegeLadder({...e,at,out,lean,long,size,seed:e.seed||i*3+5}),{entry:e,part,no:i});});
  const S=levelSolid(level,ladders.map(L=>({part:L.part,F:L.F,kind:'wood',edge:false,out:L.O,grab:L.grab,grabbed:L.grabbed}))),demo=level.demo;
  // A firm pick in its wood holds whatever he does, as in a giant bolt (veteran-bolts.js: holds): else his moves draw the pick along the rung and off its end. (level.grips: full-room.js.)
  let climb=null;const held=()=>!!climb&&climb.state.hands.some(h=>h.st==='stuck'&&h.deep&&!!S.whose(h.at.x,h.at.y,h.at.z,.12)),STILL=[0,0,0],firm=v=>{const {drag,blow,heave}=v;if(drag)v.drag=()=>held()?STILL:drag();if(blow)v.blow=()=>held()?STILL:blow();if(heave)v.heave=()=>held()?0:heave();};
  if(level.moves)firm(level.moves);else (level.grips=level.grips||[]).push(firm);
  level.demo=(scene,p,fight)=>{const room=demo(scene,p,fight);climb=room.climb;S.attach();return ladderPlay(scene,p,fight,level,ladders,o,room,S.whose);};
  return level;
}
// For whoever places them by hand (a level editor): how far it stands off his rock at the worst place (m), on wall q: up to .8 its hooks reach him. rock: as in o.
siegeLadders.fit=(q,e,rock)=>{const l={walls:[q],surface(){},rayHit(){},demo(){}},r=rock||((q,u,v)=>journeyRock.at(q).high(u,v));siegeLadders(l,[{...e,wall:undefined}],{rock:r});const L=l.ladders[0];let gap=-9;for(let b=.6;b<L.long;b+=.5)for(const a of [-1,1]){const x=L.world([a*ladderRules.WIDE,b,0]);gap=Math.max(gap,x[0]*q.n[0]+x[2]*q.n[1]-r(q,x[0]*q.s[0]+x[2]*q.s[1],x[1]));}return gap;};
// To try them: two beside the first camp of The Veteran (?level=veteran&ladders=1; off by default).
siegeLadders.TRY=[{u:316,v:-540,long:9,weak:3},{u:319.4,v:-540,long:8,weak:2,tilt:-4}];
function ladderPlay(scene,p,fight,level,ladders,o,room,whose){
  const R=ladderRules,{hypot,min,max,random}=Math,light=levelLight(level),sound=typeof ladderSound!=='undefined'?ladderSound.voice(p):null,say=(k,v,at,q)=>{if(sound)sound.say(k,v,at,q);},climb=room.climb;
  for(const L of ladders)Object.assign(L,{H:levelFrame(level,L.part),back:v=>frameAt(L.H.fro,v)});const art=ladderArt(scene,ladders,light,level),v3=a=>({x:a[0],y:a[1],z:a[2]}),fx=()=>room.fx,shake=k=>{if(room.shake)room.shake.k=max(room.shake.k||0,k);};
  // A pick leaves no glowing scar in wood, as it does in his rock: splinters fly.
  if(room.fx){const {mark,scratch}=room.fx,on=q=>q&&whose(q.x,q.y,q.z,.12);room.fx.mark=(e,d)=>{if(!d||!on(d.at))return mark(e,d);if(['bite','chip','bounce'].includes(e))room.fx.chips(d.at,d.n,e==='bite'?7:4,{speed:1.5,life:.7,size:.013,tint:[.40,.33,.24]});};room.fx.scratch=(i,a,b,n)=>{if(!on(b))scratch(i,a,b,n);};}
  // A pick that was struck beside a rung sits on it.
  function seats(L){for(const h of climb.state.hands){if(h.st!=='stuck'){h.seat=false;continue;}if(h.seat)continue;const q=L.seat(frameAt(L.H.to,[h.at.x,h.at.y,h.at.z]));if(q){const a=L.back(q);h.at.x=a[0];h.at.y=a[1];h.at.z=a[2];h.seat=true;}}}
  // What of it carries him: his picks, and his feet as he hangs before it.
  function on(L){const l=[],m=L.H.to;for(const h of climb.state.hands)if(h.st==='stuck'){const k=L.stepAt(frameAt(m,[h.at.x,h.at.y,h.at.z]));if(k>=0)l.push(k);}if(climb.active){const k=L.stepAt(frameAt(m,[p.x,p.y+.08,p.z]),.75);if(k>=0)l.push(k);}return l;}
  function heard(L,e){
    const at=L.back(e.at),d=frameWay(L.H.fro,L.out),f=fx(),pale=[.62,.50,.34];
    if(e.type==='creak'){say('creak',1,at);if(f){f.chips(v3(at),{x:d[0],z:d[2]},4,{speed:.7,life:1.1,size:.018,tint:pale});f.dust(v3(at),{x:d[0],z:d[2]},1,{size:.2,life:.9});}}
    else if(e.type==='snap'){say('snap',1,at);const far=hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z);if(f){f.chips(v3(at),{x:d[0],z:d[2]},22,{speed:2.6,life:1.3,size:.032,tint:pale});f.dust(v3(at),{x:d[0],z:d[2]},3,{size:.45,life:1.2});}
      const m=L.H.to;let had=false;climb.loosen(h=>{const mine=h.st==='stuck'&&L.stepAt(frameAt(m,[h.at.x,h.at.y,h.at.z]))===e.k;had=had||mine;return mine;});if(far<4)shake(had?1:.45);}
  }
  const look=new THREE.Vector3(),way=new THREE.Vector3();let eye=null;
  function update(dt){
    room.update(dt);if(level.body&&level.body.S.wait)return;
    for(const L of ladders){L.H.turn();if(!L.H.on())continue;seats(L);L.step(dt,on(L));for(const e of L.events.splice(0))heard(L,e);
      // Mended where nobody looks.
      const again=L.entry.again??o.again??0;if(again>0)for(const q of L.steps)if(q.st==='gone'&&q.t>again){const a=L.back(L.world([0,L.rung(q.k),0]));look.set(...a);const far=hypot(a[0]-p.x,a[1]-p.y-1,a[2]-p.z);let seen=true;if(eye){eye.getWorldDirection(way);look.sub(eye.position).normalize();seen=look.dot(way)>.35;}if(far>R.NEAR||!seen&&far>4)L.mend(q.k);}}
    if(sound)sound.step(dt);
  }
  function key(code){if(o.key&&code===o.key||code==='Minus')for(const L of ladders)L.mend();return room.key(code);}
  let then=performance.now();
  function view(camera){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;eye=camera;room.view(camera);light.tick('ladders',dt);light.step();art.draw(camera);}
  return Object.assign(Object.create(room),{update,key,view,ladders,halt(){room.halt();if(sound)sound.halt();}});
}
if(typeof module!=='undefined')module.exports={ladderRules,siegeLadder,siegeLadders};
