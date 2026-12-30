'use strict';
// THE ARMOUR CRAB: huge, old, slow and kind. It wears a piece of his armour, moss and small plants grow on it, and it walks a fixed way up and down on him. One hooks into its back and rides.
// crabRules: its numbers, its form as a solid, its legs; crabGround: the rock under its way, and how it lies on it; crabWalker: what it does, step by step, told in the metres of his part (all three pure, Node-tested: tests/crab-tests.js).
// crab(level, list, o): hangs them into a level, before its play begins (as giantFoes, giantBolts). One global; how it looks and sounds: crab-look.js, crab-sound.js; its test room: crab-room.js.
//   list, as many as one likes, in the wall's own numbers (u aside, v up): {u, v: where its middle is at the lower end of its way; turn: where the way goes from there: degrees, 0: straight up, + to the side of +u (-45..45); long: metres of it (6..80); size: 1: as large as told here (.6..1.5); speed: m/s (1.15); rest: s it rests at each end (6); from: 0..1: where on its way it begins (0); wall: its id, if it is not the first one}. (way: [[u, v] ..]: its way point by point, in place of turn and long.)
//   crabRules.NUMBERS: these with least, most, step, first: for the level editor. level.crabs.set(list): all anew, while one plays.
//   o.wall: {n: [nx, nz], place(u, v, w) -> [x, y, z], F(x, y, z), top}: a wall that journey-rock.js does not know (the small leg: crab-room.js).
// Its own metres: x to its right, y to its head, z out of its back; 0: the middle of its belly. (A larger one: these are longer: k.)
const crabRules=(()=>{
  const {min,max,hypot,abs,sqrt,sin,cos,PI,exp}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  const smax=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25;};
  // For the level editor: [name, word, least, most, step, first]. SPAN: how wide it is over its legs, how long, how far out of the rock (m, at size 1). FREE: so far from its way nothing else may stand out more than .5 m (m).
  const NUMBERS=[['turn','where its way goes',-45,45,5,0],['long','how long its way is (m)',6,80,1,24],['size','how large',.6,1.5,.05,1],['speed','how fast (m a second)',.4,2,.05,1.15],['rest','how long it rests (s)',2,30,1,6],['from','where it begins (0: below, 1: above)',0,1,.05,0]],SPAN=[11.8,8.4,1.8],FREE=6.4;
  // The way of an entry: [[aside, up] ..].
  const wayOf=e=>e.way||[[e.u,e.v],[e.u+sin((e.turn||0)*PI/180)*(e.long||24),e.v+cos((e.turn||0)*PI/180)*(e.long||24)]];
  // SPEED: how fast it walks (m/s), SLOW: past somebody it knows, ACC: how soon it is so fast, STOP: how soon it stands (m/s2). (A climber makes 1.1 for a long while, and pays for it.)
  const SPEED=1.15,SLOW=.5,ACC=1.1,STOP=2.8;
  // STAND: so high over the rock its belly is as it walks, LOW: as it holds on while he moves, FLAT: drawn in (m).
  const STAND=.46,LOW=.26,FLAT=.10;
  // REST: s at the end of its way, WAITS: so much longer for somebody it knows who is within NEAR m, SETTLE: s after one has hooked in until it goes, OFF: s it stands at the top for whom it carried up (not counted while he moves), then it goes down again with who will not get off; CLIMBS: at least so many s more each time they get higher on it.
  const REST=6,WAITS=16,NEAR=16,SETTLE=1.3,OFF=9,CLIMBS=5;
  // KNOWS: after so many metres on its back it knows you. PATIENCE: s before somebody who hangs in its way; then it turns round.
  const KNOWS=6,PATIENCE=7;
  // MEETS: s it waits, level with somebody who stands or hangs beside its way (once on each way; for whom it knows half as long again), BESIDE: so far aside at most (m).
  const MEETS=5.5,BESIDE=7.6;
  // SHOT AT: it draws in within DRAW s; SIGN: s from the shot until it shakes, SHAKE: s so long; LIGHT, ONE: s of that after which a light pick, a single firm one comes out; THROWS: whoever only stands on it; COST: energy to hold on with two; SHY: s until it dares to come out again.
  const DRAW=.38,SIGN=1.15,SHAKE=1.7,LIGHT=.12,ONE=.75,THROWS=.35,COST=16,SHY=4.5;
  // BACK: energy that comes back on it (per s).
  const BACK=7;
  // ---------- its form: a broad plate, highest a little before its middle, long and flat towards its tail: there one hooks in from below ----------
  // P: the plate's outline from above; ROUND: how round its rim is. RISE: how steep its back goes up from the tail: a pick holds in it all the way (it hangs over by 22 degrees there).
  const P=[[-2.95,.95],[-2.15,2.35],[-1.2,2.62],[1.2,2.62],[2.15,2.35],[2.95,.95],[2.62,-1.85],[1.3,-3.0],[0,-3.3],[-1.3,-3.0],[-2.62,-1.85]].map(([x,y])=>[-x,y]),ROUND=.10,HEAD=2.62,TAIL=-3.3,HALF=2.95,TOP=1.24,RISE=.405;
  // Metres to that outline (less than 0: inside).
  function outline(x,y){
    let d=1e18,odd=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j],ex=b[0]-a[0],ey=b[1]-a[1],px=x-a[0],py=y-a[1],k=max(0,min(1,(px*ex+py*ey)/(ex*ex+ey*ey))),u=px-ex*k,v=py-ey*k,e=u*u+v*v;if(e<d)d=e;if(a[1]>y!==b[1]>y&&x<ex*py/ey+a[0])odd=!odd;}
    return odd?-sqrt(d):sqrt(d);
  }
  // How high its back is there.
  const ridge=y=>-smax(-(RISE*(y-TAIL)-.02),-(TOP-.13*max(0,y-.1)),.5),dome=(x,y)=>{const k=min(1.1,abs(x)/HALF),r=ridge(y);return r-.40*k*k*max(0,r-.05);};
  // Metres to it. All is full from its back down to the rock, deep m under its belly: nobody gets under it.
  const DEEP=1.3;
  function solid(x,y,z,deep=DEEP){
    const e=max(abs(x)-3.1,y-2.8,-3.5-y,z-1.6);if(e>1.2)return e;const d=outline(x,y);return max(smax(d,(z-dome(x,y))*.90,ROUND*2),-deep-z);
  }
  // Its way out there.
  function normal(x,y,z,e=.05){const a=solid(x+e,y,z)-solid(x-e,y,z),b=solid(x,y+e,z)-solid(x,y-e,z),c=solid(x,y,z+e)-solid(x,y,z-e);return unit([a,b,c]);}
  // ---------- its legs ----------
  // HIPS: where they come out from under the plate; HOME: where the foot is set down (on the rock), three a side, from before to behind; A: the length of each piece. (Its two arms and its two smallest legs, that hold the plate: crab-look.js.)
  const HIPS=[[2.35,1.35,.30],[2.62,.05,.30],[2.35,-1.25,.28]],HOME=[[5.35,2.75],[5.85,.05],[5.15,-2.85]],A=[2.0,1.55,1.25],SIDES=[1,-1];
  const LEGS=[];for(const s of SIDES)HIPS.forEach((h,i)=>LEGS.push({s,i,hip:[h[0]*s,h[1],h[2]],home:[HOME[i][0]*s,HOME[i][1]],turn:((2-i)/3+(s>0?0:.5))%1}));
  // STRIDE: m that it goes in one round of its legs, SWING: the part of the round a leg is in the air, STEP: s it needs for that, LIFTS: how high (m).
  // It is heavy: the legs go one after the other, from behind to before, the two sides half a round apart: two in the air at most, never two that stand side by side (turn: when in the round each goes).
  const STRIDE=2.1,SWING=.29,STEP=.52,LIFTS=.46;
  const R_A=A;
  // From the hip to the foot: [hip, knee, ankle, tip]. n: out of the rock. The last piece stands nearly upright on the rock, the knee points out.
  function leg(hip,tip,n,bend=1,k=1){
    const A=R_A.map(v=>v*k);
    const d=sub(tip,hip),h=dot(d,n),flat=sub(d,n.map(v=>v*h)),out=unit(flat),ankle=add(add(tip,n,A[2]*.95),out,-A[2]*.34*bend),v=sub(ankle,hip),l=min(A[0]+A[1]-.02,max(abs(A[0]-A[1])+.05,len(v))),u=unit(v),c=(A[0]*A[0]+l*l-A[1]*A[1])/(2*A[0]*l),up=unit(sub(n,u.map(q=>q*dot(n,u))));
    const knee=add(add(hip,u,A[0]*c),up,A[0]*sqrt(max(0,1-c*c)));return [hip,knee,add(hip,u,l),tip];
  }
  // A ray (unit d) and a thick stretch p..q: metres to it, or Infinity.
  function rod(a,d,p,q,r){const ba=sub(q,p),oa=sub(a,p),bb=dot(ba,ba),bd=dot(ba,d),bo=dot(ba,oa),od=dot(oa,d),oo=dot(oa,oa),A=bb-bd*bd,B=bb*od-bo*bd,C=bb*oo-bo*bo-r*r*bb,h=B*B-A*C;let t=Infinity;if(h>=0&&A>1e-9){t=(-B-sqrt(h))/A;const y=bo+t*bd;if(!(y>0&&y<bb))t=Infinity;}for(const e of [p,q]){const o=sub(a,e),b=dot(o,d),c=dot(o,o)-r*r,k=b*b-c;if(k>=0){const s=-b-sqrt(k);if(s>=0&&s<t)t=s;}}return t>=0?t:Infinity;}
  return {NUMBERS,SPAN,FREE,wayOf,add,sub,dot,cross,len,unit,mix,mix3,ease,smax,SPEED,SLOW,ACC,STOP,STAND,LOW,FLAT,REST,WAITS,NEAR,SETTLE,OFF,CLIMBS,KNOWS,PATIENCE,MEETS,BESIDE,DRAW,SIGN,SHAKE,LIGHT,ONE,THROWS,COST,SHY,BACK,P,ROUND,HEAD,TAIL,HALF,TOP,DEEP,outline,ridge,dome,solid,normal,HIPS,HOME,A,LEGS,STRIDE,SWING,STEP,LIFTS,leg,rod};
})();

