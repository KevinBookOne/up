'use strict';
// HIS HAND (?level=veteran&climb=hand): how he stops, raises the hand one climbs on beside his head, turns his face to it, opens his eye and looks. Only numbers (runs in Node); how it is lit: veteran-hand-light.js.
// All of it is one curve over the time since he stands: handRules.at(T), T in seconds: so it can be played, tested and filmed at any moment. handPose.S.T: that time now (null: he walks as ever).
// From then on every pose of his (giantWalk.pose: his rock, his shadow, the rock one climbs on, the way he is kept clear of) has it in it; at T=null not a number of his walk is other than before.
// THE TURN (the owner's drawing: docs/concepts/giant-veteran/hand-drawing.png): the back of the hand, a wall while it hangs, looks forward, then up: a wide floor; then the fingers rise and it is a wall again that looks into his face. What was below is above now.
//   bend: 0 the hand hangs (its back a wall), 90 its back lies level, FACES.bend: the fingers are up. round: which way (0 ahead of him, + to his left) the back looks as it hangs, the fingers as it lies level, the palm in the end.
const handRules=(()=>{
  const {exp,cos,sin,PI,pow}=Math,k01=x=>x<=0?0:x>=1?1:x,smooth=x=>{x=k01(x);return x*x*x*(10-15*x+6*x*x);},mix=(a,b,k)=>a+(b-a)*k;
  // STILL: s of silence before he raises it; LIFT: s until it is up. FLOOR: between these parts of the lift it lies level. FACES: where it ends (degrees); LEANS: the hand in its own plane, the way the arm goes.
  // TURNS: from which part of the lift on his head comes round, and how long that takes (s); OPENS, SHARP: s after the head began, and how long: the lids, then his light.
  const STILL=3,LIFT=24,FLOOR=[.47,.56],FACES={bend:170,round:8},LEANS=17,TURNS=[.66,6],OPENS=[4.6,1.6],SHARP=[6,2.6];
  const LOOKS=STILL+LIFT*TURNS[0],SEES=LOOKS+SHARP[0]+SHARP[1];
  // A heavy thing: it gives way late, goes evenly, takes long to come to rest.
  const heavy=(x,p=.9)=>smooth(pow(k01(x),p));
  function at(T){
    const x=(T-STILL)/LIFT,after=T-STILL-LIFT,rest=after>-1?exp(-(after+1)/1.9)*sin((after+1)*1.7)*k01((after+1)/.8):0;
    return {T,x:k01(x),
      swing:exp(-T*.6)*(cos(T*PI/4)+.764*sin(T*PI/4)),   // what is left of the swinging of his arms
      go:heavy(x/.97),                     // how far the wrist is on its way
      bend:90*heavy(x/FLOOR[0],1.05)+(FACES.bend-90)*heavy((x-FLOOR[1])/(1-FLOOR[1]))+1.5*rest,
      round:smooth(x/.9),lean:smooth((x-.5)/.5),
      weight:smooth((x-.02)/.4)-.4*smooth((x-.6)/.4),   // he leans against its weight
      head:smooth((T-LOOKS)/TURNS[1]),feels:smooth((T-1)/1.7)*(1-smooth((T-LOOKS)/2.5)),   // feels: in the silence he holds his head as if he had heard something
      lid:smooth((T-LOOKS-OPENS[0])/OPENS[1]),sharp:smooth((T-LOOKS-SHARP[0])/SHARP[1]),
      breath:smooth((T-STILL-LIFT*.8)/4)};
  }
  return {STILL,LIFT,FLOOR,FACES,LEANS,TURNS,OPENS,SHARP,LOOKS,SEES,k01,smooth,mix,at};
})();

