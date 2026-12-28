'use strict';
// AUTOPLAY (key P): the climber climbs by itself, by the player's own means, until you press a key of yours.
// autoClimb: the climber, pure (Node-tested), stepped once before each step of the game: it turns the view at a human pace, presses and lets go of the two buttons,
// holds W A S D, taps Space. It knows no level: what there is to climb it is told by a guide (giant-auto.js), as the player can know it:
//   goal(p, k): the next rest on the way up {x, y, z: where you stand on it, w: half as wide, top}, or null; k: 1, 2: another way, where the first was tried in vain; at(p): the rest you stand on, or null; done(p): you are at the end;
//   left(): s that the rock will still keep still, by what warns and by its rhythm (0: it moves; none: Infinity); stand(): how long it keeps still, as a rule (s);
//   coming(): what is about to move, once it can be told, or moves: {name, wait: s, less than 0: it is on, pull: the way you will be pulled [x,y,z]} or null;
//   now(): (it may be left out) what moves just now, until it is still again: {name, pull} or null;
//   wall(p): the way out of the nearest rock {x, z}; near(q): how bad a hold at q is, for what is beside it (m), or 0;
//   task(): only where something is to be practised, else null: {do: 'hang', picks, high, y: from where (m), from: where to begin {x,z}} | 'light' | 'jump' (with: the move, hang) | 'stand' (hold) | 'rest' (goal),
//   loose: let yourself fall; ok: it is done}; next(): on to the next one;
//   own(): (it may be left out) what it does here that is no climbing (journey-auto.js), stuck(): (too) why it cannot get on, in one line, or ''.
// Two more bots live in the same body, with a life of their own: auto-bots.js (o.bot). autoWhy: why it came off the wall, and how often it fell: by what is to be seen.
// autoPlay: P, 1x 2x 4x, which bot, taking over, looking around: pure as well; autoSign: the words on the screen; autoSound: fewer sounds at 2x and 4x.
const autoRules={
  // How the view turns: SWIFT to a hold, CALM to look at something (1/s), GIVE: how softly it starts (s), MOST: never faster (rad/s: 344 degrees).
  SWIFT:15,CALM:6.2,GIVE:.04,MOST:6,
  // GRIP: s one new grip takes, all in all; GO: he must still stand so long for each metre to the next rest as you leave one (s), and EASY more; PART of his whole stand is enough. FULL: energy enough to go on.
  GRIP:1,GO:.7,EASY:1,PART:.76,FULL:97,
  // NEAR: how much it minds what is beside a hold (less than 0: it goes there), THORNS: it does not know spikes.
  NEAR:1,THORNS:false,
  // PAUSE: s it hangs there and looks after each grip, besides a breath.
  PAUSE:0,
  // On: the speeds; BACK: s without the mouse until the view goes back to the climber's own, HOME: how fast (1/s).
  SPEEDS:[1,2,4],BACK:2,HOME:3.4};

