'use strict';
// SAFE ROOM's inside (?level=safe): a bright, calm control room. SAFE_SIZE: its size and where everything stands (safe.js
// reads it as level.size); safeDecorRules: the furniture's solid boxes and the way round the desk (pure, Node-tested);
// safeDecor: the meshes, all made here: white rounded panels, wood slats, light strips, a curved desk with the crystal
// sockets, small monitors, lamps, chairs, a sofa, plants. One mesh, one shader, its light worked out in it.
const SAFE_SIZE={
  // The room (half width, depth, height), the passage through the wall and the mouth (half width, height).
  CW:6,CD:12,CHH:5,FRONT:1,MW:2.5,MH:4,
  // The shield: a ball that holds the room and its ledge; its front stands 3 m out from the mouth, so the pile on it
  // fills the view from inside. GOAL: what the pile climbs toward (inside the ball).
  SHIELD_R:9.5,CENTER:[0,5.1,-13.5],GOAL:[0,5.2,-4.15],CAP:380,
  // The wall of screens (safe-screen.js) against the back wall, and the depth it takes up.
  SCREEN:{x:0,y:2.6,z:-19.9,yaw:0,width:6},SCREEN_D:.66,
  // The desk: an arc round (x, z) from r0 to r1, half: its half angle, top: its height over the floor.
  DESK:{x:0,z:-11.7,r0:5.6,r1:6.4,half:.62,top:.78},
  // The crystal sockets on it, three in a row under each big screen: the rows' angles and radius, gap between, height.
  SOCKETS:{at:[-.345,0,.345],r:5.9,gap:.27,y:3.44},
  // The rack on the west wall: x of the wall's face, y of the pegs, its slots along z, 2 m apart (two here; a level may
  // give more); bench: the low cabinet's top.
  RACK:{x:-5.9,y:4.05,slots:[-12.2,-14.2],bench:.46},
  // The security cameras in the shaft.
  CAMERAS:[{pos:[6.2,8.5,6.2],look:[-1,1,-3],name:'SHAFT'},{pos:[-6.4,5,-5.6],look:[1.5,.5,1.5],name:'FLOOR'},
    {pos:[0,3.6,6.4],look:[0,4.4,-6],name:'SHIELD'},{pos:[-6.2,11,-1],look:[.6,13.5,-7],name:'WAY UP'}],
};