// ---------- the rock under its way ----------
// o: {k: how large the crab is, F(x, y, z): metres to his rock, place(a, v, w) -> [x, y, z]: a aside, v up, w out, n: the wall's way out, way: [[a, v] ..], top: so far out nothing of him stands (w)}.
// h(a, v): how far out his rock is there (told once, each G m); at(s): where its way is after s metres; lie(s) -> {o, X, Y, N}: how it lies there: its middle on the rock, its axes.
function crabGround(o){
  const R=crabRules,{min,max,hypot,floor,ceil,abs,atan2,sin,cos,exp}=Math,{add,sub,dot,cross,unit,mix,mix3}=R,{F,place,n}=o,k=o.k||1,G=o.G||.3,W=7*k,s0=[n[2],0,-n[0]],UP=[0,1,0];
  // The way, its corners rounded: a point every DS m.
  const DS=.25,raw=[];for(let i=1;i<o.way.length;i++){const [a,b]=o.way[i-1],[c,d]=o.way[i],l=hypot(c-a,d-b),m=ceil(l/.1);for(let k=0;k<m;k++)raw.push([mix(a,c,k/m),mix(b,d,k/m)]);}raw.push(o.way[o.way.length-1].slice());
  const soft=raw.map((p,i)=>{let a=0,b=0,w=0;for(let j=-14;j<=14;j++){const q=raw[max(0,min(raw.length-1,i+j))],k=exp(-j*j/70);a+=q[0]*k;b+=q[1]*k;w+=k;}return [a/w,b/w];});soft[0]=raw[0];soft[soft.length-1]=raw[raw.length-1];
  const way=[soft[0]];let left=DS;for(let i=1;i<soft.length;i++){let [a,b]=soft[i-1];const [c,d]=soft[i];for(let l=hypot(c-a,d-b);l>=left;l=hypot(c-a,d-b)){const k=left/l;a=mix(a,c,k);b=mix(b,d,k);way.push([a,b]);left=DS;}left-=hypot(c-a,d-b);}
  const long=(way.length-1)*DS;
  // His rock, once, wherever it can set a foot.
  const a0=min(...way.map(p=>p[0]))-W,a1=max(...way.map(p=>p[0]))+W,v0=min(...way.map(p=>p[1]))-W,v1=max(...way.map(p=>p[1]))+W,nu=ceil((a1-a0)/G)+1,nv=ceil((v1-v0)/G)+1,H=new Float32Array(nu*nv);
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=a0+i*G,v=v0+j*G;let w=o.top,d=0;for(let n=0;n<160&&w>o.top-24;n++){d=F(...place(a,v,w));if(d<.004)break;w-=max(.006,d*.8);}H[j*nu+i]=w>o.top-24?w:NaN;}
  // (Where there is none, past his edge: as the nearest.)
  for(let n=0;n<40;n++){let bad=0;for(let i=0;i<H.length;i++)if(H[i]!==H[i]){let s=0,m=0;for(const k of [i-1,i+1,i-nu,i+nu])if(H[k]===H[k]&&H[k]!==undefined){s+=H[k];m++;}if(m)H[i]=s/m-.15;else bad++;}if(!bad)break;}
  const h=(a,v)=>{const x=max(0,min(nu-1.001,(a-a0)/G)),y=max(0,min(nv-1.001,(v-v0)/G)),i=x|0,j=y|0,p=x-i,q=y-j,k=j*nu+i;return (H[k]*(1-p)+H[k+1]*p)*(1-q)+(H[k+nu]*(1-p)+H[k+nu+1]*p)*q;};
  const at=s=>{const x=max(0,min(way.length-1.001,s/DS)),i=x|0,k=x-i,p=way[i],q=way[i+1];return [mix(p[0],q[0],k),mix(p[1],q[1],k),atan2(q[0]-p[0],q[1]-p[1])];};
  // How it lies: a plane through the rock under it, as high as the highest lump under its belly, and all that soft along the way.
  const lies=way.map((p,i)=>{
    const t=max(-.42,min(.42,at(i*DS)[2])),c=cos(t),s=sin(t),h0=(x,y)=>h(p[0]+(x*c+y*s)*k,p[1]+(y*c-x*s)*k)/k;let m=0,gx=0,gy=0,xx=0,yy=0,n=0;const l=[];
    for(let x=-3.6;x<=3.61;x+=.9)for(let y=-3;y<=3.01;y+=.75){const w=h0(x,y);l.push([x,y,w]);m+=w;gx+=x*w;gy+=y*w;xx+=x*x;yy+=y*y;n++;}m/=n;gx=max(-.3,min(.3,gx/xx));gy=max(-.3,min(.3,gy/yy));
    let up=0;for(let x=-2.7;x<=2.71;x+=.3)for(let y=-3;y<=2.71;y+=.3)if(R.outline(x,y)<.1)up=max(up,h0(x,y)-m-gx*x-gy*y-(abs(x)>2.2||y>2.1?.30:0));return [(m+up)*k,gx,gy,t];});
  const lift=lies.map((q,i)=>{let m=-1e9;for(let j=-2;j<=2;j++)m=max(m,lies[max(0,min(lies.length-1,i+j))][0]);return m;});
  const smooth=lies.map((q,i)=>{const o=[0,0,0,0];let w=0;for(let j=-9;j<=9;j++){const e=max(0,min(lies.length-1,i+j)),k=exp(-j*j/22);w+=k;o[0]+=k*lift[e];for(let m=1;m<4;m++)o[m]+=k*lies[e][m];}return o.map(v=>v/w);});
  const frames=way.map((p,i)=>{const [w,gx,gy,t]=smooth[i],c=cos(t),s=sin(t),ga=gx*c+gy*s,gv=-gx*s+gy*c,N=unit(add(add(n,s0,-ga),UP,-gv)),y0=add(s0.map(v=>v*s),UP,c),Y=unit(sub(y0,N.map(v=>v*dot(y0,N)))),X=cross(Y,N);return {o:place(p[0],p[1],w),X,Y,N};});
  // From a place of his part to [a, v]; onto the rock there; the rock's way out.
  const av=p=>[p[0]*s0[0]+p[2]*s0[2],p[1]],on=(a,v)=>place(a,v,h(a,v)),up=(a,v,e=.45)=>unit(add(add(n,s0,-(h(a+e,v)-h(a-e,v))/(2*e)),UP,-(h(a,v+e)-h(a,v-e))/(2*e)));
  // (deep: so far under its belly the lowest rock lies there.)
  const deeps=frames.map((f,i)=>{let d=0;for(let x=-3;x<=3;x+=1)for(let y=-3.3;y<=2.7;y+=1){const p=add(add(f.o,f.X,x*k),f.Y,y*k),[a,v]=av(p);d=max(d,dot(sub(p,place(a,v,h(a,v))),f.N));}return d/k;});
  function lie(s){const x=max(0,min(frames.length-1.001,s/DS)),i=x|0,k=x-i,a=frames[i],b=frames[i+1],N=unit(mix3(a.N,b.N,k)),y=mix3(a.Y,b.Y,k),Y=unit(sub(y,N.map(v=>v*dot(y,N))));return {o:mix3(a.o,b.o,k),X:cross(Y,N),Y,N,deep:mix(deeps[i],deeps[i+1],k)};}
  return {h,at,lie,long,av,on,up,way,s:s0,n,grid:{a0,v0,nu,nv,G,H},place};
}

