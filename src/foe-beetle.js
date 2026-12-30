'use strict';
// THE SHIELD BEETLE: shut, it is one more scale of his armour. The scale springs open, and it comes straight at you, in one curve, and rams: move aside, it sticks in the rock: one shot into its soft end, and it bursts. (The owner: it attacks immediately; only as it sticks can it be killed, else it is bulletproof; shot there it explodes.)
// beetleRules: when it does what, whom it can hit, how it is stopped; beetleHerd: the beetles on one of his parts, told in that part's metres (both pure, Node-tested).
// beetle(level, list, o): hangs them into a level, before its play begins (as giantFoes, veteran-foes.js). One global. Its limbs: foe-beetle-moves.js (pure, led by these rules: flesh()); how it looks and sounds: foe-beetle-look.js, foe-beetle-sound.js; its test room: foe-beetle-room.js.
//   list: {u, v} in the wall's own numbers (aside, up); wall: its id, if it is not the first one; scales: so many real ones round it (0: it lies among his plates); tilt: rad, + its lower end to the right.
//   o.place(q, u, v) -> [x, y, z] in his part's metres near the face, o.out(q, u, v) -> its way out: for a wall that journey-rock.js does not know; o.again: s after which a new one comes for one that is beaten (0: never); o.taught: how often each hint is said (3).
const beetleRules=(()=>{
  const {min,max,hypot,abs,sin,cos,PI}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  // TIP: from its middle to the points of its jaws; IN: so deep they go into the rock; SITS: so high its middle lies over the rock as it sits there: from its form (m).
  const J=beetleForms.bomb.J,TIP=J.tip[1],IN=J.sink,SITS=-J.floor;
  // WAKE: it opens as soon as you are so near its place, and it can see you; LEASH: so far from its place it lets you go; and who has been so far off finds it rested (m).
  const WAKE=9.5,LEASH=17;
  // OPENS: s from the scale's spring until it is off the wall. Then FLIES: s of its one curve to where its ram begins, at least and at most, at PACE m/s on the whole; COMES: the same as it comes again. It never stands in the air.
  // THE WARNING is the scale, the light, and the wings that come nearer and go up: from the spring to the blow it is 1.4 to 2 s.
  const OPENS=.45,FLIES=[.45,1.05],COMES=[.7,1.5],PACE=9.5,OFF=3,BRISK=4.2,SHOWN=.7;
  // RAM: s of the straight, from V0 to V1 m/s: RUN m.
  const RAM=.5,V0=7,V1=15.4,RUN=(V0+V1)/2*RAM,way=t=>t<RAM?V0*t+(V1-V0)/RAM*t*t/2:RUN+V1*(t-RAM);
  // From where: so far round from straight before the wall (degrees), and so high over you. Never flatter: whoever moves aside by his arms alone (1.1 m) has to get out of its way.
  const ROUND=[8,18,28,40],HIGH=[10,24,38];
  // It goes for the place where you hung as it opened: aside it does not follow you, up or down as far as one climbs (FOLLOW, m/s), until its ram begins. RUNS: so many rams, then it goes home and sleeps.
  const FOLLOW=1.6,RUNS=3;
  // HIT: so near your middle the line of its plough has to go by (m); you: from KNEE over your feet to HEAD (m). LATE: whoever has let go or jumped so many s before the blow, or later, is out of its reach.
  const LATE=.8,HIT=.48,KNEE=.35,HEAD=1.62;
  // AWAY: who has got so far from where he hung as it opened, aside, has got away, whatever the rock did with him on the way (round a corner he comes out towards it): then its line leaves him CLEAR m (at most a few degrees). Only who goes back into it is hit (GRAZE). So has who has pushed aside for TRIED s since it opened and hangs at the end of his arm, where he comes no further: he has done what he could.
  const AWAY=.6,CLEAR=.95,GRAZE=.2,TRIED=.25;
  // Never while he moves, nor so shortly before that you could not get your hold again: AFTER s must be left once it has struck; STILL: s he has to stand; REST: s after you were thrown or have fallen (then too).
  const AFTER=1.2,STILL=.5,REST=2,FELL=6,HELD=.6,LASTS=OPENS+FLIES[1]+RAM+AFTER;
  // It has struck: THROWN: how you go: along its way, off the wall, up (m/s); DRAW: the air behind it draws you back to the wall (m/s2) for DRAWS s, to NEAR m of it, at most at IN_ m/s, and does not let you fall faster than SINK m/s meanwhile: so you can catch it wherever the rock is, also where it slopes away under you. (There is no parachute any more: who does not catch it falls to where he last rested.)
  const THROWN=[4.2,2.3,1.4],DRAW=17,DRAWS=1.7,NEAR=.74,IN_=5,SINK=5.4;
  // WEAK: who hangs there with less strength (of 100) than this could not catch the wall again (it costs up to 26): it waits.
  const WEAK=35;
  // v: how one flies, n: the wall's way out, d: how far off it is, t: s since the blow. -> v
  function tow(v,n,d,t,dt){
    if(t<.08)return v;const now=v[0]*n[0]+v[2]*n[2],want=-min(IN_,max(0,(min(d,3)-NEAR)*3.8)),next=now>want?max(want,now-DRAW*dt):min(want,now+DRAW*dt),k=Math.exp(-1.1*dt);
    return [(v[0]-n[0]*now)*k+n[0]*next,max(-SINK,v[1]),(v[2]-n[2]*now)*k+n[2]*next];
  }
  // It has missed: it sticks for STUCK s, and its soft end stands out of the rings: ONE shot into that kills it. So long that one may see it, draw (.2 s), aim and shoot with a calm hand, by one pick, too, .5 s late; and miss once and load anew (1.5 s: climb.js, GUN). All else of it, and all of it at any other time, is iron and horn: a shot rings off; the pickaxe always does.
  const STUCK=6,FREES=.5,REELS=.5,BACK=6,TEAR=.42,LANDS=1,HOMES=[.8,2.2],SLOW=7,OVER=.18;
  // Hit there, it SWELLS for so many s, light in all its seams; then it BURSTS: whoever hangs within BLAST m of its end and has no firm hold is thrown off (PUSH: aside, off the wall, up, m/s; no wound); another beetle within CHAIN m goes off, too. SHARDS: pieces of its shell that fly and stick in the rock.
  const SWELLS=.25,BLAST=2.5,CHAIN=4,PUSH=[3.4,2.1,1.6],SHARDS=14;
  // HITS: s it stays on the wall after it has struck you, at least.
  // What one sees is what one hits: its shell, head, back: the very triangles that are drawn, where its limbs have them now (HARD: these bones; legs and feelers stop no bullet). SOFT: its hot hind body, all of it that stands out behind the shells: eggs on their bones: [bone, middle, half axes], a hand's breadth larger than they are drawn. HEART: the middle of its soft end.
  const HITS=1.2,F_=beetleForms,HARD=[F_.TRUNK,F_.PRO,F_.HEAD,F_.JAW,F_.JAW+1,F_.CASE,F_.CASE+1,F_.RING],SOFT=[[F_.RING+1,[0,-.12,-.04],[.54,.17,.41]],[F_.RING+2,[0,-.11,-.04],[.52,.17,.40]],[F_.RING+3,[0,-.09,-.03],[.47,.16,.36]],[F_.END,[0,-.10,0],[.40,.19,.35]]],HEART=[0,-.08,0];
  // The triangles of its hard parts, by bone, in that bone's frame: {lo, hi: their box, T: nine numbers each}. (Made once.)
  let made=null;const hard=()=>{if(made)return made;const b=F_.bomb.body(),l=HARD.map(()=>({lo:[9,9,9],hi:[-9,-9,-9],T:[]}));for(let i=0;i<b.I.length;i+=3){const k=HARD.indexOf(b.B[b.I[i]]);if(k<0)continue;for(let j=0;j<3;j++)for(let a=0;a<3;a++){const v=b.P[b.I[i+j]*3+a],q=l[k];q.T.push(v);q.lo[a]=min(q.lo[a],v);q.hi[a]=max(q.hi[a],v);}}return made=l.map((q,i)=>({...q,bone:HARD[i],T:new Float32Array(q.T)}));};
  // A ray (o, d: unit) against such triangles: {t, n} or null.
  function mesh(q,o,d,most){
    let a=0,b=most;for(let i=0;i<3;i++){if(abs(d[i])<1e-9){if(o[i]<q.lo[i]||o[i]>q.hi[i])return null;continue;}const x=(q.lo[i]-o[i])/d[i],y=(q.hi[i]-o[i])/d[i];a=max(a,min(x,y));b=min(b,max(x,y));}if(a>b)return null;
    const T=q.T;let t=most,at=-1;for(let i=0;i<T.length;i+=9){const e0=T[i+3]-T[i],e1=T[i+4]-T[i+1],e2=T[i+5]-T[i+2],f0=T[i+6]-T[i],f1=T[i+7]-T[i+1],f2=T[i+8]-T[i+2],h0=d[1]*f2-d[2]*f1,h1=d[2]*f0-d[0]*f2,h2=d[0]*f1-d[1]*f0,k=e0*h0+e1*h1+e2*h2;if(abs(k)<1e-10)continue;const s0=o[0]-T[i],s1=o[1]-T[i+1],s2=o[2]-T[i+2],u=(s0*h0+s1*h1+s2*h2)/k;if(u<0||u>1)continue;const r0=s1*e2-s2*e1,r1=s2*e0-s0*e2,r2=s0*e1-s1*e0,v=(d[0]*r0+d[1]*r1+d[2]*r2)/k;if(v<0||u+v>1)continue;const w=(f0*r0+f1*r1+f2*r2)/k;if(w>0&&w<t){t=w;at=i;}}
    if(at<0)return null;const g=j=>[T[at+j],T[at+j+1],T[at+j+2]],n=unit(cross(sub(g(3),g(0)),sub(g(6),g(0))));return {t,n:dot(n,d)>0?n.map(v=>-v):n};}
  // ITS WINGS: how fast they beat (times their usual beat) and how hard they work (0..1), by what it does: fast in the ram, slow on the way home, straining in a curve. What one sees (flesh()) and what one hears (foe-beetle-sound.js) both take it from here.
  const wings=c=>{const t=c.t+(c.id||0)*3.7,go=c.st==='rams'?ease(.5,.12,c.eta):0,near=c.st==='flies'?ease(1.2,.5,c.eta):0,pull=min(1,len(c.a||[0,0,0])/30),w=.022*sin(5.3*t)+.016*sin(11.9*t+1)+.012*sin(23*t);
    return {fast:(c.st==='rams'?1.06+.19*go:c.st==='flies'?.98+.08*near:c.st==='home'?.78:c.st==='lands'?.55+.23*c.beat:c.st==='opens'?.55+.45*c.beat:c.st==='frees'||c.st==='reels'?1.10:1)*(1+w),hard:max(0,min(1,(c.st==='rams'?1:c.st==='flies'?.30+.35*near+.35*pull:c.st==='home'?.12+.3*pull:c.st==='lands'?.2:.85)+4*w)),go,near};};
  // Asleep it breathes: every BREATH s, for BREATHS s, its scale lifts by a hair, and there is a thin light in the seam down its middle. That, and the scratches of its feet under it, is all that tells it from a real one.
  const BREATH=4.6,BREATHS=1.1,breath=t=>{const k=((t%BREATH)+BREATH)%BREATH/BREATHS;return k<1?sin(k*PI)**2:0;};
  // Metres between the piece a-b and the piece c-d.
  function between(a,b,c,d){const u=sub(b,a),v=sub(d,c),w=sub(a,c),A=dot(u,u),B=dot(u,v),C=dot(v,v),D=dot(u,w),E=dot(v,w),q=A*C-B*B;let s=q>1e-9?max(0,min(1,(B*E-C*D)/q)):0,t=C>1e-9?(B*s+E)/C:0;if(t<0||t>1){t=max(0,min(1,t));s=A>1e-9?max(0,min(1,(B*t-D)/A)):0;}return len(sub(add(a,u,s),add(c,v,t)));}
  // Where a ray (unit d) meets an egg round c with the half axes r along the unit ways x, y, z: metres, or Infinity.
  function egg(o,d,c,x,y,z,r){const w=sub(o,c),a=[dot(w,x)/r[0],dot(w,y)/r[1],dot(w,z)/r[2]],b=[dot(d,x)/r[0],dot(d,y)/r[1],dot(d,z)/r[2]],A=dot(b,b),B=dot(a,b),C=dot(a,a)-1;if(C<0)return 0;const q=B*B-A*C;if(q<0||B>0)return Infinity;return (-B-Math.sqrt(q))/A;}
  // A way (unit) turned towards another, by no more than a rad.
  function turned(f,to,a){const k=max(-1,min(1,dot(f,to))),g=Math.acos(k);if(g<=a||g<1e-4)return to.slice();let s=sub(to,f.map(v=>v*k));if(len(s)<1e-4)s=abs(f[1])<.9?cross(f,[0,1,0]):cross(f,[1,0,0]);s=unit(s);return unit(add(f.map(v=>v*cos(a)),s,sin(a)));}
  // A curve from a (with the speed va) to b (with vb, gathering ab, m/s2) in T s, thrown out by w in its middle: at t: [place, speed, how it is accelerated]. It is heavy: it gathers speed from nothing, no jerk at either end.
  function curve(k,t){const {a,va,b,vb,T,w,ab=[0,0,0]}=k,u=max(0,min(1,t/T)),q=u*u,c=q*u,d=c*u,e=d*u,z=1-u,at=m=>[0,1,2].map(i=>a[i]*m[0]+va[i]*m[1]+b[i]*m[2]+vb[i]*m[3]+ab[i]*m[4]+w[i]*m[5]);
    return [at([1-10*c+15*d-6*e,(u-6*c+8*d-3*e)*T,10*c-15*d+6*e,(-4*c+7*d-3*e)*T,(.5*c-d+.5*e)*T*T,64*c*z*z*z]),at([(-30*q+60*c-30*d)/T,1-18*q+32*c-15*d,(30*q-60*c+30*d)/T,-12*q+28*c-15*d,(1.5*q-4*c+2.5*d)*T,192*q*z*z*(1-2*u)/T]),at([(-60*u+180*q-120*c)/T/T,(-36*u+96*q-60*c)/T,(60*u-180*q+120*c)/T/T,(-24*u+84*q-60*c)/T,3*u-12*q+10*c,384*u*z*(1-5*u+5*q)/T/T])];}
  // The wing cases as they fly open: past their stop, and back.
  const spring=t=>1-Math.exp(-t*15)*cos(t*23);
  return {add,sub,dot,cross,len,unit,mix,mix3,ease,between,egg,turned,curve,spring,TIP,IN,SITS,WAKE,LEASH,OPENS,FLIES,COMES,PACE,OFF,BRISK,SHOWN,RAM,V0,V1,RUN,way,ROUND,HIGH,FOLLOW,RUNS,LATE,HIT,KNEE,HEAD,AWAY,CLEAR,GRAZE,TRIED,AFTER,STILL,REST,FELL,HELD,LASTS,THROWN,DRAWS,SINK,WEAK,tow,STUCK,FREES,REELS,BACK,TEAR,LANDS,HOMES,SLOW,OVER,SWELLS,BLAST,CHAIN,PUSH,SHARDS,HITS,SOFT,HEART,hard,mesh,wings,BREATH,BREATHS,breath};
})();

