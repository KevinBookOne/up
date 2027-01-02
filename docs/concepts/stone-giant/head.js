// The stone giant's head, in four versions. A lost people made him: worn stone, a little old metal, glass eyes with a warm light in them. No mouth, no nose.
// const h=giantHead(THREE,{kind:'A',look:{body,joint}}) (giant.js does it: stoneGiant().head): h.set('B') changes him at once (each head is built the first time it is asked for, about a second); h.ask('B') changes him as soon as that head is there: h.work(ms) once a picture builds all of them in pieces, so that nothing stops. h.live(t,camera) once a picture moves his gaze.
// body: his model from giant.js, whose rock shader, finer relief, woods and light the head shares; joint: the head's matrix; pace: how much slower than the small one he lives. h.shade: the head for a shadow map of one's own (scene.js); h.film=true: a life of 6 s that repeats, for clips.
// Lengths as in giant.js, seen from the head's joint: +z is before him, +x his left, y=0 the top of the neck, about 115 the top of the head.
const giantHeads=[
  {id:'A',name:'Dome',line:'A smooth worn dome with one large eye and one small one.'},
  {id:'B',name:'Star disc',line:'A disc of old metal with three lights on their orbits, and lines that carry the light down to his chest.'},
  {id:'C',name:'Beacon',line:'No eyes: one light wanders round a dark band and stops when it has found you.'},
  {id:'D',name:'Open shell',line:'The rock has burst open, its pieces hover, and the old machine inside looks out.'}];