const safeDecorRules=(()=>{
  const {sin,cos,min,max,hypot,atan2,abs}=Math;
  // The furniture as boxes [x0,x1,y0,y1,z0,z1], y over the room's floor. The desk's arc is cut into slices.
  function solids(Z=SAFE_SIZE){
    const D=Z.DESK,out=[],N=13;
    for(let i=0;i<N;i++){
      const a=-D.half+2*D.half*i/N,b=-D.half+2*D.half*(i+1)/N,xs=[],zs=[];
      for(const q of [a,b])for(const r of [D.r0,D.r1]){xs.push(D.x+sin(q)*r);zs.push(D.z-cos(q)*r);}
      out.push([min(...xs),max(...xs),0,D.top,min(...zs),max(...zs)]);
    }
    for(const [x,z] of CHAIRS)out.push([x-.27,x+.27,0,.9,z-.27,z+.27]);
    for(const [x,z] of PLANTS)out.push([x-.24,x+.24,0,.5,z-.24,z+.24]);
    out.push([5,5.95,0,.42,-14.7,-11.7],[5.65,5.95,0,.86,-14.7,-11.7]);// the sofa
    out.push([3.6,4.3,0,.38,-13.8,-12.6]);// the low table
    const R=rack(Z);out.push([-5.95,-5.4,0,Z.RACK.bench,R.z-R.l/2-.05,R.z+R.l/2+.05]);// the bench under the rack
    return out;
  }
  // The rack's board along the wall: its middle and length.
  function rack(Z=SAFE_SIZE){const s=Z.RACK.slots,a=s[0],b=s[s.length-1];return {z:(a+b)/2,l:abs(a-b)+2.3};}
  // The nine sockets: {screen, slot, at: [x, y, z]}, left to right.
  function sockets(Z=SAFE_SIZE){
    const D=Z.DESK,Q=Z.SOCKETS;
    return Q.at.flatMap((a,screen)=>[0,1,2].map(slot=>{const u=(slot-1)*Q.gap;
      return {screen,slot,at:[D.x+sin(a)*Q.r+cos(a)*u,Q.y,D.z-cos(a)*Q.r+sin(a)*u]};}));
  }
  const CHAIRS=[[-2.75,-16],[2.75,-16]],PLANTS=[[-5.3,-8.75],[5.3,-8.75],[-5.2,-19.1],[5.2,-19.1]];
  // Where a creature in the room at (x, z) heads to get to (px, pz): through the mouth's passage first, and round the
  // desk's nearer end when it stands between them.
  function way(x,z,px,pz,Z=SAFE_SIZE){
    const D=Z.DESK,front=-7-Z.FRONT;
    if((z>front-.4)!==(pz>front-.4)&&(abs(px)>Z.MW-.5||abs(x)>Z.MW-.5)){
      const to=z>front-.4?front-.9:-6.5,gx=max(-Z.MW+.7,min(Z.MW-.7,x));
      return abs(x-gx)>.3&&z<front-.4&&abs(x)>Z.MW-.4?[gx,front-.9]:[gx,to];
    }
    // (r, a), (q, b): where it and you stand round the desk's centre; end: just past the arc's end; at: a point there.
    const r=hypot(x-D.x,z-D.z),q=hypot(px-D.x,pz-D.z),a=atan2(x-D.x,D.z-z),b=atan2(px-D.x,D.z-pz),mid=(D.r0+D.r1)/2,end=D.half+.17;
    const at=(n,k)=>[D.x+sin(n)*k,D.z-cos(n)*k],IN=D.r0-1.2,OUT=D.r1+.65;
    if(r>mid&&q>mid&&abs(a)<1.2&&abs(b)<1.2&&abs(b-a)>.3)return r<OUT-.3&&abs(a)>D.half+.03&&abs(a)<end+.1?at(a>0?end:-end,OUT):at(a+(b>a?.25:-.25),max(r,OUT));
    if((r<mid)!==(q<mid)&&(abs(a)<end-.06||abs(b)<end-.06)&&max(abs(a),abs(b))<2){
      const s=(abs(a)>abs(b)?a:b)>=0?1:-1,k=r<mid?min(r,IN):max(r,OUT);
      if(abs(a-s*end)>.06&&s*a<end)return at(max(-end,min(end,a+s*.25)),k);
      return at(s*end,r<mid?OUT:IN);
    }
    return [px,pz];
  }
  return {solids,rack,sockets,way,CHAIRS,PLANTS};
})();

