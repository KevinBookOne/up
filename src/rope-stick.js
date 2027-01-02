'use strict';
// The rope stick (ROPE STICK, rope-stick-room.js): a short spear with 16 m of rope on its tail. 3 takes one in hand, that hand's
// click throws it. It stays in stone as it flew in, bounces off gold and kills a creature. The rope runs from it to that hand:
// step off and you swing (the pendulum: ropeRules, rope.js). Let go and it hangs there; E takes it again.
// stickRules: the numbers and the pure rules; stickChain: the rope's shape; stickPouch: the sticks, the flight and the body on the
// rope, no drawing (all run in Node); stickArt: the model; stickView: sticks, ropes, hands, arc and marks.
const stickRules = (() => {
  const {min,max,hypot,acos,cos,sin,PI}=Math;
  // STOCK: sticks; SPEED, GRAVITY: its flight (m/s, m/s2); REACH: how far it flies (m); STEP: the flight's step (s).
  // OUT, IN: how much of it stands out of the rock and is in it (m); CLEAR: its tail at least this far from rock (m);
  // ROPE: rope on it (m); EARLY: E pressed this much too soon still takes the rope (s); AGAIN: the rope
  // just let go of cannot be taken for this long (s), so that E takes the next one; PULL: stepping off you draw
  // yourself up this far (m), so that the swing back clears the edge; JUMP: with ground at most this far
  // under the feet a jump is a jump, not a swing (m); LEDGE: a ledge's top this far over the feet is in reach from the rope (m);
  // KEEP: and stays so this long when you bob off the wall (s), if it is at most AWAY off (m).
  // STEER: what W A S D do on the rope (ropeRules.swing): push (m/s2, gravity is 20.5), brake: times that against the swing, turn (1/s).
  const STEER={push:13,brake:1.6,turn:3};
  const STOCK=3,SPEED=34,GRAVITY=9,REACH=15,STEP=1/60,OUT=.65,IN=.3,LENGTH=OUT+IN,CLEAR=.2,ROPE=16,EARLY=.3,AGAIN=.45,PULL=.35,JUMP=1.7,LEDGE=2.8,KEEP=.6,AWAY=1.6;
  const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z);

  // ---------- the flight ----------
  // From o along the unit vector d. at(L,t): where it is; heading(L,t): the way it points there.
  const launch=(o,d)=>({x:o.x,y:o.y,z:o.z,vx:d.x*SPEED,vy:d.y*SPEED,vz:d.z*SPEED,t:0});
  const at=(L,t)=>({x:L.x+L.vx*t,y:L.y+L.vy*t-GRAVITY*t*t/2,z:L.z+L.vz*t});
  function heading(L,t){const y=L.vy-GRAVITY*t,l=hypot(L.vx,y,L.vz);return {x:L.vx/l,y:y/l,z:L.vz/l};}
  // Metres along the unit ray a, u to rock, if it is nearer than far; else Infinity.
  function rockAt(F,a,u,far){
    let t=0,d=F(a.x,a.y,a.z);if(d<=0)return 0;
    while(t<far){
      const s=max(.008,d*.65);t+=s;
      const e=F(a.x+u.x*t,a.y+u.y*t,a.z+u.z*t);
      if(e<=0){const h=t-s*-e/(d-e);return h<=far?h:Infinity;}
      d=e;
    }
    return Infinity;
  }
  function normal(F,q,e=.07){
    const x=F(q.x+e,q.y,q.z)-F(q.x-e,q.y,q.z),y=F(q.x,q.y+e,q.z)-F(q.x,q.y-e,q.z),z=F(q.x,q.y,q.z+e)-F(q.x,q.y,q.z-e),l=hypot(x,y,z)||1;
    return {x:x/l,y:y/l,z:z/l};
  }
  // One step of the flight L. w: {F: the rock, surface(point,normal): {kind,tile} (climbSystem's), foe(o,d): the nearest creature
  // along a ray {dist} or null}. null while it flies, else where it ends: {kind: 'stick', 'bounce', 'foe', 'wind' (the wind wall has it: wind-wall.js) or 'far', at, d: its
  // heading, n: the rock's normal, tile, foe}. The throw and the aim both run this.
  function fly(L,w){
    const a=at(L,L.t),b=at(L,L.t+STEP),l=dist(a,b),u={x:(b.x-a.x)/l,y:(b.y-a.y)/l,z:(b.z-a.z)/l},d=heading(L,L.t+STEP/2);
    if(w.wind&&w.wind()&&w.wind().stops(b.x,b.z))return {kind:'wind',at:b,d};
    const s=rockAt(w.F,a,u,l),f=w.foe&&w.foe([a.x,a.y,a.z],[u.x,u.y,u.z]),on=t=>({x:a.x+u.x*t,y:a.y+u.y*t,z:a.z+u.z*t});
    const g=w.tow?w.tow([a.x,a.y,a.z],[u.x,u.y,u.z],l,L.t):-1;if(g>=0&&g<=min(l,s))return {kind:'tow',at:on(g),d};// BIRD: through the ring under the big bird (bird-play.js)
    if(f&&f.dist<=min(l,s))return {kind:'foe',at:on(f.dist),d,foe:f};
    if(s<=l){
      const q=on(s),n=normal(w.F,q),k=w.surface(q,n),holds=climbRules.strikes(k.kind)==='stick';
      return {kind:holds?'stick':'bounce',at:q,d,n,tile:k.tile??-1};
    }
    L.t+=STEP;
    return dist(b,L)>=REACH?{kind:'far',at:b,d}:null;
  }
  // The whole flight: {pts: a point for every step, end}.
  function path(o,d,w){
    const L=launch(o,d),pts=[{x:o.x,y:o.y,z:o.z}];let end=null;
    while(!(end=fly(L,w)))pts.push(at(L,L.t));
    pts.push(end.at);return {pts,end};
  }

  // ---------- in the rock ----------
  // How it stays: q: where it went in, d: the way it flew, n: the rock's normal. It keeps d; only when its tail or the start of its
  // rope would be in the rock is it turned out of it, by as little as is needed. {d, tail, turned (rad)}.
  function lodge(q,d,n,F){
    const c=max(-1,min(1,-(d.x*n.x+d.y*n.y+d.z*n.z))),most=acos(c),s=sin(most)||1,step=PI/90;let best=null;
    for(let k=0;;k++){
      const a=min(most,k*step),i=sin(most-a)/s,j=sin(a)/s;
      const e=k?{x:-d.x*i+n.x*j,y:-d.y*i+n.y*j,z:-d.z*i+n.z*j}:{x:-d.x,y:-d.y,z:-d.z};// out of the rock along it
      const t={x:q.x+e.x*OUT,y:q.y+e.y*OUT,z:q.z+e.z*OUT},g=min(F(t.x,t.y,t.z)-CLEAR,F(t.x,t.y-.25,t.z)-.04,F(q.x+e.x*OUT/2,q.y+e.y*OUT/2,q.z+e.z*OUT/2)-.05);
      if(!best||g>best.g)best={g,d:{x:-e.x,y:-e.y,z:-e.z},tail:t,turned:a};
      if(g>=0||a>=most)return best;
    }
  }

  // ---------- hands ----------
  // Which hand takes a stick (or a rope). Off the wall the left, unless something is in it and not in the right; the handgun
  // makes way if there is no other, a bomb never. On the wall as the handgun does (climbRules.draws): never the last pick.
  function takes(mode,hands){
    if(mode==='mantle')return -1;
    if(mode!=='free'){const i=climbRules.draws(hands);return hands[i].st==='bomb'?-1:i;}
    const open=h=>h.st==='free'||h.st==='wind'||h.st==='stuck';
    for(const i of [0,1])if(open(hands[i]))return i;
    return hands.findIndex(h=>h.st==='gun');
  }
  return {STEER,STOCK,SPEED,GRAVITY,REACH,STEP,OUT,IN,LENGTH,CLEAR,ROPE,EARLY,AGAIN,PULL,JUMP,LEDGE,KEEP,AWAY,dist,launch,at,heading,rockAt,normal,fly,path,lodge,takes};
})();

