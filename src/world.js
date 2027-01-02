'use strict';
// All dimensions in meters. Positive bank distance means walkable stone.
// Built only when the Caldera is the level being played (the other pages skip it).
const caldera = (typeof LEVEL!=='undefined'&&LEVEL!=='caldera') ? null : (() => {
  const {cos,sin,sqrt,abs,min,max,floor,PI,exp}=Math, TAU=PI*2;
  let seed=8364;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*rand();
  const clamp=x=>min(1,max(0,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>x*x*(3-2*x);
  const len=(x,y)=>sqrt(x*x+y*y);
  const grid=Float32Array.from({length:256*256},rand);
  const sample=(x,y,n)=>grid[(y&n)*256+(x&n)];
  function noise(x,z,mask=255) {
    const a=floor(x), b=floor(z), u=smooth(x-a), v=smooth(z-b);
    return mix(mix(sample(a,b,mask),sample(a+1,b,mask),u),
               mix(sample(a,b+1,mask),sample(a+1,b+1,mask),u),v);
  }
  // Seamless channels for striations, fissures, flowing magma and roughness.
  function texture(){
    const size=512, data=new Uint8Array(size*size*4);
    for(let j=0,k=0;j<size;j++) for(let i=0;i<size;i++) {
      const x=i/size,y=j/size;
      let f=0,g=0;
      for(let n=4,w=.47;n<=256;n*=2,w*=.55) {
        f+=w*noise(x*n,y*n,n-1);
        g+=w*abs(2*noise(y*n,x*n,n-1)-1);
      }
      const a=(x+.035*g)*8,b=(y+.045*f)*8;
      let first=9,second=9;
      for(let u=floor(a)-1;u<=floor(a)+1;u++)for(let v=floor(b)-1;v<=floor(b)+1;v++){
        const d=len(a-u-.12-.76*sample(u,v,7),b-v-.12-.76*sample(v+3,u+1,7));
        if(d<first){second=first;first=d;}else if(d<second)second=d;
      }
      const edge=second-first;
      data[k++]=clamp(f)*255;
      data[k++]=clamp(g)*255;
      data[k++]=clamp(edge*1.7)*255;
      data[k++]=clamp(.45*f+.43*g+.10*clamp(edge*12)+.02*rand())*255;
    }
    const tex=new THREE.DataTexture(data,size,size);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.generateMipmaps=true;
    tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.magFilter=THREE.LinearFilter;
    tex.needsUpdate=true;
    return tex;
  }

  // A continuous fork, a return route around the lake and a few jumping stones.
  const stones=[[-2, -4.4,1.27],[.1,-7.65,1.23],[-1.8,-10.4,1.45],
    [-4,-13.9,1.7],[5.7,13,1.4],[9.5,12,1.6],[13.4,9.8,1.8],[14.7,5.8,1.52],
    [-5.7,9.6,1.6],[-9.8,11.1,1.65],[-14,10.2,1.9]];
  // Cave mouths in the wall; each ledge runs from its mouth to the path.
  const holes=[[[8,23.2],[3,21.5]],[[-3,-24.3],[-2.5,-21.5]],[[-24.05,-4.67],[-17,-4]]].map(([mouth,join])=>{
    const l=len(join[0]-mouth[0],join[1]-mouth[1]);
    return {mouth,join,dir:[(join[0]-mouth[0])/l,(join[1]-mouth[1])/l]};
  });
  function ledge(x,z,[a,b],[c,e]){
    const dx=c-a,dz=e-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));
    return len(x-a-dx*t,z-b-dz*t);
  }
  function bank(x,z) {
    const u=x+.28*sin(z*.39)+.45*sin(x*.4+z*.16);
    const v=z+.6*sin(x*.35)+.5*cos(z*.53);
    const ring=2.35-abs(len(u*.66,(v+9)*.89)-10.5);
    const stem=1.9+.06*max(0,v-9)-abs(u);
    const fork=min(stem,v+.65);
    const h=max(0,1-abs(fork-ring)/3.8);
    let d=max(fork,ring)+h*h*.95;
    d=max(d,5.4-len(u+.4,v-19),3.2-len(u-14,v+1),3.5-len(u+15,v-1));
    for(const {mouth,join} of holes) d=max(d,1.9-ledge(x,z,mouth,join));
    for(const [a,b,r] of stones) d=max(d,r-len(x-a,z-b));
    return d+.51*(noise(x*.86,z*.86)-.5)+.18*(noise(x*3,z*3)-.5);
  }
  function height(x,z,d=bank(x,z)) {
    return 1.22+.24*sin(.36*x+z*.24)+.24*cos(.42*x-.13*z)+.26*noise(x*.54,z*.54)
      +2.45*clamp((z-4)/11)*clamp((7-abs(x))*.29)-.23*(1-clamp(d*2));
  }
  // The narrow waist and roots of each pillar share a profile with its collider.
  const pillars=[
    [7.15,6.45,1.36,15.5],[-11.7,4.8,1.32,13],[1.3,-14.5,1.87,14.5],
    [-21,-10,1.8,15],[21,-7,1.6,14],[-11,-24,1.2,13],[12,-24,1.48,15],
    [-11,18,1.78,16],[11.6,17,2,13],[.3,27,2.5,16],[-22,9,2.2,16],[23,8,1.8,16]];
  function radius(r,h,y) {
    return r*(.89+.14*cos(y*.46)+1.28*exp(-max(y,0)*.62)+1.68*exp((min(h,y)-h)*.54));
  }
  const solids=[],falls=[],egg=[-2.28,2.6];
  // Open ground for the creature: firm rock, clear of the egg and every pillar.
  function walkable(x,z){
    if(bank(x,z)<.45||len(x-egg[0],z-egg[1])<.99)return false;
    return !solids.some(([a,b,r,h])=>len(x-a,z-b)<radius(r,h,height(x,z))+.65);
  }
  // Non-indexed triangle batches. Attributes store shore light, facet shade and flow coordinates.
  class Batch {
    p=[];a=[];
    tri(u,v,w,shade=1){
      for(const q of [u,v,w]){
        this.p.push(q[0],q[1],q[2]);
        this.a.push(q[3]??0,(q[4]??1)*shade,q[5]??0,q[6]??0);
      }
    }
    quad(a,b,c,d,shade=1){this.tri(a,b,c,shade);this.tri(a,c,d,shade);}
    finish(){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
      geo.setAttribute('props',new THREE.Float32BufferAttribute(this.a,4));
      this.p.length=this.a.length=0;
      return geo;
    }
  }
  const rock=new Batch(), flow=new Batch();
  function floorMesh(){
    // Clip a jittered triangular grid at the shoreline and bevel the exposed edges.
    function face(a,b,c){
      if(a[3]<0&&b[3]<0&&c[3]<0)return;
      if(a[3]>=0&&b[3]>=0&&c[3]>=0){rock.tri(a,b,c);return;}
      const out=[],edge=[];
      for(const [p,q] of [[a,b],[b,c],[c,a]]){
        if(p[3]>=0)out.push(p);
        if((p[3]<0)!=(q[3]<0)){
          const t=p[3]/(p[3]-q[3]),x=mix(p[0],q[0],t),z=mix(p[2],q[2],t);
          const e=[x,height(x,z,0)-.07*rand(),z,0];
          edge.push(e);out.push(e);
        }
      }
      for(let i=2;i<out.length;i++)rock.tri(out[0],out[i-1],out[i]);
      const [p,q]=edge;
      const line=(e,k,y)=>[e[0]+k*(noise(e[0]*3,e[2]*3)-.5),y,e[2]+k*(noise(e[2]*3,e[0]*3)-.5),0];
      const l=line(p,.37,p[1]*.67),r=line(q,.37,q[1]*.67);
      rock.quad(p,q,r,l);rock.quad(l,r,line(q,.6,-.2),line(p,.6,-.2));
    }
    let prev;
    for(let j=-80;j<=80;j++){
      const row=[];
      for(let i=-80;i<=80;i++){
        const x=(i+between(-.33,.33))*.34,z=(j+between(-.33,.33))*.34,d=bank(x,z);
        const p=[x,height(x,z,d)+between(-.032,.032),z,d];
        row.push(p);
        const k=i+80;
        if(k&&prev){
          face(row[k-1],p,prev[k]);face(prev[k-1],row[k-1],prev[k]);
        }
      }
      prev=row;
    }
  }
  function boulder(x,y,z,r,h,d,lean=0,shade=1){
    const n=5+floor(rand()*3),a=rand()*TAU;
    let prev;
    for(const [t,scale] of [[-.22,1],[.53,.85],[.91,between(.24,.74)],[1,0]]){
      const row=[];
      for(let i=0;i<n;i++){
        const ang=a+i*TAU/n,s=scale*between(.73,1.15);
        row.push([x+r*(s*cos(ang)+t*lean),y+h*(t+rand()*.13*scale),z+d*s*sin(ang),0,shade]);
      }
      if(prev)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        if(scale===0)rock.tri(prev[i],prev[j],row[i]);
        else rock.quad(prev[i],prev[j],row[j],row[i]);
      }
      prev=row;
    }
  }
  function pillar(x,z,r,h,id){
    const facing=Math.atan2(14-z,-x), offset=id*2.4;
    let prev;
    const count=72;
    for(let j=0;j<=43;j++){
      const y=-.32+(h+1.4)*j/43,base=radius(r,h,y),row=[];
      for(let i=0;i<=count;i++){
        const a=i*TAU/count,theta=a+facing-PI;
        const teeth=noise(cos(a)*5+offset,sin(a)*5+.17*y);
        const fold=.056*sin(a*9+y*.28)+.043*sin(a*17-y*.45)+.026*sin(28*a+y*.61);
        const rad=base*(.89+.22*teeth+fold+.095*(noise(a*4,y*2)-.5)*sin(a*.5));
        const v=y+.14*sin(7*a)*sin(y*.7);
        row.push([x+rad*cos(theta)+.19*sin(.54*v+offset),v,z+rad*sin(theta)+.13*cos(v*.58+offset),0,.68+.42*teeth,a-PI,v/h]);
      }
      if(prev)for(let i=0;i<count;i++)flow.quad(prev[i],prev[i+1],row[i+1],row[i]);
      prev=row;
    }
    for(let i=0;i<36;i++){
      const a=rand()*TAU, k=between(1,2.6)*r;
      boulder(x+k*cos(a),-.3,z+k*sin(a),r*between(.15,.53),between(.7,3.9)*(2.95-k/r),r*.34,cos(a)*-.64,.86);
    }
    solids.push([x,z,r,h]);
  }
  function cavern(){
    // Overlapping strata curl inwards above the player into a vaulted roof.
    let last;
    const rings=[[32,-4],[30,2],[31,8],[29,12],[26,14],[20,14.6],[15,15],[10,16],[6,17],[3,18],[0,20]];
    for(const [radius,y] of rings){
      const ring=[];
      for(let i=0;i<128;i++){
        const a=i*TAU/128,r=radius*between(.91,1.09);
        ring.push([r*cos(a),y+between(-1.4,1.4),r*sin(a),0,between(.56,1)]);
      }
      if(last)for(let i=0;i<128;i++){
        const j=(i+1)%128;
        rock.quad(last[i],last[j],ring[j],ring[i]);
      }
      last=ring;
    }
    for(let i=0;i<440;i++){
      const a=rand()*TAU,r=between(25,32),s=between(.7,3.5),x=cos(a)*r,z=sin(a)*r;
      // Leave the cave mouths open.
      if(holes.some(({mouth:[u,v]})=>len(x-u,z-v)<s*1.7+2.2))continue;
      boulder(x,-2,z,s,between(5,21),s,between(-.7,.7),between(.38,1));
    }
    for(let i=0;i<510;i++){
      const a=rand()*TAU,r=between(5,28),s=between(.35,2.55);
      boulder(cos(a)*r,16.5-r*.065,sin(a)*r,s,-between(1.2,5.5),s,between(-.5,.5),.72);
    }
    for(let i=0;i<15;i++){
      const a=(i+.45)*TAU/15,r=between(24.9,26.2);
      const x=cos(a)*r,z=sin(a)*r,w=between(.18,1.56);
      falls.push([x,z,w]);
      let prev;
      for(let k=0;k<38;k++){
        const t=k/37,y=16*t-.15,b=sin(t*7+a*2)*.32;
        const row=[];
        for(let j=-5;j<=5;j++){
          const u=j/5,rr=r+.19*sin(j*2+a)+.15*sin(y+j)+t*t;
          row.push([rr*cos(a)-(u*w*(.67+.39*cos(t*4+a)+.28*sin(t*8+a))+b)*sin(a),y,rr*sin(a)+(u*w*(.67+.39*cos(t*4+a)+.28*sin(t*8+a))+b)*cos(a),1,1,u,t]);
        }
        if(prev)for(let j=0;j<10;j++)flow.quad(prev[j],prev[j+1],row[j+1],row[j]);
        prev=row;
      }
    }
  }
  // Rough rock arches about 2.4 m wide and 2.2 m high, opening along each ledge.
  function mouths(){
    for(const {mouth:[x,z],dir:[dx,dz]} of holes){
      const y=height(x,z);
      for(let k=-2;k<=2.01;k+=.4){
        const px=x-dz*k,pz=z+dx*k;
        if(abs(k)>1.5)boulder(px,y-.3,pz,.42,between(2.9,3.5),.42,0,.7);
        else boulder(px,y+3.2,pz,.46,-between(.85,1.05),.46,0,.7);
      }
    }
  }
  function scatter(){
    for(let i=0;i<4400;i++){
      const x=between(-23,23),z=between(-24,24),d=bank(x,z);
      if(d<-.3){
        if(rand()<.075){
          const r=between(.09,.68);
          boulder(x,-.28,z,r,r*between(.65,1.8),r*.85,.5);
        }
        continue;
      }
      const r=d<.24?between(.11,.48):between(.027,.13);
      boulder(x,height(x,z,d)-.06,z,r,r*between(.58,1.35),r*.72,.35,between(.48,.94));
    }
  }
  floorMesh();cavern();pillars.forEach((p,i)=>pillar(...p,i));scatter();mouths();
  return {rock:rock.finish(),flow:flow.finish(),map:texture(),solids,falls,holes,egg,walkable,radius,bank,height,rand};
})();

