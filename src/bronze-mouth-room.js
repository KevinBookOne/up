'use strict';
// THE BRONZE MOUTH'S ROOM (?level=mouth): a wide wall of his in the evening sun, high over the clouds, while he walks. Two old cannons stick in it (bronze-mouth.js), one over the other: the lower fires to the left, slowly, against a rib of his rock; the upper to the right, faster. The way up goes through both lines. One starts far off, below the first burnt place, and sees it all. Nobody is hurt, nothing runs out.
// mouthPlace: the wall, its ledges, the two mouths (pure); mouthLevel: the room. The rules of his walk are those of the practice leg, exactly (giant-room.js, carry.js); sky and light: parts/kit-sky.js, his rock: parts/kit-looks.js.
const mouthPlace=(()=>{
  const {cos,sin,abs,min,max,exp}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // x: aside, y: up (m). MOUTHS: as in any list for bronzeMouth.
  const MOUTHS=[{x:9.2,y:15.2,turn:-153,far:18,every:5},{x:-9.8,y:25.4,turn:-27,far:18,every:4,at:.35}];
  // w: half as wide, d: how deep, h: how far under it it runs back into the wall. The first: where one starts; the last: the top.
  const LEDGES=[{x:-6.2,y:0,w:3.4,d:2.7,h:3.6},{x:.6,y:5.2,w:1.8,d:1.7,h:2.8},{x:-.8,y:15.4,w:1.9,d:1.7,h:2.8},{x:1.0,y:26.4,w:2.1,d:1.8,h:3.2}];
  // Ribs of his rock, against which they strike: x, how wide (half), from where to where, how far out.
  const RIBS=[{x:-6.3,w:1.75,y0:6.2,y1:13.0,out:2.5},{x:6.4,w:1.75,y0:17.2,y1:23.6,out:2.5}];
  // The way up, where the middle of a climber goes.
  const WAY=[[-6.2,1],[.6,6.2],[.2,10.6],[-.8,16.4],[.4,20.6],[1.0,27.4]];
  // How far the plain wall stands out. (Under -5 m, and at both ends, it draws back: there is nothing to hold.)
  const face=(x,y)=>{let z=-.012*max(0,abs(x)-15)**2+.45*sin(y*.19+.6)+.35*sin(x*.27+y*.09)-1.4*min(14,max(0,-5-y))-1.7*min(40,max(0,abs(x)-20));for(const r of RIBS){const m=(y-r.y0)/(r.y1-r.y0),q=(x-r.x-.45*sin(y*.75+r.x)-.5*(m-.5))/(r.w*(1+.16*sin(y*1.7+r.x)-.22*m));z+=r.out*(1+.14*sin(y*1.25+2*r.x))*exp(-(q*q*q*q))*ease(r.y0-2.8,r.y0+.8,y)*(1-ease(r.y1-1.2,r.y1+2.4,y));}return z;};
  // The same, and how much less than told along z it is to the rock where its face is steep (so no distance claims more than there is).
  const slope=(x,y)=>{const e=.2,a=(face(x+e,y)-face(x-e,y))/(2*e),b=(face(x,y+e)-face(x,y-e))/(2*e);return [face(x,y),.86/Math.sqrt(1+a*a+b*b)];};
  return {MOUTHS,LEDGES,RIBS,WAY,face,slope,ease};
})();

