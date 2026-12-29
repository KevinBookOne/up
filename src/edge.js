'use strict';
// THE BORDERS OF A CLIMB. On the walking giant one climbs only small places, and all else is there to look at. What ends such a place, without a wall one cannot see:
// ARMOUR (surface kind 'bronze', climb.js: picks bounce off), STORM (where bare rock goes on, the wind grows the farther one goes past the border, tires you, pushes you back along the rock,
// and in the end tears you off and carries you back), ONE WAY OUT (a hole at the top), and A FALL that costs only this climb: past its lower edge one stands at its start again.
// edgeRules: a climb given by numbers, what the storm does to a body (pure, Node-tested); edgeMoves: its pull on your hands, before the climbing room is made;
// edgePlay: in play, on top of any room that climbs. How it looks: edge-art.js. Its sounds: edge-sound.js. Its room: edge-leg.js, edge-look.js, edge-room.js.
//
// A CLIMB: {way: [[bearing (degrees), height (m), half as wide (m)], ..]: along bare rock, from the start to the way out; more: other such lines that are allowed, too; metres: of rock for one degree;
//   start: {x, y, z, yaw, pitch}, out: {x, y, z, r}: who is that near has made it, low: under this height you have fallen}, all in the climb's own frame: bearings round the axis x = z = 0, 0 at -z, 90 at +x
//   (or at(x, y, z) -> [bearing in degrees, height], if it is not round). The storm lies outside of these lines. calm(bearing, height) -> metres to the nearest place where bare rock goes on out there (none: everywhere): over armour
//   nothing of it is heard or seen. holds(bearing, height of your hands) -> whether a pick would hold there and nothing is in the way of the body below: only to such places it carries you (none: anywhere on the way).
// Bearings run on past 360 where the way goes on round.
const edgeRules=(()=>{
  const {min,max,abs,hypot,sin,exp,sqrt,PI}=Math;
  // SOFT: from the border on the storm grows over so many metres to all it has; NEAR: so far inside of it one hears and sees it already.
  const SOFT=8,NEAR=5;
  // On the wall: PULL: how hard it drags along the rock at most (m/s2: carry.js says what a grip holds), TIRE: hanging costs so many times as much then.
  const PULL=27,TIRE=6;
  // On your feet and in the air: against it you go at most GO m/s, less the stronger it is: from GO/BACK on it goes backwards. PUSH: how fast it gets its will (m/s2).
  const GO=5,BACK=9,PUSH=[190,34];
  // It tears you off: from TEAR on it gathers, in WARN s at its fullest (one hears and sees that), then it carries you back at about CARRY m/s, OUT m off the rock, and lets go of you
  // beside the wall: for HANG s you only sink slowly (SINK m/s): time to catch the wall. GIVES: so much energy you have then at least.
  const TEAR=.55,WARN=1.15,CARRY=6.4,OUT=1.9,HANG=1.1,SINK=.9,GIVES=45;
  // Under the parachute close to the rock the air rises: so near (m), so much (m/s2 against its cloth: 2.6 m/s down become 1.2 at best).
  const RISE=5.5,LIFT=12.5;
  // A fall: dark and light again in so long (s).
  const DARK=.16,LIGHT=.35;
  const ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;};

  // ---------- the climb ----------
  function climb(o){
    const M=o.metres,round=360*M,lines=[o.way,...o.more||[]].map(l=>l.map(([f,y,w])=>[f*M,y,w])),first=lines[0];
    // The nearest place of a line: [metres to it less its half width, x, y] (x: metres along the rock).
    const Q=[0,0,0];
    function toward(l,x,y,wide=1){
      let b=1e9;for(let i=1;i<l.length;i++){const p=l[i-1],q=l[i],u=q[0]-p[0],v=q[1]-p[1],k=min(1,max(0,((x-p[0])*u+(y-p[1])*v)/(u*u+v*v||1))),a=p[0]+u*k,c=p[1]+v*k,d=hypot(x-a,y-c)-wide*(p[2]+(q[2]-p[2])*k);if(d<b){b=d;Q[1]=a;Q[2]=c;}}
      Q[0]=b;return Q;
    }
    const turns=x=>{x=((x%round)+round)%round;return [x-round,x,x+round];};
    // Metres outside of the border at bearing f (degrees), height y; less than 0: inside. (Smooth, so that the storm has no steps.)
    function beyond(f,y){
      let d=1e9;for(const x of turns(f*M))for(const l of lines)for(let i=1;i<l.length;i++){
        const p=l[i-1],q=l[i],u=q[0]-p[0],v=q[1]-p[1],k=min(1,max(0,((x-p[0])*u+(y-p[1])*v)/(u*u+v*v||1))),e=hypot(x-p[0]-u*k,y-p[1]-v*k)-(p[2]+(q[2]-p[2])*k);if(e<d+2)d=smin(d,e,2);}
      return d;
    }
    // How strong it blows there: 0 inside, 1 from SOFT m on; which way, along the rock (u: to greater bearings, v: up): to where one may be, sooner sideways than down.
    const S={d:0,k:0,u:0,v:0};
    function storm(f,y){
      const d=S.d=beyond(f,y),e=.4,g=e/M;S.k=ease(0,SOFT,d);S.u=S.v=0;if(d<=-NEAR)return S;
      const u=beyond(f-g,y)-beyond(f+g,y),v=(beyond(f,y-e)-beyond(f,y+e))*.5,l=hypot(u,v)||1;S.u=u/l;S.v=v/l;return S;
    }
    // Where it carries you: the nearest place on the middle of the way itself where one can hold on, never the way out -> [bearing, height, metres to it].
    const homes=[];
    {let all=0;const l=[];for(let i=1;i<first.length;i++){const p=first[i-1],q=first[i],n=max(1,Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/.6));for(let k=i>1?1:0;k<=n;k++)l.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n]);}
      for(const q of l)if(!o.out||hypot(q[0]-first[first.length-1][0],q[1]-first[first.length-1][1])>3)homes.push(q);
      if(o.holds){const h=homes.filter(q=>o.holds(q[0]/M,q[1]));if(h.length)homes.splice(0,homes.length,...h);}}
    function home(f,y){
      let b=null;for(const q of homes){let u=q[0]-f*M;u-=round*Math.round(u/round);const d=hypot(u,q[1]-y);if(!b||d<b[2]){b=b||[0,0,0];b[0]=q[0]/M;b[1]=q[1];b[2]=d;}}return b;
    }
    // The same for the ear and the eye: metres past the border where it blows, less than 0: so far from there.
    const sense=(f,y,d=beyond(f,y))=>{if(!o.calm)return d;const q=o.calm(f,y);return (d>0?d*(1-ease(0,2,q)):max(d,-99))*(d>0?1:0)-q;};
    const at=o.at||((x,y,z)=>[Math.atan2(x,-z)*180/PI,y]);
    return {...o,round,soft:SOFT,homes,beyond,storm,sense,home,at,out:o.out,done:(x,y,z)=>!!o.out&&hypot(x-o.out.x,y-o.out.y,z-o.out.z)<o.out.r,fell:y=>y<o.low};
  }
  // Gusts: how much of it is there just now, .8 to 1.2, slowly to and fro; of itself it never stands still.
  const gust=t=>1+.11*sin(t*1.7)+.06*sin(t*4.1+1)+.03*sin(t*9.7+2);

  // ---------- what it does to a body ----------
  // st: '' or 'flies' (it has torn you off and carries you) or 'hangs' (it lets go, you sink beside the wall). k: how strong, d: metres past the border, u, v: which way; near: 0..1: how much of it one hears and sees, felt: how strong it seems there (over armour nothing);
  // lift: 0..1: it gathers to tear you off; pull: what acts on your hands [along, up] (m/s2), tire: hanging costs so many times as much.
  const body=()=>({st:'',t:0,k:0,d:-1e9,u:0,v:0,near:0,felt:0,lift:0,pull:[0,0],tire:1,from:0,to:null,long:0,off:0,threw:0,clock:0});
  // One step. where: [bearing, height] of the body. holds: it hangs on the wall, stands: on its feet (who falls, falls: it takes nobody out of the air). tired: without any energy. -> 'throw' as it tears you off, 'back' as it lets go of you, else null.
  function step(c,b,where,{holds=false,tired=false,stands=false}={},dt){
    b.clock+=dt;const q=c.storm(...where),g=gust(b.clock);b.d=q.d;b.k=q.k;b.u=q.u;b.v=q.v;{const s=c.sense(where[0],where[1],q.d);b.near=ease(-NEAR,SOFT*.7,s);b.felt=ease(0,SOFT,s);}
    if(b.st){
      b.t+=dt;b.pull[0]=b.pull[1]=0;b.tire=1;b.lift=max(0,b.lift-dt*2);
      // (It lets go only inside; if a rock was in the way, a little later.)
      if(b.st==='flies'&&(b.d<-1&&(b.t>=b.long||b.t>b.long*.6&&c.home(...where)[2]<.8)||b.t>b.long+3)){b.st='hangs';b.t=0;return 'back';}
      if(b.st==='hangs'&&b.t>=HANG)b.st='';
      return null;
    }
    const p=PULL*b.k*g;b.pull[0]=q.u*p;b.pull[1]=q.v*p;b.tire=1+(TIRE-1)*b.k;
    // (Without energy nothing holds you there any more.)
    b.lift=(holds||stands)&&(b.k>TEAR||tired&&b.k>.12)?min(1,b.lift+dt/WARN*max(tired?.8:0,.25+.75*(b.k-TEAR)/(1-TEAR))):max(0,b.lift-dt*1.4);
    if(b.lift<1)return null;
    const h=c.home(...where);Object.assign(b,{st:'flies',t:0,lift:0,from:h[2],to:h,long:min(3.2,max(1.1,h[2]/CARRY+.35))});b.threw++;return 'throw';
  }
  // How it changes the speed v {along, up, off: from the rock} of a body that nothing holds; ground: it stands. gap: m to the rock.
  function blow(c,b,where,v,{ground=false,gap=9}={},dt){
    if(b.st==='flies'){
      // Along a low arc over the rock to where it lets go of you.
      const h=b.to,M=c.metres,half=c.round/2;let x=((h[0]-where[0])*M)%c.round;if(x>half)x-=c.round;if(x<-half)x+=c.round;
      const u=min(1,b.t/b.long),left=max(.12,b.long-b.t),far=hypot(x,h[1]-where[1]),q=min(1.7*CARRY,far/left*1.25),w=ease(0,.22,b.t),a=1-exp(-dt*(5+20*w)),up=(h[1]-where[1])/(far||1)*q+2.6*Math.cos(PI*min(1,u*1.1))*(u<.9?1:0);
      v.along+=(x/(far||1)*q-v.along)*a;v.up+=(up-v.up)*a;v.off+=((.75+OUT*sin(PI*min(1,u*1.05))-gap)*5-v.off)*a;return v;
    }
    if(b.st==='hangs'){const a=1-exp(-dt*9);v.along-=v.along*a;v.up+=(-SINK-v.up)*a;v.off+=((.72-gap)*4-v.off)*a;return v;}
    if(b.k<=0)return v;
    // Against it: so fast at most, and in the end backwards.
    // (It holds nobody up: who falls, falls.)
    const w=ground?0:min(0,b.v),l=hypot(b.u,w);if(l<.05)return v;const x=b.u/l,y=w/l,s=v.along*x+v.up*y,most=(BACK*b.k*gust(b.clock)-GO)*min(1,l*1.6);if(s>=most)return v;
    const add=min(most-s,PUSH[ground?0:1]*(.3+.7*b.k)*dt);v.along+=x*add;v.up+=y*add;return v;
  }
  // The rising air under an open parachute, gap m from the rock, past: m outside of the border: along the way it helps you, far under it it lets you go (m/s2).
  const rises=(gap,past=0)=>gap<0||gap>RISE?0:LIFT*(1-ease(.4,1,gap/RISE))*(1-ease(1,7,past));
  // How it is told: minutes and seconds.
  const clock=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  return {SOFT,NEAR,PULL,TIRE,GO,BACK,TEAR,WARN,CARRY,OUT,HANG,SINK,GIVES,RISE,LIFT,DARK,LIGHT,ease,climb,gust,body,step,blow,rises,clock};
})();

