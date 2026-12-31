'use strict';
// THE MOTH: old, grey, as wide as a door is high; a dead soldier's helmet is the shell of its head. It rests on his rock, wings shut like bark: nothing harms it there. It hears you, opens, shivers, and comes in soft uneven arcs; it stops before you, wings wide open (THE SIGN, 1 s), and dives: dust into your face, and one pick is torn loose; a second time you fall.
// (The owner: it can be killed, but only away from its safe place; shot, it is knocked back; two shots take a wing off: then it climbs the wall to you; four in the body kill it.) EVERY hit throws it 3 to 5 m along the shot, and for 1 to 1.5 s it can do nothing: a shot is always a breath of time.
// mothRules: numbers, and small arithmetic; mothHerd: the moths on one of his parts, told in that part's metres (both pure, Node-tested).
// moth(level, list, o): hangs them into a level, before its play begins (as giantFoes, veteran-foes.js). One global; its body: foe-moth-form.js, how it moves: foe-moth-moves.js, how it looks and sounds: foe-moth-look.js, foe-moth-sound.js; its test room: foe-moth-room.js.
//   list: {u, v} in the wall's own numbers (aside, up); wall: its id, if it is not the first one; and the numbers of mothRules.NUMBERS.
//   o.place(q, u, v) -> [x, y, z] near the face, o.out(q, u, v) -> its way out: for a wall that journey-rock.js does not know; o.again: s after which a new one comes for one that is dead (0: never); o.taught: how often each hint is said (3).
const mothRules=(()=>{
  const {min,max,hypot,abs,sin,cos,PI,sqrt,exp}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],clamp=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);};
  // The numbers of one, for a level and for the level editor: [name, what, least, most, step, first].
  const NUMBERS=[['turn','Turned',-180,180,5,0],['size','Size',.8,1.3,.05,1],['hears','Hears so well',.4,1.6,.1,1],['runs','Attacks before it rests',1,6,1,3],['roams','Goes so far from its place (m)',12,40,1,26]];
  const clean=e=>Object.fromEntries(NUMBERS.map(([k,,a,b,,f])=>[k,clamp(Number.isFinite(e&&e[k])?e[k]:f,a,b)]));
  // It wakes: NEAR: somebody so near (m), however quiet; PICKS: so many small noises within PICKS_S s, each near enough to be heard; anything louder at once (noise.js). AWAKE: never more than so many at once. WAKES: s until it is off the wall: feelers, wings, then it shivers itself warm: one sees and hears it.
  const NEAR=4.5,PICKS=3,PICKS_S=7,WAKES=1.45,LIFTS=.42,AWAKE=2;
  // How it flies: FAST m/s at most, PUSH m/s2; ROOM: so far it keeps from the rock (m). STAND: how far before you it stops; ROUND, HIGH: from straight before the wall, and over you (degrees).
  const FAST=5.4,PUSH=15,ROOM=1.25,STAND=[5.0,4.5,5.9],ROUND=[14,30,46,4],HIGH=[12,26,2,40];
  // THE SIGN: SIGN s it stands in the air, wide open. Then the dive: V0 to V1 m/s in RAM s. BEATS: s it beats in your face.
  const SIGN=1.0,RAM=.55,V0=3,V1=15,RUN=(V0+V1)/2*RAM,way=t=>t<RAM?V0*t+(V1-V0)/RAM*t*t/2:RUN+V1*(t-RAM),BEATS=.62,SLAPS=.85;
  // It goes for the place where you hung as the sign began: aside it does not follow you, up or down as far as one climbs (FOLLOW, m/s) until it dives. AWAY: who is so far from there has got away; so has who has pushed aside for TRIED s and hangs at the end of his arm. HIT: so near its way has to go by you (m); CLEAR: so far it leaves whoever got away.
  const FOLLOW=1.4,AWAY=.55,TRIED=.25,HIT=.60,CLEAR=1.05;
  // Never while he moves, nor so shortly before that you could not get your hold again (AFTER s); STILL: s he has to stand; REST: s after you were thrown or have fallen; HELD: s you must have had a hold; WEAK: with less strength (of 100) than this you could not catch the wall again. PAUSE: s between two attacks, at least.
  const AFTER=1.2,STILL=.5,REST=2,HELD=.8,WEAK=30,PAUSE=2.6,LASTS=SIGN+RAM+.3+AFTER;
  // A HIT: THROW: so far it is thrown (body, wing; m), DRAG: how fast that ends (1/s); SPIN rad/s; TUMBLES s it is only cloth, CATCHES s until it has itself again. Thrown against rock: DROP m more, straight down.
  const THROW=[4.6,3.9],DRAG=2.5,SPIN=8.5,TUMBLES=.74,CATCHES=.48,DROP=2;
  // BODY: so many hits kill it; WINGS: so many take a wing off. Then: FALL s until it is at the rock (WALL: how it is drawn there where there is none near, m/s2), CLINGS s it gathers itself, CRAWL m/s, in runs of BURST s with STOPS s between them; REACH: from here it rears up (the same sign, 1 s), LUNGE s; BACKS s it draws back. DOWN: m/s down the wall when it is hit there.
  const BODY=4,WINGS=2,FALL=1.25,WALL=11,CLINGS=.75,CRAWL=2.1,BURST=.95,STOPS=.32,REACH=1.55,LUNGE=.24,BACKS=1.15,DOWN=7.2,SITS=.15,GRAZE=.2;
  // You, thrown off (the second time): along its way, off the wall, up (m/s); then the air draws you back to the wall for DRAWS s, so that a quick click catches it (as the shield beetle's, foe-beetle.js).
  const THROWN=[2.6,2.4,1.2],DRAW=17,DRAWS=1.7,HOLD=.74,IN_=5,SINK=5.4,AGAIN=22,FELL=6;
  function tow(v,n,d,t,dt){if(t<.08)return v;const now=v[0]*n[0]+v[2]*n[2],want=-min(IN_,max(0,(min(d,3)-HOLD)*3.8)),next=now>want?max(want,now-DRAW*dt):min(want,now+DRAW*dt),k=exp(-1.1*dt);return [(v[0]-n[0]*now)*k+n[0]*next,max(-SINK,v[1]),(v[2]-n[2]*now)*k+n[2]*next];}
  // Lured (bell, light): it flies round it at ROUND_ m, STAYS s if nobody says how long.
  const LURED=[1.0,1.9],STAYS=7,KEEP=2.6;/* (two in the air keep so far from each other, m) */
  // Its body for a bullet, as eggs [middle, half axes], in its own ways; WING: where one is as it beats: a bullet through there goes through skin. SHUT: all of it as it rests.
  const EGGS=[[[0,.13,.0],[.20,.32,.21]],[[0,-.42,-.03],[.17,.36,.18]]],WING=[[.58,.05,.13],[.56,.46,.40]],SHUT=[[0,-.28,.02],[.46,.74,.20]];
  function egg(o,d,c,x,y,z,r){const w=sub(o,c),a=[dot(w,x)/r[0],dot(w,y)/r[1],dot(w,z)/r[2]],b=[dot(d,x)/r[0],dot(d,y)/r[1],dot(d,z)/r[2]],A=dot(b,b),B=dot(a,b),C=dot(a,a)-1;if(C<0)return 0;const q=B*B-A*C;if(q<0||B>0)return Infinity;return (-B-sqrt(q))/A;}
  function between(a,b,c,d){const u=sub(b,a),v=sub(d,c),w=sub(a,c),A=dot(u,u),B=dot(u,v),C=dot(v,v),D=dot(u,w),E=dot(v,w),q=A*C-B*B;let s=q>1e-9?clamp((B*E-C*D)/q):0,t=C>1e-9?(B*s+E)/C:0;if(t<0||t>1){t=clamp(t);s=A>1e-9?clamp((B*t-D)/A):0;}return len(sub(add(a,u,s),add(c,v,t)));}
  // A way (unit) turned towards another, by no more than a rad; a thing turned about an axis.
  function turned(f,to,a){const k=clamp(dot(f,to),-1,1),g=Math.acos(k);if(g<=a||g<1e-4)return to.slice();let s=sub(to,mul(f,k));if(len(s)<1e-4)s=abs(f[1])<.9?cross(f,[0,1,0]):cross(f,[1,0,0]);s=unit(s);return unit(add(mul(f,cos(a)),s,sin(a)));}
  const around=(v,a,w)=>{const c=cos(w),s=sin(w),d=dot(a,v)*(1-c),x=cross(a,v);return [v[0]*c+x[0]*s+a[0]*d,v[1]*c+x[1]*s+a[1]*d,v[2]*c+x[2]*s+a[2]*d];};
  return {add,sub,mul,dot,cross,len,unit,mix,mix3,clamp,ease,egg,between,turned,around,NUMBERS,clean,NEAR,PICKS,PICKS_S,WAKES,LIFTS,FAST,PUSH,ROOM,STAND,ROUND,HIGH,SIGN,RAM,V0,V1,RUN,way,BEATS,SLAPS,FOLLOW,AWAY,TRIED,HIT,CLEAR,AFTER,STILL,REST,HELD,WEAK,PAUSE,LASTS,THROW,DRAG,SPIN,TUMBLES,CATCHES,DROP,BODY,WINGS,FALL,WALL,CLINGS,CRAWL,BURST,STOPS,REACH,LUNGE,BACKS,DOWN,SITS,GRAZE,THROWN,DRAWS,FELL,AWAKE,tow,AGAIN,LURED,STAYS,KEEP,EGGS,WING,SHUT};
})();

