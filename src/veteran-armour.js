'use strict';
// HIS TORN ARMOUR (?level=veteran): great plates of old iron lie on him, row over row; where the war tore them off, one climbs. One global:
//   tornArmour(level, {wall, rock, look: 'C', ..}): puts the armour round one wound into a level. Call it once, after giantBolts and giantFoes. It hangs itself round level.demo, level.surface, level.mayEdge, level.bare, level.keep.
//   tornArmour.shape(o): the same without a level (pure, Node-tested: tests/veteran-armour-tests.js). How it looks: veteran-armour-look.js.
// o: {wall: the wound (veteran-walls.js; its outline is the edge: journeyRock.at(wall).shut), rock: his own rock round it (veteran-armour-base.js), look: how the armour lies: LOOKS, area: [u, v, half as wide, half as high]: so far it goes; past that his rock closes over it,
//   put: [[du, dv, W, H, roll, off, moss, sunk, lone] ..]: plates put by hand over the rows: these have slipped, or fell and stand at the foot of it, sunk; loose: [{u, v, w, h, off, turn, roll, slit}]: plates that stand off the rock: one gets behind them; hang: [{u, v, w, h, off, roll}]: the ones that swing with his steps: only for the eye, nobody comes near them; seed}.
// All in the wall's numbers: u aside, v up, w out. No pick holds in any of it, nobody gets through: far() tells how far it is to it, for the climbing (near.js: more), beside his rock.
function tornArmour(level,o){
  const A=tornArmour.told.get(o.wall)||tornArmour.shape(o),q=o.wall,S=A.S,part=q.part,{hypot}=Math;let body=null,p=null,mine=-2,near=null,room=null;tornArmour.told.delete(q);A.o=o;// JERKS: made beforehand, or now
  const uvw=a=>{const s=body.S.at;return S.uv(a.x+s.x,a.y+s.y,a.z+s.z);};
  // Is it iron there, and not his rock?
  const iron=a=>{if(!body||body.S.here!==mine)return false;const [u,v,w]=uvw(a),d=A.far(u,v,w,.3);if(d>.14)return false;const n=near.parts.get(mine),s=body.S.at;return !(n&&near.own(n,a.x+s.x,a.y+s.y,a.z+s.z)<d-.03);};
  const surface=level.surface,may=level.mayEdge,bare=level.bare;
  level.surface=(a,n)=>iron(a)?{kind:'bronze',tile:-1,lean:n.y<-.3,rim:true}:surface(a,n);
  level.mayEdge=(x,y,z)=>(!may||may(x,y,z))&&!iron({x,y:y-.05,z});
  // Under it nothing grows, and no tree of his stands through it.
  if(bare)level.bare=(n,x,y,z,...a)=>n===part&&A.over(...S.uv(x,y,z))?true:bare(n,x,y,z,...a);
  if(level.keep)for(const [u,v,w] of A.clear())level.keep.push({part,at:[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u],own:1});
  // Whoever comes to stand on the edge of a plate slides off, out from the wall and towards the wound. (Farther out on the armour: journey.js.)
  function step(){
    if(!body||body.S.here!==mine||body.S.wait||!p.ground||room.climb.active||level.safe&&level.safe()/* CRYSTALS: not in a bubble: it would only shake him there; as it bursts he slides off */||!iron({x:p.x,y:p.y-.05,z:p.z}))return;const [u,v]=uvw(p),to=S.inward(u,v)[0]*1.6;p.ground=false;p.grace=0;p.y+=.02;p.vx=q.n[0]*2.4+q.s[0]*to;p.vz=q.n[1]*2.4+q.s[1]*to;p.vy=Math.min(p.vy,-1);
  }
  const demo=level.demo;level.demo=(scene,me,fight)=>{
    const base=demo(scene,me,fight);p=me;room=base;body=level.body;near=body.near;mine=body.part(part);const was=near.S.more;
    if(was&&was.part!==mine)console.error('armour: something else sticks in another part of him');
    near.S.more={part:mine,F(x,y,z,d){const m=was?was.F(x,y,z,d):d,[u,v,w]=S.uv(x,y,z);return Math.min(m,A.far(u,v,w,m));}};
    const look=tornArmour.look&&level.world?tornArmour.look(scene,level,A,o):null;level.armour.look=look;
    return Object.assign(Object.create(base),{armour:level.armour,body(dt){step();return base.body(dt);},update(dt){base.update(dt);if(look)look.step(dt);},view(camera){base.view(camera);if(look)look.view(camera,body,mine);}});
  };
  return level.armour={A,iron,look:null,part};
}
Object.assign(tornArmour,(()=>{
  const {sin,cos,abs,max,min,floor,round,ceil,hypot,exp,PI}=Math,mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  // (Asked a million times as it is made: from a list.)
  const LIST=new Float32Array(65536);for(let i=0;i<65536;i++)LIST[i]=hash(i&255,i>>8,5);const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=i+n*37&255,c=a+1&255,b=(j+n*91&255)<<8,d=(j+n*91+1&255)<<8;return (LIST[b+a]*(1-u)+LIST[b+c]*u)*(1-v)+(LIST[d+a]*(1-u)+LIST[d+c]*u)*v;};
  const dice=s=>{let a=s*7919+13|0;return (lo=0,hi=1)=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return lo+(hi-lo)*(((t^t>>>14)>>>0)/4294967296);};};
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
  // THICK: a plate (m). OFF: so far it lies before his smooth surface at the wound's edge. LIP: so far its torn edge is bent out at most.
  const THICK=.5,OFF=.5,LIP=.55;
  // ---------- how the armour lies: one entry for each look ----------
  // C, grown over: plates as large as a house, shields with a round lower end, in rows, the upper over the lower; round the wound they have slipped and turned. (A, torn scales, and B, burst plate, come here when their climbs are made: a function that returns the plates: {u, v: its middle, W, H: half as wide, half as high, roll: turned in its own plane, off: so far before the others, moss, sunk}.)
  const LOOKS={C({mid,area,shut,seed,put}){
    const L=[],W=22.5,H=33,h=(i,j,n)=>hash(i,j,n+seed*50),[cu,cv,ru,rv]=area;
    for(let j=ceil((cv+rv-mid[1])/52);j>=-ceil((mid[1]-cv+rv)/52);j--)for(let i=-ceil((ru+20)/41);i<=ceil((ru+20)/41);i++){
      const u=mid[0]+i*41+(j&1?20:0)+(h(i,j,2)-.5)*3,v=mid[1]+j*52+(h(i,j,3)-.5)*4,e=hypot((u-cu)/(ru+W*.6),v>cv?(v-cv)/(rv+H*.6):(cv-v)/(rv*1.5));if(e>1||v<cv-rv*.8&&abs(u-cu)>ru*.74)continue;/* (below, where he ends, it is narrower) */
      const b=shut(u,v),near=b>-16&&b<22;if(b<-16)continue;/* (that one is gone) */
      // (Farther out than one can come some are lost, and some have sunk into him: moss and rock lie over them.)
      let far=true;for(let a=-1;a<=1&&far;a+=.25)for(let c=-1;c<=1;c+=.25)if(shut(u+a*(W+2),v+c*(H+2))<17){far=false;break;}if(far&&h(i,j,11)<.30)continue;
      L.push({u,v,W,H,roll:(h(i,j,4)-.5)*(h(i,j,8)<.3?.34:near?.22:.12),off:(i&1?.42:0)+(near?.5*h(i,j,9):0)+(h(i,j,8)<.3?.6:0)-(far&&v>cv-rv*.8?1+6*h(i,j,12)**1.6:0),moss:min(1,.30+.6*h(i,j,7)+(far?.3:0)),far});}
    for(const [du,dv,w,k,roll=0,off=0,moss=.7,sunk=0,lone=0] of put)L.push({u:mid[0]+du,v:mid[1]+dv,W:w,H:k,roll,off,moss,sunk,lone});return L;}};
  // JERKS: shape: at once; making: the same a little at a time (a generator, its last yield is it); before(o): that, kept for the wall until tornArmour asks for it.
  const told=new WeakMap(),shape=o=>[...making(o)].pop();function* before(o){let A;for(A of making(o))yield;for(const l of A.clearing()){A.cleared=l;yield;}told.set(o.wall,A);}
  function* making(o){
    const q=o.wall,S=journeyRock.at(q),R=o.rock,area=o.area,seed=o.seed||1,mid=o.mid||[area[0],area[1]],{u0,v0,g,nu,nv}=R,WIDE=S.WIDE;
    const cl=(i,n)=>i<0?0:i>=n?n-1:i;
    // ---------- the surface it lies on ----------
    // Soft, never under his rock; at the wound's edge near his smooth surface: there one climbs right beside it.
    const near=(h,r)=>{const Q=new Float64Array(nu*nv);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)Q[j*nu+i]=h(i,j,(a,b)=>r[cl(j+b,nv)*nu+cl(i+a,nu)]);return Q;},soft=A=>near((i,j,at)=>(at(-1,-1)+at(1,-1)+at(-1,1)+at(1,1)+2*(at(-1,0)+at(1,0)+at(0,-1)+at(0,1))+4*at(0,0))/16,A);
    let E=near((i,j,at)=>{let m=-1e9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)m=max(m,at(a,b));return m;},R.H);yield;E=soft(E);yield;E=soft(E);{yield;const N=near((i,j,at)=>max(0,R.H[j*nu+i]+.6-E[j*nu+i]),E),M=soft(near((i,j,at)=>max(at(0,0),at(1,0),at(-1,0),at(0,1),at(0,-1)),N));E=E.map((v,i)=>v+M[i]);}
    yield;let B=near((i,j)=>S.shut(u0+i*g,v0+j*g),E);yield;B=soft(soft(B));yield;E=soft(E.map((v,k)=>{const u=u0+k%nu*g,y=v0+floor(k/nu)*g;return mix(min(v,S.base(u,y)+OFF),v,ease(0,17,B[k]));}));
    yield;const lie=(u,v)=>{const a=max(0,min(nu-1.001,(u-u0)/g)),b=max(0,min(nv-1.001,(v-v0)/g)),i=a|0,j=b|0,x=a-i,y=b-j,X=1-x,Y=1-y,A0=X*X*X/6,A1=(3*x*x*x-6*x*x+4)/6,A2=(3*X*X*X-6*X*X+4)/6,A3=x*x*x/6,i0=cl(i-1,nu),i2=cl(i+1,nu),i3=cl(i+2,nu),row=r=>{const R=cl(r,nv)*nu;return A0*E[R+i0]+A1*E[R+i]+A2*E[R+i2]+A3*E[R+i3];};return Y*Y*Y/6*row(j-1)+(3*y*y*y-6*y*y+4)/6*row(j)+(3*Y*Y*Y-6*Y*Y+4)/6*row(j+1)+y*y*y/6*row(j+2);};
    // His rock there (as coarse as it is told).
    const rock=(u,v)=>{const b=S.shut(u,v);if(b<WIDE-.8)return S.high(u,v);const x=max(0,min(nu-1.001,(u-u0)/g)),y=max(0,min(nv-1.001,(v-v0)/g)),i=x|0,j=y|0,a=x-i,c=y-j,k=j*nu+i,H=R.H;return (H[k]*(1-a)+H[k+1]*a)*(1-c)+(H[k+nu]*(1-a)+H[k+nu+1]*a)*c;};
    // At the border of all of it the plates go down into him: there his rock, earth and moss have closed over them, here sooner, there later. (Not below: under the edge of his foot they hang free.)
    const past=(u,v)=>{const a=atan(v-area[1],u-area[0]),n=.74+.34*noise(a*2.6+9,1.5,seed+40)+.20*noise(a*7+3,4.5,seed+41),e=hypot((u-area[0])/area[2],max(0,v-area[1])/area[3]);return e/n;},atan=Math.atan2,dip=(u,v)=>S.shut(u,v)<WIDE?0:-15*ease(.86,1.22,past(u,v))*ease(-575,-552,v-area[1]-492);
    // ---------- the plates ----------
    const L=LOOKS[o.look||'C']({mid,area,shut:S.shut,seed,put:o.put||[],q,S}),beside=p=>{for(let a=-1;a<=1;a+=.5)for(let b=-1;b<=1;b+=.5)if(S.shut(p.u+a*p.W,p.v+b*p.H)<WIDE+4)return true;return false;};// (beside: where one can come to it nothing is broken out: rock one sees there would look like a way)
    yield;for(const [n,p] of L.entries()){if(n%12===11)yield;const c=cos(p.roll),s=sin(p.roll),t=p.torn=[hash(n,1,8)<.5?-1:1,.2+.7*hash(n,2,8),beside(p)?0:3+5*hash(n,3,8)];Object.assign(p,{n,id:hash(n,7,1),hangs:p.v<area[1]-area[3]*.8,/* (the lowest row: before nothing) */
      loc:(u,v)=>[(u-p.u)*c+(v-p.v)*s,-(u-p.u)*s+(v-p.v)*c],uv:(x,y)=>[p.u+x*c-y*s,p.v+x*s+y*c],low:x=>-p.H*(1-.30*Math.pow(min(1.2,abs(x)/p.W),2.6)),
      // Metres to its own edge, more than 0 on it: straight above, below round as a shield, a corner broken out.
      edge(x,y){const l=(y-p.low(x))*.93,b=hypot(x-t[0]*p.W,y-p.H*(t[1]*2-1))-t[2]+.7*(noise(x*.9,y*.9,n+11)-.5);return min(p.W-abs(x)-.35*noise(y/3,n,9),p.H-y-.4*noise(x/3,n,10),l,b);},
      // How far out its face stands there. (It hangs from above: its lower end stands off.)
      out(x,y){const [u,v]=p.uv(x,y),b=S.shut(u,v),d=p.lone||p.hangs?0:dip(u,v);return max(lie(u,v),b<WIDE-.6?S.base(u,v)+.4:0)+.12+(p.off+.019*(p.H-y)-.0009*x*x+(noise(x/9,y/9,n+20)-.5)*.5+.3)*mix(.42,1,ease(1,15,b))+(p.sunk||0)*(1+.02*(p.H-y))+d+(b<4?LIP*exp(-max(0,b)*.95)*(1.5*noise(u*.38,v*.38,71)-.35):0);}});}
    // The outermost there: [how far out, which plate], over all plates (but skip).
    const on=[0,null],most=(u,v,skip=null)=>{let w=-1e9,m=null;for(const p of L){if(p===skip||abs(u-p.u)>38||abs(v-p.v)>38)continue;const [x,y]=p.loc(u,v);if(abs(x)>p.W||abs(y)>p.H||p.edge(x,y)<0)continue;const o=p.out(x,y);if(o>w){w=o;m=p;}}on[0]=w;on[1]=m;return on;};
    // ---------- as a solid ----------
    // Told once, each G m, wherever one can come to it: how far out it stands, over each step a little softer than one sees it; NONE: no plate.
    const G=.5,NONE=-1e9,RIM=WIDE+7,X0=floor(q.mid-q.half-RIM),Y0=floor(S.LOW-RIM),NX=ceil((q.half+RIM)*2/G)+2,NY=ceil((S.TOP-S.LOW+RIM*2)/G)+2,T=new Float32Array(NX*NY).fill(NONE);
    // FRAME: not all at once (.4 s): square by square, each as it is asked for, or as there is time (fill: a generator).
    const SQ=32,QX=ceil(NX/SQ),told=new Uint8Array(QX*ceil(NY/SQ)),F=new Float32Array(NX*NY).fill(NaN),M=new Float32Array(NX*NY).fill(NaN),
      one=(i,j)=>{const k=j*NX+i;let f=F[k];if(f!==f){const u=X0+i*G,v=Y0+j*G,b=S.shut(u,v);F[k]=f=b>-1.6&&b<RIM?most(u,v)[0]:NONE;f=F[k];}return f;},
      wide=(i,j)=>{const k=j*NX+i;let m=M[k];if(m!==m){m=one(i,j);if(j&&i&&j<NY-1&&i<NX-1){m=NONE;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)m=max(m,one(i+a,j+b));}M[k]=m;m=M[k];}return m;};
    function square(q,from=0,to=SQ){if(to===SQ)told[q]=1;const x=q%QX*SQ,y=floor(q/QX)*SQ;for(let j=max(1,y+from);j<min(NY-1,y+to);j++)for(let i=max(1,x);i<min(NX-1,x+SQ);i++){let s=0,n=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const m=wide(i+a,j+b);if(m>NONE){s+=m;n++;}}const f=one(i,j);T[j*NX+i]=n?max(s/n-.12,f):NONE;}}
    function* fill(){for(let q=0;q<told.length;q++)for(let j=0;j<SQ&&!told[q];j+=4){square(q,j,j+4);yield;}}/* (JERKS: four rows at a time; told once all of it is) */
    const top=(u,v)=>{const a=(u-X0)/G,b=(v-Y0)/G,i=a|0,j=b|0;if(a<0||b<0||i>=NX-1||j>=NY-1)return NONE;for(let c=0;c<4;c++){const q=((j+(c>>1))>>5)*QX+((i+(c&1))>>5);if(!told[q])square(q);}const x=a-i,y=b-j,k=j*NX+i,p=T[k],r=T[k+1],s=T[k+NX],t=T[k+NX+1];return p>NONE&&r>NONE&&s>NONE&&t>NONE?(p*(1-x)+r*x)*(1-y)+(s*(1-x)+t*x)*y:max(p,r,s,t);};
    // Plates that hang free: {at: its middle, x, y, z: its axes (aside, up, out of its face), W, H, T: half of each}, told in u, v, w.
    const slab1=(s,kind)=>{const [u,v]=[s.u,s.v],a=s.turn||0,r=s.roll||0,z=unit([sin(a),s.lean||0,cos(a)]),x0=unit(cross([0,1,0],z)),y0=cross(z,x0),x=[0,1,2].map(k=>x0[k]*cos(r)+y0[k]*sin(r));return {...s,kind,at:[u,v,S.base(u,v)+s.off],x,y:cross(z,x),z,W:s.w/2,H:s.h/2,T:THICK*.4,skin:.1};},slabs=(o.loose||[]).map(s=>slab1(s,'loose')),hangs=(o.hang||[]).map(s=>slab1(s,'hang'));
    const slab=(u,v,w,most=9)=>{let d=most;for(const s of slabs){const a=u-s.at[0],b=v-s.at[1],c=w-s.at[2];if(abs(a)>s.W+s.H+d||abs(b)>s.W+s.H+d)continue;const x=abs(a*s.x[0]+b*s.x[1]+c*s.x[2])-s.W,y=abs(a*s.y[0]+b*s.y[1]+c*s.y[2])-s.H,z=abs(a*s.z[0]+b*s.z[1]+c*s.z[2])-s.T-s.skin;/* (skin: a little thicker than one sees it: thin as it is, the eye would come through) */const e=x<=0&&y<=0&&z<=0?max(x,y,z):hypot(max(0,x),max(0,y),max(0,z));if(e<d)d=e;}return d;};
    // Metres to it (farther than most: at least so far). Behind it all is full, down to his rock: no hand gets in under an edge. (Deeper than that is his own: the way inside.)
    const DEEP=1.2;
    function far(u,v,w,most=9){
      let d=slabs.length?slab(u,v,w,min(most,3)):most;if(u<X0||v<Y0||u>X0+(NX-1)*G||v>Y0+(NY-1)*G)return d;const b=S.shut(u,v);if(-b>=d||b>RIM)return d;
      if(b<0){const [x,y]=S.inward(u,v),t=top(u-x*(.3-b),v-y*(.3-b));if(t===NONE)return d;const h=w-t,k=S.base(u,v)-DEEP-w,z=max(h,k);return min(d,z>0?hypot(z*.8,b):-b);}
      const t=top(u,v);if(t===NONE)return d;const h=w-t;return min(d,h>0?h*.7:max(h*.7,-b,S.base(u,v)-DEEP-w));
    }
    // Is one of the plates over his rock there? (Then nothing of him is seen.)
    const over=(u,v,w)=>S.shut(u,v)>.4&&abs(u-area[0])<area[2]*1.5&&v>area[1]-area[3]*1.4&&most(u,v)[0]>(w===undefined?rock(u,v):w)+.1;
    // Where none of his trees may stand: all over it, each some metres. [u, v, w].
    function* clearing(){const l=[];for(let u=area[0]-area[2]*1.4;u<=area[0]+area[2]*1.4;u+=9){yield;for(let v=area[1]-area[3]*1.25;v<=area[1]+area[3]*1.15;v+=9){if(S.shut(u,v)<-1||!(most(u,v)[0]>rock(u,v)-1))continue;const w=rock(u,v);for(const e of [-14,0,14])l.push([u,v,w+e]);}}yield l;}const clear=()=>A.cleared||[...clearing()].pop();
    // Under the edge of his foot, at the sides, there is no rock it could go down into: there it ends with him.
    const ends=(u,v,far)=>v<-549+(area[1]+492)&&(far||abs(u-area[0])>area[2]*.9);
    const A={q,S,o,L,lie,rock,past,ends,most,top,far,slab,slabs,hangs,over,clear,clearing,cleared:null,fill/* FRAME */,THICK,WIDE,area,mid};yield A;
  }
  return {shape,before,told,LOOKS,maths:{mix,ease,hash,noise,dice,add,sub,dot,cross,unit}};
})());
if(typeof module!=='undefined')module.exports={tornArmour};
