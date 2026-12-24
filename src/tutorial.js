'use strict';
// TUTORIAL (?level=tutorial): the Climbing Room's cave by its own code (cave-room.js, climb-foes.js, climb-room.js), with
// a waking up before it, a card for each new thing you come near, and on Tab a showcase of it: a video and how it works.
// tutorialRules: the topics and their words, which card comes when, the wake-up's curves; pure (Node-tested).
// tutorialLevel: the level. tutorialRoom: the play, on top of climbFoes. Videos: recordings/tutorial/<id>.mp4.

// ---------- rules (pure, Node-testable) ----------
const tutorialRules=(()=>{
  const {min,max,abs,hypot,sin,cos}=Math;
  // A card comes at the bottom centre for MID s, takes GLIDE s to the bottom right and stays there SIDE s: SHOW in all;
  // it fades for FADE s; GAP: from its going to the next (s). LOW: the energy card comes under this. LOOK: "roughly in view":
  // the cosine off the view's middle. NEAR: how close a thing's card comes (m).
  const MID=3,GLIDE=.55,SIDE=5,SHOW=MID+GLIDE+SIDE,FADE=.6,GAP=2,LOW=40,LOOK=.8,NEAR={jump:3.8,gold:3.2,crack:3.2,jar:5,bones:5,crystal:5,creature:9,bomb:6,bars:7,shield:13,upgrade:6,rifle:4.5,drill:7,battle:1,legs:22,worm:12};

  // ---------- the topics ----------
  // first: 2: its card pushes another aside, 1: goes before those that wait, 0: in the order they came near.
  // The numbers are the game's own, read when asked for.
  // OPENS: the first thing of each room: its showcase opens by itself, once, as the climbing one does after the waking.
  const OPENS=['stick','bomb','shield','drill'];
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
        'Your pickaxes hold you on the wall. <em>Hanging costs energy.</em>',
        '*Hold a mouse button: grip. One hand after the other.',
        `${k('W A S D')}: move on the wall.`,
        'Click a stuck pickaxe: let go.']],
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
        '*Go into a safe room: it heals you.',
        'Falling, click at a wall: caught, it costs nothing.']],
      ['gold','Gold rock',0,'Gold rock: pickaxes bounce off.',[
        '<em>No pickaxe holds in gold.</em>',
        '*Grip the grey stone beside it.']],
      ['crack','Cracked rock',0,`Cracked rock breaks after ${R.BREAK} seconds.`,[
        'Cracked rock <em>breaks soon</em> after you grip it.',
        '*Move on fast, or grip the grey stone.']],
      ['jar','Jars and the handgun',0,`Clay jar: hit it, or shoot it with ${k('F')}.`,[
        'A jar breaks when you hit it or shoot it.',
        `*${k('F')}: shoot, even while you hang on a wall.`,
        'Quick click: use the pickaxe.',
        `${k('2')}: gun in hand. ${k('1')}: pickaxe back.`]],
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
        'It costs a crystal.']],
      ['creature','Creatures',2,`Creature: hit it with a quick click, or shoot it with ${k('F')}.`,[
        'Come close and it wakes, <em>jumps on you, bites and drains your energy.</em>',
        `*Quick click: hit it. ${k('F')}: shoot it, even from a wall.`,
        `On you: shake the mouse or tap ${k('Space')}.`]],
      ['stick','Rope stick',1,`${k('E')} takes the rope sticks. ${k('3')}: one in hand.`,[
        'A spear on a rope: throw it and swing.',
        `*${k('E')}: take them. ${k('3')}: one in hand. Click: throw it.`,
        `Your bag holds one thing: ${k('E')} swaps it. <em>Fall, and you start over.</em>`]],
      ['swing','Swinging',1,`${k('WASD')} swing, ${k('Shift')} up, ${k('Ctrl')} down, ${k('Space')} off.`,[
        'The rope holds you when you step off.',
        `*${k('W A S D')}: swing that way. ${k('Space')} at the far end: let go.`,
        `${k('Shift')}: up the rope. ${k('Ctrl')}: down.`,
        `${k('Space')} at a glowing edge: onto it.`]],
      ['runjump','Run, jump, catch',1,'Run, jump, and catch the wall with a click.',[
        'The gap is wide, and no rope holds here.',
        `*${k('Shift')}, run, ${k('Space')}: jump. Click: catch the wall.`,
        'Then climb with both pickaxes, one over the other.']],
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
        `${k('R')}: reload. ${k('1')}: pickaxes. ${k('2')}: rifle.`]],
      ['drill','The drill',1,`Drill: ${k('E')} at its back starts it.`,[
        'It digs the way out. Now and then it stops.',
        `*${k('E')} at its back. Then ${k('E')} each time the spark is on the lit part.`,
        'Three hits start it. Follow it.']],
      ['battle','The fight',2,'They come over the bridge. Three on you: dead.',[
        'Creatures come over the bridge, slow and many. <em>Three on you: dead.</em>',
        `*Hold the left button: fire. ${k('R')}: reload.`,
        `On you: shake the mouse or tap ${k('Space')}.`]],
      ['legs','The big one',2,'The big one: shoot its legs off.',[
        'Slow, and it bites hard. <em>A red leg goes up: step back.</em>',
        '*A leg off: it crawls. Its middle: dead.']],
      ['worm','The worm',2,'Worm: shoot it as it jumps out.',[
        'It digs through the rock to you. In there nothing hurts it.',
        '*The rock swells: wait. It jumps out with its mouth open: shoot.',
        '<em>Too early or too late: it bites.</em>']],
    ];
    return made=T.map(([id,title,first,line,text])=>({id,title,first,line,text:text.map(t=>t.replace(/^\*/,'')),key:text.findIndex(t=>t[0]==='*')}));
  }
  const IDS=['grip','ledge','run','jump','energy','health','gold','crack','jar','bones','crystal','bubble','creature','stick','swing','runjump','bomb','bars','shield','upgrade','rifle','drill','battle','legs','worm'];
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
  // The topic k further on among those met, from id; round at the ends. In the topics' order.
  function turn(met,id,k){const l=IDS.filter(q=>met.includes(q)||q===id),i=l.indexOf(id);return l[(i+k+l.length)%l.length];}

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
  const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  return {MID,GLIDE,SIDE,SHOW,FADE,GAP,LOW,LOOK,NEAR,OPENS,KEYS,IDS,topics,topic,sees,cards,turn,track,WAKE,wake,PICKS,SOUNDS,LEAVE,course,time};
})();

