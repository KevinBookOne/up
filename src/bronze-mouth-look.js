'use strict';
// HOW THE BRONZE MOUTH LOOKS (bronze-mouth.js; browser only but for mouthForm): old dark bronze, its lips opened like an old bell and cast as the head of a beast that bites round them, bright where it is rubbed, green only in its hollows; his rock that has closed round it, his roots over it; the wheel of its carriage; its fire, what it throws, smoke, sparks, and the burnt place where it strikes. One mesh for all that is solid (each moving part a place of its own: bones), one for the burnt place, one for smoke, one for light.
// mouthForm(L, out): its triangles; out(x, y): how far his rock stands out there. mouthLook(scene, level, b, {march(x, y): the same, as the rock really is}): one of them in a level: lit as his rock is on the walking giant (world.shader), as his parts are in its room (kit-sky.js).
const mouthForm=(()=>{
  const {sin,cos,abs,max,min,floor,round,hypot,PI,ceil,pow,exp}=Math,TAU=PI*2,R=bronzeRules,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const {mix,ease,unit,cross,dot}=R,add=R.plus,sub=(a,b)=>add(a,b,-1),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],hash=R.hash,noise=(x,y,n=0)=>R.noise(x,y,n+.5);
  // What a point is made of; which bone it goes with. (The bones from barrel on are told along the barrel: x across, y over it, z where it looks, in its own size.)
  const S={DARK:1,BRONZE:3,HEAD:4,BARK:5,MOSS:7,GRASS:9,WOOD:12,GLOW:15,ROCK:20},BONE={fixed:0,barrel:1,stone:2,fly:3,fly2:4,shard:5,SHARDS:8,N:13};
  const bag=()=>({P:[],N:[],Q:[],T:[],I:[],K:[],bone:0});
  const v=(b,p,n,q,t)=>{b.P.push(p[0],p[1],p[2]);b.N.push(n[0],n[1],n[2]);b.Q.push(q[0],q[1],q[2],q[3]);b.T.push(t[0],t[1],t[2],t[3]);b.K.push(b.bone);return b.P.length/3-1;},f=(b,i,j,k)=>{b.I.push(i,j,k);};
  // ---------- forms (from the pictures' kit) ----------
  // A rod along places l, r thick, n sides.
  function rod(b,l,r,n,stuff,t,{caps=true}={}){let x=null,long=0;const W=typeof r==='function'?r:()=>r,rows=l.map((p,i)=>{const d=unit(sub(l[min(l.length-1,i+1)],l[max(0,i-1)]));x=x?unit(add(x,d,-dot(x,d))):unit(cross(abs(d[1])>.9?X:Y,d));const y=cross(d,x),q=W(i/(l.length-1));if(i)long+=hypot(...sub(p,l[i-1]));return Array.from({length:n+1},(_,m)=>{const a=m/n*TAU,e=add(mul(x,cos(a)),y,sin(a));return v(b,add(p,e,q),e,[a*q,long,.6,stuff],t);});});
    for(let i=1;i<rows.length;i++)for(let m=0;m<n;m++){f(b,rows[i-1][m],rows[i-1][m+1],rows[i][m]);f(b,rows[i][m],rows[i-1][m+1],rows[i][m+1]);}
    if(caps)for(const [i,s] of [[0,-1],[l.length-1,1]]){const d=mul(unit(sub(l[i?i:1],l[i?i-1:0])),s),c=v(b,l[i],d,[0,0,.1,stuff],t),o=rows[i].map(k=>v(b,[b.P[k*3],b.P[k*3+1],b.P[k*3+2]],d,[0,0,.05,stuff],t));for(let m=0;m<n;m++)s>0?f(b,o[m],o[m+1],c):f(b,o[m+1],o[m],c);}}
  // An outline prof drawn along places; up: which way its y looks. torn: its last end is ragged.
  function sweep(b,l,prof,up,stuff,t,{torn=0,seed=1}={}){const rows=[];let long=0;const n=prof.length;for(let i=0;i<l.length;i++){const d=unit(sub(l[min(l.length-1,i+1)],l[max(0,i-1)])),x=unit(cross(up,d)),y=cross(d,x);if(i)long+=hypot(...sub(l[i],l[i-1]));rows.push({c:l[i],d,x,y,s:long});}
    const at=(r,k,i)=>{const [a,c]=prof[k%n],j=torn&&i===l.length-1?(hash(k%n,seed,3)-.5)*torn:0;return add(add(add(r.c,r.x,a),r.y,c),r.d,j);};
    for(let k=0;k<n;k++){const [a0,c0]=prof[k],[a1,c1]=prof[(k+1)%n],w=hypot(a1-a0,c1-c0),nn=[(c1-c0)/w,-(a1-a0)/w];let last=null;rows.forEach((r,i)=>{const N=add(mul(r.x,nn[0]),r.y,nn[1]),q=[v(b,at(r,k,i),N,[0,r.s,.05,stuff],t),v(b,add(mul(at(r,k,i),.5),at(r,k+1,i),.5),N,[w/2,r.s,w/2,stuff],t),v(b,at(r,k+1,i),N,[w,r.s,.05,stuff],t)];if(last)for(let m=0;m<2;m++){f(b,last[m],last[m+1],q[m]);f(b,q[m],last[m+1],q[m+1]);}last=q;});}
    for(const [i,s] of [[0,-1],[rows.length-1,1]]){const r=rows[i],d=mul(r.d,s),o=prof.map((p,k)=>v(b,at(r,k,i),d,[p[0],p[1],.03,stuff],t));for(let k=1;k<n-1;k++)s>0?f(b,o[0],o[k],o[k+1]):f(b,o[0],o[k+1],o[k]);}}
  const beam=(b,a,c,w,h,up,stuff,t,o={})=>{const n=max(1,ceil(hypot(...sub(c,a))/1.4)),k=min(w,h)*.12,W=w/2,H=h/2,l=Array.from({length:n+1},(_,i)=>[0,1,2].map(j=>mix(a[j],c[j],i/n)));sweep(b,l,[[-W+k,-H],[W-k,-H],[W,-H+k],[W,H-k],[W-k,H],[-W+k,H],[-W,H-k],[-W,-H+k]],up,stuff,t,o);};
  // The head of a nail.
  function dome(b,c,z,r,h,stuff,t,n=7){const x=unit(cross(abs(z[1])>.9?X:Y,z)),y=cross(z,x),G=[[1,-.25],[1,.22],[.6,.8]].map(([q,k])=>Array.from({length:n},(_,m)=>{const a=m/n*TAU,e=add(mul(x,cos(a)),y,sin(a));return v(b,add(add(c,e,r*q),z,h*k),unit(add(mul(e,q),z,k*1.1)),[q,k,q>.9?.05:.4,stuff],t);})),top=v(b,add(c,z,h),z,[0,1,.4,stuff],t);for(let j=1;j<3;j++)for(let m=0;m<n;m++){const e=(m+1)%n;f(b,G[j-1][m],G[j-1][e],G[j][m]);f(b,G[j][m],G[j-1][e],G[j][e]);}for(let m=0;m<n;m++)f(b,G[2][m],G[2][(m+1)%n],top);}
  // A block w x h x d at c, its corners broken.
  function box(b,c,x,y,z,w,h,d,stuff,t,{chip=.03,bev=min(w,h,d)*.12,seed=1}={}){
    const H=[w/2,h/2,d/2],V=[];for(let i=0;i<8;i++){const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1],k=1-chip*pow(hash(i,seed,1),3)*2.2;V.push([s[0]*H[0]*mix(1,k,.35),s[1]*H[1]*mix(1,k,.5),s[2]*H[2]*k]);}
    const put=(p,n,q)=>v(b,add(add(add(c,x,p[0]),y,p[1]),z,p[2]),unit(add(add(mul(x,n[0]),y,n[1]),z,n[2])),q,t),corner={};
    for(const [a,l,s] of [[0,[0,2,6,4],-1],[0,[1,5,7,3],1],[1,[0,4,5,1],-1],[1,[2,3,7,6],1],[2,[0,1,3,2],-1],[2,[4,6,7,5],1]]){const n=[0,0,0];n[a]=s;const m0=l.reduce((m,i)=>add(m,V[i],.25),[0,0,0]),o=l.map(i=>{const r=V[i].map((q,k)=>k===a?q:q-Math.sign(q)*min(bev,abs(q)*.4));(corner[i]=corner[i]||[])[a]=r;return r;}),p=a===0?2:0,g=a===1?2:1,id=o.map(e=>put(e,n,[e[p],e[g],.10,stuff])),m=put(add(m0,n,(hash(seed,a*2+s,5)-.4)*.10*min(1,chip*8)),n,[m0[p],m0[g],min(w,h)*.5,stuff]);for(let k=0;k<4;k++)f(b,id[k],id[(k+1)%4],m);}
    for(const [i,j] of [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]){const ax=[0,1,2].find(k=>((i^j)>>k)&1),[p,q]=[0,1,2].filter(k=>k!==ax),n=[0,0,0];n[p]=i>>p&1?1:-1;n[q]=i>>q&1?1:-1;const e=[0,0,.02,stuff],a=put(corner[i][p],n,e),c1=put(corner[j][p],n,e),d1=put(corner[i][q],n,e),g=put(corner[j][q],n,e);f(b,a,c1,d1);f(b,d1,c1,g);}
    for(let i=0;i<8;i++){const n=[i&1?1:-1,i&2?1:-1,i&4?1:-1];f(b,...[0,1,2].map(k=>put(corner[i][k],n,[0,0,0,stuff])));}
  }
  // Turned on a lathe round z: prof: [[r, z, hard?] ..]; cut(a, r, z): so much of its r is left there; m: where it lies: {p, x, y, z}.
  function turned(b,prof,n,stuff,t,{cut=null,m=null}={}){let run=0;const at=q=>m?add(add(add(m.p,m.x,q[0]),m.y,q[1]),m.z,q[2]):q,way=q=>m?add(add(mul(m.x,q[0]),m.y,q[1]),m.z,q[2]):q;for(let i=0;i<prof.length-1;i++){const [r0,z0]=prof[i],[r1,z1]=prof[i+1],l=hypot(r1-r0,z1-z0)||1e-6,nn=j=>{const [a,b1]=prof[j],[d,e]=prof[j+1],q=hypot(d-a,e-b1)||1e-6;return [(e-b1)/q,-(d-a)/q];},N=nn(i),A=i>0&&!prof[i][2]?nn(i-1):N,C=i<prof.length-2&&!prof[i+1][2]?nn(i+1):N,e0=prof[i][2]?.05:.3,e1=prof[i+1][2]?.05:.3;let last=null;
      for(let k=0;k<=n;k++){const a=k/n*TAU,x=cos(a),y=sin(a),w0=cut?cut(a,r0,z0):1,w1=cut?cut(a,r1,z1):1,q=[[r0*w0,z0,A,run,e0],[r1*w1,z1,C,run+l,e1]].map(([r,z,h,s,e])=>{const nr=h[0]+N[0],nz=h[1]+N[1],g=hypot(nr,nz)||1;return v(b,at([x*r,y*r,z]),way([x*nr/g,y*nr/g,nz/g]),[a*max(r0,r1,.2),s,e,stuff],t);});if(last){f(b,last[0],q[0],last[1]);f(b,last[1],q[0],q[1]);}last=q;}run+=l;}}
  // A blade of grass.
  function leaf(b,p,d,n,long,t){const w=unit(cross(d,n)),o=[[-.5,0],[.5,0],[-.5,1],[.5,1]].map(([x,y])=>v(b,add(add(p,w,x*long*.26),add(mul(d,long),n,-long*.25*y),y),n,[x,y,.5,S.GRASS],t));f(b,o[0],o[1],o[2]);f(b,o[1],o[3],o[2]);}
  // A lump of him, burning inside: 1 thick; n: how fine.
  function lump(b,seed,n){const G=[],P=Array.from({length:16},(_,i)=>{const z=1-2*(i+.5)/16,a=i*2.4+seed,q=Math.sqrt(1-z*z);return [cos(a)*q,z,sin(a)*q,.74+.34*hash(i,seed,2)];}),W=d=>{let m=9;for(const p of P){const k=d[0]*p[0]+d[1]*p[1]+d[2]*p[2];if(k>.05)m=min(m,p[3]/k);}return m*(1+.12*(R.noise(d[0]*4+9,d[1]*4+9,d[2]*4+seed)-.5)+.07*(R.noise(d[0]*11+9,d[1]*11+9,d[2]*11+seed)-.5));};
    const at=(j,i)=>{const a=j/n*PI,q=i/n*PI,d=[sin(a)*cos(q),cos(a),sin(a)*sin(q)];return mul(d,W(d));};for(let j=0;j<=n;j++)for(let i=0;i<=n*2;i++){const e=.25,m=unit(cross(sub(at(j,i-e),at(j,i+e)),sub(at(j-e,i),at(j+e,i)))),p=at(j,i);G.push(v(b,p,j===0||j===n?unit(p):mul(m,dot(m,p)<0?-1:1),[i*.1,j*.1,.3,S.GLOW],[.5,1,0,1]));}for(let j=0;j<n;j++)for(let i=0;i<n*2;i++){const a=j*(n*2+1)+i;f(b,G[a],G[a+1],G[a+n*2+1]);f(b,G[a+1],G[a+n*2+2],G[a+n*2+1]);}}

  // ---------- the beast's head its lips are cast as ----------
  // at(a, u): a: round it (0..1, from its right side over its top), u: from its neck (0) over the rim (RIM) down into the bore (1). map(W, H): of each place: which way it looks, how hollow it lies (0 worn edge .. .35 plain .. 1 deep in a fold).
  const HEAD=(()=>{
    const PROF=[[.80,1.90],[.825,2.2],[.835,2.55],[.885,2.85],[.97,3.12],[1.08,3.40],[1.165,3.60],[1.205,3.71],[1.195,3.79],[1.12,3.835],[1.02,3.805],[.92,3.76],[.83,3.70],[.760,3.61],[.735,3.52],[.755,3.43],[.80,3.36]],TOP=8,RIM=.42,MANY=480;
    // The line as it is turned, r and z at even steps of u; o: how far from its middle, as if it were laid out flat (1.2 at the rim, more along its neck).
    const line=(()=>{const q=[],P=i=>PROF[max(0,min(PROF.length-1,i))],cat=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);let s=0,top=0;for(let i=0;i<PROF.length-1;i++)for(let j=0;j<40;j++){const t=j/40,p=[0,1].map(k=>cat(P(i-1)[k],P(i)[k],P(i+1)[k],P(i+2)[k],t));if(q.length)s+=hypot(p[0]-q[q.length-1][0],p[1]-q[q.length-1][1]);if(i===TOP&&!j)top=s;q.push([p[0],p[1],s]);}
      const o=[];let i=0;for(let n=0;n<=MANY;n++){const u=n/MANY,w=u<RIM?u/RIM*top:top+(u-RIM)/(1-RIM)*(s-top);while(i<q.length-2&&q[i+1][2]<w)i++;const t=min(1,max(0,(w-q[i][2])/(q[i+1][2]-q[i][2]||1))),r=mix(q[i][0],q[i+1][0],t),z=mix(q[i][1],q[i+1][1],t);o.push([r,z,u<RIM?1.195+top-w:min(1.195,r-max(0,3.46-z)*.5)]);}
      return o.map((p,n)=>{const a=o[max(0,n-1)],b=o[min(MANY,n+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [...p,-(b[1]-a[1])/-l,-(b[0]-a[0])/l];});})();
    const G=(x,w)=>{x/=w;return x*x>9?0:exp(-x*x);},to=(x,y,l)=>{let m=9,at=0;for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[c,d]=l[i],e=c-a,f=d-b,t=max(0,min(1,((x-a)*e+(y-b)*f)/(e*e+f*f))),q=hypot(x-a-e*t,y-b-f*t);if(q<m){m=q;at=(i-1+t)/(l.length-1);}}return [m,at];};
    // BEAST: 1: a beast's head; 0: plain lips, rolled, of the same metal (the owner's choice).
    const BEAST=1,BROW=[[.13,1.01],[.30,1.12],[.60,1.265],[.96,1.325]],FOLD=[[.34,.90],[.80,.955],[1.28,.955],[1.72,.84]],EYE=[.55,1.085];
    // How far it stands out there. p: from its top (rad, to both sides), o: see line.
    function out(p,o){
      const q=abs(p),dents=-.055*G(p-1.25,.13)*G(o-1.22,.10)-.04*G(p+2.3,.10)*G(o-1.2,.09);let h=0;
      if(!BEAST)return dents+.040*G(o-1.17,.060)+.022*G(o-.80,.045)+.055*ease(1.86,1.875,o)*(1-ease(1.985,2.0,o))-.012*G(o-1.84,.02)-.012*G(o-2.02,.02);
      // Its mane: a few great locks like flames, row behind row, each over the next.
      const o0=1.34-.16*ease(.9,1.5,q)-.11*ease(1.7,2.5,q);
      if(o>o0-.02){let m=0;for(let j=max(0,ceil((o-o0-.74)/.42)),J=min(5,floor((o-o0)/.42));j<=J;j++){const y=max(0,(o-o0-j*.42)/.74);if(y<0||y>1)continue;const a=p/TAU*16+(j&1?.5:0)+.30*sin(y*2.7+j)*(p<0?-1:1)*min(1,q*4)*min(1,(PI-q)*4),c=floor(a),x=(a-c-.5)*2,w=.99*pow(1-y,.50)+.01;if(abs(x)>=w)continue;const e=x/w;m=max(m,pow(1-e*e,.5)*(.030+.085*pow(y+.02,.6)*(.85+.3*hash(c,j,5)))*ease(-.02,.34,y)-.014*G(e,.13)*min(1,y*3));}h+=m*(1-ease(2.80,3.08,o));}
      if(o<1.42&&o>.60){
        const c=1-ease(1.34,1.42,o);let f=0;
        // Two great brows, drawn together over its nose; under them the eyes lie deep.
        const [b,s]=q<1.45&&o>.78?to(q,o,BROW):[9,0];f+=.255*G(b,.088)*(.86+.14*sin(s*13+.8))*ease(-.10,.16,s)*(1-.5*ease(.72,1,s));f-=.115*G(hypot((q-EYE[0])/1.2,o-EYE[1]),.140);const d=hypot(q-EYE[0],(o-EYE[1])*1.1);if(o<EYE[1]+.03)f+=.050*G(d-.215,.034);
        // Its snout over the hole: broad, with open nostrils; its ridge goes up between the brows.
        f+=.300*G(q,.27)*G(o-.945,.120)+.135*G(q,.135)*ease(.94,1.04,o)*(1-ease(1.20,1.38,o))+.110*G(q-.285,.085)*G(o-.900,.072)-.20*G(q-.160,.064)*G(o-.845,.048);
        // Lips drawn back from its teeth, one deep fold from the nose down to the corner of the mouth, cheeks, chin.
        const up=1-ease(1.68,1.84,q),low=ease(1.92,2.06,q);f+=(.078*up+.080*low)*G(o-.805,.052)-.034*G(o-.885,.026)*(up*ease(.3,.45,q)+low);if(o>.74&&o<1.20&&q<2.1)f+=.085*G(to(q,o,FOLD)[0],.050);
        f+=.100*G(q-1.28,.26)*G(o-1.11,.095)-.130*G(q-1.86,.12)*(1-ease(.84,1.04,o))+.125*G(PI-q,.38)*G(o-.995,.095)-.035*G(PI-q,.05)*G(o-.995,.07);f+=.075*G(hypot(q-1.0,o-1.31),.17);h+=f*c;}
      // (Old: knocked, worn unevenly.)
      return h+dents+.005*sin(p*2+1.3+1.7*sin(o*3.1))*sin(o*4.3+1.1*sin(p*3));}
    // How much wind and hands have rubbed it there: lips, brows, snout; hardly its mane.
    const rubbed=(p,o)=>{const q=abs(p);if(!BEAST)return .30+.70*max(G(o-1.17,.10),G(o-.80,.07));return min(1,.14+.9*(q<1.5&&o<1.42?G(to(q,o,BROW)[0],.11):0)+.9*G(q,.30)*G(o-.96,.16)+.95*G(o-.805,.06)+.35*G(o-1.16,.12));};
    function at(a,u){const p=(((a*TAU-PI/2)%TAU)+TAU+PI)%TAU-PI,k=min(MANY,max(0,u*MANY)),i=min(MANY-1,floor(k)),t=k-i,A=line[i],B=line[i+1],o=mix(A[2],B[2],t),h=out(p,o),f=u>RIM?.45*ease(RIM,RIM+.12,u):0;let nr=mix(A[3],B[3],t),nz=mix(A[4],B[4],t)+f;const l=hypot(nr,nz)||1;nr/=l;nz/=l;
      const r=max(mix(A[0],B[0],t)+nr*h,.665),z=mix(A[1],B[1],t)+nz*h;return [cos(a*TAU)*r,sin(a*TAU)*r,z];}
    const way=(a,u,e=.0016)=>unit(cross(sub(at(a+e,u),at(a-e,u)),sub(at(a,min(1,u+e*2)),at(a,max(0,u-e*2)))));
    function map(W,H){const P=new Float32Array(W*H*3),o=new Float32Array(W*H*4);for(let j=0;j<H;j++)for(let i=0;i<W;i++)P.set(at((i+.5)/W,(j+.5)/H),(j*W+i)*3);
      const g=(i,j)=>(min(H-1,max(0,j))*W+(i+W)%W)*3;for(let j=0;j<H;j++){const near=j/H>RIM,O=line[min(MANY,round((j+.5)/H*MANY))][2];for(let i=0;i<W;i++){const c=(j*W+i)*3,l=g(i-1,j),r=g(i+1,j),d=g(i,j-1),u=g(i,j+1),ax=P[r]-P[l],ay=P[r+1]-P[l+1],az=P[r+2]-P[l+2],bx=P[u]-P[d],by=P[u+1]-P[d+1],bz=P[u+2]-P[d+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const n=hypot(x,y,z)||1;x/=n;y/=n;z/=n;let e=0;
        // (Over its surroundings, near and wider: an edge; under them: a fold.)
        for(const [s,t,w] of near?[[2,3,1.5],[6,9,1.3]]:[[2,1,1.5],[6,3,1.3]]){const A=g(i-s,j),B=g(i+s,j),C=g(i,j-t),D=g(i,j+t),m=k=>P[c+k]-(P[A+k]+P[B+k]+P[C+k]+P[D+k])/4,v=m(0)*x+m(1)*y+m(2)*z;e+=w*v/(hypot(P[B]-P[A],P[B+1]-P[A+1],P[B+2]-P[A+2])*.5+1e-4);}
        const k=(j*W+i)*4;o[k]=x;o[k+1]=y;o[k+2]=z;if(e>0)e*=rubbed((((i+.5)/W*TAU-PI/2+PI+TAU)%TAU)-PI,O);o[k+3]=min(1,max(0,.37-e*.62));}}return o;}
    // (Whatever grows out of it: a round thing closed in itself; fn(s, v): its places, e(s, v): how hollow.)
    const grow=(b,n,m,fn,e,t,q)=>{const id=[],turnOf=(s,v0,d=.02)=>cross(sub(fn(s,v0+d),fn(s,v0-d)),sub(fn(min(1,s+d),v0),fn(max(0,s-d),v0))),side=dot(turnOf(.5,.13),sub(fn(.5,.13),mul(add(fn(.5,.13),fn(.5,.63)),.5)))<0?-1:1;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const s=i/n,v0=j/m,c=fn(s,v0),w=mul(unit(turnOf(s,v0)),side);id.push(v(b,c,w.some(x=>!isFinite(x))||hypot(...w)<.5?[0,0,1]:w,q?q(s,v0):[s,v0,e(s,v0),S.BRONZE],t));}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;f(b,id[a],id[a+1],id[a+m+1]);f(b,id[a+1],id[a+m+2],id[a+m+1]);}};
    function put(b){
      const NA=92,NU=36,id=[];for(let j=0;j<=NU;j++)for(let i=0;i<=NA;i++){const a=i/NA,u=j/NU;id.push(v(b,at(a%1,u),way(a%1,u),[a,u,.35,S.HEAD],[.45,.95,.34,0]));}for(let j=0;j<NU;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i;f(b,id[a],id[a+1],id[a+NA+1]);f(b,id[a+1],id[a+NA+2],id[a+NA+1]);}
      // The plain place there (o: as in line), and its ways: out from the middle, round it.
      const spot=(p,o,h=0)=>{const i=line.findIndex((l,n)=>n/MANY>RIM&&l[2]<=o),l=line[i],a=PI/2+p,R=[cos(a),sin(a),0];return {p:[R[0]*(l[0]+l[3]*h),R[1]*(l[0]+l[3]*h),l[1]+(l[4]+.3)*h],R,T:[-R[1],R[0],0]};};
      if(BEAST)for(const s of [-1,1]){
        // Eyes: round, a hole bored in each: its fire is seen through it.
        const c=spot(s*EYE[0],EYE[1],-.02),z=unit(add(add(c.R,Z,1.5),c.T,s*.25)),x=unit(cross(Y,z)),y=cross(z,x);grow(b,7,12,(q,a)=>{const w=q*1.9,g=a*TAU;return add(add(add(c.p,x,sin(w)*cos(g)*.172),y,sin(w)*sin(g)*.172),z,cos(w)*.172);},0,[2,1,0,0],(q,a)=>[q*1.9*cos(a*TAU),q*1.9*sin(a*TAU),.1,S.BRONZE]);
        // Horns, laid back, ringed.
        // (They stand off its outline: out and up, then back.)
        const e=spot(s*.98,1.17,-.05),way=q=>add(add(add(e.p,e.R,-.08+.86*q-.30*q*q),Z,-.10-.10*q-.52*q*q),e.T,s*(-.02*q-.26*q*q));grow(b,12,8,(q,a)=>{const g=a*TAU,d=unit(sub(way(q+.02),way(q-.02))),x=unit(cross(d,e.T)),y=cross(d,x),w=.142*pow(1-q*.985,.60);return add(add(way(q),x,cos(g)*w),y,sin(g)*w);},q=>.3-.28*ease(.6,1,q),[3,.95,.2,0]);}
      // Teeth, long ones at the corners: rubbed bright.
      const tooth=(p,o,long,thick,low)=>{const c=spot(p,o,-.01),d=unit(add(mul(c.R,-.62),Z,.80)),x=c.T,y=cross(d,x);grow(b,4,6,(q,a)=>{const g=a*TAU,w=thick*pow(1-q*.97,.62);return add(add(add(add(c.p,d,-.03+(long+.03)*q),x,cos(g)*w*.85),y,sin(g)*w),Z,long*.28*q*q);},q=>.34-.34*ease(0,.5,q),[.3,1,-1,0]);};
      if(BEAST)for(const s of [-1,1]){for(const [p,l] of [[.15,.15],[.42,.17]])tooth(s*p,.805,l,.062);tooth(s*.74,.87,.38,.102);tooth(s*1.14,.815,.19,.066);tooth(PI-s*.22,.805,.15,.062);tooth(PI-s*.66,.86,.34,.096);}
      else for(let i=0;i<20;i++){const a=i/20*TAU,r=.995;dome(b,[cos(a)*r,sin(a)*r,3.07],[cos(a),sin(a),-.3],.045,.04,S.BRONZE,[.7,1,.2,0],9);}
    }
    return {at,out,map,put,RIM};
  })();

  // ---------- all of it ----------
  function make(L,out){
    const b=bag(),{A,D,k}=L,on=(bone,g)=>{b.bone=bone;g();b.bone=0;},place=(x,y,z)=>add(add(add(A,L.X,x*k),L.U,y*k),D,z*k);
    // left: it looks to the left, as in its film; else all that lies round it is the other way round.
    const left=L.e[0]<=0?1:-1,ring=(a,q,z)=>place(left*cos(a)*q,sin(a)*q,z),turn=Math.atan2(L.e[1],L.e[0]*left)-PI*1.19,wall=(x,y,o=0)=>{const c=cos(turn),s=sin(turn),u=(x*c-y*s)*left*k,w=(x*s+y*c)*k;return [u,w,out(u,w)+o*k];};
    // ---------- the barrel ----------
    on(BONE.barrel,()=>{const t=[.45,.95,.34,.0],t2=[.60,.95,.34,.5];
      // (Each edge of it broken a little: rubbed bright there; where one thing meets the next it lies deep.)
      const lathe=(l,n,t)=>{const o=[];l.forEach(([r,z,e],i)=>{const a=l[i-1],c=l[i+1];if(!a||!c){o.push([r,z,.35]);return;}const d=(q,w)=>{const m=hypot(q[0]-r,q[1]-z);return [r+(q[0]-r)*min(.45,w/m),z+(q[1]-z)*min(.45,w/m)];};const A=d(a,.012),C=d(c,.012);if(hypot(a[0]-r,a[1]-z)>.2)o.push([...d(a,.075),.35]);o.push([...A,e],[...C,e]);if(hypot(c[0]-r,c[1]-z)>.2)o.push([...d(c,.075),.35]);});
        const N=o.map((p,i)=>{const a=o[max(0,i-1)],c=o[min(o.length-1,i+1)],w=(q,g)=>{const m=hypot(g[0]-q[0],g[1]-q[1])||1;return [(g[1]-q[1])/m,-(g[0]-q[0])/m];},x=w(a,p),y=w(p,c);return i===0?y:i===o.length-1?x:unit([x[0]+y[0],x[1]+y[1],0]);}),id=[];
        o.forEach((p,i)=>{for(let k=0;k<=n;k++){const a=k/n*TAU,x=cos(a),y=sin(a);id.push(v(b,[x*p[0],y*p[0],p[1]],[x*N[i][0],y*N[i][0],N[i][1]],[a,p[1],p[2],S.BRONZE],t));}});for(let i=0;i<o.length-1;i++)for(let k=0;k<n;k++){const a=i*(n+1)+k;f(b,id[a],id[a+1],id[a+n+1]);f(b,id[a+1],id[a+n+2],id[a+n+1]);}};
      lathe([[.99,.0],[.98,.39,.85],[1.10,.40,.05],[1.10,.61,.05],[.95,.64,.85],[.91,1.50,.35],[.905,1.72,.85],[1.01,1.765,.06],[1.03,1.85,.12],[1.01,1.935,.06],[.79,1.99]],54,t2);
      // Its head; what lies behind its mane is the ring of the barrel, the one goes into the other: so no gap is between them.
      HEAD.put(b);
      for(let i=0;i<16;i++){const a=i/16*TAU;dome(b,[cos(a)*1.09,sin(a)*1.09,.505],[cos(a),sin(a),0],.055,.055,S.BRONZE,[.7,1,.2,0],9);}
      // Two handles; what it turned on in its carriage, broken off short.
      for(const s of [-1,1]){const l=[];for(let i=0;i<=8;i++){const q=i/8*PI;l.push([s*.34,.88+.30*sin(q),1.15-.32*cos(q)]);}rod(b,l,q=>.060+.022*sin(q*PI),10,S.BRONZE,[.7,1,.2,0]);const m={p:[0,0,1.42],x:[0,0,-s],y:Y,z:[s,0,0]};turned(b,[[.30,.80,1],[.30,.98,1],[.21,.99,1],[.20,1.24],[.17,1.30],[0,1.27,1]],22,S.BRONZE,[.35,.9,.45,.2],{m});}
      // A line of raised signs on its back.
      for(let i=0;i<9;i++){const a=-.9+i*.225+PI/2,r=.90,c=[cos(a)*r,sin(a)*r,1.38],n=[cos(a),sin(a),0],x=[-sin(a),cos(a),0],h=hash(i,3,3);box(b,add(c,n,.02),x,Z,n,.045,.22+.08*h,.06,S.BRONZE,[.8,1,.1,0]);if(h>.4)box(b,add(add(c,n,.02),Z,.06*(h-.6)*4),x,Z,n,.13,.045,.06,S.BRONZE,[.8,1,.1,0]);}
      // The bore, dark in front, its fire deep in it.
      turned(b,[[.765,3.545],[.712,3.53],[.675,2.9],[.64,2.2]],30,S.DARK,[.2,.55,.3,1]);turned(b,[[.64,2.2],[.62,1.3],[.45,.9],[.0,.75]],30,S.GLOW,[.5,1,0,0]);});
    // What it throws: ready in the bore, in the air (two at most), in pieces.
    on(BONE.stone,()=>lump(b,3,14));on(BONE.fly,()=>lump(b,3,18));on(BONE.fly2,()=>lump(b,5,14));for(let i=0;i<BONE.SHARDS;i++)on(BONE.shard+i,()=>lump(b,11+i,6));
    // ---------- his rock has closed round it ----------
    {const NA=104,NZ=44,G=[],axis=(a,c,s)=>{const x=cos(a)*s,y=sin(a)*s;return [L.X[0]*x+L.U[0]*y+D[0]*c,L.X[1]*x+L.U[1]*y+D[1]*c,L.X[2]*x+L.U[2]*y+D[2]*c];};
      for(let i=0;i<=NA;i++){const a=(i%NA)/NA*TAU;let t0=.35;while(t0<1.5&&R.hump(L,axis(a,cos(t0),sin(t0)))*sin(t0)<1.03*k)t0+=.02;const col=[];for(let j=0;j<=NZ;j++){const q=j/NZ,th=j?t0+(PI-t0)*pow((j-1)/(NZ-1),.92):t0,d=axis(a,cos(th),sin(th)),r=R.hump(L,d);col.push(j?[add(A,d,r),d,q]:[add(add(A,d,r),axis(a,.35,-.6),.16*k),d,q]);}G.push(col);}
      const F=p=>{const d=sub(p,A),l=hypot(...d);return l-R.hump(L,mul(d,1/l));},id=[];for(let i=0;i<=NA;i++)for(let j=0;j<=NZ;j++){const [p,d,q]=G[i][j],e=.05*k,n=unit([F(add(p,X,e))-F(add(p,X,-e)),F(add(p,Y,e))-F(add(p,Y,-e)),F(add(p,Z,e))-F(add(p,Z,-e))]),h=p[2]-out(p[0],p[1]);id.push(v(b,p,n,[i/NA*9,q*6,h,S.ROCK],[.4,min(j<2?.35:j<4?.7:1,mix(.42,1,ease(-.1,1.3,h/k))),.2,0]));}
      for(let i=0;i<NA;i++)for(let j=0;j<NZ;j++){const a=i*(NZ+1)+j,c=a+NZ+1;if([a,a+1,c,c+1].every(q=>b.Q[id[q]*4+2]<-.7*k))continue;f(b,id[a],id[a+1],id[c]);f(b,id[c],id[a+1],id[c+1]);}
      for(let i=0;i<b.Q.length/4;i++)if(b.Q[i*4+3]===S.ROCK)b.Q[i*4+2]=.5;}
    // The place on the hump that way, a little over it.
    const skin=(d,o=.06)=>{d=unit(d);return add(A,d,R.hump(L,d,false)+o*k);};
    // Blocks that broke off as it struck: at its lips of rock, and below on the wall.
    for(let i=0;i<13;i++){const a=hash(i,2,7)*TAU,q=2.55+.75*hash(i,5,7),x=(cos(a)*q+A[0]/k)*k,y=(sin(a)*q+A[1]/k)*k;if(cos(a)*L.e[0]+sin(a)*L.e[1]>.55)continue;const z=out(x,y),n=unit([cos(a)*.5,sin(a)*.5,.8]),x1=unit(cross([.3,1,.1],n)),s=k*(.30+.42*hash(i,1,7));box(b,[x,y,z-.05*k],x1,cross(n,x1),n,s*1.25,s,s*.9,S.ROCK,[hash(i,6,4),.8,.2,0],{chip:.24,bev:.06*k,seed:i+40});}
    // ---------- roots over it, moss, grass ----------
    const root=(l,r,id)=>{const n=34,P=l,c=[];/* (through all of its places, softly) */for(let i=0;i<P.length-1;i++){const p0=P[max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[min(P.length-1,i+2)],m=max(3,round(n/(P.length-1)));for(let j=0;j<m;j++){const t=j/m;c.push([0,1,2].map(g=>.5*(2*p1[g]+(p2[g]-p0[g])*t+(2*p0[g]-5*p1[g]+4*p2[g]-p3[g])*t*t+(3*p1[g]-p0[g]-3*p2[g]+p3[g])*t*t*t)));}}c.push(P[P.length-1]);rod(b,c,q=>k*(r*(1-.60*q)*(.62+.75*noise(q*11,id,3)+.25*noise(q*31,id,4))+.012),9,S.BARK,[hash(id,1,1),.95,0,.5]);};
    const o3=(a,b1,c)=>add(add(mul(D,a),Y,b1),Z,c);
    root([wall(1.5,2.9,-.1),wall(1.0,2.5,.25),skin(o3(-.5,.9,.55),.10),skin(o3(.25,.85,.50),.12),ring(1.45,1.20,1.05),ring(.9,1.08,1.35),ring(.25,1.05,1.62),ring(-.5,1.05,1.80),ring(-1.2,1.08,1.75),wall(-.7,-1.75,.75),wall(-.8,-2.9,.05),wall(-.9,-3.3,-.1)],.165,1);
    root([wall(2.6,.5,-.1),skin(o3(-.9,.2,.35),.09),skin(o3(-.45,-.1,.9),.10),skin(o3(.2,-.35,.85),.10),ring(-.75,1.16,.95),ring(-1.35,1.20,.8),wall(.1,-2.2,.45),wall(.4,-3.4,.02),wall(.5,-3.9,-.1)],.13,2);
    root([skin(o3(.1,.95,-.15),.05),ring(1.9,1.10,1.0),ring(1.75,1.0,1.5),ring(1.6,1.03,1.9),ring(1.2,.99,2.08),ring(.7,.97,2.02)],.070,3);root([ring(2.2,1.16,.9),ring(2.0,1.0,1.4),ring(2.5,.98,2.05),ring(3.2,1.0,2.25),add(ring(3.6,1.10,2.35),Y,-.6*k),add(ring(3.7,1.15,2.35),Y,-1.35*k)],.060,4);
    // (Thin ones hang from it.)
    for(let i=0;i<5;i++){const p=ring(-.3-i*.30,1.03,1.5+i*.36),l=[p];for(let j=1;j<8;j++)l.push([p[0]+(noise(j*.5,i,3)-.5)*.10*j*k,p[1]-j*.17*(1+.8*hash(i,1,1))*k,p[2]+(noise(j*.5,i,4)-.5)*.10*j*k]);rod(b,l,q=>.022*k*(1-.8*q),4,S.BARK,[hash(i,1,5),.95,0,.3],{caps:false});}
    {const G=[],pad=[];for(let j=0;j<=12;j++)for(let i=0;i<=12;i++){const a=PI/2-.95+i/12*1.9,z=.95+j/12*1.10,e=min(1,min(i,12-i)/3.2)*min(1,min(j,12-j)/2.5),q=.90+.06*(1-z/3)+.12*e*(.5+noise(i*.6,j*.6,3)),p=ring(a,q,z);G.push(v(b,p,unit(add(sub(p,place(0,0,z)),Y,.4*k)),[i*.2,j*.2,e*1.3+.05,S.MOSS],[.4,.95,0,1]));}for(let j=0;j<12;j++)for(let i=0;i<12;i++){const a=j*13+i;f(b,G[a],G[a+1],G[a+13]);f(b,G[a+1],G[a+14],G[a+13]);}
      for(let i=0;i<170;i++){const h=n=>hash(i,n,9),up=unit([h(3)-.5,1.1,h(4)-.5]),n=unit([h(5)-.5,.1,h(6)-.5]);let p;if(i<95)p=ring(PI/2+(h(1)-.5)*1.6,.97,1.0+1.0*pow(h(2),1.3));else{const d=unit(add(add(mul(D,(h(1)-.62)*1.3),Y,1),Z,(h(2)-.3)*1.2));p=skin(d,-.03);}leaf(b,p,up,n,(.20+.24*h(7))*k,[h(8),.95,0,0]);}}
    // ---------- the wheel of its carriage, half in the rock under it ----------
    {const c=wall(1.15,-2.15,.38),ax=unit([.24*left,.42,1]),x=unit(cross(Y,ax)),y=cross(ax,x),W=1.22*k,l=[],a0=left>0?2.6:-.9;for(let i=0;i<=22;i++){const a=a0+i/28*TAU;l.push(add(add(c,x,cos(a)*W),y,sin(a)*W));}sweep(b,l,[[-.13,-.10],[.13,-.10],[.13,.10],[-.13,.10]].map(p=>p.map(q=>q*k)),ax,S.WOOD,[.3,.9,.4,.5],{torn:.5*k,seed:3});
      for(let i=0;i<10;i++){const a=a0+i/10*TAU;if(i===8)continue;const e=i===9?.55:i===6?.7:1;beam(b,add(add(c,x,cos(a)*.14*k),y,sin(a)*.14*k),add(add(c,x,cos(a)*W*.98*e),y,sin(a)*W*.98*e),.12*k,.10*k,ax,S.WOOD,[hash(i,3,3),.9,.35,.3],{torn:e<1?.3*k:0,seed:i});}
      turned(b,[[0,-.3,1],[.2,-.3,1],[.26,0],[.2,.3,1],[0,.3,1]].map(([r,z,h])=>[r*k,z*k,h]),14,S.WOOD,[.5,.9,.5,.3],{m:{p:c,x,y,z:ax}});rod(b,[add(c,ax,-.5*k),add(c,ax,.62*k)],.10*k,8,S.DARK,[.4,.9,.6,0]);}
    return b;
  }
  return Object.assign(make,{S,BONE,bag,rod,box,turned,lump,hash,HEAD});
})();

