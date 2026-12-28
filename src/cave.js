'use strict';
// Curved rock: a level whose rock is a distance field instead of boxes (used by CLIMBING ROOM, cave-room.js).
// caveNoise: smooth 3D noise; caveField: a function of space kept on a grid; caveCarver: blowing holes in it;
// caveChunk: a part of its face as a mesh; caveKit: the collision and movement
// interface the levels have (as stoneKit, temple.js), on any field. A field gives metres to the nearest rock:
// positive in the open, negative inside rock. Pure (Node-tested).

const caveNoise = seed => {
  const {imul,floor}=Math,P=new Float32Array(4096);let s=seed>>>0||1;
  for(let i=0;i<4096;i++){s=imul(1664525,s)+1013904223>>>0;P[i]=s/2147483648-1;}
  const at=(i,j,k)=>P[(imul(i,73856093)^imul(j,19349663)^imul(k,83492791))>>>7&4095];
  const f=t=>t*t*(3-2*t);
  // About -1..1, one bump per unit.
  return (x,y,z)=>{
    const i=floor(x),j=floor(y),k=floor(z),u=f(x-i),v=f(y-j),w=f(z-k);
    const a=at(i,j,k),b=at(i+1,j,k),c=at(i,j+1,k),d=at(i+1,j+1,k),e=at(i,j,k+1),g=at(i+1,j,k+1),h=at(i,j+1,k+1),l=at(i+1,j+1,k+1);
    const p=a+(b-a)*u,q=c+(d-c)*u,r=e+(g-e)*u,t=h+(l-h)*u,m=p+(q-p)*v,n=r+(t-r)*v;
    return m+(n-m)*w;
  };
};
// Smooth union and cut: k: how far (m) the edge between the two is rounded.
const caveMath = (() => {
  const {min,max,abs}=Math;
  return {
    smin(a,b,k){const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},
    smax(a,b,k){const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25;},
  };
})();
// Samples layer(y)(x,z) at every CELL metres of the box o {x0,x1,y0,y1,z0,z1,cell}. at(x,y,z): in between.
function caveField(layer,o){
  const C=o.cell,NX=Math.round((o.x1-o.x0)/C)+1,NY=Math.round((o.y1-o.y0)/C)+1,NZ=Math.round((o.z1-o.z0)/C)+1;
  const V=new Float32Array(NX*NY*NZ);
  for(let j=0,i=0;j<NY;j++){const f=layer(o.y0+j*C);for(let k=0;k<NZ;k++)for(let l=0;l<NX;l++)V[i++]=f(o.x0+l*C,o.z0+k*C);}
  return caveGrid(V,NX,NY,NZ,o);
}
// A field over the values V, by rows of x, then z, then y; o: {x0,y0,z0,cell}.
function caveGrid(V,NX,NY,NZ,o){
  const {min,max}=Math,C=o.cell,NXZ=NX*NZ;
  function at(x,y,z){
    const a=max(0,min(NX-1.001,(x-o.x0)/C)),b=max(0,min(NY-1.001,(y-o.y0)/C)),c=max(0,min(NZ-1.001,(z-o.z0)/C));
    const i=a|0,j=b|0,k=c|0,u=a-i,v=b-j,w=c-k,q=j*NXZ+k*NX+i;
    const p0=V[q]+(V[q+1]-V[q])*u,p1=V[q+NX]+(V[q+NX+1]-V[q+NX])*u,r=q+NXZ;
    const p2=V[r]+(V[r+1]-V[r])*u,p3=V[r+NX]+(V[r+NX+1]-V[r+NX])*u;
    const m=p0+(p1-p0)*w,n=p2+(p3-p2)*w;
    return m+(n-m)*v;
  }
  return {at,V,NX,NY,NZ,C,box:o};
}

