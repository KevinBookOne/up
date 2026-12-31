'use strict';
// THE MOTH'S BODY (foe-moth.js), pure (Node-tested): as wide as a door is high, old and dusty; a soldier's helmet, rusted and split, has become the shell of its head.
// Its own frame: x to its right, y to its head, z out of its back; metres; the middle is its breast. mothForm.body(): fur, helmet, eyes, feelers, legs, on BONES bones; .wings(): four wings, flat, each in its own plane (the graphics card bends them: foe-moth-look.js); .paint(): what is drawn on them, worked out once.
const mothForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,pow,floor,exp,atan2}=Math,TAU=2*PI;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],clamp=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);};
  const hash=(x,y=0,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // BONES: 0 breast, 1 head, 2..6 its hind body, 7 8 the left feeler, 9 10 the right one, 11.. six legs of three (front, middle, hind; left before right).
  // STUFF: what a place is made of: fur, old iron, eye, horn, the comb of a feeler, the dark inside of the helmet, a lock of long hair.
  const HEAD=1,HIND=2,FEEL=7,LEG=11,BONES=29,STUFF={FUR:0,IRON:1,EYE:2,HORN:3,COMB:4,DARK:5,LOCK:6};
  // NECK, WAIST: where head and hind body turn; RING: how long each piece of the hind body is; HIPS: of the right side; L: thigh, shin, foot; ROOT: where a wing hangs (fore, hind).
  const NECK=[0,.175,.012],WAIST=[0,-.115,-.005],RING=.118,HIPS=[[.072,.125,-.085],[.084,.025,-.098],[.070,-.075,-.092]],L=[.205,.225,.175],ROOT=[[.105,.075,.055],[.100,-.035,.040]];
  // P: places, N: ways out, B: [bone, other bone, how much of the other], Q: [its own surface, across and along (m), how open to the sky, stuff], H: [which way its hair lies, how long it is].
  class Bag{constructor(){this.P=[];this.N=[];this.B=[];this.Q=[];this.H=[];this.I=[];this.bone=[0,0,0];}
    v(p,n,q,h=[0,-1,0,0]){this.P.push(...p);this.N.push(...n);this.B.push(...this.bone);this.Q.push(...q);this.H.push(...h);return this.P.length/3-1;}
    f(a,b,c){this.I.push(a,b,c);}}
  // A skin round a line of places: at(k) -> {p, x, y: its two half axes, unit}; r(k, a) -> [across, thick]; hair(k, a, p, n) -> [way.., length].
  function hull(b,rows,n,{stuff=0,open=1,hair=null,bone=null,flip=1}={}){
    const m=n+1,G=rows.map(q=>Array.from({length:m},(_,i)=>{const a=i/n*TAU,[rx,rz]=typeof q.r==='function'?q.r(a):q.r;return add(add(q.p,q.x,cos(a)*rx),q.y,sin(a)*rz);})),o=b.P.length/3;let far=0;
    rows.forEach((q,j)=>{if(j)far+=len(sub(q.p,rows[j-1].p));if(bone)b.bone=bone(j/(rows.length-1));for(let i=0;i<m;i++){const P=(jj,ii)=>G[max(0,min(rows.length-1,jj))][((ii%n)+n)%n],u=sub(P(j,i+1),P(j,i-1)),v=sub(P(j+1,i),P(j-1,i));let N=cross(u,v);if(len(N)<1e-9)N=j?sub(q.p,rows[j-1].p):sub(q.p,rows[1].p);N=unit(mul(N,flip));if(dot(N,sub(G[j][i],q.p))<0&&len(sub(G[j][i],q.p))>1e-4)N=mul(N,-1);
      const a=i/n*TAU;b.v(G[j][i],N,[a/TAU*(q.r[0]||.1)*6,far,typeof open==='function'?open(j/(rows.length-1),a,N):open,stuff],hair?hair(j/(rows.length-1),a,G[j][i],N):undefined);}});
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const a=o+j*m+i,c=a+1,d=a+m,e=d+1,pa=b.P.slice(a*3,a*3+3),pc=b.P.slice(c*3,c*3+3),pd=b.P.slice(d*3,d*3+3),pe=b.P.slice(e*3,e*3+3),na=b.N.slice(e*3,e*3+3);let g=cross(sub(pc,pa),sub(pe,pa));if(len(g)<1e-10)g=cross(sub(pe,pa),sub(pd,pa));if(dot(g,add(na,b.N.slice(a*3,a*3+3)))>0){b.f(a,c,e);b.f(a,e,d);}else{b.f(a,e,c);b.f(a,d,e);}}
    return o;
  }
  const line=(...l)=>t=>{if(t<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(t<=l[i][0]){const [a,p]=l[i-1],[b,q]=l[i],k=(t-a)/(b-a),s=i=>i<=0||i>=l.length-1?0:(l[i+1][1]-l[i-1][1])/(l[i+1][0]-l[i-1][0]),h=b-a,k2=k*k,k3=k2*k;return (2*k3-3*k2+1)*p+(k3-2*k2+k)*h*s(i-1)+(-2*k3+3*k2)*q+(k3-k2)*h*s(i);}return l[l.length-1][1];};
  function tube(b,l,r,n,o={}){let x=null;const rows=l.map((p,i)=>{const d=unit(sub(l[min(l.length-1,i+1)],l[max(0,i-1)]));x=x?unit(add(x,d,-dot(x,d))):unit(cross(d,o.up||(abs(d[2])>.9?[0,1,0]:[0,0,1])));const q=r(i/(l.length-1));return {p,x,y:cross(x,d),r:[q,q*(o.flat||1)]};});return hull(b,rows,n,{stuff:3,...o});}
  const bow=(a,b,c,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return add(add(mul(a,(1-t)*(1-t)),b,2*t*(1-t)),c,t*t);});
  function ball(b,c,r,z,{stuff=2,n=16,m=10,from=0,open=.9,sq=[1,1,1]}={}){const x=unit(cross(abs(z[1])>.9?[1,0,0]:[0,1,0],z)),y=cross(z,x),o=b.P.length/3;for(let j=0;j<=m;j++){const w=from+(PI-from)*j/m;for(let i=0;i<=n;i++){const a=i/n*TAU,d=add(add(mul(x,sin(w)*cos(a)*sq[0]),y,sin(w)*sin(a)*sq[1]),z,cos(w)*sq[2]);b.v(add(c,d,r),unit(d),[a/TAU,w/PI,open,stuff]);}}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i,d=a+n+1;b.f(a,d,a+1);b.f(a+1,d,d+1);}}

  // ---------- the helmet: a plain soldier's, four plates in bands with rivets, a bar before the nose ----------
  // round(a, h): a: round it, 0: before (its face), h: 0 its rim .. 1 its top -> the place, on the outer side, in the head's own frame. It is dented on the left, and pressed a little out of round.
  const HELM={W:.150,D:.172,H:.205,T:.0065},BROW=.17,rim=a=>-.018-.030*ease(.9,2.6,abs(a))+.026*pow(max(0,cos((abs(a)-.62)*2.1)),2)*(abs(a)<1.4?1:0);
  const turnTo=a=>a-TAU*Math.round(a/TAU),dent=(a,h)=>{const u=turnTo(a+1.25),v=h-.52;return .036*exp(-(u*u*3.2+v*v*16))+.010*exp(-(pow(turnTo(a-2.2),2)*6+pow(h-.34,2)*30));};
  function round(a,h,out=0){const k=pow(max(0,1-pow(h,2.15)),.60),z0=rim(a),r=k*(1+.018*sin(a*2+.7)),band=out-dent(a,h);return [sin(a)*(HELM.W*r+band),.030+cos(a)*(HELM.D*r+band)-.016*h,z0+(HELM.H-z0)*pow(h,1.02)+out*h-dent(a,h)*.3];}
  // How far its bands stand out: round the rim, over the top from before to behind and from side to side.
  const bands=(a,h)=>{const k=pow(max(0,1-pow(h,2.15)),.60),w=HELM.D*k,c=min(abs(sin(a))*w,abs(cos(a))*w*.9);return max(1-ease(BROW-.02,BROW+.012,h),1-ease(.017,.0205,c));};
  function helmet(b){
    const NA=88,NH=26,o=b.P.length/3,hs=Array.from({length:NH+1},(_,j)=>{const t=j/NH;return t<.3?t*.72:.216+(t-.3)/.7*.784;}),at=(a,h,out)=>round(a,min(.9995,h),.0052*bands(a,h)+out);
    for(const side of [0,1])for(const h of hs)for(let i=0;i<=NA;i++){const a=i/NA*TAU-PI,e=.012,p=at(a,h,side?-HELM.T:0),q=min(.985,max(.006,h));let n=unit(cross(sub(at(a+e,q,0),at(a-e,q,0)),sub(at(a,q+e*.4,0),at(a,q-e*.4,0))));if(dot(n,sub(p,[0,.03,.04]))<0)n=mul(n,-1);b.v(p,side?mul(n,-1):n,[a,h,side?.35:1,side?5:1],[bands(a,h),0,0,0]);}
    const m=NA+1,K=hs.length;for(const side of [0,1])for(let j=0;j<K-1;j++)for(let i=0;i<NA;i++){const a=o+side*K*m+j*m+i,c=a+1,d=a+m,e=d+1;if(side){b.f(a,c,e);b.f(a,e,d);}else{b.f(a,e,c);b.f(a,d,e);}}
    // (Its rim: as thick as it is.)
    for(let i=0;i<NA;i++){const q=[i,i+1].map(i=>{const a=i/NA*TAU-PI;return [0,-HELM.T].map(t=>b.v(at(a,0,t),[0,0,-1],[a,-.01,.8,1],[1,0,0,0]));});b.f(q[0][0],q[0][1],q[1][0]);b.f(q[1][0],q[0][1],q[1][1]);}
    // Rivets, some are gone.
    const rivet=(a,h)=>{if(hash(a*40,h*40,3)<.13)return;const p=at(a,h,.0005),n=unit(sub(at(a,h,.02),at(a,h,0))),x=unit(cross(n,[.3,.2,.9])),y=cross(n,x),c=b.v(add(p,n,.0062),n,[a,h,1,1],[2,0,0,0]),l=[[.0085,0],[.0062,.0045]].map(([r,z])=>Array.from({length:8},(_,i)=>{const e=add(mul(x,cos(i/8*TAU)),y,sin(i/8*TAU));return b.v(add(add(p,e,r),n,z),unit(add(e,n,z*150)),[a,h,1,1],[2,0,0,0]);}));for(let i=0;i<8;i++){const j=(i+1)%8;b.f(l[0][i],l[0][j],l[1][j]);b.f(l[0][i],l[1][j],l[1][i]);b.f(l[1][i],l[1][j],c);}};
    for(let i=0;i<18;i++)rivet((i+.5)/18*TAU-PI,BROW*.52);for(const a of [0,PI/2,PI,-PI/2])for(const h of [.27,.42,.57,.72])for(const s of a%PI?[0]:[0])rivet(a+s,h);
    // The bar before its nose, bent a little aside; and a knob on its top.
    {const NX=6,NY=12,p=(u,v)=>{const w=mix(.0165,.0215,v)+.004*sin(v*PI),y=.030+HELM.D+.006+.016*sin(v*2.4)-.030*v*v,x=(u-.5)*2*w+.010*v*v;return [x,y-.35*(u-.5)*(u-.5)*w*2.2,.030-v*.130];},o=b.P.length/3;for(const s of [0,1])for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const q=p(i/NX,j/NY),e=.05,n=unit(cross(sub(p(min(1,i/NX+e),j/NY),p(max(0,i/NX-e),j/NY)),sub(p(i/NX,min(1,j/NY+e)),p(i/NX,max(0,j/NY-e))))),g=n[1]<0?mul(n,-1):n;b.v(add(q,g,s?-.0075:0),s?mul(g,-1):g,[(i/NX-.5)*.25,-.05-j/NY*.6,s?.4:1,1],[min(i,NX-i)?.5:1.4,0,0,0]);}
      const m=NX+1,K=(NY+1)*m;for(const s of [0,1])for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=o+s*K+j*m+i,c=a+1,d=a+m,e=d+1;if(!s){b.f(a,c,e);b.f(a,e,d);}else{b.f(a,e,c);b.f(a,d,e);}}
      const ring=[];for(let j=0;j<=NY;j++)ring.push(j*m);for(let i=1;i<=NX;i++)ring.push(NY*m+i);for(let j=NY-1;j>=0;j--)ring.push(j*m+NX);for(let k=0;k<ring.length-1;k++){const g=[ring[k],ring[k+1]].map(i=>[o+i,o+K+i]);b.f(g[0][0],g[0][1],g[1][0]);b.f(g[1][0],g[0][1],g[1][1]);b.f(g[0][0],g[1][0],g[0][1]);b.f(g[1][0],g[1][1],g[0][1]);}}
    ball(b,add(round(0,1),[0,-.004,.004]),.013,[0,0,1],{stuff:1,n:10,m:6});
  }

  // ---------- all of it but its wings ----------
  function body(){
    const b=new Bag(),X=[1,0,0],Z=[0,0,1],combed=(k,a,p,n)=>unit(add(add([0,-1,-.10],n,.35),[noise(p[0]*21+9,p[1]*21,1)-.5,noise(p[0]*17,p[1]*17+5,2)-.5,noise(p[2]*19,p[1]*19,3)-.5],.55));
    // The breast: broad, high over the wings; long hair, a ruff behind its head, tufts where the wings come out.
    {const w=line([0,.055],[.10,.108],[.35,.150],[.62,.150],[.85,.112],[1,.060]),h=line([0,.050],[.10,.098],[.35,.128],[.62,.134],[.85,.112],[1,.070]);
      b.bone=[0,0,0];hull(b,Array.from({length:19},(_,j)=>{const k=j/18;return {p:[0,mix(-.175,.215,k),.004+.012*sin(k*PI)],x:X,y:Z,r:[w(k),h(k)]};}),30,{open:(k,a,n)=>.62+.38*clamp(.6+n[2]),hair:(k,a,p,n)=>{const up=sin(a),side=abs(cos(a)),ruff=ease(.62,.88,k),L=mix(.034,.040,ruff)*(up>-.2?1:.8);const d=ruff>.02?unit(add(combed(k,a,p,n),add(mul(n,1.1),[0,.35,0]),ruff*.8)):combed(k,a,p,n);return [...d,L];}});}
    // The hind body: rings, each a little under the one before it; a brush at its end.
    {const w=line([0,.098],[.12,.132],[.35,.132],[.62,.104],[.86,.060],[1,.018]),N=40;hull(b,Array.from({length:N+1},(_,j)=>{const k=j/N,y=-k*RING*5,f=k*5,q=f-floor(f),lap=1+.055*sin(q*PI)-.045*pow(q,6),s=w(k)*lap;return {p:[WAIST[0],WAIST[1]+y,WAIST[2]-.004],x:X,y:Z,r:[s,s*.92]};}),26,{bone:k=>{const f=clamp(k*5-.5,0,3.999),i=floor(f);return [HIND+i,HIND+i+1,ease(.15,.85,f-i)];},open:(k,a,n)=>.60+.40*clamp(.6+n[2]),hair:(k,a,p,n)=>{const f=k*5,q=f-floor(f),end=ease(.72,1,k);return [...unit(add(combed(k,a,p,n),n,-.10+.25*end)),mix(.021+.013*ease(.55,.95,q),.036,end)];}});}
    // Head: a ball of fur under the iron, two great eyes, two brushes before its mouth.
    b.bone=[HEAD,HEAD,0];{const c=[0,.030,-.018],h=(q)=>add(NECK,q);
      hull(b,Array.from({length:12},(_,j)=>{const w=PI*j/11;return {p:h(add(c,[0,-cos(w)*.108,0])),x:X,y:Z,r:[sin(w)*.112+.001,sin(w)*.098+.001]};}),22,{open:.55,hair:(k,a,p,n)=>[...unit(add(n,[0,.25,-.2])),sin(a)>.25?.002:.030]});
      for(const s of [-1,1]){ball(b,h([s*.076,.092,-.050]),.052,unit([s*.62,.75,-.12]),{n:26,m:18,open:.85,sq:[1,1.12,.94]});
        tube(b,bow(h([s*.022,.105,-.080]),h([s*.034,.175,-.118]),h([s*.027,.215,-.062]),7),t=>.024*(1-.55*t*t)+.002,10,{stuff:0,open:.7,hair:(k,a,p,n)=>[...unit(add(n,[0,.8,.3],.8)),.022]});}
      const o=b.P.length/3;helmet(b);for(let i=o*3;i<b.P.length;i+=3)for(let j=0;j<3;j++)b.P[i+j]+=NECK[j];}
    // The feelers: a stalk and its comb, bent like a feather, out from under the rim. (Told straight along +y, each piece in its own bone's metres: foe-moth-moves.js bends them.)
    for(const s of [-1,1]){const at=FEEL+(s<0?0:2),J=[.17,.25],n=14;let from=0;for(let e=0;e<2;e++){b.bone=[at+e,at+e,0];const t0=e?J[0]/(J[0]+J[1]):0,t1=e?1:J[0]/(J[0]+J[1]),m=e?n:9,wide=t=>.064*pow(sin(clamp(t*1.02+.03)*PI),.62)*(1-.35*t);
        tube(b,Array.from({length:m+1},(_,i)=>[0,J[e]*i/m,0]),k=>.0062*(1-.72*mix(t0,t1,k))+.0008,6,{stuff:3,open:1});
        for(const w of [-1,1]){const o=b.P.length/3;for(let i=0;i<=m;i++){const t=mix(t0,t1,i/m),L=wide(t);for(let j=0;j<=3;j++){const q=j/3;b.v([w*L*q,J[e]*i/m+L*.55*q*q,L*.42*q],unit([-w*.42,-.1,1]),[w*q,t,1,4],[0,1,0,0]);}}for(let i=0;i<m;i++)for(let j=0;j<3;j++){const a=o+i*4+j;b.f(a,a+1,a+5);b.f(a,a+5,a+4);}}}}
    // Six legs, each piece along +y from its own joint: a furred thigh, a shin with spurs, a foot of five with two hooks.
    for(let i=0;i<6;i++){const k=LEG+i*3,s=i%2?1:-1;
      b.bone=[k,k,0];tube(b,Array.from({length:9},(_,j)=>[0,L[0]*j/8,0]),t=>.0125+.0135*pow(sin(clamp(t*.9+.08)*PI),.8),9,{stuff:0,open:.75,hair:(q,a,p,n)=>[...unit(add(n,[0,1.3,-.5],.9)),.026*(1-.4*q)]});
      b.bone=[k+1,k+1,0];tube(b,Array.from({length:10},(_,j)=>[0,L[1]*j/9,.004*sin(j/9*PI)]),t=>.0135*(1-.38*t)+.004*sin(t*PI),8,{stuff:0,open:.85,hair:(q,a,p,n)=>[...unit(add(n,[0,1.1,0],.9)),.020*(1-.75*q)]});
      for(const [y,l] of [[.56,.055],[.97,.050]])for(const e of [-1,1])tube(b,bow([0,L[1]*y,0],[e*.012,L[1]*y+l*.4,-.012],[e*.020,L[1]*y+l,-.022],3),t=>.0042*(1-t)+.0006,5,{open:1});
      b.bone=[k+2,k+2,0];tube(b,Array.from({length:16},(_,j)=>[0,L[2]*.90*j/15,0]),t=>(.0078-.0018*t)*(1+.26*pow(abs(sin(t*5*PI)),.7)-.12),7,{open:1});
      for(const e of [-1,1])tube(b,bow([0,L[2]*.88,0],[e*.016,L[2]*1.02,.008],[e*.020,L[2]*1.06,-.024],5),t=>.0050*(1-t)+.0006,6,{open:1});}
    locks(b);return b;
  }
  // Long hair, in locks: a ruff, a mane on its breast that lies over the roots of its wings, fringes on its rings, a brush at its end. Each a narrow leaf that bends; the graphics card splits it into hairs.
  function locks(b){
    let i=0;const h=n=>hash(i,n,401),lock=(p,n,d,l,w,bend)=>{const x0=unit(cross(d,n)),tw=(h(1)-.5)*1.1,x=unit(add(mul(x0,cos(tw)),n,sin(tw))),y=unit(cross(x,d)),q=dot(y,n)<0?mul(y,-1):y,o=b.P.length/3,K=4;for(let j=0;j<=K;j++){const t=j/K,c=add(add(p,d,l*t),bend,l*t*t),wd=w*(1-.62*t*t)*(j?1:.7);for(const e of [-1,1])b.v(add(c,x,e*wd),unit(add(q,x,e*.5)),[e+i*2.37%1*.001,t,.75,6],[...d,l]);if(j){const a=o+j*2-2;b.f(a,a+1,a+3);b.f(a,a+3,a+2);}}i++;};
    const wob=(v,k)=>unit(add(v,[h(2)-.5,h(3)-.5,h(4)-.5],k));
    b.bone=[0,0,0];const W=line([0,.055],[.10,.108],[.35,.150],[.62,.150],[.85,.112],[1,.060]),Z=line([0,.050],[.10,.098],[.35,.128],[.62,.134],[.85,.112],[1,.070]),on=(k,a,q=.94)=>[cos(a)*W(k)*q,mix(-.175,.215,k),.004+.012*sin(k*PI)+sin(a)*Z(k)*q];
    for(let j=0;j<230;j++){const k=.70+.24*h(5),a=h(6)*TAU,n=unit([cos(a),.25,sin(a)]);lock(on(k,a),n,wob(add(mul(n,.75),[0,-.42+.75*ease(.8,.94,k),0]),.45),.052+.030*h(7),.0062,[0,-.55,-.12]);}
    for(let j=0;j<230;j++){const k=.12+.58*h(5),a=h(6)*TAU,n=unit([cos(a),0,sin(a)]),up=sin(a)>-.2;lock(on(k,a),n,wob(add([0,-1,0],n,.50),.40),(up?.060:.044)+.035*h(7),.0066,add(mul(n,.05),[0,-.2,-.10]));}
    for(const s of [-1,1])for(const [q,m,L] of [[ROOT[0],42,.085],[ROOT[1],26,.075]])for(let j=0;j<m;j++){const n=unit([s*.4,0,1]);lock([s*(q[0]-.012-.02*h(5)),q[1]+(h(6)-.55)*.11,q[2]+(h(7)-.5)*.05],n,wob([s*(.75+.4*h(8)),-.65,.30],.5),L*(.65+.5*h(9)),.0068,[s*.1,-.25,-.10]);}
    const HW=line([0,.098],[.12,.132],[.35,.132],[.62,.104],[.86,.060],[1,.018]);
    for(let r=0;r<5;r++)for(let j=0;j<46;j++){const k=min(.985,(r+.74+.22*h(5))/5),f=clamp(k*5-.5,0,3.999),g=floor(f),a=h(6)*TAU,n=unit([cos(a),0,sin(a)]),s=HW(k)*.96;b.bone=[HIND+g,HIND+g+1,ease(.15,.85,f-g)];lock([cos(a)*s,WAIST[1]-k*RING*5,WAIST[2]-.004+sin(a)*s*.92],n,wob(add([0,-1,0],n,.42),.32),(.036+.022*h(7))*(1+.45*(r>3?1:0)),.0056,[0,-.1,-.12]);}
    b.bone=[HIND+4,HIND+4,0];for(let j=0;j<130;j++){const k=.80+.20*h(5),a=h(6)*TAU,s=HW(k)*.9,n=unit([cos(a),-.4,sin(a)]);lock([cos(a)*s,WAIST[1]-k*RING*5,WAIST[2]-.004+sin(a)*s],n,wob(add([0,-1.2,0],n,.40),.30),.075+.050*h(7),.0066,[0,-.1,-.10]);}
    b.bone=[HEAD,HEAD,0];for(let j=0;j<70;j++){const a=(h(5)-.5)*2.6-PI/2,k=h(6),n=unit([cos(a),.25+.4*k,sin(a)]);lock(add(NECK,[cos(a)*.085,-.02+.12*k,-.018+sin(a)*.072]),n,wob(add(n,[0,.35-.8*(1-k),-.35]),.45),.036+.026*h(7),.0056,[0,-.2,-.35]);}
    for(let k=0;k<6;k++){b.bone=[LEG+k*3,LEG+k*3,0];for(let j=0;j<12;j++){const a=h(5)*TAU,n=[cos(a),0,sin(a)];lock([cos(a)*.018,L[0]*(.12+.75*h(6)),sin(a)*.018],n,wob([n[0]*.6,1,n[2]*.6-.4],.4),.030+.022*h(7),.0045,[0,0,-.3]);}}
  }

  // ---------- the wings, flat: the right ones ----------
  // Outlines, from the root round: [x out, y to its head]. FORE, HIND: along the leading edge, along the hind edge.
  const curve=l=>{const n=l.length-1;return s=>{const q=min(n-.0001,max(0,s*n)),i=floor(q),t=q-i,p=k=>l[max(0,min(n,k))],h=(a,b,c,d)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);return [0,1].map(k=>h(p(i-1)[k],p(i)[k],p(i+1)[k],p(i+2)[k]));};};
  const EDGE=[[curve([[0,.045],[.20,.135],[.42,.225],[.64,.305],[.86,.372],[.985,.360]]),curve([[0,-.075],[.17,-.150],[.38,-.195],[.60,-.190],[.80,-.110],[.93,.080],[.985,.335]])],
    [curve([[0,.030],[.16,.075],[.33,.095],[.49,.060],[.60,-.030],[.640,-.150]]),curve([[0,-.060],[.05,-.300],[.17,-.480],[.35,-.555],[.52,-.460],[.640,-.200]])]];
  // Where the paint lies: [x0, y0, width, height] in metres, and in the picture (of one).
  const SHEET=[{m:[-.02,-.23,1.03,.63],p:[0,0,1,.5825]},{m:[-.02,-.59,.70,.72],p:[0,.5975,.68,.4]}],SIZE=[1024,1024],uv=(k,x,y)=>{const {m,p}=SHEET[k];return [p[0]+(x-m[0])/m[2]*p[2],p[1]+(y-m[1])/m[3]*p[3]];};
  // u: root .. outer edge, v: leading .. hind edge.
  const spread=(k,u,v)=>{const a=EDGE[k][0](u),c=EDGE[k][1](u);return mix3([...a,0],[...c,0],v);};
  // position: [x, y, height over its skin], normal: in the wing's own ways, w: [wing 0 fore right, 1 fore left, 2 hind right, 3 hind left; picture x, picture y; 0 skin 1 rib].
  function wings(){
    const P=[],N=[],W=[],I=[];for(let g=0;g<4;g++){const k=g>>1,NX=k?18:26,NY=k?14:12,o=P.length/3;
      for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const u=1-pow(1-i/NX,1.15),v=j/NY,p=spread(k,u,v);P.push(p[0],p[1],0);N.push(0,0,1);W.push(g,...uv(k,p[0],p[1]),0);}
      for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=o+j*(NX+1)+i,d=a+NX+1;I.push(a,d,a+1,a+1,d,d+1);}
      // The rib along its leading edge.
      const q=P.length/3,NR=6,K=k?10:20;for(let i=0;i<=K;i++){const u=i/K*.985,p=EDGE[k][0](u),e=EDGE[k][0](min(1,u+.02)),f=EDGE[k][0](max(0,u-.02)),t=unit([e[0]-f[0],e[1]-f[1],0]),n=[-t[1],t[0],0],r=(k?.0075:.0125)*(1-.78*u)+.0012;for(let m=0;m<=NR;m++){const a=m/NR*TAU,y=cos(a),z=sin(a);P.push(p[0]+n[0]*y*r,p[1]+n[1]*y*r,z*r);N.push(n[0]*y,n[1]*y,z);W.push(g,...uv(k,p[0]-n[0]*.02,p[1]-n[1]*.02),1);}}
      for(let i=0;i<K;i++)for(let m=0;m<NR;m++){const a=q+i*(NR+1)+m,d=a+NR+1;I.push(a,a+1,d,a+1,d+1,d);}}
    return {P,N,W,I};
  }
  // ---------- the paint ----------
  // One picture for both pairs: A: [red, green, blue (as light, root taken)], B: [how thick, is there skin: right, left (torn otherwise)]. It takes 10 s: so it is made once, into assets/foe-moth-paint.js (tests/record/ways/moth-paint.js).
  // Fore wings: bark: streaks along, crooked lines across, a kidney mark. Hind wings, hidden as it rests: dull rust, a dark band, an old faded eye.
  function paint(size=SIZE){
    const [WX,WY]=size,A=new Uint8Array(WX*WY*4),B=new Uint8Array(WX*WY*4),byte=v=>max(0,min(255,v*255+.5))|0,fbm=(x,y,n)=>noise(x,y,n)*.55+noise(x*2.1+7,y*2.1,n+1)*.3+noise(x*4.3,y*4.3+3,n+2)*.15;
    // (How far each place is along and across: found by a net of places on the wing, smoothed over.)
    for(let k=0;k<2;k++){const {m,p}=SHEET[k],x0=floor(p[0]*WX),x1=min(WX,Math.ceil((p[0]+p[2])*WX)),y0=floor(p[1]*WY),y1=min(WY,Math.ceil((p[1]+p[3])*WY)),lead=EDGE[k][0],back=EDGE[k][1],top=[],low=[];
      for(let i=0;i<=200;i++){top.push(lead(i/200));low.push(back(i/200));}
      const find=(l,x)=>{let a=0,b=200;while(b-a>1){const c=(a+b)>>1;if(l[c][0]<x)a=c;else b=c;}const q=(x-l[a][0])/((l[b][0]-l[a][0])||1);return mix(l[a][1],l[b][1],clamp(q));},far=k?.64:.985;
      for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
        const x=m[0]+(i+.5-p[0]*WX)/(p[2]*WX)*m[2],y=m[1]+(j+.5-p[1]*WY)/(p[3]*WY)*m[3],a=find(top,clamp(x,0,far)),c=find(low,clamp(x,0,far)),v=(a-y)/(a-c||1e-4),e0=min(a-y,y-c,far-x),n=(j*WX+i)*4;
        // d: metres to the outer edge, about; r: how far out (0..1); s: across.
        const out=k?hypot(x-.02,y+.06)/(.50+.12*cos(atan2(-y-.1,x)*2.2)):x/far*(.80+.20*(1-abs(v-.35)*1.2))+.06*v,r=out,s=clamp(v);let rgb,thick=.55;
        // Veins: they run out from the root and fork; between them the skin sinks.
        const f=(k?atan2(-(y-.03),x+.05)/1.75:s*.96+.02)*(k?7:6.4)+.22*sin(r*5+s*3),q=abs(f-Math.round(f)),half=.5-q,vein=1-ease(.018,.075,q*(.35+r*.85)),fold=q*2;
        if(k===0){
          const g=fbm(x*9,y*44+x*7,11),g2=fbm(x*26,y*95+x*20,21),big=fbm(x*5,y*6,31),wob=.050*(noise(s*5.5,3,41)-.5)+.026*(noise(s*16,9,42)-.5)+.018*sin(f*TAU);
          let t=.36+.50*(g-.5)+.42*(g2-.5)+.40*(big-.5)-.10*vein+.06*fold;const at=(c,w)=>exp(-pow((r+wob-c)/w,2));
          t-=.34*at(.265,.011)+.30*at(.60,.012)+.16*at(.845,.022);t+=.20*at(.292,.014)+.24*at(.630,.016);t-=.12*exp(-pow((r+wob-.44)/.07,2))*(1-s*.4);
          {const K=hypot((x-.475)/.050,(y-.118+.25*(x-.475))/.030);t+=.16*exp(-pow((K-.55)*1.7,2))-.38*exp(-pow((K-1.12)/.17,2));}/* the kidney mark */
          t-=.20*ease(.93,1.0,r)*(half<.2?.2:1)*(noise(f*2,1,51)>.4?1:.3);t+=.12*ease(.72,.98,s);t=clamp(t);
          const dark=[.034,.027,.022],mid=[.150,.123,.094],pale=[.395,.350,.285];rgb=t<.4?mix3(dark,mid,t/.4):mix3(mid,pale,(t-.4)/.6);const rust=ease(.52,.68,fbm(x*7+3,y*13,61))*.40;rgb=mix3(rgb,[.170,.092,.048],rust*(1-abs(t-.4)));const moss=ease(.56,.72,fbm(x*8+9,y*15,71))*.35;rgb=mix3(rgb,[.115,.125,.078],moss);
          thick=.62+.25*(1-r)+.30*vein+.20*ease(.3,0,s)-.12*g2;
        }else{
          const g=fbm(x*22,y*22,12),h=fbm(x*60,y*60,22),wob=.05*(noise(f*.9,2,43)-.5)+.022*(noise(f*3,5,44)-.5);
          rgb=mix3([.125,.064,.034],[.255,.142,.070],clamp(g*.9+.6*(h-.5)+.1));rgb=mix3(rgb,[.110,.086,.066],(1-ease(.06,.42,r))*.75);const near=c=>exp(-pow((r+wob-c)/.045,2));rgb=mix3(rgb,[.036,.026,.022],near(.50)*.62);
          rgb=mix3(rgb,mix3([.150,.122,.092],[.260,.225,.175],clamp(h*1.4-.2)),ease(.74,.97,r+wob+.06*(g-.5))*.85);rgb=mix3(rgb,[.050,.038,.030],exp(-pow((r+wob-.805)/.022,2))*.8);
          {const X=x-.365,Y=y+.245,R=hypot(X*1.0,Y*1.06)*(1+.05*(noise(atan2(Y,X)*2+4,1,53)-.5)),d=R/.104,z=.012;rgb=mix3(rgb,[.020,.015,.013],(1-ease(1.0-z,1.0+.10,d))*.94);rgb=mix3(rgb,mix3([.120,.066,.030],[.285,.200,.100],clamp(.42+.9*(noise(atan2(Y,X)*9+20,d*2,54)-.5)+.7*(.62-d)+.5*(h-.5))),(1-ease(.70,.86,d))*.90);rgb=mix3(rgb,[.012,.010,.011],1-ease(.34,.50,d));rgb=mix3(rgb,[.300,.285,.270],exp(-pow((hypot(X+.012,Y-.012)/.104-.30)/.055,2))*(X<-.004&&Y>-.005?.75:0));}/* an eye that sees nothing */
          rgb=mul(rgb,1-.35*vein*ease(.2,.6,r));thick=.44+.30*(1-r)+.34*vein-.10*h;
        }
        const fr=e0*1.0+.006*sin(f*TAU)*(r>.6?1:0);/* scalloped */const comb=.0045*(noise((x+y)*330,(x-y)*330,81)-.5);let skin=[0,1].map(z=>{let q=fr+comb-.0015;
          // Torn, worn, moth and all: a few bites out of the edge, long slits between two veins, holes; other ones left than right.
          const S=91+z*7;for(let t=0;t<(k?5:7);t++){const c=hash(t,k,S),u=k?[.20+.42*c,-.555+.36*hash(t,k,S+1)*c]:t<4?(z=>back(z))(.72+.26*c):[.18+.55*c,-.190+.03*hash(t,k,S+3)],w=.006+.016*hash(t,k,S+4),l=.022+.080*pow(hash(t,k,S+5),2),dir=unit(k?[u[0]-.05,u[1],0]:t<4?[.92,(u[1]-.12)*1.1,0]:[.30,-1,0]),dx=x-u[0],dy=y-u[1],g=-(dx*dir[0]+dy*dir[1]),h=abs(-dx*dir[1]+dy*dir[0]),b=w*(1-g/l)*(.55+.9*noise(x*70,y*70,S+6));if(g>-.35&&g<l)q=min(q,h-max(0,b));}
          for(let t=0;t<4;t++){const c=[(k?.18:.30)+(k?.34:.52)*hash(t,k,S+8),(k?-.42:-.06)+(k?.34:.24)*hash(t,k,S+9)],w=.005+.013*hash(t,k,S+10);q=min(q,hypot(x-c[0],(y-c[1])*1.3)-w*(.6+.8*noise(x*90+t,y*90,S+11)));}
          return clamp(.5+q/.0032*.5);});
        // (Worn thin at its edges: scales gone, the bare brown skin.)
        const worn=ease(.030,.0,e0+.022*(fbm(x*30,y*30,66)-.5))*.55+ease(.60,.72,fbm(x*11,y*17,77))*.38;rgb=mix3(rgb,[.115,.082,.056],worn);thick=mix(thick,thick*.55,worn);
        A[n]=byte(sqrt(max(0,rgb[0])));A[n+1]=byte(sqrt(max(0,rgb[1])));A[n+2]=byte(sqrt(max(0,rgb[2])));A[n+3]=B[n+3]=255;B[n]=byte(clamp(thick));B[n+1]=byte(skin[0]);B[n+2]=byte(skin[1]);
      }}
    return {A,B,size};
  }
  return {TAU,add,sub,mul,dot,cross,len,unit,mix,mix3,clamp,ease,hash,noise,Bag,HEAD,HIND,FEEL,LEG,BONES,STUFF,NECK,WAIST,RING,HIPS,L,ROOT,HELM,EDGE,SHEET,SIZE,uv,spread,round,body,wings,paint};
})();
if(typeof module!=='undefined')module.exports={mothForm};