// The beetles on one of his parts. o: {F(x, y, z): metres to his rock there (FAR where it is not made), spots: [{at: [x, y, z] near the face, out: [x, y, z] the way out, tilt}], made(p): is the rock round p there, iron(p): is that armour? no plough sticks in it, busy(): something else is just about to strike, again: s, or 0, rand}.
// update(dt, you, him): you: {feet, eye: places, look: where the eye points (unit), n: the wall's way out where you are, held: s you have had a hold, holds: you have one now, hangs: by your picks, safe: you are in a camp}; him: {on: he moves, near: he is about to, until: s until he moves, still: s since he moved, rest: thrown or fallen a moment ago, drag: what that does to what is loose}.
// list: the beetles, events: what happens: W/beetle2/EVENTS.md tells both. st: 'off' (gone, or its rock is not made), 'shut', 'opens', 'flies', 'rams', 'stuck', 'swells', 'frees', 'reels', 'home', 'lands'.
// o.sleep: s after which one that sleeps after its three rams is rested again (none: only when you have been far off, or shoot at it).
function beetleHerd(o){
  const R=beetleRules,{add,sub,dot,cross,len,unit,mix,mix3,ease}=R,{min,max,hypot,abs,exp,sin,cos,PI}=Math,F=o.F,iron=o.iron||(()=>false),made=o.made||(()=>true),busy=o.busy||(()=>false),rand=o.rand||Math.random,Y=[0,1,0];
  const S={turn:null,rest:0,clock:0,look:0,signs:0,hits:0,misses:0,beaten:0,unfair:0},events=[],tell=(type,c,d)=>events.push({type,c,at:c.p.slice(),v:c.v.slice(),when:S.clock,...d}),far=(a,b)=>len(sub(a,b));
  const slope=(p,e=.35)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  // Is there r m of room all along from a to b?
  function open(a,b,r){const l=far(a,b),d=unit(sub(b,a));for(let t=0;t<=l;){const f=F(...add(a,d,t));if(f<r)return false;t+=max(.15,(f-r)*.8);}return true;}
  // From a along d (unit) to the rock: metres, or Infinity.
  function rock(a,d,most){for(let t=0,i=0;t<most&&i<90;i++){const f=F(...add(a,d,t));if(f<.015)return t;t+=max(.02,f*.85);}return Infinity;}
  const list=o.spots.map((s,id)=>({id,spot:s,st:'off',t:0,p:s.at.slice(),f:Y.slice(),u:s.out.slice(),v:[0,0,0],a:[0,0,0],bank:0,eta:Infinity,run:0,open:0,hot:0,beat:0,heave:0,swell:0,seat:null,dead:false,sleeps:false,since:0,line:null,path:null,wait:0,out:0,q:0,next:0,rest:0,sway:[0,0,0],sv:[0,0,0],gap:9,
    live:beetleMoves.live(beetleForms.bomb,{rock:(q,d,far)=>rock(q,d,far),seed:id+1})}));
  // ---------- its place ----------
  // On the rock, among his scales: its lower end a little off it, as theirs is.
  function seat(c){
    const n=unit(c.spot.out),a=add(c.spot.at,n,5),d=rock(a,n.map(v=>-v),12);if(d===Infinity)return false;const p=add(a,n,-d),m=slope(p,.9),g=unit(add(m,n,.25)),k=c.spot.tilt||0,up=unit(sub(Y,g.map(v=>v*g[1]))),s=cross(up,g),f0=unit(add(up.map(v=>v*cos(k)),s,-sin(k))),f=unit(sub(f0,g.map(v=>v*dot(f0,g))));
    c.seat={p:add(p,g,R.SITS),f,u:g,n:g,on:p};return true;
  }
  const shut=c=>{Object.assign(c,{st:'shut',t:0,p:c.seat.p.slice(),f:c.seat.f.slice(),u:c.seat.u.slice(),v:[0,0,0],a:[0,0,0],bank:0,eta:Infinity,open:0,hot:0,beat:0,heave:0,swell:0,line:null,path:null,wait:0,out:0});c.sway.fill(0);c.sv.fill(0);if(S.turn===c)S.turn=null;c.live.sit({p:c.seat.on,n:c.seat.n,f:c.seat.f});};
  const go=(c,st,d)=>{c.st=st;c.t=0;tell(st,c,d);};
  // (It has set itself down: it is a scale again, and lies as it has laid itself.)
  const lie=c=>{Object.assign(c,{st:'shut',t:0,v:[0,0,0],a:[0,0,0],bank:0,eta:Infinity,open:0,hot:0,beat:0,heave:0,swell:0,line:null,path:null,out:0});if(S.turn===c)S.turn=null;};
  // All at their places, shut; all: the beaten ones, too.
  function home(all=false){S.turn=null;S.rest=R.REST;for(const c of list){if(!c.seat)continue;if(all)c.dead=false;c.run=0;c.sleeps=false;if(c.dead)c.st='off';else shut(c);}events.length=0;}

  // ---------- from where it rams ----------
  // The best straight to you: free all the way, rock behind you in which it sticks; rather where you look, rather from where it is. null: no way to you.
  const chest=y=>add(y.feet,Y,.98);
  function line(y,q){// (q: from you to it, unit) -> {hit: the rock behind you, D, from: where the ram begins} or null
    const c=chest(y),D=q.map(v=>-v),d=rock(c,D,3.4);if(d===Infinity)return null;const h=add(c,D,d);if(iron(h)||-dot(slope(h,.3),D)<.3)return null;return {D,hit:h,from:add(h,D,R.IN-R.TIP-R.RUN)};
  }
  function place(c,y){
    const n=y.n,s=unit(cross(Y,n)),a=chest(y),now=unit(sub(c.p,a)),l=[];
    for(const side of [-1,1])for(const r of R.ROUND)for(const e of R.HIGH){const A=r*PI/180,E=e*PI/180,q=unit(add(add(n.map(v=>v*cos(A)*cos(E)),s,side*sin(A)*cos(E)),Y,sin(E)));l.push({q,k:dot(q,y.look)*.8+dot(q,now)*1.4+(c.id%2?side:-side)*.05-(r>30?.5:0)});}
    for(const {q} of l.sort((a,b)=>b.k-a.k)){const L=line(y,q);if(!L||F(...L.from)<1.4||!open(add(a,q,.55),L.from,.45)||!open(add(a,q,2.2),L.from,.9))continue;const k=course(c,L.from,L.D.map(v=>v*R.V0),y);if(k)return {...L,q,k};}
    return null;
  }
  // One curve from where it is, with the speed it has, to b: in between [least, most] s. Of all that keep clear of the rock the one a heavy thing would fly: never very fast, never thrown about, and never all but still where it turns (BRISK, m/s); y: and before your eyes for long enough. null: there is none. sure: home: it ends close over the rock, and there is always one.
  function course(c,b,vb,y,[least,most]=c.st==='shut'?R.FLIES:R.COMES,pace=R.PACE,sure=false){
    const n=y?y.n:c.seat.n,off=c.st==='shut',a=off?add(c.seat.p,c.seat.n,.2):c.p.slice(),va=off?add(c.seat.n.map(v=>v*R.OFF),unit(sub(b,a)),1):c.v.slice(),s=unit(cross(Y,n)),ab=vb.map(v=>sure?0:v*(R.V1-R.V0)/R.RAM/R.V0);let k=null,best=null,least_=Infinity;
    for(const w of [[0,0,0],n.map(v=>v*1.2),n.map(v=>v*2.4),add(n.map(v=>v*1.2),Y,1),add(n.map(v=>v*1.2),Y,-1),add(n.map(v=>v*1.2),s,1.6),add(n.map(v=>v*1.2),s,-1.6),add(n.map(v=>v*2),s,3.2),add(n.map(v=>v*2),s,-3.2),n.map(v=>v*4)]){
      k={a,va,b:b.slice(),vb,w,T:1,ab};let l=0,p=a;for(let i=1;i<=8;i++){const q=R.curve(k,i/8)[0];l+=far(p,q);p=q;}k.T=max(least,min(most,l/pace));k.len=0;p=a;let ok=true,slow=99,fast=0,pull=0;
      for(let i=1;i<=14&&ok;i++){const [q,v,g]=R.curve(k,k.T*i/14);k.len+=far(p,q);p=q;if(i>1)slow=min(slow,len(v));fast=max(fast,len(v));pull=max(pull,len(g));if(F(...q)<min(.95,.25+i*.12,sure?.2+(14-i)*.14:9))ok=false;}
      const cost=fast+pull*.08+2.5*max(0,R.BRISK-slow);if(ok&&cost<least_&&(!y||sees(c,y,k))){least_=cost;best=k;}
    }
    return best||(sure?k:null);
  }

  const face=(c,f,u,a)=>{c.f=R.turned(c.f,f,a);const w=sub(u,c.f.map(v=>v*dot(u,c.f)));if(len(w)>.1)c.u=R.turned(c.u,unit(w),a*1.3);c.u=unit(sub(c.u,c.f.map(v=>v*dot(c.u,c.f))));},toward=(v,to,k)=>v+(to-v)*k;
  // Its line leaves alone who has got away.
  function leave(c,y){
    const l=c.line,D=l.D;let g=9,w=null;for(const h of [R.KNEE,.7,1,1.3,R.HEAD]){const v=sub(add(y.feet,Y,h),c.p),q=sub(v,D.map(k=>k*dot(v,D))),m=len(q);if(m<g){g=m;w=m>.02?q.map(k=>k/m):null;}}
    if(g>=R.CLEAR)return;if(!w)w=unit(cross(D,Y));const to=unit(sub(add(l.aim,w,g-R.CLEAR),c.p));if(rock(add(c.p,to,R.TIP),to,16)<16)l.D=to;
  }
  // Does it see you from there?
  // Its scale may lie behind a bulge of the rock (one hears it): it is enough that you have it before you for the last SHOWN s of its curve, and the ram.
  const sees=(c,y,k)=>[1,.66,.33,0].every(q=>open(add(R.curve(k,max(0,k.T-R.SHOWN*q))[0],y.n,.2),add(y.eye,y.n,.35),.03));
  const tip=c=>add(c.p,c.f,R.TIP);

  // ---------- the attack ----------
  const fair=(y,him,lasts=R.LASTS)=>!him.on&&!him.near&&!him.rest&&him.still>=R.STILL&&him.until>lasts&&y.holds&&y.held>=R.HELD&&!y.safe&&!y.weak;
  // It has made up its mind: from here on it is under way. again: it comes back out of the air.
  function begin(c,y,L,again){
    S.turn=c;S.signs++;c.run++;c.sleeps=false;c.line={to:L.hit,n:slope(add(L.hit,L.D,-.05),.3),D:L.D,from:L.from,aim:chest(y),was:y.feet.slice(),held:true,went:0,tried:0,off:false,dy:0,miss:99,by:false};
    if(again)away(c,L.k,true);else{c.live.open();go(c,'opens',{s:R.OPENS});}
  }
  function away(c,k,again){c.live.fly();c.path=k;c.p=k.a.slice();c.eta=k.T+R.RAM;go(c,'flies',{eta:c.eta,again,len:k.len});}
  // Once more, at once, out of the air; else home.
  function more(c,y,him){
    if(c.run<R.RUNS&&far(chest(y),c.seat.p)<R.LEASH&&fair(y,him,R.COMES[1]+R.RAM+R.AFTER)&&!busy()){const L=place(c,y);if(L){begin(c,y,L,true);return;}}
    homeward(c);
  }
  function homeward(c){
    if(S.turn===c)S.turn=null;S.rest=max(S.rest,.8);const s=c.seat;c.eta=Infinity;c.live.fly();c.path=course(c,add(s.p,s.n,R.OVER),s.n.map(v=>v*-.9),null,R.HOMES,R.SLOW,true);go(c,'home');
  }
  // Along its curve: place, speed, how it lies in it, where it looks (at its end along D).
  function ride(c,dt,D,lift=0){
    const k=c.path,[p,v,a]=R.curve(k,c.t),u=min(1,c.t/k.T);c.p=add(p,Y,lift*ease(0,1,u));c.v=v;c.a=a;const w=D?ease(k.T-.42,k.T-.06,c.t):0;
    const to=D?unit(add(unit(v).map(q=>q*.9*(1-ease(.4,.9,u))),unit(sub(c.line.aim,p)),.15+1.6*ease(.05,.55,u))):unit(v);/* (it has turned to you before it is round its curve) */
    face(c,unit(mix3(to,D||c.seat.f,D?w:ease(k.T-.5,k.T,c.t))),D?Y:mix3(Y,c.seat.u,ease(k.T-.5,k.T,c.t)),dt*(D?10:6));const x=cross(c.f,c.u);c.bank+=(max(-.95,min(.95,dot(a,x)/22))-c.bank)*(1-exp(-dt*9));
  }
  // What you do as it comes. (Up and down it follows, as long as you hold on; who has moved aside has got away.)
  function watch(c,dt,y){
    const l=c.line;if(c.eta<R.LATE&&!y.holds)l.held=false;if(y.aside)l.tried+=dt;l.went=max(l.went,hypot(y.feet[0]-l.was[0],y.feet[2]-l.was[2]));l.off=l.went>R.AWAY||l.tried>R.TRIED;
  }

  function step(c,dt,y,him){
    c.t+=dt;c.wait-=dt;const d=c.gap=far(c.p,chest(y));if(d>R.LEASH){c.run=0;c.sleeps=false;}if(!c.path)c.bank*=exp(-dt*6);
    if(c.st==='off'){if(!c.dead||!o.again||(c.out-=dt)>0||!c.seat)return;/* a new one comes, from above */c.dead=false;shut(c);c.run=0;c.sleeps=false;c.p=add(add(c.seat.p,c.seat.n,11),Y,13);c.v=c.seat.n.map(v=>v*-5);c.open=1;c.beat=1;c.hot=.3;c.f=c.seat.n.map(v=>-v);c.u=Y.slice();c.live.aloft(c.p,c.f,Y);homeward(c);return;}
    // As he moves they swing in the air, a little, the way all does.
    for(let i=0;i<3;i++){c.sv[i]+=((him.on&&c.beat>.5&&c.st!=='rams'?him.drag[i]*.22:0)-c.sway[i]*26-c.sv[i]*7)*dt;c.sway[i]=max(-.5,min(.5,c.sway[i]+c.sv[i]*dt));}
    const quick=1-exp(-dt*7),slow=1-exp(-dt*3);
    if(c.st==='shut'){
      const b=R.breath(S.clock+c.id*1.7);c.open=.016*b;c.hot=.13*b;c.beat=0;if(b>0&&!c.b)tell('breath',c);c.b=b>0;
      if(c.sleeps){if(!o.sleep||S.clock-c.since<o.sleep)return;c.sleeps=false;c.run=0;}
      if(c.wait>0||d>R.WAKE||S.turn||S.rest>0||(c.q-=dt)>0)return;c.q=.12;if(!fair(y,him)||busy())return;const L=place(c,y);if(!L)c.q=.3;else{begin(c,y,L,false);c.path=L.k;}
    }
    else if(c.st==='opens'){
      watch(c,dt,y);c.eta=R.OPENS-c.t+c.path.T+R.RAM;c.open=R.spring(c.t);c.hot=.25+.45*ease(0,.3,c.t);c.beat=ease(.18,.42,c.t);
      if(him.on||him.near){S.turn=null;c.path=null;c.eta=Infinity;go(c,'lands');return;}
      if(c.t>=R.OPENS)away(c,c.path,false);
    }
    else if(c.st==='flies'){
      const l=c.line,k=c.path;c.eta=k.T-c.t+R.RAM;watch(c,dt,y);if(l.held&&y.holds)l.dy+=max(-R.FOLLOW*dt,min(R.FOLLOW*dt,y.feet[1]-l.was[1]-l.dy));
      ride(c,dt,l.D,l.dy);c.open=toward(c.open,1,quick);c.hot=toward(c.hot,.55+.35*ease(1.2,.5,c.eta),quick);c.beat=1;
      // (He is about to move after all: it lets be.)
      if(him.on||him.near||him.until<c.eta+.4){c.run--;homeward(c);return;}
      if(c.t>=k.T){
        const over=min(.04,c.t-k.T);l.aim[1]+=l.dy;l.from=c.p.slice();c.path=null;if(l.off)leave(c,y);c.f=l.D.slice();l.most=rock(tip(c),l.D,R.RUN+7);l.gone=0;l.none=!(l.most<R.RUN+7);if(l.none)l.most=R.RUN+5;l.to=add(tip(c),l.D,l.most);c.v=l.D.map(v=>v*R.V0);go(c,'rams',{eta:R.RAM,D:l.D.slice(),to:l.to.slice()});c.t=over;c.p=add(l.from,l.D,R.way(over));
      }
    }
    else if(c.st==='rams'){
      const l=c.line,was=c.p,late=l.off;let gone=min(R.way(c.t)-l.gone,l.most+.5*R.IN);const v=c.t<R.RAM?R.V0+(R.V1-R.V0)*c.t/R.RAM:R.V1;watch(c,dt,y);c.eta=max(0,R.RAM-c.t);
      // (Who has pushed aside only now, and comes no further by his arm: it goes by him, narrowly, all the same.)
      if(l.off&&!late&&!l.by){const D=l.D;leave(c,y);if(l.D!==D){l.from=c.p.slice();l.gone=R.way(c.t-dt);gone=R.way(c.t)-l.gone;l.most=rock(tip({p:c.p,f:l.D}),l.D,R.RUN+7);l.none=!(l.most<R.RUN+7);if(l.none)l.most=R.RUN;l.to=add(tip({p:c.p,f:l.D}),l.D,l.most);}}
      c.p=add(l.from,l.D,gone);c.v=l.D.map(k=>k*v);c.a=l.D.map(k=>k*(R.V1-R.V0)/R.RAM);c.hot=1;c.open=toward(c.open,1,quick);c.beat=1;face(c,l.D,Y,dt*5);
      // Does the line of its plough go through you?
      const a=add(was,c.f,.2),b=tip(c),g=R.between(a,b,add(y.feet,Y,R.KNEE),add(y.feet,Y,R.HEAD));l.miss=min(l.miss,g);
      if(g<(l.off?R.GRAZE:R.HIT)&&l.held&&y.holds){
        const D=l.D,n=y.n,q=dot(D,n),along=sub(D,n.map(v=>v*q)),s=unit([along[0],0,along[2]]),flat=hypot(along[0],along[2])>.08?s:[0,0,0],T=R.THROWN;S.hits++;S.rest=R.REST;c.wait=R.HITS;
        tell('hit',c,{at:add(y.feet,Y,1),v:[flat[0]*T[0]+n[0]*T[1],T[2],flat[2]*T[0]+n[2]*T[1]],n});c.v=add(D.map(v=>v*-R.BACK),Y,2);c.struck=true;go(c,'reels');return;
      }
      if(!l.by&&dot(sub(add(c.p,c.f,1.3),chest(y)),l.D)>0){l.by=true;tell('passes',c,{off:len(sub(sub(chest(y),c.p),l.D.map(v=>v*dot(sub(chest(y),c.p),l.D))))});}
      if(gone>=l.most){
        S.misses++;c.struck=false;if(l.none){more(c,y,him);return;}const n=l.n=slope(add(l.to,l.D,-.05),.3);if(iron(l.to)){tell('bounces',c,{at:l.to.slice(),n});c.v=add(l.D.map(v=>v*-R.BACK),n,1.5);go(c,'reels');return;}
        tell('sticks',c,{at:l.to.slice(),n,D:l.D.slice(),speed:v,miss:l.miss});c.next=.55;c.rest=0;c.eta=Infinity;go(c,'stuck');
      }
    }
    else if(c.st==='stuck'){
      // It heaves, in bursts, each a little weaker; the wings beat with it, in vain.
      const l=c.line,k=c.t,last=!him.on&&k>=R.STUCK-R.TEAR;if(k>=c.next&&k<R.STUCK-R.TEAR){const s=.25+.35*rand(),hard=(1-.5*k/R.STUCK)*(.75+.25*rand());c.rest=k+s;c.strong=hard;c.next=k+s+.75+.45*rand();c.live.tear(s,hard);tell('struggles',c,{s,hard});}
      c.heave=last?1:toward(c.heave,k<c.rest?c.strong:0,1-exp(-dt*16));c.open=toward(c.open,1,quick);c.hot=mix(1,.42+.10*sin(k*6)+.2*c.heave,ease(0,.18,k));c.beat=k<.2?.15:c.heave;c.v=[0,0,0];c.a=[0,0,0];
      if(last)c.live.free();if(c.live.st!=='stuck'){c.v=l.D.map(v=>v*-R.BACK);c.heave=0;go(c,'frees',{at:l.to.slice(),n:l.n});}
    }
    else if(c.st==='swells'){
      const w=c.swell=min(1,c.t/R.SWELLS);c.hot=.6+.6*w;c.beat*=.8;c.heave=0;c.v=[0,0,0];c.a=[0,0,0];if(c.t>=R.SWELLS)burst(c,y);
    }
    else if(c.st==='frees'||c.st==='reels'){
      // Thrown back, out of the rock or by what it has struck; it catches itself.
      c.v=c.v.map(v=>v*exp(-dt*1.6));c.p=add(c.p,c.v,dt);{const f=F(...c.p);if(f<1.2)c.p=add(c.p,slope(c.p),min(1.2-f,5*dt));}c.open=toward(c.open,1,quick);c.hot=toward(c.hot,.4,quick);c.beat=1;c.heave=0;if(c.st==='reels')face(c,unit(add(c.f,c.u,.6*(1-min(1,c.t*2.4)))),Y,dt*3);
      if(c.t>=(c.st==='frees'?R.FREES:R.REELS)){if(c.st==='reels'&&c.struck)homeward(c);else more(c,y,him);}
    }
    else if(c.st==='home'){
      ride(c,dt,null);c.open=toward(c.open,1,slow);c.hot=toward(c.hot,.26,slow);c.beat=1;if(c.t>=c.path.T){c.path=null;go(c,'lands');}
    }
    else if(c.st==='lands'){
      c.v=[0,0,0];c.a=[0,0,0];c.open=min(c.open,1-ease(.45,.9,c.t));c.hot=min(c.hot,.26*(1-ease(.4,R.LANDS,c.t)));c.beat=1-ease(.05,.30,c.t);
      if(c.t>R.LANDS){lie(c);tell('shut',c);if(c.run>=R.RUNS){c.sleeps=true;c.since=S.clock;tell('asleep',c);}}
    }
  }
  // It bursts, in its soft end; what that does to you, and to others of its kind near by.
  const ends=c=>beetleMoves.to(c.live.M,beetleMoves.to(c.live.frames()[beetleForms.END],R.HEART)),sat=c=>({p:c.seat.on,n:c.seat.n,f:c.seat.f});
  // ---------- its body ----------
  // In the air its limbs follow these rules; where it sits, sets down or hangs by its jaws, these rules ask the limbs where it is. Asleep nothing moves but its breath.
  function flesh(c,dt){
    const L=c.live,st=c.st;if(st==='off'){if(c.dead&&c.past<=LAST){c.past+=dt;if(c.past>LAST-4&&!c.dropped){c.dropped=true;L.drop();}if(!L.still())L.step(dt);}return;}
    if(st==='shut'){if(c.t<.5)L.step(dt);else L.rest(max(0,c.open)/.016);if(c.t<.6){c.p=L.M[3].slice();c.f=L.M[1].slice();c.u=L.M[2].slice();}return;}
    L.beat=beetleForms.bomb.J.moves.beat*R.wings(c).fast;
    if(L.st==='flies'){const k=c.path;L.lead({p:add(c.p,c.sway),v:st==='stuck'?c.line.D.map(v=>v*R.V1):c.v,a:c.a,look:c.f,ram:st==='rams'?min(1,c.t/R.RAM):st==='stuck'?1:null,beat:c.beat,near:st==='flies'&&k?ease(.35,.8,c.t/k.T):0,seat:c.seat,settle:st==='home'&&k?ease(k.T-.5,k.T,c.t):st==='lands'?1:0});}
    L.step(dt);if(L.st==='flies'&&st==='stuck'&&c.t<.1)L.strikes(c.line.to,c.line.n);else if(st==='lands'&&(L.st==='flies'||L.st==='opens'))L.touch(sat(c));
    if(L.st!=='flies'){c.p=L.M[3].slice();c.f=L.M[1].slice();c.u=L.M[2].slice();}
  }
  // LAST: s its pieces are to be seen, those in the rock too: then they fall.
  const LAST=o.again?min(14,o.again+3):14;
  function burst(c,y){
    const at=ends(c),n=c.line&&c.line.n||slope(at),shards=[];for(let i=0;i<R.SHARDS;i++){const a=i*2.4,h=1-2*(i+.5)/R.SHARDS,r=Math.sqrt(1-h*h),d=unit([cos(a)*r,h,sin(a)*r]),v=9+8*rand(),l=rock(at,d,14);shards.push(l<14&&far(add(at,d,l),chest(y))>1.1/* (none into the rock right beside your face) */?{v:d.map(k=>k*v),to:add(at,d,l),n:slope(add(at,d,l-.05),.2),s:l/v}:{v:d.map(k=>k*v),to:null,n:null,s:Infinity});}
    S.beaten++;c.live.bursts(shards,y.eye);tell('bursts',c,{at,r:R.BLAST,shards});c.st='off';c.dead=true;c.dropped=false;c.past=0;c.out=o.again||0;c.swell=0;c.path=null;if(S.turn===c)S.turn=null;S.rest=max(S.rest,1);
    for(const q of list)if(q!==c&&q.st!=='off'&&q.st!=='swells'&&far(q.p,at)<R.CHAIN)swell(q,true);
    const g=far(at,chest(y)),k=1-g/R.BLAST;if(k<=0||!y.holds)return;if(y.firm){tell('shaken',c,{at,k});return;}
    const w=sub(chest(y),at),m=dot(w,y.n),q=[w[0]-y.n[0]*m,0,w[2]-y.n[2]*m],s=hypot(q[0],q[2])>.1?unit(q):[0,0,0],P=R.PUSH;S.rest=max(S.rest,R.REST);tell('blown',c,{at,k,n:y.n,v:[s[0]*P[0]+y.n[0]*P[1],P[2],s[2]*P[0]+y.n[2]*P[1]]});
  }
  function swell(c,chain){c.eta=Infinity;c.path=null;if(S.turn===c)S.turn=null;if(chain&&c.line&&!c.line.n)c.line=null;c.live.swells();go(c,'swells',{s:R.SWELLS,chain,at:ends(c)});}

  // ---------- struck ----------
  // The nearest of them along a ray (unit d): {dist, foe, at: where, out: its way out there, soft: that is its soft end, bare; shut: true: a pickaxe rings off, wherever it strikes (climb-room.js)}, or null.
  function rayHit(a,d){
    let b=null;const M=beetleMoves;for(const c of list){if(c.st==='off')continue;{const w=sub(c.p,a),k=dot(w,d);if(k<-2.4||k-2.4>(b?b.dist:Infinity)||dot(w,w)-k*k>2.4*2.4)continue;}
      const L=c.live,bones=L.frames(),a1=M.into(L.M,a),d1=M.back(L.M,d),take=(m,t,n,soft)=>{b={dist:t,foe:c,soft,shut:true,at:add(a,d,t),out:unit(M.way(L.M,M.way(m,n)))};};
      for(const q of R.hard()){const m=bones[q.bone],h=R.mesh(q,M.into(m,a1),M.back(m,d1),b?b.dist:99);if(h)take(m,h.t,h.n,false);}
      for(const [i,mid,r] of R.SOFT){const m=bones[i],o1=M.into(m,a1),e=M.back(m,d1),t=R.egg(o1,e,mid,[1,0,0],[0,1,0],[0,0,1],r);if(t<(b?b.dist:Infinity)){const p=sub(add(o1,e,t),mid);take(m,t,unit(p.map((v,j)=>v/r[j]/r[j])),c.st==='stuck');}}
    }
    return b;
  }
  // how: 'pick' or 'gun'; way: which way it is struck. -> true: that was its end: a shot into its soft end while it sticks. Else it rings off, and does nothing. (One that sleeps is awake then.)
  function strike(h,how,way=[0,0,0]){
    const c=h.foe;if(c.st==='swells')return false;if(how==='gun'&&h.soft&&c.st==='stuck'){swell(c,false);return true;}
    tell('clang',c,{how,at:h.at||c.p,n:h.out||c.u,d:way});if(c.st==='shut'){c.sleeps=false;if(c.run>=R.RUNS)c.run=0;c.wait=c.q=0;}return false;
  }

  function update(dt,y,him){
    S.clock+=dt;S.rest=max(0,S.rest-dt);S.env=y;S.him=him;
    if((S.look-=dt)<=0){S.look=.3;for(const c of list)if(!c.seat&&!c.none&&made(c.spot.at)){if(seat(c))shut(c);else c.none=true;}}
    for(const c of list){step(c,dt,y,him);flesh(c,dt);}
  }
  // A strike that is under way: from the scale's spring on, until it is over; and a burst that is about to come.
  const strikes=()=>list.some(c=>c.st==='opens'||c.st==='flies'||c.st==='rams'||c.st==='swells');
  // (For trying out: it is rested and looks for you at once.)
  const wake=c=>{c.sleeps=false;c.run=0;c.wait=c.q=0;};
  return {list,events,stats:S,update,home,rayHit,strike,wake,strikes,place,line,course,open,slope,rock,seat,tip,chest,ends,LAST};
}

