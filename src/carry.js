'use strict';
// CLIMBING A THING THAT MOVES (GIANT, giant-room.js): the wall is a leg of a walking giant. All is told in his frame: the rock stands still, the
// world goes the other way, and on you acts the opposite of his acceleration: along the wall you slide, into it you are pressed on, out
// of it you are pulled off. One rule for every side of the leg.
// carryRules: his moves, and what a grip holds; carryMotion: the moves one after another or over one another; carryCourse: the situations to
// practise, one at a time, and his walk, and what is said; carryPlay: you in the air, on your feet, fallen. All pure (Node-tested).
// Ways: x to his right, y up, -z ahead: his front is bearing 0, his right side 90, his rear 180, his left side -90.
const carryRules=(()=>{
  const {min,max,abs,hypot,exp}=Math;

  // ---------- his moves ----------
  // A move is a few changes of his speed: {at, T: from when, how long (s), w: which part of T it swells and fades, dv: by how much (m/s)}.
  // Of such a change: grow: how hard it is at u (0..1), speed: how much of it is done, way: the metres it has made, in T.
  const ramp=x=>x*x*(3-2*x),half=x=>x*x*x-x*x*x*x/2,quarter=x=>x*x*x*x/4-x*x*x*x*x/10;
  const grow=(u,w)=>u<=0||u>=1?0:ramp(min(1,u/w,(1-u)/w))/(1-w);
  function speed(u,w){if(u<=0)return 0;if(u>=1)return 1;if(u>.5)return 1-speed(1-u,w);return (u<w?w*half(u/w):w/2+u-w)/(1-w);}
  function way(u,w){if(u<=0)return 0;if(u>=1)return u-.5;if(u>.5)return u-.5+way(1-u,w);return (u<w?w*w*quarter(u/w):w*w*.15+w/2*(u-w)+(u-w)*(u-w)/2)/(1-w);}
  // START: a sharp start (s); WARN: you can tell so long before (s). LANDS: so much of his speed the ground takes as his foot comes down, in THUD s.
  const START=.42,SHARP=.3,SOFT=.25,WARN=.9,LANDS=.18,THUD=.16;
  const WAYS={up:[0,1,0],down:[0,-1,0],left:[-1,0,0],right:[1,0,0],forward:[0,0,-1],back:[0,0,1]};
  // name: which move, jolts: the change that tears at you: {k: which one, name, warn}; one way each: no move pulls two ways at once. lands: when his foot is down (s).
  const times=(a,k)=>a.map(v=>v*k),made=(name,changes,jolts)=>({name,changes,jolts,end:max(...changes.map(c=>c.at+c.T))});
  // One way, m metres: a sharp start, a long soft stop; down: the last of it the ground stops.
  function go(name,m){
    const d=WAYS[name],jolts=[{k:0,name,warn:WARN}];
    if(name==='down'){const T=.85+m*.05,v=m/((START+T*(1+LANDS)+THUD*LANDS)/2),q=made(name,[{at:0,T:START,w:SHARP,dv:times(d,v)},{at:START,T,w:SOFT,dv:times(d,-v*(1-LANDS))},{at:START+T,T:THUD,w:SHARP,dv:times(d,-v*LANDS)}],jolts);q.lands=START+T;q.heave=1;return q;}
    // FORWARD goes on longer, and as long as he goes the wind of it is on you (blow).
    const on=name==='forward',T=on?1.5+m*.075:1.05+m*.055,v=m*2/(START+T),q=made(name,[{at:0,T:START,w:SHARP,dv:times(d,v)},{at:START,T,w:SOFT,dv:times(d,-v)}],jolts);if(on)q.blow=times(d,-1);else if(name==='up')q.heave=-1;return q;
  }
  // Back to where he was, by d [x,y,z], so softly that no grip gives way.
  function soft(d){const l=hypot(...d),T=max(1.2,Math.sqrt(l*4/(.7*7.6)))/2;return made('soft',[{at:0,T,w:SHARP,dv:times(d,1/T)},{at:T,T,w:SHARP,dv:times(d,-1/T)}],[]);}

  // ---------- what a grip holds ----------
  // By no firm pick, one, two: HOLD: so much of his pull holds still (m/s2), RUB: how the rock brakes a slide (1/s), COST: energy for a metre.
  // FAR: the slide is so many times as long as these alone make it.
  const HOLD=[8.2,10,14],RUB=[2.6,3.3,11],COST=[2,6.5,3],FAR=2;
  // The wind of his way forward (blow, 0..1): GLIDE: a slide does not come to rest in it, it goes on so fast (as RUB counts it: FAR times that in m/s), and costs only EASIER of itself. LEAN: how it leans on you, into the wall or out of it (m/s2); STREAM: and behind him it holds you out on your arms (that costs nothing), until it lets go.
  // In the air it takes you along, up to AIR m/s, by GUST m/s2 at most, and carries you (BEAR m/s2, until you no longer fall faster than SINK m/s).
  const GLIDE=[1.6,1.2,.55],SLOWLY=[.7,.58,.27],DRAG=[0,9,8],UPWARD=1.9,EASIER=.4,LEAN=9,STREAM=17,AIR=13,GUST=30,BEAR=27,SINK=.8;
  // On your feet, all the while he goes up (heave below 0): you are heavy: your steps die away by CLOG a second, a jump is drawn back by DRAWN m/s2. He goes down (over 0): without a hold you
  // rise: LOFT m/s up, OUTWARD m/s from the wall, and he still bears you, by FLOATS (m/s2).
  const CLOG=15,DRAWN=13,LOFT=5.6,OUTWARD=2.3,FLOATS=14;
  // (By one pick more than twice as fast as by two: you feel it at once when the second one goes in, and when it comes out.)
  // Up and down: as long as he moves you slide the other way too, but slowly: SLOWLY (by no firm pick, one, two), and the tug at the start carries you less far (DRAG: so much more the rock brakes you; not a light grip: it is torn out); UPWARD: on your way up your own weight holds you back.
  const blown=(t,end)=>ramp(max(0,min(1,(t-.1)/.3,(end-t)/.14)));
  const heavy=(t,end)=>ramp(max(0,min(1,(t+.03)/.12,(end-t)/.14)));// (up and down: at once)
  // One step of a body in the air: v: its speed, b [x,y,z]: the wind, k: how much of it.
  function gust(v,b,k,dt){
    const l=hypot(b[0],b[1],b[2]);if(l<.02)return;const x=b[0]/l,y=b[1]/l,z=b[2]/l,have=v.vx*x+v.vy*y+v.vz*z,add=max(0,min(AIR*l-have,GUST*l*dt))*k;
    v.vx+=x*add;v.vy+=y*add;v.vz+=z*add;if(v.vy<-SINK)v.vy+=min(-SINK-v.vy,BEAR*l*k*dt);
  }
  // KEYS: pushing against it: so much of the way. STEEP: a pick that is dragged stays in rock that slopes less than this (|normal.y|; to strike it in: climb.js, FLAT). PRESS: pressed on, that much of it adds to the hold; HARD: from here on you hardly move
  // (SLOW: so much) and hanging costs nothing (m/s2). LOOSE: pulled off, so much of it is taken from the hold. TIRE: so
  // much of what hanging costs elsewhere: here his moves take the rest.
  // CREEP: dragged along you still climb, by W A S D, so much of your usual speed; AGAINST: of that, against the way you slide.
  const CREEP=.36,AGAINST=.2,KEYS=.64,STEEP=.8,PRESS=.8,HARD=8,SLOW=.25,LOOSE=.2,TIRE=.25;
  // Pulled off. By two firm picks you swing out on your arms (ARMS: so far at most, BACK, CALM: how fast it comes back, how soon it is still) and it costs
  // energy, WORK for every m/s2 over EASY a second. By one: it holds ONE, and tears once it was pulled over that by TEAR m/s; a light one LIGHT and SLIP.
  const ARMS=.62,BACK=7,CALM=.42,GIVE=.9,WORK=1.85,EASY=10,ONE=14,TEAR=2.1,LIGHT=5,SLIP=.9;
  // RIP: a light grip is torn out at this speed of a slide (m/s). FLY: off the wall, once torn out (m/s). CATCH: so long (s) you are still beside the wall then, to catch it: he pulls only so much (NEAR).
  // JAR: energy that being torn off costs.
  const RIP=4.4,FLY=3,CATCH=.5,NEAR=.24,JAR=18;
  // Your hands on him. u, w: the slide along the wall and up (m/s); out: how far the body has swung out (m); strain: over what the pick
  // holds, so far (m/s); keys: how much W A S D still do, drags: you are being dragged; free: hanging costs nothing now; way: how far you were dragged, all in all [x,y,z].
  const hands=()=>({u:0,w:0,out:0,vo:0,strain:0,slip:0,keys:1,drags:false,free:false,press:0,pull:0,way:[0,0,0]}),R={ds:0,dy:0,cost:0,torn:'',light:false,bump:0};
  // One step. f: what acts on you, taken apart at the wall: {s: along it, y: up, n: out of it} (m/s2); i: {firm, light: picks, side, up: the
  // keys, stam}. -> {ds, dy: dragged so far, cost: energy, torn: '' or why all comes out ('pull', 'light', 'tired'), light: only the light pick does, bump: m/s back at the wall}.
  function hold(h,f,i,dt){
    const FR=f.far===undefined?1:f.far,FC=FR>0?min(2,FR):0;/* MOVES: he drags you so many times as far, and it costs so many times as much, at most twice (his-moves.js) */const N=min(2,i.firm),he=f.he||0,hs=he>0?1:-1,hk=abs(he),hv=SLOWLY[N]*hk*(he>0?UPWARD:1),bs=f.bs||0,by=f.by||0,B=hypot(bs,by),fn=f.n+LEAN*(f.bn||0),pull=max(0,fn),press=max(0,-fn);Object.assign(R,{ds:0,dy:0,cost:0,torn:'',light:false,bump:0});h.pull=pull;h.press=press;
    // Along the wall.
    const L=max(2,HOLD[N]*(N||i.light<2?1:1.2)+PRESS*press-LOOSE*pull),rub=RUB[N]*(1+press/25)+DRAG[N]*hk,m=hypot(f.s,f.y),v=hypot(h.u,h.w);
    if(v<1e-4&&m<=L&&hk<.05&&(B<.05||(f.bn||0)<=-.5))h.u=h.w=0;
    else{
      const x=v<1e-4?(m<=L?B>=.05?bs/B:0:f.s/m):h.u/v,y=v<1e-4?(m<=L?B>=.05?by/B:hs:f.y/m):h.w/v,k=1/(1+rub*dt);let u=(h.u+(f.s-L*x)*dt)*k,w=(h.w+(f.y-L*y)*dt)*k;
      if(u*x+w*y<=0)u=w=0;// (it has come to rest)
      // (In the wind of his way it does not.)
      if(B>=.05){const q=GLIDE[N]*B-(u*bs+w*by)/B;if(q>0&&(f.bn||0)>-.5){u+=bs/B*q;w+=by/B*q;}}
      if(hk>=.05&&w*hs<hv)w=hs*hv;
      const slow=-(i.side*x+i.up*y)>.35?KEYS:1;R.ds=(h.u+u)/2*dt*slow*FAR;R.dy=(h.w+w)/2*dt*slow*FAR;h.u=u;h.w=w;R.cost+=COST[N]*FC*hypot(R.ds,R.dy)*(1-(1-EASIER)*min(1,max(B,hk)));R.ds*=FR;R.dy*=FR;/* MOVES */
    }
    const now=hypot(h.u,h.w);
    if(!N&&now>RIP)R.torn='light';else if(N&&i.light&&now>1)R.light=true;
    // Out of it, and on it.
    const was=h.out;h.vo+=(GIVE*min(1,FR)*(pull+STREAM*max(0,f.bn||0))-.2*press-BACK*BACK*h.out-2*CALM*BACK*h.vo)*dt;h.out+=h.vo*dt;
    if(h.out>ARMS){h.out=ARMS;h.vo=min(0,h.vo);}
    if(h.out<=0&&was>0&&h.vo<-.7){R.bump=-h.vo;h.vo=0;h.out=0;}
    if(h.out<-.1){h.out=-.1;h.vo=max(0,h.vo);}
    const over=max(0,pull-(N?ONE:LIGHT))*min(1,FR)/* MOVES */;h.strain=N>1?0:over>0?h.strain+over*dt:h.strain*exp(-dt*5);h.slip=pull>LIGHT?h.slip+(pull-LIGHT)*dt:h.slip*exp(-dt*5);
    if(N>1){R.cost+=WORK*FC*max(0,pull-EASY)*dt;if(pull>EASY&&i.stam-R.cost<=0)R.torn='tired';}
    else if(h.strain>(N?TEAR:SLIP))R.torn=N?'pull':'light';
    if(N&&i.light&&h.slip>SLIP)R.light=true;
    h.free=press>HARD;h.drags=now>.05;h.keys=h.drags?CREEP:h.free?SLOW:1;
    return R;
  }

  const tires=h=>h&&h.free?0:TIRE;

  // A jump off the wall the way he throws you: he does the work. From THROWS on he helps, at EASE it costs only WITH of itself (m/s he still gives you that way,
  // all he does within SOONER s counts). share(v): how much of the jump's energy you pay.
  const WITH=.17,THROWS=2.5,EASE=7,SOONER=.6,share=v=>1-(1-WITH)*ramp(min(1,max(0,(v-THROWS)/(EASE-THROWS))));

  // ---------- on your feet, in the air ----------
  // FEET: so much holds still, STAGGER: of the rest (the ground brakes you, game.js), EDGE: never nearer to an edge than this (m). BOB: your knees give.
  // OFF: standing without a hold, more than this along the ground throws you off (m/s2): TOSS that way, HOP up (m/s), and AWAY of his pull while you can still catch the wall. Not in the first BALANCE s on your feet.
  const FEET=9,STAGGER=.62,EDGE=.42,BOB=.055,OFF=12,TOSS=4,HOP=3.6,AWAY=.7,BALANCE=1.5;
  // CAMP: on the floor of a camp (o.camp(): his-moves.js) he never throws you off, however far he drags you elsewhere: you feel it, you stagger, at most so fast (m/s), and never over the edge. A jump is yours: then all is as ever, and Space at his DOWN throws you up. Your feet may leave the floor for HOLDS s as you walk over a stone.
  const CAMP=1.2,HOLDS=.3;

  // ---------- he goes DOWN: you fly up ----------
  // No firm pick in the wall: you fly, whenever in his DOWN that begins: standing, in the air, letting go of the wall; once for each DOWN. The flight has its own clock: his DOWN from its beginning (feet: q.fly), so it is the same however late it begins.
  // Without a jump a little one: LITTLE m high, and he bears you softly down again: past no belt of iron. With a jump (Space) at the right moment as high as he can throw you: from EARLY s before he begins until LATE s after; outside of that it falls to the little one within FADES s.
  // Pressed in the little flight it becomes the high one, KICK m/s of it at once. ASIDE: off the wall it takes you only so fast (m/s; the high one OUTWARD, round the iron), and as you sink it draws you back to where you stood, by DRAW m/s2, HOME m/s fast at most: half as hard as you steer. HOPPED: so far over where you stood a jump may have brought you as he begins (m): it adds nothing to the height. FALL: game.js's gravity.
  const LITTLE=4.4,EARLY=.35,LATE=.5,FADES=.45,KICK=3,ASIDE=.3,HOME=1.8,DRAW=6,HOPPED=1.7,FALL=20.5;
  // d: when Space was pressed, s from when he began -> 1: the high flight, 0: the little one.
  const timed=d=>1-ramp(max(0,min(1,max(-EARLY-d,d-LATE)/FADES)));
  // How high a flight goes (m): m: his move, s: so many times his pull, v: as fast it begins, k: as timed.
  function soar(m,s,v,k){let y=0,w=0,top=0;const dt=1/120;for(let t=dt;t<4&&(v>0||t<START);t+=dt){let n=0;for(const c of m.changes)n+=c.dv[1]*speed((t-c.at)/c.T,c.w);v+=(w-n)*s+(FLOATS*max(heavy(t,m.lands),1-k)-FALL)*dt;w=n;y+=v*dt;top=max(top,y);}return top;}
  const height=(m,k)=>LITTLE+(soar(m,1,LOFT,1)-LITTLE)*k;
  // The pull that brings you `up` metres higher.
  function pulls(m,up,v,k){let a=-1,b=4;for(let i=0;i<22;i++){const s=(a+b)/2;if(soar(m,s,v,k)<up)a=s;else b=s;}return (a+b)/2;}

  // ---------- where you are on the leg ----------
  // 'front', 'rear', 'right' or 'left' of him, by the way out of the wall (n) or from his middle.
  const face=(x,z)=>abs(z)>=abs(x)?z<0?'front':'rear':x>0?'right':'left';
  // What a change of his speed dv does to you at a wall that faces n {x,z}: 'press', 'pull', or 'slide'; to: which way: 'up', 'down', 'front', 'rear', 'right', 'left'.
  function does(dv,n){
    const a=[-dv[0],-dv[1],-dv[2]],o=a[0]*n.x+a[2]*n.z,s=a[0]*n.z-a[2]*n.x,l=hypot(...a)||1;
    if(o>.55*l)return {what:'pull',to:'out'};if(o<-.55*l)return {what:'press',to:'on'};
    if(abs(a[1])>abs(s))return {what:'slide',to:a[1]>0?'up':'down'};
    return {what:'slide',to:face(n.z*s,-n.x*s)};
  }
  // Whoever does not climb: on his feet, or in the air. (p: the body, S: carryMotion's, q: what is remembered, made by afoot(); o: {out(): the wall's way out [x,y,z] or null, blocked(x,z): rock right there that way,
  // edge(x,z): the ground ends there, low: he may throw you here, drag, air: his pull if it is more than S says, glides(): a parachute has you, thrown(): told.}) p.load (game.js): how much is left of your walking and jumping.
  // up: HEAVY of your steps and WEIGHED of your jump are gone. forward: without a hold you are thrown, and as often as you touch the ground, again, as long as he goes (SKIM: how fast, m/s, SKIP: how high, m/s); where the rock stands in the way you are pressed to it (PINNED: of your steps are gone).
  // (Thrown so is only who had stood there for BALANCE s before it began; a jump in between does not count as leaving (up to HOPS s in the air), nor does a pick in the wall beside you; a climb does.) down: you fly up (above): p.leapt: you have just jumped (game.js, climb.js), p.jumpWait: Space pressed in the air.
  const HEAVY=.94,WEIGHED=.82,PINNED=.8,SKIM=8,SKIP=3.4,HOPS=1.2,SWUNG=.5/* SWING: off a rope (p.swung) he moves you only so much */,afoot=()=>({torn:0,pull:1,been:0,air:0,at:-1,x:NaN,y:0,z:0,far:0/* ARRIVE: so far from there since */,who:null,ripe:false,swept:false,thrown:0,load:{walk:1,jump:1},fly:null,had:null,space:-9,wait:0,base:0});
  // Just put here: he does not throw you off in the middle of a move.
  const down=S=>S.moves.find(m=>m.m.heave>0&&m.t0<=S.t&&S.t-m.t0<m.m.lands)||null,placed=(q,S)=>{q.been=0;q.ripe=q.swept=false;q.x=NaN;q.fly=null;q.space=-9;q.had=down(S);};
  const up0={sprint:false,skid:false,sliding:false,ground:false,grace:0,fling:true,ropeFling:true};
  function feet(p,S,q,o,dt){
    const {hypot,max,min,exp}=Math,fr=o.far===undefined?1:o.far,f1=min(1,fr),/* MOVES: he moves you so many times as far; 0: not at all, only Space at his DOWN throws you */H=S.heave*f1,b=S.blow,w0=hypot(b[0],b[2]),w=w0*f1,k=(q.torn>0?q.pull:p.swung?SWUNG:1)*f1,away=S.t-q.at;q.torn-=dt;
    // (Back from the wall: who only held on where he stood has stood there all the while; who comes from elsewhere has just arrived.)
    // (ARRIVE: elsewhere is also who climbed away and comes back to the same place (far); and he brings nothing along from where he stood before: neither how long, nor that he was ripe to be thrown.)
    if(S.t-q.at>.1){if(max(q.far,hypot(p.x-q.x,p.y-q.y,p.z-q.z))<1.2)q.been+=S.t-q.at;else{q.been=0;q.ripe=q.swept=false;}}
    q.at=S.t;if(p.ground){q.been+=dt;q.air=0;q.x=p.x;q.y=p.y;q.z=p.z;q.far=0;q.who=p;S.left=q;}else if((q.air+=dt)>HOPS)q.been=0;
    if(p.fresh){placed(q,S);q.been=-p.fresh;p.fresh=0;}// BANNER: up from the cloth: he has just arrived, whatever he stood on before; fresh: so many s more to take hold (war-banner.js: reach)
    if(H<=.3&&w<=.3){q.ripe=q.been>BALANCE;q.swept=false;}
    // Where the flight counts from: where you stood, or left the wall; when Space was pressed.
    if(p.ground||away>.05)q.base=p.y;if(p.ground||away>.05||H<-.3)q.fly=null;const wait=p.jumpWait||0;if(p.leapt||!p.ground&&wait>q.wait)q.space=S.t;p.leapt=false;q.wait=max(0,wait);
    q.safe=q.space===S.t||p.vy>2.5?0:p.ground?S.moves.length&&o.camp&&o.camp()?HOLDS:0:max(0,(q.safe||0)-dt);const safe=q.safe>0;/* CAMP */p.borne=!!q.fly&&q.fly.k<.25&&p.y>q.fly.base-1;/* (chute.js: he lets you down softly himself) */
    const wx=w>1e-3?b[0]/w0:0,wz=w>1e-3?b[2]/w0:0,wall=p.ground&&w>.05&&o.blocked(wx,wz),up=max(0,-H),less=max(HEAVY*up,wall?PINNED*w:0);
    if(less>.02){q.load.walk=1-less;q.load.jump=1-max(WEIGHED*up,wall?.5*w:0);p.load=q.load;if(up>.3||wall)p.run=p.runArmed=false;}else if(p.load===q.load)p.load=null;
    const go=v=>{Object.assign(p,up0,v);q.thrown++;if(o.thrown)o.thrown();},D=o.low&&S.heave>.3&&!(p.swung&&!p.ground)&&!(o.glides&&o.glides())?down(S):null;
    if(D&&D!==q.had&&(f1>=.5&&!safe/* CAMP */||timed(q.space-D.t0)>0)){
      const f=q.fly={M:null,m:D.m,k:timed(q.space-D.t0),s:1,x:p.x,z:p.z,base:max(p.y-HOPPED,min(q.base,p.y))},v=max(LOFT,p.ground?0:p.vy);if(p.ground)p.vx=p.vz=0;
      q.had=D;q.torn=0;soars(f,p.y,v);go({vy:v});off(p,o,ASIDE+(OUTWARD-ASIDE)*f.k);
    }
    if(q.fly){
      const f=q.fly,n=q.space===S.t?timed(S.t-q.had.t0):0;if(n>f.k){f.k=n;p.jumpWait=q.wait=0;soars(f,p.y,p.vy=max(0,p.vy)+KICK*n);off(p,o,OUTWARD*n);if(o.thrown)o.thrown();}
      f.M.step(dt);const a=f.M.S;p.vx+=a.air[0]*f.s*dt;p.vy+=(a.air[1]*f.s+FLOATS*max(a.heave,a.t<4&&p.y>f.base-1?1-f.k:0))*dt;p.vz+=a.air[2]*f.s*dt;if(o.aside)o.aside(dt,true,S.t,f.k<.25?max(0,f.base+LITTLE-p.y):undefined);
      if(p.vy<0&&p.borne){const x=(f.x-p.x)*3,z=(f.z-p.z)*3,l=min(1,HOME/(hypot(x,z)||1)),a=x*l-p.vx,b=z*l-p.vz,k=min(1,DRAW*dt/(hypot(a,b)||1));p.vx+=a*k;p.vz+=b*k;}return;
    }
    if(safe&&!p.ground)return;/* CAMP */if(!p.ground){const d=o.air||S.air;gust(p,b,k,dt);p.vy+=(H<0?p.swung?0:DRAWN*H:p.swung?FLOATS*SWUNG*H:0)*dt;/* SWING: (let go of a rope you go on as fast as you were: he does not draw you back) */p.vx+=d[0]*k*dt;p.vy+=d[1]*k*dt;p.vz+=d[2]*k*dt;if(o.aside)o.aside(dt,false,S.t);return;}
    // The ground takes you along, you stagger; never over an edge.
    const d=o.drag||S.drag,e0=hypot(d[0],d[2]),e=e0*f1/* MOVES */,x=e?d[0]/e0:0,z=e?d[2]/e0:0;
    p.eyeV+=d[1]*f1*BOB*dt;if(up){const f=exp(-CLOG*up*dt);p.vx*=f;p.vz*=f;}
    if(o.low&&w>.3&&(q.ripe||q.swept)&&!wall&&!safe/* CAMP */){const v=max(SKIM*w,p.vx*wx+p.vz*wz);if(!q.swept){q.torn=CATCH;q.pull=AWAY;}q.swept=true;go({vx:wx*v,vy:SKIP,vz:wz*v});return;}
    if(e<=FEET)return;
    // Only standing, and he goes some other way: he throws you off, unless the rock is in the way.
    if(o.low&&e>OFF&&q.been>BALANCE&&!safe/* CAMP */&&!o.blocked(x,z)){q.torn=CATCH;q.pull=AWAY;go({vx:x*TOSS,vy:HOP,vz:z*TOSS});return;}
    if(!o.edge(x,z)){const f0=(e-FEET)*STAGGER*max(1,fr)*dt,f=safe?min(f0,max(0,CAMP-p.vx*x-p.vz*z))/* CAMP */:f0;p.vx+=x*f;p.vz+=z*f;}else{const v=p.vx*x+p.vz*z;if(v>0){p.vx-=x*v;p.vz-=z*v;}}
  }
  // Off the wall at least v m/s fast.
  function off(p,o,v){const g=o.out()||[0,0,0],l=hypot(g[0],g[2])||1,x=g[0]/l,z=g[2]/l,e=max(0,v-p.vx*x-p.vz*z);p.vx+=x*e;p.vz+=z*e;}
  // A flight begins (anew): from height y, v m/s fast, as high as its k says.
  function soars(f,y,v){f.M=carryMotion();f.M.add(f.m);f.s=pulls(f.m,max(.2,f.base+height(f.m,f.k)-y),v,f.k);}
  return {LITTLE,EARLY,LATE,FADES,KICK,timed,soar,height,placed,CREEP,AGAINST,SLOWLY,HEAVY,WEIGHED,PINNED,SKIM,SKIP,HOPS,afoot,feet,CLOG,DRAWN,LOFT,OUTWARD,FLOATS,GLIDE,EASIER,LEAN,AIR,GUST,BEAR,SINK,blown,heavy,gust,WAYS,START,SHARP,SOFT,WARN,LANDS,THUD,HOLD,RUB,COST,FAR,KEYS,STEEP,PRESS,HARD,SLOW,LOOSE,TIRE,ARMS,BACK,CALM,GIVE,WORK,EASY,ONE,TEAR,LIGHT,SLIP,RIP,FLY,CATCH,NEAR,JAR,WITH,THROWS,EASE,SOONER,share,FEET,STAGGER,EDGE,BOB,OFF,TOSS,HOP,AWAY,BALANCE,
    grow,speed,way,go,soft,hands,hold,tires,face,does};
})();

