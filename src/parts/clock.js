'use strict';
// HIS CLOCK: the great dial in his core, still going (?level=part-clock). Two hands before it, a swinging weight under it that gives the beat, a bell at its top.
// The long hand goes on in jerks, one for each half swing, round to the right: up on the left side, over the top, down on the right. The short one, with two ends, goes smoothly the other way: up on the right side.
// They meet at five places of the dial, always the same ones: there his marks are broken off. At the full hour (the long hand on top, the short one level) the bell is struck and all of it trembles.
// Pure (Node-tested: tests/parts/clock.js); what the fields mean: CONTRACT.md. Bearings: 0 right, a quarter turn: the top. r: metres from the axle. z in the forms of the dial: metres out of its face.
partRooms.clock=(()=>{
  const {min,max,abs,sin,cos,exp,floor,hypot,PI}=Math,D=PI/180,TAU=2*PI,ease=k=>{k=min(1,max(0,k));return k*k*(3-2*k);};
  // ---------- when ----------
  // HOUR: the long hand once round (s), TICKS in it, each TICK s long: GO: how long the jerk itself takes, PAST: how far it goes too far (rad) and springs back, BACK: how far it draws back before the next one, for DRAW s.
  const HOUR=60,TICKS=24,TICK=HOUR/TICKS,STEP=TAU/TICKS,GO=.55,PAST=.9*D,BACK=.7*D,DRAW=.35;
  // SHORT: the short hand once round (s): it has two ends, so one of them comes by every SHORT/2. SWING: the weight, there and back (s), WIDE: how far to each side (rad): at each end of its way the long hand jerks.
  const SHORT=40,SWING=2*TICK,WIDE=24*D;
  // STRIKE: s after the hour: then the long hand has come to stand on top. WARN: so long before it the hammer is raised; SHAKE: so long it trembles.
  const STRIKE=GO,WARN=1.3,SHAKE=1.7;
  // The room begins so many s after an hour: a few s before the long hand comes by the ledge where one starts.
  const FROM=31;
  // The long hand's bearing at t (rad).
  function long(t){
    const n=floor(t/TICK+1e-9),q=t-n*TICK;let a;
    if(q<GO)a=-BACK+(STEP+PAST+BACK)*ease(q/GO);
    else{const u=q-GO,w=TAU/.26,T=.11;a=STEP+PAST*exp(-u/T)*(cos(w*u)+sin(w*u)/(T*w));const left=TICK-q;if(left<DRAW)a-=BACK*ease(1-left/DRAW);}
    return PI/2-(n-1)*STEP-a;
  }
  const short=t=>TAU*t/SHORT;
  // The weight: less than 0: to the left.
  const swing=t=>-WIDE*cos(TAU*t/SWING);
  // S since the bell was struck, and s until it is.
  const since=t=>{const q=(t-STRIKE)%HOUR;return q<0?q+HOUR:q;},until=t=>HOUR-since(t);
  // How much it trembles: 0..1; and how far the hammer is raised (rad; at .22 it touches the bell).
  const shake=t=>{const q=since(t);return q<SHAKE?(1-q/SHAKE)**1.3:0;};
  function hammer(t){const q=since(t),l=until(t),lie=-.12,up=-.95,hit=.22;if(l<WARN)return l>.16?lie+(up-lie)*ease((WARN-l)/(WARN-.35)):up+(hit-up)*((.16-l)/.16)**2;return q<.9?hit+(lie-hit)*ease(q/.9)-.25*sin(PI*min(1,q/.9)):lie;}

  // ---------- where ----------
  // AT: the axle on the dial's face. R: the dial, MARK: where the marks stand, TIP: how far the long hand reaches, END: the short one. Out of the face: PLANE: the middle of the short and of the long hand; DEEP: how far the marks stand out. Between the dial and the long hand there is room for one who hangs on the short one, or on the back of the long one.
  const AT=[0,12,-.35],R=7.9,MARK=6.6,TIP=7.65,END=4.45,PLANE={swing:.20,short:.51,long:1.96},DEEP=1.5,Z=PLANE.long,FLAT=[0,PI/2,0];
  // His ten marks: 'whole', 'broken' (only a smooth stump), 'loose' (it hangs by one bolt), 'bell', 'swing' (there the weight swings), 'gone' (fallen, long ago: only its bolts are left).
  const MARKS=[[90,'bell'],[54,'broken'],[18,'loose'],[-18,'broken'],[-54,'whole'],[-90,'swing'],[-126,'gone'],[-162,'broken'],[162,'whole'],[126,'broken']];
  const spot=(r,deg,z=0)=>[r*cos(deg*D),r*sin(deg*D),z];
  const face=[],longs=[],shorts=[],weight=[],loose=[],ham=[],bell=[];
  const put=(l,o,kind,hold,at,turn)=>{l.push({...o,kind,hold,at,...(turn?{turn}:{})});return l;};
  // ---------- the marks: blocks that stand upright, boards on top, a sign of his people on each ----------
  const W=1.40,H=1.05,TOP=.14;
  // (Seen only: a pick goes through the gold into what is under it.)
  function sign(l,k,x,y,z,s=1){
    const g=(a,b,w,h,r=0)=>put(l,{box:[w*s,h*s,.05],ghost:true},'gold',false,[x+a*s,y+b*s,z],[0,0,r]);
    g(0,-.30,.62,.06);// (the ground line all of them have)
    if(k===0){g(-.16,.02,.06,.46);g(.16,.02,.06,.46);g(0,.22,.40,.06);}// a door
    if(k===1){g(0,.0,.06,.52);g(-.15,.12,.30,.06,.7);g(.15,.12,.30,.06,-.7);}// a tree
    if(k===2){for(const i of [-1,0,1])g(i*.17,-.04+.1*(i+1),.06,.30+.0*i);}// steps
    if(k===3){g(0,.12,.26,.26,PI/4);g(0,-.12,.06,.22);}// a flame
    if(k===4){g(-.10,.0,.46,.06,.9);g(.12,.0,.46,.06,-.9);}// a mountain
  }
  // (The whole ones are of stone. The loose one is mended: boards, an iron frame.)
  function mark(l,x,y,k,DEEP,mended){
    put(l,{box:[W-.10,H,DEEP-.04],round:.07},mended?'wood':'stone',true,[x,y,(DEEP-.04)/2]);
    put(l,{box:[W+.14,TOP,DEEP+.02],round:.04},mended?'rust':'stone',true,[x,y+H/2+TOP/2-.01,(DEEP+.02)/2]);
    put(l,{box:[W+.04,.16,DEEP],round:.05},mended?'rust':'stone',true,[x,y-H/2+.07,DEEP/2]);
    // (A rung under its front edge: a pick holds on it from every side, also from below.)
    put(l,{rod:[.055,W-.16]},'rust',true,[x,y-H/2-.20,DEEP-.16]);for(const s of [-1,1])put(l,{box:[.07,.26,.07]},'rust',true,[x+s*(W/2-.16),y-H/2-.10,DEEP-.16]);
    sign(l,k,x,y+.03,DEEP-.04);
  }
  let k=0;const perch={};
  for(const [f,what] of MARKS){
    const [x,y]=spot(MARK,f);
    if(what==='whole'){mark(face,x,y,k++,DEEP);perch[f]=[AT[0]+x,AT[1]+y+H/2+TOP-.01,AT[2]+.78,DEEP];}
    if(what==='gone')for(const [a,b] of [[-.5,-.35],[.5,-.35],[-.5,.35],[.5,.35]])put(face,{rod:[.09,.14]},'steel',false,[x+a,y+b,.05],FLAT);
    if(what==='broken'){
      // Sheared off: the smooth plate it stood on, some splinters.
      put(face,{box:[W,H,.10]},'plate',false,[x,y,.05]);
      for(const [a,b,w,h,r] of [[-.42,-.2,.34,.5,.3],[.1,.22,.5,.28,-.25],[.42,-.12,.24,.5,.5],[-.1,-.32,.4,.2,.1]])put(face,{box:[w,h,.16]},'plate',false,[x+a,y+b,.08],[0,0,r]);
    }
  }
  // The loose one turns on its bolt (its own metres begin there).
  // HURRY: so long it bears you (s); LEFT: so long after you it stays down before its weight draws it up again.
  const THIN=1.06,BOLT=[.5,.34],HURRY=4,LEFT=5,[lx,ly]=spot(MARK,18);mark(loose,-BOLT[0],-BOLT[1],3,THIN,true);perch[18]=[AT[0]+lx,AT[1]+ly+H/2+TOP-.01,AT[2]+.55,THIN];put(loose,{rod:[.13,.12]},'steel',false,[0,0,THIN+.03],FLAT);
  const HANGS=PI/2-Math.atan2(BOLT[1],BOLT[0]);// so far it turns until it hangs straight down
  // ---------- the dial ----------
  put(face,{rod:[R,.3]},'plate',false,[0,0,-.15],FLAT);
  for(const [r,w] of [[7.35,.07],[5.25,.05],[5.05,.05],[2.35,.06]])put(face,{ring:[r,r+w,.05]},'gold',false,[0,0,.0],FLAT);
  for(let i=0;i<30;i++)put(face,{box:[i%3?.16:.34,.05,.05]},'gold',false,spot(7.1,i*12+6),[0,0,(i*12+6)*D]);
  // Where the hands meet: two rings that touch.
  for(const f of [54,-18,-90,-162,126]){put(face,{ring:[.30,.37,.05]},'gold',false,spot(3.55,f),FLAT);put(face,{ring:[.20,.27,.05]},'gold',false,spot(4.10,f),FLAT);}
  // The rim: heavy smooth plates in the rock; open at the bottom, where the weight swings; broken away by the low ledge and by the high one: there is the way in and out.
  for(let i=0;i<24;i++){const f=i*15+7.5;if(f>240&&f<300||f===22.5||f===37.5||f===217.5)continue;put(face,{box:[.86,2.20,.66]},'plate',false,spot(8.28,f,.17),[0,0,f*D]);put(face,{box:[.13,2.08,.42]},'gold',false,spot(7.80,f,.21),[0,0,f*D]);if(i%2)put(face,{box:[.34,.10,.05]},'gold',false,spot(8.28,f,.51),[0,0,f*D]);}
  // The hub; the square of the axle: it stands out before both hands, wide enough to stand on. There nothing ever hits you.
  put(face,{rod:[1.10,.95]},'plate',false,[0,0,.475],FLAT);put(face,{cog:[.80,.98,.10,10]},'gold',false,[0,0,.94],FLAT);
  const PIN={w:1.40,h:1.20,z0:Z+.20,z1:Z+1.99};// (z0: a little into the long hand's hub, .22: a slot between them had him bob up and down in it.)
  put(face,{rod:[.42,Z-.2]},'steel',false,[0,0,(Z-.2)/2+.75],FLAT);put(face,{box:[PIN.w,PIN.h,PIN.z1-PIN.z0]},'rust',true,[0,0,(PIN.z0+PIN.z1)/2]);
  put(face,{box:[PIN.w+.12,.12,PIN.z1-PIN.z0]},'wood',true,[0,PIN.h/2+.05,(PIN.z0+PIN.z1)/2]);sign(face,4,0,-.05,PIN.z1,.9);
  put(face,{lamp:.15},'lamp',false,[0,-PIN.h/2-.30,PIN.z1-.35]);put(face,{rod:[.03,.2]},'rust',false,[0,-PIN.h/2-.10,PIN.z1-.35],[0,0,PI/2]);
  // A post under the high ledge: rough timber. Whoever has missed the ledge may still catch it.
  const POST={x:7.55,z:Z+.64,y0:-1.2,y1:3.1};put(face,{box:[.5,POST.y1-POST.y0,.55]},'wood',true,[POST.x,(POST.y0+POST.y1)/2,POST.z]);for(const y of [-.8,1.0,2.6])put(face,{box:[.58,.26,.63]},'rope',true,[POST.x,y,POST.z]);put(face,{box:[.30,.34,POST.z]},'rust',true,[POST.x+.36,POST.y0+.3,POST.z/2]);
  // ---------- the bell over the top, on two arms of iron out of the rock; planks on them ----------
  const NEAR=2.4,BELL={y:6.35,z:Z+1.54},BEAM={y:8.95,x:1.75};
  for(const s of [-1,1])put(face,{box:[.36,.42,Z+2.64]},'rust',true,[s*BEAM.x,BEAM.y-.21,(Z+2.64)/2-.4]);
  put(face,{box:[2*BEAM.x+.7,.12,1.55]},'wood',true,[0,BEAM.y+.05,Z+1.34]);put(face,{box:[2*BEAM.x,.34,.34]},'rust',true,[0,BEAM.y-.22,BELL.z]);
  // To its left a rope hangs down, just before the way of the long hand's tip: the way up onto the planks. To its right a long board: from there one jumps.
  const PULL={x:-2.65,z:Z+1.39,y0:5.5,y1:8.75};put(face,{box:[1.1,.20,.20]},'rust',true,[-2.35,BEAM.y-.12,PULL.z]);put(face,{rope:'pull',r:.055},'rope',true,[0,0,0]);
  put(face,{box:[2.3,.09,.80]},'wood',true,[2.75,BEAM.y+.065,Z+1.34]);
  put(bell,{turned:[[-2.30,1.05],[-2.05,.88],[-1.35,.66],[-.90,.50],[-.72,.08]],thick:.13},'gold',false,[0,0,0],[0,0,PI/2]);put(bell,{rod:[.09,.8]},'steel',false,[0,-.36,0],[0,0,PI/2]);
  put(bell,{ring:[.90,.97,.06]},'steel',false,[0,-1.98,0],[0,0,PI/2]);
  put(ham,{rod:[.07,1.75]},'steel',false,[0,-.85,0],[0,0,PI/2]);put(ham,{rod:[.21,.55]},'steel',false,[0,-1.72,0]);put(ham,{rod:[.12,.5]},'rust',false,[0,0,0],FLAT);
  for(const [x,y,z] of [[-8.9,-4.4,.75],[5.9,-7.4,.55],[7.9,7.3,.85]]){put(face,{lamp:.14},'lamp',false,[x,y,z+.35]);put(face,{box:[.30,.10,.9]},'rust',false,[x,y+.22,z-.05+.0]);}
  for(const f of [67.5,142.5,-37.5])put(face,{lamp:.09},'lamp',false,spot(8.28,f,.56));
  // ---------- the long hand (x: the way it points) ----------
  // Rough where his people bound and riveted it: at its root, in its middle, at its tip. Smooth plates between them.
  const HOLDS={long:[[1.05,2.50],[3.50,5.05],[5.85,TIP]],short:[[1.05,2.25],[2.92,END]]},T=.48;
  put(longs,{box:[6.9,.56,.34]},'plate',false,[3.1,0,0]);for(const y of [-.29,.29])put(longs,{box:[5.4,.07,.40]},'gold',false,[3.4,y,0]);put(longs,{rod:[.86,.44]},'plate',false,[0,0,0],FLAT);
  for(const x of [3.0,5.45]){put(longs,{box:[.66,.06,.39]},'gold',false,[x,0,0]);}
  put(longs,{box:[1.45,.98,T]},'rust',true,[1.775,0,0]);put(longs,{box:[1.55,1.02,T]},'rust',true,[4.275,0,0]);
  for(const x of [1.35,3.72,4.83])put(longs,{box:[.24,1.08,T+.05]},'rope',true,[x,0,0]);
  put(longs,{box:[1.20,1.26,T]},'rust',true,[6.45,0,0]);put(longs,{box:[.86,.86,T-.04]},'rust',true,[7.04,0,0],[0,0,PI/4]);
  for(const s of [-1,1])for(const x of [6.15,6.85])put(longs,{rod:[.07,.05],ghost:true},'steel',false,[x,s*.45,T/2],FLAT);
  put(longs,{box:[.62,.06,.03],ghost:true},'gold',false,[6.5,0,T/2]);
  put(longs,{box:[1.0,.34,.32]},'plate',false,[-1.2,0,0]);put(longs,{ring:[.40,.78,.38]},'gold',false,[-2.0,0,0],FLAT);
  // ---------- the short hand: a sun on one end, a moon on the other ----------
  put(shorts,{box:[2*END-1.4,.46,.26]},'plate',false,[0,0,0]);for(const y of [-.23,.23])put(shorts,{box:[2*END-2.6,.06,.32]},'gold',false,[0,y,0]);
  for(const s of [-1,1]){
    put(shorts,{box:[1.20,.82,.40]},'rust',true,[s*1.65,0,0]);put(shorts,{box:[.60,.86,.40]},'rust',true,[s*3.22,0,0]);
    for(const x of [1.35,3.12])put(shorts,{box:[.20,x>2?.94:.88,.45]},'rope',true,[s*x,0,0]);
  }
  {const x=END-.77;put(shorts,{cog:[.60,.79,.42,10],wide:[.15,.07]},'rust',true,[x,0,0],FLAT);put(shorts,{ring:[.17,.25,.03],ghost:true},'gold',false,[x,0,.215],FLAT);for(let i=0;i<10;i++)put(shorts,{box:[.13,.045,.03],ghost:true},'gold',false,[x+.38*cos(i*PI/5),.38*sin(i*PI/5),.215],[0,0,i*PI/5]);
    put(shorts,{rod:[.76,.42]},'rust',true,[-x,0,0],FLAT);for(let i=-3;i<=3;i++)put(shorts,{box:[.10-.018*abs(i),.20,.03],ghost:true},'gold',false,[-x+.22-.46*cos(i*.42),.46*sin(i*.42),.215],[0,0,-i*.42]);}
  // ---------- the weight: a rod, a board to stand on, a round iron under it ----------
  const BOARD=9.5;
  put(weight,{rod:[.08,5.0]},'plate',false,[0,-3.3,-.04],[0,0,PI/2]);put(weight,{rod:[.13,3.7]},'wood',true,[0,-7.65,0],[0,0,PI/2]);
  for(const y of [6.2,7.4,8.6])put(weight,{rod:[.155,.34]},'rope',true,[0,-y,0],[0,0,PI/2]);
  // (The board stands well out before the dial: from it one sees what hangs over it.)
  put(weight,{box:[2.20,.18,2.50]},'wood',true,[0,-BOARD-.09,1.42]);for(const s of [-1,1])put(weight,{box:[.16,.14,2.7]},'rust',true,[s*.8,-BOARD-.24,1.36]);put(weight,{box:[1.8,.24,.26]},'rust',true,[0,-BOARD-.22,.10]);
  put(weight,{rod:[.86,.50]},'rust',true,[0,-BOARD-1.02,.1],FLAT);put(weight,{rod:[.56,.56]},'plate',false,[0,-BOARD-1.02,.1],FLAT);put(weight,{ring:[.62,.68,.54]},'gold',false,[0,-BOARD-1.02,.1],FLAT);

  // ---------- the rock ----------
  // The dial lies in it; under it the case where the weight swings, open below.
  const holes=[];for(let i=0;i<9;i++){const y0=-8.2+i*16.4/9,m=y0+8.2/9,w=Math.sqrt(8.2*8.2-m*m);holes.push({x0:-w,x1:w,y0:AT[1]+y0-.15,y1:AT[1]+y0+16.4/9+.15,d:.70});}
  holes.push({x0:-5.35,x1:5.35,y0:-16,y1:AT[1]-5.6,d:1.15});
  const LOW={x:-7.3,y:4.3},HIGH={x:9.2,y:15.9};
  const room={
    ready:true,title:'HIS CLOCK',goal:'Up to the ledge on the right, by his hands',hint:'It goes on by itself. Hang on to a hand and let it take you.',
    walks:false,tires:.24,// (how much hanging costs here: some 80 s by two picks)
    ledges:[{...LOW,z:1.9,w:4.2,d:3.8,h:1.4},{...HIGH,z:1.95,w:3.8,d:3.9,h:.9}],
    wall:{x0:-13,x1:13,y1:25,holes,smooth:[{x0:-20,x1:20,y0:-30,y1:40}]},
    rests:[{x:-7.2,y:LOW.y,z:2.3,yaw:-.95,pitch:.35},{x:perch[-54][0],y:perch[-54][1],z:perch[-54][2],yaw:-.5,pitch:.05},{x:0,y:AT[1]+PIN.h/2+.11,z:AT[2]+Z+1.29,yaw:0,pitch:.1},{x:0,y:AT[1]+BEAM.y+.11,z:AT[2]+Z+1.34,yaw:-PI/2,pitch:-.35}],
    end:{x:9,y:HIGH.y,z:2,r:1.7},
    bodies:[{id:'face',forms:face},{id:'long',forms:longs},{id:'short',forms:shorts},{id:'swing',forms:weight},{id:'loose',forms:loose},{id:'hammer',forms:ham},{id:'bell',forms:bell}],
    lamps:[{x:-8.9,y:7.6,z:1.0,far:9},{x:5.9,y:4.6,z:.8,far:8},{x:0,y:11,z:2.9,far:7},{x:7.9,y:19.3,z:1.1,far:9}],
    say:['groan','tick','clack','bell','rush','chain'],
    // For the tests and the climbers.
    clock:{HOUR,TICKS,TICK,STEP,GO,SHORT,SWING,WIDE,STRIKE,WARN,SHAKE,FROM,AT,R,MARK,TIP,END,PLANE,POST,PULL,NEAR,HURRY,LEFT,DEEP,MARKS,HOLDS,BOARD,PIN,BELL,BEAM,BOLT,HANGS,perch,LOW,HIGH,long,short,swing,since,until,shake,hammer,time:M=>M.t+FROM},
    start(M){
      // sag: how far each hand gives under you (rad), and how fast; loose: how far the loose mark has turned, on: how long somebody has been on it.
      M.any={sag:0,sagV:0,dip:0,dipV:0,loose:0,looseV:0,on:0,off:9,up:0,down:false,n:floor(FROM/TICK),bell:floor((FROM-STRIKE)/HOUR),told:-1};set(M);
    },
    step(M,dt,you){
      const q=M.any,t=M.t+FROM,on=b=>{let x=0,n=0;for(const h of you.on||[])if(h.body===b){x+=h.x;n++;}return n?x/n:you.stands===b?you.x:null;},m=you.weight||1;
      // The hands give a little under your weight, as a spring does: you feel that you hang on something that is alive.
      const give=(a,v,x)=>{const to=x===null?0:-.0026*m*x;q[v]+=((to-q[a])*190-q[v]*9)*dt;q[a]+=q[v]*dt;};give('sag','sagV',on('long'));give('dip','dipV',on('short'));
      // The loose mark: it groans and trembles as you come, more and more; then it tips and hangs by its one bolt. A weight behind it draws it up again when nobody is on it.
      const l=on('loose')!==null;if(l){if(!q.on&&!q.down)M.say('groan',.7,'loose');q.on+=dt;q.off=0;}else if((q.off+=dt)>.8&&!q.down)q.on=0;
      if(!q.down){const k=min(1,q.on/HURRY);q.loose+=(.05*k*k+.008*k*sin(t*61)-q.loose)*min(1,dt*14);if(l&&floor(q.on/.65)!==floor((q.on-dt)/.65))M.say('groan',.3+.5*k,'loose');if(q.on>HURRY){q.down=true;q.up=0;M.say('clack',1,'loose');}}
      else if(q.off>LEFT){if(!q.up)M.say('chain',.4,'loose');q.up+=dt/3;q.looseV=0;q.loose+=(HANGS*(1-ease(q.up))-q.loose)*min(1,dt*6);if(q.up>1&&q.loose<.02){q.down=false;q.on=0;M.say('clack',.4,'loose');}}
      else{q.up=0;q.looseV+=(-13*sin(q.loose-HANGS)-1.5*q.looseV)*dt;q.loose+=q.looseV*dt;}
      set(M);
      // ---------- heard ----------
      const n=floor(t/TICK+1e-9);if(n!==q.n){q.n=n;M.say('clack',n%TICKS?.55:.8,'long');}
      if(n!==q.told&&t-n*TICK>TICK-DRAW){q.told=n;M.say('tick',.3,'long');}
      M.say('rush',.38*abs(sin(TAU*t/SWING))**2,'swing');
      const h=floor((t-STRIKE)/HOUR+1e-9);if(h!==q.bell){
        q.bell=h;M.say('bell',1,'bell');
        // The stroke: so near the bell (NEAR m) a light pick is shaken out, a firm one becomes a light one. Dust falls from the rim.
        const by=p=>hypot(p.x-AT[0],p.y-AT[1]-BELL.y-.6,p.z-AT[2]-BELL.z)<NEAR;M.knock(p=>!p.firm&&by(p));M.slack(p=>p.firm&&by(p));
        for(const f of [150,115,65,30,-40])M.dust([AT[0]+8*cos(f*D),AT[1]+8*sin(f*D),AT[2]+.6],14);
      }
      if(until(t)<WARN&&until(t)>.5&&q.warn!==h){q.warn=h;M.say('groan',.8,'hammer');M.say('chain',.6,'hammer');}
    },
  };
  // All of them where they are now.
  function set(M){
    const q=M.any,t=M.t+FROM,k=shake(t),z=[0,0,1],a=.010*k*sin(t*53),b=.012*k*sin(t*47+1),at=p=>({x:AT[0]+a,y:AT[1]+b,z:AT[2]+p,turn:z,a:0});
    if(k>0)M.shake(k,['face','long','short','loose']);
    M.b.face=at(0);M.b.long=Object.assign(at(PLANE.long),{a:long(t)+q.sag+.0015*k*sin(t*59)});M.b.short=Object.assign(at(PLANE.short),{a:short(t)+q.dip+.0015*k*sin(t*51)});
    M.b.swing=Object.assign(at(PLANE.swing),{a:swing(t)});
    M.b.loose=at(0);M.b.loose.x+=lx+BOLT[0];M.b.loose.y+=ly+BOLT[1];M.b.loose.a=q.loose;
    M.b.hammer=at(BELL.z);M.b.hammer.x-=1.5;M.b.hammer.y+=BEAM.y-.32;M.b.hammer.a=hammer(t);
    // The rope sways a little, more after the stroke.
    M.rope.pull=[0,1,2,3,4,5,6].map(i=>{const u=i/6,e=u*u*(.03+.10*exp(-since(t)/5));return [AT[0]+PULL.x+e*sin(t*1.75),AT[1]+PULL.y1-(PULL.y1-PULL.y0)*u,AT[2]+PULL.z+e*.7*cos(t*1.75+.6)];});
    // (The bell swings a little after the stroke.)
    const s=since(t);M.b.bell=at(BELL.z);M.b.bell.y+=BEAM.y-.30;M.b.bell.a=.07*exp(-s/4)*sin(s*TAU/1.9);
  }
  return room;
})();
