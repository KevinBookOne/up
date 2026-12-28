'use strict';
// THE GIANT BOLTS (?level=veteran; &bolts=1 on ?level=journey: to try them): arrows of an old war machine, a ballista for giants, that still stick in him. One climbs round them, hangs under them, stands on them, jumps from one to the next.
// boltRules: how a bolt is made, how far it is to it, what it is made of there (pure, Node-tested: veteran-bolts-tests.js); giantBolts(level, list): puts them into a level, beside whatever stands there; how they look and sound: veteran-bolts-look.js.
// An entry of the list, in the wall's own numbers (journey-rock.js): u, v: where its middle goes into the rock; long: metres that stand out of it; thick: 1.2 to 1.8 m; tilt: degrees, +: its far end is higher; turn: degrees aside, +: towards +u; out: so far before the wall's face it goes in (0); kind; wall: which (its id; else the first).
//   kind: whole (three boards at its end, one of them upright), broken (a splintered end, a long shard torn up from its back), sunk (only 3 to 4 m of it are to be seen), hanging (loose: it gives way a little under whoever comes onto it, never more than GIVE degrees).
// A bolt's own metres: z along it, 0 where it leaves the rock; y: its back; x: aside. It is hewn, with eight sides, one of them level: there one walks; two stand upright: there the picks go in.
const boltRules=(()=>{
  const {sin,cos,min,max,abs,hypot,sqrt,PI,floor,imul}=Math,D2=PI/180;// (hypot is slow: not where it is asked a thousand times a step)
  // IN: so far into the rock it goes on (m). GIVE: a loose one goes down by so much at most (degrees), RISE: up. SOFT: how round its edges are (of its half thickness). BOARD: half as thick is a board (m). FAR: farther off than that it is only told that it is (m).
  const IN=3.4,GIVE=3.2,RISE=1.1,SOFT=.22,BOARD=.075,FAR=2.5;
  const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k),ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  const dice=seed=>{let s=imul(seed+77,48271)>>>0||1;return (a=0,b=1)=>{s=imul(1664525,s)+1013904223>>>0;return a+(b-a)*(s/4294967296);};};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k)=>a.map((v,i)=>v+b[i]*k);
  // Its axes, told on the wall (aside, up, out), for a tilt and a turn (degrees): z along it, y its back, x level.
  const axes=(tilt,turn)=>{const a=tilt*D2,b=turn*D2,z=[cos(a)*sin(b),sin(a),cos(a)*cos(b)],x=unit(cross([0,1,0],z));return {x,y:cross(z,x),z};};
  // Eight sides, soft edges: metres to them, R: half as thick.
  const C8=Math.SQRT1_2,oct=(x,y,R)=>{const a=abs(x),b=abs(y),k=R*SOFT;return smax(smax(a,b,k),(a+b)*C8,k)-R;};
  // How thick it is at z: a little thinner towards its end, never quite even. (Asked many times a step: read from a list, each STEP metres.)
  const STEP=.2,thick=(b,z)=>b.R*(1.03-.09*max(0,z)/max(8,b.long))+.018*sin(z*1.1+b.s)+.011*sin(z*2.7+b.s*2.3),girth=(b,z)=>{const k=(z+IN+3)/STEP,i=k<0?0:k>b.g.length-2?b.g.length-2:k|0,u=min(1,max(0,k-i));return b.g[i]*(1-u)+b.g[i+1]*u;};
  // Where it is broken off: how far each fibre goes.
  const torn=(b,x,y)=>b.fins?b.long:b.long+.40*(x*cos(b.s)+y*sin(b.s))/b.R+.16*sin(x*7+b.s*3)*sin(y*6+b.s);
  // How far out the wall is round it: not where it went in: there is the hole it made (bumps). The middle one of eight places.
  const face=(q,S)=>{if(!S)return 0;const e=q.thick/2+2.6,l=[];for(let k=0;k<8;k++)l.push(S.high(q.u+e*cos(k*PI/4),q.v+e*sin(k*PI/4)));l.sort((a,b)=>a-b);return (l[3]+l[4])/2;};
  // One bolt of the list. S: its wall (journeyRock.at), or none: then a flat one.
  function make(q,i,S){
    const s=((i+1)*2.399+q.u*.71+q.v*.13)%6.283,r=dice(floor(abs(q.u)*37+abs(q.v)*101)+i*7919),kind=q.kind||'whole',long=q.long,R=q.thick/2,b={i,q,kind,long,R,s,loose:kind==='hanging',g:new Float32Array(Math.ceil((long+IN+7)/STEP)),fins:null,bands:[],shards:[],stones:[],up:null,give:0,speed:0,goes:false};
    for(let k=0;k<b.g.length;k++)b.g[k]=thick(b,k*STEP-IN-3);
    // Three boards, as an arrow has feathers: one stands up on its back; of the two others one may be broken.
    const whole=kind==='whole'||b.loose&&long>=9;
    if(whole){const w=min(1.35,.55+R*.85),l=min(4.2,long*.32),z1=long-.55;b.fins=[90,210,330].map((a,k)=>{const off=k>0&&r()<.45;return {a:a*D2,c:cos(a*D2),s:sin(a*D2),w:k?w*(off?r(.22,.45):r(.8,1)):w,z0:z1-l*(off?r(.5,.8):1),z1:z1-(k?r(0,.35):0),off};});}
    if(whole){const e=dice(i*131+floor(abs(q.v)*7)),f=b.fins[e()<.5?1:2];if(!f.off&&e()<.8)f.rip=f.z0+(f.z1-f.z0)*e(.30,.45);}// (one of the two may be torn)
    // Iron bands: near the rock, in the middle, before the boards or before the break.
    const band=(z,w)=>{if(z>.9&&z<long-.2)b.bands.push({z,w});};
    if(kind==='sunk')band(long*.55,.34);else{band(long*.30,.46);band(long*.30+.95,.20);if(whole){band(b.fins[0].z0-.55,.40);band(long-.27,.26);if(long>14)band(long*.52,.34);}else band(long*.68,.40);}
    // Splinters where it broke; a long shard torn up from its back: a hold for who stands at the end.
    if(!whole){
      const n=kind==='sunk'?5:7;for(let k=0;k<n;k++){const a=(k+r(.1,.9))/n*2*PI,e=R*r(.35,.74),x=cos(a)*e,y=sin(a)*e,z=torn(b,x,y),l=r(.5,1.5)*(k%3?1:1.35)*(kind==='sunk'?.7:1),o=r(.02,.16);b.shards.push({a:[x,y,z-.45],b:[x*(1+o*l),y*(1+o*l)+r(-.05,.05),z+l],r0:R*r(.20,.32),r1:.03,turn:a});}
      if(kind!=='sunk'){const z=long-2.6,h=r(1.05,1.25);b.up={a:[r(-.1,.1)*R,R*.86,z],m:[r(-.1,.1)*R,R+h*.38,z+1.05],b:[r(-.16,.16)*R,R+h,z+1.75],r:.17};}
    }
    // Where: in his part's metres. X, Y, Z: its axes as it was shot in, x, y, z: as it lies now (a loose one).
    const A=axes(q.tilt||0,q.turn||0),n=S?S.q.n:[0,1],o=S?S.q.s:[1,0],w=face(q,S)+(q.out||0),to=([a,c,d])=>[n[0]*d+o[0]*a,c,n[1]*d+o[1]*a];b.part=S?S.q.part:null;b.at=[n[0]*w+o[0]*q.u,q.v,n[1]*w+o[1]*q.u];
    b.over=S?(X,Y,Z)=>X*n[0]+Z*n[1]-S.high(X*o[0]+Z*o[1],Y):null;/* so far a place is out of the rock */b.X=to(A.x);b.Y=to(A.y);b.Z=to(A.z);b.x=[...b.X];b.y=[...b.Y];b.z=[...b.Z];b.N=[n[0],0,n[1]];b.A=[o[0],0,o[1]];
    // The rock burst open round it: slabs driven up out of the wall, their inner edges out, their outer ones still in it. (They do not move with a loose one.)
    // (A ring of big plates that touch, each as wide as its share of the ring; one or two are gone; between and before them smaller bits.)
    const N=7+floor(r(0,2.99)),lost=floor(r(0,N)),ku=1/max(.45,cos((q.turn||0)*D2)),kv=1/max(.45,cos((q.tilt||0)*D2)),off=r(0,6.3);
    const slab=(a,e,l,wide,t,lean,twist,sink)=>{const c=cos(a),d=sin(a),u=c*e*ku,v=d*e*kv,f=S?S.high(q.u+u,q.v+v)-w:0,y=[-c*cos(lean),-d*cos(lean),sin(lean)],x0=[-d,c,0],z0=cross(x0,y),x=x0.map((m,i)=>m*cos(twist)+z0[i]*sin(twist)),z=cross(x,y);
      // (As deep that two fifths of it are in the rock, wherever that goes there: none hangs before the wall.)
      const out=[];if(S)for(const i of [-.8,0,.8])for(const j of [-.9,-.3,.3,.9])for(const h of [-.7,.7]){const [a,c,d]=[0,1,2].map(m=>(x[m]*i*wide+y[m]*j*l+z[m]*h*t)/2);out.push(f+l*sink+d-(S.high(q.u+u+a,q.v+v+c)-w));}out.sort((a,b)=>a-b);let down=S?max(0,out[9]):0;
      // (And none lies across its back, where one walks up to the wall and holds on: farther in, or left out.)
      const X=axes(q.tilt||0,q.turn||0),way=g=>{let m=0;for(const i of [-1,-.5,0,.5,1])for(const j of [-1,-.5,0,.5,1])for(const h of [-1,1]){const P=[u,v,f+l*sink-g].map((c,m)=>c+(x[m]*i*wide+y[m]*j*l+z[m]*h*t)/2),e=dot(P,X.x),o=dot(P,X.y),d=dot(P,X.z);if(abs(e)<.5&&o>R+.2&&o<R+1.9)m=max(m,d-.45);}return m;};
      for(let k=0;k<8&&way(down)>0;k++)down+=.12;if(way(down)>.05)return;
      b.stones.push({P:plus(b.at,to([u,v,f+l*sink-down]),1),x:to(x),y:to(y),z:to(cross(x,y)),l,w:wide,t,id:r(),r:hypot(l,wide,t)/2});};
    for(let k=0;k<N;k++){const a=off+(k+r(.35,.65))/N*2*PI,l=r(1.15,1.75),lean=r(.42,.78),e=R+r(.40,.62)+l*.5*cos(lean),wide=2*PI*(e-l*.2)/N*r(.86,1.06),t=r(.34,.56);if(k===lost)continue;slab(a,e,l,wide,t,lean,r(-.22,.22),.10);
      if(r()<.8){const m=a+PI/N*r(.7,1.3),l2=r(.45,.85);slab(m,R+r(.25,.6)+l2*.4,l2,r(.32,.6),r(.18,.32),r(.7,1.2),r(-.6,.6),.05);}
      if(r()<.55){const l3=r(.4,.8);slab(a+r(-.3,.3),e+l*.5+r(-.02,.20)+l3*.3,l3,r(.35,.7),r(.16,.28),r(.10,.35),r(-.4,.4),.02);}}
    // Farther than that from its line, or past its end, there is nothing of it.
    b.wide=(b.fins?R+max(...b.fins.map(f=>f.w)):R+(b.up?1.35:.5))+.12;b.end=long+(b.fins?.05:2.2);b.slim=R+.14;/* reach, foot: so far from its line, and so far out along it, its slabs lie */b.reach=b.foot=0;for(const s of b.stones){const p=own(b,...s.P);b.reach=max(b.reach,hypot(p[0],p[1])+s.r+.15);b.foot=max(b.foot,p[2]+s.r+.15);}b.from=b.fins?min(...b.fins.map(f=>f.z0)):b.up?long-2.9:long-.6;return b;
  }
  // A loose one hangs d radians lower than it was: it turns where it goes into the rock.
  function lower(b,d){const c=cos(d),s=sin(d);for(let i=0;i<3;i++){b.z[i]=b.Z[i]*c-b.Y[i]*s;b.y[i]=b.Y[i]*c+b.Z[i]*s;}b.give=d;}

  // ---------- metres to it ----------
  // Round, from a to b, r0 to r1 thick: splinters.
  const rod=(x,y,z,a,b,r0,r1)=>{const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],k=max(0,min(1,(ex*px+ey*py+ez*pz)/(ex*ex+ey*ey+ez*ez)));const u=px-ex*k,v=py-ey*k,w=pz-ez*k;return sqrt(u*u+v*v+w*w)-(r0+(r1-r0)*k);};
  const box=(x,y,z,a,b,c,r)=>{const p=abs(x)-a+r,q=abs(y)-b+r,s=abs(z)-c+r,m=p>q?p>s?p:s:q>s?q:s;if(m<=0)return m-r;const u=p>0?p:0,v=q>0?q:0,w=s>0?s:0;return sqrt(u*u+v*v+w*w)-r;};
  // How far out a board goes at z (from the middle of the bolt).
  // (A torn one: from f.rip on its outer part is gone, in teeth. Never steeper than .85, or a distance would be told too far.)
  const tooth=u=>abs(u-floor(u)-.5)*2,board=(b,f,z)=>girth(b,f.z1)+min(f.w*min(1,.12+max(0,z-f.z0)/(f.w*1.1)),f.rip?max(f.w*.30+.15*tooth(z*1.35+b.s)+.045*tooth(z*4.3+b.s*3),f.w-.8*max(0,z-f.rip)):9);
  // what: 'wood', 'iron' or 'rock': the nearest there. x, y, z: in the bolt's own metres.
  let what='wood';
  function near(b,x,y,z){
    const o=oct(x,y,girth(b,z)),e=z<b.long-1.2?z-b.long:z-torn(b,x,y);let d=o>0&&e>0?sqrt(o*o+e*e):max(o,e,-IN-z);what='wood';
    if(o-.062<d)for(let i=0;i<b.bands.length;i++){const q=b.bands[i];let g=abs(z-q.z)-q.w*.5;if(g<d){if(g<o-.062)g=o-.062;d=g;what='iron';}}
    if(b.fins){
      if(z>b.from-d)for(const f of b.fins){const r=x*f.c+y*f.s,t=abs(x*f.s-y*f.c)-BOARD,p=max((r-board(b,f,z))*(f.rip||z<f.z0+f.w?.74:1),f.z0-z,z-f.z1,-r),g=p>0&&t>0?sqrt(p*p+t*t):max(p,t);if(g<d){d=g;what='wood';}}
      if(z>b.long-1.2)d=max(d,-max(abs(x)-.17*b.R,b.long-.34-z));// (a notch for the string)
    }else if(z>b.long-3.4){for(const s of b.shards){const g=rod(x,y,z,s.a,s.b,s.r0,s.r1);if(g<d){d=g;what='wood';}}if(b.up){const u=b.up,g=min(rod(x,y,z,u.a,u.m,u.r*1.3,u.r),rod(x,y,z,u.m,u.b,u.r,.05));if(g<d)what='wood';d=smin(d,g,.10);}}
    return d;
  }
  // The slabs of rock round it: a place in his part's metres.
  const slabs=(b,X,Y,Z)=>{let d=9;for(const s of b.stones){const p=X-s.P[0],q=Y-s.P[1],r=Z-s.P[2],m=s.r+min(d,FAR);if(p*p+q*q+r*r>m*m)continue;const e=box(p*s.x[0]+q*s.x[1]+r*s.x[2],p*s.y[0]+q*s.y[1]+r*s.y[2],p*s.z[0]+q*s.z[1]+r*s.z[2],s.w/2,s.l/2,s.t/2,.05);if(e<d)d=e;}return d===9?FAR:d;};
  // May one be lifted onto it there? On its back, yes; on a board at its side only where that is broad enough for both feet: from a stump of one would slip off.
  // (Nor right beside an iron band: one would catch on its rim on the way there.)
  function broad(b,x,y,z){for(const q of b.bands){const d=abs(z-q.z)-q.w/2;if(d>0&&d<.40)return false;}if(!b.fins||y>0)return true;for(const f of b.fins){const r=x*f.c+y*f.s;if(r>0&&abs(x*f.s-y*f.c)<.25)return min(board(b,f,z-.3),board(b,f,z+.3))-r>.28&&z>f.z0+.3&&z<f.z1-.3;}return true;}
  // A place of his part (m): metres to the bolt; farther off than FAR, or than most: at least so far. (slim: so wide it is without its boards, which begin at from.)
  function far(b,X,Y,Z,most=1e9){
    const p=X-b.at[0],q=Y-b.at[1],r=Z-b.at[2],z=p*b.z[0]+q*b.z[1]+r*b.z[2],past=max(z-b.end,-IN-z);if(past>FAR||past>=most)return past;
    const x=p*b.x[0]+q*b.x[1]+r*b.x[2],y=p*b.y[0]+q*b.y[1]+r*b.y[2],h=sqrt(x*x+y*y),slab=max(h-b.reach,z-b.foot),e=min(h-b.slim,max(h-b.wide,b.from-z),slab);if(e>FAR||e>=most)return e;
    let d=near(b,x,y,z);if(slab<d){const s=slabs(b,X,Y,Z);if(s<d){d=s;what='rock';}}return d;
  }
  // Into its own metres, and back.
  const own=(b,X,Y,Z)=>{const p=[X-b.at[0],Y-b.at[1],Z-b.at[2]];return [dot(p,b.x),dot(p,b.y),dot(p,b.z)];},world=(b,[x,y,z])=>[0,1,2].map(i=>b.at[i]+b.x[i]*x+b.y[i]*y+b.z[i]*z);
  // Under it a pick holds, too, though it is no wall one strikes at: held from below, its way out is level, square to the bolt: to the side where it bends up there, in the middle of it to the side where one is (from: the eye). n: the way out of the wood there. -> [x, z], or null: it is no under side, or the bolt stands too steep for one.
  function under(b,n,from){
    if(n[1]>-.5||abs(b.z[1])>.8)return null;const l=hypot(b.x[0],b.x[2])||1,x=b.x[0]/l,z=b.x[2]/l;let s=n[0]*x+n[2]*z;if(abs(s)<.14)s=(from[0]-b.at[0])*x+(from[2]-b.at[2])*z;return s<0?[-x,-z]:[x,z];
  }

  // ---------- a loose one ----------
  // The rock holds it where it goes in, like a stiff spring. at: how far out somebody's weight is on it (m; 0: nobody's), v: how fast he came down on it (m/s, once), heave: his giant goes up (<0) or down (>0). -> true: it has just begun to go: it creaks.
  const STIFF=21,CALM=2.6,HEAVY=.0030,KNOCK=.00062;
  function sway(b,dt,at,v=0,heave=0){
    const to=min(GIVE*D2*.86,at*HEAVY)+heave*.010;b.speed+=((to-b.give)*STIFF-CALM*2*b.speed)*dt+min(.09,v*at*KNOCK);let g=b.give+b.speed*dt;if(g>GIVE*D2){g=GIVE*D2;b.speed=min(0,b.speed);}else if(g<-RISE*D2){g=-RISE*D2;b.speed=max(0,b.speed);}
    if(abs(b.speed)<2e-5&&abs(g-to)<2e-5){b.speed=0;g=to;}lower(b,g);const go=abs(b.speed)>.012,on=go&&!b.goes;b.goes=go||b.goes&&abs(b.speed)>.005;return on;
  }

  // ---------- the hole in the wall ----------
  // For the wall's own `bumps` (journey-rock.js: [u, v, how wide, how high, how far out]): a deep hollow round each, its rim driven up, here more, there not at all, dents farther out.
  function bumps(list){
    const o=[];list.forEach((q,i)=>{const r=dice(floor(abs(q.u)*53+abs(q.v)*29)+i*31),R=q.thick/2,a=1/max(.5,cos((q.turn||0)*D2)),b=1/max(.5,cos((q.tilt||0)*D2)),n=6+floor(r(0,3));o.push([q.u,q.v,R*1.95*a,R*1.95*b,-1.9]);
      for(let k=0;k<n;k++){const t=(k+r(.1,.9))/n*2*PI,e=R+r(1.25,1.95),there=r()<.88,w=r(.40,.80),h=r(.40,.80),d=r(.34,.86);if(there)o.push([q.u+cos(t)*e*a,q.v+sin(t)*e*b,w,h,d]);}
      for(let k=0;k<4;k++){const t=r(0,2*PI),e=R+r(2.2,3.3);o.push([q.u+cos(t)*e*a,q.v+sin(t)*e*b,r(.45,.95),r(.45,.95),-r(.14,.36)]);}});return o;
  }
  return {box,broad,IN,GIVE,RISE,SOFT,BOARD,FAR,D2,ease,dice,axes,oct,girth,torn,board,make,lower,near,slabs,far,own,world,under,sway,bumps,unit,cross,dot,plus,get what(){return what;}};
})();

