'use strict';
// THE WAR BELLS' ROOM (?level=bells): his side in the evening sun, bent like a bay, while he walks: two bells far from each other, between them the listener asleep in its hole (foe-listener.js), and one must get from the first ledge, under the one bell, past it, to the last ledge, over the other one. Which bell first?
//   Straight past it: ring the FAR one: it goes there, and the way past its hole is free; on the ledge behind it wait until it has gone home, then ring the first one: now the way up to the last ledge is free. Whoever rings the near one first has it over his head; whoever rings the same one twice has less time.
//   Straight past it without a shot: so slowly that it does not wake. And the long low way round under it, out of its hearing.
// Nobody is hurt, nothing runs out; the bells are as good as new after 30 s, it always goes home again.
// bellPlace: the wall, the ledges, where the bells and the hole are (pure); bellRoomLevel: the room; buildBellScene: its picture (as the war banner's room: sky and light: parts/kit-sky.js, his rock: parts/kit-looks.js). The rules of his walk are those of the practice leg, exactly (giant-room.js, carry.js).
const bellPlace=(()=>{
  const {sin,cos,abs,min,max}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // BELLS: as in any list for warBells; DEN: as in any list for listener; SUN: low, a little from the left, before the wall.
  const BELLS=[{u:-13.2,v:10.2,hang:0,size:1,turn:18,out:1.3},{u:15.4,v:19.2,hang:1,size:1.05,turn:-14,out:1.35}],DEN=[{u:.4,v:12,turn:0,lies:-24,size:1,hears:1,sleep:3,roams:45}],SUN=[-.34,.42,.84];
  // The first; behind the hole; the last; those on the low way.
  const LEDGES=[{x:-14.5,y:0,w:3.6,d:3.6,h:3.2},{x:-7.4,y:12.6,w:1.7,d:1.5,h:2.2},{x:8.2,y:13.4,w:1.9,d:1.6,h:2.2},{x:15.2,y:22.6,w:2.6,d:2.0,h:2.4},{x:-4,y:-1.2,w:1.7,d:1.5,h:2},{x:6.5,y:-.6,w:1.7,d:1.5,h:2},{x:17,y:.4,w:1.8,d:1.5,h:2},{x:21.4,y:11.2,w:1.7,d:1.5,h:2}];
  const wave=(a,b)=>.45*sin(a*.52+1.3)*cos(b*.31)+.22*sin(a*1.3+b);
  // How far his face stands out there (m): a bay, its two sides come round towards one.
  const face=(x,y)=>.0098*x*x+.32*sin(y*.21+.8)+.26*sin(x*.27+y*.11)+.9*ease(5,-9,y)-.010*max(0,y-24)**2;
  // How far inside his armour (m), less than 0: in the rock: a field of plates between the low way and the way past the hole, another one over all of it.
  const sunk=(x,y)=>max(min(x-2.4+wave(y,1),16.6-x+wave(y,4),y-3+wave(x,2),9.6-y+wave(x,5)),min(y-17.4+wave(x,3)*1.1,9.4-x+wave(y,6)*1.2));
  return {BELLS,DEN,SUN,LEDGES,face,sunk,ease};
})();

