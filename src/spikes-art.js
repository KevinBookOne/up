'use strict';
// How the walls that stab look (spikes.js): four looks, chosen by the owner from docs/concepts/spike-wall, each set into the rock it stands on: an old stone plate, broken, in a bed of earth and wedges, rusty iron behind its holes; a creeper that has grown over the rock, thorns in its buds; burrs that sit in the cracks, all spines; cut canes with a wet mouth, a sharpened one in each.
// Everything in the patch's own metres first: [u: aside, v: up, w: out of the rock]; the rock's height under it is measured once (ground). Each patch is worked out twice, asleep and with its spikes out, corner by corner the same; the graphics card slides between the two. What its skin is like is drawn dot by dot (spikeSkin).
// spikeShape(q, far): the corners of one patch (pure, Node-tested), far: with fewer of them; spikeArt(scene, look, patches): one mesh, drawn in one go: of each patch in view the near or the far one; draw(): as they are now.
const spikeKinds={SHADE:0,EARTH:1,PLATE:2,IRON:3,HOLE:4,BARK:5,LEAF:6,BUD:7,THORN:8,BURR:9,SPINE:10,CANE:11,CUT:12,WET:13,STONE:14,STRAW:15};
const spikeGround=new WeakMap();
// (A little of it at each `yield`: on the giant it is made while one plays.)
function* spikeGrow(patch,far=false){
  const {sin,cos,PI,min,max,abs,floor,ceil,exp,sqrt,sign,round}=Math,TAU=2*PI,hypot=(a,b,c=0)=>sqrt(a*a+b*b+c*c),{rock,size}=patch,Z=spikeKinds,FX=patch.seed%2?1:-1,FY=patch.seed%4>1?1:-1;
  // Dice, another row of them for each part: so near and far are the same thing.
  const dice=k=>{let s=Math.imul(patch.seed*7919+k*7561+5,0x9E3779B1)|0;const r=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);r();r();return r;};
  const clamp=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);},mix=(a,b,k)=>a+(b-a)*k,mixv=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),mul=(a,k)=>a.map(v=>v*k);
  const plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],less=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
  const hash=(x,y,z=0)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z+patch.seed,1274126177);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,z=0)=>{const i=floor(x),j=floor(y),a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b);return mix(mix(hash(i,j,z),hash(i+1,j,z),s),mix(hash(i,j+1,z),hash(i+1,j+1,z),s),t);};

  // ---------- the rock under it ----------
  const MX=.95*size+.3,MY=1.05*size+.3,CELL=.07;let G=spikeGround.get(patch);
  if(!G){
    const nu=ceil(2*MX/CELL)+1,nv=ceil(2*MY/CELL)+1,a=new Float32Array(nu*nv),{c,U,W,N}=patch;G={nu,nv,a};
    if(rock)for(let j=0;j<nv;j++){if(j%4===3)yield;for(let i=0;i<nu;i++){
      const u=-MX+2*MX*i/(nu-1),v=-MY+2*MY*j/(nv-1),x=c[0]+U[0]*u+W[0]*v,y=c[1]+U[1]*u+W[1]*v,z=c[2]+U[2]*u+W[2]*v,b=i?a[j*nu+i-1]:j?a[(j-1)*nu]:0;let w=b;
      for(let k=0;k<6;k++){const d=rock(x+N[0]*w,y+N[1]*w,z+N[2]*w);if(!(abs(d)<3)){w=b;break;}w-=d*.95;if(abs(d)<.002)break;}
      a[j*nu+i]=abs(w)<.6?w:b;}}
    spikeGround.set(patch,G);
  }
  const {nu,nv}=G,look=H=>(u,v)=>{const x=clamp((u+MX)/(2*MX)*(nu-1),0,nu-1.001),y=clamp((v+MY)/(2*MY)*(nv-1),0,nv-1.001),i=floor(x),j=floor(y),a=x-i,b=y-j,q=j*nu+i;return (H[q]*(1-a)+H[q+1]*a)*(1-b)+(H[q+nu]*(1-a)+H[q+nu+1]*a)*b;},g=look(G.a);
  const out=(u,v,e=.07)=>unit([(g(u-e,v)-g(u+e,v))/(2*e),(g(u,v-e)-g(u,v+e))/(2*e),1]);
  // (Evened out: what is stiff lies on that.)
  const evened=(u,v,e)=>{let s=g(u,v)*2;for(let i=0;i<8;i++)s+=g(u+e*cos(i*PI/4),v+e*sin(i*PI/4));return s/10;};
  if(!G.e){const e=new Float32Array(nu*nv);for(let j=0;j<nv;j++){if(j%8===7)yield;for(let i=0;i<nu;i++)e[j*nu+i]=evened(-MX+2*MX*i/(nu-1),-MY+2*MY*j/(nv-1),.17);}G.e=e;}
  const even=look(G.e);
  const on=(u,v,h=0)=>{const w=g(u,v);return h?plus([u,v,w],out(u,v),h):[u,v,w];};

  // ---------- the corners ----------
  const pA=[],pB=[],nA=[],nB=[],cA=[],cB=[],how=[],qs=[],more=[],idx=[];let count=0;
  // One corner: its place and way out, asleep (a, na) and out (b, nb); kind; t: how far along it, ao: how open it lies, q: where on its skin, rad: how thick it is there (0: never made thicker), its colours, its dice.
  function put(a,b,na,nb,kind,t,ao,q,rad,ca,cb,die=0){pA.push(a[0],a[1],a[2]);pB.push(b[0],b[1],b[2]);nA.push(na[0],na[1],na[2]);nB.push(nb[0],nb[1],nb[2]);cA.push(ca[0],ca[1],ca[2]);cB.push(cb[0],cb[1],cb[2]);how.push(kind/255,clamp(t),clamp(ao));qs.push(q[0],q[1],q[2]);more.push(0,rad,die);return count++;}
  const tri=(a,b,c)=>{idx.push(a,b,c);},quad=(a,b,c,d)=>{idx.push(a,b,c,a,c,d);};
  // How open it lies: near the rock and turned to it: dark.
  const open=(a,n)=>clamp(.40+.50*min(1,max(0,a[2]-g(a[0],a[1]))/.10)+.22*n[2],.16,1);
  // The side X carried along a line of points, its other side, its way.
  function frames(p,ref=[.31,.17,1]){const F=[];let X=ref;for(let i=0;i<p.length;i++){const T=unit(less(p[min(p.length-1,i+1)],p[max(0,i-1)])),d=dot(X,T);X=plus(X,T,-d);if(hypot(...X)<.05)X=cross(T,abs(T[0])<.8?[1,0,0]:[0,1,0]);X=unit(X);F.push([X,cross(T,X),T]);}return F;}
  // Something round along points: A asleep, B out (or the same), rA, rB how thick. o: {kind, ca, cb: colour or (i) => colour, die, ao: times, t: [from, to], square: how angular, skip: every so many rings only, skin(i, c, s, along) -> q}.
  function tube(A,B,rA,rB,n,o){
    const m=A.length,F=frames(A),E=B===A?F:frames(B),die=o.die||0,R0=max(...rB),far_=typeof o.t==='function'?o.t:(t=>i=>mix(t[0],t[1],i/(m-1)))(o.t||[0,1]),col=(c,i)=>typeof c==='function'?c(i):c,rows=[];let l=0,last=-1;
    for(let i=0;i<m;i++){if(i)l+=hypot(...less(B[i],B[i-1]));if(o.skip>1&&i%o.skip&&i<m-1)continue;
      const a=max(0,i-1),b=min(m-1,i+1),sa=(rA[a]-rA[b])/(hypot(...less(A[b],A[a]))||1),sb=(rB[a]-rB[b])/(hypot(...less(B[b],B[a]))||1),first=count,ca=col(o.ca,i),cb=o.cb?col(o.cb,i):ca;
      for(let j=0;j<n;j++){const f=j/n*TAU,c=cos(f),s=sin(f);let k=1,nc=c,ns=s;if(o.square){const e=o.square;k=(abs(c)**e+abs(s)**e)**(-1/e);nc=sign(c)*abs(c)**(e-1);ns=sign(s)*abs(s)**(e-1);const h=hypot(nc,ns);nc/=h;ns/=h;}
        const da=[0,1,2].map(q=>F[i][0][q]*c+F[i][1][q]*s),db=E===F?da:[0,1,2].map(q=>E[i][0][q]*c+E[i][1][q]*s),wa=unit([0,1,2].map(q=>F[i][0][q]*nc+F[i][1][q]*ns+F[i][2][q]*clamp(sa,-3,3))),wb=E===F&&rA===rB?wa:unit([0,1,2].map(q=>E[i][0][q]*nc+E[i][1][q]*ns+E[i][2][q]*clamp(sb,-3,3))),a3=plus(A[i],da,rA[i]*k);
        put(a3,B===A&&rA===rB?a3:plus(B[i],db,rB[i]*k),wa,wb,o.kind,far_(i),o.lit?1:open(a3,wa)*(o.ao||1),o.skin?o.skin(i,c,s,l):[c*R0+die*3.1,s*R0+die*1.7,l+die*5],o.fixed?0:max(.0004,rB[i]),ca,cb,die);}
      if(last>=0)for(let j=0;j<n;j++){const e=(j+1)%n;quad(last+j,last+e,first+e,first+j);}last=first;}
    return last;
  }
  // Turned on a wheel: round axis d at o; rows: [how far from the axis, how far along it, kind, t, ao]; bend(angle, row) -> [more aside, more along]. move: how far it comes out.
  function turned(o,d,rows,n,c,die,{bend=null,move=0,ref=[.31,.17,1]}={}){
    const X=unit(plus(ref,d,-dot(ref,d))),Y=cross(d,X),first=count,m=rows.length,at=(k,j)=>{const a=j/n*TAU,[r,h]=rows[k],b=bend?bend(a,k):[0,0];return [r+b[0],h+b[1]];};
    for(let k=0;k<m;k++)for(let j=0;j<n;j++){const a=j/n*TAU,c0=cos(a),s0=sin(a),[r,h]=at(k,j),[r0,h0]=at(max(0,k-1),j),[r1,h1]=at(min(m-1,k+1),j),e=[0,1,2].map(i=>X[i]*c0+Y[i]*s0),l=hypot(r1-r0,h1-h0)||1,N=unit([0,1,2].map(i=>e[i]*(h1-h0)/l-d[i]*(r1-r0)/l)),q=plus(plus(o,e,r),d,h);
      put(q,move?plus(q,d,move):q,N,N,rows[k][2],rows[k][3],rows[k][4]*open(q,N),[c0,s0,h],0,Array.isArray(c[0])?c[k%c.length]:c,Array.isArray(c[0])?c[k%c.length]:c,die);}
    for(let k=0;k<m-1;k++)for(let j=0;j<n;j++){const e=(j+1)%n,a=first+k*n;quad(a+j,a+e,a+n+e,a+n+j);}return first;
  }
  // A broken stone: many planes, their edges worn round.
  function stone(c,s,N,r,col,kind=Z.STONE,flat=.75){
    const nu=far?6:9,nv=far?3:6,pl=Array.from({length:11},()=>[unit([r()*2-1,r()*2-1,r()*2-1]),.68+.32*r()]),X=unit(cross(N,[.3,1,.2])),Y=cross(N,X),sx=s*(.8+.5*r()),sy=s*(.75+.4*r()),die=r(),first=count;
    for(let j=0;j<=nv;j++)for(let i=0;i<nu;i++){const b=-1.15+(PI/2+1.15)*j/nv,a=i/nu*TAU,d=[cos(b)*cos(a),cos(b)*sin(a),sin(b)];let f=0,n=[0,0,0];for(const [q,k] of pl){const x=dot(q,d)/k;if(x>0){const y=x*x*x*x*x*x*x*x;f+=y*x;n=plus(n,q,y/k);}}const e=min(1.35,f**(-1/9)),l=[d[0]*e*sx,d[1]*e*sy,d[2]*e*s*flat],m=unit([n[0]/sx,n[1]/sy,n[2]/(s*flat)]),q=[0,1,2].map(k=>c[k]+X[k]*l[0]+Y[k]*l[1]+N[k]*l[2]),w=unit([0,1,2].map(k=>X[k]*m[0]+Y[k]*m[1]+N[k]*m[2]));put(q,q,w,w,kind,j/nv,open(q,w),[l[0]+die*7,l[1]+die*3,l[2]],0,col,col,die);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const e=(i+1)%nu,a=first+j*nu;quad(a+i,a+e,a+nu+e,a+nu+i);}
  }

  // ---------- what lies on the rock under it: its shade, earth ----------
  // A small picture: [how dark, how much earth, cracks]; the apron wears it.
  const SW=64,SH=64,shade=new Float32Array(SW*SH*3);
  function lay(u,v,r,dark,dirt=0,wide=.05,crack=0){const du=2*MX/(SW-1),dv=2*MY/(SH-1),R=r+wide+.03,i0=max(1,floor((u-R+MX)/du)),i1=min(SW-2,ceil((u+R+MX)/du)),j0=max(1,floor((v-R+MY)/dv)),j1=min(SH-2,ceil((v+R+MY)/dv));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=hypot(-MX+i*du-u,-MY+j*dv-v),k=1-clamp((d-r)/(wide+.02)),q=(j*SW+i)*3;shade[q]=max(shade[q],dark*k*k);shade[q+1]=max(shade[q+1],dirt*(1-clamp((d-r)/(wide*2.2+.03))));shade[q+2]=max(shade[q+2],crack*(1-clamp((d-r)/(wide*3+.05))));}}
  const apron=function*(){const ST=far?.2:.1,n=ceil(2*MX/ST),m=ceil(2*MY/ST),id=new Map(),seen=(u,v)=>{const i=round((u+MX)/(2*MX)*(SW-1)),j=round((v+MY)/(2*MY)*(SH-1));let s=0;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<SW&&y<SH){const q=(y*SW+x)*3;s=max(s,shade[q],shade[q+1],shade[q+2]);}}return s>.01;},
      P=(i,j)=>{const k=j*(n+1)+i;if(!id.has(k)){const u=-MX+2*MX*i/n,v=-MY+2*MY*j/m,a=on(u,v,.003),N=out(u,v);id.set(k,put(a,a,N,N,Z.SHADE,0,1,[i/n,j/m,0],0,[1,1,1],[1,1,1]));}return id.get(k);};
    for(let j=0;j<m;j++){if(j%5===4)yield;for(let i=0;i<n;i++)if(seen(-MX+2*MX*(i+.5)/n,-MY+2*MY*(j+.5)/m))quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1));}};
  // A fine root over the rock: from p, turned to a, so long.
  function root(r,p,a,len,r0,col=[.30,.24,.17]){const n=far?4:max(4,ceil(len/.03)),A=[],R=[],w=r()*9,die=r(),b=3+4*r();let u=p[0],v=p[1],h=p[2];for(let i=0;i<=n;i++){const x=i/n,y=g(u,v),k=max(0,1-x*3.2);A.push([u,v,y+r0*.5*(1-x)-(x>.99?.004:0)+(h-y)*k*k]);R.push(r0*(1-.85*x)*(1+.2*sin(i*2.1+w)));const e=a+.9*sin(x*b*2+w)*x;u+=cos(e)*len/n;v+=sin(e)*len/n;}tube(A,A,R,R,far?3:5,{kind:Z.STRAW,ca:col,die});}

  const LOOKS={
    // ==================== an old trap: a carved plate, let into the rock, broken; rusty iron spikes behind its holes ====================
    *trap(){
      const S=.4*size,UP=.080,cells=[],broken={'-1,-1':0,'0,-1':0,'1,-1':1,'1,0':1,'-1,0':2,'0,0':2,'-1,1':2,'0,1':3,'1,1':3,'-1,2':4,'0,2':4},r=dice(1),lean=Array.from({length:5},()=>[(r()-.5)*.022,(r()-.5)*.07,(r()-.5)*.07]),tone=Array.from({length:5},()=>.90+.18*r()),ST=[.53,.475,.375];
      const mid=lean.map((_,s)=>{const l=Object.keys(broken).filter(k=>broken[k]===s).map(k=>k.split(',').map(Number));return [0,1].map(i=>l.reduce((a,q)=>a+q[i],0)/l.length*S-(i?.2*size:0));});
      // The plate's face at x, y (not mirrored yet), on piece s.
      const top=(x,y,s)=>{const a=even(x*FX,y*FY)+UP+lean[s][0]+lean[s][1]*(x-mid[s][0])+lean[s][2]*(y-mid[s][1]),b=g(x*FX,y*FY)+.045;return (a+b+sqrt((a-b)**2+.0006))/2;};
      for(const key of Object.keys(broken))cells.push(key.split(',').map(Number));
      const n=far?16:40,first=count,R0=.072*sqrt(size),acc=[];
      for(const [i,j] of cells){
        const s=broken[i+','+j],cx=i*S,cy=j*S-.2*size,sides=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[a,b,broken[(i+a)+','+(j+b)]!==s]),h0=top(cx,cy,s),c=mul(ST,tone[s]*(.94+.1*hash(i+9,j+9))),die=hash(i+3,j+5,1),start=count;
        // Rows from the bottom of the hole to the foot of its side in the rock.
        const rows=far?[[0,R0*.95,-.05],[0,R0,-.004],[0,R0*1.16,0],[1,.6],[1,1],[2]]:[[0,R0*.93,-.055],[0,R0*.95,-.028],[0,R0,-.009],[0,R0*1.07,-.002],[0,R0*1.2,0],[1,.25],[1,.5],[1,.72],[1,.86],[1,.94],[1,1],[3],[2]];
        // (One row: a function of its own: that runs faster.)
        const row=q=>{for(let k=0;k<n;k++){
          const a=k/n*TAU,c0=cos(a),s0=sin(a),m=max(abs(c0),abs(s0)),rb=R0*1.2;let x,y;
          if(q[0]===0){x=c0*q[1];y=s0*q[1];}else{const f=q[0]===1?q[1]:1;x=mix(c0*rb,c0/m*S/2,f);y=mix(s0*rb,s0/m*S/2,f);}
          const X0=cx+x,Y0=cy+y,gap=.009+.016*noise(X0*9+3,Y0*9,5);let d=1;const e=[];
          for(const [p,q_,o] of sides)if(o){const t=S/2-gap-(x*p+y*q_);if(t<0){x+=p*t;y+=q_*t;}e.push([p,q_,max(0,t)]);}
          // (Corners are worn round.)
          const RC=.024+.030*hash(i+5,j+5,2);for(const [p,q_,t] of e)d=min(d,t);const ex=e.filter(k=>k[2]<RC);if(ex.length>1&&ex[0][0]*ex[1][0]+ex[0][1]*ex[1][1]===0){const a1=RC-ex[0][2],a2=RC-ex[1][2],l=hypot(a1,a2);d=max(0,RC-l);if(l>RC){const k=1-RC/l;x-=ex[0][0]*a1*k+ex[1][0]*a2*k;y-=ex[0][1]*a1*k+ex[1][1]*a2*k;}}
          let X=cx+x,Y=cy+y;if(q[0]){const k=q[0]===1?q[1]:1;X+=(noise(X0*13,Y0*13,7)-.5)*.018*k;Y+=(noise(X0*13,Y0*13,8)-.5)*.018*k;}
          const T=top(X,Y,s),edge=max(0,1-d/.026),chip=.034*ease(.50,.62,noise(X*15,Y*15,9))*ease(.040,.004,d)*ease(.35,.6,noise(X*4,Y*4,11)),face=T-.013*edge*edge*edge-chip;let w;
          if(q[0]===0){const plane=T;w=max(plane+q[2],min(plane-.004,g(X*FX,Y*FY)+.010));}else if(q[0]===1)w=face;else if(q[0]===3)w=mix(face,g(X*FX,Y*FY)-.03,.45);else w=g(X*FX,Y*FY)-.05;
          const P=[X*FX,Y*FY,w],dark=q[0]===0?clamp(1+q[2]*19,.0,1):q[0]===1?1-.55*edge*edge*(1-ease(0,.02,d)*.6):q[0]===3?.35:.12;
          put(P,P,[0,0,1],[0,0,1],Z.PLATE,q[0]===1?ease(.10,0,d):0,dark,[(X-cx)*FX/size,(Y-cy)*FY/size,die],0,c,c,die);}};
        for(const [k,q] of rows.entries()){if(k%3===2)yield;row(q);}
        for(let k=0;k<rows.length-1;k++)for(let m=0;m<n;m++){const e=(m+1)%n,a=start+k*n;quad(a+m,a+e,a+n+e,a+n+m);}
        acc.push([start,rows.length]);yield;
      }
      for(const [i,j] of cells)for(const [a,b] of [[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5],[.5,.5],[-.5,-.5],[.5,-.5],[-.5,.5]])lay((i+a)*S*FX,((j+b)*S-.2*size)*FY,.15*size,.93,1,.03);
      // Its faces tell the way out of it; pieces that hold together share it.
      {const key=new Map(),N=[],of=new Int32Array(count-first);for(let i=first;i<count;i++){if(i%1500===0)yield;const k=(round(pA[i*3]*700)+4096)*67108864+(round(pA[i*3+1]*700)+4096)*8192+round(pA[i*3+2]*700)+4096;if(!key.has(k)){key.set(k,N.length);N.push([0,0,0]);}of[i-first]=key.get(k);}
        const P=i=>[pA[i*3],pA[i*3+1],pA[i*3+2]],turn=FX*FY;for(let t=0;t<idx.length;t+=3){if(t%6000===0)yield;const a_=idx[t];if(a_<first)continue;const [a,b,c]=[idx[t],idx[t+1],idx[t+2]];const m=cross(less(P(c),P(a)),less(P(b),P(a)));for(const i of [a,b,c]){const q=N[of[i-first]];for(let k=0;k<3;k++)q[k]+=m[k]*turn;}}
        for(let i=first;i<count;i++){if(i%1500===0)yield;const m=unit(N[of[i-first]]);for(let k=0;k<3;k++)nA[i*3+k]=nB[i*3+k]=m[k];}}
      yield;
      // Iron in the holes: a worn collar, a pit, a forged spike.
      const IR=[1,1,1],r2=dice(2);
      for(const [i,j] of cells){yield;
        const s=broken[i+','+j],x=i*S,y=j*S-.2*size,u=x*FX,v=y*FY,e=.05,w=top(x,y,s),d=unit([(top(x-e,y,s)-top(x+e,y,s))/(2*e)*FX,(top(x,y-e,s)-top(x,y+e,s))/(2*e)*FY,1]),o=[u,v,w],X=unit(cross(d,[.2,1,.1])),Y=cross(d,X),die=r2(),has=r2(),from=r2()*TAU,bent=r2()*TAU,hang=(r2()-.5)*.08,turn=(r2()-.5)*.5;
        {const f=-.046,m=far?6:14,c=put(plus(o,d,f),plus(o,d,f),d,d,Z.HOLE,0,1,[0,0,0],0,IR,IR),b=count;for(let k=0;k<m;k++){const a=k/m*TAU,q=plus(plus(plus(o,X,cos(a)*R0),Y,sin(a)*R0),d,f);put(q,q,d,d,Z.HOLE,1,1,[0,0,0],0,IR,IR);}for(let k=0;k<m;k++)tri(c,b+k,b+(k+1)%m);}
        if(has>.26){const arc=has<.45?.62+.2*die:1,m=far?8:ceil(26*arc),q=far?4:6,b=count,Rm=R0*1.30;for(let k=0;k<=m;k++)for(let l=0;l<q;l++){const a=from+k/m*arc*TAU,f=l/q*TAU,e_=[0,1,2].map(z=>X[z]*cos(a)+Y[z]*sin(a)),end=arc<1&&(k===0||k===m)?.35:1,wob=1+.10*sin(a*3+die*9),p=plus(plus(o,e_,Rm+cos(f)*.0150*end*wob),d,-.001+min(.55,sin(f))*.0120*end),N=unit(plus(mul(e_,cos(f)*(sin(f)>.5?.25:1)),d,max(.1,sin(f))));put(p,p,N,N,Z.IRON,.25,.55+.45*max(0,N[2]),[p[0],p[1],p[2]+die],0,IR,IR,die);}
          for(let k=0;k<m;k++)for(let l=0;l<q;l++){const e_=(l+1)%q,a=b+k*q;quad(a+l,a+e_,a+q+e_,a+q+l);}}
        // (Its point just looks out of the hole; then it stands half a metre before it.)
        const LEN=.64,OUT=.56,tip=-.012,ts=far?[0,.08,.3,1]:[0,.02,.06,.13,.22,.34,.5,.72,1],ax=unit(plus(plus(d,X,hang*cos(bent)),Y,hang*sin(bent))),A=[],R=[];for(const t of [...ts].reverse()){A.push(plus(plus(o,ax,tip-t*LEN),X,.010*(1-t)**6*cos(bent)));R.push((t<.5?.0016+.046*(t/.5)**.62:mix(.0476,.052,(t-.5)/.5))*(1+.02*sin(t*9+die*9)));}
        const B=A.map(p=>plus(p,ax,OUT)),m=A.length,red=i=>{const t=1-ts[m-1-i];return mixv(IR,[.72,.34,.26],ease(.25,.5,t)*ease(.80,.58,t)*.7);};tube(A,B,R,R,far?4:12,{kind:Z.IRON,square:5,ca:IR,cb:red,die,lit:true,fixed:true,t:i=>1-ts[m-1-i],skin:(i,c,s_,l)=>[c*.04+turn,s_*.04,l+die*3]});
      }
      // ---------- its bed: earth pressed in round it, wedges, broken pieces ----------
      const way=[[-1.5,-1.5],[1.5,-1.5],[1.5,1.5],[.5,1.5],[.5,2.5],[-1.5,2.5]],line=[];way.forEach((a,k)=>{const b=way[(k+1)%way.length],l=hypot(b[0]-a[0],b[1]-a[1]),m=round(l/(far?.25:.115));for(let i=0;i<m;i++)line.push([mix(a[0],b[0],i/m)*S,mix(a[1],b[1],i/m)*S-.2*size,(b[1]-a[1])/l,-(b[0]-a[0])/l]);});
      const L=line.length,side=line.map((_,i)=>{let x=0,y=0;for(let k=-2;k<=2;k++){const q=line[(i+k+L)%L];x+=q[2];y+=q[3];}const l=hypot(x,y)||1;return [x/l,y/l];}),bed=far?[[-.012,.72,1],[.05,.55,1],[1,0,0]]:[[-.014,.74,1],[.012,.66,1],[.22,.56,1],[.45,.34,.95],[.72,.12,.6],[1,.0,0]],b0=count,widths=[];
      const near=(x,y)=>{let b=0,m=9;for(const [i,j] of cells){const d=hypot(x-i*S,y-j*S+.2*size);if(d<m){m=d;b=broken[i+','+j];}}return b;};
      for(const [i,[x,y]] of line.entries()){if(i%12===0)yield;const [nx,ny]=side[i],wide=(.07+.13*noise(i*.31,2,3)+.05*noise(i*.9,4,3))*(.7+.3*size),z=top(x,y,near(x,y))-g(x*FX,y*FY);widths.push(wide);
        bed.forEach(([k,h,a],q)=>{const X=x+nx*(k<0?k:k*wide),Y=y+ny*(k<0?k:k*wide),u=X*FX,v=Y*FY,p=[u,v,g(u,v)+.004+max(0,z)*h*(.8+.5*noise(X*17,Y*17,4))];put(p,p,[0,0,1],[0,0,1],Z.EARTH,a,q<1?.35:.5+.5*min(1,k+.1),[0,0,0],0,[1,1,1],[1,1,1],0);});
        lay(x*FX,y*FY,.045,.62,.9,.10,1);}
      const Q=bed.length;for(let i=0;i<L;i++)for(let q=0;q<Q-1;q++){const e=(i+1)%L;quad(b0+i*Q+q,b0+e*Q+q,b0+e*Q+q+1,b0+i*Q+q+1);}
      yield;for(let i=0;i<L;i++)for(let q=0;q<Q;q++){if(q===0&&i%16===15)yield;const k=b0+i*Q+q,P=j=>[pA[j*3],pA[j*3+1],pA[j*3+2]],a=b0+((i+1)%L)*Q+q,b=b0+((i-1+L)%L)*Q+q,c=q<Q-1?k+1:k,d=q?k-1:k;let N=unit(cross(less(P(a),P(b)),less(P(c),P(d))));if(N[2]<0)N=mul(N,-1);for(let m=0;m<3;m++)nA[k*3+m]=nB[k*3+m]=N[m];}
      const r3=dice(3);for(let k=0;k<(far?14:38);k++){if(k%4===0)yield;const i=floor(r3()*L),[x,y]=line[i],[nx,ny]=side[i],o=.016+.10*r3()**1.6,s=(.018+.040*r3()**2)*(k%7?1:1.5),u=(x+nx*o)*FX,v=(y+ny*o)*FY,N=out(u,v),t=.82+.34*r3(),h=top(x,y,near(x,y))-g(x*FX,y*FY);stone([u,v,g(u,v)+max(0,h)*.56*clamp(1-o/widths[i])**1.3-s*.12],s,unit(plus(N,[nx*FX*.5,ny*FY*.5,0],r3())),r3,k%4?[t,t*.98,t*.95]:mul([1.25,1.12,.9],t));lay(u,v,s,.5,.6,.03);}
      // The missing corner: a bed of rubble, a piece of the plate still in it.
      for(let k=0;k<(far?5:13);k++){if(k%4===0)yield;const x=S*(1+(r3()-.5)*.8),y=S*(2+(r3()-.5)*.8)-.2*size,s=(.022+.05*r3()**1.5)*(k?1:1.5),u=x*FX,v=y*FY,t=.9+.3*r3();stone([u,v,g(u,v)+s*.15],s,out(u,v),r3,k%3?[t,t*.97,t*.92]:mul([1.35,1.2,.95],t),Z.STONE,.6);lay(u,v,s*1.2,.6,1,.06,.6);}
      // Iron cramps hold it in the rock.
      for(const [a,k] of [[.13,0],[.36,1],[.62,2],[.86,3]]){yield;const i=floor(a*L),[x,y]=line[i],[nx,ny]=side[i],s=near(x,y),die=r3(),A=[],R=[];for(const [o,h] of [[-.085,-.02],[-.083,.008],[-.05,.010],[-.012,.009],[.016,.86],[.046,.50],[.070,.22],[.085,-.25]]){const X=x+nx*o*size,Y=y+ny*o*size,u=X*FX,v=Y*FY,z=top(x+nx*min(o,0),y+ny*min(o,0),s);const b=g(u,v);A.push([u,v,o<0?z+h:h<0?b-.03:mix(b+.010,z+.006,h)]);R.push(.0105);}tube(A,A,R,R,far?4:8,{kind:Z.IRON,square:6,ca:IR,die,t:[.3,.3],fixed:true});}
    },

    // ==================== a creeper that has grown over the rock; a long thorn in each of its buds ====================
    *vines(){
      const BR=[.31,.25,.15],GR=[.30,.37,.13],K2=.04,tu=ceil(2*MX/K2)+1,tv=ceil(2*MY/K2)+1,T=new Float32Array(tu*tv).fill(-9),stems=[],r=dice(1),a_=(a,b)=>a+(b-a)*r();
      const over=(u,v)=>{const i=round((u+MX)/K2),j=round((v+MY)/K2);return i<0||j<0||i>=tu||j>=tv?-9:T[j*tu+i];};
      function laid(p,R){p.forEach(([u,v,w],q)=>{const e=R[q],k=ceil((e+.01)/K2),i=round((u+MX)/K2),j=round((v+MY)/K2);for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++){const x=i+a,y=j+b,d=hypot(x*K2-MX-u,y*K2-MY-v);if(x>=0&&y>=0&&x<tu&&y<tv&&d<e+.016){const z=w+sqrt(max(0,e*e-d*d))*.8;if(z>T[y*tu+x])T[y*tu+x]=z;}}const gap=max(0,w-e-g(u,v));lay(u,v,e*.8,.86*exp(-gap/.10)*min(1,e/.016+.25),.55,.022+e*1.5,.5);});}
      // One stem along points [u, v]: on the rock and over what lies there; it comes out of a crack and ends in one.
      function stem(l,r0,r1,o={}){const n=l.length,R=l.map((_,i)=>{const x=i/(n-1);return max(.0018,(r0+(r1-r0)*x**.9)*(1+.09*sin(i*1.1+r0*900)+.07*sin(i*2.7))*(1+(o.foot?.7*exp(-i/1.6):0))*(x>.9&&!o.blunt?mix(1,.25,(x-.9)/.1):1));}),h=l.map(([u,v],i)=>max(g(u,v)+R[i]*.62,over(u,v)+R[i]*.55)),w=h.slice();
        if(o.from!==undefined){w[0]=h[0]=o.from;}else{w[0]=h[0]=g(...l[0])-R[0]*1.6;w[1]=h[1]=g(...l[1])+R[1]*.1;}
        for(let k=0;k<4;k++)for(let i=1;i<n-1;i++)w[i]=max(h[i],(w[i-1]+w[i+1])/2);w[n-1]=g(...l[n-1])-.003;w[n-2]=min(w[n-2],g(...l[n-2])+R[n-2]+.004);
        const p=l.map(([u,v],i)=>[u,v,w[i]]);laid(p,R);const s={p,R,die:r(),old:o.old||0,len:0,main:!!o.main};stems.push(s);return s;}
      const smooth=(c,ds)=>{const l=[];for(let i=0;i<c.length-1;i++){const p0=c[max(0,i-1)],p1=c[i],p2=c[i+1],p3=c[min(c.length-1,i+2)],m=max(3,round(hypot(p2[0]-p1[0],p2[1]-p1[1])/ds));for(let k=0;k<m+(i===c.length-2?1:0);k++){const t=k/m;l.push([0,1].map(q=>.5*(2*p1[q]+(p2[q]-p0[q])*t+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*t*t+(3*p1[q]-p0[q]-3*p2[q]+p3[q])*t**3)));}}return l;};
      const paths=[[[-.80,-.86],[-.42,-.3],[-.5,.15],[-.1,.5],[-.2,1.0]],[[.84,-.70],[.42,-.42],[.12,-.05],[.35,.4],[.2,.96]],[[-.92,.30],[-.4,.42],[.05,.18],[.45,.12],[.93,.34]],[[-.34,-1.0],[-.05,-.5],[-.3,-.1],[.05,.25],[.66,.84]],[[.37,-1.03],[.2,-.6],[.6,-.1],[.5,.55],[.74,.98]]];
      for(const [i,c] of paths.entries()){yield;const w=a_(0,9),k=a_(5,8);const l=smooth(c.map(([u,v])=>[u*FX*size,v*FY*size]),.046*max(1,size*.8)).map(([u,v],q)=>[u+.020*sin(q*.31*k/5+w)+.008*sin(q*.9+w*2),v+.018*sin(q*.27*k/5+w*3)+.008*sin(q*.8+w)]);stem(l,(.040-.004*i)*(.75+.25*size),.010,{foot:true,old:1-.12*i,main:true});}
      // Younger ones out of them, each its own way.
      const mains=stems.slice();for(let k=0;k<round(13*size*size);k++){if(k%3===0)yield;const s=mains[floor(r()*mains.length)],i=3+floor(r()*(s.p.length-10)),d=less(s.p[i+1],s.p[i]);let a=Math.atan2(d[1],d[0])+(r()<.5?-1:1)*a_(.45,1.2),[u,v]=s.p[i];const n=floor(a_(8,19)),l=[],w=a_(0,9),e=a_(1.5,4);for(let q=0;q<n;q++){l.push([u,v]);const f=max(abs(u)/(.94*size),abs(v)/(1.04*size));a+=.30*sin(q*.13*e+w)+(f>.85?.5*sin(Math.atan2(-v,-u)-a):0);u+=cos(a)*.046;v+=sin(a)*.046;}stem(l,a_(.0075,.013),.0024,{from:s.p[i][2],old:a_(0,.35)});}
      // Two of the old ones have another wound round them.
      for(const k of [0,3]){yield;const s=mains[k],F=frames(s.p),n=s.p.length-6,p=[],R=[],ph=a_(0,6);for(let q=2;q<n*2;q++){const i=min(n,floor(q/2)),f=q/2-i,c=mixv(s.p[i],s.p[i+1],f),a=ph+q*.34+.5*sin(q*.3),e=.0095*(1-.5*q/n/2),b=s.R[i]*.88+e*.8,P=plus(plus(c,F[i][0],cos(a)*b),F[i][1],sin(a)*b);P[2]=max(P[2],g(P[0],P[1])+e*.3);p.push(P);R.push(q<5?e*.4*(q-1):q>n*2-4?e*.3:e);}stems.push({p,R,die:r(),old:.3,main:false});}
      const col=s=>{const c=mixv(GR,BR,clamp(s.old*.85+.15*s.die));return i=>mul(c,.9+.2*hash(i,floor(s.die*99)));};
      for(const s of stems){yield;const big=s.R[2]>.016;tube(s.p,s.p,s.R,s.R,far?(big?5:3):big?10:6,{kind:Z.BARK,ca:col(s),die:s.die,skip:far?3:1,ao:1,t:[s.old,s.old]});}
      // Fine roots hold on to the rock.
      const r5=dice(5);for(let k=0;k<(far?0:round(46*size));k++){if(k%10===0)yield;const s=mains[k%5],i=1+floor(r5()*(s.p.length-3)),d=less(s.p[i+1],s.p[i]);root(r5,plus(s.p[i],[0,0,-s.R[i]*.5]),Math.atan2(d[1],d[0])+(k%2?1:-1)*(.6+r5()),.07+.17*r5(),.0030+.0022*r5());}
      // Tendrils: springs of thin wood.
      const r6=dice(6);if(!far)for(let k=0;k<8;k++){const s=stems[floor(r6()*stems.length)],i=2+floor(r6()*(s.p.length-4)),c=s.p[i],ax=unit([r6()*2-1,r6()*2-1,.5+r6()]),X=unit(cross(ax,[.3,1,.2])),Y=cross(ax,X),A=[],R=[],m=26,ra=.010+.010*r6();for(let q=0;q<m;q++){const a=max(0,q-7)*.72,e=ra*min(1,max(0,q-7)/5)*(1-.4*q/m);A.push(plus(plus(plus(c,ax,q<7?q*.008:.056+(q-7)*.0042),X,cos(a)*e),Y,sin(a)*e));R.push(.0020*(1-.6*q/m));}tube(A,A,R,R,4,{kind:Z.BARK,ca:[.36,.40,.16],die:r6(),t:[0,0]});}
      // ---------- its buds: each old stem has twelve, a thorn in each ----------
      const r7=dice(7),REST=.045;for(const s of mains){const n=s.p.length,F=frames(s.p);for(let m=1;m<=12;m++){if(m%4===0)yield;
        const i=min(n-3,max(2,round(m/12.6*(n-1)))),o=s.p[i],d=out(o[0],o[1]),t=F[i][2],sd=unit(cross(d,t)),sg=m%2?1:-1,a=.05+.40*r7(),b=(r7()-.5)*.6,v=unit(plus(plus(mul(d,.95),sd,sg*a),t,b)),die=r7(),L0=.040+.016*r7(),W0=.0115+.0030*r7(),foot=plus(o,v,s.R[i]*.72),show=m%2?.050+.022*r7():.026+.012*r7(),len=(m%2?.05:.004)+.3+.2*r7();
        // The bud: thick below, its leaves closed over the thorn; they give way as it comes.
        {const ks=far?[0,.45,1]:[0,.15,.38,.64,.88,1],A=ks.map(k=>plus(foot,v,L0*k)),RA=ks.map(k=>k<.01?W0*.75:k>.99?.0035:W0*(.62+.52*sin(PI*k**.8))*(1-.25*k)),B=ks.map(k=>plus(foot,v,L0*k*1.1)),RB=ks.map((k,q)=>k>.9?.0125:RA[q]*(1.05+.25*k));tube(A,B,RA,RB,far?4:6,{kind:Z.BUD,ca:i_=>mixv([.28,.33,.12],[.66,.13,.085],ease(.15,.75,ks[i_])),die,skin:(q,c,s_)=>[c,s_,ks[q]],ao:1.25});}
        const N=far?5:8,line=(from,len,ra)=>{const A=[],R=[];for(let q=0;q<=N;q++){const x=q/N;A.push(plus(plus(plus(foot,v,from+len*x),t,len*.28*x*x),[0,-1,0],len*.05*x*x));R.push(ra*(1-x)**.72*(1+.7*exp(-x*len*55))+.0006);}return [A,R];},[A,RA]=line(L0*.55,L0*.45+show,.0066),[B,RB]=line(L0*.35,len+REST,.0150),c0=i_=>mixv([.60,.085,.06],[1.05,.90,.66],ease(.50,.95,i_/N)),c1=i_=>{const x=i_/N;return x<.5?mixv([.48,.10,.06],[.80,.42,.22],ease(.05,.5,x)):mixv([.80,.42,.22],[1.1,.98,.76],ease(.5,.85,x));};
        tube(A,B,RA,RB,far?4:6,{kind:Z.THORN,ca:c0,cb:c1,die,ao:1.3});}}
      // Prickles all along every stem, off its outline: red, pale at the tip: this one stings.
      const r10=dice(10);for(const s of stems){if(s.R[2]<.0055)continue;yield;const F=frames(s.p),n=s.p.length,m=round((n-5)*(far?.45:s.main?1.15:.8));for(let k=0;k<m;k++){const i=2+floor(r10()*(n-5)),a=r10()*TAU,[X,Y,T]=F[i],e=[0,1,2].map(q=>X[q]*cos(a)+Y[q]*sin(a)),die=r10();if(e[2]<-.25)continue;const l=(.012+.014*die)*(s.main?1.15:.85),w=.0034+.0016*die,v=unit(plus(e,T,-.35)),o=plus(s.p[i],e,s.R[i]*.90),sd=unit(cross(v,T)),up=cross(sd,v),b=count;
        for(const [x,g_,c] of [[0,1,[.46,.12,.07]],[.5,.45,[.70,.15,.09]],[1,.04,[1.05,.88,.62]]])for(let j=0;j<3;j++){const f=j/3*TAU,N=unit(plus(plus(mul(sd,cos(f)),up,sin(f)),v,.2)),p=plus(plus(plus(o,v,l*x),T,-l*.25*x*x),N,w*g_);put(p,p,N,N,Z.THORN,x,1,[cos(f)*.003,sin(f)*.003,l*x+die],w*g_,c,c,die);}
        for(let q=0;q<2;q++)for(let j=0;j<3;j++){const u=(j+1)%3;quad(b+q*3+j,b+q*3+u,b+q*3+3+u,b+q*3+3+j);}}}
      // ---------- leaves, each on its stalk ----------
      const r8=dice(8),young=stems.filter(s=>!s.main&&s.R[2]<.02);for(let k=0;k<round(66*min(1.6,size*size));k++){if(k%5===0)yield;
        const s=k%5<2?mains[k%mains.length]:young[floor(r8()*young.length)],n=s.p.length,i=min(n-3,2+floor(r8()*(n-4))),o=s.p[i],d=out(o[0],o[1]),t=unit(less(s.p[i+1],s.p[i])),sd=unit(cross(d,t)),sg=k%2?1:-1,die=r8(),L1=.085+.065*r8(),W1=L1*(.36+.08*r8()),st=.030+.035*r8();
        const dir=unit(plus(plus(plus(mul(sd,sg),t,(r8()-.3)*1.0),[0,-1,0],.55),d,.25+.3*r8())),q1=plus(plus(o,sd,sg*s.R[i]*.7),d,s.R[i]*.5),q2=plus(plus(q1,d,st*.75),dir,st*.5),nose=plus(q2,dir,.01),curve=[0,.35,.7,1].map(x=>plus(plus(mixv(q1,q2,x),d,.25*st*sin(PI*x)),[0,0,0]));
        const back=unit(plus(plus(dir,d,.55),[0,-1,0],-.25)),c=mul(mixv([.225,.385,.125],[.33,.39,.115],r8()**1.6),.72+.45*r8()),cu=.25+.5*r8(),tw=(r8()-.5)*.9;
        if(!far)tube(curve,curve,[.0030,.0021,.0019,.0022],[.0030,.0021,.0019,.0022],4,{kind:Z.BARK,ca:[.40,.34,.14],die,t:[0,0]});
        const X=far?[-1,0,1]:[-1,-.5,0,.5,1],Y=far?[0,.5,1]:[0,.16,.36,.58,.8,1],blade=(D,lift)=>{const P=[],S_=unit(plus(cross(D,d),d,tw)),M=unit(cross(S_,D)),m=M[2]<0?mul(M,-1):M;for(const y of Y)for(const x of X)P.push(plus(plus(plus(q2,D,L1*(y-.02)),S_,x*W1),m,L1*(.16*abs(x)*(1-.5*y)-cu*.42*y*y+.05*sin(y*9+die*9)*abs(x)*x+lift*y)));return P;},A=blade(dir,0),B=blade(back,0),nx=X.length,ny=Y.length,b0=count;
        // (None of it goes into the rock.)
        for(const P of [A,B])for(const p of P)p[2]=max(p[2],g(p[0],p[1])+.006);
        const nrm=(P,i,j)=>{const a=P[j*nx+min(nx-1,i+1)],b=P[j*nx+max(0,i-1)],e=P[min(ny-1,j+1)*nx+i],f=P[max(0,j-1)*nx+i],N=unit(cross(less(a,b),less(e,f)));return N[2]<0?mul(N,-1):N;};
        for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=A[j*nx+i];put(a,B[j*nx+i],nrm(A,i,j),nrm(B,i,j),Z.LEAF,Y[j],clamp(.55+(a[2]-g(a[0],a[1]))*4),[X[i],Y[j],die],0,c,c,die);}
        for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++)quad(b0+j*nx+i,b0+j*nx+i+1,b0+(j+1)*nx+i+1,b0+(j+1)*nx+i);lay(...plus(q2,dir,L1*.5).slice(0,2),W1*.7,.42,.3,.05);}
      // Earth and small stones where the old ones come out of the rock.
      const r9=dice(9);for(const s of mains)for(let k=0;k<(far?2:6);k++){if(k%3===0)yield;const a=r9()*TAU,o=.02+.05*r9(),u=s.p[1][0]+cos(a)*o,v=s.p[1][1]+sin(a)*o,z=.010+.020*r9()**2,t=.85+.3*r9();stone([u,v,g(u,v)+z*.1],z,out(u,v),r9,[t,t*.98,t*.94]);lay(u,v,.05,.55,1,.07,1);}
    },

    // ==================== dark burrs that sit in the cracks, their spines laid flat; then all of them stand up ====================
    *burrs(){
      const list=[[-.1,.1,.17],[.36,-.16,.14],[-.48,-.2,.13],[.3,.42,.12],[-.36,.55,.13],[-.02,-.52,.15],[.6,.2,.09],[-.66,.22,.08],[.48,-.62,.1],[-.5,-.68,.09],[.02,.82,.09]],k0=.6+.4*size;
      for(const [b,[u0,w0,r0]] of list.entries()){yield;
        const rnd=dice(20+b),rb=r0*k0,u=u0*FX*size,v=w0*FY*size,d=unit(plus(out(u,v,.11),[rnd()-.5,rnd()-.5,0],.18)),o=plus([u,v,evened(u,v,rb*.8)],d,-.028),X=unit(cross(d,[.31,1,.17])),Y=cross(d,X),die=rnd(),lobes=7+b%3,ph=rnd()*TAU;
        // Its body: a soft thing, drawn in between its ribs, a dry mouth on top.
        const skin=(a,e)=>{const k=cos(e),rib=.055*cos(a*lobes+ph)*k*k**.5+.03*sin(a*2+die*9),top=exp(-(((PI/2-e)/.13)**2));return [rb*(1+rib)*k**.90,rb*(.88*sin(e)*(1+rib*.4)-.10*top)];},na=far?9:20,ne=far?4:9,b0=count,P=(a,e)=>{const [q,h]=skin(a,e);return plus(plus(plus(o,X,cos(a)*q),Y,sin(a)*q),d,h);};
        for(let j=0;j<=ne;j++)for(let i=0;i<na;i++){const e=-.12+(PI/2+.12-.02)*(j/ne)**.92,a=i/na*TAU,p=P(a,e),E=.03,N0=unit(cross(less(P(a+E,e),P(a-E,e)),less(P(a,min(1.56,e+E)),P(a,e-E)))),N=dot(N0,less(p,plus(o,d,-rb*.1)))<0?mul(N0,-1):N0;put(p,p,N,N,Z.BURR,j/ne,(.45+.55*ease(0,.7,e))*open(p,N)*1.15*(e>1.38?.5:1),[a,e,die],0,mixv([.24,.095,.12],[.44,.17,.155],j/ne),mixv([.24,.095,.12],[.50,.17,.15],j/ne),die);}
        for(let j=0;j<ne;j++)for(let i=0;i<na;i++){const e=(i+1)%na,a=b0+j*na;quad(a+i,a+e,a+na+e,a+na+i);}
        yield;
        // Its spines: many, fine, bent; laid down all round, then up.
        const M=round(rb*(far?280:640)),sn=far?3:3,rings=far?[0,.5,1]:[0,.2,.58,1];
        for(let m=0;m<M;m++){if(m%12===11)yield;
          const e=Math.asin(.03+.945*((m+.5)/M)**.62),a=m*2.39996+die*6,q=P(a,e),v0=unit(less(q,plus(o,d,-rb*.25))),flat=unit(plus(plus(mul(X,cos(a)),Y,sin(a)),d,-.06-.42*(1-e/1.5))),side=cross(v0,d),l0=rb*(.72+.30*rnd()),l1=rb*2.65*(.80+.30*rnd()),bow=(rnd()-.5)*.7,kd=rnd(),A=[],B=[],RA=[],RB=[];
          const up=unit(plus(plus(v0,d,.30),[rnd()-.5,rnd()-.5,rnd()-.5],.16));
          for(const x of rings){A.push(plus(plus(plus(q,mixv(v0,flat,min(1,.35+x)),l0*x),side,l0*bow*.5*x*x),d,-l0*.22*x*x));B.push(plus(plus(plus(q,up,l1*x-.004),side,l1*bow*.30*x*x),[0,-1,0],l1*.09*x*x));const f=x<.05?1.5:(1-x)**.8;RA.push((.0038+.0013*kd)*f+.0004);RB.push((.0074+.0020*kd)*f+.0005);}
          const lo=[.105,.060,.070],hi=mixv([.66,.36,.20],[.84,.58,.36],kd),bone=mixv([.98,.84,.60],[1.1,1.0,.80],kd);for(const p of A)p[2]=max(p[2],g(p[0],p[1])+.003);
          tube(A,B,RA,RB,sn,{kind:Z.SPINE,ca:i=>mixv(lo,hi,ease(.45,1,rings[i])*.85),cb:i=>mixv(lo,bone,ease(.20,.70,rings[i])),die:kd,ao:1.25});}
        yield;
        // Dry bracts round its foot, roots that hold it.
        const nb=far?0:13;for(let k=0;k<nb;k++){if(k===7)yield;const a=k/nb*TAU+rnd()*.3,l=rb*(.42+.25*rnd()),w=rb*.20,e=plus(mul(X,cos(a)),Y,sin(a)),s=plus(mul(X,-sin(a)),Y,cos(a)),b1=count,c=mul([.34,.22,.13],.75+.5*rnd()),q=plus(plus(o,e,rb*.90),d,rb*.10);
          for(const [y,wd,h] of [[0,1,0],[.4,.95,.16],[.75,.55,.12],[1,.06,-.06]])for(const x of [-1,0,1]){const p=plus(plus(plus(q,e,l*y),s,x*w*wd),d,rb*(h+.05*(1-abs(x))));p[2]=max(p[2],g(p[0],p[1])+.004+.004*(1-abs(x)));const N=unit(plus(plus(d,e,.3),s,x*.5));put(p,p,N,N,Z.STRAW,y,clamp(.4+.5*y),[x*.03+k,y*l,die],0,c,c,die);}
          for(let j=0;j<3;j++)for(let i=0;i<2;i++)quad(b1+j*3+i,b1+j*3+i+1,b1+(j+1)*3+i+1,b1+(j+1)*3+i);}
        yield;if(!far)for(let k=0;k<5;k++){const a=rnd()*TAU;root(rnd,plus(plus(o,[cos(a),sin(a),0],rb*.8),d,rb*.12),a+(rnd()-.5)*.7,rb*(.9+1.3*rnd()),.0042+.003*rnd(),[.25,.17,.13]);}
        yield;for(let k=0;k<(far?1:4);k++){const a=rnd()*TAU,z=.010+.018*rnd(),q=rb*(1.02+.3*rnd()),x=u+cos(a)*q,y=v+sin(a)*q,t=.85+.3*rnd();stone([x,y,g(x,y)+z*.1],z,out(x,y),rnd,[t,t*.98,t*.94]);}
        lay(u,v,rb*.98,.95,1,rb*.55,1);}
    },

    // ==================== cut canes that have grown out of the rock, wet inside; sharpened ones shoot out of them ====================
    *canes(){
      const Y=[.74,.66,.29],Gn=[.46,.53,.21];
      for(const [i,[u0,w0]] of [[-.42,.5],[-.06,.62],[.3,.46],[-.6,.12],[-.22,.16],[.16,.08],[.52,.1],[-.4,-.28],[-.02,-.34],[.36,-.3],[-.18,-.72],[.24,-.7]].entries()){yield;
        const r=dice(40+i),u=(u0+(r()-.5)*.06)*FX*size,v=(w0+(r()-.5)*.06)*FY*size,rc=(.054+.016*r())*(.6+.4*size),d=unit(plus(out(u,v,.1),[(r()-.5)*.24,.06+.12*r(),0])),h=.092+.060*r(),die=r(),o=[u,v,g(u,v)],c0=mixv(Y,Gn,(i*.37)%1),c=mul(c0,.9+.2*r()),n=far?9:22,X=unit(plus([.31,.17,1],d,-dot([.31,.17,1],d))),YY=cross(d,X);
        // Foot, belly, its ring, neck, a thick lip, and down inside; the cut is not straight, some are split.
        const sl=r()*TAU,sk=.010+.012*r(),split=r()<.5?r()*TAU:null,dh=a=>sk*cos(a-sl)+.0012*sin(a*5+die*9)-(split===null?0:.042*exp(-((Math.atan2(sin(a-split),cos(a-split))/.15)**2)));
        const C_=Z.CANE,K=Z.CUT,WT=Z.WET,w=.0135,lip=h,prof=far?[[rc*1.9,-.03,C_,0,.6],[rc*1.12,.03,C_,.2,.9],[rc*1.0,h*.62,C_,.62,1],[rc*1.06,lip,C_,1,1],[rc*1.06-w,lip,K,1,1],[rc*.70,lip-.055,WT,0,.3]]:
          [[rc*2.1,-.035,C_,0,.5],[rc*1.55,.008,C_,.05,.7],[rc*1.18,.030,C_,.15,.85],[rc*1.04,.055,C_,.3,1],[rc*1.07,h*.50,C_,.48,1],[rc*1.02,h*.60,C_,.58,.9],[rc*1.13,h*.635,C_,.62,1],[rc*1.15,h*.66,C_,.66,1],[rc*1.02,h*.69,C_,.7,.9],[rc*1.0,h*.80,C_,.8,1],[rc*1.05,lip-.012,C_,.93,1],[rc*1.06,lip-.001,C_,1,1],[rc*1.055,lip,K,.02,1],[rc*1.03-w*.5,lip+.0015,K,.5,1],[rc*1.0-w,lip-.001,K,.95,.9],[rc*.985-w,lip-.004,WT,1,.75],[rc*.92-w,lip-.022,WT,.7,.5],[rc*.88-w,lip-.040,WT,.35,.28],[rc*.86-w,lip-.058,WT,.05,.12]];
        const m=prof.length,low=far?3:10;turned(o,d,prof,n,c,die,{bend:(a,k)=>{const t=clamp((k-low+4)/4),x=dh(a)*(k>=low-1?1:0)*(k>low+4?.35:1);return [k<4?rc*.16*sin(a*5+die*20)*(1-k/4):.0016*sin(a*3+die*7)*t,x];}});
        yield;
        // What stands in it: wet and dark, with a shine.
        {const q=plus(o,d,lip-.050),b=count,z=far?6:16,R=rc*.90-w*.9,cc=[1,1,1];put(q,q,d,d,Z.WET,0,.5,[0,0,-9],0,cc,cc,die);for(let k=0;k<z;k++){const a=k/z*TAU,p=plus(plus(q,X,cos(a)*R),YY,sin(a)*R);put(p,p,d,d,Z.WET,0,.35,[cos(a),sin(a),-9],0,cc,cc,die);}for(let k=0;k<z;k++)tri(b,b+1+k,b+1+(k+1)%z);}
        yield;
        // The stake: a cane again, cut slantwise, hollow; its point just under the lip, then half a metre out.
        {const q=rc*.56,LEN=.60,MV=.54*(.88+.2*r()),tip=lip-.026,up=unit(plus([0,1,0],d,-d[1])),sd=cross(d,up),z=far?6:14,cut=.135,rows=far?[-LEN,-cut,0]:[-LEN,-.40,-.27,-.255,-.24,-cut,0],b=count,cs=mixv(mixv(Y,Gn,(i*.61)%1),[.86,.78,.44],.45),E=(k,j,t)=>{const a=j/z*TAU,y=cos(a),x=sin(a);return [k,x,y,t];};
          // (Its point is at the lowest side: the slant goes back from there.)
          const at=(back,a,s=1)=>{const y=-cos(a),x=sin(a),sh=(1+y)/2;return [x*q*s,y*q*s,back===0?-cut*sh**1.1:back,sh];},P=([x,y,l])=>plus(plus(plus(o,sd,x),up,y),d,tip+l),ring=(back,s,kind,t,a0)=>{for(let j=0;j<z;j++){const a=j/z*TAU,e=at(back,a,s),p=P(e),N=kind===K?unit(plus(mul(up,.80),d,.62)):unit(plus(mul(sd,sin(a)),up,-cos(a)));put(p,plus(p,d,MV),N,N,kind,t,a0,kind===K?[sin(a)*s,-cos(a)*s,e[2]]:[sin(a),cos(a),back===0?e[2]:back],0,cs,cs,die);}};
          rows.forEach((l,k)=>{const fat=l===-.255?1.10:1;ring(l,fat,C_,clamp(1+l/LEN),1);});for(let k=0;k<rows.length-1;k++)for(let j=0;j<z;j++){const e=(j+1)%z,a=b+k*z;quad(a+j,a+e,a+z+e,a+z+j);}
          const b2=count;ring(0,1,K,0,1);ring(0,.55,K,.5,1);ring(0,.15,K,1,1);for(let k=0;k<2;k++)for(let j=0;j<z;j++){const e=(j+1)%z,a=b2+k*z;quad(a+j,a+e,a+z+e,a+z+j);}
          // (What is cut lies level across it: from rim to rim.)
          for(let j=0;j<z;j++)for(const [k,s] of [[1,.55],[2,.15]]){const a=j/z*TAU,y=-cos(a)*s,x=sin(a)*s,sh=(1+y)/2,p=P([x*q,y*q,-cut*sh**1.1-(k===2?.03:.004)]),i3=(b2+k*z+j)*3,o3=plus(p,d,MV);for(let t=0;t<3;t++){pA[i3+t]=p[t];pB[i3+t]=o3[t];}}}
        yield;
        // Short roots out of its foot, a torn husk, earth and stones.
        if(!far){for(let k=0;k<6;k++){const a=k/6*TAU+r()*.8;root(r,plus(plus(plus(o,X,cos(a)*rc*.95),YY,sin(a)*rc*.95),d,.030+.03*r()),Math.atan2(X[1]*cos(a)+YY[1]*sin(a),X[0]*cos(a)+YY[0]*sin(a))+(r()-.5)*.5,.05+.09*r(),.0070+.004*r(),mul([.56,.46,.24],.8+.3*r()));}
          if(i%2===0){const a0=r()*TAU,b1=count,nx=6,ny=6,hl=h*(.52+.25*r()),cc=mul([.55,.44,.27],.8+.3*r());for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){const y=j/(ny-1),x=k/(nx-1)*2-1,wd=1.25*(1-y**1.7)+.03,a=a0+x*wd,e=plus(mul(X,cos(a)),YY,sin(a)),p=plus(plus(o,e,rc*(1.20-.06*y)+.006+.020*y*y*(1+abs(x))),d,.012+hl*y),N=unit(plus(e,d,-.2*y));put(p,p,N,N,Z.STRAW,y,open(p,N),[x*.06+i,y*hl,die],0,cc,cc,die);}for(let j=0;j<ny-1;j++)for(let k=0;k<nx-1;k++)quad(b1+j*nx+k,b1+j*nx+k+1,b1+(j+1)*nx+k+1,b1+(j+1)*nx+k);}}
        for(let k=0;k<(far?2:6);k++){const a=r()*TAU,z=.010+.022*r()**2,q=rc*(1.35+.8*r()),x=u+cos(a)*q,y=v+sin(a)*q,t=.85+.3*r();stone([x,y,g(x,y)+z*.1],z,out(x,y),r,[t,t*.98,t*.94]);}
        lay(u,v,rc*1.35,.92,1,.085,.9);}
    }};
  yield* LOOKS[patch.look]();
  // The apron comes first: what stands on it covers it.
  const body=idx.splice(0);yield;yield* apron();yield;const index=new Uint32Array(idx.length+body.length);index.set(idx);index.set(body,idx.length);
  // ---------- from the patch's metres into yours ----------
  const {c,U,W,N}=patch,turnTo=(l,at)=>{const a=new Float32Array(l.length);for(let i=0;i<l.length;i+=3)for(let k=0;k<3;k++)a[i+k]=(at?c[k]:0)+U[k]*l[i]+W[k]*l[i+1]+N[k]*l[i+2];return a;};
  const asleep=turnTo(pA,true);yield;const out_=turnTo(pB,true);yield;const a1=turnTo(nA);yield;const b1=turnTo(nB);yield;
  return {middle:c.slice(),asleep,out:out_,nA:a1,nB:b1,tintA:cA,tintB:cB,how,q:qs,more,index,shade,SW,SH};
}
const spikeDone=g=>{let r;do r=g.next();while(!r.done);return r.value;},spikeShape=(patch,far=false)=>spikeDone(spikeGrow(patch,far));

