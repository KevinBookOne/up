'use strict';
// THE BOUNCING SHOT (?level=bounce; on him: polishedIron): round shields of polished iron on arms of iron, left from the war: with them his guard sent the sun's light round his corners. A bullet that meets one flies on as light would, and so one shoots round a corner. One sees it beforehand: it is a mirror (what one sees in it is what the bullet hits), and aimed at it throws a thin ray of light and a bright spot to where the bullet will go. Rusty ones (rough) look like what they are: a bullet only rings off.
// bounceRules: the numbers, the way of a bullet, what is solid, how a shield rocks when it is hit (pure, Node-tested).
// polishedIron(level, list, o): so many of them on his walls, on the walking giant and in rooms: it hangs itself round level.demo, level.surface, level.mayEdge. An entry: {u, v, turn, tip, out, size, rough, wall}, or in a room {at: [x, y, z], n: [x, 0, z], ..}: a place on the rock and the way out of it.
// How it looks: bounce-look.js; its sounds: bounce-sound.js; its room: bounce-room.js.
const bounceRules=(()=>{
  const {min,max,abs,sin,cos,hypot,atan2,asin,sqrt,exp,ceil,PI}=Math;
  // MOST: so many times one bullet bounces at most; FAR: so far a bullet goes (m); FLAT: flatter than this (sine) it only glances off: it still bounces, but never from behind the plane. THICK: the disc; ARM: how thick its arm is; BACK: how far behind the disc the arm ends.
  const MOST=3,FAR=80,THICK=.15,ARM=.075,BACK=.34,NUMBERS={turn:[-100,100,0],tip:[-80,80,0],out:[.45,4,1.2],size:[.5,1.6,.95],rough:[0,1,0]};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const own=e=>{const q={...e};for(const k in NUMBERS){const [a,b,c]=NUMBERS[k],v=+e[k];q[k]=Number.isFinite(v)?min(b,max(a,v)):c;}return q;};
  // Which way its face looks: N: straight out of the rock, S: along it (both level); turn: aside, towards S; tip: up (degrees). -> its own axes X, Y, Z (Z: out of the face).
  function axes(N,S,turn,tip){const a=turn*PI/180,b=tip*PI/180,Z=unit([N[0]*cos(a)*cos(b)+S[0]*sin(a)*cos(b),sin(b),N[2]*cos(a)*cos(b)+S[2]*sin(a)*cos(b)]),X=unit(cross(abs(Z[1])>.985?[-N[0],0,-N[2]]:[0,1,0],Z));return {X,Y:cross(Z,X),Z};}
  // The numbers with which one at C throws what comes from `from` to `to`.
  function aim(C,N,S,from,to){const Z=unit(add(unit(sub(from,C)),unit(sub(to,C))));return {turn:atan2(dot(Z,S),dot(Z,N))*180/PI,tip:asin(max(-1,min(1,Z[1])))*180/PI};}
  const bounce=(d,n)=>unit(add(d,n,-2*dot(d,n)));
  // Where a ray meets a disc (C, its axes f, R): {t, x, y, front} or null.
  function disc(C,f,R,o,d){const k=dot(d,f.Z);if(abs(k)<1e-5)return null;const t=dot(sub(C,o),f.Z)/k;if(!(t>.02))return null;const p=sub(add(o,d,t),C),x=dot(p,f.X),y=dot(p,f.Y);return x*x+y*y>R*R?null:{t,x,y,front:k<0};}
  // The way of a bullet from o along d. world: meets(o, d): the nearest shield {t, i, n, bright: it bounces there, ..} or null; stops(o, d): {t, what}: whatever else is in the way. -> {legs: [{o, d, t, hit}], o, d: its last way, end: what}
  function way(world,o,d,most=MOST){
    const legs=[];let end=null;
    for(let i=0;;i++){const s=world.stops(o,d),h=world.meets(o,d);
      // (A shield is solid, too: what stops the bullet there is the shield itself.)
      if(h&&h.t<s.t+.3&&!(s.what==='target'&&s.t<h.t)){legs.push({o,d,t:h.t,hit:h});if(!h.bright||i>=most){end='iron';break;}const p=add(o,d,h.t),r=bounce(d,h.n),c=dot(r,h.n);o=add(p,r,min(.9,max(.03,.11/max(.12,c))));d=r;continue;}
      legs.push({o,d,t:min(FAR,s.t),hit:null});end=s.t<FAR?s.what||'rock':null;break;}
    const l=legs[legs.length-1];return {legs,o:l.o,d:l.d,end,bounces:legs.length-1};
  }
  // How far to a bar from p to q.
  const bar=(P,p,q,r=ARM)=>{const e=sub(q,p),w=sub(P,p),k=max(0,min(1,dot(w,e)/(dot(e,e)||1)));return hypot(w[0]-e[0]*k,w[1]-e[1]*k,w[2]-e[2]*k)-r;};
  // How far to its iron (m), in its own metres: x, y, z from the middle of its face; arm: [[x,y,z] ..]: where its arm runs.
  function solid(x,y,z,R,arm){
    const a=hypot(x,y)-R,b=abs(z+THICK/2-.03)-THICK/2;let d=max(a,b)<0?max(a,b):hypot(max(0,a),max(0,b));
    for(let i=1;i<arm.length;i++)d=min(d,bar([x,y,z],arm[i-1],arm[i]));
    return d;
  }
  // It rocks on its pin: S: {a: [about Y, about X] (rad), v}; a hit at x, y (of R) pushes it.
  const ROCK={k:900,c:13,push:.95};
  const still=()=>({a:[0,0],v:[0,0]});
  function hit(S,x,y,R){S.v[0]-=ROCK.push*x/R;S.v[1]-=ROCK.push*y/R;const l=.32*ROCK.push;/* (one in its very middle shakes it, too) */S.v[0]-=x<0?-l:l;S.v[1]-=y<0?-l:l;}
  function rock(S,dt,pull=[0,0]){const n=max(1,ceil(dt*240)),h=dt/n;for(let i=0;i<n;i++)for(let k=0;k<2;k++){S.v[k]+=(-(S.a[k]-pull[k])*ROCK.k-S.v[k]*ROCK.c)*h;S.a[k]+=S.v[k]*h;}return S;}
  const rocked=(f,S)=>{if(abs(S.a[0])+abs(S.a[1])<1e-6)return f;const Z=unit(add(add(f.Z,f.X,S.a[0]),f.Y,S.a[1])),X=unit(sub(f.X,Z.map(v=>v*dot(f.X,Z))));return {X,Y:cross(Z,X),Z};};
  return {MOST,FAR,THICK,ARM,BACK,NUMBERS,ROCK,own,axes,aim,bounce,disc,way,bar,solid,still,hit,rock,rocked,dot,add,sub,unit,cross};
})();

