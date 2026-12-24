'use strict';
// THE WORM IN THE DRILL'S TUNNEL (drill-place.js): from the second reboot on one at a time digs up out of the finished tunnel's
// rock some way off, comes for you along walls and floor and leaps, as in its own room (worm.js, worm-art.js, audio.worms: as they are).
// drillWormRules: when and where; drillWormPack: wormPack in a tunnel that grows, with a machine in it (both pure, Node-tested);
// drillWorm: the browser side: its look, its sounds, your shots at it, its bite.
const drillWormRules=(()=>{
  const {hypot,abs,max,sin,cos}=Math,D=drillPlace;
  // FROM: the reboot it comes with; WAIT: s from that start until the first one, NEXT: from when one is gone to the next.
  // QUIET: s after a stop, in which it only goes round you (as while you work the ring), ROUND: this far off (m). BITE: what it takes.
  const FROM=2,WAIT=2.5,NEXT=5,QUIET=3,ROUND=3.3,BITE=25;
  // ROOM: so much tunnel it needs before you to come up there (m). X0: it never goes nearer to the shaft (x); BACK: nor, digging
  // about, nearer to the machine's back (m); FAR: it stays this near to you, toward the shaft and toward the drill. UNDER: it can dig
  // in the floor below the machine. OFF: the machine throws it back from here (m). GONE: s, once it flees.
  const ROOM=8,X0=34.5,BACK=.6,FAR=[14,9],UNDER=.35,OFF=.24,GONE=.6;
  // How often the drill has been started again.
  const reboot=front=>D.STOPS.filter(s=>front>s+1e-3).length-1;
  // Metres to the machine as the worm meets it.
  function machine(x,y,z,front){
    const a=max(front-D.LONG-x,x-front+.5),b=max(abs(z-D.Z)-D.WIDE/2,y-D.Y-D.HIGH,D.Y+UNDER-y);return a>0||b>0?hypot(max(a,0),max(b,0)):max(a,b);
  }
  // Behind the gun in your hands, low on the right, you see nothing: is q (from your eye e, a hand's breadth off) in its way?
  function gun(x,y,z,e){
    const a=x-e.eye[0],b=y-e.eye[1],c=z-e.eye[2],l=a*a+b*b+c*c;if(l>.04||l<.01)return false;
    const u=e.yaw||0,v=e.pitch||0,k=-sin(u)*a-cos(u)*c,right=cos(u)*a-sin(u)*c,ahead=k*cos(v)+b*sin(v),up=b*cos(v)-k*sin(v);
    return ahead>0&&right>ahead*-.14&&up<ahead*-.05;
  }
  return {FROM,WAIT,NEXT,QUIET,ROUND,BITE,ROOM,X0,BACK,FAR,UNDER,OFF,GONE,reboot,machine,gun};
})();

