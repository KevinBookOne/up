'use strict';
// THE WAR BELL: a small bronze bell of the old soldiers, on an iron arm or in a broken frame of timber, with the warm shine of all that one can shoot. A shot from up to 60 m, or a blow of the pick: one long clear stroke; it swings, the ring runs out over the rock as a faint wave of dust.
// It is the ONLY thing that draws creatures away from you (noise.js: a noise of the kind 'bell'): whoever hears it goes to the rock under it and stays there as long as it rings and MORE s longer. The same bell again and again: each time shorter; left alone for FRESH s it is as good as new: its shine tells how good it is just now.
// warBellRules: the numbers; warBell(o): one bell: how it swings, when its clapper knocks, how much it still draws (pure, Node-tested: tests/war-bell-tests.js). warBells(level, list, o): hangs them into any level: a room, the kit's rooms, any part of the walking giant (level-frame.js). How it looks: war-bell-look.js; how it sounds: war-bell-sound.js; its room: war-bell-room.js.
// list: plain places, any number: {u, v: where on the wall (its own numbers: aside, up; m), turn: turned aside (degrees), size (1: .72 m wide), hears: so far off one hears it (m), hang: 0: an iron arm, 1: a broken frame, out: how far before the rock it hangs (m), seed, wall: the wall's id, if it is not the first one}. o: {place(q, u, v, out) -> [x, y, z], out(q, u, v) -> the way out of the rock: for a wall that journey-rock.js does not know}.
const warBellRules=(()=>{
  const {min,max,hypot,sin,cos,sqrt,exp}=Math;
  // NUMBERS: what one may set for each: [least, most, first] (the level editor; clean() keeps them within).
  const NUMBERS={turn:[-60,60,0],size:[.7,1.6,1],hears:[15,90,60],hang:[0,1,0],out:[.9,2.2,1.25],seed:[1,99,1]},clean=q=>{const o={...q};for(const k in NUMBERS){const [a,b,c]=NUMBERS[k],v=+q[k];o[k]=q[k]===undefined||!Number.isFinite(v)?c:max(a,min(b,v));}o.hang=Math.round(o.hang);return o;};
  // Its form (m, size 1), from the ring it hangs by (0): TOP: its crown, LIP: its lower rim, R: half as wide there. MID: its middle; HIT: a shot counts so near to that, and HELP more for each metre it is off; FAR: from how far.
  const TOP=-.17,LIP=-.72,R=.36,MID=-.50,HIT=.50,HELP=.006,FAR=62;
  // RINGS: s one hears it well: so long they come, or stay; MORE: s they stay after that, the first time, the second, each further one; FRESH: s without a stroke, and it counts as the first again. THERE: they are there about so long after the stroke (s): what is left of the ringing then.
  const RINGS=4,MORE=[6,4,2],FRESH=30,THERE=2.5,stays=n=>MORE[min(n,MORE.length-1)]+RINGS-THERE;
  // How it swings: G over its length, DAMP; the clapper by itself; WIDE: how far it can be aside of the bell (rad) before it knocks; KICK: what a bullet gives (rad/s), BLOW: a pick; SOFT: s after a stroke in which its knock is lost in it; KNOCK: slower than that (rad/s) one hears nothing.
  const SWING=19.6,DAMP=.62,HANGS=34,EASY=.8,WIDE=.26,KICK=2.5,BLOW=2.1,SOFT=.55,KNOCK=.5,MOST=.80;
  // The wave of dust over the rock: so far it runs (m), so long one sees it (s); front(t): where it is.
  const WAVE=15,LASTS=2.8,front=t=>WAVE*(1-exp(-1.15*t));
  // Where they gather: on the rock, so far under its lip (m, size 1).
  const UNDER=.75;
  const SHINES=[1,.46,.24];
  return {NUMBERS,clean,TOP,LIP,R,MID,HIT,HELP,FAR,RINGS,MORE,FRESH,THERE,stays,SWING,DAMP,HANGS,EASY,WIDE,KICK,BLOW,SOFT,KNOCK,MOST,WAVE,LASTS,front,UNDER,SHINES};
})();
// One bell, in its own frame: x: aside, y: up, z: out of the rock; 0: the ring it hangs by. o: {size}.
// strike(d: which way it is struck, how: 'gun' | 'pick', off: how far beside its middle, -1..1) -> {n: how often already, stays: s they stay}. step(dt, tug: [x, y, z]: what he pulls at it). a: [x, z]: how far it hangs aside (rad), turns: how far it is turned round; c: the clapper; tail: the end of rope on that; events: {type: 'knock', v}.
// draws(): how much it draws just now, 0..1: what its shine shows; since: s since it was struck; loud(): how loud it still rings, 0..1.
function warBell(o={}){
  const R=warBellRules,{min,max,hypot,ceil,exp,sin,cos,sqrt}=Math,size=o.size||1,S={size,a:[0,0],v:[0,0],turns:0,spin:0,c:[0,0],w:[0,0],tail:[0,0],y:[0,0],n:0,since:1e9,strokes:0,events:[]};
  function strike(d,how='gun',off=0){
    if(S.since>=R.FRESH)S.n=0;const l=hypot(d[0],d[2]),k=(how==='pick'?R.BLOW:R.KICK)/sqrt(size),g=l>.05?1/max(l,.45):0;S.v[0]+=d[0]*g*k;S.v[1]+=d[2]*g*k;S.spin+=1.6*off;
    const n=S.n++,q={n,stays:R.stays(n)};S.since=0;S.strokes++;return q;
  }
  function run(h,ax,az){
    const g=R.SWING/size,gc=R.HANGS/size;S.spin+=(-2.2*S.turns-.7*S.spin)*h;S.turns+=S.spin*h;
    for(let i=0;i<2;i++){const T=i?az:ax;S.v[i]+=(-g*sin(S.a[i])-R.DAMP*S.v[i]+T)*h;S.w[i]+=(-gc*sin(S.c[i])-R.EASY*S.w[i]+T)*h;S.y[i]+=(-34*(S.tail[i]-S.c[i]*.4)-2.6*S.y[i]+T)*h;S.a[i]+=S.v[i]*h;S.c[i]+=S.w[i]*h;S.tail[i]+=S.y[i]*h;}
    const m=hypot(...S.a);if(m>R.MOST){for(let i=0;i<2;i++){const n=S.a[i]/m,v=S.v[i];S.a[i]=n*R.MOST;if(v*n>0)S.v[i]=-.2*v;}}
    // The clapper against its rim: both give, the light one more.
    const x=S.c[0]-S.a[0],z=S.c[1]-S.a[1],r=hypot(x,z);if(r>R.WIDE){const n=[x/r,z/r],v=(S.w[0]-S.v[0])*n[0]+(S.w[1]-S.v[1])*n[1],e=r-R.WIDE;for(let i=0;i<2;i++)S.c[i]-=n[i]*e;if(v>0){for(let i=0;i<2;i++){S.w[i]-=n[i]*v*1.36*.90;S.v[i]+=n[i]*v*1.36*.10;}if(v>R.KNOCK&&S.since>R.SOFT&&S.since<12)S.events.push({type:'knock',v});}}
  }
  function step(dt,tug=[0,0,0]){S.since+=dt;const n=max(1,ceil(dt/.008)),h=dt/n,k=.07/size,x=max(-.9,min(.9,tug[0]*k)),z=max(-.9,min(.9,tug[2]*k));for(let i=0;i<n;i++)run(h,x,z);}
  // A place of the bell (size 1, where it hangs still) as it hangs now.
  function place(p){const s=size,X=sin(S.a[0]),Z=sin(S.a[1]),c=sqrt(max(.05,1-X*X-Z*Z)),y=p[1]*s;return [X*-y+p[0]*s,c*y,Z*-y+p[2]*s];}
  const middle=()=>place([0,R.MID,0]);
  // A ray meets it: metres, or Infinity.
  function hit(p,d){const m=middle(),r=R.HIT*size,x=m[0]-p[0],y=m[1]-p[1],z=m[2]-p[2],t=x*d[0]+y*d[1]+z*d[2];if(!(t>0)||t>R.FAR+r)return Infinity;const e=hypot(x-d[0]*t,y-d[1]*t,z-d[2]*t);return e<r+R.HELP*t?max(0,t-sqrt(max(0,r*r-e*e))*.72):Infinity;}
  function draws(){if(S.since>=R.FRESH||!S.n)return 1;const b=R.SHINES[min(S.n,R.SHINES.length-1)],k=max(0,min(1,(S.since/R.FRESH-.55)/.45));return b+(1-b)*k*k*(3-2*k);}
  const loud=()=>exp(-S.since/1.5),still=()=>{for(const q of [S.a,S.v,S.c,S.w,S.tail,S.y])q.fill(0);S.turns=S.spin=0;S.n=0;S.since=1e9;S.events.length=0;};
  return Object.assign(S,{strike,step,place,middle,hit,draws,loud,still});
}

