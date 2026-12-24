'use strict';
// The temple: one great hall inside a jungle step-pyramid, 56 m square and 32 m to the roof. A ground
// floor of stone causeways over dark water, gallery 1 at 8 m and gallery 2 at 16 m round the walls, a
// ledge ring at 24 m, stairs, an 8 m bridge, a broken 16 m bridge, four roof-high pillars and the altar.
// templeLevel() lays it out as collision solids (axis-aligned boxes, vertical cylinders and stair ramps)
// in a 2 m grid and returns the level interface the movement, weapons and hook use. buildScene() makes
// the meshes; it is only called in the browser. All dimensions in metres; y is up, feet heights.
function templeLevel(){
  const {min,max,abs,floor,ceil,hypot,sqrt,sin,cos,PI}=Math;
  // Hall half size, the back of the doorway recesses, roof underside and top, water and basin floor.
  const A=28,RECESS=29.6,TOP=32,ROOF=34,WY=-1,DEEP=-5,BASIN=-4;
  // Body: radius, step-up allowance, feet footprint, standing and crouched height, snap-down allowance.
  const R=.35,STEP=.35,FOOT=.3,STAND=1.8,LOW=1.25,SNAP=.3;
  const RING=22,ISL=8,CW=2.25;
  // Inner edges and floor heights of the galleries and the ledge ring.
  const G1={y:8,inner:22},G2={y:16,inner:23},L3={y:24,inner:25.5};
  let seed=20261219;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*rand();
  // Materials: 0 stone, 1 carved, 2 dark stone, 3 floor flags, 4 iron, 5 doorway dark, 6 leaves.
  const STONE=0,CARVED=1,DARK=2,FLOOR=3,IRON=4,VOID=5,LEAF=6;

  // ---------- solids ----------
  // t: 0 box, 1 vertical cylinder (cx,cz,r), 2 ramp: a box whose top rises linearly along x (ax 0) or
  // z (ax 1): top = h0 + k*(a - a0), clamped to the footprint. y1 is the highest point for broad tests.
  const solids=[],boxes=[];   // boxes: visual blocks {x0..z1, m, moss}
  function solid(t,x0,x1,y0,y1,z0,z1,o={}){
    const s={t,x0,x1,y0,y1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,r:o.r||0,ax:o.ax||0,a0:o.a0||0,h0:o.h0||0,k:o.k||0};
    solids.push(s);return s;
  }
  // A solid block with its visual (unless hide).
  function box(x0,x1,y0,y1,z0,z1,m=STONE,o={}){
    const s=solid(0,x0,x1,y0,y1,z0,z1);
    if(!o.hide)boxes.push({x0,x1,y0,y1,z0,z1,m,moss:o.moss??.5,ry:0});
    return s;
  }
  const cyl=(cx,cz,r,y0,y1)=>solid(1,cx-r,cx+r,y0,y1,cz-r,cz+r,{r});
  // Visual only, rotated about its centre (ry, then small tilts rx, rz).
  const deco=(cx,cy,cz,sx,sy,sz,m,ry=0,rx=0,rz=0,moss=.6)=>boxes.push({cx,cy,cz,sx,sy,sz,m,ry,rx,rz,moss,rot:true});

  // ---------- the hall ----------
  // Walls 2 m thick, each doorway a dark recess blocked 1.6 m in.
  box(-30,30,DEEP,ROOF,28,30,DARK);
  const doors=[];
  // North wall, ground doorway 4 m wide and 5.5 m high.
  box(-30,-2,DEEP,ROOF,-30,-28,DARK);box(2,30,DEEP,ROOF,-30,-28,DARK);box(-2,2,5.5,ROOF,-30,-28,DARK);box(-2,2,DEEP,0,-30,-28,FLOOR);
  box(-2,2,0,5.5,-30,-RECESS,VOID);
  box(-2.9,-2,0,6.7,-28,-27,CARVED);box(2,2.9,0,6.7,-28,-27,CARVED);box(-2.9,2.9,5.5,6.7,-28,-27,CARVED);
  doors.push({x:0,y:0,z:-28,nx:0,nz:-1,w:4,h:5.5});
  // East wall, gallery 1 doorway.
  box(28,30,DEEP,ROOF,-28,1.3,DARK);box(28,30,DEEP,ROOF,4.7,28,DARK);box(28,30,12.8,ROOF,1.3,4.7,DARK);box(28,30,DEEP,8,1.3,4.7,FLOOR);
  box(RECESS,30,8,12.8,1.3,4.7,VOID);
  box(27,28,8,14,.4,1.3,CARVED);box(27,28,8,14,4.7,5.6,CARVED);box(27,28,12.8,14,1.3,4.7,CARVED);
  doors.push({x:28,y:8,z:3,nx:1,nz:0,w:3.4,h:4.8});
  // West wall, gallery 2 doorway.
  box(-30,-28,DEEP,ROOF,-28,-9.6,DARK);box(-30,-28,DEEP,ROOF,-6.4,28,DARK);box(-30,-28,20.4,ROOF,-9.6,-6.4,DARK);box(-30,-28,DEEP,16,-9.6,-6.4,FLOOR);
  box(-30,-RECESS,16,20.4,-9.6,-6.4,VOID);
  box(-28,-27,16,21.6,-10.5,-9.6,CARVED);box(-28,-27,16,21.6,-6.4,-5.5,CARVED);box(-28,-27,20.4,21.6,-9.6,-6.4,CARVED);
  doors.push({x:-28,y:16,z:-8,nx:-1,nz:0,w:3.2,h:4.4});
  // Carved reliefs on the walls at every level, clear of the doorways.
  for(const y of [1.5,9.5,17.5])for(let u=-21;u<=21;u+=7){
    if(!(y===1.5&&abs(u)<5))box(u-2,u+2,y,y+4.5,-28,-27.7,CARVED,{moss:.3});
    box(u-2,u+2,y,y+4.5,27.7,28,CARVED,{moss:.3});
    if(!(y===9.5&&abs(u-3)<5))box(27.7,28,y,y+4.5,u-2,u+2,CARVED,{moss:.3});
    if(!(y===17.5&&abs(u+8)<5))box(-28,-27.7,y,y+4.5,u-2,u+2,CARVED,{moss:.3});
  }
  // Ground: the ring along the walls, the island and four causeways, solid down to the basin.
  box(-28,28,DEEP,0,-28,-RING,FLOOR);box(-28,28,DEEP,0,RING,28,FLOOR);
  box(-28,-RING,DEEP,0,-RING,RING,FLOOR);box(RING,28,DEEP,0,-RING,RING,FLOOR);
  box(-ISL,ISL,DEEP,0,-ISL,ISL,FLOOR);
  box(-CW,CW,DEEP,0,ISL,RING,FLOOR);box(-CW,CW,DEEP,0,-RING,-ISL,FLOOR);
  box(ISL,RING,DEEP,0,-CW,CW,FLOOR);box(-RING,-ISL,DEEP,0,-CW,CW,FLOOR);
  box(-RING,RING,DEEP,BASIN,-RING,RING,DARK,{moss:1});
  // Galleries and the ledge ring, each as four bands.
  function band(inner,y,t,m){
    box(-28,28,y-t,y,-28,-inner,m);box(-28,28,y-t,y,inner,28,m);
    box(-28,-inner,y-t,y,-inner,inner,m);box(inner,28,y-t,y,-inner,inner,m);
  }
  band(G1.inner,G1.y,1,FLOOR);band(G2.inner,G2.y,1,FLOOR);band(L3.inner,L3.y,.8,STONE);
  // Deep lintels under each overhang's front edge, between the columns: a hook pulled up a gallery's
  // front meets stone instead of swinging in underneath. Every walkway below keeps 3.6 m of headroom.
  function fascia(inner,y0,y1,m){
    const o=inner+.6;
    box(-28,28,y0,y1,-o,-inner,m);box(-28,28,y0,y1,inner,o,m);
    box(-o,-inner,y0,y1,-inner,inner,m);box(inner,o,y0,y1,-inner,inner,m);
  }
  fascia(G1.inner,3.6,G1.y-1,CARVED);fascia(G2.inner,11.6,G2.y-1,CARVED);fascia(L3.inner,20.4,L3.y-.8,CARVED);
  // Corbels under the ledge ring.
  for(let u=-26;u<=26;u+=4){
    box(u-.5,u+.5,21.8,23.2,-28,-26.2,STONE);box(u-.5,u+.5,21.8,23.2,26.2,28,STONE);
    box(-28,-26.2,21.8,23.2,u-.5,u+.5,STONE);box(26.2,28,21.8,23.2,u-.5,u+.5,STONE);
  }
  // Corbel vault: stepped rings closing in under the roof.
  for(let k=0;k<4;k++){
    const y=26.5+k*1.4,d=2.5+k*2.2,m=k%2?STONE:DARK;
    box(-28,28,y,y+1.4,-28,-28+d,m);box(-28,28,y,y+1.4,28-d,28,m);
    box(-28,-28+d,y,y+1.4,-28+d,28-d,m);box(28-d,28,y,y+1.4,-28+d,28-d,m);
  }
  // Roof with a broken opening over the altar; an unseen cap at root level closes it to the player.
  const HOLE={x0:-3,x1:7,z0:1,z1:11};
  box(-28,28,TOP,ROOF,-28,HOLE.z0,DARK);box(-28,28,TOP,ROOF,HOLE.z1,28,DARK);
  box(-28,HOLE.x0,TOP,ROOF,HOLE.z0,HOLE.z1,DARK);box(HOLE.x1,28,TOP,ROOF,HOLE.z0,HOLE.z1,DARK);
  box(HOLE.x0,HOLE.x1,TOP+.3,ROOF,HOLE.z0,HOLE.z1,DARK,{hide:true});
  // Roots and leaves across the opening.
  for(let i=0;i<7;i++){
    const z=HOLE.z0+.8+i*1.4+between(-.3,.3);
    deco((HOLE.x0+HOLE.x1)/2,TOP+.45,z,HOLE.x1-HOLE.x0+1.5,.35,.35,DARK,between(-.25,.25),0,between(-.08,.08),1);
  }
  for(let i=0;i<14;i++)deco(between(HOLE.x0-1,HOLE.x1+1),between(TOP+1.3,TOP+2.6),between(HOLE.z0-1,HOLE.z1+1),between(1.5,3.5),between(.8,1.6),between(1.5,3.5),LEAF,rand()*3,between(-.3,.3),between(-.3,.3));

  // Stairs: ramps for the feet, drawn as 0.25 m steps. Ground to gallery 1 along the south-west and
  // north-east basin edges; gallery 1 to gallery 2 along the west and east walls.
  const stairs=[];
  function stair(ax,lo,hi,a0,h0,a1,h1,base,land,from,to,exit){
    const k=(h1-h0)/(a1-a0);
    const s=ax?solid(2,lo,hi,base,max(h0,h1),min(a0,a1),max(a0,a1),{ax:1,a0,h0,k})
      :solid(2,min(a0,a1),max(a0,a1),base,max(h0,h1),lo,hi,{ax:0,a0,h0,k});
    const n=Math.round(abs(h1-h0)/.25),step=(a1-a0)/n;
    for(let i=0;i<n;i++){
      const a=a0+step*i,b=a+step,top=h0+(h1-h0)*(i+.5)/n;
      const p=min(a,b),q=max(a,b);
      if(ax)boxes.push({x0:lo,x1:hi,y0:base,y1:top,z0:p,z1:q,m:CARVED,moss:.35,ry:0});
      else boxes.push({x0:p,x1:q,y0:base,y1:top,z0:lo,z1:hi,m:CARVED,moss:.35,ry:0});
    }
    box(...land,STONE);
    stairs.push({y0:min(h0,h1),y1:max(h0,h1),from,to,exit,solid:s});
  }
  stair(0,19,22,-4,0,-18.4,8,DEEP,[-22,-18.4,DEEP,8,19,22],[-3.9,20.5],[-19.5,20.5],[-20,23]);
  stair(0,-22,-19,4,0,18.4,8,DEEP,[18.4,22,DEEP,8,-22,-19],[3.9,-20.5],[19.5,-20.5],[20,-23]);
  stair(1,-23,-21,10,8,-4.4,16,7,[-23,-21,7,16,-6.4,-4.4],[-22,10.3],[-22,-5.4],[-24.5,-5.4]);
  stair(1,21,23,-10,8,4.4,16,7,[21,23,7,16,4.4,6.4],[22,-10.3],[22,5.4],[24.5,5.4]);

  // Columns: under gallery 1 on the ground ring, under gallery 2 on gallery 1. A few are broken.
  const columns=[];
  const broken=new Set(['g:-14,-1','g:14,1x','g:7,1','u:-21,1']);
  function column(cx,cz,y0,y1,w,key){
    const h=w/2;
    box(cx-h-.25,cx+h+.25,y0,y0+.5,cz-h-.25,cz+h+.25,STONE);
    box(cx-h-.3,cx+h+.3,y1-.6,y1,cz-h-.3,cz+h+.3,STONE);
    if(broken.has(key)){
      // A jagged stump, a stub hanging from the capital and drums fallen beside it.
      const top=y0+between(1.8,3.2);
      box(cx-h,cx+h,y0+.5,top,cz-h,cz+h,CARVED);
      deco(cx+between(-.1,.1),top+.15,cz,w*.8,.5,w*.7,CARVED,rand(),between(-.3,.3),between(-.3,.3));
      box(cx-h,cx+h,y1-1.5,y1-.6,cz-h,cz+h,CARVED);
      const dir=rand()*PI*2;
      for(let i=0;i<3;i++){
        const d=1.6+i*1.25,x=cx+cos(dir)*d,z=cz+sin(dir)*d,yy=y0;
        if(abs(x)>27-w||abs(z)>27-w)continue;
        if(!(abs(x)>=RING+.6||abs(z)>=RING+.6))continue;
        deco(x,yy+w*.45,z,w,w*.9,w*1.1,CARVED,dir+between(-.4,.4),between(-.2,.2),between(-.2,.2));
        cyl(x,z,w*.55,yy,yy+w*.9);
      }
      columns.push({x:cx,z:cz,y:y0,half:h,broken:true});
    }else{
      box(cx-h,cx+h,y0+.5,y1-.6,cz-h,cz+h,CARVED);
      columns.push({x:cx,z:cz,y:y0,half:h+.25,broken:false});
    }
  }
  const lanes=[-21,-14,-7,0,7,14,21];
  for(const [sx,sz,tag] of [[0,1,'1'],[0,-1,'-1'],[1,0,'1x'],[-1,0,'-1x']])for(const u of lanes){
    if(u===0)continue;                             // the causeways meet the ring here
    const x=sx?sx*22.9:u,z=sz?sz*22.9:u;
    column(x,z,0,7,1.3,'g:'+u+','+tag);
  }
  for(const [sx,sz,tag] of [[0,1,'1'],[0,-1,'-1'],[1,0,'1x'],[-1,0,'-1x']])for(const u of lanes){
    const x=sx?sx*23.45:u,z=sz?sz*23.45:u;
    // Clear of the upper flights, their landings and the ends of the 8 m bridge.
    if(sx===-1&&u>=-7&&u<=11)continue;
    if(sx===1&&u>=-11&&u<=7)continue;
    if(sx&&u===-14)continue;
    column(x,z,8,15,.9,'u:'+u+','+tag);
  }

  // Four stepped pillars from the basin to the roof.
  const pillars=[[-15,-8],[15,-8],[-15,8],[15,8]];
  for(const [cx,cz] of pillars){
    box(cx-2.4,cx+2.4,DEEP,1,cz-2.4,cz+2.4,STONE,{moss:.9});
    for(let y=1,k=0;y<TOP;k++){
      const hw=k%2?2.1:1.8,top=min(y+4.4,TOP);
      box(cx-hw,cx+hw,y,top,cz-hw,cz+hw,k%2?CARVED:DARK,{moss:.7});
      if(top<TOP)box(cx-2.3,cx+2.3,top,min(top+.6,TOP),cz-2.3,cz+2.3,STONE,{moss:.8});
      y=top+.6;
    }
  }

  // The 8 m bridge, east to west across the hall, on piers, with broken parapets.
  const BZ=-14;
  box(-RING,RING,7.1,8,BZ-1.6,BZ+1.6,STONE);
  for(const x of [-16,-8,8,16]){
    box(x-.8,x+.8,DEEP,7.1,BZ-.8,BZ+.8,CARVED,{moss:.8});
    box(x-1.2,x+1.2,6.5,7.1,BZ-1.2,BZ+1.2,STONE);
  }
  function parapet(along,from,to,fixed,y,side){
    for(let u=from;u<to-1;u+=2.5){
      if(rand()<.28)continue;
      const len=between(1.5,2.2),h=rand()<.25?between(.3,.6):1;
      if(along==='x')box(u,u+len,y,y+h,fixed,fixed+side*.3,STONE);
      else box(fixed,fixed+side*.3,y,y+h,u,u+len,STONE);
    }
  }
  parapet('x',-RING+1,RING-1,BZ-1.6,8,1);parapet('x',-RING+1,RING-1,BZ+1.6,8,-1);
  // The broken 16 m bridge, north to south, with a 6 m gap.
  const BX=9.5,GAP=[-1,5];
  box(BX-1.5,BX+1.5,15.1,16,-G2.inner,GAP[0],STONE);box(BX-1.5,BX+1.5,15.1,16,GAP[1],G2.inner,STONE);
  parapet('z',-G2.inner+.5,GAP[0]-.5,BX-1.5,16,1);parapet('z',-G2.inner+.5,GAP[0]-.5,BX+1.5,16,-1);
  parapet('z',GAP[1]+.5,G2.inner-.5,BX-1.5,16,1);parapet('z',GAP[1]+.5,G2.inner-.5,BX+1.5,16,-1);
  box(BX-1.3,BX+1.3,14.3,15.1,GAP[0],GAP[0]+.7,STONE);box(BX-1.2,BX+1.2,14.5,15.1,GAP[1]-.6,GAP[1],STONE);
  deco(BX,14.2,GAP[0]+.4,2.4,.6,1.2,STONE,0,.5,.1);deco(BX+.2,14.4,GAP[1]-.4,2,.5,1,STONE,0,-.45,-.1);

  // Balustrades along the gallery edges, broken, and open where the stairs and bridges meet them.
  function rail(inner,y,skip){
    for(const s of [-1,1])for(const ax of ['x','z'])for(let u=-inner+.5;u<inner-1;u+=2.6){
      if(rand()<.3)continue;
      const len=between(1.4,2.2),h=rand()<.2?between(.3,.55):1,a=u,b=u+len;
      const x0=ax==='z'?(s<0?-inner-.35:inner):a,x1=ax==='z'?(s<0?-inner:inner+.35):b;
      const z0=ax==='x'?(s<0?-inner-.35:inner):a,z1=ax==='x'?(s<0?-inner:inner+.35):b;
      if(skip.some(([p,q,r,t])=>x1>p&&x0<q&&z1>r&&z0<t))continue;
      box(x0,x1,y,y+h,z0,z1,STONE);
    }
  }
  rail(G1.inner,G1.y,[[-23,-17.5,18,23],[17.5,23,-23,-18],[-23,-20,-17,-11],[20,23,-17,-11],[-23,-20,-8,12],[20,23,-12,8]]);
  rail(G2.inner,G2.y,[[-24,-20,-8,-3],[20,24,3,8],[7,12,-24,-21],[7,12,21,24]]);

  // The altar: four low tiers and posts; the egg rests on top.
  box(-5,5,0,.3,-5,5,CARVED);box(-4,4,.3,.6,-4,4,STONE);box(-3,3,.6,.9,-3,3,CARVED);box(-2,2,.9,1.2,-2,2,STONE);
  for(const [x,z] of [[-2.5,-2.5],[2.5,-2.5],[-2.5,2.5],[2.5,2.5]])box(x-.25,x+.25,.9,2.1,z-.25,z+.25,CARVED);
  cyl(0,0,.95,1.2,3.4);
  const egg={x:0,y:1.2-.09,z:0};

  // Hanging chains with lanterns: [x, z, lantern height].
  const lanterns=[[-8,-4,14],[12,4,13.5],[-6,14,18],[3,-18,15],[-14,0,20],[16,-16,11],[15,16,17],[-16,-18,12]];
  for(const [x,z,y] of lanterns){cyl(x,z,.2,y+.2,TOP);cyl(x,z,.6,y-1,y+.2);}

  // Big carved blocks, fallen and set, on the ring, the island and the galleries.
  for(const [x,y,z,sx,sy,sz] of [[-25,0,-25,3,2.5,3],[25,0,25,2.6,3.2,2.6],[25,0,-25,2,1.4,2.8],[-25,0,25,2.8,1.2,2.2],
    [-25,8,-25,2.2,1.8,2.2],[25,8,25,2.2,1.4,2.4],[25.5,16,-25.5,1.8,1.6,1.8],[-6,0,-6,1.5,1.1,1.5],[6,0,6,1.5,1.1,1.5],[6.2,0,-6,1.4,.7,1.8]])
    box(x-sx/2,x+sx/2,y,y+sy,z-sz/2,z+sz/2,CARVED,{moss:.8});
  box(-25.6,-24.4,1.2,2.4,24.6,25.8,STONE,{moss:.9});

  // Wall sconces at the ground and both galleries, two to a wall: [x, y, z, outward normal x, z].
  const sconces=[];
  for(const y of [0,8,16])for(const u of [-11,11]){
    for(const [x,z,nx,nz] of [[u,-28,0,1],[u,28,0,-1],[-28,u,1,0],[28,u,-1,0]]){
      sconces.push([x+nx*.7,y+2.6,z+nz*.7,nx,nz]);
      const cx=x+nx*.25,cz=z+nz*.25;
      box(cx-(nx?.25:.2),cx+(nx?.25:.2),y+1.7,y+2.2,cz-(nz?.25:.2),cz+(nz?.25:.2),IRON);
    }
  }
  // Walkable surfaces for grass and rubble: [x0,x1,z0,z1,y,weight].
  const surfaces=[
    [-28,28,-28,-22,0,1],[-28,28,22,28,0,1],[-28,-22,-22,22,0,1],[22,28,-22,22,0,1],
    [-8,8,-8,8,0,1.2],[-CW,CW,8,22,0,1.4],[-CW,CW,-22,-8,0,1.4],[8,22,-CW,CW,0,1.4],[-22,-8,-CW,CW,0,1.4],
    [-28,28,-28,-22,8,1],[-28,28,22,28,8,1],[-28,-22,-22,22,8,1],[22,28,-22,22,8,1],
    [-28,28,-28,-23,16,1],[-28,28,23,28,16,1],[-28,-23,-23,23,16,1],[23,28,-23,23,16,1],
    [-28,28,-28,-25.5,24,.8],[-28,28,25.5,28,24,.8],[-28,-25.5,-25.5,25.5,24,.8],[25.5,28,-25.5,25.5,24,.8],
    [-RING,RING,BZ-1.3,BZ+1.3,8,1.2],[BX-1.2,BX+1.2,-G2.inner,GAP[0],16,1.2],[BX-1.2,BX+1.2,GAP[1],G2.inner,16,1.2],
    [-22,-18.4,19,22,8,1],[18.4,22,-22,-19,8,1],
  ];
  const START={x:0,y:0,z:18.5,yaw:0,pitch:-.12};

  // ---------- collision ----------
  const kit=stoneKit(solids,{org:-32,n:32,lim:RECESS-R,area:A,waterY:WY,top:TOP,bottom:BASIN});
  const {index,floorAt,ceilingAt,slideCircle,insideBody,solidAt,rayDistance,rayHit,stats}=kit;
  // Water: the basin, away from the island, causeways, stairs, piers and pillars.
  function isWater(x,z){
    if(abs(x)>=RING||abs(z)>=RING)return false;
    return floorAt(x,z,0)<WY;
  }
  const hazard=(x,y,z)=>y<WY+.3&&abs(x)<RING&&abs(z)<RING;


  // ---------- rubble ----------
  // Fallen stones on the floors: low ones (under the step allowance) anywhere, taller ones only on the
  // ground ring and the island, big fallen blocks by the walls. Each collides as a short cylinder.
  {
    const total=surfaces.reduce((a,q)=>a+(q[1]-q[0])*(q[3]-q[2])*q[5],0);
    const pick=()=>{let r=rand()*total;for(const q of surfaces){r-=(q[1]-q[0])*(q[3]-q[2])*q[5];if(r<=0)return q;}return surfaces[0];};
    const clear=(x,y,z,r)=>{
      if(floorAt(x,z,y+.01)!==y)return false;
      for(const [u,v] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(floorAt(x+u,z+v,y+.01)!==y||solidAt(x+u,y+.05,z+v))return false;
      // Walking lines stay clear: the middle of the ring and of each gallery, the bridges and causeways.
      const mid={0:25,8:25,16:25.5,24:26.75}[y],m=max(abs(x),abs(z));
      if(mid!==undefined&&abs(m-mid)<.8+r)return false;
      if(abs(z-BZ)<1.6&&y===8||abs(x-BX)<1.5&&y===16)return false;
      if(y===0&&(abs(x)<CW+.2||abs(z)<CW+.2))return false;
      return hypot(x-START.x,z-START.z)>3;
    };
    let placed=0;
    for(let i=0;i<900&&placed<230;i++){
      const q=pick(),y=q[4],x=between(q[0]+.4,q[1]-.4),z=between(q[2]+.4,q[3]-.4);
      const ground=y===0&&(abs(x)>=RING||abs(z)>=RING||(abs(x)<ISL&&abs(z)<ISL));
      const big=ground&&rand()<.12;
      const sx=big?between(.9,1.5):between(.22,.75),sz=sx*between(.6,1.3);
      const sy=big?between(.6,1.1):ground&&rand()<.35?between(.3,.55):between(.12,.3);
      const r=max(sx,sz)*.5;
      if(!clear(x,y,z,r+.05))continue;
      const ry=rand()*PI*2;
      deco(x,y+sy*.42,z,sx,sy,sz,rand()<.5?STONE:CARVED,ry,between(-.25,.25),between(-.25,.25),.8);
      cyl(x,z,r*.92,y-.05,y+sy*.92);
      placed++;
    }
    index();
  }

  // ---------- the level interface ----------
  const M=kit.movement;
  let tex=null;
  const level={
    name:'temple',title:'THE TEMPLE',goal:'Explore the temple',live:false,bloomLuma:true,
    start:START,SNAP,hazardY:WY,waterY:WY,holes:[],egg,
    stairs,columns,galleries:[G1,G2],ledge:L3,surfaces,lanterns,sconces,pillars,doors,HOLE,BX,BZ,GAP,stats,solids,
    floorAt,ceilingAt,slideCircle,insideBody,solidAt,isWater,rayDistance,rayHit,
    hazard,height:(x,z)=>max(WY,floorAt(x,z,1)),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:p=>hazard(p.x,p.y,p.z),
    hazardTop:(x,z)=>isWater(x,z)?WY+.05:-Infinity,
    groundBelow:(x,y,z)=>max(floorAt(x,z,y,0),isWater(x,z)?WY+.05:-Infinity),
    // A turret spot: a floor within half a metre of the feet, dry and clear.
    placeAt(x,z,y){
      const f=floorAt(x,z,y+.4);
      if(!(abs(f-y)<=.5)||f<WY+.5||insideBody(x,f,z,1))return null;
      return f;
    },
    get map(){return tex||(tex=stoneNoise(rand));},
    buildScene:(scene,uniforms)=>buildTempleScene(scene,uniforms,level,{boxes,surfaces,lanterns,sconces,pillars,doors,HOLE,rand,between,
      floorAt,solidAt,insideBody,isWater,A,TOP,WY,RING,ISL,CW,G1,G2,L3,BZ,BX,GAP,START}),
  };
  return level;
}

// A seamless noise texture (value noise in r, ridged in g, cell edges in b, mix in a) for the stone
// shaders, drawn from the level's own random sequence.
function stoneNoise(rand){
  const {floor,min,abs,hypot}=Math;
  const size=256,data=new Uint8Array(size*size*4),g=Float32Array.from({length:256*256},rand);
  const sm=x=>x*x*(3-2*x),smp=(x,y,m)=>g[(y&m)*256+(x&m)];
  const noise=(x,z,m)=>{const a=floor(x),b=floor(z),u=sm(x-a),v=sm(z-b);
    return (smp(a,b,m)*(1-u)+smp(a+1,b,m)*u)*(1-v)+(smp(a,b+1,m)*(1-u)+smp(a+1,b+1,m)*u)*v;};
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i/size,y=j/size;let f=0,r=0;
    for(let n=4,w=.5;n<=128;n*=2,w*=.55){f+=w*noise(x*n,y*n,n-1);r+=w*abs(2*noise(y*n+7,x*n,n-1)-1);}
    const a=x*8,b=y*8;let first=9,second=9;
    for(let u=floor(a)-1;u<=floor(a)+1;u++)for(let v=floor(b)-1;v<=floor(b)+1;v++){
      const d=hypot(a-u-.15-.7*smp(u&7,v&7,7),b-v-.15-.7*smp((v+3)&7,(u+1)&7,7));
      if(d<first){second=first;first=d;}else if(d<second)second=d;
    }
    data[k++]=min(255,f*255);data[k++]=min(255,r*255);data[k++]=min(255,(second-first)*1.7*255);data[k++]=min(255,(.5*f+.5*r)*255);
  }
  const tex=new THREE.DataTexture(data,size,size);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.generateMipmaps=true;
  tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;
  return tex;
}

