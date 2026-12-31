'use strict';
// THE SIEGE ARM'S ROOM (?level=siegearm): high over the clouds, towards evening, while he walks: an old stone thrower of his enemies still stands on its boards at the edge of a deep gap in him; over there, on the end of the rock, two pale places, one over the other, and a ledge under each. Nobody is hurt; whoever falls, or jumps down, is back beside the arm.
// siegePlace: his rock, the ledges (pure); siegeArmLevel: the room; buildSiegeScene: its picture. The rules of his walk are those of the practice leg, exactly (giant-room.js, carry.js); sky and light: parts/kit-sky.js, his rock: parts/kit-looks.js. (From the slide rope's room, slide-rope-room.js.)
const siegePlace=(()=>{
  const {sin,cos,abs,min,max,hypot}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // SPOT: the middle of its spoon; the two ledges over there: their floors, from where along, how far out.
  const SPOT={x:-11.6,y:0},LOW={y:13,x:4.15,z:4.1},HIGH={y:21,x:4.75,z:3.9},SHELF={x:-13.35,z:3.3};
  // His face on the left (z), the left edge of the gap (x), its back (z), the end of the rock over there (x), his face there (z).
  const face=(x,y)=>.30*sin(y*.23+.8)+.22*sin(x*.31+y*.13)-.5*ease(5,14,y)-.020*max(0,-x-17)**2,left=y=>-4.1+.45*sin(y*.41+.4)+.25*sin(y*1.1+2)-1.3*ease(7,16,y),back=(x,y)=>-9.0+.9*sin(x*.33+y*.15)+.6*sin(y*.26-x*.2+1),right=(y,z)=>6.35+.30*sin(y*.45+1.2)+.22*sin(z*.6+y*.25)+.05*max(0,y-15),front=(x,y)=>4.6+.35*sin(y*.27+2)+.3*sin(x*.4)-.02*max(0,x-11)**2+.7;
  // How far inside his armour (m), less than 0: in the rock: it is torn off round the gap; far out it is still there, and nothing holds.
  const wave=(a,b)=>.45*sin(a*.52+1.3)*cos(b*.31)+.22*sin(a*1.3+b),sunk=(x,y)=>max(-19.4-x+wave(y,2)*1.7,x-14.6+wave(y,5)*1.7,y-25.6+wave(x,4)*1.9-.10*(x-2),-5.6-y+wave(x,5)*1.9+.07*(x+4),(-x*.8+y-37.5)*.7+wave(x+y,3)*1.4,(x*.9-y-16.2)*.7+wave(x-y,6)*1.4,(x*.7+y-32.6)*.75+wave(x-y,2));
  return {SPOT,LOW,HIGH,SHELF,face,left,back,right,front,sunk,ease};
})();

