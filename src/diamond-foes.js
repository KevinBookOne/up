'use strict';
// WHAT CLIMBS OUT OF THE DIAMOND'S HOLE (diamond.js): the small creatures of the Climbing Room, by its own code (climb-foes.js, latch.js), up the
// shaft, over its rim in every direction, then after you over floor and walls: they never give up and never sleep. And the big one, the drill's
// (limbs.js, its numbers in drill-legs.js), on foot: its three legs come off by a shot each, its middle kills it.
// holeRules: numbers; holePack: the small ones, holeBig: the big ones, holeCrowd: both and the holes' waves (pure, Node-tested);
// holeBigs: the browser side of the big ones (the small ones': climbFoes, which takes holeCrowd's pack for its own).
const holeRules=(()=>{
  // BODIES: made at load, the dead that still lie there too. LIFE: hits it takes to kill one. TIME: their gait's times by this (about 2.9 m/s: you walk 3.3 with a stone in your hands); UP: so much
  // quicker up the shaft; FROM: they start so deep (m); CLEAR: from this far off its middle one goes its own way. APART: between two (m).
  const BODIES=76,LIFE=1,TIME=.55,UP=1.6,FROM=.95,CLEAR=1.5,APART=.5;
  // ROUND: so many at most come near you or are on your view, the others wait HOLD m off (farther than they jump) and close in from all sides;
  // ON: so many at most are on your view or about to jump at it.
  const ROUND=12,ON=5,HOLD=2.7;
  // They keep off an open hole and the stones (m, from the middle).
  const OFF=.62,STONE=.5;
  // The big one: CLIMB: s until it is out and stands, NEXT: so far from the hole's middle (m); VAULT, REST, CRAWL as legsRules' (quicker here: about
  // 1.6 m/s); BODIES; its bite takes DRAIN of your energy (health only where it counts).
  const BIG={BODIES:5,CLIMB:1.7,NEXT:1.25,VAULT:.8,REST:.34,CRAWL:[0,3.4,2.2],YOU:1,APART:1.5,DRAIN:30};
  return {BODIES,LIFE,TIME,UP,FROM,CLEAR,APART,ROUND,ON,HOLD,OFF,STONE,BIG};
})();

