'use strict';
// THE SLIDE ROPE'S ROOM (?level=slide): high over the clouds, at sunset, while he walks: a deep gap is broken out of him, wider than anybody jumps. Over it still hang two of the old ropes: one from the upper left down to the lower right, one from the upper right down to the lower left; between them one climbs up again: so one goes round and round. Nobody is hurt.
// slidePlace: the wall, the ends of the ropes, the ledges (pure); slideLevel: the room; buildSlideScene: its picture. The rules of his walk are those of the practice leg, exactly (giant-room.js, carry.js); sky and light: parts/kit-sky.js, his rock: parts/kit-looks.js. (From the harpoon's room, harpoon-room.js.)
const slidePlace=(()=>{
  const {sin,cos,abs,min,max,hypot,exp,PI}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // ROPES: where the high end of each stands; its own numbers (slide-rope.js).
  const ROPES=[{x:-20.2,y:12,aside:38,down:11.4,bow:1.9},{x:20.4,y:13.2,aside:-37.4,down:13.4,bow:2.0}];
  // Small ledges to rest on, on the way up between them.
  const LEDGES=[{x:17.3,y:6.9,w:2.5,d:1.8,h:4.2}];
  // SHELF: low on the left his rock comes far forward; its top is a broad ledge.
  const SHELF=6.3,wave=(a,b)=>.45*sin(a*.52+1.3)*cos(b*.31)+.22*sin(a*1.3+b);
  // The gap: how far inside it (m; less than 0: outside), its left and its right edge, ragged.
  const left=y=>-13.9+.55*sin(y*.43+.4)+.28*sin(y*1.13+2)+.9*ease(8,2,y),right=y=>12.7+.6*sin(y*.37+2.2)+.26*sin(y*1.21)-.8*ease(14,19,y),gap=(x,y)=>min(x-left(y),right(y)-x);
  // How far his face stands out there (m): plain: without the shelf; slab: the shelf's own face, as if it went on up (under -50: there is none).
  const lip=(x,y)=>ease(-11.6,-14.6,x)*(1-.16*ease(-17,-12.6,x))*(6.3+.35*sin(y*.7+x*.3)-1.0*ease(1.5,-7,y)),top=(x,z)=>SHELF+.16*sin(x*.9+z*.5)+.03*(6-z);
  function face(x,y){const s=lip(x,y);return y<SHELF&&s>.05?plain(x,y)+s*(1-ease(-1.1,2.4,gap(x,y))):plain(x,y);}
  function plain(x,y){
    const g=gap(x,y),k=ease(-1.1,2.4,g),deep=-9.4+1.5*sin(x*.31+y*.13)+.9*sin(y*.24-x*.17+1)+.012*x*x;
    const flat=.35*sin(y*.21+.8)+.28*sin(x*.27+y*.11)+.5*ease(4,-6,y)-.022*max(0,abs(x)-22)**2;return flat*(1-k)+deep*k;
  }
  // How far inside his armour (m), less than 0: in the rock: it is torn off round the gap; far out it is still there, and nothing holds.
  const sunk=(x,y)=>max(abs(x+.5)-26.2+wave(y,2)+.5*sin(y*1.1),y-20.6+wave(x,4)*1.2+.4*sin(x*1.4),-7.4-y+wave(x,5));
  return {ROPES,LEDGES,SHELF,gap,face,plain,lip,top,sunk,ease};
})();

