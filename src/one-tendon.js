'use strict';
// ONE TENDON ON HIM (the level editor's thing "Tendon"; ?level=tendon1): a cable of twisted rope and wire, its two ends let into him in short iron shoes, and nothing else. How it hangs, hums, snaps and throws: src/parts/tendon.js ({one: ..}); how it is hung onto the walking giant: kit-on-him.js. Here: where it stands, what holds its two ends, and the flight: straight up along his wall, so near to it that a pick holds at every height.
// oneTendons(level, list): any number of them, as the level is made, after his armour. list: [{u, v: the middle between its ends, wall, up: how high it throws you (m), aside, long, turn: NUMBERS}].
// oneTendon: now(e): one of the older kind (several cables, with nets) as it is today; put(q, e, face) -> {at, turn, x, n, room, ends, long}: face(u, v): how far his rock, or his armour, stands out there (face.of(q, S)); path(q, e, face, shut) -> the flight from its middle: {P: [[u, v, w] ..], stops: so high something sticks out too far, or null, bare: metres of rock to hold on to in its upper part}. Pure (Node-tested: tests/one-tendon-tests.js).
const oneTendon=(()=>{
  const {min,max,abs,sin,cos,tan,atan2,hypot,sqrt,round,ceil,floor,PI}=Math,T=(typeof partRooms!=='undefined'?partRooms.tendon:null)||require('./parts/tendon.js'),D=PI/180,G=20.5,clamp=(v,a,b)=>max(a,min(b,v));
  const NUMBERS=[['up','How high it throws you',10,60,1,30,'m'],['aside','It throws you aside (minus: left)',-40,40,1,0,'°'],['long','How long',8,24,.5,16,'m'],['turn','Turned',-40,40,1,0,'°']];// (no "Farther out" any more: nothing but his own rock holds it)
  // (An older one: its lowest cable stays where it hung, and leans as it did.)
  const now=e=>{if(!('count' in e))return e;const {count,turn,...r}=e;if(Number.isFinite(e.up))return {...r,turn};if(Number.isFinite(e.u)&&Number.isFinite(e.v)){r.u=round((e.u-3)*100)/100;r.v=round((e.v+9)*100)/100;}return {...r,turn:-14};};
  const clean=e0=>{const e=now(e0),r={...e};for(const [k,,a,b,,f] of NUMBERS)r[k]=Number.isFinite(e[k])?clamp(e[k],a,b):f;return r;};
  // ---------- where his skin is ----------
  // What is outermost there: his rock, or the armour that lies on it.
  const face=(q,S)=>{const t=typeof tornArmour!=='undefined'&&tornArmour.on?tornArmour.on.get(q):null;return (u,v)=>{const h=S.high(u,v),b=S.shut?S.shut(u,v):-9;if(b<-.3)return h;const A=t&&t.A;if(!A)return b>0?h+.9:h;const w=b<18?A.top(u,v):A.most(u,v)[0];return w>-1e8?max(h,w):h;};};
  // ---------- it, and what holds it ----------
  // No girder: the cable itself goes to his skin at both its ends and into it, out of a short iron shoe. Between them it runs as a rope does that is pulled tight over him: straight from one thing that sticks out to the next. CLEAR: its middle line so far before his skin, wherever it swings; NEAR1: so far from an end it may lie on him; STEEP: no steeper does it go in to him: else it is a little shorter; WORST: if nothing helps: there he is no wall for it.
  const CLEAR=.82,NEAR1=1.3,STEEP=1.3,WORST=2.6,N=48,Z0=T.C[0].a[2],R0=T.R;
  // The upper hull of these places [x, h]: a rope over them; its edges made round. -> h at each x.
  function rope(P){const l=[];for(const p of P){while(l.length>1){const a=l[l.length-2],b=l[l.length-1];if((b[1]-a[1])*(p[0]-a[0])<=(p[1]-a[1])*(b[0]-a[0]))l.pop();else break;}l.push(p);}let i=0;const r=P.map(([x])=>{while(i<l.length-2&&l[i+1][0]<x)i++;const a=l[i],b=l[i+1];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);});let o=r;for(let n=0;n<4;n++)o=o.map((v,i)=>i&&i<o.length-1?(o[i-1]+2*v+o[i+1])/4:v);return o;}
  function put(q,e0,face){
    const e=clean(e0);let H=face(e.u,e.v)+1;/* (his skin there lies some 500 m from his middle: all is told from it, else turning it would carry it off) */
    // Turned about the upright by a, and so much (k) of its length. z: how far out it runs; steep: how steep it goes in to him at its worse end.
    const own=new Map(),soft=(u,v)=>{const k=Math.round(u*2)+','+Math.round(v*2);let h=own.get(k);if(h===undefined)own.set(k,h=face(Math.round(u*2)/2,Math.round(v*2)/2));return h;};
    const at=(a,k,f,n)=>{const m=[q.n[0]*cos(a)+q.n[1]*sin(a),q.n[1]*cos(a)-q.n[0]*sin(a)],x=[m[1],-m[0]],along=x[0]*q.s[0]+x[1]*q.s[1],near=x[0]*q.n[0]+x[1]*q.n[1],straight=max(.5,m[0]*q.n[0]+m[1]*q.n[1]),aside=m[0]*q.s[0]+m[1]*q.s[1],/* (turned, what stands farther out stands farther aside, too: asked again from there) */g=(X,y)=>{let w=(f(e.u+X*along,e.v+y)-H-X*near)/straight;if(n===N&&abs(aside)>.02)for(let i=0;i<4;i++)w+=.6*((f(e.u+X*along+w*aside,e.v+y)-H-X*near)/straight-w);return w;},
      L=e.long*k,t=e.turn*D,sag=clamp(L*.2,1.8,4.4),P=[];for(let i=0;i<=n;i++){const s=i/n,X=(s-.5)*L*cos(t),y=(s-.5)*L*sin(t),d=sag*4*s*(1-s),w=sin(PI*s);let h=-1e9;if(!i||i===n){for(const [b,c] of [[0,0],[.25,0],[-.25,0],[0,.25],[0,-.25]])h=max(h,g(X+b,y+c));}else if(min(s,1-s)*L>NEAR1)for(const b of [.9*w,0,-d/2,-d,-d-.7*w])h=max(h,g(X,y+b)+CLEAR);P.push([s*L,h]);}
      let z=rope(P);if(n===N){/* (made round, it lies a little lower on what sticks out: as much higher) */z=rope(P.map(([x,h],i)=>[x,i&&i<n?h+max(0,h-z[i]):h]));}const j=max(1,Math.round(NEAR1/L*n)),steep=max((z[j]-z[0]),(z[n-j]-z[n]))/(j*L/n);return {a,n:m,x,along,g,L,z,steep,wry:abs(z[0]-z[n])};};
    let best=null,least=1e9;for(let k=1;;k=max(k-.1,7/e.long)){for(let i=-12;i<=12;i+=2){const S=at(i*2*D,k,soft,16),w=S.wry+2.5*max(0,S.steep-.6)+.015*abs(i);if(w<least){least=w;best=[S.a,k,S.steep];}}if(best[2]<=STEEP||e.long*k<=7.001)break;}
    // (Told anew from where its middle hangs: so that is right before the place where it was put, however it is turned.)
    let S=at(best[0],best[1],face,N);H+=(S.z[N/2]-Z0)*(S.n[0]*q.n[0]+S.n[1]*q.n[1]);S=at(best[0],best[1],face,N);const most=S.z[N/2]-Z0,z=S.z.map(v=>v-most),R=T.of({one:{...e,long:S.L,z}}),c=R.C[0],o=[],ends=[];c.a[2]=z[0];c.b[2]=z[N];
    // Each shoe: a ring round the cable, the way it comes out; a stub of iron behind it in him.
    for(const [p,i,j] of [[c.a,0,2],[c.b,N,N-2]]){
      const f=j/N,d=[c.a[0]+(c.b[0]-c.a[0])*f-p[0],c.a[1]+(c.b[1]-c.a[1])*f-p[1],z[j]-z[i]],l=hypot(...d),turn=[0,atan2(-d[2],hypot(d[0])*Math.sign(d[0]||1)),Math.asin(d[1]/l)],w=S.g(p[0],p[1])-most;let lo=w;for(const [a,b] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])lo=min(lo,S.g(p[0]+a,p[1]+b)-most);lo=max(lo,w-.7)-.35;
      o.push({ring:[R0-.03,R0+.2,.42],at:p.map((v,n)=>v+d[n]/l*.1),turn,kind:'rust',tone:.9},{ring:[R0-.03,R0+.3,.12],at:p.map((v,n)=>v+d[n]/l*.22),turn,kind:'rust',tone:1.15},{rod:[R0+.24,p[2]+.1-lo],at:[p[0],p[1],(p[2]+.1+lo)/2],turn:[0,PI/2,0],kind:'rust',tone:.8,thin:false});ends.push([p[0],p[1],w,p[2]]);}
    const high=e.up+R.SAG+5,room=Object.assign(Object.create(R),{rises:8,most:hypot(sqrt(2*G*high),e.up*tan(abs(e.aside)*D)*sqrt(G/2/e.up))+2,z,bodies:R.bodies.filter(b=>b.id!=='stays').map(b=>b.id==='clamps'?{...b,forms:o}:b),shows:(scene,M,level,k)=>tendonShows(scene,M,R,k)});
    return {e,at:[q.s[0]*e.u+q.n[0]*H+S.n[0]*most,e.v,q.s[1]*e.u+q.n[1]*H+S.n[1]*most],turn:atan2(S.n[0],S.n[1]),x:[S.x[0],0,S.x[1]],n:[S.n[0],0,S.n[1]],side:S.along<0?-1:1,w:H+most*(S.n[0]*q.n[0]+S.n[1]*q.n[1]),long:S.L,steep:S.steep,bad:S.steep>WORST||z.some(v=>!Number.isFinite(v)),ends,room};
  }
  // ---------- the flight ----------
  // OWN: the middle of the body before his skin (m), NEAR: that of the eye: a pick reaches 1.6. OFF: so fast aside, out or in again (m/s), SOON: so long before (s) he goes round what sticks out, but for more than MUCH (m): under that he stops. BRAKES: how hard (m/s2).
  const OWN=.64,NEAR=.95,OFF=11,IN=9,SOON=.34,MUCH=2.1,BRAKES=95,EYE=1.68,H=1.85;
  // How far out he wants to be: y: his feet, w: how far out he is, vy: how fast he rises; skin(h): how far out it stands at the height h, on his way. -> [w, so much room over his head: less than 99: there he has to stop].
  function wants(y,w,vy,skin){
    let to=skin(y+EYE)+NEAR,room=99;for(let h=0;h<=H;h+=H/4)to=max(to,skin(y+h)+OWN);
    if(vy>0)for(let d=.5,far=max(1,vy*SOON);d<=far;d+=.5){const s=skin(y+H+d)+OWN;if(s-max(w,to)>MUCH){room=d-.5;break;}to=max(to,s-max(0,d-vy*.085)*OFF*.8/max(vy,4));}
    return [to,room];
  }
  // One step of it: f: {w, vw}. -> how fast he may still rise.
  // (lands: coming down, he wants to be so far out: over the middle of the cable.)
  function guide(f,y,vy,skin,dt,lands=null){let [to,room]=wants(y,f.w,vy,skin);if(lands!==null){to=lands;for(let h=0;h<=H;h+=H/4)to=max(to,skin(y+h)+OWN);}const up=vy>0,d=to-f.w,v=up?clamp(d/.07,-IN,OFF):lands!==null?clamp(d/.1,-7,10)/* (his wall leans back by up to 12 m in 45: so much he has to come out again) */:clamp(d/.16,-2.5,4),a=(up?190:40)*dt;f.vw+=clamp(v-f.vw,-a,a);f.stops=room<99;return f.stops?min(vy,sqrt(2*BRAKES*max(0,room-.1))):vy;}
  // Where the cable lies, tight, in the wall's metres, from end to end: [u, how far out] at 49 places. over(l, u): how far out it is there, or null: it does not reach so far aside.
  const lies=(q,S)=>{const c=S.room.C[0];return S.room.z.map((z,i)=>{const X=c.a[0]+(c.b[0]-c.a[0])*i/48,x=S.at[0]+S.x[0]*X+S.n[0]*z,y=S.at[2]+S.x[2]*X+S.n[2]*z;return [x*q.s[0]+y*q.s[1],x*q.n[0]+y*q.n[1]];});},over=(l,u)=>{let b=3;for(let i=3;i<46;i++)if(abs(l[i][0]-u)<abs(l[b][0]-u))b=i;return abs(l[b][0]-u)<.5?l[b][1]:null;};
  // Who catches nothing comes down on the cable again, where that is under him: how far out he has to be for it, or null: not yet (as late as it can be: till then he may come down on a ledge, or catch the wall), or nowhere. f: {u, y: his feet, w, mid: the cable's ends, low: its middle as it hangs, lies}.
  const lands=(f,vy)=>{if(!(vy<0&&f.y>f.low))return null;const w=over(f.lies,f.u),v=-vy;return w!==null&&(f.y<f.mid+.8||(sqrt(v*v+2*G*(f.y-f.low))-v)/G<abs(w-f.w)/(w>f.w?7:3)+.35)?w:null;};
  // Aside he keeps to the way the cable gave him: a ledge he brushes does not carry him off. f.line: where he ought to be, f.plan: how fast it goes aside (m/s); steers: he does it himself: from there on. -> his speed aside.
  const keeps=(f,vs,steers,dt)=>{if(steers){f.line=f.u;return vs;}f.line+=f.plan*dt;const w=f.plan+clamp((f.line-f.u)/.4,-3,3);return vs+clamp(w-vs,-40*dt,40*dt);};
  // The flight as the editor shows it: from its middle, let go at the right moment.
  function path(q,e0,S,face,shut){
    const {e}=S,x=S.room.C[0],T0=sqrt(2*G*e.up)/G,vs=e.up*tan(e.aside*D)/T0*S.side,known=new Map(),skin=(u,h)=>{const i=round(h*2),k=i+','+round(u*2);let s=known.get(k);if(s===undefined){s=-1e9;for(const a of [-.3,.3])s=max(s,face(u+a,i/2));known.set(k,s);}return s;};
    const f={w:S.w+Z0+1,vw:0},P=[],dt=1/60;let y=e.v-.9,u=e.u,vy=G*T0,stops=null;P.push([u,y+.9,f.w]);
    for(let t=0;t<T0+.05&&vy>0;t+=dt){const was=vy;if(y>e.v+.5)vy=guide(f,y,vy,h=>skin(u+vs*(h-y)/max(8,vy),h),dt);if(vy<was-.5&&stops===null)stops=0;vy-=G*dt;y+=vy*dt;u+=vs*dt;f.w+=f.vw*dt;P.push([u,y+.9,f.w]);}
    if(stops!==null&&y+.9<e.v+e.up-1.2)stops=y+.9-e.v;else stops=null;
    // (Where he is highest, and some metres under it: is there rock that holds a pick, or only iron?)
    let bare=0;const [U,V]=P[P.length-1];for(let h=V-7;h<=V+1.6;h+=.5)if(!shut||shut(U,h)<-.35)bare+=.5;return {P,stops,bare,top:V-e.v};
  }
  return {NUMBERS,now,clean,face,put,path,guide,wants,lies,over,lands,keeps,T,EYE,G};
})();

