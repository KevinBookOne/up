'use strict';
// THE HARPOON GUN'S ROOM (?level=harpoon): high over the clouds, at sunset, while he walks: a wide part of him that is still in armour, dark and dressed smooth, where no pick and no bolt holds; on its left his rock with a ledge and the gun, on its right his rock again, with ledges, low and high; in the middle a wide ragged place where the armour is torn off. Whoever wants to get across shoots a rope over, wherever he likes. Nobody is hurt.
// harpoonPlace: the wall, its ledges, the places that are good to shoot at (pure); harpoonLevel: the room; buildHarpoonScene: its picture. The rules of his walk are those of the practice leg, exactly (giant-room.js, carry.js); sky and light: parts/kit-sky.js, his rock: parts/kit-looks.js.
const harpoonPlace=(()=>{
  const {sin,cos,abs,min,max,hypot,exp,PI}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // GUN: where its deck goes into the rock. The first ledge: where one starts, beside it; the last: the top.
  const GUN={x:-16.4,y:0},LEDGES=[{x:-21.2,y:-.05,w:3.8,d:2.6,h:4.4},{x:-2.6,y:7.0,w:2.9,d:2.4,h:4.4},{x:13.0,y:-3.0,w:2.8,d:2.3,h:4.2},{x:14.8,y:5.1,w:3.2,d:2.5,h:4.6},{x:20.9,y:12.1,w:2.6,d:2.3,h:4.2},{x:4.6,y:18.2,w:2.0,d:1.8,h:4.4},{x:14.9,y:20.9,w:3.7,d:2.2,h:4.6}];
  // SHOTS: places that are good to shoot at, as one finds them: a little over a ledge, so that the rope ends right over it. to: which ledge.
  const SHOTS=[{name:'the torn place in the middle',x:-4.91,y:9.23,z:-.84,to:1},{name:'low',x:11.9,y:-.3,z:1.91,to:2},{name:'level',x:13.6,y:7.62,z:1.65,to:3},{name:'far',x:20.02,y:14.85,z:1.53,to:4},{name:'the top',x:11.98,y:23.26,z:1.51,to:6}];
  const wave=(a,b)=>.45*sin(a*.52+1.3)*cos(b*.31)+.22*sin(a*1.3+b);
  // The torn place: his armour is gone there, wide and ragged, from low in the middle up to his rock on the right: [x, y, how wide].
  const TORN=[[-1.9,5.0,3.1],[-1.6,8.6,3.9],[.2,13.4,2.7],[4.2,17.6,3.4],[9.0,20.0,2.9],[13.5,21.5,3.4]];
  const torn=(x,y)=>{let d=1e9;for(let i=1;i<TORN.length;i++){const a=TORN[i-1],b=TORN[i],u=b[0]-a[0],v=b[1]-a[1],k=max(0,min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v)));d=min(d,hypot(x-a[0]-u*k,y-a[1]-v*k)-a[2]-(b[2]-a[2])*k);}return d+.55*sin(x*.83+y*.37+.6)*cos(y*.71-x*.22)+.30*sin(x*1.9-y*1.3)+.14*sin(x*3.7+y*3.1);};
  // How far inside his armour (m), less than 0: outside, in the rock: a wide field in the middle but for that place; over the start, too, and all round where nobody shall go.
  const start=(x,y)=>{const a=(x+19.3)/6.3,b=(y-1.2)/(y>1.2?7.4:8.6),l=(a*a*a*a+b*b*b*b)**.25;return (l-1)*6.3+wave(x*1.3,y)+.35*sin(x*1.1-y*.9)+.22*sin(x*2.3+y*2.9);};
  const sunk=(x,y)=>max(min(start(x,y),10.8-x+wave(y,9),torn(x,y)),-7.2-y+wave(x,5),x-26+wave(y,1));
  // Where his rock on the right comes forward, with a flank towards the gun: not everywhere at the same place: low down and at the top nearer, in between it lies far back.
  const flank=y=>12.6+1.9*ease(-1.5,4,y)+6.2*ease(8.0,10.4,y)-8.0*ease(17.2,20.6,y)+(.28*sin(y*.9+.4)+.12*sin(y*2.1))*ease(-8.5,-5.5,y);
  // How far the plain wall stands out. (To both sides it bends away, as a limb does.)
  const face=(x,y)=>{const rock=1-ease(-2.6,1.2,torn(x,y)),k=flank(y),f=ease(k-3.4,k+.6,x);return .2-2.1*ease(-15.0,-12.2,x)*(1-f)+3.5*f-.006*max(0,x-20)**2+(1.15+.35*sin(x*.6+y*.5))*rock*(1-ease(8,12,x))+.45*sin(y*.17+.8)+.3*sin(x*.23+y*.08)-.020*max(0,abs(x-1.5)-23)**2;};
  return {GUN,LEDGES,SHOTS,torn,sunk,flank,face,ease};
})();

