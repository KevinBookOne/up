'use strict';
// TUTORIAL's journey: from the Climbing Room's top on foot through tunnels to the swinging place, the bomb cavern with
// its bars, the hall and the safe room. All of it lies north (-z) of the climb, one room behind the other. Out of the hall
// the last part goes east (+x), beside them: a shaft and the drill's tunnel (drill-place.js, tutorial-drill.js); only there when it is played.
// journeyRules: where everything is and what the bars and bombs do (pure); journeyLevel: puts the rooms into the
// tutorial's level; buildJourneyScene: their meshes, made in slices while the climb is played; journeyShelter: the safe
// room's play; journeyRoom: all the play.
// The swinging place is made by swingPart(o) (rope stick) when that is there; until then a plain bridge crosses it.
const journeyRules=(()=>{
  const {min,max,hypot}=Math,D=typeof drillPlace==='undefined'?null:drillPlace;
  // SEAMS: the planes (z) between the climb, the swinging place, the bomb cavern and the hall. The rooms' grids share
  // their nodes (.25 m) and the tunnels are cut into both sides alike, so they fit without a step.
  const SEAMS=[-9.3,-72,-113];
  // The tunnels: the middle of the floor [x, z, y] from room to room. R: half the width, UP: straight up to the vault.
  const R=1.45,UP=1.15,TUNNELS=[
    [[-2.7,-6.9,30.04],[-2.7,-11.6,30],[-.9,-15.4,30],[0,-18.4,30],[0,-20.4,30]],
    [[0,-66.6,30],[0,-71,30],[3.2,-75.6,28.8],[3.2,-79.6,27.4],[0,-84,26.1],[0,-87.6,26]],
    [[0,-106.6,26],[0,-110.6,26],[-3.4,-114.6,25.8],[-3.4,-118.6,25.3],[0,-122.4,25],[0,-126,25]]];
  // The parts of the journey: the place each starts from (also for [ ] and T) and where it begins (z).
  const PARTS=[{name:'climb',z:Infinity},{name:'swing',z:-17,at:{x:0,y:30,z:-18.6}},{name:'bombs',z:-83,at:{x:0,y:26,z:-85}},{name:'safe',z:-121,at:{x:0,y:25,z:-123.2}},...D?[{name:'drill',z:-Infinity,at:D.START}]:[]];
  // SPAN: the parts played, [first, last] (a part can be played alone, tutorial.js SPANS). There the tunnel is closed behind
  // the first one's start and at SHUT[last] (z); a part ends as you come to ENDS[last]. The last two end by themselves.
  const SPAN=[0,D?4:3],ENDS=[-Infinity,-68.6,-111,-Infinity,-Infinity],SHUT=[-Infinity,-71,-112.4,-Infinity,-Infinity];
  // In the shaft or the drill's tunnel: beside the others, so by x (nothing else lies there).
  const beside=(x,z)=>!!D&&x>D.SEAM&&z<SEAMS[2];
  const partAt=p=>{if(beside(p.x,p.z))return 4;let i=0;while(i<3&&p.z<PARTS[i+1].z)i++;return i;};
  // The rooms: box: the grid, c: the middle, w, l: half width (x) and length (z), y: the floor, h: the ceiling over it.
  // (The two that break: nothing changes within 2 m of the box, which is at the floor: bombs open walls and leave no pits.)
  const ROOMS=[
    {name:'swing',box:{x0:-10,x1:10,y0:18,y1:41,z0:-72.25,z1:-9.25,cell:.25},c:[0,-43.5],w:6.6,l:24.3,y:21.6,h:16.6},
    {name:'bombs',box:{x0:-15,x1:15,y0:24,y1:38.5,z0:-113.25,z1:-71.75,cell:.25},c:[0,-97.2],w:9.4,l:11,y:26,h:8.4},
    {name:'hall',box:{x0:-16,x1:16,y0:23,y1:37.5,z0:-151,z1:-112.75,cell:.25},c:[0,-135.5],w:11.4,l:11.4,y:25,h:8.6},
    ...D?[{name:'drill',box:D.BOX,c:[33,D.Z],w:4,l:4,y:D.Y,h:4},{name:'shaft',box:D.SHAFT.box,c:[23.5,D.Z],w:6,l:9,y:21.5,h:18}]:[]];
  // Lanterns: a point [x, y, z] and the bearing (degrees) of the wall it hangs on.
  // FILL: a dim light in the middle of the big rooms, without a lantern: [x, y, z, r, g, b, how far].
  const FILL=[[],[[0,31.5,-91.5,.5,.4,.28,15],[0,31.5,-103,.5,.4,.28,15]],[[0,31,-130,.5,.4,.28,17],[0,31,-141,.5,.4,.28,17],[0,28.4,-147,.6,1,1.2,12]],
    // (The tunnel's four move and change, also in the shaft: drillShow's light(). There, too: the cold light on the entry's wall.)
    ...[[],[[22,34,-133,.62,.9,1.12,13],[21.5,29,-139,.36,.52,.66,10],[21.5,29,-127,.36,.52,.66,10],[22,18.5,-133,.62,.9,1.12,13]]].map(l=>[0,1,2,3].map(()=>[0,-500,0,0,0,0,.001]).concat(l))];
  const LAMPS=[
    [[-2.7,31.8,-12.4,-90],[0,33,-25,90],[0,33.4,-32,-90],[0,33,-40,90],[0,33.2,-48,-90],[0,33.1,-56,90],[0,33.3,-63,-90],[0,25,-30,-90],[0,25.2,-44,90],[0,25.1,-57,-90],[0,31.8,-70.6,-90]],
    [[3.2,29.6,-77.6,90],[-3,28.6,-88,-60],[3,28.8,-90,75],[0,28.7,-96.5,-90],[0,29,-101,90],[-3,28.6,-104,-120],[0,27.8,-110,90]],
    [[-3.4,27.3,-116.6,-90],[3,27.8,-127,60],[-3,28,-129,-60],[0,28.2,-137,90],[0,28,-139,-90]],
    [],[[16.7,27.4,-133,0],[16.7,27.5,-133,180],[31,27.2,-133,0],[31,27.3,-133,180]]];
  // The hall's, with the shaft's mouth in its east wall: two on either side of it.
  const HALL=LAMPS[2].map((q,i)=>i===1?[3,27.9,-126.3,90]:i===3?[3,27.9,-140.4,90]:q);
  // ---------- the bomb cavern ----------
  // NECK: a wall across it with one opening (z, half its thickness, half the opening, its height); POCKETS: side caves
  // {x, z: their mouth, u: which way they go (x), l: how deep}, r wide each way.
  const NECK={z:-97.2,t:.9,w:2.6,h:5.2},PR=1.7,POCKETS=[{x:-8.6,z:-91.6,u:-1,l:2.9},{x:8.6,z:-103,u:1,l:2.9},{x:-8.6,z:-102.6,u:-1,l:2.9}];
  // GATES: bars from floor to ceiling. ax 0: they stand in a row along x, 1: along z; w: half the row. way: across the way out.
  const gate=(x,z,ax,w,y0,y1,way=false)=>({x,z,ax,w,y0,y1,way,whole:true});
  const GATES=[gate(0,NECK.z,0,3.1,25.8,32,true),gate(0,-109.3,0,1.8,25.8,29.2,true),...POCKETS.map(q=>gate(q.x+q.u*1.35,q.z,1,2.1,25.8,29.6))];
  // Crystals: in the side caves' ends [pocket, across, up], and lying on the tunnel behind the last bars [x, z].
  const ORE=[[0,-.5,1.1],[0,.7,1.5],[1,0,1.25],[2,-.6,1.4],[2,.6,1.05]],LOOSE=[[-.6,-111.6],[-2.5,-114],[-3.6,-117]];
  // CRATE: at the way in. BOMBS: what it gives, and again when all are used and gone off; WAIT: that long after the last (s).
  const CRATE={x:1.9,z:-89.2,w:.45,h:.6,y:26},BOMBS=5,WAIT=1.2;
  // ---------- the safe room ----------
  // SAFE: the middle of its mouth's foot (x, y) and the mouth's plane (z), at the end of the hall. IN: so far behind the
  // plane the shield closes, KEEP: it holds you this far from it, ASK: how near to it E opens the shield; COVER: the
  // creatures' face, out from it (m). size(): Stage 1's room with one place on the rack; its shield is a wider ball, so that
  // it stands like a pane right before the mouth.
  const SAFE={x:0,y:25,z:-149,IN:1.3,KEEP:.75,ASK:3.4,COVER:.95};
  const size=()=>({...SAFE_SIZE,SHIELD_R:14,CENTER:[0,4.6,-20.2],RACK:{...SAFE_SIZE.RACK,slots:[-13.2]},SCREEN:{...SAFE_SIZE.SCREEN,noise:true}});
  // S.phase: 'quiet' until you are in, then 'closed', then 'open'. step(p): true as it closes; ask(p, armed, left): E: 'open',
  // 'rifle' (that first), 'turret' (left: it still stands on the bench: said once), or null: you are not at the mouth, looking out.
  const shelter=()=>{const S={phase:'quiet',said:false},at=p=>S.phase==='closed'&&p.z>SAFE.z-SAFE.ASK&&Math.abs(p.x-SAFE.x)<3.2&&Math.cos(p.yaw)<-.2;return {S,at,
    step(p){
      if(S.phase==='quiet'&&p.z<SAFE.z-SAFE.IN&&p.y>SAFE.y-.6){S.phase='closed';return true;}
      if(S.phase==='closed'&&p.z>SAFE.z-SAFE.KEEP){p.z=SAFE.z-SAFE.KEEP;p.vz=min(0,p.vz);}
      return false;
    },
    ask(p,armed,left=false){if(!at(p))return null;if(!armed)return 'rifle';if(left&&!S.said){S.said=true;return 'turret';}S.phase='open';return 'open';},
    reset(){S.phase='quiet';S.said=false;}};};
  // The cards here whose word has come true, so that they go: the shield is covered, the upgrade bought; open: all of them.
  const told=s=>['shield','upgrade','rifle'].filter((id,i)=>s.open||[s.full,s.bought][i]);
  // THINGS: skeletons and jars on each room's floor (remains.js's lines).
  const THINGS=[[],[['jar',3.1,26.4,-88.1],['pot',3.5,26.4,-88.7],['bones',4.9,26.4,-95.3,{gear:'helmet'}],['shards',-3.6,26.4,-94.6],
    ['bones',-5,26.4,-99.4,{gear:'pick'}],['jug',6.4,26.4,-106.2],['jar',7,26.4,-105.7]],[],[],[]];
  // WAY: the shield in the mouth of the way to the drill: its middle (x, y) and radius (m); NEAR: so near it says why (m).
  const WAY={x:12.6,y:26.3,r:2.9,NEAR:1.2};
  // STEP: from bar to bar (m), BAR: a bar's radius, CROSS: from one cross bar to the next, THICK: half a gate's depth
  // for bodies and bombs; NEAR: a bomb breaks the bars this near: as far as it kills (bombRules.KILL), and more than any
  // hole's reach, so bars never hang in the air and nobody digs round the last ones.
  const STEP=.36,BAR=.05,CROSS=1.45,THICK=.08,NEAR=6;
  const local=(g,x,y,z)=>g.ax?[z-g.z,y,x-g.x]:[x-g.x,y,z-g.z];
  // Metres from a point to a gate, taken as a plate.
  function plate(g,x,y,z){
    const [u,h,v]=local(g,x,y,z),a=Math.abs(u)-g.w,b=max(g.y0-h,h-g.y1),c=Math.abs(v)-THICK;
    return a>0||b>0||c>0?hypot(max(a,0),max(b,0),max(c,0)):max(a,b,c);
  }
  const crossAt=g=>{const l=[];for(let y=g.y0+.75;y<g.y1-.3;y+=CROSS)l.push(y);return l;};
  // A ray against the bars themselves: metres, or Infinity between them.
  function ray(g,o,d){
    const [u,y,v]=local(g,o[0],o[1],o[2]),e=g.ax?[d[2],d[1],d[0]]:[d[0],d[1],d[2]];if(Math.abs(e[2])<1e-6)return Infinity;
    const t=-v/e[2],a=u+e[0]*t,h=y+e[1]*t;if(t<0||Math.abs(a)>g.w||h<g.y0||h>g.y1)return Infinity;
    const k=Math.abs(((a+g.w)%STEP+STEP)%STEP-STEP/2);
    return k<BAR*1.3||crossAt(g).some(c=>Math.abs(h-c)<BAR)?t:Infinity;
  }
  // The bars of a gate: {x, z, y0, y1} standing, {x, z, y, l} lying (cross bars, l long).
  function bars(g){
    const l=[];for(let u=-g.w+STEP/2;u<g.w;u+=STEP)l.push(g.ax?{x:g.x,z:g.z+u,y0:g.y0,y1:g.y1}:{x:g.x+u,z:g.z,y0:g.y0,y1:g.y1});
    return {up:l,cross:crossAt(g).map(y=>({x:g.x,z:g.z,y,l:2*g.w}))};
  }
  const breaks=(g,c)=>g.whole&&plate(g,c.x,c.y,c.z)<=NEAR;
  // They ring as a bomb b meets them: true once each time. (It bounces off them as off any wall: they are in F.)
  function rings(g,b){
    const on=g.whole&&plate(g,b.x,b.y,b.z)<.3;if(on===(b.on===g))return false;
    b.on=on?g:null;return on;
  }
  // More bombs, while they are in your bag (bag.js). S: {calm: s since all were used}; pouch: bombPouch's state. 'more' or null.
  const supply=()=>{const S={calm:0,refills:0};return {S,
    step(dt,pouch){
      if(pouch.left>0||pouch.hand>=0||pouch.air.length){S.calm=0;return null;}
      if((S.calm+=dt)<WAIT)return null;
      S.calm=0;S.refills++;pouch.left=BOMBS;return 'more';
    },reset(){Object.assign(S,{calm:0,refills:0});}};};
  return {SPAN,ENDS,SHUT,LAMPS,HALL,beside,FILL,NL:13,SEAMS,R,UP,TUNNELS,PARTS,partAt,ROOMS,NECK,PR,POCKETS,GATES,ORE,LOOSE,THINGS,CRATE,BOMBS,WAIT,STEP,BAR,NEAR,plate,ray,bars,breaks,rings,supply,SAFE,WAY,size,shelter,told};
})();