// Blowing holes in a field (BOMB ROOM). o: {shell: this far in from the grid's edge nothing changes (m), seed}.
// Everything that reads the field sees the change at once. Boxes are node ranges [l0,l1,j0,j1,k0,k1], ends included.
// before(x,y,z): the field as it was first made.
function caveCarver(field,o={}){
  const {min,max,ceil,floor,sqrt}=Math,{V,NX,NY,NZ,C,box}=field,NXZ=NX*NZ;
  const SH=Math.round((o.shell??2)/C),orig=V.slice(),before=caveGrid(orig,NX,NY,NZ,box).at,noise=caveNoise(o.seed||77);
  // Four rough shapes, worked out beforehand: how far the hole reaches at a place M nodes round its middle, uneven by
  // up to about a fifth (1: the plain radius).
  const M=16,MW=2*M+1,SHAPES=[0,1,2,3].map(s=>{
    const T=new Float32Array(MW*MW*MW),o=s*17.31+5;
    for(let j=0,i=0;j<MW;j++)for(let k=0;k<MW;k++)for(let l=0;l<MW;l++,i++){const x=l*C+o,y=j*C,z=k*C;T[i]=1+.16*noise(x*.55,y*.55,z*.55)+.09*noise(x*1.3,y*1.3+o,z*1.3)+.04*noise(x*2.3,y*2.3,z*2.3+o);}
    return T;});
  // Cuts a rough ball of radius r (at most 3 m) at a point; seed: which shape. The box of what changed, or null.
  function blast(x,y,z,r,seed=0){
    const X=(x-box.x0)/C,Y=(y-box.y0)/C,Z=(z-box.z0)/C,m=min(M,r*1.3/C),T=SHAPES[seed&3],X0=Math.round(X)-M,Y0=Math.round(Y)-M,Z0=Math.round(Z)-M;let b=null;
    for(let j=max(SH,ceil(Y-m)),j1=min(NY-1-SH,floor(Y+m));j<=j1;j++)for(let k=max(SH,ceil(Z-m)),k1=min(NZ-1-SH,floor(Z+m));k<=k1;k++)
      for(let l=max(SH,ceil(X-m)),l1=min(NX-1-SH,floor(X+m));l<=l1;l++){
        const q=j*NXZ+k*NX+l,x2=l-X,y2=j-Y,z2=k-Z,d=sqrt(x2*x2+y2*y2+z2*z2)*C;if(r*1.3-d<=V[q])continue;
        const v=min(r*T[((j-Y0)*MW+k-Z0)*MW+l-X0]-d,(min(l,NX-1-l,j,NY-1-j,k,NZ-1-k)-SH)*C);
        if(v<=V[q])continue;
        V[q]=v;
        if(!b)b=[l,l,j,j,k,k];else{if(l<b[0])b[0]=l;if(l>b[1])b[1]=l;if(j>b[3])b[3]=j;if(k<b[4])b[4]=k;if(k>b[5])b[5]=k;}
      }
    return b;
  }
  // Rock in or next to box b that no longer hangs together with the outer shell. From each node the search goes for
  // the nearest edge of the grid first, so rock that does hold is known after a few steps.
  // Each piece: {n: its nodes, at: their middle, y0: its lowest, field: a small field of the piece alone, box}.
  // They are taken out of the field, whose distances round them are made right again.
  const mark=new Uint8Array(V.length);// 0 not seen, 1 holds, 2 being searched
  function detach(b){
    const seen=[],pieces=[],stack=[];
    const nearest=q=>{// the steps to the neighbours, the one toward the nearest edge last
      const j=q/NXZ|0,k=(q-j*NXZ)/NX|0,l=q-j*NXZ-k*NX;
      const d=[[l,-1],[NX-1-l,1],[j,-NXZ],[NY-1-j,NXZ],[k,-NX],[NZ-1-k,NX]];let least=0;
      for(let i=1;i<6;i++)if(d[i][0]<d[least][0])least=i;
      return d[least][0]<=SH?0:d[least][1];
    };
    const STEPS=[-1,1,-NX,NX,-NXZ,NXZ];
    for(let j=max(1,b[2]-1);j<=min(NY-2,b[3]+1);j++)for(let k=max(1,b[4]-1);k<=min(NZ-2,b[5]+1);k++)for(let l=max(1,b[0]-1);l<=min(NX-2,b[1]+1);l++){
      const q0=j*NXZ+k*NX+l;if(V[q0]>=0||mark[q0])continue;
      const list=[q0];let holds=false;stack.length=0;stack.push(q0);mark[q0]=2;
      while(stack.length&&!holds){
        const q=stack.pop(),out=nearest(q);
        if(!out){holds=true;break;}
        for(let i=0;i<7;i++){
          const s=i<6?STEPS[i]:out;if(i<6&&s===out)continue;
          const r=q+s;if(V[r]>=0||mark[r]===2)continue;
          if(mark[r]===1){holds=true;break;}
          mark[r]=2;list.push(r);stack.push(r);
        }
      }
      for(const q of list){seen.push(q);mark[q]=1;}
      if(!holds)pieces.push(list);
    }
    for(const q of seen)mark[q]=0;
    return pieces.map(takeOut);
  }
  const PAD=8,W1=C,W2=C*Math.SQRT2,W3=C*sqrt(3);
  function takeOut(list){
    const b=[NX,0,NY,0,NZ,0];let sx=0,sy=0,sz=0;
    for(const q of list){const j=q/NXZ|0,k=(q-j*NXZ)/NX|0,l=q-j*NXZ-k*NX;sx+=l;sy+=j;sz+=k;b[0]=min(b[0],l);b[1]=max(b[1],l);b[2]=min(b[2],j);b[3]=max(b[3],j);b[4]=min(b[4],k);b[5]=max(b[5],k);}
    const n=list.length;
    // The piece alone: other rock beside it counts as open.
    const X=b[0]-2,Y=b[2]-2,Z=b[4]-2,nx=b[1]-X+3,ny=b[3]-Y+3,nz=b[5]-Z+3,P=new Float32Array(nx*ny*nz);
    for(const q of list)mark[q]=3;
    for(let j=0,i=0;j<ny;j++)for(let k=0;k<nz;k++)for(let l=0;l<nx;l++,i++){const q=(j+Y)*NXZ+(k+Z)*NX+l+X;P[i]=mark[q]===3?V[q]:max(V[q],.05);}
    const own=caveGrid(P,nx,ny,nz,{x0:box.x0+X*C,y0:box.y0+Y*C,z0:box.z0+Z*C,cell:C});
    // Round it: nodes beside other rock keep their distance; the rest is measured again from those, in two sweeps.
    const l0=max(0,b[0]-PAD),j0=max(0,b[2]-PAD),k0=max(0,b[4]-PAD),mx=min(NX-1,b[1]+PAD)-l0+1,my=min(NY-1,b[3]+PAD)-j0+1,mz=min(NZ-1,b[5]+PAD)-k0+1,mxz=mx*mz;
    const D=new Float32Array(mxz*my),rock=q=>V[q]<0&&mark[q]!==3;
    for(let j=0,i=0;j<my;j++)for(let k=0;k<mz;k++)for(let l=0;l<mx;l++,i++){
      const q=(j+j0)*NXZ+(k+k0)*NX+l+l0,rim=!l||!j||!k||l===mx-1||j===my-1||k===mz-1;
      D[i]=mark[q]!==3&&(rim||V[q]<0||rock(q-1)||rock(q+1)||rock(q-NX)||rock(q+NX)||rock(q-NXZ)||rock(q+NXZ))?V[q]:1e3;
    }
    const N=[[-1,W1],[-mx,W1],[-mxz,W1],[-mx-1,W2],[-mx+1,W2],[-mxz-1,W2],[-mxz+1,W2],[-mxz-mx,W2],[-mxz+mx,W2],[-mxz-mx-1,W3],[-mxz-mx+1,W3],[-mxz+mx-1,W3],[-mxz+mx+1,W3]];
    for(const way of [1,-1])for(let j=1;j<my-1;j++)for(let k=1;k<mz-1;k++)for(let l=1;l<mx-1;l++){
      const i=way>0?j*mxz+k*mx+l:(my-1-j)*mxz+(mz-1-k)*mx+mx-1-l;let d=D[i];
      for(let m=0;m<13;m++){const e=D[i+N[m][0]*way]+N[m][1];if(e<d)d=e;}
      D[i]=d;
    }
    for(let j=1;j<my-1;j++)for(let k=1;k<mz-1;k++)for(let l=1;l<mx-1;l++){
      const q=(j+j0)*NXZ+(k+k0)*NX+l+l0;if(V[q]<0&&mark[q]!==3)continue;
      const d=max(.02,D[j*mxz+k*mx+l]*.94);if(mark[q]===3||d>V[q])V[q]=d;
    }
    for(const q of list)mark[q]=0;
    return {n,box:b,field:own,at:{x:box.x0+sx/n*C,y:box.y0+sy/n*C,z:box.z0+sz/n*C},y0:box.y0+b[2]*C};
  }
  function reset(){V.set(orig);}
  return {blast,detach,reset,before,orig,shell:SH*C};
}