// ---------- the meshes (browser only) ----------
function safeDecor(scene,S,Z){
  const {PI,sin,cos,min,max,abs}=Math,V=THREE.Vector3,F=S.CH,D=Z.DESK,W1=Z.CW-.08;
  const pos=[],nrm=[],col=[],mat=[],idx=[];
  // One piece: color [r,g,b]; emit: its own light; gloss; pat: 0 plain, 1 wood, 2 floor, 3 cloth, 4 a small screen.
  function add(g,color,{emit=0,gloss=.15,pat=0}={}){
    const b=pos.length/3,P=g.attributes.position,N=g.attributes.normal;
    for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nrm.push(N.getX(i),N.getY(i),N.getZ(i));col.push(...color);mat.push(emit,gloss,pat);}
    if(g.index)for(const i of g.index.array)idx.push(b+i);else for(let i=0;i<P.count;i++)idx.push(b+i);
    g.dispose();
  }
  // A box w x h x d with edges rounded by r, centred at (x, y, z).
  function rbox(w,h,d,r,x=0,y=0,z=0,seg=2){
    r=min(r,w/2,h/2,d/2);
    const n=2*seg+1,g=new THREE.BoxGeometry(1,1,1,n,n,n),P=g.attributes.position,N=g.attributes.normal,v=new V(),H=[w/2-r,h/2-r,d/2-r];
    for(let i=0;i<P.count;i++){
      const q=[P.getX(i),P.getY(i),P.getZ(i)].map(c=>Math.round((c+.5)*n)),e=q.map(k=>k<=seg?k/seg-1:(k-seg-1)/seg);
      v.set(...e.map((c,j)=>c||0)).normalize();
      N.setXYZ(i,v.x,v.y,v.z);
      P.setXYZ(i,x+v.x*r+(q[0]<=seg?-1:1)*H[0],y+v.y*r+(q[1]<=seg?-1:1)*H[1],z+v.z*r+(q[2]<=seg?-1:1)*H[2]);
    }
    return g;
  }
  const cyl=(r0,r1,h,x,y,z,n=20)=>new THREE.CylinderGeometry(r0,r1,h,n).translate(x,y,z);
  // A rounded rectangle (w x d, corners r) as a path; plate: it as a flat slab h thick, bottom at y; hole: cut out.
  function rrect(P,w,d,r){const x=w/2,y=d/2;P.moveTo(-x+r,-y);P.lineTo(x-r,-y);P.absarc(x-r,-y+r,r,-PI/2,0);P.lineTo(x,y-r);P.absarc(x-r,y-r,r,0,PI/2);P.lineTo(-x+r,y);P.absarc(-x+r,y-r,r,PI/2,PI);P.lineTo(-x,-y+r);P.absarc(-x+r,-y+r,r,PI,PI*1.5);return P;}
  function plate(w,d,r,h,y,z,ring=0){
    const s=rrect(new THREE.Shape(),w,d,r);
    if(ring)s.holes.push(rrect(new THREE.Path(),w-2*ring,d-2*ring,max(.02,r-ring)));
    return new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:8}).rotateX(-PI/2).translate(0,y,z);
  }
  // A sector of the desk's ring from r0 to r1, half angle a, h thick with a small bevel, its bottom at y.
  function arc(r0,r1,a,h,y,bevel=.02){
    const s=new THREE.Shape(),b=bevel;
    s.absarc(0,0,r1-b,PI/2-a,PI/2+a,false);s.absarc(0,0,r0+b,PI/2+a,PI/2-a,true);
    return new THREE.ExtrudeGeometry(s,{depth:h-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:28}).rotateX(-PI/2).translate(D.x,y+b,D.z);
  }
  const onArc=(a,r)=>[D.x+sin(a)*r,D.z-cos(a)*r];

  const WHITE=[.76,.78,.79],PALE=[.66,.69,.71],GREY=[.4,.43,.46],DARK=[.13,.15,.17],WOOD=[.66,.47,.3],TEAL=[.13,.47,.47],LEAF=[.2,.42,.24],
    LIGHT=[.86,.95,1],WARM=[1,.86,.66],CLOTH=[.6,.62,.61];
  const {ZF,ZB}=S,ZM=(ZF+ZB)/2;

  // ----- the shell: floor, walls in rounded panels, round corners, ceiling -----
  add(new THREE.PlaneGeometry(2*Z.CW,Z.CD).rotateX(-PI/2).translate(0,F+.012,ZM),[.6,.62,.62],{gloss:.5,pat:2});
  add(new THREE.PlaneGeometry(2*Z.MW,Z.FRONT).rotateX(-PI/2).translate(0,F+.012,ZF+Z.FRONT/2),[.6,.62,.62],{gloss:.5,pat:2});
  // Rows [bottom, top] over the floor: wood slats, white panels, the band over the light line.
  const LOW=[.14,1.06],UP=[1.12,4.3],TOP=[4.46,4.98];
  // A run of wall: along x (side 0: facing z by dir) or along z (side 1), from u0 to u1, its face at at.
  function run(side,dir,at,u0,u1,mods,rows=[LOW,UP,TOP]){
    const L=(u1-u0)/mods;
    const put=(w,y0,y1,u,t,r,c,o)=>add(side?rbox(t,y1-y0,w,r,at+dir*-t/2,F+(y0+y1)/2,u):rbox(w,y1-y0,t,r,u,F+(y0+y1)/2,at+dir*-t/2),c,o);
    for(const [y0,y1] of rows)for(let i=0;i<mods;i++){
      const u=u0+L*(i+.5);
      if(y1<1.1){const n=Math.round(L/.125);for(let k=0;k<n;k++)put(L/n-.03,y0,y1,u0+L*i+(k+.5)*L/n,.05,.014,WOOD,{gloss:.2,pat:1});}
      else put(L-.035,y0,y1,u,.07,.03,y0>4.3?PALE:WHITE,{gloss:.3});
    }
    if(rows.includes(LOW))put(u1-u0,.03,.09,(u0+u1)/2,.03,.01,LIGHT,{emit:.62});
    if(rows.includes(TOP))put(u1-u0,4.34,4.42,(u0+u1)/2,.03,.01,LIGHT,{emit:.8});
  }
  // The dark behind the gaps between panels.
  const back=(w,h,x,y,z,ry)=>add(new THREE.PlaneGeometry(w,h).rotateY(ry).translate(x,F+y,z),[.3,.33,.35]);
  back(Z.CD,5,-W1-.06,2.5,ZM,PI/2);back(Z.CD,5,W1+.06,2.5,ZM,-PI/2);back(12,5,0,2.5,ZB+.02,0);
  for(const s of [-1,1])back(Z.CW-Z.MW,5,s*(Z.CW+Z.MW)/2,2.5,ZF-.02,PI);
  back(2*Z.MW,5-Z.MH,0,(5+Z.MH)/2,ZF-.02,PI);
  run(1,1,-W1,ZB+1,ZF-1,5);run(1,-1,W1,ZB+1,ZF-1,5);
  run(0,1,ZB+.08,-5,5,5);
  run(0,-1,ZF-.08,-5,-Z.MW-.22,1);run(0,-1,ZF-.08,Z.MW+.22,5,1);
  run(0,-1,ZF-.08,-Z.MW-.22,Z.MW+.22,2,[TOP]);
  // Round corners (radius .92 inside the panels' face).
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const cx=sx*5,cz=sz<0?ZB+1:ZF-1,R=.92,a0=Math.atan2(sz,sx);
    for(const [y0,y1,c,o] of [[...LOW,WOOD,{gloss:.2,pat:1}],[...UP,WHITE,{gloss:.3}],[...TOP,PALE,{gloss:.3}],[.03,.09,LIGHT,{emit:.62}],[4.34,4.42,LIGHT,{emit:.8}],[0,5,[.3,.33,.35],{}]]){
      const r=c.length&&y1-y0>4.9?R+.05:R,g=new THREE.BufferGeometry(),P=[],N=[],I=[],n=8;
      for(let i=0;i<=n;i++){const a=a0-PI/4+PI/2*i/n;for(const y of [y0,y1]){P.push(cx+cos(a)*r,F+y,cz+sin(a)*r);N.push(-cos(a),0,-sin(a));}}
      for(let i=0;i<n;i++){const b=i*2;I.push(b,b+2,b+1,b+2,b+3,b+1);}
      g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);add(g,c,o);
    }
  }
  // The ceiling: a lit ring round a floating panel, a second small ring in it.
  add(new THREE.PlaneGeometry(12,12).rotateX(PI/2).translate(0,F+4.985,ZM),PALE);
  add(plate(8.6,8.6,1.6,.03,F+4.94,ZM,.22),LIGHT,{emit:.9});
  add(plate(8.1,8.1,1.4,.1,F+4.82,ZM),WHITE,{gloss:.2});
  add(plate(3.8,3.8,1.9,.03,F+4.795,ZM,.12),LIGHT,{emit:.85});
  // The mouth: panels lining the passage, a rounded white portal at both ends, a light line round it.
  const portal=(z,d,t,w,c,o)=>{
    const s=new THREE.Shape(),h=Z.MH,x=Z.MW+w,r=.5;
    s.moveTo(-x,0);s.lineTo(-x,h+w-r-w);s.absarc(-x+r+w,h-r,r+w,PI,PI/2,true);s.lineTo(x-r-w,h+w);s.absarc(x-r-w,h-r,r+w,PI/2,0,true);s.lineTo(x,0);
    const i=Z.MW-t;s.lineTo(i,0);s.lineTo(i,h-t-r);s.absarc(i-r,h-t-r,r,0,PI/2,false);s.lineTo(-i+r,h-t);s.absarc(-i+r,h-t-r,r,PI/2,PI,false);s.lineTo(-i,0);
    add(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:6}).translate(0,F,z),c,o);
  };
  for(const [w,h,x,y] of [[2*Z.MW+.44,.42,0,Z.MH+.21],[.24,.9,Z.MW+.1,Z.MH-.04],[.24,.9,-Z.MW-.1,Z.MH-.04]])add(new THREE.PlaneGeometry(w,h).rotateY(PI).translate(x,F+y,ZF-.05),WHITE,{gloss:.3});
  portal(ZF-.12,.2,.1,.2,WHITE,{gloss:.35});portal(ZF+Z.FRONT-.16,.2,.1,.02,WHITE,{gloss:.35});
  portal(ZF+.42,.12,.085,0,LIGHT,{emit:.85});
  portal(ZF+.03,Z.FRONT-.1,.065,.18,PALE,{gloss:.3});// the passage's lining, round corners and foot too: no gap between the rings
  for(const s of [-1,1])add(rbox(.05,Z.MH-.4,Z.FRONT-.1,.02,s*(Z.MW-.02),F+Z.MH/2-.1,ZF+Z.FRONT/2),PALE,{gloss:.3});
  add(rbox(2*Z.MW-.6,.05,Z.FRONT-.1,.02,0,F+Z.MH-.02,ZF+Z.FRONT/2),PALE,{gloss:.3});

  // ----- the desk: a wooden arc on white pedestals, a teal edge light, the three socket plates -----
  const top=F+D.top;
  add(arc(D.r0,D.r1,D.half,.06,top-.06),WOOD,{gloss:.4,pat:1});
  add(arc(D.r0+.1,D.r1-.06,D.half-.02,.05,top-.11,0),[.35,.95,.92],{emit:.5});
  add(arc(D.r1-.16,D.r1-.1,D.half-.03,D.top-.16,F+.05,.01),WHITE,{gloss:.3});
  for(const a of [-.52,-.27,.27,.52]){
    const [x,z]=onArc(a,(D.r0+D.r1)/2+.02);
    add(rbox(.5,D.top-.14,.56,.05,0,0,0).rotateY(-a).translate(x,F+(D.top-.1)/2+.02,z),WHITE,{gloss:.3});
    const [fx,fz]=onArc(a,D.r0+.13);
    for(const k of [0,1])add(rbox(.3,.02,.03,.01).rotateY(-a).translate(fx,F+.28+k*.24,fz),TEAL,{gloss:.6});
  }
  // The small monitors (their pictures drawn by the shader), keyboards, mice, lamps and a mug.
  for(const a of [-.5,-.19,.19,.5]){
    const [x,z]=onArc(a,D.r0+.55),put=(g,c,o)=>add(g.rotateX(-.08).rotateY(-a).translate(x,top,z),c,o);
    put(rbox(.6,.36,.035,.03,0,.29,0),DARK,{gloss:.5});
    const face=new THREE.PlaneGeometry(.55,.31).translate(0,.29,.019);put(face,[.3,.8,.82],{emit:.55,pat:4});
    put(rbox(.05,.14,.04,.015,0,.07,-.02),PALE,{gloss:.5});put(rbox(.22,.015,.14,.007,0,.01,0),PALE,{gloss:.5});
    const [kx,kz]=onArc(a,D.r0+.2);
    add(rbox(.4,.022,.13,.01).rotateY(-a).translate(kx,top+.012,kz),WHITE,{gloss:.3});
    for(let r=0;r<3;r++)add(rbox(.36,.008,.026,.004,0,0,-.036+r*.036).rotateY(-a).translate(kx,top+.026,kz),GREY);
    const [mx,mz]=onArc(a+(a>0?.05:-.05),D.r0+.2);add(rbox(.055,.03,.09,.015).rotateY(-a).translate(mx,top+.015,mz),WHITE,{gloss:.4});
  }
  for(const s of [-1,1]){
    const [x,z]=onArc(s*.575,D.r0+.52);
    add(cyl(.085,.095,.025,x,top+.012,z),WHITE,{gloss:.5});add(cyl(.011,.011,.5,x,top+.27,z,8),TEAL,{gloss:.7});
    add(rbox(.34,.03,.06,.014,-s*.12,0,0).translate(x,top+.52,z),WHITE,{gloss:.5});
    add(rbox(.3,.012,.045,.005,-s*.12,0,0).translate(x,top+.5,z),WARM,{emit:.95});
  }
  {const [x,z]=onArc(-.127,D.r0+.62);add(cyl(.04,.035,.09,x,top+.045,z,14),TEAL,{gloss:.6});add(new THREE.TorusGeometry(.028,.007,6,12).translate(x+.045,top+.048,z),TEAL,{gloss:.6});}
  // Under each big screen: a low white plate, a dark inlay for its three sockets, a light line on the screen's side.
  for(const a of Z.SOCKETS.at){
    const [x,z]=onArc(a,Z.SOCKETS.r),put=(g,c,o)=>add(g.rotateY(-a).translate(x,top,z),c,o);
    put(rbox(.98,.06,.44,.028,0,.03,-.04),WHITE,{gloss:.5});
    put(rbox(.86,.012,.27,.005,0,.062,0),DARK,{gloss:.6});
    put(rbox(.86,.02,.03,.008,0,.066,-.19),[.35,.95,.92],{emit:.6});
  }

  // ----- chairs, the rack's wall, sofa, table, plants -----
  safeDecorRules.CHAIRS.forEach(([x,z],i)=>{
    const s=i?1:-1,put=(g,c,o)=>add(g.rotateY(-s*.75).translate(x,F,z),c,o);
    put(rbox(.5,.09,.48,.04,0,.47,0),TEAL,{gloss:.1,pat:3});
    put(rbox(.46,.5,.07,.035,0,.82,0).rotateX(.12).translate(0,0,.14),TEAL,{gloss:.1,pat:3});
    put(rbox(.05,.3,.03,.012,0,.6,.25),GREY,{gloss:.6});
    for(const k of [-1,1]){put(rbox(.045,.03,.26,.014,k*.27,.66,0),DARK,{gloss:.3});put(rbox(.03,.18,.03,.012,k*.27,.57,.06),GREY,{gloss:.6});}
    put(cyl(.028,.028,.36,0,.26,0,10),GREY,{gloss:.7});
    for(let k=0;k<5;k++){const a=k*PI*.4;put(rbox(.27,.03,.04,.012,.13,.06,0).rotateY(a),PALE,{gloss:.6});put(new THREE.SphereGeometry(.03,8,6).translate(cos(a)*.25,.03,-sin(a)*.25),DARK);}
  });
  {
    const R=Z.RACK,{z,l}=safeDecorRules.rack(Z),x=-W1;
    add(rbox(.06,1.5,l,.03,x+.03,R.y+.05,z),TEAL,{gloss:.35});
    for(const y of [R.y+.72,R.y-.62])add(rbox(.03,.03,l-.4,.01,x+.07,y,z),LIGHT,{emit:.9});
    for(const q of R.slots){add(rbox(.03,.9,1.6,.014,x+.07,R.y+.05,q),WHITE,{gloss:.4});
      for(const o of [-.2,.2])add(new THREE.CylinderGeometry(.016,.016,.2,8).rotateZ(PI/2).translate(x+.17,R.y-.1,q+o),GREY,{gloss:.8});}
    add(rbox(.5,R.bench-.06,l,.05,x+.27,F+(R.bench-.06)/2,z),WHITE,{gloss:.35});
    add(rbox(.54,.05,l+.06,.022,x+.28,F+R.bench-.025,z),WOOD,{gloss:.4,pat:1});
    for(let i=0,n=Math.round(l/1.075);i<n;i++)add(rbox(.02,.02,.5,.008,x+.53,F+.3,z-1.6+(i-(n-4)/2)*1.07),TEAL,{gloss:.6});
  }
  add(new THREE.CylinderGeometry(1.75,1.75,.02,44).translate(3.7,F+.02,-13.2),TEAL,{gloss:0,pat:3});
  add(new THREE.TorusGeometry(1.5,.02,4,44).rotateX(PI/2).scale(1,.4,1).translate(3.7,F+.03,-13.2),WHITE,{gloss:0,pat:3});
  // The sofa's base, two seat cushions, its back and arms, a teal cushion.
  add(rbox(.86,.2,2.9,.06,5.47,F+.2,-13.2),CLOTH,{gloss:0,pat:3});
  for(const s of [-1,1]){
    add(rbox(.74,.18,1.24,.07,5.38,F+.36,-13.2+s*.63),CLOTH,{gloss:0,pat:3});add(rbox(.24,.5,1.24,.1,5.74,F+.66,-13.2+s*.63),CLOTH,{gloss:0,pat:3});
    add(rbox(.8,.44,.2,.08,5.48,F+.4,-13.2+s*1.36),CLOTH,{gloss:0,pat:3});
    for(const x of [5.12,5.82])add(cyl(.02,.014,.12,x,F+.06,-13.2+s*1.3,8),WOOD,{pat:1});
  }
  add(rbox(.12,.34,.36,.06).rotateZ(-.25).translate(5.52,F+.62,-14.1),TEAL,{gloss:0,pat:3});
  // The low table: a round-cornered wooden top on a white foot.
  add(rbox(.7,.05,1.2,.024,3.95,F+.355,-13.2),WOOD,{gloss:.4,pat:1});add(rbox(.34,.3,.7,.08,3.95,F+.17,-13.2),WHITE,{gloss:.3});
  add(cyl(.04,.035,.09,4.05,F+.425,-12.85,14),WHITE,{gloss:.6});
  // Plants: a white pot, long bent leaves.
  safeDecorRules.PLANTS.forEach(([x,z],i)=>{
    add(cyl(.23,.17,.42,x,F+.21,z,24),i%2?WHITE:PALE,{gloss:.4});add(cyl(.205,.205,.02,x,F+.42,z,20),[.16,.12,.09]);
    for(let k=0;k<11;k++){
      const a=k*2.4+i,l=.75+.35*sin(k*5.3+i),out=.25+.3*abs(sin(k*1.9)),g=new THREE.PlaneGeometry(.15,l,2,6).translate(0,l/2,0),P=g.attributes.position;
      for(let j=0;j<P.count;j++){const u=P.getY(j)/l,wd=sin(PI*min(1,.12+u*.88))*1.1;P.setXYZ(j,P.getX(j)*wd,P.getY(j)*(1-.25*u*out),out*l*u*u*1.3+abs(P.getX(j))*.25);}
      g.computeVertexNormals();g.rotateY(a).translate(x,F+.42,z);
      const b=g.clone(),I=b.index.array;for(let j=0;j<I.length;j+=3){const t=I[j];I[j]=I[j+1];I[j+1]=t;}
      const N=b.attributes.normal;for(let j=0;j<N.count;j++)N.setXYZ(j,-N.getX(j),-N.getY(j),-N.getZ(j));
      const c=LEAF.map(q=>q*(.8+.4*((k*37%10)/10)));add(g,c,{gloss:.25});add(b,c,{gloss:.25});
    }
  });

  // ----- one mesh; the shader: soft light from the ceiling, the screens' cool light, shade in the corners and under
  // the furniture; power: the strips' strength, alarm: how far they have turned amber -----
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));
  g.setAttribute('tint',new THREE.Float32BufferAttribute(col,3));g.setAttribute('mat',new THREE.Float32BufferAttribute(mat,3));g.setIndex(idx);
  const U={tiles:shaders.uniforms.tiles,t:shaders.uniforms.t,power:{value:1},alarm:{value:0},screens:{value:1},org:{value:new V()}};// org: where the room is put
  const f=x=>x<0?'('+x.toFixed(3)+')':x.toFixed(3);
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,
    vertexShader:`uniform vec3 org;attribute vec3 tint,mat;varying vec3 p,n,c,m;varying vec2 q;
      void main(){p=position;n=normal;c=tint;m=mat;q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p+org,1.);}`.replace('varying vec2 q;','').replace('q=uv;',''),
    fragmentShader:`uniform vec3 org;uniform sampler2D tiles;uniform float t,power,alarm,screens;varying vec3 p,n,c,m;
      float near(float d,float w){return exp(-max(d,0.)/w);}
      float blob(vec2 o,vec2 s){vec2 d=max(abs(p.xz-o)-s,0.);return exp(-length(d)/.16);}
      void main(){
        vec3 N=normalize(n),E=normalize(cameraPosition-org-p);
        vec3 lampC=mix(vec3(1.),vec3(1.25,.62,.34),alarm)*power;
        if(m.x>.01){
          vec3 e=c;
          if(m.z>3.5){
            // A small monitor: rows of bars and a moving line.
            vec2 s=vec2(p.x*9.,(p.y-${f(top)})*26.);float row=floor(s.y),bar=step(fract(s.y),.5)*step(fract(s.x*.7+row*.37),.25+.5*fract(sin(row*17.3+floor(s.x*.7+row*.37)*3.1+floor(t*.7+row*.3))*43.7));
            e=mix(vec3(.05,.13,.16),c,bar*.8+.12*step(.94,fract(s.y*.12-t*.25)));gl_FragColor=vec4(e*mix(.3,1.,screens),1.);return;
          }
          gl_FragColor=vec4(e*m.x*mix(vec3(.3),vec3(1.),power)*mix(vec3(1.),vec3(1.2,.6,.3),alarm)+.05,1.);return;
        }
        vec3 a=c;
        if(m.z>.5&&m.z<1.5){vec2 w=abs(N.y)>.5?vec2(p.x*.35,p.z*3.2):vec2(p.y*.35,(p.x+p.z)*3.2);float k=texture2D(tiles,w*.35).g;float l=texture2D(tiles,w*vec2(.5,2.4)).r;a*=.74+.34*k+.2*l;}
        else if(m.z>1.5&&m.z<2.5){vec2 s=fract(p.xz/1.2+.5),b=min(s,1.-s)*1.2;float e=1.-smoothstep(.006,.022,min(b.x,b.y));a*=(.95+.08*texture2D(tiles,p.xz*.11).r)*(1.-.22*e);}
        else if(m.z>2.5)a*=.84+.3*texture2D(tiles,(p.xz+p.y)*2.3).g;
        // Light: the ceiling's soft sheet, the light bounced off the floor, the wall of screens.
        vec3 up=vec3(0.,${f(F+4.6)},${f(ZM)})-p;float lu=length(up);
        float ceilL=(.5+.5*dot(N,up/lu))*(1.15-.05*lu);
        vec3 L=vec3(.47,.5,.53)*mix(.55,1.,power)+lampC*vec3(.50,.52,.53)*ceilL+vec3(.07,.065,.055)*max(-N.y,0.);
        vec3 sc=vec3(clamp(p.x,-2.6,2.6),${f(F+2.2)},${f(ZB+.6)})-p;float ls=length(sc);
        L+=vec3(.10,.2,.22)*screens*max(dot(N,sc/ls)*.8+.2,0.)*exp(-ls*.32);
        // Shade: where wall, floor and ceiling meet, round the furniture's feet.
        vec3 d=vec3(${f(W1)}-abs(p.x),min(p.y-${f(F)},${f(F+5)}-p.y),min(p.z-${f(ZB)},p.z<${f(ZF)}?${f(ZF)}-p.z:9.));
        float ao=1.-.2*(near(d.x,.35)*(1.-abs(N.x))+near(d.y,.3)*(1.-abs(N.y))+near(d.z,.35)*(1.-abs(N.z)));
        if(N.y>.9&&p.y<${f(F+.06)}){
          vec2 o=p.xz-vec2(${f(D.x)},${f(D.z)});float r=length(o),an=atan(o.x,-o.y);
          float under=smoothstep(.25,-.1,max(max(${f(D.r0)}-r,r-${f(D.r1)}),(abs(an)-${f(D.half)})*6.));
          float s=max(under*.55,.4*max(blob(vec2(${f(-W1+.27)},-13.2),vec2(.2,2.1)),blob(vec2(5.47,-13.2),vec2(.4,1.4))));
          s=max(s,.35*max(blob(vec2(3.95,-13.2),vec2(.3,.55)),max(blob(vec2(-2.75,-16.),vec2(.12)),blob(vec2(2.75,-16.),vec2(.12)))));
          for(int i=0;i<4;i++){vec2 q=vec2(i<2?5.3:5.2,i<2?-8.75:-19.1);if(i==0||i==2)q.x=-q.x;s=max(s,.35*blob(q,vec2(.12)));}
          ao*=1.-s;
        }
        vec3 o=a*L*ao;
        // Sheen: the ceiling's ring and the screens in the polished parts.
        vec3 R=reflect(-E,N);float fr=.04+.5*pow(1.-max(dot(E,N),0.),4.);
        float tc=(${f(F+4.9)}-p.y)/max(R.y,.02);vec2 h=abs(p.xz+R.xz*tc-vec2(0.,${f(ZM)}));float ring=step(0.,R.y)*(1.-smoothstep(.1,.7,abs(max(h.x,h.y)-4.2)));
        o+=m.y*fr*(lampC*(ring*1.1+.16)+vec3(.2,.5,.55)*screens*step(R.z,0.)*.4*step(abs(p.x+R.x*(p.z-${f(ZB)})/max(-R.z,.05)),3.));
        gl_FragColor=vec4(o,1.);
      }`}));
  mesh.frustumCulled=false;mesh.name='safeDecor';scene.add(mesh);
  // The room's light through the shield's life: full while it holds, dipping amber in the warning, low once it is down.
  function light(ph,flick,dt){
    const down=ph==='grace'||ph==='return',to=down?.3:ph==='warn'?.55+.45*flick:1,al=down?.75:ph==='warn'?.45:0,k=Math.min(1,dt*(ph==='warn'?14:4));
    U.power.value+=(to-U.power.value)*k;U.alarm.value+=(al-U.alarm.value)*k;U.screens.value+=((down?.45:1)-U.screens.value)*k;
  }
  return {mesh,light,uniforms:U,triangles:idx.length/3};
}
