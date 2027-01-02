'use strict';
// THE GIANT, FULL SIZE (?level=full): the whole stone giant of docs/concepts/stone-giant, 10,000 m high, walking over his plain, to be climbed on his real rock from the grass to the top of his head.
// fullLevel: the level; fullBody: where you are on him and what is near you (no drawing, runs in Node); fullPlay: the play; fullScene: the picture.
// Everything of you is told in the frame of the part of him you are on (shin, thigh ..): its axes, and an origin near you that comes along (rules.js: shift). The rest of him, the plain and the sky move round you.
// These files are loaded for this level only (index.html: data-only).

// ==================== where you are ====================
// o: {parts: his parts' names, index (skin.js), walk: giantSized(10), earth: prints(..), home, build, show, hide, metal: metal.js, or none}. p: your body (game.js).
function fullBody(p,o){
  const R=fullRules,{min,max,abs,hypot,exp,floor}=Math,V3=THREE.Vector3,M4=THREE.Matrix4,Q4=THREE.Quaternion,part=n=>o.parts.indexOf(n);
  // HAND: twin [n, m]: part n is part m under another name: the same rock, told in axes that are turned. bone: whose rock that is; who: under which name one knows it now.
  const twin=o.twin||[-9,-9],bone=n=>n===twin[0]?twin[1]:n,who=n=>twin.includes(n)&&twin.includes(S.here)?S.here:n;
  const near=giantNear({index:o.index,names:o.parts,home:o.home,build:o.build,show:o.show,hide:o.hide,limbs:(n,...a)=>giantRoots.limbs(o.parts[n],...a),root:(n,q,r)=>giantRoots.near(o.parts[n],q,r)||!!o.metal&&o.metal.near(n,q,r),metal:o.metal&&o.metal.at,wall:o.wall});
  // here: the part you are on, -1: the plain. at: the origin, in that part's metres. walk: rules.js. want: he shall walk (your key). seam: another part of him is near: he stands. wait: the rock round you is not there yet.
  const S={here:-1,at:new V3(),walk:{u:R.DOWN,rate:0,go:false,to:null},want:true,seam:false,wait:true,roll:0,off:new V3(),on:0,air:0,other:0,moved:0,turns:0,list:[],along:0,base:0,low:true,free:false,always:false,calm:false,quiet:false/* CALM */};
  let pose=null,poseAt=NaN;const P=new Map(),scale=o.walk.size;
  // A part as he stands now: part metres -> his own place on the plain (metres; he goes along z). (As scene.js: the ground gives way under a foot, and his shin gets longer for it.)
  function put1(q,n,u){
    const a=q.at[o.parts[n]],m=new M4().compose(new V3(a[0]*scale,a[1]*scale,a[2]*scale),new Q4(a[3],a[4],a[5],a[6]),new V3(1,1,1)),l=/^(shin|foot|toes)([LR])$/.exec(o.parts[n]);
    if(l){const d=o.earth.sink(l[2]==='L'?1:-1,u/o.walk.slow);if(l[1]==='shin')m.elements[5]+=d/giantWalk.SIZE.shin;else m.elements[13]-=d*scale;}return m;
  }
  // (The plain stays where it is while he goes on: base: how far he had come as you got onto it.)
  const rigid=(n,u=S.walk.u)=>n<0?new M4().makeTranslation(0,0,S.base-now().s):put1(u===S.walk.u?now():o.walk.pose(u/o.walk.slow),n,u);
  const now=()=>{if(poseAt!==S.walk.u){pose=o.walk.pose(S.walk.u/o.walk.slow);poseAt=S.walk.u;S.along=((pose.s%65536)+65536)%65536;P.clear();if(S.here>=0)S.base=pose.s;pressed();}return pose;};   // along: how far he has come (his land repeats after 65,536 m: scene.js, TILE)
  const stand=n=>{now();let m=P.get(n);if(!m)P.set(n,m=rigid(n));return m;};
  // Frame -> his place on the plain.
  const out=new M4(),frame=()=>S.own?out.copy(S.own):/* HAND: a frame of its own, upright, while the rock turns under one (veteran-hand-level.js) */out.copy(stand(S.here)).multiply(new M4().makeTranslation(S.at.x,S.at.y,S.at.z));
  const mid=new V3(),middle=()=>mid.set(p.x,p.y+.9,p.z),t1=new V3(),e=new M4();

  // ---------- the parts near you ----------
  // RIM: parts so near have rock round you (m); SEAM: with another part that near he stands; EARLY: and as long as you are not that high yet: you have just got on.
  const RIM=94,STAY=26,SEAM=150,EARLY=90;let look=0;
  function neighbours(){
    const f=frame(),was=S.list;S.list=[];S.seam=false;t1.copy(middle()).applyMatrix4(f);const w=t1.clone(),q=new V3();
    for(let n=0;n<o.parts.length;n++){if(n===twin[0])continue;/* HAND */q.copy(w).applyMatrix4(e.copy(stand(n)).invert());/* (A part that is near you stays so until it is clearly farther: as he moves it comes and goes at the rim, and each time all its fine rock was thrown away at once and made anew: a hole one saw through him by.) */if(near.close(n,q,was&&was.includes(n)?RIM+STAY:RIM))S.list.push(n);if(n!==bone(S.here)/* HAND */&&S.here>=0&&near.close(n,q,SEAM))S.seam=true;}
    S.low=w.y<80;
  }
  const g=new Float64Array(16);
  // The plain with his footprints (prints.js), read once for every 4 m where you are, uneven in between. x, z: his place on the plain.
  const soil=new Map(),TILE=64,BIT=4,W=TILE/BIT+1,slope=[0,0];
  // (What he has just trodden down near you is read again.)
  let fresh=0;const pressed=()=>{if(S.here>=0||S.wait){soil.clear();return;}for(const n of [0,-1]){const q=R.footfall(S.walk.u,n);if(q.lands<0&&q.lands>-12&&hypot(q.x-S.at.x-p.x,q.z-S.at.z-p.z+S.base-pose.s)<600&&abs(S.walk.u-fresh)>.03){fresh=S.walk.u;soil.clear();}}};
  function land(x,z){
    z+=now().s-S.base;const i=floor(x/TILE),j=floor(z/TILE),k=i*65536+j;let t=soil.get(k);
    if(!t){if(soil.size>60)soil.clear();soil.set(k,t=new Float32Array(W*W));for(let b=0;b<W;b++)for(let a=0;a<W;a++)t[b*W+a]=o.earth.at(i*TILE+a*BIT,j*TILE+b*BIT+S.along+S.base-pose.s).y;}
    const a=(x-i*TILE)/BIT,b=(z-j*TILE)/BIT,p=min(W-2,a|0),q=min(W-2,b|0),u=a-p,v=b-q,c=q*W+p,A=t[c],B=t[c+1],C=t[c+W],D=t[c+W+1];slope[0]=((B-A)*(1-v)+(D-C)*v)/BIT;slope[1]=((C-A)*(1-u)+(D-B)*u)/BIT;
    return (A*(1-u)+B*u)*(1-v)+(C*(1-u)+D*u)*v+.16*Math.sin(x*.21+.5)*Math.sin(z*.17)+.05*Math.sin(x*.9+z*.6);
  }
  near.S.ground=(x,y,z)=>{if(!S.low)return 16;const h=g[1]*x+g[5]*y+g[9]*z+g[13]-land(g[0]*x+g[4]*y+g[8]*z+g[12],g[2]*x+g[6]*y+g[10]*z+g[14]);return h/Math.sqrt(1+slope[0]*slope[0]+slope[1]*slope[1]);};
  // HAND: what is hung on that rock by its second name is as solid, and is seen: its place, and how one gets from its metres to those of the first name.
  function names(f){if(!S.list.includes(twin[1])){near.S.names=null;return;}const at=new M4().copy(stand(twin[0])).invert().multiply(f);near.S.names=new Map([[twin[0],{part:twin[0],at,back:at.clone().invert(),e:at.elements,real:near.parts.get(twin[1]),turn:new M4().copy(stand(twin[1])).invert().multiply(stand(twin[0])).elements}]]);}
  function place(){const f=frame();g.set(f.elements);near.place(S.list.map(n=>[n,new M4().copy(stand(n)).invert().multiply(f)]));names(f);}

  // ---------- another frame ----------
  // Everything of yours is told in the new one. moves: what else keeps places: f(matrix old -> new, up: how much the frame's own height changes).
  const moves=[];
  function turn(m,here,at){
    const a=m.elements,c=R.spot(a,[p.x,p.y+.9,p.z]),v=R.way(a,[p.vx,p.vy,p.vz]),eye=R.spot(a,[p.x,p.y+(p.eye||1.68),p.z]),w=R.view(a,p.yaw,p.pitch,S.roll),y=p.y;
    [p.x,p.y,p.z]=[c[0],c[1]-.9,c[2]];[p.vx,p.vy,p.vz]=v;p.yaw=w.yaw;p.pitch=max(-1.54,min(1.54,w.pitch));S.roll=w.roll;
    const f=R.way(a,S.off.toArray());S.off.set(eye[0]-p.x+f[0],eye[1]-p.y-(p.eye||1.68)+f[1],eye[2]-p.z+f[2]);
    if(here<0&&S.here>=0){S.base=now().s;S.free=false;P.delete(-1);soil.clear();}S.own=null;S.here=here;near.S.on=bone(here);/* HAND */S.at.copy(at);J.base+=p.y-y;if(J.fly){const f=J.fly,q=R.spot(a,[f.x,y+.9,f.z]);f.base+=p.y-y;f.x=q[0];f.z=q[2];}for(const f of moves)f(a,p.y-y);neighbours();place();
  }
  // The origin comes along.
  function along(){const d=R.shift(p);if(!d)return false;const v=new V3(...d);turn(new M4().makeTranslation(-v.x,-v.y,-v.z),S.here,S.at.clone().add(v));S.moved++;return true;}
  // Over to another part (where he stands still, the two are as one there).
  function over(n){
    if(n===S.here)return;const c=t1.copy(middle()).applyMatrix4(frame()).clone(),to=e.copy(stand(n)).invert().clone(),q=c.applyMatrix4(to),at=new V3(R.GRID*Math.round(q.x/R.GRID),R.GRID*Math.round((q.y-(R.LOW+R.TOP)/2)/R.GRID),R.GRID*Math.round(q.z/R.GRID));
    const m=new M4().makeTranslation(-at.x,-at.y,-at.z).multiply(to).multiply(frame());S.turns++;turn(m,n,at);
  }
  // Put down at a place of a part (part metres), the rock there is asked for; you wait for it.
  function put(n,[x,y,z],yaw=0,pitch=0){
    C3.placed(J,M.S);// (just arrived)
    S.own=null;/* HAND */S.here=n;S.at.set(R.GRID*Math.round(x/R.GRID),R.GRID*Math.round((y-(R.LOW+R.TOP)/2)/R.GRID),R.GRID*Math.round(z/R.GRID));S.roll=0;S.off.set(0,0,0);S.wait=true;S.on=S.air=0;S.free=false;S.base=now().s;P.clear();soil.clear();
    Object.assign(p,{x:x-S.at.x,y:y-S.at.y,z:z-S.at.z,yaw,pitch,vx:0,vy:0,vz:0,ground:true,grace:.1,jumpWait:0,fling:false,ropeFling:false,skid:false,sliding:false,crouch:false,boost:0,kick:0,landed:0});
    neighbours();place();near.S.on=bone(n);/* HAND */near.still();near.update(middle(),24);
  }

  // START: the game stands still (the start card): the rock you wait for is made all the same. ms: so long at most; all: the whole first climb is asked for now, in one go.
  let asked=0;const LINE=400;
  function rest(ms=6,all=false){if(!S.wait)return;const t=performance.now();if(all||t-asked>250){asked=t;if(o.deep)o.deep(99);near.update(middle(),LINE,0);}while(near.left&&near.S.waiting<LINE&&(all||performance.now()-t<ms))near.feed(1);}

  // ---------- each step ----------
  // held: you hang on the wall; bites: the picks in it ({x,y,z}); leg of the part you are on.
  const leg=n=>{const s=n<0?'':o.parts[n];return /^(thigh|shin|foot|toes)/.test(s)?s.slice(-1):/^(pelvis|waist|chest)$/.test(s)?'L':'';};   // (Round his open middle: the left one, for only then the root there reaches the stone below.)
  function step(dt,held,bites){
    // Is the rock there?
    if(S.wait){near.update(middle(),24);if(near.ready(8,0)&&near.ready(30,1)&&(!S.whole||S.whole())/* JOURNEY: a whole climb */&&(!o.painted||o.painted())/* START: and no picture has to wait for a shader any more */){S.wait=false;if(o.deep)o.deep(2);if(!(held&&bites.length)){const y=o.space().floorAt(p.x,p.z,p.y+.8,.8);if(y>p.y-6&&(held||p.ground||y>p.y)/* AIR: who is in the air (thrown by his DOWN) flies on from where he was; only out of fresh rock he is lifted */)p.y=y;}/* who hangs on a pick stays there */}return;}
    // (JOURNEY: nobody waits in the middle of a climb: its rock is there; a thigh that swings by has none yet, and that is no matter. Only where his own rock is missing one is lost: far outside.)
    if(S.lost){if(near.S.own<2.2)S.lost();}else if(!near.ready(2.2,0)){S.wait=true;S.hold=true;return;}
    along();
    if((look-=dt)<=0){look=.25;neighbours();place();near.update(middle(),12,0);}near.feed(2);
    // On him: hanging, or standing on his rock. He walks only then, and only while nothing else of him is near.
    const F=near.F,hang=held&&bites.length;let on=-2;
    if(hang){on=null;for(const b of bites){F(b.x,b.y,b.z);const n=who(near.which);/* HAND */if(on===null)on=n;else if(on!==n)on=S.here;}}
    else if(p.ground){F(p.x,p.y-.05,p.z);on=who(near.which);}
    if(on===-2){S.air+=dt;S.on=0;
      // In the air: with what is nearest.
      if(S.air>.4&&S.walk.rate<=0){const d=F(p.x,p.y+.9,p.z);if(d<5&&who(near.which)!==S.here)over(near.which);}
    }else if(on===S.here){S.air=S.other=0;S.on=on<0?0:S.on+dt;}
    // (On another part: only once you have been there for a moment, so that it does not go to and fro where two meet.)
    else{S.air=S.on=0;if((S.other+=dt)>(on<0||S.here<0?.05:.8)){S.other=0;over(on);}}
    const was=S.walk.u,w=S.walk;S.early=S.here>=0&&high()<EARLY;w.go=S.always?S.want:/* JOURNEY: he never stops for you */S.here<0?S.free:S.want&&!S.seam&&!S.early&&(on>=0&&S.on>1.5||w.go&&on===-2&&S.air<.6);R.walk(w,dt,S.seam&&!S.always?leg(S.here):'');
    if(w.u!==was)place();ride(dt);
    const k=exp(-dt*2.4);S.roll*=k;S.off.multiplyScalar(k);
  }
  // How high you are on him (m), as he stands upright: so that his steps do not count.
  const high=()=>S.here<0?0:(o.home[S.here][1]*scale+S.at.y+p.y);

  // ---------- what his walk does to you ----------
  // His real acceleration is far too much for a climber (at his shin 240 m/s2, for seconds). So you get carry.js's three moves, each one way only: UP, FORWARD, DOWN, as his own foot begins to do it, and then he STANDS on it.
  // BEATS: [when (his time after that foot has come down), which, how far (m)]; on his trunk, his arms and his head it is his left foot. As strong everywhere, and nothing added: the rules of the practice leg (giant-room.js), exactly. SWAY: what is left of his real way: never more than this (m/s2).
  const M=carryMotion(),C3=carryRules,STRIDE=2*R.OWN,BEATS=[[giantWalk.LIFT*STRIDE,'up',12],[giantWalk.STANCE*STRIDE,'forward',17],[4.7,'down',12]],SWAY=0,SPEED=R.PACE,drag=[0,0,0],air=[0,0,0];
  // MOVES: s from one moment of his time to another, as he walks on this part; S.drag: so many times as far as carry.js alone he drags you here (his-moves.js).
  const secs=(a,b)=>S.walk.tempo?S.walk.tempo.secs(a,b):(b-a)/SPEED,DR=()=>S.drag===undefined?1:S.drag,DR1=()=>DR()>0?1:0;
  const J={M,...C3.afoot(),pull:C3.NEAR,next:-Infinity,was:-Infinity,sign:{name:'',near:0,on:false,to:null,left:1,soft:false},foot:{y:0,ahead:0,y2:0}};
  // CALM: from his hip up (S.quiet: journey.js, rules) he walks as ever, but M, all that reaches the climber and what hangs loose, makes no move. HIS: the same walk for what he drives himself (his tendons, his waterfall): they ask M.his().
  // hush(now): what of M is under way fades within FADE s and is over (now: at once: in the dark, or as the bird sets one down); nobody is thrown by it any more.
  const HIS=carryMotion(),FADE=.5;let fade=0,hushed=false;M.his=()=>S.quiet?HIS:M;
  J.hush=(now=false)=>{M.clear();C3.placed(J,M.S);if(now||!M.S.moves.length){fade=0;still();}else if(!(fade>0))fade=FADE;};
  const still=()=>{const q=M.S;q.moves.length=0;q.base=[...q.at];q.heave=0;for(const v of [q.v,q.drag,q.air,q.blow])v.fill(0);};
  const fades=dt=>{fade-=dt;if(fade<=0){fade=0;still();return;}const k=fade/FADE,q=M.S;for(const v of [q.drag,q.air,q.blow])for(let i=0;i<3;i++)v[i]*=k;q.heave*=k;};
  const own=(m,v)=>[0,1,2].map(i=>m[i*4]*v[0]+m[i*4+1]*v[1]+m[i*4+2]*v[2]),spotAt=(u,c)=>{const q=o.walk.pose(u/o.walk.slow),v=R.spot(put1(q,S.here,u).elements,c);v[2]+=q.s;return v;};
  // The foot that counts: 'L' or 'R'; how long it has been down (his time).
  const its=()=>/^(thigh|shin|foot|toes)/.test(o.parts[S.here])?leg(S.here):'L',down=(l,u=S.walk.u)=>(((u-(l==='R'?R.OWN:0))%STRIDE)+STRIDE)%STRIDE;
  // The next of his moves is told WARN s before; it goes on until he stands still again (carry.js: go).
  function beat(M){
    const w=S.walk,t=down(its());if(w.u<J.was-1e-3)J.next=-Infinity;J.was=w.u;/* (his time was set back: without this none of his moves came until he had walked as far as before) */for(const [at,name,far] of BEATS){const u=w.u-t+at;if(u<=w.u)continue;const wait=secs(w.u,u)/w.rate;/* MOVES */if(wait<=0||wait>C3.WARN||u<=J.next+1e-6)continue;
      const q=C3.go(name,far),f=own(stand(S.here).elements,[0,0,1]),l=hypot(f[0],f[2])||1,X=f[0]/l,Z=f[2]/l;/* JOURNEY: up and down are yours, as you stand on him, and forward is level, however his foot or his shin is tilted just then: each move one way only, as on the practice leg (tests/bots/same.js) */for(const c of q.changes){const [x,y,z]=c.dv;c.dv=[-x*Z-z*X,y,x*X-z*Z];}J.next=u;M.add(q,wait);return;}
  }
  function ride(dt){
    const w=S.walk;drag[0]=drag[1]=drag[2]=0;air.fill(0);if(S.here<0||w.rate<=0){if(M.S.moves.length)M.S.moves.length=0;M.S.v.fill(0);M.S.drag.fill(0);M.S.air.fill(0);M.S.blow.fill(0);M.S.heave=0;J.next=-Infinity;return;}
    if(S.quiet!==hushed){hushed=S.quiet;if(hushed)J.hush();else{HIS.S.moves.length=0;HIS.S.v.fill(0);}}/* CALM */if(w.go&&w.rate>.9){if(S.quiet)beat(HIS);else if(!S.calm)beat(M);}/* JOURNEY: calm: a place where he makes no move at all */M.step(dt);if(S.quiet){HIS.step(dt);if(fade>0)fades(dt);}
    if(!SWAY){const k=DR1();/* MOVES */for(let i=0;i<3;i++){drag[i]=M.S.drag[i]*k;air[i]=M.S.air[i]*k;}return;}   // FAST: nothing is left of his real way: no need to find it out (three whole poses a step)
    const h=.03,c=[S.at.x+p.x,S.at.y+p.y+.9,S.at.z+p.z],a=spotAt(w.u-h,c),b=spotAt(w.u,c),e=spotAt(w.u+h,c),k=(SPEED*w.rate/h)**2,v=own(stand(S.here).elements,[0,1,2].map(i=>-(a[i]-2*b[i]+e[i])*k)),l=hypot(...v)||1,q=SWAY*(1-exp(-l/60))/l;
    for(let i=0;i<3;i++){const s=v[i]*q*w.rate;drag[i]=s+M.S.drag[i];air[i]=s+M.S.air[i];}
  }
  // s until he moves again (JOURNEY: for autoplay: what the gauge shows).
  J.until=(only=null/* FRAME: these of them alone: ['down'] */)=>{if(S.quiet)return 1e9;/* CALM */const t=down(its());let u=1e9;for(const [at,name] of BEATS)if(!only||only.includes(name))u=min(u,((at-t)%STRIDE+STRIDE)%STRIDE);return secs(S.walk.u,S.walk.u+u)/* MOVES */ /max(.05,S.walk.rate);};
  // For the gauge (giant-gauge.js): what he does, as carryCourse.sign; and his foot as it really is: J.foot: y: how high (m of the gauge), ahead: before the other one, y2: the other's (at its toes: with those on the ground and its heel up it still stands).
  const LOW3=[627,1305],TOES=[107,647],AHEAD=3001;
  function sign(){
    const G=J.sign,w=S.walk,q=S.here>=0&&w.rate>0?M.tell():null,l=its(),t=down(l),first=BEATS[0][0];Object.assign(G,{name:q?q.name:'',near:q?q.near:0,on:!!q&&q.on,to:q?q.to:null,soft:false,left:1,t:q?q.t:0});
    if(!q&&w.rate>0&&w.go&&!S.quiet/* CALM */){if(t<first){const u=w.u-t+first,all=secs(u-first+BEATS[2][0]-STRIDE,u)-4;/* MOVES */G.left=max(0,min(1,(secs(w.u,u)-C3.WARN)/all));}else{const n=BEATS.find(b=>b[0]>t);if(n)G.name=n[1];}}
    const foot=l=>stand(part('foot'+l)).elements,a=foot(l),b=foot(l==='L'?'R':'L'),y=(e,[u,o])=>max(0,(e[13]-u)/(o-u))*13;J.foot.y=y(a,LOW3);J.foot.y2=y(stand(part('toes'+(l==='L'?'R':'L'))).elements,TOES);J.foot.ahead=(a[14]-b[14])/AHEAD*12;return G;
  }
  // In the air, on your feet: carryRules.feet. low: over this height nothing throws you off.
  const ways={drag,air,out(){const F=near.F,x=p.x,y=p.y+1,z=p.z,h=.4;return [F(x+h,y,z)-F(x-h,y,z),0,F(x,y,z+h)-F(x,y,z-h)];},blocked:(x,z)=>o.space().insideBody(p.x+x*.3,p.y+.25,p.z+z*.3,1.5),edge:(x,z)=>!(o.space().floorAt(p.x+x*C3.EDGE,p.z+z*C3.EDGE,p.y+.4,.2)>p.y-.5),low:true,glides:()=>!!o.glides&&o.glides(),thrown(){if(o.thrown)o.thrown();}};
  function free(dt){if(!ways.aside)ways.aside=carryAside(p,o.space());ways.low=high()<R.PEAK-9;ways.far=DR();/* MOVES */if(!ways.camp)ways.camp=()=>{const q=S.wall;if(!q||!q.camps||S.wait||S.here!==part(q.part)||typeof hisMoves==='undefined')return false;const [u,v]=journeyRock.at(q).uv(p.x+S.at.x,p.y+S.at.y,p.z+S.at.z);return hisMoves.camp(q,u,v);};/* CAMP: there he throws nobody off */carryRules.feet(p,M.S,J,ways,dt);}
  // From the climbing: torn off.
  function swept(why){const C=carryRules;J.torn=why==='edge'?0:C.CATCH;J.pull=C.NEAR;if(why==='stand'){J.been=C.BALANCE+1;J.ripe=true;J.at=M.S.t;}}
  const carry=()=>drag,blow=()=>{const k=DR1();return k<1?M.S.blow.map(v=>v*k):M.S.blow;},heave=()=>M.S.heave*DR1(),far=()=>M.S.moves.some(m=>m.t0<=M.S.t)?DR():1/* MOVES: (what else pulls at you stays as it is) */,share=d=>S.walk.rate>0?carryRules.share(M.throws(d)):1;
  return {S,near,F:near.F,rest,stand,frame,neighbours,place,put,over,along,step,ride,high,carry,blow,heave,far/* MOVES */,secs/* MOVES */,share,free,swept,BEATS/* PISTONS */,PACE:SPEED,jolts:J,sign,moves,land,middle,part,rigid,now,turn,bone,who,/* HAND */get trodden(){return fresh;}};
}

