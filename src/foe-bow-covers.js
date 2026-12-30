'use strict';
// THE COVERS OF THE SIEGE BOW, for whoever builds a level (the level editor, tests): from numbers alone, in some ten milliseconds, before anything stands there.
//   bowCovers(q) -> [{from: [u, v], to: [u, v], why, bow}]     empty: all is well. q: {
//     wall: the wall (its n, s; its own way is asked if no other is told), rock: {high(u, v): how far out its rock is, far(u, v): metres into the iron round it (more than 0: nobody climbs there), if there is any},
//     list: the bows and plates as they stand in the map: {u, v, turn, out} a bow, {u, v, cover: true, out, h, turn, loose} a plate to hide behind; blocks: [[a, b, r] ..] (his part's metres, as editThings' line gives them): what else is large and solid: bolts, beams,
//     way: [[u, v] ..] the climb, or several of them: ways; start: [u, v]: from where one climbs up to it (else where the way begins)}
//   Two things are asked: 1. Which stretches of the climb does a bow see, where the next cover is farther than OPEN m? 2. Is there a way from cover to cover up to its rope? If not: where on the shortest one a cover is missing.
//   bowCovers.map(q) -> {list: that, cells: [{u, v, w, is}], step, ms, ..}: the same with the picture: is: 'red': seen, and too far from any cover; 'green': a plate protects this place; 'open': seen, a cover is near; '': no bow reaches it, or his rock hides it.
//   bowCovers.cloth(map) -> THREE.Mesh: red and green laid over his rock, in his part's metres (browser only).
// A cover is any place where no bow sees one: behind a plate, a nose of his rock, a bolt. A loose plate is none: it sees through it. (The bow's own look, foe-bow.js: sees, goes by the true rock, this one by its surface as told from outside: tests/foe-bow-tests.js compares them.)
const bowCovers=(()=>{
  const {min,max,abs,hypot,sin,cos,PI,floor,ceil,round}=Math,CELL=1,FINE=1,BODY=.8,REACH=4.2;
  // What was asked of a rock is kept (by its `rock`): so while one drags a bow about only what is new is asked for. If the rock itself is changed: another rock object, or bowCovers.anew(rock).
  const known=new WeakMap(),anew=rock=>known.delete(rock);
  function map(q){
    const R=typeof bowRules!=='undefined'?bowRules:require('./foe-bow.js').bowRules,t0=typeof performance!=='undefined'?performance.now():0,wall=q.wall||{},n=wall.n||[0,1],s=wall.s||[1,0],high=q.rock.high,far=q.rock.far||(()=>-1),UP=Math.tan(R.UP),DOWN=-Math.tan(R.DOWN),list=q.list||[],ways=q.ways||(q.way?[q.way]:wall.way?[wall.way]:[]),blocks=q.blocks||[];
    // ---------- what stands there, in the wall's own metres: (u aside, v up, w out) ----------
    // Turned by t degrees about the upright, as foe-bow.js turns them: Z: its way out, X: to its right; both as [along s, along n].
    const own=(t=0)=>{const a=t*PI/180,Z=[n[0]*cos(a)+n[1]*sin(a),n[1]*cos(a)-n[0]*sin(a)],X=[Z[1],-Z[0]],k=v=>[v[0]*s[0]+v[1]*s[1],v[0]*n[0]+v[1]*n[1]];return {X:k(X),Z:k(Z)};};
    const bows=[],plates=[];list.forEach((e,i)=>{
      const o=own(e.turn);
      if(e.cover){const out=e.out||R.OUT_,g=high(e.u,e.v);if(!e.loose)plates.push({...o,i,at:[e.u+o.Z[0]*(out-.5)/2,e.v,g+o.Z[1]*(out-.5)/2],l:(out+.5)/2,h:(e.h||R.TALL)/2,far:hypot((out+.5)/2,(e.h||R.TALL)/2)+.1});return;}
      const l=[];for(const a of [-3,-1.5,0,1.5,3])for(const b of [-3,0,2])l.push(high(e.u+a,e.v+b));/* (as foe-bow.js places it) */l.sort((a,b)=>a-b);bows.push({...o,i,e,at:[e.u,e.v,l[l.length>>1]+(e.out||0)]});});
    const sticks=blocks.map(([a,b,r])=>{const k=p=>[p[0]*s[0]+p[2]*s[1],p[1],p[0]*n[0]+p[2]*n[1]];return [k(a),k(b),r];});
    // ---------- the ground: his rock's surface, every FINE m (a finer one costs four times as much and is right in 99 of 100 places instead of 98), asked for only where it is needed ----------
    let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;const grow=(u,v,m)=>{u0=min(u0,u-m);u1=max(u1,u+m);v0=min(v0,v-m);v1=max(v1,v+m);};
    for(const b of bows){grow(b.at[0],b.at[1],0);u0=min(u0,b.at[0]-R.FAR);u1=max(u1,b.at[0]+R.FAR);v0=min(v0,b.at[1]-R.FAR*.7);v1=max(v1,b.at[1]+R.FAR*.13+4);}
    for(const w of ways)for(const p of w)if(bows.some(b=>hypot(p[0]-b.at[0],p[1]-b.at[1])<R.FAR+12))grow(p[0],p[1],2);if(q.start&&bows.length)grow(q.start[0],q.start[1],2);
    const none={list:[],cells:[],step:CELL,ms:0,bows:bows.length};if(!bows.length)return none;
    u0=floor(u0)-1;v0=floor(v0)-1;const nu=ceil(u1-u0)+2,nv=ceil(v1-v0)+2,fu=ceil(nu/FINE)+1,fv=ceil(nv/FINE)+1,H=new Float32Array(fu*fv).fill(NaN),I0=round(u0/FINE),J0=round(v0/FINE);let K=known.get(q.rock);if(!K)known.set(q.rock,K=new Map());
    const G=(i,j)=>{const k=j*fu+i;let h=H[k];if(h!==h){const w=(I0+i+1e6)*4e6+J0+j+1e6;h=K.get(w);if(h===undefined)K.set(w,h=high(u0+i*FINE,v0+j*FINE));H[k]=h;}return h;};
    const ground=(u,v)=>{const a=max(0,min(fu-1.001,(u-u0)/FINE)),b=max(0,min(fv-1.001,(v-v0)/FINE)),i=floor(a),j=floor(b),x=a-i,y=b-j;return (G(i,j)*(1-x)+G(i+1,j)*x)*(1-y)+(G(i,j+1)*(1-x)+G(i+1,j+1)*x)*y;};
    // ---------- does it see one there? 0: no (out of its reach, or his rock is between), 1: no: a plate or a bolt is between, 2: yes ----------
    const inPlate=(c,a,d,l)=>{let t0=0,t1=l;const e=[a[0]-c.at[0],a[1]-c.at[1],a[2]-c.at[2]],P=[e[0]*c.X[0]+e[2]*c.X[1],e[1],e[0]*c.Z[0]+e[2]*c.Z[1]],D=[d[0]*c.X[0]+d[2]*c.X[1],d[1],d[0]*c.Z[0]+d[2]*c.Z[1]],S=[R.THIN,c.h,c.l];for(let k=0;k<3;k++){if(abs(D[k])<1e-9){if(abs(P[k])>S[k])return false;continue;}let x=(-S[k]-P[k])/D[k],y=(S[k]-P[k])/D[k];if(x>y)[x,y]=[y,x];t0=max(t0,x);t1=min(t1,y);if(t0>t1)return false;}return true;};
    function sees(b,p){
      const e=[p[0]-b.at[0],p[1]-b.at[1],p[2]-b.at[2]],y=[e[0]*b.X[0]+e[2]*b.X[1],e[1],e[0]*b.Z[0]+e[2]*b.Z[1]],k=R.look(y);if(!R.reaches(k))return 0;
      const m=R.muzzle(k),a=[b.at[0]+b.X[0]*m[0]+b.Z[0]*m[2],b.at[1]+m[1],b.at[2]+b.X[1]*m[0]+b.Z[1]*m[2]],d=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],l=hypot(d[0],d[1],d[2]);for(let i=0;i<3;i++)d[i]/=l;
      // (From him towards the bow: what hides one is mostly near.)
      for(let t=l-.6;t>0;){const o=a[2]+d[2]*t-ground(a[0]+d[0]*t,a[1]+d[1]*t);if(o<0)return 0;t-=max(.3,min(3,o*.7));}
      for(const c of plates)if(inPlate(c,a,d,l-.3))return 1;for(const [A,B,r] of sticks)if(R.meets(a,d,A,B,r)<l-.6)return 1;return 2;
    }
    // ---------- the places on the wall ----------
    const N=nu*nv,is=new Uint8Array(N),by=new Int16Array(N).fill(-1),iron=new Uint8Array(N),W=new Float32Array(N);
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*nu+i,u=u0+i,v=v0+j;iron[k]=far(u,v)>0?1:0;if(iron[k])continue;let near=false;
      // (Nobody asks how far out the rock is where no bow could reach, however far out it were.)
      for(const b of bows){const a=u-b.at[0],y=v-b.at[1]-R.PIVOT[1],h=hypot(a,12);if(hypot(a,y)<R.FAR&&y<h*UP+.3&&y>-h*DOWN-.3)near=true;}if(!near)continue;
      const w=W[k]=ground(u,v)+BODY;for(let x=0;x<bows.length;x++){const e=sees(bows[x],[u,v,w]);if(e>is[k]){is[k]=e;by[k]=x;}}}
    // A cover is large enough for a body: at least three of the eight places round it are hidden too. How far is the next one?
    const hid=new Uint8Array(N),D=new Float32Array(N).fill(99),r=ceil(R.OPEN)+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*nu+i;if(is[k]===2||iron[k])continue;let m=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if((a||b)&&i+a>=0&&i+a<nu&&j+b>=0&&j+b<nv&&is[k+b*nu+a]!==2&&!iron[k+b*nu+a])m++;hid[k]=m>=3?1:0;}
    const next=(i,j)=>{let d=99;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=nu||y>=nv||!hid[y*nu+x])continue;const e=max(0,hypot(a,b)-.5)*CELL;/* (its edge is nearer than its middle) */if(e<d)d=e;}return d;};
    const red=new Uint8Array(N);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*nu+i;if(is[k]===2){D[k]=next(i,j);red[k]=D[k]>R.OPEN?1:0;}}
    const cell=(u,v)=>max(0,min(nv-1,round(v-v0)))*nu+max(0,min(nu-1,round(u-u0))),inside=(u,v)=>u>=u0&&v>=v0&&u<=u0+nu-1&&v<=v0+nv-1,at=k=>[u0+k%nu,v0+floor(k/nu)],out=[],f=x=>+x.toFixed(1),far1=d=>d>R.OPEN+1?'more than '+(R.OPEN+1):d.toFixed(0);
    // ---------- 1. the climb ----------
    for(const w of ways){let run=null;const end=()=>{if(run&&hypot(run.to[0]-run.from[0],run.to[1]-run.from[1])>=.9)out.push({from:run.from.map(f),to:run.to.map(f),bow:run.bow,why:`The bow sees you here, and the next cover is ${far1(run.d)} m away. Put a plate or a rock to hide behind.`});run=null;};let gap=0;
      for(let i=1;i<w.length;i++){const a=w[i-1],b=w[i],l=hypot(b[0]-a[0],b[1]-a[1]),m=max(1,ceil(l/.5));for(let j=i>1?1:0;j<=m;j++){const p=[a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m],k=cell(...p);if(inside(...p)&&red[k]){if(!run)run={from:p,to:p,d:0,bow:bows[by[k]].i};run.to=p;run.d=max(run.d,D[k]);gap=0;}else if(run&&(gap+=l/m)>1.2)end();}}end();}
    // ---------- 2. from cover to cover up to its rope: the way with the fewest places too long in the open ----------
    const routes=[],start=q.start||(ways[0]&&ways[0][0]);if(start)bows.forEach((b,x)=>{
      const cost=new Float64Array(N).fill(1e9),from=new Int32Array(N).fill(-1),heap=[],put=(k,c)=>{let i=heap.length;heap.push([c,k]);while(i){const p=i-1>>1;if(heap[p][0]<=c)break;heap[i]=heap[p];i=p;}heap[i]=[c,k];},pop=()=>{const a=heap[0],l=heap.pop();if(heap.length){let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=l[0])break;heap[i]=heap[c];i=c;}heap[i]=l;}return a;};
      let k0=cell(...start);if(iron[k0]){let d=1e9,b0=k0;for(let k=0;k<N;k++)if(!iron[k]){const p=at(k),e=hypot(p[0]-start[0],p[1]-start[1]);if(e<d){d=e;b0=k;}}k0=b0;}
      // (Its deck stands out of the rock over the place where it goes in; one gets onto it from beside or from above.)
      const goal=k=>{const p=at(k);return !iron[k]&&hypot(p[0]-b.at[0],p[1]-b.at[1])<=REACH;};cost[k0]=0;put(k0,0);let end=-1;
      while(heap.length){const [c,k]=pop();if(c>cost[k])continue;if(goal(k)){end=k;break;}const i=k%nu,j=floor(k/nu);for(let y=-1;y<2;y++)for(let a=-1;a<2;a++){if(!a&&!y||i+a<0||i+a>=nu||j+y<0||j+y>=nv)continue;const m=k+y*nu+a;if(iron[m])continue;const e=c+hypot(a,y)*(red[m]?60:is[m]===2?1.6:1);if(e<cost[m]-1e-6){cost[m]=e;from[m]=k;put(m,e);}}}
      const l=[];for(let k=end;k>=0;k=from[k])l.push(k);l.reverse();routes.push(l.map(at));
      if(end<0)return out.push({from:start.map(f),to:[f(b.at[0]),f(b.at[1])],bow:b.i,why:'Nobody can climb up to its rope: iron lies between. Move the bow.'});
      let run=null;for(const k of [...l,-1]){if(k>=0&&red[k]){run=run||{a:at(k),d:0};run.b=at(k);run.d=max(run.d,D[k]);}else if(run){const e=run;run=null;if(!out.some(o=>o.bow===b.i&&hypot(o.from[0]-e.a[0],o.from[1]-e.a[1])<3&&hypot(o.to[0]-e.b[0],o.to[1]-e.b[1])<3))out.push({from:e.a,to:e.b,bow:b.i,why:`No way with covers up to its rope: here one is too long in the open (the next cover: ${far1(e.d)} m). A plate in the middle of it would do.`});}}
    });
    const cells=[];for(let k=0;k<N;k++)if(is[k]&&!iron[k]){const [u,v]=at(k);cells.push({u,v,w:W[k]-BODY,is:is[k]===1?'green':red[k]?'red':'open'});}
    return {list:out,cells,step:CELL,routes,bows:bows.length,n,s,high:ground,seen:(u,v)=>max(...bows.map(b=>sees(b,[u,v,ground(u,v)+BODY]))),ms:(typeof performance!=='undefined'?performance.now():0)-t0};
  }
  // Laid over his rock, a hand off it: each place a small square that follows the rock.
  function cloth(m,{off=.18,through=true}={}){
    const P=[],C=[],I=[],h=m.step*.47,INK={red:[1,.12,.06,.52],green:[.10,.95,.30,.50],open:[1,.78,.20,.13]};
    for(const c of m.cells){const k=P.length/3,q=INK[c.is];for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const u=c.u+a*h,v=c.v+b*h,w=m.high(u,v)+off;P.push(m.n[0]*w+m.s[0]*u,v,m.n[1]*w+m.s[1]*u);C.push(...q);}I.push(k,k+1,k+2,k,k+2,k+3);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));g.setIndex(I);const e=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,depthTest:!through,side:THREE.DoubleSide,toneMapped:false}));e.name='bow covers';e.renderOrder=18;e.frustumCulled=false;return e;
  }
  return Object.assign(q=>map(q).list,{map,cloth,anew});
})();
if(typeof module!=='undefined')module.exports={bowCovers};
