'use strict';
// The bomb (BOMB ROOM, bomb-room.js): few, but it kills everything near and blows the rock away.
// B takes it out or puts it back. A click lights it: it flashes and ticks faster and faster, and after exactly FUSE s
// it explodes, in the hand too. A second click throws it; it bounces off rock and rolls to rest.
// bombRules: the numbers and the pure rules; bombPouch: the bombs in hand and in the air, no drawing (both run in
// Node); bombArt: the model; bombHand: it in the hand; bombFx: flash, fire, dust and flying stone.
const bombRules = (() => {
  const {min,max,hypot,pow}=Math;
  // STOCK: bombs; FUSE: lit to explosion (s); TICKS in it, each gap RATIO times the one before; HOLE: the hole's
  // radius (m, roughly); KILL: every creature this near dies (m); PUSH: the player is flung this near (m);
  // SPEED: thrown at (m/s), GRAVITY on it (m/s2); SIZE: its radius (m).
  // BOUNCE: the part of its speed into the rock it comes back with, SLIDE: of its speed along it that it keeps; slower
  // than SOFT into the rock (m/s) it stays on it; ROLL: what rolling costs it (m/s2);
  // KNOCK: the bounce of bomb against bomb.
  const STOCK=3,FUSE=3,TICKS=16,RATIO=.87,HOLE=2.5,KILL=6,PUSH=8,SPEED=17,GRAVITY=16,SIZE=.13,BOUNCE=.5,SLIDE=.8,SOFT=1,ROLL=3,KNOCK=.8;
  const first=FUSE*(1-RATIO)/(1-pow(RATIO,TICKS));
  // The gaps between ticks (s): they add up to FUSE.
  const gaps=Array.from({length:TICKS},(_,i)=>first*pow(RATIO,i)),ticks=gaps.map((_,i)=>gaps.slice(0,i).reduce((a,b)=>a+b,0));
  // Which tick a bomb lit t seconds ago is on.
  function tick(t){let i=0;while(i<TICKS-1&&t>=ticks[i+1]-1e-9)i++;return i;}
  // Lit up: the first part of every gap.
  const flashes=t=>{const i=tick(t);return t-ticks[i]<gaps[i]*.45;};
  // Which hand takes the bomb: on the wall as the handgun does (climbRules.draws: the free or the lower one); else the left,
  // or the right if the left has the handgun. Never the hand with a rope (rope-stick.js).
  function takes(mode,hands){
    const [a,b]=hands,i=mode==='free'?a.st==='rope'||a.st==='gun'&&b.st!=='rope'?1:0:mode==='mantle'?-1:climbRules.draws(hands);
    return i>=0&&hands[i].st==='rope'?-1:i;
  }
  // How a blast at c throws a body whose middle is at p: [vx, vy, vz], or null if it is too far.
  function push(c,p){
    let x=p.x-c.x,z=p.z-c.z;const y=p.y-c.y,d=hypot(x,y,z);if(d>PUSH)return null;
    const k=1-d/PUSH,h=hypot(x,z);if(h<.05){x=0;z=1;}else{x/=h;z/=h;}
    const out=(3+10*k)*max(.35,min(1,h/max(.5,d)));
    return [x*out,3.5+5*k,z*out];
  }
  const kills=(c,q)=>hypot(q[0]-c.x,q[1]-c.y,q[2]-c.z)<=KILL;
  return {STOCK,FUSE,TICKS,RATIO,HOLE,KILL,PUSH,SPEED,GRAVITY,SIZE,BOUNCE,SLIDE,SOFT,ROLL,KNOCK,gaps,ticks,tick,flashes,takes,push,kills};
})();

