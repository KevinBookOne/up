'use strict';
// THE STORM AT A CLIMB'S BORDERS (edge.js), seen: dust and sand that race along the bare rock, streaks, torn leaves, dust torn off every edge; only near you, only where it blows, more the farther out: so one sees it from inside,
// and some of the leaves fly over to you. Browser only.
// edgeArt(scene, o): o: {around(x, y, z, r) -> r: {w: [bearing, height], way, out, gap} (edgePlay gives it), climb: edgeRules.climb, U: {t, tiles, murk: how much dust hangs round you: set here}, mist(place) -> how much mist there is there of itself (0..1), or none, common: the level's shader pieces (tex),
// sun: [x, y, z]: where it stands, or none, dust: its colour}. view(camera, dt, S: edgePlay's state): each frame.
// Each grain is a thing of its own that follows the rock: so it goes round corners, and it works in any frame. move(f): all of them into another frame.
function edgeArt(scene,o){
  const R=edgeRules,{min,max,abs,sin,cos,hypot,sqrt,exp,random,PI}=Math,V=THREE.Vector3,U=o.U;let c=o.climb;
  // STREAKS: grains drawn long, LEAVES, PUFFS: soft clouds of dust. WIDE, HIGH: so far round you (m).
  const STREAKS=360,LEAVES=130,PUFFS=130,N=STREAKS+LEAVES+PUFFS,WIDE=17,HIGH=11;let seed=3511;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  const bits=Array.from({length:N},(_,i)=>({kind:i<STREAKS?0:i<STREAKS+LEAVES?1:2,on:false,t:A(0,1),life:1,p:[0,0,0],v:[0,0,0],n:[0,0,1],off:.3,k:0,s:rnd(),a:rnd(),lit:0,fade:1}));
  const at=new Float32Array(N*4),to=new Float32Array(N*4),how=new Float32Array(N*4),I=(a,n)=>{const b=new THREE.InstancedBufferAttribute(a,n);b.setUsage(THREE.DynamicDrawUsage);return b;},A1=I(at,4),A2=I(to,4),A3=I(how,4),here={w:[0,0],way:[1,0],out:[0,1],gap:9};
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('at',A1);g.setAttribute('to',A2);g.setAttribute('how',A3);g.instanceCount=0;
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,dust:{value:new V(...(o.dust||[.86,.78,.66]))}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    // at: place, size; to: speed, kind and how much sun; how: how much of it, dice, age, its own number.
    vertexShader:`uniform float t;attribute vec4 at,to,how;varying vec2 u;varying vec4 h;varying float kind,far,lit;varying vec3 tone;
      void main(){
        u=position.xy;h=how;kind=floor(to.w);lit=fract(to.w)*1.1;vec3 v=to.xyz,d=normalize(v),e=cameraPosition-at.xyz;far=length(e);e/=far;vec3 s=normalize(cross(d,e)+1e-5),p=at.xyz;tone=vec3(0.);
        if(kind<.5)p+=d*u.x*at.w*(.45+.55*how.y)+s*u.y*max(.004+.003*how.w,far*.0019);
        else if(kind<1.5){float a=t*(9.+7.*how.y)+how.w*40.,b=t*(6.+5.*how.w)+how.y*30.;vec3 x=normalize(d*cos(a)+s*sin(a)*cos(b)+e*sin(a)*sin(b)),y=normalize(cross(x,s*cos(b)-e*sin(b))+1e-4);p+=(x*u.x+y*u.y*.5)*max(at.w,far*.0065);
          tone=mix(mix(vec3(.34,.40,.12),vec3(.66,.48,.15),step(.35,how.w)),vec3(.56,.25,.09),step(.7,how.w))*(.6+.55*abs(dot(cross(x,y),normalize(vec3(.5,.6,.4)))))*mix(vec3(.62,.68,.80),vec3(1.25,1.08,.86),lit);}
        else p+=d*u.x*at.w*(1.5+.8*how.y)+s*u.y*at.w*(.55+.3*how.w);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:o.common+`uniform vec3 dust;varying vec2 u;varying vec4 h;varying float kind,far,lit;varying vec3 tone;
      void main(){
        float a;vec3 c,l=dust*mix(vec3(.80,.81,.84),vec3(1.12,1.03,.90),lit);
        if(kind<.5){a=h.x*(1.-u.y*u.y)*smoothstep(-1.,.6,u.x)*(1.-smoothstep(.75,1.,u.x))*.62*smoothstep(.9,2.2,far);c=l*(.92+.22*h.y);}
        else if(kind<1.5){float w=1.-u.x*u.x;if(abs(u.y)>w)discard;a=min(1.,h.x*2.5)*smoothstep(.3,.8,far);c=tone*(abs(u.y)<.14?1.25:1.);}
        else{float r=dot(u,u);if(r>1.)discard;float n=tex(u*vec2(.13,.10)+h.y*7.-vec2(h.z*.35,0.)).r*.6+tex(u*vec2(.36,.24)+h.w*5.-vec2(h.z*.8,0.)).g*.4;a=h.x*(1.-r)*smoothstep(.28,.60,n+.10)*.72*smoothstep(.8,3.2,far);c=l*mix(.72,1.05,clamp(.5+u.y*.35+(n-.5),0.,1.));}
        if(a<.006)discard;gl_FragColor=vec4(c,a);
      }`}));
  mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);

  const sun=o.sun||null,lights=n=>sun?min(.9,.9*R.ease(-.30,.45,n[0]*sun[0]+n[1]*sun[2])):.45;
  // A new one: somewhere round you, brought to the rock; only where the storm blows, or everywhere round you as it carries you.
  let around=o.around||null;const edge={w:[0,0],way:[1,0],out:[0,1],gap:9};
  function born(b,eye,S){
    const all=S.state.st==='flies'||S.state.st==='hangs',W=all?6:WIDE,q=[eye.x+A(-W,W),eye.y+A(-HIGH,HIGH)*(all?.5:1),eye.z+A(-W,W)],r=around(...q,here);if(!r||r.gap<0||r.gap>7)return false;
    const off=b.kind===0?.05+rnd()**2*1.2:b.kind===1?A(.10,1.5):A(.10,.7);
    for(let i=0;i<2;i++){const d=r.gap-off;q[0]-=r.out[0]*d;q[2]-=r.out[1]*d;if(!around(...q,here)||here.gap<0)return false;}
    const near=c.sense(...here.w);if(near<(b.kind===1?-1:-.4)&&!all)return false;const s=c.storm(...here.w),k=max(.18+.82*R.ease(-1,SOFTER,near),all?S.state.st==='flies'?.9:.4:0);let some=k*(b.kind===2?1.3:1.8);
    let u=s.u,v=s.v;if(all){u=S.state.u||s.u;v=S.state.v*.5;}const l=hypot(u,v)||1,f=(7+8*k)*A(.75,1.25)*(b.kind===2?.55:b.kind===1?.72:1);u/=l;v/=l;
    // Dust comes off where the rock ends, seen with the wind.
    if(b.kind===2){const x=q[0]+here.way[0]*u*.7,z=q[2]+here.way[1]*u*.7;if(around(x,q[1]+v*.7,z,edge))some*=.35+1.9*R.ease(.05,.5,edge.gap-here.gap);}
    if(rnd()>some)return false;
    b.p=q;b.n=[here.out[0],0,here.out[1]];b.v=[here.way[0]*u*f,v*f+A(-.6,.9),here.way[1]*u*f];b.u=u;b.w=v;b.f=f;b.off=off;b.grow=b.kind===2?A(.3,1.1):b.kind===1?A(0,.5):0;b.k=k;b.life=b.kind===2?A(.8,1.7):b.kind===1?A(1.3,2.9):A(.5,1.1);b.t=0;b.s=rnd();b.a=rnd();b.on=true;b.fade=1;b.lit=lights(here.out);
    b.size=b.kind===0?A(.35,1.05)*(.6+.6*k):b.kind===1?A(.035,.085):A(.6,1.5);return true;
  }
  const SOFTER=R.SOFT*.5;let turn=0,wind=0,tick=0;
  function view(camera,dt,S){
    around=around||S.around;c=S.climb||c;const e=camera.position,st=S.state,near=S.here?max(st.near,S.look,st.st?1:0):0;wind+=(near-wind)*(1-exp(-dt*4));
    if(U.murk){const m=S.here?st.st==='flies'?.62:max(st.near*.22,st.felt*.72):0,cloud=o.mist?o.mist(e):0;U.murk.value+=(m-U.murk.value)*(1-exp(-dt*(m>U.murk.value?3:1.6)));if(cloud>U.murk.value)U.murk.value=cloud;}
    // (Always drawn, if only with nothing: so its shader is there before the first gust.)
    mesh.visible=typeof giantFast==='undefined'||!giantFast.on||wind>.01;/* FAST: its shader is made before play there */if(wind<=.01){g.instanceCount=0;return;}let n=0;/* FAST: where the rock is asked at most 75 times a second, however many pictures there are */tick+=dt;const D=tick>=1/75?tick:0;if(D){tick=0;turn=(turn+1)&3;}
    for(const [i,b] of bits.entries()){
      if(!b.on){b.t-=dt;if(b.t<=0){let ok=false;for(let q=0;q<3&&!ok;q++)ok=born(b,e,S);if(!ok){b.t=A(.02,.14);continue;}}else continue;}
      b.t+=dt;const k=b.t/b.life;if(k>=1){b.on=false;b.t=A(0,.08);continue;}
      // Along the rock, half of them looked after each frame; what is over the border dies away, leaves later.
      if(D&&(i&1)===(turn&1)&&around(...b.p,here)){const off=b.off+b.grow*b.t,d=here.gap-off,q=min(1,D*2*7),x=here.out[0],z=here.out[1];b.n[0]=x;b.n[2]=z;const w=b.v[1];b.v[0]=here.way[0]*b.u*b.f-x*d*3;b.v[2]=here.way[1]*b.u*b.f-z*d*3;b.v[1]=w+(b.w*b.f-w)*q;if(here.gap<.03){b.p[0]+=x*(.05-here.gap);b.p[2]+=z*(.05-here.gap);}
        if((i&3)===turn){const s=st.st?0:c.sense(...here.w),a=b.kind===1?1-R.ease(3.5,7,-s):1-R.ease(.6,2.6,-s);b.fade+=(a-b.fade)*min(1,D*4*6);b.lit=lights(here.out);if(b.kind===1&&s<0)b.f*=1-min(.5,D*4*.5);}}
      const w=b.kind===1?1.7:.5;b.v[1]+=sin(b.t*9+b.s*40)*w*dt*8;for(let j=0;j<3;j++)b.p[j]+=b.v[j]*dt;
      const m=n*4,far=hypot(b.p[0]-e.x,b.p[1]-e.y,b.p[2]-e.z),a=sin(PI*min(1,k*(1.15-.15*k)))**.7*(b.kind===2?min(1,.35+b.k):min(1,.45+b.k*1.1))*(1-R.ease(WIDE*.85,WIDE*1.35,far))*b.fade;if(a<.01)continue;
      at[m]=b.p[0];at[m+1]=b.p[1];at[m+2]=b.p[2];at[m+3]=b.size*(b.kind===2?.6+.8*k:1);to[m]=b.v[0];to[m+1]=b.v[1];to[m+2]=b.v[2];to[m+3]=b.kind+b.lit;how[m]=a;how[m+1]=b.s;how[m+2]=k;how[m+3]=b.a;n++;
    }
    g.instanceCount=n;A1.needsUpdate=A2.needsUpdate=A3.needsUpdate=true;
  }
  return {view,mesh,bits,get count(){return g.instanceCount;},move(f){for(const b of bits){b.p=f(b.p,1);b.v=f(b.v,0);}}};
}
