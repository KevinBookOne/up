'use strict';
// THE NEST MOTHER's test room (?level=mother; foe-mother.js): the small walking leg (giant-leg.js, giant-room.js); on its right side her nest, across the way up, and she on it. Round the corner, on his front, hangs a bell. Nobody is hurt here, nothing runs out; she always goes home again.
// motherRoomLevel: the leg with that side bare, with him walking from the start, without its list of exercises and its spikes; motherRoomPlay: the bell and the one line that says what to do.
// SPOT: the middle of the nest: bearing, height; TURN: where her head lies; START: the ledge where one begins, below her and beside her: one sees all of her; END: the ledge over her; BELL: bearing, height, how far out of the rock it hangs (m). ?size=, turn=, sleep=, hears=, stays=: other numbers, to try them.
const motherRoom={SPOT:[88,20.4],TURN:160,START:{f:58,y:8.4,w:1.9,d:1.5},END:{f:92,y:31.2,w:2.3,d:1.4,h:1.6,cut:true},BELL:[8,15.6,2.0]};
function motherRoomLevel(o=motherRoom){
  const {deg}=giantLeg,R=motherRules,q=new URLSearchParams(typeof location!=='undefined'?location.search:''),own=R.clean({turn:o.TURN,...Object.fromEntries(Object.keys(R.NUMBERS).filter(k=>q.has(k)).map(k=>[k,+q.get(k)]))});
  const level=giantLevel({shape({LIPS,TREES,SPIKES}){for(const l of [LIPS,TREES])for(let i=l.length;i--;)if(l[i].f>6&&l[i].f<146)l.splice(i,1);LIPS.push({...o.START},{...o.END});SPIKES.length=0;}});
  const first=level.stand(o.START.f*deg,o.START.y).at(.45),[f,v]=o.SPOT,a=f*deg,w0=level.wallAt(f,v);{const x=w0.x+1-first.x,y=v-2.5-first.y-1.68,z=w0.z-first.z;first.yaw=Math.atan2(-x,-z);first.pitch=Math.atan2(y,Math.hypot(x,z))-.10;}
  level.LEDGES[level.SPOTS.ring]=first;
  // (Her nest is bare, and where she walks nothing tall grows.)
  const n0=[Math.sin(a),-Math.cos(a)],bare=(x,y,z)=>Math.hypot((x-w0.x)*n0[1]-(z-w0.z)*n0[0],y-v)<5.2+.8*Math.sin(y*3.1+z*2.3);
  Object.assign(level,{name:'mother',title:'NEST MOTHER',goal:'Up past her',note:'Test room: she is as big as a house and lies across your way. Nothing hurts her. A bell draws her off for a while; a shot brings her to you. Or creep up close beside her while she sleeps: slowly, without touching her.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,bareAt:bare,
    demo:(scene,p,fight)=>motherRoomPlay(giantRoom(scene,p,fight,level),p,level,scene,fight)});
  {const [bf,by,out]=o.BELL,w=level.wallAt(bf,by),k=Math.hypot(w.n[0],w.n[2]);level.bell={wall:[w.x,w.y,w.z],n:[w.n[0]/k,0,w.n[2]/k],out};}
  return nestMother(level,[{u:f,v,...own}],{taught:1e9,wall:{F:level.rock,at:(u,v)=>{const w=level.wallAt(u,v);return [w.x,w.y,w.z];},out:u=>[Math.sin(u*deg),0,-Math.cos(u*deg)]}});
}
// ---------- the bell ----------
// A plain old bell on an iron arm: only what is needed to draw her off. A bullet rings it: it swings and sounds; struck with the pick it is you who is loud.
// LONG: from the arm down to its middle (m), RIM: so wide it is hit, STAYS: so long she stays at it (s), A, FALLS, W: how far, how long, how fast it swings, K: how large it is.
const motherBell=(()=>{
  const K=1.45,LONG=1.40,RIM=.86,STAYS=12,A=.40,FALLS=3.2,W=2.4,RATE=24000;
  // The tones of a cast bell, each a little split, so that it breathes; the stroke itself short and hard.
  let voice=null;function sound(){
    if(voice)return voice;const n=Math.round(6.5*RATE),o=new Float32Array(n),f0=233;let q=7;const rnd=()=>((q=Math.imul(48271,q)>>>0&0x7fffffff)/0x7fffffff);
    for(const [r,v,d] of [[.5,.46,3.6],[1,.50,2.4],[1.19,.46,2.0],[1.5,.17,1.2],[2,.60,1.5],[2.51,.20,.75],[2.67,.18,.65],[3.01,.25,.60],[4.17,.16,.34],[5.43,.11,.21],[6.8,.08,.13]])for(const side of [0,1]){const w=2*Math.PI*f0*r*(1+(side?.0011:-.0009))/RATE,a=v*(side?.45:.6),ph=rnd()*6.28;for(let i=0;i<n;i++){const t=i/RATE,k=Math.exp(-t/d);if(k<.0008)break;o[i]+=a*k*Math.sin(w*i+ph)*Math.min(1,t/.0012);}}
    let low=0;for(let i=0;i<.05*RATE;i++){const x=rnd()*2-1;low+=(x-low)*.5;o[i]+=1.1*low*Math.exp(-i/RATE/.007);}
    let top=0;for(const v of o)top=Math.max(top,Math.abs(v));for(let i=0;i<n;i++)o[i]*=.30/top*Math.min(1,(n-i)/(.4*RATE));return voice=o;}
  const FRAG=()=>`precision highp sampler3D;${motherStuff.LEG}varying vec3 vN,vP;varying float vK;uniform float time,rung;${motherStuff.TOOLS}
    void main(){vec3 n=normalize(vN),to=normalize(cameraPosition-vW);if(dot(n,to)<0.)n=-n;vec4 a=G(vP,.30),b=G(vP*vec3(1.,.28,1.),.09),d=G(vP,.035);vec3 c;float gloss,open=1.;
      if(vK<.5){float rain=smoothstep(.46,.66,b.a*.6+a.a*.45)*smoothstep(.02,.20,vP.y),lip=1.-smoothstep(.02,.13,abs(vP.y-.035)+.05*a.a);c=mix(vec3(.215,.122,.054),vec3(.36,.215,.092),a.a);c=mix(c,vec3(.140,.235,.190)*(.7+.6*d.a),rain*.85);c=mix(c,vec3(.60,.39,.17),lip*(.55+.45*d.a));gloss=mix(.65,.10,rain)*(.65+.5*d.a);n=normalize(n+.10*d.xyz+.06*a.xyz);}
      else{float rust=smoothstep(.35,.70,a.a*.6+d.a*.5);c=mix(vec3(.070,.066,.064),vec3(.20,.095,.045),rust);gloss=mix(.40,.05,rust);n=normalize(n+.22*d.xyz);}
      if(vK>1.5){c*=.35;gloss=0.;open=.35;}
      vec3 r=reflect(-to,n);float f=.04+.96*pow(1.-max(0.,dot(n,to)),5.);vec3 l=c*light(n,open,1.);l+=gloss*(vK<.5?vec3(1.,.72,.38):vec3(.9))*(SUNC*pow(max(0.,dot(r,sun)),46.)*1.5+mix(vec3(.16,.13,.09),SKYC*1.6,smoothstep(-.25,.45,r.y))*(.40+f));
      // (What one may shoot at has a warm shine.)
      if(vK<.5)l+=vec3(1.,.55,.18)*(pow(1.-max(0.,dot(n,to)),2.5)*(.16+.06*sin(time*1.6))+.35*rung*(1.-smoothstep(0.,.5,vP.y)));
      gl_FragColor=vec4(finish(l),1.);}`;
  function make(scene,level,p,say){
    const {wall:w,n,out}=level.bell,at=[w[0]+n[0]*out,w[1]+LONG,w[2]+n[2]*out],S={t:1e9,a:0,rung:0,n:0},mid=[0,0,0],U={time:{value:0},rung:{value:0},seen:{value:1},noiseMap:{value:motherStuff.noise()}},side=[n[2],0,-n[0]];
    let P=[],N=[],Q=[],I=[];const T=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z),V=l=>l.map(([x,y])=>new THREE.Vector2(x,y));
    const add=(g,k,m)=>{if(m)g.applyMatrix4(m);const o=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)Q.push(k);for(const i of g.index.array)I.push(o+i);},geo=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('kind',new THREE.Float32BufferAttribute(Q,1));g.setIndex(I);P=[];N=[];Q=[];I=[];return g;};
    // (y 0: its lip.) Outside with its mouldings, over the lip; inside; the clapper; the ring it hangs by.
    add(new THREE.LatheGeometry(V([[.470,-.004],[.500,.004],[.506,.030],[.488,.075],[.470,.092],[.474,.104],[.462,.116],[.425,.190],[.392,.280],[.368,.380],[.352,.480],[.343,.560],[.352,.572],[.350,.590],[.339,.600],[.347,.612],[.340,.630],[.322,.690],[.285,.745],[.215,.782],[.120,.800],[0,.806]]),44),0);add(new THREE.LatheGeometry(V([[.470,-.004],[.440,.040],[.395,.170],[.345,.350],[.318,.540],[.285,.680],[.190,.745],[0,.755]]),36),2);
    for(const a of [0,1])add(new THREE.TorusGeometry(.085,.026,8,20),0,T(0,.86,0,0,a*Math.PI/2));add(new THREE.CylinderGeometry(.016,.020,.66,8),1,T(0,.41,0));add(new THREE.SphereGeometry(.070,14,10),1,T(0,.055,0));const bell=geo();
    // The arm, z out of the rock, y 0 where the bell hangs: a plate, a bar, a strut, a hook.
    const bar=(a,b,h)=>{const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d);add(new THREE.BoxGeometry(h,h,l),1,T(0,(a[1]+b[1])/2,(a[0]+b[0])/2,-Math.atan2(d[1],d[0])));};
    add(new THREE.BoxGeometry(.60,1.6,.12),1,T(0,-.45,.02-out));for(const [x,y] of [[-.2,.2],[.2,.2],[-.2,-1.1],[.2,-1.1]])add(new THREE.SphereGeometry(.06,8,6),1,T(x,y,.08-out));bar([-out-.7,.13],[.22,.13],.13);bar([-out,-1.05],[-.52,.09],.10);add(new THREE.TorusGeometry(.09,.028,8,16),1,T(0,.01,0,0,Math.PI/2));
    const mat=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:'attribute float kind;varying vec3 vF,vW,vN,vP;varying float vK;void main(){vK=kind;vP=position;vec4 f=modelMatrix*vec4(position,1.);vF=vW=f.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:FRAG()}),arm=new THREE.Mesh(geo(),mat),o=new THREE.Mesh(bell,mat),hang=new THREE.Group();
    arm.position.set(...at);hang.position.set(at[0],at[1]-.06,at[2]);arm.rotation.y=hang.rotation.y=Math.atan2(n[0],n[2]);o.position.y=-.895*K;o.scale.setScalar(K);hang.add(o);scene.add(arm,hang);o.name='bell';
    function update(dt){U.time.value+=dt;S.t+=dt;S.rung=Math.exp(-S.t/.5);U.rung.value=S.rung;S.a=S.t<20?A*Math.exp(-S.t/FALLS)*Math.sin(W*S.t)*Math.min(1,S.t*8):0;hang.rotation.z=S.a+.012*Math.sin(U.time.value*.9);const a=hang.rotation.z,l=LONG-.62;mid[0]=at[0]+side[0]*Math.sin(a)*l;mid[1]=at[1]-Math.cos(a)*l;mid[2]=at[2]+side[2]*Math.sin(a)*l;}
    update(0);
    function ring(you){S.t=0;S.n++;const d=Math.hypot(mid[0]-p.x,mid[1]-p.y-1.6,mid[2]-p.z),x=mid[0]-p.x,z=mid[2]-p.z,l=Math.hypot(x,z)||1;if(say)say('part',sound(),{v:1/(1+(d/26)**2),pan:(x*Math.cos(p.yaw)-z*Math.sin(p.yaw))/l,rate:RATE});
      if(typeof giantNoise!=='undefined'){if(you)giantNoise.yours(p,giantNoise.LOUD.bell,'bell');else giantNoise.make(mid,giantNoise.LOUD.bell,'bell',STAYS);}}
    return {at:mid,swing:S,update,ring,
      rayHit(a,d){const q=[mid[0]-a[0],mid[1]-a[1],mid[2]-a[2]],b=q[0]*d[0]+q[1]*d[1]+q[2]*d[2],h=q[0]*q[0]+q[1]*q[1]+q[2]*q[2]-b*b;if(b<0||h>RIM*RIM)return null;const t=b-Math.sqrt(RIM*RIM-h);return {dist:Math.max(0,t),foe:'bell',shut:true,bell:true,at:[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t]};}};
  }
  return Object.assign(make,{STAYS,sound,RATE});
})();
function motherRoomPlay(room,p,level,scene,fight){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  const bell=scene?motherBell(scene,level,p,(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);}):null;
  if(bell){const other=level.foes;level.foes={...other,rayHit(a,d){const b=other?other.rayHit(a,d):null,h=bell.rayHit(Array.isArray(a)?a:[a.x,a.y,a.z],Array.isArray(d)?d:[d.x,d.y,d.z]);return h&&(!b||h.dist<b.dist)?h:b;},
    shoot(h,how){if(!h.bell)return other.shoot(h,how);bell.ring(how==='pick');if(fight.spark)fight.spark(new THREE.Vector3(...h.at),'rock',14);return false;}};}
  let line='';for(const q of room.course.LIST[level.course].parts)if(q.warn)q.warn='When he moves, hold on';// (There are no spikes here.)
  const LINES={sleeps:'Shoot the bell: it draws her off. Any other shot brings her to you',wakes:'She has heard it',rises:'She has heard it',feels:'She feels the bell. Climb past her nest now',homes:'She goes home to her nest',settles:'She lies down again'};
  return Object.assign(Object.create(room),{bell,
    // (E and Q would go to another exercise; P: its climber does not know her.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}return code==='KeyQ'||code==='KeyP'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){
      room.update(dt);if(bell)bell.update(dt);const H=game.demo&&game.demo.mothers,c=H&&H.all[0]&&H.all[0].w.c;if(!c)return;const q=room.course.M.tell();
      line=q?room.course.line:LINES[c.st]||'';if(c.st==='sleeps'&&p.y>motherRoom.SPOT[1]+5)line='Past her';
      if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={motherRoom,motherBell};
