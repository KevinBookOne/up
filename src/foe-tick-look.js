'use strict';
// HOW THE IRON TICK LOOKS (foe-tick.js; browser only but for tickForm): a shell of beaten plates, some still in the enemy's red, four hooks, three short barrels under one slit of light: as in its picture (docs/concepts/giant-veteran/enemies, Gun C). One mesh for all of it, its arrows too, drawn at once; every part of it has a place of its own (bones).
// tickForm(): its triangles, in the units of its model (tickRules.BIG metres each), the same for all of them. tickLook(scene, level, b): one of them in a level: lit as his rock is on the walking giant (world.shader), as his parts are in its room (kit-sky.js); its smoke, sparks, light.
const tickForm=(()=>{
  const {sin,cos,abs,max,min,floor,round,hypot,PI,ceil,sqrt,pow}=Math,TAU=PI*2,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=tickRules.cross,unit=tickRules.unit,mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mix=(a,b,k)=>a+(b-a)*k;
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // What a point is made of; which bone it goes with. (up, low, tip: a leg's thigh, its hook, the end of that; front, back: an arrow, in two halves.)
  const S={IRON:0,DARK:1,BRONZE:3,FRESH:5/* where iron has just broken */,ROPE:13,GLOW:15,FUSE:16,CLOTH:19,PAINT:21},BONE={hull:0,snout:1,over:2,under:3,up:4,low:8,tip:12,front:16,back:19,flag:22,chip:23/* three splinters of a hook */,N:26};
  const bag=()=>({P:[],N:[],Q:[],T:[],I:[],K:[],bone:0,more:0});
  const v=(b,p,n,q,t)=>{b.P.push(p[0],p[1],p[2]);b.N.push(n[0],n[1],n[2]);b.Q.push(q[0],q[1],q[2],q[3]);b.T.push(t[0],t[1],t[2],t[3]);b.K.push(b.bone,b.more);return b.P.length/3-1;},f=(b,i,j,k)=>{b.I.push(i,j,k);};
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
  // (Round, of dark iron whatever it holds, its top rubbed bright: q.x: 0 there, 1 at its foot. No moss: tell.w. The ring of dirt about it: the shader, on the plate.)
  function dome(b,c,z,r,h){const n=r>.042?16:r>.035?10:7,x=unit(cross(abs(z[1])>.9?X:Y,z)),y=cross(z,x),id=.25+.5*hash(c[0]*97,c[1]*89,c[2]*83),R=[[1.05,-.12,.28,.75],[.76,.74,1,.35]].map(([q,k,o,wet])=>Array.from({length:n},(_,m)=>{const a=m/n*TAU,d=add(mul(x,cos(a)),y,sin(a));return v(b,add(add(c,d,r*q),z,h*k),unit(add(mul(d,q*q),z,k*1.05)),[q,k,.5,S.DARK],[id,o,wet,-.6]);})),top=v(b,add(c,z,h),z,[0,1,.5,S.DARK],[id,1,.1,-.6]);
    for(let m=0;m<n;m++){const e=(m+1)%n;f(b,R[0][m],R[0][e],R[1][m]);f(b,R[1][m],R[0][e],R[1][e]);f(b,R[1][m],R[1][e],top);}}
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
  // A curved plate of iron: at(s, t) -> [place, x, y, e: how far from its edge]; its front looks the way (right x down).
  function plate(b,at,nx,ny,thick,stuff,t){
    const G=[],m=nx+1;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)G.push(at(i/nx,j/ny));const p=(i,j)=>G[max(0,min(ny,j))*m+max(0,min(nx,i))][0],nor=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)nor.push(unit(cross(sub(p(i+1,j),p(i-1,j)),sub(p(i,j+1),p(i,j-1)))));
    const A=[],C=[];G.forEach((g,k)=>{const n=nor[k];A.push(v(b,g[0],n,[g[1],g[2],g[3],stuff],t));C.push(v(b,add(g[0],n,-thick),mul(n,-1),[g[1],g[2],g[3]+.3,stuff],[t[0],t[1]*.6,min(1,t[2]+.25),0]));});for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*m+i,c=a+1,d=a+m,e=d+1;f(b,A[a],A[c],A[e]);f(b,A[a],A[e],A[d]);f(b,C[a],C[e],C[c]);f(b,C[a],C[d],C[e]);}
    const ring=[];for(let i=0;i<nx;i++)ring.push(i);for(let j=0;j<ny;j++)ring.push(j*m+nx);for(let i=nx;i>0;i--)ring.push(ny*m+i);for(let j=ny;j>0;j--)ring.push(j*m);for(let k=0;k<ring.length;k++){const a=ring[k],c=ring[(k+1)%ring.length],o=unit(cross(nor[a],sub(G[c][0],G[a][0]))),w=[a,c].map(g=>[v(b,G[g][0],o,[G[g][1],G[g][2],.02,stuff],t),v(b,add(G[g][0],nor[g],-thick),o,[G[g][1],G[g][2],.12,stuff],t)]);f(b,w[0][0],w[0][1],w[1][0]);f(b,w[1][0],w[0][1],w[1][1]);}
  }
  const iron=(id,r=.45,m=.15)=>[id,.95,r*.62,m],bronze=[.4,.95,.2,0],N=28,CUT=22;
  let made=null;
  function form(){
    const R=tickRules,b=bag(),on=(bone,g)=>{b.bone=bone;g();b.bone=0;},A=[1.28,.92,1.62],dome1=(a,h,k=1)=>[A[0]*cos(h)*sin(a)*k,A[1]*sin(h)*k,A[2]*cos(h)*cos(a)*k];
    // ---------- its shell: rows of plates on a flat dome, each lifted at its lower edge ----------
    [[1.25,1.60,1],[.84,1.42,7],[.46,1.0,11],[.06,.62,15]].forEach(([lo,hi,n],j)=>{for(let i=0;i<n;i++){
      const a0=(i+(j%2)*.5)/n*TAU,w=TAU/n*.60,id=hash(i,j,3),red=n>1&&hash(i,j,8)>.87,bent=hash(i,j,5)>.86?.16:0;if(j===3&&cos(a0)>.86)continue;if(n===1){turned(b,[0,A[1]*.985,0],Y,[[.50,-.10,1],[.56,-.05,1],[.52,.0],[.30,.075],[0,.10]],20,S.IRON,iron(.4,.5,.4));for(let k=0;k<6;k++)dome(b,[cos(k*TAU/6)*.40,A[1]*.985+.045,sin(k*TAU/6)*.40],Y,.04,.035,S.BRONZE,bronze,6);continue;}
      b.more=n;/* (how many in its row: the shader finds its nails by it) */plate(b,(s,t)=>{const q=(s-.5)*2,h=mix(hi,lo,t)+.06*q*q*t,a=a0-q*w*(1-.12*t*t),k=1+.075*t+.02*(3-j)*.3+bent*t*t+.012*(hash(i,j,1)-.5);return [dome1(a,h,k),q*w*A[0],-t*(hi-lo),min((1-abs(q))*w*1.1,(1-t)*(hi-lo),t<.02?1:9)];},6,6,.055,red?S.PAINT:S.IRON,[id,.93,.26+.13*hash(i,j,6),.2]);b.more=0;
      for(const q of [-.55,.55]){const h=mix(hi,lo,.80),a=a0-q*w,p=dome1(a,h,1.07),n1=unit([p[0]/A[0]/A[0],p[1]/A[1]/A[1],p[2]/A[2]/A[2]]);dome(b,p,n1,.045,.04,S.BRONZE,[.7,1,.2,0],7);}}});
    // The pan under it: three rows of plates, the upper over the lower, straps over their seams, a round lid with its nails; its rim.
    {const bowl=(a,q,k=1)=>[A[0]*1.0*sin(a)*cos(q*1.45)*k,.10-.42*sin(q*1.5)*k,A[2]*1.0*cos(a)*cos(q*1.45)*k],out=(a,q)=>{const p=bowl(a,q);return unit([p[0]/A[0]/A[0],-(.12+.9*q)*1.4,p[2]/A[2]/A[2]]);};
      [[-.02,.44,12],[.36,.76,9],[.68,.97,6]].forEach(([q0,q1,n],j)=>{for(let i=0;i<n;i++){const a0=(i+(j%2)*.5)/n*TAU,w=TAU/n*.55,id=hash(i,j,13),r=[1.30,.95,.45][j];
        plate(b,(s,t)=>{const u=(s-.5)*2,a=a0-u*w*(1-.06*t),q=mix(q0,q1,t)-.03*u*u*t;return [bowl(a,q,1.03-.022*j+.028*t+.010*(hash(i,j,14)-.5)),u*w*r,-t*(q1-q0),min((1-abs(u))*w*r,(1-t)*(q1-q0)*.9,t<.02?1:9)];},5,4,.035,S.IRON,[.15+.5*id,.91,.30,.05]);
        for(const u of [-.62,.62]){const a=a0-u*w,q=q1-.075;dome(b,bowl(a,q,1.075-.022*j),out(a,q),.030,.026,S.DARK,iron(.6,.4),6);}}});
      turned(b,[0,-.335,0],[0,-1,0],[[.46,-.05,1],[.47,.0],[.40,.035,1],[.20,.035,1],[.17,.075,1],[0,.080,1]],20,S.IRON,iron(.35,.5,.05));for(let k=0;k<8;k++)dome(b,[cos(k*TAU/8)*.42,-.355,sin(k*TAU/8)*.42],[0,-1,0],.032,.028,S.DARK,iron(.6,.4),6);
      for(const a0 of [.42,1.57,2.72,3.56,4.71,5.86]){const l=[];for(let k=0;k<=6;k++)l.push(bowl(a0,.06+.72*k/6,1.085));sweep(b,l,[[-.055,-.012],[.055,-.012],[.055,.014],[-.055,.014]],out(a0,.4),S.DARK,iron(.5,.55,.05));for(let k=0;k<=6;k+=1.5)dome(b,bowl(a0,.10+.64*k/6,1.105),out(a0,.10+.64*k/6),.024,.024,S.IRON,iron(.7,.2),6);}}
    {const l=[];for(let i=0;i<=30;i++){const a=i/30*TAU;l.push([A[0]*1.06*sin(a),.10,A[2]*1.06*cos(a)]);}rod(b,l,.075,8,S.DARK,iron(.5,.6),{caps:false});for(let i=0;i<15;i++){const a=(i+.5)/15*TAU,d=unit([sin(a)/A[0],0,cos(a)/A[2]]);dome(b,[A[0]*1.10*sin(a),.10,A[2]*1.10*cos(a)],d,.05,.05,S.IRON,iron(.5,.5),6);}}
    // A mast that broke off, a hatch, a piece of its ladder, a grate it breathes through; the sockets of its legs.
    rod(b,[[.15,.85,-.75],[.17,1.35,-.95],[.15,1.95,-1.12]],.05,7,S.DARK,iron(.4,.6));box(b,[-.35,.93,-.55],unit([1,.25,0]),unit([-.2,1,-.35]),unit([0,.35,1]),.62,.06,.60,S.IRON,iron(.6,.6),{seed:3});{const x=unit([1,.25,0]),y=unit([-.2,1,-.35]),z=unit([0,.35,1]),at=(a,h)=>add(add(add([-.35,.93,-.55],x,a),y,h),z,-.16);rod(b,[at(-.13,.01),at(-.125,.10),at(.125,.10),at(.13,.01)],.022,7,S.DARK,iron(.5,.4));}/* (its grip stands on it) */
    for(let i=0;i<4;i++)rod(b,[[.62+.05*i,.62-.16*i,-.95-.05*i],[.86+.05*i,.64-.17*i,-.66-.05*i]],.028,5,S.DARK,iron(.4,.7));for(const s of [0,1])rod(b,[[.62+.28*s,.68,-.98+.32*s],[.80+.25*s,.10,-1.16+.34*s]],.03,5,S.DARK,iron(.4,.7));
    for(let i=0;i<5;i++)box(b,[-.20+.10*i,.50,-1.60],X,unit([0,1,-.35]),unit([0,.35,1]),.035,.34,.10,S.DARK,iron(.3,.7));
    R.HIP.forEach((h,i)=>{const s=h[0]<0?-1:1,z=h[2]<0?-1:1,d=unit([s,.05,z*.55]);turned(b,[h[0]-d[0]*.16,h[1],h[2]-d[2]*.16],d,[[0,-.12,1],[.34,-.12,1],[.36,.02],[.30,.14,1],[.20,.16,1],[.18,.05,1],[0,.05,1]],14,S.DARK,iron(.45,.6));for(let k=0;k<5;k++){const a=k/5*TAU,x=unit(cross(Y,d)),y=cross(d,x);dome(b,add(add([h[0]-d[0]*.03,h[1],h[2]-d[2]*.03],x,cos(a)*.27),y,sin(a)*.27),d,.04,.04,S.BRONZE,bronze,6);}});
    // Cheeks beside its snout, its brow.
    for(const s of [-1,1]){box(b,[s*.60,.44,1.46],unit([1,0,-s*.25]),Y,unit([s*.25,0,1]),.17,.98,.62,S.IRON,iron(.5+s*.1,.5),{chip:.1,seed:5+s});for(const [y,z] of [[.80,1.62],[.10,1.62],[.80,1.30],[.10,1.30]])dome(b,[s*(.68+.25*(z-1.46)),y,z],unit([s,0,-.25]),.045,.04);}
    box(b,[0,.96,1.40],X,unit([0,1,-.30]),unit([0,.30,1]),1.24,.16,.80,S.IRON,iron(.55,.45),{chip:.06});box(b,[0,.02,1.45],X,Y,Z,1.05,.16,.5,S.DARK,iron(.4,.5));for(const x of [-.46,0,.46])dome(b,[x,1.00,1.72],unit([0,.95,.3]),.045,.04,S.BRONZE,bronze,6);
    // The slit: a light behind two lids.
    box(b,[0,.76,1.60],X,Y,Z,1.02,.25,.10,S.GLOW,[.5,1,0,0]);
    for(const [bone,s] of [[BONE.over,1],[BONE.under,-1]])on(bone,()=>{box(b,[0,0,0],X,Y,Z,1.04,.155,.07,S.IRON,iron(.6,.4),{seed:4+s});for(const x of [-.40,.40])dome(b,[x,.02*s,.04],Z,.03,.025,S.BRONZE,bronze,6);});
    // Three short barrels in one block, that comes out.
    on(BONE.snout,()=>{box(b,[0,0,-.42],X,Y,Z,.86,.56,.9,S.DARK,iron(.4,.4),{chip:.05});for(const [x,y] of R.BORE){const m=[x,y,0];turned(b,m,Z,[[0,0,1],[.165,0,1],[.165,.42,1],[.20,.44],[.215,.52],[.20,.60,1],[.125,.62,1],[.12,.30],[.11,.10,1],[0,.10,1]],18,S.BRONZE,[.5+x,.95,.2,0]);turned(b,m,Z,[[.165,.16,1],[.19,.17,1],[.19,.24,1],[.165,.25,1]],18,S.DARK,iron(.5,.5));}});
    // ---------- its legs: each told along z, its x across, its y away from the rock ----------
    const a0=R.THIGH,b0=R.HOOK;for(let i=0;i<4;i++){
      on(BONE.up+i,()=>{beam(b,[0,0,0],[0,0,a0],.22,.34,Y,S.IRON,iron(.45,.5));beam(b,[0,.10,.12],[0,.10,a0-.12],.27,.16,Y,i%3===0?S.PAINT:S.DARK,iron(.6,.5));for(const s of [-1,1])for(const z of [.28,.62,.98])dome(b,[s*.135,.10,z],[s,0,0],.03,.028,S.BRONZE,bronze,6);
        // (A chain and a rod along it: what pulls the hook.)
        rod(b,[[.16,-.12,.1],[.17,-.16,a0*.5],[.16,-.10,a0]],.035,6,S.ROPE,[.3,1,0,0]);rod(b,[[-.16,-.10,.05],[-.16,-.10,a0*.62]],.055,7,S.DARK,iron(.4,.5));rod(b,[[-.16,-.10,a0*.55],[-.16,-.08,a0]],.032,6,S.IRON,iron(.9,.1));turned(b,[0,0,0],X,[[0,-.20,1],[.24,-.20,1],[.26,0],[.24,.20,1],[0,.20,1]],16,S.BRONZE,[.5,.9,.4,0]);});
      const l=[];for(let k=0;k<=N;k++){const q=k/N;l.push([0,.30*sin(q*PI)*(1-.3*q),q*b0]);}
      const at=k=>{const q=k/N,d=unit(sub(l[min(N,k+1)],l[max(0,k-1)])),u=cross(d,X);return {c:l[k],d,u,w:mix(.21,.05,q),h:mix(.34,.07,pow(q,1.3))+.05*sin(q*PI),run:q*b0};};
      // Forged: eight sides, the four small ones its worn edges, no two blows alike. (CLAW in tell: its sides, foe of the shader: x: -.15 .. .15 across each.)
      const CLAW=[.5,.97,.33,.02],E=[[-1,-1,0],[1,-1,1],[1,-1,2],[1,1,3],[1,1,4],[-1,1,5],[-1,1,6],[-1,-1,7]],BEV=.24,side=(k,e)=>{const g=at(k),[x,y,m]=E[e%8],o=m%4===0||m%4===1?[x*(1-BEV*1.15),y]:[x,y*(1-BEV*.62)],j=1+.05*(noise(k*.55,m*1.7+i*9,2)-.5)*2+.03*(hash(k,m,i)-.5);return add(add(g.c,X,o[0]*g.w/2*j),g.u,o[1]*g.h/2*j);};
      // Where it breaks: every corner of it at another place along it, the same on both halves.
      const rag=(e,m=0)=>.15*(hash(e%8,i,40+m)-.5),claw=(k0,k1)=>{for(let e=0;e<8;e++){const big=e%2===0;let last=null;for(let k=k0;k<=k1;k++){const g=at(k),p=[side(k,e),side(k,e+1)].map((p,h)=>k===CUT?add(p,g.d,rag(e+h)):p),t=sub(k<N?side(k+1,e):p[0],k<N?side(k,e):side(k-1,e)),nn=unit(cross(sub(p[1],p[0]),t)),c=sub(mul(add(p[0],p[1]),.5),g.c),n=nn[0]*c[0]+nn[1]*c[1]+nn[2]*c[2]<0?mul(nn,-1):nn,row=p.map((p,h)=>v(b,p,n,[big?(h?.15:-.15):.15,g.run+(k===CUT?rag(e+h):0),.03,S.IRON],CLAW));if(last){f(b,last[0],last[1],row[0]);f(b,row[0],last[1],row[1]);}last=row;}}
        for(const [k,s] of [[k0,-1],[k1,1]]){const g=at(k),d=mul(g.d,s),br=k===CUT,m=S[br?'FRESH':'IRON'],c=v(b,add(g.c,g.d,br?.05*hash(i,1,50):0),d,[0,0,.3,m],CLAW),R1=[],R2=[];for(let e=0;e<8;e++){const p=side(k,e),q=add(mul(p,.52),g.c,.48);R1.push([p,br?rag(e):0]);R2.push([q,br?rag(e,3)*.8:0]);}const P1=([p,r])=>add(p,g.d,r),flat=(a,c1,d1)=>{const n0=unit(cross(sub(c1,a),sub(d1,a))),n=n0[0]*d[0]+n0[1]*d[1]+n0[2]*d[2]<0?mul(n0,-1):n0;f(b,...[a,c1,d1].map(p=>v(b,p,n,[p[0],p[1],.2,m],CLAW)));};
          if(br)for(let e=0;e<8;e++){const a=P1(R1[e]),c1=P1(R1[(e+1)%8]),d1=P1(R2[e]),g1=P1(R2[(e+1)%8]);flat(a,c1,d1);flat(d1,c1,g1);flat(d1,g1,add(g.c,g.d,.05*hash(i,1,50)));}else{const o=R1.map(q=>v(b,q[0],d,[q[0][0],q[0][1],.2,m],CLAW));for(let e=0;e<8;e++)f(b,o[e],o[(e+1)%8],c);}}};
      on(BONE.low+i,()=>{claw(0,CUT);turned(b,[0,0,0],X,[[0,-.19,1],[.21,-.19,1],[.23,0],[.21,.19,1],[0,.19,1]],16,S.BRONZE,[.5,.9,.4,0]);for(const [k,w] of [[5,.055],[11,.05],[19,.075]]){const g=at(k),W=g.w+.05,H=g.h+.05;/* bands, driven on; the last holds its point */beam(b,add(g.c,g.d,-w),add(g.c,g.d,w),W,H,g.u,S.DARK,iron(.5,.55));for(const s of [-1,1])for(const y of k===19?[-.22,.22]:[0])dome(b,add(add(g.c,X,s*W/2),g.u,y*H),[s,0,0],.022,.020,S.IRON,iron(.7,.2),6);}
        {/* a strap along its back, riveted */const q=[];for(let k=2;k<=18;k++){const g=at(k);q.push(add(g.c,g.u,g.h/2+.008));}sweep(b,q,[[-.045,-.012],[.045,-.012],[.036,.016],[-.036,.016]],Y,S.DARK,iron(.55,.5));for(const k of [3,7,9,13,16]){const g=at(k);dome(b,add(g.c,g.u,g.h/2+.022),g.u,.020,.018,S.IRON,iron(.7,.15),6);}}
        for(const s of [-1,1])dome(b,[s*.20,0,0],[s,0,0],.09,.05,S.DARK,iron(.4,.5),8);});
      on(BONE.tip+i,()=>{claw(CUT,N);{const g=at(25);beam(b,add(g.c,g.u,g.h*.2),add(add(g.c,g.u,.17),g.d,-.17),.035,.075,X,S.IRON,iron(.6,.3));}/* a barb */});
    }
    // ---------- its arrows, in two halves ----------
    for(let i=0;i<R.ARROWS;i++){
      on(BONE.front+i,()=>{turned(b,[0,0,0],Z,[[0,.08,1],[.075,.10,1],[.085,.25],[.12,.30,1],[.12,.40,1],[.05,.68],[0,.88,1]],10,S.IRON,iron(.8,.1));for(let k=0;k<4;k++){const a=k*PI/2,d=[cos(a),sin(a),0],n=[-sin(a),cos(a),0],g=[[.05,.66],[.16,.34],[.08,.26]].map(([r,z])=>add([0,0,z],d,r));for(const m of [n,mul(n,-1)]){const w=g.map(p=>v(b,add(p,m,.01),m,[p[0],p[2],.02,S.IRON],iron(.9,.1)));f(b,w[0],w[1],w[2]);}}turned(b,[0,0,0],Z,[[.079,.13,1],[.095,.14,1],[.095,.19,1],[.08,.20,1]],10,S.BRONZE,bronze);});
      on(BONE.back+i,()=>{turned(b,[0,0,0],Z,[[0,-.50,1],[.055,-.50,1],[.075,-.55,1],[.085,-.50],[.075,.08,1],[0,.14,1]],10,S.IRON,iron(.7,.2));turned(b,[0,0,0],Z,[[0,-.545,1],[.060,-.545,1],[.060,-.50,1],[0,-.50,1]],10,S.FUSE,[.5,1,0,0]);for(let k=0;k<3;k++){const a=k/3*TAU,d=[cos(a),sin(a),0],n=[-sin(a),cos(a),0],g=[[.07,-.12],[.26,-.45],[.26,-.66],[.07,-.55]].map(([r,z])=>add([0,0,z],d,r));for(const m of [n,mul(n,-1)]){const w=g.map(p=>v(b,add(p,m,.008),m,[p[0]*2,p[2],.05,S.PAINT],[.4,1,.1,0]));f(b,w[0],w[1],w[2]);f(b,w[0],w[2],w[3]);}}});
    }
    // Splinters of a hook that breaks.
    for(let i=0;i<3;i++)on(BONE.chip+i,()=>{const w=[.044,.032,.022][i];turned(b,[0,0,-w],unit([.2,.3,1]),[[0,0,1],[w*.55,w*.35,1],[w*.40,w*1.3,1],[0,w*1.9,1]],4+i%2,i===1?S.IRON:S.FRESH,iron(.5,.1),{wob:.9,seed:31+i});});
    // A rag in the enemy's red on its mast. (It is bent as it is drawn: bone.y: how far out.)
    on(BONE.flag,()=>cloth(b,(s,q)=>[.15,1.95-q*(.62-.2*s)-s*s*.35,-1.12-s*1.35*.93],12,6,S.CLOTH,[.3,1,0,0]));
    return b;
  }
  return Object.assign(()=>made||(made=form()),{S,BONE,CUT:CUT/N/* where a hook breaks, of its length */});
})();

