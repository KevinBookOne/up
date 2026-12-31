'use strict';
// HOW THE HARPOON GUN LOOKS (harpoon.js; browser only but for harpoonForm): old grey timber, beaten iron, a barrel of bronze gone green, stone weights in iron cages, hemp. One mesh for all of it, its bolts and all its ropes too, drawn at once; every part of it has a place of its own (bones).
// harpoonForm(f, out): its triangles in metres; f: harpoonRules.form; out(x, y): how far his rock stands out there. harpoonLook(scene, level, b, S, layer): one of them in a level: lit as his rock is on the walking giant (world.shader), as his parts are in its room (kit-sky.js). (Forms and surface: from the kit of the siege bow's pictures.)
const harpoonForm=(()=>{
  const {sin,cos,abs,max,min,floor,round,hypot,PI,ceil,sqrt,pow}=Math,TAU=PI*2,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=harpoonRules.cross,unit=harpoonRules.unit,mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mix=(a,b,k)=>a+(b-a)*k;
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // What a point is made of; which bone it goes with: up to N of each: bolts, the wheels the ropes run over, the weights that pull them tight, their tails, the coils that hang ready; ropes: told in the shader.
  const N=6,S={IRON:0,DARK:1,STONE:2,BRONZE:3,WOOD:12,ROPE:13,ROCK:20},BONE={fixed:0,turn:1,tilt:2,bolt:3,block:3+N,weight:3+2*N,tail:3+3*N,coil:3+4*N,rope:3+5*N,count:3+5*N};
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
  // ---------- a bolt: its tip at 0, it points along z ----------
  // An iron head with four edges and four barbs on hinges, a long iron neck, a shaft of ash with iron at both ends; behind the head the ring its rope is spliced to.
  function bolt(b,id){
    const L=harpoonRules.LONG,r0=harpoonRules.RING,t=iron(id,.42);
    for(let i=0;i<4;i++){const a=i*PI/2+PI/4,d=[cos(a),sin(a),0],n=[-sin(a),cos(a),0],q=(p,m,e)=>v(b,p,m,[p[0]+p[1],p[2],e,S.IRON],[id,1,.18,0]);
      for(const [k,m] of [[1,n],[-1,mul(n,-1)]]){const o=add(add([0,0,-.24],d,.075),n,.006*k),e=add(add([0,0,-.34],d,.026),n,.008*k),l=[q([0,0,0],m,0),q(o,m,0),q(e,m,.05),q([0,0,-.34],m,.2)];k>0?(f(b,l[0],l[1],l[3]),f(b,l[1],l[2],l[3])):(f(b,l[0],l[3],l[1]),f(b,l[1],l[3],l[2]));}
      // A barb: from its hinge back and out.
      const h=add([0,0,-.36],d,.030),c=add([0,0,-.50],d,.085),g=add([0,0,-.60],d,.135);rod(b,[h,c,g],k=>.017*(1-.62*k),5,S.IRON,[id,1,.25,0]);}
    rod(b,[[0,0,-.30],[0,0,-r0-.10]],.024,8,S.IRON,t);turned(b,[0,0,-.36],[0,0,1],[[.024,-.03,1],[.044,-.03,1],[.044,.03,1],[.024,.03,1]],10,S.DARK,t);
    turned(b,[0,0,0],[0,0,-1],[[.030,r0+.08,1],[.042,r0+.10],[.042,r0+.20,1],[.034,r0+.21],[.036,1.1],[.034,L-.14],[.042,L-.13,1],[.042,L,1],[0,L,1]],9,S.WOOD,[id,.95,.3,0]);
    turned(b,[0,0,0],[0,0,-1],[[.034,r0+.09,1],[.045,r0+.09,1],[.045,r0+.22,1],[.034,r0+.22,1]],10,S.IRON,t);turned(b,[0,0,0],[0,0,-1],[[.034,L-.12,1],[.045,L-.12,1],[.045,L+.003,1],[0,L+.003,1]],10,S.IRON,t);
    loop(b,[0,0,-r0],X,Y,.062,.062,.014,S.DARK,t,12,5);for(const z of [-.012,.012,.035])loop(b,[0,0,-r0-.02+z],X,Y,.036,.036,.013,S.ROPE,[id,1,0,0],10,5);
  }
  // ---------- all of it ----------
  return Object.assign((F,out=()=>0)=>{
    const b=bag(),s=F.side,q=F.s,D=F.DECK,z0=F.PIVOT[2],on=(bone,g)=>{b.bone=bone;g();b.bone=0;};
    // The stage: two beams driven into him and their stays, boards, nails, an iron strap over their ends; his rock driven up round them.
    if(D){
      for(const m of [-1,1]){beam(b,[m*1.3*q,-.35,-2.2],[m*1.3*q,-.35,D.z1+.32],.34,.42,Y,S.WOOD,wood(.25+m*.12),{torn:.35,seed:3+m});beam(b,[m*1.3*q,-3.3,-.9],[m*1.3*q,-.5,3.3*q],.27,.29,Z,S.WOOD,wood(.55+m*.1),{seed:5+m});
        beam(b,[m*1.3*q,-.34,D.z1-.55],[m*1.3*q,-.34,D.z1-.33],.40,.48,Y,S.IRON,iron(.4,.6));for(const y of [-.18,-.50])dome(b,[m*(1.3*q+.205),y,D.z1-.44],[m,0,0],.05,.04,S.DARK,iron(.4,.6));
        for(let i=0;i<6;i++){const a=i/6*TAU+m,e=.33+.2*hash(i,m*9,5),x=m*1.3*q+cos(a)*e,y=-.35+sin(a)*e,w=out(x,y),n=unit([cos(a)*.75,sin(a)*.75,.75]),x1=unit(cross([.3,1,.1],n));if(y>-.12)continue;box(b,[x,y,w-.05],x1,unit(cross(n,x1)),n,.32+.3*hash(i,m*3,1),.24+.26*hash(i,6,2),.36+.3*hash(i,m*5,3),S.ROCK,[hash(i,6,4),.8,.2,0],{chip:.22,bev:.05,seed:i+m*3+40});}}
      beam(b,[-1.55*q,-.60,1.5*q],[1.55*q,-.62,1.5*q],.22,.20,Y,S.WOOD,wood(.4),{torn:.2,seed:4});rod(b,[[-1.25*q,-2.5,.35*q],[1.25*q,-1.2,2.2*q]],.045,6,S.DARK,iron(.5,.7));rod(b,[[1.25*q,-2.5,.35*q],[-1.25*q,-1.2,2.2*q]],.045,6,S.DARK,iron(.5,.7));
      const n=round((D.z1-D.z0)/.285);for(let i=0;i<n;i++){const z=D.z0+(i+.5)*(D.z1-D.z0)/n,l=hash(i,3,1),r=hash(i,3,2),w=(D.z1-D.z0)/n;beam(b,[D.x0+.10-l*.16,-.043+(hash(i,1,4)-.5)*.014,z],[D.x1-.08+r*.14,-.043+(hash(i,1,5)-.5)*.018,z+(hash(i,2,5)-.5)*.03],w-.018,.078,Y,S.WOOD,wood(hash(i,7,7),.42),{torn:.14,seed:20+i});for(const m of [-1,1])dome(b,[m*(1.3*q+.05*(hash(i,m,2)-.5)),-.002,z],Y,.030,.022,S.DARK,iron(.4,.7),6);}
    }
    // The post and the arm outside the edge, over which the ropes run.
    {const [px,pz]=F.POST,[ax,ay,az]=F.ARM,P=(x,y,z)=>[x*s,y,z];beam(b,P(px,D?-.75:-.35,pz),P(px,2.93,pz),.25,.25,Z,S.WOOD,wood(.62),{torn:.10,seed:9});for(const y of [.10,1.42,2.62])beam(b,P(px,y,pz),P(px,y+.12,pz),.285,.285,Z,S.IRON,iron(.45,.55));
      if(D){beam(b,P(px,.03,pz-.13),P(px,.03,pz-.75),.10,.05,Y,S.IRON,iron(.4,.6));for(const m of [.35,.62])dome(b,P(px,.055,pz-m),Y,.035,.03,S.DARK,iron(.4),6);}
      beam(b,P(ax,ay,az-.86),P(ax,ay,F.OUT),.14,.19,Y,S.WOOD,wood(.45),{torn:.08,seed:8});
      // Beyond the post: a small wheel for each rope, over which it goes down to its weight.
      rod(b,[P(px,2.02,pz+.12),P(px+.20,2.40,pz+.42),P(ax,ay-.10,pz+(F.OUT-pz)*.55)],.038,7,S.DARK,iron(.5,.6));for(let i=0;i<F.n;i++){const h=F.hook(i),g=F.hang(i),o=(i-(F.n-1)/2)*.022;turned(b,[g[0]-.024,g[1]-.0,g[2]],X,[[0,0,1],[.066,0,1],[.052,.012],[.052,.036],[.066,.048,1],[0,.048,1]],12,S.BRONZE,bronze);for(const m of [-1,1])beam(b,[g[0]+m*.036,g[1]+.20,g[2]],[g[0]+m*.036,g[1]-.05,g[2]],.05,.012,X,S.DARK,iron(.5,.4));rod(b,[[h[0]+o,h[1]+.055,h[2]],[(h[0]+g[0])/2+o,h[1]+.035,(h[2]+g[2])/2],[g[0]+o,g[1]+.070,g[2]]],.019,6,S.ROPE,[.4,1,0,0],{caps:false});}for(const z of [pz-.055,pz+.055])beam(b,P(px-.17,ay+.12,z),P(ax+.10,ay+.12,z),.07,.035,Y,S.IRON,iron(.5,.5));beam(b,P(px-.10,ay-.13,pz),P(ax+.10,ay-.13,pz),.10,.06,Y,S.IRON,iron(.5,.5));dome(b,P(ax,ay+.14,pz),Y,.05,.05,S.DARK,iron(.4),6);
      rod(b,[P(px,1.95,pz-.12),P(px+.20,2.35,pz-.45),P(ax,ay-.10,az-.42)],.038,7,S.DARK,iron(.5,.6));for(const z of [az-.80,F.OUT-.08])beam(b,P(ax,ay,z),P(ax,ay,z+.05),.165,.215,Y,S.IRON,iron(.4,.6));
      for(let i=0;i<F.n;i++){const h=F.hook(i);loop(b,[h[0],ay-.115,h[2]],s>0?Z:mul(Z,-1),Y,.05,.065,.015,S.DARK,iron(.4,.5),10,5);}}
    // The iron column the gun turns on.
    turned(b,[0,D?0:-.18,z0],Y,[[0,D?0:.18,1],[.40,D?0:.0,1],[.42,D?.05:.23,1],[.36,D?.085:.265,1],[.26,D?.10:.28],[.215,D?.20:.38],[.165,D?.72:.90],[.16,D?.86:1.04,1],[.235,D?.88:1.06,1],[.235,D?.95:1.13,1],[0,D?.95:1.13,1]],20,S.IRON,[.35,.9,.5,.25],{wob:.02});for(let i=0;i<8;i++)dome(b,[cos(i*PI/4+.2)*.345,D?.085:.085,z0+sin(i*PI/4+.2)*.345],Y,.035,.04,S.DARK,iron(.4,.6),6);
    on(BONE.turn,()=>{turned(b,[0,.95,0],Y,[[0,0,1],[.215,0,1],[.215,.06,1],[.14,.075,1],[0,.075,1]],18,S.BRONZE,bronze);beam(b,[-.285,1.055,0],[.285,1.055,0],.20,.075,Y,S.IRON,iron(.5,.4));for(const m of [-1,1]){beam(b,[m*.255,1.03,0],[m*.255,1.43,0],.17,.062,X,S.IRON,iron(.55,.4));turned(b,[m*.22,1.32,0],[m,0,0],[[.0,0,1],[.105,0,1],[.105,.09,1],[.06,.115,1],[0,.115,1]],12,S.IRON,iron(.5,.4));}});
    // The barrel: bronze, turned, thick at its breech; the bar one steers it by; a ring and a blade to aim by.
    on(BONE.tilt,()=>{
      turned(b,[0,0,0],Z,[[0,-.70,1],[.045,-.695],[.072,-.665],[.045,-.63],[.075,-.60,1],[.170,-.585,1],[.188,-.55],[.188,-.47,1],[.168,-.455],[.158,-.12,1],[.176,-.10,1],[.176,-.02,1],[.156,0,1],[.128,.38,1],[.146,.39,1],[.146,.45,1],[.126,.46],[.104,.66],[.134,.71],[.152,.765],[.152,.81,1],[.064,.81,1],[.056,.55,1]],26,S.BRONZE,bronze);
      for(const m of [-1,1])rod(b,[[m*.12,0,0],[m*.24,0,0]],.062,10,S.BRONZE,bronze);
      for(const m of [-1,1]){rod(b,[[m*.13,.03,-.52],[m*.17,.05,-.68],[m*.17,.12,-.80],[m*.17,.145,-.84]],.019,7,S.IRON,iron(.5,.4));}
      rod(b,[[-.37,.145,-.84],[.37,.145,-.84]],.017,8,S.IRON,iron(.5,.35));for(const m of [-1,1]){turned(b,[m*.18,.145,-.84],[m,0,0],[[.018,0,1],[.029,.005],[.033,.05],[.030,.11],[.033,.155],[.018,.165,1]],10,S.WOOD,[.8,1,.2,0]);turned(b,[m*.345,.145,-.84],[m,0,0],[[.017,0,1],[.030,0,1],[.030,.02],[0,.035,1]],9,S.BRONZE,bronze);}
      rod(b,[[.05,.10,-.60],[.06,.16,-.66],[.06,.19,-.74]],.012,6,S.IRON,iron(.5,.2));box(b,[0,.19,-.52],X,Y,Z,.075,.05,.10,S.IRON,iron(.5,.3));rod(b,[[0,.20,-.52],[0,.235,-.52]],.012,6,S.IRON,iron(.4));loop(b,[0,.285,-.52],X,Y,.05,.05,.009,S.IRON,iron(.6,.2),14,5);
      beam(b,[0,.13,.77],[0,.225,.77],.014,.05,X,S.IRON,iron(.6,.2));loop(b,[0,-.17,.42],X,Y,.05,.06,.013,S.DARK,iron(.4),10,5);});
    for(let i=0;i<F.n;i++){
      on(BONE.bolt+i,()=>bolt(b,.35+.2*i%1));
      // A wheel in its wooden cheeks, hung from the arm: the rope comes along z and goes down behind. (Its 0: where the rope leaves it, on top of the wheel.)
      on(BONE.block+i,()=>{const c=[0,-.085,0];turned(b,[-.026,-.085,0],X,[[0,0,1],[.088,0,1],[.070,.013],[.070,.039],[.088,.052,1],[0,.052,1]],16,S.BRONZE,bronze);for(const m of [-1,1]){beam(b,[m*.052,.09,0],[m*.052,-.235,0],.034,.20,Z,S.WOOD,wood(.5+m*.2,.2),{torn:.02});beam(b,[m*.074,.12,0],[m*.074,-.15,0],.010,.05,Z,S.IRON,iron(.5,.5));}rod(b,[[-.095,-.085,0],[.095,-.085,0]],.017,8,S.IRON,iron(.4,.4));beam(b,[-.08,.115,0],[.08,.115,0],.05,.03,Y,S.IRON,iron(.5,.5));loop(b,[0,.155,0],X,Y,.036,.045,.013,S.IRON,iron(.5,.4),10,5);});
      on(BONE.weight+i,()=>{const u=(k,e=1)=>(hash(k+i*7,k,3)-.5)*e;
        // (A block of black stone, roughly hewn, in a sling of rope.)
        const x1=unit([1,u(1,.12),u(2,.2)]),y1=unit(add([0,1,0],x1,-x1[1])),z1=cross(x1,y1);box(b,[0,-.40,0],x1,y1,z1,.40+u(3,.05),.50+u(4,.08),.36+u(5,.05),S.STONE,[.35+.3*hash(i,1,1),.9,.4,.3],{chip:.16,bev:.055,seed:11+i*3});box(b,[.02,-.665,.01],x1,y1,z1,.30,.07,.27,S.STONE,[.5,.8,.4,.2],{chip:.2,bev:.03,seed:31+i});
        const up=(p,q)=>[p,-.02,q];for(const [m,n] of [[-1,-1],[1,-1],[1,1],[-1,1]])rod(b,[[0,-.03,0],[m*.10,-.12,n*.09],[m*.195,-.20,n*.172],[m*.222,-.40,n*.200],[m*.195,-.63,n*.172],[m*.06,-.70,n*.05]],.017,6,S.ROPE,[.4,1,0,0],{caps:false});
        for(const y of [-.22,-.52]){const l=[];for(const [m,n] of [[-1,-1],[0,-1.06],[1,-1],[1.05,0],[1,1],[0,1.06],[-1,1],[-1.05,0],[-1,-1]])l.push([m*.215,y+u(m*3+n+9,.03),n*.193]);rod(b,l,.017,6,S.ROPE,[.4,1,0,0],{caps:false});}loop(b,[0,-.02,0],X,Y,.036,.042,.014,S.IRON,iron(.4,.5),10,5);});
      on(BONE.tail+i,()=>rod(b,[[0,0,0],[0,0,1]],.021,7,S.ROPE,[.4,1,0,0],{caps:false}));
      // The rope that is still wound: it hangs from the arm.
      on(BONE.coil+i,()=>{for(let k=0;k<7;k++){const a=(k-3)*.032,l=[];for(let j=0;j<=16;j++){const t=j/16*TAU;l.push([a+.012*sin(t*2+k),-.30-cos(t)*(.26+.012*sin(k*5)),sin(t)*(.125+.008*cos(k*3))]);}rod(b,l,.020,6,S.ROPE,[.3+.1*k%1,.75,0,0],{caps:false});}loop(b,[0,-.05,0],X,Y,.12,.045,.016,S.ROPE,[.4,1,0,0],12,5);});
      // The rope itself: rings along it (z: 0..1, the middle one where somebody hangs), told in the shader.
      b.bone=BONE.rope+i;const R=72,M=7,o=b.P.length/3;for(let j=0;j<=R;j++)for(let k=0;k<=M;k++){const a=k/M*TAU;b.P.push(0,0,j/R);b.N.push(cos(a),sin(a),0);b.Q.push(a*.0225,0,.6,S.ROPE);b.T.push(.4,1,0,0);b.K.push(b.bone,i);}for(let j=0;j<R;j++)for(let k=0;k<M;k++){const a=o+j*(M+1)+k,c=a+M+1;f(b,a,a+1,c);f(b,c,a+1,c+1);}b.bone=0;
    }
    // Where the bolts lie: two iron brackets on his rock.
    const zr=max(.05,out(-.6,.6),out(.6,.6),out(0,.9),out(0,.5))+.17,top=.40+.17*F.n;for(const m of [-.62,.50]){beam(b,[m,.18,zr-.05],[m,top+.02,zr-.05],.07,.05,X,S.WOOD,wood(.5+m*.3));for(let i=0;i<F.n;i++)rod(b,[[m,.40+.17*i-.05,zr-.06],[m,.40+.17*i-.055,zr+.03],[m,.40+.17*i-.02,zr+.06]],.012,5,S.IRON,iron(.4,.6));for(const y of [.26,top-.04])rod(b,[[m,y,zr-.02],[m,y,zr-.42]],.016,5,S.DARK,iron(.4,.7));}
    b.rack=i=>({tip:[.84*s,.40+.17*i-.005,zr],d:[s,0,0]});return b;
  },{S,BONE,N,bag,hash});
})();

