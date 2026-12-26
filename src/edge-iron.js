'use strict';
// HIS OLD ARMOUR FROM HALF A METRE AWAY (edge-leg.js: PLATES, SCALES): scales of iron, each by itself, bent, worn bright at its rim, two bronze rivets in it; black walls of cut stone with the signs of his people,
// iron rails with rivets round them, lit slits, battlements; iron stumps where a plate is gone. As docs/concepts/stone-giant/armour.js has it for all of him, but for whoever hangs right before it. Browser only.
function edgeIron(scene,level){
  const V=THREE.Vector3,L=edgeLeg,K=level.look,{U,common,light}=K,{M,T,WS,HS,PLATES,SCALES,DEEPER,TEETH,ease,hash,deg}=L,{min,max,abs,sin,cos,hypot,PI,floor,ceil,round,sqrt}=Math;
  let seed=4711;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  // What it is made of.
  const SCALE=0,RAIL=1,BRONZE=2,BLOCK=3,GLASS=4,STUMP=5;
  // what: its stuff, how near to a rim (0..1), its own number; loc: metres across and along it, how much sky; sign: where on the signs' picture (0: none).
  const pos=[],nrm=[],what=[],loc=[],sign=[],idx=[];
  const v=(p,n,s,rim,id,a,b,sky=1,g=0,h=0)=>{pos.push(p[0],p[1],p[2]);nrm.push(n[0],n[1],n[2]);what.push(s,rim,id);loc.push(a,b,sky);sign.push(g,h);return pos.length/3-1;},quad=(a,b,c,d)=>idx.push(a,b,c,a,c,d);
  const unit=a=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];},sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  // A place on his skin: bearing, height, m out.
  const at=(f,y,o)=>{const q=L.on(f,y,o);return [q.x,y,q.z];},out=(f,y)=>{const q=L.on(f,y);return [q.nx,0,q.nz];};
  const rivets=[],rivet=(p,n,r)=>rivets.push([p,n,r]);
  const skyAt=(f,y,o)=>{const p=at(f,y,o),n=out(f,y);return K.skies(p[0],p[1],p[2],n,2.2);};

  // ---------- the scales ----------
  // More of them hang below, down into the clouds, where nobody comes.
  const deepRow=[];{const n=round(360*M/WS);for(let j=0;j<22;j++)for(let i=0;i<n;i++)deepRow.push({f:(i+(j&1?.5:0))*360/n,y:-12-(j+.5)*HS,id:hash(i,j,90),far:true});}
  for(const s of [...SCALES,...deepRow]){
    const w=WS*(1+.05*s.id),h2=w/2,top=HS*.5+.34,low=-HS*.5-.16-.1*hash(s.id*99),cut=.36+.10*hash(s.id*37),id=s.id,tilt=(hash(s.id*51)-.5)*.10,loose=hash(s.id*73)>.93?.16:0,lean=(hash(s.id*17)-.5)*.05;
    const deep=(u,q)=>T.scales-.05+.17*(top-q)/(top-low)+.055*(1-(u/h2)**2)+tilt*u/h2*.6+loose*((top-q)/(top-low))**2,spot=(u,q,o=0)=>at(s.f+(u+lean*q)/M,s.y+q,deep(u,q)+o);
    const us=[-h2,-h2*.64,0,h2*.64,h2],bot=[low+cut,low+.05,low-.04,low+.05,low+cut],inset=.05,n0=out(s.f,s.y),sky=s.far?.8:skyAt(s.f,s.y,T.scales+.2);
    // Its face, three rows; a rim that breaks down; its edge.
    const inn=(i,r)=>{const u=us[i]*(1-inset/h2*(i===0||i===4?1:.6)),q=[top,(top+bot[i])/2,bot[i]+(i===2?inset:inset*.9)][r];return [u,q];},rows=[];
    for(let r=0;r<3;r++){const row=[];for(let i=0;i<5;i++){const [u,q]=inn(i,r),p=spot(u,q),a=spot(u+.05,q),b=spot(u-.05,q),c=spot(u,q+.05),d=spot(u,q-.05);row.push(v(p,unit(cross(sub(a,b),sub(c,d))),SCALE,0,id,u,q,sky*(r===0?.55:r===1?.9:1)));}rows.push(row);}
    for(let r=0;r<2;r++)for(let i=0;i<4;i++)quad(rows[r+1][i],rows[r+1][i+1],rows[r][i+1],rows[r][i]);
    const round_=[[0,0],[0,1],[0,2],[1,2],[2,2],[3,2],[4,2],[4,1],[4,0]],ring=round_.map(([i,r])=>[inn(i,r),[us[i],[top,(top+bot[i])/2,bot[i]][r]]]);
    for(let i=1;i<ring.length;i++){
      const [a,b]=[ring[i-1],ring[i]],P=[spot(...a[0]),spot(...b[0]),spot(...b[1],-.022),spot(...a[1],-.022)],Q=[spot(...a[1],-.105),spot(...b[1],-.105)],m=unit(cross(sub(P[1],P[0]),sub(P[3],P[0]))),n=m[0]*n0[0]+m[2]*n0[2]>0?m:m.map(x=>-x),e0=unit(cross(sub(P[2],P[3]),n0)),mx=[(a[1][0]+b[1][0])/2,(a[1][1]+b[1][1])/2-(top+low)/2],side=out(s.f+90/1,s.y);
      const along=[-n0[2]*-1,0,-n0[0]],dir=(e0[0]*(P[2][0]-at(s.f,s.y,0)[0])+e0[1]*(P[2][1]-s.y)+e0[2]*(P[2][2]-at(s.f,s.y,0)[2]))>0?e0:e0.map(x=>-x);
      const k=P.map((p,j)=>v(p,n,SCALE,1,id,[a[0],b[0],b[1],a[1]][j][0],[a[0],b[0],b[1],a[1]][j][1],sky));quad(k[0],k[1],k[2],k[3]);
      const g=[v(P[3],dir,SCALE,.6,id,a[1][0],a[1][1],sky*.8),v(P[2],dir,SCALE,.6,id,b[1][0],b[1][1],sky*.8),v(Q[1],dir,SCALE,.2,id,b[1][0],b[1][1],sky*.35),v(Q[0],dir,SCALE,.2,id,a[1][0],a[1][1],sky*.35)];quad(g[0],g[1],g[2],g[3]);
    }
    if(!s.far)for(const x of [-.52,.52])if(hash(s.id*13,x)>.06){const u=x*w*.5+(hash(s.id,x)-.5)*.05,q=HS*.5-.22;rivet(spot(u,q,.0),n0,.052);}
  }

  // ---------- the black walls ----------
  const windows=[[0,-30,11.5],[0,-13,17.5],[0,-26,25.5],[0,2,22],[0,-36,31],[0,-5,30.6],[0,-19,8],[1,124,22.6],[1,151,23.4]].map(([n,f,y])=>({p:PLATES[n],f,y}));
  const thick=(p,f,y)=>T.wall+(p.crown&&y>p.y1-2.6&&L.crowned(p,f)?(DEEPER-T.wall)*ease(p.y1-2.5,p.y1-.7,y)*level.crownEnd(p,f):0);
  const SIGNS=[[0,14.2,17.6],[1,22.9,25]];
  for(const [n,p] of PLATES.entries()){
    if(p.kind!=='wall')continue;const H=.52,rows=ceil((p.y1-p.y0)/H),band=SIGNS.find(q=>q[0]===n);
    for(let j=0;j<rows;j++){
      const y0=p.y0+j*H,y1=min(p.y1-.02,y0+H);let f=p.f0-.6*rnd()/M;
      while(f<p.f1){
        const w=A(.72,1.35),f0=max(p.f0+.02,f),f1=min(p.f1-.02,f+w/M);f+=w/M;if((f1-f0)*M<.16)continue;
        const fm=(f0+f1)/2,ym=(y0+y1)/2;if(L.outline(p,f0,ym)>-.01||L.outline(p,f1,ym)>-.01||L.outline(p,fm,y0+.05)>.02||L.outline(p,fm,y1-.05)>.02)continue;
        if(windows.some(q=>q.p===p&&abs(q.f-fm)*M<.27+(f1-f0)*M/2&&abs(q.y-ym)<.62))continue;
        const id=rnd(),g=.022,b=.035,o=.03+.035*rnd()-(rnd()<.05?.05:0),sky=skyAt(fm,ym,thick(p,fm,ym)+.12),chip=()=>rnd()<.14?A(.03,.10):0,c=[chip(),chip(),chip(),chip()];
        const C=[[f0,y0],[f1,y0],[f1,y1],[f0,y1]],pt=(i,ins,d)=>{const [cf,cy]=C[i],x=(i===1||i===2?-1:1),z=(i>1?-1:1),k=g+ins+c[i]*(ins>g?1:.4);return at(cf+x*k/M,cy+z*k,thick(p,cf,cy)+d);},of=(i)=>[(C[i][0]-fm)*M,C[i][1]-ym];
        const face=[0,1,2,3].map(i=>pt(i,b,o)),rimP=[0,1,2,3].map(i=>pt(i,0,o-b)),base=[0,1,2,3].map(i=>pt(i,0,-.12)),nf=unit(cross(sub(face[1],face[0]),sub(face[3],face[0])));
        const uv=i=>band&&ym>band[1]&&ym<band[2]?[(C[i][0]-p.f0)*M/3.4+.001,(C[i][1]-band[1])/(band[2]-band[1])]:[0,0];
        const q=face.map((x,i)=>v(x,nf,BLOCK,0,id,...of(i),sky,...uv(i)));quad(...q);
        for(let i=0;i<4;i++){const j2=(i+1)%4,e=unit(add(unit(cross(nf,sub(face[j2],face[i]))),nf,-.9)).map(x=>-x),s=unit(cross(nf,sub(face[j2],face[i]))).map(x=>-x);
          quad(...[rimP[i],rimP[j2],face[j2],face[i]].map((x,k)=>v(x,e,BLOCK,1,id,...of(k===0||k===3?i:j2),sky)));quad(...[base[i],base[j2],rimP[j2],rimP[i]].map((x,k)=>v(x,s,BLOCK,k<2?.0:.4,id,...of(k===0||k===3?i:j2),k<2?sky*.15:sky*.6)));}
      }
    }
  }
  // A bar along points [bearing, height], w wide, h high, on the wall p; with rivets every `each` m.
  function bar(p,l,w,h,{each=1.15,r=.095,stuff=RAIL,o=0,step=.55,deep=.16}={}){
    const P=[];for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]],n=max(1,ceil(hypot((b[0]-a[0])*M,b[1]-a[1])/step));for(let k=i>1?1:0;k<=n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}
    let long=0,since=each*.5;const id=rnd(),rings=P.map((q,i)=>{
      const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],d=[(b[0]-a[0])*M,b[1]-a[1]],n=hypot(...d)||1,x=-d[1]/n,y=d[0]/n,t=o+thick(p,q[0],q[1])+.03;if(i){const s=hypot((q[0]-P[i-1][0])*M,q[1]-P[i-1][1]);long+=s;since+=s;}
      const g=(k,z)=>at(q[0]+x*k*w/2/M,q[1]+y*k*w/2,t+z),N=out(q[0],q[1]),X=unit(sub(g(1,0),g(-1,0)));if(since>=each&&i<P.length-1&&i>0){since=0;rivet(g(0,h-.01),N,r);}
      return {g:[g(-1,-deep),g(-1,h-.05),g(-.82,h),g(.82,h),g(1,h-.05),g(1,-deep)],N,X,long,sky:skyAt(q[0],q[1],t+h+.1)};});
    for(let i=1;i<rings.length;i++){const a=rings[i-1],b=rings[i];for(let k=0;k<5;k++){const n=k===0?a.X.map(x=>-x):k===4?a.X:k===1?unit(add(a.N,a.X,-.9)):k===3?unit(add(a.N,a.X,.9)):a.N,m=[.0,1,0,1,.0][k],W=[-w/2,-w/2,-w*.41,w*.41,w/2,w/2],q=[[a,k],[a,k+1],[b,k+1],[b,k]].map(([r,j])=>v(r.g[j],n,stuff,k===0||k===4?(j===1||j===4?.7:.1):m,id,W[j],r.long,r.sky*(k===0||k===4?(j===0||j===5?.3:.8):1)));quad(q[0],q[3],q[2],q[1]);}}
    for(const [r,f] of [[rings[0],-1],[rings[rings.length-1],1]]){const n=unit(cross(r.N,r.X)).map(x=>x*f*-1),q=r.g.map(x=>v(x,n,stuff,.3,id,0,0,r.sky*.7));for(let k=1;k<5;k++)idx.push(q[0],q[k],q[k+1]);}
  }
  for(const p of PLATES){
    if(p.kind!=='wall')continue;const [a,b]=p.crown,e=.2/M,end=p.drop?p.y1-p.drop-1.2:p.y1-2.7,c=1.5/M;
    bar(p,[[p.f0+e,p.y1-2.7],[p.f0+e,p.y0+1.55],[p.f0+e+c*.86,p.y0+.2],[p.f1-e-c*.86,p.y0+.2],[p.f1-e,p.y0+1.55],[p.f1-e,end]],.42,.15,{deep:.62});
    bar(p,[[a+.15/M,p.y1-.2],[b-.15/M,p.y1-.2]],.34,.09,{each:1.7,r:.08});bar(p,[[a+.15/M,p.y1-2.55],[b-.15/M,p.y1-2.55]],.3,.12,{each:1.7,r:.08});
    if(p.drop){for(const f of [-27,-10])bar(p,[[f,p.y0+.4],[f,p.y1-2.7]],.36,.12);bar(p,[[p.f0+.4/M,20.6],[p.f1-.4/M,20.6]],.32,.11);}
    else bar(p,[[140,p.y0+.4],[140,p.y1-2.7]],.34,.12);
    for(const g of SIGNS.filter(g=>PLATES[g[0]]===p))for(const y of [g[1]-.08,g[2]+.08])bar(p,[[p.f0+.5/M,y],[p.f1-.5/M,y]],.13,.05,{each:99,stuff:BRONZE});
  }
  for(const q of windows){
    const t=thick(q.p,q.f,q.y),w=.19,h=.5,g=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>at(q.f+a*w/M,q.y+b*h,t-.06));quad(...g.map((x,i)=>v(x,out(q.f,q.y),GLASS,0,rnd(),[-1,1,1,-1][i],[-1,-1,1,1][i],1)));
    for(const [a,b,c,d,s] of [[-1,-1,-1,1,.09],[1,-1,1,1,.09],[-1.4,-1.05,1.4,-1.05,.13],[-1.4,1.05,1.4,1.05,.11],[0,-1,0,1,.03]])bar(q.p,[[q.f+a*(w+.05)/M,q.y+b*h],[q.f+c*(w+.05)/M,q.y+d*h]],s,.09,{each:99,step:2});
  }
  // A block in the frame x, y, z, half sizes a, b, c round o; roof: it ends in a ridge along x.
  function block(o,x,y,z,a,b,c,stuff,{roof=0,sky=1}={}){
    const id=rnd(),P=(i,j,k)=>add(add(add(o,x,i*a),y,j*b),z,k*c),faces=[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],...(roof?[]:[[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]]),[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]];
    const face=(p,s=stuff,r=0)=>{const n=unit(cross(sub(p[1],p[0]),sub(p[2],p[0]))),m=p.reduce((s,q)=>add(s,q,1/p.length),[0,0,0]),e=p.map(q=>add(q,sub(m,q),.05/max(.2,hypot(...sub(m,q))))),k=e.map(q=>v(q,n,s,r,id,hypot(...sub(q,p[0])),(q[1]-o[1]),sky));for(let i=2;i<k.length;i++)idx.push(k[0],k[i-1],k[i]);
      for(let i=0;i<p.length;i++){const j=(i+1)%p.length,q=[add(p[i],n,-.02),add(p[j],n,-.02),e[j],e[i]],d=unit(add(n,unit(sub(add(p[i],p[j],1).map(x=>x/2),m)),.8));quad(...q.map((w,t)=>v(w,d,s,1,id,t,t,sky)));}};
    for(const f of faces)face(f.map(q=>P(...q)));
    if(roof){const e=1.1,R=[[-e,1,1.12],[e,1,1.12],[e,1,-1.12],[-e,1,-1.12]].map(q=>P(...q)),t=[-e,e].map(i=>add(add(o,x,i*a),y,b+roof));face([R[0],R[1],t[1],t[0]],RAIL,.2);face([R[2],R[3],t[0],t[1]],RAIL,.2);face([R[1],R[2],t[1]],RAIL,.2);face([R[3],R[0],t[0]],RAIL,.2);face([R[3],R[2],R[1],R[0]],RAIL,.1);}
  }
  // The walk behind them: worn flags.
  for(const p of PLATES){
    if(!p.crown)continue;const long=(p.crown[1]-p.crown[0])*M,n=round(long/.85);
    for(let i=0;i<n;i++){const f=p.crown[0]+(i+.5)*long/n/M,N=out(f,p.y1),X=[-N[2],0,N[0]],deep=DEEPER*level.crownEnd(p,f),k=2+(i&1);let d=-.5;for(let j=0;j<k;j++){const w=(deep+.5)/k*(j===k-1?1:A(.9,1.08)),e=j===k-1?deep-d:w;block(at(f,p.y1-.14+A(-.012,.012),d+e/2),X,[0,1,0],N,long/n/2-.012,.14,e/2-.012,BLOCK,{sky:.8});d+=e;}}
    // (The broken end of it.)
  }
  for(const p of PLATES){
    if(!p.crown)continue;const n=(p.crown[1]-p.crown[0])*M,k=round(n/TEETH.P);
    for(let i=0;i<k;i++){const f=p.crown[0]+(i+.5)*n/k/M,d=DEEPER*level.crownEnd(p,f)-TEETH.D/2,N=out(f,p.y1),X=[-N[2],0,N[0]],o=at(f,p.y1+TEETH.H/2-.06,d);block(o,X,[0,1,0],N,TEETH.W/2,TEETH.H/2+.06,TEETH.D/2,BLOCK,{roof:TEETH.D/2*TEETH.CAP});}
  }

  // ---------- the stumps that held a plate ----------
  for(const q of level.PINS){
    const N=[q.n[0],0,q.n[1]],X=[-N[2],0,N[0]],id=rnd(),S=18,o=q.a,axis=unit([N[0],.07,N[2]]),Y=cross(axis,X).map(x=>-x),ring=(d,r)=>Array.from({length:S+1},(_,i)=>{const a=i/S*2*PI,e=add(X.map(x=>x*cos(a)),Y,sin(a));return [add(add(o,axis,d),e,r),e,a];});
    // Out of the rock: a foot of iron, the shaft with a groove, its end, broken and beaten.
    const l=q.long+.6,prof=[[.2,.86,.2],[.72,.84,1],[.80,.76,1],[.80,.46,.1],[.98,.425,.2],[1.5,.42,0],[1.54,.385,.8],[1.62,.385,.2],[1.66,.42,.9],[l-.12,.42,0],[l-.02,.37,1],[l,.30,.6]],R=prof.map(([d,r])=>ring(d,r));
    for(let j=1;j<R.length;j++){const [d0,r0]=prof[j-1],[d1,r1]=prof[j],s=hypot(d1-d0,r1-r0)||1;for(let i=0;i<S;i++){const n=e=>unit(add(e.map(x=>x*(d1-d0)/s),axis,(r0-r1)/s)),a=R[j-1][i],b=R[j-1][i+1],c=R[j][i+1],d=R[j][i],rim=[prof[j-1][2],prof[j-1][2],prof[j][2],prof[j][2]];quad(...[a,b,c,d].map((w,t)=>v(w[0],n(w[1]),STUMP,rim[t],id,w[2]*.42,t<2?d0:d1,.9)));}}
    const e=R[R.length-1],m=v(add(o,axis,l-.05),axis,STUMP,.1,id,0,l,.9),k=e.map(w=>v(w[0],axis,STUMP,.8,id,w[2]*.3,l,.9));for(let i=0;i<S;i++)idx.push(m,k[i],k[i+1]);
    for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI,c=add(X.map(x=>x*cos(a)),Y,sin(a));rivet(add(add(o,axis,.79),c,.62),axis,.055);}
  }

  // ---------- the signs of his people: drawn once ----------
  const signs=(()=>{
    const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,256);g.strokeStyle=g.fillStyle='#fff';g.lineCap='square';g.lineWidth=15;
    const S=[c=>{g.beginPath();g.arc(c,104,30,0,7);g.moveTo(c,134);g.lineTo(c,196);g.moveTo(c-26,168);g.lineTo(c+26,168);g.stroke();},c=>{g.beginPath();g.moveTo(c-34,60);g.lineTo(c+30,196);g.moveTo(c+34,60);g.lineTo(c,128);g.stroke();},c=>{g.beginPath();g.moveTo(c-20,60);g.lineTo(c-20,196);g.moveTo(c-20,76);g.lineTo(c+34,76);g.lineTo(c+34,128);g.lineTo(c-20,128);g.stroke();},
      c=>{g.beginPath();g.moveTo(c-36,196);g.lineTo(c,60);g.lineTo(c+36,196);g.moveTo(c-20,150);g.lineTo(c+20,150);g.stroke();},c=>{g.beginPath();g.moveTo(c,60);g.lineTo(c,196);g.moveTo(c-34,94);g.lineTo(c,128);g.lineTo(c+34,94);g.stroke();},c=>{g.beginPath();g.arc(c,128,40,.6,5.6);g.moveTo(c-8,128);g.lineTo(c+44,128);g.stroke();},
      c=>{g.beginPath();g.moveTo(c-30,60);g.lineTo(c+30,60);g.lineTo(c-30,196);g.lineTo(c+30,196);g.stroke();},c=>{g.beginPath();g.moveTo(c-28,60);g.lineTo(c-28,196);g.moveTo(c+28,60);g.lineTo(c+28,196);g.moveTo(c-28,128);g.lineTo(c+28,128);g.stroke();g.beginPath();g.arc(c,84,8,0,7);g.fill();}];
    for(let i=0;i<8;i++)S[i](64+i*128);
    const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;return t;})();
  U.signs={value:signs};

  // ---------- how it looks ----------
  const METAL=common+light+`uniform sampler2D signs,colorMap;varying vec3 p,nrm,w,q;varying vec2 g;
    vec4 trit(vec3 v,vec3 k){return tex(v.zy)*k.x+tex(v.xz)*k.y+tex(v.xy)*k.z;}
    void main(){
      vec3 N=normalize(nrm),G=N,E=normalize(cameraPosition-p),k=pow(abs(N),vec3(4.));k/=k.x+k.y+k.z;float far=length(cameraPosition-p),near=1.-smoothstep(10.,34.,far),close=1.-smoothstep(2.5,8.,far);
      vec4 big=trit(p*.09,k),mid=trit(p*.37+w.z*3.,k),fine=trit(p*1.5+w.z*7.,k);vec3 a,X=normalize(cross(vec3(0.,1.,0.),N)+vec3(1e-4,0.,0.)),B=cross(N,X);float s=floor(w.x+.5),rim=w.y,shine=0.,hard=30.,day=0.;
      float green=smoothstep(.50,.66,big.g*.55+mid.r*.35+fine.a*.18+max(0.,G.y)*.22-(s==3.?.055:.02));
      if(s==4.){
        // A lit slit: panes, somebody's fire behind them.
        vec2 u=q.xy;float bar=smoothstep(.03,.07,abs(fract(u.y*1.5+.5)-.5)),v=.75+.25*tex(vec2(u.x*.12+w.z,t*.05+w.z*9.)).r;gl_FragColor=vec4(air(vec3(1.5,.80,.26)*(.55+.45*bar)*v*(1.12-.35*length(u)),p),1.);return;}
      if(s==2.){a=mix(vec3(.62,.41,.17),vec3(.78,.58,.28),mid.r);a=mix(a,vec3(.22,.36,.28),smoothstep(.52,.72,fine.g*.4+big.r*.7)*.8);shine=.55;hard=26.;green*=.5;}
      else if(s==3.){
        // Cut stone, nearly black: tool marks, pale chipped edges, bronze let into some of it.
        float r=fine.r*.55+mid.g*.45;a=mix(vec3(.115,.118,.135),vec3(.27,.265,.265),smoothstep(.25,.75,r))*(.72+.62*w.z);a*=.82+.36*texture2D(colorMap,vec2(q.x+w.z*9.,q.y)*.55).g*1.6;
        float tool=tex(vec2(q.x*.7+q.y*1.9,q.y*.2-q.x*.12)+w.z).a;a*=1.+.28*(tool-.45)*close;N=normalize(N+(X*(mid.r-.47)+B*(fine.g-.32))*.5*near+B*(tool-.45)*.35*close);
        a=mix(a,vec3(.44,.43,.42),rim*smoothstep(.36,.6,fine.r+mid.r*.3)*.62);shine=.10;hard=14.;
        if(g.x>0.){float m=texture2D(signs,g).r*(1.-rim)*smoothstep(.30,.46,mid.r*.5+big.g*.5+.12);vec3 b=mix(vec3(.58,.38,.15),vec3(.86,.64,.30),fine.r);a=mix(a,b,m);shine=mix(shine,.5,m);}
      }else{
        // Iron: hammered, blue-grey, brown where water runs, bright where it is rubbed.
        float dents=fine.r*.5+mid.r*.5,run=smoothstep(.45,.70,tex(vec2(q.x*.35+w.z*5.,q.y*.05+w.z)).r*.6+mid.g*.4+big.r*.2);
        a=s==0.?mix(vec3(.255,.285,.335),vec3(.42,.45,.50),smoothstep(.3,.7,dents))*(.70+.55*w.z):mix(vec3(.30,.31,.33),vec3(.47,.48,.49),dents);
        a=mix(a,mix(vec3(.27,.155,.085),vec3(.44,.26,.13),fine.g),run*(s==5.?.75:.52));shine=(s==0.?.55:.42)*(1.-run*.75);hard=22.;
        N=normalize(N+(X*(mid.g-.32)+B*(mid.r-.47))*(s==0.?.62:.45)*near+(X*(fine.r-.47)+B*(fine.a-.40))*.30*close);
        // Scratches, all ways.
        float c=smoothstep(.70,.76,tex(vec2(q.x*2.1-q.y*.34,q.y*.13)+w.z*4.).a)*close;a=mix(a,vec3(.62,.64,.66),c*.35);
        float worn=rim*smoothstep(.22,.5,fine.r*.7+mid.r*.4);a=mix(a,vec3(.68,.69,.70),worn*.72);shine+=worn*.35;
      }
      // Moss and lichen in the lee.
      green*=(1.-.6*rim)*(s==3.?.30:1.);a=mix(a,mix(vec3(.20,.25,.085),vec3(.36,.38,.15),fine.r)*(.8+.5*mid.a),green*.88);shine*=1.-green;
      vec3 l=lights(p,N,q.z,0.),c=a*l;float lit=sunny(p,G);
      vec3 R=reflect(-E,N),H=normalize(E+sun);float f=pow(1.-max(0.,dot(N,E)),4.);
      vec3 sky=R.y>0.?heaven(R):vec3(.66,.58,.52);c+=sky*shine*(.16+.55*f)*q.z*(.35+.65*smoothstep(-.4,.2,R.y))+vec3(1.9,1.2,.62)*shine*pow(max(0.,dot(N,H)),hard)*step(0.,dot(G,sun))*lit*.9+glows(p,normalize(N+R*.5),0.)*shine*.35;
      gl_FragColor=vec4(air(soft(c),p),1.);
    }`;
  const head=`attribute vec3 what,loc;attribute vec2 sign;varying vec3 p,nrm,w,q;varying vec2 g;`;
  const geo=K.geometry([['position',pos,3],['normal',nrm,3],['what',what,3],['loc',loc,3],['sign',sign,2]],idx);
  K.put(geo,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:head+`void main(){p=position;nrm=normal;w=what;q=loc;g=sign;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:METAL}));
  // The rivets: one for all.
  {const S=10,R=4,P=[],N=[],I=[];for(let j=0;j<=R;j++)for(let i=0;i<=S;i++){const a=i/S*2*PI,b=j/R*PI/2,c=cos(b),x=[cos(a)*c,sin(a)*c,sin(b)*.8];P.push(...x);N.push(...unit([cos(a)*c,sin(a)*c,sin(b)]));if(i<S&&j<R){const k=j*(S+1)+i;I.push(k,k+1,k+S+2,k,k+S+2,k+S+1);}}
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);const a=new Float32Array(rivets.length*4),b=new Float32Array(rivets.length*4);rivets.forEach(([p,n,r],i)=>{a.set([...p,r],i*4);b.set([...n,rnd()],i*4);});
    g.setAttribute('at',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('to',new THREE.InstancedBufferAttribute(b,4));g.instanceCount=rivets.length;
    K.put(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 at,to;varying vec3 p,nrm,w,q;varying vec2 g;void main(){vec3 n=to.xyz,x=normalize(cross(vec3(0.,1.,.001),n)),y=cross(n,x);p=at.xyz+(x*position.x+y*position.y+n*position.z)*at.w;nrm=x*normal.x+y*normal.y+n*normal.z;w=vec3(2.,0.,to.w);q=vec3(position.xy*at.w,.95);g=vec2(0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:METAL}),false);}
  level.ironStats={corners:pos.length/3,triangles:idx.length/3,rivets:rivets.length};
}
