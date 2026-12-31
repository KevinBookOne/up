'use strict';
// THE LYING WHEEL in a level (its rules and forms: src/parts/carousel.js; its look on him: carousel-look.js).
// carousel(level, list, o): puts it onto the walking giant, beside whatever stands there: call it once, as the level is made, after giantBolts, giantFoes and tornArmour. It hangs itself round level.demo, level.surface, level.rayHit, level.mayEdge. Nothing else to call.
//   An entry, in the wall's own numbers (journey-rock.js): u, v: the middle of its floor; rest: 1 or -1: on which side its platform rests (+u, -u): there the way goes on; out: m from the wall's face to its axle (else as near as the rock lets it turn); stages: false: without the two timber stages (then the rock itself must have ledges: carouselRules.GATE); wall: 'id', if not level.walls[0].
//   All of one list hang on the same part of him. How one goes along with it is the kit's (parts/kit-play.js): the same as in its test room.
// In shared files one line each, marked // CAROUSEL: full-room.js (level.grips: what his moves do to who holds on to its wood), kit.js, kit-shape.js, kit-play.js (a view that turns softly), level.js, world.js, index.html.
function carousel(level,list,o={}){
  const R=carouselRules,{min,max,abs,hypot,atan2,sqrt}=Math,wall=q=>q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],FREE=1.1;
  const all=list.map((q,i)=>{
    const w=wall(q),S=journeyRock.at(w),rest=q.rest||1,x=[w.s[0]*rest,w.s[1]*rest],turn=atan2(-x[1],x[0]);let out=q.out,most=-1e9;
    // (As near as his rock lets it go round: what stands out farthest where the platform goes by.)
    if(out===undefined){for(let a=-9;a<=9;a+=.75)for(let b=-3.6;b<=4.4;b+=1){const e=sqrt(max(0,(R.OUT+.4)**2-a*a));most=max(most,S.high(q.u+a,q.v+b)+(abs(a)<R.OUT+.4?e:0));}most+=FREE;}else most=S.high(q.u,q.v)+out;
    // (z of its own frame: x turned a quarter: [-x1, x0]; the wall lies the other way than w.n.)
    const at=[w.n[0]*most+w.s[0]*q.u,q.v,w.n[1]*most+w.s[1]*q.u],deep=most-S.high(q.u,q.v)+1.4;return {at,turn,deep,side:w.n[0]*-x[1]+w.n[1]*x[0]>0?-1:1,stages:q.stages!==false,id:'carousel'+i+'/',part:w.part,q};
  });
  const m=R.machine(all),X=partShape(m),away=[0,0,0];let body=null,near=null,p=null,mine=-2,G=null,base=null,off=false,on=false;X.start();
  // SIZE: so far from its axle there is nothing of it; NEAR: so near one is among its boards: then his own surroundings are looked at closely (kit-shape.js: focus).
  const SIZE=max(...X.B.map(b=>b.reach))+1,NEAR=6,A=()=>body?body.S.at:{x:0,y:0,z:0};
  const gap=(x,y,z)=>{let d=1e9;for(const e of m.all)d=min(d,hypot(x-e.at[0],y-e.at[1],z-e.at[2])-SIZE);return d;};
  // Metres to it: a place of that part of him, in its metres. (As far off as d it is not asked for.)
  function F(x,y,z,d=1e9){if(off)return d;const g=gap(x,y,z);if(g>=d)return d;if(g>1.5)return g;return X.F(x,y,z,d);}
  // The kit told in your frame: its metres less the origin you carry along.
  const add=q=>{const a=A();q.x+=a.x;q.y+=a.y;q.z+=a.z;},sub=q=>{const a=A();q.x-=a.x;q.y-=a.y;q.z-=a.z;},here=v=>{const a=A();return [v[0]-a.x,v[1]-a.y,v[2]-a.z];};
  const Y={M:Object.create(X.M),S:X.S,by:X.by,B:X.B,start(){},again:X.again,whose(x,y,z,...a){const o=A();return off?null:X.whose(x+o.x,y+o.y,z+o.z,...a);},go(q,w){add(q);const r=X.go(q,w);sub(q);return r;},slide(q,w,d){add(q);const r=X.slide(q,w,d);sub(q);return r;},way:X.way,axis:X.axis,
    world:(id,v)=>here(X.world(id,v)),own(id,v){const a=A();return X.own(id,[v[0]+a.x,v[1]+a.y,v[2]+a.z]);},focus(x,y,z){const a=A();X.focus(x+a.x,y+a.y,z+a.z);},
    advance(dt,you){const a=A();X.advance(dt,Object.assign(Object.create(you),{x:you.x+a.x,y:you.y+a.y,z:you.z+a.z}));}};
  // (What partPlay hands to the mechanism has to reach it: the same M for both.)
  Y.M=X.M;
  // What is at a place of yours, if his rock is not nearer: {b, f} or null.
  const stone=(x,y,z)=>{off=true;const d=body.F(x,y,z);off=false;return d;};
  function whose(q,most=.2){if(!on)return null;const w=Y.whose(q.x,q.y,q.z,most);return w&&X.S.near<=stone(q.x,q.y,q.z)+.02?w:null;}
  // ---------- what a pick meets ----------
  const surface=level.surface,rayHit=level.rayHit,may=level.mayEdge;
  level.surface=(q,n)=>{const w=whose(q,.3);return w?{kind:!w.f.hold?'bronze':w.f.kind==='rust'?'stone':'wood',tile:-1,lean:n.y<-.3}:surface(q,n);};
  // (A thin thing is held from any side: its way out is towards you: kit.js.)
  level.rayHit=(ray,r={})=>{rayHit(ray,r);if(!on||!(r.dist<3))return r;const a=ray.origin,b=ray.direction,t=r.dist,w=whose({x:a.x+b.x*t,y:a.y+b.y*t,z:a.z+b.z*t},.12);if(!w||!w.f.thin||!w.f.hold)return r;
    let x=-b.x,z=-b.z,l=hypot(x,z);if(l<.05)return r;x/=l;z/=l;const q=X.axis(w),e=hypot(...q)||1,u=q[0]/e,v=q[2]/e,h=u*u+v*v;if(h>.3){const k=(x*u+z*v)/h,c=x-u*k,d=z-v*k,n=hypot(c,d);if(n>.35){x=c/n;z=d/n;}}r.nx=x;r.ny=0;r.nz=z;return r;};
  level.mayEdge=(x,y,z)=>{const w=whose({x,y:y-.05,z},.3);return w?w.f.edge&&level.space.grad(x,y+.03,z)[1]>.88:!may||may(x,y,z);};
  // ---------- his moves ----------
  // A firm pick in its wood holds whatever he does, as in the mast of its test room.
  const STILL=[0,0,0],picks=()=>base?base.climb.state.hands.filter(h=>h.st==='stuck'):[],held=()=>picks().some(h=>h.deep&&h.ferry);
  (level.grips=level.grips||[]).push(v=>{const {drag,blow,heave,front}=v;v.drag=()=>held()?STILL:drag();v.blow=()=>held()?STILL:blow();v.heave=()=>held()?0:heave();v.front=()=>{const l=picks();return l.length>0&&l.every(h=>h.ferry||h.wood)||!!front&&front();};});
  // ---------- the play ----------
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const demo=level.demo;level.demo=(scene,q,fight)=>{
    base=demo(scene,q,fight);p=q;body=level.body;near=body.near;mine=body.part(all[0].part);const was=near.S.more,sound=typeof partSound!=='undefined'?partSound(p):null,moves=body.jolts.M;
    near.S.more=was&&was.part!==mine?was:{part:mine,F(x,y,z,d){return F(x,y,z,was?was.F(x,y,z,d):d);}};if(typeof wheelSound!=='undefined')wheelSound.ready();
    // How one goes along, slips, is pushed aside, lets go: the kit's; its falls, its rests and its walk are not wanted here.
    const L={space:level.space,F:(x,y,z)=>body.F(x,y,z),stone,soft:0,gliding:false};
    G=partPlay(p,{level:L,X:Y,room:{rests:[{x:0,y:-1e7,z:0}],deep:1e9,low:-1e12,walks:false},climb:()=>base.climb,put(){},tell(e,d){if(e==='pushed'||e==='freed')say('ropeBump',.8);else if(e==='loose')say('climbOut');}});X.M.walk=moves;
    if(level.moves){const old=level.moves.on;level.moves.on=(e,d)=>{G.on(e,d);return old(e,d);};}
    X.M.say=(name,v=1,how)=>{if(!sound)return;const h=Array.isArray(how)||typeof how==='string'?{at:how}:how||{},b=typeof h.at==='string'?X.by[h.at]:null;sound.say(name,v,b?here(b.T):h.at?here(h.at):null,h);};
    X.M.dust=(at,n=10)=>{const f=base.fx;if(!f)return;const v=here(at),q={x:v[0],y:v[1],z:v[2]},o={x:0,z:0};f.chips(q,o,min(40,n),{speed:.9,life:1.5,size:.03});f.dust(q,o,n>>1,{size:.14,life:1.5});};
    // (No scar of a pick stays where wood or iron goes on turning: only some chips; a rope stick that sits in it goes round with it.)
    const fx=base.fx;if(fx){const {mark,scratch,chips}=fx;fx.mark=(e,d)=>{const w=d&&d.at&&whose(d.at,.3);if(!w)return mark(e,d);if(['bite','chip','bounce'].includes(e))chips(d.at,d.n,6,{speed:1.4,life:.7,size:.014,tint:w.f.kind==='wood'||w.f.kind==='rope'?[.40,.33,.24]:[.34,.17,.08]});};fx.scratch=(i,a,b,n)=>{if(!whose(b,.3))scratch(i,a,b,n);};}
    const sticks=()=>{for(const s of base.sticks&&base.sticks.state?base.sticks.state.sticks:[])if(s.st==='in'){const w=Y.whose(s.at.x,s.at.y,s.at.z,.3);if(w&&w.b.id.indexOf('still')<0&&X.S.near<stone(s.at.x,s.at.y,s.at.z)+.02){if(s.tail)Y.go(s.tail,w);Y.go(s.at,w);}}};
    // ---------- what one shoots ----------
    const other=level.foes,foes=m.foes(X);
    level.foes={rayHit(a,d){const b=other?other.rayHit(a,d):null;if(!on)return b;const c=A(),h=foes.rayHit([a[0]+c.x,a[1]+c.y,a[2]+c.z],d);return h&&(!b||h.dist<b.dist)?{...h,ferry:true}:b;},shoot(h,how){return h.ferry?foes.shoot(h,how):other.shoot(h,how);}};
    const marks=carousel.marks(scene,m,X,foes,here),look=level.carousel.look=typeof carouselLook!=='undefined'&&level.world?carouselLook(scene,level,m,X,mine):null;
    // ---------- each step ----------
    // He goes DOWN: whoever stands on it is not thrown up: it would go on without him. (One DOWN counts once: carry.js, had.)
    const sinks=()=>moves.S.moves.find(q=>q.m.heave>0&&q.t0<=moves.S.t&&moves.S.t-q.t0<q.m.lands)||null;let idle=0;
    function step(dt){
      on=body.S.here===mine&&!body.S.wait;const a=A(),d=on?gap(p.x+a.x,p.y+a.y,p.z+a.z):1e9;
      if(d>NEAR){if(G.wasOn){G.wasOn=null;G.at[0]=G.at[1]=G.bites[0]=G.bites[1]=null;}for(const h of base.climb.state.hands)h.ferry=false;X.focus(0,-1e6,0);X.advance(dt,{x:0,y:-1e6,z:0,on:[],load:{},hit:{},stands:''});if(sound)sound.step(dt);return;}
      G.body(dt);for(const [i,h] of base.climb.state.hands.entries())h.ferry=h.st==='stuck'&&!!G.at[i]&&['wood','rope'].includes(G.at[i].f.kind);
      if((G.floor||G.part)&&sinks())body.jolts.had=sinks();sticks();if(sound)sound.step(dt);
    }
    let then=performance.now();
    return Object.assign(Object.create(base),{carousel:level.carousel,ferry:G,body(dt){step(dt);return base.body(dt);},drag(dt){if(on&&G.floor)G.free(dt);else if(on&&X.M.push)G.free(dt);if(base.drag)base.drag(dt);},
      halt(){base.halt();if(sound)sound.halt();},view(camera){const f=X.M.far;if(on&&f){const c=Math.cos(p.yaw),s=Math.sin(p.yaw);camera.position.x+=f[0]*.42;camera.position.z+=f[1]*.42;camera.rotation.z-=(f[0]*c-f[1]*s)*.13;camera.rotation.x+=(f[0]*s+f[1]*c)*.05;}/* (what turns draws him outwards: as kit.js) */base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;const seen=!body.S.wait&&body.S.here===mine;marks.view(camera,dt,seen);if(level.carousel.look)level.carousel.look.view(body,seen);}});
  };
  return level.carousel={m,X,all,F,whose,look:null,get on(){return on;},get play(){return G;}};
}