// Onto him. (Named as the older ones were: level.tendonsOnHim.)
function oneTendons(level,list){
  const S=new Map(),all=list.map((e,i)=>{const q=e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0],J=journeyRock.at(q);if(!S.has(q))S.set(q,oneTendon.face(q,J));const s=oneTendon.put(q,e,S.get(q));return {id:'tendons'+i,part:q.part,at:s.at,turn:s.turn,room:s.room,entry:s.e,long:s.long,q,s};});
  const parts=[...new Set(all.map(e=>e.part))],each=parts.map((part,i)=>kitOnHim(level,'tendons'+(i||''),all.filter(e=>e.part===part),{part,look:typeof kitLookOnHim!=='undefined'?(...a)=>kitLookOnHim(...a):null}));
  return oneFlight(level,all,each,()=>each.flatMap(R=>R.m.machines),()=>{const B=level.body;return {at:()=>B.S.at,moves:()=>B.jolts.M.S.moves.length>0,part:q=>B.part(q.part),gone:f=>B.S.wait||B.S.here!==f.part,
    // (His moves do not reach who flies; nor does a DOWN of his that began meanwhile throw him up once more.)
    calm(){const S=B.jolts.M.S,d=S.moves.find(q=>q.m.heave>0&&q.t0<=S.t&&S.t-q.t0<q.m.lands);if(d)B.jolts.had=d;}};});
}
// Who is thrown by one flies along his wall. machines(): giantParts' machines; ground(): where the level stands now (at), what part that is, whether it is over with the flight (gone), what of his moves must not reach him (calm).
function oneFlight(level,all,each,machines,ground){
  const X={all,each,flight:null,flights:0};level.tendonsOnHim=X;if(!all.length)return X;
  const demo=level.demo;level.demo=(scene,p,fight)=>{
    const base=demo(scene,p,fight),L=ground(),A=L.at,{hypot,max,min,abs,sqrt}=Math,mine=new Map(machines().map(m=>[m,all.find(e=>e.id===m.id)])),had=new Map();let f=null,rest=null;
    // How far out his skin stands there, or what is on it: asked from outside, kept for a moment (things move).
    const known=new Map();let clock=0;
    function skin(u,h){const k=Math.round(u*2)+','+Math.round(h*2),o=known.get(k);if(o&&clock-o.t<.12)return o.s;const {n,s}=f.q,a=A(),y=Math.round(h*2)/2-a.y,x0=s[0]*u-a.x,z0=s[1]*u-a.z;let w=f.w+3,low=f.w-4,d=level.F(x0+n[0]*w,y,z0+n[1]*w);if(d<.05)w+=9;else for(let i=0;i<30&&w>low&&d>.04;i++){w-=max(.03,d*.9);d=level.F(x0+n[0]*w,y,z0+n[1]*w);}known.set(k,{t:clock,s:w});return w;}
    const where=()=>{const {n,s}=f.q,a=A(),x=p.x+a.x,z=p.z+a.z;f.u=x*s[0]+z*s[1];f.y=p.y+a.y;f.w=x*n[0]+z*n[1];};
    function begin(e,r){const {q,s}=e;f=X.flight={e,q,t:0,vw:0,v:r.v,top:s.e.v+r.top,mid:s.e.v,best:!!r.best,highest:-1e9,stood:false,keys:0,land:null,low:s.e.v-s.room.SAG,lies:oneTendon.lies(q,s),part:L.part(q)};where();known.clear();f.line=f.u;f.plan=r.v[0]*s.side;f.hold=f.w;f.stood=f.w<s.w+1.3;X.flights++;const v=r.v[0]*s.side;p.vx=q.s[0]*v;p.vz=q.s[1]*v;p.vy=r.v[1];Object.assign(p,{ground:false,grace:0,fling:true,ropeFling:true});}
    // Come down on the cable, he is still out of reach of the move he lands in (it would throw him off at once: the cable snaps with his moves, and a flight lasts as long as from one to the next).
    const over=()=>{const {n,s}=f.q;where();return f.y<f.mid+1.2&&f.y>f.low-2&&oneTendon.over(f.lies,f.u)!==null;},lull=dt=>{const g=f;f=rest.f;const on=over();f=g;if((rest.t+=dt)>2.5||!on||base.climb.active||L.gone(rest.f)||!L.moves||!L.moves()){rest=null;return false;}L.calm();return true;},over_=()=>{rest=!base.climb.active&&!L.gone(f)&&over()?{f,t:0}:null;f=X.flight=null;};
    const ends=()=>L.gone(f)||base.climb.active||p.ground&&f.t>.12||f.t>12||base.chute&&base.chute.open;
    function fly(dt){
      f.t+=dt;clock+=dt;const {n,s}=f.q,u0=f.u,y0=f.y,w0=f.w;where();if(hypot(f.u-u0,f.y-y0,f.w-w0)>4){f=X.flight=null;return;}f.highest=max(f.highest,f.y+.9);
      const k=typeof game!=='undefined'&&game&&game.keys,steers=!!k&&['KeyW','KeyA','KeyS','KeyD'].some(c=>k.has(c)),vs=oneTendon.keeps(f,p.vx*s[0]+p.vz*s[1],steers,dt),own=p.vx*n[0]+p.vz*n[1]-f.vw;
      // Coming down he may steer away from the wall: then he flies as anybody. Under the cable it is over.
      if(p.vy<0&&(f.t>.3&&own>.02&&f.land===null/* (over the cable it is that which pushes him) */&&f.keys++>6||f.y<f.low-1.6/* (it gives under him, by .95 m and as it swings) */)){over_();return;}if(!(own>.02))f.keys=0;
      f.land=oneTendon.lands(f,p.vy);if(f.land!==null)p.vy=max(p.vy,-sqrt(900+80*max(0,f.y-f.low)));/* (30 m/s as he touches it: faster, he would be through it between two pictures) */
      // (Past the cable itself first, before it.)
      if(!f.stood&&p.vy>0&&f.y<f.mid+.55){f.vw=max(0,min(6,(f.hold-f.w)/.05));}else p.vy=oneTendon.guide(f,f.y,p.vy,h=>f.land!==null&&h<f.mid+.8?-1e9/* (the cable itself: he comes down on it) */:skin(f.u+(p.vy>8?vs*(h-f.y)/p.vy:0),h),dt,f.land);
      p.vx=s[0]*vs+n[0]*f.vw;p.vz=s[1]*vs+n[1]*f.vw;
    }
    return Object.assign(Object.create(base),{
      body(dt){const r=base.body(dt);for(const [m,e] of mine){const t=m.M.any.flies;if(t&&had.get(m)!==t){had.set(m,t);if(!base.climb.active&&!p.ground)begin(e,t);}}if(f&&ends())over_();return r;},
      drag(dt){if(f){L.calm();rest=null;fly(dt);if(f)return;}if(rest&&lull(dt))return;if(base.drag)base.drag(dt);}});
  };
  return X;
}
if(typeof module!=='undefined')module.exports={oneTendon,oneTendons,oneFlight};
