'use strict';
// YOUR HEALTH, where level.rules is true (the tutorial and its parts alone; the test rooms do not hurt you): creatures bite, deep
// falls and your own bombs hurt; in the crystal's bubble it comes back. At 0 you are dead: the picture goes dark, YOU DIED, and the part you are in starts over. The three
// creatures of the drill's tunnel and the depth of the swinging place kill the same way (die). The bar itself: hud.js.
// healthRules: what costs how much; bodyHealth: the health (both pure, Node-tested); healthRoom: the play, over a whole room's
// (tutorial.js): what hurts, dying, what heals, what is seen and heard of it. Other enemies: level.hurt(n, why).
const healthRules=(()=>{
  const {min,max,hypot,round}=Math;
  // BITE: what each creature on your view takes a second, NIP: s from one bite to the next. FREE: so deep a fall costs nothing (m),
  // METRE: each one more; GRAVITY: yours (game.js). BOMB: your own at your feet, FAR: from here on nothing (m). WORM: its bite. MEND: what comes back a second in the bubble.
  const FULL=100,BITE=7,NIP=.5,FREE=5,METRE=9,GRAVITY=20.5,BOMB=80,FAR=5,WORM=25,MEND=10;
  // OVER: from death to the new start, DARK, WORDS: until it is dark, until the words come; LIGHT: until it is light again after
  // the start; EDGE: how long the edge is red after a hurt (s). LOW: under this it pulses.
  const OVER=2.4,DARK=.5,WORDS=.4,LIGHT=.6,EDGE=.4,LOW=30;
  // v: how fast you come down as you land (m/s): what a fall from rest that ends so fast costs.
  const fall=v=>v>0?round(max(0,v*v/(2*GRAVITY)-FREE)*METRE):0;
  // A bomb at `at`, p: your feet: by how far it is from the nearest of you.
  const bomb=(at,p)=>round(BOMB*max(0,1-hypot(at.x-p.x,at.y-max(p.y+.2,min(p.y+1.6,at.y)),at.z-p.z)/FAR));
  // How strongly a hurt of n is seen and heard, 0..1.
  const shows=n=>min(1,.3+n/60);
  return {FULL,BITE,NIP,FREE,METRE,GRAVITY,BOMB,FAR,WORM,MEND,OVER,DARK,WORDS,LIGHT,EDGE,LOW,fall,bomb,shows};
})();

// on(event,{n,why}): 'hurt', 'dead'; over(): OVER s after death, when things are to start over; then it is full again.
// t: s since you died, 0: you live.
function bodyHealth({on=()=>{},over=()=>{}}={}){
  const R=healthRules,{min}=Math;let hp=R.FULL,t=0,held=0,owed=0,mends=false;
  function hurt(n,why){
    if(t||!(n>0))return;
    hp=hp-n>.01?hp-n:0;on('hurt',{n,why});if(!hp){t=1e-6;on('dead',{n,why});}
  }
  function reset(){hp=R.FULL;t=held=owed=0;mends=false;}
  return {full:R.FULL,hurt,reset,get hp(){return hp;},get t(){return t;},get dead(){return t>0;},
    die(why){hurt(hp,why);},heal(){if(!t)hp=R.FULL;},
    // Each step: on: you are in the bubble. mends: some of it comes back just now.
    mend(on,dt){mends=!!on&&!t&&hp<R.FULL;if(mends)hp=min(R.FULL,hp+R.MEND*dt);if(hp>=R.FULL)mends=false;},get mends(){return mends;},
    // Each step: n creatures hold you. They bite, all together, every NIP s.
    bitten(n,dt){
      if(!n||t){held=owed=0;return;}
      owed+=n*R.BITE*dt;held+=dt;if(held>=R.NIP-1e-9){const q=owed;held=owed=0;hurt(q,'bite');}
    },
    step(dt){if(t&&(t+=dt)>=R.OVER){reset();over();}}};
}

// YOU DIED: the dark that comes over the picture, and its words. show(t: s since you died (0: you live), light: 1..0: how dark it still is after the new start, fast: at once).
function youDied(){
  const R=healthRules,css=document.createElement('style');
  css.textContent=`/* Dead: nothing else on the screen: no bars, cards, notes, keys. */
body.you-died>:is(aside,div):not(#youDied,#showcase,#boom,#heat,#notice){opacity:0!important;transition:opacity .3s!important}
#youDied{position:fixed;inset:0;display:grid;place-items:center;background:#050303;pointer-events:none;opacity:0;color:#ff9466;font:400 calc(var(--u)*48)/calc(var(--u)*50) 'Thin Title',Arial,sans-serif;text-transform:uppercase}`;
  document.head.appendChild(css);
  const dark=document.createElement('div');dark.id='youDied';dark.textContent='You died';document.body.insertBefore(dark,document.getElementById('showcase')||document.querySelector('main'));
  return {show(t,light,fast=false){document.body.classList.toggle('you-died',t>0);dark.style.opacity=(t?Math.min(1,t/(fast?.06:R.DARK)):light).toFixed(2);dark.style.color=t>R.WORDS?'':'transparent';}};
}

