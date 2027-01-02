// The stone giant (after thin.jpg) and his walk. Two parts: giantWalk (numbers only, also runs in Node: check.js) and giantModel (his rocks, needs THREE).
// For the game: stoneGiant({seed}) at the end of this file.
// He looks along +z, his left is +x, up is y. All sizes here are his own: he is 1000 high, one step takes 3 s. giantSized(10) makes that 10,000 m, and slower.

if(typeof module!=='undefined')globalThis.giantHand=require('./hand.js');   // HAND

// ==================== 1. the walk ====================
const giantWalk=(all=>Object.assign(all(),{source:all}))(()=>{   // (KEEP: source: its own text, for kept.js and the workers)
  const {sin,cos,sqrt,acos,floor,PI,min}=Math,D=PI/180,TAU=2*PI;
  // ---------- his sizes: each joint seen from the one before it ----------
  const SIZE={pelvis:565,hip:[68,-15,0],thigh:242,shin:236,ankle:72,heel:-46,ball:[92,-52],toe:66,waist:[0,46,-4],chest:[0,76,0],head:[0,196,12],shoulder:[144,142,-4],arm:174,fore:178};
  const THIN=.84;   // how thick his arms are (1: as at first, too big)
  const LEG=SIZE.pelvis+SIZE.hip[1];
  // ---------- the walk's knobs (lengths as parts of the leg) ----------
  const STEP=3,          // one step (s)
    LENGTH=.59*LEG,      // one step (m)
    LEAD=.310*LEG,       // how far before the hips a foot comes down
    STANCE=.634,         // part of a stride with the foot on the ground (a person: .61): both feet are down a moment longer
    TOES_UP=13.7*D,FLAT=.12,LIFT=.409,TOE_OFF=39.7*D,CLEAR=.028*LEG,   // a foot lands on its heel, lies flat, lifts its heel, leaves its toes; it swings only just clear
    RISE=[.9787,-.0104,-.0046,0,.0023].map(v=>v*LEG);   // how high the hips go, and how that changes in a step
  const STRIDE=2*STEP,GO=2*LENGTH/STRIDE;

  // ---------- small tools: a curve that leaves and arrives with a given speed and pull; turns as [x,y,z,w] ----------
  const quint=(a,b,T)=>{const h=b[0]-a[0],p=(20*h-(8*b[1]+12*a[1])*T-(3*a[2]-b[2])*T*T)/2,q=(-30*h+(14*b[1]+16*a[1])*T+(3*a[2]-2*b[2])*T*T)/2,r=(12*h-6*(b[1]+a[1])*T-(a[2]-b[2])*T*T)/2;
    return t=>{const u=t/T;return a[0]+a[1]*t+a[2]/2*t*t+u*u*u*(p+u*(q+u*r));};};
  const rates=(f,t,e=1e-4)=>{const a=f(t-e),b=f(t),c=f(t+e);return [b,(c-a)/(2*e),(c-2*b+a)/(e*e)];},smooth=u=>u<=0?0:u>=1?1:u*u*u*(10-15*u+6*u*u);
  const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  const rx=a=>[sin(a/2),0,0,cos(a/2)],ry=a=>[0,sin(a/2),0,cos(a/2)],rz=a=>[0,0,sin(a/2),cos(a/2)];
  const spin=(q,[x,y,z])=>{const [a,b,c,w]=q,u=2*(b*z-c*y),v=2*(c*x-a*z),t=2*(a*y-b*x);return [x+w*u+b*t-c*v,y+w*v+c*u-a*t,z+w*t+a*v-b*u];};
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mix=(a,k,b,l)=>a.map((v,i)=>v*k+b[i]*l),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);};
  // The turn whose x, y, z axes are these.
  const axes=(x,y,z)=>{const t=x[0]+y[1]+z[2];if(t>0){const s=2*sqrt(t+1);return [(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4];}
    if(x[0]>y[1]&&x[0]>z[2]){const s=2*sqrt(1+x[0]-y[1]-z[2]);return [s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s];}
    if(y[1]>z[2]){const s=2*sqrt(1+y[1]-x[0]-z[2]);return [(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s];}const s=2*sqrt(1+z[2]-x[0]-y[1]);return [(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s];};

  // ---------- one foot through one stride; k: 0 the heel touches .. 1 it touches again ----------
  // Back: [ankle ahead of the place where it stands flat, ankle's height, foot's pitch (heel up is +), toes' bend, how far its next place is].
  const at=(p,z,y)=>[z*cos(p)+y*sin(p),y*cos(p)-z*sin(p)],S=STANCE*STRIDE,F=FLAT*STRIDE,U=LIFT*STRIDE,W=STRIDE-S;
  const land=quint([-TOES_UP,TOES_UP*1.05/F,0],[0,0,0],F),lift=quint([0,0,0],[TOE_OFF,TOE_OFF*1.564/(S-U),0],S-U);
  const down=t=>{const p=t<F?land(t):t<U?0:lift(t-U);
    if(p<0){const [z,y]=at(p,SIZE.heel,-SIZE.ankle);return [SIZE.heel-z,-y,p,0];}      // round its heel
    const [z,y]=at(p,...SIZE.ball);return [SIZE.ball[0]-z,SIZE.ankle+SIZE.ball[1]-y,p,-p];};   // round its ball, the toes stay flat
  const from=[0,1,2,3].map(i=>rates(t=>down(t)[i],S-2e-4)),to=[0,1,2,3].map(i=>rates(t=>down(t)[i],2e-4));to[0][0]+=2*LENGTH;
  const swing=[0,1,2].map(i=>quint(from[i],to[i],W)),relax=quint(from[3],[0,0,0],W*.8);
  const foot=k=>{const t=k*STRIDE;if(t<=S)return [...down(t),0];const u=t-S,b=u/W;return [swing[0](u),swing[1](u)+CLEAR*64*(b*(1-b))**3,swing[2](u),b<.8?relax(u):0,smooth(b)*2*LENGTH];};

  // Where his way leads: [x, z, turn to his left] after s metres. Any smooth way will do; this one is straight.
  const straight=s=>[0,s,0];
  // How far he has come: evenly, only a little slower as a foot lands.
  // He keeps watch: [how far to his left, how far down (degrees), s to turn there, s he stops there]. All of it takes three strides, then again.
  const LOOP=3*STRIDE,WATCH=[[40,-2,1.9,1],[57,4,.9,1.1],[12,10,1.7,.9],[-38,0,1.9,1],[-58,3,1,1.2],[-20,-4,1.5,.8],[4,9,1.2,1.4]],ROUND=LOOP/WATCH.reduce((s,q)=>s+q[2]+q[3],0);
  function watch(t){
    let u=((t%LOOP)+LOOP)%LOOP/ROUND,i=0;while(i<WATCH.length-1&&u>=WATCH[i][2]+WATCH[i][3])u-=WATCH[i][2]+WATCH[i++][3];
    const a=WATCH[(i+WATCH.length-1)%WATCH.length],b=WATCH[i],k=smooth(u/b[2]);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
  }
  const gone=t=>GO*(t-.045*STEP/TAU*sin(TAU*(t/STEP-.06)));

  // ---------- all joints at the time t: {s: metres walked, at: {part: [its joint x, y, z, its turn x, y, z, w]}, knee, reach}, seen from the spot of his way under him ----------
  const PARTS=['pelvis','waist','chest','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','toesL','thighR','shinR','footR','toesR',
    ...giantHand.PARTS.flatMap(n=>[n+'L',n+'R'])];   // HAND
  function pose(t,way=straight,trunk){
    const s=gone(t),here=way(s),cs=cos(here[2]),sn=sin(here[2]),w=TAU*t/STRIDE,at={},knee={},reach={},put=(n,p,q)=>{at[n]=[...p,...q];return [p,q];};   // w: 0 as the left heel touches
    const hang=(n,[p,q],o,r)=>put(n,add(p,spin(q,o)),mul(q,r));
    // The hips: over the standing leg, a little lower on the free side, turned with the leg in front.
    const high=RISE[0]+RISE[1]*cos(2*w)+RISE[2]*sin(2*w)+RISE[3]*cos(4*w)+RISE[4]*sin(4*w)-SIZE.hip[1],turn=-4.5*D*cos(w-.1),drop=2.5*D*sin(w+.35);
    const hips=put('pelvis',[17*sin(w-.43),high,0],mul(ry(turn),rz(drop)));
    // The trunk undoes the hips' tilt and turns against them; the head looks around.
    const twist=3.5*D*cos(w-.3),waist=hang('waist',hips,SIZE.waist,mul(rz(-drop*.6),ry((twist-turn)*.5)));
    const chest=put('chest',add(waist[0],spin(waist[1],SIZE.chest)),mul(ry(twist),mul(rz(drop*.15),rx(2*D))));
    if(trunk)return {s,at};/* LIGHT: core.js asks six times a picture where hips and chest are, not for hands and feet */const see=watch(t);put('head',add(chest[0],spin(chest[1],SIZE.head)),mul(ry(twist*.1+see[0]*D),rx((3+see[1])*D)));
    for(const [L,m] of [['L',1],['R',-1]]){
      // The arms swing against the legs like loose ropes of stone: the shoulder leads, the elbow bends as the arm comes forward and is almost straight behind him, the hand trails.
      // Each joint later than the one above it; the jolt of a landing foot (2w) runs down them; the two arms are not quite alike. Back is +.
      const u=w-.38-(m<0?.07:0),big=m<0?.92:1,go=lag=>cos(u-lag)*m*big,jolt=lag=>cos(2*w-1-lag),bent=6+18*((1-go(.55))/2)**1.25;
      const arm=put('arm'+L,add(chest[0],spin(chest[1],[SIZE.shoulder[0]*m,SIZE.shoulder[1],SIZE.shoulder[2]])),mul(ry(twist*.5),mul(rz((16.5+2.5*go(.1))*D*m),rx((13.5*go(0)+1.5+.5*jolt(.3))*D))));
      const fore=hang('fore'+L,arm,[0,-SIZE.arm,0],mul(rz(-6*D*m),mul(ry(5*go(.5)*m*D),rx((-bent-1.2*jolt(.9))*D))));const hand=hang('hand'+L,fore,[0,-SIZE.fore,0],mul(mul(rz(-4*D*m),rx((-3+8*sin(u-.75)*m*big+1.5*jolt(1.5))*D)),giantHand.turn(m)));   // HAND
      for(const n of giantHand.PARTS)hang(n+L,hand,giantHand.root(n,m),giantHand.flex(n,m,w));   // HAND
      // The legs: the ground holds the foot, the knee follows.
      const c=t/STRIDE+(m>0?0:.5),n=floor(c),f=foot(c-n),far=way((n-(m>0?0:.5))*2*LENGTH+LEAD+f[4]),ex=far[0]-here[0],ez=far[1]-here[1],px=ex*cs-ez*sn,pz=ex*sn+ez*cs,yaw=far[2]-here[2],q=ry(yaw);
      const ankle=add([px,0,pz],spin(q,[SIZE.hip[0]*m,f[1],f[0]-f[4]])),hip=add(hips[0],spin(hips[1],[SIZE.hip[0]*m,SIZE.hip[1],SIZE.hip[2]])),d=mix(ankle,1,hip,-1),l=Math.hypot(...d);
      const A=SIZE.thigh,B=SIZE.shin,r=min(l,(A+B)*.99999),a=acos((A*A+r*r-B*B)/(2*A*r)),k=PI-acos((A*A+B*B-r*r)/(2*A*B));
      const x=unit(cross(spin(ry(yaw*.5+turn*.3+3*D*m),[0,0,1]),d)),dn=unit(d),fw=cross(dn,x),up=mix(dn,-cos(a),fw,-sin(a)),low=mix(dn,-cos(k-a),fw,sin(k-a));
      put('thigh'+L,hip,axes(x,up,cross(x,up)));put('shin'+L,mix(hip,1,up,-A),axes(x,low,cross(x,low)));
      hang('toes'+L,put('foot'+L,ankle,mul(q,rx(f[2]))),[0,SIZE.ball[1],SIZE.ball[0]],rx(f[3]));knee[L]=k;reach[L]=l/(A+B);
    }
    return {s,at,knee,reach};
  }
  return {pose,watch,THIN,LOOP,straight,gone,foot,spin,SIZE,LEG,PARTS,STEP,LENGTH,LEAD,STANCE,STRIDE,FLAT,LIFT,GO};
});

// The same walk for a giant of another size: metres and seconds. Something bigger moves slower: ten times bigger, one step takes a good twice as long.
// pose(t, way): as giantWalk.pose, but s and way are in metres (the joints stay in his own sizes: his group is scaled).
const giantSized=(size=1,step=giantWalk.STEP*Math.cbrt(size))=>{const W=giantWalk,slow=W.STEP/step;
  return {size,slow,STEP:step,STRIDE:2*step,LENGTH:W.LENGTH*size,LEAD:W.LEAD*size,LEG:W.LEG*size,HEIGHT:1000*size,GO:W.LENGTH*size/step,FLAT:W.FLAT,
    pose:(t,way)=>{const p=W.pose(t*slow,way&&(s=>{const [x,z,a]=way(s*size);return [x/size,z/size,a];}));p.s*=size;return p;}};};

const giantNight0='const float night=0.;const vec3 day=vec3(1.);vec3 nightLamps(vec3 p,vec3 n){return vec3(0.);}vec3 nightGlow(vec3 p,vec3 n){return vec3(0.);}\n#define NONIGHT\n';   // NIGHT: for a world of its own without night.js: always day

// ==================== 2. the model ====================
// His shapes: one table, each part seen from its own joint. Change him here; the walk and the code below do not care.
//   tube: slabs fitted around a stretch of limb that runs 'down', 'up' or 'ahead'; ring: [where, middle sideways, middle to the front (or up), half width, half depth (or height), corners 2 round .. 4 square]; even: smooth, one stone;
//         rows: [where, how many slabs, how far round the first one is]. rock: one worn boulder: middle, half sizes, corners, how many faces (block: a squarer one). sole: everything below it is cut flat.
const giantShapes=(Z,m)=>{   // m: 1 his left side, -1 his right
  const N=giantWalk.THIN,thin=l=>l.map(o=>o.tube?{...o,ring:o.ring.map(([y,x,z,a,b,n])=>[y,x*N,z*N,a*N,b*N,n])}:{...o,rock:[o.rock[0]*N,o.rock[1],o.rock[2]*N],half:[o.half[0]*N,o.half[1]*(1+N)/2,o.half[2]*N]});
  const T=Z.thigh,S=Z.shin,A=Z.arm,F=Z.fore,sole=-Z.ankle,flat=-Z.ankle-Z.ball[1],both=f=>[f(1),f(-1)];
  return {
    pelvis:[{tube:'up',ring:[[-84,0,2,60,52,2.6],[-56,0,0,90,64,2.8],[-12,0,0,103,74,3],[30,0,0,99,70,3],[62,0,0,84,60,2.8]],rows:[[-60,6,30],[2,7,0],[46,7,26]]}],
    waist:[{tube:'up',ring:[[-18,0,0,80,57,2.8],[36,0,0,74,54,2.8],[106,0,0,86,60,2.8]],rows:[[12,7,8],[66,7,32]]}],
    chest:[{tube:'up',ring:[[-30,0,0,86,62,2.8],[24,0,0,102,74,3],[84,0,0,118,82,3],[134,0,-2,122,80,3],[170,0,-6,98,62,2.7],[202,0,-6,50,42,2.5]],rows:[[-2,7,12],[52,7,38],[112,5,-32],[172,6,30]]},
      {tube:'up',ring:[[160,0,-2,56,50,2.6],[192,0,4,41,41,2.6],[228,0,12,33,35,2.6]],rows:[[200,7,20]]},...both(k=>({rock:[k*60,182,-12],half:[42,21,34],corner:2.5,faces:14})),...both(k=>({rock:[k*98,158,-8],half:[48,25,42],corner:2.6,faces:16}))],
    head:[{tube:'up',ring:[[-4,0,9,27,31,2.7],[14,0,6,35,42,2.9],[44,0,2,40,48,3],[80,0,-1,42,50,3],[102,0,-3,38,44,2.7],[113,0,-4,31,35,2.4],[119,0,-4,21,24,2.2],[122,0,-4,11,13,2]],rows:[[58,1,0]],rough:.7,worn:1.5,even:1,chips:0}],
    arm:thin([{rock:[-5*m,-6,0],half:[44,42,49],corner:2.5,faces:18},{rock:[7*m,-40,3],half:[37,42,45],corner:3,faces:16},{tube:'down',ring:[[26,0,0,42,48,2.8],[A*.5,1*m,0,42,48,2.8],[A*.85,0,0,39,44,2.8],[A+8,0,0,38,42,2.8]],rows:[[A*.42,5,20],[A*.84,5,60]]}]),
    fore:thin([{rock:[0,0,-2],half:[37,38,41],corner:2.5,faces:16},{tube:'down',ring:[[8,0,0,39,43,2.8],[F*.3,3*m,-1,47,51,3],[F*.65,1*m,0,42,45,3],[F-8,0,0,23,30,3]],rows:[[F*.28,6,45],[F*.72,5,10]]}]),   // HAND: the end of the arm was 33, 37
    ...giantHand.shapes(m),   // HAND
    thigh:[{rock:[0,4,0],half:[56,54,60],corner:2.5,faces:18},{tube:'down',ring:[[-14,2*m,0,56,62,2.8],[T*.3,3*m,2,60,66,3],[T*.7,0,1,52,56,3],[T-6,0,0,47,51,3]],rows:[[T*.16,6,0],[T*.50,6,28],[T*.84,6,5]]}],
    shin:[{rock:[0,0,6],half:[46,48,50],corner:2.6,faces:18},{rock:[0,6,40],half:[32,40,24],corner:3.2,faces:16},{tube:'down',ring:[[16,0,0,49,51,3],[S*.34,1*m,-5,58,62,3],[S*.72,0,-1,53,56,3],[S-2,0,2,59,64,3]],rows:[[S*.20,7,30],[S*.52,7,0],[S*.84,7,28]]}],
    foot:[{rock:[0,-2,0],half:[53,44,55],corner:2.5,faces:16},{sole,tube:'ahead',ring:[[-70,0,-38,42,26,2.8],[-56,0,-37,49,34,2.8],[-34,0,-34,55,52,3],[16,0,-28,58,58,2.8],[60,0,-42,61,42,2.8],[100,0,-52,62,29,2.8]],rows:[[-44,5,45],[2,6,0],[58,7,26]]}],
    toes:[[-43,19,66],[-14,13,62],[10,12,56],[32,11,49],[51,10.5,40]].flatMap(([x,w,l],i)=>[{block:1,sole:flat,rock:[x*m,flat+w*.95,l*.26-6],half:[w,w*1.25,l*.42]},{block:1,sole:flat,rock:[x*1.04*m,flat+w*.75,l-w*.95],half:[w*1.02,w*1.05,w*1.15]}]),
  };
};
// What hangs from him: part, from where, how long, how wide, 1: a vine, 0: a thin fall of water.
const giantHangs=[['chest',[66,120,86],300,8,0],['foreL',[46,-70,30],190,6,0],['shinR',[-34,-30,70],210,6,0],
  ...[['armL',[34,-60,46],70],['armL',[-10,-84,50],46],['armR',[-40,-70,40],64],['armR',[-20,-54,-52],80],['foreL',[48,-88,-20],70],['foreL',[38,-60,-44],52],['foreR',[-48,-64,24],78],['foreR',[-30,-90,-46],58],['pelvis',[104,8,30],76],['pelvis',[96,14,-50],64],['pelvis',[-104,4,34],82],['pelvis',[-60,20,72],56],['pelvis',[30,14,-76],70],
    ['chest',[108,70,52],74],['chest',[-112,64,48],88],['chest',[-80,40,78],50],['chest',[60,80,-80],84],['chest',[-70,90,-82],66],['thighL',[56,-90,36],60],['thighR',[-58,-80,30],66],['shinL',[52,-70,44],58],['shinL',[-20,-60,64],44],['shinR',[-56,-76,30],70],['shinR',[10,-70,-66],60],['footL',[54,-4,30],34],['footR',[-55,-6,24],36]].map(([p,o,l])=>[p,o,l,4,1])];

// Grain: soft lumps in a cube of 64 x 64 x 64 with their slopes (rgb) and height (a, 0..1), without an edge; all patterns on him are made of it.
let giantGrained=null;   // (KEEP: its numbers, worked out once: many a thing asks for a texture of its own)
const giantGrains=THREE=>{if(giantGrained)return giantGrained;
  const N=64,C=16,{floor}=Math,half=THREE.DataUtils.toHalfFloat,d=giantGrained=new Uint16Array(N*N*N*4);let k=7,o=0;const h=new Float32Array(C*C*C).map(()=>{k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;});
  const H=(x,y,z)=>h[(z&15)*256+(y&15)*16+(x&15)],f=t=>t*t*t*(t*(t*6-15)+10),g=t=>30*t*t*(t*(t-2)+1),l=(p,q,t)=>p+(q-p)*t;
  for(let c=0;c<N;c++)for(let b=0;b<N;b++)for(let a=0;a<N;a++){const s=C/N,x=(a+.5)*s,y=(b+.5)*s,z=(c+.5)*s,X=floor(x),Y=floor(y),Z=floor(z),u=x-X,v=y-Y,w=z-Z,n=[0,1,2,3,4,5,6,7].map(q=>H(X+(q&1),Y+(q>>1&1),Z+(q>>2))),e=(p,q,r)=>l(l(l(n[0],n[1],p),l(n[2],n[3],p),q),l(l(n[4],n[5],p),l(n[6],n[7],p),q),r),A=f(u),B=f(v),G=f(w);
    d[o++]=half((e(1,B,G)-e(0,B,G))*g(u));d[o++]=half((e(A,1,G)-e(A,0,G))*g(v));d[o++]=half((e(A,B,1)-e(A,B,0))*g(w));d[o++]=half(e(A,B,G));}
  return d;};
const giantGrain=THREE=>{
  const N=64,t=new THREE.Data3DTexture(giantGrains(THREE),N,N,N);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=4;t.needsUpdate=true;return t;
};

// The big one has no vines to be seen, only falls, thin as hairs, from ledges all over him.
const giantFalls=[['chest',[106,120,58],330,3.2],['chest',[62,128,82],70,2],['armL',[34,-60,48],250,2.2],['shinR',[-34,-30,72],190,2.6],['shinL',[34,-70,70],150,1.8],['thighL',[56,-90,40],240,2],['pelvis',[-101,-14,32],290,2.2],['pelvis',[58,-12,74],240,1.7],['armR',[-40,-70,42],280,2],['chest',[-88,132,74],72,2],['footL',[50,-2,40],62,1.8],['footR',[-52,-4,30],60,1.6],['thighR',[-50,-120,46],220,1.6]].map(([p,o,l,w])=>[p,/arm|fore/.test(p)?[o[0]*giantWalk.THIN,o[1],o[2]*giantWalk.THIN]:o,l,w,0]);

// look: {uniforms, glsl}: the light and air of the world he stands in (grain, sunlight, air, show: see giantLook and scene.js).
// size: 1: 1000 m high. Bigger: the same rocks, with cracks, ledges, gullies and trees that stay as big as real ones.
// KEEP: his rocks by themselves: numbers only, no THREE, so that a worker can make them (kept.js). bare: his old head is left out (head.js makes one). -> {pos, nor, info, idx, wishes: for giantPlants, rest: where each joint is, seed: how far his chance has come}
const giantStones=(first=20261,size=1,bare=typeof giantHead!=='undefined')=>{const BIG=size>2,CORE=typeof giantGap!=='undefined';
  const {sin,cos,PI,abs,max,min,exp,log,floor,sign,hypot,round}=Math,W=giantWalk,Z=W.SIZE,PARTS=W.PARTS;
  let seed=first;const rnd=(a=0,b=1)=>{seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0;let t=Math.imul(seed^seed>>>13,3266489917);return a+(b-a)*(((t^t>>>16)>>>0)/4294967296);};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a);return a.map(v=>v/l);},plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  // Soft lumps in space, 0..1.
  const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
  const lump=(x,y,z)=>{const X=floor(x),Y=floor(y),Q=floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Q),l=(a,b,k)=>a+(b-a)*k,h=(i,j,k)=>hash(X+i,Y+j,Q+k);
    return l(l(l(h(0,0,0),h(1,0,0),u),l(h(0,1,0),h(1,1,0),u),v),l(l(h(0,0,1),h(1,0,1),u),l(h(0,1,1),h(1,1,1),u),v),w);};
  // Where each joint is as he stands still (only for the pattern of the rock and for the shade of one part on another).
  const rest={};{const j=(n,p,o)=>rest[n]=plus(rest[p]||[0,Z.pelvis,0],o);rest.pelvis=[0,Z.pelvis,0];j('waist','pelvis',Z.waist);j('chest','waist',Z.chest);j('head','chest',Z.head);
    for(const [L,m] of [['L',1],['R',-1]]){j('arm'+L,'chest',[Z.shoulder[0]*m,...Z.shoulder.slice(1)]);j('fore'+L,'arm'+L,[0,-Z.arm,0]);j('hand'+L,'fore'+L,[0,-Z.fore,0]);for(const n of giantHand.PARTS)j(n+L,'hand'+L,giantHand.root(n,m));/* HAND */j('thigh'+L,'pelvis',[Z.hip[0]*m,...Z.hip.slice(1)]);j('shin'+L,'thigh'+L,[0,-Z.thigh,0]);j('foot'+L,'shin'+L,[0,-Z.shin,0]);j('toes'+L,'foot'+L,[0,Z.ball[1],Z.ball[0]]);}}
  const balls=PARTS.filter(n=>!giantHand.of[n])/* HAND */.flatMap(n=>{const p=rest[n],r=/arm|fore|hand/.test(n)?46:/pelvis|waist|chest/.test(n)?88:58,k=/thigh|shin/.test(n)?-Z.thigh:/arm|fore/.test(n)?-Z.arm:/hand/.test(n)?-90:/chest/.test(n)?190:0;return [0,.33,.66].map(f=>({n,r,p:[p[0],p[1]+k*f,p[2]]})).concat(/pelvis|waist|chest/.test(n)?[-50,50].map(x=>({n,r:80,p:[x,p[1]+20,p[2]]})):[]);});

  let pos=[],nor=[],info=[],idx=[];   // info: which joint, how open (0 deep in a crack .. 1), its slab's own tone, how much sky it sees
  // ---------- one stone: what is left of space behind these planes [normal, distance, 1: weathered outside], its edges worn round ----------
  function cut(faces,n,d){const rim=[],next=[];for(const f of faces){const g=[];for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],p=dot(n,a)-d,q=dot(n,b)-d;if(p<=0)g.push(a);if(p<0&&q>0||p>0&&q<0){const c=plus(a,plus(b,a,-1),p/(p-q));g.push(c);rim.push(c);}}if(g.length>2)next.push(g);}
    if(rim.length>2){const c=rim.reduce((s,p)=>plus(s,p),[0,0,0]).map(v=>v/rim.length),u=unit(plus(rim[0],c,-1)),v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],ang=p=>{const q=plus(p,c,-1);return Math.atan2(dot(q,v),dot(q,u));};
      const s=rim.map(p=>[ang(p),p]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]),r=s.filter((p,i)=>hypot(...plus(p,s[(i+1)%s.length],-1))>1e-3);if(r.length>2)next.push(r);}return next;}
  // KEEP: one stone at a time in rows of numbers, used again for the next (each point was a list of its own, each side had a word for its name: two thirds of the work). The same sums in the same order.
  // P: its points, deep: how deep each lies; Q: where wear takes it, N: which way it looks, used: its number in him; from, to -> at: the middle of each side (had: in which turn it was put there); todo, long: the triangles still to be halved and their sides; done: those short enough.
  const grind=(()=>{let room=0,turn=0,mask=0,top=0,sp=0,n=0,P=new Float64Array(0),deep=new Float64Array(0),Q,N,used,had=null,from,to,at,todo=new Int32Array(3072),long=new Float64Array(3072),done=new Int32Array(12288),O=new Float64Array(0);const key=new Map(),others={};
    const spot=(a,b)=>{const k=(Math.imul(a,0x9E3779B1)^Math.imul(b,0x85EBCA6B))>>>0;return (k^k>>>15)&mask;};
    const more=()=>{room=room*2||8192;const p=new Float64Array(room*3),d=new Float64Array(room);p.set(P);d.set(deep);P=p;deep=d;Q=new Float64Array(room*3);N=new Float64Array(room*3);used=new Int32Array(room);const m=room*4,h=had,f=from,t=to,e=at;mask=m-1;had=new Int32Array(m);from=new Int32Array(m);to=new Int32Array(m);at=new Int32Array(m);
      if(h)for(let i=0;i<h.length;i++)if(h[i]===turn){let k=spot(f[i],t[i]);while(had[k]===turn)k=k+1&mask;had[k]=turn;from[k]=f[i];to[k]=t[i];at[k]=e[i];}};more();
    const depth=(x,y,z)=>{let k=-1e9;for(let q=0;q<O.length;q+=4){const e=O[q]*x+O[q+1]*y+O[q+2]*z-O[q+3];if(e>k)k=e;}return -k;};
    const put=(x,y,z)=>{if(top===room)more();const o=top*3;P[o]=x;P[o+1]=y;P[o+2]=z;deep[top]=depth(x,y,z);return top++;},pt=p=>{const k=p.map(v=>round(v*20)).join();let i=key.get(k);if(i===undefined)key.set(k,i=put(p[0],p[1],p[2]));return i;};
    const len=(a,b)=>{const A=a*3,B=b*3;return hypot(P[A]-P[B],P[A+1]-P[B+1],P[A+2]-P[B+2]);};
    const mid=(a,b)=>{if(top===room)more();/* (room first: it lays the sides out anew) */if(a>b){const c=a;a=b;b=c;}let k=spot(a,b);while(had[k]===turn){if(from[k]===a&&to[k]===b)return at[k];k=k+1&mask;}had[k]=turn;from[k]=a;to[k]=b;const A=a*3,B=b*3;return at[k]=put((P[A]+P[B])/2,(P[A+1]+P[B+1])/2,(P[A+2]+P[B+2])/2);};
    const push=(a,b,c,x,y,z)=>{if(sp===todo.length){const t=new Int32Array(sp*2),l=new Float64Array(sp*2);t.set(todo);l.set(long);todo=t;long=l;}todo[sp]=a;todo[sp+1]=b;todo[sp+2]=c;long[sp]=x;long[sp+1]=y;long[sp+2]=z;sp+=3;};
    // Long edges halved until all are short.
    const halve=fine=>{while(sp){sp-=3;const a=todo[sp],b=todo[sp+1],c=todo[sp+2],x=long[sp],y=long[sp+1],z=long[sp+2],l=max(x,y,z);if(deep[a]>46&&deep[b]>46&&deep[c]>46)continue;   // too deep in him to be seen
      if(l<=fine){if(n+3>done.length){const d=new Int32Array(done.length*2);d.set(done);done=d;}done[n++]=a;done[n++]=b;done[n++]=c;}
      else if(l===x){const m=mid(a,b),s=len(m,c);push(a,m,c,len(a,m),s,z);push(m,b,c,len(m,b),y,s);}else if(l===y){const m=mid(b,c),s=len(a,m);push(a,b,m,x,len(b,m),s);push(a,m,c,s,len(m,c),z);}else{const m=mid(c,a),s=len(b,m);push(a,b,m,x,s,len(m,a));push(m,b,c,s,y,len(c,m));}}};
    // Wear: every point sinks to where the planes, melted together, are; then lumps, chips and flat layers.
    const wear=(F,k,ax,ay,az,own,rough)=>{for(let i=0,end=top*3;i<end;i+=3){let x=P[i],y=P[i+1],z=P[i+2],gx=0,gy=0,gz=0;for(let t=0;t<3;t++){let s=0;gx=gy=gz=0;for(let o=0;o<F.length;o+=4){const e=(F[o]*x+F[o+1]*y+F[o+2]*z-F[o+3])*k;if(e<-30)continue;const v=exp(e<40?e:40);s+=v;gx+=F[o]*v;gy+=F[o+1]*v;gz+=F[o+2]*v;}gx/=s;gy/=s;gz/=s;const f=-log(s)/k/max(gx*gx+gy*gy+gz*gz,.25);x+=gx*f;y+=gy*f;z+=gz*f;}
      const X=x+ax,Y=y+ay,Zz=z+az,b=lump(X/46+own,Y/46,Zz/46)-.5,c=lump(X/17,Y/17+own,Zz/17)-.5,h=(Y+14*lump(X/60,Y/90,Zz/60+own))/17,s=h-floor(h),step=(s<.82?s/.82:(1-s)/.18)-.5,f=rough*(4.6*b+1.5*c+1.1*step)/(hypot(gx,gy,gz)||1);
      Q[i]=x+gx*f;Q[i+1]=y+gy*f;Q[i+2]=z+gz*f;}};
    const look=()=>{N.fill(0,0,top*3);for(let t=0;t<n;t+=3){const a=done[t]*3,b=done[t+1]*3,c=done[t+2]*3,x=Q[a],y=Q[a+1],z=Q[a+2],ux=Q[b]-x,uy=Q[b+1]-y,uz=Q[b+2]-z,vx=Q[c]-x,vy=Q[c+1]-y,vz=Q[c+2]-z,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;N[a]+=nx;N[a+1]+=ny;N[a+2]+=nz;N[b]+=nx;N[b+1]+=ny;N[b+2]+=nz;N[c]+=nx;N[c+1]+=ny;N[c+2]+=nz;}};
    const sky=(x,y,z,nx,ny,nz,B)=>{let sky=.5+.5*max(-.6,ny)*.7+.15;for(let q=0;q<B.length;q+=4){const X=B[q]-x,Y=B[q+1]-y,Z=B[q+2]-z,r=B[q+3],l=max(Math.sqrt(X*X+Y*Y+Z*Z),r*.8);sky*=1-.75*max(0,(X*nx+Y*ny+Z*nz)/l+.12)*min(1,(r/l)**2);}return max(.12,min(1,sky));};
    const into=(pos,nor,info,idx,bone,tone,ax,ay,az,B)=>{let next=pos.length/3;used.fill(-1,0,top);for(let t=0;t<n;t++){const i=done[t];let j=used[i];if(j<0){used[i]=j=next++;const o=i*3,x=Q[o],y=Q[o+1],z=Q[o+2];let nx=N[o]+1e-9,ny=N[o+1]+1e-9*2,nz=N[o+2]+1e-9*3;const l=hypot(nx,ny,nz);nx/=l;ny/=l;nz/=l;pos.push(x,y,z);nor.push(nx,ny,nz);
      info.push(bone,1-min(1,max(0,(depth(x,y,z)-2)/26)),tone,sky(x+ax,y+ay,z+az,nx,ny,nz,B));}idx.push(j);}};
    return (part,planes,faces,fine,worn,rough)=>{top=sp=n=0;turn++;key.clear();O=new Float64Array(planes.filter(p=>p[2]).flatMap(([v,d])=>[v[0],v[1],v[2],d]));
      for(const f of faces){const g=f.map(pt),c=pt(f.reduce((s,p)=>plus(s,p),[0,0,0]).map(v=>v/f.length));for(let i=0;i<g.length;i++){const a=g[i],b=g[(i+1)%g.length];if(a!==b&&a!==c&&b!==c)push(c,a,b,len(c,a),len(a,b),len(b,c));}}   // points shared by neighbours
      halve(fine);const [x,y,z]=rest[part],own=rnd(0,900);wear(new Float64Array(planes.flatMap(([v,d])=>[v[0],v[1],v[2],d])),1/worn,x,y,z,own,rough);look();
      into(pos,nor,info,idx,PARTS.indexOf(part),part==='head'?.55:rnd(),x,y,z,others[part]=others[part]||new Float64Array(balls.filter(b=>b.n!==(giantHand.of[part]||part)/* HAND */).flatMap(b=>[...b.p,b.r])));};})();   // LIGHT: others: as numbers in a row, four times as quick
  let idle=false;/* KEEP: this part is thrown away (the old head): only its chance is drawn */
  function stone(part,planes,middle,{fine=6,worn=1.1,rough=1,chips=3}={}){
    if(typeof giantLight!=='undefined')giantLight.tick();/* LIGHT */let faces=[];{const B=400,c=[0,1,2,3,4,5,6,7].map(i=>plus(middle,[i&1?B:-B,i&2?B:-B,i&4?B:-B]));faces=[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]].map(f=>f.map(i=>c[i]));}
    for(const [n,d] of planes){faces=cut(faces,n,d);if(!faces.length)return;}
    // Some corners have broken off.
    const skin=planes.filter(p=>p[2]),edge=[...new Set(faces.flat())].filter(p=>skin.some(([n,d])=>dot(n,p)>d-1)),wide=max(...edge.map(p=>hypot(...plus(p,middle,-1))),1);
    for(let i=0;i<chips&&edge.length;i++){const p=edge[floor(rnd(0,edge.length))],n=unit(plus(plus(p,middle,-1),[rnd(-1,1),rnd(-1,1),rnd(-1,1)],wide*.35)),d=dot(n,p)-wide*rnd(.03,.10);if(dot(n,middle)>d-wide*.2)continue;const f=cut(faces,n,d);if(f.length>3){faces=f;planes=[...planes,[n,d,0]];}}
    if(idle)rnd(0,900);else grind(part,planes,faces,fine,worn,rough);
  }
  // ---------- a stretch of limb: slabs fitted to each other, each cut from the middle between it and its neighbours ----------
  const DIR={up:[[0,1,0],[1,0,0],[0,0,1]],down:[[0,-1,0],[1,0,0],[0,0,1]],ahead:[[0,0,1],[1,0,0],[0,1,0]]};
  function tube(part,o){
    const [A,U,V]=DIR[o.tube],R=o.ring,round2=(t,e)=>sign(t)*abs(t)**(2/e),v0=R[0][0],v1=R[R.length-1][0];
    const ring=v=>{let i=1;while(i<R.length-1&&v>R[i][0])i++;const a=R[i-1],b=R[i],k=max(0,min(1,(v-a[0])/(b[0]-a[0]))),s=k*k*(3-2*k);return a.map((x,j)=>x+(b[j]-x)*(j?s:k));};
    const point=(v,a)=>{const [,cu,cv,ru,rv,e]=ring(v),u=cu+ru*round2(sin(a),e),w=cv+rv*round2(cos(a),e);return [0,1,2].map(i=>A[i]*v+U[i]*u+V[i]*w);};
    const facing=(v,a)=>{const p=point(v,a),x=plus(point(v+2,a),p,-1),y=plus(point(v,a+.02),p,-1);let n=unit([x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]);const [,cu,cv]=ring(v),c=[0,1,2].map(i=>A[i]*v+U[i]*cu+V[i]*cv);return dot(n,plus(p,c,-1))<0?n.map(t=>-t):n;};
    const seeds=o.rows.flatMap(([v,n,a0],r)=>Array.from({length:n},(_,i)=>({v:v+(o.even?0:rnd(-13,13)),a:(a0+360/n*(i+(o.even?0:rnd(-.2,.2))))*PI/180,wide:2*PI/n,tall:(r?v-o.rows[r-1][0]:o.rows.length>1?o.rows[1][0]-v:v1-v0)})));
    const [, , ,ru,rv]=ring((v0+v1)/2),q=max(.3,min(1.2,PI*(ru+rv)/seeds.length*o.rows.length/((v1-v0)/o.rows.length))),flatten=p=>{const h=dot(p,A);return plus(p,A,h*(q-1));};   // so that long slabs count as near ones
    const room=PI*(ru+rv)*(v1-v0)/seeds.length,lax=o.even?0:1;for(const s of seeds){s.p=point(s.v,s.a);s.big=lax*rnd(-.16,.16)*room*q;}   // big: some slabs take room from their neighbours
    for(const s of seeds){const a=flatten(s.p),pl=[];
      for(const t of seeds)if(t!==s){const b=flatten(t.p),n0=plus(b,a,-1),h=(dot(b,b)-dot(a,a)+s.big-t.big)/2,n1=plus(n0,A,dot(n0,A)*(q-1)),l=hypot(...n1);pl.push([n1.map(v=>v/l),h/l-(o.gap??2.1),0]);}
      const push=o.even?0:rnd(-3.5,4);for(const [i,j] of o.even?Array.from({length:14},(_,i)=>i/14).flatMap(i=>[-.45,-.27,-.1,.1,.24,.35,.43,.48].map(j=>[i,j])):[[0,0],[.36,rnd(-.2,.2)],[-.36,rnd(-.2,.2)],[rnd(-.2,.2),.38],[rnd(-.2,.2),-.38]]){const v=max(v0+2,min(v1-2,s.v+j*s.tall)),b=s.a+i*s.wide,n=unit(plus(facing(v,b),[rnd(-1,1),rnd(-1,1),rnd(-1,1)],o.even?.02:.10));pl.push([n,max(dot(n,point(v,b)),dot(n,s.p)-3)+push,1]);}
      for(const [k,v] of [[-1,v0],[1,v1]]){if(o.vault&&k===-o.vault.side){pl.push(...o.vault.planes(s.p,rnd));continue;}   // CORE: this end is hollowed out
        const n=unit(plus(A.map(t=>t*k),[rnd(-1,1),rnd(-1,1),rnd(-1,1)],.07));pl.push([n,dot(n,A)*v,1]);}
      if(o.sole!==undefined)pl.push([[0,-1,0],-o.sole,1]);stone(part,pl,s.p,o);}
    if(o.even)return;
    // A dark kernel, so that no light comes through the cracks.
    const n=20,h=10,b0=pos.length/3,bone=PARTS.indexOf(part);for(let i=0;i<=h;i++)for(let j=0;j<n;j++){const v=v0+(v1-v0)*(.04+.92*i/h),c=ring(v),p=point(v,j/n*2*PI),m=[0,1,2].map(t=>A[t]*v+U[t]*c[1]+V[t]*c[2]),d=plus(p,m,-1);const z=plus(m,d,(BIG?.78:.83)+.05*lump(p[0]/14,p[1]/14,p[2]/14));if(o.sole!==undefined)z[1]=max(z[1],o.sole+4);if(o.vault)o.vault.bed(z,i===(o.vault.side>0?0:h));/* CORE */pos.push(...z);nor.push(...unit(d));info.push(bone,.42,.2,.6);}
    for(let i=0;i<h;i++)for(let j=0;j<n;j++){const a=b0+i*n+j,b=b0+i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n,a,a+n,b,b,a+n,b+n);}
  }
  function boulder(part,o){
    const e=o.corner/(o.corner-1),pl=[],n=o.faces,h=o.half,turn=rnd(0,6),tilt=()=>rnd(-.09,.09);
    if(o.block){const c=[0,1,2];   // a block: six sides, its twelve edges broken
      for(const i of c)for(const k of [-1,1]){const d=unit(c.map(j=>j===i?k:tilt()));pl.push([d,h[i]*rnd(.95,1.02)+dot(d,o.rock),1]);}
      for(const i of c)for(const k of [-1,1])for(const l of [-1,1]){const u=(i+1)%3,v=(i+2)%3,d=unit(c.map(j=>j===i?tilt():j===u?k/h[u]**.5:l/h[v]**.5));pl.push([d,abs(d[u])*h[u]+abs(d[v])*h[v]-min(h[u],h[v])*rnd(.22,.42)+dot(d,o.rock),1]);}
    }else for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),a=turn+i*2.39996,d=unit([q*cos(a)+rnd(-.16,.16),y+rnd(-.16,.16),q*sin(a)+rnd(-.16,.16)].map((v,j)=>v/h[j]**.7));pl.push([d,d.reduce((s,v,j)=>s+abs(v*h[j])**e,0)**(1/e)*rnd(.94,1.03)+dot(d,o.rock),1]);}
    if(o.sole!==undefined)pl.push([[0,-1,0],-o.sole,1]);stone(part,pl,o.rock,{worn:min(...h)*.035,rough:min(1,min(...h)/34),chips:o.block?1:3,...o});
  }
  // HAND: its stones come cut to measure and with their own chance; what the old hand drew of the common chance is still drawn, so that the rest of him stays stone by stone the same.
  const own=(part,o)=>{for(let i=o.draws;i>0;i--)rnd();const was=seed;seed=first+o.seed;stone(part,o.planes,o.middle,o);seed=was;};
  for(const m of [1,-1]){let s=giantShapes(Z,m);if(CORE)s=giantGap.shapes(s);/* CORE: the waist opens */for(const n in s){const mid=/pelvis|waist|chest|head/.test(n);if(mid&&m<0)continue;const part=mid?n:n+(m>0?'L':'R'),was=[pos,nor,info,idx].map(a=>a.length);idle=n==='head'&&bare;/* KEEP */for(const o of s[n])if(o.planes)own(part,o);/* HAND */else if(o.vault){const was=seed;tube(part,o);seed=was;for(let i=o.draws;i>0;i--)rnd();}/* CORE: the open waist has its own chance too */else (o.tube?tube:boulder)(part,/foot|toes|shin/.test(n)?{fine:5,...o}:o);
    if(idle)[pos,nor,info,idx].forEach((a,i)=>{a.length=was[i];});idle=false;}}   // HEAD: head.js makes it. The old one is built and thrown away, so that every other rock stays as it was.

  // MORE: what is added to him from files of their own (more-*.js, loaded before this one): giantMore.push({name,seed,rocks(kit)}). Each draws from its own
  // chance and sees only the plain rocks, so that one of them never changes another. All places are a part's own, seen from its joint, as in giantShapes.
  // kit: big, Z (his sizes), PARTS, rest (each joint as he stands), rnd(a,b), lump(x,y,z) 0..1, boulder(part,o), tube(part,o), stone(part,{planes,middle,..}): as in giantShapes;
  // carve(part,{near,to}): see there. ground(part,from,dir) -> {p,n,d}: where that line first meets the part's rock and how the rock looks there, or null; tree(part,p,n,{kind,high}): a wish for giantPlants (more-trees.js).
  const wishes=[],meeting=()=>{const P=new Float32Array(pos),I=new Uint32Array(idx),of={};for(let i=0;i<I.length;i+=3)(of[PARTS[info[I[i]*4]]]||(of[PARTS[info[I[i]*4]]]=[])).push(i);
    // A box round every 24 triangles, which lie side by side: a line meets only few of them.
    const box={};for(const n in of){const l=of[n],b=box[n]=new Float32Array(Math.ceil(l.length/24)*6);for(let q=0;q<b.length;q+=6){b.fill(1e9,q,q+3);b.fill(-1e9,q+3,q+6);for(let i=q*4;i<min(l.length,q*4+24);i++)for(let c=0;c<3;c++){const v=I[l[i]+c]*3;for(let k=0;k<3;k++){b[q+k]=min(b[q+k],P[v+k]);b[q+3+k]=max(b[q+3+k],P[v+k]);}}}}
    return (part,from,dir)=>{const [dx,dy,dz]=unit(dir),[ox,oy,oz]=from,l=of[part]||[],w=box[part]||[],X=1/(dx||1e-12),Y=1/(dy||1e-12),Q=1/(dz||1e-12);let d=1e9,at=-1;for(let q=0;q<w.length;q+=6){const x0=(w[q]-ox)*X,x1=(w[q+3]-ox)*X,y0=(w[q+1]-oy)*Y,y1=(w[q+4]-oy)*Y,z0=(w[q+2]-oz)*Q,z1=(w[q+5]-oz)*Q,n=max(min(x0,x1),min(y0,y1),min(z0,z1)),f=min(max(x0,x1),max(y0,y1),max(z0,z1));if(f<-.01||n>f+.01||n>d)continue;
      for(let j=q*4,e=min(l.length,j+24);j<e;j++){const i=l[j],a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,ax=P[a],ay=P[a+1],az=P[a+2],ux=P[b]-ax,uy=P[b+1]-ay,uz=P[b+2]-az,vx=P[c]-ax,vy=P[c+1]-ay,vz=P[c+2]-az,
        px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx,q=ux*px+uy*py+uz*pz;if(abs(q)<1e-9)continue;const tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)/q;if(u<0||u>1)continue;const sx=ty*uz-tz*uy,sy=tz*ux-tx*uz,sz=tx*uy-ty*ux,v=(dx*sx+dy*sy+dz*sz)/q;if(v<0||u+v>1)continue;
        const t=(vx*sx+vy*sy+vz*sz)/q;if(t>0&&t<d){d=t;at=i;}}}
      if(at<0)return null;const [a,b,c]=[I[at],I[at+1],I[at+2]].map(i=>[P[i*3],P[i*3+1],P[i*3+2]]),u=plus(b,a,-1),v=plus(c,a,-1);let n=unit([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]);if(dot(n,[dx,dy,dz])>0)n=n.map(t=>-t);return {p:[ox+dx*d,oy+dy*d,oz+dz*d],n,d};};};
  // carve(part,{near,to}): takes rock away from what stands on this part so far (old scars). near(p) -> 0, or, where it is cut and close to it, how short a triangle's sides must be there: they are halved first.
  // to(p,n) (n: which way the rock looks there) -> [where this point of the rock goes, how open it is then: 0 dark .. 1] or null: it stays.
  const carve=(part,{near,to})=>{const bone=PARTS.indexOf(part),at=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]];
    let todo=[];for(let i=0;i<idx.length;i+=3)if(info[idx[i]*4]===bone)todo.push(i);
    const m=[0,0,0],long=(a,b)=>{let l=0;for(let j=0;j<3;j++){const p=pos[a*3+j],q=pos[b*3+j];m[j]=(p+q)/2;l+=(p-q)**2;}const f=near(m);return f>0&&l>f*f;};
    for(let turn=0;turn<5&&todo.length;turn++){const half=new Map(),next=[],mid=(a,b)=>{if(!long(a,b))return -1;const k=a<b?a+'.'+b:b+'.'+a;let i=half.get(k);if(i===undefined){half.set(k,i=pos.length/3);pos.push(...m);nor.push(...unit([0,1,2].map(j=>nor[a*3+j]+nor[b*3+j]+1e-9*(j+1))));for(let j=0;j<4;j++)info.push((info[a*4+j]+info[b*4+j])/2);}return i;};
      for(const i of todo){const a=idx[i],b=idx[i+1],c=idx[i+2],x=mid(a,b),y=mid(b,c),z=mid(c,a),l=x>=0?[x,b,y,c,z,a]:y>=0?[y,c,z,a,b]:z>=0?[z,a,b,c]:null;if(!l)continue;const f=l.filter(v=>v>=0);idx[i]=f[0];idx[i+1]=f[1];idx[i+2]=f[2];next.push(i);for(let j=2;j<f.length-1;j++){next.push(idx.length);idx.push(f[0],f[j],f[j+1]);}}
      todo=next;}
    const moved=new Uint8Array(pos.length/3),N=new Map();for(let i=0;i<moved.length;i++)if(info[i*4]===bone){const r=to(at(i),[nor[i*3],nor[i*3+1],nor[i*3+2]]);if(r){moved[i]=1;for(let j=0;j<3;j++)pos[i*3+j]=r[0][j];if(r[1]!==undefined)info[i*4+1]=r[1];}}
    for(let i=0;i<idx.length;i+=3)if(moved[idx[i]]||moved[idx[i+1]]||moved[idx[i+2]])for(let j=0;j<3;j++)N.set(idx[i+j],[0,0,0]);
    for(let i=0;i<idx.length;i+=3){const l=[N.get(idx[i]),N.get(idx[i+1]),N.get(idx[i+2])];if(!l[0]&&!l[1]&&!l[2])continue;const [p,q,r]=[at(idx[i]),at(idx[i+1]),at(idx[i+2])],u=plus(q,p,-1),v=plus(r,p,-1),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const m of l)if(m)for(let j=0;j<3;j++)m[j]+=n[j];}
    for(const [i,n] of N){const l=hypot(...n);if(l>1e-4)for(let j=0;j<3;j++)nor[i*3+j]=n[j]/l;}};
  if(typeof giantMore!=='undefined'&&giantMore.length){const ground=meeting();for(const m of giantMore){const was=seed;seed=Math.imul(first+m.seed,0x9E3779B1)|0;m.rocks({big:BIG,Z,PARTS,rest,rnd,lump,ground,carve,boulder,tube,stone:(part,o)=>stone(part,o.planes,o.middle,o),tree:(part,p,n,o={})=>wishes.push({part,p,n,...o})});seed=was;}}
  return {...BIG?{pos:new Float64Array(pos),nor:new Float64Array(nor),info:new Float64Array(info),idx:new Uint32Array(idx)}:{pos,nor,info,idx},wishes,rest,seed};};
