'use strict';
// JAM THE WHEELS: a train of great old gear wheels, let into his armour: oak, iron-bound, each as high as two or three men. They turn too fast to climb: a pick is thrown out, a body is pushed off. A rope stick thrown where two of them bite is pulled in between the teeth: they stop with a jerk, and stand, and strain. While they stand one climbs over them. The wood cracks three times, then it breaks, and they turn on.
// jamRules: how large, how it turns, what is solid (pure, Node-tested: tests/jam-wheels-tests.js); jamWork(o): one train: jam(mesh, ..), step(dt), F(x, y, z), what(x, y, z).
// jamWheels(level, list, o): hangs any number of them into a level: after its bolts and armour, before its demo is made. How they look: jam-wheels-look.js, how they sound: jam-wheels-sound.js, the test room: jam-wheels-room.js.
// list: {u, v: the middle of the first, great wheel (the wall's own metres), wheels: 2 or 3, turn: aside from the wall (degrees), size, speed: of the teeth (m/s), holds: s until a stick breaks, mirror: 1: the other way round, out: farther out (m), wall: its id}. jamRules.NUMBERS: least, most, step, first. o: {place(q, u, v, out), out(q, u, v), along(q, u, v)}.
// Its own metres: x to the right, y up, z out of him, from the middle of the great wheel. Bearings: 0 right, a quarter turn: up.
const jamRules=(()=>{
  const {sin,cos,abs,min,max,hypot,PI,atan2,round}=Math,D=PI/180,TAU=2*PI;
  // PITCH: from tooth to tooth (m); TIP, ROOT: a tooth stands so far over the line where they meet, and its foot so far under it; WIDTH: half a tooth there, SLOPE: so much narrower with each metre outwards.
  const PITCH=.671,TIP=.25,ROOT=.29,WIDTH=.152,SLOPE=.13;
  // BACK, FRONT: a wheel's two sides; RIM: how wide its ring of oak is; WEB: so far the boards lie back behind it, ARM: half an arm's width, ARMS: so far the arms lie back; HUB: the iron in its middle, so wide, HUBZ: so far before the ring.
  const BACK=-.36,FRONT=.36,RIM=.46,WEB=.15,ARM=.17,ARMS=.04,HUB=.42,HUBZ=.13;
  // The ring of bronze round them all: GAP: from the tips to it, WIDE: how wide, HIGH: so far it stands out; SOFT: how round it runs from one wheel to the next; FILL: between it and the tips nobody falls in deeper than this.
  const GAP=.30,WIDE=1.0,HIGH=.12,SOFT=1.3,FILL=-.28;
  // BEAM: the oak bearer on the ring over the last wheel: half as long, so high over the tips, half as high, so far before the ring: a pick holds in it always: from there one gets over the ring.
  const BEAM={w:1.25,up:.80,h:.19,z:.26};
  // How thick the struts are that bear the ring (half; jamWork: STRUTS).
  const STRUT=.17;
  // The train: [teeth, arms, at what bearing it sits on the one before].
  const TRAIN=[[22,6,0],[14,4,45*D],[18,5,125*D]];
  // ZONE: a stick that comes so near to where two bite is pulled in (m). SPEEDS UP so fast (m/s2). OFF: from this speed on nobody holds on (m/s).
  const ZONE=.95,GAIN=2.5,OFF=1.05;
  // CRACKS: when it cracks, in parts of how long it holds; GIVES: so far the teeth jump each time (m), CREEP: and so far they press on in each second. RUNG: how it springs as it stops dead.
  const CRACKS=[.55,.75,.90],GIVES=.055,CREEP=.006,RUNG=[44,7.5];
  const NUMBERS=[['wheels','Wheels',2,3,1,2],['turn','Turned',-35,35,1,0,'°'],['size','How big',.7,1.3,.05,1],['speed','Its teeth go',2,6,.5,4,'m/s'],['holds','A stick holds',4,20,1,9,'s'],['mirror','The other way round',0,1,1,0],['out','Further out',-1,3,.1,0,'m']];
  const own=e=>{const o={u:e.u||0,v:e.v||0,wall:e.wall};for(const [k,,a,b,,f] of NUMBERS)o[k]=max(a,min(b,Number.isFinite(e[k])?e[k]:f));o.wheels=round(o.wheels);o.mirror=round(o.mirror);return o;};
  // (Sharp sum of two distances: a corner between them.)
  const cap=(a,b)=>a>0&&b>0?hypot(a,b):max(a,b),smin=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return min(a,b)-h*h*k*.25;};
  // The wheels of a train: {N, R, tip, root, arms, x, y, dir: +1 against the clock, a0: where its first tooth stands}; where they bite: {i, j, x, y, b: the bearing from i to j, cx, cy: the way to the side where the teeth close}.
  function train(n,mirror){
    const W=[],M=[];for(let i=0;i<n;i++){const [N,arms,b0]=TRAIN[i],R=N*PITCH/TAU,w={N,R,tip:R+TIP,root:R-ROOT,arms,x:0,y:0,dir:0,a0:0};
      if(!i){w.dir=mirror?1:-1;w.a0=.1;}
      else{const v=W[i-1],b=mirror?PI-b0:b0,d=v.R+R,st=TAU/v.N,q=TAU/N;w.x=v.x+cos(b)*d;w.y=v.y+sin(b)*d;w.dir=-v.dir;let u=(b-v.a0)/st;u-=Math.floor(u);w.a0=b+PI-(.5-u)*q;M.push({i:i-1,j:i,x:v.x+cos(b)*v.R,y:v.y+sin(b)*v.R,b,cx:sin(b)*v.dir,cy:-cos(b)*v.dir});}
      W.push(w);}
    return {W,M};
  }
  // Metres to a wheel's outline with its teeth, seen from its middle, turned by a (flat).
  function teeth(w,a,x,y){const r=hypot(x,y);if(r>w.tip+.6)return r-w.tip;const st=TAU/w.N;let f=(atan2(y,x)-a)/st;f-=round(f);const s=abs(f*st)*r-(WIDTH-SLOPE*(r-w.R));return min(r-w.root,max(s*.96,r-w.tip));}
  return {D,TAU,PITCH,TIP,ROOT,WIDTH,SLOPE,BACK,FRONT,RIM,WEB,ARM,ARMS,HUB,HUBZ,GAP,WIDE,HIGH,SOFT,FILL,BEAM,STRUT,TRAIN,ZONE,GAIN,OFF,CRACKS,GIVES,CREEP,RUNG,NUMBERS,own,cap,smin,train,teeth};
})();