// ==================== its surface ====================
// From the pictures' kit (as the siege bow's, foe-bow-look.js), what it needs of it; the end (how light falls on it) is the level's.
const tickSkin=(()=>{
  const BONES=tickForm.BONE.N;
  const PLACE=`attribute vec4 q,tell;attribute vec2 bone;uniform mat4 bones[${BONES}];uniform vec4 crack;uniform float clock;varying vec4 vQ,vT;varying vec3 vP;varying float vB,vC,vM;
    void skin(out vec3 P,out vec3 N){int k=int(bone.x+.5);vec3 p=position,n=normal;vQ=q;vT=tell;vP=position*1.5;vB=bone.x;vM=bone.y;vC=0.;
      if(k>=8&&k<16){int i=k<12?k-8:k-12;vC=i==0?crack.x:i==1?crack.y:i==2?crack.z:crack.w;}
      if(k==22){float s=bone.y,a=clock*1.26,w=s*1.35;p.x+=.25*s*sin(2.*a-w*4.+q.y*.5)+.10*s*sin(5.*a-w*7.);p.y+=.08*s*sin(3.*a-w*5.);n=normalize(n+vec3(0.,0.,.5*cos(2.*a-w*4.)*s));}
      mat4 m=bones[k];P=(m*vec4(p,1.)).xyz;N=mat3(m)*n;}`;
  const HEAD=`uniform float heat,burn,ache;uniform sampler2D colorMap,rockNormal;uniform float dotAt;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;varying float vB,vC,vM;
    vec4 G(vec3 p,float s,float w){return textureLod(grainMap,p/(s*16.),max(0.,log2(w*4./s)));}
    // Scratches: in every square (z m) of a plane one thin line (wd m wide), up to spread off its first direction; px: metres a dot covers. -> how bright, how dark.
    float hh(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec2 scr(vec2 p,float z,float wd,float spread,float px){vec2 r=vec2(0.);p/=z;float q=max(wd,px*.8)/z,k=min(1.,wd/px*1.6);for(int j=0;j<2;j++){vec2 c=floor(p),f=fract(p)-.5;float h=hh(c+float(j)*17.),a=(hh(c+5.3)-.5)*spread,l=.22+.22*hh(c+9.1);vec2 d=vec2(cos(a),sin(a));float u=dot(f,d),v=dot(f,vec2(-d.y,d.x))-(hh(c+3.7)-.5)*.30+(h-.5)*.5*u*u,m=(1.-smoothstep(q*.35,q*1.1,abs(v)))*smoothstep(l,l*.55,abs(u))*k*step(.30,h);if(h>.72)r.y=max(r.y,m);else r.x=max(r.x,m);p=p*1.27+vec2(.41,.77);}return r;}
    vec3 gx,gy;vec4 scan(vec3 q,vec3 w,float s){vec3 X=gx*s,Y=gy*s;q*=s;vec4 r=vec4(0.);
      if(w.x>.02){vec2 n=textureGrad(rockNormal,q.zy,X.zy,Y.zy).xy-.5;r+=vec4(0.,n.y,n.x,dot(textureGrad(colorMap,q.zy,X.zy,Y.zy).rgb,vec3(.4)))*w.x;}
      if(w.y>.02){vec2 n=textureGrad(rockNormal,q.xz,X.xz,Y.xz).xy-.5;r+=vec4(n.x,0.,n.y,dot(textureGrad(colorMap,q.xz,X.xz,Y.xz).rgb,vec3(.4)))*w.y;}
      if(w.z>.02){vec2 n=textureGrad(rockNormal,q.xy,X.xy,Y.xy).xy-.5;r+=vec4(n.x,n.y,0.,dot(textureGrad(colorMap,q.xy,X.xy,Y.xy).rgb,vec3(.4)))*w.z;}return r;}`;
  const BODY=`int s=int(vQ.w+.5);const float CRACK=1.689;/* tickRules.CUT of 2.15 */float away=distance(vW,cameraPosition),w=away*dotAt,id=vT.x,open=vT.y,e=vQ.z;vec3 n=normalize(vN),to=normalize(cameraPosition-vW);if(s==19&&dot(n,to)<0.)n=-n;
      vec3 ax=pow(abs(n),vec3(4.));ax/=ax.x+ax.y+ax.z;gx=dFdx(vP);gy=dFdy(vP);float o=max(0.,log2(w*150.)),i0=floor(o),f0=smoothstep(.1,.9,o-i0),z=exp2(-i0)*.42;
      vec4 t1=mix(scan(vP,ax,z),scan(vP,ax,z*.5),f0),g1=G(vP+id*31.,7.,w),g2=G(vP.zxy+id*17.,1.9,w),g3=G(vP,.50,w),g4=G(vP.yzx,.13,w),run=textureLod(grainMap,vec3(vP.x/2.2,vP.y/5.,vP.z/2.6)/4.+.3,0.);
      float hither=1.-smoothstep(16.,45.,away);vec4 t2=hither>0.?scan(vP+1.7,ax,1.5):vec4(0.,0.,0.,.42);float gloss=0.,bare=0.;vec3 tint=vec3(.6),col=vec3(.1),nl=n;float fr=(g3.a-.5)*.5+(g4.a-.5)*.3,up=n.y;
      // (The scan is of rock: its long lines make wood of iron. Metal has the dents of the hammer, pits and scratches instead: down to a millimetre, as far as one can see them.)
      bool shell=vB<.5&&abs(vT.y-.93)<.006,pan=vB<.5&&abs(vT.y-.91)<.006;
      // The seams of its plates: below: how far under the edge of the plate above (m of its model). Dirt lies there, rust runs down from it.
      float below=shell?-vQ.y-.16:pan?-vQ.y-.08:9.,lap=1.-smoothstep(.0,.085,below+.13*(g3.a-.5)+.06*(g4.a-.5)),runs=0.;if(below<.6){vec2 c=vec2(vQ.x*1.5+id*9.,vQ.y*.14);runs=smoothstep(.47,.60,G(vec3(c,id*5.),.10,w*.5).a*.55+G(vec3(c.yx,id*3.+2.),.030,w*.5).a*.45)*(1.-smoothstep(.06,.50,below));}
      float ring=0.;if(shell&&vM>3.){vec2 c=vec2(abs(vQ.x)-2.876/vM,-vQ.y-(vM<9.?.481:vM<13.?.448:.465));/* (from its nail) */float d=length(c)+.05*(g3.a-.5)+.03*(g4.a-.5);ring=smoothstep(.105,.050,d);runs=max(runs,smoothstep(.034,.012,abs(c.x)+.05*(g3.a-.5))*smoothstep(-.02,.03,c.y)*smoothstep(.30,.03,c.y));}
      bool nail=vT.w<-.3;float grime=max(max(lap,.85*ring),.62*runs);bool claw=vB>7.5&&vB<15.5&&s==0&&abs(vT.y-.97)<.006,metal=s<4||s==21;float nigh=metal?1.-smoothstep(5.,16.,away):0.,pit=0.,p5=.5,p6=.5;vec2 line=vec2(0.);
      if(metal||s==5){t1=vec4(g4.xyz*.10+g3.xyz*.05,.42+.35*(g4.a-.5));t2=vec4(0.,0.,0.,.42);}
      if(nigh>0.){vec4 a5=G(vP,.034,w),a6=G(vP.zxy+3.,.011,w),dent=G(vP.yzx+id*5.,.085,w);p5=a5.a;p6=a6.a;pit=smoothstep(.60,.68,p6*.55+p5*.30+g4.a*.15)*nigh;vec2 pl=claw?(ax.y>ax.x?vP.zx:vP.zy):ax.y>max(ax.x,ax.z)?vP.xz:ax.x>ax.z?vP.zy:vP.xy;float sp=claw?.9:6.283;line=(scr(pl,.31,.0030,sp,w)*1.+scr(pl.yx*vec2(1.,-1.)*(claw?0.:1.)+(claw?pl+.13:vec2(0.)),.115,.0016,sp,w)*.8+scr(pl+7.7,.052,.0010,sp,w)*.6*smoothstep(.0030,.0012,w))*nigh;line=min(line,1.);
        // Close to it: the grain of the iron, each dot its own: hairs all one way in each plate, needle pits with a hard edge.
        float fine=1.-smoothstep(1.6,5.,away);if(fine>0.){vec4 a7=G(vP.yzx+7.,.0042,w),a8=G(vP.zxy+2.,.0017,w);float c=cos(id*6.283),q=sin(id*6.283);vec2 pr=mat2(c,q,-q,c)*pl;float hair=G(vec3(pr.x*.05,pr.y,id*3.),.0032,w).a*.6+G(vec3(pr.x*.09,pr.y,id*3.+1.),.0014,w).a*.4;vec2 l2=scr(pl*1.07+3.1,.021,.0005,sp,w);
          float pin=smoothstep(.60,.63+w*12.,a7.a*.55+p6*.45)*fine;line=max(line,l2*.75*fine);pit=max(pit,pin*.85);t1.xyz+=(a7.xyz*.17+a8.xyz*.13)*fine;t1.w+=(.42*(a7.a-.5)+.34*(a8.a-.5)+.46*(hair-.5)-.20*pin)*fine;t2.w+=.22*(hair-.5)*fine;}
        t1.xyz+=(dent.xyz*(claw?.34:.22)+a5.xyz*.13+a6.xyz*(.08+.25*pit))*nigh;t1.w+=(.30*(p5-.5)+.22*(p6-.5)+.18*(dent.a-.5)-.26*pit)*nigh;t2.w+=(.20*(p6-.5)-.10*pit)*nigh;}
      if(claw)e=.005+(.15-abs(vQ.x))*1.3;
      if(s==0||s==1){float own=s==0?1.:0.;   // iron, beaten: grey-blue, brown where water stands and runs, bright where it is rubbed
        vec3 a=mix(vec3(.056,.067,.083),vec3(.185,.207,.232),clamp(id*.62+.40*(g2.a-.5)+.30*(g1.a-.5)+.35*(g4.a-.5)+.16,0.,1.));a*=vec3(.86,1.,1.20);a=mix(a,vec3(.050,.054,.060),(1.-own)*.72);a*=(.42+.22*g3.a+1.05*t1.w)*mix(1.,.62,own)*(claw?.55:shell?.66:nail?.40:.80);
        float rust=smoothstep(.515,.60,g1.a*.22+g2.a*.26+run.a*.16+g3.a*.16+g4.a*.10+p5*.10+(vT.z-.47)*.55+.05*pit+.020+.085*runs+.075*lap-(claw?.10*smoothstep(1.55,2.0,vQ.y):0.));if(nail)rust*=.38;vec3 R=mix(vec3(.062,.027,.012),vec3(.205,.092,.038),clamp(g3.a*.8+t1.w*.9-.25,0.,1.));R=mix(R,vec3(.27,.145,.066),smoothstep(.60,.74,g2.a)*.4);col=mix(a,R,rust*.56);
        float chipped=.10*(g4.a-.5)+.07*(p5-.5)+.05*(p6-.5)+.06*(g3.a-.5),worn=claw?smoothstep(.040,.012,e+chipped*.55):own>.5?smoothstep(.034,.008,e+.6*chipped):.8*smoothstep(.030,.008,e+.6*chipped);if(claw)worn=max(worn,.22*smoothstep(1.70,2.05,vQ.y+.5*chipped));else if(nail)worn=.95*smoothstep(.62,.14,vQ.x+1.6*chipped);else worn*=mix(.22,.85,smoothstep(.44,.60,g2.a*.65+g3.a*.35));/* (rubbed here and there, not all along) */worn=clamp(worn+line.x*.75*(1.-.6*rust),0.,1.);
        col=mix(col,vec3(.31,.315,.31)*(.45+1.10*t1.w),worn*(1.-.45*rust)*mix(.50,.62,own)*(claw?.8:1.));col*=1.-.55*line.y;col=mix(col,vec3(.21,.135,.07)*(.6+.8*p5),claw?.60*smoothstep(2.06,2.15,vQ.y+.5*chipped):0.);/* (rock dust on its point) */
        col=mix(col,vec3(.034,.024,.016)*(.55+.9*g4.a),grime*.74);gloss=(mix(.44,.50,1.-own)*(1.-.86*rust)+.20*worn)*(1.-.85*grime);bare=1.-rust;tint=vec3(.62,.67,.74);nl=normalize(n-(g2.xyz*.03+g3.xyz*(.05+.05*rust)+g4.xyz*(.05+.10*rust))-t1.xyz*(.8+.5*rust));}
      else if(s==3){   // bronze: warm where it is rubbed, green where rain has stood
        col=mix(vec3(.050,.032,.016),vec3(.225,.130,.052),clamp(g3.a*.5+g4.a*.3+t1.w*.7-.2,0.,1.))*(.70+.6*g2.a);float gr=smoothstep(.40,.60,g1.a*.35+g2.a*.35+g3.a*.12+.22*G(vec3(vP.x*3.,vP.y*.5,vP.z*3.),1.2,w*3.).a+(vT.z-.30)*.5);col=mix(col,mix(vec3(.026,.060,.046),vec3(.085,.170,.128),clamp(g3.a*.5+g4.a*.5,0.,1.))*(.5+1.1*t1.w),gr*.78);
        float rub=max(smoothstep(.07,.012,e+.12*(g4.a-.5)+.08*(p5-.5)),line.x*.8);col=mix(col,vec3(.42,.27,.11)*(.6+.8*t1.w),rub*.7);gloss=(1.-.86*gr)*.95;bare=1.-gr;tint=vec3(1.,.68,.36);nl=normalize(n-(g3.xyz*.16+g4.xyz*.10)+t1.xyz*(.2+.5*gr));}
      else if(s==13){float k=1.-smoothstep(10.,24.,away),tw=sin(vQ.y*60.+vQ.x*18.),ff=G(vP*3.,.5,w*3.).a;col=mix(vec3(.080,.055,.030),vec3(.33,.245,.140),clamp(.5+.4*tw*k+1.1*(ff-.5),0.,1.));nl=normalize(n+vec3(0.,.35*cos(vQ.y*60.+vQ.x*18.)*k,0.));}
      else if(s==19){if(e<.10*max(0.,g3.a-.35)+.05*(g4.a-.3))discard;float wv=.5+.5*sin(vQ.x*190.)*sin(vQ.y*190.);col=mix(vec3(.085,.014,.010),vec3(.36,.050,.030),clamp(g2.a*.9+.25*(g3.a-.5),0.,1.))*mix(1.,.75+.4*wv,1.-smoothstep(4.,10.,away));col=mix(col,vec3(.20,.13,.09),smoothstep(.52,.70,g1.a*.5+g2.a*.5)*.6);nl=normalize(n-g2.xyz*.15);}
      else if(s==21){   // the enemy's red, on iron
        vec3 a=mix(vec3(.045,.050,.056),vec3(.12,.125,.13),g3.a);float pt=smoothstep(.45,.57,g2.a*.55+g3.a*.3+.15*g1.a+.10*smoothstep(.0,.2,e)+.16*step(.5,vT.w)-.10*runs-.05*lap);vec3 P=mix(vec3(.105,.016,.012),vec3(.235,.040,.024),g3.a*.4+t1.w*.7);pt*=1.-max(smoothstep(.045,.015,e+.10*(g4.a-.5)+.07*(p5-.5)),.9*max(line.x,pit));col=mix(mix(a,vec3(.27,.275,.27),.6*line.x),P,pt);
        float rr=smoothstep(.50,.68,g1.a*.35+run.a*.45+g2.a*.2+(vT.z-.35)*.5+.045+.09*runs+.07*lap);col=mix(col,vec3(.13,.058,.024)*(.6+.9*t1.w),rr*.66*(1.-.6*step(.5,vT.w)));col=mix(col,vec3(.034,.024,.016)*(.55+.9*g4.a),grime*.70);gloss=.20*(1.-rr)*(1.-.8*grime);nl=normalize(n-(g3.xyz*.12+g4.xyz*.08)+t1.xyz*.35);}
      if(s<5){float m=smoothstep(.55,.70,g1.a*.40+g2.a*.38+fr*.45+.30*max(0.,up)+(vT.w-.35)*.55)*(1.-step(15.5,vB)*step(vB,21.5));vec3 M=mix(vec3(.020,.034,.010),vec3(.078,.092,.030),clamp(g3.a*.7+g4.a*.5-.1,0.,1.))*(.7+.6*g2.a);col=mix(col,M,m*.95);gloss*=1.-m;bare*=1.-m;nl=normalize(mix(nl,normalize(n-g3.xyz*.5-g4.xyz*.35),m));}
      // His dust: on what looks up, and caught under the seams.
      if(metal){float du=(nail?.30:1.)*smoothstep(.40,.74,.52*max(0.,up)+.28*g2.a+.24*g3.a+.12*(p5-.5)+.10*(p6-.5)+.10*lap-.10*line.x)*(claw?.5:1.)*(1.-step(15.5,vB)*step(vB,21.5));col=mix(col,vec3(.215,.150,.088)*(.55+.55*p6+.45*g4.a),du*.66);gloss*=1.-.85*du;bare*=1.-.8*du;}
      col*=mix(1.,.46+1.30*t2.w,hither);nl=normalize(nl+t2.xyz*.75*hither);if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);
      // The old crack in each hook, bright where it is new; where a hook broke off; the slit; an arrow's tail.
      if(vC>0.&&claw){float z=vQ.y-CRACK+.05*(g4.a-.5)+.07*(p5-.5)+.03*(p6-.5),d=abs(z),k=smoothstep(.004+.009*vC,.002+.005*vC,d)*step(vC,1.5);col=mix(col,vec3(.010,.008,.007),k);gloss*=1.-k;float r=(vC>1.5?smoothstep(.070,.015,d):smoothstep(.030,.012,d)*(1.-k))*step(.5,vC);col=mix(col,vec3(.33,.32,.30)*(.35+.9*p6+.4*p5),r*.9);gloss=mix(gloss,.8,r);}
      if(s==5){float g7=G(vP.yzx,.018,w).a;col=vec3(.30,.29,.272)*(.25+.80*g7+.35*g4.a);bare=1.;gloss=.6;tint=vec3(.8);nl=normalize(n+t1.xyz*1.6-g3.xyz*.5);}
      vec3 glow=vec3(0.);
      // Spent: all its weight hangs in its hooks: the old crack of each glows as its slit does: there.
      if(ache>.01&&claw&&vC>0.&&vC<1.5){float z=abs(vQ.y-CRACK+.05*(g4.a-.5)+.07*(p5-.5)),k=ache*(.75+.5*(g3.a-.5)+.35*vC);glow=vec3(2.6,1.15,.30)*smoothstep(.050,.008,z)*k+vec3(1.1,.20,.022)*smoothstep(.30,.03,z)*k*(.7+.6*g4.a);}
      if(s==15){float z=clamp(heat*(.75+.6*(g3.a-.5)+.5*(g2.a-.5))*mix(.62,1.,smoothstep(.0,.10,e)),0.,3.);col=vec3(.02,.014,.012);gloss=0.;glow=mix(vec3(0.),vec3(.85,.10,.012),smoothstep(.0,.35,z));glow=mix(glow,vec3(2.2,.75,.10),smoothstep(.35,1.,z));glow=mix(glow,vec3(4.,2.6,1.),smoothstep(1.,2.4,z));}
      if(s==16){float z=.55+.45*g3.a;col=vec3(.03);glow=mix(vec3(1.6,.34,.03),vec3(4.2,2.3,.7),z)*burn;}`;
  // ---------- on the walking giant ----------
  const HIS=HEAD+`uniform sampler2D nearMap;uniform mat4 nearMat;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/12.;}
    void main(){${BODY}
      float k=sunny(n),sk=mix(.10,1.,open);vec3 c=col*giantLight(vW,nl,sk,k)*mix(1.,1.12,smoothstep(.3,.0,night)),r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.),ry=smoothstep(-.35,.6,r.y),sp=max(0.,dot(r,sun));
      c+=gloss*(mix(vec3(.12,.11,.08)*day,skyCol*1.05,ry)*mix(tint*.22,vec3(.55),fz)*sk*.62+tint*sunCol*k*(.045*pow(sp,5.)+.30*pow(sp,30.)));c+=glow;gl_FragColor=vec4(show(air(c,vW)),1.);}`;
  // ---------- in its room (kit-sky.js) ----------
  const ROOM=HEAD+`void main(){${BODY}
      vec3 c=shine(vW,nl,to,col*.56,mix(.93,.36,gloss),.60*gloss*bare,open,sunlit(vW,n))+glow;gl_FragColor=vec4(develop(air(c,vW)),1.);}`;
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
    if(level.world){const {world,cubes}=level.world,U=cubes.U,m=world.shader({side:THREE.DoubleSide,uniforms:{...own,here:U.here,eyeW:U.eyeW,colorMap:U.colorMap,rockNormal:U.rockNormal,nearMap:U.nearMap,nearMat:U.nearMat,dotAt:U.dotAt},vertexShader:PLACE+'uniform mat4 here;varying vec3 vF,vW,vN;void main(){vec3 P,N;skin(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*N;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:HIS});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return {skin:m,depth};}
    const sky=level.outside.sky,U=sky.U;return {depth,skin:new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U,...own,grainMap:{value:grain()},dotAt:level.outside.dotAt},vertexShader:PLACE+'varying vec3 vF,vW,vN;void main(){vec3 P,N;skin(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=vW=f.xyz;vN=mat3(modelMatrix)*N;gl_Position=projectionMatrix*viewMatrix*f;}',fragmentShader:'precision highp sampler3D;uniform sampler3D grainMap;\n'+sky.glsl+ROOM})};
  }
  let shape=null;const geometry=()=>{if(shape)return shape;const b=tickForm(),g=shape=new THREE.BufferGeometry();for(const [n,a,k] of [['position',b.P,3],['normal',b.N,3],['q',b.Q,4],['tell',b.T,4],['bone',b.K,2]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));g.setIndex(new THREE.BufferAttribute(b.P.length/3>65535?new Uint32Array(b.I):new Uint16Array(b.I),1));return g;};
  const uniforms=()=>({bones:{value:Array.from({length:BONES},()=>new THREE.Matrix4())},crack:{value:new THREE.Vector4()},clock:{value:0},heat:{value:0},burn:{value:1},ache:{value:0}});
  // Into the level: the mesh and its shadow. -> put(matrix or null): where it is now.
  function hang(scene,level,own){
    const m=materials(level,own),mesh=new THREE.Mesh(geometry(),m.skin);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.name='iron tick';scene.add(mesh);let twin=null;const home=level.world?level.world.cubes.shades:null;
    if(home){twin=new THREE.Mesh(mesh.geometry,m.depth);twin.frustumCulled=false;twin.matrixAutoUpdate=false;twin.visible=false;home.add(twin);}else{twin=level.outside.sky.cast(mesh);twin.material=m.depth;}
    return {mesh,put(M){mesh.visible=!!M;if(home)twin.visible=!!M;if(!M)return;mesh.matrix.copy(M);mesh.matrixWorldNeedsUpdate=true;if(home){twin.matrix.copy(M);twin.matrixWorldNeedsUpdate=true;}},gone(){scene.remove(mesh);if(twin.parent)twin.parent.remove(twin);m.skin.dispose();m.depth.dispose();}};
  }
  return {hang,uniforms,geometry};
})();

