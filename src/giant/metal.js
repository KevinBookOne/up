'use strict';
// HIS MACHINES AS SOMETHING SOLID (?level=full): the wheels in his joints, the bolts in him (docs/concepts/stone-giant/tech.js). Their own triangles, as thin shells, for hands and feet: skin.js puts them into the field; what one sees is tech.js's own mesh.
// What turns, lies here as it does when he stands with his left foot down: near his joints he always stands.
// o: {pos, info, tech, idx: the mesh, parts: how many joints, where(j): for a joint of its own -> [part, matrix from it to that part]}. Back: at(part, corner, wide, r): 9 numbers (m) for each triangle there, or null; near(part, place, r).
const giantMetal=o=>{
  const {floor,min,max}=Math,ROOM=64,cells=new Map(),{pos,info,tech,idx}=o,spare={},v=[0,0,0],rooms=new Map(),key=(part,x,y,z)=>((part*4096+x+2048)*4096+y+2048)*4096+z+2048/* FAST: a number, not a word; rooms, room: where all of a part, all of a box lies: far from it nothing is gone through */,apart=(q,x,y,z,w,r)=>q[0]>=x+w+r||q[3]<=x-r||q[1]>=y+w+r||q[4]<=y-r||q[2]>=z+w+r||q[5]<=z-r;let count=0;
  // (Threads of light, birds, leaves and what hovers are nothing to hold on to.)
  const solid=i=>{const s=tech[i*4]+.5|0;return s!==2&&s!==6&&s!==8&&!(s===0&&Math.hypot(tech[i*4+1],tech[i*4+2],tech[i*4+3])>.1);};
  for(let q=0;q<idx.length;q+=3){
    if(!solid(idx[q]))continue;const j=info[idx[q]*4]+.5|0,w=j<o.parts?null:spare[j]||(spare[j]=o.where(j)),part=w?w[0]:j,m=w&&w[1],P=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];if(part<0)continue;
    for(let k=0;k<3;k++){const i=idx[q+k]*3,x=pos[i],y=pos[i+1],z=pos[i+2];v[0]=m?m[0]*x+m[4]*y+m[8]*z+m[12]:x;v[1]=m?m[1]*x+m[5]*y+m[9]*z+m[13]:y;v[2]=m?m[2]*x+m[6]*y+m[10]*z+m[14]:z;for(let a=0;a<3;a++){const c=v[a]*10;P.push(c);if(c<lo[a])lo[a]=c;if(c>hi[a])hi[a]=c;}}
    const t={P,lo,hi};count++;let q0=rooms.get(part);if(!q0)rooms.set(part,q0=[1e9,1e9,1e9,-1e9,-1e9,-1e9]);for(let a=0;a<3;a++){q0[a]=min(q0[a],lo[a]);q0[a+3]=max(q0[a+3],hi[a]);}/* FAST */for(let x=floor(lo[0]/ROOM);x<=floor(hi[0]/ROOM);x++)for(let y=floor(lo[1]/ROOM);y<=floor(hi[1]/ROOM);y++)for(let z=floor(lo[2]/ROOM);z<=floor(hi[2]/ROOM);z++){const k=key(part,x,y,z);let l=cells.get(k);if(!l)cells.set(k,l=[]);l.push(t);if(!l.room)l.room=[...lo,...hi];for(let a=0;a<3;a++){l.room[a]=min(l.room[a],lo[a]);l.room[a+3]=max(l.room[a+3],hi[a]);}}
  }
  const each=(part,[x,y,z],w,r,f)=>{const q0=rooms.get(part);if(!q0||apart(q0,x,y,z,w,r))return false;for(let i=floor((x-r)/ROOM);i<=floor((x+w+r)/ROOM);i++)for(let j=floor((y-r)/ROOM);j<=floor((y+w+r)/ROOM);j++)for(let k=floor((z-r)/ROOM);k<=floor((z+w+r)/ROOM);k++){const l=cells.get(key(part,i,j,k));if(l&&!apart(l.room,x,y,z,w,r))for(const t of l)if(t.lo[0]<x+w+r&&t.hi[0]>x-r&&t.lo[1]<y+w+r&&t.hi[1]>y-r&&t.lo[2]<z+w+r&&t.hi[2]>z-r&&f(t))return true;}return false;};
  return {count,at(part,corner,w,r){const l=new Set();each(part,corner,w,r,t=>{l.add(t);});if(!l.size)return null;const F=new Float32Array(l.size*9);let i=0;for(const t of l){F.set(t.P,i);i+=9;}return F;},near:(part,p,r)=>each(part,[p.x,p.y,p.z],0,r,()=>true)};
};
if(typeof module!=='undefined')module.exports={giantMetal};
