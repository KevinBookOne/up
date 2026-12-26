'use strict';
// HIS MACHINES AT THE HIP: a chain, a rod and THE GREAT WHEEL, to climb while he walks (?level=wheel: wheel-room.js; seen: wheel-art.js; the rock round them: wheel-rock.js; heard: wheel-sound.js).
// wheelRules: when each of them moves in his step, and by how much, for any time t; wheelShape: all of them as numbers: metres to the nearest iron or wood, which part that is, whether a pick holds there. Pure (Node-tested: wheel-tests.js).
// Told in the frame of his pelvis there, turned as in carry.js: x out of his right side, y up, z to his rear (he walks to -z); y 0: the ledge where one begins. wheelRules.hang(): where that lies in the pelvis of the great giant.
// Seen from outside (from +x) his front is on the right. A place on the wheel: r (m from the axle), f: 0 on the left, a quarter turn: the top: it turns that way, as the one in docs/concepts/stone-giant/tech.js does.
const wheelRules=(()=>{
  const {min,max,abs,sin,cos,exp,floor,hypot,PI}=Math,D=PI/180,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},smooth=k=>{k=min(1,max(0,k));return k*k*k*(k*(k*6-15)+10);};
  // ---------- his step ----------
  // As in the giant's room (carry.js): UP, FORWARD, DOWN, a breath between them, then he stands on it, while his other leg goes. LIFT, AHEAD: how far (m): on his trunk it is less than on his foot.
  const C=carryRules,LIFT=8,AHEAD=10,STILL=1,STAND=7,MOVES=[['up',LIFT],['forward',AHEAD],['down',LIFT]].map(([name,m])=>({name,m,q:C.go(name,m)}));
  const AT={up:0};{let t=0;for(const m of MOVES){AT[m.name]=t;t+=m.q.end+(m.name==='down'?0:STILL);}AT.stand=t;AT.all=t+STAND;AT.lands=AT.down+MOVES[2].q.lands;}
  // TOOTH: the wheel goes on by one tooth as his leg swings ahead: from, how long (s); it goes a little too far (PAST) and drops back onto the claw that holds it: CLACK, for DROP s.
  // OUT, IN: the rod goes out with the same swing, and in as his other leg passes: from, how long (s). WARN: each of them trembles and groans so long before (s).
  const TOOTH={at:AT.forward+.10,T:1.95},DROP=.22,PAST=.55*D,OUT={at:AT.forward+.05,T:2.1},IN={at:AT.stand+3.1,T:2.5},WARN=1.2,CLACK=TOOTH.at+TOOTH.T;
  const when=t=>{const n=floor(t/AT.all);return {n,s:t-n*AT.all};};

  // ---------- where they are ----------
  // N teeth, STEP: one of them (rad). FIRST: a tooth stands there whenever the wheel rests (f). AXLE: its middle [x,y,z].
  const N=24,STEP=2*PI/N,FIRST=-20*D,AXLE=[5.1,42,0];
  // How far the wheel has turned (rad), and how far the rod is out (m, 0: in).
  function turn(t){const {n,s}=when(t),k=smooth((s-TOOTH.at)/TOOTH.T),d=(s-CLACK)/DROP;return (n+k)*STEP+PAST*k*(d<0?1:d<1?1-ease(0,1,d):0);}
  const REACH=7;
  function out(t){const {s}=when(t);return REACH*(s<IN.at?smooth((s-OUT.at)/OUT.T):1-smooth((s-IN.at)/IN.T));}
  // The chain: hung up at TOP, its end FREE m lower; it swings after each of his swings, slower and slower. -> [x, z] by which its end is off.
  const CHAIN={x:33.5,z:27.78,top:39.6,low:1.1,LINK:1.62,half:.56},FREE=CHAIN.top-CHAIN.low;
  const swing=t=>{let x=0,z=0;const {n,s}=when(t);for(let j=0;j<4;j++)for(const [at,a,b] of [[AT.forward+.1,.10,.40],[IN.at+.2,-.09,-.10],[AT.lands,.05,.03]]){const q=s+j*AT.all-at;if(q<=0)continue;const k=(1-exp(-q/.5))*exp(-q/5.5)*sin(q*2*PI/5.1);x+=a*k;z+=b*k;}return [x,z];};
  const hangs=y=>{const k=max(0,min(1.05,(CHAIN.top-y)/FREE));return k*k*(1.35-.35*k);};

  // What is about to move, or moves: {name: 'wheel', 'out', 'in', wait: s until it does (less than 0: so long already), T: for how long, near: 0..1 before it}, soonest first.
  function coming(t,ahead=WARN){
    const {s}=when(t),l=[];for(const [name,q] of [['wheel',TOOTH],['out',OUT],['in',IN]])for(const o of [0,AT.all]){const wait=q.at+o-s;if(wait<ahead&&wait>-q.T)l.push({name,wait,T:q.T,near:wait>0?max(0,1-wait/WARN):1});}return l.sort((a,b)=>a.wait-b.wait);
  }
  // S until the rod goes in again (it is out, or on its way out), or until it is out: {out: it can be walked, left: s}.
  function bridge(t){const {s}=when(t);return s>=OUT.at+OUT.T-.3&&s<IN.at?{out:true,left:IN.at-s}:{out:false,left:(s<OUT.at+OUT.T?0:AT.all)+OUT.at+OUT.T-.3-s};}

  // ---------- his real pelvis ----------
  // In metres of the great giant's pelvis (parts of src/giant: x to his LEFT, z ahead): AT_HIP: where the axle is: the middle of the ratchet in tech.js. -> 16 numbers (columns), this frame -> that one: a half turn, then there.
  const AT_HIP=[-1230-5,-150,0];
  const hang=(at=AT_HIP)=>[-1,0,0,0, 0,1,0,0, 0,0,-1,0, at[0]+AXLE[0],at[1]-AXLE[1],at[2]+AXLE[2],1];
  const smax=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25;};
  return {D,ease,smooth,smax,LIFT,AHEAD,STILL,STAND,MOVES,AT,TOOTH,OUT,IN,DROP,CLACK,WARN,PAST,when,N,STEP,FIRST,AXLE,turn,out,REACH,CHAIN,FREE,swing,hangs,coming,bridge,AT_HIP,hang};
})();

