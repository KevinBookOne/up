'use strict';
// SAFE ROOM (?level=safe): a 14 x 14 m stone shaft, 40 m tall, open to the sky. Behind its north wall, 2.6 m up, is the
// safe spot: a bright control room (12 x 12 m, 5 m high) reached through a mouth 5 m wide and 4 m high with a 1 m ledge
// in front. The player starts on the shaft floor with two pickaxes and climbs in as in the CLIMBING ROOM (climb-room.js).
// Above it the wall goes on to a lit "next" ledge 12 m higher. The swarm (crystal.js's crystalSwarm) pours out of four
// holes in the other walls. After the shield's grace they climb the ledge face into the room (a climbing surface,
// pillarRules.profile, pillar.js). The rules and the room's own system (shield, weapon rack, the computer) are in safe.js,
// its size, furniture and panels in safe-decor.js. Built from the temple's stone kit.
// safeLevel: the level (pure); buildSafeScene: its meshes; safeRoom: the play.
function safeLevel(){
  // (A place more on the rack than elsewhere: the assault rifle always lies there, beside the one or two weapons rolled.)
  const Z={...SAFE_SIZE,RACK:{...SAFE_SIZE.RACK,slots:[-11.2,-13.2,-15.2]}},S=sizedSafe(Z),{max,min,abs,hypot}=Math;
  const {W,T,CW,CH,CHH,MW,MH,ZF,ZB,LEDGE,NEXT_UP,TOP}=S;
  // The holes' half width, height and tunnel depth.
  const HW=1.2,HH=2.4,D=2.2;
  let seed=20261223;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const STONE=0,CARVED=1,DARK=2,FLOOR=3;
  const solids=[],boxes=[];
  function box(x0,x1,y0,y1,z0,z1,m=STONE,moss=.25){
    solids.push({t:0,x0,x1,y0,y1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,r:0,ax:0,a0:0,h0:0,k:0});
    boxes.push({x0,x1,y0,y1,z0,z1,m,moss,ry:0});
  }
  // A wall piece laid in courses, a carved band over the holes.
  function wall(x0,x1,z0,z1,y0,y1){
    const cuts=new Set([y0,y1]);
    for(const y of [1.75,HH,HH+.3,4.6,9,14,19,24,29,34,TOP])if(y>y0&&y<y1)cuts.add(y);
    const ys=[...cuts].sort((a,b)=>a-b);
    for(let i=0;i<ys.length-1;i++){
      const a=ys[i],b=ys[i+1],mid=(a+b)/2;
      box(x0,x1,a,b,z0,z1,mid>HH&&mid<HH+.3?CARVED:mid<1.75?DARK:STONE,.2);
    }
  }
  // Stone that only stops things (the room's panels and furniture are drawn by safe-decor.js).
  const solid=(x0,x1,y0,y1,z0,z1)=>{box(x0,x1,y0,y1,z0,z1);boxes.pop();};
  // The floor (under the tunnels too).
  box(-W-T-D-1,W+T+D+1,-1,0,-W-T,W+T+D+1,FLOOR,.35);
  // South, east and west walls with their holes (the places along each wall).
  const HOLES={S:[-3.5,3.5],E:[2.5],W:[2.5]};
  function side(f0,f1,alongX,at){
    const put=(u0,u1,y0,y1)=>alongX?wall(u0,u1,f0,f1,y0,y1):wall(f0,f1,u0,u1,y0,y1);
    let u=-W-T;
    for(const a of at){put(u,a-HW,-1,TOP);put(a-HW,a+HW,HH,TOP);u=a+HW;}
    put(u,W+T,-1,TOP);
  }
  side(W,W+T,true,HOLES.S);side(W,W+T,false,HOLES.E);side(-W-T,-W,false,HOLES.W);
  // The north wall either side of the mouth, full height; in the mouth the sill whose top is the room's floor, the
  // ledge out LEDGE into the shaft; over the mouth the rock up to the top.
  wall(-W-T,-MW,ZF,-W,-1,TOP);wall(MW,W+T,ZF,-W,-1,TOP);
  for(const [y0,y1,m,g] of [[-1,1.75,DARK,.2],[1.75,CH-.2,STONE,.15],[CH-.2,CH,CARVED,0]]){
    box(-MW,MW,y0,y1,ZF,-W,m,g);box(-MW-T,MW+T,y0,y1,-W,-W+LEDGE,m,g);
  }
  box(-MW,MW,CH+MH,CH+MH+.4,ZF,-W,CARVED,.05);
  wall(-MW,MW,ZF,-W,CH+MH+.4,TOP);
  // The room behind it: floor, sides, back and roof; its panels .08 thick, the wall of screens, the furniture.
  box(-CW-T,CW+T,CH-1,CH,ZB-T,ZF,CARVED,.05);
  box(-CW-T,-CW,CH,CH+CHH,ZB-T,ZF);box(CW,CW+T,CH,CH+CHH,ZB-T,ZF);
  box(-CW,CW,CH,CH+CHH,ZB-T,ZB);box(-CW-T,CW+T,CH+CHH,CH+CHH+T,ZB-T,ZF);
  const P=.08;
  solid(-CW,-CW+P,CH,CH+CHH,ZB,ZF);solid(CW-P,CW,CH,CH+CHH,ZB,ZF);solid(-CW,CW,CH,CH+CHH,ZB,ZB+P);
  solid(-CW,-MW,CH,CH+CHH,ZF-P,ZF);solid(MW,CW,CH,CH+CHH,ZF-P,ZF);
  const SC=Z.SCREEN;
  const furniture=[[SC.x-SC.width/2-.05,SC.x+SC.width/2+.05,0,CHH,ZB,ZB+Z.SCREEN_D],...safeDecorRules.solids(Z)];
  for(const [x0,x1,y0,y1,z0,z1] of furniture)solid(x0,x1,CH+y0,CH+y1,z0,z1);
  // The next safe spot: a ledge NEXT_UP over the chamber's floor, out of the wall over the chamber.
  const NY=CH+NEXT_UP;
  box(-1.6,1.6,NY-.45,NY,-W,-W+1.3,CARVED,.1);
  // The tunnels behind the holes : sides, roof and back.
  const holes=[];
  const put=(nx,nz,a)=>{
    const mx=nz?a:-nx*W,mz=nz?-nz*W:a;
    holes.push({mouth:[mx,mz],dir:[nx,nz],join:[mx+nx*2,mz+nz*2]});
    const back0=-W-D,back1=-W-T;
    if(nz){
      const z0=nz>0?back0-.5:W+T,z1=nz>0?back1:W+D+.5,zs=nz>0?[back0-.5,back0]:[W+D,W+D+.5];
      box(a-HW-.5,a-HW,0,HH+.5,z0,z1,DARK);box(a+HW,a+HW+.5,0,HH+.5,z0,z1,DARK);
      box(a-HW,a+HW,HH,HH+.5,z0,z1,DARK);box(a-HW,a+HW,0,HH,zs[0],zs[1],DARK);
    }else{
      const x0=nx>0?back0-.5:W+T,x1=nx>0?back1:W+D+.5,xs=nx>0?[back0-.5,back0]:[W+D,W+D+.5];
      box(x0,x1,0,HH+.5,a-HW-.5,a-HW,DARK);box(x0,x1,0,HH+.5,a+HW,a+HW+.5,DARK);
      box(x0,x1,HH,HH+.5,a-HW,a+HW,DARK);box(xs[0],xs[1],0,HH,a-HW,a+HW,DARK);
    }
  };
  for(const a of HOLES.S)put(0,-1,a);
  for(const a of HOLES.E)put(-1,0,a);
  for(const a of HOLES.W)put(1,0,a);
  // ---- where creatures go ----
  // The room's floor (clear of the furniture), its mouth and ledge (fy at CH), or the shaft floor (short of the walls
  // and the ledge block) and the tunnels.
  function walkable(x,z,fy=0){
    if(fy>=CH-.1){
      if(z>ZF-.15)return abs(x)<MW-.15&&z<-W+LEDGE-.05;
      return abs(x)<CW-.2&&z>ZB+.2&&!furniture.some(b=>x>b[0]-.1&&x<b[1]+.1&&z>b[4]-.1&&z<b[5]+.1);
    }
    if(abs(x)<W-.2&&abs(z)<W-.2)return !(abs(x)<MW+T+.2&&z<-W+LEDGE+.2);
    for(const h of holes){
      const [mx,mz]=h.mouth,[dx,dz]=h.dir,s=(x-mx)*dx+(z-mz)*dz,k=abs((x-mx)*dz-(z-mz)*dx);
      if(s>-D+.2&&s<.5&&k<HW-.2)return true;
    }
    return false;
  }
  // The ground under a point: the room's floor and the ledge (from just under its height), else the shaft floor.
  const groundAt=(x,z,y)=>abs(x)<(z<ZF?CW:MW+T)&&z<-W+LEDGE&&z>ZB&&y>=CH-.3?CH:0;
  // A flying creature inside the rock pushed out: kept in the room or its mouth when it is in it, off the ledge block's
  // top or face, inside the shaft's walls. null when it is in the open.
  function solidOut(p){
    let [x,y,z]=p;
    if(abs(x)<(z<ZF?CW+T:MW+T)&&z<-W+LEDGE&&y<CH){
      const up=CH+.05-y,out=-W+LEDGE+.05-z;
      return up<out?[x,CH+.05,z]:[x,y,-W+LEDGE+.05];
    }
    if(z<-W&&y>=CH&&y<CH+CHH&&abs(x)<(z<ZF?CW:MW)){
      const k=(z<ZF?CW:MW)-.25,nx=max(-k,min(k,x)),nz=max(ZB+.25,z);
      return nx!==x||nz!==z?[nx,y,nz]:null;
    }
    const L=W-.3,nx=max(-L,Math.min(L,x)),nz=max(-L,Math.min(L,z));
    return nx!==x||nz!==z?[nx,y,nz]:null;
  }
  // The ledge face as a climbing surface (pillarRules): a strip of shaft floor, a
  // rounded foot, up the face, over the edge and in along the ledge's top, where they step off onto the chamber floor.
  const ledge=(()=>{
    const P=pillarRules.profile(S.LEDGE_PROFILE),prof=pillarRules.prof,b=[0,0,-W+LEDGE],start=P.h[0];
    let exit=P.len,len=P.len;
    for(let i=0;i<P.n;i++)if(P.y[i]>=CH-.01&&P.h[i]<=-.6){exit=i*pillarRules.DS;break;}
    for(let i=0;i<P.n;i++)if(P.y[i]>=CH-.01&&P.h[i]<=-1.6){len=i*pillarRules.DS;break;}
    exit=Math.min(exit,len);
    return {name:'ledge',kind:'wall',P,len,exit,exitY:CH,stop:null,b,nIn:[0,0,1],a:[1,0,0],
      at(s,v){const [h,y,th,ty,nh,ny]=prof(P,s);return {p:[v,y,b[2]+h],n:[0,ny,nh],tu:[0,ty,th],tv:[1,0,0],mv:1};},
      fromFloor:(x,z)=>[start-(z-b[2]),x],sOf:(x,z)=>start-(z-b[2])};
  })();
  // The room's state as the swarm's hooks read it (safe.js keeps it): shield up (walk at it, climb its pile), climb
  // (after the grace: up the ledge into the chamber).
  const room={shield:false,climb:false};
  function assign(c,rand){c.goal={v:(rand()*2-1)*(MW-.8)};}
  function travel(c,m,pl){
    const to=(x,z)=>{const dx=x-m[0],dz=z-m[1],d=hypot(dx,dz);return d>1e-6?[dx/d,dz/d]:null;};
    // In the room: through the mouth, round the desk, at you.
    if(c.fy>=CH-.1)return to(...safeDecorRules.way(m[0],m[1],pl[0],pl[2],Z));
    if(room.shield)return to(S.CENTER[0],S.CENTER[2]);
    if(room.climb&&c.goal)return to(c.goal.v,-W+LEDGE+1.5);
    return to(pl[0],pl[2]);
  }
  function enter(c,m){
    if(!room.climb||c.fy>=CH-.1)return null;
    const [s,v]=ledge.fromFloor(m[0],m[1]);
    return s>=1&&s<2&&abs(v)<MW-.6&&c.w.feet.every(f=>ledge.fromFloor(f[0],f[1])[0]>.05)?ledge:null;
  }
  // Two crystal clusters in the shaft's side walls: three quick clicks each. gone: mined.
  const OUT=.22;
  const clusters=[{x:W-OUT,y:1.45,z:-1.2,n:[-1,0,0],gone:false},{x:-W+OUT,y:1.2,z:-1.8,n:[1,0,0],gone:false}];
  const START={x:0,y:0,z:-W+LEDGE+1,yaw:0,pitch:.35};
  // Where T puts you: the start, the ledge before the mouth, the next ledge.
  const LEDGES=[START,{x:0,y:CH,z:-W+.5,yaw:0,pitch:0},{x:0,y:NY,z:-W+.65,yaw:Math.PI,pitch:-.2}];
  // What a pick meets: stone; metal inside the mouth and the room (it bounces off); nothing at a crystal still there.
  const surface=q=>({kind:q.z<-W-.05&&q.z>ZB-.1&&q.y>CH-.1&&q.y<CH+CHH+.1&&abs(q.x)<CW+.1?'bronze':
    clusters.some(c=>!c.gone&&hypot(q.x-c.x,q.y-c.y,q.z-c.z)<.42)?'gone':'stone',tile:-1,lean:false});
  // The hints: this level's (safeRoom's part picks one), then climbRoom's five for the arms.
  const L='<kbd>LMB</kbd>',R='<kbd>RMB</kbd>';
  const HINTS=[L+R+' hold ½ s: grip the wall, one hand over the other','Pull up with <kbd>W</kbd> · <kbd>Space</kbd> at the glowing edge: onto the ledge','Three crystals under a screen: an upgrade',
    'Blue crystal: quick click it three times','<kbd>1</kbd> pickaxes back','Grip the wall beside the mouth: up to the light, round the ledge',
    'Left arm at full reach: click '+L+' to let go','Right arm at full reach: click '+R+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+L+' pickaxe back','<kbd>F</kbd> shoot · '+R+' pickaxe back'];
  const kit=stoneKit(solids,{org:-24,n:24,lim:-ZB+.5,area:24,waterY:-Infinity,top:TOP+20,bottom:-.5});
  const {floorAt,ceilingAt,slideCircle,insideBody,solidAt,rayDistance,rayHit,stats}=kit;
  const M=kit.movement;
  let tex=null;
  const level={
    name:'safe',title:'SAFE ROOM',goal:'Climb to the safe spot',
    note:'Test room: climb into the safe room; its shield holds 60 s, then breaks and stuns the swarm for 20 s. Take a weapon, buy one upgrade at the screens for 3 crystals.',
    live:false,bloomLuma:true,egg:null,clusters,
    // In hand at the start: 'none' of combat.js's weapons, the two picks (climb.js); 1 goes back to them. offerRack: the
    // offers are made of the player's own (upgradable) and what the rack holds.
    kit:['none','crystal'],hand:'none',climbs:true,upgradable:['pick','crystal','gun'],offerRack:true,rack:['rifle'],
    space:kit,surface,tiles:[],jars:[],LEDGES,LAND:NY,hints:HINTS,
    part:p=>S.inChamber(p.x,p.y,p.z)?room.shield?2:5:p.ground?0:1,
    ledgeAt:p=>p.ground?LEDGES.findIndex(q=>abs(p.y-q.y)<.3&&hypot(p.x-q.x,p.z-q.z)<1.7):-1,
    start:START,SNAP:kit.SNAP,hazardY:-Infinity,holes,solids,stats,W,TOP,CH,room,ledge,
    size:Z,pegs:[],ledges:[],coils:[],sacks:[],chalks:[],loot:null,
    swarm:{walkable,half:-ZB+.5,surfaces:[ledge],assign,travel,enter,groundAt,solid:solidOut,cap:S.CAP,shut:p=>room.shield&&S.inChamber(p.x,p.y,p.z)},
    demo:(scene,p,fight)=>safeTeach(p,fight,level,safeRoom(scene,p,fight,level)),
    floorAt,ceilingAt,slideCircle,insideBody,solidAt,rayDistance,rayHit,
    hazard:()=>false,height:(x,z)=>max(0,floorAt(x,z,TOP)),walkable,groundAt,solid:solidOut,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,
    groundBelow:(x,y,z)=>floorAt(x,z,y,0),
    // Where the turret may stand (as Level 1's).
    placeAt(x,z,y){const f=floorAt(x,z,y+.5);return f>-1e8&&abs(f-y)<.6&&!insideBody(x,f+.05,z,1.7)?f:null;},
    get map(){return tex||(tex=stoneNoise(rand));},
    buildScene:(scene,uniforms)=>buildSafeScene(scene,uniforms,level,{boxes,rand}),
  };
  return level;
}

