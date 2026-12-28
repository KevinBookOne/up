'use strict';
// OLD ROOTS ON HIM (?level=full): thick as houses, they hang over the gaps and creep up the overhangs where there would be no way for you. Round each winds a thinner one, in pieces: on those one can stand and rest.
// Rock and picks know them as limbs (skin.js: cube); from afar they are drawn as tubes (look.js: giantBark). All told in the metres of the part that carries them.
const giantRoots=(()=>{
  const {sin,cos,min,max,hypot,floor,PI,abs}=Math,rnd=s=>{let k=Math.imul(s,2654435761)>>>0;return ()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296);};
  // [part, line: [x, y, z, radius] ..]. The first and the last point lie in the rock.
  const LINES=[
    // Over the open middle: from the long stone on the left of his hips to the one that hangs from his chest, and up its outside.
    ['chest',[[746,-126,148,6.5],[748,-101,145,6],[771,-63,137,5.2],[798,16,124,4.7],[809,76,114,4.8],[812,126,115,5.2],[818,151,114,5.4],[823,176,115,5.6],[840,206,112,5.8],[857,228,109,6],[876,259,104,6],[855,285,100,5]]],
  ];
  // The line as many short pieces, through its points: [x,y,z,r].
  function soft(p,step){const l=[],at=i=>p[max(0,min(p.length-1,i))];for(let i=0;i<p.length-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),n=Math.ceil(hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])/step);for(let k=0;k<n;k++){const t=k/n;l.push([0,1,2,3].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));}}l.push(p[p.length-1].slice());return l;}
  // One root: {part, tubes: [{line, sides}]}: the thick one, what winds round it, a few thin ones that hang along it.
  function grow([part,points],seed){
    const R=rnd(seed*77+5),line=soft(points,6),tubes=[{line,sides:14,thick:true}],V=[];let s=0;
    // At every place of it: how far along, two directions at right angles to it.
    let u=[1,0,0];const unit=v=>{const l=hypot(...v)||1;return v.map(q=>q/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    line.forEach((q,i)=>{const a=line[max(0,i-1)],b=line[min(line.length-1,i+1)],t=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),k=u[0]*t[0]+u[1]*t[1]+u[2]*t[2];u=unit(u.map((v,j)=>v-t[j]*k));if(i)s+=hypot(q[0]-a[0],q[1]-a[1],q[2]-a[2]);V.push({s,q,u,w:cross(t,u)});});
    const at=(d,a,off)=>{let i=0;while(i<V.length-2&&V[i+1].s<d)i++;const A=V[i],B=V[i+1],k=max(0,min(1,(d-A.s)/(B.s-A.s||1))),r=A.q[3]+(B.q[3]-A.q[3])*k+off,c=cos(a)*r,e=sin(a)*r;return [0,1,2].map(j=>(A.q[j]+(B.q[j]-A.q[j])*k)+(A.u[j]+(B.u[j]-A.u[j])*k)*c+(A.w[j]+(B.w[j]-A.w[j])*k)*e);};
    // The one that winds: it rises 3 to 5 m in a third to half a turn, ends; 3 to 7 m further up the next begins.
    let a=R()*6.3,way=1;for(let d=3;d<s-3;){const up=3+2*R(),turn=(2+1.4*R())*way,n=9,r=1.0+.25*R(),l=[];for(let i=0;i<=n;i++){const k=i/n,e=min(1,min(k,1-k)*5+.35);l.push([...at(d+up*k,a+turn*k,.30*r-(1-e)*1.3),r*(.55+.45*e)]);}tubes.push({line:l,sides:8});d+=up+3+4*R();a+=turn+(R()-.5)*1.6;if(R()<.3)way=-way;}
    for(let i=0;i<4;i++){const l=[],b=R()*6.3,tw=(R()-.5)*.09,r=.32+.3*R();for(let d=0;d<=s;d+=5)l.push([...at(d,b+tw*d+.3*sin(d*.13+i),.1+.35*sin(d*.21+i*2)),r]);tubes.push({line:l,sides:5});}
    // As limbs, by place.
    const segs=[];for(const t of tubes)for(let i=1;i<t.line.length;i++){const a=t.line[i-1],b=t.line[i];segs.push({P:[...a,...b],lo:[0,1,2].map(j=>min(a[j]-a[3],b[j]-b[3])),hi:[0,1,2].map(j=>max(a[j]+a[3],b[j]+b[3]))});}
    return {part,tubes,segs,line,long:s,at};
  }
  const all=LINES.map(grow);
  // The limbs of a part near a cube (its corner, its width; r more all round): 8 numbers each, or null.
  function limbs(part,[x,y,z],w,r){let l=null;for(const q of all)if(q.part===part)for(const g of q.segs)if(g.lo[0]<x+w+r&&g.hi[0]>x-r&&g.lo[1]<y+w+r&&g.hi[1]>y-r&&g.lo[2]<z+w+r&&g.hi[2]>z-r)(l=l||[]).push(...g.P);for(const P of some(part,x,y,z,w,r))(l=l||[]).push(...P);return l&&new Float32Array(l);}
  // Is there a root of this part within r of a place?
  const near=(part,p,r)=>{for(const q of all)if(q.part===part)for(const g of q.segs)if(g.lo[0]<p.x+r&&g.hi[0]>p.x-r&&g.lo[1]<p.y+r&&g.hi[1]>p.y-r&&g.lo[2]<p.z+r&&g.hi[2]>p.z-r)return true;return false;};
  // His trees near you: {trees, logs} of more-trees.js (his units), parts: the names. Each trunk stands where one sees it, from 4 m under the far rock on, with a few boughs that bear you; the ancient ones with every limb they have.
  let cells=null;const ROOM=64;
  // (Not in the hollows of his machines: stats.clear, tech.js.)
  function plant({trees,logs,stats},parts){
    cells=new Map();const clear=stats&&stats.clear||[],gone=(j,p)=>clear.some(h=>h.part===j&&h.has(p,.3,34));const put=(n,P)=>{const lo=[0,1,2].map(j=>floor(min(P[j]-P[3],P[j+4]-P[7])/ROOM)),hi=[0,1,2].map(j=>floor(max(P[j]+P[3],P[j+4]+P[7])/ROOM));for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=n+'|'+x+'|'+y+'|'+z,l=cells.get(k);if(l)l.push(P);else cells.set(k,[P]);}};
    for(const t of trees){if(t.kind>1||gone(t.j,t.p)||t.c&&gone(t.j,t.c))continue;const n=parts[t.j],h=t.h*10,[x,y,z]=t.p.map(v=>v*10),L=t.lean,own=abs(sin(x*7.13+y*3.71+z*5.37)),top=t.kind?.92:.66,at=k=>[x+L[0]*k*k*h*.9,y+k*h,z+L[2]*k*k*h*.9],r=k=>h*.026*(1-.65*k)+.08;
      put(n,[x,y-(t.set?.4:4)/* VET: a level's own small trees stand on ledges: deeper, and the trunk comes out of the wall under it */,z,r(0)*1.35,...at(.10),r(.10)]);put(n,[...at(.10),r(.10),...at(.4),r(.4)]);put(n,[...at(.4),r(.4),...at(top),r(top)]);
      for(let i=0,k=t.kind?.24:.30;k<top-.04;i++,k+=t.kind?.15:.11){const a=own*6.3+i*2.4,b=at(k),l=h*(t.kind?.15*(1-k)+.02:.17),q=max(.24,h*.0095);put(n,[...b,q*1.25,b[0]+cos(a)*l,b[1]+l*.14,b[2]+sin(a)*l,q*.7]);}}
    for(const [j,line] of logs)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i];if(max(a[3],b[3])<.015||gone(j,a)||gone(j,b))continue;put(parts[j],[...a.slice(0,4),...b.slice(0,4)].map(v=>v*10));}   // (some carry one number more)
  }
  function some(part,x,y,z,w,r){const l=new Set();if(cells)for(let i=floor((x-r)/ROOM);i<=floor((x+w+r)/ROOM);i++)for(let j=floor((y-r)/ROOM);j<=floor((y+w+r)/ROOM);j++)for(let k=floor((z-r)/ROOM);k<=floor((z+w+r)/ROOM);k++)for(const P of cells.get(part+'|'+i+'|'+j+'|'+k)||[])if(min(P[0]-P[3],P[4]-P[7])<x+w+r&&max(P[0]+P[3],P[4]+P[7])>x-r&&min(P[1]-P[3],P[5]-P[7])<y+w+r&&max(P[1]+P[3],P[5]+P[7])>y-r&&min(P[2]-P[3],P[6]-P[7])<z+w+r&&max(P[2]+P[3],P[6]+P[7])>z-r)l.add(P);return l;}
  return {all,LINES,limbs,near,soft,plant};
})();
if(typeof module!=='undefined')module.exports={giantRoots};
