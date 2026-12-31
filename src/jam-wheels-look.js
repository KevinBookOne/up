'use strict';
// HOW THE JAMMED WHEELS LOOK (jam-wheels.js): a ring of old bronze round a dark well in his armour; in it wheels of black oak, each of many pieces, held by iron hoops, straps and nails, their teeth shod with iron; behind them, deep down, others of iron that turn too. Where they bite, broken shafts of older sticks still hang in the ring. (Surfaces: old-kit.js.)
// jamForms.build(wheels, mirror): the whole form (Node, too): {b: oldKit's bag, BONES, BACK: the iron wheels behind}. jamLook(scene, level, c): one train: view(dt, matrix or null, sticks as jam-wheels.js tells them, clock), gone(), free().
const jamForms=(()=>{
  const {sin,cos,abs,min,max,PI,hypot,floor,round}=Math,TAU=2*PI,SLOTS=6,FIRST=6;// bones: 0: what stands still, 1..3: the wheels, 4, 5: those behind, then two for each stick
  const K=()=>oldKit,A=.95;// (a stick's length: stickRules.LENGTH)
  // Its points from number n on are pushed about: f(p, n): place and way out, changed in place.
  const bend=(b,n,f)=>{for(let i=n;i<b.P.length;i+=3){const p=b.P.slice(i,i+3),q=b.N.slice(i,i+3);f(p,q);const l=hypot(...q)||1;for(let j=0;j<3;j++){b.P[i+j]=p[j];b.N[i+j]=q[j]/l;}}};
  const spin=(b,n,a)=>{const c=cos(a),s=sin(a);bend(b,n,(p,q)=>{for(const v of [p,q]){const x=v[0],y=v[1];v[0]=c*x-s*y;v[1]=s*x+c*y;}});};
  function wheel(b,w,seed){
    const k=K(),{S,X,Y,Z,hash}=k,R=jamRules,F=R.FRONT,B=R.BACK,D=F-B,h=(i,n=0)=>hash(i,seed,n),oak=(i,wear=.4,open=.9,moss=.12)=>[h(i,1),open,wear,moss],put=(a,f)=>{const n=b.P.length;f();spin(b,n,a);};
    const mid=w.root-R.RIM/2,parts=w.N/2;
    // The ring: pieces of oak, two teeth long, their joints under a strap.
    for(let i=0;i<parts;i++){const a0=(i-.25)/parts*TAU,a1=(i+.75)/parts*TAU-.012/mid,l=[];for(let j=0;j<=5;j++){const a=a0+(a1-a0)*j/5;l.push([cos(a)*mid,sin(a)*mid,(F+B)/2+(h(i,4)-.5)*.018]);}const W=R.RIM/2,H=D/2,q=.03;k.sweep(b,l,[[-W+q,-H],[W-q,-H],[W,-H+q],[W,H-q],[W-q,H],[-W+q,H],[-W,H-q],[-W,-H+q]],Z,S.WOOD,oak(i,.12+.26*h(i,2),.95));
      put(a0-.006/mid,()=>{k.box(b,[mid,0,F+.012],X,Y,Z,R.RIM*.60,.15,.034,S.IRON,[h(i,5),.95,.55,.15],{chip:.05,seed:i+seed});for(const s of [-1,1])k.dome(b,[mid+s*R.RIM*.19,(h(i,s+9)-.5)*.03,F+.028],Z,.030,.022,S.IRON,[h(i,6),.95,.4,.1]);});}
    // Two iron hoops round it.
    for(const [r,wd] of [[w.root-.035,.055],[w.root-R.RIM+.035,.05]]){const n=b.P.length/3;k.turned(b,[0,0,0],Z,[[r+wd/2,F-.02,1],[r+wd/2,F+.024,1],[r-wd/2,F+.024,1],[r-wd/2,F-.02,1]],w.N*4,S.IRON,[.30,.95,.52,.1],{wob:.004,seed});for(let i=n;i<b.P.length/3;i++)b.Q[i*4+2]=.13;/* (as if far from its edge: not rubbed bright all over) */}
    // The teeth: blocks of oak, narrower outwards; most still have their iron shoe.
    for(let i=0;i<w.N;i++){const a=i/w.N*TAU-PI/2,r0=w.root-.05,H=w.tip-r0,wear=h(i,20),low=wear>.90?.05:wear>.8?.02:0,shoe=h(i,21)<.78&&!low;
      put(a,()=>{const n=b.P.length;k.box(b,[0,r0+(H-low)/2,(F+B)/2],X,Y,Z,R.WIDTH*2,H-low,D-.02-.03*h(i,22),S.WOOD,oak(i+40,shoe?.26:.10,.95,.05),{chip:shoe?.05:.22,bev:.022,seed:i*3+seed});
        if(shoe){k.box(b,[0,w.tip-.004,(F+B)/2+.02],X,Y,Z,.262,.030,D-.12,S.IRON,[h(i,23),1,.38+.3*h(i,24),0],{chip:.06,bev:.006,seed:i+7});
          // (Its cheeks, bright where tooth grinds on tooth.)
          for(const s of [-1,1])k.box(b,[s*(R.WIDTH+.006),w.tip-.13,(F+B)/2+.02],X,Y,Z,.016,.25,D-.12,S.IRON,[h(i,25+s),1,.2,0],{chip:.04,bev:.004,seed:i+s+9});
          for(const z of [F-.15,B+.2])k.dome(b,[0,w.tip+.010,z],Y,.026,.020,S.IRON,[h(i,27),1,.3,0]);}
        k.dome(b,[0,w.root+.06,F-.012],Z,.024,.02,S.IRON,[h(i,28),.9,.6,0]);
        bend(b,n,(p,q)=>{const s=1-R.SLOPE*(p[1]-w.R)/R.WIDTH;p[0]*=s;if(abs(q[0])>.5)q[1]+=R.SLOPE*abs(q[0]);});});}
    // The boards behind the arms; behind them it is dark.
    {const r=w.root-R.RIM+.03,wd=.27,n=floor(r/wd);for(let i=-n;i<=n;i++){const y=i*wd,x=Math.sqrt(max(0,r*r-(abs(y)+wd/2)**2))+.04;if(x<.2)continue;const gone=h(i+90,2)>.93;if(gone)continue;k.beam(b,[-x,y,F-R.WEB-.03+(h(i,30)-.5)*.02],[x,y+(h(i,31)-.5)*.02,F-R.WEB-.03+(h(i,32)-.5)*.02],wd-.012-.02*h(i,33),.05,Z,S.WOOD,[h(i,34)*.55,.62,.30,.28]);}
      k.turned(b,[0,0,0],Z,[[r+.1,F-R.WEB-.10,1],[0,F-R.WEB-.10,1]],24,S.DARK,[.1,.25,.6,0]);}
    // The arms, their straps.
    for(let i=0;i<w.arms;i++)put(i/w.arms*TAU,()=>{const r1=w.root-R.RIM+.05;k.beam(b,[.2,0,F-R.ARMS-.16],[r1,0,F-R.ARMS-.16],R.ARM*2-.02,.32,Z,S.WOOD,oak(i+70,.20,.85));
      k.box(b,[r1-.02,0,F-.035],X,Y,Z,.36,.12,.05,S.IRON,[h(i,40),.95,.5,.1],{chip:.05,seed:i});for(const s of [-.12,.11])k.dome(b,[r1-.02+s,0,F-.012],Z,.028,.022,S.IRON,[h(i,41),.95,.4,0]);
      k.box(b,[R.HUB+.10,0,F-R.ARMS+.006],X,Y,Z,.34,.24,.036,S.IRON,[h(i,42),.9,.55,.1],{chip:.05,seed:i+4});for(const s of [-1,1])k.dome(b,[R.HUB+.16,s*.07,F-R.ARMS+.022],Z,.026,.02,S.IRON,[h(i,43),.9,.4,0]);});
    // The iron in the middle, its bolts, the square end of the axle, wedged fast.
    k.turned(b,[0,0,0],Z,[[R.HUB,F-R.WEB,1],[R.HUB,F+.005,1],[R.HUB-.03,F+.03],[.31,F+.035,1],[.29,F+R.HUBZ-.03],[.26,F+R.HUBZ,1],[0,F+R.HUBZ,1]],28,S.IRON,[.35,.95,.55,.15],{wob:.02,seed});
    for(let i=0;i<8;i++){const a=i/8*TAU+.2;k.dome(b,[cos(a)*.365,sin(a)*.365,F+.03],Z,.036,.034,S.IRON,[h(i,50),.95,.45,0],6);}
    k.box(b,[0,0,F+R.HUBZ+.03],X,Y,Z,.24,.24,.14,S.IRON,[.7,1,.3,0],{chip:.08,bev:.02,seed});for(const [x,y] of [[.15,0],[-.15,0],[0,.15],[0,-.15]])k.box(b,[x,y,F+R.HUBZ+.012],X,Y,Z,x?.05:.17,x?.17:.05,.05,S.IRON,[.2,1,.7,0],{seed:x*9+y*5+seed});
  }
  // One of those behind: cast iron, dark, seen only through the gap.
  function behind(b,q){const k=K(),{S,X,Y,Z}=k,H=.17;k.turned(b,[0,0,0],Z,[[q.r,-H,1],[q.r,H,1],[q.r-.5,H,1],[q.r-.5,-H,1]],64,S.DARK,[.5,.5,.42,0]);for(let i=0;i<q.n;i++){const n=b.P.length;k.box(b,[0,q.r+.10,0],X,Y,Z,.20,.24,H*2-.02,S.DARK,[(i*.37)%1,.55,.25,0],{chip:.08,seed:i});spin(b,n,i/q.n*TAU);}}
  // ---------- the ring round them ----------
  function ring(b,W,M,round_,seed,STRUTS=[]){
    const k=K(),{S,Z,hash,v,f}=k,R=jamRules,g=(x,y)=>{const e=.01,a=round_(x+e,y)-round_(x-e,y),c=round_(x,y+e)-round_(x,y-e),l=hypot(a,c)||1;return [a/l,c/l,l/(2*e)];},to=(p,c)=>{for(let i=0;i<5;i++){const q=g(...p),d=(c-round_(...p))/max(.4,q[2]);p=[p[0]+q[0]*d,p[1]+q[1]*d];}return p;};
    // The line of its inner edge, once round, STEP m from place to place.
    const STEP=.12,L=[];let p=to([W[0].x-W[0].tip-R.GAP,W[0].y],R.GAP);const p0=p;for(let i=0;i<900;i++){L.push(p);const q=g(...p);p=to([p[0]-q[1]*STEP,p[1]+q[0]*STEP],R.GAP);if(i>20&&hypot(p[0]-p0[0],p[1]-p0[1])<STEP*.8)break;}
    // Its shape from inside to outside: [how far out, how high, how far from an edge, hard]: worn bright along its edges.
    const H=R.HIGH,Q=[[0,-1.05,.3],[0,-.45,.3],[0,-.06,.05,1],[.035,.05,.02,1],[.10,H,.04,1],[.33,H+.012,.30],[.58,H,.06,1],[.615,.055,.02,1],[.675,.055,.02,1],[.70,H-.02,.03,1],[.84,H-.012,.25],[.95,H-.03,.05,1],[1.0,.02,.02,1],[1.0,-.45,.3],[1.0,-5.0,.3]];
    const ways=L.map(s=>{const o=[s];let c=s;for(let i=1;i<Q.length;i++){const n=max(1,Math.ceil((Q[i][0]-Q[i-1][0])/.08));for(let j=1;j<=n;j++)c=to(c,R.GAP+Q[i-1][0]+(Q[i][0]-Q[i-1][0])*j/n);o.push(c);}return o;}),out=L.map(s=>g(...s));
    // (Cast in pieces: each has its own tone; between two a joint.)
    const n=L.length,PIECE=round(2.3/STEP);let run=0;
    for(let i=0;i<n;i++){const j=(i+1)%n,part=floor(i/PIECE),joint=i%PIECE===0&&i+PIECE*.5<n,t=[hash(part,seed,1),1,.36+.22*hash(part,seed,2),.30],u=joint?.10:0;
      for(let m=0;m<Q.length-1;m++){const [a0,z0,e0,h0]=Q[m],[a1,z1,e1,h1]=Q[m+1],dz=z1-z0,da=a1-a0,dl=hypot(dz,da),N=i=>[out[i][0]*-dz/dl,out[i][1]*-dz/dl,da/dl];
        const q=[[i,m,z0,e0],[i,m+1,z1,e1],[j,m,z0,e0],[j,m+1,z1,e1]].map(([s,w,z,e],y)=>{const c=ways[s][w],o=y<2?u:0;return v(b,[c[0]+(ways[j][w][0]-c[0])*o,c[1]+(ways[j][w][1]-c[1])*o,z],N(s),[a0+(y%2)*(a1-a0)+z,run+(y>1?STEP:0),y<2&&joint?.01:e,S.BRONZE],z<-.4?[t[0],.30,.7,.05]:z<0&&w<3?[t[0],.6,.6,.05]:t);});f(b,q[0],q[2],q[1]);f(b,q[1],q[2],q[3]);}run+=STEP;}
    // Rivets; here and there an iron cleat over a joint.
    let far=0;for(let i=0;i<n;i++){far+=STEP;const c=ways[i][10],o=hash(i,seed,7);if(far>.40){far=0;if(o>.05)k.dome(b,[c[0],c[1],H-.03],Z,.050,.042,S.BRONZE,[o,1,.36,.1],8);}
      if(i%PIECE===0&&i+PIECE*.5<n){const a=ways[i][5],x=[-out[i][1],out[i][0],0],y=[out[i][0],out[i][1],0];k.box(b,[a[0],a[1],H+.022],x,y,Z,.30,.40,.040,S.IRON,[hash(i,seed,8),1,.52,.15],{chip:.07,seed:i});for(const [s,q] of [[-1,-1],[1,-1],[-1,1],[1,1]])k.dome(b,[a[0]+x[0]*s*.10+y[0]*q*.13,a[1]+x[1]*s*.10+y[1]*q*.13,H+.040],Z,.030,.026,S.IRON,[hash(i+s*3+q,seed,9),1,.4,.1]);}}
    // The struts that bear it: bronze, cast, with iron bands; into his rock.
    STRUTS.forEach(([a,c],i)=>{const u=k.unit(k.sub(c,a)),w=R.STRUT*1.76;k.beam(b,a,c,w,w,Z,S.BRONZE,[hash(i,seed,21),.75,.5,.2]);for(const [t,l] of [[.34,.16],[2.0,.13]])k.beam(b,k.add(a,u,t),k.add(a,u,t+l),w+.07,w+.07,Z,S.IRON,[hash(i,seed,22+t),1,.5,.15]);});
    // The bottom of the well.
    for(const w of W)k.turned(b,[w.x,w.y,-1.0],Z,[[w.tip+R.GAP+.25,0,1],[w.tip-.6,.02],[0,.02,1]],30,S.DARK,[.2,.32,.55,.0]);
    // The bearer over the last wheel: an old beam, held by two irons.
    {const l=W[W.length-1],y=l.y+l.tip+R.BEAM.up,B=R.BEAM,x=l.x,z=R.HIGH+B.z/2-.02;k.beam(b,[x-B.w,y,z],[x+B.w,y+.015,z],B.h*2,B.z+.04,Z,S.WOOD,[.72,.97,.30,.35]);for(const s of [-.72,.70]){k.box(b,[x+s,y,R.HIGH+B.z+.012],k.X,k.Y,Z,.15,B.h*2+.30,.035,S.IRON,[.4+s*.2,1,.55,.15],{chip:.05,seed:5});for(const u of [-1,1]){k.box(b,[x+s,y+u*(B.h+.075),R.HIGH+.13],k.X,k.Y,Z,.15,.13,.27,S.IRON,[.5,1,.55,.15],{seed:8+u});k.dome(b,[x+s,y+u*(B.h+.08),R.HIGH+B.z+.03],Z,.036,.03,S.IRON,[.6,1,.4,0]);}}}
    // Where they bite: what is left of older sticks: broken shafts that hang in the ring, a rag of rope.
    M.forEach((m,i)=>{for(let s=0;s<3;s++){const side=s===2?-1:1,q=to([m.x+m.cx*side*(1.5+.2*s),m.y+m.cy*side*(1.5+.2*s)],R.GAP+.03),a=hash(s,i,seed+11)-.5,e=[-m.cx*side*.55+cos(m.b)*a*.7,-m.cy*side*.55+sin(m.b)*a*.7-.1,.40+.35*hash(s,i,3)],l=.34+.30*hash(s,i,5),u=k.unit(e),x=(s-1)*.13,c=[q[0]-m.cy*x,q[1]+m.cx*x,.02],at=d=>k.add(c,u,d);
        k.rod(b,[at(-.25),at(l*.5),at(l)],.034,8,S.WOOD,[hash(s,i,12)*.4+.5,1,.45,.1]);for(let j=0;j<4;j++){const g=j*1.7,w=k.add(at(l-.02),k.unit(k.cross(u,[sin(g),cos(g),.3])),.016);k.rod(b,[w,k.add(w,u,.07+.09*hash(j,s,i))],d=>.013*(1-d*.85),4,S.WOOD,[.95,1,.05,0]);}
        if(s<2){for(let j=0;j<4;j++)k.loop(b,at(.10+j*.034),k.unit(k.cross(u,Z)),k.unit(k.cross(u,k.cross(u,Z))),.047,.047,.018,S.ROPE,[.4+.1*j,.95,.4,.1],9,5);
          const r0=at(.12),r=[r0];for(let j=1;j<7;j++)r.push([r0[0]+.05*sin(j*1.3+s),r0[1]-j*.13,r0[2]+.03+.035*cos(j*1.7)]);k.rod(b,r,t=>.018-.006*t,6,S.ROPE,[.5,.95,.4,.1]);}}});
  }
  // ---------- a stick, in two halves: each seen from where it broke; its long way is z ----------
  function stick(b,bone){
    const k=K(),{S,X,Y,Z}=k,h=A/2,r=.040,ash=[.93,1,.12,0],red=[.4,1,.85,0];
    b.bone=bone;k.rod(b,[[0,0,-h],[0,0,-h*.5],[0,0,-.02]],t=>r*(.94+.06*t),10,S.WOOD,ash);for(let j=0;j<9;j++)k.loop(b,[0,0,-h+.05+j*.018],X,Y,r+.006,r+.006,.012,S.CLOTH,red,10,5);k.loop(b,[0,0,-h+.02],X,Y,r+.012,r+.012,.020,S.ROPE,[.5,1,.3,0],10,6);
    for(let j=0;j<6;j++){const a=j/6*TAU,l=.05+.13*((j*.61)%1);k.rod(b,[[cos(a)*r*.62,sin(a)*r*.62,-.05],[cos(a)*r*.55,sin(a)*r*.55,l]],t=>.0135*(1-.9*t),5,S.WOOD,[1,1,0,0]);}
    b.bone=bone+1;k.rod(b,[[0,0,.02],[0,0,h-.22]],r,10,S.WOOD,ash);for(let j=0;j<5;j++){const a=j/5*TAU+.5,l=.05+.11*((j*.37+.2)%1);k.rod(b,[[cos(a)*r*.62,sin(a)*r*.62,.05],[cos(a)*r*.55,sin(a)*r*.55,-l]],t=>.0135*(1-.9*t),5,S.WOOD,[1,1,0,0]);}
    k.turned(b,[0,0,0],Z,[[r,h-.30,1],[r+.010,h-.29,1],[r+.010,h-.22,1],[.056,h-.17],[.042,h-.10],[0,h]],6,S.IRON,[.6,1,.2,0]);b.bone=0;
  }
  function build(n,mirror){
    const {W,M}=jamRules.train(n,mirror),X=jamWork({wheels:n,mirror}),b=oldKit.bag(),BACK=[];b.bone=0;ring(b,W,M,X.round,3+n,X.STRUTS);
    W.forEach((w,i)=>{b.bone=1+i;wheel(b,w,17+i*31);});
    // (Behind: one a little larger than the great wheel, one behind the last.)
    for(const [i,k] of [[0,.13],[n-1,.17]]){const w=W[i],r=w.tip+k-.10;BACK.push({at:[w.x,w.y,-.72],r,n:round(TAU*r/.62),dir:-w.dir*.55/r});b.bone=4+BACK.length-1;behind(b,BACK[BACK.length-1]);}
    for(let i=0;i<SLOTS;i++)stick(b,FIRST+i*2);
    return {b,BONES:FIRST+SLOTS*2,BACK};
  }
  return {SLOTS,FIRST,build,wheel,ring,stick,behind,spin};
})();