// o: {stock: bombs to start with (Infinity: they never run out; none: STOCK), F: the rock, hands(): the climber's hands, mode(): 'free', 'hang'.., aim(): {x,y,z, dx,dy,dz}: the eye and the view,
// wind(): the wind wall (wind-wall.js) or nothing, on(event,data): 'out', 'away', 'none', 'light', 'tick' {k: 0..1 of the fuse}, 'throw', 'bounce' {at, v: how hard, m/s}, 'boom' {at, held}}.
function bombPouch(o){
  const R=bombRules,{hypot,ceil,max}=Math,stock=o.stock||R.STOCK,emit=(e,d)=>o.on&&o.on(e,d||{});
  // hand: the one with the bomb (-1: none); t: since it was lit; out: since it was taken out. air: thrown ones.
  const S={left:stock,hand:-1,lit:false,t:0,out:0,air:[]};
  const letGo=()=>{const h=S.hand>=0&&o.hands()[S.hand];S.hand=-1;S.lit=false;if(h&&h.st==='bomb')climbRules.rest(h,.1);};
  function key(){
    if(S.hand>=0){if(S.lit)return null;letGo();emit('away');return 'away';}
    if(!S.left){emit('none');return 'none';}
    const i=R.takes(o.mode(),o.hands());if(i<0)return null;
    Object.assign(S,{hand:i,lit:false,t:0,out:0});claim();emit('out',{hand:i});return 'out';
  }
  // The hand is the bomb's; a pick in it is taken out of the wall.
  function claim(){const h=o.hands()[S.hand];if(h.st!=='bomb'){climbRules.rest(h,0);h.st='bomb';}}
  // Where a bomb in the hand is.
  function held(){const a=o.aim(),s=S.hand?.2:-.2,l=hypot(a.dx,a.dz)||1;return {x:a.x+a.dx*.45-a.dz/l*s,y:a.y+a.dy*.45-.2,z:a.z+a.dz*.45+a.dx/l*s};}
  function click(){
    if(S.hand<0)return null;
    if(!S.lit){S.lit=true;S.t=0;S.left--;emit('light');emit('tick',{k:0});return 'light';}
    const a=o.aim(),q=held();if(o.F(q.x,q.y,q.z)<R.SIZE)Object.assign(q,{x:a.x,y:a.y-.1,z:a.z});
    S.air.push({...q,vx:a.dx*R.SPEED,vy:a.dy*R.SPEED+1.5,vz:a.dz*R.SPEED,t:S.t});
    letGo();emit('throw');return 'throw';
  }
  // All bombs in the air together, in steps too short to pass through rock or each other.
  function fly(dt){
    const A=S.air,W=o.wind&&o.wind();let q=0;for(const b of A){b.vy-=R.GRAVITY*dt;if(W)W.thing(b,b,dt);q=max(q,hypot(b.vx,b.vy,b.vz));}
    const n=max(1,ceil(q*dt/.06));
    for(let i=0;i<n;i++){
      for(const b of A)move(b,dt/n);
      for(let j=1;j<A.length;j++)for(let k=0;k<j;k++)knock(A[k],A[j]);
    }
  }
  function move(b,dt){
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    const d=o.F(b.x,b.y,b.z);if(d>=R.SIZE)return;
    const e=.07,x=o.F(b.x+e,b.y,b.z)-o.F(b.x-e,b.y,b.z),y=o.F(b.x,b.y+e,b.z)-o.F(b.x,b.y-e,b.z),z=o.F(b.x,b.y,b.z+e)-o.F(b.x,b.y,b.z-e),l=hypot(x,y,z)||1;
    const m=[x/l,y/l,z/l],k=R.SIZE-d;b.x+=m[0]*k;b.y+=m[1]*k;b.z+=m[2]*k;
    const into=-(b.vx*m[0]+b.vy*m[1]+b.vz*m[2]);if(into<=0)return;
    // The speed along the rock, then what is left of both.
    const v=[b.vx+into*m[0],b.vy+into*m[1],b.vz+into*m[2]],s=hypot(...v),hard=into>R.SOFT,g=hard?R.SLIDE:max(0,1-R.ROLL*dt/(s||1)),back=hard?into*R.BOUNCE:0;
    b.vx=v[0]*g+m[0]*back;b.vy=v[1]*g+m[1]*back;b.vz=v[2]*g+m[2]*back;
    if(hard)emit('bounce',{at:b,v:into});
  }
  // Two bombs that touch: iron on iron, the one hit is knocked away with most of the other's speed.
  function knock(a,b){
    let x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;const d=hypot(x,y,z),gap=2*R.SIZE-d;if(gap<=0)return;
    if(d<1e-6){x=0;y=1;z=0;}else{x/=d;y/=d;z/=d;}
    const h=gap/2;a.x-=x*h;a.y-=y*h;a.z-=z*h;b.x+=x*h;b.y+=y*h;b.z+=z*h;
    const v=(a.vx-b.vx)*x+(a.vy-b.vy)*y+(a.vz-b.vz)*z;if(v<=0)return;
    const J=v*(1+R.KNOCK)/2;a.vx-=x*J;a.vy-=y*J;a.vz-=z*J;b.vx+=x*J;b.vy+=y*J;b.vz+=z*J;
    if(v>R.SOFT)emit('bounce',{at:b,v});
  }
  // The clock of one lit bomb: true when it goes off.
  function burn(b,dt){
    const i=R.tick(b.t);b.t+=dt;
    if(b.t>=R.FUSE-1e-9)return true;
    const j=R.tick(b.t);if(j>i)emit('tick',{k:b.t/R.FUSE,at:b===S?null:b});
    return false;
  }
  function step(dt){
    if(S.hand>=0){claim();S.out+=dt;}
    fly(dt);
    const off=[];
    if(S.lit&&burn(S,dt)){const at=held();letGo();off.push({at,held:true});}
    S.air=S.air.filter(b=>burn(b,dt)?(off.push({at:{x:b.x,y:b.y,z:b.z},held:false}),false):true);
    for(const q of off){
      emit('boom',q);
      // The blast throws the other bombs away.
      for(const b of S.air){const v=R.push(q.at,b);if(v){b.vx+=v[0];b.vy+=v[1];b.vz+=v[2];}}
    }
  }
  function reset(){letGo();Object.assign(S,{left:stock,t:0,out:0,air:[]});}
  return {state:S,key,click,step,reset,held};
}