// ==================== the level ====================
function fullLevel(){
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],R=fullRules;let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  // The rock as the climbing knows it (caveKit); the field comes with the giant (buildScene).
  let F=()=>16;const kit=caveKit((x,y,z)=>F(x,y,z),{top:420,bottom:-1e4,brow:.15}),M=kit.movement;
  const level={
    name:'full',revolver:true,title:'GIANT, FULL SIZE',goal:'Climb him',note:'Test room: the whole stone giant, ten thousand metres. He walks. Keys 2 and 3: from place to place on him.',
    live:false,bloomLuma:true,kit:[],egg:null,sight:170,start:{x:0,y:100,z:0,yaw:0,pitch:.3},SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,
    TOP:420,LAND:1e9,LEDGES:[{x:0,y:100,z:0,yaw:0,pitch:.3}],field:null,rock:(x,y,z)=>F(x,y,z),normal(x,y,z,h=.1){const a=F(x+h,y,z)-F(x-h,y,z),b=F(x,y+h,z)-F(x,y-h,z),c=F(x,y,z+h)-F(x,y,z-h),l=Math.hypot(a,b,c)||1;return [a/l,b/l,c/l];},F:(x,y,z)=>F(x,y,z),centre:()=>[0,0],
    lights:[],flash:true,clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],jarTint:()=>[1,1,1],surface:(q,n)=>({kind:'stone',tile:-1,lean:n.y<-.3}),
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>0,walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // Keys 2 and 3 (and the cross on a controller): the place before, the next one.
    places:()=>['before','next'],
    // The last five are the arms' (climbRoom).
    hints:['','Walk to his foot and climb','He stands while you go over to the next part of him','The parachute: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> steer · at a wall: click to catch it · <kbd>T</kbd> your last place',
      'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:()=>-1,
    setField(f){F=f;},demo:(scene,p,fight)=>fullPlay(scene,p,fight,level),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,uniforms,renderer)=>fullScene(scene,uniforms,renderer,level),
  };
  return level;
}