function autoClimb(o){
  // o: {p, climb, guide, keys: the keys held (a Set), press(i), lift(i): the buttons, key(code): a tap, turn(yaw, pitch): the view by so much, seed, bot: another one of autoBots: {rules, life(body)}}
  const {p,climb:c,guide:g,keys}=o,A={...autoRules,...(o.bot&&o.bot.rules)},R=climbRules,s=c.state,{sin,cos,atan2,hypot,abs,min,max,PI,exp,sign}=Math,WALK=['KeyW','KeyA','KeyS','KeyD','ControlLeft'];
  let seed=(o.seed||1)*7919+13;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R1=(a,b)=>a+(b-a)*rnd();
  const wrap=a=>a-2*PI*Math.round(a/(2*PI)),C={say:'',over:false,grips:0,misses:0,t:0,dt:1/120};
  let dt=1/120,clock=0,held=new Set(),pressed=[false,false];

  // ---------- the view ----------
  // to: where it goes, asked anew each step: [yaw, pitch]; vy, vp: how fast it turns, ay, ap: and starts to; off: how far off it still is (rad). (A body that breathes: while it only looks, it drifts a little.)
  let to=null,pace=A.CALM,vy=0,vp=0,ay=0,ap=0,off=0;
  const eye=()=>p.y+(p.eye||R.EYE),at=q=>{const x=q.x-p.x,z=q.z-p.z;return [atan2(-x,-z),atan2(q.y-eye(),hypot(x,z))];};
  const look=(f,quick=false)=>{to=typeof f==='function'?f:()=>at(f);pace=quick?A.SWIFT:A.CALM;};
  const out=()=>{const h=s.hands.find(h=>h.st==='stuck');return s.n||h&&h.n||g.wall(p);},face=()=>{const n=out();return atan2(n.x,n.z);};
  // Toward the rock, a little to the side and up.
  const ahead=(side=0,pitch=.3,quick=false)=>look(()=>[face()+side,pitch],quick);
  function turn(){
    if(!to)return;const [a,b]=to(),t=clock*.9,k=pace===A.SWIFT?0:1,ey=wrap(a-p.yaw)+k*(.012*sin(t)+.008*sin(t*2.3+1)),ep=max(-1.4,min(1.45,b))-p.pitch+k*(.009*sin(t*1.7+2)+.006*sin(t*2.9));
    off=hypot(ey*cos(p.pitch),ep);const q=1-exp(-dt/A.GIVE);ay+=(pace*pace*ey-2*pace*vy-ay)*q;ap+=(pace*pace*ep-2*pace*vp-ap)*q;vy+=ay*dt;vp+=ap*dt;
    const v=hypot(vy,vp)/A.MOST;if(v>1){vy/=v;vp/=v;}o.turn(vy*dt,vp*dt);
  }

  // ---------- the keys ----------
  const still=()=>{held=new Set();};
  // On foot, or in the air, toward (x,z): the keys of the eight ways nearest to it, by where it looks. (One that is down stays down a little longer.)
  function walk(x,z){
    const l=hypot(x,z)||1,f=(-x*sin(p.yaw)-z*cos(p.yaw))/l,r=(x*cos(p.yaw)-z*sin(p.yaw))/l,k=new Set();
    for(const [n,v] of [['KeyW',f],['KeyS',-f],['KeyD',r],['KeyA',-r]])if(v>(held.has(n)?.3:.42))k.add(n);held=k;
  }
  // On the wall: up or down, and to the right or the left as you face it.
  let hand=1,idle=0,last=0;
  function climb(up,side){const n=out(),d=cos(p.yaw)*n.z+sin(p.yaw)*n.x;if(abs(d)>.2)hand=sign(d);const k=new Set();if(up)k.add(up>0?'KeyW':'KeyS');if(side)k.add(side*hand>0?'KeyD':'KeyA');held=k;}
  function*wait(t,f){for(let i=0;i<t;i+=dt){if(f&&f())return true;yield;}return false;}

  // ---------- where you are ----------
  const stands=()=>!!p.ground&&(s.mode==='free'||s.footed),hangs=()=>s.mode==='hang'&&!s.footed,firm=()=>s.hands.filter(h=>h.st==='stuck'&&h.deep).length,busy=()=>s.mode==='mantle'||s.mode==='save'||s.mode==='scrape';
  // The hand that goes next: the free one, else the lighter one, or the one that is further from where it goes (q).
  const next=q=>{const [a,b]=s.hands,l=a.st==='stuck',r=b.st==='stuck',far=h=>q?hypot(h.at.x-q.x,h.at.y-q.y,h.at.z-q.z):-h.at.y;return l&&r?(a.deep!==b.deep?+a.deep:far(a)>far(b)?0:1):l?1:r?0:+(rnd()<.5);};
  // How far a place is to the right of the body, along the wall.
  const beside=q=>{const n=out();return (q.x-p.x)*n.z-(q.z-p.z)*n.x;};

  // The best firm hold in view on the way to q, a row of glances a step. i: the hand it is for; by: as it will be seen from there, so far on (m), as the eyes go ahead of the body.
  function*find(q,i,by=[0,0,0]){
    const n=out(),base=face(),X=p.x+by[0],Y=p.y+by[1],Z=p.z+by[2],far=beside(q),other=s.hands[1-i],y0=other.st==='stuck'?other.at.y:p.y+1,mine=(i?.24:-.24)+max(-.6,min(.6,far*.5));let b=null;
    for(let row=0;row<15;row++){
      const pt=-.1+row*.1+R1(-.03,.03),was=[p.x,p.y,p.z,p.yaw,p.pitch];p.x=X;p.y=Y;p.z=Z;
      for(let k=-1.1;k<=1.1;k+=.14){
        p.yaw=base+k+R1(-.03,.03);p.pitch=pt;const a=c.aim();if(!a.ok||a.act!=='stick'||a.dist>1.42||!A.THORNS&&/^spike/.test(a.kind))continue;
        const P=a.point,x=(P.x-p.x)*n.z-(P.z-p.z)*n.x,side=abs(x-far),up=P.y-(q.y-.25+.3*min(3,idle));if(!q.no&&P.y>q.y-.15&&side<q.w*1.1&&idle<2)continue;
        const v=-hypot(max(0,side-q.w*.4),up>0?up*1.6:up)-.45*abs(x-mine)-(a.lean?.2:0)-1.2*A.NEAR*(g.near?g.near(P):0)-(P.y<y0+.1?.3:0)+rnd()*(.1+.3*min(3,idle));
        if(!b||v>b.v)b={v,x:P.x,y:P.y,z:P.z};
      }
      [p.x,p.y,p.z,p.yaw,p.pitch]=was;yield;
    }
    return b;
  }
  // A ledge in reach, the one it wants: up onto it.
  const reach=q=>!!s.ledge&&s.ledge.y>q.y-.5&&!q.no&&!(q.only&&s.ledge.y>q.y+.8);
  function*mount(){C.say='up';const l={...s.ledge};look({x:l.x,y:l.y+.1,z:l.z});still();yield*wait(R1(.14,.24));if(s.ledge&&c.ledge())o.key('Space');yield*wait(.12);ahead(0,.05);yield*wait(.3,()=>s.mode!=='mantle');}

  function press(i){pressed[i]=true;o.press(i);}
  function lift(i){if(pressed[i]){pressed[i]=false;o.lift(i);}}
  // Up by pick a until the arm is bent, under it, or a little past it on the way to q (it swings on for a moment after the key). -> how far that still is [x,y,z].
  let slip=false;
  function pull(a,q,straight=false){
    const n=out(),to=beside(a.at),over=to+max(-.5,min(.5,beside(q)-to))-(s.v.x*n.z-s.v.z*n.x)*.15,up=a.at.y-eye();slip=!straight&&abs(over)>(slip?.08:.3);
    climb(up>-R.PARK+.06&&(q.no||p.y<q.y-.2)?1:up<-R.PARK-.05?-1:0,slip?over:0);return [n.z*over*.9,max(0,up+R.PARK-.08),-n.x*over*.9];
  }
  // Takes pick i out, if it is in, and raises it; comes up by the other one, finds a hold on the way to q, looks at it and strikes. True: it is in.
  function*grip(i,q,pitch=.75){
    const h=s.hands[i],a=s.hands[1-i],on=()=>a.st==='stuck'&&s.mode==='hang';let spot=null,scan=null,late=0,tries=0,calm=0,y=p.y,aside=0,way=rnd()<.5?1:-1;
    C.say='grip';C.grips++;if(!on()&&!stands())return false;
    ahead((i?-.1:.1)+max(-.5,min(.5,-beside(q)*.25)),pitch);press(i);
    for(let t=0;t<3.2;t+=dt){
      // (New hands: it has been put somewhere else.)
      yield;if(s.hands[i]!==h){lift(i);return false;}if(h.st==='stuck'||h.st==='free'&&!h.want||!on()&&!stands()){lift(i);break;}
      if(reach(q)){yield*mount();lift(i);return true;}
      let by=null;if(on())by=pull(a,q,!!spot);else still();
      calm=t>.1&&hypot(p.y-y,s.v.x,s.v.z)<.5&&abs(p.y-y)<.5*dt?calm+dt:0;y=p.y;
      if(!spot){
        if(!scan&&aside<=0&&(!tries&&by&&t>.05||calm>.03||t>.75))scan=find(q,i,tries?undefined:by||undefined);
        if(scan){const r=scan.next();if(r.done){scan=null;if(r.value){spot=r.value;late=0;look(spot,true);}else{tries++;aside=.3;way=-way;calm=0;}}}
        // (Nothing in reach there: a little aside, and again.)
        if(aside>0){aside-=dt;if(on()&&!s.footed)climb(0,way);}if(tries>4&&h.charged)break;continue;
      }
      late+=dt;const now=g.left()<.3;if(!h.charged||off>(now?.5:.065))continue;
      const m=c.aim(),d=m.ok?hypot(m.point.x-spot.x,m.point.y-spot.y,m.point.z-spot.z):9;
      if(m.act==='stick'&&(d<.2||now)&&m.dist<R.REACH-.04&&(A.THORNS||!/^spike/.test(m.kind)))break;
      if(late>.5){spot=null;tries++;}
    }
    still();yield*wait(R1(0,.05));lift(i);yield*wait(.12,()=>h.st!=='wind');
    const ok=h.st==='stuck'&&h.deep;if(!ok){C.misses++;return false;}
    // Both in: a breath, on the way up, the eyes ahead.
    if(on()&&g.left()>2.4){ahead(R1(-.15,.15),R1(.5,.8));for(let t=R1(.04,.26)+(A.PAUSE&&A.PAUSE*rnd());t>0&&on()&&!reach(q);t-=dt){pull(h,q);yield;}}
    return true;
  }
  // A pick out, and nothing more.
  function*loose(i){press(i);yield*wait(.05);lift(i);yield*wait(.05);}

  // ---------- on your feet ----------
  // To the wall, so near that a pick reaches it.
  function*close(){
    look(()=>{const n=g.wall(p);return [atan2(n.x,n.z),.25];});yield*wait(.5,()=>off<.25);
    for(let t=0;t<1.6&&stands()&&!s.footed;t+=dt){const a=c.aim(),n=g.wall(p);if(off<.3&&a.ok&&a.dist<1.2)break;walk(-n.x,-n.z);yield;}still();
  }
  function*step(x,z,near=.2,t=1.2){for(let i=0;i<t&&stands()&&!s.footed&&hypot(x-p.x,z-p.z)>near;i+=dt){walk(x-p.x,z-p.z);yield;}still();}
  // A firm pick in the wall, standing: he cannot throw you off.
  function*hold(){
    C.say='hold';const r=g.at(p);if(r&&hypot(r.x-p.x,r.z-p.z)>.25)yield*step(r.x,r.z);yield*close();
    for(let k=0;k<4&&stands()&&!firm();k++){
      const i=c.stuck?next():k%2,h=s.hands[i];ahead(i?-.3:.3,.26+.12*k,true);press(i);
      for(let t=0;t<1.6;t+=dt){yield;if(s.hands[i]!==h||h.st!=='wind'&&!h.want)break;const a=c.aim();if(h.charged&&off<.08&&(a.act==='stick'||t>1.2))break;}
      lift(i);yield*wait(.12,()=>h.st!=='wind');
    }
  }
  // Resting: holding on, breathing, a look at the hands, out over the land, up the way, back in time.
  function*rest(ready){
    // (To the side of the arm that holds.)
    const free=()=>s.hands[0].st==='stuck'?-R1(.2,.4):R1(.2,.4);C.say='rest';let t=0,at=R1(.5,1),k=0,near=false,both=false;ahead(free(),.12);
    while(!ready()&&firm()&&s.mode==='hang'){
      yield;t+=dt;const w=g.coming();
      // (The pick has drawn it off the ledge: down again, or the other one in as well.)
      if(!s.footed){climb(-1,0);if(t>1.2&&!both&&!w&&c.stuck<2){both=true;yield*grip(next(),{x:p.x,y:p.y+9,z:p.z,w:1,no:true},.5);}continue;}else if(held.size)still();
      if(w){if(t>=at){ahead(free(),R1(.05,.2));at=t+R1(.9,1.6);}else if(!near){at=t;near=true;}continue;}near=false;
      if(t<at)continue;const time=g.left()-1.2,q=towards();k++;
      if(k%2&&time>1.8){const a=R1(1.5,2.3)*(rnd()<.5?-1:1),b=R1(-.25,-.05);look(()=>[face()+a,b]);at=t+R1(1.3,2);}
      else if(k%2===0&&q){look({x:q.x,y:q.y+.6,z:q.z});at=t+R1(.9,1.5);}
      else{ahead(free(),R1(.1,.5));at=t+R1(.8,1.5);}
    }
  }
  // ---------- on the wall, as he moves ----------
  // With both picks in it waits; dragged along it pushes against it, a moment later.
  function*brace(until,push=true){
    C.say='brace';let t=0,on=0;const mid=()=>{const [a,b]=s.hands.map(h=>h.st==='stuck'?h.at:null),u=a||b||p,v=b||a||p;return {x:(u.x+v.x)/2,y:max(u.y,v.y)+.1,z:(u.z+v.z)/2};};look(()=>at(mid()));still();
    while(!until()&&hangs()){
      yield;t+=dt;const w=g.coming(),n=out();
      if(push&&w&&w.wait<0&&s.carry&&s.carry.drags){on+=dt;if(on>.12){const x=w.pull[0]*n.z-w.pull[2]*n.x,y=w.pull[1];climb(abs(y)>.5?-y:0,abs(x)>.5?-x:0);}}else{on=0;still();}
      if(!w&&t>.8){const q=towards();if(q)look({x:q.x,y:q.y+.3,z:q.z});t=-R1(.6,1.4);}
      if(t>-.05&&t<0)look(()=>at(mid()));
    }
    still();
  }
  // Off the wall: face it, toward it, and a quick click: caught.
  function*fly(){
    C.say='catch';let i=+(rnd()<.5);yield*wait(R1(.05,.1));look(()=>{const n=g.wall(p);return [atan2(n.x,n.z),.08];},true);
    while(!p.ground&&s.mode==='free'){
      const n=g.wall(p),w=g.coming();walk(-n.x,-n.z);yield;const h=s.hands[i];
      // (As long as he tears at it a light grip does not hold.)
      if(h.st!=='free'||h.cool>0||w&&w.wait<0&&w.wait>-.34)continue;
      const a=c.aim();if(off<.7&&a.ok&&a.dist<R.REACH-.05){press(i);yield*wait(.04);lift(i);yield*wait(.14,()=>s.mode!=='free');i^=1;}
    }
    still();
  }

  // ---------- one thing after the other ----------
  // best: how near it has come to q; idle: so many grips since: then it tries other holds, higher ones, and the other hand.
  // going: it has left the rest, for aim. sets: how often it set off from each: twice in vain: then by another way.
  let best=1e9,goal=null,going=false,aim=null;const sets={},from=()=>{const r=g.at(p);return r?r.i:'start';};
  const towards=()=>{if(!aim||!going||p.y>aim.y-.3)aim=g.goal(p,going||!stands()?0:(sets[from()]||0)>>1);return aim;};
  // The next bit of the way up to q.
  function*way(q,ready){
    if(stands()){
      if(!(going?g.left()>A.GRIP+.6:ready())){going=false;if(!firm())yield*hold();yield*rest(ready);return;}
      if(!going){going=true;const k=from();sets[k]=((sets[k]||0)+1)%6;}
      if(!c.stuck){
        const x=beside(q),r=g.at(p),brink=()=>!!r&&hypot(r.x-p.x,r.z-p.z)>.3;if(abs(x)>max(1.6,q.w*1.2)&&!brink()){const n=g.wall(p);C.say='walk';look(()=>[atan2(n.x,n.z)-sign(x)*1.2,.05]);for(let t=0;t<.5&&stands()&&!brink();t+=dt){const m=g.wall(p);walk(m.z*sign(x)-m.x*.1,-m.x*sign(x)-m.z*.1);yield;}still();return;}
        yield*close();
      }
    }else if(!hangs()){yield;return;}
    else{
      if(reach(q)){going=false;yield*mount();return;}
      if(firm()===2&&g.left()<A.GRIP){yield*brace(()=>g.left()>=A.GRIP+R1(-.1,.4));return;}
    }
    if(goal!==q||stands()){goal=q;best=1e9;idle=0;}
    const ok=yield*grip(last=c.stuck===2&&idle>1&&idle%2===0?1-last:next(q),q);if(s.mode==='mantle'||s.mode==='free'){going=false;return;}
    const d=abs(beside(q))*.8+abs(q.y-1.2-p.y);if(d<best-.12){best=d;idle=0;}else idle++;
    // Nothing to be had there: a little to the side, down, and again.
    if(idle>2&&(!ok||idle>7)&&hangs()){climb(...[[0,1],[0,-1],[-1,0]][(idle+(rnd()*3|0))%3]);yield*wait(.35);still();}
  }
  const ready=()=>{if(s.stam<A.FULL)return false;const q=towards(),t=g.left();return t>min(A.PART*g.stand(),q?A.EASY+A.GO*hypot(q.x-p.x,q.y-p.y,q.z-p.z):0);};
  function*practise(T){
    const other=()=>g.task()!==T||T.ok;
    if(T.do==='rest'){const q=T.goal;if(stands()&&abs(p.y-q.y)<.5&&hypot(q.x-p.x,q.z-p.z)<1.6){if(!firm())yield*hold();yield*rest(other);}else yield*way(q,ready);return;}
    if(T.do==='stand'){
      // (Thrown off and caught: he may want to see that first; then up again.)
      if(!stands()){if(!hangs()){yield;return;}C.say='wait';if(!firm())yield*grip(next(),{...T.goal,y:p.y+4});if(!(yield*wait(2.8,other)))yield*way(T.goal,ready);return;}
      if(T.hold){if(!firm())yield*hold();yield*rest(other);}
      else{for(const i of [0,1])if(s.hands[i].st==='stuck')yield*loose(i);C.say='stand';ahead(R1(-.5,.5),.2);yield*wait(.6,()=>other()||!stands());}
      return;
    }
    const soon=(name,t)=>{const w=g.coming();return !!w&&(!name||w.name===name)&&w.wait<t&&w.wait>-.05;};
    if(T.do==='light'){if(!stands()){yield;return;}yield*close();ahead(0,.45);yield*wait(9,()=>soon('',.75));o.key('Space');yield*wait(R1(.17,.22));press(1);yield*wait(.05);lift(1);yield*wait(1.6,()=>stands());return;}
    if(T.do==='jump'&&!T.hang){if(!stands()&&!(T.up&&hangs())){yield;return;}for(const i of [0,1])if(s.hands[i].st==='stuck')yield*loose(i);C.say='wait';ahead(0,.3);if(yield*wait(6,()=>soon(T.with,.045))){o.key('Space');look(()=>[face(),T.with==='down'?-.35:.1]);yield*wait(.5);/* (up: past the iron: fly takes it from here) */if(!T.up)for(let t=0;t<4&&!p.ground;t+=dt){const n=g.wall(p);if(T.with==='down')walk(-n.x,-n.z);yield;}still();}return;}
    // To hang, so high, by so many picks.
    const n=T.picks,high=()=>p.y-T.y;
    if(stands()&&!c.stuck){if(T.from&&hypot(T.from.x-p.x,T.from.z-p.z)>.3)yield*step(T.from.x,T.from.z,.15);yield*close();}
    if(!stands()&&!hangs()){yield;return;}
    if(!hangs()||high()<T.high||firm()<n){
      if(firm()===2&&hangs()&&g.left()<A.GRIP&&n===2){yield*brace(()=>g.left()>=A.GRIP,false);return;}
      yield*grip(next(),{x:p.x,y:p.y+5,z:p.z,w:3,no:true});return;
    }
    if(c.stuck>n){yield*loose(next());return;}
    C.say='wait';if(T.do==='jump'){if(yield*wait(6,()=>soon(T.with,.045)||!hangs()))if(hangs())o.key('Space');yield*wait(.3);return;}
    yield*brace(()=>other()||high()<T.high-.15&&!g.coming()&&!autoMoves(g)||c.stuck!==n,false);// (he drags it down: it waits until that is over)
  }
  function*live(){
    for(let was=-1;;){
      if(clock===was)yield;was=clock;// (never twice in one step)
      if(g.done(p)){C.say='top';still();ahead(PI*.8,-.12);yield*wait(1.2);C.over=true;return;}
      const T=g.task();
      if(T&&T.ok){C.say='done';still();ahead(0,.2);yield*wait(R1(1.5,1.9),()=>!hangs()&&!stands());if(g.task()&&g.task().ok){g.next();yield*wait(.7);}continue;}
      if(busy()){still();yield;continue;}
      if(!p.ground&&s.mode==='free'){going=false;if(T&&T.loose){still();yield;}else yield*fly();continue;}
      if(T){aim=null;yield*practise(T);aim=null;continue;}
      const q=towards();if(!q){yield;continue;}
      yield*way(q,ready);
    }
  }
  // What the other bots are made of: the same view, hands and feet.
  const kit={p,c,g,s,A,R,C,rnd,R1,key:o.key,look,ahead,out,face,wait,still,walk,climb,stands,hangs,firm,busy,next,beside,reach,mount,press,lift,grip,loose,close,step,hold,rest,brace,fly,towards,way,ready,practise,live,holds:l=>{held=new Set(l);},get off(){return off;},get held(){return held;}};
  // (JOURNEY: g.own(): what is no climbing at this place, or null: a door, a ring of wind, a gap only his move gets one over: a generator of the same view, hands and feet, for whichever bot plays. After it all begins anew: it is somewhere else.)
  const begin=()=>o.bot&&o.bot.life?o.bot.life(kit):live();let life=begin(),own=null;
  // Before the game's own step.
  function advance(t){
    dt=C.dt=t;C.t=clock+=t;if(C.over)return;if(g.own&&!own){const f=g.own(p);if(f){lift(0);lift(1);still();own=f(kit);}}if(!own)life.next();else if(own.next().done){own=null;aim=goal=null;going=false;still();life=begin();}turn();for(const k of WALK)if(held.has(k))keys.add(k);else keys.delete(k);
  }
  // Hands off: no key, no button of its own is down any more; a pick that is raised only sinks again, one that strikes strikes.
  function stop(){
    C.over=true;for(const k of WALK)keys.delete(k);held=new Set();
    for(const [i,h] of s.hands.entries()){if(pressed[i]&&(h.down||h.want)){if(h.st==='wind')R.rest(h,0);h.down=h.want=false;}pressed[i]=false;}
  }
  return Object.assign(C,{step:advance,stop});
}