// ---------- the safe room's meshes (browser only) ----------
// Daylight from the open top; the room's light out of its mouth, dim lamps over the shaft floor, a cool one at the next
// ledge.
// The way on: small lit marks up the wall over the chamber to a beacon on the next ledge.
function buildSafeScene(scene,shared,level,d){
  const V=THREE.Vector3,S=sizedSafe(SAFE_SIZE),{W,TOP,CH,MH,NEXT_UP}=S;
  const NY=CH+NEXT_UP;
  const lights=[[0,CH+2.2,-W-.2,.75,.9,1,7],[0,4,W-.6,1,.66,.36,12],[W-.6,4,0,1,.66,.36,11],[-W+.6,4,0,1,.66,.36,11],
    [0,NY+1.2,-W+1,.45,.75,1,9],[0,18,0,.5,.42,.34,14]];
  const FOG=new V(.15,.17,.17);
  const {U,common,lightsGLSL}=stoneScene(scene,shared,{boxes:d.boxes,lights,fog:FOG,fogDensity:.006,sun:new V(1,.94,.76),
    shaftDir:new V(.2,1,.3).normalize(),hole:{x0:-W,z0:-W,x1:W,z1:W},roof:TOP,egg:new V(0,-1000,0),
    bounce:[.3,.29,.26],floorStep:1000,cull:{xz:99,y0:-.99,y1:99},rand:d.rand});
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(60,60).rotateX(Math.PI/2).translate(0,TOP+6,0),
    new THREE.MeshBasicMaterial({color:new THREE.Color(1,.96,.82),side:THREE.DoubleSide})));
  // The marks: a chevron of two small glowing bars every 1.5 m from over the chamber's mouth to the next ledge.
  const markMat=new THREE.MeshBasicMaterial({color:new THREE.Color(.55,.85,1)});
  const marks=new THREE.Group();
  for(let y=CH+MH+1.4;y<NY-.6;y+=1.5){
    for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.BoxGeometry(.32,.06,.02),markMat);m.position.set(s*.12,y,-W+.012);m.rotation.z=s*.55;marks.add(m);}
  }
  scene.add(marks);
  // The beacon: a pale blue lamp on a post on the next ledge, with a soft halo.
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,.9,8),new THREE.MeshBasicMaterial({color:0x30363c}));post.position.set(0,NY+.45,-W+.6);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.16,16,10),new THREE.MeshBasicMaterial({color:new THREE.Color(.75,.95,1)}));lamp.position.set(0,NY+1.0,-W+.6);
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(170,225,255,.85)');gr.addColorStop(.3,'rgba(120,200,255,.3)');gr.addColorStop(1,'rgba(120,200,255,0)');
  g.fillStyle=gr;g.fillRect(0,0,64,64);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
  halo.scale.setScalar(2.2);halo.position.copy(lamp.position);
  scene.add(post,lamp,halo);
  level.beacon={lamp,halo};
  level.look={U,common,lightsGLSL};
  level.sceneStats={boxes:d.boxes.length,lights:lights.length};
}