function siegeArmLevel(){
  const {abs,min,max,hypot,PI}=Math,W=siegePlace,noise=caveNoise(20261230),forms=edgeRock.forms({seed:31}),{smin,smax}=edgeRock,{sunk}=W,TOP=W.HIGH.y,BOX={x0:-25,x1:19,y0:-8,y1:27.4,z0:-12.4,z1:9.4,cell:.28};
  // The bare form, without its faces: metres to it, about.
  function form(x,y,z){
    let d=smax(z-W.face(x,y),x-W.left(y),.9);d=smin(d,(z-W.back(x,y))*.95,1.2);d=smin(d,smax(z-W.front(x,y),W.right(y,z)-x,.9),1.2);
    // The shelf on the left, where one comes to it.
    if(y<2.5&&x<-9)d=smin(d,smax(smax((z-W.SHELF.z-.25*Math.sin(x*.7+y*.5)+.35*max(0,-y-1))*.94,x-W.SHELF.x-.10*Math.sin(z*1.3)+.25*max(0,-y-.3),.25),y-.02-.03*noise(x*.9,2,z*.9),.12),.22);
    // The ledges: broken corners, wide above, running back into the rock below.
    for(const q of [W.LOW,W.HIGH])if(x>0&&y<q.y+2&&y>q.y-7){const u=max(0,q.y-y);d=smin(d,smax(smax((q.x+.18*Math.sin(z*1.1+q.y)+.75*u-x)*.80,(z-q.z-.2*Math.sin(x*1.7)+.55*u)*.87,.35),y-q.y-.04*noise(x*1.1,q.y,z*1.1),.13),.25+.3*W.ease(.3,1.5,u));}
    return d;}
  const calm=(x,y,z)=>max(0,min(1,-sunk(x,y)/.5+.1)),flat=(x,y,z)=>{let k=1;for(const q of [W.LOW,W.HIGH])if(x>q.x-.6&&x<8&&abs(y-q.y)<.5&&z<q.z+.4)k=.12;if(x<W.SHELF.x+.4&&abs(y)<.5)k=min(k,.12);return k;};
  function layer(y){return (x,z)=>{const d=form(x,y,z);if(d>4.5)return min(6,d-.6);if(d<-3)return max(-4,d);const f=forms(x,y,z),o=(f.out+.10*noise(x*.5,y*.45,z*.5)+.04*noise(x*1.3+3,y*1.1,z*1.3))*(.12+.88*calm(x,y,z))*flat(x,y,z);return max(-4,min(6,(d-o)*.9));};}
  const field=caveField(layer,BOX),rock=(x,y,z)=>x>BOX.x0+.4&&x<BOX.x1-.4&&y>BOX.y0+.4&&y<BOX.y1-.4&&z<BOX.z1-.4&&z>BOX.z0+.4?field.at(x,y,z):z>BOX.z1-.5?max(1.2,(z-6)*.8):form(x,y,z)*.5;
  const F=(x,y,z)=>{let d=rock(x,y,z);if(d>0)for(const f of level.more)d=f(x,y,z,d);return d;};
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const kit=caveKit((x,y,z)=>F(x,y,z),{top:TOP+6,bottom:-60,brow:.15}),M=kit.movement;let you=null;
  const wallAt=(f,y)=>{const x=(you?you.x:0)+(Math.random()-.5)*7;let z=9;for(let i=0;i<80;i++){const d=rock(x,y,z);if(d<.01)break;z-=max(.02,d*.8);}return {x,y,z,n:normal(x,y,z)};};
  const slick=(x,y,z)=>sunk(x,y)>.08;// (armour)
  const Q=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;let seed=7171;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'siegearm',revolver:true,title:'SIEGE ARM',goal:'Into its spoon, strike the rope, fly',note:'Test room: the throwing arm of an old war machine, still pulled tight. Stand in its spoon and strike the rope: it throws you to the pale place on the rock over there. As he RISES it throws you higher. His steps wind it again.',
    live:false,bloomLuma:true,kit:[],egg:null,start:null,sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,more:[],stone:rock,slick,form,
    LAND:999,TOP:TOP+6,WAY_UP:999,/* (it has no top: one goes round and round) */spikes:[],LEDGES:[],KINDS:[],SPOTS:{},RESTS:[],LEANS,field,rock:(x,y,z)=>F(x,y,z),F,normal,wallAt,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:slick(q.x,q.y,q.z)?'bronze':'stone',tile:-1,lean:n.y<LEANS}),
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:['','Left arm at full reach: click '+Q[0]+' to let go','Right arm at full reach: click '+Q[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+Q[0]+' pickaxe back','<kbd>F</kbd> shoot · '+Q[1]+' pickaxe back'],
    // (Whoever falls is always back beside the arm: the ledges over there are no place to begin from.)
    part:()=>0,ledgeAt(p){return p.ground&&p.y<2?0:-1;},
    demo:(scene,p,fight)=>{you=p;return siegeRoom(scene,p,fight,level);},
    get map(){return tex||(tex=stoneNoise(grain));},buildScene:(scene,shared,renderer)=>buildSiegeScene(scene,shared,renderer,level)};
  siegeArm(level,[{x:W.SPOT.x,y:W.SPOT.y+.06,z:W.face(W.SPOT.x,.8),n:[0,1],aside:17,up:12.94,more:8}]);
  const stand=(x,y,z,yaw,pitch=0)=>{let f=y;for(let k=0;k<24;k++){f=kit.floorAt(x,z,y+.5);if(abs(f-y)<.6&&!kit.insideBody(x,f,z,1.8,kit.R))break;z+=k%2?-.1*k:.1*k;}return {x,y:abs(f-y)<.6?f:y,z,yaw,pitch};};
  // First on the shelf behind it: the spoon before you, over its frame the pale places.
  level.LEDGES.push(stand(-16.3,.1,1.9,-PI/2,.22));level.start=level.LEDGES[0];level.KINDS.push('ring');for(const k of ['ring','side','front','rear','hole','belt'])level.SPOTS[k]=0;
  // He walks to the left here: so all three of his moves are felt, as at his side.
  carryRules.WAYS.forward=[-1,0,0];carryRules.WAYS.back=[1,0,0];return level;
}

