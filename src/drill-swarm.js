'use strict';
// The creatures of the drill's tunnel (drill-place.js): they break out of the rock round the drill and come for you.
// They are the Climbing Room's, by its own code (climb-foes.js, latch.js); here none sleeps and none gives up.
// swarmRules: when, where and how many (pure); swarmPack: the burrows and the creatures (pure, Node-tested);
// drillSwarm: the browser side: bodies, holes, crumbs, sounds, your view.
const swarmRules=(()=>{
  const {hypot,sin,cos,PI}=Math,D=drillPlace;
  // ON: this many on your view at the same time: dead. BY: the most alive after each start, STANDS: while the drill stands,
  // but no new ones in the first REST s of that. GAP: s from one burrow to the next after each start, WAIT: while it stands.
  // EASE: they come so much slower with one, with two on your view. PAIR: how often two come out of one burrow.
  // BODIES: made at load (the dead need theirs for two seconds).
  const ON=3,BY=[4,7,9,12],STANDS=4,REST=2.5,GAP=[2,1.5,1.2,1.08],WAIT=3.8,EASE=[1,.45,.25],PAIR=[.15,.3,.4,.45],BODIES=16;
  // OPEN: a burrow opens with the tip this far past it (m); NEAR, FAR: this far from your eyes; BACK: how often behind you.
  // CLOSED: the creatures keep this far behind the tip, KEEP: this far off the machine.
  const OPEN=[3.5,14],NEAR=2.6,FAR=10.5,BACK=.2,CLOSED=3,KEEP=.3;
  // CRACK: s from the first crack to the hole; SECOND: to the next one out of it; GROW: until one is all out; AGAIN: until
  // more come out of an old hole. HOLE: its radius (m). FLED: at the end all are gone or dead within this (s).
  const CRACK=.8,SECOND=.5,GROW=.5,AGAIN=5,HOLE=.33,FLED=1.8;
  // How many starts the drill has had, by its tip.
  const leg=front=>D.STOPS.filter(s=>front>s+1e-3).length;
  // The most alive now. since: s it has stood.
  function most(phase,front,since){
    const l=leg(front);if(!l)return 0;
    return phase==='runs'?BY[l-1]:phase==='still'&&since>=REST?STANDS:0;
  }
  const dead=on=>on>=ON;
  // The burrows: places all along the finished tunnel, low on both walls, high on them and in the vault: {x,y,z,n: out of the rock}.
  const TURNS=[-14,192,72,14,150,104,-6,172,38,186,88,2,132,60,178,118,-10,160,50,24];
  function burrows(F=(x,y,z)=>D.open(x,y,z,D.END)){
    const l=[],e=.12;
    for(let i=0,x=20.8;x<D.END-OPEN[0]-.4;i++,x+=.58){
      const a=TURNS[i%TURNS.length]*PI/180,u=sin(a),v=cos(a),y0=D.Y+1.5;let t=.3,d;
      while((d=F(x,y0+u*t,D.Z+v*t))>.004&&t<8)t+=Math.max(.006,d*.8);
      const y=y0+u*t,z=D.Z+v*t,n=[F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)],k=hypot(...n)||1;
      l.push({i:l.length,x,y,z,n:n.map(c=>c/k)});
    }
    return l;
  }
  // Which one is next: ahead of you and beside you, now and then behind you; new ones before old holes. b.rest: s until it may.
  // Nobody hides from them far back: then it is the nearest to you. p: {x,y,z: your eyes, yaw}; back: none behind you now.
  function choose(list,front,p,rand,back=true){
    const ahead=[],behind=[];let far=null,m=Infinity;
    for(const b of list){
      if(b.rest>0||b.left||b.x>front-OPEN[0]||b.x<front-OPEN[1])continue;
      const x=b.x-p.x,z=b.z-p.z,d=hypot(x,b.y-p.y,z);if(d<NEAR||D.machine(b.x,b.y,b.z,front)<.75)continue;
      if(d>FAR){if(d<m){m=d;far=b;}continue;}
      (-sin(p.yaw)*x-cos(p.yaw)*z<-.25*hypot(x,z)?behind:ahead).push(b);
    }
    const l=behind.length&&back&&(!ahead.length||rand()<BACK)?behind:ahead,fresh=l.filter(b=>!b.open),q=fresh.length&&rand()<.8?fresh:l;
    return q[rand()*q.length|0]||(behind.length?null:far);
  }
  return {ON,BY,STANDS,REST,GAP,WAIT,EASE,PAIR,BODIES,OPEN,NEAR,FAR,BACK,CLOSED,KEEP,CRACK,SECOND,GROW,AGAIN,HOLE,FLED,leg,most,dead,burrows,choose};
})();

