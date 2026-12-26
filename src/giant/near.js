'use strict';
// WHAT IS NEAR YOU OF HIM (?level=full): the cubes of fine rock round you (skin.js), asked for before you come and dropped behind you, and one field over all of them.
// All is told in the frame you are in: the axes of the part you are on, and an origin near you (metres). The parts of him near you each have cubes of their own, in their own frame.
// giantNear: which cubes, the field F (no drawing, runs in Node); giantBuilders: the workers that make them; giantCubes: their look (browser only).

// ---------- which cubes, and the field ----------
// o: {index: giantSkin.index, home: [[x,y,z]..] by part (his units), root(part, place, r): is a root or a trunk of it that near, build(job, done, urgent): makes a cube, names: his parts, limbs(part, corner, wide, r): roots and trunks there or null, metal(..): his machines there or null (metal.js), show(cube), hide(cube)}.
// skip: parts nobody can climb. OUT: so far each level is asked for (m); KEEP: and kept so much longer.
const giantNear=o=>{
  const {floor,min,max,hypot,abs}=Math,M4=THREE.Matrix4,V3=THREE.Vector3,K=giantSkin,{CELLS,CELL,FAR}=K,N=CELLS+3,NN=N*N,OUT=[17,44,92],KEEP=10,I=o.index;
  // parts: number -> {part, at: frame -> part (Matrix4, metres), back, cubes: a Map for each level}. here: the part you are on, -1: the ground.
  const SOLE=(o.names||[]).map(n=>/^foot/.test(n)?-720:/^toes/.test(n)?-200:-1e9);
  const parts=new Map(),S={here:-1,asked:0,made:0,waiting:0,ground:null,far:[0,0,0]},v=new V3();let last=null;
  const key=(i,j,k)=>((i+512)*1024+j+512)*1024+k+512;
  const add=n=>{let q=parts.get(n);if(!q)parts.set(n,q={part:n,at:new M4(),back:new M4(),e:null,cubes:[new Map(),new Map(),new Map()],seen:0,last:[null,null]});return q;};
  // Metres to this part's rock, seen from its own joint. Level 0, else 1.
  function own(q,x,y,z){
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
    return d;
  }
  // The frame has moved: list: [[part, frame -> part (Matrix4)], ..] of the parts near you.
  function place(list){for(const q of parts.values())q.e=null;for(const [n,m] of list){const q=add(n);q.at.copy(m);q.back.copy(m).invert();q.e=q.at.elements;}}
  // Which parts have rock within r of a place p (part metres)?
  const close=(n,p,r)=>{if(o.root&&o.root(n,p,r))return true;const B=I.BOX,C=I.cells[n];for(let x=floor((p.x-r)/B);x<=floor((p.x+r)/B);x++)for(let y=floor((p.y-r)/B);y<=floor((p.y+r)/B);y++)for(let z=floor((p.z-r)/B);z<=floor((p.z+r)/B);z++)if(x>-33&&x<32&&z>-33&&z<32&&y>-65&&y<64&&C.has(((x+32)*128+y+64)*64+z+32))return true;return false;};
  const gap=(c,p,w)=>hypot(max(0,c.x-p.x,p.x-c.x-w),max(0,c.y-p.y,p.y-c.y-w),max(0,c.z-p.z,p.z-c.z-w));
  // What is missing round you (at: your middle, in the frame) is asked for, nearest first; what lies behind is dropped. most: so many at once under way.
  // (now: so many are asked for at once; the others one step after the other: feed. It takes half a millisecond each to find what a cube is made of.)
  let missing=[],room=12;
  function feed(n=2){while(n>0&&missing.length&&S.waiting<room){const c=missing.shift()[1];if(c.gone||c.asked)continue;ask(c);n--;if(!c.done)S.waiting++;}}
  function update(at,most=12,now=most){
    missing=[];room=most;S.waiting=0;S.far=[OUT[0],OUT[1],OUT[2]];
    for(const [n,q] of parts){
      if(!q.e){for(const m of q.cubes)for(const [k,c] of m){drop(c);m.delete(k);}parts.delete(n);continue;}
      const p=v.copy(at).applyMatrix4(q.at);
      for(let l=0;l<3;l++){const w=CELLS*CELL[l],r=OUT[l],m=q.cubes[l];
        for(const [k,c] of m)if(gap(c,p,w)>r+KEEP){drop(c);m.delete(k);if(q.last[l]===c)q.last[l]=null;}
        for(let i=floor((p.x-r)/w);i<=floor((p.x+r)/w);i++)for(let j=floor((p.y-r)/w);j<=floor((p.y+r)/w);j++)for(let k=floor((p.z-r)/w);k<=floor((p.z+r)/w);k++){
          let c=m.get(key(i,j,k));if(c&&c.done)continue;const x=i*w,y=j*w,z=k*w,d=hypot(max(0,x-p.x,p.x-x-w),max(0,y-p.y,p.y-y-w),max(0,z-p.z,p.z-z-w));if(d>r)continue;
          if(!c){c={i,j,k,x,y,z,level:l,part:n,done:false,asked:false,V:null,inside:false,mesh:null,gone:false};m.set(key(i,j,k),c);
            c.T=null;}
          if(d<S.far[l])S.far[l]=d;if(!c.asked)missing.push([d*(l?l>1?.35:.6:1),c]);else S.waiting++;}}
    }
    missing.sort((a,b)=>a[0]-b[0]);
    feed(now);
  }
  function ask(c){
    const w=CELLS*CELL[c.level],r=K.round(c.level),corner=[c.x,c.y,c.z],{T,deep,sheets}=I.about(c.part,corner,w,r),limbs=o.limbs?o.limbs(c.part,corner,w,3):null,metal=o.metal?o.metal(c.part,corner,w,K.round(c.level)):null;c.asked=true;S.asked++;
    if(!T){c.done=c.inside=true;return;}
    if(!T.length&&!(limbs&&limbs.length)&&!metal){c.done=true;return;}
    o.build({level:c.level,at:corner,home:o.home[c.part],sole:SOLE[c.part],T,deep,sheets,limbs,metal},r=>{if(c.gone)return;c.done=true;c.V=r.V;c.inside=!!r.inside;S.made++;if(r.V&&o.show){c.data=r;o.show(c);c.data=null;}},c.level===0);
  }
  function drop(c){c.gone=true;c.V=null;if(c.mesh&&o.hide)o.hide(c);}
  // Is all the rock there within r of you, at level l? (S.far: how far it is from you to the nearest cube that is missing.)
  const ready=(r,l=0)=>S.far[l]>=min(r,OUT[l]);
  const clear=()=>{for(const q of parts.values())for(const m of q.cubes){for(const c of m.values())drop(c);m.clear();}parts.clear();};
  return {S,F,get which(){return which;},parts,place,update,feed,get left(){return missing.length;},close,ready,clear,own,OUT};
};