// ==================== its surface ====================
// The end of it (how light falls on it) is the level's.
const harpoonSkin=(()=>{
  const {count,rope}=harpoonForm.BONE,N=harpoonForm.N;
  // Where a point is: skin(): P, N in its own metres. ra: a rope's beginning, how far along it somebody hangs; rb: its end, how much it is bent there (1) or hangs in a bow (0); rw: how far it hangs out of the straight line there, how it whips as it flies (less than 0: there is none).
  // (Never thinner than so much of the picture: px. Not in its shadow's.)
  const PLACE=`attribute vec4 q,tell;attribute vec2 bone;uniform mat4 bones[${count}];uniform vec4 ra[${N}],rb[${N}],rw[${N}];uniform float clock;varying vec4 vQ,vT;varying vec3 vP;varying float vB;
    vec3 ropeAt(vec4 A,vec4 B,vec4 W,float u){float t=u<A.w?u/max(1e-4,A.w):(1.-u)/max(1e-4,1.-A.w),m=mix(4.*u*(1.-u),t,B.w);vec3 c=mix(A.xyz,B.xyz,u)+W.xyz*m;float l=distance(A.xyz,B.xyz);if(W.w>=1.)c.y-=(W.w-1.)*exp(-abs(u-A.w)*l/.9)*min(1.,u*l*2.5)*min(1.,(1.-u)*l*2.5);else if(W.w>0.)c+=W.w*4.*u*(1.-u)*vec3(.35*sin(u*31.-clock*42.),sin(u*23.-clock*37.),cos(u*27.-clock*40.)*.7);return c;}
    void skin(out vec3 P,out vec3 N){int k=int(bone.x+.5);vec3 p=position,n=normal;vQ=q;vT=tell;vP=position;vB=bone.x;
      if(k>=${rope}){int j=k-${rope};vec4 A=ra[j],B=rb[j],W=rw[j];if(W.w<0.){P=vec3(0.);N=vec3(0.,1.,0.);return;}
        float q=abs(p.z-.5)*2.,l=distance(A.xyz,B.xyz);q=mix(q,q*q*(.35+.65*q),B.w);/* (its rings lie close where somebody hangs) */float u=p.z<.5?A.w*(1.-q):A.w+(1.-A.w)*q,e=min(.4/max(1.,l),.02);vec3 c=ropeAt(A,B,W,u),T=normalize(ropeAt(A,B,W,min(1.,u+e))-ropeAt(A,B,W,max(0.,u-e))),X=normalize(cross(T,vec3(.013,1.,.007))),Y=cross(X,T);float r=.0225;
        #ifndef SHADE
        r=max(r,distance((modelMatrix*vec4(c,1.)).xyz,cameraPosition)*px*.62);
        #endif
        N=X*n.x+Y*n.y;P=c+N*r;vQ.y=u*l;vP=vec3(n.xy*.0225,u*l);return;}
      mat4 m=bones[k];P=(m*vec4(p,1.)).xyz;N=mat3(m)*n;if(k>=${harpoonForm.BONE.tail}&&k<${harpoonForm.BONE.coil})vQ.y=p.z*length(m[2].xyz);}`;
  const HEAD=`uniform sampler2D colorMap,rockNormal;uniform float dotAt;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;varying float vB;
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
      else if(s==13){float k=1.-smoothstep(10.,24.,away),tw=sin(vQ.y*60.+vQ.x*18.),ff=G(vP*3.,.5,w*3.).a;col=mix(vec3(.080,.055,.030),vec3(.33,.245,.140),clamp(.5+.4*tw*k+1.1*(ff-.5),0.,1.));nl=normalize(n+vec3(0.,.35*cos(vQ.y*60.+vQ.x*18.)*k,0.));}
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
  const four=()=>({value:Array.from({length:N},()=>new THREE.Vector4(0,0,0,-1))}),uniforms=()=>({bones:{value:Array.from({length:count},()=>new THREE.Matrix4())},ra:four(),rb:four(),rw:four(),clock:{value:0}});
  // Into the level: the mesh and its shadow. -> put(matrix or null): where it is now.
  function hang(scene,level,g,own){
    const m=materials(level,own),mesh=new THREE.Mesh(g,m.skin);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.name='harpoon gun';scene.add(mesh);let twin=null;
    if(level.world){twin=new THREE.Mesh(g,m.depth);twin.frustumCulled=false;twin.matrixAutoUpdate=false;twin.visible=false;level.world.cubes.shades.add(twin);}else{const c=level.outside.sky.cast(mesh);c.material=m.depth;}
    return {mesh,put(M){mesh.visible=!!M;if(twin)twin.visible=!!M;if(!M)return;mesh.matrix.copy(M);mesh.matrixWorldNeedsUpdate=true;if(twin){twin.matrix.copy(M);twin.matrixWorldNeedsUpdate=true;}}};
  }
  return {materials,geometry,uniforms,hang,grain};
})();

// ==================== the hands on its bar ====================
// Two gloves round the wooden grips, in the layer of the hands (combat.js), whose view is narrower than the game's. at(i): where the grip is in the world, along: the way of the bar.
function harpoonHands(layer){
  const V=THREE.Vector3,part=(name,geos,color)=>{const positions=[],normals=[],indices=[];for(const g of geos){const b=positions.length/3;positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);for(const i of g.index.array)indices.push(b+i);g.dispose();}return buildPart({name,positions,normals,indices,color,emissive:0,metalness:.05,roughness:.9},{value:0},true);};
  const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),up=new V(0,1,0),X=new V(),Y=new V(),Z=new V(),M=new THREE.Matrix4(),e=new V(),a=new V();
  const hands=[-1,1].map(m=>{const root=new THREE.Group(),fist=new THREE.Group();
    // (Along the bar: y; the back of the hand: x; the fingers go over it, away from you, and under.)
    fist.add(part('harpoonGlove',[box(.040,.092,.066,.034,0,.004),box(.030,.080,.030,.030,.002,.040)],0x404349),part('harpoonFingers',[0,1,2,3].map(i=>box(.050,.0195,.024,.012,-.034+.0225*i,-.040)).concat([0,1,2,3].map(i=>box(.022,.0195,.046,-.030,-.034+.0225*i,-.018)),[box(.024,.026,.062,-.010,.052*-m,.022)]),0x5c6067));
    const sleeve=part('harpoonSleeve',[new THREE.CylinderGeometry(.021,.033,1,8).translate(0,.5,0)],0x80848c),cuff=part('harpoonCuff',[new THREE.CylinderGeometry(.0245,.027,.040,8)],0x34373d);root.add(fist,sleeve,cuff);root.visible=false;layer.add(root);const arm=typeof wholeArm!=='undefined'?wholeArm.arm(layer,m):null;/* (whole-arm.js: cloth and leather) */if(arm)sleeve.visible=cuff.visible=false;return {root,fist,sleeve,cuff,arm,m};}),hand=new V();
  // k: 0..1: how far they are up; grips: two places as the camera sees them; bar: its way there; wide: how much wider the game's view is; kick.
  return {hands,pose(k,grips,bar,wide,camera){for(const [i,h] of hands.entries()){h.root.visible=k>.02;if(!h.root.visible){if(h.arm)h.arm.show(false);continue;}const m=h.m,g=grips[i];a.set(g.x/wide,g.y/wide,g.z);a.y-=(1-k)*.35;a.z+=(1-k)*.12;
    Y.set(bar.x/wide,bar.y/wide,bar.z).normalize();X.set(0,.62,.78);X.addScaledVector(Y,-X.dot(Y)).normalize();Z.crossVectors(X,Y);M.makeBasis(X,Y,Z);h.fist.quaternion.setFromRotationMatrix(M);h.fist.position.copy(a);
    e.set(m*.34,-.50,.10);const w=X.clone().multiplyScalar(.045).add(a);if(h.arm){h.arm.set(camera,{hand:hand.set(w.x*wide,w.y*wide,w.z)});continue;}Z.copy(e).sub(w);const l=Z.length();h.sleeve.position.copy(w);h.sleeve.quaternion.setFromUnitVectors(up,Z.multiplyScalar(1/l));h.sleeve.scale.set(1,Math.max(.1,l),1);h.cuff.position.copy(w).addScaledVector(Z,.03);h.cuff.quaternion.copy(h.sleeve.quaternion);}}};
}

// ==================== one of them, each picture ====================
// S: harpoon.js's own (gun: the one you have your hands on, aim: where its bolt would go).
function harpoonLook(scene,level,b,S,layer){
  const R=harpoonRules,F=b.S.f,{BONE,N}=harpoonForm,{sin,cos,exp,min,max,hypot,PI,abs,tan}=Math,V3=THREE.Vector3,M4=THREE.Matrix4,form=harpoonForm(F,b.out),own=harpoonSkin.uniforms(),M=own.bones.value,hung=harpoonSkin.hang(scene,level,harpoonSkin.geometry(form),own);
  const base=new M4().makeBasis(new V3(...b.X),new V3(...b.Y),new V3(...b.Z)).setPosition(...b.at),A=new M4(),T=new M4(),x=new V3(),y=new V3(),z=new V3(),c=new V3(),turn=M[BONE.turn],tilt=M[BONE.tilt],NONE=new M4().makeScale(0,0,0),UP=new V3(0,1,0),inv=new M4(),ease=R.ease;
  // Between two places: a rope of one metre is stretched from a to e. A bolt whose tip is at p and points along d.
  const between=(m,a,e)=>{z.set(e[0]-a[0],e[1]-a[1],e[2]-a[2]);const l=z.length()||1e-6;y.copy(z).divideScalar(l);x.set(abs(y.y)>.9?1:0,abs(y.y)>.9?0:1,0).cross(y).normalize();c.crossVectors(y,x);m.makeBasis(x,c,z).setPosition(...a);},point=(m,p,d)=>{z.set(...d).normalize();x.crossVectors(abs(z.y)>.98?x.set(1,0,0):UP,z).normalize();y.crossVectors(z,x);m.makeBasis(x,y,z).setPosition(...p);};
  // ---------- each bolt with its rope, wheel and weight, as shown ----------
  const show=Array.from({length:F.n},(_,i)=>{const r=form.rack(i);return {p:[...r.tip],d:[...r.d],drop:.75,fall:0,face:F.side*PI/2,coil:1,was:'rack',from:null,whip:0,home:9,lay:null};});
  // Its own rope carries a bolt, it hangs on it by its ring, tip up: from one place (tip, way) to another; s: 0..1.
  const carry=(p0,d0,p2,d2,s)=>{const a=R.plus(p0,d0,-R.LONG),e=R.plus(p2,d2,-R.LONG),m=R.plus(R.lerp(a,e,.5),[0,.75,.25]),up=R.unit([d2[0]*.3,1,d2[2]*.3]),q=R.lerp(R.lerp(a,m,s),R.lerp(m,e,s),s),d=R.unit(R.lerp(R.lerp(d0,up,s),R.lerp(up,d2,s),s));return {p:R.plus(q,d,R.LONG),d};};
  // As a bolt is laid in you press the bar down: the barrel stands up, so that it slides in by its own weight (rad).
  const lift=g=>{const u=g.loads?g.loads.t/R.LOAD:-1;return u<0?0:max(0,min(.52,1.15-g.pitch))*ease(.16,.56,u)*(1-ease(.88,1,u));};let raised=0;
  function bolts(dt){
    const g=b.S;for(const [i,q] of g.bolts.entries()){
      const s=show[i],r=form.rack(i),H=F.hook(i),load=g.loads&&g.loads.i===i?g.loads.t/R.LOAD:-1;if(q.st!==s.was){s.from={p:[...s.p],d:[...s.d]};s.was=q.st;s.whip=q.st==='flies'?.34:s.whip;}
      if(q.st==='rack'){
        if(load>=0){// (Its rope lifts it over to the mouth, its tail goes in, it slides home.)
          if(!s.lay)s.lay={p:[...s.p],d:[...s.d]};const o={f:F,yaw:g.yaw,pitch:g.pitch+raised},m=R.muzzle(o),w=R.way(o.yaw,o.pitch),front=R.plus(m,w,R.LONG+.04),c1=ease(0,.68,load),e=max(0,(load-.74)/.26);const k=carry(s.lay.p,s.lay.d,front,w,c1);s.p=e>0?R.lerp(front,m,e*e):k.p;s.d=e>0?w:k.d;s.home=9;s.from=null;
        }else{s.lay=null;if(s.from){s.home=0;s.go=s.from;s.from=null;}s.home+=dt;const u=min(1,s.home/.9);if(u<1&&s.go){const k=carry(s.go.p,s.go.d,r.tip,r.d,ease(0,1,u));s.p=k.p;s.d=k.d;}else{s.p=[...r.tip];s.d=[...r.d];}}
      }else{s.lay=null;s.p=[...q.pos];s.d=[...q.d];if(q.st==='gun'&&raised>.001){const w=R.way(g.yaw,g.pitch+raised);s.p=R.plus(R.muzzle({f:F,yaw:g.yaw,pitch:g.pitch+raised}),w,0);s.d=w;}if(q.st==='holds'&&q.t<.8){const w=.05*exp(-q.t*7)*sin(q.t*70);s.d=R.unit([s.d[0]+w*s.d[1],s.d[1]-w,s.d[2]+w*.6]);s.p=R.plus(q.pos,q.d,0);}}
      point(M[BONE.bolt+i],s.p,s.d);
      // The rope: from its wheel to the ring of the bolt.
      const ring=R.plus(s.p,s.d,-R.RING),ra=own.ra.value[i],rb=own.rb.value[i],rw=own.rw.value[i],out=q.st!=='rack'||load>=0||s.home<.9;s.whip*=exp(-dt*(q.st==='flies'?1.2:9));s.coil+=((q.st==='rack'||q.st==='gun'?1:0)-s.coil)*(1-exp(-dt*(q.st==='flies'?6:3)));
      const to=q.st==='holds'?q.rope.B:out?ring:null;if(to){const a=Math.atan2(to[0]-H[0],to[2]-H[2]),e=Math.atan2(sin(a-s.face),cos(a-s.face));s.face+=e*(1-exp(-dt*(q.st==='flies'?20:8)));}
      M[BONE.block+i].makeRotationY(s.face).setPosition(...H);
      if(q.st==='holds'){const o=q.rope;ra.set(...o.A,max(.004,min(.996,o.c0)));rb.set(...o.B,o.k);rw.set(...o.w,o.dip>.002?1+o.dip:max(0,s.whip-.02));/* (over 1: so far it gives under the iron: rope-ride.js, dip) */}
      else if(out){const l=R.far(H,ring),sag=q.st==='flies'?.03*l+.25:q.st==='back'?.05*l:q.st==='falls'?.10*l:q.st==='rack'&&load<0?.06*l:.42*(load>=0?.12+.88*ease(.66,1,load):1);ra.set(...H,.5);rb.set(...ring,0);rw.set(0,-sag,0,q.st==='flies'?s.whip:0);}else rw.w=-1;
      // Its weight: it hangs high while the rope is slack, and drops as it is pulled tight; whoever hangs on the rope lifts it.
      const r1=q.st==='holds'&&!(q.twang>0)?q.rope:null,low=F.DECK?2.35:1.25,want=r1?low-(r1.k>.02?min(.7,.10+.30*abs(r1.w[1])/max(.5,r1.D*.08)):0):.75;s.fall+=((want-s.drop)*70-s.fall*7)*dt;s.drop=max(.3,min(3,s.drop+s.fall*dt));
      const X=F.hang(i);X[2]+=.066;X[1]-=.01;const Y=[X[0],X[1]-s.drop-(F.n>3&&i%2?.62:0),X[2]];between(M[BONE.tail+i],X,Y);M[BONE.weight+i].makeRotationY(i*1.3).setPosition(...Y);
      if(s.coil>.03)M[BONE.coil+i].makeRotationY(F.side>0?0:PI).multiply(T.makeScale(1,.3+.7*s.coil,1)).setPosition(H[0]-.02*F.side,F.ARM[1]-.10,H[2]-.17);else M[BONE.coil+i].copy(NONE);
      if(s.coil<.97&&s.coil>.03)M[BONE.coil+i].multiply(T.makeScale(s.coil,s.coil,s.coil));
    }
  }
  // ---------- where it would go ----------
  // As the rope stick's: a green ring: it holds; a red cross: it does not. (It lies where the bolt would strike; no line through the air.)
  const mark=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({uniforms:{kind:{value:0},k:{value:0}},transparent:true,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float kind,k;varying vec2 u;void main(){vec2 a=abs(u);float m=max(a.x,a.y),r=length(u),on,e;vec3 c;if(kind<.5){c=vec3(.42,1.,.58);on=max(step(r,.17),step(.58,r)*step(r,.76)*step(.16,min(a.x,a.y)));e=max(step(r,.32),step(.46,r)*step(r,.90)*step(.05,min(a.x,a.y)));}else{c=vec3(1.,.30,.18);float x=abs(a.x-a.y);on=step(x,.17)*step(m,.66);e=step(x,.36)*step(m,.82);}
      if(on>.5)gl_FragColor=vec4(c,.95*k);else if(e>.5)gl_FragColor=vec4(.03,.03,.03,.75*k);else discard;}`}));mark.frustumCulled=false;mark.visible=false;mark.renderOrder=9;scene.add(mark);let lit=0;
  // ---------- fire and smoke ----------
  const PUFFS=18,sg=new THREE.InstancedBufferGeometry(),quad=new THREE.PlaneGeometry(2,2),dice=new Float32Array(PUFFS*4);for(let i=0;i<PUFFS;i++){const h=(a,n)=>harpoonForm.hash(a,n,17);dice.set([h(i,1),h(i,2)*2-1,h(i,3)*2-1,h(i,4)],i*4);}sg.index=quad.index;sg.setAttribute('position',quad.attributes.position);sg.setAttribute('dice',new THREE.InstancedBufferAttribute(dice,4));sg.instanceCount=PUFFS;
  const smoke=new THREE.Mesh(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:9},dir:{value:new V3(0,0,1)},wind:{value:new V3()},night:{value:0}},vertexShader:`attribute vec4 dice;uniform float t;uniform vec3 dir,wind;varying vec2 u;varying float a,s,h;void main(){u=position.xy;s=dice.w*40.;float f=.25+.75*dice.x,g=1.-exp(-t*(3.+3.*dice.w));vec3 side=normalize(cross(dir,vec3(0.,1.,.01))),up=cross(side,dir);vec3 p=dir*(.15+2.3*f*g)+(side*dice.y+up*dice.z)*(.10+.42*g)*(.4+.6*f)+vec3(0.,.22*t*t*.3+.15*t,0.)+wind*t;
      float r=(.10+.62*g*(.5+.5*f)+.22*t)*(1.-.25*dice.w);a=(1.-smoothstep(.15+dice.x*.5,.75+dice.x*.8,t))*smoothstep(0.,.02,t);h=dice.z*.5+.5;vec4 v=modelViewMatrix*vec4(p,1.);v.xy+=position.xy*r;gl_Position=projectionMatrix*v;a*=smoothstep(.25,1.1,-v.z);}`,
    fragmentShader:`uniform float t,night;varying vec2 u;varying float a,s,h;float H(vec2 p){return fract(sin(dot(floor(p),vec2(12.98,78.23))+s)*43758.5);}float n2(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(p),H(p+vec2(1.,0.)),f.x),mix(H(p+vec2(0.,1.)),H(p+1.),f.x),f.y);}void main(){float r=length(u),n=n2(u*2.1+s)*.6+n2(u*4.7+s*2.)*.4,k=(1.-smoothstep(.25,1.,r+(.5-n)*.8))*a*.44;if(k<.01)discard;vec3 c=mix(vec3(.30,.27,.28),vec3(.92,.76,.60),clamp(.35+.45*u.y+.4*(n-.4)+.25*h,0.,1.))*mix(1.,.22,night);c+=vec3(1.5,.62,.16)*exp(-t*22.);gl_FragColor=vec4(c,k);}`}));
  smoke.frustumCulled=false;smoke.visible=false;smoke.renderOrder=8;scene.add(smoke);
  const flash=new THREE.Mesh(quad,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=position.xy;vec4 e=modelViewMatrix*vec4(0.,0.,0.,1.);e.xy+=position.xy*.85;gl_Position=projectionMatrix*e;}',fragmentShader:'uniform float k;varying vec2 u;void main(){float r=length(u),a=atan(u.y,u.x),s=.55+.45*pow(abs(sin(a*3.5+1.)),3.);float f=exp(-r*r*9.)*1.6+exp(-r*r*2.6/s)*.5;gl_FragColor=vec4(vec3(1.,.66,.28)*f*k*(1.-smoothstep(.8,1.,r)),1.);}'}));
  flash.frustumCulled=false;flash.visible=false;flash.renderOrder=9;scene.add(flash);let blast=null;
  // ---------- a picture ----------
  const gloves=layer?harpoonHands(layer):null,grips=[new V3(),new V3()],bar=new V3(),B=new M4();
  function view(camera,dt,part,on){
    if(level.world&&(!part||!part.e||!on)){hung.put(null);mark.visible=smoke.visible=flash.visible=false;if(gloves)gloves.pose(0);return;}
    A.copy(base);if(part)A.premultiply(part.back);own.clock.value+=dt;const g=b.S,mine=S.gun===b,k=g.kick;
    turn.makeRotationY(g.yaw).setPosition(0,0,F.PIVOT[2]);raised=lift(g);const d=R.way(g.yaw,g.pitch+raised+.055*k);z.set(...d);x.crossVectors(UP,z).normalize();y.crossVectors(z,x);tilt.makeBasis(x,y,z).setPosition(F.PIVOT[0]-d[0]*.11*k,F.PIVOT[1]-d[1]*.11*k,F.PIVOT[2]-d[2]*.11*k);
    bolts(dt);hung.put(A);B.multiplyMatrices(A,tilt);
    // Where it would go.
    const a=mine&&S.aim&&g.cool<=0?S.aim:null;lit+=((a?1:0)-lit)*(1-exp(-dt*12));mark.visible=!!a&&lit>.03;if(mark.visible){const q=b.world(a.to),P=z.set(...q);if(part)P.applyMatrix4(part.back);mark.position.copy(P);const far=P.distanceTo(camera.position);mark.scale.setScalar(max(.16,far*.040));mark.quaternion.copy(camera.quaternion);mark.material.uniforms.kind.value=a.kind==='holds'||a.kind==='foe'?0:1;mark.material.uniforms.k.value=lit;mark.updateMatrixWorld();}
    // Fire, smoke.
    if(blast){blast.t+=dt;smoke.visible=blast.t<1.6;flash.visible=blast.t<.075;if(!smoke.visible)blast=null;else{const P=x.set(...blast.at).applyMatrix4(A);smoke.position.copy(P);smoke.updateMatrixWorld();const u=smoke.material.uniforms;u.t.value=blast.t;u.dir.value.set(...blast.d).transformDirection(A);const w=level.outside&&level.outside.U&&level.outside.U.flow;if(w)u.wind.value.copy(w.value).multiplyScalar(.03);if(u.wind.value.length()<.2)u.wind.value.set(.55,.1,.35);if(flash.visible){flash.position.copy(P);flash.updateMatrixWorld();flash.material.uniforms.k.value=2.4*(1-blast.t/.075);}}}
    // Your hands on the bar.
    if(gloves&&camera){const u=mine?S.on:0;if(u>.02){camera.updateMatrixWorld();inv.copy(camera.matrixWorld).invert();const wide=tan(camera.fov*PI/360)/tan(27.5*PI/180);for(const i of [0,1])grips[i].set((i?-1:1)*.265,.145,-.84).applyMatrix4(B).applyMatrix4(inv);bar.set(-1,0,0).transformDirection(B).transformDirection(inv);gloves.pose(u,grips,bar,wide,camera);}else gloves.pose(0);}
  }
  function tell(v){if(v.type==='shot')blast={t:0,at:R.plus(F.PIVOT,v.dir,.85),d:v.dir};}
  return {view,tell,mesh:hung.mesh,own,show,mark,smoke,triangles:form.I.length/3,corners:form.P.length/3};
}
if(typeof module!=='undefined')module.exports={harpoonForm};
