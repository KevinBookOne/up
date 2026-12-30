'use strict';
// HOW THE ARMOUR CRAB LOOKS (crab.js): a broad old crab, brown horn, worn pale at the joints; on its back a piece of his armour, held fast by its two smallest legs; lime, earth and moss have grown over the iron, ferns, grass and one small crooked tree stand on it.
// crabForm: its triangles, each piece in its own metres, pure; BONES: 0 the plate, 1..18 six legs of three pieces, 19..26 two arms (arm, wrist, palm, finger), 27, 28 its eyes, 29, 30 the two leaves before its mouth, 31 its body: it breathes. pose(w): where each piece is (matrices), from a crabWalker.
// crabLook(scene, level, list, H): draws them: one mesh each; the worn way on the rock with its shadow: one sheet; dust, crumbs, sparks: one draw. Lit by his world where he is the great giant (giantLight), else by the small leg's own sun. Browser only.
const crabForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,pow,floor,exp,atan2}=Math,R=crabRules,{add,sub,dot,unit,cross,mix,mix3,ease}=R,TAU=2*PI;
  const IRON=0,HORN=1,BRONZE=2,EYE=3,LIME=4,MOSS=5,LEAF=6,BARK=7,BONES=32;
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // P: places, N: ways out, Q: [aside, up: on its own face; metres to an edge; what it is made of], T: [which one 0..1, how open to the sky, how old: rust, moss; how far it sways (m)], B: bone.
  class Bag{constructor(){this.P=[];this.N=[];this.Q=[];this.T=[];this.B=[];this.I=[];this.bone=0;}
    v(p,n,q,t){this.P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.Q.push(q[0],q[1],q[2],q[3]);this.T.push(t[0],t[1],t[2],t[3]);this.B.push(this.bone);return this.B.length-1;}
    f(a,b,c){this.I.push(a,b,c);}
    // A sheet: f(u, v) -> [x, y, z], u, v 0..1; its way out by its own slope; tell(u, v, p) -> [q, t].
    sheet(nu,nv,f,tell,flip=1){const n0=this.B.length,e=1e-3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),a=sub(f(u+e,v),f(u-e,v)),b=sub(f(u,v+e),f(u,v-e)),c=cross(a,b),n=hypot(...c)>1e-12?unit(c).map(w=>w*flip):[0,0,1],[q,t]=tell(u,v,p);this.v(p,n,q,t);}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=n0+j*(nu+1)+i,b=a+nu+1;if(flip>0){this.f(a,a+1,b);this.f(a+1,b+1,b);}else{this.f(a,b,a+1);this.f(a+1,b,b+1);}}}}
  // A round thing along a line: at(u) -> {p: its middle, x, z: its two half axes there}.
  const tube=(b,nu,nv,at,tell)=>b.sheet(nu,nv,(u,v)=>{const q=at(max(0,min(1,v))),a=u*TAU;return add(add(q.p,q.x,cos(a)),q.z,sin(a));},tell,-1);
  // Along +y from 0 to L: w(u), h(u): half as wide (x), as high (z), bend(u): z of its middle.
  const limb=(b,L,nu,nv,w,h,o={})=>{const id=o.id??.5,open=o.open??.8;tube(b,nu,nv,u=>({p:[o.side?o.side(u):0,L*u,o.bend?o.bend(u):0],x:[w(u),0,0],z:[0,0,h(u)]}),(u,v)=>[[u*3,v*L,o.edge?o.edge(u,v):.3,o.mat??HORN],[id,open*(.72+.28*sin(u*TAU)),typeof o.old==='function'?o.old(v):o.old??.3,0]]);
    for(const [k,e] of [[0,-1],[1,1]])if(w(k)>.04)b.sheet(nu,4,(u,v)=>{const a=u*TAU,c=v*PI*.5;return [(o.side?o.side(k):0)+w(k)*cos(a)*cos(c),L*k+e*w(k)*.85*sin(c),(o.bend?o.bend(k):0)+h(k)*sin(a)*cos(c)];},(u,v)=>[[u*3,L*k+v*.2,.05+.1*v,o.mat??HORN],[id,open*.7,.3,0]],-e);};
  // A little cone: a thorn.
  const thorn=(b,p,d,r,l,id=.4)=>{const n=unit(d),x=unit(cross(n,[.3,.5,.8])),z=cross(x,n);tube(b,6,3,u=>({p:add(p,n,l*u-.03),x:x.map(v=>v*r*(1-u)**.8),z:z.map(v=>v*r*(1-u)**.8)}),(u,v)=>[[u,v*l,.02+.1*(1-v),HORN],[id,.9,.3,0]]);};
  const lump=(b,p,x,y,z,mat,t,q=[0,0,.3])=>b.sheet(10,7,(u,v)=>{const a=u*TAU,e=max(1e-4,min(PI-1e-4,v*PI)),s=sin(e);return add(add(add(p,x,cos(a)*s),y,sin(a)*s),z,cos(e));},(u,v,w)=>[[w[0],w[1],q[2],mat],t],-1);

  // ---------- the plate ----------
  // Round its outline, 0..1: [x, y].
  const {P}=R,SIDE=P.map((a,i)=>hypot(P[(i+1)%P.length][0]-a[0],P[(i+1)%P.length][1]-a[1])),ALL=SIDE.reduce((a,b)=>a+b,0);
  function rim(t){let l=((t%1)+1)%1*ALL,i=0;while(l>SIDE[i]&&i<P.length-1)l-=SIDE[i++];const a=P[i],b=P[(i+1)%P.length],k=l/SIDE[i];return [mix(a[0],b[0],k),mix(a[1],b[1],k)];}
  // Its edge is not even: dents, and one corner is torn off (at the left, behind).
  const TORN=[-2.35,-2.1],edge=t=>{const [x,y]=rim(t),d=.05*(noise(t*46,1,3)-.5)+.09*(noise(t*13,1,4)-.6),gone=exp(-(((x-TORN[0])/.75)**2+((y-TORN[1])/.75)**2))*(.30+.22*noise(t*60,2,5)),l=hypot(x,y+.2)||1;const k=1+(d-gone)/l;return [x*k,(y+.2)*k-.2];};
  // DENTS: [x, y, half as wide, how deep, how long, turned (rad)]: blows it took on him; none is round.
  const DENTS=[[1.25,-.75,.40,.060,1.5,.5],[-1.15,.35,.28,.042,1.7,-.6],[-.62,-1.05,.20,.030,1.3,1.2],[1.75,.62,.24,.034,1.6,2.2],[.62,.55,.13,.022,2.2,.3],[-1.95,-.55,.22,.030,1.4,.9],[.60,-2.35,.20,.026,1.6,-.3],[-.75,1.62,.24,.026,1.5,.1]].map(q=>[...q,cos(q[5]),sin(q[5])]);
  // (How far from the middle of a dent, 1: at its rim.)
  const from=(q,x,y)=>{const a=x-q[0],b=y-q[1];if(abs(a)>1.2||abs(b)>1.2)return 9;const u=(a*q[6]+b*q[7])/q[4],v=b*q[6]-a*q[7],d=hypot(u,v)/q[2];return d>2?9:d*(1+.5*(noise(q[0]*9+u*2.6/q[2],v*2.6/q[2],29)-.5));};
  const dent=(x,y)=>{let h=0;for(const q of DENTS){const d=from(q,x,y);if(d<1.7)h+=q[3]*(-exp(-d*d*2.2)+.22*exp(-(((d-1.1)/.28)**2)));}return h;};
  const beat=(x,y)=>.030*(noise(x*1.3+9,y*1.3,7)-.5)+dent(x,y),face=(x,y)=>R.dome(x,y)+.02+beat(x,y);
  // BANDS: down its middle, two across: [half as wide]; FRAME: the band round its edge. RIVETS: [x, y, r], told by plate(): the wear (wear()) runs down from them.
  const THICK=.10,FRAME=.27,BANDS=[{f:k=>[.02*sin(k*9),mix(-3.0,2.4,k)],w:.185,n:44},{f:k=>[mix(-2.62,2.62,k),1.02+.40*(1-(2*k-1)**2)],w:.15,n:36},{f:k=>[mix(-2.52,2.52,k),-1.50+.32*(1-(2*k-1)**2)],w:.15,n:36}],RIVETS=[];
  // Places on it: round t, so far in (m) from its edge.
  const inner=(t,m)=>{const [x,y]=edge(t),l=hypot(x,y+.2),r=max(.02,1-m/l);return [x*r,(y+.2)*r-.2];},gone=t=>{const [x,y]=rim(t);return hypot(x-TORN[0],y-TORN[1])<.62;};
  function plate(b){
    const id=.35,at=(t,r)=>{const [x,y]=edge(t);return [x*r,(y+.2)*r-.2];},tell=(u,v,p)=>[[p[0],p[1],(1-min(1,v))*2.4,IRON],[id,.92+.08*v,.35,0]];
    b.sheet(150,30,(u,v)=>{const r=1-(1-max(0,min(1,v)))**1.35,[x,y]=at(u,max(.004,r));return [x,y,face(x,y)+.020*ease(.975,1,r)];},tell);
    // Its thickness, and what one sees under it.
    b.sheet(150,3,(u,v)=>{const [x,y]=at(u,1+.006*sin(v*PI));return [x,y,face(x,y)+.055-(THICK+.02)*v];},(u,v,p)=>[[u*17,v*.1,.01,IRON],[id,.6-.3*v,.75,0]]);
    b.sheet(100,3,(u,v)=>{const [x,y]=at(u,1-.22*v);return [x,y,face(x,y)+.035-THICK-.02*v];},(u,v,p)=>[[p[0],p[1],.2,IRON],[id,.24*(1-v),.95,0]]);
    // A great rivet: a round head on its washer.
    RIVETS.length=0;const rivet=(x,y,r,up)=>{RIVETS.push([x,y,r]);const z=face(x,y)+up,n=unit([-(face(x+.05,y)-face(x-.05,y))/.1,-(face(x,y+.05)-face(x,y-.05))/.1,1]),X=unit(cross([0,1,0],n)),Y=cross(n,X),W=[[1.42,-.03],[1.36,.10],[1.0,.14],[.93,.42],[.62,.72],[.30,.85],[.001,.88]];b.sheet(11,6,(u,v)=>{const a=u*TAU,q=max(0,min(5.9999,v*6)),i=floor(q),k=q-i,w=mix(W[i][0],W[i+1][0],k),h=mix(W[i][1],W[i+1][1],k);return add(add(add([x,y,z],X,cos(a)*w*r),Y,sin(a)*w*r),n,h*r);},(u,v)=>[[u,v*.1,.02+.10*v,BRONZE],[hash(x*50,y*50,3),.95-.35*(v<.2?1:0),.5,0]],1);};
    // The frame: a strip of iron all round, its inner edge a little uneven; not where the corner is torn off.
    let run=[];const strip=l=>{if(l.length<3)return;const f=(u,v)=>{const x=max(0,min(.9999,v))*(l.length-1),i=floor(x),t=mix(l[i],l[i+1],x-i),w=FRAME*(1+.07*(noise(t*70,3,6)-.5)),k=u,m=mix(-.004,w,k),[a,b]=inner(t,m);return [a,b,face(a,b)+.056*(1-pow(abs(k*2-1),9))+(k>.985?-.012:0)+(k<.015?.02:0)];};b.sheet(9,l.length*2,f,(u,v,p)=>[[p[0],p[1],(1-abs(u*2-1))*FRAME*.5,IRON],[.62,.95,.45,0]]);};
    for(let k=0;k<=150;k++){const t=k/150;if(gone(t)){strip(run);run=[];}else run.push(t);}strip(run);
    BANDS.forEach((B,i)=>{const mid=k=>B.f(k),w=B.w;b.sheet(8,B.n,(u,v)=>{const p=mid(v),q=mid(v+.004),d=unit([q[0]-p[0],q[1]-p[1],0]),s=[d[1],-d[0]],k=(u*2-1),wide=w*(1+.05*(noise(v*19,i,6)-.5)),x=p[0]+s[0]*k*wide,y=p[1]+s[1]*k*wide;return [x,y,face(x,y)+(i?.040:.050)*(1-pow(abs(min(1,max(-1,k))),9))+(abs(k)>.985?-.012:0)];},(u,v,p)=>[[p[0],p[1],(1-abs(u*2-1))*w*.6,IRON],[.70+.1*i,.95,.45,0]]);
      const n=i?13:13;for(let k=0;k<n;k++){const [x,y]=mid((k+.5)/n);if(i&&abs(x)<.24||R.outline(x,y)>-FRAME*1.15)continue;if(hash(k,i,9)>.08)rivet(x,y,.052,i?.036:.046);}});
    for(let k=0;k<46;k++){const t=(k+.12*hash(k,2,9))/46,[x,y]=inner(t,FRAME*.5);if(gone(t)||gone(t+.012)||gone(t-.012)||hash(k,7,9)<.07)continue;rivet(x,y,.048,.050);}
  }
  // ---------- how it has worn: worked out once, a dot a centimetre ----------
  // Two pictures over it, [x0, y0, wide, high] = WEAR: a: rust, rubbed bright, moss and earth, dark from water; b: its slope aside and up (dents, hammer blows), how much a rim or rivet over it shades it.
  // Water runs down it, to its tail (it walks with its head up): so rust runs straight down from every rivet and from under every band, and moss and earth lie only where water stays: above the bands, behind the frame, in the dents.
  const WEAR=[-3.2,-3.6,6.4,6.4];let worn=null;
  function wear(N=512){
    if(worn)return worn;solid();const a=new Float32Array(N*N*4),h=new Float32Array(N*N),shade=new Float32Array(N*N).fill(1),D=WEAR[2]/N,X=x=>(x-WEAR[0])/D-.5,Y=y=>(y-WEAR[1])/D-.5,put=(x0,y0,x1,y1,f)=>{for(let j=max(0,floor(Y(y0)));j<=min(N-1,Y(y1)+1);j++)for(let i=max(0,floor(X(x0)));i<=min(N-1,X(x1)+1);i++)f((j*N+i)*4,WEAR[0]+(i+.5)*D,WEAR[1]+(j+.5)*D,j*N+i);};
    const most=(k,v)=>{if(v>a[k])a[k]=v;},r=(k,n)=>hash(k,n,77);
    // One run of water: from [x, y] so far down, so wide; it wanders a little; k: rust (0) or only dark (3).
    const runs=(x,y,l,w,v,k,seed)=>put(x-w*2.2-.02,y-l,x+w*2.2+.02,y+w,(o,p,q)=>{if(q>y)return;const d=y-q,m=x+.05*(noise(d*2.2,seed,21)-.5)*min(1,d*3)+.012*(noise(d*11,seed,22)-.5),c=(p-m)/(w*(1+.7*d/l));if(c*c>5)return;const e=exp(-c*c)*(1-ease(.35,1,d/l));if(k===0){a[o]=min(1.15,a[o]+v*e);}else most(o+k,v*e);});
    let seed=1;for(const [x,y,q] of RIVETS){const l=.18+.95*r(seed,1)**1.7;runs(x,y-q*.6,l,.022+.016*r(seed,2),.75+.35*r(seed,3),0,seed);if(r(seed,4)<.5)runs(x+.03,y-q,l*1.4,.05,.55,3,seed+500);put(x-q*2.4,y-q*2.4,x+q*2.4,y+q*2.4,(o,p,e,c)=>{const d=hypot(p-x,e-y)/q;if(d<2.3){a[o]+=.42*exp(-(((d-1.5)/.35)**2));shade[c]*=1-.5*exp(-(((d-1.42)/.22)**2));}});seed++;}
    // From under the bands and the frame: many thin ones, here and there a broad one.
    const seep=(x,y,n)=>{const big=r(seed,6)<.10;runs(x,y,(big?.5:.10)+.75*r(seed,7)**2.2,big?.055:.010+.016*r(seed,8),(big?.75:.55)*(.5+.7*r(seed,9)),r(seed,10)<.62?0:3,seed);seed++;};
    for(const [i,B] of BANDS.entries())if(i)for(let k=0;k<120;k++){const [x,y]=B.f(r(k+i*200,12));if(R.outline(x,y)<-FRAME)seep(x,y-B.w,k);}
    for(let k=0;k<150;k++){const t=r(k,13),[x,y]=inner(t,FRAME);if(y>.9&&!gone(t))seep(x,y,k);}
    for(let k=0;k<40;k++)seep(-.21+(k%2)*.42+.02*r(k,14),-2.7+5*r(k,15),k);
    // Each dot for itself: near the bands and the frame, in the dents.
    let over=9;const near=(x,y)=>{let e=9;over=9;if(y>-2.9&&y<2.3)e=abs(x)-.185;for(let i=1;i<3;i++){const k=(i>1?x/5.04:x/5.24)+.5;if(k<0||k>1)continue;const c=(i>1?-1.50+.32*(1-(2*k-1)**2):1.02+.40*(1-(2*k-1)**2)),d=abs(y-c)-.15;if(y>c)over=min(over,y-c-.15);if(abs(d)<abs(e))e=d;}return e;};
    for(let j=0,c=0,o=0;j<N;j++)for(let i=0;i<N;i++,c++,o+=4){const x=WEAR[0]+(i+.5)*D,y=WEAR[1]+(j+.5)*D;if(abs(x)>3.05||y>2.75||y<-3.45)continue;const rim=-R.outline(x,y);if(rim<-.12)continue;const e=near(x,y),f=rim-FRAME,n1=noise(x*2.3,y*2.3,24),n2=noise(x*7,y*7,25),n3=noise(x*19,y*19,26);
      // (hammer blows: shallow, close together; the dents)
      h[c]=dent(x,y)*.70+.0065*(noise(x*6.5,y*6.5,27)-.5)+.0030*(noise(x*15,y*15,28)-.5);
      a[o]+=.30*exp(-(((abs(e))/.05)**2))*(e>0?1:.25)+.26*exp(-((f/.06)**2))*(f>0?1:.2)+.34*ease(.50,.78,n1*.55+n2*.45)+.22*ease(.5,.75,noise(x*5.5,y*.7,31))*ease(.35,.65,n1)+ease(-1.9,-2.8,y)*.20*n2;
      // Rubbed bright: along the edges of the bands and of the frame, on the ridges round the dents, and where bellies and knees have been for years.
      const edge=max(exp(-(((e+.018)/.016)**2)),exp(-(((f+.018)/.016)**2)),exp(-(((rim-.012)/.022)**2)));let ridge=0;for(const q of DENTS){const d=from(q,x,y);if(d<1.5)ridge=max(ridge,exp(-(((d-1.05)/.17)**2))*q[3]*7*ease(.40,.75,noise(x*5.1,y*5.1,30)));}a[o+1]=max(a[o+1],edge*(.45+.75*n2),ridge*(.3+.9*n2),.55*exp(-(((x-.05)/1.0)**2+((y+.45)/.85)**2))*ease(.35,.75,n2*.6+n3*.4));
      // Moss and earth: above each band, behind the frame where it is below, in the dents; most at its shoulders.
      const wet=.55+.9*n1,low=y<-.6?1:y>1.6?.75:.35;let m=max(over>0&&over<.5?exp(-((over/(.10+.10*n1))**2)):0,f>0&&f<.5?exp(-((f/(.07+.09*n1))**2))*low:0)*wet;for(const q of DENTS){const d=from(q,x,y+.3*q[2]);if(d<1.5)m=max(m,exp(-d*d*2.6)*q[3]*12*(.4+.9*n1));}
      const garden=max(exp(-(((x-1.65)/.85)**2+((y-1.5)/.62)**2)),.85*exp(-(((x+1.55)/.75)**2+((y-1.75)/.5)**2)));m=max(m,garden*(.45+.75*n1));a[o+2]=m+.22*(n3-.5);
      shade[c]*=(1-.55*(e>0?exp(-e/.022):0))*(1-.55*(f>0?exp(-f/.022):0));}
    // The old cut of a sword, and scratches.
    const cut=(x0,y0,x1,y1,w,v)=>put(min(x0,x1)-.1,min(y0,y1)-.1,max(x0,x1)+.1,max(y0,y1)+.1,(o,p,q,c)=>{const L=hypot(x1-x0,y1-y0),k=((p-x0)*(x1-x0)+(q-y0)*(y1-y0))/L/L;if(k<0||k>1)return;const d=abs((p-x0)*(y1-y0)-(q-y0)*(x1-x0))/L,s=min(1,8*k,8*(1-k));h[c]-=v*.016*s*exp(-((d/w)**2));most(o+1,v*s*exp(-(((d-w*1.5)/(w*.6))**2)));if(d<w*.8)a[o+3]=max(a[o+3],v*s);});
    cut(-1.75,-.62,.62,.96,.016,1);for(let k=0;k<26;k++){const x=(r(k,16)-.5)*4.2,y=-2.2+3.6*r(k,17),t=.4+r(k,18)*2.2,l=.10+.35*r(k,19);cut(x,y,x+cos(t)*l,y+sin(t)*l,.007,.45);}
    const A=new Uint8Array(N*N*4),B=new Uint8Array(N*N*4),b8=v=>max(0,min(255,v*255));for(let j=0,c=0,o=0;j<N;j++)for(let i=0;i<N;i++,c++,o+=4){for(let k=0;k<4;k++)A[o+k]=b8(a[o+k]*(k?1:.85));const x=(h[c-(i>0?1:0)]-h[c+(i<N-1?1:0)])/(2*D),y=(h[c-(j>0?N:0)]-h[c+(j<N-1?N:0)])/(2*D);B[o]=b8(.5-x*.8);B[o+1]=b8(.5-y*.8);B[o+2]=b8(shade[c]);B[o+3]=255;}
    return worn={N,a:A,b:B};
  }
  // ---------- its body under the plate ----------
  function body(b){
    b.bone=31;
    const inset=(t,k)=>{const [x,y]=rim(t),l=hypot(x,y+.2);return [x*(1-k/l),(y+.2)*(1-k/l)-.2];};
    b.sheet(120,7,(u,v)=>{const k=.24-.20*sin(PI*min(1,v*1.25)**.8)+.42*ease(.62,1,v)+.02*noise(u*70,v*3,11),[x,y]=inset(u,k),z1=max(-.02,R.dome(x,y)-.10);return [x,y,mix(z1,-.04,v)];},(u,v,p)=>[[u*17,p[2],.10+.3*abs(sin(u*TAU*9)),HORN],[.3,.52*(1-v)+.10,.5,0]],-1);
    b.sheet(60,4,(u,v)=>{const [x,y]=inset(u,.66+(v)*2.2);return [x,y,-.05-.03*v];},(u,v,p)=>[[p[0],p[1],.3,HORN],[.4,.06,.6,0]],-1);
    // Its brow: horn before the plate, a row of blunt teeth, two hollows for the eyes.
    const tooth=x=>{const a=abs(x);return a>.95?.13*pow(abs(cos((a-.95)*PI/.42)),1.6):.05;},eye=x=>exp(-(((abs(x)-.62)/.20)**2));
    const brow=(u,v)=>{const x=mix(-2.35,2.35,u),bow=2.62-.34*pow(abs(x)/2.35,3.2)*1.2,y0=R.dome(x,2.2)-.02,L=[[bow-.30,y0-.03],[bow+.02,y0-.10],[bow+.20,.56],[bow+.10,.26],[bow-.25,.02]],s=min(3.999,max(0,v)*4),i=floor(s),k=s-i,e=k*k*(3-2*k),y=mix(L[i][0],L[i+1][0],k),z=mix(L[i][1],L[i+1][1],e),t=exp(-(((v-.5)/.16)**2));return [x*(1-.04*v),y+t*(tooth(x)-.17*eye(x)),z+t*.10*eye(x)];};b.sheet(96,12,brow,(u,v,p)=>[[p[0],p[2],.03+.25*abs(v-.5),HORN],[.55,.75-.35*v,.3,0]],-1);
    // An old wound, healed: from the plate's rim down over its brow, across the hollow of the right eye, that has been clouded since: a pale welt with two arms.
    const welt=(l,w)=>b.sheet(5,26,(u,v)=>{const x=max(0,min(.9999,v))*(l.length-1),i=floor(x),k=x-i,U=mix(l[i][0],l[i+1][0],k)+.006*(noise(v*17,3,71)-.5),V=mix(l[i][1],l[i+1][1],k),p=brow(U,V),n=unit(cross(sub(brow(U+.004,V),brow(U-.004,V)),sub(brow(U,V+.01),brow(U,V-.01)))),o=dot(n,[p[0]*.2,p[1]-1.7,p[2]-.25])<0?-1:1,q=u*2-1,g=w*sin(PI*min(1,.10+v*.86))**.6*(.75+.6*noise(v*13,5,72));const c=brow(U+q*g/4.7,V);return add(c,n,o*(.019*(1-q*q)-.004));},(u,v,p)=>[[u,v*.8,.036+.05*abs(u*2-1),HORN],[.85,.9,.02,0]],1);
    welt([[.690,.02],[.668,.22],[.645,.45],[.628,.66],[.600,.92]],.050);welt([[.668,.24],[.700,.40],[.716,.56]],.026);welt([[.632,.62],[.655,.76],[.662,.88]],.022);
    // Its mouth: a dark hollow with small jaws; before it two leaves (mouth()); two feelers.
    b.sheet(20,8,(u,v)=>{const a=u*TAU,q=max(.01,v);return [.33*cos(a)*q,2.74+.06*(1-q),.32+.27*sin(a)*q];},(u,v,p)=>[[u*4,v,.2,HORN],[.1,.10+.12*v,.95,0]],-1);
    for(const s of [-1,1]){lump(b,[.12*s,2.84,.40],[.09,0,0],[0,.06,0],[.02*s,0,.13],HORN,[.2,.5,.62,0]);lump(b,[.12*s,2.83,.20],[.08,0,0],[0,.06,0],[-.02*s,0,.12],HORN,[.2,.4,.58,0]);
      tube(b,6,14,u=>({p:[s*(.26+.62*u+.25*u*u),2.80+1.05*u-.25*u*u,.62+.42*sin(u*2.2)],x:[.032*(1-.85*u),0,0],z:[0,0,.032*(1-.85*u)]}),(u,v)=>[[u,v*9,.05,HORN],[.65,.9,.2,.10*v*v]]);}
    b.bone=0;
    // The two smallest legs: they reach round behind and hold the plate, as they have for a hundred years.
    for(const s of [-1,1]){const J=[[1.75,-1.9,.02,.15],[2.50,-2.35,.03,.15],[2.86,-2.18,.34,.14],[2.62,-1.72,.80,.10],[2.18,-1.50,.90,.06],[1.96,-1.44,.80,.02]].map(q=>[q[0]*s,q[1]+(s<0?.35:0),q[2]-(s<0?.02:0),q[3]]),C=new Array(J.length);
      const at=u=>{const x=max(0,min(.9999,u))*(J.length-1),i=floor(x),k=x-i,g=j=>J[max(0,min(J.length-1,j))],c=m=>.5*(2*g(i)[m]+(g(i+1)[m]-g(i-1)[m])*k+(2*g(i-1)[m]-5*g(i)[m]+4*g(i+1)[m]-g(i+2)[m])*k*k+(3*g(i)[m]-g(i-1)[m]-3*g(i+1)[m]+g(i+2)[m])*k*k*k);return [c(0),c(1),c(2),max(.012,c(3))*(1+.18*exp(-(((x%1)/.12)**2)))];};
      tube(b,9,30,u=>{const p=at(u),q=at(u+.01),o=at(u-.01),d=unit(sub(q,o)),x=unit(cross(d,[.2*s,.3,1])),z=cross(x,d);return {p:p.slice(0,3),x:x.map(v=>v*p[3]),z:z.map(v=>v*p[3])};},(u,v)=>[[u*2,v*4,.05+.4*abs(((v*5)%1)-.5),HORN],[.25,.85,.3,0]]);}
  }
  // The two leaves before its mouth, each along +y from its hinge below to its tip above, x: inward (to the other), z: out.
  function mouth(b){for(const m of [0,1]){b.bone=29+m;const s=m?1:-1;
    limb(b,.46,14,14,u=>.128*(1-.22*u)*(1-.45*ease(.84,1,u))+.012*sin(PI*u),u=>.050*(1-.35*u),{id:.30,old:.40,bend:u=>.035*sin(PI*u),edge:(u,v)=>.02+.16*abs(sin(u*TAU))});
    // A smaller piece on its upper end, folded over, and the bristles along the inner edge.
    limb(b,.20,9,8,u=>.052*(1-.5*u),u=>.036*(1-.5*u),{id:.45,old:.48,side:u=>s*(.01+.07*u),bend:u=>.055+.03*sin(PI*u),edge:(u,v)=>.03+.1*(1-v)});
    for(let i=0;i<30;i++){const v=.08+.86*(i+.6*hash(i,m,81))/30,p=[s*(.128*(1-.22*v)+.004),.46*v,.01+.03*sin(PI*v)];leaf(b,p,unit([s,.35+.3*hash(i,m,82),.25*(hash(i,m,83)-.3)]),[0,0,1],.055+.05*hash(i,m,84),.007,.9,.2,2,.004,3);}
    tube(b,5,10,u=>({p:[s*(-.08-.16*u),.40+.34*u,.05+.16*u-.10*u*u],x:[.016*(1-.8*u),0,0],z:[0,0,.016*(1-.8*u)]}),(u,v)=>[[u,v*3,.05,HORN],[.65,.9,.2,.05*v*v]]);}}
  // ---------- its legs, its arms, its eyes ----------
  const knob=(u,c,w,h)=>h*exp(-(((u-c)/w)**2));
  function legs(b){
    R.LEGS.forEach((l,n)=>{const id=.2+.13*n,[a,c,d]=R.A,o=(k)=>hash(n,k,21)*.14-.07;
      b.bone=1+n*3;limb(b,a,14,14,u=>.150+.045*sin(PI*u)+knob(u,.98,.05,.03),u=>.215+.10*sin(PI*min(1,u*1.05))**.8+knob(u,.98,.05,.03),{id,old:.35+o(1),bend:u=>.05*sin(PI*u),edge:(u,v)=>.02+.16*abs(sin(u*TAU))*(1-.75*exp(-(((v-1)/.10)**2)))});
      for(let k=0;k<4;k++)thorn(b,[.03*(k%2?1:-1),a*(.42+.15*k),.26+.03*(k<3?1:0)],[.1*(k%2?1:-1),.45,1],.055,.17+.03*k,id);thorn(b,[0,a*.95,-.2],[0,.6,-1],.05,.13,id);
      b.bone=2+n*3;limb(b,c,13,14,u=>.150+knob(u,.07,.09,.055)+knob(u,.97,.05,.03)-.03*u,u=>.195+knob(u,.07,.10,.06)+knob(u,.97,.05,.03)-.045*u,{id:id+.04,old:.3+o(2),edge:(u,v)=>.02+.15*abs(sin(u*TAU))*(1-.8*exp(-((v/.09)**2)))*(1-.8*exp(-(((v-1)/.08)**2)))});
      for(let k=0;k<3;k++)thorn(b,[0,c*(.22+.24*k),.21-.01*k],[0,.5,1],.045,.12,id);
      b.bone=3+n*3;limb(b,d,10,14,u=>.125*pow(1-u,.62)+.010+knob(u,.03,.06,.03),u=>.155*pow(1-u,.62)+.010+knob(u,.03,.06,.03),{id:id+.08,old:v=>.25+.45*ease(.35,.95,v),bend:u=>.10*sin(PI*u)*u,edge:(u,v)=>.01+.12*(1-v)**1.2,open:.7});});
  }
  // Two arms; the right claw is the larger one, blunt and chipped with age.
  const ARM=[{s:1,k:1.12},{s:-1,k:.86}],PALM=1.0,FINGER=.92;
  function arms(b){
    ARM.forEach(({s,k},n)=>{const id=.45+.2*n,o=19+n*4;
      b.bone=o;limb(b,1.12*k,13,10,u=>.20*k+.06*k*sin(PI*u),u=>.24*k+.08*k*sin(PI*u),{id,old:.35,edge:(u,v)=>.03+.16*abs(sin(u*TAU))});for(let i=0;i<3;i++)thorn(b,[.14*s*k,k*(.45+.25*i),.24*k],[.5*s,.4,1],.06*k,.17*k,id);
      b.bone=o+1;limb(b,.62*k,13,8,u=>.24*k+.08*k*sin(PI*u),u=>.25*k+.08*k*sin(PI*u),{id:id+.05,old:.35,edge:(u,v)=>.03+.12*abs(sin(u*TAU))});for(let i=0;i<2;i++)thorn(b,[.18*s*k,k*(.25+.2*i),.24*k],[.7*s,.4,.9],.06*k,.16*k,id);
      // The palm: broad, its back to whoever looks; its lower finger is a part of it.
      b.bone=o+2;const L=(PALM+FINGER)*k,W=u=>u<.52?mix(.24,.50,ease(0,.36,u)):mix(.50,.0,pow((u-.52)/.48,.95)),mid=u=>u<.50?0:-.24*ease(.50,.72,u);
      tube(b,18,26,u=>{const w=max(.03,W(u))*k*(u>.55?.62:1)+.012,h=(.22+.10*sin(PI*min(1,u*1.5)))*k*(u>.55?mix(1,.42,(u-.55)/.45):1);return {p:[s*(mid(u)-(u>.52?.13*sin(PI*(u-.52)/.48):0))*k*-1,L*u,.02],x:[w,0,0],z:[0,0,h]};},(u,v)=>[[u*4,v*L,.03+.28*abs(sin(u*TAU))*(1-ease(.6,1,v)),HORN],[id+.1,.62+.3*sin(u*TAU),.30+.42*ease(.55,.95,v),0]]);
      for(let i=0;i<6;i++)lump(b,[s*(.05+.02*(i%2))*k,L*(.60+.062*i),.03],[.075*k*(1-.08*i),0,0],[0,.06*k,0],[0,0,.075*k],HORN,[.9,.7,.1,0],[0,0,.12]);
      for(let i=0;i<7;i++){const x=(hash(i,n,31)-.5)*.62*k,y=L*(.12+.38*hash(i,n,32));lump(b,[x,y,.30*k*sqrt(max(.1,1-(x/.5/k)**2))],[.07,0,0],[0,.07,0],[0,0,.045],HORN,[id,.9,.3,0],[0,0,.14]);}
      // (Knobs in rows along both its edges and over its wrist: seen from the side it is no smooth roll.)
      for(let i=0;i<22;i++){const e=i%2?1:-1,u=.06+.46*((i+1.5*hash(i,n,34))/23),w=W(u)*k,y=L*u,r=(.026+.046*hash(i,n,33)**1.6);if(hash(i,n,35)<.22)continue;for(const [f,h] of [[.99,0],[.86,.52]]){if(f<.9&&i%3===0)continue;lump(b,[e*w*f,y+.05*f,.02+(.22+.10*sin(PI*min(1,u*1.5)))*k*h],[r*(f>.9?.8:.9),0,0],[0,r,0],[0,0,r*.9],HORN,[id,.9,.34,0],[0,0,.17]);}}
      b.bone=o+3;limb(b,FINGER*k,12,14,u=>.17*k*pow(1-u,.55)+.02,u=>.17*k*pow(1-u,.5)+.02,{id:id+.15,old:v=>.34+.36*ease(.15,.9,v),side:u=>-s*.24*k*sin(PI*.62*u)*u*1.1,edge:(u,v)=>.02+.14*(1-v)});
      for(let i=0;i<5;i++)lump(b,[-s*(.13+.04*sin(i))*k*(1-.10*i)-s*.24*k*sin(PI*.62*(.2+.15*i))*(.2+.15*i),FINGER*k*(.20+.15*i),0],[.06*k*(1-.1*i),0,0],[0,.055*k,0],[0,0,.065*k],HORN,[.9,.7,.1,0],[0,0,.02]);});
  }
  const STALK=.34;
  function eyes(b){for(const i of [0,1]){b.bone=27+i;limb(b,STALK,12,8,u=>.105-.025*sin(PI*u)+.012*u,u=>.105-.025*sin(PI*u)+.012*u,{id:.5,old:.2,edge:(u,v)=>.04+.1*(1-v)});
    const ball=(r,k)=>(u,v)=>{const a=u*TAU,e=max(1e-4,min(PI-1e-4,v*PI*k));return [r*.98*cos(a)*sin(e),STALK+.045-r*1.22*cos(e),r*1.05*sin(a)*sin(e)];};b.sheet(16,12,ball(.108,1),(u,v)=>[[u*6.28*2,v*3.14,.1,EYE],[.5,.95,i?0:1,0]],-1);
    b.sheet(16,7,(u,v)=>{const p=ball(.122,(i?.52:.60)+.13*sin(u*TAU))(u,v);return p;},(u,v)=>[[u*3,v*.2,.02+.2*(1-v),HORN],[.55,.9,.3,0]],-1);}}
  // ---------- what grows on it ----------
  // up: which way is up, in its own metres: to its head, mostly (it walks on walls). A leaf: a narrow sheet; sway: how far its tip goes.
  function leaf(b,p,d,n,l,w,tone,curl=.3,nv=3,sway=.05,kind=0){
    const x=unit(cross(d,n)),up=unit(cross(x,d));const n0=b.B.length;for(let j=0;j<=nv;j++){const v=j/nv,c=add(add(p,d,l*v),up,-curl*l*v*v),wide=w*(kind?sin(PI*min(1,.12+v*.88))**.8:1-v*.92);for(const s of [-1,1])b.v(add(c,x,s*wide),unit(add(add(up,x,s*.35),d,curl*v)),[s,v,tone,LEAF],[hash(p[0]*90,p[1]*90,l*50),.9,kind,sway*v*v]);}
    for(let j=0;j<nv;j++){const a=n0+j*2;b.f(a,a+1,a+2);b.f(a+1,a+3,a+2);}}
  function plants(b){
    b.bone=0;const r=(k,n)=>hash(k,n,51),UP=[0,1,0];
    const spot=(x,y)=>{const z=face(x,y),n=unit([-(face(x+.05,y)-face(x-.05,y))/.1,-(face(x,y+.05)-face(x,y-.05))/.1,1]);return [[x,y,z],n];};
    // Tufts: a few blades each, or a fern: most at its shoulders, along the bands and the rim; the middle is bare: there one hangs.
    const at=[];for(let k=0;k<190&&at.length<74;k++){const x=(r(k,1)-.5)*5.6,y=-2.9+5.4*r(k,2),d=R.outline(x,y);if(d>-.10)continue;const mid=exp(-((x/1.25)**2+((y+.3)/1.5)**2)),band=exp(-((min(abs(x),abs(y-1.35),abs(y+1.3))/.22)**2)),shoulder=ease(.6,2.2,y);if(r(k,3)>.02+.62*band+.80*shoulder-.95*mid)continue;at.push([x,y,k]);}
    for(const [x,y,k] of at){const [p,n]=spot(x,y),fern=r(k,4)<.34,m=fern?9:8+floor(r(k,5)*6),big=.75+.6*r(k,6);
      for(let i=0;i<m;i++){const a=(i+r(k*7+i,7))*TAU/m,s=unit(add([cos(a),sin(a)*.6,0],UP,.55)),d=unit(add(s,n,fern?.75:1.1+.8*r(k*5+i,8)));leaf(b,add(p,[cos(a)*.03,sin(a)*.03,-.01]),d,n,(fern?.30:.21)*big*(.6+.7*r(k*3+i,9)),fern?.024:.0085,fern?.35+.2*r(k,10):r(k,11),fern?.75:.35,fern?5:3,.05*big,fern?1:0);}
      if(!fern&&r(k,12)<.3)for(let i=0;i<3;i++){const q=add(add(p,n,.16+.08*r(k+i,13)),[(r(k+i,14)-.5)*.18,.05+.12*r(k+i,15),0]);for(let j=0;j<5;j++){const a=j*TAU/5;leaf(b,q,unit(add([cos(a),sin(a),0],n,.5)),n,.035,.014,.95,.1,1,.03,2);}}}
    // Cushions of moss, only where the water stays: along the upper side of the two bands, behind the frame where it is below, and a garden on each shoulder. Long and low; the flat iron between them is bare.
    for(let k=0;k<64;k++){let x,y,long=1.7,s=.075+.085*r(k,27);const h=r(k,21),u=r(k,22);
      if(k<30){const B=BANDS[k%2?2:1],c=.5+.5*sin(k*2.4)*(.35+.6*u);[x,y]=B.f(max(.04,min(.96,c)));y+=B.w+s*.35;}
      else if(k<44){const t=[.545,.60,.66,.71,.76,.80][k%6]+.03*(u-.5);[x,y]=inner(t,FRAME+s*.6);if(y>-.9)continue;long=1.3;}
      else{const l=k<57,a=u*TAU,q=sqrt(h);x=(l?1.62:-1.55)+cos(a)*q*(l?.72:.55);y=(l?1.55:1.80)+sin(a)*q*(l?.50:.34);long=1.25;s=.15+.15*r(k,27);}
      if(R.outline(x,y)>-.12)continue;const n=spot(x,y)[1],turn=r(k,28)*6,wide=a=>s*(.55+.75*noise(cos(a)*1.3+k*3,sin(a)*1.3+turn,61)+.42*noise(cos(a)*4+k*5,sin(a)*4+turn,63)),high=(e,x1,y1)=>s*.42*pow(max(0,1-e*e),1.15)*(.55+.9*noise(x1*7,y1*7,62));
      b.sheet(22,5,(u,v)=>{const a=u*TAU,e=max(.002,v),q=wide(a)*e,x1=x+cos(a)*q*long,y1=y+sin(a)*q;return [x1,y1,face(x1,y1)+high(e,x1,y1)-.010+(k<30?.012:0)];},(u,v,w)=>[[w[0],w[1],.3,MOSS],[r(k,29),.95-.3*v,.9,0]]);
      // (Its rim frays out into small tips, and some stand up on it: from .7 m, hanging before it, it is not cut out.)
      for(let i=0;i<34;i++){const a=(i+.8*r(i,k+60))*TAU/24,e=i<24?.86+.12*r(i,k+61):.25+.5*r(i,k+61),q=wide(a)*e,x1=x+cos(a)*q*long,y1=y+sin(a)*q;if(R.outline(x1,y1)>-.03)continue;
        const out=[cos(a)*(.4+e),sin(a)*(.4+e)+.25,.35+.9*r(i,k+62)];leaf(b,[x1,y1,face(x1,y1)+high(e,x1,y1)-.012],unit(out),n,.026+.040*r(i,k+63),.009+.007*r(i,k+64),.02+.30*r(i,k+65),.35,1,.008,0);}}
    // Beards of moss from its rim, thin, in tufts: they hang down, whichever way it lies.
    for(let k=0;k<120;k++){const t=(k+r(k,31))/120,[x,y]=edge(t);if(y>1.9||r(k,32)<.3)continue;const m=2+floor(4*r(k,30)),L=(.10+.34*r(k,33)**2)*(y<-2?.75:1);for(let i=0;i<m;i++){const q=(r(k*9+i,38)-.5)*.10,l=L*(.45+.65*r(k*9+i,39)),p=[x*.995+q,y*.995+(r(k*9+i,40)-.5)*.03,face(x*.97,y*.97)-.07];leaf(b,p,unit([.10*(r(k*9+i,34)-.5)+.12*Math.sign(x)+q,-1,.10+.25*r(k*9+i,35)]),[0,0,1],l,.0035+.0045*r(k*9+i,36),.25+.35*r(k*9+i,37),.10,4,.10*l/.4,0);}}
    // The small tree on its shoulder: older than it looks, bent by the wind of his walk.
    const T=[[1.72,1.50,0],[1.80,1.72,.20],[1.70,2.02,.34],[1.84,2.36,.40],[1.74,2.66,.52]];T[0][2]=face(1.72,1.5)-.06;for(let i=1;i<5;i++)T[i][2]+=T[0][2];
    const bough=(pts,r0,r1,sw)=>{const at=u=>{const x=max(0,min(.9999,u))*(pts.length-1),i=floor(x),k=x-i;return mix3(pts[i],pts[i+1],k*k*(3-2*k)*.35+k*.65);};tube(b,7,12,u=>{const p=at(u),d=unit(sub(at(u+.03),at(u-.03))),x=unit(cross(d,[.3,.1,1])),z=cross(x,d),w=mix(r0,r1,u)*(1+.18*sin(u*19));return {p,x:x.map(v=>v*w),z:z.map(v=>v*w)};},(u,v)=>[[u*2,v*3,.1,BARK],[.4,.85,.4,sw*v*v]]);return at;};
    bough(T,.085,.03,.05);for(const [i,x] of [[0,-.13],[1,.15],[2,.02]])bough([T[0],[1.72+x*1.3,1.42-.05*i,T[0][2]+.05],[1.72+x*2.6,1.32-.12*i,face(1.72+x*2.6,1.32-.12*i)]],.05,.012,0);
    const twigs=[[T[1],[1.42,1.95,.62],[1.22,2.18,.72]],[T[2],[2.05,2.20,.62],[2.34,2.34,.66]],[T[3],[1.55,2.55,.78],[1.36,2.80,.82]],[T[3],[2.05,2.62,.72],[2.22,2.86,.80]],[T[4],[1.76,2.92,.66],[1.86,3.14,.72]]].map(([a,c,d])=>[a,[c[0],c[1],c[2]+T[0][2]-.2],[d[0],d[1],d[2]+T[0][2]-.2]]);
    twigs.forEach((q,n)=>{const f=bough(q,.032,.008,.07);for(let i=0;i<34;i++){const p=add(f(.35+.65*r(i+n*40,41)),[(r(i+n*40,42)-.5)*.34,(r(i+n*40,43)-.5)*.30,(r(i+n*40,44)-.4)*.30]),d=unit([r(i+n*40,45)-.5,r(i+n*40,46)-.35,r(i+n*40,47)-.3]);leaf(b,p,d,unit([.2,.7,.7]),.10+.06*r(i,48),.030,.25+.3*r(i+n*40,49),.25,2,.09,1);}});
  }
  let made=null;const solid=()=>{if(made)return made;const b=new Bag();plate(b);body(b);legs(b);arms(b);eyes(b);mouth(b);plants(b);return made=b;};

  // ---------- where each piece is ----------
  // Column by column: x, y (along the piece), z (its back) and its place.
  const frame=(o,i,p,y,n,k=1)=>{const x=unit(cross(y,n)),z=cross(x,y);o.set([x[0]*k,x[1]*k,x[2]*k,0,y[0]*k,y[1]*k,y[2]*k,0,z[0]*k,z[1]*k,z[2]*k,0,p[0],p[1],p[2],1],i*16);};
  // Its arms: [shoulder, elbow, wrist, the claw's tip], for the right one, as it walks, holds on, hides.
  const ARMS={walk:[[1.72,2.18,.32],[2.86,2.62,.52],[2.62,3.12,.60],[.30,3.42,.42]],hold:[[1.72,2.18,.32],[2.90,2.62,.36],[2.72,3.14,.30],[.45,3.62,.12]],hide:[[1.72,2.10,.25],[2.62,2.42,.18],[2.58,2.90,.18],[.42,2.98,.14]]};
  // (Its breath, -1..1.)
  const breath=c=>sin(c.clock*(c.st==='shy'?3.1:c.v>.3?2.0:1.35));
  function pose(w,out=new Float32Array(BONES*16)){
    const c=w.c,B=w.B,n=B.N,K=w.k||1,S=v=>v.map(q=>q*K);out.set([...S(B.X),0,...S(B.Y),0,...S(B.N),0,...B.o,1],0);
    w.feet.forEach((f,i)=>{const j=w.joints(f);for(let k=0;k<3;k++){const y=unit(sub(j[k+1],j[k]));frame(out,1+i*3+k,j[k],y,n,K);}});
    const g=ease(0,1,c.grip),t=ease(0,1,c.tuck),way=v=>add(add(B.X.map(q=>q*v[0]),B.Y,v[1]),B.N,v[2]);
    ARM.forEach(({s,k},m)=>{const swing=sin(c.phase*TAU+m*PI)*min(1,c.v)*(1-t)*(1-g),idle=sin(c.clock*.8+m*2)*.05*(1-t),q=ARMS.walk.map((p,i)=>{const a=mix3(mix3(p,ARMS.hold[i],g),ARMS.hide[i],t),h=i/3;return [a[0]*s,a[1]+(.10*swing+idle)*h,a[2]+(.05*swing+.03*idle+.16*c.claw*(m?0:1))*h];});
      // (Each piece as long as it is: along the line to the next.)
      const L=[1.12*k*K,.62*k*K,1],at=[w.out(q[0])];for(let i=0;i<2;i++)at.push(add(at[i],unit(sub(w.out(q[i+1]),at[i])),L[i]));const palm=unit(sub(w.out(q[3]),at[2]));
      frame(out,19+m*4,at[0],unit(sub(at[1],at[0])),n,K);frame(out,20+m*4,at[1],unit(sub(at[2],at[1])),n,K);frame(out,21+m*4,at[2],palm,n,K);
      // The finger opens a little as it breathes; as it holds on it is shut.
      const a=(.20+.10*sin(c.clock*.9+m)+.14*c.claw)*(1-t*.8)*(1-g*.6),x=unit(cross(palm,n)),d=unit(add(palm.map(v=>v*cos(a)),x,-s*sin(a)*-1));frame(out,22+m*4,add(add(at[2],palm,PALM*k*.98*K),x,s*.20*k*K),d,n,K);});
    // It breathes: its body swells between plate and rock, the leaves before its mouth go open and shut; at rest it chews on something; frightened, it holds its breath, then breathes fast.
    const br=breath(c),swell=1+.014*br,way3=v=>v.map(q=>q*K);out.set([...way3(B.X).map(q=>q*swell),0,...way3(B.Y).map(q=>q*(1+.006*br)),0,...way3(B.N).map(q=>q*(1+.05*br)),0,...B.o,1],31*16);
    const chew=c.st==='rest'?max(0,sin(c.clock*.37))**2*.5*(sin(c.clock*5.3)*.5+.5):0;for(const m of [0,1]){const s=m?1:-1,a=(.09+.08*br+.42*chew*(1-.25*m)+.08*c.claw)*(1-.85*t),x=add(B.X.map(q=>q*cos(a)),B.Y,-s*sin(a)*-1);
      // (Hinge at the outer edge: it stands at the side of its mouth and swings outward.)
      const n2=unit(cross(x,B.N).map(q=>-q)),p=w.out([s*(.142+.03*sin(a)),2.86+.10*sin(a),.07]);frame(out,29+m,p,unit(add(B.N,B.Y,.10+.06*br)),n2,K);}
    // Its eyes: on their stalks, up and out; drawn in they lie in their hollows. They turn to what it looks at.
    for(const m of [0,1]){const s=m?-1:1,e=c.eyes,a=c.look[0],u=c.look[1],tw=.10*sin(c.clock*1.3+m*2.1),d=unit([mix(s*.9,s*.16+.42*sin(a),e),mix(.25,.62+.42*sin(u),e),mix(-.25,.78,e)]),p=w.out([s*.62,2.66,mix(.50,.66,e)]);frame(out,27+m,add(p,way(d),-.30*(1-e)*K),unit(add(way(d),way([1,0,0]),tw*e*.3)),n,K);}
    return out;
  }
  return {IRON,HORN,BRONZE,EYE,LIME,MOSS,LEAF,BARK,BONES,WEAR,wear,hash,noise,Bag,solid,pose,face,rim,edge};
})();

