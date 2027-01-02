'use strict';
// THE WATCH LAMP (?level=lamp; &lamp=1 on ?level=veteran): an old war machine that still stands guard on him, nobody behind it: on a long iron neck a great lamp, under it a heavy machine gun, its belt runs along the neck. Its light goes a fixed way over the rock; whoever it meets is shot at.
// watchLamp(level, list, o): hangs it into a level, beside whatever stands there, as giantBolts does (veteran-bolts.js): call it once, after giantFoes, giantBolts, tornArmour. How it looks: foe-lamp-look.js, sounds: foe-lamp-sound.js, its room: foe-lamp-room.js, is there cover enough: foe-lamp-covers.js.
//   list: {u, v} in the wall's own numbers (journey-rock.js), wall: its id if not the first one; or {x, y, z, n: [x, z]}: a place on the rock and the way out of it (a level that stands still). turn: degrees it is turned about the upright (0); long: how far out of the rock its head hangs (7 m).
//     Where its light goes: way: [[aside, up, s] ..]: metres from where it stands, how long it rests there; or by numbers: side (-1: left, 1: right), off, over: the middle of what it watches, m aside and up; wide, high: how much of the rock; pace: m/s.
//   In the same list: {cover: true, u, v ..}: a rib of iron to hide behind, {wood: true, ..}: old boards: they hold two bursts. o.again: s after which a pulled belt hangs there again (its room).
// Its glass can be shot: dark for a while. The gun is bulletproof; its belt can be pulled out with the pick, up behind it: then it is silent for good. Nobody has to: from cover to cover one gets past it.
// lampRules: when it does what, whom it can hit, how it is stopped (pure, Node-tested: foe-lamp-tests.js). Its own metres: x along the wall to the right, y up, z out of it, 0 where it goes into the rock.
const lampRules=(()=>{
  const {sin,cos,abs,min,max,hypot,sqrt,exp,PI,atan2,asin,acos,floor,ceil}=Math,D2=PI/180;
  const mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  // ---------- its form, as far as the rules need it ----------
  // A, B, C: shoulder, elbow, end of the neck; P: what the head turns about: from there the light goes out. DRUM: how thick the lamp is, how far it reaches back and forth; GUN: so far under P it lies, so long is it before that.
  const LONG=7,joints=(l=LONG)=>({A:[0,.35,.5],B:[0,3.35,l*.46],C:[0,3.5,l],P:[0,1.7,l]}),DRUM=[.78,-.82,.74],LENS=.62,GUN=[1.04,1.98];
  const way=(yaw,pitch)=>[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],look=(P,p)=>{const d=plus(p,P,-1),l=hypot(...d)||1;return {yaw:atan2(d[0],d[2]),pitch:asin(d[1]/l),far:l};};
  // Its three ways for a yaw and a pitch: D: where it looks, X: to its left hand, W: its own up.
  const axes=(yaw,pitch)=>{const D=way(yaw,pitch),X=[cos(yaw),0,-sin(yaw)];return {D,X,W:cross(D,X)};};

  // ---------- when ----------
  // MEET: so long its light must lie on you; SIGN: then it stops, turns red, the belt is pulled in: so long until the first shot (s). BURST: so many shots, one each RATE s; PAUSE between two; LOST: so long it goes on shooting at where you vanished; SEEK: then it looks round there.
  const MEET=.7,SIGN=.6,BURST=[7,8,6],RATE=.085,PAUSE=.5,LOST=2.5,SEEK=6,DARK=20,BLIND=1,FLICK=1.5,BELL=4;
  // WIDTH: half as wide is its light at the glass (m), SPREAD: so much wider with each metre; EYE: once it has you it looks that many times farther round. It reaches from NEAR to FAR (m from its head), so far down, up and to each side of straight out (behind it is its own neck).
  const WIDTH=.58,SPREAD=.062,EYE=1.9,NEAR=5.5,FAR=36,DOWN=-72*D2,UP=48*D2,ASIDE=151*D2;
  // How it turns: as a heavy thing on a spring: OMEGA (1/s), a little too far each time (ZETA); no faster than TURN (rad/s).
  const OMEGA=7.5,ZETA=.62,TURN=1.5,PACE=4.2,HOLD=.7;
  // ---------- whom it hits ----------
  // Its shots walk towards you: the first burst ends SHORT m before you, always. From the second on it reaches you: whoever has stayed is hit; whoever climbs on faster than CHASE (m/s) keeps ahead of it a while longer. SPEED of a bullet (m/s).
  const SHORT=.95,CHASE=.78,SPEED=150,GATHER=.32;
  // A bullet hits whoever it passes no farther off than this (m aside, m up or down of his middle).
  const WIDE=.36,HIGH=.72,passes=(from,dir,p)=>{const w=plus(p,from,-1),k=dot(w,dir),q=plus(w,dir,-k),a=hypot(q[0],q[2])/WIDE,b=q[1]/HIGH;return k>0&&a*a+b*b<1?k:0;};
  // After a fall, or a hit, none for CALM s, and only at one who has held on or stood for HELD s. What a hit does: along the bullet's way, out of the wall, up (m/s).
  const CALM=2.6,HELD=.35,KNOCK=2.6,OFF=1.5,LIFT=2.4;
  // PULLS: so many strikes of the pick pull the belt out. HOLDS: so many bursts old boards hold.
  const PULLS=2,HOLDS=2,OUT_=1.9,TALL=2.5,THIN=.09;
  // OPEN: wherever its light meets you a place where it does not is no farther than that (m). See foe-lamp-covers.js.
  const OPEN=5;

  // ---------- where its light goes ----------
  // knots: [{p: [x, y, z], hold: s} ..] in its own metres, a ring. -> {T: s for one round, at(t): the place it looks at then, knots, turns: when it leaves each}.
  function path(knots,pace=PACE){
    const l=[],turns=[];let t=0;knots.forEach((a,i)=>{const b=knots[(i+1)%knots.length],h=a.hold??HOLD,m=max(.8,far(a.p,b.p)/pace*1.18);turns.push(t+h);l.push({a:a.p,b:b.p,t0:t+h,m});t+=h+m;});
    return {T:t,knots,turns,at(s){s=(s%t+t)%t;let i=0;while(i<l.length-1&&s>=l[i].t0+l[i].m)i++;const q=l[i],k=min(1,max(0,(s-q.t0)/q.m)),r=min(.5,.55/q.m),v=1/(1-r),e=k<r?v*k*k/(2*r):k>1-r?1-v*(1-k)*(1-k)/(2*r):v*(k-r/2);/* (it starts and stops slowly) */return [mix(q.a[0],q.b[0],e),mix(q.a[1],q.b[1],e),mix(q.a[2],q.b[2],e)];}};
  }
  // By numbers: a piece of the rock, gone over in a zigzag from its foot to its top. -> [[aside, up, hold] ..]
  const sweep=({side=-1,off=17,over=-4,wide=11,high=15}={})=>{const n=max(2,Math.round(high/5)),l=[];for(let i=0;i<=n;i++)l.push([side*(off+(i%2?-.5:.5)*wide),over+(i/n-.5)*high,i===0||i===n?1:HOLD]);return l;};
  // How far p is off the middle of its light: 1: at the rim; Infinity: behind it.
  const inLight=(P,D,p)=>{const w=plus(p,P,-1),z=dot(w,D);return z<=0?Infinity:hypot(...plus(w,D,-z))/(WIDTH+SPREAD*z);};
  const reaches=q=>q.far>NEAR&&q.far<FAR&&q.pitch>DOWN&&q.pitch<UP&&abs(q.yaw)<ASIDE;

  // ---------- what is solid ----------
  const box=(x,y,z,a,b,c,r)=>{const p=abs(x)-a+r,q=abs(y)-b+r,s=abs(z)-c+r,m=max(p,q,s);return m<=0?m-r:hypot(max(p,0),max(q,0),max(s,0))-r;};
  const rod=(x,y,z,a,b,r)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],p=x-a[0],q=y-a[1],s=z-a[2],k=max(0,min(1,(e[0]*p+e[1]*q+e[2]*s)/dot(e,e)));return hypot(p-e[0]*k,q-e[1]*k,s-e[2]*k)-r;};
  // The plate it is bolted to him with, a small floor of iron under it (its top at y FLOOR: one can stand there), the chest its belt comes from, the neck. DECK: that floor: x to each side, z from, to. BELT: where the pick can take the belt: from the chest up to the first roller, in the bow it hangs in (foe-lamp-look.js); belt(o, d): m along a ray to it, toBelt(q): m from a place to it.
  const FLOOR=-1.05,DECK=[1.75,-.5,1.8],CHEST=[1.05,-.58,.52],BELT=[[1.05,-.12,.50],[.68,.57,1.30],[.46,1.93,1.76]],belt=(o,d,r=.24)=>min(meets(o,d,BELT[0],BELT[1],r),meets(o,d,BELT[1],BELT[2],r)),toBelt=q=>min(rod(...q,BELT[0],BELT[1],0),rod(...q,BELT[1],BELT[2],0));
  function mount(J,x,y,z){
    const m=max(abs(x)-2.6,-3.4-y,y-4.4,z-J.C[2]-1.4);if(m>1.2)return m;
    let d=box(x,y-.35,z-.10,1.05,1.15,.22,.03);d=min(d,box(x,y-FLOOR+.06,z-(DECK[1]+DECK[2])/2,DECK[0],.06,(DECK[2]-DECK[1])/2,.02),box(x-CHEST[0],y-CHEST[1],z-CHEST[2],.50,.45,.42,.04));
    for(const s of [-1,1])d=min(d,rod(x,y,z,[s*1.45,FLOOR-.1,1.6],[s*1.2,FLOOR-1.75,-.2],.07));
    return min(d,rod(x,y,z,J.A,J.B,.30),rod(x,y,z,J.B,J.C,.24),hypot(x-J.A[0],y-J.A[1],z-J.A[2])-.46);
  }
  // Metres to what of it moves, as it is now. what: 'glass' or 'iron'.
  let what='iron';
  function head(S,x,y,z){
    const P=S.P,p=[x-P[0],y-P[1],z-P[2]],r=hypot(...p);what='iron';if(r>3.6)return r-3;const {D,X,W}=axes(S.yaw,S.pitch),a=dot(p,X),b=dot(p,W),c=dot(p,D),q=hypot(a,b);
    // (The lamp; its glass lies a hand deep in its rim.)
    let d;{const u=q-DRUM[0],v=max(DRUM[1]-c,c-DRUM[2]);d=u>0&&v>0?hypot(u,v):max(u,v);}
    if(q<LENS+.03&&c>DRUM[2]-.12){const g=c-(DRUM[2]-.10);if(g<d+.12){d=g;what='glass';}}
    let k=min(box(a,b+GUN[0],c+.28,.20,.24,.72,.03),rod(a,b,c,[0,-GUN[0],.4],[0,-GUN[0],GUN[1]],.15));if(k<d){d=k;what='iron';}
    {const s=p[0]*cos(S.yaw)-p[2]*sin(S.yaw),t=p[0]*sin(S.yaw)+p[2]*cos(S.yaw);k=min(box(abs(s)-.93,p[1]-.45,t,.08,.62,.17,.02),box(s,p[1]-1.06,t,1.0,.10,.20,.02),box(s,p[1]-1.4,t,.2,.36,.2,.02));if(k<d){d=k;what='iron';}}
    return d;
  }
  // Where a ray (unit d) passes it no farther off than r: metres along the ray, or Infinity.
  function meets(o,d,a,b,r){const e=plus(b,a,-1),w=plus(o,a,-1),A=dot(e,e),B=dot(e,d),C=dot(e,w),D=dot(d,w),q=A-B*B;let s=q>1e-6?max(0,min(1,(C-B*D)/q)):0;const t=max(0,dot(plus(plus(a,e,s),o,-1),d)),p=plus(o,d,t);s=max(0,min(1,dot(plus(p,a,-1),e)/A));return far(p,plus(a,e,s))<r?t:Infinity;}
  // Where a ray first strikes it (o, unit d: its own metres): {t, what} or null.
  function struck(S,o,d,most=90){
    const c=[0,1,S.P[2]*.55],p=plus(o,c,-1),b=dot(p,d),k=b*b-dot(p,p)+81;if(k<0)return null;const w=sqrt(k);if(w<b)return null;
    for(let t=max(0,-b-w),i=0;t<min(most,w-b)&&i<400;i++){const x=o[0]+d[0]*t,y=o[1]+d[1]*t,z=o[2]+d[2]*t,e=mount(S.j,x,y,z),m=head(S,x,y,z),is=what;if(min(e,m)<.02)return {t,what:m<e&&is==='glass'&&dot(d,way(S.yaw,S.pitch))<-.2?'glass':'iron'};t+=max(.02,min(e,m)*.9);}
    return null;
  }
  // ---------- covers ----------
  // A rib of his armour, or old boards, edge on in the rock: metres to it (c: m: its middle, X: through it, N: out of the rock, l, h: half as long, how high).
  const scale=(c,x,y,z)=>{const a=x-c.m[0],b=y-c.m[1],e=z-c.m[2],l=hypot(a,b,e)-hypot(c.l,c.h/2)-.1;return l>1.5?l:box(a*c.X[0]+e*c.X[2],b,a*c.N[0]+e*c.N[2],c.thin,c.h/2,c.l,.03);};
  // A bullet strikes boards: burst: which one it belongs to. True: that was too much.
  const batter=(c,burst)=>{c.t=0;if(c.last!==burst){c.last=burst;c.hits++;}return c.off=c.hits>HOLDS;};

  // ---------- one of them ----------
  // st: 'way' (its light goes its way), 'sign' (it has you: red, the belt), 'fires', 'seek' (it looks for you), 'bell' (it shoots at a bell), 'dark' (its glass is broken). t: s in this; w: how far on its way (s); met: so long its light has lain on you; aim: where it takes you to be; n, i, burst: the shots of a burst, which one, which burst; air: bullets on their way.
  // red, glow: its light (0..1); kick, feed: the gun's jerk, how many cartridges have gone through; hot: how hot its barrel is; mute: its belt is out.
  const make=(q={},P=null)=>{const j=joints(q.long),S={q,j,P:j.P,path:P,st:'way',t:0,w:0,yaw:0,pitch:-.2,vy:0,vp:0,met:0,aim:null,seen:false,look:0,lost:0,n:0,i:0,burst:0,wait:0,air:[],red:0,glow:1,kick:0,feed:0,hot:0,pulls:0,mute:false,dry:0,shots:0,hits:0,signs:0,meets:0,smashed:0,gun:[0,0,1],back:0,events:[]};if(P){const l=look(S.P,P.at(0));S.yaw=l.yaw;S.pitch=l.pitch;}return S;};
  const say=(S,type,o)=>S.events.push({type,...o});
  // Where its gun is, where it points: at a place, as far as its cradle lets it (GIVE, rad).
  const GIVE=15*D2,breech=S=>plus(S.P,axes(S.yaw,S.pitch).W,-GUN[0]),muzzle=S=>plus(breech(S),S.gun,GUN[1]),point=(S,to)=>{const D=way(S.yaw,S.pitch),g=unit(plus(to,breech(S),-1)),a=acos(max(-1,min(1,dot(D,g))));return a<=GIVE?g:unit(plus(D,unit(plus(g,D,-dot(g,D))),Math.tan(GIVE)));};
  function steer(S,p,dt,quick=1){
    const to=look(S.P,p),yaw=max(-ASIDE,min(ASIDE,to.yaw)),pitch=max(DOWN,min(UP,to.pitch)),o=OMEGA*quick;
    for(const [k,v,t] of [['yaw','vy',yaw],['pitch','vp',pitch]]){S[v]+=(o*o*(t-S[k])-2*ZETA*o*S[v])*dt;S[v]=max(-TURN,min(TURN,S[v]));S[k]+=S[v]*dt;}
    return hypot((yaw-S.yaw)*cos(pitch),pitch-S.pitch);
  }
  const go=(S,st)=>{S.st=st;S.t=0;S.met=0;S.look=0;};
  function alarm(S,at){go(S,'sign');S.aim=[...at];S.signs++;S.lost=0;S.belt=false;S.stand=[S.yaw,S.pitch];say(S,'sign',{at:S.P});}
  function seek(S){go(S,'seek');S.n=0;S.spot=null;say(S,'lost',{at:S.P});}
  // dt; e: {you: your middle, or null (nobody to shoot at: in the air, not there), at: your middle wherever you are, air: you are in the air, holds: s you have held on or stood, sees(from, to): nothing between, land(from, dir): {to, in: 'rock', 'iron', 'wood' or '' (nothing), n: the way out there}, side(you): along the rock, from where the shots come walking,
  //   move: which of his moves is on, or null, rest: s without an attack, busy: another danger is at you}.
  function step(S,dt,e){const n=max(1,ceil(dt*100-1e-6));for(let i=0;i<n;i++)one(S,dt/n,e);}
  function one(S,dt,e){
    S.t+=dt;S.kick*=exp(-dt*24);S.hot*=exp(-dt*.35);
    for(let i=S.air.length-1;i>=0;i--)if((S.air[i].t-=dt)<=0)lands(S,S.air.splice(i,1)[0],e);
    const you=e.you,can=!!you&&S.glow>.4&&reaches(look(S.P,you)),has=S.st==='sign'||S.st==='fires';
    if((S.look-=dt)<=0){S.look=.04;S.seen=can&&inLight(S.P,way(S.yaw,S.pitch),you)<(has?EYE:1)&&e.sees(S.P,you);}if(!can)S.seen=false;
    const red=has||S.st==='bell'?1:0;S.red+=max(-dt*3,min(dt*11,red-S.red));
    const free=!e.move&&e.rest<=0&&!e.busy&&e.holds>HELD;
    if(S.st==='way'||S.st==='seek'){
      if(S.seen&&S.met===0&&S.t>.1){S.meets++;say(S,'meet',{at:S.P});}
      S.met=S.seen?min(MEET,S.met+dt):max(0,S.met-dt*1.5);if(S.met>=MEET&&free)return alarm(S,you);
    }
    if(S.st==='way'){
      // (Its way stands still until it is back on it: so it is always the same.)
      const p=S.path.at(S.w),was=S.path.turns.findIndex(t=>S.w%S.path.T<t);if(steer(S,p,dt)<5*D2){S.w+=dt;if(S.path.turns.findIndex(t=>S.w%S.path.T<t)!==was)say(S,'knot',{at:S.P});}
      S.gun=point(S,plus(S.P,way(S.yaw,S.pitch),30));
    }else if(S.st==='sign'){
      if(S.seen){S.aim=toward(S.aim,you,CHASE*1.3*dt);}
      if(S.t<.10){S.vy*=exp(-dt*30);S.vp*=exp(-dt*30);S.yaw+=S.vy*dt;S.pitch+=S.vp*dt;}else steer(S,S.aim,dt,1.3);S.gun=point(S,plus(S.P,way(S.yaw,S.pitch),30));
      if(!S.belt&&S.t>.14){S.belt=true;say(S,'belt',{at:breech(S)});}
      if(S.t>=SIGN){go(S,'fires');S.n=0;S.wait=0;S.burst=0;S.dry=0;S.lost=0;}
    }else if(S.st==='fires'){
      if(S.seen){S.lost=0;S.aim=toward(S.aim,you,CHASE*dt*(1+GATHER*max(0,S.burst-2)));}else if((S.lost+=dt)>LOST)return seek(S);
      steer(S,S.aim,dt);bursts(S,dt,e);
    }else if(S.st==='bell'){
      steer(S,S.aim,dt,1.2);if(!S.belt&&S.t>.14){S.belt=true;say(S,'belt',{at:breech(S)});}if(S.t>SIGN)bursts(S,dt,e);else S.gun=point(S,S.aim);if(S.t>SIGN+S.rings&&S.n===0)seek(S);
    }else if(S.st==='seek'){
      // It looks at where you were, to both sides, above and under it: a second each.
      if(S.t>SEEK){go(S,'way');say(S,'back',{at:S.P});return;}
      const l=[[0,0],[-2.8,.5],[2.6,.9],[.3,2.8],[-.4,-2.6],[0,0]][min(5,S.t|0)],d=unit(plus(S.aim,S.P,-1)),x=unit(cross([0,1,0],d));steer(S,plus(plus(S.aim,x,l[0]),[0,1,0],l[1]),dt,1.15);S.gun=point(S,plus(S.P,way(S.yaw,S.pitch),30));
    }else if(S.st==='dark'){
      // Blind: it shoots on for BLIND s, anywhere; then its head sinks. Before the end it flickers, and burns again.
      if(S.t<BLIND){S.yaw+=S.vy*dt;S.pitch+=S.vp*dt;S.vy+=(cos(S.t*17)*9-S.vy*3)*dt;S.vp+=(sin(S.t*23)*8-S.vp*3)*dt;S.yaw=max(-ASIDE,min(ASIDE,S.yaw));S.pitch=max(DOWN,min(UP,S.pitch));S.wait-=dt;if(S.wait<=0&&!S.mute){S.wait+=RATE;const a=S.i++;shoot(S,e,plus(plus(S.P,way(S.yaw,S.pitch),20),[sin(a*2.4)*3.2,cos(a*1.7)*3,cos(a*3.1)*3]),true);}}
      else steer(S,plus(S.P,way(S.stand[0],min(-.62,S.stand[1])),20),dt,.35);
      const left=DARK-S.t;S.glow=left>FLICK?max(0,S.glow-dt*14):left>0?(sin(left*47)*sin(left*31+1)>.15*left?.75-.3*left:.05):1;if(left<FLICK&&left+dt>=FLICK)say(S,'flick',{at:S.P});
      if(left<=0){go(S,'way');say(S,'light',{at:S.P});}
    }
    if(S.st!=='dark')S.glow=min(1,S.glow+dt*3);
  }
  const toward=(a,b,k)=>{const l=far(a,b);return l<=k?[...b]:plus(a,plus(b,a,-1),k/l);};
  // Its bursts; while he moves it cannot hold its aim and is silent.
  function bursts(S,dt,e){
    if(e.move&&S.n){S.n=0;S.wait=PAUSE;}S.wait-=dt;if(!S.n)S.gun=point(S,S.aim);if(S.wait>0||e.move)return;
    if(S.mute){if(S.dry<3){S.dry++;S.wait=.17;S.kick=.35;say(S,'dry',{at:breech(S)});}return;}
    if(!S.n){S.n=BURST[S.burst%BURST.length];S.burst++;S.i=0;S.id=(S.id||0)+1;S.come=comes(S,e);S.wait=0;}
    const f=S.i/(S.n-1),bell=S.st==='bell',seen=S.seen||bell;
    // How far before you it strikes. The first burst: never you. Not seen: back and forth over where you were.
    const d=S.burst===1&&!bell?mix(4.4,SHORT,f):!seen?1.4*cos(PI*f)*(S.burst%2?1:-1):max(0,mix(S.burst===2?2.5:1.7,-.6,f)),a=S.i*2.399+S.burst;
    shoot(S,e,plus(plus(S.aim,S.come,d),[sin(a)*.10,cos(a*1.7)*.10,0]),S.burst===1&&!bell);
    S.i++;S.wait+=RATE;if(S.i>=S.n){S.n=0;S.wait=PAUSE;}
  }
  // From where they come walking: who climbs away is chased from behind (never does he climb into them); who stays: along the rock, from its side, a little from below.
  function comes(S,e){const d=e.you?plus(S.aim,e.you,-1):[0,0,0];return hypot(...d)>.18?unit(d):e.side?e.side(S.aim):[0,-1,0];}
  function shoot(S,e,to,misses){
    S.gun=point(S,to);const from=muzzle(S),l=e.land(from,S.gun),d=far(l.to,from);S.kick=1;S.feed++;S.hot=min(1,S.hot+.045);S.shots++;
    S.air.push({t:min(.3,d/SPEED),from,dir:S.gun,l,d,misses,burst:S.id||0});say(S,'shot',{at:from,to:l.to,dir:S.gun,in:l.in});
  }
  function lands(S,b,e){
    // (Something stood before you: it ends there. Whom the lamp itself cannot see is not hit at all, though a shoulder may stick out: hidden is hidden.)
    const k=e.at&&!e.air&&!e.move&&!b.misses&&(S.st==='fires'||S.st==='bell')&&e.rest<=0?passes(b.from,b.dir,e.at):0;
    if(k&&k<b.d+.9&&e.sees(S.P,e.at)){S.hits++;S.air.length=0;say(S,'hit',{at:e.at,dir:b.dir});seek(S);return;}
    say(S,'land',{at:b.l.to,dir:b.dir,in:b.l.in,n:b.l.n,burst:b.burst});
  }
  // ---------- what stops it ----------
  // Its glass is shot: true: it is dark now.
  function smash(S){if(S.st==='dark')return false;S.stand=[S.yaw,S.pitch];go(S,'dark');S.n=0;S.wait=.12;S.i=0;S.seen=false;S.smashed++;say(S,'smash',{at:plus(S.P,way(S.yaw,S.pitch),DRUM[2])});return true;}
  // The pick takes the belt. True: that was the last of it: silent for good.
  function pull(S){if(S.mute)return false;S.pulls++;if(S.pulls<PULLS){say(S,'pull',{left:PULLS-S.pulls});return false;}S.mute=true;S.n=0;S.dry=0;say(S,'mute',{});return true;}
  // A bell rings (at: its own metres): it shoots at that for s seconds.
  function hear(S,at,s=BELL){if(S.st==='dark'||!reaches(look(S.P,at)))return false;if(S.st==='bell'){S.t=min(S.t,SIGN);S.aim=[...at];S.rings=s;return true;}alarm(S,at);S.st='bell';S.burst=0;S.n=0;S.wait=0;S.dry=0;S.rings=s;return true;}
  function again(S){const p=S.path,q=S.q;for(const k in S)delete S[k];Object.assign(S,make(q,p));}
  return {LONG,joints,DRUM,LENS,GUN,MEET,SIGN,BURST,RATE,PAUSE,LOST,SEEK,DARK,BLIND,FLICK,BELL,WIDTH,SPREAD,EYE,inLight,NEAR,FAR,DOWN,UP,ASIDE,TURN,PACE,HOLD,SHORT,CHASE,SPEED,WIDE,HIGH,passes,CALM,HELD,KNOCK,OFF,LIFT,PULLS,HOLDS,OUT_,TALL,THIN,OPEN,FLOOR,DECK,CHEST,BELT,belt,toBelt,path,sweep,reaches,mount,head,struck,meets,scale,batter,look,way,axes,breech,muzzle,point,make,step,smash,pull,hear,again,box,rod,ease,mix,dot,plus,cross,unit,far,get what(){return what;}};
})();