// ==================== in a level ====================
function polishedIron(level,list,o={}){
  const B=level.polished=level.polished||{list:[],play:null,o:{}};B.list.push(...list);Object.assign(B.o,o);if(B.hung)return level;B.hung=true;
  B.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];
  // Iron: no pick holds in it, no hand finds an edge on it. On him it is one solid with his rock (level-solid.js), one for each part of him that has a wall; a room that stands still asks level.more itself (bounce-room.js).
  const demo=level.demo,on=level.walls&&typeof levelSolid!=='undefined'?levelSolid(level,[...new Set(level.walls.map(q=>q.part))].map(part=>({part,kind:'bronze',F:(x,y,z,d)=>B.play?B.play.solid(x,y,z,d,part):d}))):null;
  level.demo=(scene,p,fight)=>{const room=demo(scene,p,fight);if(on)on.attach();return bouncePlay(scene,p,fight,level,B.o,room);};
  if(!on){const surface=level.surface;level.surface=(q,n)=>B.play&&B.play.near(q,.13)?{kind:'bronze',tile:-1,lean:n.y<-.3}:surface(q,n);}
  if(!on){const may=level.mayEdge;level.mayEdge=(x,y,z)=>(!may||may(x,y,z))&&!(B.play&&B.play.near({x,y:y-.05,z},.35));}
  if(!on)(level.more=level.more||[]).push((x,y,z,d)=>B.play?B.play.solid(x,y,z,d):d);
  B.set=l=>{B.list=l.slice();if(B.play)B.play.make();};B.fits=e=>B.play?B.play.fits(e):'';return level;
}