// The rope's shape: N points on links that can go slack but not stretch, lying on the rock. step(dt,length,pins): pins: [[point,
// {x,y,z}]..]; still: true once it has come to rest and nothing pulls it.
function stickChain(F){
  const {hypot,max,min,abs}=Math,N=30,P=new Float64Array(N*3),Q=new Float64Array(N*3),fixed=new Uint8Array(N),DAMP=.9965,THICK=.035;
  const c={N,P,Q,calm:0,get still(){return c.calm>90;},wake(){c.calm=0;}};
  c.lay=(a,b)=>{for(let i=0;i<N;i++){const t=i/(N-1);P[i*3]=Q[i*3]=a.x+(b.x-a.x)*t;P[i*3+1]=Q[i*3+1]=a.y+(b.y-a.y)*t;P[i*3+2]=Q[i*3+2]=a.z+(b.z-a.z)*t;}c.calm=0;};
  c.step=(dt,length,pins,W)=>{/* SWING: W: what else acts on it [x,y,z] (m/s2) */
    const rest=length/(N-1),g=20.5*dt*dt,wx=W?W[0]*dt*dt:0,wy=W?W[1]*dt*dt:0,wz=W?W[2]*dt*dt:0;fixed.fill(0);let most=0;
    for(let i=0;i<N*3;i++){const v=(P[i]-Q[i])*DAMP;Q[i]=P[i];P[i]+=v-(i%3===1?g-wy:0)+(i%3===0?wx:i%3===2?wz:0);}
    for(const [i,q] of pins){fixed[i]=1;P[i*3]=q.x;P[i*3+1]=q.y;P[i*3+2]=q.z;}
    for(let m=0;m<12;m++)for(let j=1;j<N;j++){
      const i=m%2?N-j:j,a=i*3-3,b=i*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],l=hypot(x,y,z);
      if(l<=rest||fixed[i]&&fixed[i-1])continue;
      const k=(l-rest)/l,u=fixed[i-1]?0:fixed[i]?k:k/2,v=k-u;
      P[a]+=x*u;P[a+1]+=y*u;P[a+2]+=z*u;P[b]-=x*v;P[b+1]-=y*v;P[b+2]-=z*v;
    }
    for(let i=0;i<N;i++){
      const a=i*3;
      if(!fixed[i]){
        const d=F(P[a],P[a+1],P[a+2]);
        if(d<THICK){
          const n=stickRules.normal(F,{x:P[a],y:P[a+1],z:P[a+2]}),k=min(.3,THICK-d);
          P[a]+=n.x*k;P[a+1]+=n.y*k;P[a+2]+=n.z*k;for(let j=0;j<3;j++)Q[a+j]=P[a+j]-(P[a+j]-Q[a+j])*.55;// (it rubs)
        }
      }
      most=max(most,abs(P[a]-Q[a]),abs(P[a+1]-Q[a+1]),abs(P[a+2]-Q[a+2]));
    }
    c.calm=most<4e-4?c.calm+1:0;
  };
  c.points=()=>{const o=[];for(let i=0;i<N;i++)o.push([P[i*3],P[i*3+1],P[i*3+2]]);return o;};
  return c;
}

