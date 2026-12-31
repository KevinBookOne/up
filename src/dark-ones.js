'use strict';
// THE DARK ONES: small, black, as long as an arm and a hand; by day and in any light they sit in their cracks. By night they come out and creep near wherever there is no light: a dash, stillness, a dash; one sees little but their eyes. Light on them: they shrink back at once. If you stay in the dark, they are with you after 6 s, one lays its hands on a pick (a second long: it rattles, the eyes grow wide), and pulls it out; then the other one. Light, or the flash of your gun, drives them off. None of them ever dies.
// darkRules: their numbers; darkPack: the creatures of one of his parts, told in that part's metres (both pure, Node-tested).
// darkOnes(level, list, o): hangs them into a level, before its play begins (as giantFoes, veteran-foes.js). One global; how they look and sound: dark-ones-look.js, dark-ones-sound.js; their test room: dark-ones-room.js.
//   list: plain numbers (darkRules.NUMBERS: least, most, first): {u, v: their crack, in the wall's own numbers (aside, up); turn: how the crack leans (degrees); n: how many live in it; reach: so near you wake them (m); after: s in the dark until they are with you; size; wall: its id, if it is not the first one}.
//   o.place(q, u, v) -> [x, y, z] in his part's metres near the face, o.out(q, u, v) -> its way out: for a wall that journey-rock.js does not know.
// level.darks: {set(list): another list, at once (the level editor), fits(entry) -> '' or why it cannot be there, lights: [f(place in your frame) -> 0..1 ..]: what else gives light (a lamp, a fire: put yours in), lit(place), flash(): all are driven off, play}.
const darkRules=(()=>{
  const {min,max,hypot,sin,cos,PI,exp,sqrt,abs}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  // What of t lies in the rock's face (n: its way out), as a unit; null: nothing.
  const flat=(t,n)=>{const g=add(t,n,-dot(t,n)),l=len(g);return l>1e-4?g.map(v=>v/l):null;};
  const NUMBERS={turn:[-180,180,0],n:[1,6,3],reach:[6,30,13],after:[4,20,6],size:[.7,1.4,1]},own=e=>{const o={};for(const k in NUMBERS){const [a,b,f]=NUMBERS[k],v=+(e[k]??f);o[k]=max(a,min(b,v===v?v:f));}o.n=Math.round(o.n);return o;};
  // FEAR: more light than this (0..1) and it is gone. DUSK: so little of it that they come out.
  const FEAR=.20,DUSK=.12;
  // THE FAIR PART. CLOSE: they come no nearer than the time left until `after` times this (m/s). RING: then they sit round you, so far off (m). SIGN: s from its hands on your pick until it is out; GAP: s after that before the next one is touched; MOST: so many sit close, the others farther back (BACK_, m).
  // CALM: s without an attack once you have fallen or were thrown, and after each of his moves.
  const CLOSE=.72,RING=1.12,SIGN=1.05,GAP=1.7,MOST=3,FARTHER=2.3,CALM=2,SPOT=[.10,.33];
  // SCATTER: s that the flash of a gun keeps them off, FLASH: so far it is felt (m), AGAIN: s from then on until they are with you again. HIT: one that a bullet meets falls off him; after so many s it is in its crack again.
  const SCATTER=3,FLASH=17,AGAIN=2.4,HIT=9;
  // How they go (m/s): CREEP: a dash, HURRY: when you are far, FLEE: out of the light; ACC: how soon (m/s2). DASH, STILL: s of each. FLINCH: s it only ducks, before it runs.
  const CREEP=1.9,HURRY=3.1,FLEE=4.6,ACC=26,DASH=[.16,.40],STILL=[.14,.62],FLINCH=.09;
  // Its body over the rock (m): as it goes, as it stands still, pressed down. FEET: where they stand, seen from its middle [aside, ahead]: fore, hind.
  const HIGH=.125,LOW=.085,DUCK=.052,FEET=[[.245,.235],[.245,-.235]],STRIDE=.13,SWING=.105,LIFT=.055;
  // OUT, IN: s to come out of its crack, to slip back in; DEEP: so far in the rock it sits then (m).
  const OUT=.95,IN=.42,DEEP=.34;
  return {add,sub,dot,cross,len,unit,mix,mix3,ease,flat,NUMBERS,own,FEAR,DUSK,CLOSE,RING,SIGN,GAP,MOST,FARTHER,CALM,SPOT,SCATTER,FLASH,AGAIN,HIT,CREEP,HURRY,FLEE,ACC,DASH,STILL,FLINCH,HIGH,LOW,DUCK,FEET,STRIDE,SWING,LIFT,OUT,IN,DEEP};
})();