function bellRoomLevel(){
  const {abs,min,max,hypot,sin,cos,PI}=Math,W=bellPlace,noise=caveNoise(20261230),forms=edgeRock.forms({seed:47}),{face,sunk}=W,TOP=W.LEDGES[3].y;
  const BOX={x0:-25,x1:26.6,y0:-8,y1:29.8,z0:-5.4,z1:12.6,cell:.3};
  const lean=(f,x,y,e=.2)=>hypot(1,(f(x+e,y)-f(x-e,y))/(2*e),(f(x,y+e)-f(x,y-e))/(2*e));
  // Its hole is taken out of the rock as that is made (listenerRules.carve).
  const wallFoot0=(u,v)=>[u,v,face(u,v)+.1],q0=listenerRules.clean(W.DEN[0]),dig=listenerRules.carve([{at:wallFoot0(q0.u,q0.v),out:[0,0,1],size:q0.size}]);
  function layer(y){const near=W.LEDGES.filter(q=>y>q.y-q.h-1.7&&y<q.y+1.5),L=new Map(),den=abs(y-q0.v)<2.4;return (x,z)=>{let c=L.get(x);if(!c)L.set(x,c=[face(x,y),1/lean(face,x,y),max(0,min(1,-sunk(x,y)/.5+.1))]);
    const col=z-c[0];if(col>4.8)return min(6,(col-2.6)*c[1]+.4);if(col<-3.8)return max(-4,col*.6);const hole=den&&abs(x-q0.u)<3;if(col<-2&&!hole)return max(-4,col*.6);
    let o=0;if(col>-2.2){const f=forms(x,y,z);o=(f.out+.10*noise(x*.5,y*.45,z*.5)+.04*noise(x*1.3+3,y*1.1,z*1.3))*(.12+.88*c[2]);}let d=min(6,(col-o)*.9*c[1]);for(const q of near)d=edgeRock.ledge(d,col,x-q.x,y-q.y-.03*noise(x*1.1,q.y,z*1.1),q);if(hole)d=dig(x,y,z,d);return max(-4,d);};}
  const field=caveField(layer,BOX),rock=(x,y,z)=>x>BOX.x0+.4&&x<BOX.x1-.4&&y>BOX.y0+.4&&y<BOX.y1-.4&&z<BOX.z1-.4&&z>BOX.z0+.4?field.at(x,y,z):(z-face(x,y))*.6;
  const F=rock;
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const kit=caveKit(F,{top:TOP+9,bottom:-60,brow:.15}),M=kit.movement;let you=null;
  const wallAt=(f,y)=>{const x=(you?you.x:0)+(Math.random()-.5)*7;let z=12;for(let i=0;i<80;i++){const d=rock(x,y,z);if(d<.01)break;z-=max(.02,d*.8);}return {x,y,z,n:normal(x,y,z)};};
  const slick=(x,y,z)=>sunk(x,y)>.08;
  const Q=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'bells',revolver:true,title:'WAR BELLS',goal:'Past the listener, up to the last ledge',note:'Test room: two old bells, and the listener asleep between them. A shot brings it to you. Only a bell draws it somewhere else: shoot one from far away, or strike it with a pick. Which bell first?',
    live:false,bloomLuma:true,kit:[],egg:null,start:null,sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,stone:rock,slick,
    LAND:999,TOP:TOP+9,WAY_UP:999,spikes:[],LEDGES:[],KINDS:[],SPOTS:{},RESTS:[],LEANS,field,rock,F,normal,wallAt,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:slick(q.x,q.y,q.z)?'bronze':'stone',tile:-1,lean:n.y<LEANS}),
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:['','Left arm at full reach: click '+Q[0]+' to let go','Right arm at full reach: click '+Q[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+Q[0]+' pickaxe back','<kbd>F</kbd> shoot · '+Q[1]+' pickaxe back'],
    part:()=>0,ledgeAt(p){if(!p.ground)return -1;let b=-1,d=3.4;level.LEDGES.forEach((q,i)=>{const e=hypot(p.x-q.x,p.z-q.z);if(abs(p.y-q.y)<.7&&e<d){b=i;d=e;}});return b;},
    demo:(scene,p,fight)=>{you=p;return bellRoom(scene,p,fight,level);},
    get map(){return tex||(tex=stoneNoise(grain));},buildScene:(scene,shared,renderer)=>buildBellScene(scene,shared,renderer,level)};
  // Where you are put: on each ledge, looking where one goes on.
  const stand=(x,y,out,to,pitch=0)=>{let z=face(x,y)+out,f=y;for(let k=0;k<24;k++){f=kit.floorAt(x,z,y+.5);if(abs(f-y)<.6&&!kit.insideBody(x,f,z,1.8,kit.R))break;z+=k%2?-.1*k:.1*k;}const g=[to[0]-x,face(...to)-z];return {x,y:abs(f-y)<.6?f:y,z,yaw:Math.atan2(-g[0],-g[1]),pitch};};
  // (From the first one one sees the hole, and the far bell over it.)
  const L=W.LEDGES,to=[[3,13],[0,13],[14,19],[10,24],[6,0],[16,1],[21,11],[17,22]];L.forEach((q,i)=>level.LEDGES.push(stand(q.x+(i?0:.7),q.y,i?.8:2.6,to[i],[.36,.05,.45,0,.1,.1,.6,.6][i])));
  level.start=level.LEDGES[0];level.KINDS.push(...level.LEDGES.map((q,i)=>i?'bulge':'ring'));for(const k of ['ring','side','front','rear','hole','belt'])level.SPOTS[k]=0;
  for(const q of carryCourse.WALK)if(q[0]==='down')q[2]=12;
  carryRules.WAYS.forward=[-1,0,0];carryRules.WAYS.back=[1,0,0];
  // A light of its own for the listener (foe-listener-look.js: BELL): this evening's.
  {const l=hypot(...W.SUN);level.daylight={sun:W.SUN.map(v=>v/l),sunCol:[1.62,1.02,.60],skyCol:[.26,.25,.36],low:[.22,.150,.105],tint:[1.22,.80,.47]};}
  const foot=(q,u,v,out=0)=>{let z=12;for(let i=0;i<240;i++){const d=rock(u,v,z);if(d<.004)break;z-=max(.004,d*.8);}return [u,v,z+out];};
  level.den={at:wallFoot0(q0.u,q0.v),out:[0,0,1]};
  listener(level,W.DEN,{taught:3,place:()=>level.den.at,out:()=>[0,0,1]});
  return warBells(level,W.BELLS,{place:foot,out:(q,u,v)=>{const n=normal(...foot(q,u,v,.1)),e=.8,a=(face(u+e,v)-face(u-e,v))/(2*e),l=hypot(1,a);return [-a/l,0,1/l];}});
}

