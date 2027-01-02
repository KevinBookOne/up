'use strict';
// HOW THE SLIME SNAIL LOOKS (slime-snail.js): an old shell, worn chalky, with moss in its seams and the scars of a hundred years; a grey wet body in folds, that fits itself to every bump of his rock; its slime.
// snailForm: its triangles (pure): shell(): in the shell's own metres; body(): told by [aside, so far behind the nose, so high], each eye by [which, how far along, round]; frames(c, pose): how the body lies just now: FRAMES places along it, each with its ways and the rock under it.
// snailLook(scene, level, H): draws a herd: for each a shell, a body, and one mesh that lies on his rock along its way: the slime, its shadow. Lit by his world where he is the great giant, else by the small leg's own sun (as foe-beetle-look.js). Browser only.
const snailForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,pow,floor,exp,sign}=Math,R=snailRules,{add,sub,dot,unit,cross,mix,mix3,ease,len}=R,FRAMES=20,BIT=R.LONG/(FRAMES-1);
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // P: places, N: ways out, Q: four numbers for the shader, B: four more, I: corners.
  class Bag{constructor(){this.P=[];this.N=[];this.Q=[];this.B=[];this.I=[];}
    v(p,n,q,b=[0,0,0,0]){this.P.push(...p);this.N.push(...n);this.Q.push(...q);this.B.push(...b);return this.P.length/3-1;}}
  // ---------- the shell ----------
  // Once round the tube: from its outside (0) over the side of the tip and its inside back. Q: [round, how far along (rad), open to the sky, 0 shell | 1 its lip and inside].
  // Its outside is not even: ribs of growth, now and then a thick one where it once rested a winter; old dents.
  function shell(){
    const b=new Bag(),NR=30,DT=.105,E0=R.END,N=Math.ceil((E0-R.FROM)/DT),tube=(t,f,r)=>{const c=R.middle(t),e=1e-3,T=unit(sub(R.middle(t+e),R.middle(t-e))),U0=sub(c,axis(R.middle(min(0,t)))),U=unit(sub(U0,T.map(v=>v*dot(U0,T)))),V=cross(T,U),n=add(U.map(v=>v*cos(f)),V,sin(f));return {p:add(c,n,r),n,T};};
    const base=sub(R.middle(0),[0,0,0]),mid=(()=>{const a=R.middle(R.FROM);return a;})();function axis(c){const v=sub(c,mid);return add(mid,R.A,dot(v,R.A));}
    const inside=(p,t)=>{for(const q of R.BALLS){if(abs(q[4]-t)<1.5)continue;if(hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<q[3]-.06)return true;}return false;};
    const swell=(t,f)=>{const r=R.wide(t),k=t/1.13,w=k-floor(k),rest=exp(-pow(min(w,1-w)/.10,2))*(.4+.6*hash(floor(k+.5),3));return r*(.030*rest+.026*(noise(t*3.1+9+cos(f),sin(f)*1.6+4,2)-.5)+.012*(noise(t*11+cos(f)*2,sin(f)*3,5)-.5)-.05*pow(max(0,noise(t*1.7+3+cos(f)*.8,sin(f)*1.4,8)-.60)/.40,2)*1.8);};
    const at=(j,i)=>{const t=E0-j/N*(E0-R.FROM),f=i/NR*2*PI,lip=ease(E0-.30,E0,t);return {t,f,r:R.wide(t)*(1+.10*lip*lip)+swell(t,f)*(1-lip)};};
    const G=[];for(let j=0;j<=N;j++)for(let i=0;i<=NR;i++){const q=at(j,i),k=tube(q.t,q.f,q.r);G.push({...k,...q,hide:inside(k.p,q.t)});}
    const m=NR+1,g=(j,i)=>G[max(0,min(N,j))*m+(i+NR)%NR];
    for(let j=0;j<=N;j++)for(let i=0;i<=NR;i++){const q=G[j*m+i],n=unit(cross(sub(g(j,i+1).p,g(j,i-1).p),sub(g(j+1,i).p,g(j-1,i).p))),s=dot(n,q.n)<0?-1:1,N_=n.map(v=>v*s);let o=1;for(const h of [.08,.2]){const p=add(q.p,N_,h);let d=9;for(const c of R.BALLS)d=min(d,hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-c[3]);o=min(o,max(0,d)/h);}b.v(q.p,N_,[q.f,q.t,min(1,.12+.88*o),0]);}
    for(let j=0;j<N;j++)for(let i=0;i<NR;i++){const a=j*m+i,c=a+1,d=a+m,e=d+1;if(G[a].hide&&G[c].hide&&G[d].hide&&G[e].hide)continue;b.I.push(a,c,d,c,e,d);}
    {const c=add(R.middle(R.FROM),R.A,R.wide(R.FROM)*.9),e=b.v(c,R.A.slice(),[0,R.FROM,1,0]);for(let i=0;i<NR;i++)b.I.push(N*m+i,N*m+i+1,e);}// (its tip is shut)
    // Its lip, thick and pale, and the smooth inside, as far as one can look into it.
    const L=8,o=b.P.length/3;for(let j=0;j<=L;j++)for(let i=0;i<=NR;i++){const f=i/NR*2*PI,k=j/L,a=j<3?j/2*PI/2:PI/2,t=j<3?.05*sin(a*2):-(j-2)*.16,r=R.wide(E0+min(0,t))*(j<3?1.10-.15*(1-cos(a)):.93-.02*(j>4?1:0))*(1+.03*min(1,j/2)*(noise(cos(f)*2.4+5,sin(f)*2.4+j,4)-.5))/* (it begins just where the shell ends) */,q=tube(E0+min(0,t),f,r),n=j<3?unit(add(q.n.map(v=>v*cos(a)),q.T,sin(a)+.2)):q.n.map(v=>-v);b.v(j<3?add(q.p,q.T,.045*sin(a)):q.p,n,[f,k,j<3?.9:max(.05,.6-.12*j),1]);}
    for(let j=0;j<L;j++)for(let i=0;i<NR;i++){const a=o+j*m+i,c=a+1,d=a+m,e=d+1;b.I.push(a,d,c,c,d,e);}
    // What fills its mouth: its flesh, from the thick edge of its mantle down to the back of its foot. Q[3]: 2.
    const n1=b.P.length/3,K=20,rim=i=>tube(E0-.10,i/NR*2*PI,R.wide(E0-.10)*.955),mouth=tube(E0-.10,0,0),low=(()=>{let k=0,m=-9;for(let i=0;i<NR;i++){const y=rim(i).p[1]*1.4+rim(i).p[0]*0;if(y>m){m=y;k=i;}}return k;})(),turns=(()=>{const a=rim(low+2).p,c=mouth.p,q=rim(low).p;return Math.sign((a[0]-c[0])*(q[1]-c[1])-(a[1]-c[1])*(q[0]-c[0]))||1;})();
    const foot=i=>{const f=(i-low)/NR*2*PI;return [.47*sin(f)*turns,.10+.78*cos(f),.02];},loft=(j,i)=>{const k=j/K,a=rim(i),c=foot(i),g=ease(0,1,k),e=.075*sin(min(1,k*4.6)*PI)*(1-k*.6)+.05*sin(k*PI)+.012*(noise(i*.9,k*9,3)-.5)*k;return add(add(mix3(a.p,c,g*.55+k*.45),unit(sub(a.p,mouth.p)),e),mouth.T,.055*sin(min(1,k*4.6)*PI));};
    for(let j=0;j<=K;j++)for(let i=0;i<=NR;i++){const p=loft(j,i),u=sub(loft(j,(i+1)%NR),loft(j,(i+NR-1)%NR)),v=sub(loft(min(K,j+1),i),loft(max(0,j-1),i));let n=unit(cross(u,v));if(dot(n,sub(p,mix3(mouth.p,[0,.12,.2],j/K)))<0)n=n.map(v=>-v);b.v(p,n,[i/NR*2*PI,j/K,.35+.5*j/K,2]);}
    for(let j=0;j<K;j++)for(let i=0;i<NR;i++){const a=n1+j*m+i,c=a+1,d=a+m,e=d+1;b.I.push(a,d,c,c,d,e);}
    return b;
  }
  // ---------- the body ----------
  // P: [aside, behind the nose, high] at rest; N: its way out there: [aside, back, up]. Q: [aside -1..1 of the foot's edge, behind the nose, round (m), 2 skin | 3 the edge of its foot].
  // The eyes: Q[3] 4 (skin), 5 (the eye itself); P: [round x, along 0..1, round y] of a stalk, B: [which 0..3, how thick there, 0, 0].
  function body(){
    const b=new Bag(),NA=72,NU=30,EDGE=5,place=(a,i)=>{
      const w=R.half(a),h=R.high(a),s=i<NU/2?-1:1,k=abs(i-NU/2)/(NU/2)*(NU/2);// (from its back, 0, down to its edge)
      const top=NU/2-EDGE;if(k<=top){const f=k/top*PI/2,x=w*pow(sin(f),.88),z=.055+(h-.055)*pow(max(0,cos(f)),.80);return [s*x,a,z];}
      const e=(k-top)/EDGE,x=w*(1+.24*e)+.02*e;return [s*x,a,mix(.055,.004,pow(e,.7))+.010*sin(e*PI)];};
    const A=j=>{const k=j/NA;return R.LONG*(k*.55+.45*k*k*(3-2*k)*.6+.45*.4*k*k);},rows=[];
    for(let j=0;j<=NA;j++)rows.push(A(j)*R.LONG/A(NA));const m=NU+1,p=(j,i)=>place(rows[max(0,min(NA,j))],max(0,min(NU,i)));
    for(let j=0;j<=NA;j++){let round=0;for(let i=0;i<=NU;i++){const q=p(j,i);if(i)round+=len(sub(q,p(j,i-1)));const u=sub(p(j,i+1),p(j,i-1)),v=j===0?sub(p(1,i),p(0,i)):sub(p(j+1,i),p(j-1,i));let n=unit(cross(u,v));if(n[2]<0&&abs(i-NU/2)<NU/2-EDGE)n=n.map(v=>-v);if(j===0)n=unit([q[0]*.6,-1,.25]);const e=abs(i-NU/2)>NU/2-EDGE;if(e&&n[2]<0)n=n.map(v=>-v);b.v(q,n,[q[0]/(R.half(rows[j])*1.24+.02),rows[j],round-0,e?3:2]);}}
    for(let j=0;j<NA;j++)for(let i=0;i<NU;i++){const a=j*m+i,c=a+1,d=a+m,e=d+1;b.I.push(a,c,d,c,e,d);}
    // (Its nose is shut.)
    const c=b.v([0,-.035,R.high(0)*.45],[0,-1,.2],[0,0,.2,2]);for(let i=0;i<NU;i++)b.I.push(c,i+1,i);
    for(let k=0;k<4;k++){const big=k<2,NT=big?18:9,NS=12,o=b.P.length/3,thick=t=>big?(.050-.027*ease(0,.8,t)+.016*exp(-pow((t-.94)/.055,2)))*(t>.985?.6:1):(.034-.012*t+.010*exp(-pow((t-.9)/.12,2)))*(t>.97?.5:1);
      for(let j=0;j<=NT;j++)for(let i=0;i<=NS;i++){const t=j/NT,f=i/NS*2*PI,r=j===NT?0:thick(t),dr=(thick(min(1,t+.02))-thick(max(0,t-.02)))/.04/(big?.62:.2);b.v([cos(f)*r,t,sin(f)*r],j===NT?[0,1,0]:unit([cos(f),-dr,sin(f)]),[f,t,r,big&&t>.972?5:4],[k,r,0,0]);}
      for(let j=0;j<NT;j++)for(let i=0;i<NS;i++){const a=o+j*(NS+1)+i,c=a+1,d=a+NS+1,e=d+1;b.I.push(a,d,c,c,d,e);}}
    return b;
  }
  // ---------- how the body lies ----------
  // Four numbers each: P: [place, so many times as wide], X: [to its right, so many times as high], N: [out of the rock, 0], H: how far out the rock lies there at -1, -.5, .5 and 1 of its foot. S: the eyes: root, B: which way, C: how they bend, all [x, y, z, how long]. O: they are told from there. (All in his part's metres.)
  const make=()=>({P:new Float32Array(FRAMES*4),X:new Float32Array(FRAMES*4),N:new Float32Array(FRAMES*4),H:new Float32Array(FRAMES*4),S:new Float32Array(16),B:new Float32Array(16),C:new Float32Array(16)}),q={p:[0,0,0],n:[0,0,0],t:[0,0,0],x:[0,0,0]};
  function frames(c,O,t,f){
    const W=c.W,K=c.k,k=c.in,hug=c.hug*(1-k);for(let i=0;i<FRAMES;i++){
      const a=i*BIT,e=W.at(c.s+(R.reach(a,k)-R.reach(R.LONG/2,1)*k+R.MOUTH[1]*k)*K,false,q),head=max(0,1.05-a),side=K*(c.turn*.42*head*head*(1-k)+R.MOUTH[0]*k),up=K*(.03+max(0,c.nod)*.10)*pow(max(0,.75-a)/.75,1.6)*(1-k)*(1-.7*hug),turn=c.turn*.80*head*(1-k),ct=cos(turn),st=sin(turn),w=R.half(a)*1.24+.02,wave=1+.05*sin(a*7.5+c.s*11)*(c.v>.02?1:.3);
      const disc=sqrt(max(.03,1-(2*a/R.LONG-1)**2)),ws=K*mix(wave,min(5,.665*disc/R.half(a)),k)*(1+.05*hug),hs=K*mix(mix(1,min(1.4,(.05+.62*disc)/R.high(a)),k)/* (a thick lump in the mouth of its shell) */,min(1.1,(.012+.075*disc*disc)/R.high(a)),c.low)/* (pressed flat only as the shell sinks) */*(1-.16*hug)*(1+.03*sin(a*7.5+c.s*11+1.2)),j=i*4;for(let m=0;m<3;m++){f.P[j+m]=e.p[m]-O[m]+e.x[m]*side+e.n[m]*up;f.X[j+m]=e.x[m]*ct-e.t[m]*st;f.N[j+m]=e.n[m];}
      f.P[j+3]=ws;f.X[j+3]=hs;f.N[j+3]=up;[-1,-.5,.5,1].forEach((u,m)=>{f.H[j+m]=max(-.30*K,min(.30*K,W.rock(e.row,e.k,u*w*ws+side)));});}
    // Its eyes: two long ones that look about, two short ones that feel the rock.
    for(let i=0;i<4;i++){const s=i%2?1:-1,big=i<2,a=big?.17:.05,m=Math.round(a/BIT)*4,g=a/BIT,j=Math.min(FRAMES-2,floor(g))*4,u=g-floor(g),L=K*(big?.62:.21)*(.02+.98*c.eyes),x=[0,1,2].map(v=>f.X[j+v]),n=[0,1,2].map(v=>f.N[j+v]),y=cross(n,x),z=big?R.high(a)*.80:R.high(a)*.42,w=s*(big?.105:.085),slow=sin(t*(big?.7:1.9)+i*2.1+c.seed),quick=sin(t*(big?1.7:3.1)+i*1.3);
      const o=[0,1,2].map(v=>mix(f.P[j+v],f.P[j+4+v],u)+x[v]*w*K+n[v]*(z-.03)*K),lean=c.turn*.5,d=big?[s*.34+lean*.5+.10*slow,.66+.05*quick,.72+c.nod*.3]:[s*.42+.12*slow,.86,-.16+.16*quick],e=big?[s*.10+lean*.35+.05*quick,.10-.05*slow,.10*slow]:[.03*slow,.02,-.05];
      const way=unit([0,1,2].map(v=>x[v]*d[0]+y[v]*d[1]+n[v]*d[2]));for(let v=0;v<3;v++){f.S[i*4+v]=o[v];f.B[i*4+v]=way[v];f.C[i*4+v]=(x[v]*e[0]+y[v]*e[1]+n[v]*e[2])*c.eyes*K;}f.S[i*4+3]=L;f.B[i*4+3]=(.55+.45*c.eyes)*K*(1-ease(.5,.9,k));f.C[i*4+3]=0;}
    return f;
  }
  // Where a corner of the body is then (as the shader below does it): for checks and pictures without a browser.
  function lies(f,p,n,q,b){
    const g=(A,i,v)=>A[i*4+v];
    if(q[3]>3.5){const i=b[0],s=[0,1,2].map(v=>g(f.S,i,v)),d=[0,1,2].map(v=>g(f.B,i,v)),c=[0,1,2].map(v=>g(f.C,i,v)),l=g(f.S,i,3),t=p[1],T=unit(add(d.map(v=>v*l),c,2*t*l/.6)),x=unit(cross(abs(T[1])<.9?[0,1,0]:[1,0,0],T)),y=cross(T,x),w=g(f.B,i,3);return {p:[0,1,2].map(v=>s[v]+d[v]*l*t+c[v]*t*t*l/.6+(x[v]*p[0]+y[v]*p[2])*w),n:unit([0,1,2].map(v=>x[v]*n[0]+T[v]*n[1]+y[v]*n[2]))};}
    const a=min(FRAMES-1.001,max(0,p[1])/BIT),i=floor(a),k=a-i,m=(A,v)=>mix(g(A,i,v),g(A,i+1,v),k),X=[0,1,2].map(v=>m(f.X,v)),N=[0,1,2].map(v=>m(f.N,v)),Y=cross(N,X),u=q[0],h=u<-.5?mix(m(f.H,0),m(f.H,1),(u+1)*2):u<0?mix(m(f.H,1),0,(u+.5)*2):u<.5?mix(0,m(f.H,2),u*2):mix(m(f.H,2),m(f.H,3),(u-.5)*2),low=1-min(1,p[2]/.34);
    return {p:[0,1,2].map(v=>m(f.P,v)+X[v]*p[0]*m(f.P,3)+N[v]*(p[2]*m(f.X,3)+h*low)-Y[v]*min(0,p[1])),n:unit([0,1,2].map(v=>X[v]*n[0]-Y[v]*n[1]+N[v]*n[2]))};
  }
  return {FRAMES,BIT,Bag,shell,body,make,frames,lies,hash,noise};
})();

