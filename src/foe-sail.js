'use strict';
// THE SAIL: a great skin between three limbs. It hangs shut like a bud, lets go, opens, sails round you; then it turns its open side to you, half closes, and red runs out of its middle: a second later it leaps and wraps itself round you. Bulletproof, but for that red middle, that one second. (The owner: "Shoot its red middle before it jumps"; ticked GOOD from its film.)
// sailRules: when it does what, whom it can hit, how it is stopped; sailHerd: the sails on one of his parts, told in that part's metres (both pure, Node-tested). Its limbs and skin: foe-sail-body.js (pure, led by these rules).
// sail(level, list, o): hangs them into a level, before its play begins (as giantFoes, veteran-foes.js). One global. How it looks and sounds: foe-sail-look.js, foe-sail-sound.js; its test room: foe-sail-room.js.
//   list: {u, v} in the wall's own numbers (aside, up): there its claws hold on, it hangs 3.5 m down from there; wall: its id, if it is not the first one; runs: so many leaps before it rests (3); near: so near you must come (m).
//   o.place(q, u, v) -> [x, y, z] in his part's metres near the face, o.out(q, u, v) -> its way out: for a wall that journey-rock.js does not know; o.again: s after which a new one comes for one that is dead (0: never); o.taught: how often each hint is said (3).
const sailRules=(()=>{
  const {min,max,hypot}=Math,{add,sub,dot,cross,len,unit,mix,mix3,ease,clamp}=sailKit;
  // WAKE: it stirs as you come so near its place and it can see you; LEASH: so far from its place it lets you go; who has been so far off finds it rested (m).
  // FEELS: so near, on the same side of him, it need not see you: it feels your picks in the rock (else one hung right under it, behind a bulge, and it never came).
  const WAKE=15,LEASH=26,FEELS=9;
  // STIRS: s it shivers and its limbs part before it lets go; DROPS: s it falls before the air takes it. PACE: how fast it sails (m/s), LEG: s of one bow, at least and at most; ROUNDS: so many bows round you while it may not leap, then it goes home.
  const STIRS=.85,DROPS=.62,PACE=7.6,LEG=[1.5,3.6],ROUNDS=7;
  // THE SIGN, always the same: GATHERS s before you, its open side to you, half shut: its heart beats three times (BEATS), at each beat red runs farther out along its limbs. Then it LEAPS: s until it is at you. OPENS: from then on the heart lies bare: so long, and GRACE s into the leap, a ball kills it.
  const GATHERS=1.25,BEATS=[.10,.48,.86],LEAPS=.42,OPENS=.16,GRACE=.12;
  // FROM: so far off it leaps (m); ROUND: so far round from straight before the wall (degrees): rather where you look; HIGH: so high over you.
  const FROM=6.4,ROUND=[54,42,64,28,14],HIGH=[9,20,-4,32];
  // It goes for the place where you hung as the sign began: aside it does not follow you; up and down as fast as one climbs (FOLLOW, m/s), until it leaps.
  // HIT: so near you the middle of its way has to go by (m); KNEE, HEAD: you, over your feet. AWAY: who is so far aside from there has got away; then its way leaves him CLEAR m; only who goes back into it is hit (GRAZE). TRIED: who has pushed aside for so long and hangs at the end of his arm has done what he could.
  const FOLLOW=1.6,HIT=.58,KNEE=.30,HEAD=1.70,AWAY=.55,CLEAR=1.15,GRAZE=.2,TRIED=.25;
  // Never while he moves, nor so shortly before that you could not get your hold again (AFTER s after the blow); STILL: s he has to stand; REST: s after you were thrown or have fallen; HELD: s you must have had a hold; WEAK: who has less strength (of 100) could not catch the wall again: it waits.
  const WRAPS=.72,AFTER=1.3,STILL=.5,REST=2,FELL=6,HELD=.6,WEAK=35,LASTS=GATHERS+LEAPS+WRAPS+AFTER;
  // He stands only some seconds between his steps: so it flies up to you while he still moves, and is there as he stands. BIDES: s it may wait before you, half shut, until it is fair.
  const BIDES=1.1;
  // It has closed over you: WRAPS s, then it tears you off the wall: THROWN: off the wall, aside, up (m/s). It holds you as you fall, open like a sail, for CARRIES s: so you sink slowly at first and are drawn along the wall (tow): you can catch it.
  const THROWN=[2.4,1.7,1.5],CARRIES=.45,DRAW=17,DRAWS=1.7,NEAR=.74,IN_=5,SINK=5.4;
  // v: how one flies, n: the wall's way out, d: how far off it is, t: s since the blow. -> v
  function tow(v,n,d,t,dt){
    if(t<.12)return v;const now=v[0]*n[0]+v[2]*n[2],want=-min(IN_,max(0,(min(d,3)-NEAR)*3.8)),next=now>want?max(want,now-DRAW*dt):min(want,now+DRAW*dt),k=Math.exp(-1.1*dt);
    return [(v[0]-n[0]*now)*k+n[0]*next,max(-SINK,v[1]),(v[2]-n[2]*now)*k+n[2]*next];
  }
  // It has missed: it claps on the rock where you were, lies there spread (CLAPS), peels itself off (PEELS), falls away and sails on. HOOKS: s it needs to take hold of its place again.
  const CLAPS=.42,PEELS=.55,HOOKS=1.5,RUNS=3;
  // HEART: so large its red middle is to a ball (m).
  const HEART=.40;
  // Metres between the piece a-b and the piece c-d.
  function between(a,b,c,d){const u=sub(b,a),v=sub(d,c),w=sub(a,c),A=dot(u,u),B=dot(u,v),C=dot(v,v),D=dot(u,w),E=dot(v,w),q=A*C-B*B;let s=q>1e-9?max(0,min(1,(B*E-C*D)/q)):0,t=C>1e-9?(B*s+E)/C:0;if(t<0||t>1){t=max(0,min(1,t));s=A>1e-9?max(0,min(1,(B*t-D)/A)):0;}return len(sub(add(a,u,s),add(c,v,t)));}
  // A bow from a (with the speed va) to b (with vb) in T s, thrown out by w in its middle: at t: [place, speed, how it is pulled]. It is heavy: no jerk at either end.
  function curve(k,t){const {a,va,b,vb,T,w}=k,u=max(0,min(1,t/T)),q=u*u,c=q*u,d=c*u,e=d*u,z=1-u,at=m=>[0,1,2].map(i=>a[i]*m[0]+va[i]*m[1]+b[i]*m[2]+vb[i]*m[3]+w[i]*m[4]);
    return [at([1-10*c+15*d-6*e,(u-6*c+8*d-3*e)*T,10*c-15*d+6*e,(-4*c+7*d-3*e)*T,64*c*z*z*z]),at([(-30*q+60*c-30*d)/T,1-18*q+32*c-15*d,(30*q-60*c+30*d)/T,-12*q+28*c-15*d,192*q*z*z*(1-2*u)/T]),at([(-60*u+180*q-120*c)/T/T,(-36*u+96*q-60*c)/T,(60*u-180*q+120*c)/T/T,(-24*u+84*q-60*c)/T,384*u*z*(1-5*u+5*q)/T/T])];}
  // Its heart in the sign: 0..1, three blows. t: s since the sign began.
  const beat=t=>{let b=0;for(const q of BEATS){const d=t-q;if(d>=0)b=max(b,d<.05?d/.05:Math.exp(-(d-.05)*7.5));}return b;};
  // How far it has come in the leap: of all its way (0..1).
  const leap=k=>.22*k+.78*Math.pow(max(0,k),2.1);
  return {WAKE,LEASH,FEELS,STIRS,DROPS,PACE,LEG,ROUNDS,GATHERS,BEATS,LEAPS,OPENS,GRACE,FROM,ROUND,HIGH,FOLLOW,HIT,KNEE,HEAD,AWAY,CLEAR,GRAZE,TRIED,WRAPS,AFTER,STILL,REST,FELL,HELD,WEAK,LASTS,BIDES,THROWN,CARRIES,DRAWS,SINK,tow,CLAPS,PEELS,HOOKS,RUNS,HEART,between,curve,beat,leap};
})();

