'use strict';
// THE WATCH LAMP'S ROOM (?level=lamp): a wide wall of his by night, high over the clouds, while he walks; the lamp stands out from a rib of rock on the right (foe-lamp.js), its light goes up the wall in a zigzag. One starts far off to its left, out of its reach, and can watch it; climbs past it from cover to cover, or round behind it to its belt. Nobody is hurt; a new belt hangs there some time after the old one was pulled out.
// lampPlace: the wall, its ledges, what there is to hide behind (pure); lampLevel: the room. The rules of his walk are those of the practice leg, exactly (giant-room.js, carry.js); sky and light: parts/kit-sky.js, turned to night here; his rock: parts/kit-looks.js.
const lampPlace=(()=>{
  const {sin,cos,abs,min,max,hypot,exp,PI}=Math;
  // x: aside, y: up (m). The lamp: where it is bolted to the rock.
  const LAMP={x:15.8,y:15.6},ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // w: half as wide, d: how deep, h: how far under it it runs back into the wall. The first: where one starts; the last: the top; the last but one: beside the lamp's floor, out of its sight.
  const LEDGES=[{x:-17,y:0,w:3.6,d:2.7,h:3.6},{x:-9.6,y:5.4,w:1.6,d:1.7,h:2.8},{x:-1.6,y:9.8,w:1.6,d:1.7,h:2.8},{x:5.2,y:13.3,w:1.6,d:1.7,h:2.6},{x:-6.4,y:16.6,w:1.6,d:1.7,h:2.8},{x:-2.4,y:23.4,w:1.8,d:1.8,h:2.8},{x:6.2,y:22.2,w:1.6,d:1.7,h:2.8},{x:11.7,y:14.4,w:1.1,d:1.3,h:2.4},{x:.4,y:29.6,w:1.9,d:1.7,h:3.4}],STEPS=[{x:-6.3,y:7.5,w:.75,d:.8,h:1.1}];
  // What there is to hide behind, one of each kind: IRONS: ribs of his armour, edge on; BOARDS: old planks: two bursts, then they are gone; NOSE: a nose of his rock, a narrow step (STEPS) behind it; HOLLOW: a niche over a ledge; BOULDER: a great stone that lies on one.
  const IRONS=[{x:6.9,y:14.35,h:2.4,turn:6},{x:-4.7,y:17.7,h:2.5,turn:-6},{x:7.9,y:23.25,h:2.4,turn:5}],BOARDS=[{x:-7.9,y:6.5,h:2.4,turn:6},{x:-3.0,y:14.0,h:2.4,turn:4}],NOSE=[{x:-4.9,y:8.7,w:.55,h:1.75,out:2.1}],HOLLOW=[{x:-1.3,y:11.0,w:.85,h:1.25,d:2.1}],BOULDER=[{x:-.65,y:24.3,r:1.3}];
  // Where its light goes: from place to place on the wall, so long it rests there (s): from the foot to the top in a zigzag, then down again.
  const LIGHT=[[-10,5.6,1],[1.5,9.6,.7],[-8.5,13.2,.7],[3.6,17,.7],[-6.5,20.8,.7],[4.6,25,1]];
  // The bell: the plainest stand-in for the game's bells: shot at it rings, and the lamp turns to it.
  const BELL={x:-14.6,y:12.4};
  // The two ways up, where the middle of a climber goes: past it to the top; round to its belt.
  const WAYS={past:[[-17,1],[-9.6,6.4],[-6.3,8.5],[-6.2,11.2],[-1.6,10.8],[-3.9,14],[-5.6,14.3],[-8.3,15.4],[-8.2,17.2],[-6.4,17.6],[-5.9,20.4],[-2.4,24.4],[.4,31]],up:[[-1.6,10.8],[-.2,13],[5.2,14.3],[8.4,15.4],[11.7,15.4],[14.2,15.6]]};
  // How far the plain wall stands out: a wide swell, and on the right a rib of rock that carries the lamp: so it looks back at the wall. Under -5 m it draws back: there is nothing to hold there, whoever slides so deep falls free, and is brought up again; so it does at both ends.
  const face=(x,y)=>-.011*max(0,-x-18)**2+5.2*ease(6.2,14.6,x)+.45*sin(y*.17+.8)+.35*sin(x*.23+y*.08)-1.4*min(14,max(0,-5-y))-1.7*min(40,max(0,abs(x+1)-22));
  return {LAMP,LEDGES,STEPS,IRONS,BOARDS,NOSE,HOLLOW,BOULDER,LIGHT,BELL,WAYS,face,ease};
})();