// Every triangle in four: the finer relief is pushed out of the rock on the graphics card (see relief).
// (KEEP: first only which sides there are, each once, in the order they are met; then rows of just the right size, filled from front to back.)
const giantFour=({pos,nor,info,idx})=>{const {log2,ceil,hypot}=Math,n0=pos.length/3,n=idx.length,size=1<<ceil(log2(n)),mask=size-1,slot=new Int32Array(size).fill(-1),ends=new Int32Array(n*2),I=new Uint32Array(n*4);I.set(idx);let top=0;
    const m=(a,b)=>{if(a>b){const c=a;a=b;b=c;}let k=(Math.imul(a,0x9E3779B1)^Math.imul(b,0x85EBCA6B))>>>0;k=(k^k>>>15)&mask;let i;while((i=slot[k])>=0){if(ends[i*2]===a&&ends[i*2+1]===b)return n0+i;k=k+1&mask;}slot[k]=i=top++;ends[i*2]=a;ends[i*2+1]=b;return n0+i;};
    for(let i=0,o=n;i<n;i+=3){const a=I[i],b=I[i+1],c=I[i+2],x=m(a,b),y=m(b,c),z=m(c,a);I[i]=x;I[i+1]=y;I[i+2]=z;I[o++]=a;I[o++]=x;I[o++]=z;I[o++]=x;I[o++]=b;I[o++]=y;I[o++]=z;I[o++]=y;I[o++]=c;}
    const F=(a,k)=>{const f=new Float64Array((n0+top)*k);f.set(a);return f;},P=F(pos,3),N=F(nor,3),Q=F(info,4);
    for(let i=0,C=n0*3,w=n0*4;i<top;i++,C+=3,w+=4){const a=ends[i*2],b=ends[i*2+1],A=a*3,B=b*3,u=a*4,v=b*4,x=N[A]+N[B],y=N[A+1]+N[B+1],z=N[A+2]+N[B+2],l=hypot(x,y,z)||1;P[C]=(P[A]+P[B])/2;P[C+1]=(P[A+1]+P[B+1])/2;P[C+2]=(P[A+2]+P[B+2])/2;N[C]=x/l;N[C+1]=y/l;N[C+2]=z/l;Q[w]=Q[u];Q[w+1]=(Q[u+1]+Q[v+1])/2;Q[w+2]=Q[u+2];Q[w+3]=(Q[u+3]+Q[v+3])/2;}
    return {pos:P,nor:N,info:Q,idx:I};};