// ---------- stone levels: collision ----------
// The collision core shared by the stone levels (the temple and the rooms): solids (axis-aligned
// boxes, vertical cylinders and stair ramps, as stoneSolid makes them) filed in a 2 m grid, the floor,
// ceiling, body and ray queries, the grapple pull-up and the movement interface game.js calls.
// o: {org, n: the grid's corner and size in cells; lim: half size of the box the body is kept in;
// area: half size for the rescue search; waterY: the ray's water plane (-Infinity: none); top: roof
// height the head is held under; bottom: lowest feet height}. Call index() again after adding solids.
function stoneKit(solids,o){
  const {min,max,abs,floor,ceil,hypot,sqrt,sin,cos,PI}=Math;
  // Body: radius, step-up allowance, feet footprint, standing and crouched height, snap-down allowance.
  const R=.35,STEP=.35,FOOT=.3,STAND=1.8,LOW=1.25,SNAP=.3;
  // ---------- the grid ----------
  const CELL=2,ORG=o.org,N=o.n,cells=Array.from({length:N*N},()=>[]);
  const ci=v=>max(0,min(N-1,floor((v-ORG)/CELL)));
  let mark,found,stamp=0;
  // Files every solid under the 2 m cells its footprint covers (run again after solids are added).
  function index(){
    for(const c of cells)c.length=0;
    solids.forEach((s,i)=>{
      for(let a=ci(s.x0);a<=ci(s.x1-1e-9);a++)for(let b=ci(s.z0);b<=ci(s.z1-1e-9);b++)cells[b*N+a].push(i);
    });
    mark=new Uint32Array(solids.length);found=new Int32Array(solids.length);stamp=0;
  }
  index();
  // Solids whose footprint may meet the rectangle; their indices land in found[0..count).
  function gather(x0,z0,x1,z1){
    stamp++;let n=0;
    const a1=ci(x1),b1=ci(z1);
    for(let b=ci(z0);b<=b1;b++)for(let a=ci(x0);a<=a1;a++){
      const list=cells[b*N+a];
      for(let j=0;j<list.length;j++){const i=list[j];if(mark[i]!==stamp){mark[i]=stamp;found[n++]=i;}}
    }
    return n;
  }
  // Ramp top at the point of the footprint nearest (x,z).
  function rampTop(s,x,z){
    const a=s.ax?max(s.z0,min(s.z1,z)):max(s.x0,min(s.x1,x));
    return s.h0+s.k*(a-s.a0);
  }
  // Squared horizontal distance from (x,z) to the solid's footprint; near[] gets the nearest point.
  const near=[0,0];
  function gap2(s,x,z){
    if(s.t===1){
      const dx=x-s.cx,dz=z-s.cz,d=sqrt(dx*dx+dz*dz),o=max(0,d-s.r);
      if(d>1e-12){near[0]=s.cx+dx/d*s.r;near[1]=s.cz+dz/d*s.r;}else{near[0]=s.cx+s.r;near[1]=s.cz;}
      return o*o;
    }
    const px=max(s.x0,min(s.x1,x)),pz=max(s.z0,min(s.z1,z));
    near[0]=px;near[1]=pz;
    return (x-px)*(x-px)+(z-pz)*(z-pz);
  }
  const topAt=(s,x,z)=>s.t===2?rampTop(s,x,z):s.y1;

  // The highest walkable top at or below the feet plus the step-up allowance, under a footprint of
  // radius foot around (x,z) (0: just that point). Never a floor above the head. -Infinity if none.
  function floorAt(x,z,y,step=STEP,foot=FOOT){
    let best=-Infinity;
    const n=gather(x-foot,z-foot,x+foot,z+foot);
    for(let j=0;j<n;j++){
      const s=solids[found[j]];
      if(s.y0>y+step||gap2(s,x,z)>foot*foot)continue;
      const top=topAt(s,x,z);
      if(top<=y+step+1e-9&&top>best)best=top;
    }
    return best;
  }
  // The lowest underside above the step band over the footprint: what stops a rise.
  function ceilingAt(x,z,y){
    let best=Infinity;
    const n=gather(x-FOOT,z-FOOT,x+FOOT,z+FOOT);
    for(let j=0;j<n;j++){
      const s=solids[found[j]];
      if(s.y0>y+STEP&&s.y0<best&&gap2(s,x,z)<FOOT*FOOT)best=s.y0;
    }
    return best;
  }
  // Whether solid s reaches into the vertical band [lo,hi] at the footprint point nearest (x,z).
  function inBand(s,lo,hi,x,z){
    if(s.y0>=hi)return false;
    return topAt(s,x,z)>lo;
  }
  // Pushes a circle of radius r at (x,z) out of every solid in the band; pos gets the result.
  // Returns how far it moved.
  const pos=[0,0];
  function pushOut(x,z,lo,hi,r){
    const x0=x,z0=z;
    for(let pass=0;pass<4;pass++){
      let moved=false;
      const n=gather(x-r,z-r,x+r,z+r);
      for(let j=0;j<n;j++){
        const s=solids[found[j]];
        if(s.y0>=hi||s.y1<=lo)continue;
        const g=gap2(s,x,z);
        if(g>=r*r)continue;
        if(!inBand(s,lo,hi,near[0],near[1]))continue;
        if(g>1e-12){
          const d=sqrt(g),k=(r-d)/d;
          x+=(x-near[0])*k;z+=(z-near[1])*k;
        }else if(s.t===1){
          x=s.cx+s.r+r;
        }else{
          // Centre inside the footprint: out through the nearest side.
          const l=x-s.x0,rr=s.x1-x,b=z-s.z0,f=s.z1-z,m=min(l,rr,b,f);
          if(m===l)x=s.x0-r;else if(m===rr)x=s.x1+r;else if(m===b)z=s.z0-r;else z=s.z1+r;
        }
        moved=true;
      }
      if(!moved)break;
    }
    pos[0]=x;pos[1]=z;
    return hypot(x-x0,z-z0);
  }
  // Moves the body (radius R, feet at y, height h) from (x0,z0) toward (x1,z1) in steps of at most
  // 0.2 m, pushed out of walls, columns and every solid that rises above the step allowance.
  // out: {x, z, nx, nz, hit}: the end, the summed push direction and whether anything pushed.
  function slideCircle(x0,z0,x1,z1,y,h,out){
    const dx=x1-x0,dz=z1-z0,n=max(1,ceil(max(abs(dx),abs(dz))/.2));
    let x=x0,z=z0,px=0,pz=0;
    for(let i=0;i<n;i++){
      const wx=x+dx/n,wz=z+dz/n;
      pushOut(wx,wz,y+STEP,y+h,R);
      px+=pos[0]-wx;pz+=pos[1]-wz;x=pos[0];z=pos[1];
    }
    // The hall's inner box backs the walls up.
    const lim=o.lim;
    x=max(-lim,min(lim,x));z=max(-lim,min(lim,z));
    const l=hypot(px,pz);
    out.x=x;out.z=z;out.hit=l>1e-9;out.nx=l>1e-9?px/l:0;out.nz=l>1e-9?pz/l:0;
    return out;
  }
  // Whether a body (radius 0.3) standing at feet y overlaps any solid above its step band.
  function insideBody(x,y,z,h,r=FOOT){
    const lo=y+STEP+.01,hi=y+h-.02,n=gather(x-r,z-r,x+r,z+r);
    for(let j=0;j<n;j++){
      const s=solids[found[j]];
      if(s.y0>=hi||s.y1<=lo)continue;
      if(gap2(s,x,z)<r*r-1e-9&&inBand(s,lo,hi,near[0],near[1]))return true;
    }
    return false;
  }
  // A point inside any solid.
  function solidAt(x,y,z){
    const n=gather(x,z,x,z);
    for(let j=0;j<n;j++){
      const s=solids[found[j]];
      if(y<s.y0||y>s.y1||gap2(s,x,z)>1e-12)continue;
      if(y<topAt(s,x,z))return true;
    }
    return false;
  }

  // ---------- rays ----------
  const WY=o.waterY;
  // Ray against one solid: entry distance along the unit direction, or Infinity.
  // ax: the face the ray entered by, kept for rayHit: 0/1/2 an x/y/z face, 3 a cylinder's side, 4 a
  // ramp's slope, -1 the origin inside.
  let ax=-1;
  function hitSolid(s,ox,oy,oz,dx,dy,dz){
    let t0=0,t1=Infinity;ax=-1;
    if(s.t===1){
      // Vertical cylinder: the circle in xz, then the caps.
      const fx=ox-s.cx,fz=oz-s.cz,a=dx*dx+dz*dz,b=fx*dx+fz*dz,c=fx*fx+fz*fz-s.r*s.r;
      if(a<1e-12){if(c>0)return Infinity;}
      else{
        const disc=b*b-a*c;
        if(disc<0)return Infinity;
        const q=sqrt(disc),e=(-b-q)/a;
        if(e>t0){t0=e;ax=3;}t1=min(t1,(-b+q)/a);
      }
      if(abs(dy)<1e-12){if(oy<s.y0||oy>s.y1)return Infinity;}
      else{
        let a0=(s.y0-oy)/dy,a1=(s.y1-oy)/dy;
        if(a0>a1){const t=a0;a0=a1;a1=t;}
        if(a0>t0){t0=a0;ax=1;}t1=min(t1,a1);
      }
      return t0<=t1?t0:Infinity;
    }
    // Slabs in x, y, z.
    if(abs(dx)<1e-12){if(ox<s.x0||ox>s.x1)return Infinity;}
    else{let a0=(s.x0-ox)/dx,a1=(s.x1-ox)/dx;if(a0>a1){const q=a0;a0=a1;a1=q;}if(a0>t0){t0=a0;ax=0;}if(a1<t1)t1=a1;if(t0>t1)return Infinity;}
    if(abs(dy)<1e-12){if(oy<s.y0||oy>s.y1)return Infinity;}
    else{let a0=(s.y0-oy)/dy,a1=(s.y1-oy)/dy;if(a0>a1){const q=a0;a0=a1;a1=q;}if(a0>t0){t0=a0;ax=1;}if(a1<t1)t1=a1;if(t0>t1)return Infinity;}
    if(abs(dz)<1e-12){if(oz<s.z0||oz>s.z1)return Infinity;}
    else{let a0=(s.z0-oz)/dz,a1=(s.z1-oz)/dz;if(a0>a1){const q=a0;a0=a1;a1=q;}if(a0>t0){t0=a0;ax=2;}if(a1<t1)t1=a1;if(t0>t1)return Infinity;}
    if(s.t===2){
      // Below the slanted top: y - k*a - (h0 - k*a0) <= 0.
      const oa=s.ax?oz:ox,da=s.ax?dz:dx,f0=oy-s.k*oa-(s.h0-s.k*s.a0),fd=dy-s.k*da;
      if(abs(fd)<1e-12){if(f0>0)return Infinity;}
      else{
        const t=-f0/fd;
        if(fd>0)t1=min(t1,t);else if(t>t0){t0=t;ax=4;}
      }
      if(t0>t1)return Infinity;
    }
    return t0;
  }
  let hitI=-1,hitA=-1;
  function rayDistance(ray){
    const o=ray.origin,d=ray.direction;
    let best=d.y<0&&o.y>WY?(WY-o.y)/d.y:85;
    hitI=hitA=-1;
    if(best>85)best=85;
    // Walk the grid cells under the ray in xz.
    let a=ci(o.x),b=ci(o.z);
    const sa=d.x>0?1:-1,sb=d.z>0?1:-1;
    const nextA=abs(d.x)<1e-12?Infinity:((ORG+(a+(d.x>0?1:0))*CELL)-o.x)/d.x;
    const nextB=abs(d.z)<1e-12?Infinity:((ORG+(b+(d.z>0?1:0))*CELL)-o.z)/d.z;
    const stepA=abs(d.x)<1e-12?Infinity:CELL/abs(d.x),stepB=abs(d.z)<1e-12?Infinity:CELL/abs(d.z);
    let ta=nextA,tb=nextB,t=0;
    stamp++;
    for(let guard=0;guard<80&&t<best;guard++){
      const list=cells[b*N+a];
      for(let j=0;j<list.length;j++){
        const i=list[j];
        if(mark[i]===stamp)continue;
        mark[i]=stamp;
        const s=solids[i],h=hitSolid(s,o.x,o.y,o.z,d.x,d.y,d.z);
        if(h<best){best=h;hitI=i;hitA=ax;}
      }
      if(ta<tb){t=ta;ta+=stepA;a+=sa;}else{t=tb;tb+=stepB;b+=sb;}
      if(a<0||b<0||a>=N||b>=N)break;
    }
    return best;
  }
  // The first rock along the ray and the outward normal of the face it meets: {dist, nx, ny, nz}.
  // The water plane faces up; nothing within 85 m, or a ray starting inside rock, has a zero normal.
  function rayHit(ray,out={}){
    const d=ray.direction,o=ray.origin,dist=rayDistance(ray);
    out.dist=dist;out.nx=out.ny=out.nz=0;
    if(hitI<0){if(dist<85&&d.y<0)out.ny=1;return out;}
    const s=solids[hitI];
    if(hitA===0)out.nx=d.x>0?-1:1;
    else if(hitA===1)out.ny=d.y>0?-1:1;
    else if(hitA===2)out.nz=d.z>0?-1:1;
    else if(hitA===3){const x=o.x+d.x*dist-s.cx,z=o.z+d.z*dist-s.cz,l=hypot(x,z)||1;out.nx=x/l;out.nz=z/l;}
    else if(hitA===4){const l=sqrt(1+s.k*s.k);out.ny=1/l;if(s.ax)out.nz=-s.k/l;else out.nx=-s.k/l;}
    return out;
  }


  // Grapple pull-up: hooked, or flying after a release or a blast, and pressed into a face (v: the
  // speed into it, negative) whose top is at most CLIMB above the feet with room for the body on it:
  // a hop that just clears the lip. The hook lets go 2 m from the chest, so a hook in a gallery's top
  // edge leaves the feet 3-4 m under it; CLIMB covers that. Jumps alone keep the 0.35 m step.
  const CLIMB=4.3;
  function pullUp(p,m,v){
    if(v>-.02||p.vy<-6)return;
    const x=m.x,z=m.z,h=height(p),n=gather(x-R-.1,z-R-.1,x+R+.1,z+R+.1);
    // The face's top: the highest top among the solids it touches, following anything stacked on
    // them (a lintel under a gallery slab), so the lip is the floor above, not the lintel.
    let top=-Infinity,reach=p.y+h;
    for(let pass=0;pass<4;pass++){
      let grew=false;
      for(let j=0;j<n;j++){
        const s=solids[found[j]];
        if(s.y0>=reach||gap2(s,x,z)>(R+.06)*(R+.06))continue;
        const t=topAt(s,near[0],near[1]);
        if(t>top){top=t;grew=true;}
      }
      if(!grew)break;
      reach=top+.05;
    }
    if(top<=p.y+STEP||top-p.y>CLIMB)return;
    const ex=x-m.nx*(R+.45),ez=z-m.nz*(R+.45);
    if(floorAt(ex,ez,top)<top-.01||insideBody(ex,top,ez,h))return;
    const need=sqrt(2*20.5*(top-p.y+.3));
    if(p.vy<need){p.vy=need;stats.pullUps++;}
  }

  // ---------- movement interface for game.js ----------
  const stats={pushes:0,reverts:0,clamps:0,rescues:0,pullUps:0,slips:0};
  // Moves p to the nearest spot within 3 m where the body fits, standing on whatever floor is there.
  function free(p,h){
    for(let r=.1;r<=3;r+=.1)for(let k=0;k<24;k++){
      const a=k/24*PI*2,x=p.x+cos(a)*r,z=p.z+sin(a)*r,f=floorAt(x,z,p.y+.5);
      const y=f>-Infinity?max(f,p.y-.5):p.y;
      if(!insideBody(x,y,z,h)&&abs(x)<o.area&&abs(z)<o.area){p.x=x;p.y=y;p.z=z;return true;}
    }
    return false;
  }
  const moved={x:0,z:0,nx:0,nz:0,hit:false};
  const height=p=>p.crouch&&!p.sliding?LOW:(p.sliding?LOW:STAND);
  const movement={
    // Horizontal move from the player's spot to (x,z), in every movement state: walls, columns and
    // anything above the step allowance push the body out; the velocity into what pushed is dropped.
    move(p,x,z,probing,out){
      slideCircle(p.x,p.z,x,z,p.y,height(p),moved);
      if(moved.hit){
        const v=p.vx*moved.nx+p.vz*moved.nz;
        if(v<0){p.vx-=moved.nx*v;p.vz-=moved.nz*v;}
        // Not after letting go of a lasso rope (p.ropeFling): that lands only on what the feet meet.
        if(probing&&!p.ground&&(p.hooked||p.fling)&&!p.ropeFling)pullUp(p,moved,v);
      }
      out.x=moved.x;out.z=moved.z;
      return out;
    },
    floor:(x,z,p)=>floorAt(x,z,p.y),
    // Rise: an underside overhead stops upward motion. A body only under its rim (a lintel's edge)
    // slips out sideways, up to 0.3 m, and keeps rising.
    rise(p,x,z,floor,probing,dt){
      if(p.vy<=0)return floor;
      const h=height(p),head=p.y+h+p.vy*dt;
      if(head<=ceilingAt(x,z,p.y))return floor;
      const d=pushOut(x,z,p.y+STEP,head,R);
      if(d>0&&d<=.3&&head<=ceilingAt(pos[0],pos[1],p.y)&&!insideBody(pos[0],p.y,pos[1],h)){p.x=pos[0];p.z=pos[1];stats.slips++;}
      else p.vy=0;
      return floor;
    },
    cap(p){
      if(p.y>o.top-STAND){p.y=o.top-STAND;p.vy=min(p.vy,0);}
      if(p.y<o.bottom){p.y=o.bottom;p.vy=max(p.vy,0);}
    },
    // Slide slope from the same ground the feet follow; a drop beside the slide does not count.
    slope(x,z,ux,uz,p){
      const h=.25,a=floorAt(x+ux*h,z+uz*h,p.y),b=floorAt(x-ux*h,z-uz*h,p.y);
      return abs(a-b)>.6?0:(a-b)/(2*h);
    },
    // Hard backstop after each step: never inside a solid, never outside the level's box.
    settle(p,ox,oy,oz){
      const lim=o.lim;
      if(abs(p.x)>lim||abs(p.z)>lim){p.x=max(-lim,min(lim,p.x));p.z=max(-lim,min(lim,p.z));stats.clamps++;}
      const h=height(p);
      if(!insideBody(p.x,p.y,p.z,h))return;
      stats.pushes++;
      pushOut(p.x,p.z,p.y+STEP,p.y+h,R);
      if(!insideBody(pos[0],p.y,pos[1],h)){p.x=pos[0];p.z=pos[1];return;}
      stats.reverts++;
      if(!insideBody(ox,oy,oz,h)){p.x=ox;p.y=oy;p.z=oz;p.vx=p.vy=p.vz=0;return;}
      // Even the last spot was inside (a squeeze no move can leave): the nearest free spot around it.
      stats.rescues++;
      free(p,h);p.vx=p.vy=p.vz=0;
    },
  };
  return {R,STEP,FOOT,STAND,LOW,SNAP,index,gather,floorAt,ceilingAt,pushOut,pos,slideCircle,insideBody,solidAt,
    rayDistance,rayHit,pullUp,stats,free,height,movement};
}