// ---------- its skin, dot by dot ----------
// h: [what it is, how far along, how open it lies, dice], q: where on its own skin (each kind its own way), c: its colour there, k: how far out the spikes are.
const spikeSkin=(()=>{
  const T=`varying vec3 p,n,c,q;varying vec4 h;varying float k;`;
  const vertex=`attribute vec3 far,nA,nB,tintA,tintB,how,q0;attribute vec3 more;uniform float K[32];`+T+`
    void main(){
      float kk=K[int(more.x+.5)];k=clamp(kk,0.,1.);p=mix(position,far,kk);n=normalize(mix(nA,nB,k));c=mix(tintA,tintB,k)*1.3;q=q0;h=vec4(floor(how.x*255.+.5),how.yz,more.z);
      // (Nothing gets thinner than about a dot of the picture.)
      vec4 m=viewMatrix*vec4(p,1.);if(more.y>0.){p+=n*max(0.,-m.z*.00085-more.y);m=viewMatrix*vec4(p,1.);}
      // All of it a finger's breadth nearer to your eye than it is: what lies on the rock is never lost in it.
      gl_Position=projectionMatrix*m;float d=length(m.xyz),b=.014+.0030*d;vec4 z=projectionMatrix*vec4(m.xyz*(1.-min(b/d,.3)),1.);if(d>.4)gl_Position.z=z.z/z.w*gl_Position.w;
    }`;
  const frag=`uniform sampler2D shade;uniform vec3 stone;uniform float lift;`+T+`
    float sp_h(vec3 v){v=fract(v*vec3(.1031,.1030,.0973));v+=dot(v,v.yxz+33.33);return fract((v.x+v.y)*v.z);}
    float sp_n(vec3 v){vec3 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(mix(sp_h(i),sp_h(i+vec3(1.,0.,0.)),f.x),mix(sp_h(i+vec3(0.,1.,0.)),sp_h(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(sp_h(i+vec3(0.,0.,1.)),sp_h(i+vec3(1.,0.,1.)),f.x),mix(sp_h(i+vec3(0.,1.,1.)),sp_h(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
    vec3 sp_bump(vec3 N,float b){vec3 x=dFdx(p),y=dFdy(p),r1=cross(y,N),r2=cross(N,x);float d=dot(x,r1);vec3 g=sign(d)*(dFdx(b)*r1+dFdy(b)*r2);return normalize(abs(d)*N-g+N*1e-9);}
    // Thin black lines that part and meet.
    float sp_web(vec2 v){vec2 w=v+.5*vec2(sp_n(vec3(v*1.7,1.)),sp_n(vec3(v*1.7+9.,2.)));return 1.-smoothstep(.004,.030,abs(sp_n(vec3(w*2.1,3.))-.5));}
    void main(){
      vec3 E=normalize(cameraPosition-p),N=normalize(n),a=c;int kind=int(h.x+.5);float ao=h.z,b=0.,gl=.05,sh=10.,al=1.,glow=0.,thin=0.,wet=0.,px=max(length(dFdx(p)),length(dFdy(p)));
      // (Grain finer than the picture's dots is left out.)
      vec4 see=1.-smoothstep(vec4(.25),vec4(.9),px*vec4(30.,90.,220.,500.));
      if(kind==0){
        // The rock under it: dark where something stands on it, earth, cracks.
        vec3 s=texture2D(shade,q.xy).rgb;float f=sp_n(p*9.),g=sp_n(p*31.)*see.x+.5*(1.-see.x),w=sp_web(p.xy*1.9+p.zy*1.3)*smoothstep(.15,.75,s.b+.5*(f-.5))*see.x,e=smoothstep(.30,.85,s.g*(.55+.75*f));
        al=max(max(s.r*(.80+.25*g),.62*e*(.5+.6*g)),w*.85);a=stone*mix(.62,.95,g)*(1.-.80*s.r);a=mix(a,stone*.10,w*.9);if(al<.02)discard;al=min(al,.96);ao=1.;
      }else if(kind==1){
        // Earth pressed in round the plate: grit, dry cracks, a little moss.
        float f=sp_n(p*11.),g=sp_n(p*37.),r=mix(.5,sp_n(p*96.),see.y),s=smoothstep(.60,.80,sp_n(p*64.+7.))*see.x;al=smoothstep(.05,.75,h.y+.35*(f-.5)+.30*(g-.5)+.15*(r-.5));if(al<.02)discard;
        a=stone*(.52+.42*f)*(.72+.5*g)*(.82+.36*r);a=mix(a,stone*(.85+.3*r),s*.55);a=mix(a,vec3(.20,.24,.09)*(.6+.8*r),smoothstep(.50,.72,sp_n(p*5.+3.)+.25*(g-.5))*.75);b=.007*f+.005*g+.0016*r+.004*s;ao=h.z;
      }else if(kind==2){
        // Old carved stone: a worn ring round each hole, pores, dirt that ran down out of it, rust.
        float f=sp_n(p*31.),g=mix(.5,sp_n(p*95.),see.y),l=sp_n(p*8.),r=length(q.xy),wear=smoothstep(.30,.62,sp_n(p*6.5+3.)),ring=exp(-pow((r-.150)/.0055,2.))+.8*exp(-pow((r-.163)/.004,2.)),dr=smoothstep(.016,.010,length(abs(q.xy)-.148)),pit=smoothstep(.66,.86,sp_n(p*88.)*.6+sp_n(p*29.+2.)*.4)*see.x,bed=sp_n(vec3(p.x*5.,p.y*46.,p.z*5.));
        float cut=(ring+dr)*wear*see.x;a=c*(.58+.55*l)*(.78+.36*f)*(.84+.32*g)*(.82+.30*bed);a=mix(a,a*vec3(.72,.78,.80),smoothstep(.45,.7,sp_n(p*3.3+8.)));a*=1.-.42*cut-.38*pit;
        a=mix(a,a*vec3(.50,.40,.31),smoothstep(.175,.088,r+.03*(f-.5))*.85);
        float run=exp(-pow((q.x+.022*(sp_n(vec3(q.y*17.,h.w*9.,1.))-.5))/(.018+.030*l),2.))*smoothstep(-.30,-.10,q.y)*step(q.y,-.02);a=mix(a,vec3(.31,.135,.050)*(.55+.7*f),run*.85);
        a=mix(a,vec3(.19,.23,.085)*(.6+.8*g),smoothstep(.50,.74,sp_n(p*12.+5.)*.55+h.y*.42)*.80);a*=mix(.34,1.,ao);b=-.0045*cut-.0034*pit+.0034*f+.0016*g+.0060*l+.0014*bed;gl=.04;
      }else if(kind==3){
        // Forged iron: rust in flakes, bare where it rubs, its point worn bright.
        float f=sp_n(q*64.),g=mix(.5,sp_n(q*190.),see.y),l=sp_n(q*21.+4.),m=smoothstep(.44,.80,h.y+.34*(f-.5)+.2*(l-.5));vec3 r=mix(vec3(.125,.078,.060),vec3(.34,.170,.080),smoothstep(.35,.95,f*.55+l*.45));r=mix(r,vec3(.085,.066,.060),smoothstep(.45,.75,l)*.75);
        a=mix(r*(.72+.5*g),vec3(.86,.82,.74)*(.78+.32*g),m*.92)*c;b=(.0022*f+.0012*g+.0016*l)*(1.-.75*m);gl=mix(.10,.85,m)*(.6+.6*g);sh=mix(6.,16.,m);ao=mix(.30,1.,ao);
      }else if(kind==4){a=vec3(.030,.024,.020)*(.4+.6*h.y);ao=.5;gl=0.;
      }else if(kind==5){
        // Bark: fibres along it, split where it is old, green where it is young.
        float f=sp_n(vec3(q.xy*95.,q.z*13.)),g=mix(.5,sp_n(vec3(q.xy*260.,q.z*40.)),see.z),l=sp_n(vec3(q.xy*20.,q.z*5.)),old=h.y,cr=smoothstep(.74,.95,1.-abs(2.*sp_n(vec3(q.xy*52.,q.z*7.)+3.)-1.))*mix(.25,1.,old)*see.x;
        a=c*(.60+.55*f)*(.85+.3*g)*(.72+.5*l);a=mix(a,vec3(.43,.38,.30)*(.6+.6*g),smoothstep(.58,.78,l)*old*.42);a*=1.-.72*cr;a=mix(a,vec3(.25,.31,.10)*(.7+.6*g),smoothstep(.52,.72,sp_n(p*9.))*smoothstep(-.1,.7,N.y)*.6);
        b=(.0042*f+.0011*g-.0058*cr+.0030*l)*mix(.45,1.,old);gl=mix(.30,.07,old);sh=9.;ao=mix(.24,1.,ao);
      }else if(kind==6){
        // A leaf: its edge toothed, veins, some of it eaten; the light comes through.
        float x=abs(q.x),y=clamp(q.y,0.,1.),w=pow(sin(3.1416*pow(y,.62)),.80)*(1.-.10*abs(fract(y*9.-x*.6)-.5)*2.)*1.02+.02,z=sp_n(vec3(q.x*3.5,y*5.,h.w*40.));if(x>w||y>.995||z>.84)discard;
        float ve=max(1.-smoothstep(.015,.075,x),.75*(1.-smoothstep(.05,.16,abs(fract(y*5.5-x*1.5)-.5))*1.))*see.x,g=sp_n(vec3(q.xy*vec2(9.,13.),h.w*30.)),edge=smoothstep(w-.28,w,x);
        if(dot(N,E)<0.){N=-N;a*=vec3(1.08,1.10,1.25)*.86;}a*=(.70+.5*g)*(1.-.22*(1.-ve)*x);a=mix(a,a*1.35+.02,ve*.5);a=mix(a,vec3(.40,.30,.10)*(.6+.6*g),max(edge*smoothstep(.40,.75,z+.35*h.w),smoothstep(.72,.80,z)));b=-.0022*ve+.0016*g;gl=.20;sh=8.;thin=.26;ao=mix(.38,1.,ao);
      }else if(kind==7){
        // A bud: small scales that close over it.
        float y=q.z,s=atan(q.y,q.x)*1.5915+floor(y*4.)*.5,sc=abs(fract(s)-.5)*2.,e=smoothstep(.55,1.,fract(y*4.)+.35*sc);a*=(.66+.45*sp_n(vec3(q.xy*6.,y*18.)+h.w*9.))*(1.-.38*e*see.x);b=.0012*e;gl=.28;ao=mix(.42,1.,ao);
      }else if(kind==8){
        // Horn: fine lines along it, rings at its foot.
        float y=h.y,f=sp_n(vec3(q.xy*240.,q.z*11.)),g=mix(.5,sin(q.z*420.)*.5+.5,see.z)*(1.-smoothstep(.0,.45,y));a*=(.70+.45*f)*(1.-.22*g);a=mix(a*.72,a,smoothstep(0.,.20,y));b=.0010*f-.0008*g;gl=.50;sh=15.;ao=mix(.45,1.,ao);
      }else if(kind==9){
        // The burr's body: leathery, drawn in between its ribs, a knob under each spine.
        float y=h.y,f=sp_n(p*70.),g=mix(.5,sp_n(p*190.),see.y),l=sp_n(p*17.),kn=smoothstep(.30,.10,length(fract(vec2(q.x*3.8+floor(y*9.)*.5,y*9.))-.5))*step(y,.93)*see.x;a*=(.60+.45*l)*(.78+.35*f)*(.85+.3*g);a=mix(a,a*1.3,kn*.5);a=mix(a*.25,a,smoothstep(1.,.90,y));a=mix(a,vec3(.33,.24,.17)*(.6+.6*f),(1.-smoothstep(.0,.22,y+.12*(l-.5)))*.7);b=.0020*kn+.0022*f+.0010*g+.0040*l;gl=.34;sh=8.;ao=mix(.22,1.,ao);
      }else if(kind==10){
        float y=h.y;a*=(.80+.35*sp_n(vec3(q.xy*300.,q.z*60.)));a*=mix(.55,1.,smoothstep(0.,.3,y));gl=.42;sh=12.;ao=mix(.40,1.,ao);glow=.10*k*smoothstep(.45,.95,y);
      }else if(kind==11){
        // A cane: smooth, streaked along its fibres, dirty at its foot; what has run over its lip is still wet.
        float y=h.y,f=sp_n(vec3(q.xy*13.,q.z*9.)+h.w*9.),g=mix(.5,sp_n(vec3(q.xy*40.,q.z*16.)),see.x),l=sp_n(vec3(q.xy*2.2,q.z*22.)+h.w*5.),sp=smoothstep(.70,.78,sp_n(vec3(q.xy*4.5,q.z*85.)+h.w*3.));a*=(.72+.36*f)*(.86+.26*g)*(.86+.3*l);a=mix(a,a*vec3(.42,.34,.26),sp*.65);a=mix(a,vec3(.60,.50,.28)*(.8+.3*g),smoothstep(.028,.010,abs(y-.64))*.55);a*=1.-.45*smoothstep(.030,.012,abs(y-.58));
        float dirt=1.-smoothstep(.10,.46,y+.25*(f-.5));a=mix(a,stone*(.45+.5*g),dirt*.80);float run=smoothstep(.60,.70,sp_n(vec3(q.xy*3.6,q.z*3.)+h.w*17.)+.16*(y-.7))*smoothstep(.15,.5,y);a*=1.-.42*run;b=.0011*f+.0007*g+.0016*run+.002*dirt*g;gl=mix(.24,.95,run)*(1.-.8*dirt);sh=mix(9.,26.,run);ao=mix(.28,1.,ao);
      }else if(kind==12){
        // What is cut: pale, the ends of its fibres; hollow in the middle.
        float r=length(q.xy),g=sp_n(p*42.+h.w*30.),f=sp_n(p*150.);a=mix(c*1.1,vec3(.94,.85,.58),.78)*(.68+.42*g)*(.84+.30*mix(.5,f,see.y));a=mix(a,a*vec3(.55,.42,.30),smoothstep(.72,1.,r)*.55);if(h.y>.5&&r<.6)a*=mix(1.,.16,smoothstep(.56,.36,r));b=.0009*f;gl=.16;ao=mix(.4,1.,ao);
      }else if(kind==13){
        // Inside: wet, brown; where it stands it is black, with a shine.
        float g=sp_n(vec3(q.xy*5.,q.z*60.)+h.w*9.);if(q.z<-5.){a=vec3(.045,.038,.018);b=.0010*sp_n(vec3(q.xy*2.5,h.w*9.));gl=1.7;sh=30.;ao=mix(.7,1.,ao);wet=1.;}else{a=mix(vec3(.10,.075,.035),vec3(.30,.235,.10),h.y)*(.6+.7*g);b=.0024*g;gl=.95;sh=18.;wet=.35*smoothstep(.35,.75,g);ao=mix(.25,1.,ao);}
      }else if(kind==14){
        float f=sp_n(q*48.),g=mix(.5,sp_n(q*150.),see.y),l=sp_n(q*15.);a=stone*c*(.74+.40*l)*(.80+.34*f)*(.86+.28*g);a=mix(a,vec3(.20,.24,.09)*(.6+.8*g),smoothstep(.55,.75,l*.6+.4*N.y+.12*(f-.5))*.55);b=.0030*f+.0011*g+.0030*l;ao=mix(.24,1.,ao);
      }else{
        // Dry skin, roots.
        float f=sp_n(vec3(q.xy*150.,q.z*20.)),g=sp_n(p*40.);if(dot(N,E)<0.)N=-N;a*=(.58+.6*f)*(.8+.4*g);b=.0015*f;gl=.10;thin=.12;ao=mix(.28,1.,ao);
      }
      if(dot(N,E)<-.25)N=-N;N=sp_bump(N,b*.9);vec3 R=reflect(-E,N);
      vec3 l=mix(vec3(.3,.29,.28),vec3(.62,.6,.58),N.y*.5+.5)+lamps(p,N)*1.15,s=vec3(0.);if(thin>0.)l+=max(vec3(0.),mix(vec3(.3,.29,.28),vec3(.62,.6,.58),.5-N.y*.5)+lamps(p,-N)*1.15-.3)*thin;
      for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float r=length(d);if(r<lampCol[i].w*1.2)s+=lampCol[i].rgb*(1.-r/(lampCol[i].w*1.2))*pow(max(dot(R,d/r),0.),sh);}
      s+=vec3(.5,.55,.6)*pow(max(dot(R,normalize(vec3(-.3,.9,.2))),0.),sh*.75)*.7;
      if(wet>0.){float e=1.-max(dot(N,E),0.);s+=l*(.05+.30*e*e+.16*smoothstep(.10,.45,R.y)*smoothstep(.9,.5,R.y))*wet*.7;}
      // (lift: his daylight draws dark colours darker still: there they are told lighter.)
      gl_FragColor=vec4(haze(mix(pow(max(a*ao,vec3(0.)),vec3(lift))*l,c*1.25,glow)+s*gl*ao*(.25+.75*a),p),al);
    }`;
  return {vertex,frag};
})();
// What is still to be made, on the giant: a little of the first in each picture, whoever asks: never more than MS of it.
const spikeLine={jobs:[],last:0,MS:3,now:()=>performance.now(),work(){const t=this.now();if(!this.jobs.length||t-this.last<6)return;while(this.jobs.length&&this.now()-t<this.MS)if(this.jobs[0].next().done)this.jobs.shift();this.last=this.now();}};
function spikeArt(scene,look,list){
  // (Where they stand now: on the giant their places are told anew in each picture, in your metres, while this is still being built in his.)
  const own=list.map(q=>({...q,c:q.c.slice(),N:q.N.slice(),U:q.U.slice(),W:q.W.slice()}));
  const MOST=32,K=new Float32Array(MOST),n=list.length,SW=64,SH=64,starts=[],counts=[];
  const byte=v=>Math.max(0,Math.min(255,Math.round(v*255))),side=v=>Math.round(v*127),tint=v=>byte(v/1.3);
  // The pictures of their shade, one over the other.
  const pic=new Uint8Array(SW*SH*n*4),shade=new THREE.DataTexture(pic,SW,SH*n);shade.minFilter=shade.magFilter=THREE.LinearFilter;shade.needsUpdate=true;
  const cave=!!(look&&look.common),U={...(look?look.U:{}),K:{value:K},shade:{value:shade},stone:{value:new THREE.Vector3(...(cave?[.47,.425,.34]:[.62,.50,.35]))},lift:{value:cave||!look?1:.62}},none=new THREE.BufferGeometry();none.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3),3));
  const mesh=new THREE.Mesh(none,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,transparent:true,vertexShader:spikeSkin.vertex,fragmentShader:(look?look.common+look.lightsGLSL:'')+spikeSkin.frag})),art={mesh,corners:0,K,draw(){if(!art.corners)spikeLine.work();list.forEach((q,i)=>{K[i]=spikeRules.out(q);});}};
  function* build(){
    const near=[],far=[];for(const q of own)near.push(yield* spikeGrow(q));for(const q of own)far.push(yield* spikeGrow(q,true));const all=[...near,...far],corners=all.reduce((m,s)=>m+s.asleep.length/3,0),g=new THREE.BufferGeometry(),at={};
    for(const [name,key,one,to] of [['position','asleep',Float32Array],['far','out',Float32Array],['q0','q',Float32Array],['more','more',Float32Array],['nA','nA',Int8Array,side],['nB','nB',Int8Array,side],['tintA','tintA',Uint8Array,tint],['tintB','tintB',Uint8Array,tint],['how','how',Uint8Array,byte]]){
      const a=at[name]=new one(corners*3);let o=0;for(const s of all){const l=s[key];if(to)for(let i=0;i<l.length;i++)a[o+i]=to(l[i]);else a.set(l,o);o+=l.length;yield;}g.setAttribute(name,new THREE.BufferAttribute(a,3,!!to));}
    const index=new Uint32Array(all.reduce((m,s)=>m+s.index.length,0));let o=0,b=0;
    for(const [i,s] of all.entries()){starts.push(o*4);counts.push(s.index.length);for(let j=0;j<s.index.length;j++)index[o+j]=s.index[j]+b;o+=s.index.length;const m=s.asleep.length/3;for(let j=b;j<b+m;j++){at.more[j*3]=i%n;if(at.how[j*3]===0)at.q0[j*3+1]=(i%n+(.5+at.q0[j*3+1]*(SH-1))/SH)/n;}b+=m;yield;}
    g.setIndex(new THREE.BufferAttribute(index,1));near.forEach((s,i)=>{for(let j=0;j<SW*SH;j++)for(let k=0;k<3;k++)pic[(i*SW*SH+j)*4+k]=byte(s.shade[j*3+k]);});shade.needsUpdate=true;mesh.geometry=g;art.corners=corners;
  }
  // Drawn in one go: of each patch that is in view the near or the far one (three.js: as its own BatchedMesh is).
  mesh.isBatchedMesh=true;mesh._multiDrawStarts=new Int32Array(n);mesh._multiDrawCounts=new Int32Array(n);mesh._multiDrawCount=0;mesh.renderOrder=-1;mesh.frustumCulled=false;
  const NEAR=9,eye=new THREE.Vector3(),M=new THREE.Matrix4(),F=new THREE.Frustum(),ball=new THREE.Sphere(),was=new Uint8Array(n);
  mesh.onBeforeRender=(r,s,camera)=>{
    let m=0;if(art.corners){const V=mesh.material.uniforms;M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);eye.setFromMatrixPosition(camera.matrixWorld);if(V.fro){M.multiply(V.fro.value);eye.copy(V.eyeP.value);}F.setFromProjectionMatrix(M);
      list.forEach((q,i)=>{ball.center.fromArray(own[i].c);ball.radius=1.9*Math.max(1,q.size);if(!F.intersectsSphere(ball))return;
        was[i]=eye.distanceTo(ball.center)<NEAR*q.size+(was[i]?.6:0)?1:0;const e=was[i]?i:n+i;mesh._multiDrawStarts[m]=starts[e];mesh._multiDrawCounts[m++]=counts[e];});}mesh._multiDrawCount=m;};
  scene.add(mesh);
  // (A room makes them as it opens; on the giant they are made while one plays.)
  // (The rock under it is felt at once: later it may be gone, as one has climbed on.)
  const job=build();if(cave||!look)spikeDone(job);else{while(!spikeGround.has(own[0]))job.next();spikeLine.jobs.push(job);}
  return art;
}
