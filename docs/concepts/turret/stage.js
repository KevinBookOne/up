// The set for the pictures and the clip (shot.js): the drill's tunnel, the player's eye, the creatures, a hand. Runs in the
// game's page after draw.js: turretLab.hero(id), side(id), behind(id), hold(id), now(), story(1..5), clip.start(id), clip.step(dt).
(()=>{
if(window.turretLab)turretLab.clean();
const V=THREE.Vector3,{sin,cos,atan2,hypot,min,max,abs,random,exp,PI}=Math,D=game.demo.drill,P=drillPlace,SW=D.swarm.swarm,list=D.swarm.pack.list,WEST=PI/2,M=turretMoves;
const own=D.machine.group.children[0].material,U={},lerp=(a,b,k)=>a+(b-a)*k,ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x);},over=(t,a,b)=>ease((t-a)/(b-a));
for(const k of ['tiles','t','lampPos','lampCol','fogColor','fogDensity','sunColor','shaftDir','hole','eggPos'])U[k]=own.uniforms[k];
const L=window.turretLab={look:{U,common:own.fragmentShader.slice(0,own.fragmentShader.indexOf('uniform vec4 boom;uniform vec3 lampAt')),lightsGLSL:''},scene:D.machine.group.parent};
// ---------- light: the tunnel's, and the turret's own ----------
const lp=U.lampPos.value,lc=U.lampCol.value,free=[];for(let i=0;i<lp.length;i++)if(lp[i].y<-400&&lc[i].w<.01)free.push(i);
L.light=(k,x,y,z,r,g,b,far)=>{const i=free[k];lp[i].set(x,y,z);lc[i].set(r,g,b,far);};
const dark=()=>{for(const i of free){lp[i].set(0,-500,0);lc[i].set(0,0,0,.001);}};
// Its eye on the floor ahead of it; the flash.
L.glow=t=>{const S=t.state,m=t.muzzles[S.n%t.muzzles.length].getWorldPosition(new V()),y=t.group.rotation.y+S.yaw,e=t.eye.getWorldPosition(new V()),f=S.flash??(S.fire>.7?S.fire:0),k=min(1.2,S.eye??1);
  L.light(0,e.x-sin(y)*.45,e.y+.1,e.z-cos(y)*.45,.75*k,(S.red?.08:.45)*k,(S.red?.04:.16)*k,2.6);L.light(1,m.x-sin(y)*.3,m.y+.3,m.z-cos(y)*.3,1.05*f,.62*f,.26*f,f>.02?8:.001);};
