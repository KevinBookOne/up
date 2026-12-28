'use strict';
// THE CONTROLLER (gamepad). Read once a frame, it presses the keys and mouse buttons that you would, so that no level has to know
// of it; only the view it turns itself (game.js: look), and it starts and pauses. While it is what you used last, every key named
// on the screen is its button. Without one: a look every half second whether there is one, nothing else.
// padRules: the sticks, which button is which key where, what is held, the names; pure (Node-tested). padPlay: the browser's part.
// padNames: the names on the page.

// ---------- rules (pure, Node-testable) ----------
const padRules=(()=>{
  const {abs,hypot,min,max,PI}=Math;
  // In the browser's order ("standard mapping").
  const BUTTONS=['A','B','X','Y','LB','RB','LT','RT','Back','Start','L3','R3','Up','Down','Left','Right'];

  // ---- sticks and triggers ----
  // DEAD: of a stick's way nothing happens. USE: from here on it counts as used. WIDE, HIGH: degrees a second at the rim, sideways and
  // up and down; after LATE s there up to MORE times that. PIXEL: rad of the view for one pixel of the mouse (game.js: look).
  const DEAD=.15,USE=.5,WIDE=200,HIGH=130,LATE=.4,MORE=1.35,PIXEL=.00215;
  function stick(x,y,dead=DEAD){
    const l=hypot(x,y),m=max(0,min(1,(l-dead)/(1-dead)));return m?{x:x/l*m,y:y/l*m,m}:{x:0,y:0,m:0};
  }
  // How far the view turns in dt, in pixels of the mouse. s: {rim: s at the rim}.
  function look(s,x,y,dt,dead=DEAD){
    const q=stick(x,y,dead);s.rim=q.m>.95?s.rim+dt:q.m<.9?0:s.rim;if(!q.m)return [0,0];
    const v=(.22+.78*q.m*q.m)*(1+(MORE-1)*max(0,min(1,(s.rim-LATE)/.3)))*dt*PI/180/PIXEL;
    return [q.x*v*WIDE,q.y*v*HIGH];
  }
  // The left stick as keys, eight ways. was: the keys it holds: these it lets go of a little later than it takes new ones.
  const WALK=[['KeyW',0,-1],['KeyS',0,1],['KeyA',-1,0],['KeyD',1,0]];
  function walk(x,y,was=[],dead=DEAD){
    const q=stick(x,y,dead);if(q.m<(was.length?.12:.25))return [];
    return WALK.filter(([k,i,j])=>(q.x*i+q.y*j)/q.m>(was.includes(k)?.32:.42)).map(w=>w[0]);
  }
  // One way at a time, for menus.
  function flick(x,y,was=''){
    if(hypot(x,y)<(was?.35:.6))return '';
    return abs(x)>abs(y)*(was==='Left'||was==='Right'?.7:1.4)?x<0?'Left':'Right':y<0?'Up':'Down';
  }
  // (A finger that rests on it does nothing, and it need not go all the way.)
  const trigger=(v,was)=>v>(was?.2:.35);
  // A pad the browser does not know (mapping ''), numbered as Linux does it: the triggers and the cross are axes. The first twelve
  // buttons (LT and RT: their axes) and the right stick: of Linux's own driver for Xbox, for PlayStation, and of a PlayStation pad without it.
  const RAW={xbox:{b:[0,1,2,3,4,5,2,5,6,7,9,10],r:[3,4]},ps:{b:[0,1,3,2,4,5,2,5,8,9,11,12],r:[3,4]},plain:{b:[1,2,0,3,4,5,3,4,8,9,10,11],r:[2,5]}};
  // Which button of a PlayStation pad is its touchpad, -1: none here (on Linux it is a mouse of its own: padPlay).
  const touch=pad=>pad.mapping==='standard'?pad.buttons.length>17?17:-1:pad.buttons.length>13?13:-1;
  // Not a pad, though it is listed: what else such a controller has in it.
  const other=pad=>/motion sensors|touchpad/i.test(pad.id)||pad.buttons.length<10;
  // {b: the buttons, 0..1, l, r: the sticks} of a pad as the browser gives it.
  function read(pad){
    const at=i=>{const q=pad.buttons[i];return q?typeof q==='object'?q.value||+!!q.pressed:+q:0;},a=i=>pad.axes[i]||0,ps=/^ps/.test(kind(pad.id)),n=pad.buttons.length;
    let q;
    if(pad.mapping==='standard'||pad.axes.length<8)q={b:BUTTONS.map((_,i)=>at(i)),l:[a(0),a(1)],r:[a(2),a(3)]};
    else{
      const w=RAW[!ps?'xbox':n>13?'plain':'ps'];
      q={b:w.b.map((k,i)=>i===6||i===7?(a(k)+1)/2:at(k)).concat([a(7)<-.5,a(7)>.5,a(6)<-.5,a(6)>.5].map(Number)),l:[a(0),a(1)],r:w.r.map(a)};
    }
    // (A PlayStation pad's touchpad, pressed: as Create.)
    if(ps)q.b[8]=Math.max(q.b[8],at(touch(pad)));
    return q;
  }
  // Whether a pad has just been used: 2: by a new press, 1: by a trigger or a stick that goes past USE, 0. A stick that has never been
  // anywhere but at its end is not one: it is put in the middle.
  function use(){
    let was=0,first=true;const far=[true,true],live=[false,false];
    return {step(q){
      let now=0,used=0;q.b.forEach((v,i)=>{if(v>.5)now|=1<<i;});if(now&~was)used=now&~was&~192?2:1;was=now;// (192: LT, RT)
      [q.l,q.r].forEach((s,i)=>{const m=hypot(...s);if(m<USE)live[i]=true;if(!live[i]){s[0]=s[1]=0;return;}if(first)far[i]=false;if(m>USE&&!far[i]){far[i]=true;used=used||1;}else if(m<USE-.1)far[i]=false;});
      first=false;return used;
    }};
  }

  // ---- what a button does ----
  // Keys by their codes; M0, M2: the left and the right mouse button; !..: not a key (padPlay). KEYS: which button a key is, for the names.
  const PLAY={A:'Space',B:'ControlLeft',X:'KeyE',Y:'KeyR',LB:'KeyQ',RB:'KeyF',Back:'Tab',Start:'!pause',L3:'ShiftLeft',R3:'KeyX',Up:'Digit1',Down:'KeyB',Left:'Digit2',Right:'Digit3'},
    // (On a page, that stops the game, whatever you would press to play on closes it.)
    PAGE={A:'Space',B:'Space',X:'Space',Y:'Space',LT:'Space',RT:'Space',LB:'KeyA',RB:'KeyD',Left:'KeyA',Right:'KeyD',Back:'Tab',Start:'!pause'},
    MENU={A:'!enter',Start:'!go',Y:'!over',X:'!foes',Up:'!way',Down:'!way',Left:'!way',Right:'!way'},OFF={};
  // c: {mode: 'play', 'page' (Tab), 'menu' or 'off', rope: 0 none, 1 in hand on foot, 2 you hang on it, swap: RT is the left hand's
  // button, as that has something to shoot or throw in it, and you are on foot, leads: the tutorial is over: A goes on to the giant}.
  // auto: undefined: there is no autoplay here; true: it plays: then one stick pressed in does nothing, only both do.
  function action(n,c){
    if(c.mode!=='play')return ({page:PAGE,menu:MENU}[c.mode]||OFF)[n]||null;
    if(c.leads&&n==='A')return 'Enter';
    if(c.auto&&(n==='L3'||n==='R3'))return null;
    if(c.auto&&(n==='Left'||n==='Right'))return 'Arrow'+n;// (while it plays: the bot before, the next one)
    if(n==='LT')return c.swap?'M2':'M0';if(n==='RT')return c.swap?'M0':'M2';
    return c.rope&&n==='Up'?'ShiftLeft':c.rope===2&&n==='Down'?'ControlLeft':PLAY[n];
  }
  // LONG: the cross up, held so long (s), is key 4, where there is a horse to call (c.horse).
  const LONG=.4;
  // Your hands on it. step(q: as read gives it, or null, c, dt, dead) -> {keys: [[key, down]..] in order, does: what is no key, look: [x, y] px}.
  // A button keeps what it was pressed for; where that would mean something else it is let go, and counts again from its next press.
  function hands(){
    const was=BUTTONS.map(()=>false),held=BUTTONS.map(()=>null),on=new Set(),rim={rim:0},AGAIN=[.4,.12];
    let mode='',steps=[],way='',free=false,wait=0,both=false,tilt=false,long=0;
    function step(q,c,dt,dead=DEAD){
      const keys=[],does=[],want=new Set();let turn=[0,0];
      if(c.mode!==mode){for(const k of on)keys.push([k,false]);on.clear();held.fill(null);mode=c.mode;steps=[];way='';free=false;rim.rim=0;}
      if(q&&mode==='play'){
        steps=walk(...q.l,steps,dead);turn=look(rim,...q.r,dt,dead);
        // (Autoplay: both sticks pressed in. A stick still tilted from before does not take over, nor one that is just pressed in.)
        const now=q.b[10]>.5&&q.b[11]>.5;if(now&&!both&&c.auto!==undefined)does.push('auto');both=now;
        if(!c.auto)tilt=steps.length>0;else if(tilt||q.b[10]>.5){tilt=steps.length>0;steps=[];}
        for(const k of steps)want.add(k);
      }else steps=[];
      BUTTONS.forEach((n,i)=>{
        const v=q?q.b[i]:0,down=n==='LT'||n==='RT'?trigger(v,was[i]):v>.5,a=action(n,c);
        if(!down)held[i]=null;else if(!was[i]){held[i]=a;if(a&&a[0]==='!'&&a!=='!way')does.push(a.slice(1));}else if(held[i]!==a)held[i]=null;
        was[i]=down;if(held[i]&&held[i][0]!=='!')want.add(held[i]);
      });
      long=c.horse&&held[12]==='Digit1'?long+dt:0;if(long>=LONG)want.add('Digit4');
      // Ways on a page and in the menu: the cross (on a page it is keys, above) or the left stick, once it has been in the middle there.
      if(q&&(mode==='page'||mode==='menu')){
        const s=flick(...q.l,way);if(!s)free=true;
        const now=BUTTONS.find((n,i)=>held[i]==='!way')||(free?s:'');
        if(mode==='page'){if(now&&PAGE[now])want.add(PAGE[now]);}
        else if(now&&(now!==way||(wait-=dt)<=0)){does.push(now.toLowerCase());wait=AGAIN[+(now===way)];}
        way=now;
      }
      for(const k of on)if(!want.has(k)){on.delete(k);keys.push([k,false]);}
      for(const k of want)if(!on.has(k)){on.add(k);keys.push([k,true]);}
      return {keys,does,look:turn};
    }
    return {step,on};
  }
  // The mark in the menu: 0: the button that enters, 1: the stage over it, 2 and on: the test stages, one under the other at the left.
  const menu=(at,way,n)=>at<2?way==='up'?1:way==='down'?0:way==='left'&&n>2?2:at:way==='right'?0:way==='up'?at-1:way==='down'?min(n-1,at+1):at;

  // ---- names ----
  const kind=id=>/045e|x-?box|x-?input/i.test(id)?'xbox':/0ce6|0df2|dualsense/i.test(id)?'ps5':/054c|dualshock|playstation|sony|^wireless controller/i.test(id)?'ps4':/057e|nintendo|joy-?con/i.test(id)?'switch':'other';
  const NAMES={
    xbox:'A B X Y LB RB LT RT View Menu L3 R3',ps5:'✕ ○ □ △ L1 R1 L2 R2 Create Options L3 R3',ps4:'✕ ○ □ △ L1 R1 L2 R2 Share Options L3 R3',
    switch:'B A Y X L R ZL ZR - + L3 R3',other:'A B X Y L1 R1 L2 R2 Select Start L3 R3'};
  for(const k in NAMES)NAMES[k]=NAMES[k].split(' ');
  const ARROWS={Up:'↑',Down:'↓',Left:'←',Right:'→'},name=(n,kind)=>ARROWS[n]?'D-pad '+ARROWS[n]:NAMES[kind][BUTTONS.indexOf(n)];
  const KEYS={Space:'A',Enter:'A',Ctrl:'B',E:'X',R:'Y',Q:'LB',F:'RB',X:'R3',Tab:'Back',Esc:'Start',1:'Up',2:'Left',3:'Right',B:'Down',Shift:'L3'},LEFT='L stick';
  // What stands for a key on the page: '': nothing (one name for several keys), null: no button, the key stays. m: {before: the key right
  // before it, after: the words behind it, swap: as in action}.
  function label(key,kind,{before='',after='',next='',swap=false}={}){
    if(key==='WASD'||key==='W')return LEFT;
    if(key==='4')return 'Hold '+name('Up',kind);
    if(key==='←'||key==='→')return name(key==='←'?'Left':'Right',kind);
    if(key==='A'&&next==='D'&&!before)return '← →';
    if('ASD'.includes(key))return before&&'WAS'.includes(before)?'':key==='A'?'←':key==='D'?'→':null;
    if(key==='Mouse')return 'R stick';
    if(key==='LMB'||key==='RMB')return name((key==='LMB')===(swap||/^\s*:?\s*put it down/.test(after))?'RT':'LT',kind);
    if(key==='C')return before==='Ctrl'?'':name('B',kind);
    if(key==='Tab'&&/^\s*go on\b/.test(after))return name('A',kind);
    if(key==='P')return name('L3',kind)+' + '+name('R3',kind);
    if(key==='-'||key==='G')return name('Start',kind)+', '+name(key==='-'?'Y':'X',kind);
    if(key==='Shift'&&/^\s*:?\s*(up|climbs)\b/.test(after))return name('Up',kind);
    if(key==='Ctrl'&&/^\s*:?\s*down\b/.test(after))return name('Down',kind);
    const n=KEYS[key];if(!n)return null;
    return ARROWS[n]&&ARROWS[KEYS[before]]?ARROWS[n]:name(n,kind);
  }
  // Words that are about the mouse or a key: [what is said, with {button}s].
  const WORDS=[[/Click to enter/,'Press {A} to enter'],[/Click to resume/,'Press {A} to go on'],[/Click or press a key(?=:)/,'Press {A}'],[/ or click(?=: back)/,''],
    [/Hold the left button/,'Hold {RT}'],[/Hold a mouse button/,'Hold {LT} or {RT}'],[/shake the mouse/,'shake the right stick'],[/whip the mouse/,'whip the right stick'],
    [/Click(?=: (?:light|throw|put))/,'{RT}'],[/Click(?=: catch| at a wall)/,'{LT} or {RT}'],
    [/Quick click(?=:)/,'Tap {LT} or {RT}'],[/(?:three quick clicks|quick click three times to) mine it|quick click it three times/,'tap {LT} or {RT} three times'],[/Click it quickly/,'Tap {LT} or {RT}'],
    [/a quick click/,'a quick tap'],[/with a click/,'with {LT} or {RT}'],[/click(?=: catch| at a wall| to catch)/,'tap {LT} or {RT}'],[/click(?= to let go| ?$)/,'tap'],[/^E(?=  [A-Z])/,'{X}'],[/KEY 1\b/,'KEY {Up}'],[/KEY 2\b/,'KEY {Left}'],[/KEY 3\b/,'KEY {Right}']];
  // A line in pieces: text that stays, [what it says, what it says for the pad]; null: all of it stays.
  function words(s,kind){
    const l=[];let any=false;
    while(s){
      let m=null,to='';for(const [w,t] of WORDS){const q=w.exec(s);if(q&&(w.source[0]!=='^'||!any)&&(!m||q.index<m.index)){m=q;to=t;}}
      if(!m)break;any=true;if(m.index)l.push(s.slice(0,m.index));l.push([m[0],to.replace(/\{(\w+)\}/g,(_,n)=>name(n,kind))]);s=s.slice(m.index+m[0].length);
    }
    if(s)l.push(s);return any?l:null;
  }
  // The belt's tags (hud.js), by their keys: the same on every pad.
  const tags=()=>({1:'↑',2:'←',3:'→',B:'↓',X:'R3',4:'⇑'});// (⇑: hold it.)
  return {BUTTONS,DEAD,USE,PIXEL,stick,look,walk,flick,trigger,touch,other,read,use,action,hands,menu,kind,name,label,words,tags};
})();

