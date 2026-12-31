'use strict';
// THE SANDBAG LIFT: an old lift of the war. A great stone on the other end of its rope would pull it up; one great bag of sand, that hangs outside on the arm of the lift, holds it down. A bullet makes a hole in the bag (a pickaxe, too): the sand runs out, the lift gets lighter, and the stone carries you up. A second hole: it shoots up. It strikes the beam at the top: who jumps just then flies on.
// Up there an old bin lets damp sand run into the bag, that shuts its holes: heavy again, it sinks back.
// sandRules: how it goes; sandBag: the form of the bag, full to empty; sandLift({rise, side, rock, turn}): the machine as a room of the kit (parts/kit-shape.js). All pure, Node-tested: tests/sandbag-tests.js. sandbagLift(level, list, o): sets any number of them on the walking giant (kit-on-him.js). bagPlay: the shots, the shine (browser). How it looks and sounds: sandbag-look.js; its room: sandbag-room.js.
// list: plain numbers: {u, v: the middle of its floor as it is down, in the wall's metres; rise: how far up it goes (m, 8 to 60); side: 1 or -1: to which side it is open (the stone hangs on the other); turn: about the upright (degrees); out: farther out than it needs (m); one, two: how fast with one hole, with two (m/s); wall: its id}.
// Metres of its own: x aside, y up from its floor as it is down, z out from his rock (z 0: where it stands out farthest behind it).
const sandRules=(()=>{
  const {min,max,abs,exp,sqrt}=Math,clamp=(v,a=0,b=1)=>max(a,min(b,v));
  // ONE, TWO: how fast it goes up with one hole, with two or more (m/s; slower at first, faster as the bag gets empty). LOST: so much of the sand has to be gone before it leaves the ground. PULL: how it gathers speed (m/s2), with one hole, with two.
  // SINK: down again (m/s). FILL: the bin fills the bag (s). ALONE: so long after the last one has got off (s); LEFT: if nobody came along; LONG: with somebody on it.
  // HOP: who jumps off it takes that part of its speed along, till LATE s after it has struck the beam (over from GOOD on). SPRING, DAMP: the ropes on the beam that catch it.
  const R={RISE:24,ONE:3.8,TWO:8.8,LOST:.09,PULL:[2.6,10],SINK:6.5,FILL:1.2,ALONE:2.6,LEFT:1,LONG:12,HOP:.47,GOOD:.13,LATE:.30,JUMP:7.85,MOST:12.6,SPRING:900,DAMP:30,HOLES:8};
  const one=(rise=R.RISE,a=R.ONE,b=R.TWO)=>({rise,one:a,two:b,y:0,v:0,sand:1,T:rise/a*1.3,holes:[],flow:0,was:0,fill:false,off:0,on:0,rode:false,up:false,fast:0,since:9,t:0});
  // A hole, where: any more than two only let it look worse. false: the bin is just filling it, or it is empty.
  const ready=q=>!q.fill&&q.sand>.03,hole=(q,at)=>{if(!ready(q))return false;q.holes.push({...at,t:0,shut:false});if(q.holes.length>R.HOLES)q.holes.splice(max(0,q.holes.findIndex(h=>h.shut)),1);return true;};
  const open=q=>q.holes.reduce((n,h)=>n+!h.shut,0);
  // One step. somebody: stands or hangs on it. tell(what, how fast): 'go', 'top', 'fill', 'full', 'sink', 'low'.
  function step(q,dt,somebody=false,tell=()=>{}){
    q.t+=dt;for(const h of q.holes)h.t+=dt;const n=min(2,open(q));q.flow=q.sand>0?n:0;if(n>q.was)q.was=n;
    if(q.flow)q.sand=max(0,q.sand-q.flow/q.T*dt);
    if(q.fill&&(q.sand+=dt/R.FILL)>=1){q.sand=1;q.fill=false;q.was=0;for(const h of q.holes)h.shut=true;tell('full',0);}
    const lost=1-q.sand,down=q.sand>=1&&!open(q);
    const v0=q.v,top=q.y>=q.rise;
    if(!down&&!q.fill&&lost>R.LOST&&!top&&!q.up){
      const want=(q.was>1?q.two:q.one)*(.84+.32*min(1,lost*1.15)),a=R.PULL[q.was>1?1:0];if(q.y<=0&&v0<=0)tell('go',q.was);q.v=q.v<want?min(want,q.v+a*dt):max(want,q.v-6*dt);if(somebody)q.rode=true;}
    else if(!down&&(top||q.up)){
      // Against the ropes on the beam; the stone holds it there.
      if(!q.up){q.up=true;q.since=0;q.off=q.on=0;tell('top',q.v);}q.v+=((top?-R.SPRING*(q.y-q.rise)-R.DAMP*q.v:0)+12)*dt;
      if(!q.fill){if(somebody){q.on+=dt;q.off=0;q.rode=true;}else q.off+=dt;if(q.off>(q.rode?R.ALONE:R.LEFT)||q.on>R.LONG){q.fill=true;tell('fill',0);}}}
    if(down&&(q.y>0||q.up)){if(q.up){q.up=false;tell('sink',0);}/* (Its brake: slower and slower.) */const want=-min(R.SINK,sqrt(9*max(0,q.y))+.45);q.v=q.v>want?max(want,q.v-5*dt):min(want,q.v+18*dt);}
    else if(q.up&&q.y<q.rise-1)q.up=false;
    q.y+=q.v*dt;if(q.y<=0){if(q.v<0){tell('low',-q.v);q.v=0;q.rode=false;}q.y=0;}
    if(q.up)q.since+=dt;else{q.fast=max(0,q.v);q.since=0;}
  }
  // Who jumps off it now: how fast up (m/s).
  const leap=q=>min(R.MOST,R.JUMP+R.HOP*q.fast*clamp((R.LATE-q.since)/(R.LATE-R.GOOD)));
  return Object.assign(R,{one,ready,hole,open,step,leap,clamp});
})();