// Partition static faces once. A shot only tests the cells crossed by its ray.
function buildHitTest(){
  const cells=new Map(),size=3, V=THREE.Vector3;
  const id=(x,y,z)=>x+64*y+4096*z;
  for(const geo of [caldera.rock,caldera.flow]){
    const a=geo.attributes.position.array;
    for(let i=0;i<a.length;i+=9){
      const low=k=>Math.floor(Math.min(a[i+k],a[i+k+3],a[i+k+6])/size);
      const high=k=>Math.floor(Math.max(a[i+k],a[i+k+3],a[i+k+6])/size);
      const X=high(0),Y=high(1),Z=high(2),y0=low(1),z0=low(2);
      for(let x=low(0);x<=X;x++)for(let y=y0;y<=Y;y++)for(let z=z0;z<=Z;z++){
        const key=id(x,y,z);
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(a,i);
      }
    }
  }
  const A=new V(),B=new V(),C=new V(),point=new V();
  return ray=>{
    const {origin:o,direction:d}=ray;
    let best=d.y<0?-o.y/d.y:85;
    const cell=o.clone().divideScalar(size).floor();
    const next=k=>d[k]===0?Infinity:((cell[k]+(d[k]>0?1:0))*size-o[k])/d[k];
    for(let t=0;t<Math.min(best,85);){
      const list=cells.get(id(cell.x,cell.y,cell.z));
      if(list)for(let j=0;j<list.length;j+=2){
        const buf=list[j],i=list[j+1];
        A.fromArray(buf,i);B.fromArray(buf,i+3);C.fromArray(buf,i+6);
        if(ray.intersectTriangle(A,B,C,false,point))best=Math.min(best,o.distanceTo(point));
      }
      const x=next('x'),y=next('y'),z=next('z');
      t=Math.min(x,y,z);
      const axis=x===t?'x':y===t?'y':'z';
      cell[axis]+=Math.sign(d[axis]);
    }
    return best;
  };
}