// ---------- his moves, one after another or over one another ----------
// S.at: how far he has come [x,y,z] (m), v: how fast, landed: how often his foot has come down, drag: what acts on you: the opposite of his acceleration, over the last step.
function carryMotion(){
  // blow: the wind of his way forward, 0..1, the way it takes you [x,y,z]; air: what acts on you in the air: as drag, but as he brakes at the end of it nothing draws you back.
  const R=carryRules,S={t:0,at:[0,0,0],v:[0,0,0],drag:[0,0,0],blow:[0,0,0],air:[0,0,0],heave:0,moves:[],base:[0,0,0],landed:0,left:null/* ARRIVE: what the one who stood on him remembers (carryRules.afoot) */},T={name:'',to:[0,0,0],near:0,on:false,t:0,v:0,q:null},o=[0,0,0];
  const sum=(q,f,o,t=S.t-q.t0)=>{for(const c of q.m.changes){const k=f(c,(t-c.at)/c.T);for(let i=0;i<3;i++)o[i]+=c.dv[i]*k;}},speed=(c,u)=>R.speed(u,c.w),way=(c,u)=>R.way(u,c.w)*c.T;
  function step(dt){
    const v=[0,0,0],at=[...S.base];S.t+=dt;
    for(const q of S.moves){sum(q,speed,v);sum(q,way,at);}
    for(let i=0;i<3;i++){S.drag[i]=S.air[i]=(S.v[i]-v[i])/dt;S.v[i]=v[i];S.at[i]=at[i];S.blow[i]=0;}S.heave=0;for(const q of S.moves)if(q.m.heave)S.heave+=q.m.heave*R.heavy(S.t-q.t0,q.m.lands||q.m.end);
    for(const q of S.moves)if(q.m.blow){const t=S.t-q.t0,c=q.m.changes[1],a=c.dv,u=(t-c.at)/c.T,g=R.grow(u,c.w)/c.T,k=R.blown(t,q.m.end),d=q.m.changes[0].dv,l=Math.hypot(...d)||1;for(let i=0;i<3;i++){S.air[i]+=a[i]*g;S.blow[i]-=d[i]/l*k;}}
    {const l=Math.hypot(...S.blow);if(l>1)for(let i=0;i<3;i++)S.blow[i]/=l;S.heave=Math.max(-1,Math.min(1,S.heave));}// (Several at once are never more than one.)
    for(const q of S.moves)if(q.m.lands&&S.t-q.t0>=q.m.lands&&S.t-q.t0-dt<q.m.lands)S.landed++;
    if(S.left){const q=S.left,p=q.who;q.far=Math.max(q.far,Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z));}// ARRIVE
    // Done: what it has brought stays.
    S.moves=S.moves.filter(q=>S.t-q.t0<q.m.end||(sum(q,way,S.base),false));
  }
  // The changes that tear at you, soonest first: {q, move, name, dv, T, warn, wait: s until it comes, less than 0: it is on, or was}, until `after` s behind them.
  const jolts=(after=0)=>S.moves.flatMap(q=>q.m.jolts.map(j=>({q,move:q.m,name:j.name,dv:q.m.changes[j.k].dv,T:q.m.changes[j.k].T,warn:j.warn,wait:q.t0+q.m.changes[j.k].at-S.t}))).filter(j=>j.wait+j.T+after>0).sort((a,b)=>a.wait-b.wait);
  // How much speed he will give you the way d [x,y,z] within the next moments, at most (m/s).
  function throws(d){
    const l=Math.hypot(...d)||1;let most=0;
    for(let s=.05;s<=R.SOONER+1e-9;s+=.05){const v=[0,0,0];for(const q of S.moves)sum(q,speed,v,S.t+s-q.t0);most=Math.max(most,-((v[0]-S.v[0])*d[0]+(v[1]-S.v[1])*d[1]+(v[2]-S.v[2])*d[2])/l);}
    return most;
  }
  // What there is to tell of him: the move that is on, or comes: {q: which one, name, to: the way you are pulled [x,y,z], near: 0..1 before it, on, t: s since it began, v: how strong (m/s)}; null: nothing.
  function tell(){
    for(const q of S.moves){const j=q.m.jolts[0],t=S.t-q.t0;if(!j||t<-j.warn)continue;const dv=q.m.changes[j.k].dv,l=Math.hypot(...dv)||1;for(let i=0;i<3;i++)T.to[i]=-dv[i]/l;return Object.assign(T,{q,name:j.name,near:t<0?1+t/j.warn:1,on:t>=0,t,v:l});}
    return null;
  }
  // What tugs at all that hangs and grows on him (m/s2): the same as at you; and before a move he strains: short tugs the way it will be, harder and harder.
  function tug(){
    const q=tell();for(let i=0;i<3;i++)o[i]=S.drag[i];
    if(q&&!q.on){const u=S.t/.2%1,k=q.near*(16+16*q.near)*(1-.6*u);for(let i=0;i<3;i++)o[i]+=q.to[i]*k;}
    return o;
  }
  return {S,step,jolts,throws,tell,tug,
    // wait: s until it begins.
    add(m,wait=0){S.moves.push({m,t0:S.t+wait});},
    // Those not begun yet are off.
    clear(){S.moves=S.moves.filter(q=>q.t0<=S.t);},
    // Where all of it ends.
    get goal(){const o=[...S.base];for(const q of S.moves)sum(q,way,o,q.m.end);return o;}};
}

