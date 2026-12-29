'use strict';
// Skeletons and jars on the ground (TUTORIAL): what is left of earlier climbers. A pick, a shot or a blast breaks them; some
// hold a blue crystal: it hops out, lies there glowing and is taken by coming near, into the count of the mined ones.
// remainsRules: the places in the tutorial's cave, how each stands or sits on the rock, what it holds; pure (Node-tested).
// remainsModel: the parts of the meshes. remains: drawing, breaking, picking up, around a room's play (any on climbRoom).
//
// A place is a line [kind, x, y, z, o]. y: about its floor (up to .6 m over it). kind: 'jar' (tall), 'jug', 'pot', 'shards' (one
// long broken), 'bones' (a skeleton: sits against the nearest wall within 2 m). o, all optional: {gem: 1 or 0 (else dealt from
// the seed), size, yaw: turned (degrees), turn: its legs to one side (degrees), gear: 'helmet', 'pick', 'both' or 'none'}.
// remainsSpots(level, list): the places a level starts with, before its scene is made (no rubble is laid on them). Later ones:
// room.remains.add(list, L, into): L: the rock they stand on, {F, space, look} as a level has them (none: this level), into: what
// to draw them in (none: the scene). They join level.jars, so whatever breaks a jar breaks them; whole=true on one puts it and
// its crystal back.
const remainsRules=(()=>{
  const {min,max,abs,hypot,sin,cos,sqrt,round,floor,PI}=Math,D=PI/180;
  // SEED: the tutorial's deal; IN_JAR, IN_BONES: the part of them that holds a crystal; TAKE: so near your body it is taken (m);
  // HOP: how high it hops (m) and HOP_T how long (s); LIES: before it can be taken (s); BLAST: a bomb breaks them so near (m).
  const SEED=13,IN_JAR=.2,IN_BONES=.7,TAKE=.8,HOP=.42,HOP_T=.5,LIES=.2,BLAST=6;
  // The clay jars: foot: the radius it stands on; prof: its outline [radius, height], then over the lip and down inside.
  const JARS={
    jar:{foot:.06,H:.62,R:.178,prof:[[0,0],[.06,0],[.088,.05],[.158,.19],[.178,.33],[.133,.455],[.07,.53],[.064,.595],[.09,.62],[.064,.618],[.046,.57],[.05,.5]],ears:[.095,.5]},
    jug:{foot:.1,H:.45,R:.148,prof:[[0,0],[.1,0],[.132,.045],[.148,.155],[.132,.265],[.082,.33],[.052,.374],[.055,.418],[.072,.45],[.05,.446],[.036,.4],[.045,.32]],ears:[.088,.36,1]},
    pot:{foot:.13,H:.37,R:.215,prof:[[0,0],[.13,0],[.195,.065],[.215,.16],[.182,.265],[.115,.325],[.106,.345],[.128,.37],[.1,.366],[.085,.33],[.1,.27]]}};
  // The tutorial's cave (cave-room.js), from the floor up.
  const CAVE=[
    ['bones',-.8,.4,-3.9,{gear:'both'}],['pot',1.42,.4,-3.72],['jar',1.92,.4,-3.6],['jug',1.78,.3,-3.12,{yaw:200}],['shards',2.75,.4,-2.8],
    ['jar',3.3,5.2,-5.1],['pot',2.86,5.2,-5.28,{size:.85}],['shards',2.75,5.5,3.3],['pot',.1,5.5,3.5],
    ['bones',3.5,11.1,2.3,{gear:'pick'}],['jug',4.3,16.2,-3.55],['shards',5.05,16.2,-.5],
    ['bones',-4.6,16.4,-1.3,{gear:'helmet'}],['jar',-5.4,23,-3.9],
    // (More of them, along the walls: the owner's wish.)
    ['jar',-2.7,.3,-.4],['pot',-2.7,.3,-1],['jug',-2.9,.3,0],['pot',1.62,.3,1.12],['jug',-3.7,.4,.4],['jar',.9,.4,3.8],
    ['pot',2.3,.5,3.4],['jar',-4.1,.5,.2],['jug',2.3,5.3,-5.8],['pot',1.7,5.3,-5.8],
    ['jar',-.5,5.3,-5],['jar',2.7,5.6,3.8],['jug',2.1,5.6,4],['pot',4.9,11.2,.8],['jug',5.1,11.2,.4],['pot',5.1,16.3,-1],
    ['jar',4.1,16.3,-4],['jug',-4.1,16.5,-4.2],['jar',-3.9,16.5,-4.6],['pot',-5.3,23.1,-4.4],['jug',-5.9,23.1,-3.8],['pot',-3.1,23.1,-5.2],
    ['jar',.3,30.3,-6.6],['jug',-5.9,30.3,-6]];

  // ---------- vectors [x, y, z] ----------
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],UP=[0,1,0];

  function rng(seed){let a=seed>>>0;return ()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
  // Which of the places hold a crystal: a fixed share of the jars and of the skeletons, which ones by the seed.
  function deal(list,seed=SEED){
    const r=rng(seed),out=list.map(q=>!!(q[4]&&q[4].gem));
    for(const [bones,part] of [[false,IN_JAR],[true,IN_BONES]]){
      const all=list.map((q,i)=>i).filter(i=>list[i][0]!=='shards'&&(list[i][0]==='bones')===bones),free=all.filter(i=>!list[i][4]||list[i][4].gem===undefined);
      let n=round(all.length*part)-all.filter(i=>out[i]).length;
      for(let i=free.length-1;i>0;i--){const j=floor(r()*(i+1));[free[i],free[j]]=[free[j],free[i]];}
      for(const i of free)if(n-->0)out[i]=true;
    }
    return out;
  }

  // ---------- on the rock ----------
  // The way out of the rock at a point.
  function normal(F,[x,y,z],e=.08){return unit([F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)]);}
  // The floor at x, z, not more than step over y nor deep under it: a point, or null.
  function ground(L,x,z,y,step=.35){const f=L.space.floorAt(x,z,y,step);return f>y-1?[x,f,z]:null;}
  // A thing of length l lying at x, z, its ends on the floor, r: half its thickness: {a, b}, or null where there is no room.
  function lay(L,x,z,y,yaw,l,r=0){
    const s=sin(yaw)*l/2,c=cos(yaw)*l/2,a=ground(L,x-s,z-c,y),b=ground(L,x+s,z+c,y),m=ground(L,x,z,y);
    if(!a||!b||!m||abs(a[1]-b[1])>l*.7)return null;
    const lift=r+max(0,m[1]-(a[1]+b[1])/2);a[1]+=lift;b[1]+=lift;
    if(L.F(...a)<r*.5||L.F(...b)<r*.5)return null;
    const n=normal(L.F,m);return {a,b,z:n};
  }
  // Where a crystal out of a thing at c comes to rest: open, flat floor near it, clear of the others; or on its own place.
  function rest(L,c,others,r){
    let best=null,most=-1e9;const a0=r()*6.28;
    for(let i=0;i<48;i++){
      const a=a0+i*PI/8,d=[.42,.55,.32][i/16|0],q=ground(L,c[0]+sin(a)*d,c[2]+cos(a)*d,c[1]);if(!q||abs(q[1]-c[1])>.25)continue;
      const n=normal(L.F,q);if(n[1]<.82||L.F(q[0],q[1]+.2,q[2])<.17)continue;
      const near=others.reduce((m,o)=>min(m,hypot(o.at[0]-q[0],o.at[2]-q[2])-(o.kind==='bones'?.45:.2)),1);if(near<.06)continue;
      const w=min(.6,L.F(q[0],q[1]+.7,q[2]))+min(.3,near)-abs(q[1]-c[1])+n[1];if(w>most){most=w;best=q;}
    }
    return best||c.slice();
  }

  // ---------- a jar ----------
  function jar(L,kind,x,y,z,o,r){
    const S=JARS[kind==='shards'?['jar','pot'][floor(r()*2)]:kind],size=(o.size||1)*(.94+r()*.12),at=ground(L,x,z,y,.6);if(!at)return null;
    // It stands square on the floor, up to a small slope; steep: upright, a little sunk in.
    let up=normal(L.F,at,.1);if(up[1]<.94){const k=.34/sqrt(1-up[1]*up[1]);up=unit([up[0]*k,.94,up[2]*k]);}
    const h=S.H*size,q={kind,shape:kind==='shards'?Object.keys(JARS).find(k=>JARS[k]===S):kind,at,up,size,h,r:S.R*size,yaw:o.yaw===undefined?r()*6.28:o.yaw*D,tint:floor(r()*3),seed:r(),
      x:at[0]+up[0]*h/2,y:at[1]+up[1]*h/2-.004,z:at[2]+up[2]*h/2,whole:kind!=='shards'};
    // The pieces of an old broken one, on the floor round it.
    if(kind==='shards'){q.bits=[];for(let i=0;i<9;i++){const a=r()*6.28,d=q.r+.03+r()*.3,b=ground(L,at[0]+sin(a)*d,at[2]+cos(a)*d,at[1]);if(b&&abs(b[1]-at[1])<.2)q.bits.push({at:b,n:normal(L.F,b),yaw:r()*6.28,s:(.05+r()*.075)*size});}}
    return q;
  }

  // ---------- a skeleton ----------
  // Lengths (m): from the hips to the ribs, the ribs, thigh, shin, upper arm, forearm.
  const LOIN=.13,RIBS=.3,THIGH=.4,SHIN=.38,ARM=.28,FORE=.24;
  // The knee or elbow between a and b, bending toward way: {mid, end}; b comes nearer if it is out of reach.
  function joint(a,b,l1,l2,way){
    const d=sub(b,a),l=min(len(d),l1+l2-.004),u=unit(d),x=(l*l+l1*l1-l2*l2)/(2*l),h=sqrt(max(0,l1*l1-x*x)),w=unit(add(way,u,-dot(way,u)));
    return {mid:add(add(a,u,x),w,h),end:add(a,u,l)};
  }
  // Its pieces: {g: which, a, b: along it, z: its front, to: {a, b, z} in the heap, wait: before it falls (s)}.
  function sit(L,x,y,z,o,r){
    const {F,space:K}=L,g0=ground(L,x,z,y,.6);if(!g0)return null;
    // The nearest wall; n: the way out of it, s: to one side.
    const look=(a,t)=>K.rayDistance({origin:{x,y:g0[1]+t,z},direction:{x:sin(a),y:0,z:cos(a)}});
    let far=9,w=0;for(let i=0;i<48;i++){const a=i/24*PI,t=look(a,.5);if(t<far){far=t;w=a;}}
    if(far>2)return null;
    let n=normal(F,[x+sin(w)*far,g0[1]+.5,z+cos(w)*far],.15);n=unit([n[0],0,n[2]]);
    const s=[n[2],0,-n[0]],wall=add(g0,n,-look(Math.atan2(-n[0],-n[2]),.5)),side=r()<.5?-1:1,bend=(r()-.5)*.1;
    // The hips as near the wall as they go so that the back leans on it, t: how far back.
    const dir=t=>[-n[0]*sin(t),cos(t),-n[2]*sin(t)],back=(c,t)=>{const b=add(c,dir(t+.18),LOIN);return [b,add(add(b,dir(t-.04),RIBS),s,bend)];};
    let c=null,t=0;
    for(let d=.1;d<1.4&&!c;d+=.02){
      const g=ground(L,wall[0]+n[0]*d,wall[2]+n[2]*d,g0[1],.5);if(!g||normal(F,g)[1]<.76)continue;
      const h=add(g,UP,.07);if(F(...h)<.066)continue;
      for(t=.9;t>.3;t-=.04){const [p,q]=back(h,t);if(F(...p)>=.05&&F(...q)>=.05&&F(...mid(p,q))>=.045)break;}
      if(t>.3)c=h;
    }
    if(!c)return null;
    const P=[],put=(g,a,b,z,more)=>{const q={g,a,b,z,...more};P.push(q);return q;},base=c[1]-.07,[loin,neck]=back(c,t);
    const at=(f,l,q=c)=>[q[0]+n[0]*f+s[0]*l,q[1],q[2]+n[2]*f+s[2]*l];
    put('pelvis',add(c,UP,-.05),add(c,dir(t*.6),.1),n);put('loin',add(c,dir(t),.03),loin,n);put('ribs',loin,neck,n);
    // The skull, fallen to one side, its face out into the room.
    let sk=add(add(add(neck,dir(t-.5),.055),n,.03),s,side*.012);while(F(...add(sk,UP,.12))<.115&&F(...sk)<.4)sk=add(sk,n,.01);
    const face=unit(add(add(n,s,side*(.15+r()*.3)),UP,-.22)),crown=unit(add(add(UP,s,side*(.25+r()*.2)),n,.12));
    const skull=put('skull',sk,add(sk,crown,.2),face);
    // Legs: one drawn up, one stretched out, as far as the floor goes.
    const turn=(o.turn||0)*D+(r()-.5)*.2,legs=[];
    for(const i of [0,1]){
      const m=i?1:-1,up=(side>0)===!!i,hip=at(.02,m*.075);let best=null;
      for(const a of [m*(up?.1:.26)+turn,m*.5+turn,m*.05+turn,m*.9,m*1.25,-m*.3])for(let l=up?.45:.75;l>.3;l-=.05){
        const g=ground(L,hip[0]+(n[0]*cos(a)+s[0]*sin(a))*l,hip[2]+(n[2]*cos(a)+s[2]*sin(a))*l,base,.3);
        // (The floor goes on under the whole boot.)
        const e=g&&ground(L,hip[0]+(n[0]*cos(a)+s[0]*sin(a))*(l+.13),hip[2]+(n[2]*cos(a)+s[2]*sin(a))*(l+.13),base,.3);
        if(!e||abs(g[1]-base)>.3||normal(F,g)[1]<.72)continue;
        if(!best||l>best.l+.12)best={g,l,a};
        break;
      }
      if(!best)best={g:at(.4,m*.1,[c[0],base,c[2]]),l:.4,a:0};
      const f=unit([n[0]*cos(best.a)+s[0]*sin(best.a),0,n[2]*cos(best.a)+s[2]*sin(best.a)]),flat=best.l<.6,q=joint(hip,add(best.g,UP,flat?.1:.055),THIGH,SHIN,add(add(UP,s,m*(flat?.12:.3)),f,.1));
      put('thigh',hip,q.mid,f,{i});put('shin',q.mid,q.end,f,{i});
      // The boot: on its sole, or on its heel with the toes up and fallen outwards.
      const leg=flat?UP:unit(sub(q.mid,q.end)),sole=flat?add(best.g,UP,.004):add(q.end,leg,-.075);
      put('boot',sole,add(sole,leg,.1),flat?f:add(UP,s,m*.8),{i});
      legs.push({q,f,flat,g:best.g});
    }
    // Arms: one hand on the floor beside it, the other in its lap.
    for(const i of [0,1]){
      const m=i?1:-1,lap=m===side,sh=add(add(neck,s,m*.15),n,.01);let h=null;
      if(!lap)for(const [f,l] of [[.12,.33],[.25,.3],[.02,.36],[.3,.2]]){const g=ground(L,c[0]+n[0]*f+s[0]*l*m,c[2]+n[2]*f+s[2]*l*m,base,.3);if(g&&abs(g[1]-base)<.2){h=add(g,UP,.028);break;}}
      if(!h)h=add(add(mid(legs[i].q.mid,at(0,m*.05)),UP,.05),s,-m*.05);
      const q=joint(sh,h,ARM,FORE,add(add(s.map(v=>v*m),n,-.35),UP,-.1)),out=unit(add(n,s,lap?-m*.8:m*.3));
      put('arm',sh,q.mid,n,{i});put('fore',q.mid,q.end,n,{i});put('hand',q.end,add(q.end,unit(add(out,UP,lap?-.25:-.05)),.1),UP,{i});
    }
    // Its pack leans by it, where there is room for it.
    const gear=o.gear===undefined?['helmet','pick','both','none'][floor(r()*4)]:o.gear;let pack=null;
    for(const m of [side,-side])for(const [f,l] of [[.1,.4],[.2,.42],[0,.42],[.3,.44],[.5,.36],[.62,.1]]){
      const g=pack?null:ground(L,c[0]+n[0]*f+s[0]*l*m,c[2]+n[2]*f+s[2]*l*m,base,.3);if(!g||abs(g[1]-base)>.22||normal(F,g)[1]<.76)continue;
      let v=.3;const lean=k=>unit(add(add(UP,n,-k),s,-m*.06));while(v>-.1&&F(...add(add(g,lean(v),.33),n,-.07))<.03)v-=.05;
      if(F(...add(g,UP,.2))<.09)continue;
      pack={g,m,up:lean(v),z:unit(add(n,s,m*(.2+r()*.3)))};
    }
    if(pack){const g=add(pack.g,UP,.002);put('pack',g,add(g,pack.up,.33),pack.z,{still:true});const top=add(add(g,pack.up,.31),cross(cross(pack.up,pack.z),pack.up),-.075);put('flap',top,add(top,pack.up,.05),pack.z,{pack:true});}
    // An old helmet and a broken pickaxe on the floor.
    const lie=(g,l,rad,tries,more)=>{for(const [f,d] of tries)for(const m of [-side,side]){
      const p=add(at(f,d*m),UP,.05);if(pack&&hypot(p[0]-pack.g[0],p[2]-pack.g[2])<(l>.2?.32:.27)||legs.some(e=>[e.q.end,mid(e.q.mid,e.q.end),e.q.mid,add(e.g,e.f,.14)].some(v=>hypot(p[0]-v[0],p[2]-v[2])<(l>.2?.18:.27))))continue;
      const q=lay(L,p[0],p[2],base,Math.atan2(n[0],n[2])+m*(.5+r()*.5),l,rad);if(q&&abs(q.a[1]-base)<.25)return put(g,q.a,q.b,q.z,{still:true,...more});}return null;};
    if(gear==='pick'||gear==='both'){const q=lie('axe',.34,.02,[[.34,.44],[.5,.5],[.62,.36],[.2,.55],[.72,0],[.8,.3]]);if(q){const h=mid(q.a,q.b),d=unit(sub(q.b,q.a));q.z=cross(q.z,d);const e=lay(L,h[0]-d[0]*.34+n[0]*.09,h[2]-d[2]*.34+n[2]*.09,base,Math.atan2(d[0],d[2])+.7,.2,.02);if(e)put('haft',e.a,e.b,e.z,{still:true});}}
    if(gear==='helmet'||gear==='both'){const q=lie('helmet',.12,0,[[.5,.42],[.66,.46],[.3,.52],[.6,.1],[.78,.1],[.62,-.02],[.8,.55]]);if(q){const m=mid(q.a,q.b),u=unit(add(q.z,s,.12));q.a=add(m,u,-.004);q.b=add(q.a,u,.12);q.z=unit(add(n,s,(r()-.5)*1.6));}}
    heap(L,P,{c,base,n,s,side,at},r);
    // What a pick or a shot meets: balls [x, y, z, radius].
    const balls=[[...add(sk,crown,.1),.14],[...mid(loin,neck),.2],[...c,.17],...legs.flatMap(({q,g})=>[[...q.mid,.1],[...mid(q.mid,q.end),.1],[...mid(at(0,0),q.mid),.1],[...add(g,UP,.07),.1]])];
    if(pack)balls.push([...add(pack.g,pack.up,.17),.21]);
    const chest=mid(loin,neck);
    return {kind:'bones',bones:true,at:[c[0],base,c[2]],n,gear,pieces:P,balls,skull,x:chest[0],y:chest[1],z:chest[2],from:pack?add(pack.g,pack.up,.3):chest,r:.35,h:.7,whole:true,seed:r()};
  }
  // Where each piece comes to lie when it falls: [forward, to its side, turned, half thickness, lift] about the hips; of two: the
  // left, the right. All out of order, or the heap still looks like someone sitting.
  const HEAP={ribs:[.14,-.04,-1.9,.1,0],pelvis:[.05,.2,.5,.05,0],loin:[.44,-.16,1.4,.02,0],skull:[.7,.17,0,.02,0],
    thigh:[[.3,.16,1.25,.024,.012],[.44,-.06,.75,.024,.03]],shin:[[.52,.02,-.9,.022,.02],[.24,.36,.35,.022,.01]],boot:[[.7,.12,.2,.05,0],[.4,.42,.2,.05,0]],
    arm:[[.08,.36,2.4,.018,.01],[.5,.2,1.7,.018,.045]],fore:[[.36,.4,1.3,.016,.01],[.66,-.1,1.2,.016,.01]],hand:[[.56,.36,1.4,.014,.01],[.76,.16,.4,.014,.01]]};
  function heap(L,P,{base,n,s,side,at},r){
    const face=Math.atan2(n[0],n[2]);
    for(const q of P){
      if(q.still){q.to=null;continue;}
      if(q.pack){// the flap thrown open
        q.to={a:q.a,b:add(q.a,unit(add(unit(sub(q.b,q.a)),q.z,-1.9)),.05),z:unit(add(q.z,unit(sub(q.b,q.a)),1.6))};q.wait=.02;continue;}
      const [f,d,yaw,rad,lift]=HEAP[q.g][q.i]&&HEAP[q.g][q.i].length?HEAP[q.g][q.i]:HEAP[q.g],m=q.i===undefined?side:q.i?1:-1,l=len(sub(q.b,q.a));let to=null;
      for(let k=1;k>.1&&!to;k-=.09){
        const p=at(f*k+(r()-.5)*.08,d*m*(k*.6+.4)+(r()-.5)*.08),e=lay(L,p[0],p[2],base,face+yaw*m+(r()-.5)*.7,max(.06,l),rad);
        if(e&&abs(e.a[1]-base)<.3&&e.z[1]>.7&&L.F(...add(mid(e.a,e.b),UP,.08))>.09)to=e;
      }
      if(!to){const a=[...at(.12,.06*m)];a[1]=base+rad+.02;to={a,b:add(a,s,l),z:UP};}
      const up=to.z,h=mid(to.a,to.b);
      if(q.g==='skull'){const u=unit(add(add(up,s,side*.42),n,-.25)),a=add(h,up,-.008-.06*(1-dot(u,up)));to={a,b:add(a,u,l),z:unit(add(add(n,s,-side*.3),UP,.12))};}
      else if(q.g==='pelvis'){const u=unit(add(up,n,.9)),a=add(h,up,.0);to={a,b:add(a,u,l),z:unit(add(up,n,-1))};}
      else if(q.g==='boot'){const u=unit(add(add(up,s,m*2.2),n,(r()-.5)));const a=add(h,u,-.05);to={a,b:add(a,u,l),z:unit(add(n,s,(r()-.5)*1.4))};}
      else if(lift){to.a=add(to.a,up,lift+r()*.02);to.b=add(to.b,up,lift+r()*.02);}
      if(q.g==='ribs')to.z=unit(add(add(up,n,.9),s,side*.6));
      q.to=to;q.wait={skull:.05,hand:.02,fore:.03,arm:.05,ribs:.1,loin:.14,pelvis:.16}[q.g]??.08;q.wait+=r()*.05;
    }
  }
  // Seconds from the blow until a piece lies still.
  const GRAVITY=11,drop=q=>q.to?max(.12,sqrt(2*max(.02,mid(q.a,q.b)[1]-mid(q.to.a,q.to.b)[1])/GRAVITY)):0,falls=q=>q.to?(q.wait||0)+drop(q)*1.7:0;
  // Of the way t seconds after the blow: {k: across and turned 0..1, y: how far still over its place (m)}.
  function fallen(q,t){
    const T=drop(q),u=t-(q.wait||0),h=max(.02,mid(q.a,q.b)[1]-mid(q.to.a,q.to.b)[1]);if(u<=0)return {k:0,y:h};
    const e=min(1,u/(T*1.25)),k=1-(1-e)*(1-e);
    if(u<T)return {k,y:h-GRAVITY*u*u/2};
    const b=(u-T)/(T*.7);return {k,y:b<1?min(.05,h*.16)*4*b*(1-b):0};
  }

  // ---------- all of a list ----------
  function place(L,list,seed=SEED){
    const gems=deal(list,seed),out=[];
    list.forEach(([kind,x,y,z,o={}],i)=>{
      const r=rng(seed*7919+i*104729+1),q=kind==='bones'?sit(L,x,y,z,o,r):jar(L,kind,x,y,z,o,r);
      if(!q)throw new Error('remains: no place for '+kind+' '+i+' at '+[x,y,z]);
      q.gem=gems[i];q.i=i;out.push(q);
    });
    // (Where its crystal comes to rest: when all of them stand.)
    for(const q of out)if(q.gem)q.rest=rest(L,q.from?[q.from[0],q.at[1],q.from[2]]:q.at,out,rng(seed+q.i));
    return out;
  }
  // Whether something stands or sits at x, y, z (or a crystal comes to lie there).
  const on=(all,x,y,z)=>all.some(q=>abs(y-q.at[1])<.6&&((q.pieces||[]).some(e=>hypot(mid(e.a,e.b)[0]-x,mid(e.a,e.b)[2]-z)<.3)||hypot(q.at[0]-x,q.at[2]-z)<(q.bones?.5:q.r+.14)||!!q.rest&&hypot(q.rest[0]-x,q.rest[2]-z)<.25));
  // Where a ray (unit d) meets a skeleton: metres, or Infinity.
  function hit(o,d,balls){
    let b=Infinity;
    for(const [x,y,z,r] of balls){const a=[x-o[0],y-o[1],z-o[2]],t=dot(a,d),q=r*r-dot(a,a)+t*t;if(q<0)continue;const e=t-sqrt(q);if(t+sqrt(q)>0)b=min(b,max(0,e));}
    return b;
  }
  // A crystal on its way out of c to its rest q, t seconds in.
  function hop(c,q,t){const k=min(1,max(0,t/HOP_T));return [c[0]+(q[0]-c[0])*k,c[1]+(q[1]-c[1])*k+4*HOP*k*(1-k),c[2]+(q[2]-c[2])*k];}
  // Near enough to take it: from anywhere on your body, feet at p.
  const takes=(p,q)=>hypot(q[0]-p.x,q[1]-min(max(q[1],p.y),p.y+1.7),q[2]-p.z)<=TAKE;
  return {SEED,IN_JAR,IN_BONES,TAKE,HOP,HOP_T,LIES,BLAST,JARS,CAVE,deal,place,on,normal,ground,rest,hit,hop,takes,fallen,falls,rng,add,sub,mid,unit,cross,dot,len};
})();

