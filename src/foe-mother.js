'use strict';
// THE NEST MOTHER: as big as a house, very old, many-legged, thick with hair. She lies across the way on her nest and sleeps. Nothing kills her and nothing hurts her: she has to be got away, or passed.
// Three ways: a BELL draws her off (noise.js: the only thing that does): she gets up, walks there, feels it all over with her forelegs, and comes home again; something heavy that falls on her pins her down for a while (pin()); or one creeps along close under her legs while she sleeps: slowly, not for too long, and never touching her.
// What YOU do brings her to YOU: a shot, a hard landing, a bomb. There she rears up: THE SIGN, always the same, 1 s: a foreleg high over you, a rasp. Then it comes down where you were. Whoever has gone from there is safe. If she feels you too long under her as she sleeps, one leg does the same.
// motherRules: her numbers, her measures, her solid shape, a leg; motherGround: ways over any rock; motherWalker: what she does, step by step, told in the metres of his part (all pure, Node-tested: tests/foe-mother-tests.js).
// nestMother(level, list, o): hangs them into a level, before its play begins (as giantFoes, giantBolts). One global; her body: foe-mother-form.js; how she looks and sounds: foe-mother-look.js, foe-mother-sound.js; her test room: foe-mother-room.js.
//   list, as many as one likes: {u, v: the middle of the nest in the wall's own numbers (aside, up); turn: where her head lies: degrees, 0: up, 90: to +u, 180: down; size; hears; sleep; roams; stays; wall: its id, if it is not the first one}. motherRules.NUMBERS: least, most, first, for the level editor. level.mothers.set(list): all anew, while one plays.
//   o.wall: {F(x, y, z), at(u, v) -> [x, y, z] near the face, out(u, v) -> the way out of it}: a wall that journey-rock.js does not know (the small leg: foe-mother-room.js); o.taught: how often each hint is said (3).
// Her own metres (size 1): x to her right, y to her head, z out of her back; 0: the middle of her forepart.
const motherRules=(()=>{
  const {min,max,hypot,abs,sin,cos,sqrt,exp,PI,atan2}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  // One axis turned towards another by a rad: [a, b] -> both.
  const turn=(a,b,k)=>[add(mul(a,cos(k)),b,sin(k)),add(mul(b,cos(k)),a,-sin(k))];
  const NUMBERS={turn:[-180,180,165],size:[.6,1.3,1],hears:[.5,1.6,1],sleep:[2,8,4],roams:[12,60,34],stays:[4,20,12]},clean=q=>{const o={...q};for(const k in NUMBERS){const [a,b,c]=NUMBERS[k],v=+q[k];o[k]=q[k]===undefined||!Number.isFinite(v)?c:max(a,min(b,v));}return o;};
  // ---------- her measures ----------
  // FORE, HIND: half axes of her two parts; WAIST: where they are joined; BACK: the middle of the hind part from there, along it and out. STAND, LIE: the middle of the forepart over the rock as she walks and as she lies on her nest; BELLY, REST: her hind part's belly over the rock.
  const FORE=[1.42,1.72,.80],HIND=[2.12,2.75,1.72],WAIST=[0,-1.55,.02],BACK=[2.62,.34],STAND=2.35,LIE=1.12,BELLY=.95,REST=.34;
  // Her legs, a side from before to behind: HIPS; HOME: where the foot is set down as she stands, TUCK: as she lies; A: thigh, shin, foot, toes (m); between thigh and shin a short knee piece, KNEE m.
  const HIPS=[[.74,1.12,-.10],[1.06,.42,-.14],[1.10,-.36,-.14],[.84,-1.04,-.08]],HOME=[[3.0,5.5],[5.7,2.7],[5.9,-1.5],[4.1,-5.6]],TUCK=[[1.75,3.55],[3.60,1.75],[4.20,-1.3],[3.85,-4.25]],A=[[2.75,2.35,1.75,.95],[2.60,2.15,1.65,.90],[2.35,1.95,1.55,.85],[2.95,2.55,1.95,1.0]],KNEE=.62,LEGS=[];
  for(const s of [1,-1])for(let i=0;i<4;i++)LEGS.push({s,i,hip:[HIPS[i][0]*s,HIPS[i][1],HIPS[i][2]],home:[HOME[i][0]*s,HOME[i][1]],tuck:[TUCK[i][0]*s,TUCK[i][1]],A:A[i],turn:(((i+(s>0?0:1))%2)*.5+(3-i)*.075)%1});
  // SPAN: over her legs, aside and along, and how far out she stands (m).
  const SPAN=[13.4,13.6,5.6];
  // ---------- how she goes ----------
  // SPEED: m/s, ACC, STOP: m/s2; TURNS: rad/s, STRIDE: m in one round of her legs, SWING: the part of it a foot is in the air, LIFTS: how high (m).
  const SPEED=1.9,ACC=.8,STOP=1.5,TURNS=.58,STRIDE=4.2,SWING=.42,LIFTS=1.05;
  // WAKES: s until she gets up: first her breath stops, then her eyes, one foreleg; RISES, SETTLES: s to get up, to lie down; REACH: so far from the middle of her forepart her forelegs reach (m); FEELS: s between two touches of a bell.
  const WAKES=.95,RISES=1.9,SETTLES=3.4,REACH=4.7,LOOKS=3.2,BREATH=5.4;
  // ---------- what she hears and feels ----------
  // (As the listener: a small noise adds up to 1, after HUSH s without one it sinks by SINKS a second: one stroke each 1.3 s wakes nobody.)
  const SMALL=12,NEAR=.55,FAR=.92,HUSH=.25,SINKS=.8,RUNG=.3;
  // Who is under her as she sleeps warms her: nearer than SKIN m: in SKINS s she feels him; under her legs (UNDER m round her): in UNDERS s, close to her and farther off; else it cools in COOLS s. EYE: from there on one eye opens, HAIR: her hair stands up and the nearest foot is lifted a little.
  const SKIN=1.0,SKINS=7,UNDER=5.0,UNDERS=[18,40],COOLS=9,EYE=.45,HAIR=.72;
  const share=(d,loud=SMALL)=>1-ease(NEAR*loud,FAR*loud,d);
  // ---------- the blow ----------
  // SIGN: s, always the same; FALLS: s from up there down to the rock; WIPES: then so far along the rock (m) in WIPE s; HIT: whoever is still that near (m); the rest as the listener's: whoever moves aside AWAY m or any way AWAYS m, or pushes aside for TRIED s, has got away.
  const SIGN=1.0,FALLS=.26,WIPES=1.9,WIPE=.34,HIT=1.45,KNEEL=.35,TOPS=1.62,AWAY=.55,AWAYS=.8,TRIED=.25,CLEAR=2.1;
  // Never while he moves, nor so shortly before that you could not get hold again: AFTER s must be left; STILL s he has to stand; REST_: s after you fell; HELD: s you must have had a hold; WEAK: with less strength she waits; PATIENT: so long.
  const AFTER=1.2,STILL=.4,REST_=2,FELL=6,HELD=.45,WEAK=35,PATIENT=7,PINNED=12;
  // Struck: along the wipe, off the wall, up (m/s); then the air behind it draws you back to the wall (tow: word for word the listener's).
  const THROWN=[3.4,2.5,1.4],DRAW=17,DRAWS=1.7,NEXT=.74,IN_=5,SINK=5.4;
  function tow(v,n,d,t,dt){
    if(t<.08)return v;const now=v[0]*n[0]+v[2]*n[2],want=-min(IN_,max(0,(min(d,3)-NEXT)*3.8)),next=now>want?max(want,now-DRAW*dt):min(want,now+DRAW*dt),k=exp(-1.1*dt);
    return [(v[0]-n[0]*now)*k+n[0]*next,max(-SINK,v[1]),(v[2]-n[2]*now)*k+n[2]*next];
  }
  // ---------- her solid shape: two eggs and her jaws ----------
  // e: [middle, half axes] in the metres of its part (0: fore, 1: hind).
  const EGGS=[[0,[0,0,.06],[FORE[0],FORE[1],FORE[2]]],[0,[0,1.78,-.25],[.80,.72,.66]],[1,[0,-BACK[0],BACK[1]],HIND]];
  const egg=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=hypot(a,b,d),l=hypot(a/r[0],b/r[1],d/r[2]);return l<1e-6?-min(...r):k*(k-1)/l;};
  // SACS: [aside, along her, how large] in the nest's own metres: the silk balls with her young.
  const SACS=[[-.72,.30,.62],[.62,.62,.70],[.10,-.62,.74],[-1.12,-.98,.50],[1.20,-.72,.54],[-.10,1.45,.46]];
  // A ray into such an egg: metres, or Infinity.
  function into(o,d,c,X,Y,Z,r){const w=sub(o,c),a=[dot(w,X)/r[0],dot(w,Y)/r[1],dot(w,Z)/r[2]],b=[dot(d,X)/r[0],dot(d,Y)/r[1],dot(d,Z)/r[2]],q=dot(b,b),h=dot(a,b),e=dot(a,a)-1;if(e<0)return 0;const s=h*h-q*e;return s<0||h>0?Infinity:(-h-sqrt(s))/q;}
  // A ray (unit d) and a thick stretch p..q: metres to it, or Infinity.
  function rod(a,d,p,q,r){const ba=sub(q,p),oa=sub(a,p),bb=dot(ba,ba),bd=dot(ba,d),bo=dot(ba,oa),od=dot(oa,d),oo=dot(oa,oa),A=bb-bd*bd,B=bb*od-bo*bd,C=bb*oo-bo*bo-r*r*bb,h=B*B-A*C;if(h<0||A<1e-9)return Infinity;const t=(-B-sqrt(h))/A,y=bo+t*bd;return y>0&&y<bb&&t>=0?t:Infinity;}
  // From a point to the piece b-c: metres.
  const between=(a,b,c)=>{const v=sub(c,b),t=max(0,min(1,dot(sub(a,b),v)/(dot(v,v)||1)));return len(sub(a,add(b,v,t)));};
  // ---------- a leg ----------
  // From hip to foot: [hip, knee, its other side, ankle, toe joint, tip]. n: out of the rock; k: size; hang: 0..1: in the air its foot hangs and trails.
  function leg(l,hip,tip,n,k=1,hang=0){
    const [a,b,c,e]=l.A.map(v=>v*k),q=KNEE*k,d=sub(tip,hip),flat=sub(d,mul(n,dot(d,n))),out=len(flat)>1e-4?unit(flat):[1,0,0],joint=add(tip,unit(add(mul(n,mix(.80,.55,hang)),out,mix(-.46,.30,hang))),e),ankle=add(joint,unit(add(mul(n,mix(.95,.90,hang)),out,mix(-.16,-.10,hang))),c);
    const P=a+q/2,Q=b+q/2,v=sub(ankle,hip),L=len(v),s=min(P+Q-.03*k,max(abs(P-Q)+.1,L)),u=unit(v),h=(P*P+s*s-Q*Q)/(2*P*s),w=sub(n,mul(u,dot(n,u))),up=unit(len(w)>.05?w:out),m=add(add(hip,u,P*h*(L/s>1?L/s:1)),up,P*sqrt(max(0,1-h*h)));
    return [hip,add(m,unit(sub(hip,m)),q/2),add(m,unit(sub(ankle,m)),q/2),ankle,joint,tip];
  }
  return {add,sub,mul,dot,cross,len,unit,mix,mix3,ease,turn,NUMBERS,clean,FORE,HIND,WAIST,BACK,STAND,LIE,BELLY,REST,HIPS,HOME,TUCK,A,KNEE,LEGS,SPAN,SPEED,ACC,STOP,TURNS,STRIDE,SWING,LIFTS,WAKES,RISES,SETTLES,REACH,LOOKS,BREATH,SMALL,HUSH,SINKS,RUNG,SKIN,SKINS,UNDER,UNDERS,COOLS,EYE,HAIR,share,SIGN,FALLS,WIPES,WIPE,HIT,KNEEL,TOPS,AWAY,AWAYS,TRIED,CLEAR,AFTER,STILL,REST_,FELL,HELD,WEAK,PATIENT,PINNED,THROWN,DRAWS,tow,EGGS,SACS,egg,into,rod,between,leg};
})();

