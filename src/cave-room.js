'use strict';
// CLIMBING ROOM (?level=climb): a winding cave in the temple's rock, climbed with two pickaxes (climb.js) on a
// curved field (cave.js). No wall is flat and no edge is sharp.
// The way up: the floor, the north wall to a lip, a broken stone arch over to the south wall, up and round it to the
// east, a rope bridge back over the shaft to the west, a brow, the last wall, daylight. Harder and shorter: straight
// up from the first lip to the west end of the rope bridge, with one small rest.
// Bronze and crumbling stone are small uneven pieces scattered in patches, with solid stone between them.
// climbLevel: the room; buildCaveScene: its meshes. Keys, bar and sounds: climbRoom (climb-room.js).
function climbLevel(){
  const {abs,min,max,hypot,atan2,sin,cos,sqrt,PI}=Math,R=climbRules,{smin,smax}=caveMath;
  const LAND=30,TOP=39,RAD=5,BOX={x0:-9.6,x1:9.6,y0:-2,y1:40,z0:-9.6,z1:9.6,cell:.2};
  const noise=caveNoise(20261223);
  let seed=99173;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // A bearing: 0 north (-z), 90 east. The shaft's middle wanders as it rises.
  const deg=PI/180,turn=a=>a-2*PI*Math.round(a/(2*PI));
  const centre=y=>{const h=max(0,min(32,y));return [1.5*sin(h*.155+.2)-.3,1.25*sin(h*.14+2.2)-1.01];};
  // Lips of rock to stand on: f: bearing of the middle, y: top, w: half width, d: how far it stands out, h: how far
  // below the top it starts to lean out; cut: how far the wall above is cut back.
  const LIPS=[
    {f:4,y:5,w:2.7,d:1.5,h:3.6},{f:176,y:5.3,w:2.3,d:1.4,h:2.8},{f:138,y:10.9,w:2.1,d:1.55,h:3.4},{f:92,y:16,w:2.4,d:1.45,h:3.2},
    {f:-84,y:16.2,w:2.5,d:1.5,h:3.4},{f:-48,y:22.8,w:2.3,d:1.55,h:4.4},{f:-14,y:LAND,w:4.6,d:.4,h:1.5,cut:2.6},
    // small ones off the way: a breather, a place to land
    {f:-36,y:2.5,w:1,d:1.05,h:2},{f:212,y:8.2,w:1,d:.85,h:1.9},{f:-24,y:26.3,w:1.5,d:1.15,h:2.6},{f:-30,y:10.7,w:1.1,d:1,h:2.4}];
  for(const q of LIPS){const [x,z]=centre(q.y),a=q.f*deg;Object.assign(q,{a,ux:sin(a),uz:-cos(a),cx:x,cz:z});}
  const onLip=(q,back)=>{const r=RAD-q.d+back;return {x:q.cx+q.ux*r,z:q.cz+q.uz*r};};
  // The broken arch, from the first lip to the south one: gap: the hole's half length.
  const span=(a,b,o)=>{const dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz);return {...o,x:a.x,z:a.z,ux:dx/l,uz:dz/l,l};};
  const ARCH=span(onLip(LIPS[0],.5),onLip(LIPS[1],.5),{y0:4.95,y1:5.25,rise:.45,w:.85,gap:.85});
  // The rope bridge, east to west. sag: its middle's drop.
  const DECK=span(onLip(LIPS[3],.35),onLip(LIPS[4],.35),{y0:16.02,y1:16.22,sag:.75,w:.62});
  const deckTop=s=>{const t=max(0,min(1,s/DECK.l));return DECK.y0+(DECK.y1-DECK.y0)*t-DECK.sag*4*t*(1-t);};
  const ROCKS=[[2.6,.1,1.6,.75],[3.3,-.1,.6,.55],[-3,.1,2.2,.8],[-2.2,-.05,3,.5],[.9,.05,2.9,.6],[-3.7,.2,-.6,.7]];

  // The rock at height y, as a function of x and z (metres to rock, roughly; positive in the open).
  function layer(y){
    const [cx,cz]=centre(y),lips=LIPS.filter(q=>y>q.y-q.h-1&&(q.cut||y<q.y+1.2));
    return (x,z)=>{
      const dx=x-cx,dz=z-cz,r=sqrt(dx*dx+dz*dz);
      if(r>RAD+(y>LAND-.8?4:2.4))return RAD+1-r;
      const wide=y>31?(y-31)*.12:0,f=r>1?atan2(dx,-dz):0;
      let base=RAD+wide-r;
      if(r>1)base+=min(1,r-1)*(.34*sin(2*f+y*.21)+.24*sin(3*f-y*.33+1));
      // The rock's own bumps, fading out away from its face.
      const near=1-abs(base)/2.4;
      if(near>0)base+=min(1,near*1.6)*(noise(x*.34,y*.34,z*.34)*.38+noise(x*.85+9,y*.7,z*.85)*.13);
      let a=base*.93;
      if(base>-1.2||y>LAND-.8&&base>-4)for(const q of lips){
        const t=turn(f-q.a);if(base>q.d*1.2+1||abs(t)>1.4||abs(t)*r>q.w*1.3+1)continue;
        const s=abs(r*sin(t))/(q.w*(1+.16*noise(x*.7,q.y,z*.7)));
        const cap=s<1?1-s*s*s:0,k=max(0,min(1,(y-q.y+q.h)/q.h)),out=q.d*cap*k*(1+.14*noise(x*.9,y*.9+q.y,z*.9));
        const yt=q.y+.07*noise(x*1.1,q.y,z*1.1);
        if(q.cut&&y>q.y-.6)a=smax(a,smin(y-yt,(base+q.cut*cap)*.9,.3),.25);
        a=smin(a,smax((base-out)*.86,y-yt,.16),.12);
      }
      if(y>2.8&&y<7.5&&a>-1){
        const b=ARCH,px=x-b.x,pz=z-b.z,s=px*b.ux+pz*b.uz,l=abs(px*b.uz-pz*b.ux),t=max(0,min(1,s/b.l)),u=2*t-1;
        const n=l<2.5?noise(x*.9,y*.9,z*.9)*.12:0,top=b.y0+(b.y1-b.y0)*t+b.rise*(1-u*u),bot=top-.62-1.5*u*u*u*u;
        let q=smax(l-b.w+n,max(y-top,bot-y+n),.3);
        if(q<1.2)q=smax(q,b.gap+noise(x*1.4,y*1.4,z*1.4)*.22-abs(s-b.l*.5),.15);
        a=smin(a,max(q,-s-.6,s-b.l-.6)*.95,.2);
      }
      if(y<3){
        a=smin(a,y-.09*noise(x*.5,0,z*.5)-.75*max(0,(r-3.3)/1.9)**2,.5);
        for(const [bx,by,bz,br] of ROCKS)a=smin(a,(hypot(x-bx,(y-by)*1.15,z-bz)-br*(1+.2*noise(x*1.5,y*1.5,z*1.5)))*.85,.12);
      }
      return a;
    };
  }
  const field=caveField(layer,BOX);
  function deck(x,y,z){
    const px=x-DECK.x,pz=z-DECK.z,s=px*DECK.ux+pz*DECK.uz,l=abs(px*DECK.uz-pz*DECK.ux);
    const a=l-DECK.w,b=abs(y-deckTop(s)+.045)-.045,c=max(-s,s-DECK.l),o=hypot(max(a,0),max(b,0),max(c,0));
    return o>0?o:max(a,b,c);
  }
  // Sampled once more: everything solid. rock: without the rope bridge.
  const rock=field.at,F=(x,y,z)=>y>13&&y<18.5?min(rock(x,y,z),deck(x,y,z)):rock(x,y,z);
  const kit=caveKit(F,{top:TOP,bottom:-1.5}),M=kit.movement;

  // The wall at a bearing and height, seen from the shaft's middle: {x,y,z, n: [x,y,z]}.
  const ray={origin:{},direction:{}},hit={};
  function wallAt(f,y,from=0){
    const [x,z]=centre(y),a=f*deg;
    Object.assign(ray.origin,{x:x+sin(a)*from,y,z:z-cos(a)*from});Object.assign(ray.direction,{x:sin(a),y:0,z:-cos(a)});
    let t=0,d;while((d=rock(ray.origin.x+ray.direction.x*t,y,ray.origin.z+ray.direction.z*t))>.002&&t<12)t+=max(.004,d*.7);
    const px=ray.origin.x+ray.direction.x*t,pz=ray.origin.z+ray.direction.z*t,g=normal(px,y,pz);
    return {x:px,y,z:pz,n:g};
  }
  function normal(x,y,z,e=.1){
    const a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;
    return [a/l,b/l,c/l];
  }

  // ---------- the scattered pieces ----------
  // Patches: kind, bearing, height, spread along and up (m), how many are tried, sizes (radius, m).
  const PATCHES=[
    ['bronze',186,8,1.9,.95,46],['bronze',160,7,.8,.7,12],['crumble',150,9.3,1,.6,14],
    ['crumble',122,13,1.5,1.3,58],['bronze',104,14.2,.9,.6,12],
    ['bronze',-20,9.3,2.2,1.1,52],['crumble',-40,12.3,1.7,1.1,44],['bronze',-70,13.3,1,.7,14],
    ['bronze',-60,20.6,.9,.6,8],['crumble',-38,20.4,.8,.7,12],
    ['bronze',-54,25.6,1.4,.9,36],['crumble',-12,27.2,1.7,1,44],['bronze',6,26.6,1.2,1,22],
    ['bronze',20,2.6,.9,.6,10],['crumble',-20,2.9,.6,.5,6]];
  // LEANS: rock whose normal points down more than this tires twice as fast.
  const LEANS=-.3,stones=caveStones({rock,normal,wallAt,LIPS,RAD,LEANS,rand}),{bronze,tiles,pieces,piece,rim,pieceAt,surface}=stones;
  for(const [kind,f,y,sf,sy,n] of PATCHES)stones.scatter(kind,f,y,sf,sy,n);
  // Strays, thinly, everywhere.
  for(let i=0;i<70;i++)piece(rand()<.45?'bronze':'crumble',rand()*360,1.5+rand()*31,.1+rand()*.1);
  stones.index();

  // ---------- where things are ----------
  // The middle of a lip's standing room, facing yaw (or the wall).
  function stand(q,yaw,back=.5){
    let a=0,b=0;
    for(let r=RAD+1.2+(q.cut||0);r>RAD-q.d-1.2;r-=.04){
      const x=q.cx+q.ux*r,z=q.cz+q.uz*r,y=kit.floorAt(x,z,q.y+.1),ok=abs(y-q.y)<.3&&!kit.insideBody(x,y,z,1.8,kit.R);
      if(ok){if(!a)a=r;b=r;}else if(a)break;
    }
    const r=a+(b-a)*back,x=q.cx+q.ux*r,z=q.cz+q.uz*r;
    return {x,z,y:kit.floorAt(x,z,q.y+.1),yaw:yaw===undefined?-q.a:yaw*deg,pitch:.35,room:a-b};
  }
  const START={x:.3,z:-1.2,yaw:0,pitch:.3,y:0};START.y=kit.floorAt(START.x,START.z,1.5);
  // Where [ and ] and T put you, from the bottom up.
  const LEDGES=[START,...LIPS.slice(0,7).map((q,i)=>stand(q,[180,undefined,undefined,90,undefined,undefined,150][i]))],RESTS=LIPS.slice(7).map(q=>stand(q));
  // Six jars: under the arch's two stumps, under the rope bridge, and on two beams.
  const along=(b,s,o=0)=>[b.x+b.ux*s+b.uz*o,b.z+b.uz*s-b.ux*o],beams=[],jars=[],ropes=[];
  function jar(x,z,y,top){
    jars.push({x,y,z,r:.215,h:.75,v:2,tint:jars.length%3===1?1:0,yaw:jars.length*1.3,seed:jars.length*.37%1,whole:true});
    ropes.push({x,z,y0:y+.335,y1:top});
  }
  for(const s of [2.1,ARCH.l-2]){const [x,z]=along(ARCH,s);jar(x,z,2.9,4.9);}
  for(const s of [2.6,DECK.l-2.8]){const [x,z]=along(DECK,s,.2);jar(x,z,deckTop(s)-1.6,deckTop(s)-.05);}
  for(const [f,y] of [[-88,20.4],[10,27.6]]){
    const w=wallAt(f,y+.95),a=f*deg,x=w.x-sin(a)*1.25,z=w.z+cos(a)*1.25;
    beams.push({x:w.x-sin(a)*.6,y:y+1,z:w.z+cos(a)*.6,l:1.7,yaw:-a});jar(x,z,y,y+.95);
  }
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'];
  const level={
    name:'climb',title:'CLIMBING ROOM',goal:'Climb to the top',note:'Test room: a winding cave. Read the rock: gold bounces, pale and cracked breaks, the rest holds.',
    live:false,bloomLuma:true,kit:[],egg:null,start:START,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,
    LAND,TOP,RAD,BOX,LIPS,ARCH,DECK,LEDGES,RESTS,LEANS,field,rock,F,centre,wallAt,normal,deckTop,along,bronze,tiles,pieces,pieceAt,rim,jars,ropes,beams,surface,rand,
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(0,kit.floorAt(x,z,1)),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:[K[0]+K[1]+' hold ½ s: grip the wall, hold again: the next grip · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move on the wall',
      'The arch is broken: run and <kbd>Space</kbd> over the gap · or climb straight up from here (harder)',
      'Gold bounces: strike the stone between · round to the left','Pale cracked stones break in 2 s: strike the grey stone, or keep moving',
      'Cross the rope bridge','The brow leans out: it tires you twice as fast','Last wall: pick your line','The top',
      'The short way: one small rest before the rope bridge',
      'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on',
      '<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    // Which part of the way a body is on: an index into hints.
    part(p){
      const [x,z]=centre(p.y),f=atan2(p.x-x,z-p.z)/deg;
      if(p.y<4.7)return 0;if(p.y>LAND-.3)return 7;if(p.y>22.4)return 6;
      const west=f>-150&&f<50;
      if(p.y<6.2&&(west||p.ground&&abs(f)<140))return 1;
      if(p.y>14.6&&p.y<17.5&&p.ground)return f>-60&&f<175||hypot(p.x-x,p.z-z)<2.6?4:5;
      return west?p.y>15.8?5:8:p.y<10.6?2:3;
    },
    ledgeAt:p=>p.ground?LEDGES.findIndex(q=>abs(p.y-q.y)<.5&&hypot(p.x-q.x,p.z-q.z)<1.7):-1,
    demo:(scene,p,fight)=>climbRoom(scene,p,fight,level),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,uniforms)=>buildCaveScene(scene,uniforms,level),
  };
  if(typeof foeSpots!=='undefined')foeSpots(level);// its crystals and sleeping creatures (climb-foes.js)
  return level;
}