// The sails on one of his parts. o: {F(x, y, z): metres to his rock there (FAR where it is not made), spots: [{at: [x, y, z] near the face, out: [x, y, z] the way out}], made(p): is the rock round p there, busy(): something else is just about to strike, again: s, or 0, sleep: s after which one that has done its leaps is rested again (0: only when you have been far off), rand}.
// update(dt, you, him): you: {feet, eye: places, look: where the eye points (unit), n: the wall's way out where you are, held: s you have had a hold, holds: you have one now, aside: you push aside, safe: you are in a camp, weak}; him: {on: he moves, ends: s until he stands, near: he is about to, until: s until he moves, still: s since he moved, rest: thrown or fallen a moment ago, left: s until that is over, drag: what that does to what is loose}.
// list: the sails; events: what happens, {type, c, at, v}. st: 'off' (dead, or its rock is not made), 'hangs', 'stirs', 'drops', 'sails', 'comes', 'gathers', 'leaps', 'wraps', 'carries', 'claps', 'peels', 'home', 'hooks', 'dies'.
function sailHerd(o){
  const R=sailRules,{add,sub,mul,dot,cross,len,unit,mix,mix3,ease,clamp,turned}=sailKit,{min,max,hypot,abs,exp,sin,cos,PI}=Math,F=o.F,made=o.made||(()=>true),busy=o.busy||(()=>false),rand=o.rand||Math.random,Y=[0,1,0];
  const S={turn:null,rest:0,clock:0,look:0,signs:0,hits:0,misses:0,beaten:0},events=[],far=(a,b)=>len(sub(a,b)),tell=(type,c,d)=>events.push({type,c,at:c.p.slice(),v:c.v.slice(),when:S.clock,...d});
  const slope=(p,e=.35)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  // Is there r m of room all along from a to b?
  function open(a,b,r){const l=far(a,b),d=unit(sub(b,a));for(let t=0;t<=l;){const f=F(...add(a,d,t));if(f<r)return false;t+=max(.15,(f-r)*.8);}return true;}
  // From a along d (unit) to the rock: metres, or Infinity. (Close along it for so long that the steps run out: that is rock, too.)
  function rock(a,d,most){let t=0;for(let i=0;i<160;i++){if(t>=most)return Infinity;const f=F(...add(a,d,t));if(f<.015)return t;t+=max(.02,f*.85);}return t;}
  const list=o.spots.map((s,id)=>({id,spot:s,st:'off',t:0,p:s.at.slice(),v:[0,0,0],a:[0,-1,0],x:[1,0,0],g:[0,0,0],o:.02,curl:.12,bare:0,red:0,run:-1,beat:0,pump:9,next:1,bob:0,bv:0,seat:null,dead:false,sleeps:false,since:0,leaps:0,rounds:0,wait:0,q:0,out:0,sway:[0,0,0],sv:[0,0,0],push:[0,0,0],pv:[0,0,0],line:null,path:null,gap:99,inside:0,gone:0,side:id%2?1:-1,body:sailBody(id+1)}));
  // ---------- its place: three claws in the rock, the knot 3.3 m below them, clear of the wall ----------
  const DOWN=3.34;
  function seat(c){
    const n=unit(c.spot.out),a=add(c.spot.at,n,5),d=rock(a,mul(n,-1),12);if(d===Infinity)return false;const T=add(a,n,-d),s=unit(cross(Y,n)),onto=q=>{const b=add(add(T,q),n,1.2),e=rock(b,mul(n,-1),3);return e===Infinity?add(T,q):add(b,n,-e+.02);};
    const hold=[[.13,.02],[-.14,.07],[.01,-.12]].map(([x,y])=>onto(add(mul(s,x),Y,y)));let e=.35;for(;e<2.2;e+=.1){let ok=true;for(const k of [.25,.45,.65,.85,1])if(F(...add(add(T,Y,-DOWN*k),n,e*k))<.24+.18*sin(k*PI*.8)){ok=false;break;}if(ok)break;}
    const l=hypot(DOWN,e),p=add(add(T,Y,-DOWN*DOWN/l),n,e*DOWN/l);c.seat={T,n,hold,p,l:DOWN,a:unit(sub(T,p)),x:s};return true;
  }
  const hung=c=>{const s=c.seat,d=unit(add(add(sub(s.p,s.T),c.sway,1),[0,0,0]));return add(s.T,d,s.l);};
  function hang(c){Object.assign(c,{st:'hangs',t:0,p:c.seat.p.slice(),v:[0,0,0],a:c.seat.a.slice(),x:c.seat.x.slice(),o:.02,curl:.12,bare:0,red:0,run:-1,beat:0,line:null,path:null,rounds:0,inside:0,bob:0,bv:0});c.sway.fill(0);c.sv.fill(0);c.push.fill(0);c.pv.fill(0);if(S.turn===c)S.turn=null;lead(c);c.body.lead({hold:c.seat.hold});c.body.set(40);}
  const go=(c,st,d)=>{c.st=st;c.t=0;tell(st,c,d);};
  // All at their places, shut; all: the dead ones, too.
  function home(all=false){S.turn=null;S.rest=R.REST;for(const c of list){if(!c.seat)continue;if(all)c.dead=false;c.leaps=0;c.sleeps=false;if(c.dead)c.st='off';else hang(c);}events.length=0;}

  // ---------- where it leaps from ----------
  const chest=y=>add(y.feet,Y,1.05);
  function line(y,q){const c=chest(y),D=mul(q,-1),d=rock(c,D,3.6);if(d===Infinity)return null;return {q,D,hit:add(c,D,d),from:add(c,q,R.FROM)};}
  function place(c,y){
    const n=y.n,s=unit(cross(Y,n)),a=chest(y),now=unit(sub(c.p,a)),l=[];for(const side of [-1,1])for(const r of R.ROUND)for(const e of R.HIGH){const A=r*PI/180,E=e*PI/180,q=unit(add(add(mul(n,cos(A)*cos(E)),s,side*sin(A)*cos(E)),Y,sin(E)));l.push({q,k:dot(q,y.look)*1.1+dot(q,now)*.7-abs(e-9)*.004});}
    for(const {q} of l.sort((a,b)=>b.k-a.k)){const L=line(y,q);if(!L||F(...L.from)<2||!open(add(a,q,.7),L.from,.42)||!open(add(a,q,2.4),L.from,1.1))continue;const k=bow(c,L.from,add(mul(q,.5),Y,1.5),L.from);if(k)return {...L,k};}
    return null;
  }
  // One bow from where it is, with the speed it has, to b: of all that keep clear of the rock the one a heavy thing would fly. sure: there is always one: the one that keeps clearest.
  function bow(c,b,vb,{sure=false,pace=R.PACE,least=R.LEG[0],end=1.8}={}){
    const a=c.p.slice(),va=c.v.slice(),n=c.seat.n,s=unit(cross(Y,n));let best=null,cost_=Infinity,k=null,least_=null,most=-Infinity;
    for(const w of [[0,0,0],mul(n,1.8),mul(n,3.6),add(mul(n,1.8),Y,-1.8),add(mul(n,2),Y,1.4),add(mul(n,2.2),s,2.4),add(mul(n,2.2),s,-2.4),mul(n,6),add(mul(n,4),Y,-3)]){
      k={a,va,b:b.slice(),vb,w,T:1};let l=0,p=a;for(let i=1;i<=8;i++){const q=R.curve(k,i/8)[0];l+=far(p,q);p=q;}k.T=max(least,min(R.LEG[1],l/pace));k.len=l;let ok=true,pull=0,slow=99,low=99;
      for(let i=1;i<=14&&(ok||sure);i++){const [q,v,g]=R.curve(k,k.T*i/14);pull=max(pull,len(g));if(i<13)slow=min(slow,len(v));const f=F(...q);low=min(low,f);if(f<min(2.3,.35+i*.22,.35+(14-i)*.35+end))ok=false;}
      const cost=pull*.12+max(0,3-slow)*1.2+abs(l/k.T-pace)*.3;if(ok&&cost<cost_){cost_=cost;best=k;}if(low>most){most=low;least_=k;}
    }
    return best||(sure?least_:null);
  }
  // Rock is in its way to a place: a bow to somewhere in the free air from where that place is nearer, or can be seen: so it goes round him, never through him.
  function about(c,to){
    const l=[],here=far(c.p,to);for(const r of [5,9,14])for(let i=0;i<12;i++){const A=i*PI/6,b=add(c.p,[sin(A)*r,(to[1]-c.p[1])*min(1,r/max(1,here)),cos(A)*r]);if(F(...b)<2.6)continue;l.push({b,k:far(b,to)+(open(b,to,.2)?0:14)});}
    for(const {b} of l.sort((a,b)=>a.k-b.k).slice(0,12)){const d=sub(to,b),k=bow(c,b,mul(unit([d[0],d[1]*.3,d[2]]),3));if(k)return k;}
    return null;
  }
  // A bow round you: out into the free air, from side to side, so that you see it go by.
  function round(c,y){
    const n=y.n,s=unit(cross(Y,n)),a=chest(y);c.side=-c.side;for(const [x,u,e] of [[6.5,-1.5,6.5],[5,1.5,8],[8,.5,5.5],[3,-2,10]]){const b=add(add(add(a,s,c.side*(x+rand())),n,e+rand()*1.5),Y,u+rand()*1.5);if(F(...b)<3)continue;const k=bow(c,b,add(mul(s,c.side*2.6),add(mul(n,2.2),Y,.6)));if(k)return k;}
    return about(c,add(a,n,5))||bow(c,add(add(c.p,slope(c.p,1),6),Y,1),mul(slope(c.p,1),2),{sure:true});
  }
  // In so many s it will be fair (0: it is so now), or Infinity: he moves again too soon, or you do not hold on. him.ends: s until he stands, him.left: s until you are over your fall.
  const soon=(y,him)=>{const w=max(0,him.on?(him.ends??Infinity)+R.STILL:R.STILL-him.still,him.rest?(him.left??Infinity)+.05:0,R.HELD-y.held);return !him.near&&y.holds&&!y.safe&&!y.weak&&!y.away&&him.until-w>R.LASTS?w:Infinity;};
  const fair=(y,him,lasts=R.LASTS)=>!him.on&&!him.near&&!him.rest&&him.still>=R.STILL&&him.until>lasts&&y.holds&&y.held>=R.HELD&&!y.safe&&!y.weak&&!y.away;
  function sails(c,k){c.path=k;c.p=k.a.slice();go(c,'sails');}
  function homeward(c){if(S.turn===c)S.turn=null;c.line=null;c.rounds=0;const s=c.seat;const b=add(add(s.p,s.n,2.0),Y,-.9),vb=add(mul(s.n,-.8),Y,1.9);let k=bow(c,b,vb,{end:.4});c.via=false;if(!k&&(c.ways=(c.ways||0)+1)<9){k=about(c,add(s.p,s.n,4));c.via=!!k;}if(!c.via)c.ways=0;c.path=k||bow(c,b,vb,{sure:true,end:.4});go(c,'home');}

  // ---------- as it sails: it hangs under its own skin, leans into the bow, and rows: a stroke, then it lies on the air ----------
  // Never into the rock, not by a hand: what comes too near is held off it (room: m).
  function apart(c,room){const f=F(...c.p);if(f<room)c.p=add(c.p,slope(c.p,.5),room-f);}
  function ride(c,dt,to=null,w=0,slow=false){
    const k=c.path,[p,v,g]=R.curve(k,c.t);c.pump+=dt;if((c.next-=dt)<=0&&w<.3){c.pump=0;c.next=1.45+.6*rand();tell('rows',c);}const env=ease(0,.15,c.pump)*(1-ease(.18,.52,c.pump));
    c.bv+=(15*env-2.4-3.2*c.bob-1.8*c.bv)*dt;c.bob+=c.bv*dt;const fade=1-ease(k.T-.6,k.T,c.t);c.v=add(v,Y,c.bv*fade);c.p=add(p,Y,c.bob*fade);if(c.st!=='home'||c.via||c.t<k.T-1.2)apart(c,.45);c.g=c.g.map((q,i)=>q+(g[i]-q)*(1-exp(-dt*6)));
    const N=unit([c.g[0]*.75,9.8+c.g[1]*.4,c.g[2]*.75]),sp=len(v),f=sp>.3?mul(v,1/sp):[0,0,0];let a=unit(add(mul(N,-1),f,(.42-1.15*env)*min(1,sp/5)));if(to&&w>0)a=unit(mix3(a,to,w));
    c.a=turned(c.a,a,dt*(w>0?5.5:3.4));roll(c,dt,.30);c.o=toward(c.o,1.0-.46*env,1-exp(-dt*11));c.curl=toward(c.curl,.10+.25*env,1-exp(-dt*8));c.fill=5*(1-env);
  }
  const toward=(v,to,k)=>v+(to-v)*k;
  // Turned about its axis, by q rad/s.
  function roll(c,dt,q){const x=sub(c.x,mul(c.a,dot(c.x,c.a)));c.x=unit(len(x)>.05?x:cross(c.a,Y));c.x=unit(add(c.x,cross(c.a,c.x),q*dt));}
  // What you do in the sign and as it leaps.
  function watch(c,dt,y){const l=c.line;if(!y.holds)l.free+=dt;else l.free=0;if(y.aside)l.tried+=dt;l.went=max(l.went,hypot(y.feet[0]-l.was[0],y.feet[2]-l.was[2]));l.off=l.went>R.AWAY||l.tried>R.TRIED;}

  function step(c,dt,y,him){
    c.t+=dt;c.wait-=dt;c.gap=far(c.p,chest(y));const st=c.st,soft=1-exp(-dt*7);
    if(c.seat&&far(c.seat.p,chest(y))>R.LEASH){c.leaps=0;c.sleeps=false;}
    if(st==='off'){if(!c.dead||!o.again||(c.out-=dt)>0||!c.seat)return;/* a new one comes, from above */c.dead=false;c.leaps=0;c.sleeps=false;Object.assign(c,{o:.95,curl:.1,bare:0,red:0,run:-1,inside:0,rounds:0});c.p=add(add(c.seat.p,c.seat.n,13),Y,12);c.v=add(mul(c.seat.n,-3),Y,-2);c.a=[0,-1,0];lead(c);c.body.lead({hold:null});c.body.set(20);homeward(c);return;}
    // As he moves all that hangs in the air swings a little; struck, it is pushed.
    for(let i=0;i<3;i++){c.pv[i]+=((him.on&&st!=='hangs'&&st!=='wraps'&&st!=='claps'?him.drag[i]*.2:0)-c.push[i]*24-c.pv[i]*5.5)*dt;c.push[i]=clamp(c.push[i]+c.pv[i]*dt,-.7,.7);}
    c.fill=0;c.inside=max(0,c.inside-dt*4);if(st!=='gathers'&&st!=='leaps'&&st!=='wraps'){c.bare=max(0,c.bare-dt*4);c.red=max(0,c.red-dt*3);c.beat=max(0,c.beat-dt*5);}
    if(st==='hangs'||st==='stirs'){
      // It swings from its claws as he moves, and breathes.
      for(let i=0;i<3;i++){if(i===1)continue;c.sv[i]+=((him.on?him.drag[i]*.55:0)-3.6*c.sway[i]-.7*c.sv[i])*dt+.10*sin(S.clock*(1.1+i*.2)+c.id*2)*dt;c.sway[i]+=c.sv[i]*dt;const t=dot(c.sway,c.seat.n);if(t<-.12){for(let j=0;j<3;j++){c.sway[j]-=c.seat.n[j]*(t+.12);c.sv[j]*=.5;}}}
      const was=c.p;c.p=add(hung(c),c.push);c.v=mul(sub(c.p,was),1/max(dt,1e-3));c.a=unit(sub(c.seat.T,c.p));c.o=.02+.022*sin(S.clock*1.35+c.id*2);
      if(st==='stirs'){const k=c.t/R.STIRS,q=ease(0,.4,k);c.o=.02+.14*q+.05*q*sin(c.t*31);c.sv[0]+=c.seat.x[0]*sin(c.t*23)*2.6*q*dt;c.sv[2]+=c.seat.x[2]*sin(c.t*23)*2.6*q*dt;c.fill=3*q;
        if(him.on||him.near||y.away){c.wait=1;c.st='hangs';c.t=0;return;}
        if(c.t>=R.STIRS){c.v=[0,0,0];c.fell=c.p.slice();c.pump=9;c.next=.35;go(c,'drops');}return;}
      if(c.sleeps){if(!o.sleep||S.clock-c.since<o.sleep)return;c.sleeps=false;c.leaps=0;}
      if(c.wait>0||c.gap>(c.spot.near||R.WAKE)||S.rest>0||(c.q-=dt)>0)return;c.q=.15;if(him.on||him.near||him.rest||y.safe||y.away||!(c.gap<R.FEELS&&dot(y.n,c.seat.n)>.2)&&!open(add(c.p,c.seat.n,.5),add(y.eye,y.n,.4),.05))return;go(c,'stirs',{s:R.STIRS});
    }
    else if(st==='drops'){
      // Its knot is heavy: that falls first, the limbs behind it; then the air takes the skin.
      const k=c.t/R.DROPS;c.v=add(add(c.v,Y,-9.8*dt*(1-.55*ease(.6,1,k))),c.seat.n,7*ease(.25,1,k)*dt);if(F(...c.p)<.6)c.v=add(c.v,c.seat.n,20*dt);c.p=add(c.p,c.v,dt);c.o=mix(.12,.74,ease(.45,1,k));c.a=turned(c.a,unit(add(mul(Y,1-1.4*ease(.5,1,k)),c.seat.n,1.1*ease(.3,.9,k))),dt*5);roll(c,dt,.5);
      if(c.t>=R.DROPS){tell('fills',c);sails(c,round(c,y));}
    }
    else if(st==='sails'){
      // It comes as soon as there is time enough for all of it: he stands only some seconds between his steps.
      ride(c,dt);const home_=far(chest(y),c.seat.p)>R.LEASH||y.safe||c.leaps>=(c.spot.runs||R.RUNS);
      if(!home_&&c.t>.9&&(c.rounds>=1||c.leaps)&&(c.q-=dt)<=0&&!S.turn&&S.rest<=R.LEG[0]&&soon(y,him)<R.LEG[1]+R.BIDES&&him.until>R.LASTS+R.LEG[0]&&!busy()){c.q=.2;const L=place(c,y);if(L&&him.until>R.LASTS+L.k.T&&max(soon(y,him),S.rest)<L.k.T+R.BIDES-.2){S.turn=c;c.line=L;c.path=L.k;go(c,'comes');return;}}
      if(c.t<c.path.T)return;c.rounds++;if(home_||c.rounds>R.ROUNDS){homeward(c);return;}
      sails(c,round(c,y));
    }
    else if(st==='comes'){
      // It comes up before you, slower and slower, and turns its open side to you.
      const k=c.path,to=unit(sub(add(chest(y),Y,.42),c.p));ride(c,dt,to,ease(k.T-.95,k.T-.15,c.t));
      if(c.t<k.T||c.t<k.T+R.BIDES&&(S.rest>0||!fair(y,him))&&soon(y,him)<k.T+R.BIDES-c.t)return;/* (it waits before you) */if(S.rest>0||!fair(y,him)||busy()||far(chest(y),c.p)>R.FROM+4||far(chest(y),c.p)<3.6||!open(add(chest(y),to,-.7),c.p,.35)){S.turn=null;sails(c,round(c,y));return;}
      S.signs++;Object.assign(c.line,{was:y.feet.slice(),aim:chest(y),dy:0,free:0,tried:0,went:0,off:false,h:c.p.slice(),vh:c.v.slice(),beats:0});c.run=-1;c.red=c.beat=0;go(c,'gathers',{s:R.GATHERS});
    }
    else if(st==='gathers'){
      const l=c.line,t=c.t;watch(c,dt,y);if(y.holds)l.dy+=clamp(y.feet[1]-l.was[1]-l.dy,-R.FOLLOW*dt,R.FOLLOW*dt);const at=add(add(l.aim,Y,l.dy),Y,.42),D=unit(sub(at,c.p));
      // (He is about to move, or you have lost your hold: it lets be.)
      if(him.on||him.near||him.until<R.GATHERS-t+R.LEAPS+.5||y.safe||y.away||l.free>.9){S.turn=null;tell('leaves',c);c.pump=.1;sails(c,round(c,y));return;}
      const b=c.beat=R.beat(t),in_=ease(0,.30,t);while(l.beats<3&&t>=R.BEATS[l.beats])tell('beat',c,{i:l.beats++});
      c.bare=ease(0,R.OPENS+.08,t);c.red=in_*(.75+.35*t/R.GATHERS);c.run=mix(-.12,1.02,ease(.05,R.GATHERS-.05,t));
      c.o=mix(c.o,mix(.92,.44,in_)-.055*b-.07*ease(.95,1.25,t),1-exp(-dt*16));c.curl=.12;c.fill=12+12*in_+10*b;const sh=.012+.022*ease(.5,1.25,t);l.vh=mul(l.vh,exp(-dt*3.2));l.h=add(add(l.h,l.vh,dt),Y,-.22*dt);
      const was=c.p;c.p=add(add(add(l.h,D,-.85*ease(.75,R.GATHERS,t)),add(mul(c.x,sin(t*97)),cross(c.a,c.x),sin(t*83)),sh),D,.10*b);c.v=mul(sub(c.p,was),1/max(dt,1e-3));c.a=turned(c.a,D,dt*5);roll(c,dt,.18);
      if(t>=R.GATHERS){l.from=c.p.slice();l.D=D;l.at=at;if(l.off)leave(c,y);l.long=max(1.5,far(l.at,l.from)-.75);const d=rock(add(l.from,l.D,1),l.D,22);l.most=d<22?d+1-.22:l.long+5;l.none=d>=22;l.miss=9;l.by=false;go(c,'leaps',{eta:R.LEAPS,D:l.D.slice()});}
    }
    else if(st==='leaps'){
      const l=c.line,late=l.off,was=c.p;watch(c,dt,y);if(l.off&&!late&&c.t<R.LEAPS*.7){const D=l.D;leave(c,y);if(l.D!==D){l.from=add(c.p,l.D,-R.leap((c.t-dt)/R.LEAPS)*l.long);const d=rock(add(c.p,l.D,.5),l.D,18);if(d<18){l.most=R.leap((c.t-dt)/R.LEAPS)*l.long+.5+d-.22;l.none=false;}}}
      const k=c.t/R.LEAPS,gone=min(l.most,l.long*(k<1?R.leap(k):1+(k-1)*1.86));c.p=add(l.from,l.D,gone);c.v=mul(sub(c.p,was),1/max(dt,1e-3));c.a=turned(c.a,l.D,dt*20);roll(c,dt,1.2);
      // First a dart, then its limbs fly open and the air fills it.
      const will=y.holds&&!l.off;c.o=toward(c.o,k<.42?.13:will?.86:.58,1-exp(-dt*(k<.42?26:17)));c.curl=.1;c.bare=max(.5,c.bare-dt*2);c.red=max(.4,c.red-dt*1.2);c.beat=1;c.fill=0;
      const g=R.between(add(was,c.a,.1),add(c.p,c.a,.75),add(y.feet,Y,R.KNEE),add(y.feet,Y,R.HEAD));l.miss=min(l.miss,g);
      if(g<(l.off?R.GRAZE:R.HIT)&&y.holds&&l.free<=0){S.hits++;c.leaps++;S.rest=R.REST;l.q=mul(l.D,-1);l.p0=c.p.slice();tell('hit',c);go(c,'wraps',{s:R.WRAPS});return;}
      // (What it meets on its way stops it, whatever was reckoned before.)
      const f=gone>1?F(...c.p):9,met=f<.14;if(met){c.p=add(c.p,l.D,-min(.6,.22-f));l.none=false;}
      if(!l.by&&dot(sub(c.p,chest(y)),l.D)>0){l.by=true;tell('passes',c,{off:g});}
      if(met||gone>=l.most-1e-6){S.misses++;c.leaps++;S.turn=null;if(l.none){c.v=mul(l.D,8);sails(c,round(c,y));return;}
        l.n=slope(add(c.p,l.D,-.1),.5);l.to=c.p.slice();c.wait=0;go(c,'claps',{n:l.n,D:l.D.slice(),miss:l.miss});}
    }
    else if(st==='wraps'){
      // Closed round you: its open side to the wall, you in it; it draws itself together, twice.
      const l=c.line,k=ease(0,.13,c.t),sq=ease(.10,.32,c.t)-.35*ease(.32,.45,c.t)+.35*ease(.45,.60,c.t),want=add(add(y.eye,l.q,1.16-.20*sq),Y,-.04);c.p=mix3(add(l.p0,add(chest(y),l.aim,-1)),want,k);c.v=[0,0,0];c.a=turned(c.a,mul(l.q,-1),dt*12);c.o=mix(c.o,.92-.16*sq,1-exp(-dt*20));c.curl=mix(c.curl,.72+.12*sq,1-exp(-dt*12));c.fill=10-14*sq;c.bare=max(0,c.bare-dt*9);c.red=mix(c.red,.22,1-exp(-dt*12));c.run=.8;c.beat=exp(-(((c.t-.16)/.07)**2))+exp(-(((c.t-.52)/.07)**2));c.inside=ease(0,.16,c.t);
      if(c.t>=R.WRAPS||!y.holds&&c.t>.12){const n=y.n,T=R.THROWN,w=sub(l.q,mul(n,dot(l.q,n))),s=hypot(w[0],w[2])>.1?unit([w[0],0,w[2]]):[0,0,0];S.rest=R.REST;l.off0=sub(c.p,y.eye);tell('tears',c,{at:chest(y),n,v:[n[0]*T[0]+s[0]*T[1],T[2],n[2]*T[0]+s[2]*T[1]]});go(c,'carries');}
    }
    else if(st==='carries'){
      // It holds you as you fall, opens over you like a sail, and lets go.
      const l=c.line,k=c.t/R.CARRIES,was=c.p;c.p=add(add(add(y.eye,l.off0,1+.9*k),Y,1.1*k*k),y.n,.7*k);c.v=mul(sub(c.p,was),1/max(dt,1e-3));c.a=turned(c.a,unit(add(mul(Y,-1),y.n,-.25)),dt*4.2);c.o=toward(c.o,1.02,1-exp(-dt*9));c.curl=toward(c.curl,.1,1-exp(-dt*9));c.fill=16*k;c.inside=1-ease(0,.5,k);
      if(c.t>=R.CARRIES){S.turn=null;c.v=add(mul(y.n,3.5),Y,2.2);c.pump=0;c.next=.9;c.rounds=0;sails(c,round(c,y));}
    }
    else if(st==='claps'){
      // Flat on the rock where you were, every limb; it slides down a little, wet.
      const l=c.line,k=c.t;c.a=turned(c.a,mul(l.n,-1),dt*22);c.o=toward(c.o,1.22,1-exp(-dt*30));c.curl=.02;c.p=add(add(l.to,l.n,.03+.07*exp(-k*20)*cos(k*50)),Y,-.30*ease(.10,.42,k)*.6);c.v=[0,0,0];if(k>=R.CLAPS){l.to=c.p.slice();go(c,'peels',{n:l.n});}
    }
    else if(st==='peels'){
      // Its middle comes off first; skin and claws hold on, then they let go, one after the other.
      const l=c.line,k=c.t/R.PEELS,was=c.p;c.p=add(add(l.to,l.n,1.9*k*k*(1.6-.6*k)),Y,-.5*k*k);c.v=mul(sub(c.p,was),1/max(dt,1e-3));apart(c,.45*ease(.45,.95,k));c.o=mix(1.2,.34,ease(.1,.95,k));c.curl=mix(.02,.5,ease(0,.6,k));if(c.t>=R.PEELS){c.v=add(mul(l.n,5.2),Y,-1.6);c.pump=9;c.next=.5;c.rounds=0;tell('fills',c);sails(c,round(c,y));}
    }
    else if(st==='home'){
      const k=c.path;ride(c,dt,c.seat.a,c.via?0:ease(k.T-.75,k.T,c.t));if(c.t>=k.T){if(c.via)homeward(c);else go(c,'hooks');}
    }
    else if(st==='hooks'){
      // Its claws reach the rock; it hangs, swings, shuts.
      const k=c.t/R.HOOKS,s=c.seat;if(c.t-dt<=0||!c.from){c.from=c.p.slice();c.v0=c.v.slice();}const w=ease(0,.62,k),was=c.p,q=add(c.from,c.v0,c.t*exp(-c.t*3)),sw=add(s.p,s.n,.30*sin(c.t*4.2)*exp(-c.t*2.2)*ease(.3,.6,k));c.p=mix3(q,sw,w);c.v=mul(sub(c.p,was),1/max(dt,1e-3));c.a=turned(c.a,unit(sub(s.T,c.p)),dt*6);{const x=sub(s.x,mul(c.a,dot(s.x,c.a)));c.x=unit(mix3(c.x,x,soft));}c.o=toward(c.o,mix(.60,.02,ease(.30,.95,k)),1-exp(-dt*9));c.curl=.2*(1-k);
      if(c.t>=R.HOOKS){c.from=null;Object.assign(c,{st:'hangs',t:0,line:null,path:null,rounds:0,bob:0,bv:0});c.sway=sub(c.p,s.p);c.sway[1]=0;c.sv.fill(0);tell('shut',c);if(c.leaps>=(c.spot.runs||R.RUNS)){c.sleeps=true;c.since=S.clock;}else c.wait=2;}
    }
    else if(st==='dies'){
      // Everything flies open, then nothing holds it any more: it falls, limp.
      c.v=add(c.v,Y,-9.8*dt);const sp=len(c.v);c.v=mul(c.v,exp(-dt*(.21*sp*(c.t>.25?1:.4))));c.p=add(c.p,c.v,dt);const f=F(...c.p);if(f<.5){const n=slope(c.p,.4);c.p=add(c.p,n,.5-f);const q=dot(c.v,n);if(q<0)c.v=add(c.v,n,-1.35*q);c.v=mul(c.v,.985);}
      c.o=c.t<.16?toward(c.o,1.45,1-exp(-dt*32)):toward(c.o,.80,1-exp(-dt*2.2));c.a=turned(c.a,unit(add(mul(c.v,-1),[sin(c.t*1.3+c.id),0,cos(c.t*1.7)],1.5+2.5*exp(-c.t))),dt*(c.t<.2?.5:3.2));roll(c,dt,5.4*ease(.2,1.6,c.t));/* (it turns as it falls, as a winged seed does) */c.bare=max(.12,c.bare-dt*1.5);c.gone=ease(.15,.9,c.t);c.red=max(0,1-c.t*2.5);c.beat=max(0,1-c.t*5);
      if(c.t>9||far(c.p,y.eye)>110){c.st='off';c.out=o.again||0;}
    }
  }
  // Its way leaves alone who has got away.
  function leave(c,y){
    const l=c.line,D=l.D;let g=9,w=null;for(const h of [R.KNEE,.7,1.1,1.5,R.HEAD]){const v=sub(add(y.feet,Y,h),c.p),q=sub(v,mul(D,dot(v,D))),m=len(q);if(m<g){g=m;w=m>.02?mul(q,1/m):null;}}
    if(g>=R.CLEAR)return;if(!w)w=unit(cross(D,Y));const at=add(l.at,w,g-R.CLEAR),to=unit(sub(at,c.p));l.D=to;l.at=at;
  }
  // ---------- its body follows ----------
  function lead(c){c.body.lead({p:add(c.p,c.st==='hangs'||c.st==='stirs'||c.st==='wraps'||c.st==='claps'?[0,0,0]:c.push),a:c.a,x:c.x,o:c.o,curl:c.curl,fill:c.fill||0,tense:c.st==='gathers'?ease(0,.3,c.t):c.st==='leaps'||c.st==='claps'?1:c.st==='wraps'?.4:0,bare:c.bare,pulse:c.beat});}
  const face=[0,0,0];
  function flesh(c,dt,y){
    const st=c.st,b=c.body;if(st==='off')return;lead(c);
    // Its claws: held while it hangs; as it comes home they reach for their holes.
    let hold=null;if(st==='hangs'||st==='stirs')hold=c.seat.hold;else if(st==='hooks'&&c.t>.30){const k=ease(.30,.62,c.t);hold=c.seat.hold.map((q,i)=>k<1?mix3(b.limb(i,1),q,k):q);}
    const wall=st==='claps'||st==='peels'||st==='wraps'||st==='dies'&&c.t>.2;if(wall){const n=st==='dies'?slope(c.p,.4):st==='wraps'?y.n:c.line.n;face[0]=n[0];face[1]=n[1];face[2]=n[2];}
    b.lead({hold,stiff:st==='dies'&&c.t>.18?max(.20,1-(c.t-.18)*5):1,rock:wall&&(st!=='dies'||F(...c.p)<4)?F:null,n:wall?face:b.n,ball:st==='wraps'||st==='carries'&&c.t<.2?{p:y.eye,r:.40}:null});
    // (Asleep and far off: every second time.)
    const calm=st==='hangs'&&c.t>1.5&&abs(c.pv[0])+abs(c.pv[1])+abs(c.pv[2])<.05;if(calm&&c.gap>18){c.skip=(c.skip||0)+dt;if(c.skip<.032)return;b.step(c.skip,true);c.skip=0;}else b.step(dt,calm);
    if(!b.ok()){b.set(30);S.lost=(S.lost||0)+1;}
  }

  // ---------- struck ----------
  const bare=c=>c.st==='gathers'&&c.t>=R.OPENS||c.st==='leaps'&&c.t<R.GRACE;
  // The nearest of them along a ray (unit d): {dist, foe, at, out: its way out there, soft: its red middle, bare; shut: true: a pickaxe comes back from it}, or null.
  function rayHit(a,d){let b=null;for(const c of list){if(c.st==='off'||c.st==='wraps')continue;const h=c.body.ray(a,d,bare(c)?R.HEART:0);if(h&&(!b||h.t<b.dist))b={dist:h.t,foe:c,at:add(a,d,h.t),out:h.n,soft:h.what==='heart',what:h.what,shut:true};}return b;}
  // how: 'pick' or 'gun'; way: which way it is struck. -> true: its red middle: it is dead. Else the skin takes the ball, gives way, a wave runs through it, and nothing else. (One that sleeps is awake then.)
  function strike(h,how,way=[0,0,0]){
    const c=h.foe;if(c.st==='dies'||c.st==='off')return false;
    if(how==='gun'&&h.soft&&bare(c)){S.beaten++;c.dead=true;if(S.turn===c)S.turn=null;S.rest=max(S.rest,1);c.v=add(mul(way,4.2),Y,1.6);c.body.dent(h.at,way,1.6);c.path=null;c.gone=0;go(c,'dies',{at:h.at,d:way});return true;}
    const at=h.at||c.p;c.body.dent(at,way,how==='gun'?1:.45);for(let i=0;i<3;i++)c.pv[i]+=way[i]*(how==='gun'?1.7:.7);if(c.st==='hangs'){for(let i=0;i<3;i++)if(i!==1)c.sv[i]+=way[i]*1.1;c.sleeps=false;if(c.leaps>=(c.spot.runs||R.RUNS))c.leaps=0;c.wait=c.q=0;}tell('thud',c,{how,at,n:h.out,d:way,what:h.what});return false;
  }
  function update(dt,y,him){
    S.clock+=dt;S.rest=max(0,S.rest-dt);S.env=y;S.him=him;
    if((S.look-=dt)<=0){S.look=.3;for(const c of list)if(!c.seat&&!c.none&&made(c.spot.at)){if(seat(c))hang(c);else c.none=true;}}
    for(const c of list){step(c,dt,y,him);flesh(c,dt,y);}
  }
  // A strike that is under way: from the sign on, until it is over.
  const strikes=()=>list.some(c=>c.st==='gathers'||c.st==='leaps'||c.st==='wraps');
  // (For trying out: it is rested and looks for you at once.)
  const wake=c=>{c.sleeps=false;c.leaps=0;c.wait=c.q=0;};
  return {list,events,stats:S,made,update,home,rayHit,strike,wake,strikes,place,open,slope,rock,seat,chest,bare};
}