// cfg: {rock: metres to the rock as it is now, without the machine, rand}. Points are [x,y,z].
// update(dt,env,{phase,front,live,ring}): env: wormPack's; live false: no new ones, none leaps; ring: you work the dynamo.
// pack: the wormPack; w: the one there is, or null; events: pack's; flee(): no more, it is gone; blast(at): a bomb at {x,y,z}.
function drillWormPack(cfg){
  const S=drillWormRules,D=drillPlace,{hypot,max,min}=Math,rand=cfg.rand||Math.random;
  const FAR={at:[0,-1e4,0],eye:[0,-1e4,0],yaw:0,pitch:0,v:[0,0,0],y:-1e4,hang:null,run:false,noise:99,bubble:null},own={...FAR},HOLD={c:[0,0,0],r:S.ROUND};
  // The net over the rock is made once, on the finished tunnel; it only goes where that is open by now.
  let front=D.END,making=true;
  const F=(x,y,z)=>{
    if(making)return D.open(x,y,z,D.END);
    const d=cfg.rock(x,y,z);return S.gun(x,y,z,own)?-1:x>front-D.LONG-2?min(d,S.machine(x,y,z,front)):d;
  };
  const pack=wormPack({F,rand,box:{x0:S.X0,x1:D.END-2,y0:D.Y-.8,y1:D.Y+6.4,z0:D.Z-5.6,z1:D.Z+5.6}});
  // pack.main: the places it chooses from: of all (from west to east) those round you and behind the machine.
  const {list,events,nodes,main}=pack,all=main.slice().sort((a,b)=>nodes[a].p[0]-nodes[b].p[0]),xs=Float64Array.from(all,i=>nodes[i].p[0]);let lo=-1,hi=-1;
  const first=x=>{let a=0,b=xs.length;while(a<b){const m=(a+b)>>1;if(xs[m]<x)a=m+1;else b=m;}return a;};
  function range(x){
    const to=max(S.X0+6,min(front-D.LONG-S.BACK,x+S.FAR[1])),l=first(min(x-S.FAR[0],to-10)),h=first(to);if(l===lo&&h===hi)return;
    lo=l;hi=h;main.length=0;for(let i=l;i<h;i++)main.push(all[i]);
  }
  const alive=()=>list.find(w=>w.st!=='gone')||null,out=w=>w.st==='leap'||w.st==='dive'&&(w.air||w.stun>0);
  let wait=S.WAIT,still=9,fled=-1;
  // None there (wormPack itself always has one).
  function none(){for(const w of list){w.st='gone';w.t=0;w.back=Infinity;w.air=false;w.stun=0;}}
  function reset(){
    making=true;lo=hi=-1;main.length=0;for(const i of all)main.push(i);pack.reset();making=false;none();
    for(const q of pack.trail)q.on=false;for(const q of pack.holes)q.on=false;events.length=0;wait=S.WAIT;still=9;fled=-1;front=D.PRE;
  }
  // In the air it does not go through the machine: it knocks against it and falls.
  function off(w){
    if(w.st!=='dive'||!w.air||w.stun>0)return;const p=w.head,d=D.machine(p[0],p[1],p[2],front);if(d>S.OFF)return;
    const g=.02,q=p.slice(),n=q.map((v,i)=>{q[i]=v+g;const a=D.machine(q[0],q[1],q[2],front);q[i]=v-g;const b=D.machine(q[0],q[1],q[2],front);q[i]=v;return a-b;}),l=hypot(...n)||1,k=(w.vel[0]*n[0]+w.vel[1]*n[1]+w.vel[2]*n[2])/l;
    if(k<0)for(let j=0;j<3;j++)w.vel[j]=(w.vel[j]-n[j]/l*k*1.3)*.7;
  }
  function update(dt,env,st){
    front=st.front;still=st.phase==='still'?still+dt:st.phase==='runs'?0:9;range(env.at[0]);
    let w=alive();
    if(fled<0&&!w&&st.live!==false&&(st.phase==='runs'||st.phase==='still')&&S.reboot(front)>=S.FROM&&(wait-=dt)<=0){
      // It comes up some way off, in your sight if there is room before you, else behind you.
      const x=env.at[0],east=Math.sin(env.yaw||0)<0;Object.assign(own,env);if((east?front-D.LONG-x:x-S.X0)<S.ROOM)own.yaw=east?Math.PI/2:-Math.PI/2;
      wait=S.NEXT;w=pack.call();
    }
    if(w)off(w);
    Object.assign(own,env);const e=fled>=0?FAR:own;
    if(fled<0&&w){
      // At first it does not hear your shots: you hear and see it before it comes for you.
      if(w.st==='dig'&&!w.leaps)e.noise=99;
      // Not now: as if you were in a bubble it goes round you.
      if(!e.bubble&&!out(w)&&(st.live===false||st.ring||st.phase==='still'&&still<S.QUIET)){for(let j=0;j<3;j++)HOLD.c[j]=env.at[j];e.bubble=HOLD;}
    }
    pack.update(dt,e);
    if(fled>=0){fled+=dt;if(w&&fled>S.GONE&&(w.st==='dig'||w.st==='hunt'))none();}
    // The next one is this one's to call, not the pack's.
    for(const q of list)if(q.st==='gone')q.back=Infinity;
  }
  function flee(){if(fled<0)fled=0;}
  // In the leap it dies of a bomb as of a shot: only while it is open. In the rock it makes off.
  function blast(at){
    const w=alive();if(!w||w.st==='dead'||!bombRules.kills(at,w.at))return 0;
    if(!out(w)){pack.shock([at.x,at.y,at.z]);return 0;}
    return pack.strike({foe:w})==='kill'?1:0;
  }
  // Once through a hunt while the page loads: what runs for the first time takes some ms.
  {const x=D.PRE+20,y=D.Y,e={...FAR,at:[x,y+.95,D.Z],eye:[x,y+1.68,D.Z],y,yaw:Math.PI/2};for(let i=0;i<600;i++)pack.update(1/60,e);for(let i=0;i<9;i++){none();pack.call();}}
  reset();
  return {pack,list,events,F,update,reset,flee,blast,get w(){return alive();},get wait(){return wait;},get fled(){return fled>=0;}};
}

