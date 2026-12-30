'use strict';
// THE LISTENER: old, blind, with great ears, asleep in a hole in him. It hears (noise.js). Who climbs slowly past it is never found; picks struck fast wake it in three steps one can see: its ears turn, its head comes up, it comes out. A shot, a blast, a bell, a hard landing wake it at once. What you do brings it to you; only a bell draws it somewhere else.
// It comes to where you WERE as you were loud: whoever has gone from there since is safe. Then it sits there and listens; if it hears nothing it crawls home and sleeps. Nothing harms it. Where a bullet strikes it hears nothing: a bell is the only thing that sends it away.
// listenerRules: what it hears, how long all takes, whom it hits; listenerDen: those that live on one of his parts, told in that part's metres (both pure, Node-tested).
// listener(level, list, o): hangs them into a level, before its play begins (as giantFoes, veteran-foes.js). One global; its body: foe-listener-form.js, how it looks and sounds: foe-listener-look.js, foe-listener-sound.js; its test room: foe-listener-room.js.
//   list: plain places, as many as one likes: {u, v: the middle of its hole's mouth in the wall's own numbers (aside, up), turn: degrees the hole looks aside (-40..40), size (.75..1.35), hears: so much farther than usual (.5..1.6), sleep: so many fast strikes until it comes (2..6), roams: so far from its hole it goes (m, 10..60), wall: the wall's id, if it is not the first one}.
//   o.place(q, u, v) -> [x, y, z] in his part's metres near the face, o.out(q, u, v) -> the way out of the rock: for a wall that journey-rock.js does not know; o.taught: how often each hint is said (3).
const listenerRules=(()=>{
  const {min,max,hypot,abs,sin,cos,sqrt,exp}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  // BIG: so many times the size of listenerForm; CLING: the middle of its body so far off the rock as it hangs on it (m). (Both for one of size 1.)
  const BIG=1.2,CLING=.56;
  // NUMBERS: what one may set for each: [least, most, first] (the level editor; clean() keeps them within).
  const NUMBERS={turn:[-40,40,0],lies:[-45,45,16],size:[.75,1.35,1],hears:[.5,1.6,1],sleep:[2,6,3],roams:[10,60,40]},clean=q=>{const o={...q};for(const k in NUMBERS){const [a,b,c]=NUMBERS[k],v=+q[k];o[k]=q[k]===undefined||!Number.isFinite(v)?c:max(a,min(b,v));}return o;};
  // ---------- what it hears ----------
  // SMALL: up to this (m) a noise is small (noise.js). A small one counts fully up to NEAR of the metres it is heard, and not at all from FAR of them on; CLOSE: within so many metres of it, awake, it counts MORE.
  const SMALL=12,NEAR=.55,FAR=.92,CLOSE=4,MORE=1.3;
  // Its attention, in strikes: each small noise adds 1; after HUSH s without one it sinks by SINKS a second: one strike each 1.5 s never gets past the first step. From EARS on its ears turn to you, from HEAD of `sleep` on it lifts its head, at `sleep` it comes. OVER: never more than that over it.
  const HUSH=.25,SINKS=.8,EARS=.3,HEAD=.57,OVER=.3;
  const share=(d,loud=SMALL)=>1-ease(NEAR*loud,FAR*loud,d),step=(A,out=3)=>A>=out?3:A>=out*HEAD?2:A>=EARS?1:0,sink=(A,quiet,dt)=>quiet>HUSH?max(0,A-SINKS*dt):A;
  // ---------- how it comes ----------
  // RISES: s from its sleep to the rim of its hole. RUN: along the rock (m/s), until it is within LEAP m of the place. THE SIGN, always the same: SIGN s: it stands still, its ears both on the place, its mouth open, and rattles three times (BEATS, s), each harder. Then one leap: SPRING s and STRIDE s for each metre.
  const RISES=.6,RUN=10.5,LEAP=7.5,LEAST=1.2,SIGN=1,BEATS=[0,.36,.70],SPRING=.30,STRIDE=.028,flight=d=>SPRING+STRIDE*d;
  // It comes down with its body over the place, so far under the noise (m): a pick is struck over one's head.
  const UNDER=.75;
  // HIT: whoever is still that near the middle of its body as it lands is knocked off (m); you: from KNEE over your feet to TOPS. AWAY: who has moved so far from where he was as the sign began (aside, or any way: AWAYS) has got away: it leaves him CLEAR m, whatever the rock did with him on the way. So has who has pushed aside for TRIED s and hangs at the end of his arm.
  const HIT=1.3,KNEE=.35,TOPS=1.62,AWAY=.55,AWAYS=.8,CLEAR=2.3,TRIED=.25;
  // Never while he moves, nor so shortly before that you could not get your hold again: AFTER s must be left once it has struck; STILL: s he has to stand; REST: s after you were thrown or have fallen; HELD: s you must have had a hold; WEAK: with less strength (of 100) you could not catch the wall again: it waits.
  const AFTER=1.2,STILL=.4,REST=2,FELL=6,HELD=.45,WEAK=35;
  // Struck: THROWN: along its way, off the wall, up (m/s); then the air behind it draws you back to the wall: DRAW m/s2 for DRAWS s, to NEXT m of it, at most IN_ m/s, and you do not fall faster than SINK m/s meanwhile.
  const THROWN=[3.6,2.3,1.3],DRAW=17,DRAWS=1.7,NEXT=.74,IN_=5,SINK=5.4;
  function tow(v,n,d,t,dt){
    if(t<.08)return v;const now=v[0]*n[0]+v[2]*n[2],want=-min(IN_,max(0,(min(d,3)-NEXT)*3.8)),next=now>want?max(want,now-DRAW*dt):min(want,now+DRAW*dt),k=exp(-1.1*dt);
    return [(v[0]-n[0]*now)*k+n[0]*next,max(-SINK,v[1]),(v[2]-n[2]*now)*k+n[2]*next];
  }
  // ---------- then ----------
  // It sits there and listens for LISTENS s, its attention at CALM (after a hit at HITS: it has what it wanted); for DEAF s (DEAFER, after a hit) its own landing is still in its ears: no small noise reaches it. Heard nothing: it crawls home, HOME m/s, and lies down: LIES s. PATIENT: so long it waits for its moment, then it forgets the noise. STUCK: so long on its way home it comes to no new place of that way (you hang in it): then it takes another.
  // RUNG: so shortly after a bell it does not hear the shot that rang it (s). At a bell it stays as long as that one says (noise.js: stays).
  const RUNG=.3,LISTENS=3.4,CALM=1.2,HITS=.3,DEAF=.5,DEAFER=1.9,HOME=1.65,LIES=3.4,PATIENT=7,STUCK=4;
  // How it climbs home: one paw after another (hind left, fore left, hind right, fore right: STEPS, parts of a round), GAIT m a round (size 1); it is heavy: with each fore paw it hauls itself on, and between them it nearly stands. haul(m gone): how fast just now, on average 1.
  const GAIT=1.4,STEPS=[.25,.75,0,.5],haul=(m,k=1)=>.42+1.16*Math.sin(2*Math.PI*(m/(GAIT*k)-.21))**2;
  // Whoever runs into it is felt: so near the middle of its body (m), faster than MOVES (m/s). ROOM: it knows nothing of you, but where it runs, leaps or crawls to somewhere else it does not go through you: the middle of its body stays that far from you (m); ROUND: and if you come nearer yourself, it gives way. BREATH: s from one breath to the next, asleep.
  const TOUCH=.85,MOVES=.4,ROOM=2.1,ROUND=1.5,BREATH=4.4;
  // What a bullet or a pick meets of it, as eggs [middle, half axes], in the metres of listenerForm: all of it only thick hide.
  const HIDE=[[[0,.25,.05],[.60,.75,.50]],[[0,-.70,.02],[.46,.62,.40]],[[0,1.35,0],[.32,.48,.30]]];
  function egg(o,d,c,x,y,z,r){const w=sub(o,c),a=[dot(w,x)/r[0],dot(w,y)/r[1],dot(w,z)/r[2]],b=[dot(d,x)/r[0],dot(d,y)/r[1],dot(d,z)/r[2]],A=dot(b,b),B=dot(a,b),C=dot(a,a)-1;if(C<0)return 0;const q=B*B-A*C;if(q<0||B>0)return Infinity;return (-B-sqrt(q))/A;}
  // A way (unit) turned towards another, by no more than a rad.
  function turned(f,to,a){const k=max(-1,min(1,dot(f,to))),g=Math.acos(k);if(g<=a||g<1e-4)return to.slice();let s=sub(to,mul(f,k));if(len(s)<1e-4)s=abs(f[1])<.9?cross(f,[0,1,0]):cross(f,[1,0,0]);s=unit(s);return unit(add(mul(f,cos(a)),s,sin(a)));}
  // From a point to the piece b-c: metres.
  const between=(a,b,c)=>{const v=sub(c,b),t=max(0,min(1,dot(sub(a,b),v)/(dot(v,v)||1)));return len(sub(a,add(b,v,t)));};
  // ---------- its hole ----------
  // W, H: half as wide and as high at its mouth, DEEP: how far in, FLOOR: its floor under the middle of the mouth; SEAT: it lies so far in (m, size 1). dig(w, s, v): less than 0: it is hollow there; w: out of the mouth, s: aside, v: up. (rough: its edges are worn and broken, not cut. foe-listener-look.js says both once more, for the graphics card: change both.)
  const HOLE={W:1.62,H:1.12,DEEP:3.1,FLOOR:-.86,SEAT:1.02};
  const rough=(w,s,v)=>.075*sin(s*2.3+v*1.9+1.3*sin(w*1.1+v))+.050*sin(v*4.7-s*3.1+w*2.3)+.022*sin(s*9.1+w*6.3+2*sin(v*5));
  function dig(w,s,v){const r=rough(w,s,v),k=1-.20*ease(-.2,-2.8,w)+.16*ease(-.5,.5,w),q=hypot(s/(HOLE.W*k),(v+.05)/(HOLE.H*k)),tube=(q-1)*HOLE.H*.86*k+r,floor=HOLE.FLOOR-.10*ease(0,.6,w)+r*.4-v;return max(tube,floor,-(w+HOLE.DEEP)+r);}
  // The rock with these holes in it: spots: [{at, out, size}] -> (x, y, z, d: metres to the rock as it is without them) -> metres to it as it is.
  function carve(spots){const L=spots.map(q=>{const l=hypot(q.out[0],q.out[2])||1;return {m:q.at,n:[q.out[0]/l,q.out[2]/l],k:q.size||1};});return (x,y,z,d)=>{for(const {m,n,k} of L){const X=x-m[0],Y=y-m[1],Z=z-m[2];if(abs(Y)>1.9*k)continue;const w=X*n[0]+Z*n[1];if(w<-4*k||w>2.2*k)continue;const s=X*n[1]-Z*n[0];if(abs(s)>2.6*k)continue;const h=-dig(w/k,s/k,Y/k)*k,e=max(.16*k-abs(d-h),0);d=max(d,h)+e*e/(.64*k);}return d;};}
  return {add,sub,mul,dot,cross,len,unit,mix,mix3,ease,BIG,CLING,NUMBERS,clean,SMALL,NEAR,FAR,CLOSE,MORE,HUSH,SINKS,EARS,HEAD,OVER,share,step,sink,RISES,RUN,LEAP,LEAST,SIGN,BEATS,SPRING,STRIDE,flight,UNDER,HIT,KNEE,TOPS,AWAY,AWAYS,CLEAR,TRIED,AFTER,STILL,REST,FELL,HELD,WEAK,THROWN,DRAWS,SINK,tow,RUNG,LISTENS,CALM,HITS,DEAF,DEAFER,HOME,GAIT,STEPS,haul,LIES,PATIENT,STUCK,TOUCH,MOVES,ROOM,ROUND,BREATH,HIDE,egg,turned,between,HOLE,dig,carve};
})();