// The creatures on one of his parts. o: {F(x, y, z): metres to his rock there (FAR where it is not made), FAR, nests: [{at: [x, y, z] near the face, out: its way out, own}], lit(p): how much light there is at a place (0..1), rand}.
// update(dt, you, him): you: {at: your middle, eye, up: which way is up, n: out of the wall, picks: [{id, p, n}] those that are in the rock, hangs: by nothing but them, rest: you have just fallen}, or null; him: {on: he moves}.
// list: {st: 'off' (its rock is not made) 'home' 'comes' 'out' 'reach' 'sign' 'flee' 'back' 'knocked' 'gone', t, p: on the rock, n, d: ahead, v, feet, high, out: 0 in its crack .. 1, wide: its eyes, look: where its head turns, pick}; events: {type, c, ..}: comes, step, sign, pulled, baulked, flees, home, knocked, gather.
// stats: {dark: s you have been without light, scatter, calm, gap}.
function darkPack(o){
  const R=darkRules,{add,sub,dot,cross,len,unit,mix,mix3,ease,flat}=R,{min,max,abs,sin,cos,exp,atan2,PI,hypot}=Math,F=o.F,FAR=o.FAR??1e3,lit=o.lit||(()=>0),rand=o.rand||Math.random,S={clock:0,dark:0,scatter:0,calm:0,gap:0,pulled:0,seat:0,lights:0},events=[],tell=(type,c,d)=>events.push({type,c,...d}),R2=(a,b)=>a+(b-a)*rand();
  const grad=(p,e=.05)=>{const a=F(p[0]+e,p[1]-e,p[2]-e),b=F(p[0]-e,p[1]-e,p[2]+e),c=F(p[0]-e,p[1]+e,p[2]-e),d=F(p[0]+e,p[1]+e,p[2]+e);return unit([a-b-c+d,-a-b+c+d,-a+b-c+d]);};
  // The place on the rock next to q; null: his rock is not made there.
  function snap(q,times=3,e=.05){let p=q.slice(),n=null;for(let i=0;i<times;i++){const f=F(p[0],p[1],p[2]);if(f>=FAR-.01)return null;n=grad(p,e);const k=max(-.4,min(.4,f));p=add(p,n,-k);if(abs(f)<.004)break;}return {p,n};}
  function face(s){for(const w0 of [4,2.5,1.5,.7]){let w=w0;if(F(...add(s.at,s.out,w))<.2)continue;for(let i=0;i<90&&w>-6;i++){const d=F(...add(s.at,s.out,w));if(d>=FAR-.01)return null;if(d<.012){const q=snap(add(s.at,s.out,w),4,.12);return q&&F(...add(q.p,q.n,.35))>.15?q:undefined;}w-=max(.012,d*.8);}}return undefined;}
  const nests=o.nests.map((s,id)=>({...s,id,own:s.own||R.own({}),p:null,n:null,none:false,lit:1,due:0,list:[]})),list=[];
  for(const w of nests)for(let i=0;i<w.own.n;i++){const c={id:list.length,nest:w,k:w.own.size*(1+.13*(((i*.618+w.id*.37)%1)*2-1)),seed:list.length*2.399+w.id,st:'off',t:0,p:[0,0,0],n:[0,0,1],d:[0,1,0],v:0,goes:false,wait:0,feet:null,high:0,tall:R.LOW,out:0,wide:.6,blink:0,shut:0,next:1,look:null,pick:-1,here:0,ask:rand()*.1,angle:0,air:null,spin:0,hop:0,turnTo:null,rank:9,see:null,peeps:false,why:"",turn:0,stray:0};w.list.push(c);list.push(c);}
  // ---------- at home ----------
  function seat(w){if(w.p||w.none)return;const q=face(w);if(q===null)return;if(!q){w.none=true;return;}w.p=q.p;w.n=q.n;for(const c of w.list)home(c);}
  function home(c){const w=c.nest,u=flat(up,w.n)||flat([1,0,0],w.n),x=cross(u,w.n),i=w.list.indexOf(c),a=w.own.turn*PI/180,L=add(u.map(v=>v*cos(a)),x,sin(a)),s=(w.list.length>1?i/(w.list.length-1)-.5:0)*.62*w.own.size,q=snap(add(w.p,L,s))||{p:w.p,n:w.n};
    Object.assign(c,{st:'home',t:0,p:q.p,hole:q.p,n:q.n,d:flat(add(L,u,.3),q.n)||u,v:0,goes:false,wait:R2(.1,.7)+i*.45,out:0,high:-R.DEEP*c.k,pick:-1,air:null,feet:null,hop:0});stands(c);}
  let up=[0,1,0];
  // Where a foot belongs: [aside, ahead] from its middle, on the rock.
  const side=c=>cross(c.d,c.n),there=(c,i,ahead,x)=>{const [a,b]=R.FEET[i>>1];return add(add(c.p,x,(i&1?a:-a)*c.k),c.d,b*c.k+ahead);},put=(c,i,ahead=0)=>{const q=add(there(c,i,ahead,side(c)),c.n,.05),s=snap(q,3);return s||{p:q,n:c.n};};
  function stands(c){c.feet=[0,1,2,3].map(i=>{const s=put(c,i);return {p:s.p,n:s.n,a:s.p,b:s.p,m:s.n,t:1,lift:0};});}
  // ---------- how it goes ----------
  // One step towards `to` (a way), v: how fast it wants to; -> whether it could.
  function go(c,to,v,dt,quick=11){
    const f=to&&flat(to,c.n);c.v+=max(-R.ACC*1.6*dt,min(R.ACC*dt,v-c.v));if(f){const k=1-exp(-dt*quick);c.d=flat(mix3(c.d,dot(c.d,f)<-.98?side(c):f,k),c.n)||c.d;}if(c.v<.01)return true;
    const m=f&&dot(c.d,f)>.2?mix3(c.d,f,.55):c.d,q=add(add(c.p,m,c.v*dt),c.n,.012),d=F(q[0],q[1],q[2]);if(d>=FAR-.01){c.v=0;return false;}const n=grad(q,.07);c.p=add(q,n,-d);c.n=unit(mix3(c.n,n,1-exp(-dt*16)));c.d=flat(c.d,c.n)||c.d;return true;
  }
  // Its feet: two and two crosswise; each stands until its body has gone too far from it, then it swings on.
  // (Where a foot belongs is asked of the rock only as it goes there: once as it leaves, once on its way.)
  function walk(c,dt){
    const v=c.v,T=R.SWING/(1+.16*v),far=(R.STRIDE+.022*v)*c.k,ahead=min(.16,v*.055)*c.k,x=side(c),air=[c.feet[0].t<1||c.feet[3].t<1,c.feet[1].t<1||c.feet[2].t<1];
    for(let i=0;i<4;i++){const f=c.feet[i],pair=i===0||i===3?0:1;
      if(f.t<1){const was=f.t;f.t=min(1,f.t+dt/T);const k=f.t*f.t*(3-2*f.t);if(was<.5&&f.t>=.5&&v>.3){const s=put(c,i,ahead);f.b=s.p;f.m=s.n;}f.p=mix3(f.a,f.b,k);f.lift=sin(PI*min(1,f.t*1.04))*R.LIFT*c.k;f.n=f.m;if(f.t>=1){f.lift=0;f.p=f.b;tell('step',c,{at:f.p,v});}continue;}
      if(air[1-pair]&&v<3&&len(sub(f.p,c.p))<.55*c.k)continue;const q=sub(there(c,i,v>.2?ahead:0,x),f.p),d=max(len(add(q,c.n,-dot(q,c.n))),len(q)*.7);/* (round an edge it lies behind, not beside) */if(d>far*(air[pair]?.55:1)||v<.05&&d>.075*c.k&&rand()<dt*7){const s=put(c,i,v>.2?ahead:0);f.a=f.p;f.b=s.p;f.m=s.n;f.t=0;air[pair]=true;}}
  }
  // The way out of the light: where it is darkest round it; as dark everywhere: away from you.
  function darker(c,you){const u=c.d,x=side(c);let b=null,m=1e9;for(let i=0;i<8;i++){const a=i/8*2*PI+c.seed,w=add(u.map(v=>v*cos(a)),x,sin(a)),q=lit(add(c.p,w,.9))+.6*lit(add(c.p,w,2.2))+(you?-.05*dot(w,unit(sub(c.p,you.at)))+.8*max(0,1-len(sub(add(c.p,w,1.1),you.at))/2.4):0)/* (not over you) */;if(q<m){m=q;b=w;}}return b;}
  const flee=(c,why,dt=0)=>{const was=c.st;if(was==='flee'&&why==='light')return;c.st='flee';c.t=-(why==='light'?R.FLINCH*(.6+.8*rand()):.03);c.pick=-1;c.why=why;c.goes=true;c.turnTo=null;tell('flees',c,{why,was});};
  const inRest=()=>S.scatter>0||S.calm>0;
  // ---------- each step ----------
  function creature(c,dt,you,him){
    c.t+=dt;const w=c.nest;
    // Its eyes: they blink; wide open at the sign.
    if((c.next-=dt)<0){c.shut=.11;c.next=c.st==='sign'?9:R2(.9,4.6);}c.shut=max(0,c.shut-dt);c.blink+=((c.shut>0?1:0)-c.blink)*(1-exp(-dt*46));
    const wide=c.st==='sign'?1.32:c.st==='flee'?.45:c.st==='home'?.5:.8;c.wide+=(wide-c.wide)*(1-exp(-dt*9));
    if((c.ask-=dt)<=0){c.ask=.07+.05*rand();c.here=c.st==='home'?w.lit:c.st==='knocked'||c.st==='gone'?0:lit(add(c.p,c.n,.1));}
    // It looks at you; not all the way round.
    const see=you&&c.st!=='flee'&&c.st!=='back'?you.eye:null;c.see=see;
    if(c.st==='gone'){if(c.t>R.HIT)home(c);return;}
    if(c.st==='knocked'){for(let i=0;i<3;i++)c.air[i]+=-20*up[i]*dt;c.p=add(c.p,c.air,dt);c.spin+=dt*7;if(c.t>2.3){c.st='gone';c.t=0;}return;}
    if(c.st==='home'){
      c.v=0;const near=you&&len(sub(you.at,w.p))<w.own.reach;c.peeps=!!you&&w.lit<R.FEAR&&len(sub(you.at,w.p))<w.own.reach+7;
      c.high+=((c.peeps?-.115:-R.DEEP)*c.k-c.high)*(1-exp(-dt*(c.peeps?3:14)));
      if(near&&w.lit<R.DUSK&&!him.on&&!inRest()){if((c.wait-=dt)<=0){c.st='comes';c.t=0;stands(c);tell('comes',c);}}else c.wait=max(c.wait,R2(.1,.5));return;
    }
    if(c.st==='comes'){
      if(c.here>R.FEAR||S.scatter>0){c.st='back';c.t=(1-c.out)*R.IN;tell('flees',c,{why:'light',was:'comes'});return;}
      // First its hands on the rim, then its head, then it draws the rest after.
      const k=c.t/R.OUT;c.out=ease(0,1,k);const pull=.78*ease(.18,.62,k)+.22*ease(.70,1,k);c.high=mix(-.115*c.k,R.LOW*c.k,pull);go(c,c.d,k>.3?.30:0,dt);walk(c,dt);if(k>=1){c.st='out';c.t=0;c.goes=false;c.wait=R2(.1,.4);if(you)c.angle=bearing(c,you);}return;
    }
    if(c.st==='back'){c.out=1-min(1,c.t/R.IN);const k=1-c.out;c.high=mix(c.high,-R.DEEP*c.k,ease(0,1,k)**1.5);c.v=0;if(c.t>=R.IN){home(c);c.wait=R2(.8,2);tell('home',c);}return;}
    // Out on the rock.
    if(him.on){c.v=0;c.tall+=(R.DUCK-c.tall)*(1-exp(-dt*18));c.high=c.tall*c.k;walk(c,dt);if(c.st==='sign'||c.st==='reach'){c.st='out';c.pick=-1;c.t=0;}return;}
    if(c.here>R.FEAR&&c.st!=='flee')flee(c,'light');
    let tall=c.v>.4?R.HIGH:R.LOW;
    if(c.st==='flee'){
      if(c.t<0){tall=R.DUCK*.8;c.v*=exp(-dt*30);}
      else{
        if(!c.turnTo||(c.turn-=dt)<=0){c.turn=.16+.1*rand();const h=c.nest.p?sub(c.hole,c.p):null;c.turnTo=c.here>R.FEAR*.5?darker(c,you):you&&c.why!=='light'?add(unit(sub(c.p,you.at)),darker(c,you)||[0,0,0],.6):darker(c,you);
          // (Its own crack near by, and dark: in there.)
          if(h&&len(h)<2.4&&c.nest.lit<R.DUSK&&c.here>R.FEAR){c.turnTo=h;if(len(h)<.3){c.p=c.hole;c.st='back';c.t=0;return;}}}
        go(c,c.turnTo,R.FLEE*(.85+.3*((c.seed*7)%1)),dt,16);const calm=c.why==='light'?c.here<R.FEAR*.6&&c.t>.32:c.t>(c.why==='struck'?.75:.95);if(calm){c.st='out';c.t=0;c.goes=false;c.wait=c.why==='light'?R2(.25,.8):R2(.4,1);if(you)c.angle=bearing(c,you);}
      }
    }
    else if(!you||w.lit<=1&&len(sub(you.at,w.p))>w.own.reach+6||w.lit>.9&&c.here>.9)goHome(c,dt);
    else if(c.st==='reach'||c.st==='sign')hand(c,dt,you);
    else creep(c,dt,you);
    if(c.st==='back'||c.st==='home')return;
    tall=c.st==='sign'?R.HIGH*.92:c.st==='flee'&&c.t<0?R.DUCK*.8:c.v>.4?R.HIGH:R.LOW;c.tall+=(tall-c.tall)*(1-exp(-dt*(tall<c.tall?20:12)));c.high=c.tall*c.k;
    // (In a corner of the rock it leans away from the other side of it.)
    if(c.v>.05){const m=add(c.p,c.n,c.high);if(F(m[0],m[1],m[2])<.06*c.k)c.n=unit(add(c.n,grad(m),.30));}walk(c,dt);
  }
  function goHome(c,dt){const h=sub(c.hole,c.p),d=len(h);if(d<.14){c.p=c.hole;c.st='back';c.t=0;return;}if((c.wait-=dt)<=0){c.goes=!c.goes;c.wait=c.goes?R2(.3,.6):R2(.05,.2);}if(c.t>14&&d<40){home(c);return;}/* (it finds no way: nobody sees it: you are far) */go(c,h,c.goes?R.HURRY:0,dt);}
  // Where it sits round you: an angle in the wall's face: 0 to the right, up over your head, pi to the left.
  let axU=[0,1,0],axX=[1,0,0];const bearing=(c,you)=>{const v=sub(c.p,you.at);return atan2(dot(v,axU),dot(v,axX));};
  function creep(c,dt,you){
    // How near it may come now: not at all as long as there is light on you; then nearer with each second.
    const left=max(0,c.nest.own.after-S.dark),rank=c.rank,near=rank<R.MOST?R.RING:R.FARTHER,ring=S.scatter>0?4.2:max(near,near+left*R.CLOSE);
    // Its own angle, off its neighbours; never under you, where you do not see it.
    let push=0;for(const e of list)if(e!==c&&e.st!=='home'&&e.st!=='off'){let a=c.angle-e.angle;a-=2*PI*Math.round(a/(2*PI));if(abs(a)<.62&&len(sub(c.p,e.p))<1.6)push+=(a>=0&&c.id>e.id||a>0?1:-1)*(.62-abs(a));}c.angle+=push*dt*2.2;let a=c.angle-PI/2;a-=2*PI*Math.round(a/(2*PI));a=max(-1.95,min(1.95,a));c.angle=a+PI/2;
    const to=add(add(you.at,axX,cos(c.angle)*ring),axU,sin(c.angle)*ring),v=sub(to,c.p),g=add(v,c.n,-dot(v,c.n)),d=len(g);
    if((c.wait-=dt)<=0){c.goes=!c.goes&&(d>.24||rand()<.22);const hurry=d>2.4;c.wait=c.goes?R2(...R.DASH)*(hurry?1.7:1):R2(...R.STILL)*(hurry?.35:S.dark>0?.6:1.3);if(c.goes&&d<=.24)c.stray=R2(-1,1);else c.stray=0;}
    let way=c.stray?add(axX.map(v=>v*c.stray),axU,R2(-.4,.4)):g;
    if(c.goes){
      // Not into the light: along its edge, to the side where it is darker; or it stays where it is, and looks.
      const f=flat(way,c.n);if(f&&lit(add(add(c.p,f,.42),c.n,.1))>R.FEAR*.7){let b=null,m=R.FEAR*.7;for(const k of [.9,-.9,1.5,-1.5]){const x=cross(f,c.n),w=add(f.map(v=>v*cos(k)),x,sin(k)),q=lit(add(add(c.p,w,.42),c.n,.1));if(q<m){m=q;b=w;}}if(!b||S.dark<=0&&rand()<.5){c.goes=false;c.wait=R2(.3,1.2);}way=b;}
      for(const e of list)if(e!==c&&e.st!=='home'&&way){const q=sub(c.p,e.p),l=len(q);if(l<.55*c.k&&l>1e-3)way=add(way,q,(.55-l)*3/l);}
    }
    // (Arms in the way of your view: never on top of you.)
    const you_=len(sub(c.p,you.at));if(you_<.8)way=sub(c.p,you.at);
    if(!go(c,way||c.d,c.goes||you_<.8?(d>2.4?R.HURRY:R.CREEP):0,dt)){c.angle+=.5;}
    // Standing still it turns its body to you, slowly.
    if(!c.goes&&c.v<.1){const f=flat(sub(you.at,c.p),c.n);if(f)c.d=flat(mix3(c.d,f,1-exp(-dt*2.2)),c.n)||c.d;}
  }
  // To a pick, its hands on it, and out with it. (busy: whose turn it is.)
  let busy=null;
  const spot=(q,s)=>{const u=flat(up,q.n)||axU,x=cross(u,q.n);return snap(add(add(add(q.p,u,R.SPOT[1]),x,s*R.SPOT[0]),q.n,.05),3);};
  function turns(dt,you,him){
    S.gap=max(0,S.gap-dt);if(busy&&busy.st!=='reach'&&busy.st!=='sign')busy=null;
    if(busy||!you||him.on||inRest()||S.gap>0||!you.hangs||!you.picks.length)return;
    let b=null,m=2.1;for(const c of list)if(c.st==='out'&&S.dark>=c.nest.own.after)for(const q of you.picks){const d=len(sub(c.p,q.p))+(q.id===S.last?.4:0);if(d<m){m=d;b=[c,q];}}
    if(b){busy=b[0];busy.st='reach';busy.t=0;busy.pick=b[1].id;busy.key=b[1].p.slice();busy.wait=0;}
  }
  function hand(c,dt,you){
    const q=you.picks.find(q=>q.id===c.pick&&len(sub(q.p,c.key))<.22);
    if(!q||!you.hangs||inRest()){const was=c.st;c.st='out';c.t=0;c.pick=-1;c.goes=false;c.wait=was==='sign'?R2(.7,1.1):.3;S.gap=max(S.gap,was==='sign'?.7:.15);if(was==='sign')tell('baulked',c);return;}
    c.key=q.p.slice();
    if(c.st==='reach'){const s=spot(q,c.seed%1<.5?-1:1),v=sub(s?s.p:q.p,c.p),d=len(v);go(c,d>.2?v:add(v,sub(q.p,c.p),.6),min(R.HURRY,.5+d*7),dt,14);if(d<.13||c.t>1.1&&len(sub(c.p,q.p))<.55){c.st='sign';c.t=0;tell('sign',c,{pick:c.pick,at:q.p});}else if(c.t>1.6){c.st='out';c.pick=-1;c.wait=.4;S.gap=.3;}return;}
    // Its hands on it: it braces itself, and pulls: once, twice, and with the third pull it is out.
    go(c,sub(q.p,c.p),0,dt,12);
    if(c.t>=R.SIGN){const id=c.pick;c.st='out';c.t=0;c.pick=-1;c.goes=false;c.wait=.5;c.angle=PI/2+R2(-.5,.5);S.gap=R.GAP;S.last=id;S.pulled++;busy=null;c.hop=1;tell('pulled',c,{pick:id,at:q.p});}
  }
  function update(dt,you,him={on:false}){
    S.clock+=dt;if(you&&you.up)up=you.up;
    if((S.seat-=dt)<=0){S.seat=.25;for(const w of nests){seat(w);if(w.p)w.lit=lit(add(w.p,w.n,.15));}}
    if(you){const n=you.n||[0,0,1];axU=flat(up,n)||[0,1,0];axX=cross(axU,n);}
    if(him.on||you&&you.rest)S.calm=R.CALM;else S.calm=max(0,S.calm-dt);
    S.lights=you?you.lit??lit(you.at):1;
    if(S.lights>R.FEAR||!you)S.dark=0;else if(!him.on)S.dark+=dt;/* (his moves are no part of it) */
    if(S.scatter>0&&(S.scatter-=dt)<=0){S.scatter=0;for(const w of nests)S.dark=min(S.dark,max(0,w.own.after-R.AGAIN));}
    // (Who sits nearest: the first MOST of them close, the others behind.)
    if(you)[...list].filter(c=>c.st!=='home'&&c.st!=='off').sort((a,b)=>len(sub(a.p,you.at))-len(sub(b.p,you.at))+(a.rank-b.rank)*.12).forEach((c,i)=>{c.rank=i;});
    turns(dt,you,him);
    for(const c of list){if(c.st==='off')continue;c.hop=max(0,c.hop-dt/.3);creature(c,dt,you,him);}
  }
  // The flash of a gun at p: all within FLASH m, that are out, run, and keep off for SCATTER s.
  function flash(p){let n=0;for(const c of list){if(['home','off','gone','knocked','back'].includes(c.st)||len(sub(c.p,p))>R.FLASH)continue;flee(c,'flash');n++;}if(n||S.dark>0)S.scatter=R.SCATTER;busy=null;return n;}
  // Struck: by a bullet: it loses its hold and falls; by a pick: thrown back. (way: where to.) It does not die.
  function strike(c,how,way=[0,0,0]){if(how==='pick'){flee(c,'struck');c.hop=1;tell('struck',c,{at:c.p});return;}c.st='knocked';c.t=0;c.pick=-1;c.out=1;c.air=add(add(way.map(v=>v*2.4),c.n,2.6),up,1.6);c.p=add(c.p,c.n,.15);tell('knocked',c,{at:c.p});}
  // Where a ray (unit d) meets one: {dist, foe, at, out} or null.
  function rayHit(a,d,most=60){let b=null;for(const c of list){if(['home','off','gone','knocked'].includes(c.st)||c.out<.5)continue;for(const y of [.24,.02,-.17]){const m=add(add(c.p,c.d,y*c.k),c.n,c.high),v=sub(m,a),k=dot(v,d),r=(y>.2?.10:.115)*c.k;if(k<0||k>most)continue;const e=dot(v,v)-k*k;if(e<r*r){const t=k-Math.sqrt(r*r-e);if(!b||t<b.dist)b={dist:t,foe:c,at:add(a,d,t),out:unit(sub(add(a,d,t),m))};}}}return b;}
  // As at the beginning.
  function reset(){for(const c of list)if(c.st!=='off')home(c);Object.assign(S,{dark:0,scatter:0,calm:0,gap:0});busy=null;events.length=0;}
  return {list,nests,events,stats:S,update,flash,strike,rayHit,reset,snap,face,get busy(){return busy;}};
}