// ==================== where its light ends ====================
// lampEye(P, reach): how far its light gets each way, asked of the rock once and kept: so its light has true shadows, and costs no picture of its own. reach(d): metres to what stops it on the way d (unit, its own metres).
// A map of NU x NV: yaw from -SIDE to SIDE, pitch from LOW to HIGH, STEP rad apart; 0: not asked yet. fill(d, r, n): asks round d, up to r rad off, n places at most -> how many it did; forget(p, r): what stands there has changed.
const lampEye=(P,reach)=>{
  const {cos,sin,abs,min,max,floor,ceil,PI,hypot,atan2,asin}=Math,STEP=.4*PI/180,SIDE=156*PI/180,LOW=-80*PI/180,HIGH=54*PI/180,NU=ceil(2*SIDE/STEP),NV=ceil((HIGH-LOW)/STEP),D=new Float32Array(NU*NV),E={STEP,SIDE,LOW,HIGH,NU,NV,D,dirty:false,asked:0,roll:0};
  const ask=(i,j)=>{const a=-SIDE+(i+.5)*STEP,b=LOW+(j+.5)*STEP;E.asked++;return max(.01,reach([sin(a)*cos(b),sin(b),cos(a)*cos(b)]));};
  E.fill=(d,r,n)=>{const a=atan2(d[0],d[2]),b=asin(max(-1,min(1,d[1]))),j0=max(0,floor((b-r-LOW)/STEP)),j1=min(NV-1,ceil((b+r-LOW)/STEP));let k=0;
    for(let j=j0;j<=j1&&k<n;j++){const h=LOW+(j+.5)*STEP-b,w=Math.sqrt(max(0,r*r-h*h))/max(.2,cos(LOW+(j+.5)*STEP)),i0=max(0,floor((a-w+SIDE)/STEP)),i1=min(NU-1,ceil((a+w+SIDE)/STEP));for(let i=i0;i<=i1&&k<n;i++){const o=j*NU+i;if(D[o]===0){D[o]=ask(i,j);k++;}}}
    if(k)E.dirty=true;return k;};
  // Some of what it knows round d is asked again (on the walking giant his rock near you is there only after a while).
  E.check=(d,r,n)=>{const a=atan2(d[0],d[2]),b=asin(max(-1,min(1,d[1])));for(let q=0;q<n;q++){E.roll=(E.roll+.6180339887)%1;const t=(E.roll*7919%1)*2*PI,s=r*Math.sqrt(E.roll),i=floor((a+cos(t)*s/max(.2,cos(b))+SIDE)/STEP),j=floor((b+sin(t)*s-LOW)/STEP);if(i<0||j<0||i>=NU||j>=NV)continue;const o=j*NU+i,v=ask(i,j);if(abs(v-D[o])>.12){D[o]=v;E.dirty=true;}}};
  E.forget=(p,r)=>{const d=[p[0]-P[0],p[1]-P[1],p[2]-P[2]],l=hypot(...d),w=atan2(r,l),a=atan2(d[0],d[2]),b=asin(d[1]/l),k=w/max(.2,cos(b));for(let j=max(0,floor((b-w-LOW)/STEP));j<=min(NV-1,ceil((b+w-LOW)/STEP));j++)for(let i=max(0,floor((a-k+SIDE)/STEP));i<=min(NU-1,ceil((a+k+SIDE)/STEP));i++)D[j*NU+i]=0;E.dirty=true;};
  E.at=d=>{const i=floor((atan2(d[0],d[2])+SIDE)/STEP),j=floor((asin(max(-1,min(1,d[1])))-LOW)/STEP);return i<0||j<0||i>=NU||j>=NV?0:D[j*NU+i];};
  return E;
};

