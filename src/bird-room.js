'use strict';
// THE BIG OLD BIRD (?level=bird): the wide plain of the wind ring's room (ring-room.js) without its rings, and two high rocks, 440 m from each other: the broken tower, and a second one. On each the bird comes by: throw a rope stick at its ring, hang from it, let go over the other one.
// From the tower: down round it, slowly through the hole in it, low over the meadow, up again. Back: round the second rock, over an arch, round the tower.
// birdLevel: the place (pure but for buildScene: ring-plain.js); birdRoom: its play.
const birdSecond={
  // The second rock: the tower's own, as in a mirror that stands in the sun's way (so its shadows are right), smaller. AT: its middle, K: so many times as large.
  AT:[-400,180],K:.82,S:[.7495,.6621],
  make(T,ground){
    const {hypot,max,min}=Math,[X,Z]=this.AT,k=this.K,[a,b]=this.S,c=2*a*a-1,d=2*a*b,e=2*b*b-1,Y=ground(X,Z)-3,F0=T.fields[0],F2=T.fields[2],cl=(v,p,q)=>v<p?p+.01:v>q?q-.01:v;
    return {X,Z,k,Y,top:Y+T.TOP*k,M:[k*c,0,k*d,X, 0,k,0,Y, k*d,0,k*e,Z, 0,0,0,1],
      F(x,y,z){const u=(x-X)/k,v=(z-Z)/k,q=hypot(u,v)-48;if(q>12)return q*k;const p=[c*u+d*v,(y-Y)/k,d*u+e*v];let o=1e9;for(const {box:b,field} of [F0,F2]){const g=[cl(p[0],b.x0,b.x1),cl(p[1],b.y0,b.y1),cl(p[2],b.z0,b.z1)],h=hypot(p[0]-g[0],p[1]-g[1],p[2]-g[2]);if(h>=o)continue;const f=h>14?h:h>0?hypot(h,max(0,field.at(...g))):field.at(...p);if(f<o)o=f;}return o*k;},
      UNDER:`float under(vec2 q){float s=under1(q);vec2 u=(q-vec2(${X}.,${Z}.))/${k};return s*under1(vec2(${c.toFixed(4)}*u.x+${d.toFixed(4)}*u.y,${d.toFixed(4)}*u.x+${e.toFixed(4)}*u.y));}`};
  }};