// The tutorial's level (climbLevel) with the rooms behind it.
function journeyLevel(level,span=journeyRules.SPAN){
  const {abs,min,max,hypot,sin,cos,sqrt,PI}=Math,J=journeyRules,{smin,smax}=caveMath,noise=caveNoise(20261226),Q=J.SAFE,Z=J.size(),shell=safeShell(Z);
  const back=span[0]&&span[0]<4?J.PARTS[span[0]].at.z+1.6:Infinity,shut=J.SHUT[span[1]];
  // The shaft and the drill's tunnel, when they are played: their rock (alone: closed behind the start), the mouth in the hall.
  const D=span[1]===4?drillPlace:null,dig=D&&drillRock(),pit=D&&shaftRock(span[0]===4?D.START.x-1.1:-Infinity);
  // ---------- the rock, as functions of height, then x and z (metres to rock, roughly; positive in the open) ----------
  // The tunnels near height y: how far inside one a point is, -9 far from any.
  function tubes(y){
    const l=[];for(const P of J.TUNNELS)P.forEach((a,i)=>{const b=P[i+1];if(b&&y>min(a[2],b[2])-1.6&&y<max(a[2],b[2])+4)l.push([a,b,(b[0]-a[0])**2+(b[1]-a[1])**2]);});
    if(!l.length)return null;
    return (x,z)=>{
      let d=9,h=0;
      for(const [a,b,q] of l){const ex=b[0]-a[0],ez=b[1]-a[1],t=max(0,min(1,((x-a[0])*ex+(z-a[1])*ez)/q)),e=hypot(x-a[0]-ex*t,z-a[1]-ez*t);if(e<d){d=e;h=a[2]+(b[2]-a[2])*t;}}
      if(d>3.4)return -9;
      return smin(J.R-hypot(d,max(0,y-h-J.UP),max(0,h+.7-y))+.16*noise(x*.8,y*.8,z*.8)+.05*noise(x*2.1,y*2.1,z*2.1),(y-h-.04*noise(x*1.1,7,z*1.1))*.9,.25)*.92;
    };
  }
  // A natural hall: walls of a rounded box with bumps, a vault, an uneven floor.
  function hall(o,y){
    if(y<o.y-3)return ()=>y-o.y;
    return (x,z)=>{
      const u=(x-o.c[0])/o.w,v=(z-o.c[1])/o.l,r=sqrt(sqrt(u*u*u*u+v*v*v*v)),wall=(1-r)*min(o.w,o.l)*1.02;
      let a=smin(wall,o.y+o.h-y,3.4);if(a<-2.6)return a;
      const near=max(0,1-abs(a)/2.8);if(near>0)a+=min(1,near*1.6)*(noise(x*.3,y*.3,z*.3)*.62+noise(x*.8+9,y*.75,z*.8)*.2);
      if(y>o.y+3.4)return min(a*.92,y-o.y-1);
      return smin(a*.92,y-o.y-.1*noise(x*.5,3,z*.5)-.6*max(0,1-max(0,wall)/2.2)**2,.6);
    };
  }
  // The swinging place's own module, when it is there. What it gives and gets: the end of journey-contract.md.
  const made=typeof swingPart!=='undefined'?swingPart({box:J.ROOMS[0].box,IN:{x:0,y:30,z:-18.6},OUT:{x:0,y:30,z:-67.4},noise}):null;
  const LAYERS=[
    // The swinging place: a deep cleft; the plain bridge over it, on two pillars, until its own module is there.
    made?made.layer:y=>{
      const o=J.ROOMS[0],h=hall(o,y),n=y<37;
      return (x,z)=>{
        let a=h(x,z);if(!n||a<-1)return a;
        const s=(z+20)/-47,t=30+.05*noise(x*.7,2,z*.7),u=abs((s*5%1+1)%1*2-1),w=1.15+.22*noise(x*.4,y*.5,z*.4),b=t-.7-2.6*u*u*u*u;
        a=smin(a,smax(abs(x)-w,max(y-t,b-y),.25),.2);
        for(const k of [-29.4,-38.8,-48.2,-57.6]){const d=hypot(x,(z-k)*1.1)-(.75+.35*max(0,(26-y)/4)**2)-.25*noise(x*.6,y*.6,z*.6);a=smin(a,max(d,y-29.6)*.9,.5);}
        return a;
      };
    },
    // The bomb cavern: a wall across it with one opening, three side caves.
    y=>{
      const h=hall(J.ROOMS[1],y),N=J.NECK,f=J.ROOMS[1].y;
      return (x,z)=>{
        let a=h(x,z);const n=abs(z-N.z)-N.t-.4*noise(x*.5,y*.5,3);
        if(n<a+.5)a=smin(a,smax(n,smin(N.w-abs(x)+.35*noise(x*.6,y*.6,9),N.h-(y-f),1.4),.5),.4);
        if(y<f+4.5)for(const q of J.POCKETS){
          const u=max(-1,min(q.l,(x-q.x)*q.u)),d=hypot(x-q.x-q.u*u,y-f-J.PR*.72,z-q.z);if(d>J.PR+1.6)continue;
          a=smax(a,smin(J.PR-d+.22*noise(x*.7,y*.7,z*.7),y-f-.06*noise(x*1.1,5,z*1.1),.25)*.92,.3);
        }
        return a;
      };
    },
    // The hall; in its far wall the safe room's mouth.
    y=>{
      const h=hall(J.ROOMS[2],y);if(y<Q.y-1.5||y>Q.y+6.5)return h;
      return (x,z)=>{
        let a=h(x,z);const d=z-Q.z;
        if(D&&x>8&&abs(z-D.Z)<7)a=smax(a,min(D.open(x,y,z,D.PRE),(x-8.5)*.8),.3);
        return d<6&&abs(x-Q.x)<Z.CW+1?shell.porch(a,x-Q.x,y-Q.y,d,3.15+.5*max(0,min(2,d)),.14*noise(x*.8,y*.8,z*.8)*max(0,min(1,d-.4)),5.5):a;
      };
    }];
  const rooms=J.ROOMS.slice(0,D?5:3).map((o,i)=>{
    if(i===4)return {...o,i,pit,field:pit.field,carver:{before:(x,y,z)=>{const k=pit.was(x,y,z);return k?-.1-.09*k:1;},orig:pit.V,reset(){},blast:()=>null,detach:()=>[]},cuts:[],changes:[],done:false,at:pit.at,exact:pit.exact,fill(ms){return this.done=pit.fill(ms);}};
    if(i===3)return {...o,i,dig,field:dig.field,carver:{before:dig.at,orig:dig.first,reset(){},blast:()=>null,detach:()=>[]},cuts:[],changes:[],done:false,at:dig.at,exact:dig.exact,fill(ms){return this.done=dig.fill(ms);}};
    if(!i&&made)o={...o,...made.room,box:{...o.box,...made.box}};
    const whole=y=>{const a=LAYERS[i](y),t=tubes(y);return t?(x,z)=>smax(a(x,z),t(x,z),.3):a;};
    const layer=back===Infinity&&shut===-Infinity?whole:y=>{const a=whole(y);return (x,z)=>min(a(x,z),(min(back-z,z-shut)+.3*noise(x*.9,y*.9,4))*.9);};
    const B=o.box,C=B.cell,NX=Math.round((B.x1-B.x0)/C)+1,NY=Math.round((B.y1-B.y0)/C)+1,NZ=Math.round((B.z1-B.z0)/C)+1;
    // All rock until fill() has worked it out.
    const field=caveGrid(new Float32Array(NX*NY*NZ).fill(-1),NX,NY,NZ,B),// (The swinging place does not break.)
      carver=i?caveCarver(field,{shell:2,seed:4300+i}):{before:field.at,orig:field.V,reset(){},blast:()=>null,detach:()=>[]};
    const q={...o,i,layer,field,carver,cuts:[],changes:[],done:false,row:0,at:field.at};
    // The rock from its function: where a thing stands, before the grid is there.
    q.exact=(x,y,z)=>layer(y)(x,z);
    // Works the grid out, a strip of nodes at a time, for about ms; true when all of it is there.
    let f=null;
    q.fill=(ms=Infinity)=>{
      const all=ms===Infinity,t0=all?0:performance.now(),V=field.V,O=carver.orig;
      while(q.row<NY*NZ){
        const k=q.row%NZ,j=(q.row-k)/NZ;if(!k||!f)f=layer(B.y0+j*C);
        const z=B.z0+k*C;for(let l=0,m=q.row*NX;l<NX;l++,m++){const v=f(B.x0+l*C,z);V[m]=O[m]=v;}
        q.row++;if(!all&&performance.now()-t0>ms)return false;
      }
      return q.done=true;
    };
    return q;
  });
  // The first tunnel's mouth, cut into the climb's own rock.
  {const {V,NX,NY,NZ,C,box:B}=level.field;for(let j=0,i=0;j<NY;j++){const y=B.y0+j*C,t=y>28&&y<34?tubes(y):null;if(!t){i+=NX*NZ;continue;}
    for(let k=0;k<NZ;k++)for(let l=0;l<NX;l++,i++){const z=B.z0+k*C;if(z<-5)V[i]=smax(V[i],t(B.x0+l*C,z),.3);}}}
  // (Bronze whose rock is gone with it.)
  const lost=level.bronze.filter(q=>level.rock(...q.c.map((v,i)=>v-q.N[i]*.05))>.02);for(const l of [level.pieces,level.bronze])for(const q of lost){const i=l.indexOf(q);if(i>=0)l.splice(i,1);}

  // ---------- one level out of all ----------
  const [S0,S1,S2]=J.SEAMS,E=D?D.SEAM:Infinity,beside=(x,z)=>x>E&&z<S2,roomAt=(x,z)=>beside(x,z)?rooms[x<D.JOIN?4:3]:z<S2?rooms[2]:z<S1?rooms[1]:rooms[0];
  const F0=level.F,rock0=level.rock,rock=(x,y,z)=>z>S0?rock0(x,y,z):roomAt(x,z).at(x,y,z);
  // The bridge as a slab over the shaft. level.bridge(x,z,y): the height of its floor there, null: none (any more); drill-bridge.js puts its own in.
  function deck(d,x,y,z){
    const {A,B,W}=D.BRIDGE,a=max(A[0]-x,x-B[0]),c=abs(z-D.Z)-W/2,o=hypot(max(a,0),max(22.5-y,y-25.6,0),max(c,0));if(o>.5)return min(d,o);
    const h=level.bridge(max(A[0],min(B[0],x)),max(D.Z-W/2+.01,min(D.Z+W/2-.01,z)),y);if(h===null)return d;
    const b=max(y-h,h-.16-y),s=hypot(max(a,0),max(b,0),max(c,0));return min(d,s>0?s:max(a,b,c));
  }
  // The shaft with the bridge, the tunnel with the machine in it (level.tip: where its tip is), and nobody over the ledge at its end.
  const tunnel=(x,y,z)=>{const d=x<D.JOIN?deck(pit.at(x,y,z),x,y,z):dig.at(x,y,z);return x>level.tip-D.LONG-5?min(d,D.machine(x,y,z,level.tip),D.LEDGE-.5-x):d;};if(D){level.tip=D.PRE;level.bridge=D.bridgeAt;}
  // The safe room behind its mouth's plane, and from the hall the wall round the mouth.
  const inside=(x,y,z)=>shell.inside(x-Q.x,y-Q.y,z-Q.z-shell.S.W);
  function front(d,x,y,z){const e=z-Q.z,u=min(Z.MW-.05-abs(x-Q.x),y-Q.y,Z.MH-.05-y+Q.y);return min(d,u>0?hypot(e,u):e);}
  // F: everything solid: the bars too (as plates: nobody gets through), the crate and the safe room.
  const solid=made&&made.solid,gates=J.GATES.map(g=>({...g})),K=J.CRATE;
  // The way to the drill: a ball of the safe room's shield stands in its mouth until that one is open (journeyShelter): the safe room comes first.
  const way=D&&span[0]<4?{...J.WAY,z:D.Z,shut:true}:null,ball=(x,y,z)=>way&&way.shut&&x>way.x-way.r-3?hypot(x-way.x,y-way.y,z-way.z)-way.r:Infinity;level.way=way;
  const F=(x,y,z)=>min(all(x,y,z),ball(x,y,z)),all=(x,y,z)=>{
    if(z>S0)return F0(x,y,z);if(beside(x,z))return tunnel(x,y,z);if(z<Q.z)return inside(x,y,z);
    let d=roomAt(x,z).at(x,y,z);if(z<Q.z+2.5)return front(d,x,y,z);
    if(z>S1)return solid?min(d,solid(x,y,z)):d;
    if(d>0&&z>S2-1&&y<33){
      for(const g of gates)if(g.whole&&abs(z-g.z)<5){const e=J.plate(g,x,y,z);if(e<d)d=e;}
      if(z>K.z-3&&z<K.z+3){const a=max(abs(x-K.x)-K.w,0),b=max(y-K.y-K.h,0),c=max(abs(z-K.z)-K.w,0);d=min(d,hypot(a,b,c));}
    }
    return d;
  };
  const kit=caveKit(F,{top:level.TOP,bottom:-1.5}),M=kit.movement;
  // Looks and shots go between the bars.
  const open=caveKit((x,y,z)=>z>S0?F0(x,y,z):z<Q.z+2.5||beside(x,z)?F(x,y,z):min(roomAt(x,z).at(x,y,z),ball(x,y,z)),{top:level.TOP,bottom:-1.5});
  function barHit(o,d){let b=null;for(const g of gates)if(g.whole){const t=J.ray(g,o,d);if(t<(b?b.dist:Infinity))b={dist:t,gate:g};}return b;}
  function rayDistance(q){const t=open.rayDistance(q),b=q.origin.z<-60&&q.origin.x<E?barHit([q.origin.x,q.origin.y,q.origin.z],[q.direction.x,q.direction.y,q.direction.z]):null;return b?min(t,b.dist):t;}

  // ---------- crystals ----------
  // Found on the rock as it is worked out, before the grid is there.
  function wallFrom(q,x,y,z,ux,uz){
    let t=0,d;while((d=q.exact(x+ux*t,y,z+uz*t))>.004&&t<8)t+=max(.006,d*.6);
    const e=.1,X=x+ux*t,Z=z+uz*t,a=q.exact(X+e,y,Z)-q.exact(X-e,y,Z),b=q.exact(X,y+e,Z)-q.exact(X,y-e,Z),c=q.exact(X,y,Z+e)-q.exact(X,y,Z-e),l=hypot(a,b,c)||1;
    return {x:X,y,z:Z,n:[a/l,b/l,c/l],f:0,gone:false};
  }
  const first=level.clusters.length;// (the climb's own come before)
  for(const [i,a,h] of J.ORE){const q=J.POCKETS[i];level.clusters.push(wallFrom(rooms[1],q.x+q.u*q.l*.8,J.ROOMS[1].y+h,q.z+a,q.u,0));}

  // ---------- the blast (as stageLevel's; the climb's and the swinging place's rock does not break) ----------
  const cuts=[];let blasts=0;
  function blast(c){
    const out={box:null,pieces:[],props:[],lamps:[],crystals:[],gates:gates.filter(g=>J.breaks(g,c))};
    for(const g of out.gates)g.whole=false;
    if(c.z>S1||c.z<Q.z||beside(c.x,c.z))return out;
    const q=roomAt(c.x,c.z),b=q.carver.blast(c.x,c.y,c.z,bombRules.HOLE,++blasts);q.cuts.push(c);cuts.push(c);
    if(b){out.box=b;q.changes.push(b);out.pieces=q.carver.detach(b);for(const o of out.pieces){o.room=q;q.changes.push(o.box);}}
    for(const l of q.lamps||[])if(l.whole&&(hypot(l.x-c.x,l.y-c.y,l.z-c.z)<bombRules.HOLE||rock(...l.mount)>.15)){l.whole=false;out.lamps.push(l);}
    // A crystal whose rock is gone is blown loose.
    out.crystals=level.clusters.filter((k,i)=>i>=first&&!k.gone&&rock(k.x-k.n[0]*.1,k.y-k.n[1]*.1,k.z-k.n[2]*.1)>.1);
    return out;
  }
  function restore(){for(const q of rooms)if(q.cuts.length){q.carver.reset();q.changes.length=q.cuts.length=0;for(const l of q.lamps||[])l.whole=true;}cuts.length=blasts=0;for(const g of gates)g.whole=true;}
  level.buildScene=(scene,shared)=>buildJourneyScene(scene,shared,level);
  // What a pick meets behind the climb.
  const near=level.surface,barred=level.barred;
  const metal=(x,y,z)=>z>S1?!!(made&&made.gold)&&made.gold(x,y,z):gates.some(g=>g.whole&&J.plate(g,x,y,z)<.05)||ball(x,y,z)<.05;
  level.surface=(p,n)=>p.z>S0?near(p,n):{kind:beside(p.x,p.z)?D.machine(p.x,p.y,p.z,level.tip)<.06?'bronze':'stone':p.z<Q.z+.1||metal(p.x,p.y,p.z)?'bronze':level.clusters.some(c=>!c.gone&&hypot(p.x-c.x,p.y-c.y,p.z-c.z)<.42)?'gone':'stone',tile:-1,lean:n.y<level.LEANS};
  // The safe room (safe.js): climbs: two picks are in hand; what the offers are made of; what lies on the rack; no creature
  // crawls in; its shield holds until you open it.
  level.kit.push('none');
  Object.assign(level,{climbs:true,upgradable:['pick','crystal','rifle'],/* (not the revolver: five chambers stay five) */rack:['rifle'],size:Z,room:{shield:false,climb:false},holds:true,
    barred:(q,n)=>q[2]>S0?!!barred&&barred(q,n):q[2]<Q.z+1.2});
  level.turret=span[1]>2;// (turret.js: made at load, though it is yours later)
  Object.assign(level,{words:{goal:'Find the way out',note:'Climb, swing, throw bombs, rest, fight. Tab shows how a thing works.'},far:rooms,span,swing:made,rock,F,space:kit,stats:kit.stats,gates,barHit,firstOre:first,blast,restore,changes:[],drop:()=>[],follow(){},bombs:0,WAVE:0,
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0)});
  return level;
}