function mouthLevel(){
  const {abs,min,max,hypot,floor}=Math,W=mouthPlace,noise=caveNoise(20261231),forms=edgeRock.forms({seed:23}),{face}=W,TOP=W.LEDGES[W.LEDGES.length-1].y;
  const BOX={x0:-19,x1:19,y0:-7,y1:36,z0:-5,z1:8,cell:.25};
  function layer(y){const near=W.LEDGES.filter(q=>y>q.y-q.h-1.7&&y<q.y+1.5);const known=new Map();return (x,z)=>{let s=known.get(x);if(!s)known.set(x,s=W.slope(x,y));const col=z-s[0];if(col>4)return min(6,(col-2.6)*s[1]*1.1);if(col<-2)return max(-4,col*s[1]);const f=forms(x,y,z);let d=(col-f.out-.10*noise(x*.5,y*.45,z*.5)-.04*noise(x*1.3+3,y*1.1,z*1.3))*s[1];for(const q of near)d=edgeRock.ledge(d,col,x-q.x,y-q.y-.03*noise(x*1.1,q.y,z*1.1),q);return d;};}
  const field=caveField(layer,BOX),stone=(x,y,z)=>x>BOX.x0+.4&&x<BOX.x1-.4&&y>BOX.y0+.4&&y<BOX.y1-.4&&z<BOX.z1-.4&&z>BOX.z0+.4?field.at(x,y,z):z>BOX.z1-.5?max(1.5,z-6):(z-face(x,y))*.8;
  const F=(x,y,z)=>{let d=stone(x,y,z);if(d>0)for(const f of level.more)d=f(x,y,z,d);return d;};
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const kit=caveKit((x,y,z)=>F(x,y,z),{top:TOP+9,bottom:-60,brow:.15}),M=kit.movement;let you=null;
  const wallAt=(f,y)=>{const x=(you?you.x:0)+(Math.random()-.5)*7;let z=7;for(let i=0;i<80;i++){const d=stone(x,y,z);if(d<.01)break;z-=max(.02,d*.8);}return {x,y,z,n:normal(x,y,z)};};
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'mouth',revolver:true,title:'BRONZE MOUTH',goal:'Climb past both of them',note:'Test room: old cannons still stick in him and spit burning rock, one way only, in a rhythm. Bullets do nothing. Cross the line right after a shot. A bomb in its mouth keeps it quiet for a while.',
    live:false,bloomLuma:true,kit:[],egg:null,start:null,sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,more:[],stone,
    LAND:TOP,TOP:TOP+9,WAY_UP:TOP,spikes:[],LEDGES:[],KINDS:[],SPOTS:{},RESTS:[],LEANS,field,rock:(x,y,z)=>F(x,y,z),F,normal,wallAt,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:'stone',tile:-1,lean:n.y<LEANS}),
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:['','Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt(p){if(!p.ground)return -1;let b=-1,d=4.2;level.LEDGES.forEach((q,i)=>{const e=hypot(p.x-q.x,p.z-q.z);if(abs(p.y-q.y)<.7&&e<d){b=i;d=e;}});return b;},
    demo:(scene,p,fight)=>{you=p;return mouthRoom(scene,p,fight,level);},
    get map(){return tex||(tex=stoneNoise(grain));},buildScene:(scene,shared,renderer)=>buildMouthScene(scene,shared,renderer,level)};
  // Where you are put: on each ledge, facing the wall; at the first looking up at the mouth.
  const stand=q=>{const l=[];for(let e=.2;e<3.6;e+=.05){const z=face(q.x,q.y)+e,f=kit.floorAt(q.x,z,q.y+.3);if(abs(f-q.y)<.35&&!kit.insideBody(q.x,f,z,1.8,kit.R))l.push([z,f]);else if(l.length)break;}const [z,y]=l.length?l[floor(l.length*.4)]:[face(q.x,q.y)+1,q.y];return {x:q.x,y,z,yaw:0,pitch:.3};};
  level.LEDGES.push(...W.LEDGES.map(stand));Object.assign(level.LEDGES[0],{yaw:-1.02,pitch:.52});level.start=level.LEDGES[0];level.KINDS.push(...level.LEDGES.map((q,i)=>i?'bulge':'ring'));for(const k of ['ring','side','front','rear','hole','belt'])level.SPOTS[k]=0;
  // He walks to the left here: so all three of his moves are felt, as at his side. On this foot he stands as long as the great one does (carry.js: a practice step stands 7 s): 12 s to climb in.
  for(const q of carryCourse.WALK)if(q[0]==='down')q[2]=12;
  carryRules.WAYS.forward=[-1,0,0];carryRules.WAYS.back=[1,0,0];
  bronzeMouth(level,W.MOUTHS.map(q=>({...q,z:face(q.x,q.y),n:[0,1]})));return level;
}

// ---------- the play: the practice leg's (giant-room.js), on his walk from the beginning ----------
function mouthRoom(scene,p,fight,level){
  const room=giantRoom(scene,p,fight,level),C=room.course,i=C.LIST.findIndex(q=>q.parts[0].move==='walk'),part=C.LIST[i].parts[0];
  Object.assign(part,{say:'Old cannons still spit burning rock, one way only. Climb through between two shots',warn:'While he moves they are still: hold on'});C.to(i);level.auto=null;
  const css=document.createElement('style');css.textContent='.level-mouth #giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)for(const q of [...nav.children])if(/Next thing|The one before|climbs by itself/.test(q.textContent))q.remove();
  return Object.assign(Object.create(room),{key(code){if(code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)||code==='KeyQ')return 'eat';if(code==='Minus'){const r=room.key(code);C.to(i);return r;}return room.key(code);}});
}

