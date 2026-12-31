'use strict';
// THE THIEF BIRD (?level=thief; on the walking giant: ?level=veteran&thief=1): dark, clever, more than half as long as a man (1.2 m; 1.9 m from wing to wing). It has a nest on him, and it goes for one thing only: the blue crystals at your belt.
// It comes, flies a round about you and cries; it sits down on his rock where you see it, puts its head on one side, looks at the crystal; it cries twice, lifts its wings (one second: that is the sign), leaps, takes ONE and flies off in a straight line for five seconds.
// Shot at, a hit or one metre beside it: it drops the crystal, and that falls back to you. Shot at before, or struck with a pick: it flies off with nothing. Else the crystal lies in its nest, with all it has stolen: go there, and it is yours again. It is never hurt: feathers. It never takes the last one from somebody who needs it.
// thiefRules: numbers. thiefBird: one bird: what it does and how it flies, pure (Node-tested: tests/thief-tests.js), in the metres of the part of him its nest is on. Its body: thief-shape.js; how it is drawn: thief-look.js; heard: thief-sound.js; its room: thief-room.js.
// thiefBirds(level, list, o): hangs them into a level round level.demo, as giantFoes and giantBolts do. list: [{u, v, ..}]: where its nest is, in the wall's own metres (aside, up); its other numbers: FIRST. Any number of them.
const thiefRules=(()=>{
  const {min,max,hypot,exp,abs}=Math;
  // The numbers of one, as they are where nothing is said. turn: how its nest leans (degrees); reach: so far from its nest it goes for you (m); rest: s from one raid to the next; sits: so long it sits and looks before the sign (s); flies: so long it flies in a straight line with your crystal (s); loot: so many crystals lie in its nest at the beginning.
  const FIRST={u:0,v:0,turn:0,size:1,reach:45,rest:22,sits:2.2,flies:5,loot:0},LIMIT={turn:[-25,25],size:[.75,1.4],reach:[10,90],rest:[6,120],sits:[1,8],flies:[3,9],loot:[0,6]};
  const own=e=>{const o={...FIRST,...e};for(const k in LIMIT)o[k]=max(LIMIT[k][0],min(LIMIT[k][1],+o[k]||0));o.loot=Math.round(o.loot);return o;};
  // SIGN: from its cry and its wings to its leap (s). CALM: none while he moves, nor so long after a fall (s), nor if he moves within SOON (s).
  const SIGN=1,CALM=2,SOON=2.6;
  // TAKES: how long it hangs at your belt, SNATCH: when the crystal is in its claws (s). GRAB: farther from where it reaches than so, and it reaches into nothing (m).
  const TAKES=.50,SNATCH=.20,GRAB=1.15;
  // BODY: a bullet meets it (m from its middle); BESIDE: it hears it whistle by.
  const BODY=.36,BESIDE=1;
  // ROUND: how wide its round about you is (m), TURNS: how many of them; V: how fast it flies (m/s): coming, round you, off with it.
  const ROUND=5,TURNS=1.15,V={comes:9.5,round:7.4,flees:8.2,home:9};
  // CATCH: so near your hand you catch what it drops (m), FALL: how fast that falls (m/s2); LOST: so long after it should have reached you it is gone (s): the bird finds it before you do. BACK: s until it lies in the nest then.
  const CATCH=1.15,FALL=9.5,LOST=1.7,BACK=6;
  // PICK: so near its nest you take back what lies there (m), EACH: one after the other (s). SHOO: so near it flies up and scolds (m).
  const PICK=1.75,EACH=.22,SHOO=4.2;
  // The nest: how wide it is, how high, how far its middle stands out from the rock (m).
  const NEST={r:.46,h:.30,out:.40};
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},off=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  // Does it want something from you? (you: see thiefBird.)
  const wants=(you,nest,o)=>you.stock>0&&!you.safe&&!(you.stock===1&&you.need)&&off(you.chest,nest)<o.reach;
  // A crystal that shall be at b in T s, from a: how fast it has to go now.
  const throwTo=(a,b,T)=>[(b[0]-a[0])/T,(b[1]-a[1])/T+FALL*T/2,(b[2]-a[2])/T],falls=(a,b)=>cl(.95+off(a,b)/15,1.15,2.7);
  return {FIRST,LIMIT,own,SIGN,CALM,SOON,TAKES,SNATCH,GRAB,BODY,BESIDE,ROUND,TURNS,V,CATCH,FALL,LOST,BACK,PICK,EACH,SHOO,NEST,add,sub,mul,dot,len,unit,cross,mix,mix3,cl,ease,off,wants,throwTo,falls};
})();

