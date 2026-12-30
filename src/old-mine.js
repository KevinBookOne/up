'use strict';
// THE OLD MINE: left on him from the war, half grown over, its clockwork still wound up. Who comes near wakes it: its shutters spring open, its horns come out, it ticks and blinks, faster the nearer he is. Within NEAR m its spring runs off: FUSE s later it blows up: that throws one off the wall, it wounds nobody.
// A bullet sets it off from any distance: from far off it goes off alone. It tears plates from him (rivet-plates.js) and brittle rock (brittle-rock.js), and with that opens a way; mines near each other go off in a row.
// Never as he moves, nor so shortly before that it would end in it, nor within REST s after a fall: then it only ticks, as fast as it can.
// mineRules: the numbers; oldMine(o): one mine: when it does what (pure, Node-tested: tests/old-mine-tests.js). oldMines(level, list, o): hangs them into any level: a room that stands still, the kit's rooms, any part of the walking giant (level-frame.js, level-solid.js). How it looks and moves: old-mine-look.js; how it bursts: old-mine-blast.js; heard: old-mine-sound.js.
// list: plain numbers, any number of mines: {u, v (as o.place knows them) or at: [x, y, z] and out: [x, 0, z]: where on the wall, turn: round its own middle (degrees), size (1: 1.4 m across), wake, near, reach (m, left out: as below), wall: its id, seed}. o: {place, again: s until another one hangs there (0: never), key: a key that brings all back at once}.
const mineRules=(()=>{
  const {min,max,pow,hypot}=Math;
  // WAKE: from so near it wakes (m, from your chest to it), CALM: farther than that for STILL s: it goes to sleep again; NEAR: its spring runs off; REACH: whoever is so near then is thrown off.
  // AWAY: whoever is so much farther off than the nearest he was since its spring began to run off has got away, wherever he is by then: he let go, or climbed back: only shaken. Who stays, or goes on, is thrown. (From the nearest, not from where he was at the warning: his swing carries him on for a moment before he can turn back. Measured: who stays or goes on: .06 m at most, who creeps down on shallow picks: less than .15, who lets go or climbs back .5 s late: .19 at least.)
  const WAKE=9,CALM=10.4,STILL=1.1,NEAR=4,REACH=4.5,AWAY=.15;
  // OPENS: s from the first stir until it ticks; FUSE: from the last warning to the blast; SHUTS: until it sleeps again; REST: s after a fall it waits.
  const OPENS=.55,FUSE=1,SHUTS=.9,REST=2;
  // Hit by a bullet it is gone after SHOT s. CHAIN: another mine within so many m goes off, too, after ROW: s, and s for each m. PLATE: so near an iron plate or brittle rock is torn away (m).
  const SHOT=.05,CHAIN=7.5,ROW=[.16,.045],PLATE=4.2;
  // HIT: how large it is for a bullet (m), FAR: from how far; BODY: how far it stands out, how wide it is (m), for whoever runs into it. COMES: s until a new one sits.
  const HIT=.62,FAR=90,BODY=[.66,.62],COMES=1.5;
  // SLOW, FAST: s from one tick to the next, at WAKE, at NEAR.
  const SLOW=1.02,FAST=.125,gap=(d,near=NEAR,wake=WAKE)=>FAST*pow(SLOW/FAST,max(0,min(1,(d-near)/(wake-near))));
  // How the blast throws: aside, off the wall, up (m/s): most right beside it, less at its edge. Then the air rushes back into the place where it was, and draws you to the wall again: so one can catch it, some metres lower: DRAW m/s2, for DRAWS s, to CLOSE m of it, at most IN m/s; not faster down than SINK.
  const THROW=[5.2,3.6,2.4],DRAW=16,DRAWS=1.8,CLOSE=.72,IN=4.6,SINK=6;
  // from: the mine's middle, chest: yours, n: the wall's way out where you hang; -> [x, y, z] or null: too far.
  function thrown(from,chest,n,reach=REACH){
    const w=chest.map((v,i)=>v-from[i]),d=hypot(...w);if(d>reach)return null;const k=1-.35*d/reach,m=w[0]*n[0]+w[2]*n[2],a=[w[0]-n[0]*m,w[1],w[2]-n[2]*m],l=hypot(...a)||1,s=a.map(v=>v/l);
    return [(s[0]*THROW[0]+n[0]*THROW[1])*k,max(-1.5,s[1]*3.2*k)+THROW[2]*k,(s[2]*THROW[0]+n[2]*THROW[1])*k];
  }
  // v: how one flies, n: the wall's way out, d: how far off it is (m), t: s since the blast. -> v
  function drawn(v,n,d,t,dt){
    if(t<.22)return v;const now=v[0]*n[0]+v[2]*n[2],want=-min(IN,max(0,(min(d,4)-CLOSE)*3.2)),next=now>want?max(want,now-DRAW*dt):min(want,now+DRAW*dt),k=Math.exp(-.9*dt);
    return [(v[0]-n[0]*now)*k+n[0]*next,max(-SINK,v[1]),(v[2]-n[2]*now)*k+n[2]*next];
  }
  return {WAKE,CALM,STILL,NEAR,REACH,AWAY,OPENS,FUSE,SHUTS,REST,SHOT,CHAIN,ROW,PLATE,HIT,FAR,BODY,COMES,SLOW,FAST,gap,THROW,DRAWS,CLOSE,SINK,thrown,drawn};
})();
// o: {at, out: its way out (unit, 3 numbers), turn (rad), size, wake, near, reach, seed}, all in the metres of what it sits on.
// step(dt, you): you: {d: m from your chest to it, or Infinity: not to be seen from there, may: may it blow up now?, free: nobody is where a new one would come} or null: nobody there. state: 'sleeps' 'wakes' 'ticks' 'calms' 'fuse' 'struck' 'gone' 'comes'. ticks: how many so far; eta: s until it blows up, or Infinity; pace: 0 .. 1: how fast it ticks.
// events: 'wake', 'tick' {k: pace}, 'fuse', 'waits' (you are near, but he moves), 'calm', 'sleeps', 'struck' {how}, 'blast' {away: you have got away from it}, 'comes', 'sits'.
function oldMine(o){
  const R=mineRules,{min,max,hypot,cos,sin,sqrt}=Math,size=o.size||1,wake=o.wake||R.WAKE,near=min(o.near||R.NEAR,wake-1),reach=o.reach||near+R.REACH-R.NEAR,calm=wake+R.CALM-R.WAKE;
  const M={o,size,wake,near,reach,calm,state:'sleeps',t:0,ticks:0,phase:0,far:0,pace:0,wait:0,eta:Infinity,d:Infinity,waits:false,events:[],again:o.again||0,at:[0,0,0],side:[1,0,0],up:[0,1,0],out:[0,0,1]};
  // Where it sits: at, its way out, turned about it.
  function put(at,out,turn=o.turn||0){
    const l=hypot(...out)||1,n=out.map(v=>v/l),h=hypot(n[0],n[2]),s=h>.02?[n[2]/h,0,-n[0]/h]:[1,0,0],u=[n[1]*s[2]-n[2]*s[1],n[2]*s[0]-n[0]*s[2],n[0]*s[1]-n[1]*s[0]],c=cos(turn),q=sin(turn);
    M.at=[...at];M.out=n;M.side=s.map((v,i)=>v*c+u[i]*q);M.up=u.map((v,i)=>v*c-s[i]*q);return M;
  }
  const world=([a,b,c])=>[0,1,2].map(i=>M.at[i]+(M.side[i]*a+M.up[i]*b+M.out[i]*c)*size),own=p=>{const x=p[0]-M.at[0],y=p[1]-M.at[1],z=p[2]-M.at[2],q=v=>(x*v[0]+y*v[1]+z*v[2])/size;return [q(M.side),q(M.up),q(M.out)];};
  // Its middle: what is measured from.
  const middle=()=>world([0,0,.34]),there=()=>M.state!=='gone'&&M.state!=='comes';
  // Metres to it, for whoever runs into it, no more than most.
  function F(x,y,z,most=1e3){
    if(!there())return most;const e=x-M.at[0],f=y-M.at[1],g=z-M.at[2],r=size,far=hypot(e,f,g)-1.1*r;if(far>=most)return most;if(far>.6)return min(most,far);
    const c=e*M.out[0]+f*M.out[1]+g*M.out[2],s=sqrt(max(0,e*e+f*f+g*g-c*c)),A=R.BODY[1]*r,B=R.BODY[0]*r,k0=hypot(s/A,c/B),k1=hypot(s/A/A,c/B/B)||1;return min(most,k0*(k0-1)/k1);
  }
  const say=(type,more)=>M.events.push({type,...more});
  const to=(s,type,more)=>{M.state=s;M.t=0;if(type)say(type,more);};
  function struck(how='gun',wait=R.SHOT){if(!there()||M.state==='struck'&&M.wait-M.t<=wait||M.state==='fuse'&&R.FUSE-M.t<=wait)return false;const was=M.state==='struck';M.state='struck';M.t=0;M.wait=wait;if(!was)say('struck',{how});return true;}
  // A ray meets it: m, or Infinity.
  function hit(p,d,r=R.HIT*size){if(!there())return Infinity;const q=middle(),x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],t=x*d[0]+y*d[1]+z*d[2];if(t<=0||t>R.FAR)return Infinity;const e=hypot(x-d[0]*t,y-d[1]*t,z-d[2]*t);return e<r?max(0,t-sqrt(r*r-e*e)):Infinity;}
  function step(dt,you){
    M.t+=dt;const d=M.d=you?you.d:Infinity,s=M.state;M.eta=s==='fuse'?max(0,R.FUSE-M.t):s==='struck'?max(0,M.wait-M.t):Infinity;
    if(s==='sleeps'){M.pace=0;if(d<M.wake){M.phase=.6;M.far=0;to('wakes','wake');}}
    else if(s==='wakes'){if(M.t>=R.OPENS)to('ticks');}
    else if(s==='ticks'){
      M.far=d>M.calm?M.far+dt:0;const g=d>M.calm?R.SLOW*(1+M.far):R.gap(d,M.near,M.wake);M.pace=d>M.calm?0:max(0,min(1,(M.wake-d)/(M.wake-M.near)));M.phase+=dt/g;
      if(M.phase>=1){M.phase=min(.99,M.phase-1);M.ticks++;say('tick',{k:M.pace});}
      if(d<M.near){if(!you||you.may!==false){to('fuse','fuse');M.least=d;M.waits=false;M.eta=R.FUSE;}else if(!M.waits){M.waits=true;say('waits');}}else M.waits=false;
      if(M.state==='ticks'&&M.far>R.STILL){to('calms','calm');M.pace=0;}
    }
    else if(s==='calms'){if(d<M.wake){to('ticks');M.far=0;M.phase=.5;say('wake',{again:true});}else if(M.t>=R.SHUTS)to('sleeps','sleeps');}
    else if(s==='fuse'){M.pace=1;M.least=min(M.least,d);if(M.t>=R.FUSE-1e-9)blast();}
    else if(s==='struck'){if(M.t>=M.wait-1e-9)blast();}
    else if(s==='gone'){if(M.again>0&&M.t>=M.again&&(!you||you.free!==false))to('comes','comes');}
    else if(s==='comes'){if(M.t>=R.COMES){if(you&&you.free===false){to('gone');return;}whole();say('sits');}}
  }
  function blast(){const at=middle(),away=M.state==='fuse'&&M.d>M.least+R.AWAY;M.state='gone';M.t=0;M.eta=0;M.pace=0;say('blast',{at,out:[...M.out],away});}
  function whole(){Object.assign(M,{state:'sleeps',t:0,phase:0,far:0,pace:0,eta:Infinity,ticks:0,waits:false});}
  put(o.at||[0,0,0],o.out||[0,0,1]);
  return Object.assign(M,{put,world,own,middle,there,F,hit,struck,step,whole});
}

