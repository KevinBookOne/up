'use strict';
// THE TIPPING PLATE: a great piece of his armour, torn loose long ago; only its old hinge still carries it, over the drop. It lies on the pin like a balance: it sinks where one stands: slowly at first, then with all its weight. Be quick: over it, and jump; whoever makes its near end sink first and then runs up has a high end to jump from.
// tipRules: its numbers, its form as a solid, how it tips; tipPlate: one of them, on his rock, step by step, told in the metres of his part (both pure, Node-tested: tests/tip-tests.js).
// tippingPlate(level, list, o): hangs them into a level, before its play begins (as giantBolts, giantFoes). One global; how it looks and sounds: tip-look.js, tip-sound.js; its test room: tip-room.js.
//   list, as many as one likes, in the wall's own numbers (u aside, v up): {u, v: where its middle lies; turn: degrees, how far it is turned away from the wall's way (+: its +u end comes out); long, wide: m; heavy: 1: as told here, 2: twice as slow; lean: degrees, how it lies when nobody is on it (+: its +u end is lower); out: m farther out than it has to be; wall: its id, if it is not the first one}.
//   tipRules.NUMBERS: these with least, most, step, first: for the level editor. level.tips.set(list): all anew, while one plays. level.tips.fits(entry): '' or why it cannot lie there.
//   o.wall: {n: [nx, nz], place(u, v, w) -> [x, y, z], F(x, y, z), top}: a wall that journey-rock.js does not know (the small leg: tip-room.js).
// Its own metres: x along it (towards +u), y out of its upper face, z out from the rock; 0: the middle of its upper face. It turns round its pin, PIN under that.
const tipRules=(()=>{
  const {min,max,hypot,abs,sqrt,sin,cos,PI,atan2,sign,exp}=Math,D2=PI/180;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  const smax=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25;};
  // For the level editor: [name, word, least, most, step, first].
  const NUMBERS=[['turn','turned away from the wall (degrees)',-30,30,5,0],['long','how long (m)',6,12,.2,8.4],['wide','how wide (m)',2.2,4.4,.2,3],['heavy','how slow it is (1: as in its room)',.5,2.5,.1,1],['lean','how it lies when empty (degrees)',-12,12,1,0],['out','farther out from the rock (m)',0,2,.1,0]];
  // ---------- how it tips: a real lever ----------
  // Its weight lies just under its pin: so it comes back, but slowly: it is a balance of some tons. G: the game's fall (m/s2). LOAD: what one body does to it, for each metre it stands from the pin (1/s2 a metre); BACK: what its own weight does (1/s2); CALM: what the air and the old pin take (1/s), DRY: the rust in it (1/s2): so it comes to rest.
  // MOST: there it strikes the stop of its hinge (rad), KNOCK: so much of its speed it keeps. All for a plate of LONG m; a longer one is slower, by the square of it.
  const G=20.5,LOAD=.13,BACK=.25,CALM=.30,DRY=.016,MOST=48*D2,KNOCK=.12,LONG=8.4;
  // SLIP: from this slope on (degrees) one's feet slide, HOLDS: until it is less than that again; so they rub (RUB); STEPS: what is left of one's steps meanwhile, HOPS: and of a jump.
  const SLIP=35,HOLDS=25,RUB=.42,STEPS=.30,HOPS=.62;
  // One step. s: {a: how it lies (rad, +: its +x end is low), w: how fast}; at: sum of (metres from the pin * how heavy one is there just now, 1: as standing still); up: his pull along its length (m/s2, + to +x), g: how much heavier all is while he moves (1: he is still); q: its own numbers {slow, lean}. -> how hard it has struck its stop (rad/s), or 0.
  function sway(s,dt,at,q,along=0,g=1){
    const k=1/q.slow;let a=(LOAD*at*cos(s.a)-BACK*(sin(s.a-q.lean)*g+cos(s.a)*along/G))*k-CALM*s.w;const f=DRY*k*max(.2,g);
    if(abs(s.w)<2e-4&&abs(a)<=f){s.w=0;return 0;}
    const was=s.w;s.w+=(a-f*sign(s.w||a))*dt;if(was*s.w<0&&abs(a)<=f)s.w=0;s.a+=s.w*dt;
    if(abs(s.a)<MOST)return 0;const hit=abs(s.w);s.a=MOST*sign(s.a);if(s.w*s.a>0)s.w*=-KNOCK;return hit;
  }
  // Somebody comes down on it, or jumps off: v m/s, x m from the pin.
  const push=(s,x,v,q)=>{s.w+=LOAD/G*x*v*cos(s.a)/q.slow;};
  // CATCH: who falls past it and strikes: so near to its edge (m) the pick still hooks over it.
  const CATCH=.6;
  // ---------- its form ----------
  // SAG: it is a piece of a round thing: its ends lie so much lower than its middle (of its length). IRON: how thick the iron, OAK: the old oak under it (m), IN: so far the oak keeps back from the edge. PIN: the pin's middle under the upper face, R0: how thick half the pin is, R1: half the eyes of the hinge round it; MID: so far from the pin there is no oak. BEAM: half as thick are the beams across under both ends, AT: where (of its half length).
  const SAG=.045,IRON=.09,OAK=.25,IN=.11,PIN=.43,R0=.155,R1=.27,MID=.62,BEAM=.18,AT=.84,NOSE=.62;
  // Its outline from above, [of half its length, of half its width]: one end is the tip it always had, the other is where it was torn off; in its outer edge the cut of a great blade.
  const P=[[-.80,1],[-.955,.80],[-.93,.50],[-1.0,.22],[-.955,-.10],[-.985,-.52],[-.86,-.90],[-.70,-1],[.72,-1],[.90,-.78],[1.0,-.22],[1.0,.26],[.90,.80],[.72,1],[.405,1],[.320,.80],[.285,1]];
  // One plate of the list: its measures.
  function form(e){const h=(e.long||LONG)/2,w=(e.wide||3)/2;return {h,w,sag:SAG*2*h,P:P.map(([x,z])=>[x*h,z*w]),beam:h*AT,slow:(e.heavy||1)*(h*2/LONG)**2,lean:(e.lean||0)*D2,r:hypot(h,w)+.3};}
  // Metres to the outline (less than 0: inside).
  function outline(q,x,z){const P=q.P;let d=1e18,odd=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j],ex=b[0]-a[0],ey=b[1]-a[1],px=x-a[0],py=z-a[1],k=max(0,min(1,(px*ex+py*ey)/(ex*ex+ey*ey))),u=px-ex*k,v=py-ey*k,e=u*u+v*v;if(e<d)d=e;if(a[1]>z!==b[1]>z&&x<ex*py/ey+a[0])odd=!odd;}return odd?-sqrt(d):sqrt(d);}
  // The place of the outline nearest to (x, z).
  function rim(q,x,z){const P=q.P;let d=1e18,o=null;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j],ex=b[0]-a[0],ey=b[1]-a[1],k=max(0,min(1,((x-a[0])*ex+(z-a[1])*ey)/(ex*ex+ey*ey))),u=a[0]+ex*k,v=a[1]+ey*k,e=(x-u)**2+(z-v)**2;if(e<d){d=e;o=[u,v];}}return o;}
  // How high its upper face is there.
  const top=(q,x)=>-q.sag*(x/q.h)**2;
  // Metres to it, in its own metres; root: so far in from its middle the pin goes into the rock. what: 'iron' or 'wood': the nearest there.
  let what='iron';
  function solid(q,x,y,z,root=9){
    const r=hypot(x,y+PIN),pin=max(r-R0,z-q.w-NOSE+.12,-z-root),eye=max(r-R1,abs(abs(z)-q.w*.52)-q.w*.34),nose=max(r-.25,abs(z-q.w-.30)-.11);let d=min(pin,eye,nose);what='iron';
    const Y=y-top(q,x),far=max(abs(x)-q.h,abs(z)-q.w,Y,-Y-IRON-OAK-.16);if(far>=d||far>1.5)return min(d,max(far,.0));
    const p=outline(q,x,z),a=smax(p,abs(Y+IRON/2)-IRON/2,.03)*.97;if(a<d)d=a;
    const b=max(p+IN,abs(Y+IRON+OAK/2)-OAK/2,MID-abs(x))*.97;if(b<d){d=b;what='wood';}
    const c=max(abs(abs(x)-q.beam)-BEAM,abs(Y+IRON+BEAM+.04)-BEAM-.04,abs(z)-q.w*.80)*.97;if(c<d){d=c;what='wood';}
    return d;
  }
  return {NUMBERS,add,sub,dot,cross,unit,mix,ease,smax,D2,G,LOAD,BACK,CALM,DRY,MOST,KNOCK,LONG,SLIP,HOLDS,RUB,STEPS,HOPS,sway,push,SAG,IRON,OAK,IN,PIN,R0,R1,MID,BEAM,AT,NOSE,P,form,outline,rim,top,solid,CATCH,get what(){return what;}};
})();

