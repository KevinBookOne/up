'use strict';
// HORSE (?level=horse): a grass plain some 600 m across, the walking giant far off, and a FOOT to practise on: it goes round the plain in steps. Its shadow lies where it will come down; you ride there, get out of
// the way, it lands, and while it stands you gallop up and jump from the saddle onto it. The ride itself: horse-ride.js. What is seen of it: horse-plain.js.
// footRules, footWalk: how it steps (pure, Node-tested); horseLevel: the place (pure but for buildScene); horseRoom: its play.
const footRules=(()=>{
  const {min,max,hypot,atan2,PI}=Math,R=carryRules;
  // STAND: s it stands, AIR: s of a step, SHADE: its shadow lies there so long before (s). HIGH: how high it lifts (m). GUST: s before it lands the air it drives before it takes you (while there is still room under it). WARN: s before it lifts you can tell.
  const STAND=12,AIR=12,SHADE=6,HIGH=30,GUST=1.6,WARN=1;
  // LONG, WIDE: half its sole (m), MID: how far its middle lies before the leg's. PAST: so far beside it the gust still takes you.
  const LONG=18.5,WIDE=10,MID=3.4,PAST=5;
  // One step: dx, dz on, dy up: its changes of speed, as carry.js has them: {at, T, w, dv}: up; ahead; both stop; it comes down, slower at the end; the ground stops it. So softly that two firm picks hold still (carry.js: 14 m/s2): some 10 on a step of 165 m, 12 on one of 230.
  const mid=(at,T)=>at+T/2;
  function changes(dx,dy,dz){
    const T=5.2,go=.4,stop=AIR-.7-T,k=1/(stop-go),rise=2.4,fall=2.4,down=AIR-2.9-fall,up=HIGH/(rise+.6),a=(HIGH-dy)/(.5*mid(AIR-2,1.6)+.5*mid(AIR-.3,.3)-mid(down,fall));
    return [{at:0,T:rise,w:.3,dv:[0,up,0]},{at:rise+.6,T:rise,w:.3,dv:[0,-up,0]},{at:go,T,w:.25,dv:[dx*k,0,dz*k]},{at:stop,T,w:.25,dv:[-dx*k,0,-dz*k]},{at:down,T:fall,w:.3,dv:[0,-a,0]},{at:AIR-2,T:1.6,w:.3,dv:[0,a/2,0]},{at:AIR-.3,T:.3,w:.3,dv:[0,a/2,0]}];
  }
  // Where it is on its way t s after it began, how fast, and what that does to you: the opposite of how its speed changes.
  function pose(l,t,o={at:[0,0,0],v:[0,0,0],drag:[0,0,0]}){
    for(let i=0;i<3;i++)o.at[i]=o.v[i]=o.drag[i]=0;
    for(const c of l){const u=(t-c.at)/c.T,a=R.way(u,c.w)*c.T,b=R.speed(u,c.w),g=R.grow(u,c.w)/c.T;for(let i=0;i<3;i++){o.at[i]+=c.dv[i]*a;o.v[i]+=c.dv[i]*b;o.drag[i]-=c.dv[i]*g;}}
    return o;
  }
  // A place as the foot at q {x, z, a} has it: [to its left, ahead] (m); beside: how far off its sole (m, less than 0: under it).
  const own=(q,x,z)=>{const s=Math.sin(q.a),c=Math.cos(q.a),u=x-q.x,w=z-q.z;return [u*c-w*s,u*s+w*c];};
  function beside(q,x,z){const [l,f]=own(q,x,z),a=Math.abs(l)/WIDE,b=Math.abs(f-MID)/LONG,k=hypot(a,b);return (k-1)*min(WIDE,LONG)*(k<1?1:1+.5*min(1,b/(a+b+1e-9)));}
  // Out from under it the short way: {x, z} unit.
  function out(q,x,z){const [l,f]=own(q,x,z),s=Math.sin(q.a),c=Math.cos(q.a);let u=(l<0?-1:1)*(1-.35*min(1,Math.abs(f-MID)/LONG)),w=(f-MID)/LONG*.8;const n=hypot(u,w);u/=n;w/=n;return {x:u*c+w*s,z:-u*s+w*c};}
  // How dark its shadow is t s before it lands, how soft its edge (0..1).
  const shade=t=>{const k=1-min(1,max(0,t)/SHADE);return t>SHADE?{k:0,soft:.7}:{k:.16+.72*k**1.5,soft:.62*(1-k)**1.1+.05};};
  return {STAND,AIR,SHADE,HIGH,GUST,WARN,LONG,WIDE,MID,PAST,changes,pose,own,beside,out,shade};
})();
// o: {spots: [[x, z] ..]: where it steps, one after another; ground(x, z)}. told(what): set it: 'warn', 'lift', 'shade', 'gust', 'land'. S: at {x, y, z, a: which way its toes point}, up: it is in the air, t: s since it stands or lifted, to: where it comes down,
// v, drag (carry.js), shade: {k, soft} or k 0, left: s until it lands (up) or lifts (standing).
function footWalk(o){
  const R=footRules,{atan2,min,max,hypot,PI}=Math,at=i=>{const q=o.spots[i];return {x:q[0],z:q[1],y:o.ground(q[0],q[1])};},turn=a=>a-2*PI*Math.round(a/(2*PI)),say=e=>{if(S.told)S.told(e);};
  const n=o.spots.length,face=(a,b)=>atan2(b.x-a.x,b.z-a.z),first=at(0);first.a=face(at(n-1),first);
  const S={i:0,at:first,up:false,t:0,to:null,v:[0,0,0],drag:[0,0,0],shade:{k:0,soft:.7},left:R.STAND,steps:0,quick:false,told:null};let from=null,l=null,P=R.pose([],0);
  function lift(i=(S.i+1)%n,quick=false){
    const b=at(i);b.a=face(S.at,b);b.a=S.at.a+turn(b.a-S.at.a);from={...S.at};l=R.changes(b.x-from.x,b.y-from.y,b.z-from.z);Object.assign(S,{i,to:b,up:true,t:0,left:R.AIR,quick});say('lift');if(quick)say('shade');
  }
  function step(dt){
    const was=S.t;S.t+=dt;
    if(!S.up){S.left=R.STAND-S.t;if(was<R.STAND-R.WARN&&S.t>=R.STAND-R.WARN)say('warn');if(S.left<=0)lift();return;}
    const crossed=t=>was<t&&S.t>=t;S.left=max(0,R.AIR-S.t);
    if(!S.quick&&crossed(R.AIR-R.SHADE))say('shade');if(crossed(R.AIR-R.GUST))say('gust');
    if(S.t>=R.AIR){S.at={...S.to};S.up=false;S.t=0;S.left=R.STAND;S.v.fill(0);S.drag.fill(0);S.shade={k:0,soft:.7};S.steps++;say('land');return;}
    R.pose(l,S.t,P);const k=min(1,max(0,(S.t-1.2)/6)),e=k*k*k*(k*(k*6-15)+10);S.at={x:from.x+P.at[0],y:from.y+P.at[1],z:from.z+P.at[2],a:from.a+(S.to.a-from.a)*e};S.v=[...P.v];S.drag=[...P.drag];
    S.shade=R.shade(S.quick?S.left*R.SHADE/R.AIR:S.left);
  }
  // It comes at once: to the spot that is best to ride to from q {x, z}. False: it is on its way already.
  function come(q){
    if(S.up)return false;let best=-1,b=1e9;
    for(let i=0;i<n;i++){if(i===S.i)continue;const p=o.spots[i],d=hypot(p[0]-q.x,p[1]-q.z),far=hypot(p[0]-S.at.x,p[1]-S.at.z),k=Math.abs(d-120)+max(0,far-260)*.6+(d<45?200:0);if(k<b){b=k;best=i;}}
    lift(best,true);return true;
  }
  function reset(){Object.assign(S,{i:0,at:first,up:false,t:0,to:null,v:[0,0,0],drag:[0,0,0],shade:{k:0,soft:.7},left:R.STAND,steps:0,quick:false,told:null});}
  return Object.assign(S,{step,lift,come,reset,rules:R});
}