// ---------- the picture ----------
function buildMouthScene(scene,shared,renderer,level){
  const {min,max,hypot,round}=Math,W=mouthPlace,B=level.field.box||{x0:-19,x1:19,y0:-7,y1:36},V=THREE.Vector3,at=(x,y,z)=>level.field.at(x,y,z);
  // (Its lamps are the mouths' own fires: bronze-mouth-look.js moves them.)
  const sky=partSky(scene,shared,renderer,level,{sun:[.80,.40,.44],lamps:W.MOUTHS.flatMap(()=>[[0,-900,0,1,0,0,0],[0,-900,0,1,0,0,0]]),mid:[0,15,2],half:25,size:2048}),{U,glsl}=sky,looks=partLooks(U,glsl);
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap,boom:{value:new THREE.Vector4()}}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.9,.4,.8]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;},forms=edgeRock.forms({seed:23});
  const open=(F,x,y,z,n)=>{let o=0;for(const [h,w] of [[.24,.30],[.68,.34],[1.65,.30],[3.6,.22]]){const d=F(x+n[0]*h,y+n[1]*h,z+n[2]*h);o+=w*max(0,1-max(0,d)/h);}return max(.12,1-o);};
  function rock(mesh,F,fine){const n=mesh.pos.length/3,N=new Float32Array(n*3),H=new Float32Array(n*4),e=.12;for(let i=0;i<n;i++){const x=mesh.pos[i*3],y=mesh.pos[i*3+1],z=mesh.pos[i*3+2];let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;N.set([a,b,c],i*3);const f=forms(x,y,z);H.set([f.edge,f.id,fine?open(level.F,x,y,z,[a,b,c]):.9,0],i*4);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('how',new THREE.BufferAttribute(H,4));g.setIndex(mesh.idx);return g;}
  put(rock(caveMesh(level.field,at),at,true),looks.stone);
  // It goes on to all sides, and bends away.
  {const row=(a,b,lo,hi,s)=>{const l=[];for(let v=lo;v<a;v+=s)l.push(v);l.push(a);const n=round((b-a)/2);for(let i=1;i<n;i++)l.push(a+(b-a)*i/n);l.push(b);for(let v=b+s;v<=hi;v+=s)l.push(v);return l;},e=.3,x0=B.x0+e,x1=B.x1-e,y0=B.y0+e,y1=B.y1-e,xs=row(x0,x1,x0-46,x1+46,2),ys=row(y0,y1,y0-120,y1+110,2),pos=[],idx=[],away=(v,a,b)=>max(0,a-v,v-b),z=(x,y)=>W.face(x,y)+forms(x,y,W.face(x,y)).out*.88-.05-.012*away(x,x0-4,x1+4)**2-.0035*away(y,y0-20,y1+20)**2-.25*max(0,min(2,x-x0,x1-x,y-y0,y1-y));
    for(const y of ys)for(const x of xs)pos.push(x,y,z(x,y));const w=xs.length;for(let j=1;j<ys.length;j++)for(let i=1;i<w;i++){if(xs[i]>x0+2.5&&xs[i-1]<x1-2.5&&ys[j]>y0+2.5&&ys[j-1]<y1-2.5)continue;const a=(j-1)*w+i-1;idx.push(a,a+1,a+w+1,a,a+w+1,a+w);}put(rock({pos,idx},(x,y,q)=>q-z(x,y),false),looks.stone);}
  const out=level.outside={sky,U,dotAt:{value:.001},foot2:[0,0,0],stood:0};
  // ---------- what giant-room.js asks for ----------
  let then=performance.now(),other=0;const size=new THREE.Vector2(),fx=()=>{let r=typeof game!=='undefined'&&game.demo;for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;};
  Object.assign(out,{step(dt,M){const x=-M.S.at[0];if(x>other+4)other=x+8;out.foot2[1]=0;out.foot2[2]=M.S.at[2]+x-other;/* (his other foot steps past this one: the gauge shows it) */return {};},lands(){},
    crumble(P,n,how={}){const f=fx();if(!f)return;const q={x:P[0],y:P[1],z:P[2]},o={x:0,z:1};if(how.kind==='dust'||how.kind==='leaf')f.dust(q,o,min(6,n),{size:.14*(how.size||1),life:1.6});else f.chips(q,o,min(8,n),{size:.05*(how.size||1),life:1.6,speed:how.v||.6});},
    view(camera,M){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;out.dotAt.value=2*Math.tan(camera.fov*Math.PI/360)/renderer.getDrawingBufferSize(size).y;sky.view(camera,dt,M);}});
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
}
if(typeof module!=='undefined')module.exports={mouthPlace};
