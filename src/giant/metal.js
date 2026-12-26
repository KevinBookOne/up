'use strict';
// HIS MACHINES AS SOMETHING SOLID (?level=full): the wheels in his joints, the bolts in him (docs/concepts/stone-giant/tech.js). Their own triangles, as thin shells, for hands and feet: skin.js puts them into the field; what one sees is tech.js's own mesh.
// What turns, lies here as it does when he stands with his left foot down: near his joints he always stands.
// o: {pos, info, tech, idx: the mesh, parts: how many joints, where(j): for a joint of its own -> [part, matrix from it to that part]}. Back: at(part, corner, wide, r): 9 numbers (m) for each triangle there, or null; near(part, place, r).
const giantMetal=o=>{
  const {floor,min,max}=Math,ROOM=64,cells=new Map(),{pos,info,tech,idx}=o,spare={},v=[0,0,0];let count=0;
  // (Threads of light, birds, leaves and what hovers are nothing to hold on to.)
  const solid=i=>{const s=tech[i*4]+.5|0;return s!==2&&s!==6&&s!==8&&!(s===0&&Math.hypot(tech[i*4+1],tech[i*4+2],tech[i*4+3])>.1);};
  for(let q=0;q<idx.length;q+=3){
    if(!solid(idx[q]))continue;const j=info[idx[q]*4]+.5|0,w=j<o.parts?null:spare[j]||(spare[j]=o.where(j)),part=w?w[0]:j,m=w&&w[1],P=[],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];if(part<0)continue;
    for(let k=0;k<3;k++){const i=idx[q+k]*3,x=pos[i],y=pos[i+1],z=pos[i+2];v[0]=m?m[0]*x+m[4]*y+m[8]*z+m[12]:x;v[1]=m?m[1]*x+m[5]*y+m[9]*z+m[13]:y;v[2]=m?m[2]*x+m[6]*y+m[10]*z+m[14]:z;for(let a=0;a<3;a++){const c=v[a]*10;P.push(c);if(c<lo[a])lo[a]=c;if(c>hi[a])hi[a]=c;}}
    const t={P,lo,hi};count++;for(let x=floor(lo[0]/ROOM);x<=floor(hi[0]/ROOM);x++)for(let y=floor(lo[1]/ROOM);y<=floor(hi[1]/ROOM);y++)for(let z=floor(lo[2]/ROOM);z<=floor(hi[2]/ROOM);z++){const k=part+'|'+x+'|'+y+'|'+z,l=cells.get(k);if(l)l.push(t);else cells.set(k,[t]);}
  }
  const each=(part,[x,y,z],w,r,f)=>{for(let i=floor((x-r)/ROOM);i<=floor((x+w+r)/ROOM);i++)for(let j=floor((y-r)/ROOM);j<=floor((y+w+r)/ROOM);j++)for(let k=floor((z-r)/ROOM);k<=floor((z+w+r)/ROOM);k++)for(const t of cells.get(part+'|'+i+'|'+j+'|'+k)||[])if(t.lo[0]<x+w+r&&t.hi[0]>x-r&&t.lo[1]<y+w+r&&t.hi[1]>y-r&&t.lo[2]<z+w+r&&t.hi[2]>z-r&&f(t))return true;return false;};
  return {count,at(part,corner,w,r){const l=new Set();each(part,corner,w,r,t=>{l.add(t);});if(!l.size)return null;const F=new Float32Array(l.size*9);let i=0;for(const t of l){F.set(t.P,i);i+=9;}return F;},near:(part,p,r)=>each(part,[p.x,p.y,p.z],0,r,()=>true)};
};
if(typeof module!=='undefined')module.exports={giantMetal};
