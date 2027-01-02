'use strict';
// The three-legged creature and its walk, as drawn (docs/concepts/ideas-2026-12-21/wall-alien-creature-walk.jpg):
// three legs from a junction. Each step the rear leg vaults up, stands straight up over the
// two planted feet (the tall stalk), tips over forward and lands in front, so the body flips end over
// end: legs 1,3,2 (rear to front) become 3,2,1. Planted feet never move. Feet fall left and right of the
// line in turn and each step leans 15 degrees off the travel line, the other way each time, so it
// cannot walk straight. Ground points are [x,z]; heading 0 faces -z.
// flipperKind({scale, time, stance}): the same creature and walk with every length times scale and every
// duration times time (crystal.js's small, quick swarm). stance 'high' (the default, the first
// walk: hub 0.4 m up, feet almost on a line) or 'low' (concept 10A, docs/concepts/creature: a spider's
// stance, the junction 0.14 m up, knees highest, feet in a wide tripod, the tall moment half as high).
// flipper is the full-size low one everything but the swarm uses.
// build(): the pale, webbed model (concept 10A) for either stance: no ball, three skin webs.
function flipperKind({scale=1,time=1,stance='high'}={}){
  const {sin,cos,atan2,hypot,sqrt,PI,max,min}=Math,RAD=PI/180,S=scale,LOWS=stance==='low';
  // REACH: leg length; STEP: foot spacing along the line (the body moves one STEP a step, a foot three);
  // WIDE: feet this far left/right of the line; STEP_TIME: one vault; PAUSE: all feet down between
  // steps; LOW: hub height with all feet down; FADE: the airborne leg's flush fades this long after touchdown;
  // LIFT: the model and hit volumes sit this far off the ground (the foot's tip). The low stance's wider
  // zigzag costs ground, so its STEP is a little longer (2.5 m/s as the high one steps, 2.7 as this one does; some 4 % less along the line).
  const REACH=(LOWS?1.05:.8)*S,STEP=(LOWS?.86:.8)*S,WIDE=(LOWS?.5:.18)*S,STEP_TIME=.28*time,PAUSE=.04*time,LOW=(LOWS?.14:.4)*S,FADE=.12*time,ZIG=15,JITTER=6;
  const LIFT=(LOWS?.012:.045)*S;
  // The drawing's six frames as step phases: all down, rear leg lifting, straight up, the tall stalk
  // over the planted pair, tipping over forward, landed in front.
  const KEYS=[0,.2,.4,.58,.8,1];
  // Hub height of the tall stalk (high stance): legs nearly straight down to the planted pair. The low
  // stance keeps every hub height of the high walk but rises only 0.55 as far above its own LOW (HI).
  const TALL0=sqrt((.97*.8*S)**2-(hypot(.8*S,2*.18*S)/2)**2);
  const HI=h=>LOWS?LOW+.55*(h-.4*S):h;
  const TALL=HI(TALL0);
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k];
  const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  const unit=a=>{const l=hypot(a[0],a[1])||1;return [a[0]/l,a[1]/l];};
  const left=f=>[f[1],-f[0]];
  const rot=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[1]*cos(a)+v[0]*sin(a)];
  const mean=(...p)=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
  const dirOf=h=>[-sin(h),-cos(h)];

  // A new walker, hub over start, facing heading: leg 1 at the rear, leg 3 in the middle (on the
  // right), leg 2 in front. wait: seconds before the first step.
  function walker(start,heading,{rand=Math.random,wait=PAUSE,side=1}={}){
    const f=dirOf(heading),l=left(f),c=sub(start,mul(l,WIDE/3));
    const feet=[add(sub(c,mul(f,STEP)),mul(l,WIDE)),add(add(c,mul(f,STEP)),mul(l,WIDE)),sub(c,mul(l,WIDE))];
    return {feet,phase:'pause',timer:wait,s:0,step:null,glow:[0,0,0],zig:side,rand,heading,steps:0};
  }
  // Legs ordered rear to front along the travel direction t.
  const order=(w,t)=>[0,1,2].sort((a,b)=>dot(w.feet[a],t)-dot(w.feet[b],t));
  // The next step toward unit ground direction travel: the rear leg vaults over the other two and lands
  // 1.5 STEP past their midpoint, on the side of the nearer planted foot. ok([x,z]) says where it may
  // land and stand; body([x,z]), where the body may end up (ok by default). Tries the zig, the other way,
  // then steeper turns; null if nothing is allowed.
  function plan(w,travel,ok=()=>true,body=ok){
    const [a,b,c]=order(w,travel),A=w.feet[a],B=w.feet[b],C=w.feet[c],M=mean(B,C);
    const z=w.zig,j=(w.rand()*2-1)*JITTER;
    for(const ang of [z*(ZIG+j),-z*ZIG,z*40,-z*40,z*70,-z*70]){
      const f=rot(travel,ang*RAD),l=left(f),side=Math.sign(dot(sub(B,M),l))||z;
      const land=add(add(M,mul(f,1.5*STEP)),mul(l,side*WIDE)),c1=mean(B,C,land);
      if(ok(land)&&body(c1)&&ok(M))return {leg:a,planted:[b,c],from:A,land,M,c0:mean(A,B,C),c1,f:unit(sub(land,A)),zig:-Math.sign(ang)||-z};
    }
    return null;
  }
  // Advances dt seconds; travel is a unit [x,z] or a function of the walker giving one, asked only when a
  // step is planned. Returns the number of touchdowns. ok, body: as plan's.
  function advance(w,dt,travel,ok,body){
    let landed=0;
    for(let i=0;i<3;i++)if(!w.step||w.step.leg!==i)w.glow[i]=max(0,w.glow[i]-dt/FADE);
    for(let guard=0;dt>1e-12&&guard<1000;guard++){
      if(w.phase==='pause'){
        if(w.timer>dt){w.timer-=dt;dt=0;break;}
        dt-=w.timer;w.timer=0;
        const t=typeof travel==='function'?travel(w):travel,p=t&&plan(w,unit(t),ok,body);
        if(p){Object.assign(w,{phase:'step',s:0,step:p,zig:p.zig,heading:atan2(-p.f[0],-p.f[1])});w.glow[p.leg]=1;}
        else w.timer=PAUSE;
      }else{
        const ds=dt/STEP_TIME;
        if(w.s+ds<1){w.s+=ds;dt=0;for(const k of KEYS)if(Math.abs(w.s-k)<1e-7)w.s=k;}
        else{
          dt-=(1-w.s)*STEP_TIME;
          w.feet[w.step.leg]=w.step.land.slice();
          Object.assign(w,{phase:'pause',timer:PAUSE,s:0,step:null});w.steps++;landed++;
        }
      }
    }
    return landed;
  }
  // Seconds to the next key frame (from a pause: to the end of the pause and on to the second frame).
  function toNextKey(w){
    if(w.phase==='pause')return w.timer+KEYS[1]*STEP_TIME;
    const k=KEYS.find(k=>k>w.s+1e-6);
    return (k-w.s)*STEP_TIME;
  }
  // Which of the six drawn frames the pose is on (0-5), or -1 between them.
  function keyIndex(w){
    if(w.phase==='pause')return 0;
    const i=KEYS.findIndex(k=>Math.abs(k-w.s)<1e-6);
    return i;
  }
  // Cubic Hermite through keyed points (arrays) at times T; m: tangents.
  function hermite(T,P,m,s){
    let i=0;while(i<T.length-2&&s>T[i+1])i++;
    const h=T[i+1]-T[i],u=min(1,max(0,(s-T[i])/h)),u2=u*u,u3=u2*u;
    const a=2*u3-3*u2+1,b=u3-2*u2+u,c=-2*u3+3*u2,d=u3-u2;
    return P[i].map((_,k)=>a*P[i][k]+b*h*m[i][k]+c*P[i+1][k]+d*h*m[i+1][k]);
  }
  // Catmull-Rom tangents on uneven times; ends given; the tall frames held (slowed) by HOLD.
  const HOLD=.35,LIFTV=1.2*S;
  function tangents(T,P,first,last){
    return P.map((p,i)=>i===0?first:i===P.length-1?last:
      p.map((_,k)=>(P[i+1][k]-P[i-1][k])/(T[i+1]-T[i-1])*(i===2||i===3?HOLD:1)));
  }
  const at=(g,h)=>[g[0],h,g[1]];
  // The pose: hub [x,h,z] and feet [x,h,z] by leg, h above the ground; air: the leg in the air (or -1);
  // f: the vault's ground direction; glow: each leg's flush (1 in the air, fading after touchdown).
  function pose(w){
    const feet=w.feet.map(q=>at(q,0));
    if(w.phase!=='step'){
      const c=mean(...w.feet),f=dirOf(w.heading);
      return {hub:at(c,LOW),feet,air:-1,f,glow:w.glow.slice(),s:0};
    }
    const {leg,from,land,M,c0,c1,f}=w.step,s=w.s,L=REACH;
    const H=[at(c0,LOW),at(lerp(c0,M,.25),HI(.52*S)),at(lerp(c0,M,.3),TALL),at(add(M,mul(f,.05*S)),HI(TALL0-.02*S)),at(lerp(M,c1,.55),HI(.56*S)),at(c1,LOW)];
    const off=(p,fw,up)=>[p[0]+f[0]*fw*L,p[1]+up*L,p[2]+f[1]*fw*L];
    const F=[at(from,0),off(H[1],-.55,.8),off(H[2],-.06,1),off(H[3],0,1),off(H[4],.78,.45),at(land,0)];
    const zero=[0,0,0];
    const hub=hermite(KEYS,H,tangents(KEYS,H,zero,zero),s);
    // The foot lifts straight up and sets straight down, gently (LIFTV: height per unit of step).
    const foot=hermite(KEYS,F,tangents(KEYS,F,[0,LIFTV,0],[0,-LIFTV,0]),s);
    foot[1]=max(0,foot[1]);
    feet[leg]=foot;
    return {hub,feet,air:leg,f,glow:w.glow.slice(),s};
  }
  // The leg from hub to foot as a quadratic Bezier [hub, control, foot] in [x,h,z]: bowed by the sagitta
  // that gives about REACH of arc (at least 14% of the chord; at most 0.32 m, 0.22 m for the low stance's legs on
  // the ground, so short crawling legs splay low instead of looping up); in the high stance legs on the ground
  // straighten as the hub rises to the tall stalk (tall: 0 low, 1 tall); the low stance keeps its knees up.
  // A leg on the ground bows upward (backward when straight under the hub); the vaulting leg bows like a
  // whip, back while rising, forward while falling, straight at the top, blending into the ground bow at
  // lift-off and touchdown.
  function legCurve(hub,foot,f,air,s,tall=0){
    const c=[foot[0]-hub[0],foot[1]-hub[1],foot[2]-hub[2]],n=hypot(...c)||1e-6,u=c.map(v=>v/n);
    const b=min((LOWS&&!air?.22:.32)*S,max(.14*n,sqrt(max(0,3*n*(REACH-n)/8))))*(air||LOWS?1:1-.75*tall);
    const perp=v=>{const d=v[0]*u[0]+v[1]*u[1]+v[2]*u[2];return [v[0]-d*u[0],v[1]-d*u[1],v[2]-d*u[2]];};
    const norm=v=>{const l=hypot(...v);return l>1e-6?v.map(x=>x/l):null;};
    const back=[-f[0],0,-f[1]],pu=perp([0,1,0]),pb=perp(back);
    let g=norm([pu[0]+.3*pb[0],pu[1]+.3*pb[1],pu[2]+.3*pb[2]])||norm(pb)||[0,1,0];
    if(air){
      // cross(u, left(f)): the chord turned a quarter back, in the plane of the vault.
      const l=[f[1],0,-f[0]],wv=norm([u[1]*l[2]-u[2]*l[1],u[2]*l[0]-u[0]*l[2],u[0]*l[1]-u[1]*l[0]])||g;
      const m=-cos(PI*s),k=min(1,s/.12,(1-s)/.12),e=k*k*(3-2*k);
      g=g.map((v,i)=>v*(1-e)+wv[i]*m*e);
    }
    const mid=[(hub[0]+foot[0])/2,(hub[1]+foot[1])/2,(hub[2]+foot[2])/2];
    return [hub,mid.map((v,i)=>v+2*b*g[i]),foot];
  }

  // ---------- the model (browser only): concept 10A, "Pale, three webs" ----------
  // Pale grey-white skin, matte with small broken wet glints, faint blue veins, darker tips; soft lumpy legs,
  // thick at the root with a knee, tapering to a thin claw. No ball: the legs meet in a small low saddle.
  // A web of thin skin spans the crotch between each pair of legs in a concave U, rebuilt each pose from the
  // two legs, so it stretches into sails at the tall stalk and folds when the legs close. The leg in the air
  // flushes: its veins go red, spreading into its two webs, and fade after touchdown. A leg shot off (pose
  // gone/stub, limbs.js) leaves a torn stump and its two webs as ragged flaps hanging from the neighbours.
  // build(buildPart,{flash,frost}) -> {group, place(p, y, size), legs[i] {mesh, tip, lit, mat}, webs, flaps,
  // stumps, hub (the saddle), skinMaterial(), SEG, RING}. buildPart only lends the level's shared uniforms.
  function build(buildPart,{flash,frost}){
    const SEG=22,RING=9,NU=16,NV=8,VMAX=.56,VMIN=.42;
    const ref=buildPart({name:'ref',positions:[0,0,0,0,0,0,0,0,0],normals:[0,1,0,0,1,0,0,1,0],indices:[0,1,2],color:0},flash,false,frost);
    const U0=ref.material.uniforms;ref.geometry.dispose();
    const bounce=U0.bounce||{value:new THREE.Vector3()},haze=U0.haze||{value:new THREE.Vector3(.5,.5,.5)};
    // ---- noise (build time only) ----
    const h3=(x,y,z)=>{let n=(x*374761393+y*668265263+z*1440662683)|0;n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return (n>>>0)/4294967296;};
    function vn(x,y,z){
      const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z;
      const s=t=>t*t*(3-2*t),u=s(fx),v=s(fy),w=s(fz),L=(a,b,t)=>a+(b-a)*t;
      return L(L(L(h3(X,Y,Z),h3(X+1,Y,Z),u),L(h3(X,Y+1,Z),h3(X+1,Y+1,Z),u),v),L(L(h3(X,Y,Z+1),h3(X+1,Y,Z+1),u),L(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),u),v),w);
    }
    const fbm=(x,y,z,o=3)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn(x,y,z);n+=a;x*=2.07;y*=2.07;z*=2.07;a*=.5;}return s/n;};
    const ss=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
    const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),scl=(a,k)=>a.map(v=>v*k);
    // Display-space colours (the game's shaders write them as they are).
    const SKIN=[.74,.72,.68],BELLY=[.84,.82,.77],BLOTCH=[.56,.54,.5],VEIN=[.44,.5,.66],TIP=[.16,.14,.15];
    const THIN=[.9,.84,.8],WEBVEIN=[.56,.5,.68],WOUND=[.3,.04,.05],RAW=[.5,.08,.09];
    // ---- the skin shader: the game's part lighting (buildPart), made matte and soft ----
    const VS=`attribute vec3 skin;attribute vec3 mark;varying vec3 n,v,col0,mk;
      void main(){vec4 eye=modelViewMatrix*vec4(position,1.);v=-eye.xyz;n=normalMatrix*normal;col0=skin;mk=mark;gl_Position=projectionMatrix*eye;}`;
    const FS=`varying vec3 n,v,col0,mk;
      uniform vec3 bounce,haze;uniform float flash,frost,flushA,flushB,fade,thin;
      void main(){
        vec3 N=normalize(n),V=normalize(v);
        if(!gl_FrontFacing)N=-N;
        vec3 R=reflect(-V,N);
        float ndv=max(dot(V,N),0.),edge=pow(1.-ndv,3.);
        float d=dot(N,normalize(vec3(-.5,.85,.23)));
        // thin skin (webs) lets light through: lit from either side, a little warmer from behind
        d=mix(d,abs(d)*.85,thin);float light=max(0.,(d+.4)/1.4);
        vec3 c=col0*(vec3(.36,.35,.41)+vec3(.76,.76,.8)*light);
        // soft cool sheen at the rim, small broken wet glints (mk.y) and no long highlight
        c+=vec3(.5,.56,.66)*edge*.2;
        c+=vec3(.95,.97,1.)*pow(max(0.,dot(R,normalize(vec3(-.33,.95,-.12)))),30.)*mk.y*.85;
        float hot=max(0.,dot(N,normalize(vec3(-.8,-.6,-.7))));
        c+=bounce*(.12*edge+.18*hot)*.6;
        // the flush: veins (mk.x) go red, a little into the skin around them; webs blend their two legs (mk.z)
        float fl=mix(flushA,flushB,mk.z)*(.1+.9*mk.x);
        c=mix(c,vec3(.66,.06,.06)*(.6+.55*light),fl*.85);
        c+=vec3(.3,.015,.015)*fl*mk.x;
        c+=flash*vec3(.85,1.,.54);
        c=mix(c,haze,smoothstep(9.,33.,length(v))*.66);
        c=mix(c,vec3(.55,.85,1.),frost*.75);
        gl_FragColor=vec4(c,fade);
      }`;
    function skinMaterial(double=false,extra={}){
      return new THREE.ShaderMaterial({side:double?THREE.DoubleSide:THREE.FrontSide,vertexShader:VS,fragmentShader:FS,
        uniforms:{flash,frost,bounce,haze,flushA:{value:0},flushB:{value:0},fade:{value:1},thin:{value:double?1:0},...extra}});
    }
    function geometry(count,index){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3));
      g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(count*3),3));
      g.setAttribute('skin',new THREE.BufferAttribute(new Float32Array(count*3),3));
      g.setAttribute('mark',new THREE.BufferAttribute(new Float32Array(count*3),3));
      g.setIndex(index);
      return g;
    }
    const grid=(nu,nv,wrapV=false)=>{const idx=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;idx.push(a,c,b,b,c,d);}return idx;};
    const group=new THREE.Group();
    const UP=new THREE.Vector3(0,1,0);

    // ---- legs: a tube of SEG+1 rings of RING+1 points; radius, colour, veins and wet spots fixed per (t,th) ----
    const ringCos=[],ringSin=[];
    for(let j=0;j<=RING;j++){ringCos.push(cos(j/RING*PI*2));ringSin.push(sin(j/RING*PI*2));}
    const legIdx=grid(SEG,RING),legCount=(SEG+1)*(RING+1);
    const legs=[0,1,2].map(i=>{
      const geo=geometry(legCount,legIdx),rad=new Float32Array(legCount),sk=geo.attributes.skin,mk=geo.attributes.mark,sd=i*5.1+1;
      for(let a=0;a<=SEG;a++)for(let j=0;j<=RING;j++){
        const t=a/SEG,th=j/RING*PI*2,k=a*(RING+1)+j,cx=cos(th),sy=sin(th),A=t*1.05;
        // thick root, soft taper to a thin claw; a bulge above the knee and at the knee, a dip between
        let r=.062*(1-.4*t)*Math.pow(1-ss(.45,1.02,t),.9)+.0045;
        r*=1+.16*Math.exp(-(((t-.25)/.1)**2))+.13*Math.exp(-(((t-.5)/.05)**2))-.08*Math.exp(-(((t-.4)/.06)**2));
        r*=1+.12*(fbm(A*3+sd,cx,sy,2)-.5);
        const vv=Math.abs(fbm(A*6+sd,cx*1.4,sy*1.4,3)-.5),vein=(1-ss(.012,.045,vv))*(1-ss(.72,.92,t));
        const wr=(Math.exp(-(((t-.52)/.06)**2))+.7*Math.exp(-(((t-.15)/.05)**2)))*Math.pow(Math.abs(sin(A*60+2*fbm(A*4,cx,1,2))),3);
        rad[k]=S*r*(1+.03*vein-.04*wr);
        const m=ss(.5,.68,fbm(A*4+sd+9,cx*1.5,sy*1.5,3)),nz=fbm(A*9+sd,cx*2,sy*2,3);
        let c=mix(SKIN,BELLY,ss(.2,.9,-cx));c=mix(c,BLOTCH,m*.35);c=mix(c,VEIN,vein*.45);
        c=mix(c,TIP,ss(.58,.92,t));c=scl(c,(.84+.32*nz)*(1-.3*wr));
        const wet=ss(.6,.7,fbm(A*30+sd,cx*6,sy*6,2))*(1-ss(.8,.95,t));
        sk.setXYZ(k,...c);mk.setXYZ(k,vein,wet,0);
      }
      const mat=skinMaterial(false),mesh=new THREE.Mesh(geo,mat);
      mesh.name='leg'+(i+1);mesh.frustumCulled=false;
      // tip: kept for older callers (the claw is the tube's own end); never drawn.
      const tip=new THREE.Mesh(new THREE.SphereGeometry(.008*S,4,3),mat);tip.visible=false;tip.frustumCulled=false;
      group.add(mesh,tip);
      // C: the centre line (local), SEG+1 points, which the webs follow.
      return {mesh,tip,mat,rad,lit:new THREE.Color(0,0,0),C:Array.from({length:SEG+1},()=>[0,0,0])};
    });
    // ---- the saddle where the legs meet (no ball, no glow) ----
    const sadGeo=new THREE.SphereGeometry(1,12,8),sp=sadGeo.attributes.position;
    const hubGeo=geometry(sp.count,[...sadGeo.index.array]);
    for(let k=0;k<sp.count;k++){
      const x=sp.getX(k),y=sp.getY(k),z=sp.getZ(k),n=fbm(x*2.5+4,y*2.5,z*2.5,3),r=1+.14*(n-.5);
      hubGeo.attributes.position.setXYZ(k,x*.062*S*r,(y*.03*r-.004)*S,z*.062*S*r);
      hubGeo.attributes.normal.setXYZ(k,x,y*1.5,z);
      const vv=Math.abs(fbm(x*4+2,y*4,z*4,3)-.5),vein=1-ss(.01,.035,vv);
      hubGeo.attributes.skin.setXYZ(k,...scl(mix(mix(SKIN,BELLY,ss(0,-.8,y)),VEIN,vein*.4),.86+.28*n));
      hubGeo.attributes.mark.setXYZ(k,vein,0,0);
    }
    sadGeo.dispose();hubGeo.computeVertexNormals();
    const hubMat=skinMaterial(false),hub=new THREE.Mesh(hubGeo,hubMat);
    hub.name='hub';hub.frustumCulled=false;group.add(hub);

    // ---- webs: grids of NU+1 (leg a to leg b) by NV+1 (crotch to free edge) ----
    const PAIRS=[[0,1],[1,2],[2,0]],webIdx=grid(NU,NV),webCount=(NU+1)*(NV+1);
    const webs=PAIRS.map(([a,b],p)=>{
      const geo=geometry(webCount,webIdx),sk=geo.attributes.skin,mk=geo.attributes.mark,sd=p*3+1;
      for(let iu=0;iu<=NU;iu++)for(let iv=0;iv<=NV;iv++){
        const u=iu/NU,w=iv/NV,k=iu*(NV+1)+iv;
        // veins fanning from the crotch, finer ones out toward the edge; creases by the legs; thinner, lighter edge
        const fan=Math.abs(((u*6+.5*fbm(w*3+sd,u*4,1,2))%1)-.5),fan2=Math.abs(((u*13+.7*fbm(w*4,u*6+sd,2,2))%1)-.5);
        const vein=Math.max((1-ss(.03,.09,fan))*(1-ss(.75,1,w)),(1-ss(.025,.07,fan2))*ss(.35,.6,w)*(1-ss(.85,1,w))*.7);
        const crease=(Math.exp(-((u/.1)**2))+Math.exp(-(((1-u)/.1)**2)))*Math.pow(Math.abs(sin(w*20)),4);
        let c=mix(SKIN,THIN,ss(.2,.95,w)*.85);c=mix(c,WEBVEIN,vein*.4);c=scl(c,(1-.3*crease)*(.92+.16*fbm(u*9,w*9,sd,3)));
        sk.setXYZ(k,...c);mk.setXYZ(k,vein*.8,0,u);
      }
      const mat=skinMaterial(true),mesh=new THREE.Mesh(geo,mat);
      mesh.name='web'+(a+1)+(b+1);mesh.frustumCulled=false;group.add(mesh);
      return {a,b,mesh,mat};
    });
    // ---- flaps: a torn web hanging from the leg left (one per web; its torn side dark red) ----
    const flaps=PAIRS.map((_,p)=>{
      const geo=geometry(webCount,webIdx),sk=geo.attributes.skin,mk=geo.attributes.mark,sd=p*7+3,rag=[];
      for(let iu=0;iu<=NU;iu++)rag.push(.55+.6*h3(iu,3,sd));
      for(let iu=0;iu<=NU;iu++)for(let iv=0;iv<=NV;iv++){
        const u=iu/NU,w=iv/NV,k=iu*(NV+1)+iv,fan=Math.abs(((u*6+.5*fbm(w*3+sd,u*4,1,2))%1)-.5),vein=(1-ss(.03,.09,fan))*(1-ss(.75,1,w));
        let c=mix(SKIN,THIN,ss(.2,.95,w)*.8);c=mix(c,WEBVEIN,vein*.55);
        c=mix(c,RAW,ss(.7,1,u)*.85);c=mix(c,RAW,ss(.82,1,w)*.6);
        sk.setXYZ(k,...scl(c,.9+.2*h3(iu,iv,sd)));mk.setXYZ(k,vein,0,0);
      }
      const mesh=new THREE.Mesh(geo,skinMaterial(true));mesh.name='flap'+p;mesh.frustumCulled=false;mesh.visible=false;group.add(mesh);
      return {mesh,rag};
    });
    // ---- stumps: torn pale skin over dark red, along +y, turned to each lost leg's stub direction ----
    const stumpGeo=(()=>{
      const NR=5,L=.13*S,count=(NR+1)*(RING+1)+1,idx=grid(NR,RING),g=geometry(count,idx);
      const P=g.attributes.position,sk=g.attributes.skin,mk=g.attributes.mark;
      for(let a=0;a<=NR;a++)for(let j=0;j<=RING;j++){
        const t=a/NR,k=a*(RING+1)+j,jj=j%RING,jag=a===NR?(h3(jj,2,9)-.5):0,r=S*(.06-.012*t)*(1+.5*jag)*(a===NR?.85:1);
        P.setXYZ(k,ringCos[j]*r,t*L+(a===NR?.03*S*jag:0)-(a===NR-1?0:0),ringSin[j]*r);
        let c=mix(SKIN,BELLY,.3*(1+ringCos[j])/2);c=mix(c,RAW,ss(.55,1,t)*.5);if(a===NR)c=mix(c,WOUND,.55+.4*h3(jj,5,9));
        sk.setXYZ(k,...c);mk.setXYZ(k,0,0,0);
      }
      const cap=(NR+1)*(RING+1);P.setXYZ(cap,0,L-.015*S,0);sk.setXYZ(cap,...WOUND);mk.setXYZ(cap,0,0,0);
      const ix=[...idx];for(let j=0;j<RING;j++)ix.push(NR*(RING+1)+j,cap,NR*(RING+1)+j+1);
      g.setIndex(ix);g.computeVertexNormals();return g;
    })();
    const stumpMat=skinMaterial(false);
    const stumps=[0,1,2].map(i=>{const m=new THREE.Mesh(stumpGeo,stumpMat);m.name='stump'+(i+1);m.visible=false;m.frustumCulled=false;group.add(m);return m;});

    // ---- per-pose rebuilding ----
    const V=THREE.Vector3,P0=new V(),P1=new V(),P2=new V(),T=new V(),N=new V(),Bn=new V(),K=new V(),tmp=new V(),dirV=new V();
    // Writes leg i's tube for the local curve q, radius scaled by size; fills leg.C.
    function tube(leg,q,size){
      const pos=leg.mesh.geometry.attributes.position.array,nor=leg.mesh.geometry.attributes.normal.array;
      P0.fromArray(q[0]);P1.fromArray(q[1]);P2.fromArray(q[2]);
      Bn.copy(P2).sub(P0).cross(tmp.copy(P1).sub(P0));
      if(Bn.lengthSq()<1e-10)Bn.copy(P2).sub(P0).cross(UP);
      if(Bn.lengthSq()<1e-10)Bn.set(1,0,0);
      Bn.normalize();
      // The knee: the line kinks out toward the bow a little at the middle.
      K.copy(P1).sub(tmp.copy(P0).add(P2).multiplyScalar(.5));
      if(K.lengthSq()>1e-10)K.normalize();
      for(let a=0;a<=SEG;a++){
        const t=a/SEG,A=(1-t)*(1-t),B=2*t*(1-t),Cc=t*t,kn=.035*S*size*Math.exp(-(((t-.47)/.11)**2));
        const px=P0.x*A+P1.x*B+P2.x*Cc+K.x*kn,py=P0.y*A+P1.y*B+P2.y*Cc+K.y*kn,pz=P0.z*A+P1.z*B+P2.z*Cc+K.z*kn;
        const C=leg.C[a];C[0]=px;C[1]=py;C[2]=pz;
        T.set((P1.x-P0.x)*(1-t)+(P2.x-P1.x)*t,(P1.y-P0.y)*(1-t)+(P2.y-P1.y)*t,(P1.z-P0.z)*(1-t)+(P2.z-P1.z)*t).normalize();
        N.copy(Bn).cross(T).normalize();
        for(let j=0;j<=RING;j++){
          const k=a*(RING+1)+j,r=leg.rad[k]*size,cx=ringCos[j],sy=ringSin[j];
          const nx=N.x*cx+Bn.x*sy,ny=N.y*cx+Bn.y*sy,nz=N.z*cx+Bn.z*sy;
          pos[3*k]=px+nx*r;pos[3*k+1]=py+ny*r;pos[3*k+2]=pz+nz*r;nor[3*k]=nx;nor[3*k+1]=ny;nor[3*k+2]=nz;
        }
      }
      leg.mesh.geometry.attributes.position.needsUpdate=leg.mesh.geometry.attributes.normal.needsUpdate=true;
      leg.tip.position.fromArray(q[2]);
    }
    // A point on leg i's centre line at curve parameter v (0 root .. 1 tip), into out.
    function along(C,v,out){
      const x=min(SEG-1e-6,max(0,v*SEG)),a=Math.floor(x),f=x-a,p=C[a],q=C[a+1];
      out[0]=p[0]+(q[0]-p[0])*f;out[1]=p[1]+(q[1]-p[1])*f;out[2]=p[2]+(q[2]-p[2])*f;return out;
    }
    const pa=[0,0,0],pb=[0,0,0],pa2=[0,0,0];
    // The web between legs a and b, from their centre lines: a concave U, sagging and rippling when slack.
    function web(W,size){
      const pos=W.mesh.geometry.attributes.position.array,Ca=legs[W.a].C,Cb=legs[W.b].C,s=S*size;
      for(let iu=0;iu<=NU;iu++){
        const u=iu/NU,e=VMAX-(VMAX-VMIN)*Math.pow(sin(PI*u),1.5),su=sin(PI*u);
        for(let iv=0;iv<=NV;iv++){
          const w=iv/NV,v=w*e,k=iu*(NV+1)+iv;
          along(Ca,v,pa);along(Cb,v,pb);along(Ca,min(1,v+.02),pa2);
          const sx=pb[0]-pa[0],sy=pb[1]-pa[1],sz=pb[2]-pa[2],width=hypot(sx,sy,sz);
          // the sheet's normal (span x leg), turned up
          const dx=pa2[0]-pa[0],dy=pa2[1]-pa[1],dz=pa2[2]-pa[2];
          let nx=sy*dz-sz*dy,ny=sz*dx-sx*dz,nz=sx*dy-sy*dx;const nl=hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
          if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
          // slack: the legs close together for how far out this is -> folds
          const slack=1-ss(.25,.9,width/max(v*REACH/S*s,.05*s)),rip=s*(.004+.016*slack)*sin(u*PI*7)*su*w;
          pos[3*k]=pa[0]+sx*u+nx*rip;pos[3*k+1]=pa[1]+sy*u+ny*rip-s*.015*su*w;pos[3*k+2]=pa[2]+sz*u+nz*rip;
        }
      }
      W.mesh.geometry.attributes.position.needsUpdate=true;W.mesh.geometry.computeVertexNormals();
    }
    // The flap of a torn web hanging from leg k toward the lost leg's stub direction d (unit, local).
    function flap(F,k,d,floorY,size){
      const pos=F.mesh.geometry.attributes.position.array,C=legs[k].C,s=S*size,L=.9*REACH*size;
      for(let iu=0;iu<=NU;iu++){
        const u=iu/NU,uu=u*.42,e=(VMIN+(VMAX-VMIN)*(1-u)*(1-u))*F.rag[iu];
        for(let iv=0;iv<=NV;iv++){
          const w=iv/NV,v=w*e,i3=3*(iu*(NV+1)+iv);along(C,v,pa);
          const bx=d[0]*v*L,by=d[1]*v*L,bz=d[2]*v*L;
          pos[i3]=pa[0]+(bx-pa[0])*uu-d[0]*s*.05*u;pos[i3+2]=pa[2]+(bz-pa[2])*uu-d[2]*s*.05*u;
          pos[i3+1]=max(floorY+.004*s,pa[1]+(by-pa[1])*uu-s*.14*u*u*(.4+w));
        }
      }
      F.mesh.geometry.attributes.position.needsUpdate=true;F.mesh.geometry.computeVertexNormals();
    }
    // Places the model for pose p (flipper.pose, or limbRules.pose with gone/stub/roll/pulse). y(x,z): the
    // ground's height there. size: growth while crawling out of a hole, about the hub's ground point.
    function place(p,y,size=1){
      const gx=p.hub[0],gz=p.hub[2];
      const world=q=>{const x=gx+(q[0]-gx)*size,z=gz+(q[2]-gz)*size;return [x,y(x,z)+LIFT+q[1]*size,z];};
      const hubW=world(p.hub),feet=p.feet.map(world),gone=p.gone||[false,false,false];
      group.position.set(...hubW);
      const local=a=>[a[0]-hubW[0],a[1]-hubW[1],a[2]-hubW[2]];
      const tall=min(1,max(0,(p.hub[1]-LOW)/(TALL-LOW))),floorY=y(gx,gz)-hubW[1];
      const stub=i=>{const s=p.stub&&p.stub[i];if(s)return s;const k=[0,1,2].find(j=>!gone[j]);
        if(k===undefined)return [0,1,0];const f=feet[k],dx=f[0]-hubW[0],dz=f[2]-hubW[2],l=hypot(dx,dz)||1,a=(i-k)*2.094;
        return [(dx*cos(a)-dz*sin(a))/l*.95,.3,(dz*cos(a)+dx*sin(a))/l*.95];};
      for(let i=0;i<3;i++){
        const L=legs[i];
        L.mesh.visible=!gone[i];stumps[i].visible=!!gone[i];
        if(gone[i]){
          const d=stub(i);dirV.set(d[0],max(d[1],.15),d[2]).normalize();
          stumps[i].quaternion.setFromUnitVectors(UP,dirV);stumps[i].scale.setScalar(size);
          continue;
        }
        tube(L,legCurve(hubW,feet[i],p.f,p.air===i,p.s,tall).map(local),size);
        L.mat.uniforms.flushA.value=L.mat.uniforms.flushB.value=p.glow[i]||0;
        L.lit.setRGB(p.glow[i]||0,0,0);
      }
      webs.forEach((W,k)=>{
        const ga=gone[W.a],gb=gone[W.b];
        W.mesh.visible=!ga&&!gb;
        flaps[k].mesh.visible=ga!==gb;
        if(W.mesh.visible){web(W,size);W.mat.uniforms.flushA.value=p.glow[W.a]||0;W.mat.uniforms.flushB.value=p.glow[W.b]||0;}
        else if(ga!==gb){const keep=ga?W.b:W.a,lost=ga?W.a:W.b,d=stub(lost);flap(flaps[k],keep,d,floorY,size);}
      });
      // The saddle rocks with a one-leg haul's roll; legless, it lies and twitches (pulse).
      const tw=Math.pow(p.pulse||0,6),roll=p.roll||0;
      hub.rotation.set(.3*sin(roll)*p.f[1]+.18*tw,0,-.3*sin(roll)*p.f[0]-.12*tw);
      hub.scale.set(size*(1+.05*tw),size*(1-.12*tw),size*(1+.05*tw));
      for(const s of stumps)if(s.visible&&tw>0)s.rotateX(.25*tw);
      return {hub:hubW,feet};
    }
    return {group,place,legs,webs,flaps,stumps,hub,skinMaterial,SEG,RING};
  }
  return {SCALE:S,TIME:time,STANCE:LOWS?'low':'high',REACH,STEP,WIDE,STEP_TIME,PAUSE,LOW,TALL,LIFT,FADE,ZIG,KEYS,walker,order,plan,advance,pose,toNextKey,keyIndex,legCurve,dirOf,build};
}
const flipper=flipperKind({stance:'low'});
