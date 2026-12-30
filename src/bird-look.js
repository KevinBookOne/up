'use strict';
// THE BIG OLD BIRD as it is seen (browser only; its body: bird-shape.js). One draw call; its bones are a small picture of numbers, new each frame.
// bigBirdMesh(paint): paint: as birdMesh's (birds.js): {uniforms, head: glsl before the fragment's, top: before the vertex's, world: where a place told from your eyes (vec3 rel) lies in the world, turn: mat3: your frame's axes -> the world's, view: mat3: your frame's -> the camera's, keep: bool of float R,
//   light: the colour vec3 c at vec3 w with the normal N, seen from V, thin: how much light comes through it, -> as it goes on the screen; shine: glsl vec3: the light of a mirror there: vec3 r: which way it looks (before `light`, added as colour)}.
// .draw({at: from your eyes to its middle, turn: [x, y, z axes, 9 numbers], q: the pose, t, breath, wind: how fast the air goes by it (0..1), blink (0..1), glow: its ring (0..1)}); mesh(mat): once for each scene.
function bigBirdMesh(paint){
  const S=bigBirdShape,B=bigBirdMesh.body||(bigBirdMesh.body=S.make()),V=THREE.Vector3,bones=new Float32Array(S.BONES*16),K=S.KINDS;
  const tex=new THREE.DataTexture(bones,4,S.BONES,THREE.RGBAFormat,THREE.FloatType),g=bigBirdMesh.form||(bigBirdMesh.form=new THREE.BufferGeometry());tex.needsUpdate=true;// (All of them share one form: each has only its own bones.)
  if(!g.index){const b=new THREE.InterleavedBuffer(B.data,S.COLS);
  [['position',3,0],['normal',3,3],['bb0',4,6],['bb1',4,10],['bb2',4,14],['bb3',4,18]].forEach(([n,k,o])=>g.setAttribute(n,new THREE.InterleavedBufferAttribute(b,k,o)));g.setIndex(new THREE.BufferAttribute(B.index,1));}
  const own={bbBones:{value:tex},bbAt:{value:new V()},bbTurn:{value:new THREE.Matrix3()},bbT:{value:0},bbBreath:{value:0},bbWind:{value:1},bbBlink:{value:0},bbGlow:{value:0},bbSize:{value:1}};
  const vertexShader=`uniform highp sampler2D bbBones;uniform vec3 bbAt;uniform mat3 bbTurn;uniform float bbT,bbBreath,bbWind,bbSize;attribute vec4 bb0,bb1,bb2,bb3;varying vec3 bW,bN,bTop,bLow,bP;varying vec4 bH;varying vec2 bX;
    vec3 bone(int k,vec3 v,float w){vec4 q=vec4(v,w);return vec3(dot(texelFetch(bbBones,ivec2(0,k),0),q),dot(texelFetch(bbBones,ivec2(1,k),0),q),dot(texelFetch(bbBones,ivec2(2,k),0),q));}
    void main(){
      if(bbSize<.001){gl_Position=vec4(0.,0.,2.,1.);return;}
      int a=int(bb0.x+.5),b=int(bb0.y+.5);vec3 p=position,n=normal;float what=bb1.z,u=bb1.x,seed=bb1.w;
      if(abs(what-${K.QUILL}.)<.5){   // a long feather bends up under its load, more to its tip; its tip trembles
        vec4 e=texelFetch(bbBones,ivec2(3,a),0);float s=p.x<0.?-1.:1.,x=abs(p.x),k=x/bb0.w,w=k*k;float up=e.x*w*bb0.w+e.z*bbWind*w*(.020*sin(bbT*23.+float(a)*2.4)+.014*sin(bbT*37.+float(a)*5.1));p.y+=up+p.z*e.y*w*1.6;n=normalize(n-vec3(s*2.*e.x*k,0.,e.y*w*1.6));
      }else if(abs(what-${K.CLOTH}.)<.5){   // the red band: in the wind it streams behind, else it hangs
        float l=-p.z,d=mix(1.35,.12,bbWind)*(1.-.35*bbWind*u),q=bbT*mix(3.2,9.5,bbWind)-u*7.+seed*9.;p=vec3(p.x+(.05+.10*bbWind)*u*sin(q),p.y-l*sin(d)+.09*u*cos(q*.8+1.),-l*cos(d));n=normalize(vec3(1.,.4*cos(q),.6*cos(q)));
      }else if(what<.5||what>7.5){if(a==0){float f=bbBreath*.022*exp(-(p.z-.45)*(p.z-.45)*1.6);p.xy*=1.+f;}else p+=n*bbWind*.006*sin(bbT*19.+seed*40.)*u;}
      vec3 q=bone(a,p,1.),m=bone(a,n,0.);if(bb0.z>.002){q=mix(q,bone(b,p,1.),bb0.z);m=mix(m,bone(b,n,0.),bb0.z);}
      mat3 T=${paint.turn};vec3 r=bbAt+bbTurn*q*bbSize,rel=T*r;bN=T*(bbTurn*m);bW=${paint.world};bTop=bb2.rgb;bLow=bb3.rgb;bX=vec2(bb2.w,bb3.w);bH=bb1;bP=position;
      gl_Position=projectionMatrix*vec4(${paint.view}*r,1.);${paint.keep?`float R=length(bbAt);if(!(${paint.keep}))gl_Position=vec4(0.,0.,2.,1.);`:''}}`;
  const fragmentShader=`uniform float bbT,bbBlink,bbGlow;varying vec3 bW,bN,bTop,bLow,bP;varying vec4 bH;varying vec2 bX;
    float bbH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float bbN(vec3 p){vec3 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(mix(bbH(i),bbH(i+vec3(1,0,0)),f.x),mix(bbH(i+vec3(0,1,0)),bbH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bbH(i+vec3(0,0,1)),bbH(i+vec3(1,0,1)),f.x),mix(bbH(i+vec3(0,1,1)),bbH(i+vec3(1,1,1)),f.x),f.y),f.z);}
    vec3 bbShine(vec3 r,vec3 w){${paint.shine||'return vec3(0.);'}}
    void main(){
      vec3 N=normalize(bN),V=normalize(cameraPosition-bW),w=bW,c=bTop,add=vec3(0.);float u=bH.x,v=bH.y,s=bH.w,thin=0.,open=bX.y,under=dot(N,V)<0.?1.:0.,av=abs(v),far=length(cameraPosition-bW);int k=int(bH.z+.5);
      if(k==${K.QUILL}){
        if(under>.5){N=-N;c=bLow;}else open=1.;thin=.38;
        // Dark bars, softer on its front half; barbs that run out aslant from the shaft; the shaft; the edge pale with wear, split here and there.
        float q=u*7.+av*.35,f=q*34.,fine=1.-smoothstep(.25,.7,fwidth(f)),bar=smoothstep(.15,.75,sin(u*19.+s*5.+av*1.3)+.5*(bbN(vec3(u*9.,v*3.,s*50.))-.5));
        float cell=floor(q*3.+s*7.),h=bbH(vec3(cell,s*31.,v>0.?1.:2.)),cut=fract(q*3.+s*7.);if(h>.80&&av>mix(.98,.40,(h-.80)*5.)&&cut<.16+.2*(av-.4)&&u>.18&&far<60.)discard;if(u>.90&&bbH(vec3(floor((v+u*.4)*9.),s*17.,3.))>.72&&u>.93+.05*bbH(vec3(floor((v+u*.4)*9.),s*7.,5.)))discard;
        c*=1.-max(0.,bX.x)*bar*(v<0.?.55:.22)*(under>.5?.6:1.);if(bX.x<0.&&under<.5)c=mix(c,vec3(.74,.70,.61),-bX.x*smoothstep(.80,.90,u+.05*(bbN(vec3(v*3.,s*40.,1.))-.5)));c*=1.+.16*fine*sin(f*6.2832);c*=.86+.28*bbN(vec3(u*5.,v*1.5,s*90.));
        c=mix(c,c*1.55+.025,.55*smoothstep(.74,1.,max(av,(u-.80)*5.)));float px=max(fwidth(v),.001),sh=1.-smoothstep(.045,.045+px*1.5,av);c=mix(c,under>.5?vec3(.62,.55,.43):vec3(.20,.165,.13),sh*.85*(1.-.6*u));
        c*=mix(under>.5?.50:.42,1.,smoothstep(.0,.46,u));N=normalize(N+cross(N,normalize(dFdx(bW)+1e-5))*0.);
      }else if(k==${K.DOWNY}){
        if(under>.5)N=-N;c=mix(bLow,bTop,smoothstep(-.35,.25,N.y));thin=.10;float q=u*9.+av*.7,f=q*5.,fine=1.-smoothstep(.25,.7,fwidth(f));
        c*=1.+.13*fine*sin(f*6.2832);c*=1.-max(0.,bX.x)*.5*smoothstep(.45,.7,u)*(1.-smoothstep(.80,.90,u));if(bX.x<0.)c*=1.+.62*bX.x*(1.-smoothstep(.05,.62,av+.16*bbN(vec3(u*9.,v*4.,s*60.))))*smoothstep(.15,.5,u);c=mix(c,c*1.18+.010,.5*smoothstep(.72,1.,max(av,(u-.70)*3.3)));c*=mix(.58,1.,smoothstep(.0,.62,u));if(far<30.&&av>.70+.30*bbH(vec3(floor(q*4.+s*9.),v>0.?1.:2.,s*31.))&&u<.97)discard;c=mix(c,c*.72,(1.-smoothstep(.03,.03+max(fwidth(v),.002)*2.,av))*.6*(1.-u));
      }else if(k==${K.HORN}){
        float n=bbN(vec3(bP.x*40.,bP.y*60.,bP.z*7.)),m=bbN(bP*vec3(90.,120.,26.));c*=.72+.42*n+.22*(m-.5);c=mix(c,vec3(.10,.08,.07),.7*smoothstep(.60,.75,bbN(bP*vec3(30.,46.,13.)+7.)));
        // The old break: a dark crooked line under the bronze.
        float z=bP.z-.78-.05*(bbN(vec3(bP.xy*30.,1.))-.5)-bP.y*.5;c*=1.-.75*(1.-smoothstep(.003,.009,abs(z)))*step(.5,1.-s);add=bbShine(reflect(-V,normalize(N+(m-.5)*.12)),w)*.10;
      }else if(k==${K.EYE}){
        float r=u/1.75*1.75,p=.30,i=.80;vec3 iris=mix(vec3(.95,.62,.16),vec3(.42,.16,.03),smoothstep(p,i,r))*(.75+.5*bbN(vec3(atan(v,r*.5)*9.,r*3.,s)));c=mix(vec3(.012,.010,.010),iris,smoothstep(p-.03,p+.04,r));c=mix(c,vec3(.05,.035,.03),smoothstep(i-.10,i,r));
        float lid=mix(.50,-1.02,bbBlink);if(v>lid||v<-.86){c=vec3(.23,.245,.27)*(.8+.4*bbN(bP*220.));c*=.75+.25*smoothstep(0.,.06,abs(v-lid));}else{vec3 R=reflect(-V,N);add=bbShine(R,w)*.45+vec3(.8,.85,.9)*smoothstep(.96,.985,dot(R,normalize(vec3(.35,.8,.45))));}
      }else if(k==${K.HIDE}){
        if(under>.5)N=-N;float n=bbN(bP*vec3(38.,38.,38.)),m=bbN(bP*9.);c*=.62+.55*n+.5*(m-.4);float e=abs(av-.80);c=mix(c,vec3(.55,.46,.32),(1.-smoothstep(.03,.06,e))*step(.45,fract(u*16.))*.55);c*=1.-.5*smoothstep(.90,1.,av);c=mix(c,vec3(.34,.27,.19),.5*smoothstep(.62,.80,m));add=bbShine(reflect(-V,N),w)*.05;
      }else if(k==${K.BRONZE}){
        float n=bbN(bP*46.),m=bbN(bP*14.+3.);vec3 R=reflect(-V,normalize(N+(n-.5)*.20));c=mix(c*vec3(.62,.50,.40),vec3(.15,.20,.165),.7*smoothstep(.50,.72,m)*(1.-.8*bX.x));c*=.55+.6*n;add=c*bbShine(R,w)*1.7;add+=vec3(1.,.70,.32)*bbGlow*bX.x*(.10+.35*pow(1.-abs(dot(N,V)),2.));
      }else if(k==${K.SCALE}){
        vec3 q=bP*vec3(70.,70.,52.);float n=bbN(q),e=bbN(q*.5+4.);c*=.60+.65*smoothstep(.25,.6,n)+.25*(e-.5);add=bbShine(reflect(-V,N),w)*.04;
      }else if(k==${K.CLOTH}){
        if(under>.5)N=-N;float n=bbN(vec3(u*9.,v*2.,s*20.));if(u>.80+.18*bbH(vec3(floor(v*3.5+s*9.),s*7.,1.))||av>.93-.25*smoothstep(.45,.6,bbN(vec3(u*14.,v>0.?3.:9.,s*30.)))*1.6)discard;c*=.70+.5*n+.08*sin(u*400.)*(1.-smoothstep(4.,12.,far));c=mix(c,vec3(.80,.70,.52),step(abs(av-.45),.07)*.6);thin=.45;add=c*bbGlow*.35;
      }else{if(under>.5){N=-N;}c*=.75+.4*bbN(bP*40.);}
      c*=mix(.42,1.,open);
      ${paint.light}
      gl_FragColor=vec4(c,1.);}`;
  const m=new THREE.ShaderMaterial({uniforms:{...paint.uniforms,...own},side:THREE.DoubleSide,vertexShader:(paint.top||'')+vertexShader,fragmentShader:paint.head+fragmentShader}),meshes=[];
  function draw(o){
    own.bbSize.value=o.size??1;if(own.bbSize.value<.001)return;if(!o.still){S.pose(o.q,bones);if(o.q.bare)for(const n of ['ring','chainF','chainB'])bones.fill(0,S.B[n]*16,S.B[n]*16+12);/* (no ring under it: it takes nobody along) */tex.needsUpdate=true;}own.bbAt.value.set(...o.at);const [a,b,c,d,e,f,g,h,i]=o.turn;own.bbTurn.value.set(a,d,g,b,e,h,c,f,i);
    own.bbT.value=o.t||0;own.bbBreath.value=o.breath||0;own.bbWind.value=o.wind??1;own.bbBlink.value=o.blink||0;own.bbGlow.value=o.glow||0;
  }
  return {geometry:g,material:m,uniforms:own,meshes,bones,draw,mesh(mat=m){const q=new THREE.Mesh(g,mat);q.frustumCulled=false;q.matrixAutoUpdate=false;q.name='big bird';meshes.push(q);return q;}};
}