// THE BAG: h: 0 at its bottom, 1 at its neck; s: how full. Its folds stand round it (a: rad). Told from its hook: it hangs down (y less than 0).
const sandBag=(()=>{
  const {min,max,cos,sin,sqrt,hypot,PI,abs}=Math,soft=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x);},NECK=.62,LONG=2.05,WIDE=.80;
  // Full: heavy below, drawn together at its neck; empty: a rag with a fist of sand in it.
  const full=h=>h<.32?WIDE*sqrt(max(0,1-(1-h/.32)**2)):.15+(WIDE-.15)*(.5+.5*cos(PI*((h-.32)/.68)**1.2)),rag=h=>h<.10?.25*sqrt(max(0,1-(1-h/.10)**2)):.25-.12*soft(.1,1,h);
  // So high the sand stands in it.
  const level=s=>.03+.9*s**.8,slack=(h,s)=>1-soft(level(s)+.16,level(s)-.12,h),long=s=>LONG*(1+.07*(1-s));
  function round(h,s){const k=slack(h,s),q=.42+.58*max(0,s)**.42;return full(h)*q*(1-k)+rag(h)*k;}
  // .. with its folds, and drawn in under the six ropes of its sling.
  function wide(a,h,s){const k=slack(h,s),r=round(h,s),e=soft(0,.08,h);return r*(1+k*e*(.20*sin(a*5+h*2.1)+.13*sin(a*8-h*3+1)+.07*sin(a*13+2))+(1-k)*e*(.030*sin(a*2+1)+.018*sin(a*7+h*9))-.045*(1-.6*k)*e*max(0,cos(a*6))**14);}
  // Metres to it from a place told from its hook (its folds left out).
  const N=9;function far(x,y,z,s){const l=long(s),r=hypot(x,z),h=(y+NECK+l)/l;let d=1e9,px=0,py=-NECK-l;for(let i=1;i<=N;i++){const k=i/N,q=round(k,s),b=-NECK-l+l*k,u=q-px,v=b-py,t=max(0,min(1,((r-px)*u+(y-py)*v)/(u*u+v*v||1)));d=min(d,hypot(r-px-u*t,y-py-v*t));px=q;py=b;}return h>0&&h<1&&r<round(h,s)?-d:d;}
  // What a bullet (or a pick) meets: from o along w (its own metres), as far as most: {t, a, h} or null. near: so close by it counts.
  function hit(o,w,s,near=.05,most=90){const m=-NECK-long(s)/2,b=-(o[0]*w[0]+(o[1]-m)*w[1]+o[2]*w[2]);let t=max(0,b-2);if(b<-2)return null;for(let i=0;i<60&&t<most&&t<b+2;i++){const p=o.map((v,j)=>v+w[j]*t),d=far(...p,s)-near;if(d<.012)return {t,...at(p,s)};t+=max(.01,d);}return null;}
  const at=([x,y,z],s)=>({a:Math.atan2(x,z),h:max(.10,min(.86,(y+NECK+long(s))/long(s)))});
  // The place of such a hole now, and which way it looks. As the sand sinks the cloth tears on under its weight: low: where it runs out.
  const low=(q,s)=>max(.07,min(q.h,level(s)-.10)),place=(a,h,s)=>{const r=wide(a,h,s);return [sin(a)*r,-NECK-long(s)*(1-h),cos(a)*r];};
  return {NECK,LONG,WIDE,long,level,slack,round,wide,far,hit,at,low,place,soft};
})();