// What one sees where it is hit, and the shine on its blades. X: the kit's shape; at(v): a place of X in the scene.
carousel.marks=(scene,m,X,foes,at=v=>v)=>{
  const R=carouselRules,shine=shotShine(scene,m.all.length*R.BLADES.length),V=new THREE.Vector3(),shoot=foes.shoot;let clock=0;
  foes.shoot=(h,how)=>{const b=h.foe,r=shoot(h,how),id=m.all[b.i].blades[b.j],o=X.world(id,[0,0,0]),s=X.own(id,o.map((v,i)=>v-b.d[i]))[2]<0?-.14:.14;if(typeof game!=='undefined'&&game&&game.fight)game.fight.spark(V.set(...at(X.world(id,[0,R.MID,s]))),'rock',26);X.M.dust(X.world(id,[0,.1,0]),16);return r;};
  return {shine,view(camera,dt,on=true){clock+=dt;m.all.forEach((e,i)=>{const q=X.M.any.wheels[i];e.blades.forEach((id,j)=>shine.set(i*R.BLADES.length+j,at(X.world(id,[0,R.MID,0])),.62,on?Math.min(1,.72+.6*q.lit[j]):0));});shine.view(camera,clock);}};
};
// What its test room adds to the kit's.
carousel.room=(scene,M,level)=>{const k=carousel.marks(scene,level.room,level.X,level.foes);return (camera,dt)=>k.view(camera,dt);};
// To try it: 15 m over the first camp of the great scar (?level=veteran&carousel=1).
carousel.TRY=[{u:315,v:-525,rest:1}];
if(typeof module!=='undefined')module.exports={carousel};
