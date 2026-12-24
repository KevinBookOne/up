'use strict';
// Surfaces the swarm (crystal.js) climbs, from THE PILLAR room (now in backups/test-rooms-2026-12-23): a pillar, a
// surface of revolution, and pit walls, straight sweeps, each from a flat strip of floor (so the creatures step on
// where they stand) by a profile (arc length s) across a coordinate v. The Safe Room's ledge face is built from
// profile, prof and DS (safe-room.js).
const pillarRules = (() => {
  const {sqrt,sin,cos,atan2,hypot,min,max,abs,floor,PI}=Math;
  // W: the pit's inner half width; TOP: its walls' height; H: the cap's top; T: wall thickness; the holes'
  // half width, height and tunnel depth, their places along each wall. LIP: the rim's lip over the cap.
  const W=13,TOP=30,H=20,T=1,HW=1.2,HH=2.4,D=2.2,AT=[-6.5,6.5],LIP=.45;
  // TOP_R: the cap's walkable radius (inside the lip); WALL_SHARE: the share of the swarm that climbs the
  // walls; WALL_STOP: how far under the cap's height the wall climbers stop; ENTER: how far onto a surface's
  // flat start a walker gets on (m).
  const TOP_R=4.2,WALL_SHARE=1/3,WALL_STOP=.3,ENTER=1;
  // The pillar's profile [radius, height] from a strip of floor in to its foot, up the flare, the waist (r 1.8),
  // out under the cap, round the rim, over the lip and in across the top to the middle.
  const PILLAR=[[7.4,0],[5.6,0],[5.0,.02],[4.3,.25],[3.4,.85],[2.7,1.8],[2.2,3.3],[1.92,5.3],[1.8,7.8],[1.8,10.4],
    [1.9,12.4],[2.15,14.1],[2.7,15.4],[3.5,16.4],[4.25,17.15],[4.65,17.9],[4.78,18.7],[4.75,19.5],[4.7,19.95],
    [4.74,H+.2],[4.68,H+LIP-.05],[4.56,H+LIP],[4.45,H+.3],[4.37,H+.08],[4.25,H],[3.2,H],[0,H]];
  // A wall's profile [distance from the wall, height]: a strip of floor, a rounded foot, straight up.
  const WALL=[[2.6,0],[.7,0],[.25,.05],[.04,.35],[0,.8],[0,H+1.5]];
  const DS=.05;
  // A profile smoothed (four rounds of corner cutting, ends kept) and resampled every DS of arc length, with
  // unit tangents and outward normals (the tangent turned a quarter: [ty, -th]).
  function profile(pts){
    let q=pts;
    for(let k=0;k<4;k++){
      const o=[q[0]];
      for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1];o.push([.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]],[.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]]);}
      o.push(q[q.length-1]);q=o;
    }
    // Keep the flat floor strip exactly flat and straight to its first corner.
    const L=[0];for(let i=1;i<q.length;i++)L.push(L[i-1]+hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));
    const n=floor(L[L.length-1]/DS)+1,h=new Float64Array(n),y=new Float64Array(n);
    let j=0;
    for(let i=0;i<n;i++){
      const s=i*DS;while(j<q.length-2&&L[j+1]<s)j++;
      const t=(s-L[j])/(L[j+1]-L[j]||1);h[i]=q[j][0]+(q[j+1][0]-q[j][0])*t;y[i]=q[j][1]+(q[j+1][1]-q[j][1])*t;
    }
    const th=new Float64Array(n),ty=new Float64Array(n),nh=new Float64Array(n),ny=new Float64Array(n);
    for(let i=0;i<n;i++){
      const a=max(0,i-2),b=min(n-1,i+2),dh=h[b]-h[a],dy=y[b]-y[a],l=hypot(dh,dy)||1;
      th[i]=dh/l;ty[i]=dy/l;nh[i]=ty[i];ny[i]=-th[i];
    }
    return {n,h,y,th,ty,nh,ny,len:(n-1)*DS};
  }
  // The profile at arc length s (linear between samples; straight on past either end): [h, y, th, ty, nh, ny].
  function prof(P,s){
    const f=s/DS;let i=floor(f);i=max(0,min(P.n-2,i));const t=f-i,k=i+1;
    const L=(a)=>a[i]+(a[k]-a[i])*t;
    let th=L(P.th),ty=L(P.ty);const l=hypot(th,ty)||1;th/=l;ty/=l;
    return [L(P.h),L(P.y),th,ty,ty,-th];
  }
  const pillarP=profile(PILLAR),wallP=profile(WALL);
  // The arc length where a profile first meets a condition.
  const sWhere=(P,f)=>{for(let i=0;i<P.n;i++)if(f(P.h[i],P.y[i]))return i*DS;return P.len;};
  // The pillar as a surface of revolution: v is the angle round it (x = r cos v, z = r sin v).
  function pillarSurface(){
    const P=pillarP,start=P.h[0];
    // Up it until the flat of the top, inside the lip; it may go a little further in, no closer than r 2.8.
    const exit=sWhere(P,(h,y)=>y>=H-1e-6&&h<=4.05),len=sWhere(P,(h,y)=>y>=H-1e-6&&h<=2.8);
    return {name:'pillar',kind:'rev',P,len,exit,exitY:H,stop:null,
      at(s,v){const [h,y,th,ty,nh,ny]=prof(P,s),c=cos(v),sn=sin(v);
        return {p:[h*c,y,h*sn],n:[nh*c,ny,nh*sn],tu:[th*c,ty,th*sn],tv:[-sn,0,c],mv:h};},
      fromFloor:(x,z)=>[start-hypot(x,z),atan2(z,x)],
      // How far a floor point is along the strip (s) and whether a walker there gets on.
      sOf:(x,z)=>start-hypot(x,z)};
  }
  // A pit wall: base b on the floor at the wall's face, n into the pit, a along the wall (v from the wall's middle).
  function wallSurface(name,b,nIn,a){
    const P=wallP,start=P.h[0];
    return {name,kind:'wall',P,len:P.len,exit:null,stop:sWhere(P,(h,y)=>y>=H-WALL_STOP),b,nIn,a,
      at(s,v){const [h,y,th,ty,nh,ny]=prof(P,s);
        return {p:[b[0]+nIn[0]*h+a[0]*v,y,b[2]+nIn[2]*h+a[2]*v],n:[nIn[0]*nh,ny,nIn[2]*nh],tu:[nIn[0]*th,ty,nIn[2]*th],tv:a.slice(),mv:1};},
      fromFloor:(x,z)=>[start-((x-b[0])*nIn[0]+(z-b[2])*nIn[2]),(x-b[0])*a[0]+(z-b[2])*a[2]],
      sOf:(x,z)=>start-((x-b[0])*nIn[0]+(z-b[2])*nIn[2])};
  }
  const walls=()=>[wallSurface('north',[0,0,-W],[0,0,1],[1,0,0]),wallSurface('south',[0,0,W],[0,0,-1],[-1,0,0]),
    wallSurface('west',[-W,0,0],[1,0,0],[0,0,-1]),wallSurface('east',[W,0,0],[-1,0,0],[0,0,1])];
  // Where along a wall (v) climbers may go: clear of the corners and of the holes.
  const wallSpot=v=>abs(v)<W-1.3&&AT.every(a=>abs(v-a)>HW+.9);
  // The rock's radius at height y (the pillar, its cap and lip), 0 above or below it.
  const RT=(()=>{const n=floor((H+LIP)/DS)+2,r=new Float64Array(n),P=pillarP;
    for(let i=0;i<P.n;i++){if(P.y[i]<.01&&P.h[i]>5)continue;const k=floor(P.y[i]/DS);for(const j of [k-1,k,k+1])if(j>=0&&j<n)r[j]=max(r[j],P.h[i]);}
    return r;})();
  const rockR=y=>y<0||y>H+LIP?0:RT[min(RT.length-1,floor(y/DS))];
  // A point inside the rock pushed out sideways to its surface (+5 cm), or null.
  function solid(p){
    const r=rockR(p[1]),d=hypot(p[0],p[2]);
    if(r<=0||d>=r)return null;
    const u=d>1e-6?[p[0]/d,p[2]/d]:[1,0];return [u[0]*(r+.05),p[1],u[1]*(r+.05)];
  }
  // How far a point is outside the pillar's rock (negative: inside), measured from the nearest profile sample
  // along its normal (for checks; the floor strip counts as floor, not rock).
  function depth(p){
    const P=pillarP,rho=hypot(p[0],p[2]);let best=Infinity,o=0;
    for(let i=0;i<P.n;i++){const dh=rho-P.h[i],dy=p[1]-P.y[i],d=dh*dh+dy*dy;if(d<best){best=d;o=dh*P.nh[i]+dy*P.ny[i];}}
    return o;
  }
  // The ground under a point: the cap's top over the cap, else the pit floor.
  const groundAt=(x,z,y)=>y>=H-.3&&hypot(x,z)<4.8?H:0;
  return {W,TOP,H,T,HW,HH,D,AT,LIP,TOP_R,WALL_SHARE,WALL_STOP,ENTER,PILLAR,WALL,DS,profile,prof,pillarP,wallP,pillarSurface,wallSurface,walls,wallSpot,rockR,solid,groundAt,depth};
})();