const sandLift=(()=>{
  const {max,min,sin,cos,hypot,atan2,PI,abs,round,exp,ceil,sqrt}=Math,Q=sandRules,B=sandBag,UP=[0,0,PI/2],SIDE=[0,PI/2,0];
  // ZC: the middle of its floor from the rock (m), W, D: half its floor. ROPE: where the rope holds it (z from its middle), HOOK: where the bag hangs, STONE: how far aside the stone hangs. RS: how large the wheels are for the rope. HIGH: from the floor to the middle of the great beams, as it is up.
  const ZC=2.75,W=1.42,D=1.32,ROPE=.35,HOOK=2.62,STONE=3.65,RS=.55,HIGH=4.55,BEAM=3.30,RAIL=-1.62;
  function forms(rise,s,rock,ALL){
    const wood=(w,h,d,x,y,z,tone=.8,o={})=>({box:[w,h,d],at:[x*s,y,z],kind:'wood',tone,...o}),iron=(w,h,d,x,y,z,tone=.9,o={})=>({box:[w,h,d],at:[x*s,y,z],kind:'rust',tone,edge:false,rivets:false,...o}),back=(x,y)=>max(-9,min(0,rock(x*s,y)))-.7;
    // A beam from a to b, in the plane that x or z stands on.
    const slant=(a,b,w,h,tone,o={})=>{const d=b.map((v,i)=>v-a[i]),l=hypot(...d),m=a.map((v,i)=>(v+b[i])/2);return abs(d[0])>abs(d[2])?{box:[l,h,w],at:[m[0]*s,m[1],m[2]],turn:[0,0,atan2(d[1],d[0])*s],kind:'wood',tone,edge:false,...o}:{box:[w,h,l],at:[m[0]*s,m[1],m[2]],turn:[-atan2(d[1],d[2]),0,0],kind:'wood',tone,edge:false,...o};};
    // ---------- the lift ----------
    const lift=[wood(2*W,.07,2*D-.02,0,-.038,0,1,{seen:false})/* (one floor for the feet: nobody falls through a crack) */],T=[.82,.62,.92,.7,.86,.58,.78];
    T.forEach((t,i)=>lift.push(wood(.385,.08,2*D-[.02,.10,0,.06,.14,.03,.08][i],-1.2+.4*i,-.04,[0,.03,0,-.02,.02,0,-.03][i],t)));
    for(const z of [-1.05,0,1.05])lift.push(wood(2*W+.04,.17,.2,0,-.165,z,.6,{edge:false}));for(const x of [-.72,.72])lift.push(wood(.2,.2,2*D+.16,x,-.345,0,.52,{edge:false}));
    lift.push(iron(.05,.15,2*D+.02,W+.02,-.075,0,1.1),iron(.05,.15,2*D+.02,-W-.02,-.075,0,.9));for(const x of [-1,1])for(const z of [-1,1])lift.push(iron(.36,.035,.36,x*(W-.17),.012,z*(D-.16),1,{ghost:true}));
    // Its two posts stand in the middle, before and behind: to its open side nothing is in the way. The great beam over them carries the bag on its outer end.
    for(const z of [-1,1]){lift.push(wood(.24,3.58,.24,0,1.33,z*1.2,.74),slant([0,2.30,z*1.16],[0,3.16,z*.40],.15,.15,.6),iron(.30,.10,.30,0,.10,z*1.2,.9),iron(.38,.44,.16,0,BEAM-.02,z*1.2,.95));}
    lift.push(wood(.32,.36,4.62,0,BEAM,.78,.66,{edge:false}),slant([0,2.06,1.30],[0,3.14,2.24],.15,.16,.56),iron(.40,.44,.26,0,BEAM,ROPE,1),{ring:[.075,.135,.07],at:[0,BEAM+.30,ROPE],kind:'rust',tone:1.1,edge:false},iron(.37,.41,.12,0,BEAM,3.02,1),iron(.38,.42,.10,0,BEAM,HOOK,.9),{ring:[.07,.12,.06],at:[0,BEAM-.29,HOOK],kind:'rust',edge:false});
    // Old rope round the outer post: there one holds on.
    for(let i=0;i<4;i++)lift.push({ring:[.13,.205,.095],at:[0,1.06+i*.093,1.2],turn:UP,kind:'rope',tone:.95-.1*(i%2),edge:false});
    // Rails on three sides, breast high; the fourth is open, and the half next to it at his rock.
    for(const [x,z] of [[-W+.07,-D+.07],[-W+.07,D-.07],[W-.07,D-.07]])lift.push(wood(.12,1.12,.12,x,.5,z,.7));
    for(const [y,t] of [[.56,.66],[1.03,.85]]){lift.push(wood(.08,.13,2*D-.2,-W+.05,y,0,t));for(const x of [-.72,.72])lift.push(wood(1.26,.13,.08,x,y,D-.05,t*.95));lift.push(wood(1.26,.13,.08,-.72,y,-D+.05,t*.9));}
    // Its irons run on the rail at his rock.
    for(const y of [.16,2.72]){for(const x of [-.19,.19])lift.push(iron(.08,.34,.46,x,y,-1.50,.95));lift.push({rod:[.10,.30],at:[0,y,-1.40],kind:'steel',tone:.6,edge:false});}
    lift.push({rope:'main',r:.055,seen:false});
    // ---------- the bag: its form changes with the sand in it (what one sees of it: sandbag-look.js) ----------
    const bag=[{own:{d:(x,y,z)=>B.far(x,y,z,ALL.sand),reach:3.0,size:[1.7,2.4,1.7]},kind:'leather',hold:true,edge:false,seen:false,thin:false}];
    // ---------- the stone ----------
    const stone=[{box:[1.10,1.72,1.10],at:[0,-1.42,0],kind:'stone',tone:1.35,edge:false,round:.07},iron(1.17,.15,1.17,0,-.98,0,1),iron(1.17,.15,1.17,0,-1.88,0,.9),iron(.13,1.80,1.18,0,-1.42,0,.85),iron(1.18,1.80,.13,0,-1.42,0,.85),{ring:[.09,.155,.08],at:[0,-.10,0],kind:'rust',edge:false},...[0,1,2,3].map(i=>{const a=i*PI/2+PI/4,l=hypot(.55,.42);return {rod:[.035,l],at:[sin(a)*.27,-.36,cos(a)*.27],turn:[0,a-PI/2,-atan2(.42,.55)],kind:'rust',tone:1.1,edge:false};})];
    // ---------- what stands still: the beams up there, the wheels' bearings, the rail, the sill, the bin ----------
    const o=[],G=rise+HIGH,zr=ZC+ROPE;
    for(const z of [zr-.34,zr+.34]){o.push(wood(4.35,.34,.22,-1.84,G,z,.62),wood(.2,1.6,.2,-2.2,G+.95,z,.55,{edge:false}));for(const x of [.2,-3.88]){const l=hypot(x+2.2,1.48);o.push({rod:[.032,l],at:[(x-2.2)/2*s,G+.95,z],turn:[0,0,atan2(-1.48,x+2.2)*s],kind:'rust',tone:1.1,edge:false});}
      for(const x of [-RS,-STONE+RS])o.push(iron(.34,.24,.26,x,G+.26,z,1));}
    for(const x of [-1.80,-2.62]){const y=G-.38,z0=back(x,y),z1=ZC+4.75;o.push(wood(.30,.42,z1-z0,x,y,(z0+z1)/2,.56,{edge:false}),slant([x,G-4.7,back(x,G-4.7)],[x,G-.62,ZC+1.5],.24,.28,.5),iron(.44,.60,.30,x,y,z0+.80,.9),iron(.40,.5,.2,x,y,zr-.34,.9),iron(.40,.5,.2,x,y,zr+.34,.9));}
    // The rail, in lengths, with irons over the joints, held off his rock.
    const L=4.4,z=ZC+RAIL,y0=-1.5,y1=rise+4.15,n=ceil((y1-y0)/L),joints=[];for(let i=0;i<n;i++){const a=y0+i*(y1-y0)/n,l=(y1-y0)/n;o.push(wood(.20,l-.02,.18,0,a+l/2,z,.60+.12*((i*7)%3),{edge:false}));if(i)joints.push(a);}
    for(const y of [y0+.5,...joints,y1-.5]){const z0=back(0,y);o.push(iron(.24,.42,.21,0,y,z,1),wood(.18,.22,z-.09-z0,0,y,(z+z0)/2-.045,.5,{edge:false}),iron(.36,.40,.2,0,y,z0+.78,.85));}
    // The sill it rests on.
    for(const x of [-.98,.98]){const z0=back(x,-.7),z1=ZC+1.36;o.push(wood(.26,.30,z1-z0,x,-.615,(z0+z1)/2,.5,{edge:false}),slant([x,-3.0,back(x,-3.0)],[x,-.76,ZC+.5],.2,.22,.46));}
    // The bin: boards, a funnel, a spout over where the bag hangs as it is up.
    {const zb=ZC+4.02,b=G+.17;for(const e of [-.86,.86])o.push(wood(3.75,.28,.22,-1.06,G-.03,zb+e,.55,{edge:false}));for(const y of [0,1,2]){for(const e of [-1,1]){o.push(wood(1.50,.40,.09,0,b+.2+y*.42,zb+e*.72,[.74,.6,.84][y],{edge:false}),wood(.09,.40,1.44,e*.72,b+.2+y*.42,zb,[.62,.8,.66][y],{edge:false}));}}
      for(const x of [-1,1])for(const e of [-1,1])o.push(iron(.13,1.36,.13,x*.76,b+.62,zb+e*.76,.95));
      for(const e of [-1,1]){o.push({box:[.07,.98,1.36],at:[e*.42*s,b-.40,zb],turn:[0,0,-e*.63*s],kind:'wood',tone:.62,edge:false},{box:[1.36,.98,.07],at:[0,b-.40,zb+e*.42],turn:[e*.63,0,0],kind:'wood',tone:.56,edge:false});}
      const a=[0,b-.86,zb-.05],c=[0,rise+BEAM+.34,ZC+HOOK+.62];o.push(slant(a,c,.44,.07,.7),...[-1,1].map(e=>slant([e*.22,a[1]+.1,a[2]],[e*.22,c[1]+.1,c[2]],.06,.26,.6)),iron(.52,.30,.09,0,c[1]+.10,c[2]+.10,1));}
    const wheel=[{ring:[RS-.13,RS-.02,.17],turn:SIDE,kind:'wood',tone:.7,edge:false},...[-1,1].map(e=>({ring:[RS-.10,RS+.10,.05],at:[0,0,e*.105],turn:SIDE,kind:'rust',tone:1,edge:false})),{rod:[.11,.34],turn:SIDE,kind:'rust',edge:false},{rod:[.055,1.02],turn:SIDE,kind:'steel',tone:.7,edge:false},...[0,1,2].map(k=>({box:[2*RS-.2,.12,.10],turn:[0,0,k*PI/3],kind:'wood',tone:.6,edge:false}))];
    // The bundles of rope that catch it.
    const catch_=[-.34,.34].flatMap(e=>[wood(.20,.70,.18,0,.36,e,.5,{edge:false}),...[0,1,2].map(i=>({ring:[.08,.19,.13],at:[0,.09+i*.14,e],turn:UP,kind:'rope',tone:.8,edge:false}))]);
    return {lift,bag,stone,frame:o,wheel,catch_,joints};
  }
  function lift({rise=Q.RISE,side=1,rock=()=>0,turn=0,one=Q.ONE,two=Q.TWO}={}){
    rise=max(8,min(60,rise));one=max(1.5,min(6,one));two=max(one,min(12,two));const s=side<0?-1:1,ALL={sand:1},f=forms(rise,s,rock,ALL),G=rise+HIGH,AX=G+.26,zr=ZC+ROPE,c=cos(turn),e=sin(turn),own=v=>[c*v[0]-e*v[2],v[1],e*v[0]+c*v[2]],STILL=[0,0,0];
    const say=(I,name,v,at,o={})=>{const l=I.any.loud;l.push([name,v,at,o.pitch||1]);if(l.length>24)l.shift();if(I.heard)I.heard(name,v,at);};
    // A place in the lift's own metres, as it hangs askew: its floor turns about the middle (small angles).
    const tilt=(A,[x,y,z])=>[x-A.tz*y,A.q.y+A.jar+y+A.tz*x-A.tx*z,ZC+z+A.tx*y];
    function place(I){
      const A=I.any,q=A.q;ALL.sand=q.sand;const b=I.b.lift,a=hypot(A.tx,A.tz);b.x=0;b.y=q.y+A.jar;b.z=ZC;b.turn=a>1e-6?[A.tx/a,0,A.tz/a]:[1,0,0];b.a=a;
      const h=tilt(A,[0,BEAM-.36,HOOK]),g=I.b.bag;g.x=h[0];g.y=h[1]+A.hop;g.z=h[2];
      // The bag swings about its hook, and turns a little about itself.
      {const w=hypot(A.bx,A.bz)/2,k=w>1e-6?sin(w)/(2*w):.5,q0=[-A.bz*k,0,A.bx*k,cos(w)],u=sin(A.spin/2),v=cos(A.spin/2);g.q=[q0[0]*v-q0[2]*u,q0[3]*u,q0[2]*v+q0[0]*u,q0[3]*v];}
      const w=I.b.stone;w.x=-STONE*s+A.sx;w.z=zr+A.sz;w.y=G-1.15-q.y;I.b.wheelA.a=I.b.wheelB.a=q.y/RS*s;I.b.catch_.y=rise+BEAM+.18+max(0,q.y-rise);
      // The rope: from the lift up, over the two wheels, down to the stone. Taut: it trembles as it takes the load.
      const P=I.rope.main,p0=tilt(A,[0,BEAM+.37,ROPE]),t=A.hum*sin(I.t*83),n=6;let i=0;const put=(x,y,z)=>{const r=P[i++];r[0]=x;r[1]=y;r[2]=z;};
      for(let j=0;j<=n;j++){const k=j/n;put(p0[0]*(1-k)+t*sin(PI*k),p0[1]+(AX-p0[1])*k,p0[2]+(zr-p0[2])*k);}for(const [x,a0] of [[-RS,0],[-STONE+RS,PI/2]])for(let j=1;j<=6;j++){const a=a0+j/6*PI/2;put((x+cos(a)*RS)*s,AX+sin(a)*RS,zr);}
      for(let j=1;j<=n;j++){const k=j/n;put(-STONE*s+A.sx*k+t*.6*sin(PI*k),AX+(w.y-.10-AX)*k,zr+A.sz*k);}
      // (So a pick in it stays where it is in the rope: kit-shape.js, go.)
      I.run.main=I.t*1e-7;
    }
    function start(I){
      I.any=Object.assign(I.any||{},{q:Q.one(rise,one,two),loud:[],puffs:[],you:null,shots:0,jar:0,tx:0,tz:0,vx:0,vz:0,bx:0,bz:0,wx:0,wz:0,spin:0,turns:0,hop:0,hv:0,hum:0,sx:0,sz:0,svx:0,svz:0,bit:[false,false],groan:0});
      for(const id of ['lift','bag','stone','frame','wheelA','wheelB','catch_'])I.b[id]={x:0,y:0,z:0,turn:[0,0,1],a:0};I.b.wheelA.x=-RS*s;I.b.wheelB.x=(-STONE+RS)*s;for(const k of ['wheelA','wheelB']){I.b[k].y=AX;I.b[k].z=zr;}I.b.catch_.z=zr;I.rope.main=Array.from({length:25},()=>[0,0,0]);place(I);
    }
    const middle=I=>{const b=I.b.bag;return [b.x,b.y-B.NECK-B.long(ALL.sand)*.6,b.z];};
    // A bullet (or a pick) has met it: at: {a, h} (sandBag.hit), way: whither it flew, in the bag's own metres. false: the bin is just filling it.
    function shot(I,at,way=[0,0,-1],hard=1){
      const A=I.any,m=middle(I),k=hard*1.5/(.45+.55*A.q.sand);A.wx+=way[0]*k;A.wz+=way[2]*k;A.turns+=(way[0]*cos(at.a)-way[2]*sin(at.a))*1.1*hard;say(I,'thup',hard,m,{pitch:.94+.12*((A.shots*.37)%1)});A.puffs.push(['hit',at]);
      if(!Q.hole(A.q,at))return false;A.shots++;return true;
    }
    function step(I,dt,you={}){
      const A=I.any,q=A.q,on=you.on||[];if(you.y!==undefined)A.you={x:you.x,y:you.y,z:you.z,vx:you.vx||0,vy:you.vy||0,vz:you.vz||0};
      // A pick that goes into the bag makes a hole, too.
      for(const i of [0,1]){const h=on.find(o=>o.hand===i&&o.body==='bag');if(h&&!A.bit[i]&&I.own){const o=I.own('bag',[h.x,h.y,h.z]),l=hypot(o[0],o[2])||1;shot(I,B.at(o,q.sand),[-o[0]/l,0,-o[2]/l],.6);}A.bit[i]=!!h;}
      const mine=you.stands==='lift'||on.some(h=>h.body==='lift'||h.body==='bag'),v0=q.v,deck=[0,q.y,ZC],up=[-1.8*s,G,zr];
      Q.step(q,dt,mine,(what,v)=>{
        if(what==='go'){if(I.say){I.say('groan',.9,{at:up,pitch:.8});I.say('chain',.5,{at:up});}A.hum=.03;A.jar=.012;if(mine&&I.shake)I.shake(.35);if(I.dust)I.dust([0,-.5,ZC],14);}
        else if(what==='top'){const k=min(1,v/8);say(I,'slam',.45+.55*k,up,{pitch:1.05-.15*k});if(I.say)I.say('stop',.6+.4*k,{at:up});A.hum=.05;A.svz+=k*.3;if(mine&&I.shake)I.shake(.35+.65*k);if(mine&&I.press)I.press(-2.4*k);if(I.dust){I.dust([0,rise+BEAM+.3,zr],10+20*k|0);I.dust([-1.8*s,G-.5,zr],14*k|0);}}
        else if(what==='fill'){say(I,'pour',1,[0,rise+BEAM+.3,ZC+HOOK+.5]);if(I.say)I.say('clack',.6,{at:up});}
        else if(what==='sink'){if(I.say)I.say('groan',.7,{at:up,pitch:.9});A.hum=.03;}
        else if(what==='low'){say(I,'slam',.5,deck,{pitch:.72});if(mine&&I.shake)I.shake(.4);if(I.dust)I.dust([0,-.5,ZC],18);A.hum=.02;}});
      const a=dt>0?(q.v-v0)/dt:0,d=own(I.walk?I.walk.S.drag:STILL),run=min(1,abs(q.v)/8);
      // Just before it leaves the ground it strains.
      if(q.y<=0&&q.flow&&1-q.sand<Q.LOST){A.jar=.006*sin(I.t*61)*(1-q.sand)/Q.LOST;A.hum=max(A.hum,.02);if(!A.groan&&I.say){A.groan=1;I.say('groan',.55,{at:up,pitch:1.15});}}else{if(q.y>0)A.groan=0;/* (it rattles over the joints of the rail) */A.jar=run*(.006*sin(I.t*47)+.004*sin(I.t*77+1));for(const y of f.joints)if((q.y+.16-y)*(q.y-q.v*dt+.16-y)<0&&I.say){I.say('clack',.10+.30*run,{at:[0,q.y,ZC-1.5],pitch:1.25});A.vx+=.05*run;}}
      // The floor gives way to his steps and to who stands on it, as far as rope and rail let it.
      const w=you.stands==='lift'&&A.you?[A.you.x/W,(A.you.z-ZC)/D]:[0,0],lean=.010*(I.load||1);A.vz+=((-w[0]*lean+d[0]*.0011-A.tz)*58-A.vz*4.2)*dt;A.vx+=((w[1]*lean-d[2]*.0011-A.tx)*58-A.vx*4.2)*dt;A.tz+=A.vz*dt;A.tx+=A.vx*dt;A.tx=max(-.045,min(.045,A.tx));A.tz=max(-.045,min(.045,A.tz));
      // The bag on its hook: a pendulum; lighter as it empties. As the lift stops it flies up, and falls back into its rope.
      const g=max(3,17+max(-14,min(20,a))),LG=1.7;A.wx+=(-g/LG*sin(A.bx)+d[0]*.55/LG-A.wx*(.55+.9*(1-q.sand)))*dt;A.wz+=(-g/LG*sin(A.bz)+d[2]*.55/LG-A.wz*(.55+.9*(1-q.sand)))*dt;A.bx+=A.wx*dt;A.bz+=A.wz*dt;for(const [k,v,a0,a1] of [['bx','wx',-.24,.24],['bz','wz',-.13,.24]/* (never into the rail) */])if(A[k]<a0||A[k]>a1){A[k]=max(a0,min(a1,A[k]));A[v]*=-.3;}
      A.turns+=(-5*A.spin-A.turns*.7)*dt;A.spin+=A.turns*dt;A.hv+=(-(A.hop>0?17:0)-(A.hop<0?320*A.hop:0)-A.hv*(A.hop<0?16:1.2)-max(-60,min(60,a))*(A.hop>=0&&a<-15?1:.05))*dt;A.hop=max(-.05,min(.34,A.hop+A.hv*dt));if(A.hop>=.34)A.hv=min(0,A.hv);
      A.svx+=(-9*A.sx+d[0]*.35-A.svx*.8)*dt;A.svz+=(-9*A.sz+d[2]*.35-A.svz*.8)*dt;A.sx=max(-.3,min(.3,A.sx+A.svx*dt));A.sz=max(-.3,min(.3,A.sz+A.svz*dt));A.hum*=exp(-dt*1.6);if(run>.05)A.hum=max(A.hum,.006*run);
      // What goes on being heard: the wheels under their load; the sand (sandbag-look.js: flow).
      if(I.say){I.say('turn',run>.03?.25+.6*run:0,{at:up,pitch:.7+.7*run});if(mine&&run>.3&&I.shake)I.shake(.10*run);}
      place(I);
    }
    // Off it: who jumps takes a part of its speed along; who falls off it, all of it, but never more than a jump. (free: s that his steps cannot push him.)
    function fling(I,q){if(q.body!=='lift')return null;const A=I.any,y=A.you||{vx:0,vz:0},c=v=>max(-5.5,min(5.5,v||0)),v=A.q.v;if(q.jumped){const u=Q.leap(A.q);return u<Q.JUMP+.3?null:{v:[c(y.vx),u,c(y.vz)],free:.5+.45*min(1,(u-Q.JUMP)/4)};}return v>.5?{v:[c(y.vx)*.5,min(Q.JUMP,v),c(y.vz)*.5],free:.3}:null;}
    return {title:'THE SANDBAG LIFT',rise,side:s,ZC,HOOK,shot,start,step,fling,middle,joints:f.joints,spout:[0,rise+BEAM+.30,ZC+HOOK+.50],mouth:[0,rise+BEAM-.36-B.NECK,ZC+HOOK],
      bodies:[{id:'lift',forms:f.lift},{id:'bag',forms:f.bag},{id:'stone',forms:f.stone},{id:'frame',forms:f.frame,drag:false},{id:'wheelA',forms:f.wheel,drag:false},{id:'wheelB',forms:f.wheel,drag:false},{id:'catch_',forms:f.catch_,drag:false}]};
  }
  return Object.assign(lift,{ZC,W,D,HOOK,BEAM,HIGH,STONE,ROPE,
    // Where his rock must keep clear of it: [x, from y, to y (from the top), how far before z 0 it must stay].
    near:side=>[[-W,ZC-D],[0,ZC+RAIL-.35],[W,ZC-D],[W+.7,ZC-D+.2],[-STONE-.6,ZC+ROPE-.75],[-STONE+.6,ZC+ROPE-.75]].map(([x,z])=>[x*side,z-.45])});
})();