// The sticks and the body on the rope. p: the player's body as game.js keeps it. o: {stock (Infinity: they never run out; none:
// STOCK), F: the rock, space: its collision (caveKit), rayHit, settle, surface, tiles: as climbSystem's, climb: the climbSystem,
// foes(): {rayHit, shoot} or null, keys(): the held keys, hung: sticks there from the start [{from,to: thrown from .. toward, rope: m of it}],
// part: where the rock is of several parts that move against one another (full-room.js): {of(q): which one is there, here(): the one you are on, to(n): its matrix, its metres -> yours},
// ride(): the thing the rope hangs from moves: carryMotion's S (swing.js), sways(): what tugs at a rope that only hangs there; or none,
// on(event,data)}. game.js: body(dt): true when the rope moves the body, then hold(dt); after(dt): every step, after the walk.
function stickPouch(p,o){
  const R=stickRules,{min,max,hypot,ceil,sin,cos,abs}=Math,{dist}=R,F=o.F,K=o.space,climb=o.climb,stock=o.stock||R.STOCK,emit=(e,d)=>o.on&&o.on(e,d||{});
  const hand=i=>climb.state.hands[i],keys=()=>(o.keys&&o.keys())||new Set(),mode=()=>climb.state.mode;
  // hand: the one with a stick ready (-1: none), out: s since it was taken out. fly: {s: the stick, hand, acc} while one flies.
  // rope: null, or {s: its stick, hand: the one that holds it (-1: it strikes with its pick; back: that hand), len: rope from the
  // last pin to the hands, pins: its tail and every edge it runs over, swing: it has the body}.
  // sticks: all that are out: {st: 'fly', 'in', 'fall' or 'lie', at: where it went in (or its middle), d: the way it points, tail,
  // chain, rope: its length now, tile}. near: the rope E takes: {s,x,y,z}. want: s that E still counts. grip: the hand as drawn. off: they are not yours now (bag.js): none is picked up.
  const zero=()=>({throws:0,held:0,grabs:0,kills:0,bumps:0,bends:0});
  const S={left:stock,hand:-1,out:0,fly:null,rope:null,sticks:[],near:null,want:0,grip:null,stats:zero()};
  const mv={x:0,z:0},hit={},ray={origin:{x:0,y:0,z:0},direction:{x:0,y:0,z:0}};
  let look=0,seek=0,shut=0;const ride=()=>o.ride?o.ride():null,RW=o.ride?swingRules:null,wall={n:[0,0,0],d:9};// SWING

  // BIRD: what flies by and carries off whoever throws a stick through its ring: o.tow(): bird-play.js's, or null.
  const tow=()=>o.tow&&o.tow()||null,ahead2=(a,u,l,t)=>{const q=tow();return q?q.hit(a,u,l,t):-1;};
  const eye=()=>({x:p.x,y:p.y+(p.eye||climbRules.EYE),z:p.z}),view=()=>({x:-sin(p.yaw)*cos(p.pitch),y:sin(p.pitch),z:-cos(p.yaw)*cos(p.pitch)});
  const hands=()=>({x:p.x,y:p.y+ropeRules.HAND,z:p.z}),end=r=>r.pins[r.pins.length-1];
  const used=r=>{let l=0;for(let i=1;i<r.pins.length;i++)l+=dist(r.pins[i-1],r.pins[i]);return l;};
  const world={F,surface:o.surface,wind:o.wind,foe:(a,d)=>{const f=o.foes&&o.foes();return f?f.rayHit(a,d):null;},tow:(a,u,l)=>{const q=tow();return q?q.hit(a,u,l,0):-1;}/* BIRD */};
  const claim=i=>{const h=hand(i);if(h.st!=='rope'){climbRules.rest(h,0);h.st='rope';}};
  const open=i=>{if(i>=0&&hand(i).st==='rope')climbRules.rest(hand(i),.1);};

  // ---------- in hand ----------
  function key(){
    if(S.hand>=0){away();return 'away';}
    if(!S.left){emit('none');return 'none';}
    const i=R.takes(mode(),climb.state.hands);if(i<0||S.fly&&S.fly.hand===i)return null;
    if(S.rope&&S.rope.hand===i){if(S.rope.swing)return null;letGo('swap');}
    claim(i);S.hand=i;S.out=0;emit('out',{hand:i});return 'out';
  }
  function away(){if(S.hand<0)return false;open(S.hand);S.hand=-1;emit('away');return true;}
  // Where it would go now, as the throw does it: {pts, end}; null with none in hand.
  const aim=()=>S.hand<0?null:R.path(eye(),view(),tow()?{...world,tow:ahead2}/* BIRD: where it will be by then */:world);
  function toss(){
    const s={st:'fly',L:R.launch(eye(),view()),d:view(),at:eye(),tail:eye(),chain:stickChain(F),rope:1,tile:-1,age:0};
    s.chain.lay(s.tail,hands());S.sticks.push(s);
    S.fly={s,hand:S.hand,acc:0};S.hand=-1;S.left--;S.stats.throws++;emit('throw');
  }
  // What the flight ended at.
  function arrive(e){
    const {s,hand:i}=S.fly;S.fly=null;
    if(e.kind==='tow'){// BIRD
      const h=R.LENGTH/2;Object.assign(s,{st:'in',tow:true,at:{...e.at},d:e.d,n:{x:0,y:-1,z:0},tail:{x:e.at.x-e.d.x*h,y:e.at.y-e.d.y*h,z:e.at.z-e.d.z*h},turned:0,tile:-1});S.stats.held++;emit('ring',{at:e.at,s});
      if(hand(i).st!=='rope'){leave(s);return;}if(S.rope)letGo('swap');if(climb.active){climb.fling({x:0,y:0,z:0});claim(i);}
      S.rope={s,hand:i,back:-1,pins:[s.tail],len:dist(s.tail,hands()),swing:true,ledge:null,seen:9,m:null,pull:0};p.swung=false;p.fling=p.ropeFling=p.skid=p.sliding=false;p.boost=0;tow().caught(s,S.rope);return;
    }
    if(e.kind==='stick'){
      stay(s,e);S.stats.held++;emit('stick',{at:e.at,n:e.n,d:e.d,s});
      if(dist(hands(),s.tail)>R.ROPE||hand(i).st!=='rope'){open(i);leave(s);return;}
      if(S.rope)letGo('swap');
      S.rope=hold(s,i);return;
    }
    // Gold, a creature, or too far: it falls there, its rope with it.
    const V=R.SPEED,k=e.kind==='wind'?.5:e.kind==='bounce'?.16:.05,n=e.n||{x:0,y:0,z:0},b=2*(e.d.x*n.x+e.d.y*n.y+e.d.z*n.z),h=R.LENGTH/2;
    Object.assign(s,{st:'fall',age:0,d:e.d,rope:min(6,max(1.5,s.rope)),at:{x:e.at.x-e.d.x*h,y:e.at.y-e.d.y*h,z:e.at.z-e.d.z*h},
      v:{x:(e.d.x-b*n.x)*V*k,y:(e.d.y-b*n.y)*V*k,z:(e.d.z-b*n.z)*V*k},w:{x:e.d.z*6,y:2,z:-e.d.x*6}});tails(s);
    if(e.kind==='foe'){S.stats.kills++;o.foes().shoot(e.foe,'stick');}
    emit(e.kind,{at:e.at,n:e.n,d:e.d,s});open(i);
    // The next one comes to that hand by itself; not in a fall, when the hand is for the wall.
    if(S.left&&S.hand<0&&(p.ground||climb.active)&&hand(i).st==='free'){claim(i);S.hand=i;S.out=0;}
  }
  function stay(s,e){
    const q=R.lodge(e.at,e.d,e.n,F);Object.assign(s,{st:'in',at:e.at,d:q.d,n:e.n,tail:q.tail,turned:q.turned,tile:e.tile});
    if(e.tile>=0&&o.tiles&&climbRules.crack(o.tiles[e.tile]))emit('crack',{tile:e.tile});
  }
  const tails=s=>{const h=R.LENGTH/2;s.tail={x:s.at.x-s.d.x*h,y:s.at.y-s.d.y*h,z:s.at.z-s.d.z*h};};

  // ---------- the rope in hand ----------
  // The line a-b in rock deeper than deep: its deepest point, or null. (Not right at the ends: the tail and the hands.)
  function cut(a,b,deep=-.015){
    const l=dist(a,b),x=(b.x-a.x)/l,y=(b.y-a.y)/l,z=(b.z-a.z)/l;let low=deep,q=null;
    for(let t=.1;t<l-.3;){const d=F(a.x+x*t,a.y+y*t,a.z+z*t);if(d<low){low=d;q={x:a.x+x*t,y:a.y+y*t,z:a.z+z*t};}t+=max(.05,d*.8);}
    return q;
  }
  // A point just off the rock beside q.
  function off(q){for(let i=0;i<8;i++){const d=F(q.x,q.y,q.z);if(d>.035&&d<.06)break;const n=R.normal(F,q),k=max(-.3,min(.3,.045-d));q={x:q.x+n.x*k,y:q.y+n.y*k,z:q.z+n.z*k};}return q;}
  // Taking the rope of stick s with hand i: from the tail over the edges it lies on, by the shortest way, to the hands.
  function hold(s,i){
    const pts=s.chain.points().map(([x,y,z])=>({x,y,z})),pins=[];let q=hands(),k=pts.length;pts[0]=s.tail;
    if(cut(s.tail,q))for(let m=0;m<8&&k>0;m++){let j=0;while(j<k-1&&cut(pts[j],q))j++;k=j;q=j?off(pts[j]):s.tail;pins.unshift(q);}
    if(pins[0]!==s.tail)pins.unshift(s.tail);
    const r={s,hand:i,back:-1,pins,len:0,swing:false,ledge:null,seen:9};r.len=max(ropeRules.TOP,min(R.ROPE-used(r),dist(end(r),hands())));s.chain.wake();return r;
  }
  // Rock in the rope's way: it runs over the edge there, and comes off it again when the way is clear. Its length stays.
  function bend(r){
    const h=hands(),P=r.pins,all=used(r)+r.len;let n=0;
    for(let i=P.length-1;i>0;i--)if(!cut(P[i-1],P[i+1]||h,.005)){P.splice(i,1);n++;}
    for(let i=P.length-1;i>=0&&P.length<12;i--){
      const c=cut(P[i],P[i+1]||h),q=c&&off(c);if(!c||dist(P[i],q)<.08||P[i+1]&&dist(P[i+1],q)<.08)continue;
      P.splice(i+1,0,q);n++;S.stats.bends++;i=min(P.length,i+2);if(n>16)break;
    }
    if(n)r.len=max(r.m?.05:0,all-used(r),dist(end(r),h)-(r.m?r.m.give:0));// SWING: (what it only gives is not rope)
  }
  // Lets go: the rope hangs from its stick. In the air all the speed is kept, with a small hop for Space ('jump').
  function letGo(why){
    const r=S.rope;if(!r)return false;
    S.rope=null;open(r.hand);leave(r.s);r.s.rest=r.swing?R.AGAIN:0;
    if(r.s.tow){r.s.rest=99;tow()&&tow().off(why);}/* BIRD */else if(r.swing&&why!=='pick'&&why!=='ledge'){
      const v=r.m?RW.letGo(r.m,{x:p.vx,y:p.vy,z:p.vz},why,ride()):ropeRules.letGo({x:p.vx,y:p.vy,z:p.vz},why);p.swung=r.m?{y:p.y}:false;/* SWING: from how high */p.vx=v.x;p.vy=v.y;p.vz=v.z;p.ground=false;p.fling=p.ropeFling=true;p.jumpWait=0;
    }
    if(why!=='swap')emit('off',{why});return true;
  }
  // Its rope down to what is under it and a bit more.
  function leave(s){if(s.st==='in'){const t=R.rockAt(F,s.tail,{x:0,y:-1,z:0},R.ROPE);s.rope=min(s.most||R.ROPE,max(2,t+1.6));s.chain.wake();}}
  // The nearest rope to take: {s,x,y,z} or null.
  function reach(){
    const r=S.rope;let b=null;if(mode()==='mantle'||S.fly||r&&r.hand<0)return null;
    for(const s of S.sticks){
      if(s.st!=='in'||s.rest>0||r&&r.s===s||hypot(s.at.x-p.x,s.at.z-p.z)>R.ROPE)continue;
      const g=ropeRules.grabPoint(p,s.chain.points());if(g&&(!b||g.d<b.d))b={s,d:g.d,x:g.x,y:g.y,z:g.z};
    }
    return b;
  }
  function grab(q){
    const i=S.rope?S.rope.hand:S.hand>=0?S.hand:R.takes(mode(),climb.state.hands);if(i<0)return false;
    if(S.rope)letGo('swap');S.hand=-1;
    claim(i);S.rope=hold(q.s,i);if(!p.ground&&!climb.active)start(S.rope);
    S.near=null;S.want=0;S.stats.grabs++;emit('grab');return true;
  }
  // E.
  function take(){const q=reach();if(q)return grab(q);S.want=R.EARLY;return false;}

  // ---------- the body on the rope ----------
  function start(r,pull=0){r.swing=true;r.len=max(ropeRules.TOP,min(r.len,dist(end(r),hands())));r.m=RW&&ride()?RW.fresh():null;r.pull=pull+(pull&&r.m?RW.sag(r.len):0);p.swung=false;/* SWING */p.fling=p.ropeFling=p.skid=p.sliding=false;p.boost=0;shut=0;}
  // Before the game's step, after the climbing's: true when the rope has the body.
  function body(){
    const r=S.rope;if(!r||!r.swing)return false;
    if(climb.active){letGo('pick');return false;}
    return true;
  }
  // SWING: the wall your feet can reach: {n: its way out, level, d: how far from your middle}, or null.
  function legs(){const x=p.x,z=p.z;let y=p.y+.9,d=F(x,y,z);if(d>RW.LEG+2)return null;for(const h of [.4,1.5]){const e=F(x,p.y+h,z);if(e<d){d=e;y=p.y+h;}}if(d>RW.LEG+.7||d<=0)return null;const n=R.normal(F,{x,y,z},.15),l=hypot(n.x,n.z);if(Math.abs(n.y)>.6||l<.5)return null;wall.n[0]=n.x/l;wall.n[1]=0;wall.n[2]=n.z/l;wall.d=d;return wall;}
  function swing(dt){
    if(S.rope.s.tow)return tow().hold(dt,S.rope);// BIRD
    const r=S.rope,Q=ropeRules,ox=p.x,oy=p.y,oz=p.z,k=keys(),n=(...c)=>c.some(q=>k.has(q))?1:0;
    const c=Q.ropeKeys({w:n('KeyW'),a:n('KeyA'),s:n('KeyS'),d:n('KeyD'),shift:n('ShiftLeft','ShiftRight'),ctrl:n('ControlLeft','ControlRight'),c:n('KeyC')},true);
    // (The crystal's bubble holds the body: the rope gives way, and its inside is ground.)
    bend(r);const B=climb.bubble&&climb.bubble();if(B)r.len=max(r.len,min(R.ROPE-used(r),dist(end(r),hands())));
    const a=end(r),full=R.ROPE-used(r),b={x:p.x,y:p.y+Q.HAND,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,len:r.len};
    if(c.climb)r.pull=0;
    const m=r.m,i={climb:r.pull>0?1:c.climb,push:Q.pushDir(c.fwd,c.right,p.yaw),steer:R.STEER,ropeLen:full};
    // SWING: he moves, and the rope with him; your legs take you up at his wall.
    if(m){const W=legs(),was=m.feet;RW.step(m,b,a,i,ride()||RW.STILL,W,dt);if(m.feet&&!was&&m.came>1.2){emit('feet',{v:m.came,n:[...wall.n],d:wall.d});S.stats.bumps++;}}else Q.swing(b,a,i,dt);
    if(r.pull>0)r.pull-=max(1e-3,r.len-b.len);r.len=b.len;
    // Rock: a soft bump off walls, no way through ceilings, a landing on floors.
    let feet=b.y-Q.HAND;K.slideCircle(p.x,p.z,b.x,b.z,feet,1.8,mv);
    const v={x:b.vx,y:b.vy,z:b.vz};let pushed=false,ground=false;
    if(mv.hit){
      pushed=hypot(mv.x-b.x,mv.z-b.z)>1e-6;const into=v.x*mv.nx+v.z*mv.nz;
      if(into<-1.5&&shut<=0){shut=.25;S.stats.bumps++;emit('bump',{v:-into});}(m?RW:Q).bump(v,{x:mv.nx,z:mv.nz});
    }
    shut-=dt;
    const f=max(K.floorAt(mv.x,mv.z,max(p.y,feet)),B?B.floor(mv.x,mv.z):-Infinity);
    if(feet<=f){feet=f;ground=pushed=true;if(v.y<0){p.landed=max(p.landed||0,-v.y);p.kick=min(.095,-v.y*.011);emit('land',{v:-v.y});v.y=0;}}
    const top=K.ceilingAt(mv.x,mv.z,feet);
    if(feet+2>top){feet=max(f>-Infinity?f:-Infinity,min(p.y,top-1.8),top-2);v.y=min(v.y,0);pushed=true;}// (the hands are above the head)
    p.x=mv.x;p.z=mv.z;p.y=feet;p.vx=v.x;p.vy=v.y;p.vz=v.z;p.ground=ground;
    o.settle(p,ox,oy,oz);
    // Rock that holds the body off feeds the rope out; past its end you let go.
    if(pushed||hypot(p.x-mv.x,p.y-feet,p.z-mv.z)>1e-6){const l=m?RW.feed(r.len,dist(end(r),hands()),full):Q.feed(r.len,dist(end(r),hands()),full);if(l<0){letGo('far');return;}r.len=l;}
    // SWING: (you stand: what the rope gave is in your hands now; hanging at its very end you only touch the ground.)
    if(ground&&m){const d=dist(end(r),hands());if(d>full)ground=p.ground=false;else r.len=max(r.len,d);}
    if(ground){r.swing=false;if(hypot(p.vx,p.vz)>5)p.skid=true;}
  }
  // On foot with the rope in hand: it goes slack or pays out; Shift takes it in and lifts you; at its end it holds you back.
  function leash(dt){
    const r=S.rope,Q=ropeRules,ox=p.x,oy=p.y,oz=p.z,k=keys(),up=k.has('ShiftLeft')||k.has('ShiftRight');
    const a=end(r),h=hands(),d=dist(h,a),L=r.len=Q.walkLen(r.len,d,up?1:0,dt,R.ROPE-used(r));if(d<=L+1e-9||d<1e-9)return;
    // Held back along the ground, not lifted off it.
    const flat=hypot(h.x-a.x,h.z-a.z),m=L*L-(h.y-a.y)**2;
    if(!up&&m>0&&flat>1e-6){
      const g=Math.sqrt(m)/flat,x=(h.x-a.x)/flat,z=(h.z-a.z)/flat,v=p.vx*x+p.vz*z;p.x=a.x+(h.x-a.x)*g;p.z=a.z+(h.z-a.z)*g;if(v>0){p.vx-=v*x;p.vz-=v*z;}
      o.settle(p,ox,oy,oz);p.y=max(p.y,K.floorAt(p.x,p.z,p.y+.05));return;
    }
    const x=(h.x-a.x)/d,y=(h.y-a.y)/d,z=(h.z-a.z)/d,vr=p.vx*x+p.vy*y+p.vz*z;
    p.x=a.x+x*L;p.y=max(p.y,a.y+y*L-Q.HAND);p.z=a.z+z*L;if(vr>0){p.vx-=vr*x;p.vy-=vr*y;p.vz-=vr*z;}
    o.settle(p,ox,oy,oz);
    const f=K.floorAt(p.x,p.z,p.y+.05);if(up&&p.y>f+1e-4){p.ground=false;start(r);}else if(p.y<f)p.y=f;
  }
  // Every step, after the body has moved.
  function rope(dt){
    const r=S.rope;if(!r)return;
    if(r.hand<0&&hand(r.back).st==='free'){claim(r.back);r.hand=r.back;r.back=-1;}
    if(r.hand>=0&&hand(r.hand).st!=='rope'){letGo('taken');return;}
    if(r.swing){
      // A ledge in reach: Space climbs onto it (its edge glows: climbGlow, climb-room.js).
      r.seen+=dt;if((look-=dt)<=0){look=.1;brim(r);}climb.state.ledge=r.ledge;return;
    }
    bend(r);const d=dist(end(r),hands()),full=R.ROPE-used(r);
    if(climb.active){r.len=max(r.len,min(full,d));if(d>full+.4)letGo('far');return;}
    if(p.ground)return leash(dt);
    // A jump over ground is a jump; over nothing the rope has you.
    if(p.y-K.floorAt(p.x,p.z,p.y,0)<R.JUMP&&d<=full){r.len=max(r.len,d);return;}
    start(r,R.PULL);
  }
  // The ledge that glows, which is the one Space climbs onto: in reach now, or a moment ago with the way to it still free.
  // (more: a little more leave at the key, so that it never says no to what still glows. Never one behind your back:
  // there Space lets go of the rope.)
  const ahead=(x,z)=>-sin(p.yaw)*(x-p.x)-cos(p.yaw)*(z-p.z)>0;
  function brim(r,more=0){
    const q=climb.ledge(R.LEDGE,ahead);if(q){r.seen=0;return r.ledge=q;}
    const e=r.ledge,d=e&&hypot(e.x-p.x,e.z-p.z);let ok=e&&ahead(e.x,e.z)&&r.seen<R.KEEP+more&&d<=R.AWAY+more&&e.y-p.y<=R.LEDGE+.2+more&&e.y-p.y>-.4;
    for(let y=p.y;ok&&y<e.y;y+=.15)ok=!K.insideBody(p.x,y,p.z,1.8);
    for(let t=0,y=max(p.y,e?e.y:0);ok&&t<d;t+=.15)ok=!K.insideBody(p.x+(e.x-p.x)*t/d,y,p.z+(e.z-p.z)*t/d,1.8);
    return r.ledge=ok?e:null;
  }
  // Space. True if the key was the rope's.
  function jump(){
    const r=S.rope,s=climb.state;if(!r)return false;
    // (A bit higher than the edge: its lip rises towards the ground behind it.)
    if(r.swing&&r.s.tow&&!tow().may())return true;// BIRD: (just lifted off: not yet)
    if(r.swing){const q=brim(r,.12);if(q){letGo('ledge');climb.climbOn({...q,y:q.y+.15});}else letGo('jump');return true;}
    // On the wall: off it, onto the rope (a glowing edge first).
    if(climb.active&&s.mode!=='mantle'&&!s.ledge&&!s.footed){const n=s.n||s.hands.find(h=>h.st==='stuck').n;climb.fling({x:n.x*1.2,y:0,z:n.z*1.2});return true;}
    return false;
  }
  // Stone near enough in the view for a pick, or about to be.
  function stone(){
    const e=eye(),d=view();Object.assign(ray.origin,e);Object.assign(ray.direction,d);o.rayHit(ray,hit);
    return hit.dist<=climbRules.REACH+.32*max(0,p.vx*d.x+p.vy*d.y+p.vz*d.z)&&abs(hit.ny)<climbRules.FLAT;
  }
  // A mouse button, before the climbing gets it (0 left hand, 1 right). True: it was this item's.
  function press(i){
    const r=S.rope;
    if(i===S.hand){toss();return true;}
    if(S.fly&&S.fly.hand===i)return true;
    if(!r)return false;
    if(!r.swing){if(i!==r.hand)return false;const wall=climb.active;letGo('click');return !wall;}
    if(hand(i).st==='gun'||hand(i).st==='bomb')return false;
    if(!stone()){if(r.s.tow&&tow().lands())letGo('click');/* BIRD */return true;}
    // The hand on the rope strikes: the other one takes the rope, or it holds on by itself until the pick bites.
    if(i===r.hand){const k=1-i;if(hand(k).st==='free'){r.hand=k;claim(k);}else{r.hand=-1;r.back=i;}climbRules.rest(hand(i),0);}
    return false;
  }

  // ---------- every step ----------
  // One that fell: it knocks against the rock, comes to rest and lies flat.
  function tumble(s,dt){
    s.age+=dt;s.v.y-=17*dt;const W=o.wind&&o.wind();if(W)W.thing(s.at,s.v,dt);const r=.07,m=max(1,ceil(hypot(s.v.x,s.v.y,s.v.z)*dt/.05)),q=s.at,v=s.v;let on=null;
    for(let i=0;i<m;i++){
      q.x+=v.x*dt/m;q.y+=v.y*dt/m;q.z+=v.z*dt/m;
      const d=F(q.x,q.y,q.z);if(d>=r)continue;
      const n=on=R.normal(F,q),k=r-d,into=-(v.x*n.x+v.y*n.y+v.z*n.z);q.x+=n.x*k;q.y+=n.y*k;q.z+=n.z*k;if(into<=0)continue;
      if(into>1.5)emit('knock',{at:q,v:into});
      const b=into*(into>1?1.35:1),g=into>1?.75:.94;v.x=(v.x+n.x*b)*g;v.y=(v.y+n.y*b)*g;v.z=(v.z+n.z*b)*g;s.w.x*=.6;s.w.y*=.6;s.w.z*=.6;
    }
    const w=hypot(s.w.x,s.w.y,s.w.z);
    if(w>.01){const a=w*dt,x=s.w.x/w,y=s.w.y/w,z=s.w.z/w,d=s.d,c=cos(a),i=sin(a),g=(x*d.x+y*d.y+z*d.z)*(1-c);s.d={x:d.x*c+(y*d.z-z*d.y)*i+x*g,y:d.y*c+(z*d.x-x*d.z)*i+y*g,z:d.z*c+(x*d.y-y*d.x)*i+z*g};}
    if(on&&on.y>.5){
      const e=s.d.x*on.x+s.d.y*on.y+s.d.z*on.z,g=min(1,dt*14),x=s.d.x-on.x*e*g,y=s.d.y-on.y*e*g,z=s.d.z-on.z*e*g,l=hypot(x,y,z)||1;s.d={x:x/l,y:y/l,z:z/l};
      if(hypot(v.x,v.y,v.z)<.6&&abs(e)<.06)s.st='lie';
    }
    if(s.age>9)s.st='lie';
    tails(s);
  }
  // SWING: another frame (full-room.js: turn): m: a matrix's 16 numbers, old -> new; up: how much heights change: all that is out goes with you.
  function turn(m,up){
    const seen=new Set([climb.state.ledge]),new1=q=>q&&!seen.has(q)&&(seen.add(q),true),at=q=>{if(new1(q)){const x=q.x,y=q.y,z=q.z;q.x=m[0]*x+m[4]*y+m[8]*z+m[12];q.y=m[1]*x+m[5]*y+m[9]*z+m[13];q.z=m[2]*x+m[6]*y+m[10]*z+m[14];}},way=(q,a='x',b='y',c='z')=>{const x=q[a],y=q[b],z=q[c];q[a]=m[0]*x+m[4]*y+m[8]*z;q[b]=m[1]*x+m[5]*y+m[9]*z;q[c]=m[2]*x+m[6]*y+m[10]*z;},W=q=>{if(new1(q))way(q);};
    for(const s of S.sticks){at(s.at);at(s.tail);W(s.d);W(s.n);W(s.v);W(s.w);if(s.L){at(s.L);way(s.L,'vx','vy','vz');}for(const A of [s.chain.P,s.chain.Q])for(let i=0;i<A.length;i+=3){const x=A[i],y=A[i+1],z=A[i+2];A[i]=m[0]*x+m[4]*y+m[8]*z+m[12];A[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];A[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14];}}
    const r=S.rope;if(r){for(const q of r.pins)at(q);at(r.ledge);if(r.m)for(const v of [r.m.blown,r.m.air])way(v,0,1,2);}at(S.near);at(S.grip);if(p.swung)p.swung.y+=up;
  }
  // SWING: a stick in another part of him than the one you are on goes with that part.
  function part(s){
    if(s.tow)return;// BIRD
    const O=o.part,h=O.here();if(s.own===undefined)s.own=O.of(s.at);if(s.own===h){s.home=null;return;}
    const e=O.to(s.own),spot=q=>({x:e[0]*q.x+e[4]*q.y+e[8]*q.z+e[12],y:e[1]*q.x+e[5]*q.y+e[9]*q.z+e[13],z:e[2]*q.x+e[6]*q.y+e[10]*q.z+e[14]}),way=q=>({x:e[0]*q.x+e[4]*q.y+e[8]*q.z,y:e[1]*q.x+e[5]*q.y+e[9]*q.z,z:e[2]*q.x+e[6]*q.y+e[10]*q.z}),back=q=>({x:e[0]*q.x+e[1]*q.y+e[2]*q.z,y:e[4]*q.x+e[5]*q.y+e[6]*q.z,z:e[8]*q.x+e[9]*q.y+e[10]*q.z}),from=q=>back({x:q.x-e[12],y:q.y-e[13],z:q.z-e[14]});
    if(!s.home){s.home={at:from(s.at),tail:from(s.tail),d:back(s.d),n:back(s.n)};return;}
    const t=spot(s.home.tail),dx=t.x-s.tail.x,dy=t.y-s.tail.y,dz=t.z-s.tail.z;Object.assign(s,{at:spot(s.home.at),d:way(s.home.d),n:way(s.home.n)});
    const r=S.rope&&S.rope.s===s?S.rope:null;if(r)for(const q of r.pins){q.x+=dx;q.y+=dy;q.z+=dz;}if(!r)Object.assign(s.tail,t);for(const A of [s.chain.P,s.chain.Q])for(let i=0;i<A.length;i+=3){A[i]+=dx;A[i+1]+=dy;A[i+2]+=dz;}
  }
  // The stone it is in broke or was blown away: it falls out.
  function loose(s,now){
    if(s.tow)return;// BIRD
    const T=s.tile>=0&&o.tiles?o.tiles[s.tile]:null,d=s.d;if(!now&&o.part&&hypot(s.at.x-p.x,s.at.y-p.y,s.at.z-p.z)>17.5)return;/* SWING: (far from you his rock is not told so finely) */if(!now&&!(T&&T.state==='gone')&&F(s.at.x+d.x*R.IN,s.at.y+d.y*R.IN,s.at.z+d.z*R.IN)<=.05)return;
    if(S.rope&&S.rope.s===s)letGo('lost');
    const m=R.LENGTH/2-R.OUT;Object.assign(s,{st:'fall',age:0,tile:-1,at:{x:s.at.x+d.x*m,y:s.at.y+d.y*m,z:s.at.z+d.z*m},v:{x:0,y:0,z:0},w:{x:d.z*3,y:1,z:-d.x*3}});emit('loose',{at:s.at});
  }
  function step(dt){
    if(S.hand>=0){if(hand(S.hand).st!=='rope')S.hand=-1;else S.out+=dt;}// (something else took its hand)
    if(p.swung&&(p.ground||climb.active||S.rope&&S.rope.swing))p.swung=false;const sways=o.sways?o.sways():null;// SWING
    const f=S.fly;
    if(f){
      f.acc+=dt;let e=null;while(f.acc>=R.STEP-1e-9&&!e){f.acc-=R.STEP;e=R.fly(f.s.L,world);}
      if(e)arrive(e);else{const t=f.s.L.t+f.acc,q=R.at(f.s.L,t),d=R.heading(f.s.L,t),l=R.LENGTH;Object.assign(f.s,{d,at:q,tail:{x:q.x-d.x*l,y:q.y-d.y*l,z:q.z-d.z*l}});}
    }
    for(let i=S.sticks.length-1;i>=0;i--){
      const s=S.sticks[i],c=s.chain,h=S.grip||hands();
      if(s.tow&&!(tow()&&tow().carry(s))){S.sticks.splice(i,1);S.left++;continue;}// BIRD
      if(s.rest>0)s.rest-=dt;if(o.part&&s.st==='in')part(s);// SWING
      // (The wind wall comes over one that lies or sticks there: it takes it along.)
      if((s.st==='in'||s.st==='lie')&&o.wind&&o.wind()&&o.wind().takes(s.at.x,s.at.z))loose(s,true);
      if(s.st==='in')loose(s);
      else if(s.st==='fall')tumble(s,dt);
      else if(s.st==='lie'&&!S.off&&hypot(s.at.x-p.x,s.at.z-p.z)<.95&&s.at.y>p.y-.5&&s.at.y<p.y+1.2){S.sticks.splice(i,1);S.left++;emit('pickup');continue;}
      const r=S.rope&&S.rope.s===s?S.rope:null;
      if(r){
        // Its shape in hand: over its pins, the slack hanging.
        const all=used(r)+max(r.len,.3),pins=[[0,s.tail],[c.N-1,h]];let l=0;
        for(let j=1;j<r.pins.length;j++){l+=dist(r.pins[j-1],r.pins[j]);const m=Math.round(l/all*(c.N-1));if(m>0&&m<c.N-1)pins.push([m,r.pins[j]]);}
        s.rope=all;c.step(dt,all,pins,r.swing?null:sways);
      }else if(s.st==='fly'){s.rope=max(.6,dist(s.tail,h)*1.02);c.step(dt,s.rope,[[0,s.tail],[c.N-1,h]]);}
      else{if(sways&&s.st==='in'&&hypot(...sways)>.5)c.wake();if(!c.still)c.step(dt,s.rope,[[0,s.tail]],s.st==='in'?sways:null);}
    }
    // The rope in reach, and an E pressed a little too soon.
    S.want=max(0,S.want-dt);
    if((seek-=dt)<=0||S.want>0){seek=1/30;S.near=reach();if(S.want>0&&S.near)grab(S.near);}
  }
  function after(dt){rope(dt);step(dt);}
  // Out of the hands: before the body is put somewhere else.
  function drop(){
    if(S.fly){S.sticks.splice(S.sticks.indexOf(S.fly.s),1);S.left++;open(S.fly.hand);S.fly=null;}
    if(S.rope){S.rope.swing=false;letGo('swap');}away();S.near=null;S.want=0;
  }
  function reset(){
    drop();S.sticks.length=0;S.left=stock;S.stats=zero();
    for(const q of o.hung||[]){
      const l=dist(q.from,q.to),e=R.path(q.from,{x:(q.to.x-q.from.x)/l,y:(q.to.y-q.from.y)/l,z:(q.to.z-q.from.z)/l},{F,surface:o.surface}).end;
      if(e.kind!=='stick')continue;
      const s={st:'in',chain:stickChain(F),rope:2,age:0,most:q.rope};stay(s,e);leave(s);s.chain.lay(s.tail,{x:s.tail.x,y:s.tail.y-s.rope*.95,z:s.tail.z});S.sticks.push(s);
    }
  }
  reset();
  return {turn,state:S,key,away,aim,press,take,jump,body,hold:swing,after,drop,reset,letGo,hands,used,reach,world,get swinging(){return !!S.rope&&S.rope.swing;}};
}

