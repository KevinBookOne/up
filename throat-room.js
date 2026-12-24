'use strict';
// LEVEL 1 · THE THROAT: the stone (throat.js has the numbers, throat-play.js the level's system). One temple built
// with the stone kit (stoneRoom, stone-room.js): the cistern and its flue, safe room 1, the broken hall,
// the gate's arena, safe room 2, the chute, the chimney and safe room 3, joined by corridors. throatLevel() returns
// the world; its demo is throatSystem (throat-play.js).
function throatLevel(){
  const T=throatRules,{WELL,HALL,GATE,CHUTE,CHIM,SAFE1,SAFE2,SAFE3}=T,{max,min,atan2,hypot,PI}=Math;
  const E=290;
  const R=stoneRoom({seed:20261222,ext:E,top:140});
  const {box,wall,peg,solid,STONE,CARVED,DARK,FLOOR}=R;
  const deco=[];
  // A slab drawn tilted (the chute's slope): centre, size, tilt about x (YXZ).
  const tilted=(cx,cy,cz,sx,sy,sz,rx,m=FLOOR)=>R.boxes.push({cx,cy,cz,sx,sy,sz,m,ry:0,rx,rz:0,moss:.12,rot:true});

  // ---------- a safe room's chamber (safe.js draws the shield, rack and station) ----------
  // Floor, side walls, roof, the station's stone base, and the back wall (a door in it unless it is the last).
  function chamber(S,backDoor){
    const f=S.floor,H=T.CHH,x0=S.x0,x1=S.x1;
    box(x0-1,x1+1,f-1,f,S.back-1,S.mouth,CARVED,.05);
    box(x0-1,x0,f,f+H,S.back,S.mouth,STONE,.1);box(x1,x1+1,f,f+H,S.back,S.mouth,STONE,.1);
    box(x0-1,x1+1,f+H,f+H+.6,S.back-1,S.mouth,CARVED,.05);
    if(backDoor){box(x0-1,-1,f,f+H,S.back-1,S.back,STONE,.1);box(1,x1+1,f,f+H,S.back-1,S.back,STONE,.1);box(-1,1,f+2.6,f+H,S.back-1,S.back,CARVED,.05);}
    else box(x0-1,x1+1,f,f+H,S.back-1,S.back,STONE,.1);
    const ST=safeRules.STATION;
    box(S.O.x+ST.x0,S.O.x+T.CW,f,f+ST.h,S.O.z+ST.z0,S.O.z+ST.z1,CARVED,.02);
  }
  // A straight corridor north (z0 > z1) at floor y, half width h, height H.
  function corridor(z0,z1,y,h=1.5,H=2.8){
    box(-h-1,h+1,y-1,y,z1,z0,FLOOR,.12);box(-h-1,-h,y,y+H,z1,z0,DARK);box(h,h+1,y,y+H,z1,z0,DARK);box(-h-1,h+1,y+H,y+H+.6,z1,z0,CARVED,.1);
  }
  // A hole in a wall (as safe-room.js's): a dark tunnel behind the mouth, its back closed.
  function tunnel(mx,mz,dx,dz,y){
    const HW=1.2,HH=2.4,D=2.4;
    if(dz){const z0=dz>0?mz-D:mz,z1=dz>0?mz:mz+D,zb=dz>0?[mz-D-.5,mz-D]:[mz+D,mz+D+.5];
      box(mx-HW-.5,mx-HW,y,y+HH+.5,min(z0,zb[0]),max(z1,zb[1]),DARK);box(mx+HW,mx+HW+.5,y,y+HH+.5,min(z0,zb[0]),max(z1,zb[1]),DARK);
      box(mx-HW,mx+HW,y+HH,y+HH+.5,min(z0,zb[0]),max(z1,zb[1]),DARK);box(mx-HW,mx+HW,y-1,y+HH,zb[0],zb[1],DARK);box(mx-HW,mx+HW,y-1,y,z0,z1,FLOOR);}
    else{const x0=dx>0?mx-D:mx,x1=dx>0?mx:mx+D,xb=dx>0?[mx-D-.5,mx-D]:[mx+D,mx+D+.5];
      box(min(x0,xb[0]),max(x1,xb[1]),y,y+HH+.5,mz-HW-.5,mz-HW,DARK);box(min(x0,xb[0]),max(x1,xb[1]),y,y+HH+.5,mz+HW,mz+HW+.5,DARK);
      box(min(x0,xb[0]),max(x1,xb[1]),y+HH,y+HH+.5,mz-HW,mz+HW,DARK);box(xb[0],xb[1],y-1,y+HH,mz-HW,mz+HW,DARK);box(x0,x1,y-1,y,mz-HW,mz+HW,FLOOR);}
  }

  // ================= THE WELL =================
  const C=WELL.cis,F=WELL.flue,TW=WELL.TW,TH=WELL.TH;
  box(-C-1,C+1,-1,0,-C-1,C+1,FLOOR,.15);
  wall(C,C+1,-C-1,C+1,-1,WELL.top);wall(-C-1,-C,-C-1,C+1,-1,WELL.top);wall(-C,C,C,C+1,-1,WELL.top);
  // the north wall, safe room 1's mouth in it
  wall(-C,SAFE1.x0,-C-1,-C,-1,WELL.top);wall(SAFE1.x1,C,-C-1,-C,-1,WELL.top);
  wall(SAFE1.x0,SAFE1.x1,-C-1,-C,-1,SAFE1.floor);wall(SAFE1.x0,SAFE1.x1,-C-1,-C,SAFE1.floor+T.CHH,WELL.top);
  box(-C-1,C+1,WELL.top,WELL.top+1,-C-1,C+1,DARK);
  // the flue
  wall(-F-TW,F+TW,-F-TW,-F,-1,TH);wall(-F-TW,F+TW,F,F+TW,-1,TH);wall(-F-TW,-F,-F,F,-1,TH);wall(F,F+TW,-F,F,-1,TH);
  box(-F-TW,F+TW,TH,TH+.15,-F-TW,-F,CARVED,.1);box(-F-TW,F+TW,TH,TH+.15,F,F+TW,CARVED,.1);
  box(-F-TW,-F,TH,TH+.15,-F,F,CARVED,.1);box(F,F+TW,TH,TH+.15,-F,F,CARVED,.1);
  const wellPeg=peg(WELL.peg.x,-C,{x:0,z:1},WELL.peg.top,WELL.peg.len);
  chamber(SAFE1,true);

  // ================= THE BROKEN HALL =================
  corridor(SAFE1.back-1,HALL.z0,SAFE1.floor);
  const HX=HALL.x,P=HALL.pit;
  box(-HX,HX,P-1,P,HALL.z1,HALL.z0,FLOOR,.4);
  wall(-HX-1,-HX,HALL.z1-1,HALL.z0+1,P-1,HALL.top);wall(HX,HX+1,HALL.z1-1,HALL.z0+1,P-1,HALL.top);
  // the south wall round the corridor's mouth, the north wall round the way to the gate
  wall(-HX,-1.5,HALL.z0,HALL.z0+1,P-1,HALL.top);wall(1.5,HX,HALL.z0,HALL.z0+1,P-1,HALL.top);
  box(-1.5,1.5,P-1,SAFE1.floor-1,HALL.z0,HALL.z0+1,DARK);box(-1.5,1.5,SAFE1.floor+2.8,HALL.top,HALL.z0,HALL.z0+1,DARK);
  wall(-HX,-2,HALL.z1-1,HALL.z1,P-1,HALL.top);wall(2,HX,HALL.z1-1,HALL.z1,P-1,HALL.top);
  box(-2,2,P-1,HALL.D.top-1,HALL.z1-1,HALL.z1,DARK);box(-2,2,HALL.D.top+3,HALL.top,HALL.z1-1,HALL.z1,DARK);
  box(-HX-1,HX+1,HALL.top,HALL.top+1,HALL.z1-1,HALL.z0+1,DARK);
  // the platforms: stone from the pit floor, a carved course along the top
  for(const k of ['A','B','C','D']){const q=HALL[k];box(q.x0,q.x1,P,q.top-.3,q.z0,q.z1,STONE,.3);box(q.x0,q.x1,q.top-.3,q.top,q.z0,q.z1,CARVED,.2);}
  // the beams
  const beams=HALL.beams.map(([z,top,w])=>peg(w==='W'?-HX:HX,z,{x:w==='W'?1:-1,z:0},top,HX-.35));

  // ================= THE GATE =================
  const G=GATE,GY=G.y,GX=G.x;
  // the corridor from D, through the hall's north wall and the arena's south wall
  box(-3,3,GY-1,GY,G.z0,HALL.z1,FLOOR,.12);box(-3,-2,GY,GY+3,G.z0+1,HALL.z1-1,DARK);box(2,3,GY,GY+3,G.z0+1,HALL.z1-1,DARK);box(-3,3,GY+3,GY+3.6,G.z0+1,HALL.z1-1,CARVED);
  box(-GX-1,GX+1,GY-1,GY,G.door.z0,G.z0+1,FLOOR,.35);
  // walls with the holes (half width 1.2, 2.4 high) and the corridor's mouth; the north wall with the door's opening
  const HW=1.2,HH=2.4,GT=G.top;
  const [hW,hE,hS]=G.holes;
  wall(-GX-1,-GX,G.door.z0,hW.mouth[1]-HW,GY-1,GT);wall(-GX-1,-GX,hW.mouth[1]+HW,G.z0+1,GY-1,GT);box(-GX-1,-GX,GY+HH,GT,hW.mouth[1]-HW,hW.mouth[1]+HW,DARK);
  wall(GX,GX+1,G.door.z0,hE.mouth[1]-HW,GY-1,GT);wall(GX,GX+1,hE.mouth[1]+HW,G.z0+1,GY-1,GT);box(GX,GX+1,GY+HH,GT,hE.mouth[1]-HW,hE.mouth[1]+HW,DARK);
  wall(-GX,-2,G.z0,G.z0+1,GY-1,GT);wall(2,hS.mouth[0]-HW,G.z0,G.z0+1,GY-1,GT);wall(hS.mouth[0]+HW,GX,G.z0,G.z0+1,GY-1,GT);
  box(-2,2,GY+3,GT,G.z0,G.z0+1,DARK);box(hS.mouth[0]-HW,hS.mouth[0]+HW,GY+HH,GT,G.z0,G.z0+1,DARK);
  wall(-GX,-G.door.x,G.door.z0,G.door.z1,GY-1,GT);wall(G.door.x,GX,G.door.z0,G.door.z1,GY-1,GT);
  box(-G.door.x,G.door.x,GY+G.door.h,GT,G.door.z0,G.door.z1,CARVED,.05);
  box(-GX-1,GX+1,GT,GT+1,G.door.z0,G.z0+1,DARK);
  // the corners cut (pillars of stone across each corner)
  for(const [sx,sz] of [[-1,1],[1,1],[-1,-1],[1,-1]]){const cx=sx*GX,cz=sz>0?G.z0:G.z1;box(min(cx,cx-sx*2.2),max(cx,cx-sx*2.2),GY,GT,min(cz,cz-sz*2.2),max(cz,cz-sz*2.2),STONE,.3);}
  tunnel(hW.mouth[0],hW.mouth[1],1,0,GY);tunnel(hE.mouth[0],hE.mouth[1],-1,0,GY);tunnel(hS.mouth[0],hS.mouth[1],0,-1,GY);
  // the lever's plinth, the door (a solid of its own: throat-gate.js lifts it and draws it)
  box(G.plinth.x-.6,G.plinth.x+.6,GY,GY+1.05,G.plinth.z-.6,G.plinth.z+.6,CARVED,.05);
  const doorSolid=solid(-G.door.x,G.door.x,GY,GY+G.door.h,G.door.z0,G.door.z1);
  chamber(SAFE2,true);

  // ================= THE CHUTE =================
  const U=CHUTE;
  corridor(SAFE2.back-1,U.top.z0,SAFE2.floor);
  const CY0=U.run.y-12,CTOP=GY+8,HF=U.half;
  box(-HF-1,HF+1,CY0-1,CY0,U.run.z1,U.top.z0,DARK);
  wall(-HF-1,-HF,U.run.z1,U.top.z0,CY0-1,CTOP);wall(HF,HF+1,U.run.z1,U.top.z0,CY0-1,CTOP);
  box(-HF-1,-1.5,GY,CTOP,U.top.z0,U.top.z0+1,DARK);box(1.5,HF+1,GY,CTOP,U.top.z0,U.top.z0+1,DARK);box(-1.5,1.5,GY+2.8,CTOP,U.top.z0,U.top.z0+1,DARK);
  box(-HF-1,HF+1,CY0,GY-1,U.top.z0,U.top.z0+1,DARK);
  box(-HF-1,HF+1,CTOP,CTOP+1,U.run.z1,U.top.z0+1,DARK);
  box(-HF,HF,CY0,U.top.y,U.top.z1,U.top.z0,FLOOR,.12);
  const slopes=[];
  for(const s of U.segs){
    // the ramp under the feet (temple.js's ramp solid), drawn as one tilted slab over a block of stone
    R.solids.push({t:2,x0:-HF,x1:HF,y0:CY0,y1:max(s.y0,s.y1),z0:s.z1,z1:s.z0,cx:0,cz:(s.z0+s.z1)/2,r:0,ax:1,a0:s.z0,h0:s.y0,k:U.K});
    const L=hypot(s.z0-s.z1,s.y0-s.y1),a=-atan2(s.y0-s.y1,s.z0-s.z1),ny=Math.cos(a),nz=Math.sin(a);
    tilted(0,(s.y0+s.y1)/2-.5*ny,(s.z0+s.z1)/2-.5*nz,2*HF,1,L,a);
    R.boxes.push({x0:-HF,x1:HF,y0:CY0,y1:min(s.y0,s.y1)-.9,z0:s.z1,z1:s.z0,m:STONE,moss:.2,ry:0});
    slopes.push(s);
  }
  // the crevasses' floors (the swarm lies in them) and the run out to the chimney
  for(const g of U.gaps){box(-HF,HF,CY0,g.bottom,g.z1,g.z0,DARK,.1);
    // the hook stone past the far lip (a carved post with room to pass on either side)
    const t=g.stone;box(t.x0,t.x1,g.far-2,t.top,t.z0,t.z1,CARVED,.1);}
  box(-HF,HF,CY0,U.run.y,U.run.z1,U.run.z0,FLOOR,.12);

  // ================= THE CHIMNEY =================
  const H=CHIM,S0=H.s0,cz=H.cz,SH=H.shaft,FF=H.flue,CW2=H.TW,FY=H.F;
  box(-SH-1,SH+1,FY-1,FY,cz-SH-1,S0+1,FLOOR,.15);
  wall(-SH-1,-SH,cz-SH-1,S0+1,FY-1,H.top);wall(SH,SH+1,cz-SH-1,S0+1,FY-1,H.top);
  // the south wall round the run's mouth; the north wall round safe room 3's mouth
  wall(-SH,-HF-1,S0,S0+1,FY-1,H.top);wall(HF+1,SH,S0,S0+1,FY-1,H.top);box(-HF-1,HF+1,CTOP,H.top,S0,S0+1,DARK);
  wall(-SH,SAFE3.x0,cz-SH-1,cz-SH,FY-1,H.top);wall(SAFE3.x1,SH,cz-SH-1,cz-SH,FY-1,H.top);
  wall(SAFE3.x0,SAFE3.x1,cz-SH-1,cz-SH,FY-1,SAFE3.floor);wall(SAFE3.x0,SAFE3.x1,cz-SH-1,cz-SH,SAFE3.floor+T.CHH,H.top);
  box(-SH-1,SH+1,H.top,H.top+1,cz-SH-1,S0+1,DARK);
  // the flue, a door in its south side
  const fz0=cz-FF,fz1=cz+FF,ft=FY+H.TH,DW=H.door;
  wall(-FF-CW2,FF+CW2,fz0-CW2,fz0,FY-1,ft);
  wall(-FF-CW2,-DW,fz1,fz1+CW2,FY-1,ft);wall(DW,FF+CW2,fz1,fz1+CW2,FY-1,ft);box(-DW,DW,FY+2.7,ft,fz1,fz1+CW2,DARK);
  wall(-FF-CW2,-FF,fz0,fz1,FY-1,ft);wall(FF,FF+CW2,fz0,fz1,FY-1,ft);
  box(-FF-CW2,FF+CW2,ft,ft+.15,fz0-CW2,fz0,CARVED,.1);box(-FF-CW2,FF+CW2,ft,ft+.15,fz1,fz1+CW2,CARVED,.1);
  box(-FF-CW2,-FF,ft,ft+.15,fz0,fz1,CARVED,.1);box(FF,FF+CW2,ft,ft+.15,fz0,fz1,CARVED,.1);
  const chimPeg=peg(H.peg.x,cz-SH,{x:0,z:1},H.peg.top,H.peg.len);
  // the sinking band on the flue's four inside faces (sinkwall.js)
  const B=H.band,FACE={N:{axis:'z',c:fz0,n:1},S:{axis:'z',c:fz1,n:-1},E:{axis:'x',c:FF,n:-1},W:{axis:'x',c:-FF,n:1}};
  const sinks=['N','E','W'].map(f=>sinkRules.panel({...FACE[f],u0:f==='N'||f==='S'?-FF:fz0,u1:f==='N'||f==='S'?FF:fz1,y0:B.y0,y1:B.y1,speed:1}));
  chamber(SAFE3,false);

  // ---------- crystals, lamps ----------
  const clusters=[
    {x:-F,y:1.3,z:.8,n:[1,0,0]},{x:F,y:1.4,z:-1.2,n:[-1,0,0]},{x:-2,y:1.2,z:-F,n:[0,0,1]},
    {x:5,y:SAFE1.floor+1.2,z:HALL.z0,n:[0,0,-1]},
    {x:-GX,y:GY+1.2,z:-100,n:[1,0,0]},{x:GX,y:GY+1.2,z:-84,n:[-1,0,0]},
    {x:-FF,y:FY+1.3,z:cz-1,n:[1,0,0]},{x:1.6,y:H.peg.top+1.5,z:cz-SH,n:[0,0,1]}];
  const lamp=(x,y,z,r=.9,g=.58,b=.3,rad=11)=>[x,y,z,r,g,b,rad];
  const cold=(x,y,z,rad=8)=>[x,y,z,.35,.6,.85,rad];
  const lights=[
    lamp(0,2.5,0,.85,.55,.28,9),lamp(-7,9,6,.7,.45,.25,12),lamp(0,15,-6,.8,.5,.26,12),lamp(6,24,-7,.7,.45,.24,12),cold(0,SAFE1.floor+2,SAFE1.mouth-1),
    lamp(0,SAFE1.floor+2.4,-18,.8,.5,.26,8),lamp(-6,33,-24,.85,.55,.28,14),lamp(6,36,-40,.8,.5,.26,15),lamp(-6,35,-54,.85,.55,.28,15),lamp(0,28,-73,.8,.52,.28,12),
    lamp(0,GY+2.5,-78,.8,.5,.26,7),lamp(-9,GY+4,-86,.9,.55,.28,12),lamp(9,GY+4,-86,.9,.55,.28,12),lamp(-8,GY+4,-100,.85,.52,.27,12),lamp(8,GY+4,-100,.85,.52,.27,12),cold(0,GY+2,SAFE2.mouth-1),
    lamp(0,GY+3,-118,.8,.5,.26,9),lamp(0,21,-140,.75,.48,.25,14),lamp(0,17,-168,.75,.48,.25,14),lamp(0,13,-200,.75,.48,.25,14),lamp(0,9,-232,.75,.48,.25,14),
    lamp(0,FY+2.5,cz+2,.85,.55,.28,10),lamp(-7,FY+18,cz+6,.8,.5,.26,14),lamp(5,FY+30,cz-7,.8,.5,.26,14),cold(0,SAFE3.floor+2,SAFE3.mouth-1,10)];

  const start=T.START;
  const L=R.finish({W:300,WX:300,WZ:300,start:{...start},kit:['pick','rope','glider','crystal','gun','flame','rocket','grenade','turret','grapple'],hand:'pick',
    ropeStart:0,sacks:[{x:1.8,y:FY+.24,z:cz+2.2}],chalks:[{x:-1.6,y:.24,z:1.6}],clusters,sinks,
    name:'throat',title:'LEVEL 1 · THE THROAT',goal:'Reach the next safe room',
    note:'Level 1: from the bottom of the well to the way out, safe room to safe room. Death is real here: you go back to the last safe room.',
    lights,NEAR:8,doorSolid,room:{shield:false,climb:false},wellPeg:wellPeg.i,beams:beams.map(b=>b.i),chimPeg:chimPeg.i,slopes,
    // where the turret may stand: on a floor under the player's feet (the arena, the corridors)
    placeAt(x,z,y){const f=L.floorAt(x,z,y+.5);return f>-1e8&&Math.abs(f-y)<.6&&!L.insideBody(x,f+.05,z,1.7)?f:null;},
    groundBelow:(x,y,z)=>L.floorAt(x,z,y,0),
    height:(x,z)=>GY,
    buildScene:(scene,uniforms)=>throatScene(scene,uniforms,L,R)});
  L.demo=(scene,p,fight)=>throatSystem(scene,p,fight,L);
  return L;
}

// The stone mesh with the level's lamps (no sun: it is all underground), the pegs' wood.
function throatScene(scene,shared,level,R){
  const V=THREE.Vector3;
  // Only the NEAR lamps nearest the eye are lit at a time (throat-play.js swaps them in each frame): the shader's
  // loop stays short however many lamps the level has.
  const {U,common,lightsGLSL}=stoneScene(scene,shared,{boxes:R.boxes,lights:level.lights.slice(0,level.NEAR),fog:new V(.06,.065,.07),fogDensity:.02,
    sun:new V(1,.93,.74),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:200,egg:new V(0,-1000,0),
    bounce:[.2,.19,.17],floorStep:1000,cull:{xz:1e4,y0:-1e4,y1:1e4},rand:R.rand});
  level.look={U,common,lightsGLSL};
  const pegs=level.pegs.length?buildPegArt(scene,shared,U,common,lightsGLSL,level.pegs):[];
  level.art={pegs,coils:[],coil:null};
  level.sceneStats={boxes:R.boxes.length,lights:level.lights.length};
}
