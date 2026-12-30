'use strict';
// HOW THE PLATE ON THE LAST RIVET LOOKS (rivet-plates.js). rivetForm(P): its iron, what hangs and grows on it, the earth behind it, as triangles in the plate's own metres (pure: Node-tested); rivetArt(scene, P, light): draws it (browser only): draw(on, fro, dt), pop(i): a rivet flies off.
// Each point: its place, its way out, q: x, y on the plate, metres to its rim, KIND; tell: dice, how much sky it sees, moss, how far it sways.
const rivetForm=(()=>{
  const {sin,cos,abs,max,min,floor,round,hypot,PI,sqrt,pow}=Math,KIND={IRON:0,BACK:1,HEAD:2,EARTH:3,MOSS:4,LEAF:5,ROOT:6};
  const hash=(a,b,c=0)=>{const s=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-floor(s);},ease=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  function noise(x,y,s=0){const i=floor(x),j=floor(y),u=ease(0,1,x-i),v=ease(0,1,y-j);return (hash(i,j,s)*(1-u)+hash(i+1,j,s)*u)*(1-v)+(hash(i,j+1,s)*(1-u)+hash(i+1,j+1,s)*u)*v;}
  const unit=v=>{const l=hypot(...v)||1;return v.map(a=>a/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);
  function form(P){
    const {w,h}=P,seed=P.o.seed||7,o={P:[],N:[],Q:[],T:[],I:[]},THICK=.15,D=k=>hash(seed,k,3);
    const v=(p,n,q,t)=>{o.P.push(...p);o.N.push(...n);o.Q.push(...q);o.T.push(...t);return o.P.length/3-1;},f=(a,b,c)=>o.I.push(a,b,c);
    // Its rim is torn here and there: bites out of it. (No deeper than .16 m: it is as solid as it says.)
    const bite=(a,b)=>.05*noise(a*1.7+9,b*1.7,seed)+.12*ease(.66,.86,noise(a*.8,b*.8+4,seed+2));
    // The front: a raised band along the rim, two straps across, a keel down its middle (RELIEF: the same is in the shader, which draws their edges sharp); dents.
    const dents=Array.from({length:6},(_,i)=>[(D(i)*2-1)*w*.7,(D(i+20)*1.6-.7)*h*.8,.22+.30*D(i+40),.05+.07*D(i+60)]),STRAPS=[h*.40,-h*.26];
    const relief=(a,b,e)=>.07*(1-ease(.32,.37,e))+.055*max(...STRAPS.map(s=>1-ease(.22,.25,abs(b-s))))*ease(.30,.34,e)+.09*Math.exp(-((a/.15)**2))*ease(.05,.4,e);
    function soft(a,b){let c=P.front(a)+.05*(noise(a*.9,b*.9,seed+6)-.5)*2;for(const [x,y,r,d] of dents){const q=((a-x)**2+(b-y)**2)/(r*r);if(q<4)c-=d*Math.exp(-q*2);}return c;}
    const face=(a,b)=>soft(a,b)+relief(a,b,max(0,-P.edge(a,b))),slope=(a,b)=>unit([soft(a-.03,b)-soft(a+.03,b),soft(a,b-.03)-soft(a,b+.03),.06]);
    const nx=min(56,max(30,round(w*16))),ny=min(74,max(40,round(h*14))),G=[],row=nx+1;
    for(let j=0;j<=ny;j++){const t=j/ny,b=h-2*h*(t<.5?t:.5+.5*(1-pow(1-(t-.5)*2,1.35)))*.9995;for(let i=0;i<=nx;i++){const s=i/nx*2-1,W=P.wide(b),k=1-bite(s*W,b)*(abs(s)**6)/max(.2,W),a=s*W*k,B=j===0?b-bite(a,b)*.8:b;G.push([a,B,face(a,B)]);}}
    const at=(i,j)=>G[max(0,min(ny,j))*row+max(0,min(nx,i))],norm=(i,j)=>slope(at(i,j)[0],at(i,j)[1]),sky=b=>.55+.45*ease(-h,h*.6,b),A=[],B=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const p=at(i,j),n=norm(i,j),e=i===0||i===nx||j===0||j===ny?0:max(.01,-P.edge(p[0],p[1]));A.push(v(p,n,[p[0],p[1],e,KIND.IRON],[D(1),sky(p[1]),.2+.5*noise(p[0]*.7,p[1]*.7,seed+9),0]));}
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const p=at(i,j),n=norm(i,j);B.push(v(add(p,[0,0,-THICK]),n.map(q=>-q),[p[0],p[1],.4,KIND.BACK],[D(2),.25,0,0]));}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*row+i,b=a+1,c=a+row,d=c+1;f(A[a],A[c],A[b]);f(A[b],A[c],A[d]);f(B[a],B[b],B[c]);f(B[b],B[d],B[c]);}
    // The cut of the iron all round.
    const ring=[];for(let i=0;i<=nx;i++)ring.push([i,0]);for(let j=1;j<=ny;j++)ring.push([nx,j]);for(let i=nx-1;i>=0;i--)ring.push([i,ny]);for(let j=ny-1;j>0;j--)ring.push([0,j]);
    {let last=null,first=null;for(let k=0;k<=ring.length;k++){const [i,j]=ring[k%ring.length],p=at(i,j),q=at(...ring[(k+1)%ring.length]),r=at(...ring[(k+ring.length-1)%ring.length]),d=sub(q,r),n=unit([d[1],-d[0],0].map(a=>a||0)),s=hypot(n[0],n[1])>.1?n.map(a=>-a):[0,1,0],m=(p[0]*s[0]+p[1]*s[1])<0?s.map(a=>-a):s,x=[v(p,m,[p[0],p[1],0,KIND.IRON],[D(1),.7*sky(p[1])+.3*max(0,m[1]),.6,0]),v(add(p,[0,0,-THICK]),m,[p[0],p[1],.10,KIND.BACK],[D(2),.5,.4,0])];if(last){f(last[0],x[0],last[1]);f(last[1],x[0],x[1]);}last=x;first=first||x;}}
    // The great rivets that held it to him: gone; their holes are painted, and what ran down from them. Small ones hold its band and its straps; some are missing.
    const HOLES=[],near=(a,b,r)=>P.SPOTS.some(q=>hypot(a-q[0],b-q[1])<r);
    for(const [a,b] of [[-.70,.74],[.72,.74],[-.80,.10],[.80,.12],[-.62,-.52],[.60,-.54],[0,-.80]].map(q=>[q[0]*w,q[1]*h]))if(!near(a,b,.7))HOLES.push([a+.06*(D(a)-.5),b,P.head*(.62+.2*D(b)),1.1+1.3*D(a+b)]);
    {const small=P.head*.30,put=(a,b,k)=>{if(near(a,b,.42)||HOLES.some(q=>hypot(a-q[0],b-q[1])<q[2]+.12))return;if(hash(k,seed,31)<.16){HOLES.push([a,b,small*.8,.25+.5*hash(k,seed,33)]);return;}head([a,b,face(a,b)-.01],small,[hash(k,seed,32),sky(b),.3,0],KIND.HEAD);};
      let far=0,last=null,k=0;for(let s=0;s<=ring.length*3;s++){const f=s/3,p=at(...ring[floor(f)%ring.length]),q=at(...ring[(floor(f)+1)%ring.length]),u=f-floor(f),x=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];if(last)far+=hypot(x[0]-last[0],x[1]-last[1]);last=x;if(far>.46){far=0;const e=.04,gx=P.edge(x[0]+e,x[1])-P.edge(x[0]-e,x[1]),gy=P.edge(x[0],x[1]+e)-P.edge(x[0],x[1]-e),l=hypot(gx,gy)||1;put(x[0]-gx/l*.18,x[1]-gy/l*.18,k++);}}
      for(const b of STRAPS)for(let a=-P.wide(b)+.56;a<P.wide(b)-.5;a+=.52)if(abs(a)>.2)put(a,b,k++);}
    function head(c,r,t,kind){const n=9,R=[[1,0],[.92,.30],[.66,.58],[.32,.74]],top=v(add(c,[0,0,r*.80]),[0,0,1],[0,0,.4,kind],t),l=R.map(([q,k])=>Array.from({length:n},(_,m)=>{const a=m/n*2*PI,e=[cos(a),sin(a),0];return v(add(add(c,e,r*q),[0,0,r*k]),unit(add(e.map(x=>x*q),[0,0,1],k*1.1)),[q,k,.05+.3*k,kind],t);}));for(let i=0;i<R.length;i++)for(let m=0;m<n;m++){const e=(m+1)%n;if(i<R.length-1){f(l[i][m],l[i][e],l[i+1][m]);f(l[i][e],l[i+1][e],l[i+1][m]);}else f(l[i][m],l[i][e],top);}}
    // (Where its rim is, above: down at its cut corners.)
    const brow=a=>h-max(0,abs(a)-(w-w*.24*.8))/.8;
    // Moss that lies on its upper rim and hangs over it a little.
    {const n=round(w*2*7),l=[];for(let i=0;i<=n;i++){const a=(i/n*2-1)*w*.985,on=ease(.34,.60,noise(a*.95,3,seed+11))*(1-.75*ease(w*.80,w,abs(a))),d=.05+.42*on*noise(a*2.3,1,seed+12)*(1-.5*abs(a)/w),u=.03+.11*on*(.5+noise(a*3,7,seed+13)),b=brow(a)-bite(a,h)*.8,r=[];for(let k=0;k<=5;k++){const t=k/5,p=t<.4?[a,b+u*sin(t/.4*PI/2),P.front(a)-THICK*1.6+(THICK*1.6+.05)*(t/.4)]:[a,b+u-(u+d)*((t-.4)/.6)**1.2,face(a,b-.1)+.035+.04*sin((t-.4)/.6*PI)];r.push(v(p,unit([.0,1.15-t,.2+t]),[a,k,k===5?0:.4,KIND.MOSS],[hash(i,k,seed),.9,1,0]));}l.push(r);}for(let i=1;i<l.length;i++)for(let k=1;k<=5;k++){f(l[i-1][k-1],l[i-1][k],l[i][k-1]);f(l[i][k-1],l[i-1][k],l[i][k]);}}
    // Tendrils that hang down over it from above, with their leaves.
    {const n=round(w*4.4);for(let i=0;i<n;i++){const a0=(D(i+300)*2-1)*w*.93;if(near(a0,P.SPOTS[0][1],.42))continue;const long=(.35+1.5*D(i+330)**1.6)*(h/3),m=max(4,round(long/.13)),pts=[];for(let k=0;k<=m;k++){const t=k/m,a=a0+.10*sin(t*5+i)*t,b=brow(a0)+.02-long*t;pts.push([a,b,face(max(-P.wide(b)*.96,min(P.wide(b)*.96,a)),b)+.035+.03*sin(t*9+i)]);}
      let last=null;pts.forEach((p,k)=>{const t=k/m,r=.009*(1-.6*t),q=[v(add(p,[-r,0,0]),[-.5,0,.86],[0,t,.4,KIND.ROOT],[D(i),.8,0,t]),v(add(p,[r,0,0]),[.5,0,.86],[1,t,.4,KIND.ROOT],[D(i),.8,0,t])];if(last){f(last[0],q[0],last[1]);f(last[1],q[0],q[1]);}last=q;
        if(k)for(const s of [-1,1]){if(hash(i,k,s+seed)<.22)continue;const g=.085+.06*hash(k,i,s),d=unit([s*(.8+.4*hash(i,k)),-.55-.5*hash(k,i,4),.12]),x=unit(cross(d,[0,0,1])),n=unit([d[0]*.4,.35,1]),c=add(p,[0,0,.012]),L=[[-1,0],[1,0],[1,1],[-1,1]].map(([m,y])=>v(add(add(add(c,d,g*y),x,g*.52*m),[0,0,.02-.03*y*y]),n,[m,y,.4,KIND.LEAF],[hash(i*7,k,s),.9,0,t]));f(L[0],L[1],L[2]);f(L[0],L[2],L[3]);}});}}
    // The earth that has gathered behind it, seen over it, beside it, under it: a ragged rim that goes back into the wall.
    const iron=o.I.length;{const n=ring.length,rows=[];let k0=0;for(let k=0;k<=n;k+=2){const [i,j]=ring[k%n],p=at(i,j),l=hypot(p[0]/w,p[1]/h)||1,ex=p[0]/w/l,ey=p[1]/h/l,m=unit([ex,ey,0]),up=max(0,m[1]),r=[];k0++;for(let q=0;q<=4;q++){const t=q/4,deep=rivetRules.FILL*t,g=noise(k*.21,q*1.3,seed+21),out=up>.5?(deep*rivetRules.ROOF-.04)*ease(.5,.9,up)+.10*(g-.4):-.12+.16*(g-.5)-.10*(1-t);r.push(v([p[0]+m[0]*out,p[1]+m[1]*out,p[2]-THICK*.7-deep],unit(add(m,[0,0,.5+.3*(g-.5)])),[k*.1,q*.3,.4,KIND.EARTH],[g,.62+.33*up,.3+.7*up,0]));}rows.push(r);}
      for(let i=1;i<rows.length;i++)for(let q=1;q<=4;q++){f(rows[i-1][q-1],rows[i][q-1],rows[i-1][q]);f(rows[i][q-1],rows[i][q],rows[i-1][q]);}}
    return {...o,iron,HOLES,face,KIND};
  }
  return Object.assign(form,{KIND,noise});
})();