// ---------- one of them, on his rock ----------
// e: its entry; W: its wall {n, place, F, top} (o.wall); a: aside, v: up, w: out, all in W.place's metres.
// w: {q: its form, s: {a, w}, O: its pin's middle, X, Y, N: how it lies, into(p), out(q): a place of his part in its metres, and back; carry(p): where a place on it has gone in this step; F(x, y, z, most): metres to it and to what carries it; speed(p): how fast that place of it goes [x, y, z]}.
function tipPlate(e,W){
  const R=tipRules,{min,max,abs,hypot,sin,cos,sqrt}=Math,{add,sub,dot,cross,unit}=R,q=R.form(e),n=[W.n[0],0,W.n[1]],UP=[0,1,0],s0=cross(UP,n),t=(e.turn||0)*R.D2,N=unit(add(n.map(v=>v*cos(t)),s0,-sin(t))),X0=cross(UP,N),dn=dot(N,n),ds=dot(N,s0);
  // His rock out there, along the wall's way out (w).
  const V=e.v-R.PIN,high=(a,v)=>{let w=W.top;for(let i=0;i<200&&w>W.top-26;i++){const d=W.F(...W.place(a,v,w));if(d<.004)return w;w-=max(.008,d*.8);}return NaN;};
  // So far out that it can turn: its inner edge, in every place it can come to, keeps GAP off the rock.
  const GAP=.24,cx=dot(X0,s0),cn=dot(X0,n);let need=-1e9,why='';
  for(let a=-R.MOST;a<=R.MOST+.01;a+=R.MOST/4)for(let x=-q.h;x<=q.h+.01;x+=q.h/6)for(const y of [0,-.45]){const y1=y+R.top(q,x)+R.PIN,X=x*cos(a)+y1*sin(a),Y=y1*cos(a)-x*sin(a),u=e.u+X*cx-q.w*ds,v=V+Y,w=high(u,v);if(w!==w){why='edge';continue;}need=max(need,w+GAP-X*cn+q.w*dn);}
  const mid=high(e.u,V);if(mid!==mid||need<-1e8)why='edge';else if(!why&&need-q.w*dn-mid>3.2)why='bulge';
  const out=(mid===mid?max(need,mid+q.w*.6):W.top-4)+(e.out||0),O=W.place(e.u,V,out),root=(mid===mid?(out-mid)/dn:q.w+1)+.9;
  // What carries it: the pin itself goes into the rock; a stay from under it down to the rock.
  const low=high(e.u,V-2.7),foot=low===low?W.place(e.u,V-2.7,low-.35):add(O,UP,-2.7),stay=[add(O,N,-.02),foot],boss=W.place(e.u,V,mid===mid?mid-.12:out-3);
  const s={a:q.lean,w:0},X=[0,0,0],Y=[0,0,0],X1=[0,0,0],Y1=[0,0,0];
  function lies(){const c=cos(s.a),d=sin(s.a);for(let i=0;i<3;i++){X[i]=X0[i]*c-UP[i]*d;Y[i]=UP[i]*c+X0[i]*d;}}lies();for(let i=0;i<3;i++){X1[i]=X[i];Y1[i]=Y[i];}
  const into=(p,x=X,y=Y)=>{const d=sub(p,O);return [dot(d,x),dot(d,y)-R.PIN,dot(d,N)];},outOf=(p,x=X,y=Y)=>{const h=p[1]+R.PIN;return [0,1,2].map(i=>O[i]+x[i]*p[0]+y[i]*h+N[i]*p[2]);},carry=p=>outOf(into(p,X1,Y1));
  const rod=(x,y,z,a,b,r)=>{const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=x-a[0],q=y-a[1],s=z-a[2],k=max(0,min(1,(p*u+q*v+s*w)/(u*u+v*v+w*w)));return hypot(p-u*k,q-v*k,s-w*k)-r;};
  let what='iron';
  function F(x,y,z,most=1e9){
    const a=x-O[0],b=y-O[1],c=z-O[2],r=sqrt(a*a+b*b+c*c)-q.r-1.6;if(r>1.5)return r;
    let d=R.solid(q,a*X[0]+b*X[1]+c*X[2],a*Y[0]+b*Y[1]+c*Y[2]-R.PIN,a*N[0]+b*N[1]+c*N[2],root);what=R.what;const g=min(rod(x,y,z,stay[0],stay[1],.12),hypot(x-boss[0],y-boss[1],z-boss[2])-.52,hypot(x-foot[0],y-foot[1],z-foot[2])-.42);if(g<d){d=g;what='iron';}return d<most?d:most;
  }
  // One step. at, along, g: tipRules.sway. held(): true: somebody who is not on it would be struck: then it stops there.
  function step(dt,at=0,along=0,g=1,held=null){
    const a=s.a,w=s.w;for(let i=0;i<3;i++){X1[i]=X[i];Y1[i]=Y[i];}const hit=R.sway(s,dt,at,q,along,g);if(s.a!==a){lies();if(held&&held()){s.a=a;s.w=0;lies();return 0;}}return hit;
  }
  const speed=p=>{const d=sub(p,O),x=dot(d,X),y=dot(d,Y);return [0,1,2].map(i=>s.w*(x*-Y[i]+y*X[i]));};
  function home(a=q.lean){s.a=a;s.w=0;lies();for(let i=0;i<3;i++){X1[i]=X[i];Y1[i]=Y[i];}}
  return {e,q,s,O,X,Y,N,n,X0,root,stay,foot,boss,why,out,mid,high,into,outOf,carry,F,step,speed,home,get what(){return what;}};
}

