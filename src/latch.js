'use strict';
// Clingers: small pale creatures jump on the player and cling to the view.
// latchRules: the pure rules (Node-testable): touch and latch, the clingers' places on the view and how much
// of it they cover, their crawl (a three-legged walker used both on the floor and on the view), the tickle's
// camera disturbance and its cap, the shake-off (mouse wiggle or Space taps), which one lets go first, the
// fall/stun/come-again timing and the room's creature count. latchModel: the creature's mesh in the chosen
// look (pale skin, faint blue veins, dark leg tips, no core ball, skin webs between the legs), posed every
// frame from a walker. latchLayer: the near-camera pass the clingers are drawn in.
const latchRules = (() => {
  const {sin,cos,atan2,hypot,min,max,abs,exp,PI,tan,atan,floor}=Math,TAU=2*PI;
  // ---- the room ----
  const COUNTS=[4,8,16,32],COUNT=8;// creatures in the room ([ ] step through COUNTS)
  const stepCount=(n,d)=>{const i=COUNTS.indexOf(n);return COUNTS[max(0,min(COUNTS.length-1,(i<0?1:i)+(d>0?1:-1)))];};
  // ---- touch → latch ----
  const TOUCH=.62;// m, a creature's hub this close to the player's feet jumps on
  const MAX_ON=10;// the most that can be on you at once
  const LEAP=.24;// s, the jump from the floor onto you
  const touches=(cx,cz,px,pz)=>hypot(cx-px,cz-pz)<TOUCH;
  const canLatch=(onYou,enabled=true)=>!!enabled&&onYou<MAX_ON;
  // The later rule ("if three climb onto you, you are dead"): kept here, switched OFF.
  const DEADLY=false,DEADLY_COUNT=3;
  const deadly=onYou=>DEADLY&&onYou>=DEADLY_COUNT;
  // ---- the view: angles (rad) off the view's centre, u right, v up ----
  const FOV=70;
  const bounds=(aspect=16/9,fov=FOV)=>{const V=fov*PI/360;return {U:atan(tan(V)*aspect),V};};
  // Homes on the view in the order they fill (fractions of the half extents): the first lands low and
  // central, then the sides, then the gaps, so the view closes up as they pile on.
  const SLOTS=[[-.12,-.28],[.62,.3],[-.62,.3],[.58,-.6],[-.62,-.62],[.05,.55],[.94,-.08],[-.95,-.05],[.12,-.02],[-.25,.78]];
  const slot=(i,b)=>[SLOTS[i%SLOTS.length][0]*b.U,SLOTS[i%SLOTS.length][1]*b.V];
  const freeSlot=used=>{for(let i=0;i<SLOTS.length;i++)if(!used.includes(i))return i;return -1;};
  // One clinger's footprint for the estimate: a disc of FOOT rad (its body, webs and the near parts of the legs).
  const FOOT=.44;
  // The share of the view covered by clingers at these places (a grid over the view).
  function coverage(points,b,r=FOOT,nx=96,ny=54){
    let hit=0;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const u=-b.U+(i+.5)/nx*2*b.U,v=-b.V+(j+.5)/ny*2*b.V;
      for(const p of points)if((u-p[0])**2+(v-p[1])**2<r*r){hit++;break;}
    }
    return hit/(nx*ny);
  }
  // Where a settled clinger crawls next: near its home, inside the view (its body; legs and webs may hang over).
  const WANDER=.2,EDGE=.93;
  const clampIn=(p,b,k=EDGE)=>[max(-b.U*k,min(b.U*k,p[0])),max(-b.V*k,min(b.V*k,p[1]))];
  const wander=(home,b,rand)=>clampIn([home[0]+(rand()*2-1)*WANDER,home[1]+(rand()*2-1)*WANDER],b);
  // ---- the three-legged walker (pure; units: m on the floor, rad on the view) ----
  // o: reach (hub to foot), stride (a foot this far from where it should be steps), swing (s in the air),
  // speed, turn (rad/s), maxAir (feet in the air at once), lift.
  function walker(x,y,th,o){
    const w={x,y,th,vx:0,vy:0,...o,legs:[],taps:0};
    for(let i=0;i<3;i++){const a=th+i*TAU/3;w.legs.push({x:x+cos(a)*o.reach,y:y+sin(a)*o.reach,air:0,fx:0,fy:0,tx:0,ty:0});}
    return w;
  }
  const ideal=(w,i,lead=0)=>{const a=w.th+i*TAU/3;return [w.x+cos(a)*w.reach+w.vx*lead,w.y+sin(a)*w.reach+w.vy*lead];};
  const lift=(w,i,tx,ty)=>{const l=w.legs[i];l.fx=l.x;l.fy=l.y;l.tx=tx;l.ty=ty;l.air=1e-6;};
  // One step toward target ([x,y] or null: stand). Feet that land are pushed onto taps ({i,x,y}).
  function walkStep(w,dt,target,taps=[]){
    let ax=0,ay=0;
    if(target){
      const dx=target[0]-w.x,dy=target[1]-w.y,d=hypot(dx,dy);
      const want=min(w.speed,d*3.2);
      if(d>1e-6){ax=dx/d*want;ay=dy/d*want;}
    }
    const k=1-exp(-dt*9);
    w.vx+=(ax-w.vx)*k;w.vy+=(ay-w.vy)*k;
    w.x+=w.vx*dt;w.y+=w.vy*dt;
    const sp=hypot(w.vx,w.vy);
    if(sp>w.speed*.25){
      const want=atan2(w.vy,w.vx)+(w.face||0);let d=want-w.th;d=atan2(sin(d),cos(d));
      w.th+=max(-w.turn*dt,min(w.turn*dt,d));
    }
    let inAir=0;
    for(let i=0;i<3;i++){
      const l=w.legs[i];
      if(l.air>0){
        l.air+=dt/w.swing;
        if(l.air>=1){l.air=0;l.x=l.tx;l.y=l.ty;taps.push({i,x:l.x,y:l.y});w.taps++;}
        else inAir++;
      }
    }
    // The most stretched planted foot steps first, while fewer than maxAir are up.
    for(;;){
      if(inAir>=w.maxAir)break;
      let bi=-1,bd=w.stride;
      for(let i=0;i<3;i++){const l=w.legs[i];if(l.air>0)continue;const q=ideal(w,i);const d=hypot(l.x-q[0],l.y-q[1]);if(d>bd){bd=d;bi=i;}}
      if(bi<0)break;
      const q=ideal(w,bi,w.swing*1.15);lift(w,bi,q[0],q[1]);inAir++;
    }
    return taps;
  }
  // A foot's place now (in the air: on its way, eased) and its height above the surface (0 when planted).
  function foot(w,i){
    const l=w.legs[i];
    if(!(l.air>0))return [l.x,l.y,0];
    const k=l.air,e=k*k*(3-2*k);
    return [l.fx+(l.tx-l.fx)*e,l.fy+(l.ty-l.fy)*e,w.lift*sin(PI*k)];
  }
  // A settled clinger shifting one foot a little (a tap without the body moving).
  function nudge(w,i,dx,dy){const l=w.legs[i];if(l.air>0)return false;lift(w,i,l.x+dx,l.y+dy);return true;}
  // Slip: the body slides by (dx,dy); planted feet hold back part of it (grip 0..1), so the stretched ones
  // lose hold and step again (the scrabble).
  function slip(w,dx,dy,grip=.3){
    w.x+=dx;w.y+=dy;
    for(const l of w.legs){const k=l.air>0?1:1-grip;l.x+=dx*k;l.y+=dy*k;if(l.air>0){l.fx+=dx;l.fy+=dy;l.tx+=dx;l.ty+=dy;}}
  }
  // ---- tickle: tiny quick camera twitches, damped, with a hard cap ----
  const CAP_DEG=1.2,CAP=CAP_DEG*PI/180;// the largest the camera is ever turned by it (deg / rad)
  const TWITCH=.16;// rad/s kicked into the spring by one footfall
  const SPRING_HZ=13,DAMP=.55;// high frequency, well damped: a flinch, not a sway
  const TREMOR=.00035;// rad of steady shiver per clinger (a fine, fast tremor)
  const shiver=()=>({a:[0,0,0],v:[0,0,0]});
  // A footfall at (u,v) on the view: the view flinches toward it a hair. m: 0..1.
  function tapImpulse(u,v,b,m=1){
    const nu=max(-1,min(1,u/b.U)),nv=max(-1,min(1,v/b.V));
    return [nv*TWITCH*m,-nu*TWITCH*m,-nu*TWITCH*.6*m];// pitch, yaw, roll velocity
  }
  const kick=(s,imp)=>{for(let k=0;k<3;k++)s.v[k]+=imp[k];};
  function shiverStep(s,dt){
    const w=TAU*SPRING_HZ;
    for(let k=0;k<3;k++){s.v[k]+=(-w*w*s.a[k]-2*DAMP*w*s.v[k])*dt;s.a[k]+=s.v[k]*dt;}
    const m=hypot(...s.a);if(m>CAP){const f=CAP/m;for(let k=0;k<3;k++){s.a[k]*=f;s.v[k]*=f;}}
    return s.a;
  }
  // The steady tremor for n clingers at time t (rad; pitch, yaw, roll).
  const tremor=(t,n)=>{const a=TREMOR*min(n,MAX_ON);return [a*sin(t*97.3)*sin(t*13.1+1),a*sin(t*83.9+2)*sin(t*11.3),a*.6*sin(t*71.7+4)];};
  // The total camera disturbance, clamped to the cap (rad).
  function clampDisturb(v){const m=hypot(...v);return m>CAP?v.map(x=>x*CAP/m):v.slice();}
  // ---- shake them off: look-speed reversals (mouse wiggle) or Space taps ----
  const FAST=1100;// px/s of look movement that counts as a jerk (slow panning stays far below)
  const TAU_V=.035;// s, smoothing of the look speed
  const WINDOW=.4;// s: a jerk the other way within this of the last one is a reversal
  const REV=.3,TAP=.3,THRESH=1,DECAY=.35,AFTER=.25;
  const shake=()=>({v:0,dir:0,last:-9,t:0,value:0});
  // Feed this step's look movement (px) over dt; returns the number that lose grip (0 or 1).
  function shakeFeed(s,dx,dt){
    s.t+=dt;
    s.v+=(dx/dt-s.v)*(1-exp(-dt/TAU_V));
    if(abs(s.v)>FAST){
      const d=s.v>0?1:-1;
      if(s.dir&&d!==s.dir&&s.t-s.last<WINDOW)s.value+=REV;
      s.dir=d;s.last=s.t;
    }
    s.value=max(0,s.value-DECAY*dt);
    if(s.value>=THRESH){s.value=AFTER;return 1;}
    return 0;
  }
  // A Space press (not a held repeat): returns the number that lose grip (0 or 1).
  function shakeTap(s){s.value+=TAP;if(s.value>=THRESH){s.value=AFTER;return 1;}return 0;}
  const loosen=s=>min(1,s.value/THRESH);
  // ---- who lets go first: the loosest grip, the newest on a tie ----
  const GRIP_RATE=.25,GRIP0=.2;
  function loosest(list){
    let best=-1;
    for(let i=0;i<list.length;i++){
      const c=list[i];if(c.off)continue;
      if(best<0||c.grip<list[best].grip-1e-9||(abs(c.grip-list[best].grip)<=1e-9&&c.since>list[best].since))best=i;
    }
    return best;
  }
  // ---- falling off: slide off the view, drop at the player's feet, lie stunned, come again ----
  const SLIDE=.55,STUN=1,RISE=.3;
  const fallPhase=t=>t<SLIDE?'slide':t<SLIDE+STUN?'stun':t<SLIDE+STUN+RISE?'rise':'approach';
  // ---- one on top of another: each clinger has its own depth slot, by arrival (later ones on top) ----
  // Slot k is drawn in its own pass after a depth clear, so no part of one ever passes through another;
  // DEPTH_SEP (m) also sets each slot nearer the eye than the one under it. orders: arrival numbers.
  // Returns each one's slot (0: the bottom); the order of those left never changes when one goes.
  const DEPTH_SEP=.004;
  function depthSlots(orders){
    const ix=orders.map((o,i)=>i).sort((a,b)=>orders[a]-orders[b]),slots=new Array(orders.length);
    ix.forEach((i,k)=>slots[i]=k);return slots;
  }
  const depthRadius=(slot,rs)=>rs-slot*DEPTH_SEP;
  // ---- the two kinds: the small swarm creature and the big flipping walker (creature.js) ----
  // B cycles the room's mode; in the mixed room every third is big.
  const MODES=['mixed','small','big'],TOUCH_BIG=1.05;
  const nextMode=m=>MODES[(MODES.indexOf(m)+1)%MODES.length];
  const kindOf=(mode,i)=>mode==='mixed'?(i%3===2?'big':'small'):mode;
  const touchesKind=(kind,cx,cz,px,pz)=>hypot(cx-px,cz-pz)<(kind==='big'?TOUCH_BIG:TOUCH);
  return {COUNTS,COUNT,stepCount,TOUCH,MAX_ON,LEAP,touches,canLatch,DEADLY,DEADLY_COUNT,deadly,FOV,bounds,SLOTS,slot,freeSlot,FOOT,coverage,
    WANDER,EDGE,clampIn,wander,walker,ideal,walkStep,foot,nudge,slip,CAP_DEG,CAP,TWITCH,SPRING_HZ,DAMP,TREMOR,shiver,tapImpulse,kick,shiverStep,
    tremor,clampDisturb,FAST,TAU_V,WINDOW,REV,TAP,THRESH,DECAY,AFTER,shake,shakeFeed,shakeTap,loosen,GRIP_RATE,GRIP0,loosest,SLIDE,STUN,RISE,fallPhase,
    DEPTH_SEP,depthSlots,depthRadius,MODES,TOUCH_BIG,nextMode,kindOf,touchesKind};
})();