// ---------- why it came off (pure) ----------
// Only by what is to be seen, before and after each step of the game: so it is true of every bot, and of every level with a guide. before(), after(): round each step of the climber; key(code): what it taps.
// falls: how often it fell (LOW m or more); why: the last reason, n: how many so far.
const autoMoves=g=>{if(g.now)return g.now();const w=g.coming();return w&&w.wait<=.02?w:null;};
function autoWhy({p,climb:c,guide:g}){
  const s=c.state,{abs,hypot,max}=Math,LOW=1.2,W={falls:0,why:'',n:0};
  const snap=()=>({at:s.mode!=='free'&&!s.footed?'wall':p.ground||s.footed?'feet':'air',firm:s.hands.filter(h=>h.st==='stuck'&&h.deep).length,light:s.hands.filter(h=>h.st==='stuck'&&!h.deep).length,winds:s.hands.some(h=>h.st==='wind'),
    mode:s.mode,stam:s.stam,stabs:s.stabs,breaks:s.breaks,tile:s.hands.some(h=>h.st==='stuck'&&h.tile>=0),hits:s.attacks,launches:s.launches,hops:s.hops,x:p.x,y:p.y,z:p.z});
  // was: after its own last step; top: how high it last had hold; own: what it did itself to be in the air, told only if it falls; said: told, once each time it is in the air.
  let was=null,top=p.y,own='',said=false,fell=false,t=0,jumped=-9,hit=-9,against=-9,held=0;
  let told=-9;const tell=why=>{if(said||!why||why===W.why&&t-told<1)return;said=true;told=t;W.why=why;W.n++;};
  // He moves: up: you are drawn up (-1..1), off: off the wall; else null.
  function moves(){const w=autoMoves(g);if(!w)return null;const h=s.n||g.wall(p),l=hypot(h.x,h.z)||1;return {up:w.pull[1],off:(w.pull[0]*h.x+w.pull[2]*h.z)/l};}
  // The game has taken it off the wall, or off its feet.
  function torn(a,m){return a.mode==='scrape'||a.stam<=.5?'Out of energy':!m?'Slid off the edge':!a.firm?'Light grip: torn out':a.firm===1?m.off>.4?'One pick: torn out':'One pick: dragged off':m.off>.4?'Out of energy':'Dragged over the edge';}
  function thrown(a,m){return a.light||a.at==='wall'?'Light grip: torn out':t-hit<1.6?'Quick click: no hold':a.winds?'Too late: thrown off':m&&m.up>.5?'No hold: lifted off':'No hold: thrown off';}
  return Object.assign(W,{
    key(k){if(k!=='Space')return;jumped=t;if(p.ground&&p.load&&p.load.jump<.6&&t-against>3){against=t;said=false;tell('Jumped against him');}},
    before(dt){
      t+=dt;const q=snap(),a=was;was=q;if(!a)return;const m=moves();
      // (Put somewhere else: all begins anew.)
      if(hypot(q.x-a.x,q.y-a.y,q.z-a.z)>1.5){top=q.y;own=q.at==='air'&&m?thrown(q,m):'';said=fell=false;held=0;return;}
      if(q.hits>a.hits)hit=t;
      if(q.stabs>a.stabs){said=false;tell('Spikes');}
      else if(q.mode==='scrape'&&a.mode!=='scrape')tell('Out of energy');
      else if(q.at==='air'&&a.at==='wall')tell(q.breaks>a.breaks?'The stone broke':a.tile?'Spikes':torn(a,m));
      else if(q.at==='air'&&a.at==='feet'){if(p.vy>2&&t-jumped>.2)tell(thrown(a,m));else if(!own)own=p.vy>2?'Jumped: nothing to hold':'Walked off the edge';}
      else if(q.at==='air'&&m&&m.up<.5&&hypot(p.vx,p.vz)>7)tell('No hold: carried off');
      if(q.at==='air'){held=0;if(!fell&&top-q.y>LOW&&p.vy<0){fell=true;W.falls++;tell(own||'Fell');}}
      else if((held+=dt)>.25){if(q.mode!=='scrape')said=false;own='';fell=false;top=q.y;}
      if(q.mode==='scrape'&&!fell&&top-q.y>LOW){fell=true;W.falls++;}
    },
    after(){
      const a=was,q=was=snap();if(!a||q.at!=='air'||a.at==='air')return;
      own=q.hops>a.hops&&a.stam<climbRules.JUMP_ONE?'Too tired to jump':q.launches>a.launches||q.hops>a.hops?'Jumped: nothing to hold':'Let go with both';top=q.y;held=0;
    },
    anew(){was=null;top=p.y;own='';said=fell=false;held=0;}});
}