// ==================== smoke, dust, sparks, glow ====================
// tickDust(scene, level) -> {add(o), glow(o): only for this picture, view(M, dt)}: soft sheets that face you, drawn at once, in the frame of the thing they belong to (they go with him). o: {p, v, r: how large, grow, a: how much, s: how long (s), c: colour, warm: own light, kind: 0 smoke, 1 light, 2 a spark (long: m), fall}.
function tickDust(scene,level,n=300){
  const V3=THREE.Vector3,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),at=(k,w)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*w),w);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a;};g.index=q.index;g.setAttribute('position',q.attributes.position);
  const A=at('a',4),B=at('b',4),C=at('c',4),D=at('d',4),light={value:new V3(1,1,1)},list=[];g.instanceCount=0;
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{light},
    vertexShader:`attribute vec4 a,b,c,d;varying vec2 u;varying vec4 k,col;varying float far;void main(){u=position.xy;k=b;col=c;vec4 e=modelViewMatrix*vec4(a.xyz,1.);far=length(e.xyz);if(b.z>.5&&b.z<1.5)k.x*=mix(.10,1.,smoothstep(.8,6.,far));/* (light close to the eye must not blind) */
      if(b.z>1.5){vec3 w=mat3(modelViewMatrix)*d.xyz;vec2 l=length(w.xy)>1e-4?normalize(w.xy):vec2(0.,1.),s=vec2(-l.y,l.x);float m=length(w.xy)/max(1e-4,length(w));e.xy+=s*position.x*max(a.w,far*.0016)+l*position.y*(d.w*m+a.w);}
      else{float s=sin(b.y*6.3),o=cos(b.y*6.3);if(b.z>.5)e.xyz*=1.-min(.5,d.w/max(.1,far));else e.z+=min(.5,far*.2);e.xy+=mat2(o,s,-s,o)*position.xy*a.w;}gl_Position=projectionMatrix*e;}`,
    fragmentShader:`uniform vec3 light;varying vec2 u;varying vec4 k,col;varying float far;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+k.y*17.)*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
      void main(){float r=length(u);if(k.z>1.5){float f=exp(-u.x*u.x*5.)*(1.-smoothstep(.55,1.,abs(u.y)))*k.x;gl_FragColor=vec4(col.rgb*f,0.);return;}if(r>1.)discard;
        if(k.z>.5){float f=(exp(-r*r*5.)+.6*exp(-r*r*26.))*(1.-smoothstep(.7,1.,r))*k.x;gl_FragColor=vec4(col.rgb*f,0.);return;}
        float q=n(u*2.3+k.y*9.+col.a*.7)*.6+n(u*5.6+k.y*4.+col.a)*.4,f=(1.-smoothstep(.15,.95,r+(.5-q)*1.15))*(1.-smoothstep(.72,1.,r))*k.x*smoothstep(.4,2.,far);if(f<.004)discard;gl_FragColor=vec4((col.rgb*light*(.62+.55*q+.16*u.y)+vec3(1.,.36,.08)*k.w*(1.-r*.6))*f,f);}`}));
  mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=8;mesh.name='tick dust';scene.add(mesh);let now=[];
  const add=o=>{if(list.length>=n-30)list.shift();list.push({t:0,seed:Math.random(),v:[0,0,0],grow:0,kind:0,warm:0,fall:0,drag:0,s:1,a:1,r:.1,c:[1,1,1],long:0,...o});};
  return {mesh,add,glow:o=>now.push({kind:1,a:1,seed:0,c:[1,1,1],warm:0,long:.4,v:[0,0,0],t:0,s:1,...o}),light,
    view(M,dt){
      let i=0;const put=(o,a,r)=>{if(i>=n)return;A.setXYZW(i,o.p[0],o.p[1],o.p[2],r);B.setXYZW(i,a,o.seed,o.kind,o.warm*(o.kind?1:Math.exp(-o.t*7)));C.setXYZW(i,o.c[0],o.c[1],o.c[2],o.t);const l=Math.hypot(...o.v)||1;D.setXYZW(i,o.v[0]/l,o.v[1]/l,o.v[2]/l,o.kind===2?o.long*(1-.5*o.t/o.s):o.long);i++;};
      for(let j=list.length-1;j>=0;j--){const o=list[j];o.t+=dt;if(o.t>=o.s){list.splice(j,1);continue;}const k=Math.exp(-o.drag*dt);for(let x=0;x<3;x++)o.v[x]*=k;o.v[1]-=o.fall*dt;for(let x=0;x<3;x++)o.p[x]+=o.v[x]*dt;}
      for(const o of list){const q=o.t/o.s;put(o,o.a*(o.kind===2?1-q*q:o.kind===1?(1-q)*(1-q):Math.min(1,q*9)*(1-q)*(1-q*.4)),o.r+o.grow*(o.kind?o.t:1-Math.exp(-o.t*3)));}
      for(const o of now)put(o,o.a,o.r);now=[];g.instanceCount=i;for(const a of [A,B,C,D])a.needsUpdate=true;mesh.visible=!!M&&i>0;if(M){mesh.matrix.copy(M);mesh.matrixWorldNeedsUpdate=true;}
    },gone(){scene.remove(mesh);g.dispose();mesh.material.dispose();}};
}

