'use strict';
// THE LIGHT OF HIS EYE (?level=veteran&climb=hand), browser only. Loaded after night.js and head.js and before scene.js: it changes a few lines of their shaders as they are read, so that no file of the whole giant is touched and every other level stays as it is.
// What is new: his beam can be drawn together until it is only a spot, with the true shadows of the rock near one (and of oneself) in it; two lids of old metal over his eye; nights as dark as this part wants them; a thin moon.
// (Only in ?level=hand; else nothing is changed.)
// handEye.S: all of it in numbers, told by the level each picture; handEye.hang(world): once, after the giant is there.
const handEye=(()=>{
  const V3=THREE.Vector3,V4=THREE.Vector4,M4=THREE.Matrix4,{min,max,tan,PI,hypot}=Math,DOTS=2048,DEEP=400,bad=[];
  const change=(t,l)=>{for(const [a,b] of l){if(!t.includes(a))bad.push(a.slice(0,70));t=t.split(a).join(b);}return t;};
  // eyeBeam: how wide his light is at his eye, how wide at the distance z (m), w: 0 as soft as ever .. 1 a spot with an edge. eyeMat, eyeMap: the shadows in it, eyeHas: 1: there are some; eyeSize: how many dots of the map a metre of distance blurs an edge.
  // dimNear: how much an eye used to the dark still sees near one. lids: how far the upper, the lower lid is shut (0..1), how large the heart of his eye is (1: as ever), how strong the air shines in the beam.
  // eyeBack: where his light falls, and how strongly it comes back from there: on his face. eyeCalm: how much of the relief there is in his light: in rock, in moss; how calm the moss is: from so near a light that grazes every grain would be a glitter of yellow and black.
  const mine=()=>({eyeBeam:{value:new V4(115,1655,42000,0)},eyeMat:{value:new M4()},eyeMap:{value:null},eyeHas:{value:0},eyeSize:{value:1.6},dimNear:{value:1},lids:{value:new V4(.3,.05,1,1)},eyeBack:{value:new V4(0,0,0,0)},eyeCalm:{value:new V3(.78,.27,.92)}}),own=mine();
  const LIGHT=[['  vec3 nightBeam(vec3 p,vec3 n){',`  uniform vec4 eyeBeam,lids,eyeBack;uniform vec3 eyeCalm;uniform mat4 eyeMat;uniform highp sampler2D eyeMap;uniform float eyeHas,eyeSize,dimNear;
  // 1: his light gets there, 0: rock stands before it. The farther what stands before it, the softer the edge: his eye is large.
  float eyeSeen(vec3 p,vec3 n){if(eyeHas<.5)return 1.;vec3 q=(eyeMat*vec4(p+n*.05,1.)).xyz;vec2 e=smoothstep(vec2(.5),vec2(.46),abs(q.xy-.5));if(e.x*e.y<=0.||q.z>1.)return 1.;q.z-=.00012;float t=fract(52.98*fract(dot(DOT,vec2(.0671,.00584))))*6.2832,near=0.,m=0.;
    for(int i=0;i<LOOKS;i++){float r=sqrt((float(i)+.5)/float(LOOKS))*14.,a=t+float(i)*2.39996,d=texture2D(eyeMap,q.xy+vec2(cos(a),sin(a))*r/${DOTS}.).r;if(d<q.z){near+=q.z-d;m+=1.;}}if(m<.5)return 1.;
    float w=clamp(near/m*${DEEP}.*eyeSize,2.4,24.),s=0.;for(int i=0;i<24;i++){float r=sqrt((float(i)+.5)/24.)*w,a=t+1.3+float(i)*2.39996;s+=step(q.z,texture2D(eyeMap,q.xy+vec2(cos(a),sin(a))*r/${DOTS}.).r);}return mix(1.,s/24.,e.x*e.y);}
  // (Told by the rock near one, below: the way it looks without its grain.)
  bool eyeSoft=false;vec3 eyeN=vec3(0.);float eyeWrap=0.,eyeFlat=0.;
  float eyeNear(vec3 p){if(beamAt.w<=0.)return 0.;vec3 v=p-beamAt.xyz;float s=dot(v,beamTo);if(s<40.||s>30000.)return 0.;float r=length(v-beamTo*s)/max(2.,mix(eyeBeam.x,eyeBeam.y,min(1.15,s/eyeBeam.z)));return smoothstep(.002,.10,exp(-r*r*2.));}
  vec3 eyeBounce(vec3 p,vec3 n){if(eyeBack.w<=0.)return vec3(0.);vec3 v=eyeBack.xyz-p;float d=length(v);return vec3(1.,.70,.42)*eyeBack.w*(.22+.78*max(0.,dot(n,v/d)))*smoothstep(80.,500.,d)/(1.+d*d*8e-7);}
  vec3 eyeLight(vec3 p,vec3 n){if(beamAt.w<=0.)return vec3(0.);float w=.3*eyeBeam.w;if(eyeSoft){n=eyeN;w=max(w,eyeWrap);}vec3 v=p-beamAt.xyz;float s=dot(v,beamTo);if(s<40.||s>30000.)return vec3(0.);float R=max(2.,mix(eyeBeam.x,eyeBeam.y,min(1.15,s/eyeBeam.z))),r=length(v-beamTo*s)/R,k=mix(exp(-r*r*2.6),(1.-smoothstep(.62,1.12,r))*(1.-.25*r*r)+.035*exp(-r*r*.10),eyeBeam.w);if(k<.0015)return vec3(0.);
    return mix(vec3(1.,.62,.27),vec3(1.,.72,.42),eyeBeam.w*exp(-r*r*2.))*beamAt.w*k*max(0.,(dot(n,-normalize(v))+w)/(1.+w))*2.2*exp(-s/6000.)*mix(.07*eyeBeam.w,1.,eyeSeen(p,n));}/* (his eye is large, and what is lit lights the rest: no shadow in it is quite black) */
  vec3 nightBeam(vec3 p,vec3 n){return eyeLight(p,n)+eyeBounce(p,n);}
  vec3 nightBeamWas(vec3 p,vec3 n){`],['*(.72+.28*n.y)*smoothstep(.40,.74,night);}','*(.72+.28*n.y)*smoothstep(.40,.74,night)*dimNear;}'],
    // (Leaves, moss and grass stand in it, too.)
    ['return nightCore(p,n,.55)+nightLamps(p,n)+nightDusk(n)*.6+nightNear(p,n);','return nightCore(p,n,.55)+nightLamps(p,n)+nightDusk(n)*.6+nightNear(p,n)+eyeLight(p,normalize(n*.5+normalize(beamAt.xyz-p)))*vec3(.46,.62,.50)+eyeBounce(p,n);']];
  const on=/[?&]level=hand\b/.test(location.search)||/* FRAME: as a part of the whole level: where it is on the way (veteran-frame.js: upto) */(()=>{const s=location.search,q=document.getElementById('scripts');return /[?&]level=veteran\b/.test(s)&&!/[?&](edit\b|frame=0\b)/.test(s)&&(/[?&](all|part|camp|at)=/.test(s)||!!q&&['shin','knee','hip','back'].every(n=>q.content.querySelector('[src*="veteran-part-'+n+'"]')));})();if(on){giantNight.LIGHT=change(giantNight.LIGHT,LIGHT);giantNight.glsl=change(giantNight.glsl,LIGHT);}
  if(on){const was=giantNight.uniforms;giantNight.uniforms=T=>{const o=was(T);Object.assign(o,own);Object.assign(o.nightAll,own);return o;};}
  // The beam in the air: as wide as his light is, and it ends where the light does.
  const BEAM=[['const float M=0.03667,L=42000.,k2=3.24;','float M=(eyeBeam.y-eyeBeam.x)/eyeBeam.z,L=eyeBeam.z*mix(1.6,1.06,eyeBeam.w);const float k2=3.24;'],['R1=115.+M*e','R1=eyeBeam.x+M*e'],['R=115.+s*M','R=max(3.,eyeBeam.x+s*M)'],['*13225.0/(R*R)*exp(-s/8500.)*smoothstep(0.,260.,s)*smoothstep(L,L*.3,s)','*pow(115./R,mix(2.,.62,eyeBeam.w))*exp(-s/8500.)*smoothstep(0.,mix(260.,90.,eyeBeam.w),s)*smoothstep(L,L*mix(.3,.93,eyeBeam.w),s)'],['*beamAt.w*(.35+1.3*g)','*beamAt.w*lids.w*(.35+1.3*g)']];
  // His lids: old metal in ribs, worn bright at the edge, the light creeps out under them. They lie on the glass of his great eye.
  const LIDS=`void lidded(inout vec3 col,inout vec3 nl,vec3 n,inout float open){vec3 to=eyeTo[0].xyz,q=vO-eyeAt[0].xyz;float R=eyeAt[0].w,a=dot(q,to),s=length(q-a*to);if(vB.z>.5||s>R+.2||a>R*.5||a<-R*.35)return;
      vec3 x=normalize(cross(vec3(0.,1.,0.),to)),y=cross(to,x);float X=dot(q,x)/R,Y=dot(q,y)/R,c=sqrt(max(0.,1.05-X*X)),up=mix(c+.03,-.12-.16*c,lids.x),low=mix(-c-.03,-.10-.18*c,lids.y),e=max(Y-up,low-Y);if(e<0.){shine*=mix(.25,1.,smoothstep(0.,-.13,e));return;}
      bool top=Y-up>low-Y;float d=top?Y-up:low-Y,rib=fract(d*5.2),px=max(1e-4,fwidth(d)*5.2),edge=1.-smoothstep(.0,.05,d),g=smoothstep(.0,.10+px,rib)*(1.-smoothstep(.93-px,1.,rib));vec4 m=grain(vec3(X*5.,Y*2.2,1.)),k=grain(vec3(X*19.,Y*7.,4.));
      col=mix(vec3(.034,.031,.029),vec3(.082,.066,.046),k.a)*(.65+.6*m.a)*mix(.34,1.,g);col=mix(col,vec3(.050,.092,.074),.55*smoothstep(.48,.66,m.a*.6+k.a*.4));col=mix(col,vec3(.21,.165,.105),edge*.7);
      nl=normalize(n+y*(top?-1.:1.)*(.9*edge+.34*(rib-.5)*g)-(k.xyz-.5*dot(k.xyz,n)*n)*.16);open=1.;gloss=.45;mirror=0.;shine=fire*eyeTo[0].w*(.55*exp(-d*30.)+.05*exp(-d*7.))*(1.-.75*min(1.,lids.x+lids.y-.2));}
    void main(){`;
  const HEAD=[['vec3 heart(vec2 u,vec2 g,float lum){vec2 q=u-g;','vec3 heart(vec2 u,vec2 g,float lum){vec2 q=(u-g)/max(.2,lids.z);lum*=mix(1.5,1.,clamp(lids.z,0.,1.));']];
  // k: 0 his own light, as over the land .. 1 the spot. moon, sky, near: what is left of the moon's light, the sky's, the used eye's. far: metres to where he looks, wide: the spot's half width there, power: how strong.
  // aim: where the light falls, gaze: where the heart of his eye turns (his own units, seen from the spot of his way under him) or null: straight out of his eye; heart: his core's own beat (0..1) or null; shade: {scene, here (Matrix4: that scene -> world), at (the middle, in the scene), wide}: what stands in his light near one.
  const S={k:0,moon:1,sky:1,near:1,glow:1,back:0,moonTo:0,far:1000,wide:14,power:1,air:1,upper:.3,lower:.05,heart:null,iris:1,aim:null,gaze:null,shade:null,bad};
  // No lamp anywhere on this hand: the little machine at its wrist is gone, and what shone by it.
  function bare(giant){
    const T=giant.tech;if(!T||!T.lights.length)return;const N=giantWalk.PARTS,own=i=>/^(hand|index|middle|ring|little|thumb)R$/.test(N[i]||''),J=T.mesh.material.uniforms.joints.value,off=T.moves().map((n,i)=>own(n)?N.length+i:-1).filter(i=>i>=0),again=T.again;
    for(const l of T.lights)if(l[0]==='handR')l[3]=0;T.again=()=>{again();for(const i of off)J[i].makeScale(0,0,0);};// (his own joints are the machines', too: those stay as they are)
    const all=(g,f)=>{const inf=g.attributes.info.array;for(let i=0;i<inf.length/4;i++)if(own(inf[i*4]+.5|0))f(i);},P=T.mesh.geometry.attributes.position,L=giant.mesh.geometry.attributes.lamp;all(T.mesh.geometry,i=>{P.array[i*3]=P.array[i*3+1]=P.array[i*3+2]=0;});P.needsUpdate=true;
    if(L){const k=L.itemSize;all(giant.mesh.geometry,i=>{for(let c=0;c<3;c++)L.array[i*k+c]=0;});L.needsUpdate=true;}
    const q=T.glow.geometry.attributes;if(q.spot){for(let i=0;i<q.spot.count;i++){const n=q.spot.getW(i)+.5|0;if(own(n)||off.includes(n))q.aim.setW(i,0);}q.aim.needsUpdate=true;}
  }
  function hang(world,renderer){
    bare(world.giant);
    const n=world.night,head=world.giant.head,U=world.U,map=new THREE.WebGLRenderTarget(DOTS,DOTS);map.depthTexture=new THREE.DepthTexture(DOTS,DOTS,THREE.UnsignedIntType);own.eyeMap.value=map.depthTexture;
    n.at=()=>1;n.follow=()=>{n.set(1);return 1;};// (night.js asks its own at() in follow(): so both. How high the hand is says nothing here.)
    {const m=n.things.beam.material;m.fragmentShader=change(m.fragmentShader,BEAM);m.needsUpdate=true;}
    {const m=n.things.moon.material;m.fragmentShader=change(m.fragmentShader,[['normalize(vec3(.60,.17,.78))','normalize(vec3(.74,.22,-.62))'],['vec3 back=nightHeaven(moonAt)','vec3 back=nightHeaven(moonAt)*.62']]);m.needsUpdate=true;}
    {const m=head.mesh.material;m.fragmentShader=change(m.fragmentShader,HEAD);if(!m.fragmentShader.includes('headSkin(col,nl,n,open);'))bad.push('headSkin call');m.fragmentShader=m.fragmentShader.replace('headSkin(col,nl,n,open);','headSkin(col,nl,n,open);lidded(col,nl,n,open);').replace('void main(){',()=>LIDS);m.needsUpdate=true;}
    // Where his eye looks: straight to it. (head.live has told its own a moment before.)
    const inv=new M4(),v=new V3(),w=new V3(),look=head.live,open=()=>max(0,1-max(S.upper,0)*.98-max(S.lower,0)*.98);
    head.live=(t,cam)=>{look(t,cam);const u=head.mesh.material.uniforms,g=head.glow.material.uniforms;if(S.gaze){v.copy(S.gaze).applyMatrix4(inv.copy(u.lay.value).invert());u.gaze.value.copy(v);}const o=open();u.eyeTo.value[0].w=S.lum===undefined?u.eyeTo.value[0].w:S.lum;g.aims.value[0].w=u.eyeTo.value[0].w*o*S.glow;};
    // Before anything is drawn, once night.js has told where his eye is.
    const lamp=new THREE.OrthographicCamera(-1,1,1,-1,1,DEEP+1),d=new V3(),live=n.live;
    n.live=(t,cam,h)=>{n.set(n.k);/* (told anew each picture: what follows takes away from it) */live(t,cam,h);
      const k=S.k,B=own.eyeBeam.value,o=open();U.sunCol.value.multiplyScalar(S.moon);U.skyCol.value.multiplyScalar(S.sky);U.day.value.multiplyScalar(S.sky);own.dimNear.value=S.near;if(S.moonTo){const u=U.sun.value,c=Math.cos(S.moonTo),q=Math.sin(S.moonTo),x=u.x,z=u.z;u.x=x*c+z*q;u.z=z*c-x*q;}/* (its light comes a little more from the side than it stands: so it is on the edges of the rock one climbs) */own.lids.value.set(S.upper,S.lower,S.iris,S.air);
      const e=n.uniforms.beamAt.value,to=n.uniforms.beamTo.value;if(S.aim){d.copy(S.aim).applyMatrix4(world.giant.group.matrixWorld).sub(v.set(e.x,e.y,e.z));S.far=d.length();to.copy(d.normalize());}
      // (From a beam that opens over the whole land to one that is drawn together at the place he looks at.)
      const z=42000*Math.pow(S.far/42000,1-Math.pow(1-k,3.2)),y0=115+z*.03667;B.set(115+(150-115)*k,y0*Math.pow(S.wide/y0,k),z,k);e.w*=S.power*o*(1+S.k*.25);own.eyeBack.value.set(e.x+to.x*S.far,e.y+to.y*S.far,e.z+to.z*S.far,S.back*k*o);if(S.heart!==null)n.uniforms.coreBeat.value.x=S.heart;
      own.eyeHas.value=0;const q=S.shade;/* JERKS: its shaders are made as soon as it is known, not as his hand begins to turn (37 ms) */if(q&&!S.made&&renderer.compileAsync){S.made=true;const was=renderer.getRenderTarget();renderer.setRenderTarget(map);for(const s of [].concat(q.scene))renderer.compileAsync(s,lamp).catch(()=>{});renderer.setRenderTarget(was);}if(q&&!S.bare&&k>.02&&e.w>0){inv.copy(q.here).invert();w.copy(to).transformDirection(inv).negate();lamp.left=lamp.bottom=-q.wide;lamp.right=lamp.top=q.wide;lamp.updateProjectionMatrix();lamp.up.set(0,1,0);lamp.position.copy(q.at).addScaledVector(w,DEEP/2);lamp.lookAt(q.at);lamp.updateMatrixWorld();
        own.eyeMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(lamp.projectionMatrix).multiply(lamp.matrixWorldInverse).multiply(inv);own.eyeSize.value=.055*DOTS/(2*q.wide);const was=renderer.getRenderTarget(),auto=renderer.autoClear;renderer.setRenderTarget(map);renderer.clear();renderer.autoClear=false;for(const s of [].concat(q.scene))renderer.render(s,lamp);renderer.autoClear=auto;renderer.setRenderTarget(was);own.eyeHas.value=1;}};
    n.falls=(e,level,camera)=>falls(world,e,level,camera);
    if(bad.length)console.error('hand: the shaders of the giant have changed, not found: '+bad.join(' | '));
  }
  // ---------- what his eye does ----------
  // drive(T, clock, q, o): T: s since he stands (null: he walks), clock: s, q: his pose then (giantWalk.pose), o: {goal: what he looks at in the end (his units), shut: 0..1: a blink, dark: as dark as this part is made (0: a plain night), wide: how large the spot is in the end (m, 14), moon: how much of the moon there is, fresh: 1 .. 0: he has just opened his eye again}.
  // While he walks his light goes far out over the land and wanders a little; his lids are half down: he is tired. In the silence it sinks. It comes to the hand with his head, wide and soft; then the lids go up, and it is drawn together.
  // V: how much of the haze and of the glow is left when one has got used to it, s before SEES it begins and how long it takes, light on his face, how far his upper lid stays down (he is tired), how dark before he looks, how far the moon's light is turned (rad).
  const V={haze:.02,glow:.14,when:.7,takes:1.5,back:1.3,lid:.24,night:0,moon:.36};
  const A=new V3(),G=new V3();
  function drive(T,clock,q,o={}){
    const R=handRules,H=handPose,t=H.tools,r=R.at(T===null?-9:T),k=T===null?0:r.sharp,on=T===null?0:R.smooth(Math.max(r.head**3,r.lid*.8,r.sharp)),shut=o.shut||0,dark=o.dark??1,e=H.eye(q),turn=q.at.head.slice(3);
    const far=t.add(e.at,t.spin(turn,t.unit([-.06+.10*Math.sin(clock*.31),-.09-.10*r.feels*(T===null?0:1)+.03*Math.sin(clock*.47),1])),900),goal=o.goal||t.add(q.at['hand'+H.L].slice(0,3),t.spin(q.at['hand'+H.L].slice(3),H.BACK)),a=t.add(far,e.at,-1),b=t.add(goal,e.at,-1),l=hypot(...b),d=t.unit(t.mix(t.unit(a),t.unit(b),on)),p=t.add(e.at,d,on>0?l:900);
    A.set(...p);G.set(...p);S.gaze=G;S.aim=on>0?A:null;
    // (The moon goes behind his head as he bends over it, and the used eye is blinded by his light: round the spot all is black.)
    // It dazzles as it finds one, and again after each blink (fresh: 1 .. 0); then one gets used to it and sees who looks: the air before his eye goes dim, and what comes back from his lit hand is on his face.
    const look=(T===null?0:R.smooth((T-R.SEES+V.when)/V.takes))*(1-(o.fresh||0));
    const m=dark*(T===null?V.night:V.night+(1-V.night)*k);Object.assign(S,{k,moon:(1-.80*m)*(o.moon??1),sky:(1-.72*m)*(1.35-.35*(o.moon??1)),near:1-.78*m,wide:(o.wide||14)+36*(1-k),power:1.6+.1*k,air:1-look*(1-V.haze),glow:1-look*(1-V.glow),back:V.back,moonTo:V.moon,upper:Math.max(.36-(.36-V.lid*look)*(T===null?0:r.lid)-.05*(T===null?0:r.feels),shut),lower:Math.max(.12-.12*(T===null?0:r.lid),shut),iris:1-.34*k,heart:clock*.29%1,lum:.93+.03*Math.sin(clock*2.1)});return r;
  }
  // ---------- the rock near one, in his light (src/giant/rock.js, dress: its text) ----------
  function calm(text){
    const N=/vec3 N=normalize\((.*?)\*nl\)\);/;if(!N.test(text))bad.push('vec3 N=normalize(');text=text.replace(N,(a,b)=>`${a}if(eyeSoft)eyeN=normalize(${b}*eyeN));/* (from his axes into the world) */`);
    return change(text,[['nl=normalize(mix(nl,normalize(G-tb),moss));}',`nl=normalize(mix(nl,normalize(G-tb),moss));}
      if(night>0.){float e=eyeNear(vW);if(e>0.){eyeSoft=true;eyeN=normalize(mix(G,nl,mix(eyeCalm.x,eyeCalm.y,moss)));eyeWrap=mix(.12,.38,moss);eyeFlat=e*mix(.25,.9,moss)*eyeCalm.z;green=mix(green,mix(vec3(.018,.048,.007),vec3(.040,.088,.013),smoothstep(.36,.64,h1.a*.5+h2.a*.3+l1*.2)),eyeCalm.z*e);}}`],
      ['shines*=mix(.30+1.25*l1+.30*(h1.a-.5)+.55*max(0.,dot(nl,G)-.5),1.,dim);','shines*=mix(mix(.30+1.25*l1+.30*(h1.a-.5)+.55*max(0.,dot(nl,G)-.5),.90,eyeFlat),1.,dim);']]);
  }
  // ---------- his light on one's hands (src/hand-light.js asks: falls(e, level, camera): e: what falls there so far, by day 1) ----------
  const F3=new V3();let clear=1,wait=0;
  function falls(world,e,level,camera){
    const b=own.eyeBeam.value,q=world.night.uniforms.beamAt.value,to=world.night.uniforms.beamTo.value,c=world.cam.position;if(!(q.w>0))return;
    F3.set(c.x-q.x,c.y-q.y,c.z-q.z);const s=F3.dot(to),R=Math.max(2,b.x+(b.y-b.x)*Math.min(1.15,s/b.z)),r=Math.sqrt(Math.max(0,F3.lengthSq()-s*s))/R,cl=x=>Math.max(0,Math.min(1,x)),soft=Math.exp(-r*r*2.6),t=cl((r-.62)/.5),k=soft+((1-t*t*(3-2*t))*(1-.25*r*r)-soft)*b.w;if(s<40||k<.003)return;
    // (Does rock stand between? Along the rock near one, now and then.)
    if((wait-=1)<=0){wait=10;clear=1;const F=level.body&&level.body.F,p=camera.position;if(F){F3.set(-to.x,-to.y,-to.z).transformDirection(world.cam.matrixWorldInverse).transformDirection(camera.matrixWorld);for(let d=.5;d<50;){const v=F(p.x+F3.x*d,p.y+F3.y*d,p.z+F3.z*d);if(!(v<1e6))break;if(v<.05){clear=0;break;}d+=Math.max(.4,v*.9);}}}
    const g=q.w*k*1.5*Math.exp(-s/6000)*(.12+.88*clear);e[0]+=g;e[1]+=g*.70;e[2]+=g*.42;
  }
  return {S,V,hang,drive,calm,falls,uniforms:own,bad};
})();
