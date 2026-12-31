'use strict';
// HIS CLOCK: a great dial of old bronze, let into his armour, two hands before it, half grown over. It stands still: rust, silence. In its middle hangs the catch (a verge with its bar, as the oldest clocks have it), with the warm shine of all one can shoot. A shot into it: one tooth goes by, TOCK, and the long hand jerks on by a twelfth, the short one the other way. Whoever hangs on the hand goes with it; who lets go as it strikes home is thrown.
// clockRules: how large, how it goes, what it is made of as a solid (pure, Node-tested: tests/his-clock-tests.js); clockWork(o): one clock: shot(), step(dt, load), F(x, y, z), where a place of a hand is and how fast it goes.
// hisClock(level, list, o): hangs any number of them into a level: after its bolts and armour, before its demo is made. How they look: his-clock-look.js, how they sound: his-clock-sound.js, the test room: his-clock-room.js.
// list: {u, v: the dial's middle (the wall's own metres), turn: aside from the wall (degrees), size, step: so far the long hand goes at each shot (degrees), from: the hour it stands at first, out: farther out (m), again: s until it creeps back to where it stood once nobody is on it or near (0: never), grown: how far it is grown over (0..1), wall: its id}. clockRules.NUMBERS: least, most, step, first. o: {place(q, u, v, out), out(q, u, v), along(q, u, v), again, key}.
// Its own metres: x to the right, y up, z out of the dial, from the dial's middle. Bearings: 0 right, a quarter turn: up.
const clockRules=(()=>{
  const {sin,cos,abs,min,max,hypot,sqrt,exp,PI,atan2,floor,round,ceil}=Math,D=PI/180,TAU=2*PI;
  // FACE: the dial's rim begins there, RIM: it ends; HIGH: so far it stands out. Z: the middle of each hand, T: half as thick; TIP: so long, HOLD: from there on a pick holds in it; TAIL: its other end.
  const FACE=6.4,RIM=7.5,HIGH=.55,LONG={z:1.25,t:.21,tip:6.05,hold:2.45,tail:2.15},SHORT={z:.56,t:.14,tip:3.78,hold:1.85,tail:1.45,from:-60*D,gear:2/3};
  // ROD: the catch turns round it, close before the hub: whoever hangs under it on the hand has it straight over him, before his eyes, not behind his back. CATCH: its middle and how large it is for a bullet (m; a little more from afar: WIDER of a metre for each m).
  const ROD=1.70,CATCH={x:0,y:0,z:ROD+.12,r:.36},WIDER=.012;
  // A shot: DROP s until the tooth is free, then KICK (rad/s) at once and PUSH (rad/s2) more until it strikes home (TOP: never faster); there it springs: HOME, CALM, and bounces with BOUNCE of its speed.
  const STEP=30*D,DROP=.075,KICK=.62,PUSH=4.9,TOP=2.9,HOME=900,CALM=26,BOUNCE=.17;
  // THROW: with so much of the hand's speed one flies off, for so long after it was that fast (LATE, s: a hand that hears the TOCK is a tenth or two late), never faster than MOST (m/s). SWEPT: from this speed on (m/s) it knows no body in its way.
  const THROW=1.15,LATE=.26,MOST=14.5,SWEPT=1.2;
  // CREEP: how it goes back by itself (rad/s). NEAR: nobody nearer than that (m). REST: what hanging on it gives back while it stands (energy a second).
  const CREEP=13*D,NEAR=3.2,REST=9,HOURS=12,BELL={y0:7.74,y1:8.98,r:.76,z:1.32,x:0},BEAM={y:9.36,z:2.15,w:.20,h:.21},WARN=.0;
  // The roots over its rim: from bearing A to B, from r0 to r1, so high.
  const MAT={a:99*D,b:167*D,r0:5.72,r1:8.15,h:.80};
  // (The plate that has fallen out: there one sees its wheels.)
  const GAP={a:-52*D,b:-21*D,r0:2.75,r1:4.35,deep:.42};
  const NUMBERS=[['turn','Turned',-35,35,1,0,'°'],['size','How big',.6,1.25,.05,1],['step','One shot turns it',15,60,5,30,'°'],['from','It stands at first at',1,12,1,6,"o'clock"],['out','Further out',-1,3,.1,0,'m'],['again','Goes back after',0,120,5,40,'s'],['grown','Grown over',0,1,.1,.6]];
  const own=e=>{const o={u:e.u||0,v:e.v||0,wall:e.wall};for(const [k,,a,b,,f] of NUMBERS)o[k]=max(a,min(b,Number.isFinite(e[k])?e[k]:f));o.from=round(o.from);return o;};
  // How wide the hands are, x m from the middle: half of it.
  const at=(x,l)=>{if(x<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(x<=l[i][0]){const [a,p]=l[i-1],[b,q]=l[i],k=(x-a)/(b-a);return p+(q-p)*k;}return l[l.length-1][1];};
  const WIDE={long:[[0,.40],[2.4,.33],[2.5,.31],[4.72,.31],[5.02,.60],[5.35,.52],[6.05,.06]],longTail:[[0,.36],[1.35,.24],[1.7,.52],[2.15,.40]],short:[[0,.32],[1.8,.24],[2.85,.23],[3.0,.42],[3.6,.42],[3.78,.12]],shortTail:[[0,.28],[1.0,.18],[1.2,.36],[1.45,.26]]};
  const wide=(which,x)=>x>=0?at(x,WIDE[which]):at(-x,WIDE[which+'Tail']);
  // A hand as a solid, told along it (x), across (y), out (z).
  function hand(which,x,y,z){const H=which==='long'?LONG:SHORT,a=x-H.tip,b=-H.tail-x,w=abs(y)-wide(which,max(-H.tail,min(H.tip,x))),t=abs(z-H.z)-H.t,e=max(a,b),r=.05,p=max(e,w)+r,q=t+r;return (min(max(p,q),0)+hypot(max(p,0),max(q,0))-r)*.86;}
  const cyl=(r,R,z,z0,z1)=>{const a=r-R,b=max(z0-z,z-z1);return a>0&&b>0?hypot(a,b):max(a,b);};
  // Where a hand is after it has gone by `turned` (rad) since its beginning at hour `from`.
  const longAt=(from,turned)=>PI/2-from*TAU/12-turned,shortAt=turned=>SHORT.from+turned*SHORT.gear;
  return {D,TAU,FACE,RIM,HIGH,LONG,SHORT,ROD,CATCH,WIDER,STEP,DROP,KICK,PUSH,TOP,HOME,CALM,BOUNCE,THROW,LATE,MOST,SWEPT,CREEP,NEAR,REST,HOURS,BELL,BEAM,MAT,GAP,NUMBERS,WIDE,own,wide,hand,cyl,longAt,shortAt};
})();

// One clock, told in its own metres (at its size 1).
function clockWork(o={}){
  const R=clockRules,{sin,cos,abs,min,max,hypot,exp,atan2,PI,round,floor,ceil}=Math,{LONG,SHORT}=R,n=R.own(o),STEP=n.step*R.D,ALL=round(R.TAU/STEP);
  // n: so many teeth have been let go; turned: how far it has gone (rad), v: how fast; wait: s until the tooth is free; w: how far it gives (rad: a rider's weight, his steps); verge: how far the catch is turned, 1 or -1: to which side it lies.
  const C={n:0,turned:0,v:0,wait:0,due:0,home:true,w:0,wv:0,idle:0,creeps:false,loose:false,verge:0,vergeV:0,side:1,kick:0,bell:0,bellV:0,ham:0,hamV:0,strikes:0,since:99,events:[],ticks:0,long:0,short:0,t:0};
  const tell=(e,v=1)=>C.events.push({e,v});
  function place(){C.long=R.longAt(n.from,C.turned)+C.w;C.short=R.shortAt(C.turned)-C.w*.7;C.cl=cos(C.long);C.sl=sin(C.long);C.cs=cos(C.short);C.ss=sin(C.short);}
  place();
  // A bullet has hit the catch.
  function shot(){C.idle=0;C.kick=1;C.side=-C.side;C.vergeV+=C.side*9;tell('hit');if(C.creeps){C.creeps=false;C.loose=true;C.v=0;C.n=ceil(C.turned/STEP-1e-6)-1;}if(C.due>1)return false;/* (two at most wait: the revolver is not that fast) */C.due++;if(C.wait<=0)C.wait=R.DROP;return true;}
  // The full hour: the long hand on top.
  const hour=k=>{const a=n.from*30+k*n.step;return abs(a/360-round(a/360))<1e-6;};
  // load: {x, m}: how far aside of the middle a rider hangs, how heavy (1: he); pull: [x, y] his steps (m/s2). near: is somebody near?
  function step(dt,{load=0,pull=null,near=true}={}){
    let k=max(1,ceil(dt/.004));const h=dt/k;C.since+=dt;C.t+=dt;C.idle=near||!C.home?0:C.idle+dt;
    for(;k>0;k--){
      if(C.due&&(C.wait-=h)<=0){C.due--;C.n++;C.ticks++;C.home=C.loose=false;C.v=max(C.v,0)+R.KICK;C.wait=C.due?R.DROP:0;tell('free');}
      const to=C.n*STEP;
      if(C.creeps){C.v=-R.CREEP*min(1,.15+C.turned/.12);const was=floor(C.turned/STEP+1e-4);C.turned=max(0,C.turned+C.v*h);if(floor(C.turned/STEP+1e-4)!==was)tell('click');C.n=ceil(C.turned/STEP-1e-6);if(C.turned<=1e-4){C.turned=0;C.v=0;C.n=0;C.creeps=false;C.home=true;tell('back');}}
      else if(C.loose){/* (shot at while it crept back: it stands until the tooth is free) */}
      else if(!C.home){C.v=min(R.TOP,C.v+R.PUSH*h);C.turned+=C.v*h;if(C.turned>=to){tell('tock',C.v);C.speed=C.v;C.turned=to;C.v*=-R.BOUNCE;C.home=true;C.verge*=.3;if(hour(C.n))strike();}}
      else{C.v+=((to-C.turned)*R.HOME-C.v*R.CALM)*h;C.turned+=C.v*h;}
      // It gives: under a rider, and with his steps: they shake it, and turn it by nothing.
      const p=pull?(pull[0]*C.sl-pull[1]*C.cl)*.030:0;C.wv+=((-.0045*load+p*.06-C.w)*260-C.wv*7)*h;C.w=max(-.045,min(.045,C.w+C.wv*h));
      C.vergeV+=((C.side*.42-C.verge)*420-C.vergeV*15)*h;C.verge+=C.vergeV*h;
      // The bell and its hammer.
      C.bellV+=(-C.bell*14-C.bellV*.55+(pull?pull[0]*.02:0))*h;C.bell+=C.bellV*h;if(C.ham>0){C.ham-=h;if(C.ham<=0){C.ham=0;C.strikes++;C.since=0;C.bellV-=1.5;/* (away from the hammer: some 20 degrees, one sees it swing) */tell('bell');}}
    }
    if(!C.home||C.creeps||C.n<=0){}else if(n.again>0&&C.idle>n.again&&!C.due){C.creeps=true;C.idle=0;tell('creeps');}
    place();
  }
  function strike(){C.ham=.34;tell('raise');}
  const turn=(which,x,y)=>which==='long'?[C.cl*x-C.sl*y,C.sl*x+C.cl*y]:[C.cs*x-C.ss*y,C.ss*x+C.cs*y],into=(which,x,y)=>which==='long'?[C.cl*x+C.sl*y,-C.sl*x+C.cl*y]:[C.cs*x+C.ss*y,-C.ss*x+C.cs*y];
  // A hand's speed at a place of the dial (m/s).
  const speed=(which,x,y)=>{const w=which==='long'?-C.v:C.v*SHORT.gear;return [-w*y,w*x,0];};
  const long=(x,y,z)=>{const [a,b]=into('long',x,y);return R.hand('long',a,b,z);},short=(x,y,z)=>{const [a,b]=into('short',x,y);return R.hand('short',a,b,z);},hands=(x,y,z)=>min(long(x,y,z),short(x,y,z));
  // ---------- what does not move ----------
  const {MAT,GAP,BELL,BEAM}=R,MID=(MAT.a+MAT.b)/2,HALF=(MAT.b-MAT.a)/2,GM=(GAP.a+GAP.b)/2,GH=(GAP.b-GAP.a)/2;
  function roots(x,y,z){const r=hypot(x,y);if(r<3)return MAT.r0-r;let a=atan2(y,x)-MID;if(a<-PI)a+=R.TAU;const h=MAT.h+.07*sin(a*23)*sin(r*5.1)+.05*sin(r*9+a*11),w=max((abs(a)-HALF)*r,MAT.r0-r,r-MAT.r1)+.30,q=z-h+.30;return (min(max(w,q),0)+hypot(max(w,0),max(q,0))-.30)*.8;}
  const wood=(x,y,z)=>{const a=abs(x)-BEAM.w,b=abs(y-BEAM.y)-BEAM.h,c=max(z-BEAM.z,-3-z),e=max(a,b);return e>0&&c>0?hypot(e,c):max(e,c);};
  function still(x,y,z){
    const r=hypot(x,y);let d;
    // The dial, its rim, what is broken out of it.
    {let f=R.cyl(r,R.FACE+.05,z,-4,0);if(z<.6&&r>GAP.r0-1&&r<GAP.r1+1){const a=(abs(atan2(y,x)-GM)-GH)*r,w=max(a,GAP.r0-r,r-GAP.r1);if(w<0)f=max(f,min(-w,z+GAP.deep));}const a=abs(r-(R.FACE+R.RIM)/2)-(R.RIM-R.FACE)/2+.10,b=z-R.HIGH+.10;d=min(f,min(max(a,b),0)+hypot(max(a,0),max(b,0))-.10);}
    // The hub, the pin with the catch.
    if(r<3)d=min(d,R.cyl(r,.86,z,-1,1.5),hypot(x,y,z-R.ROD-.04)-.30);else d=min(d,r-.9);
    if(y>5){const q=(y-BELL.y0)/(BELL.y1-BELL.y0),e=R.cyl(hypot(x-BELL.x,z-BELL.z),BELL.r*(1-.42*max(0,min(1,q*1.15))),y,BELL.y0,BELL.y1);d=min(d,e*.8,wood(x,y,z));}else d=min(d,BELL.y0-y);
    return d;
  }
  const mats=(x,y,z)=>x<4?roots(x,y,z):4;
  function F(x,y,z,moving=true){const far=hypot(x,y)-10,o=z-2.9;if(far>1||o>1)return max(far,o);let d=min(still(x,y,z),mats(x,y,z));if(moving)d=min(d,hands(x,y,z));return d;}
  // What a pick meets there: {which: 'long', 'short', 'roots', 'beam': there it holds, 'bronze': it rings off} or null: it is not of this clock.
  function what(x,y,z,e=.09){
    const l=long(x,y,z),s=short(x,y,z);if(l<e&&l<=s){const [a]=into('long',x,y);return {which:'long',holds:a>=LONG.hold};}if(s<e){const [a]=into('short',x,y);return {which:'short',holds:a>=SHORT.hold};}
    if(mats(x,y,z)<e)return {which:'roots',holds:true};if(wood(x,y,z)<e)return {which:'beam',holds:true};return still(x,y,z)<e?{which:'bronze',holds:false}:null;
  }
  // Where a ray meets the catch: metres or Infinity.
  function catchHit(a,d){const c=R.CATCH,x=a[0]-c.x,y=a[1]-c.y,z=a[2]-c.z,b=x*d[0]+y*d[1]+z*d[2],l=hypot(x,y,z),r=c.r+R.WIDER*l,q=b*b-l*l+r*r;if(q<0)return Infinity;const t=-b-Math.sqrt(q);return t>=0?t:l<r?0:Infinity;}
  function anew(){Object.assign(C,{n:0,turned:0,v:0,wait:0,due:0,home:true,w:0,wv:0,idle:0,creeps:false,loose:false,ham:0,bell:0,bellV:0,since:99});C.events.length=0;place();}
  return {C,n,STEP,ALL,shot,step,turn,into,speed,long,short,hands,still,roots:mats,wood,F,what,catchHit,anew,hour};
}

// ---------- into a level ----------
function hisClock(level,list,o={}){
  const B=level.clocks=level.clocks||{list:[],play:null,o:{}};B.list.push(...list);Object.assign(B.o,o);if(B.hung)return level;B.hung=true;
  B.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];
  const demo=level.demo;level.demo=(scene,p,fight)=>clockPlay(scene,p,fight,level,B.o,demo(scene,p,fight));
  // What a pick meets: wood and roots hold it, bronze throws it back. On a hand one always hangs before it, never beside or under it: behind it there is no room.
  {const surface=level.surface;level.surface=(q,n)=>{const w=B.play&&B.play.whose(q);return w?{kind:w.holds?'wood':'bronze',tile:-1,lean:false}:surface(q,n);};}
  {const ray=level.rayHit;level.rayHit=(r,hit={})=>{const h=ray(r,hit)||hit;return B.play?B.play.faces(r,h):h;};}
  // One climbs onto no hand (it would throw him), nor onto the catch.
  {const may=level.mayEdge;level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;const w=B.play&&B.play.whose({x,y:y-.05,z},.14);return !w||w.which==='roots'||w.which==='beam';};}
  // His moves: whoever has a firm pick in a hand is held by it: they shake it, and him with it. So do its roots and the bell's beam, as all wood on him (carry.js, veteran-bolts.js): the way up from the hand is no place to be torn off.
  const NO=[0,0,0],held=()=>!!B.play&&B.play.held();B.holds=m=>{const {drag,blow,heave,front,tires}=m;m.drag=()=>held()?NO:drag();m.blow=()=>held()?NO:blow();if(heave)m.heave=()=>held()?0:heave();m.front=()=>!!B.play&&B.play.all()||!!front&&front();
    // (There are bars for the feet on it: hanging there costs nothing, while it stands.)
    m.tires=c=>B.play&&B.play.rests()?0:tires?tires(c):carryRules.tires(c);};
  (level.grips=level.grips||[]).push(m=>B.holds(m));// (full-room.js, veteran-layers.js; the small leg asks B.holds: giant-room.js)
  B.set=l=>{B.list=l.slice();if(B.play)B.play.make();};B.fits=e=>B.play?B.play.fits(e):'';return level;
}
// (To try it on him: ?level=veteran&clock=1; ?level=journey&climb=knee&clock=1, also hip, core, head: his shoulder.)
hisClock.try=(level,id)=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],l=q.camps?q.camps[0]:q.ledges[0],own=v=>q.camps?l.u:journeyRock.at(q).at0(v);return hisClock(level,[{u:own(l.v+11),v:l.v+11,wall:q.id}],{tries:[11,13,9,16,20,25].flatMap(v=>[0,4,-4,8,-8].map(u=>({u:own(l.v+v)+u,v:l.v+v,wall:q.id})))});};

