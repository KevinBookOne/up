'use strict';
// HOW THE SIEGE BOW LOOKS (foe-bow.js; browser only but for bowForm): old grey timber, beaten iron, green bronze, the enemy's red paint. One mesh for all of it, its arrows too, drawn at once; every part of it has a place of its own (bones).
// bowForm(out): its triangles, told in metres; out(x, y): how far his rock stands out there (its hooks, the rock driven up round its beams). bowLook(scene, level, b): one of them in a level: lit as his rock is on the walking giant (world.shader), as his parts are in its room (kit-sky.js).
const bowForm=(()=>{
  const {sin,cos,abs,max,min,floor,round,hypot,PI,ceil,sqrt,pow}=Math,TAU=PI*2,B=bowRules.BIG,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=bowRules.cross,unit=bowRules.unit,mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mix=(a,b,k)=>a+(b-a)*k;
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // What a point is made of; which bone it goes with.
  const S={IRON:0,DARK:1,SLATE:2,BRONZE:3,WOOD:12,ROPE:13,CLOTH:19,ROCK:20,PAINT:21},BONE={fixed:0,turn:1,tilt:2,slide:3,arms:4,left:5,right:6,wheel:7,weight:8,rope:9,string:10,string2:11,line:12,dart:13,shot:14,stuck:15,gone:19,flag:20,stub:21,N:22};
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
  const chain=(b,l,s,r,stuff,t)=>{const P=[];for(let i=1;i<l.length;i++){const d=sub(l[i],l[i-1]);P.push([l[i-1],unit(d),hypot(...d)]);}const all=P.reduce((q,p)=>q+p[2],0),n=max(1,round(all/(s*1.45)));for(let i=0;i<n;i++){let z=(i+.5)/n*all,j=0;while(j<P.length-1&&z>P[j][2]){z-=P[j][2];j++;}const [a,d]=P[j],c=add(a,d,z),x=unit(cross(d,abs(d[1])>.9?X:Y)),y=cross(d,x);loop(b,c,d,i%2?x:y,s*.95,s*.55,r,stuff,t,10,5);}};
  // Turned round an axis: at p, its z along d: prof: [[r, z, hard?] ..].
  function turned(b,p,d,prof,n,stuff,t,{wob=0,seed=1,spin=0}={}){const x=unit(cross(abs(d[1])>.9?X:Y,d)),y=cross(d,x),w=q=>add(add(add(p,x,q[0]),y,q[1]),d,q[2]),wn=q=>add(add(mul(x,q[0]),y,q[1]),d,q[2]);let run=0;for(let i=0;i<prof.length-1;i++){const [r0,z0]=prof[i],[r1,z1]=prof[i+1],l=hypot(r1-r0,z1-z0)||1e-6,nn=j=>{const [a,b1]=prof[j],[c,e]=prof[j+1],q=hypot(c-a,e-b1)||1e-6;return [(e-b1)/q,-(c-a)/q];},N=nn(i),A=i>0&&!prof[i][2]?nn(i-1):N,C=i<prof.length-2&&!prof[i+1][2]?nn(i+1):N,e0=prof[i][2]?.02:.3,e1=prof[i+1][2]?.02:.3;let last=null;
      for(let k=0;k<=n;k++){const a=k/n*TAU+spin,cx=cos(a),sy=sin(a),w0=1+wob*(noise(cx*2+5,sy*2+z0*1.3,seed)-.5),w1=1+wob*(noise(cx*2+5,sy*2+z1*1.3,seed)-.5),q=[[r0*w0,z0,A,run,e0],[r1*w1,z1,C,run+l,e1]].map(([r,z,h,s,e])=>{const nr=h[0]+N[0],nz=h[1]+N[1],g=hypot(nr,nz)||1;return v(b,w([cx*r,sy*r,z]),wn([cx*nr/g,sy*nr/g,nz/g]),[a*max(r0,r1,.2),s,e,stuff],t);});if(last){f(b,last[0],q[0],last[1]);f(b,last[1],q[0],q[1]);}last=q;}run+=l;}}
  const cloth=(b,at,nx,ny,stuff,t)=>{const G=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)G.push(at(i/nx,j/ny));const p=(i,j)=>G[max(0,min(ny,j))*(nx+1)+max(0,min(nx,i))],w=hypot(...sub(G[0],G[nx]));for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const s=i/nx,q=j/ny;b.more=s;I.push(v(b,p(i,j),unit(cross(sub(p(i,j+1),p(i,j-1)),sub(p(i+1,j),p(i-1,j)))),[s*w,q*2,min(s+.12,1-s,1-q)*1.3,stuff],t));}b.more=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;f(b,I[a],I[a+1],I[a+nx+1]);f(b,I[a+1],I[a+nx+2],I[a+nx+1]);}};
  // A curved plate of iron: at(s, t) -> [place, x, y, e: how far from its edge]; its front looks the way (down x right).
  function plate(b,at,nx,ny,thick,stuff,t){
    const G=[],m=nx+1;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)G.push(at(i/nx,j/ny));const p=(i,j)=>G[max(0,min(ny,j))*m+max(0,min(nx,i))][0],nor=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)nor.push(unit(cross(sub(p(i,j+1),p(i,j-1)),sub(p(i+1,j),p(i-1,j)))));
    const A=[],C=[];G.forEach((g,k)=>{const n=nor[k];A.push(v(b,g[0],n,[g[1],g[2],g[3],stuff],t));C.push(v(b,add(g[0],n,-thick),mul(n,-1),[g[1],g[2],g[3]+.3,stuff],[t[0],t[1]*.6,min(1,t[2]+.25),0]));});for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*m+i,c=a+1,d=a+m,e=d+1;f(b,A[a],A[c],A[e]);f(b,A[a],A[e],A[d]);f(b,C[a],C[e],C[c]);f(b,C[a],C[d],C[e]);}
    const ring=[];for(let i=0;i<nx;i++)ring.push(i);for(let j=0;j<ny;j++)ring.push(j*m+nx);for(let i=nx;i>0;i--)ring.push(ny*m+i);for(let j=ny;j>0;j--)ring.push(j*m);for(let k=0;k<ring.length;k++){const a=ring[k],c=ring[(k+1)%ring.length],o=unit(cross(nor[a],sub(G[c][0],G[a][0]))),w=[a,c].map(g=>[v(b,G[g][0],o,[G[g][1],G[g][2],.02,stuff],t),v(b,add(G[g][0],nor[g],-thick),o,[G[g][1],G[g][2],.12,stuff],t)]);f(b,w[0][0],w[0][1],w[1][0]);f(b,w[1][0],w[0][1],w[1][1]);}
  }
  const wood=(id,m=.35)=>[id,.9,.35,m],iron=(id,r=.45)=>[id,.95,r,.2],bronze=[.4,.8,.3,.1];
  // ---------- an arrow: hewn square, an iron head with four edges, red boards for feathers ----------
  // (Its tip at z 2.6; tell.w of the head: 1: there it shines.)
  function dart(b){
    beam(b,[0,0,-1.7],[0,0,1.42],.25,.25,Y,S.WOOD,wood(.9,0));for(const [z,w] of [[-.62,.12],[.62,.10],[1.42,.22]])box(b,[0,0,z],X,Y,Z,.285,.285,w,S.IRON,iron(.5));
    for(let i=0;i<4;i++){const a=i*PI/2+PI/4,d=[cos(a),sin(a),0],n=[-sin(a),cos(a),0],o=[[.05,2.55],[.30,1.86],[.10,1.58]].map(([r,z])=>[add(add([0,0,z],d,r),n,.012),add(add([0,0,z],d,r),n,-.012)]),q=(p,m,e)=>v(b,p,m,[p[0]+p[1],p[2],e,S.IRON],[.9,1,.12,1]);for(const [k,m] of [[0,n],[1,mul(n,-1)]]){const l=[q([0,0,2.6],m,0),q(o[1][k],m,0),q(o[2][k],m,.05),q([0,0,1.6],m,.3)];f(b,l[0],l[1],l[3]);f(b,l[1],l[2],l[3]);}
      const g=[[.12,-.72],[.42,-1.10],[.42,-1.60],[.12,-1.55]].map(([r,z])=>add([0,0,z],d,r));for(const m of [n,mul(n,-1)]){const l=g.map(p=>v(b,add(p,m,.014),m,[p[0]*3+p[1]*3,p[2],.3,S.PAINT],[.4,1,.1,0]));f(b,l[0],l[1],l[2]);f(b,l[0],l[2],l[3]);}}
  }
  // ---------- all of it ----------
  return Object.assign(out=>{
    const b=bag(),R=bowRules,F=(x,y)=>out(x*B,y*B)/B,on=(bone,g)=>{b.bone=bone;g();b.bone=0;};
    // What sticks in him: two beams and their stays, iron shoes and nails on them; the posts of the tower that was; its deck; chains and hooks.
    for(const s of [-1,1]){beam(b,[s*1.25,.35,-2.4],[s*1.0,-.05,4.55+s*.2],.42,.46,Y,S.WOOD,wood(.2+s*.13),{torn:.7,seed:3+s});beam(b,[s*1.35,-3.5,-1.6],[s*1.05,-.40,3.0],.32,.34,Z,S.WOOD,wood(.5+s*.1),{seed:5});
      for(const z of [.9,2.6]){beam(b,[s*1.2,.31-(z-.9)*.06,z],[s*1.2,.34-(z-.9)*.06,z+.34],.56,.10,Y,S.IRON,iron(.4));dome(b,[s*1.36,.38-(z-.9)*.06,z+.17],Y,.06,.06,S.DARK,iron(.3));}
      beam(b,[s*1.35,-.2,-.22],[s*1.55-.1,s<0?1.3:3.4,-.20],.34,.34,Z,S.WOOD,wood(.7+s*.1),{torn:1.1,seed:9+s});loop(b,[s*1.37,.9,-.21],X,Z,.24,.24,.035,S.DARK,iron(.5),12,5);loop(b,[s*1.38,1.0,-.21],X,Z,.24,.24,.035,S.DARK,iron(.5),12,5);}
    beam(b,[-1.45,-1.59,1.22],[1.40,-1.55,1.22],.26,.22,Y,S.WOOD,wood(.35),{torn:.3,seed:4});beam(b,[-1.35,-2.33,.13],[1.22,-.82,2.36],.22,.16,Z,S.WOOD,wood(.8),{seed:6});
    for(let i=-4;i<9;i++){const z=.75+i*.285,l=i<0?.15:hash(i,3,1),r=i<0?.1:hash(i,3,2),y=.36-z*.09;beam(b,[-1.78-l*.35,y+(hash(i,1,4)-.5)*.02,z],[1.78+r*.35,y+(hash(i,1,5)-.5)*.03,z+(hash(i,2,5)-.5)*.05],.265,.085,Y,S.WOOD,wood(hash(i,7,7),.5),{torn:.35,seed:20+i});for(const s of [-1,1])dome(b,[s*(1.16+.05*hash(i,s,2)),y+.045,z],Y,.035,.03,S.DARK,iron(.4,.7),6);}
    for(const [x,y,z,u,w0] of [[-1.5,.45,1.6,-2.6,4.4],[1.35,.3,3.3,2.7,4.9]]){const w=F(u,w0);chain(b,[[x,y,z],[mix(x,u,.5),mix(y,w0,.5)-.35,mix(z,w,.5)],[u,w0,w+.15]],.20,.050,S.DARK,iron(.5,.6));const h=[];for(let i=0;i<=10;i++){const a=-.6+i/10*3.6;h.push([u+sin(a)*.05,w0+.45-cos(a)*.42,w+.18+sin(a)*.42]);}rod(b,h,k=>.10*(1-.6*k)+.02,7,S.IRON,iron(.5,.6));loop(b,[x,y,z],X,Y,.18,.18,.05,S.DARK,iron(.4),10,5);}
    // His rock, driven up round the beams.
    for(const [bx,by] of [[-1.25,.3],[1.25,.3],[-1.35,-3.1],[1.35,-3.1]])for(let i=0;i<6;i++){const a=i/6*TAU+bx,q=.36+.22*hash(i,bx*9,5),x=bx+cos(a)*q,y=by+sin(a)*q,w=F(x,y),n=unit([cos(a)*.75,sin(a)*.75,.75]),x1=unit(cross([.3,1,.1],n));box(b,[x,y,w-.04],x1,unit(cross(n,x1)),n,.34+.35*hash(i,by*3,1),.26+.3*hash(i,6,2),.40+.3*hash(i,bx*5,3),S.ROCK,[hash(i,6,4),.8,.2,0],{chip:.22,bev:.05,seed:i+floor(by*3)+40});}
    // A rag in the enemy's red.
    const mast=[-1.72,3.35,.35];rod(b,[[-1.5,1.2,.25],[-1.6,2.4,.3],mast,[-1.8,4.5,.4]],.055,6,S.DARK,iron(.4,.6));on(BONE.flag,()=>cloth(b,(s,q)=>[mast[0]-.05-s*1.95,mast[1]+1.05-q*(.95-.35*s)-s*s*.75,mast[2]+.05],12,5,S.CLOTH,[.3,1,0,0]));
    // The ring, the fork that turns on it.
    turned(b,[0,.22,4.15],Y,[[0,-.05,1],[.78,-.05,1],[.78,.12,1],[.60,.16,1],[.60,.30,1],[0,.30,1]],26,S.BRONZE,bronze);
    on(BONE.turn,()=>{for(const s of [-1,1])beam(b,[s*.36,.25,0],[s*.36,1.55,.05],.12,.42,Z,S.IRON,iron(.5));for(let i=0;i<8;i++)dome(b,[cos(i*PI/4)*.5,.30,sin(i*PI/4)*.5],Y,.05,.05,S.DARK,iron(.4),6);});
    // The bow: its stock, bands, rails, axle, the head, the rack it is drawn back on.
    on(BONE.tilt,()=>{beam(b,[0,0,-2.55],[0,0,R.HEAD],.40,.46,Y,S.WOOD,wood(.62,.2));for(const z of [-2.35,-1.2,0,1.1])box(b,[0,0,z],X,Y,Z,.47,.53,.18,S.IRON,iron(.4+z*.1),{chip:.05});for(const s of [-1,1])beam(b,[s*.17,.27,-1.95],[s*.17,.27,R.HEAD+.25],.07,.12,Y,S.BRONZE,[.5,.9,.3,0]);turned(b,[-.62,0,0],X,[[0,0,1],[.10,0,1],[.10,1.24,1],[0,1.24,1]],9,S.DARK,iron(.3));
      box(b,[0,-.04,R.HEAD],X,Y,Z,.86,.50,.50,S.IRON,iron(.55),{chip:.08});for(const s of [-1,1]){box(b,[s*.55,.02,R.HEAD],X,Y,Z,.42,.46,.42,S.DARK,iron(.4));for(const y of [-.12,.14])dome(b,[s*.55,y,R.HEAD+.21],Z,.055,.05,S.BRONZE,bronze,6);}for(const s of [-1,1])for(let i=0;i<17;i++)box(b,[s*.235,.02,-2.3+i*.16],X,Y,Z,.08,.12,.07,S.DARK,iron(.5));});
    // Its two shields, each on a hinge beside the head: shut they lie back along the stock; open they stand beside the arrow, and the ring painted over both is whole. (tell.w 1: painted with it; q.xy: aside and up from the arrow.)
    for(const s of [-1,1])on(s<0?BONE.left:BONE.right,()=>{for(let i=0;i<4;i++){const x=s*(.17+i*.31),t=[hash(i,s,5),.95,.3,1],y0=-.96-.12*hash(i,s,3)+.16*(i===3),y1=1.02+.14*hash(i,s,4)-.20*(i===3);const k=b.P.length/3;beam(b,[x,y0,0],[x,y1,0],.30,.07,Z,S.PAINT,t,{torn:.12,seed:i+7*s+20});for(let j=k;j<b.P.length/3;j++){b.Q[j*4]=b.P[j*3]+s*.62;b.Q[j*4+1]=b.P[j*3+1];}}
      for(const y of [-.52,.56])for(const z of [-.05,.05])beam(b,[s*.02,y,z],[s*1.26,y,z],.03,.11,Y,S.DARK,iron(.4));for(const y of [-.52,.56])for(const x of [.2,.62,1.05])dome(b,[s*x,y,.065],Z,.03,.025,S.IRON,iron(.5,.3),6);rod(b,[[0,-.6,0],[0,.6,0]],.06,7,S.DARK,iron(.4));});
    // Its arms: told along their own line (arms: more: side and place: which piece it goes with): they bend as far as it is drawn.
    const N=R.N;for(const s of [-1,1]){b.bone=BONE.arms;const fat=q=>[.40-.20*q,.26-.13*q];let last=null;for(let i=0;i<=N;i++){const q=i/N,[h,w]=fat(q),C=[[-1,-1],[1,-1],[1,1],[-1,1]],row=[],run=q*R.LONG;b.more=s*(i+1);for(let e=0;e<4;e++){const [a,c]=C[e],[a2,c2]=C[(e+1)%4],nn=e===0?[0,-1,0]:e===2?Y:e===1?X:[-1,0,0];for(const [g,k] of [[a,c],[a2,c2]])row.push(v(b,[g*w/2,k*h/2,0],nn,[(e%2?k:g)*.2,run,.12,e%2?S.WOOD:S.IRON],e%2?wood(.3+.1*s,.1):iron(.4,.5)));}if(last)for(let e=0;e<8;e+=2){f(b,last[e],last[e+1],row[e]);f(b,row[e],last[e+1],row[e+1]);}last=row;}
      for(const q of [3,6,9,12]){const [h,w]=fat(q/N);b.more=s*(q+1);box(b,[0,0,0],X,Y,Z,w+.06,h+.06,.13,S.DARK,iron(.5,.5));}b.more=s*(N+1);box(b,[0,0,0],X,Y,Z,.22,.30,.24,S.BRONZE,[.4,.9,.2,0],{seed:2});b.more=0;b.bone=0;}
    // The slide that holds the string; ropes: each told from 0 to 1 along z, one metre thick across: stretched between two places.
    on(BONE.slide,()=>{box(b,[0,.20,-.12],X,Y,Z,.30,.22,.46,S.BRONZE,[.6,.9,.3,0]);for(const s of [-1,1])box(b,[s*.10,.36,-.02],X,Y,Z,.07,.20,.14,S.DARK,iron(.4));});
    const cord=(bone,r,n,long,rows=1)=>/* (rows: torn, it bends) */on(bone,()=>{const k=b.P.length/3;rod(b,Array.from({length:rows+1},(_,i)=>[0,0,i/rows]),r,n,S.ROPE,[.4,1,0,0],{caps:false});for(let j=k;j<b.P.length/3;j++)b.Q[j*4+1]*=long;});cord(BONE.string,.048,6,3,12);cord(BONE.string2,.048,6,3,12);cord(BONE.line,.035,6,3,8);cord(BONE.stub,.085,8,.35);cord(BONE.rope,.085,8,3,40);
    // Where it can be cut, to be seen from below: a red rag is tied round it, over it the rope is half worn through, its threads stand off. (x, y: metres; z: parts of its length, down.)
    on(BONE.rope,()=>{const L=1,z0=.186;for(const z of [.176,.196])loop(b,[0,0,z*L],X,Y,.115,.115,.035,S.PAINT,[.5,1,0,0],10,5);
      for(const [a,w,h] of [[.3,.22,1.05],[2.5,.19,.80],[4.3,.16,.60]]){const d=[cos(a),sin(a),0],e=[-sin(a),cos(a),0];cloth(b,(s,q)=>add(add(add([0,0,z0+q*h*.18],d,.10+q*.16+.05*sin(q*5)),e,(s-.5)*w*(1+q*.5)),d,.03*sin(s*7+q*4)),3,5,S.CLOTH,[.6,1,0,0]);}
      for(let i=0;i<9;i++){const a=i*2.4,c=.05+.05*hash(i,3,8),d=[cos(a),sin(a),0],k=i%2?1:-1,z=.100*L+k*.004;rod(b,[add([0,0,z],d,.07),add([0,0,z+k*.022],d,.10+c*.6),add([0,0,z+k*.040],d,.15+c)],q=>.0065*(1-.5*q),4,S.ROPE,[.4,1,0,0]);}});
    // (What is left of it at the top: torn threads.)
    on(BONE.stub,()=>{for(let i=0;i<9;i++){const a=i*2.4,c=hash(i,5,8),d=[cos(a),sin(a),0];rod(b,[add([0,0,.97],d,.045),add([0,0,1.10+.06*c],d,.06+.03*c),add([0,0,1.22+.22*c],d,.07+.09*c)],q=>.016*(1-.6*q),4,S.ROPE,[.4,1,0,0]);}});
    on(BONE.dart,()=>dart(b));on(BONE.shot,()=>dart(b));for(let i=0;i<R.STAY;i++)on(BONE.stuck+i,()=>dart(b));on(BONE.gone,()=>dart(b));
    // The wheel (about its own middle), and what carries it.
    on(BONE.wheel,()=>{turned(b,[0,0,0],X,[[.66,-.07,1],[.80,-.07,1],[.80,.07,1],[.66,.07,1],[.66,-.07,1]],24,S.IRON,iron(.4));turned(b,[0,0,0],X,[[0,-.16,1],[.18,-.16,1],[.18,.16,1],[0,.16,1]],12,S.BRONZE,bronze);for(let i=0;i<5;i++){const a=i/5*TAU;beam(b,[0,cos(a)*.12,sin(a)*.12],[0,cos(a)*.70,sin(a)*.70],.09,.12,X,S.IRON,iron(.5));}for(let i=0;i<20;i++){const a=i/20*TAU;box(b,[0,cos(a)*.85,sin(a)*.85],X,[0,cos(a),sin(a)],[0,-sin(a),cos(a)],.13,.15,.13,S.IRON,iron(.5),{seed:i});}});
    beam(b,[1.0,.75,1.15],[2.35,.75,1.15],.16,.16,Y,S.DARK,iron(.4));for(const x of [1.55,2.3])beam(b,[x,.12,1.15],[x,.95,1.15],.14,.24,Z,S.WOOD,wood(.4));beam(b,[1.2,.10,1.15],[2.6,.10,1.15],.26,.2,Y,S.WOOD,wood(.45));
    // The arm the weight's rope runs over; the weight, from where its rope is tied to it down.
    const H=R.HANG.map(q=>q/B);beam(b,[1.5,.42,H[2]],[H[0]+.12,H[1]+.05,H[2]],.14,.16,Y,S.WOOD,wood(.55),{torn:.05});turned(b,[H[0]-.02,H[1],H[2]-.11],Z,[[0,0,1],[.15,0,1],[.10,.06],[.10,.16],[.15,.22,1],[0,.22,1]],12,S.BRONZE,bronze);
    on(BONE.weight,()=>{turned(b,[0,-.34,0],[0,1,0],[[0,-1.45,1],[.10,-1.42],[.42,-1.22],[.62,-.86],[.60,-.52],[.40,-.18],[.20,-.02],[.17,.10,1],[0,.10,1]],18,S.SLATE,[.45,.95,.6,.5],{wob:.10,seed:4});for(const z of [-1.0,-.45])turned(b,[0,-.34,0],Y,[[0,z-.06,1],[.635,z-.06,1],[.635,z+.06,1],[0,z+.06,1]],18,S.IRON,iron(.5,.7));for(let i=0;i<4;i++){const a=i*PI/2+.4;rod(b,[[.06,-1.47],[.44,-1.24],[.645,-.86],[.63,-.52],[.42,-.17],[.19,.02]].map(([r,z])=>[cos(a)*r,z-.34,sin(a)*r]),.045,5,S.IRON,iron(.5,.7));}loop(b,[0,-.12,0],X,Y,.13,.16,.045,S.IRON,iron(.4),12,5);});
    for(let i=0;i<b.P.length;i++)b.P[i]*=B;for(let i=0;i<b.K.length/2;i++){const k=b.K[i*2];if(k>=9&&k<=12||k===BONE.stub)b.P[i*3+2]/=B;}/* (a rope's length is what it is stretched to) */
    return b;
  },{S,BONE,bag,rod,beam,box,dome,loop,chain,turned,cloth,plate,wood,iron,hash});
})();