// ---------- the names on the page ----------
// A key keeps its own text, hidden, with the pad's name beside it (data-pad): so what the game reads there is what it wrote.
// show(kind, or null: the keys again), swapped(): the hands have changed. swap(): as in padRules.action, now.
function padNames(swap){
  const R=padRules,body=document.body;let kind=null,watch=null;
  const css=document.createElement('style');
  // The four signs of a PlayStation controller, and arrows, made by tools/pad-font.py: Pad beside the pixel letters, which have
  // arrows of their own, Pad Small, larger, beside the small plain ones.
  const SIGNS='url(data:font/woff2;base64,d09GMgABAAAAAAIsAAoAAAAAB0QAAAHjAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAABmAAXAqIfIccATYCJAMWCxQABCAFVAdkG58FAC4K7MbiDENdw8L3HRXtIJoFT++y/UlytXlOOFrfkcjSqmp6V0mwWB466xGGd8Jg5DRQAw/kBoBqhFyT9V1yUsH+/7+f+mJtkYDTZt+559+tsZLWQNXiI6xGqgCbuM3fcp8JN7Tk9+lJQWOPjncqVyAgtB9j0OQrMHwDlxu4nBzPWYoDPNDnEbBPD6wBdco4wpBP334bmPVsiZw3uhxtjOb+TqgjzAqUKFJGUeGvsQv2Qc5BvgBAAABaNGnSoESJCpVw5AtSo6HpM60Fz21lbNPtced5/3Od94jGlOtoYw+oyRekxbPuTJ0ZiB4NbTPO1dluXwcxz7mGOOaBAAN4YHwGgoazAw57IR4pj2aqOpckmi+POVRJ6tOIxzyW+pQATRKoj5EaqCOgs4PbCVuZgKomiOwHC6UhbAwWxxvekzLNJTFoHarEKCv2kgDPeUF5FYuyXYLcCdR4JJuEWMtMwcSTxhTRYp3A8A6QfwcAAggMtr2z1pbFZ4D/re8f2+jUmeZxAAh8URwzoA4iBhBtRa0AFZa1kB2oHJgl+LIHZG0r4fFIqCAUqfo1jibtLq5/5raUdS64ZpMb7njnOTLBCw5xUgXEiZcgBSlKScpSKXzCveMWn+CTfIpP8xk+65kDAA==)';
  css.textContent=`@font-face{font-family:Pad;src:${SIGNS};unicode-range:U+2715,U+25A1,U+25B3,U+25CB}@font-face{font-family:'Pad Small';src:${SIGNS};size-adjust:135%;ascent-override:60%;descent-override:10%}
body.pad [data-pad]>x-key,body.pad kbd[data-pad=""]{display:none!important}body.pad [data-pad]:after{content:attr(data-pad);font-family:'Pad Small',Arial,sans-serif;font-synthesis:none}body.pad button [data-pad]:after{font-family:Pad,Georgia,serif}
body.pad :is(.card,#showcase,#bagPrompt,#tutorialDone,#journeyNote,#drillPrompt,#ledgeMark,.level-tutorial #safePrompt) [data-pad]:after{font-family:Pad,Thin,Arial,sans-serif}body.pad.play{cursor:none}
body.pad main .at{color:#fff1df;outline:2px solid #ffe6c2;outline-offset:2px;box-shadow:0 0 14px #ff8a3a}body.pad #testLevels .at{outline-offset:0;background:#2a120c}`;
  document.head.append(css);
  function set(e,name){
    if(name===null){delete e.dataset.pad;return;}
    if(!e.firstElementChild||e.firstElementChild.localName!=='x-key'){const k=document.createElement('x-key');k.append(...e.childNodes);e.append(k);}
    if(e.dataset.pad!==name)e.dataset.pad=name;
  }
  function key(e){
    const b=e.previousSibling,a=e.nextSibling;
    set(e,R.label(e.textContent,kind,{before:b&&b.nodeName==='KBD'?b.textContent:'',after:a&&a.nodeType===3?a.data:'',next:a&&a.nodeName==='KBD'?a.textContent:'',swap:swap()}));
  }
  function text(t){
    const p=t.parentElement;if(!p||p.closest('kbd,[data-pad],script,style,template'))return;
    const l=R.words(t.data,kind);if(!l)return;
    t.replaceWith(...l.map(q=>{if(!Array.isArray(q))return document.createTextNode(q);const e=document.createElement('x-pad');e.textContent=q[0];set(e,q[1]);return e;}));
  }
  function all(e){
    if(e.nodeType===3)return text(e);if(e.nodeType!==1)return;
    if(e.nodeName==='KBD')return key(e);
    for(const k of e.querySelectorAll('kbd'))key(k);
    // (With what stands behind it: some are only meant before certain words.)
    for(const q of e.querySelectorAll('x-pad')){const n=q.nextSibling,w=R.words(q.textContent+(n&&n.nodeType===3?n.data:''),kind);if(w)set(q,w[0][1]);}
    const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(text);
  }
  // (What the game writes, before it is drawn; not what is written here.)
  const fresh=l=>{for(const m of l)for(const n of m.addedNodes)if(n.isConnected)all(n);watch.takeRecords();};
  return {
    show(k){
      if(k===kind)return;kind=k;body.classList.toggle('pad',!!k);if(watch)watch.disconnect();if(!k)return;
      all(body);watch=watch||new MutationObserver(fresh);
      watch.observe(body,{childList:true,subtree:true});
    },
    swapped(){if(!kind)return;fresh(watch.takeRecords());for(const e of body.querySelectorAll('kbd'))if(/^[LR]MB$/.test(e.textContent))key(e);watch.takeRecords();}
  };
}

