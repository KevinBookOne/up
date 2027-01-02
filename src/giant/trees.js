'use strict';
// TREES AS TREES (?level=full; browser only): what grows on the giant, from right before you out to more than a kilometre. More-trees.js plants them (where, how high) and draws them as heaps of balls, made for looking at him from afar;
// here the same trees have trunks, boughs and leaves: KINDS different ones, grown once at the start. Near you each is drawn leaf cluster by leaf cluster (SETS: fine, coarse); behind them each is one card with its picture on it, taken of the very
// same trees from all sides (snaps), with the way each leaf looks in it, so that sun, moon and lamps still light it; and only where it is smaller than SMALL dots the ball takes over again.
// giantTrees(world, {grain, relief, parts, home, cubes}) -> {view(eye, dt, high), stats}.
const giantTrees=(world,o)=>{
  const {sin,cos,PI,min,max,hypot,floor,sqrt,abs,atan2}=Math,TAU=2*PI,V2=THREE.Vector2,V3=THREE.Vector3,V4=THREE.Vector4,M4=THREE.Matrix4,{giant,renderer,U}=world,P=giant.plants,J=giant.uniforms.joints.value.length,B=giant.uniforms;
  let seed=4711;const rnd=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cl=(v,a=0,b=1)=>max(a,min(b,v));

  // ==================== 1. the drawn leaves ====================
  // A sheet of 4 x 4 pictures, 256 dots each: 0..5 twigs full of leaves, 6, 7 dense small ones (bushes), 8..10 fir boughs (they grow to the right), 11 a fir's tip, 12..14 grass, 15 a fern. Red: how light, green: how much of it is wood or dry, alpha: is anything there.
  const SIDE=1024,T=SIDE/4;
  const sheet=(()=>{
    const c=document.createElement('canvas');c.width=c.height=SIDE;const g=c.getContext('2d',{willReadFrequently:true});g.lineCap='round';
    const ink=(v,w=0,a=1)=>`rgba(${floor(cl(v)*255)},${floor(cl(w)*255)},0,${a})`,at=(i,f)=>{g.save();g.beginPath();g.rect(i%4*T,(i>>2)*T,T,T);g.clip();g.translate((i%4+.5)*T,((i>>2)+.5)*T);f();g.restore();};
    const leaf=(x,y,a,l,w,v)=>{g.save();g.translate(x,y);g.rotate(a);for(const [m,k] of [[1,1],[-1,.74]]){g.fillStyle=ink(v*k);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.35,w*m,l,0);g.quadraticCurveTo(l*.4,w*.1*m,0,0);g.fill();}g.restore();};
    for(let i=0;i<8;i++)at(i,()=>{const small=i>5,R=T*.44,n=small?8:6;
      // Three layers: dark ones behind, light ones before; each a few shoots with their leaves.
      for(let q=0;q<3;q++)for(let s=0;s<n+q*2;s++){const a=(s+rnd(-.3,.3))/(n+q*2)*TAU,far=R*rnd(.55,.92),bend=rnd(-.6,.6);let x=rnd(-8,8)+cos(a)*R*.08*q,y=rnd(-8,8)+sin(a)*R*.08*q,d=a;const steps=small?9:7;if(q<2){g.strokeStyle=ink(.30,1);g.lineWidth=q?1.6:2.4;g.beginPath();g.moveTo(x,y);}const way=[];
        for(let k=0;k<steps;k++){d+=bend/steps;x+=cos(d)*far/steps;y+=sin(d)*far/steps;way.push([x,y,d,k/steps]);if(q<2)g.lineTo(x,y);}if(q<2)g.stroke();
        for(const [X,Y,D,k] of way)for(const m of [-1,1]){const l=(small?15:23)*rnd(.75,1.2)*(1-.25*k),v=(.34+.24*q)*rnd(.72,1.28)*(.82+.3*k);leaf(X,Y,D+m*rnd(.5,1.25),l,l*(small?.44:.40),v);}leaf(x,y,d,small?15:23,small?6:9,(.38+.25*q)*rnd(.9,1.2));}});
    for(let i=8;i<11;i++)at(i,()=>{const x0=-T*.48,L=T*.94;
      const needles=(ax,ay,bx,by,l,v)=>{const n=floor(hypot(bx-ax,by-ay)/2.1),d=atan2(by-ay,bx-ax);for(let k=0;k<n;k++){const u=k/n,x=ax+(bx-ax)*u,y=ay+(by-ay)*u,e=l*(1-.45*u)*rnd(.75,1.15);for(const m of [-1,1]){const a=d+m*rnd(.55,1.0);g.strokeStyle=ink(v*rnd(.62,1.3)*(m>0?1:.8));g.lineWidth=rnd(1.5,2.4);g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*e,y+sin(a)*e);g.stroke();}}};
      for(let q=0;q<2;q++){const n=13;for(let k=0;k<n;k++){const u=(k+.5)/n,m=(k+q)%2?1:-1,x=x0+L*u*.86,l=T*(.44-.30*u)*rnd(.75,1.1)*(.55+.45*min(1,u*5)),a=m*rnd(.62,.95)*(1-.25*u);g.strokeStyle=ink(.25,1);g.lineWidth=2;const bx=x+cos(a)*l,by=sin(a)*l+rnd(2,10);g.beginPath();g.moveTo(x,0);g.lineTo(bx,by);g.stroke();needles(x,0,bx,by,q?12:14,q?.80:.46);}}
      g.strokeStyle=ink(.28,1);g.lineWidth=4;g.beginPath();g.moveTo(x0,0);g.lineTo(x0+L*.8,0);g.stroke();needles(x0+L*.08,0,x0+L,0,15,.85);});
    at(11,()=>{for(let q=0;q<3;q++)for(let k=0;k<34;k++){const u=k/34,y=T*.46-u*T*.92,l=T*.42*(1-u)**.85*rnd(.7,1.1)+6;for(const m of [-1,1]){const n=4+floor(l/7);for(let i=0;i<n;i++){const e=l*i/n;g.strokeStyle=ink([.36,.58,.85][q]*rnd(.65,1.25));g.lineWidth=2.6;g.beginPath();g.moveTo(m*e*.8,y+e*.20);g.lineTo(m*(e+rnd(5,13)),y+e*.26-rnd(4,14));g.stroke();}}}});
    for(let i=12;i<15;i++)at(i,()=>{const n=[46,34,26][i-12];for(let q=0;q<3;q++)for(let k=0;k<n;k++){const x=rnd(-.34,.34)*T,h=T*rnd(.45,.95)*(1-.5*abs(x)/T*2),b=x*rnd(.1,.7)+rnd(-22,22),w=rnd(2.6,5.2),v=(.30+.26*q)*rnd(.7,1.3),dry=rnd()<(i===13?.6:.18)?rnd(.5,1):0;g.fillStyle=ink(v,dry);g.beginPath();g.moveTo(x-w/2,T*.5);g.quadraticCurveTo(x-w/2+b*.2,T*.5-h*.6,x+b,T*.5-h);g.quadraticCurveTo(x+w/2+b*.3,T*.5-h*.55,x+w/2,T*.5);g.fill();if(i===13&&q>1&&k%3===0)for(let e=0;e<6;e++)leaf(x+b*(1-e*.03),T*.5-h*(1-e*.045),-PI/2+(e%2?.6:-.6),10,3,v*1.1);}});
    at(15,()=>{for(let q=0;q<2;q++)for(let k=0;k<9;k++){const a=-PI/2+(k-4)*.33+rnd(-.1,.1),L=T*rnd(.55,.86);let x=0,y=T*.48,d=a;for(let s=0;s<16;s++){d+=(k-4)*.022;const X=x+cos(d)*L/16,Y=y+sin(d)*L/16;x=X;y=Y;const l=26*sin(PI*(s+1.5)/18)*rnd(.85,1.1)+3;for(const m of [-1,1])leaf(x,y,d+m*1.15,l,l*.17,(q?.72:.40)*rnd(.75,1.2));}}});
    // Smaller copies made by hand, each as full of leaves as the large one (else trees get thin with distance).
    const levels=[];let D=g.getImageData(0,0,SIDE,SIDE).data,n=SIDE;const full=[];for(let i=0;i<16;i++){let k=0;for(let y=0;y<T;y+=2)for(let x=0;x<T;x+=2)if(D[(((i>>2)*T+y)*SIDE+(i%4)*T+x)*4+3]>127)k++;full.push(k/(T*T/4));}
    // (What is empty takes the colour round it, so that no dark rim comes in.)
    {const E=new Uint8ClampedArray(D);for(let i=0;i<n*n;i++)if(D[i*4+3]<8){E[i*4]=110;E[i*4+1]=0;}D=E;}
    for(;;){levels.push({data:new Uint8Array(D),width:n,height:n});if(n===1)break;const m=n>>1,E=new Uint8ClampedArray(m*m*4),A=new Float32Array(m*m);
      for(let y=0;y<m;y++)for(let x=0;x<m;x++){let a=0,r=0,w=0;for(let q=0;q<4;q++){const i=((y*2+(q>>1))*n+x*2+(q&1))*4,p=D[i+3]+.5;a+=D[i+3];r+=D[i]*p;w+=D[i+1]*p;}const s=a+2,i=(y*m+x)*4;E[i]=r/s;E[i+1]=w/s;A[y*m+x]=a/4;}
      const t=m/4;for(let i=0;i<16;i++){if(t<2){for(let q=0;q<m*m;q++)E[q*4+3]=A[q]*1.4;break;}const v=[];for(let y=0;y<t;y++)for(let x=0;x<t;x++)v.push(A[((i>>2)*t+y)*m+(i%4)*t+x]);const w=v.slice().sort((a,b)=>b-a),k=127.5/max(12,w[min(w.length-1,floor(full[i]*w.length))]);for(let y=0;y<t;y++)for(let x=0;x<t;x++){const q=((i>>2)*t+y)*m+(i%4)*t+x;E[q*4+3]=min(255,A[q]*k);}}
      D=E;n=m;}
    const x=new THREE.DataTexture(levels[0].data,SIDE,SIDE,THREE.RGBAFormat,THREE.UnsignedByteType);x.mipmaps=levels;x.generateMipmaps=false;x.minFilter=THREE.LinearMipmapLinearFilter;x.magFilter=THREE.LinearFilter;x.anisotropy=4;x.flipY=false;x.needsUpdate=true;return x;})();

  // ==================== 2. the trees themselves ====================
  // Each grows in a room of its own: 1 high, its crown 1 to either side. A list of cards: {c: where, n: which way the crown looks there, s: how wide (of 10 m), pic, roll, ao, flat: [side, up] if it lies fixed (a fir's bough), else it turns to you}, and of wood: tubes.
  // sets: [fine, coarse]: which cards, how much larger.
  const tube=(W,line,sides)=>{let u=[1,0,0];const o0=W.p.length/3;line.forEach((q,i)=>{const t=unit(plus(line[min(line.length-1,i+1)],line[max(0,i-1)],-1));if(abs(dot(u,t))>.9)u=[0,0,1];u=unit(plus(u,t,-dot(u,t)));const v=cross(t,u);for(let k=0;k<=sides;k++){const a=k/sides*TAU,d=plus(u.map(x=>x*cos(a)),v,sin(a));W.p.push(...plus(q,d,q[3]));W.n.push(...d);}
    if(i)for(let k=0;k<sides;k++){const a=o0+(i-1)*(sides+1)+k,b=a+sides+1;W.i.push(a,b,a+1,a+1,b,b+1);}});};
  const wood=()=>({p:[],n:[],i:[]});
  // WIDE: how wide the crown is for its height, on the average (more-trees.js: r).
  function round(k){const WIDE=.36,Y=1/WIDE,cards=[],W=[wood(),wood()],low=[.36,.44,.30][k],C=[0,.64,0],lumps=[],n=[13,10,16][k],lean=rnd(-.03,.03);
    const trunk=[];for(let i=0;i<=7;i++){const y=i/7*(.52+.1*k%.1);trunk.push([sin(y*5+k)*.05+lean*y*6,y-.03,cos(y*4+k*2)*.05,(.055-.045*(y/.62))*(1+1.1*Math.exp(-i*1.3))*[1,1.2,.8][k]]);}
    for(let i=0;i<n;i++){const e=i===0?.96:1-2*(i+.2)/(n+3),q=sqrt(max(0,1-e*e)),a=i*2.4+k,far=rnd(.62,.80);lumps.push({c:[cos(a)*q*far,C[1]+e*(1-low)*.40*rnd(.85,1.1),sin(a)*q*far],r:rnd(.30,.46)*(i?1:1.05)});}
    lumps.forEach((l,i)=>{const s=trunk[min(7,3+i%5)],m=plus(plus(s,plus(l.c,s,-1),.55),[0,-.035,0]),e=plus(l.c,[0,-.05,0]),r=s[3]*.55;for(const [j,w] of W.entries())tube(w,[[s[0],s[1],s[2],r],[m[0]+rnd(-.05,.05),m[1],m[2]+rnd(-.05,.05),r*.62],[...e,r*.20]],j?3:5);
      for(let b=0;b<3;b++){const d=unit([rnd(-1,1),rnd(-.1,.9)*.5,rnd(-1,1)]);tube(W[0],[[...m,r*.36],[...plus(l.c,[d[0]*l.r*.8,d[1]*l.r*.4,d[2]*l.r*.8]),r*.08]],3);}
      const N=64;for(let q=0;q<N;q++){const e=1-2*(q+.5)/N,h=sqrt(1-e*e),a=q*2.39996+i,d=[cos(a)*h,e,sin(a)*h],deep=rnd()**.5*.35+.68,c=[l.c[0]+d[0]*l.r*deep,l.c[1]+d[1]*l.r*.36*1.05*deep,l.c[2]+d[2]*l.r*deep];if(e<-.72)continue;
        const g=[c[0],(c[1]-C[1])*2.6,c[2]],R=hypot(...g),nn=unit(plus(plus(d,unit(g),.9),[0,.25,0]));if(R<.42&&rnd()<.6)continue;
        cards.push({c,n:nn,s:rnd(.13,.20),pic:floor(rnd(0,6)),roll:rnd(0,TAU),ao:cl(.10+.95*(R-.30)/.75)*(.55+.45*cl(.55+d[1]*.9)),k:q%4===0?1:0});}});
    for(const [j,w] of W.entries())tube(w,trunk,j?5:8);return {kind:0,wide:WIDE,cards,W,coarse:2.05};}
  function fir(k){const WIDE=.18,cards=[],W=[wood(),wood()],rows=[25,20,30][k],slim=[1,1.12,.86][k];for(const [j,w] of W.entries())tube(w,[[0,-.03,0,.075],[0,.05,0,.050],[0,.5,0,.030],[0,.95,0,.006]],j?4:7);
    for(let i=0;i<rows;i++){const u=i/rows,y=.09+.87*u+rnd(-.008,.008),L=((1-u)**.80*.95+.075)*slim*(i<2?.8:1),n=floor(9-3*u);for(let b=0;b<n;b++){if(rnd()<.07)continue;const a=(b+i*.41+rnd(-.18,.18))/n*TAU,l=L*rnd(.74,1.12),droop=(.30-.42*u+rnd(-.10,.10)),d=[cos(a),0,sin(a)],tilt=rnd(-.45,.45);
      // A bough lies along its way, hangs a little, its tip lifts; k: 1: also in the coarse set.
      cards.push({c:[d[0]*l*.5,y-droop*l*WIDE*.52,d[2]*l*.5],n:unit([d[0]*.72,.60,d[2]*.72]),long:l*1.06,s:.5,pic:8+floor(rnd(0,3)),roll:tilt,ao:cl(.34+.60*l/L*.75+.2*u),dir:d,droop,k:(b+i)%2===0?1:0});
      if(b%2===0)cards.push({c:[d[0]*l*.46,y-droop*l*WIDE*.52-.012,d[2]*l*.46],n:unit([d[0]*.95,.15,d[2]*.95]),long:l*.95,s:.42,pic:8+floor(rnd(0,3)),roll:PI/2+rnd(-.35,.35),ao:cl(.26+.55*l/L*.7),dir:d,droop:droop+.1,k:(b+i)%4===0?1:0});}}
    for(const a of [.3,1.87])cards.push({c:[0,.930,0],n:[sin(a),.4,cos(a)],top:a,s:.12,pic:11,roll:0,ao:.95,k:1});return {kind:1,wide:WIDE,cards,W,coarse:1.5};}
  function bush(k){const WIDE=.62,cards=[],W=[wood(),wood()];for(let i=0;i<7;i++){const a=i*2.4+k,q=i?rnd(.35,.62):0,r=rnd(.42,.60),c=[cos(a)*q,.34+(i?rnd(-.06,.10):.22),sin(a)*q];for(let j=0;j<34;j++){const e=1-1.6*(j+.5)/34,h=sqrt(max(0,1-e*e)),b=j*2.4+i,d=[cos(b)*h,e,sin(b)*h],p=[c[0]+d[0]*r*.8,c[1]+d[1]*r*.62,c[2]+d[2]*r*.8];if(p[1]<.02)continue;
      cards.push({c:p,n:unit(plus(d,[0,.4,0])),s:rnd(.17,.25),pic:6+floor(rnd(0,2)),roll:rnd(0,TAU),ao:cl(.25+.8*p[1])*(.6+.4*cl(.5+e)),k:j%3===0?1:0});}
      for(const w of W)tube(w,[[0,-.1,0,.03],[...c,.008]],3);}return {kind:2,wide:WIDE,cards,W,coarse:1.8};}
  // One heap of leaves of an ancient tree (a ball of more-trees.js), 1 wide.
  function heap(k){const cards=[];for(let j=0;j<60;j++){const e=1-1.75*(j+.5)/60,h=sqrt(max(0,1-e*e)),b=j*2.4+k,d=[cos(b)*h,e,sin(b)*h],q=rnd(.66,1.0);cards.push({c:[d[0]*q,d[1]*q*.8,d[2]*q],n:unit(plus(d,[0,.25,0])),s:rnd(.22,.33),pic:floor(rnd(0,6)),roll:rnd(0,TAU),ao:cl(.35+.5*(e+.6))*(.5+.5*q),k:j%4===0?1:0});}return {kind:3,wide:1,cards,W:[wood(),wood()],coarse:1.9};}
  const GROWN=[round(0),round(1),round(2),fir(0),fir(1),fir(2),bush(0),bush(1),heap(0)],KINDS=8;

  // As triangles. where: the card's middle, or a point of the wood; corner: x, y on the card, how wide it is, its roll (wood: 0 0 0 9); what: where on the sheet, ao, 1: wood; side: for a card that lies fixed, its two ways (else 0).
  const mesh=(g,set)=>{const p=[],n=[],co=[],wh=[],sd=[],id=[],W=g.W[set];for(let i=0;i<W.p.length;i+=3){p.push(W.p[i],W.p[i+1],W.p[i+2]);n.push(W.n[i],W.n[i+1],W.n[i+2]);co.push(0,0,0,9);wh.push(0,0,cl(.35+hypot(W.p[i],W.p[i+2])*.8+(W.p[i+1]<.3?.4:0)),1);sd.push(0,0,0,0);}for(const i of W.i)id.push(i);
    const put=(c,x,y,sx,sy,u,v,at=c.c,s4=0)=>{p.push(...at);n.push(...c.n);co.push(x,y,sx,s4);wh.push((c.pic%4+u)/4,((c.pic>>2)+v)/4,c.ao,0);};
    for(const c of g.cards){if(set&&!c.k)continue;const b=p.length/3,big=set?g.coarse:1,E=.004;
      if(c.dir){   // a bough: two pieces along its way, so that it bends
        const D=c.dir,S=[-D[2],0,D[0]],l=c.long,h=max(l,.34)*c.s*big*.55,ct=cos(c.roll),st=sin(c.roll),K=g.wide,up=[S[0]*ct,st/K*.9,S[2]*ct];
        for(let i=0;i<3;i++){const u=i/2,x=l*u,y=c.c[1]+c.droop*l*K*.52-c.droop*l*K*(1.25*u-.42*u*u*u);for(const m of [-1,1])put(c,m,0,0,0,E+u*(1-2*E),.5+m*.5*(1-2*E),[D[0]*x+up[0]*h*m,y+up[1]*h*m*K,D[2]*x+up[2]*h*m],-1);}
        id.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4,b+3,b+5,b+4);for(let i=0;i<6;i++)sd.push(D[0],0,D[2],1);continue;}
      if(c.top!==undefined){const S=[cos(c.top),0,-sin(c.top)],h=.060,w=.40;for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])put(c,x,y,0,0,.5+x*.5*(1-2*E),.5-y*.5*(1-2*E),[S[0]*w*x*.5,c.c[1]+h*y*.8,S[2]*w*x*.5],-1);id.push(b,b+1,b+2,b,b+2,b+3);for(let i=0;i<4;i++)sd.push(S[0],0,S[2],1);continue;}
      for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])put(c,x,y,c.s*big,0,.5+x*.5*(1-2*E),.5-y*.5*(1-2*E),c.c,c.roll);id.push(b,b+1,b+2,b,b+2,b+3);for(let i=0;i<4;i++)sd.push(0,0,0,0);}
    const q=new THREE.InstancedBufferGeometry(),F=(k,a,w)=>q.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),w));F('position',p,3);F('normal',n,3);F('corner',co,4);F('what',wh,4);F('side',sd,4);q.setIndex(new THREE.BufferAttribute(p.length/3>65535?new Uint32Array(id):new Uint16Array(id),1));q.instanceCount=0;return q;};

  // ==================== 3. which tree stands where ====================
  // (keep: [joint, place]: the places where one is put down on him: no crown stands in the way there.)
  // Three rows of four numbers each: place (his units), how high | joint, which one it is, half its crown, tone (above 1: autumn) | lean x, z (a heap: how high above its root, 0), its own number, how much sky it sees.
  const DOTS=2048,table=[],lots=new Map(),CELL=16;let count=0;
  const keep=o.keep||[],X0=giant.uniforms.joints.value,seenBy=[...Array(X0.length)].map(()=>[]),reach=[...Array(X0.length)].map(()=>[]);/* JOURNEY: reach: places no tree of another part comes to */for(let u=0;u<12;u++){giant.pose(u/12*2*world.walk.STRIDE);const back=new M4();X0.forEach((m,j)=>{back.copy(m).invert();for(const q of keep)if(q[4]===2&&q[0]!==j){const v=new V3(q[1],q[2],q[3]).applyMatrix4(X0[q[0]]).applyMatrix4(back);if(v.length()<300)reach[j].push(v);}for(const q of keep)if(q[0]!==j&&!q[4]/* JOURNEY */)seenBy[j].push(new V3(q[1],q[2]+.17,q[3]).applyMatrix4(X0[q[0]]).applyMatrix4(back));});}   // (at every moment of his walk: the head turns against the chest)
  // KEEP: by part, and each part's by squares of 4 x 4 (his units): only the places near a tree or a vine are asked (all of a part, up to 5000, were gone through for each: a fifth of loading). any(part's squares, x, z, r, f): is f true for one within r (sideways) of x, z?
  const squares=(l,x,z)=>{const M=new Map();for(const q of l){const k=floor(x(q)/4)*4096+floor(z(q)/4),c=M.get(k);if(c)c.push(q);else M.set(k,[q]);}return M;},any=(M,x,z,r,f)=>{if(!M||!M.size)return false;r+=1e-6;for(let i=floor((x-r)/4),e=floor((x+r)/4);i<=e;i++)for(let k=floor((z-r)/4),n=floor((z+r)/4);k<=n;k++){const c=M.get(i*4096+k);if(c)for(const q of c)if(f(q))return true;}return false;};
  const keepBy=[];for(const q of keep)(keepBy[q[0]]=keepBy[q[0]]||[]).push(q);const keepAt=keepBy.map(l=>squares(l,q=>q[1],q=>q[3])),reachAt=reach.map(l=>squares(l,q=>q.x,q=>q.z)),seenAt=seenBy.map(l=>squares(l,q=>q.x,q=>q.z));
  const stand=(j,p,h,k,r,tone,a,b,own,ao)=>{if(k<8&&!set9/* VET */&&(any(keepAt[j],p[0],p[2],r+.55,q=>p[1]<q[2]+.6&&p[1]+h>q[2]-.3&&hypot(p[0]-q[1],p[2]-q[3])<r+.55)||any(reachAt[j],p[0],p[2],r+.9,q=>p[1]<q.y+.6&&p[1]+h>q.y-.6&&hypot(p[0]-q.x,p[2]-q.z)<r+.9)))return -1;if(k===8&&any(seenAt[j],p[0],p[2],r+.35,q=>hypot(p[0]-q.x,p[1]-q.y,p[2]-q.z)<r+.35))return -1;table.push(p[0],p[1],p[2],h,j,k,r,tone,a,b,own,ao);const id=count++,key=j+','+p.map(v=>floor(v/CELL)).join();let l=lots.get(key);if(!l)lots.set(key,l={j,ids:[],lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],k:k<8?0:1});l.ids.push(id);for(let i=0;i<3;i++){l.lo[i]=min(l.lo[i],p[i]);l.hi[i]=max(l.hi[i],p[i]);}l.k=min(l.k,k<8?0:1);return id;};
  const free=P.stats.clear||[],clear=(j,p,by)=>free.some(h=>h.part===j&&h.has(p,by));
  let set9=false;const mine9=[];/* VET: a level's own small trees stand where they are put */
  for(const t of P.trees){set9=!!t.set;/* VET */if(t.kind===9||free.length&&(clear(t.j,t.p,.3)||clear(t.j,t.c,-1.5)))continue;const id9=stand(t.j,t.p,t.h,t.kind===0?floor(rnd(0,3)):t.kind===1?3+floor(rnd(0,3)):6+floor(rnd(0,2)),t.kind===2?t.h*.75:t.r,t.tn,t.lean[0],t.lean[2],rnd(),t.ao);if(set9&&id9>=0)mine9.push(id9);}set9=false;
  for(const b of P.balls){const [j,p,r,tone,up,n,ao,,near]=b;if(!near||clear(j,p,r*.5))continue;stand(j,p,r*1.18,8,r*1.18,tone,up*.42,0,rnd(),ao);}
  // The bare cones that giant.js and head.js put on all other green rock (12 to 24 m): firs, now and then a round one. They ask the same grain here as they do on the graphics card.
  const small=[],fr=v=>v-floor(v);giant.group.traverse(m=>{const a=m.isMesh&&m.geometry.attributes;if(!a||!a.spot||!a.up||a.how)return;small.push(m);const S=a.spot.array,N=a.up.array,H=o.home,g=o.grain,worn=m.material.uniforms.worn?m.material.uniforms.worn.value:1;
    for(let i=0;i<S.length;i+=4){if(S[i+3]>63.5)continue;const j=S[i+3]+.5|0,x=S[i],y=S[i+1],z=S[i+2],X=x+H[j][0],Y=y+H[j][1],Z=z+H[j][2],own=fr(x*7.13+y*3.71+z*5.37),grow=(N[i+1]*.95783+N[i+2]*.28735)*1.08+.42*(g(X/90,Y/90,Z/90)-.5)+.42*(g(X/26+3,Y/38+3,Z/26+3)-.5)+.30*(g(X/7+5,Y/7+5,Z/7+5)-.5);if(grow<.57+.10*own)continue;
      const l=o.relief(X,Y,Z,N[i+3],o.tight(j))*worn-.15,h=1.2+1.2*own*own,k=fr(own*17.3)<.78;stand(j,[x+N[i]*l,y+N[i+1]*l,z+N[i+2]*l],h*1.15,k?3+floor(rnd(0,3)):floor(rnd(0,3)),h*(k?.20:.38),rnd(.15,.85),N[i]*.12,N[i+2]*.12,fr(own*91.7),.9);}});
  const tall=Math.ceil(count*3/DOTS),book=new THREE.DataTexture((()=>{const a=new Float32Array(DOTS*tall*4);a.set(table);return a;})(),DOTS,tall,THREE.RGBAFormat,THREE.FloatType);book.needsUpdate=true;
  const list=[...lots.values()].map(l=>{const at=l.lo.map((v,i)=>(v+l.hi[i])/2);let r=0;for(const i of l.ids){const q=i*12;r=max(r,hypot(table[q]-at[0],table[q+1]+table[q+3]*.5-at[1],table[q+2]-at[2])+table[q+3]*.75);}let high=0,plain=true;for(const i of l.ids){high=max(high,table[i*12+3]);if(table[i*12+5]>7.5)plain=false;}return {j:l.j,ids:l.ids,at:new V3(...at),r,high,plain,all:Float32Array.from(l.ids),d:.5};});

  // ==================== 4. how it looks ====================
  // FINE, FAR: up to where the fine and the coarse leaves are drawn (m, for a tree of 30 m: Tree.m); SMALL: so many dots high the picture gives way to the ball. A heap of an ancient tree has its own.
  const FINE=[38,48],FAR=[125,150],SMALL=[20,32],own={...B,...U,book:{value:book},sheet:{value:sheet},lag:P.own.lag,eye:P.own.eye,ball:o.cubes.U.hole,lens:{value:new V4()},range:{value:new V4()},...giantAir.U/* AIR */};
  const LIT=`float lit0(vec3 p,float wide){vec3 f=(fineMat*vec4(p,1.)).xyz,q=(shadeMat*vec4(p,1.)).xyz;bool fine=f.x>.01&&f.x<.99&&f.y>.01&&f.y<.99&&f.z<1.;if(fine)q=f;else if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.)return 1.;float s=0.;for(int i=0;i<4;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/4.)*wide/4096.;vec2 u=q.xy+vec2(cos(a),sin(a))*r;s+=step(q.z,fine?texture2D(fineMap,u).r:texture2D(shadeMap,u).r);}return s/4.;}
    float lit(vec3 p,float wide){return night>0.?lit0(p,wide)*smoothstep(0.,1.,(p.y-duskLine.x)/duskLine.y):lit0(p,wide);}`;
  const still=world.glsl.replace(/gl_FragCoord/g,'vec4(0.)').replace(/\bfwidth\(/g,'abs(').replace(/\bdFd[xy]\(/g,'abs(');
  const TREE=`#define HIM\n`+still+LIT+`uniform mat4 joints[${J}];uniform vec3 lag[${J}];uniform float time,eye;uniform highp sampler2D book;uniform vec4 ball,range;attribute float id;
    // One tree: its three rows, its joint, where its foot is, how far it is for its size (m), how much of it is drawn by this set (fade).
    struct Tree{vec4 A,B,C;mat4 M;mat2 T;vec3 S,foot,mid,up;float K,far,m,px;vec2 fade;int j;bool out_;};
    Tree tree(){Tree t;int i=int(id+.5)*3;ivec2 q=ivec2(i%${DOTS},i/${DOTS});t.A=texelFetch(book,q,0);t.B=texelFetch(book,q+ivec2(1,0),0);t.C=texelFetch(book,q+ivec2(2,0),0);
      if(q.x>${DOTS-3}){t.B=texelFetch(book,ivec2((i+1)%${DOTS},(i+1)/${DOTS}),0);t.C=texelFetch(book,ivec2((i+2)%${DOTS},(i+2)/${DOTS}),0);}
      t.j=int(t.B.x+.5);t.M=modelMatrix*joints[t.j];t.K=length(t.M[1].xyz);t.up=t.M[1].xyz/t.K;float a=t.C.z*6.2832;t.T=mat2(cos(a),sin(a),-sin(a),cos(a));bool heap=t.B.y>7.5;t.S=vec3(t.B.z,t.A.w,t.B.z);t.foot=(t.M*vec4(t.A.xyz,1.)).xyz;t.mid=heap?t.foot:t.foot+t.up*t.A.w*.5*t.K;
      t.far=distance(t.mid,cameraPosition);t.m=t.far*sqrt((heap?1.:3.)/t.A.w);t.px=t.A.w*(heap?2.:1.)*t.K*eye/t.far;t.fade=vec2(smoothstep(range.x,range.y,t.m),smoothstep(range.z,range.w,t.m));   // come in, gone out again: where one set goes, dot by dot, the next one comes
      
      float R=(heap?1.3:.72)*t.A.w*t.K+2.;vec4 c=projectionMatrix*viewMatrix*vec4(t.mid,1.);t.out_=t.fade.x<=0.||t.fade.y>=1.||c.w<-R||abs(c.x)>c.w+R*(projectionMatrix[0][0]+1.)||abs(c.y)>c.w+R*(projectionMatrix[1][1]+1.);
      #ifdef NEARSIDE
      if(t.far-R>ball.w)t.out_=true;
      #else
      if(t.far+R<ball.w)t.out_=true;
      #endif
      return t;}
    vec3 sway(vec3 w,float up,float high,int j){float a=dot(w,vec3(.0021,.0010,.0017)),s=1./(1.+.10*high);return up*(vec3(.012,0.,-.008)*sin(time*2.*s+a)+vec3(.007,0.,.010)*cos(time*3.3*s+a*2.3)+lag[j]);}
    #ifdef HIM   // AIR (air.js): his moves (not for the trees on the plain: grove.js)
    ${giantAir.glsl}
    #else
    vec3 bow(vec3 a,vec3 b,float c,float d,float e,float f){return vec3(0.);}vec3 bowHeap(vec3 a,vec3 b,vec3 c,float d,float e){return vec3(0.);}vec3 stream(vec3 a,float b){return vec3(0.);}
    #endif
    vec3 leafy(float k,float tone){vec3 c=k>2.5&&k<5.5?mix(vec3(.018,.040,.019),vec3(.046,.078,.027),tone):mix(vec3(.022,.046,.014),vec3(.082,.108,.027),tone*tone*.6+tone*.4);if(tone>1.)c=mix(vec3(.105,.036,.016),vec3(.125,.082,.022),fract(tone));return c;}
    `;
  // What each piece of a crown is lit by: col: its colour, N: which way it looks, ao: how much it lies in the crown's own shade, s: whether the sun or the moon reaches it, thin: how much light comes through from behind.
  // (AIR: how much air lies before it and of which colour, told at its corners: enough for a leaf.)
  const AIR=`varying vec4 vAir;void airy(vec3 w){vec3 a=air(vec3(0.),w),b=air(vec3(1.),w);float k=1.-(b.g-a.g);vAir=vec4(a/max(k,1e-4),k);}\n`,LIGHT=`varying vec4 vAir;vec3 lightOn(vec3 col,vec3 N,vec3 V,float ao,float s,float thin,vec3 glow){float d=dot(N,sun),back=pow(max(0.,-dot(V,sun)),3.);
      return col*(sunCol*s*(max(0.,d*.82+.18)*mix(.45,1.,ao)+thin*(.22*max(0.,-d)+.55*back)*mix(.35,1.,ao))+(skyCol*mix(vec3(.74,.94,.56),vec3(1.),smoothstep(0.,.5,night))*(.62+.42*N.y)+vec3(.055,.065,.025)*day*(1.-N.y))*mix(.46,1.20,ao)*mix(1.25,1.,smoothstep(0.,.5,night))+(night>0.?glow*(.35+.65*ao):vec3(0.)));}
    uniform vec4 ball,lens;void side(){float R=length(vec3((gl_FragCoord.xy/lens.xy*2.-1.)*lens.zw,1.))/gl_FragCoord.w;
      #ifdef NEARSIDE
      if(R>ball.w)discard;
      #else
      if(R<ball.w)discard;
      #endif
    }
    void part(vec2 f){float n=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00583))));if(n>=f.x&&f.x<1.||n<f.y)discard;}\n`;
  const LEAF=(cards)=>`attribute vec4 corner,what,side;varying vec3 vW,vN,vT,vP,vGlow;varying vec2 vU;varying vec4 vI;
    // A card that turns to you: X, Y its ways; each leans its own way a little.
    void turn(vec3 D,float own,float roll,out vec3 X,out vec3 Y){vec3 q=fract(vec3(own*17.3,own*39.7,own*71.9))-.5;D=normalize(D+q*.85);X=normalize(cross(abs(D.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.),D));Y=cross(D,X);float c=cos(roll),s=sin(roll);vec3 x=X*c+Y*s;Y=Y*c-X*s;X=x;}\n`;
  const leafV=TREE+AIR+LEAF()+`void main(){Tree t=tree();if(t.out_){gl_Position=vec4(0.,0.,2.,1.);return;}
      float k=t.B.y,h=t.A.w;bool heap=k>7.5;vec3 p=position*t.S,n=normal;p.xz=t.T*p.xz;n.xz=t.T*n.xz;if(!heap)p.xz+=t.C.xy*position.y*abs(position.y)*h*.9;
      vec3 w=(t.M*vec4(t.A.xyz+p,1.)).xyz,N=normalize(mat3(t.M)*n);float up=heap?t.C.x:position.y*h;w+=sway(w,up,heap?11.:h,t.j)*t.K;w+=(heap?bowHeap(t.foot,t.up,p,t.S.x,t.C.z):bow(t.foot,t.up,max(0.,position.y),length(p.xz),h,t.C.z))*t.K;   // AIR
      float own=fract(dot(position,vec3(41.3,67.7,23.9))+t.C.z*7.),big=heap?pow(h/.9,.75):pow(h/3.,.62);if(corner.w<8.)w+=stream(t.foot,own)*big*t.K;/* AIR */vec3 at=w;
      if(corner.z>0.){vec3 X,Y;turn(normalize(cameraPosition-w),own,corner.w,X,Y);X*=corner.x;Y*=corner.y;float mine=fract(own*13.7)*.75;w+=(X+Y)*corner.z*big*t.K*smoothstep(1.4,5.5,distance(w,cameraPosition))*smoothstep(mine,mine+.25,t.fade.x*2.)*(1.-smoothstep(mine,mine+.25,t.fade.y*2.-1.));N=normalize(N+(X+Y)*.42);}
      vec3 from=heap?t.mid:t.foot+t.up*h*(k<2.5?.62:position.y)*t.K;float side0=smoothstep(-.75,.45,dot(normalize(at-from+sun*.01),sun)),s=lit(at+sun*t.S.x*t.K*(heap?.5:.62)+t.up*.3,3.)*mix(.30,1.,side0);
      vW=w;vN=N;vP=position*vec3(t.S.x,h,t.S.x);vU=what.xy;/* (Leaf by leaf the next set comes in, and only then this one goes: no crown is ever thin.) */vI=vec4(what.z*mix(.62,1.,t.C.w),what.w,s,own);vT=leafy(k,t.B.w)*(.80+.42*own);vGlow=night>0.?nightGlow(at,N):vec3(0.);airy(w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const leafF=`#define HIM\n`+world.glsl+LIGHT+`uniform sampler2D sheet;varying vec3 vW,vN,vT,vP,vGlow;varying vec2 vU;varying vec4 vI;
    void main(){side();vec3 N=normalize(vN),V=normalize(cameraPosition-vW),c;float a=1.,thin=1.;
      if(vI.y<.5){vec4 t=texture2D(sheet,vU);a=clamp((t.a-.5)/max(fwidth(t.a),.004)+.5,0.,1.);if(a<.12)discard;c=mix(vT*mix(.28,1.75,t.r),vec3(.085,.066,.044)*(.4+t.r),t.g*.8);thin=t.r*(1.-t.g);}
      else{vec4 g=grain(vP*vec3(5.,1.1,5.)),e=grain(vP*vec3(17.,4.,17.)+3.);N=normalize(N-g.xyz*.35-e.xyz*.3);c=mix(vec3(.050,.040,.031),vec3(.150,.130,.105),smoothstep(.25,.75,g.a*.6+e.a*.4));c=mix(c,vec3(.050,.072,.022),smoothstep(.45,.7,g.a*.5+.5*N.y)*.5);thin=0.;}
      gl_FragColor=vec4(show(mix(lightOn(c,N,V,vI.x,vI.z,thin,vGlow),vAir.rgb,vAir.a)),a);}`;

  // ---------- the pictures: each tree from VIEWS sides, at three heights ----------
  const VIEWS=8,RINGS=[-.21,.50,1.15],TILE=192,COLS=16,SHOTS=GROWN.length*VIEWS*RINGS.length,ROWS=Math.ceil(SHOTS/COLS),room=g=>g.kind===3?[1.35,1.35]:[g.wide*1.32,.56];
  const ROOM=`const vec2 room[${GROWN.length}]=vec2[${GROWN.length}](${GROWN.map(g=>`vec2(${(room(g)[0]/(g.kind===3?1:g.wide)).toFixed(4)},${room(g)[1].toFixed(4)})`).join()});const float ring[3]=float[3](${RINGS.map(v=>v.toFixed(3)).join()});
    // Half a picture, for a tree of half width r and height h, seen from so high: how wide, how high.
    vec2 frame(int k,int e,float r,float h){float w=r*room[k].x;return vec2(w,(k==8?w:h*room[k].y*cos(ring[e])+w*abs(sin(ring[e]))));}\n`;
  const snaps=[],board=()=>{const t=new THREE.WebGLRenderTarget(COLS*TILE,ROWS*TILE,{samples:8,depthBuffer:true,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});t.texture.anisotropy=4;return t;};
  const FINESETS=GROWN.map(g=>mesh(g,0)),COARSE=GROWN.map(g=>mesh(g,1));
  function snap(){const s=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),was=[renderer.getRenderTarget(),renderer.autoClear,renderer.getClearAlpha(),new THREE.Color()];renderer.getClearColor(was[3]);const ms=[];
    GROWN.forEach((g,k)=>{const n=VIEWS*RINGS.length,q=FINESETS[k].clone();q.setAttribute('id',new THREE.InstancedBufferAttribute(new Float32Array(Array.from({length:n},(_,i)=>i)),1));q.instanceCount=n;
      const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,alphaToCoverage:true,uniforms:{sheet:{value:sheet},what2:{value:0}},vertexShader:ROOM+`attribute float id;attribute vec4 corner,what,side;varying vec2 vU;varying vec4 vI;varying vec3 vN;
        void main(){int v=int(id+.5),e=v/${VIEWS};float a=float(v%${VIEWS})/${VIEWS}.*6.28319,l=ring[e],W=${(g.kind===3?1:g.wide).toFixed(4)};vec3 D=vec3(sin(a)*cos(l),sin(l),cos(a)*cos(l)),X=normalize(cross(vec3(0.,1.,0.),D)),Y=cross(D,X),p=position*vec3(W,1.,W)-vec3(0.,${g.kind===3?0:.5},0.),N=normalize(normal);
          float own=fract(dot(position,vec3(41.3,67.7,23.9)));if(corner.z>0.){vec3 q=fract(vec3(own*17.3,own*39.7,own*71.9))-.5,d=normalize(D+q*.85),x=normalize(cross(abs(d.y)>.95?vec3(1.,0.,0.):vec3(0.,1.,0.),d)),y=cross(d,x);float c=cos(corner.w),s=sin(corner.w);vec3 u=(x*c+y*s)*corner.x+(y*c-x*s)*corner.y;p+=u*corner.z*${[.333,.333,.50,1.05][g.kind].toFixed(4)};N=normalize(N+u*.42);}
          vec2 f=frame(${k},e,W,1.),t=vec2(dot(p,X),dot(p,Y))/f*.985;int n=${k*VIEWS*RINGS.length}+v;vec2 at=(vec2(float(n%${COLS}),float(n/${COLS}))+t*.5+.5)/vec2(${COLS}.,${ROWS}.);vU=what.xy;vI=vec4(what.zw,own,0.);vN=vec3(dot(N,X),dot(N,Y),dot(N,D));gl_Position=vec4(at*2.-1.,-dot(p,D)*.3,1.);}`,
        fragmentShader:`uniform sampler2D sheet;uniform float what2;varying vec2 vU;varying vec4 vI;varying vec3 vN;void main(){float a=1.;vec4 t=vec4(.5,1.,0.,1.);if(vI.y<.5){t=texture2D(sheet,vU);a=clamp((t.a-.5)/max(fwidth(t.a),.004)+.5,0.,1.);if(a<.12)discard;}
          gl_FragColor=vec4(what2>.5?normalize(vN)*.5+.5:vec3(mix(.28,1.75,t.r)*(.80+.42*vI.z)*.5,vI.x,vI.y>.5?1.:t.g*.6),a);}`});const x=new THREE.Mesh(q,m);x.frustumCulled=false;s.add(x);ms.push(m,q);});
    renderer.autoClear=true;renderer.setClearColor(0,0);for(const i of [0,1]){const t=board();for(const x of s.children)x.material.uniforms.what2.value=i;renderer.setRenderTarget(t);renderer.render(s,cam);
      /* MEMORY: only the picture stays: the board it was drawn on (each dot 8 times, with its depth: 504 MB on the card) is thrown away before the next one is made. */snaps.push({texture:t.texture});t.texture=new THREE.Texture();t.dispose();}renderer.setRenderTarget(was[0]);renderer.autoClear=was[1];renderer.setClearColor(was[3],was[2]);for(const x of ms)x.dispose();}
  snap();own.snapA={value:snaps[0].texture};own.snapN={value:snaps[1].texture};
  const cardV=TREE+AIR+ROOM+`varying vec3 vW,vT,vX,vY,vD,vGlow;varying vec4 vU,vI;varying vec2 vF;
    void main(){Tree t=tree();float h=t.A.w;int k=int(t.B.y+.5);if(t.B.y<7.5)t.fade.x*=smoothstep(${SMALL[0]}.,${SMALL[1]}.,t.px);if(t.out_||t.fade.x<=0.){gl_Position=vec4(0.,0.,2.,1.);return;}
      vec3 mid=t.mid+sway(t.mid,k==8?t.C.x:h*.55,k==8?11.:h,t.j)*t.K,D=normalize(cameraPosition-mid),L=transpose(mat3(t.M))*D/t.K;L.xz=transpose(t.T)*L.xz;float e0=asin(clamp(L.y,-1.,1.)),f=fract(atan(L.x,L.z)/6.28319+1.)*${VIEWS}.;int e=e0<.14?0:e0<.82?1:2;
      float a0=floor(f+.5),m=0.;vec3 X=normalize(cross(t.up,D)),Y=cross(D,X);vec2 F=frame(k,e,t.S.x,h);int n=(k*3+e)*${VIEWS};vec2 q=position.xy*.5+.5;q=q*.985+.0075;
      int i=n+int(mod(a0,${VIEWS}.));vU=vec4((vec2(float(i%${COLS}),float(i/${COLS}))+q)/vec2(${COLS}.,${ROWS}.),q);vec3 w=mid+(X*position.x*F.x+Y*position.y*F.y)*t.K;if(k<8)w.xz+=(mat3(t.M)*vec3(t.C.x,0.,t.C.y)).xz*(q.y*q.y-.25)*h*.6;
      w+=(k==8?bowHeap(t.mid,t.up,(X*position.x*F.x+Y*position.y*F.y),t.S.x,t.C.z):bow(t.foot,t.up,q.y,abs(position.x)*F.x*.6,h,t.C.z))*t.K;   // AIR
      float s=lit(mid+sun*t.S.x*t.K*1.1+t.up*h*t.K*.18,4.);vW=w;vX=X;vY=Y;vD=D;vF=t.fade;vI=vec4(mix(.62,1.,t.C.w),s,t.C.z,mix(.06,.38,smoothstep(5.,46.,t.px)));vT=leafy(t.B.y,t.B.w);vGlow=night>0.?nightGlow(mid,normalize(D+t.up)):vec3(0.);airy(w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const cardF=`#define HIM\n`+world.glsl+LIGHT+`uniform sampler2D snapA,snapN;varying vec3 vW,vT,vX,vY,vD,vGlow;varying vec4 vU,vI;varying vec2 vF;
    void main(){side();part(vec2(1.,vF.y));vec4 c=texture2D(snapA,vU.xy),q=texture2D(snapN,vU.xy);float a=clamp((c.a-vI.w-(1.08-vI.w)*max(0.,1.-vF.x*2.))/max(fwidth(c.a),.01)+.5,0.,1.);/* (it comes in from its thickest parts; a small one, blurred by its size, is taken whole) */if(a<.12)discard;c.rgb/=max(c.a,.05);vec3 n=q.rgb/max(q.a,.05)*2.-1.,N=normalize(vX*n.x+vY*n.y+vD*n.z);
      vec3 col=mix(vT*c.r*2.,vec3(.10,.085,.066)*(.5+c.r),c.b);float s=vI.y*mix(.30,1.,smoothstep(-.6,.45,dot(N,sun)));gl_FragColor=vec4(show(mix(lightOn(col,N,normalize(cameraPosition-vW),c.g*vI.x,s,(1.-c.b)*.8,vGlow),vAir.rgb,vAir.a)),a);}`;

  // ---------- one draw for each kind and set, before the ball's edge and behind it ----------
  const pairs=[],sets=[],make=(g,v,f,range,order,on)=>{const id=new THREE.InstancedBufferAttribute(new Float32Array(64),1);id.setUsage(THREE.DynamicDrawUsage);g.setAttribute('id',id);const l=[false,true].map(near=>{const like=()=>new THREE.ShaderMaterial({uniforms:{...own,range:{value:new V4(...range)}},defines:near?{NEARSIDE:1}:{},vertexShader:v,fragmentShader:f,side:THREE.DoubleSide,alphaToCoverage:true}),m=typeof giantFast==='undefined'?like():giantFast.one('trees'+(v===leafV)+range+near,like)/* FAST */,x=new THREE.Mesh(g,m);x.frustumCulled=false;x.renderOrder=order;x.userData.trees=true;x.visible=false;x.onBeforeRender=()=>{g.instanceCount=near?s.closeNow:s.now;};return x;}),s={g,on,ids:new Float32Array(1024),n:0,close:0,rest:new Float32Array(1024),r:0,lotA:[],lotB:[],q:0,/* LIGHT: kept lists, r, q: how many are in them */now:0,closeNow:0/* FAST: what is drawn, while the next is told bit by bit */};giant.group.add(l[0]);l[1].matrixAutoUpdate=l[1].matrixWorldAutoUpdate=false;pairs.push(l);sets.push(s);return s;};
  const HEAP=[[60,75],[230,280],[1700,2000]],fineSets=FINESETS.map((g,k)=>make(g,leafV,leafF,k<8?[-2,-1,...FINE]:[-2,-1,...HEAP[0]],1)),coarseSets=COARSE.map((g,k)=>make(g,leafV,leafF,k<8?[...FINE,...FAR]:[...HEAP[0],...HEAP[1]],1));
  const quad=()=>{const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);return q;},cards=make(quad(),cardV,cardF,[...FAR,1e8,1e9],1),heaps=make(quad(),cardV,cardF,[...HEAP[1],...HEAP[2]],1);

  // The balls of more-trees.js, and the bare cones, only where a tree is smaller than its picture is good for; those of the ancient trees behind their heaps.
  const patch=(m,l,frag)=>{const k=frag?'fragmentShader':'vertexShader';for(const [a,b] of l){if(!m[k].includes(a))console.error('giant: his plants have changed, trees.js does not find: '+a);m[k]=m[k].replace(a,()=>b);}m.needsUpdate=true;};
  patch(P.meshes[0].material,[['smoothstep(15.,32.,',`smoothstep(${SMALL[0]}.,${SMALL[1]}.,`],['b.kind<.5?mix(1.,.72,g):','b.kind<.5?1.-g:'],['mix(1.,.80,g));b.tone',`smoothstep(${HEAP[2][0]}.,${HEAP[2][1]}.,distance(c,cameraPosition)));b.tone`]]);
  for(const m of small){m.material.uniforms.eye=own.eye;patch(m.material,[['void main(){','uniform float eye;void main(){'],['float h=mix(12.,24.,own*own)*on;',`float h=mix(12.,24.,own*own)*on;h*=1.-smoothstep(${SMALL[0]}.,${SMALL[1]}.,h*1.15*eye/distance(w.xyz,cameraPosition));`]]);}
  // AIR: what hangs from his edges flows with his moves.
  Object.assign(P.meshes[3].material.uniforms,giantAir.U);patch(P.meshes[3].material,[['attribute vec4 from,how,rest;',giantAir.glsl+'attribute vec4 from,how,rest;'],['+lag[j]*v*v*1.4)*L*K;','+lag[j]*v*v*1.4+hang(p,down,normalize(mat3(M)*out0),v,L,own))*L*K;']]);
  // The wood of the ancient and the dead trees: bark in every size (rock.js).
  if(P.wood){P.wood.material.uniforms={...P.wood.material.uniforms,dotAt:o.cubes.U.dotAt};patch(P.wood.material,[['void main(){vec4 a=grain(vG','uniform float dotAt;'+giantRock.BARK+'void main(){vec4 a=grain(vG'],['float groove=smoothstep(.25,.62,a.a*.45+b.a*.35+c.a*.2);','vec3 g9;float groove=bark(vG.xzy*vec3(6.7,45.,6.7),distance(vW,cameraPosition)*dotAt,g9);n=normalize(normalize(vN)-g9.xzy*.8);']],true);}
  P.lots.forEach(l=>{l.high=0;});   // (so it draws neither the small balls nor its own stems any more)

  // ==================== 5. once a picture ====================
  // On the fine rock (skin.js) a tree stands somewhat higher or lower than on the far surface it was planted on: found out for those near you, a few at a time, the nearest first. The same for what hangs from an edge (vines, more-trees.js).
  let S0=0;const rows9=new Set()/* FAST: rows of the book that are to go to the card */,seats=o.seat?{done:new Uint8Array(count),at:0,late:0}:null,H=P.meshes[3].geometry.attributes,hung=H.from.array.slice(),loose=o.seat?Array.from({length:hung.length/4},(_,i)=>i).filter(i=>!H.rest.array[i*4+1]):[];
  // JOURNEY: no vine hangs before a place one climbs or glides back to (from afar they are right, from near each is a sheet some metres wide). how: which way it looks, how long, ..
  if(keep.some(q=>q[4]))for(let i=0;i<hung.length/4;i++){const o=i*4,x=hung[o],y=hung[o+1],z=hung[o+2],j=hung[o+3],l=abs(H.how.array[o+1]),by=(X,Y,Z,r)=>hypot(x-X,z-Z)<r&&y>Y-.7&&y-l<Y+.7;if(any(keepAt[j],x,z,2.2,q=>by(q[1],q[2],q[3],2.2))||any(reachAt[j],x,z,2.2,q=>by(q.x,q.y,q.z,2.2))){H.how.array[o+1]=0;H.how.needsUpdate=true;H.from.array[o]=hung[o]+1e-4;S0++;}}
  if(seats)for(const i of mine9)seats.done[i]=1;/* VET */
  function seat(ms){const t=performance.now();for(const l of near){if(l.d>42||performance.now()-t>ms)break;if(l.set)continue;let all=true;for(const i of l.ids){if(seats.done[i])continue;if(performance.now()-t>ms){all=false;break;}seats.done[i]=1;const q=i*12;if(table[q+5]>7.5)continue;const y=o.seat(l.j,[table[q],table[q+1],table[q+2]],[0,1,0]);if(y!==0){const y0=y===null?-.8:y;table[q+1]+=y0;book.image.data[q+1]=table[q+1];seats.late++;rows9.add(floor(q/4/DOTS));/* FAST */}}if(all)l.set=true;else break;}
    if(seats.late&&(S.wait-=1)<0){S.wait=12;seats.late=0;if(typeof giantFast!=='undefined'&&giantFast.on)for(const r of rows9)giantFast.rows(renderer,book,r,r+1);/* FAST: 4 MB else */else book.needsUpdate=true;rows9.clear();}
    // (a few of the vines at each picture, round and round, those near you)
    let some=false;for(let n=0;n<400&&loose.length;n++){const w=loose[seats.at=(seats.at+1)%loose.length],q=w*4,j=hung[q+3],e=back[j];if(H.from.array[q]!==hung[q]||sqrt((e.x-hung[q])**2+(e.y-hung[q+1])**2+(e.z-hung[q+2])**2)>42/* LIGHT: hypot makes a list each time */)continue;const f=H.how.array[q],nn=[sin(f),0,cos(f)],y=o.seat(j,[hung[q],hung[q+1],hung[q+2]],nn);if(y===null){H.how.array[q+1]=0;H.how.needsUpdate=true;H.from.array[q]=hung[q]+1e-4;some=true;continue;}   // (no rock there any more: it would hang in the air)
      H.from.array[q]=hung[q]+nn[0]*(y+.02)+1e-4;H.from.array[q+2]=hung[q+2]+nn[2]*(y+.02);some=true;if(performance.now()-t>ms*1.5)break;}
    if(some)H.from.needsUpdate=true;}
  const S={fine:0,coarse:0,cards:0,trees:count,look:0,wait:0},v=new V3(),back=[...Array(J)].map(()=>new V3()),inv=new M4(),near=[];
  const put=(s,i)=>{if(s.n===s.ids.length){const a=new Float32Array(s.n*2);a.set(s.ids);s.ids=a;}s.ids[s.n++]=i;};
  // Those that the edge of the near rock may touch come first (close: how many), so that the near picture is not asked for all of them.
  let hither=false,lot=null;const push=(s,i)=>{if(s.lots&&s.last!==lot){s.last=lot;s.lots[s.q++]=lot;}/* FAST */if(hither)put(s,i);else{if(s.r===s.rest.length){const a=new Float32Array(s.r*2);a.set(s.rest);s.rest=a;}s.rest[s.r++]=i;}};
  // eye: yours in his world; shown: how far the near rock goes; lens: as in look.js (giantGreen). Which tree belongs to which set is told anew ten times a second; how far each has gone over into the next, each tells itself.
  // FAST: a kind of tree of which none is in the picture is not drawn. (lots: where its trees stand.)
  const on9=typeof giantFast!=='undefined'&&giantFast.on,world9=new M4(),at9=new V3(),ofJoint=[];
  const inView=l=>{const T=giantFast.round;if(l.round!==T){l.round=T;let m=ofJoint[l.j];if(!m)m=ofJoint[l.j]={round:-1,m:new M4()};if(m.round!==T){m.round=T;m.m.multiplyMatrices(giant.group.matrixWorld,B.joints.value[l.j]);}at9.copy(l.at).applyMatrix4(m.m);l.seen=giantFast.there(at9.x,at9.y,at9.z,l.r*10+5);}return l.seen;};
  function view(eye,lens,dt){tell(eye,lens,dt);if(!on9||!S.first)return;for(let i=0;i<sets.length;i++){const s=sets[i];if(!s.lotsNow||!s.now)continue;let seen=false;for(const l of s.lotsNow)if(inView(l)){seen=true;break;}pairs[i][0].visible=s.outNow&&seen;pairs[i][0].userData.close=s.closeNow>0&&seen;}}
  function tell(eye,lens,dt){
    // FAST: bit by bit: some .6 ms a picture.
    own.lens.value.copy(lens);S.look-=dt;const bits=typeof giantFast!=='undefined'&&giantFast.on&&dt>0&&S.first,end=performance.now()+(bits?.6:1e9);if(!job){if(S.look>0){if(seats&&near.length)seat(bits?.6:1.2);return;}S.look=.1;S.first=true;job=told(eye9.copy(eye));}
    job.end=end;while(!job.next().done)if(performance.now()>end)return;job=null;
  }
  // LIGHT: his trees are sorted into the same lists each time, and no sum makes a list of its own (Math.hypot does; the comparing gives whole numbers): 125 to 330 KB less to throw away a picture.
  const eye9=new V3(),bulk=[];let job=null;function*told(eye){
    const g=giant.group.matrixWorld,X=B.joints.value,ball=own.ball.value.w,px=own.eye.value||1000,k9=px*10;
    for(let j=0;j<J;j++)back[j].copy(eye).applyMatrix4(inv.multiplyMatrices(g,X[j]).invert());
    for(const s of sets){s.n=s.r=s.q=0;s.out=false;s.lots=s.lotsNow===s.lotA?s.lotB:s.lotA;}let n9=0,b9=0;cards.out=heaps.out=true;
    for(const l of list){const e=back[l.j],x=e.x-l.at.x,y=e.y-l.at.y,z=e.z-l.at.z,d=sqrt(x*x+y*y+z*z)-l.r;if(d*SMALL[0]>7*px)continue;l.d=d;near[n9++]=l;}near.length=n9;
    yield;near.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);yield;
    // (Where all of a lot are so far away that they are pictures, none is asked by itself.)
    let k0=0;for(const l of near){if((k0+=l.ids.length)>64){k0=0;yield;}const e=back[l.j];lot=l;if(l.plain&&l.d*10*sqrt(3/l.high)>FAR[1]+6){bulk[b9++]=l.all;continue;}for(const i of l.ids){const q=i*12,h=table[q+3],k=table[q+5],heap=k>7.5,x=e.x-table[q],y=e.y-table[q+1]-(heap?0:h*.5),z=e.z-table[q+2],d=sqrt(x*x+y*y+z*z)*10,m=d*sqrt((heap?1:3)/h);
      const a=heap?HEAP[0]:FINE,b=heap?HEAP[1]:FAR,slack=6;hither=d<92+h*13;const out=d+(heap?1.3:.72)*h*10>ball-10;/* FAST: any of it behind the ball's edge? */if(m<a[1]+slack){push(fineSets[k],i);if(out)fineSets[k].out=true;}if(m>a[0]-slack&&m<b[1]+slack){push(coarseSets[k],i);if(out)coarseSets[k].out=true;}if(m>b[0]-slack){if(heap){if(m<HEAP[2][1])push(heaps,i);}else if(h*k9/d>SMALL[0]*.9)push(cards,i);}}}
    bulk.length=b9;for(const s of sets){s.close=s.n;for(let i=0;i<s.r;i++)put(s,s.rest[i]);s.lots.length=s.q;}
    {let n=cards.n;for(const a of bulk)n+=a.length;if(n>cards.ids.length){const a=new Float32Array(n+4096);a.set(cards.ids.subarray(0,cards.n));cards.ids=a;}for(const a of bulk){cards.ids.set(a,cards.n);cards.n+=a.length;}}
    yield;sets.forEach((s,i)=>{s.now=s.n;s.closeNow=s.close;s.outNow=s.out;s.lotsNow=s===cards||s===heaps?null:s.lots;s.lots=null;s.last=null;let id=s.g.attributes.id;if(id.array.length<s.n){id=new THREE.InstancedBufferAttribute(new Float32Array(s.ids.length),1);id.setUsage(THREE.DynamicDrawUsage);s.g.setAttribute('id',id);s.g._maxInstanceCount=undefined;/* FAST: as in meadow.js */}id.array.set(s.ids.subarray(0,s.n));id.clearUpdateRanges();id.addUpdateRange(0,s.n);id.needsUpdate=s.n>0;pairs[i][0].visible=s.n>0&&(s.out||typeof giantFast==='undefined'||!giantFast.on);pairs[i][0].userData.close=s.close>0;});
    S.fine=fineSets.reduce((a,s)=>a+s.n,0);S.coarse=coarseSets.reduce((a,s)=>a+s.n,0);S.cards=cards.n+heaps.n;
  }
  return {view,S,pairs,sheet,snaps,own,GROWN,table,list/* RIDE: veteran-ride-look.js */,small,kit:{still,LIT,LIGHT,AIR,TREE,leafV,leafF,cardV,cardF,FINESETS,own}};
};