// ==================== on the walking giant ====================
function sandbagLift(level,list,o={}){
  const wall=e=>e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0],high=o.rock||((q,u,v)=>journeyRock.at(q).high(u,v));
  const all=list.map((e,i)=>{const q=wall(e),S=sandbagLift.stand(q,e,(u,v)=>high(q,u,v));
    return {id:'sandbag'+i,part:q.part,at:S.at,turn:S.turn,room:Object.assign(sandLift({rise:S.rise,side:S.side,turn:S.turn,one:e.one,two:e.two,rock:S.rock}),{rises:S.rise+3,shows(scene,M,lv){return this.look=sandShows(scene,M,this,{level:lv,him:true});}}),entry:e};});
  // (Those of each part of him by themselves: they go with that part.)
  const parts=[...new Set(all.map(e=>e.part))],L=parts.map((part,i)=>kitOnHim(level,'sandbag'+(i||''),all.filter(e=>e.part===part),{part,look:typeof kitLookOnHim!=='undefined'?(...a)=>kitLookOnHim(...a):null}));if(L[0]){L[0].list=all;L[0].each=L;}parts.forEach((part,i)=>bagPlay(level,()=>L[i].m.machines,part));level.sandbags=L[0]||null;return level;
}
// Where one stands: q: his wall, e: its entry, high(u, v): how far his rock stands out there. -> {at, turn, side, rise, x: its right, n: its front, rock(X, y): his rock behind it, in its own metres (0: as far out as the lift allows)}. (The level editor's outline asks the same: sandbag.txt.)
sandbagLift.stand=(q,e,high)=>{
  const {sin,cos,atan2,max,min,PI}=Math,rise=max(8,min(60,e.rise||sandRules.RISE)),a=(e.turn||0)*PI/180,n=[q.n[0]*cos(a)+q.n[1]*sin(a),q.n[1]*cos(a)-q.n[0]*sin(a)],turn=atan2(n[0],n[1]),x=[cos(turn),-sin(turn)],along=x[0]*q.s[0]+x[1]*q.s[1],near=x[0]*q.n[0]+x[1]*q.n[1],side=(e.side||1)*(along<0?-1:1);
  const face=(X,y)=>(high(e.u+X*along,e.v+y)-X*near)/max(.5,n[0]*q.n[0]+n[1]*q.n[1]);let most=-1e9;
  for(const [X,k] of sandLift.near(side))for(const d of [-.5,0,.5])for(let y=-1.2;y<rise+3.4;y+=.6)most=max(most,face(X+d,y)-k);most+=e.out||0;
  return {at:[q.s[0]*e.u+n[0]*most,e.v,q.s[1]*e.u+n[1]*most],turn,side,rise,x:[x[0],0,x[1]],n:[n[0],0,n[1]],rock:(X,y)=>min(0,face(X,y)-most)};
};
// ==================== the shots (browser only) ====================
// bagPlay(level, machines, part): a bullet in the bag makes a hole; it shines as all one can shoot (shot-shine.js) as long as there is sand to let out. machines(): those of giant-parts.js, part: which part of him they stand on (null: a room). Call it once, after whatever else hangs itself round level.demo.
function bagPlay(level,machines,part=null){
  const demo=level.demo;level.demo=(scene,p,fight)=>{
    const room=demo(scene,p,fight),R=sandRules,H=levelFrame(level,part),all=machines().filter(m=>m.room.shot&&m.room.middle).map(m=>({m,k:1})),shine=shotShine(scene,all.length),other=level.foes,exp=Math.exp;
    level.foes={...other,
      rayHit(a,d){let b=other?other.rayHit(a,d):null;if(!H.on())return b;const o=frameAt(H.to,a),w=frameWay(H.to,d);
        for(const v of all){const I=v.m.M;if(!I.own)continue;const c=v.m.in(o),e=v.m.own(w),x=I.own('bag',c),y=I.own('bag',c.map((q,i)=>q+e[i])).map((q,i)=>q-x[i]),t=Math.hypot(...v.m.room.middle(I).map((q,i)=>q-c[i])),h=sandBag.hit(x,y,I.any.q.sand,.05+.004*t);if(h&&h.t<(b?b.dist:Infinity))b={dist:h.t,foe:v,bag:h,way:y,shut:true};}return b;},
      shoot(h,how){return h.bag?h.foe.m.room.shot(h.foe.m.M,h.bag,h.way,how==='pick'?.7:1):other.shoot(h,how);}};
    let then=performance.now(),clock=0;
    return Object.assign(Object.create(room),{bags:all,
      update(dt){H.turn();room.update(dt);},halt(){room.halt();for(const v of all)if(v.m.room.look)v.m.room.look.halt();},
      view(camera){room.view(camera);const now=performance.now(),dt=Math.min(.1,Math.max(0,now-then)/1000);then=now;clock+=dt;const on=H.on();all.forEach((v,i)=>{const q=v.m.M.any.q;v.k+=((R.ready(q)&&q.sand>.08?R.open(q)>1?.35:1:0)-v.k)*(1-exp(-dt*6));shine.set(i,frameAt(H.fro,v.m.out(v.m.room.middle(v.m.M))),.46,on?v.k:0);});shine.view(camera,clock);}});};
  return level;
}
// To try it: at the first camp of The Veteran (?level=veteran&sandbag=1; off by default).
sandbagLift.TRY=[{u:301.5,v:-513.8,rise:18.6,side:1}];// from the floor of the garden on his foot up to the terrace of its camp
if(typeof module!=='undefined')module.exports={sandRules,sandBag,sandLift,sandbagLift};
