'use strict';
// THE WALLS ONE CLIMBS (?level=journey): at five places his rock is not his own noise but a shape made for climbing: large clear faces, each a little turned, a broad gully that shows the way, ledges cut into the wall, the door at its end.
// Round it his own rock begins again, softly. Only numbers go in (journey-walls.js, made from his own surface by tests/record/ways/walls.js), so it runs in the workers too (near.js), and in Node.
// A wall is told from outside: u: metres aside, v: metres up (both his part's own), w: metres out. Its face lies at w = high(u, v).
// journeyRock.shape(q) -> {at(x, y, z, own()): the field, metres to the rock, own(): his own rock there; far(u, v): metres past the border (less than 0: one may climb there); high(u, v); place(u, v, out): [x, y, z]}.
//   q: {part, n: [x, z] the way out, s: [x, z] aside, u0, v0, g, nu, nv, H: how far out his smooth surface is, each g metres; way: [[u, v] ..], half: so far to each side of it one may climb; ledges: [{u, v, w: half as wide, d: how deep, run}], bumps: [[u, v, ru, rv, out]],
//   below: the ledges in the rock under the start: who falls catches the wall there and climbs up again; door: {u, v}, gully, out, tilt, seed, iron}
// LIFT: belts: [{from, v0, v1, half, brow}]: a belt of the same iron right across the way, from v0 to v1: far too high for a jump: only he throws one past it, as his foot comes down. from: the ledge to stand on (its v); v1: the ledge over it (wide: cut in from side to side, so far that from below, no rock over the belt is in sight within a rope's length).
//   half: the iron on both sides comes in so near there. brow {v, out}: a roof of iron that stands out of the belt: round it one steers out, and in again. level: so much less is the wall turned aside there. rib {pts: [[u, v, metres out of the face, how thick] ..]}: an iron rib that stands free before the wall, its back flat: one can stand there, no pick holds in it.
// ALL ROUND a climb lies iron (journey-iron.js draws it): over the door, under the start, on both sides, `iron` metres wide, raised out of the rock, a thick rail along its inner edge: there a pick holds nowhere, and one that is dragged against the rail catches in it. shut(u, v): metres into it (less than 0: rock to climb on).
const journeyRock=(()=>{const all=()=>{
  const {abs,min,max,hypot,exp,floor,imul,sqrt}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
  // SOFT: over so many metres past its border it becomes his own rock. DOOR: half as wide, how high, how deep.
  const SOFT=9,DOOR={w:1.25,h:2.8,deep:7};
  // A ring's low round stone, .3 m high, and his rock banked up round it, .2 m at its edge: so one walks up onto it from every side. (Its upright edge alone stops who only walks.) r: metres from its middle, h: over the ledge, o: past its brink (nothing of it hangs over that). -> metres to it.
  const stone=(r,h,o)=>{const a=r-1.9,b=h-.3;return min(hypot(max(a,0),max(b,0))+min(max(a,b),0)/* a true distance: else even a low edge pushes back like a wall */,max(r-3.2,o,-.3-h,h-.2+max(0,a)*.154))*.94;};
  // IRON: how wide it is, how far it stands out, its rail: how much farther, how wide; a scale is so high and so wide; its edge goes in steps of STEP rows, up to BENT m to and fro; so far OVER the door and UNDER the start it begins (m).
  const IRON={WIDE:7,T:.34,RAIL:.26,BAR:.5,HIGH:1.34,ACROSS:1.9,STEP:3,BENT:1.2,OVER:8.5,UNDER:24};
  // The faces (from the borders' builder, edge-rock.js): one point for each, a plane through it; near a seam both count. size: how wide a face is, soft: how wide the way from one to the next is (m).
  function forms({size=6.4,out=.34,tilt=.10,soft=1.7,seed=1}){
    const K=3/(size*soft),J=.34,hash=(x,y,n)=>{let h=imul(x,374761393)^imul(y,668265263)^imul(n+seed*31,1911520717);h=imul(h^h>>>13,1103515245);h=imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
    const P=new Float64Array(9*5),D=new Float64Array(9);let I=1e9,H=0;
    return (x,y)=>{
      const i=floor(x/size),j=floor(y/size);if(i!==I||j!==H){I=i;H=j;let q=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++,q+=5){const u=i+a,v=j+b;P[q]=(u+.5+(hash(u,v,1)-.5)*2*J)*size;P[q+1]=(v+.5+(hash(u,v,2)-.5)*2*J)*size;P[q+2]=(hash(u,v,4)-.5)*2*out;P[q+3]=(hash(u,v,5)-.5)*2*tilt;P[q+4]=(hash(u,v,6)-.5)*2*tilt;}}
      let least=1e9;for(let n=0,q=0;n<9;n++,q+=5){const a=x-P[q],b=y-P[q+1],d=D[n]=a*a+b*b;if(d<least)least=d;}
      let s=0,t=0;for(let n=0,q=0;n<9;n++,q+=5){const g=exp(-K*(D[n]-least));if(g<1e-4)continue;s+=g;t+=g*(P[q+2]+(x-P[q])*P[q+3]+(y-P[q+1])*P[q+4]);}return t/s;
    };
  }
  function shape(q){
    const {n:[nx,nz],s:[sx,sz],u0,v0,g,nu,nv,H,way,half,ledges:own0,below=[],bumps=[],door,belts=[]}=q,ledges=[...below,...own0],face=forms(q),LONG=way.length-1,seed0=q.seed||1;
    const cl=(i,n)=>i<0?0:i>=n?n-1:i;
    // His smooth surface: a soft sheet through the numbers.
    function base(u,v){
      const a=max(0,min(nu-1.001,(u-u0)/g)),b=max(0,min(nv-1.001,(v-v0)/g)),i=floor(a),j=floor(b),x=a-i,y=b-j,X=1-x,Y=1-y,A=[X*X*X/6,(3*x*x*x-6*x*x+4)/6,(3*X*X*X-6*X*X+4)/6,x*x*x/6],B=[Y*Y*Y/6,(3*y*y*y-6*y*y+4)/6,(3*Y*Y*Y-6*Y*Y+4)/6,y*y*y/6];
      let s=0;for(let r=0;r<4;r++){const R=cl(j+r-1,nv)*nu;let t=0;for(let c=0;c<4;c++)t+=A[c]*H[R+cl(i+c-1,nu)];s+=t*B[r];}return s;
    }
    // Metres to the line of the way.
    function off(u,v){let d=1e9;for(let i=0;i<LONG;i++){const a=way[i],b=way[i+1],x=b[0]-a[0],y=b[1]-a[1],p=u-a[0],r=v-a[1],k=max(0,min(1,(x*p+y*r)/(x*x+y*y))),e=(p-x*k)**2+(r-y*k)**2;if(e<d)d=e;}return sqrt(d);}
    // How far aside the way is at height v; where the iron begins there, on the side `to` (-1, 1).
    const at0=v=>{if(v<=way[0][1])return way[0][0];for(let i=1;i<=LONG;i++)if(v<=way[i][1])return way[i-1][0]+(way[i][0]-way[i-1][0])*(v-way[i-1][1])/(way[i][1]-way[i-1][1]);return way[LONG][0];};
    const OVER=20,LIP=1,SIDE=.2;// LIFT: so far over a belt the iron on both sides goes back to where it was (m); so far its upper edge flares out: it hides the rock over it from whoever stands below
    const LOW=own0[0].v-(q.under||IRON.UNDER),TOP=door.v+IRON.OVER,WIDE=q.iron||IRON.WIDE,BAND=IRON.HIGH*IRON.STEP,rim=(v,to)=>{const j=floor((v-LOW)/BAND);let h=imul(j+97,374761393)^imul(to+5+seed0*31,668265263);h=imul(h^h>>>13,1103515245);const bent=(((h^h>>>16)>>>0)/4294967296-.5)*2*IRON.BENT,h1=belts.length?near(v):half;return h1+bent*(h1<half?.35:1);/* LIFT */};
    const near=v=>{const a=LOW+floor((v-LOW)/BAND)*BAND;let h=half;for(const b of belts)if(a+BAND>b.from-.5&&a<b.v1+OVER)h=min(h,b.half+(half-b.half)*max(0,min(1,(a-b.v1-5)/(OVER-5))));return h;},
      // (Beside a belt the iron is as much wider as it comes in nearer: its far edge stays where it is.)
      side=(u,v)=>{const a=u-at0(v),h=near(v),e=abs(a)-rim(v,a<0?-1:1);return max(h<half&&e>1?1+(e-1)*(WIDE-1)/(WIDE+half-h-1):e,v-TOP,LOW-v);};
    // (LIFT: metres into a belt, from its foot or its upper edge; there one may stand on it.)
    const belted=v=>{let b=-9;for(const q of belts)if(v>q.v0-9&&v<q.v1+9)b=max(b,min(v-q.v0,(q.v1-v)*.6));return b;},/* (over a belt the narrow seam beside the iron is iron, too: from far below a stick would find it) */seam=v=>{for(const b of belts)if(v>b.v1+.6&&v<b.v1+OVER)return .3;return 0;},shut=belts.length?(u,v)=>max(side(u,v)+seam(v),belted(v)):side;
    const far=shut,gully=q.gully??.8,calm=q.calm??1;
    // The face without its ledges.
    // LIFT: round a belt the wall is not turned aside: who steers straight at it is not led away along it. How far to change it there (m).
    const level=(u,v)=>{let k=0,c=0;for(const b of belts)if(b.level){const m=at0(max(b.from,min(b.v1,v))),e=ease(b.from-4,b.from-1,v)*(1-ease(b.v1+3,b.v1+7,v))*(1-ease(b.half,b.half+6,abs(u-m)))*b.level;if(e>k){k=e;c=m;}}return k?(base(c,v)-base(u,v))*k:0;};
    function plain(u,v,d=off(u,v)){let h=(belts.length?level(u,v):0)+base(u,v)+face(u,v)*calm-gully*exp(-((d/3)**2));for(const [a,b,ru,rv,o] of bumps){const e=((u-a)/ru)**2+((v-b)/rv)**2;if(e<7)h+=o*exp(-e);}return h;}
    // A ledge is cut into the wall: its floor level, over it the wall comes out again over `run` metres.
    // (It closes before it comes to the iron.)
    const bite=(l,u,v=l.v)=>{if(l.wide)return l.d*(1-ease(.7,1.1,side(u,v)));/* LIFT */const k=1-ease(l.w,l.w+3,abs(u-l.u));return k>0?l.d*k*(1-ease(-1.5,0,side(u,v)/* LIFT (shut) */)):0;},back=(l,v)=>1-ease(l.keep||1.5,(l.keep||1.5)+l.run,v-l.v);
    // LIFT: a ledge may stand out of the wall, too (l.out: so far, m; from l.rise metres under it on, 7 if not told): rock under its floor only, the wall behind it stays: who comes back late lands on it.
    // l.rise: his own rock falls away under it (the top of his head): from so many metres under it on the wall stands upright, up to its edge.
    const cuts=(u,v,me)=>{let s=0;for(const l of ledges)if(l!==me&&v>=l.v&&v<l.v+l.run+4)s+=bite(l,u,v)*back(l,v);return s;};
    const stands=(l,u,v)=>{const r=l.rise||7;if(!l.out||v<=l.v-r)return 0;const k=(1-ease(l.w,l.w+3,abs(u-l.u)))*(1-ease(-1.5,0,side(u,v)));return k<=0?0:k*(l.rise?max(0,plain(u,l.v)+l.out-plain(u,v)+cuts(u,v,l))*ease(l.v-r,l.v-r+.7,v):l.out*max(0,min(1,(v-l.v+r)/(r-.3))));};
    function high(u,v){let h=plain(u,v);for(const l of ledges)if(v>=l.v&&v<l.v+l.run+4)h-=bite(l,u,v)*back(l,v);else if(v<l.v)h+=stands(l,u,v);return h;}
    // LIFT: how far a belt's iron stands out of the wall there (iron: where it is drawn).
    const raise=v=>{let r=0;for(const b of belts)if(v>b.v0-.4&&v<b.v1+.2)r=max(r,(IRON.T*ease(b.v0-.3,b.v0+.3,v)+(b.lip??LIP)*ease(b.v1-3,b.v1-.2,v))*(1-ease(b.v1-.02,b.v1+.14,v)));return r;},
      // The belts as solids of their own, each with its top at its ledge (never a jump of the face from one height to the next: near.js makes distances of it, and one would knock against what is not there). o: metres before the plain face, c: into the iron at the side.
      belt=(o0,u,v,c)=>{let f=9;for(const {v0,v1,lip,brow:b} of belts){if(v<v0-3||v>v1+6)continue;let o=o0;for(const l of ledges)if(l.v<v1-.1&&v>=l.v&&v<l.v+l.run+4)o+=bite(l,u,v)*back(l,v);/* (the wall it lies on: a ledge below it may have set that back) */let e=o-(IRON.T*ease(v0-.3,v0+.3,v)+(lip??LIP)*ease(v1-3,v1-.2,v))*(1-ease(.05,.45,c));if(v<v0)e=max(e,v0-.35-v);
        if(b)e=min(e,max(smax(o-IRON.T-b.out*(1-ease(b.v+.35,b.v+2.5,v)),b.v-v,.1),c-.5));f=min(f,smax(e,v-v1,.1));}return f;},
      iron=(u,v)=>{let w=high(u,v)+raise(v);for(const {brow:b,v1} of belts)if(b&&v>=b.v&&v<v1)w=max(w,high(u,v)+IRON.T+b.out*(1-ease(b.v+.35,b.v+2.5,v)));return w;};
    // The rib: round, its back planed flat, all one slope to walk up. (u, v, w)
    const bones=belts.filter(b=>b.rib).map(b=>b.rib.pts.map(([u,v,o,r])=>[u,v,plain(u,v)+o,r])),ribs=bones.length?(u,v,o)=>{let f=9;for(const q of bones){let d=1e9,y0=0,r0=0,c0=1;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],L=x*x+z*z,k=max(0,min(1,((u-a[0])*x+(o-a[2])*z)/L)),e=hypot(u-a[0]-x*k,o-a[2]-z*k);if(e<d){d=e;y0=a[1]+y*k;r0=a[3]+(b[3]-a[3])*k;c0=sqrt(L/(L+y*y));}}const h=(v-y0)*c0;f=min(f,smax(hypot(d,h)-r0,h-r0*.45,.12));}return f;}:null;
    const Hd=door?high(door.u,door.v+1.4):0,ends={u:[min(...way.map(p=>p[0])),max(...way.map(p=>p[0]))],v:[min(...way.map(p=>p[1])),max(...way.map(p=>p[1]))]},R=half+IRON.BENT+WIDE+SOFT+1,LO=LOW-WIDE-SOFT-1,HI=TOP+WIDE+SOFT+1;
    const cut=(v,k=9)=>v>k?k:v<-k?-k:v;
    function at(x,y,z,own){
      const u=x*sx+z*sz,v=y;if(u<ends.u[0]-R||u>ends.u[1]+R||v<LO||v>HI)return own();
      const b=shut(u,v);if(b>=WIDE+SOFT)return own();const w=x*nx+z*nz;let H0=plain(u,v),k=1-ease(WIDE-.5,WIDE+SOFT,b);
      // (The iron stands out, its rail farther.)
      const c=belts.length?side(u,v):b,H1=H0;/* LIFT: c: into the iron at the sides */if(c>-.1&&c<WIDE+.6)H0+=IRON.T*ease(-.05,.1,c)*(1-ease(WIDE-.2,WIDE+.6,c))+IRON.RAIL*ease(-.05,.1,c)*(1-ease(IRON.BAR-.05,IRON.BAR+.1,c));
      const o=w-H0;k*=1-ease(12,20,o);k*=1-ease(7,12,-o);if(k<=0)return own();
      let s=0;for(const l of ledges)if(v>=l.v-4&&v<l.v+l.run+4)s+=v>=l.v?bite(l,u,v)*back(l,v):0;
      let f=o+s;
      // (LIFT: first what all of them cut away under their floors, then the floors: two may be near each other.)
      let slab=1e9;for(const l of ledges){if(v<l.v-max(4,l.out?l.rise||7:0)||v>l.v+4)continue;const e=bite(l,u,v);if(e<.02)continue;if(v<l.v)f+=e;const t=smax(o+(v>=l.v?s-e*back(l,v):s)-stands(l,u,v)/* LIFT */,v-l.v,.16);slab=slab>1e8?t:min(slab,t);}
      if(slab<1e8)f=smin(f,slab,.22);
      if(belts.length&&c<1){f=smin(f,belt(w-H1,u,v,c),.05);if(ribs)f=smin(f,ribs(u,v,w),.12);
        // (The side walls of the niche over a belt: so far to them as it is.)
        if(c>-3)for(const b of belts)if(v>b.v1-.5&&v<b.v1+OVER+6){f=smin(f,max(o,SIDE-c),.08);break;}}// LIFT
      f*=.94;
      // The door: a way into the rock, with a round top.
      // (door.ring: no way in: a ring of wind stands there on its low round stone.)
      if(door&&door.ring){const r=hypot(u-door.u,w-Hd-2.5);if(r<5&&abs(v-door.v)<2)f=min(f,stone(r,v-door.v,o));}
      else if(door){const a=u-door.u,c=v-door.v,e=w-(Hd-DOOR.deep);if(abs(a)<9&&c>-6&&c<11&&e>-6){const up=max(c-(DOOR.h-DOOR.w),0),side=(c>DOOR.h-DOOR.w?hypot(a,up):abs(a))-DOOR.w,hole=max(side,-c,-e);f=smax(f,-hole,.18);}}
      f=cut(f);return k>=1?f:f*k+cut(own())*(1-k);
    }
    const place=(u,v,o=0)=>{const w=high(u,v)+o;return [nx*w+sx*u,v,nz*w+sz*u];};
    return {at,far,shut,off,rim,at0,LOW,TOP,WIDE,LO,HI,R,ends,high,plain,base,place,side,belted,iron,belts,OVER,ribs,/* LIFT */uv:(x,y,z)=>[x*sx+z*sz,y,x*nx+z*nz],q,door:door&&{...DOOR,out:Hd}};
  }
  // A small level place on him (q.flat: [x, y, z, r]): air over it, rock under it, his own rock round it. ring: a ring's low stone in its middle.
  function flat(q){const [X,Y,Z,r]=q.flat;return {q,door:null,at(x,y,z,own){const a=x-X,b=z-Z,d=hypot(a,b),h=y-Y;if(d>r+7||h>13||h<-9)return own();let k=1-ease(r,r+7,d);k*=h>0?1-ease(8,13,h):1-ease(4,9,-h);if(k<=0)return own();let f=max(-8,min(8,h*.97));if(q.ring&&d<4&&abs(h)<2)f=min(f,stone(d,h,-9));return k>=1?f:f*k+max(-8,min(8,own()))*(1-k);},far:()=>-1,off:()=>0};}
  // (Made once for each wall.) near: is any of it within r of a box of a part (its corner, its width)?
  const made=new Map(),of=q=>{let m=made.get(q.id);if(!m)made.set(q.id,m=q.form&&typeof rockForms!=='undefined'&&rockForms[q.form]?rockForms[q.form].shape(q)/* FRAME: a part with rock of its own kind */:q.flat?flat(q):q.outline?veteranRock.shape(q)/* VET */:shape(q));return m;};
  const near=(q,part,[x,y,z],w,r=0)=>{if(q.part!==part)return false;if(q.box){const b=q.box;return x<b[3]+r&&x+w>b[0]-r&&y<b[4]+r&&y+w>b[1]-r&&z<b[5]+r&&z+w>b[2]-r;}/* FRAME */if(q.flat){const [X,Y,Z,R]=q.flat;return x<X+R+7+r&&x+w>X-R-7-r&&z<Z+R+7+r&&z+w>Z-R-7-r&&y<Y+13+r&&y+w>Y-9-r;}const h=w/2,R=h*1.42+r,X=x+h,Z=z+h,u=X*q.s[0]+Z*q.s[1],o=X*q.n[0]+Z*q.n[1],M=of(q);return y<M.HI+r&&y+w>M.LO-r&&u>M.ends.u[0]-M.R-R&&u<M.ends.u[1]+M.R+R&&abs(o-M.base(u,y+h))<24+R;};
  const forget=q=>{made.delete(q.id);};/* FRAME: a part one has left */
  return {shape,at:of,near,forms,forget,SOFT,DOOR,IRON,ease};
};return {...all(),source:all.toString()};})();
if(typeof module!=='undefined')module.exports={journeyRock};