// ---------- the small ones ----------
// cfg: {F: the rock, list: the diamonds, box, top, rand}. As foePack's; more: out(q, wave): one starts up the shaft of q; choose(at): once a step, who may come near.
function holePack(cfg){
  const H=holeRules,D=diamondRules,{hypot,min,max,sin,cos,PI}=Math,list=cfg.list,rand=cfg.rand||Math.random,home=list[0];
  const F=D.shafts(cfg.F,list),flat=(v,n)=>{const d=v[0]*n[0]+v[1]*n[1]+v[2]*n[2],w=v.map((x,i)=>x-n[i]*d),l=hypot(...w);return l>1e-3?w.map(x=>x/l):null;};
  // (The net over the rock is made once, with every hole shut.)
  function barred(q,n,c){
    if(!c)return false;
    for(const o of list){
      const r=hypot(q[0]-o.x,q[2]-o.z),y=q[1]-o.y;
      if(D.open(o)){if(r<H.OFF&&y<.6&&!(c.own===o||hypot(c.pos[0]-o.x,c.pos[2]-o.z)<H.OFF))return true;}else if(o.st==='in'&&r<H.STONE&&y<.7)return true;
      if((o.st==='down'||o.st==='home')&&hypot(q[0]-o.at[0],q[2]-o.at[2])<H.STONE-.06&&Math.abs(q[1]-o.at[1])<.7)return true;
    }
    return false;
  }
  function way(c,env){
    const n=c.n,[x,y,z]=c.pos,at=env.at;
    for(const o of list){
      if(!D.open(o))continue;const X=x-o.x,Z=z-o.z,r=hypot(X,Z)||1e-6;if(r>(c.own===o?H.CLEAR+.4:1.3)||y>o.y+.6)continue;
      // In a hole: straight up. Over its rim: outward, each its own way.
      if(r<.8&&(y<o.y-.12||n[1]<.5&&y<o.y+.05))return flat([0,1,0],n)||[X/r,0,Z/r];
      if(c.own===o)return flat([X/r,0,Z/r],n);
      // Round it, not back into it.
      const tx=at[0]-x,tz=at[2]-z,l=hypot(tx,tz)||1,h=(tx*X+tz*Z)/l/r;
      if(r<1.15&&h<-.1&&hypot(at[0]-o.x,at[2]-o.z)>r){const s=Math.sign(tx*Z-tz*X)||1,k=r<.8?.75:.2;return flat([Z/r*s+X/r*k,0,-X/r*s+Z/r*k],n);}
    }
    const d=hypot(x-at[0],y-at[1],z-at[2]);
    if(!c.near&&d<H.HOLD)return null;
    if(d<1.4)return flat([at[0]-x,at[1]-y,at[2]-z],n);
    const h=foes.down(c)||flat([at[0]-x,at[1]-y,at[2]-z],n)||c.dir;
    // No nearer for a while: a step aside.
    if(d<c.best-.25||c.t<c.bestAt){c.best=d;c.bestAt=c.t;}else if(c.t-c.bestAt>1.2){if(c.t-c.bestAt>2.4){c.best=d;c.bestAt=c.t;}return h.map(v=>v+(rand()-.5)*1.6);}
    return h;
  }
  const foes=foePack({F,rand,barred,box:cfg.box,top:cfg.top,cell:.45,time:H.TIME,life:H.LIFE,give:Infinity,reach:60,again:.8,turns:4,way,
    spots:Array.from({length:H.BODIES},()=>({x:home.x+1.3,y:home.y,z:home.z})),
    pace:c=>c.own?H.UP:1,apart:c=>c.own?0:H.APART,rest:c=>c.near||c.own?.03+.04*rand():.15+.25*rand()});
  const all=foes.list,lives=c=>c.st!=='off'&&c.st!=='dead',again=foes.reset;
  // (Every reset: nobody is there.)
  foes.reset=()=>{again();foes.events.length=0;for(const c of all)Object.assign(c,{st:'off',own:null,from:null,wave:0,near:false});};
  let turn=0;
  function out(q,wave){
    const c=all.find(c=>c.st==='off');if(!c)return false;
    // (Each on another side of the shaft than the last.)
    const a=turn++*2.4+rand()*.5,d=H.FROM,r=D.shaft(q,a-q.way,d),p=[q.x+sin(a)*r,q.y-d,q.z+cos(a)*r];
    Object.assign(c,{st:'aggro',t:0,curl:0,back:0,rear:0,zig:rand()<.5?1:-1,glow:[0,0,0],turn:[0,0,0],steps:0,s:0,step:null,wait:0,shockIn:null,struck:false,over:false,air:false,size:.85+.2*rand(),life:H.LIFE,slow:0,
      best:Infinity,bestAt:0,near:false,own:q,from:q,wave,since:0});
    foes.stand(c,p,[0,1,0]);return true;
  }
  function choose(at,dt=0){
    const l=[];let on=0;
    for(const c of all){
      c.near=false;if(!lives(c))continue;if(c.st==='on'){on++;continue;}
      const q=c.own;
      if(q){
        // Over the rim and clear of it. (Until then it does not jump at you.)
        const r=hypot(c.pos[0]-q.x,c.pos[2]-q.z);c.since+=dt;if(c.air||c.st!=='aggro'||r>H.CLEAR&&c.pos[1]>q.y-.1||c.since>4&&r>H.OFF){c.own=null;c.best=Infinity;c.bestAt=c.t;}else{c.t=min(c.t,.2);continue;}
      }
      const w=foes.where(c);l.push([hypot(w[0]-at[0],w[1]-at[1],w[2]-at[2])-(c.st==='crouch'||c.st==='leap'?9:0),c]);
    }
    l.sort((a,b)=>a[0]-b[0]);for(let i=0;i<l.length&&i<H.ROUND-on;i++)l[i][1].near=true;
    // The others do not jump, wherever they lie; nor these, while enough are at it.
    let k=on+l.reduce((n,[,c])=>n+(c.st==='crouch'||c.st==='leap'),0);
    for(const [,c] of l)if(c.st==='aggro'){if(c.near&&k<H.ON){if(c.t>.2)k++;}else c.t=min(c.t,.2);}
  }
  foes.reset();
  return Object.assign(foes,{out,choose,lives,alive:()=>all.reduce((n,c)=>n+lives(c),0),left:(q,wave)=>all.reduce((n,c)=>n+(lives(c)&&c.from===q&&c.wave===wave),0),shaft:F});
}