function slideLevel(){
  const {abs,min,max,hypot,sin,cos,PI,floor}=Math,W=slidePlace,noise=caveNoise(20261229),forms=edgeRock.forms({seed:23}),{face,sunk}=W,TOP=W.ROPES[1].y;
  const BOX={x0:-28,x1:28,y0:-10,y1:23,z0:-12.6,z1:9.6,cell:.28};
  // (Told so that a step into the rock is never told too long: the face is steep in places.)
  const {smin,smax}=edgeRock,slab=(x,y)=>W.plain(x,y)+W.lip(x,y)*(1-W.ease(-1.1,2.4,W.gap(x,y))),lean=(f,x,y,e=.2)=>hypot(1,(f(x+e,y)-f(x-e,y))/(2*e),(f(x,y+e)-f(x,y-e))/(2*e));
  function layer(y){const near=W.LEDGES.filter(q=>y>q.y-q.h-1.7&&y<q.y+1.5),L=new Map(),low=y<W.SHELF+1.6;return (x,z)=>{let c=L.get(x);if(!c){const s=low&&W.lip(x,y)>.05;L.set(x,c=[W.plain(x,y),1/lean(W.plain,x,y),max(0,min(1,-sunk(x,y)/.5+.1)),s?slab(x,y):-99,s?1/lean(slab,x,y):1]);}
    // (His wall, and the shelf before it; each told so that a step into the rock is never told too long.)
    const col=z-c[0],col2=z-c[3];if(col>4.5&&col2>4.5)return min(6,min((col-2.6)*c[1],(col2-2.6)*c[4])+.4);if(col<-2)return max(-4,col*.6);
    const f=forms(x,y,z),o=(f.out+.10*noise(x*.5,y*.45,z*.5)+.04*noise(x*1.3+3,y*1.1,z*1.3))*(.12+.88*c[2]);let d=min(6,(col-o)*.9*c[1]);for(const q of near)d=edgeRock.ledge(d,col,x-q.x,y-q.y-.03*noise(x*1.1,q.y,z*1.1),q);if(c[3]>-50)d=smin(d,smax((col2-o)*.9*c[4],(y-W.top(x,z)-.05*noise(x*.9,3,z*.9))*.95,.16),.30);return max(-4,d);};}
  const field=caveField(layer,BOX),rock=(x,y,z)=>x>BOX.x0+.4&&x<BOX.x1-.4&&y>BOX.y0+.4&&y<BOX.y1-.4&&z<BOX.z1-.4&&z>BOX.z0+.4?field.at(x,y,z):z>BOX.z1-.5?max(1.2,(z-8)*.8):(z-face(x,y))*.4;
  const F=(x,y,z)=>{let d=rock(x,y,z);if(d>0)for(const f of level.more)d=f(x,y,z,d);return d;};
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const kit=caveKit((x,y,z)=>F(x,y,z),{top:TOP+9,bottom:-60,brow:.15}),M=kit.movement;let you=null;
  const wallAt=(f,y)=>{const x=(you?you.x:0)+(Math.random()-.5)*7;let z=9;for(let i=0;i<80;i++){const d=rock(x,y,z);if(d<.01)break;z-=max(.02,d*.8);}return {x,y,z,n:normal(x,y,z)};};
  // Armour.
  const slick=(x,y,z)=>sunk(x,y)>.08;
  const Q=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'slide',revolver:true,title:'SLIDE ROPE',goal:'Slide over, climb up, slide back',note:'Test room: an old rope of the war over a gap in him. Hook a pick over it (E, or strike at it) and slide: S brakes, Space lets go, and you fly on.',
    live:false,bloomLuma:true,kit:[],egg:null,start:null,sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,more:[],stone:rock,slick,
    LAND:999,TOP:TOP+9,WAY_UP:999,/* (it has no top: one goes round and round) */spikes:[],LEDGES:[],KINDS:[],SPOTS:{},RESTS:[],LEANS,field,rock:(x,y,z)=>F(x,y,z),F,normal,wallAt,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:slick(q.x,q.y,q.z)?'bronze':'stone',tile:-1,lean:n.y<LEANS}),
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:['','Left arm at full reach: click '+Q[0]+' to let go','Right arm at full reach: click '+Q[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+Q[0]+' pickaxe back','<kbd>F</kbd> shoot · '+Q[1]+' pickaxe back'],
    part:()=>0,ledgeAt(p){if(!p.ground)return -1;let b=-1,d=4.6;level.LEDGES.forEach((q,i)=>{const e=hypot(p.x-q.x,p.z-q.z)-(i?0:3);if(abs(p.y-q.y)<.7&&e<d){b=i;d=e;}});return b;},
    demo:(scene,p,fight)=>{you=p;return slideRoom(scene,p,fight,level);},
    get map(){return tex||(tex=stoneNoise(grain));},buildScene:(scene,shared,renderer)=>buildSlideScene(scene,shared,renderer,level)};
  // The ropes, and where you are put: at the high end of each and at its low end, on the ledges between; first beside the first post, looking down along its rope.
  const ropes=slideRope(level,W.ROPES.map(q=>({...q,z:face(q.x,q.y)-.1,n:[0,1]})));
  const stand=(x,y,z,yaw,pitch=0)=>{let f=y;for(let k=0;k<24;k++){f=kit.floorAt(x,z,y+.5);if(abs(f-y)<.6&&!kit.insideBody(x,f,z,1.8,kit.R))break;z+=k%2?-.1*k:.1*k;}return {x,y:abs(f-y)<.6?f:y,z,yaw,pitch};},at=(b,i,a,z,yaw,pitch)=>{const e=b.f.ends[i],P=b.world([e.at[0]+e.s*a,e.at[1],e.at[2]+z]);return stand(P[0],P[1],P[2],yaw,pitch);};
  const [A,B]=ropes.all,l=W.LEDGES[0];level.LEDGES.push(at(A,0,-.75,.85,-PI/2-.12,.02),at(A,1,1.6,.9,-PI/2,.2),stand(l.x,l.y,face(l.x,l.y)+.9,0,.4),at(B,0,-.75,.85,PI/2+.12,.02),at(B,1,1.6,.9,PI/2,.2),stand(-17.5,W.SHELF+.2,3.2,0,.35));
  level.start=level.LEDGES[0];level.KINDS.push(...level.LEDGES.map((q,i)=>i?'bulge':'ring'));for(const k of ['ring','side','front','rear','hole','belt'])level.SPOTS[k]=0;
  // He walks to the left here: so all three of his moves are felt, as at his side; on this foot he stands as long as the great one does: 12 s.
  for(const q of carryCourse.WALK)if(q[0]==='down')q[2]=12;
  carryRules.WAYS.forward=[-1,0,0];carryRules.WAYS.back=[1,0,0];return level;
}

