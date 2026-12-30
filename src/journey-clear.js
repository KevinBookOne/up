'use strict';
// NEVER THROUGH HIM (?level=journey): who flies with the wind, or hangs under the parachute while he walks by, never goes through the giant. Far from you his fine rock (near.js) is not there; this knows his coarse shape at any time (assets/giant-shape.js, made by tests/record/ways/shape.js).
// journeyClear.shape(data, bytes): the shape: .far(part, x, y, z): metres to the nearest of that part (its own metres; below 0: in it), good to some 10 m, told up to MOST. .stand(walk, u, sink): where all his parts are at the time u of his step; .near(at, X, Y, Z): metres to him from a place beside him (x to his left, y up, z ahead: full-room.js: stand).
// journeyClear.guard: how a flight gives way to him, should its way ever come near him. All of that pure (Node-tested: journey-clear-tests.js). clearPlay: in play.
const journeyClear=(()=>{
  const {min,max,abs,hypot,exp,floor,sqrt}=Math;
  const MOST=360;
  // ---------- his shape ----------
  // From the text to the bytes. (Both browsers and Node have this; without it there is only the fine rock.)
  async function bytes(data){const b=Uint8Array.from(atob(data),c=>c.charCodeAt(0));return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());}
  // d: giantShape; raw: its bytes; names: his parts (what is no part of theirs, the core, comes after them). Told part by part: *read, so that nothing stops.
  function* read(d,raw,names){
    const S={W:d.W,parts:[],names:[...names]};let at=0;
    for(const q of d.parts){
      const [nx,ny,nz]=q.n,nn=nx*nz,V=new Int8Array(nx*ny*nz);
      for(let y=0,i=0;y<ny;y++)for(let z=0;z<nz;z++)for(let x=0;x<nx;x++,i++){let v=raw[at+i]<<24>>24;const a=x>0,b=y>0,c=z>0;if(a)v+=V[i-1];if(b)v+=V[i-nn];if(c)v+=V[i-nx];if(a&&b)v-=V[i-nn-1];if(a&&c)v-=V[i-nx-1];if(b&&c)v-=V[i-nn-nx];if(a&&b&&c)v+=V[i-nn-nx-1];V[i]=v;}
      at+=V.length;let j=S.names.indexOf(q.part);if(j<0)j=S.names.push(q.part)-1;S.parts[j]={V,nx,ny,nz,nn,lo:q.lo,hi:q.lo.map((v,k)=>v+(q.n[k]-1)*d.W),U:d.UNIT};yield;
    }
    return S;
  }
  function far(S,part,x,y,z){
    const q=S.parts[part];if(!q)return MOST;const {lo,hi,V,nx,nn}=q,W=S.W;let g=0;
    const a=x<lo[0]?(g+=(lo[0]-x)**2,0):x>hi[0]?(g+=(x-hi[0])**2,q.nx-1):(x-lo[0])/W,b=y<lo[1]?(g+=(lo[1]-y)**2,0):y>hi[1]?(g+=(y-hi[1])**2,q.ny-1):(y-lo[1])/W,c=z<lo[2]?(g+=(lo[2]-z)**2,0):z>hi[2]?(g+=(z-hi[2])**2,q.nz-1):(z-lo[2])/W;
    if(g>MOST*MOST)return MOST;
    const i=min(q.nx-2,a|0),j=min(q.ny-2,b|0),k=min(q.nz-2,c|0),u=a-i,v=b-j,w=c-k,o=j*nn+k*nx+i,p=o+nn;
    const d=(((V[o]*(1-u)+V[o+1]*u)*(1-w)+(V[o+nx]*(1-u)+V[o+nx+1]*u)*w)*(1-v)+((V[p]*(1-u)+V[p+1]*u)*(1-w)+(V[p+nx]*(1-u)+V[p+nx+1]*u)*w)*v)*q.U;
    // (Outside its box: its own metres on top, as if its skin were flat there or beside it.)
    return min(MOST,g>0?sqrt(d*d+g):d);
  }
  // ---------- where he is ----------
  // For each part 12 numbers: a place beside him -> the part's metres. walk: giantSized; sink(m, t): prints.js, or none. CORE: as core.js hangs it: between chest and hips, a little late.
  function stand(S,walk,u,sink,o=new Float64Array(S.names.length*12)){
    const t=u/walk.slow,p=walk.pose(t),K=walk.size,put=(j,x,y,z,a,b,c,w)=>{const X=2*a,Y=2*b,Z=2*c,xx=a*X,xy=a*Y,xz=a*Z,yy=b*Y,yz=b*Z,zz=c*Z,wx=w*X,wy=w*Y,wz=w*Z,i=j*12;
      // (The turn, backwards.)
      o[i]=1-yy-zz;o[i+1]=xy+wz;o[i+2]=xz-wy;o[i+3]=xy-wz;o[i+4]=1-xx-zz;o[i+5]=yz+wx;o[i+6]=xz+wy;o[i+7]=yz-wx;o[i+8]=1-xx-yy;for(let k=0;k<3;k++)o[i+9+k]=-(o[i+k*3]*x+o[i+k*3+1]*y+o[i+k*3+2]*z);};
    S.names.forEach((n,j)=>{const a=p.at[n];if(!a)return;let y=a[1]*K;if(sink&&/^(foot|toes)/.test(n))y-=sink(n.endsWith('L')?1:-1,t)*K;put(j,a[0]*K,y,a[2]*K,a[3],a[4],a[5],a[6]);});
    const j=S.names.indexOf('core');if(j>=0&&S.parts[j]){const G=giantWalk,mid=l=>{const q=G.pose(u-l,undefined,true),c=q.at.chest,h=q.at.pelvis,a=G.spin(c.slice(3),[0,112,0]),b=G.spin(h.slice(3),[0,3,0]);return {at:[0,1,2].map(i=>(c[i]+a[i])*.49+(h[i]+b[i])*.51+(i===2?q.s-p.s/K:0)),c,h};},A=mid(.35),B=mid(.6);
      let q=B.c.slice(3),r=B.h.slice(3);if(q[0]*r[0]+q[1]*r[1]+q[2]*r[2]+q[3]*r[3]<0)r=r.map(v=>-v);q=q.map((v,i)=>v+r[i]);const l=hypot(...q);put(j,...[0,1,2].map(i=>((A.at[i]+B.at[i])/2+(i===1?5:0))*K),...q.map(v=>v/l));}
    return o;
  }
  // Metres to him; last.part: to which of his parts.
  const last={part:-1};
  function near(S,o,X,Y,Z,most=MOST){let d=most;last.part=-1;for(let j=0,i=0;i<o.length;j++,i+=12){if(!S.parts[j])continue;const e=far(S,j,o[i]*X+o[i+1]*Y+o[i+2]*Z+o[i+9],o[i+3]*X+o[i+4]*Y+o[i+5]*Z+o[i+10],o[i+6]*X+o[i+7]*Y+o[i+8]*Z+o[i+11]);if(e<d){d=e;last.part=j;}}return d;}
  // The way out from there: which way (unit), as he stands in o.
  function out(S,o,X,Y,Z,h=12,v=[0,0,0]){v[0]=near(S,o,X+h,Y,Z)-near(S,o,X-h,Y,Z);v[1]=near(S,o,X,Y+h,Z)-near(S,o,X,Y-h,Z);v[2]=near(S,o,X,Y,Z+h)-near(S,o,X,Y,Z-h);const l=hypot(...v);if(l<1e-6){v[0]=v[2]=0;v[1]=1;}else for(let i=0;i<3;i++)v[i]/=l;return v;}
  // From a place to where it is `room` metres to him, by the shortest way (along: only aside from this way, unit): moves P; false: it was far enough.
  function free(S,o,P,room,tries=18,along=null){let d=near(S,o,...P);if(d>=room)return false;const v=[0,0,0];
    for(let i=0;i<tries&&d<room;i++){out(S,o,P[0],P[1],P[2],(d<-60?45:d<0?25:12)*(1+i*.15),v);/* (wider, the longer it takes: out of hollows, too) */if(along){const a=v[0]*along[0]+v[1]*along[1]+v[2]*along[2];for(let k=0;k<3;k++)v[k]-=along[k]*a;let l=hypot(...v);if(l<.12){v[1]+=.5;l=hypot(...v);}for(let k=0;k<3;k++)v[k]/=l;}
      const go=min(120,max(4,room-d+2));for(let k=0;k<3;k++)P[k]+=v[k]*go;d=near(S,o,...P);}return true;}

  // ---------- a flight gives way ----------
  // AHEAD: it looks at where one will be in so many s, SOON: and by so many s before it one is as far aside as it takes, PAST: s until it is forgotten, BACK: so fast its way comes back (m/s); KEEP: nearer than that (m) its way is led round, ROOM m off; SURE: nobody is ever nearer than that; OUT: so far he is put, at once. FROM, TO: not in the first and the last seconds: there it comes from his rock and goes to it, by a way that is free (tests/record/ways/flight.js).
  // The ways of journey-fly.js never come so near: this is for all that may be changed later.
  const AHEAD=2.4,KEEP=42,ROOM=60,SURE=4,OUT=12,FROM=1.1,TO=3.2,SOON=.45,PAST=.6,BACK=260,QUICK=8;
  // o: {S: the shape, stand(t): stand()'s numbers t s after the throw, way(t): where one is then (beside him, as he stands then), T, turn(v, a, b): a way beside him at t=a, as it is told at t=b (his frame turns): or none}.
  // -> step(t, dt): [x, y, z]: so far off the way, beside him now. (Asked once a picture or oftener; it looks at one place ahead at a time.)
  function guard(o){
    const list=[],off=[0,0,0],fast=[0,0,0],turn=o.turn||(v=>v),S={least:MOST,led:0,put:0,off},at=[0,0,0];let seen=FROM-.02,held=null;
    // How far aside at the moment t: from how far it was a moment before, so that he is led round one side of what is there, and back when it is past.
    function see(t,dt){
      const P=o.way(t),A=P.slice(),O=o.stand(t);if(!held&&near(o.S,O,...P)>=KEEP)return;
      if(held){const v=turn(held,seen,t),l=hypot(...v),k=max(0,l-dt*BACK)/(l||1);for(let i=0;i<3;i++)P[i]+=v[i]*k;}
      const N=o.way(t+.04).map((v,i)=>v-A[i]),n=hypot(...N);free(o.S,O,P,ROOM,18,n>.01?N.map(v=>v/n):null);held=P.map((v,i)=>v-A[i]);if(hypot(...held)<.5)held=null;else list.push({t,v:held});S.led++;
    }
    function step(t,dt){
      const T=o.T;for(let n=0;n<4&&seen<min(t+AHEAD,T-TO);n++){const go=max(.02,(t+AHEAD-seen)/3);see(seen+go,go);seen+=go;}
      while(list.length&&list[0].t<t-PAST)list.shift();
      // As far as is asked for most, the more the nearer it is; the way of all of it together.
      let most=0;at.fill(0);for(const q of list){const x=q.t>t?max(0,min(1,(AHEAD-(q.t-t))/(AHEAD-SOON))):1-(t-q.t)/PAST,l=hypot(...q.v),a=l*x*x*(3-2*x),v=turn(q.v,q.t,t),w=a*a/(l||1);if(a>most)most=a;for(let k=0;k<3;k++)at[k]+=v[k]*w;}
      const l=hypot(...at);if(l>1e-9)for(let k=0;k<3;k++)at[k]*=most/l;
      if(!most&&hypot(...off)<.01&&hypot(...fast)<.01){off.fill(0);fast.fill(0);}else for(let k=0;k<3;k++){const e=exp(-QUICK*dt),d=off[k]-at[k],c=fast[k]+QUICK*d;off[k]=at[k]+(d+c*dt)*e;fast[k]=(fast[k]-QUICK*c*dt)*e;}
      // And in spite of all: at once.
      if(t>FROM&&t<T-TO){const P=o.way(t).map((v,i)=>v+off[i]),A=P.slice(),O=o.stand(t),d=near(o.S,O,...P);S.least=min(S.least,d);if(d<SURE){free(o.S,O,P,OUT,30);for(let k=0;k<3;k++){off[k]+=P[k]-A[k];fast[k]=0;}S.put++;S.least=min(S.least,near(o.S,O,...P));}}
      return off;
    }
    return {state:S,step};
  }
  return {MOST,AHEAD,KEEP,ROOM,SURE,FROM,TO,bytes,read,far,stand,near,last,out,free,guard};
})();