// ---------- P, the speeds, which bot, taking over, looking around (pure) ----------
// o: {p, climb, guide, keys, press(i), lift(i), key(code): a tap, as yours, sway(dx, dy): the arms follow the turning view, begin(): before it starts, told(why): 'you' or 'top': it is yours again,
// tidy(): nothing in its hands any more but the picks (after a bot that takes other things), bots: autoBots, if not all}.
function autoPlay(o){
  const A=autoRules,{p}=o,{exp,max,min,PI}=Math,wrap=a=>a-2*PI*Math.round(a/(2*PI)),PIXEL=.00215,LOW=-1.54,HIGH=1.54;
  // What gives it back to you: all that moves you, all you do. (P, Tab, Esc, M and what is not of the game do not.)
  const YOURS=new Set(['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','ControlLeft','KeyC','KeyQ','KeyE','KeyF','KeyG','KeyR','KeyT','KeyB','KeyX','KeyK','Digit1','Digit2','Digit3','Minus','NumpadSubtract','BracketLeft','BracketRight']);
  // yaw, pitch: so far the picture is turned away from its aim. eyes: where you look, while the mouse moves; idle: s it has not; vy, vp: on the way back.
  // bot: which one of bots plays; whys: for each: autoWhy; since: how many reasons it had when it began.
  const BOTS=o.bots||(typeof autoBots!=='undefined'?autoBots:[{id:'well',name:'PLAYS WELL'}]),S={on:false,speed:1,yaw:0,pitch:0,climber:null,runs:0,bots:BOTS,bot:0,whys:[],since:0,get why(){return S.on?S.whys[S.bot]:null;},get stuck(){return S.on&&o.guide.stuck?o.guide.stuck():'';}};let eyes=null,idle=0,vy=0,vp=0,nudge=0;
  function start(){
    Object.assign(S,{on:true,speed:1,yaw:0,pitch:0,whys:BOTS.map(()=>autoWhy(o))});eyes=null;vy=vp=nudge=0;enter(0);
  }
  // Bot i, from where you are.
  function enter(i){
    const bot=BOTS[S.bot=i],why=S.whys[i];if(o.begin)o.begin();o.keys.clear();why.anew();S.since=why.n;
    S.climber=autoClimb({p,climb:o.climb,guide:o.guide,keys:o.keys,press:o.press,lift:o.lift,key(k){why.key(k);o.key(k);},bot,seed:o.seed||++S.runs,turn(y,q){p.yaw+=y;p.pitch=max(LOW,min(HIGH,p.pitch+q));if(!eyes&&o.sway)o.sway(-y/PIXEL,-q/PIXEL);}});
  }
  function leave(){S.climber.stop();if(BOTS[S.bot].things&&o.tidy)o.tidy();}
  // (The view stays as you see it: that is now your aim.)
  function stop(why){
    if(!S.on)return;leave();p.yaw+=S.yaw;p.pitch=max(LOW,min(HIGH,p.pitch+S.pitch));Object.assign(S,{on:false,speed:1,yaw:0,pitch:0});eyes=null;if(o.told)o.told(why);
  }
  return Object.assign(S,{start,stop,
    // A key goes down. True: it was for this alone; else it is yours, and counts.
    press(code){
      if(code==='KeyP'){if(S.on)S.speed=A.SPEEDS[(A.SPEEDS.indexOf(S.speed)+1)%A.SPEEDS.length];else start();return true;}
      // The bot before, the next one: that is not taking over.
      if(S.on&&BOTS.length>1&&(code==='ArrowLeft'||code==='ArrowRight')){leave();enter((S.bot+(code==='ArrowLeft'?BOTS.length-1:1))%BOTS.length);return true;}
      if(YOURS.has(code))stop('you');return false;
    },
    button(){stop('you');},
    // The mouse: true: it only looks around. (A knock at the table does nothing.)
    look(dx,dy){
      if(!S.on)return false;if(!eyes&&(nudge+=Math.abs(dx)+Math.abs(dy))<6)return true;
      if(!eyes)eyes=[p.yaw+S.yaw,p.pitch+S.pitch];eyes[0]-=dx*PIXEL;eyes[1]=max(LOW,min(HIGH,eyes[1]-dy*PIXEL));idle=0;return true;
    },
    step(dt){if(!S.on)return;const w=S.whys[S.bot];w.before(dt);S.climber.step(dt);w.after();if(S.climber.over)stop('top');},
    // Once a picture, in the time of your clock.
    frame(dt){
      if(!S.on)return;nudge=max(0,nudge-dt*20);
      if(eyes){S.yaw=wrap(eyes[0]-p.yaw);S.pitch=eyes[1]-p.pitch;vy=vp=0;if((idle+=dt)>A.BACK)eyes=null;return;}
      const w=A.HOME,e=exp(-w*dt),a=vy+w*S.yaw,b=vp+w*S.pitch;S.yaw=(S.yaw+a*dt)*e;vy=(vy-w*a*dt)*e;S.pitch=(S.pitch+b*dt)*e;vp=(vp-w*b*dt)*e;
      if(Math.abs(S.yaw)+Math.abs(S.pitch)+Math.abs(vy)+Math.abs(vp)<1e-4)S.yaw=S.pitch=vy=vp=0;
    }});
}