// ---------- the rooms' meshes (browser only) ----------
// Each room is a cave of buildCaveScene (cave-room.js) in a group of its own, begun as solid rock. level.build makes it real
// a few milliseconds a frame: first the grid, then the face, chunk by chunk, then the loose stones.
function buildJourneyScene(scene,shared,level){
  const {max,min,hypot,sin,cos,PI}=Math,J=journeyRules,deg=PI/180,V=THREE.Vector3,rooms=level.far;
  const keep=new THREE.Group(),old=new Set(scene.children);
  // One light for all: a blast's.
  const lamp=q=>{
    const list=(!q.i&&level.swing&&level.swing.lamps||(q.i===2&&rooms[3]?J.HALL:J.LAMPS[q.i])).map(([x,y,z,f])=>{const a=f*deg;let t=0,d;while((d=q.exact(x+sin(a)*t,y+.5,z-cos(a)*t))>.01&&t<16)t+=max(.01,d*.7);
      const out=min(.75,t*.55);return {x:x+sin(a)*(t-out),y,z:z-cos(a)*(t-out),top:y+.55,a,mount:[x+sin(a)*(t+.1),y+.5,z-cos(a)*(t+.1)],whole:true};});
    return list;
  };
  for(const q of rooms)q.lamps=lamp(q);
  // Lamps of the next room shine through the seam: r m from it.
  const light=q=>[q.x,q.y,q.z,1.62,1.05,.57,11],over=(l,z)=>l.filter(q=>Math.abs(q.z-z)<9).map(light),east=(l,x)=>l.filter(q=>Math.abs(q.x-x)<9&&Math.abs(q.z-drillPlace.Z)<9).map(light);
  level.lights=over(rooms[0].lamps,J.SEAMS[0]);
  // (As many lights in the climb as in each room, so that they share shaders; it has ten lanterns of its own.)
  const dark=[0,-500,0,0,0,0,.001];while(level.lights.length<J.NL-10)level.lights.push(dark);
  buildCaveScene(scene,shared,level);
  keep.add(...scene.children.filter(o=>!old.has(o)));scene.add(keep);
  const climbLamps=level.look.U.lampPos.value.map((v,i)=>({x:v.x,y:v.y,z:v.z,c:level.look.U.lampCol.value[i]})).filter(q=>q.z<-4&&q.y>26&&!level.lights.some(l=>l[0]===q.x)).map(q=>[q.x,q.y,q.z,q.c.x,q.c.y,q.c.z,q.c.w]);
  rooms.forEach((q,i)=>{q.lights=[...i===4?east(rooms[2].lamps,drillPlace.SEAM):i===3?east(rooms[4].lamps,drillPlace.JOIN):i?over(rooms[i-1].lamps,J.SEAMS[i]):climbLamps,...i>2?[]:i===2&&rooms[3]?east(rooms[4].lamps,drillPlace.SEAM):rooms[i+1]?over(rooms[i+1].lamps,J.SEAMS[i+1]):[],...J.FILL[i]];
    q.live=q.lamps.length+q.lights.length-J.FILL[i].length;});
  const most=max(J.NL,...rooms.map(q=>q.lamps.length+q.lights.length));
  for(const q of rooms)while(q.lamps.length+q.lights.length<most)q.lights.push(dark);
  let seed=5150;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(const q of rooms){
    q.group=new THREE.Group();scene.add(q.group);
    const rock=(x,y,z)=>q.done?q.at(x,y,z):q.exact(x,y,z);
    const normal=(x,y,z,e=.1)=>{const a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];};
    // The bracket of a lantern points away from the middle, by its height: each has a middle of its own.
    const mids=new Map(q.lamps.map(l=>[l.y,[l.x-sin(l.a)*5,l.z+cos(l.a)*5]]));
    Object.assign(q,{TOP:99,LAND:1,RAD:q.w,LIPS:[],pieces:[],tiles:[],beams:[],ropes:[],jars:[],rand,rock,normal,space:level.space,centre:y=>mids.get(y)||q.c,
      before:q.carver.before,get map(){return level.map;},
      blast(c){const b=q.carver.blast(c.x,c.y,c.z,bombRules.HOLE,1);if(b)q.changes.push(b);},
      restore(){q.carver.reset();q.changes.length=q.cuts.length=0;},
      // (y 2..3 is where buildCaveScene hangs its vines: from the foot of the walls to the vault here.)
      wallAt(f,y){
        const t=max(0,min(1,(y-2)%1)),h=q.y+1.6+t*(q.h-3),a=f*deg;let s=0,d;while((d=rock(q.c[0]+sin(a)*s,h,q.c[1]-cos(a)*s))>.01&&s<20)s+=max(.01,d*.7);
        const x=q.c[0]+sin(a)*s,z=q.c[1]-cos(a)*s;if(z<J.SAFE.z+1||q.i===3&&x>33.6||q.i===2&&rooms[3]&&x>9||q.i===4&&Math.abs(z-q.c[1])<5&&h<33)return q.wallAt(f+47,y);// (nothing hangs in the safe room's mouth, nor in the tunnel's)
        return {x,y:h,z,n:normal(x,h,z)};}});
    buildCaveScene(q.group,shared,q);
    // One small face at once, so that the first frame (the page still loads) makes the shaders of all rooms.
    const f=q.field,m=(f.NY>>1)*f.NX*f.NZ+(f.NZ>>1)*f.NX+(f.NX>>1);f.V[m]=.1;q.changes.push([f.NX>>1,f.NX>>1,f.NY>>1,f.NY>>1,f.NZ>>1,f.NZ>>1]);q.mesh.work(1e4,level.start);f.V[m]=-1;
    q.look.U.boom=rooms[0].look.U.boom;
    if(q.dig){q.show=drillShow(q,q.dig,()=>rooms[4]);q.mesh=q.show.mesh;}
    if(q.pit)shaftShow(q);
  }
  {const Q=J.SAFE,m=safeFrame(rooms[2].look,level.size);m.position.set(Q.x,Q.y,Q.z-.1);m.frustumCulled=false;rooms[2].group.add(m);}
  if(level.swing&&level.swing.build)level.swing.build(rooms[0].group,shared,rooms[0],level);
  level.look={...level.look,U:{...level.look.U,boom:rooms[0].look.U.boom}};
  if(level.turret)turretLamps(level);

  // Loose stones on the floors, more at the foot of the walls; those whose ground is blown away go with it.
  const lumps=[0,1,2].map(()=>{const g=new THREE.IcosahedronGeometry(1,1),P=g.attributes.position,m=new Map();
    for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>v.toFixed(3)).join();if(!m.has(k))m.set(k,.68+rand()*.45);const s=m.get(k);P.setXYZ(i,P.getX(i)*s,P.getY(i)*s*.8,P.getZ(i)*s);}g.computeVertexNormals();return g;});
  // (The tunnel's lie in the rock until the drill has been there.)
  function stones(q){
    const D=q.dig&&drillPlace,bare=D&&((x,y,z)=>D.open(x,y,z,D.END+9)),all=bare||q.at,pos=[],nrm=[],tint=[],sh=[],list=[],m=new THREE.Matrix4(),n=new THREE.Matrix3(),v=new V(),B=q.box;
    for(let i=0;i<(D?2600:1500)&&list.length<230;i++){
      const x=B.x0+rand()*(B.x1-B.x0),z=B.z0+rand()*(B.z1-B.z0),top=q.i?q.y+4.5:rand()<.5?31:27,y=D?D.Y-D.ground(x,D.Y,z)/.95:level.floorAt(x,z,top);
      if(!(y>-99)||D&&bare(x,y+.3,z)<.05||q.pit&&x>17&&Math.abs(z-drillPlace.Z)<1.4||J.SEAMS.some(s=>Math.abs(z-s)<.6)||z<J.SAFE.z+1.2||rand()>(all(x,y+.8,z)<.72?.8:.1)||q.things.length&&remainsRules.on(q.things,x,y,z))continue;
      const s=(.035+rand()**3*.17)*(D?1.25:1),g=lumps[i%3],P=g.attributes.position,N=g.attributes.normal,b=.8+rand()*.4,k=min(1,.35+all(x,y+1.2,z)*.5);
      m.compose(new V(x,y+s*.25,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rand()*6,rand()*6,rand()*6)),new V(s,s,s));n.getNormalMatrix(m);
      list.push({b:pos.length,n:P.count*3,at:[x,y,z],off:false});
      for(let j=0;j<P.count;j++){v.fromBufferAttribute(P,j).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(N,j).applyMatrix3(n).normalize();nrm.push(v.x,v.y,v.z);tint.push(.5*b,.49*b,.42*b);sh.push(k,0,0);}
    }
    const g=new THREE.BufferGeometry();for(const [k,a] of [['position',pos],['normal',nrm],['tint',tint],['sh',sh]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3));
    const mesh=new THREE.Mesh(g,q.group.children.find(o=>o.geometry&&o.geometry.attributes.tint).material),P=g.attributes.position,was=P.array.slice();q.group.add(mesh);
    let done=0;const things=q.drawThings;
    q.drawThings=()=>{
      things();if(done===q.cuts.length)return;
      if(done>q.cuts.length){P.array.set(was);for(const l of list)l.off=false;}
      done=q.cuts.length;for(const l of list)if(!l.off&&q.at(...l.at)>.22){l.off=true;for(let i=l.b;i<l.b+l.n;i+=3)P.array[i+1]=-90;}
      P.needsUpdate=true;
    };
  }

  // ---------- the bars, whole and burst, the crate, the crystals lying about ----------
  const cavern=rooms[1],common=cavern.look.common+cavern.look.lightsGLSL;
  const iron=new THREE.ShaderMaterial({uniforms:cavern.look.U,vertexShader:'varying vec3 p,n;void main(){vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:common+`uniform vec4 boom;varying vec3 p,n;
      void main(){vec3 N=normalize(n),E=normalize(cameraPosition-p),R=reflect(-E,N);vec2 q=vec2(p.x+p.z,p.y);float g=tex(q*.9).r,rust=smoothstep(.48,.72,tex(q*.37+.2).g*.7+g*.3);
        vec3 a=mix(vec3(.2,.215,.25),vec3(.36,.19,.1),rust)*(.65+.7*g),l=mix(vec3(.3,.32,.35),vec3(.5,.52,.54),N.y*.5+.5)+lamps(p,N),s=vec3(0.);
        for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float m=length(d);if(m<lampCol[i].w*1.2)s+=lampCol[i].rgb*(1.-m/(lampCol[i].w*1.2))*pow(max(dot(R,d/m),0.),18.);}
        vec3 b=boom.xyz-p;float m=length(b);l+=vec3(3.,1.7,.7)*boom.w*max(0.,1.-m/16.)*(.35+.65*max(0.,dot(N,b/m)));
        gl_FragColor=vec4(haze(a*l+s*(.55-.4*rust)+pow(1.-max(dot(N,E),0.),3.)*.1,p),1.);}`});
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),X=new V(1,0,0),Z3=new V(0,0,1),UP=new V(0,1,0),A=new V(),B=new V(),rod=new THREE.CylinderGeometry(1,1,1,7),cuff=new THREE.BoxGeometry(1,1,1);
  const many=(geo,list,add=true)=>{const m=new THREE.InstancedMesh(geo,iron,Math.max(1,list.length));list.forEach((f,i)=>{f();m.setMatrixAt(i,M);});m.count=list.length;m.frustumCulled=false;if(add)cavern.group.add(m);return m;};
  const drawn=level.gates.map(g=>{
    const {up,cross}=J.bars(g),b=J.BAR,yaw=g.ax?0:PI/2,list=[],cuffs=[],stubs=[];
    for(const q of up){
      list.push(()=>M.compose(A.set(q.x,(q.y0+q.y1)/2,q.z),Q.identity(),B.set(b,q.y1-q.y0,b)));
      for(const c of cross)cuffs.push(()=>M.compose(A.set(q.x,c.y,q.z),Q.identity(),B.set(g.ax?.13:.12,.085,g.ax?.12:.13)));
      const h=.35+rand()*.4,t=(rand()-.5)*.5;stubs.push(()=>M.compose(A.set(q.x+(g.ax?t*h*.5:0),q.y0+h/2,q.z+(g.ax?0:t*h*.5)),Q.setFromAxisAngle(g.ax?Z3:X,g.ax?-t:t),B.set(b,h,b)));
    }
    for(const c of cross)list.push(()=>M.compose(A.set(c.x,c.y,c.z),Q.setFromAxisAngle(UP,yaw).multiply(new THREE.Quaternion().setFromAxisAngle(X,PI/2)),B.set(b*.9,c.l,b*.9)));
    const whole=[many(rod,list),many(cuff,cuffs)],rest=many(rod,stubs);rest.visible=false;
    return {show(on){for(const m of whole)m.visible=on;rest.visible=!on;}};
  });
  // Bent pieces: they fly, fall, ring and lie there.
  const N=260,bent=new THREE.CylinderGeometry(J.BAR,J.BAR,.78,7,5);{const P=bent.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setX(i,P.getX(i)+.13*cos(y*3.4));}bent.computeVertexNormals();}
  const scrap=many(bent,Array.from({length:N},()=>()=>M.makeScale(0,0,0)));scrap.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const bits=Array.from({length:N},()=>({on:false,rest:true,p:new V(),v:new V(),q:new THREE.Quaternion(),w:new V(),lie:new THREE.Quaternion(),s:1,t:0}));let next=0;
  function burst(g,c){
    const {up,cross}=J.bars(g),put=(x,y,z,flat)=>{
      if(level.F(x,y,z)<.03)return;
      const b=bits[next++%N],d=B.set(x-c.x,y-c.y,z-c.z),m=max(.6,d.length()),k=(5+rand()*5)/(1+m*.22);d.divideScalar(m);
      b.on=true;b.rest=false;b.t=0;b.s=.75+rand()*.55;b.p.set(x,y,z);b.v.copy(d).multiplyScalar(k).add(A.set((rand()-.5)*3,1+rand()*2.5,(rand()-.5)*3));
      b.q.setFromAxisAngle(flat?(g.ax?X:Z3):UP,flat?PI/2:rand()*6);b.w.set(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(16);b.lie.setFromAxisAngle(UP,rand()*6).multiply(Q.setFromAxisAngle(X,PI/2));
    };
    for(const q of up)for(let y=q.y0+.5;y<q.y1-.2;y+=.85)put(q.x,y+rand()*.2,q.z,false);
    for(const q of cross)for(let u=-q.l/2+.4;u<q.l/2;u+=.9)put(q.x+(g.ax?0:u),q.y,q.z+(g.ax?u:0),true);
  }
  let moving=0;
  function fly(dt){
    if(moving<=0)return;moving-=dt;
    for(const b of bits){
      if(!b.on||b.rest)continue;
      b.t+=dt;b.v.y-=15*dt;b.p.addScaledVector(b.v,dt);
      const l=b.w.length();if(l>.01)b.q.premultiply(Q.setFromAxisAngle(A.copy(b.w).divideScalar(l),l*dt));
      const d=level.F(b.p.x,b.p.y,b.p.z)-.07;if(d>=0)continue;
      const [x,y,z]=cavern.normal(b.p.x,b.p.y,b.p.z,.08);A.set(x,y,z);b.p.addScaledVector(A,-d);const h=b.v.dot(A);
      if(h<0){b.v.addScaledVector(A,-1.32*h).multiplyScalar(.62);b.w.multiplyScalar(.5);}
      if(b.v.lengthSq()<.5&&y>.5||b.t>6){b.rest=true;b.q.copy(b.lie);b.v.set(0,0,0);}
    }
  }
  function drawScrap(){
    if(!scrap.fresh&&moving<=0)return;scrap.fresh=moving>0;
    bits.forEach((b,i)=>{if(b.on)M.compose(b.p,b.q,A.setScalar(b.s));else M.makeScale(0,0,0);scrap.setMatrixAt(i,M);});scrap.instanceMatrix.needsUpdate=true;
  }
  // The crate, its bombs in straw.
  const things=q=>q.group.children.find(o=>o.geometry&&o.geometry.attributes.tint).material,K=J.CRATE;
  function boxes(q,list){
    const pos=[],nrm=[],tint=[],sh=[],idx=[],n=new THREE.Matrix3();
    for(const [w,h,d,x,y,z,c,rx=0,ry=0,rz=0] of list){const g=new THREE.BoxGeometry(w,h,d),P=g.attributes.position,b=pos.length/3;M.compose(A.set(x,y,z),Q.setFromEuler(new THREE.Euler(rx,ry,rz)),B.set(1,1,1));n.getNormalMatrix(M);
      for(let i=0;i<P.count;i++){A.fromBufferAttribute(P,i).applyMatrix4(M);pos.push(A.x,A.y,A.z);A.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(n).normalize();nrm.push(A.x,A.y,A.z);tint.push(...c);sh.push(.95,0,0);}for(const i of g.index.array)idx.push(b+i);}
    const g=new THREE.BufferGeometry();for(const [k,a] of [['position',pos],['normal',nrm],['tint',tint],['sh',sh]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3));g.setIndex(idx);
    const m=new THREE.Mesh(g,things(q));q.group.add(m);return m;
  }
  const w=K.w,WOOD=[.5,.35,.21],DARK=[.32,.22,.13],load=new THREE.Group();
  {const l=[[2*w,.06,2*w,K.x,K.y+.05,K.z,DARK],[2*w-.12,.05,2*w-.12,K.x,K.y+.36,K.z,[.72,.6,.3]]];
    for(const m of [-1,1]){for(let i=0;i<3;i++)l.push([2*w,.17,.05,K.x,K.y+.13+i*.19,K.z+m*(w-.03),i%2?WOOD:WOOD.map(v=>v*.86)],[.05,.17,2*w,K.x+m*(w-.03),K.y+.13+i*.19,K.z,i%2?WOOD.map(v=>v*.9):WOOD]);for(const n of [-1,1])l.push([.09,K.h+.04,.09,K.x+m*(w-.02),K.y+K.h/2+.02,K.z+n*(w-.02),DARK]);}
    boxes(cavern,l);
    for(const [x,z] of [[-.21,-.2],[.2,-.22],[0,.02],[-.2,.23],[.22,.2]]){const a=bombArt();a.set(-1);a.group.position.set(K.x+x,K.y+.36+bombRules.SIZE,K.z+z);a.group.rotation.set(rand()-.5,rand()*6,rand()-.5);load.add(a.group);}
    load.traverse(o=>{o.frustumCulled=false;});cavern.group.add(load);}// (Drawn in the first frame too, for its shader.)
  // An arch of cut stone where the climb's rock meets the first tunnel's: the faces of the two grids do not quite meet.
  {const z=J.SEAMS[0]-.17,rk=rooms[0].exact,out=(x,y,ux,uy)=>{let t=0,d;while((d=rk(x+ux*t,y+uy*t,z))>.004&&t<4)t+=max(.005,d*.6);return t;};
    const y=31.1,m=-2.7+(out(-2.7,y,1,0)-out(-2.7,y,-1,0))/2,N=26,at=Array.from({length:N+1},(_,i)=>{const a=-.72+i/N*(PI+1.44),t=out(m,y,cos(a),sin(a));return [m+cos(a)*t,y+sin(a)*t,a];}),l=[];
    for(let i=0;i<N;i++){const [x0,y0,a]=at[i],[x1,y1,b]=at[i+1],k=(a+b)/2,f=.85+rand()*.3,w=hypot(x1-x0,y1-y0),h=.3+rand()*.07;if(w>.8)continue;
      l.push([w*1.02,h,.44+rand()*.08,(x0+x1)/2+cos(k)*(h/2-.09),(y0+y1)/2+sin(k)*(h/2-.09),z,[.4*f,.375*f,.32*f],0,0,Math.atan2(y1-y0,x1-x0)]);}
    for(let i=0;i<4;i++){const f=.8+rand()*.3;l.push([.64,.12,.46,m-.98+i*.655,y-out(m,y,0,-1)-.03,z,[.4*f,.375*f,.32*f]]);}
    boxes(rooms[0],l);}
  const loose=J.LOOSE.map(([x,z])=>{const a=crystalArt(.17);a.group.rotation.set(1.1,x*3,0);(z<J.SEAMS[2]?rooms[2]:cavern).group.add(a.group);return {x,z,y:null,taken:false,a};});
  level.props={drawn,burst(g,c){burst(g,c);moving=7;},fly,drawScrap,load,loose,
    clear(){for(const b of bits){b.on=false;b.rest=true;}scrap.fresh=true;moving=0;},
    draw(t){
      level.gates.forEach((g,i)=>{if(g.drawn!==g.whole){g.drawn=g.whole;drawn[i].show(g.whole);}});drawScrap();
      for(const q of loose){q.a.group.visible=!q.taken&&q.y!==null;q.a.group.position.set(q.x,(q.y||0)+.1+.02*sin(t*2.4+q.x),q.z);q.a.mat.uniforms.glow.value=1.5+.7*sin(t*3+q.z);}
    }};

  // ---------- made a little at a time ----------
  // step(ms, near): true when all is there. stage: 0 the grid, 1 the face, 2 done.
  // (Only the rooms that are played; room i is part i + 1, the shaft of the drill's part comes last.)
  const last=level.span[1]+(level.span[1]===4);let at=max(0,level.span[0]-1),stage=0;const FULL=q=>{const f=q.field;return [0,f.NX-1,0,f.NY-1,0,f.NZ-1];};
  const build=level.build={get done(){return at>=last;},get at(){return at+stage/3;},
    step(ms,near=level.start){
      const t0=performance.now(),left=()=>ms-(performance.now()-t0);
      while(at<last&&left()>.3){
        const q=rooms[at];
        if(!stage){if(!q.fill(left()))break;stage=1;q.changes.push(FULL(q));}
        q.mesh.work(max(.1,left()),near);
        if(q.mesh.waiting)break;
        for(const c of q.mesh.chunks){c.first=c.mesh&&c.mesh.visible?c.mesh.geometry:null;c.dirty=false;}
        // Then what stands on its floor (tutorialRoom draws it: level.placed), a few at a time, and the loose stones, none on them.
        if(stage===1){stage=2;q.things=[];q.list=typeof remainsRules==='undefined'?[]:[...!q.i&&level.swing&&level.swing.things||J.THINGS[q.i]];break;}
        if(q.list.length){q.things.push(...remainsRules.place(level,[q.list.shift()],remainsRules.SEED+q.things.length+7*q.i));if(level.placed&&(!q.list.length||q.things.length%3===0)){level.placed(q,q.things.slice(q.drawn||0));q.drawn=q.things.length;}break;}
        q.mesh.stats.most=0;stones(q);q.ready=true;stage=0;at++;
      }
      return at>=last;
    },
    finish(near){while(!build.step(1e6,near));}};
  // The breaking rock for bombRoom: the chunks of the rooms that are made.
  level.mesh={work(ms,near){let t=0;for(const q of rooms)if(q.ready&&q.mesh.waiting)t+=q.mesh.work(Math.max(.1,ms-t),near);return t;},whole(){for(const q of rooms)if(q.ready)q.mesh.whole();}};
  level.pieceMesh=q=>q.room.pieceMesh(q);
  level.drawThings=()=>{for(const q of rooms)if(q.ready&&q.group.visible)q.drawThings();};
  // k: the part you are in: this room, the one before and the one after are drawn.
  // (5: in the tunnel, the hall gone behind the fallen rock. The shaft goes with the tunnel.)
  level.show=k=>{keep.visible=k<=1;rooms.forEach((q,i)=>{q.group.visible=k===5?i>2:!(Math.abs(min(i,3)+1-k)>1);});};// (NaN: all)
  level.show(NaN);keep.visible=true;
}

// The turret (turret.js) is lit by the lamps of the room it is in, in the safe room by white ones; the last two are its eye and its shots, which
// light the rock too where a room has lamps to spare. level.turretLit(p): once a frame, p: where it is.
function turretLamps(level){
  const {hypot}=Math,J=journeyRules,Q=J.SAFE,rooms=level.far,N=level.look.U.lampPos.value.length-2,far=[0,-500,0],P=Array.from({length:N+2},()=>new THREE.Vector3(...far)),C=P.map(()=>new THREE.Vector4(0,0,0,.001));
  const WHITE=[[-2.6,4.6,-4],[2.6,4.6,-4],[0,4.6,-8.5]];let room=null,made=false;
  for(const q of rooms){const i=q.live+J.FILL[q.i].length;q.spare=i+2<=q.look.U.lampPos.value.length?i:-1;}
  level.turretLight=(k,x,y,z,r,g,b,w)=>{
    P[N+k].set(x,y,z);C[N+k].set(r,g,b,w);if(room&&room.spare>=0){const U=room.look.U;U.lampPos.value[room.spare+k].set(x,y,z);U.lampCol.value[room.spare+k].set(r,g,b,w);}
  };
  level.turretLit=p=>{
    const show=game.turret.show;if(!show)return;
    if(!made){made=true;for(const o of [show.body,show.mine])o.group.traverse(m=>{const u=m.material&&m.material.uniforms;if(u&&u.lampPos){u.lampPos={value:P};u.lampCol={value:C};}});}
    const i=J.partAt(p),now=i===4?rooms[p.x<drillPlace.JOIN?4:3]:p.z<Q.z?null:rooms[Math.max(0,i-1)];
    if(now!==room){for(const k of [0,1])level.turretLight(k,...far,0,0,0,.001);room=now;}
    if(!room){WHITE.forEach(([x,y,z],k)=>{P[k].set(Q.x+x,Q.y+y,Q.z+z);C[k].set(.62,.66,.68,13);});for(let k=WHITE.length;k<N;k++)C[k].w=.001;return;}
    // (Those that reach it most.)
    const L=room.look.U,l=L.lampPos.value.map((v,k)=>[hypot(v.x-p.x,v.y-p.y,v.z-p.z)-L.lampCol.value[k].w,k]).filter(q=>q[1]<room.spare||room.spare<0).sort((a,b)=>a[0]-b[0]);
    for(let k=0;k<N;k++)if(l[k]){P[k].copy(L.lampPos.value[l[k][1]]);C[k].copy(L.lampCol.value[l[k][1]]);}else C[k].w=.001;
  };
}

// ---------- the safe room's play (browser only) ----------
// Stage 1's safe room at the end of the hall. You go in, its shield closes and creatures come all over it (stageCover);
// inside are the desk for one upgrade, the rifle on the rack (safe.js) and the turret under it (bag.js: your bag holds two).
// With the rifle, E at the mouth opens it.
// inner: the play under this; note(title, line): a message; opened(): what comes after.
function journeyShelter(scene,p,fight,level,inner,note,opened){
  const J=journeyRules,Q=J.SAFE,Z=level.size,W=fight.state,{climb,pouch,pack}=inner,{min,max,hypot,random}=Math;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},has=()=>typeof game!=='undefined'&&!!game;
  const moved=safeMoved(scene,p,fight,level),{safe,group,S}=moved,rule=J.shelter(),R=rule.S,hands=rackHands(p,fight,inner);
  moved.put({x:Q.x,y:Q.y-S.CH,z:Q.z+S.W});
  const cover=stageCover(scene,{mouth:{centre:[Q.x,Q.y+Z.MH/2,Q.z+Q.COVER],w:2*Z.MW,h:Z.MH,normal:[0,0,1]}});
  // Behind the bodies: black, so that no gap shows the hall is not drawn.
  const black=new THREE.Mesh(new THREE.PlaneGeometry(15,9),new THREE.MeshBasicMaterial({color:0x020303}));black.rotation.y=Math.PI;black.position.set(Q.x,Q.y+2,Q.z+Q.COVER+1.2);black.visible=false;scene.add(black);
  const taken=()=>level.bag.has('rifle');
  // The shield before the way to the drill (level.way): the bubble's own look; gone: s since it burst.
  const way=level.way;let dome=null,gone=0,told=0,hum=0;
  function domeView(dt){
    if(!way)return;
    if(!dome){const src=scene.children.find(o=>o.isMesh&&o.material&&o.material.uniforms&&o.material.uniforms.pop&&o.material.uniforms.crack&&o.material.uniforms.center);if(!src)return;
      dome=new THREE.Mesh(src.geometry,src.material.clone());dome.renderOrder=2;dome.position.set(way.x,way.y,way.z);dome.material.uniforms.center.value.set(way.x,way.y,way.z);dome.material.uniforms.floorY.value=Q.y;scene.add(dome);}
    if(way.shut)gone=0;else if(gone)gone+=dt;
    const k=way.shut?0:gone?min(1,gone/.45):1,u=dome.material.uniforms;dome.visible=k<1&&p.z<-104&&!J.beside(p.x-3,p.z);if(!dome.visible)return;
    hum+=dt;dome.scale.setScalar(way.r*(1+.3*k));u.t.value=hum;u.alpha.value=1-k;u.flick.value=1;u.crack.value=k;u.pop.value=.6*k*(1-k)*4;
  }
  // Too early: it says where to go first.
  function domeStep(dt){told-=dt;if(way&&way.shut&&told<=0&&hypot(p.x-way.x,p.y+1-way.y,p.z-way.z)<way.r+J.WAY.NEAR){told=6;say('click');note('The safe room first','At the end of the hall');}}
  // bare: s for which a bomb has cleared the shield.
  let clean=false,stale=false,bare=0;

  function reset(){
    if(clean)return;clean=stale=true;
    rule.reset();hands.reset();safe.reset();safe.state.pending=false;cover.reset();if(way)way.shut=true;
  }
  // The shield closes behind you. What clings to you burns.
  function close(){
    clean=false;cover.close(2.5);
    for(const c of pack.list)if(c.st==='on'){pack.shed(c,[p.x,p.y+1.4,p.z-.4],[0,1,-1]);pack.kill(c,[0,1.5,0]);}
    if(inner.cover)inner.cover.clear();
  }
  function open(){cover.burst();if(way&&way.shut){way.shut=false;gone=1e-6;}opened();}
  // Both hands empty for the rifle.
  function stow(){if(pouch.state.hand>=0&&!pouch.state.lit)pouch.key();inner.key('Digit1');}

  // ---------- keys ----------
  // 'eat': it was for the safe room; 'game': game.js does it (the rifle's keys); else it is not for here.
  function key(code){
    if(code==='KeyE'&&R.phase!=='quiet'){
      if(safe.key(code))return 'eat';
      const a=rule.ask(p,taken(),level.bag.home('turret'));
      if(a==='open')open();else if(a==='turret'){say('click');note('The turret is still on the bench','<kbd>E</kbd> again: open the shield');}
      else if(a){say('click');note('Take the rifle first',level.bag.home('rifle')?'It lies on the rack':'');}
      if(a||R.phase==='closed')return 'eat';
    }
    if(!taken())return;
    if(code==='Item:rifle'&&!climb.active){if(!hands.armed())stow();return 'game';}
    if(hands.key(code))return 'game';
  }
  // The climb and the bombs put every weapon away at each step: not the one off the rack.
  function keep(f){const w=W.weapon,q=W.from,r=f();if((w!=='none'||q!=='none')&&!climb.active){W.weapon=w;W.from=q;}return r;}
  function body(dt){
    if(!taken())return inner.body(dt);
    if(climb.active)W.swap=0;else if(hands.armed()){climb.halt();climb.holster();}
    return keep(()=>inner.body(dt));
  }
  const mouse=(button,down)=>taken()&&pouch.state.hand<0?hands.mouse(button,down):inner.mouse(button,down);

  // ---------- under fire ----------
  // The creatures on the shield, as the weapons and bombs meet them; others climb into the gaps.
  function gore(at){
    // (They swell, then burst: stage-ocean.js, burst.js.)
    say('hit');at.forEach((q,i)=>swellFoe({at:[q.x,q.y,q.z],until:burstRules.SWELL+i*.015}));at.forEach((q,i)=>popFoe({at:[q.x,q.y,q.z],feet:[0,1,2].map(k=>[q.x+.4*Math.cos(k*2.1+i),q.y+.1,q.z+.4*Math.sin(k*2.1+i)]),size:.8,wait:burstRules.SWELL+i*.015}));
  }
  function rayHit(o,d){const t=R.phase==='closed'?cover.meets(o,d):null;return t===null?null:{dist:t,foe:{cover:true},at:[0,1,2].map(i=>o[i]+d[i]*t)};}
  function shot(h){const l=cover.knock(h.at);if(l.length)gore(l);return l.length>0;}
  function blast(at){const l=cover.knock([at.x,at.y,at.z],bombRules.KILL,true);if(l.length)gore(l.slice(0,14));if(l.length>60)bare=1.8;}

  // ---------- step, view ----------
  function update(dt){
    if(rule.step(p))close();domeStep(dt);
    if(R.phase!=='quiet'){
      const s=safe.state;
      if(s.t!==null)s.t=R.phase==='closed'?min(s.t,5):s.broken?S.SHIELD+.5:S.SHIELD-1e-4;
      if(taken()&&rule.at(p)&&!s.near&&s.msgT<=.05){s.msg='E  OPEN THE SHIELD';s.msgT=.05;}// (Without the rifle E only says so.)
      safe.update(dt);
    }else if(stale&&has()){stale=false;safe.update(0);}// (its words go)
    cover.update(dt);bare-=dt;if(taken()||hands.armed())hands.update(dt);hands.rest(dt,R.phase!=='quiet'&&safe.atDesk());
  }
  const covered=()=>R.phase==='closed'&&cover.full&&bare<=0;
  // before: draws the play under it. The first frame has all of it in view, the rifle and the flying bits too: their shaders
  // are made then.
  let undo=null,made=false,seen=0;
  // wiped: the first picture has put all of it back, also what a part played alone had been given.
  let wiped=false;const redo=()=>{const q=wiped;wiped=false;return q;};
  function view(camera,before){
    keep(before);
    if(undo){undo();undo=null;}
    const first=!made&&has();
    if(first){made=true;reset();stale=false;safe.update(0);cover.close(0);}
    const on=first||p.z<-106&&!J.beside(p.x-3,p.z);group.visible=on;if(on)moved.view(camera);
    if(cover.k||cover.gone||cover.riders.visible)cover.render();
    domeView(min(.1,performance.now()/1000-seen));seen=performance.now()/1000;
    black.visible=first||covered();
    if(taken()||p.z<J.PARTS[3].z)hands.view(safe.state.move?2*S.motion(safe.state.move.act,safe.state.move.t).out:0);
    if(first){
      const l=[],show=o=>{l.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false;};
      group.traverse(show);for(const o of scene.children)if(o.isInstancedMesh&&!o.visible)show(o);W.weapon=W.from='rifle';
      undo=()=>{for(const [o,v,f] of l){o.visible=v;o.frustumCulled=f;}cover.reset();W.weapon=W.from='none';wiped=true;};
    }
  }
  const css=document.createElement('style');
  css.textContent=`.level-tutorial #safeHud,.level-tutorial #safeItems{display:none!important}
.reading #safePrompt{visibility:hidden}
/* (Its letters, and the note's: with the cards', tutorial.js.) */
.level-tutorial #safePrompt{left:round(50vw,1px);bottom:round(max(24vh,var(--bars) + var(--u)*35),1px);transform:translateX(round(-50%,1px))}.level-tutorial #safePrompt:empty{display:none}`;
  document.head.appendChild(css);
  // For the cards: where to look, or false.
  const DESK=[Q.x,Q.y+1.9,Q.z+S.W+Z.DESK.z-Z.DESK.r0],RACK=[Q.x+Z.RACK.x+.5,Q.y-S.CH+Z.RACK.y,Q.z+S.W+Z.RACK.slots[0]],EYE=()=>[p.x,p.y+(p.eye||1.68),p.z];
  const cards={
    shield:()=>R.phase==='quiet'&&p.z<J.PARTS[3].z&&[Q.x,Q.y+2,Q.z+.4],
    upgrade:()=>R.phase==='closed'&&safe.state.bought<0&&has()&&game.crystal.state.stock+S.seated(safe.state)>0&&DESK,
    rifle:()=>R.phase==='closed'&&(taken()?EYE():RACK),
    // (The last part alone begins with it.)
    turret:()=>level.bag.has('turret')&&(R.phase==='closed'||R.phase==='open'&&level.span[0]===4)&&EYE()};
  const past=()=>J.told({full:cover.full,bought:safe.state.bought>=0,open:R.phase==='open'});
  // You have the rifle in hand, full, and the shield is open: how the last part begins.
  function arm(){
    R.phase='open';clean=stale=false;if(way){way.shut=false;gone=0;}safe.state.pending=false;if(!taken())safe.take('rifle');safe.state.msg='';
    pouch.state.lit||(pouch.state.hand>=0&&pouch.key());inner.key('Digit1');W.weapon=W.from='rifle';W.swap=0;W.held=false;if(has())game.rifle.reset();
  }
  return {key,body,mouse,rayHit,shot,blast,update,view,reset,arm,redo,taken,cards,past,safe,cover,hands,rule,get phase(){return R.phase;},get covered(){return covered();},
    // T: where you came in, or inside while it is shut.
    spot:{x:Q.x,y:Q.y,z:Q.z-3,yaw:0}};
}

