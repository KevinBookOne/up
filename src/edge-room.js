'use strict';
// THE PLAY IN THE ROOM OF BORDERS (edge-leg.js): the climbing room's, with the parachute (chute.js) and the borders (edgePlay, edge.js); and the time and the number of falls, small at the screen's edge.
function edgeRoom(scene,p,fight,level){
  const {min,max,hypot}=Math,R=edgeRules,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  Object.assign(level,{hint:0,WAVE:0});const E=edgeMoves(level,level.TIRE);
  if(typeof edgeAuto!=='undefined')level.auto=edgeAuto(level,{wait:()=>base.climb.state.stam<96});
  const base=climbRoom(scene,p,fight,level),chutes=chuteRoom(scene,p,fight,level,base);
  // The best time and the last ones stay (localStorage), as far as the browser lets them.
  const KEY='cinderfall.edges';let runs=[];try{runs=JSON.parse(localStorage.getItem(KEY))||[];}catch{}
  const best=()=>runs.length?min(...runs.map(q=>q.time)):0;
  let line='',told=0,seen={};
  const art=typeof edgeArt!=='undefined'&&level.look?edgeArt(scene,{climb:level.borders,U:level.look.U,common:level.look.common,sun:level.look.SUN.toArray(),mist:q=>.96*R.ease(-6,-15,q.y)}):null;
  const room=edgePlay(scene,p,fight,level,chutes,{climb:level.borders,art,put(){chutes.chute.reset();base.go(0);},
    told(e,d){
      if(e==='start'&&level.look)level.look.U.murk.value=0;
      if(e==='done'){runs.push({time:+d.time.toFixed(1),falls:d.falls,day:new Date().toISOString().slice(0,16)});runs=runs.slice(-40);try{localStorage.setItem(KEY,JSON.stringify(runs));}catch{}say('climbPeak');}
      if(e==='back'&&!seen.back){line='Click: catch the wall';told=1.6;}
      if(e==='throw')seen.throw=true;if(e==='fall')say('edge','fall',1);
    }}),S=room.edge;

  // ---------- the time, the falls, the dark ----------
  const css=document.createElement('style');
  css.textContent=`#edgeTell{position:fixed;left:0;top:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*16) calc(var(--u,2px)*5) calc(var(--u,2px)*7);pointer-events:none;white-space:nowrap;background:linear-gradient(90deg,#0b0705a0,#0b070570 70%,#0b070500);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*14) Thin,Arial,sans-serif;color:#d9c7ab;text-shadow:0 1px 3px #000;opacity:0}
.play #edgeTell{opacity:1}#edgeTell b{font-weight:400;color:#fff3e0}#edgeTell p{margin:0}
#edgeDark{position:fixed;inset:0;pointer-events:none;background:#0b0705;opacity:0}
body.edge-room #climbHint{top:auto;bottom:calc(var(--bars) + var(--u,2px)*10);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*10);border-radius:0;background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
body.edge-room #climbHint kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);text-align:center;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}`;
  document.head.appendChild(css);document.body.classList.add('edge-room');
  const div=id=>{const e=document.createElement('div');e.id=id;document.body.insertBefore(e,document.querySelector('main'));return e;},veil=div('edgeDark'),tell=div('edgeTell');let shown='',dark=-1,end=0;
  function draw(){
    const s=`<p><b>${R.clock(S.time)}</b></p><p>falls <b>${S.falls}</b></p>${runs.length?`<p>best <b>${R.clock(best())}</b></p>`:''}`;if(s!==shown)tell.innerHTML=shown=s;
    const d=Math.round(max(S.dark,end*.62)*30)/30;if(d!==dark)veil.style.opacity=dark=d;
  }
  const nav=document.querySelector('nav.climb');
  if(nav)nav.innerHTML='<span><kbd>T</kbd> Start again</span><span><kbd>P</kbd> It climbs by itself · again: faster</span><span>A deep fall opens the parachute: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> steer · at a wall: click to catch it</span>'+nav.innerHTML.replace(/<span><kbd>(\[|-|T)<.*?<\/span>/g,'');
  function key(code){
    if(code==='KeyT'||code==='Minus'){S.again();end=0;line='';say('climbTick');return 'eat';}
    if(code==='BracketLeft'||code==='BracketRight')return 'eat';
    if(S.done&&/^(Space|Key[WASD])$/.test(code)&&end>=1)return 'eat';
    return room.key(code);
  }
  // The one line: only what one needs, once.
  level.urgent=()=>!!line;level.part=()=>0;
  function update(dt){
    if(level.auto&&!p.ground&&!room.climb.active&&p.vy<-4.5)level.auto.fell();
    room.update(dt);told-=dt;if(told<=0&&line&&!S.done)line='';
    if(S.done){end=min(1,end+dt*.8);line=`You are up. ${R.clock(S.time)} · falls ${S.falls} · <kbd>T</kbd> again`;}
    if(line!==level.hints[0])level.hints[0]=line;draw();
  }
  const flame=level.look&&level.look.U.flame;let clock=0,then=performance.now();
  return Object.assign(Object.create(room),{key,update,runs:()=>runs,
    body(dt){return room.body(dt);},hold(dt){room.hold(dt);},
    view(camera){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);if(flame)flame.value=.92+.07*Math.sin(clock*5.3)+.05*Math.sin(clock*11.7+1)+.03*Math.sin(clock*23);if(level.grows)level.grows.view(camera,dt);}});
}