function darkOnes(level,list,o={}){
  // Nothing grows over their crack (look.js, air.js, journey-vines.js: bare, beds; giant-grow.js: barren).
  const R=darkRules,S=level.darks=level.darks||{list:[],lights:[],play:null},wall=S.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0],BED=.95,beds=list.map(e=>[wall(e),e.u,e.v,BED*R.own(e).size]);S.list.push(...list);S.o=o;
  if(level.walls){for(const [q,u,v,r] of beds)(q.beds=q.beds||[]).push([u,v,r]);const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,u,v,r] of beds)if(q.part===part&&Math.abs(y-v)<r&&Math.hypot(x*q.s[0]+z*q.s[1]-u,y-v)<r)return true;return bare?bare(part,x,y,z,...a):0;};}
  else{const at=beds.map(([q,u,v,r])=>[...o.place(q,u,v),r]),no=level.barren;level.barren=(x,y,z)=>at.some(b=>Math.hypot(x-b[0],y>b[1]?Math.max(0,y-b[1]-.7):y-b[1],z-b[2])<b[3])||!!no&&no(x,y,z);}
  if(S.hung)return level;S.hung=true;const demo=level.demo;level.demo=(scene,p,fight)=>darkPlay(scene,p,fight,level,o,demo(scene,p,fight));
  S.lit=q=>S.play?S.play.lit(q):1;S.flash=()=>S.play?S.play.flash():0;S.fits=e=>S.play?S.play.fits(e):'';S.set=l=>{S.list=l.slice();if(S.play)S.play.make();};return level;
}
// (To try them on him: ?level=veteran&dark=1; ?level=journey&climb=core&dark=1, also foot, knee, hip, head: they come only by night, and it is night from his waist up; dark=2: night for them everywhere.)
darkOnes.try=(level,n,id)=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],l=q.camps?q.camps[0]:q.ledges[0],u=(v,a,b)=>q.camps?l.u+a:journeyRock.at(q).at0(v)+b;return darkOnes(level,[{u:u(l.v+9,-3.5,-3.5),v:l.v+9,n:3,wall:q.id},{u:u(l.v+13,4,4),v:l.v+13,n:3,turn:35,wall:q.id}],{night:n>1});};
// How much light there is at a place of yours on the great giant (0..1): the day until it is nearly gone, the lamps of his that are near, the beam of his eye.
function darkSees(level){
  const {min,max,hypot,exp,sqrt}=Math,ease=darkRules.ease,H=()=>level.world&&level.world.world;let v=null;
  return (q,camera)=>{
    const w=H(),n=w&&w.night;if(!n||!camera)return 1;const day=level.darks.o.night?0:1-ease(.46,.62,n.now.k);if(day>=1)return 1;v=v||new THREE.Vector3();v.set(q[0],q[1],q[2]).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(w.cam.matrixWorld);let l=day;
    for(const {at,colour,low} of n.now.lamps){const d=hypot(at.x-v.x,at.y-v.y,at.z-v.z)/at.w;if(d<1)l=max(l,min(1,(1-d)**3/(1+4*d*d)*max(colour.x,colour.y,colour.z)*1.1*(low===undefined?1:ease(low-.2,low+.9,v.y))));}
    const b=n.uniforms.beamAt.value,t=n.uniforms.beamTo.value;if(b.w>0){const x=v.x-b.x,y=v.y-b.y,z=v.z-b.z,s=x*t.x+y*t.y+z*t.z;if(s>40){const e=n.uniforms.eyeBeam&&n.uniforms.eyeBeam.value,r=sqrt(max(0,x*x+y*y+z*z-s*s))/(e?max(2,e.x+(e.y-e.x)*min(1.15,s/e.z)):115+s*.03667),soft=exp(-r*r*2.6),spot=1-ease(.62,1.12,r);l=max(l,min(1,b.w)*(e?soft+(spot-soft)*e.w:soft));}}
    return l;};
}

