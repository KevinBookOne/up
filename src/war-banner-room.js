'use strict';
// THE WAR BANNER'S ROOM (?level=banner): high over the clouds, at sunset, while he walks. One stands on a ledge at his side; twenty metres off a yard of old timber stands out from him, and on it, rolled up and tied, hangs the banner. Shot, it falls open with the sun behind it. One climbs it to the ledge at the yard's root; between lies old armour, in which nothing holds (far on the left one gets up over bare rock, too).
// Nobody is hurt, nothing runs out; once nobody is near, it is rolled up again by itself; E: at once.
// bannerPlace: the wall, the ledges, where the yard is (pure); bannerRoomLevel: the room; buildBannerScene: its picture (as the slide rope's: slide-rope-room.js; sky and light: parts/kit-sky.js, his rock: parts/kit-looks.js). The rules of his walk are those of the practice leg, exactly (giant-room.js, carry.js).
const bannerPlace=(()=>{
  const {sin,cos,abs,min,max,hypot,PI}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // BANNER: as in any list for warBanner; SUN: low, behind it as one sees it first.
  const BANNER=[{u:4.4,v:15.5,turn:68,wide:4.6,long:14.2,out:.7,wear:.5,seed:3}],SUN=[.86,.30,.40],AGAIN=18;
  const LEDGES=[{x:-9.6,y:0,w:3.6,d:3.4,h:3.2},{x:1.8,y:0,w:6.2,d:4.9,h:3.8},{x:3.4,y:15.55,w:3.6,d:2.3,h:2.6},{x:-17.2,y:9.2,w:1.7,d:1.4,h:2}];
  const wave=(a,b)=>.45*sin(a*.52+1.3)*cos(b*.31)+.22*sin(a*1.3+b);
  // How far his face stands out there (m): behind the banner it bends away soon: there is the sky.
  const plain=(x,y)=>.35*sin(y*.21+.8)+.28*sin(x*.27+y*.11)-.045*max(0,x-8)**2-.02*max(0,-19-x)**2+.6*ease(3,-7,y)-.012*max(0,y-17)**2,face=plain;
  // How far inside his armour (m), less than 0: in the rock.
  const sunk=(x,y)=>min(y-4.7+wave(x,2)*1.2+.4*sin(x*1.1),13.4-y+wave(x,5)*1.3+.4*sin(x*1.4+2),x+14.3+wave(y,3)+.5*sin(y*1.1));
  return {BANNER,SUN,AGAIN,LEDGES,face,plain,sunk,ease};
})();

function bannerRoomLevel(){
  const {abs,min,max,hypot,sin,cos,PI}=Math,W=bannerPlace,noise=caveNoise(20261229),forms=edgeRock.forms({seed:31}),{face,sunk}=W,TOP=W.LEDGES[2].y;
  const BOX={x0:-24,x1:17,y0:-10,y1:26,z0:-7,z1:9.6,cell:.28};
  const lean=(f,x,y,e=.2)=>hypot(1,(f(x+e,y)-f(x-e,y))/(2*e),(f(x,y+e)-f(x,y-e))/(2*e));
  function layer(y){const near=W.LEDGES.filter(q=>y>q.y-q.h-1.7&&y<q.y+1.5),L=new Map();return (x,z)=>{let c=L.get(x);if(!c)L.set(x,c=[face(x,y),1/lean(face,x,y),max(0,min(1,-sunk(x,y)/.5+.1))]);
    const col=z-c[0];if(col>4.8)return min(6,(col-2.6)*c[1]+.4);if(col<-2)return max(-4,col*.6);
    const f=forms(x,y,z),o=(f.out+.10*noise(x*.5,y*.45,z*.5)+.04*noise(x*1.3+3,y*1.1,z*1.3))*(.12+.88*c[2]);let d=min(6,(col-o)*.9*c[1]);for(const q of near)d=edgeRock.ledge(d,col,x-q.x,y-q.y-.03*noise(x*1.1,q.y,z*1.1),q);return max(-4,d);};}
  const field=caveField(layer,BOX),rock=(x,y,z)=>x>BOX.x0+.4&&x<BOX.x1-.4&&y>BOX.y0+.4&&y<BOX.y1-.4&&z<BOX.z1-.4&&z>BOX.z0+.4?field.at(x,y,z):z>BOX.z1-.5?max(1.2,(z-8)*.8):(z-face(x,y))*.4;
  const F=(x,y,z)=>{let d=rock(x,y,z);if(d>0)for(const f of level.more)d=f(x,y,z,d);return d;};
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const kit=caveKit((x,y,z)=>F(x,y,z),{top:TOP+9,bottom:-60,brow:.15}),M=kit.movement;let you=null;
  const wallAt=(f,y)=>{const x=(you?you.x:0)+(Math.random()-.5)*7;let z=9;for(let i=0;i<80;i++){const d=rock(x,y,z);if(d<.01)break;z-=max(.02,d*.8);}return {x,y,z,n:normal(x,y,z)};};
  const slick=(x,y,z)=>sunk(x,y)>.08;
  const Q=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'banner',revolver:true,title:'WAR BANNER',goal:'Shoot the cord, climb the banner',note:'Test room: high on the walking giant hangs a banner of the old war, rolled up. Shoot the seal on its cord: it falls open, and you climb up the cloth. Picks tear it slowly; the seams hold.',
    live:false,bloomLuma:true,kit:[],egg:null,start:null,sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,more:[],stone:rock,slick,
    LAND:999,TOP:TOP+9,WAY_UP:999,spikes:[],LEDGES:[],KINDS:[],SPOTS:{},RESTS:[],LEANS,field,rock:(x,y,z)=>F(x,y,z),F,normal,wallAt,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:slick(q.x,q.y,q.z)?'bronze':'stone',tile:-1,lean:n.y<LEANS}),
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:['','Left arm at full reach: click '+Q[0]+' to let go','Right arm at full reach: click '+Q[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+Q[0]+' pickaxe back','<kbd>F</kbd> shoot · '+Q[1]+' pickaxe back'],
    part:()=>0,ledgeAt(p){if(!p.ground)return -1;let b=-1,d=5.5;level.LEDGES.forEach((q,i)=>{const e=hypot(p.x-q.x,p.z-q.z);if(abs(p.y-q.y)<.7&&e<d){b=i;d=e;}});return b;},
    demo:(scene,p,fight)=>{you=p;return bannerRoom(scene,p,fight,level);},
    get map(){return tex||(tex=stoneNoise(grain));},buildScene:(scene,shared,renderer)=>buildBannerScene(scene,shared,renderer,level)};
  // Where you are put: the first ledge, looking at it; its foot; the ledge at the yard's root; the small one on the way round.
  const stand=(x,y,out,yaw,pitch=0)=>{let z=face(x,y)+out,f=y;for(let k=0;k<24;k++){f=kit.floorAt(x,z,y+.5);if(abs(f-y)<.6&&!kit.insideBody(x,f,z,1.8,kit.R))break;z+=k%2?-.1*k:.1*k;}return {x,y:abs(f-y)<.6?f:y,z,yaw,pitch};},[a,b,c,e]=W.LEDGES;
  level.LEDGES.push(stand(a.x+2.6,a.y,2.5,-PI/2-.12,.70),stand(b.x-1.2,b.y,3.5,-PI/2,.25),stand(c.x-1,c.y,1.2,-PI/2,0),stand(e.x,e.y,.8,0,.4));
  level.start=level.LEDGES[0];level.KINDS.push(...level.LEDGES.map((q,i)=>i?'bulge':'ring'));for(const k of ['ring','side','front','rear','hole','belt'])level.SPOTS[k]=0;
  // He walks to the left here: so his way forward swings the banner; on this foot he stands as long as the great one does: 12 s.
  for(const q of carryCourse.WALK)if(q[0]==='down')q[2]=12;
  carryRules.WAYS.forward=[-1,0,0];carryRules.WAYS.back=[1,0,0];
  const wallFoot=(q,u,v,out=0)=>{let z=8;for(let i=0;i<200;i++){const d=rock(u,v,z);if(d<.004)break;z-=max(.004,d*.8);}return [u,v,z+out];};
  return warBanner(level,W.BANNER,{again:W.AGAIN,key:'KeyE',place:wallFoot,out:()=>[0,0,1],along:()=>[1,0,0]});
}

