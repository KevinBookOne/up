'use strict';
// THE FILM AT THE BEGINNING (?level=journey: start.js): the giant walks by night, the camera goes once round all of him: from the grass at his foot past his hip and his core to his eye, then out until he stands there whole; at last it turns away from him, sinks into low mist, and comes out over the plain, on its way to two small lights in a black mountain (start-hole.js).
// filmRules: the camera's way (pure, Node-tested: start-film-tests.js). startFilm: it moves the camera and tells the hour (mist: how much of it start.js lays over the picture). startShed: the dust and the small stones his roar shakes off his head and shoulders.
// In his world all is told beside him: x to his left, y up, z the way he walks (m), as if he went on quite evenly (his body goes a little to and fro over that).
const filmRules=(()=>{
  const {sin,cos,atan2,hypot,min,max,exp,log,PI}=Math,D=PI/180,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*k*(10-15*k+6*k*k);};
  // BEGIN: the moment of his step (rules.js: walk.u) and the place in his land the film begins at: his left foot has just come down, the one before the camera; the land is flat there, few trees. (Elsewhere the camera might begin in a hill: start.js sets it.)
  // PACE: how fast he goes (m/s): a step of 3245 m in 14 s. STANDS: at first the camera stays where it is in the grass, and he walks by; from when to when (s) it comes to go with him.
  const BEGIN=.69,PACE=231.8,STANDS=[.4,2.8];
  // t (s); where round him (degrees; 0: before him, 90: at his left, 180: behind him); how far from his middle, how high (m); how high on him one looks; how wide the view is (degrees). FOOT: at first it looks not at his middle but at his left foot, so far beside and before that (m), until he is over it.
  const KEYS=[
    [0,     56, 4100,   9,  900, 60],
    [2.4,   60, 3900, 100, 2300, 62],
    [4.3,   84, 3300,1500, 4300, 60],
    [6,    139, 3600,4200, 5700, 58],
    [7.7,  195, 3300,6300, 6700, 56],
    [9.4,  251, 3500,7900, 8100, 54],
    [11,   304, 3150,8900, 8850, 52],
    [12.6, 353, 3900,8800, 9060, 50],
    [14.1, 376, 4300,8600, 9060, 50],
    [15.5, 388, 4600,8350, 9000, 50],
    [16.4, 393, 6700,7550, 7900, 50],
    [17.3, 398,11000,6000, 5700, 50],
    [19.2, 405,15200,3300, 4700, 50],
    [20.6, 412,18700,1300, 4300, 52],
    [22.4, 420,22500, 280, 4000, 57]];
  const FOOT=[700,1250,4.2];
  // FACE: from when to when (s) it looks not at his middle but at his eye, so far beside and before that (m): half from the side, never into the beam. ROAR: here his voice begins (start-sound.js), strongest from half a second to two seconds later; EYE: the eye is plainest.
  const FACE=[352,440,11.2,12.9,15.5,17.2],ROAR=13.2,EYE=14.2;
  // HID: from when to when (s) the moon goes behind him, and comes out again: its glow, which knows of what is before it in sixteen steps only, goes and comes evenly meanwhile, or it would go out like a lamp.
  const HID=[14.2,14.76,17.4,18.4],glow=t=>1-ease(HID[0],HID[1],t)+ease(HID[2],HID[3],t);
  // What one sees of the roar, t s after its beginning (0..1): his eye burns brighter and sinks back; the view trembles (TREMBLE: rad) and is at rest again after 2 s.
  const TREMBLE=.0024,flare=t=>ease(0,.6,t)*(1-ease(1.7,3.4,t)),tremble=t=>t<=0||t>=2?[0,0]:(k=>[k*(.6*sin(t*47)+.4*sin(t*71+1)),k*(.6*sin(t*53+2)+.4*sin(t*83))])(TREMBLE*ease(0,.35,t)*(1-ease(.6,2,t)));
  // SEAM: here his world ends and the plain begins, in one picture, behind the mist (THICK: from when to when it comes and goes, s). LAST: s over the plain.
  const SEAM=KEYS[KEYS.length-1][0],LAST=2.2,LENGTH=SEAM+LAST,THICK=[SEAM-.62,SEAM-.03,SEAM+.03,SEAM+.66];
  // It turns away from him from TURNS on: at first ever faster (SOFT s), then evenly (AWAY: degrees a second, to the right): so slowly that he is seen, small and glowing, until the mist comes.
  const TURNS=19,SOFT=1.8,AWAY=18;
  // Through all of them without a corner (its speed has none either); at the beginning it stands still.
  const line=(T,Y)=>{const n=T.length,a=[],b=[],c=[],d=[],m=[];for(let i=0;i<n;i++){const h=T[i]-T[i-1],k=T[i+1]-T[i];if(!i){a[i]=c[i]=d[i]=0;b[i]=1;}else if(i===n-1){a[i]=1;b[i]=2;c[i]=0;d[i]=3*(Y[i]-Y[i-1])/h;}else{a[i]=1/h;c[i]=1/k;b[i]=2*(1/h+1/k);d[i]=3*((Y[i]-Y[i-1])/h/h+(Y[i+1]-Y[i])/k/k);}}
    for(let i=1;i<n;i++){const w=a[i]/b[i-1];b[i]-=w*c[i-1];d[i]-=w*d[i-1];}m[n-1]=d[n-1]/b[n-1];for(let i=n-2;i>=0;i--)m[i]=(d[i]-c[i]*m[i+1])/b[i];
    return t=>{t=cl(t,T[0],T[n-1]);let i=0;while(i<n-2&&t>T[i+1])i++;const h=T[i+1]-T[i],u=(t-T[i])/h,v=u*u,w=v*u;return Y[i]*(2*w-3*v+1)+h*m[i]*(w-2*v+u)+Y[i+1]*(3*v-2*w)+h*m[i+1]*(w-v);};};
  const T=KEYS.map(k=>k[0]),[AT,FAR,HIGH,TO,WIDE]=[1,2,3,4,5].map(i=>line(T,KEYS.map(k=>i===2||i===3?log(k[i]):k[i])));
  // How far it has fallen back behind him until t.
  const back=t=>{const [a,b]=STANDS,k=cl((t-a)/(b-a));return PACE*(min(t,a)+(b-a)*(k-k**3+k**4/2));};
  // His world: where the camera is and which way it looks t s after the beginning. yaw: 0: the way he walks, more: to his left; pitch: up. (All degrees and yaws without a jump.)
  function him(t,o={eye:[0,0,0]}){
    const a=AT(t)*D,r=exp(FAR(t)),e=o.eye,u=max(0,t-TURNS),k=ease(0,1,u/3.9);e[0]=sin(a)*r;e[1]=exp(HIGH(t));e[2]=cos(a)*r-back(t);
    const f=1-ease(.6,FOOT[2],t),g=ease(FACE[2],FACE[3],t)*(1-ease(FACE[4],FACE[5],t)),X=FOOT[0]*f+FACE[0]*g-e[0],Z=FOOT[1]*f-PACE*min(t,FOOT[2])*f+FACE[1]*g-e[2],y=atan2(X,Z);o.yaw=y+2*PI*Math.round((a-PI-y)/(2*PI))-AWAY*D*(u<SOFT?u*u/SOFT/2:u-SOFT/2);o.pitch=atan2(TO(t)-e[1],hypot(X,Z))*(1-k)+.07*k/* (his head stays in the picture as long as he does) */;o.fov=WIDE(t);return o;
  }
  // The plain: the last stretch, ever slower, straight to where start-hole.js goes on (to: {x, y, z, yaw, pitch, fov}: the camera's own; v: how fast it arrives there, m/s), the drill's two lamps (LAMPS) in the middle of the view all the way. FROM: how far before it and over it it begins, besides (m).
  const FROM=[95,16],LAMPS=[0,8.3,269],HERE={x:10.6,y:2.4,z:229,yaw:PI-.259,pitch:.142,fov:60,v:[-1.7,0,13]};
  function plain(t,to=HERE,o={}){const s=max(0,LENGTH-t),k=min(1,s/LAST),v=to.v||[0,0,0],l=hypot(v[0],v[2]),X=l>.1?v[0]/l:-sin(to.yaw),Z=l>.1?v[2]/l:-cos(to.yaw),d=FROM[0]*k**2.4;
    const see=(x,y,z)=>[atan2(x-LAMPS[0],z-LAMPS[2]),atan2(LAMPS[1]-y,hypot(x-LAMPS[0],z-LAMPS[2]))],e=see(to.x,to.y,to.z),turn=a=>a-2*PI*Math.round(a/(2*PI));
    o.x=to.x-v[0]*s-X*d;o.y=to.y-v[1]*s+FROM[1]*k*k*(1.6-.6*k);o.z=to.z-v[2]*s-Z*d;const a=see(o.x,o.y,o.z);o.yaw=to.yaw+turn(a[0]-e[0]);o.pitch=a[1]+(to.pitch-e[1])*(1-k*k);o.fov=to.fov+(WIDE(SEAM)-to.fov)*k*k;return o;}
  const mist=t=>{const [a,b,c,d]=THICK;return t<c?ease(a,b,t):1-ease(c,d,t);};
  return {BEGIN,ROAR,EYE,glow,flare,tremble,KEYS,LENGTH,SEAM,LAST,THICK,TURNS,PACE,STANDS,HERE,him,plain,mist,ease,line};
})();

