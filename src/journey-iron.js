'use strict';
// THE IRON ROUND A CLIMB (?level=journey): where one can't climb, one sees it: rows of old iron scales, each with two bronze rivets, and along their inner edge a thick rail. All rock inside of it can be climbed. Where it lies: journey-rock.js (shut).
// journeyScales(q): where the scales, the pieces of the rail and the rivets lie, told in the metres of the wall's part (pure, Node-tested); journeyIron(scene, walls, world, cubes): draws them (browser only).
const journeyScales=q=>{if(q.outline)return {scales:[],bars:[],rivets:[],corners:[],line:[],belt:[]};// VET: a wound has other armour (veteran-armour.js)
  const S=journeyRock.at(q),I=journeyRock.IRON,{floor,ceil,hypot,abs,max,min}=Math,{LOW,TOP,WIDE}=S,scales=[],bars=[],rivets=[],corners=[],hash=(x,y,n)=>{let h=Math.imul(x+611,374761393)^Math.imul(y+97,668265263)^Math.imul(n+(q.seed||1)*31,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
  const [nx,nz]=q.n,[sx,sz]=q.s,at=(u,v,o)=>{const w=S.plain(u,v)+I.T+o;return [nx*w+sx*u,v,nz*w+sz*u];},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],unit=a=>{const l=hypot(...a)||1;return a.map(k=>k/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  // The axes of the wall's face at a place: aside, up, out.
  const axes=(u,v)=>{const x=unit(sub(at(u+.5,v,0),at(u-.5,v,0))),y0=unit(sub(at(u,v+.5,0),at(u,v-.5,0))),z=unit(cross(x,y0));return [x,cross(z,x),z];};
  // In rows, one scale's height from the next as the rock runs (where it lies flat they lie close in height): the left side, the right side, and what is over and under the climb, each for itself.
  const lines=(u,a,b)=>{const l=[];let v=a,p=at(u(v),v,0);while(v<b){l.push(v);let d=I.HIGH;for(let n=0;n<6;n++){const e=at(u(v+d),v+d,0),k=hypot(...sub(e,p));if(k<=I.HIGH*1.04)break;d*=max(.3,I.HIGH/k);}v+=d;p=at(u(v),v,0);}return l;},mid0=v=>S.at0(max(LOW,min(TOP,v)));
  const lay=(l,from,to,which)=>{for(const [j,v] of l.entries()){const m=mid0(v);for(let i=floor(from/I.ACROSS);i<=ceil(to/I.ACROSS);i++){const a=(i+(j&1?.5:0))*I.ACROSS;if(a<from||a>=to)continue;const u=m+a,b=S.side(u,v)/* LIFT (shut) */;if(b<.45||b>WIDE-.9*hash(i,j,1+which))continue;if(b>WIDE-2.2&&hash(i,j,2+which)<.24)continue;/* (torn off, far out) */scales.push({at:at(u,v,0),axes:axes(u,v),id:hash(i,j,3),turn:(hash(i,j,4)-.5)*.10,loose:hash(i,j,5)>.94?.14:0,b});}}};
  {const r=q.half,e=r+I.BENT+WIDE+2,s=r+WIDE/2,k=Math.min(r,...(q.belts||[]).map(b=>b.half))-I.BENT/* LIFT: beside a belt it comes in nearer */;for(const to of [-1,1])lay(lines(v=>mid0(v)+to*s,LOW-WIDE,TOP+WIDE),to<0?-e:k,to<0?-k:e,to*20);lay(lines(mid0,LOW-WIDE,LOW),-k,k,40);lay(lines(mid0,TOP,TOP+WIDE),-k,k,60);}
  // The rail: up one side, over the top, down the other, along the bottom; in steps, as the rows go.
  const line=[],mid=I.BAR/2,BAND=I.HIGH*I.STEP,side=to=>{const l=[];for(let v=LOW;v<TOP-1e-6;v+=BAND){const e=min(TOP,v+BAND),r=S.rim(v+.01,to);for(let t=0;t<=4;t++){const y=v+(e-v)*t/4;l.push([S.at0(y)+to*(r+mid),y]);}}return l;},L=side(-1),R=side(1).reverse();
  L[0][1]-=mid;R[R.length-1][1]-=mid;L[L.length-1][1]+=mid;R[0][1]+=mid;line.push(...L,...R,L[0]);
  // (Where it turns, a block with one large rivet.)
  for(let i=1;i<line.length;i++){const a=line[(i-2+line.length)%line.length===line.length-1?line.length-2:i-1===0?line.length-2:i-2],b=line[i-1],c=line[i],d=(p,q)=>{const x=q[0]-p[0],y=q[1]-p[1],l=hypot(x,y)||1;return [x/l,y/l];},e=d(a,b),f=d(b,c);if(e[0]*f[0]+e[1]*f[1]>.86)continue;const P=at(...b,.0),A=axes(...b);corners.push({at:P,axes:A,id:hash(i,1,7)});rivets.push({at:P.map((v,k)=>v+A[2][k]*(I.RAIL+.09)),axes:A,r:.13,bronze:false});}
  let since=.6;for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],d=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.round(d/1.1));if(d<.05)continue;for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],e=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],P=at(...p,0),E=at(...e,0),along=unit(sub(E,P)),z=axes((p[0]+e[0])/2,(p[1]+e[1])/2)[2],x=unit(cross(along,z)),long=hypot(...sub(E,P)),c=P.map((v,i)=>(v+E[i])/2);
      bars.push({at:c,axes:[x,along,cross(x,along)],long:long+.02,id:hash(i,k,6)});if((since+=long)>=1.05){since=0;rivets.push({at:c.map((v,i)=>v+z[i]*(I.RAIL+.03)),axes:[x,along,z],r:.085,bronze:false});}}}
  let belt=[];if(q.belts){beltIron(q,S,I,{belt,bars,rivets,corners},{unit,sub,cross,hash});/* (none that lies in the rock) */belt=belt.filter(s=>S.at(...s.at,()=>6)>-.4);}// LIFT
  return {scales,bars,rivets,corners,line,belt};
};
// LIFT: THE BELTS right across a climb, no pick holds in them (journey-rock.js: belts): rows of the same scales, a rail along the foot, one round the edge that flares out; under a roof; on the side walls of the niche over it; round the rib that stands free. claw: metres aside from where the claws have gone up, metres over its foot.
const beltIron=(q,S,I,{belt,bars,rivets,corners},{unit,sub,cross,hash})=>{
  const [nx,nz]=q.n,[sx,sz]=q.s,{hypot,round,max,min,cos,sin,PI,ceil,abs}=Math,P=(u,v,w)=>[nx*w+sx*u,v,nz*w+sz*u],at=(u,v)=>P(u,v,S.iron(u,v)),plus=(a,b,k)=>a.map((v,i)=>v+b[i]*k),N=[nx,0,nz],A=[sx,0,sz],UP=[0,1,0];
  const axes=(u,v,e=.3)=>{const x=unit(sub(at(u+.5,v),at(u-.5,v))),y0=unit(sub(at(u,v+e),at(u,v-e))),z=unit(cross(x,y0));return [x,cross(z,x),z];};
  for(const [n,b] of q.belts.entries()){
    const {v0,v1,half,brow}=b,mid=v=>S.at0(v),add=(at,ax,i,j,o={})=>belt.push({at,axes:ax,id:hash(i,j,30+n),turn:(hash(i,j,40+n)-.5)*.09,wide:1,high:1,claw:[99,0],...o});
    // The rows, by the way up its face: from its foot to the roof, and from there on.
    for(const [a,z,k] of brow?[[v0,brow.v-.04,0],[brow.v+.04,v1,1]]:[[v0,v1,0]]){
      const l=[a];let long=0;for(let v=a,p=at(mid(v),v);v<z-1e-6;){v=min(z,v+.1);const e=at(mid(v),v);long+=hypot(...sub(e,p));p=e;l.push([v,long]);}l[0]=[a,0];const R=max(1,round(long/I.HIGH)),H=long/R;
      for(let j=0;j<R;j++){const s=(j+.5)*H,i=max(1,l.findIndex(e=>e[1]>=s)),[va,sa]=l[i-1],[vb,sb]=l[i],v=va+(vb-va)*(s-sa)/((sb-sa)||1),m=mid(v),W=2*half+1,c=round(W/I.ACROSS),row=j+k*7;
        for(let i=0;i<=c;i++){const u=m-W/2+(i+(row&1?.5:0))*W/c;if(abs(u-m)>half+.35)continue;add(at(u,v),axes(u,v,.18),i,row,{claw:[u-m,v-v0],high:max(1,H/I.HIGH)});}}
    }
    // The rails along its foot and its upper edge, and along the roof's.
    const rail=(v,o=0)=>{const l=-S.rim(v,-1)+.02,r=S.rim(v,1)-.02,W=r-l,c=ceil(W/1.1);for(let i=0;i<c;i++){const u=mid(v)+l+(i+.5)*W/c,[x,y,z]=axes(u,v,.12),c0=plus(at(u,v),z,o);bars.push({at:c0,axes:[y,plus([0,0,0],x,-1),z],long:W/c+.03,id:hash(i,round(v),6)});rivets.push({at:plus(c0,z,I.RAIL+.03),axes:[x,y,z],r:.085,bronze:false});}};
    rail(v0+.22,-.1);rail(v1-.24,-.16);
    if(brow){rail(brow.v+.2,-.14);
      // Its under side.
      const c=round((2*half+.6)/I.ACROSS);for(let i=0;i<c;i++){const u=mid(brow.v)-half-.3+(i+.5)*(2*half+.6)/c,w0=S.iron(u,brow.v-.2),w1=S.iron(u,brow.v+.05);add(P(u,brow.v-.02,(w0+w1)/2),[A,plus([0,0,0],N,1),[0,-1,0]],i,50,{high:max(.5,(w1-w0+.2)/I.HIGH)});}}
    // The side walls of the niche over it.
    const top=min(v1+S.OVER,S.TOP);for(const to of [-1,1])for(let v=v1+.62,j=0;v<top;v+=I.HIGH,j++){const u=mid(v)+to*(S.rim(v,to)+.2),w1=S.plain(u,v)+I.T,w0=S.high(mid(v)+to*(S.rim(v,to)-1),v),D=w1-w0;if(D<.7)continue;const c=max(1,round(D/1.75));
      for(let i=0;i<c;i++)add(P(u,v,w0+(i+.5)*D/c),[plus([0,0,0],N,-to),UP,plus([0,0,0],A,-to)],i+to*9,70+j,{wide:D/c/I.ACROSS*1.05});}
    // The rib: rings of scales all along it, its back flat.
    if(b.rib){const p=b.rib.pts,Q=p.map(([u,v,o])=>P(u,v,S.plain(u,v)+o));let j=0,left=.35;for(let i=1;i<p.length;i++){const d=sub(Q[i],Q[i-1]),L=hypot(...d),t=unit(d);let s=left;for(;s<L;s+=I.HIGH*.92,j++){const k=s/L,r=p[i-1][3]+(p[i][3]-p[i-1][3])*k,c=Q[i-1].map((v,a)=>v+(Q[i][a]-v)*k),e=unit(cross(t,UP)),h=unit(cross(e,t));
          if(r*cos(1.1)>-9)for(const g of [0,1.32,2.2,3.1416,-2.2,-1.32]){const flat=g===0,z=flat?h:plus(e.map(v=>v*sin(g)),h,cos(g)),x=unit(cross(t,z)),o=flat?r*.45+.02:r*.99,w=flat?2*r*.90/I.ACROSS:r*.98/I.ACROSS;add(plus(c,z,o),[x,t,z],round(g*3),100+j,{wide:w,high:1.02});}}left=s-L;}
      // Its broken end.
      {const t=unit(sub(Q[0],Q[1])),e=unit(cross(t,UP)),h=unit(cross(e,t)),r=p[0][3];for(const [a,g] of [[.45,.2],[.5,2.0],[.5,-2.1],[.2,3.6]])add(plus(plus(Q[0],t,r*.82),plus(e.map(v=>v*sin(g)),h,cos(g)),r*a),[plus(e,t,.25*sin(g)),plus(h,t,-.3*cos(g)),t],round(g*5),130,{wide:.62,high:.7});}}
  }
};