function lampLevel(){
  const {abs,min,max,hypot,sin,cos,PI,floor,ceil}=Math,W=lampPlace,R=lampRules,noise=caveNoise(20261229),forms=edgeRock.forms({seed:9}),{ease,face}=W,TOP=W.LEDGES[W.LEDGES.length-1].y;
  const BOX={x0:-25,x1:25,y0:-7,y1:39,z0:-5,z1:12.5,cell:.25};
  function layer(y){const near=[...W.LEDGES,...W.STEPS].filter(q=>y>q.y-q.h-1.7&&y<q.y+1.5),nose=W.NOSE.filter(q=>abs(y-q.y)<q.h+2),hollow=W.HOLLOW.filter(q=>abs(y-q.y)<q.h+2),stones=W.BOULDER.filter(q=>abs(y-q.y)<q.r+2);return (x,z)=>{const col=z-face(x,y);if(col>4)return min(6,col-2.6);if(col<-2)return max(-4,col*.9);const f=forms(x,y,z);let d=(col-f.out-.10*noise(x*.5,y*.45,z*.5)-.04*noise(x*1.3+3,y*1.1,z*1.3))*.88;for(const q of nose){const v=(y-q.y)/q.h,r=.35*noise(x*.7+9,y*.6,z*.6),e=R.box(x-q.x-.22*v-.2*r,y-q.y,col-q.out*.4,q.w*(1-.25*v*v)-.1,q.h-.2,q.out*(.62-.10*v*v)-.1,0)-.22+.16*r,k=max(0,.5-abs(d-e))/.5;d=min(d,e)-k*k*.125;}for(const q of stones){const e=(hypot((x-q.x)*.95,(y-q.y)*1.05,(col-.95)*.85)-q.r-.26*noise(x*.8+4,y*.8,z*.8)-.09*noise(x*2.1,y*2.1+5,z*2.1))*.85;d=min(d,e);}for(const q of near)d=edgeRock.ledge(d,col,x-q.x,y-q.y-.03*noise(x*1.1,q.y,z*1.1),q);for(const q of hollow){const v=(y-q.y)/q.h,e=R.box(x-q.x+.12*noise(y*.8,3,z*.7),y-q.y,col+q.d*.5-.4,q.w*(1-.22*max(0,v)**2),q.h*(1-.10*(x-q.x)**2),q.d*.5+.4,.38)+.10*noise(x*1.1+7,y*.9,z*1.1);d=max(d,-e);}return d;};}
  const field=caveField(layer,BOX),rock=(x,y,z)=>x>BOX.x0+.4&&x<BOX.x1-.4&&y>BOX.y0+.4&&y<BOX.y1-.4&&z<BOX.z1-.4&&z>BOX.z0+.4?field.at(x,y,z):z>BOX.z1-.5?max(1.5,z-face(x,y)-3):(z-face(x,y))*.8;
  const stone=(x,y,z)=>rock(x,y,z);
  const F=(x,y,z)=>{let d=stone(x,y,z);if(d>0)for(const f of level.more)d=f(x,y,z,d);return d;};
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const kit=caveKit((x,y,z)=>F(x,y,z),{top:TOP+9,bottom:-60,brow:.15}),M=kit.movement;let you=null;
  const wallAt=(f,y)=>{const x=(you?you.x:0)+(Math.random()-.5)*7;let z=12;for(let i=0;i<80;i++){const d=rock(x,y,z);if(d<.01)break;z-=max(.02,d*.8);}return {x,y,z,n:normal(x,y,z)};};
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'lamp',revolver:true,dusk:1,title:'WATCH LAMP',goal:'Climb past its light',note:'Test room: an old war machine still stands guard. Its light goes the same way again and again. Stay out of it, or get behind rock or iron at once: it shoots. Shoot its glass: dark for 20 seconds. Climb up behind it and pull out its belt.',
    live:false,bloomLuma:true,kit:[],egg:null,start:null,sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,more:[],stone,
    LAND:TOP,TOP:TOP+9,WAY_UP:TOP,spikes:[],LEDGES:[],KINDS:[],SPOTS:{},RESTS:[],LEANS,field,rock:(x,y,z)=>F(x,y,z),F,normal,wallAt,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:'stone',tile:-1,lean:n.y<LEANS}),
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:['','Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt(p){if(!p.ground)return -1;let b=-1,d=4.2;level.LEDGES.forEach((q,i)=>{const e=hypot(p.x-q.x,p.z-q.z);if(abs(p.y-q.y)<.7&&e<d){b=i;d=e;}});return b;},
    demo:(scene,p,fight)=>{you=p;return lampRoom(scene,p,fight,level);},
    get map(){return tex||(tex=stoneNoise(grain));},buildScene:(scene,shared,renderer)=>buildLampScene(scene,shared,renderer,level)};
  // Where you are put: on each ledge, facing the wall; at the first looking up at the lamp.
  const stand=q=>{const l=[];for(let e=.2;e<3.6;e+=.05){const z=face(q.x,q.y)+e,f=kit.floorAt(q.x,z,q.y+.3);if(abs(f-q.y)<.35&&!kit.insideBody(q.x,f,z,1.8,kit.R))l.push([z,f]);else if(l.length)break;}const [z,y]=l.length?l[floor(l.length*.4)]:[face(q.x,q.y)+1,q.y];return {x:q.x,y,z,yaw:0,pitch:.3};};
  level.LEDGES.push(...W.LEDGES.map(stand));Object.assign(level.LEDGES[0],{yaw:-1.02,pitch:.30});level.start=level.LEDGES[0];level.KINDS.push(...level.LEDGES.map((q,i)=>i?'bulge':'ring'));for(const k of ['ring','side','front','rear','hole','belt'])level.SPOTS[k]=0;
  // He walks to the left here: so all three of his moves are felt, as at his side.
  // On this foot he stands as long as the great one does (carry.js: a practice step stands 7 s): 12 s to climb in.
  for(const q of carryCourse.WALK)if(q[0]==='down')q[2]=12;
  carryRules.WAYS.forward=[-1,0,0];carryRules.WAYS.back=[1,0,0];
  const put=l=>l.map(q=>({...q,z:face(q.x,q.y),n:[0,1]})),L0=W.LAMP;
  watchLamp(level,[{x:L0.x,y:L0.y,z:face(L0.x,L0.y),n:[0,1],way:W.LIGHT.map(([x,y,s])=>[x-L0.x,y-L0.y,s])},...put(W.IRONS).map(q=>({...q,cover:true})),...put(W.BOARDS).map(q=>({...q,wood:true}))],{again:14});
  // The room told as the level editor tells a wall: for lampCovers. (?level=lamp&cover: its picture lies on the rock.)
  const high=(x,y)=>{let z=12.4;for(let i=0;i<140&&z>-60;i++){const d=stone(x,y,z);if(d<.01)break;z-=max(.02,d*.8);}return z;};
  level.covers={wall:{n:[0,1],s:[1,0]},rock:{high,far:(x,y)=>max(abs(x+1)-23,-3-y)},list:[{u:L0.x,v:L0.y,way:W.LIGHT.map(([x,y,h])=>[x-L0.x,y-L0.y,h])},...W.IRONS.map(q=>({u:q.x,v:q.y,h:q.h,turn:q.turn,cover:true})),...W.BOARDS.map(q=>({u:q.x,v:q.y,h:q.h,turn:q.turn,wood:true}))],ways:[W.WAYS.past,W.WAYS.up],start:W.WAYS.past[0]};return level;
}

