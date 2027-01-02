'use strict';
// HOW THE WATCH LAMP LOOKS (foe-lamp.js; browser only but for lampForm): an old war machine: riveted plates whose paint has gone to rust, a neck like a crane's, a great lamp with a brow of iron, two lids of red glass that fall shut before it; under it a heavy machine gun, and its belt of brass along the neck. One mesh for all of it, drawn at once; every part of it has a place of its own (bones).
// lampForm(out, long): its triangles, in metres; out(x, y): how far his rock stands out there. lampLook(scene, level, b): one of them in a level; lampScales: the ribs and boards to hide behind; lampLight: what its light does to the rock, with true shadows (lampEye) and no picture of its own.
const lampForm=(()=>{
  const {sin,cos,abs,max,min,floor,round,hypot,PI,ceil,sqrt,pow}=Math,TAU=PI*2,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=lampRules.cross,unit=lampRules.unit,mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mix=(a,b,k)=>a+(b-a)*k;
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // What a point is made of; which bone it goes with.
  const S={IRON:0,DARK:1,HULL:2,BRONZE:3,BRASS:4,GLASS:5,RED:6,HOT:7,VENT:8,WOOD:12,ROPE:13,CLOTH:19,ROCK:20,PAINT:21},BONE={fixed:0,low:1,high:2,yoke:3,head:4,gun:5,barrel:6,left:7,right:8,belt:9,flag:10,wheel:11,N:16};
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
  // [its own shade, how open it lies, rust, how much of the lamp's own light falls on it]
  const iron=(id,r=.45,l=0)=>[id,.95,r,l],hull=(id,r=.45,l=0)=>[id,.95,r,l],bronze=[.4,.8,.3,0],wood=(id,l=0)=>[id,.9,.35,l];
  // CART: so far apart lie the cartridges of its belt (m); BELT: points the belt's line is told by, SPAN: m between two of them.
  const CART=.088,BELT=40,SPAN=.29,WICK=[1.55,.98,.34];/* (WICK: where its small lamp burns, over the chest) */
  // Rivets in a row from a to c, z: the way they look.
  const rivets=(b,a,c,z,n,r=.022,stuff=S.DARK,t=iron(.4,.6))=>{for(let i=0;i<n;i++)dome(b,[0,1,2].map(k=>mix(a[k],c[k],n>1?i/(n-1):.5)),z,r,r*.8,stuff,t,6);};
  // A wheel with teeth, its middle at p, its axle along d.
  const cog=(b,p,d,r,w,n,stuff,t)=>{turned(b,p,d,[[r*.55,-w/2,1],[r,-w/2,1],[r,w/2,1],[r*.55,w/2,1],[r*.55,-w/2,1]],20,stuff,t);const x=unit(cross(abs(d[1])>.9?X:Y,d)),y=cross(d,x);for(let i=0;i<n;i++){const a=i/n*TAU,e=add(mul(x,cos(a)),y,sin(a));box(b,add(p,e,r+.03),unit(cross(d,e)),e,d,TAU*r/n*.5,.08,w,stuff,t,{seed:i});}for(let i=0;i<4;i++){const a=i/4*TAU,e=add(mul(x,cos(a)),y,sin(a));beam(b,add(p,e,.03),add(p,e,r*.6),.06,.06,d,stuff,t);}};
  // ---------- all of it ----------
  return Object.assign((out,long=lampRules.LONG)=>{
    const b=bag(),R=lampRules,J=R.joints(long),on=(bone,g)=>{b.bone=bone;g();b.bone=0;},F=(x,y)=>out(x,y),FL=R.FLOOR,[DX,D0,D1]=R.DECK;
    // ---------- what sticks in him: a thick plate, ten bolts, spikes; his rock is driven up round it ----------
    box(b,[0,.35,.10],X,Y,Z,2.10,2.30,.34,S.HULL,hull(.3,.6),{chip:.06,bev:.05});for(const s of [-1,1])box(b,[s*.90,.35,.30],X,Y,Z,.16,2.24,.07,S.IRON,iron(.5,.7));box(b,[0,1.36,.30],X,Y,Z,1.7,.16,.07,S.IRON,iron(.4,.7));box(b,[0,-.66,.30],X,Y,Z,1.7,.16,.07,S.IRON,iron(.45,.7));
    for(let i=0;i<10;i++){const a=i<5?[-.90,.35+(i-2)*.50]:[.90,.35+(i-7)*.50];turned(b,[a[0],a[1],.32],Z,[[0,.0,1],[.085,.0,1],[.085,.07,1],[.05,.075,1],[.05,.13],[0,.14]],6,S.DARK,iron(.3+.05*i,.7),{spin:i});}
    for(const [sx,sy] of [[-1,1],[1,1],[-1,-1],[1,-1]])rod(b,[[sx*1.35,.35+sy*1.5,F(sx*1.35,.35+sy*1.5)-.25],[sx*1.22,.35+sy*1.30,.42],[sx*.92,.35+sy*1.02,.36]],q=>.075-.015*q,7,S.DARK,iron(.5,.8));
    for(let i=0;i<15;i++){const a=i/15*TAU+.2,q=1.25+.42*hash(i,4,5),x=cos(a)*q*.98,y=.35+sin(a)*q*1.08,w=F(x,y),n=unit([cos(a)*.6,sin(a)*.6,.85]),x1=unit(cross([.3,1,.1],n));box(b,[x,y,w-.05],x1,unit(cross(n,x1)),n,.34+.4*hash(i,3,1),.26+.34*hash(i,6,2),.42+.34*hash(i,5,3),S.ROCK,[hash(i,6,4),.8,.2,0],{chip:.22,bev:.05,seed:i+40});}
    // Two old chains hold it from above.
    for(const s of [-1,1]){const u=s*(2.0+.25*s),w0=3.9-.4*s,w=F(u,w0);chain(b,[[s*.86,1.32,.42],[mix(s*.86,u,.5),mix(1.32,w0,.5)-.16,mix(.42,w,.5)+.16],[u,w0,w+.14]],.17,.042,S.DARK,iron(.5,.7));const h=[];for(let i=0;i<=10;i++){const a=-.6+i/10*3.6;h.push([u+sin(a)*.05,w0+.38-cos(a)*.35,w+.16+sin(a)*.35]);}rod(b,h,k=>.08*(1-.6*k)+.02,7,S.IRON,iron(.5,.7));loop(b,[s*.86,1.30,.42],Y,Z,.13,.13,.045,S.DARK,iron(.4),10,5);}
    // ---------- its floor: a grate of iron, what is left of its rail, the stays under it ----------
    for(const s of [-1,1])beam(b,[s*(DX-.05),FL-.06,D0],[s*(DX-.05),FL-.06,D1],.10,.13,Y,S.IRON,iron(.45,.75));for(const z of [D1-.05,.62])beam(b,[-DX,FL-.07,z],[DX,FL-.07,z],.10,.12,Y,S.IRON,iron(.4,.75));
    for(let i=0;i<17;i++){const x=-DX+.14+i*(2*DX-.28)/16,z1=D1-.06-(i===4?.62:i===5?.30:0);beam(b,[x,FL-.03+(hash(i,2,3)-.5)*.014,D0+.05],[x+(hash(i,5,3)-.5)*.03,FL-.03-(z1<1.5?.10:0),z1],.115,.055,Y,S.IRON,iron(hash(i,7,7)*.8,.85),{seed:20+i,torn:z1<1.6?.2:0});}
    for(const s of [-1,1]){rod(b,[[s*1.45,FL-.12,1.62],[s*1.2,FL-1.80,F(s*1.2,FL-1.8)-.1]],.07,8,S.DARK,iron(.4,.7));box(b,[s*1.2,FL-1.75,F(s*1.2,FL-1.75)+.02],X,Y,Z,.34,.42,.14,S.IRON,iron(.4,.8));rod(b,[[s*(DX-.06),FL,D1-.08],[s*(DX-.06),FL+(s<0?.95:.55),D1-.08+(s<0?.02:.16)]],.032,6,S.DARK,iron(.5,.7));}
    rod(b,[[-DX+.06,FL+.93,D1-.06],[-.75,FL+.90,D1-.03],[-.15,FL+.62,D1+.10],[.02,FL+.36,D1+.20]],.028,6,S.DARK,iron(.5,.7));rod(b,[[-DX+.06,FL+.93,D1-.06],[-DX+.07,FL+.90,.4]],.028,6,S.DARK,iron(.5,.7));
    // ---------- the chest its belt comes from, its lid stands open; an empty one lies beside it ----------
    {const [cx,cy,cz]=R.CHEST,y1=cy+.45;box(b,[cx,cy,cz],X,Y,Z,1.0,.88,.80,S.HULL,hull(.55,.5),{chip:.04,bev:.03});for(const y of [-.30,.30])for(const s of [-1,1])box(b,[cx,cy+y,cz+s*.405],X,Y,Z,1.03,.07,.03,S.IRON,iron(.45,.7));for(const x of [-.38,.38])box(b,[cx+x,cy,cz+.41],X,Y,Z,.07,.90,.03,S.IRON,iron(.4,.7));rivets(b,[cx-.46,cy+.30,cz+.42],[cx+.46,cy+.30,cz+.42],Z,9);rivets(b,[cx-.46,cy-.30,cz+.42],[cx+.46,cy-.30,cz+.42],Z,9);
      for(const s of [-1,1])loop(b,[cx+s*.52,cy+.08,cz],Y,Z,.10,.16,.022,S.DARK,iron(.4),10,5);const L=unit([0,.93,-.37]);box(b,[cx,y1+.36,cz-.55],X,L,unit(cross(X,L)),1.02,.80,.05,S.HULL,hull(.6,.6),{chip:.05});box(b,[cx,y1-.01,cz],X,Y,Z,.86,.03,.66,S.DARK,[.0,.25,.2,0]);/* (dark inside) */
      for(let i=0;i<9;i++)for(const q of [0,1])rod(b,[[cx-.36+i*.088,y1+.02+.05*hash(i,q,3),cz-.06-q*.05],[cx-.36+i*.088,y1+.03+.05*hash(i,q,5),cz+.20-q*.05]],k=>.030*(k>.7?1-(k-.7)*2.4:1),7,S.BRASS,[hash(i,q,2),.6,.3,0]);}
    {const q=unit([.92,0,.38]),z=unit(cross(q,Y));box(b,[-1.12,FL+.20,.42],q,Y,z,.74,.40,.52,S.HULL,hull(.25,.9),{chip:.08,seed:7});box(b,[-1.12,FL+.42,.42],q,Y,z,.62,.02,.40,S.DARK,[0,.2,.3,0]);for(let i=0;i<14;i++){const x=-1.45+hash(i,1,6)*2.2,zz=.75+hash(i,2,6)*.9,a=hash(i,3,6)*TAU,d=[cos(a),0,sin(a)];rod(b,[[x,FL+.035,zz],add([x,FL+.035,zz],d,.17)],.030,6,S.BRASS,[hash(i,4,2),.7,.7,0]);}}
    // A small caged lamp on a bent iron post beside the chest, never out: there the belt is taken.
    {const [x,y,z]=WICK,k=iron(.4,.7);rod(b,[[1.66,FL,.14],[1.66,y+.12,.14],[1.64,y+.30,.17],[x,y+.33,z-.05],[x,y+.24,z]],.026,6,S.DARK,k);turned(b,[x,y,z],Y,[[0,.25,1],[.03,.25,1],[.05,.20],[.115,.12,1],[.105,.105,1],[0,.12,1]],10,S.IRON,k,{wob:.01,seed:9});turned(b,[x,y,z],Y,[[0,-.17,1],[.075,-.17,1],[.085,-.11,1],[0,-.105,1]],10,S.DARK,k);
      turned(b,[x,y,z],Y,[[0,-.105],[.040,-.09],[.056,-.02],[.050,.05],[.030,.10],[0,.115]],9,S.VENT,[2,1,0,0]);for(let i=0;i<5;i++){const a=i/5*TAU+.3;rod(b,[[x+cos(a)*.078,y-.12,z+sin(a)*.078],[x+cos(a)*.092,y-.01,z+sin(a)*.092],[x+cos(a)*.098,y+.115,z+sin(a)*.098]],.009,4,S.DARK,k);}loop(b,[x,y,z],X,Z,.092,.092,.009,S.DARK,k,10,4);}
    // ---------- its shoulder: a ring, a fork, the hand wheel nobody turns any more ----------
    turned(b,[0,.35,.27],Z,[[0,0,1],[.62,0,1],[.62,.10,1],[.50,.14,1],[.50,.22,1],[0,.22,1]],22,S.IRON,iron(.4,.6));for(let i=0;i<8;i++){const a=i/8*TAU;dome(b,[cos(a)*.56,.35+sin(a)*.56,.37],Z,.045,.04,S.DARK,iron(.3),6);}
    for(const s of [-1,1])box(b,[s*.40,.35,.62],X,Y,Z,.12,.72,.52,S.HULL,hull(.4,.6),{chip:.05});turned(b,[-.62,.35,.62],X,[[0,0,1],[.20,0,1],[.20,.12,1],[.17,.14],[.17,1.10],[.20,1.12,1],[.20,1.24,1],[0,1.24,1]],14,S.DARK,iron(.35,.5));
    cog(b,[-.76,.35,.62],X,.42,.10,22,S.IRON,iron(.5,.6));cog(b,[-.76,.96,.80],X,.17,.10,9,S.BRONZE,bronze);loop(b,[-1.02,.96,.80],Y,Z,.30,.30,.026,S.DARK,iron(.4),18,6);for(let i=0;i<4;i++){const a=i/4*TAU+.5;rod(b,[[-1.02,.96,.80],[-1.02,.96+cos(a)*.30,.80+sin(a)*.30]],.018,5,S.DARK,iron(.4));}rod(b,[[-.70,.96,.80],[-1.05,.96,.80]],.035,7,S.DARK,iron(.4));rod(b,[[-1.02,1.20,.97],[-1.22,1.20,.97]],.030,7,S.WOOD,wood(.5));
    // ---------- its neck: two arms, each told along itself (z), its upper side y ----------
    const L1=hypot(...sub(J.B,J.A)),L2=hypot(...sub(J.C,J.B)),lat=(z0,z1,w0,h0,w1,h1,n,t)=>{const c=(k,sx,sy)=>[sx*mix(w0,w1,k),sy*mix(h0,h1,k),mix(z0,z1,k)];for(const sx of [-1,1])for(const sy of [-1,1])beam(b,c(0,sx,sy),c(1,sx,sy),.085,.085,Y,S.IRON,t);for(let i=0;i<n;i++){const k=i/n,q=(i+1)/n,o=i%2?1:-1;for(const s of [-1,1]){beam(b,c(k,s,-o),c(q,s,o),.022,.075,X,S.IRON,t);beam(b,c(k,-o,s),c(q,o,s),.075,.022,Y,S.IRON,t);beam(b,c(k,s,-1),c(k,s,1),.025,.07,X,S.DARK,t);dome(b,add(c(k,s,-o),[s*.045,0,0]),[s,0,0],.030,.024,S.DARK,t,6);}}};
    // The lower one: two plates, ribs between, a pipe and a strut; rollers for the belt at its side.
    on(BONE.low,()=>{for(const s of [-1,1]){const n=10,at=(q,t)=>{const h=mix(.30,.40,sin(q*PI))*(q>.94?.9:1);return [[s*(.27-.05*q),(.5-t)*2*h,q*L1],q*L1,(.5-t)*h*2,min(.3,min(t,1-t)*h*2)];};plate(b,(a,t)=>at(a,s>0?t:1-t),n,3,.045,S.HULL,hull(.42+.1*s,.55));for(const t of [-1,1])for(let i=0;i<14;i++){const q=.05+i/14*.92,h=mix(.30,.40,sin(q*PI))-.055;dome(b,[s*(.277-.05*q),t*h,q*L1],[s,0,0],.022,.018,S.DARK,iron(.4,.6),6);}
        for(const q of [.22,.45,.68])box(b,[s*(.29-.05*q),0,q*L1],X,Y,Z,.05,.62,.09,S.IRON,iron(.5,.65));}
      for(let i=0;i<8;i++){const q=(i+.5)/8,o=i%2?1:-1;beam(b,[-.24*o,.30,q*L1-.22],[.24*o,.30,q*L1+.22],.07,.03,Y,S.IRON,iron(.4,.7));beam(b,[-.24*o,-.30,q*L1-.22],[.24*o,-.30,q*L1+.22],.07,.03,Y,S.IRON,iron(.4,.7));}
      rod(b,[[.10,.40,.3],[.12,.47,L1*.3],[.10,.46,L1*.7],[.06,.38,L1-.2]],.045,7,S.DARK,iron(.3,.4));rod(b,[[-.12,.41,.3],[-.10,.50,L1*.4],[-.12,.44,L1*.8],[-.1,.36,L1-.1]],.030,6,S.ROPE,[.2,.9,0,0]);
      rod(b,[[0,-.30,L1*.62],[0,-.86,L1*.26],[0,-1.05,L1*.13]],.085,9,S.DARK,iron(.35,.35));rod(b,[[0,-.72,L1*.35],[0,-1.10,L1*.10]],.135,10,S.HULL,hull(.3,.6));
      // (Where the belt runs: a roller on a bracket.)
      for(const z of [2.02])roller(b,z,.46);});
    function roller(b,z,x){for(const s of [-1,1])box(b,[x+s*.20,.02,z],X,Y,Z,.03,.26,.12,S.DARK,iron(.4));beam(b,[.2,-.04,z],[x-.2,-.04,z],.06,.10,Y,S.IRON,iron(.5));turned(b,[x-.18,.02,z],X,[[0,0,1],[.10,0,1],[.065,.06],[.065,.30],[.10,.36,1],[0,.36,1]],12,S.BRONZE,bronze);}
    // The elbow and the upper one: a lattice; over the elbow a king post, steel ropes from it to both ends.
    on(BONE.high,()=>{turned(b,[-.46,0,0],X,[[0,0,1],[.34,0,1],[.34,.10,1],[.44,.12,1],[.44,.80,1],[.34,.82,1],[.34,.92,1],[0,.92,1]],22,S.HULL,hull(.45,.6));for(const s of [-1,1]){turned(b,[s*.46,0,0],[s,0,0],[[.0,0,1],[.15,0,1],[.15,.10,1],[0,.12,1]],8,S.DARK,iron(.3,.5));for(let i=0;i<8;i++){const a=i/8*TAU;dome(b,[s*.465,cos(a)*.26,sin(a)*.26],[s,0,0],.032,.03,S.DARK,iron(.4,.6),6);}}
      lat(.30,L2-.34,.21,.25,.17,.19,9,iron(.45,.62));box(b,[0,0,L2-.30],X,Y,Z,.46,.46,.10,S.HULL,hull(.4,.6));box(b,[0,0,.42],X,Y,Z,.50,.56,.08,S.HULL,hull(.4,.6));
      beam(b,[-.17,.30,-.05],[0,1.12,-.10],.10,.12,Z,S.IRON,iron(.4,.6));beam(b,[.17,.30,-.05],[0,1.12,-.10],.10,.12,Z,S.IRON,iron(.4,.6));turned(b,[-.13,1.12,-.10],X,[[0,0,1],[.13,0,1],[.09,.06],[.09,.20],[.13,.26,1],[0,.26,1]],12,S.BRONZE,bronze);
      for(const s of [-1,1])rod(b,[[s*.07,1.18,-.10],[s*.10,.66,L2*.5],[s*.12,.22,L2-.4]],.020,5,S.DARK,iron(.35,.3));const lo=(q=>{const d=unit(sub(J.C,J.B)),y=unit(cross(d,X)),w=sub(add(J.A,[0,1.05,-.1]),J.B);return [0,dot(w,y),dot(w,d)];})();for(const s of [-1,1])rod(b,[[s*.07,1.18,-.12],[s*.10,mix(1.18,lo[1],.5)-.05,mix(-.12,lo[2],.5)],[s*.30,lo[1],lo[2]]],.020,5,S.DARK,iron(.35,.3));
      rod(b,[[.05,-.24,.35],[.02,-.36,L2*.35],[.0,-.33,L2*.7],[0,-.26,L2-.2]],.045,7,S.DARK,iron(.3,.4));roller(b,L2*.60,.46);
      // The end: a ring it turns under.
      turned(b,[0,-.12,L2],Y,[[0,-.18,1],[.40,-.18,1],[.40,-.02,1],[.33,.02,1],[.33,.30,1],[.18,.36],[0,.38]],20,S.HULL,hull(.45,.6));for(let i=0;i<8;i++){const a=i/8*TAU;dome(b,[cos(a)*.35,-.12,L2+sin(a)*.35],[cos(a),0,sin(a)],.034,.03,S.DARK,iron(.4),6);}});
    // A rag in the enemy's red hangs from the elbow.
    on(BONE.flag,()=>cloth(b,(s,q)=>[J.B[0]-.18-q*.02,J.B[1]-.30-s*1.55,J.B[2]-.12+(q-.5)*(.62-.30*s)],12,5,S.CLOTH,[.3,1,0,0]));
    // ---------- the fork that carries the head ----------
    on(BONE.yoke,()=>{turned(b,[0,1.10,0],Y,[[.0,0,1],[.24,0,1],[.24,.42,1],[0,.42,1]],14,S.DARK,iron(.4,.4));cog(b,[0,1.34,0],Y,.48,.12,26,S.IRON,iron(.5,.5));box(b,[0,1.06,0],X,Y,Z,2.04,.22,.44,S.HULL,hull(.4,.6),{chip:.04});for(const s of [-1,1])for(const z of [-.23,.23])rivets(b,[s*.25,1.06,z],[s*.92,1.06,z],[0,0,Math.sign(z)],5,.026);
      for(const s of [-1,1]){plate(b,(a,t)=>{const w=mix(.20,.30,t),y=1.10-1.36*t;return [[s*.96,y,(a-.5)*2*w*(s>0?-1:1)],(a-.5)*w*2,y,min(.3,min(a,1-a)*w*2)];},4,8,.10,S.HULL,hull(.45,.6));plate(b,(a,t)=>{const w=mix(.20,.30,t),y=1.10-1.36*t;return [[s*.86,y,(a-.5)*2*w*(s>0?1:-1)],(a-.5)*w*2,y,min(.3,min(a,1-a)*w*2)];},4,8,.02,S.HULL,hull(.45,.6));
        turned(b,[s*.80,0,0],[s,0,0],[[0,0,1],[.30,0,1],[.30,.10,1],[.24,.24,1],[.24,.30,1],[.10,.31,1],[.10,.38,1],[0,.38,1]],16,S.IRON,iron(.4,.5));for(let i=0;i<6;i++){const a=i/6*TAU;dome(b,[s*1.10,cos(a)*.18,sin(a)*.18],[s,0,0],.034,.03,S.DARK,iron(.4),6);}}
      // (The quarter wheel it nods by.)
      for(let i=0;i<20;i++){const a=-1.5+i*.147;box(b,[1.17,-cos(a)*.475,-sin(a)*.475],X,[0,-cos(a),-sin(a)],[0,sin(a),-cos(a)],.085,.085,.042,S.IRON,iron(.45,.45),{seed:i});}rod(b,Array.from({length:12},(_,i)=>{const a=-1.55+i*.27;return [1.17,-cos(a)*.43,-sin(a)*.43];}),.05,6,S.IRON,iron(.4,.5));
      rod(b,[[.35,1.30,-.10],[.62,1.05,-.55],[.60,.60,-.95],[.30,.30,-.98]],.045,7,S.DARK,iron(.25,.3));rod(b,[[-.35,1.30,-.10],[-.70,1.0,-.50],[-.56,.50,-.98],[-.24,.20,-1.0]],.036,7,S.DARK,iron(.25,.3));});
    // ---------- the lamp ----------
    on(BONE.head,()=>{const r=R.LENS;turned(b,[0,0,0],Z,[[.70,.80,1],[.87,.80,1],[.87,.58,1],[.77,.55,1],[.765,-.42],[.72,-.58],[.58,-.74],[.32,-.84],[0,-.87]],34,S.HULL,hull(.45,.55),{wob:.012,seed:5});
      for(const [z,q] of [[.36,.80],[.06,.80],[-.24,.795]])turned(b,[0,0,z],Z,[[.74,-.035,1],[q,-.035,1],[q,.035,1],[.74,.035,1]],34,S.IRON,iron(.4,.6));for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;dome(b,[cos(a)*.815,sin(a)*.815,.80],Z,.030,.028,S.DARK,iron(.4,.4,.25),6);if(i%2)for(const z of [.21,-.09])dome(b,[cos(a)*.77,sin(a)*.77,z],[cos(a),sin(a),0],.024,.02,S.DARK,iron(.4,.5),6);}
      // (Its mouth: a funnel of worn bronze, the glass deep in it.)
      turned(b,[0,0,0],Z,[[.71,.80,1],[.665,.66],[r,.60,1]],34,S.BRONZE,[.6,.8,.1,1]);turned(b,[0,0,0],Z,[[r+.005,.60],[r*.8,.645],[r*.5,.675],[r*.2,.69],[0,.692]],30,S.GLASS,[.5,1,0,1]);
      for(const x of [-.30,0,.30]){const h=sqrt(.72*.72-x*x);rod(b,[[x,-h,.80],[x,-h*.6,.845],[x,0,.86],[x,h*.6,.845],[x,h,.80]],.017,5,S.DARK,iron(.3,.3,.7));}
      // Its brow: a thick plate bent over the glass, lower in the middle: so it looks at one.
      {const a0=.30,a1=PI-.30;plate(b,(s,t)=>{const a=mix(a0,a1,1-s),m=sin((a-a0)/(a1-a0)*PI),l=(.16+.44*pow(m,.7))*t,q=.90+.03*t-.16*t*m;return [[cos(a)*q,sin(a)*q,.60+l+.10*t],a*.9,l,min(.3,min(min(s,1-s)*2,1-t))];},22,4,.035,S.HULL,hull(.35,.65,.35));rivets(b,[0,.90,.66],[0,.90,.66],Y,1);for(let i=0;i<9;i++){const a=mix(a0+.1,a1-.1,i/8);dome(b,[cos(a)*.905,sin(a)*.905,.68],[cos(a),sin(a),0],.024,.02,S.DARK,iron(.4,.5),6);}}
      // Slits at its back, light comes through; a lid with a wheel, for whoever once tended the fire in it.
      for(let i=0;i<7;i++)for(const s of [-1,1]){const a=PI/2+s*(.35+i*.13),e=[cos(a),sin(a),0];box(b,add([0,0,-.33],e,.770),[-e[1],e[0],0],Z,e,.045,.20,.012,S.VENT,[.5,1,0,0],{bev:.002,chip:0});box(b,add([0,0,-.33],e,.795),add([-e[1]*.8,e[0]*.8,0],e,.6),Z,cross(add([-e[1]*.8,e[0]*.8,0],e,.6),Z),.075,.24,.014,S.IRON,iron(.4,.7));}
      turned(b,[0,-.1,-.80],mul(Z,-1),[[0,0,1],[.30,.0,1],[.30,.07,1],[.10,.10],[0,.10]],18,S.IRON,iron(.45,.6));loop(b,[0,-.1,-.96],X,Y,.13,.13,.018,S.DARK,iron(.4),14,5);rod(b,[[0,-.1,-.86],[0,-.1,-.97]],.03,6,S.DARK,iron(.4));for(const a of [.3,2.4,4.5])rod(b,[[0,-.1,-.96],[cos(a)*.13,-.1+sin(a)*.13,-.96]],.013,4,S.DARK,iron(.4));
      // What the gun hangs in.
      for(const z of [-.42,.20])for(const s of [-1,1])box(b,[s*.21,-.86,z],X,Y,Z,.07,.36,.16,S.IRON,iron(.4,.6));box(b,[0,-.80,-.10],X,Y,Z,.50,.10,1.0,S.HULL,hull(.4,.6));});
    // Its lids: half rounds of red glass in iron, each on a hinge beside the glass: open they stand out like blinkers. (Told as they are shut: x from the hinge, s: which side.)
    for(const s of [-1,1])on(s<0?BONE.left:BONE.right,()=>{const r=.70,h=.74,arc=(q,z,k=0)=>{const a=(q-.5)*PI;return [s*(r-cos(a)*r)*1-s*0,sin(a)*(r-k),z];},n=12;
      // (From its hinge at |x| = h towards the middle.)
      const pt=(q,k)=>{const a=-PI/2+q*PI;return [-s*(h-(cos(a)*(r-k))),sin(a)*(r-k)];};/* the rim of the half round: at the middle line it is straight */
      const P=(q,k,z)=>{const [x,y]=pt(q,k);return [x+s*0,y,z];};
      const half=(z,nz,stuff,t)=>{const c=v(b,[-s*h,0,z],[0,0,nz],[0,0,.4,stuff],t);let last=null;for(let i=0;i<=n;i++){const [x,y]=pt(i/n,.05),k=v(b,[x,y,z],[0,0,nz],[x+s*h,y,.05,stuff],t);if(last!==null)f(b,c,last,k);last=k;}};
      half(.012,1,S.RED,[.5,1,0,1]);half(-.012,-1,S.RED,[.5,1,0,1]);rod(b,Array.from({length:n+1},(_,i)=>P(i/n,.02,0)),.030,6,S.DARK,iron(.4,.4,.4));rod(b,[[-s*(h-.015),-r,0],[-s*(h-.015),r,0]],.028,6,S.DARK,iron(.4,.4,.4));
      for(const y of [-.33,.05,.40]){const x=sqrt(max(0,r*r-y*y));beam(b,[-s*h,y,.02],[-s*(h-x+.02),y,.02],.030,.030,Y,S.DARK,iron(.3,.4,.4));}});
    // ---------- the gun ----------
    on(BONE.gun,()=>{box(b,[0,0,-.42],X,Y,Z,.30,.38,1.26,S.HULL,hull(.30,.5),{chip:.03,bev:.03});box(b,[0,.21,-.36],X,Y,Z,.22,.06,1.0,S.IRON,iron(.45,.4));for(const s of [-1,1]){rivets(b,[s*.155,.13,-.98],[s*.155,.13,.12],[s,0,0],9,.018);rivets(b,[s*.155,-.13,-.98],[s*.155,-.13,.12],[s,0,0],9,.018);box(b,[s*.16,-.02,-.55],X,Y,Z,.04,.12,.52,S.IRON,iron(.5,.3));}
      // (Two grips at its back; nobody holds them.)
      box(b,[0,.02,-1.08],X,Y,Z,.36,.46,.07,S.DARK,iron(.4,.4));for(const s of [-1,1])rod(b,[[s*.14,.16,-1.10],[s*.15,.17,-1.30],[s*.15,.10,-1.36],[s*.15,-.10,-1.36],[s*.15,-.17,-1.30],[s*.14,-.16,-1.10]],.026,6,S.DARK,iron(.4,.3));
      // Where the belt goes in; the crank that pulls it.
      box(b,[.02,.10,.02],X,Y,Z,.66,.17,.36,S.BRONZE,[.35,.8,.2,0]);box(b,[0,.21,.02],X,Y,Z,.44,.06,.30,S.IRON,iron(.5,.4));rod(b,[[-.17,.0,-.30],[-.30,.0,-.30],[-.33,.16,-.34]],.028,6,S.DARK,iron(.4,.2));dome(b,[-.33,.19,-.35],Y,.045,.06,S.BRONZE,bronze,7);
      // Its coat, ribbed, for water that boiled away long ago; its hose.
      {const l=[[0,.22,1],[.19,.22,1],[.19,.32,1]];for(let i=0;i<17;i++){const z=.35+i*.072;l.push([.150,z],[.172,z+.036]);}l.push([.150,1.58],[.185,1.60,1],[.185,1.70,1],[.12,1.74,1],[.075,1.74,1]);turned(b,[0,0,0],Z,l,18,S.IRON,iron(.42,.5,.25));}dome(b,[0,.17,.55],Y,.055,.06,S.BRONZE,bronze,8);dome(b,[0,.17,1.38],Y,.055,.06,S.BRONZE,bronze,8);rod(b,[[0,-.17,1.45],[.02,-.36,1.30],[.05,-.42,.95],[.08,-.33,.50],[.09,-.20,.12]],.034,7,S.ROPE,[.2,.9,0,0]);
      // The plates before it: two, aslant, bolted; a stripe of the enemy's red.
      for(const s of [-1,1]){const n=unit([s*.32,-.10,.94]),x=unit(cross(Y,n)),y=cross(n,x);box(b,[s*.43,-.06,.42],x,y,n,.54,.80,.045,S.HULL,hull(.35+.1*s,.6,.2),{chip:.10,bev:.02,seed:3+s});box(b,add([s*.43,.10,.42],n,.026),x,y,n,.52,.10,.006,S.PAINT,[.4,1,.3,0],{chip:.2,seed:5});for(const u of [-.21,.21])for(const w of [-.33,.30])dome(b,add(add(add([s*.43,-.06,.42],x,u),y,w),n,.024),n,.026,.024,S.DARK,iron(.4,.5),6);beam(b,[s*.17,-.06,.05],[s*.40,-.06,.39],.05,.09,Y,S.IRON,iron(.4,.5));}
      box(b,[0,-.34,.40],X,Y,Z,.40,.20,.05,S.HULL,hull(.4,.6),{chip:.08});});
    on(BONE.barrel,()=>{turned(b,[0,0,0],Z,[[.062,1.55],[.062,1.80,1],[.085,1.82],[.150,1.97],[.158,1.99,1],[.128,1.99,1],[.060,1.84],[.040,1.80]],16,S.HOT,iron(.3,.2,.25));turned(b,[0,0,1.80],Z,[[.05,0],[0,.0]],10,S.DARK,[0,.1,0,0]);});
    // ---------- its belt: cartridges side by side, each lies across the belt (y), told by its number (more) ----------
    {b.bone=BONE.belt;const n=floor((BELT-1)*SPAN/CART);for(let i=0;i<n;i++){b.more=i;const t=[hash(i,3,3),.9,.2,0];turned(b,[0,-.15,0],Y,[[.034,0,1],[.034,.012,1],[.030,.020],[.031,.185],[.018,.225]],6,S.BRASS,t);turned(b,[0,-.15,0],Y,[[.018,.225],[.013,.285],[0,.325]],6,S.BRONZE,[.8,1,0,0]);dome(b,[0,-.149,0],[0,-1,0],.033,.004,S.BRASS,t,6);for(const [y,h] of [[-.03,.055],[-.11,.030]])for(const z of [-.036,.036]){const q=[[-.01,y-h/2],[CART+.01,y-h/2],[CART+.01,y+h/2],[-.01,y+h/2]].map(([p,r])=>v(b,[p,r,z],[0,0,Math.sign(z)],[p,r,.02,S.DARK],iron(.35,.3)));f(b,q[0],q[1],q[2]);f(b,q[0],q[2],q[3]);}}b.more=0;b.bone=0;}
    return b;
  },{S,BONE,CART,BELT,SPAN,WICK,bag,rod,beam,box,dome,loop,chain,turned,cloth,plate,wood,iron,hull,rivets,hash});
})();