// The bronze and the crumbling stones on a cave's rock (climbLevel, stageLevel). o: {rock, normal, wallAt, LIPS, RAD, LEANS, rand,
// keep(x,y,z): none here}. scatter: a patch of them; index(): when all are placed; surface(p,n): what a pick meets.
function caveStones(o){
  const {abs,min,max,hypot,atan2,sin,cos,PI}=Math,R=climbRules,{rock,normal,wallAt,LIPS,RAD,LEANS,rand,keep}=o;
  const deg=PI/180,turn=a=>a-2*PI*Math.round(a/(2*PI));
  const bronze=[],tiles=[],pieces=[];
  function piece(kind,f,y,r){
    const c=wallAt(f,y),n=c.n;
    if(abs(n[1])>.45||keep&&keep(c.x,y,c.z))return;
    // Not on a lip's brim, nor under one so close that no pick fits.
    if(LIPS.some(q=>abs(turn(f*deg-q.a))*RAD<q.w&&y>q.y-.35&&y<q.y+.45))return;
    for(const q of pieces)if(hypot(c.x-q.c[0],y-q.c[1],c.z-q.c[2])<(q.r+r)*(q.kind===kind?.9:1.05)+.012)return;
    const l=hypot(n[0],n[2]),u=[n[2]/l,0,-n[0]/l],v=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]];
    if(v[1]<0)for(let i=0;i<3;i++)v[i]*=-1;
    // The outline: corners round the middle, bronze squarer than stone. Where it stops lying on the rock it ends.
    const N=kind==='bronze'?8:9,out=[],rot=rand()*.5,sq=.75+rand()*.5;
    for(let i=0;i<N;i++){
      const a=(i+rot+(rand()-.5)*.5)/N*2*PI,box=kind==='bronze'?1/max(abs(cos(a)),abs(sin(a)))*.84:1;
      out.push([a,r*box*(.82+rand()*.3)*(abs(cos(a))*sq+abs(sin(a))/sq)/(abs(cos(a))+abs(sin(a)))]);
    }
    const q={kind,c:[c.x,y,c.z],n:{x:n[0]/l,z:n[2]/l},N:n,u,v,r,out,seed:rand(),
      // A point on it: k: 0 its middle .. 1 its rim, at angle a; on the rock, lift metres off it.
      spot(k,a,lift=.03){
        const d=k*rim(q,a),x=c.x+(u[0]*cos(a)+v[0]*sin(a))*d,h=y+v[1]*sin(a)*d,z=c.z+(u[2]*cos(a)+v[2]*sin(a))*d;
        const e=rock(x,h,z)-lift,m=normal(x,h,z);return {x:x-m[0]*e,y:h-m[1]*e,z:z-m[2]*e};
      }};
    pieces.push(q);
    if(kind==='bronze')bronze.push(q);else{q.index=tiles.length;tiles.push(R.tile(q));}
  }
  // The outline's radius at an angle.
  function rim(q,a){
    const o=q.out,N=o.length;a=(a%(2*PI)+2*PI)%(2*PI);if(a>=o[0][0]+2*PI)a-=2*PI;
    for(let i=0;i<N;i++){
      const [a0,r0]=o[i],[b1,r1]=o[(i+1)%N],a1=i===N-1?b1+2*PI:b1,t=a<a0&&i===N-1?a+2*PI:a;
      if(t<a0||t>a1)continue;
      const d=a1-a0,e=t-a0;return r0*r1*sin(d)/(r0*sin(e)+r1*sin(d-e));// along the straight edge between two corners
    }
    return o[0][1];
  }
  const bell=()=>(rand()+rand()+rand())/1.5-1;
  // In each patch the big ones first, then smaller ones into the gaps between them, chips last and widest.
  function scatter(kind,f,y,sf,sy,n){
    for(let i=0;i<n*2.2;i++){
      const t=i/(n*2.2),big=t<.18?.24+rand()*.08:t<.55?.13+rand()*.08:.055+rand()*.06,w=.75+t*1.1;
      piece(kind,f+bell()*sf*w*1.5/RAD/deg,y+bell()*sy*w*1.5,big);
    }
  }
  const cells=new Map(),key=(x,y,z)=>Math.floor(x)+','+Math.floor(y)+','+Math.floor(z);
  const index=()=>{for(const q of pieces)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const s=key(q.c[0]+i*.5,q.c[1]+j*.5,q.c[2]+k*.5);if(!cells.has(s))cells.set(s,new Set());cells.get(s).add(q);}};
  // The piece at a point on the rock, or null.
  function pieceAt(p){
    const list=cells.get(key(p.x,p.y,p.z));
    if(list)for(const q of list){
      const x=p.x-q.c[0],y=p.y-q.c[1],z=p.z-q.c[2],a=x*q.u[0]+z*q.u[2],b=x*q.v[0]+y*q.v[1]+z*q.v[2],w=x*q.N[0]+y*q.N[1]+z*q.N[2];
      if(abs(w)<.3&&hypot(a,b)<=rim(q,atan2(b,a)))return q;
    }
    return null;
  }
  function surface(p,n){
    const lean=n.y<LEANS,q=pieceAt(p);
    if(!q)return {kind:'stone',tile:-1,lean};
    if(q.kind==='bronze')return {kind:'bronze',tile:-1,lean};
    return {kind:tiles[q.index].state==='gone'?'gone':'crumble',tile:q.index,lean};
  }
  return {bronze,tiles,pieces,piece,rim,pieceAt,surface,scatter,index};
}