// ---------- the play: the practice leg's (giant-room.js), on his walk from the beginning ----------
function bellRoom(scene,p,fight,level){
  const room=giantRoom(scene,p,fight,level),C=room.course,i=C.LIST.findIndex(q=>q.parts[0].move==='walk'),part=C.LIST[i].parts[0];
  Object.assign(part,{say:''});C.to(i);delete level.auto;/* (nobody has told the climber of its own the way here) */
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)for(const q of [...nav.children])if(/Next thing|The one before|climbs by itself/.test(q.textContent))q.remove();
  level.fxHere=room.chips||null;/* (the rock's dust and chips: room.fx is the bombs' own) */let line='';
  return Object.assign(Object.create(room),{key(code){if(code==='KeyQ'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length))return 'eat';if(code==='Minus'){const r=room.key(code);C.to(i);return r;}return room.key(code);},
    update(dt){room.update(dt);const H=game.demo&&game.demo.listeners,c=H&&H.dens[0].list[0],q=C.M.tell(),B=level.bells.play,rung=B&&B.list.some(b=>b.C.since<9);if(!c)return;
      line=p.ground&&p.y>TOPS-.6?'You are past it':q&&q.on?room.course.line:c.st==='sleeps'?(p.y>9&&!rung?'It sleeps: only slow strokes, or a bell':'A shot brings it to you. Only a bell draws it off: which one first?'):c.st==='homes'||c.st==='lies'?'It goes home':rung&&c.lured?(c.st==='listens'?'It sits at the bell. Now!':'It goes to the bell. Now!'):'';
      if(level.hints[0]!==line)level.hints[0]=line;}});
}
const TOPS=bellPlace.LEDGES[3].y;