// ---------- what it is made of, and how it is lit ----------
const crabStuff=(()=>{
  // Noise in space: slope and height, 32 a side, round and round.
  let map=null;const noise=()=>{if(map)return map;const N=32,{hash}=crabForm,H=new Float32Array(N*N*N),d=new Uint8Array(N*N*N*4),at=(x,y,z)=>H[((z+N)%N*N+(y+N)%N)*N+(x+N)%N],cell=(c,s)=>{const g=N/c,V=(i,j,k)=>hash((i+c)%c+s*31,(j+c)%c,(k+c)%c);return (x,y,z)=>{const i=x/g|0,j=y/g|0,k=z/g|0,e=t=>t*t*(3-2*t),u=e(x/g-i),v=e(y/g-j),w=e(z/g-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(V(i,j,k),V(i+1,j,k),u),m(V(i,j+1,k),V(i+1,j+1,k),u),v),m(m(V(i,j,k+1),V(i+1,j,k+1),u),m(V(i,j+1,k+1),V(i+1,j+1,k+1),u),v),w);};},a=cell(8,1),b=cell(16,2);
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++)H[i]=a(x,y,z)*.66+b(x,y,z)*.34;
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const q=[at(x+1,y,z)-at(x-1,y,z),at(x,y+1,z)-at(x,y-1,z),at(x,y,z+1)-at(x,y,z-1)];for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,127.5+q[j]*230));d[i*4+3]=H[i]*255;}
    map=new THREE.Data3DTexture(d,N,N,N);map.wrapS=map.wrapT=map.wrapR=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;};
  // On the great giant: his world's light, the shadow of the near rock; on the small leg: its own sun and air (giant-art.js).
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);float g=clamp(1.-dot(n,sun),0.,1.);/* (where the sun only grazes it, it would shade itself in stripes) */vec3 q=(nearMat*vec4(vF+n*(.12+.24*g)+sun*.10*g,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006-.0008*g,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    #define SUNC sunCol
    #define SKYC skyCol
    #define TONE vec3(.84,.79,.70)
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}`;
  const LEG=`varying vec3 vF,vW;const vec3 TONE=vec3(1.);const vec3 sun=vec3(.5013,.6016,-.6217);uniform float seen;const vec3 SUNC=vec3(1.22,1.02,.72),SKYC=vec3(.24,.30,.37);
    float sunny(vec3 n){return seen;}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.17,.145,.105),SKYC,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}`;
  const NB=crabForm.BONES,VERT=`attribute vec4 q,tell;attribute float bone;uniform mat4 B[${NB}],here;uniform vec3 tug;uniform float time;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;
    void main(){mat4 b=B[int(bone+.5)];vec3 o=position;if(tell.w>0.){float a=position.x*3.+position.y*2.;o+=tell.w*(tug+vec3(sin(time*2.1+a)*.35,sin(time*1.6+a*1.7)*.2,sin(time*1.9+a*.8)*.3));}
      vec4 f=modelMatrix*(b*vec4(o,1.));vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*mat3(b)*normal;vP=position;vQ=q;vT=tell;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const W=crabForm.WEAR.map(v=>v.toFixed(2)),FRAG=env=>`precision highp sampler3D;${env}
    uniform sampler3D noiseMap;uniform sampler2D wearA,wearB;uniform float own,time;uniform vec4 cuts[8];varying vec3 vN,vP;varying vec4 vQ,vT;
    vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}
    void main(){int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),fine=1.-smoothstep(5.,18.,away),id=vT.x,open=vT.y,e=vQ.z;vec3 n=normalize(vN),to=normalize(cameraPosition-vW),P=vP+own*3.7+(s==1?id*9.:0.);
      vec4 g1=G(P,2.2),g2=G(P.zxy+3.,.70),g3=G(P+id*5.,.21),g4=G(P.yzx,.062);g3.a=mix(.5,g3.a,1.-smoothstep(20.,60.,away));g4=mix(vec4(0.,0.,0.,.5),g4,fine);
      float fr=(g3.a-.5)*.5+(g4.a-.5)*.4;vec3 col,nl=n,tint=vec3(.6),glow=vec3(0.);float gloss=0.,soft=0.;
      if(s==0){   // his iron, as his armour is: grey-blue, beaten; rust that ran down from its rivets and seams, edges rubbed bright, moss only where the water stays (wearA, wearB: crabForm.wear)
        vec2 at=(vP.xy-vec2(${W[0]},${W[1]}))/vec2(${W[2]},${W[3]});vec4 A=texture(wearA,at),B2=texture(wearB,at);float top=smoothstep(.45,.6,open);A.rgb*=top;
        vec3 a=mix(vec3(.052,.058,.064),vec3(.206,.217,.228),clamp(.50+.9*(g2.a-.5)+.8*(g1.a-.5)+.30*(id-.5),0.,1.))*(.66+.42*g3.a+.30*g4.a);a*=1.-.60*smoothstep(.15,.8,A.a+fr*.4);a*=TONE;// (TONE: his sky is bluer: beside his own plates)
        // (Rust: a dark skin of it at its borders, orange where it is thick and wet.)
        float rs=A.r+fr*.42+.16*(g2.a-.5)+(1.-top)*.5,rust=smoothstep(.20,.52,rs);vec3 R=mix(vec3(.050,.023,.012),vec3(.215,.092,.034),clamp(g3.a*.7+g4.a*.7-.15,0.,1.));R=mix(R,vec3(.262,.122,.048)*(.65+.6*g4.a),smoothstep(.55,.95,rs)*.70);col=mix(a,R,rust*.90);
        float worn=smoothstep(.34,.66,A.g+fr*.62)*(1.-.55*rust);col=mix(col,vec3(.345,.352,.350)*(.62+.55*g4.a+.2*g3.a),worn*.85);
        vec3 X1=dFdx(vW),Y1=dFdy(vW);vec2 p1=dFdx(vP.xy),p2=dFdy(vP.xy);float det=p1.x*p2.y-p1.y*p2.x;vec2 sl=(B2.xy-.5)/.8;if(abs(det)>1e-12&&open>.5)nl=normalize(n+((X1*p2.y-Y1*p1.y)*sl.x+(Y1*p1.x-X1*p2.x)*sl.y)/det);
        nl=normalize(nl-(g2.xyz*.05+g3.xyz*(.09+.22*rust)+g4.xyz*(.05+.28*rust)));gloss=.30*(1.-.88*rust)+.26*worn;tint=vec3(.66,.68,.71)*TONE;
        // Earth, and moss on it: thin at its borders.
        float mo=A.b+fr*.55+.12*(g2.a-.5),earth=smoothstep(.26,.40,mo),m=smoothstep(.42,.56,mo);col=mix(col,mix(vec3(.030,.021,.013),vec3(.105,.076,.048),g3.a*.6+g4.a*.5),earth*.85);
        vec3 M=mix(vec3(.018,.030,.008),vec3(.105,.132,.036),clamp(g3.a*.7+g4.a*.8-.25,0.,1.));M=mix(M,vec3(.17,.16,.055),smoothstep(.58,.74,g2.a)*.5);col=mix(col,M,m*.96);gloss*=1.-max(m,earth);nl=normalize(mix(nl,n-(g3.xyz*.30+g4.xyz*.70),m));
        col*=mix(1.,B2.b,top);
      }else if(s==1){   // horn, very old: brown, thick, worn pale at edges and thorns, dull lime in its hollows, a little green
        float k=clamp(g1.a*.5+g2.a*.7+(id-.5)*.35-.05,0.,1.);col=mix(vec3(.050,.030,.022),vec3(.205,.115,.066),k)*(.55+.50*g3.a+.45*g4.a);col=mix(col,vec3(.030,.018,.016),smoothstep(.62,.74,g3.a*.6+g2.a*.4)*.55);
        float pale=smoothstep(.075,.008,e+.05*(g3.a-.5));col=mix(col,vec3(.36,.255,.165)*(.7+.6*g4.a),pale*.72);float lime=smoothstep(.545,.66,g1.a*.25+g2.a*.35+g3.a*.28+g4.a*.12+.04*open);col=mix(col,vec3(.34,.315,.255)*(.7+.6*g4.a),lime*.75);
        float tip=smoothstep(.44,.62,vT.z);col=mix(col,vec3(.016,.013,.014)*(.7+.8*g4.a),tip*.93);gloss=mix(.26,.55,tip)*(1.-lime*(1.-tip))*(.6+.8*g2.a);tint=vec3(.62,.54,.46);nl=normalize(n-(g3.xyz*.26+g4.xyz*.26+g2.xyz*.10));}
      else if(s==2){   // its rivets: old bronze, brown and dull, their heads rubbed
        col=mix(vec3(.040,.027,.017),vec3(.150,.092,.044),clamp(g3.a*1.1-.05,0.,1.))*(.6+.8*g2.a);col=mix(col,vec3(.150,.066,.026),smoothstep(.45,.65,g3.a*.5+g2.a*.5)*.6);float rub=smoothstep(.062,.108,e+.04*(g3.a-.5))*(.35+.65*smoothstep(.3,.6,g1.a));col=mix(col,vec3(.36,.285,.180)*(.7+.5*g4.a),rub*.85);gloss=.22+.45*rub;tint=vec3(1.,.78,.52);nl=normalize(n-g3.xyz*.2-g4.xyz*.12);}
      else if(s==3){   // its eyes: dark, wet, a dull amber far inside
        float f=pow(max(0.,dot(n,to)),2.5);col=mix(vec3(.010,.008,.008),vec3(.10,.045,.012),f*.75);if(vT.z>.5){float iris=smoothstep(.80,.93,dot(n,to));col=mix(vec3(.055,.056,.055),vec3(.155,.160,.150),f*.7+.4*(g2.a-.3))*(1.-.45*iris);gloss=1.;}/* (the old wound: this one is clouded) */gloss=vT.z>.5?.9:1.5;tint=vec3(.8,.85,.95);}
      else if(s==5){col=mix(vec3(.030,.048,.013),vec3(.125,.165,.044),clamp(g3.a*.7+g4.a*.8-.25,0.,1.))*(.8+.5*id);col=mix(col,vec3(.20,.19,.07),smoothstep(.55,.72,g2.a)*.45);nl=normalize(n-(g3.xyz*.35+g4.xyz*.75));soft=.35;}
      else if(s==6){float v=vQ.y,t=vQ.z,rib=vT.z>.5&&vT.z<1.5?1.-.35*smoothstep(.12,.0,abs(vQ.x)):1.;col=mix(vec3(.060,.092,.022),vec3(.20,.225,.070),clamp(t*.7+v*.45,0.,1.))*rib;col=mix(col,vec3(.26,.22,.09),smoothstep(.72,1.,t)*(1.-step(1.5,vT.z)));if(vT.z>1.5)col=mix(vec3(.62,.60,.50),vec3(.72,.55,.16),smoothstep(.45,.0,v));if(vT.z>2.5)col=mix(vec3(.050,.033,.022),vec3(.20,.14,.09),v);soft=.55;}
      else{col=mix(vec3(.060,.044,.030),vec3(.19,.150,.105),clamp(g3.a*.8+G(vec3(P.x*4.,P.y*.7,P.z*4.),.3).a*.5-.2,0.,1.));nl=normalize(n-(g3.xyz*.4+g4.xyz*.4));}
      // Moss: where the wet stays: on what looks up, along the bands, at its shoulders; the middle of its back has less.
      // (Close by, where one hangs: a finer grain, small pits, scale.)
      if((s==0||s==1||s==2||s==5)&&away<4.5){float near=1.-smoothstep(1.2,4.5,away);vec4 g5=G(P.zxy,.019);float grain=g5.a*.65+g4.a*.35,pit=smoothstep(.40,.27,grain);col*=1.+near*((grain-.5)*(s==1?.7:s==5?2.1:1.05)-.42*pit);gloss*=1.-.6*near*pit;nl=normalize(nl-near*(g5.xyz*(s==5?.85:.30)+g4.xyz*.12));}
      if(s==1){float m=smoothstep(.52,.64,g1.a*.40+g2.a*.38+fr*.45+.15*max(0.,n.y)-.10+.10*open);
        vec3 M=mix(vec3(.022,.036,.010),vec3(.112,.140,.038),clamp(g3.a*.7+g4.a*.8-.25,0.,1.));M=mix(M,vec3(.17,.16,.055),smoothstep(.56,.72,g2.a)*.5);col=mix(col,M,m*.95);gloss*=1.-m;nl=normalize(mix(nl,n-(g3.xyz*.30+g4.xyz*.70),m));}
      // The holes of the picks: dark, their edges pale.
      if(s==0||s==5)for(int i=0;i<8;i++){float d=distance(vP.xy,cuts[i].xy)+.012*(g4.a-.5);if(cuts[i].w>.5){col=mix(col,vec3(.40,.38,.33),(1.-smoothstep(.045,.085,d))*.7);col*=1.-.92*(1.-smoothstep(.022,.040,d));}}
      if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);if(s==6&&dot(n,to)<0.)nl=-n;
      float k=sunny(n)*mix(.25,1.,smoothstep(.12,.5,open));vec3 l=light(nl,mix(.08,1.,open),k);if(soft>0.)l=mix(l,(light(nl,open,k)+light(-nl,open,k)*.7)*.7,soft);vec3 c=col*l*1.12,r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.),ry=smoothstep(-.35,.6,r.y),sp=max(0.,dot(r,sun));
      c+=gloss*(mix(vec3(.10,.09,.07),SKYC*1.05,ry)*mix(tint*.20,vec3(.5),fz)*mix(.2,1.,open)*.6+tint*SUNC*k*(.045*pow(sp,5.)+.32*pow(sp,34.)));
      gl_FragColor=vec4(finish(c),1.);}`;
  let made=null;const wear=()=>{if(made)return made;const w=crabForm.wear();return made=[w.a,w.b].map(d=>{const t=new THREE.DataTexture(d,w.N,w.N,THREE.RGBAFormat);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;});};
  const one=()=>({time:{value:0},own:{value:0},tug:{value:new THREE.Vector3()},seen:{value:1},cuts:{value:Array.from({length:8},()=>new THREE.Vector4())},B:{value:new Float32Array(NB*16)},noiseMap:{value:noise()},wearA:{value:wear()[0]},wearB:{value:wear()[1]}});
  // host: {world, cubes}: the great giant's; null: the small leg.
  function material(host){
    const u=one(),common={side:THREE.DoubleSide};let m;
    if(host){const U=host.cubes.U;m=host.world.shader({...common,uniforms:{...u,here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},vertexShader:VERT,fragmentShader:FRAG(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);}
    else m=new THREE.ShaderMaterial({...common,uniforms:{...u,here:{value:new THREE.Matrix4()}},vertexShader:VERT,fragmentShader:FRAG(LEG)});
    return m;
  }
  let shape=null;const geometry=()=>{if(shape)return shape;const b=crabForm.solid(),g=new THREE.BufferGeometry();for(const [k,a,n] of [['position',b.P,3],['normal',b.N,3],['q',b.Q,4],['tell',b.T,4],['bone',b.B,1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(new THREE.BufferAttribute(new (b.B.length>65535?Uint32Array:Uint16Array)(b.I),1));return shape=g;};
  return {noise,material,geometry,NB};
})();

// ---------- one of them ----------
// c: {w: its walker, to, fro, e}. view(camera, dt, on), on(event), gone().
function crabLook(scene,level,c){
  const R=crabRules,S=crabStuff,F=crabForm,{min,max,exp,abs,hypot,sin,floor,round}=Math,{add,sub,dot,unit}=R,V3=THREE.Vector3,M4=THREE.Matrix4,w=c.w,k=w.k,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,SHOW=190,FRO=new M4(),X=new M4(),v0=new V3();
  const mat=S.material(host),mesh=new THREE.Mesh(S.geometry(),mat);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.name='crab';scene.add(mesh);const u=mat.uniforms;u.own.value=((c.e.u||0)*.37+(c.e.v||0)*.71)%7;
  // On the great giant it throws a shadow as his near rock does (look.js: shades).
  let twin=null;if(host&&host.cubes.shades){twin=new THREE.Mesh(S.geometry(),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{B:u.B},vertexShader:`attribute float bone;uniform mat4 B[${S.NB}];void main(){gl_Position=projectionMatrix*modelViewMatrix*(B[int(bone+.5)]*vec4(position,1.));}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}));twin.frustumCulled=false;twin.matrixAutoUpdate=false;host.cubes.shades.add(twin);}
  // ---------- its way on the rock, worn by a hundred years of walking, and its shadow: one sheet ----------
  const K=w.ground,g=K.grid,O=K.on(...K.at(K.long/2)).map(round),segs=Array.from({length:22},()=>new V3()),sheet=(()=>{
    const P=[],Q=[],I=[];for(let j=0;j<g.nv;j++)for(let i=0;i<g.nu;i++){const a=g.a0+i*g.G,v=g.v0+j*g.G,n=K.up(a,v,.3),p=sub(add(K.on(a,v),n,.035),O);let b=1e9,s=0;for(let q=0;q<K.way.length;q++){const d=hypot(a-K.way[q][0],v-K.way[q][1]);if(d<b){b=d;s=q;}}const q=K.way[s],t=K.at(s*.25)[2],da=(a-q[0])*Math.cos(t)-(v-q[1])*Math.sin(t),dv=(a-q[0])*Math.sin(t)+(v-q[1])*Math.cos(t);P.push(...p);Q.push(da/k,(s*.25+dv)/k,Math.max(0,abs(dv)-.3)/k,1);}
    for(let j=0;j<g.nv-1;j++)for(let i=0;i<g.nu-1;i++){const e=j*g.nu+i;I.push(e,e+1,e+g.nu,e+1,e+g.nu+1,e+g.nu);}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('q',new THREE.Float32BufferAttribute(Q,4));o.setIndex(I);
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{noiseMap:{value:S.noise()},day:{value:1},body:{value:new M4()},size:{value:k},rays:{value:host?0:1},sunL:{value:new V3()},J:{value:segs},lift:{value:.4}},
      vertexShader:'attribute vec4 q;varying vec4 vQ;varying vec3 vP;varying float far;void main(){vQ=q;vP=position;vec4 e=modelViewMatrix*vec4(position,1.);far=length(e.xyz);gl_Position=projectionMatrix*e;}',
      fragmentShader:`precision highp sampler3D;uniform sampler3D noiseMap;uniform float day,size,rays,lift;uniform mat4 body;uniform vec3 sunL,J[22];varying vec4 vQ;varying vec3 vP;varying float far;
        float N(vec3 p){return texture(noiseMap,p/8.).a;}float h(float n){return fract(sin(n*78.233)*43758.5453);}
        // The plate from above, round: metres to its rim. How near the way p + d t (t > 0) comes to the stretch a..b.
        float rim(vec2 p){vec2 q=vec2(abs(p.x),p.y+.25);float a=length(q/vec2(2.95,2.95))-1.;return a*2.9;}
        float gap(vec3 p,vec3 d,vec3 a,vec3 b){vec3 u=b-a,w=p-a;float B=dot(d,u),C=dot(u,u),D=dot(d,w),E=dot(u,w),n=C-B*B,t=clamp(n>1e-5?(E-B*D)/n:E/C,0.,1.),s=max(B*t-D,0.);return length(w+d*s-u*t);}
        void main(){float x=vQ.x,s=vQ.y,end=vQ.z,ax=abs(x),n1=N(vP*1.1)*.6+N(vP*3.7)*.4,n2=N(vP*9.);
          // Where its feet have gone: the rock is rubbed smooth and dark in a broad band, scratched pale at both sides, no moss.
          float on=(1.-smoothstep(.3,1.6,end));float band=(1.-smoothstep(2.0,3.4,ax+1.6*(n1-.5)))*on,feet=exp(-(ax-5.55)*(ax-5.55)*1.8)*on;vec3 c=vec3(.10,.085,.065);float a=band*.26+feet*(.18+.25*smoothstep(.45,.6,n1));
          float line=0.;for(int i=0;i<3;i++){float r=floor(s*1.45+float(i)*.37)+float(i)*57.,y=fract(s*1.45+float(i)*.37)-.5,q=h(r+(x>0.?9.:0.)),px=5.55+(q-.5)*1.7,l=.12+.30*h(r+3.),t=(h(r+7.)-.5)*.7;float d=abs(ax-px-y*t)+.02*(n2-.5);line=max(line,(1.-smoothstep(.014,.030+far*.0012,d))*(1.-smoothstep(l*.6,l,abs(y)))*step(.25,q));line=max(line,(1.-smoothstep(.010,.024+far*.0012,abs(d-.07)))*(1.-smoothstep(l*.4,l*.8,abs(y)))*.8*step(.4,q));}
          line*=on*(1.-smoothstep(30.,55.,far));c=mix(c,vec3(.60,.55,.46)*day,line*.85);a=max(a,line*.62);
          // Its shadow: the dark under it, softer the farther out; and, on the small leg, the one the sun throws.
          vec3 p=(body*vec4(vP,1.)).xyz;float r=length(p.xy);float dark=0.;if(r<9.){float d=rim(p.xy);dark=(1.-smoothstep(-1.1,.75+lift,d))*.80;for(int i=0;i<6;i++){vec3 t=J[i*3+2];dark=max(dark,.45*(1.-smoothstep(.05,.42,distance(p.xy,t.xy))));}
            if(rays>.5&&sunL.z>.05){vec3 q=p+sunL*max(0.,(.62-p.z)/sunL.z);float sh=1.-smoothstep(-.16,.16,rim(q.xy));for(int i=0;i<6;i++){vec3 h0=J[i*3],h1=J[i*3+1],h2=J[i*3+2];float g=min(gap(p,sunL,h0,h1)-.24,min(gap(p,sunL,h1,mix(h1,h2,.55))-.17,gap(p,sunL,mix(h1,h2,.55),h2)-.09));sh=max(sh,1.-smoothstep(-.05,.07,g));}for(int i=0;i<2;i++){vec3 h0=J[18+i*2],h1=J[19+i*2];sh=max(sh,1.-smoothstep(-.08,.10,gap(p,sunL,h0,h1)-.34));}dark=max(dark,sh*.52*day);}}
          float A=1.-(1.-a)*(1.-dark);if(A<.01)discard;gl_FragColor=vec4(c*a*(1.-dark),A);}`});
    const q=new THREE.Mesh(o,m);q.frustumCulled=false;q.matrixAutoUpdate=false;q.renderOrder=-1;q.name='crab way';scene.add(q);return q;})();
  const SUN=[.5013,.6016,-.6217];let look=0,lit=1,t=0,moved=0;const B=u.B.value,pull=[0,0,0],was=[0,0,0],inv=new M4(),place=new M4();
  // Does the sun reach it? (On the small leg: along its way from a few places of its back.)
  const sunAt=()=>{let n=0;for(const [x,y] of [[0,0],[1.8,1],[-1.8,1],[0,-2]]){const p=w.out([x,y,R.dome(x,y)+.3]);let q=.3,ok=1;while(q<22){const e=level.rock(p[0]+SUN[0]*q,p[1]+SUN[1]*q,p[2]+SUN[2]*q);if(e<.02){ok=0;break;}q+=max(.15,e*.9);}n+=ok;}return n/4;};
  function view(camera,dt,on){
    t+=dt;FRO.fromArray(c.fro);const b=w.B,o=b.o,at=v0.set(...o).applyMatrix4(FRO),far=at.distanceTo(camera.position),show=on&&far<SHOW,wait=!!(level.body&&level.body.S.wait);mesh.visible=show||wait;sheet.visible=on&&far<SHOW*.6||wait;if(twin)twin.visible=mesh.visible&&far<60;if(!mesh.visible)return;
    F.pose(w,B);for(let i=0;i<S.NB;i++)for(let j=0;j<3;j++)B[i*16+12+j]-=O[j];mesh.matrix.copy(FRO).multiply(X.makeTranslation(...O));sheet.matrix.copy(mesh.matrix);
    u.time.value=t;for(let i=0;i<8;i++){const q=w.c.cuts[i];if(q)u.cuts.value[i].set(q[0],q[1],q[2],1);else u.cuts.value[i].w=0;}
    // What grows on it: bent by its own way and by his (in its metres).
    {const T=level.ride&&level.ride.tug?level.ride.tug():null,f=T||[0,0,0],m=c.to,h=[m[0]*f[0]+m[4]*f[1]+m[8]*f[2],m[1]*f[0]+m[5]*f[1]+m[9]*f[2],m[2]*f[0]+m[6]*f[1]+m[10]*f[2]],l=hypot(...h),q=l>30?30/l:1,e=1-exp(-dt*7);[b.X,b.Y,b.N].forEach((a,i)=>{pull[i]+=(dot(h,a)*q*.055+(i===1?-w.c.v*.35*w.c.dir:0)+w.c.jit*1.2*sin(t*(41+i*7))-pull[i])*e;});u.tug.value.set(...pull);}
    if(!host&&(look-=dt)<=0){look=.25;lit=sunAt();}if(!host)u.seen.value+=(lit-u.seen.value)*min(1,dt*4);
    // Its shadow: its legs in its own metres.
    {const s=sheet.material.uniforms,[X1,Y1,N1]=[b.X,b.Y,b.N],r=sub(o,O);s.body.value.set(X1[0]/k,X1[1]/k,X1[2]/k,-dot(X1,r)/k,Y1[0]/k,Y1[1]/k,Y1[2]/k,-dot(Y1,r)/k,N1[0]/k,N1[1]/k,N1[2]/k,-dot(N1,r)/k,0,0,0,1);s.lift.value=w.c.lift;s.sunL.value.set(dot(SUN,X1),dot(SUN,Y1),dot(SUN,N1));
      w.feet.forEach((f,i)=>{const j=w.joints(f);[j[0],j[1],j[3]].forEach((q,n)=>segs[i*3+n].set(...w.into(q)));});for(const m of [0,1]){const q=(19+m*4)*16;[[q+16,0],[q+32,1]].forEach(([e,n])=>{const a=[B[e+12]+O[0],B[e+13]+O[1],B[e+14]+O[2]],y=n?1.9*k:0,p=add(a,[B[e+4],B[e+5],B[e+6]],y/k);segs[18+m*2+n].set(...w.into(p));});}
      if(host){const night=host.world.night?host.world.night.k:0;s.day.value=1-.7*night;}else s.day.value=u.seen.value;}
    if(twin){twin.matrix.copy(mesh.matrix);const d=hypot(o[0]-was[0],o[1]-was[1],o[2]-was[2]);moved+=dt;if(d>.02&&moved>.05||w.feet.some(f=>f.t<1)&&moved>.05){moved=0;was[0]=o[0];was[1]=o[1];was[2]=o[2];host.cubes.S.stamp=(host.cubes.S.stamp||0)+1;}}
  }
  return {mesh,sheet,view,on(){},gone(){scene.remove(mesh);scene.remove(sheet);sheet.geometry.dispose();sheet.material.dispose();mat.dispose();if(twin){host.cubes.shades.remove(twin);twin.material.dispose();}}};
}
if(typeof module!=='undefined')module.exports={crabForm};