// ==================== its surface ====================
// From the kit of the pictures of his enemies: iron, bronze, timber, rock as there; new: old paint on plates, brass, the glass, its lids of red glass. The end (how light falls on it) is the level's.
const lampSkin=(()=>{
  const BONES=lampForm.BONE.N,{CART,BELT,SPAN,WICK}=lampForm,GLWICK=`vec3(${WICK.map(v=>v.toFixed(3))})`;
  // Where a point is: skin(): P, N in its own metres. The belt: told by BELT points on its line (line) and which way its cartridges lie there (lie); feed: so far it has run on (cartridges).
  const PLACE=`attribute vec4 q,tell;attribute vec2 bone;uniform mat4 bones[${BONES}];uniform vec4 line[${BELT}],lie[${BELT}];uniform float clock,feed;varying vec4 vQ,vT;varying vec3 vP,vL;varying float vB;const vec3 WICK=${GLWICK};
    void skin(out vec3 P,out vec3 N){int k=int(bone.x+.5);vec3 p=position,n=normal;vQ=q;vT=tell;vP=position;vB=bone.x;
      if(k==9){float s=min((bone.y+fract(feed))*${(CART/SPAN).toFixed(5)},${(BELT-1.001).toFixed(3)});int i=int(s),a=max(i-1,0),d=min(i+2,${BELT-1});float f=s-float(i),f2=f*f,f3=f2*f;vec4 A=line[a],B=line[i],C=line[i+1],D=line[d];
        vec3 c=.5*(2.*B.xyz+(C.xyz-A.xyz)*f+(2.*A.xyz-5.*B.xyz+4.*C.xyz-D.xyz)*f2+(3.*B.xyz-A.xyz-3.*C.xyz+D.xyz)*f3),t=normalize(C.xyz-A.xyz+(D.xyz-B.xyz-C.xyz+A.xyz)*f+vec3(1e-5)),y=mix(lie[i].xyz,lie[i+1].xyz,f);y=normalize(y-t*dot(y,t));vec3 z=cross(t,y);float on=mix(B.w,C.w,f);P=c+(t*p.x+y*p.y+z*p.z)*on;N=t*n.x+y*n.y+z*n.z;vP+=vec3(bone.y*.17);return;}
      if(k==10){float s=bone.y,a=clock*1.5,f=s*2.6;p.x-=s*(.34+.30*sin(2.*a-f*2.1+q.y)+.12*sin(5.*a-f*4.));p.z+=s*.20*sin(3.*a-f*2.4);n=normalize(n+vec3(0.,.5*cos(2.*a-f*2.1)*s,0.));k=0;}
      mat4 m=bones[k];P=(m*vec4(p,1.)).xyz;N=mat3(m)*n;}`;
  const HEAD=`uniform float heat,glow,red,crack;uniform vec3 beam;uniform float hurt[${BONES}];uniform sampler2D colorMap,rockNormal;uniform float dotAt;varying vec3 vF,vW,vN,vP,vL;varying vec4 vQ,vT;varying float vB;
    vec4 G(vec3 p,float s,float w){return textureLod(grainMap,p/(s*16.),max(0.,log2(w*4./s)));}
    vec3 gx,gy;vec4 scan(vec3 q,vec3 w,float s){vec3 X=gx*s,Y=gy*s;q*=s;vec4 r=vec4(0.);
      if(w.x>.02){vec2 n=textureGrad(rockNormal,q.zy,X.zy,Y.zy).xy-.5;r+=vec4(0.,n.y,n.x,dot(textureGrad(colorMap,q.zy,X.zy,Y.zy).rgb,vec3(.4)))*w.x;}
      if(w.y>.02){vec2 n=textureGrad(rockNormal,q.xz,X.xz,Y.xz).xy-.5;r+=vec4(n.x,0.,n.y,dot(textureGrad(colorMap,q.xz,X.xz,Y.xz).rgb,vec3(.4)))*w.y;}
      if(w.z>.02){vec2 n=textureGrad(rockNormal,q.xy,X.xy,Y.xy).xy-.5;r+=vec4(n.x,n.y,0.,dot(textureGrad(colorMap,q.xy,X.xy,Y.xy).rgb,vec3(.4)))*w.z;}return r;}`;
  const BODY=`int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),w=away*dotAt,id=vT.x,open=vT.y,e=vQ.z;vec3 n=normalize(vN),to=normalize(cameraPosition-vW);if(s==19&&dot(n,to)<0.)n=-n;
      vec3 ax=pow(abs(n),vec3(4.));ax/=ax.x+ax.y+ax.z;gx=dFdx(vP);gy=dFdy(vP);float o=max(0.,log2(w*150.)),i0=floor(o),f0=smoothstep(.1,.9,o-i0),z=exp2(-i0)*.42;
      vec4 t1=mix(scan(vP,ax,z),scan(vP,ax,z*.5),f0),g1=G(vP+id*31.,7.,w),g2=G(vP.zxy+id*17.,1.9,w),g3=G(vP,.50,w),g4=G(vP.yzx,.13,w),run=textureLod(grainMap,vec3(vP.x/2.2,vP.y/26.,vP.z/2.2)/4.+.3,0.);
      float hither=1.-smoothstep(16.,45.,away);vec4 t2=hither>0.?scan(vP+1.7,ax,1.5):vec4(0.,0.,0.,.42);float gloss=0.,bare=0.;vec3 tint=vec3(.6),col=vec3(.1),nl=n,emit=vec3(0.);float fr=(g3.a-.5)*.5+(g4.a-.5)*.3,up=n.y;
      if(s==0||s==1){float own=s==0?1.:0.;   // iron, beaten: grey-blue, brown where water stands and runs, bright where it is rubbed
        vec3 a=mix(vec3(.056,.067,.083),vec3(.185,.207,.232),clamp(id*.70+.95*(g2.a-.5)+.6*(g1.a-.5)+.10,0.,1.));a=mix(a,vec3(.050,.054,.060),(1.-own)*.72);a*=(.55+.62*g3.a+.45*t1.w)*mix(1.,.56,own);
        float rust=smoothstep(.49,.68,g1.a*.34+g2.a*.26+run.a*.40+(vT.z-.35)*.62+fr*.35);vec3 R=mix(vec3(.062,.027,.012),vec3(.205,.092,.038),clamp(g3.a*.8+t1.w*.9-.25,0.,1.));R=mix(R,vec3(.27,.145,.066),smoothstep(.60,.74,g2.a)*.4);col=mix(a,R,rust*.80);
        float worn=own>.5?smoothstep(.17,.02,e+.30*(g2.a-.40)+.18*(g3.a-.5)):.7*smoothstep(.07,.01,e+.16*(g2.a-.40)+.08*(g3.a-.5));col=mix(col,vec3(.30,.305,.30)*(.60+.75*t1.w+.25*g4.a),worn*(1.-.45*rust)*mix(.55,.78,own));
        gloss=mix(.44,.50,1.-own)*(1.-.86*rust)+.20*worn;bare=1.-rust;tint=vec3(.62,.67,.74);nl=normalize(n-(g2.xyz*.10+g3.xyz*(.14+.10*rust)+g4.xyz*(.05+.12*rust))+t1.xyz*(.30+.9*rust));}
      else if(s==2){   // plates, painted for a war long over: the paint dull and thin, off at the edges and round every rivet, rust under it and in long runs from it
        vec3 a=mix(vec3(.040,.047,.040),vec3(.118,.124,.098),clamp(id*.45+.7*(g1.a-.5)+.5*(g2.a-.5)+.35,0.,1.))*(.70+.45*g3.a+.25*t1.w);a=mix(a,vec3(.150,.148,.130),smoothstep(.52,.74,g1.a*.6+g3.a*.4)*.35);
        float off=smoothstep(.465,.535,g2.a*.42+g3.a*.26+g1.a*.20+fr*.10+.06+(vT.z-.45)*.34+.17*smoothstep(.16,.0,e+.10*(g3.a-.5)));
        float drip=smoothstep(.52,.70,run.a*.72+g2.a*.28+(vT.z-.45)*.30)*smoothstep(.75,.25,abs(up));
        vec3 R=mix(vec3(.030,.017,.011),vec3(.165,.070,.028),clamp(g3.a*.85+t1.w*.8-.22,0.,1.));R=mix(R,vec3(.255,.118,.046),smoothstep(.56,.72,g3.a*.5+g4.a*.3+.2*g1.a)*.55);
        col=mix(a,R,off);col=mix(col,R*1.05,drip*.55*(1.-off));float rim=smoothstep(.030,.0,abs(off-.5)*.09);col*=1.-.45*rim;/* (where the paint ends it curls: a dark line) */
        float worn=smoothstep(.055,.0,e+.10*(g3.a-.45)+.05*(g4.a-.5));col=mix(col,vec3(.25,.245,.235)*(.6+.8*t1.w),worn*.60);
        gloss=.16*(1.-off)+.42*worn;bare=max(.15*(1.-off),worn);tint=vec3(.60,.62,.62);nl=normalize(n-(g3.xyz*(.05+.22*off)+g4.xyz*(.03+.20*off))+t1.xyz*(.10+1.15*off));}
      else if(s==3){   // bronze: warm where it is rubbed, green where rain has stood
        col=mix(vec3(.095,.058,.024),vec3(.380,.225,.085),clamp(g3.a*.7+t1.w*.7-.1,0.,1.))*(.65+.7*g2.a);float gr=smoothstep(.40,.60,g1.a*.35+g2.a*.35+g3.a*.12+.22*G(vec3(vP.x*3.,vP.y*.5,vP.z*3.),1.2,w*3.).a+(vT.z-.30)*.5);col=mix(col,mix(vec3(.050,.115,.085),vec3(.165,.330,.250),g3.a)*(.7+.6*t1.w),gr*.86);
        float rub=smoothstep(.16,.0,e+.22*(g3.a-.45));col=mix(col,vec3(.52,.34,.14)*(.7+.5*t1.w),rub*.7);gloss=(1.-.86*gr)*.95;bare=1.-gr;tint=vec3(1.,.68,.36);nl=normalize(n-(g3.xyz*.16+g4.xyz*.10)+t1.xyz*(.2+.5*gr));}
      else if(s==12){   // old timber: grey where the rain reaches it, split along its threads
        vec4 f1=G(vec3(vQ.x*7.+id*31.,vQ.y*.35,id*17.),.55,w*7.),f2=G(vec3(vQ.x*22.,vQ.y*1.1+id*9.,id*5.),.55,w*22.);float f=f1.a*.6+f2.a*.4;
        float shot=hurt[int(vB+.5)];if(shot>.1){vec2 c=vP.yz*3.6+vP.x*.0,i=floor(c);vec2 h=fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3)))+shot*.0)*43758.5);float d=length(c-i-.25-.5*h),r=(.05+.13*fract(h.x*7.3))*step(1.15-shot*.34,h.y);if(d<r*(.8+.5*g4.a))discard;}
        vec3 a=mix(vec3(.060,.046,.034),vec3(.235,.196,.150),clamp((f-.28)*2.1,0.,1.));a=mix(a,vec3(.27,.25,.22)*(.6+.8*f2.a),smoothstep(.45,.7,g2.a)*.55);float split=smoothstep(.40,.33,f1.a)*(1.-smoothstep(12.,60.,away));a*=1.-.72*split;
        a=mix(a,vec3(.33,.27,.19)*(.7+.6*f2.a),smoothstep(.10,.0,e+.12*(g3.a-.5))*.55);a=mix(a,vec3(.13,.055,.022),smoothstep(.45,.75,g1.a*.5+run.a*.5+(vT.z-.4)*.7)*.55);col=a;nl=normalize(n-(f1.xyz*.20+f2.xyz*.16)+t1.xyz*.25);gloss=.05;}
      else if(s==13){float k=1.-smoothstep(10.,24.,away),tw=sin(vQ.y*60.+vQ.x*18.),ff=G(vP*3.,.5,w*3.).a;col=mix(vec3(.080,.055,.030),vec3(.33,.245,.140),clamp(.5+.4*tw*k+1.1*(ff-.5),0.,1.));nl=normalize(n+vec3(0.,.35*cos(vQ.y*60.+vQ.x*18.)*k,0.));}
      else if(s==19){if(e<.10*max(0.,g3.a-.35)+.05*(g4.a-.3))discard;float wv=.5+.5*sin(vQ.x*190.)*sin(vQ.y*190.);col=mix(vec3(.085,.014,.010),vec3(.36,.050,.030),clamp(g2.a*.9+.25*(g3.a-.5),0.,1.))*mix(1.,.75+.4*wv,1.-smoothstep(4.,10.,away));col=mix(col,vec3(.20,.13,.09),smoothstep(.52,.70,g1.a*.5+g2.a*.5)*.6);nl=normalize(n-g2.xyz*.15);}
      else if(s==20){float cr=smoothstep(.040,.0,abs(g2.a-.5))*.55+smoothstep(.030,.0,abs(g1.a-.5))*.5;col=mix(vec3(.17,.100,.052),vec3(.45,.30,.170),clamp(g2.a*.65+t1.w*1.1-.18,0.,1.))*(.55+.8*g3.a)*(1.-min(.8,cr));nl=normalize(n+t1.xyz*2.4-g3.xyz*.45-g2.xyz*.30);}
      else if(s==21){   // a stripe of the enemy's red, half gone
        vec3 a=mix(vec3(.045,.050,.046),vec3(.12,.120,.10),g3.a);float pt=smoothstep(.45,.57,g2.a*.55+g3.a*.3+.15*g1.a+.06);col=mix(a,mix(vec3(.15,.020,.014),vec3(.32,.050,.028),g3.a),pt);
        float rr=smoothstep(.50,.68,g1.a*.35+run.a*.45+g2.a*.2+.05);col=mix(col,vec3(.16,.070,.028)*(.6+.9*t1.w),rr*.60);gloss=.18*(1.-rr);nl=normalize(n-(g3.xyz*.12+g4.xyz*.08)+t1.xyz*.35);}
      else if(s==4){   // brass: dull and brown, bright along the edges
        col=mix(vec3(.105,.058,.018),vec3(.50,.315,.095),clamp(.35+id*.35+.9*(g3.a-.5)+.5*(g4.a-.5),0.,1.));float gr=smoothstep(.56,.72,g2.a*.6+g1.a*.4);col=mix(col,vec3(.060,.080,.050),gr*.45);gloss=.95*(1.-.6*gr);bare=1.-gr;tint=vec3(1.,.74,.36);nl=normalize(n-g4.xyz*.10);}
      else if(s==5){   // the glass: rings cut into it, the fire behind; into its light nobody can look
        vec2 c=vP.xy/.62;float r=length(c),look=max(0.,dot(to,beam)),ring=.5+.5*sin(r*58.);vec3 C=mix(vec3(1.,.84,.56),vec3(1.,.03,.006),red);
        emit=C*glow*((.16+.30*ring)*(1.-.35*r)+(1.7*exp(-r*r*9.)+.45)*(.16+5.5*pow(look,9.)))*(1.-.5*smoothstep(.88,1.,r));col=vec3(.030,.038,.038);gloss=.95;bare=.2;nl=normalize(n+vec3(c*.12*(ring-.5),0.));
        if(crack>0.){vec2 q=c-vec2(.17,.12);float l=length(q),a=atan(q.y,q.x)/6.2832,k=floor(a*13.),web=min(abs(fract(a*13.+.3*sin(l*11.+k))-.5)*l*2.2,abs(fract(l*3.1+.35*fract(sin(k*37.7)*91.7))-.5)*.32);float ln=1.-smoothstep(.006,.022,web);bool gone=fract(sin(k*12.98+floor(l*3.1+.35*fract(sin(k*37.7)*91.7))*78.2)*437.5)<.42*crack||l<.14;emit*=gone?.35:1.;if(gone){col=vec3(.006);gloss=0.;}col=mix(col,vec3(.55,.60,.58),ln*(gone?.0:1.));gloss*=1.-ln;}}
      else if(s==6){   // a lid of red glass
        float look=max(0.,dot(to,beam)),r=length(vP.xy);col=mix(vec3(.075,.004,.003),vec3(.20,.014,.010),g3.a);gloss=.8;bare=0.;emit=(vec3(1.,.012,.003)*(.34+.40*g2.a+(1.5*exp(-pow(abs(vP.x)-.72,2.)*6.-vP.y*vP.y*6.)+.3)*(.45+2.6*pow(look,7.)))+vec3(1.,.20,.06)*exp(-pow(abs(vP.x)-.72,2.)*42.-vP.y*vP.y*42.)*(.5+4.*pow(look,9.)))*glow*red+vec3(.30,.012,.006)*glow*(1.-red)*.05*(.5+g2.a);col*=mix(.45,1.,red);nl=normalize(n-g3.xyz*.08);}
      else if(s==7){   // the barrel, black with soot, glowing from its shots
        col=mix(vec3(.020,.020,.021),vec3(.070,.066,.062),g3.a);gloss=.35;bare=.7;tint=vec3(.5);float h=heat*smoothstep(1.45,1.9,vP.z)*(.7+.5*g3.a);emit=mix(vec3(.55,.03,.0),vec3(2.6,.75,.14),h)*h*h*1.7;nl=normalize(n-g4.xyz*.15);}
      else if(s==8){emit=id>1.5?vec3(1.,.52,.17)*2.4:mix(vec3(1.,.70,.36),vec3(1.,.12,.03),red)*glow*1.5;col=vec3(.01);}
      if(s<4){float m=smoothstep(.55,.70,g1.a*.40+g2.a*.38+fr*.45+.30*max(0.,up)-.075)*(1.-step(2.5,vB))*(s==2?.75:1.);vec3 M=mix(vec3(.020,.034,.010),vec3(.078,.092,.030),clamp(g3.a*.7+g4.a*.5-.1,0.,1.))*(.7+.6*g2.a);col=mix(col,M,m*.95);gloss*=1.-m;bare*=1.-m;nl=normalize(mix(nl,normalize(n-g3.xyz*.5-g4.xyz*.35),m));}
      col*=mix(1.,.46+1.30*t2.w,hither);nl=normalize(nl+t2.xyz*.75*hither);if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);
      // Its own light on what is round the glass: the mouth, the brow, the lids, the plates before the gun.
      vec3 warm=mix(vec3(1.,.80,.50),vec3(1.,.035,.008),red);emit+=col*warm*glow*vT.w*(s==6?.10+1.9*red:1.9+.7*red);
      // The small lamp at its belt.
      {float d=dot(vL,vL);if(d<20.)emit+=col*vec3(1.,.64,.34)*(1.-d/20.)*1.15/(1.+d*1.3)*max(0.,dot(nl,vL)/sqrt(d+.01)*.75+.25);}`;
  // ---------- on the walking giant ----------
  const BIG=HEAD+`uniform sampler2D nearMap;uniform mat4 nearMat;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/12.;}
    void main(){${BODY}
      float k=sunny(n),sk=mix(.10,1.,open);vec3 c=col*giantLight(vW,nl,sk,k)*mix(1.,1.12,smoothstep(.3,.0,night)),r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.),ry=smoothstep(-.35,.6,r.y),sp=max(0.,dot(r,sun));
      c+=gloss*(mix(vec3(.12,.11,.08)*day,skyCol*1.05,ry)*mix(tint*.22,vec3(.55),fz)*sk*.62+tint*sunCol*k*(.045*pow(sp,5.)+.30*pow(sp,30.)));gl_FragColor=vec4(show(air(c,vW)+emit),1.);}`;
  // ---------- in its room (kit-sky.js) ----------
  const ROOM=HEAD+`void main(){${BODY}
      vec3 c=shine(vW,nl,to,col*.56,mix(.93,.36,gloss),.60*gloss*bare,open,sunlit(vW,n));gl_FragColor=vec4(develop(air(c,vW)+emit),1.);}`;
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
    if(level.world){const {world,cubes}=level.world,U=cubes.U,m=world.shader({side:THREE.DoubleSide,uniforms:{...own,here:U.here,eyeW:U.eyeW,colorMap:U.colorMap,rockNormal:U.rockNormal,nearMap:U.nearMap,nearMat:U.nearMat,dotAt:U.dotAt},vertexShader:PLACE+'uniform mat4 here;varying vec3 vF,vW,vN;void main(){vec3 P,N;skin(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*N;vL=mat3(here)*mat3(modelMatrix)*(WICK-P);gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:BIG});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return {skin:m,depth};}
    const sky=level.outside.sky,U=sky.U;return {depth,skin:new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,...own,grainMap:{value:grain()},dotAt:level.outside.dotAt},vertexShader:PLACE+'varying vec3 vF,vW,vN;void main(){vec3 P,N;skin(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=vW=f.xyz;vN=mat3(modelMatrix)*N;vL=mat3(modelMatrix)*(WICK-P);gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:'precision highp sampler3D;uniform sampler3D grainMap;\n'+sky.glsl+ROOM})};
  }
  const geometry=b=>{const g=new THREE.BufferGeometry();for(const [n,a,k] of [['position',b.P,3],['normal',b.N,3],['q',b.Q,4],['tell',b.T,4],['bone',b.K,2]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));g.setIndex(new THREE.BufferAttribute(b.P.length/3>65535?new Uint32Array(b.I):new Uint16Array(b.I),1));return g;};
  const list=(n,f)=>({value:Array.from({length:n},f)}),uniforms=()=>({bones:list(BONES,()=>new THREE.Matrix4()),line:list(BELT,()=>new THREE.Vector4()),lie:list(BELT,()=>new THREE.Vector4(1,0,0,0)),hurt:list(BONES,()=>0),beam:{value:new THREE.Vector3(0,0,1)},clock:{value:0},feed:{value:0},heat:{value:0},glow:{value:0},red:{value:0},crack:{value:0}});
  // Into the level: the mesh and its shadow. -> put(matrix or null): where it is now.
  function hang(scene,level,g,own){
    const m=materials(level,own),mesh=new THREE.Mesh(g,m.skin);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.name='watch lamp';scene.add(mesh);let twin=null;
    if(level.world){twin=new THREE.Mesh(g,m.depth);twin.frustumCulled=false;twin.matrixAutoUpdate=false;twin.visible=false;level.world.cubes.shades.add(twin);}else{const c=level.outside.sky.cast(mesh);c.material=m.depth;}
    return {mesh,put(M){mesh.visible=!!M;if(twin)twin.visible=!!M;if(!M)return;mesh.matrix.copy(M);mesh.matrixWorldNeedsUpdate=true;if(twin){twin.matrix.copy(M);twin.matrixWorldNeedsUpdate=true;}}};
  }
  return {materials,geometry,uniforms,hang,grain};
})();


// ==================== what its light does ====================
// lampLight: the light of the two lamps nearest to you falls on the rock and on all that is lit as the rock is: one more light in those shaders (into: put in as the level is made, only where there is such a lamp), its shadows from lampEye's map: no picture is drawn for them. Dust: the same light in the air (lampLook).
const lampLight=(()=>{
  const TWO=2,R=lampRules;
  // light(p): how much of its light comes to p (0..1): inside its column, nothing between. p, everything here: the lamp's own metres.
  const COLUMN=`float lampRim(vec3 q,vec3 T){float z=dot(q,T);if(z<.3)return 9.;return length(q-T*z)/(${R.WIDTH}+${R.SPREAD}*z);}
    float lampFar(sampler2D S,ivec2 k){k=clamp(k,ivec2(0),textureSize(S,0)-1);float d=texelFetch(S,k,0).r;return d>0.?d:1e3;}
    vec2 lampCell(vec3 d,sampler2D S){return vec2((atan(d.x,d.z)+${(156*Math.PI/180).toFixed(6)}),(asin(clamp(d.y,-1.,1.))+${(80*Math.PI/180).toFixed(6)}))/${(.4*Math.PI/180).toFixed(8)};}
    float lampOpen(sampler2D S,vec3 q,float l,float give){vec2 c=lampCell(q/l,S)-.5,i=floor(c),f=c-i;ivec2 k=ivec2(i);vec4 s=step(vec4(l-give),vec4(lampFar(S,k),lampFar(S,k+ivec2(1,0)),lampFar(S,k+ivec2(0,1)),lampFar(S,k+ivec2(1,1))));return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);}
`;
  const FALLS=`uniform mat4 lampM[${TWO}];uniform vec4 lampP[${TWO}],lampO[${TWO}];uniform vec3 lampT[${TWO}],lampC[${TWO}];uniform sampler2D lampS0,lampS1;
    ${COLUMN}
    vec3 watchOne(vec3 p,vec3 N,mat4 M,vec4 P,vec4 O,vec3 T,vec3 C,sampler2D S){
      if(O.w<=0.)return vec3(0.);vec3 a=(M*vec4(p,1.)).xyz,q=a-P.xyz,n=normalize(mat3(M)*N);
      // (The small lamp at its belt, near it only; no shadow.)
      vec3 g=vec3(${lampForm.WICK.map(v=>v.toFixed(3))})-a,few=vec3(0.);float e=dot(g,g);if(e<20.)few=vec3(1.,.62,.31)*(1.-e/20.)*2.2/(1.+e*1.1)*max(0.,dot(n,g)/sqrt(e+.01)*.85+.15);
      if(P.w<=0.)return few;float r=lampRim(q,T);if(r>1.25)return few;vec3 o=a-O.xyz;float l=length(o),nl=dot(n,-o/l);
      // (Its rim is sharp, a brighter ring just within, streaks from the cut glass; a little of it strays.)
      float k=smoothstep(1.03,.96,r)*(.62+.38*smoothstep(.2,1.,r)*smoothstep(1.,.93,r)+.55*exp(-r*r*5.)+.06*sin(r*34.))+.035*smoothstep(1.25,1.,r);
      float s=lampOpen(S,o,l,.10+l*.0075*min(5.,sqrt(max(0.,1.-nl*nl))/max(.12,nl)));
      return few+C*P.w*k*s*(max(0.,nl)*.86+.14*step(0.,nl+.3))*(18./(18.+l*.55));
    }
    vec3 watch(vec3 p,vec3 N){return watchOne(p,N,lampM[0],lampP[0],lampO[0],lampT[0],lampC[0],lampS0)+watchOne(p,N,lampM[1],lampP[1],lampO[1],lampT[1],lampC[1],lampS1);}
`;
  // BEAM: on him the edge of a shadow is looked up softly, in 16 places of its map in place of 4: his rock bends away from the lamp, and there each place of the map was a tooth as long as a hand, a saw all along the edge.
  const SOFT=`float lampSoft(sampler2D S,vec3 q,float l,float give){vec2 c=lampCell(q/l,S)-.5,i=floor(c),f=c-i,g=1.-f;ivec2 k=ivec2(i);
      vec4 X=vec4(g.x*g.x*g.x,4.+3.*f.x*f.x*(f.x-2.),4.+3.*g.x*g.x*(g.x-2.),f.x*f.x*f.x)/6.,Y=vec4(g.y*g.y*g.y,4.+3.*f.y*f.y*(f.y-2.),4.+3.*g.y*g.y*(g.y-2.),f.y*f.y*f.y)/6.;
      float s=0.;for(int b=0;b<4;b++){float r=0.;for(int a=0;a<4;a++)r+=X[a]*step(l-give,lampFar(S,k+ivec2(a-1,b-1)));s+=Y[b]*r;}return s;}
    `,SOFTLY=FALLS.replace('vec3 watchOne(',()=>SOFT+'vec3 watchOne(').replace('float s=lampOpen(','float s=lampSoft(');
  const V3=()=>new THREE.Vector3(),make=()=>{const blank=new THREE.DataTexture(new Float32Array([1e3]),1,1,THREE.RedFormat,THREE.FloatType);blank.needsUpdate=true;return {lampM:{value:[new THREE.Matrix4(),new THREE.Matrix4()]},lampP:{value:[new THREE.Vector4(),new THREE.Vector4()]},lampO:{value:[new THREE.Vector4(),new THREE.Vector4()]},lampT:{value:[V3(),V3()]},lampC:{value:[V3(),V3()]},lampS0:{value:blank},lampS1:{value:blank}};};
  let U=null,near=null,lit=0;
  // In its room: sky.glsl's lamps (kit-sky.js); on him: giantLight (night.js).
  const ROOM='vec3 lamps(vec3 p,vec3 N){vec3 c=vec3(0.);',HIM='vec3 giantLight(vec3 p,vec3 n,float open,float seen){',ROCK='gl_FragColor=vec4(show(air(seen,vW)+shines';// BEAM: ROCK: the last line of his own rock near you (giant.js): it has a sum of its own, without giantLight: not one ray of the lamp fell on it
  // BEAM: how much of it there is on him. Its strength (colour, below) is made for its own room: a dark rock (of what falls on it 4 % comes back) by night. What is on him sends back two to ten times as much, by day the sun is there, too, and by night his eye opens (night.js, eyeWide): all of it burned to white. Red stays strong: it is the sign, and red alone does not burn.
  const HIS=(red,N)=>{const k=N.night.value,w=.14+.20*k;return (w+(.60-w)*red)/N.eyeWide.value;};
  function into(scene,level){
    const falls=level.world?SOFTLY:FALLS;U=U||make();/* BEAM: (his rock is one for all his parts, and keeps what it was given) */let n=0;const seen=new Set(),put=m=>{if(!m||seen.has(m)||!m.isShaderMaterial||/uniform mat4 lampM/.test(m.fragmentShader))return;seen.add(m);const f=m.fragmentShader;
      if(f.includes(ROOM))m.fragmentShader=f.replace(ROOM,falls+'vec3 lamps(vec3 p,vec3 N){vec3 c=watch(p,N);');
      else if(f.includes(HIM)&&f.split('giantLight(').length>2){const i=f.indexOf(HIM),j=f.indexOf('if(night>0.)l+=',i);if(j<0)return;m.fragmentShader=f.slice(0,i)+falls+f.slice(i,j)+'l+=watch(p,n);'+f.slice(j);}
      else if(f.includes(ROCK)&&f.split('void main(){').length===2)m.fragmentShader=f.replace('void main(){',()=>falls+'void main(){').replace(ROCK,()=>'seen+=col*watch(vW,N)*mix(.45,1.,open);'+ROCK);/* BEAM */
      else return;Object.assign(m.uniforms,U);m.needsUpdate=true;n++;};
    scene.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])put(m);});const K=level.world&&level.world.cubes;if(K){for(const m of [K.mat,K.fast&&K.fast.mat])put(m);Object.assign(K.U,U);}/* BEAM: his rock near you: it is put into the scene later. K.U: who makes something of its text later (the walls of the listener's den) finds the lamp's numbers there, too */return lampLight.count=n;
  }
  // The colour of its light: white fire, or through the red glass; how strong.
  const colour=(S,o)=>o.set(1,.80+(.052-.80)*S.red,.50+(.014-.50)*S.red).multiplyScalar(21-13*S.red);
  // BEAM: your frame -> his world, as this picture is going to have it (full-room.js, paint, works it out after this: cubes.U.here is still the last picture's; while he takes a step the light lay metres beside its beam).
  const H4=new (typeof THREE!=='undefined'?THREE.Matrix4:Object)(),here=B=>{B.now();return H4.makeTranslation(0,0,B.S.along).multiply(B.frame());};
  const M4=new (typeof THREE!=='undefined'?THREE.Matrix4:Object)(),v=typeof THREE!=='undefined'?V3():null;
  function view(camera,level,all,part,on){
    if(!U)return;const l=[...all];if(l.length>TWO){for(const b of l)b.off=b.look?v.copy(b.look.at).distanceTo(camera.position):1e9;l.sort((a,b)=>a.off-b.off);}lit=0;
    for(let i=0;i<TWO;i++){const b=l[i],s=b&&b.S;if(!b||!b.look||!b.eye||!on){U.lampP.value[i].w=U.lampO.value[i].w=0;continue;}
      const q=b.look;if(!b.map){const e=b.eye;b.map=new THREE.DataTexture(e.D,e.NU,e.NV,THREE.RedFormat,THREE.FloatType);b.map.needsUpdate=true;e.dirty=false;b.sent=0;}else if(b.eye.dirty&&++b.sent>(b.ahead===null?3:10)){b.sent=0;b.eye.dirty=false;b.map.needsUpdate=true;}
      U['lampS'+i].value=b.map;M4.copy(q.A);if(level.world)M4.premultiply(here(level.body));U.lampM.value[i].copy(M4).invert();const P=q.head;U.lampP.value[i].set(P.x,P.y,P.z,s.glow<.01?0:q.shine);U.lampO.value[i].set(...s.P,1);U.lampT.value[i].copy(q.D);colour(s,U.lampC.value[i]);if(level.world)U.lampC.value[i].multiplyScalar(HIS(s.red,level.world.world.night.uniforms));/* BEAM */
      // In its light your hands are lit, too.
      const c=v.copy(camera.position).applyMatrix4(q.back),k=R.inLight([P.x,P.y,P.z],[q.D.x,q.D.y,q.D.z],[c.x,c.y,c.z]);if(k<1.1&&q.open)lit=Math.max(lit,q.shine*Math.min(1,(1.1-k)*5));}
    if(typeof shaders!=='undefined'&&shaders.uniforms&&shaders.uniforms.handLight){near=near||V3();const s=l[0]&&l[0].S,r=s?s.red:0;near.lerp(v.set(1.25*lit,(1.12-.80*r)*lit,(.92-.75*r)*lit),.3);}// (BEAM: hands, below, lays it on them)
  }
  // BEAM: h: the light of the place on your hands: as bright as the lamp makes them, and where it is bright already (by day) plainly brighter and warmer than beside its light. Once a picture (hand-light.js).
  const hands=h=>{if(near)h.set(Math.max(h.x*(1+.50*near.x),near.x),Math.max(h.y*(1+.40*near.y),near.y),Math.max(h.z*(1+.14*near.z),near.z));};
  const off=()=>{if(U)for(let i=0;i<TWO;i++)U.lampP.value[i].w=U.lampO.value[i].w=0;if(near)near.set(0,0,0);};// BEAM: its part of him is taken away (veteran-layers.js): no light stays behind on his rock
  return {TWO,COLUMN,FALLS,into,view,colour,hands,off,get U(){return U;},count:0};
})();

