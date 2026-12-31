'use strict';
// THE ROOM OF THE FLOATING PIECES (?level=pieces): high over the clouds, at evening, at the round side of his helmet, dark and dressed smooth: no pick holds in it. Once a crown stood on its rim. It has burst; its blocks hang in the air round his head, and only his steps carry one from one to the next, up to where the crown stood.
// Nobody is hurt; whoever falls stands again on the piece where he stood last. The first and the last deck are his own rock.
// pieceRoom: the wall, the ledges, where the pieces hang (pure); piecesRoomLevel: the room; piecesRoom: its line of words; buildPiecesScene: its picture (as the war banner's room; sky and light: parts/kit-sky.js, his rock: parts/kit-looks.js). The rules of his walk are those of the practice leg, exactly (giant-room.js, carry.js).
const pieceRoom=(()=>{
  const {sin,cos,atan2,hypot,min,max,abs}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // ROUND: how round his head is there (m). u: along it, w: off it. ROOF: how high its top lies. SUN: low, over one's left shoulder at the start.
  const ROUND=24,ROOF=19.3,SUN=[-.62,.36,.70],START={u:-21,y:0,w:3.3,d:3.6,h:4};
  const at=(u,y,w)=>[(ROUND+w)*sin(u/ROUND),y,(ROUND+w)*cos(u/ROUND)-ROUND],plan=(x,z)=>{const r=hypot(x,z+ROUND);return [atan2(x,z+ROUND)*ROUND,r-ROUND];};
  // WAY: the pieces one goes over, in their order. MORE: the others of the crown: nobody gets there.
  const WAY=[{u:-12.2,v:3.7,out:6.4,kind:'tine',seed:3},{u:-2.6,v:7.6,out:7.4,kind:'stump',seed:21,turn:14},{u:6.0,v:11.5,out:7.0,kind:'pair',seed:8,turn:-6},{u:14.6,v:15.05,out:6.6,kind:'tine',seed:33,turn:8}];
  const MORE=[{u:-26,v:14.5,out:13,kind:'pair',seed:40,size:1.5,turn:-14},{u:-9,v:21,out:17,kind:'tine',seed:51,size:1.5,turn:10},{u:6,v:25,out:21,kind:'stump',seed:62,size:1.4},{u:23,v:25.5,out:17,kind:'pair',seed:73,size:1.6,turn:12},{u:33,v:20,out:10,kind:'tine',seed:84,size:1.35,turn:-10},{u:46,v:23,out:12,kind:'pair',seed:95,size:1.5},{u:-41,v:20,out:11,kind:'tine',seed:16,size:1.4}];
  // STUMPS: what still stands on the rim: blocks of the crown, fast in it.
  const STUMPS=[{u:22.6,v:19.85,out:-1.0,kind:'stump',seed:5,size:1.15,still:1},{u:-7.5,v:19.8,out:-1.2,kind:'pair',seed:9,size:1.1,still:1},{u:5.5,v:19.6,out:-1.5,kind:'stump',seed:19,size:1.05,still:1,turn:-9},{u:36,v:20.0,out:-1.1,kind:'pair',seed:29,size:1.15,still:1}];
  const wave=(a,b)=>.45*sin(a*.52+1.3)*cos(b*.31)+.22*sin(a*1.3+b);
  // How far inside his armour (m), less than 0: in the rock: at the start, where it is torn off, and on the top.
  const sunk=(u,y)=>min(u+13.6+wave(y,3)*1.6+.4*sin(y*1.7),17.5-y+.35*sin(u*.7)+.2*sin(u*1.9),y+22);
  return {ROUND,ROOF,SUN,START,WAY,MORE,STUMPS,at,plan,sunk,ease};
})();