// The rock's face as a mesh (naive surface nets on the field's grid, then drawn onto the field): {pos, idx}.
function caveMesh(field,rock){
  const {V,NX,NY,NZ,C,box}=field,NXZ=NX*NZ,id=new Int32Array(V.length).fill(-1),pos=[],idx=[];
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];// corners: bit 0 x, 1 z, 2 y
  const off=[0,1,NX,NX+1,NXZ,NXZ+1,NXZ+NX,NXZ+NX+1],v=new Float32Array(8);
  for(let j=0;j<NY-1;j++)for(let k=0;k<NZ-1;k++)for(let l=0;l<NX-1;l++){
    const q=j*NXZ+k*NX+l;let m=0;
    for(let i=0;i<8;i++){v[i]=V[q+off[i]];if(v[i]<0)m|=1<<i;}
    if(m===0||m===255)continue;
    let x=0,y=0,z=0,n=0;
    for(const [a,b] of E)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);x+=(a&1)+((b&1)-(a&1))*t;z+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;y+=(a>>2)+((b>>2)-(a>>2))*t;n++;}
    x=box.x0+(l+x/n)*C;y=box.y0+(j+y/n)*C;z=box.z0+(k+z/n)*C;
    for(let i=0;i<2;i++){const d=rock(x,y,z),e=.06,a=(rock(x+e,y,z)-rock(x-e,y,z))/(2*e),b=(rock(x,y+e,z)-rock(x,y-e,z))/(2*e),c=(rock(x,y,z+e)-rock(x,y,z-e))/(2*e),s=d/Math.max(.3,a*a+b*b+c*c),w=Math.min(1,.1/Math.max(1e-6,Math.abs(s)));x-=a*s*w;y-=b*s*w;z-=c*s*w;}
    id[q]=pos.length/3;pos.push(x,y,z);
  }
  // A quad across every grid edge that goes from rock to the open.
  const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;flip?idx.push(a,c,b,a,d,c):idx.push(a,b,c,a,c,d);};
  for(let j=1;j<NY-1;j++)for(let k=1;k<NZ-1;k++)for(let l=1;l<NX-1;l++){
    const q=j*NXZ+k*NX+l,s=V[q]<0;
    if(s!==V[q+1]<0)quad(id[q-NXZ-NX],id[q-NXZ],id[q],id[q-NX],s);
    if(s!==V[q+NX]<0)quad(id[q-NXZ-1],id[q-1],id[q],id[q-NXZ],s);
    if(s!==V[q+NXZ]<0)quad(id[q-NX-1],id[q-NX],id[q],id[q-1],s);
  }
  return {pos,idx};
}