// ---------- the play (game.js: body, hold, mouse, key, look, view, render, update, halt) ----------
// bombRoom over the swinging place's play (when it is there) over the climb. This adds the parts: the bars, the crate and
// its bombs, what is lying about, and starting a part over.
function journeyRoom(scene,p,fight,level){
  const J=journeyRules,S=level.swing||{},{hypot,max,min}=Math,[A,B]=level.span;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},crystal=()=>typeof game!=='undefined'&&game?game.crystal:null;
  // bombRoom's hints for a bomb in hand go before the arms' five.
  const own=level.hints.length-5,part0=level.part,K=['LMB','RMB'].map(k=>`<kbd>${k}</kbd>`);
  level.hints.splice(own,0,...K.flatMap(k=>[k+': light the bomb · it goes off after 3 s · <kbd>B</kbd>: put it away',k+': throw it · it bounces off walls and bars: wait until it ticks fast']),'Get clear! The blast hurts you too','');
  // (The turret in hand: away again by the key of its place in your bag.)
  level.hint=0;level.part=q=>{
    if(bag.holding){level.hints[own+5]=K[0]+': put it down · '+(level.bag.S.at[0]==='turret'?'<kbd>2</kbd>':'<kbd>3</kbd>')+': put it away';return own+5;}
    return level.hint>0&&level.hint<6?own+level.hint-1:part0(q);};
  level.base=S.play?(...a)=>S.play(...a,climbFoes):climbFoes;
  level.bag=bagRules.bag(A,B);
  const inner=bombRoom(scene,p,fight,level),{climb,pouch,pack}=inner,W=fight.state;
  level.field=level.far[1].field;// (for bombRoom: how big a falling piece is)
  // No bombs before the crate.
  const empty=pouch.reset;pouch.reset=()=>{empty();pouch.state.left=0;};pouch.reset();
  const supply=J.supply(),P=level.props;

  // ---------- the page ----------
  const css=document.createElement('style');
  css.textContent=`#journeyNote{position:fixed;left:round(50vw,1px);top:round(13vh,1px);width:max-content;transform:translateX(round(-50%,1px));text-align:center;pointer-events:none;opacity:0;transition:opacity .35s}
#journeyNote small{display:block;margin-top:calc(var(--u)*3);font:400 calc(var(--u)*14)/calc(var(--u)*16) Thin,Arial,sans-serif;text-transform:none;color:#f6ead6}
.play #journeyNote.on{opacity:1}body.reading #journeyNote.on{opacity:0}`;
  document.head.appendChild(css);
  const noteEl=document.createElement('div');noteEl.id='journeyNote';document.body.insertBefore(noteEl,document.getElementById('showcase'));
  let noteT=0;
  function note(title,line='',s=2.8){noteEl.innerHTML=title+(line?`<small>${line}</small>`:'');noteEl.classList.add('on');noteT=s;}

  // ---------- the safe room ----------
  // The shield is open again: the end, or the way to the drill.
  let done=false;
  const shelter=journeyShelter(scene,p,fight,level,inner,note,()=>{done=B<4;if(!done)note('Go to the drill','The opening on your left');});
  // ---------- the drill's tunnel ----------
  const drill=B===4?drillPlay(scene,p,fight,level,{q:level.far[3],inner,note,armed:()=>shelter.taken()||drill.course.begun,over:()=>over(4)}):null;
  // ---------- the bag ----------
  // (Its E is for the desk, the shield or the drill, where one of those asks for it.)
  const bag=bagPlay(scene,p,fight,level,{inner,shelter,note,busy:()=>shelter.phase!=='quiet'&&(!!shelter.safe.state.near||shelter.taken()&&shelter.rule.at(p))||!!drill&&(drill.dead||drill.course.phase==='still'&&drill.course.at(p))});

  // ---------- the bars ----------
  // A shot or a pick rings on them; only a bomb breaks them.
  const foes=level.foes,near=at=>1/(1+hypot(at.x-p.x,at.y-p.y-1,at.z-p.z)*.09);
  let ring=0;
  level.foes={
    rayHit(o,d){
      let f=drill&&drill.swarm.foes.rayHit(o,d);if(f)f={...f,drill:true};else f=foes.rayHit(o,d);const s=shelter.rayHit(o,d),b=p.z<-60?level.barHit(o,d):null,w=drill&&drill.bridge.rayHit(o,d);if(s&&(!f||s.dist<f.dist))f=s;if(w&&(!f||w.dist<f.dist))f=w;
      return b&&(!f||b.dist<f.dist)?{dist:b.dist-.06,foe:b,at:[0,1,2].map(i=>o[i]+d[i]*(b.dist-.04))}:f;
    },
    shoot(h,how){
      if(h.foe.bridge){const r=how==='pick'?drill.bridge.strike(h):drill.bridge.shoot(h);if(h.plain)W.hit=0;return r;}
      if(h.drill)return drill.swarm.foes.shoot(h,how);
      if(h.foe.cover)return shelter.shot(h);
      if(!h.foe.gate)return foes.shoot(h);
      if(clock-ring>.05){ring=clock;say('climbBounce');}
      fight.spark(new THREE.Vector3(...h.at),'rock',10);W.hit=0;return true;
    }};
  level.blown=(at,r)=>{
    for(const g of r.gates){P.burst(g,at);say('clank');say('climbBounce');say('bombSmash',near(at));}
    // As in Stage 1: sleepers near it die, crystals whose rock is gone are yours.
    for(const c of pack.list){const q=pack.where(c);if(c.st!=='on'&&bombRules.kills(at,q)){const d=hypot(q[0]-at.x,q[1]-at.y,q[2]-at.z)||1;pack.kill(c,[(q[0]-at.x)/d*4,3,(q[2]-at.z)/d*4]);}}
    const c=crystal();if(c&&c.mine)for(const q of r.crystals){const i=level.clusters.indexOf(q);for(let k=0;k<crystalRules.HITS;k++)c.mine.strike({kind:'crystal',i},'pick');q.gone=true;}
    for(const q of P.loose)q.y=null;
    shelter.blast(at);if(drill){drill.swarm.blast(at);drill.bridge.blast(at);}
  };

  // ---------- the parts ----------
  const cost={build:0,most:0};let part=A,shown=-1,drawn=0,clock=0,been=new Set([A]),brought=[];
  const put=a=>{climb.reset();Object.assign(p,{x:a.x,z:a.z,y:level.floorAt(a.x,a.z,a.y+.6),yaw:a.yaw||0,pitch:a.pitch||0,vx:0,vy:0,vz:0,ground:true,grace:.1,jumpWait:0,fling:false,ropeFling:false,skid:false,sliding:false,crouch:false,boost:0,kick:0,landed:0});};
  const startOf=i=>J.PARTS[i].at||level.start;
  function to(i){level.build.finish(p);if(shelter.phase!=='quiet')things[3]();bag.sync();bag.gather();if(i===4){things[4]();for(const id of bagRules.START[4])bag.give(id);shelter.arm();}put(startOf(i));}
  // What a part gives back when it starts over: 2: rock, bars, crate, its crystals.
  const things={
    1(){if(inner.restart)inner.restart();},
    2(){inner.again();supply.reset();noteT=0;noteEl.classList.remove('on');for(const T of level.jars)if(J.partAt(T)===2)T.whole=true;P.clear();for(const q of P.loose)q.taken=false,q.y=null;for(let i=level.firstOre;i<level.clusters.length;i++)regrow(i);},
    3(){shelter.reset();if(drill)drill.reset();done=false;noteT=min(noteT,1e-3);},
    4(){drill.reset();noteT=min(noteT,1e-3);}};
  // A mined cluster back on its wall: its art is crystal.js's own, known by its place.
  function regrow(i){
    const c=crystal(),q=level.clusters[i];if(!c||!q)return;q.gone=false;c.mine.list[i].hits=0;
    const g=scene.children.find(o=>o.isGroup&&hypot(o.position.x-q.x+q.n[0]*.12,o.position.y-q.y,o.position.z-q.z+q.n[2]*.12)<1e-4);
    if(g){g.visible=true;g.traverse(o=>{const u=o.material&&o.material.uniforms;if(u&&u.crack)u.crack.value=0;});}
  }
  // -: the part you are in over, with what you brought into it. (A fall in the swinging place: with what you had there.)
  function over(i){
    const fell=i===1&&S.state&&S.state.dying>0;things[i]();const c=crystal();if(c&&c.hold.active)c.state.bubble=null;if(c&&brought[i])c.state.stock=brought[i].stock;if(!fell)bag.load(brought[i]&&brought[i].bag);
    put(startOf(i));if(i===4&&shelter.taken())shelter.arm();
  }
  // Every reset of the game (the first click on PLAY, - in the climb) puts all of it back.
  let hooked=false;
  // (Part 4 alone: you come with what part 3 gives, a step later: the rooms below empty the pockets last.)
  let given=true;
  function fresh(){
    things[1]();things[2]();things[3]();part=A;been=new Set([A]);brought=[];bag.load();
    if(A){brought[A]={stock:A>2?3:0,bag:level.bag.save()};given=false;}
  }
  function give(){given=true;const c=crystal(),b=brought[A];if(c)c.state.stock=b.stock;bag.load(b.bag);if(A===4)shelter.arm();}
  function hook(){const c=crystal();if(hooked||!c)return;hooked=true;const r=c.reset;c.reset=()=>{r();fresh();};if(A)fresh();}

  function key(code){
    const i=J.partAt(p);if(drill&&(i===4||drill.ring.on)){const own=drill.key(code);if(own)return own;if(code==='KeyT'){over(4);return 'eat';}}
    if(bag.key(code))return 'eat';
    const own=shelter.key(code);if(own)return own==='game'?undefined:own;
    if(code==='KeyG')return 'eat';
    // [ ]: the part before (or this one's start) and the next.
    if(code==='BracketRight'){to(min(B,i+1));return 'eat';}
    if(code==='BracketLeft'){const a=startOf(i);to(hypot(p.x-a.x,p.z-a.z)>3?i:max(A,i-1));return 'eat';}
    if(i&&code==='KeyT'){put(shelter.phase==='closed'?shelter.spot:i===1&&S.back&&S.back()||startOf(i));return 'eat';}
    if(i&&code==='Minus'){over(i);return 'eat';}
    return inner.key(code);
  }
  function update(dt){
    hook();clock+=dt;if(shelter.redo()&&A||!given)give();
    // (Never into a room that is not there yet: only someone very quick gets here first.)
    if(!level.build.done){const need=min(B,J.SEAMS.filter(z=>p.z<z+4).length)+(B===4&&p.x>7&&p.z<J.SEAMS[2]?2:0);while(level.build.at<need)level.build.step(50,p);}
    const i=J.partAt(p),c=crystal();
    if(i!==part){
      if(part===1&&inner.leave)inner.leave();if(i===1&&inner.enter)inner.enter(!been.has(1));
      if(!been.has(i)||i===3&&shelter.phase==='quiet'||i===4&&!drill.course.begun)brought[i]={stock:c?c.state.stock:0,bag:level.bag.save()};part=i;been.add(i);
    }
    if(i===1&&S.falls){const q=S.falls(p);if(q)put(q);}
    inner.update(dt);P.fly(dt);if(i===3||shelter.phase!=='quiet')shelter.update(dt);if(drill)drill.update(dt,i===4||drill.course.begun);
    if(i===2)for(const b of pouch.state.air)for(const g of level.gates)if(J.rings(g,b)){say('climbBounce');say('clank');}
    if(i===2&&level.bag.has('bomb')&&supply.step(dt,pouch.state)){say('bombTake');say('sackDrop');note('Five more bombs');}
    for(const q of P.loose){
      if(q.taken||!level.build.done)continue;
      if(q.y===null){const y=level.floorAt(q.x,q.z,27.6);q.y=y>-99?y:26;}
      if(hypot(p.x-q.x,p.z-q.z)<.95&&Math.abs(p.y-q.y)<1.4){q.taken=true;if(c){c.state.stock++;c.state.gotFlash=1;}say('crystalDeploy');fight.spark(new THREE.Vector3(q.x,q.y+.15,q.z),'ice',16);}
    }
    if(noteT>0&&(noteT-=dt)<=0)noteEl.classList.remove('on');
    bag.step(dt);
  }
  function view(camera){
    if(!level.build.done){const t=performance.now();level.build.step(typeof game!=='undefined'&&game&&!game.active?12:4,p);cost.build=performance.now()-t;cost.most=max(cost.most,cost.build);}
    // (The first frame draws every room, for its shaders.)
    // Behind the covered shield nothing of the way is drawn.
    const k=shelter.covered?9:part===4&&(A===4||drill.course.shut)?5:J.partAt(p);if(k!==shown&&drawn++)level.show(shown=k);
    P.load.visible=level.bag.home('bomb');P.draw(clock);
    shelter.view(camera,()=>inner.view(camera));if(drill)drill.view(camera);bag.view(camera,clock);
    {const q=game.turret.state;if(q.mode!=='none'&&q.mode!=='bag')level.turretLit(q.mode==='hand'?p:q);}
  }
  // (game.js, with the picture's target set.) Shaders are asked for as soon as there is something that needs them, not when it is
  // first seen: the graphics card builds them meanwhile. (Built on sight, each stopped the game for 0.1 s.)
  const asked=new Set();
  function render(renderer,camera){
    if(inner.render)inner.render(renderer,camera);
    // (One on your view, drawn once in the menu: its shaders too.)
    if(drill&&!asked.has(drill)){asked.add(drill);const v=inner.cover;if(!v.list.length){v.jumpOn('small');v.render(renderer,camera);v.clear();}}
    if(!asked.has(scene)){asked.add(scene);renderer.compile(scene,camera);}
    for(const q of level.far)if(q.ready&&!asked.has(q)){asked.add(q);renderer.compile(q.group,camera,scene);}
  }
  // Near and seen, for the cards: at: where to look. bomb: at the crate; past: the cards whose word has come true, they go.
  const past=()=>[...level.bag.has('rope')?['stick']:[],...level.bag.has('bomb')?['bomb']:[],...shelter.past(),...level.bag.has('turret')&&level.bag.pockets.turret.away()?['turret']:[],...drill?drill.past():[]],cards={...shelter.cards,...drill&&drill.cards,
    bomb:()=>part===2&&[J.CRATE.x,J.CRATE.y+J.CRATE.h+.1,J.CRATE.z],
    bars:()=>{const g=part===2&&level.gates.find(g=>g.whole&&J.plate(g,p.x,p.y+1,p.z)<6);if(!g)return false;const c=(v,a)=>max(a-g.w*.8,min(a+g.w*.8,v));return g.ax?[g.x,p.y+1.5,c(p.z,g.z)]:[c(p.x,g.x),p.y+1.5,g.z];}};
  const ended=()=>done||p.z<J.ENDS[B]||!!drill&&drill.course.phase==='out',dead=()=>!!drill&&drill.dead;
  // Dead: you lie still, nothing is in your hands.
  const body=dt=>{if(!dead())return shelter.body(dt);drill.lie(dt);fight.trigger(false);return true;},hold=dt=>{if(!dead())inner.hold(dt);},mouse=(b,down)=>dead()?true:bag.mouse(b,down)||shelter.mouse(b,down);
  // fx: the climb's (remains.js breaks its jars with it); bombRoom has put its own in that place.
  return {__proto__:inner,fx:Object.getPrototypeOf(inner).fx,blasts:inner.fx,key,update,view,render,body,hold,mouse,shelter,drill,bag,to,put,over,ended,cost,supply,note,cards,past,near:S.near||{},get part(){return part;},get brought(){return brought;}};
}
