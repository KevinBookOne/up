'use strict';
// HOW THE TIPPING PLATE LOOKS (tip.js): a piece of his armour, beaten grey iron as thick as a hand, riveted, on old oak balks as his ships had them; torn off at one end, cut by a great blade; two hinge straps under it, their eyes round a pin as thick as a man that goes into his rock; a stay under the pin; two torn chains.
// tipForm: its triangles and how it has worn, pure (Node-tested); BONES: 0 the plate, 1 what stands still (pin, stay, bosses), 2.. the links of its chains.
// tipStuff: what it is made of, and how it is lit: by his world where he is the great giant (giantLight), else by the small leg's own sun; tipLook(scene, level, c): draws one: one mesh, and one sheet on his rock: rust that ran down from the pin, the plate's shadow. Browser only.
const tipForm=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,pow,floor,exp,sign}=Math,R=tipRules,{add,sub,dot,unit,cross,mix,ease}=R,TAU=2*PI;
  const IRON=0,OAK=1,RIVET=2,FORGED=3,MOSS=5,LEAF=6,LINKS=[9,6],BONES=2+LINKS[0]+LINKS[1],LINK=.185;
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // P: places, N: ways out, Q: [along, across: on its own face (m); metres to an edge; what it is made of], T: [which one 0..1, how open to the sky, how old, how far it sways (m)], B: bone.
  class Bag{constructor(){this.P=[];this.N=[];this.Q=[];this.T=[];this.B=[];this.I=[];this.bone=0;}
    v(p,n,q,t){this.P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.Q.push(q[0],q[1],q[2],q[3]);this.T.push(t[0],t[1],t[2],t[3]);this.B.push(this.bone);return this.B.length-1;}
    f(a,b,c){this.I.push(a,b,c);}
    // A sheet: f(u, v) -> [x, y, z], u, v 0..1; its way out by its own slope; tell(u, v, p) -> [q, t].
    sheet(nu,nv,f,tell,flip=1){const n0=this.B.length,e=1e-3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v),a=sub(f(u+e,v),f(u-e,v)),b=sub(f(u,v+e),f(u,v-e)),c=cross(a,b),n=hypot(...c)>1e-12?unit(c).map(w=>w*flip):[0,1,0],[q,t]=tell(u,v,p);this.v(p,n,q,t);}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=n0+j*(nu+1)+i,b=a+nu+1;if(flip>0){this.f(a,a+1,b);this.f(a+1,b+1,b);}else{this.f(a,b,a+1);this.f(a+1,b,b+1);}}}}
  // A round thing from a to b: r(v): half as thick; both ends closed.
  function bar(b,p,q,r,nu,nv,mat,t,o={}){const d=unit(sub(q,p)),L=hypot(...sub(q,p)),x=unit(cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),z=cross(x,d),at=(u,v)=>{const a=u*TAU,k=r(max(0,min(1,v)))*(1+(o.rough||0)*(noise(cos(a)*2+5,v*L*2.2+sin(a)*2,o.seed||1)-.5));return add(add(add(p,d,L*v),x,cos(a)*k),z,sin(a)*k);};
    b.sheet(nu,nv,at,(u,v)=>[[v*L,u*TAU*r(v),o.edge?o.edge(v):.2,mat],typeof t==='function'?t(u,v):t],-1);
    for(const [v,s] of [[0,-1],[1,1]])b.sheet(nu,3,(u,k)=>{const c=add(p,d,L*v),e=at(u,v);return add([0,1,2].map(i=>c[i]+(e[i]-c[i])*max(.001,k)),d,s*(o.dome||0)*(1-k*k));},(u,k)=>[[k*r(v),u*TAU*r(v),.04+.2*(1-k),mat],typeof t==='function'?t(u,v):t],s);}
  // A hewn balk: from s0 to s1 along it, mid(s) -> its middle, A, B: ways of its two faces, a, b: half as thick each way (m).
  function balk(b,s0,s1,mid,A,B,a,c,mat,id,open,o={}){const r=min(a,c)*.16,G=[];// (its cut: soft corners, a little uneven)
    for(let i=0;i<4;i++)for(let k=0;k<4;k++){const w=(i+k/3)*PI/2;G.push([(i===0||i===3?1:-1)*(a-r)+cos(w)*r,(i<2?1:-1)*(c-r)+sin(w)*r]);}
    const M=G.length,cut=u=>{const x=((u%1)+1)%1*M,i=floor(x),k=x-i,g=G[i],h=G[(i+1)%M];return [mix(g[0],h[0],k),mix(g[1],h[1],k),i%4===3?.5-abs(k-.5):0];},L=s1-s0,nv=max(4,Math.ceil(L/.22)),at=(u,v)=>{const s=s0+L*v,[x,y]=cut(u),w=1+.05*(noise(s*1.7+id*31,u*7,3)-.5)+.03*(noise(s*6+id*17,u*M,4)-.5);return add(add(mid(s),A,x*w),B,y*w);};
    b.sheet(M*2,nv,at,(u,v)=>{const [x,y,e]=cut(u);return [[s0+L*v,x+y*1.7+id*9,.015+min(e*2*min(a,c),min(v,1-v)*L*.8),mat],[id,open(x/a,y/c),o.old??.5,0]];},o.flip??-1);
    for(const [v,s] of [[0,-1],[1,1]])b.sheet(M*2,3,(u,k)=>{const m=mid(s0+L*v),e=at(u,v),d=unit(sub(mid(s0+L*v+.01),mid(s0+L*v-.01))),h=.05*(noise(k*3+id*7,u*9,8)-.4)*(1-k*k);return add([0,1,2].map(i=>m[i]+(e[i]-m[i])*max(.002,k)),d,s*h*(o.rot??1));},(u,k)=>[[k*.2,u*M*.1,.02+.1*(1-k),mat],[id+.31,open(0,.2)*.8,.95,0]],-s*(o.flip??-1));}
  // ---------- the iron ----------
  // How long each side of the outline is: round it, 0..1 -> [x, z]; its edge is hacked and bent, most where it was torn off.
  const rims=new WeakMap();function rim(q,t){let m=rims.get(q);if(!m){const P=q.P,S=P.map((a,i)=>hypot(P[(i+1)%P.length][0]-a[0],P[(i+1)%P.length][1]-a[1]));rims.set(q,m={P,S,all:S.reduce((a,b)=>a+b,0)});}let l=((t%1)+1)%1*m.all,i=0;while(l>m.S[i]&&i<m.P.length-1)l-=m.S[i++];const a=m.P[i],b=m.P[(i+1)%m.P.length],k=l/m.S[i];return [mix(a[0],b[0],k),mix(a[1],b[1],k)];}
  const tornAt=(q,x)=>ease(-.72,-.90,x/q.h),edge=(q,t)=>{const [x,z]=rim(q,t),k=tornAt(q,x),d=.016*(noise(t*160,1,3)-.5)+.03*(noise(t*44,1,4)-.55)+k*(.13*(noise(t*120,2,5)-.55)+.10*(noise(t*330,2,6)-.5)),l=hypot(x,z)||1;return [x*(1+d/l),z*(1+d/l)];};
  // DENTS: [x, z (of half its length, width), half as wide (m), how deep, how long, turned]: blows it took on him; none is round.
  const DENTS=[[.62,-.30,.42,.050,1.6,.5],[-.42,.42,.33,.040,1.7,-.6],[-.66,-.35,.24,.030,1.3,1.2],[.18,-.58,.26,.034,1.6,2.2],[.40,.30,.16,.022,2.2,.3],[-.15,-.62,.22,.026,1.4,.9],[.84,.22,.22,.028,1.6,-.3],[-.24,.05,.18,.018,1.8,.1],[-.86,.35,.25,.036,1.4,.8]];
  const from=(d,q,x,z)=>{const a=x-d[0]*q.h,b=z-d[1]*q.w;if(abs(a)>1.6||abs(b)>1.6)return 9;const c=cos(d[5]),s=sin(d[5]),u=(a*c+b*s)/d[4],v=b*c-a*s,e=hypot(u,v)/d[2];return e>2?9:e*(1+.5*(noise(d[0]*9+u*2.6/d[2],v*2.6/d[2],29)-.5));};
  const dent=(q,x,z)=>{let h=0;for(const d of DENTS){const e=from(d,q,x,z);if(e<1.7)h+=d[3]*(-exp(-e*e*2.2)+.22*exp(-(((e-1.1)/.28)**2)));}return h;};
  // (Its torn end is bent up a little at one corner, down at the other.)
  const bent=(q,x,z)=>{const k=ease(-.74,-1.0,x/q.h);return k*(.10*ease(.1,1,z/q.w)-.09*ease(-.1,-1,z/q.w));},face=(q,x,z)=>R.top(q,x)+.018*(noise(x*1.1+9,z*1.3,7)-.5)+dent(q,x,z)+bent(q,x,z);
  // The frame round it, bands across it: [x (of half its length), half as wide (m)]; ROWS: where the bolts of the hinge straps come through.
  const FRAME=.20,BANDS=[[0,.25],[-.50,.13],[.50,.13]],LONGS=[-.52,.52];
  const inner=(q,t,m)=>{const [x,z]=edge(q,t),l=hypot(x,z),dx=x/q.h,dz=z/q.w;// (in from the edge: square to the side it is on)
    const e=.004,a=rim(q,t-e),b=rim(q,t+e),d=unit([b[0]-a[0],b[1]-a[1],0]),n=[-d[1],d[0]];return [x+n[0]*m*(n[0]*x+n[1]*z>0?-1:1),z+n[1]*m*(n[0]*x+n[1]*z>0?-1:1)];};
  const rivetsOf=q=>{if(q.rivets)return q.rivets;const l=[];BANDS.forEach(([x,w],i)=>{const n=i?9:11;for(let k=0;k<n;k++){const z=((k+.5)/n*2-1)*(q.w-FRAME*1.35);for(const s of i?[0]:[-1,1])if(hash(k,i*3+s,9)>.08)l.push([x*q.h+s*w*.62,z,i?.042:.046,i?.026:.034]);}});
    const m=round(q.h*7);for(let k=0;k<m;k++){const t=(k+.2*hash(k,2,9))/m,[x,z]=inner(q,t,FRAME*.5);if(tornAt(q,x)>.35||hash(k,7,9)<.07||abs(x/q.h-.335)<.075&&z>0)continue;l.push([x,z,.040,.030]);}
    for(const z of LONGS)for(const s of [-1,1])for(let k=0;k<4;k++)l.push([s*(.62+.44*k),z*q.w,.055,.004]);return q.rivets=l;},round=Math.round;
  function iron(b,q){
    b.bone=0;const id=.35,at=(t,r)=>{const [x,z]=edge(q,t);return [x*r,z*r];};
    b.sheet(260,26,(u,v)=>{const r=1-(1-max(0,min(1,v)))**1.25,[x,z]=at(u,max(.004,r));return [x,face(q,x,z)-.014*ease(.985,1,r),z];},(u,v,p)=>[[p[0],p[2],max(0,-R.outline(q,p[0],p[2])),IRON],[id,.95,.35,0]],1);
    // Its thickness: a hand of iron; at the torn end it is drawn out and jagged.
    b.sheet(300,4,(u,v)=>{const [x,z]=at(u,1+.004*sin(v*PI)),k=tornAt(q,x);return [x,face(q,x,z)-.012-(R.IRON-.012)*v*(1-.35*k*noise(u*210,1,12)),z];},(u,v,p)=>[[u*q.h*5.6,v*.09,.012+.03*sin(v*PI),FORGED],[.2,.66-.22*v,.8,0]],1);
    b.sheet(200,4,(u,v)=>{const [x,z]=at(u,1),k=max(.02,1-v*.32);return [x*k,face(q,x,z)*(1-0)-R.IRON+(R.top(q,x*k)-R.top(q,x)),z*k];},(u,v,p)=>[[p[0],p[2],.1+v*.2,FORGED],[.3,.24*(1-v)+.03,.9,0]],1);
    // Where there is no oak, in the middle, one sees its under side.
    b.sheet(14,14,(u,v)=>{const x=(u*2-1)*(R.MID+.1),z=(v*2-1)*(q.w-.05);return [x,R.top(q,x)-R.IRON,z];},(u,v,p)=>[[p[0],p[2],.2,FORGED],[.3,.14,.95,0]],1);
    // The frame: not where it was torn off, nor at the cut of the blade.
    let run=[];const strip=l=>{if(l.length<4)return;b.sheet(9,l.length*2,(u,v)=>{const x=max(0,min(.9999,v))*(l.length-1),i=floor(x),t=mix(l[i],l[i+1],x-i),w=FRAME*(1+.06*(noise(t*90,3,6)-.5)),[a,c]=inner(q,t,mix(-.003,w,u));return [a,face(q,a,c)+.030*(1-pow(abs(u*2-1),9))+(u>.985?-.010:0),c];},(u,v,p)=>[[p[0],p[2],(1-abs(u*2-1))*FRAME*.5,IRON],[.62,.96,.45,0]],1);},n=240;
    for(let k=0;k<=n;k++){const t=k/n,[x,z]=rim(q,t);if(tornAt(q,x)>.30||abs(x/q.h-.335)<.062&&z>0){strip(run);run=[];}else run.push(t);}strip(run);
    BANDS.forEach(([X,w],i)=>{const h=i?.026:.036;b.sheet(10,34,(u,v)=>{const k=u*2-1,z=(v*2-1)*(q.w-FRAME*.9),x=X*q.h+k*w*(1+.05*(noise(v*19,i,6)-.5));return [x,face(q,x,z)+h*(1-pow(abs(min(1,max(-1,k))),9))+(abs(k)>.985?-.010:0),z];},(u,v,p)=>[[p[0],p[2],(1-abs(u*2-1))*w,IRON],[.72+.1*i,.96,.45,0]],-1);});
    // Great rivets: round heads, hammered.
    for(const [x,z,r,up] of rivetsOf(q)){const y=face(q,x,z)+up,W=[[1.42,-.03],[1.36,.10],[1.0,.14],[.93,.42],[.62,.72],[.30,.85],[.001,.88]];b.sheet(10,6,(u,v)=>{const a=u*TAU,s=max(0,min(5.9999,v*6)),i=floor(s),k=s-i,g=mix(W[i][0],W[i+1][0],k)*(1+.07*(hash(x*30,z*30,5)-.5)*cos(a*2+z*9)),h=mix(W[i][1],W[i+1][1],k)*(.8+.35*hash(x*50,z*50,6));return [x+cos(a)*g*r,y+h*r,z+sin(a)*g*r];},(u,v)=>[[u,v*.1,.02+.10*v,RIVET],[hash(x*50,z*50,3),.95-.35*(v<.2?1:0),.5,0]],-1);}
  }
  // ---------- how it has worn: worked out once for each, a dot a centimetre ----------
  // Two pictures over it, [x0, z0, long, wide] = its box: a: rust, rubbed bright, moss and earth, dark from water; b: its slope along and across (dents, hammer blows, scratches), how much a rim or rivet over it shades it.
  // It lies with its middle highest: water runs to both ends, so rust runs from every rivet and band away from the pin; and feet, boots, picks have slid the same way for years: long bright scratches to both ends.
  function wear(q,NX=768){
    if(q.worn)return q.worn;const box=[-q.h-.12,-q.w-.12,2*q.h+.24,2*q.w+.24],D=box[2]/NX,NZ=Math.ceil(box[3]/D),n=NX*NZ,a=new Float32Array(n*4),h=new Float32Array(n),shade=new Float32Array(n).fill(1),X=x=>(x-box[0])/D-.5,Z=z=>(z-box[1])/D-.5,r=(k,i)=>hash(k,i,77);
    const put=(x0,z0,x1,z1,f)=>{for(let j=max(0,floor(Z(z0)));j<=min(NZ-1,Z(z1)+1);j++)for(let i=max(0,floor(X(x0)));i<=min(NX-1,X(x1)+1);i++)f((j*NX+i)*4,box[0]+(i+.5)*D,box[1]+(j+.5)*D,j*NX+i);},most=(k,v)=>{if(v>a[k])a[k]=v;};
    // One run of water from [x, z], l long (to its end of the plate), w wide; k: rust (0) or only dark (3).
    const runs=(x,z,l,w,v,k,seed)=>{const s=x<0?-1:1,x1=x+s*l;put(min(x,x1),z-w*2.4-.03,max(x,x1),z+w*2.4+.03,(o,p,c)=>{const d=(p-x)*s;if(d<0)return;const m=z+.05*(noise(d*2.2,seed,21)-.5)*min(1,d*3)+.012*(noise(d*11,seed,22)-.5),e=(c-m)/(w*(1+.7*d/l));if(e*e>5)return;const g=exp(-e*e)*(1-ease(.35,1,d/l));if(k===0)a[o]=min(1.15,a[o]+v*g);else most(o+k,v*g);});};
    let seed=1;for(const [x,z,g] of rivetsOf(q)){runs(x,z,.15+.8*r(seed,1)**1.7,.018+.014*r(seed,2),.7+.35*r(seed,3),0,seed);if(r(seed,4)<.4)runs(x,z+.02,.9*r(seed,5)+.2,.045,.5,3,seed+500);put(x-g*2.6,z-g*2.6,x+g*2.6,z+g*2.6,(o,p,e,c)=>{const d=hypot(p-x,e-z)/g;if(d<2.5){a[o]+=.42*exp(-(((d-1.6)/.38)**2));shade[c]*=1-.5*exp(-(((d-1.46)/.22)**2));}});seed++;}
    for(const [X0,w] of BANDS)for(let k=0;k<150;k++){const s=X0?sign(X0):k%2?1:-1,big=r(seed,6)<.10;runs(X0*q.h+s*w,(r(seed,8)*2-1)*(q.w-.1),(big?.5:.10)+.8*r(seed,7)**2.2,big?.05:.010+.016*r(seed,9),(big?.7:.5)*(.5+.7*r(seed,10)),r(seed,11)<.62?0:3,seed);seed++;}
    for(let j=0,c=0,o=0;j<NZ;j++)for(let i=0;i<NX;i++,c++,o+=4){const x=box[0]+(i+.5)*D,z=box[1]+(j+.5)*D,rimd=-R.outline(q,x,z);if(rimd<-.10)continue;const k=x/q.h,torn=tornAt(q,x),n1=noise(x*1.9,z*1.9,24),n2=noise(x*6.3,z*6.3,25),n3=noise(x*18,z*18,26);let e=9;for(const [X0,w] of BANDS){const d=abs(x-X0*q.h)-w;if(abs(d)<abs(e))e=d;}const f=torn>.3?9:rimd-FRAME;
      h[c]=dent(q,x,z)*.75+.0065*(noise(x*6.5,z*6.5,27)-.5)+.0032*(noise(x*15,z*15,28)-.5);
      a[o]+=.30*exp(-((e/.05)**2))*(e>0?1:.25)+(f<8?.26*exp(-((f/.06)**2))*(f>0?1:.2):0)+.36*ease(.50,.78,n1*.55+n2*.45)+.25*ease(.5,.75,noise(x*.7,z*5.5,31))*ease(.35,.65,n1)+.55*torn*(.4+.8*n2)+.30*ease(.10,0,rimd)*n2;
      // Rubbed bright: along the edges of bands and frame, on the ridges round the dents, and two broad lanes where all that ever slid off it has gone.
      const edges=max(exp(-(((e+.016)/.014)**2)),f<8?exp(-(((f+.016)/.014)**2)):0,exp(-(((rimd-.010)/.020)**2)));let ridge=0;for(const d of DENTS){const g=from(d,q,x,z);if(g<1.5)ridge=max(ridge,exp(-(((g-1.05)/.17)**2))*d[3]*8*ease(.40,.75,noise(x*5.1,z*5.1,30)));}
      const lane=ease(.12,.55,abs(k))*exp(-(((z/q.w-.05*sin(k*4))/.52)**2))*(.35*ease(.50,.80,noise(x*.9,z*34,32)*.7+n3*.3)+.65*ease(.58,.80,noise(x*.5,z*70,33)*.75+n2*.25));a[o+1]=max(a[o+1],edges*(.40+.75*n2),ridge*(.3+.9*n2),lane*.50);
      // Moss and earth: where water stays: before the frame at both ends and sides, in the dents, along its inner side (there the rock drips on it).
      const wet=.55+.9*n1;let m=max(f>0&&f<.5?exp(-((f/(.05+.09*n1))**2))*(.45+.55*ease(.5,.95,abs(k))+.45*ease(-.2,-.9,z/q.w)):0,abs(e)<.4&&e>0?exp(-((e/(.05+.06*n1))**2))*.55:0)*wet;for(const d of DENTS){const g=from(d,q,x,z);if(g<1.5)m=max(m,exp(-g*g*2.8)*d[3]*13*(.3+.9*n1));}
      m=max(m,ease(-.55,-.98,z/q.w)*ease(.40,.70,n1*.7+n2*.3)*.9,torn*ease(.45,.7,n1)*.7);a[o+2]=m*(1-.9*lane)+.22*(n3-.5);shade[c]*=(1-.5*(e>0?exp(-e/.022):0))*(1-.5*(f>0&&f<8?exp(-f/.022):0));}
    // The great cut that never went through, and scratches.
    const cut=(x0,z0,x1,z1,w,v)=>put(min(x0,x1)-.1,min(z0,z1)-.1,max(x0,x1)+.1,max(z0,z1)+.1,(o,p,g,c)=>{const L=hypot(x1-x0,z1-z0),k=((p-x0)*(x1-x0)+(g-z0)*(z1-z0))/L/L;if(k<0||k>1)return;const d=abs((p-x0)*(z1-z0)-(g-z0)*(x1-x0))/L,s=min(1,8*k,8*(1-k));h[c]-=v*.016*s*exp(-((d/w)**2));most(o+1,v*s*exp(-(((d-w*1.5)/(w*.6))**2)));if(d<w*.8)a[o+3]=max(a[o+3],v*s);});
    cut(-.36*q.h,-.72*q.w,-.10*q.h,.80*q.w,.020,1);cut(.30*q.h,.62*q.w,.22*q.h,-.35*q.w,.018,.8);
    for(let k=0;k<90;k++){const s=k%2?1:-1,x=s*q.h*(.15+.6*r(k,16)),z=(r(k,17)*2-1)*q.w*.75,l=.25+1.1*r(k,19)**2,t=(r(k,18)-.5)*.35;cut(x,z,x+s*l,z+l*t,.006,.5);}
    const A=new Uint8Array(n*4),B=new Uint8Array(n*4),b8=v=>max(0,min(255,v*255));for(let j=0,c=0,o=0;j<NZ;j++)for(let i=0;i<NX;i++,c++,o+=4){for(let k=0;k<4;k++)A[o+k]=b8(a[o+k]*(k?1:.85));const x=(h[c-(i>0?1:0)]-h[c+(i<NX-1?1:0)])/(2*D),z=(h[c-(j>0?NX:0)]-h[c+(j<NZ-1?NX:0)])/(2*D);B[o]=b8(.5-x*.8);B[o+1]=b8(.5-z*.8);B[o+2]=b8(shade[c]);B[o+3]=255;}
    return q.worn={box,NX,NZ,a:A,b:B};
  }
  // ---------- the oak under it, the straps and eyes of its hinge ----------
  function under(b,q){
    b.bone=0;const y0=x=>R.top(q,x)-R.IRON-.004,N=5,W=2*(q.w-R.IN)/N,X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
    // So far a balk goes at z, before the outline comes in on it.
    const reach=(z,s)=>{let x=q.h;while(x>R.MID&&max(R.outline(q,s*x,z-W*.42),R.outline(q,s*x,z+W*.42))>-R.IN)x-=.04;return x;};
    for(const s of [-1,1])for(let i=0;i<N;i++){const z=-q.w+R.IN+W*(i+.5),id=hash(i,s,41),x1=reach(z,s)-.02-.10*hash(i,s,42),lo=.012*(hash(i,s,43)-.5),mid=u=>[s*u,y0(u)-R.OAK/2+lo,z];if(x1<R.MID+.4)continue;
      balk(b,R.MID+.03*hash(i,s,44),x1,mid,Z,Y,W/2-.010,R.OAK/2-.004,OAK,id,(a,c)=>c>.6?.10:c<-.6?.42:(abs(z)>q.w*.6&&a*z>0?.62:.16),{old:.4+.4*id,flip:-s});}
    // The beams across under both ends, bolted through.
    for(const s of [-1,1]){const x=s*q.beam,y=y0(x)-R.BEAM-.035;balk(b,-q.w*.80,q.w*.80,u=>[x+.012*sin(u*2.1),y+.010*sin(u*3),u],X,Y,R.BEAM,R.BEAM+.035,OAK,.25+.5*(s>0),(a,c)=>c>.6?.12:c<-.6?.45:.60,{old:.6,flip:1});
      for(const k of [-.62,-.2,.24,.64])bar(b,[x,y-R.BEAM-.03,k*q.w],[x,y-R.BEAM-.085,k*q.w],()=>.055,6,1,FORGED,[.5,.5,.8,0]);}
    // Two straps, as on the door of a castle: from the eyes out under the oak, thinner to their ends; each ends in a point.
    for(const L of LONGS){const z=L*q.w,long=min(2.75,q.h*.66);for(const s of [-1,1]){const at=u=>{const k=ease(.02,.17,u);return [s*(R.R1*.75+(long-R.R1*.75)*u),mix(-R.PIN+.02,y0(s*long*u)-R.OAK-.022,k)];},w=u=>(.125-.045*u)*(u>.90?max(.05,1-((u-.90)/.10)**1.5):1)*(1+.45*exp(-(((u-.89)/.035)**2)));
        for(const side of [1,-1])b.sheet(6,30,(u,v)=>{const [x,y]=at(max(0,min(1,v))),k=u*2-1;return [x,y-side*(.020*(1-pow(abs(min(1,max(-1,k))),6))),z+k*w(max(0,min(1,v)))];},(u,v)=>[[v*long,(u-.5)*.2,(1-abs(u*2-1))*.08,FORGED],[.6,side>0?.45:.12,.7,0]],side*-s);
        for(const u of [.24,.42,.60,.78]){const [x,y]=at(u);bar(b,[x,y-.015,z],[x,y-.060,z],()=>.048,6,1,FORGED,[.4,.5,.7,0]);}}
      bar(b,[0,-R.PIN,z-q.w*.34],[0,-R.PIN,z+q.w*.34],v=>R.R1*(1+.05*exp(-(((v-.04)/.03)**2))+.05*exp(-(((v-.96)/.03)**2))),26,14,FORGED,(u,v)=>[.55,.34+.25*sin(u*TAU+1),.6,0],{rough:.05,edge:v=>.01+.3*min(v,1-v)});}
  }
  // ---------- what stands still: told from the middle of the pin: x along the plate as it lies level, y up, z out ----------
  // P: the plate (tipPlate).
  function still(b,P){
    b.bone=1;const q=P.q,own=p=>{const d=sub(p,P.O);return [dot(d,P.X0),d[1],dot(d,P.N)];},foot=own(P.stay[1]),boss=own(P.boss);
    bar(b,[0,0,-P.root],[0,0,q.w+R.NOSE-.12],()=>R.R0,20,26,FORGED,(u,v)=>[.45,.5+.3*sin(u*TAU),.55,0],{rough:.06,seed:7});
    // Its head outside, and the wedge through it that keeps the plate on.
    bar(b,[0,0,q.w+.19],[0,0,q.w+.41],v=>.25*(1-.10*abs(v*2-1)**4),8,4,FORGED,(u,v)=>[.7,.75,.5,0],{edge:v=>.01+.1*min(v,1-v),dome:.0});bar(b,[-.36,.03,q.w+.45],[.33,-.03,q.w+.45],v=>.050-.016*v,5,3,FORGED,[.3,.8,.6,0]);
    for(const z of [-.30,.02])bar(b,[0,0,z-.055],[0,0,z+.055],()=>.215,18,2,FORGED,[.5,.4,.7,0],{edge:v=>.01+.05*min(v,1-v)*2});
    // The stay, with a shoe where it meets the pin.
    bar(b,[0,-.12,-.14],foot,v=>.118+.05*exp(-((v/.05)**2))+.05*exp(-(((v-1)/.10)**2)),14,18,FORGED,(u,v)=>[.35,.45,.6,0],{rough:.10,seed:9});
    // Two bosses that sit in the rock: three steps and a ring of bolts each.
    const n=[own(add(P.O,P.n))].map(unit)[0];for(const [c,k,ax] of [[boss,1,[0,0,1]],[foot,.70,n]]){const x=unit(cross([0,1,0],ax)),y=cross(ax,x),S=[[.62,-.55],[.60,.10],[.55,.16],[.45,.17],[.42,.24],[.32,.27],[.28,.34],[.17,.36]];
      b.sheet(30,S.length-1,(u,v)=>{const a=u*TAU,s=max(0,min(.9999,v))*(S.length-1),i=floor(s),f=s-i,r=mix(S[i][0],S[i+1][0],f)*k*(1+.05*(noise(cos(a)*2+4,sin(a)*2+4,13)-.5)),h=mix(S[i][1],S[i+1][1],f)*k;return add(add(add(c,x,cos(a)*r),y,sin(a)*r),ax,h);},(u,v)=>[[u*3,v,.02+.05*abs(sin(v*PI*3.5)),FORGED],[.2,.55+.2*sin(u*TAU),.75,0]],1);
      for(let i=0;i<8;i++){const a=(i+.3)*TAU/8,p=add(add(c,x,cos(a)*.505*k),y,sin(a)*.505*k);bar(b,add(p,ax,.15*k),add(p,ax,.225*k),()=>.052*k,6,1,FORGED,[.6,.7,.5,0]);}}
  }
  // ---------- its chains: where they hang on it [x, z], their links ----------
  const hooks=q=>[[-.90*q.h,.70*q.w],[.93*q.h,-.30*q.w]];
  function chains(b,q){
    hooks(q).forEach(([x,z],m)=>{b.bone=0;const y=R.top(q,x)-R.IRON;b.sheet(14,7,(u,v)=>{const a=u*TAU,e=v*TAU;return [x+(.085+.024*cos(e))*cos(a),y-.045+(.085+.024*cos(e))*sin(a),z+.024*sin(e)];},()=>[[0,0,.05,FORGED],[.4,.5,.7,0]],1);
      for(let i=0;i<LINKS[m];i++){b.bone=2+(m?LINKS[0]:0)+i;const long=LINK*.5+.026,wide=.066,r=.0205*(1+.08*hash(i,m,51)),last=i===LINKS[m]-1;
        // (Each hangs from [0,0,0] down along -y; every second one is turned by a quarter; the last one is torn open.)
        b.sheet(20,6,(u,v)=>{const a=(last?.10+.80*u:u)*TAU+PI/2,e=v*TAU,c=cos(a),s=sin(a),sx=sign(c)*pow(abs(c),.8),sy=sign(s)*pow(abs(s),.9),p=[sx*(wide+r*cos(e)),-LINK*.5+sy*(long+r*cos(e)),r*sin(e)];return i%2?[p[2],p[1],p[0]]:p;},(u,v)=>[[u*.6,v*.12,.03+.02*cos(v*TAU),FORGED],[hash(i,m,52),.72,.8,0]],i%2?-1:1);}});
  }
  // ---------- what grows on it ----------
  function leaf(b,p,d,n,l,w,tone,curl=.3,nv=3,sway=.05,kind=0){const x=unit(cross(d,n)),up=unit(cross(x,d)),n0=b.B.length;for(let j=0;j<=nv;j++){const v=j/nv,c=add(add(p,d,l*v),up,-curl*l*v*v),wide=w*(kind?sin(PI*min(1,.12+v*.88))**.8:1-v*.92);for(const s of [-1,1])b.v(add(c,x,s*wide),unit(add(add(up,x,s*.35),d,curl*v)),[s,v,tone,LEAF],[hash(p[0]*90,p[2]*90,l*50),.9,kind,sway*v*v]);}for(let j=0;j<nv;j++){const a=n0+j*2;b.f(a,a+1,a+2);b.f(a+1,a+3,a+2);}}
  function plants(b,q){
    b.bone=0;const r=(k,n)=>hash(k,n,51),UP=[0,1,0];
    // Cushions of moss and tufts of grass: along its inner side and in its torn end, where nobody treads.
    for(let k=0;k<44;k++){const end=k%4===0,x=end?-q.h*(.78+.14*r(k,1)):(r(k,1)*1.7-.85)*q.h,z=end?(r(k,2)*1.6-.8)*q.w:-q.w+FRAME+.06+.32*r(k,2)**2;if(R.outline(q,x,z)>-.14)continue;const s=.05+.08*r(k,3),long=1.5;
      const wide=a=>s*(.55+.75*noise(cos(a)*1.3+k*3,sin(a)*1.3+k,61)+.42*noise(cos(a)*4+k*5,sin(a)*4,63)),high=(e,x1,z1)=>s*.42*pow(max(0,1-e*e),1.15)*(.55+.9*noise(x1*7,z1*7,62)),on=.004+(abs(z)>q.w-FRAME?.03:0);
      b.sheet(18,5,(u,v)=>{const a=u*TAU,e=max(.002,v),g=wide(a)*e,x1=x+cos(a)*g*long,z1=z+sin(a)*g;return [x1,face(q,x1,z1)+high(e,x1,z1)-.008+on,z1];},(u,v,w)=>[[w[0],w[2],.3,MOSS],[r(k,29),.95-.3*v,.9,0]],1);
      for(let i=0;i<22;i++){const a=(i+.8*r(i,k+60))*TAU/16,e=i<16?.86+.12*r(i,k+61):.25+.5*r(i,k+61),g=wide(a)*e,x1=x+cos(a)*g*long,z1=z+sin(a)*g;if(R.outline(q,x1,z1)>-.03)continue;leaf(b,[x1,face(q,x1,z1)+high(e,x1,z1)-.010+on,z1],unit([cos(a)*(.4+e),.35+.9*r(i,k+62),sin(a)*(.4+e)]),UP,.026+.040*r(i,k+63),.009+.007*r(i,k+64),.02+.30*r(i,k+65),.35,1,.008,0);}
      if(r(k,5)<.55){const m=6+floor(r(k,6)*7),big=.75+.6*r(k,7);for(let i=0;i<m;i++){const a=(i+r(k*7+i,7))*TAU/m;leaf(b,[x+cos(a)*.03,face(q,x,z)-.01,z+sin(a)*.03],unit([cos(a)*.7,1.1+.8*r(k*5+i,8),sin(a)*.7]),UP,.20*big*(.6+.7*r(k*3+i,9)),.0075,r(k,11),.35,3,.05*big,0);}}}
    // Beards of moss and roots that hang from its edge and from the oak.
    for(let k=0;k<150;k++){const t=(k+r(k,31))/150,[x,z]=edge(q,t);if(r(k,32)<.42-.25*(z<0)||abs(x)<.4)continue;const m=2+floor(4*r(k,30)),L=.09+.42*r(k,33)**2.4;for(let i=0;i<m;i++){const g=(r(k*9+i,38)-.5)*.10,l=L*(.45+.65*r(k*9+i,39));leaf(b,[x*.997+g,face(q,x,z)-R.IRON*.8,z*.995],unit([.10*(r(k*9+i,34)-.5)+.06*sign(x),-1,.10*sign(z)+.1*(r(k*9+i,35)-.5)]),[0,0,1],l,.0035+.0045*r(k*9+i,36),.25+.35*r(k*9+i,37),.10,4,.10*l/.4,0);}}
  }
  function solid(P){const b=new Bag();iron(b,P.q);under(b,P.q);still(b,P);chains(b,P.q);plants(b,P.q);return b;}
  return {IRON,OAK,RIVET,FORGED,MOSS,LEAF,BONES,LINKS,LINK,hash,noise,Bag,solid,wear,face,rim,edge,hooks,rivetsOf};
})();

