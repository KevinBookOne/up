'use strict';
// THE RECORDER ("a button that can start recording"): F9, or the button on the start and pause page, begins a film of what you play, with its sound; once more and it ends:
// the film lies in your folder for downloads ("Up 2026-12-30 21-45-10.mp4"). While the game stands still (Esc) the film does, too, so that no pause is in it. In it is the game's own picture: no bars, no
// keys, no hint lines (these are the page's, over the picture). A red dot with the time shows, only to you, that it runs.
// Nothing leaves the computer: the browser itself makes the film (MediaRecorder) and keeps it until it is saved.
// recordRules: pure, for the tests.  recorder: {toggle, start, stop, on, seconds}.
const recordRules=(()=>{
  // KEY; FPS; what may be used, best first; LONGEST: s, then the film is saved and a new one goes on by itself (so that a forgotten one never fills the computer).
  const KEY='F9',FPS=60,LONGEST=20*60,KINDS=['video/mp4;codecs="avc1.640034,mp4a.40.2"','video/mp4;codecs="avc1.640034,opus"','video/mp4;codecs="avc1.4d0033,opus"','video/webm;codecs="vp9,opus"','video/webm;codecs="vp8,opus"','video/webm'];
  // How large the film is: the picture's shape, at most WIDE by HIGH, both even (the film's own rule). fit: where a picture of w by h lies in it: [x, y, w, h], whole, in the middle.
  const WIDE=1920,HIGH=1080,size=(w,h)=>{const k=Math.min(1,WIDE/w,HIGH/h);return [w,h].map(q=>Math.max(2,Math.round(q*k/2)*2));};
  // The picture it begins with: F9 on the start or pause page, before the game takes the whole screen (your click does that): the screen's, or the film has dark stripes at its sides.
  const from=(w,h,playing,full,screen)=>playing||full||!screen||!(screen.width>0&&screen.height>0)?[w,h]:[screen.width,screen.height];
  const fit=(w,h,W,H)=>{const k=Math.min(W/w,H/h);return [(W-w*k)/2,(H-h*k)/2,w*k,h*k];};
  const two=n=>String(n).padStart(2,'0');
  // Bits a second: .11 a pixel and picture, 8 to 40 million.
  const bits=(w,h)=>Math.round(Math.max(8e6,Math.min(4e7,w*h*FPS*.11)));
  const clock=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600);return (h?h+':'+two(Math.floor(s/60)%60):Math.floor(s/60))+':'+two(s%60);};
  const name=(d,kind,shot='')=>`Up ${shot?shot+' ':''}${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())} ${two(d.getHours())}-${two(d.getMinutes())}-${two(d.getSeconds())}.${/mp4/.test(kind)?'mp4':'webm'}`;
  // &shot=3a (or 4a-crab) in the address: the film is for that slide of a talk, and has it in its name.
  const shot=search=>(/[?&]shot=([0-9a-z]{1,4}(?:-[a-z]{1,16})?)(?:&|$)/.exec(search)||[,''])[1];
  const best=can=>KINDS.find(k=>can(k))||'';
  return {KEY,FPS,LONGEST,KINDS,size,from,fit,bits,clock,name,shot,best};
})();
if(typeof module!=='undefined')module.exports=recordRules;
const recorder=typeof document==='undefined'||typeof game==='undefined'?null:(()=>{
  const R=recordRules,SHOT=R.shot(location.search),able=typeof MediaRecorder!=='undefined'&&!!HTMLCanvasElement.prototype.captureStream,canvas=game.renderer.domElement;
  let now=null,said=0;// now: {rec, parts, kind, from: Date, s: seconds in it, t: when it last went on or null, stream}
  // The film is taken from a copy of the picture, at most full HD: a film keeps the size it began with, the game's picture does not (Esc leaves the full screen; a slow machine gets a coarser one). The copy is made as
  // soon as the game has drawn all of a picture (its own turn is over, the page has not shown it yet), and only while one records.
  const copy=document.createElement('canvas'),pen=copy.getContext('2d',{alpha:false}),G=game.renderer,draw=G.render;let due=false;
  function grab(){due=false;if(!now)return;const [x,y,w,h]=R.fit(canvas.width,canvas.height,copy.width,copy.height);if(x>.5||y>.5)pen.fillRect(0,0,copy.width,copy.height);pen.drawImage(canvas,x,y,w,h);}
  function watch(on){if(on)G.render=function(...a){draw.apply(this,a);if(!due&&this.getRenderTarget()===null){due=true;queueMicrotask(grab);}};else G.render=draw;}
  const css=document.createElement('style');css.textContent=`#rec{position:fixed;top:18px;right:20px;z-index:40;display:none;align-items:center;gap:9px;font-size:20px;color:#fff;text-shadow:0 1px 4px #000,0 0 2px #000;pointer-events:none}
#rec.on{display:flex}#rec b,#recButton b{flex:none;width:12px;height:12px;border-radius:50%;background:#e5352b;box-shadow:0 0 6px #0008}#rec.still b{background:#bbb}#rec.word b{display:none}
#recButton{display:inline-flex;align-items:center;gap:9px;padding:7px 14px;border:1px solid #ffffff55;background:#0006;color:inherit;font:inherit;font-size:14px;letter-spacing:0;cursor:pointer;min-width:0}#recButton:hover,#recButton:focus-visible{background:#0009;border-color:#fff}#recButton::before,#recButton::after{content:none}`;document.head.appendChild(css);
  const mark=document.createElement('div');mark.id='rec';mark.innerHTML='<b></b><span></span>';document.body.appendChild(mark);const line=mark.lastChild;
  const button=document.createElement('button');button.id='recButton';button.type='button';button.innerHTML='<b></b><span></span>';const words=button.lastChild,foot=document.querySelector('footer');
  // (Not a click on the page: that one begins to play.)
  if(able&&foot){foot.insertBefore(button,foot.querySelector('nav'));button.onclick=e=>{e.stopPropagation();toggle();button.blur();};}
  const seconds=()=>now?now.s+(now.t===null?0:(performance.now()-now.t)/1000):0;
  function say(t,sec=5){said=performance.now()+sec*1000;line.textContent=t;mark.className='on word';}
  function show(){
    words.textContent=now?`Stop recording · ${R.clock(seconds())} · ${R.KEY}`:`Record ${SHOT?'film '+SHOT:'a video'} · ${R.KEY}`;
    if(now&&performance.now()>said){mark.className='on'+(now.t===null?' still':'');line.textContent=R.clock(seconds());}else if(!now&&performance.now()>said)mark.className='';
  }
  // All one hears: audio.js gives it; an older game in a test room does not know of it yet: from its bus.
  let old=null;function listen(){if(audio.ear)return audio.ear();const t=audio.tap&&audio.tap();if(!t)return null;if(!old){old=t.ctx.createMediaStreamDestination();t.bus.connect(old);}return old.stream;}
  function start(){
    if(now||!able)return false;const kind=R.best(k=>MediaRecorder.isTypeSupported(k)),[wide,high]=R.size(...R.from(canvas.width,canvas.height,game.active,!!document.fullscreenElement||!document.fullscreenEnabled,window.screen));copy.width=wide;copy.height=high;const stream=copy.captureStream(R.FPS);audio.start();const ear=listen();if(ear)for(const t of ear.getAudioTracks())stream.addTrack(t);
    let rec;try{rec=new MediaRecorder(stream,{...(kind?{mimeType:kind}:{}),videoBitsPerSecond:R.bits(wide,high),audioBitsPerSecond:192000});}catch(e){console.error('recorder:',e);say('This browser cannot record');return false;}
    const q=now={rec,parts:[],kind:rec.mimeType||kind,from:new Date(),s:0,t:performance.now(),stream};
    rec.ondataavailable=e=>{if(e.data&&e.data.size)q.parts.push(e.data);};rec.onerror=e=>{console.error('recorder:',e.error||e);if(now===q)stop();};rec.onstop=()=>keep(q);
    watch(true);rec.start(1000);if(!game.active)still(true);said=0;show();return true;
  }
  // The game stands still or goes on: so does the film.
  function still(on){if(!now||now.rec.state==='inactive'||on===(now.t===null))return;if(on){now.s=seconds();now.t=null;now.rec.pause();}else{now.t=performance.now();now.rec.resume();}}
  function stop(){const q=now;if(!q)return false;q.s=seconds();q.t=null;now=null;if(q.rec.state!=='inactive')q.rec.stop();else keep(q);show();return true;}
  function keep(q){
    if(q.kept)return;q.kept=true;if(now===q)now=null;if(!now)watch(false);q.stream.getVideoTracks().forEach(t=>t.stop());if(!q.parts.length)return say('Nothing recorded');
    const b=new Blob(q.parts,{type:q.kind.split(';')[0]}),a=document.createElement('a'),n=R.name(q.from,q.kind,SHOT);q.parts=[];recorder.last={name:n,size:b.size,blob:b};a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>{URL.revokeObjectURL(a.href);if(recorder.last&&recorder.last.blob===b)recorder.last.blob=null;},60000);
    say(`Saved in Downloads: ${n} (${(b.size/1e6).toFixed(0)} MB)`,7);
  }
  function toggle(){return now?stop():start();}
  addEventListener('keydown',e=>{if(e.code!==R.KEY||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;e.preventDefault();toggle();});
  // A page that goes away takes an unsaved film with it: ask first.
  addEventListener('beforeunload',e=>{if(now){e.preventDefault();e.returnValue='';}});
  setInterval(()=>{if(now){still(!game.active||!!(game.demo&&game.demo.frozen)/* (a page of a room is open) */);if(seconds()>=R.LONGEST){stop();start();}}show();},200);show();
  return {toggle,start,stop,get on(){return !!now;},get seconds(){return seconds();},last:null};
})();
