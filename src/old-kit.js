'use strict';
// OLD THINGS OF THE WAR ON HIM: how timber, beaten iron, black stone, bronze gone green, hemp and sacking are formed and look. (Forms and surface: from the harpoon gun, harpoon-look.js; new here: the hawser with its strands and wire, cloth, any number of moving pieces.)
// oldKit.S: what a point is made of; bag(), rod, sweep, beam, dome, box, loop, turned: forms, put into a bag (Node, too); hawser(b, bone, i): rope i of a mesh; skin({bones, ropes, thick, name}): its surface: lit as his rock is on the walking giant (world.shader), as his parts are in a room (parts/kit-sky.js).
const oldKit=(()=>{
  const {sin,cos,abs,max,min,floor,round,hypot,PI,ceil,sqrt,pow}=Math,TAU=PI*2,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mix=(a,b,k)=>a+(b-a)*k;
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  const S={IRON:0,DARK:1,STONE:2,BRONZE:3,WOOD:12,ROPE:13,CLOTH:14,ROCK:20};
  const bag=()=>({P:[],N:[],Q:[],T:[],I:[],K:[],bone:0,more:0});
  const v=(b,p,n,q,t)=>{b.P.push(p[0],p[1],p[2]);b.N.push(n[0],n[1],n[2]);b.Q.push(q[0],q[1],q[2],q[3]);b.T.push(t[0],t[1],t[2],t[3]);b.K.push(b.bone,b.more);return b.P.length/3-1;},f=(b,i,j,k)=>{b.I.push(i,j,k);};
  // ---------- forms (from the pictures' kit) ----------
  // A rod along places l, r thick, n sides.
  function rod(b,l,r,n,stuff,t,{caps=true}={}){let x=null,long=0;const R=typeof r==='function'?r:()=>r,rows=l.map((p,i)=>{const d=unit(sub(l[min(l.length-1,i+1)],l[max(0,i-1)]));x=x?unit(add(x,d,-dot(x,d))):unit(cross(abs(d[1])>.9?X:Y,d));const y=cross(d,x),q=R(i/(l.length-1));if(i)long+=hypot(...sub(p,l[i-1]));return Array.from({length:n+1},(_,m)=>{const a=m/n*TAU,e=add(mul(x,cos(a)),y,sin(a));return v(b,add(p,e,q),e,[a*q,long,.6,stuff],t);});});
    for(let i=1;i<rows.length;i++)for(let m=0;m<n;m++){f(b,rows[i-1][m],rows[i-1][m+1],rows[i][m]);f(b,rows[i][m],rows[i-1][m+1],rows[i][m+1]);}
    if(caps)for(const [i,s] of [[0,-1],[l.length-1,1]]){const d=mul(unit(sub(l[i?i:1],l[i?i-1:0])),s),c=v(b,l[i],d,[0,0,.1,stuff],t),o=rows[i].map(k=>v(b,[b.P[k*3],b.P[k*3+1],b.P[k*3+2]],d,[0,0,.05,stuff],t));for(let m=0;m<n;m++)s>0?f(b,o[m],o[m+1],c):f(b,o[m+1],o[m],c);}}
  // An outline prof drawn along places; up: which way its y looks. torn: its last end is ragged.
  function sweep(b,l,prof,up,stuff,t,{torn=0,seed=1}={}){const rows=[];let long=0;const n=prof.length;for(let i=0;i<l.length;i++){const d=unit(sub(l[min(l.length-1,i+1)],l[max(0,i-1)])),x=unit(cross(up,d)),y=cross(d,x);if(i)long+=hypot(...sub(l[i],l[i-1]));rows.push({c:l[i],d,x,y,s:long});}
    const at=(r,k,i)=>{const [a,c]=prof[k%n],j=torn&&i===l.length-1?(hash(k%n,seed,3)-.5)*torn:0;return add(add(add(r.c,r.x,a),r.y,c),r.d,j);};
    for(let k=0;k<n;k++){const [a0,c0]=prof[k],[a1,c1]=prof[(k+1)%n],w=hypot(a1-a0,c1-c0),nn=[(c1-c0)/w,-(a1-a0)/w];let last=null;rows.forEach((r,i)=>{const N=add(mul(r.x,nn[0]),r.y,nn[1]),q=[v(b,at(r,k,i),N,[0,r.s,.05,stuff],t),v(b,add(mul(at(r,k,i),.5),at(r,k+1,i),.5),N,[w/2,r.s,w/2,stuff],t),v(b,at(r,k+1,i),N,[w,r.s,.05,stuff],t)];if(last)for(let m=0;m<2;m++){f(b,last[m],last[m+1],q[m]);f(b,q[m],last[m+1],q[m+1]);}last=q;});}
    for(const [i,s] of [[0,-1],[rows.length-1,1]]){const r=rows[i],d=mul(r.d,s),o=prof.map((p,k)=>v(b,at(r,k,i),d,[p[0],p[1],.03,stuff],t));for(let k=1;k<n-1;k++)s>0?f(b,o[0],o[k],o[k+1]):f(b,o[0],o[k+1],o[k]);}}
  const beam=(b,a,c,w,h,up,stuff,t,o={})=>{const n=max(1,ceil(hypot(...sub(c,a))/1.4)),k=min(w,h)*.12,W=w/2,H=h/2,l=Array.from({length:n+1},(_,i)=>[0,1,2].map(j=>mix(a[j],c[j],i/n)));sweep(b,l,[[-W+k,-H],[W-k,-H],[W,-H+k],[W,H-k],[W-k,H],[-W+k,H],[-W,H-k],[-W,-H+k]],up,stuff,t,o);};
  // The head of a nail.
  function dome(b,c,z,r,h,stuff,t,n=7){const x=unit(cross(abs(z[1])>.9?X:Y,z)),y=cross(z,x),R=[[1,-.25],[1,.22],[.6,.8]].map(([q,k])=>Array.from({length:n},(_,m)=>{const a=m/n*TAU,e=add(mul(x,cos(a)),y,sin(a));return v(b,add(add(c,e,r*q),z,h*k),unit(add(mul(e,q),z,k*1.1)),[q,k,q>.9?.05:.4,stuff],t);})),top=v(b,add(c,z,h),z,[0,1,.4,stuff],t);for(let j=1;j<3;j++)for(let m=0;m<n;m++){const e=(m+1)%n;f(b,R[j-1][m],R[j-1][e],R[j][m]);f(b,R[j][m],R[j-1][e],R[j][e]);}for(let m=0;m<n;m++)f(b,R[2][m],R[2][(m+1)%n],top);}
  // A block w x h x d at c, its edges broken.
  function box(b,c,x,y,z,w,h,d,stuff,t,{chip=.03,bev=min(w,h,d)*.12,seed=1}={}){
    const H=[w/2,h/2,d/2],V=[];for(let i=0;i<8;i++){const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1],k=1-chip*pow(hash(i,seed,1),3)*2.2;V.push([s[0]*H[0]*mix(1,k,.35),s[1]*H[1]*mix(1,k,.5),s[2]*H[2]*k]);}
    const put=(p,n,q)=>v(b,add(add(add(c,x,p[0]),y,p[1]),z,p[2]),unit(add(add(mul(x,n[0]),y,n[1]),z,n[2])),q,t),corner={};
    for(const [a,l,s] of [[0,[0,2,6,4],-1],[0,[1,5,7,3],1],[1,[0,4,5,1],-1],[1,[2,3,7,6],1],[2,[0,1,3,2],-1],[2,[4,6,7,5],1]]){const n=[0,0,0];n[a]=s;const mid=l.reduce((m,i)=>add(m,V[i],.25),[0,0,0]),o=l.map(i=>{const r=V[i].map((q,k)=>k===a?q:q-Math.sign(q)*min(bev,abs(q)*.4));(corner[i]=corner[i]||[])[a]=r;return r;}),p=a===0?2:0,g=a===1?2:1,id=o.map(e=>put(e,n,[e[p],e[g],.10,stuff])),m=put(add(mid,n,(hash(seed,a*2+s,5)-.4)*.10*min(1,chip*8)),n,[mid[p],mid[g],min(w,h)*.5,stuff]);for(let k=0;k<4;k++)f(b,id[k],id[(k+1)%4],m);}
    for(const [i,j] of [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]){const ax=[0,1,2].find(k=>((i^j)>>k)&1),[p,q]=[0,1,2].filter(k=>k!==ax),n=[0,0,0];n[p]=i>>p&1?1:-1;n[q]=i>>q&1?1:-1;const e=[0,0,.02,stuff],a=put(corner[i][p],n,e),c1=put(corner[j][p],n,e),d1=put(corner[i][q],n,e),g=put(corner[j][q],n,e);f(b,a,c1,d1);f(b,d1,c1,g);}
    for(let i=0;i<8;i++){const n=[i&1?1:-1,i&2?1:-1,i&4?1:-1];f(b,...[0,1,2].map(k=>put(corner[i][k],n,[0,0,0,stuff])));}
  }
  const loop=(b,c,x,y,rx,ry,r,stuff,t,n=10,m=5)=>{const l=[];for(let i=0;i<=n;i++){const a=i/n*TAU;l.push(add(add(c,x,cos(a)*rx),y,sin(a)*ry));}rod(b,l,r,m,stuff,t,{caps:false});};
  // Turned round an axis: at p, its z along d: prof: [[r, z, hard?] ..].
  function turned(b,p,d,prof,n,stuff,t,{wob=0,seed=1,spin=0}={}){const x=unit(cross(abs(d[1])>.9?X:Y,d)),y=cross(d,x),w=q=>add(add(add(p,x,q[0]),y,q[1]),d,q[2]),wn=q=>add(add(mul(x,q[0]),y,q[1]),d,q[2]);let run=0;for(let i=0;i<prof.length-1;i++){const [r0,z0]=prof[i],[r1,z1]=prof[i+1],l=hypot(r1-r0,z1-z0)||1e-6,nn=j=>{const [a,b1]=prof[j],[c,e]=prof[j+1],q=hypot(c-a,e-b1)||1e-6;return [(e-b1)/q,-(c-a)/q];},N=nn(i),A=i>0&&!prof[i][2]?nn(i-1):N,C=i<prof.length-2&&!prof[i+1][2]?nn(i+1):N,e0=prof[i][2]?.02:.3,e1=prof[i+1][2]?.02:.3;let last=null;
      for(let k=0;k<=n;k++){const a=k/n*TAU+spin,cx=cos(a),sy=sin(a),w0=1+wob*(noise(cx*2+5,sy*2+z0*1.3,seed)-.5),w1=1+wob*(noise(cx*2+5,sy*2+z1*1.3,seed)-.5),q=[[r0*w0,z0,A,run,e0],[r1*w1,z1,C,run+l,e1]].map(([r,z,h,s,e])=>{const nr=h[0]+N[0],nz=h[1]+N[1],g=hypot(nr,nz)||1;return v(b,w([cx*r,sy*r,z]),wn([cx*nr/g,sy*nr/g,nz/g]),[a*max(r0,r1,.2),s,e,stuff],t);});if(last){f(b,last[0],q[0],last[1]);f(b,last[1],q[0],q[1]);}last=q;}run+=l;}}
  const wood=(id,m=.35)=>[id,.9,.35,m],iron=(id,r=.45)=>[id,.95,r,.2],bronze=[.4,.8,.42,.1];
  // A rope of its own length: rings along it (z: -1..1: 0 where one is near it), told in the shader; bone: the number of moving pieces + i.
  function hawser(b,bone,i,rings=170,sides=15){const o=b.P.length/3;b.bone=bone;b.more=i;for(let j=0;j<=2*rings;j++)for(let k=0;k<=sides;k++){const a=k/sides*TAU;v(b,[0,0,j/rings-1],[cos(a),sin(a),0],[a,0,.6,S.ROPE],[.4,1,0,0]);}b.bone=b.more=0;for(let j=0;j<2*rings;j++)for(let k=0;k<sides;k++){const a=o+j*(sides+1)+k,c=a+sides+1;f(b,a,a+1,c);f(b,c,a+1,c+1);}}
  // ---------- its surface ----------
  function skinOf({bones:count,ropes:N,thick=.032,name='old things'}){const rope=count;
  // Where a point is: skin(): P, N in its own metres. ra: a rope's beginning, how far along it somebody hangs; rb: its end, how much it is bent there (1) or hangs in a bow (0); rw: how far it hangs out of the straight line there, how it whips as it flies (less than 0: there is none).
  // (Never thinner than so much of the picture: px. Not in its shadow's.)
  const PLACE=`attribute vec4 q,tell;attribute vec2 bone;uniform mat4 bones[${count}];uniform vec4 ra[${N}],rb[${N}],rw[${N}];uniform float ce[${N}];varying vec4 vQ,vT;varying vec3 vP,vX;varying float vB;
    vec3 ropeAt(vec4 A,vec4 B,vec4 W,float u){float t=u<A.w?u/max(1e-4,A.w):(1.-u)/max(1e-4,1.-A.w),m=mix(4.*u*(1.-u),t,B.w);float l=distance(A.xyz,B.xyz);return mix(A.xyz,B.xyz,u)+W.xyz*m-vec3(0.,max(0.,W.w-1.)*exp(-abs(u-A.w)*l/.9)*min(1.,u*l*2.5)*min(1.,(1.-u)*l*2.5),0.);}
    void skin(out vec3 P,out vec3 N){int k=int(bone.x+.5);vec3 p=position,n=normal;vQ=q;vT=tell;vP=position;vB=bone.x;vX=vec3(0.,1.,0.);
      if(k>=${rope}){int j=k-${rope};vec4 A=ra[j],B=rb[j],W=rw[j];if(W.w<0.){P=vec3(0.);N=vec3(0.,1.,0.);return;}
        // (Its rings lie close together where one is near it, far apart where nobody sees them.)
        float g=(exp(4.4*abs(p.z))-1.)/80.45,u=p.z<0.?ce[j]*(1.-g):ce[j]+(1.-ce[j])*g,l=distance(A.xyz,B.xyz),e=min(.03/max(1.,l),.02);vec3 c=ropeAt(A,B,W,u),T=normalize(ropeAt(A,B,W,min(1.,u+e))-ropeAt(A,B,W,max(0.,u-e))),X=normalize(cross(T,vec3(.013,1.,.007))),Y=cross(X,T);
        // Three strands, laid round each other.
        float r=${thick.toFixed(4)}*(.80+.26*abs(cos(1.5*(q.x-6.28319*u*l/.26))));
        #ifndef SHADE
        r=max(r,distance((modelMatrix*vec4(c,1.)).xyz,cameraPosition)*px*.62);
        #endif
        N=X*n.x+Y*n.y;P=c+N*r;vX=mat3(modelMatrix)*T;vQ.y=u*l;vP=vec3(n.xy*${thick.toFixed(4)},u*l);return;}
      mat4 m=bones[k];P=(m*vec4(p,1.)).xyz;N=mat3(m)*n;}`;
  const HEAD=`uniform sampler2D colorMap,rockNormal;uniform float dotAt;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;varying vec3 vX;varying float vB;
    vec4 G(vec3 p,float s,float w){return textureLod(grainMap,p/(s*16.),max(0.,log2(w*4./s)));}
    vec3 gx,gy;vec4 scan(vec3 q,vec3 w,float s){vec3 X=gx*s,Y=gy*s;q*=s;vec4 r=vec4(0.);
      if(w.x>.02){vec2 n=textureGrad(rockNormal,q.zy,X.zy,Y.zy).xy-.5;r+=vec4(0.,n.y,n.x,dot(textureGrad(colorMap,q.zy,X.zy,Y.zy).rgb,vec3(.4)))*w.x;}
      if(w.y>.02){vec2 n=textureGrad(rockNormal,q.xz,X.xz,Y.xz).xy-.5;r+=vec4(n.x,0.,n.y,dot(textureGrad(colorMap,q.xz,X.xz,Y.xz).rgb,vec3(.4)))*w.y;}
      if(w.z>.02){vec2 n=textureGrad(rockNormal,q.xy,X.xy,Y.xy).xy-.5;r+=vec4(n.x,n.y,0.,dot(textureGrad(colorMap,q.xy,X.xy,Y.xy).rgb,vec3(.4)))*w.z;}return r;}`;
  const BODY=`int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),w=away*dotAt,id=vT.x,open=vT.y,e=vQ.z;vec3 n=normalize(vN),to=normalize(cameraPosition-vW);
      vec3 ax=pow(abs(n),vec3(4.));ax/=ax.x+ax.y+ax.z;gx=dFdx(vP);gy=dFdy(vP);float o=max(-3.,log2(w*150.)),i0=floor(o),f0=smoothstep(.1,.9,o-i0),z=exp2(-i0)*.42;
      vec4 t1=mix(scan(vP,ax,z),scan(vP,ax,z*.5),f0),g1=G(vP+id*31.,7.,w),g2=G(vP.zxy+id*17.,1.9,w),g3=G(vP,.50,w),g4=G(vP.yzx,.13,w),run=textureLod(grainMap,vec3(vP.x/2.2,vP.y/26.,vP.z/2.2)/4.+.3,0.);
      float hither=1.-smoothstep(16.,45.,away);vec4 t2=hither>0.?scan(vP+1.7,ax,3.7):vec4(0.,0.,0.,.42);float gloss=0.,bare=0.;vec3 tint=vec3(.6),col=vec3(.1),nl=n;float fr=(g3.a-.5)*.5+(g4.a-.5)*.3,up=n.y;
      if(s==0||s==1){float own=s==0?1.:0.;   // iron, beaten: grey-blue, brown where water stands and runs, bright where it is rubbed
        vec3 a=mix(vec3(.056,.067,.083),vec3(.185,.207,.232),clamp(id*.70+.95*(g2.a-.5)+.6*(g1.a-.5)+.10,0.,1.));a=mix(a,vec3(.050,.054,.060),(1.-own)*.72);a*=(.55+.62*g3.a+.45*t1.w)*mix(1.,.56,own);
        float rust=smoothstep(.49,.68,g1.a*.34+g2.a*.26+run.a*.40+(vT.z-.35)*.62+fr*.35);vec3 R=mix(vec3(.062,.027,.012),vec3(.205,.092,.038),clamp(g3.a*.8+t1.w*.9-.25,0.,1.));R=mix(R,vec3(.27,.145,.066),smoothstep(.60,.74,g2.a)*.4);col=mix(a,R,rust*.80);
        float worn=own>.5?smoothstep(.17,.02,e+.30*(g2.a-.40)+.18*(g3.a-.5)):.7*smoothstep(.07,.01,e+.16*(g2.a-.40)+.08*(g3.a-.5));col=mix(col,vec3(.30,.305,.30)*(.60+.75*t1.w+.25*g4.a),worn*(1.-.45*rust)*mix(.55,.78,own));
        gloss=mix(.44,.50,1.-own)*(1.-.86*rust)+.20*worn;bare=1.-rust;tint=vec3(.62,.67,.74);nl=normalize(n-(g2.xyz*.10+g3.xyz*(.14+.10*rust)+g4.xyz*(.05+.12*rust))+t1.xyz*(.30+.9*rust));}
      else if(s==2){   // black stone, once polished: chipped, washed pale by rain
        vec3 a=mix(vec3(.036,.041,.047),vec3(.108,.116,.122),clamp(id*.85+.6*(g1.a-.5)+.4*(g2.a-.5),0.,1.))*(.50+1.15*t1.w+.35*(g3.a-.5));float chip=max(smoothstep(.60,.70,g2.a*.55+g3.a*.30+.15*g1.a+.12*smoothstep(1.,.1,e)),smoothstep(.22,.04,e+.4*(g2.a-.45)));
        a=mix(a,vec3(.175,.170,.155)*(.45+1.2*t1.w),chip*.62);float lime=smoothstep(.56,.74,run.a*.75+g2.a*.25)*smoothstep(.6,.2,abs(up));a=mix(a,vec3(.205,.205,.190)*(.6+.8*t1.w),lime*.38);col=a;gloss=.45*(1.-.8*chip)*(1.-.6*lime);tint=vec3(.45,.49,.54);nl=normalize(n-(g3.xyz*(.07+.20*chip)+g4.xyz*(.04+.10*chip)+g2.xyz*.06)+t1.xyz*(.7+1.2*chip));}
      else if(s==3){   // old bronze: brown, nearly black; green where rain has stood and run, bright only where hands and rope rub it
        vec4 h1=G(vP*vec3(2.6,2.6,.9)+id*9.,1.6,w*2.),h2=G(vP*7.,1.1,w*7.);col=mix(vec3(.030,.020,.012),vec3(.165,.095,.040),clamp(h1.a*1.0+t1.w*.2+.55*(g3.a-.5)+.35*(g4.a-.5)-.12,0.,1.))*(.70+.6*g2.a);
        float gr=smoothstep(.50,.66,h1.a*.45+g2.a*.20+h2.a*.20+.15*g4.a+(vT.z-.42)*.6+.10*max(0.,-up)+.10*smoothstep(.10,.0,e));col=mix(col,mix(vec3(.022,.052,.040),vec3(.105,.200,.150),clamp(h2.a*1.3+t1.w*.5-.35,0.,1.)),gr*.80);
        float rub=smoothstep(.055,.0,e+.10*(g3.a-.42)+.05*(g4.a-.5));col=mix(col,vec3(.46,.29,.12)*(.6+.6*t1.w),rub*.75);gloss=mix(.60,.18,gr);bare=1.-gr;tint=vec3(1.,.68,.36);nl=normalize(n-(g3.xyz*.12+g4.xyz*.12+h2.xyz*.10)+t1.xyz*(.08+.45*gr));}
      else if(s==12){   // old timber: grey where the rain reaches it, split along its threads
        vec4 f1=G(vec3(vQ.x*7.+id*31.,vQ.y*.35,id*17.),.55,w*7.),f2=G(vec3(vQ.x*22.,vQ.y*1.1+id*9.,id*5.),.55,w*22.);float f=f1.a*.6+f2.a*.4;
        vec3 a=mix(vec3(.060,.046,.034),vec3(.235,.196,.150),clamp((f-.28)*2.1,0.,1.));a=mix(a,vec3(.27,.25,.22)*(.6+.8*f2.a),smoothstep(.45,.7,g2.a)*.55);float split=smoothstep(.40,.33,f1.a)*(1.-smoothstep(12.,60.,away));a*=1.-.72*split;
        a=mix(a,vec3(.33,.27,.19)*(.7+.6*f2.a),smoothstep(.045,.0,e+.10*(g3.a-.45)+.06*(g2.a-.5))*.30);a=mix(a,vec3(.13,.055,.022),smoothstep(.45,.75,g1.a*.5+run.a*.5+(vT.z-.4)*.7)*.55);col=a;nl=normalize(n-(f1.xyz*.20+f2.xyz*.16)+t1.xyz*.25);gloss=.05;}
      else if(s==13){float ff=G(vP*3.,.5,w*3.).a,wet=smoothstep(.52,.70,g1.a*.6+g2.a*.4);
        if(vB>${rope}.-.5){   // the hawser: three strands of hemp, bleached above, iron wire run brown in the grooves
          float f=(vQ.x-6.28319*vQ.y/.26)*1.5/3.14159,m=fract(f+.5)-.5,k=1.-smoothstep(.010,.030,w),groove=smoothstep(.33,.46,abs(m)),yarn=sin(vQ.y*330.+m*26.),y=1.-smoothstep(.0012,.0040,w);
          col=mix(vec3(.070,.050,.030),vec3(.300,.235,.150),clamp(.42+.9*(ff-.5)+.22*yarn*y+.30*(g2.a-.5),0.,1.));col=mix(col,vec3(.33,.30,.245)*(.7+.6*ff),smoothstep(.1,.9,up)*.45);col*=1.-.72*groove*k;col=mix(col,vec3(.045,.060,.024),wet*.35);
          float wire=groove*k*step(.5,fract(floor(f+.5)/3.+.01+.34));col=mix(col,mix(vec3(.17,.075,.030),vec3(.26,.24,.22),smoothstep(.55,.75,g4.a)),wire);gloss=.35*wire;bare=.6*wire;
          nl=normalize(n+cross(normalize(vX),n)*m*1.7*k+normalize(vX)*yarn*.22*y);
        }else{float k=1.-smoothstep(10.,24.,away),tw=sin(vQ.y*60.+vQ.x*18.);col=mix(vec3(.080,.055,.030),vec3(.33,.245,.140),clamp(.5+.4*tw*k+1.1*(ff-.5),0.,1.))*(1.-.35*wet);nl=normalize(n+vec3(0.,.35*cos(vQ.y*60.+vQ.x*18.)*k,0.));}}
      else if(s==14){   // sacking and old cloth: coarse, sewn, stained by rain and hands; vT.z over .6: once red
        float k=1.-smoothstep(.0012,.005,w),v2=sin(vQ.x*700.)*sin(vQ.y*700.)*k,fold=G(vec3(vP.x*2.2,vP.y*.8,vP.z*2.2)+id*9.,.9,w*3.).a,seam=smoothstep(.012,.004,abs(fract(vQ.y*2.6+.3*id)-.5)/2.6)*(1.-smoothstep(.003,.012,w));
        col=mix(vec3(.040,.029,.020),vec3(.165,.122,.078),clamp(.40+1.0*(g2.a-.5)+.7*(g3.a-.5)+.5*(fold-.5)+.20*v2,0.,1.));if(vT.z>.6)col=mix(vec3(.030,.010,.008),vec3(.125,.034,.022),clamp(.45+1.1*(g2.a-.5)+.8*(g3.a-.5)+.18*v2,0.,1.));
        col=mix(col,vec3(.030,.022,.016),smoothstep(.50,.64,g1.a*.35+run.a*.35+g2.a*.30)*.75);col*=1.-.55*seam;nl=normalize(n-g3.xyz*.45-g2.xyz*.35);}
      else if(s==20){float cr=smoothstep(.040,.0,abs(g2.a-.5))*.55+smoothstep(.030,.0,abs(g1.a-.5))*.5;col=mix(vec3(.17,.100,.052),vec3(.45,.30,.170),clamp(g2.a*.65+t1.w*1.1-.18,0.,1.))*(.55+.8*g3.a)*(1.-min(.8,cr));nl=normalize(n+t1.xyz*2.4-g3.xyz*.45-g2.xyz*.30);}
      if(s<5){float m=smoothstep(.55,.70,g1.a*.40+g2.a*.38+fr*.45+.30*max(0.,up)+(vT.w-.35)*.55);vec3 M=mix(vec3(.020,.034,.010),vec3(.078,.092,.030),clamp(g3.a*.7+g4.a*.5-.1,0.,1.))*(.7+.6*g2.a);col=mix(col,M,m*.95);gloss*=1.-m;bare*=1.-m;nl=normalize(mix(nl,normalize(n-g3.xyz*.5-g4.xyz*.35),m));}
      float beds=s<4&&s!=2?hither*.35:hither;/* (cast metal has no beds, as rock has) */col*=mix(1.,.46+1.30*t2.w,beds);nl=normalize(nl+t2.xyz*.75*beds);if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);`;
  // ---------- on the walking giant ----------
  const BIG=HEAD+`uniform sampler2D nearMap;uniform mat4 nearMat;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/12.;}
    void main(){${BODY}
      float k=sunny(n),sk=mix(.10,1.,open);vec3 c=col*giantLight(vW,nl,sk,k)*mix(1.,1.12,smoothstep(.3,.0,night)),r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.),ry=smoothstep(-.35,.6,r.y),sp=max(0.,dot(r,sun));
      c+=gloss*(mix(vec3(.12,.11,.08)*day,skyCol*1.05,ry)*mix(tint*.22,vec3(.55),fz)*sk*.62+tint*sunCol*k*(.045*pow(sp,5.)+.30*pow(sp,30.)));gl_FragColor=vec4(show(air(c,vW)),1.);}`;
  // ---------- in its room (kit-sky.js) ----------
  const ROOM=HEAD+`void main(){${BODY}
      vec3 c=shine(vW,nl,to,col*.56,mix(.93,.36,gloss),.60*gloss*bare,open,sunlit(vW,n));gl_FragColor=vec4(develop(air(c,vW)),1.);}`;
  // Grain as the giant's own (giant.js: giantGrain), smaller: soft lumps in a cube, their slopes and height.
  let made=null;const grain=()=>{if(made)return made;if(typeof giantGrain!=='undefined')return made=giantGrain(THREE);
    const N=32,C=16,{floor}=Math,half=THREE.DataUtils.toHalfFloat,d=new Uint16Array(N*N*N*4),h=new Float32Array(C*C*C);let k=7,o=0;for(let i=0;i<h.length;i++){k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;h[i]=((t^t>>>14)>>>0)/4294967296;}
    const H=(x,y,z)=>h[(z&15)*256+(y&15)*16+(x&15)],f=t=>t*t*t*(t*(t*6-15)+10),g=t=>30*t*t*(t*(t-2)+1),l=(p,q,t)=>p+(q-p)*t,n=new Float64Array(8),e=(p,q,r)=>l(l(l(n[0],n[1],p),l(n[2],n[3],p),q),l(l(n[4],n[5],p),l(n[6],n[7],p),q),r);
    for(let c=0;c<N;c++)for(let b=0;b<N;b++)for(let a=0;a<N;a++){const s=C/N,x=(a+.5)*s,y=(b+.5)*s,z=(c+.5)*s,X=floor(x),Y=floor(y),Z=floor(z),u=x-X,v=y-Y,w=z-Z;for(let q=0;q<8;q++)n[q]=H(X+(q&1),Y+(q>>1&1),Z+(q>>2));const A=f(u),B=f(v),G=f(w);d[o++]=half((e(1,B,G)-e(0,B,G))*g(u));d[o++]=half((e(A,1,G)-e(A,0,G))*g(v));d[o++]=half((e(A,B,1)-e(A,B,0))*g(w));d[o++]=half(e(A,B,G));}
    const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=4;t.needsUpdate=true;return made=t;};
  // own: its uniforms. -> {skin, depth}: for either kind of level.
  function materials(level,own){
    const depth=new THREE.ShaderMaterial({uniforms:own,defines:{SHADE:1},side:THREE.DoubleSide,vertexShader:PLACE+'void main(){vec3 P,N;skin(P,N);gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
    if(level.world){const {world,cubes}=level.world,U=cubes.U,m=world.shader({side:THREE.DoubleSide,uniforms:{...own,here:U.here,eyeW:U.eyeW,colorMap:U.colorMap,rockNormal:U.rockNormal,nearMap:U.nearMap,nearMat:U.nearMat,dotAt:U.dotAt,px:U.dotAt},vertexShader:'uniform float px;'+PLACE+'uniform mat4 here;varying vec3 vF,vW,vN;void main(){vec3 P,N;skin(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*N;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:BIG});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return {skin:m,depth};}
    const sky=level.outside.sky,U=sky.U;return {depth,skin:new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,...own,grainMap:{value:grain()},dotAt:level.outside.dotAt,px:level.outside.dotAt},vertexShader:'uniform float px;'+PLACE+'varying vec3 vF,vW,vN;void main(){vec3 P,N;skin(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=vW=f.xyz;vN=mat3(modelMatrix)*N;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:'precision highp sampler3D;uniform sampler3D grainMap;\n'+sky.glsl+ROOM})};
  }
  const geometry=b=>{const g=new THREE.BufferGeometry();for(const [n,a,k] of [['position',b.P,3],['normal',b.N,3],['q',b.Q,4],['tell',b.T,4],['bone',b.K,2]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));g.setIndex(new THREE.BufferAttribute(b.P.length/3>65535?new Uint32Array(b.I):new Uint16Array(b.I),1));return g;};
  const four=()=>({value:Array.from({length:N},()=>new THREE.Vector4(0,0,0,-1))}),uniforms=()=>({bones:{value:Array.from({length:count},()=>new THREE.Matrix4())},ra:four(),rb:four(),rw:four(),ce:{value:new Float32Array(N).fill(.5)}});
  // Into the level: the mesh and its shadow. -> put(matrix or null): where it is now.
  function hang(scene,level,g,own){
    const m=materials(level,own),mesh=new THREE.Mesh(g,m.skin);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.name=name;scene.add(mesh);let twin=null;
    if(level.world){twin=new THREE.Mesh(g,m.depth);twin.frustumCulled=false;twin.matrixAutoUpdate=false;twin.visible=false;level.world.cubes.shades.add(twin);}else{const c=level.outside.sky.cast(mesh);c.material=m.depth;}
    return {mesh,put(M){mesh.visible=!!M;if(twin)twin.visible=!!M;if(!M)return;mesh.matrix.copy(M);mesh.matrixWorldNeedsUpdate=true;if(twin){twin.matrix.copy(M);twin.matrixWorldNeedsUpdate=true;}}};
  }
  return {materials,geometry,uniforms,hang,grain};
  }
  return {S,X,Y,Z,TAU,add,sub,dot,cross,unit,mul,mix,hash,noise,bag,v,f,rod,sweep,beam,dome,box,loop,turned,hawser,wood,iron,bronze,skin:skinOf};
})();
if(typeof module!=='undefined')module.exports={oldKit};