const giantHead=(THREE,{kind='A',look})=>{
  const {sin,cos,abs,max,min,sqrt,PI,floor,exp,round,atan2}=Math,D=PI/180,TAU=2*PI,{body,joint,pace=1}=look,BIG=body.big,FIRE=[1,.36,.055],TREE=15;   // FIRE: the colour of his light; TREE: how high the trees on his head are (the big one has real woods)
  let seed=5;const rnd=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],len=a=>sqrt(dot(a,a)),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^h>>>13,1103515245);return ((h^h>>>16)>>>0)/4294967296;};
  const lump=(x,y,z)=>{const X=floor(x),Y=floor(y),Q=floor(z);let u=x-X,v=y-Y,w=z-Q;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);let a=hash(X,Y,Q),b=hash(X,Y+1,Q),c=hash(X,Y,Q+1),d=hash(X,Y+1,Q+1);a+=(hash(X+1,Y,Q)-a)*u;b+=(hash(X+1,Y+1,Q)-b)*u;c+=(hash(X+1,Y,Q+1)-c)*u;d+=(hash(X+1,Y+1,Q+1)-d)*u;a+=(b-a)*v;c+=(d-c)*v;return a+(c-a)*w;};

  // ---------- shapes as distances: below 0 inside; smax cuts, smin joins, k: how round the edge is ----------
  const smax=(a,b,k)=>{const h=k-abs(a-b);return h>0?max(a,b)+h*h/(4*k):max(a,b);},smin=(a,b,k)=>-smax(-a,-b,k);
  const egg=(x,y,z,a,b,c,n)=>{const X=abs(x)/a,Y=abs(y)/b,Z=abs(z)/c,p=X**n,q=Y**n,r=Z**n,s=p+q+r;if(s<.02)return -.7*min(a,b,c);const g=s**(1/n-1),u=X?p/X/a:0,v=Y?q/Y/b:0,w=Z?r/Z/c:0;return (s*g-1)/(g*sqrt(u*u+v*v+w*w));};
  // A worn boulder: flat faces all round an egg.
  const faces=(n,a,b,c,e,wild,s)=>{seed=s;const turn=rnd(0,6);return Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,q=sqrt(1-y*y),t=turn+i*2.39996,h=[a,b,c],d=unit([q*cos(t)+rnd(-wild,wild),y+rnd(-wild,wild),q*sin(t)+rnd(-wild,wild)].map((v,j)=>v/h[j]**.7));return [...d,d.reduce((s,v,j)=>s+abs(v*h[j])**(e/(e-1)),0)**(1-1/e)*rnd(.94,1.02)];});};
  const hull=(F,x,y,z,k)=>{let d=-1e9;for(const f of F){const e=f[0]*x+f[1]*y+f[2]*z-f[3];d=d<-1e8?e:smax(d,e,k);}return d;};
  // DETAILS: the same as hull, quicker: for a head with more in it. PLATES: where the plates round his great eye begin (degrees; the shader knows them too).
  const quick=F=>{const n=F.length,A=new Float64Array(F.flat());return (x,y,z,k)=>{let d=A[0]*x+A[1]*y+A[2]*z-A[3];for(let i=1,o=4;i<n;i++,o+=4){const e=A[o]*x+A[o+1]*y+A[o+2]*z-A[o+3],h=k-abs(d-e);d=h>0?max(d,e)+h*h/(4*k):max(d,e);}return d;};},PLATES=[62,90,118,146,175,204,238,276,313,338];
  const slope=(f,p,e=.6)=>unit([f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)]);
  // Where a ray first meets a shape.
  const meet=(f,o,to)=>{const d=unit(plus(to,o,-1));let p=o;for(let i=0;i<90;i++){const s=f(...p);if(s<.02)break;p=plus(p,d,s*.75);}return p;};
  const front=(f,x,y)=>meet(f,[x,y,150],[x,y,0]),round1=(f,az,el,c=[0,45,0])=>{const a=az*D,e=el*D;return meet(f,plus(c,[sin(a)*cos(e),sin(e),cos(a)*cos(e)],170),c);};

  // An eye: a round hole r wide with a lens at its bottom, deep under the skin; ring: a rim of metal; lum: how bright.
  const eye=(f,p,o)=>{const n=slope(f,p,3),to=unit(plus(n,[0,0,1],o.ahead??.6));return {ring:3,flare:.5,cone:0,lum:1,...o,to,at:plus(p,to,-o.deep)};};
  const about=(e,x,y,z)=>{const X=x-e.at[0],Y=y-e.at[1],Z=z-e.at[2],a=X*e.to[0]+Y*e.to[1]+Z*e.to[2];return [a,sqrt(max(0,X*X+Y*Y+Z*Z-a*a))];};
  const RISE=.42,BALL=(1+RISE*RISE)/(2*RISE);   // the lens: how high its middle stands, the radius of its ball, both in r
  const drill=(d,E,x,y,z)=>{for(const e of E){const [a,s]=about(e,x,y,z);if(s>e.r*3||a<-e.r*2||a>60)continue;
    if(e.ring)d=smin(d,smax(abs(s-e.r-e.ring/2)-e.ring/2,abs(a-e.deep/2)-e.deep/2-(e.lip??1.2),1),.5);
    d=smax(d,-max(s-e.r-(e.cone?e.cone*max(0,a-1.5):e.flare*max(0,a-e.deep-1.2)),-a),e.ring?.6:2);const b=a+e.r*(BALL-RISE);d=min(d,max(sqrt(b*b+s*s)-e.r*BALL,-a-4,s-e.r-.5));}return d;};

  // ==================== the four heads ====================
  // f: the shape; metal: above 0 where it is metal; rough: how lumpy; seams, lines: thin seams, thin lines of light, each a row of points; band: [height of its middle, half height, radius]; bits: pieces that hover: {f, box, way}.
  const make={
    A(){
      const chips=[[-44,86,34,8],[-62,34,-14,9],[20,44,-60,10],[14,97,30,11],[58,-20,28,12],[-34,-22,52,11],[6,-26,64,8]];
      const base=(x,y,z)=>{let d=smax(egg(x,y-14,z,66,81,62,2.3),-24-y+.05*x,6);const h=.37*y-.93*z-24;d+=1.2*exp(-h*h/4)+.8*ease(-.6,.6,h);
        for(const c of chips)d=smax(d,c[3]-sqrt((x-c[0]*1.1)**2+(y-c[1])**2+(z-c[2]*1.1)**2),1.5);return d;};
      const E=[eye(base,front(base,-13,47),{r:15.5,deep:9,ring:0,cone:.55,lum:1}),eye(base,front(base,30,37),{r:6.6,deep:6,ring:0,cone:.5,lum:.6})],f=(x,y,z)=>drill(base(x,y,z),E,x,y,z),m=E[0],a=unit(cross([0,1,0],m.to)),b=cross(m.to,a);
      const over=Array.from({length:49},(_,i)=>{const e=(-24+i*4.75)*D,q=[0,24*.37,-24*.93];return meet(base,plus(q,[cos(e),sin(e)*.93,sin(e)*.37],150),q);});   // the seam: over his head from side to side, behind the eyes
      const dial=Array.from({length:65},(_,i)=>{const t=i/64*TAU,q=plus(plus(plus(m.at,m.to,60),a,27*cos(t)),b,27*sin(t));return meet(base,q,plus(q,m.to,-60));});
      return {f,eyes:E,rough:.55,seams:[over,dial],cracks:[[[40,80],[16,68],[22,57],[7,49],[9,39],[-3,33]].map(([a,e])=>round1(base,a,e))],lines:[],trees:[[24,-22],[31,-14],[16,-30],[-20,-30]]};
    },
    B(){
      const F=faces(30,64,64,57,2.3,.07,7),neck=faces(16,47,60,46,3,.1,12),M=[1,45],WIDE=42,off=(x,y)=>sqrt((x-M[0])**2+(y-M[1])**2)-WIDE;
      const rock=(x,y,z)=>smin(hull(F,x,y-42,z,4),smax(hull(neck,x,y+16,z+5,3),y-4,3),2),skin=(x,y,z)=>egg(x-1,y-44,z+8,84,92,64,2);
      const plate=(x,y,z)=>smax(max(skin(x,y,z),-z),off(x,y),1.4),base=(x,y,z)=>min(smax(rock(x,y,z),-max(off(x,y),-skin(x,y,z)-6,-z),1.6),plate(x,y,z));
      const orb=(r,a)=>[M[0]+r*cos(a*D),M[1]+r*sin(a*D)],at=(r,a,o)=>eye(base,front(base,...orb(r,a)),{ahead:1.2,...o});
      const E=[at(13,112,{r:11,deep:6,lum:1}),at(25,-22,{r:6,deep:4.5,ring:2,lum:.8}),at(35,208,{r:3.4,deep:3,ring:1.4,lum:.5})],f=(x,y,z)=>drill(base(x,y,z),E,x,y,z);
      const S=l=>l.map(([a,e])=>round1(base,a,e,[1,42,0])),arc=(r,a,b)=>Array.from({length:33},(_,i)=>front(base,...orb(r,a+(b-a)*i/32))),ray=(a,r,s)=>[r,(r+s)/2,s].map(r=>front(base,...orb(r,a))),N=l=>l.map(([a,y])=>meet(rock,[sin(a*D)*120,y,cos(a*D)*120],[0,y,-5]));
      const lines=[arc(13,-62,38),arc(25,0,316),arc(35,216,560),
        S([[6,54],[6,62],[20,72],[40,84],[150,78],[165,56],[165,20]]),S([[-52,2],[-66,2],[-78,-10],[-96,-10],[-110,6],[-126,6]]),N([[0,2],[0,-12],[-12,-24],[-12,-54]]),N([[15,2],[15,-10],[28,-22],[28,-54]])],links=[ray(140,25,35),ray(-60,13,25),ray(80,35,41),ray(-91,25,41),ray(-72,35,41),ray(170,35,41)];
      return {f,eyes:E,rough:.9,metal:(x,y,z)=>min(.3-off(x,y),z-10),seams:[arc(WIDE+.6,0,360)],cracks:[[[62,60],[52,48],[58,34],[50,22],[56,8]].map(([a,e])=>round1(base,a,e)),[[-34,78],[-26,69],[-29,60],[-20,54]].map(([x,y])=>front(base,x,y))],lines,links,trees:[[-26,-14],[-32,-4],[-20,-24],[30,-22]]};
    },
    C(){
      // A stump like a mountain's top, without neck or chin (with a chin the band turns into the slit of a helmet, with a brim into a hat).
      seed=41;const Y=57,H=7,R=54,lie=.035,sides=(n,t0,t1,out)=>Array.from({length:n},(_,i)=>{const a=(i+rnd(-.22,.22))/n*TAU,t=rnd(t0,t1),q=R*out*rnd(.975,1.03);return [sin(a)*cos(t),sin(t),cos(a)*cos(t),q*cos(t)+Y*sin(t)];});
      const low=[...sides(11,.10,.19,1.05),[0,-1,0,40]],cap=[...sides(10,.12,.24,1.03),...sides(6,.70,1.0,1).map(p=>[...p.slice(0,3),p[3]+rnd(12,19)]),[...unit([.13,1,.05]),95],[...unit([-.30,1,-.12]),98]];
      const base=(x,y,z)=>{const h=y-Y-lie*x,w=z*1.05+2,a=smax(hull(low,x,y,w,4),h+H,4),b=smax(hull(cap,x+1,y,w,4),H-h,4),r=sqrt(x*x+w*w),g=max(r-R,abs(h)-H-4),rim=smax(abs(r-R-.9)-1.2,abs(abs(h)-H-.3)-1,.6);return min(min(a,b),min(g,rim));};
      const down=(az,y0,y1)=>[0,1,2,3].map(i=>{const y=y0+(y1-y0)*i/3,a=(az+(i%2)*1.5)*D;return meet(base,[sin(a)*150,y,cos(a)*150],[0,y,0]);}),level=(y,a0,a1)=>Array.from({length:9},(_,i)=>{const a=(a0+(a1-a0)*i/8)*D;return meet(base,[sin(a)*150,y+i%2,cos(a)*150],[0,y,0]);});
      return {f:base,eyes:[],band:[Y,H-1,R,lie],rough:.85,metal:(x,y,z)=>{const h=abs(y-Y-lie*x),w=z*1.05+2;return min(H+1.5-h,R+2.4-sqrt(x*x+w*w));},seams:[down(-38,49,8),down(27,49,14),down(-8,8,-34),down(62,14,-30),down(-85,49,-30),down(120,49,-30),down(178,49,-30)],cross:[level(8,-85,27),level(14,27,120)],
        cracks:[[[-62,48],[-55,38],[-64,29],[-57,18],[-66,6],[-60,-6]].map(([a,y])=>meet(base,[sin(a*D)*150,y,cos(a*D)*150],[0,y,0])),[[30,92],[22,85],[31,78],[25,68]].map(([a,y])=>meet(base,[sin(a*D)*150,y,cos(a*D)*150],[0,y-10,0]))],lines:[],trees:[[-20,-8],[-26,2],[-12,-18],[6,-26],[18,-20],[-30,-14],[10,-12]]};
    },
    D(){
      const C0=34,c=[0,C0,0],shell=quick(faces(30,65,70,62,2.4,.10,44)),last=new Float64Array([NaN,0,0,0]),TENTH=Float64Array.from({length:4098},(_,i)=>(i/512)**.1),tenth=t=>{if(t>7.9)return t**.1;const i=t*512|0;return TENTH[i]+(TENTH[i+1]-TENTH[i])*(t*512-i);},   // (egg with his numbers, quicker: x ** 2.1 as x * x * x ** .1 from a list)
        egg21=(x,y,z)=>{const X=abs(x)/53,Y=abs(y)/61,Z=abs(z)/52,a=X*tenth(X),b=Y*tenth(Y),c=Z*tenth(Z),s=a*X+b*Y+c*Z;if(s<.02)return -.7*52;const g=s**(1/2.1-1),u=a/53,v=b/61,w=c/52;return (s*g-1)/(g*sqrt(u*u+v*v+w*w));},inner=(x,y,z)=>{if(x!==last[0]||y!==last[1]||z!==last[2]){last[3]=egg21(x,y-C0,z);last[0]=x;last[1]=y;last[2]=z;}return last[3];},plain=(x,y,z)=>smax(shell(x,y-C0,z,3),-24-y,3);   // (inner: asked several times for the same spot)
      // DETAILS: his rock as wind and rain left it. Layers that lean as those in its colour do, each broken into blocks, some gone, some proud; about a third stays calm. Low down, over the shoulders, nothing stands out: he turns his head there.
      seed=77;const beds=[],bedOf=new Uint8Array(1000);for(let t=-100,i=0;t<150;i++){const n=rnd()<.3?rnd(3,5):rnd(6,13);beds.push({to:t+n,out:rnd(-1.7,1.8),wide:rnd(8,26),turn:rnd(0,60)});for(let k=max(0,round((t+100)*4));k<min(1000,(t+n+100)*4);k++)bedOf[k]=i;t+=n;}
      const bed=(x,y,z)=>{const m=ease(.40,.58,.72*lump(x/33+9,y/38+2,z/33+5)+.28*lump(x/11,y/11+7,z/11));if(m<.01)return 0;const t=(-.21*x+.90*(y-C0)+.38*z)+6*lump(x/31+3,y/31,z/31)-3,i=bedOf[max(0,min(999,floor((t+100)*4)))],b=beds[i],n=beds[min(beds.length-1,i+1)],k=ease(b.to-1.6,b.to,t),a=(atan2(x,z)*56+b.turn+3*lump(x/9,y/9,z/9))/b.wide,q=floor(a),u=min(a-q,q+1-a)*b.wide;
        return -m*(b.out+(n.out-b.out)*k+2.6*(hash(q,i,3)-.5)-(hash(a-q<.5?q:q+1,i,6)<.45?1.5:.2)*(1-ease(.4,1.6,u))-.9*(1-ease(0,2.4,abs(t-b.to))))*(y<30?ease(14,28,y):1);};
      // Big stones that grow out of him, flat on top so that one can stand there, each in sight of the next one up: [turn round him, height (degrees), half its width, height, thickness, how far sunk in, how it leans]; scars: what broke out: [turn, height, half width, half height, how deep].
      const DIP=unit([-.21,.90,.38]),big=[[119,33,11,13,5,.55,9],[128,15,14,12,6,.6,-4],[113,1,9,10,5,.6,-9],[139,25,7,15,5,.62,8],   // a buttress on his left
        [212,3,15,13,4.5,.5,5],[163,-3,13,5,5,.6,3],[151,-12,10,4.5,4.5,.6,-5],   // the slab that slid down his back, steps beside it
        [-131,14,12,4,5,.6,3],[-112,3,14,4.5,4.6,.62,-3],[-97,-10,10,4,5,.62,2],   // broken steps under the scar on his right
        [161,60,9,6,5,.6,10],[205,57,12,7,5,.6,-12],[-134,57,8,9,5,.65,12],[137,57,7,8,5,.65,-8],[-72,46,6,9,4,.65,-14],[-62,2,7,11,3.6,.7,7]].map(([az,el,w,t,d,sunk,lean],i)=>{const p=round1(plain,az,el,c),n=slope(plain,p,4),side=unit(cross(DIP,n)),up=cross(n,side),l=lean*D,X=plus([side[0]*cos(l),side[1]*cos(l),side[2]*cos(l)],up,sin(l)),Y=cross(n,X),at=plus(p,n,d*(1-2*sunk)),F=[];seed=300+i*7;
          const cut=(v,e)=>{const u=unit(plus(plus([v[0]*n[0],v[0]*n[1],v[0]*n[2]],X,v[1]),Y,v[2]));F.push([...u,e*(abs(v[0])*d+abs(v[1])*w+abs(v[2])*t)/len(v)]);},T=()=>rnd(-.14,.14);
          for(const k of [-1,1]){cut([k,T(),T()],1);cut([T(),k,T()],1);if(k<0)cut([T(),T(),k],1);else F.push([...unit([T()*.5,1,T()*.5]),t*.8]);}for(let q=0;q<5;q++)cut([rnd(.3,1),rnd(-1,1)<0?-1:1,rnd(-1,1)],rnd(.62,.84));return {at,r:Math.hypot(w,t,d)+8,f:quick(F)};}),near=Array(4096).fill(null),spotOf=(x,y,z)=>(floor(x/16)+8)*256+(floor(y/16)+8)*16+floor(z/16)+8;
      for(let i=-6;i<6;i++)for(let j=-3;j<9;j++)for(let k=-6;k<6;k++){const l=big.filter(({at:q,r})=>Math.hypot(max(i*16-q[0],q[0]-i*16-16,0),max(j*16-q[1],q[1]-j*16-16,0),max(k*16-q[2],q[2]-k*16-16,0))<r);if(l.length)near[spotOf(i*16,j*16,k*16)]=l;}
      const scars=[[205,31,20,9,3.4],[-109,33,15,14,4.2]].map(([az,el,w,t,d])=>{const p=round1(plain,az,el,c),n=slope(plain,p,4),side=unit(cross(DIP,n));return {p,n,side,up:cross(n,side),w,t,d};});
      const outer=(x,y,z)=>{let d=plain(x,y,z);if(d>20||d<-13)return d;if(d<5&&d>-6.5)d+=bed(x,y,z);
        if(d<7&&d>-6)for(const r of scars){const {p,n,side,up,w,t,d:deep}=r,X=x-p[0],Y=y-p[1],Z=z-p[2];if(X*X+Y*Y+Z*Z>900)continue;const a=(X*side[0]+Y*side[1]+Z*side[2])/w,b=(X*up[0]+Y*up[1]+Z*up[2])/t;if(abs(a)>1.6||abs(b)>1.6)continue;const e=max(a*.95+.38*b,-a*.9+.22*b,b,-b*.9-.2*a,.70*(a-b))+.45*(lump(x/8,y/8+4,z/8)-.5);d=smax(d,min((1-e)*min(w,t),deep+d-(b<0?3*b*b:0)),1);}   // steep above, running out below
        const l=d>-4?near[spotOf(x,y,z)]:null;if(l)for(const s of l){const X=x-s.at[0],Y=y-s.at[1],Z=z-s.at[2];if(X*X+Y*Y+Z*Z<s.r*s.r)d=smin(d,s.f(X,Y,Z,.9)+1.6*(lump(x/5.3,y/5.3,z/5.3)-.5),1.2);}return d;};
      // The break: straight pieces of edge round the axis o. What broke out hovers over it.
      const o=unit([-.16,.62,.76]),u=unit(cross([0,1,0],o)),v=cross(o,u),edge=[2.1,2.5,1.9,2.4,1.9,1.5,1.75],turn=i=>(i+.3)/7*TAU,EDGE=edge.map((r,i)=>[cos(turn(i)),sin(turn(i)),r,1/sqrt(1+r*r)]);
      const open=(x,y,z)=>{const Y=y-C0,w=x*o[0]+Y*o[1]+z*o[2];if(w<2)return 30;const a=x*u[0]+Y*u[1]+z*u[2],b=x*v[0]+Y*v[1]+z*v[2];let d=-1e9;for(const e of EDGE)d=max(d,(a*e[0]+b*e[1]-e[2]*w)*e[3]);return d;};
      // DETAILS: the shell broke in three layers, the outer ones farther back, each in blocks and splinters.
      const rim=[[0,2.6,5.5,8.5,1.2],[3.4,-.4,5,6.3,2.2],[7.2,-3.6,6,4.6,3.2]],torn=(x,y,z,d,g)=>{let s=1e9;const Y=y-C0,A=atan2(x*v[0]+Y*v[1]+z*v[2],x*u[0]+Y*u[1]+z*u[2])*46+3*lump(x/7+2,y/7,z/7);
        rim.forEach(([t,off,far,wide,teeth],i)=>{const a=A/wide+i*3.7,q=floor(a),f=a-q,k=ease(.80,1,f),h=hash(q,i,8)*(1-k)+hash(q+1,i,8)*k,w=A/5.6+i*.4;s=min(s,smax(d+t,-g+off+far*(h-.5)+teeth*(abs(w-floor(w)-.5)*2-.5)*hash(floor(w),i,5),.7));});return s;};
      // DETAILS: two cracks run on from the rim, wide at first; deep in them the old light is faintly to be seen. Rows of [turn, height].
      const splits=[[[70,31],[81,27],[90,14],[101,17],[110,3],[119,2]],[[92,14],[95,1],[103,-9]],[[166,79],[176,66],[167,54],[179,43],[172,31],[181,22]]].map((l,n)=>{const P=l.map(([a,e])=>[sin(a*D)*cos(e*D),sin(e*D),cos(a*D)*cos(e*D)]);return {w0:n===1?1.2:1.7,P,S:P.slice(1).map((b,i)=>{const d=plus(b,P[i],-1);return [P[i],d,dot(d,d),i/(P.length-1),1/(P.length-1)];}),mid:unit(P.reduce((s,p)=>plus(s,p),[0,0,0])),r:0};});for(const s of splits)s.r=max(...s.P.map(p=>len(plus(p,s.mid,-1))))+.16;
      const split=(x,y,z,deep)=>{const Y=y-C0,r=sqrt(x*x+Y*Y+z*z)||1,p=[x/r,Y/r,z/r];let g=9;for(const s of splits){const m=s.mid,a0=p[0]-m[0],a1=p[1]-m[1],a2=p[2]-m[2];if(a0*a0+a1*a1+a2*a2>s.r*s.r)continue;for(const [a,d,l,t0,t1] of s.S){const q=plus(p,a,-1),t=max(0,min(1,dot(q,d)/l)),e=plus(q,d,-t),h=dot(e,p);g=min(g,max(sqrt(max(0,dot(e,e)-h*h))*r-s.w0*(1-.066*min(10,max(0,-deep)))*(1-.4*(t0+t*t1)),-deep-12*(1-(t0+t*t1)**2)));}}return g+1.7*(lump(x/5.1,y/5.1,z/5.1)-.5);};   // d: how deep under his skin
      // DETAILS: one old hit from the war: it came from before him, tore the shell's edge open and ran out in a hollow, melted smooth, with a low lip. The long crack beside it began there.
      const [HA,HB]=[[37,1],[57,-8]].map(([az,el])=>{const p=round1(plain,az,el,c);return plus(p,slope(plain,p,4),8);}),HD=plus(HB,HA,-1),HL=dot(HD,HD),hit=(x,y,z)=>{const X=x-HA[0],Y=y-HA[1],Z=z-HA[2],t=max(0,min(1,(X*HD[0]+Y*HD[1]+Z*HD[2])/HL)),a=X-HD[0]*t,b=Y-HD[1]*t,c=Z-HD[2]*t,r=sqrt(a*a+b*b+c*c)-10.5-4.5*t;return r>12?r:r-6*(lump(x/13+4,y/17,z/13)-.5);};
      const E=[eye(inner,round1(inner,-10,17,c),{r:15.5,deep:7,lum:1,ahead:.5}),eye(inner,round1(inner,23,32,c),{r:5,deep:3.5,ring:1.7,lum:.7,ahead:.3}),eye(inner,round1(inner,31,15,c),{r:3.4,deep:2.6,ring:1.8,lum:.5,ahead:.3})];
      const m=E[0],a=unit(cross([0,1,0],m.to)),b=cross(m.to,a),CAP=41.5;
      // The shell round the machine; where its face plate will sit the machine is left open (keep).
      const base=(x,y,z)=>{const i=inner(x,y,z);let q=9;if(i>-6){let d=plain(x,y,z);if(d<20){d=outer(x,y,z);const g=open(x,y,z);q=g>14||d>5?d:g<-14?-g:torn(x,y,z,d,g);if(d>-12&&d<4&&q<2){const k=split(x,y,z,d);if(k<4)q=max(q,-k,min(3.2*lump(x/6,y/6+3,z/6)-k,d+1.4));}}else q=d;const w=hit(x,y,z);if(w<9)q=smax(q-.9*max(0,1-abs(w-1.6)/3.4),-w,1.6);q=max(q,-i-6);}
        const [e,s]=about(m,x,y,z);let n=i-1.1*ease(46.4,47.2,s)-.9*ease(51.8,52.4,s);if(e>-20&&s<CAP+6)n=max(n,min(CAP-s,i+3.2+min(7,2*max(0,CAP-6-s))));return min(n,q);};
      const f=base;   // (his eyes are in the face plate)
      // DETAILS: the face plate, a body of its own with finer triangles: rings and grooves round the great eye, ten plates, one of them gone (ribs and a dim light behind it), one bent up.
      const lift=PLATES.map((_,i)=>[.6,-4.6,.7,1,.6,.95,.75,.55,1,.9][i]),cap=(x,y,z)=>{const i=inner(x,y,z);if(i>6||i<-12)return i;const [e,s]=about(m,x,y,z);if(e<-34)return 30;const q=plus([x,y,z],m.at,-1),t=((atan2(dot(q,b),dot(q,a))/D-PLATES[0])%360+360)%360+PLATES[0];let k=0;while(k<9&&t>=PLATES[k+1])k++;
        const t0=PLATES[k],t1=k<9?PLATES[k+1]:PLATES[0]+360,far=min(t-t0,t1-t)*D*s,on=ease(28.2,28.8,s)*(1-ease(40.6,41.2,s)),gap=ease(.35,.75,far);
        let h=-1.2*ease(18.7,19.1,s)*(1-ease(20.2,20.6,s))-.55*ease(23.1,23.4,s)*(1-ease(26,26.3,s));
        if(k===1){const w=(s-29.2)/3.1,r=w-floor(w),torn1=far+(s>36.5&&t>t1-12?-9:0)+1.1*(lump(x/1.7,y/1.7,z/1.7)-.5);h=torn1<.9?h+.8*on*gap:h-ease(28.6,29.2,s)*(1-ease(38.6,39.2,s))*ease(.9,1.4,torn1)*(4.8-2.1*ease(.18,.26,r)*(1-ease(.52,.6,r))-1.2*(1-ease(.5,.9,abs(t-(t0+t1)/2)*D*s)));}
        else h+=on*gap*(lift[k]+(k===0?1.7*((t-t0)/(t1-t0))**2:0));
        for(let j=1;j<3;j++){const r=E[j],w=about(r,x,y,z)[1]-r.r-r.ring;h*=ease(.5,1.5,w);h-=.8*ease(.1,.4,w)*(1-ease(.8,1.2,w));}
        return smax(drill(i-h,E,x,y,z),s-CAP+.2,.4);};
      const ringAt=(r,s,e)=>Array.from({length:49},(_,i)=>{const t=(s+(e-s)*i/48)*D,q=plus(plus(plus(m.at,m.to,60),a,r*cos(t)),b,r*sin(t));return meet(inner,q,plus(q,m.to,-60));}),ray=(t,r,s)=>[r,(r+s)/2,s].map(r=>ringAt(r,t,t)[0]),S=l=>l.map(([a,e])=>round1(inner,a,e,c));
      // [which way from o, from and to (tangent of the angle from o), half width, how far out]
      const bits=[[.0,1.15,1.85,.24,15],[.62,.80,1.45,.24,10],[1.2,.95,1.85,.25,12],[1.85,.85,1.5,.26,10],[2.45,.95,1.8,.24,13],[3.05,.85,1.5,.24,11],[1.55,1.9,2.2,.09,19],[-.5,1.45,1.8,.12,20],[3.6,1.2,1.55,.13,17]].map(([s,k0,k1,wide,far])=>{const mid=(k0+k1)/2,way=unit(plus(plus(o,u,cos(s)*mid),v,sin(s)*mid)),at=plus(c,way,64);
        const cs=cos(s),sn=sin(s),f=(x,y,z)=>{const y0=y-C0,h=x*o[0]+y0*o[1]+z*o[2];if(h<4)return 20;const X=(x*u[0]+y0*u[1]+z*u[2])/h,Y=(x*v[0]+y0*v[1]+z*v[2])/h,al=X*cs+Y*sn,ac=-X*sn+Y*cs,e=max(k0-al+.35*ac,al-k1+.3*ac,(abs(ac+.15*(al-mid))-wide*al)*1.3)*h*.45;if(e>12)return e;const d=outer(x,y,z),w=d<-3.6?-.8:d<-7.4?-2.1:.5;   // DETAILS: broken in the same layers as the shell
          return smax(smax(d,-inner(x,y,z)+1,2),e+w+2.6*(lump(x/5.6,y/5.6,z/5.6)-.5),1);};
        return {f,at,way:plus([0,2,0],way,far)};});
      return {f,eyes:E,rough:.9,metal:(x,y,z)=>1.2-inner(x,y,z)*1.5,seams:[ringAt(42,0,360)],cracks:[[[57,-16],[52,-19],[60,-28],[48,-40]],[[119,2],[128,-6],[131,-17]],[[103,-9],[101,-20]],[[181,22],[176,10],[183,2]]].map(l=>l.map(([a,e])=>round1(base,a,e,c))),links:[ray(90,22,35),ray(215,22,27),ray(20,22,27)],lines:[ringAt(22,-40,215),ringAt(27,-145,20),S([[-10,62],[-10,72],[-40,82],[-150,82]]),S([[-46,34],[-56,44],[-90,56]])],bits,trees:[[22,-42],[32,-36],[8,-48],[-24,-42]],
        // DETAILS: detail: he has them; cap: the face plate; all: both as one, for what lies on them and for the shade; keep: which triangles stay; glow: how much of the light deep in him is on a spot; below 0: how much the war melted it.
        detail:1,cap:{f:cap,lo:plus(m.at,[-43,-43,-34]),size:[86,86,52],keep:(x,y,z)=>inner(x,y,z)>-7&&about(m,x,y,z)[1]<CAP+.3&&about(m,x,y,z)[0]>-34},all:(x,y,z)=>min(f(x,y,z),cap(x,y,z)),keep:(x,y,z)=>{const [e,s]=about(m,x,y,z);return !(e>-20&&s<CAP-4.5&&inner(x,y,z)<-1.2)&&(y>-21||x*x+z*z>1000);},
        glow:(x,y,z)=>{const [e,s]=about(m,x,y,z);if(e>-20&&s<CAP)return inner(x,y,z)<-2.6&&s>28?.8*ease(-2.2,-4.8,inner(x,y,z)):0;const w=hit(x,y,z);if(w<3)return -ease(3,-.2,w);const d=plain(x,y,z);return d<-4?ease(-4,-9.5,d)*(1-ease(-.2,1.2,split(x,y,z,d))):0;},
        level:inner,fall:(x,y,z)=>unit([x/2809,(y-C0)/3721,z/2704]),out:(x,y,z)=>unit([x/42,(y-C0)/49,z/38]),wide:(x,y,z)=>min(inner(x,y,z),max(plain(x,y,z),-open(x,y,z))),open,c,o,u,v,scars,plain,inner};
    }};

  // ---------- from a shape to triangles: a point in every small cube the skin passes through, pulled onto the skin ----------
  const LOW=[-84,-54,-80],SIZE=[168,184,160],B=6;
  const calm=(f,x,y,z,w)=>{let n=0;for(let i=0;i<27;i++)if(i!==13&&f(x+i%3*w/2,y+(i/3|0)%3*w/2,z+(i/9|0)*w/2)<0)n++;return n===0||n===26;};   // (DETAILS: no skin in this cube, though it could be: look at its corners)
  function* skin(f,h,lo,size,steps=0){   // (function*: it stops at every yield and goes on later)
    const [X,Y,Z]=size.map(v=>Math.ceil(v/h/B)*B),W=X+1,V=W*(Y+1),d=new Float32Array(V*(Z+1)).fill(NaN),P=[],G=[],T=[],at=[],cell=new Int32Array(d.length),blocks=[],far=h*B*.87*1.25+1.5+(steps&&3);   // steps (DETAILS): his skin jumps in places: look farther for it, and (1) pull no point there
    for(let c=0;c<Z;c+=B)for(let b=0;b<Y;b+=B,yield)for(let a=0;a<X;a+=B){const m=abs(f(lo[0]+(a+B/2)*h,lo[1]+(b+B/2)*h,lo[2]+(c+B/2)*h));if(m>=far||steps&&m>far-2.5&&calm(f,lo[0]+a*h,lo[1]+b*h,lo[2]+c*h,B*h))continue;blocks.push([a,b,c]);
      for(let k=c;k<=c+B;k++)for(let j=b;j<=b+B;j++)for(let i=a;i<=a+B;i++){const q=k*V+j*W+i;if(d[q]!==d[q])d[q]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);}}
    const C=[0,1,W,W+1,V,V+1,V+W,V+W+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
    for(const [a,b,c] of blocks){yield;for(let k=c;k<c+B;k++)for(let j=b;j<b+B;j++)for(let i=a;i<a+B;i++){const q=k*V+j*W+i;let n=0;for(let t=0;t<8;t++)if(d[q+C[t]]<0)n++;if(n===0||n===8)continue;
      let s=[0,0,0],m=0;for(const [p,r] of E){const x=d[q+C[p]],y=d[q+C[r]];if(x<0===y<0)continue;const t=x/(x-y);for(let g=0;g<3;g++)s[g]+=(p>>g&1)*(1-t)+(r>>g&1)*t;m++;}
      const p=[lo[0]+(i+s[0]/m)*h,lo[1]+(j+s[1]/m)*h,lo[2]+(k+s[2]/m)*h],o=f(...p),g0=[f(p[0]+.4,p[1],p[2])-o,f(p[0],p[1]+.4,p[2])-o,f(p[0],p[1],p[2]+.4)-o],g=unit(g0),to=steps===1&&dot(g0,g0)>.6?()=>0:v=>max(-.5*h,min(.5*h,-v)),w=plus(p,g,to(o));P.push(steps===1&&w[0]===p[0]&&w[1]===p[1]?w:plus(w,g,to(f(...w))));G.push(g);at.push(q);cell[q]=P.length;}}yield;
    const TURNS=[[1,W,V],[W,V,1],[V,1,W]];let n=0;for(const q of at){if(++n%8000===0)yield;for(const [u,v,w] of TURNS){const x=d[q],y=d[q+u];if(x<0===y<0)continue;const a=cell[q]-1,b=cell[q-v]-1,c=cell[q-v-w]-1,e=cell[q-w]-1;if(!(b>=0&&c>=0&&e>=0))continue;x<0?T.push(a,b,c,a,c,e):T.push(a,c,b,a,e,c);}}
    return {P,G,T};
  }
  // How far a point is from a row of points (below 0 on its other side: so the thin line between two corners of a triangle is not lost), and how far along it the nearest place is. g: which way the skin looks.
  const rows=L=>{const all=L.flatMap((l,n)=>{let s=n*37;return l.slice(1).map((b,i)=>{const a=l[i],d=plus(b,a,-1),e=[a,d,max(1e-6,dot(d,d)),s];s+=sqrt(e[2]);return e;});}),R=[];for(let i=0;i<all.length;i+=8){const part=all.slice(i,i+8),c=part[part.length>>1][0];R.push([c,max(...part.map(([a,d])=>max(len(plus(a,c,-1)),len(plus(plus(a,d),c,-1))))),part]);}return R;};   // eight at a time in a ball, to pass by quickly
  const nearest=(R,p,g,m=12)=>{let b=m,w=0,k=1;for(const [c,r,part] of R){const u=p[0]-c[0],v=p[1]-c[1],h=p[2]-c[2],o=b+r;if(u*u+v*v+h*h>o*o)continue;
    for(const [a,d,l,s] of part){const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],t=max(0,min(1,(x*d[0]+y*d[1]+z*d[2])/l)),X=x-d[0]*t,Y=y-d[1]*t,Z=z-d[2]*t,q=X*X+Y*Y+Z*Z;if(q<b*b){b=sqrt(q);w=s+t*sqrt(l);k=(d[1]*g[2]-d[2]*g[1])*X+(d[2]*g[0]-d[0]*g[2])*Y+(d[0]*g[1]-d[1]*g[0])*Z<0?-1:1;}}}return [k*b,w];};
  // Rows of points far apart are laid down onto the skin.
  const lay=(f,L,jag=0)=>L.map(l=>l.flatMap((a,i)=>{if(!i)return [a];const b=l[i-1],d=plus(a,b,-1),n=max(1,round(len(d)/3)),g=slope(f,a),side=cross(g,unit(d));return Array.from({length:n},(_,k)=>{let p=plus(b,d,(k+1)/n);p=plus(p,side,k+1<n?jag*rnd(-1,1):0);for(let t=0;t<4;t++)p=plus(p,slope(f,p),-f(...p)*.8);return p;});}));

  const bone=giantWalk.PARTS.indexOf('head'),home=body.uniforms.home.value[bone],HOME=[home.x,home.y,home.z],made={};
  // ---------- DETAILS: what lies on him and hovers round him loose: rubble, splinters, roots, bushes over the edge; each a small body of its own ----------
  // A worn splinter: a ball of triangles pressed flat by a few planes. A mark (bit.y=99) tells the shader that its place in bit.x, link.x, link.z is where it stands: there the finer relief lifts the whole of it, along more.xyz.
  const BALL20=(()=>{const g=(1+sqrt(5))/2,v=[[-1,g,0],[1,g,0],[-1,-g,0],[1,-g,0],[0,-1,g],[0,1,g],[0,-1,-g],[0,1,-g],[g,0,-1],[g,0,1],[-g,0,-1],[-g,0,1]].map(unit),t=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
    const finer=({v,t})=>{const V=[...v],K={},m=(a,b)=>K[a<b?a+'_'+b:b+'_'+a]??=V.push(unit(plus(V[a],V[b])))-1;return {v:V,t:t.flatMap(([a,b,c])=>{const x=m(a,b),y=m(b,c),z=m(c,a);return [[a,x,z],[x,b,y],[z,y,c],[x,y,z]];})};};const a={v,t},b=finer(a);return [a,b,finer(b)];})();
  function* loose(K,M){
    const {pos,nor,info,tech,bit,link,more,idx,metal,lumpy,sees}=M,{plain,inner,open,c}=K,m=K.eyes[0],put=(p,n,at,o)=>{pos.push(p[0],p[1],p[2]);nor.push(n[0],n[1],n[2]);info.push(bone,o.lit??1,o.tone,o.sky??.8);tech.push(-9,o.lift??0,12,0);bit.push(at[0],99,o.bit||0);link.push(at[1],12,at[2],12);const g=o.up;g?more.push(g[0],g[1],g[2],o.kind||0):more.push(0,0,0,o.kind||0);};
    // at: its middle, on: the spot it stands on; r: its size; flat: how flat it lies along up.
    const pebble=(at,r,o)=>{const n=BALL20[r>4.5?2:r>1.15?1:0],up=o.lie||unit([rnd(-1,1),rnd(-1,1),rnd(-1,1)]),x=unit(cross(up,[rnd(-1,1),rnd(-1,1),rnd(-1,1)])),y=cross(up,x),A=[1.1,rnd(.6,.95),o.flat??rnd(.4,.8)],F=Array.from({length:8},()=>[...unit([rnd(-1,1),rnd(-1,1),rnd(-1,1)]),rnd(.36,.74)]);
      const V=n.v.map(v=>{let k=1;for(const f of F){const d=f[0]*v[0]+f[1]*v[1]+f[2]*v[2];if(d>.05)k=min(k,f[3]/d);}const q=[v[0]*k*A[0]*r,v[1]*k*A[1]*r,v[2]*k*A[2]*r];return [0,1,2].map(i=>at[i]+x[i]*q[0]+y[i]*q[1]+up[i]*q[2]);});
      const t={...o};for(const [i,j,k] of n.t){const e=cross(plus(V[j],V[i],-1),plus(V[k],V[i],-1)),u=unit(e),g=pos.length/3;for(const q of [i,j,k]){const deep=o.on?ease(-.5,1.1,dot(plus(V[q],o.on,-1),o.up)/r):1;t.lit=o.on?.35+.65*deep:o.lit;t.sky=(o.sky??.8)*(.8+.2*u[1]);put(V[q],o.kind===3?unit(plus(plus(V[q],at,-1),[0,.3*r,0])):u,o.on||at,t);}idx.push(g,g+1,g+2);}};
    // Where stones come to rest: flat ground at the foot of something. Each heap has its big ones in the middle.
    const flat=[],foot=[];for(let i=0;i<M.rockEnd;i++){if(i%3000===0)yield;if(nor[i*3+1]<.62||tech[i*4]>-2.5||bit[i*3+1]<1)continue;flat.push(i);const s=info[i*4+3];if(s<.60&&s>.16)foot.push(i);}
    const P=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]],N=i=>[nor[i*3],nor[i*3+1],nor[i*3+2]],rest=(i,r,sunk=.42,o={})=>{const p=P(i),n=N(i);pebble(plus(p,n,r*(.55-sunk)),r,{on:p,up:n,lie:unit(plus(n,[rnd(-1,1),rnd(-1,1),rnd(-1,1)],.5)),flat:rnd(.5,.85),tone:rnd(.15,.95),sky:min(1,info[i*4+3]+.12),lift:ease(0,-3,tech[i*4])*(.35+.65*info[i*4+1])*(.3+.7*ease(0,3,min(bit[i*3+1],tech[i*4+2]))),...o});};
    const heap=(at,n,wide,top)=>{const near=[];for(const i of flat){const X=pos[i*3]-at[0],Y=pos[i*3+1]-at[1],Z=pos[i*3+2]-at[2],d=X*X+Y*Y*2+Z*Z;if(d<wide*wide)near.push([i,sqrt(d)/wide]);}if(!near.length)return;for(let k=0;k<n;k++){const [i,d]=near[floor(rnd(0,near.length))];rest(i,max(.6,top*rnd(.25,1)**2.2*(1.1-.7*d)));}};
    if(foot.length)for(let k=0;k<34;k++){yield;const i=foot[floor(rnd(0,foot.length))];heap(P(i),floor(rnd(5,17)),rnd(4,9),rnd(1.6,3.6));}
    for(const s of K.scars){yield;heap(plus(plus(s.p,s.up,-s.t*1.25),s.n,3),46,17,3.5);}
    // Between shell and machine, where the lower lip of the break holds them.
    for(let k=0,q=0;k<400&&q<26;k++){const i=flat[floor(rnd(0,flat.length))],p=P(i);if(abs(open(...p)-1)>5||p[1]>46||inner(...p)>9)continue;rest(i,rnd(.8,3.2));q++;if(q%8===0)yield;}
    // Small pieces between the big ones that hover: each goes with the nearest of those, a little after it. None before his eyes.
    const eyes=(p,r)=>{const [a,s]=about(m,...p);return a>-5&&s<27+r+a*.35;};
    yield;for(let k=0,q=0;k<1500&&q<120;k++){if(k%25===0)yield;const s=rnd(0,TAU),far=rnd(),t=rnd(.75,2.05),way=unit(plus(plus(K.o,K.u,cos(s)*t),K.v,sin(s)*t)),r=q<5?rnd(3.6,5.4):q<26?1.5+2*rnd()**2:rnd(.55,1.4);let i=0,d=-9;K.bits.forEach((b,j)=>{const e=dot(unit(plus(b.at,c,-1)),way);if(e>d){d=e;i=j;}});if(d<.86)continue;
      const b=K.bits[i],p=plus(c,way,60+far*far*(q<26?12:24)),at=plus(p,b.way);if(eyes(at,r)||sees(...at)<r+4.5||K.bits.some(e=>e.f(...plus(at,e.way,-1))<r+1.8))continue;
      pebble(p,r,{bit:i+1+(rnd()<.5?-1:1)*rnd(.04,.34),tone:rnd(.2,.9),sky:.9});q++;}
    // Roots and creepers over the broken edge and down on the metal: they feel their way along what is under them. Three groups; the great eye stays free.
    const skinAt=(x,y,z)=>{const e=inner(x,y,z);return sees(x,y,z)-(e>1.5?lumpy([x,y,z],metal(x,y,z)):0);},lean=(p,d)=>unit([skinAt(p[0]+.8,p[1],p[2])-d,skinAt(p[0],p[1]+.8,p[2])-d,skinAt(p[0],p[1],p[2]+.8)-d]),rope=(p,long,w,o={})=>{const at=[],n=[];let go=null;for(let l=0;l<long;l+=1.3){const d=skinAt(...p),g=lean(p,d);at.push(p);n.push(g);let to=plus(plus([0,-1,0],o.to||[0,0,0]),[rnd(-1,1),rnd(-1,1),rnd(-1,1)],.42);if(d<1.2)to=plus(to,g,-dot(to,g));to=unit(to);go=go?unit(plus(to,go,1.4)):to;let q=plus(p,go,1.3);{const e=skinAt(...q);q=plus(q,lean(q,e),e<w*.5?w*.5-e:-min(.9,e-w*.5));}if(about(m,...q)[1]<21&&about(m,...q)[0]>-9)break;p=q;}
      if(at.length<3)return [];const R=5;at.forEach((q,i)=>{const d=unit(plus(at[min(at.length-1,i+1)],at[max(0,i-1)],-1)),x=unit(cross(d,n[i])),y=cross(x,d),r=w*(1-.8*i/(at.length-1)),k=pos.length/3,M=metal(...q),lift=.6*ease(0,-3,M);for(let j=0;j<R;j++){const a=j/R*TAU,u=plus([x[0]*cos(a),x[1]*cos(a),x[2]*cos(a)],y,sin(a));put(plus(q,u,r),u,q,{up:n[i],lift,kind:1+(o.tint||0),tone:.5,lit:.75,sky:.75});if(i<at.length-1)idx.push(k+j,k+j+R,k+(j+1)%R,k+(j+1)%R,k+j+R,k+(j+1)%R+R);}});return at.map((q,i)=>[q,n[i]]);};
    for(const [s0,wide,n,long] of [[1.15,.42,11,30],[2.35,.30,8,24],[-.35,.22,6,16]])for(let i=0;i<n;i++){yield;const s=s0+rnd(-wide,wide);let p=null;for(let t=1.2;t<3.2;t+=.04){const w=unit(plus(plus(K.o,K.u,cos(s)*t),K.v,sin(s)*t)),q=plus(c,w,66);if(open(...q)>4){p=meet(skinAt,plus(c,w,95),c);break;}}if(!p)continue;const in1=unit(plus(plus(c,K.o,60),p,-1)),w=rnd(.22,.55),l=rope(p,long*rnd(.45,1.15),w,{to:[in1[0]*.9,in1[1]*.9,in1[2]*.9]});
      for(let b=0;b<2&&l.length>6;b++){const [q]=l[floor(rnd(2,l.length-3))];l.push(...rope(q,long*rnd(.2,.5),w*.55,{to:[in1[0]*.5+rnd(-.7,.7),in1[1]*.5,in1[2]*.5+rnd(-.7,.7)]}).filter(e=>e.length===2));}
      for(const [q,g] of l)if(q.length&&rnd()<.62)pebble(plus(plus(q,g,.2),[rnd(-1,1),rnd(-1,1),rnd(-1,1)],.7),.35+.75*rnd()**2,{on:q,up:g,lift:.6*ease(0,-3,metal(...q)),kind:3,tone:rnd(.2,.9),lie:g,flat:.6,sky:.8});}
  }

  // KEEP: head: known from the last time, or from a worker (THREE: null), which makes these rows and nothing else.
  function* build(id){
    seed=9;const K=make[id](),{pos,nor,info,tech,bit,link,more,idx}=THREE&&BIG&&typeof keptShapes!=='undefined'&&keptShapes.take('head',[id],()=>JSON.stringify(HOME)/* (made from that) */)||(yield* rowsOf(K));if(!THREE)return {pos,nor,info,tech,bit,link,more,idx,from:JSON.stringify(HOME)};
    const g=new THREE.BufferGeometry(),put=function*(n,a,k){yield;g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));};for(const [n,a,k] of [['position',pos,3],['normal',nor,3],['info',info,4],['tech',tech,4],['bit',bit,3],['link',link,4],['more',more,4]])yield* put(n,a,k);yield;g.setIndex(Array.isArray(idx)?idx:new THREE.BufferAttribute(idx,1));yield;
    // The big one: woods as on the rest of him, but not on metal, glass, seams and lines of light.
    let trees=null;if(BIG)trees=(yield* body.wood(pos,nor,info,idx,{bare:a=>bit[a*3+1]>50||tech[a*4]>-3||tech[a*4+2]<2||bit[a*3+1]<1||link[a*4+1]<2,bit:a=>bit[a*3+2],glsl:MOVE,move:'p=hover(p,bit);',worn:'*worn',uniforms,material:trunks})).geometry;
    return {...K,geometry:g,trees};
  }
  function* rowsOf(K){
    const pos=[],nor=[],info=[],tech=[],bit=[],link=[],more=[],idx=[],sees=K.all||K.f,S=rows(lay(K.f,K.seams)),C=rows([...lay(K.f,K.cracks,1.1),...lay(K.f,K.cross||[])]),L=rows(lay(K.level||K.f,K.lines)),J=rows(lay(K.level||K.f,K.links||[])),glass=(x,y,z)=>K.eyes.some(e=>{const [a,s]=about(e,x,y,z);return s<e.r+.3&&a<e.r*.5;});
    const metal=(x,y,z)=>{let m=K.metal?K.metal(x,y,z):-9;for(const e of K.eyes){const [a,s]=about(e,x,y,z);if(a<-e.r||a>e.deep+9)continue;m=max(m,e.ring?e.r+e.ring+.2-s:min(e.r+.2-s,3-a));}return max(-9,min(9,m));};
    // rock is lumpy, as the rocks of his body are: how far out
    const lumpy=(p,m)=>{const k=K.rough*ease(1,-2.5,m);if(k<.01)return 0;const q=plus(p,HOME),a=lump(q[0]/46+5,q[1]/46,q[2]/46)-.5,c=lump(q[0]/17,q[1]/17+5,q[2]/17)-.5,l=(q[1]+14*lump(q[0]/60,q[1]/90,q[2]/60+5))/17,s=l-floor(l),step=(s<.82?s/.82:(1-s)/.18)-.5;return k*(4.2*a+1.7*c+1.1*step);};
    // keep: which triangles stay (DETAILS); m: metal all over.
    const add=function*(f,h,lo,size,n,keep,own){let {P,G,T}=yield* skin(f,h,lo,size,K.detail?own?2:1:0);const b=pos.length/3,Q=[],see=n?f:sees;
      if(keep){const on=[],t=[],p2=[],g2=[],nr=i=>{if(!on[i]){p2.push(P[i]);g2.push(G[i]);on[i]=p2.length;}return on[i]-1;};for(let i=0;i<P.length;i++){if(i%6000===0)yield;on.push(keep(...P[i])?0:-1);}for(let i=0;i<T.length;i+=3){if(i%60000===0)yield;const [a,b,c]=[T[i],T[i+1],T[i+2]];if(on[a]>=0&&on[b]>=0&&on[c]>=0)t.push(nr(a),nr(b),nr(c));}T=t;P=p2;G=g2;yield;}
      for(let i=0;i<P.length;i++){if(i%250===0)yield;Q.push(plus(P[i],K.out&&!own?K.out(...P[i]):G[i],lumpy(P[i],n?-9:own??metal(...P[i]))));}yield;
      const N=Q.map(()=>[0,0,0]);for(let i=0;i<T.length;i+=3){if(i%3000===0)yield;const [a,b,c]=[T[i],T[i+1],T[i+2]],n=cross(plus(Q[b],Q[a],-1),plus(Q[c],Q[a],-1));for(const j of [a,b,c])for(let g=0;g<3;g++)N[j][g]+=n[g];}
      yield;for(let i=0;i<Q.length;i++){if(i%100===0)yield;const p=Q[i],u=unit(N[i]),near=(h,g)=>max(0,1-max(0,(g&&!n?g:see)(p[0]+u[0]*h,p[1]+u[1]*h,p[2]+u[2]*h))/h),deep=1-min(1,.9*near(4)+.5*near(11)),wide=1-min(.85,.55*near(22,K.wide)+.4*near(45,K.wide)),q=P[i],s=n?[9,0]:nearest(S,q,u),c=n?[9,0]:nearest(C,q,u),M=n?-9:own??metal(...q),off=K.level&&M<.3?1.3:0,on=K.level&&M>.3?plus(q,K.fall(...q),-K.level(...q)):q,l=n?[9,0]:nearest(L,on,u),j=n?[9,0]:nearest(J,on,u);   // (DETAILS: lines of light run on over the plates' edges, but not over the rock that lies there)
        for(const e of [l,j])if(off&&abs(e[0])<off)e[0]=off;
        pos.push(p[0],p[1],p[2]);nor.push(u[0],u[1],u[2]);info.push(bone,max(.05,deep),n?.3+.1*n:.55,max(.12,min(1,(.65+.35*max(-.6,u[1]))*wide)));tech.push(M,l[0],abs(l[0]),l[1]);bit.push(s[0],abs(s[0]),n);link.push(j[0],abs(j[0]),c[0],abs(c[0]));more.push(0,0,0,!n&&K.glow?K.glow(...q):0);}
      for(const t of T)idx.push(b+t);};
    yield;yield* add(K.f,K.detail?1.3:1.25,LOW,SIZE,0,K.keep);const rockEnd=pos.length/3;let nth=0;if(K.cap)yield* add(K.cap.f,.92,K.cap.lo,K.cap.size,0,K.cap.keep,9);for(const b of K.bits||[])yield* add(b.f,K.detail?1.7:1.6,plus(b.at,[-42,-42,-42]),[84,84,84],++nth);
    if(K.detail)yield* loose(K,{pos,nor,info,tech,bit,link,more,idx,rockEnd,metal,lumpy,sees});
    // A few small trees on top, like those on his shoulders (giant.js): they show how big he is.
    if(!BIG)for(const [x,z,k=1] of K.trees||[]){const y=meet(K.f,[x,150,z],[x,0,z])[1]-2,h=TREE*k*rnd(.7,1.25),t=2+rnd(0,.9);for(const [y0,y1,r] of [[.05,.66,.25],[.38,1,.16]])for(let j=0;j<5;j++){const o=pos.length/3,a=j/5*TAU,e=(j+1)/5*TAU;pos.push(x+cos(a)*r*h,y+y0*h,z+sin(a)*r*h,x,y+y1*h,z,x+cos(e)*r*h,y+y0*h,z+sin(e)*r*h);nor.push(cos(a),.3,sin(a),0,1,0,cos(e),.3,sin(e));for(let q=0;q<3;q++){info.push(bone,1,t,.85);tech.push(-9,9,9,0);bit.push(9,9,0);link.push(9,9,9,9);more.push(0,0,0,0);}idx.push(o,o+1,o+2);}}
    const f=(a,F=Float64Array)=>BIG?new F(a):a;return {pos:f(pos),nor:f(nor),info:f(info),tech:f(tech),bit:f(bit),link:f(link),more:f(more),idx:f(idx,Uint32Array)};
  }
  if(!THREE){const r=build(kind);let q;do q=r.next();while(!q.done);return q.value;}/* KEEP */

  // ==================== how it looks: the rock of his body (its own shader, giant.js), and on it metal, glass, seams, lines of light ====================
  const V4=THREE.Vector4,V3=THREE.Vector3,list=n=>({value:Array.from({length:n},()=>new V4(0,0,0,0))});
  const uniforms={...body.uniforms,eyeAt:list(3),eyeTo:list(3),bitAt:list(11),band:{value:new V4()},bandLight:{value:new V4()},gaze:{value:new V3(0,40,900)},camAt:{value:new V3()},fire:{value:new V3(...FIRE)},beat:{value:0},detail:{value:0},lay:{value:joint},worn:{value:1}};
  const MOVE=`uniform mat4 lay;uniform vec4 bitAt[11];uniform float beat,worn;
    vec3 hover(vec3 p,float bit){int i=int(bit+.5);if(i==0)return p;vec4 b=bitAt[i];b.w-=(bit-float(i))*2.;return p+b.xyz*(1.+.16*sin(beat*6.2832+b.w))+vec3(0.,1.1*sin(beat*6.2832+b.w*1.7),0.);}   // (the small pieces come a little later than the big one they belong to)\n`,
    // The big one's finer relief, as on the rest of him; none on metal and glass, little along the seams.
    FINE=`attribute vec4 info,tech,link,more;attribute vec3 bit;vec3 rock(vec3 q){${BIG?`if(bit.y>50.)return position+more.xyz*relief(q-position+vec3(bit.x,link.x,link.z),.55,2.).w*worn*tech.y;   // DETAILS: what lies loose rises as a whole with its ground
      `:''}return ${BIG?`position+normal*relief(q,info.z,2.).w*worn*smoothstep(0.,-3.,tech.x)*mix(.35,1.,info.y)*mix(.3,1.,smoothstep(0.,3.,min(bit.y,tech.z)))*(1.+.85*min(0.,more.w))`:'position'};}\n`;
  const GLSL=`uniform mat4 lay;uniform vec4 eyeAt[3],eyeTo[3],band,bandLight;uniform vec3 gaze,camAt,fire;uniform float beat,detail;varying vec4 vT;varying vec3 vO,vB;varying vec4 vJ,vM;
    vec3 shine;float gloss,mirror;vec3 glassN;
    // A thin line that keeps its strength when it gets thinner than a dot of the picture.
    float thin(float s,float a,float w){float d=max(abs(s),a-(detail>.5&&vT.x>8.9?.75:1.1)),f=max(fwidth(s),1e-4);return (1.-smoothstep(w-f*.5,w+f*.7,d))*min(1.,.35+.65*w/f);}
    // Behind the glass: a dark hollow, a ring, a warm heart that turns to where he looks. u: where on it, in radii; g: where the heart is.
    vec3 heart(vec2 u,vec2 g,float lum){vec2 q=u-g;float r=length(q),a=atan(q.y,q.x),fins=.5+.5*sin(a*36.);
      vec3 c=fire*(.30*exp(-r*2.2)+.75*smoothstep(.045,.0,abs(r-.60))+.30*fins*smoothstep(.55,.47,r)*smoothstep(.34,.40,r));c+=mix(vec3(2.3,.40,.03),vec3(3.1,1.15,.20),smoothstep(.33,.04,r))*smoothstep(.37,.27,r);return c*lum;}
    // DETAILS: what is finer than his triangles. The great eye has depth: a notched ring close under the glass, blades behind the light, coils far down. r: the way of your look in the glass; x, y: the eye's own right and up.
    vec3 depths(vec3 lit,vec3 r,vec3 to,vec3 x,vec3 y,vec3 at,float R){float k=min(-.05,dot(r,to));vec2 u[3];for(int i=0;i<3;i++){float d=i==0?.06:i==1?.72:1.25;vec3 h=at-to*R*d,w=vO+r*dot(h-vO,to)/k-h;u[i]=vec2(dot(w,x),dot(w,y))/R;}
      float l=length(u[2]),px=fwidth(l)*3.+.01;lit+=fire*.10*(1.-smoothstep(.08,.08+px,abs(fract(l*6.)-.5)))*exp(-l*1.1)*smoothstep(.15,.4,l);
      l=length(u[1]);float a=atan(u[1].y,u[1].x)+l*1.5,v=fract(a*1.75);lit*=mix(1.,.34+.80*v*v,smoothstep(.62,.68,l));lit+=fire*.10*smoothstep(.05,.0,v)*smoothstep(.62,.68,l);
      l=length(u[0]);a=abs(fract(atan(u[0].y,u[0].x)*9.549)-.5);float ring=smoothstep(.845,.86,l);lit=mix(lit,fire*(.045+.13*smoothstep(.24,.30,a)*smoothstep(.93,.90,l)),ring);lit+=fire*.42*(1.-smoothstep(.0,.014,abs(l-.845)));
      return lit;}
    const float PL[10]=float[10](${PLATES.map(v=>v.toFixed(1)).join()});
    float line(float d,float w,float px){return (1.-smoothstep(w-px*.5,w+px*.7,d))*min(1.,w*1.4/px);}
    // The face plate: marks on the eye's rim, signs between its rings, plates with rivets, scratches, green at their edges, bright where they are worn. r1, r2: fine grain; bare: 0 where moss is.
    void plate(inout vec3 col,inout vec3 nl,float metal,float r1,float r2,float r3,float bare){
      vec3 to=eyeTo[0].xyz,q=vO-eyeAt[0].xyz,X=normalize(cross(vec3(0.,1.,0.),to)),Y=cross(to,X);float a=dot(q,to),s=length(q-a*to),px=max(1e-4,length(fwidth(vO))*.7);if(a<-46.)return;
      vec3 rad=(q-a*to)/max(s,.01),tan1=cross(to,rad);float f=PL[0]+mod(degrees(atan(dot(q,Y),dot(q,X)))-PL[0],360.),e=1e3;int k=0;for(int i=0;i<10;i++){float d=abs(f-PL[i]);e=min(e,min(d,360.-d));if(f>=PL[i])k=i;}e*=s*.01745;
      bool on=s>28.5&&s<41.3;float own=on?fract(sin(float(k)*12.99+1.)*437.58):.5,edge=on?min(e-.5,min(s-28.6,41.-s)):s>41.3?min(abs(s-46.8),abs(s-52.1)):min(min(abs(s-18.8),abs(s-20.5)),min(abs(s-23.2),abs(s-26.2))),m=metal*(.35+.65*bare);
      col*=mix(1.,.74+.56*own,m);col=mix(col,vec3(.046,.105,.088)*(.5+1.1*r2),m*.62*smoothstep(1.3,.0,edge+(r1-.5)*4.4+(r3-.5)*3.4));
      vec4 c1=grain(vec3(vO.x*1.7+vO.y*.6,vO.x*.05-vO.y*.13,vO.z*.25+3.)),c2=grain(vec3(vO.y*2.3-vO.x*1.1,vO.x*.12+vO.y*.06,vO.z*.3+9.));
      // Three gouges from the hit; the plate at PL[3] is younger than the others: the machine still looks after itself.
      float cut=0.;for(int i=0;i<3;i++){float h=float(i);vec2 A=vec2(39.-h*2.6,-24.+h*5.5),B=vec2(25.-h*1.2,-3.+h*7.)-A,w=vec2(dot(q,X),dot(q,Y))-A;float t=clamp(dot(w,B)/dot(B,B),0.,1.);cut=max(cut,line(length(w-B*t),(.30-.07*h)*sin(3.14159*min(1.,t*.92+.06)),px));}
      if(on&&k==3)col=mix(col,vec3(.074,.066,.055)*(.75+.5*r1),.62*metal);
      float worn1=line(abs(edge),.13,px)*smoothstep(.38,.55,r1)+.5*line(abs(c1.a-.5)*1.2,.022,px*.5)*smoothstep(.52,.66,r3)+.4*line(abs(c2.a-.5)*1.2,.022,px*.5)*smoothstep(.55,.40,r3);col=mix(col,vec3(.215,.165,.100),m*.75*min(1.,worn1));
      col=mix(col,vec3(.010,.009,.008),cut*metal*.85);col*=1.-metal*.75*max(line(abs(s-18.75),.16,px),max(line(abs(s-20.7),.12,px),line(on?abs(e):9.,.42,px)));
      nl=normalize(nl+rad*sin(s*7.8)*.10*m*(1.-smoothstep(.08,.35,px)));   // turned on a lathe, once
      if(s<18.6){float t=f/3.,w=abs(fract(t)-.5)*3.*s*.01745;bool far=mod(floor(t),5.)<.5;col*=1.-.75*metal*line(.026*s-w,.09,px)*step(far?16.0:16.9,s)*step(s,18.1);}
      else if(s>23.3&&s<26.1){float g=f/360.*84.,i=floor(g);vec2 u=vec2((fract(g)-.5)*1.85,s-24.7);vec4 h=fract(sin(vec4(i+.3)*vec4(12.99,78.23,37.72,93.99))*4375.85),h2=fract(h*7.);float d=9.;
        if(h.x>.25)d=min(d,max(abs(u.x+.45)-.07,abs(u.y)-.72));if(h.y>.5)d=min(d,max(abs(u.x-.45)-.07,abs(u.y)-.72));if(h.z>.5)d=min(d,max(abs(u.y+.65)-.07,abs(u.x)-.5));if(h.w>.45)d=min(d,max(abs(u.y)-.07,abs(u.x)-.5));if(h2.x>.45)d=min(d,max(abs(u.y-.65)-.07,abs(u.x)-.5));if(h2.y>.62)d=min(d,abs(length(u)-.27)-.07);
        float g1=line(max(d,0.),.03,px)*step(.13,h2.z)*(1.-smoothstep(.35,.9,px))*metal;col*=1.-.8*g1;shine+=fire*g1*(.10+.22*smoothstep(.45,.65,r3));}
      else if(on&&k!=1){float i=s<35.?1.:0.,n=mix(68.,46.,i),r0=mix(39.75,29.9,i),g=f/360.*n;vec2 u=vec2((fract(g)-.5)*6.2832*r0/n,s-r0);float r=length(u),b=(1.-smoothstep(.34,.46,r))*step(1.2,e)*step(.16,fract(sin(floor(g)*7.7+i)*91.7))*(1.-smoothstep(.5,1.2,px));nl=normalize(nl+(tan1*u.x+rad*u.y)*2.6*b*metal);col*=1.-.55*metal*step(1.2,e)*line(abs(r-.52),.10,px);}
      else if(on)col=mix(col,vec3(.055,.034,.022)*(.5+r1),.6*metal*smoothstep(.0,.2,vM.w));}
    void headSkin(inout vec3 col,inout vec3 nl,vec3 n,inout float open){
      shine=vec3(0.);gloss=0.;mirror=0.;glassN=n;vec3 see=normalize(vO-camAt);float glass=0.;
      for(int i=0;i<3;i++){if(eyeAt[i].w<=0.)continue;vec3 to=eyeTo[i].xyz,q=vO-eyeAt[i].xyz;float R=eyeAt[i].w,a=dot(q,to),s=length(q-a*to);
        if(vB.z<.5&&s<R+(detail>.5?-.5:.1)&&(detail<.5||dot(n,to)>.3)&&a<R*.5&&a>-R*.3){glass=1.;vec3 m=eyeAt[i].xyz-to*R*${(BALL-RISE).toFixed(4)};glassN=normalize(vO-m);vec3 r=refract(see,glassN,.72),h=eyeAt[i].xyz-to*R*.45,x=normalize(cross(vec3(0.,1.,0.),to)),y=cross(to,x);
          float t=dot(h-vO,to)/min(-.05,dot(r,to));vec3 w=vO+r*t-h;vec3 g=normalize(gaze-eyeAt[i].xyz);vec2 k=vec2(dot(g,x),dot(g,y))*.45;k*=min(1.,.29/max(.001,length(k)));vec3 lit=heart(vec2(dot(w,x),dot(w,y))/R,k,eyeTo[i].w);if(detail>.5&&i==0)lit=depths(lit,r,to,x,y,eyeAt[0].xyz,R);shine+=lit;shine*=1.-smoothstep(detail>.5&&i==0?.93:.86,detail>.5&&i==0?.97:1.,s/R);}
        else{float l=length(q);if(vB.z<.5&&a>-R*.3&&s<R*1.5)col*=mix(.30,1.,smoothstep(R*1.02,R*1.40,s))*(detail>.5&&a<R*.16?smoothstep(R-.1,R+.5,s):1.);shine+=fire*eyeTo[i].w*.42*exp(-l/R*1.15)*max(0.,.25+.75*dot(nl,-normalize(q-to*R*.5)))*step(-R*.2,a);}}   // its light on the stone round it
      if(band.z>0.&&vB.z<.5){vec3 vO=vec3(vO.xy,vO.z*1.05+2.);float r=length(vO.xz),h=vO.y-band.x-band.w*vO.x;
        if(r<band.z+.6&&abs(h)<band.y+2.){glass=1.;glassN=normalize(vec3(vO.x,0.,vO.z));vec3 v=refract(see,glassN,.72);float in2=band.z-7.,b=dot(vO.xz,v.xz),c=dot(vO.xz,vO.xz)-in2*in2,A=max(.01,dot(v.xz,v.xz)),t=(-b-sqrt(max(0.,b*b-A*c)))/A;vec3 w=vO+v*t;
          float az=atan(w.x,w.z)-bandLight.x;az=az-6.2832*floor(az/6.2832+.5);float d=length(vec2(az*in2*.92,(w.y-band.x-band.w*w.x)))/band.y;
          shine+=bandLight.y*(mix(vec3(2.3,.40,.03),vec3(3.1,1.15,.20),smoothstep(.62,.08,d))*smoothstep(.66,.44,d)+fire*(1.1*smoothstep(.09,.0,abs(d-.92))+.9*exp(-d*1.1)));
          float tick=abs(fract(atan(w.x,w.z)/6.2832*48.)-.5);shine+=fire*(.05+.5*exp(-abs(az)*2.6)*bandLight.y)*smoothstep(.40,.46,tick)*smoothstep(.55,.35,abs(h)/band.y);}
        else{float az=atan(vO.x,vO.z)-bandLight.x;az=az-6.2832*floor(az/6.2832+.5);float l=length(vec2(az*band.z,h));shine+=fire*bandLight.y*.9*exp(-l/band.y*.75)*smoothstep(band.z+16.,band.z,r);}}
      float metal=vB.z<.5?smoothstep(-.35,.35,vT.x):0.;
      ${BIG?`// Finer, and turned, so that no grid shows from near.
      const mat3 T=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);vec4 e0=grain(vP/3.3+1.),e1=grain(T*vP/.47+4.),e2=grain(vP.zxy/.14+7.);vec3 at=T*vP+e0.xyz*.9+e1.xyz*.16,at2=T*at;float fray=(e1.a-.5)*.34+(e2.a-.5)*.22;`:'vec3 at=vP,at2=vP;float fray=0.;'}
      vec4 b=grain(at/22.+2.),c=grain(at2/5.),d=grain(at/1.4),run=grain(vP*vec3(1./9.,1./90.,1./9.)+3.);
      if(vB.z>.5)shine+=fire*(.10+.30*c.a)*smoothstep(.1,1.,dot(nl,normalize(vec3(0.,38.,8.)-vO)));   // the pieces that hover are lit from inside
      if(glass>.5){col=vec3(.006,.005,.005);nl=glassN;gloss=1.;mirror=1.;open=max(open,.5);}
      else{
        // Old metal: dark, dull, green where the rain ran, brighter where it is worn.
        float green=smoothstep(.50,.66,run.a*.6+b.a*.4+fray*.5),bright=smoothstep(.55,.75,c.a*.6+d.a*.4);vec3 m=mix(vec3(.030,.027,.025),vec3(.085,.066,.044),bright);m=mix(m,vec3(.060,.095,.075),green*.6);float dirt=smoothstep(${BIG?'.64,.80':'.60,.74'},b.a*.5+c.a*.5+fray+.22*max(0.,n.y));m=mix(m,vec3(.10,.125,.04)*(detail>.5?.72:1.),dirt*.8);
        col=mix(col,m,metal);nl=normalize(mix(nl,normalize(n-(b.xyz*.10+c.xyz*.07+d.xyz*.03)),metal));gloss=metal*(1.-.7*dirt)*(.55+.45*bright);
        ${BIG?`col*=mix(1.,(.62+.76*e1.a)*(.72+.56*e2.a),metal);nl=normalize(nl-(e0.xyz*.07+e1.xyz*.12+e2.xyz*.14)*metal);`:''}
        if(detail>.5){if(metal>.01)plate(col,nl,metal,${BIG?'e1.a,e2.a,e0.a':'c.a,d.a,c.a'},1.-dirt);   // DETAILS
          if(vB.y>50.){if(vM.w>.5){float t=${BIG?'e1.a*.55+e2.a*.45':'d.a'};vec3 leaf=mix(vec3(.012,.026,.009),vec3(.066,.092,.030),t*t*1.5);col=vM.w>2.?leaf:mix(mix(vec3(.026,.021,.015),vec3(.085,.068,.046),t),leaf,smoothstep(-.1,.6,n.y+(t-.5)*1.2)*.9);nl=normalize(n+vec3(0.,.2,0.)${BIG?'-(e1.xyz*.45+e2.xyz*.5)':''});}}   // roots, bushes
          else if(vM.w<0.){float melt=-vM.w*(1.-smoothstep(.0,.03,col.g-col.r))*(1.-metal);nl=normalize(mix(nl,n,melt*.8));col=mix(col,vec3(.052,.043,.038)*(.55+.9*c.a*b.a+.25*${BIG?'e1.a':'d.a'}),melt*.86);gloss=max(gloss,melt*.30);}   // where the war melted him: dark, smooth, dull as old glass
          else shine+=fire*vM.w*vM.w*(.015+.34*b.a*b.a*b.a+.10*c.a*c.a)*${BIG?'(.35+1.5*e0.a*e1.a+.5*e2.a)':'1.'}*(.8+.2*sin(beat*6.2832));}   // the light deep in the cracks
        float s=max(thin(vB.x,vB.y,.25+.75*c.a),thin(vJ.z,vJ.w,.15+.9*c.a)),soft=1.-smoothstep(.3,3.,min(vB.y,vJ.w));s*=.35+.65*smoothstep(.36,.50,b.a);col*=1.-.55*soft*(1.-metal*.5);gloss*=1.-soft;col=mix(col,vec3(.012,.010,.008),s*.95);open*=1.-.7*s;
        // Lines of light: a dark groove, a glow in it, and now and then a brighter stretch that runs along.
        float near=min(vT.z,vJ.y),g=1.-smoothstep(1.,2.8,near),run2=fract(vT.w/150.-beat),wave=.40+1.5*smoothstep(.0,.16,run2)*smoothstep(.5,.16,run2);if(near<11.){col*=1.-.75*g;shine+=fire*(max(thin(vT.y,vT.z,.42),thin(vJ.x,vJ.y,.42))*2.6+.16*exp(-near*.55))*wave*(.55+.6*b.a);}}
    }
    void headLight(inout vec3 seen,inout vec3 shines,vec3 col,vec3 N,float sky){
      if(gloss>.02){vec3 V=normalize(cameraPosition-vW),R=reflect(-V,N);float f=.05+(detail>.5&&mirror<.5?.30:.95)*pow(1.-max(0.,dot(N,V)),5.),up=smoothstep(-.35,.55,R.y);vec3 env=mix(vec3(.13,.12,.08)*day/* NIGHT */,skyCol*mix(1.5,.75,up),up),hit=sunCol*sunlight(vW,normalize(vN));
        if(mirror>.5)seen=env*f*.45+skyCol*.07*smoothstep(.45,.62,R.y)*smoothstep(.98,.80,R.y)+hit*4.*pow(max(0.,dot(R,sun)),1800.);else seen+=gloss*(env*mix(vec3(.20,.17,.13),vec3(.7),f)*sky+hit*${BIG?'.14':'.22'}*pow(max(0.,dot(R,sun)),12.));}
      if(detail>.5)shines*=1.-smoothstep(-22.,4.,vO.y);shines+=shine;}\n`;
  const own=body.mesh.material,mat=new THREE.ShaderMaterial({uniforms,vertexShader:body.soft+body.relief+MOVE+FINE+`varying vec4 vJ,vM;uniform vec3 home[${giantWalk.PARTS.length}];varying vec3 vW,vN,vL,vP,vO;varying vec4 vI,vT;varying vec3 vB;
    void main(){mat4 M=modelMatrix*lay;vP=position+home[${bone}];vec3 p=hover(rock(vP),bit.z);vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*normal;vL=normal;vO=p;vI=info;vT=tech;vJ=link;vB=bit;vM=more;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:'#define HEAD\nuniform float worn;\n'+own.fragmentShader.replace('void main(){',()=>GLSL+'void main(){')});
  const depth=new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,vertexShader:body.soft+body.relief+MOVE+FINE+`uniform vec3 home[${giantWalk.PARTS.length}];void main(){gl_Position=projectionMatrix*modelViewMatrix*lay*vec4(hover(rock(position+home[${bone}]),bit.z),1.);}`,fragmentShader:'#include <packing>\nvoid main(){gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}'});
  const mesh=new THREE.Mesh(new THREE.BufferGeometry(),mat),shade=new THREE.Mesh(mesh.geometry,depth);mesh.frustumCulled=shade.frustumCulled=false;shade.matrixAutoUpdate=false;mesh.customDepthMaterial=depth;body.group.add(mesh);

  // ---------- the glow in the air before each light: soft round sheets that face you, never smaller than a few dots, so that he still looks at you from far away ----------
  const g=new THREE.InstancedBufferGeometry(),halo={spot:list(3),aims:list(3),least:{value:.009}};g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('id',new THREE.InstancedBufferAttribute(new Float32Array([0,1,2]),1));g.instanceCount=3;
  const glow=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...body.uniforms,lay:{value:joint},fire:uniforms.fire,...halo},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:`attribute float id;uniform mat4 lay;uniform vec4 spot[3],aims[3];uniform float least;varying vec2 vU;varying float vA;varying vec3 vW;
    void main(){int i=int(id+.5);mat4 M=modelMatrix*lay;vec3 p=(M*vec4(spot[i].xyz,1.)).xyz,v=cameraPosition-p,n=normalize(mat3(M)*aims[i].xyz);float k=length(M[0].xyz),far=length(v),size=max(spot[i].w*k,far*least*step(.001,spot[i].w));vU=position.xy;vA=aims[i].w*smoothstep(-.05,.40,dot(n,v/far))*mix(.5,2.1,smoothstep(500.,1500.,far/k));
      vW=p;p+=v/far*spot[i].w*k*.5;vec4 q=viewMatrix*vec4(p,1.);q.xy+=position.xy*size;gl_Position=projectionMatrix*q;}`,
  fragmentShader:'#define HIM\n'+body.glsl+'uniform vec3 fire;varying vec2 vU;varying float vA;varying vec3 vW;void main(){float r=length(vU),a=(.22*exp(-r*r*5.)+.26*exp(-r*r*26.))*smoothstep(1.,.6,r)*vA*pow(1.-haze(vW),.4);if(a<.004)discard;gl_FragColor=vec4(sqrt(fire)*a,a*.55);}'}));glow.frustumCulled=false;glow.renderOrder=21;body.group.add(glow);

  // ==================== his life ====================
  // Where he looks: [at (s), how far to his left, how high (degrees)] or [at, 'you']; he turns there in 'slow' seconds. blinks: when the light goes low for a moment. All repeats after 'long' seconds.
  const LIVE={long:24,slow:1.7,look:[[0,14,-16],[3.6,'you'],[10,-34,-10],[14,'you'],[20,30,-24]],blinks:[2.4,7.0,7.8,17,22.6]},FILM={long:6,slow:1.3,look:[[0,'you'],[3.1,34,-14],[4.7,'you']],blinks:[2.2]};
  const ROUND={long:24,slow:3.2,look:[[0,'you'],[8,95,0],[12,190,0],[15.5,285,0],[19,'you+']],blinks:[5.5]},ROUNDFILM={long:6,slow:1.9,look:[[0,'you'],[2.6,110,0],[4.1,'you+']],blinks:[1.2]};   // C: the light goes round his head
  const trunks=BIG?body.woods([],[],[],[],{glsl:MOVE,move:'p=hover(p,bit);',worn:'*worn',uniforms}).material:null,trees=BIG?new THREE.Mesh(new THREE.BufferGeometry(),trunks):null;if(trees){trees.frustumCulled=false;body.group.add(trees);}
  const inv=new THREE.Matrix4(),w4=new THREE.Matrix4(),cam=uniforms.camAt.value;let now=null;
  // Building in pieces: each head on its way keeps its own chance (seed).
  const jobs={},go=(id,until)=>{const j=jobs[id]=jobs[id]||{run:build(id),seed:9},was=seed;let r;seed=j.seed;do{if(typeof giantLight!=='undefined')giantLight.tick();/* LIGHT */r=j.run.next();}while(!r.done&&performance.now()<until);j.seed=seed;seed=was;if(r.done){made[id]=r.value;delete jobs[id];}},ready=id=>{while(!made[id])go(id,Infinity);return made[id];};let wish=null;
  const head={mesh,shade,glow,kind:null,film:false,
    ask(id){if(made[id])head.set(id);else if(make[id])wish=id;},
    work(ms=5){const id=wish||Object.keys(make).find(k=>!made[k]);if(!id)return false;go(id,performance.now()+(wish?max(ms,14):ms));if(wish&&made[wish])head.set(wish);return true;},
    set(id){if(!make[id])return;now=ready(id);wish=null;head.kind=id;mesh.geometry=shade.geometry=now.geometry;uniforms.worn.value=now.rough;uniforms.detail.value=now.detail||0;if(trees)trees.geometry=now.trees;
      for(let i=0;i<3;i++){const e=now.eyes[i];uniforms.eyeAt.value[i].set(...(e?[...e.at,e.r]:[0,0,0,0]));uniforms.eyeTo.value[i].set(...(e?[...e.to,e.lum]:[0,0,1,0]));halo.spot.value[i].set(...(e?[...plus(e.at,e.to,e.deep),e.r*3.1]:[0,0,0,0]));halo.aims.value[i].set(...(e?[...e.to,e.lum]:[0,0,1,0]));}
      uniforms.bitAt.value.forEach((b,i)=>{const p=now.bits?.[i-1];b.set(...(p?p.way:[0,0,0]),i*2.4);});uniforms.band.value.set(...(now.band||[0,0,0,0]));},
    // (t: his own time, as for pose.)
    live(t,camera){t*=pace;
      w4.multiplyMatrices(body.group.matrixWorld,joint);inv.copy(w4).invert();cam.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv);shade.matrix.copy(body.group.matrixWorld);shade.matrixWorldNeedsUpdate=true;
      const band=now.band,P=band?head.film?ROUNDFILM:ROUND:head.film?FILM:LIVE,u=((t%P.long)+P.long)%P.long,you=[atan2(cam.x,cam.z)/D,Math.asin((cam.y-45)/Math.hypot(cam.x,cam.y-45,cam.z))/D],n=P.look.length;
      // The eyes stay before him when you are behind; the light in the band can follow you all the way.
      const aim=(l,turns=0)=>{const y=typeof l[1]==='string'?band?[you[0]+(l[1]==='you+'?360:0),0]:[max(-62,min(62,you[0])),max(-50,min(40,you[1]))]:[l[1],l[2]];return [y[0]+turns*360,y[1]];};
      let i=n-1;while(i>0&&P.look[i][0]>u)i--;const a=aim(P.look[(i+n-1)%n],i===0&&band?-1:0),b=aim(P.look[i]),k=ease(0,P.slow,u-P.look[i][0]);let yaw=a[0]+(b[0]-a[0])*k,up=a[1]+(b[1]-a[1])*k;
      let lum=.93+.05*sin(TAU*t/3)+.03*sin(TAU*t/2+1);for(const s of P.blinks)lum*=1-.86*ease(0,.22,u-s)*(1-ease(.34,.85,u-s));
      // On watch his eyes go first, the heavy head follows; where he stops they search a little, once in a round they meet yours.
      if(!band&&!head.film){
        const w=giantWalk.watch(t),h=giantWalk.watch(t+.42),far=max(0,1-abs(h[0]-w[0])/6-abs(h[1]-w[1])/6),s=t/giantWalk.LOOP%1,meet=ease(.93,.95,s)*(1-ease(.985,1,s));
        yaw=max(-40,min(40,(h[0]-w[0])*1.6+far*11*sin(TAU*t/2.1)));up=-8-max(-14,min(14,(h[1]-w[1])*1.4))-far*4*sin(TAU*t/3.3);
        yaw+=(max(-62,min(62,you[0]))-yaw)*meet;up+=(max(-50,min(40,you[1]))-up)*meet;
      }
      const Y=yaw*D,U=up*D;uniforms.gaze.value.set(sin(Y)*cos(U)*900,45+sin(U)*900,cos(Y)*cos(U)*900);uniforms.beat.value=t/6%1;
      now.eyes.forEach((e,j)=>{const l=e.lum*lum*(e.lum<.7?.9+.1*sin(TAU*t/1.5+j):1);uniforms.eyeTo.value[j].w=halo.aims.value[j].w=l;});
      if(band){const c=[sin(Y),0,cos(Y)];uniforms.bandLight.value.set(Y,lum,0,0);halo.spot.value[0].set(c[0]*band[2],band[0]+band[3]*c[0]*band[2],c[2]*band[2],band[1]*3.6);halo.aims.value[0].set(...c,lum);}
    }};
  head.set(kind);return head;
};
if(typeof module!=='undefined')module.exports={giantHeads};
