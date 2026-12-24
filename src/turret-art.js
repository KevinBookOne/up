'use strict';
// How the turret (turret.js) moves and looks: a big drum of rounds with the eye in its middle, a belt over into the long gun beside
// it, three legs (the look and the moves the owner chose: docs/concepts/turret, D).
// turretMoves: how far each part is at a moment (pure, Node-tested); turretArt: the model: one draw however many parts; turretHand: the glove.
// Frame: y up from the ground, the gun along -z. Metres, seconds, radians.
const turretMoves=(()=>{
  const R=turretRules,{sin,min,max,abs,exp,PI}=Math,clamp=x=>min(1,max(0,x)),mix=(a,b,k)=>a+(b-a)*k,over=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);},slam=(t,a,b,k)=>R.slam((t-a)/(b-a),k);
  // When it is heard and dust flies: s after it has landed (open); after it is empty; after E.
  const AT={second:.13,feet:.24,body:.43,gun:.57,tube:.69,eye:.75,sag:.28,thud:1.5,shut:.17,fly:.28};
  // legs: 0 folded .. 1 on their feet; lift: the body, 0 on the ground .. 1; gun: 0 hangs .. 1 level; tube: 0 in .. 1 out; lid: 1 shut; eye: how bright, red: 1 empty;
  // sag: the gun sinks; hop: m off the ground; rock: it leans back from where it aims; shake: to a side; fire: 0..1 the tube is back; kick: the gun goes up; flash; drum: chambers
  // turned; smoke; yaw, pitch: the head, from where its feet look.
  const FOLDED={legs:[0,0,0],lift:0,gun:0,tube:0,lid:1,eye:0,red:0,sag:0,hop:0,rock:0,shake:0,fire:0,kick:0,flash:0,drum:0,smoke:0,yaw:0,pitch:0};
  const OUT={...FOLDED,legs:[1,1,1],lift:1,gun:1,tube:1,lid:.1,eye:1};
  const ring=(t,a,w,k)=>t>a?sin((t-a)*w)*exp(-(t-a)*k):0;
  // It has landed: a second small bounce; the feet snap out one after the other and dig in, they throw the body up, the gun swings up, its tube shoots out, the eye flickers on.
  function open(t){
    return {...FOLDED,hop:t<AT.second?.045*sin(t/AT.second*PI):0,shake:.05*ring(t,0,40,20)+.022*ring(t,AT.feet,62,16)+.03*ring(t,AT.tube,58,16),
      legs:[0,.03,.06].map(d=>slam(t,.09+d,.27+d,0)),lift:slam(t,.25,.54,.15),gun:slam(t,.35,.71,.1),tube:slam(t,.59,.75,.12),rock:-.05*ring(t,AT.tube,30,14),
      lid:1-.9*over(t,AT.eye-.03,R.OPEN),eye:t<AT.eye?0:t<AT.eye+.03?1.4:t<AT.eye+.05?.15:1+.4*(1-over(t,AT.eye+.05,R.OPEN))};
  }
  // A shot t s ago: the tube flies back and comes home, the body leans back on its feet and falls forward, then the drum goes on by one chamber.
  const shot=t=>({fire:t<.025?t/.025:1-over(t,.05,.26),flash:t<.06?1-t/.06*.5:0,rock:t<.5?.15*sin(min(t*22,2*PI))*exp(-t*7):0,kick:t<.025?t/.025:exp(-(t-.025)*13),shake:t<.5?.012*sin(t*70)*exp(-t*12):0});
  const drum=(n,t)=>n?n-1+slam(t,.07,.25,.14):0;
  // Empty: the gun sinks and swings, the eye is red and goes out; its head comes round, the gun hangs, the body drops, the legs snap in.
  function empty(t){
    const d=t-AT.thud;
    return {...OUT,sag:slam(t,.04,.42,.3)*(1-over(t,1.04,1.24)),red:1,eye:t<1?(t*5.5%1<.55?1:.12):0,lid:mix(.1,1,over(t,.9,1.05)),tube:1-slam(t,.98,1.14,0),gun:1-slam(t,1.04,1.32,0),lift:1-Math.pow(clamp((t-1.18)/(AT.thud-1.18)),2),
      legs:[0,.03,.06].map(q=>1-slam(t,1.52+q,1.72+q,0)),hop:d>0&&d<.12?.03*sin(d/.12*PI):0,shake:.045*ring(t,AT.thud,58,15),smoke:t<.35?t/.35:1-over(t,.8,3)};
  }
  // E: all of it back in at once, from how it stood; then into your bag (along: 0..1).
  function fold(t,a){
    const k={lid:over(t,0,.05),eye:over(t,0,.06),tube:slam(t,0,.12,0),gun:slam(t,.01,.2,0),lift:slam(t,.03,.255,0),yaw:over(t,0,.15)},q={...FOLDED};
    for(const c of ['lid','eye','tube','gun','lift'])q[c]=mix(a[c],FOLDED[c],k[c]);
    for(const c of ['yaw','pitch','sag','rock','shake','fire','kick','hop'])q[c]=a[c]*(1-k.yaw);
    q.red=a.red;q.legs=a.legs.map((l,i)=>l*(1-slam(t,.12+.015*i,.27+.015*i,0)));q.hop+=t>AT.shut&&t<AT.shut+.09?.02*sin((t-AT.shut)/.09*PI):0;q.drum=a.drum;return q;
  }
  const along=t=>{const x=clamp((t-AT.fly)/(R.FOLD-AT.fly));return x*x*(1.6-.6*x);};
  // From your hand to its place: 0..1, how high over the straight line (m), how far it tips forward (rad). Before that it is drawn back a little.
  const WIND=.1,fly=t=>{const u=clamp((t-WIND)/(R.TOSS-WIND));return {u,up:.19*4*u*(1-u),tip:.6*sin(u*PI)*(1-u*.7)};};
  // How it stands now (S: turretUnit's state).
  function pose(S){
    const m=S.mode;if(m==='fold')return fold(S.t,S.from);
    const A=S.aim,yaw=R.wrap(A.yaw-S.yaw),n=drum(S.n,S.shot);
    if(m==='open')return {...open(S.t),drum:n};
    if(m==='empty'){const q=empty(S.t),k=over(S.t,.98,1.25);return {...q,yaw:yaw*(1-k),pitch:A.pitch*(1-over(S.t,.05,.5)),drum:n};}
    if(m!=='stands')return {...FOLDED,legs:[0,0,0],drum:n};
    const b=S.t%3.1-2.8;
    return {...OUT,...shot(S.shot),lid:b>0&&b<.13?mix(.1,1,sin(b/.13*PI)):.1,yaw,pitch:A.pitch,drum:n};
  }
  return {AT,WIND,FOLDED,OUT,open,shot,empty,fold,along,fly,drum,pose};
})();