function tippingPlate(level,list,o={}){
  // level.tips: {all: [{e: its entry, w: tipPlate, ..}], holds(m): his moves on whoever hangs on its oak (giant-room.js; on him: level.grips), stands: one stands on one, set(list), fits(entry)}.
  if(level.tips){level.tips.list.push(...list);return level;}// (called more than once: all in one)
  const H=level.tips={all:[],list:[...list],o,holds:m=>holdsOf(m),set:null,fits:null,stands:false};let room=null;const STILL=[0,0,0],picks=()=>room?room.climb.state.hands.filter(h=>h.st==='stuck'):[];
  const held=()=>{const s=room&&room.climb.state;return !!s&&s.mode==='hang'&&!s.footed&&s.hands.some(h=>h.st==='stuck'&&h.deep&&h.tip);};
  // A firm pick in its oak holds, whatever he does, as in a tree; and as long as all one holds goes with it, one stays before one's picks.
  function holdsOf(m){const {drag,blow,heave,front}=m;m.drag=()=>held()?STILL:drag();m.blow=()=>held()?STILL:blow();m.heave=()=>held()?0:heave();m.front=()=>{const l=picks();return l.length>0&&l.every(h=>h.tip)||!!front&&front();};}
  // (The climbing takes these three once, as it is made, before tipPlay is there: so they are asked anew each time.)
  for(const n of ['surface','rayHit','mayEdge']){H[n]=level[n];level[n]=(...a)=>H[n]?H[n](...a):true;}
  (level.grips=level.grips||[]).push(holdsOf);// (full-room.js, veteran-layers.js: his moves; the small leg asks H.holds: giant-room.js)
  const demo=level.demo;level.demo=(scene,p,fight)=>tipPlay(scene,p,fight,level,H,o,room=demo(scene,p,fight),q=>{room=q;});return level;
}
// (To try it on him: ?level=veteran&tip=1: beside the first camp; tip=2: a second one, long and slow, 40 m higher.)
tippingPlate.try=(level,n,q)=>tippingPlate(level,[[-11,2.5,{}],[-14,56,{long:10,wide:3.4,lean:4}]].slice(0,n).map(([a,b,e])=>({u:q.camps[0].u+a,v:q.camps[0].v+b,wall:q.id,...e})));

