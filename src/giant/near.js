'use strict';
// WHAT IS NEAR YOU OF HIM (?level=full): the cubes of fine rock round you (skin.js), asked for before you come and dropped behind you, and one field over all of them.
// All is told in the frame you are in: the axes of the part you are on, and an origin near you (metres). The parts of him near you each have cubes of their own, in their own frame.
// giantNear: which cubes, the field F (no drawing, runs in Node); giantBuilders: the workers that make them; giantCubes: their look (browser only).

// ---------- which cubes, and the field ----------
// o: {index: giantSkin.index, home: [[x,y,z]..] by part (his units), root(part, place, r): is a root or a trunk of it that near, build(job, done, urgent): makes a cube, names: his parts, limbs(part, corner, wide, r): roots and trunks there or null, metal(..): his machines there or null (metal.js), wall(part, corner, wide): JOURNEY: the wall made for climbing there, or null, show(cube), hide(cube)}.
// skip: parts nobody can climb. OUT: so far each level is asked for (m); KEEP: and kept so much longer.
const giantNear=o=>{
  const {floor,min,max,hypot,abs}=Math,M4=THREE.Matrix4,V3=THREE.Vector3,K=giantSkin,{CELLS,CELL,FAR}=K,N=CELLS+3,NN=N*N,OUT=[17,44,92],KEEP=10,I=o.index;
  // parts: number -> {part, at: frame -> part (Matrix4, metres), back, cubes: a Map for each level}. here: the part you are on, -1: the ground.
  const SOLE=(o.names||[]).map(n=>/^foot/.test(n)?-720:/^toes/.test(n)?-200:-1e9);
  const parts=new Map(),me=new V3(),WAITS=2000/* ROWS */,S={on:-1/* JOURNEY: the part you are on; own: metres to the nearest missing rock of it */,own:0,here:-1,asked:0,made:0,waiting:0,ground:null,far:[0,0,0]},v=new V3();let last=null;
  const key=(i,j,k)=>((i+512)*1024+j+512)*1024+k+512;
  // JOURNEY: held: part -> the finest cubes of it (key -> [i, j, k]) that are made before you come and stay whatever you do: a whole climb, so that nobody ever waits in the middle of one. hold(list: {part, cubes: [[i, j, k] ..]}, first ones first): these and no others.
  const held=new Map();let after=[];S.held=0;
  function hold(list){held.clear();after=[];for(const h of list){let m=held.get(h.part);if(!m)held.set(h.part,m=new Map());for(const c of h.cubes){const k=key(...c);if(!m.has(k)){m.set(k,c);after.push([h.part,k,c]);}}}}
  // Is all of this made?
  const made=h=>{const q=parts.get(h.part);if(!q)return !h.cubes.length;const m=q.cubes[0];for(const c of h.cubes){const e=m.get(key(...c));if(!e||!e.done)return false;}return true;};
  const add=n=>{let q=parts.get(n);if(!q)parts.set(n,q={part:n,at:new M4(),back:new M4(),e:null,cubes:[new Map(),new Map(),new Map()],seen:0,last:[null,null],far:[0,0,0],fast:0,rush:false,was:null,told:0/* EACH PART */});return q;};
  // Metres to this part's rock, seen from its own joint. Level 0, else 1.
  // (LISTENER: S.less(part, x, y, z, metres to the rock as it was made) -> as it is with a hole taken out of it.)
  function own(q,x,y,z){if(q.real){const e=q.turn;return own(q.real,e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);}/* HAND: the same rock, told by its second name */const d=made0(q,x,y,z);return S.less?S.less(q.part,x,y,z,d):d;}
  function made0(q,x,y,z){// LISTENER (this was own)
    for(let l=0;l<2;l++){
      const C=CELL[l],w=CELLS*C,i=floor(x/w),j=floor(y/w),k=floor(z/w);let c=q.last[l];
      if(!c||c.i!==i||c.j!==j||c.k!==k){c=q.cubes[l].get(key(i,j,k));if(!c||!c.done)continue;q.last[l]=c;}
      if(!c.V)return c.inside?-FAR:FAR;
      const V=c.V,a=(x-c.x)/C+1,b=(y-c.y)/C+1,d=(z-c.z)/C+1,I=a|0,J=b|0,D=d|0,u=a-I,s=b-J,t=d-D,p=J*NN+D*N+I,r=p+NN;
      const m=(V[p]*(1-u)+V[p+1]*u)*(1-t)+(V[p+N]*(1-u)+V[p+N+1]*u)*t,n=(V[r]*(1-u)+V[r+1]*u)*(1-t)+(V[r+N]*(1-u)+V[r+N+1]*u)*t;return m*(1-s)+n*s;
    }
    return FAR;
  }
  // Metres to the nearest rock, or the ground, in your frame. which: that part's number (-1: the ground).
  let which=-1;
  function F(x,y,z){
    let d=FAR*2;which=-1;if(S.ground){d=S.ground(x,y,z);}
    for(const q of parts.values()){const e=q.e;if(!e)continue;const f=own(q,e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);if(f<d){d=f;which=q.part;}}
    if(S.also)for(const m of S.also){const q=parts.get(m.part)||S.names&&S.names.get(m.part)/* HAND */,e=q&&q.e;if(e){const f=m.F(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14],d);if(f<d){d=f;which=m.part;}}}// CRAB: and what walks on him: any number, on any part (crab.js)
    for(let m=S.more;m;m=m.next/* STICKS: things on several parts of him at once: level-solid.js, kit-on-him.js */){const q=parts.get(m.part)||S.names&&S.names.get(m.part)/* HAND */,e=q&&q.e;if(e){const f=m.F(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14],d);if(f<d){d=f;which=m.part;}}}// VET: what sticks in him: the giant bolts (veteran-bolts.js)
    return d;
  }
  // The frame has moved: list: [[part, frame -> part (Matrix4)], ..] of the parts near you.
  function place(list){for(const q of parts.values())q.e=null;for(const [n,m] of list){const q=add(n);q.at.copy(m);q.back.copy(m).invert();q.e=q.at.elements;}}
  // Which parts have rock within r of a place p (part metres)?
  // (FAST: far from all of its boxes: no need to go through them.)
  const rooms=new Map(),far=(n,p,r)=>{let b=rooms.get(n);if(!b||b[6]!==I.cells[n].size/* FRAME: rock may come to a part later: the ring round his core */){b=[1e9,1e9,1e9,-1e9,-1e9,-1e9,I.cells[n].size];for(const k of I.cells[n].keys())[floor(k/8192)-32,floor(k/64)%128-64,k%64-32].forEach((v,i)=>{b[i]=min(b[i],v*I.BOX);b[i+3]=max(b[i+3],(v+1)*I.BOX);});rooms.set(n,b);}return p.x+r<b[0]||p.x-r>b[3]||p.y+r<b[1]||p.y-r>b[4]||p.z+r<b[2]||p.z-r>b[5];};
  const close=(n,p,r)=>{if(o.root&&o.root(n,p,r))return true;if(far(n,p,r))return false;const B=I.BOX,C=I.cells[n];for(let x=floor((p.x-r)/B);x<=floor((p.x+r)/B);x++)for(let y=floor((p.y-r)/B);y<=floor((p.y+r)/B);y++)for(let z=floor((p.z-r)/B);z<=floor((p.z+r)/B);z++)if(x>-33&&x<32&&z>-33&&z<32&&y>-65&&y<64&&C.has(((x+32)*128+y+64)*64+z+32))return true;return false;};
  const gap=(c,p,w)=>hypot(max(0,c.x-p.x,p.x-c.x-w),max(0,c.y-p.y,p.y-c.y-w),max(0,c.z-p.z,p.z-c.z-w));
  // What is missing round you (at: your middle, in the frame) is asked for, nearest first; what lies behind is dropped. most: so many at once under way.
  // (now: so many are asked for at once; the others one step after the other: feed. It takes half a millisecond each to find what a cube is made of.)
  let missing=[],room=12;
  // (FAST: at most .7 ms at a time, but one in any case. KEEP: the lists it is found with are gathered first, in the same .7 ms; what is left of them in the next picture: skin.js: ahead.)
  function feed(n=2){const t=performance.now();while(n>0&&missing.length&&S.waiting<room&&(room>16||performance.now()-t<.7)){const c=missing[0][1];if(room<=16&&I.ahead&&!c.gone&&!c.asked&&!I.ahead(c.part,[c.x,c.y,c.z],CELLS*CELL[c.level],K.round(c.level),t+.7))return;missing.shift();if(c.gone||c.asked)continue;ask(c);n--;if(!c.done)S.waiting++;}}
  // EACH PART (his head turns against his chest: that goes by you): far: metres to the nearest rock of it that is missing, by level; fast: how fast it goes by (m/s); told: when that was told (ms). What is missing of one part takes nothing from another.
  // One that goes by faster than RUSH m/s is not asked for its finest cubes any more: they were always made too late, and all the workers were busy with them; ONCE it is slower than half of that, it is again.
  const RUSH=9,JUMP=130;
  // You were put somewhere else (full-room.js: put): nothing goes by you until that is seen anew.
  const still=()=>{S.puts=(S.puts||0)+1;for(const q of parts.values()){q.was=null;q.fast=0;q.rush=false;}};
  function update(at,most=12,now=most){
    const time=performance.now();me.copy(at);missing=[];room=most;S.waiting=0;const q0=new Set();S.far=[OUT[0],OUT[1],OUT[2]];S.own=OUT[0];
    for(const [n,q] of parts){
      const h=held.get(n);if(!q.e){for(const [l,m] of q.cubes.entries())for(const [k,c] of m)if(l||!h||!h.has(k)){drop(c);m.delete(k);}q.last=[null,null];if(!h)parts.delete(n);continue;}
      const p=v.copy(at).applyMatrix4(q.at);
      {const s=(time-q.told)/1e3,w=q.was;if(w&&s>.05){const d=hypot(p.x-w[0],p.y-w[1],p.z-w[2]);q.fast=s<2&&d<JUMP*s?max(d/s,q.fast*.5):0;/* (Faster than that nobody flies and nothing of him goes: you were set down elsewhere, and what is missing there has just been told.) */}else if(!w)q.fast=0;if(!w||s>.05){q.was=[p.x,p.y,p.z];q.told=time;}{const mine=parts.get(S.on);/* (Not when it is you who flies: where you will land all of it is needed.) */q.rush=n!==S.on&&!h&&!!mine&&!!mine.e&&mine.fast<RUSH/2&&q.fast>(q.rush?RUSH/2:RUSH);}q.far[0]=OUT[0];q.far[1]=OUT[1];q.far[2]=OUT[2];}
      for(let l=0;l<3;l++){const w=CELLS*CELL[l],r=OUT[l],m=q.cubes[l];
        for(const [k,c] of m)if(gap(c,p,w)>r+KEEP&&(l||!h||!h.has(k))){drop(c);m.delete(k);if(q.last[l]===c)q.last[l]=null;}
        for(let i=floor((p.x-r)/w);i<=floor((p.x+r)/w);i++)for(let j=floor((p.y-r)/w);j<=floor((p.y+r)/w);j++)for(let k=floor((p.z-r)/w);k<=floor((p.z+r)/w);k++){
          let c=m.get(key(i,j,k));if(c&&c.done)continue;const x=i*w,y=j*w,z=k*w,d=hypot(max(0,x-p.x,p.x-x-w),max(0,y-p.y,p.y-y-w),max(0,z-p.z,p.z-z-w));if(d>r)continue;if(d<q.far[l])q.far[l]=d;if(!l&&q.rush&&!(c&&c.asked))continue;
          if(!c){c={i,j,k,x,y,z,level:l,part:n,done:false,asked:false,V:null,inside:false,mesh:null,gone:false};m.set(key(i,j,k),c);
            c.T=null;}
          if(d<S.far[l])S.far[l]=d;if(!l&&n===S.on&&d<S.own)S.own=d;if(!c.asked){if(!(c.no>time)/* ROWS */)missing.push([d*(l?l>1?.35:.6:1),c]);}else{S.waiting++;q0.add(c);}}}
    }
    // (What is held comes after all that is near you, in its own order.)
    /* JERKS: a list asked 400 times took 11 ms of a picture */const asks=new Set(missing.map(q=>q[1]));S.held=0;for(const [n,k,[i,j,l]] of after){const m=add(n).cubes[0],w=CELLS*CELL[0];let c=m.get(k);if(!c)m.set(k,c={i,j,k:l,x:i*w,y:j*w,z:l*w,level:0,part:n,done:false,asked:false,V:null,inside:false,mesh:null,gone:false,T:null});if(c.done)continue;S.held++;if(c.no>time)continue;/* ROWS */if(!c.asked){if(!asks.has(c)){c.late=true;missing.push([1e3+S.held,c]);asks.add(c);}else c.late=false;}else if(!q0.has(c))S.waiting++;}
    missing.sort((a,b)=>a[0]-b[0]);
    feed(now);
  }
  function ask(c){
    const w=CELLS*CELL[c.level],r=K.round(c.level),corner=[c.x,c.y,c.z],{T,deep,sheets}=I.about(c.part,corner,w,r),limbs=o.limbs?o.limbs(c.part,corner,w,3):null,metal=o.metal?o.metal(c.part,corner,w,K.round(c.level)):null,wall=o.wall?o.wall(c.part,corner,w):null;c.asked=true;S.asked++;
    if(!T){c.done=c.inside=true;return;}
    if(!T.length&&!(limbs&&limbs.length)&&!metal&&!wall){c.done=true;return;}
    o.build({level:c.level,at:corner,home:o.home[c.part],sole:SOLE[c.part],T,deep,sheets,limbs,metal,wall},r=>{if(c.gone)return;c.done=true;c.V=r.V;c.inside=!!r.inside;S.made++;if(r.V&&o.show){c.data=r;const no=o.show(c)===false&&!(yields(c)&&o.show(c)!==false);c.data=null;if(no)waits(c);}},c.level===0&&!c.late,()=>c.gone);
  }
  // ROWS: no row is free on the card (show: false): the farthest cube that is shown gives its own to c, if it is farther than c; else c waits. Whoever waits is missing (S.far) and is asked for again after WAITS ms. What is held stays.
  const keeps=c=>{const h=c.level?null:held.get(c.part);return !!h&&h.has(key(c.i,c.j,c.k));},reach=c=>{const q=parts.get(c.part);return keeps(c)?0:q&&q.e?gap(c,v.copy(me).applyMatrix4(q.at),CELLS*CELL[c.level]):1e9;};
  function waits(c){if(c.mesh&&o.hide)o.hide(c);c.done=c.asked=false;c.V=null;c.no=performance.now()+WAITS;const q=parts.get(c.part);if(q&&q.last[c.level]===c)q.last[c.level]=null;}
  function yields(c){let b=null,d=reach(c);for(const q of parts.values())for(const m of q.cubes)for(const k of m.values()){if(!k.mesh)continue;const e=reach(k);if(e>d){d=e;b=k;}}if(!b)return false;waits(b);return true;}
  function drop(c){c.gone=true;c.V=null;if(c.mesh&&o.hide)o.hide(c);}
  // How far all rock of a part is there now, at level l: what it has moved since it was told may have brought a gap nearer.
  const there=(q,l,time)=>q.far[l]-(q.fast<1.5?0:q.fast*min(1,(time-q.told)/1e3));
  // Is all the rock there within r of you, at level l? (S.far: how far it is from you to the nearest cube that is missing.)
  const ready=(r,l=0)=>S.far[l]>=min(r,OUT[l]);
  // FRAME: the wall of another part has come, or gone: what of this part of him lies in it (touch: corner, width) is made anew.
  const anew=(n,touch)=>{const q=parts.get(n);if(q)q.cubes.forEach((m,l)=>{for(const [k,c] of m)if(touch([c.x,c.y,c.z],CELLS*CELL[l])){drop(c);m.delete(k);if(q.last[l]===c)q.last[l]=null;}});};
  const clear=()=>{for(const q of parts.values())for(const m of q.cubes){for(const c of m.values())drop(c);m.clear();}parts.clear();};
  return {S,F,get which(){return which;},parts,place,update,feed,hold,made,there,still,get left(){return missing.length;},close,ready,clear,own,OUT,anew/* FRAME */};
};