// ---------- the play: the practice leg's (giant-room.js), on his walk from the beginning ----------
function lampRoom(scene,p,fight,level){
  const room=giantRoom(scene,p,fight,level),C=room.course,i=C.LIST.findIndex(q=>q.parts[0].move==='walk'),part=C.LIST[i].parts[0];
  Object.assign(part,{say:'An old war machine still stands guard. Its light goes the same way again and again: climb behind it, from cover to cover',warn:'Where its light finds you, it shoots'});C.to(i);level.auto=null;
  const css=document.createElement('style');css.textContent='.level-lamp #giantList{display:none}';document.head.appendChild(css);
  if(typeof location!=='undefined'&&typeof lampCovers!=='undefined'&&/[?&]cover\b/.test(location.search))scene.add(lampCovers.cloth(lampCovers.map(level.covers)));
  bellOf(scene,level,room);
  const nav=document.querySelector('nav.climb');if(nav)for(const q of [...nav.children])if(/Next thing|The one before|climbs by itself/.test(q.textContent))q.remove();
  return Object.assign(Object.create(room),{key(code){if(code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)||code==='KeyQ')return 'eat';if(code==='Minus'){const r=room.key(code);C.to(i);return r;}return room.key(code);}});
}

// The bell: a stand-in, no more: a small one of bronze on a beam; a shot from anywhere rings it, and the lamp turns to it. (The game's own bells tell all who listen: giantNoise; foe-lamp.js listens, too.)
function bellOf(scene,level,room){
  const {S,bag,beam,turned,rod,iron,wood}=lampForm,b=bag(),Y=[0,1,0],{x,y}=lampPlace.BELL,z=lampPlace.face(x,y),R=lampRules,own=lampSkin.uniforms(),M=own.bones.value,at=[x,y,z+1.15];let a=0,v=0;
  beam(b,[0,.62,-1.6],[0,.72,.42],.20,.22,Y,S.WOOD,wood(.5),{torn:.1,seed:3});beam(b,[0,-.35,-1.3],[0,.62,-.25],.13,.14,[1,0,0],S.WOOD,wood(.3),{seed:5});b.bone=1;
  turned(b,[0,0,0],Y,[[0,.50,1],[.07,.50,1],[.07,.40,1],[.16,.38],[.22,.28],[.245,.05],[.29,-.12],[.38,-.24],[.40,-.29,1],[.35,-.29,1],[.24,-.10],[.18,.24],[0,.32]],26,S.BRONZE,[.7,.95,.25,0]);turned(b,[0,.02,0],Y,[[.255,-.03,1],[.275,0],[.255,.03,1]],26,S.BRONZE,[.5,.9,.3,0]);rod(b,[[0,.30,0],[0,-.20,0]],.022,6,S.DARK,iron(.4,.4));turned(b,[0,-.26,0],Y,[[0,-.07],[.06,-.04],[.07,.01],[.03,.07],[0,.08]],10,S.DARK,iron(.4,.4));b.bone=0;
  const hung=lampSkin.hang(scene,level,lampSkin.geometry(b),own),T=new THREE.Matrix4().makeTranslation(...at);M[0].makeTranslation(0,0,0);hung.mesh.name='bell';hung.put(T);
  const other=level.foes,hit=(o,d)=>{const w=R.plus(at,o,-1),k=R.dot(w,d);return k>0&&Math.hypot(...R.plus(w,d,-k))<.42?k-.3:Infinity;};
  level.foes={rayHit(o,d){const q=other?other.rayHit(o,d):null,k=hit(o,d);return k<(q?q.dist:Infinity)?{dist:k,bell:true,at:[0,1,2].map(i=>o[i]+d[i]*k)}:q;},shoot(h,how){if(!h.bell)return other.shoot(h,how);v+=4;if(typeof audio!=='undefined'&&audio.part)audio.part(lampSound.next('bell'),{v:.8,rate:lampSound.RATE});level.lamp.rings(at);return false;}};
  const view=room.view.bind(room);let last=performance.now();room.view=camera=>{const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;v+=(-16*a-.9*v)*dt;a+=v*dt;M[1].makeRotationZ(a);view(camera);};
}