// ---------- the view: exactly where it is asked for, nothing over it, an own layer for the hand ----------
const layer=L.layer=new THREE.Scene(),near=new THREE.PerspectiveCamera(55,16/9,.018,3),FOV=Math.tan(35*PI/180)/Math.tan(27.5*PI/180);
game.fight.render=r=>{if(!layer.children.length)return;near.aspect=game.camera.aspect;near.updateProjectionMatrix();r.autoClear=false;r.clearDepth();r.render(layer,near);r.autoClear=true;};
const view=game.demo.first||(game.demo.first=game.demo.view.bind(game.demo));let cam=null,held=[];
game.demo.view=c=>{if(cam){c.position.set(cam[0],cam[1],cam[2]);c.rotation.set(cam[4],cam[3],0,'YXZ');}view(c);c.updateMatrixWorld();for(const t of held)t.out(c.matrixWorld);};
L.at=(x,y,z,yaw,pitch)=>{cam=[x,y,z,yaw,pitch];Object.assign(game.p,{x,z,y:25.02,yaw,pitch,vx:0,vz:0});};
L.to=(a,b)=>{const d=b.map((v,i)=>v-a[i]);L.at(...a,atan2(-d[0],-d[2]),atan2(d[1],hypot(d[0],d[2])));};
D.swarm.update=()=>{};D.course.step=()=>[];// (nothing goes on by itself, nobody dies)
// The drill stands, its tip at x, the way back shut.
let tip=0;L.drill=x=>{if(x===tip)return;tip=x;Object.assign(D.course,{front:x,next:P.STOPS.filter(s=>s<x).length,phase:'still',begun:true,shut:true});D.show.want.shut=true;for(let i=0;i<120;i++){D.show.want.front=x;D.show.mesh.work(50);}};
const floor=(x,z)=>world.groundBelow(x,27,z);
// ---------- dust, smoke, cases ----------
const fx=bombFx(L.scene,(x,y,z)=>y-floor(x,z)),BR=[],brass=new THREE.CylinderGeometry(.02,.022,.085,7);
// (Each puff a little nearer than it is, so that no floor cuts it: as the drill's.)
{const m=L.scene.children.filter(o=>o.isPoints).pop().material;m.vertexShader=m.vertexShader.replace('gl_PointSize','vec4 f=projectionMatrix*vec4(e.xy,min(-.05,e.z+size*.7),1.);gl_Position.z=f.z/f.w*gl_Position.w;gl_PointSize');m.needsUpdate=true;}
const flat=new THREE.ShaderMaterial({vertexShader:'varying vec3 n;void main(){n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;void main(){float l=max(0.,dot(normalize(n),normalize(vec3(-.4,.85,.3))));gl_FragColor=vec4(vec3(.72,.5,.17)*(.5+.7*l)+vec3(.9,.75,.45)*pow(l,8.)*.6,1.);}'});
for(let i=0;i<8;i++){const m=new THREE.Mesh(brass,flat);m.visible=false;m.frustumCulled=false;L.scene.add(m);BR.push({m,v:new V(),w:new V()});}
let nb=0;const right=y=>new V(cos(y),0,-sin(y)),ahead=y=>new V(-sin(y),0,-cos(y));
L.eject=(t,k=1)=>{const b=BR[nb++%8],y=t.group.rotation.y+t.state.yaw;t.port.getWorldPosition(b.m.position);b.v.copy(right(y)).multiplyScalar(1.7*k).add(ahead(y).multiplyScalar(-.5));b.v.y=2.6;b.w.set(9,4,14);b.m.rotation.set(1.2,y,.4);b.m.visible=true;};
L.puff=(t,o={})=>{const at=(o.muzzle?t.muzzles[t.state.n%t.muzzles.length]:t.vent).getWorldPosition(new V());fx.dust(at,o.many||2,{spread:.02,size:.3,speed:.5,life:.9,alpha:.4,tint:[.62,.6,.57],n:new V(0,2.2,0),...o});};
L.stir=(x,z,k=1)=>{const y=floor(x,z);for(let i=0;i<12;i++){const a=i/12*2*PI+random()*.4,c=cos(a),d=sin(a);fx.dust({x:x+c*.4,y:y+.1,z:z+d*.4},1,{spread:.04,size:.36,speed:.9*k,life:.8,alpha:.5,tint:[.78,.69,.52],n:new V(c*2.2,.35,d*2.2)});}fx.rubble({x,y:y+.1,z},Math.round(12*k),{spread:.34,tall:.02,size:.04,speed:2.4*k,life:1.1,tint:[.5,.44,.33],n:new V(0,.7,0)});};
function fly(dt){fx.step(dt);for(const b of BR)if(b.m.visible&&b.w.x){b.v.y-=14*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=b.w.x*dt;b.m.rotation.z+=b.w.z*dt;const y=floor(b.m.position.x,b.m.position.z)+.022;if(b.m.position.y<y){b.m.position.y=y;if(b.v.y<-1.2){b.v.y*=-.35;b.v.x*=.5;b.v.z*=.5;}else{b.w.set(0,0,0);b.m.rotation.set(0,b.m.rotation.y,PI/2);}}}}
L.fly=fly;
// ---------- the creatures ----------
// l: [x, z, side: 0 the floor, -1, 1: the wall there, h: how high]; at: what they run to.
const env=at=>({at,y:25,v:[0,0,0],eye:at,yaw:0,bubble:null}),run=(dt,at)=>SW.update(dt,env(at),{phase:'still',front:tip,live:false}),open=(x,y,z)=>P.open(x,y,z,tip,true);
L.run=run;L.list=list;
L.foes=(l,at,sec=.8)=>{
  for(const c of list)c.st='off';run(0,at);
  l.forEach(([x,z,side=0,h=1.2],i)=>{let p=[x,25.1,z],n=[0,1,0];
    if(side){let q=P.Z,d;for(let k=0;k<80&&(d=open(x,25+h,q))>.04;k++)q+=side*max(.01,d*.6);p=[x,25+h,q-side*.05];const e=.1,f=(a,b,c)=>open(p[0]+a,p[1]+b,p[2]+c)-open(p[0]-a,p[1]-b,p[2]-c);n=[f(e,0,0),f(0,e,0),f(0,0,e)];const m=hypot(...n);n=n.map(v=>v/m);}
    const d=[at[0]-p[0],at[1]-p[1],at[2]-p[2]],k=d[0]*n[0]+d[1]*n[1]+d[2]*n[2],dir=d.map((v,j)=>v-n[j]*k),m=hypot(...dir);
    Object.assign(list[i],{st:'fall',t:1,curl:0,back:0,rear:0,zig:i%2?1:-1,glow:[0,0,0],steps:0,s:0,step:null,wait:0,shockIn:null,struck:false,over:false,air:true,grips:true,size:1,age:9,p,v:n.map(v=>-v*3),turn:[0,0,0],n,up:n,dir:dir.map(v=>v/m),best:Infinity,bestAt:0,end:0,fell:false});});
  for(let i=0;i<sec*60;i++)run(1/60,at);D.swarm.pack.events.length=0;SW.events.length=0;
};
// ---------- a hand (the game's glove: rifle.js): a fist from above round a bar along x at its origin ----------
function hand(){
  const g=new THREE.Group(),part=(geos,color)=>{const p=[],n=[],I=[];for(const q of geos){const b=p.length/3;p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);for(const i of q.index.array)I.push(b+i);}return buildPart({name:'glove',positions:p,normals:n,indices:I,color,emissive:0,metalness:.05,roughness:.9},{value:0},true);};
  const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),tube=(a,b,l,y)=>new THREE.CylinderGeometry(b,a,l,8).translate(0,y+l/2,0);
  g.add(part([box(.08,.024,.06,0,.031,.008),box(.07,.04,.03,.003,.02,.036)],0x404349),part([...[0,1,2,3].flatMap(i=>{const x=-.029+.0193*i;return [box(.0172,.03,.02,x,.022,-.03),box(.0172,.034,.016,x,-.006,-.036),box(.0172,.014,.034,x,-.024,-.018)];}),box(.018,.018,.05,-.05,.008,.004),box(.018,.03,.018,-.05,-.008,-.018)],0x5c6067));
  const arm=new THREE.Group();arm.position.set(.004,.03,.05);arm.add(part([tube(.0245,.026,.04,-.008)],0x404349),part([tube(.0255,.026,.01,.03)],0x2a2c30),part([tube(.022,.034,.7,.03)],0x80848c));g.add(arm);
  g.userData.reach=(x,y,z)=>{g.updateMatrixWorld(true);const w=arm.getWorldPosition(new V()),q=g.getWorldQuaternion(new THREE.Quaternion()).invert();arm.quaternion.setFromUnitVectors(new V(0,1,0),new V(x,y,z).sub(w).normalize().applyQuaternion(q));};
  return g;
}
// Folded in the hand: [how big it is drawn there, how far it is turned].
const IN={stove:[.3,.75],fists:[.35,.75],crab:[.32,.75],drum:[.33,.35],borer:[.32,.75]},HOLD=[.165,-.035,-.5],ELBOW=[.5,-.42,.06];
L.carry=id=>{
  const t=turretArt.build(id,L.look),[k,turn]=IN[id],h=hand(),box=new THREE.Group();t.set({fold:1});t.group.userData.shadow.visible=false;t.group.scale.setScalar(k);t.group.updateMatrixWorld(true);
  t.group.position.copy(t.grip.getWorldPosition(new V())).multiplyScalar(-1);box.add(t.group,h);layer.add(box);box.rotation.order='YXZ';held.push(t);all.push(t);
  const set=(p=HOLD,r=[0,0,0],elbow=ELBOW)=>{box.position.set(...p);box.rotation.set(.1+r[0],turn+r[1],-.05+r[2]);h.userData.reach(...elbow);};set();
  return {t,box,set,k,turn};
};
// ---------- set up and cleared away ----------
let all=[];
L.clean=()=>{if(L.tidy)L.tidy();for(const t of all)t.dispose();all=[];held=[];layer.clear();dark();for(const c of list)c.st='off';for(const b of BR)b.m.visible=false;fx.clear();fx.step(0);if(game.turret.state.mode!=='ready')game.turret.reset();D.machine.set({run:0,t:.3});};
// yaw: where it aims; its feet are turned a little further (turn), so that both front ones are seen.
L.put=(id,x,z,s={},o={})=>{const {yaw=WEST,turn=0,...q}=o,t=turretArt.build(id,L.look,q),y=floor(x,z);t.group.position.set(x,y,z);t.group.rotation.y=yaw+turn;t.floor(y);t.set({...s,yaw:(s.yaw||0)-turn});L.scene.add(t.group);all.push(t);return t;};
const TURN={stove:.42,fists:-.1,crab:.05,drum:.35,borer:-.15},AIM={stove:.05,fists:.3,crab:.12,drum:0,borer:.3};