// ---------- in play (journey.js) ----------
// o: {walls: level.walls, ring(): ring-play.js's, or null, climb, chute: chute.js's, lost(): you are out of the climb}.
// .way(which, goal): what a ring flies one through: now(): journeyFly.course, told in the frame of journeyFly.WAYS: as it will be flown, once it has one; before: as he stands now. .guard(S, dt): how far off the way, in your frame (ring-play.js). .step(dt): in the air by him: what swings by is solid.
// .view(camera): the eye is never in the rock. .last(e): metres from there (your frame) to him, or null: no shape yet (tests).
function clearPlay(p,level,o){
  const J=journeyClear,F=fullRules,R=ringRules,W=level.world,body=level.body,B=body.S,near=body.near,{min,max,abs,hypot,floor,sqrt}=Math,V4=THREE.Matrix4,PARTS=W.parts,walk=W.walk,PACE=F.PACE;
  let S=null,work=null,fresh=true;const state={ready:false,hits:0,led:0,put:0,why:'',plans:0,plan:0,cost:0,now:null},clock=()=>state.now?state.now():performance.now();// (plan: ms to make a way, at most; cost: ms of all of it so far; now: another clock, for tests)
  if(typeof giantShape!=='undefined'&&typeof DecompressionStream!=='undefined')J.bytes(giantShape.data).then(b=>{giantShape.data='';work=J.read(giantShape,b,PARTS);}).catch(e=>console.warn('his shape: '+e.message));
  // (One part of it a picture, a few ms at most.)
  const make=all=>{while(work){const r=work.next();if(r.done){S=r.value;work=null;state.ready=true;}if(!all)break;}};
  const buffers=[0,1,2].map(()=>({u:NaN,o:null})),stands=u=>{let q=buffers.find(b=>b.o&&abs(b.u-u)<1e-7);if(!q){q=buffers.pop();q.o=J.stand(S,walk,u,W.earth.sink,q.o||undefined);q.u=u;buffers.unshift(q);}return q.o;};

  // ---------- the ways ----------
  // As he stands at the time u of his step, told in the frame of the part C.
  function see(C,u){
    let pose=null;const M=new Map(),of=n=>{let m=M.get(n);if(m)return m;
      if(/^(shin|foot|toes)/.test(n)||u===B.walk.u)m=new V4().copy(u===B.walk.u?body.stand(body.part(n)):body.rigid(body.part(n),u));else{pose=pose||walk.pose(u/walk.slow);const a=pose.at[n],k=walk.size;m=new V4().compose(new THREE.Vector3(a[0]*k,a[1]*k,a[2]*k),new THREE.Quaternion(a[3],a[4],a[5],a[6]),new THREE.Vector3(1,1,1));}M.set(n,m);return m;};
    const back=new V4().copy(of(C)).invert(),E=new Map(),rel=n=>{let e=E.get(n);if(!e)E.set(n,e=new V4().copy(back).multiply(of(n)).elements);return e;};
    return {inC:(n,q)=>F.spot(rel(n),q),dirC:(n,v)=>F.way(rel(n),v)};
  }
  const plans=new Map();
  function way(which,goal){
    const C=journeyFly.WAYS[which].frame,A=[which,o.walls,journeyRock];let seen=NaN,course=null;
    return ()=>{
      const ring=o.ring(),Q=ring&&ring.state,u=B.walk.u;
      if(Q&&Q.now&&Q.now.q.name===which&&Q.st!=='none'){
        const u0=Q.st==='wait'?u+PACE*max(0,R.DRAW+R.WIND-Q.t):Q.st==='fly'?u-PACE*Q.t:NaN;let q=plans.get(which);
        // (Made as it takes you; again only if he goes on otherwise than he did.)
        if(!q||q.ride!==Q.rides||u0===u0&&abs(u0-q.u0)>PACE*.05&&(Q.st==='wait'||Q.t<.1)){const t=clock();q={ride:Q.rides,u0:u0===u0?u0:u,which};q.plan=journeyFly.plan(...A,t=>see(C,q.u0+PACE*t),goal,R);plans.set(which,q);state.plans++;state.plan=max(state.plan,clock()-t);}
        return q.plan.now(Q.st==='wait'?0:(u-q.u0)/PACE);
      }
      const k=u+B.here*1e3;if(k!==seen||!course){seen=k;const s=see(C,u);course=journeyFly.course(...A,()=>s,goal);}return course;
    };
  }

  // ---------- a flight: the second net ----------
  let net=null,flight=null;const none=[0,0,0],m0=new V4(),m1=new V4();
  function guard(Q,dt){
    const q=plans.get(Q.now.q.name);if(!q)return none;if(!S){make(true);if(!S)return none;}
    if(flight!==Q.fly){flight=Q.fly;const C=body.part(journeyFly.WAYS[q.which].frame),at={at:[0,0,0],to:[0,0,1],bend:[0,0,0]};
      // (Beside him as he stands at t: the way is told in your frame now, and keeps its place in that of C.)
      net=J.guard({S,T:Q.fly.T,stand:t=>stands(q.u0+PACE*t),way(t){Q.fly.at(t,at);const c=F.spot(m0.copy(body.stand(C)).invert().multiply(body.frame()).elements,at.at),u=q.u0+PACE*t,s=walk.pose(u/walk.slow).at[PARTS[C]],k=walk.size;m1.compose(new THREE.Vector3(s[0]*k,s[1]*k,s[2]*k),new THREE.Quaternion(s[3],s[4],s[5],s[6]),new THREE.Vector3(1,1,1));return F.spot(m1.elements,c);}});net.wait=0;}
    // (Once a picture.)
    net.wait+=dt;if(fresh){const t=clock();fresh=false;net.step(Q.t,net.wait);net.wait=0;state.led=net.state.led;state.put=net.state.put;state.cost+=clock()-t;}
    const v=net.state.off;return v[0]||v[1]||v[2]?F.way(m0.copy(body.frame()).invert().elements,v):none;
  }

  // ---------- in the air beside him ----------
  // What swings by (an arm, a hand, the other leg) has no fine rock yet when it comes: there his coarse shape is solid, and KEEP m more. PUSH: with so much of its own speed it sends you off at most (m/s). SLOW: what goes slower than that beside you, and has its fine rock, is left to that.
  const KEEP=8,PUSH=12,SLOW=6,CUBE=giantSkin.CELLS,before=new Map(),there=[];
  const key=(i,j,k)=>((i+512)*1024+j+512)*1024+k+512,fine=(q,x,y,z)=>{for(let l=0;l<2;l++){const w=CUBE*giantSkin.CELL[l],c=q.cubes[l].get(key(floor(x/w),floor(y/w),floor(z/w)));if(c&&c.done)return true;}return false;};/* (as near.js: own) */
  // (Told in another frame, or from another origin: how fast it comes is not known for one step.)
  body.moves.push(()=>before.clear());
  function step(dt){
    const ring=o.ring();if(!S||B.wait||ring&&ring.flies||o.climb.active||p.ground||B.here<0){if(before.size)before.clear();return;}
    const t0=clock(),y0=p.y+1.2,P=[p.x,y0,p.z];there.length=0;let least=KEEP,who=null;
    // (Whatever of him is nearest is among the parts near you, at once: their list is made anew only now and then.)
    {const l=last(P),n=l&&l.d<60&&l.part?body.part(l.part):-1,q=near.parts.get(n);if(n>=0&&!(q&&q.e)){if(!B.list.includes(n))B.list.push(n);body.place();}}
    for(const q of near.parts.values()){
      const e=q.e;if(!e){before.delete(q.part);continue;}
      const [x,y,z]=F.spot(e,P),d=J.far(S,q.part,x,y,z);let was=before.get(q.part);if(d>60){if(was)before.delete(q.part);continue;}
      // How fast it comes, seen from you.
      const b=q.back.elements,ago=was?F.spot(was,[x,y,z]):P,v=ago.map((c,i)=>(P[i]-c)/max(dt,1e-4));if(!was)before.set(q.part,was=new Float64Array(16));was.set(b);
      if(fine(q,x,y,z)&&(q.part===B.here||hypot(...v)<SLOW))continue;// (its rock is there: climb.js, cave.js)
      there.push(q);if(d<least){least=d;who={q,v};}
    }
    if(who){
      // Out of all of them together, the shortest way.
      const at=(x,y,z)=>{let d=60;for(const q of there){const e=q.e,c=J.far(S,q.part,e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);if(c<d)d=c;}return d;};let d=least;
      for(let i=0;i<20&&d<KEEP;i++){const h=(d<-60?45:d<0?25:10)*(1+i*.15),g=[at(P[0]+h,P[1],P[2])-at(P[0]-h,P[1],P[2]),at(P[0],P[1]+h,P[2])-at(P[0],P[1]-h,P[2]),at(P[0],P[1],P[2]+h)-at(P[0],P[1],P[2]-h)],l=hypot(...g),go=max(.5,KEEP-d+.2);if(l<1e-6)P[1]+=go;else for(let k=0;k<3;k++)P[k]+=g[k]/l*go;d=at(...P);}
      const g=[P[0]-p.x,P[1]-y0,P[2]-p.z],l=hypot(...g)||1,v=who.v,push=min(PUSH,max(0,(v[0]*g[0]+v[1]*g[1]+v[2]*g[2])/l)),k=push-(p.vx*g[0]+p.vy*g[1]+p.vz*g[2])/l;p.x+=g[0];p.y+=g[1];p.z+=g[2];if(k>0){p.vx+=g[0]/l*k;p.vy+=g[1]/l*k;p.vz+=g[2]/l*k;}
      state.hits++;state.why=PARTS[who.q.part];const c=o.chute&&o.chute.at;if(c){c[0]=p.x;c[1]=p.y;c[2]=p.z;}
      // (Between two of them, or it and your own wall, there is no room for you.)
      if(d<KEEP/2||near.F(p.x,p.y+.9,p.z)<.3)o.lost();
    }
    state.cost+=clock()-t0;
  }

  // ---------- the eye ----------
  const eye=carryEye();
  function view(camera){
    fresh=true;make(false);const ring=o.ring();if(!ring||!ring.flies||level.tow&&level.tow.airy/* BIRD */)return;
    eye.step(camera.position,level.rock,1/60);// (carry.js: carryEye)
  }
  const last=e=>{if(!S)return null;const P=F.spot(body.frame().elements,e),d=J.near(S,stands(B.walk.u),...P);return {d,part:J.last.part<0?'':S.names[J.last.part],P};};
  return {state,way,see/* BIRD */,guard,step,view,last,make,get shape(){return S;}};
}
if(typeof module!=='undefined')module.exports={journeyClear};