// ---------- the big ones ----------
// cfg: {F: the rock, floor(x,z,y): the ground there or -Infinity, list: the diamonds, down({pos,n}): the way to you along the rock, rand}.
// update(dt, env {at: your middle, y: your feet, bubble}). list: c: st 'off', 'climb' (out of its hole), 'go'; body: limbs.js'; parts: what a shot can hit.
// events: {type: 'climb','land','step','ready','bite','leg','hurt','dead','stun', c, at}. limbs.js walks on a plane of its own: x and z over SIZE.
function holeBig(cfg){
  const B=holeRules.BIG,G=legsRules,L=limbRules,D=diamondRules,K=G.SIZE,{min,max,hypot,sin,cos,abs,atan2,PI}=Math,rand=cfg.rand||Math.random,NONE=[0,0,0,0];
  const events=[],stats={out:0,legs:0,kills:0,bites:0},ease=D.ease;let clock=0,env={at:[1e3,0,0],y:0,bubble:null};
  const out=g=>[g[0]*K,g[1]*K],into=(x,z)=>[x/K,z/K],mix=(a,b,k)=>a+(b-a)*k;
  const ground=(x,z,y)=>{const f=cfg.floor(x,z,y);return f>y-1.2?f:y;};
  const list=Array.from({length:B.BODIES},(_,id)=>{const c={id,st:'off',body:null,hub:[0,0,0],y:0};Object.defineProperty(c,'parts',{get:()=>c.st==='off'?null:c.hit||(c.hit=parts(c))});return c;});
  const left=c=>c.body.count,lives=c=>c.st==='climb'||c.st==='go',alive=()=>list.reduce((n,c)=>n+lives(c),0);
  // Whether a foot or the body of c may be there.
  function free(c,g){
    const [x,z]=out(g),h=c.hub,f=cfg.floor(x,z,c.y);if(!(abs(f-c.y)<.55)||cfg.F(x,f+.6,z)<.3)return false;
    const near=(X,Z,r)=>{const d=hypot(x-X,z-Z);return d<r&&d<hypot(h[0]-X,h[2]-Z);};
    for(const q of cfg.list){if((D.open(q)||q.st==='in')&&near(q.x,q.z,.62)||(q.st==='down'||q.st==='home')&&near(q.at[0],q.at[2],.55))return false;}
    const a=env.at,b=env.bubble;if(near(a[0],a[2],B.YOU)||b&&near(b.c[0],b.c[2],b.r+.35))return false;
    return !list.some(o=>o!==c&&lives(o)&&near(o.hub[0],o.hub[2],B.APART));
  }
  // One pulls itself out of the hole q, to that side of it where there is most room.
  function come(q){
    const c=list.find(c=>c.st==='off');if(!c)return false;
    let best=null,most=-1e9;for(let i=0;i<12;i++){const a=i*PI/6+rand()*.3,x=q.x+sin(a)*B.NEXT,z=q.z+cos(a)*B.NEXT,f=cfg.floor(x,z,q.y);if(!(abs(f-q.y)<.4))continue;const w=min(1.6,cfg.F(x,f+.7,z))+.35*cos(a-atan2(env.at[0]-q.x,env.at[2]-q.z));if(w>most){most=w;best=[x,z,a];}}
    if(!best)return false;const [x,z,a]=best;
    Object.assign(c,{st:'climb',t:0,q,y:q.y,body:L.body(flipper.walker(into(x,z),a+PI,{rand,side:rand()<.5?1:-1})),more:NONE,arm:-1,far:1,bite:-1,cool:.3,to:[1,0],shockIn:null,stun:false,old:0,spare:0,tough:G.TOUGH});
    place(c);stats.out++;events.push({type:'climb',c});return true;
  }

  // ---------- how it looks now, for flipper's place(): the world over SIZE; heights over the ground ----------
  // extra: how much higher the crawl's hub and feet are than limbs.js has them (as legsPack).
  function extra(c,p){
    const b=c.body,k=b.c&&b.c.kind;if(b.mode==='walk')return NONE;
    if(b.settle){const e=1-ease(b.settle.t/L.SETTLE*2);return c.more.map(v=>v*e);}
    return [k==='worm'?(G.HUMP-1)*max(0,p.hub[1]-L.WORM.LOW):0,...p.feet.map((f,i)=>k==='haul'&&b.legs[i]?(G.ARM-1)*f[1]:0)];
  }
  function pose(c){
    if(c.st==='swell')return c.last.q;
    const b=c.body,p=L.pose(b),up=L.paralysed(b)?NONE:extra(c,p),w=(q,h)=>[q[0],q[1]+h,q[2]],hub=w(p.hub,up[0]),feet=p.feet.map((f,i)=>w(f,up[i+1]));
    if(c.st==='climb'){
      // First its claws over the rim, one after another; then it draws its middle up between them and spreads out.
      const t=c.t/B.CLIMB,o=into(c.q.x,c.q.z),k=D.part;
      feet.forEach((f,i)=>{
        const dx=f[0]-o[0],dz=f[2]-o[1],l=hypot(dx,dz)||1,u=ease(k(t,.02+.11*i,.24+.11*i)),v=ease(k(t,.56+.08*i,.84+.08*i)),r=.6/K;
        const hang=[o[0]+dx/l*(.2/K+(r-.2/K)*u**2),-1.5/K*(1-u)+.55/K*sin(PI*u)*u+.03,o[1]+dz/l*(.2/K+(r-.2/K)*u**2)];
        for(let j=0;j<3;j++)f[j]=mix(hang[j],f[j],v)+(j===1?.35/K*sin(PI*v):0);p.glow[i]=max(p.glow[i],sin(PI*u),sin(PI*v));
      });
      const u=ease(k(t,.2,.62)),v=ease(k(t,.55,1)),h=[o[0],mix(-1.7,.62,u)/K-.05*sin(PI*k(t,.3,.6))/K,o[1]];for(let j=0;j<3;j++)hub[j]=mix(h[j],hub[j],v);
    }
    if(c.bite>=0&&c.arm>=0){
      // The body leans to you, the arm goes up and comes down on you.
      const s=G.strike(c.bite),f=feet[c.arm],far=min(c.far-.3,1.2),lean=.3*s.at-.12*s.up;hub[0]+=c.to[0]*lean;hub[2]+=c.to[1]*lean;hub[1]+=.16*max(s.up,s.at)*(left(c)/3);
      const to=[hub[0]+c.to[0]*far,.6,hub[2]+c.to[1]*far],top=[hub[0]+c.to[0]*.42,.98,hub[2]+c.to[1]*.42];
      for(let i=0;i<3;i++){const a=f[i]+(top[i]-f[i])*s.up;f[i]=a+(to[i]-a)*s.at;}
      p.glow[c.arm]=max(p.glow[c.arm],s.up,s.at);
    }
    for(let i=0;i<3;i++)if(p.gone[i])feet[i]=hub.slice();
    return {...p,hub,feet};
  }
  const drawn=c=>c.st==='swell'?c.last.y:c.st==='climb'?()=>c.q.y/K:(x,z)=>ground(x*K,z*K,c.y)/K;
  function parts(c){
    const P=L.parts(pose(c),drawn(c)),w=q=>q.map(v=>v*K);
    return {core:w(P.core),r:P.r*G.MIDDLE,legs:P.legs.map(l=>l&&l.map(w)),lr:P.lr*K,lrs:P.lrs.map(r=>r*K)};
  }
  function place(c){const h=L.pose(c.body).hub,[x,z]=out([h[0],h[2]]);c.y=ground(x,z,c.y);c.hub=[x,c.y+h[1]*K,z];c.hit=null;}

  // ---------- what it does ----------
  const reach=c=>{const J=L.bite(left(c));return J?J.range*K:0;},off=c=>hypot(c.hub[0]-env.at[0],c.hub[2]-env.at[2]);
  function way(c){
    if(c.stun||off(c)<reach(c)*.72)return null;
    const [x,,z]=c.hub,tx=env.at[0]-x,tz=env.at[2]-z,l=hypot(tx,tz)||1,h=l>3?cfg.down({pos:[x,c.y,z],n:[0,1,0]}):null,m=h?hypot(h[0],h[2]):0;
    // (Along the floor; where the way goes up a wall it stays below you.)
    let a=m>.35?atan2(h[2],h[0]):atan2(tz,tx);if(h&&m<=.35&&l<4)return null;
    if(c.body.mode==='crawl'&&l>4)a+=(c.body.c.cycles+c.id&2?1:-1)*G.WEAVE;
    return [cos(a),sin(a)];
  }
  function step(c,dt){
    const b=c.body,w=b.w,J=L.bite(left(c)),bub=env.bubble,stunned=L.paralysed(b);
    if(!left(c)&&(c.old+=dt)>G.LEFT)return die(c,true);
    if(c.shockIn!==null&&(c.shockIn-=dt)<=0){c.shockIn=null;c.stun=true;c.bite=-1;}
    if(c.stun&&!(b.mode==='walk'&&w.step)){c.stun=false;L.paralyse(b);events.push({type:'stun',c});}
    if(!stunned){
      const safe=bub&&hypot(env.at[0]-bub.c[0],env.at[1]-bub.c[1],env.at[2]-bub.c[2])<bub.r+.3,near=()=>J&&!safe&&off(c)<J.range*K&&abs(env.y-c.y)<1.3;
      c.cool-=dt;
      if(c.bite<0&&c.cool<=0&&!c.stun&&!b.settle&&!(b.mode==='walk'&&w.step)&&near()){
        const h=into(c.hub[0],c.hub[2]),x=env.at[0]/K-h[0],z=env.at[2]/K-h[1],l=hypot(x,z)||1,q=pose(c);c.to=[x/l,z/l];c.far=l;c.bite=0;
        // The leg that is nearest to you strikes.
        let m=Infinity;c.arm=-1;q.feet.forEach((f,i)=>{const d=hypot(f[0]-env.at[0]/K,f[2]-env.at[2]/K);if(b.legs[i]&&d<m){m=d;c.arm=i;}});events.push({type:'ready',c});
      }
      if(c.bite>=0){
        const was=c.bite;c.bite+=dt;if(was<G.HIT&&c.bite>=G.HIT){c.cool=(J||{cool:1}).cool;if(near()){stats.bites++;events.push({type:'bite',c});}}
        if(c.bite>=G.DONE)c.bite=-1;place(c);return;
      }
    }
    // (Going down after a shot, and lying stunned, take their own time.)
    const leg=w.step&&w.step.leg,k=b.settle||stunned||c.stun?1:b.mode==='crawl'?(b.c.kind==='worm'?L.WORM.T:L.HAUL.T)/(B.CRAWL[left(c)]||1):w.step?flipper.STEP_TIME/B.VAULT:flipper.PAUSE/B.REST,n=L.advance(b,dt*k,()=>way(c),g=>free(c,g));
    if(n&&!stunned)events.push({type:'step',c,leg:b.mode==='walk'?leg||0:b.c.cycles%3});
    place(c);
  }
  // Dead it stays as it is, swells and bursts (burst.js); then its place is free.
  function die(c,quiet=false){
    const P=c.parts;c.last={q:pose(c),y:drawn(c),at:P.core.slice(),feet:P.legs.filter(Boolean).map(l=>l[l.length-1].slice())};
    c.body.dead=true;events.push({type:'dead',c,quiet,at:c.last.at});if(!quiet)stats.kills++;c.st='swell';c.pop=0;c.size=1;
  }
  function swell(c,dt){
    const S=burstRules.BIG;c.pop+=dt;c.size=burstRules.swell(c.pop/S.SWELL,S.TO);c.last.q.glow=NONE.slice(1).fill(min(1,c.pop/S.SWELL));
    if(c.pop>=S.SWELL){c.st='off';events.push({type:'burst',c,at:c.last.at,feet:c.last.feet});}
  }
  function update(dt,e){
    clock+=dt;env=e;
    for(const c of list){
      if(c.st==='climb'){c.t+=dt;c.hit=null;if(c.t>=B.CLIMB){c.st='go';place(c);events.push({type:'land',c});}}
      else if(c.st==='go')step(c,dt);else if(c.st==='swell')swell(c,dt);
    }
  }
  function reset(){for(const c of list){c.st='off';c.hit=null;}events.length=0;stats.out=stats.legs=stats.kills=stats.bites=0;}

  // ---------- what meets them ----------
  function rayHit(o,d){let b=null;for(const c of list){if(!lives(c))continue;const h=L.rayHit(c.parts,o,d,b?b.dist:Infinity);if(h&&(!b||h.dist<b.dist))b={dist:h.dist,foe:c,c,part:h.part,big:true};}return b;}
  // A hit on part, worth n: the leg goes; at its middle it dies of TOUGH. True if it is dead.
  function shoot(c,part,n=1){
    if(!lives(c)||part!=='core'&&clock<c.spare)return false;
    if(part==='core'&&(c.tough-=n)>1e-6){events.push({type:'hurt',c,at:c.parts.core.slice()});return false;}
    const was=c.parts,q=L.pose(c.body);c.more=L.paralysed(c.body)?NONE:extra(c,q);const r=L.shoot(c.body,part);if(r.kind==='none')return false;
    if(r.kind==='dead'){die(c);return true;}
    stats.legs++;c.spare=clock+G.SPARE;c.bite=-1;if(!r.count)c.old=0;events.push({type:'leg',c,leg:r.leg,at:was.legs[r.leg][2].slice()});c.hit=null;return false;
  }
  // A bomb went off at {x,y,z}: near it dies, a little farther off the leg nearest to it goes. How many died.
  function blast(at){
    let n=0;for(const c of list){
      if(!lives(c))continue;const q=c.parts.core;
      if(bombRules.kills(at,q)){die(c);n++;}
      else if(hypot(q[0]-at.x,q[1]-at.y,q[2]-at.z)<bombRules.PUSH){const [i]=L.nearestLegs(c.parts,[at.x,at.y,at.z]);if(i!==undefined)shoot(c,i);}
    }
    return n;
  }
  function shock(c0){for(const c of list)if(c.st==='go'){const q=c.parts.core,t=crystalRules.shockReach(hypot(q[0]-c0[0],q[1]-c0[1],q[2]-c0[2]));if(t!==null)c.shockIn=t;}}
  return {list,events,stats,update,reset,come,shoot,rayHit,blast,shock,pose,drawn,ground,alive,left,lives,off,free};
}