// ---------- the workers ----------
// They get the source of skin.js itself. Without workers (or if they fail) it is made here, one after another.
const giantBuilders=(G,n=3)=>{
  const src=(typeof journeyRock!=='undefined'?'const journeyRock=('+journeyRock.source+')();':'')/* JOURNEY */+(typeof veteranRock!=='undefined'?'const veteranRock=('+veteranRock.source+')();':'')/* VET */+(typeof rockForms!=='undefined'?'const rockForms={};'+Object.entries(rockForms).map(([k,f])=>'rockForms['+JSON.stringify(k)+']=('+f.source+')();').join(''):'')/* FRAME */+'const giantSkin=('+giantSkin.source+')();let S;onmessage=e=>{const m=e.data;if(m.G){S=giantSkin.make(m.G);return;}'+(typeof journeyRock!=='undefined'?'if(m.wall){journeyRock.forget(m.wall);journeyRock.at(m.wall);return;}if(m.shape){const M=journeyRock.at(m.shape).made||{};postMessage({id:m.id,r:{D:M.D&&M.D.slice(),Z:M.Z&&M.Z.slice(),W:M.W/* JERKS */}});return;}if(m.forget){journeyRock.forget({id:m.forget});return;}':'')/* FRAME */+'const r=S.cube(m.job),l=[];for(const k in r)if(r[k]&&r[k].buffer)l.push(r[k].buffer);postMessage({id:m.id,r},l);};';
  let own=null;const jobs=new Map(),line=[],crew=[];let id=0,url=null;
  const S={ms:0,failed:false,deep:2};
  function hire(){
    url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
    for(let i=0;i<n;i++){const w=new Worker(url);w.postMessage({G});const q={w,busy:0,knows:new Map()/* FRAME */};
      w.onmessage=e=>{const j=jobs.get(e.data.id);jobs.delete(e.data.id);q.busy--;next();if(j)done.push([j.done,e.data.r]);};w.onerror=e=>{console.warn('giant: no worker: '+(e.message||e.type));S.failed=true;for(const j of jobs.values())line.push(j);jobs.clear();crew.length=0;};crew.push(q);}
  }
  const done=[];
  // FRAME: a wall is told to each worker once, then only by its name (it went along with every single cube, all its numbers); what a worker cannot be sent, or does not need, is left out.
  const bare=q=>{const r={};for(const k in q)if(typeof q[k]!=='function'&&!/^(armour|spots|origin|fly|walls)$/.test(k))r[k]=q[k];return r;},tell=(c,q)=>{if(c.knows.get(q.id)!==q){c.knows.set(q.id,q);c.w.postMessage({wall:bare(q)});}return {id:q.id};};
  // (deep: so many jobs each gets at a time: 2; at the start more: then they go on while the page stands still.)
  function next(){while(line.length&&crew.length){let q=crew[0];for(const c of crew)if(c.busy<q.busy)q=c;if(q.busy>=S.deep)break;const j=line.shift();if(j.gone&&j.gone()){jobs.delete(j.id);continue;}/* (JOURNEY: nobody needs it any more: you are somewhere else) */j.id=++id;jobs.set(j.id,j);q.busy++;if(j.shape){q.knows.set(j.shape.id,j.shape);q.w.postMessage({id:j.id,shape:bare(j.shape)});continue;}/* FRAME */q.w.postMessage({id:j.id,job:j.job.wall&&j.job.wall.id!==undefined?{...j.job,wall:tell(q,j.job.wall)}/* FRAME */:j.job},j.job.T?[j.job.T.buffer]:[]);}}
  try{hire();}catch(e){console.warn('giant: no workers: '+e.message);S.failed=true;}
  return {S,build(job,then,urgent,gone){const j={job,done:then,gone};if(urgent)line.unshift(j);else line.push(j);if(crew.length)next();},
    // Once a picture: hands over what has come, a few at a time (each has to go to the graphics card). ms: at most so long.
    work(ms=2){const t=performance.now();if(!crew.length&&line.length){own=own||giantSkin.make(G);const j=line.shift();done.push([j.done,j.shape?journeyRock.at(j.shape).made/* FRAME */:own.cube(j.job)]);}
      while(done.length){const [f,r]=done.shift();f(r);if(performance.now()-t>ms)break;}S.ms=performance.now()-t;},
    // FRAME: the long sums of a wall's shape (veteran-rock.js: made), worked out by one of them; then({D, Z}). forget: one has left that part.
    shape(q,then){line.unshift({shape:q,done:then});if(crew.length)next();},forget(q){for(const c of crew)if(c.knows.delete(q.id))c.w.postMessage({forget:q.id});},
    get idle(){return !line.length&&!jobs.size&&!done.length;},stop(){for(const q of crew)q.w.terminate();}};
};
if(typeof module!=='undefined')module.exports={giantNear};
