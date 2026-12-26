'use strict';
// TEACHING: a card for a thing you come near, and on Tab the showcase: a video (recordings/tutorial/<id>.mp4) and how it works.
// The topics, their words and which card comes when: tutorialRules (tutorial.js).
// teachRules: what each test room teaches and its own words; pure (Node-tested). teachPage: the cards and the showcase, for the
// tutorial and the test rooms. teachNear: what is near and seen. teachRoom: a test room's play with them, over the whole room's.

// ---------- rules (pure, Node-testable) ----------
const teachRules=(()=>{
  // The first topic of each: its page opens by itself, the first time you are ever in the room.
  const ROOMS={climb:['grip','ledge','run','energy','crystal','bubble','creature'],bomb:['bomb','creature'],safe:['shield','upgrade','rifle'],rope:['stick','swing'],worm:['worm'],turret:['turret','creature'],spikes:['spikes','creature'],flower:['flower','creature'],diamond:['diamond','creature'],chute:['chute'],giant:['giant'],horse:['horse','chute'],ring:['ring','chute'],wheel:['wheel']};
  const k=s=>s.split(' ').map(q=>`<kbd>${q}</kbd>`).join('');
  // Where the tutorial's words are not true in the room: line: the card's; 0, 1, 2: that line of the help. (clip: another video.)
  const WORDS={
    climb:{
      bubble:{2:'Here it costs nothing.'},
      creature:{0:'Come close and it wakes, <em>jumps on you and drains your energy.</em>'}},
    bomb:{
      bomb:{line:`${k('B')}: a bomb in hand. Click: light, then throw.`,0:'Lit, it ticks, then breaks metal, rock and creatures.',1:`${k('B')}: in hand. Click: light, then throw.`,2:'It bounces off walls. Here you never run out.'},
      creature:{0:'They come out of holes in the walls, <em>many at once.</em>',2:`A bomb kills many. All dead? ${k('G')}: more.`,clip:'room-creatures'}},
    safe:{
      shield:{2:'After a minute it breaks. <em>Get out before they come in.</em>',clip:'room-shield'},
      rifle:{0:'It lies on the rack, with other weapons.',2:`${k('3')}: in hand. ${k('1')}: pickaxes. Another goes back on the rack.`}},
    rope:{
      stick:{line:`${k('X')}: a rope stick in hand. Click: throw it.`,1:`${k('X')}: one in hand. Click: throw it.`,2:'Here you never run out. <em>Fall, and you start over.</em>'}},
    worm:{
      worm:{2:`${k('B')}: <em>a bomb kills it in the rock too.</em>`}},
    spikes:{
      creature:{0:'Come close and it wakes, <em>jumps on you and drains your energy.</em>',2:`${k('G')}: all three, awake. Lure them over the spikes.`}},
    flower:{
      flower:{2:`${k('G')}: creatures. It eats one and rests: walk past.`},
      creature:{0:'Come close and it wakes, <em>jumps on you and drains your energy.</em>',2:`${k('G')}: all three, awake. Lure them to a flower.`}},
    diamond:{
      creature:{0:'They come out of the hole, wave after wave, <em>and jump on you.</em>'}},
    // (P: watching, instead of playing.)
    giant:{
      giant:{2:`<em>His step tears you off.</em> Click: catch. ${k('P')}: watch three bots.`}},
    turret:{
      turret:{line:`Turret: ${k('3')} in hand. Click: put it down.`,0:'It shoots by itself what comes near.',1:`${k('3')}: in hand. Click: put it down. ${k('E')}: take it back.`,2:'Here it never runs out.'},
      creature:{0:'They come out of holes in the walls, <em>many at once.</em>',2:`All dead? ${k('G')}: more.`}}};
  function topic(room,id){
    const q=tutorialRules.topic(id),w=(WORDS[room]||{})[id];
    return w?{...q,...w,text:q.text.map((s,i)=>w[i]??s)}:q;
  }
  // The room's own lines (by their id on the page), and those that say what a card says: silent as long as it is there.
  const LINES=['climbHint','safeHud','safePrompt'],SAME={grip:/hold ½ s: grip the wall/,energy:/your energy is gone/,crystal:/^Blue crystal/,creature:/^It wakes/,bomb:/take out a bomb/,
    shield:/^SAFE SPOT ABOVE/,upgrade:/under a screen|PLACE A CRYSTAL/,rifle:/TAKE ASSAULT RIFLE/,stick:/rope stick · throw/,swing:/swing · Shift up/,worm:/^It digs around/,turret:/take the turret in hand/,spikes:/^Grip one of the four/,flower:/^Go near one/,diamond:/^Five big diamonds|pull it out/,chute:/^Step off the edge/};
  const same=(id,text)=>!!SAME[id]&&SAME[id].test(text);
  // Of those near, the page Tab opens: the danger first; else what is less often near, the later one.
  const match=near=>near.reduce((a,id)=>a&&tutorialRules.topic(a).first>tutorialRules.topic(id).first?a:id,null);
  return {ROOMS,WORDS,LINES,topic,same,match};
})();

