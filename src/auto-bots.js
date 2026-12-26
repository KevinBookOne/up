'use strict';
// THE THREE BOTS OF AUTOPLAY (auto-climb.js; key P, then the arrows): those that test every change, to be watched. well: the climber of auto-climb.js itself. badly: a beginner.
// breaker: does what no reasonable player does, at the turn of a move above all. All pure (Node-tested), and by the player's own means: the view, two buttons, the keys.
// They know no level: only what a guide tells the climber (auto-climb.js: coming, now, left, goal, wall, near, task ..; worst(p), it may be left out: where on this ledge you would be pulled off the wall, {x,z} or null).
// Each: {id, name: on the screen, rules: other autoRules, things: it takes other things than the picks in its hands, life(k): what it does, step by step; k: the body: autoClimb's own view, hands and feet}.
const autoBots=(()=>{
  const {abs,min,max,hypot,sign,PI,sin}=Math,TURN=3.3;// (the view never faster, rad/s: 189 degrees)
  // Goes on with it until cond.
  function*until(gen,cond){while(!cond()){const r=gen.next();if(r.done)return r.value;yield;}return undefined;}
  const air=k=>k.s.mode==='free'&&!k.p.ground;

  // ---------- plays badly ----------
  // It sees that he moves only as he does, holds on too late, too lightly, by one pick, leaps until its energy is gone, does not know the spikes. What has just gone wrong it does not do again at once; and after LEARNS
  // failures it does all of it right, once. FEET: what it does while he moves, on its feet; WALL: while he stands (CALM s or more).
  const LEARNS=6,CALM=4.2;
  function*badly(k){
    const {p,g,s,c,C,R1,rnd}=k,tried={},FEET=['watch','late','tap'],WALL=['leap','light','one','swap','thorns'],HANG=['hang','jump'];let last='',bad=0;
    const both=()=>[0,1].filter(i=>s.hands[i].st==='stuck'),soon=t=>{const w=g.coming();return !!w&&w.wait<t;},moves=()=>autoMoves(g),throws=w=>!!w&&w.pull[1]>-.5;
    // He stands again, for long: time to go up. (Said by the guide: 0 between two parts of a step.)
    const calm=()=>!moves()&&g.left()>CALM;
    // (Practice: he moves in a way that throws nobody off: nothing to wait for.)
    const tame=()=>!!g.task()&&!!moves()&&!throws(moves());
    // Up at the next rest, or (also where something is to be practised) at the wall a little higher.
    const higher=()=>!g.task()&&k.towards()||{x:p.x,y:p.y+6,z:p.z,w:2,no:true};
    function*clear(){for(const i of both())yield*k.loose(i);}
    // On foot along the wall, to the side d, looking where it goes.
    function*along(d,t,till=()=>false){k.look(()=>{const n=k.out();return [Math.atan2(n.x,n.z)-d*1.15,.02];});for(let i=0;i<t&&k.stands()&&!s.footed&&!till();i+=C.dt){const n=g.wall(p);k.walk(n.z*d-n.x*.12,-n.x*d-n.z*.12);yield;}k.still();}
    // On a small ledge, near its end. (The first time it does not look.)
    let edges=0;const brink=()=>{const q=g.at(p);return !!q&&edges>1&&hypot(q.x-p.x,q.z-p.z)>.7;};
    // A quick click, as it does it.
    function*click(i){k.press(i);yield*k.wait(R1(.04,.09));k.lift(i);}
    // What it does wrong. Each goes on until it has gone wrong, or nothing came of it.
    const DO={
      // It has not understood yet: it looks at the land, walks about, no pick in the wall. As he lifts it, it jumps.
      *watch(){
        yield*clear();const d=rnd()<.5?-1:1;let jumped=0;if(g.at(p))edges++;if(rnd()<.6)yield*along(d,R1(.6,1.4),()=>soon(.9)||brink());
        for(let t=0,at=0;t<13&&!calm()&&(k.stands()||t<jumped);t+=C.dt){
          if(t>=at){const a=R1(1.5,2.7)*d,b=R1(-.25,.2);k.look(()=>[k.face()+a,b]);at=t+R1(1.2,2.4);}
          const w=moves();if(w&&!throws(w)&&!jumped){k.look(()=>[k.face()+.7*d,.5]);yield*k.wait(R1(.25,.5));if(k.stands())k.key('Space');jumped=t+1;}
          yield;
        }
      },
      // It stands before the wall, sees him begin, and only then raises its pick.
      *late(){
        yield*clear();yield*k.close();k.look(()=>[k.face()+.25,.55]);let t=0;while(k.stands()&&!throws(moves())&&!(soon(.14)&&throws(g.coming()))){if(calm()||(t+=C.dt)>12||tame())return;if(t>2&&soon(.5))k.look(()=>[k.face()-.5,.1]);yield;}
        const i=+(rnd()<.5);k.look(()=>[k.face(),.25],true);yield*k.wait(R1(.02,.1));if(k.stands())k.press(i);yield*k.wait(R1(.55,.7));k.lift(i);yield*k.wait(.3);
      },
      // It strikes at the wall, too short: chips fly, nothing holds.
      *tap(){
        yield*clear();yield*k.close();k.ahead(0,.35);let i=0;for(const end=C.t+12;k.stands()&&!calm()&&C.t<end&&!tame();){
          if(soon(.95)||moves()){yield*click(i);i^=1;const a=R1(-.2,.2),b=R1(.1,.5);k.look(()=>[k.face()+a,b]);yield*k.wait(R1(.22,.4));}else yield;}
      },
      // Leap after leap up the wall, until nothing is left.
      *leap(){
        if(both().length<2)yield*until(grips(2,.1),()=>air(k));let n=0;
        while(!k.stands()||s.footed){
          if(!k.hangs()&&!s.footed||n++>5)break;if(s.footed){k.climb(1,0);yield*k.wait(.25);k.still();}
          k.ahead(R1(-.1,.1),R1(.3,.6));yield*k.wait(R1(.12,.3));k.key('Space');yield*k.wait(R1(.22,.32));const up=s.mode==='free';
          for(let i=0;i<8&&s.mode==='free'&&!p.ground;i++){if(p.vy<3)yield*click(i%2);yield*k.wait(R1(.08,.14));}
          if(!up||!k.hangs())break;if(soon(.4))return;if(s.stam>5)yield*until(k.grip(+(both()[0]===0),higher(),.5),()=>air(k)||s.mode==='scrape');
        }
        while(s.mode==='scrape')yield;
      },
      // A jump and a quick click: it hangs by a light grip and thinks that is it.
      *light(){
        yield*clear();yield*k.close();k.ahead(0,.5);yield*k.wait(R1(.3,.6));if(!k.stands())return;k.key('Space');yield*k.wait(R1(.16,.24));const i=+(rnd()<.5);yield*click(i);yield*k.wait(.25);if(s.mode==='free'&&!p.ground)yield*click(1-i);yield*k.wait(.15);
        yield*dangle(15);
      },
      // Up; and as he goes, it is just changing hands. (Behind him, best: there he pulls it off.)
      *one(){
        const q=g.worst&&g.worst(p);if(q&&hypot(q.x-p.x,q.z-p.z)>2.5)yield*around(q);
        for(let i=0;i<(g.task()?1:3);i++){
          yield*until(grips(6,.8),()=>air(k)||soon(.5));for(const i of [0,1])k.lift(i);k.still();if(!k.hangs())return;
          // (That he lifts it, it has understood.)
          if(g.coming()&&!throws(g.coming())){yield*k.brace(()=>!moves()&&!soon(.9)||throws(g.coming()));if(!k.hangs())return;yield*k.wait(3,()=>air(k)||soon(.5));}
          if(throws(g.coming())){yield*k.wait(1,()=>soon(.2));if(both().length>1){const i=k.next();k.look(()=>[k.face()+(i?-.45:.45),.7]);k.press(i);}yield*k.wait(3.5,()=>air(k)||!moves()&&!soon(.3));for(const i of [0,1])k.lift(i);return;}
        }
      },
      // The wrong button: the pick that holds it, while the other hand is in the air.
      *swap(){
        yield*until(grips(4+(rnd()*2|0),.2),()=>air(k)||soon(.3)||p.y-from>2.6&&both().length===1);if(!k.hangs())return;const l=both();if(!l.length)return;
        k.look(()=>[k.face()+R1(-.02,.02)+(l[0]?.3:-.3),.75]);yield*k.wait(R1(.15,.3));for(const i of l)k.press(i);yield*k.wait(R1(.4,.8),()=>k.stands());for(const i of [0,1])k.lift(i);yield*k.wait(.2);
      },
      // Right beside the spikes there is such a good hold.
      *thorns(){
        way(-2.5);const n=s.stabs;yield*until(climbs(40),()=>air(k)||s.stabs>n||s.footed&&!thorny());
      },
      // And now and then all of it is right: it holds on as he moves, climbs as he stands.
      *right(){way(1);const y=p.y;yield*until(climbs(30),()=>air(k)||k.stands()&&p.y>y+2.5&&s.stam>90);}
    };
    let from=p.y;
    // How it climbs now: near: what is beside a hold draws it on (less than 0), it hangs about after each grip; or it minds it.
    const way=(near,pause=near<0?1.5:.6)=>Object.assign(k.A,{NEAR:near,THORNS:near<0,PAUSE:pause});
    // n grips up, a pause after each (rests: s at most), whether he moves or not.
    function*grips(n,rests){
      for(let i=0;i<n;i++){const q=higher();if(k.stands()&&!c.stuck)yield*k.close();if(k.hangs()&&k.reach(q)){yield*k.mount();return;}yield*k.grip(k.next(q),q,R1(.55,.85));if(k.hangs()){k.ahead(R1(-.5,.5),R1(0,.8));yield*k.wait(R1(.1,rests+.1));}}
    }
    function*climbs(t){for(const end=C.t+t;C.t<end;){if(k.busy()){k.still();yield;continue;}const q=k.towards();if(!q){yield;continue;}yield*k.way(q,()=>s.stam>70&&g.left()>3);if(!k.stands()&&!k.hangs()&&!k.busy())yield;}}
    // It hangs there, by whatever holds it.
    function*dangle(t){for(let i=0,at=0;i<t&&(k.hangs()||s.footed)&&s.mode!=='scrape';i+=C.dt){if(i>=at){const a=R1(-1,1),b=R1(-.5,.6);k.look(()=>[k.face()+a,b]);at=i+R1(.9,1.8);}k.climb(sin(i*3)>.2?1:0,0);yield;}k.still();}
    // Round the leg on foot, the shorter way.
    function*around(q){const n=k.beside(q),d=n>=0?1:-1;yield*along(d,5,()=>hypot(q.x-p.x,q.z-p.z)<2||soon(.5));}
    // Off it: it takes a moment to understand, looks where it falls, and strikes at the wall if that comes by.
    function*falls(){
      C.say='falls';for(const i of [0,1])k.lift(i);k.still();const d=R1(-.6,.6);k.look(()=>[k.face()+d,-.7]);const y=p.y,t=C.t;yield*k.wait(R1(.25,.6),()=>!air(k));if(air(k)&&rnd()<.55)yield*until(k.fly(),()=>!air(k));else while(air(k))yield;
      if(C.t-t>.8||y-p.y>1)bad++;
      for(const i of [0,1])k.lift(i);k.still();
    }
    // Something is to be practised: as it understands it (hanging: he waits for that; or on its feet), four times at first, later once, then right.
    let task=null,tries=0,all=0;
    for(;;){
      yield;if(g.done(p)){yield*k.live();return;}
      const T=g.task();if(T!==task){task=T;tries=0;}
      if(T&&T.ok){C.say='done';k.still();k.ahead(0,.2);yield*k.wait(1.6);if(g.task()&&g.task().ok){g.next();yield*k.wait(.7);}continue;}
      if(k.busy()){k.still();continue;}const right=T&&tries>=(all<4?4:1);if(air(k)){if(right&&T.loose)k.still();else yield*falls();continue;}
      if(right){C.say='right';way(1,0);yield*until(k.practise(T),()=>g.task()!==T||T.ok);continue;}
      from=p.y;way(-1);
      // Which one: the one it has done least, fit for how long he still stands. (The spikes later on. stand() 0: nothing ever moves there.)
      const time=g.left(),learnt=bad>=LEARNS,list=T?T.do==='light'?['watch']:HANG.includes(T.do)&&!T.loose?['one','light','leap','swap']:['watch','late','tap']:learnt?['right']:k.hangs()?['one','leap','swap']:(time>CALM||!g.stand()?WALL:FEET).filter(n=>n!==last&&(n!=='thorns'||thorny()));
      const how=list.map(n=>[(tried[n]||0)+rnd()*.9+(n!=='thorns'?0:all<8?1:-1.5),n]).sort((a,b)=>a[0]-b[0])[0][1];if(learnt)bad=0;tried[how]=(tried[how]||0)+1;last=how;tries++;all++;C.say=C.how=how;yield*DO[how]();if(!air(k)&&FEET.includes(how))tried[how]-=.7;// (nothing came of it)
    }
    // Spikes near the way up from here.
    function thorny(){const q=k.towards();if(!q||!g.near)return false;const n=g.wall(p);for(let y=p.y+1;y<p.y+9.5;y+=.8)for(let d=-2;d<=2;d++)if(g.near({x:q.x+n.z*d-n.x*.8,y,z:q.z-n.x*d-n.z*.8})>.6)return true;return false;}
  }

  // ---------- tries to break it ----------
  // One senseless thing after the other, and one more just as he begins to move. The view alone stays calm enough to be watched: it goes somewhere else only every GLANCE s.
  // MASH: the keys it strikes besides those that move it (a guide may give others: mash): not those that would stop the game, or start it all again. RARE: these at most every so many s.
  const GLANCE=.75,MASH=['Digit1','Digit2','Digit2','KeyF','KeyF','KeyB','KeyX','KeyR','ShiftLeft','KeyG','KeyE'],RARE={KeyG:9,KeyE:14};
  function*breaker(k){
    const {p,g,s,c,C,R1,rnd}=k,pick=l=>l[min(l.length-1,rnd()*l.length|0)],stuck=()=>[0,1].filter(i=>s.hands[i].st==='stuck'),then={};let seen=-9,used=-9;
    const glance=(a,b,quick=false)=>{if(C.t-seen<GLANCE)return;seen=C.t;k.look(()=>[k.face()+a,b],quick);};
    const key=code=>{const n=RARE[code];if(n){if(C.t-(then[code]??-9)<n)return;then[code]=C.t;}k.key(code);};
    const hands=l=>{for(const i of l)k.press(i);},up=()=>{for(const i of [0,1])k.lift(i);};
    // He begins to move, just now: once for each time.
    const turn=()=>{const w=g.coming();if(!w||w.wait>.08||w.wait<-.1||C.t-used<1)return false;return true;};
    const DO={
      // Any key, any button, any way.
      *mash(t=R1(.8,2)){for(const end=C.t+t;C.t<end;){k.holds(['KeyW','KeyA','KeyS','KeyD','ControlLeft'].filter(()=>rnd()<.3));if(rnd()<.3)key('Space');if(rnd()<.3)key(pick(g.mash||MASH));if(rnd()<.55){const i=+(rnd()<.5);k.press(i);if(rnd()<.6){yield*k.wait(R1(.02,.12));k.lift(i);}}glance(R1(-1,1),R1(-.7,.9));yield*k.wait(R1(.06,.2));}up();},
      // Both picks out at once; and at the last moment it wants to hold on after all.
      *drop(){hands(stuck());yield*k.wait(.05);up();glance(R1(-.4,.4),-.9);const v=-R1(3,15);yield*k.wait(1.6,()=>p.vy<v||!air(k));yield*DO.grab();},
      *grab(){k.look(()=>[k.face(),.05],true);seen=C.t;for(let i=0;i<90&&air(k);i++){k.holds(['KeyW']);if(k.off<.6||i%5===0){hands([0,1]);yield*k.wait(.04);up();}yield*k.wait(R1(.05,.12));}k.still();},
      // Another thing in its hands, while it hangs; and used at once.
      *swap(){const l=[['Digit2','KeyF','KeyF','KeyR','KeyF'],['KeyB','.','.'],['KeyX','.','KeyX'],['Digit2','KeyB','Digit1','KeyX','Digit1']];for(const q of pick(l)){if(q==='.'){hands([0,1]);yield*k.wait(R1(.03,.1));up();}else key(q);yield*k.wait(R1(.08,.35));}key('Digit1');yield*k.wait(.2);},
      // A leap sideways or down, and another in the air.
      *leap(){k.holds([pick(['KeyA','KeyD','KeyS','KeyW'])]);yield*k.wait(R1(.02,.2));key('Space');yield*k.wait(R1(.1,.5));key('Space');yield*DO.grab();},
      // It climbs, whatever comes, so that it gets somewhere.
      *climb(){key('Digit1');const n=3+(rnd()*4|0);for(let i=0;i<n;i++){const q=k.towards()||{x:p.x,y:p.y+6,z:p.z,w:2,no:true};if(air(k)||k.busy())return;if(k.stands()&&!c.stuck)yield*k.close();yield*k.grip(k.next(q),q,R1(.4,.9));}},
      // Into the wall, and along it, low, jumping: into every corner there is.
      *ram(){const d=pick([-1,1]),x=R1(.2,1.2);key('ShiftLeft');for(const end=C.t+R1(1.2,3);C.t<end&&!k.hangs();){const n=g.wall(p);glance(R1(-.8,.8)*d,R1(-.4,.4));k.walk(-n.x+n.z*d*x,-n.z-n.x*d*x);if(rnd()<.35)k.holds([...k.held,'ControlLeft']);if(rnd()<.12)key('Space');if(rnd()<.12){const i=+(rnd()<.5);k.press(i);yield*k.wait(.03);k.lift(i);}yield*k.wait(R1(.03,.12));}k.still();},
      // Over the edge at a run, and back.
      *edge(){k.look(()=>[k.face()+PI,-.15]);seen=C.t;for(const i of stuck())yield*k.loose(i);key('ShiftLeft');for(const end=C.t+2.2;C.t<end&&k.stands();){const n=g.wall(p);k.walk(n.x,n.z);yield;}if(rnd()<.5)key('Space');yield*k.wait(R1(.05,.5));yield*DO.grab();}
    };
    for(;;){
      yield;if(g.done(p)){up();yield*k.live();return;}
      // At the turn of his move: what is worst just then.
      if(turn()){used=C.t;const how=k.hangs()?pick(['drop','leap','swap','both','mash']):pick(['leap','mash','edge','swap']);C.say='turn: '+how;if(how==='both'){const l=stuck();hands(l);key('Space');yield*k.wait(.06);up();yield*DO.grab();}else yield*DO[how]();continue;}
      const how=air(k)?'grab':k.busy()||s.mode==='scrape'?'mash':k.hangs()?pick(['climb','climb','climb','mash','swap','leap','drop']):pick(['climb','climb','climb','mash','ram','ram','edge']);
      C.say=how;yield*until(DO[how](),turn);for(const i of [0,1])if(s.hands[i].st==='wind')k.lift(i);k.still();
    }
  }

  return [{id:'well',name:'PLAYS WELL'},{id:'badly',name:'PLAYS BADLY',rules:{MOST:TURN,SWIFT:11,CALM:4.6,PAUSE:1.5},life:badly},{id:'breaker',name:'TRIES TO BREAK IT',rules:{MOST:TURN,SWIFT:11,CALM:5,NEAR:-.5,THORNS:true},things:true,life:breaker}];
})();