// (START2, start.js: o: {start: where one begins, spots: where the foot steps, ring: [x, z, radius] of the wind round it all, hill({ground, noise}): a mountain at its edge (start-hole.js), begin: it is the way to the giant: few words, no list}. Without: the test room.)
function horseLevel(o={}){
  const {abs,min,max,hypot,sin,cos,floor,atan2,PI}=Math,{smin,smax}=caveMath,noise=caveNoise(20261227),G=giantLeg,K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],RING=o.ring||[0,0,290]/* START2 */,R=RING[2];
  const ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // ---------- the ground ----------
  // Long low waves to gallop over; hills from the wind on. (GROUND: the same for the graphics card.)
  function ground(x,z){
    const r=hypot(x,z),h=1.5*sin(x*.034+1)*sin(z*.029+.4)+.55*sin(x*.071+z*.049)+.07*sin(x*.31-z*.27);if(r<280)return h;
    return h+ease(280,560,r)*(13+13*sin(x*.011+.7)*sin(z*.009+2.1)+5*sin(x*.027+z*.023));
  }
  const GROUND=`float ground(vec2 q){float r=length(q),h=1.5*sin(q.x*.034+1.)*sin(q.y*.029+.4)+.55*sin(q.x*.071+q.y*.049)+.07*sin(q.x*.31-q.y*.27);
    return h+smoothstep(280.,560.,r)*(13.+13.*sin(q.x*.011+.7)*sin(q.y*.009+2.1)+5.*sin(q.x*.027+q.y*.023));}`;
  // Where the foot steps: a round of some 1000 m, 150 to 230 m from one to the next.
  const SPOTS=o.spots||[[-30,-150],[126,-118],[186,46],[66,176],[-98,168],[-186,18]],hill=o.hill?o.hill({ground,noise}):null;// START2

  // ---------- the stones ----------
  const {KINDS,STONES,stone,A,rnd,from,about,FAR}=plainStones(7117,ground,noise);
  // Big ones to jump onto: some 3.5 m high, flat enough to stand on.
  const BIG=[[40,-52,5,.6],[-62,-46,5.2,2.2],[66,58,5.4,1.1],[-36,92,5,2.9],[-128,-72,5.6,.2],[112,10,4.8,1.7],[-105,62,5.2,.9],[14,214,5,2.4]].filter(([x,z])=>!o.start||SPOTS.every(([a,b])=>{const u=a-o.start.x,v=b-o.start.z,k=min(1,max(0,((x-o.start.x)*u+(z-o.start.z)*v)/(u*u+v*v)));return hypot(x-o.start.x-u*k,z-o.start.z-v*k)>30;}))/* START2: none on the way to his foot */.map(([x,z,s,a])=>stone(1,x,z,s,a,.46));
  // The old ones: half a ring, and two alone; small ones it flows over, more farther off; a few it goes round.
  for(const [i,k,s] of [[0,4,1],[1,5,1.05],[2,4,.9],[4,5,1.15],[5,6,1],[7,4,1.1]]){const a=.9+i/9*2*PI;stone(k,(o.start?-74:-34)/* START2 */+7*sin(a),30+7*cos(a),s*1.25,a+A(-.3,.3),k===6?.5:.6,k===6?0:A(-.12,.12));}
  stone(5,58,-128,1.7,.7,.6,.1);stone(4,-150,-20,1.6,2.1,.6,-.09);
  const clear=(x,z)=>hypot(x,z)>11&&!(hill&&(hill.far(x,z)<3||hill.keeps&&hill.keeps(x,z)))/* START2 */&&SPOTS.every(q=>hypot(x-q[0],z-q[1])>31)&&BIG.every(q=>hypot(x-q.x,z-q.z)>q.reach+3);
  for(let i=0;i<190;i++){
    const a=A(0,6.3),d=12+262*rnd()**.6,x=d*sin(a),z=d*cos(a),s=i<26?A(1.5,2.5):A(.25,.85);if(!clear(x,z))continue;stone(floor(rnd()*4),x,z,s,A(0,6.3),A(.5,.8));
    if(i%3===0)for(let j=0;j<2;j++){const b=A(0,6.3),e=s*A(1.2,2);stone(floor(rnd()*4),x+e*sin(b),z+e*cos(b),s*A(.25,.5),A(0,6.3),A(.5,.8));}
  }
  if(hill&&hill.blocks)for(const b of hill.blocks)stone(...b);// START2: what fell from the mountain
  const stonesAt=about();

  // ---------- the foot ----------
  // Its own metres: toes to +z, y 0: the ground it stands on (its sole lies deeper). The leg: fitted slabs (giant-leg.js), up to TOP; its middle at x 0, z 0.
  const TOP=61,LEG={w:.9,x:0,z:0},FOOT={x0:-13.2,x1:13.2,y0:-2.6,y1:66,z0:-17,z1:26.2,cell:.45},Q=2.05,ZM=3.9;
  const block=(x,y,z,cx,cy,cz,hx,hy,hz,tilt,k)=>{const c=y-cy-(z-cz)*tilt,a=abs(x-cx)-hx+k,b=abs(c)-hy+k,d=abs(z-cz)-hz+k;return hypot(max(a,0),max(b,0),max(d,0))+min(0,max(a,b,d))-k;};
  // (The broken foot of the WIND WALL room, twice as large and whole.)
  const TOES=[[-2.95,.95,8.7,1.4,1.35,1.8],[-.5,.85,8.5,.93,1.1,1.75],[1.4,.75,8,.85,1,1.65],[3.05,.65,7.2,.78,.9,1.5],[4.45,.55,6.1,.7,.8,1.35]];
  const BLOCKS=[...TOES.map(([x,y,z,a,b,c])=>[x,y,z,a,b,c,-.13,.62]),...TOES.map(([x,y,z,a,b,c])=>[x,y+b-.17,z+c*.5,a*.66,.2,c*.36,-.22,.12]),
    [-2,1.35,5,2.45,1.5,2.1,-.2,.6],[2.3,1.1,4.4,2.2,1.35,2,-.18,.6],[-.7,2.55,1.7,3.1,1.8,2.9,-.42,.5],[2.3,1.95,1,1.85,1.75,2.7,-.36,.5],[0,1.7,-4.3,3.1,2.5,2.9,.12,.8],[-2.6,1.5,-1.4,1.6,2.3,2.9,0,.6],[2.8,1.3,-1.6,1.5,2.1,2.7,0,.6]]
    .map(([x,y,z,a,b,c,t,k])=>[x*Q,y*Q-.6,z*Q+ZM,a*Q,b*Q+.5,c*Q,t,k*Q]);
  // Boulders on the leg, flat on top: rests. f: bearing (0: ahead), y: top, w: half width, d: how far out.
  const LIPS=[{f:24,y:17,w:2,d:1.8},{f:-52,y:26,w:1.9,d:1.7},{f:78,y:33,w:2,d:1.8},{f:-120,y:19,w:2,d:1.8},{f:158,y:28,w:2,d:1.9},{f:10,y:42,w:2,d:1.8},{f:-84,y:49,w:2,d:1.8},{f:130,y:46,w:2,d:1.8}];
  const bend=a=>a-2*PI*Math.round(a/(2*PI));
  function foot(y){
    const near=BLOCKS.filter(q=>abs(y-q[1])<q[4]+abs(q[6])*(q[5]+1.5)+2.6),lips=LIPS.filter(q=>y>q.y-4.6&&y<q.y+1.4),w=LEG.w*(1+.30*ease(13,4,y)+.03*sin(y*.21));
    return (x,z)=>{
      let a=9;for(const [cx,cy,cz,hx,hy,hz,t,k] of near)if(abs(x-cx)<hx+2.6&&abs(z-cz)<hz+2.6)a=smin(a,block(x,y,z,cx,cy,cz,hx,hy,hz,t,k),.24);
      const r=hypot(x,z);
      if(y>2&&r<14){
        const plain=G.column(x,z,w);let b=r<3?r-6:plain;
        if(b<1.9&&b>-1.7){const f=atan2(x,z);b-=G.out(f,y,noise)*1.15+.24*noise(x*.3,y*.3,z*.3)+.09*noise(x*.95+7,y*.8,z*.95);
          for(const q of lips){const t=bend(f-q.f*PI/180);if(abs(t)*r>q.w*1.5+1)continue;const n=noise(x*.55+q.y,y*.55,z*.55),A1=q.d+.5,B=2+.5*noise(q.y,q.f,1),u=plain+.32+.3*n,v=y-q.y+1.05+.3*noise(x*.5,y*.4+q.f,z*.5),s=r*sin(t),k0=hypot(u/A1,v/B,s/q.w),k1=hypot(u/A1/A1,v/B/B,s/q.w/q.w)||1;b=smin(b,smax(k0*(k0-1)/k1*.9,y-q.y-.05*noise(x*1.2,q.y,z*1.2),.2),.2);}}
        a=smin(a,smax(b*.94,y-TOP-1.1*noise(x*.3,3,z*.3)-.5*sin(z*.9),.4),.7);
      }
      if(abs(a)<1.5)a+=.30*noise(x*.28,y*.28,z*.28)+.10*noise(x*.9,y*.9,z*.9);
      return smax(a,-1.9-y,.3)*.92;
    };
  }
  const footField=caveField(foot,FOOT);
  // walk: where it is now; metres to it from a place of the plain.
  const walk=footWalk({spots:SPOTS,ground});
  const cl=(v,a,b)=>v<a?a+.01:v>b?b-.01:v;
  function toFoot(x,y,z){
    const q=walk.at,s=sin(q.a),c=cos(q.a),u=x-q.x,w=z-q.z,X=u*c-w*s,Z=u*s+w*c,Y=y-q.y,B=FOOT,A=cl(X,B.x0,B.x1),E=cl(Y,B.y0,B.y1),D=cl(Z,B.z0,B.z1),o=hypot(X-A,Y-E,Z-D);
    // (Off its grid: never more than it is, and without a step at the grid's edge.)
    return o>9?o:o>0?hypot(o,max(0,footField.at(A,E,D))):footField.at(X,Y,Z);
  }

  // ---------- all of it: metres to the nearest stone or the ground ----------
  function plain(x,y,z){
    let d=(y-ground(x,z))*.96;d=min(d,max(FAR,y-9));const l=y<9&&stonesAt(x,z);if(l)for(const q of l)if(hypot(x-q.x,z-q.z)-q.reach<d)d=min(d,from(q,x,y,z));if(hill){const h=hill.far(x,z);if(h<d)d=min(d,h>12?h:hill.F(x,y,z));}/* START2 */return d;
  }
  const rock=(x,y,z)=>min(plain(x,y,z),toFoot(x,y,z));
  const kit=caveKit(rock,{top:150,bottom:-9}),M=kit.movement,START=hill&&hill.FOOT||o.start||{x:0,z:0,y:ground(0,0),yaw:.03,pitch:.05};START.y=START.y??ground(START.x,START.z);// START2
  function normal(x,y,z,e=.1){const a=plain(x+e,y,z)-plain(x-e,y,z),b=plain(x,y+e,z)-plain(x,y-e,z),c=plain(x,y,z+e)-plain(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'horse',title:'WIND HORSE',goal:'Call your horse',note:'Test room: a horse made of wind, and a foot of the giant to catch up with. If it steps on you, you are dead.',
    live:false,bloomLuma:false,kit:[],noCrystals:true,egg:null,start:START,sight:1700,SIDE:640,DOTS:2048,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,
    R,RING,hill,begin:!!o.begin/* START2 */,LAND:999,TOP,FOOT:null,HEART:null,SOLE:FOOT,LEG,LIPS,SPOTS,BIG,LEDGES:[START],LEANS:-.3,GROUND,KINDS,STONES,footField,ground,normal,rock:plain,F:rock,toFoot,walk,centre:()=>[0,0],from,
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],surface:(q,n)=>({kind:'stone',tile:-1,lean:n.y<-.3}),
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>ground(x,z),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // The first is the room's one line (horseRoom); the last five are the arms' (climbRoom).
    hints:['','Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:p=>p.ground&&hypot(p.x-START.x,p.z-START.z)<3?0:-1,
    demo:(scene,p,fight)=>teachRoom(p,fight,level,horseRoom(scene,p,fight,level),()=>({near:{horse:()=>false,chute:()=>false},past:()=>[]})),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,shared)=>buildHorsePlain(scene,shared,level),
  };
  return level;
}