// ---------- the room's meshes (browser only) ----------
// Rock, bronze pieces and crumbling stones; planks, ropes, rubble, roots, beams and lanterns in one mesh; the jars.
// Daylight and the dark of the hollows are worked out once at each corner of the rock by looking along the field.
function buildCaveScene(scene,shared,level){
  const V=THREE.Vector3,L=level,{rock,normal,centre}=L,{min,max,abs,sin,cos,hypot,PI,sqrt,atan2}=Math;
  let seed=4711;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // ---------- lanterns: [x, y (its middle), z, the hook's height] ----------
  const lamps=[],lights=[];
  function lantern(x,z,y,top,k=1.35,r=11){lamps.push([x,y,z,top]);lights.push([x,y,z,1.2*k,.78*k,.42*k,r]);}
  const hang=(f,y,out)=>{const w=L.wallAt(f,y+.5),a=f*PI/180;lantern(w.x-sin(a)*out,w.z+cos(a)*out,y,y+.55);};
  if(L.lamps)for(const q of L.lamps)lantern(q.x,q.z,q.y,q.top);
  else{hang(40,2.9,.7);hang(-75,3.2,.6);hang(150,7.9,.6);hang(-6,8,.7);hang(116,12.3,.6);hang(-52,13.4,.6);hang(70,18.1,.6);hang(-100,19,.6);hang(-70,24.7,.6);hang(24,28.4,.6);}
  if(L.lights)lights.push(...L.lights);// (more light, without a lantern)
  const SUN=new V(.16,1,.3).normalize(),FOG=new V(.13,.145,.135);
  const {U,common,lightsGLSL}=stoneScene(scene,shared,{boxes:[],lights,fog:FOG,fogDensity:.013,sun:new V(0,0,0),shaftDir:SUN,
    hole:{x0:900,z0:900,x1:901,z1:901},roof:L.TOP,egg:new V(0,-1000,0),bounce:[.3,.28,.24],floorStep:1000,cull:{xz:99,y0:-9,y1:99},rand:L.rand});
  level.look={U,common,lightsGLSL};
  // A cave that breaks (STAGE 1: L.carver): boom: the last blast's light, door: the hollow wall.
  // (L.flash: bombs light it up, but break nothing: the Worm Room.)
  const cut=!!L.carver,flash=cut||!!L.flash;if(flash)U.boom={value:new THREE.Vector4(0,0,0,0)};if(cut){U.door={value:new V(L.DOOR?L.DOOR.x:0,L.DOOR?L.DOOR.y:-99,L.DOOR?L.DOOR.z:0)};}
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(60,60).rotateX(PI/2).translate(0,L.TOP+3,0),new THREE.MeshBasicMaterial({color:new THREE.Color(1,.96,.82),side:THREE.DoubleSide})));

  // ---------- light at a point ----------
  // open(p,d,far): how far along d the rock leaves clear, 0..1 of far.
  function open(x,y,z,d,far){let t=.12;while(t<far){const e=rock(x+d[0]*t,y+d[1]*t,z+d[2]*t);if(e<.01)return t/far;t+=max(.12,e*.9);if(y+d[1]*t>L.TOP)return 1;}return 1;}
  const SKY=[[.16,1,.3],[-.25,1,0],[.1,1,-.3],[0,1,.05]].map(d=>new V(...d).normalize().toArray());
  const SIDES=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map((d,i)=>new V(...d).addScalar(.18*(i%2?-1:1)).normalize().toArray());
  // [hollow 0..1, daylight 0..1, sun 0 or 1]
  function shade(x,y,z,n){
    let a=0,w=0;for(const d of SIDES){const k=max(0,n[0]*d[0]+n[1]*d[1]+n[2]*d[2])+.12;a+=k*open(x+n[0]*.06,y+n[1]*.06,z+n[2]*.06,d,1.7);w+=k;}
    let sky=0;for(const d of SKY)sky+=open(x+n[0]*.1,y+n[1]*.1,z+n[2]*.1,d,40)>=1?max(0,.35+n[0]*d[0]+n[1]*d[1]+n[2]*d[2])/1.35:0;
    const sun=open(x+n[0]*.1,y+n[1]*.1,z+n[2]*.1,SKY[0],40)>=1?1:0;
    return [min(1,a/w*1.1),sky/SKY.length,sun];
  }
  const daylight=`
    const vec3 SUNDIR=vec3(${SUN.toArray().map(v=>v.toFixed(4)).join()});
${flash?'    uniform vec4 boom;\n':''}    vec3 lit(vec3 p,vec3 N,vec3 s){
      vec3 amb=mix(vec3(.23,.25,.225),vec3(.5,.53,.46),N.y*.5+.5)*(.8+.35*smoothstep(4.,30.,p.y))*mix(.3,1.,s.x)${L.dim?'*'+L.dim.toFixed(2):''};
      return amb+lamps(p,N)*mix(.55,1.,s.x)+vec3(.62,.7,.66)*s.y*.8+vec3(1.25,1.12,.84)*s.z*max(0.,dot(N,SUNDIR))${flash?'+vec3(3.,1.7,.7)*boom.w*max(0.,1.-length(boom.xyz-p)/16.)*(.35+.65*max(0.,dot(N,normalize(boom.xyz-p))))':''};
    }`;

  if(L.pits)Object.assign(U,L.pits.uniforms);// (holes in the ground, cut out of the drawing: diamond-art.js)
  Object.assign(level.look,{daylight,shade});// (for things put in later: remains.js)

  // ---------- the rock ----------
  const pos=[],idx=[],nrm=[],sh=[];let geo=null;
  // A mesh's geometry with its light; cut: also raw: how deep it lay (the field as first made), mid: the shaft's middle there.
  function shape(m,at=null){
    const n=m.pos.length/3,N=new Float32Array(n*3),S=new Float32Array(n*3),raw=cut&&new Float32Array(n),mid=cut&&new Float32Array(n*2);
    for(let i=0;i<n;i++){
      const x=m.pos[i*3],y=m.pos[i*3+1],z=m.pos[i*3+2];if(cut){raw[i]=L.before(x,y,z);mid.set(centre(y),i*2);}
      if(at){S.set([.9,.1,0],i*3);m.pos[i*3]-=at.x;m.pos[i*3+1]-=at.y;m.pos[i*3+2]-=at.z;}else{const q=normal(x,y,z,.09);N.set(q,i*3);S.set(shade(x,y,z,q),i*3);}
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('sh',new THREE.BufferAttribute(S,3));g.setIndex(m.idx);
    if(cut){g.setAttribute('raw',new THREE.BufferAttribute(raw,1));g.setAttribute('mid',new THREE.BufferAttribute(mid,2));}
    if(at)g.computeVertexNormals();return g;
  }
  // The whole face, kept to lay the rubble on.
  const keep=(m,g)=>{const b=pos.length/3,A=g.attributes;for(const [to,from] of [[pos,m.pos],[nrm,A.normal.array],[sh,A.sh.array]])for(let i=0;i<from.length;i++)to.push(from[i]);for(const i of m.idx)idx.push(b+i);return g;};
  if(!cut){const m=caveMesh(L.field,rock);geo=keep(m,shape(m));}
  const face=new THREE.ShaderMaterial({uniforms:U,
    vertexShader:cut?`attribute vec3 sh;attribute float raw;attribute vec2 mid;varying vec3 p,nrm,s;varying float deep;varying vec2 c;void main(){p=(modelMatrix*vec4(position,1.)).xyz;nrm=mat3(modelMatrix)*normal;s=sh;deep=raw;c=mid;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`:`attribute vec3 sh;varying vec3 p,nrm,s;void main(){p=position;nrm=normal;s=sh;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:common+lightsGLSL+daylight+`
      uniform sampler2D colorMap;varying vec3 p,nrm,s;${cut?'varying float deep;varying vec2 c;uniform vec3 door;':''}
      float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
      vec3 tri(vec3 q,vec3 w){return texture2D(colorMap,q.zy).rgb*w.x+texture2D(colorMap,q.xz).rgb*w.y+texture2D(colorMap,q.xy).rgb*w.z;}
      vec4 trit(vec3 q,vec3 w){return tex(q.zy)*w.x+tex(q.xz)*w.y+tex(q.xy)*w.z;}
      ${L.pits?L.pits.glsl:''}void main(){${L.pits?L.pits.main:''}
        vec3 N=normalize(nrm),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;
        float h=clamp(p.y,0.,32.);
        vec2 ${cut?'':'c=vec2(1.5*sin(h*.155+.2)-.3,1.25*sin(h*.14+2.2)-1.01),'}d=p.xz-c;
        float f=atan(d.x,-d.y)/6.2832,far=length(cameraPosition-p),near=1.-smoothstep(9.,22.,far);
        // Broad colour: strata that sag and rise, stains, grain from the scanned rock.
        vec4 big=trit(p*.05,w),mid=trit(p*.19,w);
        float bed=p.y*1.5+big.r*5.+sin(f*12.566)*.7,layer=fract(bed);
        vec3 a=mix(vec3(.5,.52,.47),vec3(.63,.57,.45),smoothstep(.3,.7,big.g));
        a*=.86+.2*hash(vec2(floor(bed),3.))+.0*layer;
        float seam=1.-smoothstep(0.,.09,min(layer,1.-layer));
        a*=.42+1.2*dot(tri(p*.4,w),vec3(.333));a*=.8+.4*dot(tri(p*1.3+.3,w),vec3(.333));
        a*=.82+.3*mid.g;
        // Small worn blocks of the old masonry, where it has not fallen away; courses follow the bend.
        float row=floor(p.y/.23+big.b*.45),cols=84.,u=f*cols+fract(row*.37)*1.7+hash(vec2(row,9.))*.6,col=mod(floor(u),cols);
        vec2 g=vec2(fract(u)*.37,fract(p.y/.23+big.b*.45)*.23);
        float e=min(min(g.x,.37-g.x),min(g.y,.23-g.y))+(mid.r-.5)*.03;
        float built=smoothstep(.47,.53,big.a*.5+trit(p*.028+.3,w).r*.6+.0)*(1.-smoothstep(.45,.7,abs(N.y)));
        built*=step(.14,hash(vec2(col,row)));
        float id=hash(vec2(col,row)+7.);
        float joint=(1.-smoothstep(.01,.034,e))*built;
        a=mix(a,a*(.68+.62*id)*mix(vec3(1.08,1.,.88),vec3(.92,1.02,1.),hash(vec2(row,col)+2.)),built);
        a*=1.-.62*joint*(.35+.65*near);
        a*=1.-.16*seam*(1.-built)*near;
        // Each block leans its own way, a little; so does each chip of bare rock.
        vec3 T=normalize(cross(vec3(0.,1.,.001),N)),B=cross(N,T);
        N=normalize(N+(T*(id-.5)+B*(hash(vec2(row,col))-.5))*.42*built*near+(T*(mid.r-.5)+B*(mid.a-.5))*.55*near);
        float crack=1.-smoothstep(0.,.07,trit(p*.23+.2,w).b);
        a*=1.-.5*crack*near;
        // Moss on what faces up and in the damp, thicker low down.
        float up=max(nrm.y,0.);
        float moss=smoothstep(.52,.7,trit(p*.1,w).r*.5+trit(p*.31,w).a*.4+up*.34-(1.-up)*.1+joint*.14+.05*(1.-s.x)-.004*p.y);
        a=mix(a*1.5,vec3(.23,.33,.11)*(.65+.7*trit(p*1.7,w).r),moss*.88);
${cut?`        // Rock laid bare by a blast: pale and rough, every facet of the break shows; the hollow wall is pale and cracked.
        float bare=smoothstep(-.1,-.2,deep),thin=1.-smoothstep(.7,1.5,length(p-door)+(mid.g-.5)*.8);
        if(bare>0.){vec3 G=normalize(cross(dFdx(p),dFdy(p)));if(dot(G,nrm)<0.)G=-G;N=normalize(mix(N,G+(mid.rgb-.5)*.7,bare*.85));}
        a=mix(a,mix(vec3(1.3,1.08,.76),vec3(1.05,.95,.8),big.g)*(.45+1.1*dot(tri(p*.45,w),vec3(.333))),max(bare,thin*.8));
        a*=1.-thin*.85*(1.-smoothstep(.02,.1,trit(p*.42,w).b));
`:''}        gl_FragColor=vec4(haze(a*lit(p,N,s),p),1.);
      }`});
  if(cut){
    level.mesh=rockChunks(scene,L,face,m=>shape(m),[0,1,2,3].map(i=>{const w=L.wallAt(i*90,6+i*8);return {x:w.x,y:w.y,z:w.z};}));
    for(const c of level.mesh.chunks)if(c.first)keep({pos:c.first.attributes.position.array,idx:c.first.index.array},c.first);
    const loose=face.clone();loose.uniforms=U;loose.side=THREE.DoubleSide;
    level.pieceMesh=q=>{const f=q.field,m=caveChunk(f,[0,f.NX,0,f.NY,0,f.NZ],false);if(!m)return null;const o=new THREE.Mesh(shape(m,q.at),loose);o.position.set(q.at.x,q.at.y,q.at.z);return o;};
  }else{const stone=new THREE.Mesh(geo,face);stone.frustumCulled=false;scene.add(stone);}

  // ---------- bronze and crumbling stone ----------
  // Each piece: a middle, a raised ring and its foot in the rock. at: across it (m); k: 1 middle .. 0 rim;
  // st: a stone's state (0 whole .. 1 about to break, 2 gone).
  const pp=[],pn=[],at=[],kind=[],ps=[],pi=[],RING=16;
  for(const q of L.pieces){
    const b=pp.length/3,br=q.kind==='bronze',lift=br?.035:.06,s=shade(q.c[0],q.c[1],q.c[2],q.N);q.first=b;
    const put=(k,a,up,tilt,ring)=>{
      const o=q.spot(k,a,up),m=normal(o.x,o.y,o.z),r=k*L.rim(q,a),t=[0,1,2].map(i=>m[i]*(1-tilt*.45)+(q.u[i]*cos(a)+q.v[i]*sin(a))*tilt),l=hypot(...t);
      pp.push(o.x,o.y,o.z);pn.push(t[0]/l,t[1]/l,t[2]/l);at.push(r*cos(a),r*sin(a),ring,q.r);kind.push(br?0:1,q.seed,0);ps.push(...s);};
    put(0,0,lift*1.1,0,1);
    for(const [k,up,tilt,ring] of [[.8,lift,.15,.5],[.95,lift*.75,.8,.12],[1.03,-.02,1,0]])for(let i=0;i<RING;i++)put(k,i/RING*2*PI,up,tilt,ring);
    for(let i=0;i<RING;i++){const j=(i+1)%RING;pi.push(b,b+1+i,b+1+j);for(let r=0;r<2;r++){const x=b+1+r*RING;pi.push(x+i,x+RING+i,x+RING+j,x+i,x+RING+j,x+j);}}
    q.count=pp.length/3-b;
  }
  const pg=new THREE.BufferGeometry(),kinds=new Float32Array(kind);
  for(const [name,arr,size] of [['position',pp,3],['normal',pn,3],['at',at,4],['sh',ps,3]])pg.setAttribute(name,new THREE.Float32BufferAttribute(arr,size));
  pg.setAttribute('kind',new THREE.BufferAttribute(kinds,3));pg.setIndex(pi);
  const pieces=new THREE.Mesh(pg,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,
    vertexShader:`attribute vec4 at;attribute vec3 kind,sh;varying vec3 p,nrm,k,s;varying vec4 q;
      void main(){p=position;nrm=normal;k=kind;q=at;s=sh;
        // A broken stone: its hollow lies on the rock.
        if(k.z>1.5)p-=normal*.045*step(.4,at.z);${cut?'if(k.z>2.5)p=vec3(0.,-90.,0.);':''}
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z-=.0006*gl_Position.w;}`,
    fragmentShader:common+lightsGLSL+daylight+`
      uniform sampler2D colorMap;varying vec3 p,nrm,k,s;varying vec4 q;
      float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec3 N=normalize(nrm),V=normalize(cameraPosition-p),a,spec=vec3(0.);float e=q.z;
        vec2 uv=q.xy+k.y*7.;float grain=dot(texture2D(colorMap,uv*.8).rgb,vec3(.333));
        if(k.x<.5){
          // Worn bronze: gold where rubbed, green along the rim, four rivets on the larger pieces.
          a=vec3(.86,.56,.2)*(.72+.5*grain)*(.85+.3*hash(vec2(k.y,2.)));
          a=mix(a,vec3(.2,.38,.28),smoothstep(.3,.06,e)*.75+.35*smoothstep(.6,.75,tex(uv*.5).r));
          vec2 c=abs(q.xy)-q.w*.5;float r=length(c)*step(.18,q.w)+9.*step(q.w,.18);
          a*=1.-.6*(smoothstep(.055,.04,r)-smoothstep(.032,.022,r));a=mix(a,vec3(1.,.76,.38),smoothstep(.03,.02,r)*.8);
          vec3 H=reflect(-V,N);spec=vec3(1.,.74,.36)*(pow(max(0.,H.y*.5+.55),5.)*.42+pow(max(0.,dot(N,V)),14.)*.16);
        }else{
          // Pale dry stone, broken by black cracks that open before it falls; then a dark hollow with rubble in it.
          float open=clamp(k.z,0.,1.),c1=tex(uv*.42).b,c2=tex(uv*.8+.4).b;
          float crack=max(1.-smoothstep(.05,.12+.2*open,c1),(1.-smoothstep(.03,.07+.16*open,c2))*(.6+.4*open));
          a=vec3(.95,.86,.66)*(.68+.5*grain)*(.88+.2*hash(vec2(k.y,5.)));
          a*=1.-.92*crack;a*=mix(.45,1.,smoothstep(0.,.14,e));
          a=mix(a,vec3(1.,.9,.7)*(1.-.9*crack),.35*open*(.5+.5*sin(t*38.)));
          if(k.z>1.5)a=vec3(.17,.15,.12)*(.3+.9*smoothstep(.1,.5,tex(uv*.9).b))*(.5+.5*(1.-e));
        }
        vec3 l=lit(p,N,s);
        gl_FragColor=vec4(haze(a*l+spec*(.3+.7*l),p),1.);
      }`}));
  pieces.frustumCulled=false;scene.add(pieces);
  level.panels={draw(){
    let any=false;
    for(const q of L.tiles){if(q.cut)continue;const v=q.state==='gone'?2:q.state==='crack'?min(1,.25+q.t/climbRules.BREAK*.75):0;if(q.shown===v)continue;q.shown=v;any=true;for(let i=0;i<q.count;i++)kinds[(q.first+i)*3+2]=v;}
    if(any)pg.attributes.kind.needsUpdate=true;
  }};

  // ---------- everything else, in one mesh ----------
  const op=[],on=[],oc=[],os=[],oi=[],mat=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new V();
  const Q=new THREE.Quaternion(),EU=new THREE.Euler(),UP=new V(0,1,0);
  // tag: what the next parts belong to (a lamp, or the place they hang on), for a blast.
  const parts=[];let tag=null;
  // glow: a colour over 1 shines by itself.
  function add(g,m,color,s){
    const b=op.length/3,P=g.attributes.position,N=g.attributes.normal;nm.getNormalMatrix(m);
    for(let i=0;i<P.count;i++){
      v.fromBufferAttribute(P,i).applyMatrix4(m);op.push(v.x,v.y,v.z);const y=v.y;
      v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();on.push(v.x,v.y,v.z);oc.push(...color);os.push(...s);
    }
    if(cut&&tag)parts.push({b,n:P.count,tag,off:false});
    if(g.index)for(const i of g.index.array)oi.push(b+i);else for(let i=0;i<P.count;i++)oi.push(b+i);
  }
  const shadeAt=(x,y,z)=>{const k=rock(x,y,z)<.1?.12:0;return shade(x,y+k,z,[0,1,0]);};
  const cube=new THREE.BoxGeometry(1,1,1),WOOD=[.44,.31,.19],ROPE=[.62,.5,.31];
  const put=(g,x,y,z,sx,sy,sz,rx,ry,rz,c)=>{mat.compose(new V(x,y,z),Q.setFromEuler(EU.set(rx,ry,rz,'YXZ')),new V(sx,sy,sz));add(g,mat,c,shadeAt(x,y,z));};
  const tint=(c,k=.25)=>{const b=1-k/2+rand()*k;return [c[0]*b,c[1]*b,c[2]*b];};
  // A cord or root through points, thinner toward its end by the factor to.
  function cord(points,r,c,to=1,seg=5){
    const path=new THREE.CatmullRomCurve3(points),k=max(3,Math.ceil(path.getLength()/.22)),g=new THREE.TubeGeometry(path,k,r,seg),P=g.attributes.position;
    if(to!==1)for(let i=0;i<=k;i++){path.getPointAt(i/k,v);const f=1+(to-1)*i/k;for(let j=0;j<=seg;j++){const q=i*(seg+1)+j;P.setXYZ(q,v.x+(P.getX(q)-v.x)*f,v.y+(P.getY(q)-v.y)*f,v.z+(P.getZ(q)-v.z)*f);}}
    path.getPointAt(.5,v);add(g,mat.identity(),c,shadeAt(v.x,v.y,v.z));
  }
  // The rope bridge: uneven planks on two cords, posts at its ends, hand ropes with ties.
  if(L.DECK){
    const D=L.DECK,yaw=atan2(D.ux,D.uz),top=L.deckTop;
    for(let s=.05;s<D.l;){const w=.2+rand()*.13,y=top(s+w/2),slope=atan2(top(s+w)-top(s),w),[x,z]=L.along(D,s+w/2,(rand()-.5)*.08);
      put(cube,x,y-.035,z,1.12+rand()*.2,.055,w,-slope+(rand()-.5)*.05,yaw+(rand()-.5)*.09,(rand()-.5)*.06,tint(WOOD,.55));s+=w+.025+rand()*.03;}
    for(const o of [-.68,.68]){
      const low=[],high=[];
      for(let i=0;i<=14;i++){const s=D.l*i/14,[x,z]=L.along(D,s,o*.82),[a,b]=L.along(D,s,o*(1+.06*sin(i*2.1)));low.push(new V(x,top(s)-.07,z));high.push(new V(a,top(s)+.92-.12*sin(i/14*PI)+.03*sin(i*3.),b));}
      cord(low,.028,ROPE);cord(high,.024,ROPE);
      for(let i=1;i<14;i++)cord([high[i],high[i].clone().lerp(low[i],.5).add(new V((rand()-.5)*.05,0,(rand()-.5)*.05)),low[i]],.011,tint(ROPE),1,4);
      for(const s of [-.05,D.l+.05]){const [x,z]=L.along(D,s,o);put(cube,x,top(s)+.35,z,.13,1.5,.13,(rand()-.5)*.1,yaw+rand(),(rand()-.5)*.1,tint(WOOD));}
    }
  }
  for(const b of L.beams)put(cube,b.x,b.y,b.z,.16,.17,b.l,.03,b.yaw,.05,tint(WOOD));
  // Lanterns: a bracket out of the rock, a cord, an iron cage round a flame.
  for(const [x,y,z,top] of lamps){
    tag=L.lamps&&{lamp:L.lamps.find(q=>q.x===x&&q.y===y&&q.z===z)};
    const [cx,cz]=centre(y),a=atan2(x-cx,cz-z);
    put(cube,x+sin(a)*.38,top,z-cos(a)*.38,.06,.06,1,0,-a,0,tint(WOOD));cord([new V(x,top,z),new V(x,(top+y)/2,z),new V(x,y+.13,z)],.01,ROPE,1,4);
    put(cube,x,y,z,.11,.17,.11,0,a,0,[2.6,1.75,.8]);for(const s of [.12,-.12])put(cube,x,y+s,z,.19,.035,.19,0,a,0,[.12,.1,.08]);
    for(const [i,j] of [[1,1],[1,-1],[-1,1],[-1,-1]])put(cube,x+(cos(a)*i-sin(a)*j)*.08,y,z+(sin(a)*i+cos(a)*j)*.08,.018,.24,.018,0,a,0,[.12,.1,.08]);
  }
  // Rubble: broken rock where it would come to rest, most of it at the foot of walls.
  const lumps=[0,1,2].map(()=>{const g=new THREE.IcosahedronGeometry(1,1),P=g.attributes.position,m=new Map();
    for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(q=>q.toFixed(3)).join();if(!m.has(k))m.set(k,.68+rand()*.45);const s=m.get(k);P.setXYZ(i,P.getX(i)*s,P.getY(i)*s*.8,P.getZ(i)*s);}g.computeVertexNormals();return g;});
  let rubble=0;
  for(let i=0;i<idx.length&&rubble<520;i+=3){
    const a=idx[i]*3,y=pos[a+1],up=nrm[a+1];
    if(up<.62||y>L.LAND+1||rand()>(sh[a]<.75?.34:.05))continue;
    const s=.035+rand()**3*.17,x=pos[a]+(rand()-.5)*.2,z=pos[a+2]+(rand()-.5)*.2,g=L.space.floorAt(x,z,y+.2);
    if(!(abs(g-y)<.3)||L.roomAt&&L.roomAt(x,g,z,.4)||L.clear&&!L.clear(x,g,z))continue;
    tag={at:[x,g,z]};
    put(lumps[rubble%3],x,g+s*.25,z,s,s,s,rand()*6,rand()*6,rand()*6,tint([.5,.49,.42],.4));rubble++;
  }
  // The arch's fallen middle, on the floor under the hole.
  tag=null;
  if(L.ARCH)for(let i=0;i<9;i++){const [x,z]=L.along(L.ARCH,L.ARCH.l/2+(rand()-.5)*2.4,(rand()-.5)*2.2),g=L.space.floorAt(x,z,1.5),s=.14+rand()*.2;if(g>-1)put(lumps[i%3],x,g+s*.3,z,s*1.3,s,s,rand()*6,rand()*6,rand()*6,tint([.56,.53,.44]));}
  // Roots and vines hanging off the lips, the arch and here and there from the walls.
  const vine=(x,y,z,len,c)=>{
    if(L.roomAt&&L.roomAt(x,y-1,z))return;
    const P=[new V(x,y,z)];let a=x,b=z;tag={at:[x,y,z]};
    for(let h=.25;h<len;h+=.32){
      let d=rock(a,y-h,b)-.05;const m=normal(a,y-h,b);if(d<0||d<.25){a-=m[0]*d;b-=m[2]*d;}
      a+=(rand()-.5)*.09;b+=(rand()-.5)*.09;P.push(new V(a,y-h,b));
    }
    if(P.length>2)cord(P,.012+rand()*.016,c,.3,4);
    if(c[1]>c[0])for(const q of P)for(let i=0;i<2;i++)put(cube,q.x+(rand()-.5)*.12,q.y+(rand()-.5)*.2,q.z+(rand()-.5)*.12,.07+rand()*.05,.012,.05+rand()*.04,rand()*3,rand()*6,rand()*3,tint([.2,.36,.1],.6));
  };
  const GREEN=[.21,.33,.12],ROOT=[.36,.27,.18];
  for(const q of L.LIPS)for(let i=0;i<5;i++){
    const f=(q.a+(rand()-.5)*1.7*q.w/L.RAD)/PI*180,w=L.wallAt(f,q.y-.25);vine(w.x+w.n[0]*.03,w.y,w.z+w.n[2]*.03,.7+rand()*1.6,tint(rand()<.6?GREEN:ROOT,.4));}
  for(let i=0;i<34;i++){const w=L.wallAt(rand()*360,2+rand()*L.LAND);if(w.n[1]<.1)vine(w.x+w.n[0]*.03,w.y,w.z+w.n[2]*.03,.8+rand()*2.4,tint(rand()<.5?GREEN:ROOT,.4));}
  const og=new THREE.BufferGeometry();
  for(const [name,arr] of [['position',op],['normal',on],['tint',oc],['sh',os]])og.setAttribute(name,new THREE.Float32BufferAttribute(arr,3));
  og.setIndex(oi);
  const things=new THREE.Mesh(og,new THREE.ShaderMaterial({uniforms:U,
    vertexShader:`attribute vec3 tint,sh;varying vec3 p,nrm,c,s;void main(){p=position;nrm=normal;c=tint;s=sh;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:common+lightsGLSL+daylight+`varying vec3 p,nrm,c,s;
      void main(){
        if(c.r>1.5){gl_FragColor=vec4(c*(.9+.1*sin(t*9.+p.x*5.)),1.);return;}
        vec3 N=normalize(nrm);float g=tex(vec2(p.x+p.z,p.y)*.9).r*.5+tex(p.xz*2.1).a*.5;
        gl_FragColor=vec4(haze(c*(.62+.75*g)*lit(p,N,s),p),1.);
      }`}));
  things.frustumCulled=false;scene.add(things);
  climbJars(scene,level,U,common,lightsGLSL);
  // What stood on rock that is blown away goes with it, and comes back with the rock: L.cuts: where it was blown.
  if(cut){
    const P=og.attributes.position,all=P.array.slice();let done=0;
    const kindOf=(q,v)=>{q.cut=v===3;q.shown=undefined;for(let i=0;i<q.count;i++)kinds[(q.first+i)*3+2]=v;};
    level.drawThings=()=>{
      L.lamps.forEach((q,i)=>{U.lampCol.value[i].w=q.whole?11:.001;});
      if(done===L.cuts.length)return;
      if(done>L.cuts.length){done=0;P.array.set(all);for(const q of parts)q.off=false;for(const q of L.pieces)if(q.cut)kindOf(q,0);}
      for(;done<L.cuts.length;done++){
        for(const q of parts){
          if(q.off||(q.tag.lamp?q.tag.lamp.whole:rock(...q.tag.at)<.22))continue;
          q.off=true;for(let i=q.b*3;i<(q.b+q.n)*3;i+=3){P.array[i]=P.array[i+2]=0;P.array[i+1]=-90;}
        }
        for(const q of L.pieces)if(!q.cut&&rock(...q.c)>.07)kindOf(q,3);
      }
      P.needsUpdate=true;pg.attributes.kind.needsUpdate=true;
    };
  }
  level.sceneStats={corners:pos.length/3,triangles:(idx.length+pi.length+oi.length)/3,pieces:L.pieces.length,rubble,lights:lights.length};
}