// ==================== one of them, each picture ====================
function lampLook(scene,level,b){
  const R=lampRules,{BONE,CART,BELT,SPAN}=lampForm,{sin,cos,exp,min,max,hypot,PI,abs,floor,random}=Math,V3=THREE.Vector3,V4=THREE.Vector4,M4=THREE.Matrix4,ease=R.ease,J=b.S.j,form=lampForm(b.out,J.C[2]),own=lampSkin.uniforms(),M=own.bones.value,hung=lampSkin.hang(scene,level,lampSkin.geometry(form),own);
  const base=new M4().makeBasis(new V3(...b.X),new V3(...b.Y),new V3(...b.Z)).setPosition(...b.at),A=new M4(),back=new M4(),T=new M4(),x=new V3(),y=new V3(),z=new V3(),c=new V3(),e=new V3(),set=(m,X,Y,Z,p)=>m.makeBasis(x.set(...X),y.set(...Y),z.set(...Z)).setPosition(p[0],p[1],p[2]),{plus,unit,cross,dot}=R;
  const look={view,tell,mesh:hung.mesh,own,A,back,head:new V3(...b.S.P),D:new V3(0,0,1),shine:1,open:false,at:new V3(),triangles:form.I.length/3,corners:form.P.length/3};
  // ---------- how it hangs: a great weight at the end of a long neck ----------
  // off: how far its head has swung out of its place (m), v: how fast. It leans towards whom it has, gives way when it turns and when it shoots, sinks when it is blind.
  let off=[0,0,0],v=[0,0,0],was=null,lid=0,lidV=0,crack=0,clock=0,feed=0,extra=0,shot=0,spin=0,pulled=0,tornAt=-1;
  function swing(S,dt){
    const D=R.way(S.yaw,S.pitch),lean=S.st==='sign'||S.st==='fires'||S.st==='bell'?.42*ease(0,.35,S.st==='sign'||S.st==='bell'?S.t:1):S.st==='seek'?.16:0,down=S.st==='dark'?-.42*ease(.6,2.2,S.t)*(1-ease(R.DARK-R.FLICK,R.DARK,S.t)):0,to=[D[0]*lean,-.55*lean+down+.025*sin(clock*.9),D[2]*lean];
    const n=max(1,Math.ceil(dt*120)),h=dt/n,X=[cos(S.yaw),0,-sin(S.yaw)],turn=was?S.vy-was[0]:0,nod=was?S.vp-was[1]:0;was=[S.vy,S.vp];v=plus(plus(v,X,-turn*.20),[0,1,0],-nod*.16);if(b.pull)v=plus(v,b.pull,dt*.10);
    for(let i=0;i<n;i++)for(let k=0;k<3;k++){v[k]+=(46*(to[k]-off[k])-2.5*v[k])*h;off[k]+=v[k]*h;}const l=hypot(...off);if(l>.9)off=off.map(q=>q*.9/l);
  }
  // An arm along itself from a to e.
  const arm=(m,a,e,long)=>{const d=plus(e,a,-1),l=hypot(...d),Z=d.map(q=>q/l),X=unit(plus([1,0,0],Z,-Z[0])),Y=cross(Z,X);set(m,X,Y,Z.map(q=>q*l/long),a);},L1=R.far(J.A,J.B),L2=R.far(J.B,J.C),W=new V3(),spot=(m,p)=>{W.set(...p).applyMatrix4(m);return [W.x,W.y,W.z];};
  // ---------- its belt: a chain of BELT points that hangs and swings (its own metres) ----------
  const K1=9,K2=24,side=b.S.path.knots.reduce((s,k)=>s+k.p[0],0)<0?-1:1;let P=null,Q=null,free=[0,0,0,0];
  function belt(S,dt){
    const pins=[[0,pulled?(tornAt<0&&pulled<.25?[1.35,.55,1.35]:[1.42,-.34,1.02]):[1.05,-.12,.50]],[K1,spot(M[BONE.low],[.46,.13,2.02])],[K2,spot(M[BONE.high],[.46,.13,L2*.60])],[BELT-1,spot(M[BONE.gun],[.33,.10,.02])]],torn=tornAt>=0;
    if(!P){P=[];for(let k=0;k<3;k++){const [i,a]=pins[k],[j,e]=pins[k+1];for(let m=i;m<(k===2?j+1:j);m++){const f=(m-i)/(j-i);P.push([a[0]+(e[0]-a[0])*f,a[1]+(e[1]-a[1])*f-.6*sin(f*PI)*(k===2?2:.4),a[2]+(e[2]-a[2])*f-(k===2?.5*sin(f*PI):0)]);}}Q=P.map(p=>[...p]);for(let i=0;i<90;i++)go(1/60);}
    function go(h){
      for(let i=0;i<BELT;i++){const p=P[i],q=Q[i];for(let k=0;k<3;k++){const d=(p[k]-q[k])*.985;q[k]=p[k];p[k]+=d+(k===1?-9.8*h*h:0);}}
      for(let n=0;n<14;n++){for(let i=1;i<BELT;i++){const a=P[i-1],e=P[i],d=[e[0]-a[0],e[1]-a[1],e[2]-a[2]],l=hypot(...d)||1e-6,g=(l-SPAN)/l*.5;for(let k=0;k<3;k++){a[k]+=d[k]*g;e[k]-=d[k]*g;}}for(let k=0;k<4;k++)if(!torn||tornAt<k*.13){const [i,p]=pins[k];P[i][0]=p[0];P[i][1]=p[1];P[i][2]=p[2];}}
      // (Not through the lamp, nor through the gun.)
      if(!torn)for(let i=K2+1;i<BELT-1;i++){const p=P[i],w=plus(p,[look.head.x,look.head.y,look.head.z],-1),f=[look.D.x,look.D.y,look.D.z],a=dot(w,f),o=plus(w,f,-a),l=hypot(...o);if(abs(a)<.95&&l<.95&&l>1e-3){const g=(.95-l)/l;for(let k=0;k<3;k++)p[k]+=o[k]*g*.5;}}
    }
    const n=max(1,min(4,Math.ceil(dt*60)));for(let i=0;i<n;i++)go(min(1/50,dt/n));const G=S.gun,on=torn&&tornAt>3.4?0:1;
    for(let i=0;i<BELT;i++){own.line.value[i].set(P[i][0],P[i][1],P[i][2],on);const f=ease(BELT-10,BELT-1,i);own.lie.value[i].set(side*(1-f)+G[0]*f,G[1]*f+.001,G[2]*f,0);}
  }
  // ---------- its light in the air ----------
  // The column of dust before the glass: how much of it one looks through, a dozen steps along the eye's ray, dark where something stands in its light. From inside it its far side is drawn.
  const LONG=R.FAR+4,air=new THREE.Mesh((()=>{const g=new THREE.BufferGeometry(),n=40,p=[],i=[];for(let k=0;k<n;k++){const a=k/n*2*PI;p.push(cos(a),sin(a),0,cos(a),sin(a),1);}for(let k=0;k<n;k++){const a=k*2,q=(k+1)%n*2;i.push(a,q,q+1,a,q+1,a+1);}p.push(0,0,0,0,0,1);for(let k=0;k<n;k++){const a=k*2,q=(k+1)%n*2;i.push(q,a,n*2,a+1,q+1,n*2+1);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(i);return g;})(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{own:{value:new M4()},eye:{value:new V3()},P:{value:new V3()},O:{value:new V3(...b.S.P)},T:{value:new V3(0,0,1)},X:{value:new V3()},Y:{value:new V3()},C:{value:new V3()},much:{value:0},clock:own.clock,S:{value:null},grainMap:{value:lampSkin.grain()}},
    vertexShader:`uniform mat4 own;uniform vec3 P,T,X,Y;varying vec3 vO;void main(){float z=mix(.62,${LONG.toFixed(1)},position.z);vO=P+T*z+(X*position.x+Y*position.y)*(${R.WIDTH}+${R.SPREAD}*z)*1.03;gl_Position=projectionMatrix*viewMatrix*own*vec4(vO,1.);}`,
    fragmentShader:`precision highp sampler3D;uniform sampler3D grainMap;uniform sampler2D S;uniform vec3 eye,P,O,T,C;uniform float much,clock;varying vec3 vO;${lampLight.COLUMN}
      void main(){vec3 d=normalize(vO-eye),o=eye-P;const float w=${R.WIDTH},k=${R.SPREAD};float oz=dot(o,T),dz=dot(d,T);vec3 op=o-T*oz,dp=d-T*dz;float a=dot(dp,dp)-k*k*dz*dz,b=dot(op,dp)-k*dz*(w+k*oz),c=dot(op,op)-(w+k*oz)*(w+k*oz),t0=0.,t1=90.;
        if(abs(a)>1e-5){float h=b*b-a*c;if(h<0.)discard;h=sqrt(h);float u=(-b-h)/a,v=(-b+h)/a;if(a>0.){t0=max(0.,u);t1=v;}else{float n=min(u,v),m=max(u,v);if(dz>0.){t0=max(0.,m);}else{t1=n;}if(c<0.){t0=0.;}}}
        float e0=(.64-oz)/dz,e1=(${LONG.toFixed(1)}-oz)/dz;t0=max(t0,min(e0,e1));t1=min(t1,max(e0,e1));if(t1<=t0)discard;
        float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),s=0.,D=(t1-t0)/12.;
        for(int i=0;i<12;i++){vec3 q=o+d*(t0+D*(float(i)+j)),g=q+P-O;float z=dot(q,T),l=length(g),r=length(q-T*z)/(w+k*z),open=step(l,lampFar(S,ivec2(lampCell(g/l,S))));if(open<.5)continue;
          vec3 m=q*.055+vec3(clock*.012,-clock*.006,clock*.009);float n=textureLod(grainMap,m,0.).a*.6+textureLod(grainMap,m*3.7+.4,0.).a*.4;
          s+=open*smoothstep(1.,.62,r)*(.55+.45*smoothstep(.4,.95,r))*(.25+2.2*smoothstep(.36,.72,n))*(w/(w+k*z))*exp(-z*.012);}
        float into=max(0.,-dz);s*=D*(1.7+2.0*pow(into,5.))*much;vec3 v=C*s*smoothstep(.0,2.2,t1);gl_FragColor=vec4(1.-exp(-v),1.);}`}));
  air.frustumCulled=false;air.renderOrder=6;air.visible=false;air.name='lamp dust';scene.add(air);
  // ---------- all that is quick: one mesh of QN squares: tracers, puffs, sparks, the fire at its muzzle, smoke, the glare of its glass ----------
  const QN=44,FX=['at','to','how'],fx=new THREE.Mesh((()=>{const g=new THREE.BufferGeometry(),p=[],n=[],i=[];for(let k=0;k<QN;k++){p.push(-1,-1,0,1,-1,0,1,1,0,-1,1,0);n.push(k,k,k,k);const a=k*4;i.push(a,a+1,a+2,a,a+2,a+3);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('nr',new THREE.Float32BufferAttribute(n,1));g.setIndex(i);return g;})(),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{...Object.fromEntries(FX.map(k=>[k,{value:Array.from({length:QN},()=>new V4())}])),light:{value:new V3(1,1,1)}},
    // at: where, w: what it is (0 none, 1 tracer, 2 puff, 3 sparks, 4 muzzle, 5 smoke, 6 glare); to: where it goes; how: age, dice, size, strength.
    vertexShader:`uniform vec4 at[${QN}],to[${QN}],how[${QN}];attribute float nr;varying vec2 u;varying vec4 h;varying float k,far,red;
      void main(){int i=int(nr+.5);vec4 a=at[i],b=to[i];h=how[i];k=a.w;u=position.xy;red=b.w;if(k<.5){gl_Position=vec4(2.,2.,2.,1.);far=1.;return;}
        if(k<1.5){vec3 d=b.xyz-a.xyz;float L=length(d);d/=L;float s=min(h.x*${R.SPEED.toFixed(1)}+3.,L),q=max(0.,s-h.z);vec3 p=a.xyz+d*mix(q,s,position.x*.5+.5),w=normalize(cross(d,cameraPosition-p)+vec3(1e-5));far=distance(p,cameraPosition);p+=w*position.y*(.028+far*.0017);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);return;}
        vec4 v=viewMatrix*vec4(a.xyz,1.);far=-v.z;
        if(k<2.5){v.z+=min(.6,far*.3);v.xy+=u*h.z*(.30+1.15*(1.-exp(-h.x*7.)));v.y-=.5*h.x*h.x;}
        else if(k<3.5){v.xyz*=1.-min(.5,.4/length(v.xyz));v.xy+=u*h.z;}
        else if(k<4.5){vec3 d=mat3(viewMatrix)*b.xyz;v.xyz+=d*h.z*.30;v.xyz*=1.-min(.3,.3/length(v.xyz));vec2 q=normalize(d.xy+vec2(1e-4,0.));float e=length(d.xy);vec2 c=u*h.z*vec2(1.+.9*e,1.);v.xy+=q*c.x+vec2(-q.y,q.x)*c.y;}
        else if(k<5.5){v.xy+=u*h.z*(.35+1.5*h.x);v.y+=.55*h.x;v.xy+=vec2(.35,.0)*h.x;}
        else{v.xyz*=1.-min(.6,1.2/length(v.xyz));v.xy+=u*h.z;}
        gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform vec3 light;varying vec2 u;varying vec4 h;varying float k,far,red;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+h.y)*43758.5);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+vec2(1.,1.)),f.x),f.y);}
      void main(){if(k<.5)discard;float r=length(u),t=h.x;
        if(k<1.5){float f=exp(-u.y*u.y*5.)*smoothstep(-1.,.55,u.x)*smoothstep(1.,.9,u.x)*smoothstep(.3,1.4,far)*h.w;gl_FragColor=vec4((vec3(1.,.50,.16)*f*1.5+vec3(1.,.9,.6)*exp(-u.y*u.y*26.)*smoothstep(-.2,.8,u.x)*f*1.6),0.);return;}
        if(k<2.5){float a=t/h.w,q=N(u*2.6/(1.+a*.4)+h.y)*.6+N(u*6.1+h.y*2.)*.4,o=(1.-smoothstep(.12,.85,r+(.5-q)*1.2))*(1.-smoothstep(.0,1.,a))*min(1.,.5+t*24.)*smoothstep(.4,2.2,far)*.72;if(o<.01||r>1.)discard;gl_FragColor=vec4(light*(.55+.6*q+.15*u.y)*o,o);return;}
        if(k<3.5){float f=exp(-r*r*70.)*exp(-t*20.)*2.6;for(int i=0;i<9;i++){float a=float(i)*2.4+h.y,v=.40+.55*fract(sin(float(i)*12.9+h.y)*43758.5),q=v*(1.-exp(-t*10.));vec2 d=vec2(cos(a),sin(a)),s=u-d*q+vec2(0.,t*t*3.4);float l=dot(s,d),w=length(s-d*l);f+=exp(-w*w*1300.)*smoothstep(-.28,.0,l)*(1.-smoothstep(.0,.03,l))*2.4;}gl_FragColor=vec4(vec3(1.,.58,.20)*f*(1.-smoothstep(.12,.24,t)),0.);return;}
        if(k<4.5){float a=atan(u.y,u.x),star=pow(abs(cos(a*2.5+h.y)),6.)*.55+pow(abs(cos(a*1.5+h.y*2.)),14.)*.6,q=N(u*5.+h.y*9.),e=length(u*vec2(.75,1.5)),f=exp(-r*r*34.)*4.+(1.-smoothstep(.15,.42+.45*star,e+(.5-q)*.35))*1.7+exp(-r*r*5.)*.22;f*=1.-smoothstep(.72,1.,r);gl_FragColor=vec4(vec3(1.,.62,.24)*f*h.w+vec3(.5,.5,.45)*max(0.,f-1.6)*h.w,0.);return;}
        if(k<5.5){float a=t/1.5,q=N(u*2.+h.y+t*.6)*.6+N(u*5.+h.y*3.-t*.5)*.4,o=(1.-smoothstep(.1,.95,r+(.5-q)*1.1))*(1.-smoothstep(.1,1.,a))*min(1.,t*7.)*.26*h.w;if(o<.004||r>1.)discard;gl_FragColor=vec4(light*(.7+.5*q)*o,o);return;}
        // (The glare: a hot middle, a wide halo, one long level streak, rays that turn slowly.)
        float a=atan(u.y,u.x),rays=pow(abs(sin(a*7.+h.y*.13)),18.)*.5+pow(abs(sin(a*4.-h.y*.09+1.)),30.)*.7,f=exp(-r*r*160.)*1.5+exp(-r*8.5)*.55+exp(-r*3.2)*.10+rays*exp(-r*6.5)*.28+exp(-u.y*u.y*2600.)*exp(-abs(u.x)*3.0)*.55;f*=(1.-smoothstep(.75,1.,r))*h.w;vec3 C=mix(vec3(1.,.84,.58),vec3(1.,.045,.012),red);gl_FragColor=vec4(1.-exp(-(C*f+mix(vec3(.55),vec3(.5,.12,.05),red)*exp(-r*r*420.)*h.w)),0.);}`}));
  fx.frustumCulled=false;fx.renderOrder=9;fx.name='lamp fire';scene.add(fx);
  const slots=Array.from({length:QN},()=>null);let turn=0;
  // at, to: its own metres; s: how long.
  const throws=(k,at,to,s,size=1,much=1)=>{let i=-1;for(let n=0;n<QN-1;n++){const j=1+(turn+n)%(QN-1);if(!slots[j]){i=j;break;}}if(i<0)i=1+turn%(QN-1);turn=i;slots[i]={k,at:[...at],to:to?[...to]:[0,0,0],t:0,s,size,much,dice:random()*9};},DIR=new Set([4]);
  function quick(dt,q){
    const u=fx.material.uniforms;let any=false;for(let i=0;i<QN;i++){const s=slots[i],a=u.at.value[i];if(!s){a.w=0;continue;}s.t+=dt;if(s.t>s.s){slots[i]=null;a.w=0;continue;}any=true;e.set(...s.at).applyMatrix4(A);a.set(e.x,e.y,e.z,s.k);if(DIR.has(s.k))e.set(...s.to).transformDirection(A);else e.set(...s.to).applyMatrix4(A);u.to.value[i].set(e.x,e.y,e.z,q);u.how.value[i].set(s.t,s.dice,s.size,s.much);}return any;
  }
  const night=()=>{const h=hung.mesh.material.uniforms.night;return h?h.value||0:level.dusk||0;};/* (his night: 0 .. 1) */
  let first=3,asked=0,glare=0;
  function view(camera,dt,part,on){
    const S=b.S;if(level.world&&(!part||!part.e||!on)){hung.put(null);air.visible=fx.visible=false;look.shine=0;return;}
    A.copy(base);if(part)A.premultiply(part.back);back.copy(A).invert();clock+=dt;own.clock.value=clock;swing(S,dt);
    // ---------- the neck, the fork, the head, the gun ----------
    const B1=plus(J.B,off,.42),C1=plus(J.C,off),P1=plus(J.P,off),rock=S.kick*(S.st==='dark'?.012:.007),yaw=S.yaw+rock*sin(clock*61),pitch=S.pitch+rock*cos(clock*53),{D,X,W}=R.axes(yaw,pitch);
    arm(M[BONE.low],J.A,B1,L1);arm(M[BONE.high],B1,C1,L2);M[BONE.yoke].makeRotationY(yaw).setPosition(...P1);set(M[BONE.head],X,W,D,P1);look.head.set(...P1);look.D.set(...D);
    const G=S.gun,gx=unit(plus(X,G,-dot(X,G))),gw=cross(G,gx),g0=plus(plus(P1,W,-R.GUN[0]),G,-.030*S.kick);set(M[BONE.gun],gx,gw,G,g0);set(M[BONE.barrel],gx,gw,G,plus(g0,G,-.085*S.kick));
    // Its lids fall shut, and spring back a little.
    const shut=S.red>.02&&(S.st==='sign'||S.st==='fires'||S.st==='bell')?1:0;lidV+=((shut-lid)*(shut?900:160)-lidV*(shut?18:16))*min(dt,1/60);lid+=lidV*min(dt,1/60);if(lid>1){lid=1;lidV*=-.30;}if(lid<0){lid=0;lidV*=-.3;}
    for(const s of [-1,1])M[s<0?BONE.left:BONE.right].copy(M[BONE.head]).multiply(T.makeTranslation(s*.74,0,.90)).multiply(new M4().makeRotationY(s*1.88*(1-lid)));
    // ---------- its belt ----------
    if(pulled&&!S.pulls&&!S.mute){pulled=0;tornAt=-1;P=null;}if(pulled)pulled+=dt;if(tornAt>=0)tornAt+=dt;feed+=(S.feed+extra-feed)*min(1,dt*26);own.feed.value=feed%1000;belt(S,min(dt,.05));
    // ---------- its light ----------
    const flick=S.st==='dark'?1:.95+.05*sin(clock*43)*sin(clock*29.3+1);look.shine=S.glow*flick*(S.st==='sign'&&S.t<.12?.55:1);own.glow.value=look.shine;own.red.value=min(1,S.red*1.05);own.heat.value=S.hot;crack=S.st==='dark'||S.smashed?1:0;own.crack.value=crack;own.beam.value.set(...D).transformDirection(A);if(level.world)own.beam.value.transformDirection(level.world.cubes.U.here.value);
    look.at.set(...P1).applyMatrix4(A);const eye=camera?c.copy(camera.position).applyMatrix4(back):c.set(0,0,30),E=[eye.x,eye.y,eye.z];
    {const u=air.material.uniforms;air.visible=look.shine>.02&&!!b.map;if(air.visible){u.own.value.copy(A);u.eye.value.set(...E);u.P.value.set(...P1);u.T.value.set(...D);u.X.value.set(...X);u.Y.value.set(...W);u.S.value=b.map;lampLight.colour(S,u.C.value).multiplyScalar(.0062*(1+2.2*S.red));u.much.value=look.shine*(1-.45*(1-night()));const q=R.inLight(P1,D,E);air.material.side=q<1.15&&dot(plus(E,P1,-1),D)<LONG+1?THREE.BackSide:THREE.FrontSide;}}
    // The glare: only from before it, and with nothing between.
    const w=plus(E,P1,-1),l=hypot(...w),face=max(0,dot(w,D)/l);if((asked-=dt)<=0){asked=.09;look.open=!!camera&&level.lamp.clear(b,camera.position);}glare+=((look.open?1:0)-glare)*min(1,dt*16);
    {const near=1/(1+l*.02),k=glare*look.shine*(.10*face**3+1.2*face**30+5.5*face**400*near);slots[0]=k>.004?{k:6,at:plus(P1,D,.72),to:[0,0,0],t:0,s:9,size:max(1.5,l*(.20+.22*face**60)*(1-.38*S.red)),much:k*(1-.30*S.red),dice:clock*6}:null;}
    const N=night();fx.material.uniforms.light.value.set(.92-.66*N,.82-.52*N,.70-.32*N).lerp(e.set(...(S.red>.5?[.75,.16,.10]:[.95,.82,.60])),S.st==='fires'||S.st==='bell'?.55*look.shine:.1);fx.visible=quick(dt,S.red)||first>0;
    if(first>0){first--;}
    hung.put(A);
  }
  function tell(v){
    if(v.type==='shot'){shot++;throws(1,v.at,v.to,max(.05,R.far(v.at,v.to)/R.SPEED),7+3*random(),1.25);throws(4,plus(v.at,v.dir,.02),v.dir,.045,1.25+.5*random(),1.15);if(shot%2===0)throws(5,plus(v.at,v.dir,.25),null,1.5,.75,1);
      // An empty case falls out of it.
      const f=level.lamp.S.fx;if(f){const Q=b.world(R.breech(b.S)),q={x:Q[0]-(level.body?level.body.S.at.x:0),y:Q[1]-(level.body?level.body.S.at.y:0),z:Q[2]-(level.body?level.body.S.at.z:0)};f.chips(q,{x:0,y:0,z:0},1,{size:.05,life:1.8,speed:1.2,tint:[.74,.52,.20]});}}
    else if(v.type==='land'){if(v.in==='rock'){throws(2,plus(v.at,v.n,.05),null,.75,.62+.3*random(),.75);}else if(v.in==='iron')throws(3,plus(v.at,v.dir,-.06),null,.24,1.0);else if(v.in==='wood')throws(2,plus(v.at,v.dir,-.05),null,.5,.35,.5);}
    else if(v.type==='rings')throws(3,v.at,null,.24,1.6);
    else if(v.type==='smash'){throws(3,v.at,null,.24,2.4);throws(2,v.at,null,.6,.7,.6);}
    else if(v.type==='belt')extra+=3;
    else if(v.type==='pull'){pulled=.001;extra+=2;}
    else if(v.type==='mute'){pulled=.001;tornAt=0;if(P)for(let i=0;i<K1;i++){Q[i][2]-=.10*(1-i/K1);Q[i][0]-=.05;}}
    else if(v.type==='again'){pulled=0;tornAt=-1;P=null;off=[0,0,0];v=[0,0,0];}
  }
  return look;
}
// ==================== what one hides behind ====================
// Edge on in his rock: a rib of his armour, beaten iron with a bright worn rim and three bands, high up a slit to look out by; or old boards, heavy planks on two beams, a few splinters off already: each burst leaves holes in them, the third is too much. One mesh for all; each its own bone.
const lampScaleForm=list=>{
  const {S,bag,plate,rod,dome,box,beam,iron,wood,hash}=lampForm,b=bag(),{min,max,cos,sin,floor,round}=Math,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  for(const [k,c] of list.entries()){
    b.bone=k%16;const L=c.l*2,H=c.h;// (x: through it, y: up, z: out of the rock; its middle 0)
    if(c.wood){
      const n=max(3,round(L/.40)),w=L/n;for(let i=0;i<n;i++){const z=-c.l+(i+.5)*w,t=hash(i,k,3),y0=-H/2-.10*hash(i,k,4),y1=H/2+.06-.30*hash(i,k,5)*(i===n-1?1.6:.6);beam(b,[(hash(i,k,6)-.5)*.03,y0,z],[(hash(i,k,7)-.5)*.03,y1,z+(hash(i,k,8)-.5)*.02],.15,w*.965,Z,S.WOOD,wood(.15+.7*t),{torn:.22,seed:k*7+i+30});}
      for(const y of [-.30,.30]){for(const s of [-1,1])beam(b,[s*.115,y*H,-c.l-.25],[s*.115,y*H+.03*s,c.l-.06],.09,.20,Y,S.WOOD,wood(.4+.2*s),{torn:.08,seed:k+3});for(let i=0;i<n;i++)for(const s of [-1,1])dome(b,[s*.165,y*H,-c.l+(i+.5)*w],[s,0,0],.035,.028,S.DARK,iron(.4,.8),6);}
      for(const s of [-1,1])beam(b,[s*.10,-H*.46,-c.l+.1],[s*.10,H*.40,c.l*.75],.05,.14,X,S.WOOD,wood(.5),{torn:.05,seed:k+9});box(b,[0,.42*H,c.l-.02],X,Y,Z,.21,.06,.10,S.IRON,iron(.4,.8));continue;
    }
    const at=(s1,t1)=>{const o=(1-s1)*L-c.l,v=(.5-t1)*H,torn=o>c.l-.45?.13*max(0,hash(floor((v+9)*2.7),k,3)-.30):0,bow=.10*cos(o/L*3)-.05;return [[.04+bow*.7,v*(1-.05*max(0,o)/c.l)+.10*sin((o+c.l)/L*3.1),o-torn],o,v,min(c.l-o,t1*H,(1-t1)*H)];};
    // In strips round the slit.
    const eye=H/2-.42,hole=[.20,.60,.5-(eye+.10)/H,.5-(eye-.08)/H],ys=[0,hole[2],hole[3],1];for(let j=1;j<4;j++)for(const [a,e] of j===2?[[0,hole[0]],[hole[1],1]]:[[0,1]])plate(b,(s,t)=>at(a+(e-a)*s,ys[j-1]+(ys[j]-ys[j-1])*t),max(2,round((e-a)*13)),max(1,round((ys[j]-ys[j-1])*15)),.09,S.IRON,iron(.40+.1*(k%3),.5));
    for(const s of [-1,1])beam(b,[s*.055,-H*.47,c.l-.10],[s*.055,H*.47,c.l-.10],.035,.16,Z,S.BRONZE,[.5,.9,.12,0]);
    for(const y of [-.36,-.02,.42]){for(const s of [-1,1])rod(b,[[s*.075,y*H,-c.l-.1],[s*.085,y*H,c.l*.86]],.045,6,S.DARK,iron(.5,.5));for(const o of [-.45,.05,.55])for(const s of [-1,1])dome(b,[s*.10,y*H,o*c.l],[s,0,0],.065,.045,S.BRONZE,[.4,.8,.3,0],8);}
    box(b,[0,-H*.5-.02,-c.l*.35],X,Y,Z,.34,.20,1.0,S.DARK,iron(.4,.5));
  }
  b.bone=0;return b;
};
function lampScales(scene,level,list){
  const form=lampScaleForm(list),own=lampSkin.uniforms(),M=own.bones.value,hung=lampSkin.hang(scene,level,lampSkin.geometry(form),own),V=a=>new THREE.Vector3(...a),base=list.map(c=>new THREE.Matrix4().makeBasis(V(c.X),V([0,1,0]),V(c.N)).setPosition(...c.m)),T=new THREE.Matrix4(),I=new THREE.Matrix4(),{sin,exp}=Math;hung.mesh.name='to hide behind';
  function view(dt,part,on){
    if(level.world&&(!part||!part.e||!on))return hung.put(null);
    for(const [k,c] of list.entries()){const m=M[k%16].copy(base[k]);own.hurt.value[k%16]=c.wood?c.hits:0;
      if(c.off){if(c.t>3){m.makeScale(0,0,0);continue;}m.premultiply(T.makeTranslation(c.N[0]*c.t*1.8,-10*c.t*c.t,c.N[2]*c.t*1.8)).multiply(T.makeRotationX(c.t*2.6)).multiply(T.makeRotationY(c.t*1.7));continue;}
      // (Struck it shivers; boards lean over a little more with each burst.)
      const a=(c.t<.7?(c.wood?.035:.015)*exp(-c.t*8)*sin(c.t*60):0)+(c.wood?.05*c.hits*(1-exp(-c.t*5)):0);if(a)m.multiply(T.makeTranslation(0,0,-c.l)).multiply(new THREE.Matrix4().makeRotationX(a)).multiply(T.makeTranslation(0,0,c.l));}
    hung.put(part?part.back:I);
  }
  return {view,mesh:hung.mesh,triangles:form.I.length/3};
}
if(typeof module!=='undefined')module.exports={lampForm,lampScaleForm};