// ---------- the foot, in play (no drawing, runs in Node) ----------
// It steps; who is under it when it lands is dead (the air it drives before it only warns, and pushes clear who stands beside it); it takes you along when you are on it, and its steps drag at you (carry.js). o: {climb: the climbSystem, horse: horsePlay's (or null), say(sound, ..), tell(what): 'lift', 'land', 'blown', 'crushed', 'here'}.
// S.on: you hold on to it or stand on it; held: s of that; here: for 3 s: you are on him; jolt: the view shakes; torn: s you are still pulled after it tore you off. body(dt): first of all in each step; drag(dt): in game.js; update(dt): last.
function footPlay(p,level,o){
  const {min,max,exp,sin,cos,hypot}=Math,F=footRules,C=carryRules,walk=level.walk,climb=o.climb,Q=climb.state,H=o.horse,say=o.say||(()=>{}),tell=o.tell||(()=>{}),HOLDS=3,none=[0,0,0];
  const S={on:false,held:0,here:false,caught:0,jolt:0,torn:0,stood:0,blown:0,crushed:0};
  // Under it, by so much of its sole (m): less, and you are pushed out beside it.
  const EDGE=.8,under=q=>!S.on&&p.y<q.y+9&&F.beside(q,p.x,p.z)<-EDGE;
  const near=(q=walk.up&&walk.to&&walk.left<2?walk.to:walk.at)=>1/(1+max(0,F.beside(q,p.x,p.z))*.016);
  function steps(e){
    const v=near();
    if(e==='warn'){say('giant','rise',v);S.jolt=max(S.jolt,S.on?.4:0);}
    else if(e==='lift'){say('giant','lift',v);S.jolt=max(S.jolt,(S.on?1.1:.5)*v);tell('lift');}
    else if(e==='shade')say('horse','shade',.35*near(walk.to),0);
    else if(e==='gust'){say('windShove',near(walk.to));gust();}
    else if(e==='land'){say('giant','land',.25+.75*v);S.jolt=max(S.jolt,.35+1.9*v);tell('land');if(!flat&&under(walk.at))crush();else clear();flat=false;}
  }
  // It comes down on your head (HEAD, SEAT: how high that is, on foot and in the saddle), before its rock could push you aside.
  const HEAD=1.8,SEAT=2;let flat=false;
  function crush(){flat=true;S.crushed++;if(H)H.away();Object.assign(p,{vx:0,vy:0,vz:0});say('giant','land',1);tell('crushed');}
  // The air it drives before it: it takes you aside when you stand beside it; under it you only feel it, and have to get out yourself.
  function gust(){
    const q=walk.to;again=.35;
    if(!S.on&&p.y<q.y+9&&F.beside(q,p.x,p.z)<F.PAST){S.jolt=max(S.jolt,.8);if(under(q))return;S.blown++;const n=F.out(q,p.x,p.z),k=H&&H.rides?40:25;if(H)H.blow(n.x*k,n.z*k,4);tell('blown');}
    else if(H&&H.state.st!=='none'&&F.beside(q,H.h.x,H.h.z)<F.PAST){const n=F.out(q,H.h.x,H.h.z);H.h.px=n.x*40;H.h.pz=n.z*40;}
  }
  // Else nobody is ever in it: out beside it.
  function clear(){
    const h=H&&H.h;if(h&&H.state.st!=='none')for(let i=0;i<60&&H.rules.least(H.W,h.x,h.z,h.yaw)<0&&F.beside(walk.at,h.x,h.z)<9;i++){const n=F.out(walk.at,h.x,h.z);h.x+=n.x*.5;h.z+=n.z*.5;}
    if(!S.on&&!(H&&H.rides)&&level.toFoot(p.x,p.y+.9,p.z)<.35&&p.y<walk.at.y+9)for(let i=0;i<60&&level.insideBody(p.x,p.y,p.z,1.8);i++){const n=F.out(walk.at,p.x,p.z);p.x+=n.x*.5;p.z+=n.z*.5;p.y=max(p.y,level.ground(p.x,p.z));}
  }
  // Whether you are on it: a pick is in it, or your feet are on it.
  function touches(){
    if(climb.active)return Q.hands.some(h=>h.st==='stuck'&&level.toFoot(h.at.x,h.at.y,h.at.z)<.5)||Q.mode==='mantle'&&S.on;
    return p.ground&&!(H&&H.rides)&&p.y>level.ground(p.x,p.z)+1&&level.toFoot(p.x,p.y+.1,p.z)<.5;
  }
  // It takes you along: your body, your picks, where you are going.
  function carry(a,b){
    const t=b.a-a.a,s=sin(t),c=cos(t),dy=b.y-a.y,to=q=>{const x=q.x-a.x,z=q.z-a.z;q.x=b.x+x*c+z*s;q.z=b.z-x*s+z*c;},bend=n=>{const x=n.x,z=n.z;n.x=x*c+z*s;n.z=-x*s+z*c;};
    to(p);p.y+=dy;p.yaw+=t;for(const h of Q.hands)if(h.st==='stuck'){to(h.at);h.at.y+=dy;bend(h.n);}if(Q.n){Q.n={...Q.n};bend(Q.n);}for(const h of Q.hands)if(h.from)bend(h.from);bend(Q.v);for(const q of [Q.mantle,Q.ledge])if(q){to(q);q.y+=dy;}
  }
  let was=null,again=0;
  function body(dt){
    const n=walk.steps,up=walk.up;was=walk.at;walk.step(dt);if(S.on&&(up||walk.up||walk.steps!==n))carry(was,walk.at);
    if(walk.up&&!flat&&walk.left<2&&under(walk.to)&&level.toFoot(p.x,p.y+(H&&H.rides?SEAT:HEAD),p.z)<.5)crush();
    S.stood=p.ground&&S.on?S.stood+dt:0;
    // (Back under it already: once more.)
    if(walk.up&&walk.left<F.GUST&&walk.left>.3&&(again-=dt)<=0&&F.beside(walk.to,p.x,p.z)<.5&&!under(walk.to))gust();
  }
  // On your feet on it, or just torn off: its step pulls at you. Only standing, you are thrown off.
  function drag(dt){
    const d=walk.drag;S.torn-=dt;
    if(!S.on){if(S.torn>0&&!p.ground)for(const [i,k] of [[0,'vx'],[1,'vy'],[2,'vz']])p[k]+=d[i]*C.NEAR*dt;return;}
    const e=hypot(d[0],d[2]);if(e<=C.FEET)return;const x=d[0]/e,z=d[2]/e;
    if(e>C.OFF&&S.stood>C.BALANCE){Object.assign(p,{vx:x*C.TOSS,vy:C.HOP,vz:z*C.TOSS,ground:false,grace:0,fling:true,ropeFling:true});S.torn=.5;say('pickSlip');return;}
    const k=(e-C.FEET)*C.STAGGER*dt;p.vx+=x*k;p.vz+=z*k;
  }
  walk.told=steps;

  function update(dt){
    S.jolt*=exp(-dt*3.4);const on=S.on=touches();
    // (With your feet still on the grass you are not on him yet.)
    if(on&&!(climb.active&&Q.footed&&p.y<level.ground(p.x,p.z)+1)){S.held+=dt;if(S.held>=HOLDS&&!S.here){S.here=true;S.caught++;tell('here');}}else{S.held=0;if(S.here&&p.ground)S.here=false;}
  }
  function reset(){flat=false;Object.assign(S,{on:false,held:0,here:false,torn:0,stood:0});}
  return {state:S,walk,near,body,drag,update,reset,HOLDS,get pull(){return S.on?walk.drag:none;}};
}