// LIFT: the shapes of the iron and how it looks, for this and for the collar of the practice leg (giant-belt.js): scale, bar, dome: {P, N, K}; geometry(one); LOOK: GLSL, from vQ (its own metres), vK (its rim, its number), KIND (0 a scale, 1 the rail, 2 a rivet), n (its way out), far -> c (its colour), shine, n.
// CLAW: marks of a large claw run up it (vC: metres aside from their line, metres over the foot of the iron): something has gone up here.
const ironKit=(()=>{let made=null;const make=()=>{
  const I={WIDE:7,T:.34,RAIL:.26,BAR:.5,HIGH:1.34,ACROSS:1.9};
  // One scale: its face bellies out, its lower edge is cut like a shield, all round a rim that breaks down. x: across, y: up, z: out. rim: 1 on its worn edge.
  const scale=(()=>{
    const h=I.ACROSS*.525,top=I.HIGH*.5+.34,low=-I.HIGH*.5-.2,us=[-h,-h*.62,0,h*.62,h],bot=[low+.42,low+.08,low-.05,low+.08,low+.42],out=(u,y)=>.02+.17*(top-y)/(top-low)+.06*(1-(u/h)**2),P=[],N=[],K=[],X=[];
    const tri=(a,b,c,k)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1;for(const [q,r] of [[a,k[0]],[b,k[1]],[c,k[2]]]){P.push(...q);N.push(...n.map(v=>v/l));K.push(r);}},quad=(a,b,c,d,k=[0,0,0,0])=>{tri(a,b,c,[k[0],k[1],k[2]]);tri(a,c,d,[k[0],k[2],k[3]]);};
    const pt=(i,r,ins=0,z=0)=>{const u=us[i]*(1-ins/h*(i===2?0:1)),y=[top-ins,(top+bot[i])/2,bot[i]+ins][r];return [u,y,out(u,y)+z];};
    for(let i=0;i<4;i++)for(let r=1;r<3;r++)quad(pt(i,r,.06),pt(i+1,r,.06),pt(i+1,r-1,.06),pt(i,r-1,.06));
    const ring=[[0,0],[0,1],[0,2],[1,2],[2,2],[3,2],[4,2],[4,1],[4,0]];for(let q=1;q<ring.length;q++){const [a,b]=[ring[q-1],ring[q]],A=pt(...a,.06),B=pt(...b,.06),C=pt(...b,0,-.03),D=pt(...a,0,-.03),E=pt(...b,0,-.12),F=pt(...a,0,-.12);quad(D,C,B,A,[1,1,.6,.6]);quad(F,E,C,D,[.1,.1,.8,.8]);}
    // (Its face is round, not made of flats.)
    for(let i=0;i<P.length/3;i++)if(K[i]===0){const x=P[i*3],n=[x/h*.16,.13,1],l=Math.hypot(...n);for(let k=0;k<3;k++)N[i*3+k]=n[k]/l;}
    return {P,N,K};})();
  // A piece of the rail, a metre long, its edges broken; a rivet.
  const bar=(()=>{const w=I.BAR/2,h=I.RAIL+.02,c=.07,S=[[-w,-.35,.1],[-w,h-c,.8],[-w+c,h,1],[w-c,h,1],[w,h-c,.8],[w,-.35,.1]],P=[],N=[],K=[];for(let i=1;i<S.length;i++){const [a,b]=[S[i-1],S[i]],nx=-(b[1]-a[1]),nz=b[0]-a[0],l=Math.hypot(nx,nz);for(const [q,y] of [[a,-.5],[b,.5],[b,-.5],[a,-.5],[a,.5],[b,.5]]){P.push(q[0],y,q[1]);N.push(nx/l,0,nz/l);K.push(i===3?.12:q[2]);}}
    for(const e of [-1,1])for(let i=2;i<S.length;i++){const t=[S[0],S[i-1],S[i]];if(e>0)t.reverse();for(const q of t){P.push(q[0],e*.5,q[1]);N.push(0,e,0);K.push(.3);}}return {P,N,K};})();
  const dome=(()=>{const P=[],N=[],K=[],A=7,p=(i,j)=>{const a=i/A*Math.PI*2,b=j*Math.PI/4;return [Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)*.8];};for(let i=0;i<A;i++)for(let j=0;j<2;j++)for(const [a,b] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]){const q=p(a,b);P.push(...q);N.push(...q);K.push(.4);}return {P,N,K};})();
  const geometry=o=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.N,3));g.setAttribute('rim',new THREE.Float32BufferAttribute(o.K,1));return g;};
  return {I,scale,bar,dome,geometry};};
  const LOOK=`float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float lump(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
      #ifdef CLAW
      // Three strokes, one over the other, of four claws each: x: how far into a groove (0..1), y: which side of it (-1..1).
      vec2 claws(vec2 q){vec2 o=vec2(0.);if(abs(q.x)>1.5)return o;for(int i=0;i<3;i++){float fi=float(i),y=(q.y-.25-fi*2.05)/2.75,x=q.x-(mod(fi,2.)<.5?-.30:.26)-(y-.5)*(mod(fi,2.)<.5?.42:-.34);if(y<0.||y>1.)continue;
        for(int k=0;k<4;k++){float fk=float(k),e=.07*abs(fk-1.4),w=.036*smoothstep(e,e+.10,y)*(1.-smoothstep(.62-e*2.,1.-e*.6,y))*(.75+.5*lump(vec2(fk*7.+fi*3.,y*6.)));float d=(x-(fk-1.5)*.225-.035*sin(y*3.4+fk*.7))/max(w,.0015),g=(1.-smoothstep(.55,1.,abs(d)))*step(.004,w);if(g>o.x)o=vec2(g,d);}}return o;}
      #endif`;
  const FACE=`#if KIND==1
        vec2 q=vec2(vQ.x+vQ.z,vQ.y);
        #else
        vec2 q=vQ.xy;
        #endif
        vec2 o=vec2(vK.y*37.,vK.y*91.);vec3 b=texture2D(colorMap,q*.9+o).rgb;float far=length(cameraPosition-vW),fine=1.-smoothstep(9.,30.,far),g=lump(q*1.7+o)*.6+lump(q*4.3+o)*.4,h=mix(.5,lump(q*11.+o)*.5+lump(q*31.+o)*.5,fine),worn=smoothstep(.45,1.,vK.x*(.55+.75*h)),dry;
        #if KIND==2
        vec3 c=mix(vec3(.13,.080,.034),vec3(.30,.195,.085),h);c=mix(c,vec3(.17,.30,.24),smoothstep(.5,.75,g)*.6);float shine=.35;
        #else
        // (Hammered; rust in patches and in long runs down from the rivets; the edge rubbed bright.)
        vec3 c=mix(vec3(.058,.062,.070),vec3(.125,.130,.138),g*.6+h*.4)*(.72+.6*vK.y);
        float run=lump(vec2(q.x*5.+o.x,q.y*.6+o.y));dry=clamp(smoothstep(.44,.68,g*.62+run*.38+.16*(vK.y-.5))+.25*(1.-vK.x)*smoothstep(.5,.8,run),0.,1.);c=mix(c,mix(vec3(.105,.046,.020),vec3(.27,.125,.048),h),dry*.86);
        c=mix(c,vec3(.36,.355,.35)*(.6+.7*h),worn*.75);float shine=.30*(1.-dry*.85)+.35*worn;
        #endif
        #ifdef CLAW
        {vec2 k=claws(vec2(vQ.x+vC.x,vQ.y+vC.y));float d=k.y;c=mix(c,mix(vec3(.030,.030,.034),vec3(.52,.51,.49)*(.75+.5*h),smoothstep(-.5,.75,d)),k.x*.92);shine+=.5*k.x*smoothstep(-.3,.8,d);n=normalize(n+vT*d*k.x*.8);}
        #endif`;
  return {LOOK,FACE,get all(){return made||(made=make());}};
})();