// ---------- ways over any rock ----------
// F(x, y, z): metres to it. under(q, n): the rock under a place, looked for along n: {p, n} or null; nearest(q); way(a, b): a way over it from {p, n} to the place b, as a large beast goes: {long, at(s) -> {p, n}}.
function motherGround(F){
  const R=motherRules,{add,sub,mul,dot,cross,len,unit,mix3}=R,{min,max,abs,cos,sin,floor}=Math,far=(a,b)=>len(sub(a,b));
  const slope=(p,e=.4)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  // (Past a step of the rock the look may land inside it: back out, by halves.)
  function rock(a,d,most){for(let t=0,b=0,i=0;t<most&&i<90;i++){const f=F(...add(a,d,t));if(f<.02){if(f>-.04||!i)return t;let c=t;for(let j=0;j<8;j++){const m=(b+c)/2;if(F(...add(a,d,m))<.01)c=m;else b=m;}return c;}b=t;t+=max(.03,min(f,3)*.85);}return Infinity;}
  function under(q,n,most=4,up=2){const a=add(q,n,up);if(F(...a)<.05)return null;const d=rock(a,mul(n,-1),most+up);if(d===Infinity)return null;const p=add(a,n,-d);return {p,n:slope(p)};}
  function nearest(q){let p=q.slice();for(let i=0;i<30;i++){const f=F(...p);if(!(abs(f)<14))return null;if(abs(f)<.02)break;p=add(p,slope(p,.2),-f*.9);}return abs(F(...p))<.15?{p,n:slope(p)}:null;}
  // Along the rock, each .5 m, as near to b as it gets. (Where the straight way is shut: a little to the side, more.)
  const TURNS=[0,.7,-.7,1.4,-1.4],UP=[0,1,0];
  function trail(a,b,most=70){
    const L=[a],H=.5;let {p,n}=a,side=0,near=far(p,b),gain=0;for(let i=0;i<most/H;i++){const d=sub(b,p),l=len(d);if(l<.6)break;let t=sub(d,mul(n,dot(d,n)));
      if(len(t)<l*.5){const r=unit(cross(UP,n));if(!side)side=dot(d,r)<0?-1:1;t=add(unit(t),r,side*2);}t=unit(sub(t,mul(n,dot(t,n))));
      let e=null;const x=cross(n,t);for(const a of TURNS){const w=a?add(mul(t,cos(a)),x,sin(a)):t;e=under(add(p,w,H),n,1.6,1.2)||under(add(p,w,.25),unit(add(n,w,1.1)),2.6,.9)||under(add(p,w,H),n,1.6,2.6);if(e&&far(e.p,p)<.08)e=null;if(e)break;}if(!e)break;
      p=e.p;n=unit(mix3(n,e.n,.6));L.push({p,n});const g=far(p,b);if(g<near-.05){near=g;gain=i;}else if(i-gain>60)break;}
    return L;
  }
  function way(a,b){
    const end=L=>far(L[L.length-1].p,b);let best=trail(a,b);
    if(end(best)>1.6)for(const d of [[0,8],[0,-8],[8,3],[-8,3],[8,-6],[-8,-6],[0,15]]){const x=unit(cross(UP,a.n)),v=nearest(add(add(add(mix3(a.p,b,.5),a.n,2),UP,d[1]),x,d[0]));if(!v)continue;const q=trail(a,v.p),r=[...q,...trail(q[q.length-1],b).slice(1)];if(end(r)<end(best)-.3)best=r;if(end(best)<1.6)break;}
    // No sharp corners, and which way is out told over a wide piece of it: she is long.
    const N=best.length,soft=(f,w)=>best.map((e,i)=>{let s=[0,0,0],m=0;for(let j=-w;j<=w;j++){const q=best[max(0,min(N-1,i+j))],k=1-abs(j)/(w+1);s=add(s,f(q),k);m+=k;}return mul(s,1/m);});
    const P=N>2?soft(q=>q.p,3):best.map(q=>q.p),M=N>2?soft(q=>q.n,6):best.map(q=>q.n);if(N>2){P[0]=best[0].p;P[N-1]=best[N-1].p;}const Q=P.map((p,i)=>{const n=unit(M[i]),e=i&&i<N-1?under(p,n,2,2):null;return {p:e?e.p:p,n};}),S=[0];for(let i=1;i<N;i++)S.push(S[i-1]+far(Q[i].p,Q[i-1].p));
    return {long:S[N-1],end:end(best),at(s){if(N<2)return Q[0];let i=0;while(i<N-2&&S[i+1]<s)i++;const k=max(0,min(1,(s-S[i])/((S[i+1]-S[i])||1)));return {p:mix3(Q[i].p,Q[i+1].p,k),n:unit(mix3(Q[i].n,Q[i+1].n,k))};}};
  }
  return {F,slope,rock,under,nearest,trail,way,far};
}