// ---------- all of them, and the waves ----------
// cfg: holePack's and holeBig's together, on(what, q): 'rise', 'spent'. breathe(dt, at): the holes, before the small ones' own update (at: your middle); after(dt, env): the big ones.
function holeCrowd(cfg){
  const D=diamondRules,foes=holePack(cfg),big=holeBig({...cfg,down:c=>foes.down(c)}),list=cfg.list,alive=()=>foes.alive()+big.alive();let turn=0;
  function breathe(dt,at){
    // (Each step another hole is the first to ask for room.)
    turn++;for(let i=0;i<list.length;i++){
      const q=list[(i+turn)%list.length];
      D.breathe(q.hole,dt,{left:()=>foes.left(q,1),room:()=>D.MOST-alive(),come:(kind,wave)=>kind==='big'?big.come(q):foes.out(q,wave),on:e=>{if(cfg.on)cfg.on(e,q);}});
    }
    foes.choose(at,dt);
  }
  // A bomb went off at {x,y,z}: how many died.
  function blast(at){
    let n=0;for(const c of foes.list){if(!foes.lives(c)||c.st==='on')continue;const q=foes.where(c),v=[q[0]-at.x,q[1]-at.y,q[2]-at.z],d=Math.hypot(...v)||1;if(bombRules.kills(at,q)&&foes.kill(c,[v[0]/d*4,3,v[2]/d*4]))n++;}
    return n+big.blast(at);
  }
  // What the turret and the flowers see (level.prey): the small ones as foePrey has them; the big one is too big to be eaten.
  const prey=()=>[...foePrey(foes),...big.list.filter(big.lives).map(c=>({foe:c,get at(){return big.lives(c)?c.parts.core:null;},shoot(){big.shoot(c,'core');}}))];
  return {foes,big,breathe,after:(dt,env)=>big.update(dt,env),blast,prey,alive,reset(){foes.reset();big.reset();}};
}