// One bird. o: {F(x,y,z): metres to the rock, none: what F gives where his rock is not made yet, nest: {at, out}: a place near the wall's face and the way out there, own: thiefRules.own(..), seed}.
// update(dt, you, him): you: {eye, look: unit, chest, hand: where you would catch, out: the way out from the rock at you (unit, level), stock: how many crystals you have, need: you are hurt or spent, safe: you are in the bubble, calm: s since you last fell}, him: {on: he moves, soon: s until he does, v: how fast}.
// S.events: {type, at ..}: take them out. S.gems: what falls. S.hoard: how many lie in the nest.
function thiefBird(o){
  const R=thiefRules,{add,sub,mul,dot,len,unit,cross,mix,mix3,cl,ease,off}=R,{min,max,abs,sin,cos,exp,PI,atan2,floor,sqrt,hypot,sign}=Math,own=o.own,k0=own.size,F=o.F,none=(o.none??1e9)-.01,UP=[0,1,0],G=9.8,SH=thiefShape;
  let seed=o.seed||77;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  const S={st:'off',t:0,clock:0,at:[0,-1e4,0],vel:[0,0,0],acc:[0,0,0],place:[0,-1e4,0],drift:[0,0,0],X:[1,0,0],Y:[0,1,0],Z:[0,0,1],
    phase:0,A:0,tuck:0,fold:1,lift:0,flare:0,warp:0,tail:.2,tailUp:0,tailTurn:0,legs:0,hold:0,grip:.4,jaw:0,puff:0,blink:0,load:0,touch:1,bob:0,bobV:0,bow:0,crouch:0,lag:1,look:[0,0,0],lookTo:[0,0,0],lookV:[0,0,0],
    sits:null,to:null,loot:false,rest:3,hoard:own.loot,gems:[],events:[],owed:0,owedT:0,turns:0,side:1,tries:0,nest:null,want:false,stats:{raids:0,taken:0,missed:0,hits:0,scared:0,caught:0,lost:0}};
  const tell=(type,d)=>S.events.push({type,at:S.place.slice(),...d}),go=(st,t=0)=>{S.st=st;S.t=t;};
  // ---------- his rock ----------
  const f=p=>F(p[0],p[1],p[2]),normal=(p,e=.22)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  // From a along the unit way d to the rock: the place, or null.
  function meets(a,d,most){let t=0;for(let i=0;i<60&&t<most;i++){const p=add(a,d,t),q=f(p);if(q<.006)return p;t+=max(.008,q*.86);}return null;}
  const sees=(a,b,keep=.05)=>{const v=sub(b,a),l=len(v),d=mul(v,1/(l||1));for(let t=.35;t<l-.25;){const q=f(add(a,d,t));if(q<keep)return false;t+=max(.06,q*.9);}return true;};
  const level=v=>unit([v[0],0,v[2]]),flat=(v,n)=>add(v,n,-dot(v,n));
  // ---------- where it sits ----------
  // p: on the rock, n: the way out there, to: whom it looks at. On a ledge it stands, on a wall it clings, its head towards you and a little up, its tail against the rock.
  function perch(p,n,to,more){
    const floor_=n[1]>.62,t=unit(flat(sub(to,p),n)),u=unit(flat(UP,n)),h0=floor_?t:unit(add(mul(u,.62),t,.85)),e=floor_?.52:.36,Z=unit(add(mul(h0,cos(e)),n,sin(e))),X=unit(cross(n,h0)),Y=cross(Z,X),c=add(p,n,(floor_?.212:.182)*k0);
    const feet=[1,-1].map(s=>{const q=add(add(add(p,X,.048*k0*s),h0,.012*k0),n,.12),g=meets(q,mul(n,-1),.4);return g||add(add(p,X,.048*k0*s),h0,.012*k0);});
    return {p,n,f:h0,X,Y,Z,c,e,feet,wall:!floor_,...more};
  }
  const roomy=q=>f(q.c)>.085*k0&&f(add(q.c,q.Z,.30*k0))>.05*k0&&f(add(q.c,q.n,.45))>.40&&f(add(q.c,q.Z,-.42*k0))>-.05;
  // Where it sits down to look at you: beside or above you, in the open, and there where you look, if that can be. (angle: how far that is from the middle of your view.)
  function seat(you){
    const N=you.out,T=unit(cross(UP,N));let best=null;
    for(const a of [-3.3,-2.5,-1.7,0,1.7,2.5,3.3])for(const b of [-.4,.4,1.2,2,2.8]){if(!a&&b<2)continue;
      const s=add(add(add(you.chest,N,.9),T,a),UP,b);if(f(s)<.35)continue;const p=meets(s,mul(N,-1),5);if(!p)continue;const n=normal(p,.16);if(n[1]<-.38)continue;
      const q=perch(p,n,you.chest),d=off(q.c,you.eye);if(d<1.9||d>5.6||!roomy(q))continue;const w=unit(sub(q.c,you.eye)),g=Math.acos(cl(dot(w,you.look),-1,1));if(!sees(you.eye,add(q.c,q.n,.1))||!sees(you.eye,add(q.c,q.Z,.25*k0)))continue;const shows=-dot(n,w);if(shows<.06)continue;
      const score=max(.15,g)+abs(d-3)*.10-(n[1]>.62?.25:0)+(b<0?.2:0)-.35*min(.5,shows);if(!best||score<best.score)best={...q,score,angle:g};}
    return best;
  }
  // ---------- its nest ----------
  function settle(){
    if(S.nest)return true;const {at,out}=o.nest,N=level(out);let p=null;for(const w of [5,3,1.6,.7]){const s=add(at,N,w);if(f(s)<.3||f(s)>=none)continue;p=meets(s,mul(N,-1),w+7);if(p)break;}if(!p||f(add(p,N,.3))>=none)return false;
    const n=normal(p,.3),a=own.turn*PI/180,ledge=n[1]>.62,c=ledge?add(p,UP,.03):add(p,N,R.NEST.out*k0),X0=unit(cross(UP,N)),Yn=unit(add(mul(UP,cos(a)),X0,sin(a))),X=unit(cross(Yn,N)),Z=cross(X,Yn),h=R.NEST.h*k0;
    S.nest={p,n,c,X,Y:Yn,Z,ledge,top:add(c,Yn,h*.55)};const r=add(add(c,Z,R.NEST.r*.72*k0),Yn,h*.80),q=perch(r,UP,add(r,add(Z,X,.8),3),{nest:true});for(const i of [0,1])q.feet[i]=add(add(r,q.X,.048*k0*(i?-1:1)),q.f,.012);S.nest.sits=q;S.nest.front=add(add(c,Z,2.6),UP,1.0);return true;
  }
  function sitAt(q){S.sits=q;S.to=null;S.touch=1;S.at=q.c.slice();S.vel=[0,0,0];S.acc=[0,0,0];}
  function home(){S.gems.length=0;S.owed=0;S.hoard=own.loot;S.loot=false;S.rest=4;S.tries=0;S.drift=[0,0,0];S.events.length=0;if(S.nest){sitAt(S.nest.sits);[S.X,S.Y,S.Z]=[S.nest.sits.X,S.nest.sits.Y,S.nest.sits.Z].map(v=>v.slice());S.fold=1;S.A=0;S.hold=0;go('nests');}else go('off');}

  // ---------- how it flies ----------
  // Towards a place, so fast; it gives way to the rock before it gets there. stop: it brakes to be there with no speed.
  function fly(dt,to,v,stop=false,most=13){
    const w=sub(to,S.at),l=len(w)||1,s=stop?min(v,l*2.6):v,a=mul(sub(mul(w,s/l),S.vel),3.2),b=len(a);if(b>most)for(let i=0;i<3;i++)a[i]*=most/b;
    const d=f(S.at),d2=f(add(S.at,S.vel,.40))+.2,m=min(d,d2);if(m<1.35){const n=normal(S.at,.4),c=dot(S.vel,n);for(let i=0;i<3;i++)a[i]+=n[i]*((1.35-m)*30+(c<0&&m<1?-c*5:0));if(d<.42)S.at=add(S.at,n,(.42-d)*min(1,dt*20));}
    const k=1-exp(-dt*9);for(let i=0;i<3;i++){S.acc[i]+=(a[i]-S.acc[i])*k;S.vel[i]+=S.acc[i]*dt;S.at[i]+=S.vel[i]*dt;}
  }
  // A bow in the air: from where and how it flies now to a place, there in T s, so fast.
  let C=null;const bow=(to,v1,T)=>{C={a:S.at.slice(),v:S.vel.slice(),to,v1,T,t:0};};
  function along(dt){
    C.t=min(C.T,C.t+dt);const T=C.T,k=C.t/T,a=k*k,b=a*k,h0=2*b-3*a+1,h1=b-2*a+k,h2=3*a-2*b,h3=b-a,d0=(6*a-6*k)/T,d1=3*a-4*k+1,d2=-d0,d3=3*a-2*k,v=S.vel.slice();
    for(let i=0;i<3;i++){S.at[i]=h0*C.a[i]+h1*T*C.v[i]+h2*C.to[i]+h3*T*C.v1[i];S.vel[i]=d0*C.a[i]+d1*C.v[i]+d2*C.to[i]+d3*C.v1[i];const q=(S.vel[i]-v[i])/dt;S.acc[i]+=(cl(q,-30,30)-S.acc[i])*(1-exp(-dt*22));}
    const d=f(S.at);if(d<.16){const n=normal(S.at,.2);S.at=add(S.at,n,min(.16-d,dt*2));}return C.t>=T;
  }
  // Off from where it sits: it pushes with its legs, its wings are up already.
  function leap(d,v){const q=S.sits;if(!q){return;}S.sits=null;S.vel=mul(unit(d),v);S.acc=mul(unit(d),14);S.phase=.05;S.A=1.1;tell('leaps');}

  // ---------- its body ----------
  const face=(Z,Y,k)=>{const z=unit(mix3(S.Z,Z,k));let y=mix3(S.Y,Y,k);y=unit(flat(y,z));S.X=cross(y,z);S.Y=y;S.Z=z;};
  const go1=(k,to,rate,dt)=>{S[k]+=(to-S[k])*(1-exp(-dt*rate));};
  // In the air: its wings carry it: they lie across to where it is pulled, so it leans into each turn by itself; the slower it is and the more it climbs or brakes, the more they work.
  function air(dt,{brake=0,at:to=null,reach=0,wild=0}={}){
    const s=len(S.vel),w=ease(1.2,4.2,s)*(1-brake*.7),d=to?unit(sub(to,S.at)):S.Z,ahead=unit(mix3(level(d).map((x,i)=>i===1?d[1]*.5:x),s>.05?mul(S.vel,1/s):d,w)),L=add(mul(S.acc,.85),UP,G);
    let U=flat(L,ahead);if(len(U)<1)U=flat(UP,ahead);U=unit(U);if(U[1]<.12)U=unit(add(U,UP,.35));const p=.05+.30*(1-ease(3,8,s))+.80*brake;
    const bank=dot(S.X,U);face(add(mul(ahead,cos(p)),U,sin(p)),add(mul(U,cos(p)),ahead,-sin(p)),1-exp(-dt*(brake>.4?12:9)));
    const lift=dot(L,U)/G,want=wild||cl(.18+(lift-.72)*.95+max(-1,S.vel[1]*.11)+max(0,1-s/6.5)*.72+.14*S.load+.35*brake,0,1.15),dive=ease(-2.6,-6,S.vel[1])*(1-brake);
    go1('A',want<.15?0:want,want>S.A?9:4.5,dt);go1('tuck',dive*.75,6,dt);go1('fold',0,S.fold>.3?13:16,dt);go1('lift',0,8,dt);go1('flare',brake,9,dt);go1('warp',cl(-bank*1.6,-1,1),9,dt);
    go1('tail',cl(.22+.75*brake+.35*abs(bank)+.25*(1-ease(2,6,s))),8,dt);go1('tailUp',-.16*brake+.05*lift-.05-.25*reach,7,dt);go1('tailTurn',cl(bank*.9,-.5,.5),8,dt);go1('legs',reach,reach?9:5,dt);go1('hold',S.loot?1:0,7,dt);go1('grip',S.loot?1:reach?.05:.55,12,dt);go1('load',S.loot?1:0,4,dt);
    S.touch=max(0,S.touch-dt/.11);S.bow*=exp(-dt*8);S.crouch*=exp(-dt*8);S.bob*=exp(-dt*8);S.bobV=0;
    beat(dt);
  }
  function beat(dt){const was=S.phase/(2*PI);S.phase+=dt*2*PI*(2.55+1.30*min(1.2,S.A));const now=S.phase/(2*PI);if(S.A>.12){if(floor(now)>floor(was))tell('beat',{A:S.A});if(floor(now-SH.DOWN)>floor(was-SH.DOWN))tell('up',{A:S.A});}if(now>1e4)S.phase%=2*PI;}
  // On its feet: its legs give and carry it back; it bows as it cries.
  function stands(dt,{lift=0,open=0,crouch=0,bow=0,fan=0}={}){
    const q=S.sits;S.bobV+=(-S.bob*190-S.bobV*17)*dt;S.bob=max(-.075,S.bob+S.bobV*dt);go1('bow',bow,14,dt);go1('crouch',crouch,13,dt);
    const e=q.e-S.bow*.62-S.crouch*.22,Z=unit(add(mul(q.f,cos(e)),q.n,sin(e))),Y=cross(Z,q.X),c=add(add(q.c,q.n,(S.bob-.058*S.crouch-.012*S.bow)*k0),q.f,(.030*S.bow+.014*S.crouch)*k0);
    face(Z,Y,1-exp(-dt*15));S.at=mix3(S.at,c,1-exp(-dt*40));S.vel=[0,0,0];S.acc=[0,0,0];S.touch=min(1,S.touch+dt/.07);
    go1('A',0,12,dt);go1('fold',1-open,open?12:S.fold<.5?8.5:6,dt);go1('lift',lift,12,dt);go1('flare',0,7,dt);go1('warp',0,7,dt);go1('tuck',0,7,dt);go1('tail',fan,9,dt);go1('tailUp',(q.wall?-.02:-.10)-.10*S.bow,8,dt);go1('tailTurn',0,8,dt);go1('legs',0,9,dt);go1('grip',.38,12,dt);go1('hold',0,9,dt);go1('load',0,9,dt);
  }
  // ---------- its head ----------
  // It does not follow with its eyes: it looks, holds, and looks anew, each time in less than a tenth of a second; often with one eye, its head on one side.
  let held=0,still=false;
  function gaze(dt,to,how){
    const v=sub(to,add(S.at,S.Z,.3*k0)),x=dot(v,S.X),y=dot(v,S.Y),z=dot(v,S.Z),l=hypot(x,z);let yaw=atan2(x,z),pitch=atan2(y,l);const lean=atan2(S.X[1],S.Y[1]);
    held-=dt;if(how==='sharp'){if(held<=0){held=A(.22,.85);const e=rnd(),one=e<.45?(yaw>=0?-1:1)*A(.35,.75):0;if(e>.80){yaw*=.35;pitch=pitch*.4+A(-.2,.3);}S.lookTo=[cl(yaw+one,-2.3,2.3),cl(pitch+A(-.08,.08),-1.25,1.0),(e<.45?-sign(one)*A(.15,.55):A(-.7,.7)*(rnd()<.35?1:.2))];}}
    else S.lookTo=[cl(yaw,-2.2,2.2),cl(pitch,-1.1,.9),cl(-lean*.8,-.9,.9)];
    const K=how==='sharp'?1500:260,D=how==='sharp'?68:30;for(let i=0;i<3;i++){S.lookV[i]+=((S.lookTo[i]-S.look[i])*K-S.lookV[i]*D)*dt;S.look[i]+=S.lookV[i]*dt;}
  }
  // Its cries: [when, how long] each; its beak opens to them.
  const CRIES={far:[[0,.34],[.52,.38]],sign:[[0,.26],[.40,.46]],hurt:[[0,.30]],scold:[[0,.17],[.25,.17],[.50,.22]],soft:[[0,.16]],proud:[[.05,.24],[.42,.24],[.80,.30]]};let cry=null;
  const cries=(kind,q)=>{cry={k:CRIES[kind],t:0};tell('cry',{kind,...q});};
  function mouth(dt){let j=0;if(cry){cry.t+=dt;for(const [a,d] of cry.k){const u=(cry.t-a)/d;if(u>-.12&&u<1.1)j=max(j,sin(PI*cl((u+.12)/1.22))**.7);}if(cry.t>1.4)cry=null;}S.jaw+=(j-S.jaw)*(1-exp(-dt*34));go1('puff',cry?.55+.45*j:S.st==='watches'?.18:0,9,dt);S.crying=j;}

  // ---------- what it does ----------
  const spare=()=>{S.loot=false;const p=foot();const y=S.lastYou,T=R.falls(p,y.hand),v=R.throwTo(p,y.hand,T);S.gems.push({at:p,vel:mix3(v,S.vel,.12),t:0,T,spin:A(2,5)*(rnd()<.5?-1:1),turn:A(0,6),hits:0});tell('drops',{at:p});};
  const foot=()=>{const q=SH.inFeet();return add(add(add(S.place,S.X,q[0]*k0),S.Y,q[1]*k0),S.Z,q[2]*k0);};
  // Shot at (near: how far beside it, m) or struck with a pick: it drops what it has, it is off. -> did it drop something?
  function scare(near=0,how='gun'){
    if(S.st==='off')return false;const had=S.loot,hit=near<=R.BODY+.12;if(hit)S.stats.hits++;S.stats.scared++;tell('feathers',{n:hit?13:4,hit});cries('hurt');if(had)spare();
    if(S.sits)leap(add(add(mul(S.sits.n,1),UP,.5),S.sits.X,A(-.6,.6)),4.4);S.to=null;S.rest=own.rest;S.tries=0;S.spin=(rnd()<.5?-1:1)*(hit?1:.45);S.spinT=0;go('startled');return had;
  }
  // Where it reaches for your belt: beside you, a little away from the rock; its middle there.
  function belt(you){const N=you.out,T=unit(cross(UP,N));return add(add(add(you.chest,N,.46),T,.56*S.side),UP,.10);}
  // Off with it: straight on, away from the rock, more or less where you look, and nothing in its way.
  function line(you){
    const N=you.out,T=unit(cross(UP,N));let best=null;for(const s of [1,-1])for(const a of [.38,.62,.9,1.25,1.57]){const d=unit([T[0]*s*cos(a)+N[0]*sin(a),.26,T[2]*s*cos(a)+N[2]*sin(a)]);let clear=true;for(let t=2;t<30&&clear;t+=2)if(f(add(S.at,d,t))<min(1.5,.45+t*.2))clear=false;const g=Math.acos(cl(dot(d,you.look),-1,1))+(clear?0:4)+a*.12;if(!best||g<best.g)best={g,d};}
    return best.d;
  }
  const busy=him=>him.on||him.soon<R.SOON;
  function round(dt,c,r,v,up=.5){
    const x=S.at[0]-c[0],z=S.at[2]-c[2],d=hypot(x,z),a=atan2(z,x),s=S.way||(S.way=dot(cross([x,0,z],S.vel),UP)>0?-1:1),b=a+s*(d>r*1.7?.45:.85),to=[c[0]+cos(b)*r,c[1]+up*sin(b*1+S.lean),c[2]+sin(b)*r];fly(dt,to,v);if(d<r*1.7){let e=atan2(S.at[2]-c[2],S.at[0]-c[0])-a;e-=2*PI*Math.round(e/(2*PI));S.turns+=abs(e)/(2*PI);}
  }
  const middle=you=>add(add(you.chest,you.out,R.ROUND+1.2),UP,1.4);
  const lands=(q,you)=>{S.to=q;const d=off(S.at,q.c);bow(q.c,add(mul(q.n,-.9),UP,q.wall?1.1:-.3),cl(d/5.6+.34,.7,1.7));go('lands');};
  function beside(you){const N=you.out,T=unit(cross(UP,N));let best=null;for(const [a,b,c] of [[2.7,.9,1.3],[-2.7,.9,1.3],[2.2,1.9,1.5],[-2.2,1.9,1.5],[0,3,1.6],[3.2,.3,2],[-3.2,.3,2]]){const p=add(add(add(you.chest,T,a),UP,b),N,c);if(f(p)<.95||f(p)>=none||!sees(you.eye,p))continue;const g=Math.acos(cl(dot(unit(sub(p,you.eye)),you.look),-1,1));if(!best||g<best.g)best={p,g};}return best&&best.p;}
  const DO={
    nests(dt,you,him){
      stands(dt,{lift:him.on?.3:0,open:him.on?.25:0,fan:him.on?.5:0,bow:S.crying*.8});const near=off(you.chest,S.nest.c);gaze(dt,near<14?you.eye:add(S.at,[sin(S.clock*.31)*4,-.6,cos(S.clock*.23)*4]),'sharp');
      if(near<R.SHOO&&S.bold<=0){leap(add(add(S.nest.Z.slice(),UP,.9),S.nest.X,.4),4.2);S.way=0;S.turns=0;S.lean=0;S.next=.1;go('scolds');return;}
      S.next-=dt;if(S.next<=0){S.next=A(5,11);if(near<26)cries('soft');}
      if(S.rest<=0&&S.want&&S.t>1&&near>R.SHOO+2&&!him.on&&you.calm>1){S.stats.raids++;cries('far');leap(add(add(S.nest.Z.slice(),UP,.55),unit(flat(sub(you.chest,S.at),UP)),.8),4.6);S.way=0;S.turns=0;S.lean=A(0,6);S.next=1.4;go('rounds');}
    },
    // It comes, and flies its round.
    rounds(dt,you,him){
      const c=middle(you),d=off(S.at,c);round(dt,c,R.ROUND,d>12?R.V.comes:R.V.round,.7);air(dt);gaze(dt,d<14?you.chest:add(S.at,S.vel),'soft');
      if((S.next-=dt)<=0&&d<16){S.next=A(2.6,3.4);cries('far');}
      if(!S.want){S.idle+=dt;if(S.idle>.6||you.stock<1)return go('homes');}else S.idle=0;if(S.t>30){S.rest=own.rest*.6;return go('homes');}
      if(S.turns>(S.tries?.45:R.TURNS)&&d<R.ROUND*1.8&&!busy(him)&&you.calm>R.CALM&&S.t>1.5){const q=seat(you),front=add(add(you.eye,you.look,4.3),UP,.2);S.turns=S.tries?.1:R.TURNS-.25;
        // (No place in your view: then it stands in the air before you.)
        if((!q||q.angle>1.05)&&f(front)>1.1&&sees(you.eye,front)){S.hover=front;S.side=dot(cross(UP,you.out),sub(front,you.chest))>=0?1:-1;bow(front,[0,.4,0],cl(off(S.at,front)/6+.4,.7,1.8));return go('stops');}
        if(q){S.side=dot(cross(UP,you.out),sub(q.c,you.chest))>=0?1:-1;lands(q,you);}
        // (None at all, and before you only rock: twice not, then it stands in the air beside you or over you, where there is room.)
        else if(++S.tries>1&&(S.hover=beside(you))){S.side=dot(cross(UP,you.out),sub(S.hover,you.chest))>=0?1:-1;bow(S.hover,[0,.4,0],cl(off(S.at,S.hover)/6+.4,.7,1.8));return go('stops');}
        else if(S.tries>4){S.rest=own.rest*.5;S.tries=0;go('homes');}}
    },
    // No place in your view: it stands in the air before you, and gives the sign there.
    stops(dt,you,him){
      const done=along(dt),left=C.T-C.t;air(dt,{brake:.62*ease(.7,.1,left),at:you.chest,reach:.4*ease(.5,.1,left)});gaze(dt,you.eye,'soft');
      if(him.on||!S.want||off(S.at,you.chest)>9){S.turns=.4;S.way=0;return go('rounds');}
      if(done){S.hover=S.at.slice();S.stats.signs=(S.stats.signs||0)+1;cries('sign');tell('sign');held=0;go('warns');}
    },
    lands(dt,you,him){
      const q=S.to,done=along(dt),left=C.T-C.t,k=ease(.62,.12,left);air(dt,{brake:k,at:add(q.c,q.f,3),reach:ease(.42,.14,left)});gaze(dt,you.chest,'soft');if(left<.16)face(q.Z,q.Y,1-exp(-dt*10));
      if(him.on&&!q.nest&&left>.25){S.turns=.2;S.way=0;return go('rounds');}
      if(done){const v=S.vel.slice();S.sits=q;S.to=null;S.bobV=cl(dot(v,q.n)*1.1,-1.6,0)-.35;S.vel=[0,0,0];S.touch=max(S.touch,.4);tell('lands',{at:q.p,nest:!!q.nest});held=.1;if(q.nest){if(S.loot){S.loot=false;S.hoard++;tell('stows');cries('proud');}S.rest=max(S.rest,2);S.bold=0;S.next=A(3,6);go('nests');}else{S.hopped=0;S.stay=0;go('watches');}}
    },
    // It has sat down, and looks.
    watches(dt,you,him){
      const q=S.sits;stands(dt,{lift:him.on?.35:0,open:him.on?.35:.0,fan:him.on?.6:.06,crouch:him.on?.6:0,bow:S.crying*.7+.42*max(0,sin(S.clock*3.7))**8/* (it bobs: it cannot make up its mind) */});gaze(dt,rnd()<.5?you.belt:you.eye,'sharp');S.stay+=dt;const d=off(q.c,you.eye);
      if(!S.want){if(S.stay>.5||you.stock<1){leap(add(add(q.n.slice(),UP,.6),q.X,.4),4.2);return go('homes');}}
      else if(d>7||d<.9||S.stay>own.sits+8){leap(add(add(q.n.slice(),UP,.6),q.X,.4),4.2);S.turns=.3;S.way=0;S.tries++;return go('rounds');}
      // (One hop nearer, sideways, before it dares.)
      if(!S.hopped&&S.t>.75&&d>2.3&&!him.on){S.hopped=1;const t=unit(flat(sub(you.chest,q.p),q.n)),p0=add(add(q.p,t,A(.36,.5)),q.n,.35),p=meets(p0,mul(q.n,-1),.8);if(p){const n=normal(p,.16),w=perch(p,n,you.chest);if(n[1]>-.38&&dot(n,q.n)>.75&&roomy(w)&&off(w.c,you.eye)>1.7){S.sits=null;S.to=w;S.hopA=q;S.touch=1;tell('hop');return go('hops');}}}
      if(S.t>own.sits+(S.stats.signs?0:1)&&!busy(him)&&you.calm>R.CALM&&!S.gems.length){S.stats.signs=(S.stats.signs||0)+1;cries('sign');tell('sign');held=0;go('warns');}
    },
    hops(dt,you){
      const a=S.hopA,b=S.to,T=.30,k=cl(S.t/T),e=ease(0,1,k),q={...b,n:unit(mix3(a.n,b.n,e)),f:unit(mix3(a.f,b.f,e)),X:unit(mix3(a.X,b.X,e)),c:add(mix3(a.c,b.c,k),b.n,.15*sin(PI*k)*k0)};S.sits=q;const up=sin(PI*k);q.feet=a.feet.map((p,i)=>add(mix3(p,b.feet[i],e),b.n,.075*up*k0));
      stands(dt,{open:.30*up,lift:.35*up,fan:.2*up});S.at=q.c.slice();gaze(dt,you.eye,'soft');if(k>=1){S.sits=b;S.to=null;S.bobV=-.8;tell('lands',{at:b.p,soft:true});go('watches',.9);}
    },
    // THE SIGN: two cries, its wings up, its throat out; then it ducks, and leaps.
    warns(dt,you,him){
      const w=ease(0,.16,S.t),duck=ease(R.SIGN-.24,R.SIGN-.05,S.t);
      if(S.sits){stands(dt,{open:.94*w,lift:(.72+.42*S.crying-.10*sin(S.clock*37)-.15*duck)*w,fan:1*w,crouch:duck,bow:.25*w+S.crying*.55-.4*duck});gaze(dt,you.belt,'soft');}
      else{fly(dt,S.hover,3,true);air(dt,{brake:.62,at:you.chest,reach:.55+.3*duck,wild:1.1});gaze(dt,you.belt,'soft');}
      if(!S.want||him.on||you.calm<R.CALM){if(S.sits)return go('watches',.2);S.way=0;S.turns=.6;return go('rounds');}
      if(S.t>=R.SIGN){const q=S.sits,to=belt(you),d=off(S.at,to);if(q)leap(add(add(mul(q.n,.8),unit(sub(to,S.at)),1.1),UP,.55),3.6);bow(to,add(mul(unit(flat(sub(you.chest,S.at),UP)),1.2),UP,.5),cl(.36+d/8.5,.55,1.05));go('swoops');}
    },
    swoops(dt,you,him){
      if(C.t<C.T*.62)C.to=belt(you);const done=along(dt),left=C.T-C.t,b=ease(.34,.06,left);air(dt,{brake:b*.9,at:you.chest,reach:ease(.40,.12,left),wild:left<.3?1.15:0});gaze(dt,you.belt,'soft');
      if(you.safe){S.way=0;S.turns=0;return go('rounds');}
      if(done){if(off(S.at,belt(you))<R.GRAB&&you.stock>0){S.took=false;return go('takes');}S.stats.missed++;tell('misses');cries('scold');S.tries++;S.way=0;S.turns=-.5;go('rounds');if(S.tries>3){S.tries=0;S.rest=own.rest*.6;go('homes');}}
    },
    // It hangs at your belt, its wings beat about you; a tug, and it has it.
    takes(dt,you){
      const to=add(belt(you),UP,.05*sin(S.t*24));for(let i=0;i<3;i++){const a=(to[i]-S.at[i])*130-S.vel[i]*17;S.vel[i]+=a*dt;S.acc[i]=cl(a,-9,9)*.4;S.at[i]+=S.vel[i]*dt;}air(dt,{brake:1,at:you.chest,reach:S.took?.4:1,wild:1.15});S.phase+=dt*5;gaze(dt,you.belt,'soft');if(!S.took)S.grip=S.t>.12?1:0;
      if(!S.took&&S.t>=R.SNATCH){if(you.stock<1||you.safe){S.way=0;S.turns=0;return go('rounds');}S.took=S.loot=true;S.stats.taken++;S.rest=own.rest+own.flies+3;S.hold=1;S.legs=.4;tell('takes');}
      if(S.t>=R.TAKES){S.line=line(you);S.from=S.at.slice();S.far=0;S.vel=add(mul(S.line,2.6),UP,.8);S.tries=0;go('flees');cries('proud');}
    },
    // In a straight line, heavy with it: five seconds to hit it, or to shoot beside it.
    flees(dt,you){
      const v=min(R.V.flees,3.4+S.t*2.1);S.far+=v*dt;fly(dt,add(add(S.from,S.line,S.far+4.5),UP,.10*sin(S.t*2.2)),v);air(dt);gaze(dt,S.t<.8?add(S.at,S.line,9):S.t%1.9<.35?you.eye:add(S.at,S.line,9),'soft');if(S.t>=own.flies)go('homes');
    },
    homes(dt,you,him){
      const n=S.nest,d=off(S.at,n.front),far=off(S.at,n.c);
      // (Round what stands between: it keeps off the rock by itself; from behind him it first goes outwards.)
      let to=n.front;if(d>6&&!sees(S.at,n.front,.5)){const w=sub(n.front,S.at),q=normal(S.at,1.2),out=f(S.at)<9?q:S.nest.Z;to=add(add(S.at,unit(flat(w,out)),5),out,f(S.at)<3?4:1.6);}
      fly(dt,to,d>8?R.V.home:max(3.4,d*1.1));air(dt);gaze(dt,add(S.at,S.vel),'soft');
      if(d<1.6||far<2.4){if(off(you.chest,n.c)<R.SHOO&&S.bold<=0){S.way=0;S.turns=0;S.lean=0;S.next=.2;return go('scolds');}lands(n.sits,you);}
      else if(S.t>40){S.at=n.front.slice();S.vel=[0,0,0];S.t=0;}
      if(S.want&&!S.loot&&S.rest<=0&&S.t>2&&off(S.at,you.chest)<16&&!him.on){S.way=0;S.turns=0;S.next=.4;go('rounds');}
    },
    // Hit: it tumbles, catches itself, and is off.
    startled(dt,you){
      S.spinT+=dt;const k=S.t/.6,side=S.X;for(let i=0;i<3;i++){const a=(i===1?-7.5*(1-k*1.6):0)+side[i]*S.spin*5*(1-k)-S.vel[i]*.8;S.acc[i]=a;S.vel[i]+=a*dt;S.at[i]+=S.vel[i]*dt;}const d=f(S.at);if(d<.6){const n=normal(S.at,.3);S.vel=add(S.vel,n,(.6-d)*30*dt);if(d<.25)S.at=add(S.at,n,(.25-d)*min(1,dt*30));}
      air(dt,{wild:1.15,reach:.5*(1-k)});const r=S.spin*7.5*sin(PI*cl(k))*dt;[S.X,S.Y]=[add(mul(S.X,cos(r)),S.Y,sin(r)),add(mul(S.Y,cos(r)),S.X,-sin(r))];S.phase+=dt*6*(1-k);gaze(dt,add(S.at,S.vel),'soft');if(S.t>=.6)go('homes');
    },
    // Somebody is at its nest: round it, and scold; it does nothing else.
    scolds(dt,you){
      const c=add(add(S.nest.c,S.nest.Z,4.6),UP,1.6);round(dt,c,3.6,6.4,.5);air(dt);gaze(dt,you.eye,'soft');if((S.next-=dt)<=0){S.next=A(1.3,2);cries('scold');}
      if(off(you.chest,S.nest.c)>R.SHOO*1.7||S.t>15){S.bold=S.t>15?8:0;S.rest=max(S.rest,5);go('homes');}
    }};
  // ---------- what falls ----------
  function gems(dt,you){
    for(const g of S.gems){g.t+=dt;g.turn+=g.spin*dt;const left=g.T-g.t;
      if(g.sure&&left>dt){g.vel=R.throwTo(g.at,you.hand,left);}/* (out of its nest: straight to you) */
      else if(left>.08&&!g.hits){const w=sub(R.throwTo(g.at,you.hand,left),g.vel),l=len(w),k=min(1,3*dt/(l||1)*(1+2*ease(.5,.1,left)));g.vel=add(g.vel,w,k);/* (you have moved on a little: it follows, but not far) */}
      g.vel[1]-=R.FALL*dt;g.at=add(g.at,g.vel,dt);const d=g.sure?1:f(g.at);if(d<.09){const n=normal(g.at,.12),v=dot(g.vel,n);g.at=add(g.at,n,.09-d);if(v<0){g.vel=add(g.vel,n,-1.45*v);if(v<-1){g.hits++;S.events.push({type:'clinks',at:g.at.slice(),v:-v});}}}
      if(g.t>.18&&off(g.at,you.hand)<R.CATCH){g.done=true;S.stats.caught++;S.events.push({type:'caught',at:g.at.slice()});}
      else if(g.t>g.T+R.LOST){g.done=true;S.stats.lost++;S.owed++;S.owedT=R.BACK;S.events.push({type:'lost',at:g.at.slice()});}}
    S.gems=S.gems.filter(g=>!g.done);if(S.owed&&(S.owedT-=dt)<=0){S.hoard+=S.owed;S.owed=0;}
  }
  // One of those in the nest is yours again.
  const pick=()=>S.hoard>0?(S.hoard--,true):false;

  S.crying=0;S.bold=0;S.next=2;S.idle=0;S.way=0;S.lean=0;S.lastYou=null;S.belt=null;
  function update(dt,you,him){
    S.clock+=dt;S.lastYou=you;you.belt=you.belt||add(you.chest,UP,-.25);if(S.st==='off'){if(!settle())return;home();}
    S.t+=dt;S.rest=max(0,S.rest-dt);S.bold=max(0,S.bold-dt);S.want=R.wants(you,S.nest.c,own);
    DO[S.st](dt,you,him);mouth(dt);gems(dt,you);if(S.blink>0)S.blink=max(0,S.blink-dt/.11);else if(rnd()<dt*.3)S.blink=1;
    // The air does not go along with him: as he moves, it lags behind his rock for a moment.
    const loose=S.sits||/^(lands|swoops|takes)$/.test(S.st)?0:1;for(let i=0;i<3;i++){S.drift[i]+=(-(him.v?him.v[i]:0)*.55*loose-S.drift[i]*(loose?1.3:5))*dt;S.drift[i]=cl(S.drift[i],-2,2);}
    let k=1;if(loose&&len(S.drift)>.05)for(;k>0&&f(add(S.at,S.drift,k))<.5;)k-=.05;S.lag+=cl(max(0,k)-S.lag,-dt*3,dt*1.5);/* (never at once: it would jump) */
    // Its body goes up and down with the stroke: down while the wings press.
    const [,,d,u]=SH.stroke(S.phase),h=-.050*min(1.1,S.A)*(d-u)*k0;S.place=add(add(S.at,S.drift,S.lag),S.Y,S.sits?0:h);
    if(!S.sits){const d=f(S.place);if(d<.12)S.place=add(S.place,normal(S.place,.2),.12-d);}// (Its middle is never in his rock.)
  }
  // For thief-shape.js: how it holds itself just now.
  function pose(){
    let feet=null;const q=S.sits||S.to;if(S.touch>0&&q&&q.feet||S.touch>0&&S.gone){const at=(q&&q.feet)||S.gone,n=q?q.n:S.gone.n,ff=q?q.f:S.gone.f;S.gone=Object.assign(at.map(p=>p.slice()),{n,f:ff});const loc=v=>[dot(v,S.X),dot(v,S.Y),dot(v,S.Z)];feet=[1,-1].map((s,i)=>{const a=SH.airFoot(s,S.legs,S.hold),b={p:mul(loc(sub(at[i],S.place)),1/k0),n:loc(n),f:loc(ff)},t=ease(0,1,S.touch);return {p:mix3(a.p,b.p,t),n:unit(mix3(unit(a.n),b.n,t)),f:unit(mix3(unit(a.f),b.f,t))};});}
    return {phase:S.phase,A:S.A,tuck:S.tuck,fold:S.fold,lift:S.lift,flare:S.flare,warp:S.warp,tail:S.tail,tailUp:S.tailUp,tailTurn:S.tailTurn,look:S.look,jaw:S.jaw,puff:S.puff,feet,legs:S.legs,hold:S.hold,grip:S.grip,load:S.load};
  }
  // How near a ray (unit way d) comes to it: {dist, near} or null.
  function hit(a,d,r=R.BODY*k0){if(S.st==='off')return null;const v=sub(S.place,a),t=dot(v,d);if(t<0)return null;const n=len(add(v,d,-t));return n<=r?{dist:max(0,t-sqrt(max(0,r*r-n*n))),near:n}:null;}
  return {S,own,update,pose,hit,scare,pick,home,foot,settle,seat,sees,F};
}
// ---------- into a level ----------
function thiefBirds(level,list,o={}){
  const R=thiefRules,S=level.thieves=level.thieves||{list:[],play:null},wall=S.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];S.list.push(...list);S.o=o;
  // Nothing grows through a nest. (look.js, air.js, journey-vines.js: bare, beds; on the small leg giant-grow.js: barren.)
  const r=e=>R.NEST.r*R.own(e).size+.35;
  if(level.walls){const l=list.map(e=>[wall(e),e.u,e.v,r(e)]);for(const [q,...b] of l)(q.beds=q.beds||[]).push(b);const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,u,v,w] of l)if(q.part===part&&Math.abs(y-v)<w&&Math.hypot(x*q.s[0]+z*q.s[1]-u,y-v)<w)return true;return bare?bare(part,x,y,z,...a):0;};}
  else{const at=list.map(e=>[...o.place(null,e.u,e.v),r(e)]),no=level.barren;level.barren=(x,y,z)=>at.some(b=>Math.hypot(x-b[0],y>b[1]?Math.max(0,y-b[1]-.7):y-b[1],z-b[2])<b[3])||!!no&&no(x,y,z);}
  S.set=l=>{S.list=l.slice();if(S.play)S.play.make();};S.fits=e=>S.play?S.play.fits(e):'';if(S.hung)return level;S.hung=true;
  const demo=level.demo;level.demo=(scene,p,fight)=>thiefPlay(scene,p,fight,level,o,demo(scene,p,fight));
  // No pick holds in a nest. (Asked for from the beginning on: before the play is there.)
  const surface=level.surface;level.surface=(q,n)=>S.play&&S.play.inNest(q)?{kind:'gone',tile:-1,lean:false}:surface(q,n);return level;
}
// (To try it on him: ?level=veteran&thief=1; ?level=journey&climb=knee&thief=1, also hip, core, head; thief=2: two of them.)
thiefBirds.try=(level,n,id)=>{if(Array.isArray(level.kit)&&!level.kit.includes('crystal')){level.kit=[...level.kit,'crystal'];level.noCrystals=false;}/* (else there is nothing to steal) */const q=level.walls.find(w=>w.id===id)||level.walls[0],l=q.camps?q.camps[0]:q.ledges[0],u=(v,a,b)=>q.camps?l.u+a:journeyRock.at(q).at0(v)+b;return thiefBirds(level,[{u:u(l.v+13,-6,-3),v:l.v+13,loot:1,rest:14,wall:q.id},{u:u(l.v+26,9,3),v:l.v+26,turn:8,size:.9,wall:q.id}].slice(0,n));};