// ---------- the browser side ----------
// scene: what is shown with the tunnel (its group). o: {front(): the tip's x, level, inner: the play under this, look: the tunnel's
// stone look}. update(dt,{phase,front,live,ring}) each step, view(camera) each frame, reset() with the part, flee() as the last rock
// falls, blast(at) for each bomb. foes: as level.foes, its hits marked worm.
function drillWorm(scene,p,fight,o){
  const S=drillWormRules,D=drillPlace,V=THREE.Vector3,{sin,min,max,exp}=Math,{level,inner}=o,[tunnel,shaft]=[level.far[3],level.far[4]];
  // (The rock it breaks is fresh and pale: in this dim tunnel its trail must show.)
  const {look:L}=o,pale=L.lightsGLSL.replace(/vec3 lamps\(/,'vec3 lamps0(')+'vec3 lamps(vec3 p,vec3 n){return lamps0(p,n)*1.5+.3;}\n';
  const worm=drillWormPack({rock:(x,y,z)=>(x<D.JOIN?shaft:tunnel).at(x,y,z)}),{pack}=worm,art=wormArt(scene,{...L,lightsGLSL:pale},pack),ears=typeof audio!=='undefined'&&audio.worms?audio.worms():null;
  const crystal=()=>typeof game!=='undefined'&&game?game.crystal:null,climb=inner.climb,at=new V(),stats={step:0,draw:0,most:0};
  const foes={
    // (shut: the hit will bounce off it, plain: no hit mark; p: where the sparks fly, a little before it: it comes at you.)
    rayHit(a,d){const h=pack.rayHit(a,d);if(h){h.worm=true;h.shut=h.plain=!h.open;h.p=new V(...a).addScaledVector(at.set(...d),max(.3,h.dist-.35));}return h;},
    shoot(h){const kill=pack.strike(h)==='kill';fight.spark(h.p,kill?'flesh':'rock',kill?34:26);if(!kill)fight.state.hit=0;return kill;}};
  addEventListener('crystal-shock',e=>pack.shock(e.detail.c));

  const env={at:[0,0,0],eye:[0,0,0],yaw:0,pitch:0,v:[0,0,0],y:0,hang:null,run:false,noise:1e9,bubble:null},wall=[0,0,1];let shots=0,jolt=0,t=0,vdt=0;
  const fired=()=>(climb?climb.state.gun.shots:0)+(typeof game!=='undefined'&&game&&game.rifle?game.rifle.state.shots:0);
  function look(dt){
    const s=climb&&climb.state,c=crystal(),v=climb&&climb.active?s.v:null,n=climb&&climb.active&&!s.footed&&s.n,k=fired();
    env.at[0]=env.eye[0]=p.x;env.at[1]=p.y+.95;env.eye[1]=p.y+(p.eye||1.68);env.at[2]=env.eye[2]=p.z;env.y=p.y;env.yaw=p.yaw;env.pitch=p.pitch;
    env.v[0]=v?v.x:p.vx;env.v[1]=v?v.y:p.vy;env.v[2]=v?v.z:p.vz;
    if(n){wall[0]=n.x;wall[2]=n.z;}env.hang=n?wall:null;env.run=!!p.sprint&&!!p.ground;env.bubble=c&&c.bubble||null;
    env.noise=k>shots?0:env.noise+dt;shots=k;return env;
  }
  function heard(live){
    for(const e of worm.events.splice(0)){
      const a=e.at;if(ears&&e.type!=='lose'&&e.type!=='gone')ears.say(e.type,a[0]-p.x,a[1]-p.y-.95,a[2]-p.z,p.yaw);
      if(e.type==='bite'&&live){jolt=1;if(level.hurt)level.hurt(S.BITE,'worm');}
    }
  }
  function update(dt,st){
    const t0=performance.now();vdt+=dt;
    worm.update(dt,look(dt),{live:true,...st,front:st.front??o.front()});heard(st.live!==false);
    // (A sound too far off to be heard, while there is none: the first one makes them all, which takes some ms.)
    if(ears&&!worm.w)ears.say('come',0,99,0,0);
    if(ears){const w=worm.w;if(w&&(w.st==='dig'||w.st==='hunt'||w.st==='swell'||w.st==='dive'&&!w.air&&!(w.stun>0)))ears.dig(w.id,w.at[0]-p.x,w.at[1]-p.y-.95,w.at[2]-p.z,p.yaw,w.v,w.st==='hunt');ears.hear(dt);}
    jolt*=exp(-dt*6);stats.step=performance.now()-t0;stats.most=max(stats.most,stats.step);
  }
  // Its bite jolts your view, and nothing but that: you stay where you stand.
  function view(camera){
    const t0=performance.now(),dt=min(.1,vdt);vdt=0;t+=dt;art.view(camera,dt);
    if(jolt>.01){camera.rotation.z+=.06*jolt*sin(t*31);camera.rotation.x-=.05*jolt;camera.position.y-=.08*jolt;}
    stats.draw=performance.now()-t0;
  }
  function reset(){worm.reset();art.reset();if(ears)ears.hush();jolt=0;shots=fired();env.noise=1e9;stats.most=0;}
  return {worm,pack,art,env,ears,foes,update,view,reset,flee:worm.flee,blast:worm.blast,stats,get alive(){const w=worm.w;return w&&w.st!=='dead'?1:0;}};
}