function piecesRoomLevel(){
  const {abs,min,max,hypot,sin,cos,PI,atan2}=Math,W=pieceRoom,noise=caveNoise(20261229),forms=edgeRock.forms({seed:47}),{sunk,plan,ROUND,ROOF,START}=W;
  const BOX={x0:-23.4,x1:24,y0:-9,y1:22.8,z0:-21,z1:5.4,cell:.3},smax=caveMath.smax;
  const off=(x,y,z,k,rough=1)=>{const f=forms(x,y,z);return (f.out+.10*noise(x*.5,y*.45,z*.5)+.04*noise(x*1.3+3,y*1.1,z*1.3))*k*rough;};
  // The top of his head: a low dome of bare rock, uneven.
  const roof=(x,y,z,r)=>y-ROOF-.9*(1-min(1,(r/ROUND)**2))-.16*noise(x*.35,3,z*.35)-.05*noise(x*1.1,5,z*1.1);
  function layer(y){return (x,z)=>{
    const [u,col]=plan(x,z);if(col>5)return min(6,col-3.4);if(col<-3.2&&y<ROOF-3)return max(-4,(col+1)*.6);
    const k=max(0,min(1,-sunk(u,y)/.5+.1));let d=(col-off(x,y,z,.10+.90*k))*.9;
    // Its rim: a thick lip that once carried the crown.
    d=min(d,smax((col-.55-.12*noise(x*.9,y,z*.9))*.9,abs(y-ROOF+.75)-.62,.2));
    d=smax(d,roof(x,y,z,col+ROUND)*.92,.28);
    if(y>START.y-START.h-1.7&&y<START.y+1.5)d=edgeRock.ledge(d,col,u-START.u,y-START.y-.03*noise(x*1.1,1,z*1.1),START);
    return max(-4,d);};}
  const field=caveField(layer,BOX),B=BOX,e=.4,rock=(x,y,z)=>{
    if(x>B.x0+e&&x<B.x1-e&&y>B.y0+e&&y<B.y1-e&&z>B.z0+e&&z<B.z1-e)return field.at(x,y,z);
    const [,col]=plan(x,z),d=max(col*.8,(y-ROOF-1.2)*.8);return d>0?max(.5,d):d;};
  const F=(x,y,z)=>{let d=rock(x,y,z);if(d>0)for(const f of level.more)d=f(x,y,z,d);return d;};
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const kit=caveKit((x,y,z)=>F(x,y,z),{top:48,bottom:-80,brow:.15}),M=kit.movement;let you=null;
  const wallAt=(f,y)=>{const u=(you?plan(you.x,you.z)[0]:0)+(Math.random()-.5)*7,[x,,z]=W.at(u,y,0),a=u/ROUND;let w=4;for(let i=0;i<60;i++){const d=rock(x+sin(a)*w,y,z+cos(a)*w);if(d<.01)break;w-=max(.02,d*.8);}const X=x+sin(a)*w,Z=z+cos(a)*w;return {x:X,y,z:Z,n:normal(X,y,Z)};};
  const slick=(x,y,z)=>{const [u,w]=plan(x,z);return w>-1.6&&y<ROOF-.05&&sunk(u,y)>.08&&!(abs(u-START.u)<START.w+.5&&y<START.y+.2&&y>START.y-START.h&&w>.5);};
  const Q=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],LEANS=-.3;let seed=6161;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'pieces',revolver:true,title:'FLOATING PIECES',goal:'Up to where his crown stood',note:'Test room: his crown has burst, its blocks hang in the air round his head. As he comes DOWN on his foot, jump: his step carries you to the next one. While he moves otherwise, hold the tine by a pick.',
    live:false,bloomLuma:true,kit:[],egg:null,start:null,sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,noCrystals:true,more:[],stone:rock,slick,
    LAND:999,TOP:46,WAY_UP:999,spikes:[],LEDGES:[],KINDS:[],SPOTS:{},RESTS:[],LEANS,field,rock:(x,y,z)=>F(x,y,z),F,normal,wallAt,noise,rand,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:slick(q.x,q.y,q.z)?'bronze':'stone',tile:-1,lean:n.y<LEANS}),
    bombs:Infinity,places:()=>['gun',null],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    hints:['','Left arm at full reach: click '+Q[0]+' to let go','Right arm at full reach: click '+Q[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+Q[0]+' pickaxe back','<kbd>F</kbd> shoot · '+Q[1]+' pickaxe back'],
    // Where one stood last: 0: the start, then the pieces of the way, the last: the top of his head.
    part:()=>0,ledgeAt(p){if(!p.ground)return -1;const s=level.floats&&level.floats.play&&level.floats.play.stood;if(s){const i=W.WAY.indexOf(s.e);if(i>=0)return i+1;}const [u,w]=plan(p.x,p.z);return p.y>ROOF-1&&w<1.5?W.WAY.length+1:abs(p.y-START.y)<.7&&abs(u-START.u)<5&&w<5?0:-1;},
    demo:(scene,p,fight)=>{you=p;return piecesRoom(scene,p,fight,level);},
    get map(){return tex||(tex=stoneNoise(grain));},buildScene:(scene,shared,renderer)=>buildPiecesScene(scene,shared,renderer,level)};
  const stand=(u,y,w,yaw,pitch=0)=>{const [x,,z]=W.at(u,y,w);let f=kit.floorAt(x,z,y+.8);return {x,y:f>-1e3?f:y,z,yaw,pitch};},toward=(a,b)=>atan2(-(b[0]-a[0]),-(b[2]-a[2]));
  const P=q=>W.at(q.u,q.v,q.out),s0=W.at(START.u+.6,0,2.3);
  level.LEDGES.push(stand(START.u+.6,START.y,2.3,toward(s0,P(W.WAY[1])),.20));
  // (On a piece: behind its tines, wherever it hangs just then: seat.)
  for(const [i,q] of W.WAY.entries()){const p=P(q);level.LEDGES.push({x:p[0],y:p[1],z:p[2],yaw:toward(p,i+1<W.WAY.length?P(W.WAY[i+1]):W.at(22,ROOF,-3)),pitch:.12});}
  level.LEDGES.push(stand(20,ROOF+.4,-4,0,0));
  level.seat=()=>{const l=level.floats.play.list;W.WAY.forEach((q,i)=>{const b=l.find(b=>b.e===q);if(!b)return;const e=level.LEDGES[i+1],t=i+1<W.WAY.length?P(W.WAY[i+1]):W.at(22,ROOF,-3),n=b.to(t),p=b.from([(n[0]>0?1:-1)*min(2,b.shape.D.L-1.15),0,-.95]);/* (at its end next to where one goes on) */e.x=p[0];e.z=p[2];const f=kit.floorAt(p[0],p[2],p[1]+.5);e.y=f>-1e3?f:p[1]+.05;});};
  level.start=level.LEDGES[0];level.KINDS.push(...level.LEDGES.map((q,i)=>i?'bulge':'ring'));for(const k of ['ring','side','front','rear','hole','belt'])level.SPOTS[k]=0;
  // He walks to the left here. His steps are as long as the great one's; but he stands only 4 s on this foot, not 12: here one waits for nothing else.
  for(const q of carryCourse.WALK){if(q[0]==='down')q[2]=4;q[1]=q[0]==='forward'?17:12;}
  carryRules.WAYS.forward=[-1,0,0];carryRules.WAYS.back=[1,0,0];
  return floatingPieces(level,[...W.WAY,...W.MORE,...W.STUMPS],{place:(q,u,v,out)=>W.at(u,v,out),out:(q,u)=>[sin(u/ROUND),0,cos(u/ROUND)]});
}