// ---------- drawing (browser only) ----------
// The stick: iron head, wooden shaft, a red cord wound where the rope is tied. Its tail in the origin, pointing up (+y).
function stickArt(){
  const g=new THREE.Group(),R=stickRules,L=R.LENGTH,r=.021;
  const mat=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Vector3(...c)}},
    vertexShader:'varying vec3 n,v,q;void main(){q=position;vec4 e=modelViewMatrix*vec4(position,1.);v=-e.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*e;}',
    fragmentShader:`varying vec3 n,v,q;uniform vec3 c;void main(){vec3 N=normalize(n),V=normalize(v);float l=max(0.,dot(N,normalize(vec3(-.4,.8,.45)))),e=pow(1.-max(0.,dot(N,V)),2.5);
      gl_FragColor=vec4(c*(.42+.75*l)*(.86+.14*step(.5,fract(q.y*23.)))+vec3(.16,.17,.18)*e,1.);}`});
  const add=(geo,m,y)=>{const o=new THREE.Mesh(geo,m);o.position.y=y;g.add(o);return o;};
  const wood=mat([.74,.52,.29]),iron=mat([.5,.54,.6]),cord=mat([.86,.2,.12]);
  add(new THREE.CylinderGeometry(r,r*1.1,L-.24,6),wood,(L-.24)/2);
  add(new THREE.ConeGeometry(r*2.1,.24,4),iron,L-.12);add(new THREE.CylinderGeometry(r*1.5,r*1.5,.05,6),iron,L-.25);
  add(new THREE.CylinderGeometry(r*1.65,r*1.65,.13,6),cord,.075);
  return g;
}
// The gloved hand that holds a stick ready, or the rope. In the hands' layer (combat.js), whose view is narrower than the game's.
function stickHand(layer){
  const {min,max,sin,cos,exp,PI,hypot}=Math,V=THREE.Vector3,root=new THREE.Group(),fist=new THREE.Group();
  const part=(name,geos,color)=>{
    const positions=[],normals=[],indices=[];
    for(const g of geos){const b=positions.length/3;positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);for(const i of g.index.array)indices.push(b+i);g.dispose();}
    return buildPart({name,positions,normals,indices,color,emissive:0,metalness:.05,roughness:.9},{value:0},true);
  };
  const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),rod=(r,h,y)=>new THREE.CylinderGeometry(r,r,h,6).translate(0,y,0);
  // The fist round something along its y; the palm at its outer side.
  fist.add(part('stickGlove',[box(.036,.088,.074,.033,0,.012)],0x404349),
    part('stickFingers',[0,1,2,3].map(i=>box(.062,.018,.026,.004,-.033+.022*i,-.036)).concat([0,1,2,3].map(i=>box(.018,.018,.046,-.033,-.033+.022*i,-.008)),[box(.022,.024,.06,.012,.054,-.012)]),0x5c6067));
  const art=stickArt();art.position.y=-.3;art.scale.set(.62,.8,.62);fist.add(art);
  const sleeve=part('stickSleeve',[new THREE.CylinderGeometry(.031,.044,1,8).translate(0,.5,0)],0x80848c);
  // What is left of the rope hangs under the fist.
  const rest=part('stickRest',[0,1,2,3,4,5,6,7,8,9].map(i=>rod(i%2?.0115:.0132,.03,-.05-.03*i)),0xb58b52);
  root.add(fist,sleeve,rest);layer.add(root);root.visible=false;
  const at=new V(.2,-.6,-.4),to=new V(),dir=new V(0,0,-1),way=new V(),up=new V(0,1,0),elbow=new V(),q=new THREE.Quaternion(),arm=new V(),lag={x:0,z:0};
  let side=0,show=0,kick=0;
  // o: {side, mode: 'stick', 'fly', 'ground', 'swing' or null, dir: to the rope's next point as the camera sees it, bob, pull:
  // metres of rope through the hand, sway: [x,z] the speed as the camera sees it}.
  return {root,at,throwing(){kick=1;},step(o,clock,dt){
    const on=!!o.mode;if(on&&o.side!==side){side=o.side;show=0;}
    const m=side?1:-1;if(on&&show<=0){at.set(.26*m,-.62,-.36);dir.set(-.1*m,.4,-1).normalize();}
    show=on?min(1,show+dt*6):max(0,show-dt*7);kick=max(0,kick-dt*4.5);root.visible=show>0;if(!root.visible)return;
    if(!on)to.set(.26*m,-.62,-.36);
    else if(o.mode==='stick'){to.set(.25*m,-.17+o.bob,-.44+.012*sin(clock*1.7));way.set(-.2*m,.2,-1);}
    else if(o.mode==='fly'){to.set(.13*m,-.09,-.6);way.copy(o.dir);}
    else if(o.mode==='swing'){const h=o.pull*5;to.set(.13*m+.012*sin(h),-.075+.045*cos(h),-.47);way.copy(o.dir);}
    else{to.set(.2*m,-.21+o.bob,-.45);way.copy(o.dir);}
    // The fist follows what it holds, as far as a wrist turns.
    if(on&&o.mode!=='stick'){way.normalize();const c=way.dot(up);if(c<.45){way.addScaledVector(up,-c);if(way.lengthSq()<1e-6)way.set(0,0,-1);way.normalize().multiplyScalar(.89).addScaledVector(up,.45);}}
    const k=1-exp(-dt*(o.mode==='fly'?34:o.mode==='swing'?22:15));at.lerp(to,k);dir.lerp(way.normalize(),k).normalize();
    fist.position.copy(at);fist.position.z-=.1*sin(PI*kick);fist.quaternion.setFromUnitVectors(up,dir);
    fist.scale.x=m;art.visible=o.mode==='stick';
    elbow.set(.36*m,-.62,-.02);arm.copy(fist.position).sub(elbow);const l=arm.length();sleeve.position.copy(elbow);sleeve.quaternion.setFromUnitVectors(up,arm.multiplyScalar(1/l));sleeve.scale.set(1,max(.1,l-.03),1);
    lag.x+=((o.sway?o.sway[0]:0)*-.035-lag.x)*(1-exp(-dt*6));lag.z+=((o.sway?o.sway[1]:0)*-.035-lag.z)*(1-exp(-dt*6));
    rest.visible=on&&!art.visible&&o.mode!=='fly';rest.position.copy(fist.position);rest.quaternion.setFromUnitVectors(up,way.set(-max(-.7,min(.7,lag.x)),1,-max(-.7,min(.7,lag.z))).normalize());
  }};
}
// Everything of the rope stick that is seen. pouch: stickPouch; look: the level's stone look (level.look: {U, common, lightsGLSL}).
function stickView(scene,layer,p,pouch,look){
  const {min,max,sin,cos,exp,tan,PI,hypot}=Math,V=THREE.Vector3,S=pouch.state,R=stickRules,hand=stickHand(layer),up=new V(0,1,0),v=new V(),w=new V(),q=new THREE.Quaternion(),inv=new THREE.Matrix4(),grip=new V();
  // ---------- ropes: strips that face the camera, as the lasso's (rope.js) ----------
  const px={value:.01},CAP=48;
  const twine=new THREE.ShaderMaterial({uniforms:{...look.U,px},side:THREE.DoubleSide,
    vertexShader:`uniform float px;attribute vec3 way;attribute vec2 k;varying float e,u;varying vec3 p;
      void main(){vec3 c=cameraPosition-position,s=cross(way,c);float l=length(s);s=l>1e-6?s/l:vec3(1.,0.,0.);if(s.y<0.)s=-s;e=k.x;u=k.y;p=position+s*k.x*.5*max(.03,px*length(c));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:look.common+look.lightsGLSL+`varying float e,u;varying vec3 p;
      void main(){float z=length(cameraPosition-p);vec3 c=mix(vec3(.66,.5,.28),vec3(.4,.28,.15),step(.5,fract(u*mix(16.,6.,smoothstep(1.,3.,z))+e*.55)));c*=e>.45?1.25:e<-.45?.55:1.;gl_FragColor=vec4(haze(c*(vec3(.46,.47,.44)+lamps(p,vec3(0.,.7,.7))*.8),p),1.);}`});
  function strip(){
    const g=new THREE.BufferGeometry(),A=(n,s)=>{const a=new THREE.BufferAttribute(new Float32Array(CAP*2*s),s).setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a;};
    const P=A('position',3),W=A('way',3),K=A('k',2),I=[];for(let i=0;i<CAP-1;i++){const a=i*2;I.push(a,a+1,a+2,a+2,a+1,a+3);}g.setIndex(I);
    const mesh=new THREE.Mesh(g,twine);mesh.frustumCulled=false;scene.add(mesh);
    return {mesh,set(pts){
      const n=min(CAP,pts.length);let u=0;
      for(let i=0;i<n;i++){
        const a=pts[max(0,i-1)],b=pts[min(n-1,i+1)],c=pts[i];if(i)u+=hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
        for(const j of [i*2,i*2+1]){P.array.set(c,j*3);W.array.set([b[0]-a[0],b[1]-a[1],b[2]-a[2]],j*3);K.array[j*2]=j%2?-1:1;K.array[j*2+1]=u;}
      }
      P.needsUpdate=W.needsUpdate=K.needsUpdate=true;g.setDrawRange(0,(n-1)*6);
    }};
  }
  // ---------- the arc and the mark at its end ----------
  const DOTS=40,dots=new THREE.BufferGeometry(),D=new THREE.BufferAttribute(new Float32Array(DOTS*3),3).setUsage(THREE.DynamicDrawUsage),tone={value:new V()};dots.setAttribute('position',D);
  const arc=new THREE.Points(dots,new THREE.ShaderMaterial({uniforms:{c:tone,fine:typeof shaders!=='undefined'&&shaders.uniforms.fine||{value:1}},transparent:true,depthWrite:false,
    vertexShader:'uniform float fine;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=2.*fine;}',fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,.62);}'}));
  arc.frustumCulled=false;arc.visible=false;scene.add(arc);
  const kind={value:0},TONE=[[.35,1,.55],[1,.24,.14],[1,.82,.2]];
  // Green ring: it holds. Red cross: it does not. Yellow corners: a creature.
  const mark=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{kind,c:tone,t:look.U.t},transparent:true,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float kind,t;uniform vec3 c;varying vec2 u;void main(){vec2 a=abs(u);float m=max(a.x,a.y),r=length(u),on,e;
      if(kind<.5){on=max(step(r,.2),step(.5,r)*step(r,.74));e=max(step(r,.36),step(.38,r)*step(r,.88));}
      else if(kind<1.5){float x=abs(a.x-a.y);on=step(x,.2)*step(m,.76);e=step(x,.42)*step(m,.92);}
      else{on=max(step(.62,m)*step(m,.86)*step(.34,min(a.x,a.y)),step(m,.13));e=max(step(.48,m)*step(m,1.)*step(.22,min(a.x,a.y)),step(m,.27));}
      if(on>.5)gl_FragColor=vec4(c*(.92+.1*sin(t*9.)),1.);else if(e>.5)gl_FragColor=vec4(.03,.03,.03,.9);else discard;}`}));
  mark.visible=false;mark.frustumCulled=false;mark.renderOrder=9;scene.add(mark);
  // ---------- E: the rope in reach ----------
  const css=document.createElement('style');
  css.textContent=`#ropeMark{position:fixed;left:0;top:0;pointer-events:none;opacity:0;font:bold 14px Arial,sans-serif;letter-spacing:.06em;color:#ffe7b8;text-shadow:0 1px 3px #000,0 0 5px #000;white-space:nowrap}.play #ropeMark.on{opacity:1}#ropeMark kbd{font-size:13px;padding:2px 7px;margin-right:6px}`;
  document.head.appendChild(css);
  const eEl=document.createElement('div');eEl.id='ropeMark';eEl.innerHTML='<kbd>E</kbd>GRAB THE ROPE';document.body.appendChild(eEl);
  screenHud.item('rope',()=>({n:S.left,hand:S.hand>=0||!!S.rope}));
  function screen(el,at,camera){
    el.classList.toggle('on',!!at);if(!at)return;
    v.set(at.x,at.y,at.z).applyMatrix4(inv);let x=v.x,y=v.y;const behind=v.z>-.05;v.applyMatrix4(camera.projectionMatrix);
    if(behind){const l=hypot(x,y)||1;x=x/l*2;y=y/l*2;}else{x=v.x;y=v.y;}
    x=max(-.75,min(.75,x));y=max(-.5,min(.6,y));el.style.transform=`translate(${((x+1)*50).toFixed(2)}vw,${((1-y)*50).toFixed(2)}vh) translate(14px,-50%)`;
  }

  // ---------- a frame ----------
  const shown=[],info={side:0,mode:null,dir:new V(0,1,0),bob:0,pull:0,sway:[0,0]},stats={ms:0,drawn:0};let roll=0,lastLen=0,held=null;
  function view(camera,clock,dt){
    const t0=performance.now(),r=S.rope,f=S.fly;
    // Into the swing, like the rope of the other levels.
    const lean=pouch.swinging&&!pouch.flow/* SWING: swingLook's */?ropeRules.swingRoll({x:p.vx,z:p.vz},p.yaw):0;roll+=(lean-roll)*(1-exp(-dt*7));camera.rotation.z+=roll;
    camera.updateMatrixWorld();inv.copy(camera.matrixWorld).invert();px.value=2.6*2*tan(camera.fov*PI/360)/270;
    // The hand, and where in the world it seems to be.
    const wide=tan(camera.fov*PI/360)/tan(27.5*PI/180),c=r&&!r.swing&&r.s.chain,end=f?f.s.tail:r?r.swing?r.pins[r.pins.length-1]:{x:c.P[(c.N-4)*3],y:c.P[(c.N-4)*3+1],z:c.P[(c.N-4)*3+2]}:null;
    info.mode=f?'fly':r&&r.hand>=0?r.swing?'swing':'ground':S.hand>=0?'stick':null;if(info.mode)info.side=f?f.hand:r&&r.hand>=0?r.hand:S.hand;
    // (With a second stick ready while on the rope, the hand with the rope is not shown: the rope still comes from there.)
    if(info.mode==='swing'&&S.hand>=0){info.mode='stick';info.side=S.hand;}
    if(end){v.set(end.x,end.y,end.z).applyMatrix4(inv);info.dir.set(v.x/wide,v.y/wide,v.z).sub(hand.at);if(info.dir.lengthSq()<1e-6)info.dir.set(0,1,0);info.dir.normalize();}
    if(r!==held){held=r;lastLen=r?r.len:0;}if(r){info.pull+=lastLen-r.len;lastLen=r.len;}
    info.bob=sin(p.step||0)*(p.bob||0)*.0025;info.sway[0]=p.vx*cos(p.yaw)-p.vz*sin(p.yaw);info.sway[1]=p.vx*sin(p.yaw)+p.vz*cos(p.yaw);
    hand.step(info,clock,dt);
    const g=hand.at,mine=info.side===(r&&r.hand>=0?r.hand:info.side);grip.set((mine?g.x:-g.x)*wide,g.y*wide,g.z).applyMatrix4(camera.matrixWorld);S.grip={x:grip.x,y:grip.y,z:grip.z};
    // Sticks and their ropes.
    let n=0;
    for(const s of S.sticks){
      let a=shown[n];if(!a){a=shown[n]={art:stickArt(),rope:strip(),s:null,st:'',t:0,off:new V(),still:false};scene.add(a.art);}
      n++;if(a.s!==s){a.s=s;a.st='';a.still=false;}if(a.st!==s.st){if(s.st==='fly')a.off.set(grip.x-s.tail.x,grip.y-s.tail.y,grip.z-s.tail.z);a.st=s.st;a.t=0;}else a.t+=dt;
      a.art.visible=a.rope.mesh.visible=true;if(s.drawn)a.art.visible=false;// JAM: (jam-wheels-look.js draws it: bent, broken)
      // It leaves from the hand, and shakes a moment where it struck.
      const k=s.st==='fly'?max(0,1-a.t/.16)**2:0,c=s.d;w.set(c.x,c.y,c.z);
      if(s.st==='in'&&a.t<.6){const b=.09*exp(-a.t*8)*sin(a.t*75);w.x+=b*c.y;w.y-=b*(c.x+c.z)*.7;w.z+=b*c.y;w.normalize();v.set(s.at.x,s.at.y,s.at.z).addScaledVector(w,-R.OUT);}else v.set(s.tail.x,s.tail.y,s.tail.z).addScaledVector(a.off,k);
      a.art.position.copy(v);a.art.quaternion.setFromUnitVectors(up,w);{const d=max(1,v.distanceTo(camera.position)*.12);a.art.scale.set(d,1,d);}
      const own=r&&r.s===s,mineToo=own||f&&f.s===s;if(!mineToo&&s.chain.still&&a.still)continue;
      let pts;
      if(own&&r.swing){
        // Taut: straight from edge to edge.
        const P=[...r.pins,grip],all=pouch.used(r)+max(.1,r.len);pts=[];
        for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],m=max(1,min(26,Math.round(26*R.dist(A,B)/all)));for(let j=0;j<m&&pts.length<CAP-1;j++){const u=j/m;pts.push([A.x+(B.x-A.x)*u,A.y+(B.y-A.y)*u,A.z+(B.z-A.z)*u]);if(pouch.flow&&i===P.length-1)pouch.flow.shape(u,pts[pts.length-1]);/* SWING */}}
        pts.push([grip.x,grip.y,grip.z]);
      }else{
        pts=s.chain.points();
        if(mineToo){const l=pts.length-1,e=pts[l],d=[grip.x-e[0],grip.y-e[1],grip.z-e[2]];for(let i=0;i<9;i++){const u=(1-i/9)**2;for(let j=0;j<3;j++)pts[l-i][j]+=d[j]*u;}pts[0]=v.toArray();}
      }
      a.rope.set(pts);a.still=s.chain.still&&!mineToo;
    }
    for(let i=n;i<shown.length;i++){shown[i].art.visible=shown[i].rope.mesh.visible=false;shown[i].s=null;}
    // Where the stick in hand would go.
    const aim=f?null:pouch.aim();arc.visible=mark.visible=!!aim;
    if(aim){
      const {pts,end:e}=aim,A=pts[0],T=pts.length-1,x=grip.x-A.x,y=grip.y-A.y,z=grip.z-A.z;let m=0;kind.value=e.kind==='stick'||e.kind==='tow'/* BIRD */?0:e.kind==='foe'?2:1;tone.value.fromArray(TONE[kind.value]);
      for(let i=2;i<T&&m<DOTS;i++){const u=(1-i/T)**2;D.array.set([pts[i].x+x*u,pts[i].y+y*u,pts[i].z+z*u],m++*3);}
      D.needsUpdate=true;dots.setDrawRange(0,m);
      mark.position.set(e.at.x,e.at.y,e.at.z);const d=mark.position.distanceTo(camera.position);mark.scale.setScalar(max(.12,d*.05));mark.quaternion.copy(camera.quaternion);
    }
    screen(eEl,!pouch.swinging||S.near?S.near:null,camera);
    stats.ms=performance.now()-t0;stats.drawn=n;
  }
  // line: a scene with a bit of rope in it, for its shader (LIGHT: rope-stick-room.js).
  const line=()=>{const s=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),twine);m.frustumCulled=false;s.add(m);return s;};
  return {view,hand,stats,throwing(){hand.throwing();},grip,line};
}
