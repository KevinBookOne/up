'use strict';
// A room of stone boxes with pegs, landings and shafts, on the temple's stone machinery (temple.js). Used by Level 1
// (throat-room.js).

// ---------- a stone room ----------
// o: {seed, ext (half extent of the grid, m), top (head cap), lights: [[x,y,z,r,g,b,radius]...], sky (height of
// the bright sky plane), fog, W/WX/WZ (the rope's room box)}. Returns the builders and finish(fields) -> level.
function stoneRoom(o){
  const {max,min,ceil}=Math;
  let seed=o.seed||20261221;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const STONE=0,CARVED=1,DARK=2,FLOOR=3;
  const solids=[],boxes=[],pegs=[];
  function solid(x0,x1,y0,y1,z0,z1){
    solids.push({t:0,x0,x1,y0,y1,z0,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,r:0,ax:0,a0:0,h0:0,k:0});
    return solids.length-1;
  }
  function box(x0,x1,y0,y1,z0,z1,m=STONE,moss=.25){
    solid(x0,x1,y0,y1,z0,z1);boxes.push({x0,x1,y0,y1,z0,z1,m,moss,ry:0});
  }
  // A wall in flush 4 m courses of stone and dark stone with a carved band every 8 m, so heights read.
  function wall(x0,x1,z0,z1,y0,y1){
    const cuts=new Set([y0,y1]);
    for(let y=0;y<y1;y+=4)if(y>y0&&y<y1)cuts.add(y);
    for(let y=8;y<y1;y+=8)for(const c of [y-.3,y+.3])if(c>y0&&c<y1)cuts.add(c);
    const ys=[...cuts].sort((a,b)=>a-b);
    for(let i=0;i<ys.length-1;i++){
      const a=ys[i],b=ys[i+1],mid=(a+b)/2;
      const carved=Math.abs(mid-Math.round(mid/8)*8)<.31&&Math.round(mid/8)>0;
      box(x0,x1,a,b,z0,z1,carved?CARVED:Math.floor(mid/4)%2?DARK:STONE);
    }
  }
  // A wooden peg (drawn by pegs.js) out of a wall face: base (x,z) on the face, n its outward
  // normal ({x:0,z:1}: out of the north wall), top its top, len how far it sticks out.
  function peg(bx,bz,n,top,len=1.5){
    const PW=.5,ex=bx+n.x*len,ez=bz+n.z*len,sx=n.x?0:PW/2,sz=n.z?0:PW/2;
    const x0=min(bx,ex)-sx,x1=max(bx,ex)+sx,z0=min(bz,ez)-sz,z1=max(bz,ez)+sz;
    const end={x:ex,y:top-PW/2,z:ez};
    const g={i:pegs.length,wall:'N',u:bx,len,x0,x1,y0:top-PW,y1:top,z0,z1,n,base:{x:bx,y:top-PW/2,z:bz},
      end,anchor:{x:end.x-n.x*.1,y:top-PW-.03,z:end.z-n.z*.1},
      stand:{x:bx+n.x*.85,y:top,z:bz+n.z*.85},over:{x:end.x+n.x*.55,y:top+.1,z:end.z+n.z*.55},
      si:solid(x0,x1,top-PW,top,z0,z1)};
    pegs.push(g);return g;
  }
  // A landing: an opening in the north wall (z = -D) with its sill at y, the alcove behind it (depth 3.5 m),
  // open above the lintel. The wall itself is left to the caller around it.
  function alcove(D,y,half=1.5,lintel=3){
    const B=-D-4.5;
    box(-half,half,y-1,y,B,-D,CARVED,0);
    box(-half-1,-half,y-1,y+lintel+1,B,-D-1,DARK);box(half,half+1,y-1,y+lintel+1,B,-D-1,DARK);
    box(-half-1,half+1,y-1,y+lintel+1,B-1,B,CARVED);
    box(-half,half,y+lintel,y+lintel+1,B,-D-1,DARK);
    return {x:0,y,z:-D-2.6,back:B};
  }
  // The usual square shaft: floor, four walls to top, the north wall opened for an alcove landing at sill
  // (or none). Returns the landing.
  function shaft(W,top,sill,half=1.5,lintel=3){
    box(-W,W,-1,0,-W,W,FLOOR,.5);
    wall(W,W+1,-W-1,W+1,-1,top);wall(-W-1,-W,-W-1,W+1,-1,top);wall(-W,W,W,W+1,-1,top);
    if(sill==null){wall(-W,W,-W-1,-W,-1,top);return null;}
    wall(-W,-half,-W-1,-W,-1,top);wall(half,W,-W-1,-W,-1,top);
    wall(-half,half,-W-1,-W,-1,sill-1);wall(-half,half,-W-1,-W,sill+lintel,top);
    return alcove(W,sill,half,lintel);
  }
  function finish(f){
    const E=o.ext;
    const kit=stoneKit(solids,{org:-E,n:ceil(E),lim:E-.5,area:E-1,waterY:-Infinity,top:o.top,bottom:-.5});
    const {floorAt,ceilingAt,slideCircle,insideBody,solidAt,rayDistance,rayHit,stats}=kit;
    const M=kit.movement;
    let tex=null;
    const level={
      live:false,bloomLuma:true,egg:null,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids,stats,
      pegs,coils:[],sacks:[],chalks:[],ledges:[],loot:null,
      breakPeg(i){const s=solids[pegs[i].si];Object.assign(s,{x0:1e4,x1:1e4,z0:1e4,z1:1e4,y0:-1e4,y1:-1e4,cx:1e4,cz:1e4});},
      restorePegs(){pegs.forEach((g,i)=>Object.assign(solids[g.si],keep[i]));},
      floorAt,ceilingAt,slideCircle,insideBody,solidAt,rayDistance,rayHit,kitIndex:kit.index,
      hazard:()=>false,height:(x,z)=>max(0,floorAt(x,z,1)),walkable:()=>false,
      move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
      isHazard:()=>false,hazardTop:()=>-Infinity,
      groundBelow:(x,y,z)=>floorAt(x,z,y,0),
      placeAt:()=>null,
      get map(){return tex||(tex=stoneNoise(rand));},
      buildScene:(scene,uniforms)=>stoneRoomScene(scene,uniforms,level,{boxes,rand,o}),
      ...f};
    const keep=pegs.map(g=>({...solids[g.si]}));
    return level;
  }
  return {solids,boxes,pegs,rand,solid,box,wall,peg,alcove,shaft,finish,STONE,CARVED,DARK,FLOOR};
}