// Gives a level its first places (tutorial.js).
function remainsSpots(level,list){level.remains=remainsRules.place(level,list);level.clear=(x,y,z)=>!remainsRules.on(level.remains,x,y,z);return level;}

// ---------- the meshes' parts (THREE's geometry only; also in Node) ----------
// remainsModel(q): what one placed thing is made of: [{q: its piece or null, when: 'whole', 'broken' or 'both', pos, nrm: in the
// piece's own frame, tint, look: [material, x, y, z: where on it], shine: 0..1 how open it lies, idx}]. The frame: y along a to b, z: its front.
// Materials: 0 clay, 1 bone, 2 cloth and leather, 3 metal, 4 the dark inside.
const remainsModel=(()=>{
  const {sin,cos,PI,abs,min,max,hypot,floor}=Math,V=THREE.Vector3;
  const CLAY=[[.74,.36,.19],[.78,.55,.28],[.6,.3,.19]],BONE=[.83,.76,.58],OLD=[.68,.6,.43],HOLE=[.055,.04,.03],LEATHER=[.42,.25,.13],DARK=[.22,.13,.07],CLOTH=[.23,.35,.42],BLANKET=[.46,.17,.11],TROUSERS=[.35,.28,.19],
    BRASS=[.72,.52,.22],RUST=[.44,.29,.2],PAINT=[.7,.47,.13],AXE=()=>typeof pickaxe!=='undefined'&&pickaxe.LOOK==='old'?{TAPE:[.5,.27,.13],SHAFT:[.24,.2,.17]}:{TAPE:[.115,.12,.13],SHAFT:[.18,.185,.20],CLOTH:[.44,.15,.115]};// (the broken pickaxe: as weapon.js has yours)
  const M=new THREE.Matrix4(),N3=new THREE.Matrix3(),Q=new THREE.Quaternion(),E=new THREE.Euler(),v=new V();
  function part(q,when='both'){
    const P={q,when,pos:[],nrm:[],tint:[],look:[],shine:[],idx:[]};
    // A geometry at [x,y,z], turned [rx,ry,rz], in a colour and a material; o: {s: scale, open: 0 deep inside .. 1, flat: hard edges}.
    P.put=(g,c,mat,at=[0,0,0],rot=[0,0,0],o={})=>{
      if(o.flat){g=g.index?g.toNonIndexed():g;g.computeVertexNormals();}
      const s=o.s||[1,1,1],b=P.pos.length/3,A=g.attributes.position,B=g.attributes.normal;M.compose(new V(...at),Q.setFromEuler(E.set(...rot,'YXZ')),new V(...s));N3.getNormalMatrix(M);
      for(let i=0;i<A.count;i++){
        v.fromBufferAttribute(A,i).applyMatrix4(M);P.pos.push(v.x,v.y,v.z);P.look.push(mat,v.x,v.y,v.z);
        v.fromBufferAttribute(B,i).applyMatrix3(N3).normalize();P.nrm.push(v.x,v.y,v.z);P.tint.push(...c);P.shine.push(o.open===undefined?1:o.open);
      }
      if(g.index)for(const i of g.index.array)P.idx.push(b+i);else for(let i=0;i<A.count;i++)P.idx.push(b+i);
      return P;
    };
    return P;
  }
  const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),ball=(a,b)=>new THREE.SphereGeometry(1,a,b),pt=(x,y)=>new THREE.Vector2(x,y);
  // Bends every corner of a geometry: f(point).
  const warp=(g,f)=>{const A=g.attributes.position;for(let i=0;i<A.count;i++){v.fromBufferAttribute(A,i);f(v);A.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;};
  // A long bone of length l and thickness w, knobbed at both ends.
  const long=(l,w)=>new THREE.LatheGeometry([[0,0],[w*1.35,.004],[w*1.6,.022],[w*1.05,.055],[w*.78,l*.35],[w*.78,l*.65],[w*1.05,l-.055],[w*1.65,l-.022],[w*1.35,l-.004],[0,l]].map(q=>pt(...q)),6);
  // A bar through points, r thick.
  const bar=(points,r,n=points.length*2,seg=4)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(q=>new V(...q))),n,r,seg);
  // Torn cloth round a limb from y0 to y1: open below, its hem in rags. arc: how much of the round.
  const rag=(r0,r1,y0,y1,rnd,arc=2*PI,from=0)=>{const n=11,g=new THREE.CylinderGeometry(r1,r0,y1-y0,n,3,true,from,arc),A=g.attributes.position;
    for(let i=0;i<A.count;i++){const k=i/(n+1)|0,j=i%(n+1),t=arc>6.2&&j===n?0:j;if(k===3)A.setY(i,A.getY(i)+((t*7+3)%5)*.018*(1+rnd));else if(k){const w=1+((t*5+k*3)%4-1.5)*.05;A.setXYZ(i,A.getX(i)*w,A.getY(i),A.getZ(i)*w);}}
    g.translate(0,(y0+y1)/2,0);g.computeVertexNormals();return g;};

  // ---------- jars ----------
  // The outline up to height top, its rim broken there if it is not the jar's own.
  function pot(P,S,k,c,seed,top=9){
    const cut=top<S.H,out=S.prof.slice(0,S.prof.findIndex(q=>q[1]===S.H)+1),prof=[];
    if(cut){for(let i=0;i<out.length&&out[i][1]<top;i++)prof.push(out[i]);const i=prof.length,a=out[i-1],b=out[i]||a,t=(top-a[1])/((b[1]-a[1])||1);prof.push([a[0]+(b[0]-a[0])*t,top]);}
    else prof.push(...out);
    const n=11,jag=i=>cut?(((i%n)*37+floor(seed*50))%7/7-.35)*.3*top:0;
    const shell=(list,mat,col,open,flip)=>{
      const g=new THREE.LatheGeometry(list.map(q=>pt(q[0]*k,q[1]*k)),n),A=g.attributes.position,m=list.length;
      if(cut)for(let i=0;i<A.count;i++){const y=A.getY(i)/k;A.setY(i,(y+jag(i/m|0)*max(0,(y-top*.45)/(top*.55)))*k);}
      if(flip){const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t;}}
      g.computeVertexNormals();
      // (LatheGeometry's seam: both ends share one normal.)
      const B=g.attributes.normal;for(let j=0;j<m;j++){const a=j,b=n*m+j;v.set(B.getX(a)+B.getX(b),B.getY(a)+B.getY(b),B.getZ(a)+B.getZ(b)).normalize();B.setXYZ(a,v.x,v.y,v.z);B.setXYZ(b,v.x,v.y,v.z);}
      P.put(g,col,mat,[0,0,0],[0,0,0],{open});
    };
    shell(prof,0,c,1);
    // Inside: the neck's dark throat, or the hollow of a broken one.
    if(cut)shell(prof.map(([r,y],i)=>[max(0,r-.014),i<2?y+.014:y]),0,c.map(q=>q*.5),.35,true);
    else{shell(S.prof.slice(out.length-1),0,c.map(q=>q*.8),.6);const q=S.prof[S.prof.length-1];P.put(new THREE.CircleGeometry(q[0]*k*1.2,8).rotateX(-PI/2),HOLE,4,[0,q[1]*k,0]);
      const [x,y,one]=S.ears||[0,0,0];for(const m of x?one?[1]:[-1,1]:[])P.put(bar([[m*x*.72,y+.055,0],[m*(x+.05),y+.05,0],[m*(x+.055),y-.03,0],[m*(x+.02),y-.115,0]].map(q=>q.map(w=>w*k)),.013*k,7,5),c.map(q=>q*.9),0);}
    return P;
  }
  // The look of clay counts its height from 0 to 1 (the painted bands).
  const banded=(P,H,seed)=>{for(let i=0;i<P.look.length;i+=4)if(!P.look[i])P.look[i+2]/=H;return P;};
  // A piece of a broken jar, about 1 across, curved.
  function shard(seed=0){
    const n=5,pos=[],R=i=>.42+.16*(((i*3+floor(seed*9))%5)/4),P=(i,y)=>{const a=(i+.3*sin(i*7+seed*20))/n*2*PI,r=R(i),x=cos(a)*r,z=sin(a)*r*.8;return [x,y-x*x*.7,z];},top=[0,.09,0],low=[0,-.01,0];
    for(let i=0;i<n;i++){const j=(i+1)%n,a=P(i,.07),b=P(j,.07),c=P(i,-.03),d=P(j,-.03);pos.push(...top,...b,...a,...low,...c,...d,...a,...b,...d,...a,...d,...c);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;
  }

  // ---------- bones and gear: each in its own frame, foot at 0, along y ----------
  const make={
    skull(P){
      P.put(warp(ball(10,8),p=>{p.x*=.073*(p.z>0?1-.1*p.z:1);p.y*=.07;p.z*=.092;}),BONE,1,[0,.128,-.014]);
      // The face, narrowing to the teeth; brow, cheeks, the hollows of the eyes and the nose, teeth, the jaw dropped open.
      P.put(warp(new THREE.BoxGeometry(1,1,1,2,3,1),p=>{const t=p.y+.5;p.x*=.066+.05*t-.012*sin(PI*t);p.y=p.y*.1;p.z=p.z*.06+(p.z>0?.01*t:0);}),BONE,1,[0,.084,.05]);
      P.put(box(.106,.017,.026),BONE,1,[0,.133,.069],[-.2,0,0],{flat:true});
      for(const m of [-1,1]){
        P.put(ball(7,5),HOLE,4,[m*.027,.107,.079],[0,m*.25,m*.2],{s:[.0235,.0225,.013],open:.3});
        P.put(box(.024,.018,.05),OLD,1,[m*.05,.08,.052],[0,m*.35,0],{flat:true});
        P.put(box(.014,.028,.075),BONE,1,[m*.034,.014,.022],[.32,m*.12,0],{flat:true});
      }
      P.put(ball(4,3),HOLE,4,[0,.077,.083],[0,0,0],{s:[.0095,.016,.01],open:.3});
      P.put(box(.056,.03,.05),HOLE,4,[0,.026,.05],[0,0,0],{open:.2});
      for(let i=0;i<5;i++)P.put(box(.0095,.014,.012),BONE,1,[(i-2)*.0115,.04,.076-abs(i-2)*.004],[0,0,0],{flat:true});
      P.put(box(.054,.026,.018),BONE,1,[0,-.008,.052],[.32,0,0],{flat:true});for(let i=0;i<4;i++)P.put(box(.0095,.012,.01),OLD,1,[(i-1.5)*.012,.009,.055],[.3,0,0],{flat:true});
    },
    ribs(P,q,l,r){
      // Back bone, six pairs of ribs sloping down to the breastbone, shoulder blades, collar bones, and a torn vest.
      for(let i=0;i<7;i++)P.put(box(.036,.03,.036),i%2?OLD:BONE,1,[0,.02+i*.043,.004],[0,0,0],{flat:true});
      const W=[.118,.13,.13,.122,.107,.083],Z=[.12,.155,.165,.155,.135,.1];
      for(let i=0;i<6;i++)for(const m of [-1,1]){
        const y=.035+i*.047,w=W[i],z=Z[i],out=i?.012:.07;
        P.put(bar([[m*.014,y+.012,-.004],[m*w*.7,y+.014,-.012],[m*w,y-.008,z*.4],[m*w*.8,y-.03,z*.82],[m*out,y-.034+.01*i,z]],.0105,8,4),BONE,1,[0,0,0],[0,0,0],{open:.85});
      }
      P.put(box(.034,.15,.014),BONE,1,[0,.17,.155],[-.2,0,0],{flat:true});
      for(const m of [-1,1]){
        P.put(bar([[m*.015,.272,.1],[m*.08,.292,.075],[m*.15,.29,.01]],.0095,5,4),BONE,1);
        P.put(warp(new THREE.CylinderGeometry(.052,.012,.12,3),p=>{p.z*=.25;}),OLD,1,[m*.092,.215,-.022],[.05,m*.3,m*.15],{flat:true});
        P.put(ball(6,4),BONE,1,[m*.152,.28,.005],[0,0,0],{s:[.022,.022,.022]});
      }
      P.put(rag(.142,.128,-.02,.27,r(),3.9,1.19),CLOTH,2,[0,0,.05],[0,0,0],{s:[1,1,.95],open:.8});
      P.put(rag(.1,.085,.2,.33,r(),2*PI),BLANKET,2,[0,.02,.03],[.18,0,0],{s:[1,.62,.9]});
    },
    loin(P,q,l){for(let i=0;i<3;i++)P.put(box(.042,.03,.038),i%2?OLD:BONE,1,[0,.012+i*l/3,0],[0,i*.12,0],{flat:true});},
    pelvis(P){
      P.put(warp(box(.07,.09,.03),p=>{if(p.y<0)p.x*=.45;}),OLD,1,[0,.05,-.035],[.15,0,0],{flat:true});
      for(const m of [-1,1]){
        P.put(warp(ball(8,6),p=>{p.x*=.018;p.y*=.062;p.z*=.062;p.x+=m*.35*p.z*(p.z<0?.9:.2);}),BONE,1,[m*.082,.07,.005],[0,0,-m*.42]);
        P.put(new THREE.TorusGeometry(.028,.012,4,8),BONE,1,[m*.036,.0,.025],[-.3,m*.5,0],{flat:true});
      }
      P.put(rag(.15,.125,-.012,.085,.2,2*PI),TROUSERS,2,[0,0,.01],[0,0,0],{s:[1,1,.72]});
    },
    thigh(P,q,l,r){P.put(long(l,.0165),BONE,1);P.put(rag(.062,.075,-.24-r()*.06,0,r()),TROUSERS,2,[0,0,0],[PI,0,0]);},
    shin(P,q,l,r){P.put(long(l,.0145),BONE,1);P.put(long(l*.93,.0075),OLD,1,[q.i?.024:-.024,.012,-.008]);if(q.i)P.put(rag(.046,.056,-.17-r()*.06,.02,r()),TROUSERS,2,[0,0,0],[PI,0,0]);},
    arm(P,q,l,r){P.put(long(l,.0125),BONE,1);if(!q.i)P.put(rag(.052,.06,-.15,.0,r()),CLOTH,2,[0,0,0],[PI,0,0]);},
    fore(P,q,l){P.put(long(l,.0085),BONE,1,[-.0115,0,0]);P.put(long(l*.96,.0078),OLD,1,[.0125,0,.003],[0,0,-.03]);},
    hand(P){P.put(box(.046,.045,.014),OLD,1,[0,.026,0],[0,0,0],{flat:true});for(let i=0;i<4;i++)P.put(bar([[(i-1.5)*.012,.045,0],[(i-1.5)*.016,.085,.006],[(i-1.5)*.019,.118-abs(i-1.3)*.008,-.006]],.0055,3,4),BONE,1);P.put(bar([[.022,.012,0],[.042,.04,-.004],[.045,.066,-.008]],.0055,3,4),BONE,1);},
    boot(P){
      const c=LEATHER,g=warp(new THREE.BoxGeometry(1,1,1,2,2,4),p=>{const t=p.z+.5,up=p.y+.5;p.x*=(.076+.014*sin(PI*min(1,t*1.1)))*(1-.28*up)*(t>.95?.72:1);p.y=.016+up*(.088-.052*max(0,(t-.25)/.75));p.z=-.055+t*.235;});
      P.put(g,c,2);P.put(new THREE.CylinderGeometry(.05,.043,.115,9,1,true),c.map(q=>q*.9),2,[0,.125,-.012]);P.put(new THREE.CircleGeometry(.045,9).rotateX(-PI/2),HOLE,4,[0,.165,-.012],[0,0,0],{open:.3});
      P.put(new THREE.TorusGeometry(.05,.008,4,9).rotateX(PI/2),DARK,2,[0,.182,-.012]);P.put(warp(new THREE.BoxGeometry(1,1,1,2,1,4),p=>{const t=p.z+.5;p.x*=(.084+.014*sin(PI*min(1,t*1.1)))*(t>.95?.74:1);p.y=.008+p.y*.016;p.z=-.06+t*.247;}),DARK,2);
      for(let i=0;i<3;i++)P.put(box(.045,.006,.008),BRASS,3,[0,.098-.012*i,.022+.026*i],[-.35,0,0]);
    },
    pack(P){
      // Soft leather, sagging: body, pocket, straps with buckles, a rolled blanket on top, dark inside.
      P.put(warp(new THREE.BoxGeometry(1,1,1,4,5,3),p=>{const t=p.y+.5,b=1+.16*sin(PI*min(1,t*1.25+.05));p.x*=.27*b*(1-.12*t);p.z*=.165*b*(1-.2*t);p.y=t*.3;const e=min(.5-abs(p.x)/.31,.3);p.y+=t>.5?-.02*(1-e):0;}),LEATHER,2);
      P.put(box(.215,.01,.105),HOLE,4,[0,.302,0],[0,0,0],{open:.2});
      P.put(warp(new THREE.BoxGeometry(1,1,1,3,2,1),p=>{p.x*=.17*(p.z>0?.86:1);p.y*=.12;p.z*=.045;}),LEATHER.map(q=>q*.86),2,[0,.085,.1]);
      P.put(box(.18,.014,.05),DARK,2,[0,.148,.1],[.15,0,0]);
      for(const m of [-1,1]){P.put(box(.022,.3,.012),DARK,2,[m*.085,.16,-.088]);P.put(bar([[m*.075,.29,-.075],[m*.1,.24,-.13],[m*.105,.1,-.125],[m*.095,.03,-.08]],.011,6,4),DARK,2);}
    },
    flap(P){
      // Hinged at the back of the pack's mouth, over its top and down its front.
      const n=5,w=[.24,.25,.25,.24,.2,.17],q=[[0,0],[.035,.05],[.03,.125],[-.01,.172],[-.075,.186],[-.14,.18]],pos=[],idx=[];
      for(let i=0;i<=n;i++)for(const [m,o] of [[-1,0],[-.4,.006],[.4,.006],[1,0]])pos.push(m*w[i]/2,q[i][0]+o,q[i][1]);
      for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j;idx.push(a,a+4,a+1,a+1,a+4,a+5);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
      P.put(g,LEATHER.map(v=>v*1.18),2);for(const m of [-1,1]){P.put(box(.02,.11,.006),DARK,2,[m*.055,-.075,.19]);P.put(box(.03,.026,.01),BRASS,3,[m*.055,-.115,.193]);}
      P.put(new THREE.CylinderGeometry(.047,.047,.31,9).rotateZ(PI/2),BLANKET,2,[0,.085,.055]);for(const m of [-1,1])P.put(new THREE.CylinderGeometry(.051,.051,.02,9).rotateZ(PI/2),DARK,2,[m*.085,.085,.055]);
    },
    helmet(P){
      P.put(new THREE.SphereGeometry(.125,12,5,0,2*PI,0,PI/2),PAINT,3,[0,.012,0],[0,0,0],{s:[.92,.95,1.1]});P.put(new THREE.CylinderGeometry(.128,.142,.014,12),PAINT.map(v=>v*.85),3,[0,.012,.006],[0,0,0],{s:[.94,1,1.13]});
      P.put(bar([[0,.03,-.137],[0,.105,-.08],[0,.137,0],[0,.105,.08],[0,.04,.137]],.009,8,4),PAINT.map(v=>v*.75),3);
      P.put(new THREE.CylinderGeometry(.03,.026,.035,8).rotateX(PI/2),RUST,3,[0,.066,.137]);P.put(new THREE.CircleGeometry(.022,8),[.35,.4,.38],3,[0,.066,.156]);
      P.put(ball(6,4),HOLE,4,[.077,.082,.055],[0,0,.7],{s:[.026,.012,.017],open:.3});// the dent that did it
    },
    // The player's pickaxe (weapon.js), long rusted: the head with a stump of its shaft, and the broken off grip.
    axe(P){
      const {SHAFT,CLOTH}=AXE(),k=1.35,at=(x,y,z)=>[x*k,(y-.13)*k,z*k],b=(w,h,d,x,y,z,c=RUST,m=3,rot)=>P.put(box(w*k,h*k,d*k),c,m,at(x,y,z),rot,{flat:true});
      b(.026,.2,.032,0,.235,0,SHAFT,2);b(.012,.03,.012,.006,.125,.004,SHAFT.map(v=>v*1.6),2,[.1,0,.15]);b(.01,.022,.01,-.007,.128,-.006,SHAFT.map(v=>v*1.6),2,[-.15,0,-.1]);
      b(.042,.05,.06,0,.37,0);b(.024,.032,.05,0,.372,-.05);b(.022,.028,.04,0,.364,-.092);b(.018,.024,.035,0,.352,-.128);b(.014,.02,.03,0,.338,-.16);b(.04,.016,.075,0,.38,.06);b(.05,.03,.02,0,.378,.1);
      b(.026,.006,.05,0,.391,-.05,[.62,.56,.5]);b(.024,.006,.04,0,.38,-.092,[.62,.56,.5]);
      if(CLOTH){b(.035,.013,.041,0,.297,0,CLOTH,2,[.05,0,.06]);b(.034,.012,.040,0,.282,0,CLOTH.map(v=>v*.8),2,[-.06,0,-.05]);b(.005,.05,.016,.021,.262,.014,CLOTH,2,[.2,0,.12]);}// (what is left of its red cloth)
    },
    haft(P,q){
      const {SHAFT,TAPE}=AXE(),k=1.35,b=(w,h,d,y,c,m=2)=>P.put(box(w*k,h*k,d*k),c,m,[0,y*k,0],[0,0,0],{flat:true});
      b(.026,.17,.032,.085,SHAFT);b(.032,.085,.038,.055,TAPE);b(.034,.01,.04,.012,DARK);b(.034,.01,.04,.1,DARK);b(.022,.04,.024,-.01,RUST,3);
      P.put(box(.014*k,.04*k,.014*k),SHAFT.map(v=>v*1.6),2,[.006,.18*k,0],[.1,0,-.12],{flat:true});
    }};
  return Object.assign(q=>{
    const S=remainsRules.JARS[q.shape],r=remainsRules.rng(floor(q.seed*1e6)),out=[];
    if(q.bones)for(const p of q.pieces){const P=part(p);make[p.g](P,p,remainsRules.len(remainsRules.sub(p.b,p.a)),r);out.push(P);}
    else{
      const frame={g:'jar',a:q.at,b:remainsRules.add(q.at,q.up),z:[sin(q.yaw),0,cos(q.yaw)]},c=CLAY[q.tint];
      if(q.whole)out.push(banded(pot(part(frame,'whole'),S,q.size,c,q.seed),q.h,q.seed));
      out.push(banded(pot(part(frame,'broken'),S,q.size,c,q.seed,S.H*(.3+q.seed*.16)),q.h));
      for(const b of q.bits||[]){const P=part({a:b.at,b:remainsRules.add(b.at,b.n),z:[sin(b.yaw),0,cos(b.yaw)]},'broken');P.put(shard(b.yaw),c.map(v=>v*.9),0,[0,b.s*.1,0],[0,0,0],{s:[b.s*1.7,b.s*1.3,b.s*1.7]});for(let i=2;i<P.look.length;i+=4)P.look[i]=.2;out.push(P);}
    }
    return out;
  },{shard,CLAY});
})();