// ---------- in the game: where they are, what they do to you, what you do to them (browser only) ----------
function darkPlay(scene,p,fight,level,o,room){
  const R=darkRules,{sin,cos,min,max,hypot,random,exp}=Math,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,S=level.darks,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]);
  // ---------- light ----------
  // Of the level itself (level.darkLight: their room; else the great giant's night, else it is day), and what else was put in (level.darks.lights).
  let cam=null;const own=level.darkLight||(level.world?darkSees(level):()=>1),lit=q=>{let l=own(q,cam);for(const f of S.lights)l=max(l,f(q));return min(1,l);};
  // ---------- one pack for each part of him. H.to: your frame -> his part's metres, H.fro: back ----------
  let herds=[];
  function make(){
    for(const H of herds)if(H.look)H.look.gone();const all=new Map();for(const e of S.list){const q=S.wall(e),k=q&&body?body.part(q.part):null;if(!all.has(k))all.set(k,[]);all.get(k).push([q,e]);}
    herds=[...all].map(([n,es])=>{
      const H={n,own:null,to:I,fro:I,on:n===null,up:[0,1,0],glint:.6},F=n===null?level.F||level.rock:(x,y,z)=>H.own?near.own(H.own,x,y,z):giantSkin.FAR;
      Object.assign(H,darkPack({F,FAR:n===null?1e3:giantSkin.FAR,lit:q=>lit(spot(H.fro,q)),nests:es.map(([q,e])=>({own:R.own(e),at:place(q,e.u,e.v),out:outward(q,e.u,e.v)}))}));
      H.pickOf=c=>{const h=C().hands[c.pick];return h&&h.st==='stuck'?{p:spot(H.to,[h.at.x,h.at.y,h.at.z]),n:way(H.to,[h.n.x,0,h.n.z])}:null;};
      H.look=typeof darkLook!=='undefined'?darkLook(scene,level,H):null;return H;});
  }
  function turn(H){if(H.n===null)return true;const q=near.parts.get(H.n);H.own=q||null;H.on=!!(q&&q.e);if(H.on){H.to=q.at.elements;H.fro=q.back.elements;H.up=way(H.to,[0,1,0]);}return H.on;}
  // ---------- the pickaxe, the handgun ----------
  const other=level.foes;
  level.foes={
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const H of herds)if(H.on){const h=H.rayHit(spot(H.to,a),way(H.to,d));if(h){h.dist=max(0,h.dist-.04);if(!b||h.dist<b.dist)b={...h,herd:H,dark:true};}}return b;},
    shoot(h,how){if(!h.dark)return other.shoot(h,how);h.herd.strike(h.foe,how==='pick'?'pick':'gun',way(h.herd.to,[-sin(p.yaw),0,-cos(p.yaw)]));fight.state.hit=0;return false;}};
  // ---------- the hints (the arms' five stay the last) ----------
  const base=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??4;let told=0,left=0;
  level.hints.splice(base,0,'It pulls your pick out! <kbd>F</kbd>: the flash drives them off. Or take that pick out yourself, or get into the light');
  level.part=q=>left>0?base:part(q);level.urgent=()=>left>0||!!urgent&&urgent();
  // ---------- each step ----------
  const him={on:false},f0=room.chips||room.fx;let shots=C().gun.shots||0,puts=near?near.S.puts||0:0,rest=0,falls=false,flashed=0,breath=0,anew=false,clock=0,tug=null;
  const flash=()=>{flashed=1;let n=0;const e=[p.x-sin(p.yaw)*.6,p.y+(p.eye||1.68)-.1,p.z-cos(p.yaw)*.6];for(const H of herds)if(H.on)n+=H.flash(spot(H.to,e));if(level.darkNight)level.darkNight.flash(e);if(n)hear('hiss',{x:p.x,y:p.y+2.6,z:p.z});return n;};
  function step(dt){
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;rest=R.CALM;if(anew)for(const H of herds)H.reset();anew=false;}else if(!near&&anew){anew=false;for(const H of herds)H.reset();}
    if(body&&body.S.wait)return;clock+=dt;const M=body?body.jolts.M:room.course&&room.course.M,s=C();him.on=!!M&&M.S.moves.some(q=>q.t0<=M.S.t);
    // (Whoever falls, or is thrown, is left alone until 2 s after he holds on again.)
    const air=s.mode==='free'&&!p.ground;if(air&&p.vy<-4||s.mode==='save'||s.mode==='scrape')falls=true;else if(!air)falls=false;rest=falls?R.CALM:max(0,rest-dt);
    // His own gun: its flash.
    {const g=s.gun.shots||0;if(g!==shots){if(g>shots)flash();shots=g;}}
    const n=s.n||s.hands.filter(h=>h.st==='stuck').map(h=>h.n)[0],g=n?[n.x,0,n.z]:level.normal?level.normal(p.x,p.y+1,p.z,.4):[-sin(p.yaw+Math.PI),0,-cos(p.yaw+Math.PI)],l=hypot(g[0],g[2])||1,at=[p.x,p.y+1.25,p.z],here=lit([p.x,p.y+1.3,p.z]);tug=null;let close=0;
    for(const H of herds){
      if(!turn(H))continue;
      const you={at:spot(H.to,at),eye:spot(H.to,[p.x,p.y+(p.eye||1.68),p.z]),up:H.up,n:way(H.to,[g[0]/l,0,g[2]/l]),lit:here,hangs:s.mode==='hang'&&!s.footed,rest:rest>0,picks:s.hands.map((h,i)=>h.st==='stuck'?{id:i,p:spot(H.to,[h.at.x,h.at.y,h.at.z]),n:way(H.to,[h.n.x,0,h.n.z])}:null).filter(Boolean)};
      H.update(dt,you,him);
      for(const e of H.events.splice(0)){
        const q=e.at||e.c.p,w=spot(H.fro,q),a={x:w[0],y:w[1],z:w[2]};if(e.type==='sign'&&told++<TAUGHT)left=1.6;
        if(e.type==='pulled'){const h=s.hands[e.pick];if(h&&h.st==='stuck'){const b={...h.at},m={...h.n};climb.loosen(k=>k===h);if(f0){f0.chips(b,m,14);f0.dust(b,m,5);}if(room.shake)room.shake.k=max(room.shake.k,1.6);}}
        if(e.type!=='step'||hypot(a.x-p.x,a.y-p.y-1.4,a.z-p.z)<9)hear(e.type==='struck'?'struck':e.type,a,e);}
      for(const c of H.list){if(c.st==='sign')tug=c;if(c.st==='out'||c.st==='reach'||c.st==='sign'){const d=R.len(R.sub(c.p,you.at));close+=max(0,1-d/3.4);}}
      // Little light is thrown back by their eyes in the dark; all of it by a flash; and the more, the nearer the light is to them.
      H.glint+=((here>R.FEAR?.80:.62)-H.glint)*(1-exp(-dt*3));}
    breath+=(min(1,close*.45)-breath)*(1-exp(-dt*2));left=max(0,left-dt);flashed*=exp(-dt*14);
  }
  // ---------- heard: from its side, less far off ----------
  let warm=.6;const loud=q=>1/(1+(hypot(q.x-p.x,q.y-p.y-1.4,q.z-p.z)/5.5)**2),side=q=>{const x=q.x-p.x,z=q.z-p.z,l=hypot(x,q.y-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};let ran=-1;
  function hear(e,q){if(typeof darkSound==='undefined')return;if(e==='flees'){if(clock-ran<.09)return;ran=clock;}/* (six at once are heard as three) */const N=darkSound,w=N.WHEN[e];if(w)say('part',N.next(w[0]),{v:w[1]*max(loud(q),N.FAR[w[0]]||0),pan:side(q),rate:N.RATE,pitch:.92+.16*random()});}
  let then=performance.now();make();
  const api={get herds(){return herds;},him,make,lit,flash,get tug(){return tug;},
    // Can their crack be there? '' yes; 'rock': there is none, or no room before it; 'far': his rock is not made there yet.
    fits(e){const q=S.wall(e),n=q&&body?body.part(q.part):null,P=n===null?null:near.parts.get(n),F=n===null?level.F||level.rock:(x,y,z)=>P?near.own(P,x,y,z):giantSkin.FAR,w=darkPack({F,FAR:n===null?1e3:giantSkin.FAR,nests:[]}).face({at:place(q,e.u,e.v),out:outward(q,e.u,e.v)});return w===null?'far':w?'':'rock';}};
  S.play=api;
  return Object.assign(Object.create(room),{darks:api,body(dt){step(dt);return room.body(dt);},key(code){if(code==='Minus')anew=true;return room.key(code);},
    update(dt){room.update(dt);if(typeof darkSound!=='undefined'&&clock>warm)warm=darkSound.warm()?clock+.1:Infinity;},
    halt(){room.halt();say('partLoop','dark',null,0);},
    view(camera){
      cam=camera;const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;
      // The pick that is pulled at shakes in its hole: only as it is drawn.
      let h=tug&&C().hands[tug.pick],was=null;if(h&&h.st==='stuck'){const k=tug.t/R.SIGN,a=(.004+.012*k*k)*(.5+.5*sin(k*19));was=h.at;h.at={x:was.x+h.n.x*a*1.2+sin(tug.t*83)*a*h.n.z,y:was.y+sin(tug.t*97+1)*a,z:was.z+h.n.z*a*1.2-sin(tug.t*83)*a*h.n.x};}
      room.view(camera);if(was)h.at=was;
      if(typeof darkSound!=='undefined')say('partLoop','dark',darkSound.loop(),breath*.5,0,1,darkSound.RATE);
      for(const H of herds){const on=turn(H);if(H.look){const g=H.glint;H.glint=g+flashed*1.4;H.look.view(camera,dt,on);H.glint=g;}}}});
}
if(typeof module!=='undefined')module.exports={darkRules,darkPack,darkOnes};