// ---------- the model (browser only) ----------
// A black iron ball with a band, a cap and a fuse. set(t): lit for t s (or -1): it flashes, the spark burns down the fuse.
function bombArt(r=bombRules.SIZE){
  const {sin,max,random}=Math,g=new THREE.Group(),glow={value:0};
  const mat=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Vector3(...c)},glow},
    vertexShader:'varying vec3 n,v;void main(){vec4 e=modelViewMatrix*vec4(position,1.);v=-e.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*e;}',
    fragmentShader:`varying vec3 n,v;uniform vec3 c;uniform float glow;void main(){vec3 N=normalize(n),V=normalize(v);
      float l=max(0.,dot(N,normalize(vec3(-.5,.8,.4)))),s=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.4,.8,.45)))),18.),e=pow(1.-max(0.,dot(N,V)),2.5);
      vec3 a=c*(.35+.8*l)+vec3(.8,.85,.95)*s*.75+vec3(.28,.32,.4)*e;
      gl_FragColor=vec4(mix(a,vec3(1.,.2,.07)*(.75+.7*max(0.,dot(N,V))),glow*.9),1.);}`});
  const iron=mat([.13,.14,.17]),brass=mat([.72,.5,.2]),cord=mat([.75,.66,.45]);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r,14,10),iron),new THREE.Mesh(new THREE.TorusGeometry(r*1.01,r*.09,5,18).rotateX(Math.PI/2),brass));
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(r*.3,r*.36,r*.35,8),brass);cap.position.y=r*1.08;g.add(cap);
  const path=new THREE.CatmullRomCurve3([[0,1.2,0],[.05,1.6,0],[.35,1.85,.1],[.75,1.8,.15]].map(p=>new THREE.Vector3(...p).multiplyScalar(r))),FUSE=new THREE.TubeGeometry(path,10,r*.07,5);
  const fuse=new THREE.Mesh(FUSE,cord),n=FUSE.index.count;g.add(fuse);
  const spark=new THREE.Group();
  for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(r*[.2,.13,.1][i]),new THREE.MeshBasicMaterial({color:[0xfff3c8,0xffb040,0xff7a20][i],blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));spark.add(m);}
  g.add(spark);
  return {group:g,set(t){
    const on=t>=0,k=on?t/bombRules.FUSE:0;glow.value=on&&bombRules.flashes(t)?1:0;spark.visible=on;
    FUSE.setDrawRange(0,Math.ceil(n*(1-k*.9)/30)*30);
    if(!on)return;
    path.getPointAt(max(0,1-k*.9),spark.position);
    spark.children.forEach((m,i)=>{m.position.set((random()-.5)*r*.5*i,(random()-.3)*r*.5*i,(random()-.5)*r*.5*i);m.rotation.set(random()*6,random()*6,0);m.scale.setScalar(1+random()+k*.6);});
  }};
}

