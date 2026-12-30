'use strict';
// GIANT (?level=giant): one leg of the walking stone giant, 40 m of it, to climb all the way round (carry.js: his moves and what they do to
// you; giant-room.js: the play; giant-art.js: his other leg, the clouds, the plain 150 m below; giant-sound.js).
// giantLeg: the leg's shape: worn slabs fitted round a column with rounded corners. giantLevel: the room, pure but for its meshes.
// Bearings: 0 his front (-z), 90 his right side (+x), 180 his rear, -90 his left side, beside the other leg.
const giantLeg=(()=>{
  const {abs,min,max,hypot,atan2,sin,cos,floor,PI,pow,sqrt}=Math,TAU=2*PI,deg=PI/180;
  // WIDE, DEEP: half the leg, side to side and front to rear (m); CORNER: how square it is; ROW, ROUND: how high a slab is (m), how many go round.
  const WIDE=7.3,DEEP=7.9,CORNER=3.3,ROW=6.3,ROUND=9;
  const hash=(a,b,s=0)=>{const x=Math.sin(a*127.1+b*311.7+s*74.7)*43758.5453;return x-floor(x);},ease=x=>x*x*(3-2*x);
  // The slab at bearing f (rad) and height y: how far that place is from its edge (m) and which one it is; seed: another leg. No two are alike: each holds
  // what is nearest to its own middle.
  const S={edge:0,id:0},P=new Float64Array(45);
  function slab(f,y,noise,seed=0){
    const W=8*TAU/ROUND,x=sin(f)*8,z=-cos(f)*8,u=f*8+.5*noise(x*.22+seed,y*.22,z*.22)+.16*noise(x*.8,y*.8+seed,z*.8),v=y+.5*noise(x*.2,y*.26+seed,z*.2+9)+.16*noise(x*.7+4,y*.8,z*.7),r0=floor(v/ROW);
    let n=0,best=0,d1=1e9;
    for(let r=r0-1;r<=r0+1;r++){const o=r&1?.5:0,c0=floor(u/W-o);for(let c=c0-1;c<=c0+1;c++){const k=((c%ROUND)+ROUND)%ROUND,px=(c+o+.5+(hash(k,r,seed)-.5)*.72)*W,py=(r+.5+(hash(k+31,r,seed)-.5)*.78)*ROW,d=(u-px)**2+((v-py)*.92)**2;P[n]=px;P[n+1]=py;P[n+2]=hash(k,r,seed+7);if(d<d1){d1=d;best=n;}n+=3;}}
    let e=9;for(let i=0;i<n;i+=3){if(i===best)continue;const dx=P[i]-P[best],dy=(P[i+1]-P[best+1])*.92,q=((u-P[i])**2+((v-P[i+1])*.92)**2-d1)/(2*hypot(dx,dy));if(q<e)e=q;}
    S.edge=e;S.id=P[best+2];return S;
  }
  // How far the rock stands out there over the plain column: each slab is a worn pillow with a dark joint round it, some stand out more.
  function out(f,y,noise,seed=0){const q=slab(f,y,noise,seed),k=min(1,max(0,q.edge)/1.5);return (.14+.36*q.id)*ease(k)-.1;}
  // The plain column w times as thick at (x,z): metres to it.
  function column(x,z,w=1){
    const a=abs(x)/(WIDE*w),b=abs(z)/(DEEP*w),pa=pow(a,CORNER-1),pb=pow(b,CORNER-1),s=pa*a+pb*b,g=pow(s,1/CORNER);if(g<1e-3)return -WIDE*w;
    const k=pow(g,1-CORNER);return (g-1)/hypot(k*pa/(WIDE*w),k*pb/(DEEP*w));
  }
  // Its radius at a bearing.
  const radius=(f,w=1)=>w/pow(pow(abs(sin(f))/WIDE,CORNER)+pow(abs(cos(f))/DEEP,CORNER),1/CORNER);
  return {WIDE,DEEP,CORNER,ROW,ROUND,deg,TAU,hash,ease,slab,out,column,radius};
})();