// ==================== the picture ====================
function fullScene(scene,shared,renderer,level){
  const {min,max,exp}=Math,V3=THREE.Vector3,M4=THREE.Matrix4,ask=new URLSearchParams(location.search),world=giantScene(renderer.domElement,{face:'D',core:'F',tech:ask.get('tech')||'E',renderer,...(level.sun?{sun:level.sun,away:26}:{})/* VET: a level with a morning sun */,treeless:!!level.treeless/* VET */}),giant=world.giant,parts=giantWalk.PARTS;
  // His rock for the climbing: the grain as numbers, his triangles by place, the workers.
  const d=world.U.grainMap.value.image.data,G=new Float32Array(64**3),half=THREE.DataUtils.fromHalfFloat;for(let i=0;i<G.length;i++)G[i]=half(d[i*4+3]);
  const pure=giantSkin.make(G),home=giant.uniforms.home.value.map(v=>[v.x,v.y,v.z]),A=giant.mesh.geometry.attributes,B=giant.head.mesh.geometry.attributes,head=parts.indexOf('head'),of=(g,A,more)=>giantSkin.index({parts,home,pos:A.position.array,nor:A.normal.array,info:A.info.array,idx:g.index.array,relief:pure.relief,...more});
  // (Where a point of his head really is: as in head.js, FINE. The pieces that hover before it are left out.)
  const worn=giant.head.mesh.material.uniforms.worn.value,ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);},{position:hp,normal:hn,info:hi,tech:ht,bit:hb,link:hl,more:hm}=B,real=i=>{const p=[hp.getX(i),hp.getY(i),hp.getZ(i)],h=home[head];
    if(hb.getY(i)>50){const l=pure.relief(hb.getX(i)+h[0],hl.getX(i)+h[1],hl.getZ(i)+h[2],.55,2)*worn*ht.getY(i);return [p[0]+hm.getX(i)*l,p[1]+hm.getY(i)*l,p[2]+hm.getZ(i)*l];}
    const l=pure.relief(p[0]+h[0],p[1]+h[1],p[2]+h[2],hi.getZ(i),2)*worn*ease(0,-3,ht.getX(i))*(.35+.65*hi.getY(i))*(.3+.7*ease(0,3,min(hb.getY(i),ht.getZ(i))))*(1+.85*min(0,hm.getW(i)));return [p[0]+hn.getX(i)*l,p[1]+hn.getY(i)*l,p[2]+hn.getZ(i)*l];};
  const index=giantSkin.both(of(giant.mesh.geometry,A),of(giant.head.mesh.geometry,B,{real,weld:true,skip:i=>hb.getZ(i)>.5}),head),builders=giantBuilders(G,Math.max(2,Math.min(5,(navigator.hardwareConcurrency||4)-2))),cubes=giantCubes(world,scene,shared);if(level.saplings&&giant.plants)giant.plants.trees.push(...level.saplings(parts));/* VET: small trees of a level's own */if(giant.plants)giantRoots.plant(giant.plants,parts);
  const wall=level.walls?(n,at,w)=>level.walls.find(q=>journeyRock.near(q,parts[n],at,w))||null:null;   // JOURNEY: where his rock is a wall made for climbing
  const middle=giantMiddle(world,{index,builders,home,cubes,parts,wall}),pieces=giantPieces(world,cubes.U),trees=giantTrees(world,{grain:pure.grain,relief:pure.relief,home,parts,cubes,keep:(level.keep||fullRules.PLACES)/* JOURNEY */.filter(q=>q.part).map(q=>[parts.indexOf(q.part),...q.at.map(v=>v/10),+q.own||0]),seat:giantSeat(pure,index,home,parts),tight:j=>j>=parts.indexOf('indexL')||/^hand/.test(parts[j])?3:parts[j]==='head'?2:1}),meadow=cubes.S.meadow=middle.S.meadow=giantMeadow(world,{pure,home,parts,trees,keep:(level.keep||fullRules.PLACES).filter(q=>q.part).map(q=>[parts.indexOf(q.part),...q.at.map(v=>v/10)])}),grove=level.treeless/* VET */?{view(){},pairs:[]}:giantGrove(world,trees),green=giantGreen(world,cubes,[...trees.pairs,...meadow.pairs,...grove.pairs]),tufts=level.sway=cubes.S.tufts=giantTufts(world,cubes,level.bare?(n,...a)=>level.bare(parts[n],...a):null/* JOURNEY */);
  // His machines, as they lie while he stands on his left foot (metal.js).
  let metal=null;if(giant.tech&&giant.tech.id!=='-'){giant.pose(fullRules.DOWN/world.walk.slow);const g=giant.tech.mesh.geometry,q=n=>g.attributes[n].array,J=giant.tech.mesh.material.uniforms.joints.value,own=giant.tech.moves(),all=J.length,where=j=>{const n=j>=all-2?parts.indexOf(j===all-2?'chest':'pelvis'):own[j-parts.length];return n===undefined?[-1,null]:[n,j>=all-2?null:new M4().copy(J[n]).invert().multiply(J[j]).elements];};metal=giantMetal({pos:q('position'),info:q('info'),tech:q('tech'),idx:g.index.array,parts:parts.length,where});}
  // For the climbing room's chips, the cloth of the parachute ..: plain daylight.
  const {U,common,lightsGLSL}=stoneScene(scene,shared,{boxes:[],lights:[[0,-1e4,0,0,0,0,1]],fog:new V3(.6,.68,.78),fogDensity:0,sun:new V3(0,0,0),shaftDir:new V3(0,1,0),hole:{x0:9e4,z0:9e4,x1:9e4+1,z1:9e4+1},roof:1e4,egg:new V3(0,-1e4,0),bounce:[.34,.33,.28],floorStep:1000,cull:{xz:99,y0:-9,y1:99},rand:()=>.5});
  level.look={U,common,lightsGLSL};
  if(giant.tech){const t=giant.tech.mesh,q=green.pairs.find(p=>p[0]===t);for(const m of q||[])giantRock.metal(m.material,cubes.U);}pieces.machines(green);if(cubes.fast)giantFast.gather(pieces,world,green,cubes.U);/* FAST */world.U.nearAir.value=.10;
  level.world={middle,pieces,trees,meadow,grove,world,giant,parts,index,home,pure,builders,cubes,metal,wall,walk:world.walk,earth:world.earth};
  level.air=giantAir(world,scene,{cubes,tufts,trees,green,bare:level.bare?(n,...a)=>level.bare(parts[n],...a):null});   // AIR (air.js)
  // One picture: he and his world from your eyes (as sharp as the screen), the near rock's shadow, the near rock over it.
  const here=new M4(),eyes=new M4(),eye=new V3();let wide=0,high=0,windy=0,before=performance.now(),drawn=NaN,plain=null,bark=null,turn=0;const M1=new M4(),M2=new V3(),lit={on:-2,fresh:false,tris:-1,at:new V3(1e9,0,0),mat:new M4(),limb:new M4()};
  // NIGHT (night.js): all that is drawn near you has its light from the same shaders and is told by the same number: how high you are says how late it is (day on his legs, night from the waist up). ?night=0: always day.
  const late=ask.get('night')!=='0';let dressed=false;
  const dress=()=>{const n=world.night;if(dressed)return;dressed=true;const l=new Set();scene.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.isShaderMaterial&&/ifdef DAYLIGHT/.test(m.fragmentShader+m.vertexShader))l.add(m);});n.set(0);for(const m of l)n.adopt(m);};
  const dusk=dt=>{const n=world.night;dress();
    const h=max(0,level.body.high());if(level.dusk&&level.dusk(n,h,dt,late))return;/* FRAME: each part has its own light */if(level.sun&&n.day){const k=min(1,max(0,(h-2800)/1400));n.day.sun.set(...level.sun).normalize().lerp(M2.set(.44,.50,.76).normalize(),k*k*(3-2*k)).normalize();}/* VET: from his hip on it stands where it always does */if(!late)return;if(level.body.S.wait)n.set(n.at(h));else n.follow(h,dt);};
  // START: after the first picture (behind the bar) none is drawn before every shader is there: drawn at once each would stop the page, and the button of the start card with it, for up to 3 s. So long nothing at all goes to the card (game.js: draw): what was drawn last stays. His rock is made meanwhile (the workers), and taken over after that.
  // AHEAD (fast.js): his shaders are begun before the play is made, long before the first picture; and that one comes only when all it needs is there, still behind the bar. like: stands for any picture that is drawn into (for the screen itself three.js makes other shaders). All wear the kind of the night from the start (hold: by day it looks the same). (world.close, what stands about a camp of his own pages, is never drawn here.)
  const like=new THREE.WebGLRenderTarget(1,1),his=()=>{const far=world.night.hold(true),c=world.cam;return [[world.scene,c,far],[world.over,c,like],[green.scene,green.cam,like],[world.shadeScene,c,like],[world.night.eyes(),c,like],[cubes.shades,c,like]];};
  level.ahead=()=>{if(!cubes.fast||!giantFast.side(renderer))return;const q=renderer.domElement;wide=q.width;high=q.height;world.size(wide,high);giantFast.hand(renderer,[world.scene,world.over,world.shadeScene,green.scene]);/* START */giantFast.ahead(renderer,world.night,his());};
  const near=()=>{dress();plain=plain||giantGround(world,scene,cubes,shared,level.body);bark=bark||giantBark(world,cubes,level.body);giantFast.hand(renderer,[scene]);giantFast.warm(renderer,world.night,[...his(),[scene,world.cam,like,true],...(level.warm||[]).map(q=>[q[0],q[1],like]),[shaders.screen,world.cam,null]]);};
  let begun=false,goal=null,plays=false;level.unready=(renderer,active)=>{plays=active;if(!cubes.fast)return false;if(drawn!==drawn)return !giantFast.behind(renderer,near);if(!level.body.S.wait||giantFast.calmed)return false;
    // (Firefox: after the first picture, as before AHEAD.)
    if(!begun&&!giantFast.side()&&!document.getElementById('loading')){begun=true;const [frame,camera,scene]=goal,night=world.night,far=night.hold(true);giantFast.warm(renderer,night,[[world.scene,world.cam,far],[world.close,world.cam,far],[world.over,world.cam,frame],[green.scene,green.cam,frame],[scene,camera,frame,true],...(level.warm||[]).map(q=>[q[0],q[1],frame])]);}
    return !giantFast.calm(renderer,active);};
  level.paint=(renderer,scene,camera,frame)=>{
    const body=level.body,now=performance.now(),dt=min(.1,(now-before)/1000);
    before=now;windy+=dt;if(frame.width!==wide||frame.height!==high){wide=frame.width;high=frame.height;world.size(wide,high);}green.size(wide,high,camera);
    camera.updateMatrixWorld();eye.setFromMatrixPosition(camera.matrixWorld);body.now();
    here.makeTranslation(0,0,body.S.along).multiply(body.frame());builders.work(2);cubes.view(body.near,here,body.S.ball||eye/* VET: the ride: round the first camp, not round you */,dt,camera);if(cubes.fast)giantFast.work(body.S.wait?12:1);/* FAST */cubes.U.dotAt.value=2*Math.tan(camera.fov*Math.PI/360)/high;tufts.view();plain=plain||giantGround(world,scene,cubes,shared,body);plain.view(level.eye||eye);bark=bark||giantBark(world,cubes,body);bark.view();dusk(dt);level.air.view(camera);/* AIR */
    const pic=frame.texture,small=pic.generateMipmaps;pic.generateMipmaps=false;/* LIGHT: its smaller copies (the glow: shaders.js) once, when all is in it; three.js made them after each of the three layers */
    // The shadows by turns: his large one, then the finer piece of it round you, and that of the near rock every third time. In between the finer one goes along with the limb you are on.
    const first=drawn!==drawn,rests=drawn===body.S.walk.u;turn=(turn+1)%6;drawn=body.S.walk.u;const still=!first&&(rests||turn%2===1),limb=()=>{const n=body.S.own?body.near.S.on:body.bone(body.S.here);/* HAND */return n<0?M1.identity():M1.multiplyMatrices(giant.group.matrixWorld,giant.uniforms.joints.value[n]);};
    const kept=m=>{if(first||turn%2===1||lit.on!==body.S.here){lit.fresh=true;return false;}m.copy(lit.mat).multiply(lit.limb).multiply(limb().invert());return true;};
    if(first&&cubes.fast&&!giantFast.side())giantFast.hand(renderer,[world.scene,world.close,world.over,world.shadeScene,green.scene,scene]);/* START */
    world.draw(body.S.walk.u/world.walk.slow,'climb',windy,{eye:()=>eyes.copy(here).multiply(camera.matrixWorld),fov:camera.fov,near:min(9,max(1.5,(cubes.fast?cubes.S.least():cubes.S.shown[2])*.3)),target:frame,still,kept,moved(){const q=cubes.U.eyeW.value;if(cubes.fast)giantFast.gaze(camera.projectionMatrix,here,camera.matrixWorld);/* FAST */middle.view(q,body.near,dt);pieces.shade(q);trees.view(q,green.U.lens.value,dt);meadow.view(dt);grove.view(q);}});
    if(lit.fresh){lit.fresh=false;lit.on=body.S.here;lit.mat.copy(world.U.fineMat.value);lit.limb.copy(limb());}
    const own=body.near.parts.get(body.S.own?body.near.S.on:body.bone(body.S.here)/* HAND */),at=own&&own.back?M2.setFromMatrixPosition(own.back):M2.set(0,0,0);if(first||turn%3===0||(cubes.S.stamp||cubes.S.tris)!==lit.tris||at.distanceToSquared(lit.at)>1e-6){lit.tris=cubes.S.stamp||cubes.S.tris;/* FAST: only what comes near you */lit.at.copy(at);cubes.shadow(renderer,eye);}
    renderer.setRenderTarget(frame);if(first&&!cubes.fast/* AHEAD: else they are there (in Firefox unready begins them, after this picture) */)renderer.compile(scene,camera);/* (also what is not there yet: chips, dust: else the first hit of a pick waits for them) */if(level.fresh&&level.fresh.length)level.fresh.shift()(renderer,camera,scene);/* FRAME: the shaders of the next part, before one sees it */renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);green.draw(renderer,camera,eyes);renderer.autoClear=true;
    if(small){pic.generateMipmaps=true;const gl=renderer.getContext();renderer.state.bindTexture(gl.TEXTURE_2D,renderer.properties.get(pic).__webglTexture);gl.generateMipmap(gl.TEXTURE_2D);renderer.state.unbindTexture();}   // LIGHT
    if(cubes.fast){if(first){giantFast.asleep(scene);giantFast.asleep(green.scene);goal=[frame,camera,scene];giantFast.shown();/* AHEAD */}else if(!plays)giantFast.more(renderer,1);/* START: the rest of the shaders, in the menu */}   // FAST
  };
}