// ==================== in a level ====================
// It hangs itself round level.demo, level.surface, level.rayHit, level.mayEdge, level.foes; on the walking giant it is one more solid beside what is there (near.js: S.more).
// In shared files one line each, marked // LAMP: journey.js (who stands on its floor does not slide off as on iron), level.js, world.js, index.html, veteran.js (the trial word).
function watchLamp(level,list,o={}){
  const plates=[...o.covers||[],...list.filter(q=>q.cover||q.wood)];list=list.filter(q=>!q.cover&&!q.wood);
  const R=lampRules,{hypot,min,max,abs,sin,cos,sqrt,PI,random}=Math,{dot,plus,cross,unit}=R;
  const frame=q=>{const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],J=w?journeyRock.at(w):null,n=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),t=(q.turn||0)*PI/180,Z=[n[0]*cos(t)+n[2]*sin(t),0,n[2]*cos(t)-n[0]*sin(t)];return {w,J,X:cross([0,1,0],Z),Z};};
  // Where each stands, in his part's metres: at: where it goes into the rock, X, Y, Z: its own ways. out(x, y): how far the rock stands out there, told in its own metres.
  const all=list.map((q,i)=>{
    const {w,J,X,Z}=frame(q),b={i,q,X,Y:[0,1,0],Z,at:[q.x,q.y,q.z],part:w?w.part:null},rock=J?(x,y,z)=>x*w.n[0]+z*w.n[1]-J.high(x*w.s[0]+z*w.s[1],y):level.stone;
    if(J){const l=[];for(const e of [-1.2,0,1.2])for(const f of [-1.2,0,1.2])l.push(J.high(q.u+e,q.v+f));l.sort((a,c)=>a-c);const h=l[l.length>>1]+(q.out||0);b.at=[w.n[0]*h+w.s[0]*q.u,q.v,w.n[1]*h+w.s[1]*q.u];}
    b.own=P=>{const d=[P[0]-b.at[0],P[1]-b.at[1],P[2]-b.at[2]];return [dot(d,X),d[1],dot(d,Z)];};b.world=([x,y,z])=>[b.at[0]+X[0]*x+Z[0]*z,b.at[1]+y,b.at[2]+X[2]*x+Z[2]*z];b.into=v=>[dot(v,X),v[1],dot(v,Z)];b.away=v=>[X[0]*v[0]+Z[0]*v[2],v[1],X[2]*v[0]+Z[2]*v[2]];
    b.out=(x,y,from=7)=>{let z=from;for(let k=0;k<160&&z>-34;k++){const d=rock(...b.world([x,y,z]));if(d<.01)break;z-=max(.02,min(3,d*.7));}return z;};
    // Its way: the places on the rock it looks at, one after the other.
    b.knots=(q.way||R.sweep(q)).map(([x,y,h])=>({p:[x,y,b.out(x,y,6)+.4],hold:h}));b.S=R.make(q,R.path(b.knots,q.pace||R.PACE));return b;
  });
  // Ribs of iron and old boards to hide behind, on the same part of him: {u, v, wall} or {x, y, z, n}: where it stands in the rock, its middle; out, h, turn (degrees).
  const covers=plates.map((q,i)=>{const {w,J,X,Z}=frame(q),out=q.out||R.OUT_,g=J?J.high(q.u,q.v):0,at=J?[w.n[0]*g+w.s[0]*q.u,q.v,w.n[1]*g+w.s[1]*q.u]:[q.x,q.y,q.z];
    return {i,q,part:w?w.part:null,X,N:Z,h:q.h||R.TALL,l:(out+.5)/2,out,m:plus(at,Z,(out-.5)/2),wood:!!q.wood,thin:q.wood?.11:R.THIN,hits:0,last:-1,off:false,t:9};});
  let last=null;const irons=(x,y,z,most=1e9)=>{let d=most;last=null;for(const c of covers){if(c.off)continue;const e=R.scale(c,x,y,z);if(e<d){d=e;last=c;}}return d;};
  const S={fx:null,rung:0,rings:0,hit:0,shake:0,rest:0,holds:0,fell:false,told:0,dark:0,out:0},say=(k,v=1,at=null,o)=>{if(typeof audio!=='undefined'&&audio.part&&typeof lampSound!=='undefined'){const h=heard(v,at);audio.part(lampSound.next(k),{...h,rate:lampSound.RATE,...o});}};
  let body=null,p=null,room=null,mine=-2,near=null,was=null,rocks=null;
  // How loud, from which side: at: a place of his part.
  function heard(v,at){if(!at||!p)return {v,pan:0};const q=here(at),d=[q.x-p.x,q.y-p.y-1.6,q.z-p.z],l=hypot(...d)||1;return {v:v/(1+max(0,l-4)/22),pan:l<2?0:(d[0]*cos(p.yaw)-d[2]*sin(p.yaw))/l};}
  const on=()=>!body||body.S.here===mine&&!body.S.wait,at=q=>body?[q.x+body.S.at.x,q.y+body.S.at.y,q.z+body.S.at.z]:[q.x,q.y,q.z],here=P=>body?{x:P[0]-body.S.at.x,y:P[1]-body.S.at.y,z:P[2]-body.S.at.z}:{x:P[0],y:P[1],z:P[2]};
  // ---------- what is solid ----------
  // Metres to the nearest of them: a place of that part, in its metres. most: what is as far off as that is not asked for. hot: what it was: {b, cover, what}.
  let hot=null;
  function F(x,y,z,most=1e9){
    let d=most;for(const b of all){const a=x-b.at[0],c=y-b.at[1],e=z-b.at[2],l=sqrt(a*a+c*c+e*e)-b.S.P[2]-3;if(l>=d)continue;if(l>2.5){d=min(d,l);continue;}
      const X=a*b.X[0]+e*b.X[2],Z=a*b.Z[0]+e*b.Z[2],t=min(R.mount(b.S.j,X,c,Z),hypot(X-b.S.P[0],c-b.S.P[1]-.2,Z-b.S.P[2])-1/* (its head: nobody gets into it, whichever way it looks) */);if(t<d){d=t;hot={b,what:'iron'};}}
    const e=irons(x,y,z,d);if(e<d){d=e;hot={b:all[0],cover:last,what:last.wood?'wood':'iron'};}return d;
  }
  // What one of them is at a place of yours, or null: none there, or his rock is nearer.
  function whose(q,most=.16){if(!on())return null;const P=at(q);hot=null;const d=F(P[0],P[1],P[2],most);const h=hot;return h&&d<most&&!(rocks&&rocks(P[0],P[1],P[2])<d-.02)?h:null;}
  level.more=level.more||[];level.more.push(F);// (a level that stands still asks these itself: foe-lamp-room.js)
  const surface=level.surface,may=level.mayEdge;
  level.surface=(q,n)=>{const w=whose(q);return w?{kind:w.what==='iron'?'bronze':'wood',tile:-1,lean:n.y<-.3}:surface(q,n);};
  // (Onto its floor one is lifted, not onto the edge of a cover or its neck.)
  level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;const w=whose({x,y:y-.05,z},.2);if(!w)return true;if(w.cover||!w.b)return false;const q=w.b.own(at({x,y,z}));return abs(q[0])<R.DECK[0]&&q[2]<R.DECK[2]&&abs(q[1]-R.FLOOR)<.12;};

  // ---------- what it sees, where it shoots ----------
  // rocks: metres to the bare rock of him (without these here).
  const solid=()=>rocks=rocks||(body?(x,y,z)=>{const q=near.parts.get(mine);if(!q)return 8;const d=near.own(q,x,y,z);return was&&was.part===mine?min(d,was.F(x,y,z,d)):d;}:level.stone);
  const G=[0,0,0],grad=(P,e=.12,f=rocks)=>{const [x,y,z]=P;G[0]=f(x+e,y,z)-f(x-e,y,z);G[1]=f(x,y+e,z)-f(x,y-e,z);G[2]=f(x,y,z+e)-f(x,y,z-e);return unit(G);};
  const march=(a,d,most,from=0)=>{for(let t=from;t<most;){const x=a[0]+d[0]*t,y=a[1]+d[1]*t,z=a[2]+d[2]*t,e=irons(x,y,z,rocks(x,y,z));if(e<.02)return t;t+=max(.05,e*.85);}return Infinity;};
  const sees=(b,from,to)=>{const A=b.world(from),d=plus(b.world(to),A,-1),l=hypot(...d);return march(A,d.map(v=>v/l),l-.5)===Infinity;};
  function land(b,from,dir){const A=b.world(from),d=b.away(dir),t=march(A,d,70);if(t===Infinity)return {to:b.own(plus(A,d,70)),in:'',n:[0,0,1]};const P=plus(A,d,t),c=irons(...P,.12)<.12?last:null;if(c)return {to:b.own(P),in:c.wood?'wood':'iron',cover:c,n:b.into([-d[0],0,-d[2]])};const n=grad(P,.3),s=surface(here(P),{x:n[0],y:n[1],z:n[2]});return {to:b.own(P),in:s.kind==='bronze'?'iron':s.kind==='wood'?'wood':'rock',n:b.into(n)};}
  // From where the shots come walking: along the rock, from its side, a little from below.
  function side(b,you){const P=b.world(you),n=grad(P,.3),l=hypot(n[0],n[2])||1,t=[n[2]/l,0,-n[0]/l],k=dot(plus(b.world(b.S.P),P,-1),t)<0?-1:1;return b.into(unit([t[0]*k,-.62,t[2]*k]));}

  // ---------- each step ----------
  const M=()=>body?body.jolts.M:room.giant?room.giant.M:room.course?room.course.M:null;
  const others=()=>(level.busy||[]).some(f=>f!==busy&&f())||(level.perils||[]).some(q=>q.who!=='lamp'&&q.on())||!!(room.cover&&room.cover.onYou&&room.cover.onYou())||!!(room.herds&&room.herds.some(H=>H.pack.list.some(c=>c.st==='crouch'||c.st==='leap'))),busy=()=>all.some(b=>b.S.st==='fires'||b.S.st==='sign');(level.busy=level.busy||[]).push(busy);(level.perils=level.perils||[]).push({who:'lamp',on:busy});/* (one danger at a time: the one list of all) */
  function you(dt){
    const s=room.climb.state,m=s.mode,hangs=m==='hang'||room.climb.active&&s.footed,stands=p.ground&&m==='free',swings=!!(room.sticks&&room.sticks.swinging),glides=!!(room.chute&&room.chute.open);
    if(!hangs&&!stands){if(p.vy<-6||m==='save'||m==='scrape')S.fell=true;S.holds=0;}else S.holds+=dt;
    if(S.fell){S.rest=R.CALM;if(hangs||stands)S.fell=false;}else S.rest=max(0,S.rest-dt);
    const q=at({x:p.x,y:p.y+(p.crouch?.6:1.05),z:p.z});return {P:q,air:!hangs&&!stands,on:(hangs||stands)&&!swings&&!glides};
  }
  let puts=null;
  function step(dt){
    S.shake*=Math.exp(-dt*6);S.rings=max(0,S.rings-dt);if(!on())return;solid();
    if(body&&(near.S.puts||0)!==puts){puts=near.S.puts||0;S.rest=R.CALM;S.holds=0;for(const c of covers)if(c.hits)c.hits=0,c.off=false,mended(c);}
    const y=you(dt),m=M(),tell=m?m.tell():null,other=others();
    // (Boards that were shot to pieces stand there again: where it is played over and over, some time later, nobody near.)
    for(const c of covers){c.t+=dt;if(c.hits&&o.again&&c.t>(c.off?o.again:40)&&hypot(...plus(y.P,c.m,-1))>6)c.hits=0,c.off=false,c.t=9,mended(c);}
    for(const b of all){
      const q=b.own(y.P),e=b.e=b.e||{sees:(a,c)=>sees(b,a,c),land:(a,d)=>land(b,a,d),side:a=>side(b,a)};
      e.at=q;e.air=y.air;e.you=y.on?q:null;e.holds=S.holds;e.move=tell&&tell.on?tell.q:null;e.rest=S.rest;e.busy=other||all.some(a=>a!==b&&(a.S.st==='sign'||a.S.st==='fires'));R.step(b.S,dt,e);
      b.pull=m?b.into(m.S.drag):null;for(const v of b.S.events.splice(0))tells(b,v);
      if(o.again&&b.S.mute&&(b.idle=(b.idle||0)+dt)>o.again&&hypot(q[0],q[1],q[2]-2)>9){b.idle=0;b.S.mute=false;b.S.pulls=0;say('belt',.6,b.world(b.S.P));if(b.look)b.look.tell({type:'again'});}
      lit(b);
    }
  }
  // How far its light gets, each way: asked round where it looks, a little before it comes there; at first the whole of its way, a piece each picture.
  const LIT=.135;/* (rad: as wide as its light is 8 m off) */
  function lit(b){
    const s=b.S;if(!b.eye){const rest=body?200:0;b.eye=lampEye(s.P,d=>{const t=march(b.world(s.P),b.away(d),R.FAR+8,.9);return t===Infinity?R.FAR+20:t;});b.ahead=rest;}
    const D=R.way(s.yaw,s.pitch);let n=b.eye.fill(D,LIT,600);
    if(b.ahead!==null&&!body){const a=performance.now();while(performance.now()-a<4){const P=s.path.at(b.ahead);n+=b.eye.fill(unit(plus(P,s.P,-1)),LIT,300);b.ahead+=.05;if(b.ahead>s.path.T){b.ahead=null;break;}}}
    if(body)b.eye.check(D,LIT*.8,40);
  }
  const mended=c=>{for(const b of all)if(b.eye)b.eye.forget(b.own(c.m),c.l+c.h/2+.6);};
  // (The climbing room's chips and dust: a room built on it may have an fx of its own.)
  const chipsOf=r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;};
  function bits(P,n,k,o){const f=S.fx;if(!f)return;const q=here(P);f.chips(q,n,k,o);if(k>2)f.dust(q,n,Math.ceil(k/4),{size:.14,life:1.2});}
  const WOOD=()=>random()<.5?[.46,.40,.31]:[.30,.26,.20];let bang=0;
  function tells(b,v){
    const P=v.at?b.world(v.at):b.world(b.S.P),D=v.dir?b.away(v.dir):[0,0,0],n={x:-D[0],y:0,z:-D[2]},gun=b.world(R.breech(b.S));
    if(v.type==='shot'){say('shot',1.35,P);S.shake=max(S.shake,.55/(1+hypot(here(P).x-p.x,here(P).z-p.z)*.05));}
    else if(v.type==='land'){
      const q=here(P),l=hypot(q.x-p.x,q.y-p.y-1,q.z-p.z);if(v.in==='rock'){const m=b.away(v.n),N={x:m[0],y:m[1],z:m[2]};say('rock',.9,P);bits(P,N,9,{size:.05,life:1.2,speed:3.6});if(S.fx)S.fx.chips(q,N,3,{size:.10,life:1.5,speed:4.4,up:1.4});}
      else if(v.in==='iron'){say('iron',.8,P);if(sparks)sparks(q);}
      else if(v.in==='wood'){say('wood',.9,P);for(let i=0;i<2;i++)bits(P,n,6,{size:.03+.02*i,life:1.2,speed:3.2,tint:WOOD()});const c=covers.find(c=>!c.off&&c.wood&&R.scale(c,...P)<.3);if(c&&R.batter(c,v.burst)){say('crack',1.1,P);mended(c);for(let i=0;i<5;i++)bits(plus(c.m,[0,(i/4-.5)*c.h,0]),n,9,{size:.07,life:1.5,speed:2.4,tint:WOOD()});}}
      if(v.in)S.shake=max(S.shake,.9/(1+l*.5));}
    else if(v.type==='hit'){S.hit++;knock(b,D);say('hit',1);S.shake=1.5;}
    else if(v.type==='sign'){say('sign',1.1,gun);say('turn',.6,P);S.told++;}
    else if(v.type==='belt'){say('belt',1.2,gun);}
    else if(v.type==='meet')say('meet',.7,P);
    else if(v.type==='knot')say('knot',.5,P,{pitch:.94+.12*random()});
    else if(v.type==='lost'){say('turn',.5,P);say('knot',.5,gun,{wait:.2});}
    else if(v.type==='back')say('turn',.45,P,{pitch:.9});
    else if(v.type==='dry')say('dry',.9,gun);
    else if(v.type==='smash'){say('glass',1.3,P);S.dark=5;if(S.fx){const f={x:D[0],y:0,z:D[2]};S.fx.chips(here(P),{x:b.away(R.way(b.S.yaw,0))[0],y:0,z:b.away(R.way(b.S.yaw,0))[2]},26,{size:.045,life:1.4,speed:2.8,tint:[.86,.92,.9]});}}
    else if(v.type==='flick'||v.type==='light')say('flick',.7,P);
    else if(v.type==='pull'||v.type==='mute'){const Q=b.world(R.BELT[1]);say(v.type==='mute'?'torn':'pull',1,Q);if(S.fx)S.fx.chips(here(Q),{x:b.Z[0],y:0,z:b.Z[2]},v.type==='mute'?16:7,{size:.035,life:1.4,speed:1.6,tint:[.72,.50,.20]});S.shake=max(S.shake,.4);b.idle=0;if(v.type==='mute')S.out=6;}
    if(b.look)b.look.tell(v);
  }
  // Knocked off the wall: along the bullet's way, a little out and up; he can catch it again.
  function knock(b,D){
    const g=grad(at({x:p.x,y:p.y+1,z:p.z}),.3),l=hypot(g[0],g[2])||1,n=[g[0]/l,g[2]/l],k=min(0,D[0]*n[0]+D[2]*n[1]),x=(D[0]-n[0]*k)*R.KNOCK+n[0]*R.OFF,z=(D[2]-n[1]*k)*R.KNOCK+n[1]*R.OFF;
    if(room.sticks&&room.sticks.swinging&&room.sticks.letGo)room.sticks.letGo('hit');
    if(room.climb.active)room.climb.fling({x,y:R.LIFT,z});else Object.assign(p,{vx:x,vy:R.LIFT,vz:z,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});
    for(const h of room.climb.state.hands)h.cool=0;S.fell=true;S.rest=R.CALM;
  }
  let sparks=null,scales=null;
  // ---------- the pick: at the belt; bullets: at the glass, else they ring off ----------
  let other=null,shows=null;
  function rayHits(a,d){
    let best=null;if(!on())return null;const A=at({x:a[0],y:a[1],z:a[2]});
    for(const b of all){
      const oA=b.own(A),oD=b.into(d),h=R.struck(b.S,oA,oD);let hit=h?{dist:max(0,h.t-.55),t:h.t,what:h.what}:null;/* (.55: the round about its head that nobody gets into, F above, stands out before its glass: a bullet must not end there) */
      // (The belt runs close by chest and neck: in reach of the pick they are not in the way.)
      if(!b.S.mute){const t=R.belt(oA,oD);if(t<2.4&&t<(hit?hit.t+.5:Infinity))hit={dist:t,t,what:'belt'};}
      if(hit&&hit.dist<(best?best.dist:Infinity))best={...hit,foe:b,shut:hit.what!=='glass',watch:true,at:[0,1,2].map(i=>A[i]+d[i]*hit.t)};
    }
    return best;
  }
  // -> true: that did it.
  function strikes(h,how){
    const q=here(h.at),n={x:0,z:0};
    if(how==='pick'){if(h.what==='belt')return R.pull(h.foe.S);if(typeof audio!=='undefined'&&audio.climbBounce)audio.climbBounce();if(shows)shows.few(q);return false;}
    if(h.what==='glass'&&R.smash(h.foe.S))return true;
    // A bullet on iron: sparks, a short ring, no mark on the crosshair: it did nothing. And what does is said.
    S.rung++;if(h.foe.S.st!=='dark')S.rings=5;if(shows)shows.none();say('ping',1,h.at,{v:max(.5,heard(1,h.at).v)});if(h.foe.look)h.foe.look.tell({type:'rings',at:h.foe.own(h.at)});return false;
  }
  // A bell rings there (his part's metres, or yours: {x, y, z}): every one that can turns to it.
  const rings=(P,s)=>{const Q=Array.isArray(P)?P:at(P);return all.map(b=>R.hear(b.S,b.own(Q),s)).some(Boolean);};
  // ---------- the play ----------
  const demo=level.demo;level.demo=(scene,q,fight)=>{
    room=demo(scene,q,fight);p=q;body=level.body||null;const base=room;
    if(typeof lampSound!=='undefined'&&typeof audio!=='undefined')lampSound.ready();// (all its sounds are worked out now, not as the first one is needed)
    if(body){near=body.near;mine=body.part((all[0]||covers[0]).part);was=near.S.more||null;near.S.more={part:mine,next:was&&was.part===mine?was.next:was,F:(x,y,z,most=1e9)=>{const d=was&&was.part===mine?min(most,was.F(x,y,z,most)):most;return min(d,F(x,y,z,d));}};}
    if(typeof giantNoise!=='undefined'&&giantNoise.on)giantNoise.on(e=>{if(e.kind==='bell'&&!e.yours)rings({x:e.at[0],y:e.at[1],z:e.at[2]});});
    const v3=typeof THREE!=='undefined'?new THREE.Vector3():null;sparks=fight&&fight.spark?q=>{for(let i=0;i<2;i++)fight.spark(v3.set(q.x,q.y,q.z),'rock',12);}:null;shows={few:q=>sparks&&fight.spark(v3.set(q.x,q.y,q.z),'rock',12),none:()=>{if(fight&&fight.state)fight.state.hit=0;}};
    if(typeof lampLook!=='undefined'&&(level.world||level.outside)){for(const b of all)b.look=lampLook(scene,level,b);if(covers.length)scales=lampScales(scene,level,covers);if(all.length)lampLight.into(scene,level,all);}
    const fx=S.fx=chipsOf(base);if(fx){const {chips,dust,mark,scratch}=fx,wood=(q,e=.25)=>{const w=q&&q.x!==undefined&&whose(q,e);return !!w&&w.what==='wood';};
      fx.chips=(q,n,c,o)=>o&&o.tint||!wood(q)?chips(q,n,c,o):chips(q,n,c,{size:.03,...o,tint:WOOD()});fx.dust=(q,n,c,o)=>wood(q)?undefined:dust(q,n,c,o);fx.mark=(e,d)=>{if(d&&d.at&&wood(d.at))return;return mark(e,d);};fx.scratch=(i,a,b,n)=>{if(!wood(b))scratch(i,a,b,n);};}
    other=level.foes;level.foes={rayHit(a,d){const x=other?other.rayHit(a,d):null,y=rayHits(a,d);return y&&(!x||y.dist<x.dist)?y:x;},shoot:(h,how)=>h.watch?strikes(h,how):other.shoot(h,how)};
    // The mark in the middle: on iron a pick bounces off; on the belt before it it does not.
    if(room.climb.aim){const aim=room.climb.aim;room.climb.aim=()=>{const a=aim();if(a.act!=='bounce')return a;const c=cos(p.pitch),h=rayHits([p.x,p.y+(p.eye||1.68),p.z],[-sin(p.yaw)*c,sin(p.pitch),-cos(p.yaw)*c]);return h&&h.what==='belt'?{...a,act:'stick',kind:'stone'}:a;};}
    // (Five lines: the first times it has you; as long as you are at its belt; as you have shot at its iron; as its glass is broken; as its belt is out.)
    const own=level.hints.length-5,part=level.part;level.hints.splice(own,0,'It has seen you: get behind rock or iron','Pull out its belt: strike it with the pickaxe','The gun is bulletproof. Shoot the glass of the lamp','Dark for 20 seconds: climb','Its belt is out: it shoots no more');
    const aims=()=>S.told<4&&on()&&all.some(b=>b.S.st==='sign'||b.S.st==='fires'&&b.S.burst<2),atBelt=()=>on()&&all.some(b=>{if(b.S.mute)return false;const q=b.own(at({x:p.x,y:p.y+1.3,z:p.z}));return R.toBelt(q)<1.9;});let hint=null;
    level.part=a=>{const h=atBelt()?1:S.out>0?4:aims()?0:S.rings>0?2:S.dark>0?3:-1;return h<0?part(a):own+h;};const urgent=level.urgent;level.urgent=()=>!!(urgent&&urgent())||atBelt()||aims()||S.dark>0||S.out>0;
    let clock=0,last=typeof performance!=='undefined'?performance.now():0;
    return Object.assign(Object.create(base),{lamp:level.lamp,off(){if(typeof lampLight!=='undefined')lampLight.off();}/* BEAM: (veteran-layers.js calls it) */,update(dt){base.update(dt);step(dt);S.dark=max(0,S.dark-dt);S.out=max(0,S.out-dt);},
      key(code){if(code==='Minus'){S.out=0;for(const b of all){R.again(b.S);if(b.look)b.look.tell({type:'again'});}for(const c of covers)if(c.hits)c.hits=0,c.off=false,mended(c);}return base.key(code);},
      view(camera){base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-last)/1000);last=now;clock+=dt;if(S.shake>.01){const k=S.shake,t=clock*47;camera.position.x+=sin(t)*k*.02;camera.position.y+=sin(t*1.31+1)*k*.026;camera.rotation.z+=sin(t*.9)*k*.010;}
        const q=body?near.parts.get(mine):null,is=body?on()||body.S.here>=0:true;if(scales)scales.view(dt,q,is);for(const b of all)if(b.look)b.look.view(camera,dt,q,is);lampLight.view(camera,level,all,q,is);}});
  };
  // Is there nothing between its lens and a place of yours? (For its glare.)
  const clear=(b,q)=>{if(!on())return false;solid();const A=b.world(b.S.P),d=plus(at(q),A,-1),l=hypot(...d);return march(A,d.map(v=>v/l),l-.2,.9)===Infinity;};
  // ---------- for whoever builds a level ----------
  // Does one of them see you there, wherever its light is just now? (P: the middle of a climber, his part's metres; by the true rock. Quick, and before anything is built: lampCovers, foe-lamp-covers.js.)
  const seenAt=P=>(solid(),all).some(b=>{const y=b.own(P);return R.reaches(R.look(b.S.P,y))&&sees(b,b.S.P,y);});
  return level.lamp={covers,irons,clear,seenAt,all,S,F,whose,step,rayHits,rings,get stands(){return !!p&&p.ground&&!!whose({x:p.x,y:p.y-.05,z:p.z},.22);}};
}
if(typeof module!=='undefined')module.exports={lampRules,lampEye,watchLamp};