function harpoonLevel(){
  const {abs,min,max,hypot,sin,cos,PI,floor}=Math,W=harpoonPlace,noise=caveNoise(20261232),forms=edgeRock.forms({seed:11}),{face,sunk}=W,TOP=W.LEDGES[W.LEDGES.length-1].y;
  const BOX={x0:-28,x1:29,y0:-11,y1:33,z0:-5.5,z1:8,cell:.25};
  // (Told so that a step into the rock is never told too long: the face is steep in places.)
  const lean=(x,y,e=.2)=>hypot(1,(face(x+e,y)-face(x-e,y))/(2*e),(face(x,y+e)-face(x,y-e))/(2*e));
  function layer(y){const near=W.LEDGES.filter(q=>y>q.y-q.h-1.7&&y<q.y+1.5),L=new Map();return (x,z)=>{let c=L.get(x);if(!c)L.set(x,c=[face(x,y),1/lean(x,y),max(0,min(1,-sunk(x,y)/.5+.1))]);const col=z-c[0];if(col>4.5)return min(6,(col-2.6)*c[1]+.4);if(col<-2)return max(-4,col*.6);
    const f=forms(x,y,z);let d=(col-(f.out+.10*noise(x*.5,y*.45,z*.5)+.04*noise(x*1.3+3,y*1.1,z*1.3))*(.12+.88*c[2]))*.9*c[1];for(const q of near)d=edgeRock.ledge(d,col,x-q.x,y-q.y-.03*noise(x*1.1,q.y,z*1.1),q);return d;};}
  const field=caveField(layer,BOX),rock=(x,y,z)=>x>BOX.x0+.4&&x<BOX.x1-.4&&y>BOX.y0+.4&&y<BOX.y1-.4&&z<BOX.z1-.4&&z>BOX.z0+.4?field.at(x,y,z):z>BOX.z1-.5?max(1.2,(z-6.4)*.8):(z-face(x,y))*.4;
  const F=(x,y,z)=>{let d=rock(x,y,z);if(d>0)for(const f of level.more)d=f(x,y,z,d);return d;};
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const kit=caveKit((x,y,z)=>F(x,y,z),{top:TOP+9,bottom:-60,brow:.15}),M=kit.movement;let you=null;
  const wallAt=(f,y)=>{const x=(you?you.x:0)+(Math.random()-.5)*7;let z=7;for(let i=0;i<80;i++){const d=rock(x,y,z);if(d<.01)break;z-=max(.02,d*.8);}return {x,y,z,n:normal(x,y,z)};};
  // Armour: not on a ledge that stands out of it.
  const slick=(x,y,z)=>sunk(x,y)>.08&&!W.LEDGES.some(q=>abs(x-q.x)<q.w+.5&&y<q.y+.2&&y>q.y-q.h&&z>face(x,y)+.5);
  const Q=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'harpoon',revolver:true,title:'HARPOON GUN',goal:'Shoot a rope over, where you like',note:'Test room: an old harpoon gun of the war. Hands on it (E), aim, shoot: its bolt goes into his rock, the rope stays: your own bridge. In his dark armour nothing holds.',
    live:false,bloomLuma:true,kit:[],egg:null,start:null,sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,more:[],stone:rock,slick,
    LAND:TOP,TOP:TOP+9,WAY_UP:TOP,spikes:[],LEDGES:[],KINDS:[],SPOTS:{},RESTS:[],LEANS,field,rock:(x,y,z)=>F(x,y,z),F,normal,wallAt,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:slick(q.x,q.y,q.z)?'bronze':'stone',tile:-1,lean:n.y<LEANS}),
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:['','Left arm at full reach: click '+Q[0]+' to let go','Right arm at full reach: click '+Q[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+Q[0]+' pickaxe back','<kbd>F</kbd> shoot · '+Q[1]+' pickaxe back'],
    part:()=>0,ledgeAt(p){if(!p.ground)return -1;let b=-1,d=4.6;level.LEDGES.forEach((q,i)=>{const e=hypot(p.x-q.x,p.z-q.z)-(i?0:3);if(abs(p.y-q.y)<.7&&e<d){b=i;d=e;}});return b;},
    demo:(scene,p,fight)=>{you=p;return harpoonRoom(scene,p,fight,level);},
    get map(){return tex||(tex=stoneNoise(grain));},buildScene:(scene,shared,renderer)=>buildHarpoonScene(scene,shared,renderer,level)};
  // Where you are put: on each ledge, facing the wall; at the first beside the gun, looking at it and across.
  const stand=q=>{const l=[];for(let e=.2;e<3.6;e+=.05){const z=face(q.x,q.y)+e,f=kit.floorAt(q.x,z,q.y+.3);if(abs(f-q.y)<.35&&!kit.insideBody(q.x,f,z,1.8,kit.R))l.push([z,f]);else if(l.length)break;}const [z,y]=l.length?l[floor(l.length*.4)]:[face(q.x,q.y)+1,q.y];return {x:q.x,y,z,yaw:0,pitch:.3};};
  level.LEDGES.push(...W.LEDGES.map(stand));Object.assign(level.LEDGES[0],{yaw:-1.50,pitch:-.02});level.start=level.LEDGES[0];level.KINDS.push(...level.LEDGES.map((q,i)=>i?'bulge':'ring'));for(const k of ['ring','side','front','rear','hole','belt'])level.SPOTS[k]=0;
  // He walks to the left here: so all three of his moves are felt, as at his side; on this foot he stands as long as the great one does: 12 s.
  for(const q of carryCourse.WALK)if(q[0]==='down')q[2]=12;
  carryRules.WAYS.forward=[-1,0,0];carryRules.WAYS.back=[1,0,0];
  harpoon(level,[{x:W.GUN.x,y:W.GUN.y,z:face(W.GUN.x,W.GUN.y)-.1,n:[0,1]}]);return level;
}