// ---------- the situations, and his walk ----------
// LIST: what the room goes through: each repeats one move until you go on, and is ticked once it has happened to you as it should.
// spot: where on the leg: 'side', 'front', 'rear', 'hole', 'ring' (giant-leg.js). parts: one after the other. Each: say: what to do and what will
// happen; move: which; high: so far over the ledge you must hang (m); stand: it is about standing: else he waits with his move until you hang; rest: told only when the jolt is over; also: you may stand there too; every: s from jolt to jolt, if not EVERY: time to climb there; felt(r): whether r, one jolt and what it did to you, is it; told(r): what is said then.
// r: start: {hang, firm, light, ground} as it came; down, up, front, rear: how far you slid (m); out: how far you swung out, bump: back at the wall; torn: '' or why;
// caught: you hold the wall again; fell: how deep (m); pressed: s; energy: what it cost; jumped: when (s from the jolt), rise: how high; stagger: how far
// your feet went; thrown: off, standing without a hold; start.held: standing with a firm pick in the wall; leap: a jump off the wall with it: {cost: energy, with: how much of a jump's that is}; walked: how far you had walked before; off: your feet left the ground; on: what you stand on (giant-leg.js: KINDS).
const carryCourse=(()=>{
  const R=carryRules,{max,min,abs,hypot,round}=Math,m=v=>v.toFixed(1)+' m',SPACE='<kbd>Space</kbd>',LIFT=13;
  const both=r=>r.start.hang&&r.start.firm===2,one=r=>r.start.hang&&r.start.firm===1&&!r.start.light,light=r=>r.start.hang&&!r.start.firm&&r.start.light>0,any=r=>r.start.hang&&r.start.firm>0;
  const pressed=r=>any(r)&&!r.torn&&r.pressed>.18&&hypot(r.up-r.down,r.front-r.rear)<.12,swung=r=>both(r)&&!r.torn&&r.out>.3&&r.bump>0,stood=r=>r.start.held&&!r.off&&!r.thrown,held=r=>`Felt: you held on, for ${round(r.energy)} energy`,rest=()=>'Felt: no slip, no energy lost';
  const LIST=[
    ['He lifts: two picks','side',{move:'up',high:1.4,say:'Hang by both picks. He lifts his leg: you slide down',felt:r=>both(r)&&!r.torn&&r.down>.6,told:r=>`Felt: you slid down ${m(r.down)}`}],
    ['He lifts: one pick','side',{move:'up',high:3.4,say:'Hang by one pick only: you slide much further',felt:r=>one(r)&&!r.torn&&r.down>1.8,told:r=>`Felt: by one pick ${m(r.down)}`}],
    ['He lifts: a light grip','side',{move:'up',stand:true,say:`${SPACE}, then a quick click: a light grip. It is torn out`,felt:r=>light(r)&&r.torn==='light',told:()=>'Felt: a light grip does not hold'}],
    ['He lowers it','side',{move:'down',say:'Hang on. He lowers his leg: you slide up',felt:r=>any(r)&&!r.torn&&r.up>.3,told:r=>`Felt: you slid up ${m(r.up)}`}],
    ['Side: he goes forward','side',{move:'forward',say:'Hang on. He swings the leg forward: you slide back',felt:r=>any(r)&&!r.torn&&r.rear>.3,told:r=>`Felt: you slid back ${m(r.rear)}`}],
    ['Front: he goes forward','front',{move:'forward',say:'His front. Hang on. He goes forward: you are pressed on, and rest',felt:pressed,told:rest}],
    ['Rear: he goes forward','rear',{move:'forward',say:'His rear. Both picks! He goes forward, away from you',felt:swung,told:held}],
    ['Rear: by one pick','rear',{move:'forward',high:1.4,say:'One pick: it is torn out! Quick click: catch the wall',felt:r=>one(r)&&r.torn==='pull'&&r.caught,told:()=>'Felt: torn off, and caught'}],
    ['Jump: with him, against him','ring',{move:'down',swap:true,stand:true,say:`Stand. Right as he drops, jump with him (${SPACE}): high up you fly`,felt:r=>r.name==='down'&&r.jumped>-.75&&r.rise>6,told:r=>`Felt: you flew ${m(r.rise)} high`},
      {move:'up',swap:true,stand:true,say:`As he lifts, jump against it (${SPACE}): you hardly leave the rock`,felt:r=>r.name==='up'&&r.jumped>-.2&&r.jumped<.4&&r.rise<.95,told:()=>'Felt: he takes the jump from you'},
      {move:'down',swap:true,say:`Hang by both. As he drops, jump (${SPACE}): it costs only a little`,felt:r=>r.name==='down'&&!!r.leap&&r.leap.with<.5,told:r=>`Felt: he threw you, for only ${round(r.leap.cost)} energy`}],
    ['Rest: a bulge, a tree','side',{move:'forward',stand:true,rest:true,say:'Stand here and hold the wall by one pick: he cannot throw you off',felt:r=>stood(r)&&r.on==='bulge',told:()=>'Felt: you stand, and your energy comes back'},
      {move:'forward',stand:true,rest:true,say:'Now only stand, without a pick in the wall: he throws you off',felt:r=>r.thrown,told:()=>'Felt: without a hold you fly off'},
      {move:'forward',stand:true,rest:true,also:'tree',every:8,say:`The tree beside it: climb on (${SPACE} at the glow), and hold on there too`,felt:r=>stood(r)&&r.on==='tree',told:()=>'Felt: a tree is a rest too'}],
    ['Over the edge','hole',{move:'forward',say:'Hang by one pick beside the hole: you slide in, and fall',felt:r=>r.torn==='edge'&&r.fell>3,told:()=>'Felt: no rock, no hold'}],
    ['His walk','ring',{move:'walk',say:'His walk, up to the top. When you rest, hold the wall, or you fly off',warn:'Spikes: do not let him drag you into them',felt:()=>false,told:()=>'You are up!'}],
    // LIFT: no pick holds in the collar over his knee, and no jump reaches past it: flies: only a jump with him, as he goes down, does (giant-leg.js: BELT).
    ['Fly up: only he gets you past','belt',{move:'down',stand:true,flies:true,also:'over',say:`Right as he drops, jump with him (${SPACE}): up you fly! <kbd>W</kbd>: over the iron`,felt:r=>r.over,told:r=>`Felt: he threw you ${m(r.flew)} up, past the iron`}]
  ].map(([name,spot,...parts])=>({name,spot,parts}));
  // His walk: [way, how far (m), s of rest after it]. A foot goes UP, FORWARD and DOWN, always so, a breath (STILL) between them; then he STANDS on it: your time to climb.
  // (No leans to a side here: the owner's wish. The rules and the gauge know them.)
  const STAND=7,STILL=1,step=(h,l)=>[['up',h,STILL],['forward',l,STILL],['down',h,STAND]];
  const WALK=[...step(11,15),...step(13,18),...step(12,16),...step(10,20),...step(13,15)];
  // What is said as a jolt j comes on his walk, where you are (n {x,z}: the way out of the wall there). The gauge says the same word (giant-gauge.js).
  const WORD={up:'UP',down:'DOWN',forward:'FORWARD',back:'BACK',left:'LEFT',right:'RIGHT'};
  function word(j,n){
    const {what}=R.does(j.dv,n),w=WORD[j.name]+': ';
    if(j.name==='up')return w+'you slide down';if(j.name==='down')return w+'jump with him as he begins (<kbd>Space</kbd>): high up you fly';
    return w+(what==='pull'?'he pulls you off. Hold with both!':what==='press'?'he presses you on':j.name==='forward'?'you slide back':'you slide the other way');
  }
  // EVERY: s from one jolt to the next in practice, BACK: when he has to come back in between, FIRST: before the first one. SOON: when you ask for it.
  // AFTER: s that a jolt is watched when it is over, LATE: once it has torn you off, or you flew.
  const span=j=>j.move.blow?j.move.end-.2:j.T,EVERY=3.9,BACK=5.6,FLOAT=3,FIRST=4.4,SOON=.45,AFTER=.75,LATE=2.6,WAIT=2.6;
  // o: {top: how high the way ends (m), i: where to begin}. step(dt, u): u: you: {hang, footed, firm, light: picks, ground, walks: W A S D is held, x, y, z, vy, nx, nz: the wall's way out, on: what you stand on,
  // stam, h: carryRules.hands or null}; tell(what, d): 'torn' (d: why), 'bump', 'fell' (d: how deep). place: you must be put at its spot.
  // i, part: which one; ok: the ticks; line: what is said, good: it is about what you just felt; log: the records that ticked, for each.
  function course(o={}){
    const M=carryMotion(),C={i:0,part:0,ok:LIST.map(()=>false),log:LIST.map(()=>[]),line:'',good:false,place:true,waits:true,due:null,rest:0,next:'',beat:0,top:false,get record(){return r;},get walking(){return walking();},get spot(){return LIST[C.i].spot;},get also(){return now().also||'-';},get flies(){return !!now().flies;}};// LIFT: flies
    let r=null,seen=null,foot=null,ground=true,walked=0,jumped=-9,low=0,clock=0,told=0,quiet=0,then=-1,intro=0,leapt=null;
    const now=()=>LIST[C.i].parts[C.part],walking=()=>now().move==='walk',say=(s,good=false)=>{C.line=s;C.good=good;};
    // (To lower his leg he must have lifted it; to swing it, a little: FLOAT.)
    const end=()=>max(0,...M.S.moves.map(q=>q.t0+q.m.end-M.S.t));
    function home(wait=end()){const g=M.goal,y=({down:LIFT,forward:FLOAT}[walking()?'':C.next]||0)-g[1];if(hypot(g[0],y)>.01)M.add(R.soft([-g[0],y,0]),wait);}
    const wait=(s,rest=s)=>{C.due=s;C.rest=rest;};
    // To situation i, from its beginning; the ticks stay.
    function to(i){
      Object.assign(C,{i:max(0,min(LIST.length-1,i)),part:0,place:true,beat:0,top:false});r=null;foot=null;walked=told=0;then=-1;jumped=-9;M.clear();C.next=walking()?WALK[0][0]:now().move;home();wait(walking()?7:FIRST);say(now().say);if(walking())intro=6.6;
    }
    // ---------- when he moves ----------
    // due: s until the next jolt, while none is under way. The move begins so that it comes then.
    function plan(){const [k,l]=walking()?WALK[C.beat%WALK.length]:[C.next,C.next==='up'||C.next==='down'?LIFT:C.next==='forward'?15:14];M.add(R.go(k,l),C.due);C.due=null;}
    // It comes at once: as soon as it can be told. False: one is on, or on its way.
    function soon(){
      if(C.due===null||M.jolts(.3).length)return false;
      C.due=min(C.due,SOON);return true;
    }
    // A jolt has come: what follows it.
    function after(j){
      const left=j.move.end;// (s until he stands still)
      if(walking()){const rest=WALK[C.beat++%WALK.length][2];C.next=WALK[C.beat%WALK.length][0];wait(left+rest,rest);return;}
      const every=max(now().every||EVERY,left+1.9);wait(every,every-left);
      if(now().swap){C.next=C.next==='up'?'down':'up';wait(4.3,4.3-left);}
      else if(j.name!=='forward'){home(left);wait(BACK,BACK-left);}
    }
    // ---------- what it does to you ----------
    function open(j,u){
      const s=u.hang&&!u.footed;
      r={j,name:j.name,i:C.i,part:C.part,t:0,start:{hang:s,firm:s?u.firm:0,light:s?u.light:0,ground:u.ground||u.footed,held:!!u.footed&&u.firm>0},thrown:false,down:0,up:0,front:0,rear:0,out:0,bump:0,torn:'',caught:false,fell:0,pressed:0,energy:0,
        jumped:clock-jumped<.5?jumped-clock:-9,rise:0,leap:leapt&&clock-leapt.at<R.SOONER?leapt:null,stagger:0,off:false,on:u.on,walked,stam:u.stam,flew:0,over:false,y:u.y,/* LIFT */way:null,sum:[0,0,0],x:u.x,z:u.z,low};
    }
    function feel(u,dt){
      const h=u.h;r.t+=dt;
      if(h){if(r.way)for(let i=0;i<3;i++)r.sum[i]+=h.way[i]-r.way[i];r.way=[...h.way];r.out=max(r.out,h.out);if(h.free)r.pressed+=dt;}else r.way=null;
      r.up=max(r.up,r.sum[1]);r.down=max(r.down,-r.sum[1]);r.front=max(r.front,-r.sum[2]);r.rear=max(r.rear,r.sum[2]);if(!r.torn)r.energy=max(r.energy,r.stam-u.stam);
      if(!u.ground&&!u.footed)r.off=true;else if(r.start.ground&&!r.off)r.stagger=max(r.stagger,hypot(u.x-r.x,u.z-r.z));
      if(r.jumped>-9)r.rise=max(r.rise,u.y-r.low);
      if(r.torn&&u.hang)r.caught=true;
      if(now().flies&&!r.over){r.flew=max(r.flew,u.y-r.y);r.over=!!o.over&&o.over(u);}// LIFT: past it once you stand or hang over it
    }
    // over: the record is complete. (Before that only what has torn you off, or brought you back to the wall, or come to rest.)
    function judge(over){
      const p=now();if(r.i!==C.i||r.part!==C.part||told>0||!over&&(p.swap||p.rest&&!r.thrown||!(r.torn||r.bump||r.t>span(r.j)+.35))||!p.felt(r))return false;
      C.log[C.i].push(r);const last=C.part===LIST[C.i].parts.length-1;if(last)C.ok[C.i]=true;else then=C.part+1;
      say(p.told(r),true);told=last?3.4:2.4;return true;
    }
    function step(dt,u){
      clock+=dt;M.step(dt);
      if(foot&&u.ground&&u.walks)walked+=hypot(u.x-foot.x,u.z-foot.z);foot=u.ground?{x:u.x,z:u.z}:null;
      if(u.ground)low=u.y;else if(ground&&u.vy>3){jumped=clock;if(r&&r.t<.5&&r.jumped===-9){r.jumped=r.t;r.low=low;}}ground=u.ground;
      const j=M.jolts().find(q=>q.wait<=0&&!(seen&&seen.q===q.q&&seen.name===q.name));
      if(j){seen=j;if(r)judge(true);open(j,u);after(j);}
      if(r){feel(u,dt);const over=r.t>span(r.j)+(r.torn||r.jumped>-9||now().flies/* LIFT */?LATE:AFTER)||r.jumped>-9&&r.t>.45&&u.ground;if(judge(over)||over)r=null;}
      // (In practice he waits until you hang, and high enough, and then a moment more for your other pick.)
      if(C.due!==null){C.due=C.waits&&!walking()&&!now().stand&&!u.rope/* SWING */&&(!u.hang||u.footed||u.y-low<(now().high||0))&&C.due>R.WARN+.05?max(min(C.due,WAIT),C.due-dt):C.due-dt;if(C.due<=R.WARN)plan();}
      // ---------- what is said: what you just felt, for a while; on his walk what comes ----------
      if(told>0&&(told-=dt)<=0){if(then>=0){C.part=then;then=-1;walked=0;if(!now().swap&&C.due!==null){C.next=now().move;home();}}say(walking()?'':now().say);}
      if(told>0)return;
      if(!walking()){const s=now().high&&u.hang&&!u.footed&&u.y-low<now().high&&!r?'Higher: <kbd>W</kbd>, and the next grip':now().say;if(s!==C.line)say(s);return;}
      if(!C.top&&u.ground&&u.y>(o.top===undefined?1e9:o.top)-.5){C.top=C.ok[C.i]=true;C.log[C.i].push({t:clock,rise:u.y});say('You are up! That was all of it',true);told=8;return;}
      const n=u.hang&&(u.nx||u.nz)?{x:u.nx,z:u.nz}:u,l=hypot(n.x,n.z)||1,q=M.jolts().find(q=>q.wait<q.warn&&q.wait>-q.T);
      if(intro>0){intro-=dt;if(intro<3.6)say(now().warn);return;}
      if(q){say(u.ground&&!u.footed&&q.name!=='up'&&q.name!=='down'&&u.y<(o.top===undefined?1e9:o.top)-1.2?'You only stand: hold the wall, or he throws you off!':word(q,{x:n.x/l,z:n.z/l}));quiet=1.6;}else if(C.beat&&(quiet-=dt)<=0)say('');
    }
    // For the gauge (giant-gauge.js): what he does: {name: '' he stands, near, on, to: the way you are pulled, left: 0..1 of his stand, soft: he goes back softly, between two exercises}.
    const G={name:'',near:0,on:false,to:null,left:1,soft:false};
    function sign(){
      const q=M.tell(),short=C.rest<1.5&&walking();Object.assign(G,{name:q?q.name:short?C.next:'',near:q?q.near:0,on:!!q&&q.on,to:q?q.to:null,soft:!q&&!walking()&&hypot(...M.S.v)>.3,left:0});
      if(!G.name&&C.due!==null)G.left=max(0,min(1,(C.due-R.WARN)/max(.1,C.rest-R.WARN)));return G;
    }
    // What the room has seen happen.
    function tell(what,d){
      if(what==='launch'){leapt={at:clock,...d};if(r&&r.t<.5)r.leap=leapt;if(walking()&&d.with<.5){say(`With him: only ${round(d.cost)} energy`,true);told=1.6;}return;}
      if(!r)return;
      if(what==='torn'){r.torn=r.torn||d;r.caught=false;}else if(what==='bump')r.bump=max(r.bump,d);else if(what==='fell')r.fell=max(r.fell,d);else if(what==='thrown')r.thrown=true;
    }
    to(o.i||0);
    return Object.assign(C,{M,LIST,step,tell,sign,to,soon,go:()=>C.i<LIST.length-1&&(to(C.i+1),true),back:()=>C.i>0&&(to(C.i-1),true)});
  }
  // His legs take turns: once this foot stands ahead of his other (z, he walks to -z), that one steps past it, to PAST m before it. (Every step of WALK is far longer than PAST.)
  const PAST=8,turn=(z,other)=>z<other-4?z-PAST:null;
  return Object.assign(course,{LIST,WALK,WORD,STAND,LIFT,EVERY,BACK,SOON,PAST,turn,word});
})();