const giantModel=(THREE,look,first=20261,size=1)=>{const BIG=size>2,CORE=typeof giantGap!=='undefined',{sin,cos,PI,abs,min,floor,hypot}=Math,PARTS=giantWalk.PARTS;
  const {wishes,rest,...body}=BIG&&typeof keptShapes!=='undefined'&&keptShapes.take('stones',[first,size])||giantStones(first,size);let {pos,nor,info,idx,seed}=body;delete body.seed;
  const rnd=(a=0,b=1)=>{seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0;let t=Math.imul(seed^seed>>>13,3266489917);return a+(b-a)*(((t^t>>>16)>>>0)/4294967296);};

  if(BIG)({pos,nor,info,idx}=Object.assign(body,giantFour(body)));
  // Small trees where turf lies flat: they show how big he is. (The big one has a hundred thousand real-sized ones instead: see woods.)
  if(!BIG){const spots=[];for(let i=0,n=pos.length/3;i<n;i+=7){const part=PARTS[info[i*4]];if(nor[i*3+1]>.80&&info[i*4+1]>.9&&info[i*4+3]>.62&&/chest|head|pelvis|foot|arm/.test(part)&&!(part==='armL'||part==='armR')&&!(CORE&&giantGap.bare(part,pos[i*3],pos[i*3+1],pos[i*3+2]))/* CORE */&&pos[i*3+1]>(part==='pelvis'?-30:part[0]==='f'?-60:-1e9))spots.push(i);}
    for(let k=0;k<100&&spots.length;k++){const i=spots[floor(rnd(0,spots.length))],head=info[i*4]===PARTS.indexOf('head');if(head&&rnd()<.75)continue;for(let c=0;c<1+3*rnd();c++){const h=rnd(11,21),x=pos[i*3]+rnd(-9,9)*(c?1:0),y=pos[i*3+1]-2.5,z=pos[i*3+2]+rnd(-9,9)*(c?1:0),t=2+rnd(0,.9);
      for(const [y0,y1,r] of [[.05,.66,.25],[.38,1,.16]])for(let j=0;j<5;j++){const a=j/5*2*PI,e=(j+1)/5*2*PI,o=pos.length/3;pos.push(x+cos(a)*r*h,y+y0*h,z+sin(a)*r*h,x,y+y1*h,z,x+cos(e)*r*h,y+y0*h,z+sin(e)*r*h);nor.push(cos(a),.3,sin(a),0,1,0,cos(e),.3,sin(e));for(let q=0;q<3;q++)info.push(info[i*4],1,t,.85);idx.push(o,o+1,o+2);}}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nor),3));g.setAttribute('info',new THREE.BufferAttribute(new Float32Array(info),4));{const n=idx.length,all=new Uint32Array(n+(BIG&&typeof giantLight!=='undefined'?giantLight.room(n/4):0));all.set(idx);g.setIndex(new THREE.BufferAttribute(all.subarray(0,n),1));}/* LIGHT: with room behind it for light.js's coarser steps */

  // ---------- all parts in one draw: each point knows its joint ----------
  const joints=PARTS.map(()=>new THREE.Matrix4()),home=PARTS.map(n=>new THREE.Vector3(...rest[n])),group=new THREE.Group(),uniforms={...look.uniforms,joints:{value:joints},home:{value:home},turned:{value:group.matrixWorld}},J=PARTS.length;group.scale.setScalar(size);
  // The big one's finer relief, in his own sizes: gullies down the faces, ledges across them, lumps. Back: its slope, its height. k: how much finer; tight: for this joint (hands, head).
  const SOFT=BIG?'precision highp sampler3D;uniform sampler3D grainMap;vec4 grain(vec3 p){return textureLod(grainMap,p/16.,0.);}\n':'',RELIEF=BIG?`float tight(float j){return j>${PARTS.indexOf('indexL')-.5}||abs(j-${PARTS.indexOf('handL')}.)<.5||abs(j-${PARTS.indexOf('handR')}.)<.5?3.:abs(j-${PARTS.indexOf('head')}.)<.5?2.:1.;}
    vec4 relief(vec3 q,float tone,float k){q*=k;vec4 a=grain(q/vec3(15.,44.,15.)+11.),b=grain(q/6.3+3.),c=grain(q/vec3(3.4,2.2,3.4)+8.),w=grain(q/33.+tone*9.);vec3 dip=vec3(.42*sin(tone*41.),1.,.42*cos(tone*57.));   // each slab's layers lean their own way
      float r=abs(2.*a.a-1.),e=sign(2.*a.a-1.),h=(dot(q,dip)+15.*w.a+2.5*b.a)/(6.5+4.*fract(tone*7.)),f=fract(h),up=smoothstep(.0,.72,f)-smoothstep(.80,1.,f),led=1.5*smoothstep(.35,.65,grain(q/21.+4.).a);
      vec3 g=a.xyz/vec3(15.,44.,15.)*2.*e*4.2+b.xyz/6.3*1.9+c.xyz/vec3(3.4,2.2,3.4)*.6+dip*(f<.72?1.1:f>.8?-4.2:0.)/8.5*led;return vec4(g,(4.2*(r-.45)+1.9*(b.a-.5)+.6*(c.a-.5)+led*(up-.5))/k);}\n`:'';

  const mat=new THREE.ShaderMaterial({uniforms,vertexShader:SOFT+RELIEF+`attribute vec4 info;uniform mat4 joints[${J}];uniform vec3 home[${J}];varying vec3 vW,vN,vL,vP;varying vec4 vI;
    #ifdef LAMPS   // TECH: how much light his machines throw on each point (tech.js)
    attribute vec4 lamp;varying vec4 vLamp;
    #else
    #define lamp 0.
    float vLamp;
    #endif
    void main(){vLamp=lamp;int j=int(info.x+.5);mat4 M=modelMatrix*joints[j];vec3 p=position;vP=p+home[j];${BIG?'p+=normal*relief(vP,info.z,tight(info.x)).w*mix(.35,1.,info.y);':''}vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*normal;vL=normal;vI=info;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:'#define HIM\n'+look.glsl+RELIEF+`uniform mat4 joints[${J}],turned;varying vec3 vW,vN,vL,vP;varying vec4 vI;
    #ifdef LAMPS   // TECH
    varying vec4 vLamp;uniform float lamps;
    #endif
    void main(){
      vec3 q=vP,n=normalize(vL);float open=vI.y,tone=vI.z;
      vec4 a=grain(q/90.),b=grain(q/vec3(26.,38.,26.)+3.),c=grain(q/7.+5.),d=grain(q/1.9+1.),run=grain(q*vec3(1./15.,1./170.,1./15.)+7.);   // big, middle, small, crumbs; streaks where rain runs down
      float layer=q.y+16.*a.a+7.*b.a,ls=fract(layer/13.),line=smoothstep(.0,.07,ls)*(1.-smoothstep(.93,1.,ls));
      vec3 bump=b.xyz*.32+c.xyz*.5+d.xyz*.4+vec3(0.,(1.-line)*(ls>.5?-1.:1.)*.20,0.);bump-=dot(bump,n)*n;vec3 nl=normalize(n-bump*.62);
      float crack=${BIG?'0.':'smoothstep(.055,.0,abs(b.a-.5))*smoothstep(.45,.6,a.a)'};
      // Old grey and brown rock, paler where it is worn, dark where rain runs and in the cracks.
      vec3 rock=mix(vec3(.165,.140,.108),vec3(.250,.190,.122),clamp(tone*.8+(a.a-.5)*1.4,0.,1.));rock=mix(rock,vec3(.335,.275,.195),smoothstep(.55,.8,c.a*.4+b.a*.6)*.4);
      rock*=.86+.22*c.a*d.a+.12*(d.a-.5);rock*=mix(1.,.62,smoothstep(.56,.74,run.a)*(1.-smoothstep(.5,.9,n.y)));rock*=.87+.13*line;rock*=1.-.5*crack;
      // Moss: on all that looks up, in the cracks near it, and thinly down the damp streaks.
      vec3 top=normalize(vec3(0.,1.,.30));float up=dot(nl,top)*.75+dot(n,top)*.35,grow=up+.55*(a.a-.5)+.5*(b.a-.5)+.35*(c.a-.5)+.28*(1.-open)*smoothstep(-.3,.2,n.y)+.22*smoothstep(.55,.75,run.a)*open;
      ${BIG?`// Ten times finer: ledges of 15 to 40 m, cracks of a few metres, stones; all of it melts away with distance (the grain has smaller copies of itself), so that nothing flickers.
      const mat3 T=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);vec3 qt=T*q;float flat1=smoothstep(.45,.85,n.y);vec4 z0=relief(q,tone,tight(vI.x));
      #ifdef HEAD
      z0*=worn;   // HEAD: some are smoother
      #endif
      vec4 za=grain(qt/1.5+2.),zb=grain(q.zxy/vec3(1.1,1.1,.62)+4.),z1=vec4(transpose(T)*za.xyz*.6+zb.yzx*.4,za.a*.55+zb.a*.45),z2=grain(qt/.40+6.),z3=grain(qt.zxy/.105+9.),wash=grain(q*vec3(1./2.6,1./38.,1./2.6)+4.);
      float lay=dot(q,vec3(.42*sin(tone*41.),1.,.42*cos(tone*57.)))+5.*b.a+1.6*c.a+.8*z1.a,l2=fract(lay/2.7),l3=fract(lay/.83+.3*tone),far=fwidth(lay),keep2=(1.-flat1)*(1.-smoothstep(.5,1.6,far))*smoothstep(.38,.62,grain(q/17.+2.).a),keep3=(1.-flat1)*(1.-smoothstep(.14,.5,far))*smoothstep(.40,.60,grain(q/6.+8.).a),led=smoothstep(0.,.16,l2)*(1.-smoothstep(.80,1.,l2)),led3=smoothstep(0.,.2,l3)*(1.-smoothstep(.8,1.,l3));
      vec4 net=grain(q/vec3(9.,14.,9.)+z1.xyz*.10+c.xyz*.10+5.),net2=grain(q/vec3(3.1,4.6,3.1)+z1.xyz*.16+z2.xyz*.08+1.);vec4 net3=grain(qt/vec3(.95,1.35,.95)+z2.xyz*.10+3.);float w3=fwidth(net3.a)*1.2+.012,w1=fwidth(net.a)*1.2+.012,w2=fwidth(net2.a)*1.2+.012,split=((1.-smoothstep(w1*.4,w1*1.6,abs(net.a-.5)))*min(1.,.03/w1))*smoothstep(.46,.60,b.a)+.7*(1.-smoothstep(w2*.4,w2*1.6,abs(net2.a-.5)))*smoothstep(.50,.62,c.a)*min(1.,.03/w2)*(1.-smoothstep(.06,.2,w2))+.8*(1.-smoothstep(w3*.4,w3*1.6,abs(net3.a-.5)))*min(1.,.03/w3)*(1.-smoothstep(.05,.16,w3))*smoothstep(.42,.58,z1.a);
      vec3 b2=z0.xyz*mix(.9,.25,flat1)+z1.xyz*.30+z2.xyz*.34+z3.xyz*.36+vec3(0.,((1.-led)*(l2>.5?-1.:1.)*.55*keep2+(1.-led3)*(l3>.5?-1.:1.)*.35*keep3),0.);b2-=dot(b2,n)*n;nl=normalize(nl-b2*.75);
      rock*=mix(.72,1.12,smoothstep(-2.6,2.2,z0.w));rock*=mix(1.,.80+.20*led,keep2);rock*=mix(1.,.86+.14*led3,keep3);rock*=1.-.55*min(1.,split);rock*=.82+.36*z1.a;rock*=.78+.44*z2.a;rock*=.80+.40*z3.a;rock*=mix(1.,.70,smoothstep(.58,.72,wash.a)*(1.-smoothstep(.4,.8,n.y)));rock=mix(rock,vec3(.36,.31,.24),.35*smoothstep(.45,.85,wash.a*.4+z1.a*.6)*(1.-smoothstep(.5,.9,n.y)));
      up=dot(nl,top)*.46+dot(n,top)*.62;grow=up+.42*(a.a-.5)+.42*(b.a-.5)+.30*(c.a-.5)+.34*(z1.a-.5)+.22*(z2.a-.5)+.20*(1.-open)*smoothstep(-.3,.2,n.y)+.10*smoothstep(.55,.75,run.a)*open+.10*(1.-led)*keep2;`:''}
      float moss=smoothstep(.44,.62,grow);vec3 green=mix(vec3(.055,.092,.020),vec3(.165,.200,.045),clamp(c.a*.9+b.a*.6-.35,0.,1.))*(.62+.76*d.a);
      ${BIG?`// What was moss is woods and meadows here: dark, rough tops of trees; light, smooth grass between them.
      vec4 t1=grain(q/.95+3.),t2=grain(q/5.2+7.);float px=length(fwidth(q)),trees=t2.a*.45+b.a*.30+z1.a*.25+.12*(.8-n.y);trees=mix(smoothstep(.28,.70,trees),smoothstep(-.10,.10,trees-.22-.52*(t1.a*.6+z2.a*.4)),1.-smoothstep(.15,1.2,px));moss=smoothstep(.47,.64,grow);green=mix(vec3(.062,.092,.027),vec3(.100,.116,.040),c.a)*(.8+.4*z1.a);green=mix(green,vec3(.030,.054,.019)*(.45+1.25*t1.a*t1.a+.35*z2.a),trees);vec3 tb=(t1.xyz*.8*trees+z2.xyz*.12);tb-=dot(tb,n)*n;nl=normalize(mix(nl,normalize(n-tb),moss));crack=.8*min(1.,split);`:''}
      ${CORE?'moss*=1.-.95*coreBare(q,n,vI.x);':''}   // CORE
      vec3 col=mix(rock,green,moss*.93);if(tone>1.5){col=mix(vec3(.045,.085,.03),vec3(.11,.16,.05),fract(tone));nl=normalize(n+vec3(0.,.4,0.));open=1.;}   // the small trees that grow on him
      #ifdef HEAD   // HEAD: metal, glass and seams, from head.js
      headSkin(col,nl,n,open);
      #endif
      // Light: the sun, the sky from above, the grass from below; little of it in the cracks.
      vec3 N=normalize(mat3(turned)*(mat3(joints[int(vI.x+.5)])*nl));float sky=vI.w*mix(.12,1.,open*open);
      vec3 light=sunCol*max(0.,dot(N,sun))*sunlight(vW,normalize(vN))*mix(.18,1.,open)+mix(vec3(.17,.17,.10)*day,skyCol,N.y*.5+.5)*sky;/* NIGHT */
      vec3 seen=${CORE?'coreOnRock(col*light,col,vW,N,q,vI.x,open,crack,turned)':'col*light'},shines=vec3(0.);${CORE?'{vec3 plain=col*light;shines=max(vec3(0.),seen-plain);seen=min(seen,plain);}':''}   // CORE: coreOnRock. shines: a light of its own, which gets farther through haze than rock does
      #ifdef HEAD   // HEAD: what shines and mirrors, from head.js
      headLight(seen,shines,col,N,sky);
      #endif
      #ifdef LAMPS   // TECH: the light of his machines on his rock
      float bright=1.;if(night>0.&&vLamp.r>.004){float a=nightLamps(vW,normalize(vN)).r;bright=clamp((nightLamps(vW,N).r+.02)/(a+.02),0.,2.4);}   // NIGHT: near you each lump of rock turns to the lamp or away from it
      shines+=(col+.008)*vLamp.rgb*lamps*7.*mix(.45,1.,open)*(.55+.9*c.a)*bright;
      #endif
      #ifndef NONIGHT
      if(night>0.){vec3 l=nightCore(vW,N,0.)+nightBeam(vW,N);   // NIGHT: the core, the eye's beam; where no lamps are laid on (the fine rock near a climber): the nearest lamps
      #ifndef LAMPS
      l+=nightLamps(vW,N)*(.55+.9*c.a);
      #endif
      shines+=(col+.004)*l*mix(.35,1.,open);seen+=col*(nightDusk(N)*sky+nightRim(vW,normalize(vN),N)+nightNear(vW,N)*max(.6,sky)*mix(.6,1.,open));}
      #endif
      gl_FragColor=vec4(show(air(seen,vW)+shines*pow(1.-haze(vW),.4)),1.);}`});
  const depth=new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,vertexShader:SOFT+RELIEF+`attribute vec4 info;uniform mat4 joints[${J}];uniform vec3 home[${J}];void main(){int j=int(info.x+.5);vec3 p=position;${BIG?'p+=normal*relief(p+home[j],info.z,tight(info.x)).w*mix(.35,1.,info.y);':''}gl_Position=projectionMatrix*modelViewMatrix*joints[j]*vec4(p,1.);}`,fragmentShader:'#include <packing>\nvoid main(){gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}'});
  const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.customDepthMaterial=depth;group.add(mesh);

  // ---------- the big one's woods: trees as high as real ones, 12 to 24 m, wherever the rock carries green (the graphics card asks the same grain as the colour does) ----------
  // WOODS: how many places to try on a square of his own size 1; o (for head.js): {bare(a point's number): nothing grows there, bit: which hovering piece each point belongs to, move, glsl, uniforms}.
  const WOODS=.28;function* wood(pos,nor,info,idx,o={}){const many=o.many||WOODS;const w=new THREE.InstancedBufferGeometry(),v=[],spot=[],up=[],N=idx.length/3;for(const [y0,y1,r] of [[.0,.62,.17],[.34,1,.115]])for(let j=0;j<4;j++){const a=j/4*2*PI,e=(j+1)/4*2*PI;v.push(cos(a)*r,y0,sin(a)*r,0,y1,0,cos(e)*r,y0,sin(e)*r);}
    for(let q=0;q<N*3;q+=3){if(q%24000===0)yield;const a=idx[q],A=a*3,ny=nor[A+1],nz=nor[A+2];if(ny*.96+nz*.29<.30||info[a*4+1]<.55||o.bare&&o.bare(a))continue;
      const B=idx[q+1]*3,C=idx[q+2]*3,X=pos[A],Y=pos[A+1],Q=pos[A+2],ux=pos[B]-X,uy=pos[B+1]-Y,uz=pos[B+2]-Q,vx=pos[C]-X,vy=pos[C+1]-Y,vz=pos[C+2]-Q,e=uy*vz-uz*vy,f=uz*vx-ux*vz,g=ux*vy-uy*vx;
      for(let n=floor(Math.sqrt(e*e+f*f+g*g)*.5*many+rnd());n>0;n--){let x=rnd(),y=rnd();if(x+y>1){x=1-x;y=1-y;}spot.push(X+ux*x+vx*y,Y+uy*x+vy*y,Q+uz*x+vz*y,info[a*4]+(o.bit?64*o.bit(a):0));up.push(nor[A],ny,nz,info[a*4+2]);}}yield;
    w.setAttribute('position',new THREE.Float32BufferAttribute(v,3));w.setAttribute('spot',new THREE.InstancedBufferAttribute(new Float32Array(spot),4));w.setAttribute('up',new THREE.InstancedBufferAttribute(new Float32Array(up),4));
    const mesh=new THREE.Mesh(w,o.material||new THREE.ShaderMaterial({uniforms:{...uniforms,...o.uniforms},side:THREE.DoubleSide,vertexShader:SOFT+RELIEF+(o.glsl||'')+`attribute vec4 spot,up;uniform mat4 joints[${J}];uniform vec3 home[${J}];varying vec3 vW,vN;varying float vT;
      void main(){float bit=floor((spot.w+.5)/64.),f=spot.w-64.*bit;int j=int(f+.5);vec3 q=spot.xyz+home[j];float own=fract(dot(spot.xyz,vec3(7.13,3.71,5.37))),grow=dot(up.xyz,normalize(vec3(0.,1.,.30)))*1.08+.42*(grain(q/90.).a-.5)+.42*(grain(q/vec3(26.,38.,26.)+3.).a-.5)+.30*(grain(q/7.+5.).a-.5),on=step(.57+.10*own,grow);
        vec3 p=spot.xyz+up.xyz*(relief(q,up.w,tight(f)).w${o.worn||''}-.15);${o.move||''}mat4 M=modelMatrix*joints[j];vec4 w=M*vec4(p,1.);float h=mix(12.,24.,own*own)*on;vN=vec3(position.x*3.,.35,position.z*3.);vT=position.y*.8+.35*own;w.xyz+=position*vec3(1.+.3*own,1.,1.+.3*own)*h;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:'#define HIM\n'+look.glsl+'varying vec3 vW,vN;varying float vT;void main(){vec3 n=normalize(vN);gl_FragColor=vec4(show(air(mix(vec3(.016,.032,.012),vec3(.050,.074,.024),vT)*(sunCol*(.25+.75*max(0.,dot(n,sun)))*sunlight(vW,vec3(0.,1.,0.))+skyCol*(.5+.4*n.y)),vW)),1.);}'}));mesh.frustumCulled=false;return mesh;}
  const woods=(...a)=>{const run=wood(...a);for(;;){const r=run.next();if(r.done)return r.value;}};
  // PLANTS (more-trees.js): giantPlants(THREE,o) -> {meshes, shades: the same for scene.js's shadow map, live(t)}.
  const plants=typeof giantPlants==='undefined'?null:giantPlants(THREE,{...body,wishes,PARTS,rest,home,big:BIG,size,first,uniforms,glsl:look.glsl,soft:SOFT,relief:RELIEF,joints:J,bare:CORE?(part,p)=>giantGap.bare(part,...p):()=>false});if(plants)group.add(...plants.meshes);
  if(BIG)group.add(woods(pos,nor,info,idx,{many:plants?.10:0,bare:a=>CORE&&giantGap.bare(PARTS[info[a*4]],pos[a*3],pos[a*3+1],pos[a*3+2])||plants&&plants.woods(a)/* PLANTS: they have woods of their own */}));


  // ---------- what hangs from him: narrow sheets that always face you; the water lags a little behind, the vines sway ----------
  const HANGS=BIG?giantFalls:CORE?giantGap.hangs(giantHangs):giantHangs,PACE=1/size;
  const f=new THREE.InstancedBufferGeometry(),n=BIG?40:14,fv=[],fi=[];for(let i=0;i<=n;i++)fv.push(-1,i/n,0,1,i/n,0);for(let i=0;i<n;i++)fi.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);f.setAttribute('position',new THREE.Float32BufferAttribute(fv,3));f.setIndex(fi);
  f.setAttribute('from',new THREE.InstancedBufferAttribute(new Float32Array(HANGS.flatMap(([p,o])=>[...o,PARTS.indexOf(p)])),4));f.setAttribute('size',new THREE.InstancedBufferAttribute(new Float32Array(HANGS.flatMap(([,,l,w,v],i)=>[l,w,i*3.7,v])),4));
  const hangs=new THREE.Mesh(f,new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 from,size;uniform mat4 joints[${J}];uniform float time;varying vec3 vW;varying vec4 vU;
    void main(){float u=position.y;mat4 M=modelMatrix;vec3 p=(M*joints[int(from.w+.5)]*vec4(from.xyz,1.)).xyz,back=-normalize(M[2].xyz);float K=length(M[1].xyz),L=size.x*K;p+=vec3(0.,-L*u,0.)+back*L*(size.w>.5?.05:.13)*u*u+(size.w>.5?vec3(sin(time*.7+size.z),0.,cos(time*.6+size.z))*L*.03*u*u:vec3(0.));
      vec3 s=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));p+=s*position.x*size.y*K*(size.w>.5?1.2-.5*u:.35+${BIG?'3.4*u*u':'1.1*u'});vW=p;vU=vec4(position.x,u*size.x,size.z,size.w>.5?1.+u:-u);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:look.glsl+`uniform float time;varying vec3 vW;varying vec4 vU;void main(){float u=vU.y,x=abs(vU.x);if(vU.w>.5){float h=vU.w-1.;vec4 q=grain(vec3(vU.x*1.5+vU.z,u/3.2,vU.z)),r=grain(vec3(vU.x*3.4,u/9.,vU.z+4.));float a=smoothstep(.50,.62,q.a*.55+r.a*.45+.20-x*.26-h*h*.22);if(a<.02)discard;
      gl_FragColor=vec4(show(air(mix(vec3(.09,.15,.04),vec3(.26,.32,.09),q.a)*(sunCol*.45*sunlight(vW,sun)+skyCol*.7),vW)),a);return;}
    float g=grain(vec3(vU.x*1.6+vU.z,u/34.-time*1.5*${(PACE**.75).toFixed(4)},vU.z)).a*.6+grain(vec3(vU.x*3.1,u/11.-time*3.2*${(PACE**.75).toFixed(4)},vU.z*2.)).a*.4,a=smoothstep(1.,.15,x)*smoothstep(.32,.60,g)*smoothstep(0.,6.,u)*(1.-smoothstep(${BIG?'.25':'.45'},1.,-vU.w))*${BIG?'mix(.95,.30,smoothstep(.1,.7,-vU.w))':'.78'};
    gl_FragColor=vec4(show(air(vec3(.80,.86,.90)*(skyCol*.75+sunCol*.28*sunlight(vW,sun)),vW)),a);}`}));hangs.frustumCulled=false;hangs.renderOrder=20;group.add(hangs);

  const q=new THREE.Quaternion(),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1);
  return {group,mesh,hangs,depth,joints,plants,uniforms,big:BIG,soft:SOFT,relief:RELIEF,glsl:look.glsl,wood,woods,triangles:idx.length/3,set:pose=>PARTS.forEach((n,i)=>{const p=pose.at[n];joints[i].compose(v.set(p[0],p[1],p[2]),q.set(p[3],p[4],p[5],p[6]),one);})};
};
// A plain light for him where the world has none of its own to give: one sun, a sky, no mist.
const giantLook=THREE=>({uniforms:{grainMap:{value:giantGrain(THREE)},time:{value:0},sun:{value:new THREE.Vector3(.4,.52,.75).normalize()},sunCol:{value:new THREE.Vector3(2.5,2.1,1.6)},skyCol:{value:new THREE.Vector3(.5,.64,.86)}},
  glsl:`precision highp sampler3D;uniform sampler3D grainMap;uniform vec3 sun,sunCol,skyCol;${giantNight0/* NIGHT */}vec4 grain(vec3 p){return texture(grainMap,p/16.);}float sunlight(vec3 p,vec3 n){return 1.;}float haze(vec3 p){return 0.;}vec3 air(vec3 c,vec3 p){return c;}
    vec3 show(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}\n`});

