'use strict';
// TUTORIAL (?level=tutorial): the Climbing Room's cave by its own code (cave-room.js, climb-foes.js, climb-room.js), with
// a waking up before it, a card for each new thing you come near, and on Tab a showcase of it: a video and how it works.
// tutorialRules: the topics and their words, which card comes when, the wake-up's curves; pure (Node-tested).
// tutorialLevel: the level. tutorialRoom: the play, on top of climbFoes. The cards and the showcase themselves: teach.js.

// ---------- rules (pure, Node-testable) ----------
const tutorialRules=(()=>{
  const {min,max,abs,hypot,sin,cos}=Math;
  // A card comes at the bottom centre for MID s, takes GLIDE s to the bottom right and stays there SIDE s: SHOW in all;
  // it fades for FADE s; GAP: from its going to the next (s). LOW: the energy card comes under this. LOOK: "roughly in view":
  // the cosine off the view's middle. NEAR: how close a thing's card comes (m).
  const MID=3,GLIDE=.55,SIDE=5,SHOW=MID+GLIDE+SIDE,FADE=.6,GAP=2,LOW=40,LOOK=.8,NEAR={jump:3.8,gold:3.2,crack:3.2,spikes:4.5,flower:8,diamond:6,jar:5,bones:5,crystal:5,creature:9,bomb:6,bars:7,shield:13,upgrade:6,rifle:4.5,turret:1,drill:7,battle:1,legs:22,worm:12};

  // ---------- the topics ----------
  // first: 2: its card pushes another aside, 1: goes before those that wait, 0: in the order they came near.
  // The numbers are the game's own, read when asked for.
  // OPENS: the first thing of each room: its showcase opens by itself, once, as the climbing one does after the waking.
  const OPENS=['stick','bomb','shield','turret','drill'];
  // KEYS: s on a rope with its keys on the screen, before you know them.
  const KEYS=15;
  let made=null;
  function topics(){
    if(made)return made;
    // text: first what happens, then what you can do: one to three short lines, no numbers to learn (the owner's rule).
    // '*' before a line: the important one, highlighted, one a topic. <em>: a danger, coloured.
    const R=climbRules,COST=upgradeRules.COST,k=s=>s.split(' ').map(q=>`<kbd>${q}</kbd>`).join('');
    const T=[
      ['grip','Climbing',0,'Hold a mouse button half a second: grip the wall.',[
        'Your pickaxes hold you. <em>Hanging costs energy.</em>',
        '*Hold a mouse button, let go: grip. One hand after the other.',
        `${k('W A S D')}: move.`,
        'Stuck pickaxe: hold to move it, click to let go.']],
      ['ledge','Ledges',1,`Glowing edge: ${k('Space')} climbs up.`,[
        'The edge of a ledge glows when you can reach it.',
        `*${k('Space')}: climb onto it and rest.`]],
      ['run','Running',0,`Tap ${k('Shift')}: run.`,[
        'Running is faster, and you jump farther.',
        `*Tap ${k('Shift')}: run. Tap it again: walk.`,
        `${k('Ctrl')} while you run: slide.`]],
      ['jump','The gap',0,`${k('Shift')} to run, ${k('Space')} to jump.`,[
        'The bridge is broken. <em>A deep fall hurts.</em>',
        `*Tap ${k('Shift')}, run, then ${k('Space')}: jump over it.`,
        `${k('Space')} on a wall: jump off it.`]],
      ['energy','Energy',1,'The bar is your energy. Stand on a ledge to fill it.',[
        'Hanging and jumping empty the bar. <em>At zero you slide down.</em>',
        '*Stand on a ledge: it fills again.']],
      ['health','Health',1,'The red bar is your health. At zero this part starts over.',[
        'Bites, deep falls and your bombs hurt. <em>At zero this part starts over.</em>',
        `*${k('Q')}: a bubble heals you. A safe room does too.`,
        'Falling, click at a wall: caught, it costs nothing.']],
      ['gold','Gold rock',0,'Gold rock: pickaxes bounce off.',[
        '<em>No pickaxe holds in gold.</em>',
        '*Grip the grey stone beside it.']],
      ['crack','Cracked rock',0,`Cracked rock breaks after ${R.BREAK} seconds.`,[
        'Cracked rock <em>breaks soon</em> after you grip it.',
        '*Move on fast, or grip the grey stone.']],
      ['spikes','The wall that stabs',1,'It rattles? Get off it!',[
        'Red buds, holes, burrs, cut canes: <em>spikes behind them.</em>',
        '*It rattles: move on, or let go.',
        'Stabbed, you fall: click to catch the wall.',
        'Creatures die on it too.']],
      ['flower','The man-eating flower',1,'Flower: keep away from it, or run past.',[
        'Come near and it wakes. <em>Too close, it eats you.</em>',
        '*It draws back? Run, fast!',
        'It eats creatures too. Full, it rests: walk past.',
        'A hit shuts its mouth for a moment.']],
      ['diamond','The big diamond',1,`Big diamond: hold ${k('E')} to pull it out.`,[
        'It plugs a hole. Out it comes: <em>so do creatures, two waves.</em>',
        `*Hold ${k('E')}: pull. ${k('E')} again: put it down, and fight.`,
        `In a safe room it is worth 5 crystals.`]],
      ['jar','Jars and the handgun',0,`Clay jar: hit it, or shoot it with ${k('F')}.`,[
        'A jar breaks when you hit it or shoot it.',
        `*${k('F')}: shoot, even while you hang on a wall.`,
        'Quick click: use the pickaxe.',
        `${k('2')}: gun in hand. ${k('1')}: pickaxes.`]],
      ['bones','Old bones',0,'Old bones: hit them, some climbers carried crystals.',[
        'Climbers who did not make it. Hit, they fall apart.',
        '*Hit or shoot them, and jars too: some hold a blue crystal.',
        'Walk over the crystal: it is yours.']],
      ['crystal','Blue crystal',0,'Blue crystal: three quick clicks mine it.',[
        `${COST} crystals buy an upgrade in a safe room.`,
        '*Click it quickly three times: it is yours.']],
      ['bubble','The bubble',0,`${k('Q')}: a bubble. Creatures stay out, you stay in.`,[
        'It throws creatures off you and keeps them out, until it bursts.',
        `*${k('Q')}, also on a wall: let go and rest on it.`,
        '<em>Your health comes back.</em> It costs a crystal.']],
      ['creature','Creatures',2,`Creature: hit it with a quick click, or shoot it with ${k('F')}.`,[
        'Come close and it wakes, <em>jumps on you, bites and drains your energy.</em>',
        `*Quick click: hit it. ${k('F')}: shoot it, even from a wall.`,
        `On you: shake the mouse or tap ${k('Space')}.`]],
      ['stick','Rope stick',1,`${k('E')} takes the rope sticks. ${k('X')}: one in hand.`,[
        'A spear on a rope: throw it and swing.',
        `*${k('E')}: take them. ${k('X')}: one in hand. Click: throw it.`,
        'They take no place in your bag. <em>Fall, and you start over.</em>']],
      ['swing','Swinging',1,`${k('WASD')} swing, ${k('Shift')} up, ${k('Ctrl')} down, ${k('Space')} off.`,[
        'The rope holds you when you step off.',
        `*${k('W A S D')}: swing that way. ${k('Space')} at the far end: let go.`,
        `${k('Shift')}: up the rope. ${k('Ctrl')}: down.`,
        `${k('Space')} at a glowing edge: onto it.`]],
      ['runjump','Run, jump, catch',1,'Run, jump, and catch the wall with a click.',[
        'The gap is wide, and no rope holds here.',
        `*${k('Shift')}, run, ${k('Space')}: jump. Click: catch the wall.`,
        'Then climb with both pickaxes, one over the other.']],
      ['chute','The parachute',1,'Step off: your parachute opens by itself.',[
        'Fall deep, and it opens by itself. No landing hurts.',
        `*${k('W A S D')}: steer, to a ledge or a wall.`,
        `Click at a wall: catch it. ${k('Space')}: fold it, and drop.`]],
      ['giant','The walking giant',1,'He moves, and you slide the other way.',[
        'His foot goes up, ahead, down. Then he stands: climb.',
        '*Before he moves: hold on with both pickaxes, also at rest.',
        '<em>His step can tear you off.</em> Click: catch the wall.']],
      ['horse','The wind horse',1,`${k('4')}: call your horse.`,[
        'As fast as the wind.',
        `*${k('4')}: call it, send it away. ${k('E')}: get on, off.`,
        `${k('W')} faster, ${k('S')} slower, ${k('A D')} turn. ${k('Shift')}: a burst.`,
        `${k('Space')}: jump off. Click: catch.`]],
      ['ring','The wind ring',1,'Go into the ring: it throws you.',[
        'It winds up, throws you far, and a second ring sets you down.',
        `*Look round with the mouse. ${k('W A S D')}: drift.`,
        'Nothing can hurt you on the way.']],
      ['wheel','The great wheel',1,'Each step he takes turns the wheel.',[
        'Brown iron holds your picks. Smooth green iron does not.',
        '*Stand between two teeth: it carries you up.',
        'The rod: cross while it is out.']],
      ['bomb','Bombs',1,`${k('E')} takes the bombs.`,[
        'Lit, it ticks, then breaks rock, bars and creatures.',
        `*${k('E')}: take them. ${k('B')}: in hand. Click: light, then throw.`,
        'It bounces off walls. All used? Five more.']],
      ['bars','Iron bars',0,'Iron bars: only a bomb breaks them.',[
        'Everything bounces off, a bomb too. Only its blast breaks them.',
        '*Light a bomb, wait until it ticks fast, then throw it.',
        'Some bars hide blue crystals.']],
      ['shield','Safe room',1,'Safe room: go in, its shield closes behind you.',[
        'The shield closes behind you. <em>Creatures cover it, none gets in.</em>',
        '*Go in and rest.',
        `${k('E')} at the mouth: open it, once you have the rifle.`]],
      ['upgrade','Upgrades',0,`Look at a screen, ${k('E')}: place a crystal.`,[
        `${COST} crystals under one screen buy what it shows. One a visit.`,
        `*Look at a screen, ${k('E')}: place a crystal.`,
        `${k('E')} at a placed crystal: take it back.`]],
      ['rifle','The rifle',2,`Rifle: ${k('E')} takes it. Hold the left button: fire.`,[
        'It lies on the rack. Without it the shield stays shut.',
        `*${k('E')} at the rack: take it. Hold the left button: fire.`,
        `${k('R')}: reload. ${k('2 3')}: what you carry. ${k('1')}: pickaxes.`]],
      ['turret','The turret',2,`Turret: ${k('2')} or ${k('3')} in hand. Click: put it down.`,[
        'It shoots what comes near, until empty.',
        `*${k('2')} or ${k('3')}: in hand. Click: put it down. ${k('E')}: take it back.`,
        'In your bag it fills up again. <em>The bag holds two.</em>']],
      ['drill','The drill',1,`Drill: ${k('E')} at its back starts it.`,[
        'It digs the way out. Now and then it stops.',
        `*${k('E')} at its back. Then ${k('E')} each time the spark is on the lit part.`,
        'Three hits start it. Follow it.']],
      ['battle','The fight',2,'They come over the bridge. Three on you: dead.',[
        'Slow and many. <em>Two hits kill one. Three on you: dead.</em>',
        `*Hold the left button: fire. ${k('R')}: reload.`,
        `On you: shake the mouse or tap ${k('Space')}.`]],
      ['legs','The big one',2,'The big one: shoot its legs off.',[
        'Slow, and it bites hard. <em>A red leg goes up: step back.</em>',
        '*A leg off: it crawls. Six hits in its middle: dead.']],
      ['worm','The worm',2,'Worm: shoot it as it jumps out.',[
        'It digs through the rock to you. No shot hurts it in there.',
        '*The rock swells: it jumps out. Any hit kills it.',
        '<em>A bomb kills it in the rock too.</em>']],
    ];
    return made=T.map(([id,title,first,line,text])=>({id,title,first,line,text:text.map(t=>t.replace(/^\*/,'')),key:text.findIndex(t=>t[0]==='*')}));
  }
  const IDS=['grip','ledge','run','jump','energy','health','gold','crack','spikes','flower','diamond','jar','bones','crystal','bubble','creature','stick','swing','runjump','chute','giant','horse','ring','wheel','bomb','bars','shield','upgrade','rifle','turret','drill','battle','legs','worm'];
  const topic=id=>topics().find(q=>q.id===id);

  // A thing at a, seen from eye along dir (unit, [x,y,z]): near enough, roughly in view, nothing before it
  // (clear(eye,way,metres)).
  function sees(eye,dir,a,range,clear){
    const x=a[0]-eye[0],y=a[1]-eye[1],z=a[2]-eye[2],d=hypot(x,y,z);
    if(d>range)return false;
    if(d<.3)return true;
    return (x*dir[0]+y*dir[1]+z*dir[2])/d>=LOOK&&clear(eye,[x/d,y/d,z/d],d);
  }

  // ---------- which card when ----------
  // now: {id, t, stay} or null; met: the topics met so far, in order; wait: s each has been near without its card;
  // owed: cards pushed aside, pushed: how many so far. step(dt,near): near: the topics whose thing is near and seen now; a card is always about
  // what is there now, so one that had no turn comes the next time. Returns the id of the card that comes in, or null.
  function cards(){
    const C={now:null,rest:0,met:[],wait:new Map(),owed:[],pushed:0};
    const meet=id=>{if(!C.met.includes(id))C.met.push(id);};
    function show(id,stay=false){C.now={id,t:0,stay};C.wait.delete(id);meet(id);return id;}
    const end=()=>{if(C.now){C.now=null;C.rest=GAP;}};
    function best(){
      let b=null,v=-1;
      for(const [id,t] of C.wait){const w=topic(id).first*1e6+t;if(w>v){v=w;b=id;}}
      return b;
    }
    function step(dt,near){
      for(const id of [...C.wait.keys()])if(!near.includes(id))C.wait.delete(id);
      for(const id of near)if(!C.met.includes(id))C.wait.set(id,(C.wait.get(id)||0)+dt);
      const b=best();
      if(C.now){
        C.now.t+=dt;
        if(b&&topic(b).first===2){C.owed.push(C.now);C.pushed++;return show(b);}
        if(!C.now.stay&&C.now.t>=SHOW)end();
        return null;
      }
      C.rest=max(0,C.rest-dt);
      if(C.rest>0)return null;
      if(C.owed.length){const q=C.owed.shift();return show(q.id,q.stay);}
      return b?show(b):null;
    }
    return Object.assign(C,{meet,show,step,
      // This card now; the one there comes again after it.
      over(id,stay=false){if(C.now){C.owed.push(C.now);C.pushed++;}return show(id,stay);},
      // Its showcase was read: the card goes, unless it stays until something is done.
      read(){if(C.now&&!C.now.stay)end();},
      done(id){C.owed=C.owed.filter(q=>q.id!==id);if(C.now&&C.now.id===id)end();}});
  }
  // The topic k further on among those met, from id; round at the ends. In the topics' order (order: a test room's own).
  function turn(met,id,k,order=IDS){const l=order.filter(q=>met.includes(q)||q===id),i=l.indexOf(id);return l[(i+k+l.length)%l.length];}

  // ---------- waking up ----------
  // A smooth line through [seconds, value]: no overshoot, still at both ends and at every turn.
  function track(keys){
    const n=keys.length,d=[],m=[0];
    for(let i=0;i<n-1;i++)d.push((keys[i+1][1]-keys[i][1])/(keys[i+1][0]-keys[i][0]));
    for(let i=1;i<n-1;i++)m.push(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
    m.push(0);
    return t=>{
      if(t<=keys[0][0])return keys[0][1];
      if(t>=keys[n-1][0])return keys[n-1][1];
      let i=0;while(t>keys[i+1][0])i++;
      const h=keys[i+1][0]-keys[i][0],u=(t-keys[i][0])/h,a=u*u*(3-2*u);
      return keys[i][1]*(1-a)+keys[i+1][1]*a+h*u*(1-u)*((1-u)*m[i]-u*m[i+1]);
    };
  }
  // WAKE: its length (s). The view as what is added to the view play starts with, so it ends exactly there: down and
  // back (m), yaw, pitch, roll (rad). lids: how far the eyes are open, blur: % of the screen's height.
  // reach, hold: per hand (left, right): 0 out of view .. 1 at its pick; 1 the pick on the ground .. 0 carried.
  const WAKE=5.6,line={
    down:[[0,1.5],[2.4,1.5],[3.1,1.4],[3.9,.86],[4.4,.8],[WAKE,0]],
    back:[[0,.85],[2.4,.85],[3.1,.78],[3.9,.46],[4.4,.38],[WAKE,0]],
    yaw:[[0,.3],[1.4,.2],[2.2,.12],[3,-.62],[3.3,-.62],[4,-.04],[4.5,.03],[WAKE,0]],
    pitch:[[0,1.06],[1.4,.98],[2.2,.9],[3,-.42],[3.3,-.46],[4,-1.02],[4.5,-.96],[WAKE,0]],
    roll:[[0,.13],[2.2,.08],[3,-.24],[3.3,-.24],[4,.05],[WAKE,0]],
    lids:[[0,0],[.45,0],[.95,.4],[1.2,.34],[1.42,0],[1.55,0],[2,.72],[2.2,.66],[2.36,.12],[2.42,.12],[2.85,1]],
    blur:[[0,2.4],[1.4,1.7],[2.4,.8],[3.3,0]],
    reach0:[[3.75,0],[4.3,1]],hold0:[[4.4,1],[5.3,0]],reach1:[[3.55,0],[4.1,1]],hold1:[[4.18,1],[5.1,0]]},curve={};
  for(const k in line)curve[k]=track(line[k]);
  const wake=t=>{const c=k=>curve[k](t);return {down:c('down'),back:c('back'),yaw:c('yaw'),pitch:c('pitch'),roll:c('roll'),lids:c('lids'),blur:c('blur'),reach:[c('reach0'),c('reach1')],hold:[c('hold0'),c('hold1')]};};
  // Where the two pickaxes lie: metres beside and before your feet, and how far each is turned outwards (rad).
  const PICKS=[{side:.5,ahead:.06,turn:.5},{side:.46,ahead:.16,turn:.22}];
  // [seconds, sound (audio.js), what it is given].
  const SOUNDS=[[.5,'foot',.25],[1.95,'gliderTug'],[3,'packRustle'],[4.1,'sackLand'],[4.12,'pickBite'],[4.34,'lootLand'],[4.36,'climbOut'],[5.1,'foot',.6],[5.4,'foot',.45]];
  // ---------- the end ----------
  // time: s of play since you woke; end: when all was done (-1: not yet); left: LEAVE s after it any key or click goes back
  // to the start menu. step(dt, over): over: all is done: 'end' once, 'leave' once, else null.
  const LEAVE=2.5;
  function course(){
    const C={time:0,end:-1,left:false};
    return Object.assign(C,{step(dt,over){
      C.time+=dt;
      if(C.end<0){if(!over)return null;C.end=C.time;return 'end';}
      if(C.left||C.time<=C.end+LEAVE)return null;
      C.left=true;return 'leave';
    },again(clock=true){if(clock)C.time=0;C.end=-1;C.left=false;}});
  }
  // What a key does then. on: from here one can go on to the giant: only Enter does it (a controller's A: gamepad.js); you still walk about and jump, sound on, off
  // (null: as ever); the others do nothing ('eat').
  const way=(on,code)=>!on?'menu':code==='Enter'?'giant':code==='Space'||code==='KeyM'?null:'eat';
  const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  return {MID,GLIDE,SIDE,SHOW,FADE,GAP,LOW,LOOK,NEAR,OPENS,KEYS,IDS,topics,topic,sees,cards,turn,track,WAKE,wake,PICKS,SOUNDS,LEAVE,course,way,time};
})();

// ---------- the level ----------
// The Climbing Room, made anew; its hints about places are left out here, the cards take their place.
// The tutorial is all five parts in one walk. SPANS: the ones that can also be played alone: which (journeyRules.PARTS, first
// and last), the title, what to do there, and its cards. on: its end leads on to the giant, as the whole tutorial's does.
const SPANS={
  part3:{span:[2,2],title:'TUTORIAL · PART 3',end:'Part 3 complete',goal:'Blow the bars open',note:'Bars that only bombs break. Crystals behind them.',cards:['bomb','bars']},
  part4:{span:[3,3],title:'TUTORIAL · PART 4',end:'Part 4 complete',goal:'Get to the safe room',note:'Rest, buy an upgrade, take the rifle and the turret.',cards:['shield','upgrade','rifle','turret']},
  part5:{span:[4,4],title:'TUTORIAL · PART 5',end:'Part 5 complete',goal:'Follow the drill out',note:'One way out. The drill stops, and they come over the bridge.',cards:['turret','drill','battle','legs','worm'],on:true}};
function tutorialLevel(name=typeof LEVEL==='undefined'?'tutorial':LEVEL){
  const level=climbLevel(),n=level.hints.length-5,only=SPANS[name];
  if(typeof journeyLevel!=='undefined')journeyLevel(level,only?only.span:undefined);
  for(let i=0;i<n;i++)level.hints[i]='';
  remainsSpots(level,remainsRules.CAVE);// skeletons and jars on the ground (remains.js)
  level.sleepers=[];// (No creatures in the climb: the owner's wish. The first ones are met at the safe room.)
  return Object.assign(level,{name:'tutorial',rules:true,title:'TUTORIAL',goal:'Climb to the top',note:'Wake up, learn to climb, get to the top. Tab shows how a thing works.',...level.words,
    ...only&&{name,title:only.title,goal:only.goal,note:only.note,only,start:{yaw:0,pitch:0,...journeyRules.PARTS[only.span[0]].at}},
    demo:(scene,p,fight)=>tutorialRoom(scene,p,fight,level)});
}

// ---------- the play (game.js: body, hold, mouse, key, look, view, render, update, halt, frozen) ----------
function tutorialRoom(scene,p,fight,level){
  const T=tutorialRules,{sin,cos,max,hypot}=Math,V=THREE.Vector3,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const room=remains(scene,p,fight,level,(level.far?journeyRoom:climbFoes)(scene,p,fight,level)),inner=healthRoom(p,fight,level,room),{climb,pack,arms}=inner;
  // Of climbFoes' three hints the crystal's is a card here; shaking off and waking creatures stay.
  level.hints[level.hints.findIndex(h=>h.startsWith('Blue crystal'))]='';
  document.body.classList.add('level-tutorial');const only=level.only,on=!!level.far&&(!only||!!only.on);// (only: a part played alone, SPANS; on: from its end one key leads to the giant)
  // (journey: skeletons and jars of the later rooms, when each is made.)
  level.placed=(q,list)=>inner.remains.add(list,{F:level.F,space:level.space,look:q.look},q.group);

  // ---------- the page ----------
  const page=teachPage(p,{order:T.IDS,pages:()=>T.IDS.filter(i=>parts.some(q=>q.near[i])),read:()=>cards.met,topic:T.topic,halt(){inner.halt();fight.trigger(false);},
    after(){if(!first||gripped)return false;first=false;cards.read();cards.show('grip',true);return true;}}),{cards,shown,show,close,drawCard}=page,due=[];
  const css=document.createElement('style');
  css.textContent=`body.waking aside,body.waking #climbHint{opacity:0!important}
#lids{position:fixed;inset:0;pointer-events:none;display:none}body.waking #lids{display:block}
#tutorialDone{position:fixed;left:round(50vw,1px);top:round(20vh,1px);width:max-content;transform:translateX(round(-50%,1px));text-align:center;pointer-events:none;opacity:0;transition:opacity .6s}.play #tutorialDone.on{opacity:1}
#tutorialDone h2{margin:0;font-size:calc(var(--u)*48);line-height:calc(var(--u)*50)}#tutorialDone p{margin:calc(var(--u)*5) 0 0}#tutorialDone h2+p{color:#ffd08a}
@media (max-aspect-ratio:17/10){#tutorialDone h2{font-size:calc(var(--u)*24);line-height:calc(var(--u)*26)}}
#tutorialDone .leave{opacity:0;transition:opacity .4s}#tutorialDone .leave.on{opacity:1}`;
  document.head.appendChild(css);
  const add=(id,html,before=null)=>{const e=document.createElement('div');e.id=id;e.innerHTML=html;document.body.insertBefore(e,before);return e;};
  const canvas=document.querySelector('canvas');
  const lids=add('lids','',document.querySelector('main')),done=add('tutorialDone','<h2>'+(only?only.end:'Tutorial complete')+'</h2><p></p>'+(on?'<p class="leave"><kbd>Enter</kbd>: go on into the night<br><kbd>Esc</kbd> or click: back to the menu</p>':level.far?'<p class="leave">Click or press a key: back to the menu</p>':'<p>Stay as long as you like. <kbd>Esc</kbd> to the menu</p>'),page.panel);

  // ---------- waking up ----------
  // Once per page. first: the climbing showcase, opened by itself after it, has not been closed yet.
  let waking=!only,wt=0,sound=0,first=!only,gripped=!!only;
  const picks=T.PICKS.map(()=>({at:new V(),n:new V(),up:new V()})),P={at:new V(),n:new V(),up:new V(),elbow:new V(),size:1},camQ=new THREE.Quaternion(),off=new V(),gq=new THREE.Quaternion();
  const FOV=Math.tan(35*Math.PI/180)/Math.tan(27.5*Math.PI/180),AXE=/^pick(Shaft|Tape|Bands|Head|Edge|Teeth)$/,hands=arms.arms.map(a=>a.axe.group.children.filter(c=>!AXE.test(c.name)));
  // The pickaxes on the ground, flat, their heads away from you: as if planted there (pickaxe.apply: a point for the
  // tip, the way its blade comes from, and its shaft's way up, which it leans .45 from).
  function layDown(){
    const s=p.yaw,ground=q=>q.setY(level.floorAt(q.x,q.z,p.y+.5)+.045);
    T.PICKS.forEach((q,i)=>{
      const m=i?1:-1,R=new V(cos(s)*m,0,-sin(s)*m),A=new V(-sin(s),0,-cos(s)),G=picks[i];
      const way=A.clone().multiplyScalar(cos(q.turn)).addScaledVector(R,sin(q.turn)),grip=ground(new V(p.x,0,p.z).addScaledVector(R,q.side).addScaledVector(A,q.ahead)),head=ground(grip.clone().addScaledVector(way,.5));
      const Y=head.sub(grip).normalize(),X=new V(0,1,0).addScaledVector(Y,-Y.y).normalize(),Z=new V().crossVectors(X,Y).multiplyScalar(m);// (the left one is mirrored)
      G.at.copy(grip).addScaledVector(Y,(pickaxe.TIP.y+.045)*FOV).addScaledVector(Z,pickaxe.TIP.z*FOV);
      G.n.copy(Z);G.up.copy(X).multiplyScalar(sin(.45)).addScaledVector(Y,cos(.45));
    });
  }
  // The view, from what play would show now (the camera as game.js and the room have just set it).
  function wakeView(camera){
    const w=T.wake(wt),s=p.yaw;
    camera.position.x+=sin(s)*w.back;camera.position.z+=cos(s)*w.back;camera.position.y-=w.down;
    camera.rotation.x+=w.pitch;camera.rotation.y+=w.yaw;camera.rotation.z+=w.roll;
    camera.updateMatrixWorld();camera.getWorldQuaternion(camQ).invert();
    inner.mark.show(null);
    for(const a of arms.arms){
      const i=a.i,m=i?1:-1,k=w.hold[i],G=picks[i],f=1+(1/FOV-1)*k,q=a.pose.map(c=>c.x);
      camera.worldToLocal(P.at.copy(G.at));P.n.copy(G.n).applyQuaternion(camQ);P.up.copy(G.up).applyQuaternion(camQ);
      P.at.x*=m;P.n.x*=m;P.up.x*=m;P.elbow.set(.34,-.62,.02);P.size=FOV;
      a.root.scale.set(1,1,1);a.root.updateMatrixWorld(true);
      a.axe.apply({pos:[q[0],q[1],q[2]],rot:[q[3],q[4],q[5]],hang:k,plant:0,shake:[0,0,0]},P,-1);
      // The hand comes to it from below the view.
      off.set(.06,-.75,.3).multiplyScalar(1-w.reach[i]).applyQuaternion(gq.copy(a.axe.group.quaternion).invert());
      for(const c of hands[i]){if(c.name==='pickGlove'||c.name==='pickFingers')c.position.copy(off);else c.position.add(off);c.visible=w.reach[i]>0;}
      a.root.scale.set(m*f,f,1);a.root.updateMatrixWorld(true);
    }
    const h=max(.5,w.lids*130);
    lids.style.background=`radial-gradient(ellipse 88vw ${h.toFixed(2)}vh at 50% 50%,transparent 70%,#050303e0 90%,#050303 100%)`;
    canvas.style.filter=w.blur>.01?`blur(${w.blur.toFixed(2)}vh)`:'';
  }
  function awake(){
    waking=false;canvas.style.filter='';document.body.classList.remove('waking');
    for(const h of hands)for(const c of h){c.visible=true;c.position.set(0,0,0);}
    show('grip',true);
  }
  function wakeStep(dt){
    if(!wt){layDown();document.body.classList.add('waking');}
    wt+=dt;
    for(;sound<T.SOUNDS.length&&T.SOUNDS[sound][0]<=wt;sound++){const [,k,...a]=T.SOUNDS[sound];say(k,...a);}
    if(wt>=T.WAKE)awake();
  }

  // ---------- what is near ----------
  const sight=teachNear(p,level,inner),{seen}=sight;
  const A=level.ARCH,gap=[...level.along(A,A.l/2)],GAP=[gap[0],A.y1+.2,gap[1]],patch=l=>l.filter(q=>q.r>=.12).map(q=>[q.c[0]+q.N[0]*.1,q.c[1]+q.N[1]*.1,q.c[2]+q.N[2]*.1]);
  const gold=patch(level.bronze),pale=patch(level.tiles);
  // The first part, the climb: its topics, each true while its thing is near and seen (or going on); over(): at its end.
  // A later part goes behind it in parts, with topics of its own.
  const parts=[{
    // (Of any room that is climbed: grip, ledge, run, energy, crystal, creature: teach.js.)
    near:{...sight.near,
      jump:()=>p.ground&&p.y>4.2&&p.y<7&&seen('jump',[GAP]),
      gold:()=>seen('gold',gold),
      crack:()=>seen('crack',pale),
      bones:()=>seen('bones',level.jars.filter(j=>j.bones&&j.whole).map(j=>[j.x,j.y,j.z])),
      jar:()=>seen('jar',level.jars.filter(j=>!j.bones&&j.whole).map(j=>[j.x,j.y,j.z])),
      bubble:()=>typeof game!=='undefined'&&!!game&&!!game.crystal&&game.crystal.state.stock>0,
    },
    over:()=>level.far?inner.ended():p.ground&&!p.onBubble&&p.y>level.LAND-.3,
  }];
  // The journey's things (tutorial-rooms.js): a card gives where its thing is, or false; the swinging place's say true.
  for(const [id,f] of Object.entries(inner.cards||{}))parts[0].near[id]=()=>{const a=f();return !!a&&seen(id,[a]);};
  Object.assign(parts[0].near,inner.near);
  // Alone, a part shows its own cards, and its rooms are there at once.
  if(only){for(const id in parts[0].near)if(id!=='health'&&!only.cards.includes(id))delete parts[0].near[id];level.build.finish(level.start);level.start.y=level.floorAt(level.start.x,level.start.z,level.start.y+.6);}
  let part=0,look=0,taught=0,near=[];const course=T.course();
  function around(){
    sight.look();const N=parts[Math.min(part,parts.length-1)].near;near=T.IDS.filter(id=>!cards.met.includes(id)&&N[id]&&N[id]());
  }

  // ---------- step, keys ----------
  function update(dt){
    inner.update(dt);
    if(waking)return wakeStep(dt);
    if((look-=dt)<=0){look=.15;around();for(const id of T.OPENS)if(near.includes(id)&&!shown.has(id)&&!due.includes(id))due.push(id);}
    if(due.length&&p.ground&&!page.open&&!(level.health&&level.health.dead)){show(due.shift(),true);return;}
    if(!gripped&&climb.state.hands.some(h=>h.st==='stuck'&&h.deep)){gripped=true;cards.done('grip');}
    // On a rope: its keys, while you hang on it, until you have seen them for KEYS s.
    const rope=parts[0].near.swing&&parts[0].near.swing(),keys=!!cards.now&&cards.now.id==='swing';
    if(rope&&taught<T.KEYS){taught+=dt;if(!keys){cards.done('stick');cards.over('swing',true);}}else if(keys&&cards.now.stay)cards.done('swing');
    // (What a card says has happened: it goes.)
    if(inner.past)for(const id of inner.past())cards.done(id);
    cards.step(dt,level.far&&course.end>=0?[]:near.filter(id=>!cards.met.includes(id)&&!due.includes(id)));drawCard();
    const e=course.step(dt,part<parts.length&&parts[part].over()&&++part===parts.length);
    if(e==='end'){done.children[1].textContent='Time '+T.time(course.end);done.classList.add('on');say('crystalDeploy');}
    if(!level.far){if(course.end>=0&&course.time>course.end+14)done.classList.remove('on');}
    else if(e==='leave')done.children[2].classList.add('on');
  }
  // The journey's way back to the start menu: the page anew, so that all is as at the first start.
  let going=false;const leaving=()=>!!level.far&&course.left;
  function menu(){if(going)return;going=true;game.pause();location.reload();}
  // Or on to the giant (journey.js): his level begins with the film (start.js), as the drill's hole is where you climb out there.
  function giant(){if(going)return;going=true;game.pause();location.href=new URL('?level=journey&from=tutorial',location.href).href;}
  function key(code){
    if(leaving()){const w=T.way(on,code);if(w==='menu')menu();if(w==='giant')giant();return w?'eat':undefined;}
    if(waking){awake();return 'eat';}
    if(page.open)return page.key(code);
    if(code==='Tab'){show(cards.now?cards.now.id:cards.met[cards.met.length-1]||(only?only.cards[0]:'grip'));return 'eat';}
    if(code==='Minus'){part=0;course.again(!!only||!inner.part);done.classList.remove('on');}
    return inner.key(code);
  }
  function mouse(button,down){
    if(leaving()){if(down)menu();return true;}
    if(waking){if(down)awake();return true;}
    if(page.open)return page.mouse(down);
    return inner.mouse(button,down);
  }
  return {__proto__:inner,update,key,mouse,cards,parts,
    // The mouse turns nothing while you wake or read (game.js has turned the view already).
    look(dx,dy){
      if(page.open||waking){const q=page.open?page.view:level.start;p.yaw=q.yaw;p.pitch=q.pitch;fight.state.dx=fight.state.dy=0;}
      else inner.look(dx,dy);
    },
    view(camera){inner.view(camera);if(waking&&wt>0)wakeView(camera);},
    // The pause (Esc) closes the showcase: you come back into the game.
    // At the end it goes to the menu for good.
    halt(){inner.halt();close();if(leaving()&&!game.active&&document.hasFocus())menu();},
    get frozen(){return !!page.open;},get waking(){return waking;},get open(){return page.open;},get wakeTime(){return wt;},get end(){return course.end;},get leads(){return on&&leaving();},get near(){return near;}};
}