// The moths on one of his parts. o: {F(x, y, z): metres to his rock there (FAR where it is not made), spots: [{at: [x, y, z] near the face, out: the way out, and its numbers}], made(p): is the rock round p there, busy(): something else is just about to strike, again: s, or 0, rand}.
// update(dt, you, him): you, him: as beetleHerd is told them (foe-beetle.js): you: {feet, eye: places, look: where the eye points (unit), n: the wall's way out there, held: s you have had a hold, holds: you have one, aside: you push aside, weak, safe: you are in a camp, fire: a fire that burns there by night, or null}; him: {on: he moves, near: he is about to, until: s until he moves, still: s since he moved, rest: thrown or fallen a moment ago, drag}.
// hear(e): noise.js: {at, loud, kind, yours, stays}, at told in this part's metres. list: the moths, events: what happens: 'wakes', 'lifts', 'signs', 'dives', 'hit' {n: the how-manieth}, 'slaps', 'thrown' {way, wing}, 'thuds', 'torn' {side} (a wing comes off), 'grips', 'rears', 'lunges', 'dies', 'clang', 'homes', 'lands', 'lured'.
// st: 'off' (dead and gone, or its rock is not made) | on its place: 'rests', 'wakes', 'lands': unharmed | in the air: 'lifts', 'flies', 'waits', 'signs', 'dives', 'beats', 'slaps' (it has missed: on the wall, wings open), 'leaves', 'homes', 'lured' | hit: 'thrown', 'catches' | without a wing: 'falls', 'slides', 'clings', 'crawls', 'rears', 'lunges', 'backs' | 'dies'.
function mothHerd(o){
  const R=mothRules,{add,sub,mul,dot,cross,len,unit,mix,mix3,clamp,ease}=R,{min,max,hypot,abs,exp,sin,cos,PI}=Math,F=o.F,made=o.made||(()=>true),busy=o.busy||(()=>false),rand=o.rand||Math.random,Y=[0,1,0],SAFE=new Set(['rests','wakes','lands']),ATTACK=new Set(['signs','dives','beats','rears','lunges']);
  const S={turn:null,rest:0,clock:0,look:0,signs:0,hits:0,misses:0,dead:0,struck:0,got:0,gotAt:-99},events=[],far=(a,b)=>len(sub(a,b)),tell=(type,c,d)=>events.push({type,c,at:c.p.slice(),v:c.v.slice(),when:S.clock,...d});
  const slope=(p,e=.3)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  // Is there r m of room all along from a to b? From a along d (unit) to the rock: metres, or Infinity.
  function open(a,b,r){const l=far(a,b),d=unit(sub(b,a));for(let t=0;t<=l;){const f=F(...add(a,d,t));if(f<r)return false;t+=max(.2,(f-r)*.8);}return true;}
  function rock(a,d,most){for(let t=0,i=0;t<most&&i<90;i++){const f=F(...add(a,d,t));if(f<.015)return t;t+=max(.02,f*.85);}return Infinity;}
  const list=o.spots.map((s,id)=>({id,spot:s,...R.clean(s),st:'off',t:0,p:s.at.slice(),v:[0,0,0],a:[0,0,0],f:Y.slice(),u:s.out.slice(),w:[0,0,0],seat:null,none:false,dead:false,body:R.BODY,wing:0,wound:0,lost:0,torn:[0,0],holes:[],eta:9,run:0,pause:0,line:null,goal:null,side:id%2?-1:1,look:null,heard:[],lure:null,gap:99,out:0,seek:0,knock:null}));
  const chest=y=>add(y.feet,Y,1.12);
  // ---------- its place ----------
  function seat(c){
    const n=unit(c.spot.out),a=add(c.spot.at,n,4),d=rock(a,mul(n,-1),10);if(d===Infinity)return false;const p=add(a,n,-d),g=slope(p,.45),k=c.turn*PI/180,up0=sub(Y,mul(g,g[1])),up=len(up0)>.1?unit(up0):unit(cross(g,[1,0,0])),s=cross(up,g),f=unit(add(mul(up,cos(k)),s,sin(k)));
    c.seat={on:p,p:add(p,g,R.SITS*c.size),n:g,f};return true;
  }
  const go=(c,st,d)=>{c.st=st;c.t=0;tell(st,c,d);};
  function settle(c){Object.assign(c,{st:'rests',t:0,p:c.seat.p.slice(),f:c.seat.f.slice(),u:c.seat.n.slice(),v:[0,0,0],a:[0,0,0],eta:9,run:0,line:null,goal:null,lure:null,knock:null,look:null,heard:[]});if(S.turn===c)S.turn=null;}
  const whole=c=>Object.assign(c,{dead:false,body:R.BODY,wing:0,wound:0,lost:0,torn:[0,0],holes:[],out:0});
  // All at their places, asleep; all: the dead ones, too. (One without a wing is whole again: it was long ago.)
  function home(all=false){S.turn=null;S.rest=R.REST;S.got=0;for(const c of list){if(!c.seat)continue;if(all||!c.dead){whole(c);settle(c);}else c.st='off';}events.length=0;}

  // ---------- how it flies ----------
  // Its body: held along h, its nose so far up (rad), leaning into its curve.
  function bear(c,h,nose,dt,quick=5,lean=1){
    h=unit([h[0],0,h[2]]);if(len(h)<.5)h=unit([c.f[0]+1e-6,0,c.f[2]]);const s=cross(h,Y),roll=clamp(dot(c.a,s)*.045*lean,-.7,.7)+(c.wound?.22*c.wound*sin(S.clock*5.3+c.id):0),f=unit(add(mul(h,cos(nose)),Y,sin(nose)));let u=unit(add(mul(Y,cos(nose)),h,-sin(nose)));u=unit(add(mul(u,cos(roll)),s,sin(roll)));turn(c,f,u,dt*quick);
  }
  function turn(c,f,u,a){c.f=R.turned(c.f,f,a);const w=sub(u,mul(c.f,dot(u,c.f)));if(len(w)>.05)c.u=R.turned(c.u,unit(w),a*1.4);c.u=unit(sub(c.u,mul(c.f,dot(c.u,c.f))));}
  const drift=(t,n)=>sin(t*1.31+n*2.1)*.5+sin(t*2.17+n*4.7)*.3+sin(t*.73+n)*.35;
  // Out of another's way: the nearer the harder, and harder yet as they close; who strikes at you or tumbles gives way to nobody.
  const FLIES=new Set(['lifts','flies','waits','signs','dives','beats','leaves','homes','lured','thrown','catches']);
  function yields(c){let a=[0,0,0];for(const o of list){if(o===c||!FLIES.has(o.st))continue;const q=sub(c.p,o.p),d=len(q);if(d>=R.KEEP)continue;const w=d>.05?mul(q,1/d):[0,c.id>o.id?1:-1,0];a=add(a,w,(R.KEEP-d)*16+max(0,-dot(sub(c.v,o.v),w))*5);}const l=len(a);return l>34?mul(a,34/l):a;}
  // Towards a place, in soft uneven arcs: the nearer the calmer. calm: 0 as it likes .. 1 straight.
  function fly(c,goal,dt,{fast=R.FAST,calm=0,at=null,room=R.ROOM}={}){
    const to=sub(goal,c.p),d=len(to),k=c.wound?.84:1,wide=min(2.6,d*.34)*(1-calm),s=unit(cross(unit(add(to,[0,.01,0])),Y)),T=S.clock+c.id*7,g=add(add(add(goal,s,wide*(.65*c.side+.7*drift(T*1.1,1))),Y,wide*.62*drift(T*1.35,2)-(c.wound?.5*(1-calm):0)),s,0),q=sub(g,c.p),want=mul(unit(q),min(fast*k*(1+.22*drift(T*.9,3)*(1-calm)),len(q)*2.1));
    let a=mul(sub(want,c.v),3.4+calm*2);const l=len(a);if(l>R.PUSH)a=mul(a,R.PUSH/l);
    const f=F(...c.p);if(f<room*2){const n=slope(c.p,.4),in_=dot(c.v,n);a=add(a,n,max(0,(room*1.5-f))*15+max(0,-in_)*max(0,room*2-f)*3.2);}
    a=add(a,yields(c));c.a=a;c.v=add(c.v,a,dt);move(c,dt);const v=len(c.v),flat=[c.v[0],0,c.v[2]],h=at?mix3(unit([at[0]-c.p[0],0,at[2]-c.p[2]]),unit(flat),clamp(len(flat)/3-.5)*.8):flat;if(c.t>.05||len(flat)>.5)bear(c,h,mix(1.12,.42,clamp(v/R.FAST))+.12*drift(T*2,5),dt,4.2);return d;
  }
  // One step, never into the rock (its middle: r m from it, at least).
  function move(c,dt,r=.36){let p=add(c.p,c.v,dt),f=F(...p),hit=null;if(f<r){const n=slope(p,.25);p=add(p,n,min(r-f,.5));const k=dot(c.v,n);hit={n,v:-k};if(k<0)c.v=add(c.v,n,-k);}c.p=p;return hit;}
  // A place before you where it stops for the sign: a free way from there to you, rock behind you or not; rather where you look, not the one it had before.
  function stand(c,y){
    const n=y.n,s=unit(cross(Y,n)),a=chest(y),now=unit(sub(c.p,a)),l=[];for(const side of [-1,1])for(const r of R.ROUND)for(const e of R.HIGH){const A=r*PI/180,E=e*PI/180,q=unit(add(add(mul(n,cos(A)*cos(E)),s,side*sin(A)*cos(E)),Y,sin(E)));l.push({q,k:dot(q,y.look)*.9+dot(q,now)*.55+(side===c.side?-.10:.10)-e*.004});}
    for(const {q} of l.sort((a,b)=>b.k-a.k))for(const d of R.STAND){const p=add(a,q,d);if(F(...p)>=1.15&&open(add(a,q,.75),p,.42)&&open(add(a,q,2),p,.8))return {q,d,p};}
    return null;
  }
  const fair=(y,him,lasts=R.LASTS)=>!him.on&&!him.near&&!him.rest&&him.still>=R.STILL&&him.until>lasts&&y.holds&&y.held>=R.HELD&&!y.safe&&!y.weak&&!y.away&&S.rest<=0;
  const face=(c,y)=>{c.look=y?add(y.feet,Y,1.5):null;};

  // ---------- the attack ----------
  function begin(c,y){S.turn=c;S.signs++;c.run++;c.line={aim:chest(y),was:y.feet.slice(),held:true,went:0,tried:0,dy:0,off:false,at:c.p.slice()};}
  function watch(c,dt,y){const l=c.line;if(!y.holds)l.held=false;if(y.aside)l.tried+=dt;l.went=max(l.went,hypot(y.feet[0]-l.was[0],y.feet[2]-l.was[2]));l.off=l.off||l.went>R.AWAY||l.tried>R.TRIED||!l.held;}
  // Its way leaves alone who has got away.
  function leave(c,y){const l=c.line,D=l.D;let g=9,w=null;for(const h of [.4,.8,1.2,1.6]){const v=sub(add(y.feet,Y,h),c.p),q=sub(v,mul(D,dot(v,D))),m=len(q);if(m<g){g=m;w=m>.02?mul(q,1/m):null;}}if(g>=R.CLEAR)return;if(!w)w=unit(cross(D,Y));l.D=unit(sub(add(add(c.p,D,l.most),w,g-R.CLEAR),c.p));}
  const enough=(c,y)=>c.run>=c.runs||far(c.p,c.seat.p)>c.roams||far(chest(y),c.seat.p)>c.roams;
  function done(c){if(S.turn===c)S.turn=null;c.pause=R.PAUSE;c.side=-c.side;}
  function away(c,y,v){done(c);if(v)c.v=v;const n=y.n,s=unit(cross(Y,n));c.goal=add(add(add(chest(y),n,7.5+1.5*rand()),s,c.side*(3+2*rand())),Y,1.5+1.5*rand());go(c,'leaves');}

  // ---------- a hit ----------
  // d: which way the shot goes; wing: 1 its right one, -1 its left one, 0 its body. at: where, on that wing ([x, y] in the wing's own metres).
  function hurt(c,d,wing,at){
    S.struck++;if(S.turn===c)S.turn=null;const onWall=['clings','crawls','rears','lunges','backs','slides'].includes(c.st);c.line=null;c.eta=9;c.pause=max(c.pause,R.PAUSE*.6);c.lure=null;
    if(wing){c.wing++;c.wound=1;c.torn[wing>0?0:1]=max(c.torn[wing>0?0:1],.42);if(c.holes.length<4)c.holes.push([(at&&at[1]<-.12?2:0)+(wing>0?0:1),at?clamp(at[0],.16,.8):.45,at?clamp(at[1],-.42,.28):.05,.026]);}else c.body--;
    if(c.body<=0){c.dead=true;S.dead++;c.v=add(mul(d,6.5),Y,.8);c.w=mul(unit(add(cross(Y,d),[rand()-.5,rand()-.5,rand()-.5],.8)),7);go(c,'dies',{way:d});c.look=null;return;}
    if(wing&&c.wing>=R.WINGS&&!c.lost){c.lost=wing;c.torn[wing>0?1:0]=max(.5,c.torn[wing>0?1:0]);c.v=add(mul(d,5.5),Y,1.2);c.w=mul(Y,wing*11);c.look=null;tell('torn',c,{side:wing,way:d});c.grab=grab(c);go(c,'falls',{way:d});return;}
    if(onWall){const n=slope(c.p,.3),t=n[1]>.6?[d[0],-.2,d[2]]:add(mul(d,.45),Y,-1),g=unit(sub(t,mul(n,dot(t,n))));/* (down the wall; on a ledge: off it) */c.v=mul(g,R.DOWN);c.knock={y:c.p[1],hit:true};go(c,'slides',{way:d,hit:true});return;}
    const D=R.THROW[wing?1:0]*(.95+.1*rand())/(1-exp(-R.DRAG*(R.TUMBLES+R.CATCHES)));c.v=mul(d,D*R.DRAG);c.w=mul(unit(add(add(cross(Y,d),Y,wing*1.1),[rand()-.5,rand()-.5,rand()-.5],.55)),-R.SPIN*(.9+.35*rand()));c.knock={from:c.p.slice(),drop:0,y:0,thud:false,T:R.TUMBLES};c.look=null;go(c,'thrown',{way:d,wing});
  }
  // Where it will take hold of the rock as it falls with one wing: beside you, rather a little under you, on the side it is on; a wall, no floor and no ceiling; best where you see all of it, its back to you, not on the rim of the rock. null: there is none.
  let you_=null;
  function grab(c){
    const y=you_;if(!y)return null;const n=y.n,s=unit(cross(Y,n)),a=chest(y),on=dot(sub(c.p,a),s)<0?-1:1;let best=null,most=-1e9;
    for(const x of [1.6,2.4,3.4,4.6,5.8,-1.8,-3.4,-4.6,.8])for(const h of [-1.8,-2.6,-3.4,-.6,-4.4,.6,1.8]){const q=add(add(add(a,s,x*on),Y,h),n,5);if(F(...q)<.4)continue;const d=rock(q,mul(n,-1),16);if(d===Infinity)continue;const at=add(q,n,-d),m=slope(at,.3);if(m[1]>.62||m[1]<-.5||!made(at))continue;
      const p=add(at,m,R.SITS*c.size),l=far(p,a);if(l<2.6)continue;const e=unit(cross(Y,m));let see=0,way=0;/* (a ledge between it and you: it could not come) */for(const f of [.25,.5,.75]){const o=add(add(p,sub(a,p),f),n,2.5),w=rock(o,mul(n,-1),9);if(w!==Infinity){const g=slope(add(o,n,-w),.3)[1];if(g>.62||g<-.5)way++;}}for(const [i,j] of [[0,.45],[.7,.2],[-.7,.2]])if(open(y.eye,add(add(at,e,i*c.size),m,j),.05))see++;const k=see*1.6-way*3-abs(l-3.7)*.6-abs(h+2.2)*.2-(x<0?.8:0)-far(p,c.p)*.06+dot(m,unit(sub(y.eye,at)))*4;if(k>most){most=k;best=p;}}
    return best;}
  const spin=(c,dt,slow)=>{const w=len(c.w);if(w>1e-3){const a=mul(c.w,1/w);c.f=unit(R.around(c.f,a,w*dt));const u=R.around(c.u,a,w*dt);c.u=unit(sub(u,mul(c.f,dot(u,c.f))));}c.w=mul(c.w,exp(-dt*slow));};

  // ---------- on the wall ----------
  // Along the rock with the speed v: it keeps SITS m over it, its back out.
  function creep(c,v,dt,f){
    const h=R.SITS*c.size;let n=c.n||slope(c.p,.35);const g=slope(c.p,.35);n=c.n=unit(mix3(n,g,1-exp(-dt*12)));v=sub(v,mul(n,dot(v,n)));c.v=v;c.p=add(c.p,v,dt);for(let i=0;i<2;i++){const e=F(...c.p)-h;c.p=add(c.p,slope(c.p,.2),clamp(-e,-3.5*dt-.004,.25));}
    if(f){const w=sub(f,mul(n,dot(f,n)));if(len(w)>.1)turn(c,unit(w),n,dt*6.5);}else turn(c,c.f,n,dt*8);
  }
  const reach=(c,y)=>R.between(c.p,c.p,add(y.feet,Y,.3),add(y.feet,Y,1.6));

  function step(c,dt,y,him){
    c.t+=dt;c.pause=max(0,c.pause-dt);const d=c.gap=far(c.p,chest(y));
    if(c.st==='off'){if(!c.dead||!o.again||(c.out-=dt)>0||!c.seat)return;/* a new one comes, from far out */whole(c);settle(c);c.p=add(add(c.seat.p,c.seat.n,14),Y,9);c.v=mul(c.seat.n,-3);c.f=mul(c.seat.n,-1);c.u=Y.slice();go(c,'homes');return;}
    if(him.on&&!SAFE.has(c.st)&&['flies','waits','leaves','homes','lured'].includes(c.st))c.v=add(c.v,him.drag||[0,0,0],dt*.25);
    if(c.st==='rests'){
      // What it has heard (hear), or somebody right before it.
      c.heard=c.heard.filter(t=>S.clock-t<R.PICKS_S);if((c.woke||c.pause<=0&&d<R.NEAR*c.hears&&!y.safe)&&awake()<R.AWAKE){c.woke=false;c.run=0;go(c,'wakes');}
    }
    else if(c.st==='wakes'){face(c,y);if(c.t>=R.WAKES){c.v=add(mul(c.seat.n,3.4),Y,1.3);go(c,'lifts');}}
    else if(c.st==='lifts'){
      c.a=[0,3,0];c.v=add(c.v,c.a,dt);move(c,dt);bear(c,c.seat.n,1.05,dt,4,0);face(c,y);if(c.t>=R.LIFTS){c.goal=null;go(c,c.lure?'lured':'flies');}
    }
    else if(c.st==='flies'||c.st==='waits'){
      face(c,y);if(y.safe||enough(c,y)&&c.pause<=0||y.away&&c.t>5){homeward(c);return;}
      // Where it will stop, looked for anew as you move.
      if((c.seek-=dt)<=0||!c.goal){c.seek=.5;const s=stand(c,y);if(s)c.goal=s;else if(!c.goal){c.goal={q:null,p:add(add(chest(y),y.n,7),Y,2)};}}
      const g=c.goal.q?add(chest(y),c.goal.q,c.goal.d):c.goal.p,near=far(c.p,g),e=fly(c,g,dt,{calm:ease(4,.8,near)*.8,at:y.feet,fast:c.st==='waits'?3.4:R.FAST});
      const ready=c.goal.q&&near<.95&&len(c.v)<2.6&&c.pause<=0&&!S.turn&&!busy()&&fair(y,him);
      if(ready&&open(c.p,add(chest(y),c.goal.q,.8),.4)){begin(c,y);go(c,'signs',{s:R.SIGN});}
      else if(c.st==='flies'&&near<1.2)go(c,'waits');else if(c.st==='waits'&&near>4){c.st='flies';c.t=0;}
      if(c.st==='waits'&&c.t>14)homeward(c);
    }
    else if(c.st==='signs'){
      // It stands in the air, its belly to you, wide open.
      const l=c.line,b=unit(sub(chest(y),c.p));face(c,y);watch(c,dt,y);c.eta=R.SIGN-c.t+R.RAM;if(l.held&&y.holds)l.dy+=clamp(y.feet[1]-l.was[1]-l.dy,-R.FOLLOW*dt,R.FOLLOW*dt);
      const back_=ease(R.SIGN-.26,R.SIGN,c.t)*.55;c.a=add(mul(sub(add(l.at,b,-back_),c.p),26),c.v,-8.5);c.v=add(c.v,c.a,dt);move(c,dt);turn(c,unit(add(Y,b,.18)),mul(b,-1),dt*7);
      if(him.on||him.near){c.run--;away(c,y);return;}
      if(c.t>=R.SIGN){const aim=add(l.aim,Y,l.dy);l.from=c.p.slice();l.D=unit(sub(aim,c.p));l.most=max(1.5,far(aim,c.p)-.62);l.gone=0;if(l.off)leave(c,y);go(c,'dives',{D:l.D.slice()});}
    }
    else if(c.st==='dives'){
      const l=c.line,late=l.off;watch(c,dt,y);if(l.off&&!late)leave(c,y);const v=c.t<R.RAM?R.V0+(R.V1-R.V0)*c.t/R.RAM:R.V1,go_=R.way(c.t)-l.gone;l.gone+=go_;c.v=mul(l.D,v);c.a=mul(l.D,(R.V1-R.V0)/R.RAM);const was=c.p;c.p=add(c.p,l.D,go_);c.eta=max(0,(l.most-l.gone)/max(6,v));face(c,y);
      const flare=ease(.16,.03,c.eta);turn(c,unit(add(l.D,Y,.10+.9*flare)),unit(add(Y,l.D,-.9*flare)),dt*(10+8*flare));
      if(l.gone>=l.most){
        const g=R.between(was,add(c.p,l.D,.75),add(y.feet,Y,.35),add(y.feet,Y,1.65));
        if(!l.off&&y.holds&&g<R.HIT){S.hits++;if(S.clock-S.gotAt>R.AGAIN)S.got=0;S.got++;S.gotAt=S.clock;l.face=sub(c.p,y.feet);l.side=rand()<.5?-1:1;tell('hit',c,{n:S.got,D:l.D.slice(),out:y.n});go(c,'beats');return;}
        S.misses++;const r=rock(c.p,l.D,3.2);if(r<3.2){const at=add(c.p,l.D,r),n=slope(at,.3);l.at=at;l.n=n;l.p0=c.p.slice();l.f0=c.f.slice();l.u0=c.u.slice();l.T=max(.04,(r-.15)/9);const up=sub(Y,mul(n,n[1]));l.f=len(up)>.15?unit(up):unit(sub(l.D,mul(n,dot(l.D,n))));go(c,'slaps',{n,on:at});}
        else away(c,y,mul(l.D,6));
      }
    }
    else if(c.st==='beats'){
      // In your face: it stays there however you hang, beats, and pushes itself off.
      const l=c.line,k=ease(0,.12,c.t),D=l.D,at=add(add(add(y.feet,Y,1.52),D,-.86-.10*sin(c.t*30)),cross(D,Y),.10*sin(c.t*19)*l.side),p=mix3(add(y.feet,l.face),at,k);c.v=mul(sub(p,c.p),1/max(dt,1e-3));if(len(c.v)>14)c.v=mul(unit(c.v),14);c.p=add(c.p,c.v,dt);turn(c,unit(add(Y,D,.35)),unit(add(mul(D,-1),Y,.3)),dt*14);face(c,y);
      if(c.t>=R.BEATS)away(c,y,add(add(mul(D,-5.2),Y,1.6),cross(D,Y),1.4*l.side));
    }
    else if(c.st==='slaps'){
      // It has missed: it strikes the wall where you hung, and hangs there for a moment, wings open.
      const l=c.line,k=clamp(c.t/l.T),h=R.SITS*c.size,p=add(l.at,l.n,h);if(k<1){c.p=mix3(l.p0,p,k);c.v=mul(sub(p,l.p0),1/l.T);}else{if(!l.thud){l.thud=true;tell('thuds',c,{at:l.at,n:l.n,k:.8});}c.v=[0,0,0];c.p=add(p,l.n,.05*exp(-(c.t-l.T)*9)*abs(sin((c.t-l.T)*26)));}turn(c,l.f,l.n,dt*16);c.a=[0,0,0];face(c,y);
      if(c.t>=l.T+R.SLAPS)away(c,y,add(mul(l.n,4.2),Y,1.4));
    }
    else if(c.st==='leaves'){
      face(c,y);const e=fly(c,c.goal,dt,{at:y.feet});if(c.t>1.5&&(e<2.2||c.t>3.2)){c.goal=null;if(enough(c,y)||y.safe)homeward(c);else go(c,'flies');}
    }
    else if(c.st==='homes'){
      const s=c.seat,g=add(add(s.p,s.n,1.0),s.f,-.25),e=fly(c,g,dt,{calm:ease(5,.6,far(c.p,g)),at:sub(s.p,mul(s.n,3)),room:mix(R.ROOM,.45,ease(4,2,far(c.p,g)))});c.look=null;if(e<.45&&len(c.v)<2.6||c.t>16){c.line={p:c.p.slice(),f:c.f.slice(),u:c.u.slice()};go(c,'lands');}
    }
    else if(c.st==='lands'){
      const s=c.seat,l=c.line,k=ease(0,.55,c.t);c.p=mix3(l.p,s.p,k);c.v=mul(sub(s.p,l.p),k<1?1.2:0);turn(c,s.f,s.n,dt*8);if(c.t>1.15){settle(c);c.pause=3;tell('rests',c);whole(c);c.body=R.BODY;}
    }
    else if(c.st==='lured'){
      // Round the bell, or the light: it forgets you.
      const l=c.lure;if(l&&l.fire&&y.safe)l.left=3;if(!l||(l.left-=dt)<=0){c.lure=null;c.pause=1.5;if(d<16&&!y.safe)go(c,'flies');else homeward(c);return;}const all=list.filter(o=>o.st==='lured'),w=S.clock*1.9+all.indexOf(c)*2*PI/all.length/* (two: one on each side of it) */,r=mix(...R.LURED,.5+.5*sin(S.clock*1.3)),n=F(...l.at)<9?slope(l.at,.4):[0,0,1],s=unit(cross(Y,n)),g=add(add(add(l.at,n,2+sin(w)),s,cos(w)*r),Y,.55*sin(w*1.7)+.2);fly(c,g,dt,{calm:.45,at:l.at,fast:R.FAST*.95});c.look=l.at;
    }
    else if(c.st==='thrown'){
      const q=c.knock;q.T-=dt;spin(c,dt,1.5);const hard=q.drop>0;c.a=[0,hard?-15:-4.2,0];c.v=add(mul(c.v,exp(-dt*(hard?1.2:R.DRAG))),c.a,dt);const v0=len(c.v),h=move(c,dt,.40);
      if(h&&h.v>1.6&&!q.thud){q.thud=true;q.drop=R.DROP;q.y=c.p[1];q.T=.95;c.v=add(mul(c.v,.35),h.n,1.0);c.w=mul(c.w,.6);tell('thuds',c,{at:add(c.p,h.n,-.38),n:h.n,k:min(1.2,h.v/7)});}
      if(hard&&q.y-c.p[1]>=q.drop){q.drop=0;q.T=min(q.T,.05);c.v[1]*=.5;}
      if(q.T<=0)go(c,'catches');
    }
    else if(c.st==='catches'){
      // It has the air again: three, four hard beats.
      c.a=[0,(1.2-c.v[1])*7,0];c.v=add(mul(c.v,exp(-dt*3)),c.a,dt);move(c,dt,.45);const b=unit([y.feet[0]-c.p[0],0,y.feet[2]-c.p[2]]);bear(c,b,1.1,dt,11,0);if(c.t>=R.CATCHES){const p=c.pause;away(c,y);c.pause=max(p,1.3);}
    }
    // ---------- without a wing ----------
    else if(c.st==='falls'){
      // It turns about its one wing, and is drawn to the rock.
      c.w=add(mul(c.w,exp(-dt*.7)),Y,c.lost*4*dt);spin(c,dt,.1);
      // (It beats what it has left towards the rock: FALL s, and it is there.)
      if(c.grab){const s=max(.22,R.FALL-c.t),k=ease(0,.25,c.t);let a=mul(sub(sub(c.grab,c.p),mul(c.v,s)),2/(s*s));const l=len(a);if(l>46)a=mul(a,46/l);c.a=add(mul([0,-8.5,0],1-k),a,k);if(c.t>R.FALL+1.2)c.grab=null;}else{const n=slope(c.p,.6);c.a=add([0,-8.5,0],unit([n[0],n[1]*.2,n[2]]),F(...c.p)<16?-R.WALL:0);}
      c.v=add(c.grab?c.v:mul(c.v,exp(-dt*1.15)),c.a,dt);const h=move(c,dt,.20);
      if(h){tell('thuds',c,{at:add(c.p,h.n,-.18),n:h.n,k:1});c.n=h.n;c.v=sub(c.v,mul(h.n,dot(c.v,h.n)));c.v[1]=min(c.v[1],-2);c.knock={y:c.p[1],hit:false};c.w=[0,0,0];go(c,'slides',{n:h.n});}else if(c.t>6){c.dead=true;go(c,'dies',{lost:true});}
    }
    else if(c.st==='slides'){
      // Down the wall, its hooks tear over the stone until they hold.
      const q=c.knock,v=len(c.v),n=c.n||slope(c.p,.3),flat=n[1]>.72;let w=mul(c.v,exp(-dt*(q.hit?1.75:2.6)));w=add(w,[0,-1,0],dt*3.2);if(flat)w=mul(w,exp(-dt*(q.hit?1.2:8)));creep(c,w,dt,add(mul(c.f,1),Y,.4));c.a=[0,-4,0];
      if(c.t>(q.hit?.95:.55)&&(v<2.6||c.t>1.3)||flat&&v<.6){tell('grips',c,{n});c.v=[0,0,0];go(c,'clings');}
    }
    else if(c.st==='clings'){creep(c,[0,0,0],dt,mix3(c.f,unit(add(sub(chest(y),c.p),Y,.01)),.4));face(c,y);c.a=[0,0,0];if(c.t<R.CLINGS&&!c.close||c.pause>.4&&!c.close||y.safe||him.on||d>=c.roams)return;const r=reach(c,y);/* (at arm's length it waits there until it may) */if(r>=R.REACH){c.close=false;c.best=99;c.slow=0;go(c,'crawls');}else if(c.pause<=0&&!S.turn&&!busy()&&fair(y,him,R.SIGN+R.LUNGE+R.AFTER)){c.close=false;begin(c,y);go(c,'rears',{s:R.SIGN});}else c.close=true;}
    else if(c.st==='crawls'){
      face(c,y);const to=sub(add(y.feet,Y,.75),c.p),r=reach(c,y);if(y.safe||d>c.roams){go(c,'clings');return;}
      const T=c.t%(R.BURST+R.STOPS),run=him.on?0:T<R.BURST?ease(0,.12,T)*ease(R.BURST+.05,R.BURST-.12,T):0;
      // (No nearer for a while: something is in its way: it tries round it, one side, then the other.)
      if(r<c.best-.12){c.best=r;c.slow=0;}else if((c.slow+=dt*run)>1.3){c.slow=0;c.best=r+.5;c.round=c.round>0?0:.95;c.side=-c.side;}if(c.round>0)c.round-=dt;
      const n=c.n||slope(c.p,.35);/* (on a floor under you: first to the wall you hang on, then up it) */const by=add(to,y.n,-ease(.4,.75,n[1])*max(0,to[1]-.4)*1.5);let g=sub(by,mul(n,dot(by,n)));if(len(g)<.05)g=c.f;g=unit(g);if(c.round>0)g=unit(add(mul(g,.25),cross(n,g),c.side));
      creep(c,mul(g,R.CRAWL*run),dt,g);c.a=[0,0,0];
      if(r<R.REACH-.2){c.v=[0,0,0];c.close=true;go(c,'clings');}
    }
    else if(c.st==='rears'){
      const l=c.line;watch(c,dt,y);face(c,y);creep(c,[0,0,0],dt,sub(chest(y),c.p));c.eta=R.SIGN+R.LUNGE-c.t;const n=c.n,b=unit(sub(chest(y),c.p));turn(c,unit(add(c.f,n,.10+.05*sin(c.t*40))),unit(add(n,b,-.35)),dt*5);if(him.on||him.near){c.line=null;S.turn=null;go(c,'clings');return;}
      if(c.t>=R.SIGN){l.from=c.p.slice();l.to=add(add(l.was,Y,1.25),y.n,.28);go(c,'lunges');}
    }
    else if(c.st==='lunges'){
      const l=c.line,k=clamp(c.t/R.LUNGE);watch(c,dt,y);face(c,y);c.eta=R.LUNGE-c.t;const D=sub(l.to,l.from),m=min(1,1.9/(len(D)||1));c.p=add(add(l.from,D,k*m),c.n,.30*sin(k*PI));c.v=mul(D,m/R.LUNGE);{const f=F(...c.p);if(f<R.SITS*.8)c.p=add(c.p,slope(c.p,.2),R.SITS*.8-f);}turn(c,unit(D),c.n,dt*9);
      if(k>=1){const g=R.between(c.p,c.p,add(y.feet,Y,.4),add(y.feet,Y,1.7));if(!l.off&&y.holds&&g<.85){S.hits++;if(S.clock-S.gotAt>R.AGAIN)S.got=0;S.got++;S.gotAt=S.clock;tell('hit',c,{n:S.got,D:unit(D),out:y.n,wall:true});}else S.misses++;done(c);c.line=null;c.back=unit(sub(c.p,chest(y)));go(c,'backs');}
    }
    else if(c.st==='backs'){const n=c.n||slope(c.p,.3),g=sub(add(c.back,Y,-.5),mul(n,dot(add(c.back,Y,-.5),n)));creep(c,mul(unit(g),1.7*ease(R.BACKS,R.BACKS*.5,c.t)),dt,sub(chest(y),c.p));face(c,y);if(c.t>=R.BACKS){c.best=99;c.slow=0;go(c,'crawls');}}
    else if(c.st==='dies'){
      c.a=[0,-9.2,0];c.v=add(mul(c.v,exp(-dt*.75)),c.a,dt);spin(c,dt,.12);const h=move(c,dt,.24);if(h){if(h.v>1.4)tell('thuds',c,{at:add(c.p,h.n,-.22),n:h.n,k:min(1,h.v/8)});c.v=add(mul(c.v,.7),h.n,h.n[1]>.8&&h.v<2?0:.8+.25*h.v);c.w=mul(c.w,.8);if(h.n[1]>.8&&h.v<1.2)c.w=mul(c.w,.5);}
      if(c.t>9||y.feet[1]-c.p[1]>90){c.st='off';c.out=o.again||0;tell('gone',c);}
    }
  }
  // (You sit by a fire, at night: it goes round that, as moths do, as long as you are there; else home.)
  function homeward(c){if(S.turn===c)S.turn=null;c.goal=null;c.line=null;const y=you_;if(y&&y.safe&&y.fire&&!c.lost&&far(y.fire,c.p)<c.roams){c.lure={at:y.fire.slice(),left:3,fire:true};go(c,'lured');}else go(c,'homes');}

  // ---------- what it hears ----------
  // What YOU do brings it to you; a bell, or a light, brings it there (noise.js).
  function hear(e){
    for(const c of list){if(c.st==='off'||c.dead||c.lost)continue;const near=far(e.at,c.p),loud=e.loud*c.hears;if(near>loud)continue;
      if(e.kind==='bell'||e.kind==='light'){if(ATTACK.has(c.st)||c.st==='thrown'||c.st==='catches'||c.st==='dies')continue;c.lure={at:e.at.slice(),left:(e.stays||R.STAYS)+near/R.FAST};tell('lured',c);if(c.st==='rests'){c.woke=true;}else if(['flies','waits','leaves','homes'].includes(c.st))go(c,'lured');continue;}
      if(!e.yours||c.st!=='rests')continue;if(e.loud>12)c.woke=true;else{c.heard.push(S.clock);if(c.heard.filter(t=>S.clock-t<R.PICKS_S).length>=R.PICKS)c.woke=true;}}
  }

  // ---------- struck ----------
  // The nearest of them along a ray (unit d): {dist, foe, at, out, wing: 1 right, -1 left, 0 body, on: [x, y] on that wing, shut: it rests: all rings off}, or null.
  function rayHit(a,d){
    let b=null;for(const c of list){if(c.st==='off')continue;/* (on the wall it is told GRAZE m nearer: the rock's round edge just before it does not save it) */const onWall=['clings','crawls','rears','lunges','backs','slides'].includes(c.st),nearer=onWall?R.GRAZE:0,x=cross(c.f,c.u),z=c.size,put=(m,h,wing,shut=false)=>{const at=add(add(add(c.p,x,m[0]*z),c.f,m[1]*z),c.u,m[2]*z),t=R.egg(a,d,at,x,c.f,c.u,mul(h,z));if(t===Infinity)return false;const p=add(a,d,t),q=add(a,d,t+.3*z*(wing?1:0)),w=sub(q,c.p);if(!b||t-nearer<b.dist||b.foe===c)b={dist:max(0,t-nearer),foe:c,at:p,out:unit(sub(p,at)),wing,shut,on:wing?[abs(dot(w,x))/z-.10,dot(w,c.f)/z-.05]:null};return true;};
      if(SAFE.has(c.st)){put(...R.SHUT,0,true);continue;}
      // (The body before the wings, whichever comes first: who aims at its middle means that.)
      let hit=false;for(const [m,h] of R.EGGS)hit=put(m,h,0)||hit;if(hit||c.dead)continue;
      for(const s of [1,-1])if(c.lost!==s){const [m,h]=R.WING;if(onWall)put([m[0]*.45*s,-.35,.06],[.24,.55,.14],c.lost?0:s);else put([m[0]*s,m[1],m[2]],h,s);}
    }
    return b;
  }
  // how: 'pick' or 'gun'; d: which way it is struck. -> 'off' it rings off, 'hit', 'torn' (a wing is off), 'dead'.
  function strike(h,how,d){
    const c=h.foe;if(c.st==='dies')return 'off';if(SAFE.has(c.st)){tell('clang',c,{how,at:h.at||c.p,n:h.out||c.u,d});if(c.st==='rests')c.woke=true;return 'off';}
    const lost=c.lost;tell('struck',c,{how,at:h.at||c.p,d,wing:h.wing});hurt(c,unit(d),c.lost?0:h.wing,h.on);return c.dead?'dead':c.lost&&!lost?'torn':'hit';
  }
  function update(dt,y,him){
    you_=y;    S.clock+=dt;S.rest=max(0,S.rest-dt);if(him.rest)S.rest=max(S.rest,.3);
    if((S.look-=dt)<=0){S.look=.3;for(const c of list)if(!c.seat&&!c.none&&made(c.spot.at)){if(seat(c)){whole(c);settle(c);}else c.none=true;}}
    const n=max(1,Math.ceil(dt/.0125)),h=dt/n;for(let i=0;i<n;i++)for(const c of list)step(c,h,y,him);
  }
  const strikes=()=>list.some(c=>ATTACK.has(c.st)),awake=()=>list.filter(c=>c.st!=='off'&&c.st!=='rests').length,wake=c=>{if(c.st==='rests'){c.pause=0;c.woke=true;}};
  return {list,events,stats:S,update,home,hear,rayHit,strike,strikes,awake,wake,stand,open,slope,rock,chest,seat,SAFE,ATTACK};
}