// ---------- what is heard of it (browser only) ----------
// Each sound keeps its pitch and its length; at 2x and 4x there are fewer, and all is a little softer. now(): the speed. The loops (wind, scraping) go on.
function autoSound(now){
  const LESS=['climbTick','climbOut','climbLaunch','pickWhiff','pickCreak','ropeBump','ropeMantle','foot','click','cardNote'],SOME=['climbCrack','climbCrumble','climbBounce','pickSlip','spikes'],HE=['lift','drop','sweep','tear','land'],then={};
  const may=(key,gap)=>{const t=performance.now();if(t-(then[key]??-1e9)<gap)return false;then[key]=t;return true;};
  const wrap=(k,f)=>{const was=audio[k];if(typeof was==='function')audio[k]=(...a)=>now()===1||f(now(),...a)?was(...a):undefined;};
  const say=(v=now())=>{if(audio.soften)audio.soften(v===1?1:v===2?.85:.7);};
  for(const k of LESS)wrap(k,v=>v<4&&may(k,240));for(const k of SOME)wrap(k,v=>may(k,v<4?90:170));wrap('giant',(v,what)=>v<4?may(what,300):HE.includes(what)&&may('giant',240));
  return say;
}

// ---------- the words on the screen (browser only) ----------
// draw(): once a picture. say(text, s): a line in its place. While it plays: which bot, how often it fell; P; and as it comes off, why, for WHY s.
function autoSign(auto){
  const css=document.createElement('style'),K='calc(var(--u,2px)*',WHY=2.2,ARROW='polygon(0 43%,25% 43%,25% 29%,50% 29%,50% 14%,75% 14%,75% 0,100% 0,100% 100%,75% 100%,75% 86%,50% 86%,50% 71%,25% 71%,25% 57%,0 57%)';
  css.textContent=`#autoSign,#autoWhy{position:fixed;padding:${K}4) ${K}8);pointer-events:none;background:#0b0705b8;font:400 ${K}14)/${K}16) Thin,Arial,sans-serif;letter-spacing:0;color:#d9c7ab;text-shadow:none;white-space:nowrap;opacity:0}
#autoSign{right:${K}8);top:${K}7);text-align:right}#autoWhy{left:50%;top:${K}52);transform:translateX(round(-50%,1px));color:#ffd08a}
.play :is(#autoSign,#autoWhy).on{opacity:1}body.reading :is(#autoSign,#autoWhy){opacity:0}#autoSign b{font-weight:400;color:#ffd08a}#autoSign span{margin-left:${K}9)}#autoSign.said{color:#ffd08a}
#autoSign i{display:inline-block;position:static;width:${K}4);height:${K}7);margin:0 ${K}6);border:0;box-shadow:none;transform:none;background:#fff3e0;clip-path:${ARROW}}#autoSign i+b+i{transform:scaleX(-1);margin-right:0}
#autoSign kbd{display:inline-block;box-sizing:border-box;height:${K}13);min-width:0;margin:0 ${K}2);padding:var(--u,2px) ${K}3) 0 ${K}5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:${K}12);text-align:center;box-shadow:0 ${K}-1) #b98a5e,${K}-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}`;
  document.head.appendChild(css);const [e,w]=['autoSign','autoWhy'].map(id=>{const e=document.createElement('aside');e.id=id;document.body.appendChild(e);return e;});let was='',till=0,line='',seen=null,n=0,out=0;
  return {
    // (JOURNEY: where it is stuck: autoPlay's guide.)
    say(text,s=2.5){line=text;till=performance.now()+s*1000;},
    draw(){
      const t=performance.now(),said=!auto.on&&t<till,y=auto.why,bot=auto.bots[auto.bot],who=y&&auto.bots.length>1?`<i></i><b>${bot.name}</b><i></i><span>fell ${y.falls}x</span><br>${auto.stuck?`<span>${auto.stuck}</span><br>`:''}`:'',now=auto.on?`${who}<b>AUTO ${auto.speed}x</b><span><kbd>P</kbd> ${auto.speed<4?'faster':'slower'}</span><span>move: you play</span>`:said?line:'';
      if(y!==seen){seen=y;n=auto.since;out=0;}if(y&&y.n!==n){n=y.n;w.textContent=y.why;out=t+WHY*1000;}w.classList.toggle('on',!!y&&t<out);
      if(now===was)return;was=now;if(now)e.innerHTML=now;e.classList.toggle('on',!!now);e.classList.toggle('said',said);
    }};
}