// The level interface the movement step, the weapons and the hook use. Each level provides:
//   name, title, goal, live (creatures and a breakable egg), start {x,y,z,yaw,pitch}, egg {x,y,z}, holes,
//   rayDistance(ray): metres to rock (or the hazard surface, at hazardY) along a unit ray, 85 if none;
//   move(p,x,z,probing,out): the horizontal move to (x,z) after walls and solids, into out.x/out.z;
//   floor(x,z,p): the ground the feet stand on; rise(p,x,z,floor,probing,dt): ceilings, and what the
//   feet may stand on instead (returns the floor); cap(p): height limits; SNAP: snap-down allowance;
//   slope(x,z,ux,uz,p): ground rise per metre for slides; isHazard(p): lava or water reached;
//   settle(p,ox,oy,oz): hard backstop after the step; height(x,z), walkable(x,z): the creature's ground;
//   hazardTop(x,z): the height a burst over the hazard sits at; groundBelow(x,y,z): where a grenade lands;
//   placeAt(x,z,y): the turret's spot or null; map: the shaders' noise texture; buildScene (optional).
// The Caldera's movement rules are the ones game.js had, moved here unchanged.
const calderaLevel = caldera && (() => {
  const {height,bank,solids,radius,holes}=caldera,{hypot,min}=Math;
  let hit=null;
  const rayDistance=ray=>(hit||(hit=buildHitTest()))(ray);
  const egg={x:caldera.egg[0],y:height(...caldera.egg)-.09,z:caldera.egg[1]};
  // Player only, so the creature still walks out: a row of circles closes each cave mouth 0.75-0.8 m in,
  // short of the dark opening and the lava past the end of the ledge, and the rocks either side
  // of the opening are solid. [s,k,r]: s metres behind the mouth, k across it.
  const caves=holes.flatMap(({mouth:[x,z],dir:[dx,dz]})=>
    [-2.4,-1.8,-1.2,-.6,0,.6,1.2,1.8,2.4].map(k=>[1.75,k,1]).concat([-2,-1.6,1.6,2].flatMap(k=>[[0,k,.81],[.45,k,.81]]))
      .map(([s,k,r])=>[x-dx*s-dz*k,z-dz*s+dx*k,r]));
  // Rock along a short ray, for movement the terrain alone does not bound: hooked, flung, skidding
  // after a landing, sliding, or standing on a rock top.
  const probeRay=new THREE.Ray(),BODY=[.75,1.6];
  function probe(x,y,z,dx,dy,dz){
    probeRay.origin.set(x,y,z);probeRay.direction.set(dx,dy,dz);
    return rayDistance(probeRay);
  }
  // Whether moving d metres along x (axis 0) or z (axis 1) from (x,z) runs within 0.35 m of rock.
  function walled(p,x,z,d,axis){
    if(!d)return false;
    const s=Math.sign(d);
    for(const h of BODY)if(probe(x,p.y+h,z,axis?0:s,0,axis?s:0)<Math.abs(d)+.35)return true;
    return false;
  }
  // Prevent crossing the lip from below while still allowing a jump onto the shore.
  function groundAt(x,z){const d=bank(x,z);return d<-.10?-10:height(x,z,d);}
  return {
    name:'caldera',title:'THE CALDERA',goal:'Destroy the brood egg',live:true,bloomLuma:false,
    start:{x:0,y:height(0,15),z:15,yaw:0,pitch:-.249},SNAP:.21,hazardY:0,holes,egg,
    rayDistance,height,walkable:caldera.walkable,
    move(p,x,z,probing,out){
      for(const [cx,cz,r,h] of solids){
        const d=hypot(x-cx,z-cz),limit=radius(r,h,p.y+.18)+.39;
        if(d<limit&&d>0){
          x=cx+(x-cx)*limit/d;z=cz+(z-cz)*limit/d;
        }
      }
      // The cavern's rock encloses the play area; this limit and the height limit below only back it up.
      const out_=hypot(x,z);
      if(out_>27){x*=27/out_;z*=27/out_;}
      const eggDist=hypot(x-egg.x,z-egg.z);
      if(eggDist<1.1&&eggDist>0){
        x=egg.x+(x-egg.x)*1.1/eggDist;z=egg.z+(z-egg.z)*1.1/eggDist;
      }
      for(const [cx,cz,r] of caves){
        const d=hypot(x-cx,z-cz);
        if(d<r&&d>0){x=cx+(x-cx)*r/d;z=cz+(z-cz)*r/d;}
      }
      if(groundAt(x,z)>p.y+.32){
        if(groundAt(x,p.z)>p.y+.32)x=p.x;
        if(groundAt(x,z)>p.y+.32)z=p.z;
      }
      if(probing){
        if(walled(p,p.x,p.z,x-p.x,0)){x=p.x;p.vx=0;}
        if(walled(p,x,p.z,z-p.z,1)){z=p.z;p.vz=0;}
      }
      // The wall is open behind each mouth at every height, so a player off the ground could go round
      // the circles: hold them at a plane just past where the circles stop a walking player.
      for(const {mouth:[mx,mz],dir:[dx,dz]} of holes){
        const s=(x-mx)*dx+(z-mz)*dz;
        if(s<-.8&&Math.abs((z-mz)*dx-(x-mx)*dz)<5){x+=dx*(-.8-s);z+=dz*(-.8-s);}
      }
      out.x=x;out.z=z;
      return out;
    },
    floor:(x,z)=>groundAt(x,z),
    rise(p,x,z,floor,probing,dt){
      if(probing){
        if(p.vy>0&&probe(x,p.y+1.6,z,0,1,0)<p.vy*dt+.2)p.vy=0;
        // A rock top clearly above the terrain (a boulder, a ledge in the wall) can be stood on.
        const top=p.y+.75-probe(x,p.y+.75,z,0,-1,0);
        if(top>floor+.25&&top>.05){floor=top;p.rock=true;}
      }
      return floor;
    },
    cap(p){if(p.y>13){p.y=13;p.vy=min(p.vy,0);}},
    // The terrain's rise per metre along (ux,uz) under (x,z), from the same ground the feet follow.
    slope(x,z,ux,uz){
      const h=.25,a=groundAt(x+ux*h,z+uz*h),b=groundAt(x-ux*h,z-uz*h);
      return a<-5||b<-5?0:(a-b)/(2*h);
    },
    isHazard:p=>p.y<.025,
    settle(){},
    hazardTop:(x,z)=>bank(x,z)<0?.05:-Infinity,
    groundBelow:(x,y,z)=>bank(x,z)>=0?height(x,z):.05,
    placeAt:(x,z)=>caldera.walkable(x,z)?height(x,z):null,
    get map(){return caldera.map;},
  };
})();
// (A part of the giant that is not there, src/parts/: back to the first level, and it is forgotten.)
function lostPart(){try{localStorage.removeItem('cinderfall.level');}catch{}console.error('no such part: '+LEVEL);location.replace(location.pathname+'?level=tutorial');return tutorialLevel();}
// The level being played.
const world = typeof LEVEL==='undefined' ? calderaLevel : LEVEL==='carousel'&&typeof partLevel!=='undefined' ? partLevel('carousel')/* CAROUSEL */ : LEVEL==='bounce'&&typeof bounceRoomLevel!=='undefined' ? bounceRoomLevel()/* BOUNCE */ : LEVEL==='sandbag'&&typeof sandbagLevel!=='undefined' ? sandbagLevel()/* SANDBAG */ : LEVEL==='harpoon'&&typeof harpoonLevel!=='undefined' ? harpoonLevel()/* HARPOON */ : LEVEL==='mouth'&&typeof mouthLevel!=='undefined' ? mouthLevel()/* MOUTH */ : LEVEL==='slide'&&typeof slideLevel!=='undefined' ? slideLevel()/* SLIDE */ : LEVEL==='chain'&&typeof chainLevel!=='undefined' ? chainLevel()/* CHAIN */ : LEVEL==='pistons'&&typeof pistonsLevel!=='undefined' ? pistonsLevel()/* PISTONS */ : LEVEL==='tendon1'&&typeof tendonsLevel!=='undefined' ? tendonsLevel()/* ONETENDON */ : LEVEL==='pendulum'&&typeof pendulum!=='undefined' ? pendulum.level()/* PENDULUM */ : LEVEL==='ladders'&&typeof laddersLevel!=='undefined' ? laddersLevel()/* LADDERS */ : LEVEL==='rivet'&&typeof rivetLevel!=='undefined' ? rivetLevel()/* RIVET */ : LEVEL==='vines'&&typeof vinesLevel!=='undefined' ? vinesLevel() : LEVEL==='secret'&&typeof secretLevel!=='undefined' ? secretLevel()/* SECRET */ : LEVEL==='mine'&&typeof mineLevel!=='undefined' ? mineLevel()/* MINE */ : /^part-/.test(LEVEL) ? (typeof partLevel!=='undefined'&&partRooms[LEVEL.slice(5)] ? partLevel() : lostPart()) : /^(tutorial|part[345])$/.test(LEVEL)&&typeof tutorialLevel!=='undefined' ? tutorialLevel() : LEVEL==='stage'&&typeof stageLevel!=='undefined' ? stageLevel() : LEVEL==='climb'&&typeof climbLevel!=='undefined' ? climbLevel() : LEVEL==='crab'&&typeof crabRoomLevel!=='undefined' ? crabRoomLevel()/* CRAB */ : LEVEL==='tip'&&typeof tipRoomLevel!=='undefined' ? tipRoomLevel()/* TIP */ : /^lava\b/.test(LEVEL)&&typeof lavaRoomLevel!=='undefined' ? lavaRoomLevel(LEVEL)/* LAVA */ : LEVEL==='fall'&&typeof fallRoomLevel!=='undefined' ? fallRoomLevel()/* FALL */ : LEVEL==='rope'&&typeof ropeStickLevel!=='undefined' ? ropeStickLevel() : LEVEL==='worm'&&typeof wormLevel!=='undefined' ? wormLevel() : LEVEL==='spikes'&&typeof spikeLevel!=='undefined' ? spikeLevel() : LEVEL==='flower'&&typeof flowerLevel!=='undefined' ? flowerLevel() : LEVEL==='diamond'&&typeof diamondLevel!=='undefined' ? diamondLevel() : LEVEL==='chute'&&typeof chuteLevel!=='undefined' ? chuteLevel() : LEVEL==='wind'&&typeof windLevel!=='undefined' ? windLevel() : LEVEL==='giant'&&typeof giantLevel!=='undefined' ? giantLevel() : LEVEL==='thief'&&typeof thiefRoomLevel!=='undefined' ? thiefRoomLevel()/* THIEF */ : LEVEL==='nest'&&typeof nestRoomLevel!=='undefined' ? nestRoomLevel()/* CREATURENEST */ : LEVEL==='snail'&&typeof snailRoomLevel!=='undefined' ? snailRoomLevel()/* SNAIL */ : LEVEL==='dark'&&typeof darkRoomLevel!=='undefined' ? darkRoomLevel()/* DARK */ : LEVEL==='stone'&&typeof falseStoneRoomLevel!=='undefined' ? falseStoneRoomLevel()/* STONE */ : LEVEL==='listener'&&typeof listenerRoomLevel!=='undefined' ? listenerRoomLevel() : LEVEL==='moth'&&typeof mothRoomLevel!=='undefined' ? mothRoomLevel()/* MOTH */ : LEVEL==='sail'&&typeof sailRoomLevel!=='undefined' ? sailRoomLevel()/* SAIL */ : LEVEL==='ledge'&&typeof keeperRoomLevel!=='undefined' ? keeperRoomLevel()/* LEDGE */ : LEVEL==='mother'&&typeof motherRoomLevel!=='undefined' ? motherRoomLevel()/* MOTHER */ : LEVEL==='beetle'&&typeof beetleRoomLevel!=='undefined' ? beetleRoomLevel()/* BEETLE */ : LEVEL==='edges'&&typeof edgeLevel!=='undefined' ? edgeLevel() : LEVEL==='full'&&typeof fullLevel!=='undefined' ? fullLevel() : LEVEL==='horse'&&typeof horseLevel!=='undefined' ? horseLevel() : LEVEL==='ring'&&typeof ringLevel!=='undefined' ? ringLevel() : LEVEL==='bow'&&typeof bowLevel!=='undefined' ? bowLevel()/* BOW */ : LEVEL==='bird'&&typeof birdLevel!=='undefined' ? birdLevel()/* BIRD */ : LEVEL==='lamp'&&typeof lampLevel!=='undefined' ? lampLevel()/* LAMP */ : LEVEL==='wheel'&&typeof wheelLevel!=='undefined' ? wheelLevel() : LEVEL==='tick'&&typeof tickLevel!=='undefined' ? tickLevel()/* TICK */ : LEVEL==='clock'&&typeof clockRoomLevel!=='undefined' ? clockRoomLevel()/* CLOCK */ : LEVEL==='jam'&&typeof jamRoomLevel!=='undefined' ? jamRoomLevel()/* JAM */ : LEVEL==='banner'&&typeof bannerRoomLevel!=='undefined' ? bannerRoomLevel() : LEVEL==='siegearm'&&typeof siegeArmLevel!=='undefined' ? siegeArmLevel()/* SIEGEARM */ : LEVEL==='bells'&&typeof bellRoomLevel!=='undefined' ? bellRoomLevel()/* BELL */ : LEVEL==='bomb'&&typeof bombLevel!=='undefined' ? bombLevel() : LEVEL==='turret'&&typeof turretLevel!=='undefined' ? turretLevel() : LEVEL==='throat'&&typeof throatLevel!=='undefined' ? throatLevel() : LEVEL==='safe'&&typeof safeLevel!=='undefined' ? safeLevel() : LEVEL==='temple' ? templeLevel() : LEVEL==='journey'&&typeof tripLevel!=='undefined' ? tripLevel() : LEVEL==='veteran'&&typeof veteranLevel!=='undefined' ? veteranLevel()/* VET */ : LEVEL==='hand'&&typeof handLevel!=='undefined' ? handLevel()/* HAND */ : LEVEL==='pieces'&&typeof piecesRoomLevel!=='undefined' ? piecesRoomLevel()/* PIECES */ : calderaLevel;
if(world)world.revolver=true;// The revolver is the gun of every level (the owner, 30 December 2026).