// ---------- thrown up, round what stands out over you ----------
// His DOWN throws you up along the wall, 14 m/s fast, and where iron slants out over you it has to take you out round it. By its own push alone (cave.js, pushOut) that began all at once: from nothing to 20 and 38 cm in a picture, and so did the view.
// So you go out for it beforehand: AHEAD metres up your own way: how far would it push you there? You go that way at once, just as fast as brings you there in time, and never pick up speed, or lose it, faster than HARD (m/s2). It takes you where the iron would take you, only sooner: how high you fly it does not touch. Only while he throws you; it gives you no speed of your own.
// EACH: it looks every so far; MOST: pushed farther than that at once you would not get past there (cave.js, rise); FAST: at least so fast you will be (m/s). K: the rock (caveKit). -> step(dt, thrown, t: his clock, up: so far on at most, m: the little flight goes no farther)
function carryAside(p,K){
  const {hypot,min,max}=Math,AHEAD=6,EACH=.12,MOST=.34,HARD=110,FAST=9,H=1.8,m={x:0,z:0},S={x:0,z:0,t:-9,sees:0};
  return Object.assign((dt,thrown,t=0,up=AHEAD)=>{
    if(t-S.t>.1||t<S.t)S.x=S.z=0;S.t=t;/* (t<S.t: his clock was set back, another climb: what was left of the last push drew the next one aside) */let ax=0,az=0,most=0;
    if(thrown&&p.vy>3){
      const v=max(p.vy,FAST),dx=p.vx*EACH/v,dz=p.vz*EACH/v;let x=p.x,z=p.z,X=0,Z=0;
      for(let h=EACH;h<=min(AHEAD,up);h+=EACH){
        const y=p.y+h,s=h/v,d=K.pushOut(x+dx,z+dz,y+K.STEP,y+H,K.R);
        // (A roof: there you would stop.)
        if(d>MOST||d>1e-6&&K.insideBody(K.pos[0],y,K.pos[1],H))break;
        X+=K.pos[0]-x-dx;Z+=K.pos[1]-z-dz;x=K.pos[0];z=K.pos[1];const f=hypot(X,Z)/s;if(f>most){most=f;ax=X/s;az=Z/s;}
      }
    }
    const a=ax-S.x,b=az-S.z,l=hypot(a,b),k=l>1e-9?min(1,HARD*dt/l):0;S.x+=a*k;S.z+=b*k;S.sees=most;if(!S.x&&!S.z)return;
    K.slideCircle(p.x,p.z,p.x+S.x*dt,p.z+S.z*dt,p.y,H,m);if(!K.insideBody(m.x,p.y,m.z,H)){p.x=m.x;p.z=m.z;}
  },{S});
}