// A part of the rock's face as a mesh, as caveMesh (cave-room.js) makes the whole: the quads across the grid's edges that start at the
// nodes of box b (ends included). Parts side by side share their corners exactly. {pos, idx} or null with no face.
// fit: draw the corners onto the field.
const caveChunk=(()=>{
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],v=new Float32Array(8);// corners: bit 0 x, 1 z, 2 y
  let id=new Int32Array(0);
  return (field,b,fit=true)=>{
    const {V,NX,NY,NZ,C,box,at}=field,NXZ=NX*NZ,{max,min,abs}=Math;
    const l0=max(1,b[0]),l1=min(NX-2,b[1]),j0=max(1,b[2]),j1=min(NY-2,b[3]),k0=max(1,b[4]),k1=min(NZ-2,b[5]);
    if(l1<l0||j1<j0||k1<k0)return null;
    const s0=V[(j0-1)*NXZ+(k0-1)*NX+l0-1]<0;let any=false;
    for(let j=j0-1;j<=j1+1&&!any;j++)for(let k=k0-1;k<=k1+1&&!any;k++)for(let q=j*NXZ+k*NX+l0-1,e=q+l1-l0+2;q<=e;q++)if(V[q]<0!==s0){any=true;break;}
    if(!any)return null;
    const nx=l1-l0+2,nz=k1-k0+2,nxz=nx*nz,ny=j1-j0+2,off=[0,1,NX,NX+1,NXZ,NXZ+1,NXZ+NX,NXZ+NX+1],pos=[],idx=[];
    if(id.length<nxz*ny)id=new Int32Array(nxz*ny);
    id.fill(-1,0,nxz*ny);
    for(let j=0,i=0;j<ny;j++)for(let k=0;k<nz;k++)for(let l=0;l<nx;l++,i++){
      const q=(j+j0-1)*NXZ+(k+k0-1)*NX+l+l0-1;let m=0;
      for(let c=0;c<8;c++){v[c]=V[q+off[c]];if(v[c]<0)m|=1<<c;}
      if(m===0||m===255)continue;
      let x=0,y=0,z=0,n=0;
      for(const [a,d] of E)if((v[a]<0)!==(v[d]<0)){const t=v[a]/(v[a]-v[d]);x+=(a&1)+((d&1)-(a&1))*t;z+=(a>>1&1)+((d>>1&1)-(a>>1&1))*t;y+=(a>>2)+((d>>2)-(a>>2))*t;n++;}
      x=box.x0+(l+l0-1+x/n)*C;y=box.y0+(j+j0-1+y/n)*C;z=box.z0+(k+k0-1+z/n)*C;
      if(fit){const e=.06,d=at(x,y,z),a=(at(x+e,y,z)-at(x-e,y,z))/(2*e),g=(at(x,y+e,z)-at(x,y-e,z))/(2*e),c=(at(x,y,z+e)-at(x,y,z-e))/(2*e),s=d/max(.3,a*a+g*g+c*c),w=min(1,.1/max(1e-6,abs(s)));x-=a*s*w;y-=g*s*w;z-=c*s*w;}
      id[i]=pos.length/3;pos.push(x,y,z);
    }
    const quad=(a,c,d,e,flip)=>{if(a<0||c<0||d<0||e<0)return;flip?idx.push(a,d,c,a,e,d):idx.push(a,c,d,a,d,e);};
    for(let j=1;j<ny;j++)for(let k=1;k<nz;k++)for(let l=1;l<nx;l++){
      const q=(j+j0-1)*NXZ+(k+k0-1)*NX+l+l0-1,i=j*nxz+k*nx+l,s=V[q]<0;
      if(s!==V[q+1]<0)quad(id[i-nxz-nx],id[i-nxz],id[i],id[i-nx],s);
      if(s!==V[q+NX]<0)quad(id[i-nxz-1],id[i-1],id[i],id[i-nxz],s);
      if(s!==V[q+NXZ]<0)quad(id[i-nx-1],id[i-nx],id[i],id[i-1],s);
    }
    return idx.length?{pos,idx}:null;
  };
})();