// ---------- its pull on your hands ----------
// Before the climbing room is made: what drags at a grip (level.moves: carry.js, climb.js) is from now on also the storm; what was there (a giant that walks) stays. rest: where nothing was: so much of what hanging costs elsewhere it costs here. -> level.edge: {pull: [x, y, z] (m/s2), tire: hanging costs so many times as much}.
function edgeMoves(level,rest=1){
  const was=level.moves||null,E=level.edge={pull:[0,0,0],tire:1,rest,on:null},sum=[0,0,0];
  level.moves={...was,drag(){const d=was?was.drag():null;for(let i=0;i<3;i++)sum[i]=(d?d[i]:0)+E.pull[i];return sum;},share:was&&was.share||(()=>1),
    tires:h=>(was?(was.tires||carryRules.tires)(h):rest)*E.tire,on(e,d){if(was&&was.on)was.on(e,d);if(E.on)E.on(e,d);},scratch(d){if(was&&was.scratch)was.scratch(d);if(E.scratch)E.scratch(d);}};
  return E;
}

// ---------- in play (game.js: body, drag, update, view, halt) ----------
// On top of any room that climbs, made after edgeMoves(level). o: {climb: edgeRules.climb(..), put(): stands you at its start, keep(): what you have there, give(kept): you have that again (after a fall), told(event, d),
// frame: only where the rock moves under a frame of its own: {to(x, y, z) -> the same place in the climb's frame, or null: you are somewhere else; way([x, y, z]) -> a way in the climb's frame as you see it},
// art: edgeArt(..) or none}. Events: 'throw', 'back', 'fall', 'start', 'done' ({time, falls}).
// Of the level it asks F (metres to rock), borders are the climb's. -> .edge: {state: edgeRules.body, time, falls, done, dark: 0..1: how dark the picture shall be, again(): from the start, all new, use(climb): another climb from now on (one edgePlay serves all places of a level)}.
function edgePlay(scene,p,fight,level,room,o){
  const R=edgeRules,{gust}=R,{min,max,sin,cos,hypot,exp}=Math,B=R.body(),E=level.edge,climb=room.climb,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},told=(e,d)=>{if(o.told)o.told(e,d);};
  let c=o.climb;const S={state:B,climb:c,time:0,falls:0,done:false,going:false,dark:0,look:0,fade:'',kept:null,gap:9,here:null};
  const to=(x,y,z)=>o.frame?o.frame.to(x,y,z):[x,y,z],F=(x,y,z)=>level.F(x,y,z),v={along:0,up:0,off:0},way=[1,0],out=[0,1];
  // A place: r: {w: [bearing, height], way: which way greater bearings lie, out: which way is off the rock [x, z], gap: metres to it}, or null: somewhere else.
  const e=.05,G=.15,q1=[0,0,0];
  function around(x,y,z,r){
    const q=to(x,y,z);if(!q)return null;const a=c.at(q[0],q[1],q[2]);let u=0,w=0;
    for(const i of [0,2]){q1[0]=q[0];q1[1]=q[1];q1[2]=q[2];q1[i]+=e;let d=c.at(q1[0],q1[1],q1[2])[0]-a[0];d-=360*Math.round(d/360);if(i)w=d;else u=d;}
    if(o.frame)[u,,w]=o.frame.way([u,0,w]);let l=hypot(u,w)||1;u/=l;w/=l;r.w[0]=a[0];r.w[1]=a[1];r.gap=F(x,y,z);
    if(r.gap<4){const a=F(x+G,y,z)-F(x-G,y,z),b=F(x,y,z+G)-F(x,y,z-G);l=hypot(a,b);if(l>1e-3){const s=b/l*-u+a/l*w>0?1:-1;r.out[0]=a/l;r.out[1]=b/l;r.way[0]=-b/l*s;r.way[1]=a/l*s;return r;}}
    r.way[0]=u;r.way[1]=w;r.out[0]=w;r.out[1]=-u;return r;
  }
  const spot={w:[0,0],way,out,gap:9};
  function where(){if(!around(p.x,p.y+.9,p.z,spot))return S.here=null;S.gap=spot.gap;spot.w[1]-=.9;S.look=R.ease(-15,-4,c.sense(spot.w[0],spot.w[1]+1))*.8;return S.here=spot.w;}
  // (Heights are those of your feet; the way is drawn where your hands are.)
  const hands=w=>[w[0],w[1]+1.1];
  function start(){S.going=false;S.done=false;Object.assign(B,R.body());S.kept=o.keep?o.keep():null;}
  function again(){S.time=0;S.falls=0;start();S.fade='';S.dark=0;o.put();told('start');}
  // Another climb from here on (a giant has several places): its time and falls begin anew; what you have now is what you have at its start.
  function use(climb){c=S.climb=climb;S.time=0;S.falls=0;S.fade='';S.dark=0;start();}
  function fall(){S.fade='out';S.fell=true;told('fall');}
  function body(dt){
    if(S.fade==='out'){S.dark=min(1,S.dark+dt/R.DARK);if(S.dark>=1){S.fade='in';S.falls++;const k=S.kept;o.put();if(o.give)o.give(k);start();S.kept=k;told('start');}}
    else if(S.fade==='in'){S.dark=max(0,S.dark-dt/R.LIGHT);if(!S.dark)S.fade='';}
    const w=level.safe&&level.safe()/* CRYSTALS: in a bubble */?S.here=null:where(),s=climb.state;E.pull[0]=E.pull[1]=E.pull[2]=0;E.tire=1;
    if(!w){Object.assign(B,{st:'',k:0,near:0,felt:0,lift:0,d:-1e9});return room.body(dt);}
    const holds=climb.active&&s.mode!=='mantle';
    const e=s.mode==='mantle'&&!B.st?null:R.step(c,B,hands(w),{holds,stands:p.ground,tired:holds&&s.stam<=1e-9},dt);
    if(e==='throw'){
      const a=[way[0]*B.u*2.5+out[0]*3.2,2.4+B.v*2,way[1]*B.u*2.5+out[1]*3.2];if(room.sticks&&room.sticks.state.rope)room.sticks.letGo('wind');
      climb.fling({x:a[0],y:a[1],z:a[2]});p.ground=false;say('edge','throw',1,-side());told('throw');
    }
    if(e==='back'){s.stam=max(s.stam,R.GIVES);for(const h of s.hands)h.cool=0;say('edge','drop',.8);told('back');}
    // (No hold on the way: only once it lets go of you.)
    if(B.st==='flies'&&climb.active)climb.fling({x:p.vx,y:p.vy,z:p.vz});
    if(B.st){p.ground=false;p.fling=true;if(room.chute)room.chute.reset();}
    for(let i=0;i<3;i++)E.pull[i]=i===1?B.pull[1]:(i?way[1]:way[0])*B.pull[0];E.tire=B.tire;
    if(!S.fade&&!S.done&&c.fell(w[1]))fall();
    return room.body(dt);
  }
  // Nothing holds you: on your feet, in the air, under the parachute.
  function drag(dt){
    if(room.drag)room.drag(dt);const w=S.here;if(!w||climb.active)return;
    v.along=p.vx*way[0]+p.vz*way[1];v.off=p.vx*out[0]+p.vz*out[1];v.up=p.vy;const a=v.along,b=v.off,u=v.up;
    R.blow(c,B,hands(w),v,{ground:p.ground,gap:S.gap},dt);
    p.vx+=(v.along-a)*way[0]+(v.off-b)*out[0];p.vz+=(v.along-a)*way[1]+(v.off-b)*out[1];p.vy+=v.up-u+(B.st?20.5*dt:0);
    if(room.chute&&room.chute.open)p.vy+=R.rises(S.gap,B.d)*dt;
  }
  const side=()=>{const x=-way[0]*B.u,z=-way[1]*B.u;return x*cos(p.yaw)-z*sin(p.yaw);},ahead=()=>{const x=-way[0]*B.u,z=-way[1]*B.u;return -x*sin(p.yaw)-z*cos(p.yaw);};
  function update(dt){
    room.update(dt);if(!S.here)return;
    if(!S.going&&!S.fade&&!S.done){const q=c.start,t=to(p.x,p.y,p.z);if(climb.active||hypot(t[0]-q.x,t[1]-q.y,t[2]-q.z)>4)S.going=true;}
    if(S.going&&!S.done)S.time+=dt;
    if(!S.done&&!S.fade&&p.ground){const t=to(p.x,p.y,p.z);if(c.done(...t)){S.done=true;S.going=false;told('done',{time:S.time,falls:S.falls});}}
  }
  if(typeof edgeSound!=='undefined'&&typeof audio!=='undefined')edgeSound.ready();
  let then=performance.now(),clock=0,shake=0,lean=0,pitch=0;
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);
    // It shakes you, more and more; it leans you the way it blows; as it takes you, all of it.
    const k=B.st==='flies'?1:max(B.felt*.85,B.lift),a=side(),b=ahead(),ease=1-exp(-dt*6);shake+=((B.st==='hangs'?.35:k)-shake)*ease;lean+=(a*(B.st==='flies'?.16:.055*k)-lean)*ease;pitch+=(b*(B.st==='flies'?.07:.03*k)-pitch)*ease;
    const j=shake*shake,g=.75+.25*sin(clock*3.1)*sin(clock*1.3+1);
    camera.rotation.z+=lean+.0065*j*g*sin(clock*31)*sin(clock*7.3);camera.rotation.x+=pitch+.0055*j*g*sin(clock*37+2)*sin(clock*5.1+1);camera.position.y+=.014*j*g*sin(clock*41+1)*sin(clock*9.7);camera.position.x+=.011*j*g*sin(clock*35)*cos(p.yaw);camera.position.z-=.011*j*g*sin(clock*35)*sin(p.yaw);
    if(o.art)o.art.view(camera,dt,S);
    say('edgeAir',S.here&&!S.done?max(B.near,B.st?.9:0):0,B.st==='flies'?1:max(B.felt*gust(B.clock),B.lift),a,b);
  }
  start();
  return Object.assign(Object.create(room),{edge:Object.assign(S,{again,around,use}),body,drag,update,view,halt(){room.halt();say('edgeAir',0);}});
}
