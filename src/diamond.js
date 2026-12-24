'use strict';
// THE BIG DIAMOND: it sits in the ground like a plug in a hole. Hold E near it, and three heaves pull it loose; let go too early, and it sinks
// back. Then you carry it in both hands: nothing else in them, no climbing, no running, slower, only a low jump, until E puts it down; lifted
// again it needs no pull. The hole it leaves breaks open, and two waves of creatures climb out of it, the second with a big one
// (diamond-foes.js); then it is spent and dark. Brought to a goal (a safe room; here the white plate) it is worth WORTH blue crystals.
// Five looks: 'ice', 'raw', 'heart', 'seal', 'eye' (diamond-art.js). diamondRules: numbers, the stone, the hole, the waves, the carrying (pure,
// Node-tested); diamondBeds: the play with them, over any room that is climbed.
const diamondRules=(()=>{
  const {min,max,hypot,abs,sin,cos,exp,atan2,PI}=Math;
  const LOOKS=['ice','raw','heart','seal','eye'],WORTH=5;
  // E works REACH m off (along the ground, from its middle) and HIGH up or down, LOOK: the cosine off the middle of the view.
  const REACH=2.3,HIGH=1.4,LOOK=.8;
  // PULL: s of holding E; STAND: you stand that far off meanwhile (m); SINK: so much quicker it sinks back; OUT: from the hole into your hands,
  // LAY: down on the ground, LIFT: up again, SEAT: into its place on a goal (s).
  const PULL=1.6,STAND=1.2,SINK=2.5,OUT=.38,LAY=.3,LIFT=.3,SEAT=.45;
  // With it in your hands: so much of your walk, of your jump; it is put down FAR before you (m). KEYS: all that the keyboard still does then.
  const WALK=.7,JUMP=.5,FAR=.98,KEYS=['KeyE','Space','KeyM','Minus','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
  // Its size, how high its middle is over the ground where it is put down; PLUG, RIM: your middle stays this far off it, and off the open hole (m).
  const SIZE=.35,SIT=.27,PLUG=.66,RIM=.84;
  // The hole: so wide at its rim (m), wider below, so deep; OPENS: s until it has broken open; DIES: until its light is out.
  const WIDE=.37,DEEP=2.75,OPENS=.28,DIES=1.8;
  // The waves: so many small ones, and big ones, those after so many small ones. FIRST: s from the pop to the first creature, GAP: from one to the next,
  // LONG: while a big one climbs out no other comes; the second begins with LEFT of the first left, or LATE s after it began, BREATH: s before its
  // first. MOST: never more in the room, those of all holes together; the others wait below.
  const WAVES=[{small:12},{small:18,big:1,after:6}],FIRST=.45,GAP=.35,LONG=1.5,LEFT=3,LATE=25,BREATH=1.1,MOST=60;
  const clamp=(v,a=0,b=1)=>max(a,min(b,v)),ease=k=>{k=clamp(k);return k*k*(3-2*k);},bump=(t,c,w)=>exp(-(((t-c)/w)**2)),part=(t,a,b)=>clamp((t-a)/(b-a));

  // ---------- the stone and its hole ----------
  // One at (x,y,z) of the ground; way: from which side its front is seen (radians, 0: +z). st: 'in' (its hole; pull: s of it done), 'out' (it comes into your hands),
  // 'held', 'lay' (on its way down), 'down', 'lift', 'home' (locked in). at: where its middle is, when nobody holds it; from: where it came from, to: where it goes.
  const KEY={ice:3,raw:5,heart:7,seal:11,eye:13},HIGHS={ice:.17,raw:.2,heart:.19,seal:.215,eye:.19},WALLS={ice:.07,raw:.1,heart:.1,seal:.13,eye:.07};
  function stone({x,y,z,look='ice',way=0,seed=1}){return calm({x,y,z,look,way,seed,key:KEY[look],high:HIGHS[look],wall:WALLS[look],cut:look==='seal'});}
  // As it was at the start.
  function calm(q){
    return Object.assign(q,{st:'in',t:0,pull:0,at:[q.x,q.y+q.high,q.z],from:null,to:null,goal:null,seat:0,yaw:q.way,
      hole:{st:'shut',t:0,open:0,light:1,wave:0,since:0,due:[],wait:0,rise:9}});
  }
  // How it comes up as you pull, k: 0..1: three heaves, each harder; how far its cracks are open, how hard it shakes.
  const heave=k=>k<=0?0:.45*bump(k,.25,.1)+.7*bump(k,.55,.1)+part(k,.755,1)**2;
  const HEAVES=[.25,.55,.86],crack=k=>.12*part(k,0,.1)+.38*part(k,.2,.4)+.5*part(k,.62,1);
  // What its setting shows now: pull, crack, open 0..1, shake, flash: its light flares, light: what is left of it.
  function mood(q){
    const h=q.hole,k=q.pull/PULL,open=h.st!=='shut';
    return {pull:k,crack:open?1:crack(k),open:h.open,shake:open?exp(-h.t*9):k>0?.25+.75*k:0,light:h.light,up:open?0:.03*ease(k*1.4)+.055*heave(k),
      flash:h.light*(open?max(bump(h.t,.04,.1),.55*bump(h.rise,.5,.45),.22):.35*(bump(k,.3,.05)+bump(k,.6,.05)+part(k,.8,1)))};
  }

  // The hole's edge at the angle a (0 to its front, 90 degrees to its right as you see it) for a middle radius r: broken, or cut in eight corners.
  function edge(q,a,r){
    if(q.cut){const k=PI/4,w=((a+k/2)%k+k)%k-k/2;return r*cos(PI/8)/cos(w);}
    return r*(1+.07*sin(a*3+q.key)+.05*sin(a*5+2*q.key)+.035*sin(a*9+q.key));
  }
  const open=q=>q.hole.st!=='shut';
  // How wide it is d m down.
  const shaft=(q,a,d)=>edge(q,a,WIDE)*(1+.42*ease(d/1.2));
  // A rock F(x,y,z) (metres to it) with the open holes of list in it, their banks round them: for what falls in and climbs out. (You do not: solid.)
  function shafts(F,list){
    return (x,y,z)=>{
      for(const q of list){
        if(!open(q)||y>q.y+.6)continue;const X=x-q.x,Z=z-q.z;if(X>1.25||X<-1.25||Z>1.25||Z<-1.25)continue;
        const r=hypot(X,Z);if(r>1.25)continue;
        const d=q.y-y,a=min(d>.9?-1:F(x,y,z),max(abs(r-WIDE-.14)-.12,-d-q.wall)),s=min(shaft(q,atan2(X,Z)-q.way,max(0,d))-.015-r,DEEP-d),k=max(.1-abs(a-s),0)/.1;
        return max(a,s)+k*k*.025;
      }
      return F(x,y,z);
    };
  }
  // The open hole a place is over, or null.
  const over=(list,x,z,r=WIDE)=>list.find(q=>open(q)&&hypot(x-q.x,z-q.z)<edge(q,atan2(x-q.x,z-q.z)-q.way,r))||null;

  // How light it is at q ([x,y,z]): dark down in an open hole.
  function dusk(list,q){for(const o of list)if(open(o)&&q[1]<o.y+.15&&hypot(q[0]-o.x,q[2]-o.z)<.85)return .05+.95*ease((q[1]-o.y+.95)/1.05);return 1;}

  // ---------- the waves ----------
  // One step of a hole. o: {left(): of its first wave alive outside, room(): how many more may be in the room, come(kind, wave): one climbs out ('small', 'big'); false: not now,
  // on(what)}: 'rise' (a wave begins), 'spent'.
  function breathe(h,dt,o){
    if(h.st==='shut')return;
    h.t+=dt;h.rise+=dt;h.since+=dt;h.open=ease(h.t/OPENS);
    if(h.st==='spent'){h.light=max(0,h.light-dt/DIES);return;}
    if(h.wave===1&&(h.due.length+o.left()<=LEFT||h.since>=LATE-1e-9))begin(h,BREATH,o);
    h.wait-=dt;if(h.wait>1e-9)return;
    if(!h.due.length){if(h.wave===2){h.st='spent';o.on('spent');}return;}
    if(o.room()<=0||!o.come(h.due[0],h.wave)){h.wait=.1;return;}
    h.wait+=h.due.shift()==='big'?LONG:GAP;
  }
  function begin(h,wait,o){
    const w=WAVES[h.wave++],l=Array(w.small).fill('small');l.splice(w.after||0,0,...Array(w.big||0).fill('big'));
    h.due.push(...l);h.since=h.rise=0;h.wait=max(h.wait,wait);o.on('rise');
  }

  // ---------- your hands ----------
  // Which stone E would take: of those in reach the nearest to the middle of the view. p: {x, y: the feet, z, eye, yaw, pitch}.
  function near(list,p){
    const c=cos(p.pitch),d=[-sin(p.yaw)*c,sin(p.pitch),-cos(p.yaw)*c];let b=null,most=LOOK;
    for(const q of list){
      if(q.st!=='in'&&q.st!=='down')continue;
      const [a,h,e]=q.at,x=a-p.x,y=h-p.y-(p.eye||1.68),z=e-p.z;if(hypot(x,z)>REACH||abs(h-p.y)>HIGH)continue;
      const k=(x*d[0]+y*d[1]+z*d[2])/(hypot(x,y,z)||1);if(k>most){most=k;b=q;}
    }
    return b;
  }
  // Where it can be put down: before you, else to a side, else nearer: {x, y, z} on the ground, or null. o: {floor(x,z,y): the ground there, F: the rock}.
  function place(list,p,o){
    for(const r of [FAR,.8])for(const a of [0,.45,-.45,.9,-.9,1.4,-1.4,2.2,-2.2,PI]){
      const x=p.x-sin(p.yaw+a)*r,z=p.z-cos(p.yaw+a)*r,y=o.floor(x,z,p.y+.15);if(!(abs(y-p.y)<.5)||o.F(x,y+SIT+.12,z)<SIZE*.8)continue;
      if([0,1,2,3].some(i=>!(abs(o.floor(x+.24*sin(i*PI/2),z+.24*cos(i*PI/2),y+.15)-y)<.17)))continue;
      if(list.some(q=>hypot(q.x-x,q.z-z)<1&&(open(q)||q.st==='in')||(q.st==='down'||q.st==='home')&&hypot(q.at[0]-x,q.at[2]-z)<.74))continue;
      let clear=true;for(let i=1;i<6&&clear;i++)clear=o.F(p.x+(x-p.x)*i/6,p.y+.9,p.z+(z-p.z)*i/6)>.1;if(clear)return {x,y,z};
    }
    return null;
  }
  // The hands of one player over the stones list and the goals. S: q: the stone they are at, or null; busy: they are not free for anything else.
  // on(what, q, more): 'grip', 'heave' (n: 0..2), 'back' (it sinks), 'pop' (its hole is open), 'held', 'no' (no place for it), 'lay', 'down', 'lift', 'home' (more: the goal).
  function hands(list,goals,{on=()=>{},spot=()=>null}={}){
    const S={q:null,down:false,get busy(){return !!S.q;},get pulls(){return !!S.q&&S.q.st==='in';},get holds(){return !!S.q&&S.q.st!=='in'&&S.q.st!=='lay';}};
    // E goes down. True: the key was theirs.
    function key(p){
      S.down=true;const q=S.q;
      if(q){if(q.st!=='held')return true;const to=spot(p);if(!to){on('no',q);return true;}
        q.st='lay';q.t=0;q.to=[to.x,to.y+SIT,to.z];q.yaw=p.yaw;on('lay',q);return true;}
      const n=near(list,p);if(!n)return false;
      S.q=n;n.t=0;if(n.st==='in')on('grip',n);else{n.st='lift';n.from=n.at.slice();on('lift',n);}return true;
    }
    // held: E is still down; may: you can go on pulling (you stand there, alive).
    function step(dt,held,may=true){
      if(!held)S.down=false;
      for(const q of list){
        q.t+=dt;
        if(q.st==='in'){
          const mine=q===S.q&&S.down&&may,was=q.pull/PULL;
          if(q===S.q&&!mine){S.q=null;if(q.pull>.1)on('back',q);}
          q.pull=mine?q.pull+dt:max(0,q.pull-dt*SINK);if(!mine)continue;
          const k=q.pull/PULL;HEAVES.forEach((h,n)=>{const a=h-.1;if(was<a&&k>=a)on('heave',q,n);});
          if(q.pull>=PULL-1e-9){
            q.pull=PULL;q.st='out';q.t=0;q.from=[q.x,q.y+q.high+.085,q.z];
            q.hole.st='open';q.hole.t=0;begin(q.hole,FIRST,{on(){}});on('pop',q);
          }
        }else if(q.st==='out'){if(q.t>=OUT-1e-9){q.st='held';q.t=0;on('held',q);}}
        else if(q.st==='lift'){if(q.t>=LIFT-1e-9){q.st='held';q.t=0;on('held',q);}}
        else if(q.st==='lay'&&q.t>=LAY-1e-9){
          q.at=q.to.slice();q.t=0;if(S.q===q)S.q=null;const g=goals.find(g=>takes(g,q.at));
          if(g){q.st='home';q.goal=g;q.from=q.at.slice();q.to=seat(g,q.seat=g.has.length);g.has.push(q);on('home',q,g);}else{q.st='down';on('down',q);}
        }else if(q.st==='home')q.at=q.to.map((v,i)=>v+(q.from[i]-v)*(1-ease(q.t/SEAT)));
      }
    }
    function reset(){S.q=null;S.down=false;for(const q of list)calm(q);for(const g of goals)g.has.length=0;}
    return {S,key,step,reset};
  }

  // ---------- where it is wanted ----------
  // A place that takes them: what is put down within r m of (x,y,z) is locked in and worth so many blue crystals. has: those brought.
  const goal=({x,y,z,r=1.15,worth=WORTH})=>({x,y,z,r,worth,has:[]});
  const takes=(g,at)=>g.has.length<5&&hypot(at[0]-g.x,at[2]-g.z)<=g.r&&abs(at[1]-g.y-SIT)<.6;
  const seat=(g,i)=>{const a=PI/2+[2,1,3,0,4][i%5]*2*PI/5;return [g.x+cos(a)*g.r*.58,g.y+SIT+.03,g.z+sin(a)*g.r*.58];};
  const worth=g=>g.has.length*g.worth;

  // ---------- in your way ----------
  // Your feet at p: where the stones and the open holes push you, or null. (Over a hole you are out of it before you are down.)
  function solid(list,p,mine=null){
    for(const q of list){
      if(open(q)){const s=push(q.x,q.z,RIM,p);if(s&&p.y<q.y+1&&p.y>q.y-1.5)return s;}
      else if(q.st==='in'){const s=push(q.x,q.z,PLUG,p);if(s&&p.y<q.y+.45&&p.y>q.y-1.5)return s;}
      if(q!==mine&&(q.st==='down'||q.st==='home')){const s=push(q.at[0],q.at[2],PLUG,p),y=q.at[1]-SIT;if(s&&p.y<y+.5&&p.y>y-1.5)return s;}
    }
    return null;
  }
  function push(X,Z,r,p){const x=p.x-X,z=p.z-Z,d=hypot(x,z);return d>=r?null:d<1e-6?{x:X+r,z:Z}:{x:X+x/d*r,z:Z+z/d*r};}
  return {LOOKS,WORTH,REACH,HIGH,LOOK,PULL,STAND,SINK,OUT,LAY,LIFT,SEAT,WALK,JUMP,FAR,KEYS,SIZE,SIT,PLUG,RIM,WIDE,DEEP,OPENS,DIES,WAVES,FIRST,GAP,LONG,LEFT,LATE,BREATH,MOST,HEAVES,
    clamp,ease,bump,part,stone,calm,heave,crack,mood,edge,open,shaft,shafts,over,dusk,breathe,near,place,hands,goal,takes,seat,worth,solid};
})();
// Puts diamonds into a level: l: [{x, z, look, way, y: near this height}], each on the floor there. From then on level.F and level.rayDistance know the open
// holes (bombs and stones fall in, shots go in), its drawing cuts them out (level.pits), and it has lights for them (level.stoneLight: the first).
function diamondPlant(level,l){
  const R=diamondRules,list=level.diamonds=l.map((o,i)=>R.stone({...o,y:level.floorAt(o.x,o.z,o.y??1.5),seed:i+1})),deep=R.shafts(level.F,list),far=level.rayDistance;
  level.F=deep;level.shade=q=>R.dusk(list,q);level.pits=diamondPits(list);level.stoneLight=level.lamps.length+level.lights.length;level.lights.push(...list.flatMap(()=>[0,1].map(()=>[0,-500,0,0,0,0,.001])));
  level.rayDistance=ray=>{
    let t=far(ray);if(t>=85||!list.some(R.open))return t;
    const a=ray.origin,b=ray.direction,q=R.over(list,a.x+b.x*t,a.z+b.z*t);if(!q||Math.abs(a.y+b.y*t-q.y)>.4||b.y>=0)return t;
    for(let i=0;i<80;i++){const d=deep(a.x+b.x*t,a.y+b.y*t,a.z+b.z*t);if(d<=.004&&i)break;t+=Math.max(.012,d*.7);}return t;
  };
  return list;
}
// A place in a level that takes them (a safe room's floor): {x, y, z, r, worth}; level.brought(worth, goal), if there is one, hears of each.
function diamondGoal(level,o){const g=diamondRules.goal({...o,y:o.y??level.floorAt(o.x,o.z,1.5)});(level.goals=level.goals||[]).push(g);return g;}

// ---------- the browser side ----------
// level.diamonds and level.goals with the play: crowd: what climbs out (holeCrowd), room: the one they stand in (climbFoes with crowd.foes for its pack, or any over
// it), which this goes over (game.js: body, hold, mouse, key, look, view, update, halt). p.load: what you carry (game.js: slower, a lower jump, no run).
function diamondBeds(scene,p,fight,level,room,crowd){
  const R=diamondRules,V=THREE.Vector3,{sin,cos,min,max,hypot,abs,exp,random,PI}=Math,list=level.diamonds,goals=level.goals||[],climb=room.climb,{foes,big}=crowd;
  const art=diamondArt(scene,level,list,level.stoneLight),bigs=holeBigs(scene,p,fight,level,{big,room,shade:level.shade}),plates=goals.map(g=>diamondPlate(scene,level,g,g.light));
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},g=()=>typeof game!=='undefined'&&game?game:{},stats={pulled:0,put:0,brought:0};
  function heard(what,at,look,v=1){const x=at[0]-p.x,y=at[1]-p.y-1,z=at[2]-p.z,d=hypot(x,y,z);say('diamond',what,look,v*min(1,1.6/(1+d*.35)),max(-1,min(1,(x*cos(p.yaw)-z*sin(p.yaw))/(d+.5))));}
  const jolt=k=>{if(room.shake)room.shake.k=max(room.shake.k,k);},fx=()=>room.fx;
  // Clods and dust from the hole's rim: n, how fast.
  function burst(q,n,v,size=1){
    if(!fx())return;const K=diamondLooks.LOOKS[q.look];
    if(fx().rubble)for(let i=0;i<n;i++){const a=random()*2*PI,r=.32+.12*random();fx().rubble({x:q.x+sin(a)*r,y:q.y+.12,z:q.z+cos(a)*r},1,{size:K.bits.size*size,speed:v,spread:.03,n:new V(sin(a)*.35,.75,cos(a)*.35),tint:K.bits.tint[random()*K.bits.tint.length|0],life:4});}
    fx().dust({x:q.x,y:q.y+.12,z:q.z},Math.ceil(n*.8),{spread:.34,tall:.06,size:.6,speed:v*.55,life:.8,alpha:.34,tint:K.dust,n:new V(0,.45,0)});
  }

  // ---------- your hands ----------
  const spot=()=>R.place(list,{x:p.x,y:p.y,z:p.z,yaw:p.yaw},{floor:level.floorAt,F:level.F}),H=R.hands(list,goals,{on,spot}),S=H.S;
  let low=0,back=null,fit=0;
  function on(what,q,n){
    const at=q.st==='in'||q.st==='out'?[q.x,q.y+.2,q.z]:q.at;
    if(what==='grip')heard('grip',at,q.look);
    else if(what==='heave'){heard('heave',at,q.look,.75+.12*n);jolt(.35+.3*n);burst(q,3+3*n,1.6);}
    else if(what==='back')heard('sink',at,q.look);
    else if(what==='pop'){stats.pulled++;heard('pop',at,q.look);heard('stones',at,q.look);heard('rise',at,q.look);jolt(1.5);burst(q,diamondLooks.LOOKS[q.look].bits.n,3.2);
      const d=hypot(p.x-q.x,p.z-q.z)||1;back={x:(p.x-q.x)/d,z:(p.z-q.z)/d};}
    else if(what==='no')fit=1.4;
    else if(what==='lift')heard('lift',at,q.look);
    else if(what==='down'){stats.put++;heard('set',at,q.look);if(fx())fx().dust({x:at[0],y:at[1]-R.SIT+.05,z:at[2]},7,{spread:.25,tall:.02,size:.5,speed:.9,life:.7,alpha:.3,n:new V(0,.3,0)});}
    else if(what==='home'){stats.brought+=n.worth;heard('set',at,q.look,.6);heard('lock',at,q.look);plates[goals.indexOf(n)].bring();if(level.brought)level.brought(n.worth,n);}
  }
  // You stand on the ground, and no lit bomb is in your hand.
  const ready=()=>p.ground&&!climb.active&&!p.onBubble&&!(room.pouch&&room.pouch.state.lit)&&!(level.health&&level.health.dead);
  // What you had in hand goes away, and comes back (once your hands have let go of the stone: was).
  let before='',gun=false;
  function stow(){
    gun=climb.state.gun.hand>=0;const f=fight.state,t=g().turret;if(t&&t.state.mode==='hand')t.key();if(room.pouch&&room.pouch.state.hand>=0)room.pouch.key();if(room.sticks)room.sticks.drop();climb.holster();fight.trigger(false);
    before=f.weapon==='none'?'':f.weapon;f.weapon=f.from='none';f.swap=0;f.held=false;
  }
  function claim(on){
    for(const h of climb.state.hands)if(on){if(h.st!=='bomb'){climbRules.rest(h,0);h.st='bomb';h.hid=!!before;}}else if(h.st==='bomb'){climbRules.rest(h,.1);h.hid=false;}
    if(!on&&gun){gun=false;climb.wield();}
    if(!on&&before){if(fight.state.weapon==='none')fight.select(before);before='';}
  }
  // (E is the turret's where you look straighter at that.)
  function mine(){
    const q=ready()?R.near(list,p):null,t=g().turret;if(!q||!t||!t.near())return q;
    const c=cos(p.pitch),aim=(x,y,z)=>{x-=p.x;y-=p.y+(p.eye||1.68);z-=p.z;return (-x*sin(p.yaw)*c+y*sin(p.pitch)-z*cos(p.yaw)*c)/(hypot(x,y,z)||1);};
    return aim(...q.at)>=aim(t.state.x,t.state.y+.45,t.state.z)?q:null;
  }
  function key(code){
    if(code==='KeyE'){if(S.busy||mine()){if(!S.busy)stow();H.key(p);return 'eat';}return room.key(code);}
    if(S.busy&&!R.KEYS.includes(code))return 'eat';
    return room.key(code);
  }
  function mouse(button,down){if(!S.busy)return room.mouse(button,down);if(!down)room.mouse(button,false);return true;}
  // Pulling, you stand there and look at it; as it comes out you give way a step.
  const stuck=()=>S.pulls||!!S.q&&S.q.st==='out';
  function body(dt){
    p.load=S.holds||S.pulls?{walk:R.WALK,jump:R.JUMP}:null;if(S.busy||was)claim(true);if(S.busy)p.run=p.runArmed=false;
    if(!stuck())return room.body(dt);
    climb.body(dt);fight.trigger(false);return true;
  }
  function hold(dt){
    if(!stuck())return room.hold(dt);
    const q=S.q,x=p.x-q.x,z=p.z-q.z,d=hypot(x,z)||1,k=1-exp(-dt*9),turn=(a,b)=>{const e=b-a;return Math.atan2(sin(e),cos(e));};p.vx=p.vy=p.vz=0;
    if(q.st==='in'){step(x/d*(R.STAND-d)*k,z/d*(R.STAND-d)*k);p.yaw+=turn(p.yaw,Math.atan2(x,z))*k;p.pitch+=(Math.atan2(q.y+.25-p.y-1.68+.38*low,R.STAND)-p.pitch)*k;}
    else if(back)step(back.x*.62*dt,back.z*.62*dt);
    p.ground=true;
  }
  function step(dx,dz){const x=p.x+dx,z=p.z+dz,y=level.floorAt(x,z,p.y);if(level.insideBody(x,p.y,z,1.8)||!(abs(y-p.y)<.3))return;p.x=x;p.z=z;p.y=y;}

  // ---------- step ----------
  if(typeof audio!=='undefined'&&typeof diamondSound!=='undefined')diamondSound.ready();
  let grind=0,hum=0,beat=0,puff=0,was=false;const growl=list.map(()=>0),env={at:[0,0,0],y:0,bubble:null},keys=()=>g().keys;
  crowd.on=(what,q)=>{if(what==='rise'){heard('rise',[q.x,q.y,q.z],q.look);heard('stones',[q.x,q.y,q.z],q.look,.6);burst(q,8,2);}};
  function update(dt){
    const k=keys(),c=g().crystal,b=c&&c.bubble;H.step(dt,!!k&&k.has('KeyE'),ready());const held=S.busy||was&&art.grab>.25;if(was&&!held)claim(false);was=held;fit=max(0,fit-dt);
    env.at[0]=p.x;env.at[1]=p.y+.95;env.at[2]=p.z;env.y=p.y;env.bubble=b?{c:b.c,r:b.r}:null;
    crowd.breathe(dt,env.at);room.update(dt);crowd.after(dt,env);bigs.update(dt);
    const s=stuck()||climb.active?null:R.solid(list,p,S.q);
    if(s){const x=p.x,z=p.z,d=hypot(s.x-x,s.z-z),w=min(1,.05/(d||1));p.x+=(s.x-x)*w;p.z+=(s.z-z)*w;if(level.insideBody(p.x,p.y,p.z,p.sliding||p.crouch?1.25:1.8)){p.x=x;p.z=z;}}
    low=max(0,min(1,low+(S.pulls?dt/.3:-dt/.35)));art.step(dt,S);for(const q of plates)q.step(dt);
    // What goes on is heard: it grinds as it comes; an open hole growls; a stone near you hums, the red one beats.
    if(S.pulls){const q=S.q;if((grind-=dt)<=0){grind=.42;heard('grind',[q.x,q.y,q.z],q.look,.5+.5*q.pull/R.PULL);}puff+=dt*(9+14*q.pull/R.PULL);while(puff>1&&fx()){puff--;const a=random()*2*PI,r=.36;fx().dust({x:q.x+sin(a)*r,y:q.y+.12,z:q.z+cos(a)*r},1,{spread:.04,size:.3,speed:.5,life:.7,alpha:.3,tint:diamondLooks.LOOKS[q.look].dust,n:new V(sin(a),.7,cos(a))});}}else grind=0;
    list.forEach((q,i)=>{if(q.hole.st==='open'&&(growl[i]-=dt)<=0){growl[i]=1.9+.5*random();heard('growl',[q.x,q.y-.3,q.z],q.look);}});
    if((hum-=dt)<=0){hum=1.2;let near=null,m=7;for(const q of list){const [x,y,z]=S.q===q&&S.holds?[p.x,p.y+1,p.z]:q.at,d=hypot(x-p.x,y-p.y-1,z-p.z);if(d<m&&q.look!=='heart'){m=d;near=q;}}if(near)heard('hum',S.q===near&&S.holds?[p.x,p.y+1,p.z]:near.at,near.look,1-m/7);}
    const h=Math.floor(art.clock.value*1.35);if(h!==beat){beat=h;for(const q of list)if(q.look==='heart'){const a=S.q===q&&S.holds?[p.x,p.y+1,p.z]:q.at,d=hypot(a[0]-p.x,a[1]-p.y-1,a[2]-p.z);if(d<8)heard('beat',a,q.look,1-d/8);}}
  }
  // Every reset of the game resets the creatures, and with them this.
  const again=foes.reset;foes.reset=()=>{again();big.reset();bigs.reset();H.reset();low=0;back=null;fit=0;p.load=null;was=gun=false;before='';stats.pulled=stats.put=stats.brought=0;};

  // ---------- what hits them ----------
  const others=level.foes,blown=level.blown;
  level.foes={rayHit(o,d){const a=others.rayHit(o,d),b=big.rayHit(o,d);return a&&(!b||a.dist<=b.dist)?a:b;},shoot:(h,how)=>h.big?bigs.shoot(h,how):others.shoot(h,how)};
  level.prey=crowd.prey;
  level.blown=(at,r)=>{if(blown)blown(at,r);bigs.fresh();crowd.blast(at);};
  addEventListener('crystal-shock',e=>big.shock(e.detail.c));
  // The turret keeps off the holes, the stones and the goals.
  level.turretMay=(x,y,z)=>!list.some(q=>(R.open(q)||q.st==='in')&&hypot(x-q.x,z-q.z)<1.05||(q.st==='down'||q.st==='home')&&hypot(x-q.at[0],z-q.at[2])<.8)&&!goals.some(o=>hypot(x-o.x,z-o.z)<o.r+.45);

  // ---------- the frame ----------
  function view(camera){
    room.view(camera);bigs.view(camera);
    const k=R.ease(low),q=S.q,m=q&&R.mood(q),s=m?m.shake*(q.st==='in'||q.st==='out'):0,t=art.clock.value;camera.position.y-=.38*k;
    if(s>.01){camera.position.x+=.01*s*sin(t*71);camera.position.y+=.01*s*sin(t*59+1);camera.rotation.z+=.011*s*sin(t*83);camera.rotation.x-=.02*R.heave(m.pull)*(q.st==='in');}
    art.draw(camera,S);
  }
  // The first frame, before you play: those that may hold onto your view are made and drawn once (they start under its edge), and a grain of dust far below, so that nothing is built as the first one lands on you.
  let cold=true;
  function render(renderer,camera){
    if(!cold){room.render(renderer,camera);return;}
    cold=false;const c=room.cover;for(let i=0;i<holeRules.ON;i++)c.jumpOn('small');for(const o of c.list)o.body.scene.traverse(m=>{m.frustumCulled=false;});
    room.render(renderer,camera);c.clear();if(fx())fx().dust({x:p.x,y:p.y-300,z:p.z},1,{life:.1});
  }
  return Object.assign(Object.create(room),{beds:{list,goals,art,bigs,hands:S,crowd,stats,mine,get full(){return fit>0;},plates},body,hold,mouse,key,update,view,render});
}