// ---------- the swarm under fire ----------
// The creatures as the weapons meet them (level.foes): any hit kills. rayHit and shoot, as bomb-room.js's: the picks and both
// handguns; burn: the flame; blast: the rocket; freeze: the grenade; nearest: the turret. s(): the swarm (crystal.js);
// sealed(): no new ones come for the dead; dead(points): what is seen and heard of it.
function safeFoes(s,sealed=()=>false,dead=()=>{}){
  // R2: a shot this near a hub (squared) hits. OFF: a hub is never this far from its creature's centroid, which costs less.
  const {hypot,max}=Math,R2=.1,OFF=.8,FAR=(OFF+.32)**2,FREEZE=4,gap=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),point=q=>({x:q[0],y:q[1],z:q[2]});
  const near=(p,r)=>{const w=s();return w?w.list.filter(c=>gap(w.centroid(c),p)<r+OFF&&gap(w.hub(c),p)<=r):[];};
  let heat=0;
  function kill(list){
    const w=s(),gone=new Set(list),at=[];if(!w||!gone.size)return 0;
    let n=0;for(const c of w.list)if(gone.has(c))at.push(w.hub(c));else w.list[n++]=c;
    w.list.length=n;
    if(sealed())w.setCap(max(0,w.cap-at.length));
    if(at.length)dead(at);
    return at.length;
  }
  return {OFF,FREEZE,near,kill,
    rayHit(o,d){
      const w=s();let b=null;if(!w)return null;
      const off=q=>{const x=q[0]-o[0],y=q[1]-o[1],z=q[2]-o[2],t=x*d[0]+y*d[1]+z*d[2];return [t,x*x+y*y+z*z-t*t];};
      for(const c of w.list){if(off(w.centroid(c))[1]>FAR)continue;const [t,r]=off(w.hub(c));if(t>=0&&r<=R2&&(!b||t<b.dist))b={dist:t,foe:c};}
      return b;
    },
    shoot:h=>kill([h.foe])>0,
    // n: hits' worth of flame this step on each one in it (eye, dir, touches: flamethrower.js's); a whole one kills.
    // (Given out in lumps, some 30 a second: who is in it is looked up no oftener.)
    burn(n,eye,dir,touches){
      heat+=n;if(heat<.08)return 0;n=heat;heat=0;
      const w=s(),lit=w?w.list.filter(c=>flameRules.reaches(eye,dir,point(w.centroid(c)),.3+OFF)&&touches(point(w.hub(c)),.3)):[];
      for(const c of lit){c.frozen=0;c.burnt=(c.burnt||0)+n;}
      return kill(lit.filter(c=>c.burnt>=1));
    },
    blast(p,r,see){const w=s();return kill(near([p.x,p.y,p.z],r).filter(c=>see(point(w.hub(c)),.3)));},
    freeze(p,r){const l=near([p.x,p.y,p.z],r);for(const c of l)c.frozen=FREEZE;return l.length;},
    nearest(o,r,clear){const w=s(),l=near(o,r).map(c=>[gap(w.hub(c),o),c]).sort((a,b)=>a[0]-b[0]),q=l.find(([,c])=>clear(w.hub(c)));return q?q[1]:null;}};
}