// To try it on him: ?level=veteran&part=foot&bounce=1: left of the first camp a bright shield, and under the rim of its ledge a clay pot nobody sees from there: only in the shield; bounce=2: a rusty one behind it, too.
polishedIron.TRY={pot:{u:316,v:-540.26,out:1.8,drop:.9,size:1.2},shields:[{u:309.5,v:-536.76,out:1.6,size:1.2,turn:66.1,tip:-23.2},{u:307,v:-533.6,out:2.0,size:.9,rough:1,turn:70,tip:-25}]};
polishedIron.try=(level,n,q)=>{const T=polishedIron.TRY;if(typeof clayPots!=='undefined')clayPots(level,[{...T.pot,wall:q.id}],{again:9});return polishedIron(level,T.shields.slice(0,n).map(e=>({...e,wall:q.id})));};

// ---------- in the game: where they hang, what a bullet does there (browser only) ----------
function bouncePlay(scene,p,fight,level,o,room){
  const R=bounceRules,{sin,cos,min,max,hypot,abs,random,exp,PI}=Math,{dot,add,sub,unit}=R,body=level.body||null,B=level.polished,DRAWS=typeof document!=='undefined'&&typeof ironLook!=='undefined'&&!!(level.world||level.outside),M_=()=>body?body.jolts.M:room.course&&room.course.M||null;
  const say=(k,v,q,e)=>{if(typeof bounceSound!=='undefined')bounceSound.say(k,v,{x:q[0],y:q[1],z:q[2]},p,e);};
  let all=[],old=[],shown=0,clock=0;const light=DRAWS?ironLight(scene):null;
  function hang(e,i){
    const q=B.wall(e),n=R.own(e),H=levelFrame(level,q&&q.part),N=unit(e.n?[e.n[0],0,e.n[2]]:[q.n[0],0,q.n[1]]),S=e.n?[N[2],0,-N[0]]:unit([q.s[0],0,q.s[1]]),root=e.at?e.at.slice():journeyRock.at(q).place(e.u,e.v,0),f=R.axes(N,S,n.turn,n.tip);
    return {i,e,n,H,part:q?q.part:null,N,S,root,rest:f,f,C:add(root,N,n.out),R:n.size,bright:n.rough<.5,sway:R.still(),scars:[],ready:false,arm:[],look:null,glint:.7+i*1.37%3};
  }
  function make(){for(const b of all)if(b.look){b.look.gone();old.push(b.look);}all=B.list.map(hang);shown=0;}
  // From yours into his part's metres and back.
  const into=(b,v)=>frameAt(b.H.to,v),from=(b,v)=>frameAt(b.H.fro,v),turned=(b,v)=>frameWay(b.H.to,v),back=(b,v)=>frameWay(b.H.fro,v);
  // How far from Q along -N the rock is; null: none within `far`.
  function down(b,Q,far=7){for(let k=0;k<far;){const v=b.H.F(Q[0]-b.N[0]*k,Q[1],Q[2]-b.N[2]*k);if(v>=b.H.FAR-.01)return null;if(v<.02)return k;k+=max(.02,min(.4,v*.7));}return null;}
  // Where the rock really is there: the wall's numbers know it only roughly; its foot under the end of the arm.
  function seat(b){
    if(!b.H.made(b.root,3))return false;const k=down(b,add(b.root,b.N,5),12);if(k===null)return false;b.root=add(b.root,b.N,5-k);b.C=add(b.root,b.N,b.n.out);
    const E=add(b.C,b.rest.Z,-R.BACK),j=down(b,E,b.n.out+4);if(j===null)return false;b.end=E;b.foot=add(E,b.N,-j);b.long=j;
    const l=v=>{const d=sub(v,b.C);return [dot(d,b.rest.X),dot(d,b.rest.Y),dot(d,b.rest.Z)];};b.arm=[[0,0,-.1],l(E),l(add(E,b.N,-j-.1))];
    // (a strut under a long arm)
    b.strut=null;if(j>1.25){const a=add(E,b.N,-min(j*.62,1.5)),c=[a[0],a[1]-min(j*.62,1.5)*.95,a[2]],m=down(b,add(c,b.N,.6),4);if(m!==null)b.strut=[a,add(c,b.N,.6-m)];}
    b.ready=true;if(DRAWS)b.look=ironLook(scene,level,b);return true;
  }
  // May one stand there? '' yes; 'far': his rock is not made there yet; 'rock': no rock to hold it, or its disc would be in the rock.
  function fits(e){const b=hang(e,0),d=DRAWS;b.H.turn();if(!b.H.made(b.root,3))return 'far';const k=down(b,add(b.root,b.N,5),12);if(k===null)return 'rock';const C=add(add(b.root,b.N,5-k),b.N,b.n.out);for(let a=0;a<8;a++){const s=sin(a*PI/4)*b.R,c=cos(a*PI/4)*b.R,q=add(add(C,b.rest.X,c),b.rest.Y,s);if(b.H.F(...q)<.08)return 'rock';}return '';}

  // ---------- what a bullet meets ----------
  const on=b=>b.ready&&b.H.on(),ray={origin:new THREE.Vector3(),direction:new THREE.Vector3()},aimRay=new THREE.Ray();
  const world={
    meets(a,d){let best=null;for(const b of all){if(!on(b))continue;const A=into(b,a),D=turned(b,d);if(hypot(...sub(b.C,A))>R.FAR+3)continue;const h=R.disc(b.C,b.f,b.R,A,D);if(h&&(!best||h.t<best.t))best={...h,b,n:h.front?b.f.Z:b.f.Z.map(v=>-v),bright:h.front&&b.bright};}if(best)best.n=back(best.b,best.n);return best;},
    stops(a,d){aimRay.origin.set(...a);aimRay.direction.set(...d);const h=fight.hitScan(aimRay);return {t:h.what?h.dist:1e9,what:h.what};}};
  function trace(a,d){if(!world.meets(a,d))return null;const w=R.way(world,a,d);return w.legs[0].hit?w:null;/* (a shield behind rock is none) */}
  // climb-room.js: a shot. -> the ray it is on in the end (for all that asks what it hits).
  let flown=[];
  function shot(r){
    const a=[r.origin.x,r.origin.y,r.origin.z],d=[r.direction.x,r.direction.y,r.direction.z],w=trace(a,d);if(!w)return r;let far=0;
    for(const l of w.legs){far+=l.t;if(!l.hit)continue;const {b,x,y}=l.hit,q=add(l.o,l.d,l.t);R.hit(b.sway,x*(l.hit.front?1:-1),y,b.R);if(l.hit.front){b.scars.unshift([x/b.R,y/b.R,clock,random()*6.28]);b.scars.length=min(6,b.scars.length);}
      if(l.hit.bright){B.bounced=(B.bounced||0)+1;say('ring',1,q,{wait:far/600});sparks(q,back(b,b.f.Z),R.bounce(l.d,l.hit.n),far);}else dull(q,l.hit.n);}
    if(light&&w.bounces>0){const m=[a[0]+cos(p.yaw)*.16+d[0]*.7,a[1]-.13+d[1]*.7,a[2]-sin(p.yaw)*.16+d[2]*.7],P=[m];for(const l of w.legs)P.push(add(l.o,l.d,l.t));flown.push({P,t:0,end:w.end});if(flown.length>3)flown.shift();}
    B.last={bounces:w.bounces,end:w.end,at:add(w.o,w.d,w.legs[w.legs.length-1].t)};
    return new THREE.Ray(new THREE.Vector3(...w.o),new THREE.Vector3(...w.d));
  }
  const f0=(r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;})(room);
  // Sparks fly on the bullet's new way; a rusty one lets go of its rust.
  function sparks(q,n,d,far){fight.spark(new THREE.Vector3(...add(q,n,.05)),'rock',14);if(light)light.burst(add(q,n,.03),d,n);}
  function dull(q,n){if(!f0)return;const at={x:q[0]+n[0]*.05,y:q[1]+n[1]*.05,z:q[2]+n[2]*.05},m={x:n[0],y:n[1],z:n[2]};f0.chips(at,m,14,{size:.035,speed:2.4,life:.9,tint:[.42,.20,.09]});f0.dust(at,m,18,{size:.17,speed:1.3,life:1.5,tint:[.66,.47,.33]});}

  // ---------- what is solid ----------
  function solidIn(b,A,d){const v=sub(A,b.C);if(hypot(...v)-max(b.R+.2,b.long+R.BACK+.4)>=d)return d;if(b.strut)d=min(d,R.bar(A,...b.strut,.055));return min(d,R.solid(dot(v,b.rest.X),dot(v,b.rest.Y),dot(v,b.rest.Z),b.R,b.arm));}
  // (in the metres of that part of him; in the room's own there)
  function solid(x,y,z,d=1e9,part=null){for(const b of all)if(b.ready&&b.part===part)d=solidIn(b,[x,y,z],d);return d;}
  function nearIt(q,e){for(const b of all)if(on(b)&&solidIn(b,into(b,[q.x,q.y,q.z]),e+.01)<e)return b;return null;}

  // ---------- each step ----------
  function step(dt){
    clock+=dt;const m=M_(),v=m?m.S.drag:[0,0,0];
    for(const b of all){b.H.turn();if(!b.H.on())continue;if(!b.ready){if(!seat(b))continue;}
      // (His own moves only make it shiver.)
      const g=turned(b,v),k=.00035;R.rock(b.sway,dt,[-dot(g,b.rest.X)*k,-dot(g,b.rest.Y)*k]);b.f=R.rocked(b.rest,b.sway);}
  }
  // ---------- each picture ----------
  let then=typeof performance!=='undefined'?performance.now():0,seen=0,path=null,lamp=null;const A=DRAWS?new THREE.Matrix4():null,P4=DRAWS?new THREE.Matrix4():null;
  const L=DRAWS&&(level.world||level.outside)?levelLight(level):null,slot=L?L.slots(1):null;
  function eye(){return [[p.x,p.y+(p.eye||1.68),p.z],[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)]];}
  function view(camera){
    room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;if(!DRAWS)return;camera.updateMatrixWorld();const E=new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld).toArray();
    if(L){L.tick('bounce',dt);L.step();}
    // Where the bullet would go now. (Its light comes at once and goes softly.)
    const w=trace(...eye()),good=w&&w.legs[0].hit.bright&&w.legs[0].t<70;if(good)path=w;seen=good?min(1,seen+dt/.10):max(0,seen-dt/.22);light.begin();
    if(path&&seen>0){const k=seen*seen*(3-2*seen),last=path.legs[path.legs.length-1],end=add(last.o,last.d,last.t),hot=path.end==='target';
      path.legs.forEach((l,i)=>{if(l.hit&&l.hit.bright){const q=add(l.o,l.d,l.t),n=l.hit.n;light.star(add(q,n,.10),max(.20,hypot(...sub(q,E))*.030)*(1+.12*sin(clock*9+i)),clock*.25+i,[.92,.97,1.],k*(i?.8:1));}if(i)light.beam(add(l.o,l.d,-.1),add(l.o,l.d,l.t),k*(1-.2*(i-1)),hot,l.t);});
      if(path.end&&path.end!=='iron'){let n=last.d.map(v=>-v);if(path.end==='rock'&&level.normal){const g=level.normal(...end);if(g.every(Number.isFinite)&&dot(g,last.d)<-.05)n=unit(g);}const far=hypot(...sub(end,E));light.spot(add(end,n,.05),n,max(.17,far*.012),k,hot,clock);
        if(slot){const c=hot?[3.4,1.9,.7]:[6.4,6.0,5.2],q=add(end,n,.36),b=path.legs[0].hit.b;slot.set(0,body?into(b,q):q,1.7,c.map(v=>v*k*(body?.6:1)),body?{part:b.H.n,at:into(b,q)}:undefined);lamp=true;}}
      else if(path.end==='iron')light.star(add(end,last.d,-.05),.16,0,[1,.62,.34],k*.7);}
    if((!path||seen<=0||!path.end||path.end==='iron')&&lamp){slot.set(0,null);lamp=null;}
    // The bullet itself: a streak that runs along its way, bend by bend.
    for(const f of flown){f.t+=dt;light.streak(f.P,f.t);}flown=flown.filter(f=>f.t<.42);
    all.forEach(b=>{if(!b.look)return;const here=b.H.turn(),far=hypot(...sub(from(b,b.C),E));b.away=far;if(!here||far>420){b.look.put(null);return;}
      A.fromArray(b.H.fro);b.look.put(A,b,clock);
      // Bright iron catches the light now and then: seen from afar.
      if(b.bright&&far<90){b.glint-=dt;if(b.glint<-.55)b.glint=2.6+random()*2.2;const s=b.glint<0?sin(-b.glint/.55*PI):0,Z=back(b,b.f.Z);if(s>0&&dot(Z,sub(E,from(b,b.C)))>0){const q=from(b,add(add(add(b.C,b.f.X,-.50*b.R),b.f.Y,.56*b.R),b.f.Z,.05));light.star(q,max(.30,far*.034)*s,.5,[1,.97,.90],s*.85*(1-.75*seen));}}});
    light.end(camera,clock,dt);
    if(old.length&&++shown>20){for(const l of old)l.free();old=[];}
  }
  // What is seen in them: before each picture (level.paint; without one: the room's own).
  if(DRAWS){const mirrors=ironMirrors(level,{shields:()=>all.filter(b=>b.bright&&b.look&&b.look.on&&b.ready),light,hidden:()=>o.hidden?o.hidden():[]}),paint=level.paint;B.mirrors=mirrors;level.paint=(renderer,sc,camera,frame)=>{if(body)paint(renderer,sc,camera,frame);mirrors.draw(renderer,sc,camera);if(!body){if(paint)paint(renderer,sc,camera,frame);else{renderer.setRenderTarget(frame);renderer.render(sc,camera);}}};}
  make();
  const api={make,fits,shot,trace,eye,solid,near:nearIt,world,into,from,back,turned,get path(){return seen>0?path:null;},get seen(){return seen;},get list(){return all;},
    // The numbers with which number i throws what comes from `from` to `to` (both yours): for whoever places them.
    aim(i,a,c){const b=all[i];return R.aim(b.C,b.N,b.S,into(b,a),into(b,c));}};B.play=api;
  let warmed=1;
  return Object.assign(Object.create(room),{polished:api,body(dt){step(dt);return room.body(dt);},update(dt){room.update(dt);if(typeof bounceSound!=='undefined'&&(warmed-=dt)<0)warmed=bounceSound.warm()?.3:1e9;},view});
}
if(typeof module!=='undefined')module.exports={bounceRules,polishedIron,bouncePlay};
