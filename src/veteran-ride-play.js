'use strict';
// THE RIDE, as it goes (its numbers: veteran-ride-rules.js): rideWorld: him on his way, the waves of his steps, prints, rocks that fall from him (no drawing, runs in Node); ridePlay: you on foot, the horse called, ridden, jumped with, lost and found again, the leap onto his foot.
// o (rideWorld): {sink(m, u): how deep his foot has pressed the ground down (his units), tell(what, d): 'step' {x, z, d, left}, 'heel', 'rock' (one breaks loose), 'hit' {x, z, size, d}}.
function rideWorld(o){
  const R=rideWay,{sin,cos,min,max,abs,hypot,exp,floor,sqrt,PI}=Math,{cl,ease}=R,tell=o.tell||(()=>{}),W=giantWalk;let sd=o.seed||31;const rnd=()=>((sd=Math.imul(1664525,sd)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  const FALL=30,S={u:R.FIRST,s:0,rate:1,pose:null,prints:[],waves:[],rocks:[],clock:0,lamp:{x:0,y:0,z:0},lampOn:0,stands:0,feet:[],steps:0,near:9999,best:0,next:3,shade:1,astray:0};
  const own=u=>W.pose(u,s=>{const [x,z,a]=R.his(s*10);return [x/10,z/10,a];}),sink=o.sink||((m,u)=>{const n=2*floor(u/6+(m>0?0:.5))-(m>0?0:1),k=(u-n*3)/6;return R.SINKS*ease(0,.27,k)*(1-ease(W.STANCE,W.STANCE+.055,k));});
  // A place on a part of him (his units, from its joint), over this plain.
  function on(part,q,deep=0){const p=S.pose.at[part],w=W.spin(p.slice(3),q),[x,z,a]=R.way(S.s),u=(p[0]+w[0])*R.own,e=(p[2]+w[2])*R.own;return {x:x+u*cos(a)+e*sin(a),y:(p[1]+w[1]-deep)*R.own,z:z-u*sin(a)+e*cos(a)};}
  const ground=(x,z)=>R.ground(x,z,S.prints,S.waves),land=(x,z)=>R.land(x,z,S.prints);
  function stand(){
    S.s=R.gone(S.u);S.pose=own(S.u);const d=sink(-1,S.u),l=on('footR',R.LAMP,d);S.lamp.x=l.x;S.lamp.y=l.y;S.lamp.z=l.z;
    // His feet on the ground: {x, z, a, left, lands: s until it comes down (less than 0: it stands), lifts}.
    const c=R.PACE*max(.2,S.rate);S.feet=[0,1].map(i=>{const j0=floor(S.u/3),j=(j0%2+2)%2===i?j0:j0-1,k=S.u-j*3,up=k>W.STANCE*6,q=R.step(up?j+2:j);return {...q,up,lands:up?(q.u-S.u)/c:-k/c,lifts:up?-1:(W.STANCE*6-k)/c,flat:!up&&k<W.LIFT*6};});S.stands=S.feet[1].up?0:max(0,(W.LIFT*6+.25-(S.u-S.feet[1].u))/c);
  }
  // From the beginning, or from where one begins again: he is at s of his way (the next whole step), with all he has trodden there.
  function put(s,x=R.BEGIN.x,z=R.BEGIN.z){
    let u=R.FIRST;if(s>R.FROM+1)u=R.FIRST+3*max(0,Math.round((s-R.START)/R.LENGTH()-.23));S.u=u;S.rate=1;S.waves.length=S.rocks.length=0;S.prints=R.OLD.map(q=>({...q}));const j=floor(u/3);for(let i=max(-3,j-7);i<=j;i++){const q=R.step(i);S.prints.push({x:q.x,z:q.z,a:q.a,deep:R.FRESH,j:i});}stand();S.next=4;
    // The waves of the steps he has just done are on their way already (not one that is upon you, at x, z, within 5 s): the first one comes some seconds after one has sat down, not after half a minute.
    for(let i=j-2;i<=j;i++){const q=R.step(i),t=(u-q.u-R.BLOW)/R.PACE,r=40+R.QUICK*t;const X=q.x+sin(q.a)*R.SOLE.mid,Z=q.z+cos(q.a)*R.SOLE.mid,d=hypot(X-x,Z-z)-r;if(t>0&&r<R.FAR&&(d<0||d>R.QUICK*5))S.waves.push({x:X,z:Z,r,k:1,past:d<0});}
  }
  function step(dt,p){
    S.clock+=dt;const x=p.x,z=p.z,d=hypot(S.feet[0].x-x,S.feet[0].z-z),e=hypot(S.feet[1].x-x,S.feet[1].z-z);S.near=min(d,e);S.best=max(S.best,min(z,R.STRAIGHT+900));
    // His pace: he knows nothing of you: but the farther behind you are, the heavier he goes; and as you come up to him he treads slowly: at a gallop one gets past him.
    // Who rides away from him: for how long (s): one is told (veteran-part-ride.js: line).
    {const w=R.way(S.s),e=hypot(w[0]-x,w[1]-z)||1;S.astray=p.rides&&p.v>8&&S.near>600&&((w[0]-x)*sin(p.yaw)+(w[1]-z)*cos(p.yaw))/e<-.1?min(4,S.astray+dt):max(0,S.astray-dt*3);}
    const far=R.pace(S.s,z),want=p.rides&&S.near<1600?R.meet(S.u,p,p.v,far):far;S.rate+=(want-S.rate)*(1-exp(-dt*.9));const was=S.u;S.u+=R.PACE*S.rate*dt;
    for(let j=floor(was/3)-1;j<=floor(S.u/3);j++){const at=j*3;
      if(was<at&&S.u>=at){const q=R.step(j);tell('heel',{...q,d:hypot(q.x-x,q.z-z)});S.prints.push({x:q.x,z:q.z,a:q.a,deep:.1,j});if(S.prints.length>R.OLD.length+14)S.prints.splice(R.OLD.length,1);}
      if(was<at+R.BLOW&&S.u>=at+R.BLOW){const q=R.step(j),s=sin(q.a),c=cos(q.a),X=q.x+s*R.SOLE.mid,Z=q.z+c*R.SOLE.mid;S.steps++;S.waves.push({x:X,z:Z,r:40,k:1,past:false});if(S.waves.length>R.WAVES)S.waves.shift();tell('step',{x:X,z:Z,left:q.left,a:q.a,d:hypot(X-x,Z-z)});}}
    for(const q of S.prints)if(q.deep<R.FRESH&&q.j!==undefined)q.deep=min(R.FRESH,q.deep+dt*4);
    for(const q of S.waves){q.r+=R.QUICK*dt;}while(S.waves.length&&S.waves[0].r>R.FAR)S.waves.shift();
    stand();
    // Rocks break loose from him as he goes, when one is near.
    if(p.rides&&S.near<470&&(S.next-=dt)<0){S.next=A(3,5.5);const T=2.5,v=p.v||0,a=p.yaw||0,q=(rnd()<.5?-1:1)*A(6.5,24),f=v*T+A(-6,34),tx=x+sin(a)*f+cos(a)*q,tz=z+cos(a)*f-sin(a)*q;
      if(S.feet.every(f=>R.sole(f,tx,tz)>1.12)&&R.land(tx,tz,S.prints)>R.WATER+.3){const c=on('pelvis',[A(-90,90),A(-60,120),-40]),y1=land(tx,tz);S.rocks.push({x:c.x,y:max(170,c.y*.5),z:c.z,x0:c.x,y0:max(170,c.y*.5),z0:c.z,tx,tz,ty:y1,t:0,T,size:A(1.9,4.2),a:A(0,6),b:A(0,6),w:A(1,3),shade:0,lies:0});if(S.rocks.length>9)S.rocks.shift();tell('rock',{d:hypot(tx-x,tz-z),x:tx,z:tz});}}
    for(const r of S.rocks){if(r.lies>0){r.lies+=dt;r.y=land(r.x,r.z)+r.size*.32;continue;}r.t+=dt;const k=min(1,r.t/r.T);r.x=r.x0+(r.tx-r.x0)*k;r.z=r.z0+(r.tz-r.z0)*k;r.y=r.y0+(r.ty+r.size*.3-r.y0)*k*k;r.a+=r.w*dt;r.b+=r.w*.7*dt;r.shade=.75*ease(.1,.95,k);
      if(k>=1){r.lies=1e-3;r.shade=0;tell('hit',{x:r.x,z:r.z,size:r.size,d:hypot(r.x-x,r.z-z)});}}
  }
  put(R.FROM);
  return Object.assign(S,{step,put,stand,on,ground,land,own,sink});
}

// ---------- in play ----------
// On top of a room that climbs (climbRoom). o: {W: rideWorld, look: rideLook's (or null: tests), say(sound, ..), art: windHorse or null, keys(): tests, on(what)}.
function ridePlay(scene,p,fight,level,room,o){
  const R=rideWay,H=rideHorse,O=horseRules,{sin,cos,min,max,hypot,exp,abs,atan2,PI}=Math,{cl,ease}=R,W=o.W,say=o.say||(()=>{}),told=(e,d)=>{if(o.on)o.on(e,d);},the=()=>typeof game!=='undefined'?game:null,climb=room.climb,look=o.look,art=o.art;
  // st: 'none', 'comes', 'waits', 'runs' (without you), 'goes'; on: you ride; t: s of that; born: how much of it is there. mount: how you came up. thrown: s since it lost you. lift: how far you stand up in the stirrups (0..1).
  const S={st:'none',on:false,t:0,born:0,mount:null,side:1,asked:true,thrown:0,lift:0,duck:0,low:[0,0],calls:0,jumps:0,cleared:0,tripped:0,stuck:0,say:'',talks:0,wide:0,want:0,leap:null,beat:0,nod:0,tilt:0},h=H.horse();
  const top=(x,z)=>{const y=W.ground(x,z);let t=y;for(const q of level.stonesAt(x,z)||[]){const e=q.y+q.s*level.KINDS[q.k].box.y1*.8;if(e-y>1.05)continue;const d=hypot(x-q.x,z-q.z);if(d<q.reach)t=max(t,y+(e-y)*(1-(d/q.reach)**2));}return t;};
  const onDeck=(x,z)=>{const d=R.deck(x,z);return d!==null&&h.y>d-1.3?d:null;};
  // What it goes on, what it cannot go over: stones, his feet while they stand, the piers.
  const G={water:R.WATER,ground:(x,z)=>{const d=onDeck(x,z);return d===null?W.ground(x,z):d;},top:(x,z)=>onDeck(x,z)??top(x,z),
    clear(x,z){
      let d=2.9;const y=W.ground(x,z);for(const q of level.stonesAt(x,z)||[]){const e=q.y+q.s*level.KINDS[q.k].box.y1*.8;if(e-y<=1.05||h.y>e-.2)continue;d=min(d,hypot(x-q.x,z-q.z)-q.reach*.80);}
      for(const r of W.rocks)if(r.lies>0&&h.y<r.y+r.size*.5)d=min(d,hypot(x-r.x,z-r.z)-r.size*.95);
      for(const f of W.feet)if(!f.up&&abs(x-f.x)<230&&abs(z-f.z)<230)d=min(d,(R.sole(f,x,z)-1)*50);// (never more than the lists around tell of: 3 m)
      return d;}};
  const talk=(s,t=2.6)=>{S.say=s;S.talks=t;},held=()=>!!(climb&&climb.active),grounded=()=>p.ground&&!held();
  const at=()=>({x:h.x,y:h.y,z:h.z,yaw:h.yaw,v:h.v,rate:h.rate,lean:h.lean});
  // (Its hoofs feel for the ground; in the air they feel for nothing: they go along under it. A jump: it rises before, comes down before.)
  if(art)art.state.ground=(x,z)=>{if(!h.air)return Math.max(G.ground(x,z),R.WATER-1.2);const f=(x-h.x)*sin(h.yaw)+(z-h.z)*cos(h.yaw);return h.y+cl(h.vy*.045,-.34,.30)*f;};
  const pan=()=>{const x=h.x-p.x,z=h.z-p.z,d=hypot(x,z);return S.on||d<.5?0:(x*cos(p.yaw)-z*sin(p.yaw))/d;},loud=()=>S.on?1:1/(1+max(0,O.off(h,p)-1.5)*.10);

  // ---------- called ----------
  const ok=(x,z,X=x,Z=z)=>{const n=Math.ceil(hypot(X-x,Z-z)/.9);for(let i=0;i<=n;i++)if(G.clear(x+(X-x)*i/(n||1),z+(Z-z)*i/(n||1))<O.WIDE+.4)return false;return W.ground(x,z)>R.WATER-.9;};
  // It comes at a gallop out of the dark, round you, and stands. (far: from so far.)
  function call(far=34){
    if(S.st!=='none'&&S.st!=='goes'){if(S.on)return false;S.st='comes';S.t=0;S.asked=true;say('call',.8,pan());told('call');return true;}
    let best=null;for(const r of [far,far*.7,far*.45,9,5,3])for(const a of [.75,-.75,1.15,-1.15,.35,-.35,1.9,-1.9,2.8]){const b=p.yaw+PI+a,x=p.x+sin(b)*r,z=p.z+cos(b)*r;if(ok(x,z)){best={x,z};break;}}
    if(!best)best={x:p.x+2,z:p.z};
    Object.assign(h,H.horse(best.x,W.ground(best.x,best.z),best.z,atan2(p.x-best.x,p.z-best.z)),{v:12});Object.assign(S,{st:'comes',t:0,born:.001,asked:true,side:1,stuck:0});S.calls++;if(art){art.put(at());art.born=S.born;art.whirl(16);}say('call',1,pan());told('call');return true;
  }
  function reset(){Object.assign(S,{st:'none',on:false,t:0,born:0,mount:null,thrown:0,lift:0,duck:0,leap:null,talks:0,want:0});if(art)art.born=0;say('air',0);}
  // At once in the saddle, at this place, so fast: where one begins again.
  function sitAt(x,z,yaw,v=0){Object.assign(h,H.horse(x,G.ground(x,z),z,yaw),{v});Object.assign(S,{st:'waits',on:true,born:1,mount:null,thrown:0,leap:null,lift:0});if(art){art.put(at());art.born=1;}Object.assign(p,{yaw:yaw+PI,pitch:.05,vx:0,vy:0,vz:0,ground:true,fling:false,ropeFling:false});sit();}

  // ---------- on and off ----------
  const can=()=>!S.on&&!S.leap&&S.born>.7&&p.ground&&!held()&&O.off(h,p)<O.REACH+min(1,h.v*.12)&&abs(p.y-h.y)<2;
  function up(){
    S.mount={x:p.x-h.x,y:p.y-h.y,z:p.z-h.z,yaw:O.turn(h.yaw+PI-p.yaw),k:0};S.on=true;S.st='waits';S.t=0;S.thrown=0;Object.assign(p,{vx:0,vy:0,vz:0,ground:true,fling:false,ropeFling:false,skid:false,sliding:false,run:false,runArmed:false});say('mount',1);told('on');
  }
  // how: 'off' (E), 'thrown'.
  function leave(how){
    S.on=false;S.mount=null;S.st='runs';S.t=0;const s=sin(h.yaw),c=cos(h.yaw),v=h.v;Object.assign(p,{ground:false,grace:0,jumpWait:0,skid:false,sliding:false});
    if(how==='thrown'){Object.assign(p,{vx:s*(6+v*.4),vy:5.5,vz:c*(6+v*.4),fling:true,ropeFling:true});S.thrown=1e-3;S.st='runs';say('thrown',1);told('thrown');return;}
    if(v<3){Object.assign(p,{x:h.x+c*1.1,z:h.z-s*1.1,vx:0,vy:0,vz:0});p.y=max(p.y-.4,W.ground(p.x,p.z));p.ground=true;S.st='waits';h.v=0;}else Object.assign(p,{vx:s*v*.8+c*2.6,vy:3.4,vz:c*v*.8-s*2.6,fling:true,ropeFling:true});
    say('mount',.7);told('off');
  }
  function sit(){p.x=h.x-sin(h.yaw)*.12;p.z=h.z-cos(h.yaw)*.12;p.y=h.y+O.SEAT;p.vx=p.vy=p.vz=0;p.ground=true;p.fling=p.ropeFling=false;p.landed=0;}

  // ---------- the leap ----------
  // may: s his foot still stands and one is near enough to its light, else 0.
  const may=()=>S.on&&!S.mount&&R.may(h,W.lamp,W.stands)?W.stands:0;
  // Where it ends, for the eyes: before the wall at his first camp as it is now (he moves meanwhile): {x, y, z, back, q: how one looks there (THREE.Quaternion)}. o.arrive: veteran-part-ride.js; without it: at the light, coming from his right.
  const EYE=1.68,goal=()=>{const e=o.arrive&&o.arrive();if(e)return e;const a=R.way(W.s)[2],L=W.lamp;return {x:L.x,y:L.y,z:L.z,back:[-cos(a),0,sin(a)],q:null};};let saw=null;
  function leap(){
    const c=saw||{x:p.x,y:p.y+EYE,z:p.z},v=max(20,h.v);S.on=false;S.mount=null;S.st='goes';S.t=0;S.leap={t:0,T:R.leapT(c,W.lamp),a:{...c},v:[sin(h.yaw)*v,8,cos(h.yaw)*v],to:goal(),k:0};Object.assign(p,{ground:false,grace:0,vx:0,vy:0,vz:0,fling:true,ropeFling:true});if(art)art.whirl(40);say('leap',1);told('leap');
  }
  function flies(dt){
    const q=S.leap,e=q.to=goal();q.t+=dt;q.k=min(1,q.t/q.T);const w=R.flight(q.k,q.a,q.v,q.T,e),y=w[1]-EYE;p.vx=(w[0]-p.x)/dt;p.vy=(y-p.y)/dt;p.vz=(w[2]-p.z)/dt;p.x=w[0];p.y=y;p.z=w[2];p.ground=false;
    const x=e.x-w[0],z=e.z-w[2],far=hypot(x,z);if(far>2){p.yaw+=O.turn(atan2(-x,-z)-p.yaw)*(1-exp(-dt*5));p.pitch+=(cl(atan2(e.y-w[1],far),-.6,.9)-p.pitch)*(1-exp(-dt*4));}
    if(q.k>=1){told('there');S.leap=null;}
  }
  // The hands in it: up from the reins, out towards him, then back over the shoulder: the blow itself is the climb's (veteran-part-ride.js: strike).
  let raised=false;
  function hands(){
    const q=S.leap,l=climb&&climb.state&&climb.state.hands;if(!l)return;if(!q){if(raised){raised=false;for(const a of l)Object.assign(a,{st:'free',t:0,down:false,charged:false,hit:-1});}return;}
    raised=true;l.forEach((a,i)=>{const on=q.k>(i?.80:.74);Object.assign(a,{st:on?'wind':'free',t:on?.3:0,down:on,hit:-1,charged:false,out:false});});
  }

  // ---------- each step in the saddle ----------
  let deep=0,splash=0,beatAt=0;
  function riding(dt){
    const k=the()&&the().keys,i=k?{go:+k.has('KeyW')-k.has('KeyS'),turn:+k.has('KeyA')-k.has('KeyD')}:o.keys?o.keys():{go:0,turn:0},was=h.yaw,m=S.mount,far=max(0,W.s-R.lead(h.z)),mild=W.near>900?1+.22*ease(500,1400,far):1;
    const e=H.ride(h,m?{go:i.go>0?1:0,turn:i.turn}:i,dt,G,mild);S.t+=dt;p.yaw+=O.turn(h.yaw-was);sit();
    if(e==='land'){say('land',.5+.5*h.landed);S.duck=max(S.duck,.75*h.landed);earth(9,1.1);told('land');}else if(e==='blown'){say('breath',1);talk('Out of breath: let it canter',2.4);told('blown');}else if(e==='fresh')say('breath',.6);
    if(h.v>26)told('gallop');
    if(m){const a=m.k;m.k=min(1,m.k+dt/.55);const f=m.k*m.k*(3-2*m.k),d=f-a*a*(3-2*a);p.yaw+=m.yaw*d;p.x+=(h.x+m.x-p.x)*(1-f);p.z+=(h.z+m.z-p.z)*(1-f);p.y+=(h.y+m.y-p.y)*(1-f)+.35*sin(PI*f);if(m.k>=1)S.mount=null;}
    p.run=p.runArmed=false;
    // Water.
    const w=h.air?0:h.wet;if(w>.12&&deep<=.12){say('splash',min(1,.35+h.v/30));spray(16);}deep=w;if(w>.12&&h.v>3&&(splash-=dt)<0){splash=.09;spray(3);}
    // A wave of his steps goes by under it: in the air it is nothing; on the ground it stumbles.
    for(const q of W.waves){const r=hypot(h.x-q.x,h.z-q.z);if(q.past||q.r<r-2)continue;q.past=true;const a=q.k*R.high(r);if(a<.16)continue;const over=h.y-W.land(h.x,h.z);
      if(h.air>0&&over>H.CLEARS*.8||h.air>0&&h.air<.2){S.cleared++;h.breath=min(1,h.breath+.16);told('cleared',a);say('cleared',.7);}
      else{const hard=cl((a-.1)*.75,.12,.95)*(h.v>H.CANTER?1:.45);H.trip(h,hard);S.tripped++;S.duck=max(S.duck,.5+hard*.7);S.tilt=(S.tripped%2?1:-1)*hard;say('trip',.4+.6*hard);earth(6,1);told('trip',hard);}}
    // Rocks from above; and his foot.
    for(const r of W.rocks)if(r.lies>0&&r.lies<.05&&hypot(r.x-h.x,r.z-h.z)<r.size+1.9&&h.air<.3){leave('thrown');return;}
    // Beside his light, as his foot stands: one stands up.
    const q=may();S.lift+=((q||W.near<330&&hypot(h.x-W.lamp.x,h.z-W.lamp.z)<95&&!W.feet[1].up?1:0)-S.lift)*(1-exp(-dt*3.2));
  }
  // Earth, water that its hoofs throw up.
  const some=(n,f)=>{if(look)for(let j=0;j<n;j++)look.puff(f(Math.random(),Math.random(),Math.random()));};
  function earth(n,k){const s=sin(h.yaw),c=cos(h.yaw);if(!(h.wet>.1))some(n,(a,b,d)=>({x:h.x+(a-.5)*1.4-s*(b*1.2),y:h.y+.15,z:h.z+(b-.5)*1.4-c*(a*1.2),vx:s*h.v*.35+(a-.5)*5,vy:1+2.4*d,vz:c*h.v*.35+(b-.5)*5,size:.35+.5*d,grow:1.6,life:.7+.7*a,k:.42*k}));}
  // The crest of a wave, as it comes: earth jumps out of the grass, some way to both sides of where it will meet you.
  let crest=0;
  function crests(dt){
    if(!look)return;crest+=dt;if(crest<.05)return;const n=Math.floor(crest/.05);crest=0;const X=S.on?h.x:p.x,Z=S.on?h.z:p.z;
    for(const q of W.waves){const x=X-q.x,z=Z-q.z,r=hypot(x,z),d=r-q.r;if(d<-25||d>330)continue;const k=q.k*R.high(r)/2.5,a=atan2(x,z),wide=(40+d*.55)/max(60,q.r);if(k<.05)continue;
      some(n*5,(e,f,g)=>{const b=a+(e-.5)*2*wide,X1=q.x+sin(b)*q.r,Z1=q.z+cos(b)*q.r,y=W.land(X1,Z1);return {x:X1,y:y+.2,z:Z1,vx:sin(b)*(9+14*f),vy:2.5+5*g,vz:cos(b)*(9+14*f),size:.9+1.6*f+max(0,d)*.018,grow:3.6,life:y<R.WATER?.01:.9+.8*g,drag:1.1,k:.24+.50*min(1,k*1.6),kind:g<.3?2:0};});}
  }
  function spray(n){const s=sin(h.yaw),c=cos(h.yaw);some(n,(a,b,d)=>({x:h.x+s*(a*1.6)+c*(b-.5)*1.5,y:R.WATER+.1,z:h.z+c*(a*1.6)-s*(b-.5)*1.5,vx:s*h.v*.55+c*(b-.5)*7,vy:2+4.5*d*min(1,h.v/18),vz:c*h.v*.55-s*(b-.5)*7,size:.18+.3*a,grow:.9,life:.5+.4*d,fall:12,drag:.6,kind:1,k:.75}));}

  // ---------- keys ----------
  function key(code){
    if(S.leap)return 'eat';
    if(code==='Digit4'){if(S.on)return 'eat';if(!grounded()){talk('It needs ground under its hoofs');return 'eat';}call();return 'eat';}
    if(S.on){
      if(code==='Space'){if(S.mount)return 'eat';if(may()){leap();return 'eat';}if(H.jump(h)){S.jumps++;S.duck=-.5;say('jump',1);told('jump');}return 'eat';}
      if(code==='KeyE'){if(!S.mount&&!h.air)leave('off');return 'eat';}
      if(code==='ShiftLeft'||code==='ShiftRight'){if(H.spur(h)){say('burst',1);told('burst');if(art)art.whirl(6);}else if(h.blown)talk('Out of breath',1.1);return 'eat';}
      if(/^(ControlLeft|KeyC|KeyF|KeyR|KeyX|KeyB|Digit1|Item:.*)$/.test(code))return 'eat';
    }else if(code==='KeyE'){if(can()){up();return 'eat';}if(S.st!=='none')S.want=1.2;}
    return room.key(code);
  }

  // ---------- each step ----------
  const body=dt=>{if(S.leap||S.on){fight.trigger(false);return true;}return room.body(dt);};
  function hold(dt){if(S.leap)flies(dt);else if(S.on)riding(dt);else room.hold(dt);}
  function update(dt){
    if(S.talks>0)S.talks-=dt;if(S.want>0){S.want-=dt;if(can()){S.want=0;up();}}
    if(!S.on&&S.st!=='none'){
      S.t+=dt;const d=O.off(h,p);
      if(S.st==='comes'){S.born=min(1,S.born+dt/.8);const v=hypot(p.vx,p.vz),s=sin(p.yaw),c=cos(p.yaw),q=v>3?O.beside(p,1):{x:p.x-s*2.1+c*.5,z:p.z-c*2.1-s*.5,vx:0,vz:0};q.y=0;
        if(O.seek(h,q,dt,Gs,d>60?42:d>12?24:max(5,d*1.5))||S.t>8){S.st='waits';S.t=0;if(S.calls<2)say('neigh',.8,pan());}
        S.stuck=S.born>.9&&d>O.REACH&&h.v<.4?S.stuck+dt:0;if(S.stuck>.6){S.stuck=0;Object.assign(h,H.horse(p.x+cos(p.yaw)*1.7,W.ground(p.x,p.z),p.z-sin(p.yaw)*1.7,p.yaw+PI));S.born=.2;if(art)art.whirl(12);}}
      else if(S.st==='waits'){H.ride(h,{go:h.v>.3?-1:0,turn:0},dt,G);if(h.v<2.1&&h.v>0)h.v=max(0,h.v-dt*4);if(d>9&&grounded())S.st='comes',S.t=0;}
      // It has lost you: it runs on, turns, and comes back by itself.
      else if(S.st==='runs'){H.ride(h,{go:h.v>9?-1:0,turn:.6},dt,G);if(S.t>1.3){S.st='comes';S.t=0;}}
      else if(S.st==='goes'){S.born=max(0,S.born-dt/1.1);H.ride(h,{go:0,turn:0},dt,G);if(!S.born)S.st='none';}
    }else if(S.on)S.born=min(1,S.born+dt/.4);
    crests(dt);room.update(dt);
  }
  // (horse-ride.js's own legs, for when it goes by itself.)
  const Gs={ground:(x,z)=>max(G.ground(x,z),R.WATER-1.15),clear:G.clear,top:G.top};

  // ---------- each picture ----------
  let then=performance.now(),el=null,drawn='';const FOV=70,page=typeof document!=='undefined'&&o.page!==false;
  if(page){const css=document.createElement('style');css.textContent=`#horseSay{position:fixed;left:50%;top:56%;transform:translateX(round(-50%,1px));white-space:nowrap;pointer-events:none;padding:calc(var(--u,2px)*3) calc(var(--u,2px)*9);background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;color:#f6ead6}
#horseSay:empty,body:not(.play) #horseSay,body.reading #horseSay{display:none}
#horseSay kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}`;document.head.appendChild(css);el=document.createElement('div');el.id='horseSay';document.body.appendChild(el);
    if(typeof screenHud!=='undefined')screenHud.item('horse',()=>({hand:S.on,load:h.breath<.995&&S.st!=='none'?max(.02,h.breath):0,stands:!S.on&&S.st!=='none'}));}
  const lines=art?horseAir(scene,level.look):null;let snort=4,eyeY=0;
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;hands();room.view(camera);
    const q=S.talks>0?S.say:can()?'<kbd>E</kbd> get on':may()?'<kbd>Space</kbd> leap!':'';if(el&&q!==drawn)el.innerHTML=drawn=q;
    const run=S.on?min(1,h.v/H.GALLOP):0,rush=S.on?cl((h.v-H.GALLOP)/(H.BURST-H.GALLOP),0,1):0;S.duck+=(0-S.duck)*(1-exp(-dt*5.5));S.tilt+=(0-S.tilt)*(1-exp(-dt*4));
    if(art){
      art.born=S.born;if(art.group.visible||S.born>0){
        art.near=S.on?.55:0;art.step(max(1e-4,dt),at());const s=art.state;
        if(S.born>.5&&!h.air)for(const b of s.beats){const v=(.30+.70*b.force)*loud(),x=pan()+(b.left?-.14:.14);say(onDeck(b.at[0],b.at[2])!==null?'clop':h.wet>.12?'wade':'hoof',v,x,b.hind);if(h.v>14&&Math.random()<h.v/45)earth(h.v>40?2:1,.7);}
        if((snort-=dt)<0){snort=h.v>14?2.4:5+4*((S.t*7.3)%1);if(S.born>=1&&S.st!=='goes')say('breath',(h.v>14?.42+.4*(1-h.breath):.4)*loud(),pan());}
      }
    }
    if(S.on&&!S.leap){
      // Its back carries you: the gallop throws you up and lets you down, its head goes before you, you lean over its neck, the faster the lower; before a stumble's shock you go down with it.
      const a=art?art.state:null,back=art?(art.seat.eye.y-h.y-O.SEAT-1.68):0;S.beat+=(back-S.beat)*(1-exp(-dt*34));const f=a?a.phase*2*PI:0,g=run*run*(h.air?0:1);
      S.nod+=(g*(.014*sin(f+.6)+.006*sin(2*f))-S.nod)*(1-exp(-dt*22));
      const low=.16*run+.10*rush-.42*S.lift,s=sin(h.yaw),c=cos(h.yaw),fore=.10+.16*run+.12*rush;eyeY+=((h.air?.05:0)-eyeY)*(1-exp(-dt*8));
      camera.position.x+=s*(fore+.05*g*sin(f+1.9));camera.position.z+=c*(fore+.05*g*sin(f+1.9));camera.position.y+=S.beat*1.25-low-.30*S.duck+eyeY;
      camera.rotation.x+=S.nod-.075*S.duck+cl(h.vy*.0052,-.05,.05)*(h.air?1:0);camera.rotation.z+=h.lean*.42+.05*S.tilt+g*.005*sin(f);
    }
    const to=S.on?13*run*run+9*rush-3*S.lift:S.leap&&S.leap.k<.5?8:0;S.wide+=(to-S.wide)*(1-exp(-dt*(S.on?2.2:4)));const f=S.wide<.02&&!to?FOV:FOV+S.wide;if(abs(camera.fov-f)>1e-3){camera.fov=f;camera.updateProjectionMatrix();}
    if(room.arms)for(const a of room.arms.arms){const q=S.low[a.i]+=((S.on&&!(S.lift>.5&&may())?1:0)-S.low[a.i])*(1-exp(-dt*(S.on?8:16)));a.root.position.y=q<.01?0:-.75*q;}
    if(S.leap){const q=S.leap,e=q.to,w=R.flight(q.k,q.a,q.v,q.T,e),r=ease(.10,.42,q.k)*(1-ease(.62,.80,q.k));camera.position.set(...w);if(e.q)camera.quaternion.slerp(e.q,ease(.42,.93,q.k));if(room.arms)for(const a of room.arms.arms){a.root.position.z=-.17*r;a.root.position.y+=.10*r;}}
    else if(room.arms)for(const a of room.arms.arms)a.root.position.z=0;
    saw={x:camera.position.x,y:camera.position.y,z:camera.position.z};
    if(lines)lines.view(camera,dt,S.on?h.v:hypot(p.vx,p.vy,p.vz),S.on?[sin(h.yaw),h.vy/max(1,h.v),cos(h.yaw)]:null);
    say('air',S.on?.08*min(1,h.v/8)+.62*run*run+.30*rush:S.leap?.8:0,run*.5+rush*.5);
  }
  const horse={state:S,h,G,call,reset,sitAt,leave,leap,may,talk,get can(){return can();},get rides(){return S.on;}};
  return Object.assign(Object.create(room),{horse,key,body,hold,update,view,mouse:(b,down)=>S.on||S.leap?(room.mouse(b,false),true):room.mouse(b,down),halt(){room.halt();say('air',0);}});
}
if(typeof module!=='undefined')module.exports={rideWorld,ridePlay};