// The stone mesh, the lamps, daylight from the open top and the sky over it; the pegs' wood if any.
function stoneRoomScene(scene,shared,level,d){
  const V=THREE.Vector3,o=d.o,E=o.ext,{PI}=Math;
  const lights=o.lights||[[0,2,0,.7,.45,.22,9]];
  const {U,common,lightsGLSL}=stoneScene(scene,shared,{boxes:d.boxes,lights,fog:o.fog||new V(.15,.17,.17),fogDensity:o.fogDensity||.009,
    sun:new V(1,.93,.74),shaftDir:new V(.15,1,.25).normalize(),hole:o.hole||{x0:-E,z0:-E,x1:E,z1:E},roof:o.sky,egg:new V(0,-1000,0),
    bounce:[.28,.27,.24],floorStep:1000,cull:{xz:99,y0:-.99,y1:99},rand:d.rand});
  level.look={U,common,lightsGLSL};
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(4*E,4*E).rotateX(PI/2).translate(0,o.sky+6,0),
    new THREE.MeshBasicMaterial({color:new THREE.Color(1,.96,.82),side:THREE.DoubleSide})));
  const pegs=level.pegs.length?buildPegArt(scene,shared,U,common,lightsGLSL,level.pegs):[];
  level.art={pegs,coils:[],coil:null};
  if(level.sceneExtra)level.sceneExtra(scene,U);
  level.sceneStats={boxes:d.boxes.length,lights:lights.length};
}