// o: {world: scene.js's, camera: told in his plain's metres, the origin under him (after SEAM: in the plain's), night: night.js's or plain-night.js's, from: where start-hole.js goes on (it may also come later: S.from)}. -> step(dt): once a picture, after he has walked; place: 'him', 'plain'; mist, colour: what lies over the picture; end(): put away.
function startFilm({world,camera,night,from}){
  const R=filmRules,q={eye:[0,0,0]},p={},wide=camera.fov,S={LENGTH:R.LENGTH,from,t:0,done:false,place:'him',mist:0,colour:[.17,.205,.265]/* as on the screen: the air over the edge of the land there */,step,end};let spot=null;
  // Where it stands in the grass no tree is before its eyes: the nearest place with none within CLEAR m, whichever way he has come (they stand in his land: scene.js: grove; it repeats).
  const CLEAR=34,LOOK=260;
  // Only while the film goes on, and told right before each picture is drawn (night.js: live). His own shadow falls on him from the large map, 3 m a dot: the climbs stand off from it by a finer one's dots, and seen from here that gave him stripes like wood.
  // MIST: at first a little more of it between his foot and the grass: so one sees that it is a foot, and how large.
  // RED: the red air round his core. From farther off than this (m) night.js draws it on a sheet of its own, and that one shows its back: nothing was seen of it, and it came and went from one picture to the next. Turned over it is there from everywhere.
  // NEAR: the eye's nearest plane, farther off the higher it flies (.6 of its height, at most this, m): clouds, red air and beam read how far he is from the depth picture, by some 2000 steps only: with the climbs' 9 m there were but three from here to the sky, and each cut across him like a knife.
  const NEAR=400,puffs=world.over&&world.over.children.find(m=>m.material.uniforms&&m.material.uniforms.lens&&m.material.uniforms.lightA);
  const N=world.night,U=world.U,live=N&&N.live,air=U&&U.nearAir.value,DOT=3.03,MIST=.55,RED=304*1.6;
  const turn=on=>{const m=N.things.air;if(!m||m.scale.x===(on?-1:1))return;m.scale.x=on?-1:1;m.updateMatrix();m.updateMatrixWorld(true);};
  const shed=live&&typeof THREE!=='undefined'?startShed(world):null;
  if(live)N.live=(t,cam,h)=>{
    // (The very first picture, the one behind the start card, is made by day: full-room.js: dusk. Not this one.)
    if(N.k<1){N.set(1);if(puffs)puffs.material.uniforms.sunV.value.copy(world.SUN).transformDirection(cam.matrixWorldInverse);}
    // (His eye burns brighter while he roars: before its beam and its light are worked out from it.)
    const e=world.giant&&world.giant.head,a=e&&R.flare(S.t-R.ROAR);if(a>0)for(const u of [e.mesh.material.uniforms.eyeTo,e.glow.material.uniforms.aims])u.value[0].w*=1+1.1*a;if(shed)shed.view(S.t-R.ROAR);
    U.shadeDot.value=DOT;U.nearAir.value=air+MIST*(1-R.ease(1.5,5.5,S.t));const near=Math.max(cam.near,Math.min(NEAR,cam.position.y*.6));if(near>cam.near){cam.near=near;cam.updateProjectionMatrix();if(puffs)puffs.material.uniforms.lens.value.set(near,cam.far);}live(t,cam,h);if(N.things.glare)N.things.glare.material.uniforms.shine.value.multiplyScalar(R.glow(S.t));const c=N.uniforms.coreW.value;turn(Math.hypot(c.x-cam.position.x,c.y-cam.position.y,c.z-cam.position.z)>=RED*N.uniforms.coreBeat.value.w);};
  function open(z0){
    spot=[0,0];let a=null;world.scene.traverse(m=>{const s=m.geometry&&m.geometry.attributes.spot;if(s&&s.count>1e5)a=s.array;});if(!a)return;
    const [x,,z]=R.him(0,q).eye,W=9216,L=[],w=v=>v-W*Math.round(v/W);for(let i=0;i<a.length;i+=4){const u=w(a[i]-x),v=w(a[i+1]-z-z0);if(Math.abs(u)<LOOK+CLEAR&&Math.abs(v)<LOOK+CLEAR)L.push(u,v);}
    let best=1e9;for(let u=-LOOK;u<=LOOK;u+=8)for(let v=-LOOK;v<=LOOK;v+=8){const d=u*u+v*v;if(d>=best)continue;let ok=true;for(let i=0;ok&&i<L.length;i+=2)ok=(L[i]-u)**2+(L[i+1]-v)**2>CLEAR*CLEAR;if(ok){best=d;spot=[u,v];}}
  }
  function step(dt){
    const t=S.t=Math.min(R.LENGTH,S.t+dt);S.mist=R.mist(t);S.done=t>=R.LENGTH;if(night)night.set(1);
    let y,x,f;if(t<R.SEAM){const w=world.start,even=world.walk.GO*w.t-w.s;if(!spot)open(w.s);R.him(t,q);const k=1-R.ease(1.6,5,t);camera.position.set(q.eye[0]+spot[0]*k,q.eye[1],q.eye[2]+even+spot[1]*k);const s=R.tremble(t-R.ROAR);y=q.yaw+Math.PI+s[0];x=q.pitch+s[1];f=q.fov;}
    else{S.place='plain';R.plain(t,S.from,p);camera.position.set(p.x,p.y,p.z);y=p.yaw;x=p.pitch;f=p.fov;}
    camera.rotation.set(x,y,0,'YXZ');if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix();}return S;
  }
  function end(){S.done=true;if(live&&N.live!==live){N.live=live;U.nearAir.value=air;turn(false);if(shed)shed.end();}S.mist=0;camera.fov=wide;camera.updateProjectionMatrix();}
  return S;
}
// What the roar shakes loose: MANY small stones and PUFFS of dust, from places on his head, his shoulders and his chest's top, as they stand at its beginning; they fall as heavy things fall, seen from kilometres away: slowly. All of it is worked out by the graphics card from one number (age: s since the roar began); before and after it nothing is drawn. They are in his world from the start, so that their shaders are ready with all others.
function startShed(world){
  const MANY=150,PUFFS=70,LONG=5.5,T=THREE,{giant,scene,shader}=world,age={value:-1},head=giant.head.mesh,W=giantWalk,chest=W.PARTS.indexOf('chest'),arms=['armL','armR'].map(n=>W.PARTS.indexOf(n));let seed=31;const rnd=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const quad=new T.BufferGeometry();quad.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));quad.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));quad.setIndex([0,1,2,0,2,3]);
  // spot: where from (beside him, m), how large; go: which way out, how fast (m/s), when (s).
  const make=(from,n,o)=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',from.attributes.position);g.setAttribute('normal',from.attributes.normal);if(from.index)g.setIndex(from.index);for(const k of ['spot','go'])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(n*4),4));g.instanceCount=n;const m=new T.Mesh(g,shader({...o,uniforms:{age}}));m.frustumCulled=false;scene.add(m);return m;};
  const HEAD='attribute vec4 spot,go;uniform float age;varying vec3 vW,vN;varying vec2 vU;varying float vA;';
  const stones=make(new T.IcosahedronGeometry(1,0),MANY,{vertexShader:HEAD+`void main(){float a=age-go.w,r=spot.w*step(0.,a)*(1.-smoothstep(3.6,4.8,a)),c=cos(a*2.+go.w*40.),s=sin(a*2.+go.w*40.);mat3 R=mat3(c,s*.6,s*.8,-s,c*.6,c*.8,0.,-.8,.6);vA=1.;vU=vec2(0.);vN=R*normal;
      vW=(modelMatrix*vec4(spot.xyz+go.xyz*a+vec3(0.,-12.*a*a,0.),1.)).xyz+R*position*vec3(1.,.7,1.2)*r;gl_Position=r>0.?projectionMatrix*viewMatrix*vec4(vW,1.):vec4(0.,0.,3.,1.);}`,
    fragmentShader:'varying vec3 vW,vN;void main(){gl_FragColor=vec4(show(air(vec3(.30,.26,.21)*giantLight(vW,normalize(vN),1.,1.),vW)),1.);}'});
  const dust=make(quad,PUFFS,{transparent:true,depthWrite:false,vertexShader:HEAD+`void main(){float a=age-go.w,g=1.-exp(-max(a,0.)*.9),r=spot.w*(.35+1.5*g);vA=smoothstep(0.,.35,a)*(1.-smoothstep(1.6,4.6,a))*.42;vU=position.xy;vN=vec3(go.w*91.,spot.w,0.);
      vW=(modelMatrix*vec4(spot.xyz+go.xyz*g*1.6+vec3(0.,-9.*a-3.*a*a,0.),1.)).xyz+(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*position.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*position.y)*r;gl_Position=vA>.002?projectionMatrix*viewMatrix*vec4(vW,1.):vec4(0.,0.,3.,1.);}`,
    fragmentShader:'varying vec3 vW,vN;varying vec2 vU;varying float vA;void main(){float r=dot(vU,vU);if(r>1.)discard;vec4 a=grain(vec3(vU*1.7,vN.x)),b=grain(vec3(vU*4.3,vN.x+5.));float k=vA*(1.-r)*smoothstep(.30,.68,a.a*.65+b.a*.35+.22*(1.-r));if(k<.003)discard;gl_FragColor=vec4(show(air(vec3(.46,.40,.33)*giantLight(vW,normalize(vec3(sun.x,.8,sun.z)+a.xyz*.6),1.,.7),vW)),k);}'});dust.renderOrder=8;
  // From where they come loose: any place of his rock there that looks up or aside.
  const m=new T.Matrix4(),p=new T.Vector3(),n=new T.Vector3();
  function loose(){
    const to=new T.Matrix4().copy(giant.group.matrixWorld).setPosition(0,0,0),H=head.geometry.attributes,B=giant.mesh.geometry.attributes,J=giant.uniforms.joints.value;
    const pick=()=>{for(let k=0;k<4000;k++){const up=rnd()<.6,A=up?H:B,i=Math.floor(rnd()*A.position.count),y=A.position.getY(i),j=up?0:Math.round(A.info.getX(i));if(A.normal.getY(i)<(up?-.2:.1)||(up?y<48:j===chest?y<140:!arms.includes(j)||y<8))continue;
        m.multiplyMatrices(to,up?head.material.uniforms.lay.value:J[j]);p.fromBufferAttribute(A.position,i).applyMatrix4(m);n.fromBufferAttribute(A.normal,i).transformDirection(m);return;}};
    for(const [q,c,few,many,fast] of [[stones,MANY,3.2,9,[8,34]],[dust,PUFFS,45,95,[14,46]]]){const S=q.geometry.attributes.spot,G=q.geometry.attributes.go;for(let i=0;i<c;i++){pick();const r=few+(many-few)*rnd()**2.4,v=rnd(...fast);S.setXYZW(i,p.x+n.x*r*.6,p.y+n.y*r*.6,p.z+n.z*r*.6,r);G.setXYZW(i,n.x*v+rnd(-6,6),Math.max(0,n.y)*v*.7+rnd(0,8),n.z*v+rnd(-6,6),rnd(0,1.5)**1.3);}S.needsUpdate=G.needsUpdate=true;}
  }
  let on=false;
  return {stones,dust,view(t){if(t>=0&&!on){on=true;loose();}age.value=t;const see=t<0?!on&&t<-9/* (at the very beginning, behind the start card: made ready) */:t<LONG;for(const q of [stones,dust]){q.visible=see;if(see){q.position.copy(giant.group.position);q.updateMatrix();q.updateMatrixWorld(true);}}},
    end(){for(const q of [stones,dust]){scene.remove(q);q.geometry.dispose();q.material.dispose();}}};
}
if(typeof module!=='undefined')module.exports={filmRules,startFilm};