// ---------- the page: the cards and the showcase ----------
// order: the topics, pages(): those that have a page here; read(): those A and D go round; topic(id): its words; halt(): the game
// stands still; after(): as a page closes: true: the card that comes now is seen to.
function teachPage(p,{order,pages,read,topic,halt,after=()=>false}){
  const T=tutorialRules,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const css=document.createElement('style');
  css.textContent=`/* Look A of docs/concepts/word-style: thin letters, no box; the dark behind them comes in pixel by pixel. All in whole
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
.card>div{position:relative;display:flex;align-items:center;gap:calc(var(--u)*12);max-width:calc(100vw - var(--u)*32);animation:cardIn .3s ease-out}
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
body.reading :is(#safeHud,#safePrompt,#safeItems,#bombWave),.told{visibility:hidden}`;
  document.head.appendChild(css);
  const panel=document.createElement('div');panel.id='showcase';panel.innerHTML='<div class="box"><div class="two"><div class="film"><video muted loop playsinline preload="auto"></video><span>Video soon</span></div><div><h2></h2><p class="what"></p><h3>You can</h3><ul></ul></div></div><div class="row"><kbd>A</kbd><div class="list"></div><kbd>D</kbd><span><kbd>Tab</kbd> go on</span></div></div>';document.body.appendChild(panel);
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>Tab</kbd> Show me how it works</span>');
  const $=q=>panel.querySelector(q),film=$('.film'),video=$('video');
  video.muted=true;

  // ---------- the showcase ----------
  // open: the topic shown, or null. The game stands still while it is (game.js: frozen). since: when it opened by itself:
  // the press that skipped the waking, made twice, must not close it unseen.
  const cards=T.cards();
  // auto: this one opened by itself: its card stays a while after it. (shown: the ones that have.)
  let open=null,since=-1e9,auto=false,view0=null,art=null,pushed=0;const shown=new Set();
  function fill(id){
    const q=topic(id);open=id;cards.meet(id);
    $('h2').textContent=q.title;$('.what').innerHTML=q.text[0];$('ul').innerHTML=q.text.slice(1).map((s,i)=>`<li${i+1===q.key?' class="key"':''}>${s}</li>`).join('');
    $('.list').innerHTML=pages().map(i=>`<b class="${cards.met.includes(i)?'met':''}${i===id?' on':''}"></b>`).join('');
    film.classList.remove('on','soon');video.src='recordings/tutorial/'+(q.clip||id)+'.mp4';
    const r=video.play();if(r)r.catch(()=>{});
  }
  video.addEventListener('playing',()=>film.classList.add('on'));
  video.addEventListener('error',()=>{if(open&&video.hasAttribute('src'))film.classList.add('soon');});
  function show(id,self=false){
    auto=self;shown.add(id);
    halt();if(typeof audio!=='undefined')audio.scrape(0);
    if(typeof game!=='undefined'&&game)game.keys.clear();
    p.jumpWait=0;view0={yaw:p.yaw,pitch:p.pitch};since=self?performance.now():-1e9;
    fill(id);panel.classList.add('on');document.body.classList.add('reading');say('climbPeak');
  }
  function close(){
    if(!open)return;
    const id=open;open=null;panel.classList.remove('on');document.body.classList.remove('reading');video.pause();video.removeAttribute('src');video.load();
    if(typeof game!=='undefined'&&game)game.keys.clear();
    if(!after()){if(auto)cards.over(id);else cards.read();}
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
      art.el.innerHTML='<div><p>'+topic(q.id).line+'</p><span><kbd>Tab</kbd> show me</span></div>';
      document.body.insertBefore(art.el,panel);say('cardNote');
    }
    else if(q.t>=T.MID&&!art.side){art.side=true;art.el.classList.add('side');}
  }
  // While a page is open: its keys, and a click closes it.
  function key(code){
    if(code==='Tab'||code==='Space')shut();
    // (Not the A or D you were walking with as it opened by itself.)
    else if(performance.now()-since>400&&(code==='KeyA'||code==='ArrowLeft'||code==='KeyD'||code==='ArrowRight')){const id=T.turn(read(),open,code==='KeyA'||code==='ArrowLeft'?-1:1,order);if(id!==open){fill(id);say('climbTick');}}
    return code==='KeyM'?undefined:'eat';
  }
  function mouse(down){if(down)shut();return true;}
  // view: where you looked as it opened.
  return {cards,panel,shown,show,close,drawCard,key,mouse,get open(){return open;},get view(){return view0;}};
}

