'use strict';
// WHICH WAY HE MOVES, seen in the air and in all that grows (?level=full): streaks of grit and air that stand still in the world while he goes past them, torn leaves, stones and dust that trickle the way they will go
// before he moves, and one common lean of his trees, meadows and hanging vines. All of it follows from his one movement (carryMotion), as in the small room (giant-grow.js), so it always fits what he does to you.
// airRules: the numbers, pure (Node-tested). giantAir.glsl, giantAir.U: the common lean, for the shaders of trees.js and meadow.js. giantAir(world, scene, o): the rest, browser only; driven by step(dt, motion, body), view(camera).
const airRules=(()=>{
  const {min,max,exp,hypot,tanh,PI,ceil,floor}=Math,G=20.5;
  // LEAN: two springs for all that grows: crowns and boughs, slow; twigs and grass: HZ, DAMP. HALF: at this speed (m/s) they lie near as far as they ever do; TUG: what a tug of 1 g adds.
  // BACK: s from one of the N leans kept to the one before it (the wave that runs through a wood). WARN: before a move the grit creeps so fast (m/s) the way it will go.
  const LEAN=[{HZ:.75,DAMP:.26},{HZ:1.9,DAMP:.24}],HALF=2.1,TUG=.42,N=8,BACK=.09,H=1/60,WARN=2.6,WRAP=48;
  // The torn leaves: AIR: how the wind takes them (1/s), SINK: how fast they fall (m/s); they come loose from FAST m/s on, in UP s, and are gone DOWN s later.
  const LEAF={AIR:2.4,SINK:1.1,FAST:1.2,UP:.25,DOWN:2.2};
  // The stones that come loose before he moves: STONE: how fast they trickle the way it will go, at last (m/s), how soon they take on a speed (1/s), how fast they come loose and are gone (1/s).
  const STONE={FAST:4.5,TAKE:6,UP:7,GONE:1.7,DRIP:2.2/* m/s: those of a step far below */};
  function make(){
    // at: how far the air has come past you, sift: the grit along the rock, leaf: the leaves (m, in your frame, each round WRAP); u, us, ul: how fast those go. to: which way the wind goes or will go, 0..1; stir: how all shivers, 0..1; torn: how many leaves fly, 0..1; stone, vs, loose: the stones: how far, how fast, how many.
    const S={at:[0,0,0],sift:[0,0,0],leaf:[0,0,0],stone:[0,0,0],vs:[0,0,0],loose:0,u:[0,0,0],us:[0,0,0],ul:[0,0,0],to:[0,0,0],stir:0,torn:0,t:0,near:0,name:'',drop:0},spring=LEAN.map(()=>({at:[0,0,0],v:[0,0,0]})),LONG=ceil((N-1)*BACK/H)+4,past=new Float64Array(LONG*6);let head=0,rest=0;
    const wrap=v=>v-WRAP*floor(v/WRAP);
    // tug: what tugs at him (carryMotion.tug), v: his speed, tell: his next move or the one that is on (carryMotion.tell), or null.
    function step(dt,tug,v,tell){
      if(!(dt>0))return S;const n=ceil(dt/H*2-1e-6),h=dt/n;S.t+=dt;S.near=tell&&!tell.on?tell.near:0;S.name=tell?tell.name:'';
      const speed=hypot(v[0],v[1],v[2]),x=[0,1,2].map(i=>-v[i]/HALF+TUG*tug[i]/G),l=hypot(...x),k=l>1e-6?tanh(l)/l:0;
      for(let j=0;j<n;j++){LEAN.forEach((K,s)=>{const q=spring[s],w=2*PI*K.HZ;for(let i=0;i<3;i++){q.v[i]+=(w*w*(x[i]*k-q.at[i])-2*K.DAMP*w*q.v[i])*h;q.at[i]+=q.v[i]*h;}});}
      rest+=dt;while(rest>=H){rest-=H;head=(head+1)%LONG;for(let i=0;i<3;i++){past[head*6+i]=spring[0].at[i];past[head*6+3+i]=spring[1].at[i];}}
      S.drop=max(0,S.drop-dt);const near=S.near*S.near,drip=S.drop>0/* CALM */,a=1-exp(-dt*5),wind=min(1,speed/5.4);
      for(let i=0;i<3;i++){
        S.u[i]=-v[i];S.us[i]=-v[i]+(near?tell.to[i]*near*WARN:0);S.ul[i]+=((-v[i]-(i===1?LEAF.SINK:0))-S.ul[i])*(1-exp(-dt*LEAF.AIR));
        S.at[i]=wrap(S.at[i]+S.u[i]*dt);S.sift[i]=wrap(S.sift[i]+S.us[i]*dt);S.leaf[i]=wrap(S.leaf[i]+S.ul[i]*dt);S.vs[i]+=((near?tell.to[i]*near*STONE.FAST:drip&&i===1?-STONE.DRIP:-v[i])-S.vs[i])*(1-exp(-dt*STONE.TAKE));S.stone[i]=wrap(S.stone[i]+S.vs[i]*dt);
        S.to[i]+=((speed>.4?-v[i]/speed*max(wind,near):tell&&!tell.on?tell.to[i]*S.near:0)-S.to[i])*a;}
      S.loose+=((S.near>.12?1:drip?.5:0)-S.loose)*(1-exp(-dt*(S.near>.12?STONE.UP*S.near:drip?STONE.UP*.6:STONE.GONE)));S.stir+=(max(near,.75*wind)-S.stir)*(1-exp(-dt*9));const fly=min(1,max(0,(speed-LEAF.FAST)/2.5));S.torn+=(fly-S.torn)*(1-exp(-dt/(fly>S.torn?LEAF.UP:LEAF.DOWN)));return S;
    }
    // How it leans now, and as it did `ago` s before: k: 0 crowns, 1 twigs and grass. out [x,y,z]; 1: as far as ever.
    function lean(k,ago=0,out=[0,0,0]){const f=max(0,min(LONG-2,ago/H)),i=floor(f),w=f-i,a=((head-i+LONG)%LONG)*6+k*3,b=((head-i-1+LONG)%LONG)*6+k*3;for(let j=0;j<3;j++)out[j]=past[a+j]*(1-w)+past[b+j]*w;return out;}
    // Another frame (full-room.js: moves; m: old -> new, by columns): the grit stays where it is.
    function turn(m){const way=q=>{const [x,y,z]=q;for(let i=0;i<3;i++)q[i]=m[i]*x+m[4+i]*y+m[8+i]*z;},spot=q=>{way(q);for(let i=0;i<3;i++)q[i]=wrap(q[i]+m[12+i]);};
      for(const q of [S.at,S.sift,S.leaf,S.stone])spot(q);for(const q of [S.u,S.us,S.ul,S.vs,S.to])way(q);for(const s of spring){way(s.at);way(s.v);}for(let i=0;i<LONG*2;i++){const q=[past[i*3],past[i*3+1],past[i*3+2]];way(q);past.set(q,i*3);}}
    // CALM (full-room.js: steps): one of his feet has come down, far below: for s seconds some small stones trickle down.
    return {S,step,lean,turn,drop(s){S.drop=max(S.drop,s);}};
  }
  return {G,LEAN,HALF,TUG,N,BACK,WARN,WRAP,LEAF,STONE,make};
})();