// ---------- a weapon off the rack, or the two picks: never both ----------
// For any level made of climbRoom (room) with a rack (safe.js): it passes its keys, buttons, body, step and view through
// these. 1 puts the weapon away for the picks. On the wall there is no weapon (F: the handgun); if you climbed, it comes
// back by itself after BACK s on foot without using a pick (1 once more: it stays away).
function rackHands(p,fight,room){
  const W=fight.state,climb=room.climb,BACK=.8,HALF=.2,{min,max}=Math,armed=()=>W.weapon!=='none';
  let away='',hung=false,foot=0;
  // On the screen (hud.js): the weapon you took.
  const G=()=>typeof game!=='undefined'&&game?game:{},LOADS={
    rifle:()=>{const s=G().rifle.state;return {n:s.ammo,max:s.mag,load:s.load?1-s.load/rifleRules.RELOAD:0};},
    flame:()=>({n:Math.round(100*min(1,G().flame.state.fuel)),per:true}),rocket:()=>{const s=G().rocket.state;return {n:s.rockets,max:s.cap,load:s.load>0?1-s.load/rocketRules.LOAD:0};}};
  for(const id of ['rifle','flame','rocket'])screenHud.item(id,()=>G().WEAPONS&&G().WEAPONS.includes(id)?Object.assign(LOADS[id](),{hand:W.weapon===id}):null);
  // At the desk (on) all that is in hand, picks, handgun or weapon, goes down out of the view of its screens and sockets; it
  // stays up for USED s after each use of it. Drawn in the fight's own layer, which goes down as a whole.
  const USED=1;let down=0,used=0,was='';
  function rest(dt,on){
    const h=climb.state,q=W.weapon==='rifle'&&typeof game!=='undefined'&&game?game.rifle.state:null,now=[W.weapon,h.gun.hand,h.gun.shots].join();
    if(now!==was||W.held||W.swap||h.gun.load>0||q&&q.load>0||h.hands.some(a=>a.st!=='free'&&a.st!=='gun'))used=USED;
    was=now;used=max(0,used-dt);down=safeRules.resting(down,dt,on&&!used);fight.layer.position.y=-.5*down*down*(3-2*down);
  }
  return {armed,rest,
    // True: the key is game.js's (the weapon's fire and reload, a change of weapon).
    // (The handgun, a bomb, a stick: the weapon goes away for them.)
    key(code){
      if(climb.active)return false;
      if(code==='Digit1'){away=armed()?W.weapon:'';hung=false;return armed();}
      if(/^(Item:gun|KeyB|KeyX)$/.test(code)){if(armed()){away='';fight.select('none');}return false;}
      return code.startsWith('Item:')?game.WEAPONS.includes(code.slice(5)):armed()&&(code==='KeyF'||code==='KeyR');
    },
    // False: the button is game.js's (the weapon's trigger).
    mouse(button,down){if(!down)fight.trigger(false);return armed()?false:room.mouse(button,down);},
    body(dt){
      if(climb.active){W.swap=0;return room.body(dt);}
      if(armed()){climb.halt();climb.holster();}
      return climb.body(dt);
    },
    update(dt){
      if(armed())away='';
      if(!away)return;
      if(climb.active){hung=true;foot=0;return;}
      foot=p.ground&&climb.state.gun.hand<0&&climb.state.hands.every(h=>h.st==='free')?foot+dt:0;
      if(hung&&foot>=BACK){const w=away;away='';fight.select(w);}
    },
    // The picks go down and come up as combat.js's weapons do over a change (.4 s, half each). busy: 0..1, the left one
    // makes way for that hand.
    view(busy=0){
      const out=W.swap>HALF,picks=(out?W.from:W.weapon)==='none',k=W.swap?(out?2*HALF-W.swap:W.swap)/HALF:0,low=k*k*(3-2*k);
      for(const a of room.arms.arms){a.root.visible=a.root.visible&&picks;a.root.position.y=-.4*max(low,a.i?0:min(1,busy));}
      if(armed())room.mark.show(null);
    },
    reset(){away='';hung=false;down=fight.layer.position.y=0;}
  };
}