const turretArt=(()=>{
  const {sin,cos,min,max,abs,hypot,atan2,acos,PI}=Math,V=THREE.Vector3,clamp=x=>min(1,max(0,x)),mix=(a,b,k)=>a+(b-a)*k;
  // The drill's tones (drill-art.js), and brass.
  const C={BLACK:[.03,.032,.037],DARK:[.105,.115,.135],STEEL:[.2,.215,.245],PALE:[.44,.47,.51],BARE:[.66,.7,.74],ORANGE:[.72,.29,.075],RUST:[.29,.14,.065],SAND:[.86,.75,.42],BRASS:[.78,.56,.2]};
  // What glows, by number: the eye, the ring round it, the muzzle, three lights at its back: the shots that are left.
  const EYE=1,LAMP=2,HOT=3,LEFT=[4,5,6],PAINT={paint:1,gloss:.18};
  // The legs: hip, thigh and shin (m); ANKLE: over the ground; DROP: the body, from up to down; HANG: the gun, folded (rad); FOLD: each leg, folded: thigh, shin, foot (rad, up).
  const HIP=[.09,.335],THIGH=.215,SHIN=.272,ANKLE=.05,DROP=.258,HANG=-1.36,TUBE=.3,FOLD=[[1.47,-2.05,-3.02],[1.47,-2.05,-3.02],[1.42,-2.4,-3.1]],SAG=.46;

  // ---------- the kit ----------
  function kit(){
    const nodes=[],buf={position:[],normal:[],tint:[],how:[],uv:[],bone:[]},m4=new THREE.Matrix4(),b=new V(),c=new V();
    const node=(parent,x=0,y=0,z=0)=>{const g=new THREE.Object3D();g.position.set(x,y,z);g.rotation.order='YXZ';if(parent)parent.add(g);g.bone=nodes.length;nodes.push(g);return g;};
    // A triangle, flat.
    function tri(to,A,B,D,col,{paint=0,gloss=.35,glow=0}={}){
      const f=b.copy(B).sub(A).cross(c.copy(D).sub(A));if(f.lengthSq()<1e-13)return;f.normalize();const X=abs(f.x),Y=abs(f.y),Z=abs(f.z);
      for(const w of [A,B,D]){buf.position.push(w.x,w.y,w.z);buf.normal.push(f.x,f.y,f.z);buf.tint.push(...col);buf.how.push(paint,gloss,glow);buf.uv.push(...X>Y&&X>Z?[w.z+w.x*.3,w.y]:Y>Z?[w.x,w.z+3]:[w.x+7,w.y]);buf.bone.push(to.bone);}
    }
    // Any geometry; at: [x,y,z], rot: [x,y,z].
    function put(to,g,col,o={}){
      if(o.rot)g.applyMatrix4(m4.makeRotationFromEuler(new THREE.Euler(...o.rot,'YXZ')));if(o.at)g.translate(...o.at);
      const p=g.attributes.position,I=g.index?g.index.array:Array.from({length:p.count},(_,i)=>i),P=i=>new V().fromBufferAttribute(p,i);
      for(let i=0;i<I.length;i+=3)tri(to,P(I[i]),P(I[i+1]),P(I[i+2]),col,o);g.dispose();
    }
    const quad=(to,A,B,D,E,col,o)=>{tri(to,A,B,D,col,o);tri(to,A,D,E,col,o);},box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
    // A round bar, r0 at its lower end (axis y), rear (z: r1 is ahead, at -z) or left (x).
    const bar=(r0,r1,l,k=10,axis='y',open=false)=>{const g=new THREE.CylinderGeometry(r1,r0,l,k,1,open);if(axis==='z')g.rotateX(-PI/2);if(axis==='x')g.rotateZ(-PI/2);return g;};
    // Turned on the lathe: [[radius, height], ...] round y; axis z: the height goes ahead (-z).
    const lathe=(l,k=12,axis='y')=>{const g=new THREE.LatheGeometry(l.map(q=>new THREE.Vector2(...q)),k);if(axis==='z')g.rotateX(-PI/2);return g;};
    // (Its foot is left open; deep: its inside is seen too.)
    const ring=(r0,r1,h0,h1,k=12,axis='y',deep=false)=>lathe([[r1,h0],[r1,h1],[r0,h1],...deep?[[r0,h0]]:[]],k,axis);
    // A disc that looks ahead (-z), or back.
    const disc=(r,k,back=false)=>{const g=new THREE.CircleGeometry(r,k);if(!back)g.rotateY(PI);return g;};
    // A thick plate, its rim worn bare: poly: [[x,y],...] counter-clockwise, seen from +z; t thick, e: the rim's width.
    function slab(to,poly,t,e,col,o={}){
      const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot||[0,0,0],'YXZ')).setPosition(...o.at||[0,0,0]),n=poly.length,W=(q,z)=>new V(q[0],q[1],z).applyMatrix4(M);
      const inner=poly.map((q,i)=>{const p=poly[(i+n-1)%n],r=poly[(i+1)%n],u=[q[0]-p[0],q[1]-p[1]],v=[r[0]-q[0],r[1]-q[1]],lu=hypot(...u),lv=hypot(...v),N1=[-u[1]/lu,u[0]/lu],N2=[-v[1]/lv,v[0]/lv],k=1+N1[0]*N2[0]+N1[1]*N2[1];return [q[0]+(N1[0]+N2[0])/k*e,q[1]+(N1[1]+N2[1])/k*e];});
      for(let i=0;i<n;i++){const j=(i+1)%n;quad(to,W(poly[i],0),W(poly[j],0),W(poly[j],t-e*.6),W(poly[i],t-e*.6),o.side||C.DARK,{gloss:.4});quad(to,W(poly[i],t-e*.6),W(poly[j],t-e*.6),W(inner[j],t),W(inner[i],t),o.rim||C.BARE,{gloss:.7});if(i>1){tri(to,W(inner[0],t),W(inner[i-1],t),W(inner[i],t),col,o.style||PAINT);if(o.back)tri(to,W(poly[0],0),W(poly[i],0),W(poly[i-1],0),o.back,{gloss:.3});}}
    }
    // A bent plate: f(u,v,out) a place on it, out: metres off the surface; nu pieces; t thick; its rim worn bare (eu, ev: the rim's share).
    function plate(to,f,nu,t,eu,ev,col){
      const us=[0,eu],vs=[0,ev,1-ev,1];for(let i=1;i<nu;i++)us.push(eu+(1-2*eu)*i/nu);us.push(1-eu,1);
      const U=us.length-1,at=(i,j)=>f(us[i],vs[j],i&&j&&i<U&&j<3?t:t*.45),mid=f(.5,.5,t),flip=f(.6,.5,t).sub(mid).cross(f(.5,.6,t).sub(mid)).dot(f(.5,.5,t*2).sub(mid))<0,q4=(A,B,D,E,...r)=>flip?quad(to,A,E,D,B,...r):quad(to,A,B,D,E,...r);
      for(let i=0;i<U;i++)for(let j=0;j<3;j++){const rim=!i||j!==1||i===U-1;q4(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),rim?C.BARE:col,rim?{gloss:.7}:PAINT);}
      const low=(i,j)=>f(us[i],vs[j],-.012),s=C.DARK;
      for(let i=0;i<U;i++){q4(low(i,0),low(i+1,0),at(i+1,0),at(i,0),s);q4(at(i,3),at(i+1,3),low(i+1,3),low(i,3),s);}for(const j of [0,1,2]){q4(low(0,j+1),low(0,j),at(0,j),at(0,j+1),s);q4(at(U,j+1),at(U,j),low(U,j),low(U,j+1),s);}
    }
    // A blunt spike from A to B, w and d wide at its foot (d along side), its tip bare steel.
    function claw(to,A,B,w,d,col=C.PALE,tip=C.BARE,k=.22){
      A=new V(...A);B=new V(...B);const x=B.clone().sub(A).normalize(),s=(abs(x.y)<.95?new V(0,1,0):new V(1,0,0)).cross(x).normalize(),y=x.clone().cross(s),cut=.6;
      const R=(u,q)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>A.clone().lerp(B,u).addScaledVector(s,i*d/2*q).addScaledVector(y,j*w/2*q)),a0=R(0,1),a1=R(cut,mix(1,k,cut)),a2=R(1,k);
      for(let i=0;i<4;i++){const j=(i+1)%4;quad(to,a0[i],a0[j],a1[j],a1[i],col,{gloss:.6});quad(to,a1[i],a1[j],a2[j],a2[i],tip,{gloss:.9});}
      quad(to,a2[0],a2[1],a2[2],a2[3],tip,{gloss:.9});
    }
    // A square beam from A to B, thicker at A (w0) than at B (w1), d: across.
    function beam(to,A,B,w0,w1,d,col,o={gloss:.4}){
      A=new V(...A);B=new V(...B);const x=B.clone().sub(A).normalize(),s=new V(0,0,1),y=s.clone().cross(x).normalize(),R=(q,w)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>q.clone().addScaledVector(s,-i*d/2).addScaledVector(y,j*w/2)),a0=R(A,w0),a1=R(B,w1);
      for(let i=0;i<4;i++){const j=(i+1)%4;quad(to,a0[i],a0[j],a1[j],a1[i],col,o);}quad(to,a1[0],a1[1],a1[2],a1[3],col,o);quad(to,a0[3],a0[2],a0[1],a0[0],col,o);
    }
    // A block with all its edges cut off by e and worn bare.
    function crate(to,w,h,d,e,col,o={}){
      const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...o.rot||[0,0,0],'YXZ')).setPosition(...o.at||[0,0,0]),W=w/2,H=h/2,D=d/2,mid=new V().applyMatrix4(M),S=[-1,1];
      const P=(x,y,z,f)=>new V(x*(f===0?W:W-e),y*(f===1?H:H-e),z*(f===2?D:D-e)).applyMatrix4(M);
      const face=(l,c,q)=>{const n=l[1].clone().sub(l[0]).cross(l[2].clone().sub(l[0]));if(n.dot(l[0].clone().add(l[2]).multiplyScalar(.5).sub(mid))<0)l.reverse();for(let i=2;i<l.length;i++)tri(to,l[0],l[i-1],l[i],c,q);};
      const F=o.style||(col===C.ORANGE?PAINT:{gloss:.4}),R=o.rim||C.BARE,G={gloss:.7};
      for(const s of S){face([P(s,-1,-1,0),P(s,1,-1,0),P(s,1,1,0),P(s,-1,1,0)],col,F);if(!(o.nofoot&&s<0))face([P(-1,s,-1,1),P(1,s,-1,1),P(1,s,1,1),P(-1,s,1,1)],col,F);face([P(-1,-1,s,2),P(1,-1,s,2),P(1,1,s,2),P(-1,1,s,2)],col,F);
        for(const u of S){face([P(s,u,-1,0),P(s,u,-1,1),P(s,u,1,1),P(s,u,1,0)],R,G);face([P(s,-1,u,0),P(s,-1,u,2),P(s,1,u,2),P(s,1,u,0)],R,G);face([P(-1,s,u,1),P(-1,s,u,2),P(1,s,u,2),P(1,s,u,1)],R,G);
          for(const v of S)face([P(s,u,v,0),P(s,u,v,1),P(s,u,v,2)],R,G);}}
    }
    return {nodes,node,buf,quad,put,box,bar,lathe,ring,disc,slab,plate,claw,beam,crate};
  }

  // ---------- the model ----------
  // All its parts in one geometry, each corner with the bone it hangs on.
  function drum(K){
    const {node,put,bar,lathe,ring,disc,plate,claw,beam,crate,slab,box}=K,root=node(null),base=node(root);
    put(base,lathe([[0,.27],[.07,.27],[.12,.31],[.12,.36],[.085,.4]],9),C.DARK);put(base,ring(.09,.132,.322,.352,9),C.PALE,{gloss:.6});
    const legs=turretRules.FEET.map((a,i)=>{
      const at=node(base,HIP[0]*sin(a),HIP[1],-HIP[0]*cos(a)),thigh=node(at),shin=node(thigh,THIGH),pad=node(shin,SHIN);at.rotation.y=PI/2-a;
      beam(thigh,[-.02,.005,0],[THIGH,0,0],.12,.1,.11,C.STEEL);crate(thigh,.155,.042,.128,.014,C.ORANGE,{at:[THIGH*.52,.069,0],nofoot:true});
      put(shin,bar(.062,.062,.14,8,'z'),C.PALE,{gloss:.6});beam(shin,[0,0,0],[SHIN-.01,0,0],.1,.078,.088,C.STEEL);
      // The foot: a round plate, a spike under it that digs in.
      put(pad,lathe([[.09,-.05],[.092,-.024],[.046,.018],[0,.018]],8),C.DARK);claw(pad,[0,-.04,0],[.02,-.15,0],.05,.05);
      if(i>1)slab(pad,[[-.085,-.045],[.085,-.045],[.108,.075],[-.108,.075]],.028,.012,C.ORANGE,{at:[.075,0,0],rot:[0,PI/2,0],back:C.DARK});
      return {a,at,thigh,shin,pad};
    });
    const head=node(base,0,.4,0);crate(head,.36,.06,.2,.016,C.STEEL,{at:[0,.03,.02],rim:C.PALE});
    const D=[-.115,.27,.055],rotor=node(head,...D);
    put(rotor,bar(.205,.205,.15,14,'z'),C.DARK);for(let i=0;i<4;i++)plate(rotor,(u,v,o)=>{const a=(i+.06+.88*u)/4*2*PI,r=.205+o;return new V(cos(a)*r,sin(a)*r,mix(-.085,.085,v));},2,.03,.05,.14,C.ORANGE);
    for(const z of [-1,1]){
      const g=ring(.168,.194,.074,.09,14,'z');if(z>0)g.rotateY(PI);put(rotor,g,C.PALE,{gloss:.6});
      for(let i=0;i<8;i++){const g=i/8*2*PI,q=[cos(g)*.128,sin(g)*.128];put(rotor,disc(.031,6,z>0),C.BRASS,{gloss:.8,at:[...q,z<0?-.099:.08]});if(z<0){put(rotor,bar(.031,.031,.03,6,'z',true),C.BRASS,{gloss:.8,at:[...q,-.084]});put(rotor,disc(.014,5),C.RUST,{gloss:.3,at:[...q,-.102]});}}
    }
    // The fork that carries it, in front and behind; the eye in front, the three lights behind.
    for(const z of [-1,1]){beam(head,[D[0]+.05,.04,D[2]+z*.117],[D[0],D[1],D[2]+z*.117],.075,.07,.03,C.STEEL);beam(head,[D[0],D[1]+.05,D[2]+z*.117],[D[0],D[1]+.255,D[2]+z*.117],.05,.05,.024,C.STEEL);put(head,bar(.085,.085,.035,8,'z'),C.ORANGE,{...PAINT,at:[D[0],D[1],D[2]+z*.119]});}
    const eye=node(head,D[0],D[1],D[2]-.139),r=.062,GLASS=[.1,.07,.03];
    put(eye,ring(r*.96,r*1.4,-.012,.036,10,'z',true),C.BARE,{gloss:.7});put(eye,disc(r,10),GLASS,{glow:LAMP,at:[0,0,-.008]});put(eye,disc(r*.5,8),GLASS,{glow:EYE,at:[0,0,-.015]});
    const lids=[1,-1].map(s=>{const n=node(eye),l=[];for(let i=0;i<=6;i++){const a=i/6*PI;l.push([cos(a)*r*1.02,s*sin(a)*r*1.02]);}if(s<0)l.reverse();slab(n,l,.012,.008,C.DARK,{at:[0,0,-.018],rot:[0,PI,0],style:{gloss:.4},rim:C.PALE});return n;});
    [-.052,0,.052].forEach((y,i)=>put(head,box(.092,.034,.02),[.07,.05,.04],{glow:LEFT[i],at:[D[0],D[1]+y,D[2]+.14]}));
    // The grip: two posts and the brightest thing on it.
    const top=node(head,D[0],D[1]+.235,D[2]);put(top,box(.05,.05,.21),C.DARK);
    for(const s of [-1,1]){put(top,box(.028,.075,.036),C.DARK,{at:[s*.075,.037,0]});put(top,bar(.027,.027,.022,6,'x'),C.DARK,{at:[s*.075,.075,0]});}put(top,bar(.021,.021,.13,7,'x',true),C.SAND,{at:[0,.075,0]});
    // The belt, over into the gun.
    const path=new THREE.CatmullRomCurve3([[-.03,.475],[.035,.525],[.11,.525],[.16,.46],[.17,.36]].map(q=>new V(q[0],q[1],0)));
    for(let i=0;i<8;i++){const q=path.getPoint(i/7);put(head,bar(.02,.02,.1,5,'z',true),C.BRASS,{gloss:.8,at:[q.x,q.y,.035]});put(head,disc(.02,5,true),C.BRASS,{gloss:.8,at:[q.x,q.y,.085]});put(head,bar(.017,.006,.045,5,'z',true),C.RUST,{gloss:.4,at:[q.x,q.y,-.036]});put(head,box(.034,.034,.026),C.DARK,{at:[q.x,q.y,.03]});}
    put(head,box(.05,.2,.1),C.DARK,{at:[turretRules.SIDE,.12,.03]});
    // The gun: a square body, a tube with slots that slides in it, wide at the mouth.
    const barrel=node(head,turretRules.SIDE,turretRules.HIGH-.4,0),tube=node(barrel);
    crate(barrel,.12,.17,.34,.02,C.STEEL,{at:[0,0,.03],rim:C.PALE});slab(barrel,[[-.13,-.05],[.13,-.05],[.13,.03],[.09,.055],[-.13,.055]],.028,.011,C.ORANGE,{at:[.058,0,.03],rot:[0,PI/2,0]});put(barrel,box(.08,.1,.07),C.DARK,{at:[0,-.01,.22]});
    put(tube,bar(.068,.068,.26,8,'z'),C.STEEL,{at:[0,0,-.25]});for(const z of [-.2,-.265,-.33])for(const v of [[.142,.036],[.036,.142]])put(tube,box(v[0],v[1],.034),C.BLACK,{gloss:0,at:[0,0,z]});for(const z of [.14,.37])put(tube,ring(.066,.08,z,z+.028,8,'z'),C.BARE,{gloss:.7});
    put(tube,bar(.045,.045,.12,7,'z',true),C.PALE,{gloss:.7,at:[0,0,-.44]});put(tube,lathe([[.045,.46],[.058,.465],[.092,.55],[.092,.565]],10,'z'),C.STEEL,{gloss:.6});put(tube,ring(.066,.1,.56,.592,10,'z',true),C.BARE,{gloss:.8});put(tube,disc(.07,10),C.BLACK,{gloss:0,glow:HOT,at:[0,0,-.572]});
    const mark=(to,x,y,z)=>{const n=new THREE.Object3D();n.position.set(x,y,z);to.add(n);return n;};
    return {root,base,legs,head,rotor,eye,lids,top,barrel,tube,muzzle:mark(tube,0,0,-.61),port:mark(barrel,.07,.03,.06),vent:mark(barrel,0,.1,-.1),grip:mark(top,0,.075,0)};
  }
  const parts=()=>{const K=kit();return {K,B:drum(K)};};
  let shape=null;
  function geometry(){
    if(shape)return shape;
    const {K}=parts(),g=shape=new THREE.BufferGeometry();for(const k in K.buf)g.setAttribute(k,new THREE.Float32BufferAttribute(K.buf[k],k==='uv'?2:k==='bone'?1:3));
    g.triangles=K.buf.bone.length/3;g.bones=K.nodes.length;return g;
  }

  // ---------- its skin ----------
  // Light where a level has no look of its own (stoneScene): one from above, warm from below.
  const plain=()=>({U:{...typeof shaders!=='undefined'?{t:shaders.uniforms.t,tiles:shaders.uniforms.tiles}:{t:{value:0},tiles:{value:null}},lampPos:{value:[new V(0,-900,0)]},lampCol:{value:[new THREE.Vector4(0,0,0,.001)]}},
    common:'uniform float t;uniform sampler2D tiles;vec4 tex(vec2 u){return texture2D(tiles,u);}vec3 haze(vec3 c,vec3 p){return c;}',
    lightsGLSL:'\n#define NL 1\nuniform vec3 lampPos[NL];uniform vec4 lampCol[NL];vec3 lamps(vec3 p,vec3 N){return vec3(.5,.48,.45)*max(0.,dot(N,normalize(vec3(-.5,.85,.23))))+vec3(.4,.16,.06)*max(0.,-N.y);}'});
  // out_: from the scene it is drawn in to the world (the hand's own scene: the camera's matrix). still: no bones, it stands as it was made (on a rack).
  const VERT=(n,still)=>`${still?'':`uniform mat4 bones[${n}];attribute float bone;`}uniform mat4 out_;attribute vec3 tint,how;varying vec3 p,n,c,h,eye;varying vec2 u;
      void main(){mat4 B=${still?'modelMatrix':'bones[int(bone+.5)]'};vec4 w=B*vec4(position,1.),q=out_*w;p=q.xyz;n=mat3(out_)*mat3(B)*normal;c=tint;h=how;u=uv;eye=(out_*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  // The drill's paint, chips, rust and dust, for something a fifth of its size.
  const skin=(look,own,n,still=false)=>new THREE.ShaderMaterial({uniforms:{...look.U,...own},vertexShader:VERT(n,still),
    fragmentShader:look.common+look.lightsGLSL+`uniform vec3 glows[7],flashAt;uniform float flash,floorY;varying vec3 p,n,c,h,eye;varying vec2 u;
      void main(){
        vec3 N=normalize(n),E=normalize(eye-p),R=reflect(-E,N);float g=tex(u*2.1).r,k=tex(u*5.3+.4).g,rust=smoothstep(.5,.74,tex(u*1.1+.2).g*.7+g*.3);
        float chip=h.x*smoothstep(.57,.63,tex(u*1.9+.1).r*.62+k*.42);
        vec3 a=c*(.74+.52*g);a=mix(a,vec3(.26,.125,.06)*(.6+.8*k),rust*mix(.42,.26,h.x));a=mix(a,vec3(.17,.17,.18)*(.6+.8*k),chip);
        a=mix(a,vec3(.33,.3,.25),smoothstep(.55,1.,N.y)*(.12+.22*g));a*=mix(.7,1.,smoothstep(0.,.25,p.y-floorY));
        vec3 l=mix(vec3(.27,.28,.31),vec3(.58,.6,.62),N.y*.5+.5)+lamps(p,N),s=vec3(0.);float o=h.y*(1.-.6*rust)*(1.-chip*.5);
        for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float r=length(d);if(r<lampCol[i].w*1.2)s+=lampCol[i].rgb*(1.-r/(lampCol[i].w*1.2))*pow(max(dot(R,d/r),0.),18.);}
        // A light from above, faint: the edges can be told apart in the dark.
        s+=vec3(.42,.44,.46)*pow(max(dot(R,normalize(vec3(-.35,.9,.25))),0.),9.);
        vec3 d=flashAt-p;float r=length(d);l+=vec3(1.9,1.1,.45)*flash*max(0.,1.-r/1.3)*(.3+.7*max(0.,dot(N,d/max(r,.01))));
        vec3 e=glows[int(h.z+.5)];
        gl_FragColor=vec4(haze(a*l+s*o*.8+pow(1.-max(dot(N,E),0.),3.)*.12*(l+.3),cameraPosition+p-eye)+e,1.);}`});
  // The see-through shape that shows where it will stand: its rims, and lines that run up it.
  const veil=(own,n)=>new THREE.ShaderMaterial({uniforms:own,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:VERT(n),
    fragmentShader:`uniform vec3 ghost;uniform float t;varying vec3 p,n,c,h,eye;varying vec2 u;
      void main(){float f=1.-abs(dot(normalize(n),normalize(eye-p))),l=step(.5,fract(p.y*22.-t*1.2));gl_FragColor=vec4(ghost*(.1+.62*f*f+.1*l+.16*dot(c,vec3(.4))),1.);}`});

  // ---------- posed ----------
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),A=new V(),T=new V(),UP=new V(0,1,0),BACK=new V(0,0,1);
  // The leg's angles [out, thigh, shin] (rad) that bring its foot to T, in the body's frame.
  function reach(l,T){
    const o=l.at.position,x=T.x-o.x,y=T.y-o.y,z=T.z-o.z,r=hypot(x,z),d=min(hypot(r,y),(THIGH+SHIN)*.999),b=atan2(y,r),t=b+acos(max(-1,min(1,(THIGH*THIGH+d*d-SHIN*SHIN)/(2*THIGH*d))));
    return [atan2(-z,x),t,atan2(d*sin(b)-THIGH*sin(t),d*cos(b)-THIGH*cos(t))];
  }
  // B: the bones, q: turretMoves.pose, feet: each foot's ground over the middle's, sink: how far the body is lower for it.
  function bend(B,q,feet,sink){
    // The body leans away from where it aims, and shakes to a side; its feet stay where they are.
    A.set(cos(q.yaw),0,-sin(q.yaw));B.base.quaternion.setFromAxisAngle(A,q.rock).multiply(Q.setFromAxisAngle(BACK,q.shake*(1-.65*min(1,q.legs[0]))));
    let y=-DROP*(1-q.lift)-.05*q.sag*q.lift+sink*min(1,q.lift)-.2*abs(q.rock);
    for(let n=0;n<3;n++){
      B.base.position.set(.03*sin(q.yaw)*q.fire,y,.03*cos(q.yaw)*q.fire);B.base.updateMatrix();M.copy(B.base.matrix).invert();let up=y;
      B.legs.forEach((l,i)=>{
        const k=min(1,q.legs[i]),f=(feet[i]-q.hop)*k,[o,t,s]=reach(l,T.set(turretRules.STANCE*sin(l.a),f+ANKLE,-turretRules.STANCE*cos(l.a)).applyMatrix4(M)),out=PI/2-l.a,[t0,s0,p0]=FOLD[i],th=mix(t0,t,k),sh=mix(s0,s,k);
        l.at.rotation.y=out+turretRules.wrap(o-out)*k;l.thigh.rotation.z=th;l.shin.rotation.z=sh-th;l.pad.rotation.z=mix(p0,0,k)-sh;
        // (On their way out the feet push against the ground: none is ever under it.)
        if(k<1)up=max(up,f+ANKLE-HIP[1]-THIGH*sin(th)-SHIN*sin(sh));
      });
      if(up<=y+1e-4)break;y=up;
    }
    B.head.rotation.set(-.1*q.sag*q.lift,q.yaw,0);
    B.barrel.rotation.x=mix(HANG,q.pitch-SAG*q.sag+.07*q.kick,q.gun);B.tube.position.z=TUBE*(1-q.tube)+.1*q.fire;B.rotor.rotation.z=-q.drum*PI/4;
    B.lids.forEach((n,i)=>{const k=clamp(q.lid);n.scale.y=.12+.88*k;n.position.y=(i?-1:1)*.056*(1-k);});
  }
  const NONE=[0,0,0];
  // look: the place's {U, common, lightsGLSL}, none: plain light. o: ghost: the see-through one; hand: in the near layer (no shadow, no flash).
  // set(q, at): q: turretMoves.pose, at: {x,y,z,yaw,feet,sink, left: 0..1, heat, tip (rad), size, turn (THREE.Quaternion, in place of yaw and tip), ground (y: its shadow's)}.
  function build(look,o={}){
    const g=geometry(),{B,K}=parts(),n=K.nodes.length,group=new THREE.Group(),glows=Array.from({length:7},()=>new V()),bones=K.nodes.map(()=>new THREE.Matrix4());look=look||plain();
    const own={bones:{value:bones},glows:{value:glows},flashAt:{value:new V()},flash:{value:0},floorY:{value:-999},out_:{value:new THREE.Matrix4()},ghost:{value:new V()},t:look.U.t};
    // (All of them stand in the world by their own matrix; the group never moves.)
    const add=(geo,mat,order=0)=>{const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;m.renderOrder=order;group.add(m);return m;};
    add(g,o.ghost?veil(own,n):skin(look,own,n),o.ghost?5:0);let halo=null,dark=null,flare=null;
    // (The see-through one: its depth first, so that only its nearest faces are seen.)
    if(o.ghost)add(g,new THREE.ShaderMaterial({uniforms:own,vertexShader:VERT(n),fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false}),4);
    if(!o.ghost&&!o.hand){
      const glow=(geo,vertexShader,fragmentShader,uniforms,order)=>add(geo,new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader,fragmentShader}),order);
      // The haze round the eye (seen from far off in the dark), the dark under it, the flash.
      halo=glow(new THREE.PlaneGeometry(2,2),'varying vec2 q;varying float f;void main(){q=uv*2.-1.;vec4 w=modelMatrix*vec4(0.,0.,-.03,1.),e=viewMatrix*w;f=smoothstep(-.1,.6,dot(normalize(mat3(modelMatrix)*vec3(0.,0.,-1.)),normalize(cameraPosition-w.xyz)));e.xy+=q*(.2+.016*length(e.xyz));e.z+=.12;gl_Position=projectionMatrix*e;}',
        'uniform vec3 glow;varying vec2 q;varying float f;void main(){float a=max(0.,1.-length(q));gl_FragColor=vec4(glow*a*a*a*.3*f,1.);}',{glow:{value:glows[EYE]}},6);
      dark=add(new THREE.PlaneGeometry(1.25,1.25).rotateX(-PI/2).translate(0,.012,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{k:{value:.8}},
        vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.003*gl_Position.w;}',fragmentShader:'uniform float k;varying vec2 u;void main(){gl_FragColor=vec4(0.,0.,0.,k*pow(max(0.,1.-length(u)),.8));}'}),1);
      const P=[],N=[],tongue=(r,l,c,x,y,z)=>{const d=new V(x,y,z).normalize(),q=new THREE.ConeGeometry(r,l,5,1,true).toNonIndexed().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d)).translate(d.x*l*.44,d.y*l*.44,d.z*l*.44);P.push(...q.attributes.position.array);for(let i=0;i<q.attributes.position.count;i++)N.push(...c);};
      tongue(.075,.44,[1,.94,.78],0,0,-1);tongue(.13,.3,[.62,.3,.07],0,0,-1);for(let i=0;i<5;i++)tongue(.055,.29,i%2?[.6,.2,.03]:[.66,.3,.06],cos(i*2*PI/5+.5),sin(i*2*PI/5+.5),-.7);
      const f=new THREE.BufferGeometry();f.setAttribute('position',new THREE.Float32BufferAttribute(P,3));f.setAttribute('tint',new THREE.Float32BufferAttribute(N,3));
      flare=glow(f,'attribute vec3 tint;varying vec3 c;void main(){c=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}',{},7);
    }
    function set(q,at){
      const r=B.root;r.position.set(at.x,at.y+q.hop,at.z);if(at.turn)r.quaternion.copy(at.turn);else r.rotation.set(-(at.tip||0),at.yaw,0);r.scale.setScalar(at.size||1);
      bend(B,q,at.feet||NONE,at.sink||0);r.updateMatrixWorld(true);K.nodes.forEach((n,i)=>bones[i].copy(n.matrixWorld));
      glows[EYE].set(...q.red?[1.9,.2,.1]:[1.5,1.2,.55]).multiplyScalar(q.eye);glows[LAMP].set(...q.red?[.55,.04,.02]:[.8,.3,.04]).multiplyScalar(q.eye);glows[HOT].set(1.7,.42,.06).multiplyScalar((at.heat||0)**1.5);
      LEFT.forEach((i,k)=>glows[i].set(1.5,.62,.13).multiplyScalar(clamp((at.left??1)*3-k)*(1+.5*q.fire)));
      own.flash.value=q.flash;own.floorY.value=at.y;
      if(!halo)return api;
      halo.visible=q.eye>.02;halo.matrix.copy(B.eye.matrixWorld);
      const y=at.ground??at.y,s=mix(.62,1,clamp(q.legs[0])),k=.8*(1-clamp((at.y+q.hop-y)*2.2));dark.visible=k>.01;dark.material.uniforms.k.value=k;dark.matrix.makeRotationY(at.yaw).setPosition(at.x,y,at.z).scale(A.set(s,1,s));
      flare.visible=q.flash>.02;if(flare.visible){B.muzzle.getWorldPosition(own.flashAt.value);flare.matrix.multiplyMatrices(B.muzzle.matrixWorld,M.makeRotationZ(q.drum*2.4+.3).scale(A.setScalar(.7+.65*q.flash)));}
      return api;
    }
    const api={group,set,bones:B,glows,uniforms:own,dark,flare,halo,where:(k,out)=>B[k].getWorldPosition(out)};
    return api;
  }
  // Folded, as a thing that stands somewhere (the rack, the bench): one mesh, no bones.
  function folded(look){
    const {B,K}=parts(),g=new THREE.BufferGeometry(),b=K.buf,n=b.bone.length,P=new Float32Array(n*3),N=new Float32Array(n*3),v=new V();bend(B,turretMoves.FOLDED,NONE,0);B.root.updateMatrixWorld(true);
    for(let i=0;i<n;i++){const m=K.nodes[b.bone[i]].matrixWorld;v.fromArray(b.position,i*3).applyMatrix4(m).toArray(P,i*3);v.fromArray(b.normal,i*3).transformDirection(m).toArray(N,i*3);}
    for(const [k,a,s] of [['position',P,3],['normal',N,3],['tint',b.tint,3],['how',b.how,3],['uv',b.uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));
    look=look||plain();const m=new THREE.Mesh(g,skin(look,{glows:{value:Array.from({length:7},()=>new V())},flashAt:{value:new V()},flash:{value:0},floorY:{value:-999},out_:{value:new THREE.Matrix4()}},0,true));m.name='turret';return m;
  }
  return {C,build,folded,geometry,parts,bend,plain,HIP,THIGH,SHIN,ANKLE,DROP};
})();

// A gloved fist from above round a bar along x at its origin, its arm to reach(x,y,z) (the glove of rifle.js).
function turretHand(){
  const V=THREE.Vector3,g=new THREE.Group(),part=(geos,color)=>{const p=[],n=[],I=[];for(const q of geos){const b=p.length/3;p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);for(const i of q.index.array)I.push(b+i);q.dispose();}return buildPart({name:'turretGlove',positions:p,normals:n,indices:I,color,emissive:0,metalness:.05,roughness:.9},{value:0},true);};
  const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),tube=(a,b,l,y)=>new THREE.CylinderGeometry(b,a,l,8).translate(0,y+l/2,0);
  g.add(part([box(.08,.024,.06,0,.031,.008),box(.07,.04,.03,.003,.02,.036)],0x404349),part([...[0,1,2,3].flatMap(i=>{const x=-.029+.0193*i;return [box(.0172,.03,.02,x,.022,-.03),box(.0172,.034,.016,x,-.006,-.036),box(.0172,.014,.034,x,-.024,-.018)];}),box(.018,.018,.05,-.05,.008,.004),box(.018,.03,.018,-.05,-.008,-.018)],0x5c6067));
  const arm=new THREE.Group();arm.position.set(.004,.03,.05);arm.add(part([tube(.0245,.026,.04,-.008)],0x404349),part([tube(.0255,.026,.01,.03)],0x2a2c30),part([tube(.022,.034,.7,.03)],0x80848c));g.add(arm);
  const w=new V(),q=new THREE.Quaternion(),up=new V(0,1,0),d=new V();
  g.reach=(x,y,z)=>{g.updateMatrixWorld(true);arm.getWorldPosition(w);g.getWorldQuaternion(q).invert();arm.quaternion.setFromUnitVectors(up,d.set(x,y,z).sub(w).normalize().applyQuaternion(q));};
  return g;
}
