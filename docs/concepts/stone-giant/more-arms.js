// MORE: what ten thousand years have done to his arms and hands (see MORE in giant.js). His arms must not look thicker, so nearly all of it sits in the gaps
// between the slabs and along them; only a few edges stand out, by about 4 at most. Left: a crag at the elbow, and a long broken ledge that climbs once round the forearm.
// Right: a slab split into leaves above the elbow, and the straight old cut of a war across the forearm; all else is weather. Places: y from the part's joint, a round the arm in degrees (0 front, 90 his left, 180 back), r from the arm's middle line.
// Six pieces of work, each with its own chance: change the seed of one and the others stay as they are.
{const all=()=>{   // (KEEP: all: its own text, for kept.js and the workers)
{const armTools=({ground,stone,rnd})=>{
  const {sin,cos,PI,abs,min,max,sign}=Math,D=PI/180,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);},sum=(...l)=>[0,1,2].map(i=>l.reduce((s,[v,k])=>s+v[i]*k,0)),spot=(y,a,r)=>[sin(a*D)*r,y,cos(a*D)*r];
  const skin=(part,y,a)=>{const g=ground(part,spot(y,a,150),[-sin(a*D),0,-cos(a*D)]);return g?150-g.d:0;};   // how far out his rock is there

  // A block cut to measure, its outer face r out. half: along the arm's round, up, into the rock. lean: its top sinks into the rock, its foot stands out; roll: turned in its face; edge, gone: how many of its edges are broken, and how far; under: its lower edge is gone (an overhang); point: its top runs to a point; cut: one more plane [normal, distance] that takes off what is beyond it; dark: it lies so deep in a crack, for the light.
  function block(part,y,a,r,[w,h,t],{yaw=0,lean=0,roll=0,wild=.1,edge=.55,gone=[.2,.55],under=0,point=0,cut,dark=0,...o}={}){
    const b=(a+yaw)*D,n0=[sin(b),0,cos(b)],e0=[cos(b),0,-sin(b)],up=[0,1,0],l=lean*D,q=roll*D,N=sum([n0,cos(l)],[up,sin(l)]),u=sum([up,cos(l)],[n0,-sin(l)]),E=sum([e0,cos(q)],[u,sin(q)]),U=sum([u,cos(q)],[e0,-sin(q)]),A=[E,U,N],H=[w,h,t];
    const c=spot(y,a,r-t),pl=[],off=()=>[rnd(-wild,wild),rnd(-wild,wild),rnd(-wild,wild)],put=(n,d)=>{n=unit(n);pl.push([n,dot(n,c)+d,1]);};
    for(let i=0;i<3;i++)for(const k of [-1,1])put(sum([A[i],k],[off(),1]),H[i]*rnd(.93,1.03));
    for(let i=0;i<3;i++)for(const k of [-1,1])for(const m of [-1,1]){const j=(i+1)%3;if(rnd()>edge)continue;const s=H[i]**.5,v=H[j]**.5,n=unit(sum([A[i],k/s],[A[j],m/v],[off(),.8/max(s,v)]));put(n,abs(dot(n,A[i]))*H[i]+abs(dot(n,A[j]))*H[j]-min(H[i],H[j])*rnd(...gone));}
    if(under)put(sum([N,.62],[U,-.78]),.62*t+.78*h-under*min(2*h,2*t));
    if(point)for(const k of [-1,1]){const n=unit(sum([E,k],[U,point*rnd(.5,1.1)]));put(n,dot(n,U)*h*rnd(.86,1));}
    if(cut){const l=Math.hypot(...cut[0]);pl.push([cut[0].map(v=>v/l),cut[1]/l,1]);}
    if(dark){for(const p of pl)p[2]=0;pl.push([N,dot(N,c)+t+dark,1]);}
    const small=min(w,h,t);stone(part,{planes:pl,middle:c,worn:max(.35,small*.07),rough:min(.8,small/12),chips:2,fine:small>7?5:small>3.6?4.3:3.5,...o});}
  const worn=(part,y,a,r,h,o={})=>block(part,y,a,r,h,{yaw:rnd(-40,40),roll:rnd(-30,30),lean:rnd(-20,20),edge:.65,gone:[.2,.55],wild:.16,...o});   // one that has rolled
  // Rubble: stones that fell on a shelf from (y,a), r out, and stayed where they came down; the first one is the biggest.
  function rubble(part,y,a,r,n,size,name='rubble'){for(let i=0;i<n;i++){const b=a+(i?rnd(-14,14):0),q=r+(i?rnd(-2.5,2):0),g=ground(part,spot(y,b,q),[0,-1,0]);if(!g||g.d>26||g.n[1]<.45)continue;const h=size*(i?rnd(.55,.8):1);worn(part,g.p[1]+h*.2,b,q+h,[h*rnd(1,1.25),h*rnd(.7,.9),h],{name});}}
  // Beds: layers that lie on each other without air between them, each broken into blocks: [top, how high, [[a, r, half width], ..]].
  function beds(part,list,{deep=5.5,...o}={}){for(const [y,h,l] of list)for(const [a,r,w] of l)block(part,y-h/2,a,r,[w,h/2+.5,deep],{yaw:rnd(-6,6),roll:rnd(-3,3),lean:rnd(-4,3),edge:.4,gone:[.15,.45],...o});}
  // A ledge: one worn bed, block after block from (a0,y0) to (a1,y1). It runs on from slab to slab, stands out by out and bridges what lies deeper; hug: how far its ends may sink into a slab that bulges (three times that where he is widest); gaps: blocks that have fallen; steps: how often a smaller stone lies between two.
  function ledge(part,[a0,y0],[a1,y1],n,{out=2.4,high=[3.2,4.6],hug=1,gaps=[],steps=0,name,on}={}){
    const cut=[0],dir=sign(a1-a0),up=(y1-y0)/(a1-a0);for(let i=0;i<n;i++)cut.push(cut[i]+rnd(.65,1.35));
    for(let i=0;i<n;i++){if(gaps.includes(i))continue;const u=(cut[i]+cut[i+1])/2/cut[n],a=a0+(a1-a0)*u,y=y0+(y1-y0)*u,wide=(cut[i+1]-cut[i])/cut[n]*abs(a1-a0),l=[-.36,0,.36].map(k=>skin(part,y+k*wide*up,a+k*wide)),top=max(...l),R=max(l[1],top-(top>42?3*hug:hug))+out*rnd(.8,1.15),low=max(min(...l),top-13),h=rnd(...high),slope=Math.atan(up/D/R)/D;
      block(part,y,a,R,[wide*D*R/2*rnd(1,1.12),h,min(10,(R-low+3.5)/2)],{yaw:rnd(-5,5),roll:slope*rnd(.6,1),lean:rnd(-5,2),under:rnd(.15,.4),edge:.4,gone:[.15,.45],name});
      if(i<n-1&&!gaps.includes(i+1)&&rnd()<steps)block(part,y+dir*wide*up/2+rnd(1,2.5),a+dir*wide/2,R-rnd(0,1.6),[rnd(4.5,7),rnd(3.2,4.2),6],{yaw:rnd(-15,15),roll:rnd(-12,12),edge:.7,name});if(on)on({a,y,R,top:y+h},i);}}
  return {spot,skin,block,worn,rubble,beds,ledge,rnd};};

giantMore.push(
  // ==================== his left arm ====================
  {name:'left upper arm',seed:311,rocks(kit){const {spot,block,worn,rubble,ledge,rnd}=armTools(kit);
    rubble('armL',0,38,42,1,7,'shelf L');rubble('armL',0,58,40,3,5,'shelf L');rubble('armL',4,98,40,2,5.5,'shelf L');   // boulders that came down from the shoulder and lie on the shelf where the arm begins
    ledge('armL',[340,-64],[424,-72],3,{name:'beds L'});ledge('armL',[371,-133],[432,-126],3,{out:2.2,name:'beds L'});   // two beds that cross its slabs
    block('armL',-103,10,38.5,[11,6.5,8],{roll:-14,lean:-8,name:'gap L'});block('armL',-105,34,39,[5.5,5,6],{roll:22,name:'gap L'});   // caught in the gaps: before the elbow, and three behind
    worn('armL',-102,207,39.5,[10,9,9],{name:'gap L'});block('armL',-104,233,38,[7,6.5,7],{roll:12,name:'gap L'});block('armL',-88,254,35,[5,6,6],{roll:30,name:'gap L'});
    rubble('armL',-88,55,38,3,3.8);
    kit.tree('armL',spot(-20,60,43),[0,1,0],{kind:'grove'});}},
  // The elbow: a broken crag, layer on layer, the highest hangs over (not higher: there the upper arm comes down on it as the elbow straightens). The long ledge: from the wrist once round the forearm to below the elbow, broken in two places: there you jump.
  {name:'left forearm',seed:322,rocks(kit){const {spot,block,worn,rubble,beds,ledge,rnd}=armTools(kit);
    beds('foreL',[[6,7,[[143,43.4,7.5],[156,44.4,7]]],[-1,6,[[150,42.4,11]]],[-7,6,[[142,43.4,8],[159,44.6,8.5]]],[-13,7,[[153,43.6,13]]]],{deep:8.5,edge:.35,name:'crag'});
    ledge('foreL',[326,-150],[655,-46],13,{out:2.7,high:[3.6,5],hug:.8,gaps:[5,10],steps:.5,name:'long ledge',on(p,i){
      if([1,3,7,11].includes(i))worn('foreL',p.top+1.6,p.a+rnd(-5,5),p.R-1,[rnd(3.4,4.8),rnd(2.8,3.6),rnd(3.2,4)],{name:'rubble'});
      if([2,6,9].includes(i))kit.tree('foreL',spot(p.top-.5,p.a,p.R-2),[0,1,0],{kind:i===6?'grove':'bush'});}});
    for(const [y,a,r] of [[-60,18,42],[-79,14,40]])block('foreL',y,a,r,[6,4.8,7],{roll:rnd(-25,25),edge:.8,name:'chock L'});
    rubble('foreL',-24,84,37,4,4.6);rubble('foreL',-26,217,38,3,4);}},

  // ==================== his right arm ====================
  {name:'right upper arm',seed:313,rocks(kit){const {spot,block,worn,rubble,ledge,rnd}=armTools(kit);
    rubble('armR',2,289,36.5,1,7.5,'shelf R');rubble('armR',0,309,38.5,2,6,'shelf R');rubble('armR',-2,266,39,3,4.6,'shelf R');
    // A slab above the elbow has split into leaves, like a book left in the rain.
    for(const [a,y,r,w,h,roll] of [[248,-128,36,5.6,23,3],[262,-133,36.5,5.4,19,-2],[276,-126,35.2,5,25,2],[289,-134,35.6,5.2,17,5],[303,-129,34.6,5,20,-3]])block('armR',y,a,r,[w,h,5],{roll,yaw:rnd(-12,12),lean:rnd(-2,2),point:.5,edge:.7,wild:.06,name:'leaves'});
    // A slab that slipped into the gap before it, and what broke off it.
    block('armR',-90,20,42.5,[15,7,7.5],{roll:19,lean:-6,name:'gap R'});block('armR',-86,44,42,[5.5,5.5,6.5],{roll:-20,name:'gap R'});worn('armR',-98,222,39,[9,8.5,9],{name:'gap R'});
    ledge('armR',[336,-125],[382,-130],2,{out:2.2,name:'beds R'});rubble('armR',-88,26,36,2,3.6);block('armR',-58,62,43.5,[7,4.5,7],{roll:6,name:'gap R'});
    kit.tree('armR',spot(-19,285,42),[-.2,1,0],{kind:'old'});}},
  // The cut: one straight blow of the war, from the outside of the forearm down across its front to the inner side. Every slab it met is cut in the same line: all rims share the two walls of one furrow.
  // Ten thousand years have worn the rims round and woods grow on them. The outer side stays bare: a machine may sit there (tech.js).
  {name:'right forearm',seed:314,rocks(kit){const {spot,skin,block,worn,rubble,ledge,rnd}=armTools(kit),D=Math.PI/180;
    const from=[-36,-28],along=[.825,-.565],off=[.565,.825],half=3.8,flare=.34,at=(l,q)=>[from[0]+along[0]*l+off[0]*q,from[1]+along[1]*l+off[1]*q];   // seen from the front: where it begins, its direction, square to it (up), half as wide as, how much it opens outwards; at: l along it, q beside it
    // Where on the arm that is, and how far out the rock is there and on both sides of it (the gap between two slabs is bridged).
    const place=(l,q,w)=>{const [x,y]=at(l,q);let a=0,r=40;for(let i=0;i<3;i++){a=Math.asin(x/Math.max(r,Math.abs(x)+6))/D;r=Math.max(40,...[-.6,0,.6].map(k=>skin('foreR',y-k*w*.57,a+k*w/r/D)));}return {x,y,a,r,roll:-Math.atan(.565/.825*Math.cos(a*D))/D};};
    for(const [side,l] of [[1,[[5,11,1.4,7],[23,13,3,11],[43,13,3.4,8],[62,13,3.4,11],[79,10,1,7]]],[-1,[[9,12,1.8,8],[30,14,3.2,11],[52,13,3.4,8],[73,13,2.8,10]]]])for(const [k,w,out,h] of l){
      const {a,y,r,roll}=place(k,side*(half+h-1.5),w),z=Math.cos(a*D)*r,n=[-off[0]*side,-off[1]*side,flare],c=at(k,side*half);block('foreR',y,a,r+out-h*.24,[w,h,7],{roll:roll+rnd(-2,2),lean:side*15,edge:.22,gone:[.2,.5],wild:.05,cut:[n,n[0]*c[0]+n[1]*c[1]+n[2]*z],name:'cut'});}
    for(const k of [10,30,50,70]){const {a,y,r,roll}=place(k,0,11);block('foreR',y,a,r+.3,[12,half+2,5],{roll,edge:0,wild:.03,chips:0,dark:17,name:'cut, its floor'});}
    ledge('foreR',[-14,-134],[34,-138],2,{name:'ledge R'});   // a place to stand above the wrist
    worn('foreR',-99,212,43,[9.5,8,9],{name:'gap R'});block('foreR',-46,91,37,[5.5,5.5,7],{roll:-18,edge:.8,name:'gap R'});
    rubble('foreR',-86,132,43,4,4.8);
    const o=place(52,-half,8);kit.tree('foreR',spot(o.y,o.a,o.r),[0,1,.4],{kind:'old'});}},

  // ==================== his hands: only small things, so that they stay as clear as they are ====================
  // Left: stones that lodged where the bones of the hand come out of the wrist.
  {name:'left hand',seed:315,rocks(kit){const {skin,worn}=armTools(kit);for(const [y,a,h] of [[-14,96,3],[-17,110,2.3],[-19,88,1.9],[-16,76,2.2]])worn('handL',y,a,skin('handL',y,a)+h*1.1,[h*1.2,h*.85,h],{fine:2.2,name:'hand L'});}},
  // Right: a crack across the back of the hand, its edges lifted.
  {name:'right hand',seed:316,rocks(kit){const {skin,block}=armTools(kit);for(const [y,a,w,roll] of [[-24,262,3.4,62],[-30,266,3,68],[-36,269,3.6,58]])block('handR',y,a,skin('handR',y,a)+1.7,[w,2.2,2.6],{roll,lean:16,fine:2.2,name:'hand R'});}});}
};(giantMore.source=giantMore.source||[]).push(all);all();}