// Those on one of his parts. o: {F(x, y, z): metres to his rock there (FAR where it is not made), spots: [{at: [x, y, z]: the middle of the hole's mouth, out: the way out of it, size, hears, sleep, roams}], made(p): is the rock round p there, busy(): something else is just about to strike}.
// hear(e, at): a noise (noise.js), at: where, in this part's metres. update(dt, you, him): you: {feet, eye: places, n: the wall's way out where you are, held: s you have had a hold, holds: you have one now, aside: you push aside, weak, safe: you are in a camp, away: on a rope}; him: {on: he moves, near: he is about to, until: s until he moves, still: s since he moved, rest: thrown or fallen a moment ago}.
// list: {st, t, p: its middle, f: where its head is, u: its back, A: its attention, ears, head: 0..1 how far they are up, heard: the place it listens to, goal: {q: where its middle will be, p, n: the rock there, at: the noise}, line: its leap}; events: {type, c, ..};
// st: 'off' (its rock is not made), 'sleeps', 'rises', 'runs', 'waits', 'signs', 'leaps', 'listens', 'homes', 'lies'.
function listenerDen(o){
  const R=listenerRules,{add,sub,mul,dot,cross,len,unit,mix,mix3,ease}=R,{min,max,hypot,abs,exp,PI}=Math,F=o.F,made=o.made||(()=>true),busy=o.busy||(()=>false),Y=[0,1,0];
  const S={turn:null,rest:0,clock:0,look:0,signs:0,hits:0,misses:0,woken:0,unfair:0,env:null,you:[0,0,0],at:null},events=[],tell=(type,c,d)=>events.push({type,c,...d}),far=(a,b)=>len(sub(a,b));
  const slope=(p,e=.3)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  function rock(a,d,most){for(let t=0,i=0;t<most&&i<110;i++){const f=F(...add(a,d,t));if(f<.015)return t;t+=max(.02,min(f,2)*.85);}return Infinity;}
  // The rock under a place that is near it, looked for along n: {p, n}, or null.
  function under(q,n,most=3,up=1.5){const a=add(q,n,up);if(F(...a)<.05)return null;const d=rock(a,mul(n,-1),most+up);if(d===Infinity)return null;const p=add(a,n,-d);return {p,n:slope(p,.35)};}
  // The place on his rock that is nearest to q: {p, n}, or null.
  function nearest(q){let p=q.slice();for(let i=0;i<24;i++){const f=F(...p);if(!(abs(f)<8))return null;if(abs(f)<.02)break;p=add(p,slope(p,.15),-f*.9);}return abs(F(...p))<.12?{p,n:slope(p,.35)}:null;}

  const list=o.spots.map((s,id)=>({id,spot:s,size:s.size||1,big:R.BIG*(s.size||1),cling:R.CLING*(s.size||1),hears:s.hears||1,out:s.sleep||3,roams:s.roams||40,st:'off',t:0,p:s.at.slice(),f:s.out.slice(),u:Y.slice(),v:[0,0,0],A:0,ears:0,head:0,quiet:9,deaf:0,step:0,heard:null,sure:null,goal:null,line:null,way:null,i:0,seat:null,wait:0,breath:id*1.3,goes:0,jaw:0,rung:-9,stays:0,lured:false}));
  // ---------- its hole ----------
  function seat(c){
    const m=c.spot.at,k=c.size,n=unit([c.spot.out[0],0,c.spot.out[2]]),s=cross(Y,n),a=(c.spot.lies??R.NUMBERS.lies[2])*Math.PI/180,to=a<0?-1:1,l=add(mul(n,Math.cos(a)),s,Math.sin(a));let q=add(add(m,n,-R.HOLE.SEAT*k),s,-.62*Math.sin(a)*k),d=rock(add(q,Y,.15),[0,-1,0],2.4);if(d===Infinity)return false;const floor=q[1]+.15-d;
    // (perch: half out of the hole, its hands on the rim; there it stands as it wakes.)
    c.seat={m,n,s,floor,lean:a,to,p:[q[0],floor+c.big*.43,q[2]],f:unit(add(l,Y,-.06)),u:unit(add(Y,l,.06)),perch:add(add(m,n,-.12*k),Y,.10*k),pf:unit(add(n,Y,.35)),pu:unit(add(Y,n,-.35))};return true;
  }
  const sleep=c=>{Object.assign(c,{st:'sleeps',t:0,p:c.seat.p.slice(),f:c.seat.f.slice(),u:c.seat.u.slice(),v:[0,0,0],A:0,quiet:9,deaf:0,step:0,heard:null,goal:null,line:null,way:null,next:null,wait:0,ears:0,head:0,jaw:0});if(S.turn===c)S.turn=null;};
  const go=(c,st,d)=>{c.st=st;c.t=0;tell(st,c,d);};
  // All asleep in their holes.
  function home(){S.turn=null;S.rest=R.REST;for(const c of list)if(c.seat)sleep(c);events.length=0;}
  // The wall beside its hole, on the side of q; if you hang there, on another.
  function edge(c,q,y=null){const s=c.seat,d=sub(q,s.m),t=unit(add(sub(d,mul(s.n,dot(d,s.n))),s.s,1e-3)),x=cross(s.n,t);let b=null;for(const a of y?[0,.6,-.6,1.2,-1.2,1.9,-1.9]:[0])for(const k of [2.1,2.6,1.6]){const e=under(add(add(s.m,t,k*c.size*Math.cos(a)),x,k*c.size*Math.sin(a)),s.n,2.5);if(!e||far(e.p,s.m)>=4*c.size)continue;if(!y||gap(add(e.p,e.n,c.cling),y)>=R.ROOM)return e;b=b||e;break;}return b;}

  // ---------- its ways ----------
  // Along the rock from a {p, n} to b [x, y, z], each .5 m: a list of {p, n}; as near as it gets.
  // (A hole is no way: whoever feels along the wall would go in there and not come out again. p: in one of them?)
  const TURNS=[0,.7,-.7,1.4,-1.4],hollow=p=>list.some(c=>{if(!c.seat)return false;const q=sub(p,c.seat.m),k=c.size;return dot(q,c.seat.n)<-.12*k&&len(q)<3.4*k&&abs(dot(q,c.seat.s))<1.9*k&&abs(q[1])<1.5*k;});
  function trail(a,b,most=56){
    const L=[a],H=.5;let {p,n}=a,side=0,near=far(p,b),gain=0,inside=hollow(p);for(let i=0;i<most/H;i++){
      const d=sub(b,p),l=len(d);if(l<.6)break;let t=sub(d,mul(n,dot(d,n)));
      // (It lies behind him: round the side, once chosen the same one.)
      if(len(t)<l*.5){const r=unit(cross(Y,n));if(!side)side=dot(d,r)<0?-1:1;t=add(unit(t),r,side*2);}t=unit(sub(t,mul(n,dot(t,n))));
      // (No foothold that way: a little to the side, to the other, more.)
      let e=null;const x=cross(n,t);for(const a of TURNS){const w=a?add(mul(t,Math.cos(a)),x,Math.sin(a)):t;e=under(add(p,w,H),n,1.6,1.2)||under(add(p,w,.25),unit(add(n,w,1.1)),2.6,.9)||under(add(p,w,H),n,1.6,2.6);if(e&&(far(e.p,p)<.08||!inside&&hollow(e.p)))e=null;if(e)break;}if(!e)break;if(inside)inside=hollow(e.p);
      p=e.p;n=unit(mix3(n,e.n,.6));L.push({p,n});const g=far(p,b);if(g<near-.05){near=g;gain=i;}else if(i-gain>70)break;
    }
    return L;
  }
  // The same, but where the straight way does not get there: over a place above, below, or to one side of its middle: the one that comes nearest.
  function route(a,b,k=0){
    const end=L=>far(L[L.length-1].p,b),L=k?null:trail(a,b);if(L&&end(L)<1.6)return L;let best=L,m=mix3(a.p,b,.5),x=unit(cross(Y,a.n));
    for(const d of [[0,6],[0,-6],[5,2],[-5,2],[0,12],[9,4],[-9,4]].slice(k?(k-1)%7:0)){const v=nearest(add(add(add(m,a.n,3),Y,d[1]),x,d[0]));if(!v||hollow(v.p))continue;const q=trail(a,v.p),r=[...q,...trail(q[q.length-1],b).slice(1)];if(!best||end(r)<end(best)-.3)best=r;if(end(best)<1.6)break;}
    return best||[a];
  }
  // Where its middle goes over such a way: off the rock by `cling`, pushed out of what stands up beside it; no sharp corners.
  function lane(L,cling){const off=q=>{for(let i=0;i<6;i++){const f=F(...q);if(f>=cling*.9)break;q=add(q,slope(q,.25),cling-f);}return q;},Q=L.map(e=>({p:e.p,n:e.n,q:off(add(e.p,e.n,cling))}));for(let k=0;k<2;k++)for(let i=1;i<Q.length-1;i++){const m=mix3(Q[i].q,mix3(Q[i-1].q,Q[i+1].q,.5),.5);if(F(...m)>=cling*.8)Q[i].q=m;}
    // (Between two of them it may still cut a corner, or a trunk that stands out: one more place there, twice.)
    let W=Q;for(let r=0;r<3;r++){const V=[];for(let i=0;i<W.length;i++){if(i){const m=mix3(W[i-1].q,W[i].q,.5);if(far(W[i-1].q,W[i].q)>.12&&F(...m)<cling*.75)V.push({p:W[i].p,n:unit(add(W[i-1].n,W[i].n)),q:off(m)});}V.push(W[i]);}W=V;}return W;}
  // Such a way led round you: each place of it that is too near to you moves aside along the rock, all to the same side: to the one it passes you on, if it can.
  function bend(L,y,cling){
    const from=e=>gap(add(e.p,e.n,cling),y);let i=-1,g=R.ROOM;L.forEach((e,j)=>{const d=j&&j<L.length-1?from(e):9;if(d<g){g=d;i=j;}});if(i<0)return L;
    const s=unit(cross(sub(L[i+1].p,L[i-1].p),L[i].n)),to=dot(sub(L[i].p,chest(y)),s)<0?-1:1;let best=L,most=g;
    for(const side of [to,-to]){let least=9;const Q=L.map((e,j)=>{if(!j||j===L.length-1||from(e)>=R.ROOM+.4)return e;let q=e;/* (a little more than it needs: its corners are rounded off afterwards) */for(let k=0;k<24&&from(q)<R.ROOM+.4;k++){const w=under(add(q.p,s,side*.2),q.n,1.8,1.4);if(!w)break;q={p:w.p,n:unit(mix3(q.n,w.n,.6))};}least=min(least,from(q));return q;});if(least>=R.ROOM)return Q;if(least>most){most=least;best=Q;}}
    return best;
  }
  // One leap from p to q: free all the way (and, if it is not meant for you, y: not through you)? -> its highest point's place (a curve through three), or null; any: then the best there is.
  function arc(p,m,q,n,y=null,any=false){let best=null,most=-9;const near0=min(.22,F(...p)*.6);const room=y&&gap(q,y)>=R.ROOM?min(R.ROOM*.85,gap(p,y)*.9):0;const l=far(p,q),out=unit(add(m,n)),mid=mix3(p,q,.5);/* (wide: past you, on the side it passes you on) */let wide=[0,0,0];if(room){const d=unit(sub(q,p)),h=sub(mid,chest(y)),w=sub(sub(h,mul(d,dot(h,d))),mul(out,dot(h,out)));wide=len(w)>.05?unit(w):unit(cross(d,out));}
    for(const s of room?[0,1.6,3.2,-2.4]:[0])for(const k of [.22,.40,.65,1]){const c=add(add(mid,out,.7+l*k),wide,s);let ok=true,least=9;for(let i=1;i<=13&&(ok||any);i++){const t=i/14,a=mix3(mix3(p,c,t),mix3(c,q,t),t),f=F(...a);least=min(least,f);if(f<(i<3?near0:.42)||i>2&&room&&gap(a,y)<room)ok=false;}if(ok)return c;if(least>most){most=least;best=c;}}return any?best:null;}
  const at=(l,t)=>{const k=t*(.55+.45*t);return mix3(mix3(l.a,l.c,k),mix3(l.c,l.q,k),k);};
  // Where one of that size will come down for a noise at h.
  function goal(h,cling=R.CLING){const e=nearest(h);if(!e)return null;const d=sub([0,-1,0],mul(e.n,-e.n[1])),g=len(d)>.3?under(add(e.p,unit(d),R.UNDER),e.n,2)||e:e;return {q:add(g.p,g.n,cling),p:g.p,n:g.n,at:h.slice()};}

  // ---------- hearing ----------
  const chest=y=>add(y.feet,Y,.98),ends=y=>[add(y.feet,Y,R.KNEE),add(y.feet,Y,R.TOPS)],gap=(p,y)=>R.between(p,...ends(y));
  function alarm(c,h,stays=0,bell=false){c.stays=stays;c.lured=bell;c.A=c.out+R.OVER;c.quiet=0;c.heard=c.sure=h.slice();if(c.st==='sleeps'||c.st==='lies'){S.woken++;c.from={p:c.p.slice(),f:c.f.slice(),u:c.u.slice()};go(c,'rises');}else if(c.st==='signs'){/* (a new one: it turns to that, and the sign begins anew) */c.goal=null;c.line=null;if(S.turn===c)S.turn=null;go(c,'waits');}else if(c.st!=='leaps'&&c.st!=='rises'){c.goal=null;c.way=null;go(c,'waits');}}
  function hear(e,h){
    const bell=e.kind==='bell'&&!e.yours;if(typeof giantNoise!=='undefined'&&!giantNoise.calls(e))return;
    for(const c of list){if(c.st==='off'||!c.seat||far(h,c.seat.m)>c.roams)continue;const d=far(h,c.p),loud=e.loud*c.hears;
      if(e.loud>R.SMALL){if(d>loud)continue;
        if(bell)c.rung=S.clock;else if(S.clock-c.rung<R.RUNG)continue;const stays=bell?e.stays||0:0;if(c.st==='leaps'){c.next={h:h.slice(),stays,bell};continue;}alarm(c,h,stays,bell);continue;}
      if(c.deaf>0||c.st==='signs'||c.st==='leaps')continue;const k=R.share(d,loud)*(d<R.CLOSE&&c.st!=='sleeps'?R.MORE:1);if(k<=.01)continue;
      c.A=min(c.out+R.OVER,c.A+k);c.quiet=0;c.heard=h.slice();if(c.A>=c.out&&c.st!=='rises'&&c.st!=='runs'&&c.st!=='waits')alarm(c,h);}
  }
  // Whoever runs into it. (Who hangs still while it passes is not felt.)
  function felt(c,y){if(['leaps','signs','waits','rises','runs'].includes(c.st)||c.deaf>0||y.away||len(S.you)<R.MOVES)return;if(gap(c.p,y)<R.TOUCH*c.size||gap(add(c.p,c.f,c.big*1.25),y)<R.TOUCH*.7*c.size)alarm(c,chest(y));}

  // ---------- each step ----------
  const face=(c,f,u,a)=>{const g=sub(f,mul(u,dot(f,u)));c.u=R.turned(c.u,unit(u),a);if(len(g)>.1)c.f=R.turned(c.f,unit(g),a*1.2);c.f=unit(sub(c.f,mul(c.u,dot(c.f,c.u))));};
  // To the point on its way m metres on: true: there.
  function along(c,m){
    let left=m;c.goes+=m;while(left>0){const n=c.way[c.i+1];if(!n)return true;const q=n.q,d=sub(q,c.p),l=len(d);if(l<=left){c.p=q;c.i++;left-=l;}else{c.p=add(c.p,d,left/l);left=0;}}/* (never into what stands up between two places of its way) */const f=F(...c.p);if(f<c.cling*.5)c.p=add(c.p,slope(c.p,.25),c.cling*.5-f);return !c.way[c.i+1];
  }
  const ahead=c=>{const a=c.way[min(c.way.length-1,c.i+1)],b=c.way[min(c.way.length-1,c.i+3)];return {n:b.n,f:a===b?c.f:unit(sub(b.q,c.p))};};
  // May it strike at this place now?
  function fair(c,g,y,him,T){
    if(him.on||him.near||him.still<R.STILL||him.until<R.SIGN+T+R.AFTER)return false;if(S.turn&&S.turn!==c)return false;if(gap(g.q,y)>3.5&&far(g.q,chest(y))>4)return true;
    return !him.rest&&S.rest<=0&&!y.safe&&y.holds&&y.held>=R.HELD&&!y.weak&&!busy();
  }
  function start(c,y,him){
    // Where to, and how: one leap, or first along the rock.
    if(!c.goal){c.goal=goal(c.sure,c.cling);c.way=null;if(!c.goal){c.A=R.CALM;if(c.perched)back(c);else go(c,'listens');return;}}
    const g=c.goal,l=far(c.p,g.q),m=c.perched?unit(add(c.seat.n,Y,.4)):c.u,a=l<=R.LEAP&&l>=.3?arc(c.p,m,g.q,g.n,y):null;
    if(!a&&!c.way){const e=c.perched?edge(c,g.p,gap(g.q,y)<R.ROOM?null:y):under(c.p,c.u,2)||nearest(c.p);if(e){c.way=lane(bend(route(e,g.p),y,c.cling),c.cling);c.i=-1;/* (out of its hole: over the rim, not through it) */if(c.perched&&c.way.length){const w=c.way[0];c.way.unshift({p:w.p,n:unit(add(c.seat.n,w.n)),q:add(mix3(c.p,w.q,.42),c.seat.n,.62*c.size)});}if(c.way.length>2||c.perched){go(c,'runs');return;}}}
    if(!a&&c.way&&c.way.length){/* (it gets no nearer: it goes for what it can reach) */const e=c.way[c.way.length-1];if(far(e.q,c.p)>R.LEAP){/* (it is not where its way has ended: once more, from here) */c.way=null;if((c.tries=(c.tries||0)+1)>3){c.tries=0;c.goal=null;c.A=R.CALM;go(c,'listens');}return;}if(far(e.p,g.p)>2.5&&l>.3){g.q=add(e.p,e.n,c.cling);g.p=e.p;g.n=e.n;}}
    const c0=a||arc(c.p,m,g.q,g.n,null,true)||add(mix3(c.p,g.q,.5),unit(add(m,g.n)),1.6),T=R.flight(far(c.p,g.q));if(!fair(c,g,y,him,T))return;
    c.tries=0;S.turn=c;S.signs++;c.line={a:c.p.slice(),c:c0,q:g.q.slice(),n:g.n.slice(),m,T,was:chest(y),mine:gap(g.q,y)<3,far:0,tried:0,off:false};c.beats=0;go(c,'signs',{at:g.at});
  }
  function back(c){c.A=0;c.line={a:c.p.slice(),f:c.f.slice(),u:c.u.slice(),back:true};c.beats=0;c.goal=null;c.way=null;c.perched=false;go(c,'lies');}
  // Has whoever was there got away?
  function follow(l,y,dt){const d=sub(chest(y),l.was),n=y.n,s=hypot(d[0]-n[0]*dot(d,n),d[2]-n[2]*dot(d,n));l.far=max(l.far,s/R.AWAY,len(d)/R.AWAYS);if(y.aside)l.tried+=dt;if(!l.off&&(l.far>=1||l.tried>R.TRIED))l.off=true;}
  // Where you will be `s` seconds from now, if you go on as you go: in the air one falls.
  function soon(y,s){const g=y.holds?0:10.25*s*s,v=S.you,k=y.holds?.6:1;return {feet:[y.feet[0]+v[0]*s*k,y.feet[1]+v[1]*s*k-g,y.feet[2]+v[2]*s*k],n:y.n};}
  // It leaves alone who has got away: comes down beside him. (left: s until it lands.)
  function leave(c,l,y0,left=0){const y=soon(y0,left),g=gap(l.q,y),room=R.CLEAR*(.4+.6*c.size);if(g>=room)return;const h=chest(y);let d=sub(l.q,h);d=sub(d,mul(l.n,dot(d,l.n)));if(len(d)<.15)d=sub(l.was,h);if(len(d)<.05)d=cross(Y,l.n);d=unit(d);for(const k of [1,1.4,.7]){const e=under(add(l.q,d,(room-g)*k),l.n,2.5);if(!e)continue;const q=add(e.p,e.n,c.cling);if(gap(q,y)>g+.1&&F(...q)>.3){l.q=q;l.n=e.n;return;}}}

  function step(c,dt,y,him){
    c.t+=dt;c.deaf=max(0,c.deaf-dt);c.quiet+=dt;if(c.st==='off')return;
    const asleep=c.st==='sleeps';if(asleep||c.st==='listens'||c.st==='homes'||c.st==='lies')c.A=R.sink(c.A,c.quiet,dt);
    const s=R.step(c.A,c.out),was=c.step;if(s!==was){c.step=s;if(asleep&&s<3)tell(s>was?(s===2?'head':'ears'):s===0?'calm':'lower',c,{at:c.heard});}
    // (Its ears and its head go where its attention is.)
    const h2=R.HEAD*c.out,ear=asleep?(s?.42+.58*ease(R.EARS,h2+.3,c.A):0):c.st==='lies'?.35*(1-ease(.55,.85,c.t/R.LIES)):c.st==='homes'?(s?1:.55):1,head=asleep?ease(h2-.35,h2+.15,c.A):c.st==='lies'?1-ease(.1,.3,c.t/R.LIES)*.6-ease(.6,.9,c.t/R.LIES)*.4:1;
    c.ears+=(ear-c.ears)*(1-exp(-dt*(ear>c.ears?11:2.6)));c.head+=(head-c.head)*(1-exp(-dt*(head>c.head?9:2.6)));const jaw=c.st==='signs'?.35+.65*ease(0,.75,c.t):c.st==='leaps'?1:0;c.jaw+=(jaw-c.jaw)*(1-exp(-dt*(jaw>c.jaw?10:5)));
    if(!him.on)felt(c,y);const Z=c.seat;
    if(c.st==='sleeps'){c.breath+=dt;if(c.breath>R.BREATH){c.breath-=R.BREATH;if(!s)tell('breath',c);}return;}
    if(c.st==='rises'){
      const k=ease(0,R.RISES*.85,c.t),to=unit(sub(c.sure,Z.perch)),f=unit(add(add(Z.pf,to,.45),Z.n,.2)),B=c.from,u=mix3(B.u,Z.pu,k);c.perched=true;c.p=mix3(B.p,Z.perch,k);c.f=unit(add(mix3(B.f,f,k),Z.s,dot(B.f,f)<-.2?Math.sin(k*PI):0));c.u=unit(sub(u,mul(c.f,dot(u,c.f))));
      if(c.t>=R.RISES){c.goal=null;c.way=null;go(c,'waits');}return;
    }
    if(c.st==='runs'){
      if(him.on)return;c.perched=false;const a=ahead(c),end=along(c,R.RUN*dt*ease(-.1,.35,c.t));face(c,a.f,a.n,dt*9);const l=far(c.p,c.goal.q);
      if(end||l<R.LEAP-1.2&&l>R.LEAST&&c.i>0&&arc(c.p,c.u,c.goal.q,c.goal.n,y))go(c,'waits');return;
    }
    if(c.st==='waits'){
      const h=c.goal?c.goal.q:c.sure;if(h&&!c.perched)face(c,unit(sub(h,c.p)),c.u,dt*7);
      if(c.t>R.PATIENT){c.goal=null;c.way=null;c.A=R.CALM;if(c.perched)back(c);else go(c,'listens');return;}
      if(!him.on)start(c,y,him);return;
    }
    if(c.st==='signs'){
      const l=c.line;if(him.on||him.near||him.until<R.SIGN-c.t+l.T+.4){S.turn=null;c.line=null;go(c,'waits',{off:true});return;}
      follow(l,y,dt);if(!c.perched)face(c,unit(sub(l.q,c.p)),c.u,dt*7);while(c.beats<R.BEATS.length&&c.t>=R.BEATS[c.beats])tell('beat',c,{n:c.beats++});
      if(c.t>=R.SIGN){if(l.off&&l.mine)leave(c,l,y,l.T);const e=arc(l.a,l.m,l.q,l.n,l.mine?null:y);if(e)l.c=e;go(c,'leaps',{at:l.q.slice(),n:l.n});}return;
    }
    if(c.st==='leaps'){
      const l=c.line,k=min(1,c.t/l.T),p=c.p;follow(l,y,dt);if(l.off&&l.mine&&k<.97){const q=l.q.slice();leave(c,l,y,l.T-c.t);l.q=mix3(q,l.q,1-exp(-dt*16));}
      c.perched=false;c.p=at(l,k);c.v=mul(sub(c.p,p),1/max(dt,1e-4));if(len(c.v)>1)face(c,unit(c.v),unit(mix3(l.m,l.n,ease(.1,.8,k))),dt*13);
      if(k<1)return;c.p=l.q.slice();c.u=l.n.slice();c.f=unit(sub(c.f,mul(c.u,dot(c.f,c.u))));S.turn=null;const g=gap(l.q,y);c.deaf=R.DEAF;c.A=R.CALM;c.quiet=0;c.heard=c.goal.at.slice();c.goal=null;c.way=null;c.line=null;if(him.on)S.unfair++;
      tell('lands',c,{at:add(l.q,l.n,-c.cling),n:l.n});
      if(l.mine&&!l.off&&g<R.HIT*(.5+.5*c.size)&&y.holds&&!y.away){
        const d=sub(c.v,mul(y.n,dot(c.v,y.n))),s=hypot(d[0],d[2])>.5?unit([d[0],0,d[2]]):unit(cross(Y,y.n)),T=R.THROWN;S.hits++;S.rest=R.REST;c.deaf=R.DEAFER;c.A=R.HITS;tell('hit',c,{at:chest(y),n:y.n,v:[s[0]*T[0]+y.n[0]*T[1],T[2],s[2]*T[0]+y.n[2]*T[1]]});
      }else S.misses++;
      go(c,'listens');if(c.next){const q=c.next;c.next=null;alarm(c,q.h,q.stays,q.bell);}return;
    }
    if(c.st==='listens'){
      // (It lies still where it came down, and only its head goes round. Slowly it turns to a noise that was somewhere else.)
      if(!him.on&&c.heard&&c.t>.8){const h=sub(c.heard,c.p);if(len(sub(h,mul(c.u,dot(h,c.u))))>1.7)face(c,unit(h),c.u,dt*1.1*min(1,(c.t-.8)*2));}
      if(him.on){c.t=max(0,c.t-dt);return;}if(c.t>=max(R.LISTENS,c.stays)&&c.A<1){homeward(c,y);c.goes=0;go(c,'homes');}return;
    }
    if(c.st==='homes'){
      // (He moves, or it hears something: it stops, and clings: that is not being stuck. You are at its hole, or in it: it waits before it.)
      const l=far(c.p,Z.m);if(him.on||c.A>=1||l<5*c.size&&!(gap(Z.m,y)>2.2&&gap(Z.p,y)>1.5)){c.mark=null;c.stood=c.t;return;}
      /* (From above it goes round to the side first: it cannot go in with its back down.) */if(l<2.9*c.size&&c.p[1]-Z.m[1]<1.0*c.size||l<3.6*c.size&&c.i>=c.way.length-2){c.line={a:c.p.slice(),f:c.f.slice(),u:c.u.slice()};c.beats=0;c.lost=0;go(c,'lies');return;}
      if(!c.way.length||along(c,R.HOME*R.haul(c.goes,c.size)*dt*ease(-.1,.5,c.t))){/* (its way ended somewhere else: once more from here; and if that does not help either, and you are far away, it is home) */c.lost=(c.lost||0)+1;if(c.lost>3&&far(c.p,y.eye)>40){c.lost=0;sleep(c);return;}homeward(c,y);return;}
      // (You hang somewhere else than when it chose its way: another way. You come nearer: it gives way.)
      if(far(chest(y),c.past)>1&&c.t>.5){c.t=.5;homeward(c,y);if(!c.way.length)return;}
      const g=R.ROUND*c.size-gap(c.p,y);if(g>0){const h=sub(c.p,chest(y)),d=sub(h,mul(c.u,dot(h,c.u))),e=under(add(c.p,len(d)>.05?unit(d):cross(c.f,c.u),min(g,R.HOME*1.3*dt)),c.u,2.2);if(e)c.p=mix3(c.p,add(e.p,e.n,c.cling),.5);}
      // (You hang just where its way goes round you, and it comes no farther: it takes another one, above or below.)
      // (Or it goes to and fro before you, and comes to no new place of its way for STUCK s: another one, too.)
      if(c.i!==c.place||c.t<c.stood){c.place=c.i;c.stood=c.t;}
      if(!c.mark||far(c.p,c.mark)>.5||c.t<c.since){c.mark=c.p.slice();c.since=c.t;}if(c.t-c.since>1.6||c.t-c.stood>R.STUCK){c.mark=null;c.stood=c.t;c.lost=(c.lost||0)%3+1;homeward(c,y);return;}
      const a=ahead(c);face(c,a.f,a.n,dt*3.4);return;
    }
    if(c.st==='lies'){
      // Head first in over the rim; in there, in the dark, it turns round; then its head comes out and it lies down. (l.back: it was only half out: it just lies down again.)
      // (You have climbed to the rim meanwhile: it waits before it, or in there in the dark.)
      if(!c.line.back&&(c.t<R.LIES*.3&&min(gap(c.p,y),gap(Z.m,y))<1.3||c.t>R.LIES*.6&&c.t<R.LIES*.72&&gap(Z.p,y)<1.5))c.t-=dt;
      const l=c.line,h=c.size,q=c.t/R.LIES,was=c.p,sg=Z.to;let f,u,p;
      if(l.back){const k=ease(0,.8,q);p=mix3(l.a,Z.p,k);f=mix3(l.f,Z.f,k);u=mix3(l.u,Z.u,k);}
      else{const b=add(add(Z.m,Z.n,.62*h),Y,.12*h),in_=add([Z.m[0],Z.floor+.82*c.big,Z.m[2]],Z.n,-1.30*h),k=ease(0,.40,q),v=1-k,t=ease(.34,.74,q),a=PI-(PI-Math.abs(Z.lean))*t,w=ease(.62,.96,q);
        p=mix3(mix3(mix3(l.a,b,k),mix3(b,in_,k),k),Z.p,w);
        // (On its way in it looks where it goes; then the whole beast turns, by the side its head will lie on.)
        const go_=add(mul(sub(b,l.a),v),sub(in_,b),k),turned=add(mul(Z.n,Math.cos(a)),Z.s,Math.sin(a)*sg);f=mix3(mix3(l.f,unit(go_),ease(0,.12,q)),turned,ease(.26,.40,q));f=mix3(f,Z.f,w);u=mix3(mix3(l.u,Y,ease(.04,.30,q)),Z.u,w);}
      c.p=p;c.f=unit(f);c.u=unit(sub(u,mul(c.f,dot(u,c.f))));c.goes+=far(p,was);if(c.beats!==1&&q>.60){c.beats=1;tell('beds',c);}
      if(c.t>=R.LIES){sleep(c);tell('sleeps',c);}
    }
  }
  // Its way home; where the straight one has not brought it there: over a place farther up, then one farther down.
  function homeward(c,y){
    c.past=chest(y);
    const e=under(c.p,c.u,2)||nearest(c.p),from=sub(c.p,c.seat.m),b=edge(c,from[1]>.5*len(from)?add(add(c.seat.m,c.seat.s,dot(from,c.seat.s)<0?-3:3),Y,-.5):c.p,y),to=b?b.p:c.seat.m,k=c.lost||0;c.way=[];c.i=-1;if(!e)return;
    c.way=lane(bend(route(e,to,k),y,c.cling),c.cling);
  }

  // ---------- struck ----------
  function rayHit(a,d){let b=null;for(const c of list){if(c.st==='off')continue;const B=c.big,x=cross(c.f,c.u);for(const [m,h] of R.HIDE){const q=add(c.p,add(add(mul(x,m[0]),c.f,m[1]),c.u,m[2]),B),t=R.egg(a,d,q,x,c.f,c.u,mul(h,B));if(t<(b?b.dist:Infinity))b={dist:t,foe:c,shut:true,at:add(a,d,t),out:unit(sub(add(a,d,t),q))};}}return b;}
  // Nothing does it any harm; a blow of the pick wakes it, and it knows where you are.
  function strike(h,how,you){tell('struck',h.foe,{how,at:h.at,n:h.out});if(how!=='gun'&&you&&h.foe.st!=='leaps')alarm(h.foe,you);return false;}

  function update(dt,y,him){
    S.clock+=dt;S.rest=max(0,S.rest-dt);S.env=y;S.him=him;
    // (you: how fast you go; set down somewhere else: not at all.)
    {const v=S.at&&dt>0?mul(sub(y.feet,S.at),1/dt):[0,0,0];S.you=len(v)<30?mix3(S.you,v,1-exp(-dt*30)):[0,0,0];S.at=y.feet.slice();}
    if((S.look-=dt)<=0){S.look=.3;for(const c of list)if(!c.seat&&made(c.spot.at)&&seat(c))sleep(c);}
    for(const c of list)step(c,dt,y,him);
  }
  // It strikes just now, where you are: from the sign on until it has landed.
  const strikes=()=>list.some(c=>(c.st==='signs'||c.st==='leaps')&&c.line&&c.line.mine);
  return {list,events,stats:S,update,hear,home,rayHit,strike,strikes,alarm,trail,goal,arc,nearest,route,under,rock,slope,seat,gap,chest,edge};
}

