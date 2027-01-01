'use strict';
// PART 1 OF THE VETERAN, THE RIDE (?level=veteran&part=ride), as numbers: he walks a great bend far ahead and never waits; one calls the horse, rides after him through what his steps do to the land, and leaps onto his right foot.
// rideWay: his way, his steps, the waves they send, the land with its river and his footprints, the stones, the leap (pure, Node-tested); rideHorse: how the horse goes here: breath, weight, jump, stumble (pure).
// Seen: veteran-ride-look.js; heard: veteran-ride-sound.js; played: veteran-ride-play.js; put together with the climb after it: veteran-ride.js.
// Places: x to his left, z ahead of him on the last, straight stretch of his way, y up; metres. One rides from z TOP towards +z; his way comes from the far left and bends into that.
const rideWay=(()=>{
  const {sin,cos,atan2,hypot,min,max,abs,exp,sqrt,floor,ceil,round,PI}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};

  // ---------- him ----------
  // SIZE: so large is one of his metres here: he stands 1200 m high over this plain, one step takes him 389 m in 14 s. (To the eye that is he from nearby: true size 10,000 m would need a horse as fast as sound. As one leaps onto him one is at once back at his true size: there is nothing left beside him to measure by.)
  // BEND, STRAIGHT: his way is a bend of this radius, then from z STRAIGHT on it goes on straight. FROM: so far before the straight he is as it begins (m of his way).
  // TOP: the hill where one begins (z).
  const TOP=900,SIZE=.12,BEND=3400,STRAIGHT=5200,FROM=-2200,OWN=3,PACE=3/14,FIRST=.69;
  const way=s=>{if(s>=0)return [0,STRAIGHT+s,0];const a=s/BEND;return [BEND*(1-cos(a)),STRAIGHT+BEND*sin(a),a];};
  // How far a place is from his way.
  const aside=(x,z)=>z>STRAIGHT?abs(x):abs(hypot(x-BEND,z-STRAIGHT)-BEND);
  // Where on his way a place lies (m, as way()).
  const along=(x,z)=>z>STRAIGHT?z-STRAIGHT:-BEND*atan2(STRAIGHT-z,BEND-x);
  const W=()=>giantWalk,own=1000*SIZE/100;// (own: m here for one of his own units: he is 1000 of them high)
  const START=FROM-(typeof giantWalk!=='undefined'?W().gone(FIRST)*own:0),gone=u=>START+W().gone(u)*own;
  // Where the ankle of step j comes to stand: even: his left foot. SIDE: his ankles beside the middle of his way (m).
  const SIDE=68*own,LEAD=()=>W().LEAD*own,LENGTH=()=>W().LENGTH*own;
  function step(j){const left=((j%2)+2)%2===0,[x,z,a]=way(START+j*LENGTH()+LEAD()),m=left?SIDE:-SIDE;return {j,left,x:x+cos(a)*m,z:z-sin(a)*m,a,u:j*OWN};}
  // His way in his own metres, for giantWalk.pose: so his feet stand still in the bend, too.
  const his=s=>{const [x,z,a]=way(START+s*SIZE);return [x/SIZE,z/SIZE,a];};
  // RATE: how fast he may walk, of his own pace: slower the farther behind one is, never standing, never running. lead(z): where on his way he should be while one is at z.
  const RATE=[.60,1.12],lead=z=>FROM*(1-cl((z-TOP)/(4550-TOP))**.94)+max(0,z-4550)*1.02;
  const pace=(s,z)=>cl(1-(s-lead(z))/900,RATE[0],RATE[1]);
  // MEET: his right foot stands as one gets there (else one rides beside it for another whole step, half a minute): u: his time, p: where one is, v: how fast, want: the pace he would have. From farther off: the pace nearest to that at which one of his next right steps is down then. From NEAR m on: while that foot stands he leans on it until one is there; while it is in the air he brings it down. beside: where the small light of a foot standing at step q is, from above.
  const beside=q=>{const s=sin(q.a),c=cos(q.a);return [q.x-c*76+s*38,q.z+s*76+c*38];},MEET={NEAR:750,LEANS:.2,LEAST:.45,MOST:1.25,GOES:34,UNTIL:2.3};
  function meet(u,p,v,want){
    let best=want,d=9;for(let j=2*floor((u/3-1)/2)+1,i=0;i<4;i++,j+=2){
      const [x,z]=beside(step(j)),e=hypot(x-p.x,z-p.z),g=u-j*3;
      if(i===0&&e<MEET.NEAR&&g<MEET.UNTIL)return min(want,max(MEET.LEANS,(MEET.UNTIL-g)/(PACE*(e/30+4))));
      if(i===1&&e<MEET.NEAR)return MEET.MOST;
      const t=max(2,e/max(MEET.GOES,v*.8)),a=max(MEET.LEAST,(.3-g)/(PACE*t)),b=min(MEET.MOST,(1.2-g)/(PACE*t));if(a>b)continue;const r=cl(want,a,b);if(abs(r-want)<d){d=abs(r-want);best=r;}}
    return best;}

  // ---------- the waves of his steps ----------
  // QUICK: how fast one runs over the plain (m/s), FAR: how far it gets, WIDE: half its breadth (m), BLOW: s after his heel (his own) that the whole foot hits. high(r): how high it stands r m from the foot (m).
  const QUICK=82,FAR=2600,WIDE=6.5,BLOW=.45,high=r=>2.5/(1+r/420)*(1-ease(FAR-500,FAR,r));
  const wave=(q,x,z)=>{const r=hypot(x-q.x,z-q.z),d=(r-q.r)/WIDE;return abs(d)>4?0:q.k*high(r)*(exp(-d*d)-.30*exp(-((d+2.1)**2)/1.6));};

  // ---------- the land ----------
  // WATER: how high all water stands. The river: riverZ(x): its middle; HALF: half as wide. BRIDGE: an old stone bridge, broken in the middle (GAP: half the hole). FORD: where it is shallow.
  const WATER=-2.2,HALF=30,BRIDGE={x:70,wide:4.2,long:52,high:4.4,gap:6.5},FORD={x:-215,half:52};
  const riverZ=x=>2650+.10*x+62*sin(x*.0045+.6)+22*sin(x*.013);
  // His sole (m here): half as long, half as wide at the toes and at the heel, how far its middle lies before his ankle.
  const SOLE={long:132,wide:67,heel:50,mid:57};
  // 1 at the edge of his sole that stands at q {x, z, a}.
  function sole(q,x,z){const s=sin(q.a),c=cos(q.a),u=x-q.x,w=z-q.z,l=u*c-w*s,f=u*s+w*c-SOLE.mid,b=SOLE.heel+(SOLE.wide-SOLE.heel)*ease(-100,40,f);return (abs(l/b)**3+abs(f/SOLE.long)**3)**(1/3);}
  // Old footprints of his, ponds for long: he has walked this round since the war. deep: m.
  const OLD=[{x:150,z:1395,a:-1.42,deep:4.6},{x:-265,z:1560,a:-1.38,deep:4.9},{x:-640,z:1380,a:-1.40,deep:4.4},{x:560,z:1600,a:-1.45,deep:4.7},{x:330,z:3560,a:-.95,deep:4.4},{x:-330,z:3830,a:-.75,deep:4.2}];
  // FRESH: how deep a new one is.
  const FRESH=3.5;
  function hills(x,z){
    let h=1.7+5.2*sin(x*.0062+1)*sin(z*.0051+.4)+2.3*sin(x*.017+.3)*sin(z*.0143+2)+.95*sin(x*.041+z*.023)+.36*sin(x*.071+z*.049)+.07*sin(x*.31-z*.27);
    const m=.14+.86*ease(150,430,aside(x,z));h=.7+(h-.7)*m+15*exp(-(x*x+(z-TOP+9)**2)/24000);
    h=.5*(h-1.2+sqrt((h+1.2)**2+1.4));
    const e=abs(z-riverZ(x));if(e<150){h=-1.15+(h+1.15)*ease(42,150,e);h-=(1-ease(15,34,e))*(1.6+3.6*ease(FORD.half*.55,FORD.half*1.35,abs(x-FORD.x)));}
    return h;
  }
  // prints: [{x, z, a, deep} ..]; waves: [{x, z, r, k} ..].
  function land(x,z,prints){
    let h=hills(x,z);for(const q of prints){if(abs(x-q.x)>215||abs(z-q.z)>215)continue;const e=sole(q,x,z);if(e<1.5){const t=1-ease(.80,1.03,e);h+=(.35*h-q.deep-h)*t+1.5*exp(-(((e-1.13)/.10)**2));}}return h;
  }
  const ground=(x,z,prints,waves)=>{let h=land(x,z,prints);for(const q of waves)h+=wave(q,x,z);return h;};
  // The same for the graphics card: prints: x, z, sine and cosine of the way it points times its depth; waves: x, z, how far, how strong.
  const f=v=>v<0?`(${f(-v)}*-1.)`:Number.isInteger(v)?v+'.':v.toFixed(3),PRINTS=8,WAVES=4;
  const GLSL=`uniform vec4 prints[${PRINTS}],waves[${WAVES}];
    float rideAside(vec2 q){return q.y>${f(STRAIGHT)}?abs(q.x):abs(length(q-vec2(${f(BEND)},${f(STRAIGHT)}))-${f(BEND)});}
    float riverZ(float x){return 2650.+.10*x+62.*sin(x*.0045+.6)+22.*sin(x*.013);}
    float sole(vec4 p,vec2 q){float d=length(p.zw);vec2 w=p.zw/d,u=q-p.xy;float l=u.x*w.y-u.y*w.x,a=u.x*w.x+u.y*w.y-${f(SOLE.mid)},b=mix(${f(SOLE.heel)},${f(SOLE.wide)},smoothstep(-100.,40.,a));return pow(pow(abs(l/b),3.)+pow(abs(a/${f(SOLE.long)}),3.),1./3.);}
    float ground(vec2 q){float x=q.x,z=q.y;
      float h=1.7+5.2*sin(x*.0062+1.)*sin(z*.0051+.4)+2.3*sin(x*.017+.3)*sin(z*.0143+2.)+.95*sin(x*.041+z*.023)+.36*sin(x*.071+z*.049)+.07*sin(x*.31-z*.27);
      h=.7+(h-.7)*(.14+.86*smoothstep(150.,430.,rideAside(q)))+15.*exp(-(x*x+(z+${f(9-TOP)})*(z+${f(9-TOP)}))/24000.);h=.5*(h-1.2+sqrt((h+1.2)*(h+1.2)+1.4));
      float e=abs(z-riverZ(x));if(e<150.){h=-1.15+(h+1.15)*smoothstep(42.,150.,e);h-=(1.-smoothstep(15.,34.,e))*(1.6+3.6*smoothstep(${f(FORD.half*.55)},${f(FORD.half*1.35)},abs(x-${f(FORD.x)})));}
      for(int i=0;i<${PRINTS};i++){vec4 p=prints[i];if(p.z*p.z+p.w*p.w<.01||abs(q.x-p.x)>215.||abs(q.y-p.y)>215.)continue;float s=sole(p,q);if(s<1.5){float k=1.-smoothstep(.80,1.03,s),n=(s-1.13)/.10;h+=(.35*h-length(p.zw)-h)*k+1.5*exp(-n*n);}}
      for(int i=0;i<${WAVES};i++){vec4 w=waves[i];if(w.w<=0.)continue;float r=length(q-w.xy),d=(r-w.z)/${f(WIDE)};if(abs(d)<4.)h+=w.w*2.5/(1.+r/420.)*(1.-smoothstep(${f(FAR-500)},${f(FAR)},r))*(exp(-d*d)-.30*exp(-(d+2.1)*(d+2.1)/1.6));}
      return h;}`;

  // ---------- the bridge ----------
  // How high its deck lies at a place, or null beside it and over its hole. (It runs along z over the river.)
  const deckY=t=>-.9+BRIDGE.high*(1-(abs(t)/BRIDGE.long)**2.2);
  function deck(x,z){const t=z-riverZ(BRIDGE.x),n=1.1*sin(x*1.9+(t>0?2:0))+.7*sin(x*4.3);return abs(x-BRIDGE.x)>BRIDGE.wide||abs(t)>BRIDGE.long||abs(t)<BRIDGE.gap+n?null:deckY(t);}

  // ---------- what stands on it ----------
  let seed=5077;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  // (Nothing stands in his prints, on the way to bridge and ford, where he goes. It is a bare plain: grass and stones, no tree, no bush.)
  const bank=(x,z)=>abs(z-riverZ(x)),clear=(x,z)=>OLD.every(q=>sole(q,x,z)>1.3)&&bank(x,z)>62&&aside(x,z)>235&&hypot(x,z-TOP)>120;
  // Rocks that lie about: [kind, x, z, size, turn, how deep, lean] for plainStones: few large ones, one rides round; many low ones, it flows over them.
  function stones(){
    seed=911;const l=[];for(let i=0;i<800;i++){const z=A(TOP+70,5600),x=A(-520,520)*(rnd()<.3?1.7:1),big=rnd()<.13;if(!clear(x,z))continue;l.push([floor(rnd()*4),x,z,big?A(1.6,3.6):A(.25,.8),A(0,6.3),A(.42,.7),0]);}
    // Old stones of the war along the ride: pairs, as if a road had been there.
    for(const [x,z,k,s,a] of [[-13,TOP+330,4,1.7,.3],[15,TOP+352,5,1.6,2.1],[30,560,4,1.8,.5],[61,540,5,1.7,2.2],[-24,900,5,1.8,.9],[12,930,4,1.5,1.2],[58,2560,4,1.9,.1],[84,2566,5,1.7,2.9],[56,2748,5,1.6,.5],[86,2752,4,1.8,1.9],[-10,3420,4,1.8,.7],[22,3450,5,1.6,.4]])l.push([k,x,z,s*1.5,a,k===6?.5:.6,k===6?0:.08]);
    return l;
  }

  // ---------- the leap ----------
  // LAMP: the first camp of his foot (veteran-walls.js) in his own units, from the ankle of his right foot: out to his right, up, ahead: a small warm light. SINKS: how deep he presses the ground down (his units; docs/concepts/stone-giant/prints.js).
  const LAMP=[-63.7,-53.9,31.5],SINKS=9.3;
  // The leap: from a {x, y, z}, with the speed v [x, y, z] one has there, to e {x, y, z, back: [x, y, z], away from the wall there}, in T s: a bow, first on with the horse, then in from behind and a little above; slower towards the end: he is so much larger than he looks that the last of it is long. k: how much of the time is gone (0..1).
  const FLY=[1.7,2.5],leapT=(a,b)=>cl(1.25+hypot(b.x-a.x,b.y-a.y,b.z-a.z)/36,FLY[0],FLY[1]);
  function flight(k,a,v,T,e){k=cl(k,0,1);const t=k*(1.75-.75*k),u=1-t,m=T/5.25,L=min(15,.40*hypot(e.x-a.x,e.y-a.y,e.z-a.z)),b=e.back,f=(p,q,r,s)=>u*u*u*p+3*u*u*t*q+3*u*t*t*r+t*t*t*s;
    return [f(a.x,a.x+v[0]*m,e.x+b[0]*L,e.x),f(a.y,a.y+v[1]*m,e.y+b[1]*L+.40*L,e.y),f(a.z,a.z+v[2]*m,e.z+b[2]*L,e.z)];}
  // Whether one may leap from there now: near enough to the light, on his outer side. stands: s his foot still stands.
  const REACH=46,may=(p,lamp,stands)=>stands>.35&&hypot(p.x-lamp.x,p.z-lamp.z)<REACH;

  // ---------- light ----------
  // Night at the beginning, the first sun as one is over the river, morning at his foot. z: how far one has come. (Never quite 0: then the plain would draw another sky.)
  const NIGHT=[[TOP,1],[1000,.88],[1350,.74],[1800,.58],[2650,.42],[3400,.28],[4200,.15],[5000,.07],[5700,.03]];
  const night=z=>{let i=0;while(i<NIGHT.length-2&&z>NIGHT[i+1][0])i++;const [a,b]=NIGHT[i],[c,d]=NIGHT[i+1],k=cl((z-a)/(c-a));return b+(d-b)*k;};
  // The morning's sun: that of his foot (veteran.js), on his right and a little ahead.
  const SUN=[-.62,.50,.42];

  // ---------- where one begins, and again ----------
  // CAMPS: as far as one has come: there one begins again, on the horse, behind him.
  const CAMPS=[TOP,1200,1780,2560,3000,3900,4700],BEGIN={x:0,z:TOP,yaw:PI+atan2(way(FROM)[0],way(FROM)[1]-TOP)-.09,pitch:.06};
  return {TOP,SIZE,BEND,STRAIGHT,FROM,OWN,PACE,FIRST,START,way,aside,along,own,LENGTH,gone,step,his,RATE,lead,pace,meet,beside,SIDE,QUICK,FAR,WIDE,BLOW,high,wave,WATER,HALF,BRIDGE,FORD,riverZ,SOLE,sole,OLD,FRESH,hills,land,ground,PRINTS,WAVES,GLSL,deckY,deck,bank,clear,stones,LAMP,SINKS,FLY,leapT,flight,REACH,may,NIGHT,night,SUN,BEGIN,CAMPS,cl,ease};
})();