// The bomb in a gloved hand, in the view's layer; mirrored for the left hand. step(S,i,dt): S: the pouch's state.
function bombHand(layer){
  const {min,max,sin,PI}=Math,root=new THREE.Group(),hand=new THREE.Group(),art=bombArt(.052);
  const part=(name,geos,color)=>{
    const positions=[],normals=[],indices=[];
    for(const g of geos){const b=positions.length/3;positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);for(const i of g.index.array)indices.push(b+i);g.dispose();}
    return buildPart({name,positions,normals,indices,color,emissive:0,metalness:.05,roughness:.9},{value:0},true);
  };
  const box=(w,h,d,x,y,z,rx=0,rz=0)=>new THREE.BoxGeometry(w,h,d).rotateX(rx).rotateZ(rz).translate(x,y,z);
  hand.add(part('bombGlove',[box(.085,.02,.09,0,0,0)],0x404349),
    part('bombFingers',[0,1,2,3].map(i=>box(.017,.05,.017,-.03+.02*i,.022,-.05,-.35)).concat([box(.017,.05,.02,.05,.022,.004,0,-.4)]),0x5c6067),
    part('bombSleeve',[new THREE.CylinderGeometry(.03,.038,.5,8).rotateX(PI/2).translate(0,-.012,.3)],0x80848c));
  art.group.position.set(0,.058,-.005);hand.add(art.group);hand.rotation.set(.3,-.2,.04);
  root.add(hand);layer.add(root);root.visible=false;
  let up=0,side=0;
  return {root,step(S,bob,clock,dt){
    if(S.hand>=0){if(S.hand!==side){side=S.hand;up=0;}up=min(1,up+dt*(S.out>.08?5:0));}else up=max(0,up-dt*9);
    root.visible=up>0&&S.hand>=0;if(!root.visible)return;
    const e=1-up*up*(3-2*up),j=S.lit?S.t/bombRules.FUSE*.004:0;
    hand.position.set(.17+(Math.random()-.5)*j,-.19-.3*e+bob+.003*sin(clock*1.9),-.44+(Math.random()-.5)*j);
    root.scale.x=side?1:-1;art.set(S.lit?S.t:-1);
  }};
}

