'use strict';
// The small creatures of the drill's tunnel (drill-place.js). They come out of the dark above and below on the wall round the entry,
// to its lip, over the bridge and into the tunnel, and by no other way; whoever falls into the shaft is gone. With the bridge
// broken they make one of their own bodies (st 'link'): nothing hurts those, and the others come over them.
// They are the Climbing Room's, by its own code (climb-foes.js, latch.js), slower and many; here none sleeps and none gives up.
// swarmRules: when, where and how many (pure); swarmPack: the creatures and their bridge (pure, Node-tested);
// drillSwarm: the browser side: bodies, sounds, your view.
const swarmRules=(()=>{
  const D=drillPlace,{max,min}=Math;
  // ON: this many on your view at the same time: dead. By reboot (a start after a stop): BY: the most alive, GAP: s from one to the
  // next, until there are so many.
  const ON=3,BY=[55,75,95],GAP=[.3,.25,.2];
  // LIFE: hits it takes to kill one; HURT: how many a hit counts for, by what (a bomb: all).
  const LIFE=2,HURT={rifle:1,gun:1,pick:1,turret:1,stick:2};
  // TIME: the gait's times by this (about SPEED m/s); APART: between two (m), in the throng on the wall and the bridge, in the
  // tunnel; BODIES: made at load, those in the bridge and the dead too. HIGH: they start this far below, above the lip (m), SIDE: this
  // far to either side at the most; NIGH: nearer, while you are past SAFE (x) and see nothing of it.
  const TIME=1.03,SPEED=1.3,APART=[.34,.46],BODIES=150,HIGH=[[9.5,13],[9.5,13]],NIGH=[[4.5,8],[8,10.5]],SAFE=39,SIDE=8;
  // They come as a wall: until there are FULL of them (by reboot) the foremost, within DEEP m, go at SLOW of their pace and those
  // behind catch up at HASTE; CHARGE m from you each goes as it can.
  const DEEP=3.5,FULL=[20,26,32],SLOW=.8,HASTE=1.2,CHARGE=7;
  // ROUND: this many come near you, the others wait HOLD m off; one less for each on you.
  const ROUND=3,HOLD=3.3;
  // Round the tunnel: so many of them keep to the floor, to a wall, the rest to the vault; ASIDE: until so near you (m, along it)
  // each stays there, one that comes at you leaves it CHASE m off.
  const LANES=[.24,.5],ASIDE=1.5,CHASE=5.5;
  // CLOSED: they keep this far behind the drill's tip, KEEP: this far off the machine. GROW: s until one is as big as it gets.
  // FLED: at the end all are gone or dead within this (s).
  const CLOSED=3,KEEP=.3,GROW=.6,FLED=1.8;
  // The living bridge: LINKS bodies, left and right in turn (SPAN off the middle), one sent out every NEXT s, EAGER times as fast as
  // they walk; SET: s from the last one's hold until it bears; DROOP: how far its end hangs before that (m); MAKERS: so many more may
  // come until it bears; BEARS: this many on it at a time; HALF: half as wide as they can walk on it.
  const LINKS=20,SPAN=.36,NEXT=.4,EAGER=1.6,SET=1,DROOP=2.2,MAKERS=20,BEARS=6,HALF=.75;
  // How many starts the drill has had, by its tip; how many of them after a stop.
  const leg=front=>D.STOPS.filter(s=>front>s+1e-3).length,reboot=front=>max(0,leg(front)-1);
  // The most alive now, those in the bridge not counted.
  const most=(phase,front)=>phase==='runs'||phase==='still'?BY[reboot(front)-1]||0:0;
  const dead=on=>on>=ON;
  // Where body i of the living bridge is: [x, z].
  const A=D.BRIDGE.A[0]+.35,L=D.BRIDGE.B[0]-.3-A,slot=i=>[A+L*(i+.5)/LINKS,D.Z+(i%2?SPAN:-SPAN)];
  return {ON,BY,GAP,LIFE,HURT,TIME,SPEED,APART,BODIES,HIGH,NIGH,SAFE,SIDE,DEEP,FULL,SLOW,HASTE,CHARGE,ROUND,HOLD,LANES,ASIDE,CHASE,CLOSED,KEEP,GROW,FLED,LINKS,SPAN,NEXT,EAGER,SET,DROOP,MAKERS,BEARS,HALF,leg,reboot,most,dead,slot};
})();