// o: {cubes, tufts: look.js, trees: trees.js, green: giantGreen, bare: where nothing may grow, or null}. -> {step(dt, motion: carryMotion, body: fullBody), view(camera), S}.
const giantAir=(world,scene,o)=>{
  const {max,hypot,floor}=Math,V3=THREE.Vector3,M3=THREE.Matrix3,{cubes,tufts}=o,rules=airRules.make(),S=rules.S,A=giantAir.U,N=airRules.N;
  let seed=9091;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // They are drawn after his plants, before all of them, with the same measure of depth (look.js, giantGreen: its scene).
  const top=o.green.pairs[0][1].parent,U={look:{value:new M3()},here3:{value:new M3()},eyeW:cubes.U.eyeW,fast:{value:[new V3(),new V3()]},wall:{value:new THREE.Vector4(0,0,1,99)},wallAt:{value:new V3()},wallR:{value:new V3(1,0,0)},wallU:{value:new V3(0,1,0)},torn:{value:0},loose:{value:0},press:{value:new V3(0,0,1)},dot1:{value:.002},hull:{value:new THREE.Vector4(0,0,0,0)}/* CRYSTALS: a bubble round you: its middle from your eye, how wide (0: none): nothing blows in it */};
  const still=world.glsl.replace(/gl_FragCoord/g,'vec4(0.)').replace(/\bfwidth\(/g,'abs(').replace(/\bdFd[xy]\(/g,'abs(').replace(/cameraPosition/g,'eyeW');
  // What lights a grain of it: sun, sky, and by night his core, lamps and the moon. (rel: from your eyes, in the frame.)
  const LIGHT='uniform vec3 eyeW;'+still+`uniform mat3 look,here3;vec3 lightAt(vec3 rel){vec3 w=eyeW+here3*rel,n=normalize(-here3*rel);vec3 q=(shadeMat*vec4(w,1.)).xyz;float s=q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.?1.:step(q.z,texture2D(shadeMap,q.xy).r);if(night>0.)s*=smoothstep(0.,1.,(w.y-duskLine.x)/duskLine.y);
    return sunCol*s*.85+skyCol*.9+(night>0.?nightGlow(w,n)*1.6:vec3(0.));}\n`;

  // ---------- all that is in the air: grit, stones, leaves: one draw, all of it moved in the shader ----------
  // BOX: the grit fills boxes round your eyes (m) that repeat; the first WALL of them lie on the rock before you, the finer the nearer you hang before it: so there are about as many in the picture wherever you are. [how many, box]
  const BOX=[[400,1.3],[200,2.5],[210,5],[320,6],[460,16],[600,48]],WALL=3,STONES=[60,3],LEAVES=640,LOTS=[...BOX.map(q=>q[0]),STONES[0],LEAVES],ALL=LOTS.reduce((a,b)=>a+b,0),OFFS=BOX.length+2,air=(()=>{
    const g=new THREE.InstancedBufferGeometry(),a=new Float32Array(ALL*4),k=new Float32Array(ALL*2);let i=0;LOTS.forEach((m,q)=>{for(let j=0;j<m;j++,i++){a.set([rand(),rand(),rand(),rand()],i*4);k.set([q,rand()],i*2);}});
    g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('at',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('kind',new THREE.InstancedBufferAttribute(k,2));g.instanceCount=ALL;U.off={value:LOTS.map(()=>new V3())};
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...world.U,...U},transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:LIGHT+`uniform vec3 off[${OFFS}],fast[2],wallR,wallU,wallAt;uniform vec4 wall,hull;uniform vec3 press;uniform float dot1,time,torn,loose;attribute vec4 at;attribute vec2 kind;varying vec4 vC;varying vec2 vU;varying vec3 vS;
      float outside(vec3 p,float l){return hull.w>0.?smoothstep(hull.w-.05,hull.w+.1,length(p-hull.xyz)-l):1.;}   // CRYSTALS
      // A place on the rock before you: B: how wide the box, H: how far out from it, o: how far all has moved.
      vec3 onWall(float B,float H,vec3 o,out float k){vec2 m=mod(at.xy*B+o.xy+B*.5,B)-B*.5;float h=mod(at.z*H+o.z,H);k=1.-smoothstep(.36,.5,max(abs(m.x),abs(m.y))/B);return wallAt+wallR*m.x+wallU*m.y+wall.xyz*(h*h/H+.02);}
      vec3 inBox(float B,vec3 o,out float k){vec3 p=mod(at.xyz*B+o+B*.5,B)-B*.5,e=abs(p)/B;k=1.-smoothstep(.40,.5,max(e.x,max(e.y,e.z)));return p;}
      void main(){int q=int(kind.x+.5);float k=1.;vec3 p;vU=position.xy;
        if(q==${BOX.length}){   // a small stone, trickling the way he will go
          float own=kind.y,l;p=onWall(${STONES[1].toFixed(1)},.5,off[q],k);l=length(p);k*=outside(p,0.)/* CRYSTALS */*(1.-smoothstep(4.5,7.,wall.w))*smoothstep(own*.7,own*.7+.3,loose)*smoothstep(.3,.7,l);float s=(.007+.011*at.w)*(1.+.16*l)*k;
          vec3 X=normalize(cross(vec3(0.,1.,0.),p)+1e-4),Y=normalize(cross(p,X));vC=vec4(show(vec3(.215,.180,.140)*(.6+.7*own)*lightAt(p)*.75),1.);vS=vec3(own*6.28,0.,1.);gl_Position=k<.02?vec4(0.,0.,2.,1.):projectionMatrix*vec4(look*(p+(X*position.x*(.8+.5*own)+Y*position.y)*s),1.);return;}
        if(q==${BOX.length+1}){   // a leaf that he tears off
          float B=at.w<.3?8.:at.w<.65?16.:48.,own=fract(at.w*37.7);p=inBox(B,off[q],k);float l=length(p);k*=smoothstep(own*.8,own*.8+.2,torn);p+=.35*vec3(sin(time*3.1+own*50.),sin(time*2.3+own*90.),cos(time*2.7+own*70.));k*=outside(p,.06);// CRYSTALS
          vec3 a=vec3(own*6.28+time*(3.+4.*own),at.x*6.28+time*(2.+5.*at.y),0.),X=vec3(cos(a.y),sin(a.x)*sin(a.y),cos(a.x)*sin(a.y)),Y=vec3(0.,cos(a.x),-sin(a.x));
          float s=max(.035+.045*at.z,dot1*l*2.6)*k*smoothstep(1.,2.4,l);vec3 c=own<.55?vec3(.10,.15,.035):own<.8?vec3(.28,.20,.05):vec3(.26,.10,.035);vC=vec4(show(c*lightAt(p)*(.7+.5*abs(Y.y))),1.);vS=vec3(0.,0.,2.);gl_Position=k<.01?vec4(0.,0.,2.,1.):projectionMatrix*vec4(look*(p+(X*position.x+Y*position.y*.6)*s),1.);return;}
        float B=${BOX.map(([,b],i)=>i<BOX.length-1?`q<${i+1}?${b.toFixed(1)}:`:b.toFixed(1)).join('')};vec3 f=q<4?fast[1]:fast[0];float v=length(f);
        if(q<${WALL}){
          // (He drives you at the rock, or away from it: the air spreads over it from where you look, or comes together there.)
          if(fract(at.w*31.7+kind.y*7.)<press.y){float o=fract(at.z+press.x/(B*.6)),n=at.x*6.2832;vec3 d=wallR*cos(n)+wallU*sin(n);p=wallAt+(wallR*(fract(at.w*57.3)-.5)+wallU*(fract(at.w*91.1)-.5))*B*.09+d*(.06+o)*B*.5+wall.xyz*(.02+.12*at.y*(1.-o));f=d*press.z*v;k=smoothstep(0.,.12,o)*(1.-smoothstep(.7,1.,o));}
          else p=onWall(B,q<1?.25:q<2?.4:.8,off[q],k);k*=1.-(q<1?smoothstep(.55,.95,wall.w):q<2?smoothstep(1.1,1.8,wall.w):smoothstep(4.5,7.,wall.w));}else p=inBox(B,off[q],k);
        // As long as he goes at all they are there; the faster, the longer; what is far off as long to the eye as what is near.
        float light=1.-smoothstep(.1,.8,night),l=length(p),big=step(.80,at.w),wide=(1.+.5*light)*max(dot1*l*mix(1.9,3.1,big),(q<1?.0020:q<2?.0032:q<4?.0055:.0080)*(1.+big)),go=smoothstep(.25,2.,v),len=max(wide,min(1.65*sqrt(v)*go*mix(.050,.15,smoothstep(1.5,20.,l))*(.65+.8*kind.y*kind.y),.34*l));vec3 d=v>.05?f/v:vec3(0.,1.,0.),s=normalize(cross(d,p/l)+1e-4);if(v<=.05)d=normalize(cross(s,p/l));
        // While he stands: a little dust that drifts.
        p+=(1.-go)*.05*vec3(sin(time*.7+at.x*40.),sin(time*.5+at.y*40.),cos(time*.6+at.z*40.))*B*.5;
        k*=(q<1?smoothstep(.07,.18,l):q<2?smoothstep(.12,.32,l):smoothstep(.30,.75,l))*mix(q<${WALL}?.25:.16*step(.6,at.w),mix(1.,.85,big),go);k*=outside(p,len);/* CRYSTALS */if(k<.004){gl_Position=vec4(0.,0.,2.,1.);return;}
        // Light grit with the colour of the light there, never dim: it has to be seen before dark rock and by night; by day, before the bright sky, it has a dark rim, and more of the grains are dark.
        float dark=step(mix(.93,.70,light),fract(at.w*7.3+kind.y*3.));vec3 L=lightAt(p),hue=L/max(max(L.r,max(L.g,L.b)),1e-3),c=dark>.5?show(vec3(.030,.025,.020)*L):max(show(vec3(.86,.78,.62)*L),vec3(.95,.90,.78)*mix(vec3(1.),hue,.4)*mix(.45,.88,go));
        vC=vec4(c,k);vS=vec3(go,dark>.5?0.:.7*light*go,0.);gl_Position=projectionMatrix*vec4(look*(p+d*position.y*len+s*position.x*wide),1.);}`,
      fragmentShader:`varying vec4 vC;varying vec2 vU;varying vec3 vS;void main(){
        if(vS.z>1.5){if(abs(vU.x)+abs(vU.y)>1.)discard;gl_FragColor=vec4(vC.rgb*(.85+.3*step(0.,vU.y)),1.);return;}   // (a leaf: two halves along its rib)
        if(vS.z>.5){float r=length(vU),a=atan(vU.y,vU.x);if(r>.80+.16*sin(a*3.+vS.x)+.05*sin(a*5.+vS.x*2.))discard;gl_FragColor=vec4(vC.rgb*(.75+.45*vU.y),1.);return;}   // (a stone)
        // A bright head, a tail that fades: one sees which way. At rest a round speck. vS.y: its rim.
        float f=vU.y*.5+.5,w=abs(vU.x)/max(.05,mix(1.,sqrt(f)*min(1.,sqrt((1.-f)*16.)),vS.x)),e=mix(1.,.62,step(.01,vS.y)),core=1.-smoothstep(e*.72,e,w),
        a=mix(1.-smoothstep(.2,1.,length(vU)),pow(f,1.25)*(1.-smoothstep(.93,1.,f)),vS.x)*vC.a*mix(vS.y*(1.-smoothstep(.85,1.,w)),1.,core);if(a<.01||w>1.)discard;gl_FragColor=vec4(mix(vec3(.05,.045,.04),vC.rgb,core),a);}`}));
    m.frustumCulled=false;m.renderOrder=6;m.matrixAutoUpdate=false;top.add(m);return m;})();

  // ---------- long vines on his steep rock ----------
  // Large enough to be seen from the corner of your eye, out to 78 m: sown on the cubes of rock as they come (as meadow.js), always the same at the same place. A chain of LINKS pieces, each bent by the common lean, the lower the later.
  // SOW: by the level of the cube: [how many of its points, how long (m), how far one sees them (m)]. o.bare(part, x, y, z, ny, die): nothing may grow there, nor hang down to there.
  const vines=(()=>{
    const {kit,own}=o.trees,J=world.giant.uniforms.joints.value.length,LINKS=8,CARDS=16,SOW={1:[.0065,1.8,4.6,42],2:[.011,5,10.5,78]},meadow=cubes.S.meadow,die=(a,b,c,k)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177)^Math.imul(k+1,2147483629);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
    const g=new THREE.InstancedBufferGeometry(),a=[],w=[],id=[];for(let i=0;i<=LINKS*2;i++){a.push(i/LINKS/2,-1,0,0,i/LINKS/2,1,0,0);w.push(0,0,0,0);if(i){const q=i*2;id.push(q-2,q-1,q,q-1,q+1,q);}}
    for(let j=0;j<CARDS;j++){const b=a.length/4,t=j*5%6,at=(j+.6)/CARDS;for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){a.push(at,x,y,j%2?1:-1);w.push((t%4+.5+x*.49)/4,((t>>2)+.5+y*.49)/4);}id.push(b,b+1,b+2,b,b+2,b+3);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(a.length/4*3),3));g.setAttribute('a',new THREE.Float32BufferAttribute(a,4));g.setAttribute('what',new THREE.Float32BufferAttribute(w,2));g.setIndex(id);g.instanceCount=0;
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:own,defines:{NEARSIDE:1},side:THREE.DoubleSide,alphaToCoverage:true,
      vertexShader:'#define HIM\n'+kit.still+kit.LIT+kit.AIR+`uniform mat4 joints[${J}];uniform float time,dotAt;uniform vec4 ball;${giantAir.glsl}attribute vec4 a,at,how;attribute vec2 what;attribute vec3 up;varying vec3 vW,vN,vT,vGlow;varying vec2 vU;varying vec4 vI;
      void main(){mat4 M=modelMatrix*joints[int(how.x+.5)];float K=length(M[1].xyz),own=how.y,s=a.x;vec3 foot=(M*vec4(at.xyz,1.)).xyz,N=normalize(mat3(M)*up),dn=-M[1].xyz/K;float far=distance(foot,cameraPosition),L=at.w*K*(1.-smoothstep(.78,1.,far*(.92+.16*own)/how.w));
        vec4 c=viewMatrix*vec4(foot,1.);float R=L*1.1;if(L<.3||far-R>ball.w||c.z>R||abs(c.x*projectionMatrix[0][0])>-c.z+R*2.5||abs(c.y*projectionMatrix[1][1])>-c.z+R*2.5){gl_Position=vec4(0.,0.,2.,1.);return;}
        vec3 p=foot+N*.05,d=dn,q0=vec3(sin(time*.9+own*40.),0.,cos(time*.8+own*70.))*.05;
        for(int i=0;i<${LINKS};i++){float u=(float(i)+.5)/${LINKS}.,k=clamp(s*${LINKS}.-float(i),0.,1.);if(k<=0.)break;vec3 g=gustAt(foot,own*.5+u*2.2,.55)*2.1*(.30+.70*u)/(1.+.05*L)+shiver(own)*.10*u;g-=N*min(0.,dot(g,N))*.93;d=normalize(dn+g+q0*u+N*(.05+.30*max(0.,-dot(g,dn))));p+=d*L/${LINKS}.*k;}
        vec3 V=normalize(cameraPosition-p),X=normalize(cross(d,V)+1e-5);float near=smoothstep(.35,1.3,distance(p,cameraPosition));
        if(a.w==0.)p+=X*a.y*max(.016*(1.-.5*s),far*dotAt*.7)*near;
        else{float big=max(.13,L*.027)*(1.15-.45*s)*(.8+.4*fract(own*9.+s*7.)),t=a.w*(.5+.5*fract(own*31.+s*13.));vec3 Y=normalize(cross(V,X)),x=X*cos(t)+Y*sin(t),y=Y*cos(t)-X*sin(t);p+=(x*a.y+y*a.z)*big*near+X*a.w*big*.55*near;}
        vW=p;vN=normalize(N*.6+V*.5+vec3(0.,.4,0.)+X*a.w*.4);vU=what;float t=how.z;vI=vec4(.75+.25*s,lit(foot+N*3.+dn*L*s+sun*5.,3.),a.w==0.?1.:0.,own);vT=(t<1.?mix(vec3(.062,.102,.026),vec3(.135,.175,.050),t):mix(vec3(.170,.070,.028),vec3(.190,.140,.040),fract(t)))*(.85+.3*fract(own*3.3+s*5.));
        vGlow=night>0.?nightGlow(foot,N):vec3(0.);airy(p);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:'#define HIM\n'+world.glsl+kit.LIGHT+`uniform sampler2D sheet;varying vec3 vW,vN,vT,vGlow;varying vec2 vU;varying vec4 vI;void main(){side();vec3 c=vec3(.075,.062,.036),V=normalize(cameraPosition-vW);float a=1.,thin=0.;
        if(vI.z<.5){vec4 t=texture2D(sheet,vU);a=clamp((t.a-.5)/max(fwidth(t.a),.004)+.5,0.,1.);if(a<.12)discard;c=mix(vT*mix(.34,1.60,t.r),vec3(.085,.066,.044)*(.4+t.r),t.g*.7);thin=.8*t.r;}
        gl_FragColor=vec4(show(mix(lightOn(c,normalize(vN),V,vI.x,vI.y,thin,vGlow),vAir.rgb,vAir.a)),a);}`}));m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=2;m.onBeforeRender=()=>m.matrixWorld.copy(world.giant.group.matrixWorld);top.add(m);
    const sown=new Map();let dirty=false,wait=0,data=null,buf=null;
    const room=n=>{data=new Float32Array(Math.ceil(n*1.5/11)*11+1100);buf=new THREE.InstancedInterleavedBuffer(data,11);buf.setUsage(THREE.DynamicDrawUsage);['at','how','up'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(buf,i<2?4:3,i*4)));};room(0);
    function sow(c,r){const list=SOW[c.level];if(!list||!r.pos)return;const [many,lo,hi,reach]=list,{pos,nor,info}=r,l=[];
      for(let i=0;i<pos.length/3;i++){const ny=nor[i*3+1];if(ny>.42||ny<-.75||info&&info[i*4+3]>.5)continue;const x=pos[i*3]+c.x,y=pos[i*3+1]+c.y,z=pos[i*3+2]+c.z,X=Math.round(x*4),Y=Math.round(y*4),Z=Math.round(z*4),d=die(X,Y,Z,c.part+c.level*7);
        // (In patches; more of them where the rock leans out.)
        if(d>many*(ny<.05?1.5:.8)||die(floor(x/11),floor(y/14),floor(z/11),c.part)<.38)continue;const t=die(X,Y,Z,3),long=lo+(hi-lo)*t*t;if(o.bare&&[0,.5,1].some(k=>o.bare(c.part,x,y-long*k,z,-1,1)))continue;
        l.push(x/10,y/10,z/10,long/10, c.part,die(X,Y,Z,5),die(X,Y,Z,6)<.12?1+die(X,Y,Z,7)*.98:die(X,Y,Z,7)*.98,reach, nor[i*3],ny,nor[i*3+2]);}
      if(l.length){sown.set(c,l);dirty=true;}}
    // (The meadows hear of each cube that comes and goes: so do these.)
    if(meadow){const s0=meadow.sow,m0=meadow.mow;meadow.sow=(c,r,...q)=>{s0(c,r,...q);sow(c,r);};meadow.mow=c=>{m0(c);if(sown.delete(c))dirty=true;};}
    return {mesh:m,sown,sow,view(dt){wait-=dt;if(!dirty||wait>0)return;wait=.3;dirty=false;let n=0;for(const l of sown.values())n+=l.length;
      if(data.length<n)room(n);
      let i=0;for(const l of sown.values()){data.set(l,i);i+=l.length;}buf.clearUpdateRanges();buf.addUpdateRange(0,n);buf.needsUpdate=true;g.instanceCount=n/11;}};
  })();

  let F=null;const eye=new V3(0,0,0),ahead=new V3(0,0,-1),P=new V3();
  // Where a look from your eyes that way meets the rock, within `far` m; null: nowhere.
  function meet(x,y,z,far){const l=hypot(x,y,z);let s=.4;for(let i=0;i<14;i++){const d=F(eye.x+x/l*s,eye.y+y/l*s,eye.z+z/l*s);if(d<.06)return [eye.x+x/l*(s-.08),eye.y+y/l*(s-.08),eye.z+z/l*(s-.08)];s+=d;if(s>far)return null;}return null;}

  // ---------- each step, each picture ----------
  let known=null,was=null,far=99;const n=[0,0,1],lie=[[0,0,0],[0,0,0]],at=[0,0,-1];
  function step(dt,M,body){
    if(body!==known){known=body;F=body.F;body.moves.push(m=>{was=null;rules.turn(m);});}
    const tug=M.tug(),q=M.tell();if(tufts)tufts.step(dt,tug,M.S.v);rules.step(dt,tug,M.S.v,q);if(body.S.here<0)S.torn*=Math.exp(-dt*6);
  }
  const v=new V3(),w=[0,0,0],mod=(a,b)=>((a%b)+b)%b;let then=0;
  // After cubes.view: camera: in your frame.
  function view(camera){
    const body=known,now=S.t;if(!body)return;const step1=max(0,Math.min(.1,now-then));vines.view(max(.001,now-then));then=now;const e=camera.matrixWorld.elements;eye.set(e[12],e[13],e[14]);ahead.set(-e[8],-e[9],-e[10]);
    U.look.value.setFromMatrix4(camera.matrixWorldInverse);U.here3.value.setFromMatrix4(cubes.U.here.value);U.dot1.value=cubes.U.dotAt.value*.5;const f=v=>v.applyMatrix3(U.here3.value);
    // The common lean, in his world.
    for(let k=0;k<2;k++)for(let i=0;i<N;i++){rules.lean(k,i*airRules.BACK,w);f(A.gust.value[k*N+i].set(w[0],w[1],w[2]));}f(A.gustTo.value.set(S.to[0],S.to[1],S.to[2]));A.stir.value=S.stir;
    // The boxes: where their corners are from your eyes.
    const set=(o,q,B)=>o.set(mod(q[0]-eye.x,B),mod(q[1]-eye.y,B),mod(q[2]-eye.z,B)),O=U.off.value,I=BOX.length;for(let i=WALL;i<I;i++)set(O[i],i===WALL?S.sift:S.at,BOX[i][1]);set(O[I+1],S.leaf,48);U.fast.value[0].fromArray(S.u);U.fast.value[1].fromArray(S.us);U.torn.value=S.torn;U.loose.value=S.loose;
    air.geometry.instanceCount=body.S.here<0?0:ALL;/* (never put away, only empty: so its shader is made with the others, not at his first step) */
    // The rock before you: where you look at it, or else the nearest; which way it faces.
    if(F&&!body.S.wait){const h=.35,q=meet(ahead.x,ahead.y,ahead.z,7);let x,y,z;if(q)[x,y,z]=q;else{x=eye.x;y=eye.y;z=eye.z;const d=F(x,y,z);if(d<7){for(let i=0;i<3;i++)w[i]=F(x+(i===0?h:0),y+(i===1?h:0),z+(i===2?h:0))-F(x-(i===0?h:0),y-(i===1?h:0),z-(i===2?h:0));const l=hypot(...w)||1;x-=w[0]/l*d;y-=w[1]/l*d;z-=w[2]/l*d;}else x=1e3;}
      far=hypot(x-eye.x,y-eye.y,z-eye.z);if(far<7){for(let i=0;i<3;i++)w[i]=F(x+(i===0?h:0),y+(i===1?h:0),z+(i===2?h:0))-F(x-(i===0?h:0),y-(i===1?h:0),z-(i===2?h:0));const l=hypot(...w)||1;for(let i=0;i<3;i++)n[i]+=(w[i]/l-n[i])*.15;if(hypot(...n)<.1)n[2]=1;at[0]=x-eye.x;at[1]=y-eye.y;at[2]=z-eye.z;}}
    v.fromArray(n).normalize();U.wall.value.set(v.x,v.y,v.z,max(.1,far));U.wallAt.value.fromArray(at);U.wallR.value.set(v.z,0,-v.x);if(U.wallR.value.lengthSq()<.02)U.wallR.value.set(1,0,0);U.wallR.value.normalize();U.wallU.value.crossVectors(v,U.wallR.value).normalize();
    {const a=S.us[0]*v.x+S.us[1]*v.y+S.us[2]*v.z,l=hypot(S.us[0],S.us[1],S.us[2]),k=l>.2?Math.min(1,max(0,(Math.abs(a)/l-.55)/.4)):0,q=U.press.value;q.set(mod(q.x-a*step1,2340),k*k*(3-2*k)*.45,a<0?1:-1);}
    // (The grit on it goes by what has changed since the last picture: so it stays where it is when the rock before you faces another way.)
    P.copy(eye).add(U.wallAt.value);const p=U.wallR.value,u=U.wallU.value,WR=airRules.WRAP;[S.sift,S.stone].forEach((q,k)=>{const o=lie[k],B=k?STONES[1]*20:65;if(was){for(let i=0;i<3;i++)w[i]=mod(q[i]-was[k*3+i]+WR/2,WR)-WR/2;const a=w[0]-P.x+was[6],b=w[1]-P.y+was[7],c=w[2]-P.z+was[8];o[0]=mod(o[0]+a*p.x+b*p.y+c*p.z,B);o[1]=mod(o[1]+a*u.x+b*u.y+c*u.z,B);o[2]=mod(o[2]+w[0]*v.x+w[1]*v.y+w[2]*v.z,4);}});
    was=was||[];for(let i=0;i<3;i++){was[i]=S.sift[i];was[3+i]=S.stone[i];O[i].fromArray(lie[0]);}was[6]=P.x;was[7]=P.y;was[8]=P.z;O[I].fromArray(lie[1]);
  }
  return {step,view,drop:rules.drop,S,rules,U,vines,BOX,ALL,meshes:[air,vines.mesh]};
};
// ---------- the common lean ----------
// gust: how all leans (his world's axes, 1: as far as ever): the crowns now and at the N-1 moments before, then the twigs and the grass; gustTo: which way the wind goes, 0..1; stir: how all shivers.
giantAir.U={gust:{value:Array.from({length:16},()=>new THREE.Vector3())},gustTo:{value:new THREE.Vector3()},stir:{value:0}};
giantAir.glsl=`uniform vec3 gust[16],gustTo;uniform float stir;
    // At a place of his world: what lies up the wind first, so that a wave runs through a wood; own: each a little after its neighbour (0..1); light: 0 a crown .. 1 twigs, grass.
    vec3 gustAt(vec3 w,float own,float light){vec3 o=w-cameraPosition;float d=clamp(1.2+dot(o,gustTo)*.028+own*1.5,0.,6.99),r=length(o);int i=int(d);float f=d-float(i);return mix(mix(gust[i],gust[i+1],f),mix(gust[i+8],gust[i+9],f),light)*(1.-smoothstep(500.,1100.,r));}
    vec3 shiver(float own){return stir*vec3(sin(time*31.+own*50.),sin(time*27.+own*90.),cos(time*29.+own*70.));}
    // A leaf, or a twig full of them: it streams with the wind, each a little its own way.
    vec3 stream(vec3 foot,float own){return gustAt(foot,own,1.)*(.05+.16*own)+shiver(own)*.05;}
    // A tree: y: how far up it (0..1), r: how far from its stem, h: how high (his units). The stem stands, the crown goes; going up he presses the boughs down, going down he lifts them.
    vec3 bow(vec3 foot,vec3 up,float y,float r,float h,float own){vec3 L=gustAt(foot,own,.3+.3*y)*(.85/(1.+.33*h));float n=dot(L,up),q=y*y*(1.5-.5*y);vec3 S=L-up*n;return h*(S*q-up*dot(S,S)*q*.45)+up*n*(q*.20*h+.95*r);}
    // A heap of leaves of an ancient tree: its bough hardly gives way, it does. p: from its middle, R: how large.
    vec3 bowHeap(vec3 mid,vec3 up,vec3 p,float R,float own){vec3 L=gustAt(mid,own,.5);float n=dot(L,up);return (L-up*n)*(.50*R+.60*max(0.,p.y+R*.5))+up*n*(.24*R+.60*length(p.xz));}
    // What hangs, v: how far down (0..1), L: how long (his units), out0: away from the rock: the longer, the slower and the less.
    vec3 hang(vec3 w,vec3 down,vec3 out0,float v,float L,float own){vec3 g=gustAt(w,own+v*1.4,.4)*(1.9/(1.+.22*L));float n=dot(g,down);vec3 S=g-down*n;S-=out0*min(0.,dot(S,out0))*.9;return S*v*v-down*(max(0.,-n)*.55+dot(S,S)*.4)*v*v;}
`;
if(typeof module!=='undefined')module.exports={airRules};