// ---------- what it does ----------
// o: {ground: crabGround, k: how large, speed, rest, from: 0..1 of its way: where it begins, rand}.
// update(dt, y, him): y: whoever climbs, in the metres of his part: {feet: [x, y, z], head: [x, y, z], on: a pick of theirs is in it, or they stand on it, firm: so many firm picks in it, light: light ones, stands}; or null: nobody is near; him: {on: he moves, near: he is about to, rest: thrown or fallen: no danger now}.
// c: {st: 'rest', 'walk', 'duck', 'shake', 'shy'; s: metres along its way, dir: 1 up, -1 down, v: m/s, tuck: 0..1 drawn in, grip: 0..1 it holds on, bow: 0..1 it lowers its tail for you, look: [aside, up] where its eyes look, knows, stopped: s it has stood before somebody}. events: {type, ..}.
// B: how it lies now, was: how it lay a step ago; into(p): a place of his part in its metres, out(q): and back; carry(p): where a place on it has gone in this step; F(x, y, z, most): metres to it.
function crabWalker(o){
  const R=crabRules,{min,max,abs,hypot,sin,cos,exp,sign,sqrt,PI}=Math,{add,sub,dot,cross,unit,mix,mix3,ease,len}=R,K=o.ground,k=o.k||1,SPEED=o.speed||R.SPEED,REST=o.rest||R.REST,FROM=(o.from||0)*K.long,STEP=R.STEP*max(.55,min(1.3,k*R.SPEED/SPEED)),events=[];
  const c={st:'rest',t:0,s:FROM,dir:o.from>.5?-1:1,v:0,phase:0,lift:R.STAND,tuck:0,grip:0,bow:0,jit:0,knows:false,trust:0,rides:0,ride:0,aboard:0,high:-9,off:9,stopped:0,rest:REST*.5,look:[0,.2],eyes:1,clock:0,nod:0,shots:0,shook:0,blocked:false,cuts:[],claw:0,meet:0,met:false,sees:false,side:0,scared:0,sink:0,hit:0,lean:0};
  const tell=(type,e={})=>{if(events.length>80)events.shift();events.push({type,c,...e});};
  // How it lies: on its way, as high as it stands, its tail lowered, shaking.
  function lies(s=c.s,lift=c.lift){
    const q=K.lie(s),w=c.clock,j=c.jit,go=min(1,c.v/(.6*SPEED)),tail=.075*c.bow+.011*sin(c.phase*4*PI+.6)*go,roll=.022*c.lean-.095*c.side+.016*j*sin(w*57),yaw=.013*sin(c.phase*2*PI)*go+.020*j*sin(w*49+1);
    const turn=(a,b,k)=>[add(a.map(v=>v*cos(k)),b,sin(k)),add(b.map(v=>v*cos(k)),a,-sin(k))];let {X,Y,N}=q;[Y,N]=turn(Y,N,tail);[X,N]=turn(X,N,roll);[X,Y]=turn(X,Y,yaw);
    const up=lift+.022*sin(c.phase*4*PI)*go-.030*c.sink*k-.10*c.bow-.10*abs(c.side)+.012*sin(w*1.5)*(1-c.tuck);return {o:add(add(add(q.o,q.N,up*k),X,(.045*j*sin(w*61)+.28*c.side)*k),Y,.03*j*sin(w*43)*k),X,Y,N,deep:q.deep+up+1};
  }
  let B=lies(),was=B;
  const into=(p,b=B)=>{const d=sub(p,b.o);return [dot(d,b.X)/k,dot(d,b.Y)/k,dot(d,b.N)/k];},out=(q,b=B)=>add(add(add(b.o,b.X,q[0]*k),b.Y,q[1]*k),b.N,q[2]*k),carry=p=>out(into(p,was)),turned=v=>{const q=[dot(v,was.X),dot(v,was.Y),dot(v,was.N)];return add(add(B.X.map(w=>w*q[0]),B.Y,q[1]),B.N,q[2]);};
  function F(x,y,z,most=1e9){const a=x-B.o[0],b=y-B.o[1],d=z-B.o[2],r=a*a+b*b+d*d;if(r>49*k*k)return sqrt(r)-4.7*k;const w=k*R.solid((a*B.X[0]+b*B.X[1]+d*B.X[2])/k,(a*B.Y[0]+b*B.Y[1]+d*B.Y[2])/k,(a*B.N[0]+b*B.N[1]+d*B.N[2])/k,B.deep);return w<most?w:most;}
  // ---------- its feet ----------
  // Where a foot is set down if it lies so: on the rock; not on whoever hangs there.
  const SPOTS=[[1,0],[.84,0],[.84,.8],[.84,-.8],[.68,0],[.68,1.1],[.68,-1.1],[.54,0],[.50,1.5],[.50,-1.5]],REACH=R.A[0]+R.A[1]+R.A[2]*.62;let guest=null;
  function plant(l,b,ahead=0){
    // (Its own place first; where the rock is too deep there for its leg, nearer, or a little before or behind.)
    const hip=out(l.hip,b);let best=null,far=1e9;for(const [x,y] of SPOTS){const q=add(add(b.o,b.X,l.home[0]*k*x),b.Y,(l.home[1]*x+y)*k+ahead);let [a,v]=K.av(q);
      if(guest)for(const h of [guest.feet,guest.mid]){const [x,y]=K.av(h),d=hypot(a-x,v-y);if(d<.95){const f=(.95-d)/(d||1);a+=(a-x||.1*l.s)*f;v+=(v-y)*f;}}
      const p=add(K.on(a,v),K.up(a,v),-.05*k),d=len(sub(p,hip))/k;if(d<REACH)return p;if(d<far){far=d;best=p;}}
    return best;
  }
  const feet=R.LEGS.map(l=>{const p=plant(l,B);return {l,at:p,from:p,to:p,t:1,air:0,high:0,in:null};});
  // How high a foot is in its step (0..1): up fast, down with its weight. It goes over what is in its way: as high as that needs.
  const airOf=t=>t<.42?ease(0,.42,t):1-((t-.42)/.58)**1.7,overOf=t=>ease(.10,.90,t);
  function sets(f,to){
    f.from=f.at;f.to=to;f.t=0;f.high=R.LIFTS*k;for(const t of [.15,.22,.3,.4,.5,.6,.7,.8,.88]){const q=mix3(f.from,to,overOf(t)),[a,v]=K.av(q),need=dot(sub(K.on(a,v),q),B.N)+.10*k*sin(PI*t);f.high=min(2.4*k,max(f.high,need/max(.12,airOf(t))));}
  }
  function steps(dt,moved){
    c.phase+=moved/(R.STRIDE*k);
    for(const f of feet){
      const {l}=f;if(f.t<1){f.t=min(1,f.t+dt/STEP);f.air=airOf(f.t);f.at=add(mix3(f.from,f.to,overOf(f.t)),B.N,f.high*f.air);if(f.t>=1){f.air=0;f.at=f.to;c.hit=min(1.2,c.hit+.8);tell('step',{at:f.to,n:B.N,i:l.i,s:l.s});}continue;}
      // Its turn to go (one half of them, then the other); as it stands: whoever is far from its place goes there.
      const u=c.phase+l.turn,q=u-Math.floor(u),want=plant(l,B),d=len(sub(want,f.at))/k,busy=feet.some(g=>g.t<1&&(g.l.s===l.s?abs(g.l.i-l.i)===1:g.l.i===l.i))||feet.filter(g=>g.t<1).length>1;
      if(busy)continue;if(moved&&q<R.SWING*.6&&d>.25||!moved&&c.v<.02&&c.tuck<.05&&d>.42||d>1.35){const lead=moved?sign(moved)*(R.STRIDE*k*(1-R.SWING)*.5+c.v*STEP):0;sets(f,plant(l,B,lead));}
    }
  }
  // ---------- somebody in its way ----------
  // In its metres: is it free to go so far that way? Nobody is ever pushed: it does not take a step that would touch.
  const body=y=>[y.feet,mix3(y.feet,y.head,.35),mix3(y.feet,y.head,.7),y.head];
  function ahead(y,dir){
    if(!y||y.on)return 9;let g=9;for(const p of body(y)){const [x,w,z]=into(p);if(z>2.7||z<-1.5-B.deep||abs(x)*k>R.HALF*k+.9)continue;const past=dir>0?w<R.HEAD-.4:w>R.TAIL+.4;if(past)continue;g=min(g,dir>0?(w-R.HEAD)*k-1.5:(R.TAIL-w)*k-.34);/* (Down: its tail comes to a hand over your head: so one can reach it.) */}
    return g;
  }
  const touches=(y,b)=>{if(!y||y.on)return false;for(const p of body(y)){const now=R.solid(...into(p),B.deep),next=R.solid(...into(p,b),b.deep);if(next*k<.46&&next<now-1e-5)return true;}return false;};
  // Beside its way, near enough to come over: how far it still has to go until it is level with them (m); null: nobody, or it is no moment for it.
  function beside(y){
    if(!y||y.on||c.scared>0||c.dir<0&&c.s<4*k||c.dir>0&&K.long-c.s<2.5*k)return null;const [x,w,z]=into(mix3(y.feet,y.head,.5)),a=abs(x)*k,m=w*k*c.dir-.5*k;
    return a<R.HALF*k+.9||a>R.BESIDE*max(1,k)||abs(z)*k>4.5||m>7||m<-1.2*k?null:max(0,m);
  }
  // ---------- each step ----------
  const go=(st,e)=>{c.st=st;c.t=0;tell(st,e);},toward=(a,b,k)=>a+(b-a)*k;
  function update(dt,y,him={}){
    c.clock+=dt;c.t+=dt;guest=y&&!y.on?{...y,mid:mix3(y.feet,y.head,.5)}:null;const on=!!(y&&y.on),holds=!!him.on||!!him.near;
    // Who rides, for how long, how far. The first time it learns to know you.
    if(on){if(c.off>.5){c.aboard=0;tell('on');}c.aboard+=dt;c.off=0;}else{c.off+=dt;if(c.off>.5&&c.aboard>0){if(c.ride>3)c.rides++;c.aboard=0;c.ride=0;tell('off');}}
    const gap=y?len(sub(mix3(y.feet,y.head,.5),B.o)):99,friend=c.knows&&!!y&&gap<R.NEAR;
    // It holds on tight as long as he moves; it feels it before you do.
    if(holds&&c.grip<.02)tell('grip');c.grip=toward(c.grip,holds?1:0,1-exp(-dt*(holds?9:3.4)));
    const hidden=c.st==='duck'||c.st==='shake'||c.st==='shy'&&c.t<R.SHY;c.tuck=hidden?min(1,c.tuck+dt/R.DRAW):max(0,c.tuck-dt/1.6);
    let v=0;
    c.scared=max(0,c.scared-dt);{const t=y&&!on&&!holds&&c.tuck<.05&&(c.meet&&!c.met||c.st==='rest'&&friend&&abs(into(y.head)[0])>2)?sign(into(y.head)[0]):0;c.side=toward(c.side,t,1-exp(-dt*(t?1.7:2.6)));}
    if(c.st==='rest'){
      c.meet=0;c.met=c.sees=false;if(!(on&&holds))c.rest-=dt;const top=c.dir<0,end=top?c.s:0;
      if(on){if(top){const stay=REST-max(REST,R.OFF),h=into(y.head)[1];if(h>c.high+.2){c.high=h;c.rest=max(c.rest,stay+R.CLIMBS);}if(c.ride>1?c.rest<stay:c.rest<0&&c.aboard>R.SETTLE)leave();}/* (ride: so far it has carried them: they want off; else down with it) */else if(c.aboard>R.SETTLE)leave();}
      else if(c.rest<0&&!(friend&&c.rest>-R.WAITS))leave();
    }else if(c.st==='walk'){
      const left=c.dir>0?K.long-c.s:c.s,g=ahead(y,c.dir);v=holds?0:min(SPEED,sqrt(2*.9*max(0,left))+.05);
      if(friend&&!on&&gap<6&&c.stopped<R.PATIENCE)v=min(v,R.SLOW,SPEED);
      // Somebody beside its way: it stops level with them, looks at them, lowers that side of its plate, and waits a little: come over.
      const by=c.met||holds?null:beside(y);c.sees=by!==null&&by<5;if(by!==null){v=min(v,sqrt(1.5*by)+.03);if(by<.12){v=0;if(!c.meet)tell('meets',{s:sign(into(y.head)[0])});c.meet+=dt;if(c.meet>R.MEETS*(c.knows?1.5:1))c.met=true;}}else if(c.meet&&!holds&&!(on&&c.aboard<R.SETTLE)){c.meet=0;c.met=true;}
      if(on&&c.meet&&c.aboard<R.SETTLE)v=0;
      const stop=g<c.v*c.v/(2*R.STOP)+.04;c.blocked=stop;if(stop){v=0;if(!holds){if(!c.stopped)tell('stops');c.stopped+=dt;}}else if(c.v>.3)c.stopped=0;
      if(left<.03||stop&&left<1.6&&c.stopped>1.2){c.dir=-c.dir;c.rest=REST;c.stopped=0;c.blocked=false;c.high=on?into(y.head)[1]:-9;go('rest',{top:c.dir<0});}
      else if(c.stopped>R.PATIENCE&&!holds){c.stopped=0;c.dir=-c.dir;tell('turns');}
    }else if(c.st==='duck'){if(c.t>=R.SIGN&&!holds&&!him.rest){c.shook=0;go('shake');}}
    else if(c.st==='shake'){
      const k=c.t;
      // Hold on or fall: a light pick comes out at once, a single firm one soon, two hold.
      if(y&&on){if(y.light&&k>R.LIGHT)tell('loose',{which:'light'});if(k>R.ONE&&y.firm===1&&!y.stands){tell('loose',{which:'all'});c.fell=true;}if(k>R.THROWS&&y.stands&&!y.firm){tell('throws');c.fell=true;}if(y.firm)tell('tires',{by:R.COST*dt/R.SHAKE});}
      // (Whom it has thrown off can catch hold of it again: it stops at once.)
      if(k>=R.SHAKE||him.on||c.fell){c.fell=false;go('shy');}
    }else if(c.st==='shy'&&c.t>R.SHY+1.4)go(c.after||'walk');
    c.jit=toward(c.jit,c.st==='shake'?ease(0,.18,c.t)*ease(R.SHAKE,R.SHAKE-.3,c.t):c.st==='duck'?.10*ease(.45,R.SIGN,c.t):0,1-exp(-dt*22));
    // Its tail goes down for a friend who is still under it.
    c.bow=toward(c.bow,c.st==='rest'&&c.dir>0&&friend&&!on&&c.tuck<.1&&!holds?1:0,1-exp(-dt*2.4));
    // How fast, how high; never into anybody.
    c.v=c.v<v?min(v,c.v+R.ACC*dt):max(v,c.v-R.STOP*dt);const s=max(0,min(K.long,c.s+c.dir*c.v*(1+.10*sin(c.phase*12*PI))*dt)),lift=toward(c.lift,mix(mix(R.STAND,R.LOW,c.grip),R.FLAT,c.tuck),1-exp(-dt*9));
    was=B;let next=lies(s,lift);
    if(touches(guest,next)){next=lies(c.s,min(c.lift,lift));if(touches(guest,next)){next=B;c.v=0;}else c.lift=min(c.lift,lift);c.blocked=true;c.v=0;B=next;steps(dt,0);}
    else{const d=s-c.s;c.s=s;c.lift=lift;B=next;steps(dt,d);if(on){c.ride+=abs(d);if(!c.knows&&c.ride>R.KNOWS){c.knows=true;tell('knows');}}}
    // Its eyes: to you, if it knows you, carries you, or you are in its way; else ahead, slowly from side to side.
    {let a=.5*sin(c.clock*.37)+.2*sin(c.clock*.91),b=c.dir>0?.35:-.5;if(y&&gap<R.NEAR&&(on||friend||c.stopped>0||c.sees)&&(!on||c.aboard<4||c.clock%9<2.6)){const q=sub(into(y.head),[0,R.HEAD,.8]);a=Math.atan2(q[0],max(.3,q[2]+1.2));b=Math.atan2(q[1],hypot(q[0],q[2])+.6);}const k=1-exp(-dt*3.2);c.look=[toward(c.look[0],max(-1.3,min(1.3,a)),k),toward(c.look[1],max(-1.3,min(1.2,b)),k)];}
    c.hit*=exp(-dt*6);c.sink=toward(c.sink,c.hit,1-exp(-dt*9));{let l=0;for(const f of feet)if(f.t<1)l+=f.l.s*f.air;c.lean=toward(c.lean,l,1-exp(-dt*5));}
    c.eyes=toward(c.eyes,(1-c.tuck)*(1-.45*c.grip),1-exp(-dt*(c.tuck>.1?14:4)));
  }
  function leave(){c.stopped=0;go('walk');tell(c.dir>0?'up':'down');}
  // A bullet: it draws in; and after the sign it shakes. (While it is hidden no second one begins; as it comes out again it is as before.)
  function shot(at,n){
    c.shots++;tell('clang',{at,n});if(c.st==='duck'||c.st==='shake')return false;if(c.st==='shy'&&c.t<.8)return false;
    if(c.st!=='shy')c.after=c.st;c.knows=false;c.ride=0;c.meet=0;c.met=true;c.sees=false;c.scared=40;go('duck',{at});return true;
  }
  // The nearest of its legs along a ray, before most: metres, or Infinity. (Its body is a solid: the ray meets it as rock.)
  function legHit(a,d,most=99){let b=Infinity;for(const f of feet){const l=joints(f);for(let i=1;i<4;i++){const t=R.rod(a,d,l[i-1],l[i],[.30,.22,.13][i-1]*k);if(t<b)b=t;}}return b<most?b:Infinity;}
  // Its legs: drawn in as it hides: the feet close to its rim.
  // (Drawing in and coming out, too, each foot is lifted and set down, one after the other, and stays there while it shakes: none is dragged.)
  function joints(f){
    const l=f.l,n=B.N,h=out(l.hip);if(c.tuck<.001){f.in=null;return R.leg(h,f.at,n,1,k);}
    if(!f.in){const q=K.lie(c.s),[a,v]=K.av(add(add(q.o,q.X,l.home[0]*.72*k),q.Y,l.home[1]*.76*k));f.in=add(K.on(a,v),K.up(a,v),-.05*k);}
    const e=ease(l.turn*.5,l.turn*.5+.5,c.tuck);return R.leg(h,add(mix3(f.at,f.in,ease(.12,.88,e)),n,.34*k*sin(PI*e)),n,1+e,k);
  }
  function home(all=true){Object.assign(c,{st:'rest',t:0,s:FROM,dir:o.from>.5?-1:1,v:0,tuck:0,grip:0,bow:0,jit:0,aboard:0,off:9,stopped:0,rest:REST*.5,ride:0,meet:0,met:false,side:0,scared:0});if(all)c.knows=false;c.lift=R.STAND;B=was=lies();for(const f of feet){f.at=f.from=f.to=plant(f.l,B);f.t=1;f.air=0;}events.length=0;}
  return {k,c,events,update,shot,legHit,joints,feet,F,into,out,carry,turned,home,ground:K,get B(){return B;},get was(){return was;}};
}