// ---------- what she does ----------
// o: an entry (motherRules.clean) and {F(x, y, z): metres to his rock, at: [x, y, z] near the middle of the nest, out: the way out of the rock there, busy(): something else is just about to strike}.
// hear(e, at): a noise (noise.js), at: where, in this part's metres. pin(s): something heavy lies on her for s seconds. update(dt, you, him): you: {feet, head: places, n: the wall's way out, held: s you have had a hold, holds: you have one, aside: you push aside, weak, safe, away: on a rope} or null; him: {on: he moves, near: he is about to, until: s until he moves, still: s since, rest: thrown or fallen a moment ago}.
// c: {st: 'sleeps' 'wakes' 'rises' 'goes' 'feels' 'waits' 'strikes' 'looks' 'homes' 'settles' 'pinned', t; p, n: the rock under her, f: where her head is; up: 0 she lies .. 1 she stands; eyes, hair, rear: 0..1: open, on end, reared; act: the blow of one leg}; events: {type, ..}.
// A, B: how her two parts lie now: {o, X, Y, N}; joints(i): a leg; F(x, y, z, most): metres to her; gap(you): metres between you.
function motherWalker(o){
  const R=motherRules,{add,sub,mul,dot,cross,len,unit,mix,mix3,ease,turn}=R,{min,max,abs,hypot,sin,cos,exp,PI,atan2,floor}=Math,G=motherGround(o.F),k=o.size||1,UP=[0,1,0],events=[],busy=o.busy||(()=>false);
  const spring=(x=0)=>({x,v:0}),pull=(s,to,w,z,dt)=>{s.v+=(w*w*(to-s.x)-2*z*w*s.v)*dt;s.x+=s.v*dt;},toward=(a,b,dt,r)=>a+(b-a)*(1-exp(-dt*r));
  const c={st:'off',t:0,p:o.at.slice(),n:o.out.slice(),f:[0,1,0],up:0,v:0,w:0,s:0,phase:0,A:0,W:0,quiet:9,clock:0,air:0,lung:0,eyes:0,hair:0,rear:0,feel:0,strain:0,hoist:0,need:0,act:null,goal:null,way:null,rung:-9,tries:0,stuck:0,held:0,steps:0,signs:0,hits:0,misses:0,woken:0,
    h:spring(),roll:spring(),pitch:spring(),sway:spring(),phi:spring(),psi:spring(),rho:spring()};
  const tell=(type,e={})=>{if(events.length>80)events.shift();events.push({type,c,...e});},go=(st,e)=>{c.st=st;c.t=0;tell(st,e);};
  let seat=null,rest=0,guest=null,A=null,B=null;
  // ---------- her nest ----------
  function sit(){
    const n0=unit(o.out),e=G.under(o.at,n0,7,5)||G.nearest(o.at);if(!e)return false;const x0=unit(cross(UP,n0)),y0=cross(n0,x0);let n=[0,0,0],m=0;
    for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++){const q=G.under(add(add(e.p,x0,i*1.0*k),y0,j*1.3*k),n0,5,4);if(q){n=add(n,q.n);m++;}}if(m<8)return false;n=unit(add(n,n0,m*.4));
    const a=(o.turn??R.NUMBERS.turn[2])*PI/180,side=unit(cross(UP,n)),up=cross(n,side),f=unit(add(mul(up,cos(a)),side,sin(a)));
    // (The middle of the nest is under her hind part; her forepart lies so far before it.)
    const p=G.under(add(e.p,f,1.75*k),n,6,4);if(!p)return false;const x=cross(f,n);seat={at:e.p,p:p.p,n,f,side,up,x,sacs:R.SACS.map(([a,b,g])=>{const q=G.under(add(add(e.p,x,a*k),f,b*k),n,4*k,2.6*k);return q&&{at:add(q.p,n,g*.62*k),r:g*k};}).filter(Boolean)};return true;
  }
  function lay(){Object.assign(c,{st:'sleeps',t:0,p:seat.p.slice(),n:seat.n.slice(),f:seat.f.slice(),up:0,v:0,w:0,s:0,A:0,W:0,quiet:9,eyes:0,hair:0,rear:0,feel:0,strain:0,hoist:0,need:0,act:null,goal:null,way:null,tries:0,stuck:0,hung:0});for(const s of [c.h,c.roll,c.pitch,c.sway,c.phi,c.psi,c.rho]){s.x=0;s.v=0;}
    for(let i=0;i<60;i++)frames(1/30);for(const q of legs){q.out=0;const e=plant(q);q.at=q.from=q.to=e;q.p=e.p.slice();q.n=e.n;q.t=1;q.air=0;}for(let i=0;i<120;i++){frames(1/30);c.phi.x+=(c.lag-c.phi.x)*.25;}events.length=0;}
  // ---------- how she lies: two parts ----------
  const UNDERSIDE=[[0,-1.3,-1.05],[0,-R.BACK[0],R.BACK[1]-R.HIND[2]],[0,-3.9,-1.10],[1.45,-R.BACK[0],-.70],[-1.45,-R.BACK[0],-.70],[0,-5.0,-.35]];
  // The forepart over the rock under it; the hind part hangs at the waist, follows a little late, and lies on the rock or keeps off it.
  const box=(X,Y,o)=>{Y=unit(Y);X=unit(sub(X,mul(Y,dot(X,Y))));return {o,X,Y,N:cross(X,Y)};},out=(q,b)=>add(add(add(b.o,b.X,q[0]*k),b.Y,q[1]*k),b.N,q[2]*k),into=(p,b)=>{const d=sub(p,b.o);return [dot(d,b.X)/k,dot(d,b.Y)/k,dot(d,b.N)/k];};
  function frames(dt,save=true){
    const e=ease(0,1,c.up),l=c.lung,X0=cross(c.f,c.n);
    let X=X0,Y=c.f,N=c.n;[Y,N]=turn(Y,N,c.pitch.x);[X,N]=turn(X,N,c.roll.x);
    const high=(mix(R.LIE,R.STAND,e)+.04*l+c.h.x)*k+c.hoist+c.need,a=box(X,Y,add(add(c.p,c.n,high),X0,c.sway.x*k));
    let T=mul(a.Y,-1),M=a.N;[T,M]=turn(T,M,c.phi.x);const W=out(R.WAIST,a);{const s=cross(T,M),q=turn(T,s,c.psi.x);T=q[0];}
    let bx=cross(mul(T,-1),M);[bx,M]=turn(bx,M,c.rho.x);const b=box(bx,mul(T,-1),W);
    if(save){A=a;B=b;c.high=high/k;
      // (What of her is too near the rock pushes her up; so far her hind part has to rise or sink.)
      if(dt>0){let n=0;for(const q of [[0,0,-.80],[0,1.2,-.62],[.9,0,-.62],[-.9,0,-.62]])n=max(n,(.40+.55*e)*k-G.F(...out(q,a)));c.need=toward(c.need,max(0,c.need+(n>0?n:-.25*k)),dt,n>0?5:1);
let e1=-9;for(const [x,y,z] of UNDERSIDE)e1=max(e1,(mix(R.REST,R.BELLY,e)*k*(z<-1?1:.7)-G.F(...out([x,y,z],b)))/(-y*k));const lag=c.lag??0,to=max(-1.05,min(.62,c.phi.x+e1));c.lag=toward(lag,to,dt,to>lag?9:3);}}
    return [a,b];
  }
  // ---------- her feet ----------
  const legs=R.LEGS.map(l=>({l,out:0,t:1,T:.6,air:0,high:0,at:null,from:null,to:null,p:null,n:null,hung:0,late:0})),reach=l=>(l.A[0]+l.A[1]+R.KNEE+l.A[2]*.8+l.A[3]*.55)*k;
  // Where a foot is set down if she is `ahead` m farther on her way, turned by `yaw`: on the rock; round its edges, too; never on you.
  function plant(q,ahead=0,yaw=0){
    const {l}=q,w=c.way&&ahead?c.way.at(max(0,min(c.way.long,c.s+ahead))):null,n=w?unit(add(w.n,c.n)):c.n,p=w?add(c.p,sub(w.p,c.way.at(c.s).p)):c.p;let f=unit(sub(c.f,mul(n,dot(c.f,n))));if(yaw)f=turn(f,cross(n,f),yaw)[0];
    const X=cross(f,n),e=q.out,h=[mix(l.tuck[0],l.home[0],e)*k,mix(l.tuck[1],l.home[1],e)*k],hip=add(add(add(p,n,(mix(R.LIE,R.STAND,c.up)+l.hip[2])*k),X,l.hip[0]*k),f,l.hip[1]*k),far=reach(l);let best=null,least=1e9;
    for(const m of [1,.86,.72,.58]){const d=add(mul(X,h[0]*m),f,h[1]*m),s=unit(d),g=add(p,d);for(const [dir,most,up] of [[n,3.4*k,3.2*k],[unit(add(mul(n,.8),s)),4.5*k,1.2*k]]){const a=G.under(g,dir,most,up);if(!a)continue;const r=G.far(a.p,hip);if(r<far*.93){best=a;least=0;break;}if(r<least){least=r;best=a;}}if(least===0)break;}
    // (No rock out there, at an edge of him: the nearest there is, else where it stood.)
    if(!best)for(const m of [.6,.35]){const a=G.nearest(add(add(p,X,h[0]*m),f,h[1]*m));if(a&&(!best||G.far(a.p,hip)<G.far(best.p,hip)))best=a;}if(!best)best=q.at||G.nearest(p)||{p:add(add(p,X,h[0]*.6),f,h[1]*.6),n};
    if(guest)for(const m of [guest.feet,guest.mid,guest.head]){const d=sub(best.p,m),r=len(d);if(r<1.15){const a=G.under(add(best.p,r>.05?mul(d,1/r):X,1.3-r),best.n,2,1.4);if(a)best=a;}}
    return best;
  }
  // (Slowly up, over the place, and down on it with her weight.)
  const airOf=t=>t<.46?ease(0,.46,t):1-((t-.46)/.54)**2.2,overOf=t=>ease(.02,.92,t);
  function lift(q,to,T){q.from=q.at;q.to=to;q.t=0;q.T=T;q.high=R.LIFTS*k*(.55+.45*min(1,G.far(q.from.p,to.p)/(2.4*k)));for(const t of [.2,.35,.5,.65,.8]){const m=mix3(q.from.p,to.p,overOf(t)),f=G.F(...m);if(f<.25*k)q.high=min(3.2*k,max(q.high,(.35*k-f)/max(.25,airOf(t))));}}
  const beside=q=>legs.filter(g=>g!==q&&(g.l.s===q.l.s?abs(g.l.i-q.l.i)===1:g.l.i===q.l.i));
  function steps(dt,moved){
    const speed=abs(c.v)+abs(c.w)*4.4*k,walks=speed>.12;c.phase+=(moved+abs(c.w)*dt*4.4*k)/(R.STRIDE*k);const T=walks?max(.62,min(1.05,R.SWING*R.STRIDE*k/max(.6,speed))):.78;
    for(const [i,q] of legs.entries()){
      if(c.act&&c.act.q===q){blow(q,dt);continue;}
      if(q.t<1){q.t=min(1,q.t+dt/q.T);q.air=airOf(q.t);const n=unit(mix3(q.from.n,q.to.n,q.t)),m=sub(A.o,q.p),in_=sub(m,mul(n,dot(m,n)));q.p=add(add(mix3(q.from.p,q.to.p,overOf(q.t)),n,q.high*q.air),unit(in_),.34*k*sin(PI*q.t)**2*min(1,q.high/k));q.n=n;q.hung=toward(q.hung,q.t<.66?.85:0,dt,q.t<.66?5:9);
        if(q.t>=1){q.air=0;q.at=q.to;q.p=q.at.p.slice();q.n=q.at.n;c.steps++;const m=min(1,q.high/k);c.h.v-=.34*m;c.roll.v+=.085*q.l.s*m;c.pitch.v+=(q.l.i<2?-.06:.06)*m;c.phi.v-=.16*m;c.rho.v+=.10*q.l.s*m;tell('step',{at:q.at.p,n:q.at.n,i,hard:m});}
        continue;}
      q.hung=0;if(c.hangs){/* (he moves: she clings) */continue;}
      // Its turn in the round; as she stands: whoever is far from its place; and at once whoever cannot reach any more.
      const u=c.phase+q.l.turn,turnOf=floor(u),in_=u-turnOf;if(!q.want||c.clock>q.asks){/* (eight times a second: to feel for the rock costs time) */q.asks=c.clock+.125;q.want=plant(q);}const want=q.want,d=G.far(want.p,q.at.p),air=legs.filter(g=>g.t<1).length,near=beside(q).some(g=>g.t<1&&g.t<.78),hip=G.far(out(q.l.hip,A),q.at.p);
      if(near||air>3)continue;const over=hip>reach(q.l)*.97||d>3.4*k;
      if(walks&&in_<.30&&q.turn!==turnOf&&d>.45*k||!walks&&d>(c.up>.02&&c.up<.98?.7:.95)*k&&c.clock>q.late||over&&air<3){q.turn=turnOf;q.late=c.clock+.25;const s=walks?(T+R.STRIDE*k*(1-R.SWING)*.5/max(.8,speed)):0;q.want=null;lift(q,plant(q,c.v*s,c.w*s*.8),walks?T:.74+.1*(i%3));}
    }
  }
  // ---------- the blow of one leg ----------
  // act: {q: which one, t, at: {p, n}: where it will come down, dir: which way it wipes then, was: where you were as the sign began, off: you have got away}.
  function strike(y){
    const m=chest(y),e=G.nearest(m)||{p:add(m,y.n,-.6),n:y.n},lying=c.up<.5;let best=null,least=1e9;
    for(const q of legs){if(!lying&&q.l.i>0)continue;const d=G.far(q.p,e.p)+(lying?0:0);const r=G.far(out(q.l.hip,A),e.p);if(r>reach(q.l)*1.02&&lying)continue;if(d<least){least=d;best=q;}}if(!best)return false;
    let d=sub(e.p,out([0,lying?best.l.hip[1]:1.5,0],A));d=sub(d,mul(e.n,dot(d,e.n)));if(!lying)d=add(unit(d),A.X,best.l.s*.9);const t=len(d)>.1?unit(sub(d,mul(e.n,dot(d,e.n)))):A.X;
    if(best.t<1){best.t=1;best.air=0;best.at={p:best.p.slice(),n:best.n};}
    c.act={q:best,y,t:0,from:best.p.slice(),at:e,dir:t,was:m,far:0,tried:0,off:false,lying,done:false,hit:false};c.signs++;tell('signs',{at:e.p,n:e.n,lying});return true;
  }
  const chest=y=>mix3(y.feet,y.head,.55),ends=y=>[mix3(y.feet,y.head,R.KNEEL/1.8),mix3(y.feet,y.head,R.TOPS/1.8)];
  function follow(a,y,dt){const d=sub(chest(y),a.was),n=y.n,s=hypot(d[0]-n[0]*dot(d,n),d[2]-n[2]*dot(d,n));a.far=max(a.far,s/R.AWAY,len(d)/R.AWAYS);if(y.aside)a.tried+=dt;if(!a.off&&(a.far>=1||a.tried>R.TRIED))a.off=true;}
  function blow(q,dt){
    const a=c.act,n=a.at.n,S=R.SIGN,t0=a.t;a.t+=dt;const t=a.t,hip=out(q.l.hip,A),back=unit(sub(hip,a.at.p)),top=add(add(a.at.p,n,(a.lying?3.3:4.3)*k),sub(back,mul(n,dot(back,n))),(a.lying?.5:1.0)*k);
    if(guest&&t<S+R.FALLS)follow(a,a.y,dt);
    if(t<S){// up, over you; it hangs there and trembles; just before it falls it goes a little higher
      const e=ease(0,.42,t),w=ease(S-.26,S,t),m=mix3(a.from,top,e),j=.05*k*ease(.35,.6,t);q.p=add(add(m,n,(1.1*sin(PI*e)*(1-e)+.65*w)*k),A.X,j*sin(t*47));q.p=add(q.p,A.Y,j*sin(t*61+1));q.n=n;q.hung=toward(q.hung,1,dt,8);q.air=1;a.top=q.p.slice();return;}
    // (Who has got away is left alone: it comes down beside him.)
    if(t0<S&&a.off&&guest){const h=chest(a.y);let d=sub(a.at.p,h);d=sub(d,mul(n,dot(d,n)));const g=len(d);if(g<R.CLEAR){const e=G.under(add(a.at.p,g>.1?unit(d):mul(a.dir,-1),R.CLEAR-g),n,3,2);if(e)a.at=e;}const w=sub(a.at.p,h);if(dot(w,a.dir)<0)a.dir=mul(a.dir,-1);}
    if(t<S+R.FALLS){const e=(t-S)/R.FALLS;q.p=mix3(a.top,a.at.p,e**2.3);q.hung=toward(q.hung,0,dt,20);return;}
    if(!a.done){a.done=true;q.air=0;q.p=a.at.p.slice();c.h.v-=1.3;c.pitch.v-=.35;c.phi.v-=.4;tell('blow',{at:a.at.p,n,dir:a.dir});}
    // Along the rock, outwards; whoever still hangs there is wiped off.
    const e=min(1,(t-S-R.FALLS)/R.WIPE),m=G.under(add(a.at.p,a.dir,R.WIPES*k*ease(0,1,e)),n,2.5,1.5);if(m){q.p=m.p;q.n=m.n;}
    if(a.y&&guest&&!a.off&&!a.hit&&e<.9&&a.y.holds&&!a.y.away){const [u,v]=ends(a.y);if(min(R.between(q.p,u,v),R.between(a.at.p,u,v))<R.HIT*(.5+.5*k)){a.hit=true;c.hits++;rest=R.REST_;const T=R.THROWN,d=a.dir,w=a.y.n;tell('hit',{at:chest(a.y),n:w,v:[d[0]*T[0]+w[0]*T[1],max(-1.5,d[1]*T[0]*.6)+T[2],d[2]*T[0]+w[2]*T[1]]});}}
    if(t>S+R.FALLS+R.WIPE+.45){if(!a.hit)c.misses++;q.at=q.from=q.to={p:q.p.slice(),n:q.n};q.t=1;q.late=c.clock+.5;const lying=a.lying;c.act=null;if(lying){c.W=.2;c.A=0;tell('sinks');}else{go('looks');}}
  }
  function drop(){const a=c.act;if(!a)return;const q=a.q;c.act=null;q.at=G.nearest(q.p)||a.at;const to=plant(q);q.from={p:q.p.slice(),n:q.n};q.at=q.from;lift(q,to,.6);q.high=.2*k;}
  // May she strike now?
  const fair=(y,him)=>y&&!him.on&&!him.near&&him.still>=R.STILL&&him.until>=R.SIGN+R.FALLS+R.AFTER&&!him.rest&&rest<=0&&!y.safe&&!y.away&&y.holds&&y.held>=R.HELD&&!y.weak&&!busy();
  // ---------- hearing, feeling ----------
  const awake=()=>c.st!=='sleeps'&&c.st!=='settles'&&c.st!=='off';
  function alarm(at,kind,stays=0){
    if(c.st==='pinned'){c.after={at,kind,stays};return;}c.goal={at:at.slice(),kind,stays};c.way=null;c.quiet=0;
    if(c.st==='sleeps'||c.st==='settles'){if(c.act)drop();c.woken++;go(c.up>.25?'rises':'wakes',{at});}else if(c.st==='strikes'){if(kind==='bell'){drop();go('goes',{at});}}else if(c.st!=='wakes'&&c.st!=='rises')go('goes',{at});
  }
  function hear(e,at){
    if(!seat||c.st==='off')return;if(typeof giantNoise!=='undefined'&&!giantNoise.calls(e))return;const bell=e.kind==='bell'&&!e.yours,loud=e.loud*(o.hears||1),d=G.far(at,A?A.o:c.p);
    if(e.loud>R.SMALL){if(d>loud)return;if(bell)c.rung=c.clock;else if(c.clock-c.rung<R.RUNG)return;
      // (Too far from her nest: she only looks up.)
      if(G.far(at,seat.p)>(o.roams||34)){c.W=max(c.W,.6);return;}
      if(bell&&c.st==='feels'&&c.goal&&G.far(c.goal.at,at)<3){c.goal.stays=max(c.goal.stays,c.t+(e.stays||o.stays||12));return;}alarm(at,bell?'bell':'you',bell?e.stays||o.stays||12:0);return;}
    const m=R.share(d,loud);if(m<=.01)return;c.A=min((o.sleep||4)*1.2,c.A+m);c.quiet=0;
  }
  function pin(s=R.PINNED){if(!seat||c.st==='off')return false;if(c.act)drop();c.pinFor=s;c.v=0;c.after=null;c.h.v-=3.2;c.phi.v-=1.4;c.pitch.v-=.6;go('pinned');return true;}
  // ---------- her solid shape ----------
  function F(x,y,z,most=1e9){
    if(!A)return 1e3;const p=[x,y,z],r=G.far(p,A.o);let s=1e3;const w=G.far(p,seat.at);if(w>4*k)s=w-3*k;else for(const q of seat.sacs)s=min(s,G.far(p,q.at)-q.r*.95);if(r>11*k){s=min(s,r-8.6*k);return s<most?s:most;}const a=into(p,A),b=into(p,B);let d=1e9;for(const [n,m,h] of R.EGGS){const q=n?b:a,e=R.egg(q[0],q[1],q[2],m,h);if(e<d)d=e;}d=min(d*k,s);return d<most?d:most;
  }
  const points=y=>[y.feet,mix3(y.feet,y.head,.33),mix3(y.feet,y.head,.66),y.head],gap=(y,a=A,b=B)=>{let d=1e9;for(const p of points(y)){const u=into(p,a),v=into(p,b);for(const [n,m,h] of R.EGGS){const q=n?v:u;d=min(d,R.egg(q[0],q[1],q[2],m,h)*k);}}return d;};
  function rayHit(a,d){let b=null;const put=(t,at)=>{if(t<(b?b.dist:Infinity)&&t<200){const p=add(a,d,t);b={dist:t,at:p,out:unit(sub(p,at))};}};
    for(const [n,m,h] of R.EGGS){const q=n?B:A,e=out(m,q);put(R.into(a,d,e,q.X,q.Y,q.N,h.map(v=>(v+.10)*k)),e);}
    for(let i=0;i<8;i++){const l=joints(i);for(let j=1;j<6;j++){const t=R.rod(a,d,l[j-1],l[j],[.40,.40,.34,.24,.17][j-1]*k);if(t<Infinity)put(t,mix3(l[j-1],l[j],.5));}}
    for(const q of seat.sacs){const t=R.into(a,d,q.at,A.X,A.Y,A.N,[q.r,q.r,q.r]);if(t<Infinity){const was=b;put(t,q.at);if(b!==was)b.sac=true;}}return b;}
  const joints=i=>{const q=legs[i];return R.leg(q.l,out(q.l.hip,A),q.p,unit(add(mul(q.n||c.n,.6),A.N)),k,q.hung);};
  // ---------- each step ----------
  // Along her way, `stop` m before its end; then round, to `face`. true: there.
  function walk(dt,him,stop=0,face=null){
    let want=c.f,left=0;if(c.way){left=max(0,c.way.long-stop-c.s);if(left>.05||!face){const q=c.way.at(min(c.way.long,c.s+2.4*k)).p,d=sub(q,c.p);if(len(d)>.3)want=unit(d);else if(!face)want=c.f;}else want=face;}else if(face)want=face;
    const w=sub(want,mul(c.n,dot(want,c.n))),d=len(w)>.05?unit(w):c.f,e=atan2(dot(cross(c.f,d),c.n),dot(c.f,d)),rate=max(-R.TURNS,min(R.TURNS,e*1.5)),slow=max(0,cos(min(1.57,abs(e)*1.25)));
    const top=c.hangs?0:min(R.SPEED*(.7+.3*k)*slow,Math.sqrt(2*.8*left))*(c.blocked?0:1);c.w+=max(-1.3*dt,min(1.3*dt,(c.hangs?0:rate)-c.w));c.v=c.v<top?min(top,c.v+R.ACC*dt):max(top,c.v-R.STOP*dt);
    // (She hauls herself along: faster as four feet push, nearly standing between two pushes.)
    const m=c.v*dt*(1+.16*sin(c.phase*4*PI));if(c.way){c.s=min(c.way.long,c.s+m);const q=c.way.at(c.s);c.p=mix3(c.p,q.p,1-exp(-dt*6));}c.f=turn(c.f,cross(c.n,c.f),c.w*dt)[0];c.moved=m;return left<.12&&abs(e)<.10&&c.v<.12;
  }
  function still(dt){c.v=max(0,c.v-R.STOP*dt);c.w*=exp(-dt*4);if(c.way&&c.v>0){c.s=min(c.way.long,c.s+c.v*dt);c.p=mix3(c.p,c.way.at(c.s).p,1-exp(-dt*6));}c.moved=c.v*dt;}
  function update(dt,y,him={}){
    if(c.st==='off'){if((c.look=(c.look||0)-dt)>0)return;c.look=.5;if(!sit())return;lay();}
    c.clock+=dt;c.t+=dt;c.quiet+=dt;rest=max(0,rest-dt);guest=y?{...y,mid:mix3(y.feet,y.head,.5)}:null;if(c.act)c.act.y=y;c.hangs=!!(him.on||him.near);c.moved=0;const g=y?gap(y):99,Z=o.sleep||4;
    // ---------- asleep ----------
    if(c.st==='sleeps'){
      if(c.quiet>R.HUSH)c.A=max(0,c.A-R.SINKS*dt);
      if(y&&!y.away&&!c.hangs){const m=into(chest(y),A),u=hypot(m[0],m[1]+1.6)*k;c.W=min(1.05,max(0,c.W+dt*(g<R.SKIN?1/R.SKINS:u<R.UNDER*k&&abs(m[2])<3.5?1/mix(...R.UNDERS,ease(1,3.2,g/k)):-1/R.COOLS)));}else c.W=max(0,c.W-dt/R.COOLS);
      const a=c.warm=c.A/Z+c.W;if(!c.act&&a>=1&&y){const near=G.far(chest(y),A.o)<7.5*k||g<4*k;if(near){if(fair(y,him))strike(y);}else if(c.A>=Z){c.A=0;alarm(chest(y),'you');}}
      if(c.act&&(c.hangs)&&c.act.t<R.SIGN)drop();
      const eye=c.act?.8:ease(R.EYE,R.EYE+.25,a)*.55;c.eyes=toward(c.eyes,eye,dt,eye>c.eyes?4:.7);c.hair=toward(c.hair,c.act?1:ease(R.HAIR-.1,R.HAIR+.2,a),dt,5);
    }else if(c.st==='wakes'){
      still(dt);c.eyes=toward(c.eyes,1,dt,3.2);if(c.t>=R.WAKES&&!c.hangs)go('rises');
    }else if(c.st==='rises'){
      still(dt);c.eyes=1;if(!c.hangs)c.up=min(1,c.up+dt/R.RISES);c.strain=sin(PI*min(1,c.up))*.9;if(c.up>=1){if(c.goal)go('goes');else go('looks');}
    }else if(c.st==='goes'){
      const q=c.goal;if(!c.way||!q.p){const e=G.nearest(q.at);if(!e){c.goal=null;go('looks');}else{c.way=G.way({p:c.p.slice(),n:c.n.slice()},e.p);c.s=0;q.p=e.p;q.n=e.n;}}
      if(c.way&&c.st==='goes'){const near=G.far(add(c.p,c.f,R.REACH*.55*k),q.p)<R.REACH*.62*k&&dot(unit(sub(q.p,c.p)),c.f)>.8,there=walk(dt,him,min(c.way.long,(R.REACH-.4)*k),sub(q.p,c.p))||near&&c.v<.9;if(there||near){if(q.kind==='bell'){if(c.v<.5||there)go('feels');}else go('waits');}if(c.t>30){c.goal=null;go('looks');}}
    }else if(c.st==='feels'){
      still(dt);if(c.way&&c.goal&&!c.hangs)walk(dt,him,c.way.long-c.s,sub(c.goal.p,c.p));if(c.t>=c.goal.stays){c.goal=null;homeward();}
    }else if(c.st==='waits'){
      const q=c.goal,at=y?chest(y):null,there=y&&!y.away&&(G.far(at,q.at)<3.6||g<2.3)&&G.far(at,out([0,1.2,0],A))<7.6*k;if(there){const d=sub(at,c.p);walk(dt,him,c.way?max(0,c.way.long-c.s):0,d);}else still(dt);
      if(!there||c.t>R.PATIENT){if(c.t>.7)go('looks');}else if(c.t>.25&&fair(y,him)&&strike(y))go('strikes');
    }else if(c.st==='strikes'){still(dt);if(!c.act)go('looks');else if(c.hangs&&c.act.t<R.SIGN){drop();go('waits');}}
    else if(c.st==='looks'){
      still(dt);if(!c.hangs&&c.t>R.LOOKS){const at=y&&chest(y);if(y&&!y.away&&!y.safe&&c.tries<2&&g<1.9){c.tries++;c.goal={at,kind:'you'};c.way=null;go('waits');}else homeward();}
    }else if(c.st==='homes'){
      if(!c.way)homeward();const there=walk(dt,him,0,c.way.long-c.s<.6?seat.f:null);
      if(there||c.way.long-c.s<.15&&dot(c.f,seat.f)>.995&&c.v<.2){// (Somebody is in her nest: she feels for them first.)
        const u=y&&!y.away?into(chest(y),A):null;if(u&&abs(u[0])<2.5&&u[1]>-6&&u[1]<3){if(c.t>1.2&&c.tries<3){c.tries++;c.goal={at:chest(y),kind:'you'};c.way=null;go('waits');}}else{c.way=null;c.tries=0;go('settles');}}
      if(c.t>45){c.way=null;c.t=0;}
    }else if(c.st==='settles'){
      still(dt);c.p=mix3(c.p,seat.p,1-exp(-dt*1.5));c.n=unit(mix3(c.n,seat.n,1-exp(-dt*1.5)));if(!c.hangs&&!c.blocked)c.up=max(0,c.up-dt/R.SETTLES);c.strain=.35*sin(PI*c.up);c.eyes=toward(c.eyes,c.up<.25?.12:.8,dt,1.2);
      if(c.up<=0){c.goal=null;c.A=0;/* (small noises she heard while awake are forgotten) */go('sleeps');}else if(c.blocked&&c.t>R.SETTLES+2&&y)alarm(chest(y),'you');
    }else if(c.st==='pinned'){
      still(dt);c.up=max(.12,c.up-dt/.35);c.eyes=1;c.strain=.55+.45*sin(c.clock*2.3);if(c.t>=c.pinFor){const q=c.after;c.after=null;c.goal=q?{at:q.at,kind:q.kind,stays:q.stays}:null;c.way=null;go('rises');}
    }
    // ---------- how she holds herself ----------
    const stands=c.act&&!c.act.lying,sign=stands?c.act.t<R.SIGN?1:0:0,e=ease(0,1,c.up);
    c.rear=toward(c.rear,sign?1:c.act&&c.act.lying&&c.act.t<R.SIGN?.45:c.st==='pinned'?.5:0,dt,sign?6:3);c.feel=toward(c.feel,c.st==='feels'||c.st==='looks'?1:c.st==='wakes'?.6:0,dt,3);if(c.st!=='sleeps')c.hair=toward(c.hair,sign||c.st==='wakes'?1:.25,dt,4);
    if(!['rises','settles','pinned'].includes(c.st))c.strain=toward(c.strain,0,dt,3);
    // Her breath: slow as she sleeps, held as she listens, quicker as she stands.
    const T=c.st==='sleeps'?R.BREATH:c.st==='settles'?4.4:3.0,hold=c.st==='wakes'||sign||c.act&&c.act.lying;if(!hold){const was=c.air;c.air=(c.air+dt/T)%1;if(c.air<was)tell('breath',{asleep:c.st==='sleeps'});}{const a=c.air,to=hold?.8:a<.38?ease(0,.38,a):1-ease(.42,.92,a);c.lung=toward(c.lung,to*(c.st==='sleeps'?1:.7),dt,7);}
    {const m=A?legs.reduce((a,q)=>a+(q.t<1?q.air*q.l.s:0),0):0,walks=min(1,c.v/1.2),j=c.strain*.020;
      pull(c.h,.55*c.rear*(sign?1:0)-.25*(c.hangs?e:0)-.05*abs(m)+j*sin(c.clock*31)+(c.st==='feels'?.06*sin(c.clock*1.9):0),6.2,.42,dt);
      pull(c.roll,.028*m+j*.6*sin(c.clock*23+1),5.2,.40,dt);pull(c.pitch,(sign?.40*c.rear:0)+(c.st==='wakes'?.10*ease(.2,.7,c.t):0)+(c.st==='feels'?.10+.05*sin(c.clock*1.1):0)-.02*walks,4.6,.45,dt);pull(c.sway,-.10*m+.06*sin(c.phase*2*PI)*walks,4.8,.5,dt);
      pull(c.phi,c.lag??0,4.4,.34,dt);pull(c.psi,max(-.42,min(.42,-c.w*.55))+.035*sin(c.phase*2*PI+.8)*walks,3.4,.30,dt);pull(c.rho,-c.roll.x*.6+.025*sin(c.phase*2*PI+1.6)*walks,4.0,.32,dt);}
    // Which way is out: as her feet stand, and as the rock is under her.
    if(c.up>.3&&legs[0].at){const Q=[0,1,2,3,7,6,5,4].map(i=>{const q=legs[i];return q.t<1?mix3(q.from.p,q.to.p,ease(0,1,q.t)):q.at.p;}),m=mul(Q.reduce((a,q)=>add(a,q),[0,0,0]),1/8);let n=[0,0,0];for(let i=0;i<8;i++)n=add(n,cross(sub(Q[i],m),sub(Q[(i+1)%8],m)));const w=c.way?c.way.at(c.s).n:c.st==='settles'?seat.n:c.n;n=unit(n);if(dot(n,w)<0)n=mul(n,-1);const to=unit(add(mul(n,.45),w,.55));c.n=unit(mix3(c.n,to,1-exp(-dt*2.6)));c.f=unit(sub(c.f,mul(c.n,dot(c.f,c.n))));}
    // ---------- never into anybody: she lifts herself over them; and if that is not enough, she waits ----------
    c.blocked=false;const keep=[c.p,c.f,c.n];if(y&&g<2.2*k){const d=gap(y,...frames(0,false));if(d<1.05&&d<g+1e-4){c.hoist=min(1.8*k,c.hoist+dt*(d<.75?2.4:1.4));c.blocked=d<.62;if(c.blocked)c.v*=exp(-dt*7);}}else c.hoist=max(0,c.hoist-dt*.5);
    frames(dt);
    // Her feet: in turn out from under her, or in again.
    const ORDER=[0,5,4,1,2,7,6,3];if(c.st==='rises'||c.st==='settles')ORDER.forEach((n,i)=>{const q=legs[n];if(c.st==='rises'?c.up>.02+i*.085:c.up<.86-i*.10)q.out=c.st==='rises'?1:0;});else if(c.st==='pinned')for(const q of legs)q.out=.55;else if(c.up>=1)for(const q of legs)q.out=1;
    if(c.st==='pinned'&&c.clock>(c.scrab||0)){c.scrab=c.clock+.22;const q=legs[(c.steps*3+floor(c.clock*7))%8];if(q.t>=1&&!beside(q).some(g=>g.t<1))lift(q,plant(q),.42);}
    steps(dt,c.moved||0);
    // A foreleg goes up and feels: at the bell, or as she wakes, towards the noise.
    feels(dt);
  }
  // (The two forelegs, one after the other: up, out to the place, over it, back.)
  function feels(dt){
    const on=c.goal&&(c.st==='feels'||c.st==='wakes'&&c.t>.35)||c.st==='looks'&&c.t>.4;if(!on||c.hangs)return;if(c.clock<(c.next||0))return;const n=c.touch=((c.touch||0)+1)%2,q=legs[n*4];if(q.t<1||beside(q).some(g=>g.t<1))return;
    if(c.st==='wakes'){if(c.lifted===c.woken)return;c.lifted=c.woken;const d=unit(sub(c.goal.at,A.o)),s=dot(d,A.X)>0?0:4,l=legs[s],to=plant(l);lift(l,to,.95);l.high=1.6*k;return;}
    const at=c.goal?c.goal.at:add(c.p,c.f,4.6*k),a=c.clock*1.7+n*2.1,side=cross(c.f,c.n),e=G.under(add(add(at,side,(n?-.9:.9)*k+.5*k*sin(a)),c.f,.7*k*cos(a*1.3)-.4*k),c.n,4*k,2.5*k);c.next=c.clock+.55;if(e&&G.far(e.p,out(q.l.hip,A))<reach(q.l)*.96){lift(q,e,.72);q.high=.75*k;q.late=c.clock+1.6;tell('touch',{at:e.p});}
  }
  function homeward(){c.way=G.way({p:c.p.slice(),n:c.n.slice()},seat.p);c.s=0;c.goal=null;go('homes');}
  const strikes=()=>!!c.act&&c.act.t<R.SIGN+R.FALLS+R.WIPE;
  if(sit())lay();
  return {k,c,G,events,legs,update,hear,alarm,pin,F,gap,rayHit,joints,out,into,chest,strikes,home(){if(seat)lay();},get seat(){return seat;},get A(){return A;},get B(){return B;}};
}