function birdLevel(){
  const level=ringLevel((T,ground)=>birdSecond.make(T,ground)),{hypot,PI}=Math,T=level.tower,B=level.second,R=bigBirdRules,UP=R.ROPE+R.HAND+R.KEEL,floor=(x,z,y)=>level.floorAt(x,z,y);
  // Where one stands on each: on the tower's rim, where its wall is broken; on the second rock's sunny side.
  const A=[0,0,12.6],C=[B.X,0,B.Z+9.4];A[1]=floor(A[0],A[2],T.TOP+4);C[1]=floor(C[0],C[2],B.top+4);
  const place=(at,o)=>({part:0,at,n:[0,1],s:[1,0],...o}),pass=(at,turn)=>place(at,{how:'pass',up:4.2+R.HAND+R.KEEL,out:7.4,turn}),stay=(at,out,turn,side)=>place(at,{how:'stay',up:UP+1.8,out,turn,ledge:{side:[-side,side],out:[-9,-.5]}});
  const ROUTES=[
    // Through the hole in the tower (EYE: 19 m wide, 31 m high; it goes through its upper half, you through its middle).
    {name:'over',from:pass(A,1),to:stay(C,2.6,1,6),frame:0,long:33,slow:[[13.2,4.6,15],[22.4,2.6,15]],P:[[92,152,66],[150,134,-8],[128,118,-98],[58,108,-142],[8,105,-112],[0,104.5,-62],[0,104.5,-20],[0,104.5,24],[-6,102,72],[-42,84,146],[-122,62,216],[-222,52,284],[-322,78,322]],
      things:[{kind:'stone',t:15.4,side:-.2,up:.1,r:1.0,high:1.1},{kind:'gift',t:22.4,side:2.4,up:.5}]},
    {name:'back',from:pass(C,-1),to:stay(A,.6,-1,7),frame:0,long:30,slow:[[12.6,3.4,15]],P:[[-478,140,196],[-488,120,90],[-420,106,-20],[-330,99,-84],[-240,102,-124],[-130,116,-150],[-10,140,-150],[86,164,-84],[116,178,20],[84,184,112]],
      things:[{kind:'stone',t:12.0,side:.3,up:0,r:.95,high:1.1},{kind:'gift',t:14.2,side:-2.3,up:.4}]}];
  const start={x:A[0],y:A[1]+.03,z:A[2]-2.4,yaw:PI,pitch:.10};
  let art=null;
  // (?level=bird&birds=3: two more circle over each rock.)
  const more=typeof location!=='undefined'&&/[?&]birds=([123])/.exec(location.search);if(more)for(const r of ROUTES)r.others={n:more[1]-1,at:[0,44,75],wide:34};
  return Object.assign(level,{name:'bird',revolver:true,title:'THE BIG BIRD',goal:'Hang from the bird',note:'Test room: a big old bird comes by. Throw the rope stick at the ring under it, hang from it, let go over the other rock.',start,LEDGES:[start,{x:C[0],y:C[1]+.03,z:C[2]-2.4,yaw:PI,pitch:.1}],ROUTES,RINGS:[],places:()=>['gun',null],
    WAYS:()=>ROUTES.map(r=>R.plan(r,R.round(r.from),R.round(r.to))),
    // Nothing grows where it flies.
    CLEAR:(()=>{let l=null;return (x,y,z)=>{if(!l){l=[];for(const r of ROUTES){const K=[R.round(r.from),R.round(r.to)],w=R.plan(r,...K);for(let t=0;t<w.T;t+=.12)l.push(w.at(t).at);for(const k of K)for(let t=0;t<k.T;t+=.3)l.push(k.at(t).at);}}let d=1e9;for(const q of l){const e=hypot(x-q[0],y-q[1],z-q[2]);if(e<d)d=e;}return d-6;};})(),
    ledgeAt:p=>p.ground?[A,C].findIndex(q=>hypot(p.x-q[0],p.z-q[2])<4):-1,
    // The rope goes with nothing here but the bird (swing.js: he does not move).
    ride:{S:()=>swingRules.STILL,tell:()=>null,tug:()=>[0,0,0]},
    demo:(scene,p,fight)=>birdRoom(scene,p,fight,level)});
}
// ---------- the play ----------
// The climbing room's, with the rope stick and the bird; a short list to tick, and one line of words.
function birdRoom(scene,p,fight,level){
  const {hypot}=Math,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},LIST=['Hang from the bird','Swing aside from the stone','Catch the crystal','Let go: down on the other rock','And back'],DONE=LIST.map(()=>false),tick=i=>{if(!DONE[i]){DONE[i]=true;say('climbPeak');}};
  const base=climbRoom(scene,p,fight,level),roped=ropeStickRoom(scene,p,fight,level,()=>base),plain=level.part;
  const room=bigBird(level,level.ROUTES,{scene,p,fight,room:roped,on(e,d){if(e==='hang')tick(0);if(e==='past')tick(1);if(e==='gift')tick(2);if(e==='stand'&&d&&d.r&&room.bird.S.landed)tick(d.r.name==='back'?4:3);}});
  const css=document.createElement('style');css.textContent=`.level-bird #climbHint{top:auto;bottom:calc(var(--bars) + var(--u,2px)*8);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*10);border-radius:0;background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
.level-bird #climbHint kbd,#birdList kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);text-align:center;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#birdList{position:fixed;left:0;top:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*9) calc(var(--u,2px)*7) calc(var(--u,2px)*6);pointer-events:none;background:linear-gradient(90deg,#0b0705c8,#0b0705b4 74%,#0b070500);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*13) Thin,Arial,sans-serif;color:#e6d6bc;opacity:0;transition:opacity .4s}.play #birdList{opacity:1}
#birdList p{position:relative;margin:0;padding:0 calc(var(--u,2px)*16) 0 calc(var(--u,2px)*16);white-space:nowrap;opacity:.86}#birdList p b{position:absolute;left:0;width:calc(var(--u,2px)*10);text-align:right;font-weight:400;color:#b99c7c}#birdList p.ok{opacity:.5}#birdList p.on{opacity:1;color:#fff3e0;background:linear-gradient(90deg,#b98a5e55,#b98a5e00)}#birdList div{margin:calc(var(--u,2px)*5) 0 0 calc(var(--u,2px)*3);color:#cbb294}`;document.head.appendChild(css);
  const box=document.createElement('aside');box.id='birdList';box.innerHTML=LIST.map((q,i)=>`<p><b>${i+1}</b>${q}</p>`).join('')+'<div><kbd>T</kbd> back to the start</div>';document.body.appendChild(box);const rows=[...box.querySelectorAll('p')];let drawn='',then=performance.now();
  return Object.assign(Object.create(room),{done:DONE,list:box,key(code){if(code==='Minus')DONE.fill(false);return room.key(code);},
    // (Down on the plain: nothing to do there: up again.)
    update(dt){room.update(dt);if(p.ground&&p.y<60&&!room.bird.flies&&room.bird.U.dark<0){room.bird.U.camp=room.bird.U.camp||{part:0,at:[level.start.x,level.start.y,level.start.z],yaw:level.start.yaw,pitch:0};room.bird.U.dark=0;}
      const i=DONE.findIndex(q=>!q),s=i+'|'+DONE.map(Number).join('');if(s!==drawn){drawn=s;rows.forEach((e,j)=>e.className=(DONE[j]?'ok ':'')+(j===i?'on':''));}},
    view(camera){const now=performance.now(),dt=Math.min(.1,Math.max(0,now-then)/1000);then=now;room.view(camera);level.plain.view(camera,dt);if(level.outside)level.outside.view(camera,dt,{st:'none',v:0});}});
}
