'use strict';
// THE WIND RING, as seen (browser only): the same wind as the wall's and the horse's: pale threads of air, dust, leaves. ringArt(scene, look, rings) -> {view(camera, dt, {S, list, p, course, night})}: ring-play.js calls it once a picture.
// look: the level's (level.look: U, common with tex() and haze(colour, place), lightsGLSL with lamps(place, normal)). Of each ring: its stone (ringStone), its air, the light threads that rise out of it the way it throws; where you come down a second stone,
// and a ring that is there only as you come; while you fly: the river of wind you fly in: threads and leaves along your way, before you and beside you.
function ringArt(scene,look,rings){
  const R=ringRules,V3=THREE.Vector3,M4=THREE.Matrix4,{sin,cos,min,max,abs,hypot,exp,floor,PI}=Math,TAU=2*PI;
  let seed=2612;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  // Everything in it repeats after 8 turns: speeds are eighths.
  const ROUND=8*TAU,eighth=(a,b)=>Math.round(A(a,b)*8)/8;
  const MIX={transparent:true,depthWrite:false,side:THREE.DoubleSide},QUAD=[-1,-1,0,1,-1,0,-1,1,0,1,1,0],TWO=[0,1,2,1,3,2];
  const many=(n,corners,id,of)=>{const g=new THREE.InstancedBufferGeometry(),a=new Float32Array(n*4),b=new Float32Array(n*4);g.setAttribute('position',new THREE.Float32BufferAttribute(corners,3));g.setIndex(id);
    for(let i=0;i<n;i++){const [x,y]=of(i/n,i);a.set(x,i*4);b.set(y,i*4);}g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('b',new THREE.InstancedBufferAttribute(b,4));g.instanceCount=n;return g;};
  const strip=n=>{const p=[],id=[];for(let i=0;i<=n;i++)p.push(i/n,-1,0,i/n,1,0);for(let i=0;i<n;i++)id.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);return [p,id];};
  const TONES=[[.40,.50,.14],[.55,.56,.20],[.70,.52,.20],[.62,.34,.13],[.33,.42,.13]],toned=(g,n)=>{const k=new Float32Array(n*3);for(let i=0;i<n;i++)k.set(TONES[floor(rnd()*TONES.length)].map(v=>v*A(.8,1.2)),i*3);g.setAttribute('tone',new THREE.InstancedBufferAttribute(k,3));return g;};
  // night: 0 day, 1 night: then dust is dark and only the threads have a little light of their own.
  const night={value:0},wind={value:0};
  const TINT=`uniform float night;
    // Air: k: from brown dust to a pale thread; own: how much light of its own at night.
    vec3 air(float k,float own){vec3 c=mix(vec3(.66,.56,.41),vec3(1.,.975,.89),k);return c*mix(1.,.16+.62*own,night);}`;

  // ---------- the air of a ring ----------
  // M: its frame (z: the way it throws), run: how far it has turned (rad), live: how much of it is there, drawn: how far it is drawn out before it, deep: how many metres that is, hot: it winds up.
  const RING=look.common+TINT+`uniform mat4 M;uniform float run,live,drawn,deep,hot;
    // th: round it, r: from its middle, z: ahead; s: how far along the funnel this thread lies.
    vec3 ring(float th,float r,float z,float s){float d=drawn*s;r*=(1.+.55*(1.-live)*(1.-live))*mix(1.,.34,1.-(1.-d)*(1.-d));return (M*vec4(cos(th)*r,sin(th)*r,z+deep*d*d*.5+deep*d*.5,1.)).xyz;}`;
  // Bands: broad and soft; lines: fine. None goes all round; each lies in a plane of its own, a little aslant; they are closest together at the rim.
  const BANDS=96,LINES=190,threads=(()=>{
    const [p,id]=strip(26),n=BANDS+LINES,c=new Float32Array(n*4),g=many(n,p,id,(_,i)=>{
      const band=i<BANDS,wide=i<26,inner=!band&&i>n-26,rim=1-rnd()**2.2;
      // a: where, how far off its circle, round the stream, how fast; b: how long (rad), how wide (m), dice, how far along the funnel.
      return [[A(0,TAU),inner?A(-1.4,-.5):-.46+.80*rim+(rnd()<.10?A(.1,.45):0),A(0,TAU),eighth(.75,1.4)],[wide?A(1.6,3.4):band?A(.9,2.4):inner?A(.5,1.2):A(.5,2.2),wide?A(.30,.52):band?A(.10,.26):A(.006,.017),rnd(),A(0,1)**.8]];});
    // c: how far its plane is tipped (rad), which way, how flat its circle is, band or not.
    for(let i=0;i<n;i++)c.set([A(-.17,.17),A(0,TAU),A(-.045,.045),i<BANDS?1:0],i*4);g.setAttribute('c',new THREE.InstancedBufferAttribute(c,4));return g;
  })();
  const VTHREAD=`attribute vec4 a,b,c;varying vec2 u;varying vec4 q;varying vec3 w;
    void main(){
      float x=position.x,th=a.x+run*a.w-(1.-x)*b.x,e=th-c.y,ph=a.z+x*b.x*1.1+run*.35,r=(${R.WIDE.toFixed(1)}+a.y+.07*cos(ph))*(1.+c.z*cos(2.*e)),z=r*c.x*sin(e)+.13*sin(ph)*(1.+drawn);
      // (It lives: each thread wavers; it breathes.)
      r+=.05*sin(th*3.+b.z*40.+t*2.3)+.05*sin(t*1.6);vec3 m=ring(th,r,z,b.w),d=ring(th+.02,r,z,b.w)-m;w=m;vec3 v=m-cameraPosition;float far=length(v),wide=max(b.y*(1.-.45*drawn*b.w),far*.00062);
      w+=normalize(cross(d,v))*position.y*wide;u=vec2(x,position.y);q=vec4(b.z,c.w,min(1.,b.y/wide),b.x*r);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const FTHREAD=`varying vec2 u;varying vec4 q;varying vec3 w;
    void main(){float e=sin(3.14159*pow(u.x,.75)),s=1.-u.y*u.y,far=length(w-cameraPosition),o,k;
      if(q.y>.5){float n=tex(vec2(u.x*q.w*.13+q.x*9.,u.y*.10+q.x*5.)).r*.58+tex(vec2(u.x*q.w*.37+q.x*3.,u.y*.34+q.x)).a*.42;o=e*s*s*smoothstep(.34,.66,n)*(.50+.30*hot);k=.05+.95*smoothstep(.36,.58,n+.34*(q.x-.5));}
      else{o=e*e*s*(.66+.3*hot)*(.45+.55*smoothstep(.3,.62,tex(vec2(u.x*q.w*.2+q.x*7.,q.x)).r));k=.80+.2*q.x;}
      o*=live*q.z*smoothstep(.25,1.1,far);if(o<.006)discard;gl_FragColor=vec4(haze(air(k,1.-q.y*.6),w),o);}`;
  const flakes=toned(many(74,QUAD,TWO,i=>{const blade=i<.4;return [[A(0,TAU),A(-.35,.62)*(rnd()<.2?1.8:1),A(-.5,.5),eighth(.45,1.05)],[blade?A(.08,.15):A(.06,.11),blade?A(.009,.015):A(.028,.05),rnd(),rnd()]];}),74);
  const VLEAF=`attribute vec4 a,b;attribute vec3 tone;varying vec3 c;varying vec2 u;varying float k;varying vec3 w;
    void tumble(vec3 m,vec3 d){float n=t*(5.+7.*b.z)+b.w*40.,o=t*(3.+5.*b.w)+b.z*40.;vec3 e=normalize(vec3(-d.z*cos(o),sin(o),d.x*cos(o))+1e-4),x=normalize(d*cos(n)+cross(e,d)*sin(n)),y=cross(x,e);w=m+x*position.x*b.x+(e*cos(o*.7)+y*sin(o*.7))*position.y*b.y;u=position.xy;c=tone*(.70+.60*abs(cross(x,e).y))*mix(1.,.22,night);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const FLEAF=`varying vec3 c;varying vec2 u;varying float k;varying vec3 w;void main(){float e=1.-u.x*u.x;if(abs(u.y)>e||k<.02)discard;gl_FragColor=vec4(haze(c*(abs(u.y)<.16?1.25:1.),w),min(1.,k*1.5));}`;
  const material=(vertexShader,fragmentShader,uniforms,more={})=>new THREE.ShaderMaterial({...MIST(),vertexShader,fragmentShader,uniforms:{...look.U,night,...uniforms},...more});function MIST(){return MIX;}
  const add=(g,m,order)=>{const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.renderOrder=order;q.matrixAutoUpdate=false;scene.add(q);return q;};
  function whirl(){
    const U={M:{value:new M4()},run:{value:0},live:{value:0},drawn:{value:0},deep:{value:9},hot:{value:0}},
      l=[add(threads,material(RING+VTHREAD,RING+FTHREAD,U),12),
        add(flakes,material(RING+VLEAF+`void main(){float th=a.x+run*a.w,r=${R.WIDE.toFixed(1)}+a.y+.12*sin(t*1.7+b.w*30.),s=b.z;vec3 m=ring(th,r,a.z+.15*sin(t*1.3+b.z*30.),s),n=ring(th+.03,r,a.z,s);k=live*smoothstep(.2,.7,length(m-cameraPosition));tumble(m,normalize(n-m));}`,look.common+FLEAF,U),13)];
    return {U,show(on){for(const q of l)q.visible=on;}};
  }

  // ---------- the threads of light over it: the way it throws you; that is what you see of it from afar ----------
  const N=9,FAR=62,rays=(()=>{const [p,id]=strip(40);return many(11,p,id,i=>[[A(0,TAU),A(.55,1.15),A(.6,1),rnd()],[A(.010,.03),rnd(),A(.75,1.25),rnd()]]);})();
  function beam(){
    const way={value:Array.from({length:N},()=>new V3())},live={value:1},hot={value:0},run={value:0};
    const m=add(rays,material(look.common+TINT+`uniform vec3 way[${N}];uniform float run,live;attribute vec4 a,b;varying vec2 u;varying vec3 w;varying float s,thin;
      vec3 on(float x){x=clamp(x,0.,.9999)*${N-1}.;int i=int(x);float f=x-float(i);vec3 p=way[max(i-1,0)],q=way[i],r=way[i+1],z=way[min(i+2,${N-1})];return .5*(2.*q+(r-p)*f+(2.*p-5.*q+4.*r-z)*f*f+(3.*q-p-3.*r+z)*f*f*f);}
      vec3 at(float x){vec3 c=on(x),d=normalize(on(x+.01)-on(x-.01)+1e-5),r=normalize(cross(d,vec3(0.,1.,0.))+1e-4),y=cross(r,d);float n=a.x+x*(3.+3.*b.y)*b.z-run*a.z*.5,R=mix(${R.WIDE.toFixed(1)}*a.y,.35+.9*b.w,smoothstep(0.,.5,x))+.12*sin(x*17.+t*1.4+b.y*30.);return c+(r*cos(n)+y*sin(n))*R;}
      void main(){float x=position.x*a.z;w=at(x);vec3 v=w-cameraPosition,d=at(x+.012)-w;float far=length(v),wide=max(b.x,far*.00085);thin=mix(1.,b.x/wide,.55);w+=normalize(cross(d,v))*position.y*wide;u=vec2(position.x,position.y);s=b.y;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      look.common+TINT+`uniform float live,hot,run;varying vec2 u;varying vec3 w;varying float s,thin;void main(){float far=length(w-cameraPosition),f=fract(u.x*1.6-t*(.16+.10*s)-s*7.-run*.03*hot),e=smoothstep(0.,.10,u.x)*pow(1.-u.x,1.3),g=exp(-f*3.4)*smoothstep(0.,.05,f);
        float o=(1.-u.y*u.y)*e*(.20+.95*g+.35*hot)*live*thin*smoothstep(1.2,5.,far)*.80;if(o<.006)discard;gl_FragColor=vec4(mix(haze(air(1.,1.),w),air(1.,1.),.55),o);}`,{way,live,hot,run}),11);
    return {m,way:way.value,live,hot,run};
  }

  // ---------- dust that goes round low over its stone ----------
  const low=many(30,QUAD,TWO,()=>[[A(0,TAU),A(.8,2.9),A(.1,.5),eighth(.3,.7)],[A(.35,.9),rnd(),0,0]]);
  function mist(){
    const U={M:{value:new M4()},run:{value:0},live:{value:1},hot:{value:0}};
    add(low,material(look.common+'uniform mat4 M;uniform float run;attribute vec4 a,b;varying vec2 u;varying vec3 w;varying float s;void main(){float n=a.x+run*a.w;vec3 c=(M*vec4(cos(n)*a.y,a.z,sin(n)*a.y,1.)).xyz,v=normalize(c-cameraPosition),x=normalize(cross(v,vec3(0.,1.,0.)));u=position.xy;s=b.y;w=c+(x*u.x*1.5+cross(x,v)*u.y*.8)*b.x;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      look.common+TINT+'uniform float live,hot,run;varying vec2 u;varying vec3 w;varying float s;void main(){float r=dot(u,u);if(r>1.)discard;float b=s*6.+run*.2,k;mat2 m=mat2(cos(b),sin(b),-sin(b),cos(b));vec2 g=m*u*.17+s*9.;k=tex(g).r*.6+tex(g*2.7).r*.4;float o=smoothstep(.36,.62,k+.14-.3*r)*(1.-r)*(.16+.34*hot)*live*smoothstep(.6,2.4,length(w-cameraPosition));if(o<.005)discard;gl_FragColor=vec4(haze(air(.35+.4*u.y+.5*(k-.4),0.),w),o);}',U),10);
    return U;
  }

  // ---------- the river of wind you fly in ----------
  // It lies along your way: PTS places of it, STEP m apart, the first BACK m behind you; every thread stays where it is in the air: you go by. dist: how far you have come (m).
  const PTS=30,STEP=6,BACK=24,LONG=(PTS-1)*STEP,river=(()=>{
    const U={path:{value:Array.from({length:PTS},()=>new V3())},dist:{value:0},live:{value:0},fast:{value:0}},[p,id]=strip(14);
    const PATH=look.common+TINT+`uniform vec3 path[${PTS}];uniform float dist,live,fast;
      vec3 on(float m){float x=clamp((m+${BACK}.)/${STEP}.,0.,${PTS-1.001});int i=int(x);float f=x-float(i);vec3 p=path[max(i-1,0)],q=path[i],r=path[i+1],z=path[min(i+2,${PTS-1})];return .5*(2.*q+(r-p)*f+(2.*p-5.*q+4.*r-z)*f*f+(3.*q-p-3.*r+z)*f*f*f);}
      // m metres before you, r off the way, n round it.
      vec3 off(float m,float r,float n){vec3 c=on(m),d=normalize(on(m+1.)-on(m-1.)+1e-5),x=normalize(cross(d,vec3(0.,1.,0.))+1e-4);return c+(x*cos(n)+cross(x,d)*sin(n))*r;}
      float comes(float s,float f){return mod(s-dist*f,${LONG-10}.)-${BACK-4}.;}`;
    const lines=add(many(190,p,id,i=>{const near=i<.45;return [[A(0,LONG),near?A(1.6,4.5):A(4,13),A(0,TAU),A(.6,2.2)*(rnd()<.5?-1:1)],[A(5,near?13:26),A(.009,.026)*(near?1:2),rnd(),i>.72?A(.16,.6):0]];}),
      material(PATH+`attribute vec4 a,b;varying vec2 u;varying vec3 w,q;void main(){float s=comes(a.x,1.),x=(position.x-.5)*b.x*(.5+.5*fast),m=s+x;float n=a.z+a.w*x*.03;w=off(m,a.y,n);vec3 v=w-cameraPosition,d=off(m+.6,a.y,n)-w;float far=length(v),fat=max(b.y,b.w),wide=max(fat,far*.0008);w+=normalize(cross(d,v)+1e-5)*position.y*wide;u=vec2(position.x,position.y);
        q=vec3(b.z,fat/wide*(1.-smoothstep(90.,${LONG-34}.,s))*smoothstep(-${BACK-4}.,-6.,s),b.w>0.?1.:0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
        PATH+`varying vec2 u;varying vec3 w,q;void main(){float e=sin(3.14159*u.x),far=length(w-cameraPosition),n=q.z>.5?smoothstep(.34,.64,tex(vec2(u.x*1.1+q.x*9.,u.y*.16+q.x*5.)).r)*.55:1.;float o=e*e*(1.-u.y*u.y)*q.y*n*live*fast*.88*smoothstep(1.,3.6,far);if(o<.006)discard;gl_FragColor=vec4(haze(air(.75+.25*q.x,1.),w),o);}`,U),21);
    const leaves=add(toned(many(46,QUAD,TWO,i=>{const blade=i<.35;return [[A(0,LONG),A(.9,4.2),A(0,TAU),A(.5,1.6)],[blade?A(.09,.16):A(.06,.12),blade?A(.010,.016):A(.03,.055),rnd(),rnd()]];}),46),
      material(PATH+VLEAF+`void main(){float s=comes(a.x,.10+.22*b.z),n=a.z+t*a.w,r=a.y+.4*sin(t*1.9+b.w*30.);vec3 m=off(s,r,n),d=normalize(off(s+.6,r,n+.1)-m);k=live*(1.-smoothstep(38.,70.,s))*smoothstep(-6.,1.,s)*smoothstep(.8,2.2,length(m-cameraPosition));tumble(m,d);}`,PATH+FLEAF,U),22);
    return {U,show(on){lines.visible=leaves.visible=on;}};
  })();

  // ---------- each ring ----------
  const stone=ringStone(look,night),own=rings.map(q=>{const s={air:whirl(),beam:beam(),mist:mist(),stone:q.stone===false?null:stone.one(1),land:q.stone===false||q.land===false?null:stone.one(0),pts:null};for(const m of [s.stone,s.land])if(m)scene.add(m);return s;});
  const second=whirl();
  const x=new V3(),y=new V3(),z=new V3(),c=new V3(),q0={at:[0,0,0],to:[0,0,1],bend:[0,0,0]},UP=new V3(0,1,0);
  // A frame at m, z the way d, x level.
  function frame(M,m,d){z.set(...d).normalize();x.crossVectors(UP,z);if(x.lengthSq()<1e-4)x.set(1,0,0);x.normalize();y.crossVectors(z,x);M.makeBasis(x,y,z);M.setPosition(...m);}
  function lay(mesh,at,up,turn){z.set(sin(turn),0,cos(turn));y.set(...up);x.crossVectors(y,z).normalize();z.crossVectors(x,y);mesh.matrix.makeBasis(x,y,z);mesh.matrix.setPosition(...at);mesh.matrixWorldNeedsUpdate=true;}
  let grown=0,turned=0,warm=3,flat=0;
  function view(camera,dt,{S,list,course,night:dusk}){
    night.value=dusk;const e=camera.position;
    for(const n of list){
      const g=own[n.i],q=n.q,[P,out]=course(q),m=P.mid||P[0]/* CLEAR: where the ring is now */,up=q.up?q.up(S.clock):[0,1,0],a=q.at(S.clock),far=hypot(e.x-m[0],e.y-m[1],e.z-m[2]),there=q.open&&!q.open()?0:1;
      const U=g.air.U;frame(U.M.value,m,out);U.run.value=n.run%ROUND;U.live.value+=(there-U.live.value)*(1-exp(-dt*2));if(!U.live.value)U.live.value=there;U.drawn.value=n.drawn;U.hot.value=n.hot;g.air.show(warm>0||far<420&&U.live.value>.01);
      // The way it throws: of the flight itself, its first metres.
      if(!n.way)n.way=R.way(...course(q));else n.way.set(...course(q));for(let i=0;i<N;i++){const o=n.way.at(min(n.way.L*.5,FAR)*i/(N-1),q0).at;g.beam.way[i].set(o[0],o[1],o[2]);}
      g.beam.live.value=U.live.value*(S.now===n&&S.st==='fly'?max(0,1-S.t*2):1);g.beam.hot.value=n.hot;g.beam.run.value=n.run;
      lay({matrix:g.mist.M.value},a,up,0);g.mist.run.value=n.run%ROUND;g.mist.hot.value=n.hot;g.mist.live.value=U.live.value*(far<120?1:0);
      const turn=Math.atan2(out[0],out[2]);if(g.stone){lay(g.stone,a,up,turn);g.stone.material.uniforms.hot.value=n.hot;}
      if(g.land){const b=q.to(S.clock);lay(g.land,[b.x,b.y,b.z],up,b.yaw+PI);g.land.material.uniforms.hot.value=S.now===n&&S.st!=='wait'?grown:0;}
    }
    // The second ring: it comes up as you come near, turns fast and slower, and is gone after you.
    const f=S.fly,left=S.st==='fly'?f.T-S.t:0,want=S.st==='caught'?.55:S.st==='fly'?R.ease(5,3,left)*(1-.45*R.ease(1.2,.2,left)):0;grown+=(want-grown)*(1-exp(-dt*(want>grown?6:2.2)));if(grown<.004)grown=0;
    // It faces you as you come; then it lies down round you, goes down with you, to your feet, and is gone.
    if(S.st!=='none'&&S.st!=='wait'){
      const q=S.now.q,[P,,into]=course(q),u=q.up?q.up(S.clock):[0,1,0],m=P[P.length-1];flat=S.st==='fly'?R.ease(1.3,.3,left):min(1,flat+dt*2);const k=R.ease(0,1,flat),low=k*(R.HIGH-.5);
      frame(second.U.M.value,m.map((v,i)=>v-u[i]*low),into.map((v,i)=>(1-k)*-v+k*u[i]*1.6));
    }
    turned+=dt*(S.st==='fly'?6-2*R.ease(1.4,0,left):S.st==='caught'?3.4:1.6);second.U.run.value=turned%ROUND;second.U.live.value=grown;second.U.drawn.value=S.st==='fly'?.75*R.ease(.2,2.6,left):second.U.drawn.value*exp(-dt*5);second.U.hot.value=.5*grown;second.show(warm>0||grown>0);
    // The river.
    const on=S.st==='fly',U=river.U;U.live.value=on?R.ease(.05,.6,S.t)*R.ease(0,1.4,left):U.live.value*exp(-dt*6);if(U.live.value<.01)U.live.value=0;river.show(warm>0||U.live.value>0);
    if(on){
      const s=f.far(S.t),w=f.way;U.dist.value=s;U.fast.value=R.ease(8,50,S.v);
      for(let i=0;i<PTS;i++){const m=s-BACK+i*STEP,k=max(0,min(f.L,m));w.at(k,q0);U.path.value[i].set(q0.at[0]+q0.to[0]*(m-k),q0.at[1]+q0.to[1]*(m-k),q0.at[2]+q0.to[2]*(m-k));}
    }
    if(warm>0)warm--;
  }
  return {view,own,second,river};
}

// ---------- its stone: low, round, of dark slabs, with the signs of the giant's people in old metal ----------
// one(kind): 1: the ring's (WIDE m across its half), 0: the flat one you come down on. ringStone.SIZE: [half as wide, how high]; ringStone.rock(kind, x, y, z): metres to it, y from its top's middle down (for the level's rock).
function ringStone(look,night){
  const {sin,cos,min,max,PI,hypot}=Math,[big,flat]=[ringStone.SIZE[1],ringStone.SIZE[0]],noise=caveNoise(77);
  const shape=([wide,high],chips)=>{
    // Rings of points from the middle out, down its worn slope and its edge; pieces are out of that.
    const rows=[[0,0],[.3,0],[.6,0],[.77,0],[.80,-high*.05],[.9,-high*.5],[.975,-high*.9],[1,-high*1.05],[1.004,-high*1.6],[1.02,-high-.6]],n=72,p=[],id=[];
    for(const [r,y] of rows)for(let i=0;i<=n;i++){const a=i/n*2*PI,x=sin(a),z=cos(a),e=noise(x*3.1+chips,0,z*3.1)+.6*noise(x*8+chips,3,z*8),c=r>.9?max(0,e-.45)*.20:0;p.push(x*(r-c)*wide,y*1-(r>.9&&r<1.001?c*.35:0)-.012*max(0,noise(x*r*4+chips,7,z*r*4)),z*(r-c)*wide);}
    const m=n+1;for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const a=j*m+i,b=a+m;id.push(a,b,a+1,a+1,b,b+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();return g;};
  const V='varying vec3 p,n,o;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;o=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
  const F=look.common+look.lightsGLSL+`uniform float hot,night,wide,big;varying vec3 p,n,o;
    // One sign of his people, as on his core (docs/concepts/stone-giant/core.js): how far to its nearest line, in its field (-.5 .. .5).
    float carved(vec2 p,float k){vec3 h=fract(k*vec3(.3719,.6173,.8431)+vec3(.1,.5,.2));float d=length(p-vec2(.30,(h.y-.5)*.6))-.03;
      if(h.x>.35)d=min(d,abs(length(p-vec2(0.,h.y>.5?.12:-.12))-.20));if(h.y>.3)d=min(d,max(abs(p.x-(h.z-.5)*.3),abs(p.y)-.40));if(h.z>.4)d=min(d,max(abs(p.y+(h.x-.5)*.6),abs(p.x)-.28));if(h.x<.5)d=min(d,max(abs(p.x+p.y*.8)*.78,abs(p.y)-.36));return d;}
    float hash(float x){return fract(sin(x*127.1)*43758.5);}
    // Slabs in a ring from r0 to r1, n of them: how far to the nearest joint (m); which one.
    vec2 slab(float r,float a,float r0,float r1,float n){float f=a/6.2831853*n+.5*r0,i=floor(f);return vec2(min(min(r-r0,r1-r),min(f-i,1.-f+i)*6.2831853/n*r),i+r0*17.);}
    void main(){
      vec3 N=normalize(n);float r=length(o.xz),a=atan(o.x,o.z)+3.1415927,far=length(cameraPosition-p),px=max(.004,far*.0011),up=smoothstep(.5,.9,N.y);
      vec2 q=o.xz;float side=1.-up;if(side>.5)q=vec2(a*wide,o.y);vec4 m=tex(q*.21+.3),k=tex(q*.73),f=tex(q*2.3+.1),g=tex(q*6.1);
      float R=r/wide;vec2 j=R<.30?vec2(.30*wide-r,3.):R<.56?slab(r,a,.30*wide,.56*wide,7.):R<.66?slab(r,a+.2,.56*wide,.66*wide,20.):R<.93?slab(r,a,.66*wide,.93*wide,15.):slab(r,a+.1,.93*wide,1.2*wide,10.);
      float id=hash(j.y+big*3.),joint=1.-smoothstep(.006,.018+px,j.x+(f.r-.45)*.03);
      // Black stone, once polished: chipped, dusty, worn pale along the edges.
      vec3 c=mix(vec3(.17,.175,.185),vec3(.34,.335,.33),id*.55+.45*m.r)*(.62+.42*k.r+.34*(f.g-.4));c=mix(c,vec3(.46,.44,.40),.5*smoothstep(.52,.70,f.r*.5+k.a*.5)*(1.-.6*joint));c=mix(c,vec3(.50,.47,.41),.55*smoothstep(.10,.0,j.x)*(1.-joint)*smoothstep(.35,.6,k.g));
      c*=1.-.82*joint;
      // The signs, in a ring; one in the middle; bars beside them; two thin lines.
      float l=9.,cell;
      if(big>.5){
        if(R>.66&&R<.93){float n=20.,x=a/6.2831853*n,i=floor(x);vec2 s=vec2((fract(x)-.5)*6.2831853/n*r,r-.795*wide)/.42;if(abs(s.x)<.5&&abs(s.y)<.5)l=carved(s.yx*vec2(1.,-1.),i*7.+3.)*.42;}
        if(R>.56&&R<.66){float x=fract(a/6.2831853*44.)-.5;l=min(l,max(abs(r-.61*wide)-.055,abs(x)*6.2831853/44.*r-.055));}
        l=min(l,min(abs(r-.665*wide),abs(r-.925*wide))-.010);
        if(R<.30)l=min(min(carved(o.xz/.95,5.)*.95,abs(r-.265*wide)-.012),l);
      }else{
        if(R>.62&&R<.90){float n=14.,x=a/6.2831853*n,i=floor(x);vec2 s=vec2((fract(x)-.5)*6.2831853/n*r,r-.76*wide)/.34;if(abs(s.x)<.5&&abs(s.y)<.5)l=carved(s.yx*vec2(1.,-1.),i*5.+1.)*.34;}
        l=min(l,min(abs(r-.60*wide),abs(r-.93*wide))-.010);
      }
      l+=(f.a-.45)*.030;float cut=(1.-smoothstep(.006,.022+px,l))*up,gold=cut*smoothstep(.34,.50,m.b*.5+k.a*.35+f.r*.25);
      c=mix(c,vec3(.045,.04,.035),cut*.85);c=mix(c,mix(vec3(.50,.34,.13),vec3(.95,.72,.36),f.g),gold);
      // Moss from the edge in, and in the joints; earth.
      float green=smoothstep(.54,.74,m.a*.55+k.r*.30+.20*joint+.30*smoothstep(.62,1.,R)*up+.16*(f.r-.5));c=mix(c,vec3(.25,.34,.10)*(.45+1.1*g.r)*(.7+.6*f.r),green*.90*(1.-.65*gold));
      N=normalize(N+vec3(f.r-.45,0.,f.a-.45)*.30+vec3(g.r-.45,0.,g.a-.45)*.25*(1.-smoothstep(3.,14.,far)));
      vec3 V=normalize(cameraPosition-p),L=lamps(p,N);float shine=pow(max(0.,1.-abs(dot(N,V))),3.);
      vec3 light=mix(vec3(.36,.40,.42),vec3(.60,.68,.76),N.y*.5+.5)*mix(1.,.14,night)+L;vec3 z=c*light+gold*vec3(.9,.68,.34)*(.10+.55*shine)*L+(1.-gold)*(1.-green)*vec3(.55,.66,.78)*shine*.10*mix(1.,.2,night);
      // It winds up: the metal in the signs is lit from below.
      float glow=cut*(1.-green*.8)*(.05*night+hot*(.55+.45*sin(t*7.+a*3.)*.35));z+=vec3(1.,.80,.46)*glow+vec3(.30,.22,.11)*hot*exp(-max(l,0.)*16.)*up*.5;
      gl_FragColor=vec4(haze(z,p),1.);}`;
  const G=[shape(flat,3.3),shape(big,0)];
  return {one(kind){const m=new THREE.Mesh(G[kind],new THREE.ShaderMaterial({vertexShader:V,fragmentShader:F,uniforms:{...look.U,night,hot:{value:0},wide:{value:ringStone.SIZE[kind][0]},big:{value:kind}}}));m.matrixAutoUpdate=false;m.frustumCulled=false;return m;}};
}
// (Its rim slopes: you walk up onto it from every side, also where the ground falls off.)
ringStone.SIZE=[[1.7,.12],[2.6,.32]];
ringStone.rock=(kind,x,y,z)=>{const [w,h]=ringStone.SIZE[kind],r=Math.hypot(x,z),l=Math.hypot(h,.2*w);return Math.max(y,((r-.8*w)*h+y*.2*w)/l,r-w,-y-1.2);};
