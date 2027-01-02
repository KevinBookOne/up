'use strict';
// THE WAR BANNER ON HIS ARMOUR (war-banner.js; BANNERPLATE): what of his iron plates lies where a banner hangs, as one sees it: each plate with its belts and its rivets (veteran-armour-look.js: plate), so that the cloth lies on them and never goes through. Pure, Node-tested: tests/war-banner-iron-tests.js.
// All in the wall's numbers: u aside, v up, w out. A: that wall's armour (tornArmour.shape). NONE: no plate there.
// bannerIron.of(q): A, or null: that wall has none, or it is not told yet. heights(A, u0, v0, nu, nv, G) -> {E: how far out each plate's face stands, H: the same with belts and rivets}.
// stand(q, u, v, wide, arm): how far out the iron is that the yard must clear (its root there; along the wall: over its whole width, as far down as the roll hangs), or null: bare rock.
// near(q, box): null: no iron in the box [u0, u1, v0, v1]; else {F(u, v, w): metres to it (never more than REACH), foot(u, v, r): what a foot of iron lies on there: {w, n, lo, hi}, or null, told: what it was made from}. mark(q, box): is it still the same armour?
const bannerIron=(()=>{
  const {min,max,abs,hypot,floor,ceil,round,sin,cos}=Math,NONE=-1e9;
  // G: so fine is it told (m). REACH: farther off than that nobody asks. BACK: so far inside the plates still has a way out (m). FAR: so far from the wound's edge his armour can be touched (veteran-armour.js: RIM, a little less).
  const G=.25,REACH=1.25,BACK=1.6,FAR=17.5,SEEN=13.6,RIVET=.45;
  const of=q=>{const m=typeof tornArmour!=='undefined'&&tornArmour.on&&tornArmour.on.get(q);return m&&m.A||null;};
  // The belts and rivets of one plate, exactly where veteran-armour-look.js: plate beats them: {s: [[x0, y0, x1, y1, half as wide, how high] ..], r: [[x, y, r, top] ..]} on the plate itself.
  function beaten(A,p){
    const all=A.beaten&&A.beaten.anew===A.anew?A.beaten:A.beaten={anew:A.anew,m:new Map()};let o=all.m.get(p);if(o)return o;const {W,H,low}=p,{hash}=tornArmour.maths,own=p.n,k=1.05,D=1.6,s=[],r=[];
    const shut=(x,y)=>{const [u,v]=p.uv(x,y),b=A.S.shut(u,v);return p.only?min(b,p.only(u,v)):b;},good=(x,y)=>min(p.edge(x,y),p.hangs?9:shut(x,y))>.22;
    const band=(l,w,h)=>{let was=null,t=0;for(const [x,y] of l){if(!good(x,y)){was=null;continue;}if(was)s.push([was[0],was[1],x,y,w,h*1.04]);was=[x,y];if((t+=1.6)>3.3){t=0;if(hash(x*9,y*9+own,14)>.10)r.push([x,y,(w>1.2*k?.50:.43)*k,h+.01+.36*k]);}}};
    {const c=[];for(let y=H-k;y>low(W-k)+k;y-=D)c.push([-W+k,y]);for(let x=-W+k;x<=W-k;x+=D)c.push([x,low(x)+k*1.1]);for(let y=low(W-k)+k;y<H-k;y+=D)c.push([W-k,y]);band(c,k*.92,.40);}{const l=[];for(let x=-W+k;x<=W-k;x+=D)l.push([x,H-k]);band(l,k*.92,.40);}{const l=[];for(let y=H-2.4;y>-H+2;y-=D)l.push([0,y]);band(l,k*1.3,.36);}
    for(const y of [H*.34,-H*.32]){const l=[];for(let x=-W+2.2;x<=W-2.2;x+=D)l.push([x,y-.006*x*x]);band(l,k*.7,.28);}
    all.m.set(p,o={s,r});return o;
  }
  // (As it is drawn: to its full width; A.most leaves out its frayed rim.)
  const lies=(p,x,y)=>abs(x)<=p.W&&y<=p.H&&y>=p.low(x)&&(!(p.torn[2]>0)||hypot(x-p.torn[0]*p.W,y-p.H*(p.torn[1]*2-1))>p.torn[2]*.82);
  function heights(A,u0,v0,nu,nv,g=G){
    const {S}=A,n=nu*nv,E=new Float32Array(n).fill(NONE),H=new Float32Array(n).fill(NONE),b=new Float32Array(n),T=new Float32Array(n),up=new Float32Array(n),u1=u0+(nu-1)*g,v1=v0+(nv-1)*g,um=(u0+u1)/2,vm=(v0+v1)/2,R=hypot(u1-u0,v1-v0)/2+1;for(let j=0,o=0;j<nv;j++)for(let i=0;i<nu;i++,o++)b[o]=S.shut(u0+i*g,v0+j*g);
    for(const p of A.L){const [cx,cy]=p.loc(um,vm);if(abs(cx)>p.W+R||abs(cy)>p.H+R)continue;let any=false;T.fill(NONE);up.fill(0);
      for(let j=0,o=0;j<nv;j++)for(let i=0;i<nu;i++,o++){const s=b[o];if(s<=0&&!p.hangs)continue;const u=u0+i*g,v=v0+j*g,[x,y]=p.loc(u,v);if(!lies(p,x,y))continue;const w=p.out(x,y);if(s>=SEEN&&1.5+w<A.rock(u,v))continue;/* (sunk into him) */T[o]=w;any=true;}
      if(!any)continue;const {s,r}=beaten(A,p),cells=(x0,y0,x1,y1,w,f)=>{// (those within w of a line on the plate)
        if(max(x0,x1)+w<cx-R||min(x0,x1)-w>cx+R||max(y0,y1)+w<cy-R||min(y0,y1)-w>cy+R)return;const [a,c]=p.uv(x0,y0),[d,e]=p.uv(x1,y1),i0=max(0,floor((min(a,d)-w-u0)/g)),i1=min(nu-1,ceil((max(a,d)+w-u0)/g)),j0=max(0,floor((min(c,e)-w-v0)/g)),j1=min(nv-1,ceil((max(c,e)+w-v0)/g)),X=x1-x0,Y=y1-y0,L=X*X+Y*Y||1;
        for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const o=j*nu+i;if(T[o]===NONE)continue;const [x,y]=p.loc(u0+i*g,v0+j*g),k=max(0,min(1,((x-x0)*X+(y-y0)*Y)/L)),m=hypot(x-x0-X*k,y-y0-Y*k);if(m<w)f(o,m);}};
      for(const [x0,y0,x1,y1,w,h] of s)cells(x0,y0,x1,y1,w,o=>{if(h>up[o])up[o]=h;});for(const [x,y,q,h] of r)cells(x,y,x,y,q,o=>{if(h>up[o])up[o]=h;});
      for(let o=0;o<n;o++)if(T[o]>NONE){if(T[o]>E[o])E[o]=T[o];if(T[o]+up[o]>H[o])H[o]=T[o]+up[o];}}
    return {E,H,b};
  }
  // (Along the wall a rivet may come nearer to the roll than the face may: RIVET m.)
  const stands={A:null,anew:-1,m:new Map()};
  function stand(q,u,v,wide,arm,lean=0){// lean: so much farther out its yard is for each metre aside (it stands a little turned)
    
    const A=of(q);if(!A)return null;if(stands.A!==A||stands.anew!==A.anew||stands.m.size>400){stands.A=A;stands.anew=A.anew;stands.m.clear();}const id=[u,v,arm?0:wide,arm,lean.toFixed(3)].join();if(stands.m.has(id))return stands.m.get(id);
    const a=arm?.1:wide/2+.5,lo=arm?.1:1.3,nu=round(a*2/G)+1,nv=round((lo+(arm?.1:.2))/G)+1,{E,H}=heights(A,u-a,v-lo,nu,nv);let e=NONE,h=NONE;for(let o=0;o<E.length;o++)if(E[o]>NONE){const d=arm?0:((o%nu)*G-a)*lean;e=max(e,E[o]-d);h=max(h,H[o]-d);}const w=e===NONE?null:arm?h:max(e,h-RIVET);stands.m.set(id,w);return w;
  }
  // (X: which way the yard goes, in his part's metres.)
  const lean=(q,X)=>{const a=X[0]*q.s[0]+X[2]*q.s[1];return abs(a)<.3?0:(X[0]*q.n[0]+X[2]*q.n[1])/a;};
  const spots=(A,[a,b,c,d])=>{let t='';for(let i=0;i<=5;i++)for(let j=0;j<=9;j++){const u=a+(b-a)*i/5,v=c+(d-c)*j/9,s=A.S.shut(u,v);t+=(s<-3?'-':s>FAR?'+':s.toFixed(1)+(s>0?'/'+A.top(u,v).toFixed(1):''))+' ';}return t;},mark=(q,box)=>{const A=of(q);return A?spots(A,box):'';};
  function near(q,box){
    const A=of(q);if(!A)return null;const [a,b0,c,d]=box,nu=ceil((b0-a)/G)+1,nv=ceil((d-c)/G)+1,{S}=A;{let any=false;for(let i=0;i<=nu&&!any;i+=3)for(let j=0;j<=nv;j+=3)if(S.shut(a+i*G,c+j*G)>-.5){any=true;break;}if(!any)return null;}
    const {E,H,b}=heights(A,a,c,nu,nv),n=nu*nv,T=new Float32Array(n).fill(NONE);let lo=1e9,hi=NONE;
    // The cloth is no thread: it lies over the edge of a belt a hand wide. And never behind what a pick meets there (A.top).
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){let m=NONE;for(let y=max(0,j-1);y<=min(nv-1,j+1);y++)for(let x=max(0,i-1);x<=min(nu-1,i+1);x++)m=max(m,H[y*nu+x]);const o=j*nu+i;if(b[o]>0)m=max(m,A.top(a+i*G,c+j*G));if(m<-1e8)continue;T[o]=m;lo=min(lo,m);hi=max(hi,m);}
    if(hi===NONE)return null;const W0=lo-BACK,nw=ceil((hi+REACH-W0)/G)+2,K=new Float32Array(n*nw).fill(NaN),r=ceil(REACH/G),ring=[];for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const e=hypot(x,y)*G;if(e<=REACH)ring.push([e,x,y]);}ring.sort((a,b)=>a[0]-b[0]);
    // Metres to it from a point of the net: it is a field of pillars. Told when first asked for.
    function told(i,j,k){const o=(j*nu+i)*nw+k;let f=K[o];if(f===f)return f;const w=W0+k*G,t=T[j*nu+i];
      if(w<t){f=t-w;for(const [e,x,y] of ring){if(e>=f)break;const X=i+x,Y=j+y;if(X<0||Y<0||X>=nu||Y>=nv)continue;if(T[Y*nu+X]<w){f=e;break;}}f=-f;}
      else{f=REACH;for(const [e,x,y] of ring){if(e>=f)break;const X=i+x,Y=j+y;if(X<0||Y<0||X>=nu||Y>=nv)continue;const h=T[Y*nu+X];if(h===NONE)continue;const q=w>h?hypot(e,w-h):e;if(q<f)f=q;}}
      return K[o]=f;}
    // (Most of the cloth hangs free: the highest iron within REACH of each place; over that nobody asks any further.)
    const top=new Float32Array(n).fill(NONE);{const a=new Float32Array(n).fill(NONE),m=r+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=j*nu+i,t=T[o];if(t===NONE)continue;for(let x=max(0,i-m);x<=min(nu-1,i+m);x++)if(t>a[j*nu+x])a[j*nu+x]=t;}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const t=a[j*nu+i];if(t===NONE)continue;for(let y=max(0,j-m);y<=min(nv-1,j+m);y++)if(t>top[y*nu+i])top[y*nu+i]=t;}}
    function F(u,v,w){
      const x=(u-a)/G,y=(v-c)/G,z=(w-W0)/G;if(!(x>=0&&y>=0&&x<nu-1&&y<nv-1)||z>=nw-1)return REACH;if(z<0)return F(u,v,W0)+z*G;const i=x|0,j=y|0;if(w>top[j*nu+i]+REACH+G)return REACH;const k=z|0,p=x-i,q=y-j,s=z-k,l=(i,j)=>told(i,j,k)*(1-s)+told(i,j,k+1)*s;
      return (l(i,j)*(1-p)+l(i+1,j)*p)*(1-q)+(l(i,j+1)*(1-p)+l(i+1,j+1)*p)*q;
    }
    // Which way out of it, there: [u, v, w] into g.
    function slope(u,v,w,g){
      const x=max(0,min(nu-1.001,(u-a)/G)),y=max(0,min(nv-1.001,(v-c)/G)),z=max(0,min(nw-1.001,(w-W0)/G)),i=x|0,j=y|0,k=z|0,p=x-i,q=y-j,s=z-k,a0=told(i,j,k),a1=told(i+1,j,k),b0=told(i,j+1,k),b1=told(i+1,j+1,k),c0=told(i,j,k+1),c1=told(i+1,j,k+1),d0=told(i,j+1,k+1),d1=told(i+1,j+1,k+1),m=(a,b,t)=>a+(b-a)*t;
      const gu=m(m(a1-a0,b1-b0,q),m(c1-c0,d1-d0,q),s),gv=m(m(b0-a0,b1-a1,p),m(d0-c0,d1-c1,p),s),gw=m(m(c0-a0,c1-a1,p),m(d0-b0,d1-b1,p),q),l=hypot(gu,gv,gw);if(l<1e-6){g[0]=g[1]=0;g[2]=1;}else{g[0]=gu/l;g[1]=gv/l;g[2]=gw/l;}return g;
    }
    // A round foot r wide on the plate at (u, v): w: how far out the face is there, n: which way it looks [u, v, w], lo, hi: from how far under to how far over that face it must go, to lie on all that is under it.
    function foot(u,v,r){
      const i0=round((u-a)/G),j0=round((v-c)/G);if(i0<0||j0<0||i0>=nu||j0>=nv||E[j0*nu+i0]===NONE)return null;const w=E[j0*nu+i0],m=ceil(1.1/G);let uu=0,vv=0,uw=0,vw=0,lo=0,hi=0;
      const each=(r,f)=>{const m=ceil(r/G);for(let y=-m;y<=m;y++)for(let x=-m;x<=m;x++){const X=i0+x,Y=j0+y;if(X<0||Y<0||X>=nu||Y>=nv||hypot(x,y)*G>r)continue;f(x*G,y*G,Y*nu+X);}};
      each(1.1,(x,y,o)=>{if(E[o]===NONE||abs(E[o]-w)>.6)return;uu+=x*x;vv+=y*y;uw+=x*(E[o]-w);vw+=y*(E[o]-w);});const cl=x=>max(-.45,min(.45,x)),p=cl(uw/(uu||1)),q=cl(vw/(vv||1));
      each(r,(x,y,o)=>{if(E[o]===NONE){lo=min(lo,-.5);return;}const e=w+p*x+q*y;lo=min(lo,max(-1.6,H[o]-e));hi=max(hi,H[o]-e);});const l=hypot(p,q,1);return {w,n:[-p/l,-q/l,1/l],lo,hi};
    }
    return {F,slope,foot,told:spots(A,box),box,high(u,v){const i=round((u-a)/G),j=round((v-c)/G);return i<0||j<0||i>=nu||j>=nv?NONE:H[j*nu+i];},get cost(){let n=0;for(const f of K)if(f===f)n++;return n;}};
  }
  return {of,heights,stand,lean,near,mark,beaten,NONE,G,REACH,FAR};
})();
if(typeof module!=='undefined')module.exports={bannerIron};