function beetle(level,list,o={}){const demo=level.demo;level.demo=(scene,p,fight)=>beetlePlay(scene,p,fight,level,list,o,demo(scene,p,fight));return level;}
// (To try it on him: ?level=veteran&beetle=1; ?level=journey&climb=knee&beetle=1, also hip, core, head: beetle=2 or 3: so many of them. du, dv: metres from where one starts.)
beetle.try=(level,n,id)=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],l=q.camps?q.camps[0]:q.ledges[0],P={scar:[/camp=2/.test(location.search)?[7,55]/* a flat sunny piece of his wall: its film */:[-7,17],[9,21],[2,24]],foot:[[-4,14],[5,17],[-1,20]],knee:[[-4.5,13],[5,18],[0,22]],hip:[[-4.5,13],[5,17],[0,22]],core:[[-4.5,13],[5,17],[0,22]],head:[[-4.5,13],[5,16],[0,20]]}[q.id]||[[-4.5,13],[5,17],[0,22]];
  return beetle(level,P.slice(0,n).map(([a,b],i)=>({u:(q.camps?l.u:journeyRock.at(q).at0(l.v+b))+a,v:l.v+b,wall:q.id,scales:7,tilt:i?.08:-.05})));};

// ---------- in the game: where they are, what they do to you, what you do to them (browser only) ----------
function beetlePlay(scene,p,fight,level,list,o,room){
  const R=beetleRules,{sin,cos,min,max,hypot,random,exp}=Math,I=new THREE.Matrix4().elements,V=THREE.Vector3,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  // (m: a Matrix4's elements: a place, a way, told in another frame.)
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  // ---------- one herd for each wall. H.to: your frame -> his part's metres, H.fro: back. (On the small leg both are the same: there it is he who stands still.) ----------
  const all=new Map(),wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];for(const e of list){const q=wall(e);if(!all.has(q))all.set(q,[]);all.get(q).push(e);}
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]);
  const perils=level.perils=level.perils||[],others=()=>perils.some(q=>q.who!=='beetle'&&q.on())||!!room.herds&&room.herds.some(h=>h.busy&&h.busy()>0)||!!room.cover&&!!room.cover.onYou&&room.cover.onYou()>0;
  const herds=[...all].map(([q,es])=>{
    const n=q&&body?body.part(q.part):null,H={q,n,own:null,to:I,fro:I,on:n===null},wide=n!==null?giantSkin.wide(0):0;
    const F=n===null?level.F:(x,y,z)=>H.own?near.own(H.own,x,y,z):giantSkin.FAR,cube=(x,y,z)=>[x,y,z].map(v=>Math.floor(v/wide));
    const made=n===null?()=>true:([x,y,z])=>{const l=[];for(const a of [-3,0,3])for(const b of [-3,0,3])for(const c of [-3,3])l.push(cube(x+a,y+b,z+c));return near.made({part:n,cubes:l});};
    const iron=h=>{const w=spot(H.fro,h);return level.surface({x:w[0],y:w[1],z:w[2]},{x:0,y:0,z:0}).kind==='bronze';};
    Object.assign(H,beetleHerd({F,made,iron,busy:others,again:o.again||0,sleep:o.sleep||0,spots:es.map(e=>({at:place(q,e.u,e.v),out:outward(q,e.u,e.v),tilt:e.tilt||0,scales:e.scales||0}))}));
    H.F=F;H.look=typeof beetleLook!=='undefined'?beetleLook(scene,level,H):null;return H;
  });
  perils.push({who:'beetle',on:()=>herds.some(H=>H.strikes())});
  function turn(H){if(H.n===null)return true;const q=near.parts.get(H.n);H.own=q||null;H.on=!!(q&&q.e);if(H.on){H.to=q.at.elements;H.fro=q.back.elements;}return H.on;}
  // ---------- the pickaxe, the handgun ----------
  const other=level.foes;
  level.foes={
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const H of herds)if(H.on){const h=H.rayHit(spot(H.to,a),way(H.to,d));if(h&&(!b||h.dist<b.dist))b={...h,herd:H,beetle:true};}return b;},
    shoot(h,how){if(!h.beetle)return other.shoot(h,how);const d=[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)];const end=h.herd.strike(h,how==='pick'?'pick':'gun',way(h.herd.to,d));if(!end){fight.state.hit=0;if(h.foe.st==='stuck')tell(2,1.8);else if(!herds.some(H=>H.strikes()))tell(4,1.8);/* (the sign's line stays) */}/* (no mark of a hit: it has done nothing) */return end;}};
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=[0,0,0,0,0];let hint=-1,left=0;
  level.hints.splice(own,0,'One of his scales springs open: it rams you! Move aside: <kbd>A</kbd> or <kbd>D</kbd>, or jump','It comes again: move aside!','It sticks. Its soft end, <kbd>F</kbd>, one shot: it bursts. Hold on firmly','Quick click: catch the wall','Bulletproof. Only while it sticks: its soft end');
  const tell=(i,s)=>{if(told[i]++<TAUGHT){hint=i;left=s;}};level.part=q=>left>0?own+hint:part(q);level.urgent=()=>left>0||!!urgent&&urgent();
  // ---------- each step ----------
  // rest: s since you were thrown or fell; tow: the air behind it, that draws you back to the wall; held: s you have had a hold.
  const him={on:false,near:false,until:Infinity,still:9,rest:false,drag:[0,0,0]},tow={t:0,s:0,n:[0,0,0]},kick={k:0,x:0,z:0,r:0};let rest=0,fell=false,held=0,puts=near?near.S.puts||0:0,anew=false,thrown=body?body.jolts.thrown:0,clock=0;
  if(level.moves){const on=level.moves.on;level.moves.on=(e,d)=>{if(e==='swept')fell=true;return on(e,d);};}
  if(body)body.moves.push(m=>{tow.n=way(m,tow.n);});
  function giant(dt){
    const M=body?body.jolts.M:room.course.M,t=M.S.t,on=M.S.moves.some(q=>q.t0<=t);him.on=on;him.near=!on&&!!M.tell();him.still=on?0:him.still+dt;him.drag=M.S.air||M.S.drag;
    const next=M.jolts().filter(j=>j.wait>0).reduce((a,j)=>min(a,j.wait),Infinity);him.until=min(next,body?(body.S.here<0||body.S.walk.rate<=0||body.S.calm?Infinity:body.jolts.until()):room.course.due??Infinity);
  }
  function fair(dt){
    const m=C().mode,air=m==='free'&&!p.ground;if(body&&body.jolts.thrown!==thrown){thrown=body.jolts.thrown;fell=true;}if(air&&p.vy<-R.FELL||m==='save'||m==='scrape')fell=true;
    if(fell){rest=R.REST;if(!air&&m!=='save'&&m!=='scrape')fell=false;}else rest=max(0,rest-dt);him.rest=rest>0||fell;
  }
  const none=new Set(),keys=()=>typeof game!=='undefined'&&game&&game.keys||none;
  const you={};function climber(H){
    const s=C(),l=s.hands.filter(h=>h.st==='stuck'),rope=!!(room.sticks&&room.sticks.swinging),glides=!!(room.chute&&room.chute.open),holds=!rope&&!glides&&(s.mode==='hang'||s.mode==='free'&&!!p.ground);
    let n=s.n||l[0]&&l[0].n;if(!n){const g=level.normal(p.x,p.y+1.1,p.z,.4),k=hypot(g[0],g[2])||1;n={x:g[0]/k,z:g[2]/k};}
    const at=spot(H.to,[p.x,p.y,p.z]);let safe=false;if(H.q&&H.q.camps||level.safeAt)safe=level.safeAt?level.safeAt(p):(([u,v])=>H.q.camps.some(c=>hypot(u-c.u,v-c.v-1)<5.5))(journeyRock.at(H.q).uv(...at));
    return Object.assign(you,{feet:at,eye:spot(H.to,[p.x,p.y+(p.eye||1.68),p.z]),look:way(H.to,[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)]),n:way(H.to,[n.x,0,n.z]),holds,held,hangs:s.mode==='hang',firm:!!p.ground||l.some(h=>h.deep),aside:keys().has('KeyA')!==keys().has('KeyD'),weak:s.mode==='hang'&&s.stam<R.WEAK,safe,away:rope||glides});
  }
  // Thrown off the wall: by its horn, or as one bursts beside you.
  function hit(H,e){
    const v=way(H.fro,e.v);if(room.sticks&&room.sticks.swinging)return;climb.fling({x:v[0],y:v[1],z:v[2]});p.jumpWait=0;for(const h of C().hands)h.cool=0;tow.t=R.DRAWS;tow.s=0;tow.n=way(H.fro,e.n);fell=true;kick.k=1;kick.x=v[0]/5;kick.z=v[2]/5;if(room.shake)room.shake.k=max(room.shake.k,2.6);tell(3,1.6);
  }
  // It has burst: what else that does. level.blasts: whoever has brittle rock, a gate, a chain, puts a function there: ({at: {x, y, z}, r, who}) => ..; crumbling stones crack; other creatures near by are thrown off him; it is loud (noise.js, if it is there).
  function blast(at,r,far){
    if(room.shake)room.shake.k=max(room.shake.k,3/(1+.12*far));if(level.blasts)for(const f of level.blasts)f({at:{x:at[0],y:at[1],z:at[2]},r,who:'beetle'});if(typeof giantNoise!=='undefined')giantNoise.make(at,giantNoise.LOUD.blast,'blast');
    for(const q of level.tiles||[])if(Number.isFinite(q.x)&&hypot(q.x-at[0],q.y-at[1],q.z-at[2])<r+.8)climbRules.crack(q);
    for(const h of room.herds||[])if(h.pack&&h.to&&h.pack.kill){const a=spot(h.to,at);for(const c of h.pack.list)if(!c.dead&&c.pos&&hypot(c.pos[0]-a[0],c.pos[1]-a[1],c.pos[2]-a[2])<R.CHAIN)h.pack.kill(c,unitOf(c.pos,a));}
  }
  const unitOf=(q,a)=>{const v=[q[0]-a[0],q[1]-a[1],q[2]-a[2]],l=hypot(...v)||1;return v.map((k,i)=>k/l*3+(i===1?1:0));};
  function update(dt){
    room.update(dt);clock+=dt;left=max(0,left-dt);
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;for(const H of herds)H.home(anew);anew=false;rest=R.REST;fell=false;held=0;}else if(!near&&anew){anew=false;for(const H of herds)H.home(true);}
    if(left<=0&&told[2]<=TAUGHT&&herds.some(H=>H.list.some(c=>c.st==='stuck'))){hint=2;left=.1;}
    warmed();if(body&&body.S.wait)return;giant(dt);fair(dt);{const s=C();held=s.mode==='hang'||s.mode==='free'&&p.ground?held+dt:0;}
    for(const H of herds){if(!turn(H))continue;const y=climber(H);H.update(dt,y,him);
      for(const e of H.events.splice(0)){
        const at=spot(H.fro,e.at),n=e.n&&way(H.fro,e.n),far=hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z);
        if(e.type==='hit'||e.type==='blown')hit(H,e);else if(e.type==='opens')tell(0,2.2);else if(e.type==='flies'&&e.again)tell(1,1.6);else if(e.type==='sticks')tell(2,R.STUCK);else if((e.type==='swells'||e.type==='frees'||e.type==='reels')&&hint===2)left=0;
        const jolt=k=>{if(room.shake)room.shake.k=max(room.shake.k,k);};
        if((e.type==='sticks'||e.type==='frees')&&(room.chips||room.fx)){const fx=room.chips||room.fx,k=e.type==='sticks'?1:.5,a={x:at[0],y:at[1],z:at[2]},m={x:n[0],y:n[1],z:n[2]};fx.chips(a,m,60*k|0,{size:.05,life:1.5,speed:4.6});fx.dust(a,m,9*k|0,{size:.18,life:.9,speed:2.6});jolt(2.2*k/(1+.25*far));}
        else if(e.type==='passes')jolt(.9/(1+e.off));else if(e.type==='shaken')jolt(1.4+2.4*e.k);
        else if(e.type==='bursts')blast(at,e.r,far);
        if(H.look)H.look.on(e);hear(e,at,H);}
    }
  }
  // ---------- heard: from its side, less far off ----------
  let warm=.6;function warmed(){if(warm>clock||typeof beetleSound==='undefined')return;warm=beetleSound.warm()?clock+.1:Infinity;}
  const off=at=>hypot(at[0]-p.x,at[1]-p.y-1.4,at[2]-p.z),side=at=>{const x=at[0]-p.x,z=at[2]-p.z,l=hypot(x,at[1]-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};
  function hear(e,at,H){
    if(typeof beetleSound==='undefined')return;const S=beetleSound,h=S.heard(e,off(at));if(h)say('part',h.x,{...h,pan:side(at),rate:S.RATE});
    // (Each piece of its shell, where and when it goes into the rock.)
    if(e.type==='bursts')for(const q of e.shards)if(q.to){const a=spot(H.fro,q.to),h=S.heard({type:'shard',s:q.s},off(a));say('part',h.x,{...h,pan:side(a),rate:S.RATE});}
  }
  // Its wings: two rounds side by side (beetleSound.flight).
  function hum(){
    if(typeof beetleSound==='undefined')return;const S=beetleSound;herds.forEach((H,h)=>H.list.forEach((c,i)=>{
      const at=H.on?spot(H.fro,c.p):null,r=at?off(at):99,v=at?way(H.fro,c.v):[0,0,0],f=S.flight(at?c:{beat:0},at?(v[0]*(p.x-at[0])+v[1]*(p.y+1.4-at[1])+v[2]*(p.z-at[2]))/max(.5,r):0,r);
      f.l.forEach(([x,v],j)=>say('partLoop','beetle'+h+'/'+i+'/'+j,x,v,at?side(at):0,f.pitch,S.RATE,f.corner));}));
  }
  function key(code){if(code==='Minus')anew=true;return room.key(code);}
  // The air behind it draws you back.
  const air=new THREE.Ray();
  function drag(dt){if(room.drag)room.drag(dt);if(!(tow.t>0))return;tow.t-=dt;tow.s+=dt;if(p.ground||climb.active){tow.t=0;return;}const g=level.normal(p.x,p.y+1.1,p.z,.4),l=hypot(g[0],g[2]);if(l>.2)tow.n=[g[0]/l,0,g[2]/l];air.origin.set(p.x,p.y+1.4,p.z);air.direction.set(-tow.n[0],0,-tow.n[2]);[p.vx,p.vy,p.vz]=R.tow([p.vx,p.vy,p.vz],tow.n,level.rayDistance(air),tow.s,dt);}
  let then=performance.now();
  return Object.assign(Object.create(room),{beetles:{herds,him,you,tow,get rest(){return rest;},get told(){return told;}},update,key,drag,
    halt(){room.halt();if(typeof beetleSound!=='undefined')herds.forEach((H,h)=>H.list.forEach((c,i)=>{for(const j of [0,1])say('partLoop','beetle'+h+'/'+i+'/'+j,null,0);}));},
    view(camera){
      room.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;hum();
      if(kick.k>.004){kick.k*=exp(-dt*5);const k=kick.k,t=clock*38;camera.rotation.z+=.14*k*cos(t*.55)*(kick.x*cos(p.yaw)-kick.z*sin(p.yaw)>0?-1:1);camera.rotation.x+=.05*k*sin(t*.8);}
      for(const H of herds){const on=turn(H);if(H.look)H.look.view(camera,dt,on,clock);}
    }});
}
if(typeof module!=='undefined')module.exports={beetleRules,beetleHerd,beetle};