// ==================== in a level ====================
// level.mines: {list, set(list): others, at once, without loading; fits(entry): '' = it sits well, 'rock': under a part of it there is none, 'near': another one is closer than 1.5 m; all(): bring them all back, blasts: how many so far, thrown: how often you were}. level.blasts: whoever is to feel a blast puts a function there: f({at: {x, y, z} (yours), r, who}): so does brittle-rock.js; the beetle's burst tells it, too: that sets off a mine near by.
function oldMines(level,list,o={}){
  const wall=e=>e.wall?level.walls.find(w=>w.id===e.wall):level.walls&&level.walls[0],place=o.place||((q,u,v,w)=>[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u]);
  const make=(e,i)=>{const q=e.at?null:wall(e),rock=q&&!o.place&&typeof journeyRock!=='undefined'?journeyRock.at(q).high(e.u,e.v):0,n=e.out||[q.n[0],0,q.n[1]],from=e.at||place(q,e.u,e.v,rock||0);
    return Object.assign(oldMine({...e,at:from,out:n,turn:(e.turn||0)*Math.PI/180,seed:e.seed||i*7+3,again:e.again??o.again??0}),{entry:e,no:i,part:q?q.part:e.part||null,from,face:n,seated:false,seen:true,plate:null});},mines=list.map(make);
  level.mines={list:mines,make,blasts:0,thrown:0};level.blasts=level.blasts||[];
  // (One solid for each part of him that has a wall: so others may come later: set.)
  const parts=[...new Set([...mines.map(M=>M.part),...(level.walls||[]).map(q=>q.part)])],S=levelSolid(level,parts.map(part=>({part,F:(x,y,z,d)=>{for(const M of mines)if(M.seated&&M.part===part)d=M.F(x,y,z,d);return d;},kind:'bronze'}))),demo=level.demo;
  level.demo=(scene,p,fight)=>{const room=demo(scene,p,fight);S.attach();return minePlay(scene,p,fight,level,mines,o,room);};
  return level;
}
// To try them on The Veteran (?level=veteran&mines=1; off by default): two in a row on open rock over the first camp, brittle rock beside the lower one.
oldMines.TRY=[{u:317.5,v:-525},{u:318,v:-520,turn:40}];
function minePlay(scene,p,fight,level,mines,o,room){
  const R=mineRules,{hypot,min,max,sin,cos}=Math,light=levelLight(level),climb=room.climb,C=()=>climb.state,body=level.body||null,sound=typeof mineSound!=='undefined'?mineSound.voice(p):null,say=(k,v,at,q)=>{if(sound)sound.say(k,v,at,q);};
  const parts=new Map(),MANY=48,art=typeof mineArt!=='undefined'?mineArt(scene,light,level):null,shine=typeof shotShine!=='undefined'?shotShine(scene,MANY):null;
  function join(M){if(!parts.has(M.part)){const H=levelFrame(level,M.part);parts.set(M.part,{H,blast:typeof mineBlast!=='undefined'?mineBlast(scene,light,level,H):null});}M.P=parts.get(M.part);M.H=M.P.H;if(art)art.add(M);}
  mines.forEach(join);
  level.mines.set=l=>{for(const M of mines.splice(0))if(art)art.remove(M);l.forEach((e,i)=>{const M=level.mines.make(e,i);mines.push(M);join(M);});for(const P of parts.values())if(P.blast)P.blast.clear();};
  level.mines.fits=e=>{const M=level.mines.make(e,mines.length);join(M);M.H.turn();const on=seat(M),r=!on||M.crust.length<10||Math.max(...M.crust.map(q=>-q[2]))>.55?'rock':mines.some(N=>N.entry!==e&&N.part===M.part&&hypot(...N.from.map((v,i)=>v-M.from[i]))<1.5)?'near':'';if(art)art.remove(M);return r;};
  const walk=()=>body?body.jolts.M:room.play&&room.play.M||room.giant&&room.giant.M||room.course&&room.course.M||null,shake=k=>{if(room.shake)room.shake.k=max(room.shake.k||0,k);};
  const back=(M,v)=>frameAt(M.H.fro,v);
  // ---------- where it sits: on the rock as it is there, or on a plate that hangs before it (then it goes with the plate) ----------
  function seat(M){
    const H=M.H,n=M.face,plates=(level.plates||[]).filter(P=>P.part===M.part),brittle=(level.brittle?level.brittle.list:[]).filter(B=>B.part===M.part),F=(x,y,z)=>{let d=H.F(x,y,z);for(const P of plates)d=min(d,P.F(x,y,z,d));for(const B of brittle)d=min(d,B.F(x,y,z,d));return d;};
    if(!H.made(M.from))return false;const cast=q=>{const a=q.map((v,i)=>v+n[i]*5);for(let k=0;k<90;k++){const d=F(...a);if(d<.012)return a;const s=max(.012,min(.6,d*.85));for(let i=0;i<3;i++)a[i]-=n[i]*s;if((a[0]-q[0])*n[0]+(a[2]-q[2])*n[2]<-4)return null;}return a;};
    // (Its own body is not what it sits on.)
    M.seated=false;const c=cast(M.from);if(!c)return false;const s=[n[2],0,-n[0]],r=.62*M.size,ring=[];for(let i=0;i<10;i++){const a=i*.6283,q=cast([c[0]+s[0]*cos(a)*r,c[1]+sin(a)*r,c[2]+s[2]*cos(a)*r]);if(q)ring.push(q);}
    // (The plane its rim lies on: from the ten places round it; a few of them stand out through it: there it is grown in.)
    let g=[n[0],0,n[2]];if(ring.length>7){let x=0,y=0,sx=0,sy=0;for(const q of ring){const a=(q[0]-c[0])*s[0]+(q[2]-c[2])*s[2],b=q[1]-c[1],h=(q[0]-c[0])*n[0]+(q[2]-c[2])*n[2];x+=a*h;y+=b*h;sx+=a*a;sy+=b*b;}const k=v=>max(-.45,min(.45,v)),a=k(x/(sx||1)),b=k(y/(sy||1));g=[n[0]-s[0]*a,-b,n[2]-s[2]*a];}
    const l=hypot(...g),u=g.map(v=>v/l),out=ring.map(q=>(q[0]-c[0])*u[0]+(q[1]-c[1])*u[1]+(q[2]-c[2])*u[2]).sort((a,b)=>a-b),lift=ring.length?max(-.10,min(.22,out[Math.floor(out.length*.6)]))*.8:0;
    M.put(c.map((v,i)=>v+u[i]*(lift-.03)),u);M.plate=null;M.crust=ring.map(q=>M.own(q));
    for(const P of plates)if(P.solid&&P.F(...c,9)<.05)M.plate={P,a:P.own(M.at),d:[M.out,M.up].map(v=>P.own(M.at.map((q,i)=>q+v[i])))};
    M.seated=true;if(art)art.seat(M,F);return true;
  }
  function follows(M){const q=M.plate;if(!q||q.P.state==='gone')return;const a=q.P.world(q.a),n=q.P.world(q.d[0]).map((v,i)=>v-a[i]),u=q.P.world(q.d[1]).map((v,i)=>v-a[i]);M.at=a;M.out=n;M.up=u;M.side=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]];}
  // ---------- can it be seen from there: round a corner or behind iron one is safe from it ----------
  function open(M,q){
    const a=M.world([0,0,.75]),n=12,plates=(level.plates||[]).filter(P=>P.solid&&P.part===M.part&&P!==(M.plate&&M.plate.P));
    for(let i=1;i<n;i++){const t=i/n,b=a.map((v,k)=>v+(q[k]-v)*t);if(M.H.F(...b)<-.45||plates.some(P=>P.F(...b,9)<-.2))return false;}return true;
  }
  // ---------- when it may not: he moves, will move, you have just fallen, another danger is on ----------
  let rest=0,fell=false,thrown=body?body.jolts.thrown:0;const tow={t:0,s:0,n:[0,0,0]};if(body)body.moves.push(m=>{tow.n=frameWay(m,tow.n);});
  if(level.moves){const on=level.moves.on;level.moves.on=(e,d)=>{if(e==='swept')fell=true;return on(e,d);};}
  // (level.perils: [{who, on(): is it just now a danger to you}]: never two at once: while another one is on, a mine only ticks; while a mine's spring runs off, the others wait.)
  const perils=level.perils=level.perils||[];const runs=()=>mines.some(M=>M.state==='fuse'&&M.d<M.reach+1.5);perils.push({who:'mine',on:runs});(level.busy=level.busy||[]).push(runs);/* (the siege bow keeps its list there: foe-bow.js: each asks the other) */
  function fair(dt){
    const s=C(),air=s.mode==='free'&&!p.ground;if(body&&body.jolts.thrown!==thrown){thrown=body.jolts.thrown;fell=true;}if(air&&p.vy<-7||s.mode==='save'||s.mode==='scrape')fell=true;
    if(fell){rest=R.REST;if(!air&&s.mode!=='save'&&s.mode!=='scrape')fell=false;}else rest=max(0,rest-dt);if(rest>0||fell||perils.some(q=>q.who!=='mine'&&q.on())||level.busy.some(f=>f!==runs&&f()))return false;
    const W=walk();if(!W)return true;let soon=Infinity;for(const q of W.S.moves||[]){const t=q.t0-W.S.t,end=q.m&&q.m.end!==undefined?t+q.m.end:t+1;if(t<=0&&end>0)return false;if(t>0)soon=min(soon,t);}
    if(body&&body.jolts.until&&!(body.S.here<0||body.S.walk.rate<=0||body.S.calm))soon=min(soon,body.jolts.until());return soon>R.FUSE+.12;
  }
  // ---------- it bursts ----------
  // kick: how your head is thrown aside by it (view).
  const kick={k:0,x:0,z:0,t:0};
  function blast(M,e){
    const at=back(M,e.at),far=hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z);level.mines.blasts++;
    if(M.P.blast)M.P.blast.boom(e.at,e.out,M);if(art)art.gone(M);say('blast',1,at);if(far>25)say('far',.8,at,{wait:min(.25,far/340)});shake(far<6?3.2:4.6/(1+.16*far));
    // Who is near is thrown, if nothing stands between.
    const chest=frameAt(M.H.to,[p.x,p.y+.95,p.z]);if(hypot(chest[0]-e.at[0],chest[1]-e.at[1],chest[2]-e.at[2])<M.reach&&!e.away&&open(M,chest)&&!(room.sticks&&room.sticks.swinging)){
      const s=C(),l=s.hands.find(h=>h.st==='stuck');let n=s.n||l&&l.n;if(!n){const g=level.normal(p.x,p.y+1.1,p.z,.4),k=hypot(g[0],g[2])||1;n={x:g[0]/k,z:g[2]/k};}
      const v=R.thrown(at,[p.x,p.y+.95,p.z],[n.x,0,n.z],M.reach);if(v){climb.fling({x:v[0],y:v[1],z:v[2]});p.jumpWait=0;for(const h of C().hands)h.cool=0;tow.t=R.DRAWS;tow.s=0;tow.n=[n.x,0,n.z];fell=true;level.mines.thrown++;kick.k=1;kick.x=v[0]/5;kick.z=v[2]/5;}
    }
    // What it tears away: iron plates; brittle rock (level.blasts); stones that crumble. Mines near by go off one after the other.
    for(const P of level.plates||[]){if(P.part!==M.part||!P.solid)continue;const q=P.own(e.at);if(Math.abs(q[2])<2.4&&P.edge(q[0],q[1])<R.PLATE*.45){P.left.forEach((on,i)=>{if(on)P.shot(i);});if(P.state==='groans')P.t=max(P.t,.43);}}
    for(const N of mines)if(N!==M&&N.part===M.part&&N.seated){const d=hypot(...N.middle().map((v,i)=>v-e.at[i]));if(d<R.CHAIN)N.struck('row',R.ROW[0]+R.ROW[1]*d);}
    level.telling=true;for(const f of level.blasts)f({at:{x:at[0],y:at[1],z:at[2]},r:R.PLATE,who:'mine',out:frameWay(M.H.fro,e.out)});level.telling=false;
    for(const q of level.tiles||[])if(typeof climbRules!=='undefined'&&Number.isFinite(q.x)&&hypot(q.x-at[0],q.y-at[1],q.z-at[2])<R.PLATE)climbRules.crack(q);
    for(const h of room.herds||[])if(h.pack&&h.to&&h.pack.kill){const a=frameAt(h.to,at);for(const c of h.pack.list)if(!c.dead&&c.pos&&hypot(c.pos[0]-a[0],c.pos[1]-a[1],c.pos[2]-a[2])<R.PLATE)h.pack.kill(c,[c.pos[0]-a[0],c.pos[1]-a[1]+1,c.pos[2]-a[2]]);}
    if(typeof giantNoise!=='undefined')giantNoise.make(at,giantNoise.LOUD.blast,'blast');
  }
  // (Whatever else bursts near by sets it off, too: a beetle, a bomb.)
  const near=q=>{if(level.telling)return;for(const M of mines){if(!M.seated||!M.H.on())continue;const a=back(M,M.middle()),d=hypot(a[0]-q.at.x,a[1]-q.at.y,a[2]-q.at.z);if(d<(q.r||3)+1.5)M.struck('row',R.ROW[0]+R.ROW[1]*d);}};level.blasts.push(near);
  {const was=level.blown;level.blown=(at,r)=>{if(was)was(at,r);near({at,r:3});};}
  function heard(M,e){
    if(e.type==='blast'){blast(M,e);return;}
    const at=back(M,M.middle()),v={wake:e.again?.6:1,tick:.55+.45*(e.k||0),fuse:1,calm:.8,struck:e.how==='row'?.5:1,sits:.8}[e.type];
    if(v)say(e.type==='wake'&&e.again?'horn':e.type==='struck'?'hit':e.type,v,at,e.type==='tick'?{pitch:1+.10*e.k+.02*(M.ticks%2)}:undefined);if(art)art.on(M,e);
    // As it stirs, what has grown over it breaks: crumbs and dust fall; with each hard tick a few more.
    const B=M.P.blast;if(!B)return;const rim=(k=.72,z=.12)=>{const g=Math.random()*6.283;return M.world([cos(g)*k,sin(g)*k,z]);};
    if(e.type==='wake'){for(let i=0;i<(e.again?3:9);i++){const a=rim();B.dust(a,M.out,1,{size:[.08,.50],speed:.7,life:1.5,thick:.26,spread:.10});B.stones(a,M.out,2,{speed:1.1,size:.022,spread:.07});}}
    else if(e.type==='tick'&&e.k>.35){B.stones(rim(),M.out,1,{speed:.6,size:.016,spread:.05});if(e.k>.7&&M.ticks%2)B.dust(rim(),M.out,1,{size:[.05,.30],speed:.5,life:1,thick:.18,spread:.05});}
    else if(e.type==='fuse')for(let i=0;i<12;i++){const a=rim();B.stones(a,M.out,2,{speed:1.8,size:.024,spread:.06});B.dust(a,M.out,1,{size:[.08,.5],speed:1,life:1.2,thick:.26,spread:.08});}
    else if(e.type==='sits'&&!e.quiet)B.dust(M.world([0,0,0]),M.out,10,{size:[.15,.7],speed:1.6,spread:.7});
  }
  // Its spring runs off: hot smoke is driven out through the seam, all round, harder and harder.
  function seethes(M,dt){
    const B=M.P.blast,t=M.t/R.FUSE;if(!B)return;M.jet=(M.jet||0)+dt*(26+70*t);while(M.jet>1){M.jet--;const g=Math.random()*6.283,c=cos(g),s=sin(g),a=M.world([c*.66,s*.66,.28]),b=M.world([c*1.66,s*1.66,.34]),v=1.2+4.2*t;B.puff(a,{v:b.map((q,i)=>(q-a[i])*v),size:[.03,.10+.20*t],life:.35+.3*t,thick:.35+.25*t,pale:.45,heat:t>.6?(t-.6)*1.6:0,cool:.08,drag:4.5,rise:.6});}
  }
  // ---------- what one can hit ----------
  const other=level.foes;
  level.foes={...other,
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const M of mines){if(!M.seated||!M.H.on())continue;const t=M.hit(frameAt(M.H.to,a),frameWay(M.H.to,d));if(t<(b?b.dist:Infinity))b={dist:t,foe:M,mine:M,shut:true};}return b;},
    // (A pickaxe in it: iron on iron, and its spring runs off at once.)
    shoot(h,how){if(!h.mine)return other.shoot(h,how);const M=h.mine,a=back(M,M.middle());fight.spark(new THREE.Vector3(...a),'rock',18);if(how==='pick'){say('knock',1,a);M.struck('pick',.35);return false;}return M.struck('gun');}};
  // ---------- each step ----------
  let look=0;
  function update(dt){
    room.update(dt);if(body&&body.S.wait)return;const may=fair(dt);look-=dt;const fresh=look<=0;if(fresh)look=.1;
    for(const M of mines){
      // (His part is not near you: nothing is there; one that went off stays gone as long as anywhere.)
      const on=M.H.turn();if(M.soon&&!(on&&beside(M)))sits(M);
      if(!on){if(M.state==='gone')M.step(dt,null);else if(M.state!=='sleeps')M.whole();M.events.length=0;continue;}
      if(!M.seated&&!(fresh&&seat(M)))continue;follows(M);
      const chest=frameAt(M.H.to,[p.x,p.y+.95,p.z]),m=M.there()?M.middle():M.from,d=hypot(chest[0]-m[0],chest[1]-m[1],chest[2]-m[2]);if(fresh)M.seen=d>M.calm+2||open(M,chest);
      const was=M.state;M.step(dt,{d:M.seen?d:Infinity,may,free:d>max(M.wake,7)&&(!M.plate||M.plate.P.state==='hangs')});if(M.state==='comes'&&was==='gone')seat(M);
      if(M.state==='fuse')seethes(M,dt);for(const e of M.events.splice(0))heard(M,e);}
    for(const P of parts.values())if(P.blast&&P.H.on())P.blast.step(dt);if(sound)sound.step(dt);
  }
  // The air rushes back: it draws who was thrown to the wall again.
  const air=new THREE.Ray();
  function drag(dt){if(room.drag)room.drag(dt);if(!(tow.t>0))return;tow.t-=dt;tow.s+=dt;if(p.ground||climb.active){tow.t=0;return;}const g=level.normal(p.x,p.y+1.1,p.z,.4),l=hypot(g[0],g[2]);if(l>.2)tow.n=[g[0]/l,0,g[2]/l];air.origin.set(p.x,p.y+1.4,p.z);air.direction.set(-tow.n[0],0,-tow.n[2]);[p.vx,p.vy,p.vz]=R.drawn([p.vx,p.vy,p.vz],tow.n,level.rayDistance(air),tow.s,dt);}
  // (All back, but none right beside you: that one comes once you have gone away from it. anew: you begin from the start again, but are still where you were, till it is dark: then it is there as soon as you have been put away from it: soon.)
  const beside=M=>{const c=frameAt(M.H.to,[p.x,p.y+.95,p.z]);return hypot(...c.map((v,i)=>v-M.from[i]))<M.near+1;},sits=M=>{M.soon=false;M.whole();if(M.H.on())seat(M);if(art)art.on(M,{type:'sits',quiet:true});};
  const all=level.mines.all=anew=>{for(const M of mines){if(!M.there()&&M.H.on()&&beside(M)){if(anew)M.soon=true;else M.again=M.again||.5;}else sits(M);}for(const P of parts.values())if(P.blast)P.blast.clear();};
  function key(code){const mine=!!o.key&&code===o.key,r=room.key(code);if(mine||code==='Minus')all(code==='Minus');return mine?'eat':r;}
  // ---------- each picture ----------
  let then=performance.now(),clock=0;
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);light.tick('mines',dt);light.step();camera.updateMatrixWorld();
    if(kick.k>.004){kick.k*=Math.exp(-dt*4.2);kick.t+=dt;const k=kick.k,t=kick.t*34;camera.rotation.z+=.17*k*cos(t*.55)*(kick.x*cos(p.yaw)-kick.z*sin(p.yaw)>0?-1:1);camera.rotation.x+=.06*k*sin(t*.8);}
    if(art)art.view(camera,dt,walk());for(const P of parts.values())if(P.blast)P.blast.view(camera,dt,P.H.on());
    if(shine){for(let i=mines.length;i<MANY;i++)shine.set(i,[0,-1e4,0],1,0);for(const M of mines.slice(0,MANY)){const on=M.seated&&M.H.on()&&M.there();shine.set(M.no,on?back(M,M.world([0,0,.45])):[0,-1e4,0],.42*M.size,on&&M.state!=='struck'?(M.state==='fuse'?.15:.42):0);}shine.view(camera,clock);}
  }
  return Object.assign(Object.create(room),{update,key,view,drag,mines,halt(){room.halt();if(sound)sound.halt();}});
}
if(typeof module!=='undefined')module.exports={mineRules,oldMine,oldMines};
