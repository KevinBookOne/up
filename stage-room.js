'use strict';
// STAGE 1 (?level=stage): safe room A at the bottom, a winding cave 40 m up, safe room B at the top.
// The cave is a stack of named pieces (STAGE_PIECES), in one FIXED order now. Each piece has its way in at bearing 0 and
// height 0 of its own and its way out `turn` degrees round and `high` metres up; a piece is turned so that its way in
// meets the one before, so they can be put in another order. It is climbed as the CLIMBING ROOM (climb-room.js), its
// crystals and sleepers are climb-foes.js's, its bombs bomb-room.js's (the rock breaks), the rooms safe.js's, and the
// clock, the rising ocean and the cover over the safe rooms are in stage.js and stage-ocean.js.
// stageLevel: the level (pure); buildStageScene: its meshes; stageRoom: the play.

// Bearings (degrees, clockwise seen from above) and heights (m) are the piece's own.
// shift: how far the shaft's middle moves over the piece, sway: how far it swings out and back [ahead, right];
// wide: how much wider its middle is. lips: rests on the way (as CLIMBING ROOM's LIPS), the last one the way out;
// pockets: side caves {f, y: floor, r, d: depth}; bridge: from lip a to lip b; tunnel: behind the back of a hollow, which only a bomb opens;
// patches: scattered bronze and crumbling stone [kind, f, y, along, up, how many]; crystals, sleepers: on the wall
// {f, y}, at a pocket's end {pocket}, or beside crystal n {at, off}; lamps: [f, y, out].
const STAGE_PIECES=[
  {name:'the foot',high:10.4,turn:100,shift:[1.2,-.3],sway:[.4,.3],wide:.9,
    lips:[{f:58,y:5.2,w:2.4,d:1.7,h:3.4},{f:100,y:10.4,w:2.6,d:1.5,h:3.2}],
    pockets:[{f:-112,y:.15,r:1.7,d:3.6},{f:165,y:6.6,r:1.5,d:2.8}],
    patches:[['bronze',30,2.7,1,.7,16],['crumble',72,3,.9,.8,14],['bronze',62,8.3,.9,.7,18],['crumble',92,8,1,.7,14]],
    crystals:[{pocket:0},{pocket:1}],sleepers:[{at:0,off:[1.2,.5]},{f:-60,y:7.4}],lamps:[[66,2.9,.7],[-75,3.2,.6],[165,3.4,.6],[30,7.6,.6],[120,8.4,.7]]},
  {name:'the bend',high:9.6,turn:75,shift:[-1.4,.9],sway:[.8,-.8],wide:.5,
    lips:[{f:44,y:4.9,w:2.4,d:1.5,h:3.2},{f:75,y:9.6,w:2.6,d:1.5,h:3.4}],
    pockets:[{f:-48,y:4.6,r:1.75,d:3.4,bomb:true},{f:-17,y:0,r:1.45,d:.95}],
    tunnel:{f0:-17,f1:86,y0:0,y1:9.6},
    patches:[['bronze',20,3.2,1,.8,20],['crumble',46,2.3,.8,.6,10],['crumble',74,7.2,1.1,.8,24],['bronze',36,7.3,.8,.7,12]],
    crystals:[{pocket:0},{tunnel:.55}],sleepers:[{at:0,off:[1.2,.6]},{f:-110,y:5.6}],lamps:[[-34,2.7,.6],[28,5.6,.6],[100,5.4,.6],[-80,7.2,.7]]},
  {name:'the bridge',high:9.4,turn:170,shift:[.8,1.2],sway:[-.6,.7],wide:.9,
    lips:[{f:-44,y:4.6,w:2.4,d:1.5,h:3.2},{f:128,y:4.8,w:2.3,d:1.4,h:3},{f:170,y:9.4,w:2.5,d:1.4,h:3.2}],
    bridge:{a:0,b:1},pockets:[{f:-78,y:8,r:1.6,d:3.2}],
    patches:[['bronze',-22,2.6,1.1,.8,22],['crumble',-52,2.4,1,.6,12],['crumble',150,7.6,.9,.6,16],['bronze',186,7,.9,.7,14]],
    crystals:[{pocket:0},{f:58,y:5.6}],sleepers:[{at:0,off:[1.1,.6]},{f:215,y:3}],lamps:[[-20,4.9,.7],[-78,5,.6],[112,7.4,.7],[182,6.6,.6]]},
  {name:'the brow',high:10.6,turn:15,shift:[-.6,-1.1],sway:[.5,.5],wide:.6,
    lips:[{f:-36,y:5.2,w:2.3,d:1.5,h:3.4},{f:11,y:10.6,w:3.4,d:1.3,h:2.8,land:true}],
    pockets:[],
    patches:[['bronze',-26,2.8,1.1,.8,22],['crumble',-44,2.6,.8,.6,12],['crumble',-14,8,1,.7,18],['bronze',12,7.6,1,.8,18]],
    crystals:[{f:-110,y:6.4}],sleepers:[{at:0,off:[.9,.8]},{f:84,y:6.8}],lamps:[[-24,5.7,.7],[-84,7.6,.6],[40,5.9,.6],[2,8.6,.7]]},
];