// ---------- the play: the practice leg's (giant-room.js), on his walk from the beginning ----------
// (One idea, one room: no spikes, no bombs of its own; picks, handgun and rope stick are what one carries everywhere.)
function slideRoom(scene,p,fight,level){
  if(typeof slideRopeSound!=='undefined'&&typeof audio!=='undefined')slideRopeSound.ready();
  const room=giantRoom(scene,p,fight,level),C=room.course,i=C.LIST.findIndex(q=>q.parts[0].move==='walk'),part=C.LIST[i].parts[0];
  Object.assign(part,{say:'Hook a pick over the rope (E) and slide',warn:'He moves: on the rope you are safe'});C.to(i);delete level.auto;
  const css=document.createElement('style');css.textContent='.level-slide #giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)for(const q of [...nav.children])if(/Next thing|The one before|climbs by itself/.test(q.textContent))q.remove();
  return Object.assign(Object.create(room),{key(code){if(code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)||code==='KeyQ')return 'eat';if(code==='Minus'){const r=room.key(code);C.to(i);return r;}return room.key(code);}});
}

// ---------- the picture ----------
function buildSlideScene(scene,shared,renderer,level){
  const {min,max,abs,hypot,round}=Math,W=slidePlace,B=level.field.box,V=THREE.Vector3,at=(x,y,z)=>level.field.at(x,y,z);
  const sky=partSky(scene,shared,renderer,level,{sun:[-.62,.42,.66],lamps:[[0,-900,0,1,0,0,0]],mid:[0,7,1],half:33,size:2048}),{U,glsl}=sky,/* (The rock here fills the view and lies in full sun: a little less of it, or its glow lies over the hands and the black picks look pale.) */looks=partLooks(U,glsl.replace('SUNLIGHT=vec3(4.9,2.55,1.08)','SUNLIGHT=vec3(2.95,1.56,.70)'));
  // (And one hangs there with the sun right in one's face: the sky round it a little darker, its disc as it was, or the arm before it is lost in the glare.)
  scene.traverse(e=>{const m=e.material;if(m&&m.fragmentShader&&m.fragmentShader.includes('float heap('))m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(develop(c),1.)','gl_FragColor=vec4(develop(c*(1.-.52*pow(s,3.)*(1.-smoothstep(.9994,.9997,s)))),1.)');});
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap,boom:{value:new THREE.Vector4()}}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.9,.4,.8]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;},forms=edgeRock.forms({seed:23});
  const open=(F,x,y,z,n)=>{let o=0;for(const [h,w] of [[.24,.30],[.68,.34],[1.65,.30],[3.6,.22]]){const d=F(x+n[0]*h,y+n[1]*h,z+n[2]*h);o+=w*max(0,1-max(0,d)/h);}return max(.12,1-o);};
  // (how: how far to a seam, which face, how open it lies, how far in the armour.)
  function rock(mesh,F,fine){const n=mesh.pos.length/3,N=new Float32Array(n*3),H=new Float32Array(n*4),e=.12;for(let i=0;i<n;i++){const x=mesh.pos[i*3],y=mesh.pos[i*3+1],z=mesh.pos[i*3+2];let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;N.set([a,b,c],i*3);const f=forms(x,y,z),s=fine&&!level.slick(x,y,z)?min(.44,.5+W.sunk(x,y)):.5+W.sunk(x,y);H.set([f.edge,f.id*5.7%1/5.7/* (its face's tone: so that it runs from one to the next without rings: kit-looks.js takes 5.7 times this, behind the point) */,fine?open(level.stone,x,y,z,[a,b,c]):.9,max(0,min(1,s))],i*4);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('how',new THREE.BufferAttribute(H,4));g.setIndex(mesh.idx);return g;}
  put(rock(caveMesh(level.field,at),at,true),looks.stone);
  // It goes on to all sides, and bends away.
  {const row=(a,b,lo,hi,s)=>{const l=[];for(let v=lo;v<a;v+=s)l.push(v);l.push(a);const n=round((b-a)/2);for(let i=1;i<n;i++)l.push(a+(b-a)*i/n);l.push(b);for(let v=b+s;v<=hi;v+=s)l.push(v);return l;},e=.3,x0=B.x0+e,x1=B.x1-e,y0=B.y0+e,y1=B.y1-e,xs=row(x0,x1,x0-46,x1+46,2),ys=row(y0,y1,y0-120,y1+110,2),pos=[],idx=[],away=(v,a,b)=>max(0,a-v,v-b),z=(x,y)=>W.face(x,y)+forms(x,y,W.face(x,y)).out*.88-.05-.006*away(x,x0-4,x1+4)**2-.0035*away(y,y0-20,y1+20)**2-.25*max(0,min(2,x-x0,x1-x,y-y0,y1-y));
    for(const y of ys)for(const x of xs)pos.push(x,y,z(x,y));const w=xs.length;for(let j=1;j<ys.length;j++)for(let i=1;i<w;i++){if(xs[i]>x0+2.5&&xs[i-1]<x1-2.5&&ys[j]>y0+2.5&&ys[j-1]<y1-2.5)continue;const a=(j-1)*w+i-1;idx.push(a,a+1,a+w+1,a,a+w+1,a+w);}put(rock({pos,idx},(x,y,q)=>q-z(x,y),false),looks.stone);}
  const out=level.outside={sky,U,dotAt:{value:.001},foot2:[0,0,0],stood:0};
  // ---------- what giant-room.js asks for ----------
  let then=performance.now(),other=0;const size=new THREE.Vector2();
  Object.assign(out,{step(dt,M){const x=-M.S.at[0];if(x>other+4)other=x+8;out.foot2[1]=0;out.foot2[2]=M.S.at[2]+x-other;/* (his other foot steps past this one: the gauge shows it) */return {};},lands(){},
    crumble(P,n,how={}){const f=level.fxHere;if(!f)return;const q={x:P[0],y:P[1],z:P[2]},o={x:0,z:1};if(how.kind==='dust'||how.kind==='leaf')f.dust(q,o,min(6,n),{size:.14*(how.size||1),life:1.6});else f.chips(q,o,min(8,n),{size:.05*(how.size||1),life:1.6,speed:how.v||.6});},
    view(camera,M){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;out.dotAt.value=2*Math.tan(camera.fov*Math.PI/360)/renderer.getDrawingBufferSize(size).y;sky.view(camera,dt,M);}});
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
}
if(typeof module!=='undefined')module.exports={slidePlace};