// ---------- in the game: around a room's play (climbRoom or any on it) ----------
// The room's own things, with remains: {all, add(list, L, into), blast(at, r), taken}. add gives back what it placed.
function remains(scene,p,fight,level,room){
  const R=remainsRules,V=THREE.Vector3,{sin,cos,min,max,hypot,random,exp,PI}=Math,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const {add:plus,sub,unit,cross,mid}=R,all=[],sets=[];let clock=0,taken=0;
  const crystal=()=>typeof game!=='undefined'&&game?game.crystal:null;

  // ---------- drawing ----------
  // One mesh for all of a list; a thing's parts are hidden by emptying their part of its index, a falling skeleton's corners
  // are written anew until it lies still.
  const VERT=`attribute vec3 tint,sh;attribute vec4 look;varying vec3 p,nrm,c,s;varying vec4 q;
    void main(){
      mat4 m=modelMatrix;
      #ifdef USE_INSTANCING
      m=m*instanceMatrix;
      #endif
      vec4 w=m*vec4(position,1.);p=w.xyz;nrm=mat3(m)*normal;c=tint;s=sh;q=look;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const material=look=>new THREE.ShaderMaterial({uniforms:look.U,side:THREE.DoubleSide,vertexShader:VERT,fragmentShader:look.common+look.lightsGLSL+(look.daylight||`
    vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.25,.23),vec3(.52,.55,.48),N.y*.5+.5)*mix(.3,1.,s.x)+lamps(p,N)*mix(.55,1.,s.x);}`)+`
    varying vec3 p,nrm,c,s;varying vec4 q;
    float grain(vec3 v){vec3 w=abs(normalize(nrm));return dot(vec3(tex(v.zy).g,tex(v.xz).g,tex(v.xy).g),w/(w.x+w.y+w.z));}
    void main(){
      vec3 N=normalize(nrm),a=c;if(!gl_FrontFacing)N=-N;
      float n=grain(q.yzw*1.7),m=grain(q.yzw*.6+.37);
      if(q.x<.5){
        // Fired clay with dark bands, as the hanging jars (climb-room.js).
        float f=atan(q.w,q.y),z=abs(fract(f*.955)-.5);a*=.8+.35*tex(vec2(f,q.z*1.5)).r;
        if(abs(q.z-.58-z*.12)<.045||abs(q.z-.42)<.02)a=c*.32;
      }else if(q.x<1.5)a*=.72+.45*n;                                    // bone
      else if(q.x<2.5)a*=(.6+.7*n)*(.85+.15*step(.5,fract((q.y+q.z)*90.))); // cloth, leather
      else if(q.x<3.5)a=mix(a,vec3(.33,.17,.09),smoothstep(.45,.62,m))*(.75+.45*n);// metal, rust through it
      // Dust and moss on what faces up.
      float up=max(0.,N.y);
      if(q.x<3.5){a=mix(a,vec3(.55,.5,.4),.22*up);a=mix(a,vec3(.21,.3,.1),.6*smoothstep(.56,.7,m*.7+n*.25+up*.12));}
      vec3 l=lit(p,N,s);
      if(q.x>2.5&&q.x<3.5){vec3 v=normalize(cameraPosition-p);l+=l*pow(max(0.,dot(N,v)),10.)*.5;}
      // (Pale bone in the daylight keeps its shape.)
      a*=l*1.12;a/=1.+.75*max(0.,max(a.r,max(a.g,a.b))-.5);gl_FragColor=vec4(haze(a,p),1.);
    }`});
  const shadeMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:'attribute float a;varying float k;void main(){k=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float k;void main(){gl_FragColor=vec4(.025,.02,.012,k);}'});
  const M=new THREE.Matrix4(),X=new V(),Y=new V(),Z=new V(),O=new V(),v=new V(),one=new V(1,1,1);
  // The frame of a piece lying from a to b with its front to z: its place and turn.
  function frame(o,q=new THREE.Quaternion(),at=new V()){
    Y.fromArray(o.b).sub(v.fromArray(o.a)).normalize();Z.fromArray(o.z);X.crossVectors(Y,Z).normalize();Z.crossVectors(X,Y);
    q.setFromRotationMatrix(M.makeBasis(X,Y,Z));at.fromArray(o.a);return {q,at};
  }
  // A round spot of radius r laid on the floor about c, k strong in its middle; rings: [part of r, strength].
  function disc(L,c,r,rings,k,pos,str,idx,lift=.012){
    const n=14,b=pos.length/3,put=(x,z,a)=>{const g=R.ground(L,x,z,c[1],.3);if(g){const m=R.normal(L.F,g);pos.push(g[0]+m[0]*lift,g[1]+m[1]*lift,g[2]+m[2]*lift);str.push(a);}else{pos.push(...c);str.push(0);}};
    put(c[0],c[2],k);for(const [e,a] of rings)for(let i=0;i<n;i++)put(c[0]+sin(i/n*2*PI)*r*e,c[2]+cos(i/n*2*PI)*r*e,a);
    rings.forEach((q,o)=>{for(let i=0;i<n;i++){const j=(i+1)%n,u=b+1+o*n,v=u-n;if(!o)idx.push(b,u+i,u+j);else idx.push(v+i,u+i,u+j,v+i,u+j,v+j);}});
  }
  function mesh(list,L,look,into){
    const pos=[],nrm=[],tint=[],how=[],sh=[],idx=[],A=[],I=[],sp=[];
    // How open a place lies and what daylight it gets, as the rock beside it (cave-room.js).
    const shade=look.shade?(x,y,z)=>{let e=0;while(e<.4&&L.F(x,y+e,z)<.16)e+=.05;return look.shade(x,y+e,z,[0,1,0]);}:()=>[.85,.1,0];
    for(const T of list){
      T.parts=[];T.shown=null;
      const light=T.bones?null:shade(T.x,T.y,T.z);
      for(const P of remainsModel(T)){
        const f=frame(P.q),b=pos.length/3,n=P.pos.length/3,m=mid(P.q.a,P.q.b),l=light||shade(...m),i0=idx.length,floor=T.at[1];
        for(let i=0;i<n;i++){
          v.fromArray(P.pos,i*3).applyQuaternion(f.q).add(f.at);pos.push(v.x,v.y,v.z);
          const k=(P.when==='broken'&&T.kind!=='shards'?.9:1)*P.shine[i]*min(1,.5+.5*max(0,(v.y-floor)/.14));
          v.fromArray(P.nrm,i*3).applyQuaternion(f.q);nrm.push(v.x,v.y,v.z);sh.push(l[0]*k,l[1]*k,l[2]*k);
        }
        for(const [to,from] of [[tint,P.tint],[how,P.look]])for(let i=0;i<from.length;i++)to.push(from[i]);
        for(const i of P.idx)idx.push(b+i);
        T.parts.push({b,n,i0,i1:idx.length,when:P.when,q:P.q,pos:P.pos,nrm:P.nrm,f,to:P.q.to&&turnTo(f,P.q)});
      }
      T.light=light||shade(...mid(T.at,[T.x,T.y,T.z]));
      // The dark under it, laid on the floor.
      const spots=T.bones?[[plus(T.at,T.n,.22),.52,.5],...T.pieces.filter(q=>['pack','boot'].includes(q.g)).map(q=>[q.a,q.g==='pack'?.27:.14,.45])]:[[T.at,T.whole?T.r*1.45:T.r*1.9,.55]],s0=I.length;
      for(const [c,r,k] of spots){
        disc(L,c,r,[[.55,k*.75],[1,0]],k,sp,A,I);
      }
      T.dark=[s0,I.length];
    }
    const g=new THREE.BufferGeometry(),h=new THREE.BufferGeometry();
    for(const [k,a,n] of [['position',pos,3],['normal',nrm,3],['tint',tint,3],['look',how,4],['sh',sh,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
    g.setIndex(new THREE.Uint32BufferAttribute(idx,1));h.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));h.setAttribute('a',new THREE.Float32BufferAttribute(A,1));h.setIndex(new THREE.Uint32BufferAttribute(I,1));
    g.computeBoundingSphere();h.computeBoundingSphere();
    const set={list,L,g,h,idx:g.index.array.slice(),dark:h.index.array.slice(),mesh:new THREE.Mesh(g,material(look)),shadow:new THREE.Mesh(h,shadeMat)};
    set.shadow.renderOrder=-1;into.add(set.mesh,set.shadow);return set;
  }
  // From where a piece stands to where it comes to lie: its middle and its turn there.
  function turnTo(f,q){const e=frame(q.to),l=R.len(sub(q.b,q.a))/2;return {q:e.q,m0:new V(0,l,0).applyQuaternion(f.q).add(f.at),m1:new V(0,l,0).applyQuaternion(e.q).add(e.at),l,end:R.falls(q)};}
  const W=new THREE.Quaternion();
  // Writes a skeleton as it is t seconds after the blow; t<0: as it sat. True when all of it lies still.
  function write(S,T,t){
    const P=S.g.attributes.position,N=S.g.attributes.normal;let still=true;
    for(const q of T.parts){
      if(!q.to)continue;
      if(t<0){W.copy(q.f.q);O.copy(q.f.at);}
      else{const e=R.fallen(q.q,t);if(t<q.to.end)still=false;W.copy(q.f.q).slerp(q.to.q,e.k);O.copy(q.to.m0).lerp(q.to.m1,e.k);O.y=q.to.m1.y+e.y;O.sub(v.set(0,q.to.l,0).applyQuaternion(W));}
      for(let i=0,k=q.b*3;i<q.n*3;i+=3,k+=3){
        v.fromArray(q.pos,i).applyQuaternion(W).add(O).toArray(P.array,k);v.fromArray(q.nrm,i).applyQuaternion(W).toArray(N.array,k);
      }
    }
    P.needsUpdate=N.needsUpdate=true;return still;
  }
  // What of it is seen: whole, broken, or nothing (its ground was blown away).
  function show(S,T,how){
    T.shown=how;const I=S.g.index.array,D=S.h.index.array;
    for(const q of T.parts){const on=how!=='gone'&&(q.when==='both'||q.when===how);for(let i=q.i0;i<q.i1;i++)I[i]=on?S.idx[i]:0;}
    for(let i=T.dark[0];i<T.dark[1];i++)D[i]=how==='gone'?0:S.dark[i];
    S.g.index.needsUpdate=S.h.index.needsUpdate=true;
  }

  // ---------- shards: pooled, they fly, bounce and stay lying ----------
  const N=240,bits=Array.from({length:N},()=>({on:false,rest:true,p:new V(),v:new V(),q:new THREE.Quaternion(),w:new V(),s:0,L:null}));let next=0,flying=false,shards=null;
  function pool(look){
    const g=remainsModel.shard(.4),n=g.attributes.position.count,how=new Float32Array(n*4);for(let i=0;i<n;i++){how[i*4+2]=.2;how[i*4+1]=g.attributes.position.getX(i)*.1;how[i*4+3]=g.attributes.position.getZ(i)*.1;}
    g.setAttribute('look',new THREE.BufferAttribute(how,4));for(const k of ['tint','sh'])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(N*3),3));
    shards=new THREE.InstancedMesh(g,material(look),N);shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);shards.frustumCulled=false;shards.visible=false;
    for(let i=0;i<N;i++)shards.setMatrixAt(i,M.makeScale(0,0,0));scene.add(shards);
  }
  const TINT=remainsModel.CLAY;
  function shatter(T,L){
    if(!shards)return;
    const c=TINT[T.tint],n=T.kind==='jug'?13:17,tint=shards.geometry.attributes.tint,sh=shards.geometry.attributes.sh;
    for(let i=0;i<n;i++){
      const k=next++%N,b=bits[k],a=random()*6.28,h=.25+random()*.75;
      b.on=true;b.rest=false;b.T=T;b.L=L;b.t=0;b.s=(.055+random()**2*.1)*T.size;
      b.p.set(T.at[0]+sin(a)*T.r*.7,T.at[1]+T.h*h,T.at[2]+cos(a)*T.r*.7);if(L.F(b.p.x,b.p.y,b.p.z)<.04)b.p.set(T.x,T.y,T.z);
      b.v.set(sin(a),0,cos(a)).multiplyScalar(.5+random()*1.7);b.v.y=random()*2;b.q.setFromAxisAngle(v.set(random()-.5,random()-.5,random()-.5).normalize(),random()*6);b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(24);
      const f=.75+random()*.4;tint.setXYZ(k,c[0]*f,c[1]*f,c[2]*f);sh.setXYZ(k,...T.light);
    }
    tint.needsUpdate=sh.needsUpdate=true;flying=shards.visible=true;
  }
  const quat=new THREE.Quaternion(),UP=new V(0,1,0);
  function fly(dt){
    if(!flying)return;
    flying=false;let any=false;
    bits.forEach((b,k)=>{
      if(!b.on)return;any=true;if(b.rest)return;
      flying=true;b.t+=dt;const F=b.L.F,r=b.s*.12;
      b.v.y-=14*dt;b.p.addScaledVector(b.v,dt);const l=b.w.length();if(l>.01)b.q.premultiply(quat.setFromAxisAngle(v.copy(b.w).divideScalar(l),l*dt));
      if(F(b.p.x,b.p.y,b.p.z)<r){
        const n=v.fromArray(R.normal(F,b.p.toArray()));b.p.addScaledVector(n,min(.3,r-F(b.p.x,b.p.y,b.p.z)));const i=b.v.dot(n);if(i<0){b.v.addScaledVector(n,-1.3*i);b.v.multiplyScalar(.55);b.w.multiplyScalar(.5);}
        // Slow: it lies down on the rock, hollow side under.
        if(n.y>.45&&b.v.lengthSq()<.3||b.t>4){b.rest=true;b.v.set(0,0,0);quat.setFromUnitVectors(Y.copy(UP).applyQuaternion(b.q),n);b.q.premultiply(quat);}
      }
      shards.setMatrixAt(k,M.compose(b.p,b.q,O.setScalar(b.s*1.7)));shards.instanceMatrix.needsUpdate=true;
    });
    shards.visible=any;
  }
  function sweep(test){let n=0;bits.forEach((b,k)=>{if(b.on&&test(b)){b.on=false;b.rest=true;n++;shards.setMatrixAt(k,M.makeScale(0,0,0));}});if(n){shards.instanceMatrix.needsUpdate=true;shards.visible=bits.some(b=>b.on);}}

  // ---------- the crystals ----------
  // A small one of the mined kind (crystal.js) with a glow on the floor under it.
  const glowMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{k:{value:1}},
    vertexShader:'attribute float a;varying float d;void main(){d=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float d;uniform float k;void main(){gl_FragColor=vec4(vec3(.2,.5,.85)*d*k,1.);}'});
  function gem(T,L,into){
    const a=typeof crystalArt!=='undefined'&&typeof document!=='undefined'?crystalArt(.125):null;if(!a)return null;
    const P=[],A=[],I=[],g=new THREE.BufferGeometry();disc(L,T.rest,.5,[[.2,.62],[.45,.28],[.72,.08],[1,0]],1,P,A,I,.02);
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('a',new THREE.Float32BufferAttribute(A,1));g.setIndex(I);
    const glow=new THREE.Mesh(g,glowMat);a.group.visible=glow.visible=false;into.add(a.group,glow);
    return {...a,glow,lie:new THREE.Quaternion().setFromAxisAngle(v.set(sin(T.seed*9),0,cos(T.seed*9)),1.22)};
  }
  function drawGem(T){
    const a=T.art;if(!a)return;
    const on=T.out>=0&&!T.got;a.group.visible=on;a.glow.visible=on&&T.out>=R.HOP_T&&T.spot[1]>T.rest[1]-.05;if(!on)return;
    const q=T.spot,k=min(1,T.out/R.HOP_T);
    a.group.position.set(q[0],q[1]+.055,q[2]);a.group.quaternion.setFromAxisAngle(UP,(1-k)*7+T.seed*6).multiply(quat.identity().slerp(a.lie,k));
    const beat=.5+.5*sin(clock*3.2+T.seed*6);a.mat.uniforms.glow.value=1.2+1.5*beat;a.halo.material.opacity=.75+.25*beat;
    glowMat.uniforms.k.value=.8+.25*sin(clock*3.2);
  }

  // ---------- breaking, taking ----------
  const chips=(q,n,o)=>{if(room.fx)room.fx.chips({x:q[0],y:q[1],z:q[2]},{x:0,z:0},n,o);},dust=(q,n,o)=>{if(room.fx)room.fx.dust({x:q[0],y:q[1],z:q[2]},{x:0,z:0},n,o);};
  function smash(T,L){
    T.whole=false;if(T.t>=0)return true;
    T.t=0;if(T.gem)T.out=0;
    if(T.bones){
      say('boneRattle');say('packRustle');for(let i=0;i<4;i++)dust(plus(T.at,[random()-.5,.15+random()*.4,random()-.5],.6),4,{size:.16,speed:.6});
      chips([T.x,T.y,T.z],12,{tint:[.8,.74,.58],size:.045,life:1,speed:1.6});
    }else{
      say('bottleSmash',T.i%2);shatter(T,L);const c=TINT[T.tint];
      for(let i=0;i<14;i++)chips([T.x+(random()-.5)*T.r*1.6,T.y+(random()-.5)*T.h*.8,T.z+(random()-.5)*T.r*1.6],1,{size:.05,life:.9,speed:2,tint:c});
      dust([T.x,T.y,T.z],7,{size:.16,tint:[.66,.52,.4]});
    }
    if(T.gem)say('lootDrop');
    return true;
  }
  function take(T){
    T.got=true;taken++;const c=crystal();if(c){c.state.stock++;c.state.gotFlash=1;}
    say('crystalDeploy');if(fight.spark)fight.spark(new V(T.spot[0],T.spot[1]+.1,T.spot[2]),'ice',16);
  }
  // Whole again: by whatever set it so (the room's own restart).
  function back(T){Object.assign(T,{t:-1,out:-1,got:false,gone:false,lies:false});T.spot=T.rest&&T.rest.slice();sweep(b=>b.T===T);}
  function step(dt){
    clock+=dt;fly(dt);
    for(const S of sets)for(const T of S.list){
      if(T.whole?T.t>=0||T.gone:T.gone&&T.kind==='shards'&&S.L.F(T.at[0],T.at[1]-.08,T.at[2])<=.05)back(T);
      if(T.t>=0)T.t+=dt;
      if(!(T.out>=0)||T.got)continue;
      const was=T.out;T.out+=dt;
      if(T.out<R.HOP_T)T.spot=R.hop(T.from||[T.x,T.y,T.z],T.rest,T.out);
      else{
        if(was<R.HOP_T){T.spot=T.rest.slice();say('lootLand');}
        // (Its ground blown away: down to what is left of it.)
        if(S.L.F(T.spot[0],T.spot[1]-.1,T.spot[2])>.06)T.spot[1]-=min(.1,5*dt);
        if(T.out>R.HOP_T+R.LIES&&R.takes(p,T.spot))take(T);
      }
    }
  }
  function draw(){
    for(const S of sets)for(const T of S.list){
      if(S.mesh){
        const how=T.gone?'gone':T.t>=0?'broken':T.kind==='shards'?'broken':'whole';if(T.shown!==how)show(S,T,how);
        if(T.bones){if(T.t>=0&&!T.lies)T.lies=write(S,T,T.t);else if(T.t<0&&T.moved)write(S,T,-1);T.moved=T.t>=0;}
      }
      if(T.gem)drawGem(T);
    }
  }
  // A blast at {x, y, z}: all of them near it break; what stood on rock that is gone goes too.
  function blast(at,r=R.BLAST){
    for(const S of sets)for(const T of S.list){
      if(T.whole&&hypot(T.x-at.x,T.y-at.y,T.z-at.z)<=r)smash(T,S.L);
      if(!T.whole&&S.L.F(T.at[0],T.at[1]-.08,T.at[2])>.05)T.gone=true;
    }
    for(const b of bits)if(b.on&&b.rest&&b.L.F(b.p.x,b.p.y,b.p.z)>.08){b.rest=false;b.t=0;flying=true;}
  }
  function add(list,L=level,into=scene){
    // (Lines, or what remainsSpots has placed.)
    const l=Array.isArray(list[0])?R.place(L,list):list,look=L.look||level.look,S={list:l,L};
    for(const T of l){
      T.smash=()=>smash(T,L);if(T.bones)T.hit=(o,d)=>R.hit(o,d,T.balls);
      if(scene&&look&&T.gem)T.art=gem(T,L,into);
      back(T);all.push(T);if(T.kind!=='shards')level.jars.push(T);
    }
    if(scene&&look){if(!shards)pool(look);Object.assign(S,mesh(l,L,look,into));}
    sets.push(S);return l;
  }
  const own=level.blown;level.blown=(at,r)=>{if(own)own(at,r);blast(at);};
  if(level.remains)add(level.remains);
  return Object.assign(Object.create(room),{remains:{all,add,blast,get taken(){return taken;}},
    update(dt){room.update(dt);step(dt);},view(camera){room.view(camera);draw();}});
}