function nestMother(level,list,o={}){
  // level.mothers: {all: [{e: her entry, w: her walker, ..}], list, set(list), pin([x, y, z], s): something heavy came down there (a bridge, a stone): if it is on her, she is pinned down for s seconds}.
  if(level.mothers){level.mothers.list.push(...list);return level;}// (called more than once: all in one)
  const H=level.mothers={all:[],list:[...list],o,set:null,pin:()=>false};
  // (Nothing grows in her nest: journey-vines.js: beds; look.js, air.js: bare.)
  if(level.walls){const beds=[],bare=level.bare;for(const e of list){const q=e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];if(q){const r=4.6*(e.size||1);(q.beds=q.beds||[]).push([e.u,e.v,r]);beds.push([q,e.u,e.v,r]);}}
    level.bare=(part,x,y,z,...a)=>{for(const [q,u,v,r] of beds)if(q.part===part&&Math.abs(y-v)<r&&Math.hypot(x*q.s[0]+z*q.s[1]-u,y-v)<r)return true;return bare?bare(part,x,y,z,...a):0;};}
  // (No pick holds in her, no edge of hers is a ledge: she would carry one off. Asked for before the play begins: climb.js keeps them.)
  const surface=level.surface,may=level.mayEdge;if(surface)level.surface=(q,n)=>H.whose&&H.whose(q)?{kind:'gone',tile:-1,lean:false}:surface(q,n);level.mayEdge=(x,y,z)=>!(H.whose&&H.whose({x,y:y-.05,z},.35))&&(!may||may(x,y,z));
  const demo=level.demo;level.demo=(scene,p,fight)=>motherPlay(scene,p,fight,level,H,o,demo(scene,p,fight));return level;
}
// (To try her on him: ?level=veteran&mother=1, over the first camp; =2: a second, smaller one higher up.)
nestMother.try=(level,n,q=level.walls[0],at=[[1,22,165,1],[-12,48,20,.75]])=>nestMother(level,at.slice(0,n).map(([a,b,turn,size])=>({u:q.camps[0].u+a,v:q.camps[0].v+b,turn,size,wall:q.id})));