// ---------- the pictures ----------
const EYE=[35.6,26.2,-131.95],SPOT=[37,-133];
L.hero=id=>{L.clean();L.drill(45);L.to(EYE,[37,25.42,-133]);const t=L.put(id,...SPOT,{pitch:.05,eye:1},{turn:TURN[id],yaw:WEST+AIM[id]});L.glow(t);return t.triangles;};
// Today's one, from the same place.
L.now=()=>{L.clean();L.drill(45);Object.assign(game.p,{x:38.6,z:-133,yaw:WEST,y:25});game.turret.reset();const place=world.placeAt;world.placeAt=floor;game.turret.toggle();world.placeAt=place;L.to(EYE,[37,25.42,-133]);return game.turret.state.mode;};
L.side=id=>{
  L.clean();L.drill(45);L.to([36.35,26.05,-131.15],[36.35,25.55,-133]);const t=L.put(id,37,-133,{pitch:.04,lid:.3,eye:1.3,n:2,heat:.35},{turn:TURN[id]/2});
  // (A case of the shot before is in the air.)
  L.eject(t);for(let i=0;i<9;i++)fly(1/60);L.puff(t,{many:3,alpha:.5});for(let i=0;i<16;i++)fly(1/60);t.set({...M(.045,'shot'),pitch:.04,yaw:t.state.yaw,flash:1});L.glow(t);
};
L.behind=id=>{
  L.clean();L.drill(56);L.to([45,26.68,-132.0],[35.6,25.75,-133]);const t=L.put(id,37,-133.2,{pitch:.12,lid:.3,eye:1.3,fire:.5,flash:1,left:.67,yaw:-.95});
  L.foes([[33.2,-133.9],[32.3,-131.6],[34.2,-135],[30.9,-133.1],[33.2,-133,-1,1.5],[31.6,-133,-1,2.5],[33.4,-133,1,1.3],[31,-133,1,2.1],[29.6,-132.2],[29.2,-134],[34.6,-130.9],[28.4,-133.2],[30.4,-133,1,2.9]],[37,25.9,-133],.55);L.glow(t);
};
L.hold=id=>{L.clean();L.drill(56);L.to([40,26.68,-133],[30,25.75,-133]);L.carry(id);};