// ---------- the level ----------
// The Climbing Room, made anew; its hints about places are left out here, the cards take their place.
// The tutorial is all five parts in one walk. SPANS: the ones that can also be played alone: which (journeyRules.PARTS, first
// and last), the title, what to do there, and its cards.
const SPANS={
  part3:{span:[2,2],title:'TUTORIAL · PART 3',end:'Part 3 complete',goal:'Blow the bars open',note:'Bars that only bombs break. Crystals behind them.',cards:['bomb','bars']},
  part4:{span:[3,3],title:'TUTORIAL · PART 4',end:'Part 4 complete',goal:'Get to the safe room',note:'Rest, buy an upgrade, take the rifle.',cards:['shield','upgrade','rifle']},
  part5:{span:[4,4],title:'TUTORIAL · PART 5',end:'Part 5 complete',goal:'Follow the drill out',note:'One way out. The drill stops, and they come over the bridge.',cards:['drill','battle','legs','worm']}};
function tutorialLevel(name=typeof LEVEL==='undefined'?'tutorial':LEVEL){
  const level=climbLevel(),n=level.hints.length-5,only=SPANS[name];
  if(typeof journeyLevel!=='undefined')journeyLevel(level,only?only.span:undefined);
  for(let i=0;i<n;i++)level.hints[i]='';
  remainsSpots(level,remainsRules.CAVE);// skeletons and jars on the ground (remains.js)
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
  document.body.classList.add('level-tutorial');const only=level.only;// (only: a part played alone, SPANS)
  // (journey: skeletons and jars of the later rooms, when each is made.)
  level.placed=(q,list)=>inner.remains.add(list,{F:level.F,space:level.space,look:q.look},q.group);

  // ---------- the page ----------
  const css=document.createElement('style');
  css.textContent=`body.waking aside,body.waking #climbHint{opacity:0!important}
#lids{position:fixed;inset:0;pointer-events:none;display:none}body.waking #lids{display:block}
/* Look A of docs/concepts/word-style: thin letters, no box; the dark behind them comes in pixel by pixel. All in whole
   letter pixels (--u, assets/pixel-font.js), and at whole pixels of the screen: between them letters blur. */
.card,#showcase,#tutorialDone,#journeyNote,.level-tutorial #safePrompt,#drillPrompt{font:400 calc(var(--u)*14)/calc(var(--u)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
.card kbd,#showcase kbd,#tutorialDone kbd,#journeyNote kbd,#drillPrompt kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u)*13);min-width:0;margin:0 calc(var(--u)*2);padding:var(--u) calc(var(--u)*3) 0 calc(var(--u)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u)*12);text-align:center;white-space:nowrap;box-shadow:0 calc(var(--u)*-1) #b98a5e,calc(var(--u)*-1) 0 #b98a5e,var(--u) 0 #b98a5e,0 var(--u) #b98a5e}
#showcase h2,#tutorialDone h2,#tutorialDone h2+p,#journeyNote{font:400 calc(var(--u)*24)/calc(var(--u)*26) 'Thin Title',Arial,sans-serif;text-transform:uppercase;color:#ffe8c8}
/* The band of dark behind a line. */
.card>div,#tutorialDone,#journeyNote,.level-tutorial #safePrompt,#drillPrompt{padding:calc(var(--u)*8) 0;background:#0b0705d8}
.card>div:before,.card>div:after,#tutorialDone:before,#tutorialDone:after,#journeyNote:before,#journeyNote:after,.level-tutorial #safePrompt:before,.level-tutorial #safePrompt:after,#drillPrompt:before,#drillPrompt:after{content:'';position:absolute;top:0;bottom:0;right:100%;width:calc(var(--u)*64);background:url(assets/thin-left.png) 0 0/calc(var(--u)*64) calc(var(--u)*8) repeat-y;image-rendering:pixelated}
.card>div:after,#tutorialDone:after,#journeyNote:after,.level-tutorial #safePrompt:after,#drillPrompt:after{right:auto;left:100%;background-image:url(assets/thin-right.png)}
/* A card stands at the bottom centre, over the bars and the bag (hud.js) and under the lowest a ledge's mark goes, then
   glides to the right (side), at the same height: lower, a long one would lie on the bar. Only transform and
   opacity move. */
.card{position:fixed;right:round(3.4vw,1px);bottom:var(--bars);pointer-events:none;transform:translateX(round(50% - 50vw + 3.4vw,1px));transition:transform ${T.GLIDE}s cubic-bezier(.4,0,.2,1),opacity ${T.FADE}s ease-in}
.card>div{position:relative;display:flex;align-items:center;gap:calc(var(--u)*12);max-width:calc(100vw - var(--u)*40);animation:cardIn .3s ease-out}
@keyframes cardIn{from{opacity:0;transform:translateY(calc(var(--u)*8))}}
.card.side{transform:none}.card.out{opacity:0}.card.quick{transition:opacity .15s}body:not(.play) .card,body.reading .card{visibility:hidden}
.card p{margin:0}.card span{white-space:nowrap;color:#ffd08a}
#showcase{position:fixed;inset:0;display:none;pointer-events:none;image-rendering:pixelated;background:url(assets/thin-top.png) 0 0/calc(var(--u)*8) calc(var(--u)*48) repeat-x,url(assets/thin-bottom.png) 0 100%/calc(var(--u)*8) calc(var(--u)*48) repeat-x,linear-gradient(#0b0705e2 0 0) 0 calc(var(--u)*48)/100% calc(100% - var(--u)*96) no-repeat}
.play #showcase.on{display:block}
/* --film: its width; a narrow window makes it smaller, not the letters. */
#showcase .box{--film:min(var(--u)*320,100vw - var(--u)*292);position:absolute;left:round(50vw,1px);top:round(50vh,1px);width:calc(var(--film) + var(--u)*276);transform:translate(round(-50%,1px),round(-50%,1px));animation:showIn .2s steps(5)}
@keyframes showIn{from{translate:0 calc(var(--u)*14);opacity:0}}@keyframes lineIn{from{transform:translateX(calc(var(--u)*8));opacity:0}}
#showcase .two{display:grid;grid-template-columns:var(--film) 1fr;gap:calc(var(--u)*13)}
#showcase .film{position:relative;height:round(var(--film)*.5625,1px);background:#060303}
#showcase video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;image-rendering:auto;opacity:0}#showcase .film.on video{opacity:1}
#showcase .film span{position:absolute;inset:0;display:none;place-items:center;text-transform:uppercase}#showcase .film.soon span{display:grid}
#showcase h2{margin:0 0 calc(var(--u)*8)}#showcase p,#showcase li{text-wrap:pretty}
#showcase .what{margin:0 0 calc(var(--u)*10)}#showcase em{font-style:normal;color:#ff9466}
#showcase h3{margin:0 0 calc(var(--u)*5);font:inherit;letter-spacing:calc(var(--u)*2);text-transform:uppercase;color:#b99c7c}
#showcase ul{margin:0;padding:0;list-style:none}#showcase li{position:relative;margin:0 0 calc(var(--u)*4);padding:0 0 0 calc(var(--u)*10);animation:lineIn .16s steps(4) backwards}
#showcase li:nth-child(2){animation-delay:.07s}#showcase li:nth-child(3){animation-delay:.14s}
#showcase li:before{content:'';position:absolute;left:0;top:calc(var(--u)*8);width:calc(var(--u)*4);height:var(--u);background:#b98a5e}
#showcase li.key{margin:0 0 calc(var(--u)*9);padding:calc(var(--u)*6) 0;border:solid #a8683a;border-width:var(--u) 0;color:#ffd08a}#showcase li.key:before{display:none}#showcase li.key kbd{color:#ffe3b8}
#showcase .row{display:flex;align-items:center;gap:calc(var(--u)*4);margin-top:calc(var(--u)*12);color:#cbb294}#showcase .row>span{margin-left:auto;white-space:nowrap}
#showcase .list{display:flex;gap:calc(var(--u)*3)}#showcase .list b{width:calc(var(--u)*8);height:var(--u);background:#5b4634}#showcase .list b.met{background:#b98a5e}#showcase .list b.on{background:#ffe8c8}
@media (prefers-reduced-motion:reduce){#showcase *,#showcase .box{animation:none!important}}
#tutorialDone{position:fixed;left:round(50vw,1px);top:round(20vh,1px);width:max-content;transform:translateX(round(-50%,1px));text-align:center;pointer-events:none;opacity:0;transition:opacity .6s}.play #tutorialDone.on{opacity:1}
#tutorialDone h2{margin:0;font-size:calc(var(--u)*48);line-height:calc(var(--u)*50)}#tutorialDone p{margin:calc(var(--u)*5) 0 0}#tutorialDone h2+p{color:#ffd08a}
@media (max-aspect-ratio:17/10){#tutorialDone h2{font-size:calc(var(--u)*24);line-height:calc(var(--u)*26)}}
#tutorialDone .leave{opacity:0;transition:opacity .4s}#tutorialDone .leave.on{opacity:1}`;
  document.head.appendChild(css);
  const add=(id,html,before=null)=>{const e=document.createElement('div');e.id=id;e.innerHTML=html;document.body.insertBefore(e,before);return e;};
  const canvas=document.querySelector('canvas');
  const lids=add('lids','',document.querySelector('main')),done=add('tutorialDone','<h2>'+(only?only.end:'Tutorial complete')+'</h2><p></p>'+(level.far?'<p class="leave">Click or press a key: back to the menu</p>':'<p>Stay as long as you like. <kbd>Esc</kbd> to the menu</p>'));
  const panel=add('showcase','<div class="box"><div class="two"><div class="film"><video muted loop playsinline preload="auto"></video><span>Video soon</span></div><div><h2></h2><p class="what"></p><h3>You can</h3><ul></ul></div></div><div class="row"><kbd>A</kbd><div class="list"></div><kbd>D</kbd><span><kbd>Tab</kbd> go on</span></div></div>');
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>Tab</kbd> Show me how it works</span>');
  const $=q=>panel.querySelector(q),film=$('.film'),video=$('video');
  video.muted=true;

  // ---------- the showcase ----------
  // open: the topic shown, or null. The game stands still while it is (game.js: frozen). since: when it opened by itself:
  // the press that skipped the waking, made twice, must not close it unseen.
  const cards=T.cards();
  // auto: this one opened by itself: its card stays a while after it. (shown: the ones that have.)
  let open=null,since=-1e9,auto=false,view0=null,art=null,pushed=0;const shown=new Set(),due=[];
  function fill(id){
    const q=T.topic(id);open=id;cards.meet(id);
    $('h2').textContent=q.title;$('.what').innerHTML=q.text[0];$('ul').innerHTML=q.text.slice(1).map((s,i)=>`<li${i+1===q.key?' class="key"':''}>${s}</li>`).join('');
    $('.list').innerHTML=T.IDS.filter(i=>parts.some(q=>q.near[i])).map(i=>`<b class="${cards.met.includes(i)?'met':''}${i===id?' on':''}"></b>`).join('');
    film.classList.remove('on','soon');video.src='recordings/tutorial/'+id+'.mp4';
    const r=video.play();if(r)r.catch(()=>{});
  }
  video.addEventListener('playing',()=>film.classList.add('on'));
  video.addEventListener('error',()=>{if(open&&video.hasAttribute('src'))film.classList.add('soon');});
  function show(id,self=false){
    auto=self;shown.add(id);
    inner.halt();if(typeof audio!=='undefined')audio.scrape(0);
    if(typeof game!=='undefined'&&game)game.keys.clear();
    p.jumpWait=0;view0={yaw:p.yaw,pitch:p.pitch};since=self?performance.now():-1e9;
    fill(id);panel.classList.add('on');document.body.classList.add('reading');say('climbPeak');
  }
  function close(){
    if(!open)return;
    const id=open;open=null;panel.classList.remove('on');document.body.classList.remove('reading');video.pause();video.removeAttribute('src');video.load();
    if(typeof game!=='undefined'&&game)game.keys.clear();
    if(first&&!gripped){first=false;cards.read();cards.show('grip',true);}else if(auto)cards.over(id);else cards.read();
    drawCard();
  }
  const shut=()=>{if(performance.now()-since>400){close();say('climbTick');}};
  // art: {id, el}: the card on the page. One that a creature pushed off the centre glides off at once, any other pushed one
  // is gone before the new one is there, the rest fade where they are.
  function drawCard(){
    const q=cards.now;
    if(art&&(!q||q.id!==art.id)){
      const {el}=art;if(cards.pushed!==pushed)el.classList.add(!art.side&&q&&q.id==='creature'?'side':'quick');
      art=null;el.classList.add('out');setTimeout(()=>el.remove(),T.FADE*1000+100);
    }
    pushed=cards.pushed;if(!q)return;
    if(!art){
      art={id:q.id,el:document.createElement('div')};art.el.className='card';
      art.el.innerHTML='<div><p>'+T.topic(q.id).line+'</p><span><kbd>Tab</kbd> show me</span></div>';
      document.body.insertBefore(art.el,panel);say('cardNote');
    }
    else if(q.t>=T.MID&&!art.side){art.side=true;art.el.classList.add('side');}
  }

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
  const eye=[0,0,0],dir=[0,0,0],ray={origin:{},direction:{}};
  const clear=(o,d,far)=>{Object.assign(ray.origin,{x:o[0],y:o[1],z:o[2]});Object.assign(ray.direction,{x:d[0],y:d[1],z:d[2]});return level.rayDistance(ray)>=far-.3;};
  const seen=(id,list)=>list.some(a=>T.sees(eye,dir,a,T.NEAR[id]+(id==='creature'?1:0),clear));
  const A=level.ARCH,gap=[...level.along(A,A.l/2)],GAP=[gap[0],A.y1+.2,gap[1]],out=q=>[q.x+q.n[0]*.25,q.y+q.n[1]*.25,q.z+q.n[2]*.25],patch=l=>l.filter(q=>q.r>=.12).map(q=>[q.c[0]+q.N[0]*.1,q.c[1]+q.N[1]*.1,q.c[2]+q.N[2]*.1]);
  const gold=patch(level.bronze),pale=patch(level.tiles);
  // The first part, the climb: its topics, each true while its thing is near and seen (or going on); over(): at its end.
  // A later part goes behind it in parts, with topics of its own.
  const parts=[{
    near:{
      grip:()=>p.ground&&climb.aim().ok,
      ledge:()=>!!climb.state.ledge,
      // On foot up on a ledge, before the gap asks for it.
      run:()=>p.ground&&p.y>2&&!p.run&&hypot(p.vx,p.vz)>2,
      jump:()=>p.ground&&p.y>4.2&&p.y<7&&seen('jump',[GAP]),
      energy:()=>climb.state.stam<T.LOW,
      gold:()=>seen('gold',gold),
      crack:()=>seen('crack',pale),
      bones:()=>seen('bones',level.jars.filter(j=>j.bones&&j.whole).map(j=>[j.x,j.y,j.z])),
      jar:()=>seen('jar',level.jars.filter(j=>!j.bones&&j.whole).map(j=>[j.x,j.y,j.z])),
      crystal:()=>seen('crystal',level.clusters.filter(c=>!c.gone).map(out)),
      bubble:()=>typeof game!=='undefined'&&!!game&&!!game.crystal&&game.crystal.state.stock>0,
      // (As far as its waking counts it: from your middle.)
      creature:()=>seen('creature',pack.list.filter(c=>(c.st==='sleep'||c.st==='warn')&&hypot(c.pos[0]-p.x,c.pos[1]-p.y-.95,c.pos[2]-p.z)<=T.NEAR.creature).map(c=>{const q=pack.where(c);return [q[0]+c.n[0]*.3,q[1]+c.n[1]*.3,q[2]+c.n[2]*.3];})),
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
    const y=p.y+(p.eye||climbRules.EYE);eye[0]=p.x;eye[1]=y;eye[2]=p.z;
    dir[0]=-sin(p.yaw)*cos(p.pitch);dir[1]=sin(p.pitch);dir[2]=-cos(p.yaw)*cos(p.pitch);
    const N=parts[Math.min(part,parts.length-1)].near;near=T.IDS.filter(id=>!cards.met.includes(id)&&N[id]&&N[id]());
  }

  // ---------- step, keys ----------
  function update(dt){
    inner.update(dt);
    if(waking)return wakeStep(dt);
    if((look-=dt)<=0){look=.15;around();for(const id of T.OPENS)if(near.includes(id)&&!shown.has(id)&&!due.includes(id))due.push(id);}
    if(due.length&&p.ground&&!open&&!(level.health&&level.health.dead)){show(due.shift(),true);return;}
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
  function key(code){
    if(leaving()){menu();return 'eat';}
    if(waking){awake();return 'eat';}
    if(open){
      if(code==='Tab'||code==='Space')shut();
      // (Not the A or D you were walking with as it opened by itself.)
      else if(performance.now()-since>400&&(code==='KeyA'||code==='ArrowLeft'||code==='KeyD'||code==='ArrowRight')){const id=T.turn(cards.met,open,code==='KeyA'||code==='ArrowLeft'?-1:1);if(id!==open){fill(id);say('climbTick');}}
      return code==='KeyM'?undefined:'eat';
    }
    if(code==='Tab'){show(cards.now?cards.now.id:cards.met[cards.met.length-1]||(only?only.cards[0]:'grip'));return 'eat';}
    if(code==='Minus'){part=0;course.again(!!only||!inner.part);done.classList.remove('on');}
    return inner.key(code);
  }
  function mouse(button,down){
    if(leaving()){if(down)menu();return true;}
    if(waking){if(down)awake();return true;}
    if(open){if(down)shut();return true;}
    return inner.mouse(button,down);
  }
  return {__proto__:inner,update,key,mouse,cards,parts,
    // The mouse turns nothing while you wake or read (game.js has turned the view already).
    look(dx,dy){
      if(open||waking){const q=open?view0:level.start;p.yaw=q.yaw;p.pitch=q.pitch;fight.state.dx=fight.state.dy=0;}
      else inner.look(dx,dy);
    },
    view(camera){inner.view(camera);if(waking&&wt>0)wakeView(camera);},
    // The pause (Esc) closes the showcase: you come back into the game.
    // At the end it goes to the menu for good.
    halt(){inner.halt();close();if(leaving()&&!game.active&&document.hasFocus())menu();},
    get frozen(){return !!open;},get waking(){return waking;},get open(){return open;},get wakeTime(){return wt;},get end(){return course.end;},get near(){return near;}};
}