// ==================== its surface ====================
// From the pictures' kit (vet/enemies/make/kit.js), what it needs of it; the end (how light falls on it) is the level's.
const bowSkin=(()=>{
  const BONES=bowForm.BONE.N,ARM=bowRules.N+1;
  // Where a point is: skin(): P, N in its own metres.
  const PLACE=`attribute vec4 q,tell;attribute vec2 bone;uniform mat4 bones[${BONES}];uniform vec4 arms[${ARM}];uniform float clock,fray;uniform vec3 slack;varying vec4 vQ,vT;varying vec3 vP;varying float vB;
    void skin(out vec3 P,out vec3 N){int k=int(bone.x+.5);vec3 p=position,n=normal;vQ=q;vT=tell;vP=position;vB=bone.x;
      if(k==4){float s=sign(bone.y);int i=int(abs(bone.y)-.5);vec4 a=arms[i];vec3 d=vec3(s*a.z,0.,a.w),x=vec3(d.z,0.,-d.x),c=vec3(s*a.x,${(.02*bowRules.BIG).toFixed(3)}+${(.05*bowRules.BIG).toFixed(3)}*sin(float(i)/${(ARM-1).toFixed(1)}*3.1416),a.y);p=c+x*p.x+vec3(0.,p.y,0.)+d*p.z;n=x*n.x+vec3(0.,n.y,0.)+d*n.z;k=2;vP+=vec3(0.,0.,float(i)*.33);}
      if(k==9){if(vQ.w<13.5)p.xy*=1.-(.30+.50*fray)*exp(-pow((p.z-.105)*30.,2.))*step(length(p.xy),.15);if(fray>.99&&p.z<.105){p.xy*=.25+.75*p.z/.105;p.z=.105-(.105-p.z)*.12;}p.x+=slack.y*sin(p.z*3.1416);}
      if(k>=10&&k<=12)p.x+=(k==12?slack.z:slack.x)*(sin(p.z*3.1416)+.35*sin(p.z*6.2832))*(.4+p.z);
      if(k==20){float s=bone.y,a=clock*1.26,f=s*2.1;p.y+=s*.16*sin(3.*a-f*2.4);p.z+=s*(.48*sin(2.*a-f*2.1+q.y*.5)+.19*sin(5.*a-f*4.));n=normalize(n+vec3(.5*cos(2.*a-f*2.1)*s,0.,0.));k=0;}
      mat4 m=bones[k];P=(m*vec4(p,1.)).xyz;N=mat3(m)*n;}`;
  const HEAD=`uniform float heat;uniform sampler2D colorMap,rockNormal;uniform float dotAt;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;varying float vB;
    vec4 G(vec3 p,float s,float w){return textureLod(grainMap,p/(s*16.),max(0.,log2(w*4./s)));}
    vec3 gx,gy;vec4 scan(vec3 q,vec3 w,float s){vec3 X=gx*s,Y=gy*s;q*=s;vec4 r=vec4(0.);
      if(w.x>.02){vec2 n=textureGrad(rockNormal,q.zy,X.zy,Y.zy).xy-.5;r+=vec4(0.,n.y,n.x,dot(textureGrad(colorMap,q.zy,X.zy,Y.zy).rgb,vec3(.4)))*w.x;}
      if(w.y>.02){vec2 n=textureGrad(rockNormal,q.xz,X.xz,Y.xz).xy-.5;r+=vec4(n.x,0.,n.y,dot(textureGrad(colorMap,q.xz,X.xz,Y.xz).rgb,vec3(.4)))*w.y;}
      if(w.z>.02){vec2 n=textureGrad(rockNormal,q.xy,X.xy,Y.xy).xy-.5;r+=vec4(n.x,n.y,0.,dot(textureGrad(colorMap,q.xy,X.xy,Y.xy).rgb,vec3(.4)))*w.z;}return r;}`;
  const BODY=`int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),w=away*dotAt,id=vT.x,open=vT.y,e=vQ.z;vec3 n=normalize(vN),to=normalize(cameraPosition-vW);if(s==19&&dot(n,to)<0.)n=-n;
      vec3 ax=pow(abs(n),vec3(4.));ax/=ax.x+ax.y+ax.z;gx=dFdx(vP);gy=dFdy(vP);float o=max(0.,log2(w*150.)),i0=floor(o),f0=smoothstep(.1,.9,o-i0),z=exp2(-i0)*.42;
      vec4 t1=mix(scan(vP,ax,z),scan(vP,ax,z*.5),f0),g1=G(vP+id*31.,7.,w),g2=G(vP.zxy+id*17.,1.9,w),g3=G(vP,.50,w),g4=G(vP.yzx,.13,w),run=textureLod(grainMap,vec3(vP.x/2.2,vP.y/26.,vP.z/2.2)/4.+.3,0.);
      float hither=1.-smoothstep(16.,45.,away);vec4 t2=hither>0.?scan(vP+1.7,ax,1.5):vec4(0.,0.,0.,.42);float gloss=0.,bare=0.;vec3 tint=vec3(.6),col=vec3(.1),nl=n;float fr=(g3.a-.5)*.5+(g4.a-.5)*.3,up=n.y;
      if(s==0||s==1){float own=s==0?1.:0.;   // iron, beaten: grey-blue, brown where water stands and runs, bright where it is rubbed
        vec3 a=mix(vec3(.056,.067,.083),vec3(.185,.207,.232),clamp(id*.70+.95*(g2.a-.5)+.6*(g1.a-.5)+.10,0.,1.));a=mix(a,vec3(.050,.054,.060),(1.-own)*.72);a*=(.55+.62*g3.a+.45*t1.w)*mix(1.,.56,own);
        float rust=smoothstep(.49,.68,g1.a*.34+g2.a*.26+run.a*.40+(vT.z-.35)*.62+fr*.35);vec3 R=mix(vec3(.062,.027,.012),vec3(.205,.092,.038),clamp(g3.a*.8+t1.w*.9-.25,0.,1.));R=mix(R,vec3(.27,.145,.066),smoothstep(.60,.74,g2.a)*.4);col=mix(a,R,rust*.80);
        float worn=own>.5?smoothstep(.17,.02,e+.30*(g2.a-.40)+.18*(g3.a-.5)):.7*smoothstep(.07,.01,e+.16*(g2.a-.40)+.08*(g3.a-.5));col=mix(col,vec3(.30,.305,.30)*(.60+.75*t1.w+.25*g4.a),worn*(1.-.45*rust)*mix(.55,.78,own));
        gloss=mix(.44,.50,1.-own)*(1.-.86*rust)+.20*worn;bare=1.-rust;tint=vec3(.62,.67,.74);nl=normalize(n-(g2.xyz*.10+g3.xyz*(.14+.10*rust)+g4.xyz*(.05+.12*rust))+t1.xyz*(.30+.9*rust));}
      else if(s==2){   // black stone, once polished: chipped, washed pale by rain
        vec3 a=mix(vec3(.036,.041,.047),vec3(.108,.116,.122),clamp(id*.85+.6*(g1.a-.5)+.4*(g2.a-.5),0.,1.))*(.50+1.15*t1.w+.35*(g3.a-.5));float chip=max(smoothstep(.60,.70,g2.a*.55+g3.a*.30+.15*g1.a+.12*smoothstep(1.,.1,e)),smoothstep(.22,.04,e+.4*(g2.a-.45)));
        a=mix(a,vec3(.175,.170,.155)*(.45+1.2*t1.w),chip*.62);float lime=smoothstep(.56,.74,run.a*.75+g2.a*.25)*smoothstep(.6,.2,abs(up));a=mix(a,vec3(.205,.205,.190)*(.6+.8*t1.w),lime*.38);col=a;gloss=.45*(1.-.8*chip)*(1.-.6*lime);tint=vec3(.45,.49,.54);nl=normalize(n-(g3.xyz*(.07+.20*chip)+g4.xyz*(.04+.10*chip)+g2.xyz*.06)+t1.xyz*(.7+1.2*chip));}
      else if(s==3){   // bronze: warm where it is rubbed, green where rain has stood
        col=mix(vec3(.095,.058,.024),vec3(.380,.225,.085),clamp(g3.a*.7+t1.w*.7-.1,0.,1.))*(.65+.7*g2.a);float gr=smoothstep(.40,.60,g1.a*.35+g2.a*.35+g3.a*.12+.22*G(vec3(vP.x*3.,vP.y*.5,vP.z*3.),1.2,w*3.).a+(vT.z-.30)*.5);col=mix(col,mix(vec3(.050,.115,.085),vec3(.165,.330,.250),g3.a)*(.7+.6*t1.w),gr*.86);
        float rub=smoothstep(.16,.0,e+.22*(g3.a-.45));col=mix(col,vec3(.52,.34,.14)*(.7+.5*t1.w),rub*.7);gloss=(1.-.86*gr)*.95;bare=1.-gr;tint=vec3(1.,.68,.36);nl=normalize(n-(g3.xyz*.16+g4.xyz*.10)+t1.xyz*(.2+.5*gr));}
      else if(s==12){   // old timber: grey where the rain reaches it, split along its threads
        vec4 f1=G(vec3(vQ.x*7.+id*31.,vQ.y*.35,id*17.),.55,w*7.),f2=G(vec3(vQ.x*22.,vQ.y*1.1+id*9.,id*5.),.55,w*22.);float f=f1.a*.6+f2.a*.4;
        vec3 a=mix(vec3(.060,.046,.034),vec3(.235,.196,.150),clamp((f-.28)*2.1,0.,1.));a=mix(a,vec3(.27,.25,.22)*(.6+.8*f2.a),smoothstep(.45,.7,g2.a)*.55);float split=smoothstep(.40,.33,f1.a)*(1.-smoothstep(12.,60.,away));a*=1.-.72*split;
        a=mix(a,vec3(.33,.27,.19)*(.7+.6*f2.a),smoothstep(.10,.0,e+.12*(g3.a-.5))*.55);a=mix(a,vec3(.13,.055,.022),smoothstep(.45,.75,g1.a*.5+run.a*.5+(vT.z-.4)*.7)*.55);col=a;nl=normalize(n-(f1.xyz*.20+f2.xyz*.16)+t1.xyz*.25);gloss=.05;}
      else if(s==13){float k=1.-smoothstep(10.,24.,away),tw=sin(vQ.y*60.+vQ.x*18.),ff=G(vP*3.,.5,w*3.).a;col=mix(vec3(.080,.055,.030),vec3(.33,.245,.140),clamp(.5+.4*tw*k+1.1*(ff-.5),0.,1.));if(vB>8.5&&vB<9.5)col=mix(col*1.45,vec3(.62,.50,.32)*(.6+.8*ff),smoothstep(.055,.020,abs(vP.z-.105)));nl=normalize(n+vec3(0.,.35*cos(vQ.y*60.+vQ.x*18.)*k,0.));}
      else if(s==19){if(e<.10*max(0.,g3.a-.35)+.05*(g4.a-.3))discard;float wv=.5+.5*sin(vQ.x*190.)*sin(vQ.y*190.);col=mix(vec3(.085,.014,.010),vec3(.36,.050,.030),clamp(g2.a*.9+.25*(g3.a-.5),0.,1.))*mix(1.,.75+.4*wv,1.-smoothstep(4.,10.,away));col=mix(col,vec3(.20,.13,.09),smoothstep(.52,.70,g1.a*.5+g2.a*.5)*.6);nl=normalize(n-g2.xyz*.15);if(vB>8.5&&vB<9.5)col=col*1.6+vec3(.10,.0,.0);}
      else if(s==20){float cr=smoothstep(.040,.0,abs(g2.a-.5))*.55+smoothstep(.030,.0,abs(g1.a-.5))*.5;col=mix(vec3(.17,.100,.052),vec3(.45,.30,.170),clamp(g2.a*.65+t1.w*1.1-.18,0.,1.))*(.55+.8*g3.a)*(1.-min(.8,cr));nl=normalize(n+t1.xyz*2.4-g3.xyz*.45-g2.xyz*.30);}
      else if(s==21){   // the enemy's red, on boards; over both shields a pale ring round the arrow
        vec3 a=mix(vec3(.045,.050,.056),vec3(.12,.125,.13),g3.a);float pt=smoothstep(.45,.57,g2.a*.55+g3.a*.3+.15*g1.a+.10*smoothstep(.0,.2,e)+.16*step(.5,vT.w));vec3 P=mix(vec3(.17,.022,.016),vec3(.34,.055,.032),g3.a);if(vT.w>.5){float r=length(vQ.xy);P=mix(P*1.25,vec3(.62,.54,.40)*(.7+.5*g3.a),smoothstep(.80,.84,r)*(1.-smoothstep(1.18,1.22,r)));}col=mix(a,P,pt);
        float rr=smoothstep(.50,.68,g1.a*.35+run.a*.45+g2.a*.2+(vT.z-.35)*.5);col=mix(col,vec3(.16,.070,.028)*(.6+.9*t1.w),rr*.60*(1.-.6*step(.5,vT.w)));gloss=.22*(1.-rr);nl=normalize(n-(g3.xyz*.12+g4.xyz*.08)+t1.xyz*.35);}
      if(s<5){float m=smoothstep(.55,.70,g1.a*.40+g2.a*.38+fr*.45+.30*max(0.,up)+(vT.w-.35)*.55)*(1.-step(12.5,vB));vec3 M=mix(vec3(.020,.034,.010),vec3(.078,.092,.030),clamp(g3.a*.7+g4.a*.5-.1,0.,1.))*(.7+.6*g2.a);col=mix(col,M,m*.95);gloss*=1.-m;bare*=1.-m;nl=normalize(mix(nl,normalize(n-g3.xyz*.5-g4.xyz*.35),m));}
      col*=mix(1.,.46+1.30*t2.w,hither);nl=normalize(nl+t2.xyz*.75*hither);if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);
      // The arrow that lies ready: its head begins to shine.
      float hot=vB>12.5&&vB<13.5&&vT.w>.5?heat*smoothstep(1.6,4.2,vP.z):0.;`;
  // ---------- on the walking giant ----------
  const BIG=HEAD+`uniform sampler2D nearMap;uniform mat4 nearMat;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/12.;}
    void main(){${BODY}
      float k=sunny(n),sk=mix(.10,1.,open);vec3 c=col*giantLight(vW,nl,sk,k)*mix(1.,1.12,smoothstep(.3,.0,night)),r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.),ry=smoothstep(-.35,.6,r.y),sp=max(0.,dot(r,sun));
      c+=gloss*(mix(vec3(.12,.11,.08)*day,skyCol*1.05,ry)*mix(tint*.22,vec3(.55),fz)*sk*.62+tint*sunCol*k*(.045*pow(sp,5.)+.30*pow(sp,30.)));c+=vec3(3.4,2.5,1.5)*hot;gl_FragColor=vec4(show(air(c,vW)),1.);}`;
  // ---------- in its room (kit-sky.js) ----------
  const ROOM=HEAD+`void main(){${BODY}
      vec3 c=shine(vW,nl,to,col*.56,mix(.93,.36,gloss),.60*gloss*bare,open,sunlit(vW,n));c+=vec3(3.4,2.5,1.5)*hot;gl_FragColor=vec4(develop(air(c,vW)),1.);}`;
  const DEPTH='varying vec4 vQ;void main(){if(abs(vQ.w-19.)<.4&&vQ.z<.03)discard;gl_FragColor=vec4(1.);}';
  // Grain as the giant's own (giant.js: giantGrain), smaller: soft lumps in a cube, their slopes and height.
  let made=null;const grain=()=>{if(made)return made;if(typeof giantGrain!=='undefined')return made=giantGrain(THREE);
    const N=32,C=16,{floor}=Math,half=THREE.DataUtils.toHalfFloat,d=new Uint16Array(N*N*N*4),h=new Float32Array(C*C*C);let k=7,o=0;for(let i=0;i<h.length;i++){k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;h[i]=((t^t>>>14)>>>0)/4294967296;}
    const H=(x,y,z)=>h[(z&15)*256+(y&15)*16+(x&15)],f=t=>t*t*t*(t*(t*6-15)+10),g=t=>30*t*t*(t*(t-2)+1),l=(p,q,t)=>p+(q-p)*t,n=new Float64Array(8),e=(p,q,r)=>l(l(l(n[0],n[1],p),l(n[2],n[3],p),q),l(l(n[4],n[5],p),l(n[6],n[7],p),q),r);
    for(let c=0;c<N;c++)for(let b=0;b<N;b++)for(let a=0;a<N;a++){const s=C/N,x=(a+.5)*s,y=(b+.5)*s,z=(c+.5)*s,X=floor(x),Y=floor(y),Z=floor(z),u=x-X,v=y-Y,w=z-Z;for(let q=0;q<8;q++)n[q]=H(X+(q&1),Y+(q>>1&1),Z+(q>>2));const A=f(u),B=f(v),G=f(w);d[o++]=half((e(1,B,G)-e(0,B,G))*g(u));d[o++]=half((e(A,1,G)-e(A,0,G))*g(v));d[o++]=half((e(A,B,1)-e(A,B,0))*g(w));d[o++]=half(e(A,B,G));}
    const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=4;t.needsUpdate=true;return made=t;};
  // own: its uniforms. -> {skin, depth}: for either kind of level.
  function materials(level,own){
    const depth=new THREE.ShaderMaterial({uniforms:own,side:THREE.DoubleSide,vertexShader:PLACE+'void main(){vec3 P,N;skin(P,N);gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}',fragmentShader:DEPTH});
    if(level.world){const {world,cubes}=level.world,U=cubes.U,m=world.shader({side:THREE.DoubleSide,uniforms:{...own,here:U.here,eyeW:U.eyeW,colorMap:U.colorMap,rockNormal:U.rockNormal,nearMap:U.nearMap,nearMat:U.nearMat,dotAt:U.dotAt},vertexShader:PLACE+'uniform mat4 here;varying vec3 vF,vW,vN;void main(){vec3 P,N;skin(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*N;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:BIG});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return {skin:m,depth};}
    const sky=level.outside.sky,U=sky.U;return {depth,skin:new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,...own,grainMap:{value:grain()},dotAt:level.outside.dotAt},vertexShader:PLACE+'varying vec3 vF,vW,vN;void main(){vec3 P,N;skin(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=vW=f.xyz;vN=mat3(modelMatrix)*N;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:'precision highp sampler3D;uniform sampler3D grainMap;\n'+sky.glsl+ROOM})};
  }
  const geometry=b=>{const g=new THREE.BufferGeometry();for(const [n,a,k] of [['position',b.P,3],['normal',b.N,3],['q',b.Q,4],['tell',b.T,4],['bone',b.K,2]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));g.setIndex(new THREE.BufferAttribute(b.P.length/3>65535?new Uint32Array(b.I):new Uint16Array(b.I),1));return g;};
  const uniforms=()=>({bones:{value:Array.from({length:BONES},()=>new THREE.Matrix4())},arms:{value:Array.from({length:ARM},()=>new THREE.Vector4())},clock:{value:0},fray:{value:0},slack:{value:new THREE.Vector3()},heat:{value:0}});
  // Into the level: the mesh and its shadow. -> put(matrix or null): where it is now.
  function hang(scene,level,g,own){
    const m=materials(level,own),mesh=new THREE.Mesh(g,m.skin);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.name='siege bow';scene.add(mesh);let twin=null;
    if(level.world){twin=new THREE.Mesh(g,m.depth);twin.frustumCulled=false;twin.matrixAutoUpdate=false;twin.visible=false;level.world.cubes.shades.add(twin);}else{const c=level.outside.sky.cast(mesh);c.material=m.depth;}
    return {mesh,put(M){mesh.visible=!!M;if(twin)twin.visible=!!M;if(!M)return;mesh.matrix.copy(M);mesh.matrixWorldNeedsUpdate=true;if(twin){twin.matrix.copy(M);twin.matrixWorldNeedsUpdate=true;}}};
  }
  return {materials,geometry,uniforms,hang,grain};
})();

// ==================== one of them, each picture ====================
function bowLook(scene,level,b){
  const R=bowRules,{BONE}=bowForm,B=R.BIG,{sin,cos,exp,min,max,hypot,PI,abs}=Math,V3=THREE.Vector3,M4=THREE.Matrix4,Q4=THREE.Quaternion,form=bowForm(b.out),own=bowSkin.uniforms(),M=own.bones.value,hung=bowSkin.hang(scene,level,bowSkin.geometry(form),own);
  const base=new M4().makeBasis(new V3(...b.X),new V3(...b.Y),new V3(...b.Z)).setPosition(...b.at),A=new M4(),T=new M4(),x=new V3(),y=new V3(),z=new V3(),c=new V3(),q0=new Q4(),turn=M[BONE.turn],tilt=M[BONE.tilt],NONE=new M4().makeScale(0,0,0),UP=new V3(0,1,0),ease=R.ease;
  // Between two places: a rope of one metre is stretched from a to e.
  const rope=(m,a,e,thick=1)=>{z.subVectors(e,a);const l=z.length()||1e-6;y.copy(z).divideScalar(l);x.set(abs(y.y)>.9?1:0,abs(y.y)>.9?0:1,0).cross(y).normalize();c.crossVectors(y,x);m.makeBasis(x.multiplyScalar(thick),c.multiplyScalar(thick),z).setPosition(a);};
  // An arrow whose tip is at p and looks along d; spin about itself.
  const arrow=(m,p,d,spin=0)=>{z.set(...d).normalize();x.crossVectors(UP,z).normalize();y.crossVectors(z,x);m.makeBasis(x,y,z);if(spin)m.multiply(T.makeRotationZ(spin));m.setPosition(p[0]-z.x*2.6*B,p[1]-z.y*2.6*B,p[2]-z.z*2.6*B);};
  // ---------- the sign: a star at the arrow's tip ----------
  // Four long rays and a glow, always turned to you; from afar it is never smaller than so much of the picture.
  const star=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0},size:{value:1},clock:own.clock},vertexShader:'uniform float size;varying vec2 u;void main(){u=position.xy;vec4 e=modelViewMatrix*vec4(0.,0.,0.,1.);e.xyz*=1.-min(.6,1.1/length(e.xyz));e.xy+=position.xy*size;gl_Position=projectionMatrix*e;}',
    fragmentShader:'uniform float k,clock;varying vec2 u;void main(){float r=length(u),a=clock*.0;vec2 q=abs(mat2(cos(a),sin(a),-sin(a),cos(a))*u);float ray=exp(-q.y*q.y*2600.)*exp(-q.x*3.2)+exp(-q.x*q.x*2600.)*exp(-q.y*4.4),core=exp(-r*r*420.)*2.2,halo=exp(-r*r*26.)*.55,f=(core+halo+ray*1.15)*(1.-smoothstep(.75,1.,r))*k;gl_FragColor=vec4(vec3(1.,.90,.68)*f+vec3(.25,.05,0.)*halo*k,1.);}'}));
  star.frustumCulled=false;star.renderOrder=9;star.visible=false;star.name='bow sign';scene.add(star);
  // A bullet rings off: a handful of sparks fly from there, gone in a quarter of a second; large enough to be seen from afar.
  const burst=new THREE.Mesh(star.geometry,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:1},size:{value:1},seed:{value:0}},vertexShader:'uniform float size;varying vec2 u;void main(){u=position.xy;vec4 e=modelViewMatrix*vec4(0.,0.,0.,1.);e.xyz*=1.-min(.5,.5/length(e.xyz));e.xy+=position.xy*size;gl_Position=projectionMatrix*e;}',
    fragmentShader:'uniform float t,seed;varying vec2 u;void main(){float f=exp(-dot(u,u)*90.)*exp(-t*18.)*3.;for(int i=0;i<11;i++){float a=float(i)*2.4+seed,v=.45+.5*fract(sin(float(i)*12.9+seed)*43758.5),r=v*(1.-exp(-t*9.));vec2 d=vec2(cos(a),sin(a)),q=u-d*r+vec2(0.,t*t*3.);float l=dot(q,d),w=length(q-d*l);f+=exp(-w*w*1500.)*smoothstep(-.30,.0,l)*(1.-smoothstep(.0,.03,l))*2.6;}gl_FragColor=vec4(vec3(1.,.62,.22)*f*(1.-smoothstep(.14,.26,t)),1.);}'}));
  burst.frustumCulled=false;burst.renderOrder=9;burst.visible=false;scene.add(burst);let rung=null;
  // (Both are drawn once, dark, in the first pictures: their shaders are made then, not as the first sign comes.)
  // ---------- the shot: a streak from the string to where it strikes, for STREAK s ----------
  // The arrow itself nobody sees fly. A thin bright line of torn air, at once; round it dust that is dragged along, whirls, spreads and is gone. A band along that line, always turned to you; near your eyes it fades.
  const STREAK=.3,streak=new THREE.Mesh((()=>{const g=new THREE.BufferGeometry(),n=48,p=[],i=[];for(let k=0;k<=n;k++)p.push(k/n,-1,0,k/n,1,0);for(let k=0;k<n;k++)i.push(k*2,k*2+1,k*2+3,k*2,k*2+3,k*2+2);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(i);return g;})(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{a:{value:new V3()},e:{value:new V3()},t:{value:1},seed:{value:0},light:{value:new V3(1,1,1)}},
    vertexShader:'uniform vec3 a,e;uniform float t;varying vec2 u;varying float far,l;void main(){vec3 d=e-a,p=a+d*position.x;l=length(d);vec3 w=normalize(cross(d,cameraPosition-p)+vec3(1e-5));u=vec2(position.x*l,position.y);far=distance(p,cameraPosition);p+=w*position.y*(.16+1.1*t)*(.55+.45*smoothstep(0.,3.,u.x))+vec3(0.,.35*t*t,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:'uniform float t,seed;uniform vec3 light;varying vec2 u;varying float far,l;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+seed)*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){float w=.16+1.1*t,y=u.y*w,q=n(vec2(u.x*1.3-t*5.,u.y*2.1))*.6+n(vec2(u.x*4.1-t*9.,u.y*4.7+3.))*.4,k=1.-smoothstep(.0,.3,t),core=exp(-y*y*900.)*(1.-smoothstep(.02,.18,t))*1.6,dust=(1.-smoothstep(.1,1.,abs(u.y)+(.5-q)*1.1))*q*1.6*k*min(1.,.45+t*9.),f=clamp(core+dust*.9,0.,1.)*smoothstep(.35,1.6,far)*smoothstep(0.,.5,u.x)*(1.-.6*smoothstep(l-.6,l,u.x));if(f<.01)discard;gl_FragColor=vec4(mix(light,vec3(1.,.98,.92),min(1.,core)),f);}'}));
  streak.frustumCulled=false;streak.renderOrder=8;streak.visible=false;streak.name='bow streak';scene.add(streak);let shot=null;
  // Where it strikes his rock bursts: a puff that leaps out, stands, thins and sinks, for PUFF s. (One square, always turned to you.)
  const PUFF=.95,puff=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:9},seed:{value:0},light:{value:new V3(1,1,1)}},
    vertexShader:'uniform float t;varying vec2 u;varying float far;void main(){u=position.xy;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);far=-v.z;v.z+=min(.7,far*.3);v.xy+=u*(.35+1.25*(1.-exp(-t*7.)));v.y-=.5*t*t;gl_Position=projectionMatrix*v;}',
    fragmentShader:'uniform float t,seed;uniform vec3 light;varying vec2 u;varying float far;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+seed)*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){float r=length(u),k=t/.95,q=n(u*2.6/(1.+k*.4)+seed)*.6+n(u*6.1+seed*2.)*.4,a=(1.-smoothstep(.15,.85,r+(.5-q)*1.1))*(1.-smoothstep(.0,1.,k))*min(1.,.5+t*20.)*smoothstep(.5,2.5,far)*.85;if(a<.01||r>1.)discard;gl_FragColor=vec4(light*(.62+.5*q+.12*u.y),a);}'}));
  puff.frustumCulled=false;puff.renderOrder=9;puff.visible=false;puff.name='bow puff';scene.add(puff);let blow=null;
  // Beaten, rust and dust trickle out of its joints for some seconds, less and less: thin streams that fall as sand falls, always turned to you; near by single grains, right before your eyes nothing. (at: where each begins, and how far it falls (m).)
  const sand=new THREE.Mesh((()=>{const g=new THREE.BufferGeometry(),n=8,p=[],i=[];for(let j=0;j<6;j++){const o=p.length/3;for(let k=0;k<=n;k++)p.push(-1,k/n,j,1,k/n,j);for(let k=0;k<n;k++)i.push(o+k*2,o+k*2+1,o+k*2+3,o+k*2,o+k*2+3,o+k*2+2);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(i);return g;})(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{at:{value:Array.from({length:6},()=>new THREE.Vector4())},t:{value:0},k:{value:0},light:{value:new V3(1,1,1)}},
    vertexShader:'uniform vec4 at[6];varying vec2 u;varying float id,l,far;void main(){int i=int(position.z+.5);vec4 a=at[i];id=position.z;l=a.w;u=position.xy;vec3 p=a.xyz-vec3(0.,a.w*u.y,0.),w=normalize(cross(vec3(0.,1.,0.),cameraPosition-p)+vec3(1e-5));far=distance(p,cameraPosition);p+=w*u.x*(.11+.40*u.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:'uniform float t,k;uniform vec3 light;varying vec2 u;varying float id,l,far;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){float y=sqrt(u.y*l*.13)-t,w=u.x*(.11+.40*u.y),gap=n(vec2(id*9.,y*3.1)),thin=n(vec2(w*16.+id*7.,y*17.)),near=1.-smoothstep(4.,10.,far),fine=mix(n(vec2(w*70.+id*3.,y*64.)),1.5*step(.55,h(floor(vec2(w*95.+id*31.,y*46.)))),near*.85),a=smoothstep(.52-.50*k,.80-.50*k,gap)*(.25+.75*smoothstep(.30,.68,thin))*(.30+1.05*fine)*(1.-u.x*u.x)*(1.-.62*u.y)*smoothstep(0.,.03,u.y)*(1.-smoothstep(.9,1.,u.y))*smoothstep(1.7,3.4,far)*min(1.,k*1.6);if(a<.012)discard;gl_FragColor=vec4(light*mix(vec3(.34,.22,.13),vec3(.66,.54,.40),clamp(u.y*1.2+.7*(fine-.5),0.,1.)),min(.90,a*2.));}'}));
  sand.frustumCulled=false;sand.renderOrder=8;sand.visible=false;sand.name='bow rust';scene.add(sand);
  const SEAMS=[[.16,-.26,-2.35],[-.20,-.26,-1.2],[.34,-.10,0],[-.20,-.26,1.1],[.50,-.26,R.HEAD-.1]],trickles=S=>{
    const t=S.t,[a,e]=R.BLOWS,k=t<a||t>R.SHEDS+1?0:(t<e?.75*exp(-(t-a)*1.1):.95*exp(-(t-e)*.28))*(1-ease(R.SHEDS-2,R.SHEDS+1,t))*ease(0,.12,t-a),u=sand.material.uniforms;if(k<.02)return sand.visible=first>0,u.k.value=0;
    for(let i=0;i<6;i++){const q=SEAMS[i];if(q)z.set(q[0]*B,q[1]*B,q[2]*B).applyMatrix4(tilt);else z.set(sin(S.yaw+.5)*.76*B,.20*B,(4.15+.76*cos(S.yaw+.5))*B);const over=z.z<R.DECK.z1&&abs(z.x)<R.DECK.x1,l=over?max(.3,z.y-R.DECK.top(z.z)):4.2;z.applyMatrix4(A);u.at.value[i].set(z.x,z.y,z.z,l);}
    const N=night();u.light.value.set(.98-.70*N,.90-.60*N,.78-.44*N);u.t.value=t;u.k.value=k;sand.visible=true;};
  const night=()=>{const h=hung.mesh.material.uniforms.night;return h&&h.value||0;};/* (his night: 0 .. 1) */
  // ---------- its end: what is torn falls and swings (foe-bow.js: ends) ----------
  // from a: a rope of length l that lay along d0 swings down about a, t s after it tore; the plane it bends in is the one it swings in.
  const e0=new V3(),e1=new V3(),DOWN=new V3(0,-1,0),swings=(m,a,d0,l,t,w=2.1,c=.75)=>{const th=Math.acos(max(-1,min(1,-d0.y)));e0.copy(DOWN).addScaledVector(d0,d0.y);if(e0.lengthSq()<1e-6)e0.set(1,0,0);e0.normalize();const k=th*(1-exp(-t*c)*cos(t*w));z.copy(d0).multiplyScalar(cos(k)).addScaledVector(e0,sin(k));x.copy(d0).multiplyScalar(-sin(k)).addScaledVector(e0,cos(k));y.crossVectors(z,x);m.makeBasis(x,y,z.multiplyScalar(l)).setPosition(a);};
  // A shield torn off: from where it was (m0), at its middle c0, it turns over and over and falls out and down, t s long.
  const mid=new V3(),flies=(m,w,t)=>{if(t>5)return m.copy(NONE);q0.setFromAxisAngle(w.axis,t*w.turn);m.copy(w.m).setPosition(0,0,0);m.premultiply(T.makeRotationFromQuaternion(q0));mid.copy(w.c).applyMatrix4(m);m.setPosition(w.at.x-mid.x+w.v[0]*t,w.at.y-mid.y+w.v[1]*t-10*t*t,w.at.z-mid.z+w.v[2]*t);};
  let gone=null,fell=0,wheel=0,first=3,end=null;
  function view(camera,dt,part,on){
    const S=b.S;if(level.world&&(!part||!part.e||!on)){hung.put(null);star.visible=burst.visible=streak.visible=puff.visible=sand.visible=false;return;}A.copy(base);if(part)A.premultiply(part.back);
    own.clock.value+=dt;const cutting=S.st==='cut',k=S.shown/R.NOTCHES,signs=S.st==='sign',quiver=S.shots&&S.since<1.4&&!S.n?-.10*exp(-S.since*4)*sin(S.since*46):0,strain=signs?.004*sin(S.t*90)*ease(0,.5,S.t):0,shiver=(t,h,w)=>t>0?h*exp(-t*5)*sin(t*w):0,K=max(-.2,min(1,k+quiver+strain+(cutting?shiver(fell-.14,-.16,44)+shiver(S.t-R.BLOWS[0],.07,38)+shiver(S.t-R.BLOWS[1],.13,31):0)));
    if(!cutting)end=null;else if(!end)end={arrow:S.shown>.5,lie:null,string:null,line:null,shields:[null,null]};
    // It turns, tilts, bends.
    // (While it still aims after you it sways, a heavy thing dragged round by its own weight, less and less: as the pawl falls in it stands dead still.)
    const left=signs?max(0,R.SIGN-R.FIX-S.t):0,sway=left?.036*ease(0,.12,S.t)*(.35+.65*left/(R.SIGN-R.FIX))*sin(S.t*12.4):0,nod=left?.014*ease(0,.12,S.t)*sin(S.t*19+1):signs?-.02*exp(-(S.t-R.SIGN+R.FIX)*22)*sin((S.t-R.SIGN+R.FIX)*70):0,Y=S.yaw+sway;
    turn.makeRotationY(Y).setPosition(0,.22*B,4.15*B);const d=R.way(Y,S.pitch+nod-(S.shots&&S.since<1?.05*exp(-S.since*5)*cos(S.since*17):0));z.set(...d);x.crossVectors(UP,z).normalize();y.crossVectors(z,x);tilt.makeBasis(x,y,z).multiply(T.makeRotationZ(R.roll(Y)+S.lean)).setPosition(R.PIVOT[0],R.PIVOT[1]-S.sag,R.PIVOT[2]);
    const l=R.arm(K),a=own.arms.value;for(let i=0;i<=R.N;i++){const p=l[max(0,i-1)],e=l[min(R.N,i+1)],h=hypot(e[0]-p[0],e[1]-p[1]);a[i].set(l[i][0]*B,l[i][1]*B,(e[0]-p[0])/h,(e[1]-p[1])/h);}
    const nut=cutting?min(R.nut(K),R.HEAD-.1):R.nut(K),tip=l[R.N];M[BONE.slide].copy(tilt).multiply(T.makeTranslation(0,0,nut*B));const hold=new V3(0,.10*B,nut*B).applyMatrix4(tilt);
    // (Cut: as the arms snap straight it tears in the middle; its halves whip round and hang from their ends.)
    const TEARS=.07,tore=cutting?fell-TEARS:-1;for(const [m,s] of [[BONE.string,1],[BONE.string2,-1]]){const a=new V3(s*tip[0]*B,.02*B,tip[1]*B).applyMatrix4(tilt);if(tore<=0){rope(M[m],a,hold,1);continue;}end.string=end.string||[];const q=end.string[(s+1)/2]=end.string[(s+1)/2]||{d:hold.clone().sub(a).normalize(),l:hold.distanceTo(a)};swings(M[m],a,q.d,q.l*(.80+.20*exp(-tore*9)),tore,2.0+.25*s,.62);}
    own.slack.value.x=tore>0?.95*exp(-tore*1.7)*sin(tore*8.5)+.10*(1-exp(-tore)):0;
    // Its shields: shut along the stock, open beside the arrow. (They spring open as the sign begins.)
    const o=ease(0,1,S.open)*1.06-.06*ease(.8,1,S.open);for(const s of [-1,1])M[s<0?BONE.left:BONE.right].copy(tilt).multiply(T.makeTranslation(s*.62*B,.02*B,(R.HEAD-.35)*B)).multiply(T.makeRotationY(s*(1.40*(1-o)+.12)));
    if(cutting)for(const s of [-1,1]){const i=(s+1)/2,t=S.t-R.BLOWS[i],m=M[s<0?BONE.left:BONE.right];if(t<0)continue;const w=end.shields[i]=end.shields[i]||{m:m.clone(),c:new V3(s*.64*B,0,0),at:new V3(s*.64*B,0,0).applyMatrix4(m),axis:new V3(.9,.25*s,.5*s).normalize(),turn:3.4+.8*i,v:[s*1.5,2.6,2.2]};flies(m,w,t);}
    // The arrow that lies ready: it slides up from behind as the bow is drawn.
    const ready=S.shown>.04&&!cutting,back=(1-ease(0,2.1,S.shown))*2.4,z0=(R.nut(1)+1.72-back)*B;if(ready)M[BONE.dart].copy(tilt).multiply(T.makeTranslation(0,(.36+.16*(1-ease(2,3,S.shown)))*B,z0));else M[BONE.dart].copy(NONE);
    // (Cut with an arrow on it: that is not shot, it slides off as the bow tips, and falls.)
    if(cutting&&end.arrow){const g=fell-1.25,s=2.6*max(0,min(fell,1.25)-.55)**2,at=(R.nut(1)+1.72+s)*B;if(g<0)M[BONE.dart].copy(tilt).multiply(T.makeTranslation(0,.36*B,at));else if(g<5){const w=end.lie=end.lie||{p:new V3(0,.36*B,at+2.6*B).applyMatrix4(tilt).toArray(),d:new V3().setFromMatrixColumn(tilt,2).toArray()},v=3.6*B*.7;arrow(M[BONE.dart],[w.p[0]+w.d[0]*v*g,w.p[1]+w.d[1]*v*g-10*g*g,w.p[2]+w.d[2]*v*g],R.unit([w.d[0],w.d[1]-g*1.3,w.d[2]]),g*.8);}}
    M[BONE.shot].copy(NONE);
    // (It trembles: the end of its shaft shivers, fast, for a second.)
    // (Where it would swing through your eyes it lies still at once; would it lie there, it is not shown before you are out of it: nobody looks at a shaft from inside.)
    let eye=null;const through=(w,n)=>{if(!camera||!(w.t<.8||!w.solid))return 9;eye=eye||new V3().copy(camera.position).applyMatrix4(new M4().copy(A).invert());const e=[eye.x-w.at[0],eye.y-w.at[1],eye.z-w.at[2]],k=max(0,min(R.OUT,-(e[0]*n[0]+e[1]*n[1]+e[2]*n[2])));return hypot(e[0]+n[0]*k,e[1]+n[1]*k,e[2]+n[2]*k);};
    for(let i=0;i<R.STAY;i++){const w=S.stuck[i],m=M[BONE.stuck+i];if(!w){m.copy(NONE);continue;}const h=.045*exp(-w.t*3.6)*sin(w.t*92),v=.030*exp(-w.t*3.1)*sin(w.t*71+1),lie=e=>R.unit([0,1,2].map(j=>-(w.from?-w.from[j]*(1-e)+w.z[j]*e:w.z[j])+w.x[j]*h+w.y[j]*v));let n=lie(1-exp(-w.t*9)*cos(w.t*40));if(through(w,n)<.75)n=lie(1);if(!w.solid&&through(w,n)<.45){m.copy(NONE);continue;}arrow(m,[0,1,2].map(j=>w.at[j]-w.z[j]*R.IN*min(1,.55+w.t*6)),n);}
    if(gone&&(gone.t+=dt)<2.2){const g=gone.t;arrow(M[BONE.gone],[gone.p[0]+gone.v[0]*g,gone.p[1]+gone.v[1]*g-10*g*g,gone.p[2]+gone.v[2]*g],R.unit([gone.d[0],gone.d[1]-g*1.6*gone.s,gone.d[2]]),g*3);}else M[BONE.gone].copy(NONE);
    // The wheel, the weight; cut: it falls, the wheel runs back, the bow sinks.
    if(cutting){fell+=dt;wheel-=dt*9*exp(-fell*1.1);}else{fell=0;wheel+=(S.shown/R.NOTCHES*2.2-wheel)*min(1,dt*14);}
    M[BONE.wheel].makeRotationX(wheel).setPosition(...R.WHEEL);
    const [h0,h1]=R.rope(S),H0=c.set(...h0).clone(),H1=new V3(...h1);own.fray.value=1-S.strands/R.STRANDS;M[BONE.stub].copy(NONE);own.slack.value.y=own.slack.value.z=0;
    // (Cut: the weight takes the rope with it, a short end stays and whips.)
    if(cutting){const g=fell,w=2.3*exp(-fell*1.9)*sin(fell*10)+.5*exp(-fell*.7)*sin(fell*3.1),L=H1.distanceTo(H0);rope(M[BONE.stub],H0,new V3(H0.x+sin(w)*.55,H0.y-cos(w)*.55,H0.z),1);
      if(g>6)M[BONE.weight].copy(M[BONE.rope].copy(NONE));else{const P=new V3(H1.x+S.w*g*2,H1.y-10*g*g,H1.z+g*1.4);M[BONE.weight].makeRotationX(g*.9).setPosition(P);rope(M[BONE.rope],new V3(P.x+(H0.x-H1.x)+sin(g*1.7)*1.6,P.y+L*(.94-.10*min(1,g*3)),P.z+(H0.z-H1.z)-g*.9),P,1);own.slack.value.y=.8*(1-exp(-g*6))*sin(g*9+.6);}}
    else{z.subVectors(H1,H0).normalize();q0.setFromUnitVectors(x.set(0,-1,0),z);M[BONE.weight].makeRotationFromQuaternion(q0).setPosition(H1);rope(M[BONE.rope],H0,H1,1);}
    // (Cut: this one tears, too, at the bow: it whips back to the wheel and hangs from its rim, beside the deck.)
    {const a=new V3(R.WHEEL[0],R.WHEEL[1]+.72*B,R.WHEEL[2]),e=new V3(0,.20*B,(nut-.35)*B).applyMatrix4(tilt);if(tore<=0)rope(M[BONE.line],a,e,1);else{const q=end.line=end.line||{d:e.sub(a).normalize(),l:end.string[0].l},k=ease(0,.45,tore),h=k*1.45;a.y=R.WHEEL[1]+cos(h)*.80*B;a.z=R.WHEEL[2]+sin(h)*.80*B;swings(M[BONE.line],a,q.d,.60+(q.l-.60)*exp(-tore*18),tore,5.2,1.5);own.slack.value.z=.16*exp(-tore*2.2)*sin(tore*13)+.03;}}
    // ---------- the sign ----------
    const t=S.t,held=signs&&t>=R.SIGN-R.FIX,g=signs?ease(0,.16,t)*(held?1.25:(.50+.30*ease(.1,.7,t))*(.84+.16*sin(t*31))):0;/* (it flickers, then burns steady) */own.heat.value=g;star.visible=g>.01||first>0;if(g>.01){z.set(0,R.LIES,z0+2.6*B).applyMatrix4(tilt).applyMatrix4(A);star.position.copy(z);const far=camera?z.distanceTo(camera.position):20;star.material.uniforms.k.value=g;star.material.uniforms.size.value=max(1.5,far*.165)*(.7+.3*ease(0,1,t));star.updateMatrixWorld();}
    if(rung){rung.t+=dt;burst.visible=rung.t<.27;if(burst.visible){z.set(...rung.at).applyMatrix4(A);burst.position.copy(z);burst.updateMatrixWorld();burst.material.uniforms.t.value=rung.t;burst.material.uniforms.size.value=max(.6,(camera?z.distanceTo(camera.position):10)*.10);}else rung=null;}else burst.visible=first>0;
    if(shot)shot.t+=dt;if(shot&&shot.t<STREAK){const u=streak.material.uniforms;u.a.value.set(...shot.a).applyMatrix4(A);u.e.value.set(...shot.e).applyMatrix4(A);u.t.value=shot.t;const N=night();u.light.value.set(.93-.60*N,.86-.50*N,.76-.30*N);streak.visible=true;}else{shot=null;streak.visible=first>0;if(first>0)streak.material.uniforms.t.value=1;}
    if(blow)blow.t+=dt;if(blow&&blow.t<PUFF){const u=puff.material.uniforms,N=night();puff.position.set(...blow.at).applyMatrix4(A);puff.updateMatrixWorld();u.t.value=blow.t;u.light.value.set(.98-.66*N,.86-.54*N,.68-.34*N);if(blow.rust)u.light.value.multiply(z.set(.66,.54,.45));puff.visible=true;}else{blow=null;puff.visible=first>0;if(first>0)puff.material.uniforms.t.value=9;}
    if(cutting)trickles(S);else sand.visible=first>0;
    if(first>0){first--;if(g<=.01)star.material.uniforms.k.value=0;}
    hung.put(A);
  }
  // An arrow that breaks, or glances off iron, falls.
  function tell(v){if(v.type==='tips'){blow={t:0,at:v.at,rust:true};puff.material.uniforms.seed.value=(puff.material.uniforms.seed.value+3.1)%9;return;}if(v.type==='land'&&v.in==='rock'){blow={t:0,at:v.at};puff.material.uniforms.seed.value=(puff.material.uniforms.seed.value+3.1)%9;return;}if(v.type==='shot'){shot={t:0,a:v.at,e:v.to};streak.material.uniforms.seed.value=(streak.material.uniforms.seed.value+2.3)%7;return;}if(v.type==='rings'){rung={t:0,at:v.at};burst.material.uniforms.seed.value=(burst.material.uniforms.seed.value+1.7)%6;return;}if(v.type==='breaks'||v.type==='gives'||v.type==='hit'){const w=v.arrow,d=w?[-w.z[0],-w.z[1],-w.z[2]]:v.dir;gone={t:0,p:[...v.at],d,s:w?-1:1,v:w?[w.z[0]*1.5,0,w.z[2]*1.5]:[-d[0]*2.2,2.2,Math.abs(d[2])*2+2.4]};}}
  return {view,tell,mesh:hung.mesh,star,own,triangles:form.I.length/3,corners:form.P.length/3};
}
// ==================== the armour to hide behind ====================
// Scales of him, edge on to the rock: beaten iron with a bright worn rim and three ribs, so that one knows them from below; high up a slit to look out by, up at the bow (too narrow to be shot at through: it is solid). A loose one: brown with rust, torn, holes in it, aslant on one bolt and a chain. One mesh for all; each its own bone.
const bowScaleForm=list=>{
  const {S,bag,plate,rod,dome,box,beam,chain,iron,hash,BONE}=bowForm,b=bag(),{min,max,cos,sin,floor}=Math,IDS=[1,2,3,5,6,7,8,10,11,12,15,16,17,18,19];
  for(const [k,c] of list.entries()){
    b.bone=IDS[k%IDS.length];const L=c.l*2,H=c.h,X=[1,0,0],Y=[0,1,0],Z=[0,0,1],rust=c.loose?.95:.42,eye=c.h/2-.42;// (x: through it, y: up, z: out of the rock; its middle 0)
    // (o: out of the rock, v: up; the outer edge is torn.)
    const at=(s1,t1)=>{const o=(1-s1)*L-c.l,v=(.5-t1)*H,torn=o>c.l-.45?(c.loose?.34:.13)*max(0,hash(floor((v+9)*2.7),k,3)-.30):0,bow=.10*cos(o/L*3)-.05;return [[.04+bow*.7,v*(1-.05*max(0,o)/c.l)+(c.loose?0:.10*sin((o+c.l)/L*3.1)),o-torn],o,v,min(c.l-o,t1*H,(1-t1)*H)];};
    // In strips round what is left open.
    const holes=c.loose?[[.30,.52,.34,.50],[.12,.24,.62,.80],[.55,.68,.70,.79]]:[[.20,.60,.5-(eye+.10)/H,.5-(eye-.08)/H]],xs=[0,1],ys=[0,1];for(const h of holes){xs.push(h[0],h[1]);ys.push(h[2],h[3]);}xs.sort((a,b)=>a-b);ys.sort((a,b)=>a-b);
    for(let j=1;j<ys.length;j++){let run=null;const put=(a,e)=>{if(e-a>.005)plate(b,(s,t)=>at(a+(e-a)*s,ys[j-1]+(ys[j]-ys[j-1])*t),max(2,Math.round((e-a)*13)),max(1,Math.round((ys[j]-ys[j-1])*15)),.09,S.IRON,iron(.40+.1*(k%3),rust));};for(let i=1;i<xs.length;i++){const mx=(xs[i]+xs[i-1])/2,my=(ys[j]+ys[j-1])/2,open=holes.some(h=>mx>h[0]&&mx<h[1]&&my>h[2]&&my<h[3]);if(open){if(run!==null)put(run,xs[i-1]);run=null;}else if(run===null)run=xs[i-1];}if(run!==null)put(run,1);}
    // The rim: a thick bright band; ribs; bolts.
    if(!c.loose)for(const s of [-1,1])beam(b,[s*.055,-H*.47,c.l-.10],[s*.055,H*.47,c.l-.10],.035,.16,Z,S.BRONZE,[.5,.9,.12,0]);
    for(const v of c.loose?[-.36,.36]:[-.36,-.02,.42]){for(const s of [-1,1])rod(b,[[s*.075,v*H,-c.l-.1],[s*.085,v*H,c.l*(c.loose?.5:.86)]],.045,6,S.DARK,iron(.5,rust));for(const o of [-.45,.05,.55])for(const s of [-1,1])dome(b,[s*.10,v*H,o*c.l],[s,0,0],.065,.045,S.BRONZE,[.4,.8,.3,.1],8);}
    if(c.loose){b.bone=0;}else box(b,[0,-H*.5-.02,-c.l*.35],X,Y,Z,.34,.20,1.0,S.DARK,iron(.4,.5));b.bone=0;
  }
  return Object.assign(b,{IDS});
};
function bowScales(scene,level,list){
  const R=bowRules,form=bowScaleForm(list),own=bowSkin.uniforms(),M=own.bones.value,hung=bowSkin.hang(scene,level,bowSkin.geometry(form),own),V=(a)=>new THREE.Vector3(...a),base=list.map(c=>new THREE.Matrix4().makeBasis(V(c.X),V([0,1,0]),V(c.N)).setPosition(...c.m)),T=new THREE.Matrix4(),Q=new THREE.Matrix4(),NONE=new THREE.Matrix4().makeScale(0,0,0),I=new THREE.Matrix4(),{sin,exp,min,max}=Math;hung.mesh.name='armour to hide behind';
  function view(dt,part,on){
    if(level.world&&(!part||!part.e||!on))return hung.put(null);
    for(const [k,c] of list.entries()){const m=M[form.IDS[k%form.IDS.length]].copy(base[k]);if(!c.loose){if(c.t<.7)m.multiply(T.makeRotationX(.02*exp(-c.t*7)*sin(c.t*60)));continue;}
      if(c.off){if(c.t>3){m.copy(NONE);continue;}m.premultiply(T.makeTranslation(c.N[0]*c.t*1.6,-10*c.t*c.t,c.N[2]*c.t*1.6)).multiply(T.makeRotationX(c.t*2.6)).multiply(T.makeRotationY(c.t*1.7));continue;}
      // It hangs by the bolt at its upper inner corner, aslant; a strike sets it swinging, lower than before.
      const a=.10+.16*c.hits*(1-exp(-c.t*6))+(c.t<4?.12*exp(-c.t*1.4)*sin(c.t*8):0);m.multiply(T.makeTranslation(0,c.h*.4,-c.l*.7)).multiply(Q.makeRotationX(a)).multiply(T.makeTranslation(0,-c.h*.4,c.l*.7));}
    hung.put(part?part.back:I);
  }
  return {view,mesh:hung.mesh,triangles:form.I.length/3};
}
if(typeof module!=='undefined')module.exports={bowForm,bowScaleForm};