// ---------- stone levels: meshes (browser only) ----------
// The lights and the one merged stone mesh shared by the stone levels. o: {boxes (visual blocks, as the
// levels list them), lights: [x,y,z, r,g,b, radius], fog, fogDensity, sun, shaftDir: daylight through
// the opening hole {x0,z0,x1,z1} in a roof at height roof, egg: the egg's glow centre, bounce: [r,g,b]
// for the models, floorStep: spacing of the floor levels for the contact shadow, cull {xz, y0, y1}:
// faces at or past these never show, rand, iron(ironBox): adds iron boxes to the mesh}. Returns the
// uniforms, the shader chunks and lightAt for the level's other meshes.
function stoneScene(scene,shared,o){
  const {min,max,abs,sin,cos,sqrt,PI}=Math,V=THREE.Vector3;
  const lights=o.lights,NL=lights.length,FOG=o.fog,FOG_DENSITY=o.fogDensity,SUN=o.sun,SHAFT=o.shaftDir,EGG=o.egg,H=o.hole;
  const ROOF=o.roof,STEP=o.floorStep,C=o.cull;
  const glf=x=>x.toFixed(4);
  const lampPos=lights.map(l=>new V(l[0],l[1],l[2])),lampCol=lights.map(l=>new THREE.Vector4(l[3],l[4],l[5],l[6]));
  const U={...shared,lampPos:{value:lampPos},lampCol:{value:lampCol},fogColor:{value:FOG},fogDensity:{value:FOG_DENSITY},
    sunColor:{value:SUN},shaftDir:{value:SHAFT},hole:{value:new THREE.Vector4(H.x0,H.z0,H.x1,H.z1)},eggPos:{value:EGG}};
  // Models (the egg, the hook, the weapons) take the level's bounce light and its haze.
  shared.partBounce.value.set(...o.bounce);shared.partHaze.value.copy(FOG);
  // Light reaching a point (normal n or none), for baking into grass and vines; the shaders do the same.
  function lightAt(x,y,z,ny=1){
    const amb=.2+.28*(ny*.5+.5);
    let r=amb*.95,g=amb*1.05,b=amb*.88;
    for(const l of lights){
      const dx=l[0]-x,dy=l[1]-y,dz=l[2]-z,dist=Math.hypot(dx,dy,dz);
      if(dist>=l[6])continue;
      const a=(1-dist/l[6])**2*.8;r+=l[3]*a;g+=l[4]*a;b+=l[5]*a;
    }
    const k=(ROOF-y)/SHAFT.y,qx=x+SHAFT.x*k,qz=z+SHAFT.z*k;
    const e=min(qx-H.x0,H.x1-qx,qz-H.z0,H.z1-qz),s=Math.max(0,Math.min(1,(e+.6)/1.2))*.9;
    r+=SUN.x*s;g+=SUN.y*s;b+=SUN.z*s;
    const ed=Math.hypot(EGG.x-x,EGG.y-y,EGG.z-z),ea=Math.max(0,1-ed/10)**2*1.2;
    r+=.35*ea;g+=.9*ea;b+=.25*ea;
    return [r,g,b];
  }

  const common=`
    uniform float t;
    uniform sampler2D tiles;
    uniform vec3 fogColor;uniform float fogDensity;
    vec4 tex(vec2 uv){return texture2D(tiles,uv);}
    vec3 haze(vec3 col,vec3 p){
      float dist=length(cameraPosition-p);
      float f=1.-exp(-dist*fogDensity);
      float low=exp(-max(0.,p.y+1.)*.45)*smoothstep(4.,18.,dist);
      return mix(col,fogColor*1.05,clamp(f+low*.35,0.,1.));
    }`;
  const lightsGLSL=`
    #define NL ${NL}
    uniform vec3 lampPos[NL];uniform vec4 lampCol[NL];
    uniform vec3 sunColor,shaftDir,eggPos;uniform vec4 hole;
    float shaftAt(vec3 p){
      vec3 q=p+shaftDir*((${glf(ROOF)}-p.y)/shaftDir.y);
      float e=min(min(q.x-hole.x,hole.z-q.x),min(q.z-hole.y,hole.w-q.z));
      return smoothstep(-.6,.6,e)*step(p.y,${glf(ROOF)});
    }
    vec3 lamps(vec3 p,vec3 N){
      vec3 L=vec3(0.);
      for(int i=0;i<NL;i++){
        vec3 d=lampPos[i]-p;float l=length(d),r=lampCol[i].w;
        if(l<r){
          float a=1.-l/r;a*=a;
          float flick=.93+.07*sin(t*7.3+float(i)*1.7)+.03*sin(t*17.+float(i)*4.1);
          L+=lampCol[i].rgb*a*(max(dot(N,d/l),0.)*.85+.15)*flick;
        }
      }
      vec3 d=eggPos-p;float l=length(d),a=max(0.,1.-l/10.);
      L+=vec3(.35,.9,.25)*a*a*(max(dot(N,d/max(l,.001)),0.)*.8+.2)*1.3;
      L+=sunColor*shaftAt(p)*(max(dot(N,shaftDir),0.)*.9+.25)*1.15;
      return L;
    }`;

  // ---------- stone ----------
  const pos=[],nrm=[],prop=[],idx=[];
  const corner=new V(),M=new THREE.Matrix4(),E=new THREE.Euler(),Nm=new THREE.Matrix3(),nv=new V();
  const FACES=[[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
  // Unit-cube corners of each face (counter-clockwise from outside).
  const QUADS=[
    [[0,1,0],[0,1,1],[1,1,1],[1,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],
    [[1,0,0],[1,1,0],[1,1,1],[1,0,1]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],
    [[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]];
  for(const b of o.boxes){
    const seed=o.rand();
    let x0,x1,y0,y1,z0,z1;
    if(b.rot){
      E.set(b.rx,b.ry,b.rz,'YXZ');M.makeRotationFromEuler(E);M.setPosition(b.cx,b.cy,b.cz);Nm.getNormalMatrix(M);
      x0=-b.sx/2;x1=b.sx/2;y0=-b.sy/2;y1=b.sy/2;z0=-b.sz/2;z1=b.sz/2;
    }else{x0=b.x0;x1=b.x1;y0=b.y0;y1=b.y1;z0=b.z0;z1=b.z1;}
    const h=y1-y0;
    for(let f=0;f<6;f++){
      const [fx,fy,fz]=FACES[f];
      if(!b.rot){
        // Never seen: faces inside the outer walls, the undersides of the slabs below the floors.
        if(fx&&abs(fx>0?x1:x0)>=C.xz||fz&&abs(fz>0?z1:z0)>=C.xz||fy<0&&y0<=C.y0||fy>0&&y1>=C.y1)continue;
      }
      const base=pos.length/3;
      nv.set(fx,fy,fz);if(b.rot)nv.applyMatrix3(Nm).normalize();
      for(const [u,v,w] of QUADS[f]){
        corner.set(u?x1:x0,v?y1:y0,w?z1:z0);
        if(b.rot)corner.applyMatrix4(M);
        pos.push(corner.x,corner.y,corner.z);nrm.push(nv.x,nv.y,nv.z);
        // Ambient occlusion: the foot of a short block, every rotated stone's underside.
        const ao=fy<0?.55:fy>0?1:v?1:(b.rot||h<7?.6:1);
        prop.push(b.m,b.moss,ao,seed);
      }
      idx.push(base,base+1,base+2,base,base+2,base+3);
    }
  }
  // Chains and lantern cages, iron, as small boxes.
  function ironBox(cx,cy,cz,sx,sy,sz,ry=0){
    E.set(0,ry,0);M.makeRotationFromEuler(E);M.setPosition(cx,cy,cz);Nm.getNormalMatrix(M);
    for(let f=0;f<6;f++){
      const base=pos.length/3;nv.set(...FACES[f]).applyMatrix3(Nm).normalize();
      for(const [u,v,w] of QUADS[f]){
        corner.set((u-.5)*sx,(v-.5)*sy,(w-.5)*sz).applyMatrix4(M);
        pos.push(corner.x,corner.y,corner.z);nrm.push(nv.x,nv.y,nv.z);prop.push(4,0,1,.5);
      }
      idx.push(base,base+1,base+2,base,base+2,base+3);
    }
  }
  if(o.iron)o.iron(ironBox);
  const stoneGeo=new THREE.BufferGeometry();
  stoneGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  stoneGeo.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));
  stoneGeo.setAttribute('props',new THREE.Float32BufferAttribute(prop,4));
  stoneGeo.setIndex(idx);
  const stone=new THREE.Mesh(stoneGeo,new THREE.ShaderMaterial({uniforms:U,
    vertexShader:`attribute vec4 props;varying vec3 p,nrm;varying vec4 data;
      void main(){p=position;nrm=normal;data=props;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:common+lightsGLSL+`
      uniform sampler2D colorMap;
      varying vec3 p,nrm;varying vec4 data;
      float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec3 N=normalize(nrm);
        float mat=data.x;
        if(mat>4.5&&mat<5.5){
          // A doorway: darkness that deepens into the recess.
          vec3 c=vec3(.004,.006,.004);
          float dist=length(cameraPosition-p);
          gl_FragColor=vec4(mix(c,fogColor,(1.-exp(-dist*fogDensity))*.45),1.);return;
        }
        vec2 uv;float rowH,len;
        if(abs(N.y)>.5){uv=p.xz;rowH=1.05;len=1.35;}
        else if(abs(N.x)>.5){uv=vec2(p.z,p.y);rowH=.56;len=1.15;}
        else{uv=vec2(p.x,p.y);rowH=.56;len=1.15;}
        if(mat>.5&&mat<1.5){rowH*=1.6;len*=1.3;}
        float row=floor(uv.y/rowH),u=uv.x/len+fract(row*.37+data.w)*.9,col=floor(u);
        vec2 f=vec2(fract(u)*len,fract(uv.y/rowH)*rowH);
        float e=min(min(f.x,len-f.x),min(f.y,rowH-f.y));
        vec2 fw=fwidth(uv);float blur=smoothstep(.015,.08,max(fw.x,fw.y));
        float mortar=(1.-smoothstep(.02,.055,e))*(1.-blur);
        float id=hash(vec2(col,row)+data.w*13.);
        vec3 base=mat<.5?vec3(.55,.56,.49):mat<1.5?vec3(.62,.6,.51):mat<2.5?vec3(.42,.45,.38):mat<3.5?vec3(.53,.53,.46):mat<4.5?vec3(.16,.155,.15):vec3(.45,.62,.18);
        vec3 albedo=base*(.78+.42*id);
        albedo*=mix(vec3(1.),vec3(.92,1.04,.9),step(.7,hash(vec2(row,col)+3.1)));
        // Grain from the scanned rock, broad stains and cracks from the noise.
        float grain=dot(texture2D(colorMap,uv*.42+data.w).rgb,vec3(.333));
        albedo*=.72+.75*grain;
        float stain=tex(vec2(uv.x*.045,uv.y*.018)+data.w).g;
        albedo*=.78+.36*stain;
        float crack=1.-smoothstep(.0,.06,tex(uv*.21+data.w*3.).b);
        albedo*=1.-.45*crack*(1.-blur);
        albedo*=1.-.55*mortar;
        if(mat>.5&&mat<1.5&&abs(N.y)<.5){
          // Carved panels: an inset frame and strokes in some blocks.
          vec2 g=f/vec2(len,rowH);
          float frame=step(.1,g.x)*step(g.x,.9)*step(.14,g.y)*step(g.y,.86);
          float inner=step(.17,g.x)*step(g.x,.83)*step(.24,g.y)*step(g.y,.76);
          float glyph=frame*(1.-inner);
          float s1=step(abs(g.x-.3-.4*hash(vec2(col,row+5.))),.035)*inner,s2=step(abs(g.y-.5),.04)*inner*step(.5,id);
          albedo*=1.-.5*max(glyph,max(s1,s2))*(1.-blur)*step(.35,id);
        }
        if(mat>5.5){
          // Leaves over the roof opening, lit from above.
          vec3 c=albedo*(1.1+.8*tex(p.xz*.4).r)+sunColor*.25;
          gl_FragColor=vec4(c,1.);return;
        }
        // Moss: on what faces up, in the mortar, and in patches the noise picks.
        float up=max(N.y,0.);
        float mn=tex(p.xz*.06+p.y*.031).r*.55+tex(uv*.27).a*.45;
        float moss=smoothstep(.56,.74,mn*.95+data.y*.3+up*.22-(1.-up)*.12+mortar*.18);
        vec3 mossCol=vec3(.25,.38,.1)*(.7+.6*tex(uv*1.9).r);
        if(mat<3.5)albedo=mix(albedo,mossCol,moss*.88);
        // Contact shadow toward each floor level, and the block's own.
        float lv=p.y<0.?-1.:floor(p.y/${glf(STEP)}+.001)*${glf(STEP)};
        float contact=abs(N.y)<.5?mix(.55,1.,smoothstep(0.,1.6,p.y-lv)):1.;
        float ao=data.z*contact;
        vec3 amb=mix(vec3(.19,.21,.17),vec3(.46,.5,.41),N.y*.5+.5)*(.86+.24*smoothstep(0.,30.,p.y));
        vec3 light=amb*ao+lamps(p,N)*mix(1.,ao,.5);
        vec3 c=albedo*light;
        if(mat>3.5&&mat<4.5)c+=vec3(.25,.16,.08)*pow(max(0.,dot(reflect(normalize(p-cameraPosition),N),vec3(0.,1.,0.))),6.)*.4;
        gl_FragColor=vec4(haze(c,p),1.);
      }`}));
  scene.add(stone);
  return {U,common,lightsGLSL,lightAt,stone,NL,pos,idx};
}

// ---------- the temple's meshes (browser only) ----------
// One merged stone mesh for every block (one draw), the water, instanced grass and moss, merged vines,
// lantern and sconce flames, their haloes, the light shaft, drifting motes and low mist. Lights are
// fixed: 24 wall sconces and 8 hanging lanterns are lit per pixel on stone and water, and baked into
// the grass and vines; the green-gold shaft lights whatever lies under the roof opening.
function buildTempleScene(scene,shared,level,d){
  const {min,max,abs,sin,cos,sqrt,PI}=Math,V=THREE.Vector3;
  const {rand,between}=d;
  const FOG=new V(.20,.24,.19),FOG_DENSITY=.0155;
  const SUN=new V(1.,.9,.58),SHAFT=new V(.08,1,.16).normalize();
  const EGG=new V(level.egg.x,level.egg.y+1.1,level.egg.z);
  // Lights: [x,y,z, r,g,b, radius].
  const lights=[];
  for(const [x,y,z] of d.sconces)lights.push([x,y,z,1.05,.62,.27,12.5]);
  for(const [x,z,y] of d.lanterns)lights.push([x,y-.5,z,1.25,.72,.32,16]);
  const NL=lights.length;
  // Chains and lantern cages, iron, as small boxes, in the stone mesh.
  const {U,common,lightsGLSL,lightAt,idx}=stoneScene(scene,shared,{boxes:d.boxes,lights,fog:FOG,fogDensity:FOG_DENSITY,sun:SUN,
    shaftDir:SHAFT,hole:d.HOLE,roof:32,egg:EGG,bounce:[.34,.30,.2],floorStep:8,cull:{xz:30,y0:-4.99,y1:33.99},rand,
    iron(ironBox){
      for(const [x,z,y] of d.lanterns){
        for(let yy=y+.35,i=0;yy<32;yy+=.3,i++)ironBox(x,yy,z,.09,.34,.04,i%2?PI/2:0);
        for(let k=0;k<4;k++){const a=k*PI/2+PI/4;ironBox(x+cos(a)*.48,y-.4,z+sin(a)*.48,.07,1.1,.07);}
        for(const yy of [y+.15,y-.95])for(let k=0;k<4;k++){const a=k*PI/2;ironBox(x+cos(a)*.48,yy,z+sin(a)*.48,.1,.08,.75,a+PI/2);}
      }
    }});

  // ---------- water ----------
  const water=new THREE.Mesh(new THREE.PlaneGeometry(44,44,1,1).rotateX(-PI/2).translate(0,level.waterY,0),new THREE.ShaderMaterial({uniforms:U,
    vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:common+lightsGLSL+`
      varying vec3 p;
      void main(){
        vec2 q=p.xz*.11,dr=vec2(.021,.013)*t;
        float h=tex(q+dr).r*.6+tex(q*2.6-dr*1.4).g*.4;
        float ex=tex(q+dr+vec2(.012,0.)).r-tex(q+dr-vec2(.012,0.)).r+.5*(tex(q*2.6-dr*1.4+vec2(.012,0.)).g-tex(q*2.6-dr*1.4-vec2(.012,0.)).g);
        float ez=tex(q+dr+vec2(0.,.012)).r-tex(q+dr-vec2(0.,.012)).r+.5*(tex(q*2.6-dr*1.4+vec2(0.,.012)).g-tex(q*2.6-dr*1.4-vec2(0.,.012)).g);
        vec3 n=normalize(vec3(ex*1.6,1.,ez*1.6));
        vec3 V=normalize(cameraPosition-p),R=reflect(-V,n);
        float fres=pow(1.-max(dot(V,n),0.),3.);
        vec3 c=vec3(.03,.065,.045)+vec3(.03,.06,.035)*h;
        for(int i=0;i<NL;i++){
          vec3 d=lampPos[i]-p;float l=length(d),r=lampCol[i].w*2.2;
          if(l<r){float a=1.-l/r;c+=lampCol[i].rgb*pow(max(dot(R,d/l),0.),70.)*a*2.2+lampCol[i].rgb*a*a*.06;}
        }
        vec3 e=eggPos-p;float el=length(e);
        c+=vec3(.3,.9,.25)*(pow(max(dot(R,e/el),0.),40.)*1.2+max(0.,1.-el/12.)*.12);
        c+=sunColor*shaftAt(p)*(.22+.25*h);
        c+=sunColor*pow(max(0.,R.y),24.)*.06;
        c=mix(c,fogColor*.85,fres*.55);
        gl_FragColor=vec4(haze(c,p),1.);
      }`}));
  scene.add(water);

  // ---------- grass, moss and vines ----------
  const foliageVert=`
    attribute float tip;
    #ifdef USE_INSTANCING
      attribute vec3 tint;
    #else
      attribute vec3 vcol;
    #endif
    uniform float t;
    varying float vTip;varying vec3 vCol,wp;
    void main(){
      vec4 w=vec4(position,1.);
      #ifdef USE_INSTANCING
        w=instanceMatrix*w;vCol=tint;
      #else
        vCol=vcol;
      #endif
      float sway=sin(t*1.5+w.x*.7+w.z*.5)*.07+sin(t*2.6+w.z*1.3+w.x*.4)*.03;
      w.x+=sway*tip*tip;w.z+=sway*.6*tip*tip;
      vTip=tip;wp=w.xyz;
      gl_Position=projectionMatrix*viewMatrix*w;
    }`;
  const foliageFrag=common+`
    varying float vTip;varying vec3 vCol,wp;
    void main(){
      #ifdef VINE
        vec3 c=vCol;
      #else
        vec3 c=mix(vec3(.1,.2,.05),vec3(.62,.8,.22),vTip)*vCol+vec3(.1,.14,.03)*vTip*vTip;
      #endif
      gl_FragColor=vec4(haze(c,wp),1.);
    }`;
  const grassMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:foliageVert,fragmentShader:foliageFrag,side:THREE.DoubleSide});
  const vineMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:foliageVert,fragmentShader:foliageFrag,side:THREE.DoubleSide,defines:{VINE:1}});
  // One tuft: seven blades leaning out from the middle, 1 m tall at scale 1.
  const tuft=(()=>{
    const p=[],tp=[];
    for(let i=0;i<7;i++){
      const a=i/7*PI*2+between(-.3,.3),lean=between(.15,.45),hgt=between(.55,1),w=between(.045,.075);
      const cx=cos(a)*.06,cz=sin(a)*.06,px=-sin(a)*w,pz=cos(a)*w;
      p.push(cx-px,0,cz-pz, cx+px,0,cz+pz, cx+cos(a)*lean,hgt,cz+sin(a)*lean);tp.push(0,0,1);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('tip',new THREE.Float32BufferAttribute(tp,1));
    return g;
  })();
  const patch=(()=>{
    const p=[],tp=[];
    for(let i=0;i<9;i++){
      const a=i/9*PI*2,b=(i+1)/9*PI*2,r1=between(.7,1),r2=between(.7,1);
      p.push(0,.02,0, cos(b)*r2,.02,sin(b)*r2, cos(a)*r1,.02,sin(a)*r1);tp.push(.32,.28,.28);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('tip',new THREE.Float32BufferAttribute(tp,1));
    return g;
  })();
  const surfaces=d.surfaces,total=surfaces.reduce((a,q)=>a+(q[1]-q[0])*(q[3]-q[2])*q[5],0);
  const pickSurface=()=>{let r=rand()*total;for(const q of surfaces){r-=(q[1]-q[0])*(q[3]-q[2])*q[5];if(r<=0)return q;}return surfaces[0];};
  const tufts=[],patches=[];
  const free=(x,y,z)=>{const f=d.floorAt(x,z,y+.4);return f>=y-.01&&f<=y+.4&&!d.solidAt(x,f+.06,z)?f:null;};
  for(let c=0;c<1150;c++){
    const q=pickSurface();
    let cx=between(q[0],q[1]),cz=between(q[2],q[3]);
    // Many clusters hug an edge of their floor: grass grows where the paving meets a wall or a drop.
    if(rand()<.45){const s=rand();if(s<.25)cx=q[0]+between(.1,.7);else if(s<.5)cx=q[1]-between(.1,.7);else if(s<.75)cz=q[2]+between(.1,.7);else cz=q[3]-between(.1,.7);}
    const rad=between(.5,2.2),n=6+(rand()*12|0);
    for(let i=0;i<n;i++){
      const x=min(q[1]-.05,max(q[0]+.05,cx+between(-rad,rad))),z=min(q[3]-.05,max(q[2]+.05,cz+between(-rad,rad)));
      const f=free(x,q[4],z);
      if(f===null)continue;
      tufts.push([x,f,z,rand()*PI*2,between(.35,.85)*(rand()<.15?1.5:1)]);
    }
    if(rand()<.55){const f=free(cx,q[4],cz);if(f!==null)patches.push([cx,f+.005*rand(),cz,rand()*PI*2,rad*between(.6,1.1)]);}
  }
  const dummy=new THREE.Object3D();
  function instanced(geo,list,flat){
    const mesh=new THREE.InstancedMesh(geo.clone(),grassMat,list.length),tint=new Float32Array(list.length*3);
    list.forEach(([x,y,z,r,s],i)=>{
      dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(s*(flat?1:1.25),flat?1:s,s);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
      const [lr,lg,lb]=lightAt(x,y+.3,z),k=flat?.75:between(.8,1.2),hue=between(-.08,.1);
      tint[i*3]=lr*k*(1+hue);tint[i*3+1]=lg*k;tint[i*3+2]=lb*k*(1-hue);
    });
    mesh.geometry.setAttribute('tint',new THREE.InstancedBufferAttribute(tint,3));
    mesh.frustumCulled=false;scene.add(mesh);
    return mesh;
  }
  const grass=instanced(tuft,tufts,false),moss=instanced(patch,patches,true);
  // Vines: strings of leaves down the gallery edges, the ledge ring, the bridges and the roof roots.
  const vp=[],vt=[],vc=[];
  function vine(x,y,z,len,nx,nz){
    const tx=-nz,tz=nx;let px=x,pz=z;
    for(let s=0;s<len;s+=.22){
      const yy=y-s,side=(s/.22|0)%2?1:-1,lw=between(.12,.22),lh=between(.14,.24),k=s/len;
      px+=between(-.03,.03);pz+=between(-.03,.03);
      const ox=px+tx*side*lw+nx*.04,oz=pz+tz*side*lw+nz*.04;
      const [lr,lg,lb]=lightAt(px,yy,pz,0),g=between(.75,1.15);
      for(const [vx,vy,vz] of [[px,yy,pz],[ox,yy-lh*.4,oz],[px+tx*side*lw*.4,yy-lh,pz+tz*side*lw*.4]]){
        vp.push(vx,vy,vz);vt.push(min(1,(s+.3)/4));
        vc.push(.2*g*lr,.34*g*lg,.09*g*lb);
      }
      if(rand()<.5){vp.push(px,yy,pz,px,yy-.25,pz,px+tx*.03,yy-.25,pz+tz*.03);vt.push(k,k,k);vc.push(.1*lr,.16*lg,.05*lb,.1*lr,.16*lg,.05*lb,.1*lr,.16*lg,.05*lb);}
    }
  }
  const edge=(inner,y,count,maxLen)=>{
    for(let i=0;i<count;i++){
      const u=between(-inner,inner),s=rand()<.5?-1:1,ax=rand()<.5,len=between(1.2,maxLen)*(rand()<.2?1.6:1);
      if(ax)vine(u,y,s*(inner+.06),len,0,-s);else vine(s*(inner+.06),y,u,len,-s,0);
    }
  };
  edge(d.G1.inner,d.G1.y-1,120,5.5);edge(d.G2.inner,d.G2.y-1,110,6.5);edge(d.L3.inner,d.L3.y-.8,110,7);
  for(let i=0;i<34;i++){const x=between(-21,21),s=rand()<.5?-1:1;vine(x,7.1,d.BZ+s*1.66,between(1,4.5),0,s);}
  for(let i=0;i<22;i++){const z=rand()<.5?between(-23,-1):between(5,23),s=rand()<.5?-1:1;vine(d.BX+s*1.56,15.1,z,between(1,5),s,0);}
  for(let i=0;i<26;i++)vine(between(d.HOLE.x0,d.HOLE.x1),32.3,between(d.HOLE.z0,d.HOLE.z1),between(3,11),rand()<.5?1:-1,0);
  for(const [cx,cz] of d.pillars)for(let i=0;i<10;i++){const a=rand()*PI*2,y=between(6,30);vine(cx+cos(a)*2.35,y,cz+sin(a)*2.35,between(1.5,5),cos(a),sin(a));}
  const vineGeo=new THREE.BufferGeometry();
  vineGeo.setAttribute('position',new THREE.Float32BufferAttribute(vp,3));
  vineGeo.setAttribute('tip',new THREE.Float32BufferAttribute(vt,1));
  vineGeo.setAttribute('vcol',new THREE.Float32BufferAttribute(vc,3));
  const vines=new THREE.Mesh(vineGeo,vineMat);vines.frustumCulled=false;scene.add(vines);

  // ---------- flames, haloes, the shaft, motes, mist ----------
  const fp=[],fc=[];
  const flame=(x,y,z,s,r,g,b)=>{
    // An octahedron of flame.
    const P=[[0,s*1.5,0],[0,-s*.8,0],[s,0,0],[-s,0,0],[0,0,s],[0,0,-s]];
    for(const [a,c,e] of [[0,2,4],[0,4,3],[0,3,5],[0,5,2],[1,4,2],[1,3,4],[1,5,3],[1,2,5]])
      for(const k of [a,c,e]){fp.push(x+P[k][0],y+P[k][1],z+P[k][2]);fc.push(r,g,b);}
  };
  for(const [x,y,z] of d.sconces){flame(x,y,z,.16,1,.72,.32);flame(x,y+.05,z,.08,1,.95,.7);}
  for(const [x,z,y] of d.lanterns){flame(x,y-.45,z,.3,1,.68,.3);flame(x,y-.4,z,.15,1,.93,.65);}
  const flameGeo=new THREE.BufferGeometry();
  flameGeo.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));flameGeo.setAttribute('color',new THREE.Float32BufferAttribute(fc,3));
  scene.add(new THREE.Mesh(flameGeo,new THREE.MeshBasicMaterial({vertexColors:true})));
  // Bright daylight over the roof opening.
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(30,30).rotateX(PI/2).translate((d.HOLE.x0+d.HOLE.x1)/2,36.5,(d.HOLE.z0+d.HOLE.z1)/2),
    new THREE.MeshBasicMaterial({color:new THREE.Color(1.,.95,.7),side:THREE.DoubleSide}));
  scene.add(sky);
  // Haloes and motes share one points shader: size in metres, colour, and a drift for the motes.
  const hp=[],hs=[];
  const halo=(x,y,z,size,r,g,b,drift=0)=>{hp.push(x,y,z);hs.push(size,r,g,b,drift,rand());};
  for(const [x,y,z] of d.sconces)halo(x,y+.05,z,1.6,1,.6,.25);
  for(const [x,z,y] of d.lanterns)halo(x,y-.45,z,3,1,.62,.26);
  halo(EGG.x,EGG.y,EGG.z,4.5,.35,1,.3);
  for(let i=0;i<900;i++){
    const inShaft=i<260;
    const y=between(.3,inShaft?31:28);
    const k=(32-y)/SHAFT.y;
    const x=inShaft?between(d.HOLE.x0,d.HOLE.x1)-SHAFT.x*k:between(-26,26),z=inShaft?between(d.HOLE.z0,d.HOLE.z1)-SHAFT.z*k:between(-26,26);
    halo(x,y,z,inShaft?.07:.05,inShaft?1:.75,inShaft?.95:.9,inShaft?.6:.45,1);
  }
  const haloGeo=new THREE.BufferGeometry();
  haloGeo.setAttribute('position',new THREE.Float32BufferAttribute(hp,3));
  const hsArr=new Float32Array(hs),hb=new THREE.InterleavedBuffer(hsArr,6);
  haloGeo.setAttribute('look',new THREE.InterleavedBufferAttribute(hb,4,0));haloGeo.setAttribute('drift',new THREE.InterleavedBufferAttribute(hb,2,4));
  const haloes=new THREE.Points(haloGeo,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec4 look;attribute vec2 drift;uniform float t,pixelScale,fine;varying vec3 c;varying float a,m;
      void main(){
        vec3 p=position;
        if(drift.x>.5){
          float s=drift.y*60.;
          p+=vec3(sin(t*.21+s)*1.3,sin(t*.17+s*1.7)*1.1,cos(t*.19+s*.9)*1.3);
        }
        vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
        float dist=max(.05,-v.z);
        m=drift.x;
        gl_PointSize=max(drift.x>.5?fine:2.*fine,look.x*projectionMatrix[1][1]*pixelScale/.038/dist);
        c=look.yzw;
        a=drift.x>.5?(.55+.45*sin(t*1.3+drift.y*40.))*(1.-smoothstep(14.,34.,dist)):.6+.06*sin(t*7.+drift.y*30.);
      }`,
    fragmentShader:`varying vec3 c;varying float a,m;
      void main(){vec2 u=gl_PointCoord-.5;float d=length(u)*2.;if(d>1.)discard;
        float k=m>.5?1.-smoothstep(.3,1.,d):pow(1.-d,2.2);gl_FragColor=vec4(c*k*a,1.);}`}));
  haloes.frustumCulled=false;scene.add(haloes);
  // The light shaft: a slanted prism from the opening to the floor, brightest in its core.
  {
    const H=d.HOLE,k=32/SHAFT.y,ox=-SHAFT.x*k,oz=-SHAFT.z*k,p=[],uvw=[];
    const top=[[H.x0,H.z0],[H.x1,H.z0],[H.x1,H.z1],[H.x0,H.z1]];
    for(let i=0;i<4;i++){
      const [a,b]=[top[i],top[(i+1)%4]];
      for(const [q,u,v] of [[a,0,1],[b,1,1],[b,1,0],[a,0,1],[b,1,0],[a,0,0]]){
        const y=v?32:0;p.push(q[0]+(v?0:ox),y,q[1]+(v?0:oz));uvw.push(u,v);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvw,2));
    scene.add(new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
      vertexShader:`varying vec2 vUv;varying vec3 wp;void main(){vUv=uv;wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform vec3 sunColor;uniform float t;uniform sampler2D tiles;varying vec2 vUv;varying vec3 wp;
        void main(){
          float side=sin(vUv.x*3.14159);side*=side;
          float v=smoothstep(0.,.25,vUv.y)*(1.-smoothstep(.93,1.,vUv.y));
          float dust=.75+.5*texture2D(tiles,vec2(vUv.x*2.+t*.01,wp.y*.04-t*.015)).r;
          float dist=length(cameraPosition-wp);
          gl_FragColor=vec4(sunColor*side*v*dust*.075*smoothstep(1.,6.,dist),1.);
        }`})));
  }
  // Mist over the water.
  {
    const p=[],s=[];
    for(let i=0;i<70;i++){
      let x,z;do{x=between(-21,21);z=between(-21,21);}while(!level.isWater(x,z));
      p.push(x,between(-.7,.2),z);s.push(between(5,10),rand());
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('look',new THREE.Float32BufferAttribute(s,2));
    const mist=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
      vertexShader:`attribute vec2 look;uniform float t,pixelScale,fine;varying float a;
        void main(){vec3 p=position;p.x+=sin(t*.05+look.y*30.)*1.5;p.z+=cos(t*.04+look.y*20.)*1.5;
          vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float dist=max(.5,-v.z);
          gl_PointSize=min(400.*fine,look.x*projectionMatrix[1][1]*pixelScale/.038/dist);a=smoothstep(2.,8.,dist);}`,
      fragmentShader:`varying float a;void main(){vec2 u=gl_PointCoord-.5;float d=length(u)*2.;if(d>1.)discard;
        gl_FragColor=vec4(.5,.6,.47,(1.-d)*(1.-d)*.13*a);}`}));
    mist.frustumCulled=false;scene.add(mist);
  }
  level.sceneStats={tufts:tufts.length,patches:patches.length,vineTris:vp.length/9,stoneTris:idx.length/3,lights:NL};
  void grass;void moss;
}
