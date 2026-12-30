'use strict';
// THE VINES ON THE CLIMBS (?level=journey): many of them, one to eight metres long, thick and thin, in leaf, some in bloom; they lie on the rock and follow it, and all stream with his moves (air.js), so that one sees which way he goes with one's nose at the wall.
// They keep clear of the ledges, the doors and the iron, also while they stream; hands and picks go through them to the rock.
// journeyVines.lay(q): one climb (journey-walls.js): the height of its rock as a grid, and its vines (pure, Node-tested; a generator, so that it can be made bit by bit). journeyVines.draw(scene, walls, world): one draw call, all of it moved in the shader (browser only).
const journeyVines=(()=>{
  const {sin,cos,min,max,abs,floor,ceil,PI,imul,sign,hypot}=Math;
  // STEP: metres from one height of the grid to the next. SEG: a vine bends every so many metres, at most SEGS times; it is drawn in stretches of PIECE m with LEAVES leaves each. OFF: so far off the rock it lies.
  // CELL: one bunch of vines in each such field of the wall (aside, up). CLEAR: so far from the iron, SHELF: from a ledge: aside, below, above; DOOR: from a door.
  const STEP=.25,SEG=.4,SEGS=20,PIECE=1.6,LEAVES=36,OFF=.022,CELL=[1.2,1.4],CLEAR=.6,SHELF=[1.2,.7,.9],DOOR=[2.7,.6,5.4],LONG=[1,8],NUM=12;
  const hash=(x,y,n)=>{let h=imul(x+911,374761393)^imul(y+4099,668265263)^imul(n+17,1274126177);h=imul(h^h>>>13,1103515245);h=imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  // Which way a vine grows s metres on: 0: down, + : towards u. (The same line stands in the shader.)
  const course=(b,s)=>b.way+b.bent*(sin(s*1.15+b.own*41)+.5*sin(s*2.6+b.own*97));
  // Metres into the iron, its steps smoothed: it is as near as it comes a little over or under here.
  const iron=(S,u,v)=>max(S.shut(u,v),S.shut(u,v-1.1),S.shut(u,v+1.1),v>S.TOP-1.2?-(S.TOP-v):-9,v<S.LOW+1.2?-(v-S.LOW):-9);
  // May anything grow here?
  function open(q,S,u,v){if(S.green&&!S.green(u,v))return false;// VET
    if(v>S.TOP-.7||v<S.LOW+.6||iron(S,u,v)>-CLEAR)return false;for(const b of q.belts||[])if(v>b.from-.5&&v<b.v1+1.4||v>b.from-4&&v<b.from&&abs(u-S.at0(v))>b.half-2)return false;/* LIFT */for(const b of q.burst||[])if(hypot(u-b[0],v-b[1])<b[2])return false;/* VET: where a giant bolt burst the rock */for(const b of q.beds||[])if(hypot(u-b[0],v-b[1])<b[2])return false;/* VET: round a sleeping creature */for(const l of [...q.below||[],...q.ledges])if(abs(u-l.u)<l.w+SHELF[0]&&v>l.v-SHELF[1]&&v<l.v+SHELF[2])return false;
    return !(q.door&&abs(u-q.door.u)<DOOR[0]&&v>q.door.v-DOOR[1]&&v<q.door.v+DOOR[2]);
  }
  // How long a vine can grow before it comes to where nothing may.
  function room(q,S,b,L){for(const e of q.belts||[])if(b.v<e.v1+1.2&&b.v>e.from-9)L=min(L,e.v0-.25-b.v);/* LIFT: nor as it streams up, when he comes down, over a belt of iron */let u=b.u,v=b.v,s=0;while(s<L){if(!open(q,S,u,v))break;const a=course(b,s+.1);u+=sin(a)*.2;v-=cos(a)*.2;s+=.2;}return s>=L?L:s-.2;}
  // -> {W, H, u0, v0, map: [height out of the wall, metres into the iron (journeyRock: shut), metres from the middle of the way, 0] for each place, vines: [{u, v, L, own, way, bent, creeps, thick, leaf, tone, bloom}], data: NUM numbers for each piece, n: how many pieces}.
  function* lay(q){
    const S=journeyRock.at(q),E=q.half+journeyRock.IRON.BENT+.6,u0=S.ends.u[0]-E,v0=S.LOW-.5,W=ceil((S.ends.u[1]-S.ends.u[0]+E*2)/STEP)+1,H=ceil((S.TOP-S.LOW+1)/STEP)+1,map=new Float32Array(W*H*4),seed=(q.seed||1)*131;
    for(let j=0;j<H;j++){const v=v0+j*STEP,m=S.at0(v);for(let i=0;i<W;i++){const u=u0+i*STEP,a=u-m,o=(j*W+i)*4;if(abs(a)>E+STEP*2){map[o+1]=9;map[o+2]=a;continue;}map[o]=S.high(u,v);map[o+1]=iron(S,u,v);map[o+2]=a;}yield;}
    // (Outside, the last height goes on: nothing falls into a hole there.)
    for(let j=0;j<H;j++){const r=j*W;let a=0,b=W-1;while(a<W&&map[(r+a)*4+1]===9)a++;while(b>=0&&map[(r+b)*4+1]===9)b--;for(let i=0;i<W;i++)if(map[(r+i)*4+1]===9)map[(r+i)*4]=map[(r+(i<a?a:b))*4];}yield;
    const vines=[],cols=ceil(q.half+1.5),put=(b,L)=>{const l=room(q,S,b,L);if(l<LONG[0]*.95)return false;b.L=min(L,l);vines.push(b);return true;};
    const rows=ceil((S.TOP-S.LOW)/CELL[1]),side=ceil(cols/CELL[0]);
    for(let j=0;j<rows;j++){for(let i=-side;i<=side;i++){
      const k=n=>hash(i,j,n+seed);if(k(0)>.94)continue;
      // (Where the first place will not do, another in the same field.)
      for(let t=0;t<4;t++){
        const r=n=>hash(i,j,n+seed+t*50+100),v=S.LOW+(j+.35+r(1)*.95)*CELL[1],u=S.at0(v)+(i+(r(2)-.5)*.95)*CELL[0],creeps=r(3)<.42,tone=r(4),bloom=r(5)<.24?1+floor(r(6)*3.99):0,thick=r(7)*r(7),far=creeps?1.1+3.2*r(8)**1.5:LONG[0]+.2+(LONG[1]-LONG[0]-.2)*r(8)**2.8;
        if(!open(q,S,u,v))continue;
        const one=(n,du,dv,L)=>{const h=m=>hash(i*7+n,j,m+seed+t*50+300);return put({u:u+du,v:v+dv,L,own:h(1),way:creeps?(h(2)-.5)*3.6:(h(2)-.5)*.34,bent:creeps?.38+.3*h(3):.10+.16*h(3),creeps:creeps?1:0,thick:max(.05,thick*(n?.55:1)),leaf:.75+.5*h(5),tone:min(.999,max(0,tone+(h(4)-.5)*.12))+(tone>.93?1:0),bloom:n&&h(6)<.4?0:bloom},L);};
        if(!one(0,0,0,far))continue;const more=r(9)<.16?3:r(9)<.52?2:1;for(let n=1;n<more;n++)one(n,(r(10+n)-.5)*.7,(r(14+n)-.5)*.5,max(LONG[0],far*(.35+.6*r(18+n))));break;}
    }yield;}
    let n=0;for(const b of vines)n+=ceil((b.L-.05)/PIECE);const data=new Float32Array(n*NUM);let i=0;for(const [k,b] of vines.entries()){for(let s=0;s<b.L-.05;s+=PIECE,i+=NUM)data.set([b.u,b.v,b.L,s, b.own,b.creeps,b.way,b.bent, b.thick,b.leaf,b.tone,b.bloom],i);if(k%64===63)yield;}yield;
    return {q,W,H,u0,v0,map,vines,data,n};
  }
  // How a vine lies when it is pulled so (g0 at its root, g1 at its tip: aside, up, out, 1: as hard as ever; eye: where you are, aside): its points [u, v, w], as the shader draws them (for the tests and the bots).
  function trace(r,b,g0=[0,0,0],g1=g0,eye=b.u){
    const S=journeyRock.at(r.q),lie=(u,v)=>{const x=min(r.W-1.001,max(0,(u-r.u0)/STEP)),y=min(r.H-1.001,max(0,(v-r.v0)/STEP)),i=floor(x),j=floor(y),f=x-i,g=y-j,o=(j*r.W+i)*4,m=r.map;return [0,1,2].map(k=>(m[o+k]*(1-f)+m[o+4+k]*f)*(1-g)+(m[o+r.W*4+k]*(1-f)+m[o+r.W*4+4+k]*f)*g);};
    const turn=b.own>.5?1:-1,gain=2.5/(1+.05*b.L),apart=min(1,max(-1,(b.u-eye)/1.3))*.95+turn*.12,G=[g0,g1].map(g=>[g[0]+apart*max(0,-g[2]),g[1],g[2]]),ease=(a,c,x)=>{const k=min(1,max(0,(x-a)/(c-a)));return k*k*(3-2*k);};let u=b.u,v=b.v,l=lie(u,v),w=l[0]+OFF;const P=[[u,v,w,l[1]]];
    for(let i=0;i<SEGS;i++){const k=min(1,b.L/SEG-i);if(k<=0)break;const m=(i+.5)*SEG,t=min(1,m/b.L),a=course(b,m),e=[sin(a),-cos(a)],pull=gain*(b.creeps?.10+ease(.05,.75,t):.42+.68*t),g=[0,1,2].map(j=>(G[0][j]*(1-t)+G[1][j]*t)*pull),back=max(0,-g[0]*e[0]-g[1]*e[1]);let x=e[0]+g[0]-e[1]*turn*back*.38,y=e[1]+g[1]+e[0]*turn*back*.38;const h=hypot(x,y)||1;x/=h;y/=h;
      u+=x*SEG*k;v+=y*SEG*k;v=min(S.TOP-.4,max(S.LOW+.4,v));l=lie(u,v);const over=l[1]+CLEAR*.6;if(over>0&&abs(l[2])>3){u-=sign(l[2])*over;l=lie(u,v);}
      w=max(l[0]+OFF,w+SEG*k*(min(1.1,max(0,g[2]))*.42*t-(b.creeps?3:.75)));P.push([u,v,w,l[1]]);}
    return P;
  }
  const all=q=>{const g=lay(q);for(;;){const r=g.next();if(r.done)return r.value;}};

  // ==================== the picture (browser only) ====================
  // world: level.world (full-room.js). -> {view(q: the climb to be seen, or null, body, next: the one after it), sets}.
  function draw(scene,walls,{world,cubes},budget=[.2,3]){
    const g3=THREE,U=cubes.U,sets=new Map(),blank=new g3.DataTexture(new Float32Array(4),1,1,g3.RGBAFormat,g3.FloatType);blank.needsUpdate=true;
    // One stretch: a soft shadow on the rock, the stem, the leaves. position: across, along (a leaf: from its foot to its tip), how far on in the stretch; part: 0 shadow, 1 stem, 2.. leaf: 2 + a number of its own.
    const P=[],K=[],I=[],R=8;for(const k of [0,1]){const b=P.length/3;for(let i=0;i<=R;i++){P.push(-1,0,i/R,1,0,i/R);K.push(k,k);if(i){const a=b+i*2;I.push(a-2,a-1,a,a-1,a+1,a);}}}
    for(let j=0;j<LEAVES;j++){const b=P.length/3,t=(j+.5)/LEAVES,k=2+(j*.61803)%1*.999;for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x*(j%2?1:-1),y,t);K.push(k);}I.push(b,b+1,b+2,b,b+2,b+3);}
    const shape={position:new g3.Float32BufferAttribute(P,3),part:new g3.Float32BufferAttribute(K,1)},index=new g3.Uint16BufferAttribute(I,1);
    const own={map:{value:blank},grid:{value:new g3.Vector4()},size:{value:new g3.Vector2(1,1)},wall:{value:new g3.Vector4()},rim:{value:new g3.Vector2()},here:U.here,eyeAt:U.eyeAt,eyeW:U.eyeW};
    const mat=world.shader({side:g3.DoubleSide,transparent:true,depthWrite:true,/* (its shadow and the edges of its leaves are soft; the rock is drawn before) */uniforms:{...own,...giantAir.U,time:world.U.time},
      vertexShader:`uniform highp sampler2D map;uniform vec4 grid,wall;uniform vec2 size,rim;uniform mat4 here;uniform vec3 eyeAt;uniform float time;${giantAir.glsl}
      attribute float part;attribute vec4 at,how,look;varying vec3 vW,vN,vT;varying vec4 vU,vI;
      // The rock at u, v: how far out, how far into the iron, how far from the middle; N: which way it looks (aside, up, out).
      vec4 lie(vec2 q,out vec3 N){vec2 p=clamp((q-grid.xy)/grid.z,vec2(0.),size-1.001),i=floor(p),f=p-i;ivec2 c=ivec2(i);vec4 A=texelFetch(map,c,0),B=texelFetch(map,c+ivec2(1,0),0),C=texelFetch(map,c+ivec2(0,1),0),D=texelFetch(map,c+ivec2(1,1),0);
        N=normalize(vec3(-mix(B.x-A.x,D.x-C.x,f.y)/grid.z,-mix(C.x-A.x,D.x-B.x,f.x)/grid.z,1.));return mix(mix(A,B,f.x),mix(C,D,f.x),f.y);}
      vec3 place(vec2 q,float w){return vec3(wall.x*w+wall.z*q.x,q.y,wall.y*w+wall.w*q.x);}vec3 turned(vec3 d){return vec3(wall.x*d.z+wall.z*d.x,d.y,wall.y*d.z+wall.w*d.x);}
      float h1(float x){return fract(sin(x*78.233)*43758.5453);}
      void main(){
        gl_Position=vec4(0.,0.,2.,1.);float L=at.z,own=how.x,s=at.w+position.z*${PIECE.toFixed(2)},id=fract(part)*7.+at.w*3.7+own*19.;bool leaf=part>1.5;if(leaf&&s>L-.02)return;s=min(s,L);
        vec3 N;vec4 l=lie(at.xy,N);vec3 P0=place(at.xy,l.x);vec4 c=viewMatrix*modelMatrix*vec4(P0,1.);float r=L+1.,far0=length(c.xyz);if(far0-r>120.||c.z>r||abs(c.x*projectionMatrix[0][0])>-c.z+r*2.5||abs(c.y*projectionMatrix[1][1])>-c.z+r*2.5)return;
        mat3 T=mat3(modelMatrix),G=mat3(here)*T;vec3 sw=G*vec3(wall.z,0.,wall.w),uw=G[1],nw=G*vec3(wall.x,0.,wall.y),w0=(here*modelMatrix*vec4(P0,1.)).xyz,a=gustAt(w0,own*.5,.55),b=gustAt(w0,own*.5+1.3,.75);
        // What pulls at it, told as the wall is: aside, up, out. It shivers before he moves.
        vec3 g0=vec3(dot(a,sw),dot(a,uw),dot(a,nw)),g1=vec3(dot(b,sw),dot(b,uw),dot(b,nw)),z=shiver(own);float turn=own>.5?1.:-1.,gain=2.5/(1.+.05*L);vec3 eye=transpose(T)*(eyeAt-modelMatrix[3].xyz);float apart=clamp((at.x-dot(eye.xz,wall.zw))/1.3,-1.,1.)*.95+turn*.12;
        // (He drives you against the wall: the wind spreads over it from where you are, to both sides, as the grit does.)
        g0.x+=apart*max(0.,-g0.z);g1.x+=apart*max(0.,-g1.z);
        vec2 q=at.xy,d=vec2(0.,-1.);float w=l.x+${OFF};
        // From its root on, each bit turns to where it is pulled, the lower the more; it lies on the rock wherever that is, and comes away from it only over an edge, or if he drives you off the wall. (Pulled against the way it grows it goes round by the side.)
        for(int i=0;i<${SEGS};i++){float k=clamp(s/${SEG}-float(i),0.,1.);if(k<=0.)break;float m=(float(i)+.5)*${SEG},u=min(1.,m/L),th=how.z+how.w*(sin(m*1.15+own*41.)+.5*sin(m*2.6+own*97.))+(.03+.05*u)*sin(time*.9+own*40.+m*.8);vec2 e=vec2(sin(th),-cos(th));
          vec3 g=(mix(g0,g1,u)*gain*mix(.42+.68*u,.10+1.0*smoothstep(.05,.75,u),how.y)+vec3(z.x,z.y,0.)*.16*u);float back=max(0.,-dot(g.xy,e));d=normalize(e+g.xy+vec2(-e.y,e.x)*turn*back*.38);
          q+=d*${SEG}*k;q.y=clamp(q.y,rim.x,rim.y);l=lie(q,N);float over=l.y+${(CLEAR*.6).toFixed(2)};if(over>0.&&abs(l.z)>3.){q.x-=sign(l.z)*over;l=lie(q,N);}
          w=max(l.x+${OFF},w+${SEG}*k*(clamp(g.z,0.,1.1)*.42*u-mix(.75,3.,how.y)));}
        float lift=w-l.x;vec3 t=normalize(vec3(d,dot(vec3(d,0.),vec3(-N.x,-N.y,0.))/max(.3,N.z))),B=normalize(cross(N,t)),p=vec3(q,w);
        vec3 f=(modelMatrix*vec4(place(q,w),1.)).xyz,V=transpose(T)*(eyeAt-f);V=vec3(dot(V,vec3(wall.z,0.,wall.w)),V.y,dot(V,vec3(wall.x,0.,wall.y)));float far=length(V);V/=far;float near=smoothstep(.16,.5,far),gone=1.-smoothstep(90.,115.,far),u=s/L,thick=mix(.006,.030,look.x)*(1.-.62*u);
        vec3 tone=look.z>1.?mix(vec3(.21,.070,.035),vec3(.27,.17,.050),fract(look.z)):mix(vec3(.080,.132,.040),vec3(.200,.232,.072),fract(look.z));vI=vec4(1.,own,u,far);vec3 n=N;
        if(!leaf){vec3 X=normalize(cross(t,V)+1e-4);float wide=max(thick,far*.0007);
          if(part<.5){if(far>26.)return;p=vec3(q,l.x+.010)+B*position.x*(wide*2.+.085)-vec3(0.,.02,0.)*N.z;vU=vec4(position.x,0.,0.,(1.-smoothstep(.05,.35,lift))*smoothstep(0.,.22,min(s,L-s)));}
          else{p+=X*position.x*wide*near;n=normalize(X*position.x*.9+V*.6+N*.2);vU=vec4(position.x,s*9.,1.,0.);vT=mix(vec3(.150,.105,.062),tone*.8,smoothstep(.45,1.,u+(1.-look.x)*.35));}
        }else{
          float h=h1(id),h2=h1(id+3.1),h3=h1(id+7.7),keep=mix(1.,.34,smoothstep(8.,42.,far));if(h1(id+1.7)>keep*mix(.78,1.,look.x+.3))return;
          bool flower=look.w>.5&&h3>.80&&u>.12;float side=mod(floor(id*13.),2.)<.5?-1.:1.;
          float big=(flower?.036:mix(.044,.066,look.x)*look.y)*(.62+.76*h)*(1.18-.45*u)/sqrt(keep)*(1.+.028*max(0.,far-3.))*near*gone;
          // It stands off to its side, looks out, and streams with the wind.
          vec3 g=mix(g0,g1,u)*1.2+z*.35,A=normalize(B*side*(.95-.3*h2)+t*(.25+.75*h)+vec3(g.xy,max(g.z,-.1))*1.1+N*(.16+.40*h3+.35*length(g.xy))+.10*vec3(sin(time*(1.3+h)+id*9.),cos(time*(1.1+h2)+id*7.),0.));A=normalize(A+N*max(0.,.16-dot(A,N)));
          vec3 F=normalize(N*(1.2+.6*h2)+V*.45+B*(h-.5)*.8+vec3(0.,.30,0.)+z*.3),X=normalize(cross(A,F)),Y=flower?normalize(cross(F,X)):A;
          p+=B*side*(thick*.6+.028*h2)+N*(.020+.06*h3)+X*position.x*big*(flower?1.:.88)+Y*(position.y+(flower?0.:.9))*big;n=normalize(F*(flower?1.:.75)+N*.4+X*abs(position.x)*sign(position.x)*(flower?.3:.85)-A*.25);
          vU=vec4(position.xy,flower?3.+look.w:2.,h);vT=tone*(.62+.80*h2)*mix(vec3(1.),vec3(1.40,1.30,1.05),smoothstep(.6,1.,u))*mix(vec3(1.),vec3(1.55,1.05,.62),step(.93,h));
        }
        vN=G*turned(n);f=(modelMatrix*vec4(place(p.xy,p.z),1.)).xyz;vW=(here*vec4(f,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(f,1.);}`,
      fragmentShader:`varying vec3 vW,vN,vT;varying vec4 vU,vI;
      void main(){vec3 n=normalize(vN),e=normalize(cameraPosition-vW),c=vT;float a=1.,k=vU.z,x=vU.x,y=vU.y,back=0.,gloss=0.,thin=0.;
        if(k<.5){a=.50*pow(1.-x*x,2.)*vU.w;if(a<.02)discard;gl_FragColor=vec4(show(air(vec3(.004,.004,.003),vW)),a);return;}
        if(k<1.5){c*=.72+.5*fract(sin(floor(y*3.)*17.3+vI.y*40.)*91.7)*(1.-.4*abs(x));}
        else if(k<2.5){
          // A leaf of ivy, five lobes, or a plain one with a point; its veins.
          float r,edge;if(vI.y>.38){vec2 q=vec2(x,y+.30);r=length(q);float g=atan(q.x,q.y),b=abs(cos(g*2.5));edge=mix(.50,1.16,pow(b,1.35))*mix(1.,.60,abs(g)/3.1416);a=edge-r;c*=mix(1.,1.45,(1.-smoothstep(.0,.10,abs(sin(g*2.5))*r))*step(.05,r));}
          else{float t=y*.5+.5,v=.80*pow(max(0.,sin(3.1416*pow(t,.72))),.8)*(1.-.25*t);a=(v-abs(x))*.9;c*=1.+.42*(1.-smoothstep(.02,.07,abs(x)))+.16*(1.-smoothstep(.0,.22,abs(fract(t*6.-abs(x)*2.2)-.5)));}
          a=clamp(a/max(fwidth(a),.004)+.5,0.,1.);if(a<.1)discard;if(dot(n,e)<0.){n=-n;back=1.;}c*=mix(vec3(.80+.4*vU.w),vec3(1.15,1.2,1.1),back);gloss=.22*(1.-back);thin=1.;}
        else{float r=length(vec2(x,y)),g=atan(x,y),edge=.50+.46*pow(abs(cos(g*2.5)),.7);a=clamp((edge-r)/max(fwidth(edge-r),.004)+.5,0.,1.);if(a<.15)discard;if(dot(n,e)<0.)n=-n;
          c=k<4.5?vec3(.86,.82,.74):k<5.5?vec3(.56,.30,.74):k<6.5?vec3(.90,.42,.13):vec3(.86,.34,.46);c*=mix(.55,1.08,smoothstep(.05,.75,r));c=mix(vec3(.90,.62,.10),c,smoothstep(.14,.22,r));thin=.6;}
        // Its light: his world's; a leaf lets some of the sun through. Never quite dark: also by night and before the red core one sees which way it hangs.
        float seen=shadowed(vW+n*2.+sun*4.,3.);vec3 l=giantLight(vW,n,.9,seen);l+=sunCol*thin*seen*.30*max(0.,dot(-n,sun))*vec3(.8,1.,.4);if(night>0.)l+=(nightGlow(vW,n)*.24+skyCol*.24)*night;
        l/=1.+.30*max(l.r,max(l.g,l.b));vec3 o=c*l;float s=pow(max(0.,dot(reflect(-e,n),sun)),14.)*seen;o+=nightKey(vW.y)*s*gloss*.4+skyCol*gloss*.10*pow(1.-abs(dot(n,e)),2.);
        gl_FragColor=vec4(show(air(o,vW)),a);}`});
    mat.fragmentShader=giantCubes.eyes(mat.fragmentShader);mat.vertexShader=giantCubes.eyes(mat.vertexShader);
    const mesh=q=>{const g=new g3.InstancedBufferGeometry();for(const k in shape)g.setAttribute(k,shape[k]);g.setIndex(index);const b=new g3.InstancedInterleavedBuffer(new Float32Array(NUM),NUM);['at','how','look'].forEach((k,i)=>g.setAttribute(k,new g3.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=0;
      const m=new g3.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false;m.name='vines '+q.id;scene.add(m);return m;};
    for(const q of walls)if(!q.flat)sets.set(q.id,{q,mesh:mesh(q),work:null,done:null});
    function finish(s,r){s.done=r;s.ready=null;const g=s.mesh.geometry,b=new g3.InstancedInterleavedBuffer(r.data,NUM);['at','how','look'].forEach((k,i)=>g.setAttribute(k,new g3.InterleavedBufferAttribute(b,4,i*4)));g._maxInstanceCount=undefined;g.instanceCount=r.n;
      const t=new g3.DataTexture(r.map,r.W,r.H,g3.RGBAFormat,g3.FloatType);t.needsUpdate=true;s.map=t;if(world.renderer&&world.renderer.initTexture)world.renderer.initTexture(t);const S=journeyRock.at(r.q);
      s.mesh.onBeforeRender=()=>{own.map.value=t;own.grid.value.set(r.u0,r.v0,STEP,0);own.size.value.set(r.W,r.H);own.wall.value.set(r.q.n[0],r.q.n[1],r.q.s[0],r.q.s[1]);own.rim.value.set(S.LOW+.4,S.TOP-.4);mat.uniformsNeedUpdate=true;};}
    // Bit by bit: at most so many ms and so many bits a picture; the last bit of all, its way to the card, has a picture for itself.
    function make(s,[ms,most]){if(!s||s.done)return;if(s.ready)return finish(s,s.ready);s.work=s.work||lay(s.q);const until=performance.now()+ms;for(let i=0;i<most;i++){const r=s.work.next();if(r.done){s.work=null;s.ready=r.value;return;}if(performance.now()>=until)return;}}
    let last=null;
    // FRAME: a wall that comes later, one that goes.
    const more=q=>{if(!q.flat&&!sets.has(q.id))sets.set(q.id,{q,mesh:mesh(q),work:null,done:null});},less=q=>{const s=sets.get(q.id);if(!s)return;sets.delete(q.id);if(last===s)last=null;s.mesh.visible=false;scene.remove(s.mesh);s.mesh.geometry.dispose();if(s.map)s.map.dispose();};
    return {sets,mat,more,less,make(q){const s=sets.get(q&&q.id);while(s&&!s.done)make(s,[1e9,1e9]);},
      // q: the climb one is on or flies to; next: the one after it, made meanwhile. (In the dark there is time.)
      view(q,body,next){
        const s=q&&sets.get(q.id)||null,n=next&&sets.get(next.id),dark=body.S.wait;if(s&&!s.done)make(s,dark?[9,90]:budget);else if(n&&!n.done)make(n,dark?[4,40]:budget);
        const e=s&&s.done&&body.near.parts.get(body.part(q.part)),on=e&&e.e?s:null;if(last&&last!==on)last.mesh.visible=false;last=on;if(!on)return;
        on.mesh.visible=true;on.mesh.matrix.copy(e.back);on.mesh.matrixWorldNeedsUpdate=true;}};
  }
  return {STEP,SEG,SEGS,PIECE,LEAVES,OFF,CELL,CLEAR,SHELF,DOOR,LONG,NUM,course,open,lay,trace,all,draw};
})();
if(typeof module!=='undefined')module.exports={journeyVines};