// cfg: {F: metres to what is solid now, also the machine or not, rand}. Points are [x,y,z].
// update(dt,env,{phase,front,live}): env: foePack's, with yaw; live false: no new ones. foes: the foePack; holes: the burrows,
// k: 0..1 how far it is cracked, open: 0..1. events: {type: 'crack','crumb','break','flee', b}; the creatures' own: foes.events.
function swarmPack(cfg){
  const S=swarmRules,D=drillPlace,{hypot,max,min}=Math,rand=cfg.rand||Math.random;
  // The net over the rock is made once, on the finished tunnel; what is closed yet and the machine's place are barred.
  // TRUE: the tunnel's field gives about two thirds of the real distance at its walls; foePack wants to know if there is room.
  const TRUE=1.35;let front=D.END,making=true;
  const F=(x,y,z)=>{if(making)return TRUE*D.open(x,y,z,D.END);const d=TRUE*cfg.F(x,y,z);return x>front-D.LONG-2?min(d,D.machine(x,y,z,front)):d;};
  const holes=S.burrows().map(b=>({...b,k:0,open:0,t:0,rest:0,left:0,next:0}));
  const foes=foePack({F,rand,box:{x0:D.SHUT-1,x1:D.END-2,y0:D.Y-.8,y1:D.Y+6.4,z0:D.Z-5.4,z1:D.Z+5.4},
    barred:(q,n)=>!making&&(q[0]>front-S.CLOSED||D.machine(q[0],q[1],q[2],front)<S.KEEP),spots:Array.from({length:S.BODIES},(_,i)=>holes[i])});
  const list=foes.list,events=[],stats={out:0,most:0};
  let since=0,wait=0,ran=false,fled=-1;
  const lives=c=>c.st!=='off'&&c.st!=='dead',alive=()=>list.reduce((n,c)=>n+lives(c),0)+holes.reduce((n,b)=>n+b.left,0);
  function reset(){
    making=true;foes.reset();making=false;foes.events.length=events.length=0;for(const c of list)c.st='off';
    for(const b of holes)b.k=b.open=b.t=b.rest=b.left=b.next=0;
    since=0;wait=.6;ran=false;fled=-1;stats.out=stats.most=0;
  }
  // One comes out of a hole: small and curled up, it grows and spreads as it crawls (it lands there as one that falls does).
  function out(b){
    const c=list.find(c=>c.st==='off');if(!c)return false;
    const p=[b.x,b.y,b.z],n=b.n.slice(),a=Math.abs(n[1])<.9?[0,1,0]:[1,0,0],k=a[0]*n[0]+a[1]*n[1],dir=a.map((v,i)=>v-n[i]*k),l=hypot(...dir);
    Object.assign(c,{st:'fall',t:1,curl:1,back:0,rear:0,zig:rand()<.5?1:-1,glow:[0,0,0],steps:0,s:0,step:null,wait:0,shockIn:null,struck:false,over:false,
      air:true,grips:true,size:.15,age:0,p,v:[0,0,0],turn:[0,0,0],n,up:n,dir:dir.map(v=>v/l),best:Infinity,bestAt:0,end:0,fell:false});
    stats.out++;return true;
  }
  function dig(dt,env,st){
    const m=fled<0&&st.live!==false?S.most(st.phase,front,since):0,l=S.leg(front),runs=st.phase==='runs';
    if(runs&&!ran)wait=min(wait,1);ran=runs;since=runs?0:since+dt;wait-=dt*S.EASE[min(2,foes.on())];
    for(const b of holes){
      if(b.rest>0)b.rest-=dt;
      if(!b.left){if(b.k>0&&!b.open)b.k=max(0,b.k-dt);continue;}
      b.t+=dt;
      if(b.t<S.CRACK){const u=b.t/S.CRACK;if(((u*4)|0)>(((b.t-dt)/S.CRACK*4)|0))events.push({type:'crumb',b});b.k=max(b.k,u);continue;}
      if(!b.broken){b.broken=true;b.k=1;b.next=0;events.push({type:'break',b});}
      if((b.next-=dt)<=0&&out(b)){b.left--;b.next=S.SECOND;if(!b.left)b.rest=S.AGAIN;}
    }
    for(const b of holes)if(b.k>=1&&b.open<1)b.open=min(1,b.open+dt/.12);
    if(!m||wait>0)return;
    const n=alive();stats.most=max(stats.most,n);if(n>=m)return;
    const e=env.eye,b=S.choose(holes,front,{x:e[0],y:e[1],z:e[2],yaw:env.yaw||0},rand,!holes.some(b=>b.left&&b.back));
    if(!b){wait=.2;return;}
    b.left=n+1<m&&rand()<S.PAIR[l-1]?2:1;b.t=0;b.broken=false;b.back=-Math.sin(env.yaw||0)*(b.x-e[0])-Math.cos(env.yaw||0)*(b.z-e[2])<0;
    wait=(runs?S.GAP[l-1]:S.WAIT)*(.7+.6*rand());events.push({type:'crack',b});
  }
  function update(dt,env,st){
    front=st.front;dig(dt,env,st);
    if(fled>=0){
      // Away from the light, down the tunnel; one by one they drop or are gone into a hole.
      fled+=dt;const x=max(D.SHUT+3,env.at[0]-16),at=[x,D.Y+.6,D.Z];env={...env,at,eye:at,y:D.Y,v:[0,0,0]};
      for(const c of list)if(lives(c)&&fled>=c.end){
        if(!c.air&&holes.some(b=>b.open&&hypot(b.x-c.pos[0],b.y-c.pos[1],b.z-c.pos[2])<.8)){c.size-=dt*5;if(c.size<=.05)c.st='off';}
        else{c.fell=true;foes.kill(c,[rand()-.5,1,rand()-.5]);}
      }
    }
    foes.update(dt,env);
    for(const c of list){
      if(!lives(c)||c.st==='on')continue;
      c.age+=dt;if(fled<0)c.size=min(1,.15+.85*c.age/S.GROW);
      if(c.st==='sleep'){c.st='aggro';continue;}// (None sleeps here, however far you are.)
      if(c.air)continue;
      // On the machine, which moves: it hops off. Its rock gone from under it: it falls.
      const m=D.machine(c.pos[0],c.pos[1],c.pos[2],front)<.12;
      if(m||F(...c.pos)>.15)Object.assign(c,{st:'fall',t:0,step:null,air:true,grips:true,wait:0,over:false,p:c.pos.map((v,i)=>v+c.n[i]*.2),v:m?[-3,1.5,c.pos[2]<D.Z?-1.5:1.5]:[0,0,0],turn:[0,0,0]});
    }
    for(let i=foes.events.length-1;i>=0;i--)if(foes.events[i].type==='sleep')foes.events.splice(i,1);
  }
  // The end: no more come; those alive run off or drop dead. (Yours to take off your view first: foes.shed.)
  function flee(){
    if(fled>=0)return;fled=0;for(const b of holes)b.left=0;
    for(const c of list)c.end=.25+rand()*(S.FLED-.35);
    events.push({type:'flee'});
  }
  // A bomb went off at {x,y,z}.
  function blast(at){
    let n=0;for(const c of list){if(!lives(c)||c.st==='on')continue;const q=foes.where(c),v=[q[0]-at.x,q[1]-at.y,q[2]-at.z],d=hypot(...v)||1;if(bombRules.kills(at,q)&&foes.kill(c,[v[0]/d*4,3,v[2]/d*4]))n++;}
    return n;
  }
  reset();
  return {foes,holes,events,stats,F,update,reset,flee,blast,alive,get fled(){return fled>=0;}};
}