// ---------- the workers ----------
// They get the source of skin.js itself. Without workers (or if they fail) it is made here, one after another.
const giantBuilders=(G,n=3)=>{
  const src='const giantSkin=('+giantSkin.source+')();let S;onmessage=e=>{const m=e.data;if(m.G){S=giantSkin.make(m.G);return;}const r=S.cube(m.job),l=[];for(const k in r)if(r[k]&&r[k].buffer)l.push(r[k].buffer);postMessage({id:m.id,r},l);};';
  let own=null;const jobs=new Map(),line=[],crew=[];let id=0,url=null;
  const S={ms:0,failed:false};
  function hire(){
    url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
    for(let i=0;i<n;i++){const w=new Worker(url);w.postMessage({G});const q={w,busy:0};
      w.onmessage=e=>{const j=jobs.get(e.data.id);jobs.delete(e.data.id);q.busy--;next();if(j)done.push([j.done,e.data.r]);};w.onerror=e=>{console.warn('giant: no worker: '+(e.message||e.type));S.failed=true;for(const j of jobs.values())line.push(j);jobs.clear();crew.length=0;};crew.push(q);}
  }
  const done=[];
  function next(){for(const q of crew)while(q.busy<2&&line.length){const j=line.shift();j.id=++id;jobs.set(j.id,j);q.busy++;q.w.postMessage({id:j.id,job:j.job},j.job.T?[j.job.T.buffer]:[]);}}
  try{hire();}catch(e){console.warn('giant: no workers: '+e.message);S.failed=true;}
  return {S,build(job,then,urgent){const j={job,done:then};if(urgent)line.unshift(j);else line.push(j);if(crew.length)next();},
    // Once a picture: hands over what has come, a few at a time (each has to go to the graphics card). ms: at most so long.
    work(ms=2){const t=performance.now();if(!crew.length&&line.length){own=own||giantSkin.make(G);const j=line.shift();done.push([j.done,own.cube(j.job)]);}
      while(done.length){const [f,r]=done.shift();f(r);if(performance.now()-t>ms)break;}S.ms=performance.now()-t;},
    get idle(){return !line.length&&!jobs.size&&!done.length;},stop(){for(const q of crew)q.w.terminate();}};
};
if(typeof module!=='undefined')module.exports={giantNear};