function sail(level,list,o={}){const demo=level.demo;level.sails={list,play:null};level.demo=(scene,p,fight)=>sailPlay(scene,p,fight,level,list,o,demo(scene,p,fight));return level;}
// (To try it on him: ?level=veteran&sail=1; ?level=journey&climb=head&sail=1, also foot, knee, hip, core; sail=2: two of them.)
sail.try=(level,n,id)=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],l=q.camps?q.camps[0]:q.ledges[0],P={scar:[[-11,20],[9,24]]}[q.id]||[[-5,17],[5.5,22]];return sail(level,P.slice(0,n).map(([a,b])=>({u:(q.camps?l.u:journeyRock.at(q).at0(l.v+b))+a,v:l.v+b,wall:q.id})));};

// ---------- in the game: where they are, what they do to you, what you do to them (browser only) ----------
function sailPlay(scene,p,fight,level,list,o,room){
  const R=sailRules,{sin,cos,min,max,hypot,exp}=Math,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  // (m: a Matrix4's elements: a place, a way, told in another frame.)
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  // ---------- one herd for each wall. H.to: your frame -> his part's metres, H.fro: back. (On the small leg both are the same: there it is he who stands still.) ----------
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]),wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];
  const perils=level.perils=level.perils||[],others=()=>perils.some(q=>q.who!=='sail'&&q.on())||!!room.cover&&!!room.cover.onYou&&room.cover.onYou()>0;
  function herdsOf(list){
    const all=new Map();for(const e of list){const q=wall(e);if(!all.has(q))all.set(q,[]);all.get(q).push(e);}
    return [...all].map(([q,es])=>{const H=herd(q,es);H.look=typeof sailLook!=='undefined'?sailLook(scene,level,H):null;return H;});
  }
  function herd(q,es){
      const n=q&&body?body.part(q.part):null,H={q,n,own:null,to:I,fro:I,on:n===null},wide=n!==null?giantSkin.wide(0):0;
      const F=n===null?level.F:(x,y,z)=>H.own?near.own(H.own,x,y,z):giantSkin.FAR,cube=(x,y,z)=>[x,y,z].map(v=>Math.floor(v/wide));
      const made=n===null?()=>true:([x,y,z])=>{const l=[];for(const a of [-2,2])for(const b of [-4,-2,0,1])for(const c of [-2,2])l.push(cube(x+a,y+b,z+c));return near.made({part:n,cubes:l});};
      Object.assign(H,sailHerd({F,made,busy:others,again:o.again||0,sleep:o.sleep||0,spots:es.map(e=>({...e,at:place(q,e.u,e.v),out:outward(q,e.u,e.v)}))}));return H;
  }
  const herds=herdsOf(list),tried=new Map();
  // For the level editor. set: another list, at once. fits: '' it hangs well there; 'far': his rock is not made there yet; 'rock': there is none; 'narrow': no room to hang, or none before it to sail.
  function set(l){hush();for(const H of herds)if(H.look)H.look.off();herds.splice(0,herds.length,...herdsOf(l));level.sails.list=l;}
  function fits(e){
    const q=wall(e);if(!tried.has(q))tried.set(q,herd(q,[e]));const H=tried.get(q),c=H.list[0];if(!turn(H))return 'far';Object.assign(c.spot,{at:place(q,e.u,e.v),out:outward(q,e.u,e.v)});
    if(!H.made(c.spot.at))return 'far';if(!H.seat(c))return 'rock';const {T,n,p}=c.seat,off=[0,1,2].reduce((a,i)=>a+(p[i]-T[i])*n[i],0),at=k=>p.map((v,i)=>v+n[i]*k);return off>1.7||!H.open(at(.6),at(9),1.2)?'narrow':'';
  }
  const hush=()=>herds.forEach((H,h)=>{if(H.look)H.look.halt();H.list.forEach((c,i)=>say('partLoop','sail'+h+'/'+i,null,0));});
  perils.push({who:'sail',on:()=>herds.some(H=>H.strikes())});
  function turn(H){if(H.n===null)return true;const q=near.parts.get(H.n);H.own=q||null;H.on=!!(q&&q.e);if(H.on){H.to=q.at.elements;H.fro=q.back.elements;}return H.on;}
  // ---------- the pickaxe, the revolver ----------
  const other=level.foes;
  level.foes={
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const H of herds)if(H.on){const h=H.rayHit(spot(H.to,a),way(H.to,d));if(h&&(!b||h.dist<b.dist))b={...h,herd:H,sail:true};}return b;},
    shoot(h,how){if(!h.sail)return other.shoot(h,how);const d=[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)],dead=h.herd.strike(h,how==='pick'?'pick':'gun',way(h.herd.to,d));if(!dead){fight.state.hit=0;if(!herds.some(H=>H.strikes()))tell(3,1.8);/* (the sign's line stays) */}/* (no mark of a hit: it has done nothing) */return dead;}};
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=[0,0,0,0,0];let hint=-1,left=0;
  level.hints.splice(own,0,'It turns to you: three beats of its heart, then it leaps. Shoot its red middle, <kbd>F</kbd>, or move aside: <kbd>A</kbd> or <kbd>D</kbd>','It has closed over you!','Quick click: catch the wall','Bulletproof, but for its red middle: that is bare only before it leaps','It lets go and sails. Hold on, watch it');
  const tell=(i,s)=>{if(told[i]++<TAUGHT){hint=i;left=s;}};level.part=q=>left>0?own+hint:part?part(q):0;level.urgent=()=>left>0||!!urgent&&urgent();
  // ---------- each step ----------
  // rest: s since you were thrown or fell; tow: it held you, that draws you along the wall; held: s you have had a hold.
  const him={on:false,near:false,until:Infinity,still:9,ends:0,rest:false,left:0,drag:[0,0,0]},tow={t:0,s:0,n:[0,0,0]},kick={k:0,x:0,z:0};let rest=0,fell=false,held=0,puts=near?near.S.puts||0:0,anew=false,thrown=body?body.jolts.thrown:0,clock=0;
  if(level.moves){const on=level.moves.on;level.moves.on=(e,d)=>{if(e==='swept')fell=true;return on(e,d);};}
  if(body)body.moves.push(m=>{tow.n=way(m,tow.n);});
  function giant(dt){
    const M=body?body.jolts.M:room.course.M,t=M.S.t,on=M.S.moves.some(q=>q.t0<=t);him.on=on;him.near=!on&&!!M.tell();him.still=on?0:him.still+dt;him.drag=M.S.air||M.S.drag;him.ends=on?M.S.moves.reduce((a,q)=>max(a,q.t0+q.m.end-t),0):0;
    const next=M.jolts().filter(j=>j.wait>0).reduce((a,j)=>min(a,j.wait),Infinity);him.until=min(next,body?(body.S.here<0||body.S.walk.rate<=0||body.S.calm?Infinity:body.jolts.until()):room.course.due??Infinity);
  }
  function fair(dt){
    const m=C().mode,air=m==='free'&&!p.ground;if(body&&body.jolts.thrown!==thrown){thrown=body.jolts.thrown;fell=true;}if(air&&p.vy<-R.FELL||m==='save'||m==='scrape')fell=true;
    if(fell){rest=R.REST;if(!air&&m!=='save'&&m!=='scrape')fell=false;}else rest=max(0,rest-dt);him.rest=rest>0||fell;him.left=fell?Infinity:rest;
  }
  const none=new Set(),keys=()=>typeof game!=='undefined'&&game&&game.keys||none,you={};
  function climber(H){
    const s=C(),l=s.hands.filter(h=>h.st==='stuck'),rope=!!(room.sticks&&room.sticks.swinging),glides=!!(room.chute&&room.chute.open),holds=!rope&&!glides&&(s.mode==='hang'||s.mode==='free'&&!!p.ground);
    let n=s.n||l[0]&&l[0].n;if(!n){const g=level.normal(p.x,p.y+1.1,p.z,.4),k=hypot(g[0],g[2])||1;n={x:g[0]/k,z:g[2]/k};}
    const at=spot(H.to,[p.x,p.y,p.z]);let safe=false;if(H.q&&H.q.camps||level.safeAt)safe=level.safeAt?level.safeAt(p):(([u,v])=>H.q.camps.some(c=>hypot(u-c.u,v-c.v-1)<5.5))(journeyRock.at(H.q).uv(...at));
    return Object.assign(you,{feet:at,eye:spot(H.to,[p.x,p.y+(p.eye||1.68),p.z]),look:way(H.to,[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)]),n:way(H.to,[n.x,0,n.z]),holds,held,aside:keys().has('KeyA')!==keys().has('KeyD'),weak:s.mode==='hang'&&s.stam<R.WEAK,safe,away:rope||glides});
  }
  // It tears you off the wall.
  function torn(H,e){
    const v=way(H.fro,e.v);climb.fling({x:v[0],y:v[1],z:v[2]});p.jumpWait=0;for(const h of C().hands)h.cool=0;tow.t=R.DRAWS;tow.s=0;tow.n=way(H.fro,e.n);fell=true;kick.k=1;kick.x=v[0]/5;kick.z=v[2]/5;if(room.shake)room.shake.k=max(room.shake.k,2.2);tell(2,1.6);
  }
  function update(dt){
    room.update(dt);clock+=dt;left=max(0,left-dt);
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;for(const H of herds)H.home(anew);anew=false;rest=R.REST;fell=false;held=0;}else if(!near&&anew){anew=false;for(const H of herds)H.home(true);}
    warmed();if(body&&body.S.wait)return;giant(dt);fair(dt);{const s=C();held=s.mode==='hang'||s.mode==='free'&&p.ground?held+dt:0;}
    for(const H of herds){if(!turn(H))continue;const y=climber(H);H.update(dt,y,him);
      for(const e of H.events.splice(0)){
        const at=spot(H.fro,e.at),far=hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z),jolt=k=>{if(room.shake)room.shake.k=max(room.shake.k,k);};
        if(e.type==='tears')torn(H,e);else if(e.type==='gathers')tell(0,R.GATHERS+.3);else if(e.type==='wraps'){tell(1,R.WRAPS);jolt(1.8);}else if(e.type==='stirs')tell(4,2);else if(e.type==='dies'&&hint===0)left=0;
        else if(e.type==='claps')jolt(1.5/(1+.4*far));else if(e.type==='passes')jolt(.8/(1+e.off));
        if(H.look)H.look.on(e);hear(e,at);}
    }
  }
  // ---------- heard: from its side, less far off ----------
  let warm=.8;function warmed(){if(warm>clock||typeof sailSound==='undefined')return;warm=sailSound.warm()?clock+.07:Infinity;}
  const off=at=>hypot(at[0]-p.x,at[1]-p.y-1.4,at[2]-p.z),side=at=>{const x=at[0]-p.x,z=at[2]-p.z,l=hypot(x,at[1]-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};
  function hear(e,at){if(typeof sailSound==='undefined')return;const h=sailSound.heard(e,off(at));if(h)say('part',h.x,{v:h.v,wait:h.wait,pan:side(at),rate:sailSound.RATE});}
  function flaps(){if(typeof sailSound==='undefined')return;herds.forEach((H,h)=>H.list.forEach((c,i)=>{const flies=H.on&&!/^(off|hangs|stirs|claps|wraps)$/.test(c.st),at=flies?spot(H.fro,c.p):null,f=sailSound.flaps(flies?hypot(...c.v):0,at?off(at):99);if(f.x)say('partLoop','sail'+h+'/'+i,f.x,f.v>.01?f.v:0,at?side(at):0,f.pitch,sailSound.RATE);}));}
  function key(code){if(code==='Minus')anew=true;return room.key(code);}
  // It has held you as you fell: you sink slowly at first, along the wall.
  const air=new THREE.Ray();
  function drag(dt){if(room.drag)room.drag(dt);if(!(tow.t>0))return;tow.t-=dt;tow.s+=dt;if(p.ground||climb.active){tow.t=0;return;}const g=level.normal(p.x,p.y+1.1,p.z,.4),l=hypot(g[0],g[2]);if(l>.2)tow.n=[g[0]/l,0,g[2]/l];air.origin.set(p.x,p.y+1.4,p.z);air.direction.set(-tow.n[0],0,-tow.n[2]);[p.vx,p.vy,p.vz]=R.tow([p.vx,p.vy,p.vz],tow.n,level.rayDistance(air),tow.s,dt);}
  let then=performance.now();
  const play=Object.assign(Object.create(room),{sails:{herds,him,you,tow,get rest(){return rest;},get told(){return told;}},update,key,drag,
    halt(){room.halt();hush();},
    off(){hush();for(const H of herds)if(H.look)H.look.off();},/* (the frame of The Veteran takes a part of him away: veteran-layers.js) */
    view(camera){
      room.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;flaps();
      if(kick.k>.004){kick.k*=exp(-dt*5);const k=kick.k,t=clock*38;camera.rotation.z+=.12*k*cos(t*.55)*(kick.x*cos(p.yaw)-kick.z*sin(p.yaw)>0?-1:1);camera.rotation.x+=.05*k*sin(t*.8);}
      for(const H of herds){const on=turn(H);if(H.look)H.look.view(camera,dt,on);}
    }});
  Object.assign(level.sails,{play:play.sails,set,fits});return play;
}
if(typeof module!=='undefined')module.exports={sailRules,sailHerd,sail};