// cfg: {F: metres to the rock as it is now, bridge(): 'whole' or 'broken', sway(x,z): metres its planks are off their place there,
// rand}. Points are [x,y,z].
// update(dt,env,{phase,front,live}): env: foePack's; live false: no new ones. foes: the foePack; links: 0..1, how far the living
// bridge is, 1: it bears; walkers(): [x,z,weight] of those on either bridge; events: {type: 'hook','whole','flee', c}.
function swarmPack(cfg){
  const S=swarmRules,D=drillPlace,B=D.BRIDGE,{hypot,max,min,abs,sin,cos,exp,atan2,PI}=Math,rand=cfg.rand||Math.random;
  const Z=D.Z,LIP=D.ENTRY.y,[X0,X1]=[B.A[0],B.B[0]],OVER=X0+.6,LANE=.3,top=D.bridgeAt,ease=k=>k*k*(3-2*k),mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  let front=D.END,making=true,clock=0,whole=true;
  // The living bridge: n bodies hold, set: 0..1 how far the whole of it has drawn tight; on: who walks on it or on the planks,
  // busy: how many do or are about to.
  const chain={n:0,set:0,next:0,on:[],busy:0},bears=()=>whole||chain.set>=1;
  // The way over the shaft, as a slab under their feet: the bridge, or as far as the living one is.
  function deck(x,y,z){
    if(x<X0-1||x>X1+1||abs(z-Z)>3||abs(y-LIP)>4)return 9;
    const end=bears()?X1:chain.n?S.slot(chain.n-1)[0]+.35:X0;if(end<=X0)return 9;
    const t=top(x),a=max(X0-x,x-end,abs(z-Z)-(whole?B.W/2:S.HALF)),b=max(y-t,t-.6-y),o=hypot(max(a,0),max(b,0));return o>0?o:max(a,b);
  }
  // The net over the rock is made once, on the finished tunnel; what is closed yet and the machine's place are barred.
  // TRUE: the field gives about two thirds of the real distance at the walls; foePack wants to know if there is room.
  const TRUE=1.35,rock=(x,y,z)=>TRUE*(making?D.open(x,y,z,D.END):cfg.F(x,y,z));
  function F(x,y,z){
    const d=rock(x,y,z);if(x<X1+1)return min(d,deck(x,y,z));
    return !making&&x>front-D.LONG-2?min(d,D.machine(x,y,z,front)):d;
  }
  const over=q=>q[0]>OVER&&q[0]<X1&&abs(q[2]-Z)<1.2&&q[1]<top(q[0])+.45&&q[1]>top(q[0])-1.2;
  // Where none of them ever walks: all of the shaft but the wall round the entry; the tunnel's mouth but its floor.
  function astray(q,n){
    const [x,y,z]=q,w=abs(z-Z);
    if(x<D.SHUT+.5)return true;
    if(over(q)&&x<X1-.6)return n[1]<.35;
    // (Not right under the bridge: from below they come up beside it.)
    if(x<D.SHAFT.x0+4)return w>S.SIDE+.4||n[0]<-.5||w<1.3&&y<LIP-.25&&y>LIP-3;
    return x<D.SHAFT.x1-.2||x<D.SHAFT.x1+1.2&&(y>D.Y+.8||w>2.6);
  }
  // Where there can be any way for them at all (quick: the net needs to be looked for there only).
  const only=([x,y,z])=>x<D.SHAFT.x0+4.4?x>D.SHUT+.3:x<D.SHAFT.x1-.6?abs(z-Z)<1.4&&abs(y-top(x))<.8:y>D.Y-.8&&y<D.Y+6.6&&abs(z-Z)<5.8;
  const barred=(q,n,c)=>astray(q,n)||!making&&(q[0]>front-S.CLOSED||D.machine(q[0],q[1],q[2],front)<S.KEEP||!c.linker&&over(q)&&q[0]<D.SHAFT.x1-.2&&(!bears()||!whole&&chain.busy>=S.BEARS&&!over(c.pos)));

  // ---------- the way ----------
  // Far from you each keeps to its own place round the tunnel (c.lane: 0 the floor's middle, +-1.6 the walls, +-3 the vault): so they
  // fill it. Near you: the shortest way, along the net; only the nearest come close.
  function way(c,env){
    const [x,y,z]=c.pos,at=env.at,d=hypot(x-at[0],y-at[1],z-at[2]),to=[at[0]-x,at[1]-y,at[2]-z];
    if(!c.near&&d<S.HOLD)return null;
    if(d<1.5)return to;
    if(x>D.SHAFT.x1+1&&at[0]-x>(c.near?S.CHASE:S.ASIDE)){const a=atan2(z-Z,D.Y+1.8-y),k=max(-2,min(2,(c.lane-a)*1.8));return [1,sin(a)*k,cos(a)*k];}
    // Over the bridge side by side, straight on from the lip.
    const w=abs(z-Z);
    if(at[0]>X1&&x>D.SHUT+.8&&x<X1&&y>LIP-1.6&&y<LIP+.8&&w<3&&c.n[1]>.6&&(x<OVER||over(c.pos))){const s=z<Z?w-LANE:LANE-w;return x<OVER&&w>.9?[X0-.6-x,0,s]:[1,0,w>LANE?s*2.2:0];}
    const h=foes.down(c)||to;
    // No nearer for a while: a step aside.
    if(d<c.best-.25||c.t<c.bestAt){c.best=d;c.bestAt=c.t;}else if(c.t-c.bestAt>1.5){if(c.t-c.bestAt>3){c.best=d;c.bestAt=c.t;}return h.map(v=>v+(rand()-.5)*1.6);}
    return h;
  }
  const spots=Array.from({length:S.BODIES},()=>({x:X0-.6,y:LIP,z:Z}));
  const foes=foePack({F,rand,barred,spots,only,cell:.5,time:S.TIME,life:S.LIFE,give:Infinity,reach:95,again:1,turns:4,way,pace,link,shift:q=>shift(q),
    apart:c=>c.linker?0:S.APART[c.pos[0]<X1?0:1],
    // (Quick to try again near you and in the throng at the lip.)
    rest:c=>c.near||c.linker||c.pos[0]<X1&&c.pos[1]>LIP-1.6&&c.pos[1]<LIP+.8?.06+.08*rand():.25+.3*rand(),
    box:{x0:D.SHUT,x1:D.END-2,y0:LIP-S.HIGH[0][1]-1,y1:LIP+S.HIGH[1][1]+1,z0:Z-S.SIDE-1,z1:Z+S.SIDE+1}});
  const list=foes.list,events=[],stats={out:0,most:0};
  // The places on the wall where they start, above and below, nearer and farther.
  const place=([a,b],s)=>foes.nodes.filter(({p})=>p[0]<D.SHAFT.x0+4&&(p[1]-LIP)*s>=a&&(p[1]-LIP)*s<=b);
  const starts=[S.HIGH,S.NIGH].map(h=>[place(h[0],-1),place(h[1],1)]);
  let wait=0,fled=-1;
  // (lost: falling into the shaft.)
  const lives=c=>c.st!=='off'&&c.st!=='dead'&&c.st!=='link'&&!c.lost,alive=()=>list.reduce((n,c)=>n+lives(c),0);
  function reset(){
    whole=true;making=true;foes.reset();making=false;foes.events.length=events.length=0;for(const c of list)Object.assign(c,{st:'off',lost:false,linker:false,near:false});
    Object.assign(chain,{n:0,set:0,next:0,on:[],busy:0});wait=0;fled=-1;stats.out=stats.most=0;
  }
  // One comes out of the dark: small and curled up, it grows as it crawls.
  function out(x){
    const c=list.find(c=>c.st==='off');if(!c)return false;
    const l=starts[x>S.SAFE?1:0][rand()<.5?0:1];let q=null;
    for(let i=0;i<8&&!q;i++){const o=l[rand()*l.length|0];if(!list.some(k=>k!==c&&lives(k)&&hypot(k.pos[0]-o.p[0],k.pos[1]-o.p[1],k.pos[2]-o.p[2])<.8))q=o;}
    if(!q)return false;
    Object.assign(c,{st:'aggro',t:0,curl:1,back:0,rear:0,zig:rand()<.5?1:-1,glow:[0,0,0],steps:0,s:0,step:null,wait:0,shockIn:null,struck:false,over:false,air:false,
      size:.1,age:0,life:S.LIFE,slow:0,p:q.p.slice(),v:[0,0,0],turn:[0,0,0],n:q.n,up:q.n,dir:[0,q.p[1]>LIP?-1:1,.2*(rand()-.5)],best:Infinity,bestAt:0,end:0,fell:false,lost:false,linker:false,near:false,slot:-1,
      lane:((k,s)=>k<S.LANES[0]?s*rand()*.6:k<S.LANES[0]+S.LANES[1]?s*(1.15+rand()*.9):s*(2.1+rand()*.95))(rand(),rand()<.5?-1:1)});
    foes.stand(c,c.p,c.dir);stats.out++;return true;
  }
  function come(dt,st,x){
    const r=S.reboot(front);let m=fled<0&&st.live!==false?S.most(st.phase,front):0;
    if(!m)return;if(!bears())m+=S.MAKERS;
    const n=alive();stats.most=max(stats.most,n);wait-=dt;
    if(wait>0||n>=m)return;
    wait=out(x)?S.GAP[r-1]*(.6+.8*rand()):.1;
  }
  // Where the wall of them is: its foremost (x), how many are in it.
  const wall={x:-9,n:0};
  function pace(c){
    if(c.linker)return S.EAGER;if(c.far<S.CHARGE)return 1;
    return wall.n>=S.FULL[max(0,S.reboot(front)-1)]?1:c.pos[0]<wall.x-S.DEEP?S.HASTE:S.SLOW;
  }
  // The nearest few may come close.
  function round(at){
    const l=[];let on=0;for(const c of list){if(c.st==='on')on++;c.far=lives(c)&&c.st!=='on'?hypot(c.pos[0]-at[0],c.pos[1]-at[1],c.pos[2]-at[2])-(c.near?.5:0):Infinity;c.near=false;if(c.far<9)l.push(c);}
    wall.x=-9;wall.n=0;const up=c=>c.far<99&&!c.air&&c.pos[0]>X1&&c.pos[0]<at[0]+2;for(const c of list)if(up(c))wall.x=max(wall.x,c.pos[0]);for(const c of list)if(up(c)&&c.pos[0]>wall.x-S.DEEP)wall.n++;
    l.sort((a,b)=>a.far-b.far);for(let i=0,n=max(1,S.ROUND-on);i<n&&i<l.length;i++)l[i].near=true;
  }

  // ---------- the living bridge ----------
  // How far off its place (m, up) what they stand on is at q: the planks' sway; of the living one: its loose end hangs, it dips
  // under those who walk on it, it trembles.
  const sag=(x,z)=>{
    if(whole)return cfg.sway?cfg.sway(x,z):0;
    const u=max(0,(x-X0)/(X1-X0)),e=min(1,(x-X0)*1.2,chain.n<S.LINKS?9:(X1-x)*1.2),loose=1-ease(chain.set);if(e<=0)return 0;
    let d=-S.DROOP*loose*u*u*(1+.12*sin(clock*1.9))+.05*sin(clock*2.6+x*.8)*loose*u;
    for(const w of chain.on)d-=.09*w[2]*exp(-(((x-w[0])/.9)**2));
    return (d+.012*sin(clock*23+x*7)*sin(clock*5.1+z*3))*e;
  };
  const shift=q=>q[0]>X0&&q[0]<X1&&abs(q[2]-Z)<1.4&&abs(q[1]-top(q[0]))<1.7?sag(q[0],q[2]):0;
  const hub=i=>{const [x,z]=S.slot(i);return [x,top(x)-.12+sag(x,z),z];};
  // The pose of one in it: a leg to the one before, one to the next, one along its own side, each hooked over the other's; the last
  // of an unfinished one feels for hold.
  function link(c){
    const i=c.slot,h=c.pos=hub(i),N=S.LINKS,side=i%2?1:-1,t=clock*2.3+i*1.7;
    const leg=(j,k)=>{
      // (Round the feet of the posts: drill-bridge.js.)
      if(j<0)return [X0-.24,LIP+.14,Z+.95*side];
      if(j>=N)return [X1+.26,D.Y+.14,Z+.95*(j>N?-side:side)];
      if(j>=chain.n)return [h[0]+.62+.1*sin(t*1.3),h[1]+.12+.16*sin(t),h[2]+(j-i>1?.34:-.3)*side+.12*cos(t*.8)];
      const o=hub(j),q=mix(h,o,k);q[1]+=.05;return q;
    };
    const feet=[leg(i-1,.62),leg(i+1,.62),leg(i+2,.93)].map((q,l)=>l<2?q:[q[0],q[1]-.02,q[2]+.1*side]);
    const k=ease(min(1,c.t/.5)),f=c.from,g=[0,1,2].map(l=>.35*max(0,sin(t*.7+l*2))**6);
    // (Its legs change places on the way in: each goes to the hold nearest to it.)
    return {hub:k<1?mix(f.hub,h,k):h,up:k<1?mix(f.up,[0,1,0],k):[0,1,0],f:[1,0,0],feet:k<1?f.feet.map((q,l)=>mix(q,feet[c.legs[l]],k)):feet.map((_,l)=>feet[c.legs[l]]),air:-1,s:0,glow:g,h:.16,taut:1};
  }
  function hook(c){
    const from=foes.pose(c),i=chain.n++;Object.assign(c,{st:'link',slot:i,from,linker:false,near:false,step:null,t:0,legs:[0,1,2]});
    // Rear leg to the one before, the foremost to the next.
    const o=[0,1,2].sort((a,b)=>from.feet[a][0]-from.feet[b][0]);c.legs[o[0]]=0;c.legs[o[1]]=2;c.legs[o[2]]=1;
    events.push({type:'hook',c});
  }
  function bind(dt){
    const now=cfg.bridge?cfg.bridge()!=='broken':true;
    if(now!==whole){if(!now)spill();whole=now;chain.next=0;if(whole)loosen();}
    chain.on=[];chain.busy=0;for(const c of list)if((lives(c)&&c.st!=='on'||c.st==='dead')&&!c.air){const o=over(c.pos);if(o)chain.on.push([c.pos[0],c.pos[2],1]);if(o||c.step&&over(c.step.Z))chain.busy++;}
    if(whole||fled>=0)return;
    if(chain.n>=S.LINKS){if(chain.set<1&&(chain.set=min(1,chain.set+dt/S.SET))>=1)events.push({type:'whole'});return;}
    const end=chain.n?S.slot(chain.n-1)[0]:X0-.35;let out=0,best=null,m=2.6;chain.next-=dt;
    for(const c of list){
      if(c.st!=='aggro'||c.air)continue;
      if(c.linker){if(c.pos[0]>end-.5&&abs(c.pos[2]-Z)<1&&abs(c.pos[1]-top(c.pos[0]))<.5){hook(c);return;}out++;continue;}
      const d=hypot(c.pos[0]-X0,c.pos[1]-LIP,c.pos[2]-Z);if(d<m){m=d;best=c;}
    }
    if(best&&chain.next<=0&&out<S.LINKS-chain.n){best.linker=true;best.t=0;chain.next=S.NEXT;}
  }
  // Nothing holds c any more: it falls, with velocity v.
  const slip=(c,v=[0,0,0])=>Object.assign(c,{st:'fall',t:0,step:null,air:true,grips:true,wait:0,over:false,linker:false,p:c.pos.map((v,i)=>v+c.n[i]*.2),v,turn:[rand()-.5,0,rand()-.5]});
  // The bridge goes: all on it fall, at once (one whose step ended after that would be put on the nearest rock, metres away).
  function spill(){for(const c of list)if(lives(c)&&c.st!=='on'&&!c.air&&over(c.pos))slip(c);}
  // It lets go: all of it falls.
  function loosen(){
    if(chain.set>=1)spill();
    for(const c of list){if(c.st==='link'){const q=foes.pose(c);c.lost=true;foes.drop(c,q.hub,[(rand()-.5)*1.2,-rand(),(rand()-.5)*1.2],9,false);}c.linker=false;}
    chain.n=chain.set=0;
  }

  function update(dt,env,st){
    clock+=dt;front=st.front;bind(dt);come(dt,st,env.at[0]);round(env.at);
    if(fled>=0){
      // Away from the light, down the tunnel; one by one they drop. (To a place under the floor: there is nothing to jump at.)
      fled+=dt;const at=[max(D.SHAFT.x1+3,env.at[0]-16),D.Y-4,Z];env={...env,at,eye:at,y:D.Y,v:[0,0,0]};
      for(const c of list)if(lives(c)&&fled>=c.end){c.fell=true;foes.kill(c,[rand()-.5,1,rand()-.5]);}
    }
    foes.update(dt,env);
    for(const c of list){
      if(c.st==='off'||c.st==='on'||c.st==='link')continue;
      if(c.st==='dead')continue;// (It bursts where it is.)
      c.age+=dt;if(fled<0)c.size=min(1,.1+.9*c.age/S.GROW);
      if(c.air){
        // Below the lip in the shaft: gone. It holds onto no wall there.
        const q=c.p;if(q[0]<D.SHAFT.x1&&q[0]>D.SHUT){if(c.st==='fall')c.grips=false;if(q[1]<D.Y-1.2)c.lost=true;}
        if(c.lost&&q[1]<LIP-S.HIGH[0][1])c.st='off';
        continue;
      }
      if(c.lost||c.st==='lie'&&astray(c.pos,c.n)){c.lost=false;c.fell=true;if(c.st!=='dead')foes.kill(c);continue;}
      // On the machine, which moves: it hops off. What it stands on is gone from under it: it falls.
      const m=D.machine(c.pos[0],c.pos[1],c.pos[2],front)<.12;
      if(m||F(...c.pos)>.15)slip(c,m?[-3,1.5,c.pos[2]<Z?-1.5:1.5]:undefined);
    }
  }
  // The end: no more come; those alive run off or drop dead, the living bridge falls. (Yours to take off your view first: foes.shed.)
  function flee(){
    if(fled>=0)return;fled=0;loosen();
    for(const c of list)c.end=.25+rand()*(S.FLED-.35);
    events.push({type:'flee'});
  }
  // A bomb went off at {x,y,z}.
  function blast(at){
    let n=0;for(const c of list){if(!lives(c)||c.st==='on')continue;const q=foes.where(c),v=[q[0]-at.x,q[1]-at.y,q[2]-at.z],d=hypot(...v)||1;if(bombRules.kills(at,q)&&foes.kill(c,[v[0]/d*4,3,v[2]/d*4]))n++;}
    return n;
  }
  reset();
  return {foes,events,stats,F,update,reset,flee,blast,alive,astray,lives,get fled(){return fled>=0;},
    get links(){return chain.set>=1?1:min(.99,chain.n/S.LINKS);},walkers:()=>chain.on,
    // The living bridge's top at (x,z) now, or null: for others who cross on it.
    deckAt:(x,z)=>!whole&&chain.n&&x>X0&&x<=(chain.set>=1?X1:S.slot(chain.n-1)[0]+.35)&&abs(z-Z)<=S.HALF+.1?top(x)+sag(x,z):null};
}