const handPose=(()=>{
  const {sin,cos,sqrt,hypot,max,min,PI,atan2,asin}=Math,D=PI/180,W=giantWalk,Z=W.SIZE,spin=W.spin,R=handRules,plain=W.pose;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],inv=q=>[-q[0],-q[1],-q[2],q[3]];
  const rx=a=>[sin(a/2),0,0,cos(a/2)],ry=a=>[0,sin(a/2),0,cos(a/2)],rz=a=>[0,0,sin(a/2),cos(a/2)],norm=q=>{const l=hypot(...q);return q.map(v=>v/l);},dot4=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];
  // Between two turns (near: they are close, k may be a little under 0); the shortest turn that brings one direction to another; the turn whose axes are these.
  const near=(a,b,k)=>norm(dot4(a,b)<0?a.map((v,i)=>v*(1-k)-b[i]*k):a.map((v,i)=>v*(1-k)+b[i]*k)),slerp=(a,b,k)=>{let c=dot4(a,b);if(c<0){b=b.map(v=>-v);c=-c;}if(c>.9995)return near(a,b,k);const w=Math.acos(c),s=sin(w);return a.map((v,i)=>(v*sin((1-k)*w)+b[i]*sin(k*w))/s);},bring=(a,b)=>norm([...cross(a,b),1+dot(a,b)]);
  const axes=(x,y,z)=>{const t=x[0]+y[1]+z[2];if(t>0){const s=2*sqrt(t+1);return [(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4];}if(x[0]>y[1]&&x[0]>z[2]){const s=2*sqrt(1+x[0]-y[1]-z[2]);return [s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s];}if(y[1]>z[2]){const s=2*sqrt(1+y[1]-x[0]-z[2]);return [(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s];}const s=2*sqrt(1+z[2]-x[0]-y[1]);return [(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s];};
  // m: -1: his right hand (on the left one sit his machines and their lamps). EYE: his great eye, from the joint of his head, and which way it looks out of it (head.js, D). BACK: the middle of the back of the hand, from the wrist.
  // WAY: where the wrist goes, seen from his shoulder: [part of the way, x, y, z]; POLE: which way the elbow stands out meanwhile. REACH: so far his shoulder comes along (else his arm would go through his chest). HINGE: which way it bends, seen in the upper arm (degrees from ahead); SHARE: how much of the hand's turning is the forearm's.
  const m=-1,L='R',EYE=[-8.2,48.6,43.1],AHEAD=unit([-.093,.129,.987]),BACK=[14*m,-30,1],WAY=[[.5,-4,-172,200],[1,159,34,164]],REACH=[12,8,24],HINGE=18,SHARE=.58,POLE=[[0,-.35,0,-1],[.5,-.62,-.66,-.42],[1,-.48,-.66,.58]];
  // S: T: s since he stands, or null: he walks. look: what he looks at, from the wrist (his units); roll: how far he tilts his head (degrees). clock: s, for his breath and the trembling.
  const S={T:null,clock:0,look:null,roll:0};
  // The arm as it hangs when he stands still (giantWalk.pose, without the swinging).
  const hangs=(s,twist)=>{const a=mul(ry(twist*.5),mul(rz(16.5*D*s),rx(1.5*D))),f=mul(a,mul(rz(-6*D*s),rx(-9*D)));return [a,f,mul(f,mul(mul(rz(-4*D*s),rx(-3*D)),giantHand.turn(s)))];};
  const DOWN=[0,-1,0],curve=(p,k)=>{   // a smooth line through the points of a list [k, ..]
    let i=1;while(i<p.length-1&&k>p[i][0])i++;const a=p[i-1],b=p[i],h=b[0]-a[0],t=(k-a[0])/h,slope=(j,c)=>{const l=p[max(0,j-1)],n=p[min(p.length-1,j+1)];return (n[c]-l[c])/(n[0]-l[0]);},t2=t*t,t3=t2*t;return a.slice(1).map((v,c)=>v*(2*t3-3*t2+1)+h*slope(i-1,c+1)*(t3-2*t2+t)+b[c+1]*(3*t2-2*t3)+h*slope(i,c+1)*(t3-t2));};
  // The hand by its bend, by the way it goes and how it leans in its own plane (degrees).
  function turned(bend,round,lean){
    const b=bend*D,a=round*D,n=[sin(a)*cos(b),sin(b),cos(a)*cos(b)],f0=[sin(a)*sin(b),-cos(b),cos(a)*sin(b)],s=cross(n,f0),f=f0.map((v,i)=>v*cos(lean*D)+s[i]*sin(lean*D)),x=n.map(v=>v*m),y=f.map(v=>-v);return axes(x,y,cross(x,y));
  }
  function pose(t,way,trunk){
    const q=plain(t,way,trunk);if(S.T===null)return q;
    const A=q.at,r=R.at(S.T),c=S.clock,put=(n,p,o)=>{A[n]=[...p,...o];},P=n=>A[n].slice(0,3),Q=n=>A[n].slice(3);
    // He breathes, slow, and leans a little back and to the other side against the weight of his arm.
    const lift=.9*r.breath*sin(c*2*PI/7.4),dq=mul(rz(1.8*D*r.weight*m),rx((-1.6*r.weight+3*r.head)*D)),chest=P('chest'),about=n=>{const p=add(chest,spin(dq,add(P(n),chest,-1)));p[1]+=lift*(n==='head'?1.15:1);put(n,p,mul(dq,Q(n)));};
    if(trunk){about('chest');return q;}
    const twist=2*asin(max(-1,min(1,Q('chest')[1])));for(const n of ['chest','head'])about(n);
    // Swinging, both arms come to rest.
    const arm={};for(const [l,s] of [['L',1],['R',-1]]){const h=hangs(s,twist);arm[l]={rest:h,now:h.map((v,i)=>near(v,Q(['arm','fore','hand'][i]+l),r.swing))};}
    const shoulder=s=>add(P('chest'),spin(Q('chest'),[Z.shoulder[0]*s,Z.shoulder[1],Z.shoulder[2]]));
    {const a=arm.L.now,p=shoulder(1),e=add(p,spin(a[0],DOWN),Z.arm),w=add(e,spin(a[1],DOWN),Z.fore);put('armL',p,a[0]);put('foreL',e,a[1]);put('handL',w,a[2]);}
    // ---------- the hand that carries one ----------
    const p=add(shoulder(m),spin(Q('chest'),REACH),R.smooth((r.go-.15)/.75)),[a0,f0,h0]=arm[L].rest,left=i=>mul(inv(arm[L].rest[i]),arm[L].now[i]),down=spin(a0,DOWN),low=spin(f0,DOWN),w0=add(down.map(v=>v*Z.arm),low,Z.fore);
    const wrist=curve([[0,...w0],...WAY],r.go),l=min(hypot(...wrist),(Z.arm+Z.fore)*.9995),d=unit(wrist),mid=(Z.arm**2-Z.fore**2+l*l)/(2*l),h=sqrt(max(0,Z.arm**2-mid*mid));
    // (At first the elbow stands as it hangs, then the pole tells.)
    const own=add(down,d,-dot(down,d)),pole=mix(unit(own),unit(curve(POLE,r.go)),R.smooth(r.go/.35)),side=unit(add(pole,d,-dot(pole,d))),elbow=add(d.map(v=>v*mid),side,h);
    const turn=(q0,from,to)=>mul(bring(from,to),q0),qa=mul(turn(a0,down,unit(elbow)),left(0)),qf=mul(turn(f0,low,unit(add(d.map(v=>v*l),elbow,-1))),left(1));
    put('arm'+L,p,qa);const E=add(p,spin(qa,DOWN),Z.arm),X=add(E,spin(qf,DOWN),Z.fore);put('fore'+L,E,qf);
    // The hand: first as it hangs, by and by as the turn tells. It trembles a little: it is long since he held anything so carefully.
    const back0=spin(h0,[m,0,0]),round0=atan2(back0[0],back0[2])/D,shake=r.breath*(.10+.05*sin(c*.7)),odd=mul(inv(turned(0,round0,0)),h0);
    const qh=mul(mul(turned(r.bend+shake*sin(c*4.3+1),round0+(R.FACES.round-round0)*r.round+shake*.6*sin(c*2.9+2),R.LEANS*r.lean+shake*sin(c*3.7)),near(odd,[0,0,0,1],R.smooth(r.x/.5))),left(2));
    // No joint turns alone. So far his upper arm and forearm only point the right way, and all the turning of the hand would be in the wrist (170 degrees: a broken arm). As in an arm of flesh the upper arm rolls in the shoulder until the elbow bends the way an elbow bends (HINGE: seen in it), and what is left is shared: the forearm rolls with it, the wrist does the rest.
    {const g=R.smooth(r.x/.45),b=spin(inv(qa),spin(qf,DOWN)),ro=(q,w)=>mul(q,ry(w)),tw=q=>2*atan2(q[1],q[3]),turnOf=v=>v-2*PI*Math.round(v/(2*PI)),A1=ro(qa,turnOf(atan2(b[0],b[2])-HINGE*D)*g*R.smooth((Math.acos(max(-1,min(1,-b[1])))/D-12)/30));
      const e=turnOf(tw(mul(inv(A1),qf))-tw(mul(inv(a0),f0))),F1=ro(qf,-e*g),w=turnOf(tw(mul(inv(F1),qh))-tw(mul(inv(f0),h0)));put('arm'+L,p,A1);put('fore'+L,E,ro(F1,w*SHARE*g));}
    put('hand'+L,add(X,[shake*.10*sin(c*3.1),shake*.10*sin(c*4.7+2),0]),qh);
    // Fingers: loose at first; as the hand goes level they stretch, one after the other, so that nothing falls.
    for(const [l,s] of [['L',1],['R',-1]]){const hp=P('hand'+l),hq=Q('hand'+l);giantHand.PARTS.forEach((n,i)=>{const o=n+l,was=giantHand.flex(n,s,2*PI*t/W.STRIDE),open=l===L?R.smooth((r.x-.22-.04*i)/.4)*(i<4?7-i:-3)*D+r.breath*.5*D*sin(c*1.1+i*1.3):0;put(o,add(hp,spin(hq,giantHand.root(n,s))),mul(hq,mul(was,rz(-open*s))));});}
    // ---------- his head ----------
    // From where it was, by way of the silence, to the hand: until his eye points at what he looks at.
    {const q0=Q('head'),N=P('head'),goal=add(P('hand'+L),spin(Q('hand'+L),S.look||BACK));let y=atan2(goal[0]-N[0],goal[2]-N[2]),x=0;
      for(let i=0;i<14;i++){const o=mul(ry(y),mul(rx(x),rz(S.roll*D))),g=unit(add(goal,add(N,spin(o,EYE)),-1)),f=spin(o,AHEAD);y+=.6*(atan2(g[0],g[2])-atan2(f[0],f[2]));x-=.6*(asin(g[1])-asin(f[1]));}
      const want=mul(ry(y),mul(rx(x),rz(S.roll*D))),felt=mul(ry(-9*D*r.feels),mul(q0,rx(4*D*r.feels)));put('head',N,slerp(felt,want,r.head));}
    return q;
  }
  // The raised hand's own axes (veteran-hand-rock.js: raisedR): a part more, at the same place, turned: always told, whatever he does.
  const back=typeof handRock==='undefined'?null:inv(norm(handRock.TURN)),withUp=(t,way,trunk)=>{const q=pose(t,way,trunk);if(back&&!trunk){const h=q.at['hand'+L];q.at.raisedR=[h[0],h[1],h[2],...mul(h.slice(3),back)];}return q;};
  W.pose=withUp;   // every pose of his from now on: giantSized asks for it by this name
  // Where his great eye is and where it points, in his own units, as he stands in the pose q.
  const eye=q=>{const h=q.at.head;return {at:add(h.slice(0,3),spin(h.slice(3),EYE)),to:spin(h.slice(3),AHEAD)};};
  return {S,L,m,EYE,AHEAD,BACK,WAY,POLE,pose:withUp,plain,eye,turned,tools:{add,dot,unit,mix,cross,mul,inv,rx,ry,rz,slerp,near,spin}};
})();
if(typeof module!=='undefined')module.exports={handRules,handPose};