// ---------- what is near ----------
// look(): your eye now; seen(id, places): one of them is near enough for this card and in view; near: the things of any room that is
// climbed: true while its thing is near and seen (or going on).
function teachNear(p,level,{climb,pack}){
  const T=tutorialRules,{sin,cos,hypot}=Math;
  const eye=[0,0,0],dir=[0,0,0],ray={origin:{},direction:{}};
  const clear=(o,d,far)=>{Object.assign(ray.origin,{x:o[0],y:o[1],z:o[2]});Object.assign(ray.direction,{x:d[0],y:d[1],z:d[2]});return level.rayDistance(ray)>=far-.3;};
  const seen=(id,list)=>list.some(a=>T.sees(eye,dir,a,T.NEAR[id]+(id==='creature'?1:0),clear));
  const out=q=>[q.x+q.n[0]*.25,q.y+q.n[1]*.25,q.z+q.n[2]*.25];
  function look(){
    const y=p.y+(p.eye||climbRules.EYE);eye[0]=p.x;eye[1]=y;eye[2]=p.z;
    dir[0]=-sin(p.yaw)*cos(p.pitch);dir[1]=sin(p.pitch);dir[2]=-cos(p.yaw)*cos(p.pitch);
  }
  return {look,seen,near:{
      grip:()=>p.ground&&climb.aim().ok,
      ledge:()=>!!climb.state.ledge,
      // On foot up on a ledge, before the gap asks for it.
      run:()=>p.ground&&p.y>2&&!p.run&&hypot(p.vx,p.vz)>2,
      energy:()=>climb.state.stam<T.LOW,
      crystal:()=>seen('crystal',level.clusters.filter(c=>!c.gone).map(out)),
      // (As far as its waking counts it: from your middle.)
      creature:()=>seen('creature',pack.list.filter(c=>(c.st==='sleep'||c.st==='warn')&&hypot(c.pos[0]-p.x,c.pos[1]-p.y-.95,c.pos[2]-p.z)<=T.NEAR.creature).map(c=>{const q=pack.where(c);return [q[0]+c.n[0]*.3,q[1]+c.n[1]*.3,q[2]+c.n[2]*.3];})),
  }};
}

// ---------- a test room's play with them (game.js: update, key, mouse, look, halt, frozen) ----------
// of(seen): the room's own {near: as teachNear's, past(): the cards whose word has come true: they go}.
function teachRoom(p,fight,level,room,of){
  const T=tutorialRules,R=teachRules,ids=R.ROOMS[level.name],sight=teachNear(p,level,room),{near:own,past}=of(sight.seen),near={...sight.near,...own};
  const page=teachPage(p,{order:ids,pages:()=>ids,read:()=>ids,topic:id=>R.topic(level.name,id),halt(){room.halt();fight.trigger(false);if(typeof audio!=='undefined'&&audio.creatureFeet)audio.creatureFeet().hush();}}),{cards}=page;
  // Remembered in this browser; one that refuses it: once per page.
  const KEY='cinderfall.taught.'+level.name;let first=true;try{first=!localStorage.getItem(KEY);}catch{}
  const now=()=>{sight.look();return ids.filter(id=>near[id]());};
  let look=.15,there=[],told=null,fade=0;
  function update(dt){
    room.update(dt);
    if((look-=dt)<=0){look=.15;there=now().filter(id=>!cards.met.includes(id));if(first&&p.ground){first=false;try{localStorage.setItem(KEY,'1');}catch{}page.show(ids[0],true);return;}}
    for(const id of past())cards.done(id);
    cards.step(dt,there.filter(id=>!cards.met.includes(id)));page.drawCard();
    if(cards.now){told=cards.now.id;fade=T.FADE;}else if((fade-=dt)<=0)told=null;
    for(const id of R.LINES){const e=document.getElementById(id);if(e)e.classList.toggle('told',R.same(told,e.textContent));}
  }
  function key(code){
    if(page.open)return page.key(code);
    if(code==='Tab'){page.show(cards.now?cards.now.id:R.match(now())||ids[0]);return 'eat';}
    return room.key(code);
  }
  return {__proto__:room,update,key,cards,mouse:(button,down)=>page.open?page.mouse(down):room.mouse(button,down),
    // The mouse turns nothing while you read (game.js has turned the view already).
    look(dx,dy){if(page.open){Object.assign(p,page.view);fight.state.dx=fight.state.dy=0;}else room.look(dx,dy);},
    // The pause (Esc) closes the showcase: you come back into the game.
    halt(){room.halt();page.close();},
    get frozen(){return !!page.open;},get open(){return page.open;},get near(){return there;}};
}