// ---------- the play: the practice leg's (giant-room.js), on his walk from the beginning ----------
function piecesRoom(scene,p,fight,level){
  const room=giantRoom(scene,p,fight,level),C=room.course,i=C.LIST.findIndex(q=>q.parts[0].move==='walk'),part=C.LIST[i].parts[0];
  const LINES={wait:'His step throws you: wait for DOWN',near:'DOWN is coming: let go, and <kbd>Space</kbd> as he drops',go:'Now: <kbd>Space</kbd>, and <kbd>W</kbd> to the next piece',hold:'Hold the tine by a pick: else he throws you off',held:'You hold it: let go when DOWN comes',top:'You are up, where his crown stood'};
  Object.assign(part,{say:LINES.wait});C.to(i);level.auto=null;
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)for(const q of [...nav.children])if(/Next thing|The one before|climbs by itself/.test(q.textContent))q.remove();
  return Object.assign(Object.create(room),{key(code){if(code==='KeyQ'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length))return 'eat';if(code==='Minus'){const r=room.key(code);C.to(i);return r;}return room.key(code);},
    update(dt){room.update(dt);if(!level.floats.play)return;level.seat();const q=C.M.tell(),s=C.sign(),name=q?q.name:s.name,h=room.climb.state.hands.some(h=>h.st==='stuck'&&h.deep),on=p.ground||room.climb.state.footed,line=p.y>pieceRoom.ROOF-.6&&on&&!level.floats.play.stood?LINES.top:!on?'':name==='down'?q&&q.on?LINES.go:q?LINES.near:h?LINES.held:LINES.wait:q&&(q.name==='forward'||q.name==='up')?h?LINES.held:LINES.hold:h?LINES.held:LINES.wait;if(level.hints[0]!==line)level.hints[0]=line;}});
}