// ==================== the play ====================
// The climbing room's, with the parachute; this adds where you are on him (fullBody), the places, the readout. game.js: body, hold, key, look, view, update, halt.
function fullPlay(scene,p,fight,level){
  const R=fullRules,{min,max,exp,abs,hypot}=Math,W=level.world,PL=level.PLACES||R.PLACES/* JOURNEY */,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};let room=null;
  if(level.ahead)level.ahead();/* AHEAD: all that is his is in his world now */
  const body=level.body=fullBody(p,{parts:W.parts,index:W.index,home:W.home,twin:W.twin/* HAND */,walk:W.walk,earth:W.earth,metal:W.metal,wall:W.wall,build:W.builders.build,show:W.cubes.show,hide:W.cubes.hide,space:()=>level.space,painted:W.cubes.fast?()=>giantFast.calmed:null,deep:n=>{W.builders.S.deep=n;}/* START */,glides:()=>!!room&&room.chute.open,thrown(){F.jolt=max(F.jolt,1);/* (no sound as one flies off: the owner's wish) */}}),S=body.S;
  if(typeof giantFast!=='undefined'){giantFast.asleep(fight.layer);level.warm=[[fight.layer,fight.camera,null]];}   // FAST
  level.setField(body.F);level.eye=p;
  // What his walk does to you (carry.js; climb.js asks for it).
  level.moves={drag:body.carry,blow:body.blow,heave:body.heave,far:body.far/* MOVES */,share:body.share,on(e,d){if(e==='swept')body.swept(d.why);if(e!=='launch')rides(e,d);},scratch(d){if(base.fx&&Math.random()<.5){base.fx.chips(d.to,d.n,2,{speed:1.8});if(Math.random()<.4)base.fx.dust(d.to,d.n,1);}}};
  if(level.crabs)level.crabs.holds(level.moves);// CRAB: whoever hangs on it is safe from his moves (crab.js)
  if(level.bolts)level.bolts.holds(level.moves);// VET: a firm pick in the wood of a giant bolt (veteran-bolts.js)
  if(level.banners)level.banners.holds(level.moves);// BANNER: .. and by the cloth of a banner (war-banner.js)
  if(level.snails)level.snails.holds(level.moves);// SNAIL: .. and in its shell (slime-snail.js)
  for(const f of level.grips||[])f(level.moves);// CAROUSEL: a firm pick in the wood of the lying wheel (carousel.js); PISTONS: the same line for any machine (kit-on-him.js); CLOCK: his clock's hands (his-clock.js)
  if(level.trip&&typeof edgeMoves!=='undefined')edgeMoves(level);   // JOURNEY: the storm at the borders of a climb pulls, too (edge.js)
  if(level.shelter)level.shelter(level.moves);const safe=()=>!!level.safe&&level.safe();// CRYSTALS: in a bubble none of it reaches you (giant-crystals.js)
  if(typeof giantSound!=='undefined'&&typeof audio!=='undefined')giantSound.ready();
  // SWING (swing.js): rope sticks on your belt: a rope hangs from his rock and goes with him, as in the small room (giant-room.js), exactly.
  const RM=new THREE.Matrix4(),wind={drag:null,blow:null,heave:0};level.ride={S(){const s=body.jolts.M.S;wind.drag=level.moves.drag();wind.blow=s.blow;wind.heave=s.heave;return wind;},tell:()=>S.here<0?null:body.jolts.M.tell(),tug:()=>body.jolts.M.tug(),
    part:{of(q){body.F(q.x,q.y,q.z);return body.who(body.near.which);/* HAND */},here:()=>S.here,to:n=>RM.copy(body.frame()).invert().multiply(body.stand(n)).elements}};
  const base=climbRoom(scene,p,fight,level),roped=ropeStickRoom(scene,p,fight,level,()=>base),ropes=roped.sticks,ropeHint=level.part,ropePart=q=>ropes.state.stats.throws<4?ropeHint(q):0/* (said the first times only) */;body.moves.push(ropes.turn);room=chuteRoom(scene,p,fight,level,roped);const {climb,chute}=room,C=climb.state;
  // Another frame: your hands, the ledge in reach, the parachute go with you.
  body.moves.push((m,up)=>{
    const at=q=>{if(q)[q.x,q.y,q.z]=R.spot(m,[q.x,q.y,q.z]);},way=n=>{if(!n)return;const v=R.way(m,[n.x,n.y||0,n.z]),l=hypot(v[0],v[2])||1;n.x=v[0]/l;n.z=v[2]/l;};
    for(const h of C.hands){at(h.at);way(h.n);}at(C.mantle);at(C.ledge);way(C.n);[C.v.x,C.v.y,C.v.z]=R.way(m,[C.v.x,C.v.y,C.v.z]);
    const s=level.start;[s.x,s.y,s.z]=R.spot(m,[s.x,s.y,s.z]);chute.S.top+=up;if(chute.at){chute.at[0]=p.x;chute.at[1]=p.y;chute.at[2]=p.z;}if(base.fx)base.fx.move(m);
  });

  // ---------- the places ----------
  let at=0,run=null,total=0;const runs=[];
  function go(i){
    at=max(0,min(PL.length-1,i));const q=PL[at];ropes.reset();/* SWING */climb.reset();chute.reset();if(base.fx)base.fx.clear();
    S.walk.rate=0;S.walk.to=null;S.walk.go=false;S.walk.u=R.stop(S.walk.u-R.BRAKE*.8,q.part.slice(-1)==='R'?'R':'L');
    body.put(q.part?body.part(q.part):-1,q.at,q.yaw,q.pitch);run=R.stretch(q.name,body.high());runs.push(run);Object.assign(level.start,{x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch});// (game.js: where it puts you when you begin)
    dark=1;name=2.6;say('climbTick');
  }
  let dark=1,name=0,shown='';
  const css=document.createElement('style');css.textContent=`#fullDark{position:fixed;inset:0;pointer-events:none;background:#0b0705;opacity:1}
#fullTell{position:fixed;right:0;top:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*7) calc(var(--u,2px)*5) calc(var(--u,2px)*16);pointer-events:none;text-align:right;white-space:nowrap;background:linear-gradient(270deg,#0b0705a0,#0b070570 70%,#0b070500);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*13) Thin,Arial,sans-serif;color:#d9c7ab;text-shadow:0 1px 3px #000}
#fullTell b{font-weight:400;color:#fff3e0}#fullTell b.big{font-size:calc(var(--u,2px)*28);line-height:calc(var(--u,2px)*26)}#fullTell p{margin:0}
#fullName{position:fixed;left:0;right:0;top:32%;text-align:center;pointer-events:none;font:400 calc(var(--u,2px)*28)/calc(var(--u,2px)*28) Thin,Arial,sans-serif;color:#fff3e0;text-shadow:0 2px 6px #000,0 0 2px #000;opacity:0}`;document.head.appendChild(css);
  const div=id=>{const e=document.createElement('div');e.id=id;document.body.insertBefore(e,document.querySelector('main'));return e;},veil=div('fullDark'),tell=div('fullTell'),title=div('fullName');
  function readout(dt){
    const h=body.high();if(run){run.top=max(run.top,h);}
    const q=R.tell(h,total,run||R.stretch('the grass',0)),w=S.walk,walks=S.here<0&&!w.rate?'':w.rate>0?w.go?'he walks':'he comes to a stop':S.want?S.seam?'he stands: two parts of him meet here':S.early?'he stands until you are 90 m up':'he stands':'he stands: your key';
    const s=`<p><b class="big">${q.high} m</b> of ${q.of}</p><p>climbing <b>${q.time}</b></p>${q.pace?`<p><b>${q.pace} m</b> a minute</p><p>to the top at this pace <b>${q.left}</b></p>`:''}<p>since ${q.since}: <b>${q.up} m</b> in <b>${q.took}</b></p>${walks?`<p>${walks}</p>`:''}`;
    if(s!==shown)tell.innerHTML=shown=s;
  }

  // ---------- keys ----------
  function key(code){
    if(code==='Item:next'){go(at+1);return 'eat';}
    if(code==='Item:before'){go(at-1);return 'eat';}
    if(code==='KeyE'&&ropes.state.near&&ropes.take())return 'eat';// SWING
    // (X on a controller is E.)
    if(code==='KeyT'||code==='KeyE'){go(at);return 'eat';}
    if(code==='Minus'){total=0;runs.length=0;go(0);return 'eat';}
    if(code==='KeyB'){if(S.here<0)S.free=!S.free;else S.want=!S.want;say('click');return 'eat';}
    if(code==='BracketLeft'||code==='BracketRight')return 'eat';
    return room.key(code);
  }
  const nav=document.querySelector('nav.climb');
  if(nav)nav.innerHTML='<span><kbd>3</kbd> Next place on him</span><span><kbd>2</kbd> The place before</span><span><kbd>T</kbd> Your last place again</span><span><kbd>B</kbd> He stops, he walks on</span><span>Falling: click at the wall to catch it</span>'+nav.innerHTML.replace(/<span><kbd>(2|\[|-|T)<.*?<\/span>/g,'');
  // ---------- how his walk is heard and felt (as in giant-room.js) ----------
  // jolt: the view shakes, slowly; lean: how far it gives way to the pull; wind: he is under way. far: s until the thud of his foot has come up to you.
  const F={jolt:0,lean:[0,0,0],hum:0,grit:0,wind:0,last:null,clock:0,landed:0,far:0,fast:0,sink:0,foot:null},BEFORE={up:'rise',down:'sink'},AS={up:'lift',down:'drop'},side=to=>to[0]*Math.cos(p.yaw)-to[2]*Math.sin(p.yaw);
  const rides=(e,d)=>{if(e==='bump'){say('ropeBump',min(1,d.v/2.4));F.jolt=max(F.jolt,.9);if(base.fx)for(const h of C.hands)if(h.st==='stuck')base.fx.dust(h.at,h.n,5);}else F.jolt=max(F.jolt,1);};
  const flesh=carryBody();
  // CALM: from his hip up one only hears him walk: each of his feet as it comes down, some tenths of a second later up here; the view trembles a little, and some small stones trickle down the rock.
  function steps(){const n=R.footfall(S.walk.u,-1).step;if(F.foot===null)F.foot=n;if(n!==F.foot){F.foot=n;if(S.walk.rate>0)F.far=min(3,.3+body.high()/2500);}}
  function feel(dt){
    const M=body.jolts.M,q=M.tell(),v=hypot(...M.S.v),h=C.carry,big=q?min(1,q.v/11):0;
    if(q&&(!F.last||F.last.q!==q.q)){F.last={q:q.q,name:q.name,on:false};say('giant',BEFORE[q.name]||'creak',.75+.25*big,-.85*side(q.to));}
    if(q&&q.on&&!F.last.on){F.last.on=true;say('giant',AS[q.name]||'sweep',.75+.25*big,-.6*side(q.to));F.jolt=max(F.jolt,.3+.9*big);}
    F.hum+=((q?q.on?.7:q.near:0)*big-F.hum)*(1-exp(-dt*8));
    const k=!q?0:q.on?max(min(1,hypot(...M.S.drag)/26),.42*min(1,v/6)):.42*q.near*big,D=body.carry(),calm=safe()?.25:1/* CRYSTALS */;for(let i=0;i<3;i++)F.lean[i]+=((q?q.to[i]*k:D[i]*.05)*calm-F.lean[i])*(1-exp(-dt*(q&&q.on?12:5)));
    if(M.S.landed!==F.landed){F.landed=M.S.landed;F.jolt=max(F.jolt,.5+1.2*max(big,.4));F.far=min(3,.3+body.high()/2500);}
    if(S.quiet)steps();else F.foot=null;/* CALM */if(F.far>0&&(F.far-=dt)<=0){say('giant','land',max(.35,1-body.high()/14000));if(S.quiet){F.jolt=max(F.jolt,.22);level.air.drop(1.3);}}
    if(F.fast>3&&v<.3&&F.last&&F.last.name){if(F.last.name!=='down'){say('giant','thud',.5);F.jolt=max(F.jolt,.35);}F.last.name='';}F.fast=v<.3?0:max(F.fast,v);
    if(h&&h.drags&&(F.grit-=dt)<=0){F.grit=.11;say('giant','drag',min(1,.35+hypot(h.u,h.w)*.13));}
    F.jolt*=exp(-dt*4.6);F.wind+=(S.walk.rate*(S.here<0?0:1)-F.wind)*(1-exp(-dt*1.5));level.air.step(dt,M,body);/* AIR (it also drives level.sway) */
  }
  // As in giant-room.js: the view gives way to the pull, and shakes, slow and wide; never into the rock.
  const clear=carryEye(),soft=carrySoft();
  function sway(camera,dt){
    F.clock+=dt;const [x,y,z]=ropes.swinging?swingRules.STILL.drag/* SWING: all of you goes */:F.lean,c=Math.cos(p.yaw),s=Math.sin(p.yaw),over=x*c-z*s,ahead=-x*s-z*c,k=F.jolt*(ropes.swinging||safe()/* CRYSTALS */?.25:1),t=F.clock*31,m=F.hum*.0035,sin=Math.sin,a=ahead>0?.17:.12,e=camera.position;
    e.x+=(c*over*.19-s*ahead*a)+sin(t)*k*.022+sin(F.clock*61)*m;e.y+=y*(y<0?.24:.2)+sin(t*1.27+1)*k*.03+sin(F.clock*73+1)*m;e.z+=(-s*over*.19-c*ahead*a)+sin(t*.83+2)*k*.022;
    camera.rotation.z-=over*.095-sin(t*.71)*k*.008;camera.rotation.x+=y*(y<0?.12:.09)-ahead*.03+sin(t*.93+1)*k*.007;
    {const v=climb.active?C.v:{x:p.vx,y:p.vy,z:p.vz};soft.step(e,[p.x+S.at.x,p.y+S.at.y,p.z+S.at.z],[v.x,v.y,v.z],dt,level.tow&&level.tow.rides?NaN/* BIRD: it carries you: nothing to soften */:S.here+'/'+S.turns);}if(!(level.tow&&level.tow.airy))/* BIRD: in free air: no rock, whatever it says there */clear.step(e,level.rock,dt);// (carry.js: carrySoft, carryEye)
    say('giantAir',.10+.5*F.wind,F.wind*.8);
  }
  // The gauge low in the picture: only while you are on him. (No marks in the middle of the picture: what comes to you, the grass, the vines, the dust, the view and the sound tell. The owner's wish.)
  const gauge=giantGauge(),n0={x:0,z:1};let hidden=null;
  function tellMove(dt){
    const off=S.here<0||S.wait||S.quiet/* CALM: nothing to hold on for: no sign */;if(off!==hidden){hidden=off;document.getElementById('giantGauge').style.visibility=off?'hidden':'';}if(off)return;
    const q=body.sign(),l=C.hands.filter(h=>h.st==='stuck'),n=C.n||l[0]&&l[0].n;if(n){n0.x=n.x;n0.z=n.z;}else{const g=level.normal(p.x,p.y+1,p.z,.4),h=hypot(g[0],g[2]);if(h>.2){n0.x=g[0]/h;n0.z=g[2]/h;}}
    gauge.draw(dt,{sign:q,word:carryCourse.WORD[q.name]||'',y:body.jolts.foot.y,ahead:body.jolts.foot.ahead,y2:body.jolts.foot.y2,lean:0,f:Math.atan2(n0.x,n0.z)});
  }
  // ---------- every step, every picture ----------
  const bites=[];let vdt=0;
  function step(dt){
    bites.length=0;if(climb.active)for(const h of C.hands)if(h.st==='stuck')bites.push(h.at);if(ropes.swinging){const r=ropes.state.rope,q=r?r.s.at:ropes.hangs&&ropes.hangs();if(q)bites.push(q);}/* SWING: you hang on him by it (HARPOON, SLIDE: or by one of its ropes) */
    body.step(dt,climb.active||ropes.swinging,bites);feel(dt);
    // (He stands then; you go down beside him.)
    if(chute.open&&!p.ground&&!climb.active&&!S.wait&&!level.trip/* JOURNEY: there one glides back to the rock */){const f=level.floorAt(p.x,p.z,p.y,0);F.sink+=((body.near.ready(14,0)?R.sink(min(p.y-(f>-1e3?f:-99),60)):0)-F.sink)*(1-exp(-dt*(body.near.ready(14,0)?1.6:6)));const y=p.y-F.sink*dt;if(!level.insideBody(p.x,y,p.z,1.8))p.y=y;}else F.sink=0;
  }
  level.part=()=>chute.open?3:ropePart(p)?ropePart(p)/* SWING */:S.seam&&!S.walk.rate?2:S.here<0?1:0;
  go(0);dark=1;
  return Object.assign(Object.create(room),{full:body,ropePart,drag:body.free,halt(){room.halt();say('giantAir',0);},go,runs,places:PL,get at(){return at;},get run(){return run;},
    // (Until the rock round you is there you stay where you are, and the first picture stays: without hands, for nothing has told them yet what they hold.)
    handless:()=>S.wait,
    body(dt){fight.state.weapon=fight.state.from='none';if(S.wait)return true;return room.body(dt);},hold(dt){if(S.wait){p.vx=p.vy=p.vz=0;return;}room.hold(dt);/* SWING */},
    key,update(dt){step(dt);vdt+=dt;if(S.here>=0&&!S.wait&&run){total+=dt;run.t+=dt;}room.update(dt);},
    view(camera){
      if(S.wait&&!vdt)body.rest();/* START */const dt=min(.1,vdt);vdt=0;camera.rotation.z+=S.roll;camera.position.add(S.off);room.view(camera);
      {const l=C.hands.filter(h=>h.st==='stuck'),n=C.n||l[0]&&l[0].n,g=n||S.here<0?null:level.normal(p.x,p.y+1,p.z,.4),m=ropes.swinging||safe()/* CRYSTALS */?swingRules.STILL/* SWING */:body.jolts.M.S;flesh.step(dt,{blow:m.blow,heave:m.heave,feet:p.ground&&C.mode==='free'||C.footed,held:l.some(h=>h.deep),n:n||(g?{x:g[0],z:g[2]}:null)});flesh.on(camera,p.yaw);flesh.arms(room.arms);}
      // (After it: sway keeps the eye out of the rock.)
      sway(camera,dt);
      room.arms.pose(C,camera);tellMove(dt);
      dark=S.wait?min(1,dark+dt*8):max(0,dark-dt*2.2);const o=Math.round(dark*40)/40;if(veil.style.opacity!==String(o))veil.style.opacity=o;
      name=max(0,name-dt);const q=PL[at],n=min(1,name*1.5).toFixed(2);if(title.style.opacity!==n){title.style.opacity=n;title.textContent=q.title+' · '+R.many(q.high)+' m';}
      readout(dt);
    }});
}