// ---------- you, when the wall does not hold you ----------
// p: the player's body as game.js keeps it. o: {level: LEDGES, KINDS, SPOTS, ledgeAt, inTree, floorAt, WAY_UP; climb(): the climbSystem; keys(): those held; put(i): you stand on ledge i;
// i: which situation to begin with}. body(dt): first of all in each step: he moves; drag: what acts on you now; free(dt): that, on a body that walks or flies;
// dark: 0..1: the short fade when you fell, or go to another place, or have no health left (die).
function carryPlay(p,o){
  const R=carryRules,L=o.level,{hypot,max,min}=Math,course=carryCourse({top:L.WAY_UP,i:o.i,over:u=>!!L.BELT&&u.y>L.BELT.y1-1.5&&(u.hang||u.ground)/* LIFT */}),M=course.M;
  // DARK, LIGHT: it gets dark and light again in so long (s). DEEP: a fall this deep is over (m). AWAY: s on another ledge than the one you practise on.
  const DARK=.16,LIGHT=.3,DEEP=7.5,AWAY=.7,STILL=[0,0,0];
  const S={course,M,stand:0,dark:0,fade:'',held:p.y,away:0,falls:0,...R.afoot(),pull:R.NEAR},u={};
  const start=()=>course.walking?S.stand:L.SPOTS[course.spot];
  function you(){
    const c=o.climb(),k=o.keys&&o.keys(),s=c.state,l=s.hands.filter(h=>h.st==='stuck'),n=s.n||l[0]&&l[0].n;
    const at=p.ground&&(s.mode==='free'||s.footed)?L.ledgeAt(p):-1,rope=!!(o.rope&&o.rope());// SWING: you hang on a rope
    return Object.assign(u,{at,rope,on:at<0?'':L.KINDS[at],hang:l.length>0&&s.mode!=='free'&&s.mode!=='mantle',footed:s.footed,firm:l.filter(h=>h.deep).length,light:l.filter(h=>!h.deep).length,ground:!!p.ground&&s.mode==='free',walks:!!k&&['KeyW','KeyA','KeyS','KeyD'].some(q=>k.has(q)),
      x:p.x,y:p.y,z:p.z,vy:p.vy,nx:n?n.x:0,nz:n?n.z:0,stam:s.stam,h:s.carry});
  }
  function body(dt){
    if(u.rope)S.roams=true;// SWING: who has swung off may stay where he lands
    if(course.place){course.place=S.roams=false;if(course.walking)S.stand=L.SPOTS.ring;S.fade='out';}
    if(S.fade==='out'){S.dark=min(1,S.dark+dt/DARK);if(S.dark>=1){S.fade='in';o.put(start());R.placed(S,M.S);S.held=p.y;S.away=0;}}
    else if(S.fade==='in'){S.dark=max(0,S.dark-dt/LIGHT);if(!S.dark)S.fade='';}
    course.step(dt,you());if(!u.ground&&p.load===S.load)p.load=null;
    // Where you stood last; a deep fall ends there, and so does practice anywhere else.
    if(u.ground||u.hang||u.rope/* SWING */||o.climb().active)S.held=p.y;
    if(u.at>=0&&S.fade!=='out'&&(course.walking||u.at===start()))S.stand=u.at;
    S.away=!course.walking&&u.ground&&u.at!==start()&&course.also!==u.on&&!S.fade&&!S.roams?S.away+dt:0;
    if(!S.fade&&(S.held-p.y>DEEP||S.away>AWAY)){if(S.held-p.y>DEEP){S.falls++;course.tell('fell',S.held-p.y);}S.fade='out';}
  }
  // (What he does to whoever does not climb: carryRules.feet.)
  const ways={aside:L.space&&L.space.brow?carryAside(p,L.space):null,out:()=>L.normal(p.x,p.y+1,p.z),blocked:(x,z)=>L.insideBody(p.x+x*.3,p.y+.25,p.z+z*.3,1.5),edge:(x,z)=>!(L.floorAt(p.x+x*R.EDGE,p.z+z*R.EDGE,p.y)>p.y-.5),low:true,thrown(){course.tell('thrown');if(o.thrown)o.thrown();}};
  function free(dt){ways.low=p.y<(course.flies?L.BELT.y1:L.WAY_UP)-1.2;/* LIFT: over the collar, too, one only staggers */R.feet(p,M.S,S,ways,dt);}
  // From the climbing (climb.js): torn off, back at the wall.
  function on(e,d){if(e==='swept'){course.tell('torn',d.why);S.torn=d.why==='edge'?0:R.CATCH;S.pull=R.NEAR;if(d.why==='stand'){S.been=R.BALANCE+1;S.ripe=true;S.at=M.S.t;}}else if(e==='bump')course.tell('bump',d.v);else if(e==='launch')course.tell('launch',d);}
  // drag: what acts on you while you climb: nothing you would feel in your hands, with a firm pick in a tree.
  Object.defineProperty(S,'drag',{get:()=>L.inTree&&o.climb().state.hands.some(h=>h.st==='stuck'&&h.deep&&L.inTree(h.at))?STILL:M.S.drag});
  Object.defineProperty(S,'blow',{get:()=>S.drag===STILL?STILL:M.S.blow});
  return Object.assign(S,{body,free,on,share:d=>R.share(M.throws(d)),you:u,die(){S.fade=S.fade||'out';}});
}

