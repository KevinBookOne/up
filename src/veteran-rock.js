'use strict';
// THE WOUND IN HIS ARMOUR (?level=veteran): a wide piece of his rock laid bare, made for climbing where one likes: gully, pillar, boss, terraces, roofs, hollows, a way inside. All rock in it holds a pick, all armour round it none.
// The same kind of thing as journey-rock.js (shape), and told in the same metres: u aside, v up, w out; only numbers go in (veteran-walls.js), so it runs in the workers, too (near.js), and in Node. journeyRock.at(q) gives this one for a q with an outline.
// veteranRock.shape(q) -> {at(x, y, z, own()), shut(u, v): metres into the armour (less than 0: so far inside the wound), high, place, uv, metal(u, v, w): is that armour?, inward(u, v): the way back into the wound ..}.
//   q: {part, n, s, u0, v0, g, nu, nv, H: his smooth surface (veteran-base.js), mid: u of the middle, half, outline: [[u, v] ..] closed, rim: so much deeper lies the rock than the armour,
//   leans: [[u0, u1, v, s] ..]: this side of u0 it leans back from v up, s metres a metre, beyond u1 not, lines: [{pts: [[u, v, half as wide, out (+) or in (-)] ..], hard, top}]: gullies and ribs (top: over that height it is gone: a flat head), bumps: [[u, v, ru, rv, out] ..], pits: as bumps, but as steep as told (giantBolts.bumps), faces: [forms ..] (journeyRock.forms), over: [a, b, u1, u2]: so far it may hang over, metres a metre up: a left of u1, b right of u2, tiers: [{pts: [[u, v, metres] ..], back}]: from this line up all of it stands so much further back (back: until so many metres higher), 
//   ledges: [{u, v, w, d, run, keep, out, rise, pts: [[u, v, d] ..]: in place of u, v, w: a floor that goes up and down}], brows: [{pts: [[u, v, out] ..], up, top}]: roofs that stand out, over them the rock goes back within up metres, or a floor lies at the height top, hollows: [{u, v, ru, rv, d, floor}]: blown out, holes: [{pts: [[u, v, e, r] ..], floor, broken}]: ways inside (e: metres before his smooth surface; broken: their walls broken, not round), steps: [[u, v, e, half u, half e, thick]]: floors in there, stones: [[u, v, e, ru, rv, re]]: what lies about: a shelter from FORWARD, and a hold}
const veteranRock=(()=>{const all=()=>{
  const {abs,min,max,hypot,exp,floor,sqrt}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
  // WIDE: so far round the wound lies armour, SOFT: over so many metres it becomes his own rock then; T: how thick it is; IN, OUT: so deep under the face and so far before it all is made here (m).
  const WIDE=14,SOFT=9,T=.34,IN=15,OUT=21;
  // Soft lumps, -1..1, one for each metre.
  const dot=(i,j,n)=>{let h=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(n,1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/2147483648-1;};
  const lump=(x,y,n)=>{const i=floor(x),j=floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (dot(i,j,n)*(1-a)+dot(i+1,j,n)*a)*(1-b)+(dot(i,j+1,n)*(1-a)+dot(i+1,j+1,n)*a)*b;};
  function shape(q){
    const {n:[nx,nz],s:[sx,sz],u0,v0,g,nu,nv,H,mid,half}=q,cl=(i,n)=>i<0?0:i>=n?n-1:i;
    // A soft sheet through numbers, each g metres from (u0, v0) on.
    const sheet=(H,u0,v0,g,nu,nv)=>(u,v)=>{
      const a=max(0,min(nu-1.001,(u-u0)/g)),b=max(0,min(nv-1.001,(v-v0)/g)),i=floor(a),j=floor(b),x=a-i,y=b-j,X=1-x,Y=1-y,A0=X*X*X/6,A1=(3*x*x*x-6*x*x+4)/6,A2=(3*X*X*X-6*X*X+4)/6,A3=x*x*x/6,i0=cl(i-1,nu),i1=cl(i,nu),i2=cl(i+1,nu),i3=cl(i+2,nu),row=r=>{const R=cl(r,nv)*nu;return A0*H[R+i0]+A1*H[R+i1]+A2*H[R+i2]+A3*H[R+i3];};
      return Y*Y*Y/6*row(j-1)+(3*y*y*y-6*y*y+4)/6*row(j)+(3*Y*Y*Y-6*Y*Y+4)/6*row(j+1)+y*y*y/6*row(j+2);
    },base=sheet(H,u0,v0,g,nu,nv);
    // ---------- the edge ----------
    // Metres to the outline, less than 0 inside it: worked out once, each .5 m.
    const P=q.outline,v1=min(...P.map(p=>p[1])),v2=max(...P.map(p=>p[1])),LOW=v1,TOP=v2,LO=LOW-WIDE-SOFT-1,HI=TOP+WIDE+SOFT+1,G=.5,E0=mid-half-WIDE-SOFT-2,NU=Math.ceil((half+WIDE+SOFT+2)*2/G)+2,NV=Math.ceil((HI-LO+2)/G)+2,had=q.made&&q.made.D.length===NU*NV?q.made:null/* FRAME: these numbers are made once (by a worker: near.js), and handed on */,D=had?had.D:new Float32Array(NU*NV);
    if(!had)for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const u0=E0+i*G,v0=LO-1+j*G,u=u0+.55*lump(u0/2.3,v0/2.3,31)+.3*lump(u0/.9,v0/.9,32),v=v0+.55*lump(u0/2.3,v0/2.3,33)+.3*lump(u0/.9,v0/.9,34);let d=1e9,odd=false;for(let a=0,b=P.length-1;a<P.length;b=a++){const [x,y]=P[a],[X,Y]=P[b],e=X-x,f=Y-y,p=u-x,r=v-y,k=max(0,min(1,(p*e+r*f)/(e*e+f*f)));d=min(d,(p-e*k)**2+(r-f*k)**2);if(y>v!==Y>v&&u<e*r/f+x)odd=!odd;}
      d=sqrt(d);if(odd){D[j*NU+i]=-d;continue;}
      // (Outside: armour as far as a round-cornered field about it; only beyond that bare rock again.)
      const c=18,a=max(0,abs(u-mid)-half-WIDE+.6+c),b=max(0,abs(v-(v1+v2)/2)-(v2-v1)/2-WIDE+.6+c);D[j*NU+i]=min(d,WIDE-.6)+max(0,hypot(a,b)-c);}
    const shut=(u,v)=>{const a=max(0,min(NU-1.001,(u-E0)/G)),b=max(0,min(NV-1.001,(v-LO+1)/G)),i=a|0,j=b|0,x=a-i,y=b-j,o=j*NU+i;return (D[o]*(1-x)+D[o+1]*x)*(1-y)+(D[o+NU]*(1-x)+D[o+NU+1]*x)*y;};
    const inward=(u,v)=>{const a=shut(u-1,v)-shut(u+1,v),b=shut(u,v-1)-shut(u,v+1),l=hypot(a,b)||1;return [a/l,b/l];};
    // How far the wound goes to that side at height v (from the middle).
    const rim=(v,to)=>{for(let d=half+2;d>-half;d-=.5)if(shut(mid+to*d,v)<0)return d;return 0;};
    // ---------- its large forms ----------
    const faces=(q.faces||[]).map(f=>journeyRock.forms(f)),box=(l,w)=>[min(...l.map(p=>p[0]))-w,max(...l.map(p=>p[0]))+w,min(...l.map(p=>p[1]))-w,max(...l.map(p=>p[1]))+w],inBox=(b,u,v)=>u>b[0]&&u<b[1]&&v>b[2]&&v<b[3];
    const lines=(q.lines||[]).map(l=>({...l,hard:l.hard??.5,box:box(l.pts,max(...l.pts.map(p=>p[2]))*1.4)}));
    // Along a line of points: [metres to it, then what stands third, fourth .. there].
    const L=[0,0,0,0];
    function along(p,u,v,m){let b=1e18,k0=0,i0=1;for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],x=c[0]-a[0],y=c[1]-a[1],k=max(0,min(1,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y||1))),e=(u-a[0]-x*k)**2+(v-a[1]-y*k)**2;if(e<b){b=e;k0=k;i0=i;}}L[0]=sqrt(b);const a=p[i0-1],c=p[i0];for(let i=2;i<m;i++)L[i-1]=a[i]+(c[i]-a[i])*k0;return L;}
    // From a line [[u, v, metres] ..] up the wall stands so much further back; beyond its ends less and less, over F m. (L[1]: its height at u.)
    const tiers=q.tiers||[],on=(l,u)=>{const p=l.pts,F=l.soft||5;if(u<p[0][0]-F||u>p[p.length-1][0]+F)return 0;let i=1;while(i<p.length-1&&u>p[i][0])i++;const a=p[i-1],c=p[i],k=max(0,min(1,(u-a[0])/(c[0]-a[0]||1)));L[1]=a[1]+(c[1]-a[1])*k;return (a[2]+(c[2]-a[2])*k)*(1-ease(0,F,max(p[0][0]-u,u-p[p.length-1][0])));};
    function drawn(u,v){
      const b=shut(u,v);let h=base(u,v);
      // (Only in the wound: under the armour he is smooth.)
      // (Nothing in him is drawn with a ruler: all these are looked for a little beside the place, here so, there so.)
      const k=1-ease(-3,0,b);if(k>0){let t=0;for(const f of faces)t+=f(u,v);for(const [a,b,c,s] of q.leans||[])t-=max(0,v-c)*s*(b>a?1-ease(a,b,u):ease(b,a,u));const x=u+1.6*lump(u/8,v/8,1)+.4*lump(u/3.1,v/3.1,2),y=v+1.6*lump(u/8,v/8,3)+.4*lump(u/3.1,v/3.1,4),z=1+.28*lump(u/5,v/5,5);
        for(const l of lines)if(inBox(l.box,u,v)){along(l.pts,x,y,4);const r=L[0]/L[1];t+=L[2]*z*(1-ease(l.hard*.8,1.3,r))*(l.top===undefined?1:1-ease(.6,3.2,v-l.top));}
        for(const l of tiers){const d=on(l,u);if(d>0){const e=v-L[1]-.6;if(e>0)t-=d*ease(0,2.6,e)*(l.back?1-ease(0,1,e/l.back):1);}}
        for(const [a,c,ru,rv,o] of q.bumps||[]){const e=((x-a)/ru)**2+((y-c)/rv)**2;if(e<7)t+=o*exp(-e);}
        h+=t*k-(q.rim||0)*ease(0,-1.3,b);}
      return h;
    }
    // All that once, each .5 m, and then: nowhere does it hang over more than `over` metres a metre up (its left end, its right end): else no pick would hold.
    const FU=mid-half-5,FV=LOW-5,MU=Math.ceil((half*2+10)/G)+1,MV=Math.ceil((TOP-LOW+10)/G)+1,Z=had?had.Z:new Float64Array(MU*MV),[o1,o2,x1,x2]=q.over||[.3,.3,0,1];
    if(!had)for(let j=0;j<MV;j++)for(let i=0;i<MU;i++){const u=FU+i*G,v=FV+j*G;let h=drawn(u,v);if(j&&shut(u,v)<-.8)h=min(h,Z[(j-1)*MU+i]+G*(o1+(o2-o1)*ease(x1,x2,u)));Z[j*MU+i]=h;}
    // (The holes round the giant bolts come after that: they are to stay rugged.)
    const pits=q.pits||[],pit=(u,v)=>{let h=0;for(const [a,b,ru,rv,o] of pits){const x=(u-a)/ru,y=(v-b)/rv,e=x*x+y*y;if(e<7)h+=o*exp(-e);}return h;};
    const face=sheet(Z,FU,FV,G,MU,MV),plain=(u,v)=>shut(u,v)>1.6?base(u,v):face(u,v)+pit(u,v);
    // ---------- its floors ----------
    const own=[...q.ledges,...q.below||[]].map((l,i)=>{const pts=l.pts||[[l.u-l.w,l.v,l.d],[l.u+l.w,l.v,l.d]],run=l.run||12,keep=l.keep||1.5,rise=l.rise||7,F=l.soft||2;return {pts,run,keep,rise,F,rough:l.rough??.32,out:l.out||0,a:pts[0][0],b:pts[pts.length-1][0],no:i*1.7,lo:min(...pts.map(p=>p[1]))-max(4,l.out?rise:0)-.4,hi:max(...pts.map(p=>p[1]))+keep+run+.4};});
    const M=[0,0];// (its height and its depth at u)
    const at1=(l,u)=>{const p=l.pts;let i=1;while(i<p.length-1&&u>p[i][0])i++;const a=p[i-1],c=p[i],k=max(0,min(1,(u-a[0])/(c[0]-a[0]||1)));M[0]=a[1]+(c[1]-a[1])*k+l.rough*lump(u/2.7,l.no,10);M[1]=(a[2]+(c[2]-a[2])*k)*(1-ease(0,l.F,max(l.a-u,u-l.b)))*(1+.16*lump(u/3.4,l.no,6));return M;};
    // ---------- roofs, hollows, ways inside ----------
    const brows=(q.brows||[]).map(l=>({...l,up:l.up||6,a:l.pts[0][0],b:l.pts[l.pts.length-1][0],lo:min(...l.pts.map(p=>p[1]))-5,hi:max(...l.pts.map(p=>p[1]))+(l.up||6)+4})),hollows=(q.hollows||[]).map(c=>({...c,box:[c.u-c.ru-4,c.u+c.ru+4,c.v-c.rv-4,c.v+c.rv+4]})),holes=(q.holes||[]).map(l=>({...l,box:box(l.pts,max(...l.pts.map(p=>p[3]))+4)})),steps=q.steps||[],stones=(q.stones||[]).map(s=>[...s,s[0]-s[3]-1,s[0]+s[3]+1,s[1]-s[4]-1,s[1]+s[4]+1]);
    // What does not change with w at a place (u, v) is kept: the cubes ask for the same ones again and again (each .25 m). NUM numbers: u, v, shut, how much of it is made here, how far out the face is, his smooth surface, what the ledges cut away, how many floors: [less, metres over it] each, which of the others are near.
    const NUM=18,kept=new Float64Array(65536*NUM)/* JERKS: all 0, not filled (5 ms): only the first place can be taken for (0, 0) */,A=new Float64Array(24);
    kept[0]=NaN;
    function cell(u,v){
      const o=(((floor(u*4)&255)|(floor(v*4)&255)<<8))*NUM,K=kept;if(K[o]===u&&K[o+1]===v)return o;K[o]=u;K[o+1]=v;
      const b=K[o+2]=shut(u,v);K[o+3]=1-ease(WIDE-.5,WIDE+SOFT,b);const p=plain(u,v);K[o+4]=p+(b>-.1&&b<WIDE+.6?T*ease(-.05,.1,b)*(1-ease(WIDE-.2,WIDE+.6,b)):0);K[o+5]=base(u,v);
      let s=0,n=0;const close=1-ease(-1.4,-.1,b);if(close>0)for(const l of own){if(v<l.lo||v>l.hi||u<l.a-l.F||u>l.b+l.F)continue;at1(l,u);const d=v-M[0],e=M[1]*close;if(e<.02||d>=l.keep+l.run||d<-max(4,l.out?l.rise:0))continue;const c=d>=0?e*(1-ease(l.keep,l.keep+l.run,d)):0;s+=c;
        if(d<4&&n<5){A[n*4]=d;A[n*4+1]=e;A[n*4+2]=c;A[n*4+3]=l.out?l.out*e/(M[1]||1)*min(1,e/.8)*max(0,min(1,(d+l.rise)/(l.rise-.3))):0;n++;}}
      let f=s;for(let i=0;i<n;i++)if(A[i*4]<0)f+=A[i*4+1];K[o+6]=f;K[o+7]=n;for(let i=0;i<n;i++){const d=A[i*4];K[o+8+i*2]=s-(d>=0?A[i*4+2]:0)-A[i*4+3];K[o+9+i*2]=d;}
      let m=0;for(const l of brows)if(v>l.lo&&v<l.hi&&u>l.a-5&&u<l.b+5)m|=1;for(const c of hollows)if(inBox(c.box,u,v))m|=2;for(const l of holes)if(inBox(l.box,u,v))m|=4;for(const s of stones)if(u>s[6]&&u<s[7]&&v>s[8]&&v<s[9])m|=8;return K[o+NUM-1]=m,o;
    }
    // A roof: level from below, over it the rock goes back again.
    function brow(l,o,u,v,b){let i=1;const p=l.pts;while(i<p.length-1&&u>p[i][0])i++;const a=p[i-1],c=p[i],k=max(0,min(1,(u-a[0])/(c[0]-a[0]||1))),y=a[1]+(c[1]-a[1])*k+.35*lump(u/2.6,a[1],7)+.15*lump(u/1.1,a[1],8),r=(a[2]+(c[2]-a[2])*k)*(1-ease(0,4,max(l.a-u,u-l.b)))*(1+.14*lump(u/2.2,a[1],9))*(1-ease(-.1,.5,b));const f=smax(o-r*(l.top===undefined?1-ease(y+.7,y+l.up,v):1),y-v,.3);return l.top===undefined?f:smax(f,v-l.top,.16);}
    // A hollow blown out of the face: round, but as high almost to its sides; its floor level.
    function hollow(c,o,u,v){const x0=(u-c.u)/c.ru,x=x0*abs(x0),y=(v-c.v)/c.rv,z=o/c.d,a=hypot(x,y,z),b=hypot(x/c.ru,y/c.rv,z/c.d)||1e-6;return smax(a*(a-1)/b,c.floor-v,.25);}
    function hole(l,e,u,v){let f=99;const p=l.pts;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],k=max(0,min(1,((u-a[0])*x+(v-a[1])*y+(e-a[2])*z)/(x*x+y*y+z*z))),d=hypot(u-a[0]-x*k,v-a[1]-y*k,e-a[2]-z*k)-a[3]-(b[3]-a[3])*k;f=smin(f,d,.5);}if(l.broken)f+=l.broken*split(u,v,e);return l.floor!==undefined?smax(f,l.floor-v,.2):f;}
    // broken: the walls of such a hole are faces and edges, as where a block came off, no round tube: so many metres in and out.
    const fold=x=>abs(x-Math.floor(x)-.5)*4-1,split=(u,v,e)=>.5*fold((u*.82+v*.41+e*.40)/1.7+.45*lump(u/2.3,v/2.3,41))+.5*fold((v*.84-u*.30-e*.46)/1.3+.45*lump(e/1.9,v/1.9,42));
    // LIP: a floor is so much higher at its edge (m), which is round: else whoever climbs over it is stopped by the floor behind it, and slides off again.
    const LIP=.05;
    const R=half+WIDE+SOFT+1,cut=v=>v>9?9:v<-9?-9:v;
    function at(x,y,z,his){
      const u=x*sx+z*sz,v=y;if(u<mid-R||u>mid+R||v<LO||v>HI)return his();
      const K=kept,c=cell(u,v),b=K[c+2];let k=K[c+3];if(k<=0)return his();
      const w=x*nx+z*nz,o=w-K[c+4];k*=1-ease(OUT-6,OUT+1,min(o,w-K[c+5]));/* (before his smooth surface, not before what is cut out of it: else lumps of his old rock hang in the air there) */k*=1-ease(IN-1,IN+4,-o);if(k<=0)return his();
      let f=o+K[c+6];const n=K[c+7],m=K[c+NUM-1];if(n){let s=1e9;for(let i=0;i<n;i++){const a=o+K[c+8+i*2];s=min(s,smax(a,K[c+9+i*2]-LIP*ease(-1.1,-.1,a),.16));}f=smin(f,s,.22);}
      if(m){const e=w-K[c+5];if(m&1)for(const l of brows)if(v>l.lo&&v<l.hi)f=smin(f,brow(l,o,u,v,b),.3);if(m&2)for(const l of hollows)if(inBox(l.box,u,v))f=smax(f,-hollow(l,o,u,v),.35);
        if(m&8)for(const [a,h,i,ru,rv,re] of stones){const x=(u-a)/ru,y=(v-h)/rv,z=(e-i)/re,p=hypot(x,y,z);if(p<2.2)f=smin(f,p*(p-1)/(hypot(x/ru,y/rv,z/re)||1e-6),.35);}
        if(m&4){for(const l of holes)if(inBox(l.box,u,v))f=smax(f,-hole(l,e,u,v),.25);for(const [a,h,i,j,r,t] of steps)if(abs(u-a)<j+3&&abs(v-h)<4&&abs(e-i)<r+3)f=smin(f,max(abs(u-a)-j,abs(e-i)-r,v-h,h-t-v),.2);}}
      f=cut(f*.94);return k>=1?f:f*k+cut(his())*(1-k);
    }
    // How far out the rock is there, as one sees it from outside.
    const none=()=>9,far=(u,v)=>{const c=cell(u,v),o=kept[c+NUM-1];if(!(o&11)){let h=kept[c+4]-kept[c+6];const n=kept[c+7];for(let i=0;i<n;i++)if(kept[c+9+i*2]<0)h=max(h,kept[c+4]-kept[c+8+i*2]);return h;}
      let w=kept[c+4]+7;for(let i=0;i<60;i++){const d=at(nx*w+sx*u,v,nz*w+sz*u,none);if(d<.012)break;w-=max(.02,min(1.5,d*.8));}return w;};
    const place=(u,v,o=0)=>{const w=far(u,v)+o;return [nx*w+sx*u,v,nz*w+sz*u];};
    const metal=(u,v,w)=>{const b=shut(u,v);return b>-.03&&b<WIDE+.4&&w>plain(u,v)-.55;};
    // Where it grows: thick in the garden (q.garden: its line: [u, v, how wide]), elsewhere here a patch and there one.
    const green=(u,v)=>{let k=0;if(q.garden){along(q.garden,u,v,3);k=1-ease(.5,1.5,L[0]/L[1]);}return lump(u/3.2,v/4.1,21)*.5+.5<.13+.75*k;};
    return {q,made:{D,Z,W:had?had.W:undefined/* JERKS: veteran-hand-rock.js */}/* FRAME */,at,green,shut,far:shut,side:shut,belted:()=>-9,rim,inward,metal,at0:()=>mid,LOW,TOP,LO,HI,WIDE,R,ends:{u:[mid,mid],v:[LOW,TOP]},base,plain,high:far,iron:far,place,belts:[],OVER:20,ribs:null,door:null,uv:(x,y,z)=>[x*sx+z*sz,y,x*nx+z*nz]};
  }
  return {shape,WIDE,SOFT};
};return {...all(),source:all.toString()};})();
if(typeof module!=='undefined')module.exports={veteranRock};