// room: a room's play (tutorial-rooms.js: journeyRoom, with remains.js over it): part: the one you are in, over(i): it starts over.
function healthRoom(p,fight,level,room){
  const R=healthRules,{min,max,sin}=Math,{climb,cover,pack,pouch}=room;
  // at: the part to start over: the farthest you have been in, also if you die on the way back; met: the parts you have been in; edge, red: the red edge: how strong, s left; light: s until it is light again.
  let at=0,met=new Set([room.part||0]),shut=false,hurts=0,edge=0,red=0,light=0,clock=0;
  const health=level.health=bodyHealth({over:()=>over(at),on(e,{n,why}){
    if(e==='hurt'){hurts++;edge=max(R.shows(n),edge*min(1,red/R.EDGE));red=R.EDGE;if(typeof audio!=='undefined'&&audio.hurt)audio.hurt(R.shows(n));return;}
    // Dead: nothing holds you any more.
    at=why==='depth'?1:Math.max(room.part||0,...met);if(climb.active)climb.fling({x:0,y:0,z:0});if(room.sticks)room.sticks.drop();
  }});
  level.hurt=health.hurt;
  const blown=level.blown;level.blown=(c,r)=>{if(blown)blown(c,r);health.hurt(R.bomb(c,p),'bomb');};

  // Part i from its start, with all your health; the climb as - does it.
  function over(i){
    if(cover&&cover.onYou()){for(const c of pack.list)if(c.st==='on')pack.shed(c,[p.x,p.y+1.4,p.z],[0,1,0]);cover.clear();}
    if(pouch){const n=pouch.state.left;pouch.reset();pouch.state.left=n;}// (No lit bomb comes along.)
    if(i)room.over(i);else{room.put(level.start);room.key('Minus');met.clear();}
    const S=level.swing;p.run=false;if(i===1&&S&&S.places)p.pitch=S.places[0].pitch;
    light=R.LIGHT;health.reset();
  }
  function key(code){
    if(health.dead)return code==='KeyM'?undefined:'eat';
    // (T starts the drill's tunnel over; elsewhere it only takes you back.)
    const i=room.part||0;if(code==='Minus'||code==='KeyT'&&i===4)health.reset();if(code==='Minus'&&!i)met.clear();
    if(code==='BracketLeft')met.clear();
    return room.key(code);
  }
  // Dead you fall and lie still.
  function body(dt){if(!health.dead)return room.body(dt);fight.trigger(false);return true;}
  function hold(dt){
    if(!health.dead)return room.hold(dt);
    // (Into the drill's shaft: down and down.)
    if(room.drill&&room.drill.course.fell)return room.drill.lie(dt);
    p.vy=max(-30,p.vy-R.GRAVITY*dt);if(climb.shift(p.vx*dt,p.vy*dt,p.vz*dt).down)p.vx=p.vy=p.vz=0;
  }
  function update(dt){
    clock+=dt;red=max(0,red-dt);light=max(0,light-dt);room.update(dt);
    const i=room.part||0,closed=!!room.shelter&&room.shelter.phase==='closed';
    if(!met.has(i)){met.add(i);health.heal();}
    if(closed&&!shut)health.heal();shut=closed;
    // (One bites as soon as you see it on you, not on its way up.)
    health.bitten(cover?(cover.seen||cover.onYou)():0,dt);
    // (The bubble holds you as long as there is one: crystal.js.)
    health.mend(typeof game!=='undefined'&&game&&game.crystal&&game.crystal.bubble,dt);health.step(dt);
  }

  // ---------- what is seen ----------
  const css=document.createElement('style');
  css.textContent=`#hurtEdge{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;opacity:0}`;
  document.head.appendChild(css);
  const add=(tag,id)=>{const e=document.createElement(tag);e.id=id;document.body.insertBefore(e,document.getElementById('showcase')||document.querySelector('main'));return e;},rim=add('canvas','hurtEdge'),dark=youDied();
  // The edge, drawn once: dark red in the picture's own pixels, fewer and fewer inwards.
  {const w=rim.width=480,h=rim.height=270,g=rim.getContext('2d'),q=g.createImageData(w,h),D=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=Math.abs(2*(x+.5)/w-1),b=Math.abs(2*(y+.5)/h-1),k=max(0,min(1,((a**4+b**4)**.25-.84)/.32)),i=4*(y*w+x);
      if(k*k*(3-2*k)>(D[y%4*4+x%4]+.5)/16){q.data[i]=98;q.data[i+1]=8;q.data[i+2]=7;q.data[i+3]=255;}
    }
    g.putImageData(q,0,0);}
  function view(camera){
    room.view(camera);const t=health.t;
    if(t){const k=min(1,t/.45);camera.position.y-=.95*k*k;camera.rotation.z+=.6*k;}
    rim.style.opacity=max(edge*min(1,1.5*red/R.EDGE),!t&&health.hp<R.LOW?.15+.06*sin(clock*4.4):0).toFixed(2);
    dark.show(t,light/R.LIGHT);
  }
  // landed(v): game.js, as you come down on the ground at v m/s, not off a wall or a rope. near.health: for its card (tutorial.js).
  return Object.assign(Object.create(room),{key,body,hold,update,view,over,mouse:(b,down)=>health.dead||room.mouse(b,down),landed(v){health.hurt(R.fall(v),'fall');},
    near:{...room.near,health:()=>hurts>0&&!health.dead}});
}