// ---------- the browser side ----------
// The holes: cracks that run out over the rock, then a dark hole with a broken edge. One mesh, made at load; draw() only sets
// how far each one is. Dark lines on the rock, laid over it (4 cm nearer to you), so they fit whatever draws the rock.
function swarmHoles(scene,holes){
  const {sin,cos,PI}=Math,D=drillPlace,S=swarmRules,RINGS=[0,.14,.24,.33,.42,.54,.7,.9],N=18;
  const pos=[],at=[],idx=[],F=(x,y,z)=>D.open(x,y,z,D.END),n4=Math.ceil(holes.length/4);
  for(const b of holes){
    // Two ways along the rock, the second one as far up as it goes.
    const n=b.n,up=Math.abs(n[1])<.9?[0,1,0]:[1,0,0],k=up[0]*n[0]+up[1]*n[1]+up[2]*n[2];let v=up.map((c,i)=>c-n[i]*k);const l=Math.hypot(...v);v=v.map(c=>c/l);
    const u=[v[1]*n[2]-v[2]*n[1],v[2]*n[0]-v[0]*n[2],v[0]*n[1]-v[1]*n[0]],o=pos.length/3;
    RINGS.forEach((r,j)=>{for(let i=0;i<N;i++){
      const a=i/N*2*PI,p=cos(a)*r,q=sin(a)*r,x=b.x+u[0]*p+v[0]*q,y=b.y+u[1]*p+v[1]*q,z=b.z+u[2]*p+v[2]*q;let s=.25;
      for(let m=0;m<14;m++)s-=F(x+n[0]*s,y+n[1]*s,z+n[2]*s)*1.2;s=Math.max(-.25,s)+.012;
      pos.push(x+n[0]*s,y+n[1]*s,z+n[2]*s);at.push(p,q,b.i);
      if(j<RINGS.length-1){const c=o+j*N+i,d=o+j*N+(i+1)%N;idx.push(c,d,c+N,d,d+N,c+N);}
    }});
  }
  const g=new THREE.BufferGeometry(),K=Array.from({length:n4},()=>new THREE.Vector4()),O=Array.from({length:n4},()=>new THREE.Vector4());
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('at',new THREE.Float32BufferAttribute(at,3));g.setIndex(idx);
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{K:{value:K},O:{value:O}},
    vertexShader:`attribute vec3 at;uniform vec4 K[${n4}],O[${n4}];varying vec4 q;varying float seed;
      void main(){int i=int(at.z+.5);vec4 a=K[i/4],b=O[i/4];int j=i-i/4*4;q=vec4(at.xy,j==0?a.x:j==1?a.y:j==2?a.z:a.w,j==0?b.x:j==1?b.y:j==2?b.z:b.w);seed=at.z*1.7;
        vec4 e=viewMatrix*vec4(position,1.);e.xyz*=1.-.04/length(e.xyz);gl_Position=q.z>0.?projectionMatrix*e:vec4(0.,0.,9.,1.);}`,
    fragmentShader:`varying vec4 q;varying float seed;
      float h(float n){return fract(sin(n*91.3+seed*7.7)*4375.5);}
      void main(){
        float r=length(q.xy),a=atan(q.y,q.x),R=${S.HOLE.toFixed(2)}*(1.+.16*sin(a*3.+seed*3.)+.13*sin(a*5.-seed)+.07*sin(a*11.+seed*5.)),c=0.;
        // The cracks: seven crooked rays, and round the piece that will fall out.
        for(int i=0;i<7;i++){float f=float(i),w=(f+.7*h(f))*.8976+.3*sin(r*13.+f*2.4+seed)*smoothstep(.03,.2,r),l=(.5+.4*h(f+9.))*q.z,d=a-w;
          if(cos(d)>0.&&r<l)c=max(c,1.-smoothstep(.55,1.,r*abs(sin(d))/(.01+.022*(1.-r/l))));}
        c=max(c,smoothstep(.45,.8,q.z)*(1.-smoothstep(.5,1.,abs(r-R)/.017)));
        float o=R*(.35+.65*q.w),in_=q.w>0.?1.-smoothstep(o-.03,o,r):0.;
        // Its inside: a little of the broken edge can be seen, below more than above.
        vec3 k=vec3(.014,.012,.012)+vec3(.15,.125,.1)*smoothstep(o-.1,o-.02,r)*(.3+.7*max(0.,-q.y/max(r,.01)));
        float f=max(in_,c*.88);if(f<.02)discard;gl_FragColor=vec4(mix(vec3(.02,.017,.015),k,in_),f);
      }`}));
  mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;scene.add(mesh);
  return {mesh,draw(){let any=false;for(const b of holes){if(b.k>0)any=true;K[b.i>>2].setComponent(b.i&3,b.k);O[b.i>>2].setComponent(b.i&3,b.open);}mesh.visible=any;}};
}