// ---------- the browser side ----------
// o: {F: metres to what is solid now (level.F), front(): the tip's x, inner: the play under this, with the Climbing Room's cover,
// bridge(): 'whole' or 'broken', sway(x,z): metres its planks are off their place}.
// update(dt,{phase,front,live}) each step, view(camera) each frame, reset() with the part, flee() as the last rock falls,
// blast(at) for each bomb that goes off. on: how many on your view; dead: too many. foes: as level.foes. links, walkers(), deckAt():
// swarmPack's.
function drillSwarm(scene,p,fight,o){
  const S=swarmRules,D=drillPlace,V=THREE.Vector3,{sin,cos,min,max,hypot,random}=Math,inner=o.inner||{},cover=inner.cover;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},voice=(k,...a)=>{if(typeof audio!=='undefined'&&audio.latch)audio.latch[k](...a);};
  // (Out of the dark: as light as the shaft is there, and none sees the first of them.)
  const shade=(q,c)=>q[0]>D.SHAFT.x1?1:D.light(q[1])*min(1,c.age/2.5);
  const swarm=swarmPack({F:o.F,bridge:o.bridge,sway:o.sway}),pack=swarm.foes,{bodies,draw}=foeCrowd(scene,pack,{shade});
  // (The climb's own ear for their feet: two of them would silence each other.)
  const own=!inner.feet&&typeof audio!=='undefined'&&audio.creatureFeet?audio.creatureFeet():null,heard=foeHeard({pack,p,fight,cover,feet:inner.feet||own,shade});
  const crystal=()=>typeof game!=='undefined'&&game?game.crystal:null,eyeY=()=>p.y+(p.eye||1.68);
  const stats={step:0,draw:0,most:0,steps:0};let bubbles=null,ring=0,clock=0;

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
    const t0=performance.now(),at=[p.x,p.y+.95,p.z],b=bubble();clock+=dt;
    swarm.update(dt,{at,y:p.y,v:[p.vx,p.vy,p.vz],eye:[p.x,eyeY(),p.z],bubble:b},{live:true,...st,front:st.front??o.front()});
    for(const {type,c} of swarm.events.splice(0)){
      if(type==='flee')voice('chitter',0,3);
      else if(type==='hook'){const x=c.pos[0]-p.x,z=c.pos[2]-p.z,d=hypot(x,z);voice('tap',(x*cos(p.yaw)-z*sin(p.yaw))/(d+.5),6/(1+d*.2));}
    }
    // (Those that drop dead by themselves were not hit by you; far off, none is heard to come.)
    for(let i=pack.events.length;i-->0;){const e=pack.events[i],{type,c}=e;if(type==='kill'&&c.fell)e.quiet=true;else if(type==='aggro'&&hypot(c.pos[0]-p.x,c.pos[2]-p.z)>7)pack.events.splice(i,1);}
    heard(at);if(own)own.hear(dt);
    stats.step=performance.now()-t0;stats.steps++;stats.most=max(stats.most,stats.step);
  }
  function view(camera){const t0=performance.now();draw(camera);stats.draw=performance.now()-t0;}
  function reset(){swarm.reset();if(cover)cover.clear();if(own)own.hush();bubbles=null;stats.most=0;}
  function flee(){for(const c of clinging())letGo(c,.1);if(cover)cover.throwOff();swarm.flee();}
  // A round, a pick: one in the living bridge only rings, in many sparks, and the crosshair shows no hit (plain).
  // how: 'pick', 'gun', 'stick', else (where it hit) the rifle. True: dead.
  function shoot(h,how){
    if(!h.hard)return pack.hit(h.foe,[-sin(p.yaw)*2,1,-cos(p.yaw)*2],S.HURT[how]||S.HURT.rifle)==='dead';
    const q=pack.pose(h.foe).hub;fight.spark(new V(...q),'rock',16);if(clock-ring>.07){ring=clock;say('stickKnock',.9);}return false;
  }
  // halt(): the game stands still.
  return {pack,swarm,bodies,update,view,reset,flee,look(){},halt(){if(own)own.hush();},blast:swarm.blast,shed:pack.shed,stats,
    foes:{rayHit(a,d){const h=pack.rayHit(a,d);return h&&{...h,swarm:true,shut:!!h.hard,plain:!!h.hard};},shoot},
    walkers:swarm.walkers,deckAt:swarm.deckAt,get links(){return swarm.links;},
    get on(){return pack.on();},get dead(){return S.dead(pack.on());},get alive(){return swarm.alive();}};
}