// ==================== in a level ====================
// Call it once, as the level is made, when level.walls and level.demo are there. It hangs itself round level.demo, level.surface and level.rayHit. All bolts of one list stick in the same part of him.
// The burst rock: ...giantBolts.bumps(list) into the wall's `bumps`, before anything has asked for that wall (journeyRock.at).
// In shared files one line each, marked // VET: near.js (they are part of what is near you), full-room.js (level.bolts.holds: what his moves do to who hangs on wood), look.js (their shadow), climb-room.js (how a pick in wood sounds), journey.js (who stands on a bolt does not stand on the iron behind it).
function giantBolts(level,list){
  const R=boltRules,{hypot,sqrt,min,max,abs,cos,sin}=Math,wall=q=>q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],all=list.map((q,i)=>R.make(q,i,journeyRock.at(wall(q)))),S={on:null,creaks:0};
  for(const q of list){const w=wall(q);(w.burst=w.burst||[]).push([q.u,q.v,q.thick/2+1.25]);}// (journey-vines.js: no vine grows in such a hole: so far round it)
  // close: those within reach of you: nearly all that is asked is about what is right beside you. mine: the part of him they stick in; only as long as you are on it can you be at them.
  let body=null,p=null,room=null,near=null,close=[],mine=-2;const from=[1e9,0,0],at=q=>{const a=body.S.at;return [q.x+a.x,q.y+a.y,q.z+a.z];};
  // For near.js: metres to the nearest one: a place of that part, in its metres.
  // (most: what is as far off as that is not asked for: the rock is nearer.)
  // (Asked beside you, nearly always: thousands of times a picture. So they are in order: away: at least so far from you; as soon as one cannot be nearer than what is found, none after it can.)
  function F(x,y,z,most=1e9){const a=x-from[0],b=y-from[1],c=z-from[2],e=a*a+b*b+c*c;let d=most;if(e<49){const r=sqrt(e);if(d>14-r)d=14-r;for(let i=0;i<close.length;i++){const q=close[i];if(q.away-r>=d)break;const e=R.far(q,x,y,z,d);if(e<d)d=e;}}else for(let i=0;i<all.length;i++){const e=R.far(all[i],x,y,z,d);if(e<d)d=e;}return d;}
  // The bolt at a place of yours, and what it is made of there: {b, what}, or null: none, or the wall is nearer.
  function whose(q,most=.16){if(!body||body.S.here!==mine)return null;const [x,y,z]=at(q);let d=most,o=null,w='';for(const b of all){const e=R.far(b,x,y,z);if(e<d){d=e;o=b;w=R.what;}}if(!o)return null;const n=near.parts.get(mine);return n&&near.own(n,x,y,z)<d-.02?null:{b:o,what:w};}
  // ---------- what a pick meets ----------
  const surface=level.surface,rayHit=level.rayHit;
  level.surface=(q,n)=>{const w=whose(q);return w?{kind:{wood:'wood',iron:'bronze',rock:'stone'}[w.what],tile:-1,lean:n.y<-.3}:surface(q,n);};
  level.rayHit=(ray,out={})=>{rayHit(ray,out);if(!(out.dist<3)||out.ny>-.5)return out;const a=ray.origin,d=ray.direction,t=out.dist,w=whose({x:a.x+d.x*t,y:a.y+d.y*t,z:a.z+d.z*t});if(!w||w.what!=='wood')return out;const s=R.under(w.b,[out.nx,out.ny,out.nz],at(a));if(s){out.nx=s[0];out.ny=0;out.nz=s[1];}return out;};
  const may=level.mayEdge;level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;const w=whose({x,y:y-.05,z},.2);return !w||w.what==='rock'||R.broad(w.b,...R.own(w.b,...at({x,y,z})));};
  // ---------- his moves ----------
  // Wood holds a firm pick fast, whatever he does (as a tree: carry.js). Whoever stands on it stands as on any ledge: hold on, or he throws you.
  const STILL=[0,0,0],picks=()=>room?room.climb.state.hands.filter(h=>h.st==='stuck'):[],held=()=>{const s=room&&room.climb.state;return !!s&&s.mode==='hang'&&!s.footed&&s.hands.some(h=>h.st==='stuck'&&h.deep&&h.wood);};
  function holds(m){const {drag,blow,heave}=m;m.drag=()=>held()?STILL:drag();m.blow=()=>held()?STILL:blow();m.heave=()=>held()?0:heave();
    // (All one holds is wood: then one stays before one's picks, and the wall near by does not turn one round.)
    m.front=()=>{const l=picks();return l.length>0&&l.every(h=>h.wood);};}
  // ---------- each step ----------
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};let fell=0,was=null,wait=0;
  const under=()=>{const w=p.ground?whose({x:p.x,y:p.y-.05,z:p.z},.22):null;return w&&w.what!=='rock'?w.b:null;};
  // From one side of a bolt to the other the body would have to turn right through itself: so it goes round, the short way.
  function round(dt,l){const s=room.climb.state,n=s.n;if(!n||!l.length||!l.every(h=>h.wood))return;if(l[1]&&l[0].n.x*l[1].n.x+l[0].n.z*l[1].n.z<-.2)return;const to=l[0].n;if(n.x*to.x+n.z*to.z>-.3)return;const g=(n.x*to.z-n.z*to.x<0?-7:7)*dt;s.n={x:n.x*cos(g)-n.z*sin(g),z:n.x*sin(g)+n.z*cos(g)};}
  function step(dt){
    if(!body||body.S.here!==mine||body.S.wait){S.on=was=null;close=all;from[0]=1e9;return;}
    const P=at(p);if(hypot(P[0]-from[0],P[1]-from[1],P[2]-from[2])>1.5){for(let i=0;i<3;i++)from[i]=P[i];for(const b of all){const q=R.own(b,...P);let d=hypot(max(0,hypot(q[0],q[1])-b.wide),max(0,-R.IN-q[2],q[2]-b.end));for(const s of b.stones)d=min(d,hypot(s.P[0]-P[0],s.P[1]-P[1],s.P[2]-P[2])-s.r);b.away=b.loose?d-.7:d;/* (its end swings by so much) */}close=all.filter(b=>b.away<14).sort((a,b)=>a.away-b.away);}
    for(const h of room.climb.state.hands){if(h.st!=='stuck'){h.wood=false;h.bolt=h.bit=null;}else if(h.bit!==h.at){const w=whose(h.at,.2);h.bit=h.at;h.wood=!!w&&w.what==='wood';h.bolt=w&&w.what!=='rock'?w.b:null;}}
    const l=picks();round(dt,l);const lift=room.climb.state.mantle,onto=lift&&whose({x:lift.x,y:lift.y-.05,z:lift.z},.3);
    const on=under(),h=on?null:l.find(q=>q.bolt),b=S.on=on||(h?h.bolt:onto&&onto.what!=='rock'?onto.b:null);// (onto: the one he is just being lifted onto)
    // A loose one: his weight, his moves; whoever is on it goes with it, and so do his picks.
    const came=on&&was!==on&&!room.climb.active?fell:0,M=body.jolts.M.S;fell=p.ground?0:max(0,-p.vy);was=on;wait-=dt;
    for(const q of all){if(!q.loose||!q.speed&&q!==b&&!close.includes(q))continue;const z=q===b?max(0,R.own(q,...at(on?p:h?h.at:lift))[2]):0,g=q.give;if(R.sway(q,dt,z,q===b?came:0,body.S.walk.rate>0?M.heave:0)&&close.includes(q)&&wait<=0){wait=.7;S.creaks++;say('pegCreak',min(1,.35+abs(q.speed)*9));crumbs(q);}if(q===b&&q.give!==g)along(q,q.give-g,!!on);}
  }
  // Turned with it, d radians lower, round the place where it goes in.
  const go=(b,d,q)=>{const P=at(q).map((v,i)=>v-b.at[i]),A=R.dot(P,b.y),B=R.dot(P,b.z);q.x+=(b.z[0]*A-b.y[0]*B)*d;q.y+=(b.z[1]*A-b.y[1]*B)*d;q.z+=(b.z[2]*A-b.y[2]*B)*d;};
  function along(b,d,stands){
    const K=level.space,x=p.x,y=p.y,z=p.z;for(const s of room.sticks?room.sticks.state.sticks:[])if(s.st==='in'){const w=whose(s.at,.3);if(w&&w.b===b){go(b,d,s.at);if(s.tail)go(b,d,s.tail);}}
    go(b,d,p);if(K.insideBody(p.x,p.y,p.z,1.8)&&!K.insideBody(x,y,z,1.8)){p.x=x;p.y=y;p.z=z;}for(const h of picks())if(h.bolt===b)go(b,d,h.at);if(room.climb.state.mantle)go(b,d,room.climb.state.mantle);
    if(stands){const f=K.floorAt(p.x,p.z,p.y,.2);if(abs(f-p.y)<.12)p.y=f;}
  }
  function crumbs(b){const f=room.fx;if(!f)return;const a=body.S.at,q=R.world(b,[0,-b.R*.9,.25]),o={x:q[0]-a.x,y:q[1]-a.y,z:q[2]-a.z},n={x:b.N[0],y:0,z:b.N[2]};f.chips(o,n,5,{speed:.7,life:1.4,size:.03});f.dust(o,n,3,{size:.12,life:1.3});}
  // ---------- the play ----------
  const demo=level.demo;level.demo=(scene,q,fight)=>{
    const base=demo(scene,q,fight);p=q;body=level.body;near=body.near;room=base;mine=body.part(all[0].part);close=all;near.S.more={part:mine,F};const look=typeof boltLook!=='undefined'&&level.world?boltLook(scene,level,all):null;
    // A pick in wood: pale chips of it, no glow and no sparks (pick-marks.js: steel on stone), a cut that stays.
    const fx=base.fx;if(fx){const {chips,dust,mark,scratch}=fx,wood=(q,e=.25)=>{const w=q&&whose(q,e);return !!w&&w.what==='wood';},tint=()=>Math.random()<.5?[.46,.40,.31]:[.30,.26,.20];
      fx.chips=(q,n,c,o)=>o&&o.tint||!wood(q)?chips(q,n,c,o):chips(q,n,c,{size:.03,...o,tint:tint()});fx.dust=(q,n,c,o)=>wood(q)?chips(q,n,c,{speed:.8,life:.9,size:.013,tint:tint()}):dust(q,n,c,o);
      fx.mark=(e,d)=>{const w=d&&d.at&&whose(d.at,.25);if(!w||w.what==='rock')return mark(e,d);if(look&&w.what==='wood'&&!w.b.loose&&(e==='bite'||e==='chip'))look.cut(at(d.at),[d.n.x,d.n.y||0,d.n.z],w.b,e);};fx.scratch=(i,a,b,n)=>{if(!wood(b))scratch(i,a,b,n);};}
    return Object.assign(Object.create(base),{bolts:level.bolts,body(dt){step(dt);return base.body(dt);},view(camera){base.view(camera);if(look)look.view(body,mine);}});
  };
  return level.bolts={all,list,S,holds,whose,step,F,look:null,get stands(){return !!p&&!!under();},get close(){return close;}};
}
giantBolts.bumps=boltRules.bumps;
// To try them: twelve at his foot as it is today (?level=journey&climb=foot&bolts=1).
giantBolts.TRY=[{u:285,v:-541.5,long:12,thick:1.5,tilt:-6,turn:-8,kind:'whole'},{u:292.5,v:-539,long:9,thick:1.4,tilt:8,turn:6,kind:'broken'},{u:288.5,v:-535.5,long:3.6,thick:1.6,tilt:5,turn:0,kind:'sunk'},{u:282,v:-532,long:11,thick:1.35,tilt:-7,turn:4,kind:'hanging'},{u:288.5,v:-529.5,long:10,thick:1.7,tilt:4,turn:-3,kind:'broken'},{u:292.5,v:-523.5,long:14,thick:1.6,tilt:-3,turn:3,kind:'whole'},
  {u:297.5,v:-503,long:3.2,thick:1.5,tilt:0,turn:8,kind:'sunk'},{u:299,v:-498.5,long:10,thick:1.4,tilt:9,turn:-5,kind:'whole'},{u:305,v:-490,long:12,thick:1.5,tilt:-7,turn:-4,kind:'hanging'},{u:310.5,v:-486,long:8,thick:1.8,tilt:5,turn:7,kind:'broken'},{u:308.5,v:-481.5,long:16,thick:1.6,tilt:-5,turn:-2,kind:'whole'},{u:314,v:-471.5,long:10,thick:1.4,tilt:9,turn:4,kind:'whole'}];
if(typeof module!=='undefined')module.exports={boltRules,giantBolts};
