'use strict';
// WHERE THE WATCH LAMP FINDS YOU, for whoever builds a level (the level editor, tests): from numbers alone, before anything stands there. Asked in the same way as the siege bow's covers (foe-bow-covers.js), and answered in the same form.
//   lampCovers(q) -> [{from: [u, v], to: [u, v], lamp, why}]     empty: all is well. q: {
//     wall: the wall (its n, s; its own way is asked if no other is told), rock: {high(u, v): how far out its rock is, far(u, v): metres into the iron round it (more than 0: nobody climbs there), if there is any},
//     list: lamps, ribs and boards as they stand in the map: {u, v, turn, out, long, way or side, off, over, wide, high, pace} a lamp, {u, v, cover or wood: true, out, h, turn} to hide behind; way: [[u, v] ..] the climb, or several of them: ways}
//   Asked: which stretches of the climb does its light come to in the course of its way, where the next place it never comes to is farther than OPEN m? There one is seen too long.
//   lampCovers.map(q) -> {list: that, cells: [{u, v, w, is}], step, ms}: the same with the picture: is: 'red': lit, too far from any cover; 'open': lit, a cover is near; 'green': a rib or boards protect this place; '' (not told): its light never comes there.
//   lampCovers.cloth(map) -> THREE.Mesh: red and green laid over his rock, in his part's metres (browser only).
// (Its own look, foe-lamp.js: sees, goes by the true rock, this one by its surface as told from outside: tests/foe-lamp-tests.js compares them.)
const lampCovers=(()=>{
  const {min,max,hypot,sin,cos,PI,floor,ceil,round}=Math,CELL=1,BODY=.8,REACH=7;
  const known=new WeakMap(),anew=rock=>known.delete(rock);// What was asked of a rock is kept (by its `rock`); if the rock is changed: another rock object, or anew(rock).
  function map(q){
    const R=typeof lampRules!=='undefined'?lampRules:require('./foe-lamp.js').lampRules,t0=typeof performance!=='undefined'?performance.now():0,wall=q.wall||{},n=wall.n||[0,1],s=wall.s||[1,0],far=q.rock.far||(()=>-1),ways=q.ways||(q.way?[q.way]:wall.way?[wall.way]:[]);
    let K=known.get(q.rock);if(!K)known.set(q.rock,K=new Map());const G=(i,j)=>{const k=(i+5e5)*1e6+j+5e5;let h=K.get(k);if(h===undefined)K.set(k,h=q.rock.high(i,j));return h;},ground=(u,v)=>{const i=floor(u),j=floor(v),x=u-i,y=v-j;return (G(i,j)*(1-x)+G(i+1,j)*x)*(1-y)+(G(i,j+1)*(1-x)+G(i+1,j+1)*x)*y;};
    // Turned by t degrees about the upright: X: to its right, Z: its way out, both as [along s, along n] (foe-lamp.js: frame).
    const own=(t=0)=>{const a=t*PI/180,Z=[n[0]*cos(a)+n[1]*sin(a),n[1]*cos(a)-n[0]*sin(a)],X=[Z[1],-Z[0]],k=v=>[v[0]*s[0]+v[1]*s[1],v[0]*n[0]+v[1]*n[1]];return {X:k(X),Z:k(Z)};};
    const lamps=[],plates=[];(q.list||[]).forEach((e,i)=>{const o=own(e.turn);
      if(e.cover||e.wood){const out=e.out||R.OUT_,g=q.rock.high(e.u,e.v);plates.push({...o,at:[e.u+o.Z[0]*(out-.5)/2,e.v,g+o.Z[1]*(out-.5)/2],S:[e.wood?.11:R.THIN,(e.h||R.TALL)/2,(out+.5)/2]});return;}
      const l=[];for(const a of [-1.2,0,1.2])for(const b of [-1.2,0,1.2])l.push(q.rock.high(e.u+a,e.v+b));l.sort((a,b)=>a-b);const at=[e.u,e.v,l[4]+(e.out||0)],b={...o,i,at,P:R.joints(e.long).P};b.into=p=>{const d=[p[0]-at[0],p[1]-at[1],p[2]-at[2]];return [d[0]*o.X[0]+d[2]*o.X[1],d[1],d[0]*o.Z[0]+d[2]*o.Z[1]];};b.world=p=>[at[0]+o.X[0]*p[0]+o.Z[0]*p[2],at[1]+p[1],at[2]+o.X[1]*p[0]+o.Z[1]*p[2]];b.eye=b.world(b.P);
      const w=R.path((e.way||R.sweep(e)).map(([x,y,h])=>{const p=b.world([x,y,0]);p[2]=ground(p[0],p[1])+.4;const k=b.into(p);return {p:k,hold:h};}),e.pace||R.PACE);b.looks=[];for(let t=0;t<w.T;t+=.25)b.looks.push(R.unit(R.plus(w.at(t),b.P,-1)));lamps.push(b);});
    const out={list:[],cells:[],step:CELL,ms:0,lamps:lamps.length};if(!lamps.length)return out;
    const inPlate=(c,a,d,l)=>{let t0=0,t1=l;const e=[a[0]-c.at[0],a[1]-c.at[1],a[2]-c.at[2]],P=[e[0]*c.X[0]+e[2]*c.X[1],e[1],e[0]*c.Z[0]+e[2]*c.Z[1]],D=[d[0]*c.X[0]+d[2]*c.X[1],d[1],d[0]*c.Z[0]+d[2]*c.Z[1]];for(let k=0;k<3;k++){if(Math.abs(D[k])<1e-9){if(Math.abs(P[k])>c.S[k])return false;continue;}let x=(-c.S[k]-P[k])/D[k],y=(c.S[k]-P[k])/D[k];if(x>y)[x,y]=[y,x];t0=max(t0,x);t1=min(t1,y);if(t0>t1)return false;}return true;};
    // Does its light come there? 0: never (its way does not lead there, or his rock is between), 1: a rib or boards stand between, 2: yes.
    function comes(b,p){
      const y=b.into(p);if(!R.reaches(R.look(b.P,y))||!b.looks.some(D=>R.inLight(b.P,D,y)<1))return 0;const a=b.eye,d=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],l=hypot(...d);for(let i=0;i<3;i++)d[i]/=l;
      for(let t=l-.5;t>0;){const o=a[2]+d[2]*t-ground(a[0]+d[0]*t,a[1]+d[1]*t);if(o<0)return 0;t-=max(.3,min(3,o*.7));}for(const c of plates)if(inPlate(c,a,d,l-.3))return 1;return 2;
    }
    const kept=new Map(),who=new Map(),is=(i,j)=>{const k=i+','+j;let v=kept.get(k);if(v===undefined){const p=[i*CELL,j*CELL,ground(i*CELL,j*CELL)+BODY];v=0;for(const b of lamps){const c=comes(b,p);if(c>v){v=c;who.set(k,b.i);}}kept.set(k,v);}return v;},free=(i,j)=>is(i,j)<2&&far(i*CELL,j*CELL)<=0;
    // m to the nearest place its light never comes to (two of them side by side: a body must fit).
    const near=(u,v)=>{let best=1e9;const r=ceil(REACH/CELL),a=round(u/CELL),b=round(v/CELL);for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=hypot((a+i)*CELL-u,(b+j)*CELL-v);if(d<best&&d<=REACH&&free(a+i,b+j)&&(free(a+i-1,b+j)||free(a+i+1,b+j)||free(a+i,b+j-1)||free(a+i,b+j+1)))best=d;}return best;};
    const cells=new Map();for(const w of ways){let bad=null;for(let k=1;k<w.length;k++){const [a,b]=[w[k-1],w[k]],l=hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<l||k===w.length-1&&t<=l;t+=.5){const u=a[0]+(b[0]-a[0])*t/l,v=a[1]+(b[1]-a[1])*t/l,i=round(u/CELL),j=round(v/CELL);
        for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)cells.set((i+x)+','+(j+y),[i+x,j+y]);
        const d=is(i,j)===2?near(u,v):0;if(d<=R.OPEN){bad=null;continue;}if(!bad)out.list.push(bad={from:[+u.toFixed(1),+v.toFixed(1)],to:null,lamp:who.get(i+','+j),far:0});bad.to=[+u.toFixed(1),+v.toFixed(1)];bad.far=max(bad.far,d);bad.why=`The light finds you here, and the next cover is ${bad.far>1e8?'more than '+REACH:round(bad.far)} m away. Put a rib, boards or a rock to hide behind.`;}}}
    for(const [i,j] of cells.values()){const v=is(i,j);if(v)out.cells.push({u:i*CELL,v:j*CELL,w:ground(i*CELL,j*CELL),is:v===1?'green':near(i*CELL,j*CELL)>R.OPEN?'red':'open'});}
    out.comes=(u,v)=>max(...lamps.map(b=>comes(b,[u,v,ground(u,v)+BODY])));out.high=ground;out.n=n;out.s=s;out.ms=typeof performance!=='undefined'?performance.now()-t0:0;return out;
  }
  function cloth(m){
    const pos=[],col=[],idx=[],C={red:[1,.10,.05,.50],green:[.15,.85,.25,.42],open:[1,.80,.25,.22]},h=m.step/2;for(const e of m.cells){const k=pos.length/3;for(const [a,b] of [[-h,-h],[h,-h],[h,h],[-h,h]]){const w=m.high(e.u+a,e.v+b)+.18;pos.push(m.s[0]*(e.u+a)+m.n[0]*w,e.v+b,m.s[1]*(e.u+a)+m.n[1]*w);col.push(...C[e.is]);}idx.push(k,k+1,k+2,k,k+2,k+3);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setIndex(idx);const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));o.renderOrder=4;o.frustumCulled=false;return o;
  }
  return Object.assign(q=>map(q).list,{map,cloth,anew});
})();
if(typeof module!=='undefined')module.exports={lampCovers};
