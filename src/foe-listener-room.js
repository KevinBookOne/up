'use strict';
// THE LISTENER's test room (?level=listener; foe-listener.js): the small walking leg (giant-leg.js, giant-room.js) with one hole in its sunny side, and it sleeps in there. Two places to rest beside it, a bulge and a tree: one climbs past it to either. Nobody is hurt here, nothing runs out, and it always goes home again.
// listenerRoomLevel: the leg with that hole, with him walking from the start, without its list of exercises and its spikes; listenerRoomPlay: the one line that says what to do.
// SPOT: the middle of the hole's mouth: bearing, height; TURN: its hole looks towards where one begins; LIES: how it lies in there; START: bearing and height of that place, four metres beside it and little lower: one sees all of it, head, paws and flank. ?size=, hears=, sleep=, turn=, roams=: other numbers, to try them.
// BELL: bearing and height of the bell, and how far out of the rock it hangs (m): over the wall, ten metres from its hole, seen from where one begins. (For now, until the bells of ?level=bells are ready: they bring their own.)
const listenerRoom={SPOT:[45,2.9],TURN:-10,LIES:-22,START:[29,0],BELL:[90,10,1.8]};
function listenerRoomLevel(o=listenerRoom){
  const {deg,radius}=giantLeg,R=listenerRules,q=new URLSearchParams(typeof location!=='undefined'?location.search:''),own=R.clean(Object.fromEntries(['size','hears','sleep','turn','lies','roams'].filter(k=>q.has(k)).map(k=>[k,+q.get(k)])));for(const [k,n] of [['turn','TURN'],['lies','LIES']])if(!q.has(k)&&o[n]!==undefined)own[k]=o[n];
  const [f,y0]=o.SPOT,a=f*deg,r=radius(a)+.12,C=[Math.sin(a)*r,y0,-Math.cos(a)*r],b=a+own.turn*deg,n=[Math.sin(b),0,-Math.cos(b)];
  const dig=R.carve([{at:C,out:n,size:own.size}]);
  const level=giantLevel({dig}),first=o.START[1]?{...level.LEDGES.reduce((a,q)=>{const d=q=>Math.hypot(q.x-Math.sin(o.START[0]*deg)*8.4,q.y-o.START[1],q.z+Math.cos(o.START[0]*deg)*8.4);return d(q)<d(a)?q:a;})}:level.stand(o.START[0]*deg,0,6,11.4).at(.8);
  {const x=C[0]-first.x,y=C[1]-first.y-1.68,z=C[2]-first.z;first.yaw=Math.atan2(-x,-z);first.pitch=Math.atan2(y,Math.hypot(x,z))-.12;}/* (it is in the upper half of the picture, over the line of words) */level.LEDGES[level.SPOTS.ring]=first;
  Object.assign(level,{name:'listener',title:'THE LISTENER',goal:'Climb past it, and do not wake it',note:'Test room: a blind creature sleeps in a hole of the walking giant. It hears. Climb slowly, and it sleeps on. It hears your shots and comes. A bell far away draws it off.',start:first,course:11/* his walk (giant-room.js) */,thornless:true,
    demo:(scene,p,fight)=>listenerRoomPlay(giantRoom(scene,p,fight,level),p,level,scene,fight)});
  level.den={at:C,out:n,lies:own.lies};// (for the tests)
  if(o.BELL){const w=level.wallAt(o.BELL[0],o.BELL[1]+listenerBell.LONG),k=Math.hypot(w.n[0],w.n[2]);level.bell={wall:[w.x,w.y,w.z],n:[w.n[0]/k,0,w.n[2]/k],out:o.BELL[2]};}
  return listener(level,[{u:f,v:y0,...own}],{taught:1e9,place:()=>C,out:()=>[Math.sin(a),0,-Math.cos(a)]});
}
// ---------- the bell ----------
// A small old bronze bell on an iron arm. A bullet rings it: it swings, sounds long, and draws off who hears it (noise.js). Struck with the pick it is you who is loud.
// listenerBell(scene, level, p, say) -> {rayHit, shoot, update, at, swing}. LONG: from the arm down to the middle of the bell (m), R: so wide it is hit, STAYS: so long they stay at it (s), A, FALLS, W: how far, how long, how fast it swings.
const listenerBell=(()=>{
  const LONG=.98,R=.56,STAYS=6,A=.42,FALLS=2.6,W=2.9,RATE=24000;
  // Its voice: the tones of a cast bell (its hum, its prime, the minor third, the fifth, the octave, what lies over it), each a little split, so that it breathes; the stroke itself is short and hard.
  let voice=null;function sound(){
    if(voice)return voice;const n=Math.round(6.5*RATE),o=new Float32Array(n),f0=311;let q=7;const rnd=()=>((q=Math.imul(48271,q)>>>0&0x7fffffff)/0x7fffffff);
    for(const [r,v,d] of [[.5,.42,3.4],[1,.50,2.3],[1.19,.46,1.9],[1.5,.17,1.2],[2,.62,1.5],[2.51,.20,.75],[2.67,.18,.65],[3.01,.27,.60],[4.17,.17,.34],[5.43,.12,.21],[6.8,.09,.13],[8.2,.06,.08]])for(const side of [0,1]){const w=2*Math.PI*f0*r*(1+(side?.0011:-.0009))/RATE,a=v*(side?.45:.6),ph=rnd()*6.28;for(let i=0;i<n;i++){const t=i/RATE,k=Math.exp(-t/d);if(k<.0008)break;o[i]+=a*k*Math.sin(w*i+ph)*Math.min(1,t/.0012);}}
    let low=0;for(let i=0;i<.05*RATE;i++){const x=rnd()*2-1;low+=(x-low)*.55;o[i]+=1.1*low*Math.exp(-i/RATE/.007);}
    let top=0;for(const v of o)top=Math.max(top,Math.abs(v));for(let i=0;i<n;i++)o[i]*=.30/top*Math.min(1,(n-i)/(.4*RATE));return voice=o;}
  const FRAG=()=>`${listenerStuff.LEG}varying vec3 vN,vP;varying float vK;uniform float time,rung;
    float H(vec3 p){p=fract(p*.3183+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float V(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){vec3 n=normalize(vN),to=normalize(cameraPosition-vW);if(dot(n,to)<0.)n=-n;float a=V(vP*7.),b=V(vP*vec3(23.,6.,23.)),d=V(vP*61.);vec3 c;float gloss,open=1.;
      if(vK<.5){// bronze: brown and dark where nobody touches it, green where the rain runs down, bright at its lip
        float rain=smoothstep(.48,.80,b*.6+a*.5)*smoothstep(.02,.20,vP.y),lip=1.-smoothstep(.02,.13,abs(vP.y-.035)+.05*a);c=mix(vec3(.235,.135,.060),vec3(.40,.245,.105),a);c=mix(c,vec3(.150,.255,.205)*(.7+.6*d),rain*.85);c=mix(c,vec3(.66,.44,.19),lip*(.55+.45*d));gloss=mix(.75,.12,rain)*(.65+.5*d);n=normalize(n+.10*(vec3(d,V(vP*61.+9.),V(vP*61.+19.))-.5));}
      else{float rust=smoothstep(.35,.75,a*.6+d*.5);c=mix(vec3(.070,.066,.064),vec3(.20,.095,.045),rust);gloss=mix(.40,.05,rust);n=normalize(n+.22*(vec3(d,V(vP*61.+9.),V(vP*61.+19.))-.5));}
      if(vK>1.5){c*=.35;gloss=0.;open=.35;}/* (inside the bell) */
      vec3 r=reflect(-to,n);float f=.04+.96*pow(1.-max(0.,dot(n,to)),5.);vec3 l=c*light(n,open,1.);l+=gloss*(vK<.5?vec3(1.,.72,.38):vec3(.9))*(SUNC*pow(max(0.,dot(r,sun)),46.)*1.5+mix(vec3(.16,.13,.09),SKYC*1.6,smoothstep(-.25,.45,r.y))*(.40+f));
      // (What one may shoot at has a warm shine.)
      if(vK<.5)l+=vec3(1.,.55,.18)*(pow(1.-max(0.,dot(n,to)),2.5)*(.16+.06*sin(time*1.6))+.35*rung*(1.-smoothstep(0.,.5,vP.y)));
      gl_FragColor=vec4(finish(l),1.);}`;
  function build(){
    const P=[],N=[],K=[],I=[],add=(g,k,m)=>{if(m)g.applyMatrix4(m);const q=g.index?g:g,o=P.length/3,a=g.attributes.position.array,b=g.attributes.normal.array;P.push(...a);N.push(...b);for(let i=0;i<a.length/3;i++)K.push(k);if(g.index)for(const i of g.index.array)I.push(o+i);else for(let i=0;i<a.length/3;i++)I.push(o+i);return q;};
    const T=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z),V=l=>l.map(([x,y])=>new THREE.Vector2(x,y));
    // (y 0: its lip.) Outside with its mouldings, over the lip; inside.
    const out=[[.470,-.004],[.500,.004],[.506,.030],[.488,.075],[.470,.092],[.474,.104],[.462,.116],[.425,.190],[.392,.280],[.368,.380],[.352,.480],[.343,.560],[.352,.572],[.350,.590],[.339,.600],[.347,.612],[.340,.630],[.322,.690],[.285,.745],[.215,.782],[.120,.800],[0,.806]],into=[[.470,-.004],[.440,.040],[.395,.170],[.345,.350],[.318,.540],[.285,.680],[.190,.745],[0,.755]];
    add(new THREE.LatheGeometry(V(out),44),0);add(new THREE.LatheGeometry(V(into),36),2);
    for(const a of [0,1])add(new THREE.TorusGeometry(.085,.026,8,20),0,T(0,.86,0,0,a*Math.PI/2));add(new THREE.CylinderGeometry(.05,.07,.05,12),0,T(0,.815,0));
    // Its clapper; the ring it hangs by.
    add(new THREE.CylinderGeometry(.016,.020,.66,8),1,T(0,.41,0));add(new THREE.SphereGeometry(.070,14,10),1,T(0,.055,0));add(new THREE.CylinderGeometry(.022,.028,.09,8),1,T(0,-.035,0));
    const bell=geo();
    function geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('kind',new THREE.Float32BufferAttribute(K,1));g.setIndex(I.slice());P.length=N.length=K.length=I.length=0;return g;}
    return {bell,add,geo,T};}
  function make(scene,level,p,say){
    const {wall:w,n,out}=level.bell,at=[w[0]+n[0]*out,w[1],w[2]+n[2]*out],S={t:1e9,a:0,rung:0,n:0},mid=[0,0,0],U={time:{value:0},rung:{value:0},seen:{value:1}},side=[n[2],0,-n[0]];
    const {bell,add,geo,T}=build(),mat=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:'attribute float kind;varying vec3 vF,vW,vN,vP;varying float vK;void main(){vK=kind;vP=position;vec4 f=modelMatrix*vec4(position,1.);vF=vW=f.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:FRAG()});
    // The arm, z out of the rock, y 0 where the bell hangs: a plate, a bar, a strut under it, a curl at its end, a hook.
    const bar=(a,b,h)=>{const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d);add(new THREE.BoxGeometry(h,h,l),1,T(0,(a[1]+b[1])/2,(a[0]+b[0])/2,-Math.atan2(d[1],d[0])));};
    add(new THREE.BoxGeometry(.46,1.25,.09),1,T(0,-.38,.02-out));for(const [x,y] of [[-.15,.14],[.15,.14],[-.15,-.90],[.15,-.90]])add(new THREE.SphereGeometry(.045,8,6),1,T(x,y,.07-out));
    bar([-out-.45,.10],[.16,.10],.095);bar([-out,-.80],[-.42,.07],.075);add(new THREE.TorusGeometry(.115,.032,8,16,4.4),1,T(0,.215,.17,0,Math.PI/2,-1.5));add(new THREE.TorusGeometry(.070,.021,8,16),1,T(0,.01,0,0,Math.PI/2));
    const arm=new THREE.Mesh(geo(),mat),o=new THREE.Mesh(bell,mat),hang=new THREE.Group();arm.position.set(...at);hang.position.set(at[0],at[1]-.05,at[2]);arm.rotation.y=hang.rotation.y=Math.atan2(n[0],n[2]);o.position.y=-.895;hang.add(o);scene.add(arm,hang);arm.name='listener bell arm';o.name='listener bell';
    function update(dt){U.time.value+=dt;S.t+=dt;S.rung=Math.exp(-S.t/.5);U.rung.value=S.rung;S.a=S.t<20?A*Math.exp(-S.t/FALLS)*Math.sin(W*S.t)*Math.min(1,S.t*8):0;hang.rotation.z=S.a+.012*Math.sin(U.time.value*.9);const a=hang.rotation.z,l=LONG-.45;mid[0]=at[0]+side[0]*Math.sin(a)*l;mid[1]=at[1]-Math.cos(a)*l;mid[2]=at[2]+side[2]*Math.sin(a)*l;}
    update(0);
    function ring(you){S.t=0;S.n++;const d=Math.hypot(mid[0]-p.x,mid[1]-p.y-1.6,mid[2]-p.z),x=mid[0]-p.x,z=mid[2]-p.z,l=Math.hypot(x,z)||1;if(say)say('part',sound(),{v:1/(1+(d/26)**2),pan:(x*Math.cos(p.yaw)-z*Math.sin(p.yaw))/l,rate:RATE});
      if(typeof giantNoise!=='undefined'){if(you)giantNoise.yours(p,giantNoise.LOUD.bell,'bell');else giantNoise.make(mid,giantNoise.LOUD.bell,'bell',STAYS);}}
    return {at:mid,swing:S,update,ring,
      rayHit(a,d){const q=[mid[0]-a[0],mid[1]-a[1],mid[2]-a[2]],b=q[0]*d[0]+q[1]*d[1]+q[2]*d[2],h=q[0]*q[0]+q[1]*q[1]+q[2]*q[2]-b*b;if(b<0||h>R*R)return null;const t=b-Math.sqrt(R*R-h);return {dist:Math.max(0,t),foe:'bell',shut:true,bell:true,at:[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t]};}};
  }
  return Object.assign(make,{LONG,R,STAYS,sound,RATE});
})();
function listenerRoomPlay(room,p,level,scene,fight){
  const css=document.createElement('style');css.textContent='#giantList{display:none}';document.head.appendChild(css);
  const nav=document.querySelector('nav.climb');if(nav)nav.innerHTML=nav.innerHTML.replace(/<span><kbd>(E|Q|P)<.*?<\/span>/g,'');
  // The bell: before all others in the way of a bullet or a pick.
  const bell=level.bell&&scene?listenerBell(scene,level,p,(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);}):null;
  if(bell){const other=level.foes;level.foes={rayHit(a,d){const b=other?other.rayHit(a,d):null,h=bell.rayHit(Array.isArray(a)?a:[a.x,a.y,a.z],Array.isArray(d)?d:[d.x,d.y,d.z]);return h&&(!b||h.dist<b.dist)?h:b;},
    shoot(h,how){if(!h.bell)return other.shoot(h,how);bell.ring(how==='pick');if(fight.spark)fight.spark(new THREE.Vector3(...h.at),'rock',14);return false;}};}
  let line='';
  return Object.assign(Object.create(room),{bell,
    // (E and Q would go to another exercise.)
    key(code){if(code==='Minus'){const r=room.key(code);room.course.to(level.course);return r;}/* (all anew: he walks again, not the first exercise) */return code==='KeyQ'||code==='KeyE'&&!(room.sticks&&room.sticks.state.sticks.length)?'eat':room.key(code);},
    update(dt){
      room.update(dt);if(bell)bell.update(dt);const B=game.demo&&game.demo.listeners,H=B&&B.dens[0];if(!H)return;const c=H.list[0],q=room.course.M.tell();
      line=q?room.course.line:c.st==='sleeps'?(c.step?'':'It hears your shots and comes. A bell far away draws it off'):c.st==='homes'||c.st==='lies'?'It has heard nothing more. It goes home':'';
      if(level.hints[0]!==line)level.hints[0]=line;}});
}
if(typeof module!=='undefined')module.exports={listenerRoom,listenerBell};