// ---------- the horse, as it goes here (the wind horse of horse-ride.js, heavier) ----------
// h: x, y, z, yaw (it looks along (sin yaw, cos yaw), its left is (cos yaw, -sin yaw)), v, rate, lean, vy, air: s in the air (0: on the ground), breath 0..1, blown: out of breath, trip: s of a stumble left, burst: s of a spurt left.
const rideHorse=(()=>{
  const {min,max,abs,hypot,sin,cos,exp,sqrt,PI}=Math,cl=(x,a,b)=>max(a,min(b,x));
  // m/s. BLOWN: out of breath it goes no faster. SWIMS: in deep water (a print of his is 264 m long: slower, and one is in it for half a minute). EASY: up to here it gets its breath back.
  const WALK=2,TROT=8,CANTER=20,GALLOP=50,BURST=68,BLOWN=27,EASY=30,SWIMS=18;
  // How hard it starts (m/s2) from a stand, from a trot, at a gallop's beginning; BRAKE: S; ROLLS: how it slows by itself (nearly not).
  const START=12,PULL=20,BRAKE=24,SPURT=22;
  // Breath: s of a gallop until it is out of it, s to have it back at a canter, at a trot; a spurt takes SPENT at once and lasts LASTS s. AGAIN: blown until it has so much.
  const LONG=38,BACK=9,REST=5,SPENT=.16,LASTS=3.2,AGAIN=.5;
  // TURN: the most it turns (rad/s), SIDE: sideways (m/s2): at a gallop a bend needs 95 m; TAKES: how soon it is in the bend (1/s). LEAN: at most.
  const TURN=1.9,SIDE=26,TAKES=3.1,LEAN=.34;
  // The jump: up (m/s), G: how it falls, LEAST: so fast at least, WAIT: s after it has landed. CLEARS: so high over the ground a wave goes by under it (m).
  const JUMP=8.4,G=18.5,LEAST=3.5,WAIT=.22,CLEARS=.42;
  const TRIP=.95,NOSE=1.3,WIDE=.5,GAP=.35,HALT=36;
  const horse=(x=0,y=0,z=0,yaw=0)=>({x,y,z,yaw,v:0,rate:0,lean:0,vy:0,air:0,breath:1,blown:false,trip:0,hard:0,burst:0,rest:0,landed:0,ahead:99,slope:0,wet:0,fast:0,round:0,px:0,pz:0});
  const gait=h=>h.v<.25?'stand':h.v<3?'walk':h.v<12?'trot':h.v<26?'canter':h.v<GALLOP+2?'gallop':'burst';
  const turns=v=>min(TURN,SIDE/max(1,v));
  const spur=h=>{if(h.blown||h.burst>0||h.breath<SPENT+.08||h.v<4)return false;h.burst=LASTS;h.breath-=SPENT;return true;};
  const jump=h=>{if(h.air>0||h.trip>0||h.v<LEAST||h.rest>0||h.wet>1)return false;h.vy=JUMP*(.82+.18*min(1,h.v/20));h.air=1e-4;return true;};
  // It stumbles. hard: 0..1.
  const trip=(h,hard)=>{if(h.trip>0&&h.hard>=hard)return;h.trip=TRIP*(.5+.5*hard);h.hard=hard;h.v*=1-.62*hard;h.burst=0;};
  // Free metres ahead that way (W.clear: metres to what it cannot go over).
  const free=(h,W,yaw,far)=>horseRules.free(h,W,yaw,far);
  // One step. i: {go: 1, 0, -1, turn: 1 to its left}. W: {ground(x, z), clear(x, z), top(x, z): the low stone it flows over, water: how high the water stands}. most: a wind from behind (1: none). -> 'land' as it comes down, or ''.
  function ride(h,i,dt,W,most=1){
    let told='';const was=h.v;h.trip=max(0,h.trip-dt);h.rest=max(0,h.rest-dt);h.landed=max(0,h.landed-dt*2.2);
    // breath
    if(h.burst>0){h.burst=max(0,h.burst-dt);if(i.go<0)h.burst=0;h.breath-=dt*.045;}
    else if(h.v>EASY+1.5)h.breath-=dt/LONG*(h.v/GALLOP);else h.breath+=dt/(h.v>TROT+2?BACK:REST);
    h.breath=cl(h.breath,0,1);if(h.breath<=0&&!h.blown){h.blown=true;h.burst=0;told='blown';}if(h.blown&&h.breath>=AGAIN){h.blown=false;told='fresh';}
    const g=W.ground(h.x,h.z),deep=max(0,W.water-g);h.wet=h.air>0?0:deep;
    let top=(h.blown?BLOWN:h.burst>0?BURST:GALLOP)*most;if(!h.air&&deep>.15)top=min(top,deep>1.75?SWIMS:36-14*min(1,(deep-.15)/1.1));
    let v=h.v;
    if(!h.air&&h.trip<=0){
      const pull=v<TROT?START:PULL*(1-.62*cl((v-CANTER)/(GALLOP-CANTER),0,1));
      if(h.burst>0)v=min(top,v+SPURT*dt);else if(i.go>0&&v<top)v=min(top,v+pull*dt);else if(i.go<0)v=max(0,v-(v<TROT?START*1.6:BRAKE)*dt);else if(v>0&&v<WALK)v=min(WALK,v+START*dt);
      if(v>top)v=max(top,v-(deep>.3?26:10)*dt);
      // Up a slope it is slower, down one it runs.
      const s=sin(h.yaw),c=cos(h.yaw),e=(W.ground(h.x+s*2.5,h.z+c*2.5)-W.ground(h.x-s*2.5,h.z-c*2.5))/5;h.slope+=(e-h.slope)*(1-exp(-dt*6));if(v>6)v-=cl(h.slope,-.35,.5)*7*dt;
      // A hard bend costs speed.
      v-=min(1,abs(h.rate)*v/SIDE)**2*3.2*dt*(v>14?1:0);
    }
    // What stands in its way: round it if that is narrow, else it stops before it.
    let to=h.trip>0?i.turn*turns(v)*.4:i.turn*turns(v);const far=max(8,v*.95),d=v>.3||i.go>0?free(h,W,h.yaw,max(far,v*v/2/HALT+1.5)):far;h.ahead=d;
    if(!h.air){
      if(d<far&&v>TROT){const a=max(.10,min(.5,3/max(.5,d))),l=free(h,W,h.yaw+a,far),r=free(h,W,h.yaw-a,far);if(max(l,r)>d+2&&i.turn*(l-r)>=0)to=(l>r?1:-1)*turns(v)*(1.25-.5*d/far);}
      // (Standing before something: it goes round it the shorter way, and stays with the side it has chosen.)
      if(d<2.5&&v<TROT&&i.go>0&&!i.turn){if(!h.round)for(const a of [.5,.9,1.4,2.1]){const l=free(h,W,h.yaw+a,8),r=free(h,W,h.yaw-a,8);if(max(l,r)>5){h.round=l>=r?1:-1;break;}}if(h.round)to=h.round*TURN;}else if(d>6)h.round=0;
      v=min(v,sqrt(2*HALT*max(0,d-GAP)));
    }
    h.v=max(0,v);h.rate+=(to*(h.air?.25:1)-h.rate)*(1-exp(-dt*(h.air?1.2:TAKES)));
    // One step on; never into rock.
    {const yaw=h.yaw+h.rate*dt,x=h.x+sin(yaw)*h.v*dt,z=h.z+cos(yaw)*h.v*dt,L=horseRules.least,now=L(W,x,z,yaw);if(now>=0||now>=L(W,h.x,h.z,h.yaw)){h.x=x;h.z=z;h.yaw=yaw;}else{
      // Brushing by something it gives way to the side; only what stands square before it stops it.
      const e=3.2*dt,k=[1,-1].map(m=>L(W,h.x+cos(h.yaw)*m*e,h.z-sin(h.yaw)*m*e,h.yaw)),m=k[0]>=k[1]?1:-1,was=L(W,h.x,h.z,h.yaw);if(max(...k)>was+1e-5){h.x+=cos(h.yaw)*m*e;h.z-=sin(h.yaw)*m*e;h.v=max(0,min(h.v,3+max(0,h.ahead)*2));}else h.v=0;if(L(W,h.x,h.z,yaw)>=min(0,was))h.yaw=yaw;}}
    // Up and down: a throw's bow in the air; on the ground it feels it a little ahead, with some give.
    const s=sin(h.yaw),c=cos(h.yaw),floor=W.water-1.15;let at=max(W.ground(h.x,h.z),floor);
    if(h.air>0){h.air+=dt;h.vy-=G*dt;h.y+=h.vy*dt;if(h.y<=at&&h.vy<at-h.y+4&&h.air>.05){const hit=-h.vy;h.y=at;h.air=0;h.rest=WAIT;h.landed=cl(hit/9,.3,1);h.vy=-min(4,hit)*.55;told='land';}}
    else{
      const F=10,a=2/F*h.v;let want=max(W.ground(h.x+s*a,h.z+c*a),floor);if(h.v>.3)for(let j=0;j<4;j++){const t=NOSE*.5+h.v*.28*j/3;want=max(want,W.top(h.x+s*t,h.z+c*t));}want=max(want,W.top(h.x,h.z));
      h.vy+=(F*F*(want-h.y)-1.7*F*h.vy)*dt;h.y+=h.vy*dt;if(h.y<at-.12){h.y=at-.12;h.vy=max(0,h.vy);}
      // Over an edge at speed it flies.
      if(h.v>9&&h.y-at>1.1){h.air=1e-4;h.vy=cl(h.vy,-3,5);}
    }
    h.lean+=(cl(h.rate*h.v/9.81*.22,-LEAN,LEAN)-h.lean)*(1-exp(-dt*5));h.fast=max(h.v,h.fast-14*dt);h.took=(h.v-was)/max(dt,1e-4);
    return told;
  }
  return {WALK,TROT,CANTER,GALLOP,BURST,BLOWN,EASY,LONG,BACK,REST,SPENT,LASTS,AGAIN,TURN,SIDE,JUMP,G,CLEARS,TRIP,horse,gait,turns,spur,jump,trip,free,ride};
})();
if(typeof module!=='undefined')module.exports={rideWay,rideHorse};
