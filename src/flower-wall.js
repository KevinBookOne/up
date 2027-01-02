'use strict';
// THE MAN-EATING FLOWER OUT OF A STEEP WALL (FLOWERWALL). Its rules (flower.js) and its look (flower-art.js) know only a floor. So the wall is its floor: it is told in a frame of its own, turned about its root, whose "up" is the way out of the rock: so it reaches as far to every side, up and down too.
// Who is near is put into that frame before the rules are asked; where its head and its stem are is put back into the level's metres. To look at, its stem comes straight out and bends up (bend), and its weight hangs by the true down, not by the wall's.
// A flower q with q.wall grows so: {at: its root, n: the way out of the rock there, X, Y, Z: the axes of its frame (Y: n, Z: down along the wall), sky: the true up as its frame has it, bend, F(x, y, z): metres to the level's rock}. Without q.wall nothing here is asked, and nothing of it is another.
// turn: 0: it sleeps turned down the wall, 90 degrees: to its right as one looks at the wall.
// Pure (Node-tested: tests/flower-wall-tests.js). Used by flower.js, flower-art.js, rooms-on-him.js, edit/newer.js, edit/helps.js.
const flowerWall=(()=>{
  const {min,max,hypot,sin,cos,atan2,sqrt,PI}=Math,D=PI/180,R=flowerRules,clamp=R.clamp,ease=R.ease,V=(a=[0,0,0])=>new THREE.Vector3(...a);
  // BEND: so far up its stem bends (degrees). FLAT, ROOF: what looks up more than FLAT is a floor, what looks down more than ROOF a roof.
  const BEND=25,FLAT=.6,ROOF=-.5;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],slope=(F,[x,y,z],e)=>[F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)];
  // The way out of the rock at a place: over about a metre of it, so that a bump does not turn the whole flower.
  function normal(F,at){const n=[0,0,0];for(const e of [.3,.6,.9]){const g=slope(F,at,e);for(let i=0;i<3;i++)n[i]+=g[i]/e;}const l=hypot(...n);return l>1e-4?n.map(v=>v/l):[0,0,1];}
  function frame(at,n,bend=BEND){
    const h=hypot(n[0],n[2]),a=h>1e-3?[n[0]/h,n[2]/h]:[0,1],Z=[a[0]*n[1],-h,a[1]*n[1]],X=cross(n,Z);
    return {at,n,X,Y:n,Z,sky:[X[1],n[1],Z[1]],bend};
  }
  // A place, a way: from the level into its frame and back. (Its root is the same place in both.)
  const own=(W,v)=>[dot(W.X,v),dot(W.Y,v),dot(W.Z,v)],ours=(W,v)=>[0,1,2].map(i=>W.X[i]*v[0]+W.Y[i]*v[1]+W.Z[i]*v[2]),off=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],on=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const into=(q,a)=>on(own(q.wall,off(a,q.wall.at)),q.wall.at),back=(q,a)=>on(ours(q.wall,off(a,q.wall.at)),q.wall.at);
  // One of them: at, n: where on the wall, F: the level's rock; the rest as flowerRules.plant has it.
  function plant({at,n,F,bend,...o}){const q=R.plant({...o,x:at[0],y:at[1],z:at[2]});q.wall={...frame(at,n||normal(F,at),bend),F};return q;}
  // Who can be eaten, as it sees them (real: as they were told).
  const prey=(q,l)=>l.map(e=>({...e,at:into(q,e.at),eye:into(q,e.eye),real:e}));
  // So far its head is from there as soon as it has turned to it (m): what NEAR, REACH, SEE of the rules are measured by. (q may stand on a floor.)
  const far=(q,a)=>{const [x,y,z]=off(q.wall?into(q,a):a,[q.x,q.y,q.z]);return hypot(hypot(x,z)-R.OUT,y-R.UP);};
  // Who stands on a ledge, or jumps, right at its root: where to be pushed to along the wall (p: your feet), or null.
  function solid(q,p,body=.35){
    const {at,n,Y}=q.wall,r=R.FOOT+body;let d=Infinity;for(const h of [.3,.7,1.1,1.5])for(const t of [0,.4,.8])d=min(d,hypot(p.x-at[0]-Y[0]*t,p.y+h-at[1]-Y[1]*t,p.z-at[2]-Y[2]*t));if(d>=r)return null;
    const h=hypot(n[0],n[2])||1,a=[-n[2]/h,n[0]/h],s=(p.x-at[0])*a[0]+(p.z-at[2])*a[1]<0?-1:1;return {x:p.x+a[0]*s*(r-d),z:p.z+a[1]*s*(r-d)};
  }

  // ---------- may it grow there? ----------
  // '' yes; 'flat': that is a floor, 'roof': that is a roof; 'room': no room for its stem, or to turn its head; 'head': its head would sleep in the rock.
  function fits(F,o){
    const q=plant({look:'bloom',...o,F}),W=q.wall,n=W.n[1];if(n>FLAT)return 'flat';if(n<ROOF)return 'roof';
    const at=(x,y,z)=>F(...back(q,[q.x+x,q.y+y,q.z+z]));if(at(0,.7,0)<.2||at(0,1.2,0)<.32||at(0,R.UP,0)<.5)return 'room';
    let shut=0;for(let i=0;i<8;i++){const a=i*PI/4;if(at(sin(a)*.8,R.UP,cos(a)*.8)<.38)shut++;}if(shut>2)return 'room';
    q.wall={...W,F:()=>9};const {o:O,f}=flowerFrame(q).H,p=t=>F(O.x+f.x*t,O.y+f.y*t,O.z+f.z*t);return p(.35)<.3||p(1)<.1?'head':'';
  }

  // ---------- how it holds itself there (flower-art.js: flowerFrame asks) ----------
  // How far up the wall its stem has bent, h metres out of the rock (as it strikes: straight at you).
  const rise=(q,h)=>Math.tan(q.wall.bend*D)*clamp(h,0,2.2)**2/R.UP*(1-clamp(q.b));
  // How much it hangs withered, from its fifth bullet on till it stirs.
  const limp=q=>q.deep>0?ease(clamp((R.DEEP-q.deep)/1.3))*ease(clamp(q.deep/R.STIR)):0;
  // A point of it (as its frame has it) is moved out of the rock until it is `need` metres from it.
  function free(q,p,need){const W=q.wall,a=back(q,[p.x,p.y,p.z]),d=W.F(...a);if(!(d<need))return false;const g=slope(W.F,a,.12),l=hypot(...g);if(l<1e-5)return false;const v=own(W,g);p.x+=v[0]/l*(need-d);p.y+=v[1]/l*(need-d);p.z+=v[2]/l*(need-d);return true;}
  // Its head, before its stem is led to it (E: what it looks at): asleep it hangs straight down; awake its crown is up, whatever way it looks (up or down the wall: away from the rock); never in the rock.
  function head(q,H,E){
    const W=q.wall,S=V(W.sky),N=V([0,1,0]),{o,f}=H,a=clamp(q.a),w=limp(q),was0=E.clone().sub(o).normalize();
    o.z-=rise(q,o.y-q.y);f.addScaledVector(E.clone().sub(o).normalize().sub(was0),a*(1-clamp(q.b)));
    f.addScaledVector(N,.72*(1-a)).addScaledVector(S,-1.1*(1-a)-1.2*w).normalize();
    o.addScaledVector(S,-.9*w).addScaledVector(N,-.4*w);
    // (Turned about the way to what it looks at: a jug's mouth looks elsewhere than the jug itself.)
    const flat=(v,g)=>v.addScaledVector(g,-v.dot(g)),g=E.clone().sub(o).normalize(),u=H.u,was=flat(N.clone(),g),is=flat(S.clone().addScaledVector(N,.35+3*ease(clamp((-g.dot(S)-.35)/.45))),g),l=min(was.length(),is.length());
    if(l>.02){const t=atan2(g.dot(was.clone().cross(is)),was.dot(is))*a*ease(clamp(l/.3));u.applyAxisAngle(g,t);f.applyAxisAngle(g,t);}
    flat(u,f);if(u.lengthSq()<1e-6)flat(u.copy(Math.abs(f.y)<.9?N:S),f);u.normalize();H.s=u.clone().cross(f);if(q.st==='eat')return;
    const m=q.look==='jug'?.7:.35,k=clamp(q.o),c=V();for(let i=0;i<2;i++)for(const [t,need] of [[0,.24],[m,.46+.26*k],[1.1-.45*k,.16+.3*k]]){c.copy(o).addScaledVector(f,t);const x=c.x,y=c.y,z=c.z;if(free(q,c,need)){o.x+=c.x-x;o.y+=c.y-y;o.z+=c.z-z;}}
  }
  // The six points its stem goes by: straight out of the rock, then it bends; not through rock that stands out beside it.
  function stem(q,P){
    const S=V(q.wall.sky),N=V([0,1,0]),B=V([q.x,q.y,q.z]),w=limp(q),l=P[1].distanceTo(B);
    P[0].copy(B).addScaledVector(N,-.15);P[1].lerp(B.addScaledVector(N,l*.9),.55);
    for(const [i,k] of [[1,.05],[2,.4],[3,.8]]){P[i].z-=rise(q,P[i].y-q.y);P[i].addScaledVector(S,-.9*w*k).addScaledVector(N,-.4*w*k);}
    if(q.st!=='eat')for(const i of [1,2,3])free(q,P[i],.24);
  }
  // All of it into the level's metres.
  function put(q,H,line,across){
    const at=v=>v.fromArray(back(q,[v.x,v.y,v.z])),way=v=>v.fromArray(ours(q.wall,[v.x,v.y,v.z]));at(H.o);for(const v of [H.f,H.s,H.u,...across])way(v);for(const v of line)at(v);
  }

  // ---------- its foot ----------
  // How high the rock lies over (x, z) of its frame; where there is none the roots hang over the edge.
  const ground=q=>(x,z)=>{let y=q.y+1.7;for(let i=0;i<60&&y>q.y-.79;i++){const e=q.wall.F(...back(q,[x,y,z]));if(e<.012)break;y-=max(.015,e*.8);}return max(q.y-.79,min(q.y+.79,y));};
  // A foot that was made in its frame (flowerFoot: pos, more and, with the new look, nor and dry): its leaves sink by their weight, not into the rock; all of it into the level's metres.
  function foot(q,p){
    const P=p.pos,M=p.more,N=p.nor,S=V(q.wall.sky),v=V();
    for(let i=0;i<P.length;i+=3){v.set(P[i],P[i+1],P[i+2]);const s=min(1,(M[i+1]||0)/.03);if(s>0){v.addScaledVector(S,-.42*s*s);free(q,v,.05);}[P[i],P[i+1],P[i+2]]=back(q,[v.x,v.y,v.z]);}
    if(N)for(let i=0;i<N.length;i+=4)[N[i],N[i+1],N[i+2]]=ours(q.wall,[N[i],N[i+1],N[i+2]]);
    if(p.dry)foot(q,p.dry);return p;
  }
  // Where a point of its frame, h out of the rock, is seen (for its ghost in the level editor).
  const seen=(q,x,h,z)=>back(q,[q.x+x,q.y+h,q.z+z-rise(q,h)]);
  return {seen,BEND,FLAT,ROOF,normal,frame,plant,into,back,prey,far,solid,fits,limp,head,stem,put,ground,foot};
})();
flowerFoot=(made=>function flowerFoot(q,ground){return q.wall?flowerWall.foot(q,made(q,flowerWall.ground(q))):made(q,ground);})(flowerFoot);
if(typeof module!=='undefined')module.exports={flowerWall};
