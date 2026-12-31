'use strict';
// THE MOTH's test room (?level=moth; foe-moth.js): the small walking leg (giant-leg.js, giant-room.js), and on its sunny side one old moth, wings shut like bark. Nobody is hurt here, nothing runs out; when it is dead, a new one comes from far out.
// mothRoomLevel: the leg with it, with him walking from the start, without his list of exercises and his spikes; mothRoomPlay: the one line that says what to do.
// SEAT: where it rests: bearing, height; TURN: how it lies; START: the bearing where one begins, on the ring at his foot: one sees it from there. AGAIN: s until a new one comes.
// BELL: bearing and height of a bell, and how far out of the rock it hangs (m): the plainest stand-in, until the war bells are in the game (war-bell.js): it goes to bells. ?turn=, size=, hears=, runs=, roams=: other numbers, to try them.
const mothRoom={SEAT:[100,7.5],TURN:-14,START:80,AGAIN:7,BELL:[52,9.5,1.7]};
function mothRoomLevel(){
  const level=giantLevel(),{deg}=giantLeg,M=mothRoom,first=level.stand(M.START*deg,0,6,11.4).at(.8),q=new URLSearchParams(typeof location!=='undefined'?location.search:''),own=Object.fromEntries(['turn','size','hears','runs','roams'].filter(k=>q.has(k)).map(k=>[k,+q.get(k)]));if(own.turn===undefined)own.turn=M.TURN;
  {const w=level.wallAt(...M.SEAT),x=w.x-first.x,y=w.y-first.y-1.68,z=w.z-first.z;first.yaw=Math.atan2(-x,-z);first.pitch=Math.atan2(y,Math.hypot(x,z))-.16;}/* (it is in the upper half of the picture, over the line of words) */level.LEDGES[level.SPOTS.ring]=first;
  Object.assign(level,{name:'moth',title:'THE MOTH',goal:'It hears you, and it comes',note:'Test room: an old moth, a dead soldier\'s helmet on its head, sleeps on the walking giant. There nothing harms it. Your shots and your picks wake it, and it comes to you: each hit throws it back. Two hits take a wing off: then it climbs. Four in its body kill it.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,
    demo:(scene,p,fight)=>mothRoomPlay(giantRoom(scene,p,fight,level),p,level,scene,fight)});
  {const [b,v,out]=M.BELL,w=level.wallAt(b,v),k=Math.hypot(w.n[0],w.n[2]);level.bell={wall:[w.x,w.y,w.z],n:[w.n[0]/k,0,w.n[2]/k],out};}
  {const w=level.wallAt(...M.SEAT),k=Math.hypot(w.n[0],w.n[2]);level.moth={at:[w.x,w.y,w.z],out:[w.n[0]/k,0,w.n[2]/k],turn:own.turn};}// (for the tests)
  // u: bearing, v: height.
  return moth(level,[{u:M.SEAT[0],v:M.SEAT[1],...own}],{again:M.AGAIN,taught:1e9,
    place:(q,u,v)=>{const w=level.wallAt(u,v);return [w.x,w.y,w.z];},out:(q,u,v)=>{const {n}=level.wallAt(u,v),l=Math.hypot(n[0],n[2]);return [n[0]/l,0,n[2]/l];}});
}
// A small bronze bell on an iron arm. A bullet rings it: whoever goes to bells goes there (noise.js).
function mothBell(scene,level,p){
  const {wall:w,n,out}=level.bell,at=[w[0]+n[0]*out,w[1],w[2]+n[2]*out],mid=[at[0],at[1]-.45,at[2]],V=l=>l.map(([x,y])=>new THREE.Vector2(x,y)),R=.42,RATE=24000;let t=99,x=null;
  const stuff=(c,shine)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{seen:{value:1}},vertexShader:'varying vec3 vF,vW,vN,vP;void main(){vP=position;vec4 f=modelMatrix*vec4(position,1.);vF=vW=f.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:`${mothGlsl.LEG}varying vec3 vN,vP;void main(){vec3 n=normalize(vN),to=normalize(cameraPosition-vW);if(dot(n,to)<0.)n=-n;float k=.75+.25*sin(vP.y*31.+3.*sin(vP.x*17.+vP.z*13.));vec3 c=vec3(${c})*k,r=reflect(-to,n);gl_FragColor=vec4(finish(c*light(n,1.,1.)+${shine}*(c*2.+.05)*(SUNC*pow(max(0.,dot(r,sun)),40.)+SKYC*smoothstep(-.2,.6,r.y))),1.);}`});
  const bell=new THREE.Mesh(new THREE.LatheGeometry(V([[.36,0],[.40,.01],[.385,.07],[.32,.18],[.28,.36],[.27,.50],[.22,.60],[.10,.65],[0,.66]]),36),stuff('.30,.18,.075','.7')),hang=new THREE.Group(),arm=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,out+.5),stuff('.09,.075,.065','.15'));bell.position.y=-.72;hang.add(bell);hang.position.set(...at);arm.position.set(at[0]-n[0]*(out-.3)/2,at[1]+.03,at[2]-n[2]*(out-.3)/2);arm.rotation.y=hang.rotation.y=Math.atan2(n[0],n[2]);scene.add(hang,arm);
  const sound=()=>{if(x)return x;x=new Float32Array(5*RATE);for(const [r,v,d] of [[.5,.42,2.8],[1,.5,2],[1.19,.46,1.6],[1.5,.17,1],[2,.62,1.3],[2.67,.18,.6],[3.01,.27,.55],[4.17,.17,.3]])for(let i=0,w=2*Math.PI*318*r/RATE;i<x.length;i++)x[i]+=.13*v*Math.exp(-i/RATE/d)*Math.sin(w*i)*Math.min(1,i/30)*Math.min(1,(x.length-i)/6000);return x;};
  return {at:mid,update(dt){t+=dt;hang.rotation.z=t<16?.40*Math.exp(-t/2.4)*Math.sin(3*t)*Math.min(1,t*8):0;},
    ring(you){t=0;const l=Math.hypot(mid[0]-p.x,mid[1]-p.y-1.6,mid[2]-p.z);if(typeof audio!=='undefined'&&audio.part)audio.part(sound(),{v:1/(1+(l/24)**2),rate:RATE});if(typeof giantNoise!=='undefined'){if(you)giantNoise.yours(p,giantNoise.LOUD.bell,'bell');else giantNoise.make(mid,giantNoise.LOUD.bell,'bell',7);}},
    rayHit(a,d){const q=[mid[0]-a[0],mid[1]-a[1],mid[2]-a[2]],b=q[0]*d[0]+q[1]*d[1]+q[2]*d[2],h=q[0]*q[0]+q[1]*q[1]+q[2]*q[2]-b*b;if(b<0||h>R*R)return null;const s=Math.max(0,b-Math.sqrt(R*R-h));return {dist:s,foe:'bell',shut:true,bell:true,at:[a[0]+d[0]*s,a[1]+d[1]*s,a[2]+d[2]*s]};}};
}
function mothRoomPlay(room,p,level,scene,fight){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  const bell=mothBell(scene,level,p),other=level.foes;
  level.foes={rayHit(a,d){const b=other?other.rayHit(a,d):null,h=bell.rayHit(a,d);return h&&(!b||h.dist<b.dist)?h:b;},shoot(h,how){if(!h.bell)return other.shoot(h,how);bell.ring(how==='pick');if(fight.spark)fight.spark(new THREE.Vector3(...h.at),'rock',12);return false;}};
  let line='';
  return Object.assign(Object.create(room),{bell,
    // (E and Q would go to another exercise.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}/* (all anew: he walks again, not the first exercise) */return code==='KeyQ'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){
      room.update(dt);bell.update(dt);const B=game.demo&&game.demo.moths,H=B&&B.herds[0];if(!H)return;const q=room.course.M.tell(),c=H.list[0];
      line=q?room.course.line:c.dead?'Dead. Another one is on its way':c.st==='rests'?'It sleeps up there, wings like bark. A shot wakes it: <kbd>F</kbd>':c.lost?'':c.st==='lured'?'The bell draws it off':c.st==='homes'||c.st==='lands'?'It flies home':'Two hits on a wing: it is off. Four in the body: dead';
      if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={mothRoom};