// ---------- the creature's mesh (browser) ----------
// One mesh per creature, every vertex rewritten each frame from a walker through map(a,b,h) -> [x,y,z]
// (a,b: the walker's plane; h: height off the surface, away from the viewer for a clinger).
const latchModel = (() => {
  const SEG=12,SIDES=6,WS=5,WW=7,SA=6,SB=8;
  const LEGV=(SEG+1)*SIDES,WEBV=(WS+1)*(WW+1),SADV=(SA+1)*(SB+1);
  const NV=3*LEGV+3*WEBV+SADV;
  let index=null;
  function buildIndex(){
    const ix=[];
    for(let l=0;l<3;l++){const o=l*LEGV;for(let s=0;s<SEG;s++)for(let k=0;k<SIDES;k++){const a=o+s*SIDES+k,b=o+s*SIDES+(k+1)%SIDES,c=a+SIDES,d=b+SIDES;ix.push(a,c,b,b,c,d);}}
    for(let wb=0;wb<3;wb++){const o=3*LEGV+wb*WEBV;for(let s=0;s<WS;s++)for(let w=0;w<WW;w++){const a=o+s*(WW+1)+w,b=a+1,c=a+WW+1,d=c+1;ix.push(a,c,b,b,c,d);}}
    {const o=3*LEGV+3*WEBV;for(let i=0;i<SA;i++)for(let j=0;j<SB;j++){const a=o+i*(SB+1)+j,b=a+1,c=a+SB+1,d=c+1;ix.push(a,c,b,b,c,d);}}
    return ix;
  }
  const VERT=`attribute vec3 aInfo;varying vec3 vInfo;varying vec3 vN;varying vec3 vW;varying vec3 vV;
void main(){vInfo=aInfo;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const FRAG=`uniform float uSeed,uLayer,uTone,uScale;uniform vec3 uLight;varying vec3 vInfo;varying vec3 vN;varying vec3 vW;varying vec3 vV;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
 vec3 skin=vec3(.74,.71,.66),belly=vec3(.85,.81,.75),tipC=vec3(.11,.095,.1),veinC=vec3(.34,.42,.62),thin=vec3(.95,.86,.8);
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(vV);
 float kind=vInfo.x,n=vn(vW*uScale+uSeed);vec3 c;
 if(kind<.5){float t=vInfo.y;
  float vv=abs(vn(vec3(t*7.,vInfo.z*2.3,uSeed)+vW*uScale*.6)-.5),vein=(1.-smoothstep(.012,.05,vv))*(1.-smoothstep(.55,.8,t));
  float ring=.5+.5*sin(t*70.);
  c=mix(skin,belly,.25+.35*n)*(.93+.07*ring);c=mix(c,veinC,vein*.5);c=mix(c,tipC,smoothstep(.8,.95,t));
 }else if(kind<1.5){float s=vInfo.y,w=vInfo.z;
  float fan=abs(fract(w*4.+(vn(vec3(s*3.,w*3.,uSeed))-.5)*.9)-.5),fan2=abs(fract(w*9.+s*1.7+(vn(vec3(s*5.,w*6.,uSeed+3.))-.5))-.5);
  float vein=max((1.-smoothstep(.02,.075,fan))*(1.-smoothstep(.75,1.,s)),(1.-smoothstep(.015,.05,fan2))*smoothstep(.3,.6,s)*.6);
  c=mix(skin,thin,smoothstep(.15,.9,s)*.85);c=mix(c,veinC,vein*.8);c*=.92+.12*n;
 }else{float fold=smoothstep(.2,.0,abs(fract(atan(vN.y,vN.x)*.477+.5)-.5));c=belly*(.95+.14*n)*(1.-.18*fold);}
 float dif=max(dot(N,normalize(uLight)),0.),rim=pow(1.-abs(dot(N,V)),2.);
 vec3 col;
 if(uLayer>.5){
  // Seen from below, against the room's light: the body in its own shade with a lit rim; the webs glow
  // with the light coming through them, veins dark in them.
  col=c*(.56+.3*dif)+c*rim*.3;
  if(kind>.5&&kind<1.5)col=c*(.5+.4*vInfo.y)+vec3(.05,.025,.015);
 }else col=c*(.3+.75*dif)+c*rim*.12;
 gl_FragColor=vec4(col*uTone,1.);
}`;
  function material(o={}){
    return new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,side:THREE.DoubleSide,
      uniforms:{uSeed:{value:o.seed||0},uLayer:{value:o.layer?1:0},uTone:{value:o.tone??1},uScale:{value:o.scale??30},
        uLight:{value:new THREE.Vector3(...(o.light||[.3,1,.2]))}}});
  }
  // A new creature mesh. o: hubH, kneeH, r0 (leg radius at the hub), saddle (body radius), webEdge.
  function build(mat,o){
    if(!index)index=buildIndex();
    const g=new THREE.BufferGeometry();
    const pos=new Float32Array(NV*3),nor=new Float32Array(NV*3),info=new Float32Array(NV*3);
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
    g.setAttribute('aInfo',new THREE.BufferAttribute(info,3));g.setIndex(index);
    const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;
    // the legs' curves sampled for the webs: [leg][s] -> xyz
    const curve=[0,1,2].map(()=>new Float32Array((SEG+1)*3));
    const m={mesh,o,pos,nor,info,curve};
    return m;
  }
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
  // Poses m from walker w through map. feet(i) -> [a,b,h] overrides the walker's feet (flailing, lying on its back).
  // flip: lying on its back (the body below the feet).
  function pose(m,w,map,feet,o2={}){
    const o=m.o,R=latchRules,{pos,nor,info,curve}=m;
    const hubH=o2.hubH??o.hubH,kneeH=o2.kneeH??o.kneeH;
    const hub=map(w.x,w.y,hubH),up=norm(sub(map(w.x,w.y,hubH+.01),hub));
    let v=0;
    const put=(p,n,a,b,c)=>{pos[v*3]=p[0];pos[v*3+1]=p[1];pos[v*3+2]=p[2];nor[v*3]=n[0];nor[v*3+1]=n[1];nor[v*3+2]=n[2];info[v*3]=a;info[v*3+1]=b;info[v*3+2]=c;v++;};
    for(let i=0;i<3;i++){
      const f=feet?feet(i):R.foot(w,i);
      const tip=map(f[0],f[1],f[2]);
      const ma=w.x+(f[0]-w.x)*.4,mb=w.y+(f[1]-w.y)*.4;
      const la=Math.atan2(f[1]-w.y,f[0]-w.x)+Math.PI/2,cu=(o.curl||0)*Math.hypot(f[0]-w.x,f[1]-w.y);
      const knee=map(ma+Math.cos(la)*cu,mb+Math.sin(la)*cu,kneeH+f[2]*.7);
      // the leg leaves the body a little out from its middle
      const a0=w.th+i*2*Math.PI/3,start=map(w.x+Math.cos(a0)*o.saddle*.4/(o.unit||1),w.y+Math.sin(a0)*o.saddle*.4/(o.unit||1),hubH);
      let prevT=null;
      for(let s=0;s<=SEG;s++){
        const t=s/SEG,u=1-t;
        const P=add(add(mul(start,u*u),mul(knee,2*u*t)),mul(tip,t*t));
        const T=norm(add(mul(sub(knee,start),2*u),mul(sub(tip,knee),2*t)));
        curve[i][s*3]=P[0];curve[i][s*3+1]=P[1];curve[i][s*3+2]=P[2];
        let side=cross(T,up);if(Math.hypot(...side)<1e-4)side=prevT?cross(prevT,up):[1,0,0];side=norm(side);prevT=T;
        const n2=cross(side,T);
        const r=o.r0*Math.pow(1-t,.85)*(1+.25*Math.exp(-(((t-.42)/.12)**2)))+o.r0*.06;
        for(let k=0;k<SIDES;k++){
          const ph=k/SIDES*2*Math.PI,d=add(mul(side,Math.cos(ph)),mul(n2,Math.sin(ph)));
          put(add(P,mul(d,r)),d,0,t,k/SIDES+i);
        }
      }
    }
    // webs between each pair of legs, a U between them
    const L=(i,s)=>{const f=s*SEG,a=Math.min(SEG-1,Math.floor(f)),k=f-a,c=curve[i];return [c[a*3]+(c[a*3+3]-c[a*3])*k,c[a*3+1]+(c[a*3+4]-c[a*3+1])*k,c[a*3+2]+(c[a*3+5]-c[a*3+2])*k];};
    for(let wb=0;wb<3;wb++){
      const i=wb,j=(wb+1)%3,E=o.webEdge;
      const grid=[];
      for(let s=0;s<=WS;s++)for(let ww=0;ww<=WW;ww++){
        const wv=ww/WW,edge=E*(1-(o.webDip??.45)*Math.sin(Math.PI*wv)),sp=edge*s/WS;
        let P=add(mul(L(i,sp),1-wv),mul(L(j,sp),wv));
        P=sub(P,mul(up,o.r0*.6*Math.sin(Math.PI*wv)*(s/WS)));
        grid.push(P);
      }
      for(let s=0;s<=WS;s++)for(let ww=0;ww<=WW;ww++){
        const P=grid[s*(WW+1)+ww],Ps=grid[Math.min(WS,s+1)*(WW+1)+ww],Pm=grid[Math.max(0,s-1)*(WW+1)+ww],
          Qw=grid[s*(WW+1)+Math.min(WW,ww+1)],Qm=grid[s*(WW+1)+Math.max(0,ww-1)];
        let n=cross(sub(Ps,Pm),sub(Qw,Qm));if(Math.hypot(...n)<1e-9)n=up;n=norm(n);
        put(P,n,1,s/WS,ww/WW);
      }
    }
    // the saddle: a small flattened body where the legs meet
    {
      let side=norm(cross(up,[0,0,1]));if(Math.abs(dot(up,[0,0,1]))>.95)side=norm(cross(up,[1,0,0]));const fw=cross(side,up);
      const r=o.saddle,sq=o2.flat??.55;
      for(let a=0;a<=SA;a++){const th=a/SA*Math.PI,ct=Math.cos(th),st=Math.sin(th);
        for(let b=0;b<=SB;b++){const ph=b/SB*2*Math.PI;
          const d=add(add(mul(up,ct),mul(side,st*Math.cos(ph))),mul(fw,st*Math.sin(ph)));
          const P=add(hub,add(add(mul(up,ct*r*sq),mul(side,st*Math.cos(ph)*r)),mul(fw,st*Math.sin(ph)*r)));
          put(P,d,2,0,0);
        }}
    }
    const g=m.mesh.geometry;g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=g.attributes.aInfo.needsUpdate=true;
  }
  return {build,pose,material,NV};
})();


// How many are on you over all covers (a room's own, the one of your death): audio.js's eat hears one number.
const latchMeal=(()=>{let all=0;return ()=>{let mine=0;return n=>{all+=n-mine;return (mine=n,all);};};})();

// ---------- creatures on you: the near-camera cover (browser) ----------
// latchCover(o): any room can make a creature jump on: cover.jumpOn('small'|'big', src). It runs the clingers,
// the tickle (camera twitches, sounds), the shake-off (cover.look(dx) from the mouse, cover.space() for a Space
// press) and draws them into the game's 480x270 frame after the world and the hands (cover.render), each in its
// own pass, bottom first, so one is always wholly on top of another. o.onShed(src, kind): called as one lets
// go (the room drops it at the player's feet). o.big: false to make 'big' fall back to small.
// Small ones stand on a sphere RS m round the eye, bellies to the viewer; a big one (creature.js's flipper, its
// own model and flip walk) stands on a plane BIG.d m ahead, its metres scaled by BIG.k.
function latchCover(o={}){
  const R=latchRules,{sin,cos,hypot,min,max,PI,abs,atan,tan}=Math,rand=o.rand||Math.random;
  const RS=.36,BIG={d:.47,k:.75};
  const cam=new THREE.PerspectiveCamera(R.FOV,16/9,.01,8);
  const map=(u,v,h)=>{const r=RS+h,cv=cos(v);return [sin(u)*cv*r,sin(v)*r,-cos(u)*cv*r];};
  const CW={reach:1.1,stride:.14,swing:.11,lift:.05,speed:.42,turn:3,maxAir:1},CLIMB=.85;
  const canBig=o.big!==false&&typeof flipper!=='undefined'&&typeof buildPart==='function';
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio.latch)audio.latch[k](...a);};
  const meal=latchMeal(),eat=n=>{const all=meal(n);if(typeof audio!=='undefined'&&audio.eat)audio.eat(all);};
  const shadowGeo=new THREE.PlaneGeometry(1,1);
  const shadowMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:1}},
    vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float k;varying vec2 q;void main(){float d=length(q);gl_FragColor=vec4(.02,.012,.01,k*.62*(1.-smoothstep(.1,1.,d)));}'});
  let b=R.bounds(16/9),sh=R.shake(),shiv=R.shiver(),disturb=[0,0,0],peak=0,taps=0,sheds=0,latches=0,clock=0,lookAcc=0,arrivals=0,lastSound=-1,nextChitter=1;
  const list=[],pool={small:[],big:[]};
  // ---- the two bodies ----
  function make(kind){
    const scene=new THREE.Scene(),shd=new THREE.Mesh(shadowGeo,shadowMat());scene.add(shd);
    if(kind==='big'){
      const model=flipper.build(buildPart,{flash:{value:0},frost:{value:0}}),box=new THREE.Group();
      box.rotation.x=-PI/2;box.scale.setScalar(BIG.k);box.position.z=-BIG.d;box.add(model.group);scene.add(box);
      model.group.traverse(x=>{if(x.isMesh)x.frustumCulled=false;});
      // Seen from below the saddle reads as a ball at the centre; the owner's look has none: the legs and webs meet there.
      if(model.hub)model.hub.visible=false;
      return {kind,scene,shd,model,box};
    }
    if(o.small){const own=o.small({hubH:.05,kneeH:.12,r0:.034,webEdge:.84,webDip:.42,curl:.1});scene.add(own.mesh);return {kind,scene,shd,own};}// SMALL: another skin over the same pose (veteran-foes-look.js)
    const m=latchModel.build(latchModel.material({seed:rand()*100,layer:true,light:[.25,.5,1],scale:34,tone:.95}),
      {hubH:.05,kneeH:.12,r0:.034,saddle:.062,webEdge:.84,webDip:.42,curl:.1,unit:RS});
    scene.add(m.mesh);
    return {kind,scene,shd,m};
  }
  const grab=kind=>pool[kind].pop()||make(kind);
  // the big one's plane: local ground [x,z] (m) <-> view angles
  const bigX=()=>tan(b.U)*BIG.d/BIG.k,bigZ=()=>tan(b.V)*BIG.d/BIG.k;
  const bigUV=f=>[atan(f[0]*BIG.k/BIG.d),atan(f[1]*BIG.k/BIG.d)];
  const mean=feet=>[(feet[0][0]+feet[1][0]+feet[2][0])/3,(feet[0][1]+feet[1][1]+feet[2][1])/3];
  const shiftFeet=(w,dx,dz,grip=0)=>{for(const f of w.feet){f[0]+=dx*(1-grip);f[1]+=dz*(1-grip);}if(w.step){for(const q of [w.step.from,w.step.land,w.step.M,w.step.c0,w.step.c1]){q[0]+=dx;q[1]+=dz;}}};
  // ---- getting on ----
  function jumpOn(kind='small',src=null){
    if(kind==='big'&&!canBig)kind='small';
    const used=list.filter(c=>!c.off).map(c=>c.slot),slot=R.freeSlot(used),home=R.slot(slot<0?0:slot,b);
    const hm=[home[0]+(rand()-.5)*.1,home[1]+(rand()-.5)*.1],u0=hm[0]*.55+(rand()-.5)*.15;
    const body=grab(kind),c={kind,body,slot,home:hm,phase:'climb',t:0,until:0,grip:R.GRIP0,since:clock,order:++arrivals,src,off:false,vy:0,spin:0,next:.3,speed:1};
    if(kind==='big'){
      const X=bigX(),Z=bigZ(),x0=tan(u0)*BIG.d/BIG.k;
      c.w=flipper.walker([x0,-Z-flipper.STEP*1.6],PI,{rand,wait:.05,side:rand()<.5?1:-1});
      c.target=[tan(hm[0])*BIG.d/BIG.k*.5,tan(hm[1])*BIG.d/BIG.k*.5];
    }else{
      c.w=R.walker(u0,-b.V-CW.reach,PI/2+(rand()-.5)*.3,{...CW,speed:CLIMB,face:(rand()-.5)*1.2});
      R.nudge(c.w,0,0,.1);c.target=hm;
    }
    list.push(c);latches++;
    say('hop',side(u0));
    return c;
  }
  const side=u=>max(-1,min(1,u/b.U));
  const onYou=()=>list.reduce((n,c)=>n+!c.off,0);
  // Those that have come up onto your view: you see them.
  const seen=()=>list.reduce((n,c)=>n+(!c.off&&(c.phase!=='climb'||c.kind!=='big'&&c.w.y>-b.V)),0);
  function tap(u,v,m){
    taps++;
    const n=onYou();R.kick(shiv,R.tapImpulse(u,v,b,m*(.55+.45*rand())/(1+.12*n)));
    if(clock-lastSound>.05){lastSound=clock;say('tap',side(u),.6+.4*rand()*min(1.6,m));}
  }
  function shed(){
    const i=R.loosest(list);if(i<0)return null;
    const c=list[i];c.off=true;c.phase='off';c.t=0;c.vy=.15;c.spin=(rand()-.5)*4;sheds++;
    say('shed',side(c.kind==='big'?bigUV(mean(c.w.feet))[0]:c.w.x));
    if(o.onShed)o.onShed(c.src,c.kind);
    return c;
  }
  // All of them thrown off at once (the bubble), each outwards from the middle of the view. What becomes of them is the caller's.
  function throwOff(){
    let n=0;
    for(const c of list)if(!c.off){
      c.off=true;c.phase='off';c.t=0;c.vy=.15;c.spin=(rand()-.5)*9;sheds++;n++;
      if(c.kind!=='big'){const l=hypot(c.w.x,c.w.y)||1;c.out=[c.w.x/l*6.5,c.w.y/l*6.5];}
    }
    if(n)say('shed',0);return n;
  }
  // ---- one small clinger's step ----
  function stepSmall(c,dt,lookV,loose){
    const w=c.w,tp=[];
    if(c.phase==='off'){
      if(c.out){w.x+=c.out[0]*dt;w.y+=c.out[1]*dt;}else{c.vy-=3.4*dt;w.y+=c.vy*dt;w.x+=w.x*.4*dt;}
      w.th+=c.spin*dt;
      const feet=i=>{const a=w.th+i*2*PI/3,k=sin(clock*34+i*2.3);return [w.x+cos(a)*w.reach*(.75+.15*k),w.y+sin(a)*w.reach*(.75+.15*k),.03+.04*(1+k)];};
      c.pose=()=>placeSmall(c,feet);
      return w.y<-b.V-.95||c.t>(c.out?.4:R.SLIDE+.3);
    }
    if(abs(lookV)>.5)R.slip(w,-lookV*dt*.2*(.35+loose),0,.45*(1-.7*loose));
    if(loose>.05&&rand()<loose*9*dt)R.nudge(w,(rand()*3)|0,(rand()-.5)*.09,(rand()-.5)*.09);
    if(c.phase==='settle'){
      c.next-=dt;
      if(c.next<=0){c.next=.1+rand()*.4;R.nudge(w,(rand()*3)|0,(rand()-.5)*.07,(rand()-.5)*.07);}
      if(clock>c.until){c.phase='crawl';c.target=R.wander(c.home,b,rand);w.face=(rand()-.5)*1.4;}
    }
    R.walkStep(w,dt,c.target,tp);
    if((c.phase==='climb'||c.phase==='crawl')&&hypot(w.x-c.target[0],w.y-c.target[1])<.04){
      c.phase='settle';c.until=clock+.8+rand()*1.6;c.target=[w.x,w.y];w.speed=CW.speed;
    }
    if(c.phase!=='climb'){const q=R.clampIn([w.x,w.y],b);w.x=q[0];w.y=q[1];}
    for(const t of tp)tap(t.x,t.y,1);
    c.pose=()=>placeSmall(c,null);
    return false;
  }
  function placeSmall(c,feet){
    const w=c.w,B=c.body;
    if(B.own)B.own.pose(w,map,feet);else/* SMALL */ latchModel.pose(B.m,w,map,feet,{flat:.55});
    B.shd.position.set(...map(w.x,w.y,.16));B.shd.lookAt(0,0,0);
    const s=w.reach*RS*2.6;B.shd.scale.set(s,s,1);
  }
  // ---- one big clinger's step: its own flip walk on the plane ahead ----
  function stepBig(c,dt,lookV,loose){
    const w=c.w,X=bigX(),Z=bigZ(),h=mean(w.feet);
    if(c.phase==='off'){
      c.vy-=3.4*dt*BIG.d/BIG.k;shiftFeet(w,0,c.vy*dt);
      flipper.advance(w,dt*3,[(rand()-.5),-1]);
      c.pose=()=>placeBig(c);
      return mean(w.feet)[1]<-Z-flipper.REACH*1.6||c.t>R.SLIDE+.5;
    }
    // shaken: the feet slide across the view against the look and it scrabbles faster to hold on
    if(abs(lookV)>.5)shiftFeet(w,-lookV*dt*.2*(.35+loose)*BIG.d/BIG.k,0,.3*(1-.7*loose));
    const leg=w.step?w.step.leg:-1;
    let travel=null;
    if(c.phase!=='settle'){const dx=c.target[0]-h[0],dz=c.target[1]-h[1],d=hypot(dx,dz);
      if(d<flipper.STEP*.7){c.phase='settle';c.until=clock+.5+rand()*1.2;}else travel=[dx/d,dz/d];}
    else if(clock>c.until||loose>.3){
      // somewhere else on the view, at least a step and a half away
      c.phase='crawl';let t=null;
      for(let k=0;k<12&&!t;k++){const q=[(rand()*2-1)*X*.8,(rand()*2-1)*Z*.8];if(hypot(q[0]-h[0],q[1]-h[1])>flipper.STEP*1.5)t=q;}
      c.target=t||[-h[0],-h[1]];
    }
    const before=w.step?w.step.leg:-1;
    const landed=flipper.advance(w,dt*(1+1.5*loose),travel);
    if(landed&&before>=0){const f=w.feet[before],q=bigUV(f);tap(q[0],q[1],1.6);}
    // the body stays on the view (its feet may hang over the edges)
    const m=mean(w.feet),cx=max(-X,min(X,m[0])),cz=c.phase==='climb'?m[1]:max(-Z,min(Z,m[1]));
    if(cx!==m[0]||cz!==m[1])shiftFeet(w,cx-m[0],cz-m[1]);
    if(c.phase==='climb'&&m[1]>-Z*.3)c.phase='crawl';
    c.pose=()=>placeBig(c);
    return false;
  }
  function placeBig(c){
    const B=c.body,p=flipper.pose(c.w);
    B.model.place(p,()=>0,1);
    const g=mean(c.w.feet);
    B.shd.position.set(g[0]*BIG.k,g[1]*BIG.k,-BIG.d-flipper.LOW*BIG.k*2.2);B.shd.lookAt(0,0,0);
    const s=flipper.REACH*BIG.k*3.2;B.shd.scale.set(s,s,1);
  }
  // ---- each step ---- (silent: they are not heard eating)
  function update(dt,rdt=dt,silent=false){
    clock+=dt;
    if(R.shakeFeed(sh,lookAcc,rdt))shed();
    lookAcc=0;
    const lookV=sh.v*.00215,loose=R.loosen(sh);
    for(let i=list.length-1;i>=0;i--){
      const c=list[i];c.t+=dt;
      if(c.phase!=='climb'&&!c.off)c.grip=min(1,c.grip+R.GRIP_RATE*dt);
      if(c.kind==='big'?stepBig(c,dt,lookV,loose):stepSmall(c,dt,lookV,loose)){c.body.scene.visible=true;pool[c.kind].push(c.body);list.splice(i,1);}
    }
    const n=onYou();eat(silent?0:n);
    // The later rule (three on you: dead) stays off (latchRules.DEADLY is false).
    if(R.deadly(n)){/* the player would die here */}
    R.shiverStep(shiv,dt);
    const tr=R.tremor(clock,n);
    disturb=R.clampDisturb([shiv.a[0]+tr[0],shiv.a[1]+tr[1],shiv.a[2]+tr[2]]);
    peak=max(peak,hypot(...disturb)*180/PI);
    if(n&&clock>nextChitter){nextChitter=clock+.7+rand()*1.3/min(3,n);const c=list[(rand()*list.length)|0];say('chitter',side(c.kind==='big'?0:c.w.x),min(1,.4+n*.08));}
  }
  // A Space press (not a held repeat): a jolt; they slip down a little and scrabble; enough presses shed one.
  function space(){
    if(R.shakeTap(sh))shed();
    const loose=R.loosen(sh);
    for(const c of list)if(!c.off){
      if(c.kind==='big'){shiftFeet(c.w,(rand()-.5)*.1,-.18*(1+loose),.3);}
      else{R.slip(c.w,(rand()-.5)*.03,-.05*(1+loose),.35);R.nudge(c.w,(rand()*3)|0,(rand()-.5)*.08,-.05);}
    }
  }
  // Drawn bottom first, each after a depth clear (its shadow darkening what is under it), so the upper one
  // is always wholly on top.
  function passes(fn){
    for(const c of list)if(c.pose){c.pose();c.pose=null;}
    const slots=R.depthSlots(list.map(c=>c.order)),order=list.map((c,i)=>i).sort((a,b)=>slots[a]-slots[b]);
    for(const i of order)fn(list[i]);
  }
  function aim(camera){cam.fov=camera.fov;cam.aspect=camera.aspect;cam.updateProjectionMatrix();b=R.bounds(camera.aspect,camera.fov);}
  function render(renderer,camera){
    if(!list.length)return;
    aim(camera);renderer.autoClear=false;
    passes(c=>{renderer.clearDepth();renderer.render(c.body.scene,cam);});
    renderer.autoClear=true;
  }
  const view=camera=>{camera.rotation.x+=disturb[0];camera.rotation.y+=disturb[1];camera.rotation.z+=disturb[2];};
  // The share of the frame the clingers' bodies, legs and webs cover (shadows left out), read back.
  let rt=null;const white=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
  function coverage(renderer,camera){
    if(!list.length)return 0;
    const sz=new THREE.Vector2();renderer.getSize(sz);
    if(!rt||rt.width!==sz.x||rt.height!==sz.y){if(rt)rt.dispose();rt=new THREE.WebGLRenderTarget(sz.x,sz.y);}
    const prev=renderer.getRenderTarget(),cc=new THREE.Color();renderer.getClearColor(cc);const ca=renderer.getClearAlpha();
    aim(camera);renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,1);renderer.clear();renderer.autoClear=false;
    passes(c=>{c.body.shd.visible=false;c.body.scene.overrideMaterial=white;renderer.clearDepth();renderer.render(c.body.scene,cam);c.body.scene.overrideMaterial=null;c.body.shd.visible=true;});
    renderer.autoClear=true;
    const px=new Uint8Array(sz.x*sz.y*4);renderer.readRenderTargetPixels(rt,0,0,sz.x,sz.y,px);
    renderer.setRenderTarget(prev);renderer.setClearColor(cc,ca);
    let n=0;for(let i=0;i<px.length;i+=4)if(px[i]>127)n++;
    return n/(sz.x*sz.y);
  }
  function clear(){eat(0);for(const c of list)pool[c.kind].push(c.body);list.length=0;sh=R.shake();shiv=R.shiver();disturb=[0,0,0];peak=0;taps=sheds=latches=0;lookAcc=0;}
  return {jumpOn,update,space,throwOff,look:dx=>{lookAcc+=dx;},render,view,coverage,clear,quiet:()=>eat(0),list,onYou,seen,canBig,
    get shake(){return sh;},get disturb(){return disturb;},
    resetPeak(){peak=0;},
    stats:()=>({onYou:onYou(),big:list.filter(c=>c.kind==='big'&&!c.off).length,peakDeg:peak,disturbDeg:hypot(...disturb)*180/PI,taps,sheds,latches,shake:sh.value,lookV:sh.v,
      coverEst:R.coverage(list.filter(c=>!c.off&&c.kind==='small').map(c=>[c.w.x,c.w.y]),b),
      depth:R.depthSlots(list.map(c=>c.order)),
      nan:list.some(c=>c.kind==='big'?!c.w.feet.every(f=>isFinite(f[0]+f[1])):!isFinite(c.w.x+c.w.y))||!disturb.every(isFinite)})};
}