function crab(level,list,o={}){
  // level.crabs: {all: [{e: its entry, w: its walker, ..}], holds(m): his moves on whoever hangs on one (full-room.js, giant-room.js), set(list)}.
  if(level.crabs){level.crabs.list.push(...list);return level;}// (called more than once: all in one)
  const H=level.crabs={all:[],list:[...list],o,holds:m=>holdsOf(m),set:null,stands:false};let room=null;const STILL=[0,0,0];
  const held=()=>{const s=room&&room.climb.state;return !!s&&s.mode==='hang'&&!s.footed&&s.hands.some(h=>h.st==='stuck'&&h.deep&&h.crab);},picks=()=>room?room.climb.state.hands.filter(h=>h.st==='stuck'):[];
  // It holds on for you: a firm pick in its back holds, whatever he does, and hanging there costs nothing.
  function holdsOf(m){const {drag,blow,heave,front,tires}=m;m.drag=()=>held()?STILL:drag();m.blow=()=>held()?STILL:blow();m.heave=()=>held()?0:heave();m.tires=c=>held()?0:tires?tires(c):carryRules.tires(c);
    m.front=()=>{const l=picks();return l.length>0&&l.every(h=>h.crab)||!!front&&front();};}
  const demo=level.demo;level.demo=(scene,p,fight)=>crabPlay(scene,p,fight,level,H,o,room=demo(scene,p,fight),q=>{room=q;});return level;
}