// ---------- their shape ----------
// wheelShape(): {set(t): they are as at t; F(x,y,z): metres to the nearest of them; part(x,y,z): which one that is: 'chain', 'rod', 'wheel', 'claw', 'still' (all that does not move); holds(x,y,z,n): whether a pick holds there;
// go(q, part, t0, t1): the place q {x,y,z} goes along with that part, way(n, ..): and a direction; PIECES: the still ones, for the picture}.
const wheelShape=(()=>{
  const R=wheelRules,{min,max,abs,sin,cos,hypot,atan2,sqrt,floor,round,PI}=Math,{D,AXLE,N,STEP}=R;
  // The wheel, X0..X1: from its back to its face; ROOT: where the teeth stand, TIP: how far they reach; IN: the rim's inner edge; BAND: the two rough bands of its face; the ring within; the hub; SPOKES of them, half as wide.
  const W={X0:3.2,X1:7,ROOT:21.6,TIP:25,IN:17.6,BAND:1.15,RING:[9.7,11.7],HUB:4.3,DOME:8.1,SPOKES:6,WIDE:1.35,WEB:6.62};
  // A tooth: seen flat: [along the way out, along the turn]: base, tip. (It leans a little the way it turns: whoever stands on it leans back against the rim.)
  // BROKEN: this one has lost its outer half long ago; MENDED: this one is of timber, tied with rope.
  const TOOTH=[[21.2,-1.5],[25,-.35],[25,1.95],[21.2,1.3]],BROKEN=9,MENDED=21;
  // The rod: ON: where it comes out of its sleeve [x,z], WAY: the way it goes; its top TOP, the deck of the sleeve DECK; head HEAD m long; with the rod all out it ends END m from there, cut off straight, FLUSH: so near to the wheel's face (x).
  const ON=[22.48,27.59],WAY=[-.947,-.3212],SIDE=[.3212,-.947],DECK=35.7,TOPS=35.5,HEAD=3.3,END=16.3,FLUSH=7.26;
  // The deck over the wheel, and the door.
  const ROOF=62.9,DOOR={x:-.25,z:32.79,y:ROOF,yaw:0,w:1.25,h:3.1,n:[.75,-.66]};
  const box=(x,y,z,hx,hy,hz,r)=>{const a=abs(x)-hx+r,b=abs(y)-hy+r,c=abs(z)-hz+r;return hypot(max(a,0),max(b,0),max(c,0))+min(0,max(a,b,c))-r;};
  const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;};
  // A straight-sided field (convex, corners P round it [a,b]), as far as (a,b) is out of it.
  const EDGES=TOOTH.map((p,i)=>{const q=TOOTH[(i+1)%4],a=q[0]-p[0],b=q[1]-p[1],l=hypot(a,b);return [p[0],p[1],b/l,-a/l,a/l,b/l,l];});
  function tooth(a,b){let d=-9,o=1e9,out=false;for(const e of EDGES){const u=a-e[0],v=b-e[1],s=u*e[2]+v*e[3];if(s>d)d=s;if(s>0){out=true;const k=max(0,min(e[6],u*e[4]+v*e[5]));o=min(o,hypot(u-e[4]*k,v-e[5]*k));}}return out?o:d;}

  // ---------- what stands still ----------
  // Boxes: at [x,y,z], half [a,b,c] along its own axes: `to` (level, [x,z]) is its first one, up y (tilt: its first axis goes up by so much, rad); mat: 'rust', 'dark', 'wood', 'iron'; hold: a pick holds on it (else: only at its edges, or nowhere: 'dark').
  const PIECES=[],put=(name,mat,at,half,o={})=>{const l=o.to?hypot(...o.to):1,to=o.to?[o.to[0]/l,o.to[1]/l]:[1,0],t=o.tilt||0,c=cos(t),s=sin(t),A=[to[0]*c,s,to[1]*c],B=[-to[0]*s,c,-to[1]*s],C=[-to[1],0,to[0]];const q={name,mat,at,half,r:o.r||.08,A,B,C,reach:hypot(...half),...o};PIECES.push(q);return q;};
  const along=(s,p,y)=>[ON[0]+WAY[0]*s+SIDE[0]*p,y,ON[1]+WAY[1]*s+SIDE[1]*p];
  // The sleeve: a long box of iron with ribs; planks on it; a sloping lip where the rod goes in under them.
  put('sleeve','dark',along(-6.7,0,33.9),[6.6,1.45,1.62],{to:WAY,r:.12});
  put('deck','wood',along(-6.85,0,DECK-.11),[6.75,.11,1.78],{to:WAY,r:.05});
  put('lip','iron',along(.16,0,DECK-.18),[.36,.07,1.3],{to:WAY,tilt:-.42,r:.05});
  for(let i=0;i<5;i++)put('rib','rust',along(-.45-3.1*i,0,33.95),[.42,1.68,1.86],{to:WAY,r:.1,rib:i});
  // A rail of old wood on the side of the rock: there his step throws whoever only stands.
  put('rail','wood',along(-6.3,-1.70,DECK+.62),[5.9,.44,.07],{to:WAY,r:.04});for(let i=0;i<5;i++)put('stake','wood',along(-.7-2.8*i,-1.72,DECK+.55),[.13,.70,.13],{to:WAY,r:.04});
  // What carries it: two brackets from the rock.
  for(const s of [-3.2,-10.2]){put('beam','rust',along(s,-2.9,32.0),[.42,.36,3.1],{to:WAY,r:.08});put('strut','rust',along(s,-3.0,30.2),[2.8,.30,.30],{to:[SIDE[0],SIDE[1]],tilt:.72,r:.08});}
  // The gallows the chain hangs from.
  put('post','wood',along(-10.5,-1.5,38.1),[.26,2.6,.26],{to:WAY,r:.06});put('arm','wood',along(-10.5,1.1,40.5),[3.0,.26,.26],{to:SIDE,r:.06});put('brace','wood',along(-10.5,-.55,39.35),[1.25,.17,.17],{to:SIDE,tilt:.80,r:.05});
  // The deck over the wheel: an iron arch behind it carries it; planks. It widens to the door.
  put('roof','wood',[.55,ROOF-.14,2.2],[2.2,.14,12.4],{r:.06,plank:'z'});put('roofside','rust',[2.55,ROOF-.62,2.2],[.24,.60,12.5],{r:.08});
  put('roofwood','wood',[.9,ROOF-.14,22.7],[2.55,.14,8.1],{r:.06,plank:'z'});put('roofedge','rust',[3.3,ROOF-.52,23.5],[.22,.50,7.3],{r:.08});
  for(const z of [-8,-1.5,5,11.5,18,25])put('corbel','rust',[.3,ROOF-1.75,z],[2.6,.34,.34],{to:[1,0],tilt:.30,r:.08});
  put('sill','stone',[DOOR.x+DOOR.n[0]*1.15,ROOF-.30,DOOR.z+DOOR.n[1]*1.15],[1.75,.30,1.75],{to:DOOR.n,r:.06});
  // A stone his people set up where one begins: it tells the way.
  put('stele','stone',[30.75,.72,26.9],[.15,1.12,.62],{to:[.60,.80],r:.05});
  // Its right end is shut: a low wall of planks, a lamp on it.
  put('rail','wood',[.55,ROOF+.62,-10.1],[2.2,.62,.14],{r:.05});
  // The two claws: the arm that drives the wheel (it comes up from his thigh), and the claw that holds it. (They move: wheelShape.claws; here only what they turn on.)
  put('block','rust',[5.1,51.2,-30.6],[1.7,1.5,2.7],{r:.15});put('blockarm','rust',[1.6,51.2,-31.4],[3.6,.9,1.5],{r:.12});

  // ---------- all of them ----------
  const CELL=5,FAR=4,cells=new Map();
  function make(){
    const S={t:-1e9,turn:0,cs:1,sn:0,out:0,sx:0,sz:0,claw:0};
    function set(t){if(t===S.t)return S;S.t=t;S.turn=R.turn(t);S.out=R.out(t);[S.sx,S.sz]=R.swing(t);S.claw=claw(t);return S;}
    // How far the holding claw is lifted (rad): the teeth push it up, at the end it falls.
    const LIFT=.36;function claw(t){const {s}=R.when(t),k=(s-R.TOOTH.at)/R.TOOTH.T;if(k<=0||k>=1)return k<=0||s>=R.CLACK+.09?0:LIFT*(1-((s-R.CLACK)/.09)**2);return LIFT*R.ease(.12,.86,R.smooth(k));}

    // The wheel. Folded: one tooth, one spoke. (z and y from the axle: r, f.)
    let r=0,f=0;
    function wheel(x,y,z){
      const a=z-AXLE[2],b=y-AXLE[1];r=hypot(a,b);if(r>28)return r-26;const X=x<5.1?W.X0-x:x-W.X1;if(X>3.2)return X-1.2;f=atan2(b,a);
      const g=f-S.turn-R.FIRST,k=g-STEP*round(g/STEP);
      // The rim, its teeth.
      let d=max(abs(r-(W.ROOT+W.IN)/2)-(W.ROOT-W.IN)/2,X);{const u=max(abs(r-(W.ROOT+W.IN)/2)-(W.ROOT-W.IN)/2+.1,0),v=max(X+.1,0);if(u>0||v>0)d=max(d,hypot(u,v)-.1);}
      if(r>19.5){const c=r*cos(k),s=r*sin(k),e=tooth(c,s),o=abs(k)<STEP*.22?9:k>0?tooth(r*cos(k-STEP),r*sin(k-STEP)):tooth(r*cos(k+STEP),r*sin(k+STEP)),nr=((round(g/STEP)%N)+N)%N,m=min(nr===BROKEN?max(e,(c-23.2-.42*s)*.9):e,(k>0?nr+1:nr+N-1)%N===BROKEN?max(o,c-23.0):o)+.12,v=X+.12;d=smin(d,(m>0||v>0?hypot(max(m,0),max(v,0)):max(m,v))-.12,.22);}
      if(r<18.4){
        // Spokes, the ring within, the hub.
        const T=2*PI/W.SPOKES,h=f-S.turn-R.FIRST-STEP/2,l=h-T*round(h/T),c=r*cos(l),s=abs(r*sin(l));
        const top=W.WEB+(W.X1-.05-W.WEB)*R.ease(W.WIDE-.80,W.WIDE-.50,s);let e=max(s-W.WIDE,c-18,3.6-x,(x-top)*.7);{const u=max(s-W.WIDE+.1,0),v=max(x-W.X1+.15,3.7-x,0);e=max(e,hypot(u,v)-.1);}d=min(d,e);
        const o=max(abs(r-(W.RING[0]+W.RING[1])/2)-(W.RING[1]-W.RING[0])/2,3.5-x,x-W.X1+.02);d=min(d,o);
        const k0=hypot(max(0,x-5)/(W.DOME-5),r/W.HUB);d=min(d,x>5?(k0-1)*2.6:max(r-W.HUB,2.4-x));
      }
      return d;
    }
    // The rod, its head, the post on it. (s: along it, from the sleeve; p: to its right; h: height)
    function rod(x,y,z){
      if(y>42||y<27||x>44)return 5;
      const a=x-ON[0],c=z-ON[1],s=a*WAY[0]+c*WAY[1]-S.out,p=a*SIDE[0]+c*SIDE[1],E=END-R.REACH;if(s<-15||s>E+4||abs(p)>6||abs(y-34)>7)return max(1.5,min(9,max(abs(p)-3,s-E-1,-14-s,abs(y-34.4)-3.5)));
      let d=box(s-(E-HEAD-5)/2+2,y-(TOPS-.80),p,(E-HEAD+9)/2,.75,1.12,.1);
      d=min(d,R.smax(box(s-(E-HEAD/2),y-(TOPS-1.32),p,HEAD/2,1.32,1.6,.14),FLUSH-WAY[0]*(R.REACH-S.out)-x,.12));
      const g=hypot(s-(E-HEAD+.55),p+1.12)-.30;d=min(d,max(g,abs(y-TOPS-.65)-.75),max(hypot(max(0,g+.0),max(0,abs(y-TOPS-1.32)-.10))-.12));
      return d;
    }
    function chain(x,y,z){
      const k=R.hangs(y),a=x-R.CHAIN.x-S.sx*k,c=z-R.CHAIN.z-S.sz*k,h=R.CHAIN.half,v=max(y-R.CHAIN.top-.3,R.CHAIN.low-.35-y);
      const u=hypot(a,c)-h;return v>0?hypot(max(0,u),v):u;
    }
    // The claw that holds: a heavy tongue over the teeth on the right side.
    const PIN=[5.1,50.5,-28.6];
    function claws(x,y,z){const a=-(z-PIN[2]),b=y-PIN[1],l=hypot(a,b);if(l>10||abs(x-5.1)>4)return max(1,l-8.4);const w=-2.383+S.claw,c=cos(w),s=sin(w),u=a*c+b*s,v=-a*s+b*c;return min(box(u-3.6,v,x-5.1,3.95,.55,1.15,.16),max(l-1.15,abs(x-5.1)-1.45));}
    // (By cells of CELL m: what may be nearer than FAR to a place in it.)
    function near(i,j,k){const l=[],x=(i+.5)*CELL,y=(j+.5)*CELL,z=(k+.5)*CELL;for(const g of PIECES){const a=x-g.at[0],b=y-g.at[1],c=z-g.at[2];if(box(a*g.A[0]+b*g.A[1]+c*g.A[2],a*g.B[0]+b*g.B[1]+c*g.B[2],a*g.C[0]+c*g.C[2],g.half[0],g.half[1],g.half[2],g.r)<FAR+CELL*.87)l.push(g);}return l;}
    function still(x,y,z,most=1e9){
      const i=floor(x/CELL),j=floor(y/CELL),k=floor(z/CELL),key=(i+64)*65536+(j+64)*256+k+64;let L=cells.get(key);if(!L)cells.set(key,L=near(i,j,k));
      let d=min(most,FAR);for(const g of L){const a=x-g.at[0],b=y-g.at[1],c=z-g.at[2];if(max(abs(a),abs(b),abs(c))-g.reach>d)continue;const e=box(a*g.A[0]+b*g.A[1]+c*g.A[2],a*g.B[0]+b*g.B[1]+c*g.B[2],a*g.C[0]+c*g.C[2],g.half[0],g.half[1],g.half[2],g.r);if(e<d){d=e;S.piece=g;}}return d;
    }
    function F(x,y,z){let d=min(wheel(x,y,z),rod(x,y,z),chain(x,y,z),claws(x,y,z));return still(x,y,z,d);}
    function part(x,y,z){const l=[['wheel',wheel(x,y,z)],['rod',rod(x,y,z)],['chain',chain(x,y,z)],['claw',claws(x,y,z)],['still',still(x,y,z)]];let b=l[0];for(const q of l)if(q[1]<b[1])b=q;S.near=b[1];return b[0];}
    // ---------- where a pick holds ----------
    // Rough, brown: edges, bands with rivets, teeth, rope and wood. Not on the smooth dark plates between them. nx: how much the place faces outwards.
    function holds(x,y,z,n){
      const w=part(x,y,z);if(w==='wheel'){wheel(x,y,z);if((n?abs(n.x):1)<.7)return r>W.HUB+.4||x<6;return face(r,f-S.turn-R.FIRST);}
      if(w==='rod'){const h=y-TOPS,a=x-ON[0],c=z-ON[1],s=a*WAY[0]+c*WAY[1]-S.out,E=END-R.REACH;return s>E-HEAD-.2||h>-.62||h<-1.25;}
      if(w==='still'){still(x,y,z);return S.piece.mat!=='dark';}
      return true;
    }
    // On the wheel's face, r from the axle, g: the bearing on the wheel itself (0: the middle of a tooth).
    function face(r,g){
      if(r>=W.ROOT-W.BAND||r>W.IN-.4&&r<=W.IN+W.BAND)return true;
      if(r>W.IN){const k=g/STEP-round(g/STEP);return abs(k)*STEP*r<.62;}                                          // the smooth plates of the rim, a strap over each joint
      if(r>=W.RING[0]-.1&&r<=W.RING[1]+.1)return true;
      const T=2*PI/W.SPOKES,h=g-STEP/2,l=h-T*round(h/T),s=abs(r*sin(l));if(s<=W.WIDE+.1&&r>W.HUB)return s>W.WIDE-.62||abs(r-14.6)<.55||r<4.9;   // a spoke: its two edges, a strap in its middle
      return r>3.5&&r<=W.HUB+.3;
    }
    // ---------- going along ----------
    // q {x,y,z} on that part goes from where it is at t0 to where it is at t1.
    function go(q,w,t0,t1){
      if(w==='wheel'){const a=R.turn(t1)-R.turn(t0);if(!a)return q;const c=cos(a),s=sin(a),y=q.y-AXLE[1],z=q.z-AXLE[2];q.z=AXLE[2]+z*c-y*s;q.y=AXLE[1]+z*s+y*c;}
      else if(w==='rod'){const a=R.out(t1)-R.out(t0);q.x+=WAY[0]*a;q.z+=WAY[1]*a;}
      else if(w==='chain'){const k=R.hangs(q.y),a=R.swing(t0),b=R.swing(t1);q.x+=(b[0]-a[0])*k;q.z+=(b[1]-a[1])*k;}
      return q;
    }
    // The way out of the wall there (n {x,y,z}) goes along.
    function way(n,w,t0,t1){if(w==='wheel'){const a=R.turn(t1)-R.turn(t0),c=cos(a),s=sin(a),y=n.y,z=n.z;n.z=z*c-y*s;n.y=z*s+y*c;}return n;}
    // How fast it goes there at t (m/s): [x,y,z].
    function fast(q,w,t,h=1/240){const p={x:q.x,y:q.y,z:q.z};go(p,w,t-h/2,t+h/2);return [(p.x-q.x)/h,(p.y-q.y)/h,(p.z-q.z)/h];}
    set(0);
    return {S,set,F,part,holds,face,wheel,rod,chain,claws,still,go,way,fast,PIN};
  }
  // The place on the wheel r, f as it is now, a over its face: [x,y,z]; and a place on the rod.
  const spot=(r,f,x=W.X1)=>[x,AXLE[1]+r*sin(f),AXLE[2]+r*cos(f)];
  return Object.assign(make,{W,TOOTH,BROKEN,MENDED,ON,WAY,SIDE,DECK,TOPS,HEAD,END,FLUSH,ROOF,DOOR,PIECES,along,box,smin,spot});
})();