// ---------- in the game: where they are, what they hear, what they do to you (browser only) ----------
function motherPlay(scene,p,fight,level,H,o,room){
  const R=motherRules,{sin,cos,min,max,hypot,exp,random,PI}=Math,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,say=(n,...a)=>{if(typeof audio!=='undefined'&&audio[n])audio[n](...a);};
  // (m: a Matrix4's elements: a place, a way, told in another frame.)
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  const perils=level.perils=level.perils||[],others=()=>perils.some(q=>q.who!=='mother'&&q.on())||!!room.herds&&room.herds.some(h=>h.busy&&h.busy()>0)||!!room.cover&&!!room.cover.onYou&&room.cover.onYou()>0;
  perils.push({who:'mother',on:()=>H.all.some(c=>c.w.strikes())});
  // ---------- one after the other: her wall, her walker. to: your frame -> his part's metres, fro: back. (On the small leg both are the same: there it is he who stands still.) ----------
  // (Her wall as the workers cut it: it is there however far you are.)
  function wallOf(q){const S=journeyRock.at(q),high=(u,v)=>S.base?S.base(u,v):S.high?S.high(u,v):0;return {F:(x,y,z)=>S.at(x,y,z,()=>{const [u,v]=S.uv(x,y,z);return (x*q.n[0]+z*q.n[1]-high(u,v))*.7;}),at:(u,v)=>S.place(u,v,0),out:()=>[q.n[0],0,q.n[1]]};}
  function make(e){
    e={...e,...R.clean(e)};const q=level.walls?e.wall?level.walls.find(w=>w.id===e.wall)||level.walls[0]:level.walls[0]:null,W=o.wall||wallOf(q),n=q&&body?body.part(q.part):null;
    return {e,q,n,to:I,fro:I,on:n===null,look:null,w:motherWalker({...e,F:W.F,at:W.at(e.u,e.v),out:W.out(e.u,e.v),busy:others})};
  }
  function set(list){
    for(const c of H.all)if(c.look)c.look.gone();H.list=list;H.all=list.map(make);
    // What they are for hands, feet and shots: solids that go. (near.js: S.also; the small leg: level.F.more.)
    if(near){near.S.also=(near.S.also||[]).filter(m=>!m.mother);for(const c of H.all)near.S.also.push({mother:true,part:c.n,F:c.w.F});}
    else{const was=level.F.more&&!level.F.more.mother?level.F.more:H.was;H.was=was;level.F.more=(x,y,z,d)=>{if(was)d=was(x,y,z,d);for(const c of H.all){const e=c.w.F(x,y,z,d);if(e<d)d=e;}return d;};level.F.more.mother=true;}
    for(const c of H.all)c.look=scene&&typeof motherLook!=='undefined'?motherLook(scene,level,c):null;
  }
  H.set=set;set(H.list);
  function turn(c){if(c.n===null)return true;const q=near.parts.get(c.n);c.on=!!(q&&q.e);if(c.on){c.to=q.at.elements;c.fro=q.back.elements;}return c.on;}
  const whose=(q,most=.2)=>{for(const c of H.all)if(c.on&&c.w.F(...spot(c.to,[q.x,q.y,q.z]))<most)return c;return null;};
  H.pin=(at,s=R.PINNED)=>{for(const c of H.all){if(!turn(c))continue;if(c.w.F(...spot(c.to,at))<2.2*c.w.k)return c.w.pin(s);}return false;};
  // ---------- what is heard ----------
  if(typeof giantNoise!=='undefined')giantNoise.on(e=>{for(const c of H.all)if(turn(c))c.w.hear(e,spot(c.to,e.at));});
  // ---------- pickaxe and gun: they do nothing to her; but she feels them ----------
  H.whose=whose;
  const other=level.foes;
  level.foes={...other,
    rayHit(a,d){let b=other?other.rayHit(a,d):null;const o=Array.isArray(a)?a:[a.x,a.y,a.z],v=Array.isArray(d)?d:[d.x,d.y,d.z];for(const c of H.all)if(c.on){const h=c.w.rayHit(spot(c.to,o),way(c.to,v));if(h&&(!b||h.dist<b.dist))b={dist:h.dist,foe:c,shut:true,mother:true,sac:!!h.sac,at:spot(c.fro,h.at),out:way(c.fro,h.out)};}return b;},
    shoot(h,how){if(!h.mother)return other.shoot(h,how);const c=h.foe,pick=how==='pick';fight.state.hit=0;hear('struck',h.at);const fx=room.chips||room.fx;if(fx&&fx.dust)fx.dust({x:h.at[0],y:h.at[1],z:h.at[2]},{x:h.out[0],y:h.out[1],z:h.out[2]},4,{tint:[.42,.36,.28]});
      if(pick)poked(c);tell(4,2.6);return false;}};
  const poked=c=>c.w.alarm(spot(c.to,[p.x,p.y+1.2,p.z]),'you');
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=Array(7).fill(0);let hint=-1,left=0;
  level.hints.splice(own,0,'She feels you: on, or keep away from her','A leg over you: get away from there! <kbd>A</kbd> <kbd>D</kbd> or jump','She comes to you: get away from there','The bell draws her off: climb past','Nothing hurts her. Only a bell draws her off','Quick click: catch the wall','She is pinned down: past her, quick');
  const tell=(i,s)=>{if(hint===i&&left>0){left=max(left,s);return;}if(told[i]++<TAUGHT){hint=i;left=s;}};level.part=q=>left>0?own+hint:part(q);level.urgent=()=>left>0||!!urgent&&urgent();
  // ---------- each step ----------
  // rest: s since you were thrown or fell; pull: the air behind the blow, that draws you back to the wall; held: s you have had a hold.
  const him={on:false,near:false,until:Infinity,still:9,rest:false},pull={t:0,s:0,n:[0,0,0]},kick={k:0,x:0,z:0};let rest=0,fell=false,held=0,puts=near?near.S.puts||0:0,anew=false,thrown=body?body.jolts.thrown:0,clock=0,stands=0;
  if(level.moves){const on=level.moves.on;level.moves.on=(e,d)=>{if(e==='swept')fell=true;return on(e,d);};}
  if(body)body.moves.push(m=>{pull.n=way(m,pull.n);});
  function giant(dt){
    const M=body?body.jolts.M:room.course.M,t=M.S.t,on=M.S.moves.some(q=>q.t0<=t);him.on=on;him.near=!on&&!!M.tell();him.still=on?0:him.still+dt;
    const next=M.jolts().filter(j=>j.wait>0).reduce((a,j)=>min(a,j.wait),Infinity);him.until=min(next,body?(body.S.here<0||body.S.walk.rate<=0||body.S.calm?Infinity:body.jolts.until()):room.course.due??Infinity);
  }
  function fair(dt){
    const m=C().mode,air=m==='free'&&!p.ground;if(body&&body.jolts.thrown!==thrown){thrown=body.jolts.thrown;fell=true;}if(air&&p.vy<-R.FELL||m==='save'||m==='scrape')fell=true;
    if(fell){rest=R.REST_;if(!air&&m!=='save'&&m!=='scrape')fell=false;}else rest=max(0,rest-dt);him.rest=rest>0||fell;
  }
  const none=new Set(),keys=()=>typeof game!=='undefined'&&game&&game.keys||none;
  function climber(c){
    const s=C(),l=s.hands.filter(h=>h.st==='stuck'),rope=!!(room.sticks&&room.sticks.swinging),glides=!!(room.chute&&room.chute.open),holds=!rope&&!glides&&(s.mode==='hang'||s.mode==='free'&&!!p.ground);
    let n=s.n||l[0]&&l[0].n;if(!n){const g=level.normal(p.x,p.y+1.1,p.z,.4),k=hypot(g[0],g[2])||1;n={x:g[0]/k,z:g[2]/k};}
    const at=spot(c.to,[p.x,p.y,p.z]);let safe=false;if(c.q&&c.q.camps||level.safeAt)safe=level.safeAt?level.safeAt(p):(([u,v])=>c.q.camps.some(q=>hypot(u-q.u,v-q.v-1)<5.5))(journeyRock.at(c.q).uv(...at));
    return {feet:at,head:spot(c.to,[p.x,p.y+1.8,p.z]),n:way(c.to,[n.x,0,n.z]),holds,held,aside:keys().has('KeyA')!==keys().has('KeyD'),weak:s.mode==='hang'&&s.stam<R.WEAK,safe,away:rope||glides};
  }
  const mine=c=>c.on&&(c.n===null||body.S.here===c.n||hypot(...spot(c.fro,c.w.A?c.w.A.o:c.w.c.p).map((v,i)=>v-[p.x,p.y,p.z][i]))<40);
  function hit(c,e){
    const v=way(c.fro,e.v);climb.fling({x:v[0],y:v[1],z:v[2]});p.jumpWait=0;for(const h of C().hands)h.cool=0;pull.t=R.DRAWS;pull.s=0;pull.n=way(c.fro,e.n);fell=true;kick.k=1;kick.x=v[0]/5;kick.z=v[2]/5;if(room.shake)room.shake.k=max(room.shake.k,2.8);left=0;tell(5,1.6);
  }
  // (With bombs in the room its fx are the bombs': the climbing's are then its chips, bomb-room.js.)
  const fx=[room.chips,room.fx].find(f=>f&&typeof f.chips==='function'&&typeof f.dust==='function'),pt=q=>({x:q[0],y:q[1],z:q[2]}),EARTH=[.44,.38,.29];
  // (A pick swung hard at her sticks in nothing, but she feels it; her young, too.)
  const swung=()=>{const k=cos(p.pitch),o=[p.x,p.y+(p.eye||1.68),p.z],d=[-sin(p.yaw)*k,sin(p.pitch),-cos(p.yaw)*k];for(const c of H.all)if(c.on){const h=c.w.rayHit(spot(c.to,o),way(c.to,d));if(h&&h.dist<1.75){const at=spot(c.fro,h.at);poked(c);hear('struck',at);if(fx.dust)fx.dust(pt(at),{x:0,y:1,z:0},4,{tint:[.42,.36,.28]});tell(4,2.6);return;}}};
  if(fx&&fx.mark){const mark=fx.mark;fx.mark=(e,d)=>{if(e==='whiff')swung();return mark(e,d);};}
  function event(c,e){
    const at=spot(c.fro,e.at||c.w.A.o),n=way(c.fro,e.n||c.w.c.n),far=hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z),k=c.w.k,shake=(a,r)=>{if(room.shake)room.shake.k=max(room.shake.k,a/(1+(far/r)**2));};
    if(e.type==='hit')hit(c,e);
    else if(e.type==='signs')tell(1,R.SIGN+.5);
    else if(e.type==='goes'&&c.w.c.goal)tell(c.w.c.goal.kind==='bell'?3:2,3);
    else if(e.type==='pinned')tell(6,4);
    // (Each foot comes down with her weight: one feels it, near by.)
    if(e.type==='step'){shake(.75*k*e.hard,7);if(fx&&far<45){fx.dust(pt(at),pt(n),3,{size:.22*k,tint:EARTH});if(far<26)fx.chips(pt(at),pt(n),4,{size:.035,life:1.4,speed:1.5});}}
    else if(e.type==='blow'){shake(3,9);if(fx){fx.chips(pt(at),pt(n),34,{size:.06,life:1.5,speed:3.6});fx.dust(pt(at),pt(n),10,{size:.34*k,tint:EARTH});}}
    else if(e.type==='pinned')shake(3,14);
    hear(e.type,at,e);
  }
  // What lies in her coat falls out of it as she gets up, or strains: dust, small stones, bits of the nest.
  let shed=0;function sheds(c,dt){const q=c.w.c;if(!fx||q.strain<.12||(shed-=dt)>0)return;shed=.045;const m=random()<.65?c.w.B:c.w.A,a=random()*2*PI,r=.55+.4*random(),hind=m===c.w.B,at=c.w.out(hind?[cos(a)*2*r,-2.6+2.6*r*sin(a),-.5+random()]:[cos(a)*1.4*r,1.5*r*sin(a),-.3],m),w=spot(c.fro,at),d=hypot(w[0]-p.x,w[1]-p.y,w[2]-p.z);if(d>50)return;
    fx.dust(pt(w),{x:0,y:-1,z:0},1,{size:.30*c.w.k,tint:EARTH,life:1.8});if(random()<.6)fx.chips(pt(w),{x:0,y:-1,z:0},1,{size:.03+.05*random(),life:2,speed:.6,tint:random()<.5?[.40,.34,.26]:[.24,.18,.11]});}
  function step(dt){
    if(body&&body.S.wait)return;giant(dt);fair(dt);{const s=C();held=s.mode==='hang'||s.mode==='free'&&p.ground?held+dt:0;}
    let on=null;for(const c of H.all){if(!turn(c))continue;const y=mine(c)?climber(c):null;c.w.update(dt,y,him);sheds(c,dt);for(const e of c.w.events.splice(0))event(c,e);
      if(y&&p.ground&&c.w.F(...spot(c.to,[p.x,p.y-.06,p.z]))<.16)on=c;if(y&&c.w.c.st==='sleeps'&&c.w.c.warm>R.HAIR&&!c.w.c.act)tell(0,1.5);}
    // Whoever stands on her: she shakes him off, and knows where he is.
    if(on){stands+=dt;if(stands>.45){stands=0;const n=way(on.fro,on.w.c.n);climb.fling({x:n[0]*3.4,y:2.4,z:n[2]*3.4});for(const h of C().hands)h.cool=0;fell=true;pull.t=0;on.w.alarm(spot(on.to,[p.x,p.y+1,p.z]),'you');hear('struck',[p.x,p.y,p.z]);}}else stands=0;
  }
  function update(dt){
    room.update(dt);clock+=dt;left=max(0,left-dt);
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;if(anew)for(const c of H.all)c.w.home();anew=false;rest=R.REST_;fell=false;held=0;}else if(!near&&anew){anew=false;for(const c of H.all)c.w.home();}
    warmed();step(dt);
  }
  // ---------- heard: from her side, less far off ----------
  let warm=.6;function warmed(){if(warm>clock||typeof motherSound==='undefined')return;warm=motherSound.warm()?clock+.1:Infinity;}
  const loud=at=>1/(1+(hypot(at[0]-p.x,at[1]-p.y-1.4,at[2]-p.z)/15)**2),side=at=>{const x=at[0]-p.x,z=at[2]-p.z,l=hypot(x,at[1]-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};
  function hear(what,at,e={}){if(typeof motherSound==='undefined')return;const S=motherSound,q=S.WHEN[what];if(!q)return;const v=q[1]*max(loud(at),q[2]||0)*(e.hard??1)*(e.asleep===false?.45:1);if(v>.012)say('part',S.next(q[0]),{v,pan:side(at),rate:S.RATE,pitch:(.94+.12*random())/Math.sqrt(H.all.length?H.all[0].w.k:1)});}
  const air=new THREE.Ray();
  function drag(dt){if(room.drag)room.drag(dt);if(!(pull.t>0))return;pull.t-=dt;pull.s+=dt;if(p.ground||climb.active){pull.t=0;return;}const g=level.normal(p.x,p.y+1.1,p.z,.4),l=hypot(g[0],g[2]);if(l>.2)pull.n=[g[0]/l,0,g[2]/l];air.origin.set(p.x,p.y+1.4,p.z);air.direction.set(-pull.n[0],0,-pull.n[2]);[p.vx,p.vy,p.vz]=R.tow([p.vx,p.vy,p.vz],pull.n,level.rayDistance(air),pull.s,dt);}
  let then=performance.now();
  return Object.assign(Object.create(room),{mothers:H,him,motherPull:pull,get motherTold(){return told;},update,drag,
    key(code){if(code==='Minus')anew=true;return room.key(code);},
    view(camera){room.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;if(kick.k>.004){kick.k*=exp(-dt*5);const k=kick.k,t=clock*38;camera.rotation.z+=.14*k*cos(t*.55)*(kick.x*cos(p.yaw)-kick.z*sin(p.yaw)>0?-1:1);camera.rotation.x+=.05*k*sin(t*.8);}
      for(const c of H.all){turn(c);if(c.look)c.look.view(camera,dt,c.on);}}});
}
if(typeof module!=='undefined')module.exports={motherRules,motherGround,motherWalker,nestMother};