// ---------- the whole of it, from the player's eye ----------
// at: the times (s). clip.start(id), then clip.step(dt) each frame, true while it goes on.
const GOOD=[.55,.95,1.15],BAD=[1.5,.12,.06],fits=(x,z)=>open(x,26.1,z)>.7&&P.machine(x,25.4,z,tip)>.5;
const line=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xffc765,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));line.visible=false;line.frustumCulled=false;L.scene.add(line);
const tracer=(a,b)=>{line.position.copy(a).lerp(b,.5);line.lookAt(b);line.scale.set(.022,.022,a.distanceTo(b));line.visible=true;};
L.clip=(()=>{
  const AT={throw:1.15,run:1.55,gap:.36,shots:4,you:1.6},EY=[37.85,26.68,-131.65],SPOT=[36.7,-133.15],FROM=[35.75,-130.7];
  let id,t,c,ghost,T,mode,since,shot,left,aim,goal,cam,wait,puffs,out;
  const look=(x,y,z)=>[atan2(-(x-EY[0]),-(z-EY[2])),atan2(y-EY[1],hypot(x-EY[0],z-EY[2]))],yawTo=p=>atan2(-(p[0]-t.group.position.x),-(p[2]-t.group.position.z)),wrap=a=>atan2(sin(a),cos(a));
  function start(name){
    id=name;L.clean();L.drill(45);t=L.put(id,...SPOT,{fold:1});t.group.visible=false;t.group.rotation.order='YXZ';ghost=turretArt.build(id,L.look,{ghost:GOOD});L.scene.add(ghost.group);all.push(ghost);c=L.carry(id);
    L.foes([[28.4,-132.8],[27.2,-134.4],[27.0,-133,-1,1.4],[25.6,-132.2]],[36.7,25.6,-133.2],.4);
    T=0;mode='hand';since=0;shot=9;left=AT.shots;aim=null;goal=null;wait=0;puffs=0;out=0;cam=[...look(FROM[0],25.4,FROM[1])];view(0);
  }
  // The view goes to what matters, softly (a critically damped spring).
  let to=[0,0],vel=[0,0];
  function view(dt){if(!dt){vel=[0,0];to=[...cam];}const w=mode==='hand'?11:6.5;for(const i of [0,1]){const d=i?to[i]-cam[i]:wrap(to[i]-cam[i]);vel[i]+=(w*w*d-2*w*vel[i])*dt;cam[i]+=vel[i]*dt;}const b=sin(T*1.7)*.004;L.at(EY[0],EY[1]+b,EY[2],cam[0]+.003*sin(T*1.1),cam[1]+.002*sin(T*1.5)+kick);kick*=exp(-dt*14);}
  let kick=0;
  const enter=m=>{mode=m;since=0;},hold=k=>c.set([HOLD[0]+.004*sin(T*1.7),HOLD[1]-.62*k+.005*sin(T*3.4),HOLD[2]+.02*k],[.5*k,0,.02*sin(T*1.7)],[ELBOW[0],ELBOW[1]-.3*k,ELBOW[2]]);
  // Between the hand (k 0) and its place (k 1).
  const A=new V(),B=new V(),near=new V();
  function between(k,up,tip){const q=game.camera;near.set(.52,-.56,-.98).applyEuler(new THREE.Euler(cam[1],cam[0],0,'YXZ'));A.set(EY[0]+near.x,EY[1]+near.y,EY[2]+near.z);B.set(SPOT[0],floor(...SPOT),SPOT[1]);t.group.position.copy(A).lerp(B,k);t.group.position.y+=up;t.group.rotation.set(-tip,lerp(cam[0]+c.turn,WEST,ease(k)),0);t.group.scale.setScalar(lerp(.92,1,min(1,k*1.4)));}
  const middle=x=>{const m=D.swarm.pack.middle(x);return m?[...m]:null;};
  function step(dt){
    T+=dt;since+=dt;shot+=dt;line.visible=false;fly(dt);
    if(T>AT.run){run(dt,[36.7,25.6,-133.2]);D.swarm.pack.events.length=0;SW.events.length=0;}
    if(mode==='hand'){
      // The shape stands where you look: at the wall, where there is no room, then at its place.
      const k=over(T,.3,.6),d=1.33/max(.3,Math.tan(-cam[1])),x=EY[0]-sin(cam[0])*d,z=EY[2]-cos(cam[0])*d;ghost.group.position.set(x,floor(x,z),z);ghost.group.rotation.y=WEST;ghost.ghost(fits(x,z)?GOOD:BAD);to=look(lerp(FROM[0],SPOT[0],k),25.35,lerp(FROM[1],SPOT[1],k));
      const u=T-AT.throw;if(u<-.16)hold(0);else c.set([HOLD[0]+.05*ease((u+.16)/.16),HOLD[1]+.03*ease((u+.16)/.16),HOLD[2]+.1*ease((u+.16)/.16)],[-.25*ease((u+.16)/.16),0,0]);
      if(u>=0){enter('toss');ghost.group.visible=false;c.t.group.visible=false;t.group.visible=true;}
    }
    if(mode==='toss'){
      const s=M(since,'toss');between(s.along,s.up,s.tip);t.set(s);
      const k=ease(since/.12),d=ease((since-.1)/.25);c.set([lerp(HOLD[0]+.05,.08,k)+.2*d,HOLD[1]+.05*k-.6*d,lerp(HOLD[2]+.1,-.7,k)+.2*d],[.5*k,0,0],[.45,-.6,0]);
      if(s.done){enter('open');between(1,0,0);kick=-.022;L.stir(...SPOT,1.2);layer.visible=false;}
    }
    if(mode==='open'){
      t.set(M(since,'open'));to=look(SPOT[0]-.1,25.42,SPOT[1]);const past=x=>since>=x&&since-dt<x;if(past(M.AT.feet)){L.stir(...SPOT,.75);kick=-.008;}if(past(M.AT.gun))L.puff(t,{many:2,alpha:.3});
      if(M(since,'open').done){enter('look');aim={from:0,to:2.0,t:0};}
    }
    if(mode==='look'){
      // It looks at you, blinks, and hears them.
      const n=M(since,'turn',{from:0,to:AT.you}),b=since-n.time-.12;t.set({...n,eye:1,lid:max(.08,1-abs(b-.07)/.06),pitch:.3*over(since,.1,.5)});
      if(b>.24)enter('fire');
    }
    if(mode==='fire'){
      const S=t.state;to=look(SPOT[0]-1.7,25.5,SPOT[1]+.25);
      if(!goal||goal.st==='dead'||goal.st==='off'){goal=list.filter(q=>q.st!=='dead'&&q.st!=='off').sort((a,b)=>hypot(a.pos[0]-SPOT[0],a.pos[2]-SPOT[1])-hypot(b.pos[0]-SPOT[0],b.pos[2]-SPOT[1]))[0];aim={from:S.yaw,t:0};}
      const m=goal&&middle(goal)||[30,25.4,-133];aim.t+=dt;
      const n=M(aim.t,'turn',{from:aim.from,to:wrap(yawTo(m)-WEST)}),q=M(shot,'shot'),busy=shot<M.SHOT,p=t.barrel.getWorldPosition(new V()),want=atan2(m[1]-p.y,hypot(m[0]-p.x,m[2]-p.z));
      t.set({...n,lid:.35,pitch:S.pitch+(want-S.pitch)*(1-exp(-dt*16)),fire:busy?q.fire:0,flash:busy?q.flash:0,rock:busy?q.rock:0,heat:S.heat,left:left/AT.shots});
      if(n.done&&shot>=AT.gap&&left){
        left--;shot=0;t.set({n:S.n+(S.n||AT.shots-1>left?1:0),heat:min(1,S.heat+.2),fire:1,flash:1});const a=t.muzzles[S.n%t.muzzles.length].getWorldPosition(new V()),b=new V(...m);tracer(a,b);L.eject(t);L.puff(t,{many:2});L.puff(t,{many:2,muzzle:true,speed:.8,size:.26,life:.5});kick=.007;
        const d=b.clone().sub(a).normalize();D.swarm.pack.kill(goal,[d.x*4,1.8,d.z*4]);game.fight.spark(b,'flesh',30);
      }
      if(!left&&shot>.34){enter('empty');aim={from:t.state.yaw};}
    }
    if(mode==='empty'){
      const s=M(since,'empty'),S=t.state;t.set({...s,yaw:M(since-.1,'turn',{from:aim.from,to:1.2}).yaw*(1-over(since,1,1.3)),pitch:S.pitch*exp(-dt*6),heat:max(0,S.heat-dt*.55),left:0});to=look(SPOT[0],25.38,SPOT[1]);
      puffs+=dt*16*s.smoke;while(puffs>1){puffs--;L.puff(t,{many:1,muzzle:random()<.6,size:.2,life:1.2,alpha:.3});}
      if(since>=M.AT.thud&&since-dt<M.AT.thud){L.stir(...SPOT,.7);kick=-.012;}
      if(s.done){enter('take');}
    }
    if(mode==='take'){
      const s=M(since,'take');between(s.along,s.up,0);t.set({...s,yaw:0});
      layer.visible=true;c.set([lerp(.25,HOLD[0],ease(since/M.TAKE)),HOLD[1]-.5+.5*ease(since/M.TAKE),-.62],[0,0,0]);
      if(s.done){enter('back');t.group.visible=false;c.t.group.visible=true;}
    }
    if(mode==='back'){hold(.12*exp(-since*9)*cos(since*16));to=look(FROM[0],25.4,FROM[1]);if(since>.45){ghost.group.visible=true;ghost.group.position.set(FROM[0],floor(...FROM),FROM[1]);ghost.ghost(BAD);}out=since;}
    L.glow(t);if(mode==='hand'||mode==='toss'||mode==='take'||mode==='back')L.light(0,0,-500,0,0,0,0,.001);view(dt);
    return out<.95;
  }
  return {start,step,get T(){return T;},get mode(){return mode;}};
})();

