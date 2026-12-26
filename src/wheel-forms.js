'use strict';
// THE FORMS OF HIS MACHINES (wheel-rules.js has them for the climbing; here is what is seen: the same places, with bolts, ribs, ropes, planks). wheelForms(): one geometry each for what moves alone:
// {still, wheel (round its axle: x along it), rod, spring (1 m long along x), chain, claw, arm, link, lamps}. Pure but for THREE's matrices (it runs in Node).
function wheelForms(door,face=()=>-1.4){
  // A lantern of theirs: a hood, a cage, the flame behind old glass. m: its middle, y up; s: how large (1: half a metre high).
  function lantern(k,m,s=1){const q=m.clone().multiply(new THREE.Matrix4().makeScale(s,s,s)),up=q.clone().multiply(k.move(0,0,0,0,0,PI/2));k.lathe(up,[[.02,.31,0],[.05,.29,.6],[.17,.20,1],[.18,.17,1],[.02,.17,0]],RUST,{n:8});k.lathe(up,[[.02,-.17,0],[.15,-.17,1],[.14,-.21,1],[.02,-.23,0]],RUST,{n:8});k.lathe(up,[[.02,.17,0],[.105,.17,0],[.105,-.17,0],[.02,-.17,0]],GLOW,{n:8,dice:.98});for(let i=0;i<6;i++){const f=i*TAU/6;k.pipe(q,[[.13*cos(f),-.18,.13*sin(f)],[.14*cos(f),0,.14*sin(f)],[.13*cos(f),.18,.13*sin(f)]],.011,RUST,{n:5});}}
  // Their sign for this place: the wheel with its teeth, and one who climbs. (x: out of the stone; about 1 m high)
  function sign(k,m,s=1){const g=(y,z,h,w,a=0)=>k.box(m.clone().multiply(k.move(.01,y*s,z*s,a,0,0)),[.016,h*s,w*s],GOLD,{b:.006}),ring=(r,w,n)=>{for(let i=0;i<n;i++){const f=(i+.5)*TAU/n;g(.18+r*sin(f),r*cos(f),r*3.25/n,w,-f);}};ring(.30,.022,14);ring(.12,.018,8);for(let i=0;i<12;i++){const f=i*TAU/12;if(i===4)continue;g(.18+.375*sin(f),.375*cos(f),.028,.030,-f);}for(let i=0;i<6;i++){const f=(i+.5)*TAU/6;g(.18+.21*sin(f),.21*cos(f),.012,.075,-f);}
    g(-.62,.0,.13,.016);g(-.44,.0,.028,.028);g(-.53,.055,.012,.055,.6);g(-.56,-.055,.012,.055,.6);g(-.80,.05,.07,.014,.45);g(-.80,-.05,.07,.014,-.45);for(const z of [-.36,.36])for(let i=0;i<3;i++)g(-.42-.14*i,z,.045,.012+.012*(i%2));}
  const S=wheelShape,R=wheelRules,W=S.W,{sin,cos,PI,hypot,atan2,min,max,abs}=Math,TAU=2*PI,RUST=0,PLATE=1,WOOD=2,STEEL=3,GOLD=4,ROPE=5,GLOW=6,STONE=9,O={};
  // A place on the wheel: x along the axle, r out, f round (as wheel-rules.js); m(..): there, with x out of the wheel, y outwards, z against the turn.
  const on=(r,f,x)=>[x,r*sin(f),r*cos(f)],m4=THREE.Matrix4,there=(r,f,x)=>{const s=sin(f),c=cos(f);return new m4().set(1,0,0,x, 0,s,-c,r*s, 0,c,s,r*c, 0,0,0,1);};
  // Rope wound round a bar: turns of it, side by side. a, b: half as wide as what it goes round; along: from x0 to x1 (the matrix's x axis).
  function bind(k,m,a,b,x0,x1,r=.055){const p=[],turns=Math.round((x1-x0)/(r*2.05)),n=turns*16;for(let i=0;i<=n;i++){const f=i/16*TAU,c=cos(f),s=sin(f),q=1/Math.pow(Math.pow(abs(c),5)+Math.pow(abs(s),5),1/5);p.push([x0+(x1-x0)*i/n,c*q*(a+r*.8),s*q*(b+r*.8)]);}k.pipe(m,p,r,ROPE,{n:7});}

  // ---------- THE WHEEL ----------
  {const k=wheelMesh(),{X0,X1,ROOT,IN,BAND,TIP}=W,A=R.FIRST,I=k.I,F=X1;
    // The rim: two rough bands, the smooth plates between them lie a little deeper; its back is plain.
    k.lathe(I,[[IN+.02,F-.62,0],[IN+.02,F-.10,.2],[IN+.12,F,1],[IN+BAND-.09,F,.15],[IN+BAND,F-.07,.9],[IN+BAND,F-.13,.2]],RUST,{n:192});
    k.lathe(I,[[IN+BAND-.02,F-.105,0],[ROOT-BAND+.02,F-.105,0]],PLATE,{n:192});
    k.lathe(I,[[ROOT-BAND,F-.13,.2],[ROOT-BAND,F-.07,.9],[ROOT-BAND+.09,F,.15],[ROOT-.12,F,1],[ROOT,F-.12,.6],[ROOT,X0+.12,.3],[ROOT-.12,X0,1],[IN+.12,X0,0],[IN+.02,X0+.12,.8],[IN+.02,F-.62,0]],RUST,{n:192});
    // Ribs on its inside, between the spokes.
    for(let i=0;i<48;i++){const f=A+R.STEP/4+i*R.STEP/2;k.box(there(IN-.10,f,(X0+F)/2),[1.62,.16,.10],RUST,{b:.03});}
    for(let i=0;i<R.N;i++){
      const f=A+i*R.STEP;
      // The strap over each joint, six bolts; rivets along both bands.
      k.box(there((IN+ROOT)/2,f,F-.03),[.075,.98,.60],RUST,{b:.03,wear:1});for(const a of [-.72,0,.72])for(const b of [-.40,.40])k.bolt(there((IN+ROOT)/2+a,f+b/19.6,F+.045),.085,.06,RUST,true);
      for(let j=0;j<5;j++){const g=f+(j+1)/6*R.STEP;k.bolt(there(IN+.62,g,F-.005),.095,.062);k.bolt(there(ROOT-.56,g,F-.005),.105,.068);}
      // A thin line of their light on each plate; some are out.
      if(i%5!==3){const a=.052,b=.135;k.lathe(I,[[19.52,F-.10,0],[19.52,F-.088,0],[19.60,F-.088,0],[19.60,F-.10,0]],GLOW,{n:7,from:f+a,to:f+b+.075,dice:i%7===2?.25:.8});}
      // The tooth: cast in one piece, worn bright where the claws push; a sunk field on its face.
      // (Its outline: z against the turn, y outwards.)
      const at=there(0,f,0),out=S.TOOTH.map(([a,b])=>[-b,a]);
      if(i===S.MENDED){
        // Of timber: thick boards on end, iron straps, rope.
        const lean=.262,m=at.clone().multiply(k.move(5.1,23.2,-.30)).multiply(k.move(0,0,0,-lean,0,0));for(let j=0;j<6;j++)k.box(m.clone().multiply(k.move(-1.58+j*.633,k.rnd(-.10,.06),k.rnd(-.03,.03))),[.305,1.72+k.rnd(-.05,.08),1.24],WOOD,{b:.035,long:1});
        const q=new m4().set(0,0,1,0, 1,0,0,0, 0,1,0,0, 0,0,0,1);for(const y of [-1.0,.95])bind(k,m.clone().multiply(q),1.29,1.94,y-.30,y+.30,.062);for(const y of [-1.0,.95])for(const s of [0,1]){const p=[];for(let j=0;j<=8;j++)p.push([1.98+.03*sin(j),y-.1-.11*j*(1-.2*s),.5+.22*s+.05*sin(j*1.3+s)]);k.pipe(m,p,.05,ROPE,{n:6});}
        for(const z of [-1.27,1.27])k.box(m.clone().multiply(k.move(0,0,z)),[1.92,.16,.03],RUST,{b:.015});
      }else if(i===S.BROKEN){
        // Broken off: the stump is raw and jagged.
        const l=[[-1.3,21.2],[1.5,21.2],[1.13,22.55],[.72,22.95],[.35,22.62],[-.10,23.35],[-.62,23.2],[-1.05,23.86],[-1.55,23.72]];k.plate(at,l,X0,X1,RUST,{b:.09,bare:(j,z,y)=>y>22.6?1.75:1});for(const [a,b,r] of [[23.0,.5,.28],[23.3,1.2,.22],[22.7,-.2,.2]])k.box(at.clone().multiply(k.move(X0+1+k.rnd(0,2),a,-b)).multiply(k.move(0,0,0,k.rnd(-1,1),k.rnd(-1,1),k.rnd(-1,1))),[r*1.6,r,r],RUST,{b:.06,wear:1});
      }else{
        k.plate(at,out,X0,X1,RUST,{b:.13,dice:.13+.7*((i*7)%24)/24,bare:(j,z,y)=>y>24.5?1.42:z>.5?1.38:1});
        const mid=[23.15,.30],u=there(mid[0],f+mid[1]/mid[0],F);k.box(u.clone().multiply(k.move(-.005,0,0)),[.03,.98,.52],RUST,{b:.025,wear:.6});for(const a of [-.75,.75])k.bolt(u.clone().multiply(k.move(.02,a,0)),.10,.07,RUST,true);
      }
      const u=there(23.15,f+.30/23.15,F);
      // Their numbers, cut in and gilt, on every third tooth.
      if(i%3===1&&i!==S.BROKEN&&i!==S.MENDED){const g=u.clone().multiply(k.move(.03,0,0));for(let j=0;j<=(i%4);j++)k.box(g.clone().multiply(k.move(0,-.30+.20*j,0)),[.012,.045,.27-.06*(j%2)],GOLD,{b:.008});k.box(g.clone().multiply(k.move(0,.42,.0)),[.012,.14,.045],GOLD,{b:.008});}
    }
    // Boards nailed on some teeth: his people stood there.
    for(const i of [0,1,5,9,14,18,21]){const f=A+i*R.STEP,a=there(0,f,0);const [p,q]=[S.TOOTH[3],S.TOOTH[2]],dx=q[0]-p[0],dy=q[1]-p[1],l=hypot(dx,dy);for(let j=0;j<4;j++){const s=(j+.55)/4.1,x=p[0]+.42+(dx-.42)*s,y=p[1]+dy*s;k.box(a.clone().multiply(k.move((X0+X1)/2+k.rnd(-.08,.08),x,-(y+.028))).multiply(k.move(0,0,0,-atan2(dy,dx),0,0)).multiply(k.move(0,0,0,0,k.rnd(-.02,.02),0)),[1.80,.36,.038],WOOD,{b:.012,long:0});}}
    // The spokes: two edges with rivets, a dark web between them, cross ribs; the same behind.
    for(let i=0;i<W.SPOKES;i++){
      const f=A+R.STEP/2+i*TAU/W.SPOKES,a=there(0,f,0),y0=W.HUB-.5,y1=IN+.15,ym=(y0+y1)/2,hy=(y1-y0)/2,w=W.WIDE;
      for(const s of [1,-1]){k.box(a.clone().multiply(k.move(F-.62,ym,s*(w-.31))),[.57,hy,.31],RUST,{b:.07,long:1});k.box(a.clone().multiply(k.move(X0+.68,ym,s*(w-.31))),[.28,hy,.31],RUST,{b:.06,long:1});
        for(let y=6.2;y<17.2;y+=.62)if(abs(y-10.7)>1.1&&abs(y-14.6)>.55)k.bolt(a.clone().multiply(k.move(F-.052,y,s*(w-.31))),.085,.058);}
      k.box(a.clone().multiply(k.move((X0+W.WEB)/2+.25,ym,0)),[(W.WEB-X0)/2-.27,hy,w-.55],PLATE,{b:.02,long:1});
      for(const y of [7.4,13.0,16.4])k.box(a.clone().multiply(k.move(W.WEB+.02,y,0)),[.10,.075,w-.6],PLATE,{b:.03,wear:.5});
      k.box(a.clone().multiply(k.move(W.WEB+.14,14.6,0)),[.17,.5,w-.58],RUST,{b:.05});for(const b of [-.45,0,.45])for(const c of [-.28,.28])k.bolt(a.clone().multiply(k.move(W.WEB+.30,14.6+c,b)),.075,.055,RUST,true);
      // Two of them once broke: wooden splints, tied on with rope.
      if(i===1||i===4){for(const s of [1,-1])k.box(a.clone().multiply(k.move(F-.45,14.4,s*(w+.13))).multiply(k.move(0,0,0,s*.012,0,0)),[.40,2.5,.12],WOOD,{b:.03,long:1});const q=new m4().set(0,0,1,0, 1,0,0,0, 0,1,0,0, 0,0,0,1);for(const y of [12.7,15.7])bind(k,a.clone().multiply(k.move((X0+F)/2+.1,0,0)).multiply(q),w+.25,(F-X0)/2-.12,y,y+.62);}
      // Its foot at the rim: a flange with bolts.
      k.box(a.clone().multiply(k.move(F-.16,IN-.42,0)),[.17,.44,w+.42],RUST,{b:.05});for(const b of [-1.5,-.5,.5,1.5])k.bolt(a.clone().multiply(k.move(F+.01,IN-.45,b)),.10,.07,RUST,true);
    }
    // The ring within.
    {const [a,b]=W.RING,z=F-.02;k.lathe(I,[[a,z-.5,0],[a,z-.10,.3],[a+.10,z,1],[b-.10,z,.0],[b,z-.10,1],[b,3.62,.2],[b-.1,3.5,1],[a+.1,3.5,0],[a,3.62,1],[a,z-.5,0]],RUST,{n:120});k.lathe(I,[[a+.62,z-.0,0],[a+.68,z+.045,.8],[b-.68,z+.045,.8],[b-.62,z,0]],RUST,{n:120});for(let i=0;i<72;i++)for(const r of [a+.33,b-.33])k.bolt(there(r,A+i*TAU/72,z-.003),.082,.056);}
    // The hub: a dark dome with a ring of great nuts, gilt lines, a cage with a lamp still burning in it.
    {const h=W.HUB,d=W.DOME,pr=[[h,2.4,0],[h,5.0,.2]];for(let i=1;i<=9;i++){const f=i/9*PI/2;pr.push([max(.62,h*cos(f)),5+(d-5)*sin(f),0]);}k.lathe(I,pr.reverse(),PLATE,{n:72});
      k.lathe(I,[[3.35,6.92,.2],[3.42,7.10,1],[3.98,6.86,1],[4.42,6.30,1],[4.42,5.6,.4],[4.28,5.5,0]],RUST,{n:72});for(let i=0;i<18;i++){const f=A+i*TAU/18;k.bolt(there(3.75,f,6.94).multiply(k.move(0,0,0,0,0,-.40)),.19,.15,RUST,true);}
      for(const [r,x] of [[2.72,7.42],[1.72,7.86]])k.lathe(I,[[r-.03,x+.02,0],[r,x+.06,1],[r+.05,x+.05,1],[r+.08,x-.01,0]],GOLD,{n:72});
      for(let i=0;i<12;i++){const f=A+i*TAU/12,g=there(2.22,f,7.665).multiply(k.move(0,0,0,0,0,-.36));k.box(g,[.02,.30-.12*(i%2),.045],GOLD,{b:.008});if(i%3===0)k.box(g.clone().multiply(k.move(0,.1,0)),[.02,.045,.16],GOLD,{b:.008});}
      k.lathe(I,[[.02,8.16,0],[.95,8.16,.3],[1.06,8.06,1],[1.06,7.9,.4]],RUST,{n:36});k.lathe(I,[[.02,9.06,0],[.40,9.0,.5],[.62,8.86,1],[.62,8.80,.5],[.02,8.80,0]],RUST,{n:30});for(let i=0;i<6;i++){const f=i*TAU/6;k.pipe(I,[on(.60,f,8.12),on(.74,f,8.45),on(.56,f,8.84)],.035,RUST,{n:6});}
      k.lathe(I,[[.02,8.76,0],[.30,8.72,0],[.38,8.5,0],[.30,8.24,0],[.02,8.2,0]],GLOW,{n:20,dice:.98});}
    O.wheel=k.done();}

  // ---------- THE ROD ---------- (along x: the way it goes; y up; z to its right; its place with S.out = 0 on the floor of wheel-rules.js: s, height over 0, p)
  {const k=wheelMesh(),I=k.I,E=S.END-R.REACH,T=S.TOPS,a=-9,b=E-S.HEAD+.1,x=(a+b)/2,h=(b-a)/2;
    k.box(k.move(x,T-.335,0),[h,.285,1.12],RUST,{b:.07,long:0});k.box(k.move(x,T-1.42,0),[h,.17,1.12],RUST,{b:.06,long:0});k.box(k.move(x,T-.92,0),[h,.36,.96],PLATE,{b:.02,long:0});
    // Its back is worn bright: here it runs under the rollers.
    k.box(k.move(x,T-.048,0),[h,.012,.44],STEEL,{b:.008,long:0,wear:.6});for(let s=a+.4;s<b;s+=.72)for(const z of [-.80,.80])k.bolt(k.move(s,T-.052,z,0,0,PI/2),.085,.05);
    for(let s=a+1;s<b;s+=1.9)for(const z of [-1,1]){k.box(k.move(s,T-.92,z*1.0),[.10,.36,.10],RUST,{b:.03});}for(let s=a+.3;s<b;s+=.6)for(const z of [-1,1])k.bolt(k.move(s,T-.36,z*1.12,0,-z*PI/2,0),.075,.05);
    // Its head: a cast block, an eye through it, bands, planks on it. (Its front is cut to fit the wheel's face: outline seen from above.)
    {const y0=T-2.62,y1=T-.03,s0=E-S.HEAD,sl=S.WAY[1]/S.WAY[0],end=s=>(S.ON[0]-S.FLUSH+0)/-S.WAY[0]-R.REACH+s*(S.SIDE[0]/-S.WAY[0]);const q=new m4().set(0,0,1,0, 1,0,0,0, 0,1,0,0, 0,0,0,1);
      // (plate: x1 along up; its outline (z, y) is (p, s) here.)
      const L=[[-1.6,s0],[1.6,s0],[1.6,end(1.6)],[-1.6,end(-1.6)]],up=new m4().set(0,1,0,0, 1,0,0,0, 0,0,1,0, 0,0,0,1);k.plate(up,L,y0,y1,RUST,{b:.14,bare:()=>1});
      for(const [y,w] of [[T-.55,.16],[T-2.15,.16]])for(const z of [-1,1])k.box(k.move((s0+end(0))/2,y,z*1.62),[S.HEAD/2-.3,w,.06],RUST,{b:.03});for(let i=0;i<6;i++)for(const y of [T-.55,T-2.15])for(const z of [-1,1])k.bolt(k.move(s0+.45+i*.46,y,z*1.68,0,-z*PI/2,0),.085,.06,RUST,true);
      for(const z of [-1,1]){const g=k.move((s0+end(0))/2-.1,T-1.35,z*1.60,0,-z*PI/2,0);k.lathe(g,[[.30,-.3,0],[.30,.05,.5],[.36,.12,1],[.58,.12,.6],[.66,.04,1],[.66,-.05,0]],RUST,{n:32});k.lathe(g,[[.02,-.28,0],[.32,-.28,0]],PLATE,{n:24,ao:.1});}
      for(let i=0;i<8;i++){const p=-1.36+i*.39;k.box(k.move((s0+end(p))/2+.02+k.rnd(-.05,.05),T-.012+k.rnd(-.008,.008),p,0,k.rnd(-.008,.008),0),[(end(p)-s0)/2-.12,.028,.18],WOOD,{b:.012,long:0});}
      // The post to hold on to, rope round it.
      const px=s0+.55,pz=-1.12;k.lathe(k.move(px,T,pz,0,0,PI/2),[[.02,1.42,0],[.36,1.42,.6],[.42,1.36,1],[.42,1.22,.9],[.30,1.12,.3],[.30,.10,.2],[.46,0,1]],RUST,{n:28});{const p=[];for(let i=0;i<=7*18;i++){const f=i/18*TAU;p.push([px+.345*cos(f),T+.42+i/18*.092,pz+.345*sin(f)]);}k.pipe(I,p,.048,ROPE,{n:7});p.length=0;for(let i=0;i<=14;i++){const u=i/14;p.push([px+.34+.25*u,T+.42-.36*u-.1*sin(u*PI),pz+.30*u]);}k.pipe(I,p,.045,ROPE,{n:7});}
      // Where it once was pinned: the pin is torn off, bright.
      k.bolt(k.move(end(.5)-.02,T-1.3,.5),.26,.10,STEEL,true,1);}
    O.rod=k.done();}
  // The two springs beside it: one metre of them; drawn out as the rod goes.
  {const k=wheelMesh();for(const z of [-1.46,1.46]){const p=[],n=15;for(let i=0;i<=n*16;i++){const f=i/16*TAU;p.push([i/16/n,S.TOPS-1.18+.40*sin(f),z+.34*cos(f)]);}k.pipe(k.I,p,.062,RUST,{n:7,wear:(_,f)=>.35+.5*max(0,sin(f))});}O.spring=k.done();}

  // ---------- THE CHAIN ---------- (as it hangs still: 0, 0 its middle; it goes over the wheel of the gallows and down behind)
  {const k=wheelMesh(),C=R.CHAIN,L=C.LINK,r=.205,hw=.47,hl=L/2+r-.02;
    // One link: a long ring with a stud across.
    const link=(m,i)=>{const p=[],b=hl-hw;for(let j=0;j<=10;j++)p.push([hw*cos(PI*j/10),b+hw*sin(PI*j/10),0]);for(let j=0;j<=10;j++)p.push([-hw*cos(PI*j/10),-b-hw*sin(PI*j/10),0]);
      k.pipe(m,p,q=>r*(1+.12*abs(sin(PI*((q%11)/10)))),RUST,{n:10,shut:true,dice:k.rnd(),wear:q=>{const e=abs((q%11)/10-.5);return e<.24?1:.12;}});k.pipe(m,[[-hw+.05,0,0],[-.13,0,0],[.13,0,0],[hw-.05,0,0]],q=>q===0||q===3?.19:.115,RUST,{n:8,ends:false});};
    let i=0;for(let y=C.low+hl;y<C.top+.4;y+=L,i++)link(k.move(0,y,0,k.rnd(-.03,.03),PI/4+(i%2)*PI/2+k.rnd(-.1,.1),k.rnd(-.03,.03)),i);
    // At its end a hook, and a rag of rope.
    {const p=[];for(let j=0;j<=16;j++){const f=PI/2-j/16*PI*1.45;p.push([.32*cos(f),C.low-.18+.32*sin(f)-.0,0]);}k.pipe(k.move(0,.12,0,0,-.6,0),p,q=>.13*(1-.6*q/16),RUST,{n:10,wear:q=>q/16});}
    for(const y of [C.low+3.4,C.low+11.9,C.low+20.3,C.low+27.8]){const p=[];for(let j=0;j<=5*16;j++){const f=j/16*TAU;p.push([(.61+.02*sin(f*3))*cos(f),y+j/16*.105,(.61+.02*cos(f*2))*sin(f)]);}k.pipe(k.I,p,.052,ROPE,{n:7});for(const s of [0,1.9,4]){const q=[];for(let j=0;j<=6;j++)q.push([.61*cos(s)+.06*j*cos(s)*.4,y-.12*j,.61*sin(s)+.03*j*sin(s+1)]);k.pipe(k.I,q,.03,ROPE,{n:5});}}
    // Wedges of wood driven into it.
    for(const [y,a] of [[4.55,.2],[8.95,1.4],[13.3,.3],[22.1,1.5],[26.5,.4],[30.9,1.3]])k.box(k.move(0,C.low+y,0,0,a,.10),[.74,.10,.15],WOOD,{b:.03,long:0});
    // Moss that hangs from some of them.
    for(let j=0;j<120;j++){const y=C.low+2+36*k.rnd(),e=Math.floor((y-C.low)/L);if([2,3,7,8,9,13,16,17,21].indexOf(e)<0)continue;const a=k.rnd(0,TAU),q=[],l=k.rnd(.25,.95),x=.62*cos(a),z=.62*sin(a);for(let i=0;i<=5;i++)q.push([x*(1-.02*i)+.02*sin(i*1.9+j),y-l*i/5,z*(1-.02*i)+.02*cos(i*1.4+j)]);k.pipe(k.I,q,i=>.026*(1.1-i/5),7,{n:5,ends:false});}
    O.chain=k.done();}

  // ---------- THE CLAWS ---------- (each round its own pin: x along the axle; y along it, z across)
  {const k=wheelMesh(),q=new m4().set(1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1);const pts=[[-.62,-.3],[.62,-.3],[.55,5.4],[.36,7.52],[-.30,7.62],[-.55,6.4]];k.plate(q,pts,-1.15,1.15,RUST,{b:.12,bare:(i,z,y)=>y>7?1.7:1});
    k.lathe(q,[[.02,1.42,0],[1.02,1.42,.3],[1.14,1.30,1],[1.14,-1.3,.2],[1.0,-1.42,1],[.02,-1.42,0]],RUST,{n:36});k.lathe(q,[[.02,1.56,0],[.44,1.56,1],[.52,1.42,1]],STEEL,{n:24});for(let i=0;i<8;i++)k.bolt(k.move(1.42,.76*sin(i*TAU/8),.76*cos(i*TAU/8)),.10,.07,RUST,true);
    k.box(k.move(1.16,3.0,0),[.05,2.1,.30],PLATE,{b:.02,long:1});for(let y=1.2;y<5.2;y+=.6)for(const z of [-.40,.40])k.bolt(k.move(1.15,y,z),.075,.05);O.claw=k.done();}
  {const k=wheelMesh();k.plate(k.I,[[-1.0,-1.2],[1.0,-1.2],[.62,15.6],[-.62,15.6]],-1.0,1.0,RUST,{b:.12});for(const y of [0,15])k.lathe(k.move(0,y,0),[[.02,1.34,0],[1.15,1.34,.3],[1.3,1.2,1],[1.3,-1.2,.2],[1.15,-1.34,1],[.02,-1.34,0]],RUST,{n:36});for(let y=2;y<14;y+=1.0)for(const z of [-.52,.52])k.bolt(k.move(1.0,y,z*(1-y*.022)),.10,.07);for(let y=3;y<13;y+=2.4)k.box(k.move(1.02,y+.5,0),[.05,.6,.24],PLATE,{b:.02});O.arm=k.done();}
  {const k=wheelMesh();k.plate(k.I,[[-.55,-.4],[.55,-.4],[.50,11.4],[.62,12.9],[-.05,13.7],[-.62,12.2]],-.95,.95,RUST,{b:.11,bare:(i,z,y)=>y>12.4?1.7:1});k.lathe(k.I,[[.02,1.5,0],[.8,1.5,.3],[.9,1.4,1],[.9,-1.4,.2],[.02,-1.5,0]],RUST,{n:32});for(let y=1.6;y<11;y+=.9)for(const z of [-.36,.36])k.bolt(k.move(.95,y,z),.08,.055);O.link=k.done();}

  // ---------- WHAT STANDS STILL ----------
  {const k=wheelMesh(),lay=q=>new m4().set(q.A[0],q.B[0],q.C[0],q.at[0], q.A[1],q.B[1],q.C[1],q.at[1], q.A[2],q.B[2],q.C[2],q.at[2], 0,0,0,1),MAT={rust:RUST,dark:PLATE,wood:WOOD,iron:RUST,stone:STONE};
    for(const g of S.PIECES){const m=lay(g),[a,b,c]=g.half;
      if(g.name==='deck'){// (Boards side by side, each a little otherwise; long nails.)
        const n=Math.round(a*2/.36);for(let i=0;i<n;i++){const x=-a+(i+.5)*a*2/n,w=k.rnd(-.09,.09);k.box(m.clone().multiply(k.move(x,.045+k.rnd(-.012,.010),w,k.rnd(-.012,.012),k.rnd(-.018,.018),0)),[a/n-.014,.058,c+k.rnd(-.02,.05)],WOOD,{b:.014,long:2});for(const z of [-1.1,1.1])k.bolt(m.clone().multiply(k.move(x+k.rnd(-.05,.05),.10,z,0,0,PI/2)),.028,.014,RUST);}for(const z of [-1.2,1.2])k.box(m.clone().multiply(k.move(0,-.10,z)),[a,.09,.10],WOOD,{b:.02});continue;}
      if(g.plank){const n=Math.round(c*2/.38);for(let i=0;i<n;i++){const z=-c+(i+.5)*c*2/n;k.box(m.clone().multiply(k.move(k.rnd(-.04,.04),.07+k.rnd(-.012,.010),z,0,k.rnd(-.014,.014),k.rnd(-.006,.006))),[a+k.rnd(-.02,.04),.062,c/n-.014],WOOD,{b:.014,long:0});for(const x of [-a*.72,a*.72])k.bolt(m.clone().multiply(k.move(x,.13,z+k.rnd(-.05,.05),0,0,PI/2)),.028,.014,RUST);}for(const x of [-a*.7,0,a*.7])k.box(m.clone().multiply(k.move(x,-.10,0)),[.13,.13,c],WOOD,{b:.02,long:2});continue;}
      k.box(m,g.half,MAT[g.mat],{b:g.mat==='wood'?.03:Math.min(.09,g.r*1.1),wear:g.mat==='dark'?.5:1});
      if(g.name==='rib'){for(const s of [-1,1])for(let y=-1.35;y<1.5;y+=.45)k.bolt(m.clone().multiply(k.move(0,y,s*c,0,-s*PI/2,0)),.10,.07,RUST,true);}
      if(g.name==='roofside'||g.name==='roofedge'){for(let z=-c+.3;z<c;z+=.62)for(const y of [-.32,.32])k.bolt(m.clone().multiply(k.move(a,y,z)),.085,.058);}
      if(g.name==='beam'||g.name==='strut')for(let x=-.8*(g.name==='strut'?a:c);x<=.8*(g.name==='strut'?a:c);x+=.7)for(const s of [-1,1])k.bolt(m.clone().multiply(g.name==='strut'?k.move(x,0,s*c,0,-s*PI/2,0):k.move(s*a,0,x,0,s>0?0:PI,0)),.075,.05);
      if(g.name==='block')for(const y of [-1,0,1])for(const z of [-2,-1,1,2])k.bolt(m.clone().multiply(k.move(a,y,z)),.15,.11,RUST,true);
      if(g.name==='stele'){sign(k,m.clone().multiply(k.move(a,.12,0)),1.05);k.box(m.clone().multiply(k.move(0,c*0+1.10,0)),[.17,.05,.64],STONE,{b:.03,wear:.6});}
      if(g.name==='post'||g.name==='stake')bind(k,m.clone().multiply(new m4().set(0,1,0,0, 1,0,0,0, 0,0,-1,0, 0,0,0,1)),a+.05,c+.05,g.name==='post'?-1.9:.05,g.name==='post'?-1.35:.34,.036);
      if(g.name==='arm')for(const x of [-2.6,.4])bind(k,m,b+.02,c+.02,x,x+.5,.04);
    }
    // Lanterns: at the gallows, at the shut end of the planks, over the ledge half way up.
    {const q=S.along(-10.5,1.9,0),at=[q[0],38.9,q[2]];lantern(k,k.move(...at),1.15);k.pipe(k.I,[[at[0],40.3,at[2]],[at[0]+.02,39.8,at[2]],[at[0],39.24,at[2]]],.018,ROPE,{n:5});
      k.box(k.move(1.6,S.ROOF+1.35,-10.1),[.09,1.4,.09],WOOD,{b:.02});k.box(k.move(1.6,S.ROOF+2.62,-9.82),[.06,.06,.42],WOOD,{b:.015});lantern(k,k.move(1.6,S.ROOF+2.05,-9.6),1.1);k.pipe(k.I,[[1.6,S.ROOF+2.6,-9.6],[1.6,S.ROOF+2.36,-9.6]],.016,ROPE,{n:5});
      k.box(k.move(30.6,20.42,32.6),[.06,.06,.95],WOOD,{b:.015});lantern(k,k.move(30.6,19.9,31.9),1.1);k.pipe(k.I,[[30.6,20.4,31.9],[30.6,20.2,31.9]],.016,ROPE,{n:5});}
    // Nests, where nobody comes: on the block of the claw, on the end of the gallows.
    for(const [x,y,z,r] of [[4.3,52.74,-32.2,.55],[6.0,52.74,-31.5,.42],[S.along(-10.5,-1.2,0)[0],40.80,S.along(-10.5,-1.2,0)[2],.34]])for(let i=0;i<90;i++){const a=k.rnd(0,TAU),q=r*k.rnd(.62,1),t=a+PI/2+k.rnd(-.5,.5),l=k.rnd(.14,.34)*r*1.6,h=k.rnd(0,.36)*r*(q/r);k.pipe(k.I,[[x+q*cos(a)-l*cos(t),y+h+k.rnd(-.02,.03),z+q*sin(a)-l*sin(t)],[x+q*cos(a),y+h+.03,z+q*sin(a)],[x+q*cos(a)+l*cos(t),y+h+k.rnd(-.03,.05),z+q*sin(a)+l*sin(t)]],.011,WOOD,{n:4,ends:false});}
    // Their signs on the way to the door: cut black stones in the rock.
    for(let i=0;i<4;i++){const z=17.6+i*3.05,m=k.move(max(face(S.ROOF+1.1,z),face(S.ROOF+2.4,z),face(S.ROOF+1.75,z-.5),face(S.ROOF+1.75,z+.5))-.34,S.ROOF+1.75,z,k.rnd(-.03,.03),0,0);k.box(m,[.42,.98,.66],STONE,{b:.05,wear:.6,cut:.7});sign(k,m.clone().multiply(k.move(.42,.16,0)),.92);}
    // The wheel the chain runs over, at the end of the gallows' arm.
    {const C=R.CHAIN,m=new m4().set(S.WAY[0],0,S.SIDE[0],C.x, 0,1,0,C.top+.1, S.WAY[1],0,S.SIDE[1],C.z, 0,0,0,1).multiply(k.move(0,0,-.86));k.lathe(m,[[.2,.24,0],[.78,.24,.3],[.95,.34,1],[1.02,.34,1],[.74,.10,.6],[.74,-.10,.6],[1.02,-.34,1],[.95,-.34,1],[.78,-.24,.3],[.2,-.24,0]],RUST,{n:40});k.lathe(m,[[.02,.44,0],[.16,.44,1],[.22,.38,1],[.22,-.44,.3]],STEEL,{n:18});for(const s of [-1,1])k.box(m.clone().multiply(k.move(s*.46,.42,0)),[.05,.62,.17],RUST,{b:.02});}
    // Rollers at the mouth of the sleeve, the flange its springs push on.
    {const m=lay(S.PIECES.find(q=>q.name==='sleeve')),e=6.6;for(const z of [-1.46,1.46])k.lathe(m.clone().multiply(k.move(e+.10,S.TOPS-1.18-33.9,z)),[[.10,.06,0],[.46,.06,1],[.54,-.02,1],[.54,-.12,0]],RUST,{n:26});for(const s of [-1,1])k.lathe(m.clone().multiply(k.move(e+.22,.4,s*1.30)).multiply(k.move(0,0,0,0,0,PI/2)),[[.02,.72,0],[.13,.72,1],[.17,.68,1],[.17,-.68,.8],[.13,-.72,1],[.02,-.72,0]],STEEL,{n:20});
      // Pipes along its side, mended with cloth and wire.
      for(const [y,r] of [[-.9,.13],[-.55,.08]]){const p=[];for(let i=0;i<=24;i++){const x=-6.4+i*.54;p.push([x,y+.02*sin(i*1.7),1.98+.02*cos(i)]);}k.pipe(m,p,r,RUST,{n:12});for(const i of [5,14,20])k.pipe(m,[[p[i][0]-.16,p[i][1],p[i][2]],[p[i][0]+.16,p[i][1],p[i][2]]],r*1.35,RUST,{n:12});}}
    // What the wheel turns on: a thick axle, a bearing on four feet, bolted to the rock.
    {const [,y,z]=R.AXLE,m=k.move(0,y,z);k.lathe(m,[[2.2,2.4,.3],[2.2,-3,0]],STEEL,{n:48});k.lathe(m,[[2.25,2.3,0],[3.3,2.3,.3],[3.5,2.1,1],[3.5,.6,.2],[3.3,.4,1],[2.2,.4,0]],RUST,{n:64});for(let i=0;i<16;i++)k.bolt(k.move(2.3,y+2.86*sin(i*TAU/16),z+2.86*cos(i*TAU/16)),.17,.13,RUST,true);
      for(let i=0;i<4;i++){const f=PI/4+i*PI/2,g=new m4().set(1,0,0,1.15, 0,sin(f),-cos(f),y+sin(f)*6.3, 0,cos(f),sin(f),z+cos(f)*6.3, 0,0,0,1);k.box(g,[.62,3.6,.9],RUST,{b:.09,long:1});k.box(g.clone().multiply(k.move(.62,0,0)),[.06,3.2,.34],PLATE,{b:.03,long:1});k.box(g.clone().multiply(k.move(-.7,3.5,0)),[1.5,.9,1.4],RUST,{b:.12});for(const a of [-.9,.9])k.bolt(g.clone().multiply(k.move(.8,3.5,a)),.2,.15,RUST,true);}}
    // The door: jambs and an arch of cut black stone, their signs in gold; a step.
    {const D=door||S.DOOR,n=D.n,m=new m4().set(n[0],0,-n[1],D.x, 0,1,0,D.y, n[1],0,n[0],D.z, 0,0,0,1),w=D.w;for(const s of [-1,1]){for(let i=0;i<4;i++)k.box(m.clone().multiply(k.move(.28+k.rnd(-.03,.03),.30+i*.545,s*(w+.36))),[.55,.262,.40],STONE,{b:.05,wear:.5});k.box(m.clone().multiply(k.move(.86,1.15,s*(w+.36))),[.02,.80,.035],GOLD,{b:.008});for(const y of [.62,1.1,1.62])k.box(m.clone().multiply(k.move(.86,y,s*(w+.36))),[.02,.035,.17],GOLD,{b:.008});}
      for(let i=0;i<7;i++){const f=PI*(i+.5)/7,r=w+.40;k.box(m.clone().multiply(k.move(.30,2.12+r*sin(f),-r*cos(f),PI/2-f+PI/2-PI/2,0,0)),[.58,.42,.36],STONE,{b:.05,wear:.5});if(i%2)k.box(m.clone().multiply(k.move(.90,2.12+r*sin(f),-r*cos(f),PI/2-f,0,0)),[.02,.16,.05],GOLD,{b:.008});}
      k.box(m.clone().multiply(k.move(.1,-.06,0)),[.9,.09,w+.1],STONE,{b:.04,wear:.8});
      // The great lantern: on an arm out of the rock over the door; it is seen from the foot of the chain.
      k.box(m.clone().multiply(k.move(1.9,5.35,0)),[2.75,.15,.15],WOOD,{b:.03,long:0});k.box(m.clone().multiply(k.move(1.0,4.55,0,0,0,.72)),[1.25,.11,.11],WOOD,{b:.03,long:0});bind(k,m.clone().multiply(k.move(0,5.35,0)),.17,.17,4.1,4.5,.035);
      {const g=m.clone().multiply(k.move(4.3,3.55,0));k.pipe(g,[[0,1.62,0],[.01,1.2,.02],[0,.85,0]],.035,RUST,{n:7});k.lathe(g.clone().multiply(k.move(0,0,0,0,0,PI/2)),[[.02,.88,0],[.16,.82,.6],[.50,.60,1],[.54,.52,1],[.02,.50,0]],RUST,{n:8});k.lathe(g.clone().multiply(k.move(0,0,0,0,0,PI/2)),[[.02,-.50,0],[.46,-.50,1],[.42,-.62,1],[.02,-.70,0]],RUST,{n:8});k.lathe(g.clone().multiply(k.move(0,0,0,0,0,PI/2)),[[.02,.50,0],[.36,.50,0],[.36,-.50,0],[.02,-.50,0]],GLOW,{n:8,dice:1});for(let i=0;i<8;i++){const f=i*TAU/8;k.pipe(g,[[.41*cos(f),-.52,.41*sin(f)],[.43*cos(f),0,.43*sin(f)],[.41*cos(f),.54,.41*sin(f)]],.028,RUST,{n:5});}for(const y of [-.18,.18])k.pipe(g,Array.from({length:16},(_,i)=>[.43*cos(i*TAU/16),y,.43*sin(i*TAU/16)]),.022,RUST,{n:5,shut:true});}
      // Inside: a warm wall far in, two lanterns.
      k.box(m.clone().multiply(k.move(-4.1,1.5,0)),[.05,1.7,1.35],GLOW,{b:.02,dice:.62,cut:.5});for(const s of [-1,1]){const g=m.clone().multiply(k.move(-.7,2.05,s*(w-.22)));k.box(g,[.13,.19,.13],GLOW,{b:.03,dice:.98});k.box(g.clone().multiply(k.move(0,.23,0)),[.18,.05,.18],RUST,{b:.02});k.box(g.clone().multiply(k.move(0,-.22,0)),[.17,.035,.17],RUST,{b:.02});}}
    O.still=k.done();}
  return O;
}