const journeyIron=(scene,walls,world,cubes)=>{
  const V3=THREE.Vector3,M4=THREE.Matrix4,I=journeyRock.IRON,U=cubes.U,sets=new Map(),{scale,bar,dome,geometry}=ironKit.all;
  // Lit by his world as his rock is (giantLight: sun, moon, sky, core, lamps); iron: blue-grey and dark, brown where water runs, bright where it is rubbed.
  const material=(kind,claw)=>{const m=world.shader({side:THREE.DoubleSide,uniforms:{here:U.here,eyeW:U.eyeW,colorMap:U.colorMap},defines:{KIND:kind,...(claw?{CLAW:1}:{})/* LIFT */},
    vertexShader:(claw?'attribute vec2 claw;varying vec2 vC;varying vec3 vT;':'')+'attribute float rim,own;uniform mat4 here;varying vec3 vW,vN,vQ;varying vec2 vK;void main(){vec4 f=modelMatrix*instanceMatrix*vec4(position,1.);'+(claw?'vC=claw;vT=normalize(mat3(here)*mat3(modelMatrix)*instanceMatrix[0].xyz);':'')+'vQ=position;vK=vec2(rim,own);vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*f;}',
    fragmentShader:(claw?'varying vec2 vC;varying vec3 vT;':'')+`uniform sampler2D colorMap;varying vec3 vW,vN,vQ;varying vec2 vK;
      ${ironKit.LOOK}
      void main(){vec3 n=normalize(vN),e=normalize(cameraPosition-vW);if(dot(n,e)<0.)n=-n;
        ${ironKit.FACE}
        n=normalize(n+(b-.33)*.18+vec3(h-.5,g-.5,.0)*.22*fine);float seen=shadowed(vW+n*4.+sun*5.,3.);vec3 l=giantLight(vW,n,.85,seen);vec3 r=reflect(-e,n);float s=pow(max(0.,dot(r,sun)),22.)*seen;
        gl_FragColor=vec4(show(air(c*l*1.15+nightKey(vW.y)*s*shine*.5+skyCol*shine*.10*(.5+.5*r.y),vW)),1.);}`});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;};
  // LIFT: loose scraps lie on the ledge under each belt: as he comes down they are thrown up along the iron by the same rule as you (carryRules.feet), and fall back: so one sees it before one does it.
  const crumb=(()=>{const I=new THREE.IcosahedronGeometry(1,0),P=[...I.attributes.position.array],N=[...I.attributes.normal.array];return geometry({P,N,K:P.map(()=>.35).slice(0,P.length/3)});})();
  const scraps=q=>{const S=journeyRock.at(q),l=[];for(const b of q.belts)for(let i=0;i<9;i++){const h=k=>{const x=Math.sin(i*127.1+k*311.7+b.from)*43758.5453;return x-Math.floor(x);},u=S.at0(b.v0)+(h(1)-.5)*(b.half*1.5);l.push({b,u,v:b.from,own:h(2),size:.035+.05*h(3)*h(3),x:.35+.9*h(4),k:.84+.15*h(5),up:0,rest:9,turn:h(6)*6,spin:0});}return l;};
  function fly({list,mesh,S},M,dt){
    const H=M.heave,g=M.drag[1],e=new THREE.Euler(),Q=new THREE.Quaternion(),A=new V3(),B=new V3();
    list.forEach((s,i)=>{for(let left=dt;left>1e-5;){const t=min(left,1/60);left-=t;
        if(!s.up&&s.rest>1&&H>.3){s.up=carryRules.LOFT*s.k;s.air=true;s.spin=(s.own-.5)*14;}
        if(!s.air){s.rest+=t;continue;}s.up+=(max(0,H)*carryRules.FLOATS*s.k-20.5+g)*t;s.v+=s.up*t;s.turn+=s.spin*t;if(s.v<=s.b.from&&s.up<0){s.v=s.b.from;s.up=0;s.air=false;s.rest=0;}}
      const high=s.v-s.b.from,face=high>1.2&&s.v<s.b.v1+.3?S.iron(s.u,Math.min(s.v,s.b.v1-.05))+.22:S.high(s.u,s.b.from+.4)+s.x,o=s.out=s.air&&s.out!==undefined?s.out+(max(face,high>1.2?s.out-9*dt:face)-s.out)*min(1,dt*14):face,n=q3(S,s.u,s.v+s.size*.6,o);
      m.compose(A.set(...n),Q.setFromEuler(e.set(s.turn,s.turn*.7,s.own*6)),B.set(s.size*1.3,s.size*.8,s.size));mesh.setMatrixAt(i,m);});mesh.instanceMatrix.needsUpdate=true;
  }
  const q3=(S,u,v,w)=>{const {n,s}=S.q;return [n[0]*w+s[0]*u,v,n[1]*w+s[1]*u];},{min,max}=Math;let then=0;
  const looks=[material(0),material(1),material(2),material(0,true),material(0)/* LIFT */],shapes=[geometry(scale),geometry(bar),geometry(dome),geometry(scale),crumb],m=new M4(),X=new V3(),Y=new V3(),Z=new V3(),put=(mesh,i,q,sx=1,sy=1,sz=1,id=.5)=>{const [x,y,z]=q.axes;X.set(...x).multiplyScalar(sx);Y.set(...y).multiplyScalar(sy);Z.set(...z).multiplyScalar(sz);m.makeBasis(X,Y,Z).setPosition(...q.at);mesh.setMatrixAt(i,m);mesh.userData.id[i]=id;};
  const mesh=(k,n)=>{const g=shapes[k].clone(),o=new THREE.InstancedMesh(g,looks[k],n);o.userData.id=new Float32Array(n);g.setAttribute('own',new THREE.InstancedBufferAttribute(o.userData.id,1));o.frustumCulled=false;return o;};
  function build(q){
    const L=journeyScales(q),g=new THREE.Group(),a=mesh(0,L.scales.length),b=mesh(1,L.bars.length+L.corners.length),two=L.scales.length*2,c=mesh(2,two+L.rivets.length);g.visible=false;g.name='iron '+q.id;
    L.scales.forEach((s,i)=>{const [x,y,z]=s.axes,t=s.turn,lean=s.loose,x2=x.map((v,k)=>v+y[k]*t),y2=y.map((v,k)=>v-x[k]*t-z[k]*lean);const o={at:s.at,axes:[x2,y2,z]};put(a,i,o,1,1,1,s.id);
      for(const e of [-1,1]){const u=e*.5,w=I.HIGH*.5-.2;put(c,i*2+(e>0?1:0),{at:s.at.map((v,k)=>v+x2[k]*u+y2[k]*w+z[k]*.115),axes:[x,y,z]},.052,.052,.052,s.id);}});
    L.bars.forEach((s,i)=>put(b,i,s,1,s.long,1,s.id));L.corners.forEach((s,i)=>put(b,L.bars.length+i,s,1.42,.72,1.22,s.id));L.rivets.forEach((s,i)=>put(c,two+i,s,s.r,s.r,s.r,.9));
    // LIFT: the belts, with the marks of the claws; the rivets of each scale.
    if(L.belt.length){const n=L.belt.length,d=mesh(3,n),e=mesh(2,n*2),k=new Float32Array(n*2);L.belt.forEach((s,i)=>{const [x,y,z]=s.axes,t=s.turn,x2=x.map((v,k)=>v+y[k]*t),y2=y.map((v,k)=>v-x[k]*t);k.set(s.claw,i*2);put(d,i,{at:s.at,axes:[x2,y2,z]},s.wide,s.high,1,s.id);
        for(const o of [-1,1])put(e,i*2+(o>0?1:0),{at:s.at.map((v,k)=>v+x2[k]*o*.5*s.wide+y2[k]*(I.HIGH*.5-.2)*s.high+z[k]*.115),axes:s.axes},.052,.052,.052,s.id);});d.geometry.setAttribute('claw',new THREE.InstancedBufferAttribute(k,2));g.add(d,e);
      if(q.belts){const p=scraps(q),o=mesh(4,p.length);p.forEach((s,i)=>{o.userData.id[i]=s.own;});g.add(o);g.userData.loose={list:p,mesh:o,S:journeyRock.at(q)};}}
    g.add(a,b,c);scene.add(g);return g;
  }
  // One climb's iron is made as one needs it: this one's, and in between the next one's.
  const get=q=>{let g=sets.get(q.id);if(!g)sets.set(q.id,g=build(q));return g;};
  let last=null;
  return {sets,make:q=>{if(q&&!q.flat)get(q);},view(q,body){const S=body.S,on=q&&!q.flat&&S.here===body.part(q.part)?get(q):null;if(last&&last!==on)last.visible=false;last=on;if(on){on.visible=true;on.position.set(-S.at.x,-S.at.y,-S.at.z);if(on.userData.loose&&body.jolts){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;fly(on.userData.loose,body.jolts.M.S,dt);}/* LIFT */}}};
};
if(typeof module!=='undefined')module.exports={journeyScales,ironKit};