// ---------- what it is made of, and how it is lit ----------
const tipStuff=(()=>{
  // Noise in space: slope and height, 32 a side, round and round.
  let map=null;const noise=()=>{if(map)return map;const N=32,{hash}=tipForm,H=new Float32Array(N*N*N),d=new Uint8Array(N*N*N*4),at=(x,y,z)=>H[((z+N)%N*N+(y+N)%N)*N+(x+N)%N],cell=(c,s)=>{const g=N/c,V=(i,j,k)=>hash((i+c)%c+s*31,(j+c)%c,(k+c)%c);return (x,y,z)=>{const i=x/g|0,j=y/g|0,k=z/g|0,e=t=>t*t*(3-2*t),u=e(x/g-i),v=e(y/g-j),w=e(z/g-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(V(i,j,k),V(i+1,j,k),u),m(V(i,j+1,k),V(i+1,j+1,k),u),v),m(m(V(i,j,k+1),V(i+1,j,k+1),u),m(V(i,j+1,k+1),V(i+1,j+1,k+1),u),v),w);};},a=cell(8,1),b=cell(16,2);
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++)H[i]=a(x,y,z)*.66+b(x,y,z)*.34;
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const q=[at(x+1,y,z)-at(x-1,y,z),at(x,y+1,z)-at(x,y-1,z),at(x,y,z+1)-at(x,y,z-1)];for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,127.5+q[j]*230));d[i*4+3]=H[i]*255;}
    map=new THREE.Data3DTexture(d,N,N,N);map.wrapS=map.wrapT=map.wrapR=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;};
  // On the great giant: his world's light, the shadow of the near rock; on the small leg: its own sun and air (giant-art.js).
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);float g=clamp(1.-dot(n,sun),0.,1.);vec3 q=(nearMat*vec4(vF+n*(.12+.24*g)+sun*.10*g,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006-.0008*g,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    #define SUNC sunCol
    #define SKYC skyCol
    #define TONE vec3(.84,.79,.70)
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}`;
  const LEG=`varying vec3 vF,vW;const vec3 TONE=vec3(1.);const vec3 sun=vec3(.5013,.6016,-.6217);uniform float seen;const vec3 SUNC=vec3(1.22,1.02,.72),SKYC=vec3(.24,.30,.37);
    float sunny(vec3 n){return seen;}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.17,.145,.105),SKYC,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}`;
  const NB=tipForm.BONES,VERT=`attribute vec4 q,tell;attribute float bone;uniform mat4 B[${NB}],here;uniform vec3 tug;uniform float time;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;
    void main(){mat4 b=B[int(bone+.5)];vec3 o=position;if(tell.w>0.){float a=position.x*3.+position.z*2.;o+=tell.w*(tug+vec3(sin(time*2.1+a)*.35,sin(time*1.6+a*1.7)*.2,sin(time*1.9+a*.8)*.3));}
      vec4 f=modelMatrix*(b*vec4(o,1.));vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*mat3(b)*normal;vP=position;vQ=q;vT=tell;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const FRAG=env=>`precision highp sampler3D;${env}
    uniform sampler3D noiseMap;uniform sampler2D wearA,wearB;uniform vec4 box;uniform float own,time;uniform vec4 cuts[8];varying vec3 vN,vP;varying vec4 vQ,vT;
    vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}
    // Rust: a dark skin of it at its borders, orange where it is thick and wet.
    vec3 rusty(float a,float b,float thick){vec3 R=mix(vec3(.050,.023,.012),vec3(.215,.092,.034),clamp(a*.7+b*.7-.15,0.,1.));return mix(R,vec3(.262,.122,.048)*(.65+.6*b),thick*.70);}
    void main(){int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),fine=1.-smoothstep(5.,18.,away),id=vT.x,open=vT.y,e=vQ.z;vec3 n=normalize(vN),to=normalize(cameraPosition-vW),P=vP+own*3.7+(s==1?id*9.:0.);
      vec4 g1=G(P,2.2),g2=G(P.zxy+3.,.70),g3=G(P+id*5.,.21),g4=G(P.yzx,.062);g3.a=mix(.5,g3.a,1.-smoothstep(20.,60.,away));g4=mix(vec4(0.,0.,0.,.5),g4,fine);
      float fr=(g3.a-.5)*.5+(g4.a-.5)*.4;vec3 col,nl=n,tint=vec3(.6);float gloss=0.,soft=0.;
      if(s==0){   // his iron, as his armour is: grey-blue, beaten; rust that ran down from its rivets and seams, edges rubbed bright, moss only where the water stays (wearA, wearB: tipForm.wear)
        vec2 at=(vP.xz-box.xy)/box.zw;vec4 A=texture(wearA,at),B2=texture(wearB,at);
        vec3 a=mix(vec3(.052,.058,.064),vec3(.206,.217,.228),clamp(.50+.9*(g2.a-.5)+.8*(g1.a-.5)+.30*(id-.5),0.,1.))*(.74+.34*g3.a+.18*g4.a);a*=1.-.60*smoothstep(.15,.8,A.a+fr*.4);a*=TONE;
        float rs=A.r+fr*.42+.16*(g2.a-.5),rust=smoothstep(.20,.52,rs);col=mix(a,rusty(g3.a,g4.a,smoothstep(.55,.95,rs)),rust*.90);
        float worn=smoothstep(.34,.66,A.g+fr*.62)*(1.-.55*rust);col=mix(col,vec3(.285,.292,.292)*(.55+.60*g4.a+.25*g3.a),worn*.72);
        vec3 X1=dFdx(vW),Y1=dFdy(vW);vec2 p1=dFdx(vP.xz),p2=dFdy(vP.xz);float det=p1.x*p2.y-p1.y*p2.x;vec2 sl=(B2.xy-.5)/.8;if(abs(det)>1e-12)nl=normalize(n+((X1*p2.y-Y1*p1.y)*sl.x+(Y1*p1.x-X1*p2.x)*sl.y)/det);
        nl=normalize(nl-(g2.xyz*.05+g3.xyz*(.09+.22*rust)+g4.xyz*(.05+.28*rust)));gloss=.30*(1.-.88*rust)+.26*worn;tint=vec3(.66,.68,.71)*TONE;
        float mo=A.b+fr*.55+.12*(g2.a-.5),earth=smoothstep(.26,.40,mo),m=smoothstep(.42,.56,mo);col=mix(col,mix(vec3(.030,.021,.013),vec3(.105,.076,.048),g3.a*.6+g4.a*.5),earth*.85);
        vec3 M=mix(vec3(.018,.030,.008),vec3(.105,.132,.036),clamp(g3.a*.7+g4.a*.8-.25,0.,1.));M=mix(M,vec3(.17,.16,.055),smoothstep(.58,.74,g2.a)*.5);col=mix(col,M,m*.96);gloss*=1.-max(m,earth);nl=normalize(mix(nl,n-(g3.xyz*.30+g4.xyz*.70),m));
        col*=B2.b;
      }else if(s==1){   // oak, two hundred years in rain and sun: grey where the light falls, brown and wet under the iron; long grain, long cracks; black stains where bolts go through
        vec3 w=vec3(vQ.x*.16,vQ.y,id*7.);vec4 f1=G(w,.30),f2=G(w*vec3(1.,3.,1.)+2.,.16),f3=G(w*vec3(2.,9.,1.)+5.,.12);float grain=f1.a*.45+f2.a*.35+f3.a*.20*fine+.10*(1.-fine);
        vec3 grey=mix(vec3(.085,.078,.068),vec3(.300,.285,.255),clamp(grain*1.5-.25,0.,1.)),brown=mix(vec3(.032,.021,.013),vec3(.150,.100,.060),clamp(grain*1.5-.3,0.,1.));float sky=smoothstep(.30,.62,open+.25*(g2.a-.5));col=mix(brown,grey,sky*.9);col*=.80+.45*fract(id*7.3);
        float crack=smoothstep(.030,.0,abs(f1.a-.5)+.02*f2.a)*smoothstep(.45,.62,g1.a*.5+g2.a*.5);col*=1.-.80*crack;col*=.55+.45*smoothstep(.0,.05,e+.02*(g3.a-.5));
        float rot=smoothstep(.56,.70,g1.a*.45+g2.a*.35+g3.a*.2+.10*(vT.z-.5));col=mix(col,vec3(.028,.020,.013)*(.6+g4.a),rot*.6);float iron=smoothstep(.60,.74,g2.a*.6+g1.a*.4);col=mix(col,rusty(g3.a,g4.a,.4)*.8,iron*.30);
        float green=smoothstep(.55,.72,g1.a*.5+g3.a*.3+fr*.4+.12*(1.-sky));col=mix(col,vec3(.055,.068,.026)*(.6+.8*g4.a),green*.55);
        nl=normalize(n-(g3.xyz*.16+g4.xyz*.16+f1.xyz*.10));gloss=.05;tint=vec3(.5);}
      else if(s==2){   // its rivets: old bronze, brown and dull, their heads rubbed
        col=mix(vec3(.040,.027,.017),vec3(.150,.092,.044),clamp(g3.a*1.1-.05,0.,1.))*(.6+.8*g2.a);col=mix(col,vec3(.150,.066,.026),smoothstep(.45,.65,g3.a*.5+g2.a*.5)*.6);float rub=smoothstep(.062,.108,e+.04*(g3.a-.5))*(.35+.65*smoothstep(.3,.6,g1.a));col=mix(col,vec3(.36,.285,.180)*(.7+.5*g4.a),rub*.85);gloss=.22+.45*rub;tint=vec3(1.,.78,.52);nl=normalize(n-g3.xyz*.2-g4.xyz*.12);}
      else if(s==3){   // forged, black from the fire once, eaten by rust: pin, straps, stay, chains; bright where iron turns on iron
        vec3 a=mix(vec3(.030,.030,.031),vec3(.125,.124,.122),clamp(.45+.9*(g2.a-.5)+.6*(g3.a-.5),0.,1.))*TONE;float rs=.30+.55*(vT.z-.5)+fr*.75+.5*(g2.a-.5)+.3*(g1.a-.5),rust=smoothstep(.12,.50,rs);col=mix(a,rusty(g3.a,g4.a,smoothstep(.42,.85,rs)),rust*.92);
        float rub=smoothstep(.055,.012,e+.05*(g3.a-.5))*smoothstep(.42,.60,g2.a+.3*g4.a-.1);col=mix(col,vec3(.300,.300,.295)*(.6+.6*g4.a),rub*.75);col*=.62+.38*smoothstep(.10,.45,open);
        nl=normalize(n-(g3.xyz*(.14+.20*rust)+g4.xyz*(.08+.26*rust)));gloss=.20*(1.-.85*rust)+.30*rub;tint=vec3(.62,.64,.66);}
      else if(s==5){col=mix(vec3(.030,.048,.013),vec3(.125,.165,.044),clamp(g3.a*.7+g4.a*.8-.25,0.,1.))*(.8+.5*id);col=mix(col,vec3(.20,.19,.07),smoothstep(.55,.72,g2.a)*.45);nl=normalize(n-(g3.xyz*.35+g4.xyz*.75));soft=.35;}
      else{float v=vQ.y,t=vQ.z;col=mix(vec3(.060,.092,.022),vec3(.20,.225,.070),clamp(t*.7+v*.45,0.,1.));col=mix(col,vec3(.26,.22,.09),smoothstep(.72,1.,t));soft=.55;}
      // (Close by, where one stands or hangs: a finer grain, small pits, scale.)
      if(s!=6&&away<4.5){float near=1.-smoothstep(1.2,4.5,away);vec4 g5=G(P.zxy,.019);float grain=g5.a*.65+g4.a*.35,pit=smoothstep(.40,.27,grain);float iron=s==0?1.:0.;col*=1.+near*((grain-.5)*(s==1?.8:s==5?2.1:mix(1.05,.55,iron))-mix(.42,.13,iron)*pit);gloss*=1.-.6*near*pit;nl=normalize(nl-near*(g5.xyz*(s==5?.85:.30)+g4.xyz*.12));}
      // The holes of the picks in the oak: dark, their edges pale.
      if(s==1)for(int i=0;i<8;i++){float d=distance(vP,cuts[i].xyz)+.012*(g4.a-.5);if(cuts[i].w>.5){col=mix(col,vec3(.46,.37,.25),(1.-smoothstep(.045,.085,d))*.8);col*=1.-.92*(1.-smoothstep(.022,.040,d));}}
      if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);if(s==6&&dot(n,to)<0.)nl=-n;
      float k=sunny(n)*mix(.25,1.,smoothstep(.12,.5,open));vec3 l=light(nl,mix(.08,1.,open),k);if(soft>0.)l=mix(l,(light(nl,open,k)+light(-nl,open,k)*.7)*.7,soft);vec3 c=col*l*1.12,r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.),ry=smoothstep(-.35,.6,r.y),sp=max(0.,dot(r,sun));
      c+=gloss*(mix(vec3(.10,.09,.07),SKYC*1.05,ry)*mix(tint*.20,vec3(.5),fz)*mix(.2,1.,open)*.6+tint*SUNC*k*(.045*pow(sp,5.)+.32*pow(sp,34.)));
      gl_FragColor=vec4(finish(c),1.);}`;
  // q: the form of the plate. host: {world, cubes}: the great giant's; null: the small leg.
  function material(host,q){
    const w=tipForm.wear(q),tex=d=>{const t=new THREE.DataTexture(d,w.NX,w.NZ,THREE.RGBAFormat);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;};
    const u={time:{value:0},own:{value:0},tug:{value:new THREE.Vector3()},seen:{value:1},cuts:{value:Array.from({length:8},()=>new THREE.Vector4())},B:{value:new Float32Array(NB*16)},noiseMap:{value:noise()},wearA:{value:tex(w.a)},wearB:{value:tex(w.b)},box:{value:new THREE.Vector4(...w.box)}},common={side:THREE.DoubleSide};let m;
    if(host){const U=host.cubes.U;m=host.world.shader({...common,uniforms:{...u,here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},vertexShader:VERT,fragmentShader:FRAG(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);}
    else m=new THREE.ShaderMaterial({...common,uniforms:{...u,here:{value:new THREE.Matrix4()}},vertexShader:VERT,fragmentShader:FRAG(LEG)});
    return m;
  }
  function geometry(P){const b=tipForm.solid(P),g=new THREE.BufferGeometry();for(const [k,a,n] of [['position',b.P,3],['normal',b.N,3],['q',b.Q,4],['tell',b.T,4],['bone',b.B,1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(new THREE.BufferAttribute(new (b.B.length>65535?Uint32Array:Uint16Array)(b.I),1));return g;}
  return {noise,material,geometry,NB};
})();

// ---------- a chain that hangs from it ----------
// n links; from: where it hangs (his part's metres). step(dt, at, pull): pull: what draws at it besides its weight [x, y, z] (m/s2). P: its joints.
const tipChain=(n,L,at)=>{
  const P=Array.from({length:n+1},(_,i)=>[at[0],at[1]-i*L,at[2]]),V=P.map(()=>[0,0,0]);let left=0;
  function sub(h,at,pull){
    P[0]=[...at];const was=P.map(p=>[...p]);
    for(let i=1;i<=n;i++)for(let k=0;k<3;k++){V[i][k]=(V[i][k]+(pull[k]-(k===1?15:0))*h)*(1-.55*h);P[i][k]+=V[i][k]*h;}
    for(let m=0;m<6;m++)for(let i=1;i<=n;i++){const a=P[i-1],b=P[i],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1e-6,e=(l-L)/l,w=i===1?1:.5;for(let k=0;k<3;k++){b[k]-=d[k]*e*w;if(i>1)a[k]+=d[k]*e*(1-w);}}
    for(let i=1;i<=n;i++)for(let k=0;k<3;k++)V[i][k]=(P[i][k]-was[i][k])/h;
  }
  return {P,step(dt,at,pull){if(Math.hypot(...at.map((v,i)=>v-P[0][i]))>1.5)for(let i=0;i<=n;i++){P[i]=[at[0],at[1]-i*L,at[2]];V[i]=[0,0,0];}left=Math.min(.1,left+dt);const from=[...P[0]],N=Math.floor(left*120);for(let i=1;i<=N;i++)sub(1/120,from.map((v,k)=>v+(at[k]-v)*i/N),pull);left-=N/120;}};
};

// ---------- one of them ----------
// c: {w: tipPlate, to, fro, e}. view(camera, dt, on, pull: his pull, told in his part), on(event), gone().
function tipLook(scene,level,c){
  const R=tipRules,S=tipStuff,F=tipForm,{min,max,exp,abs,hypot,sin,floor,round}=Math,{add,sub,dot,unit,cross}=R,V3=THREE.Vector3,M4=THREE.Matrix4,w=c.w,q=w.q,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,SHOW=220,FRO=new M4(),X=new M4(),v0=new V3(),O=w.O.map(round);
  const mat=S.material(host,q),geo=S.geometry(w),mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.name='tipping plate';scene.add(mesh);const u=mat.uniforms;u.own.value=((c.e.u||0)*.37+(c.e.v||0)*.71)%7;
  // On the great giant it throws a shadow as his near rock does (look.js: shades).
  let twin=null;if(host&&host.cubes.shades){twin=new THREE.Mesh(geo,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{B:u.B},vertexShader:`attribute float bone;uniform mat4 B[${S.NB}];void main(){gl_Position=projectionMatrix*modelViewMatrix*(B[int(bone+.5)]*vec4(position,1.));}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}));twin.frustumCulled=false;twin.matrixAutoUpdate=false;host.cubes.shades.add(twin);}
  // ---------- on his rock: rust that has run down from the pin for a hundred years, and (on the small leg) the plate's shadow: one sheet ----------
  const SUN=[.5013,.6016,-.6217],sheet=(()=>{
    const G=.25,[u0,u1,v0,v1]=host?[-1.8,1.8,-4.4,1.4]:[-7.5,7.5,-10,4.5],nu=round((u1-u0)/G)+1,nv=round((v1-v0)/G)+1,s0=cross([0,1,0],w.n),e=w.e,V=e.v-R.PIN,P=[],Q=[],I=[],ok=[];
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=u0+i*G,v=v0+j*G,h=w.high(e.u+a,V+v),bad=h!==h,g=bad?w.O:add(add(add(w.O,w.n,h+.03-w.out),s0,a),[0,1,0],v);P.push(...sub(g,O));Q.push(a,v,bad?-9:h);ok.push(!bad);}
    for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const k=j*nu+i,l=[k,k+1,k+nu,k+nu+1];if(!l.every(m=>ok[m]))continue;const d=l.map(m=>Q[m*3+2]);if(max(...d)-min(...d)>1.2)continue;I.push(k,k+1,k+nu,k+1,k+nu+1,k+nu);}
    // (q.z: 0 at the sheet's own border, 1 a metre in from it: there the shadow fades out.)
    {const n=new Uint8Array(nu*nv);for(let k=0;k<I.length;k++)n[I[k]]++;let W=Array.from(n,v=>v>=6?4:0);for(let r=0;r<4;r++)W=W.map((v,k)=>v?min(v,1+min(...[1,-1,nu,-nu].map(d=>W[k+d]??0))):0);W.forEach((v,k)=>{Q[k*3+2]=v/4;});}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('q',new THREE.Float32BufferAttribute(Q,3));o.setIndex(I);o.computeVertexNormals();
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{noiseMap:{value:S.noise()},day:{value:1},body:{value:new M4()},rays:{value:host?0:1},sunL:{value:new V3()},sunS:{value:new V3()},still:{value:new M4()},foot:{value:new V3()},h:{value:new THREE.Vector3(q.h,q.sag,q.w)},Z:{value:q.P.map(p=>new THREE.Vector2(...p))}},
      vertexShader:'attribute vec3 q;varying vec3 vQ,vP,vM;varying float far;void main(){vQ=q;vP=position;vM=normal;vec4 e=modelViewMatrix*vec4(position,1.);far=length(e.xyz);gl_Position=projectionMatrix*e;}',
      fragmentShader:`precision highp sampler3D;uniform sampler3D noiseMap;uniform float day,rays;uniform mat4 body,still;uniform vec3 sunL,sunS,foot,h;uniform vec2 Z[${q.P.length}];varying vec3 vQ,vP,vM;varying float far;
        float N(vec3 p){return texture(noiseMap,p/8.).a;}
        float gap(vec3 p,vec3 d,vec3 a,vec3 b){vec3 u=b-a,w=p-a;float B=dot(d,u),C=dot(u,u),D=dot(d,w),E=dot(u,w),n=C-B*B,t=clamp(n>1e-5?(E-B*D)/n:E/C,0.,1.),s=max(B*t-D,0.);return length(w+d*s-u*t);}
        float outline(vec2 p){float d=1e9,s=1.;for(int i=0,j=${q.P.length-1};i<${q.P.length};j=i,i++){vec2 e=Z[j]-Z[i],w=p-Z[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=Z[i].y,p.y<Z[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s*=-1.;}return s*sqrt(d);}
        void main(){float x=vQ.x,y=vQ.y,n1=N(vP*1.1)*.6+N(vP*3.7)*.4,n2=N(vP*9.);vec3 c=vec3(0.);float a=0.;
          // Rust: a stain round the pin's boss and round that of the stay, and streaks straight down from both.
          for(int i=0;i<2;i++){float y0=i==0?0.:-2.7,k=i==0?1.:.7,d=length(vec2(x,y-y0)),down=y0-y,w=.34*k*(1.+.35*down)+.25*(n1-.5);float st=(1.-smoothstep(.45*k,.95*k,d+.5*(n1-.5)))*.75;
            if(down>0.){float l=N(vec3(x*5.+float(i)*3.,y*.22,1.7))*.6+N(vec3(x*13.,y*.35,4.))*.4;st=max(st,(1.-smoothstep(w*.5,w,abs(x+.12*sin(y*1.3+float(i)))))*(1.-smoothstep(.6,2.9*k,down+1.5*(n1-.5)))*smoothstep(.36,.62,l)*.85);}
            c=mix(c,mix(vec3(.10,.045,.020),vec3(.27,.125,.050),n2),st*(1.-a*.5));a=max(a,st*.62);}
          c*=mix(.45,1.,day);
          // Its shadow, softer the farther it falls; the dark under the pin's boss.
          float dark=(1.-smoothstep(.40,.95,length(vec2(x,y+.10))))*.45;
          if(rays>.5){vec3 M=normalize(vM),sn=vec3(.5013,.6016,-.6217);if(dot(M,sn)<0.)M=-M;/* (rock that looks away from the sun is dark already) */float lit=smoothstep(.02,.30,abs(dot(normalize(vM),sn)));vec3 p=(body*vec4(vP,1.)).xyz;
            float sh=0.;/* (through the iron as it lies, step by step: the sun may stand along it) */vec3 D=sunL+step(abs(sunL),vec3(.002))*.004,a=(vec3(-h.x,-h.y-.34,-h.z)-.2-p)/D,b=(vec3(h.x,0.,h.z)+.2-p)/D,lo=min(a,b),hi=max(a,b);float t0=max(max(lo.x,lo.y),max(lo.z,0.)),t1=min(hi.x,min(hi.y,hi.z));
            if(t1>t0)for(int i=0;i<14;i++){float t=mix(t0,t1,(float(i)+.5)/14.);vec3 r=p+D*t;float s=.05+.030*t,e=abs(r.y+h.y*(r.x/h.x)*(r.x/h.x)+.17)-.17;if(e<s)sh=max(sh,1.-smoothstep(-s,s,max(e,outline(r.xz))));}
            vec3 q=(still*vec4(vP,1.)).xyz;sh=max(sh,1.-smoothstep(.10,.24,gap(q,sunS,vec3(0.,0.,-2.),vec3(0.,0.,h.z+.45))));sh=max(sh,1.-smoothstep(.06,.18,gap(q,sunS,vec3(0.,-.1,-.14),foot)));dark=max(dark,sh*.56*day*lit*smoothstep(0.,1.,vQ.z));}
          float A=1.-(1.-a)*(1.-dark);if(A<.01)discard;gl_FragColor=vec4(c*a*(1.-dark),A);}`});
    const g=new THREE.Mesh(o,m);g.frustumCulled=false;g.matrixAutoUpdate=false;g.renderOrder=-1;g.name='tipping plate: rust, shadow';scene.add(g);
    // (Told from the pin: what stands still.)
    const at=k=>[dot(k,w.X0),k[1],dot(k,w.N)],A=w.X0,N1=w.N,r=sub(w.O,O);m.uniforms.still.value.set(A[0],A[1],A[2],-dot(A,r),0,1,0,-r[1],N1[0],N1[1],N1[2],-dot(N1,r),0,0,0,1);m.uniforms.sunS.value.set(...at(SUN));m.uniforms.foot.value.set(...at(sub(w.stay[1],w.O)));return g;})();
  const B=u.B.value,pull=[0,0,0],hooks=F.hooks(q),chains=hooks.map(([x,z],m)=>tipChain(F.LINKS[m],F.LINK,w.outOf([x,R.top(q,x)-.22,z])));let t=0,was=9,moved=0,look=0,lit=1;
  // Column by column: x, y (along the piece), z and its place.
  const put=(i,x,y,z,p)=>{B.set([x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0]-O[0],p[1]-O[1],p[2]-O[2],1],i*16);};
  const sunAt=()=>{let n=0;for(const [x,z] of [[0,0],[.7,.3],[-.7,.3],[.4,-.6]]){const p=w.outOf([x*q.h,.4,z*q.w]);let s=.3,ok=1;while(s<22){const e=level.rock(p[0]+SUN[0]*s,p[1]+SUN[1]*s,p[2]+SUN[2]*s);if(e<.02){ok=0;break;}s+=max(.15,e*.9);}n+=ok;}return n/4;};
  function view(camera,dt,on,his=[0,0,0]){
    t+=dt;FRO.fromArray(c.fro);const at=v0.set(...w.O).applyMatrix4(FRO),far=at.distanceTo(camera.position),wait=!!(level.body&&level.body.S.wait);mesh.visible=on&&far<SHOW||wait;sheet.visible=on&&far<SHOW*.6||wait;if(twin)twin.visible=mesh.visible&&far<60;if(!mesh.visible)return;
    put(0,w.X,w.Y,w.N,w.outOf([0,0,0]));put(1,w.X0,[0,1,0],w.N,w.O);
    // Its chains: they hang straight down, whichever way it lies, and swing after it. (Each link between its two joints.)
    chains.forEach((k,m)=>{const [x,z]=hooks[m];k.step(dt,w.outOf([x,R.top(q,x)-R.IRON-.13,z]),his.map(v=>max(-30,min(30,v))*.6));for(let i=0;i<F.LINKS[m];i++){const a=k.P[i],b=k.P[i+1],y=unit(sub(a,b)),x1=unit(sub(w.X0,y.map(v=>v*dot(w.X0,y)))),z1=cross(x1,y);put(2+(m?F.LINKS[0]:0)+i,x1,y,z1,a);}});
    mesh.matrix.copy(FRO).multiply(X.makeTranslation(...O));sheet.matrix.copy(mesh.matrix);u.time.value=t;for(let i=0;i<8;i++){const h=(c.cuts||[])[i];if(h)u.cuts.value[i].set(h[0],h[1],h[2],1);else u.cuts.value[i].w=0;}
    // What grows on it: bent by its own way and by his (in its metres).
    {const l=hypot(...his),k=l>30?30/l:1,e=1-exp(-dt*7),g=w.s.w;[w.X,w.Y,w.N].forEach((a,i)=>{pull[i]+=(dot(his,a)*k*.055+(i===1?-g*2.2:0)-pull[i])*e;});u.tug.value.set(...pull);}
    if(!host&&(look-=dt)<=0){look=.4;lit=sunAt();}if(!host)u.seen.value+=(lit-u.seen.value)*min(1,dt*4);
    {const s=sheet.material.uniforms,[X1,Y1,N1]=[w.X,w.Y,w.N],r=sub(w.outOf([0,0,0]),O);s.body.value.set(X1[0],X1[1],X1[2],-dot(X1,r),Y1[0],Y1[1],Y1[2],-dot(Y1,r),N1[0],N1[1],N1[2],-dot(N1,r),0,0,0,1);s.sunL.value.set(dot(SUN,X1),dot(SUN,Y1),dot(SUN,N1));if(host){const night=host.world.night?host.world.night.k:0;s.day.value=1-.7*night;}else s.day.value=u.seen.value;}
    if(twin){twin.matrix.copy(mesh.matrix);moved+=dt;if(abs(w.s.a-was)>.004&&moved>.05){moved=0;was=w.s.a;host.cubes.S.stamp=(host.cubes.S.stamp||0)+1;}}
  }
  return {mesh,sheet,chains,view,on(){},gone(){scene.remove(mesh);scene.remove(sheet);geo.dispose();sheet.geometry.dispose();sheet.material.dispose();u.wearA.value.dispose();u.wearB.value.dispose();mat.dispose();if(twin){host.cubes.shades.remove(twin);twin.material.dispose();}}};
}
if(typeof module!=='undefined')module.exports={tipForm,tipChain};