// One train, told in its own metres (at its size 1).
function jamWork(o={}){
  const R=jamRules,{sin,cos,abs,min,max,hypot,exp,atan2,PI,round,floor,ceil}=Math,n=R.own(o),{W,M}=R.train(n.wheels,n.mirror),V=n.speed/n.size,P=R.PITCH,{cap}=R;
  // st: 'runs', 'catch' (a stick is in: they turn on to where it lies fast between two teeth), 'held'. s: how far the teeth have gone (m), v: how fast; g: so far they have pressed on since they were stopped, e, ev: how it springs.
  // sticks: {m: where it is, Q: [x, y] there, from: {at, d} as it came, d: how it lies (into him), k: 0..1 pulled in, T: s of its life gone, cracks, bend, ref}.
  const C={st:'runs',s:0,v:V,g:0,e:0,ev:0,to:0,s0:0,t:0,free:99,held:0,sticks:[],events:[],a:W.map(w=>w.a0),count:0};
  const tell=(e,d)=>C.events.push({e,...d}),place=()=>{const s=C.s+C.g+C.e;W.forEach((w,i)=>{C.a[i]=w.a0+w.dir*s/w.R;});};place();
  const angle=(i,s)=>W[i].a0+W[i].dir*s/W[i].R;
  // Where a stick lies fast, the teeth having gone s: on the closing side, wood on both its sides. -> [x, y, how badly].
  function spot(m,s){const a=W[m.i],b=W[m.j],p=angle(m.i,s),q=angle(m.j,s),rx=cos(m.b),ry=sin(m.b);let best=[m.x+m.cx*.2,m.y+m.cy*.2,9];
    for(let t=.06;t<.46;t+=.03)for(let h=-.21;h<.22;h+=.03){const x=m.x+m.cx*t+rx*h,y=m.y+m.cy*t+ry*h,c=abs(R.teeth(a,p,x-a.x,y-a.y)-.035)+abs(R.teeth(b,q,x-b.x,y-b.y)-.035)+.25*abs(t-.20);if(c<best[2])best=[x,y,c];}return best;}
  for(const m of M){let b=9;for(let k=0;k<30;k++){const q=spot(m,k/30*P);if(q[2]<b){b=q[2];m.phase=k/30*P;}}}
  // A stick comes to where they bite (m: which place): at: where, d: which way it flew.
  function jam(m,at,d,ref=null){
    const k={m,from:{at:at.slice(),d:d.slice()},Q:[0,0],d:[0,0,-1],k:0,T:0,cracks:0,bend:0,t:0,seed:C.count++,ref},B=M[m];
    // (It keeps the way it flew, but not flatter than 40 degrees to the wheels; a second one leans to the other side.)
    {const l=hypot(d[0],d[1])||1,f=min(.62,l),side=C.sticks.some(q=>q.m===m)?-1:1;k.d=[d[0]/l*f*side,d[1]/l*f,0];k.d[2]=-Math.sqrt(1-k.d[0]**2-k.d[1]**2);}
    if(C.st==='runs'){C.st='catch';C.s0=C.s;const from=C.s+max(.05,C.v*.05);C.to=B.phase+ceil((from-B.phase)/P)*P;k.Q=spot(B,C.to).slice(0,2);}
    else{k.Q=spot(B,C.st==='catch'?C.to:C.s+C.g).slice(0,2);k.late=true;}
    C.sticks.push(k);tell('in',{k});return k;
  }
  function step(dt){
    let c=max(1,ceil(dt/.005));const h=dt/c;C.t+=dt;
    for(;c>0;c--){
      if(C.st==='runs'){C.v=min(V,C.v+R.GAIN*(.30+.70*min(1,C.v/1.2))*h);C.s+=C.v*h;C.free+=h;}
      else if(C.st==='catch'){C.v=max(.5,C.v);C.s+=C.v*h;const q=min(1,(C.s-C.s0)/(C.to-C.s0));for(const k of C.sticks)if(!k.late)k.k=q;if(C.s>=C.to){const v=C.v;C.s=C.to;C.v=0;C.st='held';C.held=0;C.e=0;C.ev=min(2.4,v*.55);tell('jam',{v});}}
      if(C.st==='held'){
        C.held+=h;C.g+=R.CREEP*h;const load=1/C.sticks.filter(k=>k.k>=1).length;
        for(const k of C.sticks){k.t+=h;if(k.k<1){k.k=min(1,k.k+h/.12);if(k.k>=1)tell('add',{k});continue;}
          k.T+=h*load;const u=k.T/n.holds;if(k.cracks<R.CRACKS.length&&u>=R.CRACKS[k.cracks]){k.cracks++;C.g+=R.GIVES;C.ev-=.9;tell('crack',{k,n:k.cracks});}
          const to=.05+.12*u+.13*k.cracks;k.bend+=(to-k.bend)*min(1,h*22);if(u>=1){k.gone=true;tell('snap',{k});}}
        if(C.sticks.some(k=>k.gone)){C.sticks=C.sticks.filter(k=>!k.gone);if(!C.sticks.length){C.st='runs';C.s+=C.g;C.g=0;C.v=0;C.free=0;tell('free',{});}}
      }
      C.ev-=(C.e*R.RUNG[0]**2+C.ev*2*R.RUNG[1])*h;C.e+=C.ev*h;if(C.st==='runs'){C.e*=exp(-h*9);C.ev*=exp(-h*9);}
    }
    place();
  }
  const into=(i,x,y)=>{const c=cos(C.a[i]),s=sin(C.a[i]),a=x-W[i].x,b=y-W[i].y;return [c*a+s*b,-s*a+c*b];},out=(i,x,y)=>{const c=cos(C.a[i]),s=sin(C.a[i]);return [W[i].x+c*x-s*y,W[i].y+s*x+c*y];};
  // How fast a place of a wheel goes (m/s).
  const speed=(i,x,y)=>{const w=W[i].dir*C.v/W[i].R;return [-w*(y-W[i].y),w*(x-W[i].x),0];};
  // Does nobody hold on to them now?
  const spins=()=>C.st!=='held'&&C.v>R.OFF;
  // ---------- what is solid ----------
  // Round it all: metres to the line of the tips, soft from wheel to wheel.
  function round_(x,y){let d=1e9;for(const w of W){const e=hypot(x-w.x,y-w.y)-w.tip;d=d>1e8?e:R.smin(d,e,R.SOFT);}return d;}
  const last=W[W.length-1],BY=last.y+last.tip+R.BEAM.up,beam=(x,y,z)=>{const a=max(abs(x-last.x)-R.BEAM.w,abs(y-BY)-R.BEAM.h),b=z-R.HIGH-R.BEAM.z;return cap(a+.03,b+.03)-.03;};
  // STRUTS: where his rock lies far behind the ring, one sees what bears it: from its side down and outwards into the rock: [from, to] each.
  const STRUTS=[];for(const w of W)for(const a of [-90,-135,-45,180,0].map(d=>d*PI/180)){const r=w.tip+R.GAP+R.WIDE,c=cos(a),s=sin(a),x=w.x+c*r,y=w.y+s*r;if(abs(round_(x,y)-R.GAP-R.WIDE)<.12&&STRUTS.every(q=>hypot(q[0][0]-x,q[0][1]-y)>2.2))STRUTS.push([[x-c*.22,y-s*.22,-.32],[x+c*1.5,y+s*1.5,-4.9]]);}
  const struts=(x,y,z)=>{let d=1e9;for(const [a,b] of STRUTS){const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=x-a[0],q=y-a[1],r=z-a[2],t=max(0,min(1,(p*u+q*v+r*w)/(u*u+v*v+w*w)));d=min(d,hypot(p-u*t,q-v*t,r-w*t)-R.STRUT);}return d;};
  const disc=(w,x,y,z)=>cap(hypot(x-w.x,y-w.y)-w.tip,max(z-R.FRONT,R.BACK-z));
  function wheel(i,x,y,z){
    const w=W[i],a=x-w.x,b=y-w.y,r=hypot(a,b);if(r>w.tip+.8||z>R.FRONT+.9)return cap(r-w.tip,z-R.FRONT-R.HUBZ);const f=z-R.FRONT;
    let d=cap(R.teeth(w,C.a[i],a,b),max(f,R.BACK-z));if(r<w.root-.1){d=max(d,-1e9);const ring=cap(w.root-R.RIM-r,f);d=max(d,r<w.root-R.RIM?ring:f);
      d=min(d,cap(r-w.root+.2,f+R.WEB),cap(r-R.HUB,f-R.HUBZ));const st=R.TAU/w.arms;let q=(atan2(b,a)-C.a[i])/st;q=(q-round(q))*st;d=min(d,cap(max(abs(r*sin(q))-R.ARM,-r*cos(q)),f+R.ARMS));}
    return d;
  }
  // moving false: as if the turning wheels were not there.
  function F(x,y,z,moving=true){
    const c=round_(x,y),o=max(c-R.GAP-R.WIDE,z-.6);if(o>1)return z<1?min(o,struts(x,y,z)):o;const q=c-R.GAP;
    let d=min(cap(max(-q,q-R.WIDE)+.07,z-R.HIGH+.07)-.07,cap(q,z-R.FILL),beam(x,y,z),z<1?struts(x,y,z):9);
    if(z<1.8){const s=spins();if(!s||moving)for(let i=0;i<W.length;i++){const e=s?disc(W[i],x,y,z):wheel(i,x,y,z);if(e<d)d=e;}}
    return d*.94;
  }
  // What is met there: {which: 'wheel' (i: which one), 'beam', 'ring', holds, spins} or null: nothing of it.
  function what(x,y,z,e=.09){
    if(z<.2&&struts(x,y,z)<e)return {which:'ring',holds:false,spins:false};if(z>1.4||round_(x,y)>R.GAP+R.WIDE+.3)return null;let b=e,k=null;const s=spins();for(let i=0;i<W.length;i++){const q=s?disc(W[i],x,y,z):wheel(i,x,y,z);if(q<b){b=q;k=i;}}
    if(beam(x,y,z)<b)return {which:'beam',holds:true,spins:false};
    if(k!==null)return {which:'wheel',i:k,spins:s,holds:!s&&hypot(x-W[k].x,y-W[k].y)>R.HUB+.04};return F(x,y,z)<e?{which:'ring',holds:false,spins:false}:null;
  }
  // Where a stick that strikes there is pulled in: which place, or -1.
  const bite=(x,y,z)=>{if(z<-.8||z>1.4)return -1;let b=-1,d=R.ZONE;M.forEach((m,i)=>{const e=hypot(x-m.x,y-m.y);if(e<d){d=e;b=i;}});return b;};
  function anew(){Object.assign(C,{st:'runs',v:V,g:0,e:0,ev:0,free:99,sticks:[]});C.events.length=0;place();}
  return {C,n,W,M,V,jam,step,spot,angle,into,out,speed,spins,round:round_,STRUTS,struts,disc,wheel,beam,BY,F,what,bite,anew};
}

