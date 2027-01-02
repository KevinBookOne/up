'use strict';
// MORE for his legs and feet: two old wounds of the war, and what ten thousand years of wind, rain and walking did to them since. The left leg: a crater on the thigh, what fell out of it caught
// beside the knee, a bastion of ledges down the outside of the shin. The right leg: a cliff in columns with a corner shot away, over broken stairs; a crag beside the knee; a shin split down to the ankle.
// Feet: terraces, talus, earth pushed up by the toes. The ledges follow each other from the foot to the hip: who climbs him can rest on each and see the next. The front of both knees stays free (tech.js).
{const all=()=>{   // (KEEP: all: its own text, for kept.js and the workers)
giantMore.push({name:'legs',seed:101,rocks({ground,stone,tree,Z}){
  const {sin,cos,PI,abs,max,min,hypot,floor}=Math,D=PI/180,Y=[0,1,0],SHAPE=[giantShapes(Z,-1),0,giantShapes(Z,1)];let group='',luck=1;
  // Each group has a chance of its own, so that a change to one never moves another; its name also tells a check whose a stone is.
  const go=(name,n=1)=>{group=name;luck=[...name].reduce((s,c)=>s*31+c.charCodeAt(0)|0,n*7919);},rnd=(a=0,b=1)=>{luck=luck+0x6D2B79F5|0;let t=Math.imul(luck^luck>>>15,1|luck);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],unit=a=>{const l=hypot(...a);return a.map(v=>v/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,k)=>a+(b-a)*k,round0=Math.round;
  // ---------- his skin as giantShapes plans it (true to 5 units; to ask ground() everywhere would take seconds) ----------
  const inside=(o,[x,y,z])=>{if(o.sole!==undefined&&y<o.sole)return 1;if(o.rock){const [a,b,c]=o.rock,[h,i,j]=o.half,e=o.corner||4;return abs((x-a)/h)**e+abs((y-b)/i)**e+abs((z-c)/j)**e-1;}
    const v=o.tube==='down'?-y:z,w=o.tube==='down'?z:y,R=o.ring;if(v<R[0][0]||v>R[R.length-1][0])return 1;let i=1;while(i<R.length-1&&v>R[i][0])i++;const a=R[i-1],b=R[i],k=(v-a[0])/(b[0]-a[0]),s=k*k*(3-2*k),q=a.map((c,j)=>mix(c,b[j],j?s:k));return abs((x-q[1])/q[3])**q[5]+abs((w-q[2])/q[4])**q[5]-1;};
  const skin=(part,from,dir)=>{const S=SHAPE[part.endsWith('L')?2:0][part.slice(0,-1)],at=t=>plus(from,dir,t);let t=0,hit;while(t<200&&!(hit=S.find(o=>inside(o,at(t))<0)))t+=2;if(!hit)return null;for(let i=0,h=1;i<4;i++,h/=2)t+=inside(hit,at(t-h))<0?-h:0;
    const p=at(t),f=inside(hit,p),n=unit([0,1,2].map(i=>inside(hit,p.map((v,j)=>v+(i===j?.4:0)))-f+1e-9));return {p,n:dot(n,dir)<0?n:dir.map(v=>-v)};};
  // Round a limb: a: degrees, 0 his front, 90 his left; y: along it; z: where its middle is.
  const dir=a=>[sin(a*D),0,cos(a*D)],round=(part,a,y,z=0)=>{const d=dir(a),s=skin(part,[d[0]*130,y,d[2]*130+z],[-d[0],0,-d[2]]);return s||{p:[d[0]*50,y,d[2]*50+z],n:d};};
  // The same, felt for real, where one piece alone has to fit.
  const real=(part,a,y)=>{const d=dir(a);return ground(part,[d[0]*140,y,d[2]*140],[-d[0],0,-d[2]])||round(part,a,y);};
  const frame=(n,roll=0,up=Y)=>{const N=unit(n),V=unit(plus(up,N,-dot(N,up))),U=cross(V,N),c=cos(roll*D),s=sin(roll*D);return [plus(U.map(v=>v*c),V,s),plus(V.map(v=>v*c),U,-s),N];};   // sideways, along, out

  // ---------- one piece of rock: half sizes w, h, t in its own frame; k sides, e: 2 round .. 5 square; back: how far it reaches into him; dark: it lies deep in a gap ----------
  function piece(part,c,[U,V,N],[w,h,t],{k=6,e=3.4,lean=[-.05,.22],back=t,face=2,bulge=.3,dark=0,more=[],...o}={}){
    const P=[],q=e/(e-1),put=(d,s,out=1)=>{const l=hypot(...d);P.push([d.map(v=>v/l),(dot(d,c)+s)/l,out]);},rim=(x,y)=>(abs(w*x)**q+abs(h*y)**q)**(1/q),side=(x,y,l)=>plus(plus(U.map(v=>v*x),V,y),N,l),a0=rnd(0,6.3);
    for(let i=0;i<k;i++){const a=(i+rnd(-.22,.22))/k*2*PI+(k===4?0:a0),x=cos(a),y=sin(a);put(side(x,y,rnd(...lean)),rim(x,y)*rnd(.92,1.04),dark?0:1);}
    put(plus(N,side(rnd(-1,1),rnd(-1,1),0),.10),t,dark?0:1);for(let i=0;i<face;i++){const a=a0+(i+rnd(.2,.8))/face*2*PI,x=cos(a),y=sin(a),b=bulge*rnd(.6,1.5);put(side(x*b,y*b,1),t+b*rim(x,y)*rnd(.3,.6),dark?0:1);}
    put(N.map(v=>-v),back,0);if(dark)put(N,t+dark);for(const [d,s,f] of more)put(side(...d),s,f);
    stone(part,{planes:P,middle:plus(c,N,(t-back)/2),id:group,worn:max(.35,min(w,h,t)*.07),rough:min(1,min(w,h)/16),chips:min(w,h)>9?3:1,fine:9,...o});
  }
  // One block of a bed: from b0 to b1 degrees round the limb, y0 up to y1; it stands out so far. Its joints and its underside get dark inwards, the rest is weathered.
  // free: which sides end in the open (there it runs out into him); slope: how its joints lean; lean: over (-) or back.
  function block(part,b0,b1,y0,y1,out,{z=0,dip=0,lean=0,back=10,free=[1,1],slope=[0,0],above=0,top=rnd(-.03,.07),fade=[.2,1],cuts=[],...o}={}){
    const y=(y0+y1)/2,a=(b0+b1)/2,s=round(part,a,y,z),e=[round(part,b0,y,z).p,round(part,b1,y,z).p],flat=n=>unit([n[0],0,n[2]]),N=unit(plus(flat(s.n),dir(a))),T=[N[2],0,-N[0]],V=unit(plus(Y,T,dip)),P=[],put=(n,p,f=1)=>{const u=unit(n);P.push([u,dot(u,p),f]);};
    const w=abs(dot(plus(e[1],e[0],-1),T))/2,h=(y1-y0)/2,m=[s.p[0],y,s.p[2]],up=[s.p[0],y1,s.p[2]],n=max(1,round0((b1-b0)/17));
    // Its front goes round with him, in as many faces as that takes; here and there an edge is broken off.
    for(let i=0;i<n;i++){const b=mix(b0,b1,(i+.5+rnd(-.2,.2))/n),q=n>1?round(part,b,y,z):s,g=n>1?unit(plus(flat(q.n),dir(b))):N;put(plus(plus(g,V,lean+rnd(-.07,.07)),T,rnd(-.10,.10)),plus(q.p,g,out*(n>1?rnd(.82,1.1):1)));}
    if(rnd()<.55)put(plus(plus(N,V,rnd(.4,1.1)),T,rnd(-.6,.6)),plus(plus(m,N,out),V,h*rnd(.45,.85)));if(rnd()<.3)put(plus(plus(N,V,-rnd(.5,1)),T,rnd(-.4,.4)),plus(plus(m,N,out),V,-h*rnd(.6,.9)));
    put(plus(plus(V,N,top),T,rnd(-.06,.06)),up);put(plus(V.map(v=>-v),T,rnd(-.05,.05)),[s.p[0],y0,s.p[2]],0);
    [-1,1].forEach((k,i)=>{const b=[b0,b1][i],g=dir(b);let d=plus([g[2]*k,0,-g[0]*k],V,slope[i]*k),p=plus(e[i],T,-k*.2);if(free[i]){d=plus(d,g,rnd(...fade));p=plus(p,g,out*rnd(0,.4));}put(d,p,free[i]);put(T.map(v=>v*k),plus(e[i],T,k*1.5));});
    for(const c of cuts)put(...c);put(N.map(v=>-v),plus(m,N,min(dot(plus(e[0],m,-1),N),dot(plus(e[1],m,-1),N))-back),0);
    stone(part,{planes:P,middle:plus(m,N,(out-back)/2),id:group,worn:min(1,max(.4,min(w,h)*.05)),rough:.7,chips:2,fine:min(w,h)>9?12:9.5,...o});
    const u=unit(plus(V,N,top)),L={part,a,wide:(b1-b0)/2,z,out,above,at(b,o){const s=round(part,b,y1,z),p=plus(s.p,dir(b),o);p[1]-=dot(plus(p,up,-1),u)/u[1];return {p,n:u};}};return L;
  }
  // A bed of rock round part of a limb: a few wide blocks and some narrow ones, parted by thin joints; at its ends it runs out. n: how many blocks; rag: how uneven its top is. Back: its blocks, as ledges.
  function bed(part,{a,wide,y,high,out,above=0,n=max(1,round0(wide/rnd(11,17))),rag=.12,gone=.05,...o}){
    const W=Array.from({length:n},()=>.35+rnd()**1.6*1.6),sum=W.reduce((s,v)=>s+v,0),L=[];let b=a-wide*rnd(.9,1.08),l0=rnd(-.15,.15),f=rnd(.85,1.1);const all=wide*2*rnd(.92,1.05);
    for(let i=0;i<n;i++){const c=b+all*W[i]/sum,l1=rnd(-.15,.15),end=n>2&&(i===0||i===n-1);f=rnd()<.3?rnd(.65,1.2):f*rnd(.92,1.08);
      if(!(n>3&&!end&&rnd()<gone))L.push(block(part,b,c,y,y+high*(end?rnd(.6,1):rnd(1-rag*2,1+rag*.3)),out*f*(end?.8:1),{free:[i?0:1,i<n-1?0:1],slope:[l0,l1],fade:[.4,1.4],above:min(above,out*f*.8),...o}));b=c;l0=l1;}return L;
  }
  // Beds on each other from y upwards: [high, out, wide, how far it is turned, how many blocks].
  const wall=(part,a,y,list,o={})=>list.map(([high,out,wide,da=0,n],i)=>{const l=bed(part,{a:a+da,wide,y,high,out,above:list[i+1]?list[i+1][1]*.9:0,dip:(o.dip||0)+rnd(-.02,.02),...n?{n}:{},...o});y+=high;return l;});
  // A rib along the limb: one or two long blocks, the upper one narrower and closer to him.
  const rib=(part,a,y0,y1,w,out,o={})=>{const n=y1-y0>50?2:1,c=mix(y0,y1,rnd(.45,.65)),b=w/60/D,S=[-rnd(.02,.12),rnd(.02,.12)],p={fade:[-.1,.5],slope:S,dip:rnd(-.12,.12),lean:rnd(0,.12),top:rnd(.25,.6),...o};if(n===1)return block(part,a-b,a+b,y0,y1,out,p);block(part,a-b,a+b,y0,c,out,p);return block(part,a-b*rnd(.7,.9),a+b*rnd(.5,.85),c-.3,y1,out*rnd(.5,.75),p);};
  // An old hit: a smooth, melted bowl, dark at its bottom, in a ring of plates that it drove apart; its cracks run outwards between them. r0, r1, r2: floor, rim, end; gate: where the rim broke out (0 his left, -90 down).
  function crater(part,a,y,[r0,r1,r2],high,gate){
    const C=round(part,a,y),g=real(part,a,y),F=frame([C.n[0],0,C.n[2]]),[U,V,N]=F,R=hypot(C.p[0],C.p[2]),ray=f=>plus(U.map(v=>v*cos(f)),V,sin(f)),spot=(f,r)=>round(part,a+r*cos(f)/R/D,y+r*sin(f)),n=12,W=Array.from({length:n},()=>rnd(.75,1.3)),sum=W.reduce((s,v)=>s+v,0),soft={id:group,worn:.6,rough:.3,chips:0,fine:9};
    C.p=plus(C.p,N,max(0,dot(plus(g.p,C.p,-1),N)));const slope=(p,q,e)=>{const d=plus(q,p,-1);return plus(N.map(v=>v*dot(d,e)),e,-dot(d,N));},rm=mix(r0,r1,.55);
    piece(part,C.p,F,[r0*1.35,r0*1.35,1.9],{k:9,e:2.1,dark:19,back:9,bulge:.06,face:0,...soft});
    let f=rnd(0,1),k0=-.7;for(let i=0;i<n;i++){const g=f+W[i]/sum*2*PI,m=(f+g)/2,e=ray(m),low=cos(m-gate*D)>.9,h=high*(low?.35:rnd(.9,1.08)),k1=i%4===1?rnd(.7,1.2):-.7,s1=spot(m,r1),A=plus(plus(C.p,e,r0),N,.4),B=plus(s1.p,N,h),M=plus(plus(A,plus(B,A,-1),.55),N,-h*.2);
      const both=P=>{for(const [k,c,gap] of [[1,g,k1],[-1,f,k0]]){const d=plus(U.map(v=>-v*sin(c)*k),V,cos(c)*k);P.push([d,dot(d,plus(C.p,d,-gap)),0]);}return P.map(([d,p,o])=>{const u=unit(d);return [u,typeof p==='number'?p:dot(u,p),o];});},q=plus(s1.p,N,high+9);
      // The bowl's lower slope, then its wall with the rim and the plate behind it.
      stone(part,{planes:both([[slope(A,M,e),A,0],[N,q,1],[e,plus(C.p,e,rm+5),0],[e.map(v=>-v),plus(C.p,e,r0-4),0],[N.map(v=>-v),plus(s1.p,N,-7),0]]),middle:plus(M,N,-3),...soft});
      const end=r2*(low?.75:rnd(.8,1.25)),s2=spot(m,end),E=plus(s2.p,N,1.5);stone(part,{planes:both([[slope(M,B,e),M,0],[plus(plus(N,s1.n),e,rnd(.1,.3)),B,0],[N,q,1],[slope(plus(B,e,rnd(3,7)),E,e),E,1],[plus(e,ray(m+1.57),rnd(-.3,.3)),s2.p,1],[N.map(v=>-v),plus(s2.p,N,-7),0]]),middle:plus(B,N,-h*.5-2),...soft,rough:.6,chips:1});f=g;k0=k1;}
    return {part,a,wide:r0/R/D,above:-1,out:3,at(b){return {p:plus(plus(C.p,V,-r0*.6),U,(b-a)*D*R),n:unit(plus(N,Y))};}};
  }
  // Loose stones, few big and many small, half sunk: s0, s1: smallest, biggest half size.
  const loose=(part,p,s,o={})=>{const r=()=>rnd(-1,1);piece(part,p,frame([r(),r()*.5+.4,r()+.01],0,[r(),1,r()]),[s*rnd(.9,1.35),s*rnd(.75,1),s*rnd(.8,1.1)],{k:5,face:2,bulge:.7,lean:[0,.35],...o});};
  // They lie where they stopped: against the wall behind a ledge. L: a ledge, or a bed of them.
  const strew=(L,n,s0,s1,far=.75)=>{L=[L].flat();for(let i=0;i<n&&L.length;i++){const l=L[floor(rnd(0,L.length))],s=s0*(s1/s0)**(rnd()**2.2),{p}=l.at(l.a+l.wide*(rnd()+rnd()-1)*.9,mix(l.above,l.out,far*(.1+.9*rnd()**1.5)));loose(l.part,plus(p,Y,-s*rnd(-.05,.36)),s);}};
  const grow=(L,i,k,kind,o={})=>{L=[L].flat();const l=L[min(L.length-1,floor(i*L.length))],{p,n}=l.at(l.a,mix(l.above,l.out,k));tree(l.part,p,n,{kind,...o});};
  // Stuck in a gap between two of his slabs, a small one on top of it; if he was built with another chance and there is no gap here: nothing.
  const jam=(part,a,y)=>{const d=dir(a),g=ground(part,[d[0]*140,y,d[2]*140],[-d[0],0,-d[2]]),R=hypot(...round(part,a,y).p.filter((v,i)=>i!==1))-1.5;if(!g||hypot(g.p[0],g.p[2])>R-3)return;const h=rnd(7,13),at=(o,y)=>[d[0]*o,y,d[2]*o];
    piece(part,at(R-4,y),frame(d,rnd(-25,25)),[rnd(6,9),h,rnd(3,6)],{k:5,back:12,bulge:.5});if(rnd()<.6)loose(part,at(R-3,y+h+1),rnd(3,4.5));};

  // ==================== his left leg ====================
  // Something hit the front of his thigh in the war. The bowl is worn and green now; below, where its rim broke out, is an outcrop to rest on.
  go('crater');const bowl=crater('thighL',36,-140,[13,26,43],15,-60);loose('thighL',bowl.at(32).p,4);loose('thighL',bowl.at(40).p,2.8);
  const lip=bed('thighL',{a:66,wide:16,y:-194,high:10,out:11,n:2,dip:-.05});strew(lip,4,2,5);
  // A slab on the outside slipped, too, and stopped on a ledge.
  go('slip');const stop=wall('thighL',126,-190,[[12,8,20,0,2],[9,13,24,3,2]],{dip:.05,back:15});{const s=round('thighL',126,-136);piece('thighL',plus(s.p,s.n,3),frame(plus(s.n,Y,.12),11),[19,34,7],{k:5,e:4.5,back:20,bulge:.14,fine:11});}strew(stop[1],6,2,5);
  // What fell out of the crater lies on the outside of the knee; under it an outcrop, on the way up there.
  go('heap');const shelf=wall('shinL',58,-36,[[14,8,24,0,2],[11,14,34,2,3]],{lean:-.06,dip:-.08,gone:0});
  for(let i=0;i<24;i++){const k=(i+.5)/24,up=k**.8,s=mix(8,2.6,k**.7)*rnd(.75,1.2),a=58+mix(34,16,up)*(rnd()+rnd()-1),y=mix(-11,9,up)+rnd(-2,2),{p}=round('shinL',a,y);loose('shinL',plus([p[0],y,p[2]],dir(a),mix(9,3,up)+max(0,y)*.35+rnd(-2,1)),s);}
  const rung=bed('shinL',{a:42,wide:15,y:-66,high:11,out:11,n:2,dip:-.1});strew(rung,4,2,5);
  // The bastion: a wall of thick and thin beds down the outside of the shin, with two great ledges.
  go('bastion');const cliff=wall('shinL',86,-191,[[28,15,46,0,3],[9,18,43,-3,2],[30,9,40,3,3],[8,14,34,-5,2],[16,8,33,-7,2],[7,11,22,6,2],[12,5,26,2,2],[8,3,15,-5,1]],{dip:-.12});
  strew(cliff[1],14,2,7.5);strew(cliff[3],7,1.8,6);strew(cliff[5],5,2,5);strew(cliff[7],3,2,4);
  go('spur');for(const [a,y0,y1,w,o] of [[172,-126,-62,9,8],[191,-160,-88,11,11],[206,-132,-98,8,6],[-18,-176,-120,9,8],[-4,-190,-150,8,6]])rib('shinL',a,y0,y1,w,o);
  go('ramp');const ramp=wall('thighL',196,-134,[[12,10,31,0,3],[9,5,22,7,2]],{dip:.30});strew(ramp[0],6,2,5.5,.4);

  // ==================== his right leg ====================
  // The cliff on the front of the thigh has come apart in columns, in two storeys; one shot has taken their outer corner off, all of them along one line. Under them stairs of broken beds.
  go('chimneys');const shot=[[plus(dir(-88),Y,1.15),plus(round('thighR',-60,-103).p,dir(-60),7)]],pipes=wall('thighR',-46,-162,[[39,14,38,0,5],[33,8,29,7,3]],{lean:.04,dip:.05,rag:.2,gone:0,cuts:shot});
  const steps=wall('thighR',-44,-192,[[9,13,31,1,3],[12,10,42,-4,3],[10,13,38,0,3]],{dip:.12});strew(steps[0],6,2,5.5,.3);strew(steps[1],4,2,4);strew(steps[2],8,2,6);
  go('slip2');{const s=round('thighR',158,-112);piece('thighR',plus(s.p,s.n,3),frame(plus(s.n,Y,.09),-9),[21,31,6],{k:5,e:4.5,back:19,bulge:.14,fine:11});}const rest=wall('thighR',160,-166,[[10,7,18,0,1],[9,12,22,2,2]],{dip:-.06,back:15});strew(rest[1],6,2,5);
  // Beside the knee: a crag. Its roof stands on one buttress and hangs free on the other side; under it a dark hollow. Under the knee a ledge.
  go('crag');{const s=round('shinR',-62,-20);piece('shinR',s.p,frame(s.n,14),[12,12,1],{dark:11,back:7,k:7,e:2.4,fine:14});}
  const crag=wall('shinR',-61,-7,[[17,16,26,0,2],[8,11,19,-3,2]],{lean:-.12,dip:.18,gone:0});strew(crag[1],6,2,6);strew(crag[0],5,2,5);
  rib('shinR',-40,-60,-6,9,10);rib('shinR',-88,-46,-3,6,7);const foot=wall('shinR',-46,-60,[[10,6,26,0,2],[9,12,30,2,3]],{dip:.10});strew(foot[1],12,2,7.5);
  // The split: from under the knee to the ankle, its edges broken, blocks stuck in it.
  go('split');const on=y=>mix(-20,-52,(y+62)/-144),slant=.21;
  for(const y of [-86,-128,-168]){const s=round('shinR',on(y),y);piece('shinR',s.p,frame([s.n[0],0,s.n[2]],-12),[8,24,.5],{dark:20,back:7,k:4,fine:14});}
  for(const [k,cuts] of [[-1,[-182,-156,-112,-70]],[1,[-186,-140,-98,-72]]])for(let i=0;i<3;i++){const y=cuts[i],t=cuts[i+1],m=(y+t)/2,g=mix(3.4,1.6,(m+62)/-144)/60/D,w=rnd(17,25)/60/D,a=on(m)+k*g,b=a+k*w;
    block('shinR',min(a,b),max(a,b),y,t-.3,i?rnd(9,13):k>0?7:9,{free:k<0?[1,0]:[0,1],slope:k<0?[rnd(-.1,.2),slant+rnd(-.04,.04)]:[slant+rnd(-.04,.04),rnd(-.1,.2)],dip:rnd(-.2,.1),fade:[.1,.7]});}
  for(const [y,s0] of [[-78,5],[-112,4.5],[-118,3],[-158,5],[-190,4]]){const s=round('shinR',on(y),y);loose('shinR',plus(s.p,s.n,rnd(2,5)),s0);}
  go('bands');const band=wall('shinR',-114,-150,[[21,9,26,0,3],[8,11,23,3,2],[17,6,24,-4,2]],{dip:-.14});strew(band[1],7,2,5.5);strew(band[2],3,2,4);
  for(const [a,y0,y1,w,o] of [[184,-172,-112,12,11],[199,-150,-104,9,7],[42,-124,-70,9,6]])rib('shinR',a,y0,y1,w,o);
  {const l=bed('shinR',{a:177,wide:24,y:-94,high:14,out:9,n:3,dip:-.28,back:13});strew(l,7,2,5.5,.5);}
  // The inner side of the leg, where the other one passes close: only thin sheets that have split off, and a narrow ledge.
  go('flakes');for(const [n,a,y,w,h,q] of [['shinR',64,-66,14,20,14],['shinR',101,-92,17,24,-10],['shinR',72,-168,15,17,-18],['shinR',116,-160,13,22,8],['thighR',84,-128,17,25,-12],['thighR',58,-172,13,17,16]]){const s=real(n,a,y);piece(n,s.p,frame(plus(s.n,Y,.05),q),[w,h,rnd(2,3)],{k:5,e:3.6,back:7,bulge:.10,lean:[-.1,.1],fine:11});}
  strew(bed('shinR',{a:86,wide:32,y:-126,high:8,out:4,n:3,dip:.16}),6,1.8,3.2);
  go('jam');for(const [n,...l] of [['thighL',318,-100,258,-100,174,-128,348,-157],['thighR',48,-98,108,-96,354,-128,246,-130],['shinL',12,-66,276,-140,258,-64,0,-176],['shinR',6,-95,108,-50,198,-60,0,-166,222,-94]])for(let i=0;i<l.length;i+=2)jam(n,l[i],l[i+1]);

  // ==================== his feet ====================
  for(const [L,m] of [['L',1],['R',-1]]){const F='foot'+L,O='toes'+L,sole=-Z.ankle,flat=sole-Z.ball[1];go('foot'+L);
    const side=wall(F,90*m,sole+5,m>0?[[17,9,42,0,3],[8,12,34,-3,2],[12,6,32,-4,3]]:[[10,12,37,8,3],[18,8,33,-8,3]],{z:m>0?-6:16,dip:.04*m,back:12}),heel=wall(F,180+m*8,sole+12,m>0?[[15,7,32,0,3],[8,10,26,5,2],[11,5,24,3,2]]:[[8,10,30,-6,2],[18,6,31,0,3]],{z:-30,back:26});
    strew(side[1],7,2.5,5.5,.3);strew(heel[1],3,3,6,.2);
    // Talus on the instep, down to the toes.
    go('talus'+L);for(let i=0;i<8;i++){const x=m*(6+mix(-46,44,(i+rnd(.1,.9))/8)),g=ground(F,[x,70,m>0?rnd(75,78):rnd(79,82)],[0,-1,0]),r=rnd(4,8.5);if(!g||g.p[1]>4||g.p[1]<-40)continue;loose(F,plus(g.p,Y,-r*.15),r);
      for(let j=0;j<3;j++){const a=rnd(0,6.3),q=rnd(2,3.8);loose(F,[g.p[0]+cos(a)*r*1.3,g.p[1]-q*.3,min(83,g.p[2]+sin(a)*r)],q);}}
    go('toes'+L);for(const [x,z,r] of [[-28,30,7],[-28,44,4],[-1,31,6],[21,30,5.5],[22,40,4],[41,26,4.5]])loose(O,[x*m,flat+r+3+rnd(4,8),z],r);
    // Earth and stones pushed up before the toes.
    go('earth'+L);for(let i=0;i<7;i++){const x=mix(-52,56,(i+rnd(.2,.8))/7),z=mix(73,43,((x+52)/108)**1.6)+rnd(-3,1),w=rnd(8,14),h=rnd(4,8);piece(O,[x*m,flat+3.6+h,z],frame([x*m*.004,.25,1]),[w,h,rnd(5,8)],{k:6,e:2.6,back:7,bulge:.6,fine:10,more:[[[0,-1,0],h,1]]});}
    for(let i=0;i<12;i++){const x=rnd(-50,54),r=rnd(2,4.5);loose(O,[x*m,flat+4+r*1.5+rnd(0,6),mix(74,45,((x+52)/108)**1.6)+rnd(-6,3)],r);}
  }
  // ---------- wishes for trees ----------
  grow(shelf[1],.4,.5,'grove');grow(cliff[1],.55,.5,'grove');grow(cliff[1],.1,.6,'grove');grow(ramp[0],.5,.6,'grove');grow(cliff[5],.6,.5,'grove');grow(crag[1],.6,.5,'grove');grow(crag[0],.1,.8,'dead');grow(steps[2],.5,.6,'grove');grow(steps[0],.8,.6,'bush');grow(stop[1],.7,.6,'dead');grow(foot[1],.2,.5,'bush');grow(band[1],.4,.6,'bush');grow(bowl,.5,.5,'old');grow(pipes[1],.2,.3,'old');grow(lip,.5,.5,'bush');grow(rest[1],.6,.6,'bush');
}});
};(giantMore.source=giantMore.source||[]).push(all);all();}
