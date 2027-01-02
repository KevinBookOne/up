// The stone giant's hands. Loaded before giant.js, which asks here for: the parts, where their joints are, how they turn as he walks, their rocks.
// All is laid out as his left hand, seen from the wrist: x to the back of the hand, y up the arm, z to the thumb side; the right hand is its mirror.
const giantHand=(all=>Object.assign(all(),{source:all}))(()=>{
  const {sin,cos,hypot,PI}=Math,D=PI/180,SIZE=.83;   // SIZE: change the whole hand here
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(...a),unit=a=>{const l=len(a);return a.map(v=>v/l);},mid=(a,b)=>a.map((v,i)=>(v+b[i])/2),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

  // ---------- anatomy ----------
  // Fingers from the index: knuckle, the bone's start at the wrist, how far it leans to the thumb side, how each bone bends (from the hand's line, summed up), lengths, half width and half thickness at the four joints.
  // own: what differs in the left and in the right hand (degrees more bend).
  const FINGERS=[
    {name:'index', at:[-1,-55,28.5],from:[3,-5,17],lean:3,bend:[11,35,49],long:[27.5,20.5,17],w:[9.6,8.8,8.1,7.4],t:[10,9,8,7],arch:12,own:[-2,3]},
    {name:'middle',at:[2.5,-58.5,9.5],from:[5,-7,5.5],lean:1,bend:[16,45,61],long:[31,22.5,18],w:[9.8,9,8.3,7.6],t:[10.2,9.2,8.2,7.2],arch:3,own:[1,-1]},
    {name:'ring',  at:[1,-55.5,-9.5],from:[4.5,-4,-6.5],lean:-.5,bend:[19,51,67],long:[28.5,21.5,17.5],w:[9.4,8.6,7.9,7.2],t:[9.8,8.8,7.9,6.9],arch:-7,own:[3,-3]},
    {name:'little',at:[-3.5,-49,-27],from:[2,-7,-18],lean:-2,bend:[22,55,72],long:[23,16.5,15],w:[8.5,7.7,7,6.4],t:[9,8,7.2,6.4],arch:-18,own:[5,0]}];
  // The thumb: from the wrist's palm side forward and down, then beside the index; b: where its back looks.
  const THUMB={name:'thumb',line:[[-6,-12,20],[-13,-35,42],[-18,-57,50],[-23,-76,48]],b:[.42,.12,.9],w:[10.5,10,8.8,7.8],t:[10.5,9.8,8.4,7.2]};
  const PARTS=[...FINGERS.map(f=>f.name),'thumb'],ROOT=Object.fromEntries([...FINGERS.map(f=>[f.name,f.at]),['thumb',THUMB.line[0]]].map(([n,p])=>[n,p.map(v=>v*SIZE)]));

  // ---------- motion ----------
  // The palm looks to the thigh and a little back. The fingers follow the arm late, one after the other, and open and close by a few degrees.
  const TURN=24*D,turn=m=>[0,sin(-TURN*m/2),0,cos(TURN/2)],root=(n,m)=>[ROOT[n][0]*m,ROOT[n][1],ROOT[n][2]];
  const flex=(n,m,w)=>{const i=PARTS.indexOf(n),a=i<4?(3.6+.5*i)*D*cos(w-1.6-.22*i)*m:2.2*D*cos(w-1.9)*m;return [0,0,sin(-a*m/2),cos(a/2)];};

  // ---------- rocks: each stone is what is left between planes [normal, distance, 1: weathered outside] ----------
  function shapes(m){
    let k=m>0?11:47,made=0;const rnd=(a=-1,b=1)=>{k=k+0x6D2B79F5|0;let t=Math.imul(k^k>>>15,1|k);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
    const out={hand:[]};for(const n of PARTS)out[n]=[];
    // From the plan to his own size, side and joint.
    const put=(part,planes,middle,o={})=>{const r=ROOT[part]||[0,0,0],turnBack=v=>[v[0]*m,v[1],v[2]];out[part].push({seed:991*m+37*made++,planes:planes.map(([n,d,s])=>[turnBack(n),d*SIZE-dot(n,r),s]),middle:turnBack(add(middle.map(v=>v*SIZE),r,-1)),fine:3.6,worn:.6,rough:.5,chips:2,...o});};
    const wall=(n,p,s=1)=>{const u=unit(n);return [u,dot(u,p),s];};
    // A long stone from A to B: b its back; at A and B half as wide as w, up to its back by u, down to its palm side by p; cut: how much of its long edges is gone.
    const bar=(A,B,b,w,u,p,{cut=[.38,.5],tilt=.09}={})=>{const U=unit(add(B,A,-1)),S=unit(cross(U,b)),T=cross(S,U),pl=[];
      const side=(s,q,k)=>{const P=[[A,0],[B,1]].map(([c,i])=>add(add(c,S,s*w[i]*k),T,(q>0?u[i]:-p[i])*(q===0?0:k)*Math.abs(q))),e=unit(add(P[1],P[0],-1)),n0=add(add([0,0,0],S,s?s/w[0]:0),T,q?q/((q>0?u:p)[0]):0),n1=add(unit(n0),[rnd(),rnd(),rnd()],tilt);pl.push(wall(add(n1,e,-dot(n1,e)),mid(...P)));};
      side(1,0,1);side(-1,0,1);side(0,1,1);side(0,-1,1);for(const s of [1,-1])for(const q of [1,-1])side(s,q,1-cut[q>0?0:1]*(1+.15*rnd())/2);return pl;};
    const gap=.55,joint=(P,U,V)=>{const n=unit(add(add(U,V),[rnd(),rnd(),rnd()],.12));return [[n,dot(n,P)-gap,0],[n.map(v=>-v),-dot(n,P)-gap,0]];};
    // Dark stone inside, so that no light comes through a joint: like a bar, but its outside counts as deep.
    const core=(part,A,B,b,w,t)=>{const U=unit(add(B,A,-1)),pl=bar(A,B,b,[w,w],[t,t],[t,t]).map(p=>[p[0],p[1],0]);put(part,[...pl,wall(U,B,0),wall(U.map(v=>-v),A,0),[[1,0,0],dot(mid(A,B),[1,0,0])+24+t,1]],mid(A,B),{chips:0,fine:9});};
    // One stone broken in two across n, off from its middle; e: how far from there the two middles are.
    const halves=(part,pl,M,n,off,e,o)=>{n=unit(n);const d=dot(n,M)+off;for(const s of [1,-1])put(part,[...pl,[n.map(v=>v*s),d*s-.45,0]],add(M,n,off-s*e),o);};
    // A worn boulder: middle, half sizes.
    const egg=(part,c,h,n=16,o={})=>{const pl=[],s=rnd(0,6);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),a=s+i*2.39996,d=unit([q*cos(a)+.12*rnd(),y+.12*rnd(),q*sin(a)+.12*rnd()].map((v,j)=>v/h[j]**.7));pl.push([d,d.reduce((s,v,j)=>s+Math.abs(v*h[j])**1.62,0)**(1/1.62)*rnd(.95,1.03)+dot(d,c),1]);}if(o.across)halves(part,pl,c,o.across,0,4,o);else put(part,pl,c,o);};
    // A row of bones: K the joints, b their backs; start: the plane before the first one (none: it begins round, inside the palm).
    const digit=(name,K,b,w,t,start,split)=>{const n=K.length-1,U=[...Array(n)].map((_,i)=>unit(add(K[i+1],K[i],-1)));
      for(let i=0;i<n;i++){const A=K[i],B=K[i+1],W=[w[i],w[i+1]],T=[t[i],t[i+1]],pl=bar(A,B,b[i],W,T,T.map(v=>v*1.05));
        pl.push(i?joint(A,U[i-1],U[i])[1]:start||wall(U[0].map(v=>-v),add(A,U[0],-w[0]*.8)));
        if(i<n-1)pl.push(joint(B,U[i],U[i+1])[0]);
        else{const S=unit(cross(U[i],b[i])),Q=cross(S,U[i]),h=w[n];pl.push(wall(U[i],B));   // a blunt tip, its back flatter than its pad
          for(let j=0;j<6;j++){const a=(j+.5)/6*2*PI+.25*rnd(),d=add(S.map(v=>v*cos(a)),Q,sin(a)),q=sin(a)>.3;pl.push(wall(add(d,U[i],q?.7:1),add(add(B,U[i],-h*(q?.5:.3)),d,h*(.84+.06*rnd()))));}}
        const M=mid(A,B);if(split&&split[0]===i)halves(name,pl,M,add(add(cross(U[i],b[i]),U[i],split[1]),b[i],.3*rnd()),split[2],w[i]*.4);else put(name,pl,M,{chips:i<n-1?2:0});if(i)core(name,add(A,U[i-1],-t[i]*.6),add(A,U[i],t[i]*.6),b[i],w[i+1]*.86,t[i+1]*.84);if(split&&split[0]===i)core(name,A,B,b[i],w[i+1]*.7,t[i+1]*.62);}
    };
    const side=m>0?0:1,lines=FINGERS.map(f=>{const K=[f.at],b=[],l=f.lean*D;f.long.forEach((s,i)=>{const a=(f.bend[i]+f.own[side]*(1+i)*.7+rnd())*D,U=[-sin(a)*cos(l),-cos(a)*cos(l),sin(l)*cos(a*.8)],h=f.arch*D;K.push(add(K[i],unit(U),s));b.push([cos(a)*cos(h),-sin(a)*cos(h),sin(h)]);});return {f,K,b,U:unit(add(K[1],K[0],-1))};});
    // The back of the hand: four long slabs fitted side by side, each ends in its knuckle.
    const bones=lines.map(({f})=>({A:f.from,B:f.at,U:unit(add(f.at,f.from,-1))}));
    lines.forEach(({f,K,b,U},i)=>{const {A,B}=bones[i],h=f.arch*D,back=[cos(h),0,sin(h)],[mine,his]=joint(B,bones[i].U,U),pl=bar(A,B,back,[14,14],[17,f.t[0]+2.2],[12,f.t[0]*.9],{cut:[.12,.12]});
      for(const j of [i-1,i+1])if(lines[j]){const C=bones[j],a=mid(A,C.A),c=mid(B,C.B),e=unit(add(c,a,-1)),n=add(C.B,B,-1),n1=add(n,e,-dot(n,e)),u=unit([0,n1[1],n1[2]]);const v=unit(add(u,[0,1,0],[.10,-.13,.12][Math.min(i,j)]));pl.push([v,dot(v,mid(a,c))-gap,0]);}
        else{const s=i?-1:1,o=add(B,[0,0,s],f.w[0]+.8),a=add(A,[0,0,s],10.5),e=unit(add(o,a,-1)),n=[-.05,0,s];pl.push(wall(add(n,e,-dot(n,e)),o),wall([.75,0,s*.9],add(o,[1,0,0],f.t[0]*.45)));}
      for(const s of [1,-1])pl.push(wall([.15,-.75,s*.75],add(B,[f.t[0]*.3,2,s*f.w[0]*.92])));pl.push(mine,wall([.6,-.75,0],add(B,[f.t[0]+1,0,0])),wall([0,1,.3*rnd()],A,0));const o={rough:.7,worn:.8,chips:0,fine:4},M=mid(A,B);if(i===1+side||i===3-side*3)halves('hand',pl,M,[.1,1,i%2?.55:-.6],i%3?6:-4,4,o);else put('hand',pl,M,o);
      core(f.name,add(B,bones[i].U,-8),add(B,U,8),b[0],f.w[0]*.8,f.t[0]*.74);digit(f.name,K,b,f.w,f.t,his,i===side*2?[0,.8,5]:null);});
    // The thumb and its ball; the web between it and the index.
    const T=THUMB.line,own=side?[1.5,0,-1]:[0,0,0],K=T.map((p,i)=>i>1?add(p,own,i-1):p);digit('thumb',K,[THUMB.b,THUMB.b,THUMB.b],THUMB.w,THUMB.t,0);
    egg('thumb',[-14,-28,24],[11,21,13]);
    egg('hand',[-5,-37,27],[8,15,9],12);
    // The palm: the heel under the little finger, the pads under the finger roots; between them it is hollow.
    egg('hand',[-10,-30,-15.5],[11.5,25,12.5]);egg('hand',[-7.5,-51,15],[8,9.5,17],14);egg('hand',[-8,-46,-14.5],[9,10,16.5],14);
    core('hand',[-1,-4,0],[-2,-48,0],[1,0,0],22,7);core('hand',[-2,-52,24],[-5,-46,-23],[1,0,0],6,5.5);
    // The wrist: a worn stone, broken in two, that sits in the end of the arm.
    egg('hand',[0,1,0],[22.5,17,30],18,{fine:5,rough:.7,chips:2,across:[.1,.45*m,1]});
    out.hand[0].draws=804;return out;   // draws: see giant.js
  }
  const of=Object.fromEntries(PARTS.flatMap(n=>['L','R'].map(L=>[n+L,'hand'+L])));   // the hand each finger belongs to
  return {PARTS,SIZE,of,turn,root,flex,shapes};
});   // (KEEP: source: its own text, for kept.js and the workers)
if(typeof module!=='undefined')module.exports=giantHand;