// ---------- in the game: what they see of you, what they do to you, what you do to them (browser only) ----------
function thiefPlay(scene,p,fight,level,o,room){
  const R=thiefRules,{sin,cos,min,max,hypot,abs,random,exp}=Math,{add,sub,mul,dot,len,unit,mix3}=R,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,K=level.space,S=level.thieves,UP=[0,1,0],say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},crystal=()=>typeof game!=='undefined'&&game?game.crystal:null;
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]),FAR=body?giantSkin.FAR:1e3;
  // ---------- those of one part of him each. H.to: your frame -> his part's metres, H.fro: back. (On the small leg both are the same.) ----------
  let herds=[];
  const rock=H=>H.n===null?(x,y,z)=>level.F(x,y,z):(x,y,z)=>H.own?near.own(H.own,x,y,z):FAR;
  function make(){
    for(const H of herds)if(H.look)H.look.gone();const all=new Map();for(const e of S.list){const q=S.wall(e),k=q&&body?body.part(q.part):null;if(!all.has(k))all.set(k,[]);all.get(k).push([q,e]);}
    herds=[...all].map(([n,es])=>{const H={n,own:null,to:I,fro:I,on:n===null,out:null};H.rock=rock(H);H.list=es.map(([q,e],i)=>Object.assign(thiefBird({F:H.rock,none:FAR,nest:{at:place(q,e.u,e.v),out:outward(q,e.u,e.v)},own:R.own(e),seed:101+i*37}),{entry:e,take:0}));H.look=typeof thiefLook!=='undefined'?thiefLook(scene,level,H):null;return H;});
  }
  function turn(H){if(H.n===null)return true;const q=near.parts.get(H.n);H.own=q||null;H.on=!!(q&&q.e);if(H.on){H.to=q.at.elements;H.fro=q.back.elements;}return H.on;}
  // Is that place of yours in a nest?
  function inNest(q){for(const H of herds)if(H.on)for(const T of H.list){const n=T.S.nest;if(!n)continue;const v=sub(spot(H.to,[q.x,q.y,q.z]),n.c),k=T.own.size;if(hypot(dot(v,n.X),dot(v,n.Z))<R.NEST.r*k&&abs(dot(v,n.Y))<.20*k)return true;}return false;}
  // It gives way under nobody, and nobody goes through it: whoever comes into it is pushed aside, a little each step.
  function aside(){
    for(const H of herds)if(H.on)for(const T of H.list){const n=T.S.nest;if(!n)continue;const a=spot(H.to,[p.x,p.y+.9,p.z]);if(R.off(a,n.c)>2.4)continue;const v=sub(a,n.c),h=dot(v,UP),k=T.own.size;if(abs(h)>.9+.20*k)continue;const x=v[0],z=v[2],d=hypot(x,z)||1e-3,r=(R.NEST.r*.86+.26)*k;if(d>=r)continue;
      const w=way(H.fro,mul([x/d,0,z/d],min(.018,(r-d)*.25))),q=[p.x+w[0],p.y+w[1],p.z+w[2]];if(!K.insideBody(q[0],q[1],q[2],p.crouch||p.sliding?1.25:1.8)){p.x=q[0];p.y=q[1];p.z=q[2];}}
  }
  // ---------- what it knows of you ----------
  let calm=9,puts=near?near.S.puts||0:0,anew=false,clock=0;const him={on:false,soon:9,v:[0,0,0]};
  const look=()=>[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)],stock=()=>{const c=crystal();return c?c.state.stock:0;},safe=()=>{if(level.safe)return level.safe();const c=crystal();return !!c&&!!c.state.bubble&&c.hold.active;};
  function you(H,dt){
    const eye=spot(H.to,[p.x,p.y+(p.eye||1.68),p.z]),l=way(H.to,look()),chest=spot(H.to,[p.x,p.y+1.15,p.z]),F=H.rock,e=.5,d=F(...chest);let n=null;
    if(d<4.5){const g=[F(chest[0]+e,chest[1],chest[2])-F(chest[0]-e,chest[1],chest[2]),0,F(chest[0],chest[1],chest[2]+e)-F(chest[0],chest[1],chest[2]-e)];if(hypot(g[0],g[2])>.05)n=unit(g);}if(!n)n=unit([l[0],0,l[2]+1e-6]);H.out=H.out?unit(mix3(H.out,n,1-exp(-dt*5))):n;
    const hang=climb.active;return {eye,look:l,chest,belt:add(chest,UP,-.22),hand:add(add(eye,l,hang?.35:.6),add(mul(UP,-.35),H.out,hang?.35:0)),out:H.out,stock:stock(),need:!!level.health&&level.health.hp<40||C().stam<18,safe:safe(),calm};
  }
  // ---------- what the handgun and the picks meet ----------
  let shots=0,struck=false;const other=level.foes;
  level.foes={...other,
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const H of herds)if(H.on)for(const T of H.list){const h=T.hit(spot(H.to,a),way(H.to,d));if(h&&(!b||h.dist<b.dist))b={dist:h.dist,near:h.near,foe:T,thief:H};}return b;},
    shoot(h,how){if(!h.thief)return other?other.shoot(h,how):false;struck=true;h.foe.scare(h.near,how);return false;}};
  // A shot that goes by it within a metre counts, too.
  const ray=new THREE.Ray();
  function beside(){
    const g=C().gun;if(!g)return;if(g.shots>shots&&!struck){const a=[p.x,p.y+(p.eye||1.68),p.z],d=look();ray.origin.set(...a);ray.direction.set(...d);const w=level.rayDistance(ray);for(const H of herds)if(H.on)for(const T of H.list){const h=T.hit(spot(H.to,a),way(H.to,d),R.BESIDE);if(h&&h.dist<w+.3)T.scare(h.near,'gun');}}shots=g.shots;struck=false;
  }
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=[0,0,0,0];let hint=-1,left=0;
  level.hints.splice(own,0,'A thief! It wants your blue crystal. Shoot, and it is off','It has your crystal! Shoot: it drops it','Your crystal lies in its nest now: take it back there','From its nest: yours again');
  const tell=(i,s)=>{if(told[i]++<TAUGHT){hint=i;left=s;}};level.part=q=>left>0?own+hint:part(q);level.urgent=()=>left>0||!!urgent&&urgent();
  // ---------- heard: from its side, less far off ----------
  const N=typeof thiefSound!=='undefined'?thiefSound:null;let warm=.6;
  function hear(what,v,at,by){if(!N)return;const x=at[0]-p.x,y=at[1]-p.y-1.5,z=at[2]-p.z,d=hypot(x,y,z)||1,g=v/(1+(max(0,d-by*.4)/by)**1.5);if(g>.012)say('part',N.next(what),{v:2*g,pan:(x*cos(p.yaw)-z*sin(p.yaw))/d*min(1,d/2)*.9,rate:N.RATE,pitch:.97+.06*random(),wait:min(.5,d/343)});}
  // ---------- each step ----------
  function step(dt){
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;calm=0;if(anew){anew=false;for(const H of herds)for(const T of H.list)T.home();}}else if(!near&&anew){anew=false;calm=0;for(const H of herds)for(const T of H.list)T.home();}
    if(body&&body.S.wait)return;clock+=dt;const M=body?body.jolts.M:room.course&&room.course.M,c=crystal();him.on=false;him.soon=9;if(M){for(const q of M.S.moves){const t=q.t0-M.S.t;if(t<=0)him.on=true;else him.soon=min(him.soon,t);}}
    calm=!p.ground&&C().mode==='free'&&p.vy<-5||room.chute&&room.chute.open?0:calm+dt;beside();aside();
    for(const H of herds){if(!turn(H))continue;const u=you(H,dt);him.v=M?way(H.to,M.S.v):[0,0,0];
      for(const T of H.list){T.update(dt,u,him);const s=T.S;
        for(const e of s.events.splice(0)){const at=spot(H.fro,e.at),t=e.type;
          if(t==='beat')hear('beat',.30+.55*min(1.1,e.A),at,7);else if(t==='up')hear('up',.6*e.A,at,4);else if(t==='cry')hear(e.kind,1,at,N?N.CRY[e.kind]:9);else if(N&&N.WHEN[t]){const w=N.WHEN[t];hear(w[0],w[1]*(e.soft?.6:1),at,w[2]);}
          if(t==='sign')tell(0,2.4);
          else if(t==='takes'){if(c){c.state.stock=max(0,c.state.stock-1);}tell(1,4);if(room.shake)room.shake.k=max(room.shake.k,1.5);}
          else if(t==='feathers'){if(H.look)H.look.feathers(e.at,s.vel,e.n);}
          else if(t==='caught'){if(c){c.state.stock++;c.state.gotFlash=1;}say('crystalDeploy');left=0;}
          else if(t==='stows'||t==='lost')tell(2,4);}
        // What lies in its nest: come near, and it is yours: one after the other.
        if(s.nest&&s.hoard>0&&(T.take-=dt)<=0){const a=add(s.nest.c,s.nest.Y,.12);if(R.off(u.chest,a)<R.PICK&&T.sees(u.eye,add(a,s.nest.Y,.25),.02)&&T.pick()){T.take=R.EACH;tell(3,3);s.gems.push({at:add(a,s.nest.Y,.12),vel:R.throwTo(a,u.hand,.42),t:0,T:.42,spin:5,turn:random()*6,hits:0,sure:true});}}}}
  }
  let then=performance.now();make();
  // Can its nest be there? '' yes; 'rock': there is none; 'far': his rock is not made there yet; 'room': no free air before it.
  function fits(e){const q=S.wall(e),n=q&&body?body.part(q.part):null,H={n,own:n===null?null:near.parts.get(n)},F=rock(H),T=thiefBird({F,none:FAR,nest:{at:place(q,e.u,e.v),out:outward(q,e.u,e.v)},own:R.own(e)});if(n!==null&&!H.own)return 'far';if(!T.settle())return F(...place(q,e.u,e.v))>=FAR-.01?'far':'rock';const w=T.S.nest;for(const [a,b,c] of [[0,.9,.3],[1.2,.8,1.2],[-1.2,.8,1.2],[0,.4,2.6]])if(F(...add(add(add(w.c,w.X,a),w.Y,b),w.Z,c))<.35)return 'room';return '';}
  const api=S.play={get herds(){return herds;},him,make,inNest,fits,you};
  return Object.assign(Object.create(room),{thieves:api,body(dt){step(dt);return room.body(dt);},key(code){if(code==='Minus')anew=true;return room.key(code);},
    update(dt){room.update(dt);left=max(0,left-dt);if(N&&clock>warm)warm=N.warm()?clock+.1:Infinity;},
    view(camera){room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;for(const H of herds){const on=turn(H);if(H.look)H.look.view(camera,dt,on);}}});
}
if(typeof module!=='undefined'){if(typeof thiefShape==='undefined')globalThis.thiefShape=require('./thief-shape.js').thiefShape;module.exports={thiefRules,thiefBird,thiefBirds};}