// THE EYE AND THE FEET: the rock can move you a long way in one picture: up a step (as he throws you along over uneven rock: 36 cm), aside past an edge as you fall (20 cm). Your body has to, at once; your eyes come after it, softly.
// What you do yourself is never softened: a start, a stop, a landing: whatever lies between standing still and your own speed, as it was and as it is, the eye goes with. Of what is more than that it takes so much more or less in a picture as in the one before (MORE, m/s2), what is left it makes up for within BACK s. FAR: farther in one picture is another place (m).
function carrySoft(){
  const {min,max,abs,exp,hypot}=Math,MORE=130,BACK=.075,FAR=1.2,MOST=.6,left=[0,0,0],at=[NaN,0,0],own=[0,0,0],went=[0,0,0];let on=null;
  // e: the camera's place {x,y,z}: moved. P: where the body is [x,y,z], v: its own speed, frame: what both are told in: another one: it begins anew.
  function step(e,P,v,dt,frame=0){
    const d=P.map((q,i)=>q-at[i]),new_=frame!==on||!(hypot(...d)<FAR);on=frame;
    if(dt>0||new_)for(let i=0;i<3;i++){
      if(new_)left[i]=went[i]=0;
      else{const a=own[i]*dt,b=v[i]*dt,m=MORE*dt*dt,to=max(min(0,a,b,went[i]-m),min(max(0,a,b,went[i]+m),d[i])),back=left[i]*(1-exp(-dt/BACK));went[i]=to;left[i]=max(-MOST,min(MOST,left[i]+d[i]-to-back));}
      at[i]=P[i];own[i]=v[i];
    }
    e.x-=left[0];e.y-=left[1];e.z-=left[2];return left;
  }
  return {step,left};
}
// THE EYE AND THE ROCK: the view gives way to his moves, and his rock is close: so the eye is kept out of it (full-room.js, giant-room.js, in flight journey-clear.js), from every wall round it at once: in a corner one push away from the nearest wall leads into the other.
// WISH: so far from all rock it goes, if there is room (m), softly: so fast at most (SOFT, m/s). NEED: nearer than that the picture cuts into the rock, and one sees through him (the camera's near plane is .035 m away, its corners .06 to .07; some is left for what shakes the view afterwards): never, however fast it has to go.
function carryEye(){
  const {min,hypot}=Math,WISH=.2,NEED=.1,SOFT=1.5,H=.04,off=[0,0,0],P=[0,0,0],B=[0,0,0],last=[1e9,0,0];
  // P away from the rock until it is so far from it, from wall to wall; where there is no such place, to where it is farthest from all. -> how far that is.
  function out(F,to){
    let d=F(P[0],P[1],P[2]),b=d;for(let i=0;i<3;i++)B[i]=P[i];
    for(let n=0;n<16&&d<to;n++){
      const x=F(P[0]+H,P[1],P[2])-F(P[0]-H,P[1],P[2]),y=F(P[0],P[1]+H,P[2])-F(P[0],P[1]-H,P[2]),z=F(P[0],P[1],P[2]+H)-F(P[0],P[1],P[2]-H),l=hypot(x,y,z);if(l<1e-5)break;
      const s=(to-d+.004)*(n<6?1:.5)/l;P[0]+=x*s;P[1]+=y*s;P[2]+=z*s;d=F(P[0],P[1],P[2]);if(d>b){b=d;for(let i=0;i<3;i++)B[i]=P[i];}}
    for(let i=0;i<3;i++)P[i]=B[i];return b;
  }
  // e: the camera's place {x, y, z}: moved. F: metres to rock. -> off: by how much.
  function step(e,F,dt){
    const E=[e.x,e.y,e.z],far=hypot(E[0]-last[0],E[1]-last[1],E[2]-last[2])>.6;for(let i=0;i<3;i++)P[i]=last[i]=E[i];
    out(F,WISH);const v=P.map((q,i)=>q-E[i]-off[i]),l=hypot(...v),k=far||l<1e-6?1:min(1,SOFT*dt/l);
    for(let i=0;i<3;i++){off[i]+=v[i]*k;P[i]=E[i]+off[i];}
    if(F(P[0],P[1],P[2])<NEED){out(F,NEED);for(let i=0;i<3;i++)off[i]=P[i]-E[i];}
    e.x+=off[0];e.y+=off[1];e.z+=off[2];return off;
  }
  return {step,off,WISH,NEED,SOFT};
}