// ---------- the play: the practice leg's (giant-room.js), on his walk from the beginning ----------
// (One idea, one room: no spikes, no bombs of its own; picks, handgun and rope stick are what one carries everywhere.)
function siegeRoom(scene,p,fight,level){
  if(typeof siegeArmSound!=='undefined'&&typeof audio!=='undefined')siegeArmSound.ready();
  const room=giantRoom(scene,p,fight,level),C=room.course,i=C.LIST.findIndex(q=>q.parts[0].move==='walk'),part=C.LIST[i].parts[0];
  Object.assign(part,{say:'',warn:''}/* (siege-arm.js says what to do, where it is to be done) */);C.to(i);delete level.auto;
  const css=document.createElement('style');css.textContent='.level-siegearm #giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)for(const q of [...nav.children])if(/Next thing|The one before|climbs by itself/.test(q.textContent))q.remove();
  let up=0;
  return Object.assign(Object.create(room),{key(code){if(code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)||code==='KeyQ')return 'eat';if(code==='Minus'){const r=room.key(code);C.to(i);return r;}return room.key(code);},
    update(dt){room.update(dt);up=p.ground&&p.y>9?up+dt:0;if(up>3.2&&!C.line)level.hints[0]='Jump down: you are back beside the arm';}});
}

// ---------- the picture ----------
function buildSiegeScene(scene,shared,renderer,level){
  const {min,max,abs,hypot,round}=Math,W=siegePlace,B=level.field.box,V=THREE.Vector3,at=(x,y,z)=>level.field.at(x,y,z);
  const sky=partSky(scene,shared,renderer,level,{sun:[-.66,.46,.60],lamps:[[0,-900,0,1,0,0,0]],mid:[-3,9,1],half:27,size:2048}),{U,glsl}=sky,/* (The rock here fills the view and lies in full sun: a little less of it, or its glow lies over the hands and the black picks look pale.) */looks=partLooks(U,glsl.replace('SUNLIGHT=vec3(4.9,2.55,1.08)','SUNLIGHT=vec3(2.95,1.56,.70)'));
  scene.traverse(e=>{const m=e.material;if(m&&m.fragmentShader&&m.fragmentShader.includes('float heap('))m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(develop(c),1.)','gl_FragColor=vec4(develop(c*(1.-.52*pow(s,3.)*(1.-smoothstep(.9994,.9997,s)))),1.)');});
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap,boom:{value:new THREE.Vector4()}}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.9,.4,.8]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;},forms=edgeRock.forms({seed:31});
  const open=(F,x,y,z,n)=>{let o=0;for(const [h,w] of [[.24,.30],[.68,.34],[1.65,.30],[3.6,.22]]){const d=F(x+n[0]*h,y+n[1]*h,z+n[2]*h);o+=w*max(0,1-max(0,d)/h);}return max(.12,1-o);};
  // (how: how far to a seam, which face, how open it lies, how far in the armour.)
  function rock(mesh,F,fine){const n=mesh.pos.length/3,N=new Float32Array(n*3),H=new Float32Array(n*4),e=.12;for(let i=0;i<n;i++){const x=mesh.pos[i*3],y=mesh.pos[i*3+1],z=mesh.pos[i*3+2];let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;N.set([a,b,c],i*3);const f=forms(x,y,z),s=fine&&!level.slick(x,y,z)?min(.44,.5+W.sunk(x,y)):.5+W.sunk(x,y);H.set([f.edge,f.id*5.7%1/5.7,fine?open(level.stone,x,y,z,[a,b,c]):.9,max(0,min(1,s))],i*4);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('how',new THREE.BufferAttribute(H,4));g.setIndex(mesh.idx);return g;}
  put(rock(caveMesh(level.field,at),at,true),looks.stone);
  // It goes on to all sides, and bends away: his face as it is there, without the gap's inside.
  {const row=(a,b,lo,hi,s)=>{const l=[];for(let v=lo;v<a;v+=s)l.push(v);l.push(a);const n=round((b-a)/2);for(let i=1;i<n;i++)l.push(a+(b-a)*i/n);l.push(b);for(let v=b+s;v<=hi;v+=s)l.push(v);return l;},e=.3,x0=B.x0+e,x1=B.x1-e,y0=B.y0+e,y1=B.y1-e,xs=row(x0,x1,x0-46,x1+46,2),ys=row(y0,y1,y0-120,y1+110,2),pos=[],idx=[],away=(v,a,b)=>max(0,a-v,v-b);
    // (How far out he is there: the outermost rock of his form along z.)
    const out=(x,y)=>{const X=min(x1+6,max(x0-6,x));let z=B.z1-.5;for(let i=0;i<60&&z>-12;i++){const d=level.form(X,y,z);if(d<.02)break;z-=max(.05,d*.8);}return z;},z=(x,y)=>{const q=out(x,y);return q+forms(x,y,q).out*.88-.05-.006*away(x,x0-4,x1+4)**2-.0035*away(y,y0-20,y1+20)**2-.25*max(0,min(2,x-x0,x1-x,y-y0,y1-y));};
    for(const y of ys)for(const x of xs)pos.push(x,y,z(x,y));const w=xs.length,Z=(i,j)=>pos[(j*w+i)*3+2];for(let j=1;j<ys.length;j++)for(let i=1;i<w;i++){if(xs[i]>x0+2.5&&xs[i-1]<x1-2.5&&ys[j]>y0+2.5&&ys[j-1]<y1-2.5)continue;const a=(j-1)*w+i-1;idx.push(a,a+1,a+w+1,a,a+w+1,a+w);}
    put(rock({pos,idx},(x,y,q)=>q-z(x,y),false),looks.stone);}
  const out=level.outside={sky,U,dotAt:{value:.001},foot2:[0,0,0],stood:0};
  // ---------- what giant-room.js asks for ----------
  let then=performance.now(),other=0;const size=new THREE.Vector2();
  Object.assign(out,{step(dt,M){const x=-M.S.at[0];if(x>other+4)other=x+8;out.foot2[1]=0;out.foot2[2]=M.S.at[2]+x-other;/* (his other foot steps past this one: the gauge shows it) */return {};},lands(){},
    crumble(P,n,how={}){const f=level.fxHere;if(!f)return;const q={x:P[0],y:P[1],z:P[2]},o={x:0,z:1};if(how.kind==='dust'||how.kind==='leaf')f.dust(q,o,min(6,n),{size:.14*(how.size||1),life:1.6});else f.chips(q,o,min(8,n),{size:.05*(how.size||1),life:1.6,speed:how.v||.6});},
    view(camera,M){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;out.dotAt.value=2*Math.tan(camera.fov*Math.PI/360)/renderer.getDrawingBufferSize(size).y;sky.view(camera,dt,M);}});
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
}
if(typeof module!=='undefined')module.exports={siegePlace};