// ---------- what hovers in its way: black cut stones of the giant's people, a torn chain on each; a blue crystal ----------
// One body, two forms (mesh(kind)); paint as above. Its own axes: x aside, y up, z against the way one comes.
function bigBirdThings(paint){
  const {sin,cos,PI,hypot,max,min,abs,sqrt}=Math,V=THREE.Vector3;
  function body(kind){
    const P=[],N=[],K=[],id=[];let seed=77;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),add=(p,n,k)=>{P.push(...p);N.push(...n);K.push(k);return P.length/3-1;};
    if(kind==='stone'){
      // A block with chipped edges: each side a net of 5 x 5, its corners worn.
      const h=[1.02,1.0,.62],side=[[0,1,2],[1,2,0],[2,0,1]],M=7;for(const [a,b,c] of side)for(const s of [1,-1]){const o=P.length/3;for(let j=0;j<=M;j++)for(let i=0;i<=M;i++){const q=[0,0,0],n=[0,0,0];q[a]=(i/M*2-1);q[b]=(j/M*2-1);q[c]=s;const w=q.map(v=>abs(v)>.8?1:0).reduce((x,y)=>x+y),r=w>1?.045+.05*abs(sin(q[0]*7.1+q[1]*5.3+q[2]*3.7)):0,l=hypot(...q);n[c]=s;const e=q.map((v,k)=>v*h[k]-(w>1&&abs(v)>.8?Math.sign(v)*r:0));add(e,w>1?q.map(v=>v/l):n,0);}
        for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=o+j*(M+1)+i,y=x+M+1;s>0?id.push(x,x+1,y,x+1,y+1,y):id.push(x,y,x+1,x+1,y,y+1);}}
      // The chain under it: links, the last one torn open.
      for(let k=0;k<9;k++){const y=-1.0-.20*k,o=P.length/3,t0=k===8?1.9:2*PI;for(let j=0;j<=10;j++){const a=j/10*t0,c=[.075*cos(a),.125*sin(a)];for(let i=0;i<5;i++){const t=i/5*2*PI,r=.022,e=[cos(a)*cos(t),sin(a)*cos(t),sin(t)],q=[c[0]+e[0]*r,c[1]+e[1]*r,e[2]*r];add(k%2?[q[0]+.35,y+q[1],q[2]]:[q[2]+.35,y+q[1],q[0]],k%2?e:[e[2],e[1],e[0]],1);}}
        for(let j=0;j<10;j++)for(let i=0;i<5;i++){const a=o+j*5+i,b=o+j*5+(i+1)%5;id.push(a,a+5,b,b,a+5,b+5);}}
    }else{
      // A crystal: one tall point, four small ones round it, each side flat.
      const spike=(x,y,z,dx,dy,dz,l,r,k=6)=>{const d=new V(dx,dy,dz).normalize(),u=new V(.3,.1,1).cross(d).normalize(),v=d.clone().cross(u),at=(t,a,q)=>new V(x,y,z).addScaledVector(d,l*t).addScaledVector(u,q*r*cos(a)).addScaledVector(v,q*r*sin(a)),a0=rnd()*6;for(let i=0;i<k;i++){const a=a0+i/k*2*PI,b=a0+(i+1)/k*2*PI;for(const [p,q,s,t] of [[at(-.55,a,0),at(-.55,b,0),at(-.10,b,1),at(-.10,a,1)],[at(-.10,a,1),at(-.10,b,1),at(.45,b,.86),at(.45,a,.86)],[at(.45,a,.86),at(.45,b,.86),at(1,b,0),at(1,a,0)]]){const n=t.clone().sub(q).cross(s.clone().sub(p));if(n.lengthSq()<1e-9)n.copy(s).sub(q).cross(t.clone().sub(q));n.normalize();const m=p.clone().add(q).add(s).add(t).multiplyScalar(.25).sub(new V(x,y,z));m.addScaledVector(d,-m.dot(d));if(n.dot(m)<0)n.negate();const o=[p,q,s,t].map(w=>add(w.toArray(),n.toArray(),2));id.push(o[0],o[1],o[2],o[0],o[2],o[3]);}}};
      spike(0,-.1,0,.05,1,.1,.62,.17);spike(.12,-.2,.05,.7,.8,.1,.36,.10);spike(-.12,-.2,-.03,-.8,.6,.2,.34,.09);spike(.02,-.2,.12,.1,.5,.9,.30,.085);spike(0,-.2,-.12,-.2,.6,-.8,.32,.09);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('bbK',new THREE.Float32BufferAttribute(K,1));g.setIndex(id);return g;
  }
  const noise=`float bbH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float bbN(vec3 p){vec3 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(mix(bbH(i),bbH(i+vec3(1,0,0)),f.x),mix(bbH(i+vec3(0,1,0)),bbH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bbH(i+vec3(0,0,1)),bbH(i+vec3(1,0,1)),f.x),mix(bbH(i+vec3(0,1,1)),bbH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const vertexShader=`uniform vec3 bbAt;uniform mat3 bbTurn;uniform float bbSize,bbT;attribute float bbK;varying vec3 bW,bN,bP,bO;varying float bK;
    void main(){if(bbSize<.001){gl_Position=vec4(0.,0.,2.,1.);return;}vec3 p=position,n=normal;if(bbK>.5&&bbK<1.5){float l=max(0.,-p.y-.9);p.x+=.10*l*l*sin(bbT*1.7);p.z+=.13*l*l*(.6+.4*sin(bbT*1.3+1.));}
      mat3 T=${paint.turn};vec3 r=bbAt+bbTurn*p*bbSize,rel=T*r;bN=T*(bbTurn*n);bW=${paint.world};bP=position;bO=normal;bK=bbK;gl_Position=projectionMatrix*vec4(${paint.view}*r,1.);${paint.keep?`float R=length(bbAt);if(!(${paint.keep}))gl_Position=vec4(0.,0.,2.,1.);`:''}}`;
  const fragmentShader=`uniform float bbT,bbSeed,bbFade;varying vec3 bW,bN,bP,bO;varying float bK;${noise}
    vec3 bbShine(vec3 r,vec3 w){${paint.shine||'return vec3(0.);'}}
    float bbSign(vec2 p,float k){vec3 h=fract(k*vec3(.3719,.6173,.8431)+vec3(.1,.5,.2));float d=abs(length(p)-.34)-.035;d=min(d,max(abs(p.x-(h.z-.5)*.2),abs(p.y)-.52)-.03);if(h.x>.4)d=min(d,max(abs(p.y+(h.y-.5)*.5),abs(p.x)-.40)-.03);d=min(d,length(p-vec2(.0,.0))-.08);return d;}
    void main(){vec3 N=normalize(bN),V=normalize(cameraPosition-bW),w=bW,add=vec3(0.),c;float thin=0.;if(dot(N,V)<0.)N=-N;
      if(bK<.5){float n=bbN(bP*6.+bbSeed),m=bbN(bP*21.+bbSeed),f=bbN(bP*60.);c=mix(vec3(.10,.105,.115),vec3(.23,.225,.22),n*.6+m*.4)*(.7+.5*f);vec3 a=abs(bP)/vec3(1.02,1.,.62);float e=max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z)));c=mix(c,vec3(.40,.38,.34),.55*smoothstep(.86,1.,e)*smoothstep(.35,.6,m));
        float d=abs(bO.z)>.5?bbSign(bP.xy,bbSeed*7.+1.):9.,cut=1.-smoothstep(.0,.02+fwidth(d),d),gold=cut*smoothstep(.34,.5,m);c=mix(c,vec3(.03),cut*.8);c=mix(c,vec3(.72,.50,.20),gold);add=bbShine(reflect(-V,normalize(N+(m-.5)*.25)),w)*mix(vec3(.06),vec3(.55,.40,.18),gold)+vec3(1.,.52,.16)*gold*(.34+.10*sin(bbT*1.9))/* (what holds it up glows in its sign: so it is seen by night, too) */;c=mix(c,vec3(.22,.29,.10)*(.6+.7*f),.75*smoothstep(.55,.75,n)*smoothstep(.2,.8,bO.y));
      }else if(bK<1.5){float n=bbN(bP*50.);c=vec3(.22,.13,.075)*(.6+.8*n);add=bbShine(reflect(-V,N),w)*.08;
      }else{float f=pow(1.-abs(dot(N,V)),2.),n=bbN(bP*9.);c=mix(vec3(.07,.24,.62),vec3(.35,.72,1.),.35*n+.6*f);thin=.6;add=bbShine(reflect(-V,N),w)*(.25+.6*f)+vec3(.12,.50,1.15)*(.95+.35*sin(bbT*2.6))*(.40+.60*n+.8*f);}
      ${paint.light}
      gl_FragColor=vec4(c,1.);}`;
  const geo={},base={};
  return {mesh(kind,mats){const g=geo[kind]||(geo[kind]=body(kind)),own={bbAt:{value:new V()},bbTurn:{value:new THREE.Matrix3()},bbSize:{value:0},bbT:{value:0},bbSeed:{value:Math.random()*9},bbFade:{value:1}},m=new THREE.ShaderMaterial({uniforms:{...paint.uniforms,...own},side:THREE.DoubleSide,vertexShader:(paint.top||'')+vertexShader,fragmentShader:paint.head+fragmentShader}),l=(mats||[m=>m]).map(f=>{const q=new THREE.Mesh(g,f(m));q.frustumCulled=false;q.matrixAutoUpdate=false;q.name='bird thing';return q;});return {own,l};}};
}

// ---------- in play (bird-play.js) ----------
// The bird, what comes in its way, some of its down as one's stick strikes. o: as bigBird's: paint, scenes, mats.
function bigBirdArt(scene,level,o){
  const look=level.look,paint=o.paint||{uniforms:look.U,head:look.common+(look.lightsGLSL||''),world:'cameraPosition+rel',turn:'mat3(1.)',view:'mat3(viewMatrix)',
    light:'vec3 l=WARM*(.98*max(0.,dot(N,sun))+thin*max(0.,-dot(N,sun)))*clouds(w.xz)+BLUE*(.86+.30*N.y)+vec3(.16,.19,.07)*max(0.,.3-N.y);c=haze(c*l+add,w);',
    shine:'float h=r.y;vec3 k=mix(FAR,vec3(.30,.52,.85),smoothstep(0.,.6,h));if(h<0.)k=mix(vec3(.50,.55,.40),vec3(.20,.26,.10),smoothstep(0.,-.4,h));return k+vec3(2.6,2.1,1.4)*pow(max(0.,dot(r,sun)),60.);'};
  const scenes=o.scenes||[scene],mats=o.mats||scenes.map(()=>m=>m),M=bigBirdMesh(paint),birds=scenes.map((s,i)=>{const m=M.mesh(mats[i](M.material));s.add(m);return m;}),T=bigBirdThings(paint),slots={stone:[],gift:[]};
  for(const [k,n] of [['stone',3],['gift',2]])for(let i=0;i<n;i++){const q=T.mesh(k,mats);q.l.forEach((m,j)=>scenes[j].add(m));slots[k].push(q);}
  // Others that only circle (circling): each its own bones, told every second picture.
  const flock=[];function other(i){if(!flock[i]){const N=bigBirdMesh(paint);flock[i]={N,l:scenes.map((s,j)=>{const m=N.mesh(mats[j](N.material));s.add(m);return m;})};}return flock[i];}for(let i=0;i<(o.others||0);i++)other(i);
  let frames=0,clock=0;const e=new THREE.Vector3(),stats={ms:0};
  return {mesh:M,birds,slots,stats,flock,view(camera,B,dt,more){
    const t0=performance.now(),S=B.S;clock+=dt;frames++;camera.updateMatrixWorld();e.setFromMatrixPosition(camera.matrixWorld);const on=S.st!=='away'&&S.size>.002,warm=frames<40;
    M.uniforms.bbSize.value=on?S.size:0;if(on)M.draw({at:[S.at[0]-e.x,S.at[1]-e.y,S.at[2]-e.z],turn:S.axes,q:B.pose(),t:clock,breath:S.breath,wind:S.wind,blink:S.blink,glow:S.glow,size:S.size});for(const m of birds)m.visible=on||warm;
    const n={stone:0,gift:0};for(const q of S.things){if(!q.axes||q.near>420||S.st!=='fly'||q.kind==='gift'&&q.done)continue;const s=slots[q.kind][n[q.kind]++];if(!s)continue;const a=.12*Math.sin(clock*.7+q.turn),c=Math.cos(q.turn*.15+a),z=Math.sin(q.turn*.15+a),A=q.axes,k=q.kind==='gift'?1.9:q.r/1.05,bob=.12*Math.sin(clock*1.1+q.turn*2);
      s.own.bbAt.value.set(q.at[0]-e.x+A[3]*bob,q.at[1]-e.y+A[4]*bob,q.at[2]-e.z+A[5]*bob);const x=[0,1,2].map(i=>A[i]*c-A[6+i]*z),y=[A[3],A[4],A[5]],w=[0,1,2].map(i=>A[6+i]*c+A[i]*z);s.own.bbTurn.value.set(x[0],y[0],w[0],x[1],y[1],w[1],x[2],y[2],w[2]);s.own.bbSize.value=k;s.own.bbT.value=clock+q.turn;s.used=frames;}
    for(const k in slots)for(const s of slots[k]){const u=s.used===frames;if(!u)s.own.bbSize.value=0;for(const m of s.l)m.visible=u||warm;}
    // more: {n, wide, at(v): from the middle of their circle to your frame, way(v)}, or none.
    flock.forEach((f,i)=>{const on=!!more&&i<more.n;if(on){const c=bigBirdRules.circling(i,clock,more.wide),p=more.at(c.at),A=[0,3,6].flatMap(k=>more.way(c.axes.slice(k,k+3)));f.N.draw({at:[p[0]-e.x,p[1]-e.y,p[2]-e.z],turn:A,q:c.q,still:(frames+i)%2===0&&f.told,t:clock+i*3,breath:c.breath,wind:.7,blink:c.blink,glow:0,size:.95-.05*i});f.told=true;}else f.N.uniforms.bbSize.value=0;for(const m of f.l)m.visible=on||warm;});
    stats.ms=performance.now()-t0;
  }};
}