// ---------- the explosion (browser only) ----------
// F: the rock, for what bounces on it; wind: as the pouch's. boom(at,o), rubble(at,n,o), dust(at,n,o), flash 0..1 on the screen, light: {at, k} for the rock's shader.
function bombFx(scene,F,wind){
  const {random,min,max,hypot,exp}=Math,V=THREE.Vector3,N=320,D=170;
  // Flying stone: bounces, lies a while, shrinks away.
  const geo=new THREE.IcosahedronGeometry(1,0),P=geo.attributes.position;
  {const m=new Map();for(let i=0;i<P.count;i++){const k=[0,1,2].map(j=>P.array[i*3+j].toFixed(2)).join();if(!m.has(k))m.set(k,.65+random()*.6);const s=m.get(k);P.setXYZ(i,P.getX(i)*s,P.getY(i)*s,P.getZ(i)*s);}geo.computeVertexNormals();}
  const tint=new THREE.InstancedBufferAttribute(new Float32Array(N*3),3);geo.setAttribute('tint',tint);
  const mesh=new THREE.InstancedMesh(geo,new THREE.ShaderMaterial({
    vertexShader:'attribute vec3 tint;varying vec3 n,c;void main(){c=tint;n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 n,c;void main(){vec3 N=normalize(n);gl_FragColor=vec4(c*(.42+.62*max(0.,dot(N,normalize(vec3(-.4,.85,.3))))),1.);}'}),N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);
  const bits=Array.from({length:N},()=>({t:9,life:0,p:new V(),v:new V(),q:new THREE.Quaternion(),w:new V(),s:0,rest:false}));
  let next=0;
  const STONE=[.62,.55,.44],METAL=[.2,.22,.27];
  function rubble(at,n,o={}){
    for(let i=0;i<n;i++){
      const k=next++%N,b=bits[k],sp=o.spread??.5,v=o.speed??7;
      b.p.set(at.x+(random()-.5)*2*sp,at.y+(random()-.5)*2*(o.tall??sp),at.z+(random()-.5)*2*sp);
      if(F(b.p.x,b.p.y,b.p.z)<.05)b.p.set(at.x,at.y,at.z);
      b.v.set(random()-.5,random()-.35,random()-.5).normalize().multiplyScalar(v*(.35+random()*.9));if(o.n)b.v.addScaledVector(o.n,v*.5);
      b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(22);b.s=(o.size??.09)*(.35+random()**2*1.6);
      b.t=0;b.life=(o.life??5)*(.6+random()*.7);b.rest=false;
      const c=o.tint||(random()<.3?METAL:STONE),f=.75+random()*.45;tint.setXYZ(k,c[0]*f,c[1]*f,c[2]*f);
    }
    tint.needsUpdate=true;
  }
  // Dust: soft discs that swell and thin out.
  const dp=new Float32Array(D*3),dc=new Float32Array(D*4),ds=new Float32Array(D),dd=Array.from({length:D},()=>({t:9,life:1,v:new V(),s:1,a:0}));
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));dg.setAttribute('tint',new THREE.BufferAttribute(dc,4));dg.setAttribute('size',new THREE.BufferAttribute(ds,1));
  const smoke=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:{fine:typeof shaders!=='undefined'&&shaders.uniforms.fine||{value:1}},transparent:true,depthWrite:false,
    vertexShader:'uniform float fine;attribute vec4 tint;attribute float size;varying vec4 c;void main(){c=tint;vec4 e=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;gl_PointSize=fine*min(130.,193.*size/max(.4,-e.z));c.a*=smoothstep(.3,1.6,-e.z);}',
    fragmentShader:'varying vec4 c;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.||c.a<.01)discard;gl_FragColor=vec4(c.rgb*(1.08-.3*q.y*.5),c.a*(1.-r)*(1.-r*.4));}'}));
  smoke.frustumCulled=false;smoke.renderOrder=3;scene.add(smoke);
  let dn=0;
  function dust(at,n,o={}){
    for(let i=0;i<n;i++){
      const k=dn++%D,b=dd[k],sp=o.spread??.6;dp[k*3]=at.x+(random()-.5)*2*sp;dp[k*3+1]=at.y+(random()-.5)*2*(o.tall??sp);dp[k*3+2]=at.z+(random()-.5)*2*sp;
      b.v.set(random()-.5,random()-.4,random()-.5).normalize().multiplyScalar((o.speed??4)*(.3+random()));if(o.n)b.v.addScaledVector(o.n,(o.speed??4)*.5);
      b.t=0;b.life=(o.life??1.7)*(.6+random()*.7);b.s=(o.size??1)*(.6+random()*.8);b.a=o.alpha??.42;
      const f=.8+random()*.35,c=o.tint||[.5,.46,.4];dc[k*4]=c[0]*f;dc[k*4+1]=c[1]*f;dc[k*4+2]=c[2]*f;
    }
  }
  // The fire: a ball of flame, torn to pieces as it goes out.
  const fu={k:{value:0},seed:{value:0}},fire=new THREE.Mesh(new THREE.IcosahedronGeometry(1,3),new THREE.ShaderMaterial({uniforms:fu,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'varying vec3 q,n,v;void main(){q=position;vec4 e=modelViewMatrix*vec4(position,1.);v=-e.xyz;n=normalMatrix*normalize(position);gl_Position=projectionMatrix*e;}',
    fragmentShader:`varying vec3 q,n,v;uniform float k,seed;
      float f(vec3 p){return sin(p.x*5.+sin(p.y*7.+seed)*1.4)*sin(p.y*6.+sin(p.z*5.)*1.6)*sin(p.z*7.+p.x*3.+seed);}
      void main(){float a=f(q+seed)*.5+f(q*2.3)*.35+.5,h=a-k*1.15+.35;if(h<.05)discard;
        float c=abs(dot(normalize(n),normalize(v)));vec3 col=mix(vec3(.75,.12,.02),vec3(1.,.55,.12),smoothstep(.05,.45,h));col=mix(col,vec3(1.,.95,.75),smoothstep(.45,.85,h)*(1.-k));
        gl_FragColor=vec4(col*1.15,smoothstep(0.,.3,h)*(.45+.55*c)*(1.-k*k));}`}));
  fire.visible=false;fire.renderOrder=4;scene.add(fire);
  const light={at:new V(),k:0};let flash=0,burn=9;
  function boom(at,o={}){
    burn=0;fire.position.set(at.x,at.y,at.z);fu.seed.value=random()*50;light.at.copy(at);light.k=1;
    flash=max(flash,o.flash??1);
    rubble(at,120,{speed:11,spread:1.2,size:.12,life:6});dust(at,56,{speed:8,spread:1.4,size:2.8,life:2.8,alpha:.55,tint:[.62,.57,.49]});
    dust(at,14,{speed:2.5,spread:1,size:3,life:1.8,tint:[.2,.18,.17],alpha:.6});
  }
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V(),ax=new V();
  function step(dt){
    flash*=exp(-dt*6);if(flash<.01)flash=0;light.k*=exp(-dt*5);
    burn+=dt;const k=min(1,burn/.55);fire.visible=k<1;fu.k.value=k;fire.scale.setScalar(.6+2.9*(1-(1-min(1,burn/.22))**2)+k*.5);
    const W=wind&&wind();let n=0;
    for(let i=0;i<N;i++){
      const b=bits[i];if(b.t>=b.life){m.makeScale(0,0,0);mesh.setMatrixAt(i,m);continue;}
      n++;b.t+=dt;
      if(!b.rest){
        b.v.y-=17*dt;if(W)W.thing(b.p,b.v,dt);b.p.addScaledVector(b.v,dt);
        const l=b.w.length();if(l>.01)b.q.premultiply(q.setFromAxisAngle(ax.copy(b.w).divideScalar(l),l*dt));
        const {x,y,z}=b.p,d=F(x,y,z),r=b.s*.6;
        if(d<r){
          const e=.08;ax.set(F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)).normalize();
          b.p.addScaledVector(ax,min(.4,r-d));const vn=b.v.dot(ax);if(vn<0){b.v.addScaledVector(ax,-1.35*vn);b.v.multiplyScalar(.62);b.w.multiplyScalar(.5);}
          if(b.v.lengthSq()<.5&&ax.y>.5)b.rest=true;
        }
      }else if(F(b.p.x,b.p.y,b.p.z)>b.s+.15){b.rest=false;b.v.set(0,0,0);}
      mesh.setMatrixAt(i,m.compose(b.p,b.q,s.setScalar(b.s*min(1,(b.life-b.t)/.5))));
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.visible=n>0;let any=false;
    for(let i=0;i<D;i++){
      const b=dd[i];if(b.t>=b.life){dc[i*4+3]=0;continue;}
      any=true;b.t+=dt;const u=min(1,b.t/b.life),g=exp(-dt*2.6);b.v.multiplyScalar(g);b.v.y+=dt*.25;
      dp[i*3]+=b.v.x*dt;dp[i*3+1]+=b.v.y*dt;dp[i*3+2]+=b.v.z*dt;ds[i]=b.s*(.5+1.1*Math.sqrt(u));dc[i*4+3]=b.a*(1-u)*min(1,b.t/.06);
    }
    smoke.visible=any;for(const a of ['position','tint','size'])dg.attributes[a].needsUpdate=true;
  }
  function clear(){for(const b of bits)b.t=b.life=0;for(const b of dd)b.t=b.life=0;flash=light.k=0;burn=9;}
  clear();step(0);
  return {boom,rubble,dust,step,clear,light,get flash(){return flash;}};
}