function stageLevel(order=STAGE_PIECES){
  const {abs,min,max,hypot,atan2,sin,cos,sqrt,PI}=Math,{smin,smax}=caveMath,B=bombRules;
  const RAD=5.6,deg=PI/180,turn=a=>a-2*PI*Math.round(a/(2*PI)),noise=caveNoise(20261225);
  let seed=71993;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

  // ---------- the pieces, one on another ----------
  // Each gets y0, y1, rot (its bearing 0, degrees), at (the shaft's middle at its foot), and its shift and sway in the world.
  const ahead=(rot,[u,v])=>[sin(rot*deg)*u+cos(rot*deg)*v,-cos(rot*deg)*u+sin(rot*deg)*v];
  const PIECES=[];
  {let y0=0,rot=0,at=[0,0];
    for(const q of order){
      const shift=ahead(rot,q.shift);PIECES.push({...q,y0,y1:y0+q.high,rot,at,shift,sway:ahead(rot,q.sway)});
      at=[at[0]+shift[0],at[1]+shift[1]];rot+=q.turn;y0+=q.high;
    }}
  // LAND: safe room B's floor. Both mouths are in one plane: the shaft's middle comes back to z 0 on its way up.
  const last=PIECES[PIECES.length-1],LAND=+last.y1.toFixed(6),TOP=LAND+6.4,back=last.at[1]+last.shift[1];
  const pieceOf=y=>PIECES.find(q=>y<q.y1)||last,ease=t=>t*t*(3-2*t);
  function centre(y){
    const h=max(0,min(LAND,y)),q=pieceOf(h),t=min(1,(h-q.y0)/q.high),a=ease(t),b=sin(PI*t)**2;
    return [q.at[0]+q.shift[0]*a+q.sway[0]*b,q.at[1]+q.shift[1]*a+q.sway[1]*b-back*ease(h/LAND)];
  }
  function radius(y){const q=pieceOf(max(0,min(LAND,y))),t=max(0,min(1,(y-q.y0)/q.high));return RAD+q.wide*sin(PI*t)**2;}

  // ---------- the safe rooms: ZP: the plane of both mouths; O: where safe.js's own frame is put ----------
  const S=sizedSafe(SAFE_SIZE),Z=SAFE_SIZE,ZP=-7,rooms=[0,LAND].map((y,id)=>({id,y,O:{x:centre(y)[0],y:y-S.CH,z:ZP+S.W}}));
  const {inside,porch}=safeShell(Z);
  // The room whose part of the space a point is in, with front metres before its mouth, or null.
  const roomAt=(x,y,z,front=2.5)=>{if(z<=ZP+front)for(const r of rooms)if(y>r.y-1.5&&y<r.y+6.5)return r;return null;};

  // ---------- everything in the world's bearings ----------
  const LIPS=[],POCKETS=[],PATCHES=[],LAMPS=[];let TUNNEL=null,BRIDGES=[];
  const place=(f,y,r)=>{const [x,z]=centre(y);return [x+sin(f*deg)*r,z-cos(f*deg)*r];};
  for(const q of PIECES){
    q.lip=LIPS.length;q.pocket=POCKETS.length;
    for(const l of q.lips){
      const y=q.y0+l.y,f=q.rot+l.f,[cx,cz]=centre(y),a=f*deg;
      LIPS.push({...l,y,f,a,cx,cz,ux:sin(a),uz:-cos(a),R:radius(y),piece:q.name});
    }
    for(const c of q.pockets){
      const y=q.y0+c.y,f=q.rot+c.f,[cx,cz]=centre(y),R=radius(y),a=f*deg,ux=sin(a),uz=-cos(a);
      POCKETS.push({...c,y,f,a,ux,uz,x:cx+ux*(R-.8),z:cz+uz*(R-.8),l:c.d+.8-c.r*.6});
    }
    for(const [k,f,y,...o] of q.patches)PATCHES.push([k,q.rot+f,q.y0+y,...o]);
    for(const [f,y,o] of q.lamps)LAMPS.push([q.rot+f,q.y0+y,o]);
    if(q.bridge)BRIDGES.push([q.lip+q.bridge.a,q.lip+q.bridge.b]);
    if(q.tunnel){
      // Its floor's middle: from behind the hollow at f0, up and round DEEP m behind the shaft's wall, in again at f1.
      const T=q.tunnel,P=[],ya=q.y0+T.y0,yb=q.y0+T.y1,N=30,DEEP=3.4;
      for(let i=0;i<=N;i++){const t=i/N,y=ya+(yb-ya)*max(0,min(1,(t-.06)/.86));P.push([...place(q.rot+T.f0+(T.f1-T.f0)*t,y,radius(y)+DEEP+.2*sin(t*9)),y]);}
      P.push([...place(q.rot+T.f1,yb,radius(yb)-.6),yb]);
      const l=[0];for(let i=1;i<P.length;i++)l.push(l[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
      const f=(q.rot+T.f0)*deg,[x,z]=place(q.rot+T.f0,ya+1.2,radius(ya)+1.9);
      // at(k): the floor's middle k (0..1) of the way through; door: the middle of the wall a bomb opens, and the way in.
      TUNNEL={P,r:1.15,door:{x,y:ya+1.2,z,ux:sin(f),uz:-cos(f)},
        at(k){const s=k*l[l.length-1];let i=1;while(i<l.length-1&&l[i]<s)i++;const t=(s-l[i-1])/(l[i]-l[i-1]);return [0,1,2].map(j=>P[i-1][j]+(P[i][j]-P[i-1][j])*t);}};
    }
  }
  const span=(a,b,o)=>{const dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz);return {...o,x:a.x,z:a.z,ux:dx/l,uz:dz/l,l};};
  const onLip=(q,b)=>{const r=q.R-q.d+b;return {x:q.cx+q.ux*r,z:q.cz+q.uz*r};};
  BRIDGES=BRIDGES.map(([a,b])=>span(onLip(LIPS[a],.5),onLip(LIPS[b],.5),{y0:LIPS[a].y-.05,y1:LIPS[b].y-.05,rise:.5,w:.9}));
  const ROCKS=[[3.4,.1,2.4,.8],[4.1,-.1,1.2,.5],[-2.7,.1,3.6,.75],[-1.8,-.05,4.2,.5],[1.2,.05,4.3,.55]];
  // The grid holds all of it with a shell round it. At the back it ends just behind the mouths, so no blast gets to a room.
  const BOX=(()=>{
    let x0=0,x1=0,z1=0;const see=(x,z,r)=>{x0=min(x0,x-r);x1=max(x1,x+r);z1=max(z1,z+r);};
    for(let y=0;y<=LAND;y+=.5)see(...centre(y),radius(y)+1);
    for(const c of POCKETS)see(c.x+c.ux*c.l,c.z+c.uz*c.l,c.r+2.4);if(TUNNEL)for(const c of TUNNEL.P)see(c[0],c[1],TUNNEL.r+2.4);
    const C=.25,out=v=>Math.sign(v)*Math.ceil(abs(v)/C)*C;return {x0:out(x0),x1:out(x1),y0:-2.5,y1:Math.ceil((TOP+1.1)*4)/4,z0:ZP-2,z1:out(z1),cell:C};
  })();

  // The rock at height y, as a function of x and z (metres to rock, roughly; positive in the open).
  function layer(y){
    const [cx,cz]=centre(y),R0=radius(y),lips=LIPS.filter(q=>y>q.y-q.h-1&&(q.land||y<q.y+1.2)),pockets=POCKETS.filter(c=>y>c.y-1.2&&y<c.y+2*c.r+1),bridges=BRIDGES.filter(b=>y>b.y0-2.6&&y<b.y1+2);
    const tun=[];if(TUNNEL)TUNNEL.P.forEach((q,i)=>{const n=TUNNEL.P[i+1];if(n&&y>min(q[2],n[2])-1.4&&y<max(q[2],n[2])+3.6)tun.push([q,n]);});
    const mouth=rooms.find(r=>y>r.y-1.5&&y<r.y+6.5),dome=max(0,y-LAND-3.2);
    return (x,z)=>{
      const dx=x-cx,dz=z-cz,r=sqrt(dx*dx+dz*dz);let a;
      if(r>R0+2.4)a=R0+1-r;
      else{
        const f=r>1?atan2(dx,-dz):0;let base=R0-r;
        if(r>1)base+=min(1,r-1)*(.36*sin(2*f+y*.21)+.26*sin(3*f-y*.33+1));
        // The top closes to a round hole that lets the day in.
        if(dome>0)base=max(base-dome*dome*.42,1.7-r);
        const near=1-abs(base)/2.4;
        if(near>0)base+=min(1,near*1.6)*(noise(x*.34,y*.34,z*.34)*.4+noise(x*.85+9,y*.7,z*.85)*.13);
        a=base*.93;
        if(base>-1.2)for(const q of lips){
          const t=turn(f-q.a);if(base>q.d*1.2+1||abs(t)>1.4||abs(t)*r>q.w*1.3+1)continue;
          const s=abs(r*sin(t))/(q.w*(1+.16*noise(x*.7,q.y,z*.7)));
          const cap=s<1?1-s*s*s:0,k=max(0,min(1,(y-q.y+q.h)/q.h)),out=q.d*cap*k*(1+.14*noise(x*.9,y*.9+q.y,z*.9));
          const yt=q.y+(q.land?.02:.07)*noise(x*1.1,q.y,z*1.1);
          a=smin(a,smax((base-out)*.86,y-yt,.16),.12);
        }
      }
      if(y<3){
        const m=max(0,min(1,(z-ZP-.6)/1.6));// flat before the mouth
        a=smin(a,y-m*(.09*noise(x*.5,0,z*.5)+.7*max(0,(r-3.9)/1.9)**2),.5*m+.02);
        for(const [bx,by,bz,br] of ROCKS)a=smin(a,(hypot(x-bx,(y-by)*1.15,z-bz)-br*(1+.2*noise(x*1.5,y*1.5,z*1.5)))*.85,.12);
      }
      for(const c of pockets){
        const u=max(0,min(c.l,(x-c.x)*c.ux+(z-c.z)*c.uz)),d=hypot(x-c.x-c.ux*u,y-c.y-c.r*.72,z-c.z-c.uz*u);if(d>c.r+1.6)continue;
        a=smax(a,smin(c.r-d+.22*noise(x*.7,y*.7,z*.7),y-c.y-.06*noise(x*1.1,c.y,z*1.1),.25)*.92,.3);
      }
      if(tun.length&&r>R0-2){
        let d=9,h=0;
        for(const [p,n] of tun){const ex=n[0]-p[0],ez=n[1]-p[1],t=max(0,min(1,((x-p[0])*ex+(z-p[1])*ez)/(ex*ex+ez*ez))),e=hypot(x-p[0]-ex*t,z-p[1]-ez*t);if(e<d){d=e;h=p[2]+(n[2]-p[2])*t;}}
        if(d<3)a=smax(a,smin(TUNNEL.r-hypot(d,max(0,y-h-1.05),max(0,h+.7-y))+.1*noise(x*.9,y*.9,z*.9),(y-h)*.8,.2)*.92,.2);
      }
      if(a>-1)for(const b of bridges){
        const px=x-b.x,pz=z-b.z,s=px*b.ux+pz*b.uz,l=abs(px*b.uz-pz*b.ux),t=max(0,min(1,s/b.l)),u=2*t-1;
        const n=l<2.5?noise(x*.9,y*.9,z*.9)*.12:0,top=b.y0+(b.y1-b.y0)*t+b.rise*(1-u*u),bot=top-.62-1.5*u*u*u*u;
        a=smin(a,max(smax(l-b.w+n,max(y-top,bot-y+n),.3),-s-.6,s-b.l-.6)*.95,.2);
      }
      // The way to a mouth: open from the cave to the grid's edge, its floor level with the room's.
      if(mouth&&z<ZP+3.4){
        a=porch(a,x-mouth.O.x,y-mouth.y,z-ZP,mouth.id?3.5:2.95+.35*max(0,min(2,z-ZP)),.12*noise(x*.8,y*.8,z*.8)*min(1,max(0,z-ZP-.4)));
      }
      return a;
    };
  }
  const field=caveField(layer,BOX),carver=caveCarver(field,{shell:2,seed:4243}),rock=field.at,before=carver.before;
  // Everything solid: the rock, and behind the mouths' plane the rooms.
  function F(x,y,z){
    const r=roomAt(x,y,z);if(!r)return rock(x,y,z);
    const d=inside(x-r.O.x,y-r.y,z-r.O.z);return z<ZP?d:rock(x,y,z);
  }
  const kit=caveKit(F,{top:TOP+.6,bottom:-1.5}),M=kit.movement;
  function normal(x,y,z,e=.1){
    const a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;
    return [a/l,b/l,c/l];
  }
  // The rock from a point along a level way: {x, y, z, n}.
  function wallFrom(x,y,z,a){
    const ux=sin(a),uz=-cos(a);let t=0,d;while((d=rock(x+ux*t,y,z+uz*t))>.002&&t<14)t+=max(.004,d*.7);
    return {x:x+ux*t,y,z:z+uz*t,n:normal(x+ux*t,y,z+uz*t)};
  }
  const wallAt=(f,y)=>{const [x,z]=centre(y);return wallFrom(x,y,z,f*deg);};

  // ---------- crystals, sleepers, the found bomb, bronze and crumbling stone ----------
  const LEANS=-.3,clear=[],clusters=[],sleepers=[];
  const spot=(w,f,k)=>({x:w.x,y:w.y,z:w.z,n:w.n,f,gone:false,...k});
  for(const q of PIECES){
    const own=clusters.length;
    for(const c of q.crystals){
      if(c.pocket!==undefined){const i=q.pocket+c.pocket,k=POCKETS[i];clusters.push(spot(wallFrom(k.x+k.ux*k.l,k.y+1.15,k.z+k.uz*k.l,k.a),k.f,{pocket:i}));}
      else if(c.tunnel!==undefined){const p=TUNNEL.at(c.tunnel),[cx,cz]=centre(p[2]),a=atan2(p[0]-cx,cz-p[1]);clusters.push(spot(wallFrom(p[0],p[2]+1.1,p[1],a),a/deg,{tunnel:true}));}
      else clusters.push(spot(wallAt(q.rot+c.f,q.y0+c.y),q.rot+c.f));
    }
    for(const c of q.sleepers){
      if(c.at===undefined){sleepers.push(spot(wallAt(q.rot+c.f,q.y0+c.y),q.rot+c.f,{guard:-1}));continue;}
      // Beside its crystal: off: metres [across, up].
      const k=clusters[own+c.at],l=hypot(k.n[0],k.n[2])||1,x=k.x+k.n[0]*.8+k.n[2]/l*c.off[0]*.6,z=k.z+k.n[2]*.8-k.n[0]/l*c.off[0]*.6,y=k.y+c.off[1];
      sleepers.push(spot(wallFrom(x,y,z,atan2(-k.n[0]+k.n[2]*c.off[0]*.6,k.n[2]+k.n[0]*c.off[0]*.6)),k.f,{guard:own+c.at}));
    }
  }
  const DOOR=TUNNEL&&TUNNEL.door,FOUND=(()=>{
    const k=POCKETS.find(c=>c.bomb);if(!k)return null;
    const x=k.x+k.ux*k.l*.55+k.uz*.7,z=k.z+k.uz*k.l*.55-k.ux*.7;return {x,y:kit.floorAt(x,z,k.y+.6),z};
  })();
  for(const c of clusters)clear.push({x:c.x,y:c.y,z:c.z,r:.85});
  if(DOOR)clear.push({x:DOOR.x,y:DOOR.y,z:DOOR.z,r:1.6});
  const stones=caveStones({rock,normal,wallAt,LIPS,RAD,LEANS,rand,keep:(x,y,z)=>roomAt(x,y,z)||clear.some(c=>hypot(x-c.x,y-c.y,z-c.z)<c.r)});
  for(const [kind,f,y,sf,sy,n] of PATCHES)stones.scatter(kind,f,y,sf,sy,n);
  for(let i=0;i<70;i++)stones.piece(rand()<.45?'bronze':'crumble',rand()*360,1.5+rand()*(LAND-3),.1+rand()*.1);
  stones.index();
  // RAW: rock this far in as first made is laid bare by a blast: plain stone.
  const RAW=-.12;
  function surface(p,n){
    const lean=n.y<LEANS;
    if(p.z<ZP+.05&&roomAt(p.x,p.y,p.z))return {kind:'bronze',tile:-1,lean};
    if(clusters.some(c=>!c.gone&&hypot(p.x-c.x,p.y-c.y,p.z-c.z)<.42))return {kind:'gone',tile:-1,lean};
    return before(p.x,p.y,p.z)<RAW?{kind:'stone',tile:-1,lean}:stones.surface(p,n);
  }

  // ---------- lanterns on the walls: {x,y,z, top: the hook's height, mount: the rock it hangs on} ----------
  const lamps=LAMPS.map(([f,y,out])=>{const w=wallAt(f,y+.5),a=f*deg;return {x:w.x-sin(a)*out,y,z:w.z+cos(a)*out,top:y+.55,a,mount:[w.x,w.y,w.z],whole:true};});

  // ---------- the blast (as bombLevel's) ----------
  // cuts: where blasts were since the last restore.
  const changes=[],cuts=[];let blasts=0;
  const CRACK=5;
  function blast(c){
    const out={box:null,pieces:[],props:[],lamps:[],crystals:[]};cuts.push(c);
    const hole=(x,y,z,k)=>{const b=carver.blast(x,y,z,k,++blasts);if(!b)return;out.box=out.box||b;changes.push(b);for(const q of carver.detach(b)){changes.push(q.box);out.pieces.push(q);}};
    // The cracked wall is thin: any blast this near breaks it (a thrown bomb bounces off it and off its ledge). Right by it
    // it takes the whole blast, so that its ledge stays, the way in.
    const d=DOOR&&shut()?hypot(c.x-DOOR.x,c.y-DOOR.y,c.z-DOOR.z):99;
    if(d>4.2)hole(c.x,c.y,c.z,B.HOLE);if(d<CRACK&&shut())hole(DOOR.x-DOOR.ux*.1,DOOR.y+.1,DOOR.z-DOOR.uz*.1,1.25);
    for(const q of lamps)if(q.whole&&(hypot(q.x-c.x,q.y-c.y,q.z-c.z)<B.HOLE||rock(...q.mount)>.15)){q.whole=false;out.lamps.push(q);}
    // A crystal whose rock is gone is blown loose.
    out.crystals=clusters.filter(q=>!q.gone&&rock(q.x-q.n[0]*.1,q.y-q.n[1]*.1,q.z-q.n[2]*.1)>.1);
    return out;
  }
  function restore(){carver.reset();changes.length=cuts.length=0;blasts=0;for(const q of lamps)q.whole=true;}

  // ---------- where things are ----------
  function stand(q,yaw,k=.5){
    let a=0,b=0;
    for(let r=q.R+1.4;r>q.R-q.d-1.2;r-=.04){
      const x=q.cx+q.ux*r,z=q.cz+q.uz*r,y=kit.floorAt(x,z,q.y+.1),ok=abs(y-q.y)<.3&&!kit.insideBody(x,y,z,1.8,kit.R);
      if(ok){if(!a)a=r;b=r;}else if(a)break;
    }
    const r=a+(b-a)*k,x=q.cx+q.ux*r,z=q.cz+q.uz*r;
    return {x,z,y:kit.floorAt(x,z,q.y+.1),yaw:yaw===undefined?-q.a:yaw,pitch:.35,room:a-b,lip:q};
  }
  // You wake in safe room A, before the desk, looking at its mouth. OUT: on the cave's floor before it.
  const START={x:rooms[0].O.x,z:rooms[0].O.z-11,y:0,yaw:PI,pitch:.02};START.y=kit.floorAt(START.x,START.z,1);
  const OUT={x:centre(0)[0],z:-1.6,y:0,yaw:PI,pitch:.2};OUT.y=kit.floorAt(OUT.x,OUT.z,1);
  const LEDGES=[START,OUT,...LIPS.map(q=>stand(q,q.land?0:undefined))];
  // The safe room a body is in (its passage too): 0, 1 or -1.
  const roomOf=p=>{const r=p.z<ZP+.02&&roomAt(p.x,p.y,p.z);return r&&p.y>r.y-.6?r.id:-1;};
  const shut=()=>!!DOOR&&rock(DOOR.x-DOOR.ux*.15,DOOR.y,DOOR.z-DOOR.uz*.15)<0;
  // Which hint: 0 room A, 1 the floor, 2.. the pieces, 6 room B, 7 the wall to blow up.
  function part(p){
    const r=roomOf(p);if(level.won)return 8;if(r>=0)return r?6:level.wait?0:1;
    if(DOOR&&hypot(p.x-DOOR.x,p.y+1-DOOR.y,p.z-DOOR.z)<2.8&&shut())return 7;
    return p.y<4.9?1:p.y>LAND-.4?6:2+PIECES.indexOf(pieceOf(p.y));
  }
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],arm=[];
  for(const k of K)arm.push(k+': light the bomb · it goes off after 3 s · <kbd>B</kbd>: put it away',k+': THROW IT! It bounces off walls');
  const HINTS=['<kbd>E</kbd> at the mouth opens the shield',K[0]+K[1]+' hold ½ s: grip the wall · three minutes to the next safe room','Round to the right and up · side caves hold blue crystals','Past the gold and up',
    'Over the stone bridge and up the far wall','The brow leans out: it tires you twice as fast · the safe room is above','The safe room: go in','A cracked wall: a bomb that goes off near it breaks it · <kbd>B</kbd> takes one out',
    'Three crystals under a screen: an upgrade · <kbd>-</kbd> plays again from the first safe room',...arm,'Get clear! The blast throws you, but does not hurt you','',
    'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'];
  const level={
    name:'stage',title:'STAGE 1',goal:'Reach the next safe room',note:'Safe room, cave, safe room. Three minutes, then the ocean of creatures rises. Touched is dead.',
    live:false,bloomLuma:true,kit:['crystal'],egg:null,start:START,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,
    LAND,TOP,RAD,BOX,ZP,LIPS,LEDGES,LEANS,PIECES,POCKETS,TUNNEL,BRIDGES,DOOR,FOUND,LAMPS,rooms,START,OUT,field,carver,rock,before,F,RAW,inside,roomAt,roomOf,centre,radius,wallAt,wallFrom,normal,
    clusters,sleepers,crawl:rock,barred:q=>q[2]<ZP+1.2&&!!roomAt(...q),lamps,changes,cuts,blast,restore,drop:()=>[],follow(){},surface,
    // Bombs carried at the start; what the offers are made of; two picks (safe.js's words for them).
    bombs:1,WAVE:0,upgradable:['pick','crystal','gun'],climbs:true,
    bronze:stones.bronze,tiles:stones.tiles,pieces:stones.pieces,pieceAt:stones.pieceAt,rim:stones.rim,jars:[],ropes:[],beams:[],jarTint:()=>[1,1,1],rand,
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(0,kit.floorAt(x,z,1)),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // hint: bombRoom's (1..5: a bomb in hand or lit); it goes before the way's.
    hints:HINTS,hint:0,part:p=>level.hint>0&&level.hint<6?8+level.hint:part(p),
    ledgeAt:p=>p.ground?LEDGES.findIndex(q=>abs(p.y-q.y)<.5&&hypot(p.x-q.x,p.z-q.z)<1.7):-1,
    demo:(scene,p,fight)=>stageRoom(scene,p,fight,level),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,uniforms)=>buildStageScene(scene,uniforms,level),
  };
  return level;
}