// ---------- the browser side of the big ones ----------
// room: the one under it (feet, fx: climbRoom, bombRoom); shade(q): 0..1: how much light there is at q. view(camera) each frame, after(dt) each step.
function holeBigs(scene,p,fight,level,{big,room,shade}){
  const G=legsRules,B=holeRules.BIG,K=G.SIZE,V=THREE.Vector3,{sin,cos,min,max,hypot,abs,exp}=Math,{list,events}=big,PALER=1.2;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},voice=(k,...a)=>{if(typeof audio!=='undefined'&&audio.latch)audio.latch[k](...a);};
  const space=new THREE.Group();space.scale.setScalar(K);scene.add(space);
  const debris=limbDebris(space,(x,z)=>{const f=level.floorAt(x*K,z*K,2);return (f>-3?f:0)/K;});
  const dark=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
    vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.004*gl_Position.w;}',
    fragmentShader:'varying vec2 u;void main(){gl_FragColor=vec4(.03,.03,.03,.6*(1.-smoothstep(.1,1.,length(u))));}'}),flat=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  const bodies=list.map(()=>{
    const frame=new THREE.Group(),wound={value:0},model=flipper.build(buildPart,{flash:wound,frost:{value:0}}),shadow=new THREE.Mesh(flat,dark),lit={value:1};
    model.group.traverse(m=>{const q=m.isMesh&&m.material;if(!q||q.uniforms.lit)return;q.uniforms.lit=lit;q.fragmentShader=q.fragmentShader.replace('uniform vec3 bounce','uniform float lit;uniform vec3 bounce').replace('vec4(c,fade)','vec4(c*lit,fade)');});
    model.group.traverse(m=>{const a=m.isMesh&&m.geometry.attributes.skin;if(a&&!a.pale){a.pale=true;for(let i=0;i<a.array.length;i++)a.array[i]=min(1.5,a.array[i]*PALER);}});
    frame.add(model.group,shadow);shadow.frustumCulled=false;frame.traverse(m=>{m.frustumCulled=false;});space.add(frame);return {frame,model,shadow,wound,lit};
  });
  // What a falling leg is drawn with, made with the bodies and kept, or the first one would stop the game for a moment.
  const spare=new THREE.Mesh(bodies[0].model.legs[0].mesh.geometry,bodies[0].model.skinMaterial(false));spare.material.transparent=true;spare.frustumCulled=false;space.add(spare);
  let jolt=0,shaken=0,warm=2,t=0;const E=new V(),ROCK=[.36,.32,.25],PALE=[.82,.8,.78],BLOOD=[.42,.05,.07],fx=()=>room.fx;
  const rubble=(at,n,k)=>{if(fx()&&fx().rubble)fx().rubble({x:at[0],y:at[1],z:at[2]},n,k);},dust=(at,n,k)=>{if(fx())fx().dust({x:at[0],y:at[1],z:at[2]},n,k);};
  function draw(c){
    const b=bodies[c.id],q=big.pose(c),y=big.drawn(c);b.model.place(q,y,c.st==='swell'?c.size:1);const h=[c.hub[0],q.hub[1]*K+c.y,c.hub[2]];b.lit.value=c.st==='climb'?shade(h):1;
    const g=y(q.hub[0],q.hub[2]),k=c.st==='climb'?max(0,c.t/B.CLIMB*2-1):1;b.shadow.visible=k>0;
    b.shadow.position.set(q.hub[0],g+.02,q.hub[2]);b.shadow.scale.setScalar(1.8*k*(.4+.2*big.left(c)));
  }
  // A leg that comes off never flies at you, into your view: near you it goes off to where it is seen from you.
  function shed(model,i){
    const d=debris.detach(model,i),x=d.mesh.position.x*K-p.x,z=d.mesh.position.z*K-p.z,r=hypot(x,z)||1,k=(d.v.x*x+d.v.z*z)/r;if(r<6&&k<.8){d.v.x+=x/r*(.8-k);d.v.z+=z/r*(.8-k);}
  }
  function heard(){
    for(const {type,c,leg,at,quiet,feet} of events.splice(0)){
      const q=at||c.hub,x=q[0]-p.x,z=q[2]-p.z,d=hypot(x,q[1]-p.y-1,z),near=1/(1+d*.09),pan=max(-1,min(1,(x*cos(p.yaw)-z*sin(p.yaw))/(d+.5))),b=bodies[c.id];
      if(type==='step'){if(room.feet)room.feet.step(c,leg,x,q[1]-p.y-1,z,p.yaw);if(d<14)dust([q[0],c.y+.15,q[2]],1,{size:.7,speed:.5,alpha:.22,spread:.4});}
      else if(type==='climb'){say('stickKnock',near);voice('chitter',pan,3);rubble([c.q.x,c.q.y+.1,c.q.z],12,{size:.06,speed:2.4,spread:.4,tall:.05,tint:ROCK,life:3,n:new V(0,.6,0)});}
      else if(type==='land'){say('bombFall',.4*near);shaken=max(shaken,.4*near);dust([q[0],c.y+.1,q[2]],8,{size:1.4,speed:2,alpha:.4,spread:.8,tint:[.5,.45,.37]});}
      else if(type==='ready')voice('chitter',pan,3);
      else if(type==='hurt'){b.wound.value=max(b.wound.value,.55);say('hit');fight.spark(E.fromArray(q).clone(),'flesh',14);}
      else if(type==='bite'){say('bite');jolt=1;const s=room.climb&&room.climb.state;if(s)s.stam=max(0,s.stam-B.DRAIN);if(level.hurt)level.hurt(G.BITE,'legs');}
      else if(type==='leg'){draw(c);shed(b.model,leg);b.wound.value=1;say('legSnap');say('hit');fight.spark(E.fromArray(q).clone(),'flesh',22);rubble(q,6,{size:.05,speed:3,spread:.15,tint:BLOOD,life:2});}
      else if(type==='dead'){
        swellFoe({at:q,size:K,until:burstRules.BIG.SWELL});if(!quiet){say('hit');fight.spark(E.fromArray(q).clone(),'flesh',22);}
      }else if(type==='burst')popFoe({at,feet,size:K});
    }
  }
  // A fallen leg does not stay on its end: it tips over until it lies.
  const S=new V(),T=new V(),Q=new THREE.Quaternion();
  function settle(dt){
    for(const d of debris.list){
      if(!d.ground)continue;S.subVectors(d.samples[d.samples.length-1],d.samples[0]).normalize().applyQuaternion(d.mesh.quaternion);if(abs(S.y)<.04)continue;
      T.copy(S).setY(0);if(T.lengthSq()<1e-4)T.set(1,0,0);T.normalize();d.mesh.quaternion.premultiply(Q.setFromUnitVectors(S,T.lerpVectors(S,T,min(1,dt*6)).normalize()));
    }
  }
  function update(dt){heard();debris.update(dt);settle(dt);for(const b of bodies)b.wound.value=max(0,b.wound.value-dt*7);jolt*=exp(-dt*6);shaken*=exp(-dt*7);}
  function view(camera){
    t+=1/60;
    // The first pictures have all of it in them, out of sight: the graphics card makes its shaders then.
    if(warm){warm--;for(const b of bodies){b.frame.visible=true;b.frame.position.y=-300;}spare.position.y=-300;return;}
    spare.visible=false;for(const c of list){const b=bodies[c.id];b.frame.position.y=0;b.frame.visible=c.st!=='off';if(c.st!=='off')draw(c);}
    if(jolt>.01){camera.rotation.z+=.055*jolt*sin(t*33);camera.rotation.x-=.05*jolt;camera.position.y-=.09*jolt;}
    if(shaken>.01)camera.position.y+=.05*shaken*sin(t*52);
  }
  // (As drawn a moment ago, or not at all if you look elsewhere: a leg falls from where it really is.)
  const fresh=()=>{for(const c of list)if(big.lives(c))draw(c);};
  return {space,bodies,debris,view,update,fresh,shoot(h,how){draw(h.foe);const dead=big.shoot(h.foe,h.part,1);heard();return dead;},reset(){debris.clear();jolt=shaken=0;}};
}
