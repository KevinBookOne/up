'use strict';
// A TIGHT ROPE AND WHO HANGS ON IT: one piece for every rope that is stretched between two places (the slide rope: slide-rope.js; the harpoon's: harpoon.js, from which the rope itself and much of the riding comes).
// tautRules: the rope and his way along it (pure, Node-tested: rope-ride-tests.js). ropeRide(host): the climber on it, in a level: takes hold, slides, brakes, goes hand over hand, lets go, comes ashore. How that looks: picks, hands, arms and your eyes: rope-hang.js, legs, trunk, sparks: rope-legs.js.
const tautRules=(()=>{
  const {sin,cos,abs,min,max,hypot,sqrt,exp,sign}=Math,G=20.5;
  const mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),lerp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
  // ---------- the rope ----------
  // From A to B (own metres of whoever made it). D: how far that is, L: how long it is with somebody on it, V: how much higher B is. more: so much longer than the way it is (m).
  // w: how far it hangs out of the straight line at c0 (0..1 along it), wv: how fast that changes; k: 0: it hangs in a bow .. 1: somebody hangs on it at c0: two straight pieces.
  function rope(A,B,more){const D=far(A,B);return {A,B,D,V:B[1]-A[1],L:D+(more===undefined?D*.012+.09:more),w:[0,-.2,0],wv:[0,0,0],c0:.5,k:0,sag:.009*D+.03};}
  // How far it hangs down under somebody at c: he is always on the ellipse round A and B that a rope of that length allows.
  function bend(r,c){const {D,V,L}=r,p=(L+(2*c-1)*D*D/L)/2,q=V/L,a=1-q*q,b=2*(p*q-c*V),e=c*c*D*D-p*p;return max(0,(-b+sqrt(max(0,b*b-4*a*e)))/(2*a));}
  const line=(r,c)=>lerp(r.A,r.B,c),under=(r,c)=>{const p=line(r,c);p[1]-=bend(r,c);return p;};
  // Where the rope is at u, as it is drawn.
  const shape=(r,u)=>{const t=u<r.c0?u/max(1e-4,r.c0):(1-u)/max(1e-4,1-r.c0),m=mix(4*u*(1-u),t,r.k);const p=plus(line(r,u),r.w,m);if(r.dip)p[1]-=r.dip*exp(-abs(u-r.c0)*r.D/.9)*min(1,u*r.D*2.5)*min(1,(1-u)*r.D*2.5);return p;};// (dip: under the iron it gives, sharply; its ends stay where they are)
  // Which way he goes on there: unit, from A to B; long: metres for one of c.
  const T={t:[1,0,0],long:1};function tangent(r,c){const e=.004,a=under(r,max(0,c-e)),b=under(r,min(1,c+e)),d=plus(b,a,-1),l=hypot(...d)||1e-6;T.t=[d[0]/l,d[1]/l,d[2]/l];T.long=l/(min(1,c+e)-max(0,c-e));return T;}
  const DIP=.15;
  // It swings, stretched like a string. i: {at: c of who hangs on it, or null, pull: what tugs at all that hangs on him (m/s2)}.
  function sway(r,dt,i){
    const on=i.at!==null&&i.at!==undefined;r.dip=(r.dip||0)+((on?DIP:0)-(r.dip||0))*(1-exp(-dt*(on?9:14)));r.k+=((on?1:0)-r.k)*(1-exp(-dt*(on?14:5)));if(on)r.c0=i.at;else if(r.k<.06)r.c0+=(.5-r.c0)*(1-exp(-dt*2.5));
    const down=on?bend(r,i.at):r.sag,K=on?95:190,C=on?10:4.2,most=on?1.2:.12*r.D+.2;for(let k=0;k<3;k++){const to=k===1?-down:0;r.wv[k]+=((to-r.w[k])*K-r.wv[k]*C+i.pull[k]*(on?.55:.8))*dt;r.w[k]+=r.wv[k]*dt;const o=r.w[k]-to;if(abs(o)>most){r.w[k]=to+sign(o)*most;r.wv[k]*=.5;}}
  }
  // ---------- who hangs on it ----------
  // THICK: half of it (m). REACH: so far from there one still gets a pick over it; HAND: the rope is so far over one's feet; from START of its beginning to END before its end (m). HAUL: hand over hand (m/s), STEEP: so much of it is lost up a rope that goes straight up. Down a rope one slides: RUB: how the iron rubs, AIR: and the air (1/m; TUCK: so much of that with one's legs drawn up), FAST: never faster (m/s); GRIPS: hands shut (m/s2), BRAKES: the second pick pressed across it.
  // glides: over it lies one smooth pick: one slides as soon as it goes down, no key wanted; else one hangs on it by both hands, and stays where one is.
  // Energy a second: COST: hand over hand on a level rope, UPHILL times as much more up; TUGS: while he moves: one hand alone must hold you; REST: hanging still by both hands, it comes back. WEARY: so much of it before tired hands go on.
  const KIND={
    harpoon:{THICK:.0225,REACH:1.7,HAND:2.02,START:.50,END:.34,HAUL:2.4,STEEP:.60,RUB:.10,AIR:.016,TUCK:1,FAST:15,GRIPS:12,BRAKES:19,COST:2.5,UPHILL:1.5,TUGS:26,REST:11,WEARY:14,glides:false},
    slide:{THICK:.032,REACH:2.15,HAND:2.12,START:.42,END:1.2,HAUL:2.2,STEEP:.60,RUB:.045,AIR:.0135,TUCK:.72,FAST:16.5,GRIPS:12,BRAKES:16,COST:2.5,UPHILL:1.5,TUGS:20,REST:11,WEARY:14,glides:true},
  };
  // So far before you the iron lies on the rope (m): both hands on one pick, or one hand under its hook: as one takes hold, as one slides, as one brakes.
  const HOME={both:{first:.49,main:.55,brake:.68},one:{first:.62,main:.97,brake:1.02}};
  const hangs=(c,v=0)=>({c,v,still:0,slides:false,hauls:false,weary:false,held:false});
  const from=(r,N)=>N.START/r.D,till=(r,N)=>1-N.END/r.D;
  // One step of his way along it. i: {want: -1, 0, 1: which way he means to go (1: to B), brake: 0..1, tuck, pull, blow: [x,y,z]: his moves, tug: 0..1: how much he moves just now, one: only one hand can hold, energy}. -> what it costs (energy, less than 0: it comes back).
  function along(h,r,dt,i,N){
    const {t,long}=tangent(r,h.c),up=t[1],push=-G*up+dot(i.pull,t)*.45+(i.blow?dot(i.blow,t)*9:0),rub=RUBS(h,up,i,N);let w=i.want,cost=0;
    if(i.energy<=0)h.weary=true;else if(i.energy>N.WEARY)h.weary=false;
    // (Gliding: no key: on, as the rope goes down. Hauled up hand over hand, one stays there; so also at the end of a brake, as long as that is held.)
    const brake=max(i.brake||0,N.glides&&w*h.v<-.05?1:0);let free=false;
    if(N.glides){if(w&&w*push<0&&(i.one||h.weary)&&h.v*w<.05)w=0;/* (up it one needs both hands, and strength) */if(h.held&&(w&&w*push>0||brake===0&&!w&&!h.haul))h.held=false;if(!w&&!brake&&!h.held&&(abs(h.v)>.05||abs(push)>rub+.4)){w=h.v?sign(h.v):sign(push);free=true;}if(brake)w=0;}
    const goes=w*h.v;h.hauls=false;h.slides=abs(h.v)>N.HAUL*1.25;const haul=i.one||h.weary||free?0:N.HAUL*(1-N.STEEP*max(0,w*up))*(1-.6*(i.tug||0));
    if(!w){const s=(N.glides?max(brake*N.BRAKES,h.held?N.GRIPS:0):N.GRIPS)*dt;if(N.glides&&brake<1&&!h.held)h.v+=push*dt*(1-brake);h.v=abs(h.v)<=s?0:h.v-sign(h.v)*s;if(N.glides&&h.v===0&&brake)h.held=true;}
    else if(goes<-.05)h.v+=w*N.BRAKES*dt;
    else{const f=w*push-rub,g=goes+f*dt;if(g>haul)h.v=w*(goes>haul?g:max(haul,g));else if(haul>0){const u=goes+(haul-goes)*(1-exp(-dt*9));h.v=w*max(g,u);h.hauls=u>=g;}else h.v=w*(free?g:max(0,goes-N.GRIPS*dt));}
    if(N.glides){h.haul=h.hauls&&w*push<0||h.haul&&!h.slides&&!(w&&w*push>0);if(h.haul&&!i.want&&!brake){h.held=true;h.v=0;}}
    h.v=max(-N.FAST,min(N.FAST,h.v));
    if(h.hauls)cost=N.COST*(1+N.UPHILL*max(0,w*up))+N.TUGS*(i.tug||0);
    h.still=abs(h.v)<1e-6?h.still+dt:0;if(h.still>.45&&!i.one)cost=-N.REST;
    const a=from(r,N),b=till(r,N);let c=h.c+h.v*dt/long;h.end=c>=b?1:c<=a?-1:0;if(h.end){c=c>=b?b:a;h.hit=abs(h.v);if(h.v*h.end>0)h.v=0;}else h.hit=0;h.c=c;return cost*dt;
  }
  const RUBS=(h,up,i,N)=>N.RUB*G*sqrt(max(0,1-up*up))+N.AIR*(i.tuck?N.TUCK:1)*h.v*h.v;
  // The nearest place of a rope to P: {c, d: how far}.
  function nearest(r,P,N){const a=from(r,N),b=till(r,N);let best=null;for(let k=0;k<=48;k++){const c=mix(a,b,k/48),d=far(shape(r,c),P);if(!best||d<best.d)best={c,d};}for(let s=(b-a)/48;s*r.D>.02;s/=2)for(const c of [best.c-s,best.c+s]){const q=max(a,min(b,c)),d=far(shape(r,q),P);if(d<best.d)best={c:q,d};}return best;}
  // Where one looks at it: from eye along dir (unit), no farther than most: the place of the rope that lies nearest to the middle of the view: {c, off: rad, d: m} or null.
  function seen(r,eye,dir,N,most){const a=from(r,N),b=till(r,N),n=Math.ceil(r.D*2);let best=null;for(let k=0;k<=n;k++){const c=mix(a,b,k/n),q=plus(shape(r,c),eye,-1),d=hypot(...q);if(d>most)continue;const off=Math.acos(max(-1,min(1,dot(q,dir)/(d||1))));if(!best||off<best.off)best={c,off,d};}return best;}
  return {G,KIND,HOME,rope,bend,line,under,shape,tangent,sway,hangs,from,till,along,nearest,seen,mix,ease,dot,plus,cross,unit,far,lerp};
})();

