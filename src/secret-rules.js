'use strict';
// THE SECRET WAY: a path inside his rock that only a bomb opens. Pure (Node-tested: tests/secret-tests.js); secret-play.js plays it, secret-look.js draws it, secret-sound.js is what one hears.
// secretRules: the numbers; secretPath(o): the hollow behind a door, in the door's own metres: a aside, b up, c out of the rock (0: its face, less: inside):
//   o: {kind: 'path' | 'cave' | 'nothing', long: how far up inside (m), lean: which way, from straight up (degrees), seed, size: of the door (1: 2.4 x 2.6 m; never smaller than that where one has to go through it), flat: no roughness (for the editor's ghost)}
//   -> {kind, sd(a, b, c): less than 0 in the hollow, box: [[a, b, c], [a, b, c]], line: the middle of the way, floors: [{a, b, c, w, d}]: where one rests, slits: cracks with daylight, glass: crystals [{at, n, size, dice}], exit: {a, b, w, h, floor} or null, deep: how far in it goes (m), sill: the height of the door's floor, w, h: half the door}
// (It is told from its own text in the workers that make his rock: so nothing in it comes from outside: secretPath.source.)
const secretRules=(()=>{
  const {hypot,max,min,pow,abs,floor}=Math;
  // W, H: half the door; FILL: how thick it is; LID_W, LID_H, LID: the thin rock at the upper end; P: how square their outline is.
  // BREAK: a blast this near opens it (m, to its rim); THROW: who is nearer is thrown off (FLING: so much less far than in the bomb room: there the floor is wider than any ledge of his); SHAKE: who is nearer is shaken, for up to COST energy (of 100); SHELTER: so much rock between (m) and one is safe.
  // NEAR: from there on one hears and sees that something is behind it (m); SAND: s from one trickle to the next, [from, to]; STICK: a bomb this near to it stays on it (m); AIM: thrown from at most so far at a door one looks at, it gets there (m); LINE: how long the one line stands (s).
  const W=1.2,H=1.3,FILL=1.3,LID_W=.95,LID_H=1.28,LID=.5,P=2.6,BREAK=2.5,THROW=3,FLING=.6,SHAKE=6,COST=38,SHELTER=.3,NEAR=6,SAND=[6,8],STICK=.28,AIM=12,LINE=5,FULL=3,REACH=1.15;
  const LONG=[8,30,16],LEAN=[-60,60,0],SEE=[1,5,3],SIZE=[.8,1.6,1],KINDS=['path','cave','nothing'];
  // How easy it is to see (1 .. 5): how wide its cracks are, how much they let through from near and from far, how many stones lie below, how much sand runs, how much paler it is.
  const LOOKS=[null,{wide:.10,near:0,far:0,stones:0,sand:0,pale:0},{wide:.30,near:.45,far:0,stones:2,sand:.6,pale:.05},{wide:.55,near:.8,far:.03,stones:5,sand:1,pale:.12},{wide:.85,near:1,far:.16,stones:8,sand:1.3,pale:.22},{wide:1.25,near:1.15,far:.40,stones:12,sand:1.7,pale:.34}],look=s=>LOOKS[max(1,min(5,Math.round(s||3)))];
  // What a blast does to a body d metres away, with so much rock between (m): 'thrown', 'shaken' (k: 0..1), 'seen'.
  function blast(d,rock=0){if(rock>=SHELTER)return {how:'seen',k:0};if(d<THROW)return {how:'thrown',k:1};if(d<SHAKE)return {how:'shaken',k:1-(d-THROW)/(SHAKE-THROW)};return {how:'seen',k:0};}
  // How far (a, b, c) is from a door's face (w, h half its measures): to its rim, not its middle.
  function far(a,b,c,w=W,h=H){const k=pow(pow(abs(a/w),P)+pow(abs(b/h),P),1/P),o=k>1?hypot(a,b)*(1-1/k):0;return hypot(o,c);}
  // How much rock lies on the straight way from p to q (m), by F: metres to the rock.
  function rock(F,p,q,step=.12){const d=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),n=max(1,Math.ceil(d/step));let s=0;for(let i=1;i<n;i++){const t=i/n;if(F(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t)<0)s+=d/n;}return s;}
  // The bombs on the belt when one touches a box with n in it (endless: it is never empty): [on the belt, left in the box].
  function fill(left,n,endless){const k=max(0,min(FULL-left,endless?FULL:n));return [left+k,endless?n:n-k];}
  return {W,H,FILL,LID_W,LID_H,LID,P,BREAK,THROW,FLING,SHAKE,COST,SHELTER,NEAR,SAND,STICK,AIM,LINE,FULL,REACH,LONG,LEAN,SEE,SIZE,KINDS,LOOKS,look,blast,far,rock,fill};
})();
function secretPath(o){
  const {min,max,abs,hypot,sin,cos,pow,floor,sqrt,PI,round}=Math,kind=o.kind||'path',Z=max(kind==='nothing'?.8:1,min(1.6,o.size||1)),W=1.2*Z,H=1.3*Z,P=2.6,LW=.95,LH=1.28,THIN=.80/* the hole is so much smaller than the door: its rim lies on the rock round it */,R=1.2,IN=2.9,REST=9,seed=(o.seed||3)*7.31,long=max(8,min(30,o.long||16)),lean=max(-60,min(60,o.lean||0))*PI/180,rough=o.flat?0:1;
  // ---------- roughness: soft lumps of two sizes ----------
  const hash=(x,y,z)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(z|0,1440662683)^(seed*1000|0);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296;};
  function lump(x,y,z){const i=floor(x),j=floor(y),k=floor(z);x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);let s=0;for(let n=0;n<8;n++){const a=n&1,b=n>>1&1,c=n>>2;s+=hash(i+a,j+b,k+c)*(a?x:1-x)*(b?y:1-y)*(c?z:1-z);}return s*2-1;}
  const skin=(a,b,c)=>rough?.15*lump(a*.85+seed,b*.85,c*.85)+.07*lump(a*2.1,b*2.1+seed,c*2.1):0;
  const box=(x,y,z,a,b,c,r)=>{const u=abs(x)-a+r,v=abs(y)-b+r,w=abs(z)-c+r;return hypot(max(u,0),max(v,0),max(w,0))+min(0,max(u,v,w))-r;};
  // The hole a door stands in: w, h half its measures; from c0 (in) to far outside.
  function hole(a,b,c,w,h,c0){const k=max(.02,pow(pow(abs(a/w),P)+pow(abs(b/h),P),1/P)),g=hypot(pow(abs(a/w)/k,P-1)/w,pow(abs(b/h)/k,P-1)/h),e=(k-1)/g*.86,d=max(c0-c,c-1.3);return e<=0&&d<=0?max(e,d):hypot(max(e,0),max(d,0));}
  const sill=-H*THIN,out={kind,sill,w:W,h:H,line:[],floors:[],slits:[],glass:[],exit:null,deep:0,long,lean};
  if(kind==='nothing')return Object.assign(out,{sd:()=>9,box:[[0,0,0],[0,0,0]]});
  const parts=[];// [its middle and how far it goes from there (to pass it by), f(a, b, c, n: the roughness there)]
  const add=(m,far,f)=>parts.push({a:m[0],b:m[1],c:m[2],far,f});
  add([0,0,-.3],2.6*Z,(a,b,c,n)=>max(hole(a,b,c,W*THIN,H*THIN,kind==='cave'?-2.8:-1.9)+.3*n*(c<-.5?1:0),sill-b));
  // ---------- a small cave ----------
  if(kind==='cave'){
    const m=[.25,sill+1.25,-3.35];add(m,3.2,(a,b,c,n)=>max(hypot((a-m[0])/2.25,(b-m[1])/1.65,(c-m[2])/1.85)*1.75-1.75+1.3*n,sill-b));
    out.deep=5.4;out.line=[[0,sill+1.2,-.6],[...m]];out.floors=[{a:m[0],b:sill,c:m[2],w:3.6,d:2.8}];out.box=[[-2.6,sill-.2,-5.6],[3.1,sill+3.4,1.3]];
  }
  // ---------- a way up ----------
  let P_=null;
  if(kind==='path'){
    // Its middle line: in, then up: a little to and fro, so that one never sees all of it.
    const b0=sill+1.15,sway=s=>min(1,s/2.5,max(0,(long-s)/2.5)),at=s=>[s*sin(lean)+.42*sin(s*.62+seed)*sway(s),b0+s*cos(lean)+(long>0?0:0),-IN+.28*sin(s*.47+seed*2)*sway(s)];P_=at;
    const n=Math.ceil(long/1.1),L=Array.from({length:n+1},(_,i)=>at(i/n*long)),rad=L.map((_,i)=>R+.07*sin(i*1.9+seed));out.line=[[0,b0,-.6],...L];
    // In from the door.
    add([0,b0,-2.2],2.9,(a,b,c,n)=>{const k=max(-3.1,min(-1.2,c));return max(hypot(a,b-b0-.05,c-k)-1.24+n,sill-b);});
    // The shaft: eight pieces of the line at a time.
    for(let i=0;i<n;i+=4){const l=L.slice(i,min(n,i+4)+1),r=rad.slice(i,min(n,i+4)+1),m=[0,1,2].map(k=>(l[0][k]+l[l.length-1][k])/2);add(m,hypot(...[0,1,2].map(k=>l[0][k]-m[k]))+R+.7,(a,b,c,n)=>{let d=9;for(let j=1;j<l.length;j++){const p=l[j-1],q=l[j],u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2],k=max(0,min(1,((a-p[0])*u+(b-p[1])*v+(c-p[2])*w)/(u*u+v*v+w*w))),e=hypot(a-p[0]-u*k,b-p[1]-v*k,c-p[2]-w*k)-r[j-1]-(r[j]-r[j-1])*k;if(e<d)d=e;}return d+n;});}
    // (Under each edge he climbs over the shaft is straight and a little wider: there is always room for his shoulders beside it.)
    const shoulders=(q,f)=>add([q[0],f-.1,q[2]-.1],3.6,(a,b,c,n)=>box(a-q[0],b-f+.1,c-q[2]+.1,1.18,2.45,1.24,.55)+.35*n);
    // A floor to rest on, at most REST m from the last one: a niche behind the shaft, two steps deep.
    const STEP=long/Math.ceil(long/REST);for(let s=STEP;s<long-1;s+=STEP){const q=at(s),f=q[1]-.2,m=[q[0],f+1.08,q[2]-1.55];add(m,2.5,(a,b,c,n)=>max(box(a-m[0],b-m[1],c-m[2],1.12,1.25,1.05,.45)+.8*n,f-b));out.floors.push({a:q[0],b:f,c:q[2]-1.75,w:2,d:1.5});shoulders(q,f);}
    // Cracks in the outer wall: too thin to pass, wide enough for the light and a look out.
    const slit=(s,x)=>{const q=at(s),t=.16*(x>0?1:-1),m=[q[0]+x,q[1]+1.0,-.6],C=cos(t),S=sin(t);out.slits.push({a:m[0],b:m[1],h:.8});add(m,2.4,(a,b,c,n)=>{const u=a-m[0],v=b-m[1],x=u*C-v*S,y=u*S+v*C;return box(x+.05*sin(y*5+seed),y,c-m[2],.20-.06*abs(y),.82,1.95,.05)+.25*n;});};
    out.floors.forEach((q,i)=>slit(STEP*(i+1),i%2?-.35:.35));if(long>=11)slit(STEP*.5,-.3);if(long>=22)slit(STEP*1.5,.3);
    // The upper end: a small room with a floor round the shaft's mouth, most of it behind it and on the side the shaft leans to (more of it the more it leans: its mouth is longer there); before it the last thin rock.
    const e=at(long),f=e[1];shoulders(e,f);const t=out.side=lean<0?-1:1,g=.7*abs(sin(lean)),m=[e[0]+t*(.5+g),f+1.16,-2.99];add(m,3.7+g,(a,b,c,n)=>max(box(a-m[0],b-m[1],c-m[2],1.85+g,1.3,1.97,.5)+.7*n,f-b));
    // (Before the thin rock a niche as wide as his shoulders.)
    add([e[0],f+1.06,-1.25],1.7,(a,b,c,n)=>max(box(a-e[0],b-f-1.06,c+1.25,1.0,1.12,.42,.3)+.3*n,f-b));
    add([e[0],f+1,0],2.2,(a,b,c)=>max(hole(a-e[0],b-f-LH*THIN+.02,c,LW*THIN,LH*THIN,-1.5),f-b));
    out.exit={a:e[0],b:f+LH*THIN-.02,w:LW,h:LH,floor:f};out.floors.push({a:e[0],b:f,c:-.85,w:1.7,d:1.5,top:true});out.deep=max(5.6,-min(...L.map(q=>q[2]))+R+.3);
    const A=[...L.map(q=>q[0]),e[0]+t*(2.4+2*g),-1.5*Z,1.5*Z];out.box=[[min(...A)-1.6,sill-.2,-5.9],[max(...A)+1.6,f+2.7,1.3]];
  }
  const B=out.box;
  function sd(a,b,c){
    if(a<B[0][0]-1||a>B[1][0]+1||b<B[0][1]-1||b>B[1][1]+1||c<B[0][2]-1||c>B[1][2]+1)return 1;// (Its roughness is dear: only where it matters, near its walls.)
    const d=near(a,b,c,0);return c>-.35||!rough||d>.45||d<-.45?d:near(a,b,c,skin(a,b,c));
  }
  function near(a,b,c,n){
    let d=1;for(let i=0;i<parts.length;i++){const q=parts[i],u=a-q.a,v=b-q.b,w=c-q.c,f=q.far+d;if(f<=0||u*u+v*v+w*w>f*f)continue;const e=q.f(a,b,c,n);
      // (They run into each other softly.)
      const k=.22,h=max(k-abs(d-e),0)/k;d=min(d,e)-h*h*k*.25;}
    return d;
  }
  out.sd=sd;
  // ---------- crystals: on the walls, so that one always sees where it goes on ----------
  if(!o.flat||o.glass){
    const grow=(q,w,size,dice)=>{const l=hypot(...w),u=w.map(v=>v/l);let t=0;for(let i=0;i<60;i++){const d=sd(q[0]+u[0]*t,q[1]+u[1]*t,q[2]+u[2]*t);if(d>-.01)break;t+=max(.02,-d*.8);if(t>4)return;}
      const p=[0,1,2].map(i=>q[i]+u[i]*t),e=.06,g=[sd(p[0]-e,p[1],p[2])-sd(p[0]+e,p[1],p[2]),sd(p[0],p[1]-e,p[2])-sd(p[0],p[1]+e,p[2]),sd(p[0],p[1],p[2]-e)-sd(p[0],p[1],p[2]+e)],m=hypot(...g)||1;out.glass.push({at:p,n:g.map(v=>v/m),size,dice});};
    if(kind==='cave'){const m=out.line[1];grow(m,[.35,-.1,-1],1.5,.1);grow(m,[1,.1,-.25],.9,.4);grow(m,[-1,-.25,-.5],1.0,.7);grow(m,[-.5,.9,-.5],.7,.9);}
    else{grow([0,sill+.9,-2.6],[-1,-.3,-.55],1.0,.2);let i=0;for(let s=2.2;s<long-.6;s+=2.3,i++){const q=P_(s),g=[2.6,.5,1.45,-.35,2.1][i%5];grow(q,[cos(g),.12,-sin(g)],.62+.3*((i*7)%3)/2,(i*.37+.13)%1);}grow([out.exit.a+1.2*out.side,out.exit.floor+1,-2.6],[out.side,-.1,-.5],.9,.55);}
  }
  return out;
}
if(typeof module!=='undefined')module.exports={secretRules,secretPath};