// ---------- the picture ----------
function buildLampScene(scene,shared,renderer,level){
  const {min,max,abs,hypot,round,floor}=Math,W=lampPlace,B=level.field.box||{x0:-25,x1:25,y0:-7,y1:39},V=THREE.Vector3,at=(x,y,z)=>level.field.at(x,y,z);
  // Its sky is the evening's (kit-sky.js), turned to night: the sun is a moon, all light falls to a cold blue and little of it; two lamps: where the great light lies on the rock, and the fire at the gun's mouth (lampLight does the light itself).
  const sky=partSky(scene,shared,renderer,level,{sun:[-.60,.52,.60],lamps:[[0,-900,0,1,0,0,0],[0,-900,0,1,0,0,0]],mid:[0,15,4],half:29,size:2048}),swap=(s,...l)=>{for(const [a,b] of l){if(!s.includes(a))console.warn('night: not found: '+a.slice(0,40));s=s.replace(a,b);}return s;},MOON='vec3 moonlit(vec3 c,float k){float l=dot(c,vec3(.30,.45,.25));return mix(vec3(l),c,.10)*vec3(.17,.235,.39)*k;}\n';
  sky.glsl=swap(sky.glsl,['const vec3 SUNLIGHT=vec3(4.9,2.55,1.08);',MOON+'const vec3 SUNLIGHT=vec3(.36,.54,.92);'],['vec3 dome(vec3 d,float soft){','vec3 dome9(vec3 d,float soft){'],['// What the rock round it leaves of the sky, that way.','vec3 dome(vec3 d,float soft){return moonlit(dome9(d,soft),.9);}'],['float s=dot(N,a)*.5+.5;\n      return ','float s=dot(N,a)*.5+.5;\n      return vec3(.135,.20,.33)*('],['+vec3(.05,.045,.055);}','+vec3(.05,.045,.055));}'],['vec3(.20,.105,.052)*(.35','vec3(.010,.014,.024)*(.35'],['vec3(.55,.20,.055)*(pow(s,6.)','vec3(.035,.052,.090)*(pow(s,6.)']);
  const STARS='c=moonlit(c,.72);if(D.y>0.){vec3 q=D*160.,i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec3(127.1,311.7,74.7)))*43758.5),e=fract(h*917.3);c+=vec3(.75,.85,1.)*step(.986,h)*exp(-dot(f,f)*90.)*(.15+1.3*e*e*e)*smoothstep(.02,.35,D.y)*(1.-smoothstep(.02,.10,dot(c,vec3(1.))*.33));}';
  scene.traverse(o=>{const m=o.material,f=m&&m.fragmentShader;if(!f||!/uniform vec3 sunAt/.test(f)||!/const vec3 SUNLIGHT/.test(f))return;m.fragmentShader=swap(f,['const vec3 SUNLIGHT',MOON+'const vec3 SUNLIGHT'],/varying vec3 d;/.test(f)?['gl_FragColor=vec4(develop(c),1.);',STARS+'gl_FragColor=vec4(develop(c),1.);']:['develop(air(mix(','develop(moonlit(air(mix('],...(/varying vec3 d;/.test(f)?[]:[['*(1.-a),p)),a);','*(1.-a),p),.8)),a);']]));});
  const {U,glsl}=sky,looks=partLooks(U,glsl);
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.10,.13,.20],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap,boom:{value:new THREE.Vector4()}}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.030,.036,.055),vec3(.075,.095,.145),N.y*.5+.5)+vec3(.13,.18,.27)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.12,.02,.05]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;},forms=edgeRock.forms({seed:9});
  const open=(F,x,y,z,n)=>{let o=0;for(const [h,w] of [[.24,.30],[.68,.34],[1.65,.30],[3.6,.22]]){const d=F(x+n[0]*h,y+n[1]*h,z+n[2]*h);o+=w*max(0,1-max(0,d)/h);}return max(.12,1-o);};
  function rock(mesh,F,fine){const n=mesh.pos.length/3,N=new Float32Array(n*3),H=new Float32Array(n*4),e=.12;for(let i=0;i<n;i++){const x=mesh.pos[i*3],y=mesh.pos[i*3+1],z=mesh.pos[i*3+2];let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;N.set([a,b,c],i*3);const f=forms(x,y,z);H.set([f.edge,f.id,fine?open(level.stone,x,y,z,[a,b,c]):.9,0],i*4);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('how',new THREE.BufferAttribute(H,4));g.setIndex(mesh.idx);return g;}
  put(rock(caveMesh(level.field,at),at,true),looks.stone);
  // It goes on to all sides, and bends away.
  {const row=(a,b,lo,hi,s)=>{const l=[];for(let v=lo;v<a;v+=s)l.push(v);l.push(a);const n=round((b-a)/2);for(let i=1;i<n;i++)l.push(a+(b-a)*i/n);l.push(b);for(let v=b+s;v<=hi;v+=s)l.push(v);return l;},e=.3,x0=B.x0+e,x1=B.x1-e,y0=B.y0+e,y1=B.y1-e,xs=row(x0,x1,x0-46,x1+46,2),ys=row(y0,y1,y0-120,y1+110,2),pos=[],idx=[],away=(v,a,b)=>max(0,a-v,v-b),z=(x,y)=>W.face(x,y)+forms(x,y,W.face(x,y)).out*.88-.05-.012*away(x,x0-4,x1+4)**2-.0035*away(y,y0-20,y1+20)**2-.25*max(0,min(2,x-x0,x1-x,y-y0,y1-y));
    for(const y of ys)for(const x of xs)pos.push(x,y,z(x,y));const w=xs.length;for(let j=1;j<ys.length;j++)for(let i=1;i<w;i++){if(xs[i]>x0+2.5&&xs[i-1]<x1-2.5&&ys[j]>y0+2.5&&ys[j-1]<y1-2.5)continue;const a=(j-1)*w+i-1;idx.push(a,a+1,a+w+1,a,a+w+1,a+w);}put(rock({pos,idx},(x,y,q)=>q-z(x,y),false),looks.stone);}
  const out=level.outside={sky,dotAt:{value:.001},foot2:[0,0,0],stood:0};
  // ---------- what giant-room.js asks for ----------
  let then=performance.now(),other=0;const size=new THREE.Vector2();
  Object.assign(out,{step(dt,M){const x=-M.S.at[0];if(x>other+4)other=x+8;out.foot2[1]=0;out.foot2[2]=M.S.at[2]+x-other;/* (his other foot steps past this one: the gauge shows it) */return {};},lands(){},
    crumble(P,n,how={}){const f=level.lamp.S.fx;if(!f)return;const q={x:P[0],y:P[1],z:P[2]},o={x:0,z:1};if(how.kind==='dust'||how.kind==='leaf')f.dust(q,o,min(6,n),{size:.14*(how.size||1),life:1.6});else f.chips(q,o,min(8,n),{size:.05*(how.size||1),life:1.6,speed:how.v||.6});},
    view(camera,M){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;out.dotAt.value=2*Math.tan(camera.fov*Math.PI/360)/renderer.getDrawingBufferSize(size).y;sky.view(camera,dt,M);}});
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
}
if(typeof module!=='undefined')module.exports={lampPlace};