// On the walking giant: his sun and its shadows, his night, the air before him, as his torn armour has them (veteran-armour-look.js): {make(o): a material, head, main: what its picture ends with, cast(mesh): it throws a shadow}.
function rivetWorld(level){
  const W=level.world;if(!W||!W.world||!level.body)return null;const T=THREE,{world,cubes}=W,U=cubes.U,lit=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
  return {make(o){const m=world.shader({side:T.DoubleSide,uniforms:{here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat,time:world.U.time,...o.uniforms},vertexShader:o.vertexShader,fragmentShader:o.fragmentShader});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;},
    head:`uniform sampler2D nearMap;uniform mat4 nearMat,here;
      float plateSun(vec3 f,vec3 w,vec3 nf,vec3 nw){float s=shadowed(w+nw*4.+sun*5.,3.);if(s<.01)return s;vec3 q=(nearMat*vec4(f+nf*.10,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.2/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0005,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}\n`,
    main:`void main(){vec3 col,bump;float rough,ao,met;plateLook(col,bump,rough,ao,met);col*=1.7;vec3 n=normalize(wn),e=normalize(ey);if(dot(n,e)<0.)n=-n;vec3 N=normalize(n+(bump-n*dot(bump,n))*.8);mat3 H=mat3(here);vec3 w=(here*vec4(wp,1.)).xyz,nw=normalize(H*n),Nw=normalize(H*N);float k=plateSun(wp,w,n,nw);vec3 r=reflect(-normalize(H*e),Nw);
      vec3 c=col*giantLight(w,Nw,ao*1.15,k)+(1.-rough)*(nightKey(w.y)*pow(max(0.,dot(r,sun)),20.)*k*.30+skyCol*.10*(.5+.5*r.y)*ao);gl_FragColor=vec4(show(air(c,w)),1.);}`,
    cast(e){if(!cubes.shades)return null;const s=new T.Mesh(e.geometry,lit);s.frustumCulled=false;s.matrixAutoUpdate=false;s.visible=false;cubes.shades.add(s);return s;}};
}
function rivetArt(scene,P,light,level){
  const T=THREE,M4=T.Matrix4,V=T.Vector3,F=rivetForm(P),{min,max,exp,sin,cos,random}=Math,N=24,holes=F.HOLES.slice(0,N);
  const buffer=(from,to)=>{const g=new T.BufferGeometry();for(const [k,l,n] of [['position',F.P,3],['normal',F.N,3],['q',F.Q,4],['tell',F.T,4]])g.setAttribute(k,new T.Float32BufferAttribute(l,n));g.setIndex(F.I.slice(from,to));return g;};
  const own={holes:{value:Array.from({length:N},(_,i)=>new T.Vector4(...(holes[i]||[0,0,0,0])))},spots:{value:[0,1].map(i=>new T.Vector4(...(P.SPOTS[i]||[0,99]),P.head,i<P.n?1:0))},clock:light.time,seed:{value:(P.o.seed||7)*3.7},wear:{value:new T.Vector2(P.w,P.h)}};
  const n1=x=>x.toFixed(3),SR=[P.h*.40,-P.h*.26];
  const NOISE=`float plR(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
    float plN(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(plR(i),plR(i+vec3(1,0,0)),f.x),mix(plR(i+vec3(0,1,0)),plR(i+vec3(1,1,0)),f.x),f.y),mix(mix(plR(i+vec3(0,0,1)),plR(i+vec3(1,0,1)),f.x),mix(plR(i+vec3(0,1,1)),plR(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float plF(vec3 p){return plN(p)*.52+plN(p*2.07+3.1)*.28+plN(p*4.3+7.7)*.20;}`;
  const vert=`attribute vec4 q,tell;uniform float clock;varying vec3 wp,wn,o,on,tx,ty,ey;varying vec4 vQ,vT;void main(){vec3 p=position;if(q.w>4.5){float s=tell.w*tell.w,a=clock*1.4+p.x*2.1+tell.x*5.;p.x+=s*.06*sin(a);p.z+=s*.05*(.6+.5*sin(a*.8+1.));if(q.w<5.5)p.z+=.02*sin(clock*3.1+tell.x*30.)*q.y;}
      o=position;on=normal;vQ=q;vT=tell;vec4 v=modelMatrix*vec4(p,1.);wp=v.xyz;ey=cameraPosition-wp;mat3 m=mat3(modelMatrix);wn=m*normal;tx=m[0];ty=m[1];gl_Position=projectionMatrix*viewMatrix*v;}`;
  const paint=`uniform vec4 holes[${N}],spots[2];uniform float clock,seed;uniform vec2 wear;varying vec3 wp,wn,o,on,tx,ty,ey;varying vec4 vQ,vT;${NOISE}
      // The plate's own form (rivet-plates.js: wide, edge), m to its rim; and how high its iron stands there: band, straps, keel, the hammer's marks.
      float wideAt(float b){const float LOW=${n1(-P.h*.18)},H=${n1(P.h)},CUT=${n1(P.w*.24)};return b>=LOW?${n1(P.w)}-max(0.,b-H+CUT)*.8:${n1(P.w)}*pow(max(0.,1.-pow((LOW-b)/(H+LOW),2.)),.8);}
      float rimAt(vec2 q){float s=(wideAt(q.y+.05)-wideAt(q.y-.05))*10.;return min((wideAt(q.y)-abs(q.x))/sqrt(1.+min(9.,s*s)),min(${n1(P.h)}-q.y,${n1(P.h)}+q.y));}
      float strapAt(vec2 q){return min(abs(q.y-(${n1(SR[0])})),abs(q.y-(${n1(SR[1])})));}
      float highAt(vec2 q){float e=rimAt(q),c=.07*(1.-smoothstep(.325,.355,e))+.055*(1.-smoothstep(.222,.248,strapAt(q)))*smoothstep(.33,.35,e)+.09*exp(-q.x*q.x*44.)*smoothstep(.05,.4,e);vec2 g=q*4.1+seed;return c+.016*plN(vec3(g,1.))+.006*plN(vec3(g*3.3,4.));}
      // met: how much of it is bare metal.
      void plateLook(out vec3 col,out vec3 bump,out float rough,out float ao,out float met){
        int k=int(vQ.w+.5);vec3 p=o+seed;float far=length(ey),fine=1.-smoothstep(9.,30.,far),up=on.y;ao=vT.y;rough=.8;met=0.;bump=vec3(0.);
        float a=plF(p*1.15),b=plF(p*4.3+5.),c=mix(.5,plF(p*17.+9.),fine),d=mix(.5,plN(p*61.),fine);
        if(k==5){// ivy: a pointed leaf, its ribs paler
          float x=abs(vQ.x),y=vQ.y,w=pow(max(0.,sin(3.1416*pow(y,.56))),.8)*(.86+.14*cos(y*19.));if(x>w)discard;
          col=mix(vec3(.012,.024,.007),vec3(.046,.066,.017),fract(vT.x*7.3)*.7+.3*y);col=mix(col,vec3(.085,.050,.014),step(.90,fract(vT.x*13.7))*.8);col*=.70+.5*smoothstep(0.,.5,x);col=mix(col,vec3(.075,.090,.034),(1.-smoothstep(.02,.07,x))*.7);rough=.55;return;}
        if(k==6){col=vec3(.030,.021,.012)*(.6+.8*b);rough=.9;return;}
        if(k==4){col=mix(vec3(.006,.012,.003),vec3(.044,.058,.014),clamp(b*1.1+c*.9-.50,0.,1.))*(.55+.8*d);col=mix(col,vec3(.055,.043,.016),smoothstep(.50,.70,a)*.55);rough=.97;bump=vec3(b-.5,c-.5,d-.5)*vec3(2.2,2.4,2.2);return;}
        if(k==3){col=mix(vec3(.055,.041,.029),vec3(.170,.128,.084),clamp(b*.7+c*.5-.1,0.,1.))*(.6+.7*d);float m=smoothstep(.42,.62,a*.5+b*.3+vT.z*.35);col=mix(col,vec3(.024,.034,.009)*(.35+1.2*c),m*.85);rough=.96;bump=vec3(b-.5,c-.5,a-.5)*2.4;return;}
        // Iron, beaten by hand, dark; brown where water stood and ran: along each edge, down from each hole; pale only where it is worn.
        float e=k==0?rimAt(vQ.xy):vQ.z,st=k==0?strapAt(vQ.xy):9.,run=plF(vec3(p.x*3.4,p.y*.32,p.z*2.))*.65+.35*plF(vec3(p.x*11.,p.y*.8,7.));vec3 iron=mix(vec3(.018,.021,.026),vec3(.105,.112,.122),clamp(a*.6+b*.5+c*.3-.25,0.,1.));if(k==1)iron*=.5;
        // (The step of band and straps: dirt under it, its edge rubbed bright.)
        float in_=smoothstep(.33,.36,e),step_=k==0?exp(-pow((e-.40)*17.,2.))+exp(-pow((st-.295)*17.,2.))*in_:0.,lip=k==0?exp(-pow((e-.315)*48.,2.))+exp(-pow((st-.212)*48.,2.))*in_:0.;
        float hole=0.,streak=0.;if(k==0){for(int i=0;i<${N};i++){vec4 h=holes[i];if(h.z<=0.)continue;vec2 r=vQ.xy-h.xy;float l=length(r+.03*(vec2(b,c)-.5));hole=max(hole,1.-smoothstep(h.z*.74,h.z,l));streak=max(streak,.9*(1.-smoothstep(h.z,h.z*1.9+.05,l+.06*(b-.5))));float s=smoothstep(.04,-.06,r.y)*(1.-smoothstep(0.,h.w,-r.y))*(1.-smoothstep(h.z*.2,h.z*1.1+.04*b,abs(r.x+.10*(plN(vec3(r.y*3.,seed+float(i),1.))-.5))));streak=max(streak,s*.85);}
          for(int i=0;i<2;i++){vec4 h=spots[i];if(h.w<.5)continue;vec2 r=vQ.xy-h.xy;float l=length(r);hole=max(hole,1.-smoothstep(h.z*.40,h.z*.50,l));streak=max(streak,.95*(1.-smoothstep(h.z*1.1,h.z*2.1,l+.10*(b-.5))));float s=smoothstep(.04,-.06,r.y)*(1.-smoothstep(0.,1.9,-r.y))*(1.-smoothstep(h.z*.3,h.z*1.1,abs(r.x+.14*(plN(vec3(r.y*2.4,seed,2.))-.5))));streak=max(streak,s*.8);}}
        float rust=smoothstep(.43,.63,a*.36+run*.44+.26*smoothstep(.40,.02,e+.3*(b-.5))+.16*step_+.12*(1.-ao)+.20*(c-.5)+.50*streak+(k==1?.2:0.)-.03);vec3 R=mix(vec3(.016,.008,.005),vec3(.070,.031,.014),clamp(b*.8+c*.7-.30,0.,1.));R=mix(R,vec3(.118,.053,.022),smoothstep(.58,.78,c*.6+b*.4)*.6);R=mix(R,vec3(.135,.066,.029),streak*.35*c);
        col=mix(iron,R,rust*.92);met=(1.-rust)*.62;float worn=clamp((1.-smoothstep(.0,.030,e+.05*(b-.40)))*(k==0?1.:0.)+lip*smoothstep(.40,.60,b)*.8+(k==0?exp(-vQ.x*vQ.x*900.)*in_*smoothstep(.42,.60,b)*.7:0.),0.,1.);
        // Scratches: a long war; none of them new.
        if(k==0)for(int i=0;i<4;i++){float f=float(i),h=plR(vec3(seed,f,3.)),an=.5+h*2.1;vec2 u=vec2(cos(an),sin(an)),m=vQ.xy-(vec2(plR(vec3(seed,f,5.)),plR(vec3(seed,f,8.)))*2.-1.)*wear*.6;float L=.22+.45*h,y=abs(dot(m,u))/L,x=abs(dot(m,vec2(-u.y,u.x))+.03*y*y)+.010*(c-.5);if(y<1.)worn=max(worn,(1.-smoothstep(.002,.013*(1.-y*y)+.003+far*.0006,x))*.55*(1.-y));}
        col=mix(col,vec3(.24,.245,.25)*(.55+.6*c),worn*(1.-.55*rust)*.8);met=mix(met,.8,worn*(1.-rust));rough=mix(.40+.20*b,.90,rust)-.12*worn;col*=1.-.62*clamp(step_,0.,1.);ao*=1.-.45*clamp(step_,0.,1.);
        col*=mix(1.,.10,hole);met*=1.-hole;bump=vec3(b-.5,c-.5,d-.5)*mix(.18,.95,rust);
        if(k==0){vec2 q=vQ.xy;float z=highAt(q);bump-=(tx*(highAt(q+vec2(.011,0.))-z)+ty*(highAt(q+vec2(0.,.011))-z))/.011*1.35*mix(.35,1.,1.-smoothstep(25.,60.,far));}
        float m=smoothstep(.57,.69,a*.44+b*.30+.30*max(up,0.)+vT.z*.24+.14*(c-.5)+.10*(1.-ao)+.05*step_)*(k==0?1.:.6);vec3 g=mix(vec3(.009,.016,.005),vec3(.046,.058,.016),clamp(c*.7+d*.5-.1,0.,1.));col=mix(col,g,m*.95);rough=mix(rough,.95,m);met*=1.-m;bump=mix(bump,bump*.5+vec3(c-.5,d-.5,b-.5)*1.4,m);
        col*=mix(1.,.72+.56*d,fine);
      }`;
  // (ey: the way to the eye, told in the frame: on the giant the shaders of the points know the eye only in his world: giantCubes.eyes.)
  // On the giant: his sun, his shadow, his night, as his torn armour has them (veteran-armour-look.js); elsewhere what level-frame.js gives.
  const world=rivetWorld(level),sky=!world&&level.outside&&level.outside.sky||null,mat=world?world.make({uniforms:own,vertexShader:vert,fragmentShader:world.head+paint+world.main}):new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.U,...own},vertexShader:vert,fragmentShader:light.glsl+paint+`void main(){vec3 col,bump;float rough,ao,met;plateLook(col,bump,rough,ao,met);vec3 n=normalize(wn),v=normalize(ey);if(dot(n,v)<0.)n=-n;vec3 g=n;n=normalize(n+(bump-n*dot(bump,n))*.8);gl_FragColor=vec4(${sky?'develop(air(shine(wp,n,v,col,clamp(rough,.12,1.),met,ao,sunlit(wp,g)),wp))':'lit(wp,n,v,col,rough,ao)'},1.);}`});
  mat.side=T.DoubleSide;mat.name='rivet plate';
  const put=(g,m,shade=true)=>{const e=new T.Mesh(g,m);e.frustumCulled=false;e.matrixAutoUpdate=false;e.visible=false;e.name='rivet plate';scene.add(e);if(shade){if(sky&&sky.cast)sky.cast(e);else if(world&&world.cast)e.shade=world.cast(e);}return e;};
  const iron=put(buffer(0,F.iron),mat),earth=put(buffer(F.iron,F.I.length),mat,false);
  // The rivets that still hold: old bronze, a square plate under each, a glow in the seam round it.
  const HEAD=(()=>{const g=new T.LatheGeometry([[1.28,-.10],[1.28,.10],[1.16,.17],[1.0,.18],[.98,.30],[.86,.62],[.58,.86],[.24,.97],[.001,1.0]].map(([x,y])=>new T.Vector2(x*P.head,y*P.head)),22);g.rotateX(Math.PI/2);return g;})(),
    hot=new T.ShaderMaterial({uniforms:{...light.U,heat:{value:1},clock:light.time},vertexShader:'varying vec3 wp,wn,o,ey;void main(){o=position;vec4 v=modelMatrix*vec4(position,1.);wp=v.xyz;ey=cameraPosition-wp;wn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*v;}',
      fragmentShader:light.glsl+`uniform float heat,clock;varying vec3 wp,wn,o,ey;${NOISE}void main(){vec3 N=normalize(wn),v=normalize(ey);float r=length(o.xy)/${P.head.toFixed(3)},g=plN(o*34.),b=plN(o*11.+3.),s=exp(-pow((r-1.04)*7.,2.));vec3 c=mix(vec3(.050,.026,.010),vec3(.190,.105,.036),g*.6+b*.4);c=mix(c,vec3(.040,.016,.007),smoothstep(.50,.70,b)*.8);c=mix(c,vec3(.34,.22,.10),smoothstep(.62,.2,r)*smoothstep(.45,.7,g)*.6);N=normalize(N+(vec3(g,b,plN(o*21.))-.5)*.7);
        // It is warm from within: in the seam round its head, in the cracks; the head itself stays dark metal.
        float seam=exp(-pow((r-1.08)*15.,2.)),crack=smoothstep(.055,.0,abs(plN(o*13.+5.)-.5))*smoothstep(1.05,.4,r)*.55,k=heat*(.82+.12*sin(clock*3.1)+.06*sin(clock*7.7));
        vec3 l=${sky?'develop(air(shine(wp,N,v,c,.42,.6,.95,sunlit(wp,normalize(wn))),wp))':'lit(wp,N,v,c,.42,.95)'};gl_FragColor=vec4(l*(1.-.5*seam)+vec3(1.,.36,.055)*k*(seam*1.05+crack*.8+.10*pow(1.-max(dot(N,v),0.),2.)),1.);}`});
  const heads=P.SPOTS.map(()=>put(HEAD,hot,false)),loose=P.SPOTS.map(()=>null);
  const base=new M4().makeBasis(new V(...P.side),new V(0,1,0),new V(...P.out)).setPosition(...P.at),pose=new M4(),turn=new T.Matrix4(),rot=new T.Euler(),fr=new M4(),m=new M4(),q=new T.Quaternion(),one=new V(1,1,1),c=new V();
  const show=(e,on)=>{e.visible=on;if(e.shade)e.shade.visible=on;},set=(e,x)=>{e.matrix.copy(x);e.matrixWorldNeedsUpdate=true;if(e.shade){e.shade.matrix.copy(x);e.shade.matrixWorldNeedsUpdate=true;}};
  function draw(on,fro,dt){
    const seen=on&&P.state!=='gone';show(iron,seen);show(earth,seen&&P.solid);if(!on){for(const h of heads)h.visible=false;return;}
    fr.fromArray(fro).multiply(base);rot.set(P.pitch,P.yaw,P.roll,'YXZ');pose.makeRotationFromEuler(rot).setPosition(P.x,P.y,P.z);m.multiplyMatrices(fr,pose);if(seen){set(iron,m);set(earth,m);}
    heads.forEach((h,i)=>{const l=loose[i];if(P.left[i]&&seen){loose[i]=null;h.visible=true;const s=P.burst<1?exp(-P.burst*4)*.012*sin(P.burst*90+i):0;turn.makeTranslation(P.SPOTS[i][0]+s,P.SPOTS[i][1]-s,P.front(P.SPOTS[i][0])+.02);h.matrix.multiplyMatrices(m,turn);h.matrixWorldNeedsUpdate=true;return;}
      if(!l){h.visible=false;return;}l.t+=dt;l.v.y-=14*dt;l.p.addScaledVector(l.v,dt);q.setFromAxisAngle(l.a,l.t*l.w);turn.compose(l.p,q,one);h.matrix.multiplyMatrices(fr,turn);h.matrixWorldNeedsUpdate=true;h.visible=l.t<4;if(l.t>=4)loose[i]=null;});
  }
  function pop(i){const s=P.SPOTS[i];c.set(s[0],s[1],P.front(s[0])+.1).applyMatrix4(pose);loose[i]={t:0,p:c.clone(),v:new V((random()-.5)*3,2.6+random()*1.5,6+random()*2),a:new V(random()-.5,random()-.5,random()-.5).normalize(),w:9+random()*9};}
  return {draw,pop,tris:F.I.length/3,iron,mat};
}
if(typeof module!=='undefined')module.exports={rivetForm};
