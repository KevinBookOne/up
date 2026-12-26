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
  const lump=(x,y,z)=>{const X=floor(x),Y=floor(y),Q=floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Q),l=(a,b,k)=>a+(b-a)*k,h=(i,j,k)=>hash(X+i,Y+j,Q+k);return l(l(l(h(0,0,0),h(1,0,0),u),l(h(0,1,0),h(1,1,0),u),v),l(l(h(0,0,1),h(1,0,1),u),l(h(0,1,1),h(1,1,1),u),v),w);};

  // ---------- shapes as distances: below 0 inside; smax cuts, smin joins, k: how round the edge is ----------
  const smax=(a,b,k)=>{const h=k-abs(a-b);return h>0?max(a,b)+h*h/(4*k):max(a,b);},smin=(a,b,k)=>-smax(-a,-b,k);
  const egg=(x,y,z,a,b,c,n)=>{const X=abs(x)/a,Y=abs(y)/b,Z=abs(z)/c,p=X**n,q=Y**n,r=Z**n,s=p+q+r;if(s<.02)return -.7*min(a,b,c);const g=s**(1/n-1),u=X?p/X/a:0,v=Y?q/Y/b:0,w=Z?r/Z/c:0;return (s*g-1)/(g*sqrt(u*u+v*v+w*w));};
  // A worn boulder: flat faces all round an egg.
  const faces=(n,a,b,c,e,wild,s)=>{seed=s;const turn=rnd(0,6);return Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,q=sqrt(1-y*y),t=turn+i*2.39996,h=[a,b,c],d=unit([q*cos(t)+rnd(-wild,wild),y+rnd(-wild,wild),q*sin(t)+rnd(-wild,wild)].map((v,j)=>v/h[j]**.7));return [...d,d.reduce((s,v,j)=>s+abs(v*h[j])**(e/(e-1)),0)**(1-1/e)*rnd(.94,1.02)];});};
  const hull=(F,x,y,z,k)=>{let d=-1e9;for(const f of F){const e=f[0]*x+f[1]*y+f[2]*z-f[3];d=d<-1e8?e:smax(d,e,k);}return d;};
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
      const C0=34,c=[0,C0,0],shell=faces(30,65,70,62,2.4,.10,44),inner=(x,y,z)=>egg(x,y-C0,z,53,61,52,2.1),outer=(x,y,z)=>smax(hull(shell,x,y-C0,z,3),-24-y,3);
      // The break: straight pieces of edge round the axis o. What broke out hovers over it.
      const o=unit([-.16,.62,.76]),u=unit(cross([0,1,0],o)),v=cross(o,u),edge=[2.1,2.5,1.9,2.4,1.9,1.5,1.75],turn=i=>(i+.3)/7*TAU;
      const open=(x,y,z,k=1)=>{const p=[x,y-C0,z],w=dot(p,o);if(w<2)return 30;const a=dot(p,u),b=dot(p,v);let d=-1e9;edge.forEach((r,i)=>{r*=k;d=max(d,(a*cos(turn(i))+b*sin(turn(i))-r*w)/sqrt(1+r*r));});return d;};
      const base=(x,y,z)=>min(inner(x,y,z),max(smax(outer(x,y,z),-open(x,y,z)+3*(lump(x/9,y/9,z/9)-.5),1.6),-inner(x,y,z)-6));
      const E=[eye(inner,round1(inner,-10,17,c),{r:15.5,deep:7,lum:1,ahead:.5}),eye(inner,round1(inner,23,32,c),{r:5,deep:3.5,ring:1.7,lum:.7,ahead:.3}),eye(inner,round1(inner,31,15,c),{r:3.4,deep:2.6,ring:1.8,lum:.5,ahead:.3})];
      const f=(x,y,z)=>drill(base(x,y,z),E,x,y,z);
      const m=E[0],a=unit(cross([0,1,0],m.to)),b=cross(m.to,a),ringAt=(r,s,e)=>Array.from({length:49},(_,i)=>{const t=(s+(e-s)*i/48)*D,q=plus(plus(plus(m.at,m.to,60),a,r*cos(t)),b,r*sin(t));return meet(inner,q,plus(q,m.to,-60));}),ray=(t,r,s)=>[r,(r+s)/2,s].map(r=>ringAt(r,t,t)[0]),S=l=>l.map(([a,e])=>round1(inner,a,e,c));
      // [which way from o, from and to (tangent of the angle from o), half width, how far out]
      const bits=[[.0,1.15,1.85,.24,15],[.62,.80,1.45,.24,10],[1.2,.95,1.85,.25,12],[1.85,.85,1.5,.26,10],[2.45,.95,1.8,.24,13],[3.05,.85,1.5,.24,11],[1.55,1.9,2.2,.09,19],[-.5,1.45,1.8,.12,20],[3.6,1.2,1.55,.13,17]].map(([s,k0,k1,wide,far])=>{const mid=(k0+k1)/2,way=unit(plus(plus(o,u,cos(s)*mid),v,sin(s)*mid)),at=plus(c,way,64);
        const f=(x,y,z)=>{const p=[x,y-C0,z],h=dot(p,o);if(h<4)return 20;const X=dot(p,u)/h,Y=dot(p,v)/h,al=X*cos(s)+Y*sin(s),ac=-X*sin(s)+Y*cos(s);return smax(smax(outer(x,y,z),-inner(x,y,z)+1,2),max(k0-al+.35*ac,al-k1+.3*ac,(abs(ac+.15*(al-mid))-wide*al)*1.3)*h*.45,2);};
        return {f,at,way:plus([0,2,0],way,far)};});
      return {f,eyes:E,rough:.9,metal:(x,y,z)=>1.2-inner(x,y,z)*1.5,seams:[ringAt(42,0,360)],cracks:[[[62,-8],[52,-18],[60,-28],[48,-40]].map(([a,e])=>round1(base,a,e,c))],links:[ray(90,22,35),ray(215,22,27),ray(20,22,27)],lines:[ringAt(22,-40,215),ringAt(27,-145,20),S([[-10,62],[-10,72],[-40,82],[-150,82]]),S([[-46,34],[-56,44],[-90,56]])],bits,trees:[[22,-42],[32,-36],[8,-48],[-24,-42]]};
    }};

  // ---------- from a shape to triangles: a point in every small cube the skin passes through, pulled onto the skin ----------
  const LOW=[-84,-54,-80],SIZE=[168,184,160],B=6;
  function* skin(f,h,lo,size){   // (function*: it stops at every yield and goes on later)
    const [X,Y,Z]=size.map(v=>Math.ceil(v/h/B)*B),W=X+1,V=W*(Y+1),d=new Float32Array(V*(Z+1)).fill(NaN),P=[],G=[],T=[],at=[],cell=new Int32Array(d.length),blocks=[],far=h*B*.87*1.25+1.5;
    for(let c=0;c<Z;c+=B)for(let b=0;b<Y;b+=B,yield)for(let a=0;a<X;a+=B)if(abs(f(lo[0]+(a+B/2)*h,lo[1]+(b+B/2)*h,lo[2]+(c+B/2)*h))<far){blocks.push([a,b,c]);
      for(let k=c;k<=c+B;k++)for(let j=b;j<=b+B;j++)for(let i=a;i<=a+B;i++){const q=k*V+j*W+i;if(d[q]!==d[q])d[q]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);}}
    const C=[0,1,W,W+1,V,V+1,V+W,V+W+1],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
    for(const [a,b,c] of blocks){yield;for(let k=c;k<c+B;k++)for(let j=b;j<b+B;j++)for(let i=a;i<a+B;i++){const q=k*V+j*W+i;let n=0;for(let t=0;t<8;t++)if(d[q+C[t]]<0)n++;if(n===0||n===8)continue;
      let s=[0,0,0],m=0;for(const [p,r] of E){const x=d[q+C[p]],y=d[q+C[r]];if(x<0===y<0)continue;const t=x/(x-y);for(let g=0;g<3;g++)s[g]+=(p>>g&1)*(1-t)+(r>>g&1)*t;m++;}
      const p=[lo[0]+(i+s[0]/m)*h,lo[1]+(j+s[1]/m)*h,lo[2]+(k+s[2]/m)*h],o=f(...p),g=unit([f(p[0]+.4,p[1],p[2])-o,f(p[0],p[1]+.4,p[2])-o,f(p[0],p[1],p[2]+.4)-o]),to=v=>max(-.5*h,min(.5*h,-v)),w=plus(p,g,to(o));P.push(plus(w,g,to(f(...w))));G.push(g);at.push(q);cell[q]=P.length;}}yield;
    for(const q of at)for(const [u,v,w] of [[1,W,V],[W,V,1],[V,1,W]]){const x=d[q],y=d[q+u];if(x<0===y<0)continue;const a=cell[q]-1,b=cell[q-v]-1,c=cell[q-v-w]-1,e=cell[q-w]-1;if(!(b>=0&&c>=0&&e>=0))continue;x<0?T.push(a,b,c,a,c,e):T.push(a,c,b,a,e,c);}
    return {P,G,T};
  }
  // How far a point is from a row of points (below 0 on its other side: so the thin line between two corners of a triangle is not lost), and how far along it the nearest place is. g: which way the skin looks.
  const rows=L=>{const all=L.flatMap((l,n)=>{let s=n*37;return l.slice(1).map((b,i)=>{const a=l[i],d=plus(b,a,-1),e=[a,d,max(1e-6,dot(d,d)),s];s+=sqrt(e[2]);return e;});}),R=[];for(let i=0;i<all.length;i+=8){const part=all.slice(i,i+8),c=part[part.length>>1][0];R.push([c,max(...part.map(([a,d])=>max(len(plus(a,c,-1)),len(plus(plus(a,d),c,-1))))),part]);}return R;};   // eight at a time in a ball, to pass by quickly
  const nearest=(R,p,g,m=12)=>{let b=m,w=0,k=1;for(const [c,r,part] of R){const u=p[0]-c[0],v=p[1]-c[1],h=p[2]-c[2],o=b+r;if(u*u+v*v+h*h>o*o)continue;
    for(const [a,d,l,s] of part){const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],t=max(0,min(1,(x*d[0]+y*d[1]+z*d[2])/l)),X=x-d[0]*t,Y=y-d[1]*t,Z=z-d[2]*t,q=X*X+Y*Y+Z*Z;if(q<b*b){b=sqrt(q);w=s+t*sqrt(l);k=(d[1]*g[2]-d[2]*g[1])*X+(d[2]*g[0]-d[0]*g[2])*Y+(d[0]*g[1]-d[1]*g[0])*Z<0?-1:1;}}}return [k*b,w];};
  // Rows of points far apart are laid down onto the skin.
  const lay=(f,L,jag=0)=>L.map(l=>l.flatMap((a,i)=>{if(!i)return [a];const b=l[i-1],d=plus(a,b,-1),n=max(1,round(len(d)/3)),g=slope(f,a),side=cross(g,unit(d));return Array.from({length:n},(_,k)=>{let p=plus(b,d,(k+1)/n);p=plus(p,side,k+1<n?jag*rnd(-1,1):0);for(let t=0;t<4;t++)p=plus(p,slope(f,p),-f(...p)*.8);return p;});}));

  const bone=giantWalk.PARTS.indexOf('head'),home=body.uniforms.home.value[bone],HOME=[home.x,home.y,home.z],made={};
  function* build(id){
    seed=9;const K=make[id](),pos=[],nor=[],info=[],tech=[],bit=[],link=[],idx=[],S=rows(lay(K.f,K.seams)),C=rows([...lay(K.f,K.cracks,1.1),...lay(K.f,K.cross||[])]),L=rows(lay(K.f,K.lines)),J=rows(lay(K.f,K.links||[])),glass=(x,y,z)=>K.eyes.some(e=>{const [a,s]=about(e,x,y,z);return s<e.r+.3&&a<e.r*.5;});
    const metal=(x,y,z)=>{let m=K.metal?K.metal(x,y,z):-9;for(const e of K.eyes){const [a,s]=about(e,x,y,z);if(a<-e.r||a>e.deep+9)continue;m=max(m,e.ring?e.r+e.ring+.2-s:min(e.r+.2-s,3-a));}return max(-9,min(9,m));};
    const add=function*(f,h,lo,size,n){const {P,G,T}=yield* skin(f,h,lo,size),b=pos.length/3,Q=[];for(let i=0;i<P.length;i++){if(i%250===0)yield;Q.push((p=>{const m=n?-9:metal(...p),g=G[i],k=K.rough*ease(1,-2.5,m);if(k<.01)return p;   // rock is lumpy, as the rocks of his body are
          const q=plus(p,HOME),a=lump(q[0]/46+5,q[1]/46,q[2]/46)-.5,c=lump(q[0]/17,q[1]/17+5,q[2]/17)-.5,l=(q[1]+14*lump(q[0]/60,q[1]/90,q[2]/60+5))/17,s=l-floor(l),step=(s<.82?s/.82:(1-s)/.18)-.5;return plus(p,g,k*(4.2*a+1.7*c+1.1*step));})(P[i]));}yield;
      const N=Q.map(()=>[0,0,0]);for(let i=0;i<T.length;i+=3){if(i%3000===0)yield;const [a,b,c]=[T[i],T[i+1],T[i+2]],n=cross(plus(Q[b],Q[a],-1),plus(Q[c],Q[a],-1));for(const j of [a,b,c])for(let g=0;g<3;g++)N[j][g]+=n[g];}
      yield;for(let i=0;i<Q.length;i++){if(i%100===0)yield;const p=Q[i],u=unit(N[i]),near=h=>max(0,1-max(0,f(...plus(p,u,h)))/h),deep=1-min(1,.9*near(4)+.5*near(11)),wide=1-min(.85,.55*near(22)+.4*near(45)),q=P[i],s=n?[9,0]:nearest(S,q,u),c=n?[9,0]:nearest(C,q,u),l=n?[9,0]:nearest(L,q,u),j=n?[9,0]:nearest(J,q,u);
        pos.push(...p);nor.push(...u);info.push(bone,max(.05,deep),n?.3+.1*n:.55,max(.12,min(1,(.65+.35*max(-.6,u[1]))*wide)));tech.push(n?-9:metal(...q),l[0],abs(l[0]),l[1]);bit.push(s[0],abs(s[0]),n);link.push(j[0],abs(j[0]),c[0],abs(c[0]));}
      for(const t of T)idx.push(b+t);};
    yield;yield* add(K.f,1.25,LOW,SIZE,0);let nth=0;for(const b of K.bits||[])yield* add(b.f,1.6,plus(b.at,[-42,-42,-42]),[84,84,84],++nth);
    // A few small trees on top, like those on his shoulders (giant.js): they show how big he is.
    if(!BIG)for(const [x,z,k=1] of K.trees||[]){const y=meet(K.f,[x,150,z],[x,0,z])[1]-2,h=TREE*k*rnd(.7,1.25),t=2+rnd(0,.9);for(const [y0,y1,r] of [[.05,.66,.25],[.38,1,.16]])for(let j=0;j<5;j++){const o=pos.length/3,a=j/5*TAU,e=(j+1)/5*TAU;pos.push(x+cos(a)*r*h,y+y0*h,z+sin(a)*r*h,x,y+y1*h,z,x+cos(e)*r*h,y+y0*h,z+sin(e)*r*h);nor.push(cos(a),.3,sin(a),0,1,0,cos(e),.3,sin(e));for(let q=0;q<3;q++){info.push(bone,1,t,.85);tech.push(-9,9,9,0);bit.push(9,9,0);link.push(9,9,9,9);}idx.push(o,o+1,o+2);}}
    const g=new THREE.BufferGeometry(),put=function*(n,a,k){yield;g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));};for(const [n,a,k] of [['position',pos,3],['normal',nor,3],['info',info,4],['tech',tech,4],['bit',bit,3],['link',link,4]])yield* put(n,a,k);yield;g.setIndex(idx);yield;
    // The big one: woods as on the rest of him, but not on metal, glass, seams and lines of light.
    let trees=null;if(BIG)trees=(yield* body.wood(pos,nor,info,idx,{bare:a=>tech[a*4]>-3||tech[a*4+2]<2||bit[a*3+1]<1||link[a*4+1]<2,bit:a=>bit[a*3+2],glsl:MOVE,move:'p=hover(p,bit);',worn:'*worn',uniforms,material:trunks})).geometry;
    return {...K,geometry:g,trees};
  }

  // ==================== how it looks: the rock of his body (its own shader, giant.js), and on it metal, glass, seams, lines of light ====================
  const V4=THREE.Vector4,V3=THREE.Vector3,list=n=>({value:Array.from({length:n},()=>new V4(0,0,0,0))});
  const uniforms={...body.uniforms,eyeAt:list(3),eyeTo:list(3),bitAt:list(11),band:{value:new V4()},bandLight:{value:new V4()},gaze:{value:new V3(0,40,900)},camAt:{value:new V3()},fire:{value:new V3(...FIRE)},beat:{value:0},lay:{value:joint},worn:{value:1}};
  const MOVE=`uniform mat4 lay;uniform vec4 bitAt[11];uniform float beat,worn;
    vec3 hover(vec3 p,float bit){int i=int(bit+.5);if(i==0)return p;vec4 b=bitAt[i];return p+b.xyz*(1.+.16*sin(beat*6.2832+b.w))+vec3(0.,1.1*sin(beat*6.2832+b.w*1.7),0.);}\n`,
    // The big one's finer relief, as on the rest of him; none on metal and glass, little along the seams.
    FINE=`attribute vec4 info,tech;attribute vec3 bit;vec3 rock(vec3 q){return ${BIG?`position+normal*relief(q,info.z,2.).w*worn*smoothstep(0.,-3.,tech.x)*mix(.35,1.,info.y)*mix(.3,1.,smoothstep(0.,3.,min(bit.y,tech.z)))`:'position'};}\n`;
  const GLSL=`uniform mat4 lay;uniform vec4 eyeAt[3],eyeTo[3],band,bandLight;uniform vec3 gaze,camAt,fire;uniform float beat;varying vec4 vT;varying vec3 vO,vB;varying vec4 vJ;
    vec3 shine;float gloss,mirror;vec3 glassN;
    // A thin line that keeps its strength when it gets thinner than a dot of the picture.
    float thin(float s,float a,float w){float d=max(abs(s),a-1.1),f=max(fwidth(s),1e-4);return (1.-smoothstep(w-f*.5,w+f*.7,d))*min(1.,.35+.65*w/f);}
    // Behind the glass: a dark hollow, a ring, a warm heart that turns to where he looks. u: where on it, in radii; g: where the heart is.
    vec3 heart(vec2 u,vec2 g,float lum){vec2 q=u-g;float r=length(q),a=atan(q.y,q.x),fins=.5+.5*sin(a*36.);
      vec3 c=fire*(.30*exp(-r*2.2)+.75*smoothstep(.045,.0,abs(r-.60))+.30*fins*smoothstep(.55,.47,r)*smoothstep(.34,.40,r));c+=mix(vec3(2.3,.40,.03),vec3(3.1,1.15,.20),smoothstep(.33,.04,r))*smoothstep(.37,.27,r);return c*lum;}
    void headSkin(inout vec3 col,inout vec3 nl,vec3 n,inout float open){
      shine=vec3(0.);gloss=0.;mirror=0.;glassN=n;vec3 see=normalize(vO-camAt);float glass=0.;
      for(int i=0;i<3;i++){if(eyeAt[i].w<=0.)continue;vec3 to=eyeTo[i].xyz,q=vO-eyeAt[i].xyz;float R=eyeAt[i].w,a=dot(q,to),s=length(q-a*to);
        if(vB.z<.5&&s<R+.1&&a<R*.5&&a>-R*.3){glass=1.;vec3 m=eyeAt[i].xyz-to*R*${(BALL-RISE).toFixed(4)};glassN=normalize(vO-m);vec3 r=refract(see,glassN,.72),h=eyeAt[i].xyz-to*R*.45,x=normalize(cross(vec3(0.,1.,0.),to)),y=cross(to,x);
          float t=dot(h-vO,to)/min(-.05,dot(r,to));vec3 w=vO+r*t-h;vec3 g=normalize(gaze-eyeAt[i].xyz);vec2 k=vec2(dot(g,x),dot(g,y))*.45;k*=min(1.,.29/max(.001,length(k)));shine+=heart(vec2(dot(w,x),dot(w,y))/R,k,eyeTo[i].w);shine*=1.-smoothstep(.86,1.,s/R);}
        else{float l=length(q);if(vB.z<.5&&a>-R*.3&&s<R*1.5)col*=mix(.30,1.,smoothstep(R*1.02,R*1.40,s));shine+=fire*eyeTo[i].w*.42*exp(-l/R*1.15)*max(0.,.25+.75*dot(nl,-normalize(q-to*R*.5)))*step(-R*.2,a);}}   // its light on the stone round it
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
        float green=smoothstep(.50,.66,run.a*.6+b.a*.4+fray*.5),bright=smoothstep(.55,.75,c.a*.6+d.a*.4);vec3 m=mix(vec3(.030,.027,.025),vec3(.085,.066,.044),bright);m=mix(m,vec3(.060,.095,.075),green*.6);float dirt=smoothstep(${BIG?'.64,.80':'.60,.74'},b.a*.5+c.a*.5+fray+.22*max(0.,n.y));m=mix(m,vec3(.10,.125,.04),dirt*.8);
        col=mix(col,m,metal);nl=normalize(mix(nl,normalize(n-(b.xyz*.10+c.xyz*.07+d.xyz*.03)),metal));gloss=metal*(1.-.7*dirt)*(.55+.45*bright);
        ${BIG?`col*=mix(1.,(.62+.76*e1.a)*(.72+.56*e2.a),metal);nl=normalize(nl-(e0.xyz*.07+e1.xyz*.12+e2.xyz*.14)*metal);`:''}
        float s=max(thin(vB.x,vB.y,.25+.75*c.a),thin(vJ.z,vJ.w,.15+.9*c.a)),soft=1.-smoothstep(.3,3.,min(vB.y,vJ.w));s*=.35+.65*smoothstep(.36,.50,b.a);col*=1.-.55*soft*(1.-metal*.5);gloss*=1.-soft;col=mix(col,vec3(.012,.010,.008),s*.95);open*=1.-.7*s;
        // Lines of light: a dark groove, a glow in it, and now and then a brighter stretch that runs along.
        float near=min(vT.z,vJ.y),g=1.-smoothstep(1.,2.8,near),run2=fract(vT.w/150.-beat),wave=.40+1.5*smoothstep(.0,.16,run2)*smoothstep(.5,.16,run2);if(near<11.){col*=1.-.75*g;shine+=fire*(max(thin(vT.y,vT.z,.42),thin(vJ.x,vJ.y,.42))*2.6+.16*exp(-near*.55))*wave*(.55+.6*b.a);}}
    }
    void headLight(inout vec3 seen,inout vec3 shines,vec3 col,vec3 N,float sky){
      if(gloss>.02){vec3 V=normalize(cameraPosition-vW),R=reflect(-V,N);float f=.05+.95*pow(1.-max(0.,dot(N,V)),5.),up=smoothstep(-.35,.55,R.y);vec3 env=mix(vec3(.13,.12,.08),skyCol*mix(1.5,.75,up),up),hit=sunCol*sunlight(vW,normalize(vN));
        if(mirror>.5)seen=env*f*.45+skyCol*.07*smoothstep(.45,.62,R.y)*smoothstep(.98,.80,R.y)+hit*4.*pow(max(0.,dot(R,sun)),1800.);else seen+=gloss*(env*mix(vec3(.20,.17,.13),vec3(.7),f)*sky+hit*${BIG?'.14':'.22'}*pow(max(0.,dot(R,sun)),12.));}
      shines+=shine;}\n`;
  const own=body.mesh.material,mat=new THREE.ShaderMaterial({uniforms,vertexShader:body.soft+body.relief+MOVE+FINE+`attribute vec4 link;varying vec4 vJ;uniform vec3 home[${giantWalk.PARTS.length}];varying vec3 vW,vN,vL,vP,vO;varying vec4 vI,vT;varying vec3 vB;
    void main(){mat4 M=modelMatrix*lay;vP=position+home[${bone}];vec3 p=hover(rock(vP),bit.z);vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*normal;vL=normal;vO=p;vI=info;vT=tech;vJ=link;vB=bit;gl_Position=projectionMatrix*viewMatrix*w;}`,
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
  const jobs={},go=(id,until)=>{const j=jobs[id]=jobs[id]||{run:build(id),seed:9},was=seed;let r;seed=j.seed;do r=j.run.next();while(!r.done&&performance.now()<until);j.seed=seed;seed=was;if(r.done){made[id]=r.value;delete jobs[id];}},ready=id=>{while(!made[id])go(id,Infinity);return made[id];};let wish=null;
  const head={mesh,shade,glow,kind:null,film:false,
    ask(id){if(made[id])head.set(id);else if(make[id])wish=id;},
    work(ms=5){const id=wish||Object.keys(make).find(k=>!made[k]);if(!id)return false;go(id,performance.now()+(wish?max(ms,14):ms));if(wish&&made[wish])head.set(wish);return true;},
    set(id){if(!make[id])return;now=ready(id);wish=null;head.kind=id;mesh.geometry=shade.geometry=now.geometry;uniforms.worn.value=now.rough;if(trees)trees.geometry=now.trees;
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