// ---------- the play (game.js: body, hold, drag, mouse, key, look, view, update, halt) ----------
// The climbing room's, with bombs, rope sticks, the parachute and the wind round the plain, as in WIND WALL; the horse (horsePlay); and the foot: it takes you along when you are on it, and its steps drag at you (carry.js).
function horseRoom(scene,p,fight,level){
  const {min,max,exp,abs,sin,cos,hypot,atan2,random,round,PI}=Math,F=footRules,C=carryRules,walk=level.walk,out=level.outside,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},the=()=>typeof game!=='undefined'?game:null;
  if(typeof giantSound!=='undefined'&&typeof audio!=='undefined')giantSound.ready();
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],B=level.hints.length-5,none=[0,0,0];
  level.hints.splice(B,0,...K.flatMap(k=>[k+': light the bomb · it goes off after 3 s · <kbd>B</kbd>: put it away',k+': throw it']),'Get clear! The blast throws you, but does not hurt you');
  Object.assign(level,{hint:0,WAVE:0,bombs:Infinity,blast:()=>({box:null,pieces:[],props:[],lamps:[]}),drop:()=>[],restore(){},follow(){},kill:()=>[],base:(...a)=>climbRoom(...a)});
  level.part=()=>level.hint>0&&level.hint<6?B+level.hint-1:0;
  // flew: you jumped out of the saddle and have not come down yet; told, telling: what is said for a while (s).
  // light: s until it is light again after you died.
  let light=0,room=null,flew=false,told='',telling=0,foot=null,S={on:false,jolt:0,torn:0};
  level.moves={drag:()=>foot?foot.pull:none,share:()=>1,scratch(){},on(e,d){
    if(e==='launch')return;S.jolt=max(S.jolt,.9);if(e==='bump')say('ropeBump',min(1,d.v/2.4));else{say('pickSlip');say('climbOut');S.torn=.5;}}};
  room=horsePlay(scene,p,fight,level,windPlay(scene,p,fight,level,chuteRoom(scene,p,fight,level,ropeStickRoom(scene,p,fight,level,level.begin?null/* START2: no bombs on the way to him */:bombRoom)),{x:level.RING[0],z:level.RING[1]/* START2 */,r:level.R,ground:level.ground,sun:[.60,.60,.53]}),
    {ground:level.ground,clear:(x,z,y)=>min(level.F(x,y+1.5,z),level.F(x,y+2.1,z),level.R-7-hypot(x-level.RING[0],z-level.RING[1])),on:e=>event(e),stay:()=>S.on});
  const H=room.horse,climb=room.climb;
  foot=footPlay(p,level,{climb,horse:H,say:level.hush?(k,a,v,...q)=>say(k,a,k==='giant'?v*level.hush():v,...q):say/* START2: by night its far steps are night-sound.js's */,tell(e){if(e==='lift'){if(out)out.lift(walk);if(room.fx)room.fx.clear();}else if(e==='land'){if(out)out.lands(walk);}else if(e==='blown')said('The gust of his foot blows you aside',2.2);else if(e==='crushed')health.die('foot');else if(e==='here'){tick(5);said('You are on him.',4);}}});S=foot.state;

  // Stepped on: dead (health.js); then you are back where you began, what you have ticked stays.
  const health=level.health=bodyHealth({on(e){if(e==='hurt'&&typeof audio!=='undefined'&&audio.hurt)audio.hurt(1);},over(){light=healthRules.LIGHT;foot.reset();flew=false;room.key('KeyT');said('His foot killed you. Get out of his shadow in time',5);}}),dark=typeof youDied!=='undefined'&&typeof document!=='undefined'?youDied():null;

  // ---------- what to do: a list, ticked, and one line ----------
  const LIST=[['Call your horse','<kbd>4</kbd>: call your horse'],['Get on','Go to it. <kbd>E</kbd>: get on'],['Gallop','Hold <kbd>W</kbd>: walk, trot, gallop. <kbd>A</kbd><kbd>D</kbd> turn'],['A burst of wind','<kbd>Shift</kbd>: a burst of wind'],
    ['Jump onto a big rock','Ride at a big rock, <kbd>Space</kbd>: jump off, onto it. Or click: catch it'],['Reach the foot','']],DONE=LIST.map(()=>false);
  function tick(i){if(DONE[i])return;DONE[i]=true;say('climbPeak');}
  function event(e){
    if(e==='call')tick(0);else if(e==='on')tick(1);else if(e==='gallop')tick(2);else if(e==='burst')tick(3);else if(e==='jump')flew=true;}
  function said(m,t){told=m;telling=t;}
  function line(){
    if(level.begin)return DONE[0]?'':LIST[0][1];// START2: one line, no more
    if(walk.up&&walk.shade.k>0&&!S.on&&F.beside(walk.to,p.x,p.z)<F.PAST)return 'His foot comes down here! Get out!';
    if(telling>0)return told;
    if(S.on&&!S.here&&!S.held)return '<kbd>W</kbd>: climb up, off the ground';
    if(S.on&&!S.here)return `Hold on: ${Math.ceil(foot.HOLDS-S.held)}`;
    if(S.on)return walk.up?'He moves: hold on with both pickaxes':walk.left<F.WARN+.6?'He lifts it! Both pickaxes':'You are on him. Climb, or let go: the parachute opens';
    const i=DONE.findIndex(q=>!q);const d=F.beside(walk.up?walk.to:walk.at,p.x,p.z);if(i===1&&H.can)return '';// (Beside it the horse says it itself.)
    if(i>=0&&i<5&&!(i===4&&(H.rides||flew)&&d<90))return LIST[i][1];// (His foot is nearer than the next rock.)
    if(walk.up&&walk.shade.k>0)return d>45?'His shadow: his foot comes down there. Ride to it':'Wait beside the shadow, not under it';
    if(!walk.up)return flew?'Click: catch him':!H.rides?'His foot stands. Ride there on your horse':d<34?'Now! <kbd>Space</kbd>: jump at him. Click: catch him':'His foot stands. Gallop up to it';
    return i<0?'<kbd>G</kbd>: the foot comes to you':'He takes the next step. Look for his shadow';
  }
  const css=document.createElement('style');
  css.textContent=`/* The letters of the cards (teach.js), thin, in whole letter pixels (--u), as in the Giant room. */
.level-horse #climbHint{top:auto;bottom:calc(var(--bars) + var(--u,2px)*36);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*10);border-radius:0;background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
.level-horse #climbHint kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);text-align:center;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#horseList{position:fixed;left:0;top:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*9) calc(var(--u,2px)*7) calc(var(--u,2px)*6);pointer-events:none;background:linear-gradient(90deg,#0b0705b0,#0b070590 70%,#0b070500);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*13) Thin,Arial,sans-serif;color:#d9c7ab;opacity:0;transition:opacity .4s}
.play #horseList{opacity:1}.play #horseList.off,body.reading #horseList,body.reading #shadeMark{opacity:0}
#horseList p{position:relative;margin:0;padding:0 calc(var(--u,2px)*16) 0 calc(var(--u,2px)*16);white-space:nowrap;opacity:.72}#horseList p b{position:absolute;left:0;width:calc(var(--u,2px)*10);text-align:right;font-weight:400;color:#b99c7c}
#horseList p.ok{opacity:.9}#horseList p.on{opacity:1;color:#fff3e0;background:linear-gradient(90deg,#b98a5e55,#b98a5e00)}#horseList p.on b{color:#ffd08a}
#horseList p i{display:none;position:absolute;right:0;top:calc(var(--u,2px)*3);left:auto;border:0;box-shadow:none;transform:none;width:calc(var(--u,2px)*9);height:calc(var(--u,2px)*7);background:#ffd08a;clip-path:polygon(0 43%,14% 43%,14% 57%,28% 57%,28% 71%,43% 71%,43% 57%,57% 57%,57% 43%,71% 43%,71% 28%,86% 28%,86% 0,100% 0,100% 28%,86% 43%,86% 57%,71% 57%,71% 71%,57% 71%,57% 86%,43% 86%,43% 100%,28% 100%,28% 86%,14% 86%,14% 71%,0 71%)}#horseList p.ok i{display:block}
#horseList div{margin:calc(var(--u,2px)*5) 0 0 calc(var(--u,2px)*3);color:#cbb294}
#horseList kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#shadeMark{position:fixed;left:0;top:0;pointer-events:none;opacity:0;transition:opacity .15s;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*14) Thin,Arial,sans-serif;color:#fff3e0;text-align:center}.play #shadeMark.on{opacity:1}
#shadeMark svg{display:block;width:calc(var(--u,2px)*30);height:calc(var(--u,2px)*30);margin:auto;overflow:visible}#shadeMark span{display:inline-block;padding:0 calc(var(--u,2px)*4);background:#0b0705b8}`;
  document.head.appendChild(css);
  const list=document.createElement('aside');list.id='horseList';list.innerHTML=LIST.map((q,i)=>`<p><b>${i+1}</b>${q[0]}<i></i></p>`).join('')+'<div><kbd>G</kbd> the foot comes <kbd>T</kbd> back</div>';if(!level.begin)document.body.appendChild(list);
  const rows=[...list.querySelectorAll('p')],mark=document.createElement('div');mark.id='shadeMark';
  mark.innerHTML='<svg viewBox="-15 -15 30 30"><circle r="9.5" fill="#0b0705c8" stroke="#ffd08a" stroke-width="1.4"/><path d="M-3.4 5.6C-4.6 2-4-1.6-3.2-5.4C-1.6-6.4 2-6 3.4-4.8C4-1 4 2.4 3 5.6C1.4 7-2 7-3.4 5.6z" fill="#ffd08a"/><path class="way" d="M0-14.8L4.4-10.2H-4.4z" fill="#ffd08a"/></svg><span></span>';
  if(!level.begin)document.body.insertBefore(mark,document.querySelector('main'));const way=mark.querySelector('.way'),far=mark.querySelector('span');let drawn='',shown='',lv=new THREE.Vector3();
  function draw(){
    const i=DONE.findIndex(q=>!q),s=i+'|'+DONE.map(Number).join('');if(s!==drawn){drawn=s;rows.forEach((e,j)=>{e.className=(DONE[j]?'ok ':'')+(j===i?'on':'');});}
    const l=line();if(l!==level.hints[0])level.hints[0]=l;
  }
  // At the edge of the view: where the shadow lies, or the foot stands, while you do not look at it.
  function edge(camera){
    const q=walk.up?walk.shade.k>0?walk.to:null:walk.at,on=!!q&&!S.on&&(DONE[1]||DONE[5]);let see=false;
    if(on){
      lv.set(q.x+sin(q.a)*F.MID,q.y+6,q.z+cos(q.a)*F.MID);camera.updateMatrixWorld();lv.applyMatrix4(camera.matrixWorldInverse.copy(camera.matrixWorld).invert());const z=lv.z,x0=lv.x;lv.applyMatrix4(camera.projectionMatrix);see=z<0&&abs(lv.x)<.86;
      if(!see){
        // (Round the rim: right, left, or below when it is behind you.)
        const a=atan2(x0,-z),X=max(-1,min(1,a/1.1)),low=abs(a)>1.9?(abs(a)-1.9)/1.25:0,x=(.5+.455*X*(1-.35*low))*innerWidth,y=(.46+.26*low)*innerHeight,t=`translate(${round(x)}px,${round(y)}px) translate(-50%,-50%)`;
        mark.style.transform=t;way.setAttribute('transform',`rotate(${round(a*180/PI)})`);const m=round(max(0,F.beside(q,p.x,p.z))/10)*10+' m';if(m!==shown)far.textContent=shown=m;
      }
    }
    mark.classList.toggle('on',on&&!see);
  }

  // ---------- keys ----------
  function key(code){
    if(health.dead)return code==='KeyM'?undefined:'eat';
    if(code==='KeyG'){say(walk.come(p)?'climbTick':'click');return 'eat';}
    if(code==='KeyT'||code==='Minus'){foot.reset();flew=false;}
    if(code==='Minus'){DONE.fill(false);}
    return room.key(code);
  }

  // ---------- each step, each picture ----------
  let ticks=0;
  function update(dt){
    health.step(dt);light=max(0,light-dt);room.update(dt);if(health.dead)return;foot.update(dt);if(telling>0)telling-=dt;
    const on=S.on,n=on?Math.floor(S.held):0;if(n>ticks&&n<3)say('climbTick');ticks=n;
    // Out of the saddle onto a big rock: you stand on it or hold on to it.
    if(flew){const h=p.y-level.ground(p.x,p.z);if(!on&&(climb.active||p.ground&&h>1.6)&&level.BIG.some(q=>hypot(p.x-q.x,p.z-q.z)<q.reach+1)){tick(4);flew=false;}else if(p.ground&&h<1.2||on||H.rides)flew=false;}
    draw();
  }
  let clock=0,then=performance.now();
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);if(dark)dark.show(health.t,light/healthRules.LIGHT,true);if(level.plain)level.plain.view(camera,dt);
    // The shaking of a very large thing: slow and wide, not a rattle.
    const k=S.jolt,t=clock*31;camera.position.x+=sin(t)*k*.022;camera.position.y+=sin(t*1.27+1)*k*.034;camera.position.z+=sin(t*.83+2)*k*.022;camera.rotation.z+=sin(t*.71)*k*.008;camera.rotation.x+=sin(t*.93+1)*k*.007;
    if(out)out.view(camera,dt,walk,H);edge(camera);
    const v=hypot(...walk.v);say('giantAir',S.on&&walk.up?.15+.7*min(1,v/38):0,min(1,v/40));
  }
  return Object.assign(Object.create(room),{key,body(dt){if(health.dead){fight.trigger(false);return true;}foot.body(dt);if(health.dead)return true;return room.body(dt);},hold(dt){if(!health.dead)room.hold(dt);},mouse:(b,down)=>health.dead||room.mouse(b,down),drag(dt){if(!health.dead)foot.drag(dt);},update,view,walk,foot,stage:S,done:DONE,list,halt(){room.halt();say('giantAir',0);}});
}