// ---------- the play: the practice leg's (giant-room.js), on his walk from the beginning ----------
// (One idea, one room: no spikes, no bombs of its own; picks, handgun and rope stick are what one carries everywhere.)
function harpoonRoom(scene,p,fight,level){
  if(typeof harpoonSound!=='undefined'&&typeof audio!=='undefined')harpoonSound.ready();
  const room=giantRoom(scene,p,fight,level),C=room.course,i=C.LIST.findIndex(q=>q.parts[0].move==='walk'),part=C.LIST[i].parts[0];
  Object.assign(part,{say:'Take the old gun (E), shoot a rope over into his rock',warn:'When he moves: hang still, or hold the wall'});C.to(i);delete level.auto;
  const css=document.createElement('style');css.textContent='.level-harpoon #giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)for(const q of [...nav.children])if(/Next thing|The one before|climbs by itself/.test(q.textContent))q.remove();
  return Object.assign(Object.create(room),{key(code){if(code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)||code==='KeyQ')return 'eat';if(code==='Minus'){const r=room.key(code);C.to(i);return r;}return room.key(code);}});
}

// ---------- the picture ----------
function buildHarpoonScene(scene,shared,renderer,level){
  const {min,max,abs,hypot,round}=Math,W=harpoonPlace,B=level.field.box,V=THREE.Vector3,at=(x,y,z)=>level.field.at(x,y,z);
  const sky=partSky(scene,shared,renderer,level,{sun:[-.62,.42,.66],lamps:[[0,-900,0,1,0,0,0]],mid:[0,9,1],half:31,size:2048}),{U,glsl}=sky,looks=partLooks(U,glsl);
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap,boom:{value:new THREE.Vector4()}}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.9,.4,.8]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;},forms=edgeRock.forms({seed:11});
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
    crumble(P,n,how={}){const f=level.harpoon.S.fx;if(!f)return;const q={x:P[0],y:P[1],z:P[2]},o={x:0,z:1};if(how.kind==='dust'||how.kind==='leaf')f.dust(q,o,min(6,n),{size:.14*(how.size||1),life:1.6});else f.chips(q,o,min(8,n),{size:.05*(how.size||1),life:1.6,speed:how.v||.6});},
    view(camera,M){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;out.dotAt.value=2*Math.tan(camera.fov*Math.PI/360)/renderer.getDrawingBufferSize(size).y;sky.view(camera,dt,M);}});
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
}
if(typeof module!=='undefined')module.exports={harpoonPlace};
