'use strict';
// THE SHIELD BEETLE: the tools its form is made with (pure). Then: foe-beetle-form.js (its form), foe-beetle-moves.js (joints and movement), foe-beetle.js (its rules), foe-beetle-light.js (light and stuffs), foe-beetle-body.js (draws one), foe-beetle-look.js (draws a herd), foe-beetle-sound.js, foe-beetle-room.js.
// Its own frame: x to its right, y to its head, z out of its back; metres. A form is a Bag: P places, N ways out, Q [across, along: metres on its own surface, metres to the next edge, stuff], T [dice, sky: how open it lies (baked), rust or heat, 1: inside of a shell], B bone, I triangles.
const beetleKit=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,pow,floor,exp}=Math,TAU=2*PI;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],clamp=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);};
  const hash=(x,y=0,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // A curve through numbers: line([t, v], ..)(t), smooth.
  const line=(...l)=>t=>{if(t<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(t<=l[i][0]){const [a,p]=l[i-1],[b,q]=l[i],h=b-a,k=(t-a)/h,s=i=>i<=0||i>=l.length-1?0:((l[i+1][1]-l[i][1])/(l[i+1][0]-l[i][0])+(l[i][1]-l[i-1][1])/(l[i][0]-l[i-1][0]))/2,m=i<2?(q-p)/h*1.3-s(i)*.3:s(i-1),n=i>l.length-2?(q-p)/h*1.3-s(i-1)*.3:s(i),k2=k*k,k3=k2*k;return (2*k3-3*k2+1)*p+(k3-2*k2+k)*h*m+(-2*k3+3*k2)*q+(k3-k2)*h*n;}return l[l.length-1][1];};
  class Bag{constructor(){this.P=[];this.N=[];this.Q=[];this.T=[];this.B=[];this.I=[];this.bone=0;}
    v(p,n,q,t){this.P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.Q.push(q[0],q[1],q[2],q[3]);this.T.push(t[0],t[1],t[2],t[3]);this.B.push(this.bone);return this.B.length-1;}
    f(a,b,c){this.I.push(a,b,c);}}
  const steps=n=>Array.from({length:n+1},(_,i)=>i/n);
  // A skin: f(u, v) -> [place, across, along, edge, stuff?, rust?]; us, vs: a number of steps or the places themselves. mid: a place on its inner side (which way is out). Its ways out come from the form itself, finer than its triangles.
  function net(f,us,vs,{wrap=false,mid=[0,0,0],fine=.004}={}){
    const U=typeof us==='number'?steps(us):us,V=typeof vs==='number'?steps(vs):vs,w=u=>wrap?((u%1)+1)%1:clamp(u),at=(u,v)=>f(w(u),clamp(v))[0],G=[];let o=0;
    const way=(u,v)=>cross(sub(at(u+fine,v),at(u-fine,v)),sub(at(u,v+fine),at(u,v-fine)));
    for(const v of V)for(const u of U){const g=f(w(u),v);let n=way(u,v);for(const e of [.01,.03,.06])if(len(n)<1e-9)n=way(u,v<.5?v+e:v-e);n=unit(n);G.push({p:g[0],g,n});o+=dot(n,sub(g[0],mid));}
    const s=o<0?-1:1;for(const g of G)g.n=mul(g.n,s);return {G,U,V,m:U.length,s};
  }
  function skin(b,f,us,vs,o={}){const {G,U,V,m,s}=net(f,us,vs,o),{stuff=1,t=[.5,1,0,0]}=o,i0=b.B.length;for(const {p,g,n} of G)b.v(p,n,[g[1],g[2],g[3]??.5,g[4]??stuff],[t[0],t[1],g[5]??t[2],t[3]]);faces(b,i0,m,V.length,s);return i0;}
  function faces(b,o,m,k,s){for(let j=0;j<k-1;j++)for(let i=0;i<m-1;i++){const a=o+j*m+i,c=a+1,d=a+m,e=d+1;if(s>0){b.f(a,c,e);b.f(a,e,d);}else{b.f(a,e,c);b.f(a,d,e);}}}
  // A shell: a skin with a thickness, its inner side and a round rim. rims: which sides have one: [v=0, u=1, v=1, u=0].
  function shell(b,f,us,vs,thick,o={}){
    const {G,U,V,m,s}=net(f,us,vs,o),{stuff=1,t=[.5,1,0,0],wrap=false,rims=wrap?[1,0,1,0]:[1,1,1,1],inner=stuff}=o,k=V.length,T=(g)=>typeof thick==='function'?thick(g):thick,i0=b.B.length;
    for(const {p,g,n} of G)b.v(p,n,[g[1],g[2],g[3]??.5,g[4]??stuff],[t[0],t[1],g[5]??t[2],0]);faces(b,i0,m,k,s);
    // (The inner side: every second line of it is enough. deep: only so many rows from its end.)
    const few=(n,from=0)=>{const l=[];for(let i=from;i<n-1;i+=2)l.push(i);l.push(n-1);return l;},iu=few(m),iv=few(k,o.deep?Math.max(0,k-1-o.deep):0),i1=b.B.length;for(const j of iv)for(const i of iu){const {p,g,n}=G[j*m+i];b.v(add(p,n,-T(g)),mul(n,-1),[g[1]+7,g[2],(g[3]??.5)+.05,inner],[t[0],t[1]*.8,g[5]??t[2],1]);}faces(b,i1,iu.length,iv.length,-s);
    const run=(l,inw)=>{const R=l.map((g,i)=>{const {p,n}=G[g],a=G[l[max(0,i-1)]].p,c=G[l[min(l.length-1,i+1)]].p;let d=unit(cross(sub(c,a),n));if(dot(d,sub(p,G[inw[i]].p))<0)d=mul(d,-1);const h=T(G[g].g),q=G[g].g,e=(z,w)=>[q[1]+z,q[2]+z,w,q[4]??stuff];return [b.v(p,unit(add(n,d,.7)),e(0,.004),[t[0],t[1],q[5]??t[2],0]),b.v(add(add(p,n,-h*.5),d,h*.42),d,e(h*.5,.004),[t[0],t[1],q[5]??t[2],0]),b.v(add(p,n,-h),unit(add(mul(n,-1),d,.7)),e(h,.02),[t[0],t[1]*.8,q[5]??t[2],.6])];});
      for(let i=0;i<R.length-1;i++){const n=cross(sub(G[l[i+1]].p,G[l[i]].p),sub(add(G[l[i]].p,G[l[i]].n,-.01),G[l[i]].p)),od=sub(G[l[i]].p,G[inw[i]].p),w=dot(n,od)>0;for(let j=0;j<2;j++){const [a,c,d,e]=[R[i][j],R[i+1][j],R[i][j+1],R[i+1][j+1]];if(w){b.f(a,c,e);b.f(a,e,d);}else{b.f(a,e,c);b.f(a,d,e);}}}};
    const row=j=>Array.from({length:m},(_,i)=>j*m+i),col=i=>Array.from({length:k},(_,j)=>j*m+i);
    if(rims[0])run(row(0),row(1));if(rims[2])run(row(k-1),row(k-2));if(rims[1])run(col(m-1),col(m-2));if(rims[3])run(col(0),col(1));return i0;
  }
  // A limb along +y, from 0 to L: form(t) -> [half as wide, half as thick, off x, off z]; more(t, a): metres added at that angle; round ends.
  const round=(t,k=.12,e=.12)=>sqrt(max(0,min(1,1-pow(max(0,1-t/k),2))))*sqrt(max(0,min(1,1-pow(max(0,1-(1-t)/e),2))));
  function limb(b,L,form,n,vs,{more=null,k=.12,e=.12,...o}={}){return skin(b,(u,v)=>{const a=u*TAU,q=round(v,k,e),[x,z,ox=0,oz=0]=form(v),d=more?more(v,a):0;return [[ox+cos(a)*(x+d)*q,L*v,oz+sin(a)*(z+d)*q],a*(x+z)/2,L*v,min(v,1-v)*L+.02,,o.heat?o.heat(v):undefined];},n,typeof vs==='number'?steps(vs).map(v=>v<.5?.5-.5*pow(1-2*v,.75):.5+.5*pow(2*v-1,.75)):vs,{mid:[0,L/2,0],...o,wrap:true});}
  // A tube along a line of places; r(t), round or flat (flat: how much thinner along its own z).
  function tube(b,l,r,n,o={}){let x=null,far=0;const S=l.map((p,i)=>{const d=unit(sub(l[min(l.length-1,i+1)],l[max(0,i-1)]));x=x?unit(add(x,d,-dot(x,d))):unit(cross(d,o.up||(abs(d[2])>.9?[0,1,0]:[0,0,1])));if(i)far+=len(sub(p,l[i-1]));return {p,x,y:cross(x,d),d,far};}),{stuff=1,t=[.5,1,0,0],flat=1,keel=null}=o,i0=b.B.length,K=S.length;
    S.forEach((s,i)=>{const h=i/(K-1),q=r(h),q1=(r(min(1,h+.02))-r(max(0,h-.02)))/(.04*far||1);for(let m=0;m<=n;m++){const a=m/n*TAU,k=keel?1+keel(h,a):1,e=add(mul(s.x,cos(a)),s.y,sin(a)*flat),w=add(mul(s.x,cos(a)),s.y,sin(a)/flat);b.v(add(s.p,e,q*k),unit(add(unit(w),s.d,-q1)),[a*q,s.far,o.edge?o.edge(h,a):.3,typeof stuff==='function'?stuff(h):stuff],[t[0],t[1],o.heat?o.heat(h):t[2],t[3]]);}});
    for(let i=1;i<K;i++)for(let m=0;m<n;m++){const a=i0+(i-1)*(n+1)+m,c=a+1,d=a+n+1,e=d+1;b.f(a,e,c);b.f(a,d,e);}return i0;}
  const bow=(a,b,c,n)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return add(add(mul(a,(1-t)*(1-t)),b,2*t*(1-t)),c,t*t);});
  // A thorn: at, which way, how long, how thick; bend: which way it curves.
  const thorn=(b,p,d,l,r,bend=[0,0,0],n=5,m=3,o={})=>tube(b,bow(add(p,d,-r*.4),add(p,d,l*.5),add(add(p,d,l),bend,l),m),t=>r*pow(1-t,.75)*1.0+.0015,n,{stuff:6,...o});
  // A knob: a rivet, an eye.
  function knob(b,c,z,r,h,o={}){const {stuff=7,t=[.5,1,0,0],n=6,rings=[[1,-.15],[.74,.70]],wide=1}=o,x=unit(o.x||cross(abs(z[1])>.9?[1,0,0]:[0,1,0],z)),y=cross(z,x),K=rings.map(([q,k])=>Array.from({length:n},(_,m)=>{const a=m/n*TAU,e=add(mul(x,cos(a)),y,sin(a)*wide);return b.v(add(add(c,e,r*q),z,h*k),unit(add(mul(e,q),z,k*r/h*1.05+.05)),[q*r*cos(a),q*r*sin(a),q>.97?.004:.02,stuff],t);})),top=b.v(add(c,z,h),z,[0,0,.03,stuff],t);
    for(let j=1;j<K.length;j++)for(let m=0;m<n;m++){const e=(m+1)%n;b.f(K[j-1][m],K[j-1][e],K[j][e]);b.f(K[j-1][m],K[j][e],K[j][m]);}for(let m=0;m<n;m++)b.f(K[K.length-1][m],K[K.length-1][(m+1)%n],top);}
  // ---------- how open to the sky each of its points lies: rays against its own triangles, as it hangs in the air (made once, in Node: tests and make/ao.js) ----------
  function sky(P,N,I,{rays=48,far=.55,seed=3}={}){
    const n=P.length/3,C=.07,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<P.length;i++){lo[i%3]=min(lo[i%3],P[i]);hi[i%3]=max(hi[i%3],P[i]);}const D=[0,1,2].map(i=>floor((hi[i]-lo[i])/C)+1),cell=new Map(),key=(x,y,z)=>x+D[0]*(y+D[1]*z);
    for(let t=0;t<I.length;t+=3){const a=[0,1,2].map(j=>[0,1,2].map(k=>P[I[t+j]*3+k])),l=[0,1,2].map(k=>floor((min(a[0][k],a[1][k],a[2][k])-lo[k])/C)),h=[0,1,2].map(k=>floor((max(a[0][k],a[1][k],a[2][k])-lo[k])/C));for(let z=l[2];z<=h[2];z++)for(let y=l[1];y<=h[1];y++)for(let x=l[0];x<=h[0];x++){const k=key(x,y,z);let c=cell.get(k);if(!c)cell.set(k,c=[]);c.push(t);}}
    const tri=(o,d,t)=>{const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,e=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],f=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]],h=cross(d,f),q=dot(e,h);if(abs(q)<1e-10)return 9;const s=[o[0]-P[a],o[1]-P[a+1],o[2]-P[a+2]],u=dot(s,h)/q;if(u<0||u>1)return 9;const r=cross(s,e),v=dot(d,r)/q;if(v<0||u+v>1)return 9;const w=dot(f,r)/q;return w>.004?w:9;};
    const out=new Float32Array(n);let r0=seed;const rnd=()=>(r0=Math.imul(48271,r0)>>>0&0x7fffffff)/0x7fffffff;
    for(let i=0;i<n;i++){const N0=[N[i*3],N[i*3+1],N[i*3+2]],o=add([P[i*3],P[i*3+1],P[i*3+2]],N0,.006),x=unit(cross(abs(N0[1])>.9?[1,0,0]:[0,1,0],N0)),y=cross(N0,x);let s=0,w0=rnd()*TAU;
      for(let k=0;k<rays;k++){const r=sqrt((k+.5)/rays),a=w0+k*2.39996,d=add(add(mul(x,cos(a)*r),y,sin(a)*r),N0,sqrt(1-r*r));let best=far;const c=[0,1,2].map(j=>floor((o[j]-lo[j])/C)),st=d.map(v=>v>0?1:-1),nx=[0,1,2].map(j=>abs(d[j])<1e-9?1e9:((c[j]+(d[j]>0?1:0))*C+lo[j]-o[j])/d[j]),dx=d.map(v=>abs(v)<1e-9?1e9:C/abs(v));let go=0;
        while(go<best&&c[0]>=0&&c[1]>=0&&c[2]>=0&&c[0]<D[0]&&c[1]<D[1]&&c[2]<D[2]){const l=cell.get(key(...c));if(l)for(const t of l){const h=tri(o,d,t);if(h<best)best=h;}const m=nx[0]<nx[1]?nx[0]<nx[2]?0:2:nx[1]<nx[2]?1:2;go=nx[m];nx[m]+=dx[m];c[m]+=st[m];}
        s+=best>=far?1:pow(best/far,.7)*.75;}
      out[i]=s/rays;}return out;}
  return {TAU,add,sub,mul,dot,cross,len,unit,mix,mix3,clamp,ease,hash,noise,line,Bag,steps,net,skin,shell,limb,tube,bow,thorn,knob,round,sky,STUFF:{IRON:0,HORN:1,HOT:2,SEAM:3,EYE:4,STEEL:5,TIP:6,NAIL:7,WING:8}};
})();
if(typeof module!=='undefined')module.exports={beetleKit};