// ---------- the play (game.js: body, hold, mouse, key, look, view, render, update, halt) ----------
// climbRoom climbs, safeSystem (safe.js) runs the shield, the rack, the desk and the overstay. This joins them: the picks
// are in hand, or a weapon from the rack (combat.js's; its buttons then), never both; the crystals and the bubble.
function safeRoom(scene,p,fight,level){
  const {sin,cos,min,max,hypot}=Math,V=THREE.Vector3,SWIPE=climbRules.SWIPE,W=fight.state;
  const crystal=()=>typeof game!=='undefined'&&game?game.crystal:null;
  // An attack (ray) at a crystal, nothing nearer than limit in its way: true if it struck one (as climb-foes.js).
  level.struck=(ray,limit)=>{
    const c=crystal(),m=c&&c.mine&&c.mine.target(ray.origin,ray.direction);
    if(!m||m.dist>SWIPE||m.dist>limit||m.dist>level.rayDistance(ray)+.05)return false;
    const r=c.mine.strike(m,'pick');if(r&&r.breaks)level.clusters[m.i].gone=true;
    return !!r;
  };
  const eye=new V(),dir=new V(),part=level.part;
  level.part=q=>{
    if(hands.armed())return 4;
    const c=crystal();
    if(c&&c.mine){eye.set(p.x,p.y+(p.eye||1.68),p.z);dir.set(-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch));const m=c.mine.target(eye,dir);if(m&&m.dist<SWIPE)return 3;}
    return part(q);
  };
  const room=climbRoom(scene,p,fight,level),climb=room.climb,hands=rackHands(p,fight,room),safe=safeSystem(scene,p,fight,level);
  // Keys 2 and 3: the handgun, and what you took off the rack.
  level.places=()=>['gun',safe.state.taken[0]||null];
  const eaten=()=>safe.state.eaten>=0;

  // ---------- the creatures under fire ----------
  // With the shield down they lie there and the holes are shut: none come for the dead until the grace is over (safe.js).
  const swarm=()=>{const c=crystal();return c&&c.swarm;},fx=bombFx(scene,(x,y,z)=>y-level.floorAt(x,z,y+.3));
  let mess=0,clock=0;
  const foes=level.foes=safeFoes(swarm,()=>safe.state.broken&&!safe.state.released,at=>{
    mess=4;audio.bombSplat(min(1,.35+at.length*.06));
    const n=max(2,Math.floor(90/max(10,at.length)));
    for(const q of at){const a={x:q[0],y:q[1]+.1,z:q[2]};
      fx.rubble(a,n,{size:.07,speed:6,spread:.15,tint:[.82,.8,.78],life:3});fx.rubble(a,2,{size:.05,speed:5,spread:.1,tint:[.42,.05,.07],life:3});}
  });
  // The turret and the grenade ask the fight for the Caldera's one creature: here for these (as throat-gate.js does).
  const RANGE=9,MUZZLE=.75,seen=new V(),line=new THREE.Ray();let aim=null,looked=-1;
  fight.enemyTarget=()=>{
    const s=swarm(),q=game.turret.state,o=[q.x,q.y+MUZZLE,q.z];if(!s)return null;
    if(clock-looked>.1||!s.list.includes(aim)){
      looked=clock;
      aim=foes.nearest(o,RANGE,h=>{line.origin.set(...o);const d=line.direction.set(...h).sub(line.origin).length();line.direction.divideScalar(d);return fight.wallDistance(line)>d-.3;});
    }
    return aim?seen.set(...s.hub(aim)):null;
  };
  fight.damageEnemy=at=>{const s=swarm(),o=at.toArray(),d=c=>{const h=s.hub(c);return hypot(h[0]-o[0],h[1]-o[1],h[2]-o[2]);},l=foes.near(o,.4).sort((a,b)=>d(a)-d(b));return foes.kill(l.slice(0,1))>0;};
  fight.freezeAt=(at,r)=>foes.freeze(at,r);
  // The frozen: each in a lump of ice.
  const ICE=1500,ice=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.42,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:'varying vec3 w;void main(){vec4 q=instanceMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:'varying vec3 w;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w))),v=normalize(cameraPosition-w);float e=1.-abs(dot(n,v)),l=.6+.4*n.y;gl_FragColor=vec4(vec3(.62,.86,1.)*l+e*.25,.13+.5*e*e);}'}),ICE),iceM=new THREE.Matrix4(),iceQ=new THREE.Quaternion(),UP=new V(0,1,0);
  ice.frustumCulled=false;ice.visible=false;scene.add(ice);
  function drawIce(){
    const s=swarm();let n=0;
    if(s)for(const c of s.list)if(c.frozen>0&&n<ICE){const h=s.hub(c),k=c.size;ice.setMatrixAt(n++,iceM.compose(seen.set(...h),iceQ.setFromAxisAngle(UP,c.id*2.4),eye.set(k,k*.75,k)));}
    ice.visible=n>0;ice.count=n;if(n)ice.instanceMatrix.needsUpdate=true;
  }

  // ---------- the page ----------
  const css=document.createElement('style');
  css.textContent=`.level-safe #climbHint{top:calc(4.5vh + var(--u,2px)*46)}.level-safe #safePrompt{bottom:calc(var(--bars) + var(--u,2px)*38)}.level-safe #nade{bottom:var(--bars)}.level-safe #turret{bottom:calc(var(--bars) + 42px)}`;
  document.head.appendChild(css);
  // The Climbing Room's keys, without its two for testing, and this room's own.
  const nav=document.querySelector('nav.climb');
  if(nav){
    for(const s of [...nav.children])if(/Ledge down|Empty stamina/.test(s.textContent))s.remove();
    nav.insertAdjacentHTML('beforeend','<span>Blue crystal: quick click three times to mine it</span><span><kbd>Q</kbd> Bubble</span><span><kbd>E</kbd> Take a weapon · place or take off a crystal</span><span><kbd>K</kbd> Skip the shield to 12 s</span>');
  }

  // ---------- the bubble ----------
  // Q: it stays where it is put: before you, or on the wall beside you (the side with room for it), and holds you.
  function bubble(){
    const c=crystal();if(!c)return;
    const was=c.state.deployed;c.click(true);const b=c.state.bubble;if(!b||c.state.deployed===was)return;
    if(climb.active&&!climb.state.footed){
      const n=climb.stuck?climb.state.hands.find(h=>h.st==='stuck').n:{x:0,z:1};let s=cos(p.yaw)*n.z+sin(p.yaw)*n.x>=0?1:-1;
      if(level.rayDistance({origin:eye.set(p.x,p.y+1.5,p.z),direction:dir.set(n.z*s,0,-n.x*s)})<1.1)s=-s;
      b.c=crystalRules.onWall(p,n,s);
    }
  }

  // ---------- keys, buttons, step ----------
  function key(code){
    if(code==='Minus'){hands.reset();safe.reset();return room.key(code);}
    if(eaten())return code==='KeyM'?undefined:'eat';
    // (The turret, taken off the rack: its key in hand, E back.)
    if(code==='KeyE'&&game.turret&&game.turret.take())return 'eat';
    if(code==='Item:turret'&&!climb.active)return;
    if(code==='KeyE'||code==='KeyK'){safe.key(code);return 'eat';}
    if(code==='KeyQ'){bubble();return 'eat';}
    // Both hands are on the wall: no weapon, no turret.
    if(climb.active&&code.startsWith('Item:')&&code!=='Item:gun')return 'eat';
    // Left to game.js: on foot the weapon off the rack and 1, the pickaxes, if it is in hand; its reload; the swarm's size.
    if(hands.key(code)||code.startsWith('Bracket'))return;
    return room.key(code);
  }
  function mouse(button,down){
    if(eaten())return true;
    return hands.mouse(button,down);
  }
  function body(dt){
    if(eaten()){p.vx=p.vy=p.vz=0;return true;}
    return hands.body(dt);
  }
  const hold=dt=>{if(!eaten())climb.hold(dt);};
  // Every reset of the game (the first click on PLAY, -, EATEN) resets the crystal, and with it these.
  let hooked=false;
  function hook(){const c=crystal();if(hooked||!c)return;hooked=true;const r=c.reset;c.reset=()=>{r();climb.reset();fx.clear();fx.step(0);for(const q of level.clusters)q.gone=false;};}
  function update(dt){
    clock+=dt;hook();room.update(dt);safe.update(dt);
    if(mess>0){mess-=dt;fx.step(dt);}
    // An upgrade taken back takes its rounds along.
    const g=climb.state.gun;g.ammo=min(g.ammo,climbRules.mag());
    hands.update(dt);hands.rest(dt,safe.atDesk());
  }
  // (The left pick also makes way for the hand at the desk.)
  function view(camera){
    room.view(camera);
    const m=safe.state.move;hands.view(m?2*safeRules.motion(m.act,m.t).out:0);
    safe.view(camera);drawIce();
  }
  return Object.assign(Object.create(room),{key,mouse,body,hold,update,view,safe,render:safe.render,stats:safe.stats,state:safe.state});
}
// What the room teaches (teach.js): the room itself until you have been in, the desk while there is an upgrade to buy, the rifle on the rack.
function safeTeach(p,fight,level,room){
  const s=room.safe.state,Z=level.size,DESK=[0,level.CH+1.9,Z.DESK.z-Z.DESK.r0],RACK=[Z.RACK.x+.5,Z.RACK.y,Z.RACK.slots[0]],placed=()=>s.seats.some(q=>q.some(Boolean));
  return teachRoom(p,fight,level,room,seen=>({near:{shield:()=>s.t===null,
      upgrade:()=>level.room.shield&&s.bought<0&&(placed()||game.crystal.state.stock>0)&&seen('upgrade',[DESK]),rifle:()=>!s.taken.includes('rifle')&&seen('rifle',[RACK])},
    past:()=>[...s.t===null?[]:['shield'],...placed()||s.bought>=0?['upgrade']:[],...s.taken.includes('rifle')?['rifle']:[]]}));
}