// ---------- the picture ----------
function buildBellScene(scene,shared,renderer,level){
  const {min,max,abs,hypot,round}=Math,W=bellPlace,B=level.field.box,V=THREE.Vector3,at=(x,y,z)=>level.field.at(x,y,z);
  const sky=partSky(scene,shared,renderer,level,{sun:W.SUN,lamps:[[0,-900,0,1,0,0,0]],mid:[1,10.5,3],half:29,size:2048}),{U,glsl}=sky,looks=partLooks(U,glsl.replace('SUNLIGHT=vec3(4.9,2.55,1.08)','SUNLIGHT=vec3(2.95,1.56,.70)'));
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap,boom:{value:new THREE.Vector4()}}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.9,.4,.8]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;},forms=edgeRock.forms({seed:47});
  const open=(F,x,y,z,n)=>{let o=0;for(const [h,w] of [[.24,.30],[.68,.34],[1.65,.30],[3.6,.22]]){const d=F(x+n[0]*h,y+n[1]*h,z+n[2]*h);o+=w*max(0,1-max(0,d)/h);}return max(.12,1-o);};
  // (how: how far to a seam, which face, how open it lies, how far in the armour.)
  function rock(mesh,F,fine){const n=mesh.pos.length/3,N=new Float32Array(n*3),H=new Float32Array(n*4),e=.12;for(let i=0;i<n;i++){const x=mesh.pos[i*3],y=mesh.pos[i*3+1],z=mesh.pos[i*3+2];let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;N.set([a,b,c],i*3);const f=forms(x,y,z),s=fine&&!level.slick(x,y,z)?min(.44,.5+W.sunk(x,y)):.5+W.sunk(x,y);H.set([f.edge,f.id*5.7%1/5.7,fine?open(level.stone,x,y,z,[a,b,c]):.9,max(0,min(1,s))],i*4);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('how',new THREE.BufferAttribute(H,4));g.setIndex(mesh.idx);return g;}
  put(rock(caveMesh(level.field,at),at,true),looks.stone);
  // It goes on to all sides, and bends away.
  {const row=(a,b,lo,hi,s)=>{const l=[];for(let v=lo;v<a;v+=s)l.push(v);l.push(a);const n=round((b-a)/2);for(let i=1;i<n;i++)l.push(a+(b-a)*i/n);l.push(b);for(let v=b+s;v<=hi;v+=s)l.push(v);return l;},e=.3,x0=B.x0+e,x1=B.x1-e,y0=B.y0+e,y1=B.y1-e,xs=row(x0,x1,x0-40,x1+40,2),ys=row(y0,y1,y0-120,y1+110,2),pos=[],idx=[],away=(v,a,b)=>max(0,a-v,v-b),
    z=(x,y)=>{const u=max(x0-1,min(x1+1,x));return W.face(u,y)+forms(x,y,W.face(u,y)).out*.88-.05-.03*away(x,x0-1,x1+1)**2-.0035*away(y,y0-20,y1+20)**2-.25*max(0,min(2,x-x0,x1-x,y-y0,y1-y));};
    for(const y of ys)for(const x of xs)pos.push(x,y,z(x,y));const w=xs.length;for(let j=1;j<ys.length;j++)for(let i=1;i<w;i++){if(xs[i]>x0+2.5&&xs[i-1]<x1-2.5&&ys[j]>y0+2.5&&ys[j-1]<y1-2.5)continue;const a=(j-1)*w+i-1;idx.push(a,a+1,a+w+1,a,a+w+1,a+w);}put(rock({pos,idx},(x,y,q)=>q-z(x,y),false),looks.stone);}
  const out=level.outside={sky,U,dotAt:{value:.001},foot2:[0,0,0],stood:0};
  // ---------- what giant-room.js asks for ----------
  let then=performance.now(),other=0;const size=new THREE.Vector2();
  Object.assign(out,{step(dt,M){const x=-M.S.at[0];if(x>other+4)other=x+8;out.foot2[1]=0;out.foot2[2]=M.S.at[2]+x-other;/* (his other foot steps past this one: the gauge shows it) */return {};},lands(){},
    crumble(P,n,how={}){const f=level.fxHere;if(!f)return;const q={x:P[0],y:P[1],z:P[2]},o={x:0,z:1};if(how.kind==='dust'||how.kind==='leaf')f.dust(q,o,min(6,n),{size:.14*(how.size||1),life:1.6});else f.chips(q,o,min(8,n),{size:.05*(how.size||1),life:1.6,speed:how.v||.6});},
    view(camera,M){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;out.dotAt.value=2*Math.tan(camera.fov*Math.PI/360)/renderer.getDrawingBufferSize(size).y;sky.view(camera,dt,M);}});
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
}
if(typeof module!=='undefined')module.exports={bellPlace,bellRoomLevel};