// ==================== one of them, each picture ====================
function tickLook(scene,level,b){
  const R=tickRules,{BONE}=tickForm,{sin,cos,exp,min,max,hypot,abs,random}=Math,V3=THREE.Vector3,M4=THREE.Matrix4,own=tickSkin.uniforms(),M=own.bones.value,hung=tickSkin.hang(scene,level,own),dust=tickDust(scene,level),shine=typeof shotShine!=='undefined'?shotShine(scene,R.ARROWS):null;
  const base=new M4().makeBasis(new V3(...b.X),new V3(...b.Y),new V3(...b.Z)).setPosition(...b.at),A=new M4(),T=new M4(),x=new V3(),y=new V3(),z=new V3(),NONE=new M4().makeScale(0,0,0),{plus,mul,cross,unit,dot,mix,mix3,ease}=R;
  const set=(m,X,Y,Z,p,B)=>m.set(X[0]*B,Y[0]*B,Z[0]*B,p[0],X[1]*B,Y[1]*B,Z[1]*B,p[1],X[2]*B,Y[2]*B,Z[2]*B,p[2],0,0,0,1);
  // Along from p to q: its z; hint: about where its y looks.
  const along=(m,p,d,hint,B)=>{const X=unit(cross(hint,d));return set(m,X,cross(d,X),d,p,B);},rnd=(a,c)=>a+(c-a)*random(),ball=k=>[rnd(-k,k),rnd(-k,k),rnd(-k,k)];
  const DUST=()=>{const k=rnd(.85,1.1);return [.66*k,.49*k,.33*k];},SMOKE=()=>{const k=rnd(.8,1.1);return [.60*k,.54*k,.48*k];},HOT=[2.6,1.25,.38];
  const sparks=(p,n,v,o={})=>{for(let i=0;i<n;i++)dust.add({p:[...p],v:plus(ball(v),o.out||[0,0,0]),kind:2,r:.011,long:rnd(.10,.26),s:rnd(.18,.5),fall:9,drag:1.2,c:HOT,a:rnd(.7,1.5),...o.own});};
  const puffs=(p,n,o={})=>{for(let i=0;i<n;i++)dust.add({p:plus(p,ball(o.wide||.12)),v:plus(ball(o.v||.5),o.out||[0,0,0]),r:rnd(.10,.2),grow:rnd(.35,.7)*(o.big||1),a:rnd(.26,.46)*(o.a||1),s:rnd(.7,1.4)*(o.long||1),drag:2.2,fall:o.fall||.35,c:o.smoke?SMOKE():DUST(),warm:o.warm||0});};
  // Its light on his rock: in its room a lamp of the evening round it, on him one of his own lights.
  const U=level.outside&&level.outside.sky?level.outside.sky.U:null,lamp=U&&b.i<U.lampAt.value.length?b.i:-1,lights=level.world&&level.world.world&&level.world.world.giant&&level.world.world.giant.tech&&level.world.world.giant.tech.lights,ray=lights?[b.part,[0,0,0],[1,.40,.10],0,1.7]:null;if(lights)lights.unshift(ray);
  // ---------- what its rules do not know: how a broken leg hangs, where its point stayed; the halves of its arrows ----------
  let legs=[],halves=[],splinters=[],late=[],flash=0,trail=0,clock=0,ache=0,reek=0;/* ache: how hard the cracks in its hooks glow; late: what happens a moment later */
  function begin(){legs=[0,1,2,3].map(()=>({foot:null,v:[0,0,0],tip:null,crack:.12}));halves=[];splinters=[];late=[];flash=ache=0;}begin();
  const night=()=>{const h=hung.mesh.material.uniforms.night;return h&&h.value||0;};
  function view(camera,dt,part,on){
    const S=b.S;if(!S||level.world&&(!part||!part.e||!on)){hung.put(null);dust.view(null,dt);if(shine){for(let i=0;i<R.ARROWS;i++)shine.set(i,[0,0,0],1,0);shine.view(camera,clock);}if(ray)ray[3]=0;if(lamp>=0)U.lampCol.value[lamp].set(0,0,0);return;}
    clock+=dt;A.copy(base);if(part)A.premultiply(part.back);own.clock.value=clock;const B=S.B,Q=R.frame(S),falls=S.st==='falls',gone=S.st==='gone';
    const hull=M[BONE.hull];set(hull,Q.X,Q.Y,Q.Z,S.c,B);M[BONE.flag].copy(hull);const o=S.open,shiver=S.st==='sign'&&S.t>.3?.006*sin(clock*97):0;
    M[BONE.over].copy(hull).multiply(T.makeTranslation(0,.76+.075+.125*o+shiver,1.665));M[BONE.under].copy(hull).multiply(T.makeTranslation(0,.76-.075-.115*o,1.665));
    const G=R.barrel(S);set(M[BONE.snout],G.X,G.Y,G.D,G.o,B);
    // ---------- its legs ----------
    for(let i=0;i<4;i++){
      const f=S.feet[i],L=legs[i],H=R.place(S,R.HIP[i],Q);let p;
      if(!f.off&&!(falls&&S.fall.free)){p=R.footAt(S,f);L.foot=p;L.v=[0,0,0];}
      else{// (It hangs down, and swings with whatever the shell does.)
        const s=R.HIP[i][0]<0?-1:1,w=falls&&S.fall.free?plus(plus(plus(H,Q.X,s*(1.2+.5*sin(S.t*7+i*2))*B),Q.Y,(.2+.9*sin(S.t*5.3+i))*B),Q.Z,(R.HIP[i][2]<0?-1:1)*(1+.4*sin(S.t*6+i*3))*B):plus(plus(plus(H,[0,-1,0],1.55*B),Q.Y,.55*B),Q.X,s*.5*B);
        if(!L.foot)L.foot=[...w];for(let k=0;k<3;k++){L.v[k]+=((w[k]-L.foot[k])*34-2.6*L.v[k])*dt;L.foot[k]+=L.v[k]*dt;}const d=plus(L.foot,H,-1),l=hypot(...d);if(l>3.3*B)L.foot=plus(H,d,3.3*B/l);p=L.foot;}
      const {K}=R.knee(S,i,p,Q),up=M[BONE.up+i],low=M[BONE.low+i],tip=M[BONE.tip+i];along(up,H,unit(plus(K,H,-1)),Q.Y,B);along(low,K,unit(plus(p,K,-1)),plus(Q.Y,plus(K,S.c,-1),.4/B),B);
      if(f.off){if(!L.tip){L.tip=new M4().copy(L.last||low);L.age=0;x.set(0,0,R.HOOK).applyMatrix4(L.tip);y.set(0,0,R.HOOK*R.CUT).applyMatrix4(L.tip);L.pin=[x.x,x.y,x.z];L.turn=unit(cross([y.x-x.x,y.y-x.y,y.z-x.z],[0,-1,0]));}
        // (Its point stays in the rock: the broken end springs up, then sags.)
        L.age+=dt;const a=.20-exp(-L.age*7)*(.20*cos(L.age*34)+.16*sin(L.age*34));x.set(...L.turn);tip.makeTranslation(...L.pin).multiply(T.makeRotationAxis(x,a)).multiply(T.makeTranslation(-L.pin[0],-L.pin[1],-L.pin[2])).multiply(L.tip);}else{L.last=(L.last||new M4()).copy(low);tip.copy(low);if(f.hits){/* struck once: it stands bent in its crack */const c=R.HOOK*R.CUT;tip.multiply(T.makeTranslation(0,.012,c)).multiply(T.makeRotationX(.09)).multiply(T.makeTranslation(0,0,-c));}}
      L.crack+=((f.off?2:f.hits?1:.12)-L.crack)*min(1,dt*30);own.crack.value.setComponent(i,L.crack);
      if(gone)for(const m of [up,low])m.copy(NONE);
    }
    if(gone)for(const k of [BONE.hull,BONE.flag,BONE.over,BONE.under,BONE.snout])M[k].copy(NONE);
    // ---------- its arrows ----------
    // (While its slit is open their points look out of the barrels.)
    for(let i=0;i<R.ARROWS;i++){const f=M[BONE.front+i],k=M[BONE.back+i],w=S.darts.find(w=>w.i===i),h=halves.filter(h=>h.i===i);
      if(w){const s=w.t*7+i*2,Y=[0,0,1],X=unit(cross(Y,w.d)),V=cross(w.d,X),c=cos(s),n=sin(s),X2=plus(mul(X,c),V,n);set(f,X2,cross(w.d,X2),w.d,plus(w.p,w.d,-.1*B),B);k.copy(f);if(shine){z.set(...w.p).applyMatrix4(A);shine.set(i,[z.x,z.y,z.z],.26*B,min(1,w.t*5));}dust.glow({p:plus(w.p,w.d,-.62*B),r:.30*B,c:[2.4,1.0,.26],a:1,long:.2});continue;}
      if(shine)shine.set(i,[0,0,0],1,0);const lies=!gone&&!falls&&S.out>.02&&(S.st==='sign'||S.st==='fires')&&i>=S.shot;f.copy(NONE);k.copy(NONE);
      if(lies){f.copy(M[BONE.snout]).multiply(T.makeTranslation(R.BORE[i][0],R.BORE[i][1],mix(-.50,.02,S.out)));k.copy(f);halves=halves.filter(q=>q.i!==i);continue;}
      for(const q of h)(q.front?f:k).copy(q.m);
    }
    for(const q of halves){q.t+=dt;if(q.stuck){if(q.t>7){const s=max(0,1-(q.t-7)*2);set(q.m,q.X,cross(q.d,q.X),q.d,plus(q.p,q.d,(1-s)*.5),B*max(.001,s));}else set(q.m,q.X,cross(q.d,q.X),plus([0,0,0],q.d),plus(q.p,q.X,.02*exp(-q.t*6)*sin(q.t*80)),B);continue;}q.v[1]-=10*dt;q.p=plus(q.p,q.v,dt);const s=q.t*q.w,c=cos(s),n=sin(s),d=plus(mul(q.d,c),q.u,n);set(q.m,q.X,cross(d,q.X),d,q.p,B);}
    halves=halves.filter(q=>q.t<(q.stuck?7.5:3.5));
    // The splinters of a hook.
    for(let i=0;i<3;i++)M[BONE.chip+i].copy(NONE);splinters=splinters.filter(q=>q.t<3);for(const q of splinters){q.t+=dt;q.v[1]-=10*dt;q.p=plus(q.p,q.v,dt);const s=q.t*q.w,d=plus(mul(q.d,cos(s)),q.u,sin(s));set(M[BONE.chip+q.i],q.X,cross(d,q.X),d,q.p,B);}
    // Smoke behind the arrows.
    if((trail-=dt)<=0){trail=.018;for(const w of S.darts)if(w.t>.03)dust.add({p:plus(plus(w.p,w.d,-.62*B),ball(.03)),v:plus(ball(.12),w.d,-.6),r:.07,grow:.26,a:.34,s:rnd(.7,1.1),drag:2,fall:-.15,c:SMOKE(),warm:1.1});}
    // ---------- its light ----------
    flash*=exp(-dt*16);const flick=o*(.88+.12*sin(clock*31)*(S.st==='sign'?1:.3)+.05*sin(clock*13)),spent=S.st==='spent'||S.st==='reels'&&S.left>0,heat=falls?o*(.6+.5*sin(clock*47)*sin(clock*29)):spent?o*(.34+.16*sin(clock*5.3)*sin(clock*3.1)):flick*(S.st==='aims'?.55:1.05);own.heat.value=max(0,heat)*1.15;
    const E=R.place(S,R.SLIT,Q),out=plus(E,Q.Z,.25*B);if(heat>.02&&!gone){let far=12;if(camera){z.set(...E).applyMatrix4(A);far=z.distanceTo(camera.position);x.copy(camera.position).sub(z).normalize();y.set(...Q.Z).transformDirection(A);}const face=camera?ease(-.35,.35,x.dot(y)):1;dust.glow({p:out,r:max(1.0*B,far*.085)*(.55+.45*o),a:heat*(.12+.88*face)*(S.st==='aims'?.35:.85),c:[1.55,.42,.085],long:.8});}
    // Spent: its slit smoulders, smoke comes out of its barrels, and the cracks in its hooks glow, each with a light round it that is seen from far: now, and there. (It fades in its last second.)
    ache+=((spent?min(1,.35+S.left*.65):0)-ache)*min(1,dt*(spent?5:7));own.ache.value=ache*(.84+.16*sin(clock*6.5));if(ache>.02&&!gone&&!falls)for(const f of S.feet)if(!f.off&&f.st==='stands'){const c=plus(R.weak(S,f.i,f.at),Q.Y,.10*B);let d=8;if(camera){z.set(...c).applyMatrix4(A);d=z.distanceTo(camera.position);}dust.glow({p:c,r:max(.34*B,d*.045),a:own.ache.value*(f.hits?.85:.6),c:[1.5,.50,.11],long:.6});}
    if(spent&&(reek-=dt)<=0){reek=.10;puffs(R.barrel(S).mouth,1,{smoke:true,out:[0,1.1,.5],v:.35,wide:.16,a:.8,big:1.3,long:1.6,fall:-.5,warm:.5});}
    for(const q of late)if((q.t-=dt)<=0)q.f();late=late.filter(q=>q.t>0);
    if(lamp>=0){z.set(...plus(E,Q.Z,.55*B)).applyMatrix4(A);U.lampAt.value[lamp].set(z.x,z.y,z.z,9*B);const k=max(0,heat)*2.0+flash*5;U.lampCol.value[lamp].set(1.6*k,.52*k,.12*k);}
    if(ray){z.set(...plus(E,Q.Z,.55*B)).applyMatrix4(base);ray[1]=[z.x/10,z.y/10,z.z/10];ray[3]=max(0,heat)*.32+flash*.6;}
    {const N=night();dust.light.value.set(1.12-.78*N,1.02-.66*N,.92-.48*N);}
    hung.put(A);dust.view(A,dt);if(shine)shine.view(camera,clock);
  }
  const half=(i,front,p,d,v,o={})=>{const X=unit(cross([.2,.1,1],d));halves=halves.filter(q=>!(q.i===i&&q.front===front));halves.push({i,front,p,d,v,t:0,X,u:cross(d,X),w:rnd(5,11)*(random()<.5?-1:1),m:new M4(),...o});};
  function tell(v){
    const S=b.S,B=S.B,p=v.at,UP=[0,0,1];
    if(v.type==='pull')puffs(p,2,{out:[0,-.3,.5],a:.7});
    else if(v.type==='foot')puffs(p,4,{out:[0,-.25,.55],wide:.2,v:.8,a:.9});
    else if(v.type==='sign'){for(const f of S.feet)if(!f.off)puffs(f.at,3,{out:[0,-.3,.7],wide:.25,v:.9,big:1.2});}
    else if(v.type==='shot'){flash=1;const G=R.barrel(S,v.i);puffs(p,8,{smoke:true,out:mul(v.dir,3.4),v:1.1,big:1.5,warm:1.2,long:1.2,fall:-.2});dust.add({p:plus(p,v.dir,.2),kind:1,r:1.1*B,a:1.5,s:.10,c:[2.2,1.15,.42],long:.5});sparks(p,7,1.2,{out:mul(v.dir,7)});for(const f of S.feet)if(!f.off){sparks(f.at,3,1.4,{out:mul(v.dir,-1.6)});puffs(f.at,1,{out:[0,0,.5]});}}
    else if(v.type==='down'){/* what is left of its charge goes back to where it came from, and bursts in its slit */if(v.to){const w=plus(v.to,p,-1);dust.add({p:[...p],v:mul(w,1/.16),kind:2,r:.035,long:1.3,s:.17,fall:0,drag:0,c:[3,1.7,.7],a:1.6});late.push({t:.16,f(){const E=R.place(S,R.SLIT),Z=R.frame(S).Z;flash=1.2;dust.add({p:plus(E,Z,.2),kind:1,r:1.2*B,a:1.5,s:.14,c:[2.6,1.4,.5],long:.7});sparks(E,26,3.6,{out:mul(Z,3)});puffs(E,9,{smoke:true,out:mul(Z,1.4),v:1.3,big:1.8,warm:1.4,long:1.5,fall:-.3});}});}/* (its two halves tumble aside, not into his face) */dust.add({p:[...p],kind:1,r:.8,a:1.1,s:.12,c:[2.6,1.5,.6],long:.8});sparks(p,24,4.5,{out:mul(v.dir,2)});puffs(p,8,{smoke:true,v:1.6,big:1.5,warm:1.6,fall:-.1});const s=unit(cross(v.dir,UP));half(v.i,true,plus(p,v.dir,.2),v.dir,plus(plus(mul(v.dir,v.v*.08),s,S.toss=(S.toss>0?-1:1)*rnd(2.4,3.4)),[0,.6,2.2]));half(v.i,false,plus(p,v.dir,-.3),v.dir,plus(plus(mul(v.dir,v.v*-.06),s,-S.toss*.7),[0,1.8,1.2]));}
    else if(v.type==='land'||v.type==='hit'){if(v.type==='land'){dust.add({p:plus(p,v.n,.2),kind:1,r:1.0,a:1.2,s:.10,c:[2.2,1.2,.5],long:.5});sparks(p,14,3.2,{out:mul(v.n,2.6)});if(v.in==='rock')puffs(p,9,{out:mul(v.n,1.6),v:1.5,wide:.2,big:1.7,long:1.3});}const X=unit(cross([.1,.2,1],v.dir));if(v.type==='land'&&v.in==='rock')half(v.i,true,plus(p,v.dir,-.45*B),v.dir,[0,0,0],{stuck:true,X});else half(v.i,true,plus(p,v.dir,-.3),v.dir,plus(mul(v.dir,-1.5),[0,1.5,2.4]));half(v.i,false,plus(p,v.dir,-.6),v.dir,plus(plus(mul(v.dir,-2.2),v.n||UP,1.8),[rnd(-1,1),2.2,.8]));}
    else if(v.type==='rings'){dust.add({p:[...p],kind:1,r:.5,a:1.5,s:.09,c:HOT,long:.6});sparks(p,11,3.4,{out:mul(unit(plus(p,S.c,-1)),2)});}
    else if(v.type==='cracks'){const c=v.cut||p;sparks(c,14,2.6,{out:[0,0,1.6]});sparks(p,10,3,{out:[0,0,2]});dust.add({p:[...c],kind:1,r:.35,a:.9,s:.08,c:HOT,long:.3});puffs(p,4,{out:[0,-.2,.8]});}
    // (It bursts: a flash in the break, sparks, three splinters of it; dust where its point shakes in the rock.)
    else if(v.type==='breaks'){const L=legs[v.i],c=v.cut||p;L.tip=null;L.v=[rnd(-3,3),rnd(1,3),9];dust.add({p:[...c],kind:1,r:.55,a:1.5,s:.10,c:HOT,long:.4});sparks(c,34,3.8,{out:[0,.6,1.4],own:{s:rnd(.35,.6)}});puffs(p,7,{out:[0,-.2,1.0],v:1.1,big:1.2});puffs(c,3,{smoke:true,v:.8,big:.8,a:.6});
      for(let k=0;k<3;k++){const X=unit(ball(1)),d=unit(cross(X,[.3,.9,.2]));splinters=splinters.filter(q=>q.i!==k);splinters.push({i:k,p:plus(c,ball(.05)),v:[rnd(-1.6,1.6),rnd(1.4,3.2),rnd(.6,2.0)],X,d,u:cross(d,X),w:rnd(7,15)*(random()<.5?-1:1),t:0});}}
    else if(v.type==='spent'){for(const f of S.feet)if(!f.off)puffs(f.at,2,{out:[0,-.3,.5],wide:.2,v:.6});}
    // (The last two hooks come out of the rock: what they stood in comes with them.)
    else if(v.type==='drops')for(const q of v.from||[]){puffs(q,12,{out:[0,-.6,1.6],v:1.5,wide:.35,big:2.1,long:1.5});sparks(q,20,3.2,{out:[0,.5,2.2]});}
    else if(v.type==='rasps'){sparks(p,4,1.6,{out:[0,2.4,1.6]});if(random()<.6)puffs(p,1,{out:[0,.4,.8],big:1.3});}
    else if(v.type==='shut')puffs(R.barrel(S).mouth,4,{smoke:true,out:[0,.4,.5],a:.7,long:1.5,fall:-.35});
  }
  function goneAll(){hung.gone();dust.gone();if(shine)scene.remove(shine.mesh);if(lights){const i=lights.indexOf(ray);if(i>=0)lights.splice(i,1);}if(lamp>=0)U.lampCol.value[lamp].set(0,0,0);}
  return {view,tell,begin,gone:goneAll,mesh:hung.mesh,own};
}
if(typeof module!=='undefined')module.exports={tickForm};