// ---------- in the game (browser) ----------
function mothPlay(scene,p,fight,level,list,o,room){
  const R=mothRules,{sin,cos,min,max,hypot,exp,PI,random}=Math,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  // (m: a Matrix4's elements: a place, a way, told in another frame.)
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  // ---------- one herd for each wall. H.to: your frame -> his part's metres, H.fro: back. (On the small leg both are the same: there it is he who stands still.) ----------
  const all=new Map(),wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];for(const e of list){const q=wall(e);if(!all.has(q))all.set(q,[]);all.get(q).push(e);}
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]);
  const perils=level.perils=level.perils||[],others=()=>perils.some(q=>q.who!=='moth'&&q.on())||!!room.herds&&room.herds.some(h=>h.busy&&h.busy()>0)||!!room.cover&&!!room.cover.onYou&&room.cover.onYou()>0;
  const herds=[...all].map(([q,es])=>{
    const n=q&&body?body.part(q.part):null,H={q,n,own:null,to:I,fro:I,on:n===null},wide=n!==null?giantSkin.wide(0):0;
    const F=n===null?level.F:(x,y,z)=>H.own?near.own(H.own,x,y,z):giantSkin.FAR,cube=(x,y,z)=>[x,y,z].map(v=>Math.floor(v/wide));
    const made=n===null?()=>true:([x,y,z])=>{const l=[];for(const a of [-3,0,3])for(const b of [-3,0,3])for(const c of [-3,3])l.push(cube(x+a,y+b,z+c));return near.made({part:n,cubes:l});};
    Object.assign(H,mothHerd({F,made,busy:others,again:o.again||0,spots:es.map(e=>({...R.clean(e),at:place(q,e.u,e.v),out:outward(q,e.u,e.v)}))}));
    H.F=F;H.look=typeof mothLook!=='undefined'?mothLook(scene,level,H,{hear:(e,c,at)=>drawn(H,e,c,at)}):null;return H;
  });
  perils.push({who:'moth',on:()=>herds.some(H=>H.strikes())});
  function turn(H){if(H.n===null)return true;const q=near.parts.get(H.n);H.own=q||null;H.on=!!(q&&q.e);if(H.on){H.to=q.at.elements;H.fro=q.back.elements;}return H.on;}
  // ---------- what it hears (noise.js) ----------
  if(typeof giantNoise!=='undefined')giantNoise.on(e=>{for(const H of herds)if(turn(H))H.hear({...e,at:spot(H.to,e.at)});});
  // ---------- the pickaxe, the handgun ----------
  const other=level.foes;
  level.foes={
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const H of herds)if(H.on){const h=H.rayHit(spot(H.to,a),way(H.to,d));if(h&&(!b||h.dist<b.dist))b={...h,herd:H,moth:true};}return b;},
    shoot(h,how){if(!h.moth)return other.shoot(h,how);const d=[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)],end=h.herd.strike(h,how==='pick'?'pick':'gun',way(h.herd.to,d));if(end==='off'){fight.state.hit=0;tell(4,2);}/* (no mark of a hit: it has done nothing) */return end==='dead'||end==='torn';}};
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=[0,0,0,0,0,0];let hint=-1,left=0;
  level.hints.splice(own,0,'Wings wide open: now it dives! Shoot, <kbd>F</kbd>, or move aside: <kbd>A</kbd> <kbd>D</kbd>','It tore a pick loose. Strike again: the next time you fall','One wing is off: it climbs up to you','Quick click: catch the wall','Nothing harms it while it rests','It rears up: shoot it, <kbd>F</kbd>, or get away from there');
  const tell=(i,s)=>{if(hint===i&&left>0){left=max(left,s);return;}if(told[i]++<TAUGHT){hint=i;left=s;}};level.part=q=>left>0?own+hint:part(q);level.urgent=()=>left>0||!!urgent&&urgent();
  // ---------- each step ----------
  // rest: s since you were thrown or fell; pull: the air behind you, that draws you back to the wall; held: s you have had a hold.
  const him={on:false,near:false,until:Infinity,still:9,rest:false,drag:[0,0,0]},pull={t:0,s:0,n:[0,0,0]},kick={k:0,x:0,z:0};let rest=0,fell=false,held=0,puts=near?near.S.puts||0:0,anew=false,thrown=body?body.jolts.thrown:0,clock=0;
  if(level.moves){const on=level.moves.on;level.moves.on=(e,d)=>{if(e==='swept')fell=true;return on(e,d);};}
  if(body)body.moves.push(m=>{pull.n=way(m,pull.n);});
  function giant(dt){
    const M=body?body.jolts.M:room.course.M,t=M.S.t,on=M.S.moves.some(q=>q.t0<=t);him.on=on;him.near=!on&&!!M.tell();him.still=on?0:him.still+dt;him.drag=M.S.air||M.S.drag;
    const next=M.jolts().filter(j=>j.wait>0).reduce((a,j)=>min(a,j.wait),Infinity);him.until=min(next,body?(body.S.here<0||body.S.walk.rate<=0||body.S.calm?Infinity:body.jolts.until()):room.course.due??Infinity);
  }
  function fair(dt){
    const m=C().mode,air=m==='free'&&!p.ground;if(body&&body.jolts.thrown!==thrown){thrown=body.jolts.thrown;fell=true;}if(air&&p.vy<-R.FELL||m==='save'||m==='scrape')fell=true;
    if(fell){rest=R.REST;if(!air&&m!=='save'&&m!=='scrape')fell=false;}else rest=max(0,rest-dt);him.rest=rest>0||fell;
  }
  // A fire that burns in the camp you are in, by his night (veteran.js: the camps he has lit): over it.
  function fire(H,at){const n=level.world&&level.world.world.night,V=room.veteran;if(!n||n.k<.5||!V||!V.met||!H.q||!H.q.camps)return null;let b=null,m=9;for(const i of V.met){const c=H.q.camps[i];if(!c)continue;const q=place(H.q,c.u,c.v),l=hypot(q[0]-at[0],q[1]-at[1],q[2]-at[2]);if(l<m){m=l;b=q;}}return b&&[b[0],b[1]+2.2,b[2]];}
  const none=new Set(),keys=()=>typeof game!=='undefined'&&game&&game.keys||none;
  const you={};function climber(H){
    const s=C(),l=s.hands.filter(h=>h.st==='stuck'),rope=!!(room.sticks&&room.sticks.swinging),glides=!!(room.chute&&room.chute.open),holds=!rope&&!glides&&(s.mode==='hang'||s.mode==='free'&&!!p.ground);
    let n=s.n||l[0]&&l[0].n;if(!n){const g=level.normal(p.x,p.y+1.1,p.z,.4),k=hypot(g[0],g[2])||1;n={x:g[0]/k,z:g[2]/k};}
    const at=spot(H.to,[p.x,p.y,p.z]);let safe=false;if(H.q&&H.q.camps||level.safeAt)safe=level.safeAt?level.safeAt(p):(([u,v])=>H.q.camps.some(c=>hypot(u-c.u,v-c.v-1)<5.5))(journeyRock.at(H.q).uv(...at));
    return Object.assign(you,{feet:at,eye:spot(H.to,[p.x,p.y+(p.eye||1.68),p.z]),look:way(H.to,[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)]),n:way(H.to,[n.x,0,n.z]),holds,held,aside:keys().has('KeyA')!==keys().has('KeyD'),weak:s.mode==='hang'&&s.stam<R.WEAK,safe,fire:safe?fire(H,at):null,away:rope||glides});
  }
  // In your face: the first time one pick is torn loose; the second time, or if you hang by one alone, you fall.
  function hit(H,e){
    const s=C(),l=s.hands.filter(h=>h.st==='stuck'),D=way(H.fro,e.D),n=way(H.fro,e.out);kick.k=1;kick.x=D[0];kick.z=D[2];if(room.shake)room.shake.k=max(room.shake.k,2.2);left=0;
    if(e.n<2&&!(s.mode==='hang'&&l.length<2)){
      if(s.mode==='hang'){const h=l.find(h=>!h.deep)||l[random()<.5?0:1],at={...h.at},m={...h.n},fx=room.chips||room.fx;climb.loosen(q=>q===h);h.cool=max(h.cool||0,.3);if(fx){fx.chips(at,m,14,{speed:2.4});fx.dust(at,m,4);}say('climbOut');tell(1,2.4);}
      return;}
    H.stats.got=0;const k=D[0]*n[0]+D[2]*n[2],[a,b,c]=p.ground&&s.mode==='free'?[1.6,1.2,1.4]:R.THROWN;climb.fling({x:(D[0]-n[0]*k)*a+n[0]*b,y:c,z:(D[2]-n[2]*k)*a+n[2]*b});p.jumpWait=0;for(const h of C().hands)h.cool=0;pull.t=R.DRAWS;pull.s=0;pull.n=n;fell=true;tell(3,1.6);
  }
  function update(dt){
    room.update(dt);clock+=dt;left=max(0,left-dt);
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;for(const H of herds)H.home(anew);anew=false;rest=R.REST;fell=false;held=0;}else if(!near&&anew){anew=false;for(const H of herds)H.home(true);}
    warmed();if(body&&body.S.wait)return;giant(dt);fair(dt);{const s=C();held=s.mode==='hang'||s.mode==='free'&&p.ground?held+dt:0;}
    for(const H of herds){if(!turn(H))continue;const y=climber(H);H.update(dt,y,him);
      for(const e of H.events.splice(0)){
        const at=spot(H.fro,e.at);
        if(e.type==='hit')hit(H,e);else if(e.type==='signs'||e.type==='rears'){left=0;tell(e.type==='signs'?0:5,R.SIGN+.5);}else if(e.type==='torn')tell(2,2.6);else if(e.type==='struck'&&(hint===0||hint===5))left=0;
        if(e.type==='thuds'&&room.shake)room.shake.k=max(room.shake.k,1.2*e.k/(1+.3*hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z)));
        if(H.look)H.look.on(e);hear(e.type,at);}
    }
  }
  // ---------- heard: from its side, less far off ----------
  let warm=.6;function warmed(){if(warm>clock||typeof mothSound==='undefined')return;warm=mothSound.warm()?clock+.1:Infinity;}
  const loud=at=>1/(1+(hypot(at[0]-p.x,at[1]-p.y-1.4,at[2]-p.z)/8)**2),side=at=>{const x=at[0]-p.x,z=at[2]-p.z,l=hypot(x,at[1]-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};
  function hear(type,at,k=1,pitch=1){if(typeof mothSound==='undefined')return;const S=mothSound,q=S.WHEN[type];if(!q)return;const [what,v]=q;say('part',S.next(what),{v:k*v*(S.FAR[what]?max(loud(at),S.FAR[what]):loud(at)),pan:side(at),rate:S.RATE,pitch});}
  // What is heard of it as it is drawn: each beat of its wings, exactly then; its claws.
  function drawn(H,e,c,at){const w=spot(H.fro,at);if(e.type==='beat'){const face=c.st==='beats';hear(face?'flap':'beat',w,face?1:min(1.3,.35+.75*e.k),1+.03*(e.hz-5.5));if(face&&room.shake)room.shake.k=max(room.shake.k,1.1);}else if(e.type==='shiver'){if(c.st!=='signs'&&c.st!=='rears')hear('shiver',w,min(1,e.k*4));}else if(e.type==='foot')hear('foot',w,c.st==='crawls'?1:.6);}
  function key(code){if(code==='Minus')anew=true;return room.key(code);}
  // The air behind you draws you back.
  const air=new THREE.Ray();
  function drag(dt){if(room.drag)room.drag(dt);if(!(pull.t>0))return;pull.t-=dt;pull.s+=dt;if(p.ground||climb.active){pull.t=0;return;}const g=level.normal(p.x,p.y+1.1,p.z,.4),l=hypot(g[0],g[2]);if(l>.2)pull.n=[g[0]/l,0,g[2]/l];air.origin.set(p.x,p.y+1.4,p.z);air.direction.set(-pull.n[0],0,-pull.n[2]);[p.vx,p.vy,p.vz]=R.tow([p.vx,p.vy,p.vz],pull.n,level.rayDistance(air),pull.s,dt);}
  let then=performance.now();
  return Object.assign(Object.create(room),{moths:{herds,him,you,pull,get rest(){return rest;},get told(){return told;}},update,key,drag,
    view(camera){
      room.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;
      if(kick.k>.004){kick.k*=exp(-dt*4.5);const k=kick.k,t=clock*38;camera.rotation.z+=.10*k*cos(t*.55)*(kick.x*cos(p.yaw)-kick.z*sin(p.yaw)>0?-1:1);camera.rotation.x+=.06*k*sin(t*.8);}
      for(const H of herds){const on=turn(H);if(H.look)H.look.view(camera,dt,on,clock);}
    }});
}
// To try it on the great giant (?level=veteran&moth=1, or 2): over the first camp.
function moth(level,list,o={}){const demo=level.demo;level.demo=(scene,p,fight)=>mothPlay(scene,p,fight,level,list,o,demo(scene,p,fight));return level;}
moth.try=(level,n,id,at=[[2,13],[-5,24]])=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],c=q.camps[0];return moth(level,at.slice(0,n).map(([du,dv])=>({u:c.u+du,v:c.v+dv,wall:q.id})));};
if(typeof module!=='undefined')module.exports={mothRules,mothHerd,moth};