// ---------- into a level ----------
function jamWheels(level,list,o={}){
  const B=level.jams=level.jams||{list:[],play:null,o:{}};B.list.push(...list);Object.assign(B.o,o);if(B.hung)return level;B.hung=true;
  B.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];
  const demo=level.demo;level.demo=(scene,p,fight)=>jamPlay(scene,p,fight,level,B.o,demo(scene,p,fight));
  // What a pick meets: oak holds it while the wheels stand; while they turn it is thrown out; bronze and iron throw it back always.
  {const surface=level.surface;level.surface=(q,n)=>{const w=B.play&&B.play.whose(q);return w?{kind:w.holds?'wood':'bronze',tile:-1,lean:false}:surface(q,n);};}
  {const ray=level.rayHit;level.rayHit=(r,hit={})=>{const h=ray(r,hit)||hit;return B.play?B.play.faces(r,h):h;};}
  // One climbs onto no wheel: it would throw him.
  {const may=level.mayEdge;level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;const w=B.play&&B.play.whose({x,y:y-.05,z},.14);return !w||w.which!=='wheel';};}
  // His moves: whoever has a firm pick in the oak is held by it.
  const NO=[0,0,0],held=()=>!!B.play&&B.play.held();B.holds=m=>{const {drag,blow,heave,front}=m;m.drag=()=>held()?NO:drag();m.blow=()=>held()?NO:blow();if(heave)m.heave=()=>held()?0:heave();m.front=()=>!!B.play&&B.play.all()||!!front&&front();};
  // (level.grips: full-room.js asks it, and the frame of his parts hands it on: veteran-layers.js. The small room asks B.holds itself: giant-room.js.)
  (level.grips=level.grips||[]).push(B.holds);
  B.set=l=>{B.list=l.slice();if(B.play)B.play.make();};B.fits=e=>B.play?B.play.fits(e):'';return level;
}
// (To try it on him: ?level=veteran&jam=1, jam=2: three wheels; ?level=journey&climb=knee&jam=1, also hip, core, head.)
jamWheels.try=(level,id,n=1)=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],l=q.camps?q.camps[0]:q.ledges[0],mid=v=>q.camps?l.u:journeyRock.at(q).at0(v),more={wheels:n>1?3:2,wall:q.id};return jamWheels(level,[{u:mid(l.v+7),v:l.v+7,...more}],{tries:[7,9,12,5,16,20].flatMap(v=>[0,4,-4,8,-8].map(u=>({u:mid(l.v+v)+u,v:l.v+v,...more})))});};