// ==================== its surface ====================
// From the pictures' kit (vet/enemies/make/kit.js), what it needs of it; the end (how light falls on it) is the level's.
const mouthSkin=(()=>{
  const {S,BONE}=mouthForm,N=BONE.N;
  const PLACE=`attribute vec4 q,tell;attribute float bone;uniform mat4 bones[${N}];uniform float hot[${N}];varying vec4 vQ,vT;varying vec3 vP;varying float vB,vH;varying mat3 vR;
    void skin(out vec3 P,out vec3 N){int k=int(bone+.5);vQ=q;vT=tell;vP=position;vB=bone;vH=hot[k];mat4 m=bones[k];P=(m*vec4(position,1.)).xyz;N=mat3(m)*normal;vR=mat3(m);}`;
  const HEAD=`uniform sampler2D colorMap,rockNormal,headMap;uniform float dotAt,fire,soot;varying mat3 vR;varying vec3 vO;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;varying float vB,vH;
    vec4 G(vec3 p,float s,float w){return textureLod(grainMap,p/(s*16.),max(0.,log2(w*4./s)));}
    vec3 gx,gy;vec4 scan(vec3 q,vec3 w,float s){vec3 X=gx*s,Y=gy*s;q*=s;vec4 r=vec4(0.);
      if(w.x>.02){vec2 n=textureGrad(rockNormal,q.zy,X.zy,Y.zy).xy-.5;r+=vec4(0.,n.y,n.x,dot(textureGrad(colorMap,q.zy,X.zy,Y.zy).rgb,vec3(.4)))*w.x;}
      if(w.y>.02){vec2 n=textureGrad(rockNormal,q.xz,X.xz,Y.xz).xy-.5;r+=vec4(n.x,0.,n.y,dot(textureGrad(colorMap,q.xz,X.xz,Y.xz).rgb,vec3(.4)))*w.y;}
      if(w.z>.02){vec2 n=textureGrad(rockNormal,q.xy,X.xy,Y.xy).xy-.5;r+=vec4(n.x,n.y,0.,dot(textureGrad(colorMap,q.xy,X.xy,Y.xy).rgb,vec3(.4)))*w.z;}return r;}
    // How something glows: z: 0 dark, .35 red, 1 orange, 2.4 white.
    vec3 glows(vec3 c,float z){c=mix(c,vec3(.85,.10,.012),smoothstep(.0,.35,z));c=mix(c,vec3(2.2,.75,.10),smoothstep(.35,1.,z));return mix(c,vec3(4.,2.6,1.),smoothstep(1.,2.4,z));}`;
  // (stone: his rock, in the way the level draws it; lit there.)
  const BODY=`int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),w=away*dotAt,id=vT.x,open=vT.y,e=vQ.z;vec3 n=normalize(vN),to=normalize(cameraPosition-vW);
      vec3 ax=pow(abs(n),vec3(4.));ax/=ax.x+ax.y+ax.z;gx=dFdx(vP);gy=dFdy(vP);float o=max(0.,log2(w*150.)),i0=floor(o),f0=smoothstep(.1,.9,o-i0),z=exp2(-i0)*.42;
      bool met=s==3||s==4;vec4 t1=met?scan(vP,ax,.8):mix(scan(vP,ax,z),scan(vP,ax,z*.5),f0),g1=G(vP+id*31.,7.,w),g2=G(vP.zxy+id*17.,1.9,w),g3=G(vP,.50,w),g4=G(vP.yzx,.13,w),run=textureLod(grainMap,vec3(vP.x/2.2,vP.y/26.,vP.z/2.2)/4.+.3,0.);
      float hither=1.-smoothstep(16.,45.,away);vec4 t2=hither>0.&&!met?scan(vP+1.7,ax,1.5):vec4(0.,0.,0.,.42);float gloss=0.,bare=0.;vec3 tint=vec3(.6),col=vec3(.1),nl=n,own=vec3(0.),met0=vec3(.04);vec2 hx=dFdx(vQ.xy),hy=dFdy(vQ.xy);vec3 wx=dFdx(vW),wy=dFdy(vW);float rough=.9,dull=0.;float fr=(g3.a-.5)*.5+(g4.a-.5)*.3,up=n.y;
      if(s==1){col=mix(vec3(.030,.026,.023),vec3(.075,.062,.052),clamp(.5+.9*(g2.a-.5)+.5*(t1.w-.4),0.,1.))*(.55+.62*g3.a+.45*t1.w);float ru=smoothstep(.49,.68,g1.a*.34+g2.a*.26+run.a*.40+(vT.z-.35)*.62+fr*.35);col=mix(col,vec3(.11,.045,.018)*(.5+t1.w),ru*.6);gloss=.25*(1.-ru);tint=vec3(.62,.67,.74);nl=normalize(n-(g2.xyz*.10+g3.xyz*.14)+t1.xyz*.5);
        // (In the bore: its own fire shines up it, soot hangs in it.)
        if(vT.w>.5){float deep=smoothstep(3.6,2.2,vP.z);open*=.35;col*=.6;own=mix(vec3(1.,.16,.02),vec3(1.9,.75,.17),smoothstep(.5,1.7,fire))*fire*(.10+.95*deep*deep)*(.65+.7*g3.a);}}
      else if(s==3||s==4){   // bronze, cast: dark as it grew old, bright where wind and ropes have rubbed it, black and green only where rain stands: in its folds
        vec3 nb=n;float hol=e,soft=0.;vec4 g5=G(vP,.050,w),g6=G(vP.zxy+.7,.017,w);if(s==4){vec4 m=textureGrad(headMap,vQ.xy,hx,hy);float l=length(m.xyz);nb=normalize(vR*m.xyz);soft=1.-l;hol=m.w;}
        if(vT.x>2.5){/* (its horns: ringed) */float a=vQ.x*15.-.4*sin(vQ.x*9.),y=1.-smoothstep(.72,.95,vQ.x);vec3 T=wx*hx.x+wy*hy.x;nb=normalize(nb-T/max(length(T),1e-7)*cos(a)*sign(sin(a))*.60*y);hol=mix(hol,.66-.60*pow(abs(sin(a)),.6),y);}
        if(vT.x>1.5&&vT.x<2.5)hol=.07;
        float pour=clamp(.5+.8*(g3.a-.5)+.7*(g4.a-.5)+.55*(g5.a-.5)+.25*(g6.a-.5),0.,1.),worn=smoothstep(.20,.01,hol+.26*(g3.a-.5)+.30*(g2.a-.5)+.16*(g1.a-.5)+.16*(g5.a-.5)+.10*(g6.a-.5)),deep=smoothstep(.42,.74,hol+.34*(g2.a-.5)+.20*(g3.a-.5)+.16*(g1.a-.5)+.22*(g5.a-.5)),runs=smoothstep(.60,.72,g1.a*.42+g2.a*.22+.36*G(vec3(vP.x*3.,vP.y*.7,vP.z*3.),1.2,w*3.).a+.10*(vT.z-.3))*.75*smoothstep(s==4?.33:.20,s==4?.50:.40,hol+.12*(g5.a-.5));if(vT.z<-.5){worn=max(worn,.55+.5*smoothstep(.34,.05,e));deep*=.5;runs=0.;}
        float gr=clamp(max(deep,runs*(1.-worn)),0.,1.),gm=smoothstep(.40,.62,g2.a*.6+g3.a*.4+.10*up);float pit=smoothstep(.55,.68,g5.a*.60+g6.a*.40+.16*(g2.a-.5)+.12*(g4.a-.5))*(1.-.5*worn);bare=(1.-gr*.95)*mix(.56+.30*pour,1.,worn)*(1.-.38*pit);
        met0=mix(vec3(.072,.044,.021),vec3(.200,.122,.053),clamp(.5+1.7*(g2.a-.5)+1.1*(g1.a-.5),0.,1.))*(.55+.9*pour);met0=mix(met0,vec3(.66,.440,.205)*(.66+.6*pour),worn*.90);rough=clamp(mix(.50,.33,worn)+.2*pit+.22*(g3.a-.5)+.26*(g2.a-.5)+.30*gr+soft*.9,.20,.9);
        col=mix(mix(vec3(.017,.014,.010),vec3(.015,.014,.011),gr),mix(vec3(.022,.060,.045),vec3(.095,.250,.185),pour),gm*.85*gr)*(.65+.7*t1.w);open*=mix(1.,.45,smoothstep(.45,.95,hol));
        nl=normalize(nb-(g3.xyz*.10+g4.xyz*.13+g5.xyz*.17+g6.xyz*.15+g2.xyz*.06)*(1.+.8*gr-.45*worn)+t1.xyz*(.26+.4*gr-.14*worn));
        if(vT.x>1.5&&vT.x<2.5){float o=length(vQ.xy*vec2(1.5,.92))*(1.+.10*(g5.a-.5));worn=1.;own+=mix(vec3(1.,.16,.02),vec3(2.4,1.0,.25),smoothstep(.5,1.7,fire))*fire*smoothstep(.50,.30,o)*(1.7+1.8*smoothstep(.36,.0,o));float rim=smoothstep(.46,.58,o);bare*=rim;col*=rim*.5;}
        if(s==3){float m=smoothstep(.56,.66,g1.a*.34+g2.a*.34+g3.a*.14+g5.a*.18+.16*max(0.,up)+(vT.w-.35)*.30)*(1.-smoothstep(1.9,2.1,vP.z))*(1.-.7*worn);col=mix(col,mix(vec3(.016,.028,.008),vec3(.088,.098,.032),clamp(g5.a*.9+g6.a*.9-.45,0.,1.))*(.6+.8*g2.a),m*.95);bare*=1.-m;nl=normalize(mix(nl,normalize(n-g3.xyz*.3-g5.xyz*.6-g6.xyz*.5),m));}// (moss)
        // Its lips: black from its breath; what glows in it shines on its face; hot, it burns in its cracks.
        if(vB>.5&&vB<1.5){float rr=length(vP.xy),lip=smoothstep(3.0,3.3,vP.z)*smoothstep(.91,.78,rr+.08*(g2.a-.5))*(vT.z<-.5?.10:1.);col=mix(col,vec3(.0095,.0075,.0065)*(.6+.9*g3.a),lip);bare*=1.-.94*lip;dull=lip;
          vec3 hole=normalize(vR*vec3(-vP.xy*.9,2.75-vP.z));own+=vec3(1.5,.42,.07)*fire*(.07+.08*lip+.14*worn)*(.5+.9*g3.a)*smoothstep(2.9,3.6,vP.z)*smoothstep(1.34,.70,rr)*(.25+1.3*max(0.,dot(nl,hole)));
          float ck=abs(G(vP+3.7,2.6,w).a*.7+g2.a*.3-.5);own+=mix(vec3(1.,.10,.012),vec3(3.2,1.5,.35),smoothstep(.6,1.6,vH))*vH*smoothstep(.0,.35,vT.w)*(smoothstep(.026,.004,ck)*1.1+.14*smoothstep(.10,.0,ck));}}
      else if(s==5){   // bark
        vec4 b1=G(vec3(vQ.x*3.,vQ.y*.42,id*9.),.30,w*3.),b2=G(vec3(vQ.x*7.,vQ.y*1.3,id*5.),.30,w*7.);float k=.45*smoothstep(0.,.13,abs(b1.a-.5))+.55*smoothstep(0.,.11,abs(b2.a-.5));col=mix(vec3(.022,.016,.011),vec3(.140,.106,.075),clamp(k*.62+t1.w*.55-.05,0.,1.))*(.75+.5*g2.a);vec3 g=b1.xyz*.5+b2.xyz*.4;nl=normalize(n-(g-dot(g,n)*n)*.55+t1.xyz*.6);float m=smoothstep(.50,.72,up*.45+g2.a*.6+g1.a*.2+(vT.w-.4)*.5);col=mix(col,mix(vec3(.030,.050,.013),vec3(.082,.100,.032),g3.a),m*.85);}
      else if(s==7){if(e<1.&&g3.a*.50+g4.a*.22+g2.a*.28<.62-.62*e)discard;float b=clamp(.5+1.5*(g3.a-.5)+1.3*(g4.a-.5),0.,1.);col=mix(vec3(.018,.032,.009),vec3(.090,.108,.032),b*.75+.30*(g2.a-.3))*(.72+.5*g1.a);col=mix(col,vec3(.125,.108,.048)*(.5+.8*b),smoothstep(.56,.70,g1.a*.5+g2.a*.5)*.7);nl=normalize(n-g2.xyz*.45-g3.xyz*.75-g4.xyz*.45);}
      else if(s==9){vec2 p=vec2(vQ.x*2.,vQ.y);float rib=.16*(1.-p.y);if(abs(p.x)>rib*2.*(1.+w*1.5))discard;if(dot(n,to)<0.)n=-n;nl=normalize(n+vec3(0.,.5,0.));col=mix(vec3(.030,.050,.014),vec3(.125,.128,.046),p.y*.7+.3*fract(id*5.))*(.75+.35*smoothstep(.0,.10,abs(p.x)));}
      else if(s==12){   // old timber: grey where the rain reaches it, split along its threads
        vec4 f1=G(vec3(vQ.x*7.+id*31.,vQ.y*.35,id*17.),.55,w*7.),f2=G(vec3(vQ.x*22.,vQ.y*1.1+id*9.,id*5.),.55,w*22.);float f=f1.a*.6+f2.a*.4;
        vec3 a=mix(vec3(.060,.046,.034),vec3(.235,.196,.150),clamp((f-.28)*2.1,0.,1.));a=mix(a,vec3(.27,.25,.22)*(.6+.8*f2.a),smoothstep(.45,.7,g2.a)*.55);float split=smoothstep(.40,.33,f1.a)*(1.-smoothstep(12.,60.,away));a*=1.-.72*split;
        a=mix(a,vec3(.33,.27,.19)*(.7+.6*f2.a),smoothstep(.10,.0,e+.12*(g3.a-.5))*.55);col=mix(a,vec3(.13,.055,.022),smoothstep(.45,.75,g1.a*.5+run.a*.5+(vT.z-.4)*.7)*.55);nl=normalize(n-(f1.xyz*.20+f2.xyz*.16)+t1.xyz*.25);gloss=.05;}
      else if(s==15){float zz;if(vT.w>.5){   // a piece of him: a crust, red in its cracks
          // (Torn, not drawn: their way is bent by finer grain, they open wide and close again.)
          vec3 u=vP+(g3.xyz-.0)*.30+g4.xyz*.10;float c1=abs(G(u*1.05+vB*3.,.9,w).a-.5),c2=abs(G(u.zxy*1.9+3.,.7,w*1.7).a-.5)*1.5+.05*smoothstep(.62,.40,g1.a),ck=min(c1,c2),gap=G(vP.yzx+vB*5.,.62,w).a;float wide=.085*smoothstep(.36,.72,gap)+.012*g4.a;zz=vH*(smoothstep(wide,wide*.15,ck)*(.35+1.5*smoothstep(.38,.72,gap))+.24*smoothstep(.16,.0,ck)*(.4+gap)+.03);col=mix(vec3(.040,.028,.022),vec3(.115,.070,.046),g3.a)*(.6+.9*t1.w)*(1.-.5*smoothstep(.0,.6,vH));nl=normalize(n+t1.xyz*1.1-g3.xyz*.4);}
        else{float d=length(vP.xy)/.64;zz=fire*(.62+.55*(g3.a-.5)+.75*(g2.a-.5))*mix(1.25,.75,d)*1.25;col=vec3(.022,.016,.013);}
        own=glows(vec3(0.),zz)*smoothstep(.0,.10,zz);col*=1.-smoothstep(.1,.5,zz);}
      if(s!=20){float q=met?0.:hither;col*=mix(1.,.46+1.30*t2.w,q);nl=normalize(nl+t2.xyz*.75*q);}if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);`;
  // ---------- on the walking giant ----------
  const BIG=HEAD+`uniform sampler2D nearMap;uniform mat4 nearMat;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<12;i++){float r=sqrt((float(i)+.5)/12.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/12.;}
    // What bare metal shows: the sky, the land under it, his rock behind it (vO: away from it), the sun: all of it slides over it as one passes.
    vec3 metal(vec3 N,vec3 v,float rough,vec3 f0,float open,float k){
      f0*=vec3(.92,.70,.46);float nv=max(dot(N,v),.10),b=.07+rough*.42,w;vec3 r=reflect(-v,N),F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.),h=normalize(v+sun);
      vec3 e=mix(vec3(.15,.125,.075)*day,skyCol*1.75,smoothstep(-b,b,r.y));e+=skyCol*.9*exp(-r.y*r.y*22.)*(1.-rough);w=dot(r,vO);e=mix(vec3(.27,.19,.11)*day*(.35+.4*k)+skyCol*.06,e,smoothstep(-b,b,w+.04));
      float al=rough*rough,nh=max(dot(N,h),0.),q=nh*nh*(al*al-1.)+1.,D=min(al*al/(3.1416*q*q+1e-5),6.),nl=max(dot(N,sun),0.);
      return F*(e*mix(.16,1.,open)+giantLight(vW,normalize(N+r*.6),open,0.)*.16+sunCol*k*nl*(D*.42/(mix(nl,1.,.3)*mix(nv,1.,.3)+.05)+.05));}
    void main(){${BODY}
      if(s==20){float cr=smoothstep(.040,.0,abs(g2.a-.5))*.45+smoothstep(.030,.0,abs(g1.a-.5))*.4;col=mix(vec3(.17,.100,.052),vec3(.45,.30,.170),clamp(g2.a*.65+t1.w*1.1-.18,0.,1.))*(.55+.8*g3.a)*(1.-min(.8,cr))*(.55+1.0*t2.w);nl=normalize(n+t1.xyz*2.2+t2.xyz*.9*hither-g3.xyz*.45-g2.xyz*.30);float m=smoothstep(.50,.62,up*.52+g2.a*.42+g1.a*.26);col=mix(col,mix(vec3(.026,.042,.012),vec3(.098,.112,.036),g3.a*.6+g4.a*.4),m*.85);if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);}
      float k=sunny(n),sk=mix(.10,1.,open);vec3 c=col*giantLight(vW,nl,sk,k)*mix(1.,1.12,smoothstep(.3,.0,night)),r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.),ry=smoothstep(-.35,.6,r.y),sp=max(0.,dot(r,sun));
      c+=gloss*(mix(vec3(.12,.11,.08)*day,skyCol*1.05,ry)*mix(tint*.22,vec3(.55),fz)*sk*.62+tint*sunCol*k*(.045*pow(sp,5.)+.30*pow(sp,30.)));if(s==3||s==4)c=col*giantLight(vW,nl,sk,k)*(1.-bare)+bare*metal(nl,to,rough,met0,open,k);gl_FragColor=vec4(show(air(c+own,vW)),1.);}`;
  // ---------- in its room (kit-sky.js); his rock as in kit-looks.js: stone ----------
  const ROOM=HEAD+`vec3 tri(vec3 v,vec3 w){return texture2D(colorMap,v.zy).rgb*w.x+texture2D(colorMap,v.xz).rgb*w.y+texture2D(colorMap,v.xy).rgb*w.z;}
    vec3 bumps(vec3 v,vec3 w){vec2 a=texture2D(rockNormal,v.zy).xy-.5,b=texture2D(rockNormal,v.xz).xy-.5,c=texture2D(rockNormal,v.xy).xy-.5;return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c,0.)*w.z;}
    vec4 trit(vec3 v,vec3 w){return tex(v.zy)*w.x+tex(v.xz)*w.y+tex(v.xy)*w.z;}
    vec3 stone(vec3 p,inout vec3 N,float far){vec3 w=pow(abs(N),vec3(4.)),nW=N;w/=w.x+w.y+w.z;float near=1.-smoothstep(16.,60.,far),close=1.-smoothstep(2.5,10.,far);
      vec4 big=trit(p*.031,w),mid=trit(p*.13,w),fine=trit(p*.55+.3,w);vec3 X=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-4,0.,0.)),B=cross(N,X);float bed=p.y*.72+big.r*5.+tex(p.xz*.021+p.y*.004).g*3.,layer=fract(bed),id=fract(sin(floor(bed)*12.98)*43758.5);
      vec3 a=mix(vec3(.47,.40,.315),vec3(.66,.565,.44),smoothstep(.25,.75,big.g*.55+mid.r*.4));a=mix(a,vec3(.52,.47,.41),.55*smoothstep(.45,.7,big.b*.5+mid.g*.4));a*=.86+.24*id;a*=.40+1.22*dot(tri(p*.31,w),vec3(.55));a*=.80+.40*dot(tri(p*1.1+.3,w),vec3(.333));
      a*=1.-.24*(1.-smoothstep(0.,.08,min(layer,1.-layer)))*near*smoothstep(.36,.6,mid.r+fine.g*.4);N=normalize(N+(X*(mid.r-.47)+B*(mid.a-.4))*1.25+(X*(fine.g-.32)+B*(fine.r-.47))*.75*near);
      if(close>0.){vec4 g=trit(p*1.05+.6,w);a*=1.+close*.42*(dot(tri(p*2.1+.1,w),vec3(3.))-1.);N=normalize(N+(X*(g.g-.32)+B*(g.r-.47))*.5*close+bumps(p*1.3+.4,w)*1.1*close);}N=normalize(N+bumps(p*.36,w)*mix(1.3,2.1,near));
      float crack=1.-smoothstep(0.,.07,trit(p*.16+.2+.05*mid.rga,w).b),thin=1.-smoothstep(0.,.05,trit(p*.47+.7,w).b);a*=1.-(.30*crack+.12*thin*near);
      float moss=(.30+.70*smoothstep(.34,.58,fine.g*.6+mid.a*.5))*smoothstep(.58,.80,mid.g*.35+fine.a*.38+max(0.,nW.y)*.58+big.a*.14);a=pow(a*1.42,vec3(2.2))*.80;return mix(a,mix(vec3(.030,.046,.012),vec3(.110,.125,.032),fine.r),moss*.80);}
    // What bare metal shows: the evening sky, the clouds under it, his rock behind it (vO: away from it), the sun, its own fire: all of it slides over it as one passes.
    vec3 metal(vec3 N,vec3 v,float rough,vec3 f0,float open,float k){
      f0*=vec3(.78,.70,.66);float nv=max(dot(N,v),.10),b=.07+rough*.42,w;vec3 r=reflect(-v,N),F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.),h=normalize(v+sunAt);
      vec3 e=dome(r,rough*.7)*1.9+vec3(.16,.17,.24)*exp(-r.y*r.y*22.)*(1.-rough);w=dot(r,vO);e=mix(vec3(.25,.150,.080)*(.35+.5*k),e,smoothstep(-b,b,w+.04));
      float al=rough*rough,nh=max(dot(N,h),0.),q=nh*nh*(al*al-1.)+1.,D=min(al*al/(3.1416*q*q+1e-5),6.),nl=max(dot(N,sunAt),0.);
      return F*(e*mix(.16,1.,open)+lamps(vW,normalize(N+r*.6))*.8+SUNLIGHT*k*nl*(D*.25/(mix(nl,1.,.3)*mix(nv,1.,.3)+.05)+.09));}
    void main(){${BODY}
      vec3 c;if(s==3||s==4){float k=sunlit(vW,n);c=shine(vW,nl,to,col,.93,0.,open,k)*(1.-bare)*(1.-.75*dull)+bare*metal(nl,to,rough,met0,open,k);}else if(s==20){vec3 M=n,a=stone(vW,M,away);c=shine(vW,M,to,a,.93,0.,open,sunlit(vW,n));}else c=shine(vW,nl,to,col*(s==9||s==7?1.:.72),mix(.93,.36,gloss),.60*gloss*bare,open,sunlit(vW,n));
      gl_FragColor=vec4(develop(air(c+own*.75,vW)),1.);}`;
  const DEPTH='varying vec4 vQ;void main(){if(vQ.w>6.5&&vQ.w<7.5&&vQ.z<.35)discard;if(vQ.w>8.5&&vQ.w<9.5&&abs(vQ.x*2.)>.34*(1.-vQ.y))discard;gl_FragColor=vec4(1.);}';
  // Grain as the giant's own (giant.js: giantGrain), smaller: soft lumps in a cube, their slopes and height.
  let made=null;const grain=()=>{if(made)return made;if(typeof giantGrain!=='undefined')return made=giantGrain(THREE);
    const N=32,C=16,{floor}=Math,half=THREE.DataUtils.toHalfFloat,d=new Uint16Array(N*N*N*4),h=new Float32Array(C*C*C);let k=7,o=0;for(let i=0;i<h.length;i++){k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;h[i]=((t^t>>>14)>>>0)/4294967296;}
    const H=(x,y,z)=>h[(z&15)*256+(y&15)*16+(x&15)],f=t=>t*t*t*(t*(t*6-15)+10),g=t=>30*t*t*(t*(t-2)+1),l=(p,q,t)=>p+(q-p)*t,n=new Float64Array(8),e=(p,q,r)=>l(l(l(n[0],n[1],p),l(n[2],n[3],p),q),l(l(n[4],n[5],p),l(n[6],n[7],p),q),r);
    for(let c=0;c<N;c++)for(let b=0;b<N;b++)for(let a=0;a<N;a++){const s=C/N,x=(a+.5)*s,y=(b+.5)*s,z=(c+.5)*s,X=floor(x),Y=floor(y),Z=floor(z),u=x-X,v=y-Y,w=z-Z;for(let q=0;q<8;q++)n[q]=H(X+(q&1),Y+(q>>1&1),Z+(q>>2));const A=f(u),B=f(v),G=f(w);d[o++]=half((e(1,B,G)-e(0,B,G))*g(u));d[o++]=half((e(A,1,G)-e(A,0,G))*g(v));d[o++]=half((e(A,B,1)-e(A,B,0))*g(w));d[o++]=half(e(A,B,G));}
    const t=new THREE.Data3DTexture(d,N,N,N);t.format=THREE.RGBAFormat;t.type=THREE.HalfFloatType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=4;t.needsUpdate=true;return made=t;};
  // The beast's head as a picture, made once for all of them: which way each place of it looks, and how hollow it lies.
  let face=null;const head=()=>{if(face)return face;const W=640,H=216,half=THREE.DataUtils.toHalfFloat,a=mouthForm.HEAD.map(W,H),d=new Uint16Array(a.length);for(let i=0;i<a.length;i++)d[i]=half(a[i]);
    const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat,THREE.HalfFloatType);t.wrapS=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return face=t;};
  // A material for either kind of level: big, room: its two ends; more: what else it is (transparent ..).
  function material(level,own,vertex,big,room,more={}){
    if(level.world){const {world,cubes}=level.world,U=cubes.U,m=world.shader({side:THREE.DoubleSide,...more,uniforms:{...own,here:U.here,eyeW:U.eyeW,colorMap:U.colorMap,rockNormal:U.rockNormal,nearMap:U.nearMap,nearMat:U.nearMat,dotAt:U.dotAt},vertexShader:'uniform mat4 here;'+vertex,fragmentShader:big});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;}
    const sky=level.outside.sky,U=sky.U;return new THREE.ShaderMaterial({side:THREE.DoubleSide,...more,uniforms:{...U,...own,here:{value:new THREE.Matrix4()},grainMap:{value:grain()},dotAt:level.outside.dotAt},vertexShader:'uniform mat4 here;'+vertex,fragmentShader:'precision highp sampler3D;uniform sampler3D grainMap;\n'+sky.glsl+room});
  }
  const skin=(level,own)=>({skin:material(level,{...own,headMap:{value:head()}},PLACE+'varying vec3 vF,vW,vN,vO;void main(){vec3 P,N;skin(P,N);vec4 f=modelMatrix*vec4(P,1.);vF=f.xyz;vW=(here*f).xyz;mat3 H=mat3(here)*mat3(modelMatrix);vN=H*N;vR=H*vR;vO=H[2];gl_Position=projectionMatrix*viewMatrix*f;}',BIG,ROOM),
    depth:new THREE.ShaderMaterial({uniforms:own,side:THREE.DoubleSide,vertexShader:PLACE+'void main(){vec3 P,N;skin(P,N);gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}',fragmentShader:DEPTH})});
  // ---------- smoke, light ----------
  // Puffs: list of {p, r, a, seed, t, c: colour, warm: own light}, in its own metres; blend: light only.
  const LIT={big:'giantLight(vW,normalize(cameraPosition-vW+vec3(0.,1.,0.)),1.,.75)+sunCol*.12',room:'(ambient(normalize(cameraPosition-vW+vec3(0.,1.,0.)))*1.0+SUNLIGHT*.085)'};
  function puffs(scene,level,blend,n){
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const A=['a','b','c'].map(k=>{const q=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);q.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,q);return q;});g.instanceCount=0;
    const paint=(lit,end)=>`varying vec2 q;varying vec4 k,col;varying vec3 vW;void main(){float r=length(q);if(r>1.)discard;`+(blend?'float f=exp(-r*r*5.)*(1.-smoothstep(.7,1.,r))*k.x;gl_FragColor=vec4(col.rgb*f,1.);}':`float n=textureLod(grainMap,vec3(q*.11+k.y*3.7,k.y+k.z*.15),0.).a*.6+textureLod(grainMap,vec3(q*.27+k.y*1.7,k.y*2.+k.z*.2),0.).a*.4,f=(1.-smoothstep(.25,1.,r+(n-.5)*1.1))*(1.-smoothstep(.70,1.,r))*k.x;f*=smoothstep(.4,2.2,distance(vW,cameraPosition));if(f<.004)discard;vec3 l=${lit};l*=.62+.60*clamp(q.y*.4+(n-.5)*1.4+.5,0.,1.);gl_FragColor=vec4(${end}(air(col.rgb*l+vec3(1.,.36,.08)*k.w*(1.-r*.6),vW)),f);}`);
    const m=material(level,{},'attribute vec4 a,b,c;varying vec2 q;varying vec4 k,col;varying vec3 vW;void main(){q=position.xy;k=b;col=c;vec4 f=modelMatrix*vec4(a.xyz,1.);vec4 e=viewMatrix*f;float s=sin(b.y*6.),d=cos(b.y*6.);e.xy+=mat2(d,s,-s,d)*position.xy*a.w;vW=(here*f).xyz;gl_Position=projectionMatrix*e;}',paint(LIT.big,'show'),paint(LIT.room,'develop'),{transparent:true,depthWrite:false,blending:blend?THREE.AdditiveBlending:THREE.NormalBlending});
    const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=blend?9:8;mesh.visible=false;scene.add(mesh);let first=3;
    return {mesh,set(l,M){const k=min_(l.length,n);for(let i=0;i<k;i++){const p=l[i];A[0].setXYZW(i,p.p[0],p.p[1],p.p[2],p.r);A[1].setXYZW(i,p.a,p.seed||0,p.t||0,p.warm||0);const c=p.c||[1,1,1];A[2].setXYZW(i,c[0],c[1],c[2],1);}for(const q of A){q.clearUpdateRanges&&q.clearUpdateRanges();q.needsUpdate=true;}g.instanceCount=k;mesh.visible=!!M&&(k>0||first-->0);if(M){mesh.matrix.copy(M);mesh.matrixWorldNeedsUpdate=true;}}};
  }
  const min_=Math.min;
  const geometry=b=>{const g=new THREE.BufferGeometry();for(const [n,a,k] of [['position',b.P,3],['normal',b.N,3],['q',b.Q,4],['tell',b.T,4],['bone',b.K,1]])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));g.setIndex(new THREE.BufferAttribute(b.P.length/3>65535?new Uint32Array(b.I):new Uint16Array(b.I),1));return g;};
  // ---------- where it always strikes: black, burnt; its cracks still red for a while ----------
  const BURNT=(sunlit,end)=>`uniform float glow,since;varying vec3 vF,vW,vN,vL;
    void main(){vec2 u=vL.xy;float r=length(u*vec2(1.,1.+.0*u.x)),a=atan(u.y,u.x);vec3 n=normalize(vN);vec4 g1=textureLod(grainMap,vW*.055,0.),g2=textureLod(grainMap,vW*.17+.3,0.),g3=textureLod(grainMap,vW*.55+.6,0.),st=textureLod(grainMap,vec3(cos(a)*1.3,sin(a)*1.3,.3)*.55,0.);
      // Rays of soot, longer the way it flew; the middle burnt out grey, broken.
      float ray=.60+.42*(st.a-.5)+.75*(g1.a-.5)+.22*max(0.,-u.x),d=r/(1.55*ray+.55)+.62*(g2.a-.5)+.40*(g3.a-.5),so=1.-smoothstep(.42,1.10,d),mid=1.-smoothstep(.15,.62,r+.5*(g2.a-.5));if(so<.01)discard;
      vec3 c=mix(vec3(.013,.011,.010),vec3(.050,.041,.034),g3.a*.8*smoothstep(.35,.7,g2.a));c=mix(c,vec3(.12,.098,.080)*(.5+g3.a),mid*.55);float ck=min(abs(g2.a-.5),abs(g3.a-.5)*1.8);
      ${sunlit}
      float z=glow*(1.-smoothstep(.25,1.15,r+.5*(g1.a-.5)));vec3 o=mix(vec3(.9,.10,.012),vec3(2.6,1.0,.18),smoothstep(.4,1.2,z))*z*(smoothstep(.055,.0,ck)*1.2+.12+.5*smoothstep(.75,1.4,z));
      gl_FragColor=vec4(${end}(air(l+o,vW)),so*.93);}`;
  const burnt=(level,own)=>material(level,own,'attribute vec3 at;varying vec3 vF,vW,vN,vL;void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vL=at;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*f;}',
    BURNT('vec3 l=c*giantLight(vW,n,.9,shadowed(vW+n*4.+sun*30.,3.));','show'),BURNT('vec3 l=shine(vW,n,normalize(cameraPosition-vW),c,.95,0.,.85,sunlit(vW,n));','develop'),{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-10});
  return {skin,geometry,puffs,burnt,grain,N};
})();