// F(x,y,z): the field. o: {top: height the head is held under, bottom: lowest feet height, brow: over so much of |normal.y| under .9 slanting rock overhead begins to push aside (his giant's rooms; none: at once)}.
function caveKit(F,o){
  const {min,max,abs,hypot,ceil,cos,sin,PI}=Math;
  // Body as stoneKit's. WALK: rock whose normal points at least this much up is ground, less is wall.
  const R=.35,STEP=.35,FOOT=.3,NIGH=.31,STAND=1.8,LOW=1.25,SNAP=.3,WALK=.5,E=.07;
  const g=[0,0,0];
  // The way out of the rock at a point, unit length, in g.
  function grad(x,y,z,e=E){
    const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;
    g[0]=a/l;g[1]=b/l;g[2]=c/l;return g;
  }
  // Straight down from (x,top,z): the height of the first rock, if it can be stood on; else -Infinity.
  function down(x,z,top,least=-4){
    let y=top,d=F(x,y,z);
    if(d<=0)return -Infinity;
    while(d>.002){const s=max(.004,d*.75);y-=s;if(y<least)return -Infinity;const e=F(x,y,z);if(e<=0){y+=s*-e/(d-e);break;}d=e;}
    return grad(x,y,z)[1]>=WALK?y:-Infinity;
  }
  const floorAt=(x,z,y,step=STEP)=>down(x,z,y+step);
  function ceilingAt(x,z,y){
    let h=y+STEP,d;
    while((d=F(x,h,z))>.004){h+=max(.01,d*.75);if(h>o.top+3)return Infinity;}
    return h;
  }
  // The body as balls of radius r up its axis, from lo to hi. Rock it could stand on does not push it.
  const pos=[0,0];
  function pushOut(x,z,lo,hi,r){
    const x0=x,z0=z,last=max(lo,hi-r),n=max(1,ceil((last-lo)/.24));
    for(let pass=0;pass<8;pass++){
      let most=.0005,mx=0,mz=0;
      for(let i=0;i<=n;i++){
        const y=lo+(last-lo)*i/n,d=F(x,y,z);
        if(d>=r)continue;
        grad(x,y,z);
        if(g[1]>=WALK||g[1]<-.9)continue;
        // (o.brow: rock overhead pushes nobody aside as long as it is as good as level (-.9): so a head comes up to FOOT near it. Where it begins to slant, all of what was missing to r was made up in one step: 10 cm. Here it begins with nothing and grows with the slant.)
        const e=o.brow?min(r,NIGH+(r-NIGH)*(g[1]+.9)/o.brow):r;if(d>=e)continue;
        const h=hypot(g[0],g[2]),m=min(.25,(e-d)/max(.45,h));
        if(m>most){most=m;mx=g[0]/h*m;mz=g[2]/h*m;}
      }
      if(!mx&&!mz)break;
      x+=mx;z+=mz;
    }
    pos[0]=x;pos[1]=z;
    return hypot(x-x0,z-z0);
  }
  function slideCircle(x0,z0,x1,z1,y,h,out){
    const dx=x1-x0,dz=z1-z0,n=max(1,ceil(max(abs(dx),abs(dz))/.15));
    let x=x0,z=z0,px=0,pz=0;
    for(let i=0;i<n;i++){const wx=x+dx/n,wz=z+dz/n;pushOut(wx,wz,y+STEP,y+h,R);px+=pos[0]-wx;pz+=pos[1]-wz;x=pos[0];z=pos[1];}
    const l=hypot(px,pz);
    out.x=x;out.z=z;out.hit=l>1e-9;out.nx=l>1e-9?px/l:0;out.nz=l>1e-9?pz/l:0;
    return out;
  }
  // Whether a body with its feet at y is in the rock.
  function insideBody(x,y,z,h,r=FOOT){
    const lo=y+STEP+.01,last=max(lo,y+h-R),n=max(1,ceil((last-lo)/.24));
    for(let i=0;i<=n;i++){
      const s=lo+(last-lo)*i/n,d=F(x,s,z);
      if(d<=0)return true;
      if(d>=r)continue;
      if(d<.04||grad(x,s,z)[1]<WALK)return true;
    }
    return false;
  }
  const solidAt=(x,y,z)=>F(x,y,z)<0;

  // ---------- rays ----------
  function rayDistance(ray){
    const a=ray.origin,b=ray.direction;let t=0,d=F(a.x,a.y,a.z);
    if(d<=0)return 0;
    while(t<85){
      const s=max(.008,d*.65);t+=s;
      const e=F(a.x+b.x*t,a.y+b.y*t,a.z+b.z*t);
      if(e<=0)return t-s*-e/(d-e);
      d=e;
    }
    return 85;
  }
  function rayHit(ray,out={}){
    const t=out.dist=rayDistance(ray);out.nx=out.ny=out.nz=0;
    if(t>0&&t<85){const a=ray.origin,b=ray.direction;grad(a.x+b.x*t,a.y+b.y*t,a.z+b.z*t);out.nx=g[0];out.ny=g[1];out.nz=g[2];}
    return out;
  }
  // The wall beside a body hanging on it, on the side n points away from: {n: its horizontal normal, gap: from the
  // body's axis}, or null with none within 1.6 m.
  function beside(p,n){
    let x=0,z=0,gap=Infinity;
    for(let i=0;i<5;i++){
      const y=p.y+.4+i*.28,d=F(p.x,y,p.z);
      if(d>1.6||d<=0)continue;
      grad(p.x,y,p.z,.12);const h=hypot(g[0],g[2]);
      if(h<.55||g[0]*n.x+g[2]*n.z<0)continue;
      const w=1/(.15+d);x+=g[0]/h*w;z+=g[2]/h*w;gap=min(gap,d);
    }
    const l=hypot(x,z);
    return l>1e-6?{n:{x:x/l,z:z/l},gap}:null;
  }

  // ---------- movement interface for game.js ----------
  const stats={pushes:0,reverts:0,clamps:0,rescues:0,pullUps:0,slips:0,wedged:0};
  const height=p=>p.crouch||p.sliding?LOW:STAND,moved={x:0,z:0,nx:0,nz:0,hit:false};
  function free(p,h){
    for(let r=.1;r<=3;r+=.1)for(let k=0;k<24;k++){
      const a=k/24*PI*2,x=p.x+cos(a)*r,z=p.z+sin(a)*r,f=floorAt(x,z,p.y+.5),y=f>-Infinity?max(f,p.y-.5):p.y;
      if(!insideBody(x,y,z,h)){p.x=x;p.y=y;p.z=z;return true;}
    }
    return false;
  }
  // stuckFor: steps a falling body has not come down, held between slopes: then it may stand there.
  let stuckFor=0;
  const movement={
    move(p,x,z,probing,out){
      slideCircle(p.x,p.z,x,z,p.y,height(p),moved);
      if(moved.hit){const v=p.vx*moved.nx+p.vz*moved.nz;if(v<0){p.vx-=moved.nx*v;p.vz-=moved.nz*v;}}
      out.x=moved.x;out.z=moved.z;return out;
    },
    floor:(x,z,p)=>{const f=floorAt(x,z,p.y);return stuckFor>10&&f<p.y?p.y:f;},
    rise(p,x,z,floor,probing,dt){
      if(p.vy<=0)return floor;
      const h=height(p),y=p.y+p.vy*dt;
      if(!insideBody(x,y,z,h))return floor;
      if(pushOut(x,z,y+STEP,y+h,R)<=.3&&!insideBody(pos[0],y,pos[1],h)){p.x=pos[0];p.z=pos[1];stats.slips++;}
      else p.vy=0;
      return floor;
    },
    cap(p){
      if(p.y>o.top-STAND){p.y=o.top-STAND;p.vy=min(p.vy,0);}
      if(p.y<o.bottom){p.y=o.bottom;p.vy=max(p.vy,0);}
    },
    slope(x,z,ux,uz,p){
      const h=.25,a=floorAt(x+ux*h,z+uz*h,p.y),b=floorAt(x-ux*h,z-uz*h,p.y);
      return abs(a-b)<=.6?(a-b)/(2*h):0;
    },
    // (p.slim: for this one step he may be that near to the rock, m: climb.js, on the way over an edge that it has checked; pushed back at each step, he never got there.)
    settle(p,ox,oy,oz){
      const h=height(p),r=p.slim||FOOT;p.slim=0;
      if(insideBody(p.x,p.y,p.z,h,r)){
        stats.pushes++;
        pushOut(p.x,p.z,p.y+STEP,p.y+h,R);
        if(!insideBody(pos[0],p.y,pos[1],h)){p.x=pos[0];p.z=pos[1];}
        else if(!insideBody(ox,oy,oz,h)){stats.reverts++;p.x=ox;p.y=oy;p.z=oz;}
        else{stats.rescues++;free(p,h);p.vx=p.vy=p.vz=0;}
      }
      if(!p.ground&&p.vy<-.3&&p.y>oy-.001){if(++stuckFor===11)stats.wedged++;if(p.vy<-3)p.vy=-3;}
      else if(!p.ground||p.vy>0||stuckFor>10&&hypot(p.x-ox,p.z-oz)>.004)stuckFor=0;
    },
  };
  return {R,STEP,FOOT,STAND,LOW,SNAP,WALK,brow:o.brow||0,F,grad,floorAt,ceilingAt,pushOut,pos,slideCircle,insideBody,solidAt,rayDistance,rayHit,beside,stats,free,height,movement};
}