// ---------- in the game: where they are, what they do to you, what you do to them ----------
function tipPlay(scene,p,fight,level,H,o,room,own){
  own(room);const R=tipRules,{sin,cos,min,max,abs,hypot,random,exp,acos}=Math,I=new THREE.Matrix4().elements,climb=room.climb,C=()=>climb.state,body=level.body||null,near=body&&body.near,K=level.space,say=(n,...a)=>{if(typeof audio!=='undefined'&&audio[n])audio[n](...a);},{add,sub,dot}=R;
  // (m: a Matrix4's elements: a place, a way, told in another frame.)
  const spot=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12],m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]+m[14]],way=(m,q)=>[m[0]*q[0]+m[4]*q[1]+m[8]*q[2],m[1]*q[0]+m[5]*q[1]+m[9]*q[2],m[2]*q[0]+m[6]*q[1]+m[10]*q[2]];
  // ---------- one after the other: its wall, the plate. to: your frame -> his part's metres, fro: back. (On the small leg both are the same: there it is he who stands still.) ----------
  function build(e){
    const q=level.walls?e.wall?level.walls.find(w=>w.id===e.wall)||level.walls[0]:level.walls[0]:null,W=o.wall||wallOf(q),n=q&&body?body.part(q.part):null,s=W.s||[W.n[1],-W.n[0]],flip=s[0]*W.n[1]-s[1]*W.n[0]<0?-1:1;
    // (Its own +x is where up x out goes: on a wall whose u runs the other way all that has a side is turned round.)
    return {e,q,n,W,to:I,fro:I,on:n===null,w:tipPlate({...e,u:e.u*flip,turn:(e.turn||0)*flip,lean:(e.lean||0)*flip},{n:W.n,top:W.top,F:W.F,place:(a,v,w)=>W.place(a*flip,v,w)}),look:null,groan:0,rest:0};
  }
  // (Its wall as the workers cut it: far from what is made there it is told as metres to its plain face.)
  function wallOf(q){const S=journeyRock.at(q),F=(x,y,z)=>S.at(x,y,z,()=>{const [u,v]=S.uv(x,y,z);return (x*q.n[0]+z*q.n[1]-(S.base?S.base(u,v):S.high?S.high(u,v):0))*.7;});return {n:q.n,s:q.s,F,place:(u,v,w)=>[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u],get top(){let t=-1e9;for(const e of [...H.list,...trying])if(!e.wall||e.wall===q.id)for(const a of [-5,0,5])for(const b of [-4,0,4])t=max(t,(S.high?S.high(e.u+a,e.v+b):S.base(e.u+a,e.v+b))+9);return t;}};}
  const trying=[];H.fits=e=>{trying.push(e);try{return build(e).w.why;}finally{trying.length=0;}};
  function set(list){
    for(const c of H.all)if(c.look)c.look.gone();H.list=list;H.all=list.map(build);
    // What they are for hands, feet and shots: solids that go. (near.js: S.also; the small leg: level.F.more.)
    if(near){near.S.also=(near.S.also||[]).filter(m=>!m.tip);for(const c of H.all)near.S.also.push({tip:true,part:c.n,F:c.w.F});}else if(level.F){const was=H.before===undefined?H.before=level.F.more||null:H.before;level.F.more=(x,y,z,d)=>{if(was)d=was(x,y,z,d);for(const c of H.all){const e=c.w.F(x,y,z,d);if(e<d)d=e;}return d;};}
    for(const c of H.all)c.look=scene&&typeof tipLook!=='undefined'?tipLook(scene,level,c):null;
  }
  H.set=set;set(H.list);
  function turn(c){if(c.n===null)return true;const q=near.parts.get(c.n);c.on=!!(q&&q.e);if(c.on){c.to=q.at.elements;c.fro=q.back.elements;}return c.on;}
  const mine=c=>c.on&&(c.n===null||body.S.here===c.n);
  // The plate at a place of yours, and what it is made of there: {c, what}, or null: none, or the rock is nearer.
  const bare=(c,q)=>{if(c.n===null)return level.rock(q[0],q[1],q[2]);const n=near.parts.get(c.n);return n?near.own(n,q[0],q[1],q[2]):99;};
  function whose(q,most=.16){for(const c of H.all){if(!c.on)continue;const a=spot(c.to,[q.x,q.y,q.z]),d=c.w.F(...a),what=c.w.what==='iron'&&rimmed(c.w,a)?'wood':c.w.what;if(d<most&&d<bare(c,a)+.02)return {c,what,at:a};}return null;}
  // (Its edge: there a pick hooks over the iron into the oak behind it.)
  function rimmed(P,a){const [x,y,z]=P.into(a),Y=y-R.top(P.q,x);return Y<.03&&Y>-R.IRON-.05&&R.outline(P.q,x,z)>-.05;}
  // ---------- what a pick meets: his iron throws it back, the old oak under it holds ----------
  // (Who falls past its edge and strikes at it need not hit those 9 cm: near is enough. hook: the ray's own end, and the place of the edge that is meant.)
  let hook=null;const falls=()=>climb&&climb.state.mode==='free'&&!p.ground&&p.vy<-1;
  function edge(ray,out){
    const e=ray.origin,d=ray.direction;let best=null,far=R.CATCH;for(const c of H.all){if(!c.on)continue;const P=c.w;for(let t=.3;t<min(2,(out.dist||9)+.1);t+=.1){const [x,y,z]=P.into(spot(c.to,[e.x+d.x*t,e.y+d.y*t,e.z+d.z*t])),r=R.rim(P.q,x,z),h=R.top(P.q,r[0])-R.IRON/2,g=hypot(x-r[0],y-h,z-r[1]);if(g<far&&g<t*.85){far=g;best={c,t,r,h};}}}
    if(!best)return null;const P=best.c.w,[x,z]=best.r,at=spot(best.c.fro,P.outOf([x,best.h,z]));if(hypot(at[0]-e.x,at[1]-e.y,at[2]-e.z)>1.9)return null;
    const side=P.q.h-abs(x)<P.q.w-abs(z)+.2,v=way(best.c.fro,side?P.X0.map(k=>k*(x<0?-1:1)):P.N.map(k=>k*(z<0?-1:1))),l=hypot(v[0],v[2])||1,t=max(.3,min(1.55,best.t));return {at,n:[v[0]/l,v[2]/l],t,end:[e.x+d.x*t,e.y+d.y*t,e.z+d.z*t]};}
  const surface=H.surface;H.surface=(q,n)=>{if(hook&&hypot(q.x-hook.end[0],q.y-hook.end[1],q.z-hook.end[2])<.02){[q.x,q.y,q.z]=hook.at;return {kind:'wood',tile:-1,lean:false};}const w=whose(q);return w?{kind:w.what==='wood'?'wood':'bronze',tile:-1,lean:n.y<-.3}:surface(q,n);};
  // From below a pick holds in the oak, too: its way out is level there, to the nearer edge (as under a giant bolt: veteran-bolts.js).
  const rayHit=H.rayHit;H.rayHit=(ray,out={})=>{rayHit(ray,out);hook=falls()?edge(ray,out):null;if(hook){out.dist=hook.t;out.nx=hook.n[0];out.ny=0;out.nz=hook.n[1];return out;}if(!(out.dist<3)||out.ny>-.5)return out;const a=ray.origin,d=ray.direction,t=out.dist,w=whose({x:a.x+d.x*t,y:a.y+d.y*t,z:a.z+d.z*t});if(!w||w.what!=='wood')return out;
    const P=w.c.w,[x,,z]=P.into(w.at),side=P.q.h-abs(x)<P.q.w-abs(z)+.2,v=way(w.c.fro,side?P.X0.map(k=>k*(x<0?-1:1)):P.N.map(k=>k*(z<-.35*P.q.w?-1:1))),l=hypot(v[0],v[2])||1;out.nx=v[0]/l;out.ny=0;out.nz=v[2]/l;return out;};
  // (Onto it only while one could stand there.)
  const may=H.mayEdge;H.mayEdge=(x,y,z)=>{const w=whose({x,y:y-.05,z},.2);if(w)return slope(w.c,[x,y,z]).deg<R.SLIP-8;return !may||may(x,y,z);};
  // How steep it is under a place of yours: {deg, x, z: which way down, in your frame}.
  function slope(c,q){const P=c.w,[x]=P.into(spot(c.to,q)),k=2*P.q.sag*x/(P.q.h*P.q.h),l=hypot(1,k),v=way(c.fro,[0,1,2].map(i=>(P.X[i]*k+P.Y[i])/l)),h=hypot(v[0],v[2]);return {deg:acos(max(-1,min(1,v[1])))/R.D2,x:h>1e-6?v[0]/h:0,z:h>1e-6?v[2]/h:0,x0:x};}
  // A pick in its oak: pale chips, no glow, no sparks; its hole goes with it.
  const fx=[room.chips,room.fx].find(f=>f&&typeof f.chips==='function'&&f.mark);if(fx){const {chips,dust,mark,scratch}=fx,wood=(q,e=.25)=>{const w=q&&whose(q,e);return w&&w.what==='wood'?w:null;},tint=()=>random()<.5?[.46,.40,.31]:[.30,.26,.20];
    fx.chips=(q,n,m,a)=>a&&a.tint||!wood(q)?chips(q,n,m,a):chips(q,n,m,{size:.03,...a,tint:tint()});fx.dust=(q,n,m,a)=>wood(q)?chips(q,n,m,{speed:.8,life:.9,size:.013,tint:tint()}):dust(q,n,m,a);
    fx.mark=(e,d)=>{if(e==='bite'||e==='save')caught(e,d);const w=d&&d.at&&whose(d.at,.25);if(!w)return mark(e,d);if(w.what==='wood'&&(e==='bite'||e==='chip')){const l=w.c.cuts=w.c.cuts||[];l.unshift(w.c.w.into(w.at));l.length=min(8,l.length);}else if(e==='bounce')mark(e,d);};fx.scratch=(i,a,b,n)=>{if(!whose(b,.25))scratch(i,a,b,n);};}
  // Whoever falls and catches it does not scrape down it as down a wall: the pick hooks, and it is the plate that gives, with a jerk. (Over its edge even a light pick holds.)
  function caught(e,d){const s=C();if(e==='bite'){const h=s.hands[d.i],w=whose(h.at,.2);if(w&&rimmed(w.c.w,w.at))h.deep=true;return;}const h=s.hands.find(h=>h.st==='stuck'),w=h&&whose(h.at,.2);if(!w||s.mode!=='save')return;s.mode='hang';s.save=null;s.v.x=s.v.y=s.v.z=0;R.push(w.c.w.s,w.c.w.into(w.at)[0],min(12,d.v),w.c.w.q);hear(w.c,'tread',[h.at.x,h.at.y,h.at.z],1);}
  // ---------- the hints (the arms' five stay the last) ----------
  const base=level.hints.length-5,part=level.part;let hint=-1,left=0;level.hints.splice(base,0,'It sinks where you stand: be quick','You slip! Fall, and click at its oak: a pick catches it','From its high end you jump farther');
  const tell=(i,s)=>{hint=i;left=s;};level.part=q=>left>0?base+hint:part(q);
  // ---------- each step ----------
  const S={stands:null,onto:null,rides:null,slip:0,slides:false,told:0,rose:0},SLOW={walk:R.STEPS,jump:R.HOPS},NONE=[0,0,0];let puts=near?near.S.puts||0:0,anew=false,was=null,fell=0,vy=0,wait=0;
  const pull=()=>{const M=body?body.jolts.M:room.course&&room.course.M;return M?M.S.drag:NONE;};
  const under=()=>{const w=p.ground?whose({x:p.x,y:p.y-.05,z:p.z},.22):null;return w?w.c:null;};
  const go=(c,q)=>{const a=spot(c.to,[q.x,q.y,q.z]),d=way(c.fro,sub(c.w.carry(a),a));q.x+=d[0];q.y+=d[1];q.z+=d[2];};
  // How much of a body hangs or stands on it, and where: metres from its pin, times its share.
  function lever(c,heavy){
    const s=C(),x=q=>c.w.into(spot(c.to,[q.x,q.y,q.z]))[0];if(S.stands===c)return x(p)*heavy;if(S.onto===c)return x(s.mantle)*heavy;const l=s.hands.filter(h=>h.st==='stuck');if(!l.length||s.footed)return 0;let m=0;for(const h of l)if(h.tip===c)m+=x(h.at);return m/l.length*heavy;
  }
  function along(c){
    const s=C(),x=p.x,y=p.y,z=p.z,ok=!K.insideBody(x,y,z,1.8);for(const q of room.sticks?room.sticks.state.sticks:[])if(q.st==='in'){const w=whose(q.at,.3);if(w&&w.c===c){go(c,q.at);if(q.tail)go(c,q.tail);}}
    if(S.rides!==c)return;go(c,p);for(const h of s.hands)if(h.st==='stuck'&&h.tip===c)go(c,h.at);if(s.mantle)go(c,s.mantle);
    // (Never into his rock: a little aside, or he stays where he was.)
    if(ok&&K.insideBody(p.x,p.y,p.z,1.8)&&!(K.pushOut(p.x,p.z,p.y+K.STEP,p.y+1.8,K.R)<.4&&!K.insideBody(K.pos[0],p.y,K.pos[1],1.8)&&(p.x=K.pos[0],p.z=K.pos[1],true))){p.x=x;p.y=y;p.z=z;}
    if(S.stands===c){const f=K.floorAt(p.x,p.z,p.y,.3);if(abs(f-p.y)<.25)p.y=f;}
  }
  // On its slope: from SLIP on the feet slide, faster and faster; over its edge one flies on as fast.
  const moved={x:0,z:0};
  function feet(dt){
    const c=S.stands;if(!c){if(S.slides){S.slides=false;if(p.load===SLOW)p.load=null;if(!climb.active&&!p.ground){const [x,z,d]=S.down;p.vx+=x*S.slip*cos(d)*.55;p.vz+=z*S.slip*cos(d)*.55;p.vy=min(p.vy,-S.slip*sin(d)*.4);p.fling=true;}S.slip=0;}return;}
    const q=slope(c,[p.x,p.y,p.z]),d=q.deg*R.D2;S.deg=q.deg;if(!S.slides&&q.deg<R.SLIP)return;
    if(!S.slides){S.slides=true;S.slip=.4;tell(1,2.2);hear(c,'slips',[p.x,p.y,p.z]);}
    S.slip=max(0,S.slip+R.G*(sin(d)-R.RUB*cos(d))*dt);S.down=[q.x,q.z,d];if(q.deg<R.HOLDS&&S.slip<.3){S.slides=false;S.slip=0;if(p.load===SLOW)p.load=null;return;}
    if(!p.load||p.load===SLOW)p.load=SLOW;p.run=p.runArmed=false;const s=S.slip*cos(d)*dt;K.slideCircle(p.x,p.z,p.x+q.x*s,p.z+q.z*s,p.y,1.8,moved);if(!K.insideBody(moved.x,p.y-S.slip*sin(d)*dt,moved.z,1.8)){const f=K.floorAt(moved.x,moved.z,p.y,.1);p.x=moved.x;p.z=moved.z;if(f>p.y-.6)p.y=f;}
  }
  function step(dt){
    if(body&&body.S.wait)return;for(const c of H.all)turn(c);
    if(near&&(near.S.puts||0)!==puts){puts=near.S.puts;if(anew)for(const c of H.all)c.w.home();anew=false;}else if(!near&&anew){anew=false;for(const c of H.all)c.w.home();}
    const s=C(),D=pull(),heavy=max(0,min(2.4,1-D[1]/R.G))/* (he goes up: you are heavy; down: you weigh nothing) */;wait-=dt;left=max(0,left-dt);
    for(const h of s.hands){if(h.st!=='stuck'){h.tip=h.tipAt=null;}else if(h.tipAt!==h.at){const w=whose(h.at,.2);h.tipAt=h.at;h.tip=w?w.c:null;}}
    S.stands=under();H.stands=!!S.stands;{const w=s.mantle?whose({x:s.mantle.x,y:s.mantle.y-.05,z:s.mantle.z},.3):null;S.onto=w?w.c:null;}const k=s.hands.find(h=>h.st==='stuck'&&h.tip);S.rides=k?k.tip:S.stands||S.onto;
    // Somebody comes down on it: it feels it. Or jumps off: that pushes it down, and what it moves itself goes into the jump.
    if(S.stands&&was!==S.stands&&!climb.active){const c=S.stands,x=c.w.into(spot(c.to,[p.x,p.y,p.z]))[0];R.push(c.w.s,x,min(12,fell),c.w.q);hear(c,'tread',[p.x,p.y,p.z],.25+min(1,fell/9));if(c.look)c.look.on('tread',x,fell);if(S.told<2){S.told++;tell(0,3);}}
    if(was&&!S.stands&&!p.ground&&!climb.active&&p.vy>4&&!S.rose){const a=spot(was.to,[p.x,p.y,p.z]),v=way(was.fro,was.w.speed(a))[1];p.vy+=max(-1.5,min(3,v));R.push(was.w.s,was.w.into(a)[0],7,was.w.q);S.rose=.4;hear(was,'leaves',[p.x,p.y,p.z],.7);}S.rose=max(0,S.rose-dt);
    fell=p.ground?0:max(0,-p.vy);
    for(const c of H.all){
      const m=mine(c),a=way(c.to,D),P=c.w,on=m&&S.rides===c,w0=P.s.w,other=m&&!on&&hypot(...sub(spot(c.to,[p.x,p.y+.9,p.z]),P.O))<P.q.r+2;
      const free=other&&!K.insideBody(p.x,p.y,p.z,1.8),hit=P.step(dt,m?lever(c,heavy):0,dot(a,P.X0),max(-.6,min(2.4,1-D[1]/R.G)),free?()=>K.insideBody(p.x,p.y,p.z,1.8):null);
      if(m)along(c);
      if(hit>.06){const e=P.s.a>0?1:-1,at=spot(c.fro,P.outOf([e*.4,-R.PIN,0]));if(c.rest<=0){hear(c,'stop',at,.35+min(1,hit*1.1));crumbs(c,hit);if(c.look)c.look.on('stop',e,hit);if(on&&room.shake)room.shake.k=max(room.shake.k,min(2.4,1+hit*1.6));if(typeof giantNoise!=='undefined'&&giantNoise.make)giantNoise.make(at,min(1,.3+hit*.7));}c.rest=.5;}c.rest-=dt;
      // It begins to go: it groans; and a last knock as it comes to rest.
      const fast=abs(P.s.w);if(fast>.05&&!c.goes){c.goes=true;if(c.quiet>1.2)hear(c,'goes',spot(c.fro,P.O),.5+min(.6,fast*3));}else if(fast<.012&&c.goes){c.goes=false;if(abs(P.s.a-P.q.lean)<.1)hear(c,'settles',spot(c.fro,P.O),.5);}c.quiet=c.goes?0:(c.quiet||0)+dt;
      if(fast>.10&&random()<dt*fast*26&&fx&&m){const z=(random()*1.5-.75)*P.q.w,at=spot(c.fro,P.outOf([(random()-.5)*.6,-R.PIN-.2,z]));fx.chips({x:at[0],y:at[1],z:at[2]},{x:0,y:-1,z:0},1,{speed:.5,life:1.6,size:.018,tint:random()<.6?[.34,.16,.07]:[.22,.20,.18]});}
    }
    feet(dt);S.stands=under();was=S.stands;H.stands=!!was;vy=p.vy;
    // (Told once: the high end.)
    if(was&&S.told<9&&!S.slides){const x=slope(was,[p.x,p.y,p.z]).x0;if(x*was.w.s.a<0&&abs(x)>was.w.q.h*.45&&abs(was.w.s.a)>.17){S.told=9;tell(2,2.6);}}
  }
  function crumbs(c,hit){if(!fx)return;const P=c.w,n=Math.round(10+26*min(1,hit));for(let i=0;i<n;i++){const x=(random()*2-1)*P.q.h*.9,z=(random()*2-1)*P.q.w*.9,at=spot(c.fro,P.outOf([x,R.top(P.q,x)-R.IRON-R.OAK-.02,z]));fx.chips({x:at[0],y:at[1],z:at[2]},{x:0,y:-1,z:0},1,{speed:.8,life:1.7,size:.012+.02*random(),tint:random()<.5?[.34,.16,.07]:[.26,.23,.17]});}}
  // ---------- heard: from its side, less far off ----------
  let warm=.4,clock=0;const loud=at=>1/(1+(hypot(at[0]-p.x,at[1]-p.y-1.4,at[2]-p.z)/8)**2),side=at=>{const x=at[0]-p.x,z=at[2]-p.z,l=hypot(x,at[1]-p.y-1.4,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;};
  function hear(c,what,at,v=1){if(typeof tipSound==='undefined')return;const q=tipSound.WHEN[what];if(!q)return;const l=v*q[1]*max(loud(at),q[2]||0);if(l>.012)say('part',tipSound.next(q[0]),{v:l,pan:side(at),rate:tipSound.RATE,pitch:(.95+.1*random())/Math.sqrt(max(.6,c.w.q.h/4.2))});}
  // Its groan goes on as long as it turns: louder and higher the faster; and the feet on the iron.
  function hum(){if(typeof tipSound==='undefined')return;H.all.forEach((c,i)=>{const f=c.on?abs(c.w.s.w):0,at=c.on?spot(c.fro,c.w.O):null,v=c.on?min(1,f/.55)**.8*max(.2,loud(at)):0;c.groan+=(v-c.groan)*.12;say('partLoop','tip'+i,c.groan>.01?tipSound.next('groan'):null,c.groan>.01?c.groan*1.0:0,at?side(at):0,.82+.34*min(1,f/.9),tipSound.RATE);const l=S.slides&&S.stands===c?min(1,S.slip/5):0;c.scrape=(c.scrape||0)+(l-(c.scrape||0))*.2;say('partLoop','tipfeet'+i,c.scrape>.02?tipSound.next('scrape'):null,c.scrape>.02?c.scrape:0,0,.9+.25*c.scrape,tipSound.RATE);});}
  let then=performance.now();
  return Object.assign(Object.create(room),{tips:H,tipSet:set,tipS:S,
    body(dt){step(dt);return room.body(dt);},
    update(dt){room.update(dt);clock+=dt;if(typeof tipSound!=='undefined'&&warm<clock)warm=tipSound.warm()?clock+.1:Infinity;},
    key(code){if(code==='Minus')anew=true;return room.key(code);},
    halt(){room.halt();H.all.forEach((c,i)=>{c.groan=c.scrape=0;say('partLoop','tip'+i,null,0);say('partLoop','tipfeet'+i,null,0);});},
    view(camera){room.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;hum();for(const c of H.all){turn(c);if(c.look)c.look.view(camera,dt,c.on,way(c.to,pull()));}}});
}
if(typeof module!=='undefined')module.exports={tipRules,tipPlate,tippingPlate};