function listener(level,list,o={}){
  // (Nothing grows over its mouth: journey-vines.js: beds; look.js, air.js: bare.)
  if(level.walls){const beds=[],bare=level.bare;for(const e of list){const q=e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];if(q){const r=2.3*(e.size||1);(q.beds=q.beds||[]).push([e.u,e.v,r]);beds.push([q,e.u,e.v,r]);}}
    level.bare=(part,x,y,z,...a)=>{for(const [q,u,v,r] of beds)if(q.part===part&&Math.abs(y-v)<r&&Math.hypot(x*q.s[0]+z*q.s[1]-u,y-v)<r)return true;return bare?bare(part,x,y,z,...a):0;};}
  const demo=level.demo;level.demo=(scene,p,fight)=>listenerPlay(scene,p,fight,level,list,o,demo(scene,p,fight));return level;}
// (To try it on him: ?level=veteran&listener=1: one beside the first way up; =2: two. du, dv: metres from the first camp.)
listener.try=(level,n,at=[[-1,14.5],[-4,28]])=>{const q=level.walls[0],c=q.camps[0];return listener(level,at.slice(0,n).map(([du,dv],i)=>({u:c.u+du,v:c.v+dv,size:i?.85:1})));};

// ---------- in the game: where they are, what they hear, what they do to you (browser only) ----------
function listenerPlay(scene,p,fight,level,list,o,room){
  const R=listenerRules,{sin,cos,min,max,hypot,exp,PI}=Math,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  // (m: a Matrix4's elements: a place, a way, told in another frame.)
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  // ---------- one den for each wall. D.to: your frame -> his part's metres, D.fro: back. (On the small leg both are the same: there it is he who stands still.) ----------
  const all=new Map(),wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];for(const e of list.map(R.clean)){const q=wall(e);if(!all.has(q))all.set(q,[]);all.get(q).push(e);}
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]),aside=(n,a)=>{const k=a*PI/180;return [n[0]*cos(k)+n[2]*sin(k),0,n[2]*cos(k)-n[0]*sin(k)];};
  const perils=level.perils=level.perils||[],others=()=>perils.some(q=>q.who!=='listener'&&q.on())||!!room.herds&&room.herds.some(h=>h.busy&&h.busy()>0)||!!room.cover&&!!room.cover.onYou&&room.cover.onYou()>0;
  const dens=[...all].map(([q,es])=>{
    const n=q&&body?body.part(q.part):null,D={q,n,own:null,to:I,fro:I,on:n===null},wide=n!==null?giantSkin.wide(0):0;
    const spots=es.map(e=>({at:place(q,e.u,e.v),out:aside(outward(q,e.u,e.v),e.turn),lies:e.lies,size:e.size,hears:e.hears,sleep:e.sleep,roams:e.roams}));
    // (On the great giant its hole is not in the rock as it is made: it is taken out of what hands and feet find there, near.js: less, and out of the picture: foe-listener-look.js.)
    if(n!==null){const cut=R.carve(spots),was=near.S.less;near.S.less=(part,x,y,z,d)=>{if(was)d=was(part,x,y,z,d);return part===n?cut(x,y,z,d):d;};}
    const F=n===null?level.F:(x,y,z)=>D.own?near.own(D.own,x,y,z):giantSkin.FAR,cube=(x,y,z)=>[x,y,z].map(v=>Math.floor(v/wide));
    const made=n===null?()=>true:([x,y,z])=>{const l=[];for(const a of [-4,0,4])for(const b of [-4,0,4])for(const c of [-3,3])l.push(cube(x+a,y+b,z+c));return near.made({part:n,cubes:l});};
    Object.assign(D,listenerDen({F,made,busy:others,spots}));
    // (The rock as it is made, without holes: what the picture of a hole needs.)
    if(n!==null)D.made0=(x,y,z)=>{const l=near.S.less;near.S.less=null;const d=F(x,y,z);near.S.less=l;return d;};
    D.F=F;D.look=typeof listenerLook!=='undefined'?listenerLook(scene,level,D):null;return D;
  });
  perils.push({who:'listener',on:()=>dens.some(D=>D.strikes())});
  function turn(D){if(D.n===null)return true;const q=near.parts.get(D.n);D.own=q||null;D.on=!!(q&&q.e);if(D.on){D.to=q.at.elements;D.fro=q.back.elements;}return D.on;}
  // ---------- what is heard ----------
  if(typeof giantNoise!=='undefined')giantNoise.on(e=>{for(const D of dens)if(turn(D))D.hear(e,spot(D.to,e.at));});
  // ---------- pickaxe and gun: they do nothing to it ----------
  const other=level.foes;
  level.foes={
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const D of dens)if(D.on){const h=D.rayHit(spot(D.to,a),way(D.to,d));if(h&&(!b||h.dist<b.dist))b={...h,den:D,listener:true};}return b;},
    shoot(h,how){if(!h.listener)return other.shoot(h,how);h.den.strike(h,how==='pick'?'pick':'gun',spot(h.den.to,[p.x,p.y+1,p.z]));fight.state.hit=0;tell(6,2.4);return false;}};
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=Array(7).fill(0);let hint=-1,left=0;
  level.hints.splice(own,0,'Its ears turn to you: it hears your picks. Slower','It listens. Hold still','It heard you: get away from there! <kbd>A</kbd> <kbd>D</kbd> or jump','It listens for you. Hold still','The bell draws it off','Quick click: catch the wall','Nothing hurts it. Only a bell draws it off');
  const tell=(i,s)=>{if(hint===i&&left>0){left=max(left,s);return;}if(told[i]++<TAUGHT){hint=i;left=s;}};level.part=q=>left>0?own+hint:part(q);level.urgent=()=>left>0||!!urgent&&urgent();
  // ---------- each step ----------
  // rest: s since you were thrown or fell; pull: the air behind it, that draws you back to the wall; held: s you have had a hold.
  const him={on:false,near:false,until:Infinity,still:9,rest:false},pull={t:0,s:0,n:[0,0,0]},kick={k:0,x:0,z:0};let rest=0,fell=false,held=0,puts=near?near.S.puts||0:0,anew=false,thrown=body?body.jolts.thrown:0,clock=0;
  if(level.moves){const on=level.moves.on;level.moves.on=(e,d)=>{if(e==='swept')fell=true;return on(e,d);};}
  if(body)body.moves.push(m=>{pull.n=way(m,pull.n);});
  function giant(dt){
    const M=body?body.jolts.M:room.course.M,t=M.S.t,on=M.S.moves.some(q=>q.t0<=t);him.on=on;him.near=!on&&!!M.tell();him.still=on?0:him.still+dt;
    const next=M.jolts().filter(j=>j.wait>0).reduce((a,j)=>min(a,j.wait),Infinity);him.until=min(next,body?(body.S.here<0||body.S.walk.rate<=0||body.S.calm?Infinity:body.jolts.until()):room.course.due??Infinity);
  }
  function fair(dt){
    const m=C().mode,air=m==='free'&&!p.ground;if(body&&body.jolts.thrown!==thrown){thrown=body.jolts.thrown;fell=true;}if(air&&p.vy<-R.FELL||m==='save'||m==='scrape')fell=true;
    if(fell){rest=R.REST;if(!air&&m!=='save'&&m!=='scrape')fell=false;}else rest=max(0,rest-dt);him.rest=rest>0||fell;
  }
  const none=new Set(),keys=()=>typeof game!=='undefined'&&game&&game.keys||none;
  const you={};function climber(D){
    const s=C(),l=s.hands.filter(h=>h.st==='stuck'),rope=!!(room.sticks&&room.sticks.swinging),glides=!!(room.chute&&room.chute.open),holds=!rope&&!glides&&(s.mode==='hang'||s.mode==='free'&&!!p.ground);
    let n=s.n||l[0]&&l[0].n;if(!n){const g=level.normal(p.x,p.y+1.1,p.z,.4),k=hypot(g[0],g[2])||1;n={x:g[0]/k,z:g[2]/k};}
    const at=spot(D.to,[p.x,p.y,p.z]);let safe=false;if(D.q&&D.q.camps||level.safeAt)safe=level.safeAt?level.safeAt(p):(([u,v])=>D.q.camps.some(c=>hypot(u-c.u,v-c.v-1)<5.5))(journeyRock.at(D.q).uv(...at));
    return Object.assign(you,{feet:at,eye:spot(D.to,[p.x,p.y+(p.eye||1.68),p.z]),n:way(D.to,[n.x,0,n.z]),holds,held,aside:keys().has('KeyA')!==keys().has('KeyD'),weak:s.mode==='hang'&&s.stam<R.WEAK,safe,away:rope||glides});
  }
  function hit(D,e){
    const v=way(D.fro,e.v);climb.fling({x:v[0],y:v[1],z:v[2]});p.jumpWait=0;for(const h of C().hands)h.cool=0;pull.t=R.DRAWS;pull.s=0;pull.n=way(D.fro,e.n);fell=true;kick.k=1;kick.x=v[0]/5;kick.z=v[2]/5;if(room.shake)room.shake.k=max(room.shake.k,2.6);left=0;tell(5,1.6);
  }
  function update(dt){
    room.update(dt);clock+=dt;left=max(0,left-dt);
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;for(const D of dens)D.home();anew=false;rest=R.REST;fell=false;held=0;}else if(!near&&anew){anew=false;for(const D of dens)D.home();}
    warmed();if(body&&body.S.wait)return;giant(dt);fair(dt);{const s=C();held=s.mode==='hang'||s.mode==='free'&&p.ground?held+dt:0;}
    for(const D of dens){if(!turn(D))continue;const y=climber(D);D.update(dt,y,him);
      for(const e of D.events.splice(0)){
        const at=spot(D.fro,e.at||e.c.p),n=e.n&&way(D.fro,e.n),far=hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z);
        if(e.type==='hit')hit(D,e);else if(e.type==='ears')tell(0,1.8);else if(e.type==='head')tell(1,1.8);else if(e.type==='signs'){left=0;tell(e.c.lured?4:2,R.SIGN+.4);}else if(e.type==='listens'){if(D.gap(e.c.p,y)<7&&him.rest===false)tell(3,2.4);}else if(e.type==='homes'&&hint===3)left=0;
        if(e.type==='lands'){const fx=room.chips||room.fx,a={x:at[0],y:at[1],z:at[2]},m={x:n[0],y:n[1],z:n[2]};if(fx)fx.chips(a,m,18,{size:.04,life:1.3,speed:3});if(room.shake)room.shake.k=max(room.shake.k,2/(1+.25*far));}
        if(D.look)D.look.on(e);hear(e,at);}
      for(const c of D.list)feet(D,c);
    }
  }
  // ---------- heard: from its side, less far off ----------
  let warm=.6;function warmed(){if(warm>clock||typeof listenerSound==='undefined')return;warm=listenerSound.warm()?clock+.1:Infinity;}
  const loud=at=>1/(1+(hypot(at[0]-p.x,at[1]-p.y-1.4,at[2]-p.z)/9)**2),side=at=>{const x=at[0]-p.x,z=at[2]-p.z,l=hypot(x,at[1]-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};
  function hear(e,at){if(typeof listenerSound==='undefined')return;const S=listenerSound,q=S.WHEN[e.type];if(!q)return;const [what,v]=q;say('part',S.next(what),{v:v*(S.FAR[what]?max(loud(at),S.FAR[what]):loud(at)),pan:side(at),rate:S.RATE});}
  // Its claws, as it crawls or runs.
  function feet(D,c){if(c.st!=='runs'&&c.st!=='homes'&&c.st!=='lies')return;const k=Math.floor(c.goes/(c.st==='runs'?1.1:listenerRules.GAIT*c.size/4));if(k!==c.trod){c.trod=k;hear({type:'step'},spot(D.fro,c.p));}}
  function key(code){if(code==='Minus')anew=true;return room.key(code);}
  // The air behind it draws you back.
  const air=new THREE.Ray();
  function drag(dt){if(room.drag)room.drag(dt);if(!(pull.t>0))return;pull.t-=dt;pull.s+=dt;if(p.ground||climb.active){pull.t=0;return;}const g=level.normal(p.x,p.y+1.1,p.z,.4),l=hypot(g[0],g[2]);if(l>.2)pull.n=[g[0]/l,0,g[2]/l];air.origin.set(p.x,p.y+1.4,p.z);air.direction.set(-pull.n[0],0,-pull.n[2]);[p.vx,p.vy,p.vz]=R.tow([p.vx,p.vy,p.vz],pull.n,level.rayDistance(air),pull.s,dt);}
  let then=performance.now();
  return Object.assign(Object.create(room),{listeners:{dens,him,you,pull,get rest(){return rest;},get told(){return told;}},update,key,drag,
    view(camera){
      room.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;
      if(kick.k>.004){kick.k*=exp(-dt*5);const k=kick.k,t=clock*38;camera.rotation.z+=.14*k*cos(t*.55)*(kick.x*cos(p.yaw)-kick.z*sin(p.yaw)>0?-1:1);camera.rotation.x+=.05*k*sin(t*.8);}
      for(const D of dens){const on=turn(D);if(D.look)D.look.view(camera,dt,on,clock);}
    }});
}
if(typeof module!=='undefined')module.exports={listenerRules,listenerDen,listener};