// ---------- in the game: where they hang, what they do to you, what you do to them ----------
function clockPlay(scene,p,fight,level,o,room){
  const R=clockRules,{sin,cos,min,max,hypot,abs,random,exp,PI,atan2}=Math,climb=room.climb,C_=()=>climb.state,body=level.body||null,near=body&&body.near,K=level.space,B=level.clocks,NO=[0,0,0],say=(k,v,q,a)=>{if(typeof clockSound!=='undefined')clockSound.say(k,v,q,p,a);},M_=()=>body?body.jolts.M:room.course&&room.course.M||null;
  const place=o.place||((q,u,v,out)=>journeyRock.at(q).place(u,v,out||0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]),along=o.along||(q=>[q.s[0],0,q.s[1]]);
  let all=[],shine=null,old=[],shown=0;
  function hang(e){
    const q=B.wall(e),n=R.own(e),H=levelFrame(level,q&&q.part),k=n.size,a=n.turn*PI/180,N0=outward(q,e.u,e.v),s=along(q,e.u,e.v),Z=N0.map((v,i)=>v*cos(a)+s[i]*sin(a)),X=[Z[2],0,-Z[0]],root=place(q,e.u,e.v,0),O=root.map((v,i)=>v+Z[i]*n.out),W=clockWork({...e,...(o.again!==undefined?{again:o.again}:{})});
    const c={e,n,H,O,X,Z,k,W,C:W.C,look:null,ready:false,away:99,load:0,pull:[0,0]};
    c.own=v=>{const x=v[0]-O[0],y=v[1]-O[1],z=v[2]-O[2];return [(x*X[0]+z*X[2])/k,y/k,(x*Z[0]+z*Z[2])/k];};c.part=v=>[O[0]+(X[0]*v[0]+Z[0]*v[2])*k,O[1]+v[1]*k,O[2]+(X[2]*v[0]+Z[2]*v[2])*k];
    c.way=v=>[v[0]*X[0]+v[2]*X[2],v[1],v[0]*Z[0]+v[2]*Z[2]];c.back=v=>[v[0]*X[0]+v[2]*Z[0],v[1],v[0]*X[2]+v[2]*Z[2]];
    c.to=v=>c.own(frameAt(H.to,v));c.from=v=>frameAt(H.fro,c.part(v));c.turnTo=v=>c.way(frameWay(H.to,v));c.turnFrom=v=>frameWay(H.fro,c.back(v));
    // (ghost: just struck by a hand: for that moment it is not there for him.)
    c.F=(x,y,z)=>{const v=c.own([x,y,z]);return W.F(v[0],v[1],v[2],!(ghost>0))*k;};return c;
  }
  let ghost=0;
  function make(){
    for(const c of all)if(c.look){c.look.gone();old.push(c.look);}all=B.list.map(hang);
    // What they are for hands, feet and shots. (near.js: S.also: solids that move, CRAB's line; a room: its list `more`.)
    if(near){near.S.also=(near.S.also||[]).filter(m=>!m.clock);for(const c of all)near.S.also.push({clock:true,part:c.H.n,F:c.F});}
    else{level.more=level.more.filter(f=>!f.clock);for(const c of all){const f=(x,y,z,d)=>{const e=c.F(x,y,z);return e<d?e:d;};f.clock=true;level.more.push(f);}}
    if(shine){const m=shine.mesh;scene.remove(m);old.push({free(){m.geometry.dispose();m.material.dispose();}});}shown=0;shine=scene&&typeof shotShine!=='undefined'&&all.length?shotShine(scene,all.length):null;
  }
  // On him: as far out as his rock needs it. -> false: it is not made there yet.
  function seat(c){
    const {H,Z,X,O,k}=c;if(!H.made(O,6*k))return false;let most=-99;
    for(const [r,m,less] of [[0,1,0],[2,6,0],[4,10,0],[6,14,0],[7.2,16,.5]])for(let i=0;i<m;i++){const a=i/m*2*PI,x=cos(a)*r*k,y=sin(a)*r*k;for(let z=7;z>-6;z-=.1)if(H.F(O[0]+X[0]*x+Z[0]*z,O[1]+y,O[2]+X[2]*x+Z[2]*z)<.03){most=max(most,z-less*k);break;}}
    if(most<-90)return false;for(let i=0;i<3;i+=2)O[i]+=Z[i]*(most+.08);return true;
  }
  // May one hang there? '' yes; 'rock': too uneven: it would stand out too far; 'far': his rock is not made there yet.
  function fits(e){const c=hang(e);c.H.turn();if(o.place)return '';const was=c.O.slice();if(!seat(c))return 'far';let deep=0;for(let i=0;i<12;i++){const a=i/12*2*PI,x=cos(a)*7*c.k,y=sin(a)*7*c.k;let z=0;while(z>-9&&c.H.F(c.O[0]+c.X[0]*x+c.Z[0]*z,c.O[1]+y,c.O[2]+c.X[2]*x+c.Z[2]*z)>.05)z-=.2;deep=max(deep,-z);}return deep>4.6?'rock':'';}
  function fit(c){
    if(!o.place&&!c.seated&&!(c.seated=seat(c)))return false;c.base=typeof THREE!=='undefined'?new THREE.Matrix4().set(c.X[0]*c.k,0,c.Z[0]*c.k,c.O[0],0,c.k,0,c.O[1],c.X[2]*c.k,0,c.Z[2]*c.k,c.O[2],0,0,0,1):null;
    if(scene&&typeof clockLook!=='undefined'&&typeof document!=='undefined')c.look=clockLook(scene,level,c);c.ready=true;return true;
  }
  // ---------- what is at a place of yours ----------
  function whose(q,e=.09){for(const c of all){if(!c.ready||!c.H.on())continue;const v=c.to([q.x,q.y,q.z]);if(hypot(v[0],v[1])>10||v[2]>3)continue;const w=c.W.what(v[0],v[1],v[2],e/c.k);if(w){w.c=c;w.v=v;return w;}}return null;}
  // (climb.js wants a wall to hang on: a hand's side and end are told as its front, so far as they look out at all.)
  function faces(r,h){if(!(h.dist<3))return h;const q={x:r.origin.x+r.direction.x*h.dist,y:r.origin.y+r.direction.y*h.dist,z:r.origin.z+r.direction.z*h.dist},w=whose(q,.05);if(!w||w.which==='bronze'||!w.holds)return h;const n=w.c.turnTo([h.nx,h.ny,h.nz]);if(w.which==='roots'&&n[2]<.5&&n[1]>.6)return h;const v=[n[0]*.35,max(-.3,min(.3,n[1])),max(.8,n[2])],l=hypot(...v),m=w.c.turnFrom(v.map(e=>e/l));h.nx=m[0];h.ny=m[1];h.nz=m[2];return h;}
  // ---------- who hangs on a hand ----------
  const hands=()=>C_().hands.filter(h=>h.st==='stuck');let rides=null,rest=[0,0,0],blocked=0,flew=0,best=null,stood=null,times={rides:0,thrown:0,swept:0};
  function look(){for(const h of C_().hands){
      if(h.st!=='stuck'){h.clock=null;h.told=null;h.wood=false;continue;}
      if(h.told!==h.at){h.told=h.at;const w=whose(h.at,.13);h.wood=!!w&&w.holds;h.clock=w&&(w.which==='long'||w.which==='short')?{c:w.c,which:w.which,a:w.c.W.into(w.which,w.v[0],w.v[1]),z:w.v[2],put:null}:null;}
      else if(h.clock&&h.clock.put){/* (the climbing has moved it: a light pick creeps) */const g=h.clock;if(hypot(h.at.x-g.put[0],h.at.y-g.put[1],h.at.z-g.put[2])>1e-5){const v=g.c.to([h.at.x,h.at.y,h.at.z]);g.a=g.c.W.into(g.which,v[0],v[1]);g.z=v[2];}}}}
  // How fast a place of a hand goes, yours (m/s).
  const speedAt=(c,which,v)=>c.turnFrom(c.W.speed(which,v[0],v[1])).map(e=>e*c.k);
  function carry(dt){
    const l=hands(),mine=l.filter(h=>h.clock);if(!mine.length){rest.fill(0);return;}const k=1/l.length;let x=0,y=0,z=0;
    for(const h of mine){const g=h.clock,v=g.c.W.turn(g.which,g.a[0],g.a[1]),w=g.c.from([v[0],v[1],g.z]);if(g.put){x+=(w[0]-h.at.x)*k;y+=(w[1]-h.at.y)*k;z+=(w[2]-h.at.z)*k;}h.at.x=w[0];h.at.y=w[1];h.at.z=w[2];g.put=w;}
    if(C_().footed&&hypot(x,y,z)<.004||C_().mode==='mantle'){rest.fill(0);return;}
    // (He is heavy: he follows a little later than his hands, and swings past as it strikes home.)
    rest[0]+=x;rest[1]+=y;rest[2]+=z;const e=1-exp(-dt*24),d=rest.map(v=>v*e);for(let i=0;i<3;i++)rest[i]-=d[i];
    const X=p.x,Y=p.y,Zz=p.z,was=K.insideBody(X,Y,Zz,1.8);p.x+=d[0];p.y+=d[1];p.z+=d[2];blocked=max(0,blocked-dt);
    if(!was&&K.insideBody(p.x,p.y,p.z,1.8)){const n=mine[0].clock.c.turnFrom([0,0,1]);let ok=false;for(const s of [.04,.09,.16,.25])if(!K.insideBody(p.x+n[0]*s,p.y,p.z+n[2]*s,1.8)){p.x+=n[0]*s;p.z+=n[2]*s;ok=true;break;}if(!ok){p.x=X;p.z=Zz;if(K.insideBody(p.x,p.y,p.z,1.8))p.y=Y;blocked=.3;}}
    const eye=p.y+1.5;climb.loosen(h=>hypot(h.at.x-p.x,h.at.y-eye,h.at.z-p.z)>2.2);
  }
  // Off he flies, with the hand's speed.
  function thrown(v,jumped){const e=[p.vx||0,p.vy||0,p.vz||0],k=jumped?.45:.3,w=[0,1,2].map(i=>v[i]*R.THROW+e[i]*k),l=hypot(...w),m=l>R.MOST?R.MOST/l:1;p.vx=w[0]*m;p.vy=w[1]*m;p.vz=w[2]*m;p.ground=false;p.grace=0;p.fling=p.ropeFling=true;flew=.4;times.thrown++;for(const h of C_().hands)if(h.st==='free')h.cool=0;if(hypot(...v)>4)say('whoosh',min(1,hypot(...v)/11),{x:p.x,y:p.y+1.4,z:p.z});}
  let launches=0;
  function riders(dt){
    const s=C_(),l=hands().filter(h=>h.clock);flew=max(0,flew-dt);ghost=max(0,ghost-dt);
    if(rides&&!l.length&&s.mode==='free'&&!p.ground&&best&&best.t>0&&best.l>1.5)thrown(best.v,s.launches>launches);
    launches=s.launches;rides=l.length?l[0].clock:null;
    // The fastest it was with him in the last LATE s: that is what he takes along.
    if(rides){times.rides+=dt;const g=rides,v=speedAt(g.c,g.which,g.c.W.turn(g.which,g.a[0],g.a[1])),q=hypot(...v);if(!best||(best.t-=dt)<=0||q>=best.l)best={v,l:q,t:R.LATE};}else best=null;
    // Who stands on one goes with it as long as it creeps; its jerk throws him.
    const f=p.ground&&s.mode==='free'?whose({x:p.x,y:p.y-.05,z:p.z},.16):null,on=f&&(f.which==='long'||f.which==='short')?f:null;
    if(on){const v=speedAt(on.c,on.which,on.v),q=hypot(...v);if(q>R.SWEPT&&!on.c.C.creeps){ghost=.3;thrown([v[0],max(v[1],2),v[2]],false);}else{p.x+=v[0]*dt;p.z+=v[2]*dt;p.y+=v[1]*dt;}}
    // Who is in its way is swept off, not crushed.
    if(!rides&&!on&&!(ghost>0)||rides&&rides.which==='short'){for(const c of all){if(!c.ready||abs(c.C.v)<.25||c.away>2)continue;for(const which of rides?['long']:['long','short']){let hit=null;for(const y of [.35,.8,1.25,1.65]){const v=c.to([p.x,p.y+y,p.z]);if((which==='long'?c.W.long:c.W.short)(v[0],v[1],v[2])*c.k<.33){hit=v;break;}}
        if(!hit)continue;const v=speedAt(c,which,hit),q=hypot(...v);if(q<R.SWEPT)continue;const n=c.turnFrom([0,0,1]),m=min(1,9/q)*.75;ghost=.45;times.swept++;if(climb.active)climb.fling({x:v[0]*m+n[0]*2.6,y:v[1]*m+1.6,z:v[2]*m+n[2]*2.6});else Object.assign(p,{vx:v[0]*m+n[0]*2.6,vy:v[1]*m+1.6,vz:v[2]*m+n[2]*2.6,ground:false,grace:0,fling:true,ropeFling:true});rides=null;best=null;if(room.shake)room.shake.k=max(room.shake.k||0,1.4);say('knock',1,{x:p.x,y:p.y+1.2,z:p.z});return;}}}
  }
  // ---------- the shot ----------
  const other=level.foes;
  level.foes=Object.assign(Object.create(other||null),{
    rayHit(a,d){let h=other?other.rayHit(a,d):null;for(const c of all){if(!c.ready||!c.H.on())continue;const v=c.to(a),t=c.W.catchHit(v,c.turnTo(d))*c.k;if(t<(h?h.dist:Infinity))h={dist:t,foe:c,clock:c,shut:true};}return h;},
    // (A pick is too light for it: it rings, and nothing goes.)
    shoot(h,how){if(!h.clock)return other.shoot(h,how);const c=h.clock,q=c.from([0,0,R.CATCH.z]);if(how==='pick'){say('ring',.8,{x:q[0],y:q[1],z:q[2]});c.C.vergeV+=2.5;return true;}return c.W.shot();}});
  // ---------- what one sees and hears of it ----------
  const f0=room.chips||room.fx,DUST=[.50,.43,.33],RUST=[.34,.17,.08],MOSS=[.20,.27,.09];
  if(f0){const {mark}=f0;f0.mark=(e,d)=>{const q=d&&d.at,w=q&&whose(q,.13);if(w&&(w.which==='long'||w.which==='short'))return;/* (it goes on without the mark) */mark(e,d);};}
  const dusty=(q,n,m,k)=>{if(f0)f0.dust({x:q[0],y:q[1],z:q[2]},n,m,{size:.07,life:1.8,tint:DUST,...k});},crumbs=(q,n,m,k)=>{if(f0)f0.chips({x:q[0],y:q[1],z:q[2]},n,m,{size:.035,life:1.5,speed:.7,tint:RUST,...k});};
  function tells(c){for(const {e,v} of c.C.events.splice(0)){
      const mid=c.from([0,0,R.CATCH.z]),at={x:mid[0],y:mid[1],z:mid[2]},n=c.turnFrom([0,0,1]),N={x:n[0],y:0,z:n[2]},d=c.away,quake=(k,r)=>{if(room.shake)room.shake.k=max(room.shake.k||0,k*max(0,1-d/r));};
      if(e==='hit'){say('hit',1,at);crumbs(mid,N,5,{tint:[.9,.62,.25],speed:1.6,size:.02});}
      else if(e==='free')say('free',.9,at);
      else if(e==='tock'){
        say('tock',min(1.15,.55+v*.22),at);quake(rides&&rides.c===c?2.4:1.5,26);if(d<40){
          // Dust runs off the rim, the hand and the marks; rust off its hub.
          for(let i=0;i<22;i++){const a=random()*2*PI,r=R.FACE+random()*1.0,q=c.from([cos(a)*r,sin(a)*r,R.HIGH+.05]);dusty(q,N,2,{size:.06+.07*random(),speed:.4});}
          for(let i=0;i<14;i++){const x=1+random()*4.9,w=c.W.turn('long',x,-R.wide('long',x)*(random()<.5?1:-1)),q=c.from([w[0],w[1],R.LONG.z]);dusty(q,N,1,{size:.06});if(i%2)crumbs(q,N,2);}
          for(let i=0;i<8;i++){const a=R.MAT.a+(R.MAT.b-R.MAT.a)*random(),r=R.MAT.r0+random()*2,q=c.from([cos(a)*r,sin(a)*r,.9]);crumbs(q,N,2,{tint:MOSS,size:.045,speed:.35,life:2.2});}}
        if(c.look)c.look.jolt(1);}
      else if(e==='creeps')say('groan',.7,at);else if(e==='click')say('click',.5,at);else if(e==='back')say('free',.5,at);else if(e==='raise')say('raise',.8,at);
      else if(e==='bell'){const w=c.from([0,R.BELL.y0+.6,R.BELL.z]),q={x:w[0],y:w[1],z:w[2]};say('bell',1,q);if(typeof giantNoise!=='undefined'&&giantNoise.make)giantNoise.make(q,giantNoise.LOUD?giantNoise.LOUD.bell:60,'bell',6);/* (noise.js: who has ears goes there; without that file: nothing) */quake(1.2,40);
        // Its ring runs over the dial as a wave of dust, and all of one's strength is back.
        c.wave=0;if(d<14){C_().stam=climbRules.FULL;gift=2.2;}}}}
  let gift=0;
  // ---------- each step ----------
  let clock=0,warmed=1;
  function step(dt){
    if(body&&body.S.wait)return;clock+=dt;gift=max(0,gift-dt);const M=M_(),S=M?M.S:null,drag=S?S.drag:NO;
    if(o.tries&&(o.next=(o.next||0)-dt)>0)return;
    if(o.tries&&all[0].H.turn()&&all[0].H.on()){o.next=.25;let good=null,far=false;for(const e of o.tries){const w=fits(e);if(!w){good=e;break;}far=far||w==='far';}if(good||!far){good=good||o.tries[0];console.log('clock: hangs at',JSON.stringify(good));o.tries=null;B.list=[good];make();}else return;}
    for(const c of all){c.H.turn();if(c.H.on()&&!c.ready)fit(c);}
    look();const l=hands();
    for(const c of all){if(!c.ready||!c.H.on())continue;
      const v=c.to([p.x,p.y+1,p.z]);c.away=hypot(max(0,hypot(v[0],v[1])-R.RIM),max(0,v[2]-1.5))*c.k;if(c.away>160){c.W.C.events.length=0;continue;}
      let m=0;for(const h of l)if(h.clock&&h.clock.c===c){const w=c.W.turn(h.clock.which,...h.clock.a);m+=(h.clock.which==='long'?w[0]:-w[0])/l.length;}const d=c.turnTo(drag);
      c.load+=(m-c.load)*min(1,dt*10);c.W.step(dt,{load:c.load*.8,pull:[d[0],d[1]],near:c.away<R.NEAR});tells(c);
      if(c.wave!==undefined&&(c.wave+=dt)<.9&&c.away<40){const r=c.wave*13;for(let i=0;i<3;i++){const a=random()*2*PI,x=cos(a)*r,y=8+sin(a)*r;if(hypot(x,y)<R.RIM)dusty(c.from([x,y,.12]),{x:0,z:0},1,{size:.09});}}}
    carry(dt);riders(dt);
    // One rests on it while it stands.
    const s=C_();if(rests())s.stam=min(climbRules.FULL,s.stam+R.REST*dt);
  }
  const rests=()=>{const s=C_();return !!rides&&s.mode==='hang'&&!s.footed&&rides.c.C.home&&hands().some(h=>h.deep&&h.clock);};
  // ---------- each picture ----------
  let then=performance.now();const A=typeof THREE!=='undefined'?new THREE.Matrix4():null,F4=A&&new THREE.Matrix4();
  function view(camera){room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;
    all.forEach((c,i)=>{const on=c.ready&&c.H.turn()&&c.look&&c.away<420;if(!on){if(c.look)c.look.view(dt,null);if(shine)shine.set(i,[0,-1e4,0],.3,0);return;}
      A.copy(c.base).premultiply(F4.fromArray(c.H.fro));c.look.view(dt,A,camera);if(shine)shine.set(i,c.from([0,0,R.CATCH.z]),.33*c.k,1);});
    if(shine)shine.view(camera,clock);if(old.length&&++shown>20&&all.every(c=>c.look||!c.H.near)){for(const l of old)l.free();old=[];}
    // (Its sounds are made ahead, one at a time.)
    if(typeof clockSound!=='undefined'&&(warmed-=dt)<0&&all.some(c=>c.ready&&c.away<90))warmed=clockSound.warm()?.25:1e9;
    if(typeof clockSound!=='undefined')clockSound.hum(all.filter(c=>c.ready&&c.H.on()).map(c=>{const q=c.from([0,0,1]);return {v:c.C.creeps?.5:!c.C.home?.9*min(1,c.C.v/1.6):min(.35,abs(c.C.wv)*1.6),q:{x:q[0],y:q[1],z:q[2]}};}),p);}
  make();
  const api={make,fits,whose,faces,times,rests,fit,anew(){for(const c of all)c.W.anew();},shoot:(i=0)=>all[i].W.shot(),get rides(){return rides;},get gift(){return gift;},get ghost(){return ghost;},held:()=>hands().some(h=>h.deep&&(h.clock||h.wood))&&!C_().footed,all:()=>{const l=hands();return l.length>0&&l.every(h=>h.clock);}};
  Object.defineProperty(api,'list',{get:()=>all});B.play=api;
  return Object.assign(Object.create(room),{clocks:api,body(dt){step(dt);return room.body(dt);},key(code){if(code==='Minus'||o.key&&code===o.key){api.anew();if(code!=='Minus')return 'eat';}return room.key(code);},view,halt(){room.halt();if(typeof clockSound!=='undefined')clockSound.halt();}});
}
if(typeof module!=='undefined')module.exports={clockRules,clockWork,hisClock};
