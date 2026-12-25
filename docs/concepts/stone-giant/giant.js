// The stone giant (about 1000 m high, after thin.jpg) and his walk. Two parts: giantWalk (numbers only, also runs in Node: check.js) and giantModel (his rocks, needs THREE).
// For the game: stoneGiant({seed}) at the end of this file.
// He looks along +z, his left is +x, up is y; all lengths in metres, all times in seconds.

// ==================== 1. the walk ====================
const giantWalk=(()=>{
  const {sin,cos,sqrt,acos,floor,PI,min}=Math,D=PI/180,TAU=2*PI;
  // ---------- his sizes: each joint seen from the one before it ----------
  const SIZE={pelvis:565,hip:[68,-15,0],thigh:242,shin:236,ankle:72,heel:-46,ball:[92,-52],toe:66,waist:[0,46,-4],chest:[0,76,0],head:[0,196,12],shoulder:[150,142,-4],arm:182,fore:188};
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
  const gone=t=>GO*(t-.045*STEP/TAU*sin(TAU*(t/STEP-.06)));

  // ---------- all joints at the time t: {s: metres walked, at: {part: [its joint x, y, z, its turn x, y, z, w]}, knee, reach}, seen from the spot of his way under him ----------
  const PARTS=['pelvis','waist','chest','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','toesL','thighR','shinR','footR','toesR'];
  function pose(t,way=straight){
    const s=gone(t),here=way(s),cs=cos(here[2]),sn=sin(here[2]),w=TAU*t/STRIDE,at={},knee={},reach={},put=(n,p,q)=>{at[n]=[...p,...q];return [p,q];};   // w: 0 as the left heel touches
    const hang=(n,[p,q],o,r)=>put(n,add(p,spin(q,o)),mul(q,r));
    // The hips: over the standing leg, a little lower on the free side, turned with the leg in front.
    const high=RISE[0]+RISE[1]*cos(2*w)+RISE[2]*sin(2*w)+RISE[3]*cos(4*w)+RISE[4]*sin(4*w)-SIZE.hip[1],turn=-4.5*D*cos(w-.1),drop=2.5*D*sin(w+.35);
    const hips=put('pelvis',[17*sin(w-.43),high,0],mul(ry(turn),rz(drop)));
    // The trunk undoes the hips' tilt and turns against them; the head keeps still.
    const twist=3.5*D*cos(w-.3),waist=hang('waist',hips,SIZE.waist,mul(rz(-drop*.6),ry((twist-turn)*.5)));
    const chest=put('chest',add(waist[0],spin(waist[1],SIZE.chest)),mul(ry(twist),mul(rz(drop*.15),rx(2*D))));
    put('head',add(chest[0],spin(chest[1],SIZE.head)),mul(ry(twist*.1),rx(3*D)));
    for(const [L,m] of [['L',1],['R',-1]]){
      // The arms hang and swing against the legs, a little late; the elbows hardly move. Back is +.
      const arm=put('arm'+L,add(chest[0],spin(chest[1],[SIZE.shoulder[0]*m,SIZE.shoulder[1],SIZE.shoulder[2]])),mul(ry(twist*.5),mul(rz(17*D*m),rx((12*cos(w-.42)*m+3)*D))));
      const fore=hang('fore'+L,arm,[0,-SIZE.arm,0],mul(rz(-6*D*m),rx((-10+3*cos(w-.8)*m)*D)));hang('hand'+L,fore,[0,-SIZE.fore,0],mul(rz(-4*D*m),rx((-4+2*cos(w-1.1)*m)*D)));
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
  return {pose,straight,gone,foot,spin,SIZE,LEG,PARTS,STEP,LENGTH,LEAD,STANCE,STRIDE,FLAT,LIFT,GO};
})();

// ==================== 2. the model ====================
// His shapes: one table, each part seen from its own joint. Change him here; the walk and the code below do not care.
//   tube: slabs fitted around a stretch of limb that runs 'down', 'up' or 'ahead'; ring: [where, middle sideways, middle to the front (or up), half width, half depth (or height), corners 2 round .. 4 square]; even: smooth, one stone;
//         rows: [where, how many slabs, how far round the first one is]. rock: one worn boulder: middle, half sizes, corners, how many faces (block: a squarer one). sole: everything below it is cut flat.
const giantShapes=(Z,m)=>{   // m: 1 his left side, -1 his right
  const T=Z.thigh,S=Z.shin,A=Z.arm,F=Z.fore,sole=-Z.ankle,flat=-Z.ankle-Z.ball[1],both=f=>[f(1),f(-1)];
  return {
    pelvis:[{tube:'up',ring:[[-84,0,2,60,52,2.6],[-56,0,0,90,64,2.8],[-12,0,0,103,74,3],[30,0,0,99,70,3],[62,0,0,84,60,2.8]],rows:[[-60,6,30],[2,7,0],[46,7,26]]}],
    waist:[{tube:'up',ring:[[-18,0,0,80,57,2.8],[36,0,0,74,54,2.8],[106,0,0,86,60,2.8]],rows:[[12,7,8],[66,7,32]]}],
    chest:[{tube:'up',ring:[[-30,0,0,86,62,2.8],[24,0,0,102,74,3],[84,0,0,118,82,3],[134,0,-2,122,80,3],[170,0,-6,98,62,2.7],[202,0,-6,50,42,2.5]],rows:[[-2,7,12],[52,7,38],[112,5,-32],[172,6,30]]},
      {tube:'up',ring:[[160,0,-2,56,50,2.6],[192,0,4,41,41,2.6],[228,0,12,33,35,2.6]],rows:[[200,7,20]]},...both(k=>({rock:[k*60,182,-12],half:[42,21,34],corner:2.5,faces:14})),...both(k=>({rock:[k*98,158,-8],half:[48,25,42],corner:2.6,faces:16}))],
    head:[{tube:'up',ring:[[-4,0,9,27,31,2.7],[14,0,6,35,42,2.9],[44,0,2,40,48,3],[80,0,-1,42,50,3],[102,0,-3,38,44,2.7],[113,0,-4,31,35,2.4],[119,0,-4,21,24,2.2],[122,0,-4,11,13,2]],rows:[[58,1,0]],rough:.7,worn:1.5,even:1,chips:0}],
    arm:[{rock:[-5*m,-6,0],half:[44,42,49],corner:2.5,faces:18},{rock:[7*m,-40,3],half:[37,42,45],corner:3,faces:16},{tube:'down',ring:[[26,0,0,42,48,2.8],[A*.5,1*m,0,42,48,2.8],[A*.85,0,0,39,44,2.8],[A+8,0,0,38,42,2.8]],rows:[[A*.42,5,20],[A*.84,5,60]]}],
    fore:[{rock:[0,0,-2],half:[37,38,41],corner:2.5,faces:16},{tube:'down',ring:[[8,0,0,39,43,2.8],[F*.3,3*m,-1,47,51,3],[F*.65,1*m,0,42,45,3],[F-8,0,0,33,37,3]],rows:[[F*.28,6,45],[F*.72,5,10]]}],
    hand:[{rock:[0,-2,0],half:[27,22,31],corner:2.4,faces:14},{tube:'down',ring:[[10,0,0,26,35,3],[44,0,1,28,45,3.2],[84,-2*m,1,22,46,3.2]],rows:[[34,5,30]]},
      ...[-35,-12,12,36].flatMap((z,i)=>{const l=[.86,1,1.02,.9][i];return [[-3,-86,18,32,13.4],[-12,-86-48*l,15.5,27,12.4]].map(([x,y,a,b,c])=>({block:1,rock:[x*m,y,z*(y<-90?.96:1)],half:[a,b*l,c]}));}),
      {block:1,rock:[-9*m,-40,50],half:[15,27,15]},{block:1,rock:[-16*m,-82,57],half:[13,22,12.5]}],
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
const giantGrain=THREE=>{
  const N=64,C=16,{floor}=Math,half=THREE.DataUtils.toHalfFloat,d=new Uint16Array(N*N*N*4);let k=7,o=0;const h=new Float32Array(C*C*C).map(()=>{k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;});
  const H=(x,y,z)=>h[(z&15)*256+(y&15)*16+(x&15)],f=t=>t*t*t*(t*(t*6-15)+10),g=t=>30*t*t*(t*(t-2)+1),l=(p,q,t)=>p+(q-p)*t;
  for(let c=0;c<N;c++)for(let b=0;b<N;b++)for(let a=0;a<N;a++){const s=C/N,x=(a+.5)*s,y=(b+.5)*s,z=(c+.5)*s,X=floor(x),Y=floor(y),Z=floor(z),u=x-X,v=y-Y,w=z-Z,n=[0,1,2,3,4,5,6,7].map(q=>H(X+(q&1),Y+(q>>1&1),Z+(q>>2))),e=(p,q,r)=>l(l(l(n[0],n[1],p),l(n[2],n[3],p),q),l(l(n[4],n[5],p),l(n[6],n[7],p),q),r),A=f(u),B=f(v),G=f(w);
    d[o++]=half((e(1,B,G)-e(0,B,G))*g(u));d[o++]=half((e(A,1,G)-e(A,0,G))*g(v));d[o++]=half((e(A,B,1)-e(A,B,0))*g(w));d[o++]=half(e(A,B,G));}
  const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=4;t.needsUpdate=true;return t;
};

// look: {uniforms, glsl}: the light and air of the world he stands in (grain, sunlight, air, show: see giantLook and scene.js).
const giantModel=(THREE,look,first=20261)=>{
  const {sin,cos,PI,abs,max,min,exp,log,floor,sign,hypot,round}=Math,W=giantWalk,Z=W.SIZE,PARTS=W.PARTS;
  let seed=first;const rnd=(a=0,b=1)=>{seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0;let t=Math.imul(seed^seed>>>13,3266489917);return a+(b-a)*(((t^t>>>16)>>>0)/4294967296);};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a);return a.map(v=>v/l);},plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  // Soft lumps in space, 0..1.
  const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
  const lump=(x,y,z)=>{const X=floor(x),Y=floor(y),Q=floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Q),l=(a,b,k)=>a+(b-a)*k,h=(i,j,k)=>hash(X+i,Y+j,Q+k);
    return l(l(l(h(0,0,0),h(1,0,0),u),l(h(0,1,0),h(1,1,0),u),v),l(l(h(0,0,1),h(1,0,1),u),l(h(0,1,1),h(1,1,1),u),v),w);};
  // Where each joint is as he stands still (only for the pattern of the rock and for the shade of one part on another).
  const rest={};{const j=(n,p,o)=>rest[n]=plus(rest[p]||[0,Z.pelvis,0],o);rest.pelvis=[0,Z.pelvis,0];j('waist','pelvis',Z.waist);j('chest','waist',Z.chest);j('head','chest',Z.head);
    for(const [L,m] of [['L',1],['R',-1]]){j('arm'+L,'chest',[Z.shoulder[0]*m,...Z.shoulder.slice(1)]);j('fore'+L,'arm'+L,[0,-Z.arm,0]);j('hand'+L,'fore'+L,[0,-Z.fore,0]);j('thigh'+L,'pelvis',[Z.hip[0]*m,...Z.hip.slice(1)]);j('shin'+L,'thigh'+L,[0,-Z.thigh,0]);j('foot'+L,'shin'+L,[0,-Z.shin,0]);j('toes'+L,'foot'+L,[0,Z.ball[1],Z.ball[0]]);}}
  const balls=PARTS.flatMap(n=>{const p=rest[n],r=/arm|fore|hand/.test(n)?46:/pelvis|waist|chest/.test(n)?88:58,k=/thigh|shin/.test(n)?-Z.thigh:/arm|fore/.test(n)?-Z.arm:/hand/.test(n)?-90:/chest/.test(n)?190:0;return [0,.33,.66].map(f=>({n,r,p:[p[0],p[1]+k*f,p[2]]})).concat(/pelvis|waist|chest/.test(n)?[-50,50].map(x=>({n,r:80,p:[x,p[1]+20,p[2]]})):[]);});

  const pos=[],nor=[],info=[],idx=[];   // info: which joint, how open (0 deep in a crack .. 1), its slab's own tone, how much sky it sees
  // ---------- one stone: what is left of space behind these planes [normal, distance, 1: weathered outside], its edges worn round ----------
  function cut(faces,n,d){const rim=[],next=[];for(const f of faces){const g=[];for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],p=dot(n,a)-d,q=dot(n,b)-d;if(p<=0)g.push(a);if(p<0&&q>0||p>0&&q<0){const c=plus(a,plus(b,a,-1),p/(p-q));g.push(c);rim.push(c);}}if(g.length>2)next.push(g);}
    if(rim.length>2){const c=rim.reduce((s,p)=>plus(s,p),[0,0,0]).map(v=>v/rim.length),u=unit(plus(rim[0],c,-1)),v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],ang=p=>{const q=plus(p,c,-1);return Math.atan2(dot(q,v),dot(q,u));};
      const s=rim.map(p=>[ang(p),p]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]),r=s.filter((p,i)=>hypot(...plus(p,s[(i+1)%s.length],-1))>1e-3);if(r.length>2)next.push(r);}return next;}
  function stone(part,planes,middle,{fine=6,worn=1.1,rough=1,chips=3}={}){
    let faces=[];{const B=400,c=[0,1,2,3,4,5,6,7].map(i=>plus(middle,[i&1?B:-B,i&2?B:-B,i&4?B:-B]));faces=[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]].map(f=>f.map(i=>c[i]));}
    for(const [n,d] of planes){faces=cut(faces,n,d);if(!faces.length)return;}
    // Some corners have broken off.
    const skin=planes.filter(p=>p[2]),edge=[...new Set(faces.flat())].filter(p=>skin.some(([n,d])=>dot(n,p)>d-1)),wide=max(...edge.map(p=>hypot(...plus(p,middle,-1))),1);
    for(let i=0;i<chips&&edge.length;i++){const p=edge[floor(rnd(0,edge.length))],n=unit(plus(plus(p,middle,-1),[rnd(-1,1),rnd(-1,1),rnd(-1,1)],wide*.35)),d=dot(n,p)-wide*rnd(.03,.10);if(dot(n,middle)>d-wide*.2)continue;const f=cut(faces,n,d);if(f.length>3){faces=f;planes=[...planes,[n,d,0]];}}
    // Points shared by neighbours, long edges halved until all are short.
    const P=[],key=new Map(),pt=p=>{const k=p.map(v=>round(v*20)).join();let i=key.get(k);if(i===undefined){key.set(k,i=P.length);P.push(p);}return i;},half=new Map();
    const mid=(a,b)=>{const k=a<b?a*1e6+b:b*1e6+a;let i=half.get(k);if(i===undefined){half.set(k,i=P.length);P.push(P[a].map((v,j)=>(v+P[b][j])/2));}return i;},len=(a,b)=>hypot(...plus(P[a],P[b],-1));
    const todo=[],done=[];for(const f of faces){const g=f.map(pt),c=pt(f.reduce((s,p)=>plus(s,p),[0,0,0]).map(v=>v/f.length));for(let i=0;i<g.length;i++){const a=g[i],b=g[(i+1)%g.length];if(a!==b&&a!==c&&b!==c)todo.push([c,a,b]);}}
    const out=planes.filter(p=>p[2]),deep=p=>{let k=-1e9;for(const [n,d] of out)k=max(k,dot(n,p)-d);return -k;};
    while(todo.length){const [a,b,c]=todo.pop(),x=len(a,b),y=len(b,c),z=len(c,a),l=max(x,y,z);if(deep(P[a])>46&&deep(P[b])>46&&deep(P[c])>46)continue;   // too deep in him to be seen
      if(l<=fine){done.push([a,b,c]);continue;}if(l===x){const m=mid(a,b);todo.push([a,m,c],[m,b,c]);}else if(l===y){const m=mid(b,c);todo.push([a,b,m],[a,m,c]);}else{const m=mid(c,a);todo.push([a,b,m],[m,b,c]);}}
    // Wear: every point sinks to where the planes, melted together, are; then lumps, chips and flat layers.
    const k=1/worn,at=rest[part],own=rnd(0,900);
    const Q=P.map(p0=>{let p=p0,g;for(let i=0;i<3;i++){let s=0;g=[0,0,0];const e=planes.map(([n,d])=>exp(min(40,(dot(n,p)-d)*k)));for(const v of e)s+=v;e.forEach((v,j)=>{g=plus(g,planes[j][0],v/s);});const l=dot(g,g);p=plus(p,g,-log(s)/k/max(l,.25));}
      const q=plus(p,at),b=lump(q[0]/46+own,q[1]/46,q[2]/46)-.5,c=lump(q[0]/17,q[1]/17+own,q[2]/17)-.5,h=(q[1]+14*lump(q[0]/60,q[1]/90,q[2]/60+own))/17,s=h-floor(h),step=(s<.82?s/.82:(1-s)/.18)-.5;
      return plus(p,unit(g),rough*(4.6*b+1.5*c+1.1*step));});
    const N=Q.map(()=>[0,0,0]);for(const [a,b,c] of done){const u=plus(Q[b],Q[a],-1),v=plus(Q[c],Q[a],-1),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const i of [a,b,c])for(let j=0;j<3;j++)N[i][j]+=n[j];}
    const base=pos.length/3,used=new Map(),bone=PARTS.indexOf(part),tone=part==='head'?.55:rnd();
    for(const f of done)for(const i of f){let j=used.get(i);if(j===undefined){used.set(i,j=base+used.size);const n=unit(N[i].map((v,q)=>v+1e-9*(q+1))),p=Q[i],w=plus(p,at);pos.push(...p);nor.push(...n);
      let sky=.5+.5*max(-.6,n[1])*.7+.15;for(const b of balls)if(b.n!==part){const d=plus(b.p,w,-1),l=max(hypot(...d),b.r*.8);sky*=1-.75*max(0,dot(d,n)/l+.12)*min(1,(b.r/l)**2);}
      info.push(bone,1-min(1,max(0,(deep(Q[i])-2)/26)),tone,max(.12,min(1,sky)));}idx.push(j);}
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
      for(const [k,v] of [[-1,v0],[1,v1]]){const n=unit(plus(A.map(t=>t*k),[rnd(-1,1),rnd(-1,1),rnd(-1,1)],.07));pl.push([n,dot(n,A)*v,1]);}
      if(o.sole!==undefined)pl.push([[0,-1,0],-o.sole,1]);stone(part,pl,s.p,o);}
    if(o.even)return;
    // A dark kernel, so that no light comes through the cracks.
    const n=20,h=10,b0=pos.length/3,bone=PARTS.indexOf(part);for(let i=0;i<=h;i++)for(let j=0;j<n;j++){const v=v0+(v1-v0)*(.04+.92*i/h),c=ring(v),p=point(v,j/n*2*PI),m=[0,1,2].map(t=>A[t]*v+U[t]*c[1]+V[t]*c[2]),d=plus(p,m,-1);const z=plus(m,d,.83+.05*lump(p[0]/14,p[1]/14,p[2]/14));if(o.sole!==undefined)z[1]=max(z[1],o.sole+4);pos.push(...z);nor.push(...unit(d));info.push(bone,.42,.2,.6);}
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
  for(const m of [1,-1]){const s=giantShapes(Z,m);for(const n in s){const mid=/pelvis|waist|chest|head/.test(n);if(mid&&m<0)continue;const part=mid?n:n+(m>0?'L':'R');for(const o of s[n])(o.tube?tube:boulder)(part,/foot|toes|shin/.test(n)?{fine:5,...o}:o);}}

  // Small trees where turf lies flat: they show how big he is.
  {const spots=[];for(let i=0,n=pos.length/3;i<n;i+=7){const part=PARTS[info[i*4]];if(nor[i*3+1]>.80&&info[i*4+1]>.9&&info[i*4+3]>.62&&/chest|head|pelvis|foot|arm/.test(part)&&!(part==='armL'||part==='armR')&&pos[i*3+1]>(part==='pelvis'?-30:part[0]==='f'?-60:-1e9))spots.push(i);}
    for(let k=0;k<100&&spots.length;k++){const i=spots[floor(rnd(0,spots.length))],head=info[i*4]===PARTS.indexOf('head');if(head&&rnd()<.75)continue;for(let c=0;c<1+3*rnd();c++){const h=rnd(11,21),x=pos[i*3]+rnd(-9,9)*(c?1:0),y=pos[i*3+1]-2.5,z=pos[i*3+2]+rnd(-9,9)*(c?1:0),b=pos.length/3,t=2+rnd(0,.9);
      for(const [y0,y1,r] of [[.05,.66,.25],[.38,1,.16]])for(let j=0;j<5;j++){const a=j/5*2*PI,e=(j+1)/5*2*PI,o=pos.length/3;pos.push(x+cos(a)*r*h,y+y0*h,z+sin(a)*r*h,x,y+y1*h,z,x+cos(e)*r*h,y+y0*h,z+sin(e)*r*h);nor.push(cos(a),.3,sin(a),0,1,0,cos(e),.3,sin(e));for(let q=0;q<3;q++)info.push(info[i*4],1,t,.85);idx.push(o,o+1,o+2);}}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nor),3));g.setAttribute('info',new THREE.BufferAttribute(new Float32Array(info),4));g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx),1));

  // ---------- all parts in one draw: each point knows its joint ----------
  const joints=PARTS.map(()=>new THREE.Matrix4()),home=PARTS.map(n=>new THREE.Vector3(...rest[n])),group=new THREE.Group(),uniforms={...look.uniforms,joints:{value:joints},home:{value:home},turned:{value:group.matrixWorld}},J=PARTS.length;
  const mat=new THREE.ShaderMaterial({uniforms,vertexShader:`attribute vec4 info;uniform mat4 joints[${J}];uniform vec3 home[${J}];varying vec3 vW,vN,vL,vP;varying vec4 vI;
    void main(){int j=int(info.x+.5);mat4 M=modelMatrix*joints[j];vec4 w=M*vec4(position,1.);vW=w.xyz;vN=mat3(M)*normal;vL=normal;vP=position+home[j];vI=info;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:'#define HIM\n'+look.glsl+`uniform mat4 joints[${J}],turned;varying vec3 vW,vN,vL,vP;varying vec4 vI;
    void main(){
      vec3 q=vP,n=normalize(vL);float open=vI.y,tone=vI.z;
      vec4 a=grain(q/90.),b=grain(q/vec3(26.,38.,26.)+3.),c=grain(q/7.+5.),d=grain(q/1.9+1.),run=grain(q*vec3(1./15.,1./170.,1./15.)+7.);   // big, middle, small, crumbs; streaks where rain runs down
      float layer=q.y+16.*a.a+7.*b.a,ls=fract(layer/13.),line=smoothstep(.0,.07,ls)*(1.-smoothstep(.93,1.,ls));
      vec3 bump=b.xyz*.32+c.xyz*.5+d.xyz*.4+vec3(0.,(1.-line)*(ls>.5?-1.:1.)*.20,0.);bump-=dot(bump,n)*n;vec3 nl=normalize(n-bump*.62);
      float crack=smoothstep(.055,.0,abs(b.a-.5))*smoothstep(.45,.6,a.a);
      // Old grey and brown rock, paler where it is worn, dark where rain runs and in the cracks.
      vec3 rock=mix(vec3(.165,.140,.108),vec3(.250,.190,.122),clamp(tone*.8+(a.a-.5)*1.4,0.,1.));rock=mix(rock,vec3(.335,.275,.195),smoothstep(.55,.8,c.a*.4+b.a*.6)*.4);
      rock*=.86+.22*c.a*d.a+.12*(d.a-.5);rock*=mix(1.,.62,smoothstep(.56,.74,run.a)*(1.-smoothstep(.5,.9,n.y)));rock*=.87+.13*line;rock*=1.-.5*crack;
      // Moss: on all that looks up, in the cracks near it, and thinly down the damp streaks.
      vec3 top=normalize(vec3(0.,1.,.30));float up=dot(nl,top)*.75+dot(n,top)*.35,grow=up+.55*(a.a-.5)+.5*(b.a-.5)+.35*(c.a-.5)+.28*(1.-open)*smoothstep(-.3,.2,n.y)+.22*smoothstep(.55,.75,run.a)*open;
      float moss=smoothstep(.44,.62,grow);vec3 green=mix(vec3(.055,.092,.020),vec3(.165,.200,.045),clamp(c.a*.9+b.a*.6-.35,0.,1.))*(.62+.76*d.a);
      vec3 col=mix(rock,green,moss*.93);if(tone>1.5){col=mix(vec3(.045,.085,.03),vec3(.11,.16,.05),fract(tone));nl=normalize(n+vec3(0.,.4,0.));open=1.;}   // the small trees that grow on him
      // Light: the sun, the sky from above, the grass from below; little of it in the cracks.
      vec3 N=normalize(mat3(turned)*(mat3(joints[int(vI.x+.5)])*nl));float sky=vI.w*mix(.12,1.,open*open);
      vec3 light=sunCol*max(0.,dot(N,sun))*sunlight(vW,normalize(vN))*mix(.18,1.,open)+mix(vec3(.17,.17,.10),skyCol,N.y*.5+.5)*sky;
      gl_FragColor=vec4(show(air(col*light,vW)),1.);}`});
  const depth=new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,vertexShader:`attribute vec4 info;uniform mat4 joints[${J}];void main(){gl_Position=projectionMatrix*modelViewMatrix*joints[int(info.x+.5)]*vec4(position,1.);}`,fragmentShader:'#include <packing>\nvoid main(){gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}'});
  const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.customDepthMaterial=depth;group.add(mesh);

  // ---------- what hangs from him: narrow sheets that always face you; the water lags a little behind, the vines sway ----------
  const f=new THREE.InstancedBufferGeometry(),n=14,fv=[],fi=[];for(let i=0;i<=n;i++)fv.push(-1,i/n,0,1,i/n,0);for(let i=0;i<n;i++)fi.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2);f.setAttribute('position',new THREE.Float32BufferAttribute(fv,3));f.setIndex(fi);
  f.setAttribute('from',new THREE.InstancedBufferAttribute(new Float32Array(giantHangs.flatMap(([p,o])=>[...o,PARTS.indexOf(p)])),4));f.setAttribute('size',new THREE.InstancedBufferAttribute(new Float32Array(giantHangs.flatMap(([,,l,w,v],i)=>[l,w,i*3.7,v])),4));
  const hangs=new THREE.Mesh(f,new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec4 from,size;uniform mat4 joints[${J}];uniform float time;varying vec3 vW;varying vec4 vU;
    void main(){float u=position.y;mat4 M=modelMatrix;vec3 p=(M*joints[int(from.w+.5)]*vec4(from.xyz,1.)).xyz,back=-normalize(M[2].xyz);p+=vec3(0.,-size.x*u,0.)+back*size.x*(size.w>.5?.05:.13)*u*u+(size.w>.5?vec3(sin(time*.7+size.z),0.,cos(time*.6+size.z))*size.x*.03*u*u:vec3(0.));
      vec3 s=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));p+=s*position.x*size.y*(size.w>.5?1.2-.5*u:.35+1.1*u);vW=p;vU=vec4(position.x,u*size.x,size.z,size.w>.5?1.+u:-u);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:look.glsl+`uniform float time;varying vec3 vW;varying vec4 vU;void main(){float u=vU.y,x=abs(vU.x);if(vU.w>.5){float h=vU.w-1.;vec4 q=grain(vec3(vU.x*1.5+vU.z,u/3.2,vU.z)),r=grain(vec3(vU.x*3.4,u/9.,vU.z+4.));float a=smoothstep(.50,.62,q.a*.55+r.a*.45+.20-x*.26-h*h*.22);if(a<.02)discard;
      gl_FragColor=vec4(show(air(mix(vec3(.09,.15,.04),vec3(.26,.32,.09),q.a)*(sunCol*.45*sunlight(vW,sun)+skyCol*.7),vW)),a);return;}
    float g=grain(vec3(vU.x*1.6+vU.z,u/34.-time*1.5,vU.z)).a*.6+grain(vec3(vU.x*3.1,u/11.-time*3.2,vU.z*2.)).a*.4,a=smoothstep(1.,.15,x)*smoothstep(.32,.60,g)*smoothstep(0.,6.,u)*(1.-smoothstep(.45,1.,-vU.w))*.78;
    gl_FragColor=vec4(show(air(vec3(.80,.86,.90)*(skyCol*.75+sunCol*.28*sunlight(vW,sun)),vW)),a);}`}));hangs.frustumCulled=false;hangs.renderOrder=20;group.add(hangs);

  const q=new THREE.Quaternion(),v=new THREE.Vector3(),one=new THREE.Vector3(1,1,1);
  return {group,mesh,hangs,depth,joints,uniforms,triangles:idx.length/3,set:pose=>PARTS.forEach((n,i)=>{const p=pose.at[n];joints[i].compose(v.set(p[0],p[1],p[2]),q.set(p[3],p[4],p[5],p[6]),one);})};
};
// A plain light for him where the world has none of its own to give: one sun, a sky, no mist.
const giantLook=THREE=>({uniforms:{grainMap:{value:giantGrain(THREE)},time:{value:0},sun:{value:new THREE.Vector3(.4,.52,.75).normalize()},sunCol:{value:new THREE.Vector3(2.5,2.1,1.6)},skyCol:{value:new THREE.Vector3(.5,.64,.86)}},
  glsl:`precision highp sampler3D;uniform sampler3D grainMap;uniform vec3 sun,sunCol,skyCol;vec4 grain(vec3 p){return texture(grainMap,p/16.);}float sunlight(vec3 p,vec3 n){return 1.;}vec3 air(vec3 c,vec3 p){return c;}
    vec3 show(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}\n`});

// ==================== for the game ====================
// const g=stoneGiant({seed:1}); scene.add(g.group); every picture: const s=g.pose(t).s; and put the group s metres along its way (straight: its own z), at the ground's height: then his feet stand still.
// joints: {part: Matrix4, seen from the group}. look: the world's own light (see giantLook); without it he has a plain one. way: see giantWalk.pose.
const stoneGiant=({seed=20261,look}={})=>{
  const m=giantModel(THREE,look||giantLook(THREE),seed),joints={};giantWalk.PARTS.forEach((n,i)=>joints[n]=m.joints[i]);
  const pose=(t,way)=>{const p=giantWalk.pose(t,way);m.set(p);if(!look)m.uniforms.time.value=t;return p;};pose(0);
  return {group:m.group,pose,height:1000,joints,uniforms:m.uniforms,mesh:m.mesh,depth:m.depth,triangles:m.triangles};
};
if(typeof module!=='undefined')module.exports={giantWalk,giantShapes};