// ---------- the picture ----------
function buildPiecesScene(scene,shared,renderer,level){
  const {min,max,abs,hypot,round,sin,cos}=Math,W=pieceRoom,B=level.field.box,V=THREE.Vector3,at=(x,y,z)=>level.field.at(x,y,z),none=[0,-900,0,1,0,0,0];
  const sky=partSky(scene,shared,renderer,level,{sun:W.SUN,lamps:[none,none,none],mid:[0,9,-2],half:34,size:3072}),{U,glsl}=sky,looks=partLooks(U,glsl.replace('SUNLIGHT=vec3(4.9,2.55,1.08)','SUNLIGHT=vec3(2.95,1.56,.70)'));
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap,boom:{value:new THREE.Vector4()}}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.9,.4,.8]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;},forms=edgeRock.forms({seed:47});
  const open=(F,x,y,z,n)=>{let o=0;for(const [h,w] of [[.24,.30],[.68,.34],[1.65,.30],[3.6,.22]]){const d=F(x+n[0]*h,y+n[1]*h,z+n[2]*h);o+=w*max(0,1-max(0,d)/h);}return max(.12,1-o);};
  // (how: how far to a seam, which face, how open it lies, how far in the armour.)
  function rock(mesh,F,fine){const n=mesh.pos.length/3,N=new Float32Array(n*3),H=new Float32Array(n*4),e=.12;for(let i=0;i<n;i++){const x=mesh.pos[i*3],y=mesh.pos[i*3+1],z=mesh.pos[i*3+2];let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;N.set([a,b,c],i*3);const f=forms(x,y,z),[u,w]=W.plan(x,z),k=y>W.ROOF-.2&&b>.6||w<-1.6?-1:W.sunk(u,y),s=fine&&!level.slick(x,y,z)?min(.44,.5+k):.5+k;H.set([f.edge,f.id*5.7%1/5.7,fine?open(level.stone,x,y,z,[a,b,c]):.9,max(0,min(1,s))],i*4);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('how',new THREE.BufferAttribute(H,4));g.setIndex(mesh.idx);return g;}
  put(rock(caveMesh(level.field,at),at,true),looks.stone);
  // His head goes on: round to the back, and down.
  {const pos=[],idx=[],R=W.ROUND,Y0=B.y0+.35,NU=96,ys=[];for(let y=Y0;y>-150;y-=y>-30?1.5:5)ys.push(y);const F=(x,y,z)=>{const r=hypot(x,z+R);return r-R-skin(x,y,z);},skin=(x,y,z)=>forms(x,y,z).out*.10-.02-.0030*max(0,-9-y)**2;
    const ring=(y,f)=>{const r0=R-.02,x=sin(f)*r0,z=cos(f)*r0-R,r=max(4,R+skin(x,y,z)-(y<Y0?0:.0));return [sin(f)*r,y,cos(f)*r-R];};
    for(const y of ys)for(let i=0;i<=NU;i++)pos.push(...ring(y,i/NU*2*Math.PI));const w=NU+1;for(let j=1;j<ys.length;j++)for(let i=1;i<w;i++){const a=(j-1)*w+i-1;idx.push(a,a+w,a+w+1,a,a+w+1,a+1);}
    // (Behind: the half of him that the fine rock leaves out.)
    const o=pos.length/3,top=[];for(let y=Y0;y<=W.ROOF+.1;y+=1.5)top.push(y);const f0=Math.atan2(B.x1-.4,B.z0+.4+R),f1=2*Math.PI+Math.atan2(B.x0+.4,B.z0+.4+R),M=60;for(const y of top)for(let i=0;i<=M;i++)pos.push(...ring(y,f0+(f1-f0)*i/M));for(let j=1;j<top.length;j++)for(let i=1;i<=M;i++){const a=o+(j-1)*(M+1)+i-1;idx.push(a,a+M+2,a+M+1,a,a+1,a+M+2);}
    // (And the rest of the top.)
    const c=pos.length/3;for(let j=0;j<=6;j++)for(let i=0;i<=M;i++){const [x,,z]=ring(W.ROOF,f0+(f1-f0)*i/M),k=j/6,t=max(0,min(1,(B.z0+.45-z)/(-R-z||1)))*0+k,X=x+(max(B.x0+.4,min(B.x1-.4,x))-x)*t,Z=z+(B.z0+.42-z)*t;pos.push(X,W.ROOF+.9*(1-min(1,((hypot(X,Z+R))/R)**2)),Z);}
    for(let j=1;j<=6;j++)for(let i=1;i<=M;i++){const a=c+(j-1)*(M+1)+i-1;idx.push(a,a+M+2,a+M+1,a,a+1,a+M+2);}
    looks.stone.side=THREE.DoubleSide;put(rock({pos,idx},F,false),looks.stone);}
  const out=level.outside={sky,U,dotAt:{value:.001},foot2:[0,0,0],stood:0};
  // ---------- what giant-room.js asks for ----------
  let then=performance.now(),other=0;const size=new THREE.Vector2();
  Object.assign(out,{step(dt,M){const x=-M.S.at[0];if(x>other+4)other=x+8;out.foot2[1]=0;out.foot2[2]=M.S.at[2]+x-other;return {};},lands(){},
    crumble(P,n,how={}){const f=level.fxHere;if(!f)return;const q={x:P[0],y:P[1],z:P[2]},o={x:0,z:1};if(how.kind==='dust'||how.kind==='leaf')f.dust(q,o,min(6,n),{size:.14*(how.size||1),life:1.6});else f.chips(q,o,min(8,n),{size:.05*(how.size||1),life:1.6,speed:how.v||.6});},
    view(camera,M){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;out.dotAt.value=2*Math.tan(camera.fov*Math.PI/360)/renderer.getDrawingBufferSize(size).y;sky.view(camera,dt,M);}});
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
}
if(typeof module!=='undefined')module.exports={pieceRoom,piecesRoomLevel};