// ---------- the play: the practice leg's (giant-room.js), on his walk from the beginning ----------
function bannerRoom(scene,p,fight,level){
  const room=giantRoom(scene,p,fight,level),C=room.course,i=C.LIST.findIndex(q=>q.parts[0].move==='walk'),part=C.LIST[i].parts[0],LINES={rolled:'Shoot the seal on its cord: hold <kbd>F</kbd>',open:'Strike a pick into the cloth, and climb',on:'Picks tear it slowly: the seams hold'};
  Object.assign(part,{say:LINES.rolled});C.to(i);level.auto=null;
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav){for(const q of [...nav.children])if(/Next thing|The one before|climbs by itself/.test(q.textContent))q.remove();nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> The banner is rolled up again</span>');}
  let seen=0;
  return Object.assign(Object.create(room),{key(code){if(code==='KeyQ')return 'eat';if(code==='Minus'){const r=room.key(code);C.to(i);return r;}return room.key(code);},
    update(dt){room.update(dt);const B=level.banners.play,b=B&&B.list[0],q=C.M.tell();if(!b)return;if(B.rides)seen+=dt;const line=q&&q.name==='forward'&&B.rides?'He goes forward: hold on, you swing':b.C.st==='rolled'||b.C.st==='rises'?LINES.rolled:B.rides?(seen<9?LINES.on:''):p.y>14||b.C.st!=='open'?'':LINES.open;if(level.hints[0]!==line)level.hints[0]=line;}});
}

// ---------- the picture ----------
function buildBannerScene(scene,shared,renderer,level){
  const {min,max,abs,hypot,round}=Math,W=bannerPlace,B=level.field.box,V=THREE.Vector3,at=(x,y,z)=>level.field.at(x,y,z);
  const sky=partSky(scene,shared,renderer,level,{sun:W.SUN,lamps:[[0,-900,0,1,0,0,0]],mid:[-1,8,2],half:25,size:2048}),{U,glsl}=sky,/* (The rock here fills the view and lies in full sun: a little less of it, or its glow lies over the hands and the black picks look pale.) */looks=partLooks(U,glsl.replace('SUNLIGHT=vec3(4.9,2.55,1.08)','SUNLIGHT=vec3(2.95,1.56,.70)'));
  // (And one hangs there with the sun right in one's face: the sky round it a little darker, its disc as it was, or the arm before it is lost in the glare.)
  scene.traverse(e=>{const m=e.material;if(m&&m.fragmentShader&&m.fragmentShader.includes('float heap('))m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(develop(c),1.)','gl_FragColor=vec4(develop(c*(1.-.52*pow(s,3.)*(1.-smoothstep(.9994,.9997,s)))),1.)');});
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap,boom:{value:new THREE.Vector4()}}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.9,.4,.8]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;},forms=edgeRock.forms({seed:31});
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
if(typeof module!=='undefined')module.exports={bannerPlace,bannerRoomLevel};