// ==================== in a level ====================
// level.bells: {list, set(list): others, at once, without loading; fits(entry): '' = a good place, 'rock': there is none to hold it, 'room': it would hang in rock or knock against it, 'far': his rock is not made there yet, 'near': another one hangs there; play: what hangs there now}.
function warBells(level,list,o={}){
  const B=level.bells=level.bells||{list:[],play:null,o:{}};B.list.push(...list);Object.assign(B.o,o);if(B.hung)return level;B.hung=true;
  B.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];B.set=l=>{B.list=l.slice();if(B.play)B.play.make();};B.fits=e=>B.play?B.play.fits(e):'';
  const demo=level.demo;level.demo=(scene,p,fight)=>warBellPlay(scene,p,fight,level,B,demo(scene,p,fight));return level;
}
// To try them out on the walking giant (?level=veteran&bells=1, 2): over the first camp.
warBells.try=(level,n,at=[{du:-7,dv:12},{du:8,dv:22,hang:1}])=>{const q=level.walls[0],c=q.camps[0];return warBells(level,at.slice(0,n).map(({du,dv,...e})=>({u:c.u+du,v:c.v+dv,...e})));};
function warBellPlay(scene,p,fight,level,B,room){
  const R=warBellRules,o=B.o,{sin,cos,min,max,hypot,abs,PI,random}=Math,body=level.body||null,V=THREE.Vector3,at=new V(),place=o.place||((q,u,v,out)=>journeyRock.at(q).place(u,v,out||0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]);
  const moved=()=>body?body.jolts.M:room.play&&room.play.M||room.course&&room.course.M||null,tug=()=>body?body.carry():(M=>M?M.tug():[0,0,0])(moved());
  let all=[],shine=null,old=[];
  function hang(e){
    const q=B.wall(e),n=R.clean(e),H=levelFrame(level,q&&q.part),N0=outward(q,e.u,e.v),l=hypot(N0[0],N0[2])||1,a=n.turn*PI/180,N=[(N0[0]*cos(a)+N0[2]*sin(a))/l,0,(N0[2]*cos(a)-N0[0]*sin(a))/l],X=[N[2],0,-N[0]],root=place(q,e.u,e.v,0);
    const b={e,n,H,N,X,W:[N0[0]/l,0,N0[2]/l],root,O:null,part:q?q.part:null,look:null,deep:0,call:null,at:0};
    b.C=warBell({size:n.size});
    // Its own frame -> his part's metres -> yours, and back. (way: without the place.)
    b.out=v=>[b.O[0]+X[0]*v[0]+N[0]*v[2],b.O[1]+v[1],b.O[2]+X[2]*v[0]+N[2]*v[2]];b.outWay=v=>[X[0]*v[0]+N[0]*v[2],v[1],X[2]*v[0]+N[2]*v[2]];b.in=v=>{const x=v[0]-b.O[0],y=v[1]-b.O[1],z=v[2]-b.O[2];return [x*X[0]+z*X[2],y,x*N[0]+z*N[2]];};b.inWay=v=>[v[0]*X[0]+v[2]*X[2],v[1],v[0]*N[0]+v[2]*N[2]];
    b.from=v=>frameAt(H.fro,b.out(v));b.to=v=>b.in(frameAt(H.to,v));b.toWay=v=>b.inWay(frameWay(H.to,v));b.F=(x,y,z)=>H.F(...b.out([x,y,z]));return b;
  }
  // From a place before the rock straight in: the rock there, or null.
  function rock(H,q,n,from=5,most=9){let t=0;for(let i=0;i<160&&t<most;i++){const v=H.F(q[0]+n[0]*(from-t),q[1],q[2]+n[2]*(from-t));if(v>=H.FAR-.01)return null;if(v<.012)return from-t;t+=max(.012,min(.5,v*.8));}return null;}
  // Where it hangs: before the rock that is really there; how deep the rock is behind each of its irons; where they gather under it.
  function seat(b){
    const {H,N,root,n}=b;if(!H.made(root,3))return false;const k=rock(H,root,b.W);if(k===null)return false;const s=root.map((v,i)=>v+b.W[i]*k);b.O=s.map((v,i)=>v+N[i]*n.out*max(1,n.size*.9));b.O[1]=root[1];
    b.wall=(x,y)=>{const q=b.out([x,y,0]),d=rock(H,q,N,.0,4);return d===null?-n.out:d;};b.back=b.wall(0,0);
    // (The rock may stand out again under it: they sit on what is there.)
    const y=b.O[1]+(R.LIP-R.UNDER)*n.size,c=[root[0],y,root[2]],d=rock(H,c,b.W);b.call=d===null?[s[0]+b.W[0]*.3,y,s[2]+b.W[2]*.3]:c.map((v,i)=>v+b.W[i]*(d+.25));b.foot=d===null?s:c.map((v,i)=>v+b.W[i]*d);return true;
  }
  const near=b=>all.some(c=>c.e!==b.e&&c.part===b.part&&c.O&&hypot(...c.O.map((v,i)=>v-b.O[i]))<1.6);
  function fits(e){const b=hang(e);b.H.turn();if(!b.H.made(b.root,3))return 'far';if(!seat(b))return 'rock';const s=b.n.size;for(const [x,y,z] of [[0,-.1,0],[0,R.LIP,0],[.62,-.6,0],[-.62,-.6,0],[0,-.6,.62],[0,-.6,-.62],[0,.25,0]])if(b.F(x*s,y*s,z*s)<.06)return 'room';if(b.back<-3.2)return 'rock';return near(b)?'near':'';}
  function make(){for(const b of all)if(b.look)b.look.gone();if(shine)scene.remove(shine.mesh);all=B.list.map(hang);shine=typeof shotShine!=='undefined'&&all.length?shotShine(scene,all.length):null;api.list=all;}
  // ---------- struck ----------
  const say=(k,v,q,a)=>{if(typeof warBellSound!=='undefined')warBellSound.say(k,v,q,p,a);};
  function strike(b,h,how){
    const d=b.toWay(h.way),m=b.C.middle(),w=h.own?h.own.map((v,i)=>v-m[i]):[0,0,0],off=max(-1,min(1,(w[2]*d[0]-w[0]*d[2])/(R.R*b.n.size))),q=b.C.strike(d,how,off),g=b.from(m),far=hypot(g[0]-p.x,g[1]-p.y-1.6,g[2]-p.z);
    B.strokes=(B.strokes||0)+1;b.at=0;b.last=q;say('stroke',1,g,{size:b.n.size,far});if(b.look)b.look.struck(h.own?b.from(h.own):g,q);
    at.set(...(h.own?b.from(h.own):g));fight.spark(at,'rock',how==='pick'?14:20);if(room.shake)room.shake.k=max(room.shake.k||0,how==='pick'?.8:.25);
    // THE ONE NOISE THAT DRAWS THEM SOMEWHERE ELSE. (Struck with the pick it is you who is loud: they come to you.)
    if(typeof giantNoise!=='undefined'){if(how==='pick')giantNoise.yours(p,b.n.hears,'bell');else giantNoise.make(frameAt(b.H.fro,b.call),b.n.hears,'bell',q.stays);}
    return q;
  }
  const other=level.foes;
  level.foes={...other,
    rayHit(a,d){let h=other?other.rayHit(a,d):null;for(const b of all){if(!b.O||!b.H.on())continue;const p0=b.to(a),w=b.toWay(d),t=b.C.hit(p0,w);if(t<(h?h.dist:Infinity))h={dist:t,foe:b.C,bell:b,shut:true,way:d.slice?d.slice():[...d],own:p0.map((v,i)=>v+w[i]*t)};}return h;},
    shoot(h,how){if(!h.bell)return other.shoot(h,how);strike(h.bell,h,how==='pick'?'pick':'gun');return false;}};
  // ---------- each step ----------
  // (Its sounds are worked out while the level loads: a third of a second; later no picture waits for them.)
  if(B.list.length&&typeof warBellSound!=='undefined')while(warBellSound.warm());
  let warm=true;function update(dt){
    room.update(dt);if(warm&&typeof warBellSound!=='undefined')warm=warBellSound.warm();if(body&&body.S.wait)return;const T=tug();
    for(const b of all){b.H.turn();if(!b.H.on())continue;if(!b.O){if(seat(b)){if(typeof warBellLook!=='undefined')b.look=warBellLook(scene,level,b);}else continue;}
      b.at+=dt;b.C.step(dt,b.toWay(T));for(const e of b.C.events.splice(0))say('knock',min(1,e.v/3.2),b.from(b.C.middle()),{size:b.n.size});if(b.look)b.look.step(dt);}
  }
  function key(code){if(code==='Minus')for(const b of all)b.C.still();return room.key(code);}
  let then=performance.now(),clock=0;
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);camera.updateMatrixWorld();if(level.lightOf&&level.lightOf.tick)level.lightOf.tick('bells',dt);
    all.forEach((b,i)=>{const on=!!b.O&&b.H.on();if(b.look)b.look.view(camera,dt,on,clock);if(shine)shine.set(i,on?b.from(b.C.middle()):[0,-1e4,0],.40*b.n.size,on?b.C.draws():0);});
    if(shine)shine.view(camera,clock);
  }
  const api=B.play={list:all,make,fits,strike};make();
  return Object.assign(Object.create(room),{update,key,view,bells:api});
}
if(typeof module!=='undefined')module.exports={warBellRules,warBell,warBells};