// ==================== the climber on it, in a level ====================
// host: {level, N: one of tautRules.KIND, room(): the room under it (climb, arms, sticks), body(): the climber, all(): every rope one can take: [{id, rope, b: {world(P), own(P), away(v), into(v)}: its own metres and the world's, clips: [m along it ..]: iron bands on it}],
//   at(q), here(P): from the climber's place to that of his part and back, moves(): his moves {drag, blow, heave}, tug(): 0..1, keys(): held keys, say(sound, how loud, place, e), fx(): chips and dust, flies(): sparks (rope-legs.js, ropeFlies) or null, noise(place, loud), free(): are the hands free?, ledge(x, z): may one pull oneself up there (left out: anywhere), calm(): he does not move and is not about to, on(event, data)}
// -> S: {ride: null or r, shake, near: what E takes, ..}, reach(), hook(n, hand), leave(why), press(i), lift(i), step(dt), hold(dt), eyes(camera, dt).
function ropeRide(host){
  const R=tautRules,N=host.N,{hypot,min,max,abs,sin,cos,sqrt,exp,PI,random,sign,round}=Math,level=host.level,HIGH=1.8,HEMP=[.42,.33,.20];
  const S={ride:null,want:null,why:'',knock:null,near:null,shake:0,grabs:0,bumps:0,last:null,jolts:0,wide:0,added:0,tuck:0};let clock=0;
  const climb=()=>host.room().climb,hands=()=>climb().state.hands,P_=()=>host.body(),at=host.at,here=host.here,say=host.say,mv={x:0,z:0},fits=(x,y,z)=>!level.space.insideBody(x,y,z,HIGH,.28);
  const eye=()=>{const p=P_();return at({x:p.x,y:p.y+(p.eye||1.68),z:p.z});},view=()=>{const p=P_();return [-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)];};
  // ---------- to take hold ----------
  // The rope in reach: of one's hands (E), or where one looks at it (a strike).
  function reach(){
    const p=P_();if(S.ride||climb().state.mode==='mantle')return null;const P=at({x:p.x,y:p.y+N.HAND,z:p.z});let best=null;
    for(const q of host.all()){const O=q.b.own(P);let n=R.nearest(q.rope,O,N);const low=R.nearest(q.rope,[O[0],O[1]-1,O[2]],N);if(low.d<min(n.d,1.2))n=low;if(n.d<N.REACH&&(!best||n.d<best.d))best={q,c:n.c,d:n.d,at:here(q.b.world(R.shape(q.rope,n.c)))};}return best;
  }
  function looksAt(){const p=P_();if(S.ride||climb().state.mode==='mantle')return null;const E=eye(),V=view();let best=null;for(const q of host.all()){const n=R.seen(q.rope,q.b.own(E),q.b.into(V),N,2.5);if(n&&n.off<.16+.14/n.d&&(!best||n.off<best.off))best={q,c:n.c,d:n.d,off:n.off};}
    if(best&&level.rayDistance){const r=level.rayDistance({origin:new THREE.Vector3(p.x,p.y+1.68,p.z),direction:new THREE.Vector3(...V)});if(r<best.d-.25)return null;}return best;}
  // The pick goes up and comes down over the rope: hand: which one; now: at once (one flies past).
  function hook(n,hand,now){
    const s=climb().state,p=P_();if(!host.free())return false;let i=hand===undefined?1:hand;if(hand===undefined&&hands()[1].st!=='free'&&hands()[0].st==='free')i=0;
    if(climb().active)climb().fling({x:0,y:0,z:0});const h=hands()[i];climbRules.rest(h,0);h.st='wind';h.t=.3;h.hit=-1;h.down=true;S.want={q:n.q,c:n.c,i,air:!p.ground,t:now||!p.ground?.045:.26/* (so long the hands need to the rope) */,near:9};
    // (High over your head: you leap at it.)
    const P=here(n.q.b.world(R.shape(n.q.rope,n.c))),up=P.y-p.y-1.68;if(p.ground&&up>.75){const T=.26,d=[P.x-p.x,P.z-p.z];Object.assign(p,{vx:d[0]/T*.8,vz:d[1]/T*.8,vy:min(5.6,(up-.5)/T+.5*20.5*T),ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true});S.want.t=T+.06;S.want.near=1.12;}return true;
  }
  // The pick on its way up to the rope: where it will lie, for rope-hang.js: {P, fwd, main, bars, air, thick, u: 0..1} or null.
  function wanted(){
    const w=S.want,p=P_();if(!w)return null;const q=w.q,t=q.b.away(R.tangent(q.rope,w.c).t),f=t[0]*-sin(p.yaw)-t[2]*cos(p.yaw)<0?-1:1;w.all=w.all||max(.05,w.t);const one=taken(1-w.i),haul=byHooks(R.tangent(q.rope,w.c),f),bars=!one&&!haul;
    return {P:here(q.b.world(R.shape(q.rope,max(0,min(1,w.c+f*R.HOME[bars?'both':'one'].first/q.rope.D))))),fwd:t.map(v=>v*f),main:w.i,one,haul,bars,air:w.air,thick:N.THICK,u:1-max(0,w.t)/w.all};
  }
  const DOWN=.13;// (so steep that one slides)
  // Where along it your weight hangs: under the iron.
  const laden=(r,rope)=>r.hand[r.main].u!==undefined?max(.12/rope.D,min(1-.12/rope.D,r.hand[r.main].u)):max(R.from(rope,N),min(1-.12/rope.D,r.h.c+.8*r.face/rope.D));
  const mine=q=>host.all().includes(q),taken=i=>/^(gun|bomb|rope|wind)$/.test(hands()[i].st)/* (that hand does something else) */,byHooks=(T,f)=>!N.glides&&T.t[1]*f>-DOWN;/* (where one does not slide: hand over hand) */
  // While he moves, or is about to, nobody is set down by himself: on the boards he would throw you off, by the rope you are safe. (Space lets go all the same; and after 5 s one stands.)
  const calm=(r,dt)=>!host.calm||host.calm()||(r.waits=(r.waits||0)+dt)>5;
  function tries(dt){
    const w=S.want;if(!w)return;const p=P_(),h=hands()[w.i];if(h.st!=='wind'||!mine(w.q)||climb().active){S.want=null;if(h.st==='wind')climbRules.rest(h,.05);return;}w.t-=dt;if(w.t>0&&!(w.near<9&&w.t<.18&&R.nearest(w.q.rope,w.q.b.own(eye()),N).d<w.near))return;
    S.want=null;const n=R.nearest(w.q.rope,w.q.b.own(at({x:p.x,y:p.y+N.HAND,z:p.z})),N),far=R.nearest(w.q.rope,w.q.b.own(eye()),N),m=n.d<far.d?n:far;if(m.d>2.6){climbRules.rest(h,.12);return;}grab(w.q,m.c,w.i);
  }
  function grab(q,c,i){
    const p=P_(),v={x:p.vx,y:p.vy,z:p.vz},rope=q.rope,T=R.tangent(rope,c),d=q.b.away(T.t),v0=v.x*d[0]+v.y*d[1]*(p.ground?0:1)+v.z*d[2],f=abs(v0)>.6?sign(v0):sign(d[0]*-sin(p.yaw)-d[2]*cos(p.yaw))||1;
    S.ride={q,thick:N.THICK,low:N.HAND-2.12,one:taken(1-i),haul:byHooks(T,f),bars:!taken(1-i)&&!byHooks(T,f),h:R.hangs(c,max(-N.FAST,min(N.FAST,v0))),main:i,o:[0,0,0],ov:[v.x-d[0]*v0,0,v.z-d[2]*v0].map(a=>a*.6),t:0,air:p.ground?0:.3,face:f,at:at(p),body:at(p),gap:[0,0,0],gapv:[0,0,0],hand:[0,1].map(()=>({s:null,t:1,a:0,b:0,on:false})),swap:0,ledge:null,glow:-9,look:0,foot:0,blocked:0,since:0,up:0,slid:false,jolt:1,brake:0,beat:0,spit:0,fwd:[d[0]*f,d[1]*f,d[2]*f],c0:c,gone:0,press:false,sway:0,clip:null,wind:0,lean:0,tick:0};
    {const r=S.ride;r.line=k=>{const g=r.hand[r.main];return here(q.b.world(R.shape(rope,max(0,min(1,((g.s===null?r.h.c*rope.D:g.s)+r.face*k)/rope.D)))));};}/* (the rope, k metres before the iron: rope-hang.js) */
    rope.wv[1]+=min(0,v.y)*.4-(p.ground?0:.6);Object.assign(p,{fling:false,ropeFling:false,skid:false,sliding:false,boost:0,swung:false});S.grabs++;S.last=null;S.shake=max(S.shake,.5);
    const h=hands()[i];climbRules.rest(h,0);Object.assign(h,{st:'stuck',deep:true,hooked:true,tile:-1,lean:false});S.ride.hand[i].on=true;say('hook',1);if(host.on)host.on('grab',{q,c});return true;
  }
  // ---------- to let go ----------
  // All your speed is yours; with a hop for Space. why: 'jump', 'slip', 'stand', 'hit' (against its post), 'pick' (a pick is in the wall), 'ledge', 'put'.
  function leave(why){
    const r=S.ride,p=P_();S.want=null;if(!r)return;S.ride=null;S.why=why;climb().state.ledge=null;for(const h of hands())if(h.hooked){if(h.st==='stuck')climbRules.rest(h,why==='jump'?0:.05);h.hooked=false;}
    if(why!=='pick'&&!r.free)lower();S.last=null;if(host.on)host.on('leave',{why,v:r.h.v});if(why==='pick'||why==='ledge'||why==='put')return;
    const t=r.q.b.away(R.tangent(r.q.rope,r.h.c).t),v=r.h.v;
    if(why==='stand'){Object.assign(p,{vx:t[0]*v+r.ov[0]*.3,vy:0,vz:t[2]*v+r.ov[2]*.3,ground:true,grace:.1});if(hypot(p.vx,p.vz)>5)p.skid=true;if(abs(v)>1.5)say('land',min(1,abs(v)/8));return;}
    if(why==='hit'){const k=min(2.4,.9+r.was*.09)*-sign(r.dir);Object.assign(p,{vx:t[0]*k,vy:min(2.6,r.was*.16),vz:t[2]*k,ground:false,fling:true,ropeFling:true,jumpWait:0,grace:0});return;}
    Object.assign(p,{vx:t[0]*v+r.ov[0]*.6,vy:t[1]*v+(why==='jump'?2.5:0),vz:t[2]*v+r.ov[2]*.6,ground:false,fling:true,ropeFling:true,jumpWait:0,grace:0,swung:level.ride?{y:p.y}:false});if(why==='jump')p.leapt=true;say('letgo',.6);
  }
  // (Your arms were over your head: they come up again from below, not right through the view.)
  function lower(){const a=host.room().arms;if(a&&a.arms)for(const q of a.arms){q.hang.x=q.hang.v=0;q.pose.forEach((c,j)=>{c.x=[.31,-.95,-.44,-.75,.45,.12][j];c.v=0;});}}
  // ---------- where the body is ----------
  // Where your feet would be under c: {x,y,z, floor} or null: no room there.
  function place(r,c,O){
    const K=level.space,p=P_(),q=r.q.rope,P=here(r.q.b.world(R.plus(R.line(q,c),q.w))),x=P.x+O[0],z=P.z+O[2],y=P.y-N.HAND+(1.5-sqrt(max(.1,2.25-O[0]*O[0]-O[2]*O[2])));
    const f=K.floorAt(x,z,y+.75);if(f>y&&f<y+1.3&&fits(x,f,z))return {x,y:f,z,floor:true,up:f-y};if(fits(x,y,z))return {x,y,z,floor:false,up:0};
    K.slideCircle(p.x,p.z,x,z,y,HIGH,mv);if(hypot(mv.x-x,mv.z-z)<.7&&fits(mv.x,y,mv.z))return {x:mv.x,y,z:mv.z,floor:false,up:0};return null;
  }
  // A brink or a corner in your way: a little farther on, is there room again, and nothing between but what you swing your legs round? {c, P} or null.
  function past(r,c,w){
    const K=level.space,p=P_(),D=r.q.rope.D;for(let d=.2;d<1.75;d+=.15){const q=c+sign(w)*d/D;if(q<N.START/D||q>1-N.END/D)return null;const P=place(r,q,[0,0,0]);if(!P)continue;if(N.glides&&min(c*D-N.START,D-N.END-c*D)<.35)return {c:q,P};/* (you hang behind its post: round it, as the body comes after: gap) */
      for(let u=.1;u<1;u+=.15)if(K.insideBody(R.mix(p.x,P.x,u),R.mix(p.y,P.y,u)+1.45,R.mix(p.z,P.z,u),.35,.14))return null;return {c:q,P};}return null;
  }
  // ---------- each step on it ----------
  function hold(dt){
    const r=S.ride,p=P_(),p0=[p.x,p.y,p.z],rope=r.q.rope,b=r.q.b,h=r.h,k=host.keys(),s=climb().state,m=host.moves(),pull=b.into(m.drag),tug=host.tug();r.t+=dt;if(r.off){steps(r,rope,dt);return;}
    r.pull=m.drag;const T=R.tangent(rope,h.c),d=b.away(T.t),ahead=-sin(p.yaw)*d[0]-cos(p.yaw)*d[2];
    // (Fast, the hook goes before you, wherever you look; slow, it goes where you look.)
    if(N.glides&&abs(h.v)>2.2)r.face=sign(h.v);else if(abs(ahead)>.12)r.face=sign(ahead);
    // (The hook's own hand has been taken for something else, the handgun: the other pick holds you, if it lies over the rope, too.)
    for(const h of hands())if(h.hooked&&h.st!=='stuck')h.hooked=false;if(!hands()[r.main].hooked){if(!hands()[1-r.main].hooked){leave('slip');return;}r.main=1-r.main;}
    const on=[0,1].map(i=>hands()[i].hooked),other=1-r.main,can=on[other]||hands()[other].st==='free',W=k.has('KeyW')||k.has('ArrowUp'),B=k.has('KeyS')||k.has('ArrowDown'),v0=h.v,c0=h.c,t0=[...T.t];
    const look=abs(ahead)>.12?sign(ahead):r.face,want=N.glides?(W&&!B?look:0):(W-B)*r.face,brake=N.glides?(B||r.press?(can?1:.35):0):0;
    S.tuck+=((N.glides&&W&&h.slides&&want*h.v>0?1:0)-S.tuck)*(1-exp(-dt*7));
    const cost=R.along(h,rope,dt,{want:r.t>.12?want:0,brake,tuck:S.tuck>.5,pull,blow:b.into(m.blow),tug,one:!can,energy:s.stam},N);
    r.alone=N.glides&&!can&&!!want&&h.v===0;r.gone=max(r.gone,abs(h.c-r.c0)*rope.D);const two=on[0]&&on[1];if(cost>0&&r.blocked<=0){const u=min(s.stam,cost);s.stam-=u;s.used+=u;}else if(cost<0&&two)s.stam=min(climbRules.FULL,s.stam-cost);
    if(h.weary&&h.hauls&&tug>.5){leave('slip');return;}
    // Your body swings under it: his moves, each change of your own speed, and your own weight (A, D).
    const t1=R.tangent(rope,h.c).t,dv=b.away([0,1,2].map(i=>t1[i]*h.v-t0[i]*v0)),D=[m.drag[0]+m.blow[0]*13,0,m.drag[2]+m.blow[2]*13],side=(k.has('KeyD')?1:0)-(k.has('KeyA')?1:0),A=N.glides?side*4.6:0,cy=cos(p.yaw),sy=sin(p.yaw);
    for(const i of [0,2]){r.ov[i]+=-dv[i]*.85+(D[i]*.8+A*(i?-sy:cy)-13.5*r.o[i]-(N.glides?1.7:2.1)*r.ov[i])*dt;r.o[i]+=r.ov[i]*dt;}{const l=hypot(r.o[0],r.o[2]);if(l>.62)for(const i of [0,2]){r.o[i]*=.62/l;r.ov[i]*=.5;}}{const a=r.o[0]*r.fwd[0]+r.o[2]*r.fwd[2],q=max(-.26,min(.30,a))-a;/* (along the rope only as far as your arms reach) */if(q)for(const i of [0,2]){r.o[i]+=r.fwd[i]*q;r.ov[i]*=.6;}}
    R.sway(rope,dt,{at:laden(r,rope),pull:pull.map((v,i)=>i===1?v+m.heave*9:v)});
    // As the slide begins your weight goes into the hook with a jerk; the brake throws you forward.
    if(h.slides&&!r.slid){r.slid=true;r.jolt=1;S.shake=max(S.shake,.55);say('jerk',.7);for(const i of [0,2])r.ov[i]-=t1[i]*sign(h.v)*.8;}else if(abs(h.v)<1)r.slid=false;
    r.jolt*=exp(-dt*5);{const q=N.glides?(brake?(abs(h.v)>.8?1:.5):h.held?.5:0):abs(h.v)>1.2&&want*h.v<=0?(want?1:.55):0;r.brake+=(q-r.brake)*(1-exp(-dt*(q>r.brake?14:9)));if(q>.9&&!r.pressed&&h.slides)say('press',.8);r.pressed=q>.9;}
    // Is there room for you?
    let P=place(r,h.c,r.o);if(!P){P=place(r,h.c,[0,0,0]);if(P){r.o=[0,0,0];r.ov=[0,0,0];}}
    if(!P){const hit=abs(h.v);h.c=c0;h.v=0;if(hit>1.2)bump(hit);r.blocked=.8;P=place(r,c0,[r.o[0]*.8,0,r.o[2]*.8])||{x:p.x,y:p.y,z:p.z,floor:false,up:r.up};r.o=r.o.map(v=>v*.8);r.ov=r.ov.map(v=>-v*.3);const way=want||(N.glides&&!brake&&!h.held?(T.t[1]>0?-1:1):0);/* (who glides wants on without a key) */if(way&&(N.glides||r.t>.3)&&r.since>(N.glides?.06:.35)){const q=past(r,c0,way);if(q){r.since=0;h.c=q.c;P=q.P;r.blocked=0;say('hand',.4);}}}
    else if(h.hit>1.2){bump(h.hit);if(N.glides&&h.hit>5){r.was=h.hit;r.dir=v0;s.stam=max(0,s.stam-min(45,(h.hit-4)*4));S.shake=1.6;S.knock={k:min(1,h.hit/13),t:0,side:random()<.5?-1:1};if(host.on)host.on('hit',{v:h.hit,end:h.end,q:r.q});leave('hit');return;}}
    r.blocked=max(0,r.blocked-dt);h.hit=0;r.since+=dt;/* (ground under your feet: you draw them up, not at once) */r.up+=(P.up-r.up)*(1-exp(-dt*11));
    // The place under the rope may leap (round a brink, off a wall, as you take hold): your body never does: gap: how far it is still behind; it comes after like a weight.
    {const X=[P.x,P.y-P.up+r.up,P.z],l=here(r.at),L=[l.x-X[0],l.y-X[1],l.z-X[2]],v=r.gapv;if(hypot(...L)>(abs(h.v)+hypot(r.ov[0],r.ov[2])+2.5)*dt*1.4+.015)for(const i of [0,1,2])r.gap[i]+=L[i];
      const K=level.space,was=here(r.body),B=hypot(p0[0]-was.x,p0[1]-was.y,p0[2]-was.z)>.02?{x:p0[0],y:p0[1],z:p0[2]}:was/* (the rock has pushed him somewhere else meanwhile) */,G=[B.x-X[0],B.y-X[1],B.z-X[2]],g=r.gap,far=hypot(...G),fit=q=>fits(X[0]+q[0],X[1]+q[1],X[2]+q[2]),deck=(q,y)=>K.floorAt(X[0]+q[0],X[2]+q[2],y),free=q=>fit(q)&&deck(q,X[1]+q[1]+.9)<X[1]+q[1]+.03;for(const i of [0,1,2]){const k=13,a=g[i],q=(v[i]+k*a)*dt,e=exp(-k*dt);g[i]=(a+q)*e;v[i]=(v[i]-k*q)*e;}
      // Not through an edge between here and there: first aside and then down, or first up and then aside, or along the rock, round its nose. Never down through a floor.
      if(far>.04&&!free(g)){
        const set=q=>{for(const i of [0,1,2])if(g[i]!==q[i]){g[i]=q[i];v[i]=0;}},step=3*dt,y=max(B.y,min(B.y+step,deck(g,B.y+.9)))-X[1],a=[g[0],y,g[2]],h=[g[0],B.y+step-X[1],g[2]],c=[G[0],g[1],G[2]];
        if(fit(a))set(a);else if(far<1.5&&fit(h))set(h);else if(free(c))set(c);else if(far<1.5){let to=null,most=-.4;const l=hypot(G[0],G[2])||1;
          // (A thin lip only: over it. p.slim, below: cave.js, settle(): for this one step nobody pushes him back.)
          if(l>.05&&[.12,.2,.3].some(e=>e<l&&fit([G[0]-G[0]/l*e,G[1],G[2]-G[2]/l*e])))to=[G[0]-G[0]/l*step,G[1],G[2]-G[2]/l*step];else
          // (Where he touches the rock already no small step is free: so he looks a little farther, and goes there step by step.)
          for(const e of [step,.08,.16,.26]){if(e<step)continue;for(let k=0;k<16;k++){const x=cos(k*PI/8),z=sin(k*PI/8),u=-(x*G[0]+z*G[2])/l;if(u>most&&fit([G[0]+x*e,G[1],G[2]+z*e])){most=u;to=[G[0]+x*step,G[1],G[2]+z*step];}}if(to)break;}set(to||G);}
      }
      // And whatever happens: never faster than the rope and a quick swing of the body.
      {const d=[0,1,2].map(i=>g[i]-G[i]),l=hypot(...d),M=(abs(h.v)+hypot(r.ov[0],r.ov[2])+9)*dt;if(l>M){for(const i of [0,1,2])g[i]=G[i]+d[i]/l*M;}if(far>.04)p.slim=.1;}
      r.at=at({x:X[0],y:X[1],z:X[2]});p.x=X[0]+r.gap[0];p.y=X[1]+r.gap[1];p.z=X[2]+r.gap[2];r.body=at(p);}
    r.roof=here(b.world(R.shape(rope,h.c))).y-p.y-(p.eye||1.68);/* (so far over your eyes the rope runs) */
    p.vx=p.vy=p.vz=0;p.ground=false;if(P.floor&&brake&&N.glides){const q=9*dt;h.v=abs(h.v)<=q?0:h.v-sign(h.v)*q;}/* (boards under your feet: they brake, too) */if(P.floor)r.foot+=dt;else{r.foot=0;r.air+=dt;}
    // (Ground under your feet: as long as you mean to go on, or are fast, they run over it; at the end, or if you stop, you stand.)
    const came=r.gone>1||want*h.end>0;if(P.floor&&came&&r.air>.35&&r.t>.4&&(h.end>0||(N.glides?brake>0||abs(h.v)<2:!want)&&abs(h.v)<4.5&&r.foot>.12)&&hypot(...r.gap)<.12&&abs(p.y-P.y)<.12&&firm(P)&&calm(r,dt)){p.y=P.y;leave('stand');return;}
    // You hang still, and the boards are just under your feet: down onto them.
    if(N.glides&&came&&!want&&abs(h.v)<.7&&r.t>.8&&!P.floor){const f=level.space.floorAt(p.x,p.z,p.y,.2);if(f>p.y-1.05&&firm({x:p.x,y:f,z:p.z})&&(r.near_=(r.near_||0)+dt)>.10&&calm(r,dt)){r.off={a:at(p),b:at({x:p.x,y:f,z:p.z}),t:0,T:.13+.17*(p.y-f),up:0,lift:0};return;}}else r.near_=0;
    // At either end: is there ground to step down to, beside you?
    r.stop=(h.end||want&&r.blocked>.6)&&abs(h.v)<.8?(r.stop||0)+dt:0;if(came&&r.stop>(h.end?.14:.6)&&r.t>.6&&r.air>.35){const q=calm(r,dt)&&ashore();if(q){stepTo(r,q);return;}}
    grips(r,rope,dt,want,brake);bits(r,rope,dt);
    if((r.look-=dt)<=0){r.look=.1;r.ledge=abs(h.v)<3?brim():null;if(r.ledge)r.glow=r.t;}s.ledge=r.ledge;
  }
  function bump(v){const p=P_();S.bumps++;S.shake=max(S.shake,min(1.3,v*.14));say('bump',min(1,v/9));if(v>7&&!N.glides){const s=climb().state;s.stam=max(0,s.stam-min(30,(v-7)*5));}if(v>4&&host.noise)host.noise(at(p),.5);const f=host.fx();if(f)f.dust({x:p.x,y:p.y+.5,z:p.z},{x:0,z:0},5);}
  // From the rope's end down to the ground beside it, or up to it: a swing of the legs first, then over; the rope is let go on the way.
  function steps(r,rope,dt){
    const p=P_(),o=r.off,a=here(o.a),q=here(o.b);o.t=min(1,o.t+dt/o.T);const u=o.t,e=o.climb?R.ease(.60,1,u):R.ease(o.up>.05?.22:0,1,u),h=o.climb||o.up>.05?R.ease(0,.62,u):u*u;p.x=R.mix(a.x,q.x,e);p.z=R.mix(a.z,q.z,e);p.y=R.mix(a.y,q.y,h)+(o.climb?0:max(o.up>.05?.12:0,o.lift||0)*sin(PI*e));p.vx=p.vy=p.vz=0;p.ground=false;
    R.sway(rope,dt,{at:o.t<.12?laden(r,rope):null,pull:[0,0,0]});if(o.t<.12)grips(r,rope,dt,0,0);else if(!r.free){r.free=true;for(const h of hands())if(h.hooked){climbRules.rest(h,.05);h.hooked=false;}lower();say('letgo',.5);}climb().state.ledge=null;if(o.t>=1){r.h.v=0;leave('stand');p.x=q.x;p.y=q.y;p.z=q.z;p.vx=p.vz=0;}
  }
  const brim=()=>{const p=P_();return climb().ledge(2.7,(x,z)=>-sin(p.yaw)*(x-p.x)-cos(p.yaw)*(z-p.z)>0&&(!host.ledge||host.ledge(x,z)));},stepTo=(r,q)=>{const p=P_();r.off={a:at(p),b:at(q),t:0,T:.26+hypot(q.x-p.x,q.z-p.z)/5,up:max(0,q.y-p.y),lift:q.lift};};
  // Space while a ledge glows: onto it, by a step or a pull up; if it is out of reach by now, he stays on the rope: a ledge that was promised is never a fall.
  function onto(){const r=S.ride,p=P_(),q=ashore(),e=q?null:brim();r.h.v=0;if(q)stepTo(r,q);else if(e){stepTo(r,e);r.off.climb=true;/* (climb.js, ledge(): straight up, then over: that way is free) */r.off.T=.18+(e.y-p.y)/3.4+hypot(e.x-p.x,e.z-p.z)/3;}else r.ledge=null;}
  // ---------- the picks on it ----------
  // Of each hand: s: where on the rope (m), P: that place, up: so far off it. (How that looks: rope-hang.js.)
  // Down it both hands hold one pick that lies across it (bars); up it and along it one goes hand over hand, by the hooks of both (haul): the one behind goes ahead of the other; the other hand taken (one): by the one hook. So far before you the iron lies: R.HOME.
  const BACK=.56,FRONT=.96;
  function grips(r,rope,dt,want,brake){
    const D=rope.D,h0=r.h,s=h0.c*D,f=r.face,slide=h0.slides,T=R.tangent(rope,h0.c),d=r.q.b.away(T.t),l=hypot(d[0],d[2])||1,fx=d[0]/l*f,fz=d[2]/l*f,up=want*T.t[1],one=r.one=taken(1-r.main),haul=r.haul=!slide&&!one&&(N.glides?!!(h0.hauls&&up>0||h0.haul||want&&abs(h0.v)<.3&&up>0):up>.02||byHooks(T,f)),O=R.HOME[one?'one':'both'];r.bars=!one&&!haul;r.swap-=dt;r.beat+=dt*(3+abs(h0.v)*.9);
    {const k=1-exp(-dt*9);r.fwd=r.fwd.map((v,i)=>v+(d[i]*f-v)*k);}r.lean=max(r.brake,(r.lean||0)*(1-dt*1.6));const home=R.mix(R.mix(O.first,O.main,R.ease(0,.6,r.t)),O.brake,r.lean);
    for(const i of [r.main,1-r.main]){
      const h=hands()[i],g=r.hand[i],main=i===r.main;
      if(h.st==='free'&&h.cool<=1e-9&&!h.down&&!h.want){climbRules.rest(h,0);h.st='stuck';h.deep=true;h.hooked=true;h.tile=-1;h.lean=false;g.s=null;g.on=true;if(!main&&r.t>.3)say('hand',.4);}
      if(!h.hooked){g.on=false;continue;}if(h.st!=='stuck'){h.hooked=g.on=false;continue;}
      const to=haul?i?.90:.62:home;if(g.s===null)g.s=s+f*to;else if(!haul&&g.t>=1)g.s+=(s+f*to-g.s)*min(1,dt*7)+h0.v*dt*(1-min(1,dt*7));
      const rel=(g.s-s)*f;if(haul&&g.t>=1&&r.swap<=0&&(rel<BACK-.06&&h0.v*f>0||rel>FRONT+.03&&h0.v*f<0||rel<.30||rel>1.22)){g.a=g.s;g.b=rel>.75?BACK+.02:FRONT;g.t=0;r.swap=.16;say('hand',.32,null,{pitch:.94+random()*.12});}
      if(g.t<1){g.t=min(1,g.t+dt/.26);g.s=R.mix(g.a,s+f*g.b,R.ease(0,1,g.t));if(g.t>=1){S.shake=max(S.shake,.10);r.jolt=max(r.jolt,.25);}}
      const u=max(.0,min(1-.10/D,g.s/D)),P=here(r.q.b.world(R.shape(rope,u))),m=i?1:-1,nx=-fz*m*.92-fx*.35,nz=fx*m*.92-fz*.35;g.up=g.t<1?sin(PI*g.t)*.13:0;g.P=P;g.u=u;
      // (The hand that does not hold you a little lower: so it is the one that draws the revolver: climb.js, draws.)
      h.at={x:P.x-nx*.06,y:main?P.y+.035+g.up:min(P.y,r.hand[r.main].P.y)-.05,z:P.z-nz*.06};h.n={x:nx,z:nz};h.ny=0;
    }
  }
  // Iron over old hemp with wire in it: fibres, sparks that fly back past you; over an iron band a knock; and the dust in the air, that stands while you go: so one sees how fast.
  function bits(r,rope,dt){
    const f=host.fx(),F=host.flies&&host.flies(),h=r.h,v=abs(h.v),g=r.hand[r.main],dir=(sign(h.v)||1)*r.face,to=r.fwd.map(q=>q*dir),back={x:-to[0],z:-to[2]},rush=k=>to.map(q=>q*v*k);if(!N.glides&&!h.slides||!g.P)return;
    const s=g.u*rope.D,last=r.clip;r.clip=s;if(last!==null&&r.q.clips&&v>.6)for(const c of r.q.clips)if((c-last)*(c-s)<=0&&abs(s-last)<2){S.jolts++;r.jolt=max(r.jolt,.35+.5*min(1,v/12));S.shake=max(S.shake,.25+.35*min(1,v/12));say('band',.35+.65*min(1,v/12),at(g.P));if(F&&v>3)F.spark(g.P,rush(1),12,1.2);}
    if(v<2)return;const press=r.brake>.3?g:null;
    if(F){r.spit-=dt*(press?1:.22+.5*min(1,v/14));while(r.spit<=0){r.spit+=.016;F.spark(press&&press.P&&random()<.7?press.P:g.P,rush(1),press?6:2,press?1.35:.9);}
      r.mote=(r.mote||0)+dt*max(0,v-4)*2.6;while(r.mote>1){r.mote--;const p=P_(),a=6+random()*8,w=random()*6.283,o=1.1+random()*2.6,x=cos(w)*o,y=sin(w)*o*.8;F.mote({x:p.x+to[0]*a-to[2]*x,y:p.y+1.5+y+to[1]*a,z:p.z+to[2]*a+to[0]*x});}}
    if(f&&(r.fray=(r.fray||0)-dt)<=0){r.fray=press?.05:.13;f.chips(g.P,back,1,{size:.005,speed:1.0,life:.7,tint:HEMP});if(press&&random()<.3)f.dust(press.P||g.P,back,1,{size:.07,life:.7});}
  }
  // Is that no mere brink? And level, and as wide as one likes a place to stand?
  const firm=q=>{let n=0;if(level.space.insideBody(q.x,q.y,q.z,HIGH,.33))return false;for(const [a,b] of [[.24,0],[-.24,0],[0,.24],[0,-.24]])if(abs(level.space.floorAt(q.x+a,q.z+b,q.y,.3)-q.y)<.28)n++;return n>3;},level_=q=>{let n=0;for(let k=0;k<8;k++)if(abs(level.space.floorAt(q.x+cos(k*PI/4)*.45,q.z+sin(k*PI/4)*.45,q.y,.3)-q.y)<.2)n++;return n>4;};
  // The nearest place to stand, no higher than a big step, no lower than one jumps down: {x,y,z} or null.
  function ashore(){
    const K=level.space,p=P_(),fx=-sin(p.yaw),fz=-cos(p.yaw);for(const most of [.6,1.3])/* (rather up than down) */for(const e of [0,.35,.6,.85,1.1,1.35,1.6,1.85]){let best=null;for(let k=0;k<(e?16:1);k++){const a=k/16*6.2832,x=p.x+cos(a)*e,z=p.z+sin(a)*e,f=K.floorAt(x,z,p.y,1.3);if(f<p.y-most||!fits(x,f,z)||!firm({x,y:f,z})||!level_({x,y:f,z}))continue;
        for(const lift of [0,.3,.55]){let free=true;for(let u=.2;u<e&&free;u+=.2)free=fits(p.x+cos(a)*u,max(p.y,f)+lift*sin(PI*u/e),p.z+sin(a)*u);const s=abs(f-p.y)-.25*(cos(a)*fx+sin(a)*fz)+lift*.8;if(free){if(!best||s<best.s)best={s,x,y:f,z,lift};break;}}}if(best)return best;}
    return null;
  }
  // ---------- buttons ----------
  // The hand on the rope: a click lets go, as with a pick in the wall. The free hand: held: it brakes; but where rock is in reach it strikes there (true: the level's own hands do it).
  const stone=()=>{const a=climb().aim();return a.ok&&a.act==='stick';};
  function press(i){
    const r=S.ride,h=hands()[i];if(r.off)return 'eat';if(h.st==='gun'||h.st==='bomb'||h.st==='rope')return 'base';
    if(N.glides){if(i===r.main){leave('jump');return 'eat';}if(abs(r.h.v)<6&&stone()){if(h.hooked){climbRules.rest(h,0);h.hooked=false;}return 'base';}r.press=true;return 'eat';}
    if(!h.hooked)return 'base';if(!hands()[1-i].hooked||!stone())return 'eat';climbRules.rest(h,0);h.hooked=false;return 'base';
  }
  function lift(i){const r=S.ride;if(r&&r.press&&i!==r.main){r.press=false;return 'eat';}return 'base';}
  // ---------- each step, each picture ----------
  // (Put somewhere else, or thrown off: nothing is in your hands any more.)
  function lost(on){const r=S.ride,p=P_();if(!r)return;const q=at(p),l=S.last;if(!on||climb().active||l&&hypot(q[0]-l[0],q[1]-l[1],q[2]-l[2])>1.5){leave(climb().active?'pick':'put');S.last=null;return;}if(!mine(r.q))leave('slip');}
  let look=0;function step(dt){clock+=dt;S.shake*=exp(-dt*7);tries(dt);if((look-=dt)<=0){look=.05;S.near=reach();}if(!S.ride)S.tuck*=exp(-dt*6);}
  // Your eyes (rope-hang.js moves them with your weight): the view widens the faster you go; and what a blow does to you.
  function eyes(camera,dt){
    const r=S.ride,p=P_(),v=r?abs(r.h.v):0,k=min(1,v/16),s=r?0:S.shake,t=clock*49;
    // (You have struck its post: thrown back, down on one knee, and up again.)
    if(S.knock){const n=S.knock,q=n.t+=dt,a=R.ease(0,.11,q)*(1-R.ease(.30,1.15,q)),b=R.ease(0,.05,q)*exp(-q*5.5);camera.position.y-=.58*n.k*a;camera.rotation.x+=n.k*(.30*b-.16*a);camera.rotation.z+=n.side*n.k*(.16*a+.10*b);if(q>1.2||r)S.knock=null;}
    if(s>.01){camera.position.x+=sin(t)*s*.016;camera.position.y+=sin(t*1.31+1)*s*.024;camera.rotation.z+=sin(t*.9)*s*.010;}
    S.wide+=((r?12*k**1.4:0)-S.wide)*(1-exp(-dt*(r?3.2:2.4)));const f=abs(S.wide)<.03?0:S.wide;if(f!==S.added){camera.fov+=f-S.added;S.added=f;camera.updateProjectionMatrix();}
    p.sees=r?{x:camera.position.x-p.x,y:camera.position.y-p.y-(p.eye||1.68),z:camera.position.z-p.z}:null;// (so far from where they would be if you stood: climb.js, sight)
  }
  return {S,wanted,reach,looksAt,hook,grab,leave,onto,press,lift,lost,step,hold,eyes,place,stone};
}
if(typeof module!=='undefined')module.exports={tautRules,ropeRide};