function jamLook(scene,level,c){
  const {sin,cos,min,max,hypot,exp}=Math,J=jamForms,key=c.n.wheels+'/'+c.n.mirror,keep=jamLook.kept||(jamLook.kept={}),F=keep[key]||(keep[key]=J.build(c.n.wheels,c.n.mirror)),kit=jamLook.kit||(jamLook.kit=oldKit.skin({bones:F.BONES,ropes:1,name:'the wheels'})),geo=F.geo||(F.geo=kit.geometry(F.b)),own=kit.uniforms(),H=kit.hang(scene,level,geo,own),/* (Their oak is black with age and grease; the wood of a stick (open: 1) is not: one sees from afar what holds them.) */B=own.bones.value,V=THREE.Vector3,M=new THREE.Matrix4(),q=new THREE.Quaternion(),z=new V(0,0,1),d=new V(),at=new V(),turn=new THREE.Quaternion(),axis=new V(),K=1/c.k,small=new V(K,K,K),h=stickRules.LENGTH/2,none=new THREE.Matrix4().makeScale(0,0,0);
  H.mesh.material.fragmentShader=H.mesh.material.fragmentShader.replace('float split=smoothstep(.40,.33,f1.a)','a=open<.99?a*vec3(.42,.38,.36):mix(a,vec3(.62,.46,.26)*(.55+.75*f),.8);float split=smoothstep(.40,.33,f1.a)').replace('if(vT.z>.6)col=mix(vec3(.030,.010,.008),vec3(.125,.034,.022)','if(vT.z>.6)col=mix(vec3(.10,.018,.012),vec3(.46,.075,.045)');
  return {H,own,
    view(dt,A,l,clock){
      H.put(A);if(!A)return;const C=c.C,T=C.st==='held'&&C.sticks.length?max(...C.sticks.map(k=>k.T/c.n.holds)):0;
      // (They strain: a trembling, more and more.)
      const shake=C.st==='held'?(.0015+.006*T*T)*sin(clock*61+2*sin(clock*17)):0;
      c.W.W.forEach((w,i)=>B[1+i].makeTranslation(w.x,w.y,0).multiply(M.makeRotationZ(C.a[i]+w.dir*shake/w.R)));for(let i=c.W.W.length;i<3;i++)B[1+i].copy(none);
      const s=C.s+C.g+C.e;F.BACK.forEach((w,i)=>B[4+i].makeTranslation(...w.at).multiply(M.makeRotationZ(w.dir*s)));
      for(let i=0;i<J.SLOTS;i++){const k=l[i],a=B[J.FIRST+i*2],b=B[J.FIRST+i*2+1];if(!k){a.copy(none);b.copy(none);continue;}
        d.set(...k.d).normalize();q.setFromUnitVectors(z,d);
        if(k.half===2){a.copy(none);at.set(...k.mid).addScaledVector(d,-h*.5*K);b.compose(at,q,small);continue;}
        at.set(...k.tail).addScaledVector(d,h*K);if(k.half===1){a.compose(at,q,small);b.copy(none);continue;}
        // (Bent where it will break: its two halves turn against each other.)
        const w=k.bend+shake*3;axis.set(d.y,-d.x,0);if(axis.lengthSq()<1e-4)axis.set(1,0,0);axis.normalize();a.makeRotationFromQuaternion(turn.setFromAxisAngle(axis,-w*.55).multiply(q)).scale(small).setPosition(at);b.makeRotationFromQuaternion(turn.setFromAxisAngle(axis,w*.45).multiply(q)).scale(small).setPosition(at);}
    },
    gone(){H.put(null);},free(){scene.remove(H.mesh);}};
}
if(typeof module!=='undefined')module.exports={jamForms,jamLook};