// ---------- the five steps ----------
L.story=(k,id='stove')=>{
  L.clean();layer.visible=true;L.drill(45);const run2=(n,dt=1/60)=>{for(let i=0;i<n;i++)fly(dt);};
  if(k===1){L.to([38.9,26.68,-131.9],[36.2,25.75,-132.2]);L.carry(id);for(const [x,z,q] of [[36.1,-132.3,GOOD],[35.8,-130.8,BAD]]){const g=turretArt.build(id,L.look,{ghost:q});g.group.position.set(x,floor(x,z),z);g.group.rotation.y=WEST+.3;L.scene.add(g.group);all.push(g);}}
  if(k===2){L.to([35.5,26.35,-131.75],[37,25.35,-133]);const t=L.put(id,...SPOT,{...M(.07,'open')},{turn:.2});L.stir(...SPOT,1.5);run2(5);L.stir(...SPOT,1);run2(3);}
  if(k===3){L.to([36.95,26.05,-130.75],[36.95,25.38,-133]);[[35.85,.17],[36.9,.31],[38.05,.86]].forEach(([x,s])=>{const t=L.put(id,x,-133,M(s,'open'),{yaw:WEST+.95,turn:.3});if(s>.8)L.glow(t);});}
  if(k===4){L.to([35.9,26.1,-130.7],[35.75,25.55,-133]);const t=L.put(id,37,-133,{},{turn:.25});L.eject(t);run2(9);L.eject(t);L.puff(t,{many:4,alpha:.5});run2(11);t.set({...M(.05,'shot'),yaw:-.25,pitch:.0,flash:1,heat:.9,n:4});L.foes([[33.6,-133.1],[33.2,-131.6],[32.6,-134.2],[34.4,-133,-1,1.3]],[36,25.4,-133],.35);
    const a=t.muzzles[0].getWorldPosition(new V()),b=new V(...D.swarm.pack.middle(list[0]));tracer(a,b);game.fight.spark(b,'flesh',30);L.glow(t);}
  if(k===5){L.to([35.6,26.15,-131.9],[37,25.42,-133]);const t=L.put(id,...SPOT,{...M(.45,'empty'),eye:1,heat:.8,left:0},{turn:TURN[id]});for(let i=0;i<40;i++){L.puff(t,{many:1,muzzle:i%2>0,size:.17,life:1.4,alpha:.27,speed:.75});run2(1);}L.glow(t);}
};
L.tidy=()=>{line.visible=false;layer.visible=true;};
return free.length;})()