// ---------- the browser's part ----------
// o (game.js): {canvas, demo, fight, turret, keys: those held, look(dx,dy), start(), pause(), active(), begun(): played before, note(text, ms)}.
// poll(now): once a frame.
function padPlay(o){
  const R=padRules,H=R.hands(),SEEK=500,nav=typeof navigator!=='undefined'?navigator:{};
  // seen: by its place, each pad there is: {id, use}. cur: the one that plays, using: it is what you used last.
  const seen=new Map();let cur=-1,using=false,called=false,sought=-1e9,then=0,names=null,at=0,swapped=false,heard=-1,told=false,raw=null,stirred=-1e9,ate=false,warned=-1e9;
  const list=()=>{try{return [...nav.getGamepads()].filter(q=>q&&q.connected&&!R.other(q));}catch{return [];}};
  addEventListener('gamepadconnected',()=>{called=true;});
  // Where you are, for padRules.action.
  function where(){
    const d=o.demo,c=d&&d.climb,s=d&&d.sticks,mode=!document.hasFocus()?'off':!o.active()?'menu':d&&d.frozen?'page':'play';
    if(mode!=='play')return {mode,rope:0,swap:false};
    if(!c)return {mode,rope:0,swap:true};const auto=o.auto&&o.auto();
    const rope=!s||c.active?0:s.swinging?2:s.state.rope&&s.state.rope.hand>=0?1:0;
    // (Off the wall and the rope. Weapons off the rack and the turret go by the left button.)
    const l=[c.state.gun.hand,d.pouch?d.pouch.state.hand:-1,s?s.state.hand:-1,o.fight.state.weapon!=='none'||o.turret.state.mode==='hand'?0:-1];
    return {mode,rope,swap:!c.active&&rope<2&&l.includes(0)&&!l.includes(1),auto:auto?auto.on:undefined,horse:!!d.horse,leads:!!d.leads};
  }

  // ---------- as the keyboard and the mouse do it ----------
  const KEY={Space:' ',Enter:'Enter',Tab:'Tab',ShiftLeft:'Shift',ControlLeft:'Control',Minus:'-'};
  function press(k,down){
    if(k[0]==='M'&&k.length===2){const e=new MouseEvent(down?'mousedown':'mouseup',{button:+k[1],bubbles:true,cancelable:true});(down?o.canvas:window).dispatchEvent(e);}
    else dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:k,key:KEY[k]||k.slice(-1).toLowerCase(),bubbles:true,cancelable:true}));
  }
  const tap=k=>{press(k,true);press(k,false);};

  // ---------- the menu ----------
  const enter=()=>document.querySelector('main button'),places=()=>[enter(),...document.querySelectorAll('main b[data-level]:not(.off)')];
  function mark(i){
    const l=places();at=Math.min(i,l.length-1);l.forEach((e,k)=>e.classList.toggle('at',k===at));
    if(!o.active())l[at].focus({preventScroll:true});
  }
  const does={
    pause:()=>o.pause(),go:()=>go(),auto:()=>tap('KeyP'),
    enter(){const e=places()[at];if(at&&!e.classList.contains('on'))e.click();else go();},
    // From the pause: start over, call the creatures (test rooms).
    over(){if(o.begun()){go();tap('Minus');}},foes(){if(o.begun()){go();tap('KeyG');}}
  };
  for(const w of ['up','down','left','right'])does[w]=()=>mark(R.menu(at,w,places().length));
  function go(){o.start();mark(0);heard=then+400;}

  // ---------- which one, and whether it is in use ----------
  function used(on){
    if(using===on)return;using=on;show();if(on)mark(at);
  }
  function show(){
    const k=using&&seen.has(cur)?R.kind(seen.get(cur).id):null;names.show(k);if(typeof screenHud!=='undefined')screenHud.tags(k?R.tags():null);
  }
  // Linux makes the touchpad of a PlayStation pad a mouse of its own: its click comes as a mouse's, while the pad is in use. It is Create's.
  const mousy=()=>!!raw&&/^ps/.test(R.kind(raw.id))&&R.touch(raw)<0;
  function finger(e){
    if(e.type!=='mousedown'||!using||!o.active()||!mousy())return false;
    e.stopImmediatePropagation();e.preventDefault();ate=true;tap('Tab');return true;
  }
  // A short soft knock in your hands when a pick bites, a bomb goes off, you are hurt, the wind shoves you, the giant moves: with its sound (audio.js). Strong, weak, ms.
  const KNOCK={climbCrack:deep=>[0,deep?.4:.25,55],bombBoom:(v=1)=>[.6*v,.5*v,260],hurt:(v=0)=>[.25+.3*v,.3,130],windShove:(v=1)=>[.12*v,.34*v,620],
    // (The giant: up: heavy and low, down: light and quick, along: both; his foot lands; he drags you.)
    giant:(what,v=1)=>({lift:[.62*v,.05*v,460],drop:[0,.6*v,300],sweep:[.26*v,.36*v,340],land:[.8*v,.4*v,300],thud:[.18*v,.12*v,150],drag:[.1*v,.38*v,130]}[what]||[0,0,0]),
    // (The storm at a climb's border takes you.)
    edge:(what,v=1)=>what==='throw'?[.12*v,.4*v,700]:[0,0,0],
    // (The wind horse: each hoof, the burst.)
    horse:(what,v=1)=>({hoof:[0,.13*v,35],burst:[.12,.4,420],leap:[.1,.25,160]}[what]||[0,0,0]),
    // (The wind ring: it winds up, throws, catches.)
    ring:what=>({take:[.05,.22,1500],throw:[.5,.7,420],catch:[.12,.3,700],down:[.1,.2,90]}[what]||[0,0,0]),
    // (The great wheel: it goes, its claw falls in; the rod.)
    iron:(what,v=1)=>({turn:[.16*v,.22*v,1700],clack:[.55*v,.30*v,170],stop:[.25*v,.2*v,110],out:[0,.10*v,1500],in:[0,.10*v,1700]}[what]||[0,0,0])};
  function knock(strongMagnitude,weakMagnitude,duration){
    const a=using&&raw&&raw.vibrationActuator,auto=o.auto&&o.auto();if(!a||!a.playEffect||!duration||auto&&auto.speed>1)return;
    try{const r=a.playEffect('dual-rumble',{duration,strongMagnitude:Math.min(1,strongMagnitude),weakMagnitude:Math.min(1,weakMagnitude)});if(r&&r.catch)r.catch(()=>{});}catch{}
  }
  // The first time there is one: from now on what the mouse and the keyboard do is watched.
  function setUp(){
    names=padNames(()=>where().swap);let moved=0,last=0;
    // (Sound the browser held back until a real key or click.)
    const real=e=>{if(!e.isTrusted||finger(e))return;used(false);if(audio.waits)audio.start();};
    for(const w of ['keydown','mousedown','wheel'])addEventListener(w,real,{capture:true,passive:w==='wheel'});
    addEventListener('mouseup',e=>{if(ate&&e.isTrusted){ate=false;e.stopImmediatePropagation();}},true);
    for(const w of ['pointerup','keyup'])addEventListener(w,e=>{if(e.isTrusted&&audio.waits)audio.start();},true);
    // (Not a knock at the table, nor a finger on the touchpad while you play.)
    addEventListener('mousemove',e=>{
      if(!e.isTrusted||!using)return;const t=performance.now();moved=(t-last>200?0:moved)+Math.abs(e.movementX)+Math.abs(e.movementY);last=t;
      if(moved>(mousy()?60:12)&&t-stirred>700){moved=0;used(false);}
    },true);
    for(const k in KNOCK){const f=audio[k];if(f)audio[k]=(...v)=>{knock(...KNOCK[k](...v));return f(...v);};}
  }
  function play(q,c,dt){
    const r=H.step(q,c,dt,using?R.DEAD:R.USE);
    if(r.look[0]||r.look[1])o.look(...r.look);
    // (The game forgets its keys when the mouse is caught: the ones you still walk with are pressed again.)
    if(c.mode==='play')for(const k of ['KeyW','KeyA','KeyS','KeyD'])if(H.on.has(k)&&!o.keys.has(k)&&!r.keys.some(e=>e[0]===k))press(k,true);
    for(const [k,down] of r.keys)press(k,down);
    for(const d of r.does)does[d]();
  }
  function poll(now){
    const dt=Math.min(.1,Math.max(0,now-then)/1000);then=now;
    if(!seen.size&&!called&&now-sought<SEEK)return;
    sought=now;called=false;const l=list();if(!l.length&&!seen.size)return;
    if(!names)setUp();
    // Gone: all it held is let go, and the game waits, if you were playing with it.
    for(const [i,s] of seen)if(!l.some(q=>q.index===i&&q.id===s.id)){
      seen.delete(i);if(i!==cur){o.note('Controller lost',2500);continue;}
      play(null,{mode:'off',rope:0,swap:false},dt);const was=using;cur=-1;raw=null;used(false);if(was&&o.active())o.pause();o.note('Controller lost',2500);
    }
    let q=null,fresh=false,blind=false;
    for(const g of l){
      let s=seen.get(g.index);if(!s){seen.set(g.index,s={id:g.id,use:R.use()});fresh=true;}
      const r=R.read(g),u=s.use.step(r);
      // (Of several, one takes over by a press, not by a stick or trigger: that may be no more than its way to lie there.)
      if(u>(l.length>1)&&g.index!==cur){if(cur>=0)play(null,{mode:'off',rope:0,swap:false},dt);cur=g.index;q=r;raw=g;if(using)show();}
      else if(g.index===cur){q=q||r;raw=g;}
      if(u&&g.index===cur){used(true);blind=!document.hasFocus()&&!document.hidden;if(audio.waits&&!(nav.userActivation&&!nav.userActivation.hasBeenActive))audio.start();}
    }
    if(q){
      if(q.b.some(v=>v>.35)||Math.hypot(...q.l)>.3||Math.hypot(...q.r)>.3)stirred=now;
      const c=where();if(c.swap!==swapped){swapped=c.swap;names.swapped();}play(q,c,dt);
    }
    if(fresh)o.note('Controller connected',2200);// (after the start, which clears the notes)
    // (Something else has the focus, maybe only a little window of the browser's own: say so, or it looks like a freeze.)
    if(blind&&now-warned>3000){warned=now;o.note('Click the game once: another window has the focus',3500);}
    if(heard>=0&&now>heard&&where().mode==='play'){heard=-1;if(audio.waits&&!told){told=true;o.note('Press any key for sound',5000);}}
  }
  return {poll,get using(){return using;},get held(){return [...H.on];}};
}