// ---------- a safe room set into rock: Stage 1's two, the tutorial's ----------
// safeShell: its solids, pure. Z: its size (safe-decor.js). inside(x, y, z): metres to its walls and furniture, positive in
// the open; x, y, z in its frame, y over its floor. porch(a, x, y, d, w, n, far): the rock a (metres to it, positive in the open)
// opened before the mouth, d metres out from its plane: w: half the way's width, n: how uneven, far: how far out; behind the
// plane the room is clear of rock.
function safeShell(Z=SAFE_SIZE){
  const {abs,max,min,hypot}=Math,{smin,smax}=caveMath,S=sizedSafe(Z);
  const FURN=[...safeDecorRules.solids(Z),[Z.SCREEN.x-Z.SCREEN.width/2-.05,Z.SCREEN.x+Z.SCREEN.width/2+.05,0,Z.CHH,S.ZB,S.ZB+Z.SCREEN_D]];
  const inBox=(x,y,z,b)=>min(x-b[0],b[1]-x,y-b[2],b[3]-y,z-b[4],b[5]-z);
  const offBox=(x,y,z,b)=>{const u=max(b[0]-x,x-b[1]),v=max(b[2]-y,y-b[3]),w=max(b[4]-z,z-b[5]);return u>0||v>0||w>0?hypot(max(u,0),max(v,0),max(w,0)):max(u,v,w);};
  const HALL=[-Z.CW+.08,Z.CW-.08,0,Z.CHH,S.ZB+.08,S.ZF-.08];
  function inside(x,y,z){
    let d=max(inBox(x,y,z,HALL),min(Z.MW-.05-abs(x),y,Z.MH-.05-y,z-S.ZB-3));
    if(z<S.ZF&&d>0)for(const b of FURN)if(x>b[0]-2&&x<b[1]+2&&z>b[4]-2&&z<b[5]+2)d=min(d,offBox(x,y,z,b));
    return d;
  }
  function porch(a,x,y,d,w,n=0,far=3.2){
    const o=smin(smin(w-abs(x)+n,4.7-y,.6),far-d,.5);
    a=smax(a,min(o,y)*.95,.12);
    if(y<0&&d<.8&&abs(x)<w+.5)a=min(a,y);
    if(d<.5)a=max(a,min(Z.CW+.45-abs(x),y+.35,Z.CHH+.4-y,-.75-d));
    return a;
  }
  return {S,inside,porch};
}
// The frame of dark plate round its mouth, closing the gap to the rock (browser only). look: the cave's; origin: the
// middle of the mouth's foot.
function safeFrame(look,Z=SAFE_SIZE){
  const plate=new THREE.ShaderMaterial({uniforms:look.U,vertexShader:'varying vec3 p,n;void main(){n=normal;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:look.common+look.lightsGLSL+`varying vec3 p,n;
      void main(){vec3 N=normalize(n);vec2 g=abs(fract(p.xy/vec2(1.3,1.1))-.5);float seam=smoothstep(.5,.485,max(g.x,g.y)),k=tex(p.xy*.23).r;
        gl_FragColor=vec4(haze(vec3(.2,.23,.26)*(.6+.7*k)*mix(.35,1.,seam)*(vec3(.4,.43,.46)+lamps(p,N)),p),1.);}`});
  const s=new THREE.Shape(),h=new THREE.Path(),w=Z.MW+.05,t=Z.MH+.05;
  s.moveTo(-6.4,-.6);s.lineTo(6.4,-.6);s.lineTo(6.4,5.8);s.lineTo(-6.4,5.8);h.moveTo(-w,0);h.lineTo(-w,t);h.lineTo(w,t);h.lineTo(w,0);s.holes.push(h);
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false}),plate);
}
// safe.js's system (level.size, level.room) in a group of its own, for a room that does not stand where safe.js has it.
// put(O): where its frame's origin is in the world; safe is given a player in that frame. view(camera): instead of safe.view.
function safeMoved(scene,p,fight,level){
  const O={x:0,y:0,z:0},group=new THREE.Group(),S=sizedSafe(level.size);scene.add(group);
  const inGroup={add:(...o)=>group.add(...o),remove:(...o)=>group.remove(...o),get children(){return scene.children;}};
  const local=new Proxy(p,{get:(t,k)=>k==='x'||k==='y'||k==='z'?t[k]-O[k]:t[k],set:(t,k,v)=>{t[k]=k==='x'||k==='y'||k==='z'?v+O[k]:v;return true;}});
  const safe=safeSystem(inGroup,local,fight,level),org=group.getObjectByName('safeDecor').material.uniforms.org;
  const cams=new THREE.PerspectiveCamera();let shieldU=null;
  return {safe,group,S,O,
    put(o){Object.assign(O,o);group.position.set(O.x,O.y,O.z);org.value.copy(group.position);group.updateMatrixWorld(true);},
    view(camera){
      camera.updateMatrixWorld();cams.position.copy(camera.position).sub(group.position);cams.quaternion.copy(camera.quaternion);cams.projectionMatrix.copy(camera.projectionMatrix);cams.updateMatrixWorld(true);
      safe.view(cams);
      if(!shieldU){const m=group.children.find(o=>o.isMesh&&o.material.uniforms&&o.material.uniforms.pop&&o.material.uniforms.center);if(m)shieldU=m.material.uniforms;}
      if(shieldU){shieldU.center.value.add(group.position);shieldU.floorY.value+=O.y;}
    }};
}

// ---------- the stage's meshes (browser only) ----------
// The cave: buildCaveScene (cave-room.js), its rock in chunks. Here: the frames of dark plate round the safe rooms' mouths, a
// cold light over each, and the bomb to be found.
function buildStageScene(scene,shared,level){
  const L=level,V=THREE.Vector3;
  L.lights=L.rooms.map(r=>[r.O.x,r.y+3.4,L.ZP+1.6,.5,.85,1.05,r.id?11:7]);
  const old=new Set(scene.children);
  buildCaveScene(scene,shared,L);
  for(const r of L.rooms){const m=safeFrame(L.look);m.position.set(r.O.x,r.y,L.ZP-.1);scene.add(m);}
  if(L.FOUND){
    const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);
    g.addColorStop(0,'rgba(255,190,110,.7)');g.addColorStop(1,'rgba(255,170,90,0)');x.fillStyle=g;x.fillRect(0,0,32,32);
    const a=bombArt(),halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));
    a.set(-1);a.group.position.set(L.FOUND.x,L.FOUND.y+bombRules.SIZE,L.FOUND.z);halo.scale.setScalar(1.1);halo.position.copy(a.group.position);scene.add(a.group,halo);
    L.showBomb=on=>{a.group.visible=halo.visible=on;};
  }
  // Covered: the cave is not drawn at all, and a black plate stands behind the bodies, so no gap can show it.
  const cave=new THREE.Group(),black=new THREE.Mesh(new THREE.PlaneGeometry(13,8),new THREE.MeshBasicMaterial({color:0x020303}));black.rotation.y=Math.PI;black.visible=false;
  cave.add(...scene.children.filter(o=>!old.has(o)));scene.add(cave,black);
  L.hideCave=r=>{cave.visible=!r;black.visible=!!r;if(r)black.position.set(r.O.x,r.y+2,L.ZP+1.4);};
}

// ---------- the play (game.js: body, hold, mouse, key, look, view, render, update, halt) ----------
// bombRoom over climbFoes over climbRoom does the climbing, the creatures, the crystals and the bombs. This adds the two safe
// rooms (one safe.js system, moved to the room you are near), the cover over their mouths, the clock and the ocean, and
// puts everything back after a death or on -.
function stageRoom(scene,p,fight,level){
  const V3=q=>({x:q[0],y:q[1],z:q[2]}),{min,max,hypot}=Math,ZP=level.ZP,[A,B]=level.rooms;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const crystal=()=>typeof game!=='undefined'&&game?game.crystal:null;
  level.base=climbFoes;
  const inner=bombRoom(scene,p,fight,level),{pouch,pack}=inner;
  const css=document.createElement('style');
  css.textContent=`.level-stage #safeHud,.level-stage #safeItems,.level-stage nav.safe{display:none!important}`;
  document.head.appendChild(css);
  // The keys that differ here from the Climbing Room's.
  const nav=document.querySelector('nav.climb');
  if(nav)for(const q of nav.children){const k=q.textContent.trim();if(/^K /.test(k))q.innerHTML='<kbd>K</kbd> Test: clock to 0:35';else if(/^- /.test(k))q.innerHTML='<kbd>-</kbd> Start over';}
  if(nav)nav.insertAdjacentHTML('beforeend','<span><kbd>E</kbd> Safe room: open the shield, place or take a crystal</span>');

  // ---------- the safe rooms ----------
  level.room={shield:false,climb:false};
  level.size={...SAFE_SIZE,SCREEN:{...SAFE_SIZE.SCREEN,noise:true}};
  const moved=safeMoved(scene,p,fight,level),{safe,S}=moved;let room=-1;
  function useRoom(id){
    if(id===room)return;room=id;level.holds=!!id;
    const lv={...safe.state.levels};safe.reset();safe.state.pending=false;safe.setLevels(lv);safe.deal([]);
    moved.put(level.rooms[id].O);
  }
  // The shield's life here: in A the stage's own clock runs it; in B it holds for good.
  function shield(){
    const s=safe.state;
    if(room){if(s.t!=null)s.t=min(s.t,5);return;}
    s.t=!stage.state.open?max(.7,S.SHIELD-stage.state.shield-.01):s.broken?S.SHIELD+.5:S.SHIELD-1e-4;
  }

  // ---------- the cover, the clock and the ocean ----------
  // onCovered: nothing can be seen of the cave now. Here a next stage could be loaded, behind safe room B's cover.
  function onCovered(id){if(id&&level.onCovered)level.onCovered();}
  const covers=level.rooms.map(r=>stageCover(scene,{mouth:{centre:[r.O.x,r.y+SAFE_SIZE.MH/2,ZP+.1],w:2*SAFE_SIZE.MW,h:SAFE_SIZE.MH,normal:[0,0,1]},onCovered:()=>onCovered(r.id)}));
  const inB=q=>level.roomOf(q)===1&&q.z<ZP-.7;
  const stage=stageSystem(scene,p,{field:level.rock,bounds:level.BOX,bottom:0,top:B.y+3,stop:B.y-.5,centre:level.centre,look:level.look,on,
    inStart:q=>level.roomOf(q)===0,inCheckpoint:inB,bubble:()=>{const b=crystal()&&crystal().bubble;return b?{c:b.c,r:b.r}:null;},crystals:()=>crystal()?crystal().state.stock:0});
  const events=[];
  function on(e){
    events.push(e);
    if(e==='open')covers[0].burst();
    // (The shield burns what clings to you or came in with you.)
    else if(e==='clear'){level.won=true;covers[1].close(2.5);for(const c of pack.list){const on=c.st==='on';if(on)pack.shed(c,[p.x,p.y+1.4,p.z-.4],[0,1,-1]);if(on||c.st!=='off'&&level.roomOf(V3(pack.where(c)))===1)pack.kill(c,[0,1.5,0]);}}
    else if(e==='touch'){inner.halt();if(pouch.state.hand>=0)pouch.reset();}
    else if(e==='again')again();
  }
  // Everything back as at the start: creatures, crystals, bombs, rock, upgrades, the clock, you in safe room A.
  // (The room first: crystals still in its sockets go back to your stock, which is then emptied.)
  function again(){
    room=-1;safe.reset();safe.setLevels({});level.won=false;useRoom(0);
    inner.key('Minus');fresh();
  }
  let found=false;
  function fresh(){
    found=false;if(level.showBomb)level.showBomb(true);
    if(typeof upgrades!=='undefined')upgrades.reset();
    safe.setLevels({});stage.reset();for(const c of covers)c.reset();covers[0].close(0);
    fight.state.weapon=fight.state.from='none';
  }
  // Every reset of the game (the first click on PLAY too) puts the stage back.
  let hooked=false;
  function hook(){const c=crystal();if(hooked||!c)return;hooked=true;const r=c.reset;c.reset=()=>{r();useRoom(0);fresh();};}

  // ---------- what a blast does besides ----------
  level.blown=(at,r)=>{
    for(const c of pack.list){const q=pack.where(c);if(c.st!=='on'&&bombRules.kills(at,q)){const d=hypot(q[0]-at.x,q[1]-at.y,q[2]-at.z)||1;pack.kill(c,[(q[0]-at.x)/d*4,3,(q[2]-at.z)/d*4]);}}
    // Crystals whose rock is gone come loose: yours.
    const c=crystal();if(c&&c.mine)for(const q of r.crystals){const i=level.clusters.indexOf(q);for(let k=0;k<crystalRules.HITS;k++)c.mine.strike({kind:'crystal',i},'pick');q.gone=true;}
  };

  // ---------- keys, step ----------
  function key(code){
    if(stage.dead)return code==='Minus'?(again(),'eat'):code==='KeyM'?undefined:'eat';
    if(code==='Minus'){again();return 'eat';}
    if(code==='KeyK'){stage.skip();return 'eat';}
    if(code==='KeyE'){
      if(safe.key(code))return 'eat';
      if(stage.state.phase==='safe'&&!stage.state.open&&p.z>ZP-3.4)stage.open();
      return 'eat';
    }
    if(level.won&&/^(KeyT|Bracket)/.test(code))return 'eat';
    return inner.key(code);
  }
  const closed=()=>stage.state.phase==='safe'&&!stage.state.open;
  function update(dt){
    hook();useRoom(p.y>level.LAND/2?1:0);level.wait=closed();
    // The shield holds you in: before it opens, and in B for good.
    if((closed()&&level.roomOf(p)===0||level.won)&&p.z>ZP-.75){p.z=ZP-.75;p.vz=min(0,p.vz);}
    shield();
    if(level.FOUND&&!found&&hypot(p.x-level.FOUND.x,p.z-level.FOUND.z)<1.1&&Math.abs(p.y-level.FOUND.y)<1.2){found=true;pouch.state.left++;level.showBomb(false);say('bombTake');}
    inner.update(dt);safe.update(dt);stage.update(dt);for(const c of covers)c.update(dt);
  }
  // Dead: no more moving, looking or striking.
  const body=dt=>{if(!stage.dead)return inner.body(dt);p.vx=p.vy=p.vz=0;return true;},hold=dt=>{if(!stage.dead)inner.hold(dt);};
  const mouse=(b,down)=>stage.dead||inner.mouse(b,down);
  function view(camera){
    inner.view(camera);
    moved.view(camera);
    level.hideCave(room>=0&&covers[room].full&&level.roomOf(p)===room?level.rooms[room]:null);
    stage.view(camera);for(const c of covers)if(c.k||c.gone||c.riders.visible)c.render();
  }
  return Object.assign(Object.create(inner),{key,mouse,update,view,body,hold,stage,safe,covers,again,stageEvents:events,
    look(dx,dy){if(stage.dead)stage.look(dx);else inner.look(dx,dy);},
    render(renderer,camera){inner.render(renderer,camera);stage.render(renderer,camera);},
    where:()=>({room,found})});
}