// ==================== one of them, each picture ====================
function mouthLook(scene,level,b,o){
  const R=bronzeRules,L=b.L,k=L.k,{BONE}=mouthForm,{sin,cos,exp,min,max,hypot,PI,random,floor}=Math,{mix,ease,plus,unit,cross,dot,hash}=R,V3=THREE.Vector3,M4=THREE.Matrix4;
  const own={bones:{value:Array.from({length:BONE.N},()=>new M4())},hot:{value:new Float32Array(BONE.N)},fire:{value:0},soot:{value:0}},M=own.bones.value,hot=own.hot.value,form=mouthForm(L,b.told),m=mouthSkin.skin(level,own),mesh=new THREE.Mesh(mouthSkin.geometry(form),m.skin);
  mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.visible=false;mesh.name='bronze mouth';scene.add(mesh);let twin=null,drop=null;
  if(level.world){twin=new THREE.Mesh(mesh.geometry,m.depth);twin.frustumCulled=false;twin.matrixAutoUpdate=false;twin.visible=false;level.world.cubes.shades.add(twin);}else{const c=level.outside.sky.cast(mesh);c.material=m.depth;drop=c;}
  const smoke=mouthSkin.puffs(scene,level,false,110),light=mouthSkin.puffs(scene,level,true,70);
  const base=new M4().makeBasis(new V3(...b.X),new V3(...b.Y),new V3(...b.Z)).setPosition(...b.at),A=new M4(),I=new M4(),NONE=new M4().makeScale(0,0,0),T=new M4(),v=new V3(),E=new THREE.Euler(),gun=new M4().makeBasis(new V3(...L.X),new V3(...L.U),new V3(...L.D)).scale(new V3(k,k,k)).setPosition(...L.A);
  const alongs=(x,y,z)=>plus(plus(plus(L.A,L.X,x*k),L.U,y*k),L.D,z*k),mouth=alongs(0,0,3.75);
  // The light it throws on his rock and on you: in its room two of the sky's lamps, on the giant one of his own (night.js: tech.lights).
  const lamps=!level.world&&level.outside.U.lampAt?[0,1].map(i=>{const j=b.i*2+i,U=level.outside.U;return U.lampAt.value[j]&&{at:U.lampAt.value[j],col:U.lampCol.value[j]};}).filter(Boolean):[],lights=level.world&&level.world.giant.tech&&level.world.giant.tech.lights,torch=lights?[b.part,[0,0,0],[1,.46,.13],0,3]:null;if(torch)lights.unshift(torch);
  function shines(i,P,far,c){const q=b.world(P),l=lamps[i];if(l){l.at.set(q[0],q[1],q[2],far);l.col.set(...c);}else if(torch&&i===0){torch[1]=q.map(w=>w/10);torch[3]=c[0]*.13;torch[4]=far/4;}}
  // ---------- the burnt place ----------
  let scar=null;const ash={glow:{value:0},since:{value:0}};
  function burnt(s){
    if(scar){scene.remove(scar);scar.geometry.dispose();scar.material.dispose();scar=null;}if(!s.hits)return;
    // A net laid on his rock round there: from out of it, back along the way his rock looks.
    const f=(x,y,z)=>o.rocks(...b.world([x,y,z])),e=.35,n=unit([f(s.to[0]+e,s.to[1],s.to[2])-f(s.to[0]-e,s.to[1],s.to[2]),f(s.to[0],s.to[1]+e,s.to[2])-f(s.to[0],s.to[1]-e,s.to[2]),f(s.to[0],s.to[1],s.to[2]+e)-f(s.to[0],s.to[1],s.to[2]-e)]),D=R.going(L,s.T),N=40,W=2.9*k;
    // (n is the way out there, leant a little towards the free side, so that the net does not fold over the edge of a rib.)
    const g=unit(plus(n,[0,0,1],.35)),x=unit(plus(D,g,-dot(D,g))),y=cross(g,x),P=[],Q=[],I2=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const a=(i/N*2-1)*W,c=(j/N*2-1)*W;let q=plus(plus(plus(s.to,x,a),y,c),g,1.6*k),t=0;for(let h=0;h<34&&t<4.6*k;h++){const d=f(...q);if(d<.015)break;const w=max(.012,d*.8);t+=w;q=plus(q,g,-w);}P.push(...plus(q,g,.06));Q.push(-a/k,c/k,t>4.5*k?1:0);}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,l=[a,a+1,a+N+1,a+N+2];if(l.some(q=>Q[q*3+2]>.5))continue;const z=l.map(q=>dot([P[q*3],P[q*3+1],P[q*3+2]],g));if(max(...z)-min(...z)>1.3*k)continue;I2.push(a,a+1,a+N+2,a,a+N+2,a+N+1);}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('at',new THREE.Float32BufferAttribute(Q,3));G.setIndex(I2);G.computeVertexNormals();{const a=G.attributes.normal;for(let i=0;i<a.count;i++)if(a.getX(i)*g[0]+a.getY(i)*g[1]+a.getZ(i)*g[2]<0)a.setXYZ(i,-a.getX(i),-a.getY(i),-a.getZ(i));}
    scar=new THREE.Mesh(G,mouthSkin.burnt(level,ash));scar.frustumCulled=false;scar.matrixAutoUpdate=false;scar.renderOrder=2;scar.name='burnt place';scar.visible=false;scene.add(scar);
  }
  // ---------- what it did last ----------
  let clock=hash(b.i,3,3)*9,shot=9,burst=null,gulped=9,off=9,woke=9,broke=null,dust=9;const shards=[];
  function tell(e){
    if(e.type==='shot')shot=0;if(e.type==='sign')dust=0;if(e.type==='gulp')gulped=0;if(e.type==='off')off=0;if(e.type==='wakes')woke=0;
    if(e.type==='burst'||e.type==='hit'&&!e.burst){const n=e.type==='burst'?unit(plus([0,0,1],e.dir,-.75)):[0,.2,1];broke={t:0,at:e.at,n,rock:e.type==='burst'};if(broke.rock)ash.since.value=0;shards.length=0;
      for(let i=0;i<BONE.SHARDS;i++){const a=i/BONE.SHARDS*2*PI+random(),s=1.6+2.8*random(),x=unit(cross(n,[.2,1,.1])),y=cross(n,x),w=plus(plus(plus([0,.9,0],n,1.4+1.6*random()),x,cos(a)*s),y,sin(a)*s);shards.push({p:plus(e.at,n,.3),v:w,r:(.10+.13*random())*k,spin:[random()*9-4,random()*9-4,random()*9-4],t:0});}}
  }
  const GREY=[.55,.50,.46],SMOKE=[],LIGHT=[],put=(p,r,a,seed,t,c,warm=0)=>{if(a>.004)SMOKE.push({p,r:r*k,a,seed,t,c,warm});},spark=(p,r,a,c)=>{if(a>.004)LIGHT.push({p,r:r*k,a,c});};
  function view(camera,dt,part,on){
    const S=b.S;if(level.world&&(!part||!part.e||!on)){mesh.visible=false;if(twin)twin.visible=false;if(scar)scar.visible=false;smoke.set([],null);light.set([],null);if(torch)torch[3]=0;return;}
    clock+=dt;shot+=dt;gulped+=dt;off+=dt;woke+=dt;dust+=dt;ash.since.value+=dt;A.copy(base);if(part)A.premultiply(part.back);SMOKE.length=LIGHT.length=0;
    const n=S.n,signs=S.st==='sign',t=S.t,W=signs?ease(0,R.SIGN*.92,t):0,H=R.heat(S)*(.94+.06*sin(clock*17)*sin(clock*5.3)),quiet=S.st==='quiet',cool=exp(-shot*2.2),D=L.D,eye=camera?hypot(camera.position.x-v.setFromMatrixPosition(A).x,camera.position.y-v.y,camera.position.z-v.z):20;
    // ---------- the barrel draws back, trembles; the shot throws it back, it comes slowly forward again ----------
    const choke=gulped>.42&&gulped<2?.16*exp(-(gulped-.42)*7)*cos((gulped-.42)*26):0,back=-.30*W-(shot<4?.55*exp(-shot*3.2)*cos(min(PI/2,shot*2.2)):0)-choke,shake=W>.05?W*.012:0,x=shake*sin(clock*95),y=shake*sin(clock*117+1);
    M[0].identity();M[BONE.barrel].copy(gun).multiply(T.makeTranslation(x,y,back));own.fire.value=H;hot[BONE.barrel]=quiet?0:max(0,W*.62+cool*.5);
    // The next piece comes up the bore.
    const rest=n.every-R.SIGN,comes=signs?1:S.st==='rests'&&!S.fly.length?ease(rest-1.6,rest-.3,t):0;if(comes>.01){M[BONE.stone].copy(M[BONE.barrel]).multiply(T.makeTranslation(0,-.02,1.05+1.0*comes+.25*W)).multiply(T.makeRotationX(comes*2.6)).scale(v.set(.58,.58,.58));hot[BONE.stone]=.30+W*.9;}else M[BONE.stone].copy(NONE);
    // ---------- in the air ----------
    let lit=null;for(let i=0;i<2;i++){const q=S.fly[i],j=i?BONE.fly2:BONE.fly;if(!q){M[j].copy(NONE);continue;}const p=R.path(L,q.t),d=R.going(L,q.t);lit=lit||p;E.set(q.t*4.1,q.t*2.6,q.t*.9);M[j].makeRotationFromEuler(E).scale(v.set(R.SIZE*k,R.SIZE*k,R.SIZE*k)).setPosition(...p);hot[j]=1.0+.25*exp(-q.t*4);
      // It draws smoke and sparks behind it.
      for(let g=1;g<15;g++){const u=q.t-g*.040;if(u<0)break;const c=R.path(L,u);put([c[0]+.10*sin(g*7),c[1]+.035*g+.05*sin(g*3),c[2]+.10*cos(g*5)],.26+.045*g,.36*(1-g/15),g*.23+floor(q.t*25)*.004,g*.3+q.t,[.36,.31,.28],.55*exp(-g*.5));}
      for(let g=0;g<14;g++){const h=hash(g,floor(q.t*3),7),u=q.t-.03-.30*h;if(u<0)continue;const c=R.path(L,u),a=q.t-u;spark([c[0]+(hash(g,1,7)-.5)*.8*(1+a*2),c[1]+(hash(g,2,7)-.5)*.8-2.4*a*a,c[2]+(hash(g,3,7)-.5)*.8*(1+a*2)],.055,1.4*(1-h),[2.4,1.0,.25]);}
      spark(p,1.55,.50,[1.7,.55,.10]);}
    // ---------- it has struck: pieces, embers, smoke; the place glows on ----------
    for(let i=0;i<BONE.SHARDS;i++){const q=shards[i],j=BONE.shard+i;if(!q||q.t>2.4){M[j].copy(NONE);continue;}q.t+=dt;q.v[1]-=9.5*dt;q.p=plus(q.p,q.v,dt);const d=o.rocks(...b.world(q.p));if(d<q.r&&q.v[1]<0&&d>-1){q.p=plus(q.p,[0,0,1],q.r-d);q.v=[q.v[0]*.6,q.v[1]*.55,Math.abs(q.v[2])*.5+.7];}const s=q.r*(1-ease(1.6,2.4,q.t));E.set(q.spin[0]*q.t,q.spin[1]*q.t,q.spin[2]*q.t);M[j].makeRotationFromEuler(E).scale(v.set(s,s,s)).setPosition(...q.p);hot[j]=1.1*exp(-q.t*1.1);if(q.t<1.5)spark(q.p,.30,.5*exp(-q.t*1.6),[1.8,.6,.12]);}
    if(broke&&(broke.t+=dt)<3.2){const u=broke.t,N=broke.n,X=unit(cross(N,[.2,1,.1])),Y=cross(N,X);for(let i=0;i<20;i++){const s=hash(i,1,1),a=i*2.4,w=1-exp(-u*(1.6+s)),q=.5+1.7*hash(i,2,1);put([broke.at[0]+(N[0]*(1.0+s)+X[0]*cos(a)*q+Y[0]*sin(a)*q)*w,broke.at[1]+(N[1]*(1.0+s)+X[1]*cos(a)*q+Y[1]*sin(a)*q)*w+u*.35,broke.at[2]+(N[2]*(1.0+s)+X[2]*cos(a)*q+Y[2]*sin(a)*q)*w],.34+.85*w*(.6+s*.7),.46*(1-ease(.5+s*.8,1.6+s*1.5,u)),i*.17,u,[.46,.38,.31],.8*exp(-u*5));}
      if(u<.24){spark(plus(broke.at,N,.4),2.6,1.3*(1-u/.24),[2.2,.9,.25]);}for(let i=0;i<18;i++){const s=.5+hash(i,5,1),a=i*2.4;const w=u*(2.2+3*hash(i,6,1));if(u<s)spark([broke.at[0]+N[0]*w*.7+(X[0]*cos(a)+Y[0]*sin(a))*w,broke.at[1]+N[1]*w*.7+(X[1]*cos(a)+Y[1]*sin(a))*w-3.4*u*u,broke.at[2]+N[2]*w*.7+(X[2]*cos(a)+Y[2]*sin(a))*w],.05,1.6*(1-u/s),[2.4,1.0,.25]);}}
    ash.glow.value=1.5*exp(-ash.since.value*.75)*(ash.since.value<60&&S.bursts?1:0);
    // ---------- its breath: smoke rises from its lips; as it draws back it is sucked in; the shot; dust out of his rock ----------
    if(eye<70){
      for(let i=0;i<9;i++){const a=(clock*(quiet?.30:.40)+i/9)%1,thick=quiet?2.1*(1-ease(n.quiet-3,n.quiet,t)*.6):1,c=[mouth[0]+D[0]*.2+sin(a*5+i)*.22+a*.30,mouth[1]+.55*k+a*2.1,mouth[2]+cos(a*4+i*2)*.2+a*.25],to=alongs(0,.1,3.0),q=W*ease(0,.5,a+.3);put(q>.01?[0,1,2].map(j=>mix(c[j],to[j],q*.9)):c,.18+.46*a*(quiet?1.3:1),.20*thick*min(1,a*5)*(1-a)*(1+W),i*.31,clock*.4,quiet?[.16,.14,.13]:GREY,.10*H*(1-a));}
      if(shot<2.3)for(let i=0;i<28;i++){const s=hash(i,1,1),w=1.0+2.6*hash(i,2,1),r=1-exp(-shot*(1.4+s)),d=[0,1,2].map(j=>D[j]*w*1.35+L.X[j]*(hash(i,3,1)-.5)*2.4+L.U[j]*((hash(i,4,1)-.5)*2.4+.4));put([mouth[0]+d[0]*r,mouth[1]+d[1]*r+shot*.42,mouth[2]+d[2]*r],.30+.80*r*(.6+s*.7),.50*(1-ease(.25+s*.7,1.0+s*1.2,shot)),i*.17,shot,[.50,.46,.43],.9*exp(-shot*5));}
      if(gulped>.4&&gulped<3.4)for(let i=0;i<20;i++){const u=gulped-.4,s=hash(i,1,2),r=1-exp(-u*(1.1+s)),w=.6+1.7*hash(i,2,2);put([0,1,2].map(j=>mouth[j]+(D[j]*w+L.X[j]*(hash(i,3,2)-.5)*1.7+L.U[j]*(hash(i,4,2)-.5)*1.5)*r+(j===1?u*.6:0)),.28+.75*r*(.6+s*.6),.62*(1-ease(.8+s,1.8+s*1.6,u)),i*.19,u,[.13,.115,.105],.7*exp(-u*7));}
      if(off<1.6)for(let i=0;i<7;i++)put([mouth[0]+D[0]*off*.8+(hash(i,1,4)-.5)*.5,mouth[1]+D[1]*off*.8+off*.5+(hash(i,2,4)-.5)*.4,mouth[2]+D[2]*off*.8],.25+.5*off,.34*(1-off/1.6),i*.3,off,[.30,.27,.25],.2*exp(-off*4));
      if(S.st==='wakes')for(let i=0;i<5;i++){const u=(woke*1.4+i*.37)%1;spark(alongs((hash(i,1,5)-.5)*.6,(hash(i,2,5)-.5)*.6,3.2+u*1.6),.05,1.5*(1-u)*ease(.3,.8,woke),[2.4,1.0,.25]);}
      // (Dust and crumbs shaken out of his rock round it.)
      for(const u0 of [dust,shot])if(u0<1.8)for(let i=0;i<8;i++){const u=u0-i*.07;if(u<0||u>1.4)continue;const a=i*1.3,c=alongs(cos(a)*1.25,sin(a)*1.25,1.0);put([c[0],c[1]-u*u*1.7,c[2]],.10+.24*u,.30*(1-u/1.4),i*.41,u,[.62,.46,.30]);}}
    // ---------- what glows: seen from afar, too ----------
    const far=max(1,eye*.045);if(H>.02&&!quiet){spark(alongs(0,0,3.3),(1.05+.55*W)*far**.6,.06+W*.34+cool*.5,[1.6,mix(.50,.80,W),mix(.09,.26,W)]);}if(shot<.22)spark(alongs(0,0,4.2),3.3,2.4*(1-shot/.22),[2.2,1.1,.4]);if(gulped>.40&&gulped<.62)spark(alongs(0,0,3.6),1.5,1.0*(1-(gulped-.40)/.22),[1.8,.7,.2]);
    const g=.10*min(1,H*3)+W*1.7+cool*(S.shots?3.2:0)+(gulped>.4&&gulped<.9?1.2*exp(-(gulped-.4)*7):0);shines(0,alongs(0,0,4.7),(9+4*W)*k,quiet&&gulped>1?[0,0,0]:[1.7*g,.62*g,.13*g]);
    if(lit)shines(1,lit,9*k,[3.4,1.25,.28]);else if(broke&&broke.t<2){const e=4.2*exp(-broke.t*2.6);shines(1,plus(broke.at,broke.n,.8),10*k,[2.2*e,.8*e,.18*e]);}else shines(1,mouth,1,[0,0,0]);
    mesh.visible=true;mesh.matrix.copy(A);mesh.matrixWorldNeedsUpdate=true;if(twin){twin.visible=true;twin.matrix.copy(A);twin.matrixWorldNeedsUpdate=true;}if(scar){scar.visible=true;scar.matrix.copy(A);scar.matrixWorldNeedsUpdate=true;}
    if(camera&&SMOKE.length>1){v.copy(camera.position);I.copy(A).invert();v.applyMatrix4(I);for(const q of SMOKE)q.z=(q.p[0]-v.x)**2+(q.p[1]-v.y)**2+(q.p[2]-v.z)**2;SMOKE.sort((a,b)=>b.z-a.z);}smoke.set(SMOKE,A);light.set(LIGHT,A);
  }
  function gone(){scene.remove(mesh,smoke.mesh,light.mesh);if(scar)scene.remove(scar);if(twin)twin.parent&&twin.parent.remove(twin);if(drop&&drop.parent)drop.parent.remove(drop);if(torch)lights.splice(lights.indexOf(torch),1);for(const l of lamps)l.at.set(0,-900,0,1);mesh.geometry.dispose();m.skin.dispose();m.depth.dispose();for(const q of [smoke,light]){q.mesh.geometry.dispose();q.mesh.material.dispose();}if(scar){scar.geometry.dispose();scar.material.dispose();}}
  if(b.hits&&b.hits.hits)burnt(b.hits);
  return {view,tell,burnt,gone,mesh,own,get scar(){return scar;},triangles:form.I.length/3,corners:form.P.length/3};
}
if(typeof module!=='undefined')module.exports={mouthForm};