// ---------- the light, the stuffs ----------
// NOISE: a small block of noise that repeats: xyz: which way it falls, a: how high. ENV: the light where it lives: on the great giant his world's own (scene.js, night.js), on the small leg that of giant-art.js. (Both as in foe-beetle-look.js.)
const snailStuff=(()=>{
  let map=null;const noise=()=>{if(map)return map;const N=32,{hash}=snailForm,H=new Float32Array(N*N*N),d=new Uint8Array(N*N*N*4),at=(x,y,z)=>H[((z+N)%N*N+(y+N)%N)*N+(x+N)%N],cell=(c,s)=>{const g=N/c,V=(i,j,k)=>hash((i+c)%c+s*31,(j+c)%c,(k+c)%c);return (x,y,z)=>{const i=x/g|0,j=y/g|0,k=z/g|0,e=t=>t*t*(3-2*t),u=e(x/g-i),v=e(y/g-j),w=e(z/g-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(V(i,j,k),V(i+1,j,k),u),m(V(i,j+1,k),V(i+1,j+1,k),u),v),m(m(V(i,j,k+1),V(i+1,j,k+1),u),m(V(i,j+1,k+1),V(i+1,j+1,k+1),u),v),w);};},a=cell(8,1),b=cell(16,2);
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++)H[i]=a(x,y,z)*.66+b(x,y,z)*.34;
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const q=[at(x+1,y,z)-at(x-1,y,z),at(x,y+1,z)-at(x,y-1,z),at(x,y,z+1)-at(x,y,z-1)];for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,127.5+q[j]*230));d[i*4+3]=H[i]*255;}
    map=new THREE.Data3DTexture(d,N,N,N);map.wrapS=map.wrapT=map.wrapR=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;};
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    #define SUNC sunCol
    #define SKYC skyCol
    #define DARK night
    // (His sun and his sky are twice as bright as those of the small leg: its colours are made for the small one. By night there is little enough.)
    #define LIT mix(.47,.75,night)
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}`;
  const LEG=`varying vec3 vF,vW;const vec3 sun=vec3(.5013,.6016,-.6217);uniform float seen;const vec3 SUNC=vec3(1.22,1.02,.72),SKYC=vec3(.24,.30,.37);const float DARK=0.,LIT=1.;
    float sunny(vec3 n){return seen;}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.17,.145,.105),SKYC,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}`;
  // hull: the middle of its shell (your frame) and how large it is: what it keeps the sun from.
  const HEAD=env=>`precision highp sampler3D;${env}
    uniform sampler3D noiseMap;uniform float sTime,sSize;uniform vec4 hull;varying vec3 vN;varying vec4 vQ;varying vec3 vP;
    vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}
    float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    // Cells: how far from the nearest edge between two, and which one.
    vec2 sCells(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=g+.15+.7*vec2(h1(i+g),h1(i+g+57.))-f;float d=dot(o,o);if(d<a){b=a;a=d;id=h1(i+g+13.);}else if(d<b)b=d;}return vec2(sqrt(b)-sqrt(a),id);}
    // How much of the sun its shell takes from a place.
    float sUnder(vec3 p,vec3 S){vec3 v=hull.xyz-p;float t=dot(v,S);if(t<0.)return 0.;float d=length(v-S*t);return 1.-smoothstep(hull.w*.72,hull.w*1.06,d);}
    `;
  const VERT={
    shell:`attribute vec4 q;uniform mat4 here;varying vec3 vF,vW,vN,vP;varying vec4 vQ;void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*normalize(mat3(modelMatrix)*normal);vP=position;vQ=q;gl_Position=projectionMatrix*viewMatrix*f;}`,
    // (As snailForm.lies.)
    body:`attribute vec4 q,b;uniform mat4 here;uniform vec4 fP[${snailForm.FRAMES}],fX[${snailForm.FRAMES}],fN[${snailForm.FRAMES}],fH[${snailForm.FRAMES}],eS[4],eB[4],eC[4];varying vec3 vF,vW,vN,vP;varying vec4 vQ;
      void main(){vec3 p,n;
        if(q.w>3.5){int i=int(b.x+.5);vec4 S=eS[i],B=eB[i];vec3 c=eC[i].xyz/.6;float l=S.w,t=position.y;vec3 T=normalize(B.xyz*l+c*2.*t*l+B.xyz*1e-4),x=normalize(cross(abs(T.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),T)),y=cross(T,x);p=S.xyz+B.xyz*l*t+c*t*t*l+(x*position.x+y*position.z)*B.w;n=normalize(x*normal.x+T*normal.y+y*normal.z);}
        else{float a=min(${(snailForm.FRAMES-1.001).toFixed(3)},max(0.,position.y)/${snailForm.BIT.toFixed(5)});int i=int(floor(a));float k=a-float(i);vec4 P=mix(fP[i],fP[i+1],k),X=mix(fX[i],fX[i+1],k),N=mix(fN[i],fN[i+1],k),H=mix(fH[i],fH[i+1],k);vec3 Y=cross(N.xyz,X.xyz);float u=q.x,h=u<-.5?mix(H.x,H.y,(u+1.)*2.):u<0.?mix(H.y,0.,(u+.5)*2.):u<.5?mix(0.,H.z,u*2.):mix(H.z,H.w,(u-.5)*2.);
          p=P.xyz+X.xyz*position.x*P.w+N.xyz*(position.z*X.w+h*(1.-min(1.,position.z/.34)))-Y*min(0.,position.y);n=normalize(X.xyz*normal.x-Y*normal.y+N.xyz*normal.z);}
        vec4 f=modelMatrix*vec4(p,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*normalize(mat3(modelMatrix)*n);vP=position;vQ=q;gl_Position=projectionMatrix*viewMatrix*f;}`,
    ground:`attribute vec4 q;attribute vec2 o;uniform mat4 here;varying vec3 vF,vW,vN,vP;varying vec4 vQ;varying vec2 vO;void main(){vO=o;vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*normalize(mat3(modelMatrix)*normal);vP=position;vQ=q;gl_Position=projectionMatrix*viewMatrix*f;}`};
  // The light that a wet skin throws back: k: sun there, w: how wet.
  const GLOSS=`vec3 sGloss(vec3 n,vec3 to,vec3 S,float k,float open,float w){vec3 r=reflect(-to,n);float f=pow(1.-max(0.,dot(n,to)),4.),y=smoothstep(-.3,.7,r.y),s=max(0.,dot(r,S));return w*((.055+.75*f)*mix(vec3(.16,.14,.11),SKYC*2.1,y)*open+SUNC*k*(1.5*pow(s,150.)+.20*pow(s,22.)));}`;
  const SHELL=env=>HEAD(env)+GLOSS+`void main(){vec3 n=normalize(vN),to=normalize(cameraPosition-vW);float away=distance(vW,cameraPosition),fine=1.-smoothstep(6.,20.,away),near=1.-smoothstep(1.5,6.,away),open=vQ.z,t=vQ.y,f=vQ.x;vec3 P=vP;
      vec4 g1=G(P,1.6),g2=G(P.zxy+3.,.55),g3=G(P+5.,.17),g4=G(P.yzx,.05);g4=mix(vec4(0.,0.,0.,.5),g4,fine);vec3 col,nl;float w=.0;
      if(vQ.w>1.5){   // its flesh, right up into the mouth of the shell: at the lip a thick pale collar, below it the same skin as on its back
        float r=(f>3.14159?f-6.28318:f)*.62,a=t*.62,collar=1.-smoothstep(.15,.24,t+(g2.a-.5)*.05);vec2 p=vec2(r*17.8,a*10.5)+g2.xy*.55+g1.xy*.5;float e=.06;vec2 c=sCells(p),cx=sCells(p+vec2(e,0.)),cy=sCells(p+vec2(0.,e));float bump=smoothstep(-.04,.46,c.x),bx=smoothstep(-.04,.46,cx.x)-bump,by=smoothstep(-.04,.46,cy.x)-bump;
        col=mix(vec3(.026,.025,.022),mix(vec3(.062,.059,.050),vec3(.128,.120,.098),clamp(c.y*.55+g1.a*.9-.25,0.,1.)),bump)*(.75+.5*g3.a);
        float rip=sin(r*34.+g2.a*5.);vec3 soft=mix(vec3(.120,.108,.080),vec3(.225,.205,.155),g2.a*.6+.18*rip+.2*g3.a)*(.75+.5*smoothstep(0.,.12,t));col=mix(col,soft,collar);
        vec3 U=normalize(dFdx(vW)*dFdy(r)-dFdy(vW)*dFdx(r)+1e-6),V=normalize(dFdx(vW)*dFdy(a)-dFdy(vW)*dFdx(a)+1e-6);float up=sign(dFdx(r)*dFdy(a)-dFdy(r)*dFdx(a));nl=normalize(n-(V*bx*up*-1.+U*by*up)*1.7*fine*(1.-collar)-g3.xyz*.14*fine-g2.xyz*.16);open=(.50+.5*smoothstep(.0,.30,t))*mix(.55+.45*bump,1.,collar);w=1.;}
      else if(vQ.w>.5){   // lip and inside: thick, worn smooth, pale
        col=mix(vec3(.33,.275,.205),vec3(.46,.415,.340),g2.a)*(.65+.5*g3.a);col=mix(col,vec3(.20,.13,.08),smoothstep(.62,.75,g1.a*.5+g3.a*.5)*.7);nl=normalize(n-(g3.xyz*.12+g4.xyz*.06));w=.25;}
      else{
        // Lines of growth, some thousand of them, bunched; and the old bands along it.
        float turn=t*${(1/(2*Math.PI)).toFixed(4)},old=smoothstep(0.,-14.,t),wob=(g2.a-.5)*.10+(g1.a-.5)*.14,l1=sin((t+wob*.5)*58.),l2=sin((t+wob*.35)*173.+g3.a*3.),line=l1*.5+l2*.35*fine,band=0.;
        for(int i=0;i<5;i++){float c=float(i)*.62-1.45,wd=.10+.07*h1(vec2(float(i),3.));band=max(band,(1.-smoothstep(wd,wd+.10,abs(sin((f-c)*.5)*2.+(g2.a-.5)*.22)))*(.55+.45*h1(vec2(float(i),9.))));}
        band*=.55+.45*smoothstep(.36,.6,g1.a);
        col=mix(vec3(.120,.080,.048),vec3(.245,.182,.115),clamp(g1.a*.8+.25*line+.1,0.,1.));col=mix(col,vec3(.085,.050,.032),band*.80);col*=.82+.36*g3.a;
        // The horny skin is worn off where it has rubbed on rock for a hundred years, most of all on the oldest turns: chalk, grey and pitted.
        float high_=.5+.5*cos(f-.35),big=G(P.zyx+2.,2.6).a,worn=smoothstep(.475,.600,big*.30+g1.a*.24+g2.a*.28+g3.a*.12+old*.22+high_*.10+.05*line);
        vec3 chalk=mix(vec3(.255,.236,.200),vec3(.43,.405,.350),g3.a*.7+g2.a*.4-.1);chalk*=1.-.35*smoothstep(.55,.72,g4.a*.5+g3.a*.5)*fine;col=mix(col,chalk,worn*.88);
        float rim=worn*(1.-worn)*4.;col*=1.-.30*rim*fine;
        // Scratches and scars across it.
        float cut=0.;for(int i=0;i<7;i++){float fi=float(i);vec2 m=vec2((f-3.14)*.55,t*.55+fi*1.05+.5),d=vec2(cos(fi*2.1+.4),sin(fi*2.1+.4));m-=(vec2(h1(vec2(fi,1.)),h1(vec2(fi,2.)))-.5)*1.6;float x=abs(dot(m,vec2(-d.y,d.x)))+.02*(g3.a-.5),y=abs(dot(m,d));cut=max(cut,(1.-smoothstep(.005,.018,x))*(1.-smoothstep(.06,.12+.36*h1(vec2(fi,5.)),y)));}
        col=mix(col,vec3(.42,.39,.33),cut*.7);
        nl=normalize(n-(g2.xyz*.10+g3.xyz*(.15+.22*worn)+g4.xyz*(.10+.25*worn)));{vec3 T=normalize(cross(n,vec3(.64,-.52,.50)));nl=normalize(nl+T*cos((t+wob*.5)*58.)*.11*(1.-.6*worn)+T*cos((t+wob*.35)*173.+g3.a*3.)*.10*fine*(1.-.5*worn));}
        // Moss in the seams and in the lee, lichen in rings on the chalk.
        float seam=1.-smoothstep(.25,.80,open),moss=smoothstep(.50,.63,g1.w*.0+G(P.yzx+9.,1.1).a*.40+g2.a*.26+g3.a*.12+seam*.36+old*.04+max(0.,n.y)*.11);vec3 green=mix(vec3(.030,.045,.014),vec3(.135,.165,.050),g3.a*.8+g4.a*.35);
        vec2 li=sCells(vec2((f>3.14159?f-6.28318:f)*2.7,t*2.7)+g2.xy*.35+g3.xy*.12);float ring=smoothstep(.12,.30,li.x)*step(.74,li.y)*smoothstep(.45,.6,g1.a+.12*worn);col=mix(col,mix(vec3(.36,.37,.29),vec3(.50,.38,.12),step(.88,li.y))*(.7+.5*g4.a),ring*.75*(1.-moss));
        col=mix(col,green,moss*.93)*(.16+.84*smoothstep(.10,.38,open));nl=normalize(mix(nl,normalize(n-(g3.xyz*.5+g4.xyz*.6)),moss));w=.42*(1.-worn*.75)*(1.-moss)*(1.-cut*.5);}
      if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);float k=sunny(n)*smoothstep(-.1,.25,dot(n,sun)+.1);vec3 c=col*light(nl,open,k)+sGloss(nl,to,sun,k,open,w);gl_FragColor=vec4(finish(c*LIT),1.);}`;
  const BODY=env=>HEAD(env)+GLOSS+`uniform vec3 sunF;void main(){vec3 n=normalize(vN),to=normalize(cameraPosition-vW);float away=distance(vW,cameraPosition),fine=1.-smoothstep(5.,16.,away),a=vP.y,open=1.;vec4 g1=G(vec3(vP.xy*1.3,vQ.z),.9),g2=G(vec3(vQ.z,a,vP.x)*1.1+3.,.35),g3=G(vec3(vP.x,a,vQ.z)+7.,.10);vec3 col,nl=n;float w=1.;
      if(vQ.w<2.5){   // skin: long warts in rows, with deep furrows between them: finer to the head, coarser on the back; a pale ridge down its neck
        float s=mix(23.,15.5,smoothstep(.2,1.4,a)),r=vQ.z-1.0;vec2 p=vec2(r*s*1.15,a*s*.60)+g2.xy*.55+g1.xy*.5;vec2 c=sCells(p);float e=.06;vec2 cx=sCells(p+vec2(e,0.)),cy=sCells(p+vec2(0.,e));float bump=smoothstep(-.04,.46,c.x),bx=smoothstep(-.04,.46,cx.x)-bump,by=smoothstep(-.04,.46,cy.x)-bump;
        float back=smoothstep(.34,.02,abs(vP.x))*smoothstep(1.9,.6,a);col=mix(vec3(.026,.025,.022),mix(vec3(.062,.059,.050),vec3(.128,.120,.098),clamp(c.y*.55+g1.a*.9-.25,0.,1.)),bump)*(1.-.30*back);float side=smoothstep(.055,.20,vP.z);col=mix(col*1.25+vec3(.018,.016,.011),col,side);col*=.75+.5*g3.a;
        vec3 U=normalize(dFdx(vF)*dFdy(vQ.z)-dFdy(vF)*dFdx(vQ.z)+1e-6),V=normalize(dFdx(vF)*dFdy(a)-dFdy(vF)*dFdx(a)+1e-6);U=mat3(here2)*U;V=mat3(here2)*V;float up=sign(dFdx(vQ.z)*dFdy(a)-dFdy(vQ.z)*dFdx(a));nl=normalize(n-(V*bx*up*-1.+U*by*up)*1.7*fine*side-g3.xyz*.12*fine-g2.xyz*.16);open=.55+.45*bump;}
      else if(vQ.w<3.5){   // the edge of its foot: thin, pale, in small waves
        float r=abs(vQ.x),rip=sin(a*46.+g2.a*5.);col=mix(vec3(.165,.148,.105),vec3(.285,.260,.190),g2.a*.7+.2*rip)*(.8+.4*g3.a);col=mix(col,vec3(.13,.115,.08),smoothstep(.95,.80,r)*.5);nl=normalize(n-g3.xyz*.22);open=.8;}
      else if(vQ.w<4.5){float r=sin(vQ.y*70.+g3.a*4.);col=mix(vec3(.055,.052,.043),vec3(.130,.120,.095),vQ.y*.6+.25*r*fine+g2.a*.2);nl=normalize(n-g3.xyz*.18);}
      else{col=vec3(.012,.011,.010);w=2.2;}
      if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);float k=sunny(n)*(1.-sUnder(vF+normalize(sunF)*.02,normalize(sunF))*.92);
      // (Light goes a little way into it: its edge glows where the sun is behind it.)
      vec3 c=col*light(nl,open,k)+col*SUNC*k*.35*pow(max(0.,1.-abs(dot(n,to))),2.)+sGloss(nl,to,sun,k,open,w*.95);gl_FragColor=vec4(finish(c*LIT),1.);}`.replace('uniform vec3 sunF;','uniform vec3 sunF;uniform mat4 here2;');
  // THE SLIME, and its shadow: one mesh on the rock. vQ: [aside (m), along (m), row, rock there]. born: when each row was laid. wide: half as wide (m).
  // SLIME: sRims 1: wider or narrower than ever (slime-snail.js: rims): how far each row goes to the left and to the right, and how much of that it has run already; sFoot: as it comes out from under the foot; vO: where this place lies on another lane, too (row, aside): only one of the two is drawn.
  const GROUND=env=>HEAD(env)+GLOSS+`uniform vec3 sunF;uniform highp sampler2D born;uniform float sWide,WET,DULL,rows,sDay,sRims,sFoot,sEnd;uniform highp sampler2D rims;uniform vec4 foot;varying vec2 vO;
    // (So far inside its rim a place is, m.)
    float sGoes(float r,float c){vec4 v=texelFetch(rims,ivec2(int(mod(r,rows)+.5),0),0);float e=c>0.?v.y:v.x;return e<sFoot?e:sFoot+(e-sFoot)*v.z;}
    float sInside(float r,float k,float c){return mix(sGoes(r,c),sGoes(r+1.,c),k)-abs(c);}
    float sLaid(float r){return texelFetch(born,ivec2(int(mod(r,rows)+.5),0),0).r;}
    // x: how wet, y: how much of it is still there.
    vec2 sState(float b,float j){float t=sTime-b;if(t<0.)return vec2(1.);t+=j;return vec2(1.-smoothstep(WET-.5,WET+.5,t),1.-smoothstep(WET+1.5,WET+DULL,t));}
    void main(){if(vQ.w<.98)discard;float r0=floor(vQ.z),k0=vQ.z-r0;vec3 n=normalize(vN),to=normalize(cameraPosition-vW);float away=distance(vW,cameraPosition),fine=1.-smoothstep(7.,24.,away);vec2 q=vec2(vQ.x/sWide,vQ.y);
      vec4 g1=G(vec3(q*vec2(1.,1.),1.),.9),g2=G(vec3(q.x*2.2,q.y*1.1,4.),.42),st=G(vec3(q.x*6.,q.y*.55,7.),.9);
      vec2 s=mix(sState(sLaid(r0),(g1.a-.5)*5.),sState(sLaid(r0+1.),(g1.a-.5)*5.),k0);
      // The dark under it: its foot on the rock, its shell between the rock and the sun.
      vec3 S=normalize(sunF);float shade=sUnder(vF,S)*sDay*max(0.,min(1.,dot(n,sun)*2.4))*.50,ao=foot.w*.55*(1.-smoothstep(.10,1.35*sSize,length(vF-foot.xyz)-.15*sSize));float dark=1.-(1.-shade)*(1.-ao);
      float x=abs(q.x)+(G(vec3(sign(q.x)*3.+2.,q.y*1.2,2.),.55).a-.5)*.26,in_=1.-smoothstep(.90,.98,x),wet=s.x*in_,film=s.y*in_,ran=0.,over=0.,bead=0.;
      if(sRims>.5){float d=sInside(r0,k0,vQ.x);x=1.-d/sWide;in_=smoothstep(.0,.03,d);wet=s.x*in_;film=s.y*in_;ran=smoothstep(.02,.45,abs(vQ.x)-sFoot);
        float far=abs(vO.y);if(far<sEnd){float r2=floor(vO.x),k2=vO.x-r2,a=sEnd-abs(vQ.x),mine=smoothstep(.35,.65,a/max(1e-3,a+sEnd-far));vec2 t=mix(sState(sLaid(r2),(g1.a-.5)*5.),sState(sLaid(r2+1.),(g1.a-.5)*5.),k2)*smoothstep(.0,.03,sInside(r2,k2,vO.y));wet*=1.-t.x*(1.-mine);over=t.x;film*=1.-t.y*(1.-mine);dark*=mine;}}
      if(wet+film<.004){if(dark<.004)discard;gl_FragColor=vec4(0.,0.,0.,dark);return;}
      // Thicker at both edges, where the foot has pressed it out, and there not even; in between drawn in long threads, the way it went.
      float lump=G(vec3(vQ.x*3.,vQ.y*2.2,9.),.30).a,ridge=exp(-pow((x-.85)/.085,2.))*smoothstep(.30,.70,lump),thread=smoothstep(.42,.68,st.a)*(1.-smoothstep(.70,.95,x));
      // Wide: where it has run out to the sides its threads go that way, too, and it is thinner; where the foot went the two edges stay.
      vec4 sd=vec4(0.);if(sRims>.5&&sFoot>sWide*.99){bead=exp(-pow((x-.84)/.13,2.))*smoothstep(.0,.03,in_)*(.35+.65*smoothstep(.30,.62,lump))*(1.-over);if(ran>0.){vec3 a=dFdx(vF),b=dFdy(vF),e=cross(a,b),c=cross(b,e)*dFdx(vQ.y)+cross(e,a)*dFdy(vQ.y);/* (on the inner side of a bend the rows come together: no pleats) */float some=smoothstep(.45,.66,G(vec3(vQ.xy*.45,6.),.9).a)*(1.-smoothstep(1.3,2.6,length(c)/max(1e-12,dot(e,e))));sd=G(vec3(q.y*2.1+g1.x*.9+g2.x*.25,vQ.x*.8+g1.y*.5,3.),.7)*some;thread=mix(thread,smoothstep(.42,.68,sd.a)*(1.-smoothstep(.70,.95,x)),ran);}ridge=max(ridge,.30*exp(-pow((abs(q.x)-.85)/.14,2.))*smoothstep(.30,.70,lump));st=mix(st,vec4(0.,0.,0.,sd.a),ran);}
      vec3 T=normalize(dFdx(vW)*dFdy(vQ.x)-dFdy(vW)*dFdx(vQ.x)+1e-6),X=normalize(cross(T,n)+1e-5),nl=normalize(n+(X*(st.x*.46+(x-.85)*ridge*2.4*sign(q.x))+T*sd.x*.30*ran)*(.4+.6*fine)-(g2.xyz*.34+g1.xyz*.26));
      if(dot(nl,to)<0.05)nl=normalize(nl+to*.3);float k=sunny(n)*(1.-sUnder(vF,S)*sDay),thick=clamp(.40+.5*ridge+.45*thread,0.,1.3);
      vec3 l=light(nl,1.,k),r=reflect(-to,nl);float fr=pow(1.-max(0.,dot(nl,to)),3.),sp=max(0.,dot(r,sun));
      // Wet: clear as water, thinner to its edges: one sees the rock through it, darker, as rock is when it is wet; over it only glints: the sky where one looks along it, the sun in broken streaks.
      float thin=1.-smoothstep(.48,.97,x),lines=.22+.70*thread+.45*ridge+.30*ran;
      vec3 add=wet*((.022+.40*fr)*mix(vec3(.18,.19,.16),SKYC*2.2,smoothstep(-.3,.6,r.y))*lines*(.45+.75*thick)*(.40+.60*thin)+SUNC*k*(2.8*pow(sp,190.)+.10*pow(sp,34.))*(.10+.90*thread+.6*ridge+.35*ran)+vec3(.52,.60,.42)*l*(.004+.028*ridge+.010*thread+.075*bead+.022*thread*ran)+bead*(.05+.35*fr)*SKYC*.9);
      float a=wet*(.16+.26*thin+.10*ridge)*(1.-.22*ran);
      // Dull: a pale skin that cracks and flakes off.
      float dry=film*(1.-s.x)*(1.-over),gone=1.-s.y,crack=sCells(vec2(vQ.x*7.,vQ.y*6.)).x,hole=smoothstep(gone*1.1-.12,gone*1.1+.05,g2.a*.5+g1.a*.3+.12+crack*.25);dry*=hole;float c2=.40*dry*(.55+.45*smoothstep(.02,.10,crack))*(.6+.5*ridge+.3*st.a);
      vec3 zero=finish(vec3(0.)),lit=max(vec3(0.),finish(add*LIT)-zero)*(1.-ao*.5),pale=finish(vec3(.50,.51,.40)*light(n,1.,k)*LIT*(1.-ao*.6));
      float A=1.-(1.-a)*(1.-dark);gl_FragColor=vec4(lit*1.05+pale*c2+zero*a*.6,1.-(1.-A)*(1.-c2));}`;
  const one=()=>({sTime:{value:0},sSize:{value:1},hull:{value:new THREE.Vector4(0,0,0,.01)},seen:{value:1},sunF:{value:new THREE.Vector3(.5013,.6016,-.6217)},noiseMap:{value:noise()}});
  // host: {world, cubes}: the great giant's; null: the small leg.
  function material(what,host,more={},o={}){
    const u={...one(),...more},frag={shell:SHELL,body:BODY,ground:GROUND}[what],common={side:THREE.DoubleSide,...o};let m;
    if(host){const U=host.cubes.U;m=host.world.shader({...common,uniforms:{...u,here:U.here,here2:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},vertexShader:VERT[what],fragmentShader:frag(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);}
    else{const I={value:new THREE.Matrix4()};m=new THREE.ShaderMaterial({...common,uniforms:{...u,here:I,here2:I},vertexShader:VERT[what],fragmentShader:frag(LEG)});}
    return m;
  }
  const geometry=b=>{const g=new THREE.BufferGeometry();for(const [k,a,n] of [['position',b.P,3],['normal',b.N,3],['q',b.Q,4],['b',b.B,4]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.I),1));return g;};
  return {noise,material,geometry};
})();

// ---------- one herd ----------
function snailLook(scene,level,H){
  const R=snailRules,F=snailForm,S=snailStuff,{min,max,abs,hypot,floor}=Math,{add,sub,dot,cross,unit}=R,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,M4=THREE.Matrix4,V3=THREE.Vector3,SHOW=150;
  const X=new M4(),FRO=new M4(),v0=new V3(),shapes=snailLook.shapes||(snailLook.shapes={shell:S.geometry(F.shell()),body:S.geometry(F.body())}),all=[];
  const mesh=(g,m,order,name)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=order;o.visible=false;o.name=name;scene.add(o);all.push(o);return o;};
  const shine=typeof shotShine!=='undefined'?shotShine(scene,H.list.length):null;
  const bodies=H.list.map((c,i)=>{
    const f=F.make(),list=(A,n)=>({value:A}),born=new THREE.DataTexture(c.W.born,c.W.N,1,THREE.RedFormat,THREE.FloatType);born.needsUpdate=true;const rims=c.W.rim?new THREE.DataTexture(c.W.rim,c.W.N,1,THREE.RGBAFormat,THREE.FloatType):null;if(rims)rims.needsUpdate=true;/* SLIME */
    const sm=S.material('shell',host),bm=S.material('body',host,{fP:list(f.P),fX:list(f.X),fN:list(f.N),fH:list(f.H),eS:list(f.S),eB:list(f.B),eC:list(f.C)}),gm=S.material('ground',host,{born:{value:born},sWide:{value:R.HALF*c.k},WET:{value:c.own.wet},DULL:{value:R.DULL},rows:{value:c.W.N},sRims:{value:rims?1:0},rims:{value:rims},sFoot:{value:c.W.FOOT},sEnd:{value:c.W.END},sDay:{value:1},foot:{value:new THREE.Vector4()}},{transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    for(const m of [bm,gm])for(const k of ['sTime','sSize','hull','seen','sunF'])m.uniforms[k]=sm.uniforms[k];sm.uniforms.sSize.value=c.k;
    return {c,f,born,rims,sm,bm,gm,shell:mesh(shapes.shell,sm,0,'snail shell'),body:mesh(shapes.body,bm,0,'snail body'),ground:null,O:[0,0,0],at:0,had:-1,t:i*4.7,lit:1,look:0};});
  // What lies on the rock: its own net along the way (snailWay), each row twice at the seam.
  function lay(q){
    const W=q.c.W,N=W.N,C=W.COLS;q.O=W.line[0].p.map(Math.round);const n=(N+1)*C,P=new Float32Array(n*3),Q=new Float32Array(n*4),I=new Uint32Array(N*(C-1)*6);
    for(let i=0,k=0;i<=N;i++)for(let c=0;c<C;c++,k++){const r=i%N,j=(r*C+c)*3,g=W.line[r].n;for(let m=0;m<3;m++)P[k*3+m]=W.P[j+m]-q.O[m]+g[m]*.025;Q[k*4]=W.wide?W.C[r*C+c]:W.OFF[c];Q[k*4+1]=i===N?W.length:W.line[r].s;Q[k*4+2]=i;Q[k*4+3]=W.ok[r*C+c];
      // (Beside the slime its shadow ends at a step: it does not hang over it in the air.)
      if(abs(W.OFF[c])>.6*q.c.k){const e=c+(W.OFF[c]<0?1:-1),u=(r*C+e)*3;let h=0;for(let m=0;m<3;m++)h+=(W.P[j+m]-W.P[u+m])*g[m];if(abs(h)>(W.wide&&abs(W.C[r*C+c])<W.rim[r*4+(c*2<C?0:1)]+.3?3.2:1.2)*abs(W.OFF[c]-W.OFF[e]))Q[k*4+3]=0;}}
    for(let i=0,k=0;i<N;i++)for(let c=0;c<C-1;c++){const a=i*C+c,b=a+C;I[k++]=a;I[k++]=a+1;I[k++]=b;I[k++]=a+1;I[k++]=b+1;I[k++]=b;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('q',new THREE.BufferAttribute(Q,4));
    // (SLIME: where the lanes lie over one another; the last row is the first again, counted on.)
    if(W.rim){const O=new Float32Array(n*2).fill(1e3);if(W.other){O.set(W.other);for(let c=0;c<C;c++){const k=N*C+c,a=W.other[c*2],b=O[(k-C)*2];O[k*2]=a+(O[(k-C)*2+1]<1e3?N*Math.round((b-a)/N):0);O[k*2+1]=W.other[c*2+1];}}g.setAttribute('o',new THREE.BufferAttribute(O,2));}
    g.setIndex(new THREE.BufferAttribute(I,1));g.computeVertexNormals();
    // (Told out of the rock, whichever way round the corners go.)
    {const A=g.attributes.normal.array;for(let i=0,k=0;i<=N;i++)for(let c=0;c<C;c++,k++){const n=W.line[i%N].n;if(A[k*3]*n[0]+A[k*3+1]*n[1]+A[k*3+2]*n[2]<0)for(let m=0;m<3;m++)A[k*3+m]*=-1;}}
    q.ground=mesh(g,q.gm,1,'snail slime');
  }
  const SUN=[.5013,.6016,-.6217],sunAt=(p,n)=>{const a=add(p,n,1.2);for(let t=.3;t<22;){const f=H.rock(...add(a,SUN,t));if(f<.02)return 0;t+=max(.2,f*.8);}return 1;};
  function view(camera,dt,on){
    const wait=!!(level.body&&level.body.S.wait);FRO.fromArray(H.fro);const night=host&&host.world.night?host.world.night.k:0,E=camera.position;let sun=null;
    if(host){const s=v0.copy(host.world.U.sun.value);X.copy(host.cubes.U.here.value).invert();s.transformDirection(X);sun=[s.x,s.y,s.z];}
    for(const [i,q] of bodies.entries()){
      const c=q.c,W=c.W,here=c.st!=='off';if(here&&!q.ground)lay(q);
      const show=on&&here;let far=1e9;if(here){v0.set(...c.O).applyMatrix4(FRO);far=v0.distanceTo(E);}
      q.shell.visible=q.body.visible=wait||show&&far<SHOW;if(q.ground)q.ground.visible=wait||show&&far<SHOW+20;if(shine)shine.set(i,here?[v0.x,v0.y,v0.z]:[0,-1e4,0],.75*c.k,show&&far<60?.7*(1-c.in):0);if(!q.shell.visible)continue;
      const k=c.k,m=q.shell.matrix.set(c.X[0]*k,c.Y[0]*k,c.Z[0]*k,c.O[0],c.X[1]*k,c.Y[1]*k,c.Z[1]*k,c.O[1],c.X[2]*k,c.Y[2]*k,c.Z[2]*k,c.O[2],0,0,0,1).premultiply(FRO);if(!here){m.multiply(X.makeScale(1e-4,1e-4,1e-4));q.body.matrix.copy(m);continue;}
      q.t+=dt;F.frames(c,q.O,q.t,q.f);q.body.matrix.copy(FRO).multiply(X.makeTranslation(...q.O));q.ground.matrix.copy(q.body.matrix);
      if(q.had!==W.changed){q.had=W.changed;q.born.needsUpdate=true;if(q.rims)q.rims.needsUpdate=true;}
      const u=q.sm.uniforms;u.sTime.value=H.stats.clock;v0.set(-.05,.02,.78).applyMatrix4(m);u.hull.value.set(v0.x,v0.y,v0.z,.84*k);q.gm.uniforms.sDay.value=1-night;v0.set(0,0,-.05).applyMatrix4(m);q.gm.uniforms.foot.value.set(v0.x,v0.y,v0.z,.7+.3*c.in);
      if(sun)u.sunF.value.set(...sun);else{if((q.look-=dt)<=0){q.look=.2;q.lit=sunAt(c.O,c.Z);}u.seen.value+=(q.lit-u.seen.value)*min(1,dt*5);}
    }
    if(shine)shine.view(camera,H.stats.clock);
  }
  function gone(){for(const o of all){scene.remove(o);if(o.geometry!==shapes.shell&&o.geometry!==shapes.body)o.geometry.dispose();o.material.dispose();}for(const q of bodies){q.born.dispose();if(q.rims)q.rims.dispose();}if(shine)scene.remove(shine.mesh);}
  return {view,gone,bodies};
}
if(typeof module!=='undefined')module.exports={snailForm,snailLook};