// ---------- in the game: where they hang, what they do to you, what you do to them ----------
function jamPlay(scene,p,fight,level,o,room){
  const R=jamRules,{sin,cos,min,max,hypot,abs,random,exp,PI}=Math,climb=room.climb,C_=()=>climb.state,body=level.body||null,near=body&&body.near,K=level.space,B=level.jams,NO=[0,0,0],Y={x:0,y:1,z:0},say=(k,v,q,a)=>{if(typeof jamSound!=='undefined')jamSound.say(k,v,q,p,a);},xyz=q=>({x:q[0],y:q[1],z:q[2]});
  const place=o.place||((q,u,v,out)=>journeyRock.at(q).place(u,v,out||0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]),along=o.along||(q=>[q.s[0],0,q.s[1]]),pouch=()=>room.sticks||null;
  let all=[],old=[],shown=0,ghost=0;
  function hang(e){
    const q=B.wall(e),n=R.own(e),H=levelFrame(level,q&&q.part),k=n.size,a=n.turn*PI/180,N0=outward(q,e.u,e.v),s=along(q,e.u,e.v),Z=N0.map((v,i)=>v*cos(a)+s[i]*sin(a)),X=[Z[2],0,-Z[0]],root=place(q,e.u,e.v,0),O=root.map((v,i)=>v+Z[i]*n.out),W=jamWork(e);
    const c={e,n,H,O,X,Z,k,W,C:W.C,look:null,ready:false,away:99,bits:[]};
    c.own=v=>{const x=v[0]-O[0],y=v[1]-O[1],z=v[2]-O[2];return [(x*X[0]+z*X[2])/k,y/k,(x*Z[0]+z*Z[2])/k];};c.part=v=>[O[0]+(X[0]*v[0]+Z[0]*v[2])*k,O[1]+v[1]*k,O[2]+(X[2]*v[0]+Z[2]*v[2])*k];
    c.way=v=>[v[0]*X[0]+v[2]*X[2],v[1],v[0]*Z[0]+v[2]*Z[2]];c.back=v=>[v[0]*X[0]+v[2]*Z[0],v[1],v[0]*X[2]+v[2]*Z[2]];
    c.to=v=>c.own(frameAt(H.to,v));c.from=v=>frameAt(H.fro,c.part(v));c.turnTo=v=>c.way(frameWay(H.to,v));c.turnFrom=v=>frameWay(H.fro,c.back(v));
    // (ghost: just struck by a wheel: for that moment those that turn are not there for him.)
    c.F=(x,y,z)=>{const v=c.own([x,y,z]);return W.F(v[0],v[1],v[2],!(ghost>0))*k;};
    // The middle of it all, and how far it reaches (its own metres).
    {const l=W.W,x0=min(...l.map(w=>w.x-w.tip)),x1=max(...l.map(w=>w.x+w.tip)),y0=min(...l.map(w=>w.y-w.tip)),y1=max(...l.map(w=>w.y+w.tip));c.mid=[(x0+x1)/2,(y0+y1)/2,0];c.reach=hypot(x1-x0,y1-y0)/2+R.GAP+R.WIDE;}return c;
  }
  function make(){
    let_go();for(const c of all)if(c.look){c.look.gone();old.push(c.look);}all=B.list.map(hang);
    // What they are for hands, feet and shots. (near.js: S.also: solids that move, CRAB's line; a room: its list `more`.)
    if(near){near.S.also=(near.S.also||[]).filter(m=>!m.jam);for(const c of all)near.S.also.push({jam:true,part:c.H.n,F:c.F});}
    else{level.more=(level.more||[]).filter(f=>!f.jam);for(const c of all){const f=(x,y,z,d)=>{const e=c.F(x,y,z);return e<d?e:d;};f.jam=true;level.more.push(f);}}
    shown=0;
  }
  // The sticks in them fall out, before another list hangs there.
  function let_go(){const P=pouch();for(const c of all){for(const k of c.C.sticks)if(k.ref&&P){const l=P.state.sticks,i=l.indexOf(k.ref);if(i>=0)l.splice(i,1);}c.C.sticks.length=0;}}
  // On him: as far out as his rock needs it. -> false: it is not made there yet.
  const each=(c,f)=>{const {X,Z,k}=c;for(let x=-7;x<=7;x+=.5)for(let y=-7;y<=9;y+=.5){const q=c.W.round(x,y);if(q<R.GAP+R.WIDE)f([X[0]*x*k,y*k,X[2]*x*k],q);}};
  function seat(c){
    const {H,Z,O,k}=c;if(!H.made(c.part(c.mid),c.reach*k))return false;let most=-99;
    each(c,([x,y,z],q)=>{for(let h=7;h>-6;h-=.1)if(H.F(O[0]+x+Z[0]*h,O[1]+y,O[2]+z+Z[2]*h)<.03){most=max(most,h+(q<R.GAP?.95*k:-.05));break;}});
    if(most<-90)return false;for(let i=0;i<3;i+=2)O[i]+=Z[i]*(most+c.n.out);return true;
  }
  // May one hang there? '' yes; 'rock': too uneven: it would stand out too far; 'far': his rock is not made there yet.
  function fits(e){const c=hang(e);c.H.turn();if(o.place)return '';if(!seat(c))return 'far';let deep=0;each(c,([x,y,z],q)=>{if(q<R.GAP+.6)return;let h=0;while(h>-9&&c.H.F(c.O[0]+x+c.Z[0]*h,c.O[1]+y,c.O[2]+z+c.Z[2]*h)>.05)h-=.2;deep=max(deep,-h);});return deep>4.2?'rock':'';}
  function fit(c){
    if(!o.place&&!c.seated&&!(c.seated=seat(c)))return false;c.base=typeof THREE!=='undefined'?new THREE.Matrix4().set(c.X[0]*c.k,0,c.Z[0]*c.k,c.O[0],0,c.k,0,c.O[1],c.X[2]*c.k,0,c.Z[2]*c.k,c.O[2],0,0,0,1):null;
    if(scene&&typeof jamLook!=='undefined'&&typeof document!=='undefined')c.look=jamLook(scene,level,c);c.ready=true;return true;
  }
  // ---------- what is at a place of yours ----------
  const on=c=>c.ready&&c.H.on();
  function whose(q,e=.09){for(const c of all){if(!on(c))continue;const v=c.to([q.x,q.y,q.z]);if(v[2]>2||v[2]<-3||hypot(v[0]-c.mid[0],v[1]-c.mid[1])>c.reach+1)continue;const w=c.W.what(v[0],v[1],v[2],e/c.k);if(w){w.c=c;w.v=v;return w;}}return null;}
  const zone=q=>{for(const c of all){if(!on(c))continue;const v=c.to([q.x,q.y,q.z]),m=c.W.bite(...v);if(m>=0)return {c,m,v};}return null;};
  // (climb.js wants a wall to hang on: a tooth's side is told as its front, so far as it looks out at all.)
  function faces(r,h){if(!(h.dist<3))return h;const q={x:r.origin.x+r.direction.x*h.dist,y:r.origin.y+r.direction.y*h.dist,z:r.origin.z+r.direction.z*h.dist},w=whose(q,.05);if(!w||!w.holds)return h;const n=w.c.turnTo([h.nx,h.ny,h.nz]),v=[n[0]*.35,max(-.3,min(.3,n[1])),max(.8,n[2])],l=hypot(...v),m=w.c.turnFrom(v.map(e=>e/l));h.nx=m[0];h.ny=m[1];h.nz=m[2];return h;}
  // ---------- who hangs on a wheel ----------
  const hands=()=>C_().hands.filter(h=>h.st==='stuck'),times={jams:0,snaps:0,thrown:0,bats:0,rides:0};let rides=null;
  function look(){for(const h of C_().hands){
      if(h.st!=='stuck'){h.jam=null;h.told=null;h.oak=false;continue;}
      // (oak: also the beam over the last one: as he moves, it holds whoever hangs there.)
      if(h.told!==h.at){h.told=h.at;const w=whose(h.at,.13);h.oak=!!w&&w.holds;h.jam=w&&w.which==='wheel'?{c:w.c,i:w.i,a:w.c.W.into(w.i,w.v[0],w.v[1]),z:w.v[2],put:null}:null;}
      else if(h.jam&&h.jam.put){/* (the climbing has moved it: a light pick creeps) */const g=h.jam;if(hypot(h.at.x-g.put[0],h.at.y-g.put[1],h.at.z-g.put[2])>1e-5){const v=g.c.to([h.at.x,h.at.y,h.at.z]);g.a=g.c.W.into(g.i,v[0],v[1]);g.z=v[2];}}}}
  // They give a little under the picks: he goes with them.
  function carry(){
    const l=hands(),mine=l.filter(h=>h.jam);rides=mine.length?mine[0].jam:null;if(!mine.length)return;const k=1/l.length;let x=0,y=0,z=0;
    for(const h of mine){const g=h.jam,v=g.c.W.out(g.i,g.a[0],g.a[1]),w=g.c.from([v[0],v[1],g.z]);if(g.put){x+=(w[0]-h.at.x)*k;y+=(w[1]-h.at.y)*k;z+=(w[2]-h.at.z)*k;}h.at.x=w[0];h.at.y=w[1];h.at.z=w[2];g.put=w;}
    if(C_().footed||C_().mode==='mantle'||hypot(x,y,z)<1e-6)return;const X=p.x,Y0=p.y,Z=p.z,was=K.insideBody(X,Y0,Z,1.8);p.x+=x;p.y+=y;p.z+=z;if(!was&&K.insideBody(p.x,p.y,p.z,1.8)){p.x=X;p.y=Y0;p.z=Z;}
  }
  // They turn: whoever hangs on them, stands on them or comes too near is pushed off, out and the way the teeth go; never between them.
  function push(dt){
    ghost=max(0,ghost-dt);if(ghost>0)return;
    for(const c of all){if(!on(c)||!c.W.spins()||c.away>2.5)continue;let hit=null;
      if(rides&&rides.c===c)hit={i:rides.i,v:c.W.out(rides.i,...rides.a)};
      else for(const y of [.1,.45,.9,1.3,1.65]){const v=c.to([p.x,p.y+y,p.z]);for(let i=0;i<c.W.W.length&&!hit;i++)if(c.W.disc(c.W.W[i],...v)*c.k<.42)hit={i,v};if(hit)break;}
      if(!hit)continue;
      const s=c.W.speed(hit.i,hit.v[0],hit.v[1]),q=hypot(...s)||1,m=min(1,5/q)*.6*c.k,w=c.turnFrom([s[0]*m,s[1]*m,0]),n=c.turnFrom([0,0,1]),v={x:w[0]+n[0]*3.3,y:max(-2.5,min(3,w[1]))+1.2,z:w[2]+n[2]*3.3};
      ghost=.5;times.thrown++;for(const h of C_().hands)if(h.st==='stuck')h.jam=null;rides=null;if(climb.active)climb.fling(v);else Object.assign(p,{vx:v.x,vy:v.y,vz:v.z,ground:false,grace:0,fling:true,ropeFling:true,skid:false,sliding:false});
      const P=pouch();if(P&&P.swinging)P.letGo('lost');quake(1.5);say('knock',1,{x:p.x,y:p.y+1.2,z:p.z});return;}
  }
  // ---------- the rope stick ----------
  // (What a flying stick meets: where they bite it goes in; on a wheel that turns it is thrown back.)
  let known=null;function sees(){const P=pouch();if(!P||known===P)return;known=P;const f=P.world.surface;P.world.surface=(q,n)=>zone(q)?{kind:'wood',tile:-1}:f(q,n);}
  const LONG=typeof stickRules!=='undefined'?stickRules.LENGTH:.95,OUT=typeof stickRules!=='undefined'?stickRules.OUT:.65;
  // Where one lies now: its tail, the way it points (its own metres): k.k: how far it has been pulled in.
  function lies(c,k){
    const e=k.k*k.k*(3-2*k.k),f=k.from,a=[k.Q[0]-k.d[0]*OUT/c.k,k.Q[1]-k.d[1]*OUT/c.k,R.FRONT-.10-k.d[2]*OUT/c.k],b=[0,1,2].map(i=>f.at[i]-f.d[i]*OUT/c.k),t=a.map((v,i)=>b[i]+(v-b[i])*e),d=k.d.map((v,i)=>f.d[i]+(v-f.d[i])*e),l=hypot(...d)||1;return {tail:t,d:d.map(v=>v/l)};
  }
  function sticks(dt){
    const P=pouch();if(!P)return;const S=P.state;
    for(const s of S.sticks){
      if(s.st==='in'&&s.met!==s.at){s.met=s.at;const z=zone(s.at),w=z?null:whose(s.at,.2);
        if(z){// It is taken out of the hand: that one is free for the climb at once.
          if(S.rope&&S.rope.s===s)P.letGo('swap');s.st='jam';s.drawn=true;s.jam=z.c.W.jam(z.m,z.v,z.c.turnTo([s.d.x,s.d.y,s.d.z]),s);s.jam.c=z.c;times.jams++;s.rope=min(s.rope||5,1.5);/* (not down before the face of whoever climbs there) */say('bite',1,s.at);}
        else if(w&&w.which==='wheel')s.wheel={c:w.c,i:w.i};}
      // One that sticks in a wheel is thrown out as it turns again.
      if(s.wheel&&s.st==='in'&&s.wheel.c.W.spins()){if(S.rope&&S.rope.s===s)P.letGo('lost');bat(s,s.wheel.c,s.wheel.i);s.wheel=null;}
      // One that struck a turning wheel: the teeth hurl it away.
      if(s.st==='fall'&&!s.drawn&&s.fell!==s.v){s.fell=s.v;const w=(s.age||0)<.1&&whose(s.at,.75);if(w&&w.which==='wheel'&&w.spins)bat(s,w.c,w.i);}
      if(s.st==='jam'){const c=s.jam.c;if(!on(c))continue;const q=lies(c,s.jam),t=c.from(q.tail),d=c.turnFrom(q.d);Object.assign(s.tail,xyz(t));s.d=xyz(d);s.at={x:t[0]+d[0]*OUT,y:t[1]+d[1]*OUT,z:t[2]+d[2]*OUT};if(s.jam.k<1)s.chain.wake();}
      // (Broken: nobody picks it up.)
      if(s.drawn&&s.st==='lie'){s.st='broke';s.gone=14;}if(s.st==='broke'&&(s.gone-=dt)<0)s.over=true;if(s.drawn&&s.st==='fall'&&s.at.y<p.y-70)s.over=true;
    }
    if(S.sticks.some(s=>s.over))S.sticks=S.sticks.filter(s=>!s.over);
  }
  function bat(s,c,i){const v=c.to([s.at.x,s.at.y,s.at.z]),q=c.W.speed(i,v[0],v[1]),w=c.turnFrom(q),n=c.turnFrom([0,0,1]);s.fell=s.v={x:w[0]*.8+n[0]*(4+2*random()),y:w[1]*.8+1.5,z:w[2]*.8+n[2]*(4+2*random())};s.w={x:9*(random()-.5),y:6,z:14*(random()<.5?-1:1)};if(s.st==='in'){s.st='fall';s.age=0;const m=LONG/2-OUT;s.at={x:s.at.x+s.d.x*m+n[0]*.4,y:s.at.y+s.d.y*m,z:s.at.z+s.d.z*m+n[2]*.4};}times.bats++;say('bat',1,s.at);wood(s.at,n,8);}
  // ---------- what one sees and hears of it ----------
  const f0=room.chips||room.fx,OAK=[.42,.30,.18],PALE=[.72,.55,.33],DUST=[.50,.43,.33],RUST=[.34,.17,.08],nn=n=>({x:n[0],y:0,z:n[2]});
  const quake=k=>{if(room.shake)room.shake.k=max(room.shake.k||0,k);},wood=(q,n,m,k)=>{if(f0)f0.chips(q,nn(n),m,{size:.03,life:1.4,speed:2.6,tint:PALE,...k});},dusty=(q,n,m,k)=>{if(f0)f0.dust(xyz(q),nn(n),m,{size:.07,life:1.8,tint:DUST,...k});};
  if(f0){const {mark}=f0;f0.mark=(e,d)=>{const q=d&&d.at,w=q&&whose(q,.13);if(!w||w.which!=='wheel')return mark(e,d);
      // A pick on a wheel that turns: struck aside, with a rattle. (In the oak no mark: it turns on.)
      if(e==='bounce'&&w.spins){times.bats++;say('bat',.9,q);quake(1.3);wood(q,w.c.turnFrom([0,0,1]),7,{tint:OAK});const s=w.c.turnFrom(w.c.W.speed(w.i,w.v[0],w.v[1]));f0.chips(q,{x:s[0]*.2,z:s[2]*.2},4,{size:.02,life:.8,speed:4,tint:[.95,.66,.30]});}};}
  function tells(c){for(const e of c.C.events.splice(0)){
      const k=e.k,m=k?c.W.M[k.m]:c.W.M[0],q=c.from(k?[k.Q[0],k.Q[1],R.FRONT+.05]:[m.x,m.y,R.FRONT]),at=xyz(q),n=c.turnFrom([0,0,1]),d=c.away,mine=rides&&rides.c===c,far=r=>max(0,1-d/r);
      if(e.e==='jam'){say('jam',min(1.1,.5+e.v*.15),xyz(c.from([m.x,m.y,.3])));quake((mine?2:2.4)*far(26));for(const s of c.C.sticks){const w=xyz(c.from([s.Q[0],s.Q[1],R.FRONT+.05]));wood(w,n,16);wood(w,n,8,{tint:OAK,size:.05,speed:1.6});}
        // Dust runs off all of them, rust out of the hubs.
        if(d<40)for(const [i,w] of c.W.W.entries()){for(let j=0;j<16;j++){const a=random()*2*PI,r=w.root-.1+random()*.4;dusty(c.from([w.x+cos(a)*r,w.y+sin(a)*r,R.FRONT]),n,2,{size:.06+.07*random(),speed:.5});}if(f0)f0.chips(xyz(c.from([w.x,w.y-R.HUB,R.FRONT+.1])),nn(n),4,{size:.03,life:1.5,speed:.5,tint:RUST});}}
      else if(e.e==='add'){say('add',.8,at);wood(at,n,9);}
      else if(e.e==='crack'){say('crack',.6+.2*e.n,at,{n:e.n});quake((mine?.7+.35*e.n:.4)*far(20));wood(at,n,5+4*e.n);if(d<30)for(let j=0;j<5;j++){const a=random()*2*PI,w=c.W.W[0];dusty(c.from([w.x+cos(a)*w.root,w.y+sin(a)*w.root,R.FRONT]),n,1,{speed:.4});}}
      else if(e.e==='snap'){times.snaps++;say('snap',1,at);quake((mine?1.8:1.2)*far(24));wood(at,n,22,{speed:4.5});wood(at,n,8,{size:.06,speed:3});broken(c,k);}
      else if(e.e==='free')say('free',.9,xyz(c.from([m.x,m.y,.3])));
      if((e.e==='jam'||e.e==='snap')&&typeof giantNoise!=='undefined'&&giantNoise.make)giantNoise.make(at,25,'wood',3);/* (noise.js: who has ears; without that file: nothing) */}}
  // Two halves: the one with the rope goes on as a stick that falls (rope-stick.js), the other one is a bit of ours.
  function broken(c,k){
    const q=lies(c,k),n=c.turnFrom([0,0,1]),t=c.from(q.tail),d=c.turnFrom(q.d),h=LONG/2,s=k.ref,r=()=>random()-.5;if(s){Object.assign(s,{st:'fall',age:.2,jam:null,half:true,d:xyz(d),at:{x:t[0]+d[0]*h,y:t[1]+d[1]*h,z:t[2]+d[2]*h},v:{x:n[0]*3.4+r()*2,y:1.6,z:n[2]*3.4+r()*2},w:{x:r()*12,y:r()*6,z:r()*12}});s.fell=s.v;s.chain.wake();}
    const a=c.part([0,1,2].map(i=>q.tail[i]+q.d[i]*LONG*.72/c.k)),N=c.back([0,0,1]);c.bits.push({at:a,d:c.back(q.d),v:[N[0]*2.6+r()*2,2.2,N[2]*2.6+r()*2],w:[r()*16,r()*8,r()*16],t:0});if(c.bits.length>4)c.bits.shift();
  }
  function bits(c,dt){for(const b of c.bits){b.t+=dt;b.v[1]-=17*dt;for(let i=0;i<3;i++)b.at[i]+=b.v[i]*dt;const w=hypot(...b.w)*dt,u=b.w.map(v=>v*dt/(w||1)),C=cos(w),S=sin(w),g=(u[0]*b.d[0]+u[1]*b.d[1]+u[2]*b.d[2])*(1-C),e=b.d;b.d=[e[0]*C+(u[1]*e[2]-u[2]*e[1])*S+u[0]*g,e[1]*C+(u[2]*e[0]-u[0]*e[2])*S+u[1]*g,e[2]*C+(u[0]*e[1]-u[1]*e[0])*S+u[2]*g];
      if(c.H.F(...b.at)<.05){b.v=b.v.map(v=>v*-.25);b.v[1]=max(b.v[1],.6);b.w=b.w.map(v=>v*.5);b.at[1]+=.05;}}c.bits=c.bits.filter(b=>b.t<4);}
  // ---------- the hints (the arms' five stay the last) ----------
  const H0=level.hints?level.hints.length-5:0,part=level.part,urgent=level.urgent,TAUGHT=o.taught??2,told=[0,0];let hint=-1,left=0;
  if(level.hints&&part){level.hints.splice(H0,0,'They turn too fast to climb. A rope stick, <kbd>X</kbd>, thrown where two of them bite, stops them','It cracks: get off them!');level.part=q=>{const i=part(q);return left>0&&(hint===1||i===0)?H0+hint:i;};level.urgent=()=>left>0||!!urgent&&urgent();}
  const tell=(i,s)=>{if(told[i]++<TAUGHT){hint=i;left=s;}};
  // ---------- each step ----------
  // As they turn: iron on iron, now and then a spark where two bite: there one looks.
  function sparks(c,dt){if(c.C.st!=='runs'||!c.W.spins()||c.away>28||!f0||(c.glint=(c.glint||0)-dt)>0)return;c.glint=.10+.55*random();const m=c.W.M[random()*c.W.M.length|0],q=c.from([m.x+m.cx*(.05+.2*random()),m.y+m.cy*(.05+.2*random()),R.FRONT-.05-.3*random()]),n=nn(c.turnFrom([.3*(random()-.5),0,1]));f0.chips(xyz(q),n,2+(random()*4|0),{size:.018,life:.55,speed:2.6,tint:[1,.70,.30]});if(random()<.4)dusty(q,n,1,{size:.05,speed:.5});}
  let clock=0,warmed=1,shy=0;
  function step(dt){
    if(body&&body.S.wait)return;clock+=dt;left=max(0,left-dt);sees();
    if(o.tries&&(o.next=(o.next||0)-dt)>0)return;
    if(o.tries&&all[0].H.turn()&&on({ready:true,H:all[0].H})){o.next=.25;let good=null,far=false;for(const e of o.tries){const w=fits(e);if(!w){good=e;break;}far=far||w==='far';}if(good||!far){good=good||o.tries[0];console.log('jam: hangs at',JSON.stringify(good));o.tries=null;B.list=[good];make();}else return;}
    for(const c of all){c.H.turn();if(c.H.on()&&!c.ready)fit(c);}
    look();
    for(const c of all){if(!on(c))continue;
      const v=c.to([p.x,p.y+1,p.z]);c.away=hypot(max(0,c.W.round(v[0],v[1])),max(0,v[2]-R.FRONT))*c.k;if(c.away>170){c.W.C.events.length=0;}
      c.W.step(dt);tells(c);bits(c,dt);sparks(c,dt);
      if(c.C.st==='runs'&&c.away<7&&!times.jams&&(shy+=dt)>1.2){shy=-6;tell(0,4);}if(rides&&rides.c===c&&c.C.sticks.length&&c.C.sticks.every(k=>k.cracks>1))tell(1,1.6);}
    carry();push(dt);sticks(dt);if(rides)times.rides+=dt;
  }
  // ---------- each picture ----------
  let then=performance.now();const A=typeof THREE!=='undefined'?new THREE.Matrix4():null,F4=A&&new THREE.Matrix4();
  function view(camera){room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;const P=pouch();
    for(const c of all){const yes=c.ready&&c.H.turn()&&c.look&&c.away<420;if(!yes){if(c.look)c.look.view(dt,null);continue;}
      const l=c.C.sticks.map(k=>({...lies(c,k),k:k.k,bend:k.bend,cracks:k.cracks,T:k.T}));
      // (The broken ones that still lie or fall about: told in its own metres, too.)
      if(P)for(const s of P.state.sticks)if(s.half&&(s.c===c||!s.c&&(s.c=c)))l.push({tail:c.to([s.tail.x,s.tail.y,s.tail.z]),d:c.turnTo([s.d.x,s.d.y,s.d.z]),half:1});
      for(const b of c.bits)l.push({mid:c.own(b.at),d:c.way(b.d),half:2});
      c.look.view(dt,A.copy(c.base).premultiply(F4.fromArray(c.H.fro)),l,clock,camera);}
    if(old.length&&++shown>20&&all.every(c=>c.look||!c.H.near)){for(const l of old)l.free();old=[];}
    // (Its sounds are made ahead, one at a time.)
    if(typeof jamSound!=='undefined'){if((warmed-=dt)<0&&all.some(c=>c.ready&&c.away<90))warmed=jamSound.warm()?.25:1e9;
      jamSound.hum(all.filter(on).map(c=>({v:c.C.v/4,pull:c.C.st==='held'?min(1,.35+.65*max(0,...c.C.sticks.map(k=>k.T/c.n.holds))):0,q:xyz(c.from(c.mid))})),p);}}
  make();
  const api={make,fits,whose,faces,zone,times,fit,sticks,anew(){let_go();for(const c of all)c.W.anew();},get rides(){return rides;},get ghost(){return ghost;},held:()=>hands().some(h=>h.deep&&h.oak)&&!C_().footed,all:()=>{const l=hands();return l.length>0&&l.every(h=>h.jam);}};
  Object.defineProperty(api,'list',{get:()=>all});B.play=api;
  return Object.assign(Object.create(room),{jams:api,body(dt){step(dt);return room.body(dt);},key(code){if(code==='Minus'||o.key&&code===o.key&&!(pouch()&&pouch().state.near)){api.anew();if(code!=='Minus')return 'eat';}return room.key(code);},view,halt(){room.halt();if(typeof jamSound!=='undefined')jamSound.halt();}});
}
if(typeof module!=='undefined')module.exports={jamRules,jamWork,jamWheels};