// o: {F: metres to what is solid now (level.F), front(): the tip's x, inner: the play under this, with the Climbing Room's cover}.
// update(dt,{phase,front,live}) each step, view(camera) each frame, reset() with the part, flee() as the last rock falls,
// blast(at) for each bomb that goes off. on: how many on your view; dead: too many. foes: as level.foes.
function drillSwarm(scene,p,fight,o){
  const S=swarmRules,V=THREE.Vector3,{sin,cos,min,max,hypot,random}=Math,inner=o.inner||{},cover=inner.cover;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},voice=(k,...a)=>{if(typeof audio!=='undefined'&&audio.latch)audio.latch[k](...a);};
  const swarm=swarmPack({F:o.F}),pack=swarm.foes,holes=swarmHoles(scene,swarm.holes),{bodies,draw}=foeBodies(scene,pack);
  // (The climb's own ear for their feet: two of them would silence each other.)
  const own=!inner.feet&&typeof audio!=='undefined'&&audio.creatureFeet?audio.creatureFeet():null,heard=foeHeard({pack,p,fight,cover,feet:inner.feet||own});
  const crystal=()=>typeof game!=='undefined'&&game?game.crystal:null,eyeY=()=>p.y+(p.eye||1.68);
  // Stones and dust: bombRoom's (bomb.js); without them, none.
  const fx=[inner.blasts,inner.fx].find(f=>f&&f.rubble),ROCK=[.36,.32,.25];
  const stones=(b,n,k)=>{if(fx)fx.rubble({x:b.x+b.n[0]*.1,y:b.y+b.n[1]*.1,z:b.z+b.n[2]*.1},n,{tint:ROCK,n:new V(...b.n),spread:.2,life:3,...k});};
  const dust=(b,n,k)=>{if(fx)fx.dust({x:b.x+b.n[0]*.15,y:b.y+b.n[1]*.15,z:b.z+b.n[2]*.15},n,{tint:[.36,.32,.26],n:new V(...b.n),spread:.2,...k});};
  const stats={step:0,draw:0,most:0,steps:0};let bubbles=null;

  // What the burrows do: ticks and crumbs where one will open, then the rock breaks out.
  function dug(at){
    for(const {type,b} of swarm.events.splice(0)){
      if(type==='flee'){voice('chitter',0,3);continue;}
      const x=b.x-at[0],z=b.z-at[2],d=hypot(x,b.y-at[1],z),loud=min(1,1.6/(1+d*.3)),pan=max(-1,min(1,(x*cos(p.yaw)-z*sin(p.yaw))/(d+.5)));
      if(type==='break'){say('bombSmash',.6*loud);say('stickKnock',loud);voice('chitter',pan,3*loud);stones(b,14,{size:.075,speed:3.4});dust(b,6,{size:.8,speed:2.2,alpha:.5});}
      else{if(type==='crack')say('climbCrumble',0);for(let i=0;i<2;i++)voice('tap',pan+random()*.2-.1,(4+3*random())*loud);say('stickKnock',.5*loud);stones(b,type==='crack'?3:4,{size:.05,speed:1.1});dust(b,1,{size:.5,speed:.8,alpha:.3});}
    }
  }
  // Off your view, to a side of where you look; wait: s until it comes again.
  function letGo(c,wait=null){
    const a=p.yaw+(random()<.5?1.3:-1.3),k=1.6+random();pack.shed(c,[p.x,eyeY()-.15,p.z],[-sin(a)*k,.4,-cos(a)*k]);if(wait!==null){c.wait=wait;c.grips=false;}
  }
  const clinging=()=>pack.list.filter(c=>c.st==='on');
  // Q: those on you are thrown out as the bubble forms (the climb does so with its own). Its burst: all near it are stunned.
  function bubble(){
    const c=crystal(),n=c?c.state.deployed:0,q=c&&c.bubble;
    if(bubbles!==null&&n>bubbles&&pack.cast([p.x,eyeY(),p.z],p.yaw,crystalRules.RADIUS)&&cover)cover.throwOff();
    bubbles=n;return q?{c:q.c,r:q.r}:null;
  }
  addEventListener('crystal-shock',e=>{const l=clinging();for(const c of l)letGo(c,crystalRules.PARALYSE);if(l.length&&cover)cover.clear();pack.shock(e.detail.c);});

  function update(dt,st){
    const t0=performance.now(),at=[p.x,p.y+.95,p.z],b=bubble();
    swarm.update(dt,{at,y:p.y,v:[p.vx,p.vy,p.vz],eye:[p.x,eyeY(),p.z],yaw:p.yaw,bubble:b},{live:true,...st,front:st.front??o.front()});
    dug(at);
    // (Those that drop dead at the end were not hit by you.)
    if(swarm.fled)pack.events.splice(0,1e9,...pack.events.filter(e=>e.type!=='kill'||!e.c.fell||voice('thud')));
    heard(at);if(own)own.hear(dt);
    stats.step=performance.now()-t0;stats.steps++;stats.most=max(stats.most,stats.step);
  }
  function view(camera){const t0=performance.now();draw(camera);holes.draw();stats.draw=performance.now()-t0;}
  function reset(){swarm.reset();if(cover)cover.clear();if(own)own.hush();bubbles=null;stats.most=0;}
  function flee(){for(const c of clinging())letGo(c,.1);if(cover)cover.throwOff();swarm.flee();}
  // halt(): the game stands still.
  return {pack,swarm,bodies,holes,update,view,reset,flee,look(){},halt(){if(own)own.hush();},blast:swarm.blast,shed:pack.shed,stats,
    foes:{rayHit(a,d){const h=pack.rayHit(a,d);return h&&{...h,swarm:true};},shoot(h){return pack.kill(h.foe,[-sin(p.yaw)*2,1,-cos(p.yaw)*2]);}},
    get on(){return pack.on();},get dead(){return S.dead(pack.on());},get alive(){return swarm.alive();}};
}
