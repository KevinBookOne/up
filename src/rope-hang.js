'use strict';
// HOW ONE HANGS ON A ROPE AND SLIDES DOWN IT (browser only; three.min.js, shaders.js, pick-look.js, whole-arm.js): for every rope (rope-ride.js: the slide rope's, the harpoon's): the picks, the hands, the arms, and your eyes with them.
//   BOTH HANDS: the pick lies across the rope, a hand at each end of its handle, the arms up: they give with every blow. (The owner's choice, 29 December.)
//   ONE HAND, as long as the other one holds something else (the revolver): the hook of the pick over the rope, the arm long under it, you hang beside the rope. That hand empty again: it comes back to the handle by itself.
//   HAND OVER HAND, up a rope: the hooks of both picks.
// The one law of it: rope, iron, handle, hand, arm, shoulder: one chain. The rope holds the iron (its place is told, never your view), and what hangs from it hangs straight towards your weight: so nothing floats. Your weight is a spring: it falls into the hands as you take hold, stays behind as you start, swings on as you brake.
//   const H = ropeHang(arms, layer)     arms: climbArms (climb.js), layer: the scene of the hands
//   H.eyes(r, camera, dt)               each picture, after the level has placed the camera: your weight moves it. No jitter; never more than 3 degrees of roll.
//   H.show(r, want, camera, st, dt)     then: the picks, hands and arms. -> true: they are its own: the usual ones (arms) are hidden.
// r: null, or the ride of rope-ride.js, of it: {main: the hand whose pick is over the rope, bars: both hands on that one pick, one: the other hand is taken, haul: hand over hand (one of these three), fwd: [x,y,z] unit: which way one slides, o, ov: how the body swings under it (m, m/s), h: {v}, brake: 0..1, pull: his moves [x,y,z], jolt, roof: so far over your eyes the rope runs (m), low: so much nearer it is than 2.12 m over your feet, thick: half the rope (m), line(k): the rope k metres before the iron, hand: [0, 1].map: {P: its place on the rope {x,y,z}, on, up: so far off it}}.
// want: {P, fwd, main, bars, one, haul, thick, air: from the air, u: 0..1} while a pick is on its way up to the rope, or null. st: the climber's hands (climb.state).
function ropeHang(arms,layer){
  const V=THREE.Vector3,Qn=THREE.Quaternion,M4=THREE.Matrix4,{sin,cos,sqrt,min,max,abs,exp,PI,hypot}=Math,mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,x)=>{const k=min(1,max(0,(x-a)/(b-a)));return k*k*(3-2*k);};
  const K=1.22/* the pick, so much larger than its model (climb.js shows it so) */,UP=new V(0,1,0);
  // SIT: where your eyes are, from where they would be if you stood there: up, and beside the rope (away from the hand that holds).
  const SIT={both:{up:.10,side:0},one:{up:-.15,side:.23},haul:{up:-.12,side:0}},soft=(x,m)=>m*Math.tanh(x/m);
  // STOW: the other hand puts its own pick into the belt (s), REACH: and reaches for the handle; back again the same way.
  const STOW=.10,REACH=.26;
  // ---------- a hand ----------
  // Leather, closed round a handle. Its own metres: the handle along x through 0; the wrist below (-y), the back of the hand towards you (+z): the fingers go up before you, over it, and down behind; the thumb comes round from below.
  const leather=()=>{const m=wholeArm.stuff(1);m.fragmentShader=m.fragmentShader.replace('vec3(.014,.009,.006),vec3(.052,.031,.019)','vec3(.050,.031,.018),vec3(.150,.094,.055)');return m;};
  function bag(){return {p:[],a:[],h:[],i:[]};}
  // A soft tube along points, so thick; both its ends round.
  function tube(b,pts,R,sides=8,flat=1){
    const n=pts.length,o=b.p.length/3,t=new V(),x=new V(),y=new V(),c=new V(),side=new V(1,0,0);let s=0;
    for(let j=0;j<n;j++){const q=pts[j];if(j)s+=q.distanceTo(pts[j-1]);t.subVectors(pts[min(n-1,j+1)],pts[max(0,j-1)]).normalize();x.copy(side).addScaledVector(t,-side.dot(t)).normalize();y.crossVectors(t,x);for(let k=0;k<=sides;k++){const a=k/sides*2*PI,r=R(j/(n-1),a);c.copy(q).addScaledVector(x,cos(a)*r).addScaledVector(y,sin(a)*r*flat);b.p.push(c.x,c.y,c.z);b.a.push(t.x,t.y,t.z);b.h.push(s+o*.013,a,.203);}}
    for(let j=0;j<n-1;j++)for(let k=0;k<sides;k++){const a=o+j*(sides+1)+k,c1=a+sides+1;b.i.push(a,a+1,c1,c1,a+1,c1+1);}
  }
  function meshOf(b){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('axis',new THREE.Float32BufferAttribute(b.a,3));g.setAttribute('how',new THREE.Float32BufferAttribute(b.h,3));g.setIndex(b.i);g.computeVertexNormals();const m=new THREE.Mesh(g,leather());m.frustumCulled=false;return m;}
  // The fingers, round a handle so thick (m: half of it). They open to take hold: open(0..1).
  function fingers(half,m){
    const make=o=>{const b=bag(),end=u=>sqrt(max(0,1-max(0,(u-.86)/.14)**2)),knuckle=(u,c)=>exp(-(((u-c)/.07)**2));
      // (Along the round of the handle; open: the same way long, bent so much less.)
      const round_=(n,from,to,r,far,x)=>{const l=[];let y=0,z=0,was=null;for(let j=0;j<=n;j++){const u=j/n,a=from+(to-from)*u,Y=sin(a)*r*far(u),Z=cos(a)*r*far(u);if(!was){y=Y;z=Z;}else{const d=hypot(Y-was[0],Z-was[1]),w=Math.atan2(Z-was[1],Y-was[0]),t=was[2]===undefined?w:was[3]+Math.atan2(sin(w-was[2]),cos(w-was[2]))*(1-.56*o);y+=cos(t)*d;z+=sin(t)*d;was=[Y,Z,w,t];l.push(new V(x(u),y,z));continue;}was=[Y,Z];l.push(new V(x(u),y,z));}return l;};
      for(let k=0;k<4;k++){const w=[.0112,.0116,.0112,.0100][k],L=[1,1.06,1.02,.90][k],X=-(.0315-.0210*k)*m;tube(b,round_(15,-28*PI/180,(-28+272*L)*PI/180,half+w*.93,u=>1+.16*exp(-(((u-.17)/.12)**2))+.05*exp(-(((u-.52)/.10)**2)),u=>X*(1+.05*(1-u)+.18*o*u)),u=>w*(.98+.13*knuckle(u,.18)+.09*knuckle(u,.52)-.10*u)*end(u),9);}
      const w=.0128;tube(b,round_(12,-52*PI/180,-202*PI/180,half+w*.95,u=>1.0+.30*(1-u)**2,u=>-(.040+.013*sin(u*PI)-.016*u+.014*o*u)*m),u=>w*(1.12-.18*u+.10*knuckle(u,.55))*end(u),9);return b;};
    const shut=meshOf(make(0)),g=shut.geometry,wide=meshOf(make(1)).geometry,P0=g.attributes.position.array.slice(),N0=g.attributes.normal.array.slice(),P1=wide.attributes.position.array,N1=wide.attributes.normal.array;let was=0;
    shut.open=o=>{if(o===was)return;was=o;const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){p[i]=P0[i]+(P1[i]-P0[i])*o;n[i]=N0[i]+(N1[i]-N0[i])*o;}g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;};return shut;
  }
  // The palm: from the wrist (0) to the roots of the fingers (1), along y of its own; z: its back.
  function palm(){const b=bag(),pts=[];for(let j=0;j<=10;j++)pts.push(new V(0,j/10,0));tube(b,pts,(u,a)=>{const c=abs(cos(a)),s=abs(sin(a)),W=mix(.0275,.0445,ease(.05,.75,u)),T=mix(.0265,.0165,ease(.1,.9,u));return 1/((c/W)**3+(s/T)**3)**(1/3)*(u>.92?sqrt(max(.02,1-((u-.92)/.08)**2)):1);},16);return meshOf(b);}
  // The wrist itself: closes the gap between glove and cuff, however the hand is bent.
  function ball(){const b=bag(),pts=[];for(let j=0;j<=10;j++)pts.push(new V(0,(j/5-1)*.034,0));tube(b,pts,u=>.0305*sqrt(max(.0004,1-(u*2-1)**2)),14);return meshOf(b);}
  // ---------- what is shown ----------
  const root=new THREE.Group();root.visible=false;layer.add(root);
  const picks=[0,1].map(i=>{const g=new THREE.Group();g.add(pickLook.mesh(i));g.matrixAutoUpdate=false;root.add(g);return {i,g,p:new V(),q:new Qn(),mode:'',t:1,T:.2,p0:new V(),q0:new Qn(),at:new V(),aq:new Qn()};});
  const hands=[0,1].map(i=>{const m=i?1:-1,f=fingers(.0165*K,m),b=palm(),j=ball(),g=new THREE.Group();g.add(f);root.add(g,b,j);const arm=wholeArm.arm(layer,m),stuff=arm.mesh.material;/* (its cloth darker: so near, in full light, it would outshine the iron) */stuff.fragmentShader=stuff.fragmentShader.replace('vec3(.082,.086,.094)','vec3(.046,.045,.046)');return {i,m,g,f,palm:b,joint:j,arm,p:new V(),q:new Qn(),w:new V(),w0:new V(),mode:'',t:1,p0:new V(),q0:new Qn(),at:new V(),aq:new Qn(),wt:new V(),y:0,y0:0,y1:0,on:-1,rel:false};});
  // The rope before your eyes: the hands are drawn over the whole picture: where the rope runs under the iron nothing of them may be drawn: so it lies OVER the rope, and hangs from it. (Writes only how far away it is.)
  const RN=18,RS=8,rg=new THREE.BufferGeometry(),rp=new Float32Array(RN*RS*3),ri=[];for(let j=0;j<RN-1;j++)for(let k=0;k<RS;k++){const a=j*RS+k,b=j*RS+(k+1)%RS;ri.push(a,b,a+RS,b,b+RS,a+RS);}rg.setAttribute('position',new THREE.BufferAttribute(rp,3).setUsage(THREE.DynamicDrawUsage));rg.setIndex(ri);
  const veil=new THREE.Mesh(rg,new THREE.ShaderMaterial({colorWrite:false,side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}));veil.frustumCulled=false;veil.renderOrder=-9;root.add(veil);
  const vp=Array.from({length:RN},()=>new V());
  function veils(r,camera){
    veil.visible=!!(r&&r.line);if(!veil.visible)return;const thick=r.thick||.032;for(let j=0;j<RN;j++){const u=(j/(RN-1))*2-1;toEye(r.line(u*abs(u)*2.6),camera,vp[j]);/* (close together at the iron, where it bends) */}
    for(let j=0;j<RN;j++){A.subVectors(vp[min(RN-1,j+1)],vp[max(0,j-1)]).normalize();B.set(0,1,0).cross(A).normalize();C.crossVectors(A,B);for(let k=0;k<RS;k++){const a=k/RS*2*PI,i=(j*RS+k)*3,x=cos(a)*(thick-.001),y=sin(a)*(thick-.001);rp[i]=vp[j].x+B.x*x+C.x*y;rp[i+1]=vp[j].y+B.y*x+C.y*y;rp[i+2]=vp[j].z+B.z*x+C.z*y;}}rg.attributes.position.needsUpdate=true;
  }
  // Your weight, on springs. x: up, aside, on (m: from SIT); roll, nod (rad). two: since when both hands belong on one pick (s), part: since when no more.
  const S={up:0,upv:0,side:0,sidev:0,roll:0,rollv:0,nod:0,nodv:0,lie:0,fore:0,forev:0,back:0,tilt:0,tiltv:0,twist:0,twistv:0,jolt:0,on:0,away:0,bars:false,two:0,part:9,lift:false,one:false,clock:0,last:null};
  const inv=new Qn(),F=new V(0,0,-1),Rg=new V(1,0,0),X=new V(),Y=new V(),Z=new V(),A=new V(),B=new V(),C=new V(),D=new V(),H=new V(),T=new V(),sh=new V(),el=new V(),bm=new M4(),dq=new Qn(),sc=new V(),E1=new THREE.Euler();
  const spring=(o,k,to,f,z,dt)=>{for(let l=min(dt,.1);l>1e-6;){const h=min(l,1/120);l-=h;o[k+'v']+=((to-o[k])*f*f-2*z*f*o[k+'v'])*h;o[k]+=o[k+'v']*h;}};
  function way(r){F.set(...r.fwd);T.copy(F).normalize();F.y=0;F.normalize();Rg.crossVectors(F,UP);}
  // ---------- your eyes ----------
  function eyes(r,camera,dt){
    S.clock+=dt;const v=r?r.h.v:0;
    if(r){way(r);const m=r.main?1:-1,over=r.o[0]*Rg.x+r.o[2]*Rg.z,ahead=r.o[0]*F.x+r.o[2]*F.z,both=!r.one,sit=r.haul?SIT.haul:both?SIT.both:SIT.one,/* (hand over hand: hung low, by the one hand, by the other) */holds=r.haul?(r.hand[0].t<1?1:0)-(r.hand[1].t<1?1:0):0,b=r.brake,fast=min(1,abs(v)/14),pull=r.pull||[0,0,0],tug=hypot(pull[0],pull[2]);S.one=r.one;
      if(!S.on){S.on=1e-3;S.up=0;S.upv=-1.5;/* (your weight falls into your hands) */S.side=0;S.sidev=both?0:-m*.55;S.fore=ahead-S.back;S.forev=-.5;S.tiltv=m*1.2;}S.on+=(1-S.on)*(1-exp(-dt*7));
      if(r.jolt>S.jolt+.05){const j=r.jolt-S.jolt;S.upv-=(both?.40:.60)*j;S.forev-=.45*j;S.tiltv+=m*.7*j;if(!both)S.sidev-=m*.30*j;}S.jolt=r.jolt;
      // His own moves: he falls away under you: you float, your elbows bend; his foot comes down, or he tears you along: your arms are drawn long.
      S.upv+=(pull[1]*.075-tug*.075)*dt;
      // Pulled up a little as one brakes; hung long by one hand. (roof: so much room to the rope over your head.)
      {const roof=r.roof===undefined?9:r.roof-(both?.22:.30);spring(S,'up',min(roof,sit.up+(r.low||0)+(both?.02:.08)*b-.03*abs(holds)+.012*fast*sin(S.clock*2.3))*S.on,8.5,.34,dt);if(S.up>roof){S.up=roof;S.upv=min(0,S.upv);}}
      // Behind the iron as it runs, under it and past it as you brake: a pendulum: it swings too far, and comes back.
      spring(S,'fore',ahead*(ahead>0?(both?.30:.36):(both?.62:.72))+(both?.018:.03)*fast*sin(S.clock*1.7),both?7.2:5.2,both?.32:.25,dt);S.fore=max(-.30,min(.24,S.fore));S.back=ahead-S.fore;S.lie=over*(both?-.45:-.25);/* (the head stays nearer to the hands than the hips do) */
      spring(S,'side',both?.022*fast*sin(S.clock*1.25)+.055*holds:-m*(sit.side*(1-.55*ease(.1,.7,b))-.045*fast*sin(S.clock*1.45))*S.on,both?5:3.3,both?.5:.22,dt);
      spring(S,'roll',soft(over*.13+S.side*(both?.30:.15),.045),6,.6,dt);spring(S,'tilt',m*-.17*b+over*.30+.035*fast*sin(S.clock*1.9+1),9,.30,dt);spring(S,'twist',m*.10*b-m*.05*fast+.05*fast*sin(S.clock*1.3),7,.35,dt);spring(S,'nod',both?max(-.035,min(.035,ahead*-.07)):0/* (one aims: the shot goes where the cross is) */,6,.6,dt);
    }else{S.lie*=exp(-dt*14);S.on=0;S.jolt=0;S.back*=exp(-dt*14);spring(S,'up',0,12,.9,dt);spring(S,'side',0,10,1,dt);spring(S,'roll',0,8,1,dt);spring(S,'nod',0,8,1,dt);}
    camera.position.addScaledVector(Rg,S.side+S.lie).addScaledVector(F,-S.back);camera.position.y+=S.up;camera.rotation.z+=max(-.052,min(.052,S.roll));camera.rotation.x+=S.nod;
  }
  // ---------- where the iron and the hands are, as the eye sees it ----------
  const toEye=(P,c,out)=>out.set(P.x-c.position.x,P.y-c.position.y,P.z-c.position.z).applyQuaternion(inv),turned=(v,out)=>out.copy(v).applyQuaternion(inv);
  const basis=(x,y,z,q)=>q.setFromRotationMatrix(bm.makeBasis(x,y,z));
  // Across the rope: the head on the side of the hand that did not hook it, its point down before the rope. tilt, twist: rad.
  function bar(P,m,tilt,twist,thick,out,oq){
    Y.copy(Rg).multiplyScalar(-m*cos(tilt)).addScaledVector(UP,sin(tilt)*m).addScaledVector(F,twist).normalize();Z.copy(UP).multiplyScalar(.80).addScaledVector(F,-.60);Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);
    basis(turned(X,A),turned(Y,B),turned(Z,C),oq);out.copy(P).addScaledVector(turned(UP,A),thick+.002+.0165*K).addScaledVector(B,-.088*K);
  }
  // Over the rope: the blade across it, the handle beside it, straight towards the shoulder it carries. s: the shoulder (seen by the eye).
  function hook(P,m,s,thick,out,oq){const ROPE=thick+.002;
    H.subVectors(P,s).normalize();turned(T,A);turned(Rg,Z).multiplyScalar(m);let a=H.dot(A);/* (never along the rope: at least 32 degrees off it) */if(abs(a)>.85){H.addScaledVector(A,-(a-.85*(a<0?-1:1)));H.normalize();a=H.dot(A);}
    H.addScaledVector(Z,-H.dot(Z)*.75).normalize();Y.copy(H);Z.addScaledVector(Y,-Z.dot(Y)).normalize();X.crossVectors(Y,Z);basis(X,Y,Z,oq);
    out.copy(P).addScaledVector(Y,-(.357*K-ROPE/sqrt(max(.2,1-a*a)))).addScaledVector(Z,ROPE+.0165*K);
  }
  const GRIP=-.066,HIGH=.06/* hand over hand: nearer to the iron */,LOW=-.075,TOP=.248,belt=(s,out)=>out.set(s*.40,-.74,-.40);
  // The hand round a handle: y: where on it; w: which way its wrist lies from there, back: which way the back of the hand looks (unit, seen by the eye).
  function hold(h,k,y,w,back){
    Y.set(0,1,0).applyQuaternion(k.q);h.at.copy(k.p).addScaledVector(Y,y*K);B.copy(w).addScaledVector(Y,-w.dot(Y)).normalize().negate();/* its y: away from the wrist */X.copy(Y);Z.crossVectors(X,B).normalize();if(Z.dot(back)<0){X.negate();Z.negate();}basis(X,B,Z,h.aq);h.y=y;h.wt.copy(h.at).addScaledVector(w,.086).addScaledVector(Z,.012);
  }
  const go=(o,mode,T)=>{o.p0.copy(o.p);o.q0.copy(o.q);if(o.w)o.w0.copy(o.w);o.t=o.mode?0:1;o.T=T;o.mode=mode;};
  const come=(o,dt)=>{o.t=min(1,o.t+dt/o.T);const e=ease(0,1,o.t);o.p.lerpVectors(o.p0,o.at,e);o.q.slerpQuaternions(o.q0,o.aq,e);if(o.w)o.w.lerpVectors(o.w0,o.wt,e);};
  // A hand on its own pick, as one carries it: the back of it towards you, the wrist outside of the handle and below it.
  const carried=(h,k)=>{Y.set(0,1,0).applyQuaternion(k.q);H.set(h.m*.35,.30,1);A.crossVectors(Y,H).normalize();if(A.x*h.m<0)A.negate();A.multiplyScalar(.72).addScaledVector(Y,-.69);hold(h,k,GRIP,A,H);};
  // As climbArms has them just now: so mine begin where those were.
  function take(wide,gun){for(const k of picks){const g=arms.arms[k.i].axe.group,h=hands[k.i];g.updateWorldMatrix(true,false);g.matrixWorld.decompose(k.p,k.q,sc);k.p.x*=wide;k.p.y*=wide;k.mode='take';h.mode='';h.on=-1;if(gun[k.i])continue;carried(h,k);h.p.copy(h.at);h.q.copy(h.aq);h.w.copy(h.wt);h.y1=GRIP;h.on=k.i;h.mode='take';}}
  // Where an arm comes from. how: 2: both hands: who hangs by his arms has his shoulders drawn up beside his ears: the arms go up past the face, not across the view; pulling himself up (b) he draws them down again. 1: by one hand, 0: an arm that carries nothing.
  const shoulder=(m,how,b=0)=>turned(sh.copy(Rg).multiplyScalar(m*(how===2?.235:how?.200:.225)).addScaledVector(UP,how===2?-.255+(.105-.05*b)*S.on:how?-.275:-.255).addScaledVector(F,how===1?.03:-.03),sh);
  function show(r,want,camera,st,dt){
    const w=r||want;if(!w){if(S.away<=0||!S.last){if(root.visible){root.visible=false;for(const h of hands)h.arm.show(false);}S.away=0;S.two=0;S.part=9;S.bars=false;return false;}S.away-=dt;}else S.away=.16;
    // (theirs: a hand that does something else just now: the revolver, a blow at the rock: not drawn here.)
    const theirs=[0,1].map(i=>{const s=st.hands[i].st;return s==='gun'||s==='bomb'||s==='rope'||!!r&&s==='wind';});
    camera.updateMatrixWorld();camera.getWorldQuaternion(inv).invert();const wide=wholeArm.wider(camera);root.scale.set(1/wide,1/wide,1);if(!root.visible){root.visible=true;take(wide,theirs);}
    if(w){way(w);S.last=w;}const q=S.last,main=q.main,m=main?1:-1,thick=q.thick||.032,brake=r?r.brake:0,gone=!w,bars=gone?S.bars:!!q.bars,one=S.one=gone?S.one:!!q.one;
    // Both hands on one pick: since when; and since when no more. lift: from the ground: both lift it up to the rope; else its hook is over the rope first, and the other hand comes to it.
    if(bars!==S.bars){S.bars=bars;if(bars){S.two=0;S.lift=!r&&!want.air;}else S.part=0;}else if(!gone){S.two+=dt;S.part+=dt;}
    const lies=bars&&(S.lift||S.two>.10),parts=!bars&&S.part<STOW;veils(r,camera);
    // ---------- the irons ----------
    // (As you take hold the rope is still higher than you reach: the pick stays in your hands, and in your view, till your body is up there.)
    const place=i=>{const l0=(lies?.86:1.20)+(r?.6*ease(.45,.9,r.t):0),g=r&&r.hand[i],P=r?g.P&&toEye({x:g.P.x,y:g.P.y+(g.up||0),z:g.P.z},camera,D):toEye({x:want.P.x,y:want.P.y+(lies?.08:.26)*(1-ease(.35,1,want.u)),z:want.P.z},camera,D);if(!P)return null;
      A.set(P.x,P.y+.25,P.z);const l=A.length();if(l>l0)P.set(0,-.25,0).addScaledVector(A,l0/l);
      if(lies&&S.lift){const k=1-ease(.50,.95,S.two),top=-P.z*.36*wide;if(k>0){if(P.y>top)P.y+=(top+(P.y-top)*.12-P.y)*k;C.set(m*.03,-.17,-.54);P.lerp(C,1-ease(.14,.44,S.two));}}return P;};
    for(const k of picks){const i=k.i,s=i?1:-1,act=gone?(i===main?'gone':bars?'away':'gone'):i===main?(lies?'bar':'hook'):bars||parts?'away':theirs[i]?'gun':r&&r.hand[i].on&&r.hand[i].P?'hook':r?'away':'rest';/* (rest: stays as it is, till its turn comes) */
      if(k.mode!==act){if(k.mode==='gun'){belt(s,k.p);k.p.y-=.3;}const from=k.mode;go(k,act,act==='gone'?.16:act==='away'?STOW+.03:act==='bar'?from==='hook'?REACH:.18:!r?.15:.24);}
      if(act==='bar'){const P=place(i);if(P)bar(P,m,S.tilt,S.twist,thick,k.at,k.aq);}
      else if(act==='hook'){const P=place(i);if(P){C.copy(P);shoulder(s,one?1:2,brake);hook(C,s,sh,thick,k.at,k.aq);}}
      else if(act==='rest'){k.at.copy(k.p0);k.aq.copy(k.q0);}else if(act==='gone'){k.at.copy(k.p0);k.at.x+=s*.10;k.at.y-=1.0;k.aq.copy(k.q0);}else{belt(s,k.at);k.at.y-=.3;k.aq.setFromEuler(E1.set(-.5,s*.4,s*-.3,'YXZ'));}
      come(k,dt);k.g.visible=!(theirs[i]&&!parts&&!gone)&&!(act==='away'&&k.t>=1);sc.set(k.i?K:-K,K,K);k.g.matrix.compose(k.p,k.q,sc);k.g.matrixWorldNeedsUpdate=true;}
    // ---------- the hands, and the arms behind them ----------
    // stow: with its own pick down to the belt; bar: at the handle; belt: from the handle down to the belt; carry: on its own pick.
    for(const h of hands){const i=h.i,s=h.m,mine=i===main,act=bars?mine||S.two>=STOW?'bar':h.on===i?'stow':'belt':!mine&&parts?'belt':'carry',on=act==='carry'?!theirs[i]:act!=='belt'||h.mode!=='';
      const own=picks[bars&&act==='bar'?main:i];h.g.visible=h.palm.visible=h.joint.visible=on;h.arm.show(on);if(!on){h.mode='';h.on=-1;continue;}
      const how=act==='stow'||act==='belt'?0:one?1:2;shoulder(s,how,brake);C.copy(sh);
      if(act==='belt'){belt(s,h.at);h.aq.setFromEuler(E1.set(-.6,s*.3,0,'YXZ'));h.wt.copy(h.at).add(A.set(s*.03,-.09,.03));}
      else if(act==='bar'&&lies){turned(UP,A).multiplyScalar(-.90);turned(F,B);A.addScaledVector(B,-.42).normalize();hold(h,own,mine?LOW:TOP,A,turned(UP,H).multiplyScalar(.25).addScaledVector(B,-1));}
      else if(act==='stow'||gone||own.mode==='rest')carried(h,own);
      else{Y.set(0,1,0).applyQuaternion(own.q);turned(Rg,H).multiplyScalar(s*.55).addScaledVector(A.copy(own.p).normalize(),-1);A.crossVectors(Y,H).normalize();if(A.x*s<0)A.negate();A.multiplyScalar(.72).addScaledVector(Y,-.69);hold(h,own,r&&r.haul?HIGH:GRIP,A,H);}
      // (A hand that holds a pick and goes on holding it stays on its handle, whatever that does meanwhile: it only turns round it, or slides along it. An empty one goes up to it from the belt, open, in one curve, and shuts round it.)
      const on_=act==='belt'?-1:own.i,key=act+(on_<0?'':on_)+(lies?'':'-');if(h.mode!==key){if(!h.mode){belt(s,h.p);h.q.setFromEuler(E1.set(-.6,s*.3,0,'YXZ'));h.w.copy(h.p).add(A.set(s*.03,-.09,.03));h.mode='belt';h.on=-1;}h.rel=h.on===on_&&on_>=0;go(h,key,act==='belt'||act==='stow'?STOW:h.rel?.22:mine?.14:REACH);h.far=!h.rel&&act==='bar';if(h.rel){dq.copy(own.q).invert();h.q0.premultiply(dq);h.w0.sub(h.p).applyQuaternion(dq);h.y0=h.y1;}h.on=on_;}
      if(h.rel&&h.t<1){h.t=min(1,h.t+dt/h.T);const e=ease(0,1,h.t);h.y1=mix(h.y0,h.y,e);h.p.copy(h.at).addScaledVector(Y.set(0,1,0).applyQuaternion(own.q),(h.y1-h.y)*K);h.q.copy(own.q).multiply(h.q0).slerp(h.aq,e);h.w.copy(h.w0).applyQuaternion(own.q).lerp(A.subVectors(h.wt,h.at),e).add(h.p);}
      else{come(h,dt);h.y1=h.y;if(h.t<1&&h.far){const o=sin(PI*h.t);A.set(s*.10*o,-.10*o,.02*o);h.p.add(A);h.w.add(A);}}h.f.open(h.far&&h.t<1?ease(0,.2,h.t)*(1-ease(.72,1,h.t)):h.on<0?.6:0);
      h.g.position.copy(h.p);h.g.quaternion.copy(h.q);h.g.scale.set(1,1,1);
      // The palm: from the wrist to the roots of the fingers.
      A.set(0,-.004,.0165*K+.0125).applyQuaternion(h.q).add(h.p);B.subVectors(A,h.w);const l=B.length();B.divideScalar(l||1);Z.set(0,0,1).applyQuaternion(h.q);Z.addScaledVector(B,-Z.dot(B)).normalize();X.crossVectors(B,Z);h.palm.position.copy(h.w);h.palm.quaternion.setFromRotationMatrix(bm.makeBasis(X,B,Z));h.palm.scale.set(1,l+.006,1);h.joint.position.copy(h.w);h.joint.quaternion.copy(h.palm.quaternion);
      // Two bones; the elbow outside and below, never before your eyes.
      A.subVectors(C,h.w);const L0=A.length()||1e-4,L=max(how===2?.40:.375,L0/1.96);A.divideScalar(L0);turned(Rg,B).multiplyScalar(s*(how===2?1:.45));turned(UP,D);B.addScaledVector(D,how===2?-.42:-.62);B.addScaledVector(A,-B.dot(A)).normalize();el.copy(h.w).addScaledVector(A,L0/2).addScaledVector(B,sqrt(max(0,L*L-L0*L0/4)));
      const deep=min(1,max(0,(.13-el.z)/.12)),edge=.20+max(0,-el.z)*.62;if(el.x*s<edge&&-el.z<.30)el.x+=(edge*s-el.x)*deep*(1-min(1,max(0,(-el.z-.18)/.12)));
      h.arm.set(camera,{hand:h.w,shoulder:C,elbow:el});}
    for(const a of arms.arms)if(!theirs[a.i]||st.hands[a.i].st==='gun'&&st.gun.rev/* (the revolver has a hand of its own) */)a.root.visible=false;return true;
  }
  return {S,eyes,show,root,parts:{picks,hands}};
}