// (To try it on him: ?level=veteran&crab=1, 10 m over the first camp; crab=2: a second one over the garden; crab=3: a small one, too. du, dv: metres from the first camp.)
crab.try=(level,n,q)=>crab(level,[[0,10,-12,20,1],[-14,54,12,20,1],[12,54,-6,14,.7]].slice(0,n).map(([a,b,turn,long,size])=>({u:q.camps[0].u+a,v:q.camps[0].v+b,turn,long,size,wall:q.id})));

// ---------- in the game: where they are, what they do to you, what you do to them ----------
function crabPlay(scene,p,fight,level,H,o,room,own){
  own(room);const R=crabRules,{sin,cos,min,max,hypot,random,exp,sqrt,PI}=Math,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,K=level.space,say=(n,...a)=>{if(typeof audio!=='undefined'&&audio[n])audio[n](...a);},{add,sub,dot}=R;
  // (m: a Matrix4's elements: a place, a way, told in another frame.)
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  // ---------- one after the other: its wall, the rock under its way, its walker. to: your frame -> his part's metres, fro: back. (On the small leg both are the same: there it is he who stands still.) ----------
  function make(e){
    const q=level.walls?e.wall?level.walls.find(w=>w.id===e.wall)||level.walls[0]:level.walls[0]:null,W=o.wall||wallOf(q),n=q&&body?body.part(q.part):null,k=e.size||1,s=W.s||[W.n[1],-W.n[0]],flip=s[0]*W.n[1]-s[1]*W.n[0]<0?-1:1;
    const ground=crabGround({k,F:W.F,n:[W.n[0],0,W.n[1]],top:W.top,G:e.size>1.2?.4:.3,place:(a,v,w)=>W.place(a*flip,v,w),way:R.wayOf(e).map(([u,v])=>[u*flip,v])});
    return {e,q,n,W,to:I,fro:I,on:n===null,w:crabWalker({ground,k,speed:e.speed,rest:e.rest,from:e.from}),look:null};
  }
  // (Its wall as the workers cut it: far from what is made there it is told as metres to its plain face.)
  function wallOf(q){const S=journeyRock.at(q),F=(x,y,z)=>S.at(x,y,z,()=>{const [u,v]=S.uv(x,y,z);return (x*q.n[0]+z*q.n[1]-(S.base?S.base(u,v):S.high?S.high(u,v):0))*.7;});let top=-1e9;return {n:q.n,s:q.s,F,place:(u,v,w)=>[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u],get top(){if(top<-1e8)for(const e of H.list)if(!e.wall||e.wall===q.id)for(const [u,v] of R.wayOf(e))for(const a of [-5,0,5])top=max(top,(S.high?S.high(u+a,v):S.base(u+a,v))+9);return top;}};}
  const chain=[];
  function set(list){
    for(const c of H.all)if(c.look)c.look.gone();H.list=list;H.all=list.map(make);
    // What they are for hands, feet and shots: solids that go. (near.js: S.also; the small leg: level.F.more.)
    if(near){near.S.also=(near.S.also||[]).filter(m=>!m.crab);for(const c of H.all)near.S.also.push({crab:true,part:c.n,F:c.w.F});}else level.F.more=H.all.length?(x,y,z,d)=>{for(const c of H.all){const e=c.w.F(x,y,z,d);if(e<d)d=e;}return d;}:null;
    for(const c of H.all)c.look=scene&&typeof crabLook!=='undefined'?crabLook(scene,level,c):null;
  }
  H.set=set;set(H.list);
  function turn(c){if(c.n===null)return true;const q=near.parts.get(c.n);c.on=!!(q&&q.e);if(c.on){c.to=q.at.elements;c.fro=q.back.elements;}return c.on;}
  const mine=c=>c.on&&(c.n===null||body.S.here===c.n);
  // The crab at a place of yours, or null: none, or the rock is nearer.
  const bare=(c,q)=>{if(c.n===null)return level.rock(q[0],q[1],q[2]);const n=near.parts.get(c.n);return n?near.own(n,q[0],q[1],q[2]):99;};
  function whose(q,most=.16){for(const c of H.all){if(!c.on)continue;const a=spot(c.to,[q.x,q.y,q.z]),d=c.w.F(...a);if(d<most&&d<bare(c,a)+.02)return c;}return null;}
  // ---------- what a pick meets: the crust on its back holds as rock does ----------
  const surface=level.surface;level.surface=(q,n)=>whose(q)?{kind:'crust',tile:-1,lean:n.y<-.3}:surface(q,n);
  const may=level.mayEdge;level.mayEdge=(x,y,z)=>{const c=whose({x,y:y-.05,z},.2);if(c){const [a,b]=c.w.into(spot(c.to,[x,y,z]));return Math.abs(a)<1.75&&b>R.HEAD-1;}return !may||may(x,y,z);};
  // A pick in it: moss, rust, scale fly, not stone; its hole goes with it.
  // (With bombs in the room its fx are the bombs': the climbing's are then its chips, bomb-room.js.)
  const fx=[room.chips,room.fx].find(f=>f&&typeof f.chips==='function'&&f.mark);if(fx){const {chips,dust,mark,scratch}=fx,on=(q,e=.25)=>q?whose(q,e):null,TINT=[[.24,.30,.10],[.27,.13,.06],[.33,.34,.36]];
    fx.chips=(q,n,m,a)=>a&&a.tint||!on(q)?chips(q,n,m,a):TINT.forEach(t=>chips(q,n,Math.ceil(m/3),{...a,tint:t}));fx.dust=(q,n,m,a)=>on(q)?dust(q,n,m,{...a,tint:[.45,.40,.30]}):dust(q,n,m,a);
    fx.mark=(e,d)=>{const c=d&&d.at&&on(d.at);if(!c)return mark(e,d);if(e==='bite'||e==='chip'){c.w.c.cuts.unshift(c.w.into(spot(c.to,[d.at.x,d.at.y,d.at.z])));c.w.c.cuts.length=min(8,c.w.c.cuts.length);if(e==='bite')hear(c,'bite',[d.at.x,d.at.y,d.at.z]);}};fx.scratch=(i,a,b,n)=>{if(!on(b))scratch(i,a,b,n);};}
  // ---------- your arms while it carries you ----------
  // (climb.js: bend.) The game pulls each arm straight to a shoulder behind the view: looking at its legs, a long pipe lay across the picture. Here you hang close to it, elbows bent and low, and they give with its steps.
  const V3=scene?THREE.Vector3:null,arm={t:0,a:[0,0],b:[0,0]},SIDE=-.05,DOWN=.90,OUT=.05,own2=[0,1].map(()=>({s:scene?new V3():null,was:null}));
  function sways(dt){const c=S.rides&&C().mode==='hang'&&!S.stands?S.rides.w.c:null;arm.t+=((c?1:0)-arm.t)*min(1,dt*6);const go=c?min(1,c.v/.7):0,to=c?[c.lean*.055*go,sin(c.phase*4*PI)*.045*go+.012*sin(c.clock*1.7)+.05*c.jit*sin(c.clock*41)]:[0,0];for(let i=0;i<2;i++){let n=Math.ceil(dt*120);const h=dt/max(1,n);for(;n>0;n--){arm.b[i]+=(90*(to[i]-arm.a[i])-11*arm.b[i])*h;arm.a[i]+=arm.b[i]*h;}}}
  if(room.arms&&V3){const e=new V3();room.arms.bend=(P,i,h,Q)=>{const o=own2[i];if(!o.was)o.was=P.shoulder;if(arm.t<.004||h.st!=='stuck'){P.shoulder=o.was;return;}
    const m=i?1:-1,l=hypot(h.n.x,h.n.z)||1,nx=h.n.x/l,nz=h.n.z/l,put=(v,a,b,c)=>{v.set(nz*m*a+nx*c,b,-nx*m*a+nz*c).applyQuaternion(Q);v.x*=m;return v;};
    P.elbow.lerp(put(e,SIDE+arm.a[0]*m,-DOWN+arm.a[1]*(i?1:.7),OUT+.4*arm.a[0]),arm.t);P.shoulder=o.s.copy(o.was).lerp(put(e,.10+.5*arm.a[0]*m,-.50+.5*arm.a[1],.05),arm.t);P.bones=[.50,.50];};
    // (Where one sees the elbow: round, not two pipes cut off and put together.)
    for(const a of room.arms.arms){const up=a.axe.group.children.find(o=>{if(!o.geometry)return false;o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;return b.max.y>.9&&b.min.y<-.02;}),put=a.axe.apply;if(!up)continue;const knob=new THREE.Mesh(new THREE.SphereGeometry(.0415,18,12),up.material);knob.visible=false;knob.frustumCulled=false;a.axe.group.add(knob);a.axe.apply=(...q)=>{const r=put(...q);knob.visible=up.visible&&arm.t>.05;knob.position.copy(up.position);return r;};}}
  // ---------- a shot: it rings off its plate, or off a leg, and hurts nothing; but it frightens it ----------
  const scan=fight.hitScan;let aimed=null,shots=0;fight.hitScan=(ray,...a)=>{
    const h=scan(ray,...a);aimed=null;if(h.what==='target')return h;let far=h.dist;for(const c of H.all){if(!c.on)continue;const t=c.w.legHit(spot(c.to,ray.origin.toArray()),way(c.to,ray.direction.toArray()),far);if(t<far){far=t;aimed=c;}}
    const q=ray.origin.clone().addScaledVector(ray.direction,far);if(!aimed&&h.what==='rock')aimed=whose(q,.2);if(aimed)aimed={c:aimed,at:q.toArray(),n:ray.direction.toArray().map(v=>-v)};return far<h.dist?{...h,dist:far,what:'rock'}:h;};
  function gun(){const n=C().gun.shots;if(n>shots&&aimed)aimed.c.w.shot(spot(aimed.c.to,aimed.at),way(aimed.c.to,aimed.n));if(n!==shots)aimed=null;shots=n;}
  // ---------- the hints (the arms' five stay the last) ----------
  const base=level.hints.length-5,part=level.part,urgent=level.urgent;let hint=-1,left=0;level.hints.splice(base,0,'You frightened it: it will shake! Hold on with both picks','It knows you now: it waits for you','Something hangs in its way: it waits','It has seen you: it waits for you to come over');
  const tell=(i,s)=>{hint=i;left=s;};level.part=q=>left>0?base+hint:part(q);level.urgent=()=>left>0&&hint===0||!!urgent&&urgent();
  // ---------- each step ----------
  const him={on:false,near:false,rest:false},none={};let puts=near?near.S.puts||0:0,anew=false,fell=0,thrown=body?body.jolts.thrown:0;
  function giant(dt){const M=body?body.jolts.M:room.course&&room.course.M;if(!M)return;him.on=M.S.moves.some(q=>q.t0<=M.S.t&&q.m.jolts.length);him.near=!him.on&&!!M.tell();const s=C(),air=s.mode==='free'&&!p.ground;if(air&&p.vy<-6)fell=2;else if(!air)fell=max(0,fell-dt);him.rest=fell>0;}
  const under=()=>p.ground?whose({x:p.x,y:p.y-.05,z:p.z},.22):null;
  function climber(c){
    const s=C(),l=s.hands.filter(h=>h.st==='stuck'),at=[p.x,p.y,p.z],firm=l.filter(h=>h.crab===c&&h.deep).length,light=l.filter(h=>h.crab===c&&!h.deep).length,stands=!!S.stands&&S.stands===c;
    return {feet:spot(c.to,at),head:spot(c.to,[p.x,p.y+1.8,p.z]),firm,light,stands,on:firm+light>0||stands||s.mode==='mantle'&&S.onto===c};
  }
  // One place of yours goes with it: where that place of its back has gone.
  const S={stands:null,onto:null,cut:0},go=(c,q)=>{const a=spot(c.to,[q.x,q.y,q.z]),d=way(c.fro,sub(c.w.carry(a),a));q.x+=d[0];q.y+=d[1];q.z+=d[2];};
  const swing=(c,n)=>{const v=way(c.fro,c.w.turned(way(c.to,[n.x,0,n.z]))),l=hypot(v[0],v[2])||1;n.x=v[0]/l;n.z=v[2]/l;};
  function along(c){
    const s=C(),x=p.x,y=p.y,z=p.z,ok=!K.insideBody(x,y,z,1.8);for(const q of room.sticks?room.sticks.state.sticks:[])if(q.st==='in'){const w=whose(q.at,.3);if(w===c){go(c,q.at);if(q.tail)go(c,q.tail);}}
    if(S.rides!==c)return;go(c,p);for(const h of s.hands)if(h.st==='stuck'&&h.crab===c){go(c,h.at);swing(c,h.n);}if(s.n&&s.hands.some(h=>h.st==='stuck'&&h.crab===c))swing(c,s.n);if(s.mantle)go(c,s.mantle);
    // (Never into his rock: a little aside, or he stays where he was.)
    if(ok&&K.insideBody(p.x,p.y,p.z,1.8)&&!(K.pushOut(p.x,p.z,p.y+K.STEP,p.y+1.8,K.R)<.4&&!K.insideBody(K.pos[0],p.y,K.pos[1],1.8)&&(p.x=K.pos[0],p.z=K.pos[1],true))){p.x=x;p.y=y;p.z=z;}
    if(S.stands===c){const f=K.floorAt(p.x,p.z,p.y,.3);if(Math.abs(f-p.y)<.2)p.y=f;}
  }
  function step(dt){
    if(body&&body.S.wait)return;giant(dt);gun();for(const c of H.all)turn(c);
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;if(anew)for(const c of H.all)c.w.home();anew=false;}else if(!near&&anew){anew=false;for(const c of H.all)c.w.home();}
    const s=C();for(const h of s.hands){if(h.st!=='stuck'){h.crab=h.crabAt=null;}else if(h.crabAt!==h.at){h.crabAt=h.at;h.crab=whose(h.at,.2);}}
    S.stands=under();H.stands=!!S.stands;S.onto=s.mantle?whose({x:s.mantle.x,y:s.mantle.y-.05,z:s.mantle.z},.3):null;const k=s.hands.find(h=>h.st==='stuck'&&h.crab);S.rides=k?k.crab:S.stands||S.onto;
    for(const c of H.all){
      // (Nobody of yours is near it: it walks all the same.)
      const y=mine(c)?climber(c):null;c.w.update(dt,y,him);if(mine(c))along(c);
      for(const e of c.w.events.splice(0))event(c,e);}
    // On it one gathers strength.
    if(S.rides&&s.mode==='hang'&&!s.footed&&S.rides.w.c.st!=='shake'&&s.hands.some(h=>h.st==='stuck'&&h.crab&&h.deep))s.stam=min(climbRules.FULL,s.stam+R.BACK*dt);
  }
  function event(c,e){
    const s=C(),at=e.at?spot(c.fro,e.at):null;
    if(e.type==='loose'){for(const [i,h] of s.hands.entries())if(h.st==='stuck'&&h.crab===c&&(e.which==='all'||!h.deep)){say('climbOut');if(fx)fx.chips(h.at,{x:h.n.x,y:0,z:h.n.z},6);}const one=s.hands.filter(h=>h.st==='stuck').every(h=>h.crab===c&&(e.which==='all'||!h.deep)),n=way(c.fro,c.w.B.N);climb.loosen(h=>h.crab===c&&(e.which==='all'||!h.deep));if(one&&s.mode==='free'){Object.assign(p,{vx:n[0]*1.1,vy:1.2,vz:n[2]*1.1});for(const h of s.hands)h.cool=0;}}
    else if(e.type==='throws'){const n=way(c.fro,c.w.B.N);climb.fling({x:n[0]*2.2,y:3,z:n[2]*2.2});for(const h of s.hands)h.cool=0;}
    else if(e.type==='tires'){const u=min(s.stam,e.by);s.stam-=u;s.used+=u;}
    else if(e.type==='duck'){if(S.rides===c)tell(0,R.SIGN+R.SHAKE);}else if(e.type==='knows')tell(1,3.2);else if(e.type==='meets')tell(3,3);else if(e.type==='stops'&&!(c.w.c.dir<0&&c.w.c.s<1.6)/* (not to who waits for it at its lower end) */)tell(2,2.4);
    if(fx){const up=way(c.fro,c.w.B.N),n={x:up[0],y:up[1],z:up[2]},pt=q=>({x:q[0],y:q[1],z:q[2]}),on=(x,y)=>pt(spot(c.fro,c.w.out([x,y,R.dome(x,y)])));if(e.type==='step'&&hypot(at[0]-p.x,at[1]-p.y,at[2]-p.z)<16){fx.dust(pt(at),n,2);if(random()<.5)fx.chips(pt(at),n,2,{speed:.7,life:1.1});}
      if(e.type==='duck'||e.type==='shake')for(let i=0;i<(e.type==='shake'?46:12);i++){const a=random()*6.283,r=sqrt(random());fx.chips(on(cos(a)*r*2.5,sin(a)*r*2.5-.2),n,1,{speed:1.6,life:1.5,size:.03,tint:random()<.6?[.26,.34,.11]:[.33,.26,.16]});}}
    if(e.type==='shake'&&S.rides===c&&room.shake)room.shake.k=max(room.shake.k,1.4);
    if(e.type==='shake'&&typeof giantNoise!=='undefined'&&giantNoise.make)giantNoise.make(spot(c.fro,c.w.B.o),.5);// (noise.js, once it is there: its shaking is heard)
    if(c.look)c.look.on(e);hear(c,e.type,at,e);
  }
  // ---------- heard: from its side, less far off ----------
  let warm=.6,clock=0;const loud=at=>1/(1+(hypot(at[0]-p.x,at[1]-p.y-1.4,at[2]-p.z)/7)**2),side=at=>{const x=at[0]-p.x,z=at[2]-p.z,l=hypot(x,at[1]-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};
  function hear(c,what,at,e={}){if(typeof crabSound==='undefined')return;const q=crabSound.WHEN[what];if(!q)return;at=at||spot(c.fro,c.w.B.o);const v=q[1]*max(loud(at),q[2]||0);if(v>.015)say('part',crabSound.next(q[0]),{v,pan:side(at),rate:crabSound.RATE,pitch:(.94+.12*random())/Math.sqrt(c.w.k)});}
  function hum(){if(typeof crabSound==='undefined')return;H.all.forEach((c,i)=>{const on=c.on&&c.w.c.jit>.02,at=on?spot(c.fro,c.w.B.o):null;say('partLoop','crab'+i,crabSound.next('rattle'),on?c.w.c.jit*.8*max(.25,loud(at)):0,on?side(at):0,1,crabSound.RATE);});}
  let then=performance.now();
  return Object.assign(Object.create(room),{crabs:H,crabSet:set,him,
    body(dt){step(dt);return room.body(dt);},
    update(dt){room.update(dt);sways(dt);clock+=dt;left=max(0,left-dt);if(typeof crabSound!=='undefined'&&warm<clock)warm=crabSound.warm()?clock+.1:Infinity;},
    key(code){if(code==='Minus')anew=true;return room.key(code);},
    halt(){room.halt();if(typeof crabSound!=='undefined')H.all.forEach((c,i)=>say('partLoop','crab'+i,null,0));},
    view(camera){room.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;hum();for(const c of H.all){turn(c);if(c.look)c.look.view(camera,dt,c.on);}}});
}
if(typeof module!=='undefined')module.exports={crabRules,crabGround,crabWalker,crab};