// ==================== for the game ====================
// const g=stoneGiant({seed:1, size:10}); scene.add(g.group); every picture: const s=g.pose(t).s; and put the group s metres along its way (straight: its own z), at the ground's height: then his feet stand still.
// size: 1 is 1000 m high, 10 is 10,000 m (g.height); step: seconds for one step (left out: 3 s for size 1, 6.5 s for size 10). joints: {part: Matrix4, seen from the group, in his own sizes: the group is scaled}.
// look: the world's own light (see giantLook); without it he has a plain one. way: see giantWalk.pose, in metres. walk: his step, speed and lengths in metres and seconds.
// tech: his old machines ('A' .. 'D', '-': none); later: tech.kind('B') at once, or tech.ask('B') and every picture tech.work(ms). tech.lights: [part, place, colour, strength, reach] of each of their lights.   // TECH
// face, core: which one he starts with ('A' ..); later: head.set('B') at once, or head.ask('B') and every picture head.work(ms): then nothing stops while it is made; core.kind('B').
const stoneGiant=({seed=20261,look,size=1,step,face='A',core:kind='A',tech:machines='-',armour:plates='-'/* ARMOUR */}={})=>{let tech=null;/* TECH */
  const l=look||giantLook(THREE),walk=giantSized(size,step),core=typeof giantCore==='undefined'?null:giantCore(THREE,{kind,look:l,big:size>2});   // CORE
  const m=giantModel(THREE,core?{uniforms:{...l.uniforms,...core.uniforms},glsl:l.glsl+giantGap.glsl}:l,seed,size),joints={};if(core)m.group.add(core.group);/* CORE */giantWalk.PARTS.forEach((n,i)=>joints[n]=m.joints[i]);
  const pose=(t,way)=>{const p=walk.pose(t,way);m.set(p);if(core)core.set({...p,s:p.s/size},t*walk.slow);/* CORE */if(tech)tech.set(p,t*walk.slow);/* TECH */if(!look)m.uniforms.time.value=t;return p;};pose(0);
  const soon=(not,...rocks)=>{if(l.early)l.early(m.group,rocks,not);};if(typeof giantTech!=='undefined')m.mesh.material.defines={LAMPS:1};soon(null,m.mesh);   // LIGHT: his shaders are asked for as soon as each part of him is there, so that they are ready when he is (LAMPS: as tech.js will set it)
  const head=typeof giantHead==='undefined'?null:giantHead(THREE,{kind:face,look:{body:m,joint:joints.head,pace:walk.slow}});   // HEAD: head.set, head.live(t,camera) once a picture
  soon(null,m.mesh,head&&head.mesh);
  if(typeof giantTech!=='undefined'){tech=giantTech(THREE,{kind:machines,look:l,body:m,head});pose(0);}   // TECH: his old machines: tech.kind('B'), '-' for none
  soon(null,m.mesh,head&&head.mesh,tech&&tech.mesh);
  const armour=typeof giantArmour==='undefined'?null:giantArmour(THREE,{kind:plates,body:m,tech});   // ARMOUR: his old plates: armour.kind('M'), '-' for none; or armour.ask('M') and every picture armour.work(ms). armour.at('shinL',[x,y,z]): is this place armour?
  return {head,core,tech,armour/* ARMOUR */,group:m.group,pose,height:walk.HEIGHT,size,walk,joints,uniforms:m.uniforms,mesh:m.mesh,depth:m.depth,plants:m.plants,triangles:m.triangles};
};
if(typeof module!=='undefined')module.exports={giantWalk,giantSized,giantShapes};