function giantLevel(o={}){const dig=o.dig||null;// CRAB: o.shape({LIPS, TREES, SPIKES}): a room may have ledges of its own; LISTENER: o.dig(x, y, z, a: metres to the rock there) -> as it is with that room's own holes in it; FALL: o.carve(x, y, z, metres to his plain face) -> metres to what is cut out of it there (less than 0: air)
  const {abs,min,max,hypot,atan2,sin,cos,PI}=Math,L=giantLeg,{deg}=L,{smin,smax}=caveMath,noise=caveNoise(20261226);
  // TOP: the ledge over his knee, where the way ends. RING: how far the ledge you start on stands out, all the way round.
  const TOP=38,RING=3.1,THIGH=.66,BOX={x0:-13,x1:13,y0:-4,y1:57,z0:-13.5,z1:13.5,cell:.25};// LIFT: up to 57 m, for the collar (47 before)
  // LIFT: over his knee a collar of old iron lies round the thigh, from y0 to y1: no pick holds in it, and it is far too high for a jump. Only he throws you past it, as his foot comes down (situation 13).
  // out, more: how far it stands out of the thigh below, and so much farther above, over flare metres (m); rim: its edge stands up so high round the ledge over it: so no stick with a rope (15 m), thrown from the ledge, in a running jump or from a rope under it, finds rock over it; back: over it the rock is set back so far: room to stand, and rough rock to catch; high: it comes out again from so far over it, over run metres.
  const BELT={y0:40.5,y1:46.9,out:.34,more:2.1,flare:3.8,rim:1,back:1.65,high:5,run:14};
  // The small rests: f: bearing, y: top, w: half width, d: how far out, h: how far below its top it starts to lean out. Most are bulges, boulders he has
  // grown round, flat on top; cut: a ledge in the rock. spot: where practice begins. His front, his right side, his rear, his left side (toward the other leg).
  const LIPS=[
    {f:4,y:6.2,w:1.6,d:1.35},{f:23,y:9.9,w:1.3,d:1.3},{f:-4,y:13.2,w:1.5,d:1.2,h:1.9,cut:true,spot:'front'},{f:8,y:21.6,w:1.6,d:1.35},{f:-7,y:27.5,w:1.6,d:1.5,h:2.2,cut:true},{f:9,y:33,w:1.6,d:1.35},
    {f:88,y:5.2,w:1.6,d:1.3,h:2.1,cut:true},{f:108,y:8.8,w:1.4,d:1.3},{f:90,y:12.2,w:1.75,d:1.45,spot:'side'},{f:84,y:19.8,w:1.6,d:1.35},{f:98,y:23.2,w:1.4,d:1.3},{f:95,y:26.4,w:1.6,d:1.45,h:2.2,cut:true},{f:67,y:29.5,w:1.3,d:1.3},{f:89,y:32.6,w:1.5,d:1.35},
    {f:178,y:6.4,w:1.6,d:1.35},{f:157,y:10.1,w:1.3,d:1.3},{f:180,y:13.6,w:1.5,d:1.15,h:1.9,cut:true,spot:'rear'},{f:173,y:21.9,w:1.6,d:1.35},{f:186,y:27.6,w:1.6,d:1.6},{f:174,y:33.2,w:1.6,d:1.35},
    {f:-99,y:6.5,w:1.7,d:1.4},{f:-73,y:10.2,w:1.3,d:1.3},{f:-94,y:13.4,w:1.55,d:1.35},{f:-90,y:19.8,w:1.35,d:1.25,h:2,cut:true,spot:'hole'},{f:-84,y:26.9,w:1.6,d:1.35},{f:-65,y:30,w:1.3,d:1.3},{f:-96,y:33.1,w:1.5,d:1.55}];
  for(const q of LIPS){q.a=q.f*deg;q.kind=q.cut?'ledge':'bulge';q.h=q.h||2.6;}
  // Crooked old trees, out of the rock and then up: y: where you stand on the trunk.
  const TREES=[{f:71,y:14.4},{f:17,y:17.4},{f:164,y:17.8},{f:-68,y:23.3}];
  // On his walk only: the walls that stab (spikes.js), beside the way up, where he can drag you.
  const SPIKES=[[-8,9.7,0],[13,24.7,2],[92,16.6,1],[103,29.6,3],[187,10.1,2],[-104,10.6,3],[-103,30.1,1]].map(([f,y,look])=>({f,y,look:['trap','vines','burrs','canes'][look],size:.95}));
  if(o.shape){o.shape({LIPS,TREES,SPIKES});for(const q of LIPS){q.a=q.f*deg;q.kind=q.cut?'ledge':'bulge';q.h=q.h||2.6;}}// CRAB
  // A slab that has fallen out, beside the ledge on his left side, toward his rear: from z0 to z1, y0 to y1, so deep (m). (Its foot slopes out: nothing to stand on.)
  const HOLE={x:-L.WIDE,z0:1.15,z1:4.6,y0:17.6,y1:25.4,deep:2.3};
  const turn=a=>a-2*PI*Math.round(a/(2*PI)),thick=y=>THIGH+(y>46?.95*L.ease(min(1,(y-46)/46)):0);// LIFT: (as giant-art.js draws the rest of it)
  const setBack=y=>y<BELT.y1-.3?0:BELT.back*(1-L.ease(max(0,min(1,(y-BELT.y1-BELT.high)/BELT.run))));// LIFT
  function layer(y){
    const lips=LIPS.filter(q=>y>q.y-q.h-1.4&&y<q.y+1.2),hole=y>HOLE.y0-1&&y<HOLE.y1+1,knee=y>TOP-1.5,ring=y<2.2,over=y>BELT.y0-1,thigh=thick(y),gone=setBack(y);// LIFT
    // It swells a little at the calf and over the knee.
    const w=1+.035*sin(y*.17+.8)+.03*sin(y*.41);
    return (x,z)=>{
      const r=hypot(x,z);if(r<(over?1.4:3.6))/* LIFT: over the collar the wall is set back nearly to there */return r-7;if(r>12.6&&!ring)return min(4,L.column(x,z,w)-.6);
      const f=atan2(x,-z),plain=L.column(x,z,w);let base=plain;
      if(base<1.6&&base>-1.6){
        const lump=noise(x*.42+3,y*.36,z*.42);base-=L.out(f,y,noise)+.2*noise(x*.3,y*.3,z*.3)+.08*noise(x*.95+7,y*.8,z*.95)+.55*max(0,lump-.32);
        if(hole){const a=max(HOLE.z0-z,z-HOLE.z1)+.22*noise(3,y*.7,z*.5),c=x+L.WIDE-HOLE.deep+.2*noise(1,y*.6,z*.6),b=max((HOLE.y0+2.4*max(0,c+HOLE.deep)-y)/2.6,y-HOLE.y1)+.2*noise(9,y*.4,z*.8);base=smax(base,-max(a,b,c),.18);}
      }
      let a=base*.94;
      if(knee){
        const top=y-TOP-.09*noise(x*.5,1,z*.5),up=L.column(x,z,thigh)+gone-.25*noise(x*.3,y*.3,z*.3)-.3*L.out(f,y,noise,5);
        a=smin(smax(a,top,.35),up*.94,.5);
        if(over){const c=L.column(x,z,thigh)-BELT.out;a=smin(a,smax(c-BELT.more*L.ease(max(0,min(1,(y-BELT.y1)/BELT.flare+1))),max(BELT.y0-y,y-BELT.y1-.03*noise(x*1.3,1,z*1.3)-BELT.rim*L.ease(max(0,min(1,(c-BELT.more+1)/.12)))),.14),.12);}// LIFT
      }
      if(base<2.6)for(const q of lips){
        const t=turn(f-q.a);if(abs(t)>1.2||abs(t)*r>q.w*1.4+1)continue;
        if(!q.cut){
          // A boulder, its middle in the rock, its top worn flat.
          const n=noise(x*.55+q.y,y*.55,z*.55),A=q.d+.5,B=1.75+.5*noise(q.y,q.f,1),u=plain+.32+.3*n,v=y-q.y+.95+.35*noise(x*.5,y*.4+q.f,z*.5),s=r*sin(t)+.35*v*noise(q.f,q.y,2),W=q.w*1.12,k0=hypot(u/A,v/B,s/W),k1=hypot(u/A/A,v/B/B,s/W/W)||1;
          a=smin(a,smax(k0*(k0-1)/k1*.9,y-q.y-.05*noise(x*1.2,q.y,z*1.2),.2),.16);continue;
        }
        const s=abs(r*sin(t))/(q.w*(1+.12*noise(x*.7,q.y,z*.7))),cap=s<1?1-s*s*s:0,k=max(0,min(1,(y-q.y+q.h)/q.h)),o=q.d*cap*k*(1+.1*noise(x*.9,y*.9+q.y,z*.9));
        a=smin(a,smax((base-o)*.86,y-q.y-.06*noise(x*1.1,q.y,z*1.1),.16),.12);
      }
      // The collar of rock you start on; it leans out from below.
      if(ring){const k=max(0,min(1,(y+4.6)/4.4));a=smin(a,smax((base-RING*L.ease(k)*(1+.09*noise(x*.35,y*.3,z*.35)))*.8,y-.09*noise(x*.5,0,z*.5)-.04*noise(x*1.3,0,z*1.3),.3),.35);}
      return dig?dig(x,y,z,a)/* LISTENER */:o.carve?smax(a,-o.carve(x,y,z,base),.15)/* FALL */:a;
    };
  }
  const field=caveField(layer,BOX),rock=field.at;
  function normal(x,y,z,e=.1){const a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  // The rock at a bearing and height, from outside: {x,y,z, n}.
  function wallAt(f,y){
    const a=f*deg,ux=sin(a),uz=-cos(a);let r=12.4,d;while((d=rock(ux*r,y,uz*r))>.002&&r>1.6/* LIFT (3) */)r-=max(.004,d*.7);
    return {x:ux*r,y,z:uz*r,n:normal(ux*r,y,uz*r)};
  }
  // The trees' trunks: points along the middle, [x,y,z, how thick].
  for(const [i,q] of TREES.entries()){
    const w=wallAt(q.f,q.y-.4),l=hypot(w.n[0],w.n[2]),nx=w.n[0]/l,nz=w.n[2]/l,s=i%2?1:-1,at=(o,up,side,r)=>[w.x+nx*o+nz*side*s,q.y+up,w.z+nz*o-nx*side*s,r];
    Object.assign(q,{a:q.f*deg,w:.8,kind:'tree',n:[nx,nz],line:[at(-.8,-.75,0,.52),at(.1,-.45,0,.46),at(.75,-.41,0,.41),at(1.3,-.36,.06,.37),at(1.78,.05,.16,.32),at(1.95,.75,.24,.27),at(1.86,1.6,.2,.22),at(1.7,2.5,.02,.17),at(1.84,3.3,-.12,.12)],x:w.x+nx,z:w.z+nz});
  }
  function trunk(x,y,z,q){
    let d=9;const l=q.line;
    for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],k=max(0,min(1,((x-a[0])*ux+(y-a[1])*uy+(z-a[2])*uz)/(ux*ux+uy*uy+uz*uz)));d=min(d,hypot(x-a[0]-ux*k,y-a[1]-uy*k,z-a[2]-uz*k)-a[3]-(b[3]-a[3])*k);}
    return d*.96;
  }
  // All that is solid: the rock and the trunks.
  let more=null;function F(x,y,z){let d=bareF(x,y,z);if(more&&d>0)d=more(x,y,z,d);return F.more&&d>0?F.more(x,y,z,d):d;}// SNAIL, CRAB: what else is solid on him (setMore, F.more)
  function bareF(x,y,z){const d=rock(x,y,z);if(d<=0)return d;let e=d;for(const q of TREES){const v=y-q.y;if(v>-3&&v<5.4&&abs(x-q.x)<3.4&&abs(z-q.z)<3.4)e=min(e,trunk(x,y,z,q));}return e;}
  // Whether a pick at q {x,y,z} is in a tree: wood holds it fast, whatever he does (carryPlay).
  const inTree=q=>TREES.some(t=>abs(q.y-t.y-1.2)<4.6&&hypot(q.x-t.x,q.z-t.z)<3.4&&trunk(q.x,q.y,q.z,t)<min(.1,rock(q.x,q.y,q.z)));
  const belted=q=>q.y>BELT.y0-.04&&q.y<BELT.y1+(hypot(q.x,q.z)>5.4?BELT.rim+.1:.05)&&hypot(q.x,q.z)<9;// LIFT
  const kit=caveKit(F,{top:55,bottom:-60,brow:.15})/* LIFT (46) */,M=kit.movement;
  // The middle of the standing room at bearing a, height y, facing the leg.
  function stand(a,y,from=6,to=12.4){
    const ux=sin(a),uz=-cos(a);let lo=0,hi=0;
    for(let r=from;r<to;r+=.04){const x=ux*r,z=uz*r,g=kit.floorAt(x,z,y+.1);if(abs(g-y)<.35&&!kit.insideBody(x,g,z,1.8,kit.R)){if(!lo)lo=r;hi=r;}else if(lo)break;}
    return {lo,hi,at(k){const r=lo+(hi-lo)*k,x=ux*r,z=uz*r;return {x,z,y:kit.floorAt(x,z,y+.1),yaw:PI-a,pitch:.3,room:hi-lo,f:a/deg};}};
  }
  // Where you are put: the ring at each of its four sides, the ledges, the top. (The first is where you start.)
  const RINGS=[0,90,180,-90].map(f=>stand(f*deg,0,6,11.4).at(.55)),RESTS=[...LIPS,...TREES],LEDGES=[...RINGS,...RESTS.map(q=>stand(q.a,q.y).at(.35)),...[0,90,180,-90].map(f=>stand(f*deg,TOP,4).at(.4)),...[0,90,180,-90].map(f=>stand(f*deg,BELT.y1,2.6,6.8).at(.45))/* LIFT: over the collar */];
  const KINDS=LEDGES.map((q,i)=>i<4?'ring':i<4+RESTS.length?RESTS[i-4].kind:i<8+RESTS.length?'top':'over'),SPOTS={ring:1,belt:4+RESTS.length+1/* LIFT */};// (his walk begins at his side: there every move is felt; at his front he only presses you on)
  LIPS.forEach((q,i)=>{if(q.spot)SPOTS[q.spot]=4+i;});
  let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;
  const level={
    name:'giant',revolver:true,title:'GIANT',goal:'Climb his leg to the top',note:'Test room: you climb a leg of the walking giant. He moves, and you slide the other way.',
    live:false,bloomLuma:true,kit:[],egg:null,start:LEDGES[0],sight:2600,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,
    LAND:TOP,TOP:55,WAY_UP:TOP,BELT,setBack,/* LIFT */RING,HOLE,THIGH,BOX,LIPS,TREES,RESTS,LEDGES,KINDS,SPOTS,inTree,LEANS,field,rock,F,bareF,setMore(f){more=f;},/* SNAIL */normal,wallAt,stand,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],surface:(q,n)=>belted(q)?{kind:'bronze',tile:-1,lean:n.y<LEANS,rim:true}/* LIFT */:{kind:'stone',tile:-1,lean:n.y<LEANS},
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // The first is the room's one line (giant-room.js); the last five are the arms' (climbRoom).
    hints:['','Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:p=>{if(!p.ground)return -1;let b=-1,d=2.6;LEDGES.forEach((q,i)=>{const e=hypot(p.x-q.x,p.z-q.z);if(abs(p.y-q.y)<.6&&(i<4||i>=4+RESTS.length/* LIFT */||e<2.2)&&(e<d||b<0)){b=i;d=e;}});return b;},
    demo:(scene,p,fight)=>giantTeach(p,fight,level,giantRoom(scene,p,fight,level)),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,shared)=>buildGiantScene(scene,shared,level),
  };
  // (spiked: they are there: on his walk only.)
  if(typeof spikePatches!=='undefined'){const plain=level.surface;spikePatches(level,SPIKES);const armed=level.surface;level.spiked=false;level.surface=(q,n)=>level.spiked?armed(q,n):plain(q,n);}
  return level;
}
