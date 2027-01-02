'use strict';
// THE BIG OLD BIRD: from one part of the climb to the next. A messenger of the war that still flies its rounds. It comes by where you stand, again and again; you throw a rope stick at the ring under it, it lifts you off,
// you hang from it and it flies you its way; before the next wall it brakes and stands in the air: you let go. In place of the wind rings (ring-play.js).
// bigBirdRules: how it flies, how you hang from it, what comes in your way, where you come down: pure (Node-tested: tests/bird-tests.js). Its body: bird-shape.js, how it is drawn: bird-look.js, in play: bird-play.js, its sounds: bird-sound.js, a room to try it: bird-room.js.
// A place is told in the metres of the part it is on; frame(part): 16 numbers: that part's metres -> yours, asked again at each step (he walks on).
const bigBirdRules=(()=>{
  const {min,max,abs,hypot,sin,cos,atan2,asin,sqrt,exp,ceil,floor,PI}=Math,TAU=2*PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,k)=>a+(b-a)*k;
  // 0 to 1, its slope and its bend begin and end at nothing.
  const soft=x=>x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10),softs=x=>x<=0||x>=1?0:30*x*x*(1-x)*(1-x),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=v=>hypot(v[0],v[1],v[2]),unit=v=>{const l=len(v)||1;return [v[0]/l,v[1]/l,v[2]/l];},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  // ROPE: how far under the ring your hands come to hang (m), SHORT, FULL: no shorter, no longer; HAND: your hands over your feet; KEEL: the ring's lowest point under the bird's middle.
  const ROPE=5.6,SHORT=2.7,FULL=8.4,HAND=1.95,KEEL=2.12,G=20.5;
  // CATCH: a stick that flies so near by the middle of the ring goes through it (m); MORE: so much farther at most, after some that missed. LIFT: s it takes until you hang still under it. HELP: letting go before the next wall your own way is bent by so much at most (m/s), so that you come down on the ledge; HOP: up (m/s).
  const CATCH=1.05,MORE=1.5,LIFT=2.4,HELP=3.6,HOP=1.3;
  // MOST: of its turns you feel so much at most (m/s2): it flies fast, and yet you hang from it in peace; FELT: the same before the wall: as it brakes you swing in; CALM: s that follows behind; LEAN: the wind of its way lays you back (m/s2).
  const MOST=6.5,FELT=16,CALM=.32,LEAN=2.4;
  // AWAY: so far it keeps from all of him on its long way (m; he is told to some 10 m).
  const AWAY=82;
  // JOIN: s after it has passed you its long way begins; ENTER: s before it stands at the next wall that way ends. AGAIN: s from one coming by to the next.
  const JOIN=2.6,ENTER=3.2,AGAIN=17,STAYS=16;
  // Its wings: strokes a second, how many in a row, how long it glides (s).
  const BEAT=.60,ROW=[2,4],GLIDE=[4.5,8];

  // ---------- how fast ----------
  // L metres in T s. v0, v1: how fast at its two ends (m/s), hold: so long it stays at that, go, stop: s until it is at its full pace. slow: [[when, how long, how fast] ..]: there it glides slowly, RAMP s to it and from it.
  const RAMP=3.4;
  function law(L,T,{v0=5,v1=v0,go=7,stop=go,hold=0,slow=[]}={}){
    const parts=t=>{const a=1-soft((t-hold)/go),b=1-soft((T-t-hold)/stop);let f=(1-a)*(1-b),w=a+b,u=a*v0+b*v1;for(const [c,d,v] of slow){const k=soft((t-c+d/2+RAMP)/RAMP)*soft((c+d/2+RAMP-t)/RAMP);f*=1-k;w+=k;u+=k*v;}return [f,w>1e-9?u/w*(1-f):0];};
    const N=max(160,ceil(T*30)),h=T/N,S=new Float64Array(N+1),D=new Float64Array(N+1);let f=0,u=0;const F=[0],U=[0];
    for(let i=0;i<N;i++){const a=parts(i*h),m=parts((i+.5)*h),b=parts((i+1)*h);F.push(f+=h/6*(a[0]+4*m[0]+b[0]));U.push(u+=h/6*(a[1]+4*m[1]+b[1]));}
    const V=max(0,(L-u)/f),fast=t=>{const p=parts(cl(t,0,T));return V*p[0]+p[1];};for(let i=0;i<=N;i++){S[i]=V*F[i]+U[i];D[i]=fast(i*h);}const k=L/S[N];
    return {L,T,V,fast:t=>fast(t)*k,push:t=>(fast(t+.02)-fast(t-.02))/.04*k,
      far(t){const x=cl(t,0,T)/h,i=min(N-1,x|0),q=x-i,a=q*q,b=a*q;return k*(S[i]*(2*b-3*a+1)+S[i+1]*(3*a-2*b)+h*(D[i]*(b-2*a+q)+D[i+1]*(b-a)));},
      when(s){let a=0,b=T;for(let i=0;i<30;i++){const m=(a+b)/2;if(this.far(m)<s)a=m;else b=m;}return (a+b)/2;}};
  }

  // ---------- where it comes by ----------
  // A round of its own at a place, told from there: [aside, up, out from the wall]; its first point is where it is nearest. turn: 1 or -1: which way round.
  // PASS: it goes by along the wall, the ring towards you. STAY: it comes straight at the wall, brakes, stands in the air, sinks away to the side.
  const PASS={P:[[0,0,0],[9,.2,.7],[24,2.5,7],[46,8,25],[60,15,56],[38,21,86],[-8,22,95],[-50,16,80],[-62,9,45],[-40,3.6,14],[-18,.8,2.6]],dir:[1,0,0],v:5,go:6.4,hold:0,T:AGAIN};
  const STAY={P:[[0,0,0],[1.7,.3,1.4],[5.5,2,9],[18,7,33],[34,13,66],[29,18,104],[0,19,124],[-29,14,104],[-23,7,62],[-6.5,1.6,27],[-1.9,.1,8],[-.7,0,1.6]],dir:[1,0,0],v:.7,go:4.6,hold:.55,T:STAYS};
  // q: {part, at: the place (on the ledge, at its brink), n: [x, z] out from the wall, s: [x, z] aside, how: 'pass' or 'stay', turn, side, up, out: where its middle is as it is nearest (m from the place), from: [aside, up, out] m: from so far it comes the first time}.
  function round(q){
    const K=q.how==='stay'?STAY:PASS,m=q.turn||1,wide=q.wide||1,deep=q.deep||wide,tall=q.tall||1,P=[...K.P,K.P[0]].map(([a,b,c])=>[(q.side||0)+a*m*wide,q.up+b*tall,q.out+c*deep]),dir=[K.dir[0]*m,K.dir[1],K.dir[2]],w=ringRules.way(P,dir,dir),T=q.T||K.T,l=law(w.L,T,{v0:q.v||K.v,go:K.go,hold:K.hold}),o={at:[0,0,0],to:[0,0,1],bend:[0,0,0]};
    const A=(a,b,c)=>[q.at[0]+q.s[0]*a+q.n[0]*c,q.at[1]+b,q.at[2]+q.s[1]*a+q.n[1]*c],W=(a,b,c)=>[q.s[0]*a+q.n[0]*c,b,q.s[1]*a+q.n[1]*c];
    return {q,T,L:w.L,V:l.V,stays:K===STAY,spot:A,way:W,
      // t s after it is nearest (before: less than 0): where, how fast, how it is drawn: in the part's metres.
      at(t){t=((t%T)+T)%T;w.at(l.far(t),o);const v=l.fast(t),p=l.push(t);return {at:A(...o.at),vel:W(...o.to.map(x=>x*v)),acc:W(...o.to.map((x,i)=>x*p+o.bend[i]*v*v))};}};
  }
  const face=q=>[-q.n[0],0,-q.n[1]];

  // ---------- the long way ----------
  // r: {from, to: places, frame: the part it is told in, long: s, slow, P: its points in that part's metres, or by(tell, ts): the same as he will stand as it comes to each}. tell(part, t): {spot(p), way(v)}: that part's metres -> the frame's, as he stands t s after it set out (left out: all is one).
  // WITH: at first it goes along with what it comes from, in the end with what it flies to: for so long wholly, then ever less (s).
  const WITH=[2.0,1.5,3.0,2.0],GO=7,STOP=8.5;
  // Bit by bit (planning: one round of it a call), or at once (plan).
  function plan(...a){const g=planning(...a);for(;;){const q=g.next();if(q.done)return q.value;}}
  function* planning(r,K0,K1,tell,free){
    const one={spot:p=>p,way:v=>v},say=tell||(()=>one),T=r.long,go=t=>t<WITH[0]?t:WITH[0]+WITH[1]*(1-exp(-(t-WITH[0])/WITH[1])),end=t=>{const x=T-t;return T-(x<WITH[2]?x:WITH[2]+WITH[3]*(1-exp(-(x-WITH[2])/WITH[3])));};
    const a=K0.at(JOIN),b=K1.at(-ENTER),va=len(a.vel),vb=len(b.vel),da=unit(a.vel),db=unit(b.vel),a2=K0.at(JOIN+1.2).at,b2=K1.at(-ENTER-1.2).at;/* (its first and its last piece lie on its rounds there) */
    const first=t=>{const f=say(r.from.part,go(t));return [f.spot(a.at),f.spot(a2),f.way(da)];},last=t=>{const f=say(r.to.part,end(t));return [f.spot(b2),f.spot(b.at),f.way(db)];};
    let ts=null,P,A,B,l,w;
    for(let i=0;i<5;i++){A=first(0);B=last(T);const mid=r.by?r.by(say,ts,T):r.P;P=[A[0],A[1],...mid,B[0],B[1]];w=ringRules.way(P,A[2],B[2]);l=law(w.L,T,{v0:va,v1:vb,go:GO,stop:STOP,slow:r.slow||[]});if(!r.by)break;
      // (When it comes to each point.)
      let s=0;ts=P.map((p,j)=>{if(j)s+=len(add(p,P[j-1],-1));return s;});const all=s;ts=ts.map(s=>l.when(s/all*w.L)).slice(2,-2);yield;}
    // What of him swings by just then (his shin under his knee ..): its way bends softly round it. free(t, at): {d: metres from him to there, t s after it set out, n: away from him}, all in the metres of r.frame. Told by knots, KN s apart, each a soft hill (cubic).
    const KN=.85,W=[],hill=x=>{x=abs(x);return x<1?2/3-x*x+x*x*x/2:x<2?(2-x)**3/6:0;},hills=x=>{const a=abs(x);return a<1?-2*x+1.5*x*a:a<2?-Math.sign(x)*(2-a)**2/2:0;},bent=x=>{x=abs(x);return x<1?3*x-2:x<2?2-x:0;},aside=(t,f=hill,k=1)=>{const v=[0,0,0],c=t/KN;for(let i=max(0,ceil(c-2));i<=c+2&&i<W.length;i++)if(W[i]){const b=f(c-i)*k;for(let j=0;j<3;j++)v[j]+=W[i][j]*b;}return v;};
    // FRAME: as it will really be then: its first and last points go along with the parts he moves (at: below); measured where they were as it set out, it was pushed away from rock that is not there any more, right into him.
    const along=t=>{const A=first(go(t)),B=last(end(t)),n=P.length;P[0]=A[0];P[1]=A[1];P[n-2]=B[0];P[n-1]=B[1];w.set(P,A[2],B[2]);};
    if(free){const o={at:[0,0,0],to:[0,0,1],bend:[0,0,0]},N=ceil((T-6)/KN),need=t=>AWAY*ease(1.3,3.6,t)*(1-ease(T-9,T-6.5,t));for(let i=0;i<N;i++)W.push(null);
      let best=1e9,kept=null;/* FRAME: the best round counts, not the last: where a leg swings by fast the pushes add up, and once inside him the way out is on the wrong side */
      for(let q=0;q<14;q++){let worst=0;const was=W.map(v=>v&&v.slice());for(let i=2;i<N;i++){const t=i*KN;along(t);w.at(l.far(t),o);const f=free(t,add(o.at,aside(t))),lack=need(t)-f.d;if(lack>1){worst=max(worst,lack);const v=W[i]||(W[i]=[0,0,0]);for(let j=0;j<3;j++)v[j]+=f.n[j]*lack;}if(i%14===13)yield;}yield;if(worst<best){best=worst;kept=was;}if(worst<4)break;}
      if(kept)for(let i=0;i<W.length;i++)W[i]=kept[i]||null;}
    let g0=go(0),e0=end(T),fresh=true;const o={at:[0,0,0],to:[0,0,1],bend:[0,0,0]};
    return {T,L:w.L,V:l.V,law:l,way:w,P,at(t,now=t){
      const g=go(now),e=end(now);if(fresh||abs(g-g0)>1e-6||abs(e-e0)>1e-6){fresh=false;g0=g;e0=e;const A=first(now),B=last(now),n=P.length;P[0]=A[0];P[1]=A[1];P[n-2]=B[0];P[n-1]=B[1];w.set(P,A[2],B[2]);}
      w.at(l.far(t),o);const v=l.fast(t),p=l.push(t);const a=W.length&&aside(t),b=a&&aside(t,hills,1/KN),c=a&&aside(t,bent,1/KN/KN);return {at:a?add(o.at,a):[...o.at],vel:o.to.map((x,i)=>x*v+(b?b[i]:0)),acc:o.to.map((x,i)=>x*p+o.bend[i]*v*v+(c?c[i]:0))};}};
  }

  // What only turns in a matrix (16 numbers) that stretches a little, too: its axes squared up, each giving way as much as the others.
  function turned(m){let x=unit([m[0],m[1],m[2]]),y=unit([m[4],m[5],m[6]]),z=unit([m[8],m[9],m[10]]);for(let i=0;i<4;i++){const a=cross(y,z),b=cross(z,x),c=cross(x,y);x=unit(add(x,a));y=unit(add(y,b));z=unit(add(z,c));}return [...x,0,...y,0,...z,0,0,0,0,1];}

  // ---------- all of it, step by step ----------
  // o: {routes: [r ..], frame(part): 16 numbers, up(): which way is up in your frame, tell: see plan (or tellAt(): made as it takes you), seed, on(what, d)}.
  // S.st: 'away'; 'round': it comes by where you stand; 'fly': you hang from it, on its way; 'land': before the next wall, round after round; 'leave'. t: s: of its round (0: nearest), or of the way.
  function make(o){
    let seed=o.seed||4711;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),V=()=>[0,0,0],on=(e,d)=>{if(o.on)o.on(e,d);},SH=bigBirdShape;
    const rs=o.routes.map(r=>({r,K0:round(r.from),K1:round(r.to)}));
    const S={st:'away',route:0,t:0,in:0,since:0,rest:1.5,clock:0,rounds:0,at:V(),vel:V(),acc:V(),pull:V(),axes:[1,0,0,0,1,0,0,0,1],to:[0,0,1],bank:0,pitch:0,warp:0,phase:0,A:0,left:3,beats:false,heave:0,flare:0,legs:0,tail:.4,look:[0,0],lookV:[0,0],sees:0,next:6,blink:0,nextBlink:2,jaw:0,breath:0,ring:[0,0],ringV:[0,0],hook:V(),hands:V(),rider:null,size:0,wind:1,glow:0,speed:0,fresh:true,plan:null,things:[],throws:0,missed:0/* sticks that flew by it, one after the other: each time it comes to meet the next a bit more */};
    // Places in your frame.
    const spot=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]),way=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]),back=(m,v)=>[0,1,2].map(i=>m[i*4]*v[0]+m[i*4+1]*v[1]+m[i*4+2]*v[2]);
    const mine=(part,k)=>{const m=o.frame(part);return {at:spot(m,k.at),vel:way(m,k.vel),acc:way(m,k.acc)};},both=(a,b,w,dw)=>({at:a.at.map((v,i)=>mix(v,b.at[i],w)),vel:a.vel.map((v,i)=>mix(v,b.vel[i],w)+cl((b.at[i]-a.at[i])*dw,-40,40)),acc:a.acc.map((v,i)=>mix(v,b.acc[i],w))});
    // Where it is at the time t of what it does, as all stands now.
    function where(t,st=S.st){
      const {r,K0,K1}=rs[S.route];
      if(st==='round'||st==='leave'&&!S.landed){const q=mine(r.from.part,K0.at(t)),f=far(st,K0,t-S.t);if(f){const m=o.frame(r.from.part);q.at=add(q.at,way(m,f[0]));q.vel=add(q.vel,way(m,f[1]));}return q;}
      if(st==='land'||st==='leave'){const q=mine(r.to.part,K1.at(t)),f=far(st,K1,t-S.t);if(f){const m=o.frame(r.to.part);q.at=add(q.at,way(m,f[0]));q.vel=add(q.vel,way(m,f[1]));}return q;}
      const w=t-JOIN,T=S.plan.T;if(w<=0)return mine(r.from.part,K0.at(t));const q=mine(r.frame,S.plan.at(min(w,T)));
      if(w<1.6)return both(mine(r.from.part,K0.at(t)),q,soft(w/1.6),softs(w/1.6)/1.6);if(w>T-1.6){const x=(w-T+1.6)/1.6;return both(q,mine(r.to.part,K1.at(w-T-ENTER)),soft(x),softs(x)/1.6);}return q;
    }
    // From far away it comes, far away it goes.
    const IN=8.5,OUT=9;
    function far(st,K,dt){const e=st==='round'?S.in+dt:S.since+dt,f=K.q.far||[-300*(K.q.turn||1),70,240];if(st==='round'){if(e>=IN)return null;const x=e/IN,k=1-soft(x);return [K.way(...f.map(v=>v*k)),K.way(...f.map(v=>-v*softs(x)/IN))];}
      if(st!=='leave')return null;const x=e/OUT,g=K.q.gone||[f[0]*.9,120,420];return [K.way(...g.map(v=>v*x*x*1.4)),K.way(...g.map(v=>v*2.8*x/OUT))];}

    // ---------- the ring, and a stick that flies at it ----------
    const ringMid=V();
    // Along the unit way u from a, l metres: does it go through the ring, as that is t s from now? -> metres to there, or -1.
    function hit(a,u,l,t=0){
      if(S.st!=='round'||S.size<.9)return -1;const q=t?where(S.t+t).at:S.at,c=[0,1,2].map(i=>ringMid[i]+q[i]-S.at[i]-a[i]),s=cl(dot(c,u),0,l);return len(add(c,u,-s))<CATCH+min(MORE,.3*S.missed)?s:-1;
    }

    // ---------- you on the rope ----------
    // hands: where they are, vel: how fast you go. From here on hands and speed come from here (S.hands, S.speed).
    function take(hands,vel){
      const r=add(hands,S.hook,-1),d=len(r),l=cl(min(ROPE,-r[1]-.3),SHORT,ROPE);S.rider={r,v:add(vel,S.vel,-1),len:l,full:d,t:0,m:swingRules.fresh(),lift:null,end:l,tug:0};S.rider.m.begun=false;
      const T=LIFT,a0=S.acc.map(v=>-v),q=S.rider;q.pays=true;q.lift=[0,1,2].map(i=>{const e=i===1?-l:0,h=e-r[i],v=q.v[i],a=a0[i]*.5;return [r[i],v,a/2,(20*h-12*v*T-3*a*T*T)/(2*T**3),(-30*h+16*v*T+3*a*T*T)/(2*T**4),(12*h-6*v*T-a*T*T)/(2*T**5)];});
      const w=rs[S.route];if(!S.made)ahead();for(let q=S.made;q.g;)next(q);S.plan=S.made.plan;S.made=null;S.st='fly';S.rounds=0;S.things=(w.r.things||[]).map((q,i)=>({...q,i,at:V(),axes:null,done:false,near:1e9,turn:rnd()*6}));S.sees=2.2;S.next=9;S.beats=true;S.left=4;S.effort=1;S.missed=0;on('take');
    }
    // Its long way is made as it comes by, a bit each step: so nothing stops as your stick strikes.
    function ahead(){const w=rs[S.route];S.made={g:planning(w.r,w.K0,w.K1,o.tellAt?o.tellAt(w.r,S.t):null,o.freeAt?o.freeAt(w.r,S.t):null),plan:null,wait:0};}
    const next=q=>{const v=q.g.next();if(v.done){q.plan=v.value;q.g=null;}};
    // One step of your hands. i: {climb: 1 up, -1 down, push: {x, z} or null}.
    function ride(dt,i){
      const q=S.rider,u=o.up?o.up():[0,1,0];q.t+=dt;
      if(q.lift){const T=LIFT;if(q.t<T){const t=q.t;for(let k=0;k<3;k++){const [a,b,c,d,e,f]=q.lift[k];q.r[k]=a+t*(b+t*(c+t*(d+t*(e+t*f))));q.v[k]=b+t*(2*c+t*(3*d+t*(4*e+t*5*f)));}q.len=len(q.r);q.m.slack=max(0,(q.full-q.len)*.5)*exp(-t*2.4);q.m.load=G*soft(t/T);S.hands=add(S.hook,q.r);return;}q.lift=null;q.len=len(q.r);q.m.slack=0;on('hang');}
      // Your keys, its turns and the wind of its way; stones you kick off from.
      const b=ride.b,h=hypot(...S.vel)||1,wind=min(1,S.speed/30);b.x=q.r[0];b.y=q.r[1];b.z=q.r[2];b.vx=q.v[0];b.vy=q.v[1];b.vz=q.v[2];b.len=q.len;const k=ride.w.drag,still=S.st==='land'?.22:i.push?.10:.55;for(let j=0;j<3;j++)k[j]=-q.v[j]*still-S.pull[j]-S.vel[j]/h*LEAN*wind+q.kick[j]-(u[j]-(j===1?1:0))*G;
      const c=i.climb>0&&q.len<=SHORT||i.climb<0&&q.len>=FULL?0:i.climb||0;if(c)q.pays=false;if(q.pays&&b.len<ROPE)b.len=min(ROPE,b.len+dt*.8*soft((q.t-LIFT)/2)+1e-5);/* (you let yourself down a little, until you have pulled at it yourself) */swingRules.step(q.m,b,ride.a,{climb:c,push:i.push||null,ropeLen:max(FULL,q.len)},ride.w,null,dt);
      q.r[0]=b.x;q.r[1]=b.y;q.r[2]=b.z;q.v[0]=b.vx;q.v[1]=b.vy;q.v[2]=b.vz;q.len=b.len;q.kick.fill(0);S.hands=add(S.hook,q.r);
    }
    ride.b={};ride.a={x:0,y:0,z:0};ride.w={drag:[0,0,0],blow:[0,0,0],heave:0};
    // What hovers in your way, and what there is to catch. (Told along its way: so it stays where one comes by.)
    const LOW=KEEL+ROPE+HAND-.95;
    function pass(dt){
      if(S.st!=='fly')return;const {r}=rs[S.route],w=S.t-JOIN;
      for(const q of S.things){
        const left=q.t-w;if(left>14||left<-9){q.near=1e9;continue;}const k=S.plan.at(q.t,max(0,w)),m=o.frame(r.frame),u=o.up?o.up():[0,1,0],p=spot(m,k.at),f=unit(way(m,k.vel)),x=unit(cross(f,u)),y=cross(x,f);
        q.at=add(add(p,x,q.side),y,q.up-LOW);q.axes=[...x,...y,...f.map(v=>-v)];const c=add(S.hands,[-u[0],-u[1],-u[2]],HAND-.95),d=add(c,q.at,-1);q.near=len(d);
        if(q.done||!S.rider||S.rider.lift)continue;
        // A crystal: it comes over to you once you are near.
        if(q.kind==='gift'){if(q.near<5.5){const v=min(7,1.5+(5.5-q.near)*2.2)*dt/(q.near||1);q.side+=dot(d,x)*v;q.up+=dot(d,y)*v;}if(q.near<1.75||len(add(S.hands,q.at,-1))<1.5){q.done=true;on('gift',q);}continue;}
        // A stone: are you on your way into it, your legs kick you off, just in time.
        const e=dot(d,x),h=dot(d,y),a=dot(d,f),v=max(1,S.speed),t=-a/v,need=q.r+.55;if(t<-.25){if(abs(e)<need+2.6&&!q.hit)on('past',q);q.done=true;continue;}
        if(t<.62&&abs(h)<q.high+.9&&abs(e)<need){const T=max(.20,t),s=e<0?-1:1,ve=dot(S.rider.v,x)*s,g=2*(need-abs(e)-ve*T)/(T*T);if(g>0){for(let j=0;j<3;j++)S.rider.kick[j]+=x[j]*s*min(34,g);if(!q.hit&&t<.2){q.hit=true;S.hits=(S.hits||0)+1;on('stone',q);}}}
      }
    }

    // ---------- letting go ----------
    // Where you would come down if you let go now: {ok: on the ledge, vel: your speed then}. feet, vel: yours, in your frame.
    function drop(){
      if(!S.rider)return {ok:false,vel:[0,0,0]};
      const {r,K1}=rs[S.route],q=r.to,m=o.frame(q.part),e=q.ledge,v=add(S.rider.v,S.vel),f=add(S.hands,o.up?o.up():[0,1,0],-HAND);if(S.st!=='land'||!e)return {ok:false,vel:S.st==='fly'?S.vel.map((x,i)=>x*min(1,16/(S.speed||1))+S.rider.v[i]):v};
      const d=back(m,[f[0]-m[12],f[1]-m[13],f[2]-m[14]]),w=back(m,v),p=[d[0]-q.at[0],d[1]-q.at[1],d[2]-q.at[2]],a=p[0]*q.s[0]+p[2]*q.s[1],c=p[0]*q.n[0]+p[2]*q.n[1],va=w[0]*q.s[0]+w[2]*q.s[1],vc=w[0]*q.n[0]+w[2]*q.n[1],vy=max(-1,w[1])+HOP,h=p[1]-(e.up||0);
      if(h<-.1)return {ok:false,vel:v};const t=(vy+sqrt(vy*vy+2*G*max(0,h)))/G,A=cl(a+va*t,...e.side),B=cl(c+vc*t,...e.out),x=(A-a)/t-va,y=(B-c)/t-vc,l=hypot(x,y),k=min(1,HELP/(l||1)),X=va+x*k,Y=vc+y*k;
      return {ok:l<=HELP,vel:way(m,[q.s[0]*X+q.n[0]*Y,vy,q.s[1]*X+q.n[1]*Y]),t,a,c,h};
    }
    // You are off it. -> your speed. It goes on, and away.
    function letGo(){const d=drop();S.rider=null;S.landed=S.st==='land';on('off',d);S.go=S.landed?1.1:2.5;return d;}
    // It is not there (another place, a restart). wait: s until it comes.
    function reset(wait=1.5){Object.assign(S,{st:'away',rider:null,size:0,rest:wait,landed:false,go:0,plan:null,made:null,since:0,in:0});S.things.length=0;}

    // ---------- each step ----------
    // E: {near: the route that begins where you stand, or -1, eye: where your eyes are, keys: ride's, still: nothing moves (you wait)}.
    function step(dt,E){
      S.clock+=dt;const u=o.up?o.up():[0,1,0];
      if(S.st==='away'){S.size=0;if(E.near>=0){if((S.rest-=dt)<0){S.st='round';S.route=E.near;S.t=-9.4;S.in=0;S.since=0;S.landed=false;S.gone=0;S.fresh=true;S.jaw=0;S.said=0;on('call',{far:true});}}else S.rest=max(S.rest,.8);if(S.st==='away')return S;}
      const {r,K0,K1}=rs[S.route];S.t+=dt;
      if(S.st==='round'){S.in+=dt;if(S.t>-7&&S.t<3){if(!S.made)ahead();else if(S.made.g&&(S.made.wait-=dt)<0){S.made.wait=.12;next(S.made);}}else if(S.t>4)S.made=null;if(S.t>K0.T/2+1){S.t-=K0.T;S.rounds++;}S.gone=E.near===S.route?0:(S.gone||0)+dt;if(S.gone>5&&S.t>2){S.st='leave';S.since=0;}}
      else if(S.st==='fly'){if(S.t-JOIN>=S.plan.T){S.st='land';S.t=S.t-JOIN-S.plan.T-ENTER;S.rounds=0;on('land');}else if(!S.rider&&(S.go-=dt)<0)reset(2.5);}
      else if(S.st==='land'){if(S.t>K1.T/2){S.t-=K1.T;S.rounds++;on('again',{n:S.rounds});}if(!S.rider&&(S.go-=dt)<0){S.st='leave';S.since=0;}}
      else if(S.st==='leave'){S.since+=dt;if(S.since>OUT)reset(2.5);}
      if(S.st==='away')return S;
      const k=where(S.t);S.at=k.at;S.vel=k.vel;S.acc=k.acc;S.speed=len(k.vel);
      S.size=S.st==='round'?ease(0,1.2,S.in):S.st==='leave'?1-ease(OUT-1.5,OUT,S.since):S.rider||S.landed?1:ease(0,1,S.go);
      // How much of it one feels: its turns, never more than MOST, a little behind.
      const l=len(k.acc),s=1/(1+l/(S.st==='land'?FELT:MOST)),q=1-exp(-dt/CALM);for(let i=0;i<3;i++)S.pull[i]+=(k.acc[i]*s-S.pull[i])*(S.fresh?1:q);
      // Which way it looks: where it flies; standing before the wall: at the wall.
      const n=S.st==='land'||S.st==='leave'&&S.landed||S.st==='fly'&&S.t-JOIN>S.plan.T-1.6?way(o.frame(r.to.part),face(r.to)):null,w=n&&K1.stays?1-ease(2.2,6.5,S.speed):0;let d=unit(k.vel);if(w>0){const t=ease(.2,2.6,S.t);d=unit([0,1,2].map(i=>d[i]*(1-w)+w*mix(n[i],-n[i]*.2+way(o.frame(r.to.part),[r.to.s[0]*(r.to.turn||1),0,r.to.s[1]*(r.to.turn||1)])[i],t)));}
      {const e=S.fresh?1:1-exp(-dt/.22);S.to=unit([0,1,2].map(i=>mix(S.to[i],d[i],e)));}
      const X0=unit(cross(u,S.to)),lat=dot(S.pull,X0),slow=1-ease(4,11,S.speed);S.flare+=((K1.stays&&w>0?.35+.65*w:slow*.55)-S.flare)*(S.fresh?1:1-exp(-dt/.45));
      S.bank+=(atan2(lat*1.55,9.8)*(1-.6*w)-S.bank)*(S.fresh?1:1-exp(-dt/.30));S.pitch+=(.10*slow+.72*w-S.pitch)*(S.fresh?1:1-exp(-dt/.45));
      {const cp=cos(S.pitch),sp=sin(S.pitch),y0=cross(S.to,X0),z=add(S.to.map(v=>v*cp),y0,sp),y1=add(y0.map(v=>v*cp),S.to,-sp),c=cos(S.bank),g=sin(S.bank),x=add(X0.map(v=>v*c),y1,-g),y=add(y1.map(v=>v*c),X0,g);S.axes=[...x,...y,...z];}
      wings(dt,k,w);S.at=add(S.at,u,S.heave);
      // The ring: it hangs down, or towards you.
      const A=S.axes,ax=v=>[A[0]*v[0]+A[1]*v[1]+A[2]*v[2],A[3]*v[0]+A[4]*v[1]+A[5]*v[2],A[6]*v[0]+A[7]*v[1]+A[8]*v[2]],put=v=>[0,1,2].map(i=>A[i]*v[0]+A[3+i]*v[1]+A[6+i]*v[2]+S.at[i]);
      {const g=S.rider?S.rider.r.map((v,i)=>v/max(1,S.rider.full*0+len(S.rider.r)))/* towards your hands */:unit(add(u.map(v=>-v*9.8),S.pull,-1)),f=S.rider?soft(S.rider.t/.5):1,h=ax(g),want=[cl(atan2(h[0],max(.2,-h[1])),-1,1),cl(atan2(-h[2],max(.2,-h[1])),-1,1)];
        for(const i of [0,1]){const W=S.rider?9:4.2,Z=S.rider?.9:.16;S.ringV[i]+=(W*W*(want[i]*f+S.ring[i]*(1-f)-S.ring[i])-2*Z*W*S.ringV[i])*dt;S.ring[i]=cl(S.fresh?want[i]:S.ring[i]+S.ringV[i]*dt,-1.1,1.1);}}
      S.hook=put(SH.hook(S.ring));{const c=add(S.hook,A.slice(3,6),.5);ringMid[0]=c[0];ringMid[1]=c[1];ringMid[2]=c[2];}
      if(S.rider){if(!S.rider.kick)S.rider.kick=V();pass(dt);ride(dt,E.keys||{climb:0,push:null});}else pass(dt);
      gaze(dt,E,ax);S.fresh=false;return S;
    }
    // Its wings: some slow deep strokes, a long glide; as it brakes, as it climbs, as it lifts you, it has to work.
    function wings(dt,k,w){
      const climb=S.speed>1?dot(k.vel,o.up?o.up():[0,1,0])/S.speed:0,hard=max(w,climb>.13?.8:0,S.effort||0,S.st==='leave'&&S.since<4?.8:0);S.effort=max(0,(S.effort||0)-dt/5);
      if((S.left-=dt)<0&&!(S.beats&&S.A>.5&&((S.phase/TAU)%1)<.62)){S.beats=!S.beats||hard>.3;S.left=S.beats?floor(R(ROW[0],ROW[1]+1))/BEAT:R(...GLIDE);if(S.beats&&S.A<.2)S.phase=floor(S.phase/TAU)*TAU+TAU*.90;}
      if(hard>.3&&!S.beats){S.beats=true;S.left=2/BEAT;if(S.A<.2)S.phase=floor(S.phase/TAU)*TAU+TAU*.90;}
      const to=S.beats?(.80+.20*hard)*(1-.12*w):0;S.A+=(to-S.A)*(1-exp(-dt/(S.beats?.35:.6)));const was=S.phase;S.phase+=TAU*BEAT*(1+.18*hard+.12*w)*dt;if(floor(was/TAU)!==floor(S.phase/TAU)&&S.A>.35)on('beat',{A:S.A});
      if(floor(was/TAU-.62)!==floor(S.phase/TAU-.62)&&S.A>.35)on('up',{A:S.A});
      const [,c]=SH.stroke(S.phase),h=-.13*S.A*c;S.heave+=(h-S.heave)*(1-exp(-dt/.10));
      S.warp+=(cl(-S.bank*.9,-1,1)-S.warp)*(1-exp(-dt/.25));S.legs+=((max(w,S.flare>.4?.35:0))-S.legs)*(1-exp(-dt/.6));S.tail+=((.30+.55*S.flare+.25*min(1,abs(S.bank)))-S.tail)*(1-exp(-dt/.35));S.wind+=(ease(1,16,S.speed)-S.wind)*(1-exp(-dt/.5));
      S.breath=.5+.5*sin(S.clock*TAU/3.4);S.glow=S.st==='round'?.55+.45*sin(S.clock*3.1):max(0,S.glow-dt);S.jaw+=(((S.cry||0)>0?1:0)-S.jaw)*(1-exp(-dt/.09));S.cry=max(0,(S.cry||0)-dt);
    }
    // Where it looks: ahead, about, and at you: with one eye, as birds do.
    function gaze(dt,E,ax){
      if((S.nextBlink-=dt)<0)S.nextBlink=R(2.4,6);S.blink=S.nextBlink<.22?sin(PI*(1-S.nextBlink/.22)):0;let y=.16*sin(S.clock*.53)+.10*sin(S.clock*1.31+1),p=.05*sin(S.clock*.71)-.02;
      const e=E.eye,d=e?ax(add(e,S.at,-1)):null,far=d?len(d):99;S.next-=dt;
      if(S.st==='round'&&far<26&&S.t>-3.2&&S.t<2.6)S.sees=max(S.sees,.3);else if(S.next<0&&far<30){S.next=R(9,15);S.sees=R(1.8,2.8);}
      if(d&&(S.sees-=dt)>0){const h=hypot(d[0],d[2]);if(-d[1]>h){p=max(-2.0,atan2(d[1],d[2]));y=cl(d[0]/far*1.4+.35,-1.2,1.2);}else{y=atan2(d[0],d[2]);y=cl(y-(y<0?-1:1)*.62*ease(.7,1.4,abs(y)),-2.3,2.3);p=asin(cl(d[1]/far,-1,1));}}
      else if(S.flare>.5){p=-.55*S.flare;}
      p-=S.pitch*.8;S.lookedAt=S.sees>0;for(const [i,v] of [[0,y],[1,p]]){const W=3.6;S.lookV[i]+=(W*W*(v-S.look[i])-2*W*S.lookV[i])*dt;S.look[i]+=S.lookV[i]*dt;}
    }
    // Told in another frame (16 numbers, old -> new). (His parts are stretched as he walks, some 4 in 100, each its own way: where it is goes with that, but it, its ring, the rope and you stay as large as you are: turned.)
    function turn(m){
      const T=turned(m),put=(v,q)=>{v[0]=q[0];v[1]=q[1];v[2]=q[2];},own=v=>way(T,v),at=[...S.at],from=[S.hook,S.hands,ringMid].map(v=>add(v,at,-1));put(S.at,spot(m,at));[S.hook,S.hands,ringMid].forEach((v,i)=>put(v,add(S.at,own(from[i]))));
      for(const v of [S.vel,S.acc,S.pull,S.to])put(v,way(m,v));put(S.to,unit(S.to));for(let i=0;i<9;i+=3){const q=own(S.axes.slice(i,i+3));for(let j=0;j<3;j++)S.axes[i+j]=q[j];}
      if(S.rider){const l=S.rider;l.r=own(l.r);l.v=own(l.v);if(l.lift){const c=l.lift,z=[];for(let j=0;j<6;j++)z.push(own([c[0][j],c[1][j],c[2][j]]));l.lift=[0,1,2].map(i=>z.map(v=>v[i]));}}
    }
    const pose=()=>({phase:S.phase,A:S.A,fold:0,flare:S.flare*.8,warp:S.warp,tail:S.tail,tailUp:-.10*S.flare,tailTurn:S.bank*.35,look:S.look,jaw:S.jaw,legs:S.legs,ring:S.ring,load:S.rider?1:0});
    return {S,rs,add(r){o.routes.push(r);rs.push({r,K0:round(r.from),K1:round(r.to)});}/* FRAME: a way that opens later */,step,hit,take,drop,letGo,reset,turn,pose,where,get ring(){return ringMid;},cry(s=.9){S.cry=s;},get carries(){return !!S.rider;}};
  }
  // ---------- on the giant (?level=journey&bird=1) ----------
  // The two long ways of the wind (journey-fly.js: WAYS), with its own rounds at their ends. walls: level.walls, JR: journeyRock.
  const ON={
    hip:{long:64,slow:[[25.5,3.6,17],[45,3.0,17]],from:{out:10,turn:1},to:{side:0,out:5.5,turn:1},things:[{kind:'stone',t:24.6,side:.2,up:.1,r:1.05,high:1.2},{kind:'stone',t:26.6,side:-1.5,up:-.2,r:.95,high:1.05},{kind:'gift',t:44.6,side:2.5,up:.5}]},
    head:{long:58,slow:[[21,3.0,17],[37,3.4,17]],from:{out:8,turn:1,wide:.9,deep:.62,tall:.25,far:[-160,60,60],gone:[-160,120,60]},to:{side:-2.5,out:5.7,turn:-1},things:[{kind:'gift',t:20.6,side:-2.5,up:.5},{kind:'stone',t:36.2,side:-.2,up:.1,r:1.05,high:1.2},{kind:'stone',t:38.2,side:1.4,up:-.1,r:.95,high:1.05}]}};
  // Ways given by points: whoever builds a part puts its way in here (bigBirdRules.POINTS.hand = {..}), and level.birdWays (bird-play.js: birdOnHim) says at which step it is open.
  // from, to: a wall's ledge ({wall: 'foot', ledge: -1: its last}) or a place of a part ({part, at: [x, y, z], n: [x, z]: away from the rock, s: along it}), and what round() knows (side, out, up, turn, wide ..). part, P: the points, in that part's metres.
  // tell(part, t): how that part will stand t s after it set out: {spot, way} (your frame of part): only where a part does not go as he walks (his raised hand); left out: as he walks (journey-clear.js). free(t, at): with it, how far all of him is from there (planning).
  // others: {n, at: [aside, up, away from the rock] of where one stands, wide}: so many more of them circle there and take nobody along.
  // hop: from the last ledge of his foot up the outside of his shin to the knee. hand (to come): from the top of his raised hand to his shoulder, at night, by his face.
  const POINTS={hop:{part:'shinR',long:34,slow:[[20,2.2,22]],from:{wall:'foot',ledge:-1,side:0,out:8,turn:1},to:{wall:'knee',ledge:0,side:0,out:5.5,turn:1},P:[[-830,-2715,330],[-985,-2400,560],[-985,-1780,830],[-890,-1130,970],[-740,-560,960],[-560,-110,800]],things:[{kind:'gift',t:19.8,side:-2.4,up:.5}]}};
  function byPoints(name,k,walls,JR){
    const end=(q,how,up)=>{let o={s:q.n?[q.n[1],-q.n[0]]:null};if(q.wall){const w=walls.find(o=>o.id===q.wall),l=w.ledges.at(q.ledge),c=JR.at(w).base(l.u,l.v);o={part:w.part,at:[w.n[0]*c+w.s[0]*l.u,l.v,w.n[1]*c+w.s[1]*l.u],n:w.n,s:w.s,ledge:{side:[-l.w+.7,l.w-.7],out:[-2.3,-1]}};}return {ledge:{side:[-2.5,2.5],out:[-2.5,-.6]},side:0,turn:1,out:how==='pass'?8:5.5,...o,how,up,...q};};
    return {name,frame:k.part,long:k.long,slow:k.slow,things:k.things||[],P:k.P,...k.by?{by:k.by}:{}/* FRAME: points that go along with more than one part of him */,tell:k.tell||null,free:k.free||null,others:k.others||null,from:end(k.from,'pass',4.1+HAND+KEEL),to:end(k.to,'stay',ROPE+HAND+KEEL+1.9)};
  }
  // Others of its kind that circle: the i-th, t s on: {at: from the middle of the circle, axes, q: its pose}. Told by the time alone.
  function circling(i,t,wide=34){
    const w=wide*(1+.10*sin(t*.09+i*2.1))*(1-.12*i),v=12.5+i,d=i%2?-1:1,a=d*v/wide*t+i*2.6,h=3.2*sin(t*.17+i*1.7)+i*4.5,c=[cos(a),0,sin(a)],f=unit([-sin(a)*d,.045*cos(t*.17+i*1.7),cos(a)*d]),b=.36+.04*sin(t*.5+i),y0=add([0,cos(b),0],c,-sin(b)),x=unit(cross(y0,f)),y=cross(f,x);
    const C=13+i*2.3,s=(t+i*5)%C,n=3/BEAT,A=s<n?ease(0,.9,s)*(1-ease(n-1.1,n,s)):0;
    return {at:[c[0]*w,h,c[2]*w],axes:[...x,...y,...f],q:{phase:PI/2+(s<n?s*BEAT*TAU:0),A:.8*A,warp:-d*.35,tail:.34+.1*sin(t*.4+i),look:[-d*(.25+.25*sin(t*.31+i)),-.12+.1*sin(t*.23+i*2)],jaw:0,legs:0,ring:[0,0],load:0,bare:true},breath:.5+.5*sin(t*TAU/3.4+i),blink:(t+i)%4.3<.2?1:0};
  }
  function onHim(which,walls,JR){
    if(POINTS[which])return byPoints(which,POINTS[which],walls,JR);
    const q=journeyFly.WAYS[which],k=ON[which],a=journeyFly.stand(q,walls,JR),w=walls.find(o=>o.id===q.from),v=walls.find(o=>o.id===q.to),K=JR.at(v),l=v.ledges[0],b=K.base(l.u,l.v),side=n=>[n[1],-n[0]],n=w?w.n:(d=>[d[0],d[1]])(unit([q.out[0],q.out[2],0]));
    const start={at:journeyFly.landing(v,JR)};
    return {name:which,frame:q.frame,long:k.long,slow:k.slow,things:k.things,from:{part:a.part,at:[a.at[0],a.at[1]-journeyFly.STONE,a.at[2]],n,s:side(n),how:'pass',up:4.1+HAND+KEEL,...k.from},
      to:{part:v.part,at:[v.n[0]*b+v.s[0]*l.u,l.v,v.n[1]*b+v.s[1]*l.u],n:v.n,s:v.s,how:'stay',up:ROPE+HAND+KEEL+1.9,ledge:{side:[-l.w+.7,l.w-.7],out:[-2.3,-1]}/* (well over its brink: that is uneven) */,...k.to},
      by(say,ts,T){return journeyFly.course(which,walls,JR,t=>{const f=n=>say(n,t);return {inC:(n,p)=>f(n).spot(p),dirC:(n,p)=>f(n).way(p)};},start,ts?[0,...ts,T]:null).P.slice(1,-1);}};
  }
  // How far it is from a place of the part frame to all of him, t s after it set out, and which way is away (planning: free). J: journeyClear, S: his shape, walk: giantWalk, u0: the moment of his step as it sets out, pace: how fast that goes on.
  function freeOf(J,S,walk,frame,u0,pace){
    const f=S.names.indexOf(frame)*12,E=[0,0,0];
    return (t,p)=>{const o=J.stand(S,walk,typeof u0==='function'?u0(t)/* MOVES */:u0+pace*t),a=[p[0]-o[f+9],p[1]-o[f+10],p[2]-o[f+11]],X=[0,1,2].map(i=>o[f+i]*a[0]+o[f+3+i]*a[1]+o[f+6+i]*a[2]),d=J.near(S,o,...X);if(d>AWAY+60)return {d,n:[0,1,0]};const v=J.out(S,o,...X,d<0?30:14,E);return {d,n:[0,1,2].map(i=>o[f+i*3]*v[0]+o[f+i*3+1]*v[1]+o[f+i*3+2]*v[2])};};
  }
  return {onHim,freeOf,AWAY,turned,ON,POINTS,byPoints,circling,ROPE,SHORT,FULL,HAND,KEEL,CATCH,LIFT,HELP,MOST,JOIN,ENTER,AGAIN,STAYS,BEAT,WITH,G,soft,ease,law,round,plan,planning,make,PASS,STAY,unit,cross,add,len,dot};
})();
if(typeof module!=='undefined')module.exports={bigBirdRules};