// ---------- how it feels in your body ----------
// What hangs behind your hands and eyes: as on a roller coaster. A body on a spring: x, y, z: how far your eyes are drawn from where they would be (m), in his ways; roll, nod; shake: how the wind beats at you.
// step(dt, i): i: blow [x,y,z], heave (carryMotion), feet: you stand, held: a firm pick is in the wall, n {x,z}: the wall's way out.
// He goes up: your knees give, all is heavy. Down: your feet leave the ground. Forward: you stream out behind your hands. With a pick in the wall you stay where you are, and it is only the pick that holds you.
function carryBody(){
  // AWAY, ALONG, RISE, LIFT (as his foot comes down): how far your eyes go (m): no farther than a straight arm lets them (BONES: forearm, upper arm). What you feel beyond that: the view leans over the way you are drawn (TILT, rad), swings like a flag (SWAY, BEAT a second), widens (WIDE, degrees), and your free hand is blown along.
  const {exp,min,max,hypot,sin,PI}=Math,HARD=5.2,CALM=.42,WIDE=11,AWAY=.27,ALONG=.07,RISE=.12,LIFT=.44,TILT=.19,SWAY=.13,BEAT=1.15,BONES=[.44,.40];
  const S={x:0,y:0,z:0,vx:0,vy:0,vz:0,fx:0,fy:0,fz:0,ax:0,ay:0,az:0,shake:0,t:0,off:0,wide:0,added:0,press:0},wind=new THREE.Vector3();
  function step(dt,i){
    const b=i.blow,H=i.heave,w=hypot(b[0],b[1],b[2]),f=i.feet?1:.7,n=i.n||{x:0,z:0},firm=i.held?1:.6,down=max(0,H),up=max(0,-H);
    // Against which side of the rock the wind goes: along it or off it: you are drawn away from it; onto it (his front): you are pressed flat to it, press 0..1.
    const to=w>.01?(b[0]*n.x+b[2]*n.z)/w:0,press=S.press=max(0,min(1,-to)),hung=i.feet?1:1-max(0,to)/* (behind him, hanging, you swing out on your arms as it is: carryRules.hold) */,flag=1+SWAY*sin(S.t*2*PI*BEAT)*max(w,down),off=w*(AWAY*hung-(AWAY+.3)*press)+down*AWAY*.9;
    const tx=(b[0]*ALONG*(1-press)*hung+n.x*off*flag)*f*firm,tz=(b[2]*ALONG*(1-press)*hung+n.z*off*flag)*f*firm,ty=(w*(RISE-(RISE+.16)*press)+down*LIFT*flag)*f*firm-up*(i.feet?.52:.2);
    const lx=b[0]*(1-press)*flag*f,ly=(down-up*.7+w*.25*(1-press))*f,lz=b[2]*(1-press)*flag*f;
    for(let left=dt;left>1e-6;){const q=min(left,1/120);left-=q;for(const [k,v,t] of [['x','vx',tx],['y','vy',ty],['z','vz',tz],['fx','ax',lx],['fy','ay',ly],['fz','az',lz]]){S[v]+=((t-S[k])*HARD*HARD-2*CALM*HARD*S[v])*q;S[k]+=S[v]*q;}}
    S.t+=dt;S.shake+=(max(w,down*.7,up*.35)-S.shake)*(1-exp(-dt*6));S.off=hypot(S.x,S.y,S.z);S.wide+=(WIDE*max(w*(1-1.5*press)*(.5+.5*hung),down*.8)-up*2-S.wide)*(1-exp(-dt*4));return S;
  }
  // On the camera: yaw: where you look. (Before the arms are placed: they reach for the picks.)
  function on(camera,yaw){
    const c=Math.cos(yaw),s=sin(yaw),over=S.fx*c-S.fz*s,ahead=-S.fx*s-S.fz*c,k=S.shake,t=S.t,e=camera.position;
    e.x+=S.x+sin(t*23)*k*.014;e.y+=S.y+sin(t*29+1)*k*.018;e.z+=S.z+sin(t*19+2)*k*.014;
    const f=Math.abs(S.wide)<.03?0:S.wide;if(f!==S.added){camera.fov+=f-S.added;S.added=f;camera.updateProjectionMatrix();}
    camera.rotation.z-=over*TILT-sin(t*13)*k*.009;camera.rotation.x+=S.y*(S.y<0?.16:0)-max(0,S.fy)*.17-ahead*.05+sin(t*17+1)*k*.007;
  }
  // On the arms (climb.js, climbArms), before they are placed.
  function arms(a){a.bones=BONES;a.wind=wind.set(S.fx,S.fy,S.fz);a.beat=S.t;}
  return {S,step,on,arms,BONES};
}
